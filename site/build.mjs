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

export function loadIssues() {
  if (!existsSync(ISSUES)) return []
  return readdirSync(ISSUES)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
    .map((f) => parseIssue(readFileSync(join(ISSUES, f), 'utf8'), f))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

const niceDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

const CSS = `
:root{--bg:#faf9f6;--ink:#141414;--muted:#5f6368;--line:#dedad2;--card:#ffffff;--accent:#0f7a3d;--accent-ink:#ffffff;--use:#0f7a3d;--wait:#a15c00;--skip:#b3261e}
@media (prefers-color-scheme:dark){:root{--bg:#121212;--ink:#f1f1ef;--muted:#a6a6a2;--line:#2c2c2a;--card:#1b1b1a;--accent:#3fbf74;--accent-ink:#0b1a11;--use:#4cc47f;--wait:#e5a64b;--skip:#f2766d}}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--ink)}
body{font:17px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration-color:var(--accent);text-underline-offset:3px}
.wrap{max-width:680px;margin:0 auto;padding:0 16px}
header{display:flex;justify-content:space-between;align-items:center;padding:18px 0;border-bottom:1px solid var(--line)}
.brand{font-weight:800;text-decoration:none;letter-spacing:-.01em}.brand span{color:var(--accent)}
nav a{color:var(--muted);text-decoration:none;font-size:15px;margin-left:16px}
.hero{padding:40px 0 24px}.hero h1{font-size:clamp(30px,6vw,44px);line-height:1.08;letter-spacing:-.025em;margin:0 0 12px}
.hero p{color:var(--muted);margin:0;font-size:18px}
.sub{display:flex;gap:8px;margin:20px 0 6px;flex-wrap:wrap}
.sub input{flex:1 1 220px;min-width:0;padding:12px 14px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:8px;font:inherit}
.sub button,.btn{padding:12px 18px;border:0;border-radius:8px;background:var(--accent);color:var(--accent-ink);font:inherit;font-weight:700;cursor:pointer;text-decoration:none;display:inline-block}
.fine{font-size:14px;color:var(--muted)}
article{padding:8px 0 24px}article .meta{color:var(--muted);font-size:15px;margin:0 0 4px}
article h1{font-size:30px;line-height:1.15;letter-spacing:-.02em;margin:0 0 20px}
article h2{font-size:14px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:36px 0 8px;padding-top:16px;border-top:1px solid var(--line)}
article h3{font-size:20px;margin:24px 0 6px}article p{margin:0 0 10px}article ul{padding-left:20px}article li{margin:0 0 8px}
.v-use{color:var(--use)}.v-wait{color:var(--wait)}.v-skip{color:var(--skip)}
.archive{list-style:none;padding:0;margin:0}.archive li{padding:14px 0;border-top:1px solid var(--line)}
.archive a{font-weight:700;text-decoration:none}.archive span{display:block;color:var(--muted);font-size:15px}
.skill{margin:40px 0;padding:20px;border:1px solid var(--line);border-radius:12px;background:var(--card)}
.skill h2{margin:0 0 6px;font-size:20px}.skill code{display:block;margin:10px 0;padding:10px 12px;border:1px solid var(--line);border-radius:8px;overflow-x:auto;white-space:nowrap;font-size:14px}
footer{padding:28px 0 48px;border-top:1px solid var(--line);color:var(--muted);font-size:14px}
`

function colourVerdicts(html) {
  return html.replace(/Verdict: (USE|WAIT|SKIP)/g, (_, v) => `Verdict: <span class="v-${v.toLowerCase()}">${v}</span>`)
}

function signup() {
  if (!config.kitFormId) {
    return `<p class="fine">Email sign up opens soon. Until then, bookmark this page: a new issue lands every Monday.</p>`
  }
  return `<form class="sub" action="https://app.kit.com/forms/${esc(config.kitFormId)}/subscriptions" method="post">
<label class="fine" for="email" style="position:absolute;left:-9999px">Email</label>
<input id="email" type="email" name="email_address" required placeholder="Your email" autocomplete="email">
<button type="submit">Get it every Monday</button></form>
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
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%230f7a3d'/%3E%3Ctext x='16' y='23' font-family='system-ui' font-size='20' font-weight='800' fill='white' text-anchor='middle'%3EA%3C/text%3E%3C/svg%3E">
<style>${CSS}</style></head><body><div class="wrap">
<header><a class="brand" href="/">Aletse <span>Weekly</span></a><nav><a href="/archive/">Archive</a><a href="/#skill">The skill</a></nav></header>
${body}
<footer>${esc(config.siteName)}: ${esc(config.tagline)} Written with the open source <a href="${esc(config.repoUrl)}">Aletse skill</a>, checked against official sources, approved by a human.${config.helpEmail ? ` Want help putting AI to work in your business? <a href="mailto:${esc(config.helpEmail)}">${esc(config.helpEmail)}</a>` : ''}</footer>
</div></body></html>`
}

function skillBox() {
  return `<section class="skill" id="skill"><h2>Use Aletse yourself</h2>
<p>Aletse is a free skill for AI assistants like Claude Code. Paste any AI tool, link or buzzword and get a plain verdict: use, wait or skip. In a blind test of 30 questions it beat the same AI without it 28 times.</p>
<code>npx skills add 7evenbillion/aletse --skill aletse</code>
<a class="fine" href="${esc(config.repoUrl)}">See it on GitHub</a></section>`
}

function issueArticle(issue) {
  return `<article><p class="meta">${niceDate(issue.date)}</p><h1>${esc(issue.title)}</h1>${colourVerdicts(mdToHtml(issue.body))}</article>`
}

export function renderIssueEmail(issue) {
  const html = colourVerdicts(mdToHtml(issue.body))
    .replace(/class="v-use"/g, 'style="color:#0f7a3d"').replace(/class="v-wait"/g, 'style="color:#a15c00"').replace(/class="v-skip"/g, 'style="color:#b3261e"')
  return `<p style="color:#5f6368">${niceDate(issue.date)} · <a href="${config.siteUrl}/issues/${issue.slug}/">Read on the web</a></p>
<h1 style="font-size:24px;line-height:1.2">${esc(issue.title)}</h1>
${html}
<p style="margin-top:28px;color:#5f6368">You get this because you signed up at ${esc(config.siteUrl.replace(/^https?:\/\//, ''))}. Forward it to someone drowning in AI news.</p>`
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
  const hero = `<section class="hero"><h1>What's new in AI, and what to ignore.</h1><p>Every Monday: the few things that matter, a clear verdict on each, and the hype you can safely skip. Plain words, no jargon.</p>${signup()}</section>`
  write('index.html', page({
    title: `${config.siteName}: ${config.tagline}`,
    description: 'Every Monday: what is new in AI, a clear verdict on each, and the hype you can safely skip.',
    path: '/',
    body: hero + (latest ? issueArticle(latest) : '<p>The first issue lands on Monday.</p>') + skillBox(),
  }))
  for (const i of issues) {
    write(`issues/${i.slug}/index.html`, page({
      title: `${i.title} | ${config.siteName}`, description: i.summary, path: `/issues/${i.slug}/`,
      body: issueArticle(i) + `<section class="hero" style="padding-top:8px"><p><strong>Get the next one.</strong></p>${signup()}</section>`,
    }))
  }
  write('archive/index.html', page({
    title: `Archive | ${config.siteName}`, description: 'Every past issue of Aletse Weekly.', path: '/archive/',
    body: `<section class="hero"><h1>Archive</h1></section><ul class="archive">${issues.map((i) => `<li><a href="/issues/${i.slug}/">${esc(i.title)}</a><span>${niceDate(i.date)} · ${esc(i.summary)}</span></li>`).join('')}</ul>`,
  }))
  write('feed.xml', rss(issues))
  write('404.html', page({ title: `Not found | ${config.siteName}`, description: 'Page not found.', path: '/404', body: '<section class="hero"><h1>Page not found</h1><p><a href="/">Go to the latest issue</a></p></section>' }))
  console.log(`Built ${issues.length} issue(s) into site/dist`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) build()
