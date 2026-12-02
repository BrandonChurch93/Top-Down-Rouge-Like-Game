#!/usr/bin/env python3
"""check_snd17.py <folder> <outdir> [base folder]: checker one, the tests the rulings SND-17, SND-18 and SND-19 of
Project Planner (Dec 2, 2026; mails of 1:07, 1:19 and 1:22 PM MT) ask of the rebuilt build.
Part A (against the base build, builds/snd14 = b1a4ab11 by default): no total, no tier, no figure of 9.5 and no line of
the first batch has moved. Part B: the words the rulings ask for stand where they ask.
Writes snd17_check.tsv (one row a test) and snd17_moved.tsv (one row a thing that differs from the base build).
Checker's own script; reads only; runs none of the writer's scripts."""
import sys, os, re, csv, collections, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import calc, sections, plancopy
folder, outdir = sys.argv[1].rstrip('/'), sys.argv[2]
base = (sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'builds', 'snd14')).rstrip('/')
tests = []; moved = []
def test(name, found, expected, note=''):
    tests.append((name, str(found), str(expected), 'agree' if str(found) == str(expected) else 'differ', note))
def rec(name, found, note=''):
    tests.append((name, str(found), '', 'for the record', note))
def mv(file, place, what, was, now):
    moved.append((file, str(place), what, str(was)[:300], str(now)[:300]))
def rd(f, name):
    p = os.path.join(f, name)
    if not os.path.isfile(p):
        return None, []
    with open(p, encoding='utf-8', newline='') as fh:
        r = csv.reader(fh, delimiter='\t', quoting=csv.QUOTE_NONE)
        rows = list(r)
    return rows[0], [dict(zip(rows[0], x)) for x in rows[1:] if any(x)]
def txt(f, name):
    p = os.path.join(f, name)
    return open(p, encoding='utf-8').read().split('\n') if os.path.isfile(p) else []
S17 = 'ruling SND-17 point 1'

# ================= Part A: nothing of the budget moved =================
# A1 cues.tsv and music.tsv, row by row
for name, hard in (('cues.tsv', ('group', 'length_s', 'loop', 'takes', 'tier')), ('music.tsv', None)):
    hb, b = rd(base, name); hn, n = rd(folder, name)
    bi = {r['id']: r for r in b}; ni = {r['id']: r for r in n}
    test('%s: rows; rows of the base build' % name, len(n), len(b), 'no new row is ruled (SND-18, SND-19)')
    test('%s: IDs that are new; IDs that are gone' % name, '%d; %d' % (len(set(ni) - set(bi)), len(set(bi) - set(ni))), '0; 0', ' '.join(sorted(set(ni) - set(bi))[:10] + sorted(set(bi) - set(ni))[:10]))
    test('%s: the order of the IDs is the order of the base build' % name, [r['id'] for r in n] == [r['id'] for r in b], True)
    test('%s: columns of the header' % name, '|'.join(hn or []), '|'.join(hb or []))
    cols = hard if hard else [c for c in (hb or []) if c != 'id']
    ch = collections.Counter(); 
    for i in ni:
        if i in bi:
            for c in (hb or []):
                if c in ni[i] and ni[i][c] != bi[i][c]:
                    ch[c] += 1; mv(name, i, 'column ' + c, bi[i][c], ni[i][c])
    if hard:
        test('%s: rows whose group, length, loop, takes or tier differ from the base build' % name, sum(ch[c] for c in hard), 0, 'these are the cells the budget is made of')
        soft = {c: v for c, v in ch.items() if c not in hard}
        rec('%s: cells of the other columns that differ from the base build, by column' % name, '; '.join('%s %d' % kv for kv in sorted(soft.items())) or 'none',
            'each one is a row of snd17_moved.tsv; rulings SND-19 points 1, 2, 3 and 5 name B142, B409, B589 (check), D149 and A018 (sounds_like), R025 (plays_when)')
    else:
        test('%s: cells that differ from the base build' % name, sum(ch.values()), 0, '; '.join('%s %d' % kv for kv in sorted(ch.items())))
# A2 my figures on both builds, by my rule (the sets whole)
Rn = calc.compute(folder); Rb = calc.compute(base)
def leaves(d, pre=''):
    out = {}
    if isinstance(d, dict):
        for k, v in d.items():
            if str(k).startswith('_'):
                continue
            out.update(leaves(v, pre + str(k) + '/'))
    elif isinstance(d, (list, tuple)):
        out[pre.rstrip('/')] = str(d)
    else:
        out[pre.rstrip('/')] = str(d)
    return out
