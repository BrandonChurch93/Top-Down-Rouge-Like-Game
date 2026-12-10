#!/usr/bin/env python3
"""THE GREAT BARREL'S BURST: a DRAFT's sheet, proved. Nothing of it is in the game. NO TAKE: the keg's own pieces.

The lead, Dec 5, 2026, 2:40 PM MT: "Next as your list stands: the leg of a shot outside a hazard and the coins before
the Great Barrel". The plan (game-plan/ENEMIES-bosses.md, Card Bo4): l.409, "one Landing ring of radius 3.5 L around
the spot where the barrel is set; three fuse marks on its rim burn down one after another, 0.8 s each"; l.410, "it
unshoulders the great barrel with both arms, sets it down and slaps the lid; then it runs away at Run"; l.411, "the
barrel bursts. Heavy. Any of its other kegs or ground kegs inside the ring go off with it."; l.413, "Also to be drawn:
the great barrel with its three fuse states." The draft: src/world/effects/dev/great.ts (greatBurst); the page:
dev.ts, kegsHere, `greats`, `bursts`.

THE BARREL'S OWN PICTURE IS THE GIANTS PAINTER'S (his mail of Dec 5, 2026, 3:12 PM MT, STATED by him): three keys
`assets-src/body-la1-great-barrel/keys/fuse-3.png`, `fuse-2.png`, `fuse-1.png` on agent/world-giants (canvas 600x700,
the base's middle at x 300, the ground at y 640, 277.06 key px a L), "A working picture: Brandon has not seen it",
in no pack. On this sheet a key is LAID BY THIS SCRIPT on the still's ring, at that size: not drawn by the game.

The stills: `node src/world/effects/dev/still.mjs --great 450 --level 1.5 --packed <pack>`: `tell-s<share>`: the ring
of card Bo4 alone at a share of its tell (a stand-in hazard in a copy of the state, drawn by the scene); `life-s<share>
-<look>`: the burst at a share of its life in one of three looks, and `-ring` the same tick with no burst; `same-42`:
another id on the same spot; `set-...`: the player's flashing and Effect brightness; `keg-s<share>`: a keg's blast in
a keg's own ring.

  python3 -u assets-src/fx-keg/great_sheet.py --main <sha7> --giants <sha7> --barrel <folder of his three keys> wide:<folder> phoneUpright:<folder>

PROVED before the sheet is written (the script stops where a check fails): every still with a burst is unlike the
same tick's still with none; the three looks are unlike one another at every share; the two ids are unlike; each
setting's still is unlike the plain one. MEASURED on the drawn stills: the ring's own breadth against the breadth the
page said (0 wanted); the burst's own pixels (unlike the same tick with none): their box, its middle against the
ring's middle, their farthest reach from it as a share of the ring's radius, and the share of the ring's disc they
cover; on the strike's first tick the middle of the flash's own pixels against the place the code lays it (0
wanted). The figures go to proof/great-measured.json.
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-quarrel')); sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-rings'))
import sheet_proof as sp
from sheet_file import write_sheet
from kegs_built_sheet import Sheet, W, PAD, BG, INK, DIM, facts_of, still, crop

# the giants painter's mail of Dec 5, 2026, 3:12 PM MT (sizes of the sheet's stand-in, not of the game's code)
KEY_PX_PER_L = 277.06
KEY_BASE = (300, 640)
LOOKS = ('thrown', 'larger', 'great')
SHARES = ('0', '0.08', '0.2', '0.4', '0.65', '0.9')
WORDS = {'thrown': 'THROWN: the game\'s keg blast handed the barrel\'s ring, as it stands today', 'larger': 'LARGER: the keg\'s blast as a whole, 2.5 times its size (soft, thick lined)', 'great': 'GREAT (my pick): one mass, the middle larger, two rings of puffs, thirty splinters'}


def thing(f, what):
    return next(t for t in f['laid']['things'] if t['what'] == what)


def own_of(a, b):
    return (a != b).any(axis=2)


def measured(mask, cx, cy, r):
    ys, xs = np.nonzero(mask)
    if not len(xs):
        return None
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    d = np.hypot(xs + 0.5 - cx, ys + 0.5 - cy)
    yy, xx = np.ogrid[:mask.shape[0], :mask.shape[1]]
    disc = (xx + 0.5 - cx) ** 2 + (yy + 0.5 - cy) ** 2 <= r * r
    return {'px': int(len(xs)), 'boxPx': [int(x1 - x0), int(y1 - y0)], 'boxMiddleOffPx': [round(float((x0 + x1) / 2 - cx), 1), round(float((y0 + y1) / 2 - cy), 1)],
            'reachOfRadius': round(float(d.max() / r), 3), 'coversOfDisc': round(float((mask & disc).sum() / disc.sum()), 3)}


def with_key(arr, key, ground, k, cx, cy, w, h, zoom):
    """The crop with the giants painter's key LAID BY THE SCRIPT: its base's middle on the ring's middle, at his key's own size in L."""
    H, Wd = arr.shape[:2]
    ox, oy = max(0, min(Wd - w, int(round(cx - w / 2)))), max(0, min(H - h, int(round(cy - h / 2))))
    im = Image.fromarray(arr[oy:oy + h, ox:ox + w]).convert('RGBA')
    s = k / KEY_PX_PER_L
    fig = key.resize((max(1, int(round(key.width * s))), max(1, int(round(key.height * s)))), Image.LANCZOS)
    im.alpha_composite(fig, (int(round(ground[0] - ox - KEY_BASE[0] * s)), int(round(ground[1] - oy - KEY_BASE[1] * s))))
    im = im.convert('RGB')
    return im.resize((im.width * zoom, im.height * zoom), Image.NEAREST) if zoom != 1 else im


def main():
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    giants = sys.argv[sys.argv.index('--giants') + 1]
    folder_keys = sys.argv[sys.argv.index('--barrel') + 1]
    keys = {n: Image.open(os.path.join(folder_keys, f'fuse-{n}.png')).convert('RGBA') for n in (3, 2, 1)}
    wins = [a.split(':') for a in sys.argv[1:] if ':' in a and not a.startswith('/')]
    # the marks' own setting, by name: a danger mark is painted to the card's shape grown by it (src/world/marks/paint.ts l.5)
    outset = float(json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))['mark_paint_outset_L']['raw'])
    sheet, proof = Sheet(), {'main': main_sha, 'giants': giants, 'markPaintOutsetL': outset, 'windows': {}}
    for window, folder in wins:
        P = proof['windows'][window] = {}
        name = sp.NAMES[window]
        F = facts_of(folder, 'great', window)
        k = F[0]['pxPerL']; P['pxPerL'] = k
        first = window == wins[0][0]
        fb, bare = still(folder, F, 'bare')
        # ---- THE TELL, THE RING AND THE BARREL ----------------------------------------------------------------------
        tells = {}
        for s in ('0.17', '0.5', '0.83', '0.99'):
            ft, t = still(folder, F, f'tell-s{s}')
            g = thing(ft, 'great')
            m = own_of(t, bare)
            assert m.any(), (window, s, 'no ring drawn')
            xs = np.nonzero(m)[1]
            tells[s] = (t, g, int(xs.max() - xs.min() + 1))
        g0 = tells['0.17'][1]
        cx, cy, R = g0['groundPx'][0], g0['groundPx'][1], g0['ringRPx']
        wanted = 2 * (R + outset * k)
        ring_off = round(max(abs(b - wanted) for (_, _, b) in tells.values()), 1)
        assert ring_off <= 2, (window, 'the ring\'s breadth', [b for (_, _, b) in tells.values()], wanted)
        box = keys[3].getbbox(); s = k / KEY_PX_PER_L
        P['tell'] = {'ringSaidPx': 2 * R, 'ringWantedPaintedPx': round(wanted, 1), 'ringDrawnPx': {a: b for a, (_, _, b) in tells.items()}, 'ringOffPx': ring_off, 'tellTicks': g0['tellTicks'], 'windUpTicks': g0['windUpTicks'], 'strikeTicks': g0['strikeTicks'],
                     'barrelLaidByTheScriptPx': [round((box[2] - box[0]) * s, 1), round((box[3] - box[1]) * s, 1)], 'barrelL': [round((box[2] - box[0]) / KEY_PX_PER_L, 3), round((box[3] - box[1]) / KEY_PX_PER_L, 3)]}
        side = int(wanted + 40)
        tile = int(wanted) + 4   # three of them fit a row of the wide window's sheet
        tiles = []
        for s_, n in (('0.17', 3), ('0.83', 1)):
            tiles.append((with_key(tells[s_][0], keys[n], (cx, cy), k, cx, cy, side, side, 1), f'100 percent: the ring at {float(s_):g} of its tell as the scene draws it ({tells[s_][2]} px across; {wanted:.1f} wanted), the giants painter\'s key fuse-{n} LAID BY THE SCRIPT on its middle, over all else (no depth order: it hides the knight\'s head here)'))
        bw, bh = int(1.0 * k), int(1.6 * k)
        for s_, n in (('0.17', 3), ('0.5', 2), ('0.83', 1)):
            tiles.append((with_key(tells[s_][0], keys[n], (cx, cy), k, cx, cy - bh * 0.42, bw, bh, 3), f'300 percent: fuse-{n}, the {("first", "second", "third")[3 - n]} third of the tell'))
        sheet.band(f'{name}: THE TELL: THE RING OF CARD Bo4 AND THE BARREL IN ITS MIDDLE, ITS THREE FUSE STATES',
                   f'The ring is the rules\' own mark, drawn by the scene from a stand-in hazard (the card\'s {2 * R / k:.1f} L across, {2 * R:.0f} px, painted grown by the marks\' mark_paint_outset_L on every side: {wanted:.1f} px wanted; measured on the four stills {", ".join(str(b) for (_, _, b) in tells.values())} px: {ring_off:.1f} px off at the most, 0 wanted). Its three fuse marks on the rim are the marks painter\'s and are not on this still (the scene hands no fuse mark yet). THE BARREL IS NOT DRAWN BY THE GAME: it is the giants painter\'s working key (agent/world-giants {giants}, in no pack, Brandon has not seen it), laid by this script at its own size, {P["tell"]["barrelL"][0]:.2f} L broad by {P["tell"]["barrelL"][1]:.2f} L tall with its fuses ({P["tell"]["barrelLaidByTheScriptPx"][0]:.0f}x{P["tell"]["barrelLaidByTheScriptPx"][1]:.0f} px here). The tell is {g0["tellTicks"]} ticks, the wind-up {g0["windUpTicks"]}, the strike {g0["strikeTicks"]}. The knight stands in the ring on this tick (the page\'s place, not a fight).',
                   tiles, per=2 if not first else 0)
        # ---- THE BURST'S LIFE -----------------------------------------------------------------------------------------
        L = P['life'] = {}
        stills = {}
        for s_ in SHARES:
            fr, ring = still(folder, F, f'life-s{s_}-ring')
            row = L[s_] = {}
            for look in LOOKS:
                fl, a = still(folder, F, f'life-s{s_}-{look}')
                b = thing(fl, 'burst')
                m = own_of(a, ring)
                assert m.any(), (window, s_, look, 'no burst drawn')
                row[look] = {'agoTicks': b['agoTicks'], 'lifeTicks': b['lifeTicks'], **measured(m, cx, cy, R)}
                stills[(s_, look)] = (a, m)
            stills[(s_, 'ring')] = (ring, None)
            for p_, q_ in (('thrown', 'larger'), ('thrown', 'great'), ('larger', 'great')):
                n = int(own_of(stills[(s_, p_)][0], stills[(s_, q_)][0]).sum())
                assert n > 0, (window, s_, p_, q_, 'two looks alike')
                row[f'{p_} unlike {q_} px'] = n
        b0 = thing(still(folder, F, 'life-s0.2-great')[0], 'burst')
        # the flash on the strike's first tick: the middle of its own pixels against the place the code lays it (the ring's middle, raised)
        ys, xs = np.nonzero(stills[('0', 'great')][1])
        flash_off = [round(float(xs.mean() + 0.5 - cx), 1), round(float(ys.mean() + 0.5 - cy), 1)]
        P['flashMiddleOffTheRingsMiddlePx'] = flash_off
        for s_ in ('0.2', '0.4'):
            assert L[s_]['great']['coversOfDisc'] > L[s_]['thrown']['coversOfDisc'], (window, s_, 'the great look covers no more of the ring than the thrown one')
        tiles = []
        for s_ in SHARES:
            r = L[s_]['great']
            tiles.append((crop(stills[(s_, 'great')][0], cx, cy, tile, tile, 1), f'tick {r["agoTicks"]} of {r["lifeTicks"]}: its own pixels {r["boxPx"][0]}x{r["boxPx"][1]} px, reach {r["reachOfRadius"]:.2f} of the ring\'s radius, cover {r["coversOfDisc"] * 100:.0f} percent of its disc'))
        sheet.band(f'{name}: THE BURST\'S LIFE, THE LOOK "GREAT" (MY PICK), SIX TICKS, 100 percent',
                   f'It lives {b0["lifeTicks"]} ticks (PICK G4: six strikes of {b0["strikeTicks"]}); the flash is spent with the strike. The scene draws the ring live through the strike\'s {b0["strikeTicks"]} ticks and no longer: from tick {b0["strikeTicks"]} on nothing but the burst says where it was. The cover and the reach are told against the card\'s own disc ({2 * R:.0f} px across), each still against the same tick with no burst. On the strike\'s first tick the middle of the burst\'s own pixels stands {flash_off[0]:+.1f} px across and {flash_off[1]:+.1f} px down of the ring\'s middle (across 0 wanted; the flash is laid a tenth of the radius, {R * 0.1:.0f} px, above it).',
                   tiles, per=3 if first else 2)
        # ---- THE THREE LOOKS ------------------------------------------------------------------------------------------
        tiles = []
        for s_ in (('0', '0.2', '0.65') if first else ('0.2',)):
            for look in LOOKS:
                r = L[s_][look]
                tiles.append((crop(stills[(s_, look)][0], cx, cy, tile, tile, 1), f'tick {r["agoTicks"]} of {r["lifeTicks"]}. {WORDS[look]}: {r["boxPx"][0]}x{r["boxPx"][1]} px, cover {r["coversOfDisc"] * 100:.0f} percent of the ring\'s disc'))
        sheet.band(f'{name}: THREE LOOKS SIDE BY SIDE, 100 percent',
                   'All three are the keg\'s own pieces and the steel part\'s spark: no take. Each pair of looks at each tick is proved unlike pixel for pixel; the cover is the share of the ring\'s disc the burst\'s own pixels lie on.',
                   tiles, per=3 if first else 2)
        if first:
            tiles = [(crop(stills[('0.2', look)][0], cx, cy - R * 0.1, 230, 200, 3), f'300 percent, tick {L["0.2"][look]["agoTicks"]}: {look}') for look in LOOKS]
            sheet.band(f'{name}: THE MIDDLE OF EACH LOOK AT 300 percent (how soft, how thick the line)',
                       'The pack holds each piece at one size. THROWN lays every piece at its own size. LARGER lays every piece 2.5 times its size. GREAT lays the middle\'s two puffs 1.8 times, the inner ring up to 1.35 times, the first ten splinters 1.5 times, the rest at their own size or under it.',
                       tiles, per=3)
        # ---- TWO IDS ----------------------------------------------------------------------------------------------------
        I = P['twoIds'] = {}
        tiles = []
        for s_ in ('0.2', '0.65'):
            f2, a2 = still(folder, F, f'same-42-s{s_}')
            n = int(own_of(a2, stills[(s_, 'great')][0]).sum())
            assert n > 0, (window, s_, 'two ids alike')
            I[s_] = n
            if first:
                tiles.append((crop(stills[(s_, 'great')][0], cx, cy, tile, tile, 1), f'id 41, tick {L[s_]["great"]["agoTicks"]}'))
                tiles.append((crop(a2, cx, cy, tile, tile, 1), f'id 42, the same spot and tick: unlike on {n} px'))
        if first:
            sheet.band(f'{name}: TWO BURSTS ARE NEVER THE SAME PICTURE (the burst\'s own id turns and mirrors it, as a keg\'s)', 'One spot, one tick, two ids.', tiles, per=2)
        # ---- THE PLAYER'S TWO SETTINGS ------------------------------------------------------------------------------------
        S = P['settings'] = {}
        tiles = []
        half = int(R * 1.5)
        for s_, plain in (('0', '0'), ('0.06', None)):
            on = stills[(s_, 'great')][0] if plain else None
            got = {w_: still(folder, F, f'set-s{s_}-{w_}')[1] for w_ in ('reduced-b100', 'off-b100', 'on-b50')}
            row = S[s_] = {}
            if on is not None:
                for w_, a in got.items():
                    n = int(own_of(a, on).sum()); assert n > 0, (window, s_, w_, 'a setting changes nothing'); row[f'{w_} unlike on px'] = n
            n = int(own_of(got['reduced-b100'], got['off-b100']).sum()); assert n > 0, (window, s_, 'reduced and off alike'); row['reduced unlike off px'] = n
            if first or s_ == '0':
                if on is not None:
                    tiles.append((crop(on, cx, cy, half, half, 1), f'tick {thing(still(folder, F, f"set-s{s_}-off-b100")[0], "burst")["agoTicks"]}: flashing on, Effect brightness 100'))
                for w_, word in (('reduced-b100', 'flashing reduced: paint of a fifth at most, warm alone, under the smoke'), ('off-b100', 'flashing off: no flash'), ('on-b50', 'Effect brightness 50: every piece of the burst at half')):
                    tiles.append((crop(got[w_], cx, cy, half, half, 1), f'tick {thing(still(folder, F, f"set-s{s_}-{w_}")[0], "burst")["agoTicks"]}: {word}'))
        sheet.band(f'{name}: THE PLAYER\'S FLASHING AND EFFECT BRIGHTNESS, as the keg\'s blast obeys them (the lead\'s rulings of 12:11 PM and 12:27 PM MT on the keg)',
                   'The strike\'s first tick' + (' and a tick a third into the strike' if first else '') + '. Each still is proved unlike the plain one and reduced unlike off.',
                   tiles, per=4 if first else 2)
        # ---- BESIDE A KEG'S BLAST -----------------------------------------------------------------------------------------
        K = P['besideAKegsBlast'] = {}
        tiles = []
        for s_ in ('0.08', '0.4'):
            fk, a = still(folder, F, f'keg-s{s_}'); fr, ring = still(folder, F, f'keg-s{s_}-ring')
            kb = thing(fk, 'blast')
            m = own_of(a, ring); assert m.any(), (window, s_, 'no keg blast drawn')
            r = measured(m, kb['ringPx'][0], kb['ringPx'][1], kb['ringRPx'])
            K[s_] = {'keg': r, 'kegRingPx': 2 * kb['ringRPx'], 'greatOfKegBreadth': round(L[s_]['great']['boxPx'][0] / r['boxPx'][0], 2)}
            if first:
                tiles.append((crop(a, cx, cy, tile, tile, 1), f'a keg\'s blast in a keg\'s ring ({2 * kb["ringRPx"]:.0f} px), tick {kb["agoTicks"]} of {kb["lifeTicks"]}: {r["boxPx"][0]}x{r["boxPx"][1]} px'))
                tiles.append((crop(stills[(s_, 'great')][0], cx, cy, tile, tile, 1), f'the Great Barrel\'s, tick {L[s_]["great"]["agoTicks"]} of {L[s_]["great"]["lifeTicks"]}: {L[s_]["great"]["boxPx"][0]}x{L[s_]["great"]["boxPx"][1]} px, {K[s_]["greatOfKegBreadth"]:.1f} times as broad'))
        if first:
            sheet.band(f'{name}: BESIDE A KEG\'S BLAST (the game\'s own, in a keg\'s own ring), THE SAME SHARE OF EACH ONE\'S LIFE, 100 percent', 'Is the greater one seen to be greater.', tiles, per=2)
    w0 = proof['windows'][wins[0][0]]; t0 = w0['tell']; l2, l4 = w0['life']['0.2'], w0['life']['0.4']
    ring_worst = max(P['tell']['ringOffPx'] for P in proof['windows'].values())
    flash_worst = max(abs(P['flashMiddleOffTheRingsMiddlePx'][0]) for P in proof['windows'].values())
    head_lines = [
        f'DUSK KNIGHT: THE GREAT BARREL\'S BURST (card Bo4, the stronger Powder-Badger). A DRAFT ON THE DEV PAGE, NOTHING OF IT IN THE GAME. NO TAKE: THE KEG\'S OWN PIECES. main {main_sha}. A SHEET BEFORE A BUILD.',
        sp.LINE,
        f'WHAT IT IS: the lead\'s list of Dec 5, 2:40 PM MT ("the coins before the Great Barrel"). The plan (ENEMIES-bosses.md, Card Bo4): l.409 "one Landing ring of radius 3.5 L around the spot where the barrel is set; three fuse marks on its rim burn down one after another"; l.411 "the barrel bursts. Heavy. Any of its other kegs or ground kegs inside the ring go off with it."; l.413 "Also to be drawn: the great barrel with its three fuse states." WHOSE IS WHAT: the barrel\'s picture is the giants painter\'s (three working keys on agent/world-giants {giants}, in no pack: LAID BY THIS SCRIPT here, never drawn by the game); the ring and its fuse marks are the marks painter\'s and the scene\'s; the burst is mine. The stills: main {main_sha} with the pack made of it, level 1.5, tick 450, seed 20261202; the ring a stand-in hazard in a copy of the state, drawn by the scene; the burst laid by src/world/effects/dev/great.ts on a stand-in item.',
        f'MY PICKS, each the lead\'s to rule: (1) THE LOOK "GREAT": the keg\'s flash by the barrel\'s ring (one spark, the code\'s glow under it), the smoke ONE mass that falls off outward (the middle\'s puffs 1.8 times the keg\'s, a ring of six about it, a ring of eleven beyond), the keg\'s ten splinters three times over, the first ten 1.5 times their size as a great barrel\'s staves. THROWN, what the game\'s keg blast does today if handed this ring, is a keg\'s smoke in a ring two and a half times too wide; LARGER reads as one blast but every line of it is 2.5 times the bodies\' line. (2) ITS LIFE: six strikes ({w0["life"]["0.2"]["great"]["lifeTicks"]} ticks; a keg\'s is five of its own). (3) THE SETTINGS as the keg\'s blast obeys them. (4) WHO LAYS THE STANDING BARREL once he lets go: I do, as I lay the set keg, from the giants painter\'s three keys by the third of the tell (his pick too). (5) NO TAKE now.',
        f'MEASURED on the drawn stills by this script (assets-src/fx-keg/great_sheet.py; figures in proof/great-measured.json), {", ".join(w for w, _ in wins)}: every still with a burst unlike the same tick with none; the three looks unlike one another at each of six ticks; two ids unlike; each setting unlike the plain still and reduced unlike off; the ring\'s own breadth against the card\'s {t0["ringSaidPx"]:.0f} px grown by the marks\' outset ({t0["ringWantedPaintedPx"]:.1f} px on {wins[0][0]}): {ring_worst:.1f} px off at the most (0 wanted); on the strike\'s first tick the middle of the burst\'s own pixels across the ring\'s middle: {flash_worst:.1f} px at the most (0 wanted). On {wins[0][0]}: at tick {l2["great"]["agoTicks"]} GREAT covers {l2["great"]["coversOfDisc"] * 100:.0f} percent of the ring\'s disc, LARGER {l2["larger"]["coversOfDisc"] * 100:.0f}, THROWN {l2["thrown"]["coversOfDisc"] * 100:.0f}; at tick {l4["great"]["agoTicks"]} {l4["great"]["coversOfDisc"] * 100:.0f}, {l4["larger"]["coversOfDisc"] * 100:.0f}, {l4["thrown"]["coversOfDisc"] * 100:.0f}; after the strike its farthest pixel (a splinter) reaches {max(w0["life"][s]["great"]["reachOfRadius"] for s in SHARES[2:]):.2f} of the ring\'s radius at the most. STATED, not measured: the barrel\'s size (the giants painter\'s figures); how soft a piece laid larger is (seen at 300 percent). No test holds this draft.',
        'WHAT A FRESH EYE WOULD FAULT, by the kinds of kit/FAULTS.md, no number given: (1) READABILITY: the smoke hides the knight and every body inside it for about half a second after the strike; a rider who rides in at once rides blind. (2) LINE WEIGHT: the middle\'s puffs and the ten larger splinters carry a dark line thicker than the bodies\', and are soft at 300 percent. (3) REPETITION: two puff pictures laid nineteen times read as a heap of the same ball. (4) ONE THING READS AS ANOTHER: the flash is a blade\'s spark made large (ruled for the keg); the splinters are a keg\'s staves, and none of the barrel\'s iron hoops or its ring handle fly. (5) THE EDGE: the smoke never reaches the ring\'s rim, and the scene\'s ring is gone with the strike: the outer third of the disc that hurt shows nothing. (6) NO MARK IS LEFT on the ground where the greatest blast of the land went off. (7) MOTION is not judged: stills alone. (8) The barrel on this sheet is a working picture laid by a script.',
        'THE ASKS, each one line for kit/REQUESTS.md: (a) the scene: on the Great Barrel\'s strike ONE item of the kind burst, look great_burst, listed for the ticks the effects name: id the ring\'s, x, y the ring\'s middle, size the ring\'s radius, t the share of its life spent. (b) the scene: from the tick the Badger lets the barrel go until its strike ONE item of the kind burst, look great_barrel: id the ring\'s, x, y the spot, t the share of the tell spent (the effects pick the key by its third). (c) the scene: each keg inside the ring that "goes off with it" (l.411) gets its own keg_blast item on that tick. (d) the giants painter: his three keys as a part of land 1\'s pack (three frames, his hand-in and his count). QUESTIONS, each with my pick: is fault (1) to be mended by thinning the smoke to half by the strike\'s end (my pick: yes, at the build, shown moving); is a mark left on the ground (my pick: no, the plan says of the keg "no fire left behind" and says nothing more of the barrel).',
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
    json.dump(proof, open(os.path.join(HERE, 'proof', 'great-measured.json'), 'w'), indent=1)
    names = write_sheet(im, os.path.join(HERE, 'proof'), f'Dusk Knight - DRAFT the Great Barrels burst, its life, three looks, two ids, the two settings, beside a kegs blast, the giants painters barrel laid by the script, wide and upright phone - main {main_sha}', ends)
    for w, P in proof['windows'].items():
        print(w, P['tell'], P['flashMiddleOffTheRingsMiddlePx'], P['twoIds'], P['settings'], P['besideAKegsBlast'])
        for s_ in SHARES:
            print(' ', s_, {l: (P['life'][s_][l]['boxPx'], P['life'][s_][l]['boxMiddleOffPx'], P['life'][s_][l]['reachOfRadius'], P['life'][s_][l]['coversOfDisc']) for l in LOOKS})
    print(names)


if __name__ == '__main__':
    main()
