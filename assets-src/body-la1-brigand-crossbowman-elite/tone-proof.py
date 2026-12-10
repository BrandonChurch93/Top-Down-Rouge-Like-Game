#!/usr/bin/env python3
"""THE ELITE'S KEYS BESIDE ITS APPROVED RIM FORM, AS CUT AND SET TOWARD IT: a measure and an offer, no take.

The lead's word of Dec 5, 2026, 7:25 AM MT: "his keys beside EN11-2 at the game's size, with EN11-2's crop
measured the same way (mean luminance, and the colour's strength if your tool reads it), and, IF your cutter
can set the look figure toward EN11-2 at the cut, a second column so cut. I pick on that sheet".

Run: node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted
     python3 assets-src/<the regular's part>-elite/tone-proof.py <the approved sheet of its rim form>

THE MEASURE, the same on every figure (the approved rim form, the regular's approved cut, each key of keys/
with its edge/ frame over it): the paint INSIDE the figure and OFF ITS LINES: alpha over ALPHA, the shape drawn
in by IN of the figure's height (its outer dark line, and on the approved form the gold line too), and of what
is left the pixels lighter than LINE (the inner dark lines); a toned key is read on the very pixels of its cut
key. Of those: the mean red, green, blue; the mean
luminance (Rec. 601, 0 to 255); the mean lightness L* and the mean chroma C* (CIE Lab, D65: the colour's
strength). The danger's crimson (the quarrel's head, by the regular's own quarrel.py) is left out of the measure.

THE SETTING TOWARD THE APPROVED FORM ("toned"; what make.py could do at the cut, NOT done to any key of this
folder): L* raised by one power curve (black stays black, white stays white) and the chroma multiplied by one
number, both found here so that the pooled means of ALL the elite's keys meet the approved form's; the hue is
not turned. The crimson of the quarrel (with EDGE px of its dark edge) and every fully dark pixel stay as cut:
the quarrel is crimson exactly as approved (the lead, Dec 4, 2026, 9:32 AM MT).

THE SHEET (JPEG, quality 92, the legend on it): a window and a place of land 1's painted floor a row at 100
percent: the approved form at the game's size, then a key of each clip as cut and toned side by side; under
them each window at ZOOM times, nearest pixel. The keys are laid BY THIS SCRIPT (keys/ and edge/ scaled to the
game's size by Lanczos), not by the game's painter, and without the rim by code: the game's own stills of the
same keys are the act-proof sheets. The script stops if a toned key is the same picture as its cut key.
No size is typed: the windows' px a L are the floor stills' own; the length is part.json's. ALPHA, IN, LINE,
EDGE, ZOOM and the keys shown are this sheet's own measure and layout.
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))


def here(name, folder=HERE):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(folder, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


W = here('walk-proof')
look, rimform, ROOT, REG, SHOWN, ID = W.look, W.rimform, W.ROOT, W.REG, W.SHOWN, W.ID
Q = here('quarrel', REG)
ALPHA = 200         # paint counted: alpha over this
IN = 0.02           # the shape drawn in by this share of the figure's height before it is measured
LINE = 40           # a pixel no lighter than this (luminance) is a line, not a field of colour
EDGE = Q.EDGE
ZOOM = 3
SHOW = ['move-1', 'idle-1', 'arrival-4', 'windup-4', 'strike-1', 'recovery-1', 'hit-2', 'death-2']
BIG = ['move-1']
PAD = 12
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."


def to_lab(rgb):
    c = rgb / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    m = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = c @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def to_rgb(lab):
    fy = (lab[..., 0] + 16) / 116
    f = np.stack([fy + lab[..., 1] / 500, fy, fy - lab[..., 2] / 200], -1)
    xyz = np.where(f ** 3 > 216 / 24389, f ** 3, (116 * f - 16) * 27 / 24389) * np.array([0.95047, 1.0, 1.08883])
    m = np.linalg.inv(np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]]))
    c = np.clip(xyz @ m.T, 0, 1)
    return np.clip(np.where(c > 0.0031308, 1.055 * c ** (1 / 2.4) - 0.055, 12.92 * c) * 255, 0, 255)


def lum(rgb):
    return rgb[..., 0] * 0.299 + rgb[..., 1] * 0.587 + rgb[..., 2] * 0.114


TOOL = Q.LS.danger_tool()


def crimson_of(im):
    """The quarrel's crimson on a figure with EDGE px round it, as a mask (none: all False)."""
    got = Q.crimson(TOOL, im)
    if got is None:
        return np.zeros((im.height, im.width), bool)
    return ndimage.binary_dilation(got[0], iterations=EDGE)