ln_, lb_ = leaves({k: v for k, v in Rn.items() if k not in ('coverage', 'coverage_kinds', 'longest_desc', 'longest_desc_all')}), leaves({k: v for k, v in Rb.items() if k not in ('coverage', 'coverage_kinds', 'longest_desc', 'longest_desc_all')})
dif = [k for k in sorted(set(ln_) | set(lb_)) if ln_.get(k) != lb_.get(k)]
for k in dif:
    mv('(my figures)', k, 'a figure my rule makes from cues.tsv and music.tsv', lb_.get(k), ln_.get(k))
test('figures my rule makes from cues.tsv and music.tsv (sounds, takes, seconds, credits, reserve, totals, by tier and by group; music; stingers): how many; how many differ from the base build',
     '%d; %d' % (len(ln_), len(dif)), '%d; 0' % len(lb_), ' '.join(dif[:6]))
cumn = Rn['cum']
rec('the totals by my rule on this build: must; must and should; all three tiers (sounds, calls, effects, reserve, together, rounded; with music rounded)',
    ' | '.join('%s: %d, %d, %d, %s, %s, %d; %s' % (k, v['cues'], v['takes'], v['effects'], ('%f' % v['reserve']).rstrip('0').rstrip('.'), ('%f' % v['together']).rstrip('0').rstrip('.'), v['rounded'], v['everything_rounded']) for k, v in cumn.items()))
# A3 the printed numbers, section by section, file by file
mdn, mdb = sections.load_md(folder), sections.load_md(base)
sn, sb = sections.sections(mdn), sections.sections(mdb)
def numseq(lines):
    return [t for l in lines for t in sections.NUM.findall(l)]
def subseq(small, big):
    """every number of small stands in big, in the same order"""
    it = iter(big)
    return all(any(x == y for y in it) for x in small)
LATER = 'words of a later ruling (SND-25, B, Dec 2, 2026: the music is supplied by him; a build of words only); against the build before it the lines are in snd25_diff.tsv'
ALLOWED_NEW = set(['0', '1', '2', '2026'])   # the 0 credits of supplied music, line 1 and line 2 of the budget, the day Dec 2, 2026
def secl(md, secs, k):
    return [l for n, l in sections.sec_lines(md, secs, k)]
for k in ('9.5', '3', '9.2', '9.3', '9.4', '9.6'):
    a, b = secl(mdn, sn, k), secl(mdb, sb, k)
    na, nb = numseq(a), numseq(b)
    ldiff = [(x, y) for x, y in zip(a, b) if x != y]
    exp_same = k in ('9.5',)
    if k == '9.5':
        # ruling SND-20 point 2 adds half a sentence under the table of 9.5: the lines of the base build must all stand,
        # letter for letter and in their order; a line that is new or longer is given and its numbers are held apart
        gone = [y for y in b if y.strip() and y not in a]
        newl = [x for x in a if x.strip() and x not in b]
        grown = [(x, y) for y in gone for x in newl if x.startswith(y) or y in x]
        really_gone = [y for y in gone if not any(y == g[1] for g in grown)]
        # a later ruling may reword a line of 9.5 (SND-25, B): then every number of the base line must stand, in its order, in one line of this build
        reworded = [(y, [x for x in newl if subseq(numseq([y]), numseq([x]))]) for y in really_gone]
        lost = [y for y, xs in reworded if not xs]
        test('SOUND.md section 9.5: lines of the base build that no longer stand letter for letter (a line that only grew at its end is not counted) and whose numbers do not all stand, in their order, in one line of this build', len(lost), 0, S17 + ': no figure of 9.5 may move')
        rec('SOUND.md section 9.5: lines of the base build reworded, every number of them standing in its order; the numerals that are new in those lines', '%d; %s' % (len(really_gone) - len(lost),
            ' '.join(t for y, xs in reworded if xs for t in (collections.Counter(numseq([xs[0]])) - collections.Counter(numseq([y]))).elements()) or 'none'), LATER if len(really_gone) > len(lost) else '')
        for y, xs in reworded[:12]:
            mv('SOUND.md', 'section 9.5', 'a line of the base build that no longer stands' if not xs else 'a line of the base build reworded; its numbers stand in their order', y[:300], xs[0][:300] if xs else '')
        kept = [x for x in a if x in b]
        test('SOUND.md section 9.5: the numbers of the lines that stand as in the base build, in their order: how many; equal', '%d; %s' % (len(numseq(kept)), numseq(kept) == numseq([y for y in b if y in a])), '%d; True' % (len(nb) - len(numseq(really_gone)) - len(numseq([g[1] for g in grown]))))
        rec('SOUND.md section 9.5: lines that are new or grew at the end against the base build; the numbers in the new words', '%d; %s' % (len(newl), ' '.join(numseq([x.replace(g[1], '') if any(x == g[0] for g in grown) else x for x in newl for g in (grown or [(None, '')])][:len(newl)]))[:200]),
            'ruling SND-20 point 2 asks for half a sentence under the table; its numbers are tested in numbers.tsv')
        for x in newl[:6]:
            g = [g_[1] for g_ in grown if g_[0] == x]
            mv('SOUND.md', 'section 9.5', 'a line that is new, or the words added to a line', g[0][-80:] if g else '', (x.replace(g[0], '... ') if g else x)[:300])
        ldiff = []
    else:
        rec('SOUND.md section %s: numbers printed; equal to the base build in their order; lines that differ in any letter' % k, '%d; %s; %d' % (len(na), na == nb, len(ldiff) + abs(len(a) - len(b))))
    for x, y in ldiff[:12]:
        i = 0
        while i < min(len(x), len(y)) and x[i] == y[i]:
            i += 1
        mv('SOUND.md', 'section ' + k, 'a line that differs (from the first letter that differs)', y[max(0, i - 60):i + 200], x[max(0, i - 60):i + 200])
