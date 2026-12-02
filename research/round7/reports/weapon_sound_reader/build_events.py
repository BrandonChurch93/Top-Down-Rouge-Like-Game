#!/usr/bin/env python3
# Builds events.tsv for the weapon sound reader (group W) of the Dusk Knight sound list.
# The rows are typed by hand in rows_a.py, rows_b.py and rows_c.py from the two plan files.
# Member lists of catalogue items are read from the plan copy by this script, so no ID is typed twice.
# Run: python3 build_events.py   (writes events.tsv and tags.txt beside it)
import re, io, os

HERE = os.path.dirname(os.path.abspath(__file__))
CAT = '/tmp/lead_cite/tree/game-plan/GAME-PLAN-catalogue.md'
BW = 'BALANCE-weapons.md'
GC = 'GAME-PLAN-catalogue.md'
S13 = ('yes `Each weapon, evolution, mutation stage, chest moment and boss warning needs its own sound` '
       '(GAME-PLAN-systems.md section 13; outside my two files, which give no sound for this event)')
NO = 'no'
OUT = 'No voice, no music.'

cat = io.open(CAT, encoding='utf-8').read()


def table_rows(heading):
    """Cells of every data row of the first table under a heading line."""
    seg = cat[cat.index('\n' + heading + '\n') + 1:]
    rows, started = [], False
    for line in seg.split('\n')[1:]:
        if line.startswith('|'):
            started = True
            c = [x.strip() for x in line.split('|')[1:-1]]
            if c[0] in ('ID', 'Base ID', 'Fusion ID') or set(c[0]) <= set('-: '):
                continue
            rows.append(c)
        elif started:
            break
    return rows


def ids(heading):
    return [c[0] for c in table_rows(heading)]


def priced(heading):
    """IDs of a store table whose price cell (last) is a number above 0."""
    out = []
    for c in table_rows(heading):
        p = c[-1].replace(',', '')
        if p.isdigit() and int(p) > 0:
            out.append(c[0])
    return out


weapons_store = ids('### Weapons')
armour = ids('### Armour')
dyes = ids('### Dyes')
banners = ids('### Banners')
frames = ids('### Card Frames')
cloths = ids('### Horse Cloth')
mounts = ids('## Stable')
deeds = ids('## Achievements')
arm = cat[cat.index('## Armoury and build IDs'):cat.index('## Bestiary')]
base_ids, evo_ids, fus_ids = [], [], []
for line in arm.split('\n'):
    c = [x.strip() for x in line.split('|')]
    if len(c) >= 6 and c[3].startswith('evolved_'):
        base_ids.append(c[1])
        evo_ids.append(c[3])
    elif len(c) >= 5 and ',' in c[3] and c[1] != 'Fusion ID':
        fus_ids.append(c[1])
bodies = re.findall(r'^\| (enemy_[a-z0-9_]+) \|',
                    cat[cat.index('catalogue-generated-start'):cat.index('catalogue-generated-end')], re.M)
found_weapons = [c[0] for c in table_rows('### Weapons') if c[4].startswith('Reveal')]
assert (len(base_ids), len(evo_ids), len(fus_ids)) == (18, 18, 6)
assert (len(weapons_store), len(mounts), len(deeds), len(bodies), len(found_weapons)) == (12, 9, 9, 176, 8)
assert (len(armour), len(dyes), len(banners), len(frames), len(cloths)) == (19, 24, 13, 7, 6)

ROWS = []


def r(tag, group, event, ref, when, often, says, like, length, loop, variants, tier,
      shares='', members='', old='', note=''):
    ROWS.append(dict(tag=tag, group=group, event=event, plan_ref=ref, when=when, how_often=often,
                     plan_says_sound=says, sounds_like=like, length_s=length, loop=loop, variants=variants,
                     tier=tier, shares=shares, members=members, old_cue=old, note=note))


def W(n, name):
    return BW + ', Weapon %d. %s' % (n, name)


AT = '; Attack timing, all weapons, key '

for part in ('rows_a.py', 'rows_b.py', 'rows_c.py'):
    exec(compile(io.open(os.path.join(HERE, part), encoding='utf-8').read(), part, 'exec'))

HEAD = ['row', 'group', 'event', 'plan_ref', 'when', 'how_often', 'plan_says_sound', 'sounds_like', 'length_s',
        'loop', 'variants', 'tier', 'shares_cue_with', 'members', 'old_cue', 'note']
tagrow = {x['tag']: i + 1 for i, x in enumerate(ROWS)}
assert len(tagrow) == len(ROWS), 'duplicate tag'
OFTEN = {'constant', 'many per second', 'per second', 'per minute', 'per run', 'rare'}
lines = ['\t'.join(HEAD)]
for i, x in enumerate(ROWS):
    assert x['how_often'] in OFTEN, x['tag']
    assert x['loop'] in ('loop', 'one-shot'), x['tag']
    assert x['tier'] in ('must', 'should', 'could') and x['variants'] in (1, 2, 3), x['tag']
    assert x['group'] in set('MWXELBDPURAS'), x['tag']
    sh = ''
    if x['shares']:
        sh = '; '.join(str(tagrow[t]) for t in x['shares'].split(','))
    note = (x['note'] + ' ' if x['note'] else '') + 'tag: ' + x['tag']
    cells = [str(i + 1), x['group'], x['event'], x['plan_ref'], x['when'], x['how_often'], x['plan_says_sound'],
             x['sounds_like'], '%g' % x['length_s'], x['loop'], str(x['variants']), x['tier'], sh, x['members'],
             x['old_cue'], note]
    for c in cells:
        assert '\t' not in c and '\n' not in c and '"' not in c, (x['tag'], c[:60])
        assert all(ord(ch) < 128 for ch in c), (x['tag'], [ch for ch in c if ord(ch) > 127])
    lines.append('\t'.join(cells))
io.open(os.path.join(HERE, 'events.tsv'), 'w', encoding='utf-8', newline='\n').write('\n'.join(lines) + '\n')
io.open(os.path.join(HERE, 'tags.txt'), 'w', encoding='utf-8').write(
    ''.join('%d\t%s\n' % (v, k) for k, v in sorted(tagrow.items(), key=lambda kv: kv[1])))
print('rows', len(ROWS))
