#!/usr/bin/env python3
"""THE TOUGHER FORM BESIDE THE PLAIN FORM at the game's size, on the palest and on the darkest place of land 1's
floor (the lead's ruling of Dec 5, 2026, 4:20 AM MT, the mapper's row O1431: `its sheet shows it beside the plain
form on the palest and the darkest floor`).

  python3 assets-src/<the regular's part>-tougher/tougher-sheet.py      from the repo's root, after make.py and
      after the floor's still (sheet.json, `floor`: the game's own page, `npm run view`, on a step of my ride
      where the knight stands alone on the open floor; scratch under out/, not committed)

THE FLOOR IS DRAWN BY THE GAME; the figures are LAID BY THIS SCRIPT, each key at its part's own size (part.json:
size.L over size.px, times the still's pixels a L), its ground point (part.json, anchor) on the row's ground
line. No take is made here. THE TWO PLACES are found by the measure and never chosen by eye: every place of the
patch's size on the still under the bar's foot and clear of the knight, its mean CIE lightness (the plan's own
tool's measure); the palest and the darkest of them. ONE KEY OF EACH CLIP (sheet.json, `keys`), the plain form
left and the tougher right of it, a pair a slot. WHAT STOPS IT: a pair whose two laid figures do not differ; a
figure read back from the DRAWN patch (the patch less the floor) that is not as tall as its factor says within
1.5 px; a figure that leaves its slot; a sheet over 3,000,000 B.
"""
import glob, importlib.util, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
NAME = os.path.basename(HERE)
REG = os.path.join(ROOT, 'assets-src', NAME[:-len('-tougher')])
WINDOW = 'wide'
TOOL = 'research/round6/tools/tougher_check.py'
SLOT_L = 1.06          # a figure's slot
ROW_UP_L, ROW_DOWN_L = 1.3, 0.3     # floor over and under a row's ground line
PER_ROW = 4            # pairs a row
BIG = 3                # the close look: 300 percent, nearest pixel
KNIGHT_L = (1.3, 2.0, 0.6)   # the knight's own place, left out of the search: half its width, over and under his ground point
STEP = 4               # the search's step in px


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


