#!/usr/bin/env python3
"""THE CAMP LOOTER'S STRAY COINS: a DRAFT's sheet, proved. Nothing of it is in the game. NO TAKE: the code's own paint.

The lead, Dec 5, 2026, 2:30 PM MT: "the Camp Looters stray coins are an effect, yours to paint, not keys of his
body ... Ask the bodies builder for his sheets and sizes before a take"; 2:40 PM MT: "the coins before the Great
Barrel". The plan: game-plan/ENEMIES-rosters.md l.117, "bolts away in frantic Sprint zigzags, dropping stray coins".
The bodies' builder, 2:41 PM MT (STATED by him): the Sprint burst alone; from the open top of the chest on his back
(the point owed in his marks.json); he is 0.70 L tall; "the coins fall behind him (he flees to his facing), never
before his feet"; no key of his holds a loose coin. The draft: src/world/effects/dev/strays.ts (coinStray); the page:
dev.ts, kegsHere, `coins`, `trails`, `gold`.

The stills: `node src/world/effects/dev/still.mjs --strays 450 --strayspart coins --level 1.5 --packed <pack>`:
`coins-life`: one coin of each of two ids at ten shares of its life, he ran to the right; `coins-trail-<spent>`:
four Looters' trails on four ways, the burst wholly or half spent (NO BODY IS PAINTED FOR HIM: the pack holds
none); `coins-gold`: a lying stray coin beside the rules' own coin (a stand-in coin of the field in a copy of the
state, drawn by the scene's own painter as land 1's pickup); `-none`: the same still with no stray coin laid.

  python3 -u assets-src/fx-coin/coins_sheet.py --main <sha7> --looter <his approved crop> wide:<folder> phoneUpright:<folder>

PROVED before the sheet is written (the script stops where a check fails): every still with coins is unlike the
same still with none; EACH COIN'S PLACE AND SIZE are measured on the drawn still: its own pixels (unlike the still
with none, and not the ground darkened toward the contact shadow's colour) against the middle and the breadth the
page said, 0 wanted; every coin of a trail lies BEHIND the Looter's ground point along his way (measured); the two
ids are thrown unlike; the rules' coin is drawn (unlike the bare still) and its own pixels' breadth is measured
beside the stray coin's. The figures go to proof/coins-measured.json.

The Looter on this sheet is HIS APPROVED FIGURE (the bodies' builder's passed-in crop of EN2-5) LAID BY THIS SCRIPT
at 0.70 L of height over the still, mirrored by his way: not drawn by the game, his body is not built.
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-quarrel')); sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-keg')); sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-rings'))
import sheet_proof as sp
from sheet_file import write_sheet
from kegs_built_sheet import Sheet, W, PAD, BG, INK, DIM, facts_of, still, crop, own

LOOTER_TALL_L = 0.70        # the bodies' builder's mail of Dec 5, 2026, 2:41 PM MT: "Light, 0.70 L along his HEIGHT" (a size of the sheet's stand-in, not of the game's code)


def coins_of(f):
    return [t for t in f['laid']['things'] if t['what'] == 'coin']


def coin_px(a, none, c):
    """A coin's own pixels on the drawn still: unlike the still with none about the middle the page said, the ground's shadow left out."""
    cx, cy = c['middlePx']; half = int(c['sizePx'][0] / 2 + 5)
    H, Wd = a.shape[:2]
    x0, x1 = int(max(cx - half, 0)), int(min(cx + half + 1, Wd)); y0, y1 = int(max(cy - half, 0)), int(min(cy + half + 1, H))
    A, B = a[y0:y1, x0:x1], none[y0:y1, x0:x1]
    shadow = sp.shadow_like(A, B, sp.hexrgb(sp.setting('contact_shadow_rgb')), sp.setting('contact_shadow_alpha_pct') / 100) if c['heightPx'] > 0 else np.zeros(A.shape[:2], bool)
    ys, xs = np.nonzero((A != B).any(axis=2) & ~shadow)
    return (xs + x0 + 0.5, ys + y0 + 0.5) if len(xs) else None


def measured(a, none, c, edge_px, where):
    got = coin_px(a, none, c)
    assert got is not None, (where, 'no coin drawn', c)
    w, h = float(got[0].max() - got[0].min() + 1), float(got[1].max() - got[1].min() + 1)
    row = {'id': c['id'], 'share': round(c['share'], 3), 'saidMiddlePx': c['middlePx'], 'saidPx': c['sizePx'], 'drawnPx': [w, h],
           'offPx': [round(float((got[0].max() + got[0].min()) / 2 - c['middlePx'][0]), 2), round(float((got[1].max() + got[1].min()) / 2 - c['middlePx'][1]), 2)],
           'breadthOffPx': round(w - (c['sizePx'][0] + 2 * edge_px), 2), 'heightPx': c['heightPx'], 'alpha': round(c['alpha'], 2), 'lying': c['lying']}
    # a coin that is fading leaves its faintest rim under the eye of this script: its place is held whole only while it is whole
    if c['alpha'] >= 1:
        assert abs(row['offPx'][0]) <= 1.5 and abs(row['offPx'][1]) <= 1.5 and abs(row['breadthOffPx']) <= 2, (where, row)
    return row


def looter_cut(path):
    """His approved figure off its white ground: the white that touches the picture's rim is taken out (a flood from the rim)."""
    im = Image.open(path).convert('RGB'); a = np.asarray(im).astype(int)
    white = (a.min(axis=2) > 236)
    seen = np.zeros(white.shape, bool); stack = [(y, x) for y in range(white.shape[0]) for x in (0, white.shape[1] - 1)] + [(y, x) for x in range(white.shape[1]) for y in (0, white.shape[0] - 1)]
    while stack:
        y, x = stack.pop()
        if y < 0 or x < 0 or y >= white.shape[0] or x >= white.shape[1] or seen[y, x] or not white[y, x]:
            continue
        seen[y, x] = True; stack += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    out = np.dstack([a.astype(np.uint8), np.where(seen, 0, 255).astype(np.uint8)])
    ys, xs = np.nonzero(~seen)
    return Image.fromarray(out, 'RGBA').crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


