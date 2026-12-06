#!/usr/bin/env python3
"""THE RUNNER'S KNIVES ON THEIR LEG FROM THE HAND TO THE ROOT: a DRAFT's sheet, proved. Nothing of it is in the game.

The lead, Dec 5, 2026, 2:30 PM MT: "a shot drawn outside a hazard gets its leg from the hand to the root drawn by
you (his pick a, my yes); ask him for the lane and the root"; 2:40 PM MT: "Next as your list stands: the leg of a
shot outside a hazard". The boss roles' builder, 2:43 PM MT (STATED by him): the Knife Flick, kit card R2; three
lines locked on the tell's first tick from ONE root; the Fox flees on through the tell; "the leg ENDS BY THE RELEASE
(liveAt), in the wind-up's last ticks"; the hand has no point in the rules (today the body's place); the leg hurts
nothing. The draft: src/world/effects/dev/strays.ts (flickLeg); the page: dev.ts, kegsHere, `legs`.

The stills: `node src/world/effects/dev/still.mjs --strays 450 --strayspart leg --level 1.5 --packed <pack>`:
the three tell lanes of kit card R2 told from the root as the rules lay them (stand-in hazards in a copy of the
state, drawn by the scene), the Fox's flight a stand-in of the page (no body is painted for him: the pack holds
none), `straight` he fled straight away from the aim, `turned` a radian off it; four shares of the leg; the looks
`both`, `pieces` (the painted missile alone), `streak` (the pale streak alone); `lanes`: the lanes with no knife, a still a share (their fill is of the tick).

  python3 -u assets-src/fx-quarrel/leg_sheet.py --main <sha7> wide:<folder> phoneUpright:<folder>

PROVED before the sheet is written (the script stops where a check fails): every still with knives is unlike the
lanes alone; the four shares are unlike one another; the three looks are unlike one another; and THE PLACE is
measured on the drawn still: the knives' own pixels (those unlike the lanes alone that are not the ground darkened toward
the contact shadow's colour: the pieces, not their shadows) along and across the leg's own way about the place the page said, 0 wanted; on the release tick
(share 1) their middle against the root at the flight's height, 0 wanted, and their own box against the piece's
size. The figures go to proof/leg-measured.json. A new sheet under a new name: no sheet already sent is rewritten.
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-keg')); sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-rings')); sys.path.insert(0, HERE)
import sheet_proof as sp
from sheet_file import write_sheet
from kegs_built_sheet import Sheet, W, PAD, BG, INK, DIM, facts_of, still, crop, along

SHARES = ('0.2', '0.5', '0.8', '1')


def lum(a):
    return a.astype(np.float32) @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)


def leg_of(f):
    return next(t for t in f['laid']['things'] if t['what'] == 'leg')


def pieces_px(a, lanes, cx, cy, half, count):
    """The places of the pixels of `a` in a box about (cx, cy) that are unlike `lanes` and are NOT the ground darkened
    toward the contact shadow's colour (the data's contact_shadow_rgb, at most its contact_shadow_alpha_pct, `count`
    times over): the pieces, not their shadows."""
    H, Wd = a.shape[:2]
    x0, x1 = int(max(cx - half, 0)), int(min(cx + half + 1, Wd)); y0, y1 = int(max(cy - half, 0)), int(min(cy + half + 1, H))
    A, B = a[y0:y1, x0:x1], lanes[y0:y1, x0:x1]
    # the knives' shadows lie over one another where the knives meet: at most `count` of them on one pixel
    shadow = sp.shadow_like(A, B, sp.hexrgb(sp.setting('contact_shadow_rgb')), 1 - (1 - sp.setting('contact_shadow_alpha_pct') / 100) ** count)
    ys, xs = np.nonzero((A != B).any(axis=2) & ~shadow)
    return (xs + x0 + 0.5, ys + y0 + 0.5) if len(xs) else None


def view_box(l, pad=110):
    """A box that holds the hand, the Fox, the root and the first of the lanes."""
    pts = [l['handPx'], l['foxPx'], l['rootPx'], [l['rootPx'][0] + math.cos(l['aim']) * 160, l['rootPx'][1] + math.sin(l['aim']) * 160]]
    x0, x1 = min(p[0] for p in pts) - pad, max(p[0] for p in pts) + pad
    y0, y1 = min(p[1] for p in pts) - pad, max(p[1] for p in pts) + pad
    return (x0 + x1) / 2, (y0 + y1) / 2, int(x1 - x0), int(y1 - y0)


def marked(arr, l, cx, cy, w, h):
    """The still's crop with THE SCRIPT'S OWN marks on it (said in the caption): where the Fox would stand, the hand kept, the root."""
    im = crop(arr, cx, cy, w, h, 1).copy(); d = ImageDraw.Draw(im)
    H, Wd = arr.shape[:2]
    ox, oy = max(0, min(Wd - w, int(round(cx - w / 2)))), max(0, min(H - h, int(round(cy - h / 2))))
    fx, fy = l['foxPx'][0] - ox, l['foxPx'][1] - oy; r = l['foxRadiusPx']
    d.ellipse([fx - r, fy - r, fx + r, fy + r], outline=(0, 255, 255), width=2)
    for (px, py), col in ((l['handPx'], (0, 255, 255)), (l['rootPx'], (255, 255, 0))):
        x, y = px - ox, py - oy
        d.line([x - 9, y, x + 9, y], fill=col, width=2); d.line([x, y - 9, x, y + 9], fill=col, width=2)
    return im


def main():
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    wins = [a.split(':') for a in sys.argv[1:] if ':' in a]
    sheet, proof = Sheet(), {'main': main_sha, 'windows': {}}
    for window, folder in wins:
        P = proof['windows'][window] = {}
        name = sp.NAMES[window]
        F = facts_of(folder, 'strays', window)
        k = F[0]['pxPerL']; P['pxPerL'] = k
        fb, bare = still(folder, F, 'bare')
        for word in ('straight', 'turned'):
            looks = ('both', 'pieces', 'streak') if word == 'straight' else ('both',)
            S, LN = {}, {}
            for sh in SHARES:
                LN[sh] = still(folder, F, f'leg-{word}-s{sh}-lanes')[1]
                assert (LN[sh] != bare).any(), (window, word, sh, 'no lane drawn')
                for look in looks:
                    S[(sh, look)] = still(folder, F, f'leg-{word}-s{sh}-{look}')
                    assert (S[(sh, look)][1] != LN[sh]).any(), (window, word, sh, look, 'no knife drawn')
            for look in looks:
                for i, a in enumerate(SHARES):
                    for b in SHARES[i + 1:]:
                        assert (S[(a, look)][1] != S[(b, look)][1]).any(), (window, word, look, a, b, 'two shares alike')
            if word == 'straight':
                for sh in SHARES:
                    assert (S[(sh, 'both')][1] != S[(sh, 'pieces')][1]).any() and (S[(sh, 'both')][1] != S[(sh, 'streak')][1]).any() and (S[(sh, 'pieces')][1] != S[(sh, 'streak')][1]).any(), (window, sh, 'two looks alike')
            l0 = leg_of(S[('0.5', 'both')][0])
            rows = []
            for sh in SHARES:
                # the place, on the look that lays the pieces alone where there is one (the streak is paler than the ground too)
                f, a = S[(sh, 'pieces' if word == 'straight' else 'both')]
                l = leg_of(f); lanes = LN[sh]
                mx = sum(kn['middlePx'][0] for kn in l['knives']) / len(l['knives']); my = sum(kn['middlePx'][1] for kn in l['knives']) / len(l['knives'])
                way = l['knives'][0]['way']
                got = pieces_px(a, lanes, mx, my, l['piecePx'][0] * (1 if word == 'straight' else 0.75) + 30, l['count'])
                assert got is not None, (window, word, sh, 'no piece found')
                if word == 'turned':
                    # the streak lies behind the pieces: keep what lies no farther back than the piece's own half length
                    ux, uy = math.cos(way), math.sin(way)
                    al = (got[0] - mx) * ux + (got[1] - my) * uy
                    keep = al > -l['piecePx'][0] / 2 - 1.5
                    got = (got[0][keep], got[1][keep])
                length, breadth, off_al, off_ac = along(got[0], got[1], mx, my, way)
                row = {'share': float(sh), 'toReleaseTicks': l['toReleaseTicks'], 'saidMiddlePx': [round(mx, 2), round(my, 2)], 'piecesPx': int(len(got[0])),
                       'lengthPx': round(length, 1), 'breadthPx': round(breadth, 1), 'offAlongPx': round(off_al, 1), 'offAcrossPx': round(off_ac, 1)}
                if sh == '1':
                    row['rootAtFlightPx'] = [l['rootPx'][0], round(l['rootPx'][1] - l['flightPx'], 2)]
                    ux, uy = math.cos(way), math.sin(way); rx, ry = l['rootPx'][0], l['rootPx'][1] - l['flightPx']
                    al, ac = (got[0] - rx) * ux + (got[1] - ry) * uy, -(got[0] - rx) * uy + (got[1] - ry) * ux
                    row['offRootPx'] = [round(float(al.max() + al.min()) / 2, 1), round(float(ac.max() + ac.min()) / 2, 1)]
                    assert abs(length - l['piecePx'][0]) <= 4 and breadth <= l['piecePx'][1] + 4 and max(abs(v) for v in row['offRootPx']) <= 3, (window, word, row, l['piecePx'])
                assert abs(off_al) <= 3 and abs(off_ac) <= 3, (window, word, row)
                rows.append(row)
            P[word] = {'legPx': l0['legPx'], 'legL': round(l0['legPx'] / k, 2), 'legTicks': l0['legTicks'], 'tellTicks': l0['tellTicks'], 'handPx': l0['handPx'], 'rootPx': l0['rootPx'], 'piecePx': l0['piecePx'], 'lanePx': l0['widePx'], 'flightPx': l0['flightPx'],
                       'turnAtTheRootDeg': round(abs(math.degrees(l0['knives'][0]['way'] - l0['aim'])), 1), 'shares': rows}
            cx, cy, w, h = view_box(l0)
            per_tick = l0['legPx'] / l0['legTicks']
            said = f'the leg {l0["legPx"]:.0f} px ({l0["legPx"] / k:.2f} L) flown in {l0["legTicks"]} ticks ({per_tick:.1f} px a tick), ending on the release; the turn at the root against the middle lane {P[word]["turnAtTheRootDeg"]:.0f} degrees'
            how = 'THE FOX FLED STRAIGHT AWAY FROM HIS AIM' if word == 'straight' else 'THE FOX FLED A RADIAN OFF STRAIGHT AWAY (the knives turn on the root)'
            tiles = [(marked(S[('0.5', 'both')][1], l0, cx, cy, w, h), 'THE SCRIPT\'S OWN MARKS on the still of the half leg (not in the game): cyan ring: where the Fox would stand now, his body radius (NO BODY IS PAINTED FOR HIM: the pack holds none); cyan cross: the hand\'s point kept from the leg\'s first tick (today his place); yellow cross: the root')]
            for r, sh in zip(rows, SHARES):
                tiles.append((crop(S[(sh, 'both')][1], cx, cy, w, h, 1), f'share {sh} of the leg, {r["toReleaseTicks"]} tick{"s" if r["toReleaseTicks"] != 1 else ""} before the release, 100 percent. The pieces\' own pixels about the place the page said: {r["offAlongPx"]:+.1f} px along, {r["offAcrossPx"]:+.1f} px across (0 wanted)' + (f'; against the root at the flight\'s height {r["offRootPx"][0]:+.1f} px along, {r["offRootPx"][1]:+.1f} px across (0 wanted); the three as one {r["lengthPx"]:.0f}x{r["breadthPx"]:.0f} px, the piece {l0["piecePx"][0]:.0f}x{l0["piecePx"][1]:.0f} px' if sh == '1' else '')))
            sheet.band(f'{name}: THE LEG, LOOK "both" (my pick), {how}',
                       f'The three lanes of kit card R2 in their tell, told from the root as the rules lay them (drawn by the scene; each {l0["widePx"]:.0f} px broad). In the tell\'s last {l0["legTicks"]} ticks of {l0["tellTicks"]} the three knives leave the hand as one, stand apart at the middle and meet on the root on the release tick: {said}. Each knife is the pack\'s painted missile with NO line of a shot about it (the leg hurts nothing), its shadow on the ground under it, a pale streak behind it.',
                       tiles, per=3)
            z = 3
            zt = []
            for sh in SHARES:
                l = leg_of(S[(sh, 'both')][0])
                mx = sum(kn['middlePx'][0] for kn in l['knives']) / 3; my = sum(kn['groundPx'][1] + kn['middlePx'][1] for kn in l['knives']) / 6
                for look in looks:
                    zt.append((crop(S[(sh, look)][1], mx - math.cos(l['knives'][0]['way']) * 30, my - math.sin(l['knives'][0]['way']) * 30, 200, 130, z), f'share {sh}, look "{look}", {z * 100} percent'))
            sheet.band(f'{name}: THE SAME AT {z * 100} PERCENT' + (': THE THREE LOOKS SIDE BY SIDE ("both", the piece alone, the streak alone)' if word == 'straight' else ''),
                       'PROVED unlike, still by still: each of these against the lanes alone, the four shares against one another' + (', the three looks against one another at each share.' if word == 'straight' else '.'),
                       zt, per=len(looks) if word == 'straight' else 4)
    w0 = proof['windows'][wins[0][0]]; st = w0['straight']; tu = w0['turned']
    worst = max(max(abs(r['offAlongPx']), abs(r['offAcrossPx'])) for P in proof['windows'].values() for wd in ('straight', 'turned') for r in P[wd]['shares'])
    worst_root = max(max(abs(v) for v in P[wd]['shares'][-1]['offRootPx']) for P in proof['windows'].values() for wd in ('straight', 'turned'))
    head_lines = [
        f'DUSK KNIGHT: THE RUNNER\'S KNIVES ON THEIR LEG FROM THE HAND TO THE ROOT (KNIFE FLICK, KIT CARD R2). A DRAFT ON THE DEV PAGE, NOTHING OF IT IN THE GAME. main {main_sha}. A SHEET BEFORE A BUILD.',
        sp.LINE,
        f'WHAT IT IS: the lead\'s yes of Dec 5, 2:30 PM MT ("a shot drawn outside a hazard gets its leg from the hand to the root drawn by you"). The boss roles\' builder (STATED by him, 2:43 PM MT): three lines locked on the tell\'s first tick from ONE root; the Fox flees on through the tell; the leg ends by the release; the hand has no point in the rules; the leg hurts nothing. NO TAKE: the knife is the painted missile the pack holds already (fx-quarrel/quarrel, what flies in every lane today).',
        f'MY PICKS, each the lead\'s to rule: (1) THE LEG\'S LENGTH IN TICKS: the card\'s own Strike time (kit card R2, Strike: {st["legTicks"]} ticks, the time a knife takes in its lane), spent as the LAST ticks of the tell ({st["tellTicks"]} ticks), share 1 on the release tick. (2) THE LOOK: "both": the painted missile, no line of a shot, its shadow, and a pale steel streak behind it; the streak alone reads as a scratch, the piece alone is hard to follow at 100 percent. (3) AN EVEN PACE, no slowing on the root (the shot leaves it at once). (4) THE HAND: his place on the leg\'s FIRST tick, kept (a thrown knife leaves where the hand was).',
        f'MEASURED on the drawn stills by this script (assets-src/fx-quarrel/leg_sheet.py; figures in proof/leg-measured.json), {", ".join(w for w, _ in wins)}: every still with knives unlike the lanes alone; the four shares unlike one another; the three looks unlike one another; the pieces\' own pixels about the place the page said: {worst:.1f} px at the most along or across (0 wanted); on the release tick their middle against the root at the flight\'s height: {worst_root:.1f} px at the most (0 wanted). {wins[0][0]}: the piece {st["piecePx"][0]:.0f}x{st["piecePx"][1]:.0f} px, a lane {st["lanePx"]:.0f} px broad, the flight\'s height {st["flightPx"]:.0f} px; the leg {st["legPx"]:.0f} px straight, {tu["legPx"]:.0f} px turned, its turn on the root {tu["turnAtTheRootDeg"]:.0f} degrees. STATED, not measured: the Fox\'s flight is the PAGE\'S stand-in (his Run speed off the data for the tell\'s ticks before the leg), not the rules\' own ride; the lanes\' length is the page\'s (the rules cut each at the first wall).',
        'WHAT A FRESH EYE WOULD FAULT, by the kinds of kit/FAULTS.md, no number given: (1) ONE THING READS AS ANOTHER: the knife is the crossbow\'s quarrel, fletched; every enemy shot is that one picture today, and a knife of its own needs a take (none asked: no take without the lead\'s line). (2) MOTION THAT STUTTERS OR FLOATS: where the Fox fled off his aim the knives turn sharply on the root between one tick and the next (the turned case); not judged on stills, a clip is owed with the build. (3) ONE THING READS AS ANOTHER: with no body painted for the Fox the knives start in empty air here; with his body they start at his FEET\'S point at the flight\'s height, not at a hand (no hand point in the rules). (4) PARTS PASS THROUGH EACH OTHER: on the last ticks the three pieces lie over one another on the root, and a knife\'s shadow lies under its neighbour. (5) EMPTY OR UNFINISHED: at 100 percent the pieces are thin (a quarrel\'s breadth) against a lane nearly three times as broad. (6) VISIBLE SEAM OR EDGE: the streak is laid in short pieces of plain paint; their steps show at 300 percent.',
        'THE ASK OF THE SCENE, one line for kit/REQUESTS.md: while fight.own.runner.attack is the flick and the release is no more than the leg\'s ticks away, ONE item of the kind burst, look flick_leg: id the fight\'s, x, y the hand\'s point on the leg\'s first tick (kept), x2, y2 the root (knives[0].x0, y0), t the share of the leg spent (1 on the release tick), size the half of kit card R2\'s wide_L; the leg\'s ticks read by name from the effects (as kegBlastLifeTicks). Red first, then the painter out of dev/ into the game.',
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
    json.dump(proof, open(os.path.join(HERE, 'proof', 'leg-measured.json'), 'w'), indent=1)
    names = write_sheet(im, os.path.join(HERE, 'proof'), f'Dusk Knight - DRAFT the Runners knives on their leg from the hand to the root, four shares, three looks, straight and turned, wide and upright phone - main {main_sha}', ends)
    for w, P in proof['windows'].items():
        for wd in ('straight', 'turned'):
            print(w, wd, P[wd]['legPx'], P[wd]['turnAtTheRootDeg'], [(r['share'], r['offAlongPx'], r['offAcrossPx'], r['lengthPx'], r['breadthPx'], r.get('offRootPx')) for r in P[wd]['shares']])
    print(names)


if __name__ == '__main__':
    main()
