#!/usr/bin/env python3
"""Cuts the Quarrelmaster's two LAYERS out of the tool's sheets, untouched, onto the keys' canvas (keys.json).

Run: python3 assets-src/body-la1-brigand-quarrelmaster/cut-layers.py

The card paints him apart (game-plan/boss-cards/LA1-borderland-keep.md l.50); the lead's ruling of Dec 5, 2026,
4:02 AM MT names the layers: the crossbow with both forearms, turning at the shoulder; the body under it without
bow and arms. layers.json says which sheet holds which, and where the bow's line was picked.

  layers/body.png   the body, scaled by its own sheet's first figure (the scale figure), its boots on the canvas' foot
  layers/bow.png    the crossbow with its two arms, scaled by ITS sheet's scale figure and laid where it lies best
                    over that scale figure's own crossbow (a masked match; the script says how far off the best is)
  layers/index.json the boxes, the factors, the pivot (the middle of the shoulder cap's green), the bow's painted
                    line and its mouth (the middle bolt's tip), all on the canvas

No colour is changed and nothing is painted in. No number of the game is typed here.
"""
import hashlib, importlib.util, json, os, sys
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location('cut_keys', os.path.join(HERE, 'cut-keys.py'))
CK = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(CK)
PAD = 160            # room round the scale figure for the match
FIRM = 128           # a pixel of the layer counts in the match above this alpha


def islands(path, count):
    im = np.array(Image.open(path).convert('RGBA'))
    lab, _ = ndimage.label(im[..., 3] > CK.ALPHA_MIN)
    out = []
    for i, sl in enumerate(ndimage.find_objects(lab)):
        if (lab[sl] == i + 1).sum() > CK.BODY_MIN:
            px = im[sl].copy()
            px[lab[sl] != i + 1] = 0
            out.append((sl[1].start, sl[0].start, px))
    out.sort(key=lambda t: t[0])
    if len(out) != count:
        sys.exit(f'{os.path.basename(path)}: {len(out)} islands of paint, {count} named')
    return out


def on_grey(px):
    a = px[..., 3:4] / 255.0
    return (px[..., :3] * a + 110 * (1 - a)).astype(np.uint8)


def scaled(px, factor):
    im = Image.fromarray(px, 'RGBA')
    return im.resize((max(1, round(im.width * factor)), max(1, round(im.height * factor))), Image.LANCZOS)