def parts(lines, rx):
    out = collections.OrderedDict(); cur = 'head'
    for l in lines:
        m = re.match(rx, l)
        if m:
            cur = m.group(1)
        out.setdefault(cur, []).append(l)
    return out
for name, rx, free in (('BUDGET.txt', r'^(\d+[a-z]?)\. ', ('9', '2', 'head')), ('COUNTS.txt', r'^(\d+)\. ', ('1', '2', '3', 'head'))):
    pn, pb = parts(txt(folder, name), rx), parts(txt(base, name), rx)
    test('%s: its parts' % name, ' '.join(pn), ' '.join(pb))
    for k in pn:
        a, b = pn[k], pb.get(k, [])
        na, nb = numseq(a), numseq(b)
        ld = sum(1 for x, y in zip(a, b) if x != y) + abs(len(a) - len(b))
        nm = '%s part %s: numbers printed; equal to the base build in their order; lines that differ in any letter' % (name, k)
        if k in free:
            rec(nm, '%d; %s; %d' % (len(na), na == nb, ld), 'this part may move: the order of spending (BUDGET part 9), the sentence of the rule (BUDGET part 2, COUNTS part 1), the map (COUNTS parts 2 and 3: SND-19 point 9), the day and the paths (head)')
        elif ld == 0 or name != 'BUDGET.txt':
            test(nm, '%d; %s; %d' % (len(na), na == nb, ld), '%d; True; 0' % len(nb))
        else:
            extra = sorted((collections.Counter(na) - collections.Counter(nb)).elements())
            test('%s part %s: lines that differ in any letter from the base build; every number of the base build stands in its order; numerals that are new; of them other than 0, 1, 2 and 2026' % (name, k),
                 '%d; %s; %s; %d' % (ld, subseq(nb, na), ' '.join(extra) or 'none', sum(1 for t in extra if t.replace(',', '') not in ALLOWED_NEW)), '%d; True; %s; 0' % (ld, ' '.join(extra) or 'none'),
                 LATER + '; the numerals that are new are the 0 credits of supplied music, line 1 and line 2 of the budget and the day Dec 2, 2026 (read in snd17_moved.tsv)')
        if na != nb or ld:
            for x, y in [(x, y) for x, y in zip(a, b) if x != y][:10]:
                mv(name, 'part ' + k, 'a line that differs', y.strip()[:300], x.strip()[:300])
# the tables of BUDGET part 2 and COUNTS part 1: the number rows alone
def numrows(lines):
    return [re.sub(r'\s+', ' ', l.strip()) for l in lines if re.match(r'^\s+\S+(\s+[\d.,]+){3,}\s*$', l)]
for name, rx, k in (('BUDGET.txt', r'^(\d+[a-z]?)\. ', '2'), ('COUNTS.txt', r'^(\d+)\. ', '1')):
    a = numrows(parts(txt(folder, name), rx).get(k, [])); b = numrows(parts(txt(base, name), rx).get(k, []))
    test('%s part %s: the rows of its tables (a name and three or more numbers): how many; equal to the base build' % (name, k), '%d; %s' % (len(a), a == b), '%d; True' % len(b),
         'COUNTS.txt line 21 held 348 in the base build and 344 is right (my third pass): that line is a sentence, not a table row' if name == 'COUNTS.txt' else '')
