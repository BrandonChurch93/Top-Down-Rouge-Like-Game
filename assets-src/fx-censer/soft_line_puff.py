#!/usr/bin/env python3
"""The blight line's puff with today's line and with the line at 33 percent: one picture, the built game at true size.

WHY. The puff of the blight line (src/world/effects/mutations.ts, sporePuff, PUFF_FRAME) lays the Censer's curls,
tinted. The lead ruled the curls' line to a third (Dec 8, 2026, 11:17 AM MT); the puff was in none of the sheets he
looked at. This picture sets the puff side by side: drawn from today's pack (the inked line) and from a copy of the pack
whose frame of the curls is the built piece (out/work/soft_line/pack-linebuilt, made by soft_line_built_proof.py pack;
never committed).

HOW. The stills are the built game's, one ride (replays/la1-1-none-seed-0.json, seed 0), the puff called on tick T
by the dev page's --pulse (a stand-in the page lays; its place is read back from the DRAWN picture below, not from the
state): `node src/world/effects/dev/still.mjs --windows wide --replay ... --seed 0 --tick T-1 --more T,T+2,T+5
--pulse T --flash blight,censerNone --sum mutation_blight --packed <pack> --out out/work/sl_puff_<today|built>`.

WHAT IT PROVES before the picture is written (it stops otherwise):
  - each pair of stills is not equal px for px;
  - the px that differ lie where the page says the puff (and, after the pulse's tick, the knight's own Censer, which
    lays the same frame) is: outside the two listed circles the stills are equal but for the count it prints (it
    stops over a hundredth of the changed px). The knight, the wolves and the wall cover part of the puff, so the
    picture is NOT read for the puff's place (the lead, Dec 7, 2026, 7:02 PM MT): the middle of the changed px is
    printed as a raw offset from the listed place and nothing is claimed of it.
Nothing here is a number of the game: the radius and the place are read from the page's own FACTS file.

  python3 assets-src/fx-censer/soft_line_puff.py     (DK_LOOK=1: to /tmp/dg only)
"""
import json, os, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, str(Path(__file__).resolve().parent))
from soft_line_built_proof import ROOT, PROOF, MAIL, PARTNER, SEEN, font, wrap, die

RIDES = {'today': ROOT / 'out/work/sl_puff_today', 'built': ROOT / 'out/work/sl_puff_built'}
LOOK = 'mutation_blight'
HALF = 190            # PICK: px of the still each way round the puff's middle in a cut (the cut is at true size)
OUTSIDE = 0.01        # PICK: the share of the changed px that may lie outside the listed circles before the script stops
MAIN = os.environ.get('DK_MAIN', '')[:8]
HEAD = os.environ.get('DK_HEAD', '')[:8]


def facts(d):
    f = sorted(d.glob('FACTS-*.json'))
    if len(f) != 1: die(f'{d}: one FACTS file wanted')
    return json.loads(f[0].read_text())


