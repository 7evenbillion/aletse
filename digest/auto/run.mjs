// Writes this week's Aletse Weekly issue and social posts without needing a Claude session.
// Usage: node digest/auto/run.mjs            (writes digest/issues/DATE.md and digest/social/DATE.md)
// It follows digest/PROMPT.md: real items only, every link taken from what the sources published this week.
import { existsSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs'
import { gather, pageText, reachable } from './gather.mjs'
import { providers, parseJson } from './ai.mjs'

const date = process.env.ALETSE_DATE || new Date().toISOString().slice(0, 10)
const issuePath = `digest/issues/${date}.md`, socialPath = `digest/social/${date}.md`
const site = JSON.parse(readFileSync('site/config.json', 'utf8')).siteUrl
const log = (s) => { console.log(s); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, s + '\n\n') }
const result = { date, ok: false, provider: null, problems: [] }
const finish = (code) => { writeFileSync(process.env.ALETSE_RESULT || '/tmp/aletse-result.json', JSON.stringify(result, null, 2)); process.exit(code) }

if (existsSync(issuePath) && !process.env.ALETSE_IGNORE_EXISTING) { result.ok = true; result.exists = true; log(`Issue ${date} already exists. Nothing to do.`); finish(0) }

const { items, report } = await gather()
log(`Sources read:\n- ${report.join('\n- ')}`)
log(`${items.length} items from this week.`)
if (items.filter((x) => x.official).length < 3) { result.problems.push('Fewer than 3 official items found this week, sources may be unreachable.'); log(result.problems[0]); finish(1) }
const byId = new Map(items.map((x) => [x.id, x]))
const day = (t) => new Date(t).toISOString().slice(0, 10)
const lines = items.map((x) => `#${x.id} [${x.official ? 'OFFICIAL' : 'TREND/PRESS'} L${x.layer}] ${x.source}, ${day(x.date)}: ${x.title.slice(0, 110)}${x.desc ? ` | ${x.desc.slice(0, 90)}` : ''}`)

const SYSTEM = `You write Aletse Weekly. Promise: "Ignore most AI news. Here's what's left." Readers are busy everyday adults, business owners, professionals, parents, most do not code, anywhere in the world.
Rules: plain words, short sentences, verdicts. Never invent a product, feature, price, date or quote: use only facts in the numbered items or page text you are given. No dashes as punctuation (no em dash, no en dash, no hyphen between clauses). No hype words (revolutionary, game changer, insane, mind blowing). Never cynical or mocking. Aletse is independent: favour no company, including the one whose AI you are.
Answer with one JSON object only, no other text.`

function composePrompt(feedback) {
  return `Today is ${date}. These are this week's items, read straight from the sources (L1 trend scan, L2 big labs, L3 labs outside the usual three, L4 AI that does work, L5 AI in real sectors):
${lines.join('\n')}

Pick and write the issue:
- skip: 3 to 5 loud things most readers can safely ignore, one sharp fair sentence each on why. At least one from a TREND/PRESS item.
- worth: 2 to 4 developments that change what a normal person or small business can do. Each MUST use an OFFICIAL item id. At least 2 different layers, at least one item from L3, L4 or L5, at most 2 from one company. Consumer and business impact beats developer news.
- try: one thing a beginner can do in 10 minutes this week, tied to an OFFICIAL item, with the exact first step.
- title: "Skip X. Do Y." naming the top skip and the try action, under 80 characters, both parts end with a full stop.
- summary: one sentence under 160 characters: what to ignore, what matters, what to do.
- social: x (under 270 characters, leads with a skip then the one thing worth doing, ends with ${site}), linkedin (80 to 120 words, ends with ${site}), whatsapp (3 short lines then ${site}), discord (2 to 4 casual lines for an AI discussion channel, lead with the surprising fact or the skip, end with a question, NO links, never mention Aletse, a newsletter or any service, no @everyone or @here).
Whole issue under 420 words.
${feedback ? `\nYour last answer had these problems, fix them all:\n${feedback}\n` : ''}
JSON shape:
{"title":"","summary":"","skip":[{"thing":"","why":"","id":0}],"worth":[{"name":"under 50 characters","text":"one to three sentences","who":"one or more of: everyone, small businesses, builders","verdict":"USE | WAIT | SKIP","verdict_why":"one line","id":0}],"try":{"title":"under 45 characters","text":"two or three sentences: why, then the exact first step","id":0},"social":{"x":"","linkedin":"","whatsapp":"","discord":""}}`
}

