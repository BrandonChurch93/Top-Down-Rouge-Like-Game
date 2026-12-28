#!/usr/bin/env python3
"""The second leaf of the look sample (the lead's order sm4 of Dec 9, 2026, 2:55 PM MT, to the keeper of the look
sample): hud.160, the edge marker of an elite and of a boss at an edge and at a corner; level_up.132, the strip of a
hand with its slot and rank places beside the slot of the HUD. Computer and upright phone, true size. It reads the
stills and records of work/reports/look-sample-leaf.mjs and lays ONE picture; it judges nothing. Everything is read
and written OUTSIDE the repo but the carried layouts:
  python3 work/reports/look-sample-leaf.py <folder of the stills> <folder of the approved pictures> <leaf.jpg> [the main's sha]
A marker is found by what the interface laid over the field (the still with the interface against the still of the
field alone at the same step), nearest the place the state gives the body. Where a strip or a slot lies is read from
the carried layout of its moment (src/ui/layouts). No number of the game is typed. The boxes on the approved
pictures are set by eye by the keeper and are bounds of this leaf alone."""
import json, sys
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw, ImageFont

STILLS, REFS, OUT = sys.argv[1:4]
MAIN = sys.argv[4] if len(sys.argv) > 4 else '988badfc'  # the main whose built page the stills were taken on
L = 'src/ui/layouts/'
SHAPE = {'wide': 'computer', 'phoneUpright': 'upright_phone'}
NAME = {'wide': 'computer', 'phoneUpright': 'upright phone'}
ZOOM, PAD_PT, ABOUT, NEAR, DIFFERS, GAP, W = 3, 6, 1.25, 8, 24, 24, 2600
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
f_s, f_m, f_l = (ImageFont.truetype(FONT, n) for n in (20, 26, 38))
# (the approved picture, its box by eye): the strip of the Level up screen; the slots of the HUD.
REF_BOX = {('UI3-1', 'strip'): (452, 118, 1222, 228), ('UI2-1', 'slots'): (16, 106, 448, 252), ('UI18-2', 'slots'): (12, 140, 380, 280)}
HUD_REF = {'wide': 'UI2-1', 'phoneUpright': 'UI18-2'}

def layout(screen, moment, shape):
    f = json.load(open(f'{L}{screen}/{moment}_{shape}.json'))
    return f, max(e['box'][0] + e['box'][2] for e in f['elements'] if e.get('box'))
def px(box, k, pad=PAD_PT):
    x, y, w, h = box
    return (round((x - pad) * k), round((y - pad) * k), round((x + w + pad) * k), round((y + h + pad) * k))
def union(boxes):
    return (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[0] + b[2] for b in boxes) - min(b[0] for b in boxes), max(b[1] + b[3] for b in boxes) - min(b[1] for b in boxes))
def clip(box, im):
    return (max(0, box[0]), max(0, box[1]), min(im.width, box[2]), min(im.height, box[3]))
def big(im): return im.resize((im.width * ZOOM, im.height * ZOOM), Image.NEAREST)
def record(win): return json.load(open(f'{STILLS}/{win}-leaf.json'))
def still(win, name): return Image.open(f'{STILLS}/{win}-leaf-{name}.png').convert('RGB')

def marker_size(win):
    """The composed marker's side in px of the window: the carried form `boss edge marker` of boss_warning."""
    f, shape_w = layout('boss_warning', 'warning_giant', SHAPE[win])
    el = next(e for e in f['elements'] if e['name'].startswith('boss edge marker'))
    return el, shape_w

def find_marker(win, s):
    """The box of what the interface laid over the field nearest the body's place, of about a marker's size."""
    im, field = still(win, s['name']), still(win, s['name'] + '-field')
    el, shape_w = marker_size(win); k = im.width / shape_w; side = el['box'][2] * k
    diff = np.abs(np.asarray(im).astype(int) - np.asarray(field).astype(int)).sum(axis=2) > DIFFERS
    lab, n = ndimage.label(ndimage.binary_closing(diff, iterations=2))
    want = (s['share']['x'] * im.width, s['share']['y'] * im.height); best = None
    for sl in ndimage.find_objects(lab):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if not (side / ABOUT < w < side * ABOUT and side / ABOUT < h < side * ABOUT): continue
        c = ((sl[1].start + sl[1].stop) / 2, (sl[0].start + sl[0].stop) / 2)
        d = (c[0] - want[0]) ** 2 + (c[1] - want[1]) ** 2
        if d < (side * NEAR) ** 2 and (best is None or d < best[0]): best = (d, (sl[1].start, sl[0].start, sl[1].stop, sl[0].stop))
    return im, k, side, (best[1] if best else None)