def with_looter(arr, looter, head, way, k, cx, cy, w, h, zoom):
    """The crop with his approved figure LAID BY THE SCRIPT: his feet's middle on his ground point, 0.70 L tall, mirrored where he runs to the left."""
    H, Wd = arr.shape[:2]
    ox, oy = max(0, min(Wd - w, int(round(cx - w / 2)))), max(0, min(H - h, int(round(cy - h / 2))))
    im = Image.fromarray(arr[oy:oy + h, ox:ox + w]).convert('RGBA')
    tall = LOOTER_TALL_L * k
    fig = looter.resize((max(1, int(round(looter.width * tall / looter.height))), int(round(tall))), Image.LANCZOS)
    if math.cos(way) < -1e-6:
        fig = fig.transpose(Image.FLIP_LEFT_RIGHT)
    im.alpha_composite(fig, (int(round(head[0] - ox - fig.width / 2)), int(round(head[1] - oy - fig.height))))
    im = im.convert('RGB')
    return im.resize((im.width * zoom, im.height * zoom), Image.NEAREST) if zoom != 1 else im


def main():
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    looter = looter_cut(sys.argv[sys.argv.index('--looter') + 1])
    wins = [a.split(':') for a in sys.argv[1:] if ':' in a and not a.startswith('/')]
    sheet, proof = Sheet(), {'main': main_sha, 'windows': {}}
    for window, folder in wins:
        P = proof['windows'][window] = {}
        name = sp.NAMES[window]
        F = facts_of(folder, 'strays', window)
        k = F[0]['pxPerL']; P['pxPerL'] = k
        edge_px = (sp.setting('edge_dark_L') - sp.setting('edge_dark_inside_L')) * k
        fb, bare = still(folder, F, 'bare')
        # ---- THE LIFE ---------------------------------------------------------------------------------------------
        fl, life = still(folder, F, 'coins-life'); fn, none = still(folder, F, 'coins-life-none')
        assert (life != none).any(), (window, 'no coin drawn')
        cs = coins_of(fl)
        rows = [measured(life, none, c, edge_px, (window, 'life')) for c in cs]
        ids = sorted({c['id'] for c in cs})
        throw = {i: [round(c['groundPx'][0] - c['dropPx'][0], 2) for c in cs if c['id'] == i and c['lying']][0] for i in ids}
        assert len(set(throw.values())) == len(ids), (window, 'two ids thrown alike', throw)
        c0 = cs[0]
        P['coin'] = {'radiusPx': c0['radiusPx'], 'acrossL': round(c0['acrossL'], 4), 'saidAcrossPx': c0['sizePx'][0], 'edgePx': round(edge_px, 2), 'thrownBackPx': throw, 'life': rows}
        for i in ids:
            tiles = []
            for c, r in zip(cs, rows):
                if c['id'] != i:
                    continue
                mx = (c['dropPx'][0] + c['groundPx'][0]) / 2 - c['radiusPx'] * 0.5
                tiles.append((crop(life, mx, c['dropPx'][1] - c['radiusPx'] * 1.1, 60, 64, 3), f'share {c["share"]:g}: drawn {r["drawnPx"][0]:.0f}x{r["drawnPx"][1]:.0f} px, off {r["offPx"][0]:+.1f}, {r["offPx"][1]:+.1f} px' + (' (fading)' if c['alpha'] < 1 else '')))
            sheet.band(f'{name}: ONE COIN\'S LIFE, id {i}, TEN SHARES, 300 percent (he ran to the right; each tile\'s right rim region is where he dropped it)',
                       f'A coin {c0["sizePx"][0]:.1f} px across ({c0["acrossL"]:.3f} L; his body radius {c0["radiusPx"]:.1f} px) with the bodies\' dark line {edge_px:.1f} px outside it. It leaves the chest\'s top behind him, turns as it falls, skips once, lies flat, and goes. The middle and the breadth of each coin\'s own pixels against what the page said, 0 wanted (held to 1.5 px and 2 px while the coin is whole).',
                       tiles, per=10)
        # ---- THE TRAILS -------------------------------------------------------------------------------------------
        P['trails'] = {}
        for spent in ('1', '0.5'):
            ft, trail = still(folder, F, f'coins-trail-{spent}'); fn2, none2 = still(folder, F, f'coins-trail-{spent}-none')
            assert (trail != none2).any(), (window, spent, 'no coin drawn')
            heads = [t for t in ft['laid']['things'] if t['what'] == 'looter']
            cs2 = coins_of(ft)
            T = P['trails'][spent] = []
            tiles = []
            for n, hd in enumerate(heads):
                mine = [c for c in cs2 if c['trail'] == 100 * (n + 1)]
                rws = [measured(trail, none2, c, edge_px, (window, 'trail', spent, n)) for c in mine]
                ux, uy = math.cos(hd['way']), math.sin(hd['way'])
                behind = []
                for c, r in zip(mine, rws):
                    gx, gy = c['middlePx'][0] + r['offPx'][0], c['groundPx'][1] + r['offPx'][1]
                    behind.append(round((gx - hd['headPx'][0]) * ux + (gy - hd['headPx'][1]) * uy, 1))
                assert all(b < 0 for b in behind), (window, spent, n, 'a coin before his feet', behind)
                T.append({'wayDeg': round(math.degrees(hd['way']), 1), 'headPx': hd['headPx'], 'coins': len(mine), 'agesTicks': [c['ageTicks'] for c in mine], 'alongHisWayPx': behind, 'measured': rws})
                if spent == '1' or n == 0:
                    far = hd['perTickPx'] * hd['burstTicks']
                    cx, cy = hd['headPx'][0] - ux * far / 2, hd['headPx'][1] - uy * far / 2 - LOOTER_TALL_L * k / 2
                    w, h = int(abs(ux) * far + 150), int(abs(uy) * far + LOOTER_TALL_L * k + 90)
                    said = f'way {math.degrees(hd["way"]):.0f} degrees, the burst {"spent" if spent == "1" else "half spent"}: {len(mine)} coins, {", ".join(str(a) for a in T[-1]["agesTicks"])} ticks old; along his way from his ground point {", ".join(f"{b:.0f}" for b in behind)} px (all behind him)'
                    tiles.append((crop(trail, cx, cy, w, h, 2), f'200 percent, the still as drawn (no body): {said}'))
                    tiles.append((with_looter(trail, looter, hd['headPx'], hd['way'], k, cx, cy, w, h, 2), '200 percent, the same with HIS APPROVED FIGURE LAID BY THE SCRIPT at 0.70 L of height (not drawn by the game; his own two painted coins are the figure\'s)'))
            h0 = heads[0]
            sheet.band(f'{name}: THE TRAIL BEHIND A LOOTER IN HIS SPRINT BURST, ' + ('THE BURST JUST SPENT, FOUR WAYS' if spent == '1' else 'THE BURST HALF SPENT'),
                       f'MY PICK, no figure of the plan: {len(h0["dropTicks"])} coins a burst, one on its ticks {", ".join(str(t) for t in h0["dropTicks"])} of {h0["burstTicks"]} (the data\'s plunderer_burst_s), each where he then was; he runs {h0["perTickPx"]:.2f} px a tick here (the data\'s Sprint speed, on a straight way: the page\'s stand-in for his zigzag); a coin is listed for {h0["lifeTicks"]} ticks (a burst and a half).',
                       tiles, per=2)
        # ---- BESIDE THE RULES' OWN COIN ---------------------------------------------------------------------------
        fg, gold = still(folder, F, 'coins-gold'); fa, alone = still(folder, F, 'coins-gold-alone'); fn3, none3 = still(folder, F, 'coins-gold-none')
        assert (alone != bare).any() and (gold != alone).any() and (none3 != gold).any(), (window, 'gold')
        golds = [t for t in fg['laid']['things'] if t['what'] == 'gold']; cs3 = coins_of(fg)
        G = P['besideTheRulesCoin'] = []
        tiles = []
        for g, c in zip(golds, cs3):
            r = measured(gold, alone, c, edge_px, (window, 'gold'))
            pile = own(alone, bare, g['groundPx'][0], g['groundPx'][1], 30)
            if pile is None:
                G.append({'groundPx': g['groundPx'], 'rulesCoinDrawn': False}); continue
            pw, ph = float(pile[0].max() - pile[0].min() + 1), float(pile[1].max() - pile[1].min() + 1)
            assert r['drawnPx'][0] < pw / 2, (window, 'the stray coin is not under half the pickup', r['drawnPx'], pw)
            G.append({'groundPx': g['groundPx'], 'rulesCoinDrawn': True, 'rulesCoinPx': [pw, ph], 'strayCoinPx': r['drawnPx'], 'strayOfItsBreadth': round(r['drawnPx'][0] / pw, 2), 'strayOffPx': r['offPx']})
            cx, cy = (g['groundPx'][0] + c['middlePx'][0]) / 2, g['groundPx'][1] - 6
            tiles.append((crop(gold, cx, cy, 200, 90, 1), '100 percent'))
            tiles.append((crop(gold, cx, cy, 200, 90, 4), f'400 percent: the rules\' coin (land 1\'s pickup, drawn by the scene) {pw:.0f}x{ph:.0f} px; the stray coin lying {r["drawnPx"][0]:.0f}x{r["drawnPx"][1]:.0f} px: {r["drawnPx"][0] / pw:.2f} of its breadth'))
        drawn = [g for g in G if g['rulesCoinDrawn']]
        assert drawn, (window, 'no coin of the rules drawn')
        sheet.band(f'{name}: A STRAY COIN LYING BESIDE THE RULES\' OWN COIN (what is gold to fetch, and what is not)',
                   'The pickup is a stand-in coin of the field in a copy of the state, drawn by the scene\'s own painter (props-la1/coin); the stray coin is the draft\'s. Both measured on the drawn still by their own pixels.' + ('' if len(drawn) == len(G) else f' {len(G) - len(drawn)} of the {len(G)} stand-in pickups was not drawn on this still (it lay under a body or was fetched): left out, said here.'),
                   tiles, per=2)
    w0 = proof['windows'][wins[0][0]]; c0 = w0['coin']; g0 = next(g for g in w0['besideTheRulesCoin'] if g['rulesCoinDrawn']); t0 = w0['trails']['1'][0]
    whole = [r for P in proof['windows'].values() for r in P['coin']['life'] + [m for s in P['trails'].values() for t in s for m in t['measured']] if r['alpha'] >= 1]
    worst = max(max(abs(r['offPx'][0]), abs(r['offPx'][1])) for r in whole); worst_b = max(abs(r['breadthOffPx']) for r in whole)
    head_lines = [
        f'DUSK KNIGHT: THE CAMP LOOTER\'S STRAY COINS. A DRAFT ON THE DEV PAGE, NOTHING OF IT IN THE GAME. NO TAKE: THE CODE\'S OWN PAINT. main {main_sha}. A SHEET BEFORE A BUILD.',
        sp.LINE,
        'WHAT IT IS: the lead\'s ruling of Dec 5, 2:30 PM MT ("the Camp Looters stray coins are an effect, yours to paint, not keys of his body"). The plan (ENEMIES-rosters.md l.117): "bolts away in frantic Sprint zigzags, dropping stray coins". The bodies\' builder (STATED by him, 2:41 PM MT): in the Sprint burst alone; from the open top of the chest on his back; behind him, never before his feet; no key of his holds a loose coin; his body is not built yet (so none is drawn: the figure on this sheet is his APPROVED picture laid by the script).',
        f'MY PICKS, each the lead\'s to rule: (1) NO TAKE: a coin this small ({c0["saidAcrossPx"]:.1f} px across on {wins[0][0]}) is three discs of plain paint in colours read off land 1\'s own coin, the bodies\' dark line outside it; no light. (2) SIZE: {c0["acrossL"]:.3f} L across, {g0["strayOfItsBreadth"]:.2f} of the breadth of the rules\' coin pickup, so that a stray coin is never taken for gold to fetch (the approved figure\'s own coins are smaller still, about 0.047 L: a dot at 100 percent). (3) CADENCE: {t0["coins"]} coins a Sprint burst, evenly. (4) LIFE: a burst and a half; it falls, skips once, lies, fades. (5) It gives NOTHING: paint alone, no pickup, no sound asked.',
        f'MEASURED on the drawn stills by this script (assets-src/fx-coin/coins_sheet.py; figures in proof/coins-measured.json), {", ".join(w for w, _ in wins)}: every still with coins unlike the same still with none; each whole coin\'s own pixels against the middle the page said: {worst:.1f} px at the most (0 wanted); its breadth against the said breadth with the dark line: {worst_b:.1f} px at the most (0 wanted); every coin of every trail BEHIND his ground point along his way; the two ids thrown unlike ({", ".join(f"{v:.0f}" for v in c0["thrownBackPx"].values())} px back); {wins[0][0]}: the rules\' coin {g0["rulesCoinPx"][0]:.0f}x{g0["rulesCoinPx"][1]:.0f} px, the stray coin lying {g0["strayCoinPx"][0]:.0f}x{g0["strayCoinPx"][1]:.0f} px. STATED, not measured: his straight run is the PAGE\'S stand-in (his zigzag is the rules\'); the chest\'s top is read by my eye off his approved figure until his marks.json names it.',
        'WHAT A FRESH EYE WOULD FAULT, by the kinds of kit/FAULTS.md, no number given: (1) ONE THING READS AS ANOTHER: a stray coin is gold on the ground and may be ridden for; it gives nothing (smaller, single, short-lived, but still a coin). (2) FLAT OR PLASTIC MATERIAL: at 100 percent it is a gold dot in a dark rim; its turn in the air is not read. (3) DOES NOT MATCH THE APPROVED PICTURE: the approved coins are round faces with a bright rim seen flat on; mine lie flat on the ground. (4) FLICKER OR POP: a coin fades out in place; not judged on stills. (5) EMPTY OR UNFINISHED: with no body built the coins start in empty air here, and the chest\'s top is my eye\'s point.',
        'THE ASK OF THE SCENE, one line for kit/REQUESTS.md: while a Camp Looter\'s Sprint burst lasts, on each tick the effects name (coinDropTicks, by name), ONE item of the kind burst, look coin_stray, listed for the ticks the effects name (coinLifeTicks): id its own, x, y his ground point at the drop (kept), angle his way at the drop, size his body radius, t the share of its life spent. Red first, then the painter out of dev/ into the game. Of the bodies\' builder: the chest\'s top in marks.json (px from the anchor).',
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
    json.dump(proof, open(os.path.join(HERE, 'proof', 'coins-measured.json'), 'w'), indent=1)
    names = write_sheet(im, os.path.join(HERE, 'proof'), f'Dusk Knight - DRAFT the Camp Looters stray coins, one coins life, the trail behind his approved figure laid by the script, and beside the rules own coin, wide and upright phone - main {main_sha}', ends)
    for w, P in proof['windows'].items():
        print(w, P['coin']['saidAcrossPx'], P['coin']['thrownBackPx'], [(r['share'], r['drawnPx'], r['offPx'], r['breadthOffPx']) for r in P['coin']['life'][:10]])
        print(w, [(t['wayDeg'], t['alongHisWayPx']) for t in P['trails']['1']], P['besideTheRulesCoin'])
    print(names)


if __name__ == '__main__':
    main()
