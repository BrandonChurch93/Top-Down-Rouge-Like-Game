"""
THE DEV PAGE'S STAND-IN ROW OF THE MUSTER LINE, BEFORE AND AFTER THE NEW rowOf: the far end at the wall. No take.

WHY. The lead, Dec 8, 2026, 9:04 AM MT, on the page's stand-in row (src/world/effects/dev/dev.ts, musterHere), which laid
the capsule as the rules did BEFORE de73a091 (drawn in to touch the wall from inside): "Its four lines go after the new
rowOf in your next hand-in over the joined main, ONE sha, with stills of both and the offset measured on the drawn
picture, and a check that fails first where one can hold it." The lines are now src/world/effects/dev/muster-row.ts
(the check: tests/world/effects/muster-dev-row.test.ts). This is the stills of both and the offset.

THE STILLS are the dev page's, one field and one seed, no stored ride, each row shown four ways:
  node src/world/effects/dev/still.mjs --windows wide --level <floor> --muster T --musterway W --mustergap G
       --mustershares A,B --mustershows none,mark,today,game --packed public/assets --out out/work/mr_<old|new>
`old`: with muster-row.ts holding the lines as they stood (the file set aside for the ride and laid back, compared byte
for byte after). `new`: the tree of this commit. `none` no row; `mark` the two printed marks of the floor still to be
struck; `today` the rules' capsule a side as the scene prints a hazard (its ground GROWN by the marks' own outset,
`mark_paint_outset_L`, read here by name); `game` the game's own pale band handed the item the scene will list.

WHAT IT PROVES ON THE STILLS THEMSELVES before the picture is written (it stops otherwise):
  - `none` and `mark` are EQUAL px for px, old against new (the lines move the capsule alone, not the marks);
  - `today` and `game` DIFFER, old against new;
  - THE OFFSET, read from the DRAWN picture: the px `today` adds to `mark` are the printed capsule. Its middle line
    along the march is read from those px (its drawn front, less the marks' outset, less half the row's depth as
    the card has it: the print's back lies on the mark's own back edge and cannot be read); its far tip is the
    outermost of them on that line. The wall is not drawn on this page (a stand-in on open floor): where the wall would stand on the
    middle line is counted from the ring's middle the page says and the ring's radius, read by name. The offset is the
    drawn far tip, less the marks' outset, less the wall: 0 WANTED. It stops if the new row's offset is over PLACE_PX
    on any side, or if the old row's is not short of the wall where the old rule drew it in;
  - the near tip does not move (it lies on the aisle's edge in both);
  - the band's far end moves as far as the capsule's does.
Nothing here is a number of the game: the ring, the outset and the places are read by name or from the page's facts.

  DK_MAIN=<main> DK_HEAD=<head> python3 assets-src/fx-muster/muster_row.py     (DK_LOOK=1: to /tmp/dg only)
"""
import json, math, os, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import muster_sheet as ms

ROOT = Path(ms.ROOT)
PROOF = Path(__file__).resolve().parent / 'proof'
MAIL = ROOT / 'out/work/mail'
RIDES = {'old': ROOT / 'out/work/mr_old', 'new': ROOT / 'out/work/mr_new'}
SEEN = 8            # PICK: a change of a channel an eye catches (as on the Censer's sheets)
PLACE_PX = 1.0      # PICK: px the new row's drawn far tip may lie from the wall before the script stops (the edge's own soft px)
SHORT_PX = 5.0      # PICK: px the old row's far tip must lie short of the wall, at the share shown, for the pair to be a pair
STRIP_PX = 1.5      # PICK: half the width in px of the strip read along the middle line
TILE = 380          # PICK: px of the still each way in a cut (true size)
MAIN = os.environ.get('DK_MAIN', '')[:8]
HEAD = os.environ.get('DK_HEAD', '')[:8]


def die(msg):
    print('muster row: STOPPED: ' + msg); sys.exit(1)


def read(d):
    rows = json.load(open(d / 'muster-wide.json')); by = {}
    for r in rows: by.setdefault(r['share'], {})[r['show']] = r
    return by


