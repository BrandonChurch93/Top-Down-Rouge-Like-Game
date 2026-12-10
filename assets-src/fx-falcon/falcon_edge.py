#!/usr/bin/env python3
"""
THE STORM FALCONS' EDGE, THREE WAYS: the leaf of rev 3 for the lead's pick (his ruling of Dec 9, 2026, 7:56 AM MT,
(4): "ONE leaf, the computer at true size and enlarged 3 times, the darkest floor and the palest paving, the
falcon and the eagle each alone and at a crowds edge, three columns: as built (rev 2), the soft light, and no
edge at all (the dark outline and the trace alone)"; (5): "one row more on the leaf of rev 3 under the red and
green set: the falcon beside a mark and inside it, the three columns as above").

The three columns are THREE BUILDS OF THE GAME'S OWN PAGE on a scratch that is never pushed (the look's name
off the list of looks that wait), each with its own scratch lay of the look's frames
(assets-src/fx-falcon/sheet_pack.mjs --edge band|soft|none; since the lead's pick of 8:56 AM MT the soft
light is the part's own two pieces and the band is made by `python3 assets-src/fx-eagle/cut.py --band`; when
the leaf was made, on 0da53a32, it was the other way about: the band committed, the soft light by --trial), each stepped through the same rides at the same steps by
assets-src/fx-pyre/pyre_views.mjs (the red and green set by its --palette red_green).

  python3 assets-src/fx-falcon/falcon_edge.py crop <col> [<run>]   cuts <out>/<col>/<level>/s<step>.png down to the dive's own
                                                               place (one box a dive, the same for the three columns) and
                                                               removes the whole still (the disk)
  python3 assets-src/fx-falcon/falcon_edge.py extra <scan.json> <dive id> ...   names dives the moments do not (the row of the red and green set)
  python3 assets-src/fx-falcon/falcon_edge.py looks            every step stilled, the band's column enlarged, for the pick of the steps
  python3 assets-src/fx-falcon/falcon_edge.py leaf --main <sha8> --out assets-src/fx-falcon/proof

leaf PROVES before the leaf is written, and breaks if a proof fails:
  1. the three stills of every row differ pixel for pixel, each from each, inside the cell shown;
  2. each still stood at the step and the world tick the page names, the same in the three columns, on the
     level's screen, its state held against the ride by the page;
  3. THE EDGE IS MEASURED ON THE STILLS: the pixels a column lays over the column with no edge (those that
     differ from it by more than SEEN of 255 on a channel) are the edge as drawn; their count, the count that
     differ by more than HARD (the solid band, where there is one), the strongest change, and the middle of the
     band's pixels against the middle of the bird as drawn (the offset, 0 wanted: the edge lies about its bird);
  4. the red and green set is read from the DRAWN still, never from the setting: the crop holds a mark's
     worth of blue pixels (the setting's own set paints a mark red).
No number of the game is typed here.
"""
import glob
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
WORK = os.path.join(ROOT, 'out/work/falcon/edge')
MOMENTS = os.path.join(ROOT, 'out/work/falcon/moments')
COLS = ['band', 'soft', 'none']
REACH = 300   # PICK: px about the dive's two known places the crop keeps
LEVELS = {'la1-1': 'LA1.1', 'la1-5': 'LA1.5'}


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def dives(level):
    """The dives of a level's moments (falcon_moments.py): form, case, the steps it holds and the screen
    places of its bird's circle on its first and last flight step named there (the window's own pixels)."""
    m = json.load(open(os.path.join(MOMENTS, f'{level}-wide.json')))
    out = []
    for form, cases in m['cases'].items():
        for case, d in cases.items():
            steps = {s['col']: s for s in d['steps']}
            places = []
            for col in ('flight-first', 'flight-last'):
                s = steps[col]
                v = s['view']
                places.append(((s['x'] - v['x']) / v['w'], (s['y'] - v['y']) / v['h']))
            out.append({'form': form, 'case': case, 'from': d['firstStep'], 'to': steps['strike-last']['step'], 'places': places, 'r': d['r'], 'viewW': steps['flight-last']['view']['w'],
                        'last': steps['flight-last']['step'], 'first': steps['flight-first']['step'], 'marks': {s['step']: s['marks'] for s in d['steps']}})
    extra = os.path.join(WORK, f'extra-{level}.json')
    if os.path.exists(extra):
        out += json.load(open(extra))
    return out


