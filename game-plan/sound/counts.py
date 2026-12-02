#!/usr/bin/env python3
"""Counts of the sound plan: cues and takes by group and tier, things covered by group.
Writes COUNTS.txt and counts.json from cues.tsv, music.tsv and coverage.tsv. ASCII only."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *


def main():
    cues = read_tsv(os.path.join(HERE, 'cues.tsv'))
    mtsv = read_tsv(os.path.join(HERE, 'music.tsv'))
    music_ids = set(r['id'] for r in mtsv)
    sting_ids = set(r['id'] for r in mtsv if r['kind'] == 'stinger')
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
    mrows = [c for c in cues if c['id'] in music_ids and c['id'] not in sting_ids]
    srows = [c for c in cues if c['id'] in sting_ids]
    w('   %-3s %-50s %5d %5d | %-11s %-11s %-11s' % ('S', 'music tracks (in music.tsv)', len(mrows), sum(int(c['takes']) for c in mrows),
                                                 *['%d' % len([c for c in mrows if c['tier'] == t]) for t in TIERS]))
    js['sfx_cues'], js['sfx_takes'] = tot
    w('   %-3s %-50s %5d %5d | %-11s %-11s %-11s' % ('S', 'stingers (on the music line, in music.tsv)', len(srows), sum(int(c['takes']) for c in srows),
                                                 *['%d' % len([c for c in srows if c['tier'] == t]) for t in TIERS]))
    js['music_tracks'] = len(mrows)
    js['stingers'] = len(srows)
    js['tell_marks'] = len([c for c in cues if 'silent on purpose' in c['plays_when']])
    js['by_tier'] = {t: {'cues': tt[t][0], 'takes': tt[t][1]} for t in TIERS}
    js['loops'] = len([c for c in cues if c['loop'] == 'loop' and c['id'] not in music_ids])
    js['one_shots'] = len([c for c in cues if c['loop'] == 'one-shot' and c['id'] not in music_ids])
    js['from_old_list'] = len([c for c in cues if c['old_cue'].strip() and c['id'] not in music_ids])
    js['from_old_list_music'] = len([c for c in cues if c['old_cue'].strip() and c['id'] in music_ids])
    js['writer_added'] = len([c for c in cues if c['from_rows'].startswith('writer')])
    w('')
    w('   loops: %d; one-shots: %d; cues that continue a cue of the Nov 27 list: %d; cues with no reader row (added by the writer): %d' % (
        js['loops'], js['one_shots'], js['from_old_list'], js['writer_added']))
    w('   Takes are counted here in the tier of their cue. BUDGET.txt section 2 counts a take in the tier in which it is')
    w('   bought (takes 4 and up of a must cue are bought in should).')
    w('   Not so a set of surfaces (the rows of SETS.tsv: B001, seven walls; M010, six grounds): it is bought whole in')
    w('   the tier of its row. Each take is the only take of its surface, so it is a first take and not a further')
    w('   take (rulings of Project Planner, Dec 2, 12:52 PM and 1:07 PM). Both counts are right.')
    w('   Rows of the music list that continue a cue of the Nov 27 list, not counted above: %d.' % js['from_old_list_music'])
    w('')
    w('2. Things in the plan that make sound, by group (coverage.tsv)')
    w('   %-3s %-50s %7s %8s %8s %9s %9s %8s' % ('', 'group', 'events', 'members', 'things', 'by rule', 'left out', 'no cue'))
    js['coverage'] = {}
    T = [0, 0, 0, 0, 0, 0]
    for g in GROUP_ORDER:
        rows = [c for c in cov if c['group'] == g]
        ev = len([c for c in rows if c['kind'] == 'event'])
        me = len([c for c in rows if c['kind'] == 'member'])
        lo = len([c for c in rows if c['note'].startswith('left out')])
        ru = len([c for c in rows if c['note'].startswith('no sound file') and not c['cue_ids'].strip()])
        nc = len([c for c in rows if not c['cue_ids'].strip() and not c['note'].startswith('left out') and not c['note'].startswith('no sound file')])
        for i, v in enumerate((ev, me, ev + me, ru, lo, nc)):
            T[i] += v
        js['coverage'][g] = {'events': ev, 'members': me, 'by_rule': ru, 'left_out': lo, 'no_cue': nc}
        w('   %-3s %-50s %7d %8d %8d %9d %9d %8d' % (g, GROUP_NAME[g], ev, me, ev + me, ru, lo, nc))
    w('   %-3s %-50s %7d %8d %8d %9d %9d %8d' % ('', 'all', *T))
    # the moments of boss attacks the writer put on the map, and apart from them the things of the plan as pushed
    js['writer_things'] = len([c for c in cov if c['note'].startswith('added by the writer') and '5cf695e2' not in c['note']])
    js['writer_things_plan'] = len([c for c in cov if 'added by the writer' in c['note'] and '5cf695e2' in c['note'] and c['cue_ids'].strip()])
    js['writer_things_plan_rule'] = len([c for c in cov if 'added by the writer' in c['note'] and '5cf695e2' in c['note'] and not c['cue_ids'].strip()])
    js['coverage_all'] = {'events': T[0], 'members': T[1], 'things': T[2], 'by_rule': T[3], 'left_out': T[4], 'no_cue': T[5]}
    w('   by rule = a thing answered by a rule of play in SOUND.md section 5 and no sound file (for example: the sound stops when the app goes to the background);')
    w('   left out = a reader row the writer did not turn into a sound, with the reason in coverage.tsv;')
    w('   no cue = a fault.')
    w('')
    w('3. Reader rows by reader')
    by = {}
    for c in cov:
        if c['kind'] == 'event' and 'added by the writer' not in c['note']:    # the writer's rule row is no reader's row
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
        tot[0], tot[1], len(mrows), T[2], T[5]))


if __name__ == '__main__':
    main()
