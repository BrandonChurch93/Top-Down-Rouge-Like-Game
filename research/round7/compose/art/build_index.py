#!/usr/bin/env python3
"""Build art_index.json: every painted piece a screen can place, with where it lies in the plan repo.

Reads only git objects of the plan repo at artlib.REV (nothing is checked out or written there).
Ids and picture codes come from game-plan/GAME-PLAN-catalogue.md; shown takes of Round 6 come from
references/drafts/round-6/LANDED.json. Cell boxes on the Round 3 sheets are found here by script
(alpha, connected parts, reading order) and were then checked by eye on art/sheets/*.webp.

Run:  python3 build_index.py        (writes art_index.json, about two minutes)
"""
import json, os, re, subprocess, sys, collections
import numpy as np
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from artlib import load, REPO, REV
HERE = os.path.dirname(os.path.abspath(__file__))

def show(path):
    return subprocess.check_output(['git', '-C', REPO, 'show', f'{REV}:{path}']).decode()

# ---------- the repo's picture files ----------
CLEAN = collections.defaultdict(list)          # (round, code) -> [(path, w, h)]
for line in subprocess.check_output(['git', '-C', REPO, 'ls-tree', '-r', '--name-only', REV, 'references/drafts']).decode().split('\n'):
    m = re.match(r'references/drafts/round-(\d)/clean/Rouge lite Game - Round \d (.+) - Clean - (\d+)x(\d+)\.(png|webp)$', line)
    if m:
        CLEAN[(int(m.group(1)), m.group(2))].append((line, int(m.group(3)), int(m.group(4))))

def find(rnd, code, size=None):
    c = CLEAN.get((rnd, code), [])
    if size: c = [x for x in c if (x[1], x[2]) == tuple(size)]
    if len(c) != 1: raise SystemExit(f'find: round {rnd} {code!r} size {size}: {len(c)} files')
    return c[0][0]

def top_take(rnd, tile):
    """Path of the highest take of a tile (Rounds 3 to 5: a later take is the shown one)."""
    best = (0, None)
    for (r, code), v in CLEAN.items():
        if r != rnd: continue
        m = re.fullmatch(re.escape(tile) + r'(?: take (\d+))?', code)
        if m:
            t = int(m.group(1) or 1)
            if t > best[0]: best = (t, code)
    if not best[1]: raise SystemExit(f'top_take: round {rnd} {tile}: none')
    return find(rnd, best[1]), best[0]

# ---------- picture facts ----------
INFO = {}
def info(path):
    if path not in INFO:
        im = load(path)
        d = {'size': list(im.size), 'mode': im.mode, 'clear': False, 'content': None}
        if im.mode == 'RGBA':
            a = np.array(im.getchannel('A'))
            d['clear'] = bool((a < 8).mean() > 0.02)
            ys, xs = np.where(a > 8)
            if len(xs): d['content'] = [int(xs.min()), int(ys.min()), int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)]
        INFO[path] = d
    return INFO[path]