def extra(scan_path, ids):
    """Dives the moments do not name, for the row under the red and green set (a falcon that flies BESIDE a
    foe's danger mark and then INSIDE it, few bodies about it): read from the ride's own scan (falcon_ride.mjs)
    by the dive's id, written to out/work/falcon/edge/extra-<level>.json in the shape dives() returns."""
    scan = json.load(open(scan_path))
    level = os.path.basename(scan_path).split('-seed')[0].replace('falcon-', '').replace('-wide', '')
    out = []
    for i in ids:
        rows = [(l, s) for l in scan['lines'] for s in l['shapes'] if s['id'] == i]
        fl = [(l, s) for l, s in rows if s['phase'] == 'live' and s['flight']]
        places = [((s['x'] - l['view']['x']) / l['view']['w'], (s['y'] - l['view']['y']) / l['view']['h']) for l, s in (fl[0], fl[-1])]
        out.append({'form': fl[0][0]['form'], 'case': f'mark{i}', 'from': fl[0][0]['step'], 'to': fl[-1][0]['step'], 'places': places, 'r': fl[0][1]['r'], 'viewW': fl[-1][0]['view']['w'],
                    'first': fl[0][0]['step'], 'last': fl[-1][0]['step'],
                    'marks': {str(l['step']): [[m['attack'], m['phase'], m['kind'], m.get('mark')] for m in s['marks']] for l, s in fl},
                    'near': {str(l['step']): sum(1 for g in s['gaps'] if g <= 3 * s['r']) for l, s in fl}})
    json.dump(out, open(os.path.join(WORK, f'extra-{level}.json'), 'w'), indent=1)
    print(f'falcon edge: {len(out)} dives more of {level}')


def crop(col, only=None):
    at = os.path.join(WORK, col, 'index.json')
    index = json.load(open(at)) if only and os.path.exists(at) else {}
    index = {k: v for k, v in index.items() if v['run'] != only}
    for run in sorted(glob.glob(os.path.join(WORK, col, 'la1-*'))):
        name = os.path.basename(run)
        if not os.path.isdir(run) or (only and name != only):
            continue
        level = name[:5]
        views = json.load(open(os.path.join(run, 'views.json')))
        ds = dives(level)
        for st in views['stills']:
            d = [x for x in ds if x['from'] <= st['step'] <= x['to']]
            if len(d) != 1:
                raise SystemExit(f'falcon edge: step {st["step"]} of {name} is in {len(d)} dives')
            d = d[0]
            path = os.path.join(ROOT, st['file'])
            im = Image.open(path).convert('RGB')
            w, h = im.size
            xs = [(0.5 + p[0]) * w for p in d['places']]
            ys = [(0.5 + p[1]) * h for p in d['places']]
            box = [max(0, int(min(xs)) - REACH), max(0, int(min(ys)) - REACH), min(w, int(max(xs)) + REACH), min(h, int(max(ys)) + REACH)]
            key = f'{name}-{d["form"]}-{d["case"]}-s{st["step"]}'
            im.crop(box).save(os.path.join(WORK, col, key + '.png'), optimize=True)
            index[key] = {'run': name, 'level': st['level'], 'form': d['form'], 'case': d['case'], 'step': st['step'], 'tick': st['run']['tick'], 'screen': st['screen'], 'phase': st['run']['phase'],
                          'overlay': st['run']['overlay'], 'stateEqual': st['stateEqual'], 'hash': st['run']['hash'], 'stillSha256': st['sha256'], 'still': [w, h], 'box': box,
                          'pxPerL': w / d['viewW'], 'r': d['r'], 'palette': views.get('paletteAsked'), 'commit': views['commit'], 'dirty': views['dirty'], 'made': views['made'],
                          'browser': views['browser'], 'drawing': views['drawing'], 'replay': st['replay'], 'replaySha256': st['replaySha256'],
                          'firstLast': [d['first'], d['last']], 'marks': d['marks'].get(st['step'], d['marks'].get(str(st['step'])))}
            os.remove(path)
    json.dump(index, open(os.path.join(WORK, col, 'index.json'), 'w'), indent=1)
    print(f'falcon edge: {len(index)} crops of {col}')



