#!/usr/bin/env python3
"""check_numbers.py <folder> <outdir>: checker one, point 1. Every count and credit figure printed in
SOUND.md (sections 1, 3, 4.3, 5.1 to 5.3, 6 head, 7, 8 head, 9, 10, 11), BUDGET.txt and COUNTS.txt
against the checker's own arithmetic (calc.py) on cues.tsv, music.tsv, coverage.tsv, ORDER.tsv.
Writes numbers.tsv and numbers_tokens.tsv (every numeric token of those sections and how it was
handled, so that no number escapes). Checker's own script; nothing of the writer's is run."""
import sys, os, re, glob, collections, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import calc
from sections import load_md, sections, sec_lines

folder, outdir = sys.argv[1], sys.argv[2]
import plancopy
PLAN = plancopy.TREE
R = calc.compute(folder)
L = R['_L']
cues = {c['id']: c for c in L['cues']}
cov = L['cov']
order = L['order']
rows = []
covered = collections.defaultdict(list)   # (file, line) -> [(start, end)]
N = r'(-?\d+(?:,\d{3})*(?:\.\d+)?)'

def num(tok):
    t = str(tok).replace(',', '').replace('%', '').strip()
    try:
        return float(t)
    except ValueError:
        return None

WORDS = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10, 'first': 1}
def same(printed, mine):
    if str(printed).strip() in WORDS and num(mine) is not None:
        return WORDS[str(printed).strip()] == num(mine)
    a, b = num(printed), num(mine)
    if a is None or b is None:
        return str(printed).strip() == str(mine).strip()
    return abs(a - b) < 1e-6

def fmt(x):
    if x is None:
        return ''
    if isinstance(x, float):
        if abs(x - round(x)) < 1e-9:
            return str(int(round(x)))
        return ('%.4f' % x).rstrip('0').rstrip('.')
    return str(x)

def add(file, place, what, printed, mine, note='', verdict=None):
    if verdict is None:
        if mine is None:
            verdict = 'no source'
        else:
            verdict = 'agree' if same(printed, mine) else 'differ'
    rows.append(dict(file=file, place=place, what=what, printed=str(printed), mine=fmt(mine),
                     verdict=verdict, note=note))

# ---------------------------------------------------------------- own figures beyond calc.py
bt, bg, cum, mu = R['by_tier'], R['by_group'], R['cum'], R['music']
sfx = R['_sfx']; trk = R['_trk']
def cr(i):
    return calc.billed(cues[i]['length_s']) * calc.RATE * int(cues[i]['takes'])

# coverage answers
def cov_class(r):
    if r['cue_ids'].strip():
        return 'sound'
    n = r['note'].strip()
    if n.startswith('no sound file, a rule of play'):
        return 'rule'
    if n.startswith('left out'):
        return 'left out'
    return 'nothing'
cc = collections.Counter(cov_class(r) for r in cov)
ccg = collections.Counter((r['group'], cov_class(r)) for r in cov)
left_rows = [r for r in cov if cov_class(r) == 'left out']
left_events = [r for r in left_rows if r['kind'] == 'event']
# SECOND-CUT.tsv, if the build has it: every row against cues.tsv, and the totals that 9.5 and BUDGET.txt part 3c print
_scp = os.path.join(folder, 'SECOND-CUT.tsv')
SC_T = None
if os.path.isfile(_scp):
    import csv as _csv
    _sc = list(_csv.DictReader(open(_scp, encoding='utf-8'), delimiter='\t'))
    _bad = []
    for r_ in _sc:
        c_ = cues.get(r_['id'])
        if not c_:
            _bad.append(r_['id'] + ' not in cues.tsv'); continue
        if r_['tier'] != c_['tier'] or int(r_['takes']) != int(c_['takes']) or int(r_['credits']) != cr(r_['id']):
            _bad.append('%s tier %s/%s takes %s/%s credits %s/%s' % (r_['id'], r_['tier'], c_['tier'], r_['takes'], c_['takes'], r_['credits'], cr(r_['id'])))
    add('SECOND-CUT.tsv', '', 'rows whose tier, takes or credits differ from cues.tsv (or are no row of it)', len(_bad), 0, '; '.join(_bad[:8]))
    add('SECOND-CUT.tsv', '', 'IDs that stand twice', len(_sc) - len(set(r_['id'] for r_ in _sc)), 0)
    add('SECOND-CUT.tsv', '', 'rows outside group B', len([r_ for r_ in _sc if not r_['id'].startswith('B')]), 0, 'the cut is of giants and Dread forms, which are group B')
    _ok = [r_ for r_ in _sc if r_['id'] in cues]
    SC_T = {'cues': len(_sc), 'takes': sum(int(cues[r_['id']]['takes']) for r_ in _ok), 'credits': sum(cr(r_['id']) for r_ in _ok), 'must': sum(cr(r_['id']) for r_ in _ok if cues[r_['id']]['tier'] == 'must')}
SCN = 'summed by this script over the rows of SECOND-CUT.tsv with the takes and lengths of cues.tsv; which sounds belong in the cut is the writer\'s choice and is not marked in the four lists'

# group B: the items of the Sounds needed lines.
# the plan side, read by this script on the plan copy: every item of every Sounds needed line (file, line, name)
plan_list = []; plan_cards = 0
for f in sorted(glob.glob(os.path.join(PLAN, 'game-plan/boss-cards/*.md'))):
    for n, ln in enumerate(open(f, encoding='utf-8'), 1):
        if ln.startswith('- Sounds needed'):
            body = ln.split(':', 1)[1].strip().rstrip('.')
            plan_cards += 1
            for part in re.split(r'[,;]', body):
                if part.strip():
                    mm = re.findall(r'`([^`]+)`', part)
                    plan_list.append((os.path.basename(f), n, mm[-1] if mm else part.strip()))
plan_items = len(plan_list)
# the list side: each plan item is looked up in coverage.tsv: first as a row of its own
# (an event row whose plan_ref names the file and the line and whose thing ends with the item name),
# then as a member row of a family sound (thing begins with the item name), each row used once
own_idx = {}
mem_idx = collections.defaultdict(list)
for r in cov:
    if r['group'] != 'B':
        continue
    m1 = re.match(r'^boss-cards/(\S+) line (\d+), card .*Sounds needed', r['plan_ref'])
    if r['kind'] == 'event' and m1 and ': ' in r['thing']:
        own_idx.setdefault((m1.group(1), int(m1.group(2)), r['thing'].rsplit(': ', 1)[1].strip()), []).append(r)
    elif r['kind'] == 'member':
        mem_idx[re.sub(r' \([^()]*\)$', '', r['thing']).strip()].append(r)
b_own = []; b_sh = []; b_unmatched = []
for (f, n, name) in plan_list:
    if own_idx.get((f, n, name)):
        b_own.append(own_idx[(f, n, name)].pop(0))
    elif mem_idx.get(name):
        b_sh.append(mem_idx[name].pop(0))
    else:
        b_unmatched.append((f, n, name))
own_left = sum(len(v) for v in own_idx.values())
b_items = b_own + b_sh
b_sh_flinch = sum(1 for r in b_sh if 'Sounds needed' not in r['plan_ref'])
b_ids = set(i.strip() for r in b_items for i in r['cue_ids'].split(';') if i.strip())
b_ids_ok = [i for i in b_ids if i in cues]
B = dict(items=len(b_items), own=len(b_own), shared=len(b_sh),
         none=sum(1 for r in b_items if not r['cue_ids'].strip()) + len(b_unmatched),
         cues=len(b_ids), takes=sum(int(cues[i]['takes']) for i in b_ids_ok),
         credits=sum(cr(i) for i in b_ids_ok),
         own_takes=sum(int(cues[i.strip()]['takes']) for r in b_items for i in r['cue_ids'].split(';') if i.strip() in cues),
         own_credits=sum(cr(i.strip()) for r in b_items for i in r['cue_ids'].split(';') if i.strip() in cues))
NOTE_B = ('MEASURED by this script on the plan copy: the Sounds needed lines of the %d cards name %d items '
          '(split at commas and semicolons); each looked up in coverage.tsv: %d have a row of their own, %d are members of a family sound '
          '(%d of them tied to a row that is no Sounds needed line), %d were not found; %d item rows of coverage.tsv match no item of the plan'
          % (plan_cards, plan_items, len(b_own), len(b_sh), b_sh_flinch, len(b_unmatched), own_left))
add('coverage.tsv', 'group B', 'items of the Sounds needed lines of the plan that have no row in coverage.tsv', len(b_unmatched), 0,
    '; '.join('%s line %d %s' % u for u in b_unmatched)[:300])
add('coverage.tsv', 'group B', 'item rows of coverage.tsv (card, line, item) that are no item of the plan', own_left, 0,
    '; '.join('%s line %d %s' % k for k, v in own_idx.items() if v)[:300])

# ORDER.tsv stages
stages = collections.OrderedDict()
for o in order:
    s = stages.setdefault(o['stage'], dict(calls=0, credits=0, last=0))
    s['calls'] += 1; s['credits'] += int(o['credits']); s['last'] = int(o['running_total'])
# the stages as this checker makes them from cues.tsv. A first batch, if ORDER.tsv has one, is taken
# from ORDER.tsv (which sounds), priced from cues.tsv, and set before all else.
my_stage = collections.OrderedDict()
maxtake = R['max_takes']
run = 0
batch_name = next((st for st in stages if st.startswith('first batch')), None)
batch_keys = set((o['id'], int(o['take'])) for o in order if o['stage'] == batch_name) if batch_name else set()
long_names = any('of the frequent sounds' in st for st in stages)
if batch_name:
    xs = [x for x in R['_takes'] if (x['id'], x['take']) in batch_keys]
    c = sum(x['credits'] for x in xs); run += c
    my_stage[batch_name] = dict(calls=len(xs), credits=c, last=run)
for take in range(1, maxtake + 1):
    for t in calc.TIERS:
        # ruling SND-17 point 1: every take of a set is a first take and stands in the stage of the first takes of its tier
        xs = [x for x in R['_takes'] if (1 if calc.is_set(x['id']) else x['take']) == take and x['buy'] == t and (x['id'], x['take']) not in batch_keys]
        if not xs:
            continue
        nm = ('first take, %s' % t) if take == 1 else (('take %d of the frequent sounds, %s' if long_names else 'take %d, %s') % (take, t))
        c = sum(x['credits'] for x in xs); run += c
        my_stage[nm] = dict(calls=len(xs), credits=c, last=run)

# ---------------------------------------------------------------- SOUND.md prose claims
MD = 'SOUND.md'
lines = load_md(folder); secs = sections(lines)
def sec_text(key):
    return sec_lines(lines, secs, key)

def claim(key, what, regex, mines, note='', flags=0, optional=False):
    """search regex in the lines of section key; each capture group is one printed number"""
    sl = sec_text(key)
    for n, ln in sl:
        m = re.search(regex, ln, flags)
        if m:
            for gi, mine in enumerate(mines, start=1):
                tok = m.group(gi)
                covered[(MD, n)].append((m.start(gi), m.end(gi)))
                w = what if len(mines) == 1 else '%s [%d]' % (what, gi)
                if isinstance(mine, tuple):       # (value, note) or (None, note)
                    add(MD, 'section %s, line %d' % (key, n), w, tok, mine[0], mine[1] or note)
                elif mine == 'SKIP':
                    pass
                else:
                    add(MD, 'section %s, line %d' % (key, n), w, tok, mine, note)
            return m
    if optional:
        return None
    add(MD, 'section %s' % key, what, '(the sentence was not found in this build)', None,
        'pattern: ' + regex[:120], verdict='not found')
    return None

def claim_alt(key, what, alts):
    """a sentence that a later ruling reworded: the first wording found is checked; none found is a row not found"""
    for regex, mines in alts:
        if claim(key, what, regex, mines, optional=True):
            return True
    add(MD, 'section %s' % key, what, '(the sentence was not found in this build)', None,
        'patterns: ' + ' || '.join(a[0][:70] for a in alts), verdict='not found')
    return False

NS = lambda note: (None, note)   # no source in the lists
PAGE = NS('not a count of the lists: a fact STATED from a page; checked against the page in pages.tsv')
PLANF = NS('not a count of the lists: a fact of the plan; checked against the plan copy in plan_words.tsv where it stands in code marks')
RULE = lambda v: (v, 'the rule of the budget as CHECK-TASK.md gives it')
PROP = NS('not a count of the lists: a value of a rule that the file proposes')

all3 = cum['all three tiers']; ms = cum['must and should']; m1 = cum['must']

# section 1
claim('1', 'the Nov 27 list: cues', r'Nov 27, 2026, ' + N + r' cues', [NS('the size of the older list; not in the four lists (the old list is /tmp/dk_integrate/research/round2/sound_asset_list.md)')])
_h = R['takes_hist']
_over = sorted(k for k in _h if k > 5)
_m1 = claim('1', 'takes of a cue heard very often; of the two rows that are sets of surfaces, in words', r'has up to (five) different takes so that it does not sound repeated \(two rows that are sets of surfaces under one name have (six) and (seven)',
      [(5, 'the most takes of the rows that are not over five; takes over five in cues.tsv: %s' % _over),
       (_over[0] if _over else None, 'the smaller number of takes over five'),
       (_over[-1] if _over else None, 'the larger; rows over five takes: %d (the sentence says two)' % sum(v for k, v in _h.items() if k > 5))], optional=True)
if not _m1:
    claim('1', 'the most takes of a cue, in words', r'has up to (five) different takes', [(R['max_takes'], 'in words; the most takes of any row of cues.tsv')])
# section 3
claim('3', 'sounds, takes, music tracks', N + r' sounds in ' + N + r' takes, and ' + N + r' music tracks', [R['sfx_cues'], R['sfx_takes'], R['tracks']])
_m3 = claim('3', 'things of the map: all; with a sound; rule of play; left out; no answer', N + r' things; ' + N + r' use a sound, ' + N + r' are answered by a rule of play with no sound file, ' + N + r' are left out on purpose and ' + N + r' have no answer',
      [len(cov), cc['sound'], cc['rule'], cc['left out'], cc['nothing']], optional=True)
if not _m3:
  claim('3', 'things of the map; things with no sound', N + r' things, ' + N + r' with no sound',
      [len(cov), (cc['nothing'], 'mine is the things with no answer at all; %d things have no sound file (%d answered by a rule of play, %d left out on purpose), so "tied to the sounds it uses ... 0 with no sound" reads wider than the lists hold' % (cc['rule'] + cc['left out'], cc['rule'], cc['left out']))])
claim('3', 'must sounds', r'`must` \(' + N + r' sounds\)', [bt['must']['cues']])
claim('3', 'line 1: all, must and should, must', r'second tries: ' + N + r' credits for everything; ' + N + r' for `must` and `should`; ' + N + r' for `must` alone', [all3['rounded'], ms['rounded'], m1['rounded']])
claim('3', 'reserve, in words', r'a reserve of (a quarter)', [('a quarter', 'the rule of the budget')])
claim_alt('3', 'music supplied', [(r'supply it, at ' + N + r' credits', [(0, 'by definition')]),
    (r'Line 2, music: decided by you on Dec 2, 2026: supplied, ' + N + r' credits', [(0, 'by definition: nothing is generated')])])
claim_alt('3', 'music generated: one take, two takes', [(r'generated instead: ' + N + r' credits for one take of every track, ' + N + r' for two', [R['music_one_take'], R['music_two_takes']]),
    (r'the line you did not choose: ' + N + r' credits for one take of every track, ' + N + r' for two', [R['music_one_take'], R['music_two_takes']])])
