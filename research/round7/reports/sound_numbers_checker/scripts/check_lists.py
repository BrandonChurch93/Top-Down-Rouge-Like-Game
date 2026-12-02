#!/usr/bin/env python3
"""check_lists.py <folder> <outdir>: checker one, point 3. The lists against the text.
 a) every cue of cues.tsv once in section 6 of SOUND.md (music tracks: once in section 7) with the same
    name, when, description, length, loop, takes and tier
 b) every sound named in section 8 and in coverage.tsv exists in cues.tsv; the family tables of section 8
    against the member rows of coverage.tsv
 c) no cue used by nothing
Writes lists_check.tsv (one row a test) and lists_faults.tsv (one row a fault). Checker's own script."""
import sys, os, re, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import calc
from sections import load_md, sections, sec_lines
folder, outdir = sys.argv[1], sys.argv[2]
L = calc.load(folder)
cues = collections.OrderedDict((c['id'], c) for c in L['cues'])
mset = set(m['id'] for m in L['music'])
cov = L['cov'] if 'cov' in L else L['coverage']
lines = load_md(folder); secs = sections(lines)
tests = []; faults = []
def test(name, found, expected, note=''):
    tests.append((name, str(found), str(expected), 'agree' if str(found) == str(expected) else 'differ', note))
def fault(place, cid, what, stands, right):
    faults.append((str(place), cid, what, str(stands), str(right)))
def cells(ln):
    return [c.strip() for c in ln.strip().strip('|').split('|')]
def dec(x):
    try:
        return calc.Decimal(str(x).replace(',', ''))
    except Exception:
        return None

# ------------------------------------------------------------ a) section 6
dup_ids = [k for k, v in collections.Counter(c['id'] for c in L['cues']).items() if v > 1]
test('IDs that stand twice in cues.tsv', len(dup_ids), 0, '; '.join(dup_ids)[:200])
test('music tracks of music.tsv that are no row of cues.tsv', len([m for m in mset if m not in cues]), 0)
seen6 = collections.Counter(); where6 = {}
bad_cols = 0; diff = collections.Counter(); rows6 = 0
sub6 = [(k, t) for k, t, i, j in secs if k.startswith('6.')]
for k, title in sub6:
    mg = re.search(r'\(([A-Z])\)\s*$', title)
    letter = mg.group(1) if mg else None
    for n, ln in sec_lines(lines, secs, k):
        if not ln.startswith('|') or ln.startswith('|---') or ln.startswith('| ID'):
            continue
        c = cells(ln)
        if len(c) != 8:
            bad_cols += 1
            fault('section %s, line %d' % (k, n), c[0][:10], 'a row of the list that has not 8 cells', len(c), 8)
            mid = re.match(r'^[A-Z]\d{3}$', c[0])
            if not mid:
                continue
            # a bar inside the text: take the last four cells and the first two, join the rest
            c = c[:2] + ['|'.join(c[2:-4])] + [''] + c[-4:] if len(c) > 8 else c + [''] * (8 - len(c))
        rows6 += 1
        cid = c[0]; seen6[cid] += 1; where6.setdefault(cid, n)
        cu = cues.get(cid)
        if cu is None:
            diff['id not in cues.tsv'] += 1; fault('section %s, line %d' % (k, n), cid, 'a row of section 6 that is no row of cues.tsv', cid, ''); continue
        if cid in mset:
            diff['music track in section 6'] += 1; fault('section %s, line %d' % (k, n), cid, 'a music track in section 6', cid, 'section 7')
        if letter and cu['group'] != letter:
            diff['group'] += 1; fault('section %s, line %d' % (k, n), cid, 'the group of cues.tsv is not the group of the heading', letter, cu['group'])
        for lab, pv, mv in (('name', c[1], cu['name']), ('when it plays', c[2], cu['plays_when']), ('what it sounds like', c[3], cu['sounds_like']),
                            ('loop', c[5], cu['loop']), ('tier', c[7], cu['tier'])):
            if pv != mv.strip():
                diff[lab] += 1
                fault('section %s, line %d' % (k, n), cid, lab, pv[:160], mv[:160])
        if dec(c[4]) is None or dec(c[4]) != dec(cu['length_s']):
            diff['seconds'] += 1; fault('section %s, line %d' % (k, n), cid, 'seconds', c[4], cu['length_s'])
        if c[6] != cu['takes']:
            diff['takes'] += 1; fault('section %s, line %d' % (k, n), cid, 'takes', c[6], cu['takes'])
