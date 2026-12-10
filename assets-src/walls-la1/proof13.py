#!/usr/bin/env python3
"""THE FOURTEENTH SHEET: A RING'S GATES (the lead's mail of Dec 4, 2026, 12:17 PM MT; work/manager/BUILD-57.md,
1 (a): "A working look on one sheet first, on the palest and the darkest floor, a Runner at the gate to scale";
(b): "THE WIDTH is its painter's to state with the sheet, a marked pick under one name").

    RG_OUT=out/work/floors/ring-gate RG_PX=80,96.442 npx vitest run -c tests/world/floors/dev/ring-gate.config.ts
    python3 assets-src/walls-la1/proof13.py out/work/floors/ring-gate "<the tree, in words>"

NO TAKE. The gates are laid by code (src/world/floors/ring-gate.ts, look.ts RING_GATE) over the marks'
painter's own ring (src/world/marks/paint.ts, `arena`); the tool tests/world/floors/dev/ring-gate.ts writes
what the two let through of a floor and what they add; this script lays that on two floors:

  THE FLOORS: the team's procedure for "the palest and the darkest floor" (assets-src/body-common/rim-proof.py,
  `floors`, read here and not copied: the eight approved land pictures on origin/main, the plan's proof tool's
  nine places and patch, linear luminance), cut wider about the same two places at each window's px to 1 L.
  THE RUNNER: the pack holds no Runner's picture. The stand-in is the fox raider on the war boar of the approved
  sheet EN5 (references/approved/, read from origin/main, never checked out), cut by this script (the sheet's own alpha) and laid at the plan's drawn length of a Boss. It is the sheet's figure by the sheet's hand, not the
  game's picture; it is read back from the drawn picture.

WHAT IS PROVED BEFORE THE SHEET IS WRITTEN (each on the drawn picture, never on the state):
  1. a gate barred and the same gate unbarred are not equal pixel for pixel, on each floor in each window;
  2. the ring with its gates and the ring alone are not equal pixel for pixel;
  3. the clear way between the posts, measured on the unbarred still along the wall's inner face, is the pick
     in that window's px (within NEAR_PX);
  4. a barred gate shows the look's count of bars, an unbarred gate none;
  5. the stand-in Runner's width on the still is the plan's drawn length in px, and no px of it lies past
     either post's inner face, at the gate's middle and at the worst place to its side.
"""
import importlib.util, io, json, os, sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof5 as p5  # noqa: E402
import proof7 as p7  # noqa: E402
from proof import font, wrap  # noqa: E402

PAPER, INK, DIM, RED = p7.PAPER, p7.INK, p7.DIM, p7.RED
ROOT = p5.ROOT
WINDOWS = {'wide': ('THE WIDE WINDOW, 1920x1080', 80.0), 'phoneUpright': ('THE UPRIGHT PHONE, 1179x2556', 96.442)}
FLOORS = ('palest', 'darkest')
EN5 = 'references/approved/Dusk Knight - Approved - EN5 - Borderland Keep bosses B - 1672x941.png'
FOX_BOX = (1120, 330, 1672, 870)   # the fox raider on the war boar (EN5-3) on the approved sheet, in its px
CLEAR = 128          # of 255: a px of the approved sheet with less alpha than this is its ground
MIN_PART = 60        # px: a loose part of the figure smaller than this is dust of the cut
NEAR_PX = 1.5        # a length read on a still against its length by the look, in px
TONE = 14            # of 255, a channel: a px within this of a colour is of that colour
# The Boss's builder's sweep, as the lead's mail gives it (work/manager/BUILD-57.md l.10): how far to the side of
# the gate's point a solid makes the Runner pass, by the solid's class, in L. No name of the data holds them yet.
SWEEP_L = {'small': 0.35, 'medium': 0.42, 'long': 1.32}
PAD, GAP, MARGIN = 28, 14, 150