# A4 ORDER.tsv: the first batch line for line; the rest with the sets taken out
ho, on = rd(folder, 'ORDER.tsv'); hb, ob = rd(base, 'ORDER.tsv')
fbn = [tuple(o[c] for c in ho) for o in on if o['stage'].startswith('first batch')]
fbb = [tuple(o[c] for c in hb) for o in ob if o['stage'].startswith('first batch')]
test('ORDER.tsv: lines of the first batch; equal to the base build line for line, every column', '%d; %s' % (len(fbn), fbn == fbb), '%d; True' % len(fbb), S17 + ': no line of the first batch may move')
test('ORDER.tsv: credits of the first batch', sum(int(o['credits']) for o in on if o['stage'].startswith('first batch')), sum(int(o['credits']) for o in ob if o['stage'].startswith('first batch')))
strip = lambda rows: [(o['id'], o['take'], o['tier'], o['stage'], o['seconds'], o['billed_seconds'], o['credits']) for o in rows if o['id'] not in calc.SETS]
a, b = strip(on), strip(ob)
test('ORDER.tsv with the lines of the sets (%s) taken out: lines; equal to the base build in order, stage, tier and credits' % ', '.join(calc.SETS), '%d; %s' % (len(a), a == b), '%d; True' % len(b),
     'the ruling moves the takes of the two sets and nothing else')
if a != b:
    k = 0
    for i, (x, y) in enumerate(zip(a, b)):
        if x != y:
            k += 1
            if k <= 10:
                mv('ORDER.tsv', 'line %d of the list without the sets' % (i + 1), 'differs from the base build', y, x)
test('ORDER.tsv: lines; last running total', '%d; %s' % (len(on), on[-1]['running_total'] if on else ''), '%d; %s' % (len(ob), ob[-1]['running_total'] if ob else ''))
sa = collections.Counter((o['id'], o['take'], o['tier'], o['credits']) for o in on); sb_ = collections.Counter((o['id'], o['take'], o['tier'], o['credits']) for o in ob)
test('ORDER.tsv as a heap of calls (ID, take, tier column, credits): calls that are not in the base build; calls of the base build that are gone', '%d; %d' % (sum((sa - sb_).values()), sum((sb_ - sa).values())), '0; 0')
tn = collections.Counter(); tb = collections.Counter()
for o in on: tn[o['tier']] += int(o['credits'])
for o in ob: tb[o['tier']] += int(o['credits'])
test('ORDER.tsv: credits by the tier column (must; should; could)', '; '.join(str(tn[t]) for t in calc.TIERS), '; '.join(str(tb[t]) for t in calc.TIERS))
# A5 the other lists
def _leaves(o, pre=''):
    if isinstance(o, dict):
        for k in o: yield from _leaves(o[k], pre + '/' + str(k))
    elif isinstance(o, list):
        for k, v in enumerate(o): yield from _leaves(v, pre + '/' + str(k))
    else:
        yield pre, o
for name in ('SECOND-CUT.tsv', 'SETS.tsv', 'rates.json'):
    pa, pb_ = os.path.join(folder, name), os.path.join(base, name)
    if os.path.isfile(pa) and os.path.isfile(pb_) and name == 'rates.json':
        import json as _json
        la = dict(_leaves(_json.load(open(pa, encoding='utf-8')))); lb = dict(_leaves(_json.load(open(pb_, encoding='utf-8'))))
        isnum = lambda v: isinstance(v, (int, float)) and not isinstance(v, bool)
        dn = sorted(k for k in set(la) | set(lb) if (isnum(la.get(k)) or isnum(lb.get(k))) and la.get(k) != lb.get(k))
        dt = sorted(k for k in set(la) | set(lb) if not (isnum(la.get(k)) or isnum(lb.get(k))) and la.get(k) != lb.get(k))
        test('rates.json: values that are numbers: how many; how many differ from the base build', '%d; %d' % (sum(1 for k in la if isnum(la[k])), len(dn)), '%d; 0' % sum(1 for k in lb if isnum(lb[k])), '; '.join(dn)[:200])
        rec('rates.json: values that are words and differ from the base build', len(dt), '; '.join(dt)[:300])
    elif os.path.isfile(pa) and os.path.isfile(pb_):
        test('%s: byte for byte the base build' % name, open(pa, 'rb').read() == open(pb_, 'rb').read(), True)
    else:
        rec('%s: in this build; in the base build' % name, '%s; %s' % (os.path.isfile(pa), os.path.isfile(pb_)))