def marker_cell(win, s, what):
    im, k, side, box = find_marker(win, s)
    if box is None: return None
    pad = round(PAD_PT * k); about = round(side * 3)
    near = im.crop(clip((box[0] - about, box[1] - about, box[2] + about, box[3] + about), im))
    zoom = big(im.crop(clip((box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad), im)))
    words = [f"{NAME[win]}, {im.width} x {im.height}: {what}, the body {s['body']} in the form {s['form']}; the marker {box[2] - box[0]} x {box[3] - box[1]} px, found by what the interface laid over the field",
             f"reached by the judged tape {record(win)['tape'].split('/')[-1]}, step {s['step']}, screen {s['screen']['id']} at its moment {s['screen']['moment']}"]
    return [('about it, true size', near), ('the marker at 300 percent', zoom)], words

def door_cell(win, moment):
    im = still(win, f'open-{moment}')
    f, shape_w = layout('boss_warning', moment, SHAPE[win]); k = im.width / shape_w
    el = next(e for e in f['elements'] if e['name'].startswith('boss edge marker'))
    side = el['box'][2] * k; b = px(el['box'], k, 0); about = round(side * 3); pad = round(PAD_PT * k)
    near = im.crop(clip((b[0] - about, b[1] - about, b[2] + about, b[3] + about), im))
    zoom = big(im.crop(clip((b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad), im)))
    words = [f"{NAME[win]}, {im.width} x {im.height}: {el['name']} of the carried moment {moment}; its box {b[2] - b[0]} x {b[3] - b[1]} px, where the carried file says",
             f"reached by openScreen('boss_warning', '{moment}'): the fixed state of that moment, not a ride"]
    return [('about it, true size', near), ('the marker at 300 percent', zoom)], words

def ref(key):
    r = Image.open(f'{REFS}/{key[0]}.png').convert('RGB').crop(REF_BOX[key])
    return r

def strip_cells(win):
    rec = record(win); out = []
    hand = next(s for s in rec['stills'] if s['name'] == 'hand'); hud = next((s for s in rec['stills'] if s['name'] == 'hand-hud'), None)
    im = still(win, 'hand'); f, shape_w = layout('level_up', hand['screen']['moment'], SHAPE[win]); k = im.width / shape_w
    el = next(e for e in f['elements'] if e['name'].startswith('build strip'))
    b = clip(px(el['box'], k), im); whole = im.crop(b)
    inner = next((c for c in el.get('children', []) if c['name'] == 'build strip'), None)
    x0 = el['box'][0] + (inner['box'][0] if inner else 0); y0 = el['box'][1] + (inner['box'][1] if inner else 0); hgt = inner['box'][3] if inner else el['box'][3]
    kids = [c for c in (inner or el).get('children', []) if c.get('part') == 'slot'][:2]
    two = union([c['box'] for c in kids]); first = clip(px((x0 + two[0], y0 + two[1], two[2], two[3]), k), im)
    inside = sorted({g.get('part') for c in kids for g in c.get('children', []) if g.get('part')})
    tape = rec['tape'].split('/')[-1]
    out.append(([("the hand's strip, true size", whole), ('its first slots at 300 percent', big(im.crop(first))), ('approved UI3-1 (Level up, a wide screen), its strip', ref(('UI3-1', 'strip')))],
                [f"{NAME[win]}, {im.width} x {im.height}: {el['name']} ({el.get('part') or 'no part named on it'}); its box {b[2] - b[0]} x {b[3] - b[1]} px, where the carried file says; each slot is the part `slot`, in it: {', '.join(inside)}",
                 f"reached by the judged tape {tape}, step {hand['step']}, screen {hand['screen']['id']} at its moment {hand['screen']['moment']} (the last hand of the ride)"]))
    if hud:
        im2 = still(win, 'hand-hud'); f2, w2 = layout('hud', hud['screen']['moment'], SHAPE[win]); k2 = im2.width / w2
        slots = [e for e in f2['elements'] if e.get('part') == 'slot.hud']
        b2 = clip(px(union([e['box'] for e in slots]), k2), im2)
        two = clip(px(union([e['box'] for e in slots[:2]]), k2), im2)
        out.append(([("the HUD's slots, true size", im2.crop(b2)), ('its first slots at 300 percent', big(im2.crop(two))), (f'approved {HUD_REF[win]} (the HUD), its slots', ref((HUD_REF[win], 'slots')))],
                    [f"{NAME[win]}, {im2.width} x {im2.height}: the {len(slots)} slots of the HUD (slot.hud); their box {b2[2] - b2[0]} x {b2[3] - b2[1]} px, where the carried file says",
                     f"reached by the judged tape {tape}, step {hud['step']}, screen {hud['screen']['id']} at its moment {hud['screen']['moment']} (the last ask of the ride before that hand)"]))
    return out

def wrap(d, text, font, width):
    out, cur = [], ''
    for w in text.split(' '):
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= width: cur = t
        else: out.append(cur); cur = w
    return out + [cur]

