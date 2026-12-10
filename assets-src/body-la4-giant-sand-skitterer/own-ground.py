#!/usr/bin/env python3
"""Land 4's three first looks laid ONCE on a patch of the approved picture of their own land (the lead, Dec 4, 2026,
3:53 PM MT: "lay the three looks once, at the game's size, on a patch of the approved picture of land 4 (the
Scorched Wastes), named on the sheet as a reference ground and not the game's floor ... Judge the contrast there
and say what you change in the keys' asking").

  python3 assets-src/body-la4-giant-sand-skitterer/own-ground.py

A REFERENCE GROUND, NOT THE GAME'S FLOOR: the approved picture LA4 is read as a blob of this tree (never checked
out), its sha256 held against references/approved/MANIFEST.sha256, and two patches of it are cut at its own pixels:
bare sand and the paving. THE PAGE LAYS THE LOOKS, NOT THE GAME: each look is the tool's file as it came
(original/t1_look.png), brought by one resampling to the game's size (its longer side the class Giant's drawn
length at the px a L of the wide window, both read: the plan's table and proof/first-looks-measures.json), set
with its feet on one line. Each ground is shown twice: the looks AS TAKEN, and the looks with THE DARK EDGE as
src/world/bodies/big/dev/build.py lays it (the same bands, widths and colour of src/world/bodies/plan-lines.json,
at the look's own px a L before the resampling) and NO PALE LINE (the lead's ruling of 2:47 PM MT). No contact
shadow is laid.
THE PAINTER'S OWN ROUGH MEASURE, not the judge of the bodies' builder: on every pixel of the laid body's contour
(clear beside it), the contrast of the picture's pixel there against the ground's pixel under it, in linear sRGB
luminance, (lighter + 0.05) / (darker + 0.05); its tenth part from below and its middle.
PROVED before the sheet is written: in each cell of each look the ground alone and the ground with it differ.
Reads no clock and no random number. No number of the game is typed. The patches' corners and the cells' room are
the sheet's own.
"""
import hashlib, importlib.util, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import differ   # noqa: E402
import sheet as S   # noqa: E402

_spec = importlib.util.spec_from_file_location('first_looks', os.path.join(HERE, 'first-looks.py'))
FL = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(FL)

APPROVED = 'references/approved/Dusk Knight - Approved - LA4 - Land 4 Scorched Wastes - 1672x941.png'
MANIFEST = 'references/approved/MANIFEST.sha256'
# The sheet's own: where the two patches lie in the approved picture (left, top), their size, and the zoom below.
PATCHES = [('bare sand', (560, 300)), ('the paving', (500, 620))]
PATCH = (560, 200)
FEET_Y = 168
ZOOM = 2
PAD = 10
CELL_UP, CELL_DOWN = 150, 22


def approved():
    blob = subprocess.run(['git', 'cat-file', '-p', f'HEAD:{APPROVED}'], cwd=ROOT, capture_output=True, check=True).stdout
    sha = hashlib.sha256(blob).hexdigest()
    held = [l.split()[0] for l in open(os.path.join(ROOT, MANIFEST), encoding='utf8') if os.path.basename(APPROVED) in l]
    if held != [sha]:
        sys.exit(f'STOPPED: the approved picture\'s sha256 {sha} is not the one {MANIFEST} holds: {held}')
    import io
    return Image.open(io.BytesIO(blob)).convert('RGB'), sha


def lum(rgb):
    c = np.asarray(rgb, dtype=float) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return lin[..., 0] * 0.2126 + lin[..., 1] * 0.7152 + lin[..., 2] * 0.0722


