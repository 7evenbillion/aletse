// Collects this week's AI news straight from official pages, feeds and trend lists.
// No AI and no search engine: only what the sources themselves publish, each with its real address and date.
const DAYS = Number(process.env.ALETSE_DAYS || 8)
const since = Date.now() - DAYS * 864e5
const UA = { 'user-agent': 'Mozilla/5.0 (compatible; AletseWeekly/1.0; +https://aletse.pages.dev)', accept: '*/*' }

async function get(url, ms = 20000) {
  try {
    const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(ms), redirect: 'follow' })
    if (!r.ok) return null
    return await r.text()
  } catch { return null }
}

const decode = (s = '') => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;|&apos;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&nbsp;/g, ' ')
export const strip = (s = '') => decode(decode(s)).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
const tag = (block, name) => { const m = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i')); return m ? m[1] : '' }

function parseFeed(xml) {
  const out = []
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || []
  for (const b of blocks) {
    const title = strip(tag(b, 'title'))
    let link = strip(tag(b, 'link'))
    if (!link) { const m = b.match(/<link[^>]*href="([^"]+)"/i); link = m ? decode(m[1]) : '' }
    const date = Date.parse(strip(tag(b, 'pubDate') || tag(b, 'published') || tag(b, 'updated') || tag(b, 'dc:date')))
    const desc = strip(tag(b, 'description') || tag(b, 'summary') || tag(b, 'content')).slice(0, 160)
    if (title && /^https?:/.test(link)) out.push({ title, url: link, date, desc })
  }
  return out
}

// Official news pages without a feed: read the links, then each article's own published date.
async function scrapePage(url, pathRe) {
  const html = await get(url)
  if (!html) return []
  const base = new URL(url)
  const seen = new Set(), links = []
  for (const m of html.matchAll(/<a[^>]+href="([^"#?]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    let u
    try { u = new URL(decode(m[1]), base) } catch { continue }
    if (u.host !== base.host || !pathRe.test(u.pathname) || u.pathname.replace(/\/$/, '') === base.pathname.replace(/\/$/, '')) continue
    const href = u.origin + u.pathname
    if (seen.has(href)) continue
    seen.add(href); links.push({ url: href, text: strip(m[2]).slice(0, 140) })
    if (links.length >= 10) break
  }
  const out = []
  await Promise.all(links.map(async (l) => {
    const page = await get(l.url, 15000)
    if (!page) return
    const dm = page.match(/"datePublished"\s*:\s*"([^"]+)"/) || page.match(/property="article:published_time"\s+content="([^"]+)"/) || page.match(/content="([^"]+)"\s+property="article:published_time"/) || page.match(/<time[^>]+datetime="([^"]+)"/)
    const tm = page.match(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i) || page.match(/<title>([\s\S]*?)<\/title>/i)
    const dsc = page.match(/<meta[^>]+(?:name|property)="(?:og:)?description"[^>]+content="([^"]+)"/i)
    out.push({ title: strip(tm ? tm[1] : l.text) || l.text, url: l.url, date: dm ? Date.parse(dm[1]) : NaN, desc: dsc ? strip(dsc[1]).slice(0, 160) : '' })
  }))
  return out
}

// layer: 1 trend, 2 big labs, 3 other labs, 4 AI that does work, 5 sectors. official: the maker's own page.
const FEEDS = [
  ['OpenAI', 'https://openai.com/news/rss.xml', 2, true],
  ['Google', 'https://blog.google/technology/ai/rss/', 2, true],
  ['Google DeepMind', 'https://deepmind.google/blog/rss.xml', 2, true],
  ['Microsoft', 'https://blogs.microsoft.com/ai/feed/', 2, true],
  ['NVIDIA', 'https://blogs.nvidia.com/feed/', 2, true],
  ['Apple', 'https://www.apple.com/newsroom/rss-feed.rss', 2, true],
  ['Amazon', 'https://www.aboutamazon.com/news/innovation-at-amazon/rss', 2, true],
  ['Qwen', 'https://qwenlm.github.io/blog/index.xml', 3, true],
  ['Hugging Face', 'https://huggingface.co/blog/feed.xml', 3, true],
  ['GitHub', 'https://github.blog/changelog/feed/', 4, true],
  ['Zapier', 'https://zapier.com/blog/feeds/latest/', 4, true],
  ['TechCrunch', 'https://techcrunch.com/category/artificial-intelligence/feed/', 1, false],
  ['The Verge', 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml', 1, false],
  ['Ars Technica', 'https://arstechnica.com/ai/feed/', 1, false],
  ['MIT Technology Review', 'https://www.technologyreview.com/topic/artificial-intelligence/feed', 1, false],
  ['VentureBeat', 'https://venturebeat.com/category/ai/feed/', 1, false],
  ['Rest of World', 'https://restofworld.org/feed/latest', 5, false],
]
const PAGES = [
  ['Anthropic', 'https://www.anthropic.com/news', /^\/news\/[^/]+/, 2, true],
  ['Meta AI', 'https://ai.meta.com/blog/', /^\/blog\/[^/]+/, 2, true],
  ['xAI', 'https://x.ai/news', /^\/news\/[^/]+/, 2, true],
  ['Mistral', 'https://mistral.ai/news', /^\/news\/[^/]+/, 3, true],
  ['DeepSeek', 'https://api-docs.deepseek.com/news', /^\/news\/[^/]+/, 3, true],
  ['Perplexity', 'https://www.perplexity.ai/hub', /^\/hub\/blog\/[^/]+/, 3, true],
  ['Cohere', 'https://cohere.com/blog', /^\/blog\/[^/]+/, 3, true],
  ['Canva', 'https://www.canva.com/newsroom/news/', /^\/newsroom\/news\/[^/]+/, 4, true],
  ['ElevenLabs', 'https://elevenlabs.io/blog', /^\/blog\/[^/]+/, 4, true],
]

async function hackerNews() {
  const t = Math.floor(since / 1000), out = []
  for (const q of ['AI', 'LLM', 'OpenAI', 'Anthropic', 'Gemini', 'agent', 'model']) {
    const j = await get(`https://hn.algolia.com/api/v1/search?tags=story&query=${encodeURIComponent(q)}&numericFilters=created_at_i>${t},points>80&hitsPerPage=15`)
    if (!j) continue
    try {
      for (const h of JSON.parse(j).hits || []) out.push({ title: h.title, url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`, date: h.created_at_i * 1000, desc: `${h.points} points on Hacker News`, points: h.points })
    } catch { /* skip */ }
  }
  const seen = new Set()
  return out.filter((x) => !seen.has(x.url) && seen.add(x.url)).sort((a, b) => b.points - a.points).slice(0, 15)
}

async function hfTrending() {
  const j = await get('https://huggingface.co/api/models?sort=trendingScore&direction=-1&limit=10')
  if (!j) return []
  try { return JSON.parse(j).map((m) => ({ title: `${m.id} (trending model)`, url: `https://huggingface.co/${m.id}`, date: Date.now(), desc: `${m.likes ?? 0} likes, ${m.downloads ?? 0} downloads` })) } catch { return [] }
}

async function githubTrending() {
  const html = await get('https://github.com/trending?since=weekly')
  if (!html) return []
  const out = []
  for (const m of html.matchAll(/<h2 class="h3 lh-condensed">\s*<a[^>]+href="\/([^"]+)"[\s\S]*?<\/h2>\s*(?:<p[^>]*>([\s\S]*?)<\/p>)?/g)) {
    const desc = strip(m[2] || '')
    if (/\b(ai|llm|agent|model|gpt|claude|gemini|diffusion|rag|mcp)\b/i.test(`${m[1]} ${desc}`)) out.push({ title: `${m[1]} (trending on GitHub)`, url: `https://github.com/${m[1]}`, date: Date.now(), desc: desc.slice(0, 160) })
  }
  return out.slice(0, 8)
}

export async function gather() {
  const items = [], report = []
  const add = (source, layer, official, list) => {
    const fresh = list.filter((x) => Number.isFinite(x.date) && x.date >= since && x.date <= Date.now() + 864e5)
    report.push(`${source}: ${list.length} read, ${fresh.length} this week`)
    for (const x of fresh) items.push({ ...x, source, layer, official })
  }
  await Promise.all([
    ...FEEDS.map(async ([s, u, l, o]) => { const x = await get(u); add(s, l, o, x ? parseFeed(x) : []) }),
    ...PAGES.map(async ([s, u, re, l, o]) => add(s, l, o, await scrapePage(u, re))),
    (async () => add('Hacker News', 1, false, await hackerNews()))(),
    (async () => add('Hugging Face trending', 1, false, await hfTrending()))(),
    (async () => add('GitHub trending', 1, false, await githubTrending()))(),
  ])
  const seen = new Set()
  const unique = items.filter((x) => { const k = x.url.replace(/\/$/, ''); if (seen.has(k)) return false; seen.add(k); return true })
  // Keep official items first, newest first, and a fair cap per source so one blog cannot crowd out the rest.
  const per = {}
  const kept = unique.sort((a, b) => (b.official - a.official) || (b.date - a.date)).filter((x) => (per[x.source] = (per[x.source] || 0) + 1) <= (x.official ? 8 : 6))
  kept.forEach((x, i) => { x.id = i + 1 })
  return { items: kept, report }
}

export async function pageText(url, max = 5000) {
  const html = await get(url, 20000)
  return html ? strip(html).slice(0, max) : ''
}
export async function reachable(url) {
  try { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(15000), redirect: 'follow' }); return r.status < 400 || r.status === 403 } catch { return false }
}