const DASH = /[–—]|\s-\s/
const HYPE = /revolutionary|game.?changer|insane|mind.?blowing/i
const words = (s) => (s.match(/\b[\w'’]+\b/g) || []).length

// Small slips the model makes often; fixed here instead of asking again.
function shorten(t, max) {
  t = String(t || '').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max - 1)
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf(', '), cut.lastIndexOf('; '))
  return (end > max * 0.5 ? cut.slice(0, end) : cut.slice(0, cut.lastIndexOf(' '))).replace(/[,;:\s]+$/, '') + '.'
}
function fixup(d) {
  if (!d || typeof d !== 'object') return d
  if (d.title && !/\.$/.test(d.title.trim())) d.title = d.title.trim() + '.'
  if (d.summary) d.summary = shorten(d.summary, 160)
  for (const w of d.worth || []) if (w.name && w.name.length > 50) w.name = shorten(w.name, 50).replace(/\.$/, '')
  if (d.try?.title && d.try.title.length > 45) d.try.title = shorten(d.try.title, 45).replace(/\.$/, '')
  for (const w of d.worth || []) if (w.verdict) w.verdict = String(w.verdict).toUpperCase().trim()
  return d
}

function check(d) {
  const p = []
  if (!d || typeof d !== 'object') return ['Not a JSON object.']
  if (!/^Skip .+\. .+\.$/.test(d.title || '') || d.title.length > 80) p.push('title must be "Skip X. Do Y." under 80 characters ending with a full stop.')
  if (!d.summary || d.summary.length > 160) p.push('summary missing or over 160 characters.')
  const skip = d.skip || [], worth = d.worth || []
  if (skip.length < 3 || skip.length > 5) p.push('skip needs 3 to 5 items.')
  if (worth.length < 2 || worth.length > 4) p.push('worth needs 2 to 4 items.')
  if (!skip.some((s) => byId.get(+s.id) && !byId.get(+s.id).official)) p.push('at least one skip must use a TREND/PRESS item id.')
  for (const s of skip) if (!byId.get(+s.id)) p.push(`skip "${s.thing}" uses an id that is not in the list.`)
  const companies = {}, layers = new Set()
  for (const w of worth) {
    const it = byId.get(+w.id)
    if (!it || !it.official) { p.push(`worth "${w.name}" must use an OFFICIAL item id.`); continue }
    companies[it.source] = (companies[it.source] || 0) + 1; layers.add(it.layer)
    if (!/^(USE|WAIT|SKIP)$/.test(w.verdict || '')) p.push(`worth "${w.name}" verdict must be USE, WAIT or SKIP.`)
    if ((w.name || '').length > 50) p.push(`worth name "${w.name}" over 50 characters.`)
  }
  if (Object.values(companies).some((n) => n > 2)) p.push('at most 2 worth items from one company.')
  if (worth.length && layers.size < 2) p.push('worth items must come from at least 2 different layers.')
  if (![...skip, ...worth].some((x) => (byId.get(+x.id) || {}).layer >= 3)) p.push('at least one skip or worth item from L3, L4 or L5.')
  const t = byId.get(+(d.try || {}).id)
  if (!t || !t.official) p.push('try must use an OFFICIAL item id.')
  if (!d.try?.title || d.try.title.length > 45) p.push('try title missing or over 45 characters.')
  const so = d.social || {}
  if (!so.x || so.x.length > 270) p.push('social x missing or over 270 characters.')
  const lw = words(so.linkedin || ''); if (lw < 70 || lw > 130) p.push('social linkedin must be 80 to 120 words.')
  if (!so.whatsapp) p.push('social whatsapp missing.')
  if (!so.discord || /https?:|aletse|newsletter|@everyone|@here/i.test(so.discord)) p.push('social discord missing, or has a link or mentions Aletse.')
  const all = JSON.stringify(d)
  if (HYPE.test(all)) p.push('remove hype words.')
  return p
}

const clean = (s = '') => String(s).replace(/\s*[–—]\s*/g, ', ').replace(/\s+-\s+/g, ', ').replace(/ ,/g, ',').trim()

const label = (t) => clean(t).replace(/[.:\s]+$/, '')
const who = (t) => clean(t).split(/\s*[|/]\s*/).filter(Boolean).join(', ')
const oneLine = (t) => { const c = clean(t).replace(/^(The|This) (page|source|article) (explicitly )?(states|says|confirms) (that )?/i, ''); const m = c.match(/^.*?[.!?](\s|$)/); return (m ? m[0] : c).trim() }

function render(d) {
  const L = []
  L.push('---', `title: ${clean(d.title)}`, `date: ${date}`, `summary: ${clean(d.summary)}`, '---', '', '## Skip this week', '')
  for (const s of d.skip) L.push(`- **${label(s.thing)}:** ${clean(s.why)}`)
  L.push('', '## Worth your time', '')
  for (const w of d.worth) {
    L.push(`### ${clean(w.name)}`, clean(w.text), `**Who it's for:** ${who(w.who)}`, `**Verdict: ${w.verdict}.** ${oneLine(w.verdict_why)}`, `[Official source](${byId.get(+w.id).url})`, '')
  }
  L.push('## Try this', '', `### ${clean(d.try.title)}`, clean(d.try.text), '**Time:** 10 minutes', `[Do it now](${d.tryUrl || byId.get(+d.try.id).url})`, '')
  const issue = L.join('\n')
  const s = d.social
  const social = [`# Aletse Weekly ${date}: social posts`, '', '## 1. X', '', clean(s.x), '', '## 2. LinkedIn', '', clean(s.linkedin), '', '## 3. WhatsApp Status', '', clean(s.whatsapp), '', '## 4. Discord', '', clean(s.discord), ''].join('\n')
  return { issue, social }
}

// Re-read each Worth source page and let the model correct the wording to what the page itself says.
async function verify(call, d) {
  for (const w of d.worth) {
    const it = byId.get(+w.id)
    const text = await pageText(it.url, 4500)
    if (!text) { result.problems.push(`Could not open ${it.url}, kept the feed wording.`); continue }
    try {
      const v = parseJson(await call('You check facts. Use only the page text given. Answer with one JSON object only, no other words.',
        `Draft: ${JSON.stringify({ name: w.name, text: w.text, verdict_why: w.verdict_why })}\nPage text from ${it.url}:\n${text}\n\nReturn {"confirmed": true or false, "name": "", "text": "one to three plain sentences that only state what the page says", "verdict_why": ""}. confirmed is false if the page does not describe this development. No dashes as punctuation.`, 3000))
      if (v.confirmed === false) { result.problems.push(`Page did not confirm "${w.name}", dropped it.`); w.drop = true; continue }
      if (v.text) w.text = v.text
      if (v.name && v.name.length <= 50) w.name = v.name
      if (v.verdict_why) w.verdict_why = v.verdict_why
    } catch (e) { result.problems.push(`Check of "${w.name}" failed: ${e.message}`) }
  }
  d.worth = d.worth.filter((w) => !w.drop)
}

for (const prov of providers()) {
  let feedback = '', draft = null
  try {
    for (let attempt = 1; attempt <= 5; attempt++) {
      let d
      try { d = parseJson(await prov.call(SYSTEM, composePrompt(feedback), 8000)) }
      catch (e) {
        if (!(e instanceof SyntaxError) && !/No JSON/.test(e.message)) throw e
        feedback = `- Your last answer was not valid JSON (${e.message}). Answer with one complete JSON object only, double quotes, no trailing commas, no comments.`
        log(`${prov.name}, try ${attempt}: invalid JSON.`)
        continue
      }
      fixup(d)
      const p = check(d)
      if (!p.length) { draft = d; break }
      feedback = p.map((x) => `- ${x}`).join('\n')
      log(`${prov.name}, try ${attempt}: ${p.length} problems.`)
    }
    if (!draft) { result.problems.push(`${prov.name} could not meet the rules after 5 tries: ${feedback}`); continue }
    await verify(prov.call, draft)
    if (draft.worth.length < 2) { result.problems.push(`${prov.name}: too few items confirmed at their source.`); continue }
    if (!(await reachable(byId.get(+draft.try.id).url))) { result.problems.push('Try link did not open.'); continue }
    let { issue, social } = render(draft)
    const undash = (t) => t.split('\n').map((l) => l === '---' ? l : l.replace(/(\S)\s*[–—]\s*/g, '$1, ').replace(/(\S)\s+-\s+/g, '$1, ')).join('\n')
    issue = undash(issue); social = undash(social)
    if (words(issue.replace(/\(https?:[^)]+\)/g, '')) > 470) { result.problems.push(`${prov.name}: issue too long.`); continue }
    if (DASH.test(issue.replace(/\(https?:[^)]+\)/g, '').replace(/^---$/gm, '').replace(/^\s*-\s/gm, ''))) { result.problems.push(`${prov.name}: dashes left.`); continue }
    writeFileSync(issuePath, issue); writeFileSync(socialPath, social)
    result.ok = true; result.provider = prov.name; result.title = clean(draft.title)
    log(`Written by ${prov.name}: ${result.title}`)
    finish(0)
  } catch (e) {
    if (e instanceof SyntaxError) e.message = `answer was not valid JSON (${e.message})`
    result.problems.push(`${prov.name} failed: ${String(e.message).slice(0, 300)}`)
    log(`${prov.name} failed: ${String(e.message).slice(0, 300)}`)
  }
}
log(`No AI could write a valid issue.\n${result.problems.join('\n')}`)
finish(1)
