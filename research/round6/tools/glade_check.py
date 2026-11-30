#!/usr/bin/env python3
"""LA7 fit checks. From the repo root: python3 research/round6/tools/glade_check.py --source . --out /tmp/glade.
--source is the clone (read only); --out is a folder for the proofs.

Loads approved alpha assets from the clone's Round 4/5 git objects if they
are not checked out. --candidate CODE PATH can replace a tile for a repeat.
Pillow, NumPy, OpenCV, scikit-image. No image generator or game code needed.
"""

import argparse
from io import BytesIO
from pathlib import Path
from importlib.util import module_from_spec, spec_from_file_location
import subprocess

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageOps
from skimage.color import deltaE_ciede2000, rgb2lab


PHONE = 96.4
DESKTOP = 80.0
LENGTH = {
    'EN30-2': .70, 'EN30-3': 1.05, 'EN30-5': .70,
    'EN31-1': .78, 'EN31-2': .70, 'EN31-3': .78,
    'EN32-1': 1.35, 'EN32-2': 1.35, 'EN32-3': 1.85, 'EN32-5': 1.85,
    'EN33-1': 1.85, 'EN35-1': 2.20, 'EN35-2': 2.20, 'EN35-3': 2.20,
    'EN88-5': .70, 'EN89-3': .78, 'PR7-2': .45,
}
APPROVED = {'EN31-1': 'EN31-1 take 2', 'EN33-1': 'EN33-1 take 2'}
PXS = (256, 192)
MOSS = (416, 257)
AMBER = (142, 364)
POOL = (752, 173)


def git(source, *args):
    return subprocess.check_output(['git', '-C', str(source), *args])


def clean(source, rnd, tile):
    stem = f'Rouge lite Game - Round {rnd} {tile} - Clean - '
    folder = f'references/drafts/round-{rnd}/clean'
    hits = [p for p in git(source, 'ls-tree', '-r', '--name-only', 'HEAD', folder)
            .decode().splitlines() if Path(p).name.startswith(stem)]
    if len(hits) != 1:
        raise ValueError(f'Expected exactly one {stem!r}; got {hits}')
    return Image.open(BytesIO(git(source, 'show', f'HEAD:{hits[0]}')))


def tight(im):
    im = im.convert('RGBA')
    alpha = im.getchannel('A')
    if alpha.getextrema() == (255, 255):
        raise ValueError('Please pass the clean transparent body, not a stamped JPEG.')
    return im.crop(alpha.point(lambda a: 255 if a >= 128 else 0).getbbox())


def size(im, px):
    return im.resize(tuple(max(1, round(px * s / max(im.size))) for s in im.size),
                     Image.Resampling.LANCZOS)


def luminance(im):
    srgb = np.asarray(im, dtype=np.float64)[..., :3] / 255
    linear = np.where(srgb <= .04045, srgb / 12.92, ((srgb + .055) / 1.055) ** 2.4)
    return linear @ [.2126, .7152, .0722]


def ratios(a, b):
    return (np.maximum(a, b) + .05) / (np.minimum(a, b) + .05)