sfx_ids = [i for i in cues if i not in mset]
test('rows of the tables of section 6', rows6, len(sfx_ids), 'expected: the sound effects of cues.tsv')
test('rows of section 6 that have not 8 cells (a bar inside a cell breaks the table)', bad_cols, 0)
missing6 = [i for i in sfx_ids if seen6[i] == 0]
twice6 = [i for i in seen6 if seen6[i] > 1]
test('sound effects of cues.tsv with no row in section 6', len(missing6), 0, '; '.join(missing6)[:300])
test('IDs that stand twice in section 6', len(twice6), 0, '; '.join(twice6)[:300])
for i in missing6:
    fault('section 6', i, 'a sound effect of cues.tsv with no row in section 6', '', cues[i]['name'][:120])
for i in twice6:
    fault('section 6', i, 'twice in section 6', seen6[i], 1)
for lab in ('id not in cues.tsv', 'music track in section 6', 'group', 'name', 'when it plays', 'what it sounds like', 'seconds', 'loop', 'takes', 'tier'):
    test('rows of section 6 that differ from cues.tsv in: ' + lab, diff[lab], 0)
# the order of section 6 against the order of cues.tsv
order6 = [i for i in where6 if i in cues]
order6_sorted = sorted(order6, key=lambda i: where6[i])
pos = {i: n for n, i in enumerate(cues)}
steps = sum(1 for a, b in zip(order6_sorted, order6_sorted[1:]) if pos[a] > pos[b])
test('places where section 6 does not keep the order of cues.tsv', steps, 0, 'for the record, not a rule of the task')
# the head line of section 6
m = None
for n, ln in sec_lines(lines, secs, '6'):
    m = re.search(r'MEASURED: ([\d,]+) sounds, ([\d,]+) takes; ([\d,]+) loops and ([\d,]+) one-shots', ln)
    if m:
        break
if m:
    sf = [cues[i] for i in sfx_ids]
    test('head of section 6: sounds, takes, loops, one-shots', ' '.join(g.replace(',', '') for g in m.groups()),
         '%d %d %d %d' % (len(sf), sum(int(c['takes']) for c in sf), sum(1 for c in sf if c['loop'] == 'loop'), sum(1 for c in sf if c['loop'] != 'loop')))
# section 7: every music track once, with the same seconds, loop and tier
seen7 = collections.Counter(); d7 = 0
for n, ln in sec_lines(lines, secs, '7'):
    if not re.match(r'^\| S\d{3} ', ln):
        continue
    c = cells(ln); cid = c[0]; seen7[cid] += 1
    cu = cues.get(cid)
    if cu is None or cid not in mset:
        d7 += 1; fault('section 7, line %d' % n, cid, 'a row of section 7 that is no music track of music.tsv and cues.tsv', cid, ''); continue
    # the cells for seconds, loop and tier are found by value: the number cell, the loop cell, the tier cell
    if cu['length_s'] not in [x.replace(',', '') for x in c] and str(dec(cu['length_s'])) not in [str(dec(x)) for x in c if dec(x) is not None]:
        d7 += 1; fault('section 7, line %d' % n, cid, 'seconds', ' | '.join(c[-4:])[:80], cu['length_s'])
    if cu['tier'] not in c:
        d7 += 1; fault('section 7, line %d' % n, cid, 'tier', ' | '.join(c[-4:])[:80], cu['tier'])
    if len(c) == 7:
        continue   # the stinger table (from the build of SND-14 on) has no loop cell: a stinger plays once
    if cu['loop'] not in c:
        d7 += 1; fault('section 7, line %d' % n, cid, 'loop', ' | '.join(c[-4:])[:80], cu['loop'])