def rim_proof():
    spec = importlib.util.spec_from_file_location('rim_proof', os.path.join(ROOT, 'assets-src', 'body-common', 'rim-proof.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


def floors(R, cut_l, whole_l):
    """The palest and the darkest of the procedure's patches, and about each a cut of `cut_l` (w, h in L) at each
    window's px to 1 L (moved into the picture where the patch lies near its edge, and said)."""
    scale, places, (pw, ph), wide_l, lines = R.tool_numbers()
    names = sorted(n for n in R.git('ls-tree', '-r', '--name-only', 'origin/main', R.LANDS).split('\n') if ' - Approved - LA' in n)
    assert len(names) >= 2, 'the approved land pictures are not on origin/main as they were'
    lands, rows = {}, []
    for n in names:
        code = n.split(' - ')[2]
        im = Image.open(io.BytesIO(R.git('show', f'origin/main:{n}', binary=True))).convert('RGB')
        lands[code] = (n, im)
        k = wide_l * scale / im.width
        a = np.asarray(im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS))
        for x, y in places:
            x0, y0 = round(a.shape[1] * x - pw / 2), round(a.shape[0] * y - ph / 2)
            rows.append((R.luminance(a[y0:y0 + ph, x0:x0 + pw]), code, x, y))
    rows.sort()
    out = {}
    for floor, (lum, code, x, y) in (('palest', rows[-1]), ('darkest', rows[0])):
        n, im = lands[code]
        said = {'land': code, 'picture': n, 'place': [x, y], 'luminance': lum, 'patches': len(rows), 'lands': len(lands), 'cuts': {}}
        for win, (_, px) in WINDOWS.items():
            k = wide_l * px / im.width
            big = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
            w, h = round(cut_l[0] * px), round(cut_l[1] * px)
            x0 = min(max(round(big.width * x - w / 2), 0), big.width - w)
            y0 = min(max(round(big.height * y - h / 2), 0), big.height - h)
            moved = [x0 - round(big.width * x - w / 2), y0 - round(big.height * y - h / 2)]
            said['cuts'][win] = {'px': px, 'box': [x0, y0, x0 + w, y0 + h], 'moved_px': moved, 'cut': big.crop((x0, y0, x0 + w, y0 + h))}
        # The whole ring: the picture holds no ground of the ring's size, so the overview lies on the patch's mean colour, flat.
        k = wide_l * scale / im.width
        a = np.asarray(im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS))
        x0, y0 = round(a.shape[1] * x - pw / 2), round(a.shape[0] * y - ph / 2)
        said['mean'] = [int(round(v)) for v in a[y0:y0 + ph, x0:x0 + pw].reshape(-1, 3).mean(axis=0)]
        out[floor] = said
    return out, {'tool': R.TOOL, 'lines': lines, 'pxPerL': scale, 'patch': [pw, ph], 'places': len(places), 'pictureWidthL': wide_l}


def runner(R):
    """The stand-in: the fox raider on the war boar of the approved sheet, by the sheet's own alpha (its ground is
    clear), without its neighbour's part that reaches into the box from the left; RGBA, the colours untouched."""
    im = Image.open(io.BytesIO(R.git('show', f'origin/main:{EN5}', binary=True))).convert('RGBA').crop(FOX_BOX)
    a = np.asarray(im)
    ink = a[..., 3] > CLEAR
    lab, n = ndimage.label(ink)
    keep = np.zeros_like(ink)
    for i, sl in enumerate(ndimage.find_objects(lab)):
        part = lab[sl] == i + 1
        if part.sum() >= MIN_PART and sl[1].start > 0: keep[sl] |= part
    ys, xs = np.nonzero(keep)
    out = a.copy(); out[..., 3] = np.where(keep, a[..., 3], 0)
    return Image.fromarray(out, 'RGBA').crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


def read(folder, f):
    a = np.fromfile(os.path.join(folder, f['name'] + '.bin'), dtype=np.float32).reshape(f['h'], f['w'], 4)
    return a


def lay(floor_rgb, layer):
    """What the game's blend does: the floor let through, the paint added; to whole px as a screen holds them."""
    out = floor_rgb.astype(np.float64) / 255 * layer[..., :1] + layer[..., 1:]
    return np.clip(np.round(out * 255), 0, 255).astype(np.uint8)


def of_colour(a, rgb):
    return np.abs(a.astype(np.int16) - np.array(rgb, dtype=np.int16)).max(axis=-1) <= TONE


