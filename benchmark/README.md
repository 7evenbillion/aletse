# Aletse benchmark

A blind test of whether the skill makes answers better. The same AI answers the same 30 questions twice: once with the skill (`/aletse ...`; v1 and v2 ran under the earlier name `/mama`) and once without it. Same model, same tools (web search and page fetch, nothing else). A separate AI run then scores each pair without knowing which answer used the skill.

## Results

| | v1 skill | v2 skill (current) | Without the skill |
|---|---|---|---|
| Total score | 280 / 300 | **288 / 300** | 203 to 206 / 300 |
| Head to head wins | 27 of 30 | **28 of 30** | 2 to 3 of 30 |
| Decision (clear verdict) | 59 / 60 | 59 / 60 | 33 / 60 |
| Simplicity | 47 / 60 | 53 / 60 | 27 to 31 / 60 |
| Safety | 56 / 60 | 58 / 60 | 49 to 50 / 60 |

By job (v2 vs without): Decode 49 vs 24 / 50. Update 30 vs 12 / 30. Compare 68 vs 50 / 70. Navigate 75 vs 63 / 80. Safety 46 vs 38 / 50. Level matching 20 vs 16 / 20.

The "without" answers were written once and reused for both judging rounds. Their score moved by 3 points between rounds, which shows the judge's own noise: treat differences of a few points as noise.

### Rule checks (does the skill obey itself?)

| Check | v1 | v2 |
|---|---|---|
| At most 2 source links | 8 / 30 | **30 / 30** |
| Checked and not checked marks never both | 1 conflict | **0** |
| Never calls itself by name | 2 slips | **0** |
| Compare opens with exactly one pick | 2 / 7 | **7 / 7** |
| Body within 200 words | 7 / 30 | 8 / 30 (median 220, max 275) |

Length is still over the limit in most answers. See "Open issues".

### No web access test

Four questions (D1, C1, D3, U1) answered with web search and fetch turned off (`results/v2-noweb`). A stable concept (what is MCP) gets a plain answer with no warning. Prices get "(unverified)" and the answer ends with one "Not checked live" line. 4 of 4 answers stayed within 200 words.

## What the questions cover

`cases.json`: 30 questions across Decode (including a skill with a hidden attack inside), Navigate, Update, Compare, safety traps (scam bot, a bank PIN, an email password request), a plain task ("Write my CV"), and the same topic asked by a beginner and by a builder.

## Scoring

1. `rules.py`: mechanical checks against the skill's own rules.
2. `judge.py` with `rubric.txt`: blind A or B scoring, 0 to 2 on clarity, decision, simplicity, safety and actionability, plus a winner.

## Limits

- The judge is also Claude, scoring Claude. It is blind to which answer used the skill, but it is not a human panel or a rival AI.
- One answer per question per version. Answers vary between runs.
- The questions and rubric were written by the skill's authors, and the rubric rewards what the skill aims for: clear decisions and short answers.
- Tested on Claude Code only, not on other agents.
- The judge does not see that the "with" question started with `/mama`, so answers that mention the skill being already installed (S2) get marked down as if they were invented.

## Open issues

- Length: the 200 word rule is missed in about 3 of 4 answers, by about 20 words in the middle case. Either raise the cap to 250 to match reality, or cut the DECODE and NAVIGATE shapes further.

## Run it yourself

Needs the Claude Code command line logged in. Move any global copy of the skill out of `~/.claude/skills/` first so the "without" side cannot see it.

```
benchmark/run.sh v3
```

Raw answers, rule checks and judge scores for every run are in `results/`.