def side_of(m, s, px, outset, R):
    """One side's printed capsule read from the drawn picture: the px `today` adds to `mark`."""
    k = m['pxPerL']; sign = s['side']
    al, ac = ms.frame(m, px['mark'].shape)
    dd = np.abs(px['today'] - px['mark']).max(axis=2)
    ae = ms.of_px(m, s['aisleEdgePx'])[1] * sign          # the aisle's edge the page says: only to tell the two sides apart
    mine = (dd >= SEEN) & (sign * ac > ae - outset)
    if not mine.any(): die('no px of the printed capsule')
    body = mine & (sign * ac > ae + outset)                # clear of the mark's own edge at the aisle
    # the middle line from the drawn FRONT (the back of the print lies on the mark's own back edge and adds nothing to it): the front,
    # less the marks' outset, less half the row's depth as the card has it (read by name; the shares shown are those where the row is whole)
    mid = float(al[body].max()) + 0.5 / k - outset - m['deepL'] / 2
    strip = mine & (np.abs(al - mid) <= STRIP_PX / k)
    v = (sign * ac)[strip]
    far = float(v.max()) + 0.5 / k; near = float(v.min()) - 0.5 / k
    wall = math.sqrt(max(0.0, R * R - mid * mid))
    said_mid = ms.of_px(m, s['firstPx'])[0]
    return {'side': sign, 'middle_line_along_L_drawn': round(mid, 4), 'middle_line_drawn_less_the_pages_px': round((mid - said_mid) * k, 2),
            'wall_on_the_middle_line_px_from_the_rings_middle': round(wall * k, 2),
            'far_tip_px_from_the_rings_middle': round(far * k, 2), 'near_tip_px_from_the_rings_middle': round(near * k, 2),
            'offset_far_tip_less_outset_less_wall_px': round((far - outset - wall) * k, 2),
            '_far': far, '_mid': mid, '_wall': wall}


def band_far(m, s, px):
    k = m['pxPerL']; sign = s['side']
    al, ac = ms.frame(m, px['mark'].shape)
    dd = np.abs(px['game'] - px['mark']).max(axis=2)
    ae = ms.of_px(m, s['aisleEdgePx'])[1] * sign
    mine = (dd >= SEEN) & (sign * ac > ae)
    return float((sign * ac)[mine].max()) + 0.5 / k if mine.any() else None