claim('3', 'group B: sounds, credits', r'largest part, ' + N + r' sounds and ' + N + r' credits before the reserve', [bg['B']['cues'], bg['B']['credits']])
claim('3', 'boss and giant cards; sounds they name', r'their ' + N + r' cards name ' + N + r' sounds', [(plan_cards, 'counted on the plan copy'), (plan_items, NOTE_B)])
claim('3', 'group B if all were their own; under the rule', r'If all ' + N + r' were their own, those items would cost ' + N + r' credits in place of ' + N,
      [(plan_items, NOTE_B), (B['own_credits'], 'from coverage.tsv and cues.tsv: each of the %d item rows priced with the takes and length of the sound it uses' % B['items']), (B['credits'], 'the %d different sounds the %d item rows use' % (B['cues'], B['items']))])
claim('3', 'the published rate', r'published rate of ' + N + r' credits for a second', [RULE(calc.RATE)])
claim('3', 'calls measured before the next, in words', r'The first (two) paid calls are measured and the arithmetic is run again before the (third)', [NS('a rule the file proposes; BUDGET.txt part 10 says the first call and the second: see the row of BUDGET.txt'), 'SKIP'])
claim_alt('3', 'things that are his to say, in words', [(r'(three) things are yours to say', [(3, 'the three named in the same sentence')]),
    (r'(two) things are yours to say: the number \(or none\), first for the test; and whose ElevenLabs account makes the sound, on which plan\.', [(2, 'the two named in the same sentence: the number; whose account and on which plan')])])
claim('3', 'listening stops, in words', r'You listen at (three) stops', [(len([1 for n, ln in sec_text('10.4') if re.match(r'^\d+\. ', ln)]), 'the numbered stops of section 10.4')], optional=True)
# section 4.3
claim('4.3', 'sounds, files', r'this list holds ' + N + r' sounds, ' + N + r' files', [R['sfx_cues'], R['sfx_takes']])
claim('4.3', 'sounds without groups B and D', r'giants and lords it is ' + N + r' sounds', [R['not_BD_cues']])
claim('4.3', 'Brotato effect files', r'Brotato, holds ' + N + r' effect files', [PAGE])
claim('4.3', 'advice: files of an indie game', r'at ' + N + r' to ' + N + r' files', [PAGE, PAGE])
claim('4.3', 'cards; sounds they name; lords; attack cards', r'the plan has ' + N + r' boss and giant cards that name ' + N + r' sounds between them, and ' + N + r' lords with ' + N + r' attack cards',
      [(plan_cards, 'counted on the plan copy'), (plan_items, NOTE_B), NS('a count of the plan (ENEMIES-lords.md), not of the lists'), NS('a count of the lord reader, not of the lists')])
claim('4.3', 'groups B and D; all sounds', r'Groups B and D are ' + N + r' of the ' + N + r' sounds', [R['BD_cues'], R['sfx_cues']])
claim('4.3', 'must sounds', r'`must` alone is ' + N + r' sounds', [bt['must']['cues']])
# section 5.1
claim('5.1', 'longest and shortest generated sound; description limit', r'at most ' + N + r' seconds long and, by the API page, at least ' + N + r' seconds; a description is at most ' + N + r' characters', [PAGE, PAGE, PAGE])
claim('5.1', 'longest description; longest sound effect', r'longest description in the list is ' + N + r' characters and the longest sound effect is ' + N + r' seconds', [R['longest_desc'], num(R['longest_sfx_s'])])
claim('5.1', 'the half second', r'shorter than ' + N + r' seconds is generated at ' + N + r' seconds', [RULE(0.5), RULE(0.5)])
claim('5.1', 'model removed on', r'removed on March ' + N + r', ' + N, [PAGE, PAGE])
# section 5.2
claim('5.2', 'takes rule: most takes; a second: most; rare', r'has up to ' + N + r' takes; the fourth and fifth are bought in tier `should`\..*?A sound heard about once a second has up to ' + N + r'\. A rare sound has ' + N,
      [(None, 'a value of a rule the file proposes; cues.tsv: the most takes of any row is %d (rows with 6 and 7 are explained in the last line of 5.2)' % R['max_takes']), PROP, PROP])
h = R['takes_hist']
m = None
for _n52, _ln52 in sec_text('5.2'):
    _mm = re.search(N + r' sounds have 1 take(?:(?:, | and )' + N + r' ha(?:ve|s) ' + N + r')+', _ln52)
    if _mm:
        m = _mm
        pairs = [(1, _mm.group(1), _mm.start(1), _mm.end(1))]
        off = _mm.end(1)
        for _p in re.finditer(N + r' ha(?:ve|s) ' + N, _ln52[off:_mm.end()]):
            pairs.append((int(_p.group(2)), _p.group(1), off + _p.start(1), off + _p.end(1)))
            covered[(MD, _n52)].append((off + _p.start(2), off + _p.end(2)))
        covered[(MD, _n52)].append((_mm.end(1) + len(' sounds have '), _mm.end(1) + len(' sounds have 1')))
        said = 0
        for tk, tok, a, b in pairs:
            covered[(MD, _n52)].append((a, b))
            add(MD, 'section 5.2, line %d' % _n52, 'sounds with %d take%s' % (tk, '' if tk == 1 else 's'), tok, h.get(tk, 0))
            said += int(tok.replace(',', ''))
        named = [p_[0] for p_ in pairs]
        other = {k: v for k, v in h.items() if k not in named}
        add(MD, 'section 5.2, line %d' % _n52, 'the sentence of takes: do its counts add up to all sounds', said, R['sfx_cues'],
            ('the sentence leaves out the rows with other numbers of takes: %s (takes: rows)' % other) if other else 'every number of takes that cues.tsv holds is named')
        break
# the later form: MEASURED among the N sound effects (the N music tracks ...): N with 1 take; N with 2 takes; ...
_found2 = False
for _n, _ln in sec_text('5.2'):
    _m2 = re.search(r'MEASURED among the (' + N[1:-1] + r') sound effects \(the (' + N[1:-1] + r') (music tracks|rows of the music list, (' + N[1:-1] + r') tracks and (' + N[1:-1] + r') stingers)[^)]*\): ((?:\d[\d,]* with \d+ takes?(?:; )?)+)', _ln)
    if _m2:
        _found2 = True
        covered[(MD, _n)].append((_m2.start(1), _m2.end(6)))
        add(MD, 'section 5.2, line %d' % _n, 'the takes sentence: sound effects', _m2.group(1), R['sfx_cues'])
        if _m2.group(3) == 'music tracks':
            add(MD, 'section 5.2, line %d' % _n, 'the takes sentence: music tracks', _m2.group(2), R['tracks'])
        else:
            add(MD, 'section 5.2, line %d' % _n, 'the takes sentence: rows of the music list', _m2.group(2), R['music_rows'])
            add(MD, 'section 5.2, line %d' % _n, 'the takes sentence: tracks', _m2.group(4), R['tracks'])
            add(MD, 'section 5.2, line %d' % _n, 'the takes sentence: stingers', _m2.group(5), R['stingers']['all']['rows'])
        _said = 0; _named = []
        for _c, _t in re.findall(r'(\d[\d,]*) with (\d+) takes?', _m2.group(6)):
            add(MD, 'section 5.2, line %d' % _n, 'sounds with %s take%s' % (_t, '' if _t == '1' else 's'), _c, h.get(int(_t), 0))
            _said += int(_c.replace(',', '')); _named.append(int(_t))
        _other = {k: v for k, v in h.items() if k not in _named}
        add(MD, 'section 5.2, line %d' % _n, 'the sentence of takes: do its counts add up to all sounds', _said, R['sfx_cues'],
            ('the sentence leaves out the rows with other numbers of takes: %s (takes: rows)' % _other) if _other else 'every number of takes that cues.tsv holds is named')
        break
if m is None and not _found2:
    add(MD, 'section 5.2', 'sounds by number of takes', '(the sentence was not found in this build)', None, 'pattern: N sounds have 1 take, N have 2 ...', verdict='not found')
claim('5.2', 'advice: takes of a frequent sound', r'published advice is ' + N + r' to ' + N + r' takes', [PAGE, PAGE])
claim('5.2', 'Brotato takes', r'Brotato ships ' + N + r' to ' + N, [PAGE, PAGE])
claim('5.2', 'a study that compares', r'compares ' + N + r' takes with ' + N, [PROP, PROP])
claim('5.2', 'random rate', r'between ' + N + r' and ' + N, [PAGE, PAGE])
claim('5.2', 'loudness range', r'about ' + N + r' dB of loudness', [PROP])
claim('5.2', 'rows with more takes', r'A row with more than ' + N + r' takes', [(5, 'rows over 5 takes in cues.tsv: %d' % sum(v for k, v in h.items() if k > 5))])
# section 5.3
claim('5.3', 'card sounds: all, cards, own, shared, none', r'of the ' + N + r' sounds the ' + N + r' cards name, ' + N + r' have a sound of their own and ' + N + r' share a family sound; ' + N + r' have none',
      [(plan_items, NOTE_B), (plan_cards, 'counted on the plan copy'), (B['own'], 'coverage.tsv: event rows tied to one card\'s Sounds needed line'),
       (B['shared'], NOTE_B), B['none']])
claim('5.3', 'lords', r'each of the ' + N + r' lords', [NS('a count of the plan, not of the lists')])
claim('5.3', 'elite step lower: rate', r'playback rate of ' + N, [PROP])
claim('5.3', 'elite and giant cards of the behaviours file', N + r' of the ' + N + r' elite and giant cards of the behaviours file do this and ' + N + r' add',
      [NS('a count on ENEMIES-behaviours.md and the enemy sheet, not of the four lists'), NS('the same'), NS('the same')])
claim('5.3', 'bell lands', r'bells of lands ' + N + r' and ' + N, ['SKIP', 'SKIP'])
# section 6 head
claim('6', 'sounds, takes, loops, one-shots', r'MEASURED: ' + N + r' sounds, ' + N + r' takes; ' + N + r' loops and ' + N + r' one-shots', [R['sfx_cues'], R['sfx_takes'], R['loops'], R['oneshots']])
# section 7 prose
def tl(i):
    return num(cues[i]['length_s']) if i in cues else None
land = [i for i in ('S001', 'S002', 'S003', 'S004', 'S005', 'S006', 'S007', 'S008')]
def one(vals):
    s = set(vals)
    return vals[0] if len(s) == 1 else 'not one value: %s' % sorted(s)
claim('7', 'length of land tracks and lord track; boss track and home track', N + r' seconds for each land track and the lord track, ' + N + r' for the boss track and the home track',
      [(one([tl(i) for i in land + ['S020']]), 'cues.tsv: S001 to S008 and S020'), (one([tl(i) for i in ('S018', 'S027')]), 'cues.tsv: S018 and S027')])
claim('7', 'must tracks, seconds; should adds; could adds', N + r' tracks and ' + N + r' seconds\. `should` adds ' + N + r' tracks, `could` ' + N,
      [mu['must']['tracks'], num(mu['must']['seconds']), mu['should']['tracks'], mu['could']['tracks']])
claim('7', 'eight land tracks, in words', r'`must` is the (eight) land tracks', [(sum(1 for i in land if i in cues and cues[i]['tier'] == 'must'), 'cues.tsv: S001 to S008 in tier must')])
claim('7', 'ending and credits length', r'ending \(' + N + r' seconds\) and the credits \(' + N + r' seconds\)', [(tl('S032'), 'cues.tsv S032'), (tl('S033'), 'cues.tsv S033')])
claim('7', 'a level runs up to', r'a level runs up to (15:00)', [PLANF])
claim('7', 'above the longest Survivor.io track', N + r' seconds is above the longest Survivor\.io track measured \(' + N + r' seconds\)', [(one([tl(i) for i in land]), 'cues.tsv: the land tracks'), PAGE])
claim('7', 'a lord fight runs', r'a lord fight runs ' + N + r' to ' + N + r' seconds', [PLANF, PLANF])
claim('7', 'lines of the lord file', r'lines ' + N + r' to ' + N, [PLANF, PLANF])
# ruling SND-28 point 1 (Dec 2, 2026, 2:59 PM MT) took this sentence out of section 7: read where it stands, not asked for where it is gone
claim('7', 'Brotato tracks, in words', r'shipped on (six) stock tracks and then paid for (five)', [PAGE, PAGE], optional=True)
claim_alt('7', 'supplied music', [(r'supplies the music at ' + N + r' credits', [(0, 'by definition')]),
    (r'Decided by him on Dec 2, 2026: supplied, ' + N + r' credits', [(0, 'by definition: nothing is generated')])])
claim('7', 'preview film muted seconds', r'muted audio up to ' + N + r' seconds', [PAGE])
# section 8 head
claim('8', 'things; events; members', N + r' things \(' + N + r' events and ' + N + r' named members',
      [len(cov), R['coverage_kinds'].get('event', 0), R['coverage_kinds'].get('member', 0)])
_m8 = claim('8', 'with a sound; rule of play; left out; no answer', N + r' use a sound, ' + N + r' are answered by a rule of play with no sound file, ' + N + r' are left out on purpose and ' + N + r' have no answer',
      [cc['sound'], cc['rule'], cc['left out'], cc['nothing']], optional=True)
if not _m8:
  claim('8', 'with no sound; left out', r'; ' + N + r' with no sound; ' + N + r' left out on purpose',
      [(cc['nothing'], 'mine is the things with no answer; %d rows have no sound file: %d by a rule of play, which the sentence does not name, and %d left out' % (cc['rule'] + cc['left out'], cc['rule'], cc['left out'])), cc['left out']])
# section 9.2 prose
claim('9.2', 'sounds, takes, seconds generated, seconds counted', N + r' sounds and ' + N + r' takes; ' + N + r' seconds of sound are generated, counted as ' + N + r' seconds',
      [R['sfx_cues'], R['sfx_takes'], num(R['gen_seconds']), R['billed_seconds']])
claim('9.2', 'one take of every sound; further takes; together', r'One take of every sound is ' + N + r' credits; the (?:second and third|further) takes of the sounds heard most often(?: \([^)]*\))? are ' + N + r' more; together ' + N + r' credits',
      [R['first_takes_credits'], (R['more_takes_credits'], 'all takes after the first; takes 2 and 3 alone are %d and takes 4 and later %d' % (R['takes_2_3_credits'], R['takes_4plus_credits'])), bt['all']['credits_bought']])
claim('9.2', 'rate', r'times ' + N + r' credits', [RULE(calc.RATE)])
claim('9.2', 'cards and items', r'The ' + N + r' boss and giant cards name ' + N + r' items', [(plan_cards, 'counted on the plan copy'), (plan_items, NOTE_B)])
# section 9.3
claim('9.3', 'reserve share', N + r' of every ' + N + r' credits', [RULE(25), RULE(100)])
claim('9.3', 'mounts, in words', r'the (nine) mounts', [NS('a count of the plan, not of the lists')])
# section 9.4 prose
claim('9.4', 'music rate', r'at ' + N + r' credits a minute', [RULE(calc.MUSIC_PER_MIN)])
claim('9.4', 'supplied', r'Supplied by Brandon \((?:the recommendation|decided by him on Dec 2, 2026)\): ' + N + r' credits', [(0, 'by definition')])
claim('9.4', 'one take; two takes', r'one take of every track: ' + N + r' credits\. Two takes of every track: ' + N + r' credits', [R['music_one_take'], R['music_two_takes']])
claim('9.4', 'minutes in one take and in two', r'The tracks are ' + N + r' minutes in one take and ' + N + r' in two', [R['music_minutes'], R['music_minutes'] * 2])
claim('9.4', 'music minutes a month by plan', r'Starter allows ' + N + r' minutes a month, Creator ' + N + r', Pro ' + N, [PAGE, PAGE, PAGE])
claim('9.4', 'Indie Game line', r'under ' + N + r' dollars since release, from a publisher under ' + N + r' dollars', [PAGE, PAGE])
# section 9.5 prose
claim('9.5', 'the first thing to drop: sounds, takes, credits', r'MEASURED \(computed by `budget\.py`\): ' + N + r' sounds, ' + N + r' takes, ' + N + r' credits',
      [(SC_T['cues'], SCN), (SC_T['takes'], SCN), (SC_T['credits'], SCN)] if SC_T else [NS('which sounds belong to a giant outside its giant-only move, and to a Dread form beyond the first, is not marked in the four lists'), NS('the same'), NS('the same')])