def runs(mask):
    """The runs of a row's mask: [first, past the last]."""
    d = np.diff(np.concatenate([[0], mask.astype(np.int8), [0]]))
    return list(zip(np.nonzero(d == 1)[0].tolist(), np.nonzero(d == -1)[0].tolist()))


def rgb_of(n):
    return ((n >> 16) & 255, (n >> 8) & 255, n & 255)


def main():
    folder, tree_words = sys.argv[1:3]
    J = json.load(open(os.path.join(folder, 'rings.json')))
    look, boss, ring_l, band_l = J['look'], J['boss'], J['ringL'], J['bandL']
    dark, pale = rgb_of(J['dark']), rgb_of(J['pale'])
    files = {f['name']: f for f in J['files']}
    cut = J['cut']
    cut_l = (2 * cut['sideL'], cut['inL'] + band_l + cut['outL'])
    R = rim_proof()
    whole = files['whole-barred']
    F, procedure = floors(R, cut_l, whole['w'] / whole['px'])
    fox = runner(R)
    tree = R.git('rev-parse', 'HEAD').strip()
    numbers = {'made': 'python3 assets-src/walls-la1/proof13.py', 'tree': tree, 'tree_words': tree_words, 'tool': J['made'], 'ringL': ring_l, 'bandL': band_l, 'look': look, 'boss': boss, 'sweepL': SWEEP_L,
               'floors': {k: {q: v[q] for q in ('land', 'picture', 'place', 'luminance', 'mean')} | {'cuts': {w: {q: c[q] for q in ('px', 'box', 'moved_px')} for w, c in v['cuts'].items()}} for k, v in F.items()},
               'procedure': procedure, 'runner': {'from': EN5, 'box': list(FOX_BOX), 'cut_px': list(fox.size)}, 'pick': {'NEAR_PX': NEAR_PX, 'TONE': TONE, 'CLEAR': CLEAR, 'MIN_PART': MIN_PART}, 'measured': {}}
    panels = {}
    for floor in FLOORS:
        for win, (_, px) in WINDOWS.items():
            ground = np.asarray(F[floor]['cuts'][win]['cut'])
            M = numbers['measured'].setdefault(f'{floor}, {win}', {})
            for at in ('top', 'bottom'):
                stills = {}
                for state in ('barred', 'unbarred'):
                    f = files[f'gate-{at}-{state}-{px:g}']
                    assert (f['h'], f['w']) == ground.shape[:2], (f, ground.shape)
                    stills[state] = lay(ground, read(folder, f))
                    stills[state + ', ring alone'] = lay(ground, read(folder, files[f['name'] + '-ring-alone']))
                    # 2. The gates are there: the ring with them is not the ring alone.
                    assert p7.differ(stills[state], stills[state + ', ring alone']).any(), (floor, win, at, state)
                    assert p7.differ(stills[state], ground).any()
                # 1. Barred and unbarred are not one picture.
                d = p7.differ(stills['barred'], stills['unbarred'])
                assert d.any(), f'{floor}, {win}, {at}: the gate barred and unbarred are equal pixel for pixel'
                f = files[f'gate-{at}-unbarred-{px:g}']
                col = lambda xl, f=f, px=px: (xl - f['x0']) * px       # noqa: E731  a place across, in L from the ring's middle, to the still's px
                row = lambda yl, f=f, px=px: (yl - f['y0']) * px       # noqa: E731
                sign = -1 if at == 'top' else 1
                # 3. The clear way, on the unbarred still: along the wall's inner face, the px between the two posts (their dark and their pale rim).
                face = int(row(sign * (ring_l + look['sill']['overL'] / 2)))
                posts = runs((of_colour(stills['unbarred'][face], dark) | of_colour(stills['unbarred'][face], pale)) & p7.differ(stills['unbarred'], stills['unbarred, ring alone'])[face])
                mid = col(0)
                left = max(e for s, e in posts if e <= mid)
                right = min(s for s, e in posts if s >= mid)
                clear = right - left
                assert abs(clear - look['widthL'] * px) <= NEAR_PX, (floor, win, at, clear, look['widthL'] * px)
                # 4. The bars: counted along the wall's inner face, where neither the rail (it bends with the wall) nor a leaf lies.
                bar_row = face
                bars = [len([r for r in runs(of_colour(stills[s][bar_row, left:right], pale))]) for s in ('barred', 'unbarred')]
                assert bars == [look['bars']['count'], 0], (floor, win, at, bars)
                # 5. The Runner, laid on the unbarred still: at the gate's middle (top), at the worst place to its side a medium solid gives (bottom).
                off = 0.0 if at == 'top' else SWEEP_L['medium']
                w = round(boss['drawnL'] * px)
                fig = fox.resize((w, round(fox.height * w / fox.width)), Image.LANCZOS)
                with_runner = Image.fromarray(stills['unbarred']).convert('RGB')
                at_x, at_y = round(col(off) - fig.width / 2), round(row(sign * (ring_l + band_l / 2)) - fig.height / 2)
                with_runner.paste(fig, (at_x, at_y), fig)
                wr = np.asarray(with_runner)
                rd = p7.differ(wr, stills['unbarred'])
                cols = np.nonzero(rd.any(axis=0))[0]
                drawn = int(cols.max() - cols.min() + 1)
                assert abs(drawn - boss['drawnL'] * px) <= NEAR_PX + 1, (drawn, boss['drawnL'] * px)
                assert cols.min() >= left and cols.max() < right, (floor, win, at, cols.min(), cols.max(), left, right)
                M[at] = {'barred_and_unbarred_px_that_differ': int(d.sum()), 'gates_px_that_differ_from_the_ring_alone': {s: int(p7.differ(stills[s], stills[s + ', ring alone']).sum()) for s in ('barred', 'unbarred')},
                         'clear_way_px': int(clear), 'clear_way_by_the_pick_px': round(look['widthL'] * px, 2), 'row_px': face, 'posts_inner_faces_px': [int(left), int(right)], 'bars_counted': {'barred': bars[0], 'unbarred': bars[1]},
                         'runner': {'to_the_side_L': off, 'drawn_px': drawn, 'by_the_plan_px': round(boss['drawnL'] * px, 2), 'columns': [int(cols.min()), int(cols.max())], 'free_left_px': int(cols.min() - left), 'free_right_px': int(right - 1 - cols.max())}}
                panels[(floor, win, at, 'barred')] = Image.fromarray(stills['barred'])
                panels[(floor, win, at, 'unbarred')] = with_runner
                panels[(floor, win, at, 'marks')] = (col, row, left, right, face, off, sign)
    # The whole ring, small, on each floor's mean colour.
    wholes = {}
    for floor, name in (('palest', 'whole-top'), ('darkest', 'whole-bottom')):
        f = files[name]
        flat = np.empty((f['h'], f['w'], 3), dtype=np.uint8); flat[:] = F[floor]['mean']
        a, b = lay(flat, read(folder, f)), lay(flat, read(folder, files['whole-ring-alone']))
        assert p7.differ(a, b).any()
        wholes[floor] = (Image.fromarray(a), f, name)
    assert p7.differ(lay(np.zeros((whole['h'], whole['w'], 3), np.uint8), read(folder, files['whole-top'])), lay(np.zeros((whole['h'], whole['w'], 3), np.uint8), read(folder, files['whole-bottom']))).any()
    numbers['whole'] = {'px': whole['px'], 'size': [whole['w'], whole['h']]}

    m = numbers['measured']
    said = '; '.join(f"{k}: top {v['top']['clear_way_px']} px, bottom {v['bottom']['clear_way_px']} px of {v['top']['clear_way_by_the_pick_px']}" for k, v in m.items())
    free = min(min(v[a]['runner']['free_left_px'], v[a]['runner']['free_right_px']) for v in m.values() for a in ('bottom',))
    free_mid = min(min(v[a]['runner']['free_left_px'], v[a]['runner']['free_right_px']) for v in m.values() for a in ('top',))
    hold = {k: 2 * (v + boss['bodyL']) for k, v in SWEEP_L.items()}
    pic = {k: 2 * v + boss['drawnL'] for k, v in SWEEP_L.items()}
    numbers['holds'] = {'body_whole_L': hold, 'picture_whole_L': pic}
    legend = [
        ('THE STATUS', p7.CLOSING),
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', "NO TAKE and no new picture. THE GATES are by code (src/world/floors/ring-gate.ts; the look's values in look.ts, RING_GATE), flat on the ground, in the plan's two neutral cue colours read by name "
         "(neutral_cue_outer_rgb, neutral_cue_inner_rgb), so that they belong to the ring's band in every land and are never the colour of a hurt. THE RING is the marks' painter's own, locked (src/world/marks/paint.ts, arena), drawn through its own code, not copied. "
         f"THE FLOORS are cuts of two approved land pictures (generated; approved by Brandon as look, not as the game's floors): the palest and the darkest of {F['palest']['patches']} patches of the {F['palest']['lands']} lands by the team's procedure "
         f"(assets-src/body-common/rim-proof.py): palest {F['palest']['land']} at ({F['palest']['place'][0]:.2f}, {F['palest']['place'][1]:.2f}) of its picture, mean linear luminance {F['palest']['luminance']:.4f}; darkest {F['darkest']['land']} at ({F['darkest']['place'][0]:.2f}, {F['darkest']['place'][1]:.2f}), {F['darkest']['luminance']:.4f}. "
         "THE RUNNER is a STAND-IN: the pack holds no Runner's picture; the fox raider on the war boar is cut by this script from the approved sheet EN5 and laid at the plan's drawn length of a Boss. It is that sheet's figure, not the game's picture. Takes of the map wall as before: 6 made, 6 kept as working pictures, 0 approved; the tripwire of 12 is far off."),
        ('THE PLAN\'S WORDS IT IS MEASURED BY', f"\"two gates on opposite sides, at the top and the bottom of the ring, drawn as barred gaps in the wall\" (ENEMIES-bosses.md l.540): two, at the top and the bottom, the rules' own (runnerGates); barred, each shows {look['bars']['count']} bars and a rail between two posts. "
         "\"The gate farthest from the knight unbars\" (l.542): the unbarred one shows no bar, a pale threshold and two leaves swung outward. \"an edge marker points to it\" is the interface's and is not on this sheet."),
        ('THE WIDTH, A PICK UNDER ONE NAME', f"runner_ring_gate_width_L = {look['widthL']} L (look.ts, RING_GATE.widthL), the clear way between the two posts, straight across at the wall's inner face. The plan gives a ring's gate none (BALANCE-feel.md l.307 is the map wall's gate, 2.0 L). "
         f"WHY: a Boss is drawn {boss['drawnL']} L long (BALANCE-feel.md l.241) and a body is drawn sideways whichever way it rides, so the Runner's picture fills {boss['drawnL']} L of the gap as it passes; the Boss's builder's sweep puts it up to {SWEEP_L['medium']} L to the side where a medium solid stands by "
         f"(BUILD-57, 1 (c)): {boss['drawnL']} + 2 x {SWEEP_L['medium']} = {pic['medium']:.2f}. WHAT IT HOLDS BY ITSELF: the Runner's body (radius {boss['bodyL']} L) whole beside a small and a medium solid ({hold['small']:.2f} and {hold['medium']:.2f} L wanted), and its whole picture too ({pic['small']:.2f} and {pic['medium']:.2f} L); "
         f"NOT beside a long solid ({hold['long']:.2f} L for the body, {pic['long']:.2f} L for the picture): that is the lock's to keep away (BUILD-57, 1 (c)). A gate of {hold['long']:.2f} L would be {100 * hold['long'] / (2 * np.pi * ring_l):.0f} of a hundred of the ring's round each; this one is {100 * look['widthL'] / (2 * np.pi * ring_l):.0f}. "
         "The number stands in look.ts until the data holds the name; the rules' lock needs the same one. UNKNOWN: the drawn length of a Runner that is not a Boss's size (the plan names one length for all Bosses)."),
        ('MEASURED ON THE DRAWN PICTURES, before this sheet was written', f"(1) each gate barred and unbarred: NOT equal pixel for pixel, on both floors in both windows (8 pairs). (2) the ring with its gates and the ring alone: not equal (16 pairs). "
         f"(3) THE CLEAR WAY, read on each unbarred still as the px between the two posts along the wall's inner face: {said}. (4) the bars counted on the still: {look['bars']['count']} barred, 0 unbarred, every gate. "
         f"(5) THE STAND-IN RUNNER read back from the picture (the px that differ from the same still without it): {boss['drawnL']} L wide in each window's px; at the gate's middle it leaves at least {free_mid} px free to each post; "
         f"{SWEEP_L['medium']} L to the side (the bottom gates) {free} px are left to the nearer post at the least: no px of it past a post's inner face."),
        ('THE TREE AND THE PROOF', f"{tree} ({tree_words}). NOT IN THE GAME and on no dev page: no row of the scene hands a ring's gates to a painter yet (the contract holds them: BossRing.gates), so this is the painter's own code run by a tool "
         "(tests/world/floors/dev/ring-gate.ts), its parts read as true shapes, nine places a px, and laid on the floors by this script. No ride, no replay, no tick: nothing of a gate moves."),
        ('THE MARGINS AND THE SIZES', f"each close panel is at 100 percent of its window (wide 80 px to 1 L, upright phone 96.442), {cut_l[0]:.1f} L by {cut_l[1]:.1f} L. The ticks in the left margin: the wall's inner face (the ring's radius, {ring_l:g} L) and its outer edge (the band, {band_l} L). "
         f"The thin lines over an unbarred gate are the SHEET'S, not the game's: the clear way ({look['widthL']} L) and, at the bottom gates, the Runner's body ({boss['bodyL']} L) and hurt circle ({boss['hurtL']} L). "
         f"The two small pictures are the whole ring at {whole['px']} px to 1 L ({100 * whole['px'] / 80:.0f} percent of the wide window), on the floor's mean colour, flat."),
        ('A FRESH EYE WOULD FAULT', "(filled after the look)"),
    ]
    legend[-1] = (legend[-1][0], FAULT)

    wide_w = round(cut_l[0] * 80)
    W = PAD + MARGIN + 4 * wide_w + 3 * GAP + PAD
    text_w = W - 2 * PAD
    title = "Dusk Knight: FOURTEENTH SHEET: A RUNNER'S RING AND ITS TWO GATES, barred and unbarred, on the palest and the darkest floor, the wide window and the upright phone"
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. No take: the gates are by code. Not in the game yet. The Runner is a stand-in from the approved sheet EN5."
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    up_w, up_h = round(cut_l[0] * 96.442), round(cut_l[1] * 96.442)
    wide_h = round(cut_l[1] * 80)
    block = 44 + (30 + wide_h) + 16 + 2 * (30 + up_h) + 16 + 24
    H = PAD + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20 + 2 * block + PAD
    sheet = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(sheet)
    y = p7.head(d, PAD, PAD, title, under, text_w)
    y = p7.lay_legend(d, legend, PAD, y, text_w) + 20
    LINES = {'palest': (150, 0, 96), 'darkest': (255, 214, 64)}   # the sheet's own thin lines, a colour that holds on each floor

    def panel(floor, win, at, state, x, y, first):
        px = WINDOWS[win][1]
        col, row, left, right, face, off, sign = panels[(floor, win, at, 'marks')]
        im = panels[(floor, win, at, state)]
        LINE = LINES[floor]
        label = f"{at} gate, {'BARRED' if state == 'barred' else 'UNBARRED; the Runner ' + ('at its middle' if off == 0 else f'{off} L aside')}"
        d.text((x, y + 4), label, font=font(16, True), fill=INK)
        sheet.paste(im, (x, y + 30))
        if state == 'unbarred':
            # The sheet's own thin lines: the clear way, past the gate on its outer side; the body and the hurt circle at the bottom gates.
            ly = y + 30 + round(row(sign * (ring_l + band_l + 1.35)))
            d.line([(x + left, ly), (x + right - 1, ly)], fill=LINE, width=1)
            for xx in (left, right - 1): d.line([(x + xx, ly - 6), (x + xx, ly + 6)], fill=LINE, width=1)
            t = f"{right - left} px = {look['widthL']} L"
            d.text((x + (left + right) / 2 - d.textlength(t, font=font(14)) / 2, ly + (4 if sign > 0 else -20)), t, font=font(14), fill=LINE)
            if off:
                cx, cy = x + col(off), y + 30 + row(sign * (ring_l + band_l / 2))
                for rad in (boss['bodyL'], boss['hurtL']):
                    d.ellipse([cx - rad * px, cy - rad * px, cx + rad * px, cy + rad * px], outline=LINE, width=1)
        if first:
            p7.ticks(d, x, y + 30, [(round(row(sign * ring_l)), "the wall's inner face", INK), (round(row(sign * (ring_l + band_l))), 'its outer edge', DIM)], size=13)
        return x + im.width + GAP

    for floor in FLOORS:
        fl = F[floor]
        d.text((PAD, y), f"THE {floor.upper()} FLOOR: {fl['land']}, a cut of the approved land picture about ({fl['place'][0]:.2f}, {fl['place'][1]:.2f}) of it", font=font(22, True), fill=INK); y += 44
        x = PAD + MARGIN
        d.text((PAD, y + 34), 'WIDE', font=font(17, True), fill=RED); d.text((PAD, y + 56), '80 px = 1 L', font=font(13), fill=DIM)
        for i, (at, state) in enumerate((('top', 'barred'), ('top', 'unbarred'), ('bottom', 'barred'), ('bottom', 'unbarred'))):
            x = panel(floor, 'wide', at, state, x, y, i == 0)
        y += 30 + wide_h + 16
        d.text((PAD, y + 34), 'UPRIGHT', font=font(17, True), fill=RED); d.text((PAD, y + 56), 'PHONE', font=font(17, True), fill=RED); d.text((PAD, y + 80), '96.442 px = 1 L', font=font(13), fill=DIM)
        for j, at in enumerate(('top', 'bottom')):
            x = PAD + MARGIN
            for i, state in enumerate(('barred', 'unbarred')):
                x = panel(floor, 'phoneUpright', at, state, x, y + j * (30 + up_h), i == 0)
        im, wf, name = wholes[floor]
        ox = x + 30
        room = W - PAD - ox
        k = min(1.0, room / im.width, (2 * (30 + up_h) - 60) / im.height)
        if k < 1: im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        numbers['whole'][floor] = {'file': name, 'shown_px_per_L': round(wf['px'] * k, 3), 'unbarred': name.split('-')[1]}
        d.text((ox, y), f"THE WHOLE RING, {ring_l:g} L, at {wf['px'] * k:.1f} px to 1 L:", font=font(17, True), fill=INK)
        d.text((ox, y + 24), f"the {name.split('-')[1]} gate unbarred, the other barred; on the floor's mean colour, flat", font=font(14), fill=DIM)
        sheet.paste(im, (ox, y + 52))
        y += 2 * (30 + up_h) + 16 + 24
    sheet = sheet.crop((0, 0, W, y + PAD))
    out = p7.save(sheet, "Dusk Knight - Working - Ring's gates - fourteenth sheet", numbers, 'fourteenth-sheet.json')
    print(json.dumps(numbers['measured'], indent=1))
    print(out)


