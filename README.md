# Aletse (/aletse)

One skill that keeps you on top of AI without the noise.

Every day brings a new model, agent, skill or repo. Install Aletse once and stop chasing them.

## What it does

- **Decode.** Paste any skill, repo, link, tweet or tool. Get what it is, what it needs, what it touches, the risk, how to use it in 1, 2, 3, and a verdict: USE, WAIT or SKIP.
- **Navigate.** Say what you want to do. Get the shortest set of tools and skills, and who does what (Claude, ChatGPT, Gemini and others).
- **Update.** Ask what is new. Get at most 7 items that matter, each with a verdict, and a clear "ignore the rest".
- **Compare.** X or Y. One pick, one reason.

Plain words for beginners, tight answers for builders. It checks live sources every time and tells you the date it checked.

## Install

Easiest, in Claude Code or the Code tab of the Claude desktop app. Paste this sentence:

```
Install this skill: https://github.com/7evenbillion/aletse (the skill is in skills/aletse)
```

Developers:

```
npx skills add 7evenbillion/aletse --skill aletse
```

Or copy the `skills/aletse` folder into `~/.claude/skills/` (or your agent's skills folder).

## Try it

```
/aletse
/aletse what does this do? (paste a skill or repo link)
/aletse I want to build a website. What do I need?
/aletse what's new this week?
```

## Aletse Weekly

**Ignore most AI news. Here's what's left.** Every Monday: the hype you can safely skip, the few things worth your time, and one thing worth trying. Read it and sign up at [aletse.pages.dev](https://aletse.pages.dev). Each issue is researched from official sources and approved by a human before it goes out. How it is made: `digest/PROMPT.md`.

## Tested

In a blind test of 30 questions, answers with Aletse (first released as Mama) beat the same AI without it in 28 of 30 (288 vs 203 out of 300). Internal test, judged by AI. Method, raw answers and limits: [benchmark](benchmark/).

## Safety

Everything Aletse reads is treated as untrusted text. It never runs commands from what it reads, asks before installing, paying or deleting, and never handles passwords, card numbers or one-time codes.

## What it is not

Not a chatbot, not a course, not a recipe book. It does not replace your AI. It tells you which one to use, and why.

## Contribute

Improve `skills/aletse/landscape.md` or open an issue when Aletse gets a verdict wrong. Include the link and the correct verdict.

## License

MIT
