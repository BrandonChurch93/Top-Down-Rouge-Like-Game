#!/usr/bin/env python3
"""TWO SHEETS OF THE GAME'S OWN PAGE, EACH IN THE FOUR WINDOWS, after corner-still.sh's stills:

  corner-still.py corner "<short name of the main>" "<words of the tree>"
      THE KNIGHT IN THE UPPER LEFT CORNER OF A WALLED MAP, THE INTERFACE ON, risen and under the Revive prompt (my
      own NOT DONE line since the still at the top wall; BUILD-53 point 3: `at a wall NO PART OF THE PAINTED KNIGHT
      LIES UNDER ANY PIECE OF THE TOP INTERFACE, the weapons' tray included ... the wall's built still ... taken in
      that upper left corner with the interface on`).
  corner-still.py prompt "<short name of the main>" "<words of the tree>"
      THE KNIGHT WHOLE UNDER THE REVIVE PROMPT, IN THE OPEN, ANEW (row O907 of work/OWED.md; BUILD-37 10 (b);
      game-plan/SCREENS-run.md l.1129: `nothing is tinted within 4 L of the rider's ground pivot`).

The lead's mail of Dec 4, 2026, 10:32 PM MT, point 5: a still that shows a body is made from the 9:28 PM main or
later and its name says which main.

IT PROVES BEFORE IT WRITES, on the stills themselves: that every still is its window's own size; that each still
with the interface differs from its twin without; that his plume is found on every still it reads him from (the
page without the interface). `corner` proves beside, on the ride's own facts, that the rules hold him at the left
and the top wall of their bounds (the two stand-offs equal and under 1 L). `prompt` proves beside that under the
prompt he is in his own colours: the red of his plume is, channel for channel, within WHOLE_BY of the red of his
plume as he stands early in the same ride, and no fewer than HALF of its pixels. Where one of these does not hold
it stops with `NOT PROVEN` and writes nothing. What it measures beside, and only says: how much of his box the
interface draws over and how far its lower side hangs under his plume's top (the claim of BUILD-53 point 3 holds
where nothing of it lies in his box); how much darker his box is under the prompt; how near to his ground point
the nearest pixel lies that the prompt changes. The sheet's own picks, no number of the game, are the named
values below and those of wall-still.py, whose hands it uses. The words a fresh eye would fault are
corner-still-sheet.json's.
"""
import glob, importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
spec = importlib.util.spec_from_file_location('wall_still', os.path.join(HERE, 'wall-still.py'))
ws = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ws)
OUT = os.path.join(ROOT, 'out/work/rider/corner')
PROOF = os.path.join(HERE, 'proof')
WORDS = json.load(open(os.path.join(HERE, 'corner-still-sheet.json')))
BOX_L = (1.3, 0.1, 1.6)                # his box: L either side of his plume's middle column, L above the plume's top, L below it
NECK_L = 0.3                           # his plume's columns: this many L either side of its middle column
GROUND_L = 1.4                         # his ground point: this many L under his plume's top, in its middle column
FILLED = 0.85                          # a piece of red that fills this share of its own box is a bar, not paint of his
ABOVE_L, BESIDE_L = 1.0, 1.2           # his plume: the topmost piece of red no higher than this over his cape's top and no further beside its middle
CORNER_CUT_L = (3.0, 3.4, 3.2, 2.6)    # the corner's cut: L left of his plume, L right of it, L above its top, L below it
OPEN_CUT_L = 4.3                       # the open's cut: this many L each way from his ground point
CLEAR_L = 4.0                          # the plan's clear ground under the prompt (game-plan/SCREENS-run.md l.1129), said in the sheet's words only
PLUME_BY_L = 0.25                      # his plume's top is found within this of where the rules' place and GROUND_L put it
SAME_L = 0.01                          # two stand-offs are one where they differ by less than this
ON_HIM_L = 0.5                         # a body of the rules this near his place stands on him
WHOLE_BY, HALF = 12, 0.5               # `in his own colours`: see the head


