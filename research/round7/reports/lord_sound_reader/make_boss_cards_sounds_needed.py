#!/usr/bin/env python3
# Extracts every `Sounds needed` line of the boss and giant cards, one row a card.
# Reads only; the plan copy is never edited.
import re, glob, os, sys
SRC = '/tmp/lead_cite/tree/game-plan/boss-cards'
OUT = 'boss_cards_sounds_needed.tsv'
rows = []
ALL = []
for path in sorted(glob.glob(os.path.join(SRC, 'LA*.md'))):
    fn = os.path.basename(path)
    land = fn.split('-')[0]
    head = None; headline = 0; pic = ''
    for i, line in enumerate(open(path, encoding='utf-8'), 1):
        line = line.rstrip('\n')
        m = re.match(r'^#{2,3} (.+?) \((.+)\)\s*$', line)
        if m:
            head = (m.group(1), m.group(2)); headline = i; pic = ''
            continue
        if head and line.startswith('- Picture') and not pic:
            c = re.search(r'`?(EN\d+(?:-\d+)?)`?', line)
            pic = c.group(1) if c else 'to be drawn or no EN code on the Picture line'
        if line.startswith('- Sounds needed'):
            if not head:
                sys.exit('Sounds needed with no card heading: %s line %d' % (fn, i))
            name, role = head
            kind = 'giant' if role.lower().startswith('giant of') else 'boss'
            words = line[2:].replace('\t', ' ').strip()
            names = re.findall(r'`([^`]+)`', words)
            method = 'names in code marks'
            if not names:
                body = words.split(':', 1)[1] if ':' in words else words
                names = [x.strip(' .') for x in re.split(r'[,;]', body) if x.strip(' .')]
                method = 'items between commas (the line has no code marks)'
            ALL.extend(names)
            rows.append([fn, land, 'heading line %d' % headline, name, role, kind, pic, 'line %d' % i, str(len(names)), method, words])
            head = None
hdr = ['file', 'land', 'card_heading_place', 'card_name', 'role_or_behaviour', 'boss_or_giant', 'picture_code_on_card', 'sounds_needed_place', 'sound_items_in_line', 'count_method', 'sounds_needed_plan_words']
with open(OUT, 'w', encoding='utf-8') as f:
    f.write('\t'.join(hdr) + '\n')
    for r in rows:
        assert all('\t' not in c and '\n' not in c for c in r)
        f.write('\t'.join(r) + '\n')
nb = sum(1 for r in rows if r[5] == 'boss'); ng = len(rows) - nb
tot = sum(int(r[8]) for r in rows)
print('rows', len(rows), 'boss', nb, 'giant', ng, 'sound items in all lines', tot, 'distinct items (exact text)', len(set(ALL)))
print('lines with names in code marks', sum(1 for r in rows if r[9].startswith('names')), 'lines with plain items', sum(1 for r in rows if r[9].startswith('items')))
for land in sorted(set(r[1] for r in rows)):
    rr = [r for r in rows if r[1] == land]
    print(land, 'cards', len(rr), 'boss', sum(1 for r in rr if r[5]=='boss'), 'giant', sum(1 for r in rr if r[5]=='giant'), 'sound items', sum(int(r[8]) for r in rr))
