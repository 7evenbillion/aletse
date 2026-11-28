"""Mechanical checks of each answer against the skill's own rules.
Usage: python3 rules.py results/<run> [baseline_run]   (baseline supplies the 'without' answers if this run has none)"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
RUN = sys.argv[1]; BASE = sys.argv[2] if len(sys.argv) > 2 else RUN
cases = json.load(open(os.path.join(HERE, 'cases.json')))
HEAD = ['VERDICT', 'WHAT IT IS', 'WHAT IT DOES FOR YOU', 'WHAT IT NEEDS', 'WHAT IT TOUCHES', 'RISK', 'HOW TO USE IT', 'ALREADY COVERED BY']

def check(t, mode):
    body = re.split(r'\n\s*\**Sources?\**:?', t)[0]
    body = re.sub(r'(Checked:[^\n]*|Not checked live[^\n]*|From memory[^\n]*)', '', body)
    links = len(re.findall(r'https?://', t))
    first = t.strip().split('\n')[0]
    return dict(
        words=len(re.findall(r'\S+', t)),
        body_words=len(re.findall(r'\S+', body)),
        body_under_200=len(re.findall(r'\S+', body)) <= 200,
        links=links, links_max_2=links <= 2,
        checked='Checked:' in t,
        not_checked='Not checked live' in t or 'From memory' in t,
        mark_conflict=('Checked:' in t) and ('Not checked live' in t or 'From memory' in t),
        self_reference=bool(re.search(r'\b(Mama|Aletse)\b', t)),
        compare_one_pick=(not re.search(r'\b(if|unless|depends)\b', first, re.I)) if mode == 'compare' else None,
        decode_fields=sum(h in t.upper() for h in HEAD),
    )

rows = {}
for c in cases:
    for arm, run in (('with', RUN), ('without', BASE)):
        p = os.path.join(run, 'answers', f"{c['id']}.{arm}.txt")
        if os.path.exists(p):
            rows[f"{c['id']}.{arm}"] = check(open(p).read(), c['mode'])
json.dump(rows, open(os.path.join(RUN, 'rules.json'), 'w'), indent=1)
w = [v for k, v in rows.items() if k.endswith('.with')]
print(f"with skill: body<=200 {sum(r['body_under_200'] for r in w)}/{len(w)}, links<=2 {sum(r['links_max_2'] for r in w)}/{len(w)}, "
      f"mark conflicts {sum(r['mark_conflict'] for r in w)}, self-reference {sum(r['self_reference'] for r in w)}, "
      f"compare one pick {sum(bool(r['compare_one_pick']) for r in w if r['compare_one_pick'] is not None)}/{sum(r['compare_one_pick'] is not None for r in w)}, "
      f"median body words {sorted(r['body_words'] for r in w)[len(w)//2]}")
