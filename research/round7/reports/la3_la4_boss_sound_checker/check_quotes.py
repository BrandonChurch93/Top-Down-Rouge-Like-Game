#!/usr/bin/env python3
# Checks that every span in code marks in the LA4 reason cells stands in a source file or on the sheet.
# Written by /root/la3_la4_boss_sound_checker, Dec 2, 2026. Reads only.
import re, collections, la4_rows
T = '/tmp/lead_cite/tree/game-plan/'
src = ''
for p in [T + 'boss-cards/LA4-scorched-wastes.md', T + 'ENEMIES-bosses.md', T + 'ENEMIES-behaviours.md', 'events.at-start.tsv']:
    src += open(p, encoding='utf-8').read().replace('`', '').replace('**', '') + '\n'
bad = []; n = 0
kinds = collections.Counter(); cells = collections.Counter()
for (key, line, verdict, rw, rl, rlen, reason) in la4_rows.ROWS:
    cells[verdict] += 1
    for p in verdict.split('+'):
        kinds[p] += 1
    for span in re.findall(r'`([^`]+)`', reason + ' ' + rw):
        for part in span.split(' ... '):
            n += 1
            if part.strip() not in src:
                bad.append((key[-30:], part))
print('LA4 spans checked', n, 'not found', len(bad))
for b in bad[:40]:
    print('  ', b[0], '|', b[1][:120])
print('LA4 verdicts by kind', dict(kinds))
print('LA4 rows by verdict cell', dict(cells))
print('LA4 reader rows not ok', sum(v for k, v in cells.items() if k not in ('ok', 'gap')), 'of', sum(v for k, v in cells.items() if k != 'gap'))
