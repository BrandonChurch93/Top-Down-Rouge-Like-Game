#!/usr/bin/env python3
"""The app's icon by LR159 (game-plan/LEAD-RULINGS.md l.216; game-plan/SCREENS-menus.md l.428 owns the list).

    python3 assets-src/ui-kit/icon/make.py            writes the master, the exports and icon.json
    python3 assets-src/ui-kit/icon/make.py --check    makes them again in memory and names what differs

THE MASTER (icon/master.png, 1254 x 1254, RGB, sRGB): the ruling asks "one edit of UI9-4's clean 1254x1254
original" that "paints out the four flat mid-grey (#797773) rounded-corner wedges and the 1 to 2 px grey outer
rim ... keeping the interior inside radius 490 px unchanged". The edit is one generated take
(original/takes/app_icon_t1.png; its model and its words stand in RECIPE.md). A generated edit paints the whole
picture anew, so the take is NOT the master: the master is the ORIGINAL, pixel for pixel, everywhere but where
the original is the grey of the mask, and there it is the take. The grey is found on the original, not typed
as a shape: every pixel within NEAR of the ruling's grey that hangs together with the picture's edge, and the
RIM px round the edge; that is grown by GROW px (the mask's soft edge, grey mixed with paint) and the take is
laid there whole; over the next SEAM px the take fades into the original. Nothing inside the ruling's radius
is touched: the script stops if the seam would reach it.

THE EXPORTS (the ruling's list), each cut from the master by Lanczos:
  store/  (beside the sources; the built site names none of them)
    app-icon-1024.png             Apple: 1024 x 1024, RGB, no alpha, sRGB
    play-icon-512.png             Google Play: 512 x 512, 32 bits a pixel (RGBA, every alpha whole), sRGB
    adaptive-foreground-432.png   Android adaptive: the master at 83.3 percent in the middle of 432 x 432, nothing round it
    adaptive-background-432.png   Android adaptive: 432 x 432 of #05080D
    adaptive-monochrome-432.png   Android adaptive: the helm with its plume in one colour, the eye slit a hole, laid as the foreground is
  web/    (shipped by the kit under assets/ui/icon/)
    icon-maskable-512.png, icon-maskable-192.png, icon-any-512.png, icon-any-192.png
    apple-touch-icon.png (180), favicon-32.png, favicon-16.png, favicon.ico (16, 32, 48)
The maskable and the any pictures are the same full square (the ruling's measure: the helmet, visor, chin, eye
slit and plume clasp lie whole inside the 40 percent circle of the square as it is), kept as two files so
that a manifest never names one entry for both purposes.

THE MONOCHROME LAYER ("a single-colour helmet silhouette monochrome layer"): the helm with its plume, cut alone
(see `helmet`). NOTHING OF IT IS GENERATED. Its outline against the dark field is found on the master by colour:
what is not the field. Where colour cannot tell the helm from what it touches, a mask cut BY HAND from the
original says it, four shapes typed here in px of the original: CUT, the line under the helm (the plume's foot,
the helm's back edge, the bevor, the chin) below which the cloak, the pauldron and the shoulder plate are left
out; BACK and BEVOR, the helm's two parts that lie in shadow and read as the field; SLIT, the eye slit, cut out
as a hole. The layer before this (KIT 16) took the metal by colour alone, closed its bays and filled its holes:
the manager read it as a blob and no helmet (the lead's mail of Dec 4, 2026, 1:58 AM MT). The script stops if
the slit is not one hole inside the ink.

Needs Pillow, numpy, scipy. Reads no clock and no random number. NEAR, RIM, GROW, SEAM, INK and the helmet's
finding and hand-cut shapes are this script's own; the other numbers are the ruling's and say so.
"""
import hashlib, io, json, os, sys
import numpy as np
from PIL import Image, PngImagePlugin
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
RULING = 'game-plan/LEAD-RULINGS.md l.216 (LR159); the list: game-plan/SCREENS-menus.md l.428'
ORIGINAL = 'original/picked/Rouge lite Game - Round 3 UI9-4 - Clean - 1254x1254.png'
TAKE = 'original/takes/app_icon_t1.png'
MODEL = 'gpt_image_2_6_sunburst'
# the ruling's own numbers
SIDE = 1254                 # "UI9-4's clean 1254x1254 original"
KEEP = 490                  # "keeping the interior inside radius 490 px unchanged"
GREY = '#797773'            # "the four flat mid-grey (#797773) rounded-corner wedges"
CORNER = 320                # "the four 320 by 320 corners" (SCREENS-menus.md l.435)
LAYER, SHARE, GROUND = 432, 0.833, '#05080D'   # "432x432 ... foreground scaled to 83.3 percent over #05080D background"
ICO = (16, 32, 48)          # "favicon.ico (16x16, 32x32, 48x48)" (SCREENS-menus.md l.441)
# this script's own
NEAR, RIM, GROW, SEAM = 10, 3, 4, 8
# the helm's finding: a pixel is the field where nothing of it is over DARK or where it is bluish and under HAZE;
# what is not the field, with BACK and BEVOR, above CUT, is joined over JOIN px and cleaned of threads under
# CLEAN px; pieces under PIECE px are dropped, the holes filled, SLIT cut out, the edge smoothed over SOFT px
DARK, HAZE, JOIN, CLEAN, PIECE, SOFT = 70, 150, 8, 3, 400, 2
# THE MASK CUT BY HAND FROM THE ORIGINAL, in px of the original (x, y from its upper left corner; the helm's
# pixels of the master are the original's own, they lie inside the ruling's radius or far from the grey).
# CUT: left to right, the line under the plume's foot, down the helm's back edge, along the bevor's lower edge
# to the notch between bevor and visor, and under the chin's tip; all above it is looked at, nothing below it.
CUT = [(0, 700), (270, 674), (300, 667), (381, 668), (432, 676), (457, 683), (483, 694), (508, 708), (534, 728), (556, 753), (577, 784), (586, 812), (592, 829),
       (646, 845), (696, 864), (734, 884), (752, 905), (764, 926), (768, 893), (800, 893), (830, 905), (862, 930), (1254, 930)]
