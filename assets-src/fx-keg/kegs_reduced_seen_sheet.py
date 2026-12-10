#!/usr/bin/env python3
"""IS THE KEGS' REDUCED FLASH SEEN AT 100 PERCENT ON THE iPAD AND THE SIDEWAYS PHONE? One sheet, proved, for the look list.

The lead's mail of Dec 5, 2026, 2:45 PM MT: the faint reduced flash is KEPT, and a row stands on the look list:
whether the kegs' reduced flash is seen at play at 100 percent on the iPad and the sideways phone. This sheet sets
the three words of `flashing` (on, reduced, off) side by side in those two windows at 100 and 300 percent, on the
strike's first tick and a third into the strike, and MEASURES the reduced flash on the drawn stills. It rules
nothing and builds nothing: whether a faint thing is seen AT PLAY is an eye's call, Brandon's or the lead's.

The stills: `node src/world/effects/dev/still.mjs --kegsbuilt 450 --kegspart settings --level 1.5 --packed <pack>`
(the game's own painters of src/world/effects/kegs.ts on stand-in items; stand-in Landing rings in a copy of the
state, drawn by the scene; nothing of the rules' state written).

  python3 -u assets-src/fx-keg/kegs_reduced_seen_sheet.py --main <sha7> ipad:<folder> phoneSideways:<folder>

PROVED before the sheet is written (the script stops where a check fails): on, reduced and off are unlike one
another and each is unlike the ring alone, in both windows, on both ticks. MEASURED on the drawn stills, inside the
ring's box: THE REDUCED FLASH'S OWN PIXELS (those of the still under reduced unlike the still under off: off lays no
flash, and the smoke and the splinters are the same in both): their count, the share of the ring's disc they
cover, and how far each stands from the still under off in luminance (0 to 255): mean, middle, the 95th of a
hundred and the most; the same for the flash under on; and the middle of the flash's pixels against the ring's
middle (said, not bounded). A pixel is counted inside INNER of the ring's radius alone: the scene draws the
ring's own rim otherwise under on than under reduced and off, and the rim is no flash. The figures go to
proof/kegs-reduced-seen-measured.json. No bound of seeing is typed: the figures are set beside the flash under on.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-quarrel')); sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-rings')); sys.path.insert(0, HERE)
import sheet_proof as sp
from sheet_file import write_sheet
from kegs_built_sheet import Sheet, W, PAD, BG, INK, DIM, facts_of, still, crop

WORDS = ('on', 'reduced', 'off')
INNER = 0.9   # of the script's own measure: the share of the ring's radius inside which a pixel is counted (the rim left out)


def lum(a):
    return a[..., 0].astype(float) * 0.2126 + a[..., 1].astype(float) * 0.7152 + a[..., 2].astype(float) * 0.0722


def box(a, cx, cy, half):
    x0, y0 = int(round(cx - half)), int(round(cy - half))
    return a[y0:y0 + 2 * int(half), x0:x0 + 2 * int(half)], x0, y0


def flash_of(a, off, cx, cy, R):
    """The flash's own pixels in the ring's box: those of `a` unlike the still under off."""
    half = int(R + 4)
    A, x0, y0 = box(a, cx, cy, half); B, _, _ = box(off, cx, cy, half)
    # INSIDE the ring's disc alone (INNER of its radius): the scene draws the ring's own rim otherwise under on than under reduced and off, and the rim is no flash
    yy, xx = np.mgrid[0:A.shape[0], 0:A.shape[1]]
    inside = (xx + x0 + 0.5 - cx) ** 2 + (yy + y0 + 0.5 - cy) ** 2 <= (INNER * R) ** 2
    m = (A != B).any(axis=2) & inside
    if not m.any():
        return None
    g = np.abs(lum(A) - lum(B))[m]
    c = np.abs(A.astype(int) - B.astype(int)).max(axis=2)[m]
    ys, xs = np.nonzero(m)
    return {'px': int(m.sum()), 'ofTheRingsDisc': round(float(m.sum() / inside.sum()), 3),
            'lumOffMean': round(float(g.mean()), 1), 'lumOffMiddle': round(float(np.median(g)), 1), 'lumOff95': round(float(np.percentile(g, 95)), 1), 'lumOffMost': round(float(g.max()), 1),
            'channelOffMiddle': int(np.median(c)), 'channelOffMost': int(c.max()),
            'pxOverTheMiddleOfOn': None,
            'boxPx': [int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)],
            'middleOffTheRingPx': [round(float((xs.max() + xs.min() + 1) / 2 + x0 - cx), 1), round(float((ys.max() + ys.min() + 1) / 2 + y0 - cy), 1)]}


def differ(a, off, cx, cy, side, gain):
    """THE SCRIPT'S OWN PICTURE (not of the game): how far each pixel of the still stands from the still under off, as grey, times `gain`."""
    A = crop(a, cx, cy, side, side, 1); B = crop(off, cx, cy, side, side, 1)
    d = np.abs(np.asarray(A).astype(int) - np.asarray(B).astype(int)).max(axis=2)
    return Image.fromarray(np.clip(d * gain, 0, 255).astype(np.uint8)).convert('RGB')


