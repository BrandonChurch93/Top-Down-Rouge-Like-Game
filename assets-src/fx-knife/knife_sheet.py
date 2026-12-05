#!/usr/bin/env python3
"""THE RUNNER'S THROWN KNIFE BESIDE THE QUARREL ON THE LEG: a take's sheet, proved, BEFORE the knife is wired.

The lead, Dec 5, 2026, 3:14 PM MT: "THE QUARREL STANDS IN for the build ... once the leg is green you may make up to
THREE takes of a thrown knife and keep one, a sheet to me before it is wired (the knife beside the quarrel on the
leg, wide and upright, 100 and 300 percent)."

The stills: `node src/world/effects/dev/still.mjs --strays 450 --strayspart leg --level 1.5 --packed <trial pack>`
once as it stands (the pack's fx-quarrel/quarrel on the leg) and once with `--legpiece fx-knife/knife` (the take's
piece, in a TRIAL pack made in a side tree where part.waits.json was copied to part.json; the game's packs do not
hold it). The same tick, the same lanes, the same places; the piece alone differs.

  python3 -u assets-src/fx-knife/knife_sheet.py --main <sha7> wide:<quarrel folder>:<knife folder> phoneUpright:<quarrel folder>:<knife folder>

PROVED before the sheet is written (the script stops where a check fails): every still with a piece is unlike the
lanes alone; at every share the knife's still is unlike the quarrel's; the four shares of each are unlike one
another; and THE SIZE AND THE PLACE are measured on the drawn still (the look that lays the pieces alone): the
pieces' own pixels (those unlike the lanes alone that are not the ground darkened toward the contact shadow's
colour) along and across the leg's own way about the place the page said, 0 wanted; on the release tick (share 1,
the three knives on one point) their box against the piece's size as the pack holds it, and their middle against
the root at the flight's height, 0 wanted. The figures go to proof/knife-measured.json.
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
for d in ('fx-keg', 'fx-rings', 'fx-quarrel'):
    sys.path.insert(0, os.path.join(ROOT, 'assets-src', d))
import sheet_proof as sp
from sheet_file import write_sheet
from kegs_built_sheet import Sheet, W, PAD, BG, INK, DIM, facts_of, still, crop, along
from leg_sheet import SHARES, leg_of, pieces_px, view_box, marked

TILE_W = 470   # of the sheet's own layout: four tiles side by side
LUM = np.array([0.2126, 0.7152, 0.0722])
PIECES = (('quarrel', 'THE QUARREL (stands in today)'), ('knife', 'THE KNIFE (take 1)'))


def on_ground(path, height, ground=(96, 88, 70)):
    """A take at one height on a flat ground of the script's own (the tool's file read, never written)."""
    im = Image.open(path).convert('RGBA'); im = im.crop(im.getbbox())
    s = im.resize((max(1, round(im.width * height / im.height)), height), Image.LANCZOS)
    bg = Image.new('RGBA', (s.width + 40, s.height + 40), ground + (255,)); bg.alpha_composite(s, (20, 20))
    return bg.convert('RGB')


def floors_end(sheet, proof, wins, main_sha):
    """The head and the file of the sheet of `--floors`: the same leg on other floors."""
    W_ = proof['windows']
    worst = max(max(abs(r['offAlongPx']), abs(r['offAcrossPx'])) for Pw in W_.values() for p, _ in PIECES for r in Pw['straight'][p]['shares'])
    said = []
    for key, Pw in W_.items():
        o = Pw['offTheFloor']
        mean = lambda p, f: sum(o[p][sh][f] for sh in SHARES) / len(SHARES)
        said.append(f'{key}: the picture under the pieces (the floor, and the lane where they lie over it) {mean("knife", "floorLumMiddle"):.0f} of 255; the knife stands off it by {mean("knife", "lumOffMean"):.0f} in the mean (middle {mean("knife", "lumOffMiddle"):.0f}), the quarrel by {mean("quarrel", "lumOffMean"):.0f} (middle {mean("quarrel", "lumOffMiddle"):.0f}); pixels within ten of it: the knife {sum(o["knife"][sh]["pxUnderTen"] for sh in SHARES)} of {sum(o["knife"][sh]["px"] for sh in SHARES)}, the quarrel {sum(o["quarrel"][sh]["pxUnderTen"] for sh in SHARES)} of {sum(o["quarrel"][sh]["px"] for sh in SHARES)}')
    head_lines = [
        f'DUSK KNIGHT: THE RUNNER\'S THROWN KNIFE (TAKE 1) BESIDE THE QUARREL ON THE LEG, ON TWO OTHER FLOORS. A SHEET BEFORE IT IS WIRED: THE KNIFE IS IN NO PACK OF THE GAME. main {main_sha}. A working picture: Brandon has not seen it.',
        sp.LINE,
        'WHAT IT IS: the fault I named UNKNOWN on the knife\'s first sheet (FX 42): a bright steel blade with a pale streak on a pale floor. The same leg, the same script, the same trial pack, on the floors of two more levels (named in each band); the Fox\'s lanes are stand-ins of the dev page told as the rules lay them; the Runner does not stand on these levels in the game: the floors are borrowed for their light alone.',
        f'MEASURED on the drawn stills by this script (assets-src/fx-knife/knife_sheet.py --floors; figures in proof/knife-floors-measured.json): every still with a piece unlike the lanes alone; the knife\'s still unlike the quarrel\'s at every share; the four shares of each unlike one another; the lanes alone the same picture in both runs; the pieces\' own pixels about the place the page said at worst {worst:.1f} px (0 wanted). HOW FAR EACH PIECE STANDS FROM THE FLOOR UNDER IT (its own pixels on the look that lays the pieces alone, against the same pixels with no piece, luminance of 255, the mean of the four shares): ' + '; '.join(said) + '.',
        'WHAT A FRESH EYE WOULD FAULT and MY PICK: written under the figures in the report (work/reports/effects_painter.md, FX 44) after the sheet was looked at; the sheet itself says only what was measured.',
    ]
    f, small = sp.font(22), sp.font(15)
    probe = ImageDraw.Draw(Image.new('RGB', (W, 10)))
    hh = PAD
    for i, t in enumerate(head_lines):
        hh = sp.wrapped(probe, (PAD, hh), t, f if i == 0 else small, INK, W - 2 * PAD, 26 if i == 0 else 19) + 6
    head = Image.new('RGB', (W, hh + 6), BG); d = ImageDraw.Draw(head); y = PAD
    for i, t in enumerate(head_lines):
        y = sp.wrapped(d, (PAD, y), t, f if i == 0 else small, INK if i < 2 else DIM, W - 2 * PAD, 26 if i == 0 else 19) + 6
    im, ends = sheet.image(head)
    json.dump(proof, open(os.path.join(HERE, 'proof', 'knife-floors-measured.json'), 'w'), indent=1)
    names = write_sheet(im, os.path.join(HERE, 'proof'), f'Dusk Knight - TAKE the Runners thrown knife beside the quarrel on the leg on two other floors, four shares, 100 and 300 percent, wide and upright phone, how far each stands off the floor measured - main {main_sha}', ends)
    for s_ in said:
        print(s_)
    print(names)


def main():
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    # a fourth word names the floor (`--floors`: the same leg on other floors; the straight flight alone, no band of the takes)
    floors = '--floors' in sys.argv
    wins = [(a.split(':') + [''])[:4] for a in sys.argv[1:] if a.count(':') >= 2]
    sheet, proof = Sheet(), {'main': main_sha, 'windows': {}}
    for window, fq, fk, floor in wins:
        key = window + (' ' + floor if floor else '')
        P = proof['windows'][key] = {'window': window}
        name = sp.NAMES[window] + (', ' + floor.upper() if floor else '')
        F = {'quarrel': facts_of(fq, 'strays', window), 'knife': facts_of(fk, 'strays', window)}
        k = F['quarrel'][0]['pxPerL']; P['pxPerL'] = k
        assert F['knife'][0]['pxPerL'] == k
        for word in (('straight',) if floors else ('straight', 'turned')):
            S, PC, LN = {}, {}, {}
            for sh in SHARES:
                lanes = {p: still(folder, F[p], f'leg-{word}-s{sh}-lanes')[1] for p, folder in (('quarrel', fq), ('knife', fk))}
                # the two runs stand on the same ground: the lanes alone are the same picture in both
                assert (lanes['quarrel'] == lanes['knife']).all(), (window, word, sh, 'the two runs do not stand on the same picture')
                LN[sh] = lanes['quarrel']
                for p, folder in (('quarrel', fq), ('knife', fk)):
                    S[(p, sh)] = still(folder, F[p], f'leg-{word}-s{sh}-both')
                    assert (S[(p, sh)][1] != LN[sh]).any(), (window, word, sh, p, 'no piece drawn')
                    if word == 'straight':
                        PC[(p, sh)] = still(folder, F[p], f'leg-{word}-s{sh}-pieces')
                        assert (PC[(p, sh)][1] != LN[sh]).any() and (PC[(p, sh)][1] != S[(p, sh)][1]).any(), (window, sh, p, 'the piece alone is not drawn or is the look both')
                assert (S[('quarrel', sh)][1] != S[('knife', sh)][1]).any(), (window, word, sh, 'the knife is the quarrel')
                if floors and word == 'straight':
                    # HOW FAR EACH PIECE STANDS FROM THE FLOOR UNDER IT: the pieces' own pixels (the look that lays them alone)
                    # against the same pixels of the lanes alone, in luminance (0 to 255); and the floor's own middle luminance there
                    for p in ('quarrel', 'knife'):
                        f, a = PC[(p, sh)]; l = leg_of(f)
                        mx = sum(kn['middlePx'][0] for kn in l['knives']) / len(l['knives']); my = sum(kn['middlePx'][1] for kn in l['knives']) / len(l['knives'])
                        got = pieces_px(a, LN[sh], mx, my, l['piecePx'][0] + 30, l['count'])
                        xs, ys = (got[0] - 0.5).astype(int), (got[1] - 0.5).astype(int)
                        la = a[ys, xs].astype(float) @ LUM; lb = LN[sh][ys, xs].astype(float) @ LUM
                        P.setdefault('offTheFloor', {}).setdefault(p, {})[sh] = {'px': int(len(xs)), 'floorLumMiddle': round(float(np.median(lb)), 1), 'lumOffMean': round(float(np.abs(la - lb).mean()), 1), 'lumOffMiddle': round(float(np.median(np.abs(la - lb))), 1),
                                                                                    'pxUnderTen': int((np.abs(la - lb) < 10).sum())}
                assert leg_of(S[('knife', sh)][0])['piece'] == 'fx-knife/knife' and leg_of(S[('quarrel', sh)][0])['piece'] == 'fx-quarrel/quarrel', 'the page did not lay the piece asked'
            for p, _ in PIECES:
                for i, a in enumerate(SHARES):
                    for b in SHARES[i + 1:]:
                        assert (S[(p, a)][1] != S[(p, b)][1]).any(), (window, word, p, a, b, 'two shares alike')
            R = {}
            for p, _ in PIECES:
                rows = []
                for sh in SHARES:
                    f, a = PC[(p, sh)] if word == 'straight' else S[(p, sh)]
                    l = leg_of(f); lanes = LN[sh]
                    mx = sum(kn['middlePx'][0] for kn in l['knives']) / len(l['knives']); my = sum(kn['middlePx'][1] for kn in l['knives']) / len(l['knives'])
                    way = l['knives'][0]['way']
                    got = pieces_px(a, lanes, mx, my, l['piecePx'][0] * (1 if word == 'straight' else 0.75) + 30, l['count'])
                    assert got is not None, (window, word, sh, p, 'no piece found')
                    if word == 'turned':
                        ux, uy = math.cos(way), math.sin(way)
                        al = (got[0] - mx) * ux + (got[1] - my) * uy
                        keep = al > -l['piecePx'][0] / 2 - 1.5
                        got = (got[0][keep], got[1][keep])
                    length, breadth, off_al, off_ac = along(got[0], got[1], mx, my, way)
                    row = {'share': float(sh), 'piecesPx': int(len(got[0])), 'lengthPx': round(length, 1), 'breadthPx': round(breadth, 1), 'offAlongPx': round(off_al, 1), 'offAcrossPx': round(off_ac, 1)}
                    if sh == '1':
                        ux, uy = math.cos(way), math.sin(way); rx, ry = l['rootPx'][0], l['rootPx'][1] - l['flightPx']
                        al, ac = (got[0] - rx) * ux + (got[1] - ry) * uy, -(got[0] - rx) * uy + (got[1] - ry) * ux
                        row['offRootPx'] = [round(float(al.max() + al.min()) / 2, 1), round(float(ac.max() + ac.min()) / 2, 1)]
                        assert abs(length - l['piecePx'][0]) <= 4 and breadth <= l['piecePx'][1] + 4 and max(abs(v) for v in row['offRootPx']) <= 3, (window, word, p, row, l['piecePx'])
                    assert abs(off_al) <= 3 and abs(off_ac) <= 3, (window, word, p, row)
                    rows.append(row)
                l0 = leg_of(S[(p, '0.5')][0])
                R[p] = {'piece': l0['piece'], 'piecePx': l0['piecePx'], 'legPx': l0['legPx'], 'legTicks': l0['legTicks'], 'lanePx': l0['widePx'], 'flightPx': l0['flightPx'], 'shares': rows}
            # the knife's paint against the quarrel's on the release tick (the pieces alone, the three on one point)
            if word == 'straight':
                R['paintKnifeOfQuarrel'] = round(R['knife']['shares'][-1]['piecesPx'] / R['quarrel']['shares'][-1]['piecesPx'], 2)
            P[word] = R
            l0 = leg_of(S[('knife', '0.5')][0]); cx, cy, w, h = view_box(l0)
            # four tiles a row: the view is cut to TILE_W about the middle of the leg where it is broader
            if w > TILE_W:
                cx, w = (l0['handPx'][0] + l0['rootPx'][0]) / 2, TILE_W
            how = 'THE FOX FLED STRAIGHT AWAY FROM HIS AIM' if word == 'straight' else 'THE FOX FLED A RADIAN OFF STRAIGHT AWAY (the pieces turn on the root)'
            if word == 'straight':
                tiles = []
                for p, label in PIECES:
                    for r, sh in zip(R[p]['shares'], SHARES):
                        said = f'{label}, share {sh} of the leg, 100 percent. Its own pixels about the place the page said: {r["offAlongPx"]:+.1f} px along, {r["offAcrossPx"]:+.1f} px across (0 wanted)'
                        if sh == '1':
                            said += f'; THE RELEASE: the three on one point, their box {r["lengthPx"]:.0f} x {r["breadthPx"]:.0f} px for the pack\'s piece {R[p]["piecePx"][0]:.1f} x {R[p]["piecePx"][1]:.1f}; their middle off the root at the flight\'s height {r["offRootPx"][0]:+.1f}, {r["offRootPx"][1]:+.1f} px (0 wanted)'
                        tiles.append((marked(S[(p, sh)][1], leg_of(S[(p, sh)][0]), cx, cy, w, h) if sh == '0.2' else crop(S[(p, sh)][1], cx, cy, w, h, 1), said + ('. THE SCRIPT\'S OWN MARKS on this tile (not in the game): cyan ring: where the Fox would stand (no body is painted for him); cyan cross: the hand; yellow cross: the root.' if sh == '0.2' else '.')))
                sheet.band(f'{name}: THE LEG AT 100 PERCENT, LOOK "both", {how}: the quarrel above, the knife below',
                           f'The three lanes of kit card R2 in their tell (drawn by the scene, each {l0["widePx"]:.0f} px broad); the leg {l0["legPx"]:.0f} px flown in {l0["legTicks"]} ticks. The same tick, the same places; the piece alone differs. PROVED unlike, still by still: each against the lanes alone, the knife against the quarrel at every share, the four shares of each against one another. On the release tick the knife lays {R["paintKnifeOfQuarrel"]:.2f} times the quarrel\'s pixels (the pieces alone, MEASURED).',
                           tiles, per=4)
            z = 3; zt = []
            for p, label in PIECES:
                for sh in SHARES:
                    l = leg_of(S[(p, sh)][0])
                    mx = sum(kn['middlePx'][0] for kn in l['knives']) / 3; my = sum(kn['groundPx'][1] + kn['middlePx'][1] for kn in l['knives']) / 6
                    zt.append((crop(S[(p, sh)][1], mx - math.cos(l['knives'][0]['way']) * 30, my - math.sin(l['knives'][0]['way']) * 30, TILE_W // z, 120, z), f'{label}, share {sh}, {z * 100} percent'))
            if floors:
                o = P['offTheFloor']
                zt = [(im, cap + f'. On the picture under it (the floor, and the lane where it lies over it; middle luminance {o[p][sh]["floorLumMiddle"]:.0f} of 255) the piece\'s own pixels stand off it by {o[p][sh]["lumOffMean"]:.0f} in the mean, {o[p][sh]["lumOffMiddle"]:.0f} in the middle; {o[p][sh]["pxUnderTen"]} of {o[p][sh]["px"]} px by less than ten.') for (im, cap), (p, sh) in zip(zt, [(p, sh) for p, _ in PIECES for sh in SHARES])]
            sheet.band(f'{name}: THE SAME AT {z * 100} PERCENT' + ('' if word == 'straight' else f', {how}'), 'The quarrel above, the knife below; the stills of the band above, cut about the pieces.' if word == 'straight' else 'The quarrel above, the knife below, look "both"; PROVED unlike as above; the place measured after the streak\'s pixels behind the pieces are left out.', zt, per=4)
    if floors:
        return floors_end(sheet, proof, wins, main_sha)
    # THE TAKES at their own shape, on a flat ground of the script's (the tool's files read, never written)
    takes = [(on_ground(os.path.join(HERE, 'original', 't1_knife_leaf.png'), 150), 'TAKE 1, KEPT (my pick): a ring pommel of worn brass, a grip bound in the Fox\'s teal, a stub of a brass guard, a broad leaf blade of bright steel. The tool\'s file scaled by this script onto a flat ground of the script\'s own.'),
             (on_ground(os.path.join(HERE, 'original', 't2_knife_kite.png'), 150), 'TAKE 2, NOT KEPT: one piece of blued iron, a leather thong, bright ground edges. At the size it is drawn its dark flat reads as an arrowhead or a spear\'s head.'),
             (on_ground(os.path.join(ROOT, 'assets-src', 'fx-quarrel', 'original', 't1_quarrel.png'), 110), 'THE QUARREL that stands in today (fx-quarrel take 1, in the game\'s pack), for the shapes side by side.')]
    sheet.band('THE TWO TAKES MADE (of three allowed) AND THE QUARREL, at their own shape, not at the game\'s size', 'Both takes: gpt_image_2_6_flare named in the call; passed in: approved EN5 whole (for the painted style and the Fox\'s colours) and the kept quarrel take (for the layout). Danger colour: 0 px in the window on both (research/round6/tools/danger_check.py, MEASURED).', takes, per=3)
    w0 = proof['windows'][wins[0][0]]
    worst = max(max(abs(r['offAlongPx']), abs(r['offAcrossPx'])) for Pw in proof['windows'].values() for wd in ('straight', 'turned') for p, _ in PIECES for r in Pw[wd][p]['shares'])
    worst_root = max(max(abs(v) for v in Pw[wd][p]['shares'][-1]['offRootPx']) for Pw in proof['windows'].values() for wd in ('straight', 'turned') for p, _ in PIECES)
    sizes = '; '.join(f'{sp.NAMES[w]}: the knife {Pw["straight"]["knife"]["shares"][-1]["lengthPx"]:.0f} x {Pw["straight"]["knife"]["shares"][-1]["breadthPx"]:.0f} px drawn for the pack\'s {Pw["straight"]["knife"]["piecePx"][0]:.1f} x {Pw["straight"]["knife"]["piecePx"][1]:.1f}, the quarrel {Pw["straight"]["quarrel"]["shares"][-1]["lengthPx"]:.0f} x {Pw["straight"]["quarrel"]["shares"][-1]["breadthPx"]:.0f} for {Pw["straight"]["quarrel"]["piecePx"][0]:.1f} x {Pw["straight"]["quarrel"]["piecePx"][1]:.1f}, the knife {Pw["straight"]["paintKnifeOfQuarrel"]:.2f} times the quarrel\'s pixels, a lane {Pw["straight"]["knife"]["lanePx"]:.0f} px broad' for w, Pw in proof['windows'].items())
    head_lines = [
        f'DUSK KNIGHT: THE RUNNER\'S THROWN KNIFE, A TAKE, BESIDE THE QUARREL ON THE LEG (KNIFE FLICK, KIT CARD R2). A SHEET BEFORE IT IS WIRED: THE KNIFE IS IN NO PACK OF THE GAME. main {main_sha}. A working picture: Brandon has not seen it.',
        sp.LINE,
        'WHAT IT IS: the lead\'s leave of Dec 5, 3:14 PM MT ("up to THREE takes of a thrown knife and keep one, a sheet to me before it is wired (the knife beside the quarrel on the leg, wide and upright, 100 and 300 percent)"). TWO takes were made, the third not spent; take 1 is my pick. The knife lies in a TRIAL pack of a side tree (assets-src/fx-knife/part.waits.json copied to part.json there); it takes the whole of the setting shot_body_max_len_L as the quarrel does (PICK K1, game-plan/BALANCE-feel.md l.202: "a painted missile is at most `shot_body_max_len_L` long"). The leg is the build of FX 41 as it stands (the look "both": the piece, its shadow, its pale streak; no line of a shot about it); the game lays the quarrel until the knife is ruled and packed.',
        f'MEASURED on the drawn stills by this script (assets-src/fx-knife/knife_sheet.py; figures in proof/knife-measured.json), {", ".join(w for w, _, _, _ in wins)}: every still with a piece unlike the lanes alone; the knife\'s still unlike the quarrel\'s at every share, straight and turned; the four shares of each unlike one another; the lanes alone the same picture in both runs. THE PLACE: the pieces\' own pixels about the place the page said, at worst {worst:.1f} px (0 wanted); on the release tick their middle off the root at the flight\'s height at worst {worst_root:.1f} px (0 wanted). THE SIZE on the release tick (the three on one point): {sizes}.',
        'WHAT A FRESH EYE WOULD FAULT, by the kinds of kit/FAULTS.md, no number given: (1) ONE THING READS AS ANOTHER: at 100 percent the knife is a pale spindle with a dark butt: a blade, but the ring, the binding and the guard are not seen as such; three of them close on one another read as one pale bundle near the hand and on the root. (2) DOES NOT MATCH THE APPROVED PICTURE: approved EN5-3 shows the Fox with no knife at all: the knife\'s shape is mine (his teal and his brass alone are of the picture). (3) BLURRY WHERE IT SHOULD BE SHARP: the ridge, the nicks and the cord of the take are lost at the size drawn. (4) LIGHT THAT DOES NOT AGREE: the blade\'s highlight is painted along one edge and turns with the piece (lit from below when it flies to the left). (5) THE PICTURE HIDES THE PLAY: UNKNOWN on a pale floor: these stills stand on one floor (level 1.5\'s); a bright steel blade with a pale streak on the palest floor is not shown here, and the quarrel\'s brown would stand out there where steel may not. (6) MOTION THAT STUTTERS OR FLOATS: unchanged from the leg\'s sheet: a knife thrown hard would spin; these fly point first, as the plan\'s painted missile does.',
        'MY PICK: TAKE 1, wired as the leg\'s piece in place of the quarrel (the leg only: the Fox\'s shots IN the lanes stay the scene\'s and the plan\'s painted missile with its two lines). NOT DONE and what it waits on: the lead\'s yes; ONE frame more for the common pack (the sheets builder\'s count after it is asked before any hand-in; the pack is his to commit); then part.waits.json becomes part.json and LEG_PIECE names fx-knife/knife, with the quarrel kept as the piece where a pack holds no knife. No third take is asked.',
    ]
    f, small = sp.font(22), sp.font(15)
    probe = ImageDraw.Draw(Image.new('RGB', (W, 10)))
    hh = PAD
    for i, t in enumerate(head_lines):
        hh = sp.wrapped(probe, (PAD, hh), t, f if i == 0 else small, INK, W - 2 * PAD, 26 if i == 0 else 19) + 6
    head = Image.new('RGB', (W, hh + 6), BG); d = ImageDraw.Draw(head); y = PAD
    for i, t in enumerate(head_lines):
        y = sp.wrapped(d, (PAD, y), t, f if i == 0 else small, INK if i < 2 else DIM, W - 2 * PAD, 26 if i == 0 else 19) + 6
    im, ends = sheet.image(head)
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    json.dump(proof, open(os.path.join(HERE, 'proof', 'knife-measured.json'), 'w'), indent=1)
    names = write_sheet(im, os.path.join(HERE, 'proof'), f'Dusk Knight - TAKE the Runners thrown knife beside the quarrel on the leg, four shares, straight and turned, 100 and 300 percent, wide and upright phone - main {main_sha}', ends)
    for w, Pw in proof['windows'].items():
        for wd in ('straight', 'turned'):
            for p, _ in PIECES:
                print(w, wd, p, Pw[wd][p]['piecePx'], [(r['share'], r['offAlongPx'], r['offAcrossPx'], r['lengthPx'], r['breadthPx'], r.get('offRootPx')) for r in Pw[wd][p]['shares']])
        print(w, 'paint knife of quarrel', Pw['straight']['paintKnifeOfQuarrel'])
    print(names)


if __name__ == '__main__':
    main()
