// One-time move of Aletse Weekly readers from Kit to Resend.
// Reads the ACTIVE subscribers from Kit (unsubscribed, bounced and complained are left out),
// then hands the list to the command centre, which imports it into the Aletse list in Resend.
// Reads only from Kit: nothing in Kit is changed. Prints counts only, never addresses.
// Needs: KIT_API_KEY secret, and id-token: write (for the command centre).
import { centre } from './oidc.mjs'

const key = process.env.KIT_API_KEY
if (!key) { console.error('::error::KIT_API_KEY secret is not set, so the Kit list cannot be read.'); process.exit(1) }

async function count(status) {
  const r = await fetch(`https://api.kit.com/v4/subscribers?status=${status}&per_page=1&include_total_count=true`, { headers: { Accept: 'application/json', 'X-Kit-Api-Key': key } })
  if (!r.ok) return `unknown (${r.status})`
  const j = await r.json()
  return j.pagination?.total_count ?? 'unknown'
}

const emails = []
let after = ''
for (let page = 0; page < 200; page++) {
  const url = `https://api.kit.com/v4/subscribers?status=active&per_page=1000${after ? `&after=${encodeURIComponent(after)}` : ''}`
  const r = await fetch(url, { headers: { Accept: 'application/json', 'X-Kit-Api-Key': key } })
  if (!r.ok) { console.error(`::error::Kit refused the list (${r.status}): ${(await r.text()).slice(0, 300)}`); process.exit(1) }
  const j = await r.json()
  for (const s of j.subscribers || []) if (s.email_address && (s.state || 'active') === 'active') emails.push(String(s.email_address).trim().toLowerCase())
  if (!j.pagination?.has_next_page) break
  after = j.pagination.end_cursor
}
const unique = [...new Set(emails)]
const skipped = { cancelled: await count('cancelled'), bounced: await count('bounced'), complained: await count('complained') }
console.log(`::notice title=Kit list::Active ${unique.length}. Left out: unsubscribed ${skipped.cancelled}, bounced ${skipped.bounced}, complained ${skipped.complained}.`)
if (!unique.length) { console.log('No active subscribers to move.'); process.exit(0) }
if (process.env.DRY === 'yes') { console.log('Dry run: nothing imported.'); process.exit(0) }
const res = await centre('/api/jobs/aletse-import', { emails: unique }, 60000)
console.log(`::notice title=Resend import::Started import ${res.import_id} with ${res.count} readers.`)
