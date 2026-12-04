#!/usr/bin/env python3
"""Makes the proof pictures of a death in the level (proof/): who draws what at one death, as the bodies'
painter (Q3) and the effects' (Q7) settled it on Dec 3, 2026, 3:08 AM MT: the body falling and its shadow are
the bodies'; the flash, the sparks, the dust, the splinters and the blood or grit are the effects'.

Run: node src/world/bodies/dev/still.mjs --seed <seed> --death <second>
     python3 assets-src/body-la1-gargoyle-hound/death-proof.py <folder of DEATH.json and its stills> <EN1 sheet> <FX7-1>

  a sheet a window (JPEG, quality 92), under its legend. The place of the death at four moments, at 100 percent
     and under it at 400 percent (nearest pixel): the first key's tick with no body painter (the effects alone),
     the same tick painted, the second key, the third key; beside them the approved key of that body (EN1) at
     the plan's length in that window, at 100 and at 400 percent, on the still's own ground. To the right: the
     struck boars of FX7-1 at that picture's own pixels and at 200 percent.
  a still a window (PNG, the game's own window, no legend): the second key's tick.

Until the effects' burst was on main (6a53fbe9) this script set two trees one over the other, the settled one
and "this rev alone"; main holds the burst now, so there is one tree and one block.

What the lead ordered of such a sheet is held here (body-common/sheet.py, differ.py):
  - the approved figure's painted length is the plan's length within 1 px, or the script STOPS;
  - the four moments are proven to differ, each from the next, or the script STOPS;
  - the place is read back from the DRAWN picture: what differs between the painter off and on at one tick
    must lie at the place the dev page said (dev.ts, where), or the script STOPS; its box is said;
  - the legend names the rules' zoom beside the window (the lead's mail of Dec 4, 2026, 1:48 AM MT).

No size is typed: pixels a L and the zoom are read from DEATH.json, the drawn sizes from the plan's tables by
the two proof.py.
"""
import importlib.util, json, os, shutil, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PROOF = os.path.join(HERE, 'proof')
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import differ  # noqa: E402
import sheet as S  # noqa: E402
PAD = 12
ZOOM = 4
BODY = {'body-la1-boar-raider': ('Boar Raider', 'EN1-1', 'the top left figure of the approved picture EN1'),
        'body-la1-gargoyle-hound': ('Gargoyle Hound', 'EN1-2', 'the second figure of the upper row of the approved picture EN1')}
# What of FX7-1 a death answers to: the boars the sweep throws back, with their sparks (a box of that picture).
FX_BOX = (640, 400, 1000, 660)
# The crop about the dying body, in L: wide enough for the burst at its last moment.
CROP_L = 3.0
ORDER = [(1, 'off'), (1, 'on'), (2, 'on'), (3, 'on')]
# The proof's own measure, no number of the game: an island under a twentieth of the body's square is a speck.
SPECK = 20


def module(folder):
    spec = importlib.util.spec_from_file_location(folder.replace('-', '_'), os.path.join(ROOT, 'assets-src', folder, 'proof.py'))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def ground_of(im):
    px = np.array(im).reshape(-1, 3)
    vals, counts = np.unique(px, axis=0, return_counts=True)
    return tuple(int(v) for v in vals[counts.argmax()])


def crops(folder, stills, half):
    out = []
    for s in stills:
        im = Image.open(os.path.join(folder, os.path.basename(s['file']))).convert('RGB')
        cx, cy = round(s['at']['px']), round(s['at']['py'] - half / 3)
        out.append(im.crop((cx - half, cy - half, cx + half, cy + half)))
    return out