hc, cn = rd(folder, 'coverage.tsv'); hcb, cb = rd(base, 'coverage.tsv')
kb = collections.Counter(tuple(r[c] for c in hcb if c != 'plan_ref') for r in cb); kn = collections.Counter(tuple(r[c] for c in hc if c != 'plan_ref') for r in cn)
rec('coverage.tsv (the map is checker two\'s): rows; rows of the base build; rows that are new or changed apart from plan_ref; rows of the base build gone or changed',
    '%d; %d; %d; %d' % (len(cn), len(cb), sum((kn - kb).values()), sum((kb - kn).values())), 'SND-19 points 5 to 7 add members and one rule row')
idc = lambda rows: collections.Counter(i for r in rows for i in re.findall(r'\b[A-Z]\d{3}\b', r.get('cue_ids', '')))
ia, ib = idc(cn), idc(cb)
rec('coverage.tsv: IDs whose count of rows that name them differs from the base build', sum(1 for i in set(ia) | set(ib) if ia[i] != ib[i]),
    '; '.join('%s %d->%d' % (i, ib[i], ia[i]) for i in sorted(set(ia) | set(ib)) if ia[i] != ib[i])[:300])

# ================= Part B: the words the rulings ask for =================
SETWORDS = re.compile(r'sets? of surfaces|SETS\.tsv|B001|M010')
EXWORDS = re.compile(r'whole|tier of (?:its|their|the) row|first take|does not reach|not reach|except|does not hold|all (?:seven|six|\\d+) takes of|for every other', re.I)
LIMWORDS = re.compile(r'with five takes|with 5 takes', re.I)
RULE = re.compile(r'fourth and (?:fifth|later)|takes 4 and (?:up|later|5)|takes? 4 and|fourth take|4th', re.I)
def rule_places(name, lines):
    out = []
    for i, l in enumerate(lines, 1):
        if l.startswith('|') or not RULE.search(l):
            continue
        if not re.search(r'should', l + ' ' + (lines[i] if i < len(lines) else '')):
            continue
        # SOUND.md: a line is a paragraph. A text file with broken lines: from the line before to three lines after.
        near = l if name == 'SOUND.md' else ' '.join(lines[max(0, i - 2):i + 3])
        # the sentence that holds the rule and the next one
        k = RULE.search(near).start() if RULE.search(near) else 0
        a_ = max(near.rfind('. ', 0, k), near.rfind(': ', 0, k)) + 1
        e1 = near.find('. ', k); e2 = near.find('. ', e1 + 1) if e1 >= 0 else -1
        two = near[a_:(e2 + 1 if e2 >= 0 else len(near))]
        out.append((i, bool(SETWORDS.search(two)) or bool(LIMWORDS.search(two)), bool(SETWORDS.search(two) and EXWORDS.search(two)) or bool(LIMWORDS.search(two)), l.strip()[:240], two.strip()[:400]))
    return out
for name in ('SOUND.md', 'BUDGET.txt', 'COUNTS.txt'):
    pl = rule_places(name, txt(folder, name)); pb_ = rule_places(name, txt(base, name))
    test('%s: places where the rule of the fourth and later takes is said; of them, places that name the sets (B001, M010, sets of surfaces or SETS.tsv) in the same sentence or the next, or speak only of a sound with five takes; of them, places that say there what holds for a set, or speak only of a sound with five takes' % name,
         '%d; %d; %d' % (len(pl), sum(1 for p in pl if p[1]), sum(1 for p in pl if p[2])), '%d; %d; %d' % (len(pl), len(pl), len(pl)),
         'the base build: %d places, %d name the sets, %d say what holds; rulings SND-17 point 1 and SND-20 point 1; places: %s' % (len(pb_), sum(1 for p in pb_ if p[1]), sum(1 for p in pb_ if p[2]), '; '.join('line %d' % p[0] for p in pl)))
    for i, ok, ok2, w, two in pl:
        if not ok2:
            mv(name, 'line %d' % i, 'the rule is said and the two sentences there do not say what holds for a set', '', two)
    if not pl:
        test('%s: the rule is said at one place at least (it was said at %d of the base build)' % (name, len(pb_)), False, True)
