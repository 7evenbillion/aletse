# Aletse Weekly: how to write an issue

Aletse Weekly's promise: **Ignore most AI news. Here's what's left.** We tell readers what to ignore, what actually matters, and what to do about it.

Readers are busy everyday adults: business owners, professionals, parents. Most do not code. Every issue moves them through filter, judgment, action:

1. **Skip this week** (the filter, and the hook). Comes first but stays short.
2. **Worth your time** (the judgment, and the heart of the issue). This is where we prove we have taste, not just opinions.
3. **Try this** (the action). One thing to do this week.

"Skip" is the hook, not the product. The reader should finish the Skip section thinking: "Good, I know what I can ignore. Now tell me what actually matters." Never cynical, never mocking.

Follow the rules in `skills/aletse/SKILL.md` (plain words, verdicts, safety, honesty), plus everything below.

## Research (do all four steps, in order)

Read `digest/SOURCES.md` first. It lists five layers: the trend scan, the big labs, labs outside the usual three (including labs in China and Europe), AI that does work (agents, automation, creative, coding) and AI in real sectors.

1. Trend scan: find what people are actually talking about in the last 7 days (Hacker News, GitHub trending, Hugging Face trending, Product Hunt, Reddit, tech press). Write down the 10 to 15 loudest AI stories.
2. Official sweep: check the official news pages of the big labs AND the labs outside the usual three. Write down every real release from the last 7 days.
3. Beyond chat: look for one meaningful development in agents and automation, creative tools, coding tools, or a real sector deployment.
4. Verify and filter: for every candidate, open the official source and confirm it is real and dated this week. Anything you cannot confirm at an official source goes to Skip as "unconfirmed" or is dropped. Never invent a product, feature, price, date or quote.

Use web search freely, and open pages directly when you can. If a page will not open, find the same announcement elsewhere at an official address before giving up.

## Pick

- Skip this week: 3 to 5 things people are talking about that most readers can safely ignore. One sharp, fair sentence each on why.
- Worth your time: 2 to 4 developments that survived the filter and change what a normal person or small business can do. Explain each without noise and give a verdict. Consumer and business impact beats developer news.
- Meet the quotas in `digest/SOURCES.md`: at least 2 layers in Worth your time, at least one item from beyond the big three chatbots, at least one Skip from the trend scan, at most 2 Worth items from one company. Aletse is independent: never favour the AI you are running on.
- Try this: one practical tool, feature, workflow or experiment a beginner can do in 10 minutes. Give it a short action title, the exact first step, the time it takes, and a link to where they do it.

## Write

- Title in the form "Skip X. Do Y." naming the top skip and the top action, under 80 characters. Example: "Skip the AI stock hype. Flip this Gemini privacy switch."
- Under 450 words for the whole issue, not counting links. The Skip section should be the shortest of the three.
- No dashes as punctuation (no em dash, no en dash). Use commas, colons or periods.
- No hype words: revolutionary, game changer, insane, mind blowing.
- Write for a global reader. Name a country or region only when it is part of the news (for example, a lab in China, or a law in Europe).
- Do not add sign-up, skill or contact sections: the site and email add those automatically.

## File

Save the issue to `digest/issues/YYYY-MM-DD.md` (today's date, UTC) in exactly this shape:

```
---
title: Skip (X). (Do Y).
date: YYYY-MM-DD
summary: (one sentence, under 160 characters: what to ignore, what matters, what to do)
---

## Skip this week

- **(Thing):** (one sharp sentence on why it's safe to ignore)

## Worth your time

### (Item name, under 50 characters)
(One to three sentences: what it is and why it matters, in plain words.)
**Who it's for:** everyone, small businesses, or builders.
**Verdict: USE / WAIT / SKIP.** (One line why.)
[Official source](https://...)

(repeat for each item)

## Try this

### (Short action title, under 45 characters, e.g. Check who trains on your AI chats)
(Two or three sentences: why, then the exact first step.)
**Time:** 10 minutes
[Do it now](https://link-to-where-they-do-it)
```

## Social posts

Also write `digest/social/YYYY-MM-DD.md` with four ready-to-paste posts. Each leads with a skip, then gives the one thing worth doing. No links except the site link (the `siteUrl` value in `site/config.json`):

1. X: one post under 270 characters.
2. LinkedIn: 80 to 120 words, plain, ends with the site link.
3. WhatsApp Status: 3 short lines and the site link.
4. Discord, weekly, for the #ai-discussion channel of the Claude Official server: 2 to 4 short lines in a casual voice, written as something useful to chat about, not an ad. Lead with the one surprising fact or the Skip, ask a question at the end. NO LINKS AND NO MENTION OF Aletse, the newsletter, the skill or any services: that server removes project links outside its Projects channels and bans selling services. Never use @everyone or @here. Check every factual claim is stated precisely (for example, quantum computers exist; say 'far bigger than anything built', not 'does not exist').

Hacker News is NOT part of the weekly set: HN flags repeat self-promotion. Do not write an HN post unless an issue contains a story that is genuinely HN-worthy; in that case add a section '5. Hacker News (optional)' with a title of the primary source article (not Aletse), and say why it deserves HN. The one-time Show HN launch post lives in `digest/social/hn-launch.md`.

## Hand off

Run `node site/build.mjs` to rebuild the site into `site/dist`. Create a branch named `digest/YYYY-MM-DD`, commit both files and the rebuilt `site/dist`, push, and open a pull request to `main` titled `Aletse Weekly YYYY-MM-DD: (title)`. Paste the full issue and the three social posts into the pull request description so the owner can review and copy them on a phone. Do not merge it. Merging is the owner's approval.
