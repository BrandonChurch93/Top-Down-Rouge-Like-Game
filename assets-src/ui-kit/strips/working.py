#!/usr/bin/env python3
"""A WORKING PICTURE OF R210's SECOND LINE: A FRAME'S LONG RUN LAID IN REPEATED LENGTHS (KIT 126, not built into
the game, nothing packed, no word of register.json). The lead's kt21 (5), Dec 9, 2026: "a working picture of the
strips in a head of your own is free".

It lays ONE frame of the kit twice at the box and scale the game's own composer gives it in a named layout
(`node pipeline/art/ui_kit.trim.mjs --where <part>`, which writes nothing): on the left as the painter lays it
today, each run stretched once over its whole length; on the right with each run laid in whole lengths side by
side, as many as come nearest the run's own length at that scale, each stretched alike to fill (the count is
`max(1, round(length / (run * scale)))`). It reads the slices from the built register and types no size.
It PROVES the two lays differ before it writes a sheet and prints the count of differing px; it measures the step
where one length ends and the next begins against the step between two neighbouring lines inside the run.

    python3 assets-src/ui-kit/strips/working.py <part> <out folder> <layout> [<window>] ...

The ground under the frame is the sheet's own grey, not the game's: this is the frame alone, by PIL's resampling,
not a still of the game.
"""
import json, os, subprocess, sys
from PIL import Image, ImageChops, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
UI = os.path.join(ROOT, 'public', 'assets', 'ui')
GROUND = (34, 32, 30, 255)   # the sheet's own, no number of the game
ZOOM = 2                      # the joins' rows are shown at this many times


