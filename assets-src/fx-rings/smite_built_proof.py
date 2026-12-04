#!/usr/bin/env python3
"""The proof sheet of FX 21, the Smite's rays as built (the cure C of the sheet `smite_cure_proof.py`, the lead's
YES of Dec 3, 2026, 9:17 PM MT): the same two places of the wide window (ticks 17951 and 33861 of
replays/la1-1-none-seed-0.json), beside the approved FX5-4_m1 and FX5-3, and one Smite in each of the other three
windows from that window's own judged ride (judged/), tick by tick at 100 and 400 percent; and the three faults a
fresh eye names, in words on the sheet.

Run from the repository's root, after the stills (each run packs the art first into its own out folder):
    S="node src/world/effects/dev/still.mjs"
    $S --windows wide --replay replays/la1-1-none-seed-0.json --seed 0 --tick 17951 --more 17952,...,17959 --out out/work/fx21/wide-17951
    $S --windows wide --replay replays/la1-1-none-seed-0.json --seed 0 --tick 33861 --more 33862,...,33869 --out out/work/fx21/wide-33861
    for each of ipad, phoneUpright, phoneSideways (its file judged/la1-1-none-seed-20261202-<ipad|phone-upright|phone-sideways>.json):
        $S --windows <w> --replay judged/<its file> --seed 20261202 --find 300,46000 --out out/work/fx21/find-<w>
        $S --windows <w> --replay judged/<its file> --seed 20261202 --tick T --more T+1,...,T+8 --out out/work/fx21/<w>-T
    mkdir -p /tmp/ref; for k in FX5-3 FX5-4_m1: git show "origin/main:<its path under references/approved/>" > /tmp/ref/$k.png
    python3 assets-src/fx-rings/smite_built_proof.py out/work/fx21 "<the tree, in words>" /tmp/ref ipad:T phoneUpright:T phoneSideways:T

JPEG of quality 92 into assets-src/fx-rings/proof/, at most 3 MB a file (sheet_file.py). Nothing is repainted.
"""
import json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import redraw_proof as R  # noqa: E402
from redraw_proof import about, big, row  # noqa: E402
from sheet_file import write_sheet  # noqa: E402

OUT, TREE, REF = os.path.abspath(sys.argv[1]), sys.argv[2], sys.argv[3]
OTHERS = [(a.split(':')[0], int(a.split(':')[1])) for a in sys.argv[4:]]
WIDE_RIDE = 'replays/la1-1-none-seed-0.json'
JUDGED = {'ipad': 'judged/la1-1-none-seed-20261202-ipad.json', 'phoneUpright': 'judged/la1-1-none-seed-20261202-phone-upright.json', 'phoneSideways': 'judged/la1-1-none-seed-20261202-phone-sideways.json'}
SIZES = {'wide': '1920x1080', 'ipad': '2048x1536', 'phoneUpright': '1179x2556', 'phoneSideways': '2556x1179'}
SCENES = [('wide', WIDE_RIDE, 17951, 'A SMITE ON THE NAMED ELITE'), ('wide', WIDE_RIDE, 33861, 'A SMITE AMONG PLAIN SPARKS IN A CROWD')] + [(w, JUDGED[w], t, 'ONE SMITE OF THE WINDOW\'S OWN JUDGED RIDE') for w, t in OTHERS]
WIDE_PX = 80      # the wide window's pixels a L as the stills' facts say them: the cuts of another window are sized by its own


def facts(folder, window):
    out, replay = {}, None
    for name in sorted(os.listdir(os.path.join(OUT, folder))):
        if name.startswith('FACTS') and name.endswith('.json'):
            d = json.load(open(os.path.join(OUT, folder, name)))
            replay = d.get('replay')
            if not str(d.get('rideAs', {}).get(window, '')).startswith('as recorded'):
                raise SystemExit(f'{folder}: the ride is not ridden as it was recorded')
            for r in d.get('stills', []):
                if isinstance(r, dict) and r.get('mode') == 'painted' and r.get('window') == window:
                    out[r['tick']] = r
    return out, replay


