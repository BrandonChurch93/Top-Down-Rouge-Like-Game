#!/usr/bin/env python3
"""THE DARK EDGE BAKED INTO THE KEY, BESIDE THE TWO LAYERS, ON THE PACK'S OWN FRAMES (the lead's word of Dec 6, 2026,
8:59 AM MT, for the four folders of the knight's painter: "that the ... pixels at the game's size are equal outside
the edge"). The four bodies: the Brigand Crossbowman, the Warhorn Herald and their two tougher forms.

  python3 assets-src/body-la1-brigand-crossbowman/baked-proof.py <rev of the two-layered tree> "<words of the baked tree>"

from the repo's root, after `python3 assets-src/body-common/bake.py <the four folders>` and `node pipeline/art/pack.mjs`
(RECIPE.md). No picture is generated here and nothing of public/assets/ is written.

WHAT IS COMPARED. The game draws a body from the frames of its land's pack. TWO-LAYERED, a key is two frames, the
key and `edge-<key>`, each trimmed and reduced by the packer on its own box and laid by the painter at one place.
BAKED, it is one frame. The two-layered pack is read from git (`git show <rev>:public/assets/la1/...`: the pack as it
is committed there, made of the two-layered sources), the baked one from public/assets/la1 of this tree; the sheets
are lossless, so a frame is read as the game loads it. Every frame is laid as the draw lays it: at its own size in L
(`wL`, `hL`) about its anchor (`ax`, `ay`), at the pack's own px a L, with the two nearest texels weighed by their
distance on each axis (the linear reading of a texture) on colours weighed by their cover; the key first and its
edge over it, each rounded to 8 bits as a drawn picture is, or the baked frame alone. The ground is flat: the
bodies' page's own colour (src/world/bodies/dev/still.mjs, GROUND, read there), and the two ends of a channel.

WHAT IS MEASURED, a key a row (proof/baked-proof.json): the pixels in three places, ON THE EDGE (where the laid edge
frame holds any ink), INSIDE (where the key or the baked frame holds paint and the edge none) and ROUND IT (the rest
of the cell); in each how many pixels differ, the mean and the most of the difference in levels of 255.

THE SHEETS (proof/): each body's first key of every set, two-layered beside baked at 100 and at 300 percent (the
nearest pixel) with the place of every pixel that differs. IT PROVES BEFORE IT WRITES: every pair it shows differs
somewhere (two states side by side are never one picture); round the body nothing differs; where one does not hold
it stops with `NOT PROVEN` and writes nothing. LAID BY THIS SCRIPT FROM THE PACKS' FRAMES, NOT BY THE GAME'S PAGE:
the page's own stills of a level are the second sheet's (baked-level-sheet.py).
"""
import hashlib, importlib.util, io, json, os, re, subprocess, sys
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
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(HERE, 'look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)

BODIES = ['body-la1-brigand-crossbowman', 'body-la1-warhorn-herald', 'body-la1-brigand-crossbowman-tougher', 'body-la1-warhorn-herald-tougher']
NAMES = {BODIES[0]: 'The Brigand Crossbowman', BODIES[1]: 'The Warhorn Herald', BODIES[2]: 'The Brigand Crossbowman, tougher', BODIES[3]: 'The Warhorn Herald, tougher'}
SHEETS = [('the regulars', BODIES[:2]), ('the tougher forms', BODIES[2:])]
PACK = 'public/assets/la1'
WORD, EDGE = 'baked', 'edge-'
BIG = 3              # PICK: the close look, 300 percent, the nearest pixel (the sheet's own)
PAD = 3              # PICK: px of ground kept round a body's cell (the sheet's own)
INK = 0.5 / 255      # a laid pixel holds ink or paint where its cover would round to a level or more
FULL = 255.0
ENDS = [('black', (0, 0, 0)), ('white', (255, 255, 255))]   # the two ends of a channel
M, GAP, LABEL = 30, 14, 300


def ground_of_the_page():
    """The flat ground of the bodies' page, read from its still-maker (not typed here)."""
    src = open(os.path.join(ROOT, 'src/world/bodies/dev/still.mjs')).read()
    m = re.search(r"const GROUND = .*?: 0x([0-9a-fA-F]{6});", src)
    if not m:
        LS.stop('src/world/bodies/dev/still.mjs names no GROUND')
    v = int(m.group(1), 16)
    return (v >> 16 & 255, v >> 8 & 255, v & 255)


def git_bytes(rev, path):
    r = subprocess.run(['git', 'show', f'{rev}:{path}'], cwd=ROOT, capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
    if r.returncode != 0:
        LS.stop(f'git show {rev}:{path}: {r.stderr.decode().strip()}')
    return r.stdout


class Pack:
    """A pack as the game loads it: pack.json and its sheets, from a folder of the tree or from a rev of git."""
    def __init__(self, rev=None):
        self.rev = rev
        raw = git_bytes(rev, f'{PACK}/pack.json') if rev else open(os.path.join(ROOT, PACK, 'pack.json'), 'rb').read()
        self.json = json.loads(raw)
        self.sha = hashlib.sha256(raw).hexdigest()
        self.sheets = {}

    def sheet(self, i):
        if i not in self.sheets:
            row = self.json['sheets'][i]
            raw = git_bytes(self.rev, f'{PACK}/{row["file"]}') if self.rev else open(os.path.join(ROOT, PACK, row['file']), 'rb').read()
            if hashlib.sha256(raw).hexdigest() != row['sha256']:
                LS.stop(f'{row["file"]} of {self.rev or "the tree"} is not the sheet its pack.json names: make the pack again')
            self.sheets[i] = np.asarray(Image.open(io.BytesIO(raw)).convert('RGBA')).astype(float) / FULL
        return self.sheets[i]

    def frame(self, name):
        f = self.json['frames'].get(name)
        if f is None:
            return None
        tex = self.sheet(f['sheet'])[f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']].copy()
        tex[..., :3] *= tex[..., 3:4]     # colours weighed by their cover
        return f, tex


def lay(frame, px_l, box):
    """The frame laid about its anchor at `px_l` px a L on a cell `box` = (left, top, width, height) in px from the
    anchor: each pixel's centre reads the two nearest texels of each axis by their distance, the texel past the
    frame's rim clear. Returns the laid colours weighed by cover and the cover, 0 to 1."""
    f, tex = frame
    wide, tall = f['wL'] * px_l, f['hL'] * px_l
    left, top = -f['ax'] * wide, -f['ay'] * tall
    bx, by, bw, bh = box
    # the texel coordinate under a pixel's centre (a texel's centre lies at its index plus a half)
    u = ((np.arange(bw) + bx + 0.5) - left) * f['w'] / wide - 0.5
    v = ((np.arange(bh) + by + 0.5) - top) * f['h'] / tall - 0.5
    vv, uu = np.meshgrid(v, u, indexing='ij')
    out = np.stack([ndimage.map_coordinates(tex[..., c], [vv, uu], order=1, mode='constant', cval=0.0) for c in range(4)], -1)
    return np.clip(out, 0, 1)


def box_of(frames, px_l):
    xs, ys = [], []
    for f, _ in frames:
        wide, tall = f['wL'] * px_l, f['hL'] * px_l
        xs += [-f['ax'] * wide, -f['ax'] * wide + wide]; ys += [-f['ay'] * tall, -f['ay'] * tall + tall]
    left, top = int(np.floor(min(xs))) - PAD, int(np.floor(min(ys))) - PAD
    return left, top, int(np.ceil(max(xs))) + PAD - left, int(np.ceil(max(ys))) + PAD - top


def over(laid, under):
    """A laid frame over a drawn picture of 8 bits, rounded to 8 bits as the draw leaves it."""
    return np.rint(laid[..., :3] * FULL + under * (1 - laid[..., 3:4]))


def measure(place, a, b):
    d = np.abs(a - b).max(-1)[place]
    n = int(place.sum())
    return {'px': n, 'differ': int((d > 0).sum()), 'mean': round(float(d.mean()), 3) if n else 0.0, 'most': int(d.max()) if n else 0}


def main():
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    rev, tree_words = sys.argv[1], sys.argv[2]
    words = json.load(open(os.path.join(HERE, 'baked-proof.json')))
    two, baked = Pack(rev), Pack()
    px_l = baked.json['pxPerL']
    if two.json['pxPerL'] != px_l:
        LS.stop(f'the two packs are cut at {two.json["pxPerL"]} and {px_l} px a L')
    page = ground_of_the_page()
    grounds = [('the page', page)] + ENDS
    rows, shown = {}, {}
    for body in BODIES:
        part = json.load(open(os.path.join(ROOT, 'assets-src', body, 'part.json')))
        if part.get('edge') != WORD or baked.json['parts'][body].get('edge') != WORD:
            LS.stop(f'{body}: the tree or its pack does not say "edge": "{WORD}"')
        if two.json['parts'][body].get('edge') is not None:
            LS.stop(f'{body}: the pack of {rev} says the word already: it is not the two-layered one')
        if two.json['parts'][body]['pxPerL'] != baked.json['parts'][body]['pxPerL']:
            LS.stop(f'{body}: cut at {two.json["parts"][body]["pxPerL"]} px a L two-layered and {baked.json["parts"][body]["pxPerL"]} baked')
        cut = baked.json['parts'][body]['pxPerL']
        first = [keys[0] for keys in part['looks'][0]['sets'].values()]
        rows[body], shown[body] = {}, []
        for f in part['frames']:
            key = f['name']
            k, e, b = two.frame(f'{body}/{key}'), two.frame(f'{body}/{EDGE}{key}'), baked.frame(f'{body}/{key}')
            if k is None or e is None or b is None or baked.frame(f'{body}/{EDGE}{key}') is not None:
                LS.stop(f'{body}/{key}: the two-layered pack must hold the key and its edge, the baked one the key alone')
            box = box_of([k, e, b], cut)
            lk, le, lb = lay(k, cut, box), lay(e, cut, box), lay(b, cut, box)
            on_edge = le[..., 3] >= INK
            inside = ((lk[..., 3] >= INK) | (lb[..., 3] >= INK)) & ~on_edge
            round_it = ~on_edge & ~inside
            row = {'cellPx': [box[2], box[3]], 'grounds': {}}
            for name, rgb in grounds:
                g = np.broadcast_to(np.array(rgb, float), (box[3], box[2], 3))
                a, c = over(le, over(lk, g)), over(lb, g)
                row['grounds'][name] = {'onTheEdge': measure(on_edge, a, c), 'inside': measure(inside, a, c), 'roundIt': measure(round_it, a, c)}
                if name == 'the page' and key in first:
                    shown[body].append((key, a.astype(np.uint8), c.astype(np.uint8), on_edge))
            rows[body][key] = row
            if any(r['roundIt']['differ'] for r in row['grounds'].values()):
                LS.stop(f'{body}/{key}: a pixel round the body differs')

    def total(body, ground, place):
        rs = [r['grounds'][ground][place] for r in rows[body].values()]
        px = sum(r['px'] for r in rs)
        return {'px': px, 'differ': sum(r['differ'] for r in rs), 'mean': round(sum(r['mean'] * r['px'] for r in rs) / max(px, 1), 3), 'most': max(r['most'] for r in rs)}
    sums = {body: {g: {p: total(body, g, p) for p in ('onTheEdge', 'inside', 'roundIt')} for g, _ in grounds} for body in BODIES}

    f_t, f_h, f_s, f_b = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 17), ImageFont.truetype(LS.FONT, 20))
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    record = {'two': {'rev': rev, 'packJsonSha256': two.sha}, 'baked': {'tree': tree_words, 'packJsonSha256': baked.sha}, 'pxPerL': px_l, 'ground': {n: list(c) for n, c in grounds},
              'sums': sums, 'keys': rows, 'sheets': []}
    for label, bodies in SHEETS:
        for body in bodies:
            for key, a, c, _ in shown[body]:
                if a.tobytes() == c.tobytes():
                    LS.stop(f'{body}/{key}: the two-layered cell and the baked one are one picture')
        cols = max(len(shown[b]) for b in bodies)
        cw = max(a.shape[1] for b in bodies for _, a, _, _ in shown[b])
        ch = {b: max(a.shape[0] for _, a, _, _ in shown[b]) for b in bodies}
        W = M + LABEL + cols * (cw * BIG + GAP) + M
        said = []
        for body in bodies:
            s = sums[body]
            said.append(f'{NAMES[body]}, {len(rows[body])} keys at {px_l:.2f} px a L. ' + ' '.join(
                f'On {g if g == "the page" else g} ground: on the edge {s[g]["onTheEdge"]["differ"]} of {s[g]["onTheEdge"]["px"]} px differ (mean {s[g]["onTheEdge"]["mean"]}, most {s[g]["onTheEdge"]["most"]} levels of 255); '
                f'inside {s[g]["inside"]["differ"]} of {s[g]["inside"]["px"]} (mean {s[g]["inside"]["mean"]}, most {s[g]["inside"]["most"]}); round the body {s[g]["roundIt"]["differ"]} of {s[g]["roundIt"]["px"]}.' for g, _ in grounds))
        lines = [words['how'].replace('<rev>', rev).replace('<tree>', tree_words)] + ['MEASURED by this script before the sheet was written. ' + t for t in said] + [words['says'], LS.STATUS, 'WHAT A FRESH EYE SEES (kit/FAULTS.md). ' + words['faults']]
        wrapped = [(i, l) for i, t in enumerate(lines) for l in LS.wrap(probe, t, f_b if i == len(lines) - 1 else f_s, W - 2 * M)]
        title = LS.wrap(probe, words['title'].replace('<which>', label), f_t, W - 2 * M)
        kinds = [('two-layered, 100 percent', 1), ('baked, 100 percent', 1), ('two-layered, 300 percent', BIG), ('baked, 300 percent', BIG), ('where they differ, 300 percent', BIG)]
        block = {b: sum(ch[b] * z + GAP for _, z in kinds) + 56 for b in bodies}
        H = M + len(title) * 42 + 10 + sum(block.values()) + 10 + sum(30 if i == len(lines) - 1 else 24 for i, _ in wrapped) + 12 * len(lines) + M
        sheet = Image.new('RGB', (W, H), (24, 24, 28))
        d = ImageDraw.Draw(sheet)
        y = M
        for l in title:
            d.text((M, y), l, font=f_t, fill=(240, 236, 224)); y += 42
        y += 10
        for body in bodies:
            d.text((M, y), NAMES[body], font=f_h, fill=(240, 200, 120))
            y += 30
            for n, (key, _, _, _) in enumerate(shown[body]):
                d.text((M + LABEL + n * (cw * BIG + GAP), y), key, font=f_s, fill=(190, 190, 190))
            y += 26
            for kind, z in kinds:
                d.text((M, y + 4), kind, font=f_s, fill=(220, 220, 220))
                for n, (key, a, c, on_edge) in enumerate(shown[body]):
                    if kind.startswith('where'):
                        # the place of every pixel that differs: on the edge in the sheet's amber, inside in its white, on the cell's ground darkened
                        differ = (a != c).any(-1)
                        cell = (c.astype(float) * 0.25).astype(np.uint8)
                        cell[differ & on_edge] = (240, 170, 60)
                        cell[differ & ~on_edge] = (255, 255, 255)
                    else:
                        cell = a if kind.startswith('two') else c
                    im = Image.fromarray(cell, 'RGB')
                    sheet.paste(im.resize((im.width * z, im.height * z), Image.NEAREST), (M + LABEL + n * (cw * BIG + GAP), y))
                y += ch[body] * z + GAP
        y += 10
        seen = -1
        for i, l in wrapped:
            last = i == len(lines) - 1
            if i != seen:
                y += 12; seen = i
            d.text((M, y), l, font=f_b if last else f_s, fill=(240, 236, 224) if last else (200, 200, 200)); y += 30 if last else 24
        q = LS.QUALITY
        while True:
            buf = io.BytesIO(); sheet.save(buf, 'JPEG', quality=q, subsampling=0)
            if buf.tell() <= LS.MOST:
                break
            q -= 2
        what = words['what'].replace('<which>', label)
        name = f'Dusk Knight - {what} - {W}x{H}.jpg'
        os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
        for old in os.listdir(os.path.join(HERE, 'proof')):
            if old.startswith(f'Dusk Knight - {what} - ') and old != name:
                _removes_nothing(os.path.join(HERE, 'proof', old))
        open(os.path.join(HERE, 'proof', name), 'wb').write(buf.getvalue())
        record['sheets'].append({'sheet': name, 'bytes': buf.tell(), 'quality': q, 'keys': {b: [k for k, _, _, _ in shown[b]] for b in bodies}})
        print(name, buf.tell(), 'B, quality', q)
        for t in said:
            print(t)
    with open(os.path.join(HERE, 'proof', 'baked-proof.json'), 'w') as f_:
        json.dump(record, f_, indent=1)
        f_.write('\n')


if __name__ == '__main__':
    main()