# The leaf's blocks: a title, then rows of (pictures with a word over each, lines under).
blocks = []; missed = []
CASES = [('elite', 'edge', 'the edge marker of an elite at an edge'), ('elite', 'corner', 'the edge marker of an elite at a corner'),
         ('giant', 'edge', "the edge marker of the giant at an edge"), ('giant', 'corner', 'the edge marker of the giant at a corner'),
         ('boss', 'edge', 'the edge marker of the boss at an edge'), ('boss', 'corner', 'the edge marker of the boss at a corner')]
rows = []
for win in SHAPE:
    rec = record(win)
    for kind, place, what in CASES:
        got = None
        for s in sorted((s for s in rec['stills'] if s.get('kind') == kind and s.get('place') == place), key=lambda s: s['name']):
            if s['screen']['id'] not in ('hud', 'boss_bar'): continue
            got = marker_cell(win, s, what)
            if got: break
        if got: rows.append(got)
        else:
            tried = [s for s in rec['stills'] if s.get('kind') == kind and s.get('place') == place]
            missed.append(f"{NAME[win]}: {what}: " + (f"the tape shows the body's foot out of view at {len(tried)} kept step(s) ({', '.join(str(s['step']) for s in tried)}) and the interface laid no marker there" + (' (part of its picture is still in view; by src/ui/edge-marker.ts a marker is laid only while none of it is, read)' if kind != 'elite' else '') if tried else 'no step of the tape shows it out of view'))
    for moment in ('warning_giant', 'warning_boss'): rows.append(door_cell(win, moment))
blocks.append(('hud.160: the edge marker of an elite and of a boss off the window, a dark rounded square by code (src/ui/edge-marker.ts).', rows))
rows = []
for win in SHAPE: rows += strip_cells(win)
blocks.append(("level_up.132: the strip of a hand with its slot and rank places, beside the slots of the HUD.", rows))
HEAD = [
    "The second leaf of the look sample: hud.160 and level_up.132 as the game draws them. Built page of main " + MAIN + ", computer (1920 x 1080) and upright phone (1179 x 2556) at their true size. NOT JUDGED HERE: the look is the lead's.",
    'In each row: the part at true size, a part of it at 300 percent pixel for pixel, and the approved picture where one shows the same thing (fitted, not at true size). Under each how it was reached. Keeper of the look sample, Dec 9, 2026.',
    'NO approved picture shows an edge marker (UI2-1, UI18-1, UI18-2 looked); the composed form is drawn from a draft, Round 5 UI29-3 (the `ref` of the carried file, read). ' + ('NOT REACHED: ' + '; '.join(missed) + '.' if missed else 'Every case asked was reached.'),
]
probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
def fit(pics):
    """The approved picture is fitted to what the row leaves; the game's own pictures are never resized."""
    used = sum(p.width for _, p in pics[:2]) + GAP * 2; out = list(pics[:2])
    for word, p in pics[2:]:
        z = min((W - 80 - used) / p.width, max(pics[1][1].height, 60) * 1.0 / p.height * 1.0 if p.height > pics[1][1].height else 1.0, 1.0)
        out.append((word, p.resize((max(1, round(p.width * z)), max(1, round(p.height * z))), Image.LANCZOS)))
    return out
def row_h(pics, words): return 30 + max(p.height for _, p in pics) + 10 + sum(len(wrap(probe, t, f_s, W - 80)) for t in words) * 26 + GAP
blocks = [(t, [(fit(p), w) for p, w in rows]) for t, rows in blocks]
for _, rows in blocks:
    for pics, _ in rows: assert sum(p.width for _, p in pics) + GAP * (len(pics) - 1) <= W - 80, [p.size for _, p in pics]
H = 30 + sum(len(wrap(probe, t, f_m, W - 80)) for t in HEAD) * 34 + 20 + sum(70 + sum(row_h(p, w) for p, w in rows) for _, rows in blocks) + 30
sheet = Image.new('RGB', (W, H), (24, 24, 28)); d = ImageDraw.Draw(sheet); y = 30
for t in HEAD:
    for ln in wrap(d, t, f_m, W - 80): d.text((40, y), ln, font=f_m, fill=(235, 235, 235)); y += 34
y += 20
for title, rows in blocks:
    d.rectangle((0, y, W, y + 56), fill=(52, 44, 30))
    assert d.textlength(title, font=f_l) < W - 80, title
    d.text((40, y + 6), title, font=f_l, fill=(250, 215, 130)); y += 70
    for pics, words in rows:
        x = 40
        for word, p in pics:
            d.text((x, y), word, font=f_s, fill=(160, 160, 170)); sheet.paste(p, (x, y + 30)); x += p.width + GAP
        y += 30 + max(p.height for _, p in pics) + 10
        for t in words:
            for ln in wrap(d, t, f_s, W - 80): d.text((40, y), ln, font=f_s, fill=(200, 200, 205)); y += 26
        y += GAP
out = OUT.replace('SIZE', f'{W}x{H}')
sheet.save(out, quality=92); print(out, sheet.size); print('\n'.join(missed))