PARTNER = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
GROUND = (16, 16, 20)
INK = (232, 228, 216)
DIM = (168, 164, 152)
WARN = (236, 190, 96)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
LIMIT = 3_000_000
SEEN = 24     # PICK: a pixel is the edge's where a column differs from the column with no edge by more than this of 255 on a channel
HARD = 96     # PICK: ... and is the edge at its strength (a band, where there is one) where it differs by more than this
TRUE = (250, 210)   # PICK: the cell at the window's own pixels
BIG = (166, 140)    # PICK: the middle of it shown again
TIMES = 3           # the lead's word: "enlarged 3 times"
BLUE = 40     # PICK: a pixel is blue where its blue stands this far of 255 over its red, and over its green (the grass and the bodies are not)
MARK_PX = 8000  # PICK: so many blue pixels in a crop are a mark's fill and not a bird's edge (a falcon's whole edge is under 1,200 px)
COL_WORDS = {'band': 'AS BUILT (rev 2): the pale band', 'soft': 'THE SOFT LIGHT (a trial, by code)', 'none': 'NO EDGE: the dark outline and the trace alone'}
FLOORS = {'la1-1': 'the darkest floor (LA1.1)', 'la1-5': 'the palest paving (LA1.5)'}
# PICKS of the leaf: the step of each dive shown (falcon_moments.py names the dives; a step of the flight where the bird stands
# clear of its foe for "alone", among the first bodies of the crowd for "at a crowd's edge"); SEEN on the stills before the leaf.
ROWS = [
    ('la1-1', 'base', 'alone', 20910, 'THE FALCON, alone, the darkest floor'),
    ('la1-1', 'base', 'crowd', 24812, 'THE FALCON at a crowd\'s edge, the darkest floor'),
    ('la1-1', 'evolved', 'alone', 26711, 'THE EAGLE, alone, the darkest floor'),
    ('la1-1', 'evolved', 'crowd', 35184, 'THE EAGLE at a crowd\'s edge, the darkest floor'),
    ('la1-5', 'base', 'alone', 12867, 'THE FALCON, alone, the palest paving'),
    ('la1-5', 'base', 'crowd', 26378, 'THE FALCON at a crowd\'s edge, the palest paving'),
    ('la1-5', 'evolved', 'alone', 30454, 'THE EAGLE, alone, the palest paving'),
    ('la1-5', 'evolved', 'crowd', 36604, 'THE EAGLE at a crowd\'s edge, the palest paving'),
    # (the dive's steps before 8238 stand under the knight's own health bar: SEEN on the looks, not shown)
    ('la1-1-rg', 'base', 'mark884', 8238, 'THE RED AND GREEN SET: the falcon BESIDE a foe\'s danger mark (a Heavy Cleave), on its line, its place by the rules still outside it; the darkest floor'),
    ('la1-1-rg', 'base', 'mark884', 8243, 'THE RED AND GREEN SET: the same falcon INSIDE the mark'),
]
# the screens of a level that runs: the play's own, and the play under a giant's warning (a banner at the window's top; the world steps on: phase live, no overlay)
LEVEL_SCREENS = ('hud', 'boss_warning')
BIRD = {'base': 'THE FALCON', 'evolved': 'THE EAGLE'}


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def load(col, key):
    return np.asarray(Image.open(os.path.join(WORK, col, key + '.png')).convert('RGB')).astype(np.int16)


def edge_place(band, none, seed):
    """The middle of the edge of the bird nearest the seed: the pixels the band lays over the still with no
    edge, joined where they touch (other birds of the same weapon fly in the same picture)."""
    from scipy import ndimage
    mask = np.abs(band - none).max(axis=2) > SEEN
    if not mask.any():
        return None
    lab, n = ndimage.label(ndimage.binary_dilation(mask, iterations=3))
    best = None
    for i in range(1, n + 1):
        ys, xs = np.nonzero((lab == i) & mask)
        if len(xs) < 40:
            continue
        c = (float(xs.mean()), float(ys.mean()))
        d = float(np.hypot(c[0] - seed[0], c[1] - seed[1]))
        if best is None or d < best[0]:
            best = (d, c, len(xs), lab == i)
    return best


def seed_of(ix):
    """Where the dive's bird is looked for in the crop: between the two places the dive's moments name, by the step."""
    level = ix['run'][:5]
    d = [x for x in dives(level) if x['form'] == ix['form'] and x['case'] == ix['case']][0]
    w, h = ix['still']
    t = 0 if d['last'] == d['first'] else min(1, max(0, (ix['step'] - d['first']) / (d['last'] - d['first'])))
    x = (0.5 + d['places'][0][0] + t * (d['places'][1][0] - d['places'][0][0])) * w - ix['box'][0]
    y = (0.5 + d['places'][0][1] + t * (d['places'][1][1] - d['places'][0][1])) * h - ix['box'][1]
    return x, y