# SLIT: the eye slit of the visor, a hole in the silhouette.
SLIT = [(701, 568), (755, 574), (805, 581), (855, 593), (905, 605), (955, 620), (990, 634), (1002, 646), (996, 656), (975, 672), (960, 678), (930, 670), (900, 662),
        (880, 658), (855, 650), (800, 640), (755, 625), (730, 615), (712, 607), (701, 598)]
# BACK: the back of the helm's skull and its tail, in shadow under the plume.
BACK = [(487, 407), (457, 430), (430, 453), (412, 477), (400, 500), (387, 533), (373, 567), (371, 582), (390, 584), (387, 620), (380, 653), (378, 664), (381, 668),
        (432, 676), (457, 683), (483, 694), (508, 708), (534, 728), (556, 753), (577, 784), (600, 700), (640, 420), (640, 362), (540, 385)]
# BEVOR: the plate under the visor, in the visor's shadow.
BEVOR = [(589, 790), (589, 821), (646, 838), (696, 857), (734, 876), (757, 897), (762, 919), (759, 884), (750, 830), (700, 795), (650, 763), (600, 731), (585, 760)]
INK = (255, 255, 255)
PART = {'name': 'app.icon', 'file': 'icon/icon-any-512.png'}

MONO = {}
USE = ('A WORKING PICTURE, NOT APPROVED, shown to Brandon as that. Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. '
       'Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing. '
       'The icon is outside the look sample of Decision 132 (Partner\'s ruling, by the lead\'s mail of Dec 4, 2026, 2:03 AM MT).')

rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
sha = lambda b: hashlib.sha256(b).hexdigest()


def png(img):
    """The PNG's bytes, with the sRGB chunk (rendering intent 0) before the picture's data."""
    info = PngImagePlugin.PngInfo()
    info.add(b'sRGB', b'\x00')
    out = io.BytesIO()
    img.save(out, 'PNG', pnginfo=info, optimize=True)
    return out.getvalue()


def master():
    """The master's pixels, and how many are the original's, mixed at the seam, and the take's."""
    original = Image.open(os.path.join(SRC, ORIGINAL))
    take = Image.open(os.path.join(SRC, TAKE))
    if original.size != (SIDE, SIDE) or original.mode != 'RGB':
        raise SystemExit(f'{ORIGINAL}: not the {SIDE} px RGB square of the ruling')
    if take.size != (SIDE, SIDE):
        raise SystemExit(f'{TAKE}: {take.size[0]} x {take.size[1]}, not the original\'s size; it is not stretched here')
    o = np.asarray(original).astype(np.float64)
    t = np.asarray(take.convert('RGB')).astype(np.float64)
    near = np.abs(o - np.array(rgb(GREY))).max(axis=2) <= NEAR
    lab, _ = ndimage.label(near)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    grey = np.isin(lab, edge[edge > 0])
    grey[:RIM] = grey[-RIM:] = True
    grey[:, :RIM] = grey[:, -RIM:] = True
    far = ndimage.distance_transform_edt(~grey)          # px from the grey
    share = np.clip(1 - (far - GROW) / SEAM, 0, 1)        # 1: the take; 0: the original
    yy, xx = np.mgrid[0:SIDE, 0:SIDE]
    inside = np.hypot(xx + 0.5 - SIDE / 2, yy + 0.5 - SIDE / 2) <= KEEP
    if share[inside].max() > 0:
        raise SystemExit(f'the seam reaches inside the ruling\'s radius of {KEEP} px')
    made = np.rint(o * (1 - share[..., None]) + t * share[..., None]).astype(np.uint8)
    made[share == 0] = np.asarray(original)[share == 0]
    counts = {'from_original_px': int((share == 0).sum()), 'mixed_px': int(((share > 0) & (share < 1)).sum()), 'from_take_px': int((share == 1).sum()), 'grey_px': int(grey.sum())}
    return Image.fromarray(made, 'RGB'), counts