def where(part):
    out = subprocess.run(['node', 'pipeline/art/ui_kit.trim.mjs', '--where', part], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    return json.loads(out[out.index('{\n'):])['where'][part]


def lay(src, slices, scale, w, h, repeat):
    """The frame at w x h px: corners scaled by `scale`, the runs stretched once or laid in whole lengths."""
    l, t, r, b = (slices[k] for k in ('left', 'top', 'right', 'bottom'))
    W, H = src.size
    dl, dt, dr, db = (round(v * scale) for v in (l, t, r, b))
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    def put(box, at, size):
        if size[0] <= 0 or size[1] <= 0: return
        out.paste(src.crop(box).resize(size, Image.LANCZOS), at)
    put((0, 0, l, t), (0, 0), (dl, dt)); put((W - r, 0, W, t), (w - dr, 0), (dr, dt))
    put((0, H - b, l, H), (0, h - db), (dl, db)); put((W - r, H - b, W, H), (w - dr, h - db), (dr, db))
    counts = {}
    def run(box, at, length, thick, along):
        own = (box[2] - box[0]) if along == 'x' else (box[3] - box[1])
        n = max(1, round(length / (own * scale))) if repeat else 1
        edges = [round(i * length / n) for i in range(n + 1)]
        for i in range(n):
            seg = edges[i + 1] - edges[i]
            if along == 'x': put(box, (at[0] + edges[i], at[1]), (seg, thick))
            else: put(box, (at[0], at[1] + edges[i]), (thick, seg))
        return n, length / (n * own * scale)
    counts['top'] = run((l, 0, W - r, t), (dl, 0), w - dl - dr, dt, 'x')
    counts['bottom'] = run((l, H - b, W - r, H), (dl, h - db), w - dl - dr, db, 'x')
    counts['left'] = run((0, t, l, H - b), (0, dt), h - dt - db, dl, 'y')
    counts['right'] = run((W - r, t, W, H - b), (w - dr, dt), h - dt - db, dr, 'y')
    return out, counts


def step(src, slices):
    """Per run of the file: the mean step of colour between its last line and its first (where two lengths
    meet), and the mean step between neighbouring lines inside it; painted px only."""
    l, t, r, b = (slices[k] for k in ('left', 'top', 'right', 'bottom'))
    W, H = src.size
    px = src.load()
    def d(p, q):
        return sum(abs(p[i] - q[i]) for i in range(3)) / 3 if p[3] > 200 and q[3] > 200 else None
    def mean(v):
        v = [x for x in v if x is not None]
        return sum(v) / len(v) if v else float('nan')
    res = {}
    for name, along, a0, a1, c0, c1 in (('top', 'x', l, W - r, 0, t), ('bottom', 'x', l, W - r, H - b, H), ('left', 'y', t, H - b, 0, l), ('right', 'y', t, H - b, W - r, W)):
        at = (lambda a, c: px[a, c]) if along == 'x' else (lambda a, c: px[c, a])
        seam = mean([d(at(a1 - 1, c), at(a0, c)) for c in range(c0, c1)])
        inside = mean([mean([d(at(a, c), at(a + 1, c)) for c in range(c0, c1)]) for a in range(a0, a1 - 1)])
        res[name] = (seam, inside)
    return res


def main(argv):
    part, out_dir, wants = argv[0], argv[1], argv[2:]
    os.makedirs(out_dir, exist_ok=True)
    reg = json.load(open(os.path.join(UI, 'kit', 'register.json'), encoding='utf-8'))['parts'][part]
    src = Image.open(os.path.join(UI, reg['file'])).convert('RGBA')
    slices = reg['slice']
    for name, (seam, inside) in step(src, slices).items():
        print(f'{part}: {name} run of the file: where two lengths meet the colour steps {seam:.1f}, between two neighbouring lines inside the run {inside:.1f}')
    places = where(part)['places']
    made = 0
    for want in wants:
        layout, _, window = want.partition('@')
        hits = [p for p in places if p['layout'] == layout and (not window or p['window'] == window)]
        if not hits: raise SystemExit(f'{want}: no place of {part} in the measure')
        p = hits[0]
        w, h = round(p['rect'][2]), round(p['rect'][3])
        now, _ = lay(src, slices, p['scale'], w, h, False)
        new, counts = lay(src, slices, p['scale'], w, h, True)
        diff = ImageChops.difference(now, new).convert('L').point(lambda v: 255 if v else 0)
        n = w * h - diff.histogram()[0]
        if n == 0: raise SystemExit(f'{want}: the two lays are the same px for px: no sheet')
        said = '; '.join(f'{k} {c} lengths at {f:.2f} times' for k, (c, f) in counts.items())
        print(f'{want}: {p["window"]}, {w} x {h} at {p["scale"]:.4f}: {n} px differ; {said}')
        pad, cap = 16, 22
        dt = round(slices['top'] * p['scale']); dl = round(slices['left'] * p['scale'])
        strip_w = min(w, 900)
        rows = [('top run from the top left corner', (0, 0, strip_w, dt * 2)), ('bottom run to the bottom right corner', (w - strip_w, h - dt * 2, w, h))]
        col = min(h, 900)
        sheet_w = pad * 3 + w * 2
        sheet_h = pad + cap + h + sum(cap * 2 + (r[1][3] - r[1][1]) * ZOOM * 2 + pad for r in rows) + pad
        side_w = (dl * 2) * ZOOM
        sheet = Image.new('RGBA', (max(sheet_w, pad * 3 + strip_w * ZOOM), sheet_h), (18, 18, 18, 255))
        dr = ImageDraw.Draw(sheet)
        dr.text((pad, 4), f'{part} at {layout}, {p["window"]}: LEFT as laid today (each run stretched once) | RIGHT each run in whole lengths ({said}). The frame alone, a working picture, not a still of the game.', fill=(230, 230, 230, 255))
        for i, im in enumerate((now, new)):
            g = Image.new('RGBA', (w, h), GROUND); g.alpha_composite(im); sheet.paste(g, (pad + i * (w + pad), pad + cap))
        y = pad + cap + h + pad
        for what, box in rows:
            for label, im in (('today', now), ('in whole lengths', new)):
                g = Image.new('RGBA', (box[2] - box[0], box[3] - box[1]), GROUND); g.alpha_composite(im.crop(box))
                dr.text((pad, y), f'{label}: {what}, at {ZOOM} times', fill=(230, 230, 230, 255)); y += cap
                sheet.paste(g.resize((g.width * ZOOM, g.height * ZOOM), Image.LANCZOS), (pad, y)); y += g.height * ZOOM
            y += pad
        sheet = sheet.convert('RGB')
        nm = f'Dusk Knight - KIT 126 working picture, {part} with its runs in whole lengths, {layout.replace("/", " ")} {p["window"].replace(" ", "")}, not built - {sheet.width}x{sheet.height}.jpg'
        sheet.save(os.path.join(out_dir, nm), quality=90)
        print(f'  {os.path.getsize(os.path.join(out_dir, nm))} B  {nm}')
        made += 1
    print(f'strips: {made} sheets made, each of two lays that differ')


if __name__ == '__main__':
    main(sys.argv[1:])