CELLS = {}; JOIN = {}
def cells(path, n, dil=6, minarea=1500):
    """Boxes [x, y, w, h] of the n subjects of a sheet with a clear ground, in reading order."""
    key = (path, n, dil)
    if key in CELLS: return CELLS[key]
    a = np.array(load(path).getchannel('A')) > 8
    for d in (dil, 3, 1, 0, -2, -4):              # neighbours that touch: join less, then erode
        if d > 0: g = ndi.binary_dilation(a, iterations=d)
        elif d < 0: g = ndi.binary_erosion(a, iterations=-d)
        else: g = a
        lab, k = ndi.label(g)
        comps = []
        for i, sl in enumerate(ndi.find_objects(lab), 1):
            if d < 0:                                 # grow the eroded cores back over the true alpha
                continue
            m = (lab[sl] == i) & a[sl]; area = int(m.sum())
            if area < minarea: continue
            ys, xs = np.where(m)
            comps.append([sl[1].start + int(xs.min()), sl[0].start + int(ys.min()), int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1), area])
        if d < 0:
            big = [i for i in range(1, k + 1) if (lab == i).sum() >= minarea]
            keep = np.isin(lab, big) * lab
            idx = ndi.distance_transform_edt(keep == 0, return_distances=False, return_indices=True)
            full = keep[idx[0], idx[1]] * a
            for i in big:
                ys, xs = np.where(full == i)
                comps.append([int(xs.min()), int(ys.min()), int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1), len(xs)])
        if len(comps) >= n:
            JOIN[path] = d
            if d != dil: print(f'  note: {path.split("Round 3 ")[-1]}: cells found with join {d}')
            break
    def gap(p, q):
        dx = max(0, max(p[0], q[0]) - min(p[0] + p[2], q[0] + q[2])); dy = max(0, max(p[1], q[1]) - min(p[1] + p[3], q[1] + q[3]))
        return (dx * dx + dy * dy) ** .5
    while len(comps) > n:                         # a loose part (a lance, a spark): join it to its nearest neighbour
        comps.sort(key=lambda c: c[4]); s = comps.pop(0)
        if s[4] > 0.15 * comps[len(comps) // 2][4]: raise SystemExit(f'cells: {path}: {len(comps) + 1} whole subjects found, wanted {n}')
        t = min(comps, key=lambda c: gap(s, c))
        x0 = min(s[0], t[0]); y0 = min(s[1], t[1]); x1 = max(s[0] + s[2], t[0] + t[2]); y1 = max(s[1] + s[3], t[1] + t[3])
        t[:] = [x0, y0, x1 - x0, y1 - y0, s[4] + t[4]]
    if len(comps) != n: raise SystemExit(f'cells: {path}: found {len(comps)}, wanted {n}')
    comps.sort(key=lambda c: c[1]); rows = []
    for c in comps:
        for r in rows:
            ov = min(c[1] + c[3], r['y1']) - max(c[1], r['y0'])
            if ov > 0.5 * min(c[3], r['y1'] - r['y0']):
                r['c'].append(c); r['y0'] = min(r['y0'], c[1]); r['y1'] = max(r['y1'], c[1] + c[3]); break
        else: rows.append({'y0': c[1], 'y1': c[1] + c[3], 'c': [c]})
    rows.sort(key=lambda r: r['y0'])
    out = [c[:4] for r in rows for c in sorted(r['c'], key=lambda c: c[0])]
    CELLS[key] = out
    return out

# ---------- records ----------
PICK = 'references/SHEETS-PLAN.md section 9, table "His picks, used as locks for drawing" (Brandon, Nov 28 2026, about 12:50 PM MT; his words are in PLAN.md). A pick is not a final approval: references/approved/ is empty.'
PICK2 = 'references/SHEETS-PLAN.md section 10, table "His picks, used as locks for drawing" (Brandon, Nov 28 2026, about 5:20 PM MT; his words are in PLAN.md). A pick is not a final approval.'
R5REC = 'Round 5 shown take. Kept under the nine recommendations Brandon approved as a whole on Nov 29 2026 (PLAN.md); he named no single picture.'
R6REC = 'Round 6 shown take (references/drafts/round-6/LANDED.json). Not seen by Brandon.'

PIECES = []
def P(id, kind, path, status, note, box=None, record=None, **extra):
    inf = info(path)
    d = {'id': id, 'kind': kind, 'path': path, 'box': box,
         'size': [box[2], box[3]] if box else inf['size'],
         'alpha': bool(inf['clear']), 'status': status, 'record': record, 'note': note}
    if not box and inf['clear'] and inf['content']: d['content_box'] = inf['content']
    if box and path in JOIN: d['join'] = JOIN[path]
    if record is None:
        rnd = re.search(r'round-(\d)', path)
        d['record'] = f'Round {rnd.group(1)} shown take. No word of Brandon names this picture or its sheet (see note).' if rnd else 'No record found.'
    d.update(extra); PIECES.append(d); return d

R3 = lambda code: find(3, code)
def cell3(code, i, n):
    p = R3(code); return p, cells(p, n)[i - 1]

# ---------- catalogue ----------
CAT = show('game-plan/GAME-PLAN-catalogue.md').split('\n')
def rows(prefix):
    out = []
    for l in CAT:
        if l.startswith('| ' + prefix):
            out.append([x.strip() for x in l.strip().strip('|').split('|')])
    return out
NAME = {}
for l in CAT:
    if l.startswith('| ') and not l.startswith('| ID') and not l.startswith('|---'):
        c = [x.strip() for x in l.strip().strip('|').split('|')]
        if len(c) > 1 and re.fullmatch(r'[a-z0-9_]+', c[0]): NAME.setdefault(c[0], c[1])
ARM = [c for c in rows('') if len(c) == 4 and re.fullmatch(r'[a-z_]+', c[0]) and c[2].startswith('evolved_')]
assert len(ARM) == 18, len(ARM)

# ---------- weapon icons (18): cells of the Round 3 icon rows ----------
WE = {1: ['greatsword', 'knight_lance', 'spiked_flail', 'longbow'], 2: ['iron_bulwark', 'censer', 'blight_curse', 'frost_horn'],
      3: ['fireball', 'pyre_nova', 'thunder_bell', 'rune_stones'], 4: ['cinder_hatchets', 'rime_glaive', 'iron_snares'],
      5: ['storm_falcons', 'saints_ray', 'plague_mire']}
assert sorted(sum(WE.values(), [])) == sorted(c[0] for c in ARM)
WNOTE = 'Round 3 icon row, cell {i} of {n} (tile WE{s}-{i}). Brandon reviewed the weapons on Nov 28 2026 and faulted only some evolved icons (PLAN.md, "the icons for some of them are a bit bland"); no word of his on the base icons is recorded.'
for s, ids in WE.items():
    for i, wid in enumerate(ids, 1):
        p, b = cell3(f'WE{s} Icons', i, len(ids))
        P(wid, 'weapon icon', p, 'working pick', WNOTE.format(i=i, n=len(ids), s=s), box=b, name=NAME.get(wid), tile=f'WE{s}-{i}')

# ---------- evolved (18) and fused (6) icons: Round 4 tiles ----------
EV = {6: 1, 7: 2, 8: 3, 9: 4, 10: 5}
evo = {c[0]: (c[2], c[3]) for c in ARM}
for sheet, s in EV.items():
    for i, wid in enumerate(WE[s], 1):
        p, t = top_take(4, f'WE-EV{sheet}-{i}')
        P(evo[wid][0], 'evolved icon', p, 'working pick',
          f'Round 4 tile WE-EV{sheet}-{i}, drawn again after his words on the Round 3 evolved icons (PLAN.md, Nov 28). Shown on the Round 4 page; the pick table of SHEETS-PLAN section 10 does not list it. Evolved form of {wid}.',
          name=evo[wid][1], tile=f'WE-EV{sheet}-{i}')
FU = {3: ['unbroken_charge', 'stormward_snares', 'frostfire_maelstrom'], 4: ['the_wild_hunt', 'cathedral_of_dawn', 'comet_flail']}
for sheet, ids in FU.items():
    for i, fid in enumerate(ids, 1):
        p, t = top_take(4, f'WE-FU{sheet}-{i}')
        P(fid, 'fused icon', p, 'working pick', f'Round 4 tile WE-FU{sheet}-{i}. Shown on the Round 4 page; no word of his on it is recorded.', name=NAME.get(fid), tile=f'WE-FU{sheet}-{i}')

# ---------- relic icons (12): cells of PA1 and PA2 ----------
RE = {1: ['whetstone', 'barding', 'gilded_spurs', 'quiver', 'hourglass', 'grimoire'], 2: ['reliquary', 'fletching', 'trolls_heart', 'lodestone', 'gamblers_bones', 'scholars_crown']}
for s, ids in RE.items():
    for i, rid in enumerate(ids, 1):
        p, b = cell3(f'PA{s}', i, 6)
        P('relic_' + rid, 'relic icon', p, 'working pick', f'Round 3 sheet PA{s}, cell {i} of 6 in reading order. PLAN.md (Nov 28): the relic and pickup icons PA1 to PA4 were "not said in this message, and left as they are".', box=b, name=NAME.get('relic_' + rid), tile=f'PA{s}-{i}')

# ---------- knight ----------
p = R3('KN1'); kc = cells(p, 4)
kb = max(kc, key=lambda c: c[2] * c[3])
P('knight', 'knight', p, 'passed', 'KN1-1, the game view of sheet KN1 (the largest of its figures; the others are the front view and the taken-apart side view). Also the picture of armour_default.', box=kb, record=PICK, name="Knight's Plate", tile='KN1-1')

# ---------- mounts (9) ----------
MO = [('mount_destrier', 3, 'MO1', 1, 6), ('mount_giant_boar', 3, 'MO7', 1, 3), ('mount_war_wolf', 3, 'MO4', 1, 3), ('mount_aurochs', 3, 'MO2', 2, 5),
      ('mount_sabre_cat', 3, 'MO9', 3, 3), ('mount_war_bear', 3, 'MO5', 3, 3), ('mount_gryphon', 3, 'MO12', 3, 3)]
st = {c[0]: c for c in rows('mount_')}
for mid, r, sheet, i, n in MO:
    assert st[mid][3] == f'{sheet}-{i}', (mid, st[mid][3])
    pth, b = cell3(sheet, i, n)
    P(mid, 'mount', pth, 'passed', f'Round 3 sheet {sheet}, cell {i} of {n} in reading order. The knight rides it in the picture.', box=b, record=PICK, name=st[mid][1], tile=f'{sheet}-{i}')
P('mount_wingless_drake', 'mount', find(4, 'MO14-2'), 'passed', 'Round 4 tile MO14-2, the drake in ember red. The knight rides it in the picture.', record=PICK2, name='Wingless Drake', tile='MO14-2')
P('mount_ninth', 'mount', find(5, 'MO15-1'), 'passed', 'Round 5 tile MO15-1, White Hart (a working name). Lead ruling LR233: the first take MO15-1 is the picture; the Round 6 second take MO16-1 is not used.',
  record='game-plan/GAME-PLAN-catalogue.md, Stable: "approved by Brandon with the Round 5 report on Nov 29, 2026 (LR111)". He approved the nine recommendations as a whole and named no picture.', name='White Hart', tile='MO15-1')

# ---------- Bestiary: 176 bodies, plus the later phases of the eight lords ----------
L6 = json.loads(show('references/drafts/round-6/LANDED.json'))
for _x in L6['pictures']:
    if not _x['file'].startswith('references/'): _x['file'] = 'references/drafts/round-6/' + _x['file']
ENT = json.loads(show('references/ROUND6-ENTRIES.json'))
FOLLOW = {}
for e in ENT:
    n = str(e.get('new') or '')
    if re.fullmatch(r'EN\d+-\d+', n) and 95 <= int(n[2:].split('-')[0]) <= 116 and e['action'] != 'by code':
        FOLLOW[e['follows']] = n
OVERRIDE = {'EN110-2': 2, 'EN106-1': 1}      # dk_decisions/round7/lead/DECISIONS-SECOND-PASS.md: B11 and question 5
def r6pic(tile):
    c = [x for x in L6['pictures'] if x['pic'] == tile]
    cc = [x for x in L6['pictures'] if x['pic'] == tile + '_c' and x['shown'] and x['verdict'] == 'pass']
    if cc:                                        # the body alone, cut by code from the shown take, where the review passed it
        x = cc[0]; return x['file'], x['take'], 'pass (the by-code cut ' + tile + '_c; the full take has a fault for its loose part)', ''
    if tile in OVERRIDE: s = [x for x in c if x['take'] == OVERRIDE[tile]]
    else: s = [x for x in c if x['shown']]
    assert len(s) == 1, (tile, len(s))
    x = s[0]; f = x['faults']
    ft = ' ; '.join((y if isinstance(y, str) else y.get('what', '')) for y in f)
    return x['file'], x['take'], x['verdict'], ft

SHEET_NAMES = {44: ['briar_huntmistress', 'rotcap_sporemother', 'hollowmoon_owl'], 45: ['wolfmother_thane', 'reliquary_hart'],
               47: ['drowned_colossus', 'marsh_gas_ferryman', 'bloodfen_mosquito_queen'], 48: ['drowned_bell_captain', 'toadback_smuggler'],
               50: ['jackal_sun_archer', 'cinder_dung_roller', 'great_roc'], 51: ['sand_khan_of_the_jackals', 'gold_thief_on_a_sand_strider'],
               53: ['avalanche_ettin', 'frostbow_draugr', 'icebound_mortarman'], 54: ['crag_wyvern_matriarch', 'draugr_sled_robber'],
               56: ['basalt_behemoth', 'ruin_arbalester', 'ember_wyrm'], 57: ['marshal_of_ruin', 'ashen_tithe_rider']}
BOSS_TILE = {}
for sh, names in SHEET_NAMES.items():
    land = {44: 2, 45: 2, 47: 3, 48: 3, 50: 4, 51: 4, 53: 5, 54: 5, 56: 6, 57: 6}[sh]
    for i, nm in enumerate(names, 1): BOSS_TILE[f'enemy_la{land}_{nm}'] = f'EN{sh}-{i}'
GIANT_SHEET = {2: 46, 3: 49, 4: 52, 5: 55, 6: 58}
PHASE_SHEET = {2: 59, 3: 60, 4: 61, 5: 62, 6: 63}
R3_N = {1: 5, 2: 5, 3: 5, 4: 3, 5: 3, 6: 3, **{k: 5 for k in range(12, 22)}, **{k: 4 for k in range(22, 27)}}
KIND = {'Regular': 'enemy', 'Named elite': 'enemy', 'Giant': 'boss', 'Boss': 'boss', 'Lord': 'lord'}

def body(pid, kind, tile, name, role, extra_note=''):
    """tile like 'EN12-3', 'EN1-2 take 2' (a Round 3 sheet cell) or 'EN44-1' (a Round 5 tile)."""
    m = re.fullmatch(r'EN(\d+)-(\d+)(?: take (\d+))?', tile); sh, i = int(m.group(1)), int(m.group(2))
    base = f'EN{sh}-{i}'
    if sh <= 27:
        code = f'EN{sh}' + (f' take {m.group(3)}' if m.group(3) else '')
        pth, b = cell3(code, i, R3_N[sh])
        old = dict(path=pth, box=b, status='passed', tile=tile)
        note = f'Round 3 sheet {code}, cell {i} of {R3_N[sh]} in reading order. {role}.'
    else:
        pth, t = top_take(5, base)
        old = dict(path=pth, box=None, status='working pick', tile=base + (f' take {t}' if t > 1 else ''))
        note = f'Round 5 tile {old["tile"]}. {role}.'
    if base in FOLLOW:
        new = FOLLOW[base]; f, t, verdict, ft = r6pic(new)
        note = f'Round 6 tile {new}' + (f' take {t}' if t > 1 else '') + f', which follows {old["tile"]} ({old["status"]}). {role}. Review verdict: {verdict}.' + (f' Fault on record: {ft[:260]}' if ft else '')
        if new in OVERRIDE: note += ' Take set by the lead (DECISIONS-SECOND-PASS.md).'
        return P(pid, kind, f, 'working pick', note + extra_note, record=R6REC, name=name, tile=new + (f' take {t}' if t > 1 else ''), verdict=verdict, earlier=old)
    if sh <= 27:
        return P(pid, kind, pth, 'passed', note + extra_note, box=b, record=PICK + ' His words: "All the enemies look really good, as well as the land areas".', name=name, tile=tile)
    return P(pid, kind, pth, 'working pick', note + extra_note, record=R5REC, name=name, tile=old['tile'])

best = rows('enemy_la'); assert len(best) == 176
per_land = collections.defaultdict(list)
for c in best: per_land[int(c[2][2:])].append(c)
for land in range(1, 9):
    L = per_land[land]; assert len(L) == 22
    cls = [c[3].split(':')[0] for c in L]
    assert cls == ['Regular'] * 10 + ['Named elite'] * 2 + ['Giant'] * 3 + ['Boss'] * 6 + ['Lord'], (land, cls)
    for j, c in enumerate(L):
        pid, name, role, pic = c[0], c[1], c[3], c[5]
        kind = KIND[role.split(':')[0]]
        m = re.match(r'(EN\d+-\d+(?: take \d+)?)', pic)
        if land == 1 and kind == 'lord':
            tile = None
        elif m: tile = m.group(1)
        elif land in (7, 8):
            b0 = 30 if land == 7 else 36
            tile = (f'EN{b0}-{j + 1}' if j < 5 else f'EN{b0 + 1}-{j - 4}' if j < 10 else f'EN{b0 + 2}-{j - 9}' if j < 15
                    else f'EN{b0 + 3}-{j - 14}' if j < 18 else f'EN{b0 + 4}-{j - 17}' if j < 21 else f'EN{b0 + 5}-1')
        elif kind == 'boss' and role.startswith('Giant'): tile = f'EN{GIANT_SHEET[land]}-{j - 11}'
        else: tile = BOSS_TILE[pid]
        en = ' The catalogue row still says "To draw"; Round 5 drew it (references/SHEETS-PLAN.md section 10 and 11 sheet tables).' if pic.startswith('To draw') else ''
        if land == 1 and kind == 'lord':
            pth = R3('EN6 take 2'); cc = cells(pth, 3)
            rec = PICK + ' His words: "All the enemies look really good, as well as the land areas".'
            P(pid, 'lord', pth, 'passed', 'Round 3 sheet EN6 take 2, left figure (Phase I).', box=cc[0], record=rec, name=name, tile='EN6 take 2, left', phase=1)
            P(pid + '.phase2', 'lord', pth, 'passed', 'Round 3 sheet EN6 take 2, middle figure (Phase II). Same Bestiary entry as Phase I.', box=cc[1], record=rec, name=name, tile='EN6 take 2, middle', phase=2)
            P(pid + '.phase3', 'lord', pth, 'passed', 'Round 3 sheet EN6 take 2, right figure (Phase III). Same Bestiary entry as Phase I.', box=cc[2], record=rec, name=name, tile='EN6 take 2, right', phase=3)
            continue
        d = body(pid, kind, tile, name, role, en)
        if kind == 'lord':
            d['phase'] = 1
            if land in PHASE_SHEET: t2, t3 = f'EN{PHASE_SHEET[land]}-1', f'EN{PHASE_SHEET[land]}-2'
            else:
                b0 = 35 if land == 7 else 41; t2, t3 = f'EN{b0}-2', f'EN{b0}-3'
            body(pid + '.phase2', 'lord', t2, name, 'Lord, Phase II. Same Bestiary entry as Phase I')['phase'] = 2
            body(pid + '.phase3', 'lord', t3, name, 'Lord, Phase III. Same Bestiary entry as Phase I')['phase'] = 3

# ---------- land paintings (8) ----------
LAND = ['Borderland Keep', 'Blackwood Weald', 'Blighted Mire', 'Scorched Wastes', 'Frostpeak Pass', 'Ashen Citadel', 'Gloaming Glade', 'Highdawn Terrace']
for i, nm in enumerate(LAND, 1):
    r = 3 if i <= 6 else 4
    P(f'LA{i}', 'land painting', find(r, f'LA{i}'), 'passed',
      f'Round {r} painting of land {i}. A framed, tilted view: LR230 says it is a reference for colour, materials and props and cannot be the endless floor of a run. Fit for a land view, a thumbnail or a Bestiary backdrop.',
      record=(PICK + ' His words: "All the enemies look really good, as well as the land areas".') if i <= 6 else (PICK2 + ' His words: "can we do LA7 and LA8?"'), name=nm)

# ---------- world map and fog ----------
MAPNOTE = ' A whole screen: the header, Back, the land plaques, counts, flags, the knight marker and the fog are painted into it. No clean map painting exists.'
P('map_idea_a', 'map', find(4, 'UI12-1 take 2'), 'stand-in', 'Round 4 UI12-1 (the shown take 2), world map idea A with six lands. Brandon picked the idea: "UI12-1 world map idea a is my favorite. I like that the levels you haven\'t unlocked yet are in fog".' + MAPNOTE + ' Six lands only; the plan now has eight.', record=PICK2, tile='UI12-1 take 2', shape='computer')
for shape, tile in [('computer', 'UI70-1'), ('ipad', 'UI70-2'), ('upright_phone', 'UI70-3'), ('sideways_phone', 'UI70-4')]:
    c = [x for x in L6['pictures'] if x['pic'] == tile and x['shown']]; assert len(c) == 1
    x = c[0]; ft = ' ; '.join((y if isinstance(y, str) else y.get('what', '')) for y in x['faults'])
    P(f'map_{shape}', 'map', x['file'], 'stand-in', f'Round 6 {tile}' + (f' take {x["take"]}' if x['take'] > 1 else '') + f', the realm of eight lands. Review verdict: {x["verdict"]}.' + (f' Fault on record: {ft[:200]}' if ft else '') + MAPNOTE,
      record=R6REC, tile=tile + (f' take {x["take"]}' if x['take'] > 1 else ''), shape=shape, verdict=x['verdict'])
P('fog', 'fog', find(6, 'UI70-1'), 'stand-in', 'No fog layer exists as its own picture. The only fog is painted into the world map screens; this entry points at the computer map so a screen can show the look. Not a piece to lay over a map.', record=R6REC, tile='UI70-1', shape='computer')

# ---------- title art ----------
TNOTE = ' A whole screen: the lettering DUSK KNIGHT, the seal, the gear and the buttons are painted into it. No clean title painting and no lettering cut-out exist.'
P('title_computer', 'title art', find(5, 'UI32-1_m1'), 'stand-in', 'Round 5 UI32-1 moment 1 (the first Ride), kept in Round 6.' + TNOTE, record=R5REC, tile='UI32-1_m1', shape='computer')
P('title_ipad', 'title art', find(5, 'UI32-2_m1'), 'stand-in', 'Round 5 UI32-2 moment 1 (the first Ride), kept in Round 6.' + TNOTE, record=R5REC, tile='UI32-2_m1', shape='ipad')
for shape, pic in [('upright_phone', 'UI67-3_m1_c'), ('sideways_phone', 'UI67-4_m1')]:
    c = [x for x in L6['pictures'] if x['pic'] == pic and x['shown']]; assert len(c) == 1
    P(f'title_{shape}', 'title art', c[0]['file'], 'stand-in', f'Round 6 {pic} (the first Ride). Review verdict: {c[0]["verdict"]}.' + TNOTE, record=R6REC, tile=pic, shape=shape, verdict=c[0]['verdict'])

# ---------- app icon ----------
P('app_icon', 'app icon', R3('UI9-4'), 'passed', 'Round 3 UI9-4, 1254 by 1254, no clear ground. Its four corners are flat grey wedges (LR159), so it is not ready to export as it is.',
  record=PICK + ' His words: "UI9-4 is my pick for the icon" (about 2:33 PM MT).', tile='UI9-4')
P('app_icon_square', 'app icon', find(6, 'UI55-1_master'), 'working pick', 'Round 6 UI55-1 master: UI9-4 with the grey corners painted out to a full square (lead ruling LR159, a PROPOSAL of the Project Planner). Review verdict: pass. The picture to export from.',
  record=R6REC, tile='UI55-1_master', verdict='pass')

# ---------- card pictures: mutation stages (18) and chests (2) ----------
MU = {5: [('steel', ['forged_plate', 'war_barding', 'ironclad']), ('fire', ['ember_hooves', 'blazing_hooves', 'scorched_earth'])],
      6: [('frost', ['frost_breath', 'rime_horns', 'winter_crown']), ('holy', ['halo', 'wings_of_light', 'radiant_glory'])],
      7: [('blight', ['blight_veins', 'plague_hide', 'blightborn']), ('storm', ['static_charge', 'stormcrest', 'living_lightning'])]}
alltxt = show('game-plan/BALANCE-build.md')
for sh, lines in MU.items():
    k = 0
    for line, stages in lines:
        for s, stg in enumerate(stages, 1):
            k += 1; mid = f'mutation_{line}_{stg}'; assert mid in alltxt, mid
            pth, t = top_take(4, f'MU{sh}-{k}')
            P(mid, 'card picture', pth, 'passed', f'Round 4 tile MU{sh}-{k}' + (f' take {t}' if t > 1 else '') + f': the {line} line at stage {s}, shown on the knight and Destrier. The whole rider and horse, not an icon; no small mutation icon exists.',
              record=PICK2 + ' His words: "All the new effects, mutations look great to me".', name=stg.replace('_', ' ').title(), tile=f'MU{sh}-{k}' + (f' take {t}' if t > 1 else ''))
p4 = R3('PA4'); c4 = cells(p4, 5)
PANOTE = ' PLAN.md (Nov 28): PA1 to PA4 were "not said in this message, and left as they are". The id is this index\'s own (PROPOSAL): the catalogue has no id for it.'
P('chest_ordinary', 'card picture', p4, 'working pick', 'Round 3 sheet PA4, cell 4 of 5: the ordinary chest, closed.' + PANOTE, box=c4[3], tile='PA4-4')
P('chest_rare', 'card picture', p4, 'working pick', 'Round 3 sheet PA4, cell 5 of 5: the rare or evolution chest, closed.' + PANOTE, box=c4[4], tile='PA4-5')

# ---------- pickups (extra kind, PROPOSAL): gems, coin, potion, magnet, bomb ----------
p3 = R3('PA3'); c3 = cells(p3, 4)
for i, (pid, what) in enumerate([('pickup_xp_gem_1', 'experience gem, tier 1'), ('pickup_xp_gem_2', 'experience gem, tier 2'), ('pickup_xp_gem_3', 'experience gem, tier 3'), ('pickup_gold', 'gold coins')], 1):
    P(pid, 'pickup', p3, 'working pick', f'Round 3 sheet PA3, cell {i} of 4: {what}.' + PANOTE, box=c3[i - 1], tile=f'PA3-{i}')
for i, (pid, what) in enumerate([('pickup_heal', 'healing item'), ('pickup_magnet', 'magnet'), ('pickup_bomb', 'bomb')], 1):
    P(pid, 'pickup', p4, 'working pick', f'Round 3 sheet PA4, cell {i} of 5: {what}.' + PANOTE, box=c4[i - 1], tile=f'PA4-{i}')

# ---------- cosmetics for the Store and Outfitter (extra kind, PROPOSAL) ----------
CO_N = {1: 6, 2: 5, 3: 6, 4: 4, 5: 6, 6: 6, 7: 6, 8: 6}
for c in rows(''):
    if len(c) < 5 or not re.match(r'(armour|dye|banner|card_frame|horse_cloth)_', c[0]): continue
    pid, name, pic = c[0], c[1], c[3]
    for k, m in enumerate(re.finditer(r'CO(\d+)-(\d+)(?: take (\d+))?', pic)):
        sh, i = int(m.group(1)), int(m.group(2)); xid = pid if k == 0 else pid + '.matching_cloak'
        sub = c[0].split('_')[0] if not c[0].startswith(('card_frame', 'horse_cloth')) else c[0][:10].rstrip('_')
        if sh <= 8:
            pth, b = cell3(f'CO{sh}', i, CO_N[sh])
            ok = sh <= 4
            P(xid, 'cosmetic', pth, 'passed' if ok else 'working pick', f'Round 3 sheet CO{sh}, cell {i} of {CO_N[sh]} in reading order.' + (' Cells 4 and 5 of CO2 are rider studies, not armour, and are not indexed.' if sh == 2 else '') + ('' if ok else ' PLAN.md (Nov 28): CO5 to CO8 were "not said in this message, and left as they are".'),
              box=b, record=(PICK + ' His words: "For the armor cosmetics that you picked out all of these look great" and "I really like the dice too" [dice = dyes].') if ok else None, name=name, tile=f'CO{sh}-{i}')
        else:
            pth, t = top_take(4, f'CO{sh}-{i}')
            P(xid, 'cosmetic', pth, 'working pick', f'Round 4 tile CO{sh}-{i}' + (f' take {t}' if t > 1 else '') + '. Shown on the Round 4 page; no word of his on it is recorded.' + (' The second picture of this dye: the matching cloak.' if k else ''),
              name=name, tile=f'CO{sh}-{i}' + (f' take {t}' if t > 1 else ''))

# ---------- fields behind a run screen, one per shape ----------
FNOTE = ' Its own HUD is painted into the top of the picture and danger marks lie on the ground; no field without a HUD exists. Lay a real HUD over it only where it covers the painted one, or use it dimmed behind a panel.'
P('field_computer', 'field', find(5, 'UI50-1_m2', (1920, 1080)), 'stand-in',
  'Round 5 UI50-1 moment 2: the Borderland Keep fight at 07:42 in the view size Brandon picked, made wholly by code at 1920 by 1080 px, 80.0 px per L. MEASURED by the reference chat (round-5 README): 105 regular enemies and 1 elite on screen. True scale.' + FNOTE,
  record='references/drafts/round-5/README.md: view size "PICKED BY BRANDON at about 12:24 PM MT, Nov 29". He picked the size, not this picture.', tile='UI50-1_m2', shape='computer', px_per_pt=1.0, true_scale=True)
P('field_upright_phone', 'field', find(5, 'UI50-2_m2', (1179, 2556)), 'stand-in',
  'Round 5 UI50-2 moment 2: the same fight made wholly by code at 1179 by 2556 px (3 px per pt), 96.4 px per L. MEASURED by the reference chat: 105 regular enemies and 1 elite. True scale.' + FNOTE,
  record='references/drafts/round-5/README.md: view size "PICKED BY BRANDON at about 12:24 PM MT, Nov 29". He picked the size, not this picture.', tile='UI50-2_m2', shape='upright_phone', px_per_pt=3.0, true_scale=True)
P('field_ipad', 'field', find(5, 'UI30-2_m2'), 'stand-in',
  'Round 5 UI30-2 moment 2 (the safety window after a revive): the 07:42 crowd on the iPad. An edit by the picture generator of a by-code frame, returned at 1448 by 1086 px (1.414 px per pt), so not device pixels; body sizes follow the by-code frame. A gold revive ring is painted round the knight. No by-code crowd at 2048 by 1536 exists (UI49-2 is that size but holds six labelled figures, not a crowd).' + FNOTE,
  record=R5REC, tile='UI30-2_m2', shape='ipad', px_per_pt=round(1448 / 1024, 3), true_scale=False)
P('field_sideways_phone', 'field', find(5, 'UI30-4_m2'), 'stand-in',
  'Round 5 UI30-4 moment 2 (the safety window after a revive): the 07:42 crowd on the sideways phone. An edit by the picture generator of a by-code frame, returned at 1846 by 852 px (2.167 px per pt), so not device pixels. A gold revive ring is painted round the knight. LR223 says sideways-phone screens are laid out again; the field itself is not affected.' + FNOTE,
  record=R5REC, tile='UI30-4_m2', shape='sideways_phone', px_per_pt=round(1846 / 852, 3), true_scale=False)

# ---------- the chest screen's front-view chests: STAND-IN cuts (ruling P2-58 of G2R-13 Part 2) ----------
# Added Dec 1, 2026 by the tile form helper on the lead's order. The mattes are made by standin/make_mattes.py.
CHNOTE = (' STAND-IN (ruling P2-58, RULINGS-G2.md): the kit has a three-quarter closed chest only, so this cut of the approved Round 5 painting stands in the '
          'chest screen\'s placeholder until the kit redraw replaces it. A cut only: nothing is generated or repainted; the colours are the painting\'s own and '
          '`matte` (a grey picture in art/, as large as the box) is its alpha, which artlib.piece() lays on the crop. `alpha` false is the source picture\'s. '
          'The ring of light, the dust cloud and the rays are not in the cut.')
P('standin_chest_front_closed', 'chest', find(5, 'UI22-1_m1'), 'stand-in',
  'Round 5 UI22-1 moment 1 (the chest lands), the computer: the closed chest from the front with the sun lock, 411 by 274 px with its soft edge, '
  'the shape with the most pixels on the chest (upright phone 372, sideways phone about 380, iPad about 366 px wide).' + CHNOTE +
  ' Painted over the chest and left in the cut: the lit seam under the lid (the moment before it opens), one thin ray on the lid right of the middle strap, sparks on the base.',
  box=[630, 564, 411, 274], record=R5REC, tile='UI22-1_m1', shape='computer', matte='standin/standin_chest_front_closed_matte.png')
P('standin_chest_front_open', 'chest', find(5, 'UI22-3_m6'), 'stand-in',
  'Round 5 UI22-3 moment 6 (the summary with Redraw), the upright phone: the open chest from the front, lid up, 381 by 298 px with its soft edge. '
  'Moments 5 and 7 show the same chest (they differ from 6 by about 2% of a pixel\'s range); on the three wide shapes the cards lap the lid, and moment 2 '
  'is the burst (coins and light pour out), so this is the plainest open chest.' + CHNOTE +
  ' Painted over the chest and left in the cut: the glow inside the lid and the body with its sparks, and dust lapping the foot of the base beside both lower '
  'corner guards (two patches about 45 by 11 px).',
  box=[234, 1276, 381, 298], record=R5REC, tile='UI22-3_m6', shape='upright_phone', matte='standin/standin_chest_front_open_matte.png')

# ---------- write ----------
STAT = collections.Counter((p['kind'], p['status']) for p in PIECES)
out = {'made': subprocess.check_output('TZ=America/Boise date "+%b %-d, %Y, %-I:%M %p MT"', shell=True).decode().strip(),
       'repo': REPO, 'rev': REV,
       'how_to_read': 'path is from the repo root at rev. The pictures are not on disk in the clone (sparse checkout): read them with art/artlib.py (load(path) or piece(id)). box is [x, y, w, h] in px of the picture; null means the whole picture. Boxes of neighbours on a sheet can overlap by a few px: piece(id) clears the paint of the neighbour (join is the number of px by which parts were joined when the cells were found). content_box is the painted part of a whole-picture cut-out. alpha true means a clear ground.',
       'status_rule': 'passed = Brandon picked or praised it in his own words (record says where); a pick is not a final approval and references/approved/ is empty. working pick = the reference chat\'s shown take with no word of his on that picture. stand-in = no piece of this kind exists that a screen can place as it is; the entry says what is used meanwhile.',
       'portrait_rule': 'PROPOSAL: no picture was drawn as a portrait. A portrait is the body cut-out of the same id (kinds knight, mount, enemy, boss, lord), laid on its land painting where the plan asks for "the slain creature\'s painting in its land" (game-plan/SCREENS-menus.md).',
       'pieces': PIECES}
json.dump(out, open(os.path.join(HERE, 'art_index.json'), 'w'), indent=1, ensure_ascii=False)
print(len(PIECES), 'pieces')
for (k, s), n in sorted(STAT.items()): print(f'  {k:16s} {s:13s} {n}')