def main():
    outset = ms.setting('mark_paint_outset_L')
    by = {k: read(d) for k, d in RIDES.items()}
    shares = sorted(by['new'])
    if sorted(by['old']) != shares: die('the two rides are not of the same shares')
    out = {'made': 'assets-src/fx-muster/muster_row.py; no take', 'main': MAIN, 'head': HEAD, 'seen_steps': SEEN, 'place_px': PLACE_PX,
           'mark_paint_outset_L': outset, 'stored_ride': None, 'rows': []}
    pics = {}
    for share in shares:
        o, n = by['old'][share], by['new'][share]
        m = n['today']['muster']; k = m['pxPerL']; R = m['ringL']
        if any(o[w][key] != n[w][key] for w in n for key in ('tick', 'pxPerL', 'level', 'seed', 'width', 'height')): die('the two rides are not of one field')
        px = {t: {w: ms.load(ROOT / by[t][share][w]['file']) for w in ('none', 'mark', 'today', 'game')} for t in ('old', 'new')}
        differ = {w: int((np.abs(px['old'][w] - px['new'][w]).max(axis=2) > 0).sum()) for w in ('none', 'mark', 'today', 'game')}
        if differ['none'] or differ['mark']: die(f"share {share}: the stills with no row or with the marks alone differ, old against new ({differ})")
        if not differ['today'] or not differ['game']: die(f"share {share}: the stills of the row are equal px for px, old against new ({differ})")
        row = {'share': share, 'tick': n['today']['tick'], 'level': n['today']['level'], 'seed': n['today']['seed'], 'still_px': [n['today']['width'], n['today']['height']],
               'px_per_L': round(k, 3), 'ring_radius_L': R, 'px_differ_old_against_new': differ, 'sides': []}
        for so, sn in zip(o['today']['muster']['sides'], n['today']['muster']['sides']):
            a = side_of(o['today']['muster'], so, px['old'], outset, R); b = side_of(m, sn, px['new'], outset, R)
            bo, bn = band_far(o['today']['muster'], so, px['old']), band_far(m, sn, px['new'])
            sd = {'side': b['side'],
                  'old': {x: a[x] for x in a if not x.startswith('_')}, 'new': {x: b[x] for x in b if not x.startswith('_')},
                  'far_tip_moved_px': round((b['_far'] - a['_far']) * k, 2),
                  'near_tip_moved_px': round(b['near_tip_px_from_the_rings_middle'] - a['near_tip_px_from_the_rings_middle'], 2),
                  'bands_far_end_moved_px': round((bn - bo) * k, 2) if bo is not None and bn is not None else None,
                  'bands_far_end_inside_the_wall_px_new': round((b['_wall'] - bn) * k, 2) if bn is not None else None}
            if abs(sd['new']['offset_far_tip_less_outset_less_wall_px']) > PLACE_PX: die(f"share {share} side {b['side']}: the new row's far tip lies {sd['new']['offset_far_tip_less_outset_less_wall_px']} px from the wall")
            if sd['near_tip_moved_px'] != 0: die(f"share {share} side {b['side']}: the near tip moved by {sd['near_tip_moved_px']} px")
            if sd['bands_far_end_moved_px'] is None or abs(sd['bands_far_end_moved_px'] - sd['far_tip_moved_px']) > PLACE_PX: die(f"share {share} side {b['side']}: the band's far end moved {sd['bands_far_end_moved_px']} px, the capsule's {sd['far_tip_moved_px']}")
            row['sides'].append(sd)
            pics[(share, b['side'])] = (m, sn, b, px)
        out['rows'].append(row)
    shown = shares[0]
    first = [r for r in out['rows'] if r['share'] == shown][0]
    if not all(s['old']['offset_far_tip_less_outset_less_wall_px'] < -SHORT_PX for s in first['sides']): die('the old row is not short of the wall at the share shown')

    # THE PICTURE: the share shown, both sides, old and new, the printed capsule and the band, cut round the far tip at true size
    f_t, f_b, f_s = ms.font(22, True), ms.font(15), ms.font(13)
    G, M = 10, 24
    W = M * 2 + 4 * TILE + 3 * G
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    title = "The dev page's stand-in row of the Muster Line, laid as the rules lay it since de73a091: the far end now stands at the wall"
    sub = (f"A sheet's stand-in on the effects painter's dev page (nothing of it in the game; the page draws NO WALL and no guards), the built painters of main {MAIN} under {HEAD}, the computer, "
           f"the darkest floor, {shown} of the march run, cuts at true size round the row's far end, one field and one seed, no stored ride. "
           "Each row a side of the aisle (on the lower one a foe of the ride stands on the row's print, not on its far tip). Columns: the rules' capsule as the scene prints it, before | after; the game's pale band on its mark, before | after. "
           "THE DOTTED LINE IS THIS SHEET'S OWN: where the ring's wall would stand, counted from the ring's middle and the ring's radius read by name. "
           "The printed capsule is grown past its own tip by the marks' outset (mark_paint_outset_L), so with the tip at the wall its print stands that far past the line; the band's round end stands inside it, as built.")
    def said(r):
        return ' | '.join(
            f"{r['share']} of the march, side {s['side']:+d}: far tip less outset less wall {s['old']['offset_far_tip_less_outset_less_wall_px']} px before, {s['new']['offset_far_tip_less_outset_less_wall_px']} px after (0 wanted); "
            f"far tip moved {s['far_tip_moved_px']} px, the band's far end {s['bands_far_end_moved_px']} px, the near tip {s['near_tip_moved_px']} px"
            for s in r['sides'])
    meas = ('read from the drawn pictures (the px the row adds to the still of the marks alone). ' + ' | '.join(said(r) for r in out['rows']) +
            f". The stills with no row and with the marks alone are equal px for px before and after; the stills of the row differ ({first['px_differ_old_against_new']['today']:,} and {first['px_differ_old_against_new']['game']:,} px at the share shown).")
    fault = ("A fresh eye would fault, BEFORE: empty or unfinished area (the row stops short of where the wall stands). AFTER: none new of the row's end. Of the page itself, both: empty or unfinished area (no wall and no guards: a stand-in); "
             "the printed capsule over its own mark reads as a second mark (one thing reads as another): it is the page's way of showing the rules' shape, never the game's picture.")
    lines = []
    for text, fnt, col in ((title, f_t, (240, 236, 224)), (sub, f_b, (200, 198, 190)), ('MEASURED: ' + meas, f_s, (170, 200, 170)), (fault, f_s, (220, 200, 160)), (ms.LINE, f_s, (150, 150, 150))):
        for ln in ms.wrap(probe, text, fnt, W - 2 * M): lines.append((ln, fnt, col))
        lines.append(None)
    th = sum((x[1].size + 6) if x else 8 for x in lines)
    heads = ("the rules' capsule as printed, BEFORE", "the rules' capsule as printed, AFTER", "the game's band, BEFORE", "the game's band, AFTER")
    H = M + th + 22 + 2 * TILE + G + M
    im = Image.new('RGB', (W, H), (16, 16, 20)); dr = ImageDraw.Draw(im)
    y = M
    for x in lines:
        if x is None: y += 8; continue
        dr.text((M, y), x[0], font=x[1], fill=x[2]); y += x[1].size + 6
    for ci, hd in enumerate(heads): dr.text((M + ci * (TILE + G), y), hd, font=f_b, fill=(230, 226, 214))
    y += 22
    for ri, sign in enumerate((1, -1)):
        m, s, b, px = pics[(shown, sign)]
        k = m['pxPerL']; rx, ry = m['ringPx']; R = m['ringL']
        mx, my = math.cos(m['way']), math.sin(m['way'])
        # the wall's place on the middle line, in px of the still
        cx = rx + (mx * b['_mid'] + -my * sign * b['_wall']) * k; cy = ry + (my * b['_mid'] + mx * sign * b['_wall']) * k
        hh, ww = px['new']['mark'].shape[:2]
        # the cut round the wall's place on the middle line, held inside the still
        x0 = min(max(round(cx) - TILE // 2, 0), ww - TILE); y0 = min(max(round(cy) - TILE // 2, 0), hh - TILE)
        for ci, (t, w) in enumerate((('old', 'today'), ('new', 'today'), ('old', 'game'), ('new', 'game'))):
            tile = Image.fromarray(px[t][w].astype('uint8')).crop((x0, y0, x0 + TILE, y0 + TILE))
            td = ImageDraw.Draw(tile)
            for i in range(0, 3600, 6):                      # the wall's line, dotted: this sheet's own
                a = math.radians(i / 10)
                qx, qy = rx + math.cos(a) * R * k - x0, ry + math.sin(a) * R * k - y0
                td.ellipse((qx - 1.2, qy - 1.2, qx + 1.2, qy + 1.2), fill=(150, 235, 255))
            im.paste(tile, (M + ci * (TILE + G), y))
        y += TILE + (G if ri == 0 else 0)
    name = f"Dusk Knight - The dev pages stand-in row of the Muster Line before and after the new rowOf, the far end at the wall, computer at true size - main {MAIN} under {HEAD} - {W}x{H}.png"
    if len(name.encode()) > 255: die('the name is too long')
    if os.environ.get('DK_LOOK'):
        p = Path('/tmp/dg/muster_row.png'); im.save(p); print(p, W, H, p.stat().st_size); print(json.dumps(out["rows"])); return
    if not MAIN or not HEAD: die('DK_MAIN and DK_HEAD are wanted')
    for d in (PROOF, MAIL):
        d.mkdir(parents=True, exist_ok=True); im.save(d / name, optimize=True)
    size = (PROOF / name).stat().st_size
    if size > 3_000_000: die('the picture is over 3,000,000 B')
    out['picture'] = name; out['bytes'] = size
    (PROOF / 'muster-row-measures.json').write_text(json.dumps(out, indent=1) + '\n')
    print(name, size)


if __name__ == '__main__':
    main()
