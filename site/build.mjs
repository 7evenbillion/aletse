// Builds the Aletse Weekly site from digest/issues/*.md into site/dist.
// No dependencies. Run: node site/build.mjs
// Also exports renderIssueEmail() for the email workflow.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..')
const ISSUES = join(ROOT, 'digest', 'issues')
const DIST = join(HERE, 'dist')
export const config = JSON.parse(readFileSync(join(HERE, 'config.json'), 'utf8'))

const PROMISE = 'Every Monday: the hype you can safely skip, the few things worth your time, and one thing worth trying.'
const SKILL_CMD = 'npx skills add 7evenbillion/aletse --skill aletse'
const HELP_TITLE = 'Want AI doing real work in your business?'
const HELP_TEXT = 'We set up AI tools, skills and automations that save you hours every week: customer replies, documents, reports, follow ups.'
const HELP_NOTE = "Tell us what eats your time and we'll show you what AI can take off your plate."
const waLink = (msg = 'Hi, I read Aletse Weekly and I want help putting AI to work in my business.') => `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(msg)}`
const mailLink = (subject = 'AI help for my business (from Aletse Weekly)') => `mailto:${config.helpEmail}?subject=${encodeURIComponent(subject)}`

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const cap = (s) => s ? s[0].toUpperCase() + s.slice(1) : s
const two = (n) => String(n).padStart(2, '0')

function inline(s) {
  let t = esc(s)
  t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, a, u) => `<a href="${u}" rel="noopener">${a}</a>`)
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>')
  return t
}

/* ---------- Parsing ---------- */

export function parseIssue(src, file) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) throw new Error(`${file}: missing front matter`)
  const meta = {}
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':')
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim()
  }
  for (const k of ['title', 'date', 'summary']) if (!meta[k]) throw new Error(`${file}: front matter needs ${k}`)
  const issue = { ...meta, body: m[2].trim(), slug: meta.date }
  issue.parts = structure(issue.body)
  return issue
}

const ROLE = { 'skip this week': 'skip', 'ignore this week': 'skip', 'worth your time': 'worth', "what's new": 'worth', 'try this': 'try', 'one thing to try': 'try' }

function splitSections(body) {
  const out = {}
  for (const p of body.split(/^## /m).filter((x) => x.trim())) {
    const nl = p.indexOf('\n')
    const head = (nl < 0 ? p : p.slice(0, nl)).trim().toLowerCase()
    const role = ROLE[head]
    if (role) out[role] = nl < 0 ? '' : p.slice(nl + 1).trim()
  }
  return out
}

function pullLink(lines, label) {
  const i = lines.findIndex((l) => new RegExp(`^\\[${label}\\]\\((https?://[^)\\s]+)\\)`, 'i').test(l.trim()))
  if (i < 0) return null
  const url = lines[i].trim().match(/\((https?:\/\/[^)\s]+)\)/)[1]
  lines.splice(i, 1)
  return url
}

