// Sends the owner a WhatsApp copy of an issue, or an alert message.
// Usage: node site/notify-whatsapp.mjs issue digest/issues/YYYY-MM-DD.md
//        node site/notify-whatsapp.mjs alert "message text"
// Needs the CALLMEBOT_APIKEY secret (free, see callmebot.com WhatsApp section). Without it, dry run.
import { readFileSync, existsSync } from 'node:fs'
import { basename } from 'node:path'

const config = JSON.parse(readFileSync(new URL('./config.json', import.meta.url), 'utf8'))
const phone = process.env.OWNER_WHATSAPP || config.whatsapp
const key = process.env.CALLMEBOT_APIKEY
const [mode, arg] = process.argv.slice(2)

const clean = (s) => s.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '$1: $2').replace(/\*\*/g, '*').replace(/^#+\s*/gm, '')
const messages = []
if (mode === 'issue') {
  const date = basename(arg, '.md')
  const issue = readFileSync(arg, 'utf8').replace(/^---[\s\S]*?---\n/, '')
  const title = (readFileSync(arg, 'utf8').match(/^title:\s*(.+)$/m) || [])[1] || date
  messages.push(
    `Aletse Weekly ${date} is merged.\n*${title}*\n\nEmail goes to subscribers 2 hours after merge. To stop it: Kit > Broadcasts > unschedule. To unmerge: tap Revert on the PR in GitHub (${config.repoUrl}/pulls?q=is%3Apr+is%3Amerged). To revise: open your Claude session and type "revise: ...".\n\n` + clean(issue).trim(),
  )
  const social = `digest/social/${date}.md`
  if (existsSync(social)) messages.push('Social posts, ready to copy:\n\n' + clean(readFileSync(social, 'utf8').replace(/^# .*\n/, '')).trim())
} else if (mode === 'alert') {
  messages.push(arg || 'Aletse alert')
} else { console.error('Usage: issue <file> | alert <text>'); process.exit(1) }

const tgToken = process.env.TELEGRAM_BOT_TOKEN
if (!key && !tgToken) {
  console.log('Neither CALLMEBOT_APIKEY nor TELEGRAM_BOT_TOKEN set: dry run, nothing sent.\n')
  for (const m of messages) console.log(m.slice(0, 400) + '\n---')
  process.exit(0)
}
let failed = false
const pause = () => new Promise((r) => setTimeout(r, 4000))

// Telegram: needs a token from @BotFather. The chat id is found automatically
// from the latest message you sent to the bot (send it /start once).
async function telegram() {
  let chat = process.env.TELEGRAM_CHAT_ID
  if (!chat) {
    const u = await (await fetch(`https://api.telegram.org/bot${tgToken}/getUpdates`)).json()
    const hit = [...(u.result || [])].reverse().find((x) => x.message && x.message.chat)
    chat = hit && hit.message.chat.id
  }
  if (!chat) { console.error('Telegram: no chat found. Open the bot and send it /start, then rerun.'); failed = true; return }
  for (const m of messages) {
    const res = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text: m.slice(0, 4000), disable_web_page_preview: true }),
    })
    console.log(`Telegram ${res.status}`)
    if (!res.ok) failed = true
  }
}

async function whatsapp() {
  for (const m of messages) {
    const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phone)}&apikey=${encodeURIComponent(key)}&text=${encodeURIComponent(m.slice(0, 3800))}`
    const res = await fetch(url)
    console.log(`WhatsApp ${res.status}: ${(await res.text()).replace(/<[^>]+>/g, ' ').slice(0, 120)}`)
    if (!res.ok) failed = true
    await pause()
  }
}

if (tgToken) await telegram()
if (key) await whatsapp()
process.exit(failed ? 1 : 0)
