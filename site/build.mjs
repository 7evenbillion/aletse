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
const HELP_TEXT = 'We set up AI tools, skills and automations that save you hours every week: customer replies, documents, reports, follow ups. Tell us what eats your time and we will show you what AI can take off your plate.'
const waLink = () => `https://wa.me/${config.whatsapp}?text=${encodeURIComponent('Hi, I read Aletse Weekly and I want help putting AI to work in my business.')}`
const mailLink = () => `mailto:${config.helpEmail}?subject=${encodeURIComponent('AI help for my business (from Aletse Weekly)')}`

// Section headings an issue may use, mapped to their role and subtitle.
const SECTIONS = {
  'skip this week': { cls: 'skip', label: 'Skip this week', sub: "What you don't need to care about" },
  'worth your time': { cls: 'worth', label: 'Worth your time', sub: 'What actually matters' },
  'try this': { cls: 'try', label: 'Try this', sub: 'What to do about it' },
  // Older issue headings still render sensibly.
  'ignore this week': { cls: 'skip', label: 'Skip this week', sub: "What you don't need to care about" },
  "what's new": { cls: 'worth', label: 'Worth your time', sub: 'What actually matters' },
  'one thing to try': { cls: 'try', label: 'Try this', sub: 'What to do about it' },
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function inline(s) {
  let t = esc(s)
  t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, a, u) => `<a href="${u}" rel="noopener">${a}</a>`)
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>')
  return t
}

export function parseIssue(src, file) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) throw new Error(`${file}: missing front matter`)
  const meta = {}
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':')
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim()
  }
  for (const k of ['title', 'date', 'summary']) if (!meta[k]) throw new Error(`${file}: front matter needs ${k}`)
  return { ...meta, body: m[2].trim(), slug: meta.date }
}