def main():
    LS = load(os.path.join(REG, 'look-sheet.py'), 'look_sheet')
    f = tempfile.NamedTemporaryFile('wb', suffix='.py', delete=False)
    f.write(subprocess.run(['git', '-C', ROOT, 'show', 'HEAD:' + TOOL], check=True, capture_output=True).stdout); f.close()
    tool = load(f.name, 'tougher_check')
    words = json.load(open(os.path.join(HERE, 'sheet.json')))
    gates = json.load(open(os.path.join(HERE, 'gates.json')))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    reg = json.load(open(os.path.join(REG, 'part.json')))
    if part['size']['px'] != reg['size']['px'] or part['size']['L'] != reg['size']['L'] or part['anchor'] != reg['anchor']:
        stop('the tougher part\'s size or ground point is not the regular\'s')
    names = words['keys']
    fl = words['floor']        # the floor's still and its facts: scratch of the game's own page, named in sheet.json
    facts = json.load(open(os.path.join(ROOT, fl['facts'])))
    g = glob.glob(os.path.join(ROOT, fl['still'], '*.png'))
    if len(g) != 1: stop(f'{len(g)} stills of the floor')
    still = Image.open(g[0]).convert('RGB')
    v, r = facts['floor']['view'], facts['floor']['rider']
    per = still.width / v['w']
    kx, ky = (r['x'] - (v['x'] - v['w'] / 2)) * per, (r['y'] - (v['y'] - v['h'] / 2)) * per
    rows = -(-len(names) // PER_ROW)
    pw, ph = round(PER_ROW * 2 * SLOT_L * per), round(rows * (ROW_UP_L + ROW_DOWN_L) * per)
    # ---- the two places, by the measure
    lum = tool.srgb_to_cie_L(np.asarray(still))
    ii = np.pad(lum.astype(np.float64).cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    top = int(np.ceil(facts['view']['hudTray'] * per))
    best = {}
    for y in range(top, still.height - ph + 1, STEP):
        for x in range(0, still.width - pw + 1, STEP):
            if x < kx + KNIGHT_L[0] * per and x + pw > kx - KNIGHT_L[0] * per and y < ky + KNIGHT_L[2] * per and y + ph > ky - KNIGHT_L[1] * per:
                continue
            mean = (ii[y + ph, x + pw] - ii[y, x + pw] - ii[y + ph, x] + ii[y, x]) / (pw * ph)
            for which, better in (('palest', lambda a, b: a > b), ('darkest', lambda a, b: a < b)):
                if which not in best or better(mean, best[which][0]):
                    best[which] = (float(mean), x, y)
    f_key = per * part['size']['L'] / part['size']['px']
    ax, ay = part['anchor']
    rec = dict(window=WINDOW, pxPerL=round(per, 3), still=os.path.basename(g[0]), step=facts['floor']['step'], seed=facts['seed'], level=facts['level'],
               patchPx=[pw, ph], factor=round(f_key, 5), floorMeanL=round(float(lum[top:].mean()), 1), places={}, keys=names)
    patches = []
    for which in ('palest', 'darkest'):
        mean, x0, y0 = best[which]
        floor = still.crop((x0, y0, x0 + pw, y0 + ph))
        patch = floor.copy(); prec = dict(at=[x0, y0], meanL=round(mean, 1), figures=[])
        for i, name in enumerate(names):
            row, col = divmod(i, PER_ROW)
            gy = round((row * (ROW_UP_L + ROW_DOWN_L) + ROW_UP_L) * per)
            laid = []
            for k, folder in enumerate((REG, HERE)):
                im = Image.open(os.path.join(folder, 'keys', name + '.png')).convert('RGBA')
                a = np.asarray(im)[..., 3] > 24
                ys, xs = np.where(a)
                box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
                small = LS.scaled(im.crop(box), f_key)
                cx = (col * 2 + k + 0.5) * SLOT_L * per
                px, py = round(cx + (box[0] - ax) * f_key), round(gy + (box[3] - ay) * f_key) - small.height
                if px < round((col * 2 + k) * SLOT_L * per) or px + small.width > round((col * 2 + k + 1) * SLOT_L * per) or py < 0 or py + small.height > ph:
                    stop(f'{name} of {os.path.basename(folder)} leaves its slot on the {which} place')
                before = patch.copy(); patch.paste(small, (px, py), small)
                d = np.abs(np.asarray(patch).astype(int) - np.asarray(before).astype(int)).sum(-1) > 24
                dy = np.where(d.any(1))[0]
                tall = int(dy[-1] - dy[0] + 1)
                if abs(tall - (box[3] - box[1]) * f_key) > 1.5: stop(f'{name} of {os.path.basename(folder)} is drawn {tall} px tall on the {which} place, the factor says {(box[3] - box[1]) * f_key:.1f}')
                cell = np.asarray(patch.crop((round((col * 2 + k) * SLOT_L * per), gy - round(ROW_UP_L * per), round((col * 2 + k + 1) * SLOT_L * per), gy + round(ROW_DOWN_L * per)))).astype(int)
                flo = np.asarray(floor.crop((round((col * 2 + k) * SLOT_L * per), gy - round(ROW_UP_L * per), round((col * 2 + k + 1) * SLOT_L * per), gy + round(ROW_DOWN_L * per)))).astype(int)
                laid.append((cell - flo, tall))
            n = min(laid[0][0].shape[1], laid[1][0].shape[1])
            differ = int((np.abs(laid[0][0][:, :n] - laid[1][0][:, :n]).sum(-1) > 24).sum())
            if differ == 0: stop(f'{name}: the plain and the tougher figure do not differ on the {which} place')
            prec['figures'].append(dict(key=name, plainPx=laid[0][1], tougherPx=laid[1][1], pxThatDiffer=differ))
        rec['places'][which] = prec
        patches.append((which, patch, prec))
    # ---- the sheet
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    M = 24
    W = pw * BIG + 2 * M
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    ks = gates['keys']
    pair = [ks[n]['pairGreyPct'] for n in ks]; sep = [ks[n]['floorSepPct'] for n in ks]; tall = [ks[n]['taller'] for n in ks]
    auto = [f"MEASURED by make.py on all {len(ks)} keys at their cut size (gates.json): the plan's first gate (the tool's pair_grey, at least {gates['lines']['pairGreyPct']} percent against the regular's key of the same name) {min(pair):.1f} to {max(pair):.1f}; "
            f"its second (floor_sep, at least {gates['lines']['floorSepPct']} percent against the approved floor picture of land 1) {min(sep):.1f} to {max(sep):.1f}; a key's paint against the regular's key {100 * min(tall):+.1f} to {100 * max(tall):+.1f} percent tall (my line: within {100 * gates['lines']['heightWithin']:.0f} percent). {sum(1 for n in ks if not ks[n]['passes'])} keys fail.",
            f"HOW IT IS LAID: the floor is the game's own page ({WINDOW} window, {per:g} px a L, level {facts['level']}, seed {facts['seed']}, step {facts['floor']['step']} of my ride), no figure of it drawn by the game here. The two places are the palest and the darkest place of this patch's size on that still under the bar and clear of the knight, by mean CIE lightness: {rec['places']['palest']['meanL']} and {rec['places']['darkest']['meanL']} (the still's floor: {rec['floorMeanL']}). "
            f"Each key at the part's own size, {part['size']['L']} L for {part['size']['px']} px (the regular's, unchanged), its ground point on the row's line. In each pair THE PLAIN FORM IS LEFT, THE TOUGHER RIGHT. Every figure read back from the drawn patch as tall as its factor says within 1.5 px; every pair differs (tougher-sheet.json)."]
    head = [(f_t, words['title']), (f_b, LS.STATUS), (f_b, words['says'])] + [(f_s, t) for t in auto] + [(f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
    lines = [(f, l) for f, t in head for l in LS.wrap(probe, t, f, W - 2 * M)]
    hh = sum(f.size + 7 for f, _ in lines) + M
    block = lambda: 34 + ph * BIG + 30 + ph + 16
    sheet = Image.new('RGB', (W, hh + 2 * block() + M), (24, 24, 26))
    d = ImageDraw.Draw(sheet); y = M // 2
    for f, l in lines:
        d.text((M, y), l, font=f, fill=(236, 232, 220)); y += f.size + 7
    for which, patch, prec in patches:
        d.text((M, y + 4), f'THE {which.upper()} PLACE (mean CIE lightness {prec["meanL"]}), 300 percent, nearest pixel. Pairs, plain left and tougher right: ' + ', '.join(names), font=f_h, fill=(236, 232, 220)); y += 34
        sheet.paste(patch.resize((pw * BIG, ph * BIG), Image.NEAREST), (M, y)); y += ph * BIG
        d.text((M, y + 6), f'The same patch at 100 percent, the game\'s size in the {WINDOW} window:', font=f_s, fill=(236, 232, 220)); y += 30
        sheet.paste(patch, (M, y)); y += ph + 16
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    out = os.path.join(HERE, 'proof', f'Dusk Knight - {words["file"]} - {sheet.width}x{sheet.height}.jpg')
    for old in glob.glob(os.path.join(HERE, 'proof', f'Dusk Knight - {words["file"]} - *.jpg')): _removes_nothing(old)
    sheet.save(out, quality=LS.QUALITY)
    size = os.path.getsize(out)
    if size > LS.MOST: stop(f'the sheet is {size} B')
    rec['file'] = os.path.basename(out); rec['bytes'] = size
    with open(os.path.join(HERE, 'proof', 'tougher-sheet.json'), 'w') as f:
        json.dump(rec, f, indent=1); f.write('\n')
    print(out, size, 'B;', 'palest', rec['places']['palest']['meanL'], 'darkest', rec['places']['darkest']['meanL'])


if __name__ == '__main__':
    main()
