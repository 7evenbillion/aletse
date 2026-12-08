#!/usr/bin/env node
// aletse lock: record exactly what was reviewed.
// Usage: node lock.mjs <directory | git-url> [--verdict USE|WAIT|SKIP] [--out aletse.lock.json]
// A git URL is cloned shallow into a fresh temp directory with hooks off. Nothing from it is ever run.
import { writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { LOCK_VERSION, DEFAULT_LOCK, hashTree, treeHash, readHeadSha, findUnpinned } from './lib.mjs'

const args = process.argv.slice(2)
const opt = (name, def) => { const i = args.indexOf(name); if (i < 0) return def; const v = args[i + 1]; args.splice(i, 2); return v }
const verdict = opt('--verdict', null)
const outOpt = opt('--out', null)
const target = args[0]
if (!target || (verdict && !['USE', 'WAIT', 'SKIP'].includes(verdict))) {
  console.error('Usage: node lock.mjs <directory | git-url> [--verdict USE|WAIT|SKIP] [--out file]')
  process.exit(2)
}

let root, source, cleanup = null
if (/^(https:\/\/|git@|ssh:\/\/)/.test(target)) {
  const tmp = mkdtempSync(join(tmpdir(), 'aletse-'))
  const dest = join(tmp, 'repo')
  try {
    execFileSync('git', ['-c', 'core.hooksPath=/dev/null', '-c', 'protocol.file.allow=never', 'clone', '--depth', '1', '--no-recurse-submodules', '--', target, dest],
      { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } })
  } catch { console.error('Could not clone ' + target); rmSync(tmp, { recursive: true, force: true }); process.exit(2) }
  root = dest; source = target; cleanup = tmp
} else {
  root = resolve(target)
  if (!existsSync(root)) { console.error('No such directory: ' + root); process.exit(2) }
  source = root
}

const files = hashTree(root)
const lock = {
  lockVersion: LOCK_VERSION,
  tool: 'aletse',
  source: cleanup ? source : 'local-directory',
  commit: readHeadSha(root),
  reviewedAt: new Date().toISOString(),
  verdict: verdict || null,
  treeHash: treeHash(files),
  fileCount: Object.keys(files).length,
  unpinned: findUnpinned(root, files),
  files,
}
const out = resolve(outOpt || (cleanup ? DEFAULT_LOCK : join(root, DEFAULT_LOCK)))
writeFileSync(out, JSON.stringify(lock, null, 2) + '\n')
if (cleanup) rmSync(cleanup, { recursive: true, force: true })
console.log(`Locked ${lock.fileCount} files${lock.commit ? ' at commit ' + lock.commit.slice(0, 12) : ' (no git commit found)'} -> ${out}`)
console.log(`Tree hash: ${lock.treeHash}`)
for (const u of lock.unpinned) console.log(`CANNOT PIN (${u.kind}): ${u.file}: ${u.note}`)
