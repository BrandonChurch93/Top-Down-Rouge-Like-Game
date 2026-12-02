#!/usr/bin/env python3
# Builds events.tsv for rider_sound_reader from rows_a.py (groups M, X) and rows_b.py (groups P, R, U).
# Run: python3 build_events.py
# It numbers the rows, turns @key@ into row numbers, and refuses any cell with a tab, a line break,
# a non-ASCII byte, or a double quote outside the one line of Brandon's words.
import os, re, sys
sys.dont_write_bytecode = True
import rows_a
import rows_b  # adds its rows to rows_a.rows
rows = rows_a.rows
COLS = ['row', 'group', 'event', 'plan_ref', 'when', 'how_often', 'plan_says_sound', 'sounds_like', 'length_s', 'loop',
        'variants', 'tier', 'shares_cue_with', 'members', 'old_cue', 'note']
HIS = '"if you die, you lose a portion of your gold"'
num = {}
for i, r in enumerate(rows):
    assert r['key'] not in num, 'duplicate key ' + r['key']
    num[r['key']] = i + 1
def fill(text):
    def rep(m):
        return str(num[m.group(1)])
    return re.sub(r'@([a-z0-9_]+)@', rep, text)
out = ['\t'.join(COLS)]
for i, r in enumerate(rows):
    shares = '; '.join(str(num[k.strip()]) for k in r['shares'].split(';') if k.strip())
    cells = [str(i + 1), r['group'], r['event'], fill(r['plan_ref']), fill(r['when']), r['how_often'], r['plan_says_sound'],
             fill(r['sounds_like']), str(r['length_s']), r['loop'], str(r['variants']), r['tier'], shares, r['members'],
             r['old_cue'], fill(r['note'])]
    for c in cells:
        assert '\t' not in c and '\n' not in c and '\r' not in c, (i + 1, c[:40])
        c.encode('ascii')
        assert '"' not in c.replace(HIS, ''), (i + 1, 'double quote', c[:60])
        assert '@' not in c, (i + 1, 'unfilled key', c[:60])
    out.append('\t'.join(cells))
here = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(here, 'events.tsv'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('\n'.join(out) + '\n')
print('rows written:', len(rows))