claim('9.5', 'rounding step', r'next ' + N + r' credits', [RULE(calc.ROUND_TO)])
_h95 = r'one number: ' + N + r' credits for the sound effects of all three tiers, with the reserve\. The same for `must` alone is ' + N + r', and for `must` and `should` ' + N + r'\. '
_e95 = (all3['everything_rounded'], 'effects, reserve and one take of every track, then rounded up to the next 500')
claim_alt('9.5', 'one number: all, must, must and should, with music', [
    (_h95 + r'If the music is generated too, the number is ' + N, [all3['rounded'], m1['rounded'], ms['rounded'], _e95]),
    (_h95 + r'The music is supplied and adds ' + N + r' \(decided by him on Dec 2, 2026\)\. For the record, had it been generated too, the number would have been ' + N,
     [all3['rounded'], m1['rounded'], ms['rounded'], (0, 'by definition: nothing is generated'), _e95])])
# section 9.7, 10
claim('9.7', 'the reported rate', r'(40) as published, about (10) as reported', [RULE(40), PAGE])
claim('9.7', 'calls measured, in words', r'the first (two) paid calls are measured', [NS('a rule the file proposes; BUDGET.txt part 10 says the first call: see the row of BUDGET.txt')])
claim('10.1', 'calls measured, in words', r'The first (two) calls are measured', [NS('a rule the file proposes; BUDGET.txt part 10 says the first call: see the row of BUDGET.txt')])
claim('10.1', 'the rise after an ad / test call length', r'one `must` sound of (one) second', [PROP])
claim('10.4', 'listening stops, in words', r'PROPOSAL, (three) listening stops', [(len([1 for n, ln in sec_text('10.4') if re.match(r'^\d+\. ', ln)]), 'the numbered stops under the sentence')])
# section 11
tab11 = [ln for n, ln in sec_text('11.1') if ln.startswith('|') and not ln.startswith('|---') and not ln.startswith('| What')]
_m11 = claim('11.1', 'left out: all; events of the table; members under them', N + r' things are left out, the ' + N + r' events of this table and the ' + N + r' named members',
      [len(left_rows), len(left_events), len(left_rows) - len(left_events)], optional=True)
if _m11:
    add(MD, 'section 11.1, the table of what was left out', 'rows of the table against the events left out in coverage.tsv', len(tab11), len(left_events), 'the lead line says the table holds the events and the members stand under them')
else:
  add(MD, 'section 11.1, the table of what was left out', 'rows of the table against the rows left out in coverage.tsv', len(tab11), len(left_rows),
    'section 8 says %d are left out and listed in section 11; coverage.tsv has %d rows left out (%d events, %d members); the table shows %d rows' % (cc['left out'], len(left_rows), len(left_events), len(left_rows) - len(left_events), len(tab11)))
gaps = [ln for n, ln in sec_text('11.2') if re.match(r'^\d+\. ', ln)]
claim('11.3', 'the gaps of 11.2, in words', r'The (\w+) gaps of 11\.2', [(len(gaps), 'the numbered gaps of section 11.2')], optional=True)
horn_ids = sorted(set(i.strip() for r in cov if r['thing'].startswith('boss warning: the land war horn') for i in r['cue_ids'].split(';') if i.strip()))
horns = [cues[i] for i in horn_ids if i in cues]
claim('11.2', 'horns: how many, tier, takes', r'the list: (eight) of one recipe, all `(must)`, (one) take each',
      [(len(horns), 'the sounds that coverage.tsv gives to the row boss warning: the land war horn: ' + '; '.join(c['id'] for c in horns)[:120]),
       (one([c['tier'] for c in horns]) if horns else None, 'their tier in cues.tsv'), (one([int(c['takes']) for c in horns]) if horns else None, 'their takes in cues.tsv')])
claim('11.2', 'regular enemies of lands 7 and 8', r'The ' + N + r' regular enemies of lands 7 and 8', [PLANF])
claim('11.2', 'card items that are horns, in words', r'and (four) card items are horns', [NS('a count on the cards, not of the four lists')])
claim('11.1', 'entries with a silent strike', r'entry ' + N + r'\) and the Gloam Hound \(entry ' + N, [PLANF, PLANF])
claim('11.1', 'lines of the rosters file', r'lines ' + N + r' and ' + N, [PLANF, PLANF])


# further sentences
claim('5.2', 'the takes sentence: the take numbers themselves', r'sounds have (1) take, \d+ have (2), \d+ have (3), \d+ have (5)', [(1, 'the label of the count'), (2, 'the label of the count'), (3, 'the label of the count'), (5, 'the label of the count')], optional=True)
claim('5.3', 'a game name', r'(20) Minutes Till Dawn', ['SKIP'])
claim('11.1', 'the false copy: seconds', r'`GlamourAppear` ' + N + r' s \| the false copy', [PLANF])
claim('11.1', 'the false copy: seconds, land row', r'threads in \(' + N + r' s\)', [PLANF])
claim('11.1', 'the false copy: seconds, land row, plan words', r'line 592 \(`GlamourAppear` ' + N + r' s\)', [PLANF])

# sentences of later builds
OLD = NS('a figure of the older list, STATED from a file of the plan; checked against the plan copy in plan_words.tsv')
bstage = my_stage.get(batch_name) if batch_name else None
over5 = [c for c in R['_sfx'] if int(c['takes']) > 5]
for key in ('3', '9.5'):
    claim(key, 'the list of Nov 27: cue IDs, paid, seconds, free', r'that list had ' + N + r' cue IDs, of which ' + N + r' were paid candidates to be generated \(' + N + r' seconds\) and ' + N + r' were', [OLD, OLD, OLD, OLD])
    claim(key, 'the list of Nov 27: totals', r'reserve of one fifth were ' + N + r' credits at the set-length rate and ' + N + r' at ' + N + r' a call', [OLD, OLD, OLD])
    claim(key, 'this list generates every sound', r'This list generates every sound, ' + N + r' of them', [R['sfx_cues']])
claim('3', 'the first batch: calls, credits', r'first minute of play in land 1: ' + N + r' calls, ' + N + r' credits',
      [(bstage['calls'] if bstage else None, 'the lines of ORDER.tsv marked first batch, priced from cues.tsv'), (bstage['credits'] if bstage else None, 'the same')])
claim('10.4', 'the first batch: calls, credits', r'as the first batch\): ' + N + r' calls, ' + N + r' credits',
      [(bstage['calls'] if bstage else None, 'the lines of ORDER.tsv marked first batch, priced from cues.tsv'), (bstage['credits'] if bstage else None, 'the same')])