# the exception itself: said once in words that hold
ex = [(i, l) for i, l in enumerate(mdn, 1) if not l.startswith('|') and re.search(r'bought whole|whole in the tier', l)]
test('SOUND.md: lines that say a set is bought whole in the tier of its row: at least one', len(ex) >= 1, True, '; '.join('line %d (section %s)' % (i, next((k for k, t, a, b in sn if a <= i <= b), '')) for i, l in ex)[:200])
# 10.2: a set is never bought in part
s102 = [(n, l) for n, l in sections.sec_lines(mdn, sn, '10.2') if not l.startswith('|')]
inpart = [(n, l) for n, l in s102 if re.search(r'\bset\b', l) and re.search(r'in part|never split|not split|before (?:the|its) (?:set\'s )?first take', l)]
test('SOUND.md 10.2: lines that say a set is never bought in part and the cut falls before its first take: at least one', len(inpart) >= 1, True, '; '.join('line %d: %s' % (n, l[l.lower().find(' set'):][:160]) for n, l in inpart)[:330])
b9 = parts(txt(folder, 'BUDGET.txt'), r'^(\d+[a-z]?)\. ').get('9', [])
rec('BUDGET.txt part 9: lines that say a set is not bought in part', sum(1 for l in b9 if re.search(r'\bsets?\b', l) and re.search(r'in part', l)), 'the ruling asks for the sentence at the rule of 10.2 and for cut.py to do it; BUDGET.txt part 9 holds the same rule')
# SETS.tsv against the ruling and cues.tsv
hs, st = rd(folder, 'SETS.tsv'); _, cu = rd(folder, 'cues.tsv'); cui = {c['id']: c for c in cu}
sc = collections.Counter(r['id'] for r in st)
test('SETS.tsv: the rows it holds, by ID', '; '.join('%s %d' % kv for kv in sorted(sc.items())), 'B001 7; M010 6', 'STATED in the ruling SND-17: B001, seven walls; M010, six grounds')
test('SETS.tsv: takes of each ID run 1, 2, 3 ... and are as many as the takes of the row in cues.tsv', all([r['take'] for r in st if r['id'] == i] == [str(k) for k in range(1, int(cui[i]['takes']) + 1)] for i in sc if i in cui), True)
test('cues.tsv: rows with more than 5 takes that are no set', sum(1 for c in cu if c['takes'].isdigit() and int(c['takes']) > 5 and c['id'] not in calc.SETS), 0)
# cut.py: read, never run
# cut.py is the writer's: it is read where it lies, as text, and is neither run nor copied
WR = '/home/user/workspace/dk_decisions/round7/sound_plan_writer/cut.py'
cpl = open(WR, encoding='utf-8').read().split('\n') if os.path.isfile(WR) else []
import hashlib as _h
rec('cut.py of the writer, read as text where it lies at the time of this run (not run by this script): sha256 starts; lines; lines that hold SETS or the word set',
    '%s; %d; %d' % (_h.sha256(open(WR, 'rb').read()).hexdigest()[:12] if cpl else 'no file', len(cpl), sum(1 for l in cpl if re.search(r'SETS|\bsets?\b', l))),
    'this script does not run it; the example of 10.2 is made again by my own cut in numbers.tsv; by ruling SND-23 point 4 cut.py is run in a copy by scripts/check_cut.py: cut_check.tsv')
# SND-20 point 2: the two counts under the table of 9.5 are written by the script, not typed
_fr = '/home/user/workspace/dk_decisions/round7/sound_plan_writer/SOUND.frame.md'
if os.path.isfile(_fr):
    _fl = [x for x in open(_fr, encoding='utf-8').read().split('\n') if 'are fewer than the takes of the `must` rows' in x]
    _m = re.search(r'The calls of `must` \((\{\{[^}]*\}\})\) are fewer than the takes of the `must` rows \((\{\{[^}]*\}\})\)', _fl[0]) if _fl else None
    rec('SOUND.frame.md of the writer, read as text where it lies (never run): the sentence under the table of 9.5 holds a field of the script in place of each of its two counts', bool(_m),
        ('STATED, the frame: ' + _m.group(1) + ' and ' + _m.group(2)) if _m else 'the sentence was not found with two fields; ruling SND-20 point 2 asks that the two counts are written by the script, not typed')
# SND-17 point 2: the citation of the task sheet
his = [(i, l) for i, l in enumerate(mdn, 1) if re.search(r'his task sheet', l)]
test('SOUND.md: lines that say his task sheet', len(his), 0, 'ruling SND-17 point 2: in this file his is Brandon')
cite = 'PROPOSAL of Project Planner (Dec 2, 2026; `research/round7/lead/sound/CHECK-TASK.md`, point 7'
cite2 = cite.replace('`', '')
cl_ = [(i, l) for i, l in enumerate(mdn, 1) if cite in l or cite2 in l]
test('SOUND.md: lines that cite the task sheet as the ruling words it (PROPOSAL of Project Planner (Dec 2, 2026; research/round7/lead/sound/CHECK-TASK.md, point 7, with or without the words of the point): at least one', len(cl_) >= 1, True,
     '; '.join('line %d' % i for i, l in cl_))