def looks():
    """Every step stilled, the band's column enlarged, for the pick of the steps: out/work/falcon/edge/looks-<run>.png."""
    ib = json.load(open(os.path.join(WORK, 'band', 'index.json')))
    by = {}
    for key, ix in ib.items():
        by.setdefault((ix['run'], ix['form'], ix['case']), []).append((ix['step'], key, ix))
    for run in sorted({k[0] for k in by}):
        rows = [(k, sorted(v)) for k, v in sorted(by.items()) if k[0] == run]
        cw, ch = 300, 260
        sheet = Image.new('RGB', (max(len(v) for _, v in rows) * (cw * 2 + 6), len(rows) * (ch * 2 + 26)), GROUND)
        dr = ImageDraw.Draw(sheet)
        for r, (k, v) in enumerate(rows):
            for c, (step, key, ix) in enumerate(v):
                band, none = load('band', key), load('none', key)
                got = edge_place(band, none, seed_of(ix))
                cx, cy = got[1] if got else seed_of(ix)
                x0, y0 = int(cx - cw / 2), int(cy - ch / 2)
                cell = Image.fromarray(band.astype(np.uint8)).crop((x0, y0, x0 + cw, y0 + ch)).resize((cw * 2, ch * 2), Image.NEAREST)
                sheet.paste(cell, (c * (cw * 2 + 6), r * (ch * 2 + 26) + 24))
                dr.text((c * (cw * 2 + 6) + 4, r * (ch * 2 + 26) + 4), f'{k[1]} {k[2]} step {step}; edge {got[2] if got else 0} px, {got[0]:.0f} px from the seed' if got else f'{k[1]} {k[2]} step {step}: NO EDGE FOUND', font=font(15), fill=INK)
        out = os.path.join(WORK, f'looks-{run}.jpg')
        sheet.save(out, quality=88)
        print(out, sheet.size)



def wrap(dr, text, f, width):
    words, lines, line = text.split(' '), [], ''
    for w in words:
        t = (line + ' ' + w).strip()
        if dr.textlength(t, font=f) <= width or not line:
            line = t
        else:
            lines.append(line)
            line = w
    if line:
        lines.append(line)
    return lines


