#!/usr/bin/env python3
"""Cuts the sheets the picture tool returned (original/, bytes untouched) into one file a key (keys/).

Run from the repository's root or from this folder: python3 assets-src/body-la1-battlement-gargoyle/cut-keys.py

The Rookery Gargoyle's cutter (assets-src/body-la1-rookery-gargoyle/cut-keys.py) with this body's approved figure:
EVERY KEY IS PAINTED WITHOUT THE CARRIED BLOCK (the lead's ruling of Dec 5, 2026, 1:52 PM MT, C (3): the block is
ONE picture, laid by the painter under the body at each key's own grip point: grip.py), and the approved figure's
width, wing tip to beak, is the scale (C (1): 1.85 L along the width).

What it does, and nothing else:
  1. reads keys.json: which key stands where on each sheet, left to right ('cal' is the scale figure,
     'unused' a pose of a kept sheet that is no key; `calAt` names the scale figure of a sheet that holds no
     'cal'), and how each key is set (`set`: 'hang', 'air', 'ground');
  2. parts a sheet into its poses by the islands of its firm paint (alpha): the largest are the figures; an island
     that touches no figure by firm paint (a crumb of stone, a chip) is LEFT OUT and counted
     (the lead's ruling of Dec 5, 2026, 8:27 AM MT: "the loose chip under the talons taken out at the cut");
  3. scales the whole sheet by one factor, so that its cal figure is as wide as EN5-1 on the approved sheet
     (measured here on passed-in/EN5-1-crop-alpha.png): one scale a sheet, the same Gargoyle in every key;
  4. sets each key on one canvas:
       'ground'  its lowest paint on the foot line, the middle of its paint's weight on the foot column;
       'air'     the middle of its paint's weight, both ways, where the cal figure's lies when the cal figure
                 stands with its lowest talon on the foot line and its weight's middle on the foot column;
       'hang'    (the wingbeats) where its BODY lies: the lower part of the scale figure (BODY_SHARE of its
                 height: trunk, legs, head) is sought in every figure by its paint, and the figure is laid so
                 that this part falls where the scale figure's does. The wings may pass under the talons and
                 the body does not rise for it;
  5. writes keys/<name>.png and keys/index.json (the box of the paint, the factor, the sheet, its sha256, the
     setting, the match of a hung key and the islands left out).
No colour is changed and nothing is painted in.
"""
import hashlib, json, os, sys
from PIL import Image
import numpy as np
import cv2
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ALPHA_MIN = 24      # paint is above this alpha
FIRM_MIN = 160      # firm paint, by which the islands are told apart (a haze does not join two)
BODY_SHARE = 0.55   # the lower part of the scale figure that is its body and not its raised wing
SEARCH = 48         # px of the sheet a hung figure's body is sought within, each way
MATCH_MIN = 0.80    # under this the body was not found, and the cut fails


def weight_middle(alpha):
    w = alpha.astype(float)
    cols, rows = w.sum(axis=0), w.sum(axis=1)
    return float((cols * (np.arange(w.shape[1]) + 0.5)).sum() / cols.sum()), float((rows * (np.arange(w.shape[0]) + 0.5)).sum() / rows.sum())


def figures(im, count):
    """The `count` largest islands of firm paint, left to right, each with its box and its own paint alone, and the islands left out.

    An island is of FIRM paint (alpha over FIRM_MIN): the tool lays a faint haze between a talon and the chip
    under it, and by the haze the chip would be one island with the body. Every painted pixel (alpha over
    ALPHA_MIN) then goes with the firm island nearest to it, so a figure keeps its own soft rim and a chip keeps its."""
    a = np.array(im)[:, :, 3]
    lab, n = ndimage.label(a > FIRM_MIN)
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    order = [int(i) + 1 for i in np.argsort(-sizes)[:count]]
    near = ndimage.distance_transform_edt(lab == 0, return_distances=False, return_indices=True)
    own = np.where(a > ALPHA_MIN, lab[near[0], near[1]], 0)
    boxes = ndimage.find_objects(own, max_label=n)
    order.sort(key=lambda i: boxes[i - 1][1].start)
    out = []
    for i in order:
        ys, xs = boxes[i - 1]
        px = np.array(im.crop((xs.start, ys.start, xs.stop, ys.stop)))
        px[own[ys, xs] != i] = 0
        out.append(((xs.start, ys.start, xs.stop, ys.stop), Image.fromarray(px, 'RGBA')))
    left = [{'atPx': [boxes[i - 1][1].start, boxes[i - 1][0].start], 'px': int((own == i).sum())} for i in range(1, n + 1) if i not in order and boxes[i - 1] is not None]
    return out, left


def grey(im):
    """The paint on a middle grey, for the match: where nothing is painted the two pictures agree."""
    px = np.array(im).astype(float)
    al = px[:, :, 3:4] / 255
    return ((px[:, :, :3] * al + 128 * (1 - al)).mean(axis=2)).astype(np.float32)


def horn(fig):
    """The count of the figure's firm warm paint (the ram's horn and the lichen): a measure of its size that
    does not move with the wing, for a sheet whose scale figure was painted with its wing drawn in
    (keys.json `calBy`) and for a key painted larger than its sheet (`keyBy`)."""
    a = np.array(fig).astype(int)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    return int(((al > 200) & (r - b > 45) & (r > g + 12) & (r > 90)).sum())


