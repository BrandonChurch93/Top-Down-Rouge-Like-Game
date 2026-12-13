#!/usr/bin/env python3
"""THE LEAF OF THE GEMS' LIGHT: what the small cool light of each gem (a PICK of the first land's look, from ACE2's
"gems give small cool lights") does to the ground of a day land late in a level, when gems lie all over it, and
what it costs. A question to the lead with a pick; nothing ruled.
  python3 tests/world/light/dev/gems-leaf.py <stills: --look no light of a gem, --looks the three ways, --cost> <stills: --look as on the sheet, --cost> [<crowd: as on the sheet, --cost> <crowd: no light of a gem, --cost>]
Every figure on the leaf is read from the FACTS.json or counted here; the record is ../proof/gems-leaf.json."""
import json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import Page, COL, OUT, NAMES  # noqa: E402

WINDOW, TALL = 'wide', 440


def main():
    dirs = sys.argv[1:]
    facts = [json.load(open(os.path.join(d, 'FACTS.json'))) for d in dirs]
    none, sheet = facts[0]['windows'][WINDOW], facts[1]['windows'][WINDOW]
    for k in ('ride', 'toStep', 'seed', 'drawing'): assert facts[0][k] == facts[1][k], k
    assert none['stills']['today']['sha256'] == sheet['stills']['today']['sha256']
    assert facts[0]['look']['gem']['gain'] == 0 and facts[1]['look']['gem']['gain'] > 0
    ways = none['ways']
    assert [w['look']['gem']['gain'] for w in ways][0] == facts[1]['look']['gem']['gain'] and ways[-1]['look']['gem']['gain'] == 0
    load = lambda d, f: Image.open(os.path.join(d, f)).convert('RGB')
    today = load(dirs[0], none['stills']['today']['file'])
    pics = [load(dirs[0], w['file']) for w in ways]
    t = np.asarray(today).astype(int)
    up = [(np.asarray(p).astype(int) - t).max(2) for p in pics]
    view = none['stills']['light']['view']
    W, H, px = none['width'], none['height'], view['pxPerL']
    # the crop: where the gems' light moves the most px, away from the weapons' (the box in which way 1 differs most from way 3)
    d = np.abs(np.asarray(pics[0]).astype(int) - np.asarray(pics[-1]).astype(int)).max(2)
    m = np.pad((d > 0).astype(np.int64).cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    best, box = -1, None
    for y in range(0, H - TALL + 1, 20):
        for x in range(0, W - COL + 1, 20):
            n = int(m[y + TALL, x + COL] - m[y, x + COL] - m[y + TALL, x] + m[y, x])
            if n > best: best, box = n, (x, y, x + COL, y + TALL)
    cost = lambda w, mode: w['cost'][mode]['median']
    share = lambda u, least=1: round(float((u >= least).mean()), 3)
    record = {'made': 'python3 tests/world/light/dev/gems-leaf.py ' + ' '.join(sys.argv[1:]), 'stills': [f['made'] for f in facts], 'ride': facts[0]['ride'], 'toStep': facts[0]['toStep'], 'tick': none['held']['tick'],
              'window': [W, H], 'r2': none['r2'], 'gems': none['held']['gems'], 'bodiesInView': none['held']['inView'], 'crop': box,
              'ways': [{'of': w['of'], 'gain': w['look']['gem']['gain'], 'lights': w['facts']['lights'], 'shareOfViewBrighter': share(u), 'shareBrighterBy8OrMore': share(u, 8), 'meanBrighterOf255': round(float(u.clip(0).mean()), 2)} for w, u in zip(ways, up)],
              'costMedianMs': {'gems light as on the sheet': {mo: cost(sheet, mo) for mo in ('today', 'light', 'fallback')}, 'no light of a gem': {mo: cost(none, mo) for mo in ('today', 'light', 'fallback')}}, 'pages': []}
    crowd = None
    if len(facts) >= 4:
        ca, cn = facts[2]['windows'][WINDOW], facts[3]['windows'][WINDOW]
        assert facts[2]['look']['gem']['gain'] > 0 and facts[3]['look']['gem']['gain'] == 0 and ca['held']['tick'] == cn['held']['tick']
        crowd = {'ride': facts[2]['ride'], 'toStep': facts[2]['toStep'], 'gems': ca['held']['gems'], 'bodiesInView': ca['held']['inView'],
                 'costMedianMs': {'gems light as on the sheet': {mo: cost(ca, mo) for mo in ('today', 'light', 'fallback')}, 'no light of a gem': {mo: cost(cn, mo) for mo in ('today', 'light', 'fallback')}}}
        record['crowd'] = crowd
    r = record['ways']
    page = Page("Dusk Knight, working: the gems' light on a day land late in a level, three ways, and its cost (the light and the grade, P6)")
    page.text(f"A QUESTION OF THIS SEAT, not asked. Each gem gives a small cool light in the first land's look (a PICK, from ACE2's \"gems give small cool lights\"; kit/03-METHOD.md l.152 names the player's weapons alone). "
              f"One state: the stored ride {facts[0]['ride']} played as stored to its step {facts[0]['toStep']} (tick {none['held']['tick']}), level LA1.1, {none['held']['gems']} gems lying, {none['held']['inView']} bodies in the view; "
              f"{NAMES[WINDOW]} {W}x{H}, drawn by {facts[0]['drawing']}; R2 by {none['r2']}; the shadows of the third way. The crops are the game's own px, at {box[0]}, {box[1]}.", 17)
    page.y += 8
    page.row([('THE GAME AS IT IS (no light)', today.crop(box), []),
              (f"THE GEMS' LIGHT AS ON THE FIRST SHEET (the look as it stands)", pics[0].crop(box), [f"{r[0]['lights']} lights; {r[0]['shareOfViewBrighter']:.0%} of the whole view brighter than the game as it is, {r[0]['shareBrighterBy8OrMore']:.0%} by 8 of 255 or more"]),
              ('NO LIGHT OF A GEM: the weapons alone light the ground. MY PICK for a day land', pics[-1].crop(box), [f"{r[-1]['lights']} lights; {r[-1]['shareOfViewBrighter']:.0%} of the view brighter, {r[-1]['shareBrighterBy8OrMore']:.0%} by 8 or more"])])
    if len(pics) > 2:
        page.text(f"BETWEEN THE TWO, not shown: a third of the gems' light: {r[1]['shareOfViewBrighter']:.0%} of the view brighter, {r[1]['shareBrighterBy8OrMore']:.0%} by 8 or more.", 15)
    rows = [('the game as it is', 'today'), ('the light', 'light'), ('the named fallback', 'fallback')]
    line = "ITS COST (ms a picture, the median of 15, software drawing; two runs a state): THIS STATE: " + '; '.join(f"{name}: {cost(sheet, mo):.1f} with the gems' light, {cost(none, mo):.1f} without" for name, mo in rows)
    if crowd:
        line += (f". THE THICKEST CROWD ({crowd['ride']} to step {crowd['toStep']}, {crowd['bodiesInView']} bodies in the view, {crowd['gems']} gems): "
                 + '; '.join(f"{name}: {crowd['costMedianMs']['gems light as on the sheet'][mo]:.1f} with, {crowd['costMedianMs']['no light of a gem'][mo]:.1f} without" for name, mo in rows))
    page.text(line + ". STATED until a test holds it; no device's figure.", 18, True)
    page.text("WHAT I SEE, not a ruling: early in a level, with a few gems lying, each has a small cool halo and it reads (the first sheet). Late, with hundreds lying, the halos meet and lay a pale veil over most of the "
              "ground: the grass loses its depth and the day goes milky, and the glow's quad grows to the whole view, which is the dear part of the light's cost. MY PICK: on a day land a gem gives no light (the look's "
              "gem gain at nothing for LA1; the look keeps the line for the dark lands, where a gem's light is seen and wanted). NOT BUILT until the lead's word: the look as it stands still lights the gems.", 17)
    page.save("Dusk Knight - Working - the gems light on a day land late in a level, with and without, and its cost", record)
    json.dump(record, open(os.path.join(OUT, 'gems-leaf.json'), 'w'), indent=1)
    open(os.path.join(OUT, 'gems-leaf.json'), 'a').write('\n')


if __name__ == '__main__':
    main()