def local_floor(floor, center, scale=PHONE):
    w = round(1920 * scale / DESKTOP)
    field = floor.resize((w, round(1080 * scale / DESKTOP)), Image.Resampling.LANCZOS)
    x, y = (round(z * w / 836) for z in center)
    return field.crop((x-PXS[0]//2, y-PXS[1]//2, x+PXS[0]//2, y+PXS[1]//2))


def compose(bg, sprite, anchor):
    out = bg.convert('RGBA')
    x = anchor[0] - sprite.width // 2
    y = anchor[1] - sprite.height
    out.alpha_composite(sprite, (x, y))
    return out, (x, y, x+sprite.width, y+sprite.height)


def sapper(im, bg):
    # Center at the same LA7 spot as the original stress test.
    final, rect = compose(bg, im, (128, 96 + im.height // 2))
    floor = np.asarray(bg.crop(rect).convert('RGB'))
    paint = np.asarray(final.crop(rect).convert('RGB'))
    opacity = np.asarray(im)[..., 3] >= 192
    floor_y, paint_y = luminance(floor), luminance(paint)
    r = ratios(floor_y, paint_y)
    weak = (r <= 1.25) & (deltaE_ciede2000(rgb2lab(floor), rgb2lab(paint)) <= 12)
    bright = opacity & (paint_y > .30)
    # Read the stout part of the basket, not area won by two long hairlines.
    lo, hi = round(.68 * im.height), round(.90 * im.height)
    lower = (opacity & (paint_y < floor_y) & (r >= 2))[lo:hi, :]
    support = float(np.median(lower.sum(axis=1)))
    return final, (support, int(bright.sum()), int((weak & bright).sum()))


def piper(im, bg, crowd):
    # Two packed ranks. The target is placed by ground/foot anchor, then front
    # bodies are composited so the metric cannot count occluded highlights.
    under = bg
    for sprite, anchor in crowd[:4]:
        under, _ = compose(under, sprite, anchor)
    scene, rect = compose(under, im, (128, 141))
    without = under.copy()
    forefront = Image.new('RGBA', PXS)
    for sprite, anchor in crowd[4:]:
        scene, _ = compose(scene, sprite, anchor)
        without, _ = compose(without, sprite, anchor)
        forefront, _ = compose(forefront, sprite, anchor)
    a, b = luminance(scene.crop(rect)), luminance(without.crop(rect))
    visible = ((np.asarray(im)[..., 3] >= 192)
               & (np.asarray(forefront.crop(rect))[..., 3] < 64))
    # Upper-left third-by-half = the projecting shoulder instrument on this
    # right-facing art. Count high-contrast highlight clusters, not all trim.
    region = (visible & (a > b) & (ratios(a, b) >= 3.0))[:round(im.height/3), :im.width//2]
    n, _, stats, _ = cv2.connectedComponentsWithStats(region.astype(np.uint8), connectivity=8)
    areas = sorted(stats[1:n, cv2.CC_STAT_AREA], reverse=True)
    return scene, (int(region.sum()), [int(v) for v in areas[:5]])


def overlap(a, b):
    masks = []
    for im in (a, b):
        alpha = size(im, 120).getchannel('A')
        frame = Image.new('L', (230, 230))
        frame.paste(alpha, tuple(round(115 - d/2) for d in alpha.size))
        masks.append(np.asarray(frame) >= 128)
    return (masks[0] & masks[1]).sum() / (masks[0] | masks[1]).sum()


def danger(im, rule):
    body, _, _, keep, _, distance = rule.measure(np.asarray(im), ())
    mask = keep & (distance < rule.DE_WINDOW)
    n, _, stats, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), connectivity=8)
    largest = stats[1 + np.argmax(stats[1:n, -1])] if n > 1 else (0, 0, 0, 0, 0)
    return mask, body, tuple(int(v) for v in largest)


def clean_redcap(im, rule):
    rgba = np.array(im)
    # Use the shared remedy for the counted pixels. Keep even legitimate
    # paint just outside the plan window unchanged for this asset.
    mask, _, _ = danger(im, rule)
    if not mask.any():
        return im, mask
    remapped = rule.recolour(rgba.astype(float), ())
    rgba[mask, :3] = remapped[mask, :3]
    return Image.fromarray(rgba), mask


def grid(images, target, cols=3):
    w, h = images[0][1].size
    out = Image.new('RGB', (w * cols, (h+24) * ((len(images)+cols-1)//cols)), '#182027')
    draw = ImageDraw.Draw(out)
    for i, (label, im) in enumerate(images):
        x, y = (i%cols)*w, (i//cols)*(h+24)
        out.paste(im.convert('RGB'), (x, y+24))
        draw.text((x+6, y+5), label, fill='#f3eddf')
    out.save(target, quality=95, subsampling=0)


def elite_plate(floor, im, pxl, rim=True):
    bg = local_floor(floor, MOSS, pxl)
    im = size(im, round((1.35 if rim else .78) * pxl))
    # Illustrative rim only: shallow ground ellipse behind feet, never around
    # anatomy. Game radius stays 0.43 L per BALANCE-feel, not this decal.
    if rim:
        draw = ImageDraw.Draw(bg)
        rw = round(.86 * pxl)
        rh = round(.20 * pxl)
        box = (128-rw//2, 150-rh//2, 128+rw//2, 150+rh//2)
        draw.ellipse(box, outline='#241c16', width=4 if pxl == PHONE else 3)
        draw.ellipse((box[0]+1, box[1]+1, box[2]-1, box[3]-1), outline='#e4bb52', width=2)
    return compose(bg, im, (128, 150))[0]


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--source', required=True, type=Path)
    p.add_argument('--out', required=True, type=Path)
    p.add_argument('--candidate', action='append', nargs=2, default=[], metavar=('TILE', 'IMAGE'))
    p.add_argument('--danger-check', type=Path, default=Path(__file__).with_name('danger_check.py'),
                   help='shared GAME-PLAN-settings.md checker, next to this script after merge')
    args = p.parse_args()
    spec = spec_from_file_location('danger_check', args.danger_check)
    rule = module_from_spec(spec)
    spec.loader.exec_module(rule)
    args.out.mkdir(parents=True, exist_ok=True)
    overrides = dict(args.candidate)
    assets = {k: tight(Image.open(overrides[k]) if k in overrides else clean(args.source, 5, APPROVED.get(k, k)))
              for k in LENGTH}
    floor = clean(args.source, 4, 'LA7').convert('RGB')
    phone = {k: size(im, round(LENGTH[k] * PHONE)) for k, im in assets.items()}
    stress = []
    for code in ('PR7-2', 'EN30-5', 'EN88-5'):
        plate, scores = sapper(phone[code], local_floor(floor, AMBER))
        support, bright, weak = scores
        print(code, 'basket support px, bright px, weak bright px:', scores,
              'basket pass' if support >= 23 else 'basket below 23 px')
        stress.append((code + ' on amber props', plate))
    crowd = [(phone[k], (x, y)) for k, x, y in (
        ('EN31-1', 128, 99), ('EN30-3', 66, 106), ('EN31-2', 184, 105),
        ('EN30-2', 215, 124), ('EN31-1', 82, 159), ('EN30-3', 177, 167),
    )]
    for code in ('EN31-1', 'EN31-3', 'EN89-3'):
        plate, scores = piper(phone[code], local_floor(floor, MOSS), crowd)
        print(code, 'upper-rear 3:1 bright pixels, biggest groups:', scores,
              'crest pass' if sum(a >= 9 for a in scores[1]) >= 2 else 'crest below two 9-px groups')
        stress.append((code + ' in a tight crowd', plate))
    grid(stress, args.out / 'glade-baseline-colour.jpg')
    grid([(label, ImageOps.grayscale(im)) for label, im in stress], args.out / 'glade-baseline-grey.jpg')
    for a, b, limit in (('EN31-1', 'EN31-3', .53), ('EN32-3', 'EN33-1', .58),
                        ('EN32-5', 'EN33-1', None), ('EN35-1', 'EN35-2', .65),
                        ('EN35-1', 'EN35-3', .65), ('EN35-2', 'EN35-3', .65)):
        score = overlap(assets[a], assets[b])
        print(a, b, 'normalized dark-mask IoU', round(score, 4),
              '(diagnostic)' if limit is None else f'({"PASS" if score <= limit else "FAIL"}; max {limit})')

    old = assets['EN32-3']
    repaired, changed = clean_redcap(old, rule)
    print('EN32-3, cut-out size', old.size)
    for label, im in (('original', old), ('repaired', repaired)):
        near, body, component = danger(im, rule)
        p_near, p_body, _ = danger(size(im, round(LENGTH['EN32-3'] * PHONE)), rule)
        print(label, 'plan measure source', f'{near.sum()}/{body} ({100 * near.sum() / body:.6f}%)',
              'largest component x/y/w/h/area', component, 'phone', f'{p_near.sum()}/{p_body}')
    pre, post = np.asarray(old), np.asarray(repaired)
    assert np.array_equal(pre[..., 3], post[..., 3])
    assert np.array_equal(pre[~changed], post[~changed])
    assert not danger(repaired, rule)[0].any()
    assert not danger(size(repaired, round(LENGTH['EN32-3'] * PHONE)), rule)[0].any()
    repaired.save(args.out / 'EN32-3-palette-proof.webp', lossless=True)
    if changed.any():
        _, _, (x, y, w, h, _) = danger(old, rule)
        center_x, center_y = x+w//2, y+h//2
        rect = (center_x-96, center_y-72, center_x+96, center_y+72)
        marked = np.array(old)
        marked[changed, :3] = [0, 255, 255]
        crops = [('Original', old.crop(rect)), ('Changed pixels in cyan', Image.fromarray(marked).crop(rect)),
                 ('Shared palette remedy', repaired.crop(rect))]
        grid([(label, im.resize((384, 288))) for label, im in crops], args.out / 'EN32-3-palette-check.jpg')

    panels = []
    for code in ('EN32-1', 'EN32-2'):
        for label, pxl, rim in (('old desktop', DESKTOP, False),
                                ('fixed desktop', DESKTOP, True), ('fixed phone', PHONE, True)):
            panels.append((f'{code} {label}', elite_plate(floor, assets[code], pxl, rim)))
        print(code, 'alpha-tight longest edge desktop/phone:',
              max(size(assets[code], round(1.35 * DESKTOP)).size), max(phone[code].size))
    grid(panels, args.out / 'EN32-elite-plate-proof.jpg')


if __name__ == '__main__':
    main()
