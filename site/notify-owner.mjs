// Sends Joseph a message through his command centre (Telegram, and email when asked).
// Usage: node site/notify-owner.mjs "subject" file-or-text [--email]
import { readFileSync, existsSync } from 'node:fs'
import { centre } from '../digest/auto/oidc.mjs'

const [subject, what, flag] = process.argv.slice(2)
const text = existsSync(what || '') ? readFileSync(what, 'utf8') : String(what || '')
const body = `${subject}\n\n${text}`.replace(/\s*[—–]\s*/g, ', ')
try {
  const r = await centre('/api/jobs/notify', { subject, text: body, email: flag === '--email' }, 60000)
  console.log('Sent:', JSON.stringify(r))
} catch (e) {
  console.error('Could not send:', e.message)
  process.exit(1)
}
