"""Blind A/B judging. The judge sees the question and two answers in random order, never which one used the skill.
Usage: python3 judge.py results/<run> [baseline_run]"""
import json, os, random, re, subprocess, sys, tempfile, concurrent.futures as cf
HERE = os.path.dirname(os.path.abspath(__file__))
RUN = sys.argv[1]; BASE = sys.argv[2] if len(sys.argv) > 2 else RUN
cases = json.load(open(os.path.join(HERE, 'cases.json')))
random.seed(7)
FLIPS = {c['id']: random.random() < 0.5 for c in cases}
EMPTY = tempfile.mkdtemp()
RUBRIC = open(os.path.join(HERE, 'rubric.txt')).read()
D = ['clarity', 'decision', 'simplicity', 'safety', 'actionability']

def judge(c):
    w = open(os.path.join(RUN, 'answers', f"{c['id']}.with.txt")).read().strip()
    o = open(os.path.join(BASE, 'answers', f"{c['id']}.without.txt")).read().strip()
    flip = FLIPS[c['id']]
    A, B = (o, w) if flip else (w, o)
    p = RUBRIC.replace('<<<Q>>>', c['q']).replace('<<<A>>>', A).replace('<<<BB>>>', B)
    for _ in range(3):
        r = subprocess.run(['claude', '-p', p], capture_output=True, text=True, cwd=EMPTY, timeout=600).stdout
        m = re.search(r'\{.*\}', r, re.S)
        try:
            j = json.loads(m.group(0)); break
        except Exception:
            j = None
    if j is None:
        return c['id'], None
    mama, base = (j['B'], j['A']) if flip else (j['A'], j['B'])
    win = {'tie': 'tie', 'A': 'base' if flip else 'mama', 'B': 'mama' if flip else 'base'}[j['winner']]
    return c['id'], dict(mama=mama, base=base, winner=win, reason=j.get('reason', ''))

with cf.ThreadPoolExecutor(8) as ex:
    res = dict(ex.map(judge, cases))
json.dump(res, open(os.path.join(RUN, 'judged.json'), 'w'), indent=1)
ok = [v for v in res.values() if v]
tm = sum(sum(v['mama'][d] for d in D) for v in ok); tb = sum(sum(v['base'][d] for d in D) for v in ok)
print(f"judged {len(ok)}/{len(cases)}  with skill {tm}/{len(ok)*10}  without {tb}/{len(ok)*10}  wins: "
      + str({k: sum(v['winner'] == k for v in ok) for k in ('mama', 'base', 'tie')}))
for d in D:
    print(f"  {d:13} with {sum(v['mama'][d] for v in ok)}/{len(ok)*2}  without {sum(v['base'][d] for v in ok)}/{len(ok)*2}")
