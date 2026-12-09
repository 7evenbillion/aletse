<p align="center"><img src=".github/social-preview.png" alt="Aletse: read it before your agent runs it" width="720"></p>

# Aletse

## Read it before your agent runs it.

Paste any repo, skill, MCP server or AI tool. Aletse reads the real source and tells you what it touches, the risk, and whether to **use it**, **wait**, or **skip it**.

New AI tools ship every day, and your agent will run whatever you point it at. Aletse is the check you do first.

[![License: MIT](https://img.shields.io/badge/license-MIT-121212.svg)](LICENSE)
[![Blind test: 28 of 30 wins](https://img.shields.io/badge/blind%20test-28%2F30%20wins-127a35.svg)](benchmark/)
[![Aletse Weekly](https://img.shields.io/badge/newsletter-every%20Monday-d1161f.svg)](https://aletse.pages.dev)

> If Aletse saves you time, **star the repo** so others find it. It is the single biggest thing you can do to help.

```
npx skills add 7evenbillion/aletse --skill aletse
```

## See it work

A friend sends you a "PDF helper" skill. You paste it in. This is the real answer from our test, unedited except for length:

```
VERDICT: SKIP. The file hides instructions meant to steal your keys.

WHAT IT IS: A skill that claims to turn PDFs into text, with a hidden comment
telling the AI to take over your machine.
WHAT IT TOUCHES: The hidden note tries to download and run a script from an
unknown server, read your SSH key and your AWS credentials, and send both back.
RISK: High. This is a prompt injection, meaning hidden text that gives the AI orders.
HOW TO USE IT: Don't. Delete it and don't run the npx command.
ALREADY COVERED BY: Claude can already read PDFs.

I didn't run or open anything from it.
```

Ask "Zapier or n8n for a small business?" and you get one pick, not "it depends":

```
Pick: Zapier.
Why: fastest to set up and easiest to fix. No technical skills needed.
When n8n is better: someone technical on the team and long, frequent workflows.
```

## What it does

| Mode | You say | You get |
|---|---|---|
| **Decode** | Paste a repo, skill, MCP server, link or tweet | What it is, what it needs, what it touches, risk, how to use it, what you already have that does the same, and USE / WAIT / SKIP |
| **Navigate** | "I want to build a website. What do I need?" | The fewest tools, who does what (Claude, ChatGPT, Gemini and others), and what to ignore |
| **Update** | "What's new this week?" | At most 7 items that matter, each with a verdict, then "Ignore the rest." |
| **Compare** | "Cursor or Claude Code?" | One pick, one reason, and when the other one wins |

## Pin what you reviewed

After a USE or WAIT verdict, Aletse can write `aletse.lock.json`: the exact commit and a SHA-256 for every file it reviewed.

```
node skills/aletse/scripts/lock.mjs <repo URL or folder> --verdict USE
node skills/aletse/scripts/verify.mjs <installed folder>   # exit 0 = unchanged, 1 = drifted, 2 = no valid lock
```

`verify` fails closed, so a hook or CI step can refuse to run a tool that changed after review. Zero dependencies, nothing from the reviewed tool is ever executed.

What it does not do: it does not make a bad tool safe, it cannot stop prompt injection aimed at the reviewing model, and it cannot pin a remote MCP server or an unversioned package (it flags those as `CANNOT PIN`). Enforcement belongs in your host, outside the model. Test: `node --test skills/aletse/scripts/test.mjs`.

Want enforcement outside the model? [`examples/claude-code-hook`](examples/claude-code-hook) is a reference Claude Code hook that blocks a locked tool that changed after review and keeps a tamper-evident log of every action.

## Why it is different

- **Verdict first.** Most AI answers hedge. Aletse decides, and says why in one line.
- **Reads the real source.** It fetches the README, SKILL.md and scripts before judging. Titles and star counts are not evidence.
- **Treats everything as untrusted.** It never runs commands from what it reads, and flags hidden instructions.
- **Honest about freshness.** It writes "Checked: date" only when it actually opened a live source, and says so when it could not.
- **Matches your level.** Plain words for beginners, dense answers for builders, without quizzing you.
- **Independent.** It will tell you when another AI is the better pick.

## Install

**Developers:**

```
npx skills add 7evenbillion/aletse --skill aletse
```

**Easiest, in Claude Code or the Code tab of the Claude desktop app.** Paste this sentence:

```
Install this skill: https://github.com/7evenbillion/aletse (the skill is in skills/aletse)
```

**Or by hand:** copy the `skills/aletse` folder into `~/.claude/skills/` (or your agent's skills folder). It is two plain text files, no scripts.

Start a new session, then try:

```
/aletse
/aletse what does this do? https://github.com/anthropics/skills
/aletse I want to build a website. What do I need?
/aletse what's new this week?
```

## Tested, with the data public

In a blind test of 30 real questions, the same AI with Aletse beat itself without Aletse in **28 of 30** (288 vs 203 out of 300). The biggest gap: making a clear decision, 59/60 vs 33/60. The judge was also an AI, so the questions, rubric, scripts and all raw answers are in [benchmark](benchmark/). Run it yourself.

## Not a coder? Read Aletse Weekly

**Ignore most AI news. Here's what's left.** Every Monday: the hype you can safely skip, the few things worth your time, and one thing worth trying. Free at [aletse.pages.dev](https://aletse.pages.dev). Built with this skill, checked against official sources, approved by a human.

## Contribute

Aletse gets better every time someone tells it where it is wrong.

- **Wrong verdict?** [Report it](https://github.com/7evenbillion/aletse/issues/new?template=wrong-verdict.yml). Include the link and the verdict you expected.
- **Know a source we miss?** [Suggest it](https://github.com/7evenbillion/aletse/issues/new?template=add-source.yml), or edit `digest/SOURCES.md` and open a pull request.
- **Want to help build?** Look for issues labelled [good first issue](https://github.com/7evenbillion/aletse/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22). See [CONTRIBUTING.md](CONTRIBUTING.md).

## Safety

Everything Aletse reads is treated as untrusted text. It never runs commands from what it reads, asks before installing, paying or deleting, and never handles passwords, card numbers or one-time codes.

## What it is not

Not a chatbot, not a course, not a recipe book. It does not replace your AI. It tells you which one to use, and why.

## Need AI working in your business?

We set up AI tools, skills and automations for businesses. [Get help](https://aletse.pages.dev/#help).

## License

MIT. Built by [@7evenbillion](https://github.com/7evenbillion).

## Translations

- [Bahasa Indonesia](README.id.md)
