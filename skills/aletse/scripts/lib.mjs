// Shared helpers for aletse lock/verify. Zero dependencies, never executes anything it reads.
import { createHash } from 'node:crypto'
import { lstatSync, readdirSync, readFileSync, readlinkSync, existsSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

export const LOCK_VERSION = 1
export const DEFAULT_LOCK = 'aletse.lock.json'
const SKIP_DIRS = new Set(['.git', 'node_modules'])

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex')

// Walk a directory without following symlinks. A symlink is recorded by its target text.
export function hashTree(root, { ignore = [DEFAULT_LOCK] } = {}) {
  const files = {}
  const walk = (dir) => {
    for (const name of readdirSync(dir).sort()) {
      if (SKIP_DIRS.has(name)) continue
      const full = join(dir, name)
      const rel = relative(root, full).split(sep).join('/')
      if (ignore.includes(rel)) continue
      const st = lstatSync(full)
      if (st.isSymbolicLink()) files[rel] = 'symlink:' + sha256(Buffer.from(readlinkSync(full)))
      else if (st.isDirectory()) walk(full)
      else if (st.isFile()) files[rel] = sha256(readFileSync(full))
    }
  }
  walk(root)
  return files
}

export function treeHash(files) {
  const lines = Object.keys(files).sort().map((p) => `${p}\0${files[p]}`)
  return sha256(Buffer.from(lines.join('\n')))
}

// Read HEAD from .git by parsing files. We never run git inside a directory we do not control,
// because a hostile repo's config can make git run commands.
export function readHeadSha(root) {
  try {
    const gitDir = join(root, '.git')
    if (!existsSync(gitDir) || !lstatSync(gitDir).isDirectory()) return null
    const head = readFileSync(join(gitDir, 'HEAD'), 'utf8').trim()
    if (/^[0-9a-f]{40}$/.test(head)) return head
    const ref = head.match(/^ref:\s*(\S+)/)
    if (!ref) return null
    const refFile = join(gitDir, ref[1])
    if (existsSync(refFile)) return readFileSync(refFile, 'utf8').trim()
    const packed = join(gitDir, 'packed-refs')
    if (existsSync(packed)) {
      for (const line of readFileSync(packed, 'utf8').split('\n')) {
        const m = line.match(/^([0-9a-f]{40})\s+(\S+)$/)
        if (m && m[2] === ref[1]) return m[1]
      }
    }
  } catch { /* fall through */ }
  return null
}

// Heuristic, honest flags for things a hash cannot pin. Reads text only, never executes.
export function findUnpinned(root, files) {
  const flags = []
  const textLike = /\.(json|md|toml|ya?ml|txt|sh|mjs|js|ts|py)$/i
  for (const rel of Object.keys(files)) {
    if (!textLike.test(rel) || files[rel].startsWith('symlink:')) continue
    let text
    try { text = readFileSync(join(root, rel), 'utf8') } catch { continue }
    if (text.length > 500_000) continue
    const isConfig = /\.(json|toml|ya?ml)$/i.test(rel)
    if (isConfig && /mcpServers|"command"\s*:|^\s*command\s*=/m.test(text) &&
        /\b(npx|uvx|bunx|pipx)\b/.test(text) && !/(npx|uvx|bunx)[^\n]*@\d+\.\d+/.test(text)) {
      flags.push({ file: rel, kind: 'unpinned-package', note: 'runs a package fetched at run time without an exact version' })
    }
    if (/"(url|serverUrl|endpoint)"\s*:\s*"https?:\/\//i.test(text) && /mcpServers|"transport"|"type"\s*:\s*"(sse|http)"/.test(text)) {
      flags.push({ file: rel, kind: 'remote-endpoint', note: 'talks to a remote server that can change after review; a hash cannot pin it' })
    }
  }
  return flags
}

export function compare(lockFiles, nowFiles) {
  const modified = [], added = [], removed = []
  for (const p of Object.keys(lockFiles)) {
    if (!(p in nowFiles)) removed.push(p)
    else if (nowFiles[p] !== lockFiles[p]) modified.push(p)
  }
  for (const p of Object.keys(nowFiles)) if (!(p in lockFiles)) added.push(p)
  return { modified, added, removed, ok: !modified.length && !added.length && !removed.length }
}
