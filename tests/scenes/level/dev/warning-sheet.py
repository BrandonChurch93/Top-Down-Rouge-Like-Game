# The sheet of T52's row (the lead's order of Dec 6, 3:48 AM MT, (b)): a warning of an elite that stands
# under the top strip, AS THE GAME DRAWS IT TODAY, beside two offers, at true size. NOTHING IS BUILT: both
# offers are cut into the game's own stills by this script, pixel for pixel, and the sheet says so.
#
#   OFFER A  the strip's piece thins over a hurting mark: where a piece of the interface lies over the
#            painted mark it is drawn at STRENGTH of its own strength. A piece drawn at a share s of its
#            strength is exactly  plain + s * (with - plain)  of the two stills (the interface off, on).
#   OFFER B  a mark at the window's HUD-safe edge that points to the warning: the kit's own attack-entry
#            chevron (src/ui/edge-marker.ts l.163: the composed marker's guide arrow on its backing), laid
#            on the HUD-safe border (the plan's inset under the strip, read from the data) at the middle of
#            the hidden part, pointing at it.
#
# The cases are met on the stored rides as recorded (tests/scenes/level/warning-seen.test.ts with
# WARNING_SAY=1 writes out/work/scene/t52/warning-met.json: each mark's shape and the view at the step it
# begins to hurt) and the stills are the game's own (tools/view.mjs: the interface on, and off), so the
# mark's place is the rules' and what covers it is READ BACK FROM THE DRAWN PICTURE (with against plain).
# The script STOPS where a case shows nothing (no pixel of the mark covered) or where two panels set side
# by side do not differ.
#
#   python3 tests/scenes/level/dev/warning-sheet.py --main <sha8 of main> --scene <sha8 of this branch>
import argparse
import hashlib
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..')
at = lambda *p: os.path.join(ROOT, *p)
OUT = at('out', 'work', 'scene', 't52')
# The sheet's own figures (of no rule of the game; an offer's strength is the lead's and the apps builder's to set).
STRENGTH = 0.35      # offer A: the share of its strength a piece keeps over the mark
FEATHER_PX = 10      # offer A: the soft edge of the thinned place
CROP = (640, 420)    # a panel, in px of the window, true size
DIFFERS = 2          # steps of 255: under it two pixels are the same (the browser's own dither)
# ENEMIES-elites.md l.44: "Strike: 0.20 s, zero direct damage", "No red danger mark": the Captain's rally is no hurting mark.
NO_HURT = ['Shield-Wall Rally']


def stop(why):
    print('STOP: ' + why)
    sys.exit(1)


def mask_of(shape, grow, to_px, size):
    """The painted mark (the shape grown by the paint's outset) as a mask of the window's pixels."""
    w, h = size
    ys, xs = np.mgrid[0:h, 0:w]
    gx, gy = to_px['x0'] + (xs + 0.5) / to_px['k'], to_px['y0'] + (ys + 0.5) / to_px['k']
    kind = shape['kind']
    if kind == 'circle':
        return np.hypot(gx - shape['x'], gy - shape['y']) <= shape['r'] + grow
    if kind == 'capsule':
        ax, ay, bx, by = shape['x0'], shape['y0'], shape['x1'], shape['y1']
        dx, dy = bx - ax, by - ay
        ll = dx * dx + dy * dy
        t = np.clip(((gx - ax) * dx + (gy - ay) * dy) / ll, 0, 1) if ll > 0 else np.zeros_like(gx)
        return np.hypot(gx - (ax + t * dx), gy - (ay + t * dy)) <= shape['r'] + grow
    if kind in ('sector', 'ring'):
        dx, dy = gx - shape['x'], gy - shape['y']
        d = np.hypot(dx, dy)
        inside = (d <= shape['rOuter']) & (d >= shape.get('rInner', 0))
        if kind == 'sector':
            turn = np.abs((np.arctan2(dy, dx) - shape['dir'] + math.pi) % (2 * math.pi) - math.pi)
            inside &= turn <= shape['halfAngle']
        if grow <= 0:
            return inside
        # Grown by the paint: every pixel within `grow` of the shape (a blur of the mask, cut at its edge).
        r = max(1, int(round(grow * to_px['k'])))
        img = Image.fromarray((inside * 255).astype('uint8')).filter(ImageFilter.MaxFilter(2 * r + 1))
        return np.asarray(img) > 0
    stop('no mask for a shape of the kind ' + kind)


