// Gets a short lived GitHub job token that proves this run is Joseph's own workflow.
// The command centre (josephtdnarnor.com) checks it, so no key is stored anywhere.
export const CENTRE = process.env.ALETSE_CENTRE_URL || 'https://www.josephtdnarnor.com'

export async function jobToken() {
  const url = process.env.ACTIONS_ID_TOKEN_REQUEST_URL, tok = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN
  if (!url || !tok) return null
  const r = await fetch(`${url}&audience=josephtdnarnor.com`, { headers: { Authorization: `Bearer ${tok}` }, signal: AbortSignal.timeout(20000) })
  if (!r.ok) throw new Error(`GitHub job token ${r.status}`)
  return (await r.json()).value
}

export async function centre(path, body, ms = 290000) {
  const t = await jobToken()
  if (!t) throw new Error('No GitHub job token (needs id-token: write)')
  const r = await fetch(CENTRE + path, { method: 'POST', headers: { 'content-type': 'application/json', Authorization: `Bearer ${t}` }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) })
  const text = await r.text()
  let j; try { j = JSON.parse(text) } catch { throw new Error(`${r.status} not JSON: ${text.slice(0, 200).replace(/\s+/g, ' ')}`) }
  if (!r.ok || j.ok === false) throw new Error(`${r.status} ${String(j.error || text).slice(0, 300)}`)
  return j
}