def main():
    ft, fb = facts(RIDES['today']), facts(RIDES['built'])
    rows, tiles = [], []
    for sb in fb['stills']:
        m = [x for x in sb['shapes'] if x['look'] == LOOK]
        if not m or 'standin' in sb['file']: continue
        m = m[0]
        st = [x for x in ft['stills'] if x['tick'] == sb['tick'] and 'standin' not in x['file']][0]
        a = np.asarray(Image.open(ROOT / st['file']).convert('RGB')).astype(int)
        b = np.asarray(Image.open(ROOT / sb['file']).convert('RGB')).astype(int)
        if a.shape != b.shape: die('the stills are not of one size')
        d = np.abs(a - b).max(axis=2)
        if not d.any(): die(f"tick {sb['tick']}: the stills are equal px for px")
        h, w = d.shape
        yy, xx = np.mgrid[0:h, 0:w]
        r = m['sizeL'] * sb['pxPerL']
        inpuff = (xx - m['px']) ** 2 + (yy - m['py']) ** 2 <= (r + 2) ** 2
        c = [x for x in sb['shapes'] if x['look'] == 'censer']
        incenser = np.zeros_like(inpuff)
        if c:
            rc = c[0]['sizeL'] * sb['pxPerL']
            incenser = (xx - c[0]['px']) ** 2 + (yy - c[0]['py']) ** 2 <= (rc + 2) ** 2
        ch = d > 0
        cy, cx = (yy[ch & inpuff].mean(), xx[ch & inpuff].mean())
        off = float(np.hypot(cx - m['px'], cy - m['py']))
        row = {
            'tick': sb['tick'], 'still_px': [w, h], 'px_per_L': round(sb['pxPerL'], 3),
            'puff_listed_at_px': [round(m['px'], 1), round(m['py'], 1)], 'puff_radius_px': round(r, 1),
            'censer_drawn_too': bool(c),
            'px_differ': int(ch.sum()), 'px_differ_in_the_puff': int((ch & inpuff).sum()),
            'px_differ_seen_in_the_puff': int(((d >= SEEN) & inpuff).sum()),
            'px_differ_outside_puff_and_censer': int((ch & ~inpuff & ~incenser).sum()),
            'deepest_step': int(d.max()),
            'raw_offset_of_changed_px_from_listed_place_px_covered_not_read_for_place': round(off, 2),
            'today': st['file'], 'built': sb['file'],
        }
        if row['px_differ_outside_puff_and_censer'] > OUTSIDE * row['px_differ']:
            die(f"tick {sb['tick']}: {row['px_differ_outside_puff_and_censer']} px differ outside the listed puff and Censer")
        rows.append(row)
        x0, y0 = round(m['px']) - HALF, round(m['py']) - HALF
        tiles.append((Image.fromarray(a.astype('uint8')).crop((x0, y0, x0 + 2 * HALF, y0 + 2 * HALF)),
                      Image.fromarray(b.astype('uint8')).crop((x0, y0, x0 + 2 * HALF, y0 + 2 * HALF))))
    if len(rows) < 3: die('three stills with the puff wanted')
    rows, tiles = rows[:3], tiles[:3]
    # the picture
    S, G, M = 2 * HALF, 10, 24
    W = M * 2 + 3 * S + 2 * G
    f_t, f_b, f_s = font(22, True), font(15), font(13)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    title = "The blight line's puff, which lays the Censer's curls tinted: with today's line and with the line at 33 percent"
    sub = (f"The built game (main {MAIN} under {HEAD}), the computer, cuts at true size, one ride and one seed; the puff called by the dev page's "
           "pulse (a stand-in of the page), read back from the drawn pictures. Top: today's pack. Bottom: the pack's copy with the built piece. "
           "Columns: the tick of the puff, two ticks after, five ticks after (after the first, the knight's own Censer is drawn as well).")
    meas = ' | '.join(
        f"tick +{r['tick'] - rows[0]['tick']}: {r['px_differ_in_the_puff']:,} px differ in the puff ({r['px_differ_seen_in_the_puff']:,} by {SEEN} steps or more, deepest {r['deepest_step']}), "
        f"{r['px_differ_outside_puff_and_censer']:,} outside the listed circles (0 wanted); raw offset {r['raw_offset_of_changed_px_from_listed_place_px_covered_not_read_for_place']} px, the puff covered, not read for the place"
        for r in rows)
    fault = ("A fresh eye would fault, bottom row: one thing reads as another (the green puff pales toward a dust of no colour and its shapes lose their edge on the road); "
             "top row: flat or plastic material (the drawn rim the ruling cures in the Censer). MY PICK: the puff keeps today's line (the frame curls-inked) until the lead has looked.")
    lines = []
    for text, fnt, col in ((title, f_t, (240, 236, 224)), (sub, f_b, (200, 198, 190)), ('MEASURED: ' + meas, f_s, (170, 200, 170)), (fault, f_s, (220, 200, 160)), (PARTNER, f_s, (150, 150, 150))):
        for ln in wrap(probe, text, fnt, W - 2 * M): lines.append((ln, fnt, col))
        lines.append(None)
    th = sum((fnt.size + 6) if x else 8 for x in lines for fnt in ([x[1]] if x else [None]))
    H = M + th + 2 * (S + 22) + G + M
    im = Image.new('RGB', (W, H), (16, 16, 20)); dr = ImageDraw.Draw(im)
    y = M
    for x in lines:
        if x is None: y += 8; continue
        dr.text((M, y), x[0], font=x[1], fill=x[2]); y += x[1].size + 6
    for ri, (name, k) in enumerate((("today's line (the pack as it is)", 0), ('the line at 33 percent (the built piece)', 1))):
        dr.text((M, y), name, font=f_b, fill=(230, 226, 214)); y += 22
        for ci in range(3): im.paste(tiles[ci][k], (M + ci * (S + G), y))
        y += S + (G if ri == 0 else 0)
    name = f"Dusk Knight - The blight puff with todays line and with the Censers line at 33 percent, computer at true size - main {MAIN} under {HEAD} - {W}x{H}.png"
    if len(name.encode()) > 255: die('the name is too long')
    if os.environ.get('DK_LOOK'):
        out = Path('/tmp/dg/puff_sheet.png'); im.save(out); print(out, W, H, out.stat().st_size); print(json.dumps(rows, indent=1)); return
    if not MAIN or not HEAD: die('DK_MAIN and DK_HEAD are wanted')
    for d in (PROOF, MAIL):
        d.mkdir(parents=True, exist_ok=True); im.save(d / name, optimize=True)
    size = (PROOF / name).stat().st_size
    if size > 3_000_000: die('the picture is over 3,000,000 B')
    (PROOF / 'soft-line-puff-measures.json').write_text(json.dumps({'picture': name, 'bytes': size, 'seen_steps': SEEN, 'stills': rows}, indent=1) + '\n')
    print(name, size)


if __name__ == '__main__':
    main()