export function mdToHtml(md) {
  const out = []
  let para = []
  let list = null
  const flushPara = () => { if (para.length) { out.push(`<p>${para.map(inline).join('<br>')}</p>`); para = [] } }
  const flushList = () => { if (list) { out.push(`<ul>${list.map((li) => `<li>${inline(li)}</li>`).join('')}</ul>`); list = null } }
  for (const raw of md.split('\n')) {
    const line = raw.trimEnd()
    if (!line.trim()) { flushPara(); flushList(); continue }
    let h
    if ((h = line.match(/^(#{2,4})\s+(.*)$/))) { flushPara(); flushList(); const n = h[1].length; out.push(`<h${n}>${inline(h[2])}</h${n}>`); continue }
    if ((h = line.match(/^\s*[-*]\s+(.*)$/))) { flushPara(); (list ||= []).push(h[1]); continue }
    flushList(); para.push(line.trim())
  }
  flushPara(); flushList()
  return out.join('\n')
}

// Split an issue body into its "## " sections.
export function sections(body) {
  const parts = body.split(/^## /m).filter((p) => p.trim())
  return parts.map((p) => {
    const nl = p.indexOf('\n')
    const heading = (nl < 0 ? p : p.slice(0, nl)).trim()
    const content = nl < 0 ? '' : p.slice(nl + 1).trim()
    const known = SECTIONS[heading.toLowerCase()]
    return { heading, content, ...(known || { cls: 'other', label: heading, sub: '' }) }
  })
}

export function loadIssues() {
  if (!existsSync(ISSUES)) return []
  return readdirSync(ISSUES)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
    .map((f) => parseIssue(readFileSync(join(ISSUES, f), 'utf8'), f))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

const niceDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

const CSS = `
:root{--bg:#f8f7f4;--ink:#16141f;--muted:#5d5a6b;--line:#e2dfe8;--card:#ffffff;--accent:#4b2fd0;--accent-soft:#efecfd;--accent-ink:#ffffff;--deep:#16141f;--deep-ink:#f4f2ff}
@media (prefers-color-scheme:dark){:root{--bg:#111018;--ink:#f1eff8;--muted:#a7a3b8;--line:#2a2737;--card:#1a1824;--accent:#a596ff;--accent-soft:#25203f;--accent-ink:#130f2a;--deep:#231d45;--deep-ink:#f4f2ff}}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--ink)}
body{font:17px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration-color:var(--accent);text-underline-offset:3px}
.wrap{max-width:680px;margin:0 auto;padding:0 16px}
header{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:18px 0;border-bottom:1px solid var(--line)}
.brand{font-weight:800;text-decoration:none;letter-spacing:-.01em;white-space:nowrap}.brand span{color:var(--accent)}
nav{display:flex;gap:14px;align-items:center;font-size:15px}nav a{color:var(--muted);text-decoration:none}nav a.cta{color:var(--accent);font-weight:700}
.hero{padding:44px 0 28px}.hero h1{font-size:clamp(32px,7vw,52px);line-height:1.04;letter-spacing:-.03em;margin:0 0 14px}
.hero h1 em{font-style:normal;color:var(--accent)}
.hero p{color:var(--muted);margin:0;font-size:18px}
.sub{display:flex;gap:8px;margin:22px 0 6px;flex-wrap:wrap}
.sub input{flex:1 1 220px;min-width:0;padding:13px 14px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;font:inherit}
.btn,.sub button{padding:13px 18px;border:0;border-radius:10px;background:var(--accent);color:var(--accent-ink);font:inherit;font-weight:700;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:8px}
.fine{font-size:14px;color:var(--muted)}
article{padding:4px 0 8px}article .meta{color:var(--muted);font-size:15px;margin:0 0 6px}
article h1{font-size:clamp(26px,5vw,32px);line-height:1.15;letter-spacing:-.02em;margin:0 0 24px}
.sec{margin:0 0 28px}
.sec-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:0 0 10px}
.sec-head h2{margin:0;font-size:13px;letter-spacing:.12em;text-transform:uppercase}
.sec-head span{color:var(--muted);font-size:15px}
.sec-skip{padding:16px 18px;border:1px solid var(--line);border-radius:12px;background:var(--card)}
.sec-skip .sec-head h2{color:var(--muted)}
.sec-skip ul{margin:0;padding-left:18px;font-size:16px}.sec-skip li{margin:0 0 6px}.sec-skip li:last-child{margin:0}
.sec-worth .sec-head{padding-top:8px}.sec-worth .sec-head h2{color:var(--accent);font-size:15px}
.sec-worth h3{font-size:21px;line-height:1.25;margin:22px 0 6px;letter-spacing:-.01em}
.sec-worth p{margin:0 0 10px}
.sec-try{padding:18px;border-radius:12px;background:var(--accent-soft);border-left:4px solid var(--accent)}
.sec-try .sec-head h2{color:var(--accent)}.sec-try p{margin:0}
.chip{display:inline-block;padding:1px 8px;border-radius:999px;font-size:13px;font-weight:800;letter-spacing:.06em;vertical-align:1px}
.chip-use{background:var(--accent);color:var(--accent-ink)}
.chip-wait{border:1.5px solid var(--accent);color:var(--accent)}
.chip-skip{border:1.5px solid var(--muted);color:var(--muted)}
.box{margin:32px 0;padding:22px;border-radius:14px}
.box h2{margin:0 0 8px;font-size:22px;line-height:1.2;letter-spacing:-.01em}.box p{margin:0 0 14px}
.skill{border:2px solid var(--accent);background:var(--card)}
.skill .kicker,.help .kicker{display:block;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;margin:0 0 6px}
.skill .kicker{color:var(--accent)}
.skill code{display:block;margin:0 0 12px;padding:12px;border:1px solid var(--line);border-radius:10px;white-space:normal;word-break:break-word;font-size:14px;background:var(--bg)}
.skill a{font-weight:700}
.help{background:var(--deep);color:var(--deep-ink)}.help .kicker{color:#b9adff}
.help .actions{display:flex;gap:10px;flex-wrap:wrap}
.help .btn{flex:1 1 200px}.help .btn.alt{background:transparent;color:var(--deep-ink);border:1.5px solid rgba(255,255,255,.45)}
.archive{list-style:none;padding:0;margin:0}.archive li{padding:14px 0;border-top:1px solid var(--line)}
.archive a{font-weight:700;text-decoration:none}.archive span{display:block;color:var(--muted);font-size:15px}
footer{padding:24px 0 48px;border-top:1px solid var(--line);color:var(--muted);font-size:14px}
`

function chips(html) {
  return html.replace(/Verdict: (USE|WAIT|SKIP)\./g, (_, v) => `Verdict: <span class="chip chip-${v.toLowerCase()}">${v}</span>`)
}

function signup(cta = 'Get it every Monday') {
  if (!config.kitFormId) return `<p class="fine">Email sign up opens soon. A new issue lands every Monday.</p>`
  return `<form class="sub" action="https://app.kit.com/forms/${esc(config.kitFormId)}/subscriptions" method="post">
<label for="email" style="position:absolute;left:-9999px">Email</label>
<input id="email" type="email" name="email_address" required placeholder="Your email" autocomplete="email">
<button type="submit">${esc(cta)}</button></form>
<p class="fine">Free. One email a week. Unsubscribe anytime.</p>`
}

function page({ title, description, path, body }) {
  const url = config.siteUrl + path
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}"><link rel="alternate" type="application/rss+xml" title="${esc(config.siteName)}" href="/feed.xml">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(url)}"><meta property="og:type" content="website">
<meta name="twitter:card" content="summary">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%234b2fd0'/%3E%3Ctext x='16' y='23' font-family='system-ui' font-size='20' font-weight='800' fill='white' text-anchor='middle'%3EA%3C/text%3E%3C/svg%3E">
<style>${CSS}</style></head><body><div class="wrap">
<header><a class="brand" href="/">Aletse <span>Weekly</span></a><nav><a href="/archive/">Archive</a><a href="/#skill">The skill</a><a class="cta" href="#help">Get help</a></nav></header>
${body}
<footer>${esc(config.siteName)}. ${esc(config.tagline)} Written with the open source <a href="${esc(config.repoUrl)}">Aletse skill</a>, checked against official sources, approved by a human.</footer>
</div></body></html>`
}

function skillBox() {
  return `<section class="box skill" id="skill"><span class="kicker">Free and open source</span><h2>Use Aletse yourself</h2>
<p>Aletse is a free skill for AI assistants like Claude Code. Paste any AI tool, link or buzzword and get a plain verdict: use, wait or skip. In a blind test of 30 questions it beat the same AI without it 28 times.</p>
<code>${SKILL_CMD}</code>
<a href="${esc(config.repoUrl)}">See it on GitHub</a></section>`
}

function helpBox() {
  if (!config.whatsapp && !config.helpEmail) return ''
  const wa = config.whatsapp ? `<a class="btn" href="${esc(waLink())}" rel="noopener">Chat on WhatsApp</a>` : ''
  const em = config.helpEmail ? `<a class="btn alt" href="${esc(mailLink())}">Send an email</a>` : ''
  return `<section class="box help" id="help"><span class="kicker">Work with us</span><h2>${HELP_TITLE}</h2>
<p>${HELP_TEXT}</p><div class="actions">${wa}${em}</div></section>`
}

function issueArticle(issue) {
  const body = sections(issue.body).map((s) => `<section class="sec sec-${s.cls}"><div class="sec-head"><h2>${esc(s.label)}</h2>${s.sub ? `<span>${esc(s.sub)}</span>` : ''}</div>${chips(mdToHtml(s.content))}</section>`).join('\n')
  return `<article><p class="meta">${niceDate(issue.date)}</p><h1>${esc(issue.title)}</h1>${body}</article>`
}

export function renderIssueEmail(issue) {
  const ACC = '#4b2fd0'
  const chip = (v) => v === 'USE'
    ? `<span style="background:${ACC};color:#fff;border-radius:999px;padding:1px 8px;font-size:13px;font-weight:800">USE</span>`
    : `<span style="border:1.5px solid ${v === 'WAIT' ? ACC : '#5d5a6b'};color:${v === 'WAIT' ? ACC : '#5d5a6b'};border-radius:999px;padding:1px 8px;font-size:13px;font-weight:800">${v}</span>`
  const secs = sections(issue.body).map((s) => {
    const inner = mdToHtml(s.content).replace(/Verdict: (USE|WAIT|SKIP)\./g, (_, v) => `Verdict: ${chip(v)}`)
    const head = `<p style="margin:28px 0 8px;font-size:13px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:${s.cls === 'skip' ? '#5d5a6b' : ACC}">${esc(s.label)} <span style="text-transform:none;letter-spacing:0;font-weight:400;color:#5d5a6b">${esc(s.sub)}</span></p>`
    if (s.cls === 'try') return `${head}<div style="background:#efecfd;border-left:4px solid ${ACC};padding:14px 16px;border-radius:8px">${inner}</div>`
    if (s.cls === 'skip') return `${head}<div style="border:1px solid #e2dfe8;padding:12px 16px;border-radius:8px">${inner}</div>`
    return head + inner
  }).join('\n')
  const help = config.whatsapp || config.helpEmail ? `<div style="margin:32px 0 0;padding:20px;border-radius:12px;background:#16141f;color:#f4f2ff">
<p style="margin:0 0 6px;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#b9adff">Work with us</p>
<p style="margin:0 0 8px;font-size:20px;font-weight:800">${HELP_TITLE}</p>
<p style="margin:0 0 14px">${HELP_TEXT}</p>
${config.whatsapp ? `<a href="${esc(waLink())}" style="display:inline-block;background:${ACC};color:#fff;padding:11px 16px;border-radius:8px;font-weight:700;text-decoration:none;margin:0 8px 8px 0">Chat on WhatsApp</a>` : ''}${config.helpEmail ? `<a href="${esc(mailLink())}" style="display:inline-block;border:1.5px solid #8c86a3;color:#f4f2ff;padding:10px 16px;border-radius:8px;font-weight:700;text-decoration:none">Send an email</a>` : ''}
</div>` : ''
  return `<p style="color:#5d5a6b">${niceDate(issue.date)} · <a href="${config.siteUrl}/issues/${issue.slug}/">Read on the web</a></p>
<h1 style="font-size:24px;line-height:1.2">${esc(issue.title)}</h1>
${secs}
<div style="margin:32px 0 0;padding:18px;border:2px solid ${ACC};border-radius:12px">
<p style="margin:0 0 6px;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:${ACC}">Free and open source</p>
<p style="margin:0 0 8px;font-size:20px;font-weight:800">Use Aletse yourself</p>
<p style="margin:0 0 10px">Paste any AI tool, link or buzzword into your AI assistant and get a plain verdict: use, wait or skip. In a blind test it beat the same AI without it 28 times out of 30.</p>
<p style="margin:0 0 10px;font-family:monospace;font-size:13px;background:#f8f7f4;padding:10px;border-radius:8px">${SKILL_CMD}</p>
<a href="${config.repoUrl}" style="font-weight:700">See it on GitHub</a></div>
${help}
<p style="margin-top:28px;color:#5d5a6b">You get this because you signed up at ${esc(config.siteUrl.replace(/^https?:\/\//, ''))}. Forward it to someone drowning in AI news.</p>`
}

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
  const hero = `<section class="hero"><h1>Ignore most AI news. <em>Here's what's left.</em></h1><p>${PROMISE}</p>${signup()}</section>`
  const after = skillBox() + helpBox()
  write('index.html', page({
    title: `${config.siteName}: ${config.tagline}`,
    description: PROMISE,
    path: '/',
    body: hero + (latest ? issueArticle(latest) : '<p>The first issue lands on Monday.</p>') + after,
  }))
  for (const i of issues) {
    write(`issues/${i.slug}/index.html`, page({
      title: `${i.title} | ${config.siteName}`, description: i.summary, path: `/issues/${i.slug}/`,
      body: issueArticle(i) + `<section class="box skill" style="border-width:1px"><h2>Get the next one</h2><p>${PROMISE}</p>${signup()}</section>` + after,
    }))
  }
  write('archive/index.html', page({
    title: `Archive | ${config.siteName}`, description: 'Every past issue of Aletse Weekly.', path: '/archive/',
    body: `<section class="hero"><h1>Archive</h1><p>${PROMISE}</p></section><ul class="archive">${issues.map((i) => `<li><a href="/issues/${i.slug}/">${esc(i.title)}</a><span>${niceDate(i.date)} · ${esc(i.summary)}</span></li>`).join('')}</ul>` + after,
  }))
  write('feed.xml', rss(issues))
  write('404.html', page({ title: `Not found | ${config.siteName}`, description: 'Page not found.', path: '/404', body: '<section class="hero"><h1>Page not found</h1><p><a href="/">Go to the latest issue</a></p></section>' }))
  console.log(`Built ${issues.length} issue(s) into site/dist`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) build()
