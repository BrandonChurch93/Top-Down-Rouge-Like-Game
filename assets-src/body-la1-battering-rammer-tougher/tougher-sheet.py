#!/usr/bin/env python3
"""THE TOUGHER BATTERING RAMMER BESIDE THE PLAIN ONE, on the palest and on the darkest place of land 1's floor (the
lead's ruling of Dec 5, 2026, 4:20 AM MT, the mapper's row O1431: `its sheet shows it beside the plain form on the
palest and the darkest floor`). A WORKING sheet of WORKING pictures.

  python3 assets-src/body-la1-battering-rammer-tougher/tougher-sheet.py       after make.py and bake.py --again

WHAT IT IS NOT, said on the sheet too: the floor here is the APPROVED PICTURE of land 1 (own.json, `floor`: the
picture the plan's second gate is measured against), not the game's drawn floor, and the figures are laid by this
script at the sheet's own scale (sheet.json, `scale`: a share of the keys' cut size, not claimed to be the game's
size). The game lays no tougher Rammer yet: the bodies builder's row and the pack come first; his own sheet
(assets-src/body-common/proof/tougher-measures.json) then holds the pair in the game's windows.
THE TWO PLACES are found by the measure and never chosen by eye: every place of the patch's size on the picture,
its mean CIE lightness (the plan's own tool's measure); the palest and the darkest. ONE KEY OF EACH CLIP
(sheet.json, `keys`), each key the baked picture the game would lay (baked/: the key with its dark edge), the
plain form left and the tougher right, a pair a slot, both by the part's own ground point on the row's line.
WHAT STOPS IT: a figure that leaves its slot; a pair whose figures do not differ; a sheet over 3,000,000 B.
No take is made here. Reads no clock and no random number.
"""
import glob, importlib.util, io, json, os, sys, tempfile
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
NAME = os.path.basename(HERE)
REG = os.path.join(ROOT, 'assets-src', NAME[:-len('-tougher')])
TOOL = 'research/round6/tools/tougher_check.py'
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
MOST, QUALITY = 3_000_000, 92
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.')
PER_ROW = 4            # pairs a row
BIG = 2                # the close look: 200 percent, nearest pixel
STEP = 4               # the search's step in px


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def wrap(d, text, font, width):
    out, line = [], ''
    for word in text.split(' '):
        if line and d.textlength(line + ' ' + word, font=font) > width:
            out.append(line); line = word
        else:
            line = (line + ' ' + word) if line else word
    return out + [line]


