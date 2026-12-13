#!/usr/bin/env python3
"""THE LIFT ON ONE SHEET, BEFORE ANYTHING IS CUT: the regular as cut, the regular lifted and the tougher form, side
by side at the game's size on the palest and the darkest place of land 1's floor, beside the approved pictures
(the lead's ruling of Dec 5, 2026, 10:04 AM MT: `his look in the game is shown on ONE sheet beside the approved
picture before anything is cut`).

  python3 assets-src/body-la1-brigand-crossbowman/lift-sheet.py     from the repo's root, after lift.py (the trial)
      and after the floor's still (lift-sheet.json, `floor`: the game's own page, scratch under out/, not committed)

THE FLOOR IS DRAWN BY THE GAME; the figures are LAID BY THIS SCRIPT as the tougher form's sheet lays them
(assets-src/body-la1-brigand-crossbowman-tougher/tougher-sheet.py): each key at the part's own size, its ground
point on the row's line; the two places found by the measure. A slot of three a key: AS CUT, LIFTED, TOUGHER. The
first slot of each row is an approved figure at the same size: EN1-4 over EN7-4. WHAT STOPS IT: a key whose lifted
figure does not differ from the cut one on the drawn patch; a figure read back from the drawn patch that is not as
tall as its factor says within 1.5 px; a figure that leaves its slot; a lifted key that carries more of the danger
colour outside the quarrel's box than the plan's line; a sheet over 3,000,000 B.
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
TOUGHER = HERE + '-tougher'
TRIAL = os.path.join(ROOT, 'out/work/bodies-q4/lift/keys')
WINDOW = 'wide'
TOOL = 'research/round6/tools/tougher_check.py'
SLOT_L = 1.06
ROW_UP_L, ROW_DOWN_L = 1.3, 0.3
PER_ROW = 3            # keys a row, three figures a key
BIG = 3
KNIGHT_L = (1.3, 2.0, 0.6)
STEP = 4


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


def main():
    LS = load(os.path.join(HERE, 'look-sheet.py'), 'look_sheet')
    f = tempfile.NamedTemporaryFile('wb', suffix='.py', delete=False)
    f.write(subprocess.run(['git', '-C', ROOT, 'show', 'HEAD:' + TOOL], check=True, capture_output=True).stdout); f.close()
    tool = load(f.name, 'tougher_check')
    danger = LS.danger_tool()
    words = json.load(open(os.path.join(HERE, 'lift-sheet.json')))
    lift = json.load(open(os.path.join(TRIAL, 'lift.json')))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    own = json.load(open(os.path.join(TOUGHER, 'own.json')))
    names = words['keys']
    facts = json.load(open(os.path.join(ROOT, words['floor']['facts'])))
    g = glob.glob(os.path.join(ROOT, words['floor']['still'], '*.png'))
    if len(g) != 1: stop(f'{len(g)} stills of the floor')
    still = Image.open(g[0]).convert('RGB')
    v, r = facts['floor']['view'], facts['floor']['rider']
    per = still.width / v['w']
    kx, ky = (r['x'] - (v['x'] - v['w'] / 2)) * per, (r['y'] - (v['y'] - v['h'] / 2)) * per
    rows = -(-len(names) // PER_ROW)
    slots = 1 + PER_ROW * 3
    pw, ph = round(slots * SLOT_L * per), round(rows * (ROW_UP_L + ROW_DOWN_L) * per)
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
    approved = [(spec['reference']['key'], LS.trim(Image.open(os.path.join(HERE, 'passed-in', spec['reference']['key'] + '-cut.png')).convert('RGBA'))),
                (own['approved']['key'], LS.trim(Image.open(os.path.join(TOUGHER, own['approved']['cut'])).convert('RGBA')))]
    # the lifted keys' danger colour, by the quarrel test's own measure
    q = spec['quarrel']
    base = LS.danger_of(danger, approved[0][1], True)
    for name in q['on'] + q['off']:
        d = LS.danger_of(danger, Image.open(os.path.join(TRIAL, name + '.png')).convert('RGBA'), name in q['on'])
        was = LS.danger_of(danger, Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA'), name in q['on'])
        if d['share'] > danger.MAX_PCT or d['inside'] != was['inside']:
            stop(f'{name} lifted: the danger colour outside the box {d["share"]:.3f} percent (the line {danger.MAX_PCT}), inside {was["inside"]} -> {d["inside"]} px')
    rec = dict(window=WINDOW, pxPerL=round(per, 3), still=os.path.basename(g[0]), patchPx=[pw, ph], factor=round(f_key, 5), places={}, keys=names)
    patches = []
    for which in ('palest', 'darkest'):
        mean, x0, y0 = best[which]
        floor = still.crop((x0, y0, x0 + pw, y0 + ph))
        patch = floor.copy(); prec = dict(at=[x0, y0], meanL=round(mean, 1), figures=[])

        def lay(im, slot, row, anchor=None):
            a = np.asarray(im)[..., 3] > 24
            ys, xs = np.where(a)
            box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
            small = LS.scaled(im.crop(box), f_key)
            gy = round((row * (ROW_UP_L + ROW_DOWN_L) + ROW_UP_L) * per)
            cx = (slot + 0.5) * SLOT_L * per
            if anchor is None:      # an approved figure: its feet on the line, its middle on the slot's
                px, py = round(cx - small.width / 2), gy - small.height
            else:
                px, py = round(cx + (box[0] - anchor[0]) * f_key), round(gy + (box[3] - anchor[1]) * f_key) - small.height
            x_a, x_b = round(slot * SLOT_L * per), round((slot + 1) * SLOT_L * per)
            if px < x_a or px + small.width > x_b or py < 0 or py + small.height > ph:
                stop(f'a figure leaves slot {slot} of row {row} on the {which} place')
            before = patch.copy(); patch.paste(small, (px, py), small)
            d = np.abs(np.asarray(patch).astype(int) - np.asarray(before).astype(int)).sum(-1) > 24
            dy = np.where(d.any(1))[0]
            tall = int(dy[-1] - dy[0] + 1)
            if abs(tall - (box[3] - box[1]) * f_key) > 1.5: stop(f'a figure of slot {slot}, row {row} is drawn {tall} px tall on the {which} place, the factor says {(box[3] - box[1]) * f_key:.1f}')
            cell = (x_a, gy - round(ROW_UP_L * per), x_b, gy + round(ROW_DOWN_L * per))
            return np.asarray(patch.crop(cell)).astype(int) - np.asarray(floor.crop(cell)).astype(int), tall

        for row, (_, im) in enumerate(approved[:rows]):
            lay(im, 0, row)
        for i, name in enumerate(names):
            row, col = divmod(i, PER_ROW)
            got = [lay(Image.open(os.path.join(folder, name + '.png')).convert('RGBA'), 1 + col * 3 + k, row, (ax, ay))
                   for k, folder in enumerate((os.path.join(HERE, 'keys'), TRIAL, os.path.join(TOUGHER, 'keys')))]
            n = min(c.shape[1] for c, _ in got)
            differ = int((np.abs(got[0][0][:, :n] - got[1][0][:, :n]).sum(-1) > 0).sum())
            strong = int((np.abs(got[0][0][:, :n] - got[1][0][:, :n]).sum(-1) > 24).sum())
            if differ == 0: stop(f'{name}: the cut and the lifted figure do not differ on the {which} place')
            prec['figures'].append(dict(key=name, cutPx=got[0][1], liftedPx=got[1][1], tougherPx=got[2][1], pxThatDiffer=differ, pxThatDifferByOver24=strong))
        rec['places'][which] = prec
        patches.append((which, patch, prec))
    # ---- the sheet
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    M = 24
    W = pw * BIG + 2 * M
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    ks = lift['keys']
    line = lift['lines']['pairGreyPct']
    short = [k for k in ks if ks[k]['pairGreyPct'][0] < line]
    still_short = [k for k in ks if ks[k]['pairGreyPct'][1] < line]
    pk = lift['picks']
    auto = [f"MEASURED by lift.py (the trial; out/work, NOTHING CUT) on all {len(ks)} keys at their cut size, by the plan's own tool ({TOOL}): THE PLAN'S PAIR GATE (at least {line} percent of the shared pixels differ by over 12 of 100 in lightness, the regular's key against the tougher form's key of the same name): as cut "
            f"{min(v['pairGreyPct'][0] for v in ks.values()):.1f} to {max(v['pairGreyPct'][0] for v in ks.values()):.1f}, {len(short)} keys short; lifted {min(v['pairGreyPct'][1] for v in ks.values()):.1f} to {max(v['pairGreyPct'][1] for v in ks.values()):.1f}, {len(still_short)} short. "
            f"The {len(short)} that were short, as cut -> lifted: " + ', '.join(f"{k} {ks[k]['pairGreyPct'][0]:.1f} -> {ks[k]['pairGreyPct'][1]:.1f}" for k in short) + '.',
            f"HIS LIGHTNESS (the tool's mean, at its own size): the approved {lift['approved']} {lift['approvedL']['atTheToolsSize']}; his keys as cut {min(v['regularL'][0] for v in ks.values()):.1f} to {max(v['regularL'][0] for v in ks.values()):.1f}, lifted {min(v['regularL'][1] for v in ks.values()):.1f} to {max(v['regularL'][1] for v in ks.values()):.1f}. "
            f"HIS OWN GATES AFTER IT: against the approved floor picture of land 1 (the tool's floor measure, at least {lift['lines']['floorSepPct']} percent) {min(v['regularFloorSepPct'][0] for v in ks.values()):.1f} to {max(v['regularFloorSepPct'][0] for v in ks.values()):.1f} as cut, {min(v['regularFloorSepPct'][1] for v in ks.values()):.1f} to {max(v['regularFloorSepPct'][1] for v in ks.values()):.1f} lifted; "
            f"the quarrel, by the quarrel test's own measure: its crimson px the same count on every key, byte for byte with {pk['KEEP']} px round it, and the danger colour outside its box within the plan's line of {danger.MAX_PCT:.2f} percent on all {len(q['on']) + len(q['off'])}; no alpha moved, so the outline frames and the marks stand as they are.",
            f"HOW IT IS LIFTED (lift.py): one curve a clip, the lightness of the clip's keys laid on the approved figure's, share for share; a pixel at or under {pk['PIN_FROM']:g} of 100 is not moved (the painting's dark line) and the curve comes in up to {pk['PIN_TO']:g}; one factor on a pixel's three colours in linear light, so its hue holds. A mid tone of 20 goes to " + ', '.join(f"{c} {lift['curves'][c]['20']:g}" for c in lift['curves']) + '. MY PICKS: one curve a clip (not one a key, not one for all), the two pins.',
            f"HOW IT IS LAID: the floor is the game's own page ({WINDOW} window, {per:g} px a L, level {facts['level']}, seed {facts['seed']}, step {facts['floor']['step']} of my ride). The two places are the palest and the darkest of this patch's size on that still under the bar and clear of the knight (mean lightness {rec['places']['palest']['meanL']} and {rec['places']['darkest']['meanL']} of 100). "
            f"Each key at the part's own size, {part['size']['L']} L for {part['size']['px']} px. IN EACH SLOT OF THREE: AS CUT, LIFTED, TOUGHER. The first figure of the upper row is the approved {approved[0][0]}, of the lower row the approved {approved[1][0]}, at the same size. Every figure read back from the drawn patch as tall as its factor says within 1.5 px; "
            f"on every key the lifted figure differs from the cut one ({min(p['pxThatDiffer'] for _, _, pr in patches for p in pr['figures'])} to {max(p['pxThatDiffer'] for _, _, pr in patches for p in pr['figures'])} px of the drawn patch). No take was made for this sheet."]
    head = [(f_t, words['title']), (f_b, LS.STATUS), (f_b, words['says'])] + [(f_s, t) for t in auto] + [(f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
    lines = [(f, l) for f, t in head for l in LS.wrap(probe, t, f, W - 2 * M)]
    hh = sum(f.size + 7 for f, _ in lines) + M
    block = lambda: 34 + ph * BIG + 30 + ph + 16
    sheet = Image.new('RGB', (W, hh + 2 * block() + M), (24, 24, 26))
    d = ImageDraw.Draw(sheet); y = M // 2
    for f, l in lines:
        d.text((M, y), l, font=f, fill=(236, 232, 220)); y += f.size + 7
    label = 'approved, then ' + '; '.join(f'{n}: cut, lifted, tougher' for n in names[:PER_ROW]) + ' / lower row: ' + ', '.join(names[PER_ROW:])
    for which, patch, prec in patches:
        d.text((M, y + 4), f'THE {which.upper()} PLACE (mean lightness {prec["meanL"]}), 300 percent, nearest pixel. Upper row: {label}', font=f_h, fill=(236, 232, 220)); y += 34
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
    with open(os.path.join(HERE, 'proof', 'lift-sheet.json'), 'w') as fh:
        json.dump(rec, fh, indent=1); fh.write('\n')
    print(out, size, 'B')


if __name__ == '__main__':
    main()