ck = [(i, l) for i, l in enumerate(mdn, 1) if 'CHECK-TASK.md' in l and not (cite in l or cite2 in l)]
test('SOUND.md: lines that name CHECK-TASK.md in other words', len(ck), 0, '; '.join('line %d: %s' % (i, l[max(0, l.find('CHECK-TASK.md') - 70):l.find('CHECK-TASK.md') + 40]) for i, l in ck)[:300])
test('SOUND.md: the line that cites the task sheet says what the point says (a loop is at least 4 s long)', any(re.search(r'4 s', l) and re.search(r'loop', l) for i, l in cl_), True)
_task = '/home/user/workspace/dk_decisions/round7/lead/sound/CHECK-TASK.md'
for i, l in cl_:
    k = l.find(cite)
    if k < 0: k = l.find(cite2)
    mq = re.match(r': `([^`]+)`\)', l[k + len(cite if cite in l else cite2):])
    if mq and os.path.isfile(_task):
        tl = open(_task, encoding='utf-8').read().split('\n')
        hit = [n for n, x in enumerate(tl, 1) if mq.group(1) in x]
        test('SOUND.md line %d: the words it gives of point 7 stand in the task sheet of the lead (lines of that file that hold them: at least one)' % i, len(hit) >= 1, True,
             'the words: %s; lines of %s: %s; is that line under point 7: %s' % (mq.group(1), _task, ', '.join(map(str, hit)), '; '.join(str(any(re.match(r'^7\. ', tl[j]) for j in range(n - 1, max(-1, n - 12), -1) if re.match(r'^\d+\. ', tl[j])) and [tl[j][:2] for j in range(n - 1, -1, -1) if re.match(r'^\d+\. ', tl[j])][0] == '7.') for n in hit)))

r_ = subprocess.run(['git', '-C', plancopy.REPO, 'cat-file', '-e', plancopy.COMMIT + ':research/round7/lead/sound/CHECK-TASK.md'], capture_output=True)
rec('the path research/round7/lead/sound/CHECK-TASK.md is a file of commit %s (read only, git cat-file)' % plancopy.COMMIT, r_.returncode == 0, 'for the lead: if False, the sheet is in the repo only when the round is pushed')
# SND-17 point 3 and SND-18 point 4: the commit, once, in section 1
cm = [(i, next((k for k, t, a, b in sn if a <= i <= b), '')) for i, l in enumerate(mdn, 1) if plancopy.COMMIT in l]
test('SOUND.md: section 1 names commit %s' % plancopy.COMMIT, any(k == '1' for i, k in cm), True, 'lines that hold it: ' + '; '.join('line %d (section %s)' % x for x in cm)[:200])
old_tree = [(i, l) for i, l in enumerate(mdn, 1) if '/tmp/lead_cite' in l]
test('SOUND.md, BUDGET.txt, COUNTS.txt: lines that name the older copy /tmp/lead_cite', len(old_tree) + sum(1 for nme in ('BUDGET.txt', 'COUNTS.txt') for l in txt(folder, nme) if '/tmp/lead_cite' in l), 0)
# SND-18 point 1: section 2, the plan's own line
PLAN = open(os.path.join(plancopy.NEW, 'PLAN.md'), encoding='utf-8').read().split('\n')
s2 = [(n, l) for n, l in sections.sec_lines(mdn, sn, '2')]
oldq = 'The ElevenLabs credit budget as a number, after he has read the documented sound list, or none.'
test('SOUND.md: lines that still hold the sentence that is gone from PLAN.md', sum(1 for l in mdn if oldq in l), 0, oldq)
q1 = '`The ElevenLabs credit budget as a number.`'; q2 = '`The number is his to state after he has read it; until then no credit is spent, not even for a test.`'
ln2 = [(n, l) for n, l in s2 if q1 in l and q2 in l]
test('SOUND.md section 2: one line holds the first and the last sentence of the bullet, each in its own code marks', len(ln2), 1, '; '.join('line %d' % n for n, l in ln2))
bul = [(i, l) for i, l in enumerate(PLAN, 1) if l.startswith('- The ElevenLabs credit budget as a number. ') and l.rstrip().endswith('The number is his to state after he has read it; until then no credit is spent, not even for a test.')]
test('PLAN.md at the commit: bullets that begin with the first sentence and end with the last', len(bul), 1, '; '.join('line %d' % i for i, l in bul))
if bul:
    j = bul[0][0] - 1
    while j > 0 and (PLAN[j - 1].startswith('- ') or not PLAN[j - 1].strip()):
        j -= 1
    test('PLAN.md at the commit: the bullet stands under the line', PLAN[j - 1].strip()[:80], 'Needed before the build kit is written:', 'line %d of PLAN.md' % j)