def main():
    sys.path.insert(0, HERE)
    import blobs
    f = tempfile.NamedTemporaryFile('wb', suffix='.py', delete=False)
    f.write(blobs.blob(ROOT, TOOL)); f.close()
    spec = importlib.util.spec_from_file_location('tougher_check', f.name)
    tool = importlib.util.module_from_spec(spec); spec.loader.exec_module(tool)
    os.unlink(f.name)
    words = json.load(open(os.path.join(HERE, 'sheet.json')))
    own = json.load(open(os.path.join(HERE, 'own.json')))
    gates = json.load(open(os.path.join(HERE, 'gates.json')))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    reg = json.load(open(os.path.join(REG, 'part.json')))
    if part['size'] ['px'] != reg['size']['px'] or part['size']['L'] != reg['size']['L'] or part['anchor'] != reg['anchor']:
        stop('the tougher part\'s size or ground point is not the regular\'s')
    names, scale = words['keys'], words['scale']
    ax, ay = part['anchor']
    floor_all = Image.open(io.BytesIO(blobs.blob(ROOT, own['floor']))).convert('RGB')
    # the slot: as wide and as tall as the widest and the tallest of the laid figures needs, of both forms
    files = {(k, n): Image.open(os.path.join(folder, 'baked', n + '.png')).convert('RGBA') for n in names for k, folder in enumerate((REG, HERE))}
    box = {}
    for key, im in files.items():
        ys, xs = np.where(np.asarray(im)[..., 3] > 24)
        box[key] = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    half = max(max(ax - b[0], b[2] - ax) for b in box.values()) * scale
    up, down = max(ay - b[1] for b in box.values()) * scale, max(b[3] - ay for b in box.values()) * scale
    slot, row_up, row_down = int(np.ceil(2 * half)) + 8, int(np.ceil(up)) + 8, int(np.ceil(max(down, 0))) + 8
    rows = -(-len(names) // PER_ROW)
    pw, ph = PER_ROW * 2 * slot, rows * (row_up + row_down)
    if pw > floor_all.width or ph > floor_all.height: stop(f'the patch {pw}x{ph} does not fit the floor picture')
    lum = tool.srgb_to_cie_L(np.asarray(floor_all))
    ii = np.pad(lum.astype(np.float64).cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    best = {}
    for y in range(0, floor_all.height - ph + 1, STEP):
        for x in range(0, floor_all.width - pw + 1, STEP):
            mean = (ii[y + ph, x + pw] - ii[y, x + pw] - ii[y + ph, x] + ii[y, x]) / (pw * ph)
            for which, better in (('palest', lambda a, b: a > b), ('darkest', lambda a, b: a < b)):
                if which not in best or better(mean, best[which][0]):
                    best[which] = (float(mean), x, y)
    rec = dict(floor=own['floor'], scale=scale, patchPx=[pw, ph], slotPx=slot, floorMeanL=round(float(lum.mean()), 1), places={}, keys=names)
    patches = []
    for which in ('palest', 'darkest'):
        mean, x0, y0 = best[which]
        floor = floor_all.crop((x0, y0, x0 + pw, y0 + ph))
        patch = floor.copy(); prec = dict(at=[x0, y0], meanL=round(mean, 1), figures=[])
        for i, name in enumerate(names):
            row, col = divmod(i, PER_ROW)
            gy = row * (row_up + row_down) + row_up
            laid = []
            for k in (0, 1):
                b = box[(k, name)]
                im = files[(k, name)].crop(b)
                small = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS)
                x_slot = (col * 2 + k) * slot
                px, py = round(x_slot + slot / 2 + (b[0] - ax) * scale), round(gy + (b[3] - ay) * scale) - small.height
                if px < x_slot or px + small.width > x_slot + slot or py < row * (row_up + row_down) or py + small.height > (row + 1) * (row_up + row_down):
                    stop(f'{name} of {("the regular", "the tougher")[k]} leaves its slot on the {which} place')
                patch.paste(small, (px, py), small)
                cell = (x_slot, row * (row_up + row_down), x_slot + slot, (row + 1) * (row_up + row_down))
                laid.append((np.asarray(patch.crop(cell)).astype(int) - np.asarray(floor.crop(cell)).astype(int), small.height))
            differ = int((np.abs(laid[0][0] - laid[1][0]).sum(-1) > 24).sum())
            if differ == 0: stop(f'{name}: the plain and the tougher figure do not differ on the {which} place')
            prec['figures'].append(dict(key=name, plainPx=laid[0][1], tougherPx=laid[1][1], pxThatDiffer=differ))
        rec['places'][which] = prec
        patches.append((which, patch, prec))
    f_t, f_h, f_b, f_s = ImageFont.truetype(BOLD, 30), ImageFont.truetype(BOLD, 20), ImageFont.truetype(FONT, 18), ImageFont.truetype(FONT, 15)
    M = 24
    W = pw * BIG + 2 * M
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    ks = gates['keys']
    pair = [ks[n]['pairGreyPct'] for n in ks]; sep = [ks[n]['floorSepPct'] for n in ks]; tall = [ks[n]['taller'] for n in ks]
    auto = [f"MEASURED by make.py on all {len(ks)} keys at their cut size (gates.json), {sum(1 for n in ks if ks[n]['passes'])} of {len(ks)} pass: the plan's first gate (the tool's pair_grey, at least {gates['lines']['pairGreyPct']} percent against the regular's key of the same name) {min(pair):.1f} to {max(pair):.1f}; "
            f"its second (floor_sep, at least {gates['lines']['floorSepPct']} percent against the approved floor picture of land 1) {min(sep):.1f} to {max(sep):.1f}; a key's paint against the regular's key {100 * min(tall):+.1f} to {100 * max(tall):+.1f} percent tall (the line: within {100 * gates['lines']['heightWithin']:g}).",
            f"HOW IT IS LAID: the floor is the APPROVED PICTURE of land 1 ({os.path.basename(own['floor'])}), NOT the game's drawn floor. The two places are the palest and the darkest of every place of the patch's size ({pw}x{ph} px) on it by mean CIE lightness, found by the measure (the whole picture's mean {rec['floorMeanL']}). "
            f"Each figure is the baked key (the key with its dark edge, as the game would lay it), laid by this script at {scale:g} of its cut size, the sheet's own scale and NOT claimed to be the game's size, its ground point on the row's line. In each pair THE PLAIN FORM IS LEFT, THE TOUGHER RIGHT."]
    head = [(f_t, words['title']), (f_b, STATUS), (f_b, words['says'])] + [(f_s, t) for t in auto] + [(f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
    lines = [(f, l) for f, t in head for l in wrap(probe, t, f, W - 2 * M)]
    hh = sum(f.size + 7 for f, _ in lines) + M
    block = 34 + ph * BIG + 30 + ph + 16
    sheet = Image.new('RGB', (W, hh + 2 * block + M), (24, 24, 26))
    d = ImageDraw.Draw(sheet); y = M // 2
    for f, l in lines:
        d.text((M, y), l, font=f, fill=(236, 232, 220)); y += f.size + 7
    for which, patch, prec in patches:
        d.text((M, y + 4), f'THE {which.upper()} PLACE (mean CIE lightness {prec["meanL"]}), {BIG}00 percent of the sheet\'s scale, nearest pixel. Pairs, plain left and tougher right: ' + ', '.join(names), font=f_h, fill=(236, 232, 220)); y += 34
        sheet.paste(patch.resize((pw * BIG, ph * BIG), Image.NEAREST), (M, y)); y += ph * BIG
        d.text((M, y + 6), 'The same patch at 100 percent of the sheet\'s scale:', font=f_s, fill=(236, 232, 220)); y += 30
        sheet.paste(patch, (M, y)); y += ph + 16
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    out = os.path.join(HERE, 'proof', f'Dusk Knight - {words["file"]} - {sheet.width}x{sheet.height}.jpg')
    for old in glob.glob(os.path.join(HERE, 'proof', f'Dusk Knight - {words["file"]} - *.jpg')): os.remove(old)
    sheet.save(out, quality=QUALITY)
    size = os.path.getsize(out)
    if size > MOST: stop(f'the sheet is {size} B')
    rec['file'] = os.path.basename(out); rec['bytes'] = size
    with open(os.path.join(HERE, 'proof', 'tougher-sheet.json'), 'w') as f:
        json.dump(rec, f, indent=1); f.write('\n')
    print(out, size, 'B;', 'palest', rec['places']['palest']['meanL'], 'darkest', rec['places']['darkest']['meanL'])


if __name__ == '__main__':
    main()
