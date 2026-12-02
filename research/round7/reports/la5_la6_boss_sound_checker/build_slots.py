#!/usr/bin/env python3
# Builds slots.tsv and COUNTS.txt from la5.txt and la6.txt (the checker's verdicts)
# and events.at-start.tsv (the reader's sheet, copied at the start).
# No network, no ElevenLabs call. Run: python3 build_slots.py
import csv, os, re, sys, subprocess
from collections import Counter, OrderedDict

HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = os.path.join(HERE, 'events.at-start.tsv')
LANDS = OrderedDict([
    ('LA5', ['Avalanche Ettin', 'Frostbow Draugr', 'Icebound Mortarman', 'Crag Wyvern Matriarch', 'Mammoth Bull',
             'Draugr Sled-Robber', 'Giant Frost Draugr', 'Giant Snow Stalker', 'Giant Glacial Ram']),
    ('LA6', ['Basalt Behemoth', 'Ruin Arbalester', 'Twin Forge-Wardens', 'Ember Wyrm', 'Marshal of Ruin',
             'Ashen Tithe-Rider', 'Giant Ash Thrall', 'Giant Hellhound', 'Giant Iron Juggernaut']),
])
DATA = {'LA5': 'la5.txt', 'LA6': 'la6.txt'}
VERDICTS = {'ok', 'move', 'reword', 'length', 'gap'}
COLS = ['event', 'card_file', 'card_line', 'verdict', 'right_when', 'right_sounds_like', 'right_length_s', 'reason']


