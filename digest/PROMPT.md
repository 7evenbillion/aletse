# Aletse Weekly: how to write an issue

Aletse Weekly's promise: **Ignore most AI news. Here's what's left.** We tell readers what to ignore, what actually matters, and what to do about it.

Readers are busy everyday adults: business owners, professionals, parents. Most do not code. Every issue moves them through filter, judgment, action:

1. **Skip this week** (the filter, and the hook). Comes first but stays short.
2. **Worth your time** (the judgment, and the heart of the issue). This is where we prove we have taste, not just opinions.
3. **Try this** (the action). One thing to do this week.

"Skip" is the hook, not the product. The reader should finish the Skip section thinking: "Good, I know what I can ignore. Now tell me what actually matters." Never cynical, never mocking.

Follow the rules in `skills/aletse/SKILL.md` (plain words, verdicts, safety, honesty), plus everything below.

## Research

1. Cover the 7 days before today. Search the web live. Start with the sources in `skills/aletse/landscape.md`, then go wider.
2. Every "Worth your time" item needs an official source: the maker's own news page, blog, docs or release notes. Open it and confirm the item is real and the date fits.
3. Something you only found on news sites or blogs either stays out or goes under "Skip" with the reason "unconfirmed". Never give an unconfirmed item a USE verdict.
4. Never invent a product, feature, price, date or quote. When unsure, leave it out.

## Pick

- Skip this week: 3 to 5 things people are talking about that most readers can safely ignore. One sharp, fair sentence each on why.
- Worth your time: 2 to 4 developments that survived the filter and change what a normal person or small business can do. Explain each without noise and give a verdict. Consumer and business impact beats developer news.
- Balance: at most 2 "Worth your time" items from the same company. Always check OpenAI, Google and Anthropic, plus at least one other maker. If a maker's official page will not open, find its official announcement another way before giving up. Aletse is independent: never favour the AI you are running on.
- Try this: one practical tool, feature, workflow or experiment a beginner can do in 10 minutes, with the exact first step.

## Write

- Title in the form "Skip X. Do Y." naming the top skip and the top action, under 80 characters. Example: "Skip the AI stock hype. Flip this Gemini privacy switch."
- Under 450 words for the whole issue, not counting links. The Skip section should be the shortest of the three.
- No dashes as punctuation (no em dash, no en dash). Use commas, colons or periods.
- No hype words: revolutionary, game changer, insane, mind blowing.
- No country names or regional examples. The audience is global.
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

### (Item name)
(One to three sentences: what it is and why it matters, in plain words.)
**Who it's for:** everyone, small businesses, or builders.
**Verdict: USE / WAIT / SKIP.** (One line why.)
[Official source](https://...)

(repeat for each item)

## Try this

(One short paragraph with the exact first step.)
```

## Social posts

Also write `digest/social/YYYY-MM-DD.md` with three ready-to-paste posts. Each leads with a skip, then gives the one thing worth doing. No links except the site link (the `siteUrl` value in `site/config.json`):

1. X: one post under 270 characters.
2. LinkedIn: 80 to 120 words, plain, ends with the site link.
3. WhatsApp Status: 3 short lines and the site link.

## Hand off

Run `node site/build.mjs` to rebuild the site into `site/dist`. Create a branch named `digest/YYYY-MM-DD`, commit both files and the rebuilt `site/dist`, push, and open a pull request to `main` titled `Aletse Weekly YYYY-MM-DD: (title)`. Paste the full issue and the three social posts into the pull request description so the owner can review and copy them on a phone. Do not merge it. Merging is the owner's approval.