def text(draw, xy, s, font, fill=(235, 228, 210)):
    draw.text(xy, s, font=font, fill=fill)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--main', required=True)
    ap.add_argument('--scene', required=True)
    a = ap.parse_args()
    seen = json.load(open(os.path.join(OUT, 'warning-seen.json')))
    met = json.load(open(os.path.join(OUT, 'warning-met.json')))['met']
    views = json.load(open(at('src', 'data', 'views.json')))
    paint, knight_r = seen['paint'], seen['knightRadius']

    def find(node, name):
        if isinstance(node, dict):
            if name in node and isinstance(node[name], dict) and 'value' in node[name]:
                return node[name]['value']
            for v in node.values():
                got = find(v, name)
                if got is not None:
                    return got
        return None
    below = find(views, 'edge_marker_inset_below_top_hud_L')
    side = find(views, 'edge_marker_inset_sides_bottom_L')
    if below is None or side is None:
        stop('the data names no inset of the HUD-safe rectangle')
    marker = None
    lay = json.load(open(at('src', 'ui', 'layouts', 'boss_warning', 'warning_giant_computer.json')))
    for el in lay['elements']:
        if el['name'].startswith('boss edge marker'):
            marker = el
    if marker is None:
        stop('the composed file holds no edge marker')
    backing = [c for c in marker['children'] if 'backing' in c['name']][0]
    arrow_el = [c for c in marker['children'] if c.get('icon') == 'icon.guide_arrow'][0]
    arrow = Image.open(at('public', 'assets', 'ui', 'kit', 'icon.guide_arrow.png')).convert('RGBA')
    rgba = lambda s: tuple(int(round(float(v) * (255 if i == 3 else 1))) for i, v in enumerate(s[s.index('(') + 1:-1].split(',')))

    hurting = [m for m in met if m['attack'] not in NO_HURT and m['strip'] > 0]
    # Case 1: the most of a mark under the strip while the knight stands within his own width and the paint's outset of its paint.
    near = [m for m in hurting if m['gap'] <= 2 * knight_r + paint]
    near = sorted(near, key=lambda m: -m['strip'])
    # Case 2: the most of a mark under the strip of all.
    far = sorted(hurting, key=lambda m: -m['strip'])
    cases = []
    for m in (near[:1] + far[:1]):
        if m not in cases:
            cases.append(m)
    if not cases:
        stop('no hurting mark of the stored rides stands under the strip')

    font_path = at('public', 'assets', 'ui', 'fonts', 'Vollkorn-wght.ttf')
    f_title, f_head, f_note = ImageFont.truetype(font_path, 30), ImageFont.truetype(font_path, 21), ImageFont.truetype(font_path, 16)
    GAP, PAD, HEAD, NOTE = 16, 24, 34, 112
    rows = []
    said = []
    for m in cases:
        stem = m['ride'].replace('.json', '') + '-s' + str(m['step']) + '-wide'
        p_on, p_off = os.path.join(OUT, 'on', stem + '.png'), os.path.join(OUT, 'off', stem + '-plain.png')
        if not (os.path.exists(p_on) and os.path.exists(p_off)):
            stop('the stills of ' + stem + ' are not made (tools/view.mjs, the interface on and --interface off)')
        on = np.asarray(Image.open(p_on).convert('RGB')).astype(np.int16)
        off = np.asarray(Image.open(p_off).convert('RGB')).astype(np.int16)
        h, w = on.shape[:2]
        v = m['at']
        k = w / v['w']
        to_px = {'k': k, 'x0': v['x'] - v['w'] / 2, 'y0': v['y'] - v['h'] / 2}
        strip_px = v['strip'] * k
        mark = mask_of(m['shape'], paint, to_px, (w, h))
        body = mask_of({'kind': 'circle', 'x': m['by']['x'], 'y': m['by']['y'], 'r': m['by']['r']}, 0, to_px, (w, h))
        hud = (np.abs(on - off).max(axis=2) > DIFFERS)
        in_strip = np.zeros((h, w), bool)
        in_strip[: int(round(strip_px))] = True
        covered = mark & hud
        if mark.sum() == 0:
            stop(stem + ': no pixel of the mark stands in the window')
        if covered.sum() == 0:
            stop(stem + ': no pixel of the mark is covered by the interface as drawn: the case shows nothing')
        # OFFER A, cut in: the interface's pieces at STRENGTH of their strength over the painted mark, soft at the edge.
        # The thinned place is the painted mark and a rim about it three soft edges wide, so the whole mark is at STRENGTH.
        soft = np.asarray(Image.fromarray((mark * 255).astype('uint8')).filter(ImageFilter.MaxFilter(2 * 3 * FEATHER_PX + 1)).filter(ImageFilter.GaussianBlur(FEATHER_PX))).astype(np.float32) / 255
        keep = 1 - (1 - STRENGTH) * soft
        offer_a = np.clip(np.rint(off + keep[..., None] * (on - off)), 0, 255).astype(np.uint8)
        # OFFER B, cut in: the chevron on the HUD-safe border under the strip, at the middle of the covered part.
        ys, xs = np.nonzero(covered)
        cx = float(xs.mean())
        scale = w / 1920  # the composed file is drawn for a window 1920 wide (its box)
        bw = marker['box'][2] * scale
        safe_l, safe_r, safe_t = side * k, w - side * k, strip_px + below * k
        bx = min(safe_r - bw, max(safe_l, cx - bw / 2))
        by = safe_t
        img_b = Image.fromarray(on.astype(np.uint8)).convert('RGBA')
        plate = Image.new('RGBA', img_b.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(plate)
        d.rounded_rectangle([bx, by, bx + bw, by + bw], radius=backing['radius'] * scale, fill=rgba(backing['fill']), outline=rgba(backing['stroke']), width=max(1, int(round(backing['stroke_w'] * scale))))
        img_b = Image.alpha_composite(img_b, plate)
        # The danger's colour, read from the drawn mark itself (the plain still, the mark's own pixels under the strip).
        tint = np.median(off[mark & in_strip].reshape(-1, 3), axis=0) if (mark & in_strip).any() else np.median(off[mark].reshape(-1, 3), axis=0)
        side_px = int(round(bw * 0.62))
        arr = np.asarray(arrow.resize((side_px, side_px), Image.LANCZOS)).copy()
        arr[..., :3] = np.clip(tint * 1.25, 0, 255).astype(np.uint8)
        img_b.alpha_composite(Image.fromarray(arr, 'RGBA'), (int(round(bx + (bw - side_px) / 2)), int(round(by + (bw - side_px) / 2))))
        offer_b = np.asarray(img_b.convert('RGB'))
        stands = on.astype(np.uint8)
        # The crop: true size, the strip at its top, about the covered part.
        cw, ch = CROP
        x0 = int(min(w - cw, max(0, cx - cw / 2)))
        box = (x0, 0, x0 + cw, ch)
        panels = [Image.fromarray(p).crop(box) for p in (stands, offer_a, offer_b)]
        # PROOF: the three differ, pair by pair, within the crop.
        dif = lambda p, q: int((np.abs(np.asarray(p).astype(np.int16) - np.asarray(q).astype(np.int16)).max(axis=2) > DIFFERS).sum())
        pairs = {'stands|A': dif(panels[0], panels[1]), 'stands|B': dif(panels[0], panels[2]), 'A|B': dif(panels[1], panels[2])}
        for name, n in pairs.items():
            if n == 0:
                stop(stem + ': the panels ' + name + ' do not differ')
        # Read back from the drawn offer A: how strongly the interface still stands over the mark.
        cov = covered & (soft >= 0.99)  # the thinned place's whole strength, inside its soft edge
        if cov.sum() == 0:
            stop(stem + ': no covered pixel of the mark lies inside the soft edge')
        back = float(np.abs(offer_a.astype(np.int16) - off)[cov].sum()) / max(1.0, float(np.abs(on - off)[cov].sum()))
        fact = {
            'case': stem, 'attack': m['attack'], 'body': m['body'], 'form': m['form'], 'view': round(m['view'], 3), 'pxPerL': round(k, 2),
            'stripPx': round(strip_px, 1), 'markPx': int(mark.sum()), 'markInStripRows': int((mark & in_strip).sum()), 'markCovered': int(covered.sum()),
            'coveredShare': round(float(covered.sum()) / float(mark.sum()), 4), 'stripRowsShare': round(float((mark & in_strip).sum()) / float(mark.sum()), 4),
            'bodyPx': int(body.sum()), 'bodyCovered': int((body & hud).sum()), 'hudShareOfStripRows': round(float((hud & in_strip).sum()) / float(in_strip.sum()), 4),
            'gapL': round(m['gap'], 2), 'lastsSteps': m['lasts'], 'offerAStrengthReadBack': round(back, 3), 'differ': pairs, 'crop': box,
        }
        said.append(fact)
        rows.append((m, panels, fact))

    W = PAD * 2 + CROP[0] * 3 + GAP * 2
    H = PAD + 46 + sum(HEAD + CROP[1] + NOTE for _ in rows) + PAD
    sheet = Image.new('RGB', (W, H), (24, 20, 16))
    d = ImageDraw.Draw(sheet)
    text(d, (PAD, PAD - 6), 'T52: an elite\'s warning under the top strip, as the game draws it and two offers. NOTHING BUILT: both offers are cut in by the script.', f_head)
    y = PAD + 46
    heads = ['AS IT STANDS (main ' + a.main + ' + scene ' + a.scene + ')', 'OFFER A: the strip\'s piece at ' + str(STRENGTH) + ' of its strength over the mark', 'OFFER B: the attack-entry chevron on the HUD-safe edge']
    for m, panels, fact in rows:
        for i, p in enumerate(panels):
            x = PAD + i * (CROP[0] + GAP)
            text(d, (x, y), heads[i], f_head, (240, 210, 140))
            sheet.paste(p, (x, y + HEAD))
        ny = y + HEAD + CROP[1] + 8
        lines = [
            f"{m['attack']} of the {m['form']} {m['body'].replace('enemy_', '')}; ride {m['ride']}, step {m['step']} (the first step it hurts), the window wide at a view of {fact['view']} ({fact['pxPerL']} px a L); true size, the window's top {CROP[1]} px, x {fact['crop'][0]} to {fact['crop'][2]}.",
            f"MEASURED on the stills: the painted mark {fact['markPx']:,} px; in the strip's depth ({fact['stripPx']} px) {fact['markInStripRows']:,} px ({fact['stripRowsShare'] * 100:.1f}%); under a drawn piece of the interface {fact['markCovered']:,} px ({fact['coveredShare'] * 100:.1f}%); his body {fact['bodyCovered']:,} of {fact['bodyPx']:,} px under a piece.",
            f"The knight {fact['gapL']} L from the paint; it hurts {fact['lastsSteps']} steps. The strip's depth is {fact['hudShareOfStripRows'] * 100:.1f}% drawn pieces in this window, the rest open ground. The panels differ: stands|A {fact['differ']['stands|A']:,} px, stands|B {fact['differ']['stands|B']:,} px, A|B {fact['differ']['A|B']:,} px.",
            f"A read back from its drawn panel: the pieces over the mark, inside the soft edge of {FEATHER_PX} px, stand at {fact['offerAStrengthReadBack']} of their strength (asked {STRENGTH}). B: the kit's chevron form, its colour the drawn mark's own.",
        ]
        for i, s in enumerate(lines):
            text(d, (PAD, ny + i * 24), s, f_note)
        y += HEAD + CROP[1] + NOTE
    name = f"Dusk Knight - T52 an elites warning under the top strip as drawn and two offers nothing built - main {a.main} scene {a.scene} - {W}x{H}.png"
    path = os.path.join(OUT, name)
    sheet.save(path)
    sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    json.dump({'sheet': name, 'bytes': os.path.getsize(path), 'sha256': sha, 'cases': said}, open(os.path.join(OUT, 'warning-sheet.json'), 'w'), indent=1)
    print(name)
    print(os.path.getsize(path), 'B', sha)
    for fct in said:
        print(json.dumps(fct))


main()