def main():
    unit = json.load(open(os.path.join(R.ROOT, 'src', 'data', 'settings.json')))['enemy_fodder_body_radius_L']['value']
    rows = [row('DUSK KNIGHT: THE SMITE\'S RAYS AS BUILT (FX 21, THE CURE C), THE FOUR WINDOWS, 100 AND 400 PERCENT. A dev-page proof on the real rules.', size=40),
            row(f'THE TREE: {TREE}. THE PLAN: game-plan/GAME-PLAN-systems.md l.177, "a short burst of rays at the hit". THE MANAGER\'S WORD (BUILD-36B): "the body\'s white flash over the rays\' first ticks, and a gold burst that reads as one more gold spark". '
                'THE CURE C, RULED YES by the lead on Dec 3, 2026, 9:17 PM MT: a cross of four rays and a round heart, the rays laid as paint under their light and held whole for the ticks the body\'s white flash stands, then fading to the end of the spark\'s life. '
                'Every piece is the frame burst of assets-src/fx-rings/ (generated, gpt_image_2_6_flare): no new picture, no take. '
                f'THE STILLS: the dev page of the level, the scene\'s own look smite at the tick the rules\' event says smite (MEASURED in every still\'s facts: a painted spark of the look smite at each of the nine ticks). The wide window: {WIDE_RIDE}, a stored ride of main, '
                'the same two ticks as the cure sheet. The other three windows: each its own judged ride of judged/ (seed 20261202), a Smite found by --find 300,46000 in that window\'s view. '
                'EVERY RIDE IS RIDDEN AS IT WAS RECORDED (the file\'s own start and view; MEASURED: each ends in clear at the tick its file says). ON THE CURE SHEET IT WAS NOT, a fault of this dev page mended in FX 21: it played the file\'s inputs in a field without the HUD strip, '
                'a run of the real rules that leaves the recorded ride; so tick 17951 is the same hit here and there, and the crowd of tick 33861 is another (61 bodies there). '
                'Effect brightness 100, flashing on, no Reduce Motion. Each place: the ticks +0 to +8 at 100 PERCENT (the game\'s size in that window), then the same ticks at 400 PERCENT (enlarged for the reader: not the game\'s size).')]
    ref = lambda k: Image.open(os.path.join(REF, f'{k}.png')).convert('RGB')
    m1, atk = about(ref('FX5-4_m1'), 666, 470, 460, 380), about(ref('FX5-3'), 1153, 480, 460, 380)
    small = lambda im: im.resize((im.width // 4, im.height // 4), Image.LANCZOS)
    rows.append(row('THE APPROVED PICTURES THE CROSS IS HELD AGAINST (cuts, not repainted): FX5-4_m1, Holy death moment 1, the star on a hound, at the picture\'s size and at a quarter (its hound then about as wide as an elite at the wide window); '
                    'FX5-3, Holy attack, the star at its heart, the same two sizes. Both: a white heart, four long thin rays upright, pale gold; neither is a round spray.',
                    [m1, small(m1), atk, small(atk)], gap=24))
    said = {}
    for window, ride, tick, what in SCENES:
        folder = f'{window}-{tick}'
        f, replay = facts(folder, window)
        if replay != ride:
            raise SystemExit(f'{folder}: the stills are of {replay}, not of {ride}')
        first = f[tick]
        e = [x for x in first.get('recent', []) if x['type'] == 'smite' and x['tick'] == tick][0]
        body = min(first['inView'], key=lambda b: (b['px'] - e['px']) ** 2 + (b['py'] - e['py']) ** 2)
        c = first['counts']['painted']
        ticks = [tick + o for o in range(9)]
        for t in ticks:
            one = f[t]
            if one.get('brightnessPct') != 100 or 'smites' in one or 'flashing' in one or 'sceneReduceMotion' in one or 'stillRays' in one or one['counts']['painted'].get('spark|smite|', 0) < 1:
                raise SystemExit(f'{folder} at {t}: the still does not say this row (brightness 100, the scene\'s own look, a painted spark of the look smite)')
        k = first['pxPerL'] / WIDE_PX
        up = round(30 * k)
        px = lambda share: round(share * unit * first['pxPerL'])
        said[(window, tick)] = (body, first, px(7))
        rows.append(row(f'{window.upper()} {SIZES[window]} ({first["pxPerL"]:.1f} px a L). {what}: {ride}, TICK {tick} AND THE EIGHT AFTER IT, on {body["body"]}, form {body["form"]} (radius {body["rPx"]} px; the cross {px(7)} px from tip to tip); '
                        f'{first["bodies"]} bodies, {c.get("spark||", 0)} plain sparks and {c.get("number||", 0)} numbers painted at the tick of the hit.', size=30))
        pics = [Image.open(os.path.join(OUT, folder, f'level-{window}-t{t}-painted.png')).convert('RGB') for t in ticks]
        rows.append(row('100 percent, ticks +0 to +8:', [about(p, e['px'], e['py'] - up, 248, 220) for p in pics], gap=16))
        # five cuts a row in every window: a cut is no wider than the sheet holds five of at 400 percent
        cuts = [big(about(p, e['px'], e['py'] - up, min(round(104 * k), 114), round(100 * k)), 4) for p in pics]
        rows.append(row('400 percent, ticks +0 to +4:', cuts[:5], gap=16, size=22))
        rows.append(row('400 percent, ticks +5 to +8:', cuts[5:], gap=16, size=22))
    body, first, tips = said[('wide', 17951)]
    rows.append(row('WHAT IS SEEN (MEASURED on these stills by eye; no number until the comparison sets exist): on the white flash of the ticks +0 to +2 the cross is seen from the tick of the hit, where the rays as they were are nothing but a gold fringe; '
                    'from +3 it is a four-pointed cross of light with a round heart, fading to the end of the spark\'s life; beside plain sparks it is told by its shape. '
                    'THE THREE FAULTS A FRESH EYE NAMES (kinds of kit/FAULTS.md): '
                    '(1) COVERS WHAT MUST BE READ: for the flash\'s ticks the cross is paint on the body\'s middle; '
                    '(2) ONE THING READS AS ANOTHER: on the named elite a Lance\'s thrust of the same gold crosses it from tick +2; '
                    f'and the cross\'s tips pass an elite\'s outline ({tips} px from tip to tip at the wide window, the body {round(2 * body["rPx"])} px across): allowed by the lead (9:17 PM MT) as a hit\'s effect in the air, as FX5-4_m1 carries its star\'s rays past the body; '
                    '(3) DOES NOT MATCH THE APPROVED PICTURE CLOSELY: the star of FX5-4_m1 has a white heart and hair-thin pale rays; this cross is the kept gold starburst squeezed, golder and thicker. '
                    'Whether a ray frame of its own is wanted (a take) is Brandon\'s eye on the built rev beside FX5-4_m1. '
                    'NOT TOUCHED: the body\'s white flash (the bodies\' painter\'s; the plan\'s HitFlash_s), the number (the marks\' painter\'s, laid last by the scene, over the rays), the scene\'s list and order. '
                    'NOT SHOWN: Reduce Motion, Flashing off and brightness under 100 (each held by a test of tests/world/effects/smite.test.ts; no still).'))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    write_sheet(sheet, os.path.join(HERE, 'proof'), 'Dusk Knight - The Smite rays as built FX 21 a cross laid as paint under its light the four windows beside approved FX5-4 m1 and FX5-3 100 and 400 percent a dev page proof')


if __name__ == '__main__':
    main()
