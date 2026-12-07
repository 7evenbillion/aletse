// Sends one digest issue as a Kit broadcast.
// Usage: KIT_API_KEY=... node site/send-email.mjs digest/issues/YYYY-MM-DD.md
// Without KIT_API_KEY it only prints what it would send (safe dry run).
import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { parseIssue, renderIssueEmail } from './build.mjs'

const file = process.argv[2]
if (!file) { console.error('Give the issue file path.'); process.exit(1) }
const issue = parseIssue(readFileSync(file, 'utf8'), basename(file))
const body = {
  subject: `Aletse Weekly: ${issue.title}`,
  preview_text: issue.summary,
  description: `Aletse Weekly ${issue.date}`,
  content: renderIssueEmail(issue),
  public: true,
  published_at: new Date().toISOString(),
  // Send 2 hours from now, leaving a window to unschedule in Kit if the owner objects.
  send_at: new Date(Date.now() + 120 * 60 * 1000).toISOString(),
}

const key = process.env.KIT_API_KEY
if (!key) {
  console.log('KIT_API_KEY not set: dry run, nothing sent.')
  console.log(JSON.stringify({ ...body, content: body.content.slice(0, 300) + '...' }, null, 2))
  process.exit(0)
}

const res = await fetch('https://api.kit.com/v4/broadcasts', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-Kit-Api-Key': key },
  body: JSON.stringify(body),
})
const text = await res.text()
if (!res.ok) { console.error(`Kit refused the broadcast (${res.status}): ${text}`); process.exit(1) }
console.log(`Scheduled "${body.subject}" for ${body.send_at}. Kit replied: ${text.slice(0, 300)}`)