def block(tiles):
    side = tiles[0].width
    row = Image.new('RGB', (len(tiles) * (side * ZOOM + PAD) - PAD, side + PAD + side * ZOOM), (0, 0, 0))
    for i, t in enumerate(tiles):
        x = i * (side * ZOOM + PAD)
        row.paste(t, (x + (side * ZOOM - side) // 2, 0))
        row.paste(t.resize((side * ZOOM, side * ZOOM), Image.NEAREST), (x, side + PAD))
    return row


def drawn_place(off, on, half, reach, what):
    """The body's place read back from the drawn picture: of what differs between the painter off and on at one
    tick (every painted body in the tile differs), the island that lies at the place the dev page said. That
    place lies at (half, half + half/3) of the tile; the script stops when no island reaches within `reach` px of
    it (the body's drawn length). Returns the words of the measure."""
    from scipy import ndimage
    d = np.abs(np.asarray(off, dtype=np.int16) - np.asarray(on, dtype=np.int16)).max(axis=2) > differ.SEEN
    lab, n = ndimage.label(ndimage.binary_dilation(d, iterations=2))   # a gap of a few px does not part one body's paint
    px, py = half, half + half / 3
    ys, xs = np.where(d)
    if len(xs) == 0:
        sys.exit(f'STOPPED, no sheet written: {what}: nothing drawn differs between the painter off and on')
    far = np.hypot(xs - px, ys - py)
    if far.min() > reach:
        sys.exit(f'STOPPED, no sheet written: {what}: nothing drawn differs between the painter off and on within {reach:.0f} px of the place the page said (the nearest is {far.min():.0f} px off)')
    ids = lab[ys, xs]
    # a dash of a ring is an island too, and a neighbour may reach near: of the islands within reach that are no speck
    # (a twentieth of the body's square or more), the one whose middle of mass lies nearest the body's middle
    cx, cy = px, py - reach / 2
    near = [i for i in np.unique(ids[far <= reach]) if (ids == i).sum() >= reach * reach / SPECK]
    if not near:
        sys.exit(f'STOPPED, no sheet written: {what}: only specks differ between the painter off and on within {reach:.0f} px of the place the page said')
    best = min(near, key=lambda i: float(np.hypot(xs[ids == i].mean() - cx, ys[ids == i].mean() - cy)))
    own = ids == best
    begins = far[own].min()
    bx, by = xs[own], ys[own]
    w, h = int(bx.max() - bx.min() + 1), int(by.max() - by.min() + 1)
    mx, my = (bx.max() + bx.min()) / 2 - px, (by.max() + by.min()) / 2 - py
    said = (f"in {n} islands; the island nearest the body's middle, within the body's drawn length of the place the dev page said the body's feet were handed, begins {begins:.0f} px from that place and is a box of {w}x{h} px "
            f"whose middle lies {mx:+.0f}, {my:+.0f} px from that place (the body's drawn length here is {reach:.0f} px)")
    print(f'MEASURED {what}: what differs between the painter off and on at one tick (more than {differ.SEEN} of 255): {said}')
    return said


def main():
    folder, en1_path, fx_path = sys.argv[1:4]
    boar, hound = module('body-la1-boar-raider'), module('body-la1-gargoyle-hound')
    keys = {'body-la1-boar-raider': boar.en1_1(en1_path), 'body-la1-gargoyle-hound': hound.en1_2(en1_path)}
    drawn = {'body-la1-boar-raider': (True, boar.plan_sizes()[0]), 'body-la1-gargoyle-hound': (False, hound.plan_sizes()[0])}
    facts = json.load(open(os.path.join(folder, 'DEATH.json')))
    fx = Image.open(fx_path).convert('RGB').crop(FX_BOX)
    os.makedirs(PROOF, exist_ok=True)
    for old in os.listdir(PROOF):   # every sheet and still of a death is made again here; a name with another tick must not stay
        if old.startswith('Dusk Knight - a death of the ') or old == 'death-stills-this-rev.json':
            os.remove(os.path.join(PROOF, old))
    made = 0
    for window, shown in S.WINDOWS.items():
        stills = [s for s in facts['stills'] if s['window'] == window]
        if not stills:
            print(f'{window}: no death found in this run')
            continue
        if [(s['key'], s['painter']) for s in stills] != ORDER or len({(s['id'], s['body']) for s in stills}) != 1:
            sys.exit(f'STOPPED: {window}: the stills are not one death at its three keys, the first with the painter off')
        cam = S.camera(stills[0])
        k = cam['pxPerL']
        half = round(CROP_L * k / 2)
        part = stills[0]['part']
        name, key, where_ref = BODY[part]
        tiles = crops(folder, stills, half)
        ground = ground_of(Image.open(os.path.join(folder, os.path.basename(stills[0]['file']))).convert('RGB'))
        upright, size_l = drawn[part]
        fig, fig_px = S.at_length(keys[part], size_l * k, upright, ground, f'{name}, {window}, {key}')
        tile = Image.new('RGB', (2 * half, 2 * half), ground)
        tile.paste(fig, (half - fig.width // 2, half + half // 3 - fig.height), fig)
        what = f'a death of the {name}, {shown}'
        said = drawn_place(tiles[0], tiles[1], half, size_l * k, what)
        differ.must_differ(tiles[0], tiles[1], f'{what}: the first key with the painter off and on (tick {stills[0]["tick"]})')
        differ.must_differ(tiles[1], tiles[2], f'{what}: the first key and the second (ticks {stills[1]["tick"]}, {stills[2]["tick"]})')
        differ.must_differ(tiles[2], tiles[3], f'{what}: the second key and the third (ticks {stills[2]["tick"]}, {stills[3]["tick"]})')
        top = block(tiles + [tile])
        fx2 = fx.resize((fx.width * 2, fx.height * 2), Image.LANCZOS)
        sheet = Image.new('RGB', (top.width + PAD + fx2.width, max(top.height, fx.height + PAD + fx2.height)), (0, 0, 0))
        sheet.paste(top, (0, 0))
        sheet.paste(fx, (top.width + PAD, 0))
        sheet.paste(fx2, (top.width + PAD, fx.height + PAD))
        side = 'height' if upright else 'width'
        s0 = stills[0]
        title = f'a death of the {name} in the level {shown}, the effects alone then three keys at 100 and {ZOOM * 100} percent beside {key}, right FX7-1'
        out = S.legend(sheet, title, [
            f"BUILT: columns 1 to 4 are cuts of the game's own window in the level ({s0['width']}x{s0['height']}), {CROP_L:g} L a side about the dying body, as the rules play seed {s0['seed']}: "
            f"body id {s0['id']} ({name}, {s0['form']}) died at tick {s0['deadAtTick']}, its death is {s0['clipTicks']} ticks long. The falling body and its shadow are the bodies' painter's; "
            "the flash, the sparks and the dust are the effects' painter's; the knight is the scene's stand-in, the marks, bars and gold numbers are the scene's.",
            f"COLUMNS, left to right: 1 the first key's tick ({stills[0]['tick']}) with the bodies' painter OFF (the effects alone, and what the scene lays in a body's place); "
            f"2 the same tick, painter on (key 1); 3 the second key (tick {stills[2]['tick']}); 4 the third key (tick {stills[3]['tick']}); "
            f"5 NOT BUILT: {key}, {where_ref}, on the still's own ground colour; RIGHT, NOT BUILT: the struck boars of the approved picture FX7-1 at that picture's own pixels, and under them at 200 percent.",
            f"ROWS of columns 1 to 5, top to bottom: at 100 percent of the {shown} window ({S.scale(stills)}); the same pixels at {ZOOM * 100} percent (nearest pixel).",
            f"THE APPROVED FIGURE is cut to its paint and scaled so that its painted {side}, from its outermost painted pixel to its outermost, is the plan's {size_l} L in this window "
            f"({size_l * k:.1f} px): MEASURED on the figure as it lies here {fig_px} px.",
            f"THE PLACE, read back from the drawn picture: what differs between columns 1 and 2 (more than {differ.SEEN} of 255 on a channel; every painted body in the tile differs) lies {said}.",
        ])
        fname = f'Dusk Knight - {title} - {out.width}x{out.height}.jpg'
        size = S.write(out, os.path.join(PROOF, fname))
        print(f'{fname}  {size} bytes')
        mid = stills[2]
        still = Image.open(os.path.join(folder, os.path.basename(mid['file'])))
        sname = f'Dusk Knight - a death of the {name} in the level {shown} second key tick {mid["tick"]} - {still.width}x{still.height}.png'
        still.save(os.path.join(PROOF, sname), optimize=True)
        print(f'{sname}  {os.path.getsize(os.path.join(PROOF, sname))} bytes')
        made += 1
    shutil.copyfile(os.path.join(folder, 'DEATH.json'), os.path.join(PROOF, 'death-stills.json'))
    print(f'MEASURED: {made} sheets of a death, a window each')


if __name__ == '__main__':
    main()
