#!/usr/bin/env python3
# Builds slots.tsv and COUNTS.txt from the verdict data files.
# /root/la1_la2_boss_sound_checker, Dec 2, 2026. No network, no ElevenLabs call.
# Usage: python3 build_slots.py            (all lands whose data file exists)
import csv, os, sys, importlib, subprocess
from collections import Counter, OrderedDict

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
SHEET = 'events.at-start.tsv'
LANDS = [('LA1', 'slots_data_la1', 'boss-cards/LA1-borderland-keep.md'),
         ('LA2', 'slots_data_la2', 'boss-cards/LA2-blackwood-weald.md')]
COLS = ['event', 'card_file', 'card_line', 'verdict', 'right_when',
        'right_sounds_like', 'right_length_s', 'reason']
KINDS = ['ok', 'move', 'reword', 'length', 'gap']

rows = list(csv.reader(open(SHEET, encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE))
head, body = rows[0], rows[1:]
ix = {h: i for i, h in enumerate(head)}
B = [r for r in body if r[ix['group']] == 'B']

def card_of(event):
    return event.split(': ')[0]

# reader rows that fall to this checker
own_rows = OrderedDict()      # (card, cue) -> event
fam_rows = OrderedDict()      # (famkey, member, card) -> event
for r in B:
    ev = r[ix['event']]
    c = card_of(ev)
    if c.endswith('(LA1)') or c.endswith('(LA2)'):
        own_rows[(c, ev[len(c) + 2:])] = ev
    elif ev.startswith('family '):
        famkey = ev[len('family '):].split(':')[0]
        for m in r[ix['members']].split('; '):
            m = m.strip()
            if m.endswith(', LA1)') or m.endswith(', LA2)'):
                cue, rest = m.rsplit(' (', 1)
                name, land = rest[:-1].rsplit(', ', 1)
                fam_rows[(famkey, cue, name + ' (' + land + ')')] = ev

out, seen_own, seen_fam, done_lands = [], set(), set(), []
errors = []
for land, mod, card_file in LANDS:
    if not os.path.exists(mod + '.py'):
        continue
    done_lands.append(land)
    data = importlib.import_module(mod)
    for kind, card, key, line, verdict, when, sl, ln, reason in data.ROWS:
        if kind == 'own':
            if (card, key) not in own_rows:
                errors.append('no reader row: %s: %s' % (card, key)); continue
            ev = own_rows[(card, key)]; seen_own.add((card, key))
        elif kind == 'fam':
            fk, member = key.split('|', 1)
            if (fk, member, card) not in fam_rows:
                errors.append('no family member: %s %s %s' % (fk, member, card)); continue
            ev = fam_rows[(fk, member, card)]; seen_fam.add((fk, member, card))
        else:
            ev = 'GAP: ' + card
        for part in verdict.split('+'):
            if part not in KINDS:
                errors.append('bad verdict %s in %s' % (verdict, key))
        if verdict == 'ok' and (when or sl or ln):
            errors.append('ok row with a right_ cell: %s' % key)
        if 'move' in verdict and not when:
            errors.append('move without right_when: %s' % key)
        if 'reword' in verdict and not sl:
            errors.append('reword without right_sounds_like: %s' % key)
        if 'length' in verdict and not ln:
            errors.append('length without right_length_s: %s' % key)
        verdict = '+'.join(sorted(verdict.split('+'), key=KINDS.index))
        if kind == 'gap' and not (sl and ln):
            errors.append('gap without sounds_like or length: %s' % key)
        row = [ev, card_file, line, verdict, when, sl, ln, reason]
        for cell in row:
            if '\t' in cell or '\n' in cell or '"' in cell:
                errors.append('tab, break or double quote in a cell: %s' % key)
            try:
                cell.encode('ascii')
            except UnicodeEncodeError:
                errors.append('not ASCII: %s' % key)
        out.append((land, kind, card, row))

def land_of(card):
    return card[-4:-1]

missing_own = [k for k in own_rows if land_of(k[0]) in done_lands and k not in seen_own]
missing_fam = [k for k in fam_rows if land_of(k[2]) in done_lands and k not in seen_fam]
dupes = [k for k, v in Counter((r[0], r[7][:60]) for _, _, _, r in out).items() if v > 1]
if dupes:
    errors.append('duplicate rows: %s' % dupes[:3])
if errors:
    print('ERRORS (%d):' % len(errors))
    for e in errors[:40]:
        print('  ' + e)
    sys.exit(1)

with open('slots.tsv', 'w', encoding='utf-8', newline='') as f:
    f.write('\t'.join(COLS) + '\n')
    for _, _, _, row in out:
        f.write('\t'.join(row) + '\n')

clock = subprocess.run(['date', '+%-I:%M %p'], capture_output=True, text=True,
                       env=dict(os.environ, TZ='America/Boise')).stdout.strip()
L = []
L.append('COUNTS of slots.tsv, made by build_slots.py at %s MT, Dec 2, 2026. Every figure MEASURED by this script.' % clock)
L.append('Sheet checked: events.at-start.tsv (copy of the reader sheet taken at the start), %d rows, %d of group B.' % (len(body), len(B)))
L.append('Lands done: %s. Card files read whole: %d. Cards read: %d.' % (
    ', '.join(done_lands), len(done_lands), len({c for l, k, c, r in out})))
L.append('')
L.append('Rows of slots.tsv: %d (header not counted).' % len(out))
chk = [o for o in out if o[1] != 'gap']
L.append('Reader rows checked: %d (own rows %d, family rows by member %d). Gap rows added: %d.' % (
    len(chk), sum(1 for o in chk if o[1] == 'own'), sum(1 for o in chk if o[1] == 'fam'),
    sum(1 for o in out if o[1] == 'gap')))
L.append('Reader rows of these cards that are missing from slots.tsv: %d (own %d, family members %d).' % (
    len(missing_own) + len(missing_fam), len(missing_own), len(missing_fam)))
for k in missing_own + missing_fam:
    L.append('  MISSING: ' + ' | '.join(k))
L.append('Different family rows of the sheet touched: %d.' % len({o[3][0] for o in chk if o[1] == 'fam'}))
L.append('')
L.append('A family row is checked once for each member cue of these cards; the member is named at the start of the reason cell.')
L.append('')
for land in done_lands + (['ALL'] if len(done_lands) > 1 else []):
    sel = [o for o in out if land == 'ALL' or o[0] == land]
    L.append('== %s ==' % land)
    L.append('card | own rows checked | family members checked | gap rows | not ok among checked')
    cards = list(OrderedDict.fromkeys(o[2] for o in sel))
    for c in cards if land != 'ALL' else []:
        cs = [o for o in sel if o[2] == c]
        L.append('%s | %d | %d | %d | %d' % (
            c, sum(1 for o in cs if o[1] == 'own'), sum(1 for o in cs if o[1] == 'fam'),
            sum(1 for o in cs if o[1] == 'gap'),
            sum(1 for o in cs if o[1] != 'gap' and o[3][3] != 'ok')))
    L.append('total | %d | %d | %d | %d' % (
        sum(1 for o in sel if o[1] == 'own'), sum(1 for o in sel if o[1] == 'fam'),
        sum(1 for o in sel if o[1] == 'gap'),
        sum(1 for o in sel if o[1] != 'gap' and o[3][3] != 'ok')))
    L.append('verdict cells as written (rows):')
    for v, n in sorted(Counter(o[3][3] for o in sel).items(), key=lambda x: (-x[1], x[0])):
        L.append('  %s: %d' % (v, n))
    L.append('verdicts by kind (a row with two kinds counts once in each):')
    kc = Counter(p for o in sel for p in o[3][3].split('+'))
    for k in KINDS:
        L.append('  %s: %d' % (k, kc.get(k, 0)))
    L.append('')
L.append('Rule of length used (PROPOSAL of the checker): a tell, a travel, a hold, an opening and a death are held against the time the card or its kit card gives, and flagged when off by more than a third. A blow, a burst or a release on a damage beat of 0.10 to 0.4 s is not flagged for its tail: its first transient lands on the beat and the tail rings into the recovery that follows.')
open('COUNTS.txt', 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print('\n'.join(L))
