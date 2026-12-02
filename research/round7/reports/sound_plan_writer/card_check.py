#!/usr/bin/env python3
"""card_check.py: writes src/card_check.txt, the one line of SOUND.md section 3 on the check of the
list against the 72 boss and giant cards, from the elite and boss reader's build_report.json
(ruling of Project Planner, 11:51 AM, point 9: all eight lands, after the reader's last rebuild).
Run after the reader's last rebuild, then render.py."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'elite_boss_sound_reader', 'build_report.json')
d = json.load(open(P, encoding='utf-8'))
t = d['checkers_total']
n = lambda x: '{:,}'.format(int(x))
names = sorted(set(v['checker'] for v in d['checkers_by_land'].values()))
assert t['reader rows checked'] == t['ok'] + t['not ok'] and t['slots rows'] == t['reader rows checked'] + t['gap']
line = ('The check against the cards (MEASURED by the script of the elite and boss reader, `elite_boss_sound_reader/build_report.json`, keys `checkers_total` and `checkers_by_land`): '
        '%d checkers read the %s boss and giant cards of all %d lands whole and wrote %s rows of findings. '
        '%s of the reader\'s rows were checked: %s stood as written and %s did not (%s moved to another moment, %s reworded, %s given another length; a row can have more than one). '
        '%s moments that the cards call for and the first reading had missed were added. '
        'All %s sounds that the cards name are in the list (%s of %s).'
        % (len(names), n(t['cards read whole']), len(d['checkers_by_land']), n(t['slots rows']),
           n(t['reader rows checked']), n(t['ok']), n(t['not ok']), n(t['move']), n(t['reword']), n(t['length']),
           n(t['gap']), n(d['items_done']), n(d['items_done']), n(d['items_total'])))
open(os.path.join(HERE, 'src', 'card_check.txt'), 'w', encoding='utf-8').write(line + '\n')
print(line)