def main():
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    wins = [a.split(':') for a in sys.argv[1:] if ':' in a]
    sheet, proof = Sheet(), {'main': main_sha, 'windows': {}}
    for window, folder in wins:
        P = proof['windows'][window] = {}
        name = sp.NAMES[window]
        F = facts_of(folder, 'kegsbuilt', window)
        k = F[0]['pxPerL']; P['pxPerL'] = k
        fb, bare = still(folder, F, 'bare')
        fr, rings = still(folder, F, 'set-rings')
        assert (rings != bare).any(), (window, 'no ring drawn')
        got = {w: still(folder, F, f'set-{w}-b100') for w in WORDS}
        for i, a in enumerate(WORDS):
            assert (got[a][1] != rings).any(), (window, a, 'no blast drawn')
            for b in WORDS[i + 1:]:
                assert (got[a][1] != got[b][1]).any(), (window, a, b, 'two stills alike')
        blasts = fr['laid']['things']
        strike = got['on'][0]['laid']['things'][0]['strikeTicks']
        rows = []
        for n, b in enumerate(blasts):
            cx, cy = b['ringPx']; R = b['ringRPx']
            for w in WORDS:
                assert got[w][0]['laid']['things'][n]['agoTicks'] == b['agoTicks']
            # the three words unlike one another INSIDE this ring's box too (each tick by itself)
            half = int(R + 4)
            for i, a in enumerate(WORDS):
                for c in WORDS[i + 1:]:
                    assert (box(got[a][1], cx, cy, half)[0] != box(got[c][1], cx, cy, half)[0]).any(), (window, b['agoTicks'], a, c, 'alike in the ring')
            red = flash_of(got['reduced'][1], got['off'][1], cx, cy, R); on = flash_of(got['on'][1], got['off'][1], cx, cy, R)
            assert red is not None and on is not None, (window, b['agoTicks'], 'no flash found')
            # how many of the reduced flash's pixels stand as far from off as the MIDDLE pixel of the flash under on does
            A, _, _ = box(got['reduced'][1], cx, cy, half); B, _, _ = box(got['off'][1], cx, cy, half)
            yy, xx = np.mgrid[0:A.shape[0], 0:A.shape[1]]; bx0, by0 = int(round(cx - half)), int(round(cy - half))
            g = np.abs(lum(A) - lum(B))[(xx + bx0 + 0.5 - cx) ** 2 + (yy + by0 + 0.5 - cy) ** 2 <= (INNER * R) ** 2]
            red['pxOverTheMiddleOfOn'] = int((g >= on['lumOffMiddle']).sum()); on.pop('pxOverTheMiddleOfOn')
            red['ofOnMean'] = round(red['lumOffMean'] / on['lumOffMean'], 2)
            rows.append({'agoTicks': b['agoTicks'], 'strikeTicks': strike, 'ringRPx': R, 'reduced': red, 'on': on})
        P['blasts'] = rows
        for n, b in enumerate(blasts):
            cx, cy = b['ringPx']; R = b['ringRPx']; r = rows[n]; red, on = r['reduced'], r['on']
            side = int(2 * R + 90)
            when = 'THE STRIKE\'S FIRST TICK' if b['agoTicks'] == 0 else f'TICK {b["agoTicks"]} OF THE STRIKE\'S {strike}'
            t100 = [(crop(rings, cx, cy, side, side, 1), 'the ring alone (no blast), 100 percent')]
            caps = {'on': f'Flashing ON, 100 percent. The flash\'s own pixels (unlike OFF): {on["px"]} px, {on["ofTheRingsDisc"]:.2f} of the disc counted; off OFF in luminance: mean {on["lumOffMean"]}, middle {on["lumOffMiddle"]}, most {on["lumOffMost"]} (of 255).',
                    'reduced': f'Flashing REDUCED, 100 percent. The flash\'s own pixels (unlike OFF): {red["px"]} px, {red["ofTheRingsDisc"]:.2f} of the disc counted; off OFF in luminance: mean {red["lumOffMean"]}, middle {red["lumOffMiddle"]}, 95th of a hundred {red["lumOff95"]}, most {red["lumOffMost"]} (of 255): {red["ofOnMean"]:.2f} of ON\'s mean; {red["pxOverTheMiddleOfOn"]} px stand as far off as ON\'s middle pixel.',
                    'off': 'Flashing OFF, 100 percent: no flash at all; the smoke and the splinters stand.'}
            for w in WORDS:
                t100.append((crop(got[w][1], cx, cy, side, side, 1), caps[w]))
            sheet.band(f'{name}: {when}, ON, REDUCED AND OFF AT 100 PERCENT (the window\'s own pixels)',
                       f'The ring {2 * R:.0f} px across. THE RING\'S OWN RIM is the scene\'s and is drawn otherwise under ON than under REDUCED and OFF (seen here, not mine): the flash is counted inside {INNER} of the ring\'s radius alone, the rim left out. PROVED unlike: on, reduced and off against one another and each against the ring alone. Under reduced the flash is plain warm paint of a fifth at most, laid UNDER the smoke and the splinters, no added light; it holds that fifth while the strike\'s share left stands over a fifth (READ in src/world/effects/kegs.ts l.279 to 281; the strike is {strike} ticks).',
                       t100, per=4)
            z = 3; zs = int(2 * R * 0.7)
            t300 = [(crop(got['reduced'][1], cx, cy, zs, zs // 2, z), f'REDUCED, {z * 100} percent, the middle of the ring'),
                    (crop(got['off'][1], cx, cy, zs, zs // 2, z), f'OFF, {z * 100} percent, the same place')]
            sheet.band(f'{name}: {when}, REDUCED BESIDE OFF AT {z * 100} PERCENT', 'The same place of the two stills; what is unlike between them is the reduced flash alone.', t300, per=2)
            sheet.band(f'{name}: {when}, THE SCRIPT\'S OWN PICTURES (not of the game): how far each pixel stands from the still under OFF',
                       'Grey: the greatest of the three colours\' differences against OFF. Left: REDUCED, as it is. Middle: REDUCED, eight times over (so that its shape is seen). Right: ON, as it is.',
                       [(differ(got['reduced'][1], got['off'][1], cx, cy, side, 1), 'REDUCED against OFF, as it is'), (differ(got['reduced'][1], got['off'][1], cx, cy, side, 8), 'REDUCED against OFF, eight times over'), (differ(got['on'][1], got['off'][1], cx, cy, side, 1), 'ON against OFF, as it is')], per=3)
    said = []
    for w, Pw in proof['windows'].items():
        for r in Pw['blasts']:
            red = r['reduced']
            said.append(f'{sp.NAMES[w]}, tick {r["agoTicks"]}: {red["px"]} px ({red["ofTheRingsDisc"]:.2f} of the disc), off OFF mean {red["lumOffMean"]}, middle {red["lumOffMiddle"]}, most {red["lumOffMost"]} of 255, {red["ofOnMean"]:.2f} of ON\'s mean')
    head_lines = [
        f'DUSK KNIGHT: IS THE KEGS\' REDUCED FLASH SEEN AT 100 PERCENT ON THE iPAD AND THE SIDEWAYS PHONE? ON, REDUCED AND OFF SIDE BY SIDE, MEASURED. FOR THE LOOK LIST: NOTHING BUILT, NOTHING RULED. main {main_sha}.',
        sp.LINE,
        'WHAT IT IS: the lead\'s row of Dec 5, 2:45 PM MT (the faint reduced flash is KEPT; a look: whether it is seen at play at 100 percent on the iPad and the sideways phone). The stills are the game\'s own painters (src/world/effects/kegs.ts, as handed in at 213eb4c1) on stand-in items of the dev page; no Badger stands here and nothing moves: a still is not play, and whether a faint thing is seen in a fight is an eye\'s call.',
        'MEASURED on the drawn stills by this script (assets-src/fx-keg/kegs_reduced_seen_sheet.py; figures in proof/kegs-reduced-seen-measured.json): on, reduced and off unlike one another and each unlike the ring alone, both windows, both ticks. THE REDUCED FLASH\'S OWN PIXELS (unlike the still under off), inside ' + str(INNER) + ' of the ring\'s radius (the rim left out): ' + '; '.join(said) + '.',
        'WHAT A FRESH EYE WOULD FAULT, by the kinds of kit/FAULTS.md, no number given: (1) TOO FAINT TO READ: at 100 percent the reduced flash is a few thin warm rays about the smoke and a slight warming of the ground under them; on a still it is found when it is looked for beside OFF; it is not what tells the blast. (2) ONE THING READS AS ANOTHER: where it is seen it reads as scratches of the ring\'s own fill a shade warmer, not as a burst of light. (3) THE SETTING DOES LITTLE THAT IS SEEN: a player who picks reduced gets nearly what off gives; the smoke and the splinters carry the blast under both, and they are the same under both. (4) NOT MINE, SEEN HERE: the ring\'s own rim is pale on the strike\'s first tick under ON and dark under REDUCED and OFF (the scene\'s; said so that it is not taken for the flash).',
        f'MY READING, STATED (an eye\'s, not a measure): ON A STILL at 100 percent the reduced flash IS seen, faintly, in both windows, and the two windows are alike to the figure (the ring is {2 * proof["windows"][wins[0][0]]["blasts"][0]["ringRPx"]:.0f} and {2 * proof["windows"][wins[-1][0]]["blasts"][0]["ringRPx"]:.0f} px across). AT PLAY: UNKNOWN: nothing moves here; it holds its fifth while the strike\'s share left stands over a fifth (READ in src/world/effects/kegs.ts l.279 to 281; the strike is {proof["windows"][wins[0][0]]["blasts"][0]["strikeTicks"]} ticks) and is gone with the strike; my guess is that it passes unseen in a fight and that the smoke and the splinters tell the player the keg went off. MY PICK: leave it as ruled (kept, faint): reduced is the word of a player who asked for less flash, and the blast still reads; the row stays on the look list for Brandon\'s eye at play. If he wants it seen, two ways, neither built: a greater share of paint under reduced (a number of the settings\' plan, not mine to type), or no flash at all under reduced, said plainly.',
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
    json.dump(proof, open(os.path.join(HERE, 'proof', 'kegs-reduced-seen-measured.json'), 'w'), indent=1)
    names = write_sheet(im, os.path.join(HERE, 'proof'), f'Dusk Knight - the kegs flash under Flashing on, reduced and off at 100 and 300 percent on the iPad and the sideways phone, the reduced flash measured - main {main_sha}', ends)
    for s in said:
        print(s)
    print(names)


if __name__ == '__main__':
    main()