def still(folder):
    files = [f for f in glob.glob(os.path.join(OUT, folder, '*.png'))]
    if len(files) != 1: ws.stop(f'{folder}: {len(files)} stills, one is asked')
    rec = json.load(open(os.path.join(OUT, folder, 'view.json')))['files'][0]
    return Image.open(files[0]).convert('RGB'), rec


def find_him(px, L, region, name):
    """his plume on a still without the interface: (middle column, top row, its pieces' mask) in the still's own pixels"""
    x0, y0, x1, y1 = region
    lab, n = ndimage.label(ws.red(px)[y0:y1, x0:x1])
    pieces = []
    for i in range(1, n + 1):
        ys, xs = np.where(lab == i)
        if len(ys) < ws.PLUME: continue
        if len(ys) >= FILLED * (xs.max() - xs.min() + 1) * (ys.max() - ys.min() + 1): continue      # a bar
        pieces.append((len(ys), i, int(ys.min()), float(xs.mean())))
    if not pieces: ws.stop(f'{name}: no red of his is found')
    _, _, cape_top, cape_x = max(pieces)
    plumes = [p for p in pieces if cape_top - ABOVE_L * L <= p[2] <= cape_top and abs(p[3] - cape_x) <= BESIDE_L * L]
    if not plumes: ws.stop(f'{name}: his plume is not found over his cape')
    _, i, top, cx = min(plumes, key=lambda p: p[2])
    mask = np.zeros(px.shape[:2], bool)
    mask[y0:y1, x0:x1] = lab == i
    return int(round(cx)) + x0, top + y0, mask


def box_of(cx, top, L, w, h):
    return [max(0, int(cx - BOX_L[0] * L)), max(0, int(top - BOX_L[1] * L)), min(w, int(cx + BOX_L[0] * L)), min(h, int(top + BOX_L[2] * L))]


def lum(px):
    return px.astype(float).sum(axis=2) / 3


def ride_sha(name):
    import hashlib
    return hashlib.sha256(open(os.path.join(OUT, name + '.json'), 'rb').read()).hexdigest()


def place_px(stand, size):
    """his ground point on a still, from the rules' own numbers of that step (wall-ride.mjs, `stand`): the rectangle shown is the window"""
    v, r = stand['view'], stand['rider']
    return (r['x'] - (v['x'] - v['w'] / 2)) / v['w'] * size[0], (r['y'] - (v['y'] - v['h'] / 2)) / v['h'] * size[1]


