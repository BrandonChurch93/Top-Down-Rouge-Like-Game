#!/usr/bin/env python3
"""THE LEAF OF THE CODED SHADOWS (the lead's fb40 of Dec 10, 2026, 5:52 PM MT): "the coded shadow three ways on a
crowd of twenty bodies or more beside SC1 at the same size (as on the sheet; shorter and darker at the foot; a
small pool at the foot with the thrown one), your pick among them, then my look."
  python3 tests/world/light/dev/shadow-leaf.py <stills dir> <refs dir>
The stills are light-still.mjs's, of one stored ride played to one step, with --looks (the three offers of this
folder, shadow-way-*.json); the refs dir holds SC1.png. Every figure laid on the leaf is read from FACTS.json or
counted here; the record is ../proof/shadow-leaf.json. The scale of SC1 is by eye (said on the leaf)."""
import json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import Page, PAD, GAP, W, OUT, font, wrap, INK  # noqa: E402

WINDOW = 'wide'
# The crop of the still, true size: the part of the window where the crowd stands (a leaf's own pick).
BOX = (250, 500, 1450, 1080)
# SC1 beside it: made smaller by this share so that a foot soldier of SC1 stands about as tall as one of the game's
# at this view (by eye, on one boar of each: STATED, no measure), then cut to the leaf's column.
SC1_SHARE = 0.75
WAYS = ('WAY 1, AS ON THE FIRST SHEET: one soft oval thrown down and right of the foot',
        'WAY 2, SHORTER AND DARKER AT THE FOOT: one oval, shorter, nearer the foot, darker',
        'WAY 3, A SMALL POOL AT THE FOOT WITH THE THROWN ONE: a dark pool across the foot, and the thrown oval paler over it. MY PICK')


def main():
    stills, refs = sys.argv[1], sys.argv[2]
    facts = json.load(open(os.path.join(stills, 'FACTS.json')))
    win = facts['windows'][WINDOW]
    view = win['stills']['light']['view']
    feet = [((x - view['x']) * view['pxPerL'] + win['width'] / 2, (y - view['y']) * view['pxPerL'] + win['height'] / 2) for x, y, _r in win['held']['feet']]
    held = sum(1 for x, y in feet if BOX[0] <= x < BOX[2] and BOX[1] <= y < BOX[3])
    assert held >= 20, held
    sc1 = Image.open(os.path.join(refs, 'SC1.png')).convert('RGB')
    sc1 = sc1.resize((round(sc1.width * SC1_SHARE), round(sc1.height * SC1_SHARE)), Image.LANCZOS)
    cw, ch = BOX[2] - BOX[0], BOX[3] - BOX[1]
    rw = W - 2 * PAD - GAP - cw
    top = max(min((sc1.height - ch) // 2, sc1.height - ch), 0)
    ref = sc1.crop((sc1.width - rw, top, sc1.width, top + ch))
    record = {'made': 'python3 tests/world/light/dev/shadow-leaf.py ' + ' '.join(sys.argv[1:]), 'stills': facts['made'], 'ride': facts['ride'], 'toStep': facts['toStep'],
              'tick': win['held']['tick'], 'window': [win['width'], win['height']], 'pxPerL': view['pxPerL'], 'crop': BOX, 'bodiesWithFootInCrop': held,
              'bodiesInView': win['held']['inView'], 'sc1Share': SC1_SHARE, 'r2': win['r2'], 'pack': win['world']['pack'], 'ways': [], 'pages': []}
    page = Page('Dusk Knight, working: the coded shadow three ways on a crowd, beside SC1 (the light and the grade, P6)')
    page.text(f"Asked by the lead (fb40, Dec 10, 2026, 5:52 PM MT). One state of the game: the stored ride {facts['ride']} played as stored to its step {facts['toStep']} "
              f"(tick {win['held']['tick']}), level LA1.1, the wide window {win['width']}x{win['height']}, {view['pxPerL']:.1f} px a L; the crop is the game's own px, not scaled, and holds the foot of "
              f"{held} bodies of the field ({win['held']['inView']} in the whole view). R2 is stood in for by the dev page ({win['r2']}). The pack of land 1 is the one on this disk, with the paving's soft cut; "
              "the light map is on in all three (the land's ambient is white, so only the shadows differ). Right: SC1, approved, made smaller to "
              f"{SC1_SHARE} of its size so that a foot soldier stands about as tall as the game's (by eye, STATED). Each way is an offer of a look for this leaf (tests/world/light/dev/shadow-way-*.json); "
              "the shares are of the body's own radius, the strength a share of the plan's contact shadow's own (game-plan/BALANCE-feel.md l.216), the colour the plan's.", 17)
    page.y += 8
    f, fu = font(17, True), font(15)
    for k, way in enumerate(win['ways']):
        im = Image.open(os.path.join(stills, way['file'])).convert('RGB').crop(BOX)
        sh = way['look']['shadow']
        pool = sh.get('pool')
        under = (f"thrown: half length {sh['longR']} r, half width {sh['wideR']} r, its middle {sh['offR']} r from the foot, {sh['ofContact']} of the contact shadow's strength"
                 + (f"; pool: half width {pool['wideR']} r, half depth {pool['deepR']} r, at the foot, {pool['ofContact']} of the contact shadow's strength" if pool else '; no pool')
                 + f". Shadows laid in the view: {way['facts']['shadows']}.")
        for ln in wrap(page.dr, WAYS[k], f, cw): page.dr.text((PAD, page.y), ln, font=f, fill=INK); page.y += 23
        if k == 0: page.dr.text((PAD + cw + GAP, page.y - 23), 'SC1, approved (the same crop beside each way)', font=f, fill=INK)
        page.im.paste(im, (PAD, page.y))
        page.im.paste(ref, (PAD + cw + GAP, page.y))
        page.y += ch + 6
        for ln in wrap(page.dr, under, fu, W - 2 * PAD): page.dr.text((PAD, page.y), ln, font=fu, fill=INK); page.y += 20
        page.y += 14
        record['ways'].append({'file': way['file'], 'of': way['of'], 'sha256': way['sha256'], 'shadow': sh, 'shadowsLaid': way['facts']['shadows']})
    page.text("MY PICK: way 3. On SC1 a body's darkest ground is a small pool right at its feet; a single oval either stains the grass beside the body (way 1) or, made dark enough to hold the "
              "foot, reads as a blot (way 2). The pool holds the foot and the thrown oval says where the day's light comes from. What I could not judge here: the knight's own horse (it stands at the crop's "
              "top edge, half cut), a giant, and the outline measure with the shadows on (the bodies' judge, on the scene's own door): NOT MEASURED.", 17)
    page.text("WHERE A PLAYER SEES THE LIGHT ON THIS DAY LAND (fb40 (c)): on the ground under and about a weapon while it strikes (a warm glow, never above the plan's weapon_ground_alpha_max), "
              "on the bodies beside it once the added laying of R2 stands (not built yet), a small cool light at each gem, and under every body, always, its coded shadow.", 17)
    page.save('Dusk Knight - Working - the coded shadow three ways on a crowd beside SC1', record)
    json.dump(record, open(os.path.join(OUT, 'shadow-leaf.json'), 'w'), indent=1)
    open(os.path.join(OUT, 'shadow-leaf.json'), 'a').write('\n')


main()
