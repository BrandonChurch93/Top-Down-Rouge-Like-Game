#!/usr/bin/env python3
"""
THE OGRE'S SHUFFLE DUST, THREE OFFERS BESIDE THE GAME AS IT IS: A SHEET BEFORE A BUILD (the mapper's row O1459: "The Ogre's shuffle dust, a puff a step,
is drawn by nothing"; the standing rule: "A sheet before a build each time; no new take without a line to me"). No take is made: the offers are the steel
part's kept dust pieces and the code's own discs (src/world/effects/dev/ogre.ts, a draft on the dev page alone; nothing of it is in the game).

THE PLAN: game-plan/boss-cards/LA1-borderland-keep.md l.37 ("Every step kicks a puff of dust"), l.41 ("a fast shuffle step, dust under the boot"),
l.233 ("Ogre shuffle dust ... To be drawn"); game-plan/sound/cues.tsv, B016 ("these steps are the warning of Wrong Foot").

THE STILLS (still.mjs --ogre: one ride of the dev page a window, a real fight of the rules, level 1.3, whose first fight is the Siege-Breaker Ogre; the steps
are the rules' own, heard as the beat B016; four pictures a tick: the game as it is, then the offers A, B, C laid in a copy of the state under the marks):
  node src/world/effects/dev/still.mjs --windows wide --level 1.3 --zoom 0.75 --packed public/assets --ogre 15438,15444,15450,15584,15590,15596 --out out/work/og_w
  node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.3 --zoom 0.75 --packed public/assets --ogre 15438,15444,15450,15587,15593,15599 --out out/work/og_p
    (the two at once, never beside a tsc or a packer; each window's step ticks found first by --ogre scan:<to>)
  DK_MAIN=<main> DK_HEAD=<this tree's head> python3 -u assets-src/fx-ogre/ogre_dust_sheet.py

WHAT THE SCRIPT PROVES before it writes a sheet, on the drawn pictures alone, for each window and each tick:
  ONE RIDE      the four pictures are of one size, and outside a box about the step (FAR radii of his about the boot) each offer is the game as it is,
                pixel for pixel (0 px off wanted)
  THEY DIFFER   inside that box each offer differs from the game as it is and each offer from each other (a count of px a channel of which stands FOUND
                or more off; none may be 0)
  THE PLACE     the dust of offer A, read back from the picture (the middle of what A changed, each px weighed by how far it changed), against the place
                the draft says it lays the piece: the boot's px of the page's facts, drawn back and up by the draft's own shares at that share of the life
                (the shares read from dev/ogre.ts, not typed here). The offset is said in px (0 wanted); the body stands over the dust and hides a part
                of it, and the piece's own paint is not even about its middle: so the offset is said, not held to 0.
  THE SIZE      the breadth of what A changed against the breadth the piece may have at the most (its own breadth in the pack: a picture is never drawn
                larger than its file); the script stops if the dust is broader than that by more than SLACK px.
It writes proof/ogre-dust-measures.json and one proof picture a window, every cut at 100 percent.
"""
import json
import os
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / 'out/work'
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
WINDOWS = [('wide', 'computer', 'og_w'), ('phoneUpright', 'upright phone', 'og_p')]
OFFERS = [('bare', 'THE GAME AS IT IS'), ('A', 'A: the kept piece'), ('B', 'B: cloud, piece, clods'), ('C', 'C: the cloud alone')]
FOUND = 8      # PICK of this script (as the sheets'): a px is changed where any channel stands so far off
FAR = 4.0      # PICK: the box about the boot inside which the dust may lie, in radii of his
CUT = (2.3, 2.3, 2.3, 1.15)  # PICK: the proof's cut about the boot, in radii of his: left, right, up, down
SLACK = 2      # PICK: px of leave on the breadth (a soft edge's last px)
CAP_B = 3_000_000
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)