for n, l in ln2:
    test('SOUND.md line %d: names the plan at the commit; the words Needed before the build kit is written in code marks; ends This file is that list and that proposal.' % n,
         '%s; %s; %s' % ('PLAN.md` at commit ' + plancopy.COMMIT in l, '`Needed before the build kit is written:`' in l, 'This file is that list and that proposal.' in l), 'True; True; True', l[:200])
# SND-18 point 2: 11.2 point 9
p9 = [(n, l) for n, l in sections.sec_lines(mdn, sn, '11.2') if 'LA8-dawnreach-terrace' in l]
test('SOUND.md 11.2: the line on LA8-dawnreach-terrace.md says 5 files of the plan at commit %s and names PLAN.md, README.md and game-plan/' % plancopy.COMMIT,
     any(re.search(r'\b5 files of the plan at commit ' + plancopy.COMMIT, l) and 'PLAN.md' in l and 'README.md' in l and 'game-plan/' in l for n, l in p9), True, '; '.join('line %d: %s' % (n, l[l.find('MEASURED'):][:200]) for n, l in p9))
# SND-19: the words it gives for rows of cues.tsv
def cell(i, c):
    return cui[i][c] if i in cui else ''
test('cues.tsv D149 sounds_like: the words of SND-19 point 2', cell('D149', 'sounds_like'), 'Many soft wordless voices, low and high, hold one note together that swells and stops suddenly, in a stone hall. No words, no chord, no instruments.')
test('cues.tsv A018 sounds_like: says Three pebbles; says A few pebbles', '%s; %s' % ('Three pebbles' in cell('A018', 'sounds_like'), 'A few pebbles' in cell('A018', 'sounds_like')), 'True; False', 'SND-19 point 3')
for i in ('B142', 'B409', 'B589'):
    test('cues.tsv %s check: holds 0.9 s, 0.05 and the words end of the tell' % i, bool(re.search(r'0\.9 s', cell(i, 'check')) and re.search(r'0\.05\b', cell(i, 'check')) and re.search(r'end of the tell', cell(i, 'check'))), True, 'SND-19 point 1; the check now: ' + cell(i, 'check')[-170:])
_, cb_ = rd(base, 'cues.tsv'); cbi = {c['id']: c for c in cb_}
test('cues.tsv B185 check: as in the base build (one scream, no clause)', cell('B185', 'check') == cbi.get('B185', {}).get('check'), True, 'SND-19 point 1')
test('cues.tsv R025 plays_when: names Skip', 'Skip' in cell('R025', 'plays_when'), True, 'SND-19 point 5')
# the list of SOUND.md agrees with cues.tsv on these rows (the lists check does all rows; these are named for the eye)
for i in ('D149', 'A018', 'R025'):
    row = [l for l in mdn if l.startswith('| %s |' % i)]
    test('SOUND.md: the row of %s holds the words of cues.tsv (sounds_like)' % i, bool(row) and cell(i, 'sounds_like') in row[0], True)

os.makedirs(outdir, exist_ok=True)
cl = lambda s: str(s).replace('\t', ' ').replace('\n', ' ').replace('\r', ' ')
with open(os.path.join(outdir, 'snd17_check.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('test\tfound\texpected\tverdict\tnote\n')
    for t in tests:
        fh.write('\t'.join(cl(x) for x in t) + '\n')
with open(os.path.join(outdir, 'snd17_moved.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('file\tplace\twhat\tbase_build\tthis_build\n')
    for m in moved:
        fh.write('\t'.join(cl(x) for x in m) + '\n')
c = collections.Counter(t[3] for t in tests)
print('tests: %d; agree %d; differ %d; for the record %d; rows of snd17_moved.tsv: %d (base build: %s)' % (len(tests), c['agree'], c['differ'], c['for the record'], len(moved), base))
for t in tests:
    if t[3] != 'agree':
        print(('%-14s| %s | found %s | expected %s | %s' % (t[3], t[0], t[1], t[2], t[4]))[:400])