def field(im):
    """The pixels the measure reads: inside the figure, off its lines, off the crimson."""
    px = np.asarray(im).astype(float)
    solid = px[..., 3] > ALPHA
    ys = np.where(solid.any(1))[0]
    inset = max(1, int(round((ys.max() - ys.min() + 1) * IN)))
    inner = ndimage.binary_erosion(solid, iterations=inset)
    return inner & (lum(px[..., :3]) > LINE) & ~crimson_of(im)


def measure(im, of=None):
    """The measure of a figure on its own field, or on the field of `of` (a toned key is read on the very pixels of its cut key)."""
    px = np.asarray(im).astype(float)[..., :3]
    m = field(of if of is not None else im)
    lab = to_lab(px[m])
    r, g, b = px[m].mean(0)
    return {'pixels': int(m.sum()), 'rgb': [round(float(v), 1) for v in (r, g, b)], 'luminance': round(float(lum(px[m]).mean()), 1),
            'L': round(float(lab[:, 0].mean()), 1), 'chroma': round(float(np.hypot(lab[:, 1], lab[:, 2]).mean()), 1)}


def toned(im, gamma, gain):
    """The key set toward the approved form: L* by the power `gamma`, the chroma times `gain`; the crimson and the alpha as cut."""
    px = np.asarray(im).astype(float)
    lab = to_lab(px[..., :3])
    lab[..., 0] = 100 * (np.clip(lab[..., 0], 0, 100) / 100) ** gamma
    lab[..., 1:] *= gain
    out = px.copy()
    out[..., :3] = to_rgb(lab)
    keep = crimson_of(im) | (px[..., 3] == 0)
    out[keep] = px[keep]
    return Image.fromarray(np.round(out).astype(np.uint8), 'RGBA')


def key(k):
    """A key as the painter lays it: its edge frame over it, on the keys' one canvas."""
    a = Image.open(os.path.join(HERE, 'keys', k + '.png')).convert('RGBA')
    e = os.path.join(HERE, 'edge', k + '.png')
    return Image.alpha_composite(a, Image.open(e).convert('RGBA')) if os.path.exists(e) else a


def trim(im):
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 0 else 0).getbbox())