def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    (_, ref_fig), = figures(Image.open(os.path.join(HERE, 'original', spec['reference']['take'])).convert('RGBA'), 1)[0]
    ref_horn = horn(ref_fig)
    cv = spec['canvas']
    ref = np.array(Image.open(os.path.join(HERE, 'passed-in', spec['reference']['key'] + '-crop-alpha.png')).convert('RGBA'))[:, :, 3] > ALPHA_MIN
    ref_cols = np.where(ref.sum(axis=0) > 1)[0]
    ref_w = int(ref_cols[-1] - ref_cols[0] + 1)
    if ref_w != spec['reference']['lengthPx']:
        raise SystemExit(f"keys.json says the approved figure is {spec['reference']['lengthPx']} px wide; measured here: {ref_w}")
    os.makedirs(os.path.join(HERE, 'keys'), exist_ok=True)
    index, sheets = {}, {}
    bad = 0
    for sheet, names in spec['sheets'].items():
        sets = [spec['set'].get(n, '') for n in names]
        path = os.path.join(HERE, 'original', sheet)
        sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
        im = Image.open(path).convert('RGBA')
        parts, left = figures(im, len(names))
        if len(parts) != len(names):
            print(f'{sheet}: {len(parts)} poses found, {len(names)} named', file=sys.stderr)
            bad += 1
            continue
        cal_at = spec['calAt'].get(sheet, names.index('cal') if 'cal' in names else -1)
        if cal_at < 0:
            raise SystemExit(f'{sheet}: no scale figure named')
        cbox, cfig = parts[cal_at]
        factor = ref_w / (cbox[2] - cbox[0])
        by = spec.get('calBy', {}).get(sheet, 'width')
        if by == 'horn':
            # the reference take at the approved width is the measure; this sheet's scale figure by its horn
            factor = ref_w / ref_fig.width * (ref_horn / horn(cfig)) ** 0.5
        sheets[sheet] = {'sha256': sha, 'factor': round(factor, 5), 'by': by, 'calAt': cal_at, 'calBox': list(cbox), 'leftOut': left}
        cal_horn = horn(cfig)

        def scaled(fig, f=None):
            f = f or factor
            return fig.resize((max(1, round(fig.width * f)), max(1, round(fig.height * f))), Image.LANCZOS)

        cal = scaled(cfig)
        cal_x, cal_y = weight_middle(np.array(cal)[:, :, 3])
        air_y = cv['footY'] - (cal.height - cal_y)   # the row of the cal figure's weight when its lowest talon is on the foot line
        # the body of the scale figure, sought in the hung figures
        body_top = cbox[1] + round((cbox[3] - cbox[1]) * (1 - BODY_SHARE))
        whole = grey(im)
        tmpl = whole[body_top:cbox[3], cbox[0]:cbox[2]]
        mask = (np.array(im)[body_top:cbox[3], cbox[0]:cbox[2], 3] > ALPHA_MIN).astype(np.float32)
        for name, how_set, ((x0, y0, x1, y1), fig) in zip(names, sets, parts):
            if name in ('cal', 'unused'):
                continue
            own_factor = factor
            if spec.get('keyBy', {}).get(name) == 'horn':
                own_factor = factor * (cal_horn / horn(fig)) ** 0.5
            part = scaled(fig, own_factor)
            w, h = part.size
            mx, my = weight_middle(np.array(part)[:, :, 3])
            rec = {'sheet': 'original/' + sheet, 'sheetSha256': sha, 'sheetBox': [x0, y0, x1, y1], 'factor': round(own_factor, 5), 'set': how_set}
            if how_set == 'ground':
                ox, oy = round(cv['footX'] - mx), cv['footY'] - h
            elif how_set == 'air':
                ox, oy = round(cv['footX'] - mx), round(air_y - my)
            else:
                # where the scale figure's body lies in this figure: the figure's whole box is searched, and a
                # margin round it (the wings may reach under the talons, so the box's foot says nothing of the body)
                sx0, sy0 = max(0, x0 - SEARCH), max(0, y0 - SEARCH)
                sx1, sy1 = min(im.width, x1 + SEARCH), min(im.height, y1 + SEARCH)
                # only this figure's own paint is searched: its neighbours are greyed out
                own = np.full_like(whole, 128)
                own[y0:y1, x0:x1] = grey(fig)
                res = cv2.matchTemplate(own[sy0:sy1, sx0:sx1], tmpl, cv2.TM_CCORR_NORMED, mask=mask)
                res[~np.isfinite(res)] = 0
                _, score, _, at = cv2.minMaxLoc(res)
                bx, by = sx0 + at[0], sy0 + at[1]                                   # the body's corner in this figure
                rec['body'] = {'atPx': [int(bx), int(by)], 'score': round(float(score), 4)}
                if score < MATCH_MIN:
                    print(f'{name}: the body was not found (score {score:.3f})', file=sys.stderr)
                    bad += 1
                # the scale figure's body corner stands at this canvas point:
                cal_ox, cal_oy = cv['footX'] - cal_x, cv['footY'] - cal.height
                ox = round(cal_ox + ((x0 - bx) - (cbox[0] - cbox[0])) * factor)
                oy = round(cal_oy + ((y0 - by) - (cbox[1] - body_top)) * factor)
            canvas = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
            canvas.paste(part, (ox, oy))
            if ox < 0 or oy < 0 or ox + w > cv['width'] or oy + h > cv['height']:
                print(f'{name}: does not fit the canvas ({ox},{oy},{w},{h})', file=sys.stderr)
                bad += 1
            canvas.save(os.path.join(HERE, 'keys', name + '.png'), optimize=True)
            rec['box'] = [ox, oy, w, h]
            index[name] = rec
    json.dump({'canvas': cv, 'reference': {'key': spec['reference']['key'], 'widthPx': ref_w}, 'sheets': sheets, 'keys': index},
              open(os.path.join(HERE, 'keys', 'index.json'), 'w'), indent=1)
    print(f'{len(index)} keys written; the reference is {ref_w} px wide; islands left out: ' + ', '.join(f"{s} {len(v['leftOut'])}" for s, v in sheets.items()))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
