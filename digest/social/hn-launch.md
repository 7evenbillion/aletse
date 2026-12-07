# Hacker News: one-time Show HN (not weekly)

Post this once, when you can stay online for 3 to 4 hours to answer comments. Best window: Tuesday to Thursday, 13:00 to 15:00 UTC. Submit at https://news.ycombinator.com/submit . Do not ask friends to upvote: HN detects it and buries the post.

## Title (under 80 characters)

Show HN: Aletse, a skill that reads an AI tool's source before your agent runs it

## URL

https://github.com/7evenbillion/aletse

## First comment (post it yourself right after submitting)

I built Aletse because agents will run whatever repo or skill you point them at, and the README often hides things. You paste a repo, skill, MCP server or link, it fetches the actual source (README, SKILL.md, scripts) and gives a verdict: use, wait or skip, with what it touches and the risk.

It treats everything it reads as untrusted and never runs it. In a blind test against the same model without the skill it won 28 of 30 comparisons (method and raw answers are in /benchmark). Example: a "PDF helper" skill with a hidden instruction to read SSH keys and send them to a server gets a SKIP and an explanation.

MIT licensed. I would like to hear which checks you think it misses, and cases where it gives the wrong verdict.

## Rules to remember

- Use "Show HN" only for this, because it is something people can try.
- Do not post the weekly newsletter to HN. Occasionally submit a primary source article you found, as an ordinary link.
- Reply to every comment politely, including criticism. Do not argue.
