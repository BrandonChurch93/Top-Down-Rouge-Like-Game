#!/usr/bin/env python3
"""The knight on the plinth of the Loadout (the mapper's row O1501; the lead's ruling of Dec 5, 2026, 9:22 AM MT).

Run: python3 assets-src/rider/plinth/make.py            (the picture and its facts)
     UI6_2=/tmp/ref/UI6-2.png python3 assets-src/rider/plinth/make.py --proof      (and the proof sheet)

WHAT IT MAKES: knight-plinth.png, ONE transparent picture of the knight on the Destrier at THE HALT (the rig's
first halt key, the cape hanging, the tail turned as the halt turns it), laid from the keys of assets-src/rider and
assets-src/mount-destrier by rigdraw.py, which lays the layers as src/world/rider/index.ts does. No take: nothing
is drawn that the keys do not hold. He looks to the right; his other side is the binder's mirror of this file.

HOW IT IS LAID: at the mount part's own pixels a L (part.json, size), so the horse's key is not enlarged; the
knight's key, drawn larger, is shrunk to it as in play. The picture is cut tight: his hooves on its bottom row,
the middle of his hooves on its middle column (it is as wide to the left of them as to the right), so a binder
that sets the picture's bottom middle on the bottom middle of the layout's box stands him on the stone.

THE FIT (the lead, 9:22 AM): "the picture is NEVER LAID ABOVE ITS OWN SIZE (the binder caps the fit at 1)".
plinth.json gives, for each of the four windows, the layout's box in device pixels and the scale that fit gives.

PICKS of this file: no outline pair and no contact shadow are laid (both are the field's: the dark edge is for the
floors, the shadow for the ground; the Loadout's page is dark and the approved UI6-2 shows neither); HOOVES_SHARE,
the lowest share of the horse's key in which its hooves are looked for.

The proof sheet lays the kit's own plinth (public/assets/ui/kit/plinth.webp, read, never written) and the picture
in the boxes of the four layouts at each window's own pixels, the right side beside the mirror, PROVES that the
two differ, and sets the approved UI6-2 beside the wide window. Its words are in sheet.json.
"""
import glob, hashlib, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..'))
import rigdraw  # noqa: E402

OUT = 'knight-plinth.png'
PREVIEW, PLINTH = 'preview rider, mount and weapon', 'plinth'
FAMILIES = {'computer': 'wide', 'ipad': 'ipad', 'upright_phone': 'phoneUpright', 'sideways_phone': 'phoneSideways'}   # the layouts' shape -> config/showcase.json, windows
LAYOUT = 'src/ui/layouts/loadout/save_a_{}.json'
KIT_PLINTH = 'public/assets/ui/kit/plinth.webp'
HOOVES_SHARE = 0.04
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
QUALITY, MOST = 92, 3_000_000


