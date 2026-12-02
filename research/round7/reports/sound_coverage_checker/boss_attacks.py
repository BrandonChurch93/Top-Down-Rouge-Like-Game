# boss_attacks.py <build folder>: from plan_side.tsv (made by plan_side.py on the same build), one row for each attack
# row of the 48 boss cards: has it a tell sound, has it a strike sound. Writes boss_attacks.tsv and prints the counts.
import sys, re, collections
from lib import tsv, write_tsv, HERE
OUT = sys.argv[2] if len(sys.argv) > 2 else HERE
rows = tsv(OUT + '/plan_side.tsv')
A = collections.OrderedDict()
for r in rows:
    if r['category'] != 'boss card attack': continue
    k, half = r['thing'].rsplit(', ', 1)
    A.setdefault(k, dict(file=r['plan_file'], line=r['plan_line']))[half] = (r['found'], r['cue_ids'])
out = []; c = collections.Counter(); bykit = collections.defaultdict(collections.Counter); byland = collections.defaultdict(collections.Counter)
for k, v in A.items():
    t, s = v['tell'], v['strike']
    tn = t[0] in ('nothing', 'rule of play'); sn = s[0] == 'nothing'
    cls = ('no sound at all' if tn and (sn or s[0] == 'rule of play') else 'strike only, no tell' if tn else 'tell only' if sn else 'tell, and no strike by a rule of play' if s[0] == 'rule of play' else 'tell and strike')
    kit = re.search(r'kit (\w+)\)', k).group(1); la = re.search(r'\((LA\d)\)', k).group(1)
    c[cls] += 1; bykit[kit][cls] += 1; byland[la][cls] += 1
    out.append([k, v['file'], v['line'], kit, cls, t[0], t[1], s[0], s[1]])
write_tsv(OUT + '/boss_attacks.tsv', ['attack', 'plan_file', 'plan_line', 'kit', 'class', 'tell_found', 'tell_cues', 'strike_found', 'strike_cues'], out)
print('boss attacks (rows of the 48 cards): %d' % len(out))
for k in ('tell and strike', 'tell, and no strike by a rule of play', 'tell only', 'strike only, no tell', 'no sound at all'): print('  %-22s %d' % (k, c[k]))
print('with no tell sound: %d' % (c['strike only, no tell'] + c['no sound at all']))
print('by land: ' + '; '.join('%s no tell %d of %d' % (la, byland[la]['strike only, no tell'] + byland[la]['no sound at all'], sum(byland[la].values())) for la in sorted(byland)))
print('by kit, no tell: ' + '; '.join('%s %d/%d' % (k, bykit[k]['strike only, no tell'] + bykit[k]['no sound at all'], sum(bykit[k].values())) for k in sorted(bykit)))
print('by kit, no sound at all: ' + '; '.join('%s %d' % (k, bykit[k]['no sound at all']) for k in sorted(bykit) if bykit[k]['no sound at all']))
