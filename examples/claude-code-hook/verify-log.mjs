#!/usr/bin/env node
// Verifies the guard's hash-chained log. Exit 0 = intact, 1 = tampered or broken chain.
// Usage: node verify-log.mjs [path/to/actions.jsonl]
import { readFileSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createHash } from 'node:crypto'

const path = process.argv[2] || process.env.ALETSE_LOG || join(process.env.ALETSE_HOME || join(homedir(), '.aletse'), 'actions.jsonl')
if (!existsSync(path)) { console.error('No log at ' + path); process.exit(1) }
let prev = '0'.repeat(64), n = 0
for (const line of readFileSync(path, 'utf8').split('\n').filter(Boolean)) {
  let e; try { e = JSON.parse(line) } catch { console.error(`BROKEN: line ${n + 1} is not JSON`); process.exit(1) }
  const { hash, ...body } = e
  if (e.prev !== prev || e.seq !== n + 1 || createHash('sha256').update(prev + JSON.stringify(body)).digest('hex') !== hash) {
    console.error(`TAMPERED: chain breaks at entry ${n + 1}`); process.exit(1)
  }
  prev = hash; n++
}
console.log(`OK: ${n} entries, chain intact.`)