claim('3', 'boss and giant cards read whole', r'against the ' + N + r' boss and giant cards read whole', [(plan_cards, 'counted on the plan copy')], optional=True)
# ---- sentences of the later builds
_fbl = [o for o in order if o['stage'].startswith('first batch')]
_fbc = sum(int(o['credits']) for o in _fbl)
for _k in ('3', '9.5'):
    claim(_k, 'a first number for the first batch: number; calls; credits', r'to take or leave\): ' + N + r' credits pays for the ' + N + r' calls of the first minute of play \(' + N + r' credits',
          [(-(-_fbc // 500) * 500, 'the credits of the first batch rounded up to the next 500'), len(_fbl), _fbc], optional=True)
# ---- the build of the ruling SND-25 (words only): the test first; the music supplied; which tracks; music under Pause
_fb500 = (-(-_fbc // 500) * 500, 'the credits of the first batch (%d) rounded up to the next 500; the same number as the sentence beside it in section 3' % _fbc)
for _k in ('2', '3', '10.1', '11.3'):
    claim(_k, 'the first number proposed for the test', r'the first number proposed for it is ' + N + r' credits', [_fb500], optional=True)
_Z25 = (0, 'by definition: nothing is generated')
for _k in ('2', '9.4', '11.3'):
    claim(_k, 'music supplied, decided', r'decided by him on Dec 2, 2026: supplied, ' + N + r' credits', [_Z25], optional=True)
claim('3', 'stingers beside the supplied tracks', r'The ' + N + r' stingers come with your tracks', [R['stingers']['all']['rows']], optional=True)
_must_tr = [m_['id'] for m_ in L['music'] if m_.get('kind', 'track') != 'stinger' and cues[m_['id']]['tier'] == 'must']
_all_tr = [m_['id'] for m_ in L['music'] if m_.get('kind', 'track') != 'stinger']
_m13 = None
for _n, _ln in sec_text('7'):
    _m13 = re.search(r'(\d+) places, which are this file\'s (\d+) `must` tracks with the Victory screen \((S\d{3})\) and the Defeat screen \((S\d{3})\), and (six) extras in this order: (.*?)\. The first (six) to find: ([^.]*)\.', _ln)
    if _m13:
        for _g in (1, 2, 5, 7):
            covered[(MD, _n)].append((_m13.start(_g), _m13.end(_g)))
        _two = [_m13.group(3), _m13.group(4)]
        _pl = sorted(set(_must_tr) | set(_two))
        _P = 'section 7, line %d' % _n
        add(MD, _P, 'which tracks: places of the list put to him', _m13.group(1), len(_pl),
            'music.tsv and cues.tsv: the %d tracks of tier must with %s (tier %s) and %s (tier %s), none counted twice' % (len(_must_tr), _two[0], cues[_two[0]]['tier'], _two[1], cues[_two[1]]['tier']))
        add(MD, _P, 'which tracks: must tracks of this file', _m13.group(2), len(_must_tr), 'music.tsv, kind track, with the tier of cues.tsv: ' + ' '.join(_must_tr))
        _ex = [x.strip() for x in re.split(r', (?![^(]*\))', _m13.group(6))]
        add(MD, _P, 'which tracks: extras, in words', _m13.group(5), len(_ex), 'the extras named in the same sentence, parted at the commas outside brackets: ' + ' | '.join(e[:40] for e in _ex))
        _exid = re.findall(r'S\d{3}', _m13.group(6))
        _rest = sorted(set(_all_tr) - set(_pl))
        add(MD, _P, 'which tracks: the extras that have a row are the tracks of music.tsv outside the places', ' '.join(sorted(_exid)), ' '.join(_rest),
            'so the places and the extras with a row are the %d tracks of music.tsv, each once' % len(_all_tr))
        _me = re.search(r'\((?:not in this list; )?(eight) rows are added', _m13.group(6))
        if _me:
            add(MD, _P, 'which tracks: rows added for a second track of each land, in words', _me.group(1), len(land), 'the land tracks of cues.tsv, one for each land')
        _f6 = [x.strip() for x in _m13.group(8).split(',')]
        add(MD, _P, 'which tracks: the first to find, in words', _m13.group(7), len(_f6), 'the places named in the same sentence: ' + ' | '.join(_f6))
        break
claim('7', 'which tracks: rows this list keeps', r'This list keeps its ' + N + r' rows', [(len(_all_tr), 'music.tsv: rows of kind track')], optional=True)
claim('7', 'which tracks: places, said again', r'A place of the ' + N + r' with no file yet', [(len(set(_must_tr) | {'S024', 'S026'}), 'music.tsv and cues.tsv: the tracks of tier must with S024 and S026')], optional=True)
_MP = NS('not a count of the lists: a value of the list put to him (the Music Plan), given word for word by the ruling SND-25, C (/home/user/workspace/dk_decisions/round7/lead/mail/p196/SND-25.sent.txt); the Music Plan as it lies beside it (PARTNER-MUSIC-V2.answer.txt) has the 2 minutes; its win and loss lengths are other and the lead asked Partner to change them (PARTNER-MUSIC-V2-CHECK.sent.txt, change 1)')
# ruling SND-26 (Dec 2, 2026, 2:36 PM MT): the Music Plan as he got it lies in the lay as MUSIC-PLAN.md; when my copy holds it, its values are read from it
_mpp = os.path.join(folder, 'MUSIC-PLAN.md')
MPL = open(_mpp, encoding='utf-8').read().split('\n') if os.path.isfile(_mpp) else []
MP_places, MP_extras, MP_table = {}, {}, {}
_part = ''
for _ln in MPL:
    if _ln.startswith('## '):
        _part = _ln[3:].strip()
    _mm = re.match(r'^(\d+)\. \*\*(.+?)\.?\*\*(.*)$', _ln)
    if _part == 'What each one should feel like' and _mm:
        _t = re.search(r'[Aa]bout (\d+)\.', _mm.group(3))
        MP_places[int(_mm.group(1))] = dict(name=_mm.group(2).strip(), tempo=int(_t.group(1)) if _t else None)
    _mm = re.match(r'^(\d+)\. (.*)$', _ln)
    if _part == 'If you want fewer or more' and _mm:
        _t = re.search(r'[Aa]bout (\d+)\.', _mm.group(2))
        MP_extras[int(_mm.group(1))] = dict(text=_mm.group(2).strip(), tempo=int(_t.group(1)) if _t else None)
    _mm = re.match(r'^\| (\d+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|$', _ln)
    if _part == 'The 13 tracks' and _mm:
        MP_table[int(_mm.group(1))] = dict(where=_mm.group(2).strip(), length=_mm.group(3).strip(), order=_mm.group(4).strip())
if MPL:
    _lm = sorted(set(int(x) for r_ in MP_table.values() if r_['where'].startswith('Land ') for x in re.findall(r'^(\d+) minutes at least', r_['length'])))
    _wm = sorted(set(int(x) for k_, r_ in MP_table.items() if r_['where'] in ('Win screen', 'Loss screen') for x in re.findall(r'^A calm piece of (\d+) minute or more', r_['length'])))
    claim('7', 'what to look for: minutes of a land track', N + r' minutes at least for a land', [(_lm[0] if len(_lm) == 1 else None, 'MUSIC-PLAN.md, the table The 13 tracks: the length to look for of the %d land rows' % sum(1 for r_ in MP_table.values() if r_['where'].startswith('Land ')))], optional=True)
    claim('7', 'what to look for: minutes of the Victory and Defeat piece', r'a calm piece of ' + N + r' minute or more', [(_wm[0] if len(_wm) == 1 else None, 'MUSIC-PLAN.md, the table The 13 tracks: the rows Win screen and Loss screen')], optional=True)
    _ver = re.search(r'^Version (\d+),', '\n'.join(MPL), re.M)
    for _k in ('1', '7'):
        claim(_k, 'the Music Plan as he got it: its version', r'\bversion ' + N + r'\b', [(int(_ver.group(1)) if _ver else None, 'MUSIC-PLAN.md, its line under the title')], optional=True)
    add(MD, 'section 7', 'the Music Plan: places in its table The 13 tracks; in its list of what each should feel like; extras in its list',
        '%d; %d; %d' % (len(MP_table), len(MP_places), len(MP_extras)), '13; 13; 6', 'MUSIC-PLAN.md read by this script; the 13 and the six are the numbers section 7 gives')
else:
    claim('7', 'what to look for: minutes of a land track', N + r' minutes at least for a land', [_MP], optional=True)
    claim('7', 'what to look for: minutes of the Victory and Defeat piece', r'a calm piece of ' + N + r' minute or more', [_MP], optional=True)
# ruling SND-26, point 8: a long supplied track held decoded (section 5.8, point 3)
_m58 = claim('5.8', 'a long track held decoded', r'a stereo track of ' + N + r' minutes at ' + N + r' samples a second in (\d+)-bit samples is ' + N + r' x ' + N + r' x ' + N + r' x ' + N + r' = ' + N + r' bytes, about ' + N + r' MB',
             ['SKIP'] * 9, optional=True)
if _m58:
    _g = [num(_m58.group(i)) for i in range(1, 10)]
    _P = 'section 5.8, line %d' % [n for n, ln in sec_text('5.8') if _m58.group(0) in ln][0]
    add(MD, _P, 'a long track held decoded: the minutes of the example', _m58.group(1), None, 'an example length, a PROPOSAL of Project Planner (ruling SND-26, point 8); it lies inside the lengths section 4.2 gives')
    add(MD, _P, 'a long track held decoded: samples a second', _m58.group(2), None, 'an example rate, not a count of the lists; the rate a phone decodes to is not in the plan')
    add(MD, _P, 'a long track held decoded: bits of a sample', _m58.group(3), 32, 'STATED: MDN, AudioBuffer (https://developer.mozilla.org/en-US/docs/Web/API/AudioBuffer), read Dec 2, 2026, 2:44 PM MT: `a 32-bit floating point buffer`')
    add(MD, _P, 'a long track held decoded: the seconds', _m58.group(4), _g[0] * 60, 'the minutes of the same sentence x 60')
    add(MD, _P, 'a long track held decoded: the rate, said again', _m58.group(5), _g[1], 'the rate of the same sentence')
    add(MD, _P, 'a long track held decoded: the channels', _m58.group(6), 2, 'stereo: two channels')
    add(MD, _P, 'a long track held decoded: bytes of a sample', _m58.group(7), _g[2] / 8, 'the bits of the same sentence / 8')
    add(MD, _P, 'a long track held decoded: the product in bytes', _m58.group(8), _g[0] * 60 * _g[1] * 2 * (_g[2] / 8), 'my own product: minutes x 60 x rate x 2 x bits / 8')
    add(MD, _P, 'a long track held decoded: about so many MB', _m58.group(9), round(_g[0] * 60 * _g[1] * 2 * (_g[2] / 8) / 1e6), 'my product / 1,000,000, rounded (in units of 1,048,576 bytes it is %.1f)' % (_g[0] * 60 * _g[1] * 2 * (_g[2] / 8) / 1048576))
_h42 = None
for _n, _ln in sec_text('4.2'):
    _mm = re.search(r'Halls of Torment \| \d+ tracks: \d+ stage tracks of (\d+:\d\d) to (\d+:\d\d)', _ln)
    if _mm:
        _h42 = _mm
claim('5.8', 'a long track: the stage tracks of Halls of Torment', r'Halls of Torment run (\d+:\d\d) to (\d+:\d\d) \(STATED, section 4\.2\)',
      [(_h42.group(1) if _h42 else None, 'the row of Halls of Torment in the table of section 4.2'), (_h42.group(2) if _h42 else None, 'the row of Halls of Torment in the table of section 4.2')], optional=True)
_w56 = None
for _n, _ln in sec_text('5.6'):
    _mm = re.search(r'`### The (\d+) second warning`', _ln)
    if _mm:
        _w56 = int(_mm.group(1))
claim('5.8', 'a long track: the seconds the warning before a boss gives', r'the warning before a boss gives ' + N + r' s \(5\.6\)', [(_w56, 'the heading of the plan that 5.6 cites in code marks (The 3 second warning); the plan at 5cf695e2, game-plan/BALANCE-feel.md line 136, says `3.0 s` boss warning')], optional=True)
_duck = None
for _n, _ln in sec_text('5.6'):
    _mm = re.search(r'the music drops (\d+) dB under a warning and the level-up hand', _ln)
    if _mm:
        _duck = int(_mm.group(1))
claim('5.6', 'music under Pause: the drop', r'The drop is ' + N + r' dB, the value under the level-up hand', [(_duck, 'the value the bullet above it in 5.6 gives under the level-up hand; a PROPOSAL, not a count of the lists')], optional=True)
# figures that the text gives from the elite and boss reader's own report: read from that file as it stands now
import json as _json
_rp = '/home/user/workspace/dk_decisions/round7/elite_boss_sound_reader/build_report.json'
try:
    _rep = _json.load(open(_rp, encoding='utf-8'))
except Exception:
    _rep = {}
_ct = _rep.get('checkers_total', {}); _st = _rep.get('strikes', {}); _ec = _rep.get('entry_classes', {})
RJ = lambda v: (v, 'not a count of the four lists: read by this script from the reader\'s build_report.json as it stands now (the writer may hold an earlier copy)')
claim('3', 'the check against the cards: checkers; cards; lands; rows of findings', N + r' checkers read the ' + N + r' boss and giant cards of all ' + N + r' lands whole and wrote ' + N + r' rows of findings',
      [RJ(len(_rep.get('slots_files', {})) or None), (plan_cards, 'counted on the plan copy; the report says %s' % _ct.get('cards read whole')), RJ(len(_rep.get('checkers_by_land', {})) or None), RJ(_ct.get('slots rows'))], optional=True)
claim('3', 'reader rows checked: all; stood; did not; moved; reworded; another length', N + r' of the reader.s rows were checked: ' + N + r' stood as written and ' + N + r' did not \(' + N + r' moved to another moment, ' + N + r' reworded, ' + N + r' given another length',
      [RJ(_ct.get('reader rows checked')), RJ(_ct.get('ok')), RJ(_ct.get('not ok')), RJ(_ct.get('move')), RJ(_ct.get('reword')), RJ(_ct.get('length'))], optional=True)
if _ct:
    add(MD, 'section 3', 'reader rows checked: stood and did not, against all checked', (_ct.get('ok', 0) + _ct.get('not ok', 0)), _ct.get('reader rows checked'), 'arithmetic on the report')
claim('3', 'moments added', N + r' moments that the cards call for and the first reading had missed were added', [RJ(_ct.get('gap'))], optional=True)
claim('3', 'card sounds in the list', r'All ' + N + r' sounds that the cards name are in the list \(' + N + r' of ' + N + r'\)',
      [(plan_items, NOTE_B), (B['items'] - B['none'], 'items of the plan copy found in coverage.tsv with a sound'), (plan_items, NOTE_B)], optional=True)
_setp = os.path.join(folder, 'SETS.tsv')
claim('5.2', 'lines of SETS.tsv', r'stand in `SETS\.tsv`(?: beside the list)? \(MEASURED: ' + N + r' lines\)',
      [(len([x for x in open(_setp, encoding='utf-8').read().split('\n')[1:] if x.strip()]) if os.path.isfile(_setp) else None, 'rows of SETS.tsv under its header; the takes of the rows over five takes in cues.tsv: %d' % sum(int(c['takes']) for c in over5))], optional=True)
claim('5.2', 'the shortest loop a loop may be', r'every loop is generated at ' + N + r' s or longer', [RULE(4)], optional=True)
_lp = [float(c['length_s']) for c in R['_sfx'] if c['loop'] == 'loop']
claim('5.2', 'loops among the effects; the shortest', r'MEASURED: ' + N + r' loops among the effects, the shortest ' + N + r' s', [R['loops'], min(_lp) if _lp else None], optional=True)
claim('5.2', 'no length under', r'No length in the list is under ' + N + r' s', [(0.1, 'the lower bound of point 7; the shortest length in cues.tsv is %s s' % min(float(c['length_s']) for c in R['_sfx']))], optional=True)
claim('5.2', 'the shortest generated length', r"generator's shortest length \(" + N + r' s', [RULE(0.5)], optional=True)
claim('5.3', 'entry lines: all; wall; above; ground; own', r'each of the ' + N + r' Entry lines and classed it \(MEASURED, its `build_report\.json`, key `entry_classes`\): ' + N + r' come through the ring wall, ' + N + r' from above, ' + N + r' out of the ground, ' + N + r' in a way of their own',
      [(plan_cards, 'cards counted on the plan copy'), RJ(len(_ec.get('wall', [])) or None), RJ(len(_ec.get('above', [])) or None), RJ(len(_ec.get('ground', [])) or None), RJ(len(_ec.get('own', [])) or None)], optional=True)
if _ec:
    add(MD, 'section 5.3', 'the four entry classes against the cards', sum(len(v) for v in _ec.values()), plan_cards, 'arithmetic on the report and the plan copy')
claim('5.3', 'takes of the shared entry sound B001', r'one shared sound of ' + N + r' takes \(B001\)', [int(cues['B001']['takes']) if 'B001' in cues else None], optional=True)
claim('5.3', 'strikes: attacks; boss cards; no strike sound; rows added; takes each; served; first attack; helper calls',
      r'of the ' + N + r' attacks of the ' + N + r' boss cards, ' + N + r' had no strike sound; ' + N + r' shared strike rows were added \(`should`, ' + N + r' takes each\), which serve ' + N + r' of them; ' + N + r' play the strike of the same card.s first attack once for each lane; ' + N + r' only call helpers',
      [NS('a count of the plan (48 boss cards with 4 attacks each), not of the lists'), NS('a count of the plan, not of the lists'), RJ(_st.get('attack rows with no strike row before')), RJ(_st.get('kind rows added')),
       RJ((_st.get('takes added') // _st.get('kind rows added')) if _st.get('kind rows added') else None), RJ(_st.get('served by a kind row')), RJ(_st.get('served by the B1 or S1 strike (B4, S4)')), RJ(_st.get('helper calls (W1, W4, S3)'))], optional=True)
if _st:
    add(MD, 'section 5.3', 'strikes: served, first attack and helper calls against the attacks with no strike sound',
        _st.get('served by a kind row', 0) + _st.get('served by the B1 or S1 strike (B4, S4)', 0) + _st.get('helper calls (W1, W4, S3)', 0), _st.get('attack rows with no strike row before'), 'arithmetic on the report')
claim('11.2', 'helper-call attacks that are W4 or S3; all helper calls', r'MEASURED by the reader: ' + N + r' of the ' + N + r' helper-call attacks', [NS('the reader\'s count; its report does not split the helper calls'), RJ(_st.get('helper calls (W1, W4, S3)'))], optional=True)
claim('11.2', 'M3 in two rows: attacks', r'\(leap and spill\), ' + N + r' attacks', [NS('the reader\'s count, not of the lists')], optional=True)
claim('11.2', 'giants; attacks measured', r'The ' + N + r' giants are outside the measured ' + N + r' attacks', [NS('a count of the plan, not of the lists'), NS('a count of the plan, not of the lists')], optional=True)
claim('11.2', 'tell sounds shorter than the tell: how many; the share', N + r' tell sounds are under ' + N + r' of the tell time', [NS('a count of the coverage checker (its flags.tsv), not of the lists and not checked by this script'), NS('the coverage checker\'s threshold')], optional=True)

claim('5.2', 'rows with more than 5 takes', r'MEASURED: ' + N + r' such', [len(over5)])
for c in over5:
    claim('5.2', 'takes of %s' % c['id'], re.escape(c['id']) + r', ' + N + r' takes', [int(c['takes'])])
claim('5.3', 'takes of the shared entry sound B001', r'one shared sound, ' + N + r' takes \(B001\)', [int(cues['B001']['takes']) if 'B001' in cues else None], optional=True)
claim('5.3', 'the death sound of a card: seconds', r'its own death sound of ' + N + r' s', [PROP])
claim('5.3', 'the shared layer under every boss death B005: seconds', r'\(B005, ' + N + r' s\)', [num(cues['B005']['length_s']) if 'B005' in cues else None])
claim('5.3', 'a flinch row of its own: seconds, takes', r'\(`should`, ' + N + r' s, ' + N + r' takes\)', [PROP, PROP])
_max_noset = max(int(c['takes']) for c in R['_sfx'] if not calc.is_set(c['id']))
if not claim('9.2', 'the last take of the further takes, the sets apart', r'the second up to take ' + N + r', and the takes of the two sets', [(_max_noset, 'the most takes of a row of cues.tsv that is no set')], optional=True):
    claim('9.2', 'the last take of the further takes', r'the second up to take ' + N + r'\)', [R['max_takes']])
_max_must_noset = max(int(c['takes']) for c in R['_sfx'] if c['tier'] == 'must' and not calc.is_set(c['id']))
claim('9.3', 'the first take of a must sound that is bought in should', r'for every other `must` sound, takes ' + N + r' and up are bought in `should`', [RULE(4)], optional=True)
claim('9.5', 'the takes of a must sound with five takes that are bought in should', r'takes ' + N + r' and ' + N + r' of a `must` sound with five takes are bought in `should`',
      [RULE(4), (_max_must_noset, 'the most takes of a must row of cues.tsv that is no set')], optional=True)
claim('9.5', 'calls of must; takes of the must rows', r'The calls of `must` \(' + N + r'\) are fewer than the takes of the `must` rows \(' + N + r'\)',
      [(m1['takes'], 'takes bought in must by the rule with the sets whole'), (R['by_tier']['must']['takes_listed'], 'the takes column of the must rows of cues.tsv, summed')], optional=True)
claim('11.2', 'files of the plan that point to LA8-dawnreach-terrace.md', r'MEASURED: ' + N + r' files of the plan (?:at commit \w+ \([^)]*\) )?point to that file name',
      [(sum(1 for root, ds, fs in os.walk(PLAN) for f in fs if f != 'LA8-dawnreach-terrace.md' and 'LA8-dawnreach-terrace' in open(os.path.join(root, f), encoding='utf-8', errors='replace').read()),
        'counted by this script on the plan copy: files other than the file itself that hold the name')])
claim('11.2', 'the row of another game', r'row D' + N, ['SKIP'])

# ---------------------------------------------------------------- SOUND.md tables
def table_rows(key):
    out = []
    for n, ln in sec_text(key):
        if ln.startswith('|') and not re.match(r'^\|\s*-', ln):
            cells = [c.strip() for c in ln.strip().strip('|').split('|')]
            out.append((n, ln, cells))
    return out
def cell_cover(n, ln, cell):
    # mark every number of this cell as covered
    for m in re.finditer(re.escape(cell), ln):
        covered[(MD, n)].append((m.start(), m.end()))

GN = {'M': 'Knight and mount', 'W': 'Weapons', 'X': 'Mutations, relics and other effects on the rider', 'E': 'Regular enemies',
      'L': 'Elites', 'B': 'Bosses and giants', 'D': 'Lords', 'P': 'Pickups', 'U': 'Interface',
      'R': 'Cards, chests, rewards and milestones', 'A': 'Ambience of a place', 'S': 'Music and stingers'}
_GN0 = dict(GN)
for _ln in lines:
    _mh = re.match(r'^### 6\.\d+ (.+) \(([A-Z])\)\s*$', _ln)
    if _mh and _mh.group(2) in GN:
        GN[_mh.group(2)] = _mh.group(1)
# 9.1 rate table
for n, ln, c in table_rows('9.1'):
    if c[0] == 'Fact':
        continue
    rule = {'sfx_credits_per_second_set_length': calc.RATE, 'sfx_credits_per_generation_auto_length': calc.OPEN,
            'sfx_reported_api_credits_per_second': calc.REPORTED, 'music_credits_per_minute': calc.MUSIC_PER_MIN}.get(c[0])
    add(MD, 'section 9.1, line %d, table' % n, 'rate fact ' + c[0], c[1], rule, 'the value the budget rule uses; the page is checked in pages.tsv')
    cell_cover(n, ln, c[1])
claim('9.1', 'API price a minute; credits a second', r'`\$' + N + r'` for a minute, which works out to about ' + N + r' to ' + N + r' credits a second, a quarter of the ' + N, [PAGE, PAGE, PAGE, RULE(40)])
claim('9.1', 'the outside test', r'was charged ' + N + r' credits a second', [PAGE])
claim('9.1', 'the budget uses', r'The budget uses ' + N, [RULE(40)])
claim('9.1', 'web app sounds a click, in words', r'makes (four) sounds for one click', [PAGE])
claim('9.1', 'the published 40 and 200', r'the published ' + N + r' and ' + N, [RULE(40), RULE(200)])
# 9.2 group table and group B table
for n, ln, c in table_rows('9.2'):
    if c[0] in ('Group', 'Reading'):
        continue
    mg = re.match(r'^(.*) \(([A-Z])\)$', c[0])
    if mg:
        g = mg.group(2); d = bg[g]
        add(MD, 'section 9.2, line %d, group table' % n, 'group %s name' % g, mg.group(1), GN.get(g))
        for lab, pv, mv in (('sounds', c[1], d['cues']), ('takes', c[2], d['takes']), ('seconds', c[3], num(d['seconds'])), ('credits', c[4], d['credits'])):
            add(MD, 'section 9.2, line %d, group table' % n, 'group %s %s' % (g, lab), pv, mv)
    elif c[0].startswith('All sound effects'):
        for lab, pv, mv in (('sounds', c[1], R['sfx_cues']), ('takes', c[2], R['sfx_takes']), ('seconds', c[3], num(R['gen_seconds'])), ('credits', c[4], bt['all']['credits_bought'])):
            add(MD, 'section 9.2, line %d, group table' % n, 'all sound effects %s' % lab, pv, mv)
    elif c[0].startswith('The card items under the rule'):
        for lab, pv, mv in (('sounds', c[1], B['cues']), ('takes', c[2], B['takes']), ('credits', c[3], B['credits'])):
            add(MD, 'section 9.2, line %d, group B table' % n, 'card items under the rule: ' + lab, pv, mv,
                'from coverage.tsv and cues.tsv: the different sounds that the %d items of the plan use; ' % B['items'] + NOTE_B)
    elif c[0].startswith('The same'):
        mm = re.search(N, c[0]); 
        add(MD, 'section 9.2, line %d, group B table' % n, 'items, in the row name', mm.group(1), plan_items, NOTE_B)
        for lab, pv, mv in (('sounds', c[1], plan_items), ('takes', c[2], B['own_takes']), ('credits', c[3], B['own_credits'])):
            add(MD, 'section 9.2, line %d, group B table' % n, 'if each item had its own sound: ' + lab, pv, mv,
                'each of the %d items priced with the takes and length of the sound it uses' % B['items'])
    elif c[0].startswith('All of group B'):
        for lab, pv, mv in (('sounds', c[1], bg['B']['cues']), ('takes', c[2], bg['B']['takes']), ('credits', c[3], bg['B']['credits'])):
            add(MD, 'section 9.2, line %d, group B table' % n, 'all of group B: ' + lab, pv, mv)
    else:
        add(MD, 'section 9.2, line %d' % n, 'a table row this script does not know: ' + c[0][:60], ' | '.join(c[1:])[:80], None, verdict='not found')
    for x in c[1:]:
        cell_cover(n, ln, x)
    cell_cover(n, ln, c[0])
# 9.4 music table
for n, ln, c in table_rows('9.4'):
    if c[0] == 'Tier':
        continue
    if c[0] in mu:
        d = mu[c[0]]
        for lab, pv, mv in (('tracks', c[1], d['tracks']), ('seconds', c[2], num(d['seconds'])), ('credits, one take', c[3], d['credits'])):
            add(MD, 'section 9.4, line %d, music table' % n, 'music %s: %s' % (c[0], lab), pv, mv)
    for x in c[1:]:
        cell_cover(n, ln, x)
# 9.5 totals table and plan table
PLANS = {}
for n, ln, c in table_rows('9.5'):
    if c[0] in ('What is made', 'Plan'):
        continue
    if c[0] in cum:
        d = cum[c[0]]
        for lab, pv, mv in (('sounds', c[1], d['cues']), ('takes', c[2], d['takes']), ('sound effects', c[3], d['effects']), ('reserve', c[4], d['reserve']),
                            ('together', c[5], d['together']), ('rounded up', c[6], d['rounded']), ('music tracks', c[7], d['tracks']),
                            ('music if generated', c[8], d['music']), ('everything, rounded up', c[9], d['everything_rounded'])):
            add(MD, 'section 9.5, line %d, totals table' % n, '%s: %s' % (c[0], lab), pv, mv)
    else:
        k = 2 if c[1].strip().startswith('$') else 1
        if k == 2:
            add(MD, 'section 9.5, line %d, plan table' % n, 'price a month, %s' % c[0], c[1], None, PAGE[1])
        month = num(c[k])
        add(MD, 'section 9.5, line %d, plan table' % n, 'credits a month, %s' % c[0], c[k], None, PAGE[1])
        if month:
            add(MD, 'section 9.5, line %d, plan table' % n, 'share of one month, effects, %s' % c[0], c[k + 1], round(100.0 * all3['rounded'] / month), 'my proposed number over the printed month, to the whole percent')
            add(MD, 'section 9.5, line %d, plan table' % n, 'share of one month, with music, %s' % c[0], c[k + 2], round(100.0 * all3['everything_rounded'] / month), 'the same, with one take of every track')
    for x in c[1:]:
        cell_cover(n, ln, x)
# 9.6 table
for n, ln, c in table_rows('9.6'):
    if c[0] == 'What is made':
        continue
    if c[0] in cum:
        d = cum[c[0]]
        for lab, pv, mv in (('the budget rule', c[1], d['effects']), ('no rounding of the second', c[2], int(d['noround'] + 0.5)), ('the reported rate', c[3], int(d['reported'] + 0.5))):
            add(MD, 'section 9.6, line %d, table' % n, '%s: %s' % (c[0], lab), pv, mv, '' if lab == 'the budget rule' else 'to the whole credit, half up; exact: %s' % fmt(d['noround'] if 'no' in lab else d['reported']))
    for x in c[1:]:
        cell_cover(n, ln, x)
# 10.2 order table: against cues.tsv (my stages) and against ORDER.tsv
seen = []
for n, ln, c in table_rows('10.2'):
    if c[0] == 'Step':
        continue
    seen.append(c[0])
    mine = my_stage.get(c[0]); od = stages.get(c[0])
    for lab, pv, k in (('calls', c[1], 'calls'), ('credits', c[2], 'credits'), ('running total', c[3], 'last')):
        add(MD, 'section 10.2, line %d, order table' % n, '%s: %s (from cues.tsv)' % (c[0], lab), pv, mine[k] if mine else '(no such step)', '' if mine else 'no such step when the takes of cues.tsv are staged by the rule', **({} if mine else {'verdict': 'differ'}))
        add(MD, 'section 10.2, line %d, order table' % n, '%s: %s (from ORDER.tsv)' % (c[0], lab), pv, od[k] if od else 0, '' if od else 'no such stage in ORDER.tsv: the table has a step that the list has not')
    for x in c[1:]:
        cell_cover(n, ln, x)
    cell_cover(n, ln, c[0])
for nm, d in my_stage.items():
    if nm not in seen:
        add(MD, 'section 10.2, order table', 'a step of cues.tsv that the table does not have: ' + nm, '(no row)', d['calls'],
            'calls %d, credits %d, running total %d' % (d['calls'], d['credits'], d['last']), verdict='differ')
if seen:
    lastrow = [c for n, ln, c in table_rows('10.2') if c[0] != 'Step'][-1]
    add(MD, 'section 10.2, order table', 'the last running total against the sound effects of 9.5 before the reserve', lastrow[3], bt['all']['credits_bought'])
    add(MD, 'section 10.2, order table', 'calls of the table, summed, against the takes', sum(int(num(c[1])) for n, ln, c in table_rows('10.2') if c[0] != 'Step'), R['sfx_takes'])
# ---- the build of the ruling SND-14: the stingers on the music line, and a number between two tiers
import math as _math
ST = R['stingers']; _sall = ST['all']
_st1 = _math.ceil(_sall['credits']) if _sall['rows'] else 0
_st2 = _math.ceil(_sall['credits'] * 2) if _sall['rows'] else 0
_st_as_sfx = sum(calc.billed(c['length_s']) * calc.RATE for c in R['_sting'])
STN = 'the music rule (1,000 credits a minute) on the seconds priced, rounded up to a whole credit; priced seconds %s (a stinger under %d s priced at %d s: %s), listed seconds %s; at the listed seconds it would be %s' % (
    _sall['priced_seconds'], calc.MUSIC_MIN_S, calc.MUSIC_MIN_S, ', '.join(_sall['under_min']) or 'none', _sall['seconds'], _math.ceil(_sall['credits_listed']) if _sall['rows'] else 0)
claim('3', 'stingers beside the tracks', r'music tracks with ' + N + r' stingers', [_sall['rows']], optional=True)
claim('3', 'stingers; generated, credits more', r'The ' + N + r' stingers come with the music.*?generated, they are ' + N + r' credits more', [_sall['rows'], (_st1, STN)], optional=True)
claim('7', 'rows of the stinger table', r'The stingers \(MEASURED: ' + N + r' rows', [_sall['rows']], optional=True)
claim('9.4', 'stingers: how many; seconds together', r'The ' + N + r' stingers \([^)]*\): ' + N + r' seconds together', [_sall['rows'], num(_sall['seconds'])], optional=True)
claim('9.4', 'stingers supplied or cut', r'cut from them on the (?:build )?machine: ' + N + r' credits', [(0, 'nothing is generated')], optional=True)
claim('9.4', 'stingers generated: one take each; two takes each', r'one take each: ' + N + r' credits; two takes each: ' + N, [(_st1, STN), (_st2, STN)], optional=True)
claim('9.4', 'the stingers as sound effects, before the reserve', r'As sound effects they stood in line 1 at ' + N + r' credits before the reserve', [(_st_as_sfx, 'the rule of the sound effects on the lengths of the stingers in cues.tsv, one take each')], optional=True)
claim('9.4', 'the shortest generated music; generated at; seconds generated', r'a stinger under ' + N + r' seconds \([^)]*\) is generated at ' + N + r' seconds and cut, and is priced so here \(' + N + r' seconds generated\)',
      [PAGE, PAGE, num(_sall['priced_seconds'])], optional=True)
_fb_out = [o for o in order if o['stage'].startswith('first batch') and o['tier'] != 'must']
claim('9.5', 'first batch under a must number: calls of should; credits', r'pays for `must` only, ' + N + r' of its calls are `should` sounds \(' + N + r' credits', [len(_fb_out), sum(int(o['credits']) for o in _fb_out)], optional=True)

def between(number, by='column'):
    return calc.between(order, cues, number, by)
_EX = (r'a number of ' + N + r' credits pays for must whole \(' + N + r' calls, ' + N + r' credits, reserve ' + N + r'\); the ' + N + r' left buy the first takes of ' + N
       + r' `should` sounds in the order of the list \(' + N + r' credits, reserve ' + N + r'\); ' + N + r' credits stay unspent; ' + N + r' calls of the first batch \(' + N + r' credits\)')
def _exvals(numtxt):
    b = between(int(numtxt.replace(',', ''))); r_ = between(int(numtxt.replace(',', '')), 'rule')
    nt = ('computed by this script from ORDER.tsv with the rule as 10.2 states it, tiers by the tier column of ORDER.tsv; '
          'with the tiers as the budget rule buys the takes (fourth and later takes of a must sound in should): must %d calls, %d credits, reserve %s; left %s; %d should sounds, %d credits, reserve %s; unspent %s'
          % (r_['calls'], r_['credits'], r_['reserve'], r_['left'], r_['sounds'], r_['credits2'], r_['reserve2'], r_['unspent']))
    return [(None, 'an example number, the text says so'), (b['calls'], nt), (b['credits'], nt), (b['reserve'], nt), (b['left'], nt), (b['sounds'], nt), (b['credits2'], nt), (b['reserve2'], nt), (b['unspent'], nt), (b['fb_calls'], nt), (b['fb_credits'], nt)]
for _n, _ln in sec_text('10.2'):
    _me = re.search(_EX, _ln)
    if _me:
        claim('10.2', 'a number between two tiers, the example: number; must calls, credits, reserve; left; should sounds, credits, reserve; unspent; first-batch calls outside, credits', _EX, _exvals(_me.group(1)), optional=True)
        break
_basecov = os.path.join(os.path.dirname(os.path.abspath(folder)), 'snd14', 'coverage.tsv')
if os.path.isfile(_basecov):
    _hb, _cb = calc.read_tsv(_basecov)
    _kb = set(tuple(r.get(c, '') for c in ('thing', 'kind', 'group', 'reader_row', 'cue_ids', 'note')) for r in _cb)
    _newc = [r for r in L['cov'] if tuple(r.get(c, '') for c in ('thing', 'kind', 'group', 'reader_row', 'cue_ids', 'note')) not in _kb]
    _nm = 'rows of coverage.tsv that the build b1a4ab11 has not: %d in all; members with a sound %d; members with none %d; events with none %d' % (
        len(_newc), sum(1 for r in _newc if r['kind'] == 'member' and r['cue_ids'].strip()), sum(1 for r in _newc if r['kind'] == 'member' and not r['cue_ids'].strip()), sum(1 for r in _newc if r['kind'] == 'event' and not r['cue_ids'].strip()))
    claim('11.2', 'members put on the map with a sound that stands; silent things of PACKS.md under one rule of play', N + r' members are on the map with a sound that stands.*?One rule of play stands on the map for ' + N + r' silent things',
          [(sum(1 for r in _newc if r['kind'] == 'member' and r['cue_ids'].strip()), _nm), (sum(1 for r in _newc if r['kind'] == 'member' and not r['cue_ids'].strip()), _nm)], optional=True)
_packs = os.path.join(PLAN, 'game-plan', 'PACKS.md')
if os.path.isfile(_packs):
    claim('11.2', 'lines of PACKS.md that hold the words sound or audio', r'the words sound and audio stand on ' + N + r' lines of that file',
          [(sum(1 for x in open(_packs, encoding='utf-8').read().split('\n') if re.search(r'sound|audio', x, re.I)), 'counted by this script on PACKS.md of the plan as pushed, capitals or not; the text gives it as a count of the coverage checker')], optional=True)
claim('11.2', 'moments of boss attacks with no reader row', N + r' moments of boss attacks had no row', [NS('a count of the coverage checker, not of the four lists')], optional=True)
claim('11.2', 'the scream of the Great Roc: its length; the tell', r'(?:This scream|B185 stays at its length) \(' + N + r' s on a tell of ' + N + r' s\)',
      [(float(cues['B185']['length_s']) if 'B185' in cues else None, 'the length of B185 in cues.tsv (the shriek at the tell of S3 of the Great Roc)'), NS('a time of the plan, not of the lists')], optional=True)
claim('11.2', 'tell sounds that say so in their own moment', r'MEASURED: ' + N + r' of them say in their own', [NS('a count of the coverage checker or the writer on the moments, not of the four lists')], optional=True)

# section 7 table: seconds, loop, tier against cues.tsv; the other cells against music.tsv
mrow = {m['id']: m for m in L['music']}
mrow_all = mrow
TOK_ALL = re.compile(r'\d+(?:,\d{3})*(?:\.\d+)?')
t7all = [(n, ln, c) for n, ln, c in table_rows('7') if c[0] != 'ID']
t7 = [x for x in t7all if len(x[2]) >= 10]
t7s = [x for x in t7all if len(x[2]) == 7]
# ruling SND-27, point 3: a second track for a land from level 6: the level and the count of levels, read from the plan as pushed
def _plan(rel):
    p_ = os.path.join(PLAN, rel)
    return open(p_, encoding='utf-8').read().split('\n') if os.path.isfile(p_) else []
_ro, _el, _pl = _plan('game-plan/ENEMIES-rosters.md'), _plan('game-plan/ENEMIES-elites.md'), _plan('PLAN.md')
_a = sorted(set(int(x) for l in _ro if l.startswith('- Tougher tier from level 6 (DR-4') for x in re.findall(r'starting on level (\d+) of its land', l)))
_b = sorted(set(int(x) for l in _el if l.startswith('- **Level 6 veteran trim') for x in re.findall(r'Starting on Level (\d+) of each land', l)))
_lv6 = _a[0] if len(_a) == 1 and _a == _b else None
_lv6_note = 'the plan at %s: game-plan/ENEMIES-rosters.md (starting on level N of its land): %s; game-plan/ENEMIES-elites.md (Starting on Level N of each land): %s' % (os.path.basename(PLAN), _a, _b)
_c = sorted(set(int(x) for l in _pl for x in re.findall(r'^\| Landscapes \(the plan calls them lands\) \| \d+, with (\d+) levels on each', l)))
_lv_n = _c[0] if len(_c) == 1 else None
_lv_n_note = 'the plan: PLAN.md, the row Landscapes (the plan calls them lands): N, with %s levels on each' % _c
_vt = [i for i, l in enumerate(_el, 1) if l.startswith('- **Veteran trim from Level 6')]
_ne = sorted(set(int(x) for l in _el for x in re.findall(r'^## Shared rules for all (\d+) named elites', l)))
_m27 = claim('7', 'a second track for a land: its levels; the levels of the first track', r'it plays in levels ' + N + r' to ' + N + r' of that land and the land\'s first track plays in levels ' + N + r' to ' + N,
             [(_lv6, _lv6_note), (_lv_n, _lv_n_note), (1, 'the first level of a land'), (_lv6 - 1 if _lv6 else None, 'the level before the one the plan names')], optional=True)
claim('7', 'a second track for a land: the level the tougher tier and the veteran trim start on', r'start on level ' + N + r' of a land', [(_lv6, _lv6_note)], optional=True)
claim('7', 'a second track for a land: lines Veteran trim from Level 6 under the bullet', r'and the ' + N + r' lines `Veteran trim from Level 6` under it',
      [(len([i for i in _vt if i > 24]), 'game-plan/ENEMIES-elites.md: lines after line 24 that open with - **Veteran trim from Level 6: %d; the file names %s named elites in its heading Shared rules for all N named elites' % (len([i for i in _vt if i > 24]), _ne))], optional=True)
claim('7', 'a second track for a land: the levels of a land, in words', r'plays it in all (ten) levels', [(_lv_n, _lv_n_note)], optional=True)
# ruling SND-27, point 5: the lengths he was asked for, word for word from the table of the Music Plan
if MPL:
    _pn = {v['name']: k for k, v in MP_places.items()}
    _m5 = claim('7', 'the lengths he was asked for: the cell of the menu; of the boss; of the lord', r'`([^`]+)` for the menu, `([^`]+)` for the boss and `([^`]+)` for the lord',
                [(MP_table.get(_pn.get('Menu'), {}).get('length'), 'MUSIC-PLAN.md, table The 13 tracks, place %s, the cell Length to look for' % _pn.get('Menu')),
                 (MP_table.get(_pn.get('Boss'), {}).get('length'), 'MUSIC-PLAN.md, table The 13 tracks, place %s, the cell Length to look for' % _pn.get('Boss')),
                 (MP_table.get(_pn.get('Lord'), {}).get('length'), 'MUSIC-PLAN.md, table The 13 tracks, place %s, the cell Length to look for' % _pn.get('Lord'))], optional=True)
    if _m5:
        _lf = None
        for _n, _ln in sec_text('7'):
            _mm = re.search(r'a lord fight runs ' + N + r' to ' + N + r' seconds', _ln)
            if _mm and _m5.group(0) in _ln:
                _lf = (_n, num(_mm.group(2)))
        _mins = re.match(r'^(\d+) minutes or more', _m5.group(3))
        if _lf and _mins and re.search(r'so a supplied lord track of that length plays through once', lines[_lf[0] - 1]):
            add(MD, 'section 7, line %d' % _lf[0], 'a supplied lord track of the length asked plays through once: its seconds against the longest lord fight of the same line',
                'plays through once', 'plays through once' if int(_mins.group(1)) * 60 >= _lf[1] else 'comes round: %d s is under %s s' % (int(_mins.group(1)) * 60, _lf[1]),
                '%d minutes = %d s; the longest lord fight the line gives: %s s; the Music Plan says the same of 3 minutes' % (int(_mins.group(1)), int(_mins.group(1)) * 60, fmt(_lf[1])))
# ruling SND-26, point 5: the places of the Music Plan and the rows of this list (three cells)
t7p = [x for x in t7all if len(x[2]) == 3 and x[2][0] != 'Place in the Music Plan']
t7all = [x for x in t7all if len(x[2]) != 3]
def _row_where(pat):
    r_ = [m_['id'] for m_ in L['music'] if m_.get('kind', 'track') != 'stinger' and re.search(pat, m_['where'])]
    return r_[0] if len(r_) == 1 else 'rows: ' + (' '.join(r_) or 'none')
_WHERE = {'Menu': r'^Plays from the Title', 'Boss': r'^From ring lock to the death of a boss', 'Lord': r'^From ring lock to the last hit on a lord',
          'Win': r'^While the Victory screen is up', 'Loss': r'^While the Defeat screen is up'}
_XWHERE = [(r'Dawn Archon', r'the Dawn Archon$'), (r'^The ending of the campaign', r'^The ending view'), (r'^The credits', r'^The credits roll'),
           (r'^The world map', r'^Plays on the World Map'), (r'^The store', r'^Plays in the Store$')]
_seen_p = []
for n, ln, c in t7p:
    P_ = 'section 7, line %d' % n
    for _mm in TOK_ALL.finditer(ln):
        covered[(MD, n)].append((_mm.start(), _mm.end()))
    lab, nm, rw = c[0], c[1].strip('`'), c[2]
    _seen_p.append(lab)
    if not MPL:
        add(MD, P_, 'places of the Music Plan: the row of place %s' % lab, rw, None, 'my copy of this build holds no MUSIC-PLAN.md')
        continue
    if re.match(r'^\d+$', lab):
        k_ = int(lab); mp = MP_places.get(k_, {}); tb = MP_table.get(k_, {})
        add(MD, P_, 'places of the Music Plan: the name of place %s there' % lab, nm, mp.get('name', '(no such place)'), 'MUSIC-PLAN.md, the list What each one should feel like, item %s' % lab)
        _lm2 = re.match(r'^Land (\d+), (.+)$', tb.get('where', ''))
        if _lm2:
            r_ = [i for i, cu in cues.items() if cu['name'].startswith('LA%s %s:' % (_lm2.group(1), _lm2.group(2))) and i.startswith('S') and cu['name'].endswith('(land track)')]
            mine = r_[0] if len(r_) == 1 else 'rows: ' + (' '.join(r_) or 'none')
            src = 'MUSIC-PLAN.md, table The 13 tracks, place %s: %s; cues.tsv: the one row S whose name begins LA%s %s and ends (land track)' % (lab, tb['where'], _lm2.group(1), _lm2.group(2))
            add(MD, P_, 'places of the Music Plan: place %s, the name there against its table' % lab, nm, _lm2.group(2), 'MUSIC-PLAN.md, table The 13 tracks, place %s' % lab)
        else:
            mine = _row_where(_WHERE.get(mp.get('name', ''), r'^\b$'))
            src = 'MUSIC-PLAN.md, table The 13 tracks, place %s: %s; music.tsv: the one track whose column where matches %s' % (lab, tb.get('where', ''), _WHERE.get(mp.get('name', ''), ''))
        add(MD, P_, 'places of the Music Plan: the row of place %s' % lab, rw, mine, src)
        if mine in mrow_all:
            add(MD, P_, 'places of the Music Plan: place %s, its tempo there against the tempo of the row here' % lab, mp.get('tempo'), num(mrow_all[mine]['tempo_bpm']), 'MUSIC-PLAN.md item %s (About ...) against music.tsv, tempo_bpm of %s; the number is not printed in this table' % (lab, mine))
    else:
        _mx = re.match(r'^extra (\d+)$', lab)
        k_ = int(_mx.group(1)) if _mx else 0; mp = MP_extras.get(k_, {})
        add(MD, P_, 'places of the Music Plan: the name of %s there (the first words of its item)' % lab, nm, nm if mp.get('text', '').startswith(nm) else mp.get('text', '(no such extra)')[:60], 'MUSIC-PLAN.md, the list of extras, item %d' % k_)
        mine = None
        for pa, pb in _XWHERE:
            if re.search(pa, mp.get('text', '')[:60]):
                mine = _row_where(pb)
        if mine is None and re.match(r'^A second track for each land', mp.get('text', '')):
            _second = [i for i, cu in cues.items() if i.startswith('S') and re.search(r'second', cu['name'])]
            add(MD, P_, 'places of the Music Plan: the row of %s' % lab, 'no row' if re.match(r'^no row\b', rw) else rw, 'no row' if not _second else ' '.join(_second), 'cues.tsv: rows S whose name holds the word second: %d; the cell as it stands: %s' % (len(_second), rw))
            _ml = re.search(r'plays in levels (\d+) to (\d+) of its land', rw)
            if _ml:
                add(MD, P_, 'places of the Music Plan: %s, the first level it plays in' % lab, _ml.group(1), _lv6, _lv6_note)
                add(MD, P_, 'places of the Music Plan: %s, the last level it plays in' % lab, _ml.group(2), _lv_n, _lv_n_note)
            _me2 = re.search(r'\((eight) rows are added', rw)
            if _me2:
                add(MD, P_, 'places of the Music Plan: rows added for %s, in words' % lab, _me2.group(1), len(land), 'the land tracks of cues.tsv, one for each land; MUSIC-PLAN.md says: Eight tracks' if 'Eight tracks' in mp.get('text', '') else 'the land tracks of cues.tsv')
        else:
            add(MD, P_, 'places of the Music Plan: the row of %s' % lab, rw, mine, 'MUSIC-PLAN.md, the list of extras, item %d; music.tsv: the one track whose column where matches' % k_)
            if mine in mrow_all:
                add(MD, P_, 'places of the Music Plan: %s, its tempo there against the tempo of the row here' % lab, mp.get('tempo'), num(mrow_all[mine]['tempo_bpm']), 'MUSIC-PLAN.md extra %d (About ...) against music.tsv, tempo_bpm of %s; the number is not printed in this table' % (k_, mine))
if t7p:
    add(MD, 'section 7, table of places', 'places of the Music Plan: rows of the table; its labels in order', '%d; %s' % (len(t7p), ' '.join(_seen_p)),
        '%d; %s' % (len(MP_table) + len(MP_extras), ' '.join([str(i) for i in sorted(MP_table)] + ['extra %d' % i for i in sorted(MP_extras)])), 'MUSIC-PLAN.md: the places of its table and the extras of its list, in their order')
    _rows_used = [c[2] for n, ln, c in t7p if re.match(r'^S\d{3}$', c[2])]
    add(MD, 'section 7, table of places', 'places of the Music Plan: rows here named in the table; named twice; tracks of music.tsv not named',
        '%d; %s; %s' % (len(_rows_used), ' '.join(sorted(i for i, k in collections.Counter(_rows_used).items() if k > 1)) or 'none', ' '.join(sorted(set(i for i in mrow_all if mrow_all[i].get('kind', 'track') != 'stinger') - set(_rows_used))) or 'none'),
        '%d; none; none' % len([m_ for m_ in L['music'] if m_.get('kind', 'track') != 'stinger']), 'music.tsv: every track is one place or one extra of the Music Plan')
for n, ln, c in t7all:
    if len(c) not in (7, 10):
        add(MD, 'section 7, line %d' % n, 'a row of a music table with another number of cells', len(c), 10, verdict='differ')
_kinds = collections.Counter(m.get('kind', 'track') for m in L['music'])
add(MD, 'section 7, table', 'rows of the music table against the tracks of music.tsv', len(t7), _kinds.get('track', 0))
add(MD, 'section 7, table', 'rows of the stinger table against the stingers of music.tsv', len(t7s), _kinds.get('stinger', 0))
for n, ln, c in t7:
    i = c[0]
    if i not in cues:
        add(MD, 'section 7, line %d' % n, 'track %s in cues.tsv' % i, i, None, 'not in cues.tsv', verdict='differ'); continue
    add(MD, 'section 7, line %d, table' % n, '%s seconds' % i, c[6], num(cues[i]['length_s']))
    add(MD, 'section 7, line %d, table' % n, '%s loop' % i, c[7], cues[i]['loop'])
    add(MD, 'section 7, line %d, table' % n, '%s tier' % i, c[8], cues[i]['tier'])
    if i in mrow:
        add(MD, 'section 7, line %d, table' % n, '%s tempo' % i, c[4], num(mrow[i]['tempo_bpm']))
        ok = (c[1] == cues[i]['name'] and c[2] == mrow[i]['where'] and c[3] == mrow[i]['mood'] and c[5] == mrow[i]['instruments'] and c[9] == cues[i]['sounds_like'])
        add(MD, 'section 7, line %d, table' % n, '%s name, where, mood, instruments and generator text equal the lists' % i, 'equal' if ok else 'not equal', 'equal')
        if mrow[i].get('kind', 'track') != 'track':
            add(MD, 'section 7, line %d, table' % n, '%s stands in the track table; its kind in music.tsv' % i, 'track', mrow[i].get('kind'))
    for x in (c[4], c[6]):
        cell_cover(n, ln, '| ' + x + ' |')
for n, ln, c in t7s:
    i = c[0]
    if i not in cues or i not in mrow:
        add(MD, 'section 7, line %d' % n, 'stinger %s in cues.tsv and music.tsv' % i, i, None, 'not in both', verdict='differ'); continue
    add(MD, 'section 7, line %d, stinger table' % n, '%s seconds' % i, c[4], num(cues[i]['length_s']))
    add(MD, 'section 7, line %d, stinger table' % n, '%s tier' % i, c[5], cues[i]['tier'])
    add(MD, 'section 7, line %d, stinger table' % n, '%s kind in music.tsv' % i, 'stinger', mrow[i].get('kind'))
    ok = (c[1] == cues[i]['name'] and c[2] == cues[i]['plays_when'] and c[3] == cues[i]['sounds_like'])
    add(MD, 'section 7, line %d, stinger table' % n, '%s name, moment and words equal cues.tsv' % i, 'equal' if ok else 'not equal', 'equal')
    cell_cover(n, ln, '| ' + c[4] + ' |')

# ---------------------------------------------------------------- BUDGET.txt
BF = 'BUDGET.txt'
bl = open(os.path.join(folder, BF), encoding='utf-8').read().split('\n')
def bfind(regex, start=0):
    for i in range(start, len(bl)):
        m = re.search(regex, bl[i])
        if m:
            return i, m
    return None, None
def bclaim(what, regex, mines, start=0, note=''):
    i, m = bfind(regex, start)
    if m is None:
        add(BF, '', what, '(the line was not found in this build)', None, 'pattern: ' + regex[:120], verdict='not found'); return None
    for gi, mine in enumerate(mines, start=1):
        if mine == 'SKIP':
            continue
        w = what if len(mines) == 1 else '%s [%d]' % (what, gi)
        if isinstance(mine, tuple):
            add(BF, 'line %d' % (i + 1), w, m.group(gi), mine[0], mine[1] or note)
        else:
            add(BF, 'line %d' % (i + 1), w, m.group(gi), mine, note)
        covered[(BF, i + 1)].append((m.start(gi), m.end(gi)))
    return i
W = r'\s+'
BUDGET_NEW = True
bclaim('rate facts: set length', r'sfx_credits_per_second_set_length\s+' + N, [RULE(40)])
bclaim('rate facts: open length', r'sfx_credits_per_generation_auto_length\s+' + N, [RULE(200)])
bclaim('rate facts: reported', r'sfx_reported_api_credits_per_second\s+' + N, [(10, 'the value the comparison column uses; the page is checked in pages.tsv')])
bclaim('rate facts: music', r'music_credits_per_minute\s+' + N, [RULE(1000)])
bclaim('shortest and longest generated sound', r'shortest generated sound effect: ' + N + r' s; longest: ' + N + r' s', [RULE(0.5), PAGE])
bclaim('one take = billed seconds x', r'billed seconds x ' + N, [RULE(40)])
bclaim('the half second', r'shorter than ' + N + r' s is generated at ' + N + r' s', [RULE(0.5), RULE(0.5)])
s2, _ = bfind(r'^2\. Sound effects by tier')
for t in calc.TIERS + ['all']:
    d = bt[t]
    bclaim('part 2, tier %s: cues, takes, seconds, first takes, more takes, credits' % t,
           r'^\s+' + t + W + N + W + N + W + N + W + N + W + N + W + N + r'\s*$',
           [d['cues'], (d['takes_bought'], 'takes as bought: the fourth and later takes of a must sound in should (as listed in cues.tsv: %d)' % d['takes_listed']),
            num(d['seconds_bought']), d['first_credits'], d['more_credits'], d['credits_bought']], start=s2 or 0)
s3, _ = bfind(r'^3\. Sound effects by group')
for g in calc.GROUPS:
    d = bg[g]
    bclaim('part 3, group %s: cues, takes, seconds, credits' % g, r'^\s+' + g + r'\s+' + re.escape(GN[g]) + W + N + W + N + W + N + W + N + r'\s*$',
           [d['cues'], d['takes'], num(d['seconds']), d['credits']], start=s3 or 0)
bclaim('part 3b: cards, items', r'The ' + N + r' boss and giant cards name ' + N + r' items', [(plan_cards, 'counted on the plan copy'), (plan_items, NOTE_B)])
bclaim('part 3b: own, shared, none', N + r' have a sound of their own, ' + N + r' share a family sound, ' + N + r' have no cue',
       [B['own'], (B['shared'], NOTE_B), B['none']])
bclaim('part 3b: the card items under the ruling: cues, takes, credits', r'the card items under the ruling.*?\)\s+' + N + W + N + W + N, [B['cues'], B['takes'], B['credits']],
       note='the %d item rows of coverage.tsv; with the 4 flinch items of land 4 the plan names %d' % (B['items'], plan_items))
bclaim('part 3b: if each had its own: items, cues, takes, credits', r'the same ' + N + r' items if each had a sound of its own\s+' + N + W + N + W + N,
       [(plan_items, NOTE_B), (plan_items, NOTE_B), B['own_takes'], B['own_credits']], note='takes and credits are mine for the %d item rows of coverage.tsv' % B['items'])
bclaim('part 3b: all of group B: cues, takes, credits', r'all of group B.*?\)\s+' + N + W + N + W + N, [bg['B']['cues'], bg['B']['takes'], bg['B']['credits']])
bclaim('part 3c: giant cards; cues of giants; cues of Dread forms', N + r' giant cards; ' + N + r' cues of giants outside their giant-only move, ' + N + r' cues',
       [NS('a count of the plan; not marked in the four lists'), NS('which sounds these are is not marked in the four lists'), NS('the same')])
bclaim('part 3c: cues, takes, credits, of them must', r'beyond the first: ' + N + r' cues, ' + N + r' takes, ' + N + r' credits before the reserve \(' + N + r' of them in tier must\)',
       [(SC_T['cues'], SCN), (SC_T['takes'], SCN), (SC_T['credits'], SCN), (SC_T['must'], SCN)] if SC_T else [NS('which sounds these are is not marked in the four lists')] * 4)
bclaim('part 4: reserve share', r'held back: ' + N, [RULE(0.25)])
bclaim('part 5: tracks, seconds, minutes, rate', r'tracks: ' + N + r', ' + N + r' s together \(' + N + r' minutes\), at ' + N + r' credits a minute',
       [R['tracks'], num(mu['all']['seconds']), R['music_minutes'], RULE(1000)])
s5, _ = bfind(r'^5\. Music')
for t in calc.TIERS + ['all']:
    d = mu[t]
    bclaim('part 5, music %s: tracks, seconds, credits' % t, r'^\s+' + t + W + N + W + N + W + N + r'\s*$', [d['tracks'], num(d['seconds']), d['credits']], start=s5 or 0)
bclaim('part 5: supplied', r'a\. supplied by Brandon.*?: ' + N + r' credits', [(0, 'by definition')])
bclaim('part 5: one take', r'b\. generated with ElevenLabs, one take of every track: ' + N, [R['music_one_take']])
if bfind(r'^5\. Music \(decided by Brandon')[1]:
    bclaim('part 5, its head: supplied (ruling SND-25)', r'^5\. Music \(decided by Brandon on Dec 2, 2026: supplied, ' + N + r' credits', [(0, 'by definition: nothing is generated')])
if bfind(r'supplied music adds |and adds ')[1]:
    bclaim('part 6: what supplied music adds', r'(?:supplied music adds |the music is supplied \(decided by Brandon on Dec 2, 2026\) and adds )' + N, [(0, 'by definition: nothing is generated')])
bclaim('part 5: two takes', r'c\. generated with ElevenLabs, two takes of every track: ' + N, [R['music_two_takes']])
bclaim('part 5: minutes in one take, in two', r'the tracks are ' + N + r' minutes in one take, ' + N + r' in two', [R['music_minutes'], R['music_minutes'] * 2])
for p in ('Starter', 'Creator', 'Pro'):
    i, m = bfind(r'^\s+' + p + W + N + r' minutes a month: one take (fits|does not fit), two takes (fits|does not fit)')
    if m:
        lim = num(m.group(1))
        add(BF, 'line %d' % (i + 1), 'music minutes a month, %s' % p, m.group(1), None, PAGE[1])
        add(BF, 'line %d' % (i + 1), 'one take fits in a month, %s' % p, m.group(2), 'fits' if R['music_minutes'] <= lim else 'does not fit')
        add(BF, 'line %d' % (i + 1), 'two takes fit in a month, %s' % p, m.group(3), 'fits' if R['music_minutes'] * 2 <= lim else 'does not fit')
        covered[(BF, i + 1)].append((m.start(1), m.end(1)))
bclaim('part 5: Indie Game line', r'under ' + N + r' dollars since release, by a publisher under ' + N, [PAGE, PAGE])
s6, _ = bfind(r'^6\. The totals')
for nm in ('must', 'must and should', 'all three tiers'):
    d = cum[nm]
    bclaim('part 6, %s: cues, takes, effects, reserve, effects+res, rounded up, tracks, music, all rounded up' % nm,
           r'^\s+' + nm + W + N + W + N + W + N + W + N + W + N + W + N + r' \|' + W + N + W + N + W + N + r'\s*$',
           [d['cues'], d['takes'], d['effects'], d['reserve'], d['together'], d['rounded'], d['tracks'], d['music'], d['everything_rounded']], start=s6 or 0)
bclaim('part 6: rounding step', r'rounded up = to the next ' + N, [RULE(500)])
s7, _ = bfind(r'^7\. The proposed numbers')
bclaim('part 7, line 1: must alone', r'must alone:\s+' + N + r' credits', [m1['rounded']], start=s7 or 0)
bclaim('part 7, line 1: must and should', r'must and should:\s+' + N + r' credits', [ms['rounded']], start=s7 or 0)
bclaim('part 7, line 1: all three tiers', r'all three tiers:\s+' + N + r' credits', [all3['rounded']], start=s7 or 0)
bclaim('part 7, line 2: supplied', r'supplied by Brandon \((?:recommended|decided by him on Dec 2, 2026)\):\s+' + N, [(0, 'by definition')], start=s7 or 0)
bclaim('part 7, line 2: one take', r'generated, one take of every track:\s+' + N, [R['music_one_take']], start=s7 or 0)
bclaim('part 7, line 2: two takes', r'generated, two takes of every track:\s+' + N, [R['music_two_takes']], start=s7 or 0)
s8, _ = bfind(r'^8\. For comparison only')
bclaim('part 8: open length, credits a call', r'\(' + N + r' credits a call whatever the length', [RULE(200)], start=s8 or 0)
for nm in ('must', 'must and should', 'all three tiers'):
    d = cum[nm]
    bclaim('part 8, %s: calls, rate, credits' % nm, r'^\s+' + nm + W + N + r' calls x ' + N + r' = ' + N + r' credits', [d['takes'], RULE(200), d['open_calls']], start=s8 or 0)
bclaim('part 8: cues dearer than an open call; of', r'costs more than one open-length call: ' + N + r' of ' + N, [R['over_open_call'], R['sfx_cues']])
s8b, _ = bfind(r'^8b\.')
bclaim('part 8b: head rates', r'no rounding, ' + N + r' a s\s+reported API rate, ' + N + r' a s', [RULE(40), (10, 'the reported rate')], start=s8b or 0)
for nm in ('must', 'must and should', 'all three tiers'):
    d = cum[nm]
    bclaim('part 8b, %s: budget rule, no rounding, reported rate' % nm, r'^\s+' + nm + W + N + W + N + W + N + r'\s*$',
           [d['effects'], (int(d['noround'] + 0.5), 'to the whole credit, half up; exact %s' % fmt(d['noround'])), (int(d['reported'] + 0.5), 'to the whole credit, half up; exact %s' % fmt(d['reported']))], start=s8b or 0)
s9, _ = bfind(r'^9\. The order of spending')
seen_b = []
if s9 is not None:
    for i in range(s9 + 1, len(bl)):
        m = re.match(r'^\s+((?:first take|take \d+ of the frequent sounds|take \d+), (?:must|should|could)|first batch\b.*?)' + W + N + W + N + W + N + r'\s*$', bl[i])
        if m:
            nm = m.group(1); seen_b.append(nm)
            mine = my_stage.get(nm); od = stages.get(nm)
            for gi, k in ((2, 'calls'), (3, 'credits'), (4, 'last')):
                add(BF, 'line %d' % (i + 1), 'part 9, %s: %s (from cues.tsv)' % (nm, {'last': 'running total'}.get(k, k)), m.group(gi), mine[k] if mine else '(no such step)', '' if mine else 'no such step when the takes of cues.tsv are staged by the rule', **({} if mine else {'verdict': 'differ'}))
                add(BF, 'line %d' % (i + 1), 'part 9, %s: %s (from ORDER.tsv)' % (nm, {'last': 'running total'}.get(k, k)), m.group(gi), od[k] if od else 0, '' if od else 'no such stage in ORDER.tsv: the table has a step that the list has not')
                covered[(BF, i + 1)].append((m.start(gi), m.end(gi)))
        m = re.match(r'^\s+reserve: second tries of failed sounds, last' + W + N + W + N + r'\s*$', bl[i])
        if m:
            add(BF, 'line %d' % (i + 1), 'part 9, the reserve line: credits', m.group(1), all3['reserve'], 'one quarter of the sound effects of all three tiers; part 6 of the same file prints this figure too')
            add(BF, 'line %d' % (i + 1), 'part 9, the reserve line: running total', m.group(2), all3['together'], 'sound effects and reserve; part 6 of the same file prints this figure too')
            for gi in (1, 2):
                covered[(BF, i + 1)].append((m.start(gi), m.end(gi)))
    for nm, d in my_stage.items():
        if nm not in seen_b:
            add(BF, 'part 9', 'a step of cues.tsv that the table does not have: ' + nm, '(no row)', d['calls'], 'calls %d, credits %d, running total %d' % (d['calls'], d['credits'], d['last']), verdict='differ')
if bfind(r'the first (two) paid calls are measured')[1]:
    bclaim('part 10: calls measured before the next, in words', r'the first (two) paid calls are measured', [NS('a rule the file proposes; the same as SOUND.md sections 3, 9.7 and 10.1')])
else:
    bclaim('part 10: calls measured before the next, in words', r'the (first) paid call is measured', [NS('a rule the file proposes; SOUND.md sections 3, 9.7 and 10.1 say the first two calls, before the third: the two files differ')])
# the scopes of a smaller number (the writer's PROPOSAL): the calls of ORDER.tsv whose tier column is in the tiers paid for
def scope(tiers):
    rows_ = [o for o in order if o['tier'] in tiers]
    cr_ = sum(int(o['credits']) for o in rows_)
    res = -(-cr_ // 4)
    fb = [o for o in order if o['stage'].startswith('first batch') and o['tier'] not in tiers]
    return {'calls': len(rows_), 'credits': cr_, 'reserve': res, 'rounded': -(-(cr_ + res) // 500) * 500, 'fb_calls': len(fb), 'fb_credits': sum(int(o['credits']) for o in fb)}
_sm, _ss, _sa = scope(('must',)), scope(('must', 'should')), scope(('must', 'should', 'could'))
_i9 = bfind(r'^\s+the number pays for')[0]
if _i9 is not None:
    for nm, sc in (('must', _sm), ('must and should', _ss), ('all three tiers', _sa)):
        bclaim('part 9, a number for %s: calls, credits, reserve, rounded up, first-batch calls outside, their credits (from the tier column of ORDER.tsv)' % nm,
               r'^\s+' + nm + W + N + W + N + W + N + W + N + r' \| ' + N + r' calls, ' + N + r' credits\s*$',
               [sc['calls'], sc['credits'], sc['reserve'], sc['rounded'], sc['fb_calls'], sc['fb_credits']], start=_i9)
_fb = [o for o in order if o['stage'].startswith('first batch')]
claim('10.2', 'first batch: its should calls; its calls', r'so ' + N + r' of its ' + N + r' calls are `should` sounds',
      [len([o for o in _fb if cues[o['id']]['tier'] == 'should']), len(_fb)], optional=True)
claim('10.2', 'a number for must: calls, credits, reserve; must and should; all', r'a number for must buys ' + N + r' calls, ' + N + r' credits, and a reserve of ' + N + r'; a number for must and should buys ' + N + r' calls, ' + N + r' credits, and a reserve of ' + N + r'; a number for all three tiers buys ' + N + r' calls, ' + N + r' credits, and a reserve of ' + N,
      [_sm['calls'], _sm['credits'], _sm['reserve'], _ss['calls'], _ss['credits'], _ss['reserve'], _sa['calls'], _sa['credits'], _sa['reserve']], optional=True)
claim('10.2', 'first-batch calls outside a number for must: calls, credits', r'its ' + N + r' calls of tier `should` \(' + N + r' credits\) come out of the reserve', [_sm['fb_calls'], _sm['fb_credits']], optional=True)
# ruling SND-23 (Dec 2, 1:51 PM MT): a number that pays for no tier whole buys the first batch first, out of the number itself
claim('10.2', 'a number that pays for no tier whole: the first batch, calls, credits', r'out of the number itself \(' + N + r' calls, ' + N + r' credits\)',
      [(bstage['calls'] if bstage else None, 'the lines of ORDER.tsv marked first batch, priced from cues.tsv'), (bstage['credits'] if bstage else None, 'the same')], optional=True)
if bfind(r'out of the number itself \(')[1]:
    bclaim('part 9: a number that pays for no tier whole: the first batch, calls, credits', r'out of the number itself \(' + N + r' calls, ' + N + r' credits\)',
           [bstage['calls'] if bstage else None, bstage['credits'] if bstage else None])
if bfind(r'a first number for the first batch alone')[1]:
    bclaim('part 9: first number for the first batch; its credits', r'a first number for the first batch alone, ' + N + r' credits \(its ' + N + r' credits rounded up\)',
           [-(-sum(int(o['credits']) for o in _fb) // 500) * 500, sum(int(o['credits']) for o in _fb)])

# ---------------------------------------------------------------- COUNTS.txt
if _sall['rows']:
    bclaim('part 5: the stingers: how many, seconds together', r'The stingers \(music, not effects[^)]*\): ' + N + r', ' + N + r' s together', [_sall['rows'], num(_sall['seconds'])])
    bclaim('part 5: the stingers supplied or cut', r'cut on the machine from the head or the end of a track: ' + N + r' credits', [(0, 'nothing is generated')])
    bclaim('part 5: the stingers generated: one take each; two takes', r'generated with the music, one take each: ' + N + r' credits; two takes: ' + N, [(_st1, STN), (_st2, STN)])
    bclaim('part 5: the shortest generated music', r'generated music is ' + N + r' s or longer', [PAGE])
    _ib, _mb = bfind(_EX)
    if _mb:
        bclaim('part 9: a number between two tiers, the example', _EX, _exvals(_mb.group(1)))
    else:
        add(BF, 'part 9', 'a number between two tiers, the example', '(the sentence was not found in this build)', None, verdict='not found')

CF = 'COUNTS.txt'
cl = open(os.path.join(folder, CF), encoding='utf-8').read().split('\n')
def cfind(regex, start=0):
    for i in range(start, len(cl)):
        m = re.search(regex, cl[i])
        if m:
            return i, m
    return None, None
PAIR = N + r' / ' + N
c2, _ = cfind(r'^2\. Things in the plan')
for g in calc.GROUPS:
    d = bg[g]
    i, m = cfind(r'^\s+' + g + r'\s+' + re.escape(GN[g]) + W + N + W + N + r' \| ' + PAIR + W + PAIR + W + PAIR)
    if m is None:
        add(CF, 'part 1', 'group %s' % g, '(the line was not found in this build)', None, verdict='not found'); continue
    vals = [d['cues'], d['takes'], d['must_cues'], d['must_takes_listed'], d['should_cues'], d['should_takes_listed'], d['could_cues'], d['could_takes_listed']]
    labs = ['cues', 'takes', 'must cues', 'must takes', 'should cues', 'should takes', 'could cues', 'could takes']
    for gi, (lab, v) in enumerate(zip(labs, vals), start=1):
        note = ''
        if 'takes' in lab and lab != 'takes':
            t = lab.split()[0]
            if d[t + '_takes_listed'] != d[t + '_takes_bought']:
                note = 'takes as listed in cues.tsv; as bought (the fourth and later takes of a must sound in should): %d' % d[t + '_takes_bought']
        add(CF, 'line %d' % (i + 1), 'part 1, group %s: %s' % (g, lab), m.group(gi), v, note)
i, m = cfind(r'all sound effects.*?' + N + W + N + r' \| ' + PAIR + W + PAIR + W + PAIR)
if m:
    vals = [R['sfx_cues'], R['sfx_takes'], bt['must']['cues'], bt['must']['takes_listed'], bt['should']['cues'], bt['should']['takes_listed'], bt['could']['cues'], bt['could']['takes_listed']]
    labs = ['cues', 'takes', 'must cues', 'must takes', 'should cues', 'should takes', 'could cues', 'could takes']
    for gi, (lab, v) in enumerate(zip(labs, vals), start=1):
        note = ''
        if lab in ('must takes', 'should takes'):
            t = lab.split()[0]
            note = 'takes as listed in cues.tsv; BUDGET.txt and SOUND.md 9.5 print the takes as bought: %d' % bt[t]['takes_bought']
        add(CF, 'line %d' % (i + 1), 'part 1, all sound effects: %s' % lab, m.group(gi), v, note)
i, m = cfind(r'music tracks \(in music\.tsv\)' + W + N + W + N + r' \| ' + N + W + N + W + N)
if m:
    for gi, (lab, v) in enumerate([('tracks', R['tracks']), ('takes', R['tracks']), ('must', mu['must']['tracks']), ('should', mu['should']['tracks']), ('could', mu['could']['tracks'])], start=1):
        add(CF, 'line %d' % (i + 1), 'part 1, music tracks: %s' % lab, m.group(gi), v)
i, m = cfind(r'loops: ' + N + r'; one-shots: ' + N + r'; cues that continue a cue of the Nov 27 list: ' + N + r'; cues with no reader row \(added by the writer\): ' + N)
if m:
    nor = sum(1 for c in sfx if not re.search(r'\b[A-Z]{3}:\d', c['from_rows']))
    for gi, (lab, v) in enumerate([('loops', R['loops']), ('one-shots', R['oneshots']), ('cues that continue a cue of the Nov 27 list', R['old_cue_cues']), ('cues with no reader row', nor)], start=1):
        add(CF, 'line %d' % (i + 1), 'part 1: %s' % lab, m.group(gi), v, 'cues.tsv: column old_cue not empty' if 'Nov' in lab else ('cues.tsv: column from_rows names no reader row' if 'reader' in lab else ''))
else:
    add(CF, 'part 1', 'the line of loops', '(the line was not found in this build)', None, verdict='not found')
for g in calc.GROUPS + ['all']:
    pat = (r'^\s+' + g + r'\s+' + re.escape(GN[g])) if g != 'all' else r'^\s+all'
    i, m = cfind(pat + W + N + W + N + W + N + W + N + W + N + W + N + r'\s*$', c2 or 0)
    if m is None:
        add(CF, 'part 2', 'group %s' % g, '(the line was not found in this build)', None, verdict='not found'); continue
    rr = [r for r in cov if g == 'all' or r['group'] == g]
    k = collections.Counter(r['kind'] for r in rr); a = collections.Counter(cov_class(r) for r in rr)
    for gi, (lab, v) in enumerate([('events', k['event']), ('members', k['member']), ('things', len(rr)), ('by rule', a['rule']), ('left out', a['left out']), ('no cue', a['nothing'])], start=1):
        add(CF, 'line %d' % (i + 1), 'part 2, group %s: %s' % (g, lab), m.group(gi), v)
c3, _ = cfind(r'^3\. Reader rows by reader')
if c3 is not None:
    for i in range(c3 + 1, len(cl)):
        m = re.match(r'^\s+([A-Z]{3})\s+(\w+)\s+' + N + r'\s*$', cl[i])
        if m:
            code, reader = m.group(1), m.group(2)
            p = os.path.join(os.path.dirname(os.path.abspath(folder.rstrip('/'))), reader, 'events.tsv')
            p2 = os.path.join('/home/user/workspace/dk_decisions/round7', reader, 'events.tsv')
            mine = None; note = 'the readers\' sheets are not among the four lists'
            for q in (p2,):
                if os.path.exists(q):
                    with open(q, encoding='utf-8', newline='') as fh:
                        mine = sum(1 for _ in fh) - 1
                    note = 'rows of %s as it stands now (the writer works from a copy it took earlier, so a later sheet may be longer)' % q
            add(CF, 'line %d' % (i + 1), 'part 3, reader rows: %s' % code, m.group(3), mine, note)

# ---------------------------------------------------------------- tokens of SOUND.md not yet handled
TOK = re.compile(r'\d+(?:,\d{3})*(?:\.\d+)?')
SECTION_KEYS = set(m_.group(1) for m_ in (re.match(r'^#{1,4} (\d+(?:\.\d+)?)\.? ', x) for x in open(os.path.join(folder, 'SOUND.md'), encoding='utf-8').read().split('\n')) if m_)
def classify(ln, m):
    a, b = m.start(), m.end()
    before = ln[max(0, a - 40):a]; after = ln[b:b + 30]; tok = m.group(0)
    if re.match(r'^#{1,4} ', ln):
        return 'heading'
    # a digit inside the name of a commit (a word of hex digits after the word commit)
    for mm in re.finditer(r'commit ([0-9a-f]{7,40})\b', ln):
        if mm.start(1) <= a and b <= mm.end(1):
            return 'the name of a commit'
    # the number of a section of this file after the word of: the first batch of 10.4, the figures of 9.5
    if re.match(r'^\d+\.\d+$', tok) and tok in SECTION_KEYS and re.search(r'(of|in|at|under) $', before) and not re.match(r'^ ?(s\b|seconds|credits|dB|LUFS|%)', after):
        return 'reference to a place'
    # the states of a section of the plan, in a row: states 2, 9, 10, 11 and 12
    if re.search(r'states (\d+(, | and ))*$', before):
        return 'reference to a place'
    if a > 0 and re.match(r'[A-Z]', ln[a - 1]) and (a < 2 or not ln[a - 2].isalpha()) and re.match(r'^\d{3}$', tok):
        return 'the ID of a sound'
    if a > 0 and ln[a - 1] in 'BSWM' and (a < 2 or not ln[a - 2].isalnum()) and re.match(r'^\d$', tok):
        return 'the kit code of an attack'
    if re.match(r'^\d+\.\d+$', tok) and tok in SECTION_KEYS and before.endswith('(') and re.match(r'^, point \d+\)', after):
        return 'reference to a place'
    if tok == '3' and before.endswith('MP') and not before[-3:-2].isalnum():
        return 'the name of a file format'
    if re.match(r'^\d+\.\d+$', tok) and tok in SECTION_KEYS and before.endswith('(') and re.match(r'^[;)]', after):
        return 'reference to a place'
    if a < 4 and re.match(r'^\d+\. ', ln):
        return 'list number'
    # inside a link target
    for mm in re.finditer(r'\]\([^)]*\)', ln):
        if mm.start() <= a < mm.end():
            return 'url'
    if re.search(r'https?://\S*$', before):
        return 'url'
    # inside code marks
    ticks = ln[:a].count('`')
    if ticks % 2 == 1:
        return 'words of a page or a file, in code marks'
    if re.search(r'(Dec|Nov|March|Jan|Feb|Oct)\.? $', before) or re.search(r'(Dec|Nov|March) \d{1,2}, $', before) or re.match(r'^20\d\d$', tok.replace(',', '')) and re.search(r'\d, $', before):
        return 'date'
    if re.search(r'20\d\d-(\d\d-)?$', before) or re.match(r'^-\d\d-\d\d', after):
        return 'date'
    if re.search(r'\(UI$', before) or re.search(r'\(UI\d+-$', before) or re.search(r'\(\d+(\.\d+)?(, \d+(\.\d+)?)*$', before + tok) and re.match(r'^(, \d+(\.\d+)?)*\)', after):
        return 'reference to a place'
    if re.search(r'(named in|breaks|gaps of|in) $', before) and re.match(r'^\d+\.\d+$', tok):
        return 'reference to a place'
    if re.match(r'^:\d\d', after) or re.search(r'\d:$', before) or re.match(r'^ ?(AM|PM)', after):
        return 'time of day'
    if re.search(r'(section|Section|sections|part|point|rule|rule of|fault|rows?|entry|line|lines|Line|Screen|Screens|Weapon|step|stop|\bLA|land|lands|Land|level|S|W|UI\d*-|EN\d*-|LR|stops) ?$', before) or re.search(r'\((\d+(\.\d+)?, )*$', before) and re.match(r'^(, \d+(\.\d+)?)*\)', after) or re.search(r'(and|to|,) $', before) and re.search(r'(section|lines?|Screens?|rows|points?|lands) [\d., and to]*$', before):
        return 'reference to a place'
    return 'not handled'
tokens = []
TARGET = ['1', '3', '4.3', '5.1', '5.2', '5.3', '6', '7', '8', '9', '9.1', '9.2', '9.3', '9.4', '9.5', '9.6', '9.7', '10', '10.1', '10.2', '10.3', '10.4', '11', '11.1', '11.2', '11.3']
for key in TARGET:
    sl = sec_text(key)
    for n, ln in sl:
        if key == '8' and n > sl[0][0] + 3:
            break                      # the head lines of section 8 only; its tables are checked in lists.py
        if key == '7' and ln.startswith('| S'):
            # the table row: only the cells covered above are counts; the rest is description
            continue
        for m in TOK.finditer(ln):
            if any(s <= m.start() and m.end() <= e for s, e in covered.get((MD, n), [])):
                cls = 'checked'
            else:
                cls = classify(ln, m)
            tokens.append((key, n, m.group(0), cls, ln[max(0, m.start() - 50):m.end() + 30].replace('\t', ' ')))
for key, n, tok, cls, ctx in tokens:
    if cls == 'not handled':
        add(MD, 'section %s, line %d' % (key, n), 'a number this script has no check for: ...%s...' % ctx, tok, None, 'to be looked at by hand', verdict='not handled')

# ---------------------------------------------------------------- write
os.makedirs(outdir, exist_ok=True)
def clean(s):
    return str(s).replace('\t', ' ').replace('\n', ' ').replace('\r', ' ')
with open(os.path.join(outdir, 'numbers.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('file\tplace\twhat\tprinted\tmine\tverdict\tnote\n')
    for r in rows:
        fh.write('\t'.join(clean(r[k]) for k in ('file', 'place', 'what', 'printed', 'mine', 'verdict', 'note')) + '\n')
with open(os.path.join(outdir, 'numbers_tokens.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('section\tline\ttoken\thow_handled\tcontext\n')
    for t in tokens:
        fh.write('\t'.join(clean(x) for x in t) + '\n')
vc = collections.Counter(r['verdict'] for r in rows)
tc = collections.Counter(t[3] for t in tokens)
with open(os.path.join(outdir, 'numbers_summary.txt'), 'w', encoding='utf-8') as fh:
    fh.write('numbers.tsv rows: %d\n' % len(rows))
    for k in ('agree', 'differ', 'no source', 'not found', 'not handled'):
        fh.write('  %-12s %d\n' % (k, vc.get(k, 0)))
    fh.write('by file and verdict:\n')
    for (f, v), n in sorted(collections.Counter((r['file'], r['verdict']) for r in rows).items()):
        fh.write('  %-10s %-12s %d\n' % (f, v, n))
    fh.write('numeric tokens of the sections of SOUND.md read by this script: %d\n' % len(tokens))
    for k, v in sorted(tc.items()):
        fh.write('  %-45s %d\n' % (k, v))
print(open(os.path.join(outdir, 'numbers_summary.txt')).read())