def shape(points):
    """A hand-cut shape of the original as a mask of the square."""
    from PIL import ImageDraw
    m = Image.new('L', (SIDE, SIDE), 0)
    ImageDraw.Draw(m).polygon(points, fill=255)
    return np.asarray(m) > 0


def helmet(img):
    """The silhouette of the helm with its plume on the master: True where it stands; the eye slit is a hole."""
    c = np.asarray(img).astype(np.float64)
    r, b, top = c[..., 0], c[..., 2], c.max(axis=2)
    field = (top < DARK) | ((b >= r) & (top < HAZE))
    above = shape(CUT + [(SIDE, 0), (0, 0)])
    figure = (~field | shape(BACK) | shape(BEVOR)) & above
    figure = ndimage.binary_closing(np.pad(figure, 2 * JOIN), iterations=JOIN)[2 * JOIN:-2 * JOIN, 2 * JOIN:-2 * JOIN]
    figure = ndimage.binary_opening(figure, iterations=CLEAN)
    lab, n = ndimage.label(figure)
    sizes = np.bincount(lab.ravel())
    whole = ndimage.binary_fill_holes(np.isin(lab, [i for i in range(1, n + 1) if sizes[i] >= PIECE]))
    slit = shape(SLIT)
    if not whole[ndimage.binary_dilation(slit, iterations=SOFT * 2)].all():
        raise SystemExit('the eye slit does not lie inside the helm: the helm is not found')
    soft = lambda m: ndimage.gaussian_filter(m.astype(np.float64), SOFT) >= 0.5
    return soft(whole) & ~soft(slit)


def holes(ink):
    """The pixels with no ink that the border does not reach, and how many pieces they are."""
    lab, n = ndimage.label(~ink)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    inner = [i for i in range(1, n + 1) if i not in edge]
    return int(np.isin(lab, inner).sum()), len(inner)


def exports(img):
    """The files of the ruling's list: [(path under icon/, bytes, size, what it is for, where the kit ships it)]."""
    cut = lambda side: img.resize((side, side), Image.LANCZOS)
    box = round(LAYER * SHARE)
    lead = (LAYER - box) // 2
    fore = Image.new('RGBA', (LAYER, LAYER), (0, 0, 0, 0))
    fore.paste(cut(box).convert('RGBA'), (lead, lead))
    shape = Image.fromarray((helmet(img) * 255).astype(np.uint8), 'L').resize((box, box), Image.LANCZOS).point(lambda a: 255 if a >= 128 else 0)
    mono = Image.new('RGBA', (LAYER, LAYER), INK + (0,))
    mono.paste(Image.merge('RGBA', [Image.new('L', (box, box), c) for c in INK] + [shape]), (lead, lead))
    inked = np.asarray(mono)[..., 3] > 0
    slit_px, slits = holes(inked)
    if slits != 1:
        raise SystemExit(f'the monochrome layer holds {slits} holes, not the eye slit alone')
    MONO.update({'ink_px': int(inked.sum()), 'slit_px': slit_px})
    ico = io.BytesIO()
    cut(max(ICO)).save(ico, 'ICO', sizes=[(s, s) for s in ICO])
    web = lambda name: f'icon/{name}'
    return [
        ('store/app-icon-1024.png', png(cut(1024)), 1024, 'Apple (iOS, iPadOS, macOS, visionOS): the full square, no mask, no alpha', None),
        ('store/play-icon-512.png', png(cut(512).convert('RGBA')), 512, 'Google Play Store listing: 32 bits a pixel, every alpha whole, at or under 1024 KB', None),
        ('store/adaptive-foreground-432.png', png(fore), LAYER, f'Android adaptive icon, foreground: the master at {SHARE * 100:.1f} percent ({box} px) in the middle', None),
        ('store/adaptive-background-432.png', png(Image.new('RGB', (LAYER, LAYER), rgb(GROUND))), LAYER, f'Android adaptive icon, background: {GROUND}', None),
        ('store/adaptive-monochrome-432.png', png(mono), LAYER, 'Android adaptive icon, monochrome: the silhouette of the helm with its plume in one colour, the eye slit a hole, laid as the foreground is', None),
        ('web/icon-maskable-512.png', png(cut(512)), 512, 'web app manifest, purpose maskable', web('icon-maskable-512.png')),
        ('web/icon-maskable-192.png', png(cut(192)), 192, 'web app manifest, purpose maskable', web('icon-maskable-192.png')),
        ('web/icon-any-512.png', png(cut(512)), 512, 'web app manifest, purpose any', web('icon-any-512.png')),
        ('web/icon-any-192.png', png(cut(192)), 192, 'web app manifest, purpose any', web('icon-any-192.png')),
        ('web/apple-touch-icon.png', png(cut(180)), 180, 'Safari\'s home screen (apple-touch-icon)', web('apple-touch-icon.png')),
        ('web/favicon-32.png', png(cut(32)), 32, 'the browser\'s tab', web('favicon-32.png')),
        ('web/favicon-16.png', png(cut(16)), 16, 'the browser\'s tab', web('favicon-16.png')),
        ('web/favicon.ico', ico.getvalue(), max(ICO), f'the browser\'s tab: {", ".join(str(s) for s in ICO)} px', web('favicon.ico')),
    ]