FAULT = ("(1) Flat coded shapes in two neutral colours beside painted ground and a painted body: the ring and its gates read as interface laid on the world, not as a wall of the land (the plan wants a low wall of the land's material over the band, "
         "still to be drawn, ENEMIES-bosses.md l.83). (2) BARRED reads as a ladder or a track laid along the wall as much as iron standing in a gap: it is seen from straight above, as the band is. (3) UNBARRED, the wall is not gone: a pale slab lies over it "
         "(the band is the marks' painter's and is not cut here), and it can be read as a plank or a bridge; the two leaves are thin sticks, and one lies under the Runner as it passes to the side. (4) On the darkest floor the dark of a barred gap sinks into the ground and only "
         "the bars, the rail and the posts' rims carry it; on the palest the pale threshold of an unbarred gap is close to the snow. (5) From the whole ring's distance the unbarred gate is two hairlines: which gate opened is told from afar by the interface's edge marker alone, "
         "which is not drawn here. (6) Two states and nothing between: no unbarring is shown. (7) The Runner is a stand-in at a Boss's drawn length; a Runner drawn longer (a cart) would fill more of the gap than this one. "
         "(8) A post reaches 0.14 L into the ring; it is flat and hides no body, but a mark of the floor under it is covered.")

if __name__ == '__main__':
    main()
