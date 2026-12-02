#!/usr/bin/env python3
"""Counts of the sound plan: cues and takes by group and tier, things covered by group.
Writes COUNTS.txt and counts.json from cues.tsv, music.tsv and coverage.tsv. ASCII only."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *


def main():
    cues = read_tsv(os.path.join(HERE, 'cues.tsv'))
    music_ids = set(r['id'] for r in read_tsv(os.path.join(HERE, 'music.tsv')))
    cov = read_tsv(os.path.join(HERE, 'coverage.tsv'))
    out = []
    w = out.append
    w('COUNTS.txt: made by counts.py from cues.tsv, music.tsv and coverage.tsv.')
    w('')
    w('1. Cues and takes by group and tier (music tracks counted apart in the last line)')
    w('   %-3s %-50s %5s %5s | %-11s %-11s %-11s' % ('', 'group', 'cues', 'takes', 'must', 'should', 'could'))
    js = {'by_group': {}, 'by_tier': {}}
    tot = [0, 0]
    tt = {t: [0, 0] for t in TIERS}
    for g in GROUP_ORDER:
        rows = [c for c in cues if c['group'] == g and c['id'] not in music_ids]
        if not rows:
            js['by_group'][g] = {'cues': 0, 'takes': 0}
            continue
        cells = []
        for t in TIERS:
            r = [c for c in rows if c['tier'] == t]
            n, k = len(r), sum(int(c['takes']) for c in r)
            tt[t][0] += n
            tt[t][1] += k
            cells.append('%d / %d' % (n, k))
        n, k = len(rows), sum(int(c['takes']) for c in rows)
        tot[0] += n
        tot[1] += k
        js['by_group'][g] = {'cues': n, 'takes': k, 'loops': len([c for c in rows if c['loop'] == 'loop'])}
        w('   %-3s %-50s %5d %5d | %-11s %-11s %-11s' % (g, GROUP_NAME[g], n, k, cells[0], cells[1], cells[2]))
    w('   %-3s %-50s %5d %5d | %-11s %-11s %-11s' % ('', 'all sound effects (cues / takes in each tier)', tot[0], tot[1],
                                                 '%d / %d' % tuple(tt['must']), '%d / %d' % tuple(tt['should']), '%d / %d' % tuple(tt['could'])))
    mrows = [c for c in cues if c['id'] in music_ids]
    w('   %-3s %-50s %5d %5d | %-11s %-11s %-11s' % ('S', 'music tracks (in music.tsv)', len(mrows), sum(int(c['takes']) for c in mrows),
                                                 *['%d' % len([c for c in mrows if c['tier'] == t]) for t in TIERS]))
    js['sfx_cues'], js['sfx_takes'] = tot
    js['music_tracks'] = len(mrows)
    js['by_tier'] = {t: {'cues': tt[t][0], 'takes': tt[t][1]} for t in TIERS}
    js['loops'] = len([c for c in cues if c['loop'] == 'loop' and c['id'] not in music_ids])
    js['one_shots'] = len([c for c in cues if c['loop'] == 'one-shot' and c['id'] not in music_ids])
    js['from_old_list'] = len([c for c in cues if c['old_cue'].strip()])
    js['writer_added'] = len([c for c in cues if c['from_rows'].startswith('writer')])
    w('')
    w('   loops: %d; one-shots: %d; cues that continue a cue of the Nov 27 list: %d; cues with no reader row (added by the writer): %d' % (
        js['loops'], js['one_shots'], js['from_old_list'], js['writer_added']))
    w('')
    w('2. Things in the plan that make sound, by group (coverage.tsv)')
    w('   %-3s %-50s %7s %8s %8s %9s %8s' % ('', 'group', 'events', 'members', 'things', 'left out', 'no cue'))
    js['coverage'] = {}
    T = [0, 0, 0, 0, 0]
    for g in GROUP_ORDER:
        rows = [c for c in cov if c['group'] == g]
        ev = len([c for c in rows if c['kind'] == 'event'])
        me = len([c for c in rows if c['kind'] == 'member'])
        lo = len([c for c in rows if c['note'].startswith('left out')])
        nc = len([c for c in rows if not c['cue_ids'].strip() and not c['note'].startswith('left out')])
        for i, v in enumerate((ev, me, ev + me, lo, nc)):
            T[i] += v
        js['coverage'][g] = {'events': ev, 'members': me, 'left_out': lo, 'no_cue': nc}
        w('   %-3s %-50s %7d %8d %8d %9d %8d' % (g, GROUP_NAME[g], ev, me, ev + me, lo, nc))
    w('   %-3s %-50s %7d %8d %8d %9d %8d' % ('', 'all', *T))
    js['coverage_all'] = {'events': T[0], 'members': T[1], 'things': T[2], 'left_out': T[3], 'no_cue': T[4]}
    w('   left out = a reader row the writer did not turn into a sound, with the reason in coverage.tsv;')
    w('   no cue = a fault.')
    w('')
    w('3. Reader rows by reader')
    by = {}
    for c in cov:
        if c['kind'] == 'event':
            by.setdefault(c['reader_row'].split(':')[0], 0)
            by[c['reader_row'].split(':')[0]] += 1
    for code, folder in READERS:
        w('   %-4s %-28s %5d' % (code, folder, by.get(code, 0)))
    js['reader_rows'] = by
    with open(os.path.join(HERE, 'COUNTS.txt'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(out) + '\n')
    with open(os.path.join(HERE, 'counts.json'), 'w', encoding='utf-8') as f:
        json.dump(js, f, indent=1)
    print('COUNTS.txt written: %d sound-effect cues, %d takes, %d music tracks; %d things, %d with no cue' % (
        tot[0], tot[1], len(mrows), T[2], T[4]))


if __name__ == '__main__':
    main()