def main():
    if len(sys.argv) != 2:
        sys.exit(f'tone-proof.py <the approved sheet {rimform.name_of(ID)[1]}>')
    # THE OFFER IS TAKEN (the lead, Dec 5, 2026, 8:24 AM MT): the keys of keys/ are toned at the cut now (tone.py,
    # toned.json), so this script would read toned keys as "cut" and tone them twice. It stands as the record of
    # the offer: its sheet in proof/ and proof/tone-measures.json are the keys AS CUT, before the step.
    if os.path.exists(os.path.join(HERE, 'toned.json')):
        sys.exit('tone-proof.py: the keys of this folder are toned at the cut (toned.json): this script is the record of the offer and is not run on toned keys')
    approved, name, where = rimform.figure(sys.argv[1], ID)
    part = json.load(open(os.path.join(HERE, 'part.json')))
    index = json.load(open(os.path.join(HERE, 'keys/index.json')))['keys']
    keys = sorted(index)
    cut = {k: key(k) for k in keys}
    want = measure(approved)
    regular = measure(Q.LS.trim(Image.open(os.path.join(REG, 'passed-in', 'EN1-4-cut.png')).convert('RGBA')))
    # the pooled field of all the keys, in Lab
    pooled = np.concatenate([to_lab(np.asarray(im).astype(float)[..., :3][field(im)]) for im in cut.values()])
    lo, hi = 0.2, 1.0
    for _ in range(50):
        g = (lo + hi) / 2
        if (100 * (np.clip(pooled[:, 0], 0, 100) / 100) ** g).mean() > want['L']:
            lo = g
        else:
            hi = g
    gamma = round((lo + hi) / 2, 4)
    gain = round(want['chroma'] / float(np.hypot(pooled[:, 1], pooled[:, 2]).mean()), 4)
    tone = {k: toned(im, gamma, gain) for k, im in cut.items()}
    same = [k for k in keys if np.array_equal(np.asarray(cut[k]), np.asarray(tone[k]))]
    if same:
        sys.exit(f'STOPPED, no sheet written: toned and cut are one picture: {same}')
    clips = sorted({k.rsplit('-', 1)[0] for k in keys})

    def pooled_measure(ims, of=None):
        ms = [measure(im, o) for im, o in zip(ims, of if of is not None else [None] * len(ims))]
        n = sum(m['pixels'] for m in ms)
        return {f: round(sum(m[f] * m['pixels'] for m in ms) / n, 1) for f in ('luminance', 'L', 'chroma')} | \
               {'rgb': [round(sum(m['rgb'][i] * m['pixels'] for m in ms) / n, 1) for i in range(3)]}
    by_clip = {c: {'cut': pooled_measure([cut[k] for k in keys if k.rsplit('-', 1)[0] == c]), 'toned': pooled_measure([tone[k] for k in keys if k.rsplit('-', 1)[0] == c], [cut[k] for k in keys if k.rsplit('-', 1)[0] == c])} for c in clips}
    all_cut, all_tone = pooled_measure([cut[k] for k in keys]), pooled_measure([tone[k] for k in keys], [cut[k] for k in keys])
    # the crimson stays: the same pixels, the same bytes
    crimson_kept = all(np.array_equal(np.asarray(cut[k])[crimson_of(cut[k])], np.asarray(tone[k])[crimson_of(cut[k])]) for k in keys)

    stills = json.load(open(os.path.join(ROOT, look.STILLS)))
    named = {k: v['name'] for k, v in json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows'].items() if isinstance(v, dict)}
    floor_stills = {st['window']: st for st in stills['stills']}
    size_l, size_px = part['size']['L'], part['size']['px']
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
    small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18)
    rows, facts = [], {}
    for w in SHOWN:
        st = floor_stills[w]
        still = Image.open(os.path.join(ROOT, st['file'])).convert('RGB')
        scale = st['pxPerL'] * size_l / size_px
        boxes = [index[k]['box'] for k in SHOW]
        cell_w = int(np.ceil(max(b[2] for b in boxes) * scale)) + 2 * PAD
        cell_h = int(np.ceil(max(max(b[3] for b in boxes), size_px) * scale)) + 2 * PAD
        found, _ = look.places(still, max(cell_w, cell_h), st['pxPerL'])
        app = approved.resize((max(1, round(approved.width * st['pxPerL'] * size_l / approved.height)), round(st['pxPerL'] * size_l)), Image.LANCZOS)
        facts[w] = {'pxPerL': st['pxPerL'], 'approvedPx': [app.width, app.height], 'keys': {}}
        for place in ('palest', 'darkest'):
            _lum, x, y = found[place]
            ground = still.crop((x, y, x + max(cell_w, cell_h), y + max(cell_w, cell_h)))

            def cell(fig, big=1):
                g = Image.new('RGB', (cell_w, cell_h))
                for gx in range(0, cell_w, ground.width):
                    for gy in range(0, cell_h, ground.height):
                        g.paste(ground, (gx, gy))
                g = g.convert('RGBA')
                g.alpha_composite(fig, ((cell_w - fig.width) // 2, cell_h - PAD - fig.height))
                g = g.convert('RGB')
                return g.resize((g.width * big, g.height * big), Image.NEAREST) if big > 1 else g

            def at_size(im):
                t = trim(im)
                return t.resize((max(1, round(t.width * scale)), max(1, round(t.height * scale))), Image.LANCZOS)
            cells = [(cell(app), name)]
            for k in SHOW:
                a, b = at_size(cut[k]), at_size(tone[k])
                facts[w]['keys'][k] = [a.width, a.height]
                cells += [(cell(a), f'{k} cut'), (cell(b), 'toned')]
            row = Image.new('RGB', (sum(c.width for c, _ in cells) + PAD * (len(cells) + 1), cell_h + 34), (24, 24, 28))
            d, x0 = ImageDraw.Draw(row), PAD
            for c, words in cells:
                row.paste(c, (x0, 0))
                d.text((x0, cell_h + 6), words, font=small, fill=(235, 235, 235))
                x0 += c.width + PAD
            rows.append((f'{named.get(w, w)}, 100 percent, the {place} place of land 1\'s painted floor (luminance {_lum:.3f} of 1); the elite {facts[w]["keys"][SHOW[0]][1]} px tall as cut', row))
            bigs = [(cell(app, ZOOM), name)] + [c for k in BIG for c in ((cell(at_size(cut[k]), ZOOM), f'{k} as cut'), (cell(at_size(tone[k]), ZOOM), f'{k} toned'))]
            row = Image.new('RGB', (sum(c.width for c, _ in bigs) + PAD * (len(bigs) + 1), cell_h * ZOOM + 34), (24, 24, 28))
            d, x0 = ImageDraw.Draw(row), PAD
            for c, words in bigs:
                row.paste(c, (x0, 0))
                d.text((x0, cell_h * ZOOM + 6), words, font=small, fill=(235, 235, 235))
                x0 += c.width + PAD
            rows.append((f'{named.get(w, w)}, {ZOOM}00 percent (nearest pixel), the {place} place', row))

    def said(m):
        return f'{m["rgb"][0]:.0f}, {m["rgb"][1]:.0f}, {m["rgb"][2]:.0f}; luminance {m["luminance"]:.1f}; L* {m["L"]:.1f}; chroma {m["chroma"]:.1f}'
    main_of = os.environ.get('MAIN', '')
    legend = [
        f'Dusk Knight. The elite Brigand Crossbowman beside {name} (the approved rim form, the {where} figure of {rimform.name_of(ID)[1]}): his keys AS CUT and SET TOWARD IT by code (toned). No take. Main {main_of}.',
        'THE MEASURE (the paint inside the figure, off its dark and gold lines, off the quarrel\'s crimson; red, green, blue; luminance 0 to 255; CIE L*; chroma C* = the colour\'s strength):',
        f'   {name}, approved: {said(want)}        EN1-4, the regular\'s approved cut: {said(regular)}',
        f'   all {len(keys)} keys as cut: {said(all_cut)}        all {len(keys)} keys toned, on the same pixels: {said(all_tone)}',
        '   a clip as cut (luminance; chroma): ' + '; '.join(f'{c} {by_clip[c]["cut"]["luminance"]:.1f}; {by_clip[c]["cut"]["chroma"]:.1f}' for c in clips),
        f'THE SETTING: L* to the power {gamma} (black and white stay), the chroma times {gain}, the hue not turned; found so that all the keys\' pooled means meet the approved form\'s. The quarrel\'s crimson stays as cut ({"MEASURED: the same bytes on every key" if crimson_kept else "NOT HELD"}).',
        'LAID BY THIS SCRIPT from keys/ and edge/ at the game\'s size (Lanczos), without the rim by code; the game\'s own stills of these keys are the act-proof sheets. No key of the folder is changed: an offer for the lead\'s pick.',
        STATUS,
    ]
    width = max(max(r.width for _, r in rows), max(int(small.getlength(l)) for l in legend) + 2 * PAD)
    height = PAD + len(legend) * 26 + PAD + sum(r.height + 34 for _, r in rows) + PAD
    sheet = Image.new('RGB', (width, height), (24, 24, 28))
    d, y = ImageDraw.Draw(sheet), PAD
    for l in legend:
        d.text((PAD, y), l, font=small, fill=(240, 240, 240))
        y += 26
    y += PAD
    for words, r in rows:
        d.text((PAD, y), words, font=font, fill=(255, 220, 150))
        sheet.paste(r, (0, y + 30))
        y += r.height + 34
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    out = os.path.join(HERE, 'proof', f'Dusk Knight - The elite Brigand Crossbowman as cut and toned toward {name}{" (main " + main_of + ")" if main_of else ""} - {sheet.width}x{sheet.height}.jpg')
    sheet.save(out, quality=92)
    json.dump({'approved': {'name': name, **want}, 'regularApproved': regular, 'allCut': all_cut, 'allToned': all_tone, 'byClip': by_clip, 'gamma': gamma, 'chromaGain': gain,
               'crimsonKept': crimson_kept, 'windows': facts, 'measure': {'alphaOver': ALPHA, 'drawnInShare': IN, 'lineLuminance': LINE, 'crimsonEdgePx': EDGE}},
              open(os.path.join(HERE, 'proof', 'tone-measures.json'), 'w'), indent=1)
    print(f'tone-proof: {name}: {said(want)}')
    print(f'tone-proof: keys as cut: {said(all_cut)}; toned: {said(all_tone)}; gamma {gamma}, chroma gain {gain}; crimson kept {crimson_kept}')
    for c in clips:
        print(f'tone-proof: {c}: cut {said(by_clip[c]["cut"])} | toned {said(by_clip[c]["toned"])}')
    print(f'tone-proof: {out} ({os.path.getsize(out)} B)')


if __name__ == '__main__':
    main()