test('music tracks of cues.tsv once in the table of section 7', sum(1 for i in mset if seen7[i] == 1), len(mset),
     'the task says section 6; the tracks stand in section 7 and not in section 6')
test('rows of section 7 that differ from cues.tsv (seconds, loop, tier) or are no track', d7, 0)

# ------------------------------------------------------------ b) coverage.tsv and section 8
used = collections.Counter(); bad_ids = collections.Counter(); malformed = 0
for n, r in enumerate(cov, start=2):
    for i in r['cue_ids'].split(';'):
        i = i.strip()
        if not i:
            continue
        if not re.fullmatch(r'[A-Z]\d{3}', i):
            malformed += 1; fault('coverage.tsv line %d' % n, i[:20], 'cue_ids holds what is no ID', r['cue_ids'][:60], '')
        if i in cues:
            used[i] += 1
        else:
            bad_ids[i] += 1; fault('coverage.tsv line %d' % n, i, 'a sound named in coverage.tsv that is no row of cues.tsv', r['thing'][:80], '')
test('IDs in coverage.tsv that are no row of cues.tsv (different IDs; uses)', '%d; %d' % (len(bad_ids), sum(bad_ids.values())), '0; 0', '; '.join(sorted(bad_ids))[:200])
test('entries of cue_ids in coverage.tsv that have not the form of an ID', malformed, 0)
unused = [i for i in cues if used[i] == 0]
test('cues of cues.tsv that no row of coverage.tsv uses', len(unused), 0, '; '.join(unused)[:300])
for i in unused:
    fault('cues.tsv', i, 'a cue used by nothing in coverage.tsv', cues[i]['name'][:100], 'a row of coverage.tsv, or no cue')
noans = [r for r in cov if not r['cue_ids'].strip() and not r['note'].strip().startswith(('no sound file, a rule of play', 'left out'))]
test('rows of coverage.tsv with no sound and no reason', len(noans), 0)
kinds = collections.Counter(r['kind'] for r in cov)
test('kinds of coverage.tsv other than event and member', sum(v for k, v in kinds.items() if k not in ('event', 'member')), 0, str(dict(kinds)))
grp_bad = sum(1 for r in cov if r['group'] not in calc.GROUPS)
test('rows of coverage.tsv whose group is no group of the list', grp_bad, 0)
empty_ref = sum(1 for r in cov if not r['plan_ref'].strip())
test('rows of coverage.tsv with no place in the plan (plan_ref empty)', empty_ref, 0)
dupc = [k for k, v in collections.Counter((r['thing'], r['kind'], r['cue_ids'], r['plan_ref']) for r in cov).items() if v > 1]
test('rows of coverage.tsv that stand twice (same thing, kind, sounds and place)', len(dupc), 0, '; '.join(k[0][:40] for k in dupc)[:300])
for k in dupc[:40]:
    fault('coverage.tsv', k[2][:20], 'the same row twice', k[0][:100], 'one row')
# a member row: its sound should be the sound of a family, i.e. have an event row too (for the record)
# section 8 family tables
members = collections.defaultdict(list)
for r in cov:
    if r['kind'] == 'member':
        for i in r['cue_ids'].split(';'):
            if i.strip():
                members[i.strip()].append(r['thing'].strip())