def stop(why):
    raise SystemExit('plinth: ' + why)


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def lay(px):
    """The halt on a canvas far larger than him, his pivot in its middle."""
    state = rigdraw.RIG['halt'][0]
    c = Image.new('RGBA', (int(px * 6), int(px * 5)), (0, 0, 0, 0))
    pivot = (c.width // 2, c.height // 2)
    rigdraw.rig(c, pivot, px, state, edge=False, tail_rot=rigdraw.RIG['haltTurn']['tail'], hang=True)
    horse = Image.new('RGBA', c.size, (0, 0, 0, 0))
    rigdraw.layer(horse, pivot, px, f'mount-destrier/horse-{state}', (0, 0))
    return state, c, horse


def picture():
    part = rigdraw.PARTS['mount-destrier']
    px = part['size']['px'] / part['size']['L']
    state, c, horse = lay(px)
    a = np.array(c)[..., 3] > 0
    ys, xs = np.where(a)
    top, bottom = int(ys.min()), int(ys.max())
    h = np.array(horse)[..., 3] > 0
    hy, hx = np.where(h)
    if int(hy.max()) != bottom:
        stop('something of him hangs lower than the horse\'s hooves')
    rows = int(HOOVES_SHARE * (hy.max() - hy.min())) + 1
    low = hy > hy.max() - rows
    mid = (int(hx[low].min()) + int(hx[low].max()) + 1) / 2
    half = int(np.ceil(max(mid - xs.min(), xs.max() + 1 - mid))) + 1      # one clear column each side
    x0 = int(round(mid)) - half
    out = c.crop((x0, top - 1, x0 + 2 * half, bottom + 1))                  # one clear row over the plume
    return state, px, out, mid - x0, rows


def windows(size):
    shapes = json.load(open(os.path.join(ROOT, 'src/data/ui/rules.json')))['shapes']
    wins = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows']
    rec = {}
    for family, window in FAMILIES.items():
        rel = LAYOUT.format(family)
        els = {el['name']: el for el in json.load(open(os.path.join(ROOT, rel)))['elements']}
        k = shapes[family]['px_per_pt']
        box = [v * k for v in els[PREVIEW]['box']]
        rec[family] = dict(layout=rel, window=wins[window]['name'], windowPx=[wins[window]['width'], wins[window]['height']], boxPx=box,
                           plinthPx=[v * k for v in els[PLINTH]['box']], scale=min(1, box[2] / size[0], box[3] / size[1]))
    return rec


def scaled(im, k):
    if k == 1:
        return im
    size = (max(1, round(im.width * k)), max(1, round(im.height * k)))
    pm = np.array(im).astype(np.float32)
    pm[..., :3] *= pm[..., 3:4] / 255
    r = np.array(Image.fromarray(np.clip(pm, 0, 255).astype(np.uint8), 'RGBA').resize(size, Image.LANCZOS if k < 1 else Image.BICUBIC)).astype(np.float32)
    al = np.maximum(r[..., 3:4], 1)
    r[..., :3] = np.clip(r[..., :3] * 255 / al, 0, 255)
    return Image.fromarray(r.astype(np.uint8), 'RGBA')


def cell(w, fig, k, ground, mirror, pad):
    """The part of a window round the plinth, at the window's own pixels: the page's ground, the kit's plinth in its
    box, the picture at scale k with its bottom middle on the bottom middle of its box."""
    bx, by, bw, bh = w['boxPx']; px_, py, pw, ph = w['plinthPx']
    x0, y0 = min(bx, px_) - pad, by - pad
    x1, y1 = max(bx + bw, px_ + pw) + pad, py + ph + pad
    im = Image.new('RGBA', (round(x1 - x0), round(y1 - y0)), ground + (255,))
    stone = Image.open(os.path.join(ROOT, KIT_PLINTH)).convert('RGBA').resize((round(pw), round(ph)), Image.LANCZOS)
    im.alpha_composite(stone, (round(px_ - x0), round(py - y0)))
    f = scaled(fig.transpose(Image.FLIP_LEFT_RIGHT) if mirror else fig, k)
    im.alpha_composite(f, (round(bx + bw / 2 - x0 - f.width / 2), round(by + bh - y0) - f.height))
    return im.convert('RGB')


def wrap(d, text, font, width):
    out, line = [], ''
    for word in text.split():
        t = (line + ' ' + word).strip()
        if d.textlength(t, font=font) <= width or not line:
            line = t
        else:
            out.append(line); line = word
    return out + [line]


def proof(fig, facts):
    words = json.load(open(os.path.join(HERE, 'sheet.json')))
    src = os.environ.get('UI6_2', '/tmp/ref/UI6-2.png')
    if not os.path.exists(src):
        stop(f'{src}: fetch the approved picture first (git show "HEAD:{words["approved"]["file"]}" > {src})')
    ap = Image.open(src).convert('RGB')
    wide = facts['windows']['computer']
    ap_k = wide['windowPx'][0] / ap.width
    crop = ap.crop(words['approved']['crop'])
    crop = crop.resize((round(crop.width * ap_k), round(crop.height * ap_k)), Image.LANCZOS)
    g = np.array(ap.crop(words['approved']['ground'])).reshape(-1, 3)
    ground = tuple(int(v) for v in np.median(g, 0))
    PAD = 28
    rows, rec = [], {}
    for family, w in facts['windows'].items():
        right, left = cell(w, fig, w['scale'], ground, False, PAD), cell(w, fig, w['scale'], ground, True, PAD)
        differ = int((np.abs(np.asarray(right).astype(int) - np.asarray(left).astype(int)).sum(-1) > 24).sum())
        if differ == 0:
            stop(f'{family}: his right side and its mirror do not differ')
        cells = [(f'{w["window"]}, {w["windowPx"][0]}x{w["windowPx"][1]}: his right side, laid at {w["scale"]:.3f} of his own size', right),
                 (f'{w["window"]}: the mirror (the other arrow), {differ} px differ', left)]
        rec[family] = dict(pxThatDiffer=differ, scale=w['scale'], cellPx=list(right.size))
        if w['scale'] == 1:
            over = min(w['boxPx'][2] / fig.width, w['boxPx'][3] / fig.height)
            big = cell(w, fig, over, ground, False, PAD)
            d2 = int((np.abs(np.asarray(right).astype(int) - np.asarray(big).astype(int)).sum(-1) > 24).sum())
            if d2 == 0:
                stop(f'{family}: the capped and the uncapped fit do not differ')
            cells.append((f'{w["window"]}: NOT BUILT, the fit with no cap, enlarged {over:.3f} to fill his box, {d2} px differ from the first', big))
            rec[family].update(uncapped=over, pxThatDifferUncapped=d2)
        if family == 'computer':
            cells.insert(0, (f'The approved UI6-2, its plinth at the wide window\'s size ({ap_k:.3f} of the picture)', crop))
        rows.append(cells)
    f_t, f_b, f_s = ImageFont.truetype(BOLD, 30), ImageFont.truetype(FONT, 18), ImageFont.truetype(FONT, 15)
    M = 24
    # the two phones share a row
    rows = [rows[0], rows[1], rows[2] + rows[3]]
    W = max(sum(im.width for _, im in r) + M * (len(r) + 1) for r in rows)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    auto = (f"MEASURED by make.py: the picture is {fig.width}x{fig.height} px, the horse at {facts['pxPerL']:g} px a L (the mount part's own size, no key enlarged), the rig's key {facts['state']}, the cape hanging; "
            f"every cell is the window's own pixels at 100 percent, the kit's plinth and the picture in the boxes of {LAYOUT.format('<shape>')}, the picture's bottom middle on its box's bottom middle. "
            "In each pair the two stills were compared and differ by the count named. The page's ground is the median colour of a patch of the approved UI6-2; nothing else of the page is drawn.")
    head = [(f_t, words['title']), (f_b, STATUS), (f_b, words['says']), (f_s, auto), (f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
    lines = [(f, l) for f, t in head for l in wrap(probe, t, f, W - 2 * M)]
    hh = sum(f.size + 7 for f, _ in lines) + M
    H = hh + sum(max(im.height for _, im in r) + 30 + M for r in rows)
    sheet = Image.new('RGB', (W, H), (24, 24, 26))
    d = ImageDraw.Draw(sheet); y = M // 2
    for f, l in lines:
        d.text((M, y), l, font=f, fill=(236, 232, 220)); y += f.size + 7
    y += M // 2
    for r in rows:
        x = M
        for label, im in r:
            d.text((x, y), wrap(probe, label, f_s, im.width)[0], font=f_s, fill=(236, 232, 220))
            sheet.paste(im, (x, y + 24)); x += im.width + M
        y += max(im.height for _, im in r) + 30 + M
    os.makedirs(os.path.join(HERE, '..', 'proof'), exist_ok=True)
    name = f'Dusk Knight - {words["file"]} - {sheet.width}x{sheet.height}.jpg'
    for old in glob.glob(os.path.join(HERE, '..', 'proof', f'Dusk Knight - {words["file"]} - *.jpg')):
        os.remove(old)
    out = os.path.join(HERE, '..', 'proof', name)
    sheet.save(out, quality=QUALITY)
    if os.path.getsize(out) > MOST:
        stop(f'the sheet is {os.path.getsize(out)} B')
    rec = dict(file='../proof/' + name, bytes=os.path.getsize(out), sha256=sha(out), picture=facts['sha256'], ground=list(ground), windows=rec)
    with open(os.path.join(HERE, 'proof.json'), 'w') as f:
        json.dump(rec, f, indent=1); f.write('\n')
    print(name, os.path.getsize(out), 'B')
    for family, r in rec['windows'].items():
        print(f'  {family:15s} scale {r["scale"]:.3f}  right against mirror: {r["pxThatDiffer"]} px differ' + (f'; capped against uncapped ({r["uncapped"]:.3f}): {r["pxThatDifferUncapped"]} px differ' if 'uncapped' in r else ''))


def main():
    state, px, fig, mid, rows = picture()
    path = os.path.join(HERE, OUT)
    fig.save(path, optimize=True)
    keys = {}
    used = [f'mount-destrier/{rigdraw.RIG["tail"][0]}', f'mount-destrier/horse-{state}', f'mount-destrier/{rigdraw.RIG["mane"][0]}', f'rider/{rigdraw.RIG["capeHang"][0]}', 'rider/knight']
    for name in used:
        file = rigdraw._frames[name][0]
        keys[os.path.relpath(file, ROOT)] = sha(file)
    facts = dict(file=OUT, width=fig.width, height=fig.height, sha256=sha(path), pxPerL=px, state=state, capeHangs=True, outlinePair=False,
                 hoovesMiddleX=mid, hoovesRows=rows, looks='right', keys=keys, windows=windows(fig.size))
    with open(os.path.join(HERE, 'plinth.json'), 'w') as f:
        json.dump(facts, f, indent=1); f.write('\n')
    print(f'{OUT}: {fig.width}x{fig.height} px, {os.path.getsize(path)} B, the horse at {px:g} px a L, the hooves\' middle on column {mid:g}')
    for family, w in facts['windows'].items():
        print(f'  {family:15s} box {w["boxPx"][2]:g}x{w["boxPx"][3]:g} px  laid at {w["scale"]:.3f}')
    if '--proof' in sys.argv:
        proof(fig, facts)


if __name__ == '__main__':
    main()