export function structure(body) {
  const s = splitSections(body)
  const skip = (s.skip || '').split('\n').map((l) => l.match(/^\s*[-*]\s+\*\*(.+?):?\*\*:?\s*(.*)$/)).filter(Boolean)
    .map((m) => ({ title: m[1].replace(/:$/, ''), why: m[2] }))
  const worth = (s.worth || '').split(/^### /m).filter((x) => x.trim()).map((chunk) => {
    const lines = chunk.split('\n')
    const title = lines.shift().replace(/^\d+\.\s*/, '').trim()
    const source = pullLink(lines, '[^\\]]*source[^\\]]*')
    let who = '', verdict = '', why = ''
    const text = []
    for (const l of lines.map((x) => x.trim()).filter(Boolean)) {
      let m
      if ((m = l.match(/^\*\*Who it's for:\*\*\s*(.*)$/i))) who = m[1]
      else if ((m = l.match(/^\*\*Verdict:\s*(USE|WAIT|SKIP)\.?\*\*\s*(.*)$/i))) { verdict = m[1].toUpperCase(); why = m[2] }
      else text.push(l)
    }
    return { title, text: text.join(' '), who, verdict, why, source }
  })
  let tryPart = null
  if (s.try) {
    const lines = s.try.split('\n')
    let title = 'One thing to try'
    if (/^###\s+/.test(lines[0] || '')) title = lines.shift().replace(/^###\s+/, '').trim()
    const link = pullLink(lines, 'Do it now')
    let time = ''
    const text = []
    for (const l of lines.map((x) => x.trim()).filter(Boolean)) {
      const m = l.match(/^\*\*Time:\*\*\s*(.*)$/i)
      if (m) time = m[1]; else text.push(l)
    }
    tryPart = { title, text: text.join(' '), time, link }
  }
  return { skip, worth, try: tryPart }
}

export function loadIssues() {
  if (!existsSync(ISSUES)) return []
  return readdirSync(ISSUES)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
    .map((f) => parseIssue(readFileSync(join(ISSUES, f), 'utf8'), f))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

const niceDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const shortDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).toUpperCase()

/* ---------- Icons ---------- */

const I = {
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill="currentColor"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.7 11.8 11.8 0 004.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3z"/></svg>',
  code: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
}

/* ---------- Styles ---------- */

const CSS = `
:root{--bg:#fbf8f3;--paper:#ffffff;--ink:#121212;--muted:#5f5b55;--line:#e7e0d5;
--red:#d1161f;--red-soft:#fdecec;--green:#127a35;--green-soft:#e8f5ec;--purple:#5b21b6;--purple-soft:#f1ebfb;--dark:#141414;
--serif:"Source Serif 4",Georgia,"Times New Roman",serif;--sans:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color-scheme:light}
*{box-sizing:border-box}html{scroll-behavior:smooth}html,body{margin:0;background:var(--bg);color:var(--ink)}
body{font:17px/1.6 var(--sans);-webkit-font-smoothing:antialiased}
a{color:inherit}svg{width:1em;height:1em;flex:none}
.wrap{max-width:720px;margin:0 auto;padding:0 20px}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px 0 14px;border-bottom:1px solid var(--line)}
.mark{text-decoration:none;display:inline-flex;flex-direction:column;line-height:1}
.mark b{font:800 34px/1 var(--serif);letter-spacing:-.03em}
.mark i{font:600 11px/1 var(--sans);font-style:normal;letter-spacing:.42em;margin-top:5px;padding-left:2px}
.top nav{display:flex;gap:16px;font-size:15px;font-weight:600}@media (max-width:380px){.top nav{gap:12px;font-size:14px}}.top nav a{text-decoration:none;color:var(--muted)}.top nav a.hot{color:var(--red)}
.screen{padding:40px 0 44px;scroll-margin-top:0}
@media (max-width:720px){.screen{min-height:100svh;padding-top:28px}}
h1,h2,h3{font-family:var(--serif);letter-spacing:-.02em;margin:0}
.hero h1{font-size:clamp(40px,10.6vw,74px);line-height:1;font-weight:800}
.hero h1 span{display:inline-block;margin-top:12px;background:var(--red);color:#fff;font-style:italic;font-weight:700;padding:4px 14px 8px;border-radius:6px;line-height:1.05;white-space:nowrap;font-size:.92em}
.promise{margin:22px 0 0;padding-left:14px;border-left:3px solid var(--red);font-size:18px;line-height:1.5}
.join{display:flex;margin:26px 0 8px;border:1.5px solid var(--ink);border-radius:10px;overflow:hidden;background:var(--paper)}
.join label{display:flex;align-items:center;padding-left:14px;color:var(--muted)}
.join input{flex:1;min-width:0;border:0;padding:15px 12px;font:inherit;background:transparent;color:var(--ink);outline:none}
.join button{border:0;background:var(--red);color:#fff;font:700 16px var(--sans);padding:0 18px;display:flex;align-items:center;gap:8px;cursor:pointer;white-space:nowrap}
@media (max-width:480px){.join{flex-direction:column;border:0;background:transparent;gap:8px;overflow:visible}.join label{display:none}.join input{border:1.5px solid var(--ink);border-radius:10px;background:var(--paper);padding:15px 14px}.join button{justify-content:center;padding:15px;border-radius:10px}}
.fine{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);text-align:center;margin:8px 0 0}
.filter{margin-top:34px}
.filter-head{display:flex;justify-content:space-between;align-items:center;padding-bottom:10px;border-bottom:2px solid var(--ink)}
.filter-head b{font-size:13px;letter-spacing:.18em;text-transform:uppercase}
.pill{font:700 13px var(--sans);background:var(--red);color:#fff;padding:5px 10px;border-radius:6px;letter-spacing:.04em}
.row{display:flex;align-items:center;gap:16px;padding:16px 2px;border-bottom:1px solid var(--line);text-decoration:none}
.dot{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:22px;flex:none}
.row div{flex:1}.row strong{display:block;font-size:15px;letter-spacing:.08em;text-transform:uppercase}.row span{color:var(--muted);font-size:15px;line-height:1.35}
.row .dot{color:#fff;font-size:22px}.row>span:last-child{font-size:22px}
.c-red{color:var(--red)}.c-green{color:var(--green)}.c-purple{color:var(--purple)}
.b-red{background:var(--red)}.b-green{background:var(--green)}.b-purple{background:var(--purple)}
.btn{display:flex;justify-content:center;align-items:center;gap:10px;width:100%;padding:16px 20px;border-radius:12px;border:0;font:700 17px var(--sans);text-decoration:none;cursor:pointer;color:#fff}
.band{display:flex;align-items:center;gap:14px;color:#fff;padding:16px 18px;border-radius:12px}
.band .dot{background:rgba(255,255,255,.18);width:42px;height:42px;font-size:21px}
.band h2{font:800 24px/1.1 var(--sans);letter-spacing:.01em;text-transform:uppercase}.band p{margin:2px 0 0;font-size:15px;opacity:.9}
.issue-title{font-size:clamp(28px,6.5vw,40px);line-height:1.08;font-weight:800;margin:6px 0 0}
.meta{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);font-weight:600}
.skips{list-style:none;margin:18px 0 0;padding:0}
.skips li{display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:start;padding:16px 0;border-bottom:1px solid var(--line)}
.skips .n{font:800 22px/1.2 var(--serif);color:var(--red)}
.skips h3{font:700 18px/1.3 var(--sans);letter-spacing:-.01em}.skips p{margin:3px 0 0;color:var(--muted);font-size:15.5px;line-height:1.45}
.tag{font:800 12px var(--sans);letter-spacing:.08em;padding:4px 10px;border-radius:999px;border:1.5px solid currentColor;white-space:nowrap}
.worths{margin:18px 0 0}
.worth{padding:18px 0;border-bottom:1px solid var(--line)}
.worth h3{font-size:22px;line-height:1.2;font-weight:800}.worth p{margin:8px 0 0;font-size:16px}
.verdict{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin-top:10px;font-size:15px}
.v{font:800 12px var(--sans);letter-spacing:.08em;padding:4px 10px;border-radius:999px}
.v-USE{background:var(--green);color:#fff}.v-WAIT{border:1.5px solid var(--purple);color:var(--purple)}.v-SKIP{border:1.5px solid var(--red);color:var(--red)}
.who{color:var(--muted)}
.src{display:inline-flex;align-items:center;gap:6px;margin-top:10px;font-weight:700;font-size:15px;color:var(--green);text-decoration:none}
.trycard{margin-top:22px;padding:22px 0 0;border-top:1px solid var(--line)}
.trycard h3{font-size:clamp(28px,7vw,38px);line-height:1.08;font-weight:800}
.trycard p{margin:12px 0 0}
.trymeta{display:flex;align-items:center;gap:8px;margin:16px 0 18px;font:800 14px var(--sans);letter-spacing:.06em;text-transform:uppercase;color:var(--purple)}
.trymeta svg{font-size:20px}
.kicker{display:inline-flex;align-items:center;gap:8px;font:800 12px var(--sans);letter-spacing:.16em;text-transform:uppercase;padding:6px 10px;border-radius:6px;color:#fff}
.skill h2,.help h2{font-size:clamp(30px,7vw,40px);line-height:1.06;font-weight:800;margin:14px 0 0}
.skill p{margin:12px 0 0}
.cmd{display:flex;align-items:center;gap:10px;margin:16px 0;padding:12px 14px;border-radius:10px;background:var(--paper);border:1px solid var(--line);font:14px/1.4 ui-monospace,Menlo,monospace;word-break:break-word}
.cmd svg{color:var(--green);font-size:18px}
.help{margin-top:30px;background:var(--dark);color:#fff;border-radius:16px;padding:26px 22px}
.help p{margin:12px 0 0;color:#e8e5df}.help .note{padding-left:12px;border-left:3px solid var(--red);color:#fff}
.help .actions{display:grid;gap:10px;margin-top:22px}
.btn-wa{background:#1fa855}.btn-mail{background:#fff;color:var(--ink)}
.btn svg{font-size:22px}
footer{text-align:center;padding:30px 0 44px}
footer .mark{align-items:center}footer nav{display:flex;justify-content:center;gap:18px;margin-top:14px;font-size:15px;font-weight:600}
footer nav a{text-decoration:none}footer small{display:block;margin-top:14px;color:var(--muted);font-size:13px;line-height:1.5}
.archive{list-style:none;padding:0;margin:20px 0 0}.archive li{padding:16px 0;border-bottom:1px solid var(--line)}
.archive a{font:800 20px/1.25 var(--serif);text-decoration:none}.archive span{display:block;margin-top:4px;color:var(--muted);font-size:15px}

.btn-ghost{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.4)}
.svc-hero h1{font-size:clamp(44px,11vw,72px);line-height:1;font-weight:800}
.svc-hero h1 span{display:inline-block;margin-top:12px;background:var(--red);color:#fff;font-style:italic;font-weight:700;padding:4px 14px 8px;border-radius:6px;font-size:.9em}
.lead{font-size:19px;line-height:1.55;margin:22px 0 0}
.svc-h{font-size:clamp(30px,7vw,42px);line-height:1.06;font-weight:800;margin:0 0 14px}
.eyebrow{display:block;font:800 12px var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--red);margin-bottom:10px}
.steps{list-style:none;margin:22px 0 0;padding:0;counter-reset:s}
.steps li{position:relative;padding:0 0 22px 58px;border-left:2px solid var(--line);margin-left:20px}
.steps li:last-child{border-left-color:transparent;padding-bottom:0}
.steps li::before{counter-increment:s;content:counter(s);position:absolute;left:-21px;top:-2px;width:40px;height:40px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center;font:800 16px var(--sans)}
.steps .when{font:800 12px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--red)}
.steps h3{font-size:22px;margin:2px 0 6px}.steps p{margin:0;font-size:16px}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.tags span{font-size:13px;padding:4px 10px;border:1px solid var(--line);border-radius:999px;background:var(--paper)}
.cur{display:inline-flex;border:1.5px solid var(--ink);border-radius:999px;padding:3px;margin:6px 0 18px}
.cur button{border:0;background:transparent;font:700 14px var(--sans);padding:8px 16px;border-radius:999px;cursor:pointer;color:var(--ink)}
.cur button[aria-pressed="true"]{background:var(--ink);color:#fff}
.plans{display:grid;gap:14px}
.plan{border:1.5px solid var(--line);border-radius:14px;padding:20px;background:var(--paper)}
.plan.main{border-color:var(--ink);box-shadow:0 0 0 1px var(--ink)}
.plan .who{font-size:14px;color:var(--muted)}
.plan h3{font-size:24px;line-height:1.15;margin:4px 0 8px}
.plan .price{font:800 15px var(--sans);margin:12px 0 14px}.plan .price b{font-size:28px;letter-spacing:-.02em}
.plan ul{margin:0 0 16px;padding-left:18px;font-size:15.5px}.plan li{margin:0 0 5px}
.plan .credit{font-size:14px;background:var(--green-soft);color:var(--green);padding:8px 12px;border-radius:8px;margin:0 0 14px;font-weight:600}
.btn-line{background:transparent;color:var(--ink);border:1.5px solid var(--ink)}
.fineprint{font-size:14px;color:var(--muted);margin-top:14px}
.gains{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px}
.gains div{padding:14px;border-radius:12px;background:var(--paper);border:1px solid var(--line);font-weight:600;font-size:15px;line-height:1.35}
.gains div::before{content:"✓";display:block;color:var(--green);font-weight:800;margin-bottom:4px}
.trust{list-style:none;padding:0;margin:18px 0 0}.trust li{padding:14px 0;border-bottom:1px solid var(--line);font-size:16px}.trust b{display:block}
@media (max-width:720px){.flow .screen{min-height:0}}
.flow .screen{padding:30px 0}
[data-cur="usd"] .ghs,[data-cur="ghs"] .usd,:root:not([data-cur]) .usd{display:none}
@media (min-width:721px){.plans{grid-template-columns:1fr 1fr}}
`

/* ---------- Building blocks ---------- */

const mark = () => `<a class="mark" href="/" aria-label="Aletse Weekly home"><b>Aletse</b><i>WEEKLY</i></a>`

function joinForm(id = 'join') {
  if (!config.signupUrl) return ''
  // Posts to the command centre (josephtdnarnor.com), which adds the reader to the Resend list.
  // Bot guard: off-screen trap field "website" and a signed fill-time token (_fg) filled in by joinScript().
  return `<form class="join" id="${id}" action="${esc(config.signupUrl)}" method="post">
<label for="${id}-email">${I.mail}<span style="position:absolute;left:-9999px">Email</span></label>
<input id="${id}-email" type="email" name="email" required placeholder="Your email address" autocomplete="email">
<div aria-hidden="true" style="position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
<input type="hidden" name="_fg" value="">
<button type="submit">Get it every Monday ${I.arrow}</button></form>
<p class="fine">Free. One email a week. Unsubscribe anytime.</p>`
}

// Fetches the fill-time token for every sign-up form, and shows the result after a sign-up.
function joinScript() {
  if (!config.tokenUrl) return ''
  return `<script>(function(){var f=document.querySelectorAll('form.join');if(!f.length)return;
fetch(${JSON.stringify(config.tokenUrl)},{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){f.forEach(function(x){var i=x.querySelector('input[name=_fg]');if(i)i.value=j.token||''})}).catch(function(){});
var s=(location.search.match(/[?&]joined=([a-z]+)/)||[])[1];if(!s)return;
var m={ok:"You're in. The next issue reaches you on Monday.",bad:'That email address does not look right. Please try again.',wait:'Too many tries. Please wait an hour and try again.',error:'Something went wrong on our side. Please try again in a minute.'}[s];if(!m)return;
var p=document.createElement('p');p.id='joined';p.className='fine';p.setAttribute('role','status');p.style.cssText='font-size:15px;letter-spacing:0;text-transform:none;color:inherit;font-weight:700;margin-top:12px';p.textContent=m;f[0].insertAdjacentElement('afterend',p);
if(history.replaceState)history.replaceState(null,'',location.pathname)})();</script>`
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

function filterCard(issue) {
  const p = issue.parts
  const rows = [
    ['skip', 'red', I.x, 'Skip this week', `${plural(p.skip.length, 'AI story', 'AI stories')} you don't need to waste time on.`],
    ['worth', 'green', I.check, 'Worth your time', `${plural(p.worth.length, 'development', 'developments')} that actually matter.`],
    ['try', 'purple', I.bolt, 'One thing to try', `A ${p.try && p.try.time ? esc(p.try.time.toLowerCase().replace(/minutes\b/, 'minute')) : '10 minute'} action you can do today.`],
  ]
  return `<div class="filter"><div class="filter-head"><b>This week's filter</b><span class="pill">${shortDate(issue.date)}</span></div>
${rows.map(([id, c, ic, t, s]) => `<a class="row" href="#${id}"><span class="dot b-${c}">${ic}</span><div><strong class="c-${c}">${t}</strong><span>${s}</span></div><span class="c-${c}">${I.arrow}</span></a>`).join('')}</div>`
}

function band(color, icon, title, sub) {
  return `<div class="band b-${color}"><span class="dot">${icon}</span><div><h2>${title}</h2><p>${sub}</p></div></div>`
}

function skipScreen(issue) {
  const s = issue.parts.skip
  return `<section class="screen" id="skip">${band('red', I.x, 'Skip this week', `${plural(s.length, 'AI story', 'AI stories')} you can safely ignore.`)}
<ol class="skips">${s.map((it, i) => `<li><span class="n">${two(i + 1)}</span><div><h3>${inline(it.title)}</h3><p>${inline(cap(it.why))}</p></div><span class="tag c-red">SKIP</span></li>`).join('')}</ol></section>`
}

function worthScreen(issue) {
  const w = issue.parts.worth
  return `<section class="screen" id="worth">${band('green', I.check, 'Worth your time', `${plural(w.length, 'development', 'developments')} that actually matter.`)}
<div class="worths">${w.map((it) => `<div class="worth"><h3>${inline(it.title)}</h3><p>${inline(it.text)}</p>
<div class="verdict">${it.verdict ? `<span class="v v-${it.verdict}">${it.verdict}</span>` : ''}<span>${inline(it.why)}</span></div>
${it.who ? `<div class="verdict who">For: ${inline(it.who)}</div>` : ''}
${it.source ? `<a class="src" href="${esc(it.source)}" rel="noopener">Official source ${I.arrow}</a>` : ''}</div>`).join('')}</div></section>`
}

function tryScreen(issue) {
  const t = issue.parts.try
  if (!t) return ''
  return `<section class="screen" id="try">${band('purple', I.bolt, 'Try this', 'A practical action you can do this week.')}
<div class="trycard"><h3>${inline(t.title)}</h3><p>${inline(t.text)}</p>
<div class="trymeta">${I.clock} ${esc(t.time || '10 minutes')}</div>
${t.link ? `<a class="btn b-purple" href="${esc(t.link)}" rel="noopener">Do it now ${I.arrow}</a>` : ''}</div></section>`
}

function skillHelpScreen() {
  const wa = config.whatsapp ? `<a class="btn btn-wa" href="${esc(waLink())}" rel="noopener">${I.wa} Chat on WhatsApp ${I.arrow}</a>` : ''
  const em = config.helpEmail ? `<a class="btn btn-mail" href="${esc(mailLink())}">${I.mail} Send an email ${I.arrow}</a>` : ''
  return `<section class="screen" id="help">
<div class="skill" id="skill"><span class="kicker b-green">${I.code} Free and open source</span>
<h2>Read it before your agent runs it.</h2>
<p>Aletse is a free skill for Claude Code. Paste any repo, skill, MCP server or AI tool and it reads the real source, then tells you what it touches, the risk, and whether to use it, wait, or skip it. In a blind test of 30 questions it beat the same AI without it 28 times.</p>
<div class="cmd">${I.code}<span>${SKILL_CMD}</span></div>
<a class="btn b-green" href="${esc(config.repoUrl)}" rel="noopener">Use it ${I.arrow}</a></div>
${wa || em ? `<div class="help"><span class="kicker b-red">Get help</span><h2>${HELP_TITLE}</h2><p>${HELP_TEXT}</p><p class="note">${HELP_NOTE}</p><div class="actions">${wa}${em}<a class="btn btn-ghost" href="/services/">See packages and prices ${I.arrow}</a></div></div>` : ''}
</section>`
}

function page({ title, description, path, body }) {
  const url = config.siteUrl + path
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}"><link rel="alternate" type="application/rss+xml" title="${esc(config.siteName)}" href="/feed.xml">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(url)}"><meta property="og:type" content="website">
<meta name="twitter:card" content="summary"><meta name="theme-color" content="#fbf8f3">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Source+Serif+4:ital,opsz,wght@0,8..60,700;0,8..60,800;1,8..60,700&display=swap" rel="stylesheet">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23d1161f'/%3E%3Ctext x='16' y='23' font-family='Georgia' font-size='21' font-weight='800' fill='white' text-anchor='middle'%3EA%3C/text%3E%3C/svg%3E">
<style>${CSS}</style></head><body><div class="wrap">
<header class="top">${mark()}<nav><a href="/">Home</a><a href="/archive/">Archive</a><a class="hot" href="/services/">Get help</a></nav></header>
${body}
<footer>${mark()}<nav><a href="/">Home</a><a href="/archive/">Archive</a><a href="${esc(config.repoUrl)}">The skill</a><a class="c-red" href="/services/">Services</a></nav>
<small>${esc(config.tagline)} Written with the open source Aletse skill, checked against official sources, approved by a human.</small></footer>
</div>${joinScript()}</body></html>`
}

function issueScreens(issue) {
  return skipScreen(issue) + worthScreen(issue) + tryScreen(issue) + skillHelpScreen()
}

/* ---------- Email ---------- */

export function renderIssueEmail(issue) {
  const p = issue.parts
  const RED = '#d1161f', GREEN = '#127a35', PURPLE = '#5b21b6', MUTED = '#5f5b55'
  const head = (c, t, s) => `<div style="background:${c};color:#fff;border-radius:10px;padding:12px 16px;margin:28px 0 6px"><div style="font:800 18px Arial,sans-serif;letter-spacing:.04em;text-transform:uppercase">${t}</div><div style="font-size:14px;opacity:.9">${s}</div></div>`
  const pill = (v) => v === 'USE' ? `<span style="background:${GREEN};color:#fff;border-radius:99px;padding:2px 9px;font:800 12px Arial">USE</span>` : `<span style="border:1.5px solid ${v === 'WAIT' ? PURPLE : RED};color:${v === 'WAIT' ? PURPLE : RED};border-radius:99px;padding:1px 8px;font:800 12px Arial">${v}</span>`
  const skips = p.skip.map((s, i) => `<p style="margin:12px 0"><b style="color:${RED}">${two(i + 1)}</b>&nbsp; <b>${inline(s.title)}</b><br><span style="color:${MUTED}">${inline(cap(s.why))}</span></p>`).join('')
  const worths = p.worth.map((w) => `<div style="padding:12px 0;border-bottom:1px solid #e7e0d5"><p style="margin:0;font:800 19px Georgia,serif">${inline(w.title)}</p><p style="margin:6px 0">${inline(w.text)}</p><p style="margin:6px 0">${w.verdict ? pill(w.verdict) : ''} ${inline(w.why)}</p>${w.who ? `<p style="margin:4px 0;color:${MUTED}">For: ${inline(w.who)}</p>` : ''}${w.source ? `<a href="${w.source}" style="color:${GREEN};font-weight:700">Official source</a>` : ''}</div>`).join('')
  const t = p.try
  const tryHtml = t ? `<div style="background:#f1ebfb;border-left:4px solid ${PURPLE};border-radius:10px;padding:16px"><p style="margin:0;font:800 22px Georgia,serif">${inline(t.title)}</p><p style="margin:8px 0">${inline(t.text)}</p><p style="margin:8px 0;color:${PURPLE};font-weight:800">${esc((t.time || '10 minutes').toUpperCase())}</p>${t.link ? `<a href="${t.link}" style="display:inline-block;background:${PURPLE};color:#fff;padding:10px 16px;border-radius:8px;font-weight:700;text-decoration:none">Do it now</a>` : ''}</div>` : ''
  const help = config.whatsapp || config.helpEmail ? `<div style="margin:24px 0 0;padding:20px;border-radius:12px;background:#141414;color:#fff">
<span style="background:${RED};color:#fff;padding:4px 8px;border-radius:5px;font:800 11px Arial;letter-spacing:.14em">GET HELP</span>
<p style="margin:12px 0 8px;font:800 22px Georgia,serif">${HELP_TITLE}</p><p style="margin:0 0 8px;color:#e8e5df">${HELP_TEXT} ${HELP_NOTE}</p>
${config.whatsapp ? `<a href="${esc(waLink())}" style="display:inline-block;background:#1fa855;color:#fff;padding:11px 16px;border-radius:8px;font-weight:700;text-decoration:none;margin:6px 8px 0 0">Chat on WhatsApp</a>` : ''}${config.helpEmail ? `<a href="${esc(mailLink())}" style="display:inline-block;background:#fff;color:#121212;padding:11px 16px;border-radius:8px;font-weight:700;text-decoration:none;margin-top:6px">Send an email</a>` : ''}<p style="margin:12px 0 0"><a href="${config.siteUrl}/services/" style="color:#fff;font-weight:700">See packages and prices</a></p></div>` : ''
  return `<p style="color:${MUTED};font-size:13px;letter-spacing:.1em">${shortDate(issue.date)} · <a href="${config.siteUrl}/issues/${issue.slug}/" style="color:${MUTED}">Read on the web</a></p>
<h1 style="font:800 28px/1.1 Georgia,serif;margin:6px 0 0">${esc(issue.title)}</h1>
${head(RED, 'Skip this week', `${plural(p.skip.length, 'AI story', 'AI stories')} you can safely ignore.`)}${skips}
${head(GREEN, 'Worth your time', `${plural(p.worth.length, 'development', 'developments')} that actually matter.`)}${worths}
${t ? head(PURPLE, 'Try this', 'A practical action you can do this week.') + tryHtml : ''}
<div style="margin:28px 0 0;padding:18px;border:2px solid ${GREEN};border-radius:12px">
<span style="background:${GREEN};color:#fff;padding:4px 8px;border-radius:5px;font:800 11px Arial;letter-spacing:.14em">FREE AND OPEN SOURCE</span>
<p style="margin:12px 0 6px;font:800 22px Georgia,serif">Read it before your agent runs it.</p>
<p style="margin:0 0 10px">Aletse is a free skill for Claude Code. Paste any repo, skill or AI tool and it tells you what it touches, the risk, and whether to use it, wait, or skip it. In a blind test it beat the same AI without it 28 times out of 30.</p>
<p style="margin:0 0 10px;font-family:monospace;font-size:13px;background:#fbf8f3;padding:10px;border-radius:8px">${SKILL_CMD}</p>
<a href="${config.repoUrl}" style="display:inline-block;background:${GREEN};color:#fff;padding:10px 16px;border-radius:8px;font-weight:700;text-decoration:none">Use it</a></div>
${help}
<p style="margin-top:24px;color:${MUTED};font-size:13px">You get this because you signed up at ${esc(config.siteUrl.replace(/^https?:\/\//, ''))}. Forward it to someone drowning in AI news.</p>`
}


/* ---------- Services ---------- */

const PLANS = [
  { id: 'audit', who: 'Individuals, founders, professionals, small businesses', name: '5-Day Time Audit',
    ghs: 'GHS 2,500', usd: '$350', unit: '',
    items: ['We review how you or your team work today', 'We find your biggest time leaks', 'We tell you what to eliminate, simplify or automate', 'You get a time and money savings estimate'],
    credit: '100% of the audit fee is credited if you go ahead with a 30-day package.',
    cta: 'Book the 5-Day Time Audit', msg: 'Hi, I want to book the Aletse 5-Day Time Audit.' },
  { id: 'personal', main: true, who: 'Founders, executives, busy professionals', name: 'Aletse Personal: 30-Day Time Recovery',
    ghs: 'GHS 10,000', usd: '$1,200', unit: '',
    items: ['Up to 3 high-impact workflows eliminated, simplified or automated', 'Admin, follow ups, scheduling, reporting, research, communication', 'Built, tested and handed over with training', 'Before and After report on day 30'],
    cta: 'Start Aletse Personal', msg: 'Hi, I am interested in Aletse Personal: 30-Day Time Recovery.' },
  { id: 'business', main: true, who: 'SMEs, clinics, schools, agencies and teams', name: 'Aletse Business: 30-Day Team Time Recovery',
    ghs: 'GHS 25,000', usd: '$3,000', unit: '',
    items: ['Up to 3 high-impact team workflows automated', 'Client onboarding, invoicing, reporting, data entry, follow ups, internal admin', 'Staff training, monitoring and refinement', 'Efficiency report with hours recovered and value'],
    cta: 'Start Aletse Business', msg: 'Hi, I am interested in Aletse Business: 30-Day Team Time Recovery for my organisation.' },
  { id: 'care', who: 'Existing Aletse clients', name: 'Aletse Care',
    ghs: 'GHS 2,000', usd: '$300', unit: '/month',
    items: ['Monitoring and maintenance', 'Fixes and updates when your tools change', '1 minor workflow improvement every month'],
    cta: 'Ask about Aletse Care', msg: 'Hi, I am an Aletse client and I want to ask about Aletse Care.' },
]

const JOURNEY = [
  ['Days 1 to 5', 'Find where your time goes', 'We look at what you or your team actually do to hit your targets, and spot the waste.', ['Repetitive work', 'Unnecessary steps', 'Manual data entry', 'Follow ups', 'Reporting', 'Admin', 'Communication']],
  ['Days 6 and 7', 'Your time saving plan', 'What you do now, what is wasting time, what we will change, and how much time you get back. You approve the plan before we build anything.', []],
  ['Days 8 to 20', 'We build your system', 'Around the tools you already use. Where it matters, important actions wait for your approval before the system completes them.', ['Email', 'WhatsApp', 'Spreadsheets', 'Forms', 'Calendars', 'Accounting', 'CRM', 'Customer records', 'Reporting']],
  ['Days 21 to 27', 'Test, run and improve', 'We put it into real use, watch it, fix problems and refine it until it works in your actual environment.', []],
  ['Days 28 to 30', 'Handover and training', 'We train you or your team, with simple instructions on how to use it and what to do if something needs attention.', []],
  ['Day 30', 'Before and After report', 'Time before, time after, hours recovered, faster processes, errors reduced, estimated yearly time recovered and, where measurable, its money value.', []],
]

function servicesPage() {
  const price = (p) => `<p class="price">From <b class="ghs">${p.ghs}</b><b class="usd">${p.usd}</b>${p.unit}</p>`
  const plans = PLANS.map((p) => `<div class="plan${p.main ? ' main' : ''}" id="${p.id}"><span class="who">${esc(p.who)}</span><h3>${esc(p.name)}</h3>${price(p)}
<ul>${p.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>${p.credit ? `<p class="credit">${esc(p.credit)}</p>` : ''}
<a class="btn ${p.main ? 'b-red' : 'btn-line'}" href="${esc(waLink(p.msg))}" rel="noopener">${esc(p.cta)} ${I.arrow}</a></div>`).join('')
  const steps = JOURNEY.map(([when, h, p, tags]) => `<li><span class="when">${when}</span><h3>${h}</h3><p>${p}</p>${tags.length ? `<div class="tags">${tags.map((x) => `<span>${x}</span>`).join('')}</div>` : ''}</li>`).join('')
  const gains = ['Less repetitive work', 'Faster processes', 'Fewer forgotten follow ups', 'Fewer copy and paste mistakes', 'Less admin pressure', 'More output from the same team', 'More time for customers and growth', 'More time outside work']
  const body = `<div class="flow">
<section class="screen svc-hero"><span class="eyebrow">Aletse for business</span><h1>Automate the work.<br><span>Keep the life.</span></h1>
<p class="lead">You should not spend your best hours on repetitive work. We find the work eating your time, fix what can be fixed, build the system for you, and measure the result.</p>
<p class="promise">You don't have to learn technology. We build and run it with you.</p>
<div class="actions" style="display:grid;gap:10px;margin-top:26px"><a class="btn b-red" href="#plans">See packages and prices ${I.arrow}</a>
<a class="btn btn-wa" href="${esc(waLink('Hi, I want to talk about Aletse for my business.'))}" rel="noopener">${I.wa} Talk to us on WhatsApp</a></div></section>

<section class="screen"><span class="eyebrow">How we think</span><h2 class="svc-h">We find the work you should skip. Then we automate what's left.</h2>
<p class="lead">You are spending time every week on things that could be done faster or not at all. We find those tasks, redesign them, and build systems to handle them. Aletse does not automate for the sake of automation: first we eliminate and simplify, then we automate.</p>
<div class="tags" style="margin-top:18px"><span>Find the waste</span><span>Fix the process</span><span>Automate the work</span><span>Measure the result</span></div></section>

<section class="screen"><span class="eyebrow">Your 30 days</span><h2 class="svc-h">What happens, day by day</h2><ol class="steps">${steps}</ol></section>

<section class="screen" id="plans"><span class="eyebrow">Packages</span><h2 class="svc-h">Choose where to start</h2>
<div class="cur" role="group" aria-label="Currency"><button type="button" data-set="ghs" aria-pressed="true">Ghana (GHS)</button><button type="button" data-set="usd" aria-pressed="false">International (USD)</button></div>
<div class="plans">${plans}</div>
<p class="fineprint">Prices are starting points. Your final price depends on the number and complexity of workflows, the tools involved and how much we implement. You get a fixed quote before any work starts. Payment by mobile money, bank transfer or card.</p></section>

<section class="screen"><span class="eyebrow">The result</span><h2 class="svc-h">What you should notice</h2><div class="gains">${gains.map((g) => `<div>${g}</div>`).join('')}</div></section>

<section class="screen"><span class="eyebrow">Trust</span><h2 class="svc-h">Your business stays yours</h2><ul class="trust">
<li><b>You approve before we build.</b>Nothing is built until you sign off the plan.</li>
<li><b>Important actions wait for you.</b>Where it matters, the system asks for your approval before it sends, pays or deletes.</li>
<li><b>Your data stays in your accounts.</b>We build on the tools you already use, and you own everything we build. NDA available.</li>
<li><b>Measured, not promised.</b>Day 30 ends with a Before and After report, so you see the hours recovered in numbers.</li></ul></section>

<section class="screen" style="min-height:auto"><div class="help" style="margin-top:0"><span class="kicker b-red">Ready?</span><h2>Get your time back.</h2>
<p>Start with the 5-Day Time Audit. We find your biggest time leaks and show you what can be fixed. If you go ahead with a 30-day package, the audit fee is credited in full.</p>
<div class="actions"><a class="btn btn-wa" href="${esc(waLink('Hi, I want to book the Aletse 5-Day Time Audit.'))}" rel="noopener">${I.wa} Book on WhatsApp ${I.arrow}</a>
<a class="btn btn-mail" href="${esc(mailLink('Booking the Aletse 5-Day Time Audit'))}">${I.mail} Book by email ${I.arrow}</a></div></div></section>
<script>(function(){var r=document.documentElement,b=document.querySelectorAll('.cur button');function set(c){r.setAttribute('data-cur',c);b.forEach(function(x){x.setAttribute('aria-pressed',String(x.dataset.set===c))})}
var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}set(tz==='Africa/Accra'?'ghs':'usd');b.forEach(function(x){x.addEventListener('click',function(){set(x.dataset.set)})})})();</script></div>`
  return page({ title: `Aletse for business: Automate the work. Keep the life.`, description: 'We find the work you should skip, then automate what is left. 5-Day Time Audit, 30-day Personal and Business packages, and Aletse Care.', path: '/services/', body })
}

/* ---------- Pages ---------- */

function rss(issues) {
  const items = issues.map((i) => `<item><title>${esc(i.title)}</title><link>${config.siteUrl}/issues/${i.slug}/</link><guid>${config.siteUrl}/issues/${i.slug}/</guid><pubDate>${new Date(i.date + 'T06:00:00Z').toUTCString()}</pubDate><description>${esc(i.summary)}</description></item>`).join('')
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(config.siteName)}</title><link>${config.siteUrl}/</link><description>${esc(config.tagline)}</description>${items}</channel></rss>`
}

function write(rel, content) {
  const p = join(DIST, rel)
  mkdirSync(dirname(p), { recursive: true })
  writeFileSync(p, content)
}

export function build() {
  const issues = loadIssues()
  rmSync(DIST, { recursive: true, force: true })
  const latest = issues[0]
  const hero = `<section class="screen hero"><h1>Ignore most AI news.<br><span>Here's what's left.</span></h1>
<p class="promise">${PROMISE}</p>${joinForm()}${latest ? filterCard(latest) : ''}</section>`
  const titleBlock = (i) => `<section class="screen" style="min-height:auto;padding-bottom:28px"><p class="meta">${niceDate(i.date)}</p><h1 class="issue-title">${esc(i.title)}</h1>${filterCard(i)}</section>`
  write('index.html', page({
    title: `${config.siteName}: ${config.tagline}`, description: PROMISE, path: '/',
    body: hero + (latest ? issueScreens(latest) : skillHelpScreen()),
  }))
  for (const i of issues) {
    write(`issues/${i.slug}/index.html`, page({
      title: `${i.title} | ${config.siteName}`, description: i.summary, path: `/issues/${i.slug}/`,
      body: titleBlock(i) + issueScreens(i) + `<section class="screen" style="min-height:auto"><h2 style="font-size:30px">Get the next one</h2><p class="promise">${PROMISE}</p>${joinForm('join2')}</section>`,
    }))
  }
  write('archive/index.html', page({
    title: `Archive | ${config.siteName}`, description: 'Every past issue of Aletse Weekly.', path: '/archive/',
    body: `<section class="screen" style="min-height:auto"><h1 style="font-size:44px">Archive</h1><p class="promise">${PROMISE}</p><ul class="archive">${issues.map((i) => `<li><a href="/issues/${i.slug}/">${esc(i.title)}</a><span>${niceDate(i.date)} · ${esc(i.summary)}</span></li>`).join('')}</ul></section>` + skillHelpScreen(),
  }))
  write('services/index.html', servicesPage())
  write('feed.xml', rss(issues))
  write('404.html', page({ title: `Not found | ${config.siteName}`, description: 'Page not found.', path: '/404', body: '<section class="screen" style="min-height:auto"><h1 style="font-size:40px">Page not found</h1><p><a href="/">Go to the latest issue</a></p></section>' }))
  console.log(`Built ${issues.length} issue(s) into site/dist`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) build()