def die(msg):
    sys.exit(f'ogre_dust_sheet.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def picks():
    """The draft's own shares, read from its file by name: nothing of them is typed here."""
    src = (ROOT / 'src/world/effects/dev/ogre.ts').read_text()
    def one(name):
        m = re.search(r'\b' + name + r': (-?[0-9.]+)', src)
        if not m:
            die(f'dev/ogre.ts names no {name}')
        return float(m.group(1))
    return {k: one(k) for k in ('side', 'flat', 'back', 'rise')}


def off(a, b):
    return np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=2)


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD are wanted')
    P = picks()
    measures = {'main': MAIN, 'head': HEAD, 'FOUND': FOUND, 'FAR_radii': FAR, 'picks_read_from_dev_ogre_ts': P, 'windows': {}}
    outs = []
    for window, said, folder in WINDOWS:
        D = WORK / folder
        facts = json.loads((D / f'ogre-{window}.json').read_text())
        ticks = sorted({f['tick'] for f in facts})
        rows, cuts = [], []
        for tick in ticks:
            of = {f['what']: f for f in facts if f['tick'] == tick}
            if set(of) != {'bare', 'A', 'B', 'C'}:
                die(f'{window} tick {tick}: the four pictures are not all there')
            live = of['A']['laid']['live']
            if len(live) != 1:
                die(f'{window} tick {tick}: {len(live)} steps live, one wanted')
            st = live[0]
            for w in 'BC':
                if of[w]['laid']['live'] != live:
                    die(f'{window} tick {tick}: offer {w} is not of the same step')
            pics = {w: np.asarray(Image.open(D / of[w]['file']).convert('RGB')) for w in of}
            H, W = pics['bare'].shape[:2]
            if any(p.shape != pics['bare'].shape for p in pics.values()) or (W, H) != (of['A']['width'], of['A']['height']):
                die(f'{window} tick {tick}: the pictures are not of one size')
            bx, by, r = st['boot']['px'], st['boot']['py'], st['body']['rPx']
            x0, x1, y0, y1 = (max(0, int(bx - FAR * r)), min(W, int(bx + FAR * r)), max(0, int(by - FAR * r)), min(H, int(by + FAR * r)))
            row = {'tick': tick, 'step_tick': st['tick'], 'ticks_on': st['age'], 'share_of_life': st['t'], 'life_ticks': of['A']['laid']['lifeTicks'],
                   'boot_px': [bx, by], 'body_px': [st['body']['px'], st['body']['py']], 'radius_px': r, 'offers': {}}
            for w in 'ABC':
                d = off(pics[w], pics['bare'])
                ch = d >= FOUND
                inside = int(ch[y0:y1, x0:x1].sum())
                outside = int((pics[w] != pics['bare']).any(axis=2).sum() - (pics[w][y0:y1, x0:x1] != pics['bare'][y0:y1, x0:x1]).any(axis=2).sum())
                if outside:
                    die(f'{window} tick {tick} offer {w}: {outside} px off outside the step\'s box: not one ride')
                if not inside:
                    die(f'{window} tick {tick} offer {w}: no px differs from the game as it is')
                ys, xs = np.nonzero(ch)
                wt = d[ys, xs].astype(np.float64)
                cx, cy = float((xs * wt).sum() / wt.sum()), float((ys * wt).sum() / wt.sum())
                row['offers'][w] = {'px_changed': inside, 'px_off_outside_the_box': outside, 'middle_px': [round(cx, 2), round(cy, 2)],
                                    'from_the_boot_px': round(float(np.hypot(cx - bx, cy - by)), 2), 'breadth_px': int(xs.max() - xs.min() + 1), 'height_px': int(ys.max() - ys.min() + 1)}
            for a, b in (('A', 'B'), ('A', 'C'), ('B', 'C')):
                n = int((off(pics[a], pics[b]) >= FOUND).sum())
                if not n:
                    die(f'{window} tick {tick}: offers {a} and {b} are the same picture')
                row['offers'][f'{a}_against_{b}_px'] = n
            # the place the draft lays A's piece at this share of the life, from the page's facts and the draft's shares
            out = 1 - (1 - st['t']) ** 2
            wantx = bx - (bx - st['body']['px']) * (P['back'] / P['side']) * out
            wanty = by - (by - st['body']['py']) * (P['back'] / P['side']) * out - r * P['rise'] * out
            a = row['offers']['A']
            a['laid_at_px'] = [round(wantx, 2), round(wanty, 2)]
            a['offset_px'] = [round(a['middle_px'][0] - wantx, 2), round(a['middle_px'][1] - wanty, 2)]
            a['offset_px_length'] = round(float(np.hypot(*a['offset_px'])), 2)
            cap = max(v for v in of['A']['laid']['piecesL'].values() if v) * of['A']['pxPerL']
            a['breadth_cap_px'] = round(cap, 2)
            if a['breadth_px'] > cap + SLACK:
                die(f'{window} tick {tick}: the dust of A is {a["breadth_px"]} px broad, the pack holds the piece at {cap:.1f} px')
            rows.append(row)
            L, R, U, Dn = (int(round(c * r)) for c in CUT)
            box = (int(bx) - L, int(by) - U, int(bx) + R, int(by) + Dn)
            cuts.append([Image.fromarray(pics[w]).crop(box) for w, _ in OFFERS])
        measures['windows'][window] = {'said': said, 'size': [W, H], 'level': facts[0]['level'], 'seed': facts[0]['seed'], 'card': facts[0]['card'],
                                       'px_per_L': facts[0]['pxPerL'], 'pieces_L': facts[1]['laid']['piecesL'], 'rows': rows}
        # the sheet of this window: every cut at 100 percent
        cw, chh = cuts[0][0].size
        gap, left, top, foot = 8, 250, 96, 64
        SW, SH = left + 4 * (cw + gap), top + len(cuts) * (chh + gap) + foot
        sheet = Image.new('RGB', (SW, SH), BG)
        dr = ImageDraw.Draw(sheet)
        dr.text((12, 10), f'The Ogre\'s shuffle dust: three offers, nothing built. The {said}, {W}x{H}, every cut at 100 percent.', font=font(17, True), fill=INK)
        dr.text((12, 36), f'Level {facts[0]["level"]}, seed {facts[0]["seed"]}, a real fight of the rules; main {MAIN[:8]} under {HEAD[:8]}. No take: kept pieces and paint.', font=font(13), fill=DIM)
        dr.text((12, 56), 'A: the steel part\'s kept dust piece at the stepping boot. B: a pale cloud of paint under that piece, and clods thrown behind the boot. C: the pale cloud alone.', font=font(12), fill=DIM)
        for c, (_, words) in enumerate(OFFERS):
            dr.text((left + c * (cw + gap), top - 24), words, font=font(13, True), fill=INK)
        last = None
        for i, (row, pics4) in enumerate(zip(rows, cuts)):
            y = top + i * (chh + gap)
            if row['step_tick'] != last:
                dr.text((12, y + 4), f'The step heard at tick {row["step_tick"]}', font=font(13, True), fill=INK)
                last = row['step_tick']
            dr.text((12, y + 26), f'{row["ticks_on"]} ticks on, of {row["life_ticks"]}', font=font(13), fill=INK)
            dr.text((12, y + 46), f'A: {row["offers"]["A"]["px_changed"]} px changed', font=font(12), fill=DIM)
            dr.text((12, y + 62), f'B: {row["offers"]["B"]["px_changed"]}   C: {row["offers"]["C"]["px_changed"]}', font=font(12), fill=DIM)
            dr.text((12, y + 78), f'A lies {row["offers"]["A"]["offset_px_length"]} px off its place', font=font(12), fill=DIM)
            for c, im in enumerate(pics4):
                sheet.paste(im, (left + c * (cw + gap), y))
        words, line, yy = LINE.split(' '), '', SH - foot + 8
        for wd in words:
            if dr.textlength(line + ' ' + wd, font=font(12)) > SW - 24:
                dr.text((12, yy), line.strip(), font=font(12), fill=DIM)
                yy += 16
                line = ''
            line += ' ' + wd
        dr.text((12, yy), line.strip(), font=font(12), fill=DIM)
        out = HERE / 'proof' / f'Dusk Knight - The Ogres shuffle dust, three offers beside the game as it is, the {said} at true size, a draft on the dev page - main {MAIN[:8]} - {SW}x{SH}.png'
        for old in (HERE / 'proof').glob(f'Dusk Knight - The Ogres shuffle dust, three offers beside the game as it is, the {said} at true size*'):
            old.unlink()
        sheet.save(out, optimize=True)
        if out.stat().st_size > CAP_B:
            out.unlink()
            die(f'the proof is over {CAP_B} B')
        measures['windows'][window]['proof'] = {'file': out.name, 'bytes': out.stat().st_size, 'cut_px': [cw, chh]}
        outs.append(out)
    (HERE / 'proof' / 'ogre-dust-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    for window, m in measures['windows'].items():
        rs = m['rows']
        print(f'{window}: {len(rs)} ticks, 4 pictures each, one ride (0 px off outside the box on every one); '
              f'px changed A {min(r["offers"]["A"]["px_changed"] for r in rs)}..{max(r["offers"]["A"]["px_changed"] for r in rs)}, '
              f'B {min(r["offers"]["B"]["px_changed"] for r in rs)}..{max(r["offers"]["B"]["px_changed"] for r in rs)}, '
              f'C {min(r["offers"]["C"]["px_changed"] for r in rs)}..{max(r["offers"]["C"]["px_changed"] for r in rs)}; '
              f'A off its place {min(r["offers"]["A"]["offset_px_length"] for r in rs)}..{max(r["offers"]["A"]["offset_px_length"] for r in rs)} px; '
              f'A breadth {max(r["offers"]["A"]["breadth_px"] for r in rs)} px at the most, cap {rs[0]["offers"]["A"]["breadth_cap_px"]} px')
    for o in outs:
        print(o.name, o.stat().st_size, 'B')


if __name__ == '__main__':
    main()
