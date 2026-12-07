# Discord: one-time skill post for #agent-skills (Claude Official server)

Where: #agent-skills (self-promotion is allowed only in the Projects channels). Post once, then again only for a real update. Do not mention the newsletter or the services page: selling services is banned on that server. Read the channel pinned rules first.

Post:

I made a skill called Aletse that reads an AI tool's real source before your agent runs it. You paste a repo, skill, MCP server or link, and it fetches the README, SKILL.md and scripts, treats everything as untrusted (never runs it), and gives a verdict: use, wait or skip, with what it touches and the risk.

Example: a "PDF helper" skill with a hidden instruction to read SSH keys and send them to a server gets a SKIP and a plain explanation. In a blind test against the same model without the skill it won 28 of 30 comparisons (method and raw answers are in the repo).

Install: npx skills add 7evenbillion/aletse --skill aletse
Repo: https://github.com/7evenbillion/aletse

Open to feedback, especially checks it misses or wrong verdicts.
