#!/usr/bin/env node
// Aletse guard: a Claude Code PreToolUse hook that runs OUTSIDE the model.
// 1. Appends every tool call to a hash-chained log (tamper-evident).
// 2. Before a call that touches a locked tool, re-verifies it against aletse.lock.json
//    and blocks (exit 2) on drift, a missing lock, or any error. Fails closed.
// Reference example, not a security product. See README.md in this folder for limits.
import { readFileSync, existsSync, mkdirSync, appendFileSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve, dirname, sep, relative } from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { hashTree, treeHash, compare, DEFAULT_LOCK } from '../../skills/aletse/scripts/lib.mjs'

const home = process.env.ALETSE_HOME || join(homedir(), '.aletse')
const logPath = process.env.ALETSE_LOG || join(home, 'actions.jsonl')
const sha = (s) => createHash('sha256').update(s).digest('hex')

function redact(s) {
  return String(s)
    .replace(/\b(sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,})\b/g, '[REDACTED]')
    .replace(/(\b(?:token|apikey|api_key|password|secret)\s*[=:]\s*)\S+/gi, '$1[REDACTED]')
}

function lastHash() {
  if (!existsSync(logPath)) return { seq: 0, hash: '0'.repeat(64) }
  const lines = readFileSync(logPath, 'utf8').trim().split('\n').filter(Boolean)
  if (!lines.length) return { seq: 0, hash: '0'.repeat(64) }
  const last = JSON.parse(lines[lines.length - 1])
  return { seq: last.seq, hash: last.hash }
}

function appendLog(entry) {
  mkdirSync(dirname(logPath), { recursive: true })
  const prev = lastHash()
  const body = { seq: prev.seq + 1, ts: new Date().toISOString(), ...entry, prev: prev.hash }
  const hash = sha(prev.hash + JSON.stringify(body))
  appendFileSync(logPath, JSON.stringify({ ...body, hash }) + '\n')
}

function loadConfig(cwd) {
  const candidates = [process.env.ALETSE_GUARD_CONFIG, join(cwd, '.aletse', 'guard.json'), join(home, 'guard.json')].filter(Boolean)
  for (const c of candidates) if (existsSync(c)) return JSON.parse(readFileSync(c, 'utf8'))
  return { locked: [] }
}

// Heuristic: does this tool call touch a locked tool? Errs on the side of "yes".
function touches(entry, tool, input, cwd) {
  const dir = resolve(entry.dir)
  const text = JSON.stringify(input || {})
  if (text.includes(dir)) return true
  // Running from inside the locked folder, so relative paths like "bash run.sh" reach it.
  if ((resolve(cwd) + sep).startsWith(dir + sep)) return true
  // Relative route from the working folder, e.g. "cd tool && bash run.sh".
  const rel = relative(resolve(cwd), dir)
  if (rel && !rel.startsWith('..') && text.includes(rel)) return true
  if (entry.name && tool === 'Skill' && input && input.skill === entry.name) return true
  if (entry.name && tool.startsWith(`mcp__${entry.name}__`)) return true
  const fp = input && (input.file_path || input.path)
  return typeof fp === 'string' && (resolve(cwd, fp) + sep).startsWith(dir + sep)
}

function check(entry) {
  const dir = resolve(entry.dir)
  const lockPath = resolve(entry.lock || join(dir, DEFAULT_LOCK))
  if (!existsSync(lockPath)) return `no lockfile for ${entry.name || dir}`
  let lock
  try { lock = JSON.parse(readFileSync(lockPath, 'utf8')) } catch { return `invalid lockfile for ${entry.name || dir}` }
  if (lock.tool !== 'aletse' || lock.lockVersion !== 1 || !lock.files || lock.treeHash !== treeHash(lock.files)) return `lockfile for ${entry.name || dir} is invalid or was edited`
  const d = compare(lock.files, hashTree(dir))
  if (d.ok) return null
  const parts = [...d.modified.map((p) => 'modified ' + p), ...d.added.map((p) => 'added ' + p), ...d.removed.map((p) => 'removed ' + p)]
  return `${entry.name || dir} changed after review (${parts.slice(0, 5).join(', ')}${parts.length > 5 ? ', ...' : ''})`
}

function main() {
  const raw = readFileSync(0, 'utf8')
  const ev = JSON.parse(raw)
  const tool = String(ev.tool_name || 'unknown')
  const input = ev.tool_input || {}
  const cfg = loadConfig(ev.cwd || process.cwd())
  const summary = redact(JSON.stringify(input)).slice(0, 300)

  const reasons = []
  for (const entry of cfg.locked || []) {
    if (cfg.strict || touches(entry, tool, input, ev.cwd || process.cwd())) {
      const problem = check(entry)
      if (problem) reasons.push(problem)
    }
  }
  const decision = reasons.length ? 'block' : 'allow'
  appendLog({ session: ev.session_id || null, tool, summary, decision, reasons })
  if (decision === 'block') {
    console.error('ALETSE BLOCKED this action: ' + reasons.join('; ') + '. Review the tool again with Aletse and re-lock it before running it.')
    process.exit(2)
  }
  process.exit(0)
}

try { main() } catch (e) {
  console.error('ALETSE guard failed closed: ' + (e && e.message))
  process.exit(2)
}
