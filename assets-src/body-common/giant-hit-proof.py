#!/usr/bin/env python3
"""THE GIANT AT A HIT, BEFORE AND AFTER THE WIRING OF ADDENDUM 047, each pixel 3 times.

The lead's order of Dec 6, 2026, 11:13 PM MT: "does a giant take the capped pulse (my ruling of 9:13 PM, your sha of
10:36 PM) in the settings colour, with his painters under your plan? One still of the Giant Boar Raider at a hit,
300 percent, before and after."

It reads the stills of src/world/bodies/dev/warm-hit-still.mjs (out/work/bodies/warm-hit/STILLS.json), made on the
join of the bodies builder's and the giants' painter's wiring, and sets side by side, in the computer's window on
the painted floor of land 1 as the game draws it:

  no hit   the giant with no hit;
  BEFORE   the tool's column `plain`: the giant's own painter by the game's line of its form, Flashing on, the
           pulse's colour set by the page's lever to the plain white the painters typed before the addendum;
  AFTER    the tool's column `pulse`: THE GAME'S OWN LAY, no lever: the setting HitFlash_rgb.

The script STOPS where BEFORE and AFTER are one picture (./differ.py), where the giant's lay under Flashing on is
not its lay under reduced to the pixel (then it is not capped), and where the colour the giant's painter laid is
not the setting's. It types no number of the game: the colours and the cap are read from the stills' own record.

  python3 assets-src/body-common/giant-hit-proof.py [--out out/work/bodies/warm-hit] [--fault "..."]
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S
import differ as D

spec = importlib.util.spec_from_file_location('warm', os.path.join(HERE, 'warm-hit-proof.py'))
W = importlib.util.module_from_spec(spec)
spec.loader.exec_module(W)

PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - The Giant Boar Raider at a hit, before and after the hit's colour was wired, the capped pulse with Flashing on, each pixel 3 times"
RECORD = 'giant-hit.json'
# THE SHEET'S OWN, no number of the game: the window shown, the body's name in the tool's stills, the floors, the gap in px
WINDOW, BODY, FLOORS, GAP, PAD = 'wide', 'giant', ('darkest', 'palest'), 14, 10


def main(out_at, fault):
    path = os.path.join(ROOT, out_at, 'STILLS.json')
    if not os.path.exists(path):
        W.stop(f'{out_at}/STILLS.json is not there: run src/world/bodies/dev/warm-hit-still.mjs')
    said = json.load(open(path))
    if said['dirty']:
        W.stop(f"the stills are not of a clean tree: {said['dirty']}")
    colours = {c['name']: c['rgb'] for c in said['colours']}
    if 'plain' not in colours or 'pulse' not in colours:
        W.stop('the stills name no column `plain` or no column `pulse`')
    capped = said['capped']
    if capped['rgb'] != colours['pulse']:
        W.stop(f"the capped pulse is laid in {W.hexa(capped['rgb'])}, the setting is {W.hexa(colours['pulse'])}")
    by = {(s['body'], s['window'], s['ground'], s['how']): s for s in said['stills']}

    def still(ground, how):
        s = by.get((BODY, WINDOW, ground, how))
        if s is None:
            W.stop(f'no still of {BODY}, {WINDOW}, {ground}, {how}')
        return Image.open(os.path.join(ROOT, s['file'])).convert('RGB'), s

    black, white = still('black', 'none')[0], still('white', 'none')[0]
    cover = 1 - (np.asarray(white, dtype=np.float64) - np.asarray(black, dtype=np.float64)).mean(axis=2) / 255
    mask = cover >= W.BODY_FROM
    ys, xs = np.nonzero(mask)
    box = (max(0, int(xs.min()) - W.ROOM), max(0, int(ys.min()) - W.ROOM), min(black.width, int(xs.max()) + 1 + W.ROOM), min(black.height, int(ys.max()) + 1 + W.ROOM))
    font = ImageFont.load_default(size=17)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    rows, record = [], {'window': WINDOW, 'body': BODY, 'bodyPx': int(mask.sum()), 'each': W.LARGE, 'floors': {}}
    for floor in FLOORS:
        none, s0 = still(floor, 'none')
        before, sb = still(floor, 'on-plain')
        after, sa = still(floor, 'on-pulse')
        reduced, _ = still(floor, 'reduced-pulse')
        D.must_differ(before.crop(box), after.crop(box), f'{floor}: the giant before and after')
        D.must_differ(none.crop(box), after.crop(box), f'{floor}: the giant with no hit and after')
        on_reduced = D.measure(after, reduced)
        if on_reduced[0] != 0:
            W.stop(f'{floor}: the giant under Flashing on differs from the giant under reduced in {on_reduced[0]} px: it is not the capped pulse')
        d = D.measure(before, after)
        facts = {'none': W.facts_of(none, mask), 'before': W.facts_of(before, mask), 'after': W.facts_of(after, mask)}
        a, b = np.asarray(after, dtype=np.int16)[mask], np.asarray(before, dtype=np.int16)[mask]
        most = int(np.abs(a - b).max())
        record['floors'][floor] = {**facts, 'beforeFromAfterPx': {'differ': d[0], 'seen': d[1], 'mostOf255': most}, 'onFromReducedPx': {'differ': 0, 'seen': 0},
                                   'hitLaysBefore': sb['hitLays'], 'hitLaysAfter': sa['hitLays'], 'pxPerL': s0['pxPerL']}
        cells = [(none, 'no hit'), (before, f"BEFORE: the capped pulse in plain white {W.hexa(colours['plain'])} (the page's lever)"), (after, f"AFTER: the capped pulse in HitFlash_rgb {W.hexa(colours['pulse'])} (the game's own lay)")]
        big = [(im.crop(box).resize(((box[2] - box[0]) * W.LARGE, (box[3] - box[1]) * W.LARGE), Image.NEAREST), t) for im, t in cells]
        title = (f"computer, {s0['pxPerL']:.1f} px a L, the {floor} place of land 1's floor, the Giant Boar Raider, Flashing on, each pixel {W.LARGE} times: "
                 f"no hit L* {facts['none']['meanL']}; before L* {facts['before']['meanL']}, b* {facts['before']['meanB']}, blown out {facts['before']['blownPct']} %; "
                 f"after L* {facts['after']['meanL']}, b* {facts['after']['meanB']}, blown out {facts['after']['blownPct']} %; before and after differ in {d[0]} px, {d[1]} by more than {D.SEEN} of 255, the most {most} of 255")
        widths = [max(im.width, int(probe.textlength(t, font=font)) + 4) for im, t in big]
        width = sum(widths) + GAP * (len(big) - 1)
        head = S.wrap(probe, title, font, width)
        top = 24 * len(head) + 6
        row = Image.new('RGB', (width, top + 26 + max(im.height for im, _ in big)), W.GROUND)
        draw, x = ImageDraw.Draw(row), 0
        for n, t in enumerate(head):
            draw.text((0, 24 * n), t, font=font, fill=W.HEAD)
        for (im, t), cw in zip(big, widths):
            draw.text((x, top + 2), t, font=font, fill=W.WORDS)
            row.paste(im, (x, top + 26))
            x += cw + GAP
        rows.append(row)
    body = Image.new('RGB', (max(r.width for r in rows) + 2 * PAD, sum(r.height for r in rows) + GAP * (len(rows) - 1) + 2 * PAD), W.GROUND)
    y = PAD
    for r in rows:
        body.paste(r, (PAD, y))
        y += r.height + GAP
    lays = record['floors'][FLOORS[0]]['hitLaysAfter']
    words = [
        "THE QUESTION (the lead, Dec 6, 2026, 11:13 PM MT): does a giant take the capped pulse in the setting's colour, with the giants' painter's painters under the bodies builder's plan?",
        f"MEASURED ON THE JOIN OF THE TWO WIRINGS: YES. With Flashing on the giant's still is its still under reduced, not one pixel apart, on both floors (the cap of the lead's ruling of 9:13 PM: src/world/bodies/plan.ts, hitLookOf by the form); the colour laid is {W.hexa(capped['rgb'])}, the setting HitFlash_rgb, at {capped['alpha']} of on's for {capped['ticks']} ticks (plan.ts, reducedHitTint, which the giant's painter src/world/bodies/big/painter.ts reads). What the page counted of the hit's lays in the still AFTER: {json.dumps(lays)}.",
        f"BEFORE is not a still of main: it is this tree with the pulse's colour set by the page's lever to {W.hexa(colours['plain'])}, the plain white the painters typed before addendum 047, the same capped lay. STATED, not measured against a tree of main: that main draws these pixels.",
        f"MEASURED: a pixel is the body's where the body covers half of it ({record['bodyPx']} px); blown out is L* of at least {W.BLOWN_L}; b* is the yellow of CIE L*a*b*. The figures stand over each row.",
        "NOT SHOWN: the whole shape of a giant (the giants' painter's hitPulseRgb of src/world/bodies/big/plan.ts): the game's line of the form giant never lays it; tests/world/bodies/boss-hit-cap.test.ts and boss-hit-door.test.ts hold that. One tick of one hit; no motion.",
        fault or "WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): not yet said: the sheet is looked at whole first.",
        W.STATUS,
    ]
    out = S.legend(body, "THE GIANT BOAR RAIDER AT A HIT, BEFORE AND AFTER THE HIT'S COLOUR WAS WIRED: the capped pulse with Flashing on, in the computer's window, each pixel 3 times", words)
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    file = f"{STEM}, {S.main_of()} - {out.width}x{out.height}.jpg"
    size = S.write(out, os.path.join(PROOF, file))
    print(f'WROTE {file} ({size} bytes)')
    rec = {'tree': f"{said['tree']}, no uncommitted file of src/ or assets-src/", 'browser': said['browser'], 'seed': said['seed'], 'colours': {k: W.hexa(v) for k, v in colours.items()}, 'capped': capped,
           'blownFromL': W.BLOWN_L, 'seenOver': D.SEEN, **record, 'sheet': {'file': file, 'bytes': size}}
    json.dump(rec, open(os.path.join(PROOF, RECORD), 'w'), indent=1)
    open(os.path.join(PROOF, RECORD), 'a').write('\n')
    print(f'WROTE {RECORD}')


if __name__ == '__main__':
    out_at = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else 'out/work/bodies/warm-hit'
    fault = sys.argv[sys.argv.index('--fault') + 1] if '--fault' in sys.argv else None
    main(out_at, fault)
