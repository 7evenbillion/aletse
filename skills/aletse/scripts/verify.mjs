#!/usr/bin/env node
// aletse verify: fail closed if an installed tool differs from what was reviewed.
// Usage: node verify.mjs <directory> [--lock path/to/aletse.lock.json]
// Exit codes: 0 matches the lock, 1 drift detected, 2 missing/invalid lock or bad usage (also a failure).
import { readFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { DEFAULT_LOCK, hashTree, treeHash, compare } from './lib.mjs'

const args = process.argv.slice(2)
const i = args.indexOf('--lock')
const lockOpt = i >= 0 ? args.splice(i, 2)[1] : null
const dir = args[0]
if (!dir) { console.error('Usage: node verify.mjs <directory> [--lock file]'); process.exit(2) }
const root = resolve(dir)
const lockPath = resolve(lockOpt || join(root, DEFAULT_LOCK))
if (!existsSync(lockPath)) { console.error(`FAIL: no lockfile at ${lockPath}. Nothing was reviewed, so nothing is trusted.`); process.exit(2) }

let lock
try { lock = JSON.parse(readFileSync(lockPath, 'utf8')) } catch { console.error('FAIL: lockfile is not valid JSON.'); process.exit(2) }
if (lock.tool !== 'aletse' || lock.lockVersion !== 1 || !lock.files || typeof lock.files !== 'object') {
  console.error('FAIL: lockfile is not a version 1 aletse lock.'); process.exit(2)
}
if (lock.treeHash !== treeHash(lock.files)) { console.error('FAIL: lockfile was edited (its own tree hash does not match).'); process.exit(2) }

const diff = compare(lock.files, hashTree(root))
if (diff.ok) {
  console.log(`OK: ${Object.keys(lock.files).length} files match the review of ${lock.reviewedAt}${lock.verdict ? ` (verdict ${lock.verdict})` : ''}.`)
  for (const u of lock.unpinned || []) console.log(`NOTE (${u.kind}): ${u.file}: ${u.note}`)
  process.exit(0)
}
console.error('DRIFT: this tool changed after it was reviewed. Do not run it. Review it again.')
for (const p of diff.modified) console.error('  modified: ' + p)
for (const p of diff.added) console.error('  added:    ' + p)
for (const p of diff.removed) console.error('  removed:  ' + p)
process.exit(1)
