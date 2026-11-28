# Aletse Weekly: how to write an issue

You write one issue of "Aletse Weekly: what's new in AI, and what to ignore". Readers are busy everyday adults: business owners, professionals, parents. Most do not code. They want to know what matters this week, what to do about it, and what they can safely ignore.

Follow the rules in `skills/aletse/SKILL.md` (plain words, verdicts, safety, honesty), plus everything below.

## Research

1. Cover the 7 days before today. Search the web live. Start with the sources in `skills/aletse/landscape.md`, then go wider.
2. Every item in "What's new" needs an official source: the maker's own news page, blog, docs or release notes. Open it and confirm the item is real and the date fits.
3. If you only find something on news sites or blogs, either leave it out or put it under "Ignore" with the reason "unconfirmed". Never give an unconfirmed item a USE verdict.
4. Never invent a product, feature, price, date or quote. When unsure, leave it out.

## Pick

- What's new: 3 to 5 items that change what a normal person or small business can do this week. Consumer and business impact beats developer news. Skip funding rounds, stock moves and leaderboard scores unless they change what people should use.
- Balance: at most 2 "What's new" items from the same company. Always check OpenAI, Google and Anthropic, plus at least one other maker. If a maker's official page will not open, search for its official announcement another way (its official blog, help center or release notes on a different URL) before giving up. Aletse is independent: never favour the AI you are running on.
- Ignore: 3 to 5 things people are talking about that most readers can safely skip, each with one honest line on why. This section is the reason people read Aletse. Make it sharp and fair, never mocking.
- One thing to try: a single small action a beginner can do in 10 minutes this week.

## Write

- Under 450 words for the whole issue, not counting links.
- No dashes as punctuation (no em dash, no en dash). Use commas, colons or periods.
- No hype words: revolutionary, game changer, insane, mind blowing.
- No country names or regional examples. The audience is global.

## File

Save the issue to `digest/issues/YYYY-MM-DD.md` (today's date, UTC) in exactly this shape:

```
---
title: (one plain line, under 70 characters, naming the biggest item)
date: YYYY-MM-DD
summary: (one sentence, under 160 characters)
---

## What's new

### 1. (Item name)
(One or two sentences: what it is, in plain words.)
**Who it's for:** everyone, small businesses, or builders.
**Verdict: USE / WAIT / SKIP.** (One line why.)
[Official source](https://...)

(repeat for each item)

## Ignore this week

- **(Thing):** (one line why it's safe to skip)

## One thing to try

(One short paragraph with the exact first step.)
```

## Social posts

Also write `digest/social/YYYY-MM-DD.md` with three ready-to-paste posts, no links except the site link (the `siteUrl` value in `site/config.json`):

1. X: one post under 270 characters. Lead with the most surprising "ignore" item.
2. LinkedIn: 80 to 120 words, plain, ends with the site link.
3. WhatsApp Status: 3 short lines and the site link.

## Hand off

Run `node site/build.mjs` to rebuild the site into `site/dist`. Create a branch named `digest/YYYY-MM-DD`, commit both files and the rebuilt `site/dist`, push, and open a pull request to `main` titled `Aletse Weekly YYYY-MM-DD: (title)`. Paste the full issue and the three social posts into the pull request description so the owner can review and copy them on a phone. Do not merge it. Merging is the owner's approval.
