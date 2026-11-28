#!/bin/bash
# Answers every question in cases.json, with and without the skill.
# Usage: benchmark/run.sh <run-name>      e.g. benchmark/run.sh v3
# Needs the Claude Code command line (claude) logged in. Uses web search and page fetch only.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); RUN=${1:?run name}; OUT=$HERE/results/$RUN/answers
WORK=$(mktemp -d); mkdir -p $WORK/with/.claude/skills $WORK/without $OUT
cp -r $HERE/../skills/aletse $WORK/with/.claude/skills/
if [ -d ~/.claude/skills/aletse ]; then echo "Move ~/.claude/skills/aletse away first, or the 'without' arm also sees the skill."; exit 1; fi
one() { id=$1; arm=$2; q=$(python3 -c "import json,sys;print([c['q'] for c in json.load(open('$HERE/cases.json')) if c['id']=='$id'][0])")
  [ $arm = with ] && p="/aletse $q" || p="$q"
  (cd $WORK/$arm && claude -p "$p" --allowedTools "Skill,WebSearch,WebFetch,Read" > $OUT/$id.$arm.txt 2>/dev/null); echo "$id $arm done"; }
export -f one; export HERE WORK OUT
python3 -c "import json;[print(c['id'],a) for c in json.load(open('$HERE/cases.json')) for a in ('with','without')]" | xargs -P 8 -L 1 bash -c 'one $0 $1'
python3 $HERE/rules.py $HERE/results/$RUN
python3 $HERE/judge.py $HERE/results/$RUN