def corner(name, size):
    facts = json.load(open(os.path.join(OUT, name + '.facts.json')))
    b, at = facts.get('bounds'), facts['riseAt']
    if not b or b.get('x0') is None or b.get('y0') is None: ws.stop(f'{name}: the rules\' bounds hold no left or no top wall: {b}')
    off_x, off_y = at['x'] - b['x0'], at['y'] - b['y0']
    if not (0 < off_x < 1 and 0 < off_y < 1 and abs(off_x - off_y) < SAME_L):
        ws.stop(f'{name}: he rose at ({at["x"]}, {at["y"]}), {off_x:.3f} L from the left wall and {off_y:.3f} L from the top wall: no corner holds him')
    # WHAT THE RULES WERE HANDED: the app's view, with the foot of what hangs over the field where the window has a tray (R96). A ride
    # handed the ground and the strip alone is no player's ride (my false fault of Dec 5, 1:02 AM MT): it is stopped here.
    handed = facts['view']
    if 'hudOver' not in handed: ws.stop(f'{name}: the ride handed the rules a view with no part over the field ({sorted(handed)}): not the app\'s view')
    (on_i, rec), (off_i, _), (pon_i, prec), (poff_i, _) = (still(f'{k}-{name}{o}') for k in ('view', 'prompt') for o in ('', '-off'))
    for im in (on_i, off_i, pon_i, poff_i):
        if im.size != size: ws.stop(f'{name}: a still is {im.size}, the window is {size}')
    for r in (rec, prec):
        if r['replaySha256'] != ride_sha(name): ws.stop(f'{name}: a still is of another ride than the facts')
    w, h = size
    L = w / facts['view']['w']
    near = facts['afterRise']
    out = dict(window=name, size=list(size), pxPerL=round(L, 3), at=at, bounds=b, standOffL=[round(off_x, 3), round(off_y, 3)],
               handed=dict(w=handed['w'], h=handed['h'], hudTop=handed.get('hudTop'), hudTray=handed.get('hudTray'), hudOverParts=len(handed['hudOver'])),
               onHim=[dict(body=e['body'], form=e['form'], hp=round(e['hp']), maxHp=round(e['maxHp']), awayL=round(float(np.hypot(e['dx'], e['dy'])), 2))
                      for e in facts['nearAtEnd'] if np.hypot(e['dx'], e['dy']) <= ON_HIM_L],
               riseTick=facts['riseTick'],
               nearestAtPrompt=dict(tick=facts['atPrompt']['tick'], **{k: (round(v, 3) if k == 'awayL' else {a: round(b, 3) for a, b in v.items()} if k == 'at' else v) for k, v in facts['atPrompt']['nearest'].items()}),
               nearestAfterRise=[dict(tick=n['tick'], ticksAfterRise=n['tick'] - facts['riseTick'], **{k: (round(v, 3) if k == 'awayL' else {a: round(b, 3) for a, b in v.items()} if k == 'at' else v) for k, v in n['nearest'].items()})
                                 for n in (near[0], near[len(near) // 2], near[-1])],
               leastNearestAfterRiseL=round(min(n['nearest']['awayL'] for n in near), 3), mostNearestAfterRiseL=round(max(n['nearest']['awayL'] for n in near), 3))
    cuts = []
    for key, a_i, z_i, r, stand in (('risen', on_i, off_i, rec, facts['atEnd']), ('prompt', pon_i, poff_i, prec, facts['atPrompt'])):
        if stand['step'] != r['step']: ws.stop(f'{name}, {key}: the still is of step {r["step"]}, the facts of step {stand["step"]}')
        a, z = np.asarray(a_i), np.asarray(z_i)
        d = (a != z).any(axis=2)
        if not d.any(): ws.stop(f'{name}, {key}: the still with the interface equals the still without, pixel for pixel')
        # his place by the rules, on the still's own pixels; his plume is looked for only in his own box over it (a body's bar is red too)
        gx, gy = place_px(stand, size)
        top0 = gy - GROUND_L * L
        box = box_of(gx, top0, L, w, h)
        cx, top, mask = find_him(z, L, (box[0], box[1], box[2], int(gy)), f'{name}, {key}')
        if abs(top - top0) > PLUME_BY_L * L: ws.stop(f'{name}, {key}: his plume\'s top is found at row {top}, the rules put it near row {top0:.0f}')
        inside = d[box[1]:box[3], box[0]:box[2]]
        foot = stand['hudFootL'] * L                    # the foot of what hangs over the field, in the still's rows, by the rules
        red_off, red_on = z[mask].astype(float).mean(axis=0), a[mask].astype(float).mean(axis=0)
        m = dict(step=r['step'], tick=r['run']['tick'], stillSha256=r['sha256'], replaySha256=r['replaySha256'], groundPoint=[round(gx, 1), round(gy, 1)],
                 plume=[cx, top], hisBox=box, boxPx=int(inside.size), differsInHisBoxPx=int(inside.sum()),
                 hudFootRow=round(foot, 1), groundUnderHudFootL=round((gy - foot) / L, 3), plumeTopUnderHudFootPx=round(top - foot, 1),
                 plumePx=int(mask.sum()), plumePxChanged=int(d[mask].sum()),
                 plumeRed=[[round(float(v), 1) for v in red_off], [round(float(v), 1) for v in red_on]],
                 lumOnPlume=[round(float(lum(z)[mask].mean()), 1), round(float(lum(a)[mask].mean()), 1)],
                 lumInHisBox=[round(float(lum(z)[box[1]:box[3], box[0]:box[2]].mean()), 1), round(float(lum(a)[box[1]:box[3], box[0]:box[2]].mean()), 1)])
        out[key] = m
        cut = (max(0, int(cx - CORNER_CUT_L[0] * L)), max(0, int(top - CORNER_CUT_L[2] * L)), min(w, int(cx + CORNER_CUT_L[1] * L)), min(h, int(top + CORNER_CUT_L[3] * L)))
        m['cut'] = list(cut)
        cuts.append(a_i.crop(cut))
        if key == 'risen':
            out['risenStepsAfterTheRise'] = r['step'] - facts['riseStep']
            hud = d
    # the interface over him, read on the risen pair (under the prompt the whole picture differs): the lowest row the interface draws in
    # the columns of his box above his ground, against his plume's top; the same interface stands under the prompt. His box holds his
    # paint over his ground (from BOX_L[1] L over his plume's top, BOX_L[0] L either side): no pixel of the interface in it is none on his paint.
    for key in ('risen', 'prompt'):
        cx, top = out[key]['plume']
        box = out[key]['hisBox']
        rows = np.where(hud[:box[3], box[0]:box[2]].any(axis=1))[0]
        under = int(rows.max()) if len(rows) else -1
        out[key]['interfaceLowestRowInHisBoxsColumns'] = under
        out[key]['interfaceUnderHisPlumesTopPx'] = under - top + 1          # above 0: it hangs that far over him; else he is clear by that much
        out[key]['interfacePxInHisBox'] = int(hud[box[1]:box[3], box[0]:box[2]].sum())
    return out, cuts, on_i


def prompt(name, size):
    facts = json.load(open(os.path.join(OUT, f'open-{name}.facts.json')))
    (on_i, rec), (off_i, _), (st_i, srec) = still(f'open-{name}'), still(f'open-{name}-off'), still(f'stand-{name}-off')
    for im in (on_i, off_i, st_i):
        if im.size != size: ws.stop(f'{name}: a still is {im.size}, the window is {size}')
    w, h = size
    L = w / facts['view']['w']
    a, z, s = np.asarray(on_i), np.asarray(off_i), np.asarray(st_i)
    d = (a != z).any(axis=2)
    if not d.any(): ws.stop(f'{name}: the still with the prompt equals the still without, pixel for pixel')
    mid = (int(w / 2 - 3 * L), max(0, int(h / 2 - 3 * L)), int(w / 2 + 3 * L), min(h, int(h / 2 + 3 * L)))
    cx, top, mask = find_him(z, L, mid, f'{name}, under the prompt')
    scx, stop_, smask = find_him(s, L, mid, f'{name}, standing')
    red_now, red_was = z[mask].astype(float).mean(axis=0), s[smask].astype(float).mean(axis=0)
    apart = float(np.abs(red_now - red_was).max())
    if apart > WHOLE_BY: ws.stop(f'{name}: the red of his plume under the prompt {red_now.round(1)} stands {apart:.1f} from the red of his plume as he stands {red_was.round(1)}')
    if mask.sum() < HALF * smask.sum(): ws.stop(f'{name}: his plume holds {int(mask.sum())} px of red under the prompt, {int(smask.sum())} as he stands')
    box = box_of(cx, top, L, w, h)
    gx, gy = cx, top + GROUND_L * L
    ys, xs = np.where(d)
    far = np.sqrt((ys - gy) ** 2 + (xs - gx) ** 2) / L
    out = dict(window=name, size=list(size), pxPerL=round(L, 3), at=facts['riseAt'], step=rec['step'], tick=rec['run']['tick'], standStep=srec['step'],
               stillSha256=rec['sha256'], replaySha256=rec['replaySha256'], plume=[cx, top], hisBox=box, groundPoint=[round(gx, 1), round(gy, 1)],
               plumeRed=[[round(float(v), 1) for v in red_now], [round(float(v), 1) for v in red_was]], plumeRedApart=round(apart, 1),
               plumeRedPx=[int(mask.sum()), int(smask.sum())], differsInHisBoxPx=int(d[box[1]:box[3], box[0]:box[2]].sum()),
               nearestChangedPxL=round(float(far.min()), 2), changedWithin4LPx=int((far <= CLEAR_L).sum()),
               lumInHisBox=[round(float(lum(z)[box[1]:box[3], box[0]:box[2]].mean()), 1), round(float(lum(a)[box[1]:box[3], box[0]:box[2]].mean()), 1)])
    r = int(OPEN_CUT_L * L)
    cut = (max(0, int(gx) - r), max(0, int(gy) - r), min(w, int(gx) + r), min(h, int(gy) + r))
    out['cut'] = list(cut)
    return out, [on_i.crop(cut)], on_i


def sheet(title, tree, rows, foot_words, cap, name, short, record, per_row):
    f, fb = ImageFont.truetype(ws.FONT, 17), ImageFont.truetype(ws.FONT, 22)
    pad, lh = 16, 22
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    cw = max(sum(c.width for c in cuts) + pad * (len(cuts) - 1) for _, cuts in rows)
    ch = max(c.height for _, cuts in rows for c in cuts)
    W = pad * (per_row + 1) + cw * per_row
    lines = [[l for words in texts for l in ws.wrap(probe, words, f, cw)] for texts, _ in rows]
    cap = max(len(l) for l in lines) * lh + 8
    head = ws.wrap(probe, title + ' ' + tree, fb, W - 2 * pad)
    foot = ws.wrap(probe, foot_words, f, W - 2 * pad) + ws.wrap(probe, ws.STATUS, f, W - 2 * pad)
    top = pad + len(head) * 28 + 8
    n = (len(rows) + per_row - 1) // per_row
    H = top + n * (ch + cap + pad) + len(foot) * lh + pad
    im = Image.new('RGB', (W, H), (24, 24, 28))
    dr = ImageDraw.Draw(im)
    for i, line in enumerate(head): dr.text((pad, pad + i * 28), line, font=fb, fill=(240, 236, 220))
    for i, (_, cuts) in enumerate(rows):
        x, y = pad + (i % per_row) * (cw + pad), top + (i // per_row) * (ch + cap + pad)
        for j, line in enumerate(lines[i]): dr.text((x, y + j * lh), line, font=f, fill=(240, 236, 220))
        for c in cuts: im.paste(c, (x, y + cap)); x += c.width + pad
    y = top + n * (ch + cap + pad)
    for i, line in enumerate(foot): dr.text((pad, y + i * lh), line, font=f, fill=(240, 236, 220))
    for old in os.listdir(PROOF):
        if old.startswith(f'Dusk Knight - {name}'): _removes_nothing(os.path.join(PROOF, old))
    path = os.path.join(PROOF, f'Dusk Knight - {name} on main {short} - {W}x{H}.jpg')
    size, q = ws.jpeg(im, path)
    record['sheet'] = dict(file=os.path.basename(path), bytes=size, quality=q)
    print(os.path.basename(path), size, q)


def whole(on, words, size, lead, short):
    for old in os.listdir(PROOF):
        if old.startswith(f'Dusk Knight - {lead}') and old.endswith(f', {words} - {size[0]}x{size[1]}.jpg'): _removes_nothing(os.path.join(PROOF, old))
    path = os.path.join(PROOF, f'Dusk Knight - {lead} on main {short}, {words} - {size[0]}x{size[1]}.jpg')
    size_b, q = ws.jpeg(on, path)
    return dict(file=os.path.basename(path), bytes=size_b, quality=q)


def main(mode, short, tree):
    os.makedirs(PROOF, exist_ok=True)
    got, rows = [], []
    for name, words, size in ws.WINDOWS:
        if mode == 'corner':
            m, cuts, on = corner(name, size)
            m['whole'] = whole(on, words, size, 'The knight risen in the upper left corner of a walled map, the interface on,', short)
            r, p = m['risen'], m['prompt']
            hd = m['handed']
            tray = f"the tray's foot {hd['hudTray']:.3f} L" if hd['hudTray'] is not None else 'no tray lower than the strip'
            texts = [f'{words.upper()} {size[0]}x{size[1]}, 100 percent. THE RULES WERE HANDED the app\'s view (windowView): the strip {hd["hudTop"]:.3f} L, {tray}, {hd["hudOverParts"]} parts over the field. '
                     f'By the rules he stands {m["standOffL"][0]} L from the left wall and {m["standOffL"][1]} L from the top wall, his ground {r["groundUnderHudFootL"]} L under the foot of what hangs over the field.',
                     f'LEFT, RISEN, step {r["step"]}, {m["risenStepsAfterTheRise"]} steps after the rise. MEASURED on the still: the interface draws {r["interfacePxInHisBox"]:,} of the {r["boxPx"]:,} px of his box '
                     f'(the box holds his paint over his ground); its lowest row in the box\'s columns ends {-r["interfaceUnderHisPlumesTopPx"]} px above his plume\'s top.',
                     f'RIGHT, UNDER THE REVIVE PROMPT, step {p["step"]}. MEASURED: the interface draws {p["interfacePxInHisBox"]:,} px in his box. ON HIS OWN PAINT (the {p["plumePx"]} px of his plume): {p["plumePxChanged"]} differ from the still without the interface; '
                     f'their red is {p["plumeRed"][1]} where it is {p["plumeRed"][0]} without, their mean light {p["lumOnPlume"][1]} of 255 where it is {p["lumOnPlume"][0]}.',
                     f'THE NEAREST BODY OF THE RULES, by the ride\'s facts (its state\'s word beside it): at the prompt (tick {m["nearestAtPrompt"]["tick"]}) {m["nearestAtPrompt"]["body"]} ({m["nearestAtPrompt"]["form"]}, {m["nearestAtPrompt"]["st"]}) {m["nearestAtPrompt"]["awayL"]} L from his place; '
                     + '; '.join(f'{n["ticksAfterRise"]} ticks after the rise (tick {n["tick"]}) {n["body"]} ({n["form"]}, {n["st"]}) {n["awayL"]} L' for n in m['nearestAfterRise'])
                     + f'. Through those ticks the nearest stands between {m["leastNearestAfterRiseL"]} and {m["mostNearestAfterRiseL"]} L from him.']
        else:
            m, cuts, on = prompt(name, size)
            m['whole'] = whole(on, words, size, 'The knight whole under the Revive prompt in the open, the game\'s own page,', short)
            texts = [f'{words.upper()} {size[0]}x{size[1]}, 100 percent, step {m["step"]} (world tick {m["tick"]}). MEASURED on the stills: the red of his plume is {m["plumeRed"][0]} under the prompt and {m["plumeRed"][1]} as he stands at step {m["standStep"]} '
                     f'({m["plumeRedApart"]} apart at the most; {m["plumeRedPx"][0]} and {m["plumeRedPx"][1]} px). With the prompt against without: {m["differsInHisBoxPx"]:,} px of his box differ; the nearest changed pixel lies {m["nearestChangedPxL"]} L from his ground point; '
                     f'{m["changedWithin4LPx"]:,} px within {CLEAR_L:g} L of it differ; his box\'s mean light is {m["lumInHisBox"][1]} of 255 where it is {m["lumInHisBox"][0]} without.']
        got.append(m)
        rows.append((texts, cuts))
        print(json.dumps(m))
    record = dict(mode=mode, main=short, tree=tree, windows=got)
    if mode == 'corner':
        sheet('DUSK KNIGHT. THE KNIGHT IN THE UPPER LEFT CORNER OF A WALLED MAP (LA1.3), THE INTERFACE ON, RISEN AND UNDER THE REVIVE PROMPT, IN THE FOUR WINDOWS, ON MAIN ' + short + ': each cut at 100 percent round him, the whole stills beside this sheet.',
              tree, rows, WORDS['corner'], 0, 'The knight in the upper left corner, the interface on, risen and under the Revive prompt, close looks in the four windows', short, record, 2)
    else:
        sheet('DUSK KNIGHT. THE KNIGHT WHOLE UNDER THE REVIVE PROMPT, IN THE OPEN, THE GAME\'S OWN PAGE, IN THE FOUR WINDOWS, ON MAIN ' + short + ': each cut at 100 percent round him, the whole stills beside this sheet.',
              tree, rows, WORDS['prompt'], 0, 'The knight whole under the Revive prompt in the open, close looks in the four windows', short, record, 2)
    json.dump(record, open(os.path.join(PROOF, f'corner-still-{mode}.json'), 'w'), indent=1)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])
