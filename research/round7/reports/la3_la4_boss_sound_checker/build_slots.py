#!/usr/bin/env python3
# Builds slots.tsv and COUNTS.txt from la3_rows.py and (when it exists) la4_rows.py,
# checked against events.at-start.tsv (the copy of the reader's sheet taken at the start).
# Written by /root/la3_la4_boss_sound_checker, Dec 2, 2026. No ElevenLabs call; no credit is spent.
import csv, importlib, os, re, subprocess, sys, collections

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
sys.path.insert(0, HERE)

SHEET = 'events.at-start.tsv'
LANDS = [('LA3', 'la3_rows', 'LA3-blighted-mire.md'), ('LA4', 'la4_rows', 'LA4-scorched-wastes.md')]
CARD_DIR = '/tmp/lead_cite/tree/game-plan/boss-cards/'
KINDS = ['ok', 'move', 'reword', 'length', 'gap']
COLS = ['event', 'card_file', 'card_line', 'verdict', 'right_when', 'right_sounds_like', 'right_length_s', 'reason']

rows = list(csv.reader(open(SHEET, encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE))
head, body = rows[0], rows[1:]
ix = {n: i for i, n in enumerate(head)}
B = [r for r in body if r[ix['group']] == 'B']

def card_names(card_file):
    names = []
    for line in open(CARD_DIR + card_file, encoding='utf-8'):
        m = re.match(r'^### (.+?) \(', line)
        if m:
            names.append(m.group(1))
    return names

errors = []
out = []
report = []
total_missing = 0
verdict_kinds = collections.Counter()
verdict_strings = collections.Counter()
lands_done = []

for land, modname, card_file in LANDS:
    if not os.path.exists(modname + '.py'):
        report.append('%s: not checked yet (no %s.py)' % (land, modname))
        continue
    mod = importlib.import_module(modname)
    names = card_names(card_file)
    lands_done.append(land)
    # reader rows to check: own rows of each card, and family members of each card
    own = {}      # event -> card name
    fam = {}      # (event, member name) -> card name
    for r in B:
        ev, ref, members = r[ix['event']], r[ix['plan_ref']], r[ix['members']].strip()
        if ref.startswith('ENEMIES-bosses.md'):
            continue  # the 22 shared rows of the fight frame: not checked
        if members:
            for m in members.split('; '):
                mm = re.match(r'^(.*) \((.+), (LA\d)\)$', m)
                if mm and mm.group(3) == land and mm.group(2) in names:
                    fam[(ev, mm.group(1))] = mm.group(2)
        else:
            for n in names:
                if ev.startswith(n + ' (' + land + ')'):
                    own[ev] = n
    seen_own = collections.Counter()
    seen_fam = collections.Counter()
    per_card = {n: collections.Counter() for n in names}
    for (key, card_line, verdict, right_when, right_like, right_len, reason) in mod.ROWS:
        cells = [key, card_file, card_line, verdict, right_when, right_like, right_len, reason]
        for c in cells:
            if '\t' in c or '\n' in c or '"' in c:
                errors.append('bad character in a cell of ' + key)
            try:
                c.encode('ascii')
            except UnicodeEncodeError:
                errors.append('non-ASCII in a cell of ' + key)
        parts = verdict.split('+')
        for p in parts:
            if p not in KINDS:
                errors.append('unknown verdict %s in %s' % (verdict, key))
        if key.startswith('GAP: '):
            n = key[5:]
            if n not in names:
                errors.append('gap row names no card of %s: %s' % (land, key))
            else:
                per_card[n]['gap rows'] += 1
            if verdict != 'gap':
                errors.append('gap row with another verdict: ' + key)
            event = key
        elif key.startswith('family '):
            hits = [ev for ev in {k[0] for k in fam} if ev.startswith(key + ':')]
            mm = re.match(r'^member `([^`]+)`', reason)
            if len(hits) != 1 or not mm or (hits[0], mm.group(1)) not in fam:
                errors.append('family row not found on the sheet: %s / %s' % (key, reason[:40]))
                continue
            event = hits[0]
            seen_fam[(event, mm.group(1))] += 1
            per_card[fam[(event, mm.group(1))]]['family members checked'] += 1
        else:
            if key not in own:
                errors.append('event not on the sheet for %s: %s' % (land, key))
                continue
            event = key
            seen_own[event] += 1
            per_card[own[event]]['own rows checked'] += 1
        if 'gap' not in parts:
            for p in parts:
                verdict_kinds[p] += 1
        else:
            verdict_kinds['gap'] += 1
        verdict_strings[verdict] += 1
        if verdict != 'ok' and verdict != 'gap' and not (right_when or right_like or right_len):
            errors.append('no right_ cell for a not-ok row: ' + key)
        out.append([event, card_file, card_line, verdict, right_when, right_like, right_len, reason])
    missing = [e for e in own if seen_own[e] == 0] + ['%s / %s' % k for k in fam if seen_fam[k] == 0]
    twice = [e for e in own if seen_own[e] > 1] + ['%s / %s' % k for k in fam if seen_fam[k] > 1]
    total_missing += len(missing)
    report.append('%s, %s: cards read %d; reader rows of these cards on the sheet %d (own %d, family members %d); checked %d; gap rows %d'
                  % (land, card_file, len(names), len(own) + len(fam), len(own), len(fam),
                     sum(seen_own.values()) + sum(seen_fam.values()),
                     sum(per_card[n]['gap rows'] for n in names)))
    for n in names:
        on_sheet = sum(1 for e in own if own[e] == n) + sum(1 for k in fam if fam[k] == n)
        c = per_card[n]
        report.append('  %-34s on the sheet %2d; checked %2d (own %2d, family %2d); gap rows %d'
                      % (n, on_sheet, c['own rows checked'] + c['family members checked'],
                         c['own rows checked'], c['family members checked'], c['gap rows']))
    report.append('  missing from slots.tsv: %d %s' % (len(missing), '; '.join(missing)))
    report.append('  checked twice: %d %s' % (len(twice), '; '.join(twice)))

if errors:
    print('ERRORS'); print('\n'.join(errors)); sys.exit(1)

with open('slots.tsv', 'w', encoding='ascii', newline='') as f:
    f.write('\t'.join(COLS) + '\n')
    for r in out:
        f.write('\t'.join(r) + '\n')

now = subprocess.run(['date', '+%-I:%M %p MT, %b %-d, %Y'], env={'TZ': 'America/Boise'}, capture_output=True, text=True).stdout.strip()
lines = []
lines.append('COUNTS of slots.tsv, made by build_slots.py at ' + now + ' (clock read). All figures MEASURED by this script.')
lines.append('Sheet checked: events.at-start.tsv, %d data rows, %d of group B (copy of the reader\'s sheet taken at the start).' % (len(body), len(B)))
lines.append('Lands done: ' + ', '.join(lands_done))
lines.append('')
lines += report
lines.append('')
lines.append('Rows in slots.tsv: %d (reader rows checked %d, gap rows %d)' % (len(out), len(out) - verdict_strings['gap'], verdict_strings['gap']))
lines.append('Reader rows of these cards missing from slots.tsv, all lands done: %d (must be 0)' % total_missing)
lines.append('')
lines.append('Verdicts by kind (a row with two verdicts counts once under each):')
for k in KINDS:
    lines.append('  %-7s %d' % (k, verdict_kinds[k]))
lines.append('Rows by verdict cell:')
for v, n in sorted(verdict_strings.items(), key=lambda t: (-t[1], t[0])):
    lines.append('  %-14s %d' % (v, n))
checked = len(out) - verdict_strings['gap']
lines.append('Reader rows with a verdict other than ok: %d of %d' % (checked - verdict_strings['ok'], checked))
lines.append('')
lines.append('A family row of the reader has one slots.tsv row for each member of these cards; the member stands first in the reason cell.')
lines.append('Not checked, as the task says: group L, and the 22 rows whose plan_ref starts with ENEMIES-bosses.md (the fight frame).')
open('COUNTS.txt', 'w', encoding='ascii').write('\n'.join(lines) + '\n')
print('\n'.join(lines))
