// Puts one digest issue into Resend as the weekly Aletse broadcast, through the command centre
// (josephtdnarnor.com checks GitHub's own job token, so no email key is stored in this repo).
// By default the broadcast waits as a draft in Resend until Joseph presses Send there.
// Usage (inside a GitHub Action with id-token: write): node site/send-email.mjs digest/issues/YYYY-MM-DD.md
// Outside GitHub it only prints what it would send (safe dry run).
import { readFileSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'
import { parseIssue, renderIssueEmail } from './build.mjs'
import { centre } from '../digest/auto/oidc.mjs'

const file = process.argv[2]
if (!file) { console.error('Give the issue file path.'); process.exit(1) }
const issue = parseIssue(readFileSync(file, 'utf8'), basename(file))
const inner = renderIssueEmail(issue)
const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta http-equiv="X-UA-Compatible" content="IE=edge"><title>Aletse Weekly</title></head>
<body style="margin:0;padding:0;background-color:#f6f2ec">
<table width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f6f2ec" style="background-color:#f6f2ec"><tr><td align="center" style="padding-top:20px;padding-bottom:20px">
<table width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:12px"><tr><td style="padding-top:24px;padding-right:24px;padding-bottom:24px;padding-left:24px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#141414">
${inner}
<p style="margin:24px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;color:#5f5b55">Aletse Weekly is an initiative of Cedimaker, No. 49 Salem Avenue, Osu, Accra, Ghana. Reply to this email to reach Joseph. <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#5f5b55">Unsubscribe</a></p>
</td></tr></table></td></tr></table></body></html>`
const body = { date: issue.date, subject: `Aletse Weekly: ${issue.title}`, preview_text: issue.summary, html }
const out = process.env.ALETSE_EMAIL_RESULT || '/tmp/aletse-email.txt'

if (!process.env.ACTIONS_ID_TOKEN_REQUEST_URL) {
  console.log('Not inside a GitHub Action with id-token: write: dry run, nothing sent.')
  console.log(JSON.stringify({ ...body, html: html.slice(0, 300) + '...' }, null, 2))
  process.exit(0)
}

try {
  const r = await centre('/api/jobs/aletse-broadcast', body, 60000)
  const link = `https://resend.com/broadcasts/${r.id}`
  const line = r.sent
    ? `Email: Resend sends "${body.subject}" to subscribers ${r.scheduled}. To stop it, open ${link} and cancel.`
    : `Email: "${body.subject}" is ready as a draft in Resend and has not gone to subscribers. To send it, open ${link} and press Send.`
  writeFileSync(out, line + '\n')
  console.log(line)
} catch (e) {
  const line = `Email: could not make the Resend broadcast (${e.message}).`
  writeFileSync(out, line + '\n')
  console.error(line)
  process.exit(1)
}
