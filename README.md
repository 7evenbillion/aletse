# Mama's Skill (`/mama`)

> **You don't need to understand AI. You just need to know what you want to do.**

Every two days, a new AI tool, agent framework, or GitHub repository drops — built by developers for developers. Meanwhile, millions of everyday adults (40+ business owners, parents, teachers, traders, artisans, and beginners) get locked out by terminal commands, API keys, and tech jargon.

**Mama's Skill** flips the entry point. Instead of organizing the world around technology, it organizes AI around **what ordinary people want to accomplish in real life** — routing any goal to the simplest current stack and walking through **one step at a time**.

**No terminal? Use the free web version:** [mamas-skill.vercel.app](https://mamas-skill.vercel.app) — goal planner, the 60-second Mama Test, and the link translator, right in your phone browser.

---

## Quick Install

Works with **Claude Code**, **Cursor**, **Codex**, **Gemini CLI**, and any agent supporting the open `SKILL.md` standard:

```bash
npx skills add 7evenbillion/mamas-skill --skill mama
```

Or copy `skills/mama/SKILL.md` (and the `recipes/` folder) into your agent's skills folder, e.g. `~/.claude/skills/mama/SKILL.md`.

Then type `/mama` and say what you want to do.

---

## What `/mama` Does

### 1. Goal-to-Stack Router ("What do you want to do?")

Tell `/mama` your real-world goal, device, and budget — it selects the simplest current tools and hides the technical plumbing:

- "I want to start selling clothes online."
- "I have a CV and want a better job."
- "I own a shop and need more customers."
- "I want to build a simple website without coding."
- "I want to automate customer replies on WhatsApp."

### 2. The Mama Test (Levels 0–5)

Run `/mama test` to place any user on a simple, jargon-free progression scale so they only learn what is needed for their very next step:

| Level | Title | Profile | Next Milestone |
|---|---|---|---|
| **MAMA 0** | Fresh Start | Never used AI tools | Send first useful prompt |
| **MAMA 1** | Curious Beginner | Uses ChatGPT/Gemini for basic questions | Use AI for a real work or business task |
| **MAMA 2** | Everyday Builder | Uses AI regularly for writing, photos, or planning | Build a simple webpage or storefront |
| **MAMA 3** | No-Code Creator | Builds simple sites or stores with AI builders | Connect an automated workflow |
| **MAMA 4** | Agent Operator | Uses AI agents to run tasks automatically | Combine tools into a repeatable daily system |
| **MAMA 5** | System Architect | Designs and manages full AI systems | Share recipes and mentor others |

### 3. The Trend & Link FOMO Filter

Paste any confusing GitHub repository, viral tweet, or error message after `/mama` to get a 3-line plain-English verdict:

- **What it actually does** — 1 sentence, zero jargon
- **Verdict for your level** — `USE THIS`, `SKIP IT`, or `WAIT`
- **Your next click** — 1 click or 1 reply

---

## Recipes (ready-made playbooks)

| Recipe | For |
|---|---|
| [`sell-online.md`](skills/mama/recipes/sell-online.md) | Sell products from your phone |
| [`better-job.md`](skills/mama/recipes/better-job.md) | Upgrade your CV and land a better job |
| [`shop-marketing.md`](skills/mama/recipes/shop-marketing.md) | Bring more customers to a local shop |
| [`mama-test.md`](skills/mama/recipes/mama-test.md) | Run the Mama Test (Levels 0–5) |
| [`fomo-filter.md`](skills/mama/recipes/fomo-filter.md) | Judge any new AI trend in 30 seconds |

## Contributing New "Life Outcome" Recipes

We welcome Pull Requests adding simple, tested playbooks inside `skills/mama/recipes/` for everyday goals (bakery order tracking, church/community announcements, school lesson planning, market-stall bookkeeping, mobile-first storefronts). Rules:

1. Jargon-free. If a tech word is unavoidable, explain it with an everyday analogy.
2. One step at a time. Each step ends with "Reply **Done**".
3. Phone-first and $0-first. Paid tools only as an optional upgrade.

## License

MIT — Created by [@7evenbillion](https://github.com/7evenbillion)