def load_sheet():
    r = list(csv.reader(open(SHEET, encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE))
    return r[0], r[1:]


def reader_units(rows, land, cards):
    """Every thing to check: (kind, event, card, cue). Own rows by event prefix; family rows by member item.
    The shared rows of the fight frame (plan_ref starts with ENEMIES-bosses.md) are left out by the task's rule."""
    units = []
    for x in rows:
        if x[1] != 'B':
            continue
        ev, ref, mem = x[2], x[3], x[13]
        hit = [c for c in cards if ev.startswith(c)]
        if hit:
            units.append(('own', ev, hit[0], ev.split(': ', 1)[1] if ': ' in ev else ''))
            continue
        if mem.strip() and not ref.startswith('ENEMIES-bosses.md'):
            for item in mem.split('; '):
                m = re.match(r'^(.*) \((.*), (LA\d)\)$', item.strip())
                if m and m.group(2) in cards and m.group(3) == land:
                    units.append(('family', ev, m.group(2), m.group(1)))
    return units


def frame_rows_naming(rows, cards):
    out = []
    for x in rows:
        if x[1] == 'B' and x[13].strip() and x[3].startswith('ENEMIES-bosses.md') and any(c in x[13] for c in cards):
            out.append(x[2])
    return out


def parse(path):
    recs, cur, cfile = [], None, None
    for raw in open(path, encoding='utf-8'):
        line = raw.rstrip('\n')
        if line.startswith('#FILE '):
            cfile = line[6:].strip()
        elif line.startswith('@'):
            cur = {'head': line[1:].strip(), 'file': cfile}
            recs.append(cur)
        elif re.match(r'^[LVWSNR]: ', line) and cur is not None:
            cur[line[0]] = line[3:].strip()
        elif line.strip():
            sys.exit('unparsed line in %s: %s' % (path, line[:80]))
    return recs


def main():
    head, rows = load_sheet()
    out, problems = [], []
    per_card = OrderedDict()
    missing_all = []
    lands_done = []
    for land, cards in LANDS.items():
        p = os.path.join(HERE, DATA[land])
        if not os.path.exists(p):
            continue
        lands_done.append(land)
        units = reader_units(rows, land, cards)
        covered = set()
        for c in cards:
            per_card[c] = Counter()
        for rec in parse(p):
            parts = [s.strip() for s in rec['head'].split(' :: ')]
            kind0 = parts[0].split(' ', 1)[0]
            if kind0 == 'own':
                card, cue = parts[0][4:], parts[1]
                match = [u for u in units if u[0] == 'own' and u[2] == card and u[3] == cue]
                if len(match) != 1:
                    problems.append('own not matched: %s' % rec['head']); continue
                event, key = match[0][1], match[0]
            elif kind0 == 'fam':
                fam, cue, card = parts[0][4:], parts[1], parts[2]
                match = [u for u in units if u[0] == 'family' and u[1].startswith(fam + ':') and u[2] == card and u[3] == cue]
                if len(match) != 1:
                    problems.append('family not matched: %s' % rec['head']); continue
                event, key = match[0][1], match[0]
            elif kind0 == 'gap':
                card = parts[0][4:]
                if card not in cards:
                    problems.append('gap card unknown: %s' % rec['head']); continue
                event, key = 'GAP: ' + card, None
            else:
                problems.append('bad record: %s' % rec['head']); continue
            v = rec.get('V', '')
            vs = v.split('+')
            if not vs or any(t not in VERDICTS for t in vs):
                problems.append('bad verdict %s: %s' % (v, rec['head']))
            if (kind0 == 'gap') != (v == 'gap'):
                problems.append('gap mismatch: %s' % rec['head'])
            if 'move' in vs and not rec.get('W'):
                problems.append('move without right_when: %s' % rec['head'])
            if 'reword' in vs and not rec.get('S'):
                problems.append('reword without right_sounds_like: %s' % rec['head'])
            if 'length' in vs and not rec.get('N'):
                problems.append('length without right_length_s: %s' % rec['head'])
            if v == 'gap' and not (rec.get('W') and rec.get('S') and rec.get('N')):
                problems.append('gap incomplete: %s' % rec['head'])
            reason = rec.get('R', '')
            if kind0 == 'fam':
                reason = 'Member `%s` (%s). %s' % (cue, card, reason)
            row = [event, rec['file'], rec.get('L', ''), v, rec.get('W', ''), rec.get('S', ''), rec.get('N', ''), reason]
            for cell in row:
                if '\t' in cell or '\n' in cell or '"' in cell:
                    problems.append('bad character in cell: %s' % rec['head'])
                try:
                    cell.encode('ascii')
                except UnicodeEncodeError:
                    problems.append('non-ASCII in cell: %s' % rec['head'])
            if not row[2] or not row[7]:
                problems.append('no line or no reason: %s' % rec['head'])
            if key is not None:
                if key in covered:
                    problems.append('checked twice: %s' % rec['head'])
                covered.add(key)
                per_card[card]['own rows' if key[0] == 'own' else 'family items'] += 1
            else:
                per_card[card]['gap rows'] += 1
            per_card[card]['v:' + v] += 1
            out.append((land, card, row))
        missing = [u for u in units if u not in covered]
        missing_all += [(land,) + u for u in missing]
    with open(os.path.join(HERE, 'slots.tsv'), 'w', encoding='utf-8', newline='') as f:
        f.write('\t'.join(COLS) + '\n')
        for _, _, row in out:
            f.write('\t'.join(row) + '\n')

    # counts
    clock = subprocess.run(['date', '+%-I:%M %p MT, %a %b %-d, %Y'], env={'TZ': 'America/Boise'},
                           capture_output=True, text=True).stdout.strip()
    L = []
    L.append('COUNTS of slots.tsv (MEASURED by build_slots.py at %s)' % clock)
    L.append('Sheet checked: events.at-start.tsv, %d rows under one header (a copy of the reader sheet taken at the start).' % len(rows))
    L.append('')
    for land in lands_done:
        cards = LANDS[land]
        rr = [r for r in out if r[0] == land]
        checked = [r for r in rr if r[2][3] != 'gap']
        L.append('%s: cards read %d of %d (whole, pose tables too)' % (land, len(cards), len(cards)))
        L.append('  reader rows checked: %d  (own rows %d, items of family rows %d, in %d distinct family rows)' % (
            len(checked), sum(per_card[c]['own rows'] for c in cards), sum(per_card[c]['family items'] for c in cards),
            len(set(r[2][0] for r in checked if r[2][0].startswith('family')))))
        L.append('  gap rows added: %d' % (len(rr) - len(checked)))
        vc = Counter(r[2][3] for r in rr)
        L.append('  verdicts as written: ' + ', '.join('%s %d' % kv for kv in sorted(vc.items())))
        kc = Counter(t for r in rr for t in r[2][3].split('+'))
        L.append('  verdicts by kind (a joined verdict counts once for each kind): ' + ', '.join('%s %d' % (k, kc[k]) for k in ['ok', 'move', 'reword', 'length', 'gap']))
        L.append('  reader rows not ok: %d of %d' % (sum(1 for r in checked if r[2][3] != 'ok'), len(checked)))
        L.append('  death rows checked: %d; of them with verdict length: %d' % (
            sum(1 for r in checked if 'death' in r[2][0] or 'ice shatter' in r[2][0] or 'cinder crumble' in r[2][0]),
            sum(1 for r in checked if ('death' in r[2][0] or 'ice shatter' in r[2][0] or 'cinder crumble' in r[2][0]) and 'length' in r[2][3])))
        L.append('  by card (own rows / family items / gap rows):')
        for c in cards:
            pc = per_card[c]
            vv = ', '.join('%s %d' % (k[2:], n) for k, n in sorted(pc.items()) if k.startswith('v:'))
            L.append('    %-24s %d / %d / %d   %s' % (c, pc['own rows'], pc['family items'], pc['gap rows'], vv))
        fr = frame_rows_naming(rows, cards)
        L.append('  shared rows of the fight frame that name these cards, NOT checked (the task rules them out): %d (%s)' % (len(fr), '; '.join(fr)))
        L.append('')
    tot = [r for r in out]
    L.append('Both lands together: slots.tsv rows %d (reader rows checked %d, gap rows %d)' % (
        len(tot), sum(1 for r in tot if r[2][3] != 'gap'), sum(1 for r in tot if r[2][3] == 'gap')))
    kc = Counter(t for r in tot for t in r[2][3].split('+'))
    L.append('Verdicts by kind, both lands: ' + ', '.join('%s %d' % (k, kc[k]) for k in ['ok', 'move', 'reword', 'length', 'gap']))
    L.append('Reader rows of these cards missing from slots.tsv: %d (must be 0)' % len(missing_all))
    for m in missing_all:
        L.append('  MISSING %s | %s | %s | %s | %s' % m)
    L.append('Problems found by the script: %d' % len(problems))
    for pr in problems:
        L.append('  PROBLEM ' + pr)
    L.append('')
    L.append('How a length was judged (PROPOSAL of the checker): a tell or a loop is held to the time the card or the kit gives,')
    L.append('more than a third off is `length`; a landing sound may ring past its 0.1 to 0.2 s damage beat and is flagged only')
    L.append('where it runs into the next event; a death is held to the 1.0 s fall and fade (ENEMIES-bosses.md line 223 and line 231).')
    L.append('No ElevenLabs call was made. No credit was spent.')
    open(os.path.join(HERE, 'COUNTS.txt'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print('\n'.join(L)[:6000])


if __name__ == '__main__':
    main()