rows8 = 0; d8 = collections.Counter(); seen8 = collections.Counter()
for n, ln in sec_lines(lines, secs, '8'):
    if not ln.startswith('|') or ln.startswith('|---') or ln.startswith('| Sound'):
        continue
    c = cells(ln)
    if len(c) != 3:
        d8['cells'] += 1; fault('section 8, line %d' % n, c[0][:10], 'a row of section 8 that has not 3 cells', len(c), 3); continue
    rows8 += 1
    mm = re.match(r'^([A-Z]\d{3}) (.*)$', c[0])
    if not mm:
        d8['no id'] += 1; fault('section 8, line %d' % n, '', 'a row of section 8 with no ID', c[0][:80], ''); continue
    cid, nm = mm.group(1), mm.group(2); seen8[cid] += 1
    cu = cues.get(cid)
    if cu is None:
        d8['id not in cues.tsv'] += 1; fault('section 8, line %d' % n, cid, 'a sound named in section 8 that is no row of cues.tsv', nm[:80], ''); continue
    if nm != cu['name'].strip():
        d8['name'] += 1; fault('section 8, line %d' % n, cid, 'name', nm[:120], cu['name'][:120])
    mem = [x.strip() for x in c[1].split('; ') if x.strip()]
    if str(len(mem)) != c[2].replace(',', ''):
        d8['how many against the names of the row'] += 1; fault('section 8, line %d' % n, cid, 'How many against the names in the row', c[2], len(mem))
    cm = [x.replace('|', '/') for x in members.get(cid, [])]
    if set(mem) != set(cm) and '; '.join(cm) != c[1] and '; '.join(collections.OrderedDict.fromkeys(cm)) != c[1]:
        d8['members against coverage.tsv'] += 1
        only_md = sorted(set(mem) - set(cm)); only_cov = sorted(set(cm) - set(mem))
        fault('section 8, line %d' % n, cid, 'the names of the row against the member rows of coverage.tsv (%d in the row, %d different in coverage.tsv)' % (len(mem), len(set(cm))),
              'only in the row: ' + '; '.join(only_md)[:150], 'only in coverage.tsv: ' + '; '.join(only_cov)[:150])
    elif len(cm) != len(set(cm)):
        d8['same member name more than once in coverage.tsv (the row names it once)'] += 1
test('rows of the family tables of section 8', rows8, len(members), 'expected: the sounds that have member rows in coverage.tsv')
for lab in ('cells', 'no id', 'id not in cues.tsv', 'name', 'how many against the names of the row', 'members against coverage.tsv'):
    test('rows of section 8 at fault: ' + lab, d8[lab], 0)
k8 = 'same member name more than once in coverage.tsv (the row names it once)'
test('for the record: families where the ' + k8, d8[k8], d8[k8], 'a member that stands under two events of the same sound; not a fault')
fam_missing = [i for i in members if seen8[i] == 0]
test('sounds with member rows in coverage.tsv that have no row in section 8', len(fam_missing), 0, '; '.join(fam_missing)[:300])
for i in fam_missing:
    fault('section 8', i, 'a family of coverage.tsv with no row in section 8', '%d members' % len(members[i]), 'a row')
test('IDs that stand twice in the family tables of section 8', sum(1 for v in seen8.values() if v > 1), 0, '; '.join(k for k, v in seen8.items() if v > 1)[:200])
# every ID named anywhere in SOUND.md outside sections 6 and 8 tables exists in cues.tsv
letters = ''.join(calc.GROUPS)
named = collections.Counter(); ghost = collections.Counter()
skip = set()
for k, t, i, j in secs:
    for n in range(i, j + 1):
        ln = lines[n - 1]
        for mm in re.finditer(r'(?<![A-Za-z0-9_`-])([%s]\d{3})(?![0-9A-Za-z_-])' % letters, ln):
            cid = mm.group(1); named[cid] += 1
            if cid not in cues:
                ghost[cid] += 1
                if ghost[cid] == 1:
                    fault('section %s, line %d' % (k, n), cid, 'an ID named in SOUND.md that is no row of cues.tsv', ln[max(0, mm.start() - 60):mm.end() + 40], '')
test('IDs named anywhere in SOUND.md that are no row of cues.tsv (different IDs)', len(ghost), 0, '; '.join(sorted(ghost))[:300])

os.makedirs(outdir, exist_ok=True)
cl = lambda s: str(s).replace('\t', ' ').replace('\n', ' ').replace('\r', ' ')
with open(os.path.join(outdir, 'lists_check.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('test\tfound\texpected\tverdict\tnote\n')
    for t in tests:
        fh.write('\t'.join(cl(x) for x in t) + '\n')
with open(os.path.join(outdir, 'lists_faults.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('place\tid\twhat\tstands\tright\n')
    for f in faults:
        fh.write('\t'.join(cl(x) for x in f) + '\n')
for t in tests:
    print(('%-7s| %s | found %s | expected %s | %s' % (t[3], t[0], t[1], t[2], t[4]))[:400])
print('faults:', len(faults))