def dark_edge(im, px_per_l):
    """The look with the dark edge as build.py's derive lays it, and no pale line: the look's own pixels."""
    lines = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
    value = lambda n: lines[n]['value']
    inside = value('edge_dark_inside_L') * px_per_l
    outside = (value('edge_dark_L') - value('edge_dark_inside_L')) * px_per_l
    level = value('edge_contour_alpha_pct') / 100 * 255
    dark = np.array([int(value('edge_dark_rgb').lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)], float)
    a = np.asarray(im, dtype=float)
    m = a[..., 3] >= level
    s = np.where(m, ndimage.distance_transform_edt(m) - 0.5, -(ndimage.distance_transform_edt(~m) - 0.5))
    cd = np.clip(s + outside + 0.5, 0, 1) * np.clip(inside - s + 0.5, 0, 1)
    out = a.copy()
    al = a[..., 3:4] / 255
    # the edge over the key: the edge's own clearness over the painting's
    out[..., :3] = dark * cd[..., None] + a[..., :3] * (1 - cd[..., None])
    out[..., 3] = (cd + al[..., 0] * (1 - cd)) * 255
    return Image.fromarray(np.round(np.clip(out, 0, 255)).astype(np.uint8), 'RGBA')


def to_size(im, longer):
    """One resampling of the look's own outline box to the game's size, on premultiplied colour."""
    a = np.asarray(im, dtype=float)
    ys, xs = np.where(a[..., 3] > FL.SOLID)
    box = (int(xs.min()) - 8, int(ys.min()) - 8, int(xs.max()) + 9, int(ys.max()) + 9)
    im = im.crop(box)
    own = max(xs.max() - xs.min() + 1, ys.max() - ys.min() + 1)
    f = longer / own
    pre = np.asarray(im, dtype=float)
    pre[..., :3] *= pre[..., 3:4] / 255
    size = (max(1, round(im.width * f)), max(1, round(im.height * f)))
    small = np.stack([np.asarray(Image.fromarray(pre[..., k].astype(np.float32), 'F').resize(size, Image.LANCZOS)) for k in range(4)], axis=-1)
    al = np.clip(small[..., 3], 0, 255)
    rgb = np.where(al[..., None] > 0, small[..., :3] / np.maximum(al[..., None], 1e-6) * 255, 0)
    return np.dstack([np.clip(rgb, 0, 255), al])


def lay(ground, small, x_mid, feet_y):
    """Lays the look (float RGBA at the game's size) with its lowest paint on the feet's line; gives the picture, the cell and the measure."""
    h, w = small.shape[:2]
    ys = np.where(small[..., 3] > FL.SOLID)[0]
    x0, y0 = round(x_mid - w / 2), feet_y - int(ys.max()) - 1
    g = np.asarray(ground, dtype=float).copy()
    under = g[y0:y0 + h, x0:x0 + w].copy()
    al = small[..., 3:4] / 255
    g[y0:y0 + h, x0:x0 + w] = small[..., :3] * al + under * (1 - al)
    over = g[y0:y0 + h, x0:x0 + w]
    m = small[..., 3] >= 127.5
    contour = m & ~ndimage.binary_erosion(m)
    la, lb = lum(over[contour]), lum(under[contour])
    ratio = (np.maximum(la, lb) + 0.05) / (np.minimum(la, lb) + 0.05)
    return Image.fromarray(np.round(g).astype(np.uint8), 'RGB'), (x0, y0, x0 + w, y0 + h), (float(np.percentile(ratio, 10)), float(np.median(ratio)), int(contour.sum()))