def main():
    img, counts = master()
    files = {'master.png': png(img)}
    rows = []
    for path, data, side, what, ships in exports(img):
        files[path] = data
        rows.append({'file': f'icon/{path}', 'size': [side, side], 'bytes': len(data), 'sha256': sha(data), 'for': what, **({'ships': ships} if ships else {})})
    record = {
        'note': 'Written by `python3 assets-src/ui-kit/icon/make.py`; never by hand. The app\'s icon: the master (the original everywhere but its grey mask, the take there) and the exports of the ruling\'s list, each by its bytes and sha256. `ships` is the file\'s place under assets/ui/ in the built site; a file without it stays beside the sources (the stores\' files).',
        'ruling': RULING,
        'status': 'not approved',
        'use': USE,
        'keep_radius_px': KEEP, 'grey': GREY, 'corner_px': CORNER,
        'original': {'file': ORIGINAL, 'sha256': sha(open(os.path.join(SRC, ORIGINAL), 'rb').read()), 'size': [SIDE, SIDE]},
        'take': {'file': TAKE, 'sha256': sha(open(os.path.join(SRC, TAKE), 'rb').read()), 'model': MODEL},
        'master': {'file': 'icon/master.png', 'size': [SIDE, SIDE], 'bytes': len(files['master.png']), 'sha256': sha(files['master.png']), **counts,
                   'seam': {'near': NEAR, 'rim_px': RIM, 'grow_px': GROW, 'seam_px': SEAM}},
        'adaptive': {'layer_px': LAYER, 'foreground_share': SHARE, 'foreground_px': round(LAYER * SHARE), 'background': GROUND},
        'monochrome': {**MONO, 'generated': False,
                       'made': 'by code and a mask cut by hand from the original (CUT, SLIT, BACK, BEVOR of make.py, in px of the original): the helm with its plume, the eye slit a hole; nothing of it is generated',
                       'finding': {'dark': DARK, 'haze': HAZE, 'join_px': JOIN, 'clean_px': CLEAN, 'piece_px': PIECE, 'soft_px': SOFT}},
        'part': PART,
        'exports': rows,
    }
    files['icon.json'] = (json.dumps(record, indent=2) + '\n').encode()
    if '--check' in sys.argv:
        faults = []
        for path, data in files.items():
            at = os.path.join(HERE, path)
            if not os.path.exists(at):
                faults.append(f'{path}: not there')
            elif open(at, 'rb').read() != data:
                faults.append(f'{path}: not what the sources give now')
        for f in faults:
            print(f'icon: FAULT  {f}')
        print(f'icon: {len(files)} files checked, {len(faults)} faults')
        sys.exit(1 if faults else 0)
    for path, data in files.items():
        os.makedirs(os.path.dirname(os.path.join(HERE, path)), exist_ok=True)
        open(os.path.join(HERE, path), 'wb').write(data)
    print(f'icon: the master {SIDE} x {SIDE}, {len(files["master.png"])} bytes; of its pixels {counts["from_original_px"]} the original\'s, {counts["mixed_px"]} mixed at the seam, {counts["from_take_px"]} the take\'s (the grey found: {counts["grey_px"]})')
    for r in rows:
        print(f'icon: {r["file"]}: {r["size"][0]} x {r["size"][1]}, {r["bytes"]} bytes, sha256 {r["sha256"][:12]}')


main()