def leaf(main, out_dir, rows):
    idx = {c: json.load(open(os.path.join(WORK, c, 'index.json'))) for c in COLS}
    measures = {'made by': 'assets-src/fx-falcon/falcon_edge.py leaf', 'main': main, 'seen': SEEN, 'hard': HARD, 'trueCellPx': TRUE, 'enlargedFromPx': BIG, 'times': TIMES,
                'softLight': json.load(open(os.path.join(WORK, 'soft.json'))), 'rows': []}
    one = next(iter(idx['band'].values()))
    measures['stills'] = {'by': 'assets-src/fx-pyre/pyre_views.mjs on the built page of a scratch over the commit named (the working tree dirty by the scratch: the look\'s name off the list of looks that wait, the look\'s frames scratch-laid)',
                          'commit': one['commit'], 'dirty': one['dirty'], 'browser': one['browser'], 'drawing': one['drawing'], 'window': one['still'], 'made': sorted({v['made'] for c in COLS for v in idx[c].values()})}
    cells = []
    for run, form, case, step, words in rows:
        key = f'{run}-{form}-{case}-s{step}'
        ix = {c: idx[c][key] for c in COLS}
        # proof 2: the same step, tick, state and box in the three columns, on the level's screen
        for c in COLS:
            i = ix[c]
            same = all(i[k] == ix['band'][k] for k in ('step', 'tick', 'hash', 'box', 'replaySha256', 'level', 'palette', 'still'))
            if not same or i['phase'] != 'live' or i['overlay'] is not None or i['screen']['id'] not in LEVEL_SCREENS:
                raise SystemExit(f'falcon edge: {key} of {c} did not stand as the band\'s did ({i["step"]}, {i["tick"]}, {i["hash"]}, {i["screen"]}, {i["phase"]})')
        px = {c: load(c, key) for c in COLS}
        got = edge_place(px['band'], px['none'], seed_of(ix['band']))
        if got is None:
            raise SystemExit(f'falcon edge: no edge found on {key}')
        _, (cx, cy), _, blob = got
        x0, y0 = int(round(cx - TRUE[0] / 2)), int(round(cy - TRUE[1] / 2))
        h, w = px['band'].shape[:2]
        if x0 < 0 or y0 < 0 or x0 + TRUE[0] > w or y0 + TRUE[1] > h:
            raise SystemExit(f'falcon edge: the cell of {key} leaves its crop')
        cut = {c: px[c][y0:y0 + TRUE[1], x0:x0 + TRUE[0]] for c in COLS}
        # proof 1: the three differ pixel for pixel, each from each, inside the cell shown
        pairs = {}
        for a_, b_ in (('band', 'soft'), ('band', 'none'), ('soft', 'none')):
            n = int((np.abs(cut[a_] - cut[b_]).max(axis=2) > 0).sum())
            if n == 0:
                raise SystemExit(f'falcon edge: {key}: {a_} and {b_} are equal pixel for pixel')
            pairs[f'{a_} against {b_}, px that differ'] = n
        # proof 3: the edge as drawn, of THIS bird (the band's own pixels and their near neighbours)
        from scipy import ndimage
        about = ndimage.binary_dilation(blob, iterations=6)
        edge = {}
        for c in ('band', 'soft'):
            d = np.abs(px[c] - px['none']).max(axis=2)
            d = np.where(about, d, 0)
            ys, xs = np.nonzero(d > SEEN)
            edge[c] = {'px over SEEN': int(len(xs)), 'px over HARD': int((d > HARD).sum()), 'strongest of 255': int(d.max()),
                       'mean of the px over SEEN': round(float(d[d > SEEN].mean()), 1) if len(xs) else 0,
                       'middle in the window px': [round(float(xs.mean()) + ix[c]['box'][0], 1), round(float(ys.mean()) + ix[c]['box'][1], 1)] if len(xs) else None}
        if edge['soft']['px over SEEN'] == 0:
            raise SystemExit(f'falcon edge: the soft light lays nothing on {key}')
        off = [round(edge['soft']['middle in the window px'][i] - edge['band']['middle in the window px'][i], 1) for i in (0, 1)]
        row = {'row': words, 'run': run, 'level': ix['band']['level'], 'form': form, 'case': case, 'step': step, 'tick': ix['band']['tick'], 'stateHash': ix['band']['hash'],
               'stateEqual': ix['band']['stateEqual'], 'screen': ix['band']['screen'], 'palette': ix['band']['palette'] or 'the setting\'s own', 'cellAtWindowPx': [x0 + ix['band']['box'][0], y0 + ix['band']['box'][1], TRUE[0], TRUE[1]],
               'stillSha256': {c: ix[c]['stillSha256'] for c in COLS}, **pairs, 'edge over the still with none': edge, 'the soft light\'s middle from the band\'s, px (0 wanted)': off,
               'marksAtTheBird': ix['band'].get('marks')}
        if ix['band']['palette']:
            # proof 4: the set read from the drawn still
            b = px['none']
            blue = int((((b[:, :, 2] - b[:, :, 0]) > BLUE) & (b[:, :, 2] > b[:, :, 1])).sum())
            row['the set on the drawn still (the whole crop, the column with no edge)'] = {'px whose blue stands over their red by more than %d and over their green' % BLUE: blue, 'of': int(b.shape[0] * b.shape[1]),
                                                                                         'says': 'the mark\'s fill and line are blue: the red and green set took (the setting\'s own set paints a mark red)'}
            if blue < MARK_PX:
                raise SystemExit(f'falcon edge: {key}: the still does not show the red and green set\'s mark ({blue} px)')
        measures['rows'].append(row)
        cells.append((words, row, cut))

    # the leaf
    pad, gap = 22, 10
    label_w = 300
    big = (BIG[0] * TIMES, BIG[1] * TIMES)
    col_w = TRUE[0] + 6 + big[0]
    row_h = big[1] + 12
    W = pad * 2 + label_w + 3 * col_w + 2 * 18
    head = [
        ('Dusk Knight: the Storm Falcons, rev 3, THE EDGE THREE WAYS, for the lead\'s pick. The computer (1920x1080), each cell at the window\'s own pixels and its middle again enlarged 3 times.', 21, True, INK),
        (PARTNER, 16, False, WARN),
        (f'Stills of the GAME\'S OWN PAGE over main {main}, three builds of one scratch that is never pushed (the look off the list of looks that wait), the same rides at the same steps; only the edge\'s two frames differ. '
         'AS BUILT: rev 2\'s band (whole for 0.07 of the bird\'s radius, then soft). THE SOFT LIGHT: no band; the light is at its most on the outline and falls from there to nothing over the same reach. NO EDGE: neither frame laid. '
         'A trial by code: no take, nothing of the three is built into the head; the bird\'s picture, its trace and its strike are the same in all three.', 15, False, DIM),
        ('MEASURED on the stills (the script breaks otherwise): the three stills of every row differ pixel for pixel; each stood at the same step, tick and state; under each row, the edge as drawn: the px it changes over the still with no edge, '
         f'and how many of them by more than {HARD} of 255 (a band). The last two rows: the red and green set, set as a player sets it and read back from the drawn still.', 15, False, DIM),
    ]
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    head_lines = []
    for text, size, bold, ink in head:
        f = font(size, bold)
        for ln in wrap(probe, text, f, W - 2 * pad):
            head_lines.append((ln, f, ink, size + 6))
        head_lines.append(('', f, ink, 6))
    head_h = sum(hh for *_, hh in head_lines)
    H = pad + head_h + 34 + len(cells) * (row_h + gap) + pad
    sheet = Image.new('RGB', (W, H), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = pad
    for ln, f, ink, hh in head_lines:
        if ln:
            dr.text((pad, y), ln, font=f, fill=ink)
        y += hh
    for i, c in enumerate(COLS):
        dr.text((pad + label_w + i * (col_w + 18), y + 6), COL_WORDS[c], font=font(17, True), fill=INK)
    y += 34
    for words, row, cut in cells:
        ty = y
        for ln in wrap(dr, words, font(16, True), label_w - 14):
            dr.text((pad, ty), ln, font=font(16, True), fill=INK)
            ty += 21
        ty += 4
        e = row['edge over the still with none']
        notes = [f'step {row["step"]}, tick {row["tick"]}',
                 f'the band: {e["band"]["px over SEEN"]} px changed, {e["band"]["px over HARD"]} of them by more than {HARD}; strongest {e["band"]["strongest of 255"]}',
                 f'the soft light: {e["soft"]["px over SEEN"]} px changed, {e["soft"]["px over HARD"]} of them by more than {HARD}; strongest {e["soft"]["strongest of 255"]}',
                 f'the two edges\' middles lie {row["the soft light\'s middle from the band\'s, px (0 wanted)"]} px apart (0 wanted)']
        for n in notes:
            for ln in wrap(dr, n, font(13), label_w - 14):
                dr.text((pad, ty), ln, font=font(13), fill=DIM)
                ty += 17
            ty += 3
        for i, c in enumerate(COLS):
            x = pad + label_w + i * (col_w + 18)
            true = Image.fromarray(cut[c].astype(np.uint8))
            sheet.paste(true, (x, y))
            bx, by = (TRUE[0] - BIG[0]) // 2, (TRUE[1] - BIG[1]) // 2
            sheet.paste(true.crop((bx, by, bx + BIG[0], by + BIG[1])).resize(big, Image.NEAREST), (x + TRUE[0] + 6, y))
            dr.text((x, y + TRUE[1] + 4), 'true size', font=font(12), fill=DIM)
        y += row_h + gap
    os.makedirs(out_dir, exist_ok=True)
    name = f'Dusk Knight - Storm Falcons rev 3, the edge three ways (as built, the soft light, no edge), computer at true size and enlarged 3 times - main {main} - {W}x{H}.jpg'
    path = os.path.join(out_dir, name)
    for q in (92, 90, 88, 86, 84, 82, 80, 78, 75, 72, 70):
        sheet.save(path, quality=q, subsampling=0 if q >= 84 else 2)
        if os.path.getsize(path) <= LIMIT:
            break
    else:
        raise SystemExit('falcon edge: the leaf does not fit under the limit')
    measures['leaf'] = {'file': os.path.relpath(path, ROOT), 'bytes': os.path.getsize(path), 'sha256': sha(path), 'px': [W, H], 'quality': q}
    json.dump(measures, open(os.path.join(HERE, 'edge-measures.json'), 'w'), indent=1)
    print(path, os.path.getsize(path), 'B, quality', q)


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == 'crop':
        crop(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
    elif len(sys.argv) >= 4 and sys.argv[1] == 'extra':
        extra(sys.argv[2], [int(v) for v in sys.argv[3:]])
    elif len(sys.argv) >= 2 and sys.argv[1] == 'looks':
        looks()
    elif len(sys.argv) >= 2 and sys.argv[1] == 'leaf':
        arg = lambda n: sys.argv[sys.argv.index(n) + 1]
        leaf(arg('--main'), arg('--out'), ROWS)
    else:
        raise SystemExit(__doc__)
