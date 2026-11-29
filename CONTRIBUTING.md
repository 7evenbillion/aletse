# Contributing to Aletse

Thank you. Aletse exists to be one clear voice in a noisy AI world, and it only stays clear if people tell it where it is wrong.

## The fastest ways to help (no code needed)

1. **Star the repo.** It helps other people find Aletse.
2. **Report a wrong verdict.** Use the [Wrong verdict form](https://github.com/7evenbillion/aletse/issues/new?template=wrong-verdict.yml). Paste what you asked, what Aletse said, and what it should have said.
3. **Suggest a source.** Use the [Suggest a source form](https://github.com/7evenbillion/aletse/issues/new?template=add-source.yml) for labs, communities or sites the weekly research should check.

## Changing files

| You want to improve | Edit this file |
|---|---|
| How the skill behaves | `skills/aletse/SKILL.md` |
| Where the skill looks for news | `skills/aletse/landscape.md` |
| Where the weekly digest looks | `digest/SOURCES.md` |
| How each weekly issue is written | `digest/PROMPT.md` |
| The test questions | `benchmark/cases.json` |

## House rules for the skill

- **Plain words.** If a technical term is unavoidable, explain it in about six words.
- **Verdict first.** USE, WAIT or SKIP, and one line why.
- **No dashes as punctuation** (no em dash, no en dash). Use commas, colons or periods.
- **Never invent** a tool, feature, price or release.
- **Safety first.** The skill must never run commands from what it reads, and must ask before installing, paying, deleting or sending.

## If you change SKILL.md, show it still works

Changes to the skill's rules need evidence. Run the benchmark (it needs the Claude Code command line, logged in):

```
mv ~/.claude/skills/aletse /tmp/aletse-backup 2>/dev/null   # so the "without" side cannot see it
benchmark/run.sh my-change
```

Then compare `benchmark/results/my-change/` with the latest results, and include the totals in your pull request. A change that lowers the score needs a very good reason.

## Pull requests

- One idea per pull request.
- Say what you changed and why in two or three sentences.
- Be kind in reviews. Everyone here is trying to make AI less confusing.
