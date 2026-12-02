#!/usr/bin/env python3
"""Prints a reader's sheet compactly for the writer. usage: view.py CODE [first last] [full]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from lib_readers import *
code = sys.argv[1]
folder = dict(READERS)[code]
rows, faults = load_reader(code, folder)
a = int(sys.argv[2]) if len(sys.argv) > 2 else 0
b = int(sys.argv[3]) if len(sys.argv) > 3 else 10**9
full = 'full' in sys.argv
for f in faults[:20]:
    print('FAULT', f)
for i, r in enumerate(rows):
    if not (a <= i + 1 <= b):
        continue
    mem = split_members(r['members'])
    print('%s [%s] %s | %s | %s | %ss %s x%s %s | old %s | shares %s | mem %d' % (
        r['key'], r['group'], r['event'][:70], r['plan_ref'][:60], r['how_often'], r['length_s'], r['loop'], r['variants'], r['tier'],
        r['old_cue'][:20], r['shares_cue_with'][:20], len(mem)))
    if 'mid' in sys.argv:
        print('    ' + r['sounds_like'][:150] + (' || ' + r['note'][:110] if r['note'] else ''))
    if full:
        print('    when: ' + r['when'][:160])
        print('    sl: ' + r['sounds_like'][:460])
        if mem:
            print('    members: ' + '; '.join(mem)[:600])
        if r['note']:
            print('    note: ' + r['note'][:260])
        if r['plan_says_sound'] and r['plan_says_sound'] != 'no':
            print('    plan: ' + r['plan_says_sound'][:200])