def main():
    spec = json.load(open(os.path.join(HERE, 'layers.json')))
    keys = json.load(open(os.path.join(HERE, 'keys.json')))
    cv, ref_h = keys['canvas'], keys['reference']['heightPx']
    os.makedirs(os.path.join(HERE, 'layers'), exist_ok=True)
    index = {'canvas': cv}

    def sha(sheet):
        return hashlib.sha256(open(os.path.join(HERE, 'original', sheet), 'rb').read()).hexdigest()

    # the body
    sheet = spec['body']['sheet']
    (cx, cy, cal), (bx, by, body) = islands(os.path.join(HERE, 'original', sheet), 2)
    f = ref_h / cal.shape[0]
    part = scaled(body, f)
    ox, oy = round(cv['footX'] - CK.boots(np.array(part)[..., 3])), cv['footY'] - part.height
    canvas = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
    canvas.paste(part, (ox, oy))
    canvas.save(os.path.join(HERE, 'layers', 'body.png'), optimize=True)
    index['body'] = {'sheet': 'original/' + sheet, 'sheetSha256': sha(sheet), 'sheetBox': [bx, by, bx + body.shape[1], by + body.shape[0]],
                     'factor': round(f, 5), 'box': [ox, oy, part.width, part.height],
                     'tallerThanScaleFigure': round(body.shape[0] / cal.shape[0], 4)}

    # the bow with its arms
    bow = spec['bow']
    sheet = bow['sheet']
    (cx, cy, cal), (lx, ly, lay) = islands(os.path.join(HERE, 'original', sheet), 2)
    f = ref_h / cal.shape[0]
    big = np.zeros((cal.shape[0] + 2 * PAD, cal.shape[1] + 2 * PAD, 4), np.uint8)
    big[PAD:-PAD, PAD:-PAD] = cal
    mask = (lay[..., 3] > FIRM).astype(np.uint8)
    mask[:, :int(lay.shape[1] * (1 - bow['matchShare']))] = 0
    res = cv2.matchTemplate(on_grey(big), on_grey(lay), cv2.TM_SQDIFF, mask=np.dstack([mask] * 3))
    least, _, at, _ = cv2.minMaxLoc(res)
    off = float(np.sqrt(least / (int(mask.sum()) * 3)))
    mx, my = at[0] - PAD, at[1] - PAD                       # the layer's corner in the scale figure's box, sheet pixels
    cal_boots = CK.boots(np.array(scaled(cal, f))[..., 3])  # the scale figure's boots, canvas pixels from its box
    part = scaled(lay, f)
    ox, oy = round(cv['footX'] - cal_boots + mx * f), round(cv['footY'] - (cal.shape[0] - my) * f)
    canvas = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
    canvas.paste(part, (ox, oy))
    canvas.save(os.path.join(HERE, 'layers', 'bow.png'), optimize=True)
    hsv = cv2.cvtColor(lay[..., :3], cv2.COLOR_RGB2HSV)
    green = (hsv[..., 0] > 60) & (hsv[..., 0] < 95) & (hsv[..., 1] > 60) & (lay[..., 3] > FIRM)
    green[:, int(lay.shape[1] * bow['capShare']):] = False
    if green.sum() < 500:
        sys.exit('the bow layer holds no shoulder cap of green cloth: no pivot')
    ys, xs = np.where(green)

    def on_canvas(p):
        return [round(ox + p[0] * f, 1), round(oy + p[1] * f, 1)]
    index['bow'] = {'sheet': 'original/' + sheet, 'sheetSha256': sha(sheet), 'sheetBox': [lx, ly, lx + lay.shape[1], ly + lay.shape[0]],
                    'factor': round(f, 5), 'box': [ox, oy, part.width, part.height],
                    'matchOffRms': round(off, 1), 'matchAtInScaleFigure': [mx, my],
                    'pivot': on_canvas((float(xs.mean()), float(ys.mean()))), 'capPixels': int(green.sum()),
                    'lineFrom': on_canvas(bow['line']['from']), 'mouth': on_canvas(bow['line']['tip'])}
    # the painted aims (the lead, Dec 5, 2026, 4:02 and 4:17 AM MT): each a bow with its arms lifted off a whole man of its
    # own sheet (the third figure), scaled by that sheet's scale figure, turned about the level layer's pivot
    # and the layers of his stronger form (layers.json, dreadBow and dreadBowDown): the level one lies over its own
    # scale figure (it names no whole man), and both sheets are scaled from the hood's top (keys.json, hoodScale)
    for name, out_name in (('bowUp', 'bow-up'), ('bowDown', 'bow-down'), ('dreadBow', 'dreadbow'), ('dreadBowDown', 'dreadbow-down')):
        more = spec.get(name)
        if not more:
            continue
        sheet = more['sheet']
        found = islands(os.path.join(HERE, 'original', sheet), len(more['figures']))
        cal = found[more['figures'].index('cal')][2]
        lx, ly, lay = found[more['figures'].index('bow')]
        whole = found[more['figures'].index('whole')][2] if 'whole' in more['figures'] else cal
        f = ref_h / (cal.shape[0] - CK.hood_top(keys, sheet, cal[..., 3]))
        hsv = cv2.cvtColor(lay[..., :3], cv2.COLOR_RGB2HSV)
        green = (hsv[..., 0] > 60) & (hsv[..., 0] < 95) & (hsv[..., 1] > 60) & (lay[..., 3] > FIRM)
        green[:, int(lay.shape[1] * more['capShare']):] = False
        if green.sum() < 500:
            sys.exit(f'{name}: the layer holds no shoulder cap of green cloth: no pivot')
        ys, xs = np.where(green)
        part = scaled(lay, f)
        pivot = index['bow']['pivot']
        # laid where it lies best over the whole man it was lifted off (the same masked match as the level layer's
        # over its scale figure), that man's boots on the canvas' foot; the shoulder cap's middle is only measured
        big = np.zeros((whole.shape[0] + 2 * PAD, whole.shape[1] + 2 * PAD, 4), np.uint8)
        big[PAD:-PAD, PAD:-PAD] = whole
        mask = (lay[..., 3] > FIRM).astype(np.uint8)
        mask[:, :int(lay.shape[1] * (1 - more['matchShare']))] = 0
        res = cv2.matchTemplate(on_grey(big), on_grey(lay), cv2.TM_SQDIFF, mask=np.dstack([mask] * 3))
        least, _, at, _ = cv2.minMaxLoc(res)
        off = float(np.sqrt(least / (int(mask.sum()) * 3)))
        mx, my = at[0] - PAD, at[1] - PAD
        whole_boots = CK.boots(np.array(scaled(whole, f))[..., 3])
        ox, oy = round(cv['footX'] - whole_boots + mx * f), round(cv['footY'] - (whole.shape[0] - my) * f)
        cap = [round(ox + float(xs.mean()) * f, 1), round(oy + float(ys.mean()) * f, 1)]
        canvas = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
        canvas.paste(part, (ox, oy))
        if ox < 0 or oy < 0 or ox + part.width > cv['width'] or oy + part.height > cv['height']:
            sys.exit(f'{name}: does not fit the canvas')
        canvas.save(os.path.join(HERE, 'layers', out_name + '.png'), optimize=True)
        touches = lx == 0 or ly == 0 or lx + lay.shape[1] >= 1672 or ly + lay.shape[0] >= 941

        def place(p, ox=ox, oy=oy, f=f):
            return [round(ox + p[0] * f, 1), round(oy + p[1] * f, 1)]
        index[name] = {'sheet': 'original/' + sheet, 'sheetSha256': sha(sheet), 'sheetBox': [lx, ly, lx + lay.shape[1], ly + lay.shape[0]],
                       'factor': round(f, 5), 'box': [ox, oy, part.width, part.height], 'pivot': pivot, 'capMiddle': cap, 'capPixels': int(green.sum()),
                       'matchOffRms': round(off, 1), 'matchAtInWholeMan': [mx, my],
                       'lineFrom': place(more['line']['from']), 'mouth': place(more['line']['tip']),
                       'wholeManTallerThanScaleFigureByBow': round(whole.shape[0] / cal.shape[0], 4), 'touchesTheSheetsEdge': bool(touches)}
    json.dump(index, open(os.path.join(HERE, 'layers', 'index.json'), 'w'), indent=1)
    print(json.dumps(index, indent=1))


if __name__ == '__main__':
    main()