def main():
    picture, sha = approved()
    measures = json.load(open(os.path.join(HERE, 'proof', 'first-looks-measures.json')))
    px, L = measures['pxPerL'], FL.giant_length()
    longer = L * px
    looks = []
    for b in FL.BODIES:
        folder = os.path.join(ROOT, 'assets-src', f'body-{FL.LAND}-giant-{b}')
        im = Image.open(os.path.join(folder, 'original', 't1_look.png')).convert('RGBA')
        a = np.asarray(im)[..., 3] > FL.SOLID
        ys, xs = np.where(a)
        own = max(xs.max() - xs.min() + 1, ys.max() - ys.min() + 1)
        looks.append({'name': 'Giant ' + ' '.join(w.capitalize() for w in b.split('-')),
                      'taken': to_size(im, longer), 'edged': to_size(dark_edge(im, own / L), longer)})
    font = ImageFont.load_default(size=16)
    label = 24
    pw, ph = PATCH
    step = pw / len(looks)
    cw = max(l['edged'].shape[1] for l in looks) + 24
    width = max(2 * pw + 3 * PAD, len(looks) * (cw * ZOOM + PAD) + PAD)
    zoom_h = (CELL_UP + CELL_DOWN) * ZOOM
    height = PAD + len(PATCHES) * (label + ph + PAD + 2 * (2 * label + zoom_h + PAD))
    out = Image.new('RGB', (width, height), S.BAND)
    dr = ImageDraw.Draw(out)
    rows, y = [], PAD
    for what, (left, top) in PATCHES:
        ground = picture.crop((left, top, left + pw, top + ph))
        pair = []
        for kind in ('taken', 'edged'):
            g, cells, nums = ground, [], []
            for k, l in enumerate(looks):
                g, cell, num = lay(g, l[kind], step * (k + 0.5), FEET_Y)
                m = differ.measure(g.crop(cell), ground.crop(cell))
                if m is None or m[1] == 0:
                    sys.exit(f'STOPPED, no sheet written: {l["name"]} on {what}: the ground with it and the ground alone are one picture')
                cells.append((cell, m[1]))
                nums.append(num)
            pair.append((g, cells, nums))
        dr.text((PAD, y), f'{what.upper()} of the approved LA4, the looks AS TAKEN, 100 percent', font=font, fill=S.TITLE)
        dr.text((2 * PAD + pw, y), f'{what.upper()}, the looks with THE DARK EDGE and no pale line, 100 percent', font=font, fill=S.TITLE)
        out.paste(pair[0][0], (PAD, y + label))
        out.paste(pair[1][0], (2 * PAD + pw, y + label))
        y += label + ph + PAD
        for j, kind in enumerate(('as taken', 'with the dark edge')):
            for k, l in enumerate(looks):
                x = PAD + k * (cw * ZOOM + PAD)
                dr.text((x, y), f'{l["name"]} on {what}', font=font, fill=S.TITLE)
                dr.text((x, y + label), f'{kind}, {ZOOM * 100} percent', font=font, fill=S.TITLE)
                mid = round(step * (k + 0.5))
                box = (max(0, mid - cw // 2), FEET_Y - CELL_UP, min(pw, mid - cw // 2 + cw), FEET_Y + CELL_DOWN)
                cell = pair[j][0].crop(box)
                out.paste(cell.resize((cell.width * ZOOM, cell.height * ZOOM), Image.NEAREST), (x, y + 2 * label))
            y += 2 * label + zoom_h + PAD
        rows.append({'ground': what, 'patch': [left, top, left + pw, top + ph],
                     'looks': [{'name': l['name'],
                                'asTaken': {'p10': round(pair[0][2][k][0], 2), 'middle': round(pair[0][2][k][1], 2), 'contourPx': pair[0][2][k][2], 'differPx': pair[0][1][k][1]},
                                'darkEdge': {'p10': round(pair[1][2][k][0], 2), 'middle': round(pair[1][2][k][1], 2), 'contourPx': pair[1][2][k][2], 'differPx': pair[1][1][k][1]}}
                               for k, l in enumerate(looks)]})
    said = []
    for r in rows:
        said.append(f'THE PAINTER\'S ROUGH MEASURE on {r["ground"]} (contour against the ground under it; the tenth part from below / the middle; NOT the judge of the bodies\' builder): '
                    + '; '.join(f'{l["name"]} as taken {l["asTaken"]["p10"]:.2f} / {l["asTaken"]["middle"]:.2f}, with the dark edge {l["darkEdge"]["p10"]:.2f} / {l["darkEdge"]["middle"]:.2f}' for l in r['looks']) + '.')
    lines = [
        f'A REFERENCE GROUND, NOT THE GAME\'S FLOOR: two patches of the approved picture LA4 ({APPROVED}, sha256 {sha[:16]}..., equal to the approved set\'s list), cut at its own pixels: '
        + '; '.join(f'{r["ground"]} {tuple(r["patch"])}' for r in rows) + '. The game\'s floors of land 4 are not painted.',
        f'THE PAGE LAYS THEM, NOT THE GAME: each look is the tool\'s file as it came, ONE take each, brought by one resampling to the game\'s size: its longer side the class Giant\'s drawn length, {L:g} L '
        f'(game-plan/BALANCE-feel.md l.240), at {px:g} px a L, the wide window\'s of the first sheet. They face right, as painted. No contact shadow is laid.',
        'LEFT: as taken. RIGHT: with the dark edge as build.py lays it on a key (the plan\'s widths and colour, read) and NO PALE LINE, by the lead\'s ruling of 2:47 PM MT. BELOW each ground: every look, both ways, '
        f'{ZOOM * 100} percent, nearest pixel.',
    ] + said + [
        'MEASURED before this sheet was written: in each cell the ground with the look and the ground alone differ (by more than ' + str(differ.SEEN) + ' of 255: '
        + '; '.join(f'{r["ground"]} ' + ', '.join(str(l['darkEdge']['differPx']) for l in r['looks']) for r in rows) + ' px with the edge).',
    ] + [f'THE PAINTER\'S JUDGEMENT {i + 1}: {t}' for i, t in enumerate(JUDGED)] + [
        'WORKING PICTURES, not approved: what Brandon has not seen is not approved. NOT in the game. ' + FL.STATUS,
    ]
    sheet_im = S.legend(out, 'Land 4\'s three giants as FIRST LOOKS on THEIR OWN LAND\'S GROUND, as the approved picture of the Scorched Wastes paints it: a REFERENCE GROUND, not the game\'s floor. '
                             'Laid by the page at the game\'s size; no key is cut.', lines)
    name = f'Dusk Knight - Work In Progress - Land 4 giants as first looks on a patch of the approved Scorched Wastes, a reference ground, 100 percent and {ZOOM * 100} - {sheet_im.width}x{sheet_im.height}.jpg'
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith('Dusk Knight - Work In Progress - Land 4 giants as first looks on a patch') and old != name:
            os.remove(os.path.join(HERE, 'proof', old))
    size = S.write(sheet_im, os.path.join(HERE, 'proof', name))
    json.dump({'tree': S.tree(), 'approved': APPROVED, 'approvedSha256': sha, 'pxPerL': px, 'drawnLengthL': L, 'grounds': rows, 'judged': JUDGED, 'sheet': name, 'bytes': size},
              open(os.path.join(HERE, 'proof', 'own-ground-measures.json'), 'w'), indent=1)
    print(f'{name}: {size} B')
    for s in said:
        print(s)


# What the painter judges on the sheet as it stands (written after the sheet was looked at).
JUDGED = [
    'GIANT SAND SKITTERER: on its own sand it reads BEST of the three, the reverse of the grass: the blue-black legs and antennae stand dark on the orange and the gold bands hold. On the paving a leg crossing a dark joint is lost for a few pixels. CHANGE IN THE ASKING: none of colour; the legs and antennae are asked no thinner than this look, the shell\'s gold plates with few large notches (the card\'s) that this size can show.',
    'GIANT JACKAL RAIDER: the pale grey-and-cream fur lies near the sand\'s own lightness; he is held by his dark lines and the indigo cloth. THE TWO SCIMITARS, bronze-gold on orange sand, ARE NEARLY LOST on both grounds, and the bone-white war paint cannot show on pale fur. CHANGE IN THE ASKING (with the lead\'s ruling: more upright, tail high and close): a second take of the look; the blades broad and heavy in deep shaded bronze with one bright edge; the cracked war paint a broad band of deep indigo, the colour of his own cloth, across the snout (the card names no colour for it).',
    'GIANT SANDSTONE GOLEM: rose stone on rose paving is one family of colour; it stands by its dark joints, the grey iron straps and the indigo cloth, and with the dark edge it is whole on both grounds. CHANGE IN THE ASKING: none of the stone\'s colour (the approved EN16-3\'s); the mortar fissures asked deeper and darker (the card\'s), the iron straps dark with few large runes, the two teal eyes larger, and the indigo cloth kept in sight in every key.',
    'ALL THREE: the dark edge without the pale line holds on both grounds by the painter\'s rough measure (no look under 3.0 at its tenth part); the judge\'s own number is the bodies\' builder\'s and is not run here. The paving and the sand are a painting\'s, at the painting\'s own scale: the game\'s floor of land 4 may be lighter or darker.',
]

if __name__ == '__main__':
    main()
