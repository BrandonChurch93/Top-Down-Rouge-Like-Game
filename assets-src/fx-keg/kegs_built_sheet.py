#!/usr/bin/env python3
"""THE POWDER-BADGER'S KEGS AS BUILT, BY THE GAME'S OWN PAINTERS: LOB, SET, BLAST AND ROLL. A SHEET BEFORE THE HAND-IN.
(The lead, Dec 5, 2026, 9:10 AM MT: "lob and blast built at T49 ON THE NEW STANDING KEG ... THE BLAST, for that build,
your own two faults: the splinters turned and mirrored by the blasts own id so that two blasts side by side are never
the same picture; and the flash: say at the build whether a powder flash can be had from pieces you hold (no take) or
stays the steel spark as a named row"; 9:29 AM: "the rolling keg a quarter larger than the standing one ... WITH ONE
BOUND: its drawn breadth is never broader than the breadth the rules hurt with on its way"; 11:15 AM: "then the kegs,
a sheet before each build".)

The stills (src/world/effects/dev/still.mjs; the kegs laid by src/world/effects/kegs.ts, kegPainter, on items shaped
as the scene will hand them: the kind `burst`, the looks `keg_lob`, `keg_set`, `keg_blast`, `keg_roll`):
    node src/world/effects/dev/still.mjs --level 1.5 --windows <w> --packed <pack> --kegsbuilt 450 --out out/work/<folder>
    node src/world/effects/dev/still.mjs --level 1.5 --windows <w> --packed <pack> --kegsride <ticks> --kegsby game --out out/work/<folder>
then
    python3 assets-src/fx-keg/kegs_built_sheet.py --main <main's short sha> wide:<built folder>:<ride folder> phoneUpright:<built folder>:<ride folder>

THE SCRIPT PROVES on the drawn stills, before it writes (it stops where a check fails):
  - every still with kegs is unlike its still without (not equal pixel for pixel);
  - THE LOB and THE SET: each keg's own picture (the changed pixels of `lob-alone` against `lob-rings`) is measured,
    its middle against the place the page said (0 wanted) and its size against the frame's own times its scale;
  - THE BLAST: the two neighbouring ids laid on ONE spot at the same age are unlike pixel for pixel at every age (what
    is unlike is the id's doing alone), and their own shapes (the pixels unlike the bare still) are unlike, and unlike
    when one is mirrored too (not one picture flipped);
  - THE FLASH: the three flashes are unlike each other and each unlike the still without, and the built one's reach
    (its pixels unlike the still without) is no broader than the ring;
  - THE ROLL: on each of sixteen ways the keg's own picture (`roll-alone` against `bare`) is measured ACROSS ITS WAY and
    is no broader than the lane the rules hurt with (the same name the rules read: kit card Bo2, Tell, wide_L; here
    from the page's own word `laneWidePx`), and its reach from the lane's middle line is said;
  - THE REAL FIGHT: the rolling keg's own picture lies behind the rules' front point (its foremost reach along the way,
    measured, against the front point the page said).
Nothing of the game is typed here. Writes proof/kegs-built-measured.json and the sheet (JPEG, each part under 3,000,000 B).
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-quarrel')); sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-rings'))
import sheet_proof as sp
from sheet_file import write_sheet

W = 2000
PAD, BG, INK, DIM = sp.PAD, sp.BG, sp.INK, sp.DIM
WARN = (255, 190, 90)


def facts_of(folder, name, window):
    return json.load(open(os.path.join(ROOT, 'out', 'work', folder, f'{name}-{window}.json')))


def still(folder, facts, what, tick=None):
    f = next(x for x in facts if x['what'] == what and (tick is None or x['tick'] == tick))
    return f, np.asarray(Image.open(os.path.join(ROOT, 'out', 'work', folder, f['file'])).convert('RGB'))


def crop(arr, cx, cy, w, h, zoom=1):
    H, Wd = arr.shape[:2]
    x0, y0 = int(round(cx - w / 2)), int(round(cy - h / 2))
    x0, y0 = max(0, min(Wd - w, x0)), max(0, min(H - h, y0))
    im = Image.fromarray(arr[y0:y0 + h, x0:x0 + w])
    return im.resize((im.width * zoom, im.height * zoom), Image.NEAREST) if zoom != 1 else im


def own(a, b, cx, cy, half):
    """The pixels of `a` unlike `b` inside a box about (cx, cy): their places (x, y of the pixels' middles) or None."""
    H, Wd = a.shape[:2]
    x0, x1 = int(max(cx - half, 0)), int(min(cx + half + 1, Wd)); y0, y1 = int(max(cy - half, 0)), int(min(cy + half + 1, H))
    ys, xs = np.nonzero((a[y0:y1, x0:x1] != b[y0:y1, x0:x1]).any(axis=2))
    return (xs + x0 + 0.5, ys + y0 + 0.5) if len(xs) else None


def along(xs, ys, cx, cy, rot):
    """The reach of a set of pixels along and across a turned axis through (cx, cy): (length, breadth, middle off along, middle off across)."""
    ux, uy = math.cos(rot), math.sin(rot)
    px, py = xs - cx, ys - cy
    al, ac = px * ux + py * uy, -px * uy + py * ux
    return float(al.max() - al.min()) + 1, float(ac.max() - ac.min()) + 1, float(al.max() + al.min()) / 2, float(ac.max() + ac.min()) / 2


class Sheet:
    def __init__(self):
        self.rows = []      # (image, caption lines)

    def band(self, title, text, tiles, warn=None, per=0):
        """A band: a title, a text, then tiles (image, caption) laid left to right, wrapped."""
        f, small = sp.font(20), sp.font(14)
        probe = ImageDraw.Draw(Image.new('RGB', (W, 10)))
        lines_h = sp.wrapped(probe, (0, 0), text, small, DIM, W - 2 * PAD, 18)
        warn_h = sp.wrapped(probe, (0, 0), warn, small, WARN, W - 2 * PAD, 18) if warn else 0
        # lay the tiles
        x, y, row_h, places = PAD, 0, 0, []
        for n, (im, cap) in enumerate(tiles):
            cap_h = sp.wrapped(probe, (0, 0), cap, small, DIM, max(im.width, 120), 17) if cap else 0
            if x > PAD and (x + im.width > W - PAD or (per and n % per == 0)):
                x, y, row_h = PAD, y + row_h + 10, 0
            places.append((x, y, im, cap))
            x += max(im.width, 120) + 10; row_h = max(row_h, im.height + 4 + cap_h)
        tiles_h = y + row_h
        out = Image.new('RGB', (W, 34 + lines_h + warn_h + 8 + tiles_h + PAD), BG)
        d = ImageDraw.Draw(out)
        d.text((PAD, 6), title, font=f, fill=INK)
        yy = sp.wrapped(d, (PAD, 34), text, small, DIM, W - 2 * PAD, 18)
        if warn:
            yy = sp.wrapped(d, (PAD, yy), warn, small, WARN, W - 2 * PAD, 18)
        for (tx, ty, im, cap) in places:
            out.paste(im, (tx, yy + 8 + ty))
            if cap:
                sp.wrapped(d, (tx, yy + 8 + ty + im.height + 4), cap, small, DIM, max(im.width, 120), 17)
        self.rows.append(out)

    def image(self, head):
        h = sum(r.height for r in self.rows) + head.height
        out = Image.new('RGB', (W, h), BG)
        out.paste(head, (0, 0)); y = head.height; ends = [y]
        for r in self.rows:
            out.paste(r, (0, y)); y += r.height; ends.append(y)
        return out, ends


def main():
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    wins = [a.split(':') for a in sys.argv[1:] if ':' in a]
    sheet, proof = Sheet(), {'main': main_sha, 'windows': {}}
    faults = []
    for window, built, ride in wins:
        P = proof['windows'][window] = {}
        name = sp.NAMES[window]
        F = facts_of(built, 'kegsbuilt', window)
        k = F[0]['pxPerL']
        fb, bare = still(built, F, 'bare')
        P['pxPerL'] = k
        # ---- THE LOB AND THE SET ------------------------------------------------------------------------------------
        fr, rings = still(built, F, 'lob-rings'); fl, lob = still(built, F, 'lob'); fa, alone = still(built, F, 'lob-alone')
        assert (lob != rings).any() and (alone != rings).any() and (lob != alone).any(), (window, 'lob')
        kw, kh = fl['laid']['kegPx']
        tiles, said = [], []
        for t in fl['laid']['things']:
            if t['what'] == 'lob':
                cx, cy = t['kegPx']; sc, rot = t['scale'], t['turn']
                got = own(alone, rings, cx, cy, max(kw, kh) * sc * 0.75 + 3)
                assert got is not None, (window, 'no keg in the air at', t['kegPx'])
                # the standing picture turned by `turn`: its own breadth along the turned x axis, its height across it
                mw, mh, oa, oc = along(got[0], got[1], cx, cy, rot)
                m = {'share': t['share'], 'saidPx': [cx, cy], 'saidSizePx': [round(kw * sc, 1), round(kh * sc, 1)], 'measuredSizePx': [round(mw, 1), round(mh, 1)],
                     'sizeOffPx': [round(mw - kw * sc, 1), round(mh - kh * sc, 1)], 'middleOffPx': [round(oa, 1), round(oc, 1)], 'heightPx': t['heightPx'], 'scale': sc}
                assert abs(oa) <= 1.5 and abs(oc) <= 1.5, (window, 'a keg in the air is not where the page said', m)
                assert abs(m['sizeOffPx'][0]) <= 2.5 and abs(m['sizeOffPx'][1]) <= 2.5, (window, 'a keg in the air is not the size the page said', m)
                said.append(m)
                tiles.append((crop(lob, cx, cy + 20, 110, 130, 3), f'{t["share"]:.2f} of the tell: {mw:.0f}x{mh:.0f} px (said {kw * sc:.0f}x{kh * sc:.0f}), middle off {oa:+.1f}, {oc:+.1f} px (0 wanted), {t["heightPx"]:.0f} px up'))
            if t['what'] == 'set':
                gx, gy = t['groundPx']
                got = own(alone, rings, gx, gy - kh / 2, max(kw, kh) * 0.75 + 3)
                assert got is not None, (window, 'no keg set at', t['groundPx'])
                x0, x1, y0, y1 = got[0].min() - 0.5, got[0].max() + 0.5, got[1].min() - 0.5, got[1].max() + 0.5
                m = {'groundPx': [gx, gy], 'saidSizePx': [kw, kh], 'measuredSizePx': [round(x1 - x0, 1), round(y1 - y0, 1)], 'sizeOffPx': [round(x1 - x0 - kw, 1), round(y1 - y0 - kh, 1)],
                     'middleOffAcrossPx': round((x0 + x1) / 2 - gx, 1), 'footUnderGroundPointPx': round(y1 - gy, 1)}
                assert abs(m['sizeOffPx'][0]) <= 1.5 and abs(m['sizeOffPx'][1]) <= 1.5 and abs(m['middleOffAcrossPx']) <= 1.5, (window, 'the set keg', m)
                P['set'] = m
                tiles.append((crop(lob, gx, gy - 8, 110, 130, 3), f'SET on the ground (Powder Ring): {x1 - x0:.0f}x{y1 - y0:.0f} px (the frame {kw:.0f}x{kh:.0f}), middle off {m["middleOffAcrossPx"]:+.1f} px across (0 wanted), its foot {m["footUnderGroundPointPx"]:+.1f} px under the ring\'s middle'))
        P['lob'] = said
        P['lobUnlikePx'] = int((lob != rings).any(axis=2).sum())
        H0, W0 = lob.shape[:2]
        wide_view = Image.fromarray(lob) if W0 <= W - 2 * PAD else Image.fromarray(lob).resize(((W - 2 * PAD), round(H0 * (W - 2 * PAD) / W0)), Image.LANCZOS)
        if window == 'wide':
            sheet.band(f'{name}: THE LOB (keg_lob) AND THE SET KEG (keg_set), the whole window at {100 * wide_view.width / W0:.0f} percent',
                       f'Six kegs in the air at six shares of the tell, thrown from the upper left (the last one landed, its ring live), and one keg set on the ground (upper right). The keg is stand-1 of take 2, turned by its flight; the fuse and its light by code; the shadow on the ring\'s middle grows as it falls. MEASURED: with kegs unlike without on {P["lobUnlikePx"]} px.',
                       [(wide_view, '')])
        sheet.band(f'{name}: each keg at 300 percent', 'MEASURED on the still: each keg\'s own picture (the pixels of `lob-alone` unlike `lob-rings`) along its own turned sides, against the frame\'s size times its scale and the place the page said.', tiles)
        # ---- THE BLAST --------------------------------------------------------------------------------------------
        fbr, brings = still(built, F, 'blast-rings'); fbl, blast = still(built, F, 'blast')
        assert (blast != brings).any(), (window, 'blast')
        things = fbl['laid']['things']
        ids = sorted({t['id'] for t in things})
        assert len(ids) == 2 and ids[1] == ids[0] + 1, ids
        R = things[0]['ringRPx']
        same, tiles = [], []
        ages = sorted({x['what'].split('-a')[1] for x in F if x['what'].startswith('same-')}, key=float)
        cx0, cy0 = W0 / 2, H0 / 2
        half = int(R * 1.5)
        for age in ages:
            (fa1, a1), (fa2, a2) = (still(built, F, f'same-{i}-a{age}') for i in ids)
            t1, t2 = fa1['laid']['things'][0], fa2['laid']['things'][0]
            assert t1['id'] == ids[0] and t2['id'] == ids[1] and t1['agoTicks'] == t2['agoTicks'] and t1['ringPx'] == t2['ringPx'], (t1, t2)
            assert t1['splinters'] != t2['splinters'], 'the two ids say the same splinters'
            b1 = np.asarray(crop(a1, cx0, cy0, 2 * half, 2 * half)); b2 = np.asarray(crop(a2, cx0, cy0, 2 * half, 2 * half))
            unlike = int((b1 != b2).any(axis=2).sum())
            # mirrored: the floor is no mirror of itself, so the two are set against each other by their OWN pixels (those unlike the bare still; the ring's disc is its own mirror)
            b0 = np.asarray(crop(bare, cx0, cy0, 2 * half, 2 * half))
            m1, m2 = (b1 != b0).any(axis=2), (b2 != b0).any(axis=2)
            flipped = int((m1 != m2[:, ::-1]).sum()); shape = int((m1 != m2).sum())
            # under the strike the ring's own disc holds every pixel of both: the shapes can be one there, the pictures not
            assert unlike > 0 and (t1['agoTicks'] < t1['strikeTicks'] or (flipped > 0 and shape > 0)), (window, age, 'two blasts of neighbouring ids are one picture', unlike, shape, flipped)
            same.append({'ageOfLife': float(age), 'agoTicks': t1['agoTicks'], 'lifeTicks': t1['lifeTicks'], 'ids': ids, 'unlikePx': unlike, 'ownPx': [int(m1.sum()), int(m2.sum())], 'ownShapesUnlikePx': shape, 'ownShapesUnlikeWhenOneIsMirroredPx': flipped, 'ofPx': int(4 * half * half)})
            for i, b in zip(ids, (b1, b2)):
                tiles.append((Image.fromarray(b), f'id {i}, tick {t1["agoTicks"]} of {t1["lifeTicks"]}' + (f': unlike its neighbour on {unlike} px; their own shapes unlike on {shape} px, on {flipped} px when one is mirrored' if i == ids[1] else '')))
        P['blastTwoIdsOnOneSpot'] = same
        if window == 'wide':
            sheet.band(f'{name}: THE BLAST (keg_blast), two blasts of neighbouring ids (as two rings of one Keg Lob are) at four ages, the whole window at {100 * wide_view.width / W0:.0f} percent',
                       'Upper row one id, lower row the next, the same ages left to right: the flash (spent with the ring\'s strike), then black smoke and splinters, no fire left behind (the plan, ENEMIES-bosses.md l.379). The ring under the first is the rules\' own strike.',
                       [(Image.fromarray(blast).resize(wide_view.size, Image.LANCZOS) if wide_view.size != (W0, H0) else Image.fromarray(blast), '')])
        sheet.band(f'{name}: THE TWO IDS ON ONE SPOT, 100 percent', f'MEASURED: the blast of id {ids[0]} and of id {ids[1]} laid on the same spot at the same tick are unlike at every age, and unlike when one is mirrored (not one picture flipped): ' + '; '.join(f'tick {s["agoTicks"]}: {s["unlikePx"]} px, own shapes {s["ownShapesUnlikePx"]} px, mirrored {s["ownShapesUnlikeWhenOneIsMirroredPx"]} px' for s in same) + f' of {same[0]["ofPx"]} px each (own shape: the pixels unlike the bare still). The splinters and the smoke are turned and mirrored by the blast\'s own id.', tiles, per=4)
        # ---- THE FLASH --------------------------------------------------------------------------------------------
        ffr, frings = still(built, F, 'flash-rings')
        fl3 = {n: still(built, F, f'flash-{n}') for n in ('warm', 'steel', 'fire')}
        assert [fl3[n][0]['flashBy'] for n in ('warm', 'steel', 'fire')] == ['warm', 'steel', 'fire'], [fl3[n][0]['flashBy'] for n in fl3]
        fm, tiles = {}, [(crop(frings, cx0, cy0, 2 * half, 2 * half, 2), 'without: the ring at its strike')]
        for n in ('warm', 'steel', 'fire'):
            a = fl3[n][1]
            assert (a != frings).any(), (window, n)
            got = own(a, frings, cx0, cy0, half)
            fm[n] = {'unlikeWithoutPx': int(len(got[0])), 'reachPx': [round(float(got[0].max() - got[0].min()) + 1, 1), round(float(got[1].max() - got[1].min()) + 1, 1)], 'ringAcrossPx': 2 * R}
        # the built flash stays inside the ring (a pixel of the ring's own line allowed)
        assert max(fm['warm']['reachPx']) <= 2 * R + 1, (window, 'the built flash reaches past the ring', fm['warm'])
        for x, y in (('warm', 'steel'), ('warm', 'fire'), ('steel', 'fire')):
            u = int((fl3[x][1] != fl3[y][1]).any(axis=2).sum())
            assert u > 0, (window, x, y)
            fm[f'{x} unlike {y} px'] = u
        P['flash'] = fm
        label = {'warm': 'A, MY PICK, BUILT: the steel spark over the code\'s own glow in the fuse\'s two colours. No take.', 'steel': 'B: the steel spark alone (the sheets\' draft): a white, cold middle; a blade\'s spark made large.', 'fire': 'C: the Fireball\'s blast: the knight\'s own weapon\'s picture on an enemy\'s keg.'}
        for n in ('warm', 'steel', 'fire'):
            tiles.append((crop(fl3[n][1], cx0, cy0, 2 * half, 2 * half, 2), f'{label[n]} Reach {fm[n]["reachPx"][0]:.0f}x{fm[n]["reachPx"][1]:.0f} px of the ring\'s {2 * R:.0f}.'))
        t0 = fl3['warm'][0]['laid']['things'][0]
        sheet.band(f'{name}: THE FLASH, tick {t0["agoTicks"]} of the strike\'s {t0["strikeTicks"]}, 200 percent',
                   f'The lead\'s question: "say at the build whether a powder flash can be had from pieces you hold (no take) or stays the steel spark as a named row". MY ANSWER: A, had with no take. MEASURED: A unlike B on {fm["warm unlike steel px"]} px, A unlike C on {fm["warm unlike fire px"]} px, B unlike C on {fm["steel unlike fire px"]} px. The knight under it is the page\'s rider, not a hit.', tiles)
        # ---- THE ROLL ---------------------------------------------------------------------------------------------
        fro, roll = still(built, F, 'roll'); fra, ralone = still(built, F, 'roll-alone')
        assert (roll != bare).any() and (ralone != bare).any() and (roll != ralone).any(), (window, 'roll')
        rolls, tiles = [], []
        for t in fro['laid']['things']:
            mx, my = t['middlePx']; fx, fy = t['frontPx']; way = t['way']; lane = t['laneWidePx']
            got = own(ralone, bare, mx, my, max(t['sizePx']) * 0.75 + 3)
            assert got is not None, (window, 'no rolling keg at', t['middlePx'])
            # across its way: the lane's own cross axis through the front point
            ln, br, oa, oc = along(got[0], got[1], fx, fy, way)
            reach = max(abs(oc - br / 2), abs(oc + br / 2))          # the farthest of its pixels from the lane's middle line
            fore = oa + ln / 2                                       # its foremost pixel past the front point (under 0: behind it)
            pw, ph, pa, pc = along(got[0], got[1], mx, my, t['turn'])
            m = {'wayDeg': round(math.degrees(way), 1), 'frame': t['frame'], 'view': t['view'], 'scale': t['scale'], 'saidSizePx': t['sizePx'], 'measuredSizePx': [round(pw, 1), round(ph, 1)],
                 'middleOffPx': [round(pa, 1), round(pc, 1)], 'breadthAcrossWayPx': round(br, 1), 'laneWidePx': lane, 'breadthOfLane': round(br / lane, 3),
                 'farthestFromLaneMiddlePx': round(reach, 1), 'laneHalfPx': lane / 2, 'foremostPastFrontPx': round(fore, 1)}
            assert br <= lane, (window, 'THE BOUND IS BROKEN: the rolling keg is broader across its way than the lane the rules hurt with', m)
            assert abs(pa) <= 1.5 and abs(pc) <= 1.5 and abs(pw - t['sizePx'][0]) <= 2.5 and abs(ph - t['sizePx'][1]) <= 2.5, (window, 'a rolling keg is not where or what the page said', m)
            rolls.append(m)
            tiles.append((crop(roll, mx, my + 4, 76, 76, 3), f'{m["wayDeg"]:.1f} deg, {t["view"]} on, {t["frame"].split("/")[1]}: {br:.0f} px across its way of the lane\'s {lane:.0f}; farthest {reach:.0f} px from its middle line'))
        worst = max(rolls, key=lambda m: m['breadthAcrossWayPx']); far = max(rolls, key=lambda m: m['farthestFromLaneMiddlePx'])
        stand_w = fl['laid']['kegPx'][0]
        P['roll'] = {'ways': rolls, 'broadestAcrossWayPx': worst['breadthAcrossWayPx'], 'broadestAtDeg': worst['wayDeg'], 'laneWidePx': worst['laneWidePx'], 'scale': rolls[0]['scale'],
                     'farthestFromLaneMiddlePx': far['farthestFromLaneMiddlePx'], 'farthestAtDeg': far['wayDeg'], 'laneHalfPx': far['laneHalfPx'], 'standingKegPx': fl['laid']['kegPx']}
        assert all(m['scale'] == rolls[0]['scale'] for m in rolls)
        over = far['farthestFromLaneMiddlePx'] - far['laneHalfPx']
        sheet.band(f'{name}: THE ROLLING KEG (keg_roll) ON SIXTEEN WAYS, 300 percent',
                   f'End on where it rolls left or right, side on where it rolls up or down, the ways between by the picture\'s turn; the staves turn by the L rolled; the fuse\'s light on the lid\'s upper rim, no spark over the lid (the lead, 9:29 AM). Drawn {rolls[0]["scale"]:g} times its pictures\' size (a quarter larger than the standing keg, {stand_w:.0f} px broad). THE BOUND, MEASURED on `roll-alone` against `bare`: the broadest across its way is {worst["breadthAcrossWayPx"]:.0f} px at {worst["wayDeg"]:.1f} deg of the lane\'s {worst["laneWidePx"]:.0f} px ({100 * worst["breadthOfLane"]:.0f} percent): the quarter does NOT break the bound. Its farthest pixel from the lane\'s middle line: {far["farthestFromLaneMiddlePx"]:.0f} px at {far["wayDeg"]:.1f} deg of the half lane\'s {far["laneHalfPx"]:.0f} px' + (f' (OVER by {over:.0f} px: the picture stands up from its ground point)' if over > 0 else ' (inside the lane on every way, though the picture stands up from its ground point)') + '.', tiles)
        # ---- THE REAL FIGHT ---------------------------------------------------------------------------------------
        G = facts_of(ride, 'kegsride', window)
        ticks = sorted({x['tick'] for x in G})
        tiles, real = [], []
        for tk in ticks:
            fk, kegs = still(ride, G, 'kegs', tk); f0, b0 = still(ride, G, 'bare', tk); fa0, a0 = still(ride, G, 'alone', tk)
            things = fk['laid']['things']
            if not things:
                continue
            assert (kegs != b0).any(), (window, tk)
            pts = [p for t in things for p in [t.get('ringPx') or t.get('middlePx')] if p]
            cx, cy = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
            row = {'tick': tk, 'things': [t['what'] for t in things], 'unlikeBarePx': int((kegs != b0).any(axis=2).sum())}
            for t in things:
                if t['what'] == 'roll' and t.get('middlePx'):
                    got = own(a0, b0, t['middlePx'][0], t['middlePx'][1], max(t['sizePx']) * 0.75 + 3)
                    assert got is not None, (window, tk, 'no rolling keg drawn')
                    ln, br, oa, oc = along(got[0], got[1], t['frontPx'][0], t['frontPx'][1], t['way'])
                    row['roll'] = {'wayDeg': round(math.degrees(t['way']), 1), 'view': t['view'], 'breadthAcrossWayPx': round(br, 1), 'laneWidePx': t['laneWidePx'], 'foremostPastFrontPx': round(oa + ln / 2, 1), 'hindmostBehindFrontPx': round(-(oa - ln / 2), 1), 'rulesHurt': t['hurts']}
                    assert br <= t['laneWidePx'], (window, tk, row['roll'])
                    assert oa + ln / 2 <= 1.5, (window, tk, 'the rolling keg is drawn ahead of the rules\' front point', row['roll'])
            real.append(row)
            cw, ch = (620, 460) if window == 'wide' else (460, 460)
            cap = f'tick {tk}: ' + ', '.join(sorted({t["what"] for t in things}))
            if 'roll' in row:
                r = row['roll']
                cap += f'. The keg {r["breadthAcrossWayPx"]:.0f} px across its way of the lane\'s {r["laneWidePx"]:.0f}; its foremost pixel {-r["foremostPastFrontPx"]:.0f} px BEHIND the rules\' front point'
            tiles.append((crop(kegs, cx, cy, cw, ch), cap))
        P['realFight'] = real
        sheet.band(f'{name}: IN A REAL FIGHT (the rules\' own rings and lane; the Badger is the page\'s stand-in mark), 100 percent',
                   'The rules\' bag read by the dev page and handed to the game\'s painters as the scene\'s items will be (kegsRide; STATED until the scene hands them at T49). `dropped` is the keg set on the ground by a Powder Ring.', tiles)
    # ---- the head ---------------------------------------------------------------------------------------------------
    w0 = proof['windows'][wins[0][0]]
    head_lines = [
        f'DUSK KNIGHT: THE POWDER-BADGER\'S KEGS AS BUILT (the game\'s own painters, src/world/effects/kegs.ts): LOB, SET, BLAST, ROLL. main {main_sha}. A SHEET BEFORE THE HAND-IN; nothing handed in yet.',
        sp.LINE,
        'What is drawn: the stand-in rings of a dev page and the rings of a real fight; each keg by the game\'s painter on an item shaped as the scene will hand it (kind burst; looks keg_lob, keg_set, keg_blast, keg_roll). Every figure below is MEASURED on the drawn still by this script, which stops where a check fails; the pack is a scratch pack of this branch (fx-keg in land 1\'s pack).',
        'MY OWN FAULTS, by the kinds of kit/FAULTS.md, no number given: (1) READ: in the air the keg is small beside its ring; the eye goes to the ring, the keg is the lesser thing. (2) ONE THING READS AS ANOTHER: the keg set on the ground and land 1\'s food barrel are both small brown casks; the lit fuse is the one mark between them. (3) SEAM: the smoke is two pictures turned and grown; at its largest its edge is soft against a crisp floor. (4) STILL: end on, the staves\' turn is three frames; judged moving at T49, as the lead said. (5) The flash hides what is under it for the strike\'s ticks.',
        'MY PICKS: the flash A (no take); the rolling keg a quarter larger (the bound holds); the lob\'s keg stand-1 turned by its flight. NOT SHOWN: the Great Barrel\'s burst (the giants painter\'s keg; the round after); iPad and the sideways phone; the kegs moving.',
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
    json.dump(proof, open(os.path.join(HERE, 'proof', 'kegs-built-measured.json'), 'w'), indent=1)
    names = write_sheet(im, os.path.join(HERE, 'proof'), f'Dusk Knight - the Powder-Badgers kegs AS BUILT by the games painters, lob, set, blast and roll on sixteen ways with the bound measured, the flash by three pieces, wide and upright phone - main {main_sha}', ends)
    for w, P in proof['windows'].items():
        r = P['roll']
        print(w, 'roll broadest', r['broadestAcrossWayPx'], 'of', r['laneWidePx'], 'farthest', r['farthestFromLaneMiddlePx'], 'of half', r['laneHalfPx'], '| blast', [(s['agoTicks'], s['unlikePx'], s['ownShapesUnlikePx'], s['ownShapesUnlikeWhenOneIsMirroredPx']) for s in P['blastTwoIdsOnOneSpot']], '| flash', {k: v for k, v in P['flash'].items() if 'unlike' in k})
    print(names)


if __name__ == '__main__':
    main()
