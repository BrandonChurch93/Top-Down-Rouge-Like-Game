#!/usr/bin/env python3
"""
THE QUARRELMASTER'S CRANK GLINT: ONE SHEET BEFORE ANY BUILD (the lead's order of Dec 7, 2026, 5:57 AM MT: "then O1461 (the cranks glint) by a sheet"; and of
6:26 AM: "Go on with O1461, the glint of the crank, by a sheet."). The plan (game-plan/boss-cards/LA1-borderland-keep.md l.65): "after every Fan Volley the crank
handle spins by itself with a fast ratchet clatter and a glint on the gear, for `quarrel.crank_wind_s` = 1.0 s. While it spins the Quarrelmaster cannot leap."
The glint is a draft on the dev page (src/world/effects/dev/crank.ts, three offers); nothing of the game. No take: the one piece is the steel part's kept glint.

PROOF OF A SHEET MADE, KEPT AS IT WAS; IT DOES NOT RUN ON THIS TREE: the dev draft it draws (src/world/effects/dev/crank.ts, the offers A, B, C) is gone
by the lead's ruling of Dec 7, 2026, 6:10 PM MT ("THE OFFERS ARE CLOSED"). MEASURED on f634ddd05cdd356b3ccd216b8ef6452a52110d99 (its measures' file says so);
the draft and the page's ways that laid it stood last in 5cf21056ec819af72e9488b927bc7ffaa70e67c5 (STATED: not run again there).

THE STILLS (still.mjs --crank: one ride of the page a window, level 1.4, a real fight of the rules; on each tick seven whole pictures: `bare` the game as it is,
the offers `A` `B` `C`, `twin` the same body with the handle half a turn on and no glint, `bareoff` the game as it is under the player's Flashing off, `off` the
offer C under Flashing off):
  node src/world/effects/dev/still.mjs --windows wide --level 1.4 --zoom 0.75 --packed public/assets --crank 13545,13554,13561,13574,13594,13602 --crankcalm
    --out out/work/cg_w
  node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.4 --zoom 0.75 --packed public/assets --crank 15333,15342,15349,15362,15368,15369
    --crankcalm --out out/work/cg_p
    (the two at once, each its own --out, never beside a tsc or a packer; the ticks picked from `--crank scan:17000`, which writes every tick the rules' crank
    spun; the upright phone's are another window of the same ride, because on the computer's ticks he stands outside the phone's picture)
  DK_MAIN=<main> DK_HEAD=<this tree's head> python3 -u assets-src/fx-crank/crank_glint_sheet.py

WHAT THE SCRIPT PROVES before it writes a sheet, on the drawn pictures alone, for each window and each tick:
  ONE RIDE      each offer's picture is the game as it is, pixel for pixel, outside the box of the kept piece about the knuckle; on a tick the rules' crank does
                not spin, and on a tick offer A lies between two twinkles, it is the game as it is whole (0 px wanted)
  THEY DIFFER   where the draft says an offer lays something its picture differs from the game as it is; and the offers from each other (B from C on a
                twinkle's tick, A from B wherever either lays)
  THE PLACE     the middle of the light an offer adds (the px lighter than the game as it is by FOUND or more, weighed by their rise) against the knuckle's px
                the page said (0 wanted, said in px); and against THE HANDLE AS DRAWN: the px where the twin stands STRONG or more off the game as it is are
                the handle's own sweep (the handle here and the handle half a turn on); said: whether the middle lies inside that sweep's box, and how far it
                lies from the nearest px of it
  THE SIZE      the breadth and height of that light in px against the most the draft may lay (its share of the kept piece) and against the piece's own file
                (never drawn larger than its file)
  THE TWIN      the twin is the game as it is outside his own box; how many px differ at all and how many STRONG or more (the handle)
  FLASHING OFF  the offer C under Flashing off against the game as it is under Flashing off: it differs inside the knuckle's box alone, and on a twinkle's
                tick its light is no broader than the steady glint may be (no twinkle is laid)
It writes proof/crank-glint-measures.json and two sheets of cuts at 100 percent (the computer, the upright phone) under proof/ and in out/work/mail.
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / 'out/work'
MAIL = WORK / 'mail'
PROOF = HERE / 'proof'
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
WINDOWS = [('wide', 'the computer', 'cg_w'), ('phoneUpright', 'the upright phone', 'cg_p')]
PIECE = 'fx-steel/glint'
FOUND = 8        # PICK of this script (as the sheets'): a px is changed where it stands so far off (the three colours' rise summed)
STRONG = 90      # PICK: a px of the twin is the handle's where it stands so far off the game as it is (the bow's four pictures differ faintly all over)
LEAVE = 3        # PICK: px of leave about the piece's box (a turned star's corner, a soft edge's last px)
HIS = 3.2        # PICK: his own box about his feet, in L each way and up (the twin may differ inside it alone)
CUT = 2.3        # PICK: a cut of the sheet is so many L square, his body in its middle
RISE = 0.8       # PICK: the cut's middle stands so many L above his feet
CAP_B = 3_000_000
BG, INK, DIM, WARM = (24, 24, 28), (236, 232, 222), (170, 166, 158), (255, 214, 140)
OFFERS = ['A', 'B', 'C']
COLS = [('bare', 'THE GAME AS IT IS'), ('A', 'A: twinkles alone'), ('B', 'B: one steady glint'), ('C', 'C: both'),
        ('off', 'C, Flashing off')]


def die(msg):
    sys.exit(f'crank_glint_sheet.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(p):
    return np.asarray(Image.open(p).convert('RGB')).astype(np.int32)


def box_of(mask):
    ys, xs = np.nonzero(mask)
    if len(xs) == 0:
        return None
    return [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]


def inside(box, lim):
    return box is None or (box[0] >= lim[0] and box[1] >= lim[1] and box[2] <= lim[2] and box[3] <= lim[3])


def light_of(pic, base):
    """The light a picture adds over another: the px lighter by FOUND or more, their box, their middle weighed by the rise, the greatest rise."""
    rise = (pic - base).sum(2)
    lit = rise >= FOUND
    n = int(lit.sum())
    if n == 0:
        return {'px': 0, 'box': None, 'mid': None, 'most': 0, 'wide': 0, 'high': 0, 'darker': int(((-rise) >= FOUND).sum())}
    ys, xs = np.nonzero(lit)
    w = rise[lit].astype(np.float64)
    b = box_of(lit)
    return {'px': n, 'box': b, 'mid': [round(float(((xs + 0.5) * w).sum() / w.sum()), 2), round(float(((ys + 0.5) * w).sum() / w.sum()), 2)],
            'most': int(rise.max()), 'wide': b[2] - b[0] + 1, 'high': b[3] - b[1] + 1, 'darker': int(((-rise) >= FOUND).sum())}


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD name the main the pictures were made over and this tree\'s head')
    pack = json.loads((ROOT / 'public/assets/common/pack.json').read_text())['frames'].get(PIECE)
    if not pack:
        die(f'the pack holds no {PIECE}')
    PROOF.mkdir(parents=True, exist_ok=True)
    MAIL.mkdir(parents=True, exist_ok=True)
    out = {'main': MAIN, 'head': HEAD, 'piece': {'name': PIECE, 'filePx': [pack['w'], pack['h']], 'L': [pack['wL'], pack['hL']]},
           'picks': {'FOUND': FOUND, 'STRONG': STRONG, 'LEAVE': LEAVE, 'HIS': HIS, 'CUT': CUT, 'RISE': RISE}, 'windows': {}}
    sheets = []
    for name, plain, folder in WINDOWS:
        src = WORK / folder
        facts = json.loads((src / f'crank-{name}.json').read_text())
        by = {}
        for f in facts:
            by.setdefault(f['tick'], {})[f['what']] = f
        rows, tiles = [], []
        for tick in sorted(by):
            d = by[tick]
            for what in ('bare', 'A', 'B', 'C', 'twin', 'bareoff', 'off'):
                if what not in d:
                    die(f'{name} tick {tick}: no picture `{what}`')
            pic = {k: load(src / v['file']) for k, v in d.items()}
            H, W = pic['bare'].shape[:2]
            seen = d['bare']['seen']
            said, ppl = seen['said'], d['bare']['pxPerL']
            if said is None or seen['feetPx'] is None:
                die(f'{name} tick {tick}: his body was not drawn in the picture (he stands outside it)')
            feet, kn = seen['feetPx'], seen['knucklePx']
            spins = said['spentTicks'] is not None
            g = said['glint'] or {}
            every, life = g.get('everyTicks'), g.get('lifeTicks')
            spent = said['spentTicks']
            twinkles = spins and (spent % every) < life
            lays = {'A': twinkles, 'B': spins, 'C': spins}
            row = {'tick': tick, 'rules': seen['rules'], 'wholeTicks': said['wholeTicks'], 'spentTicks': spent, 'frame': said['frame'], 'state': said['state'],
                   'spins': spins, 'twinkleLaid': bool(twinkles), 'knucklePx': kn, 'feetPx': feet, 'pxPerL': ppl, 'offers': {}}
            for o in OFFERS + ['off']:
                if d[o]['tick'] != tick or d[o]['seen']['said'] is None or d[o]['seen']['said']['laid'] != (('C' if o == 'off' else o) if spins else None):
                    die(f'{name} tick {tick}: the picture `{o}` is not of this tick or not of this offer')
            # the box of the kept piece about the knuckle
            lim = None
            if kn is not None:
                half = max(pack['wL'], pack['hL']) * ppl / 2 + LEAVE
                lim = [kn['px'] - half, kn['py'] - half, kn['px'] + half, kn['py'] + half]
            # ONE RIDE, THEY DIFFER, THE PLACE, THE SIZE
            for o in OFFERS:
                differs = (pic[o] != pic['bare']).any(2)
                n = int(differs.sum())
                if not lays[o]:
                    if n != 0:
                        die(f'{name} tick {tick}: offer {o} lays nothing by the draft\'s word, yet {n} px differ from the game as it is')
                    row['offers'][o] = {'laid': False, 'differPx': 0}
                    continue
                if n == 0:
                    die(f'{name} tick {tick}: offer {o} is the game as it is, pixel for pixel (THEY DIFFER fails)')
                if not inside(box_of(differs), lim):
                    die(f'{name} tick {tick}: offer {o} differs from the game as it is outside the piece\'s box about the knuckle ({box_of(differs)} against {lim})')
                li = light_of(pic[o], pic['bare'])
                if li['px'] == 0:
                    die(f'{name} tick {tick}: offer {o} adds no light of FOUND or more')
                may = (g['twinkleL'] if (o != 'B' and twinkles) else g['steadyL']) * ppl
                if li['wide'] > may + LEAVE or li['wide'] > pack['w'] or li['high'] > pack['h']:
                    die(f'{name} tick {tick}: offer {o} is {li["wide"]} x {li["high"]} px, over the most it may be ({may:.1f} px) or over its file ({pack["w"]} x {pack["h"]})')
                off = [round(li['mid'][0] - kn['px'], 2), round(li['mid'][1] - kn['py'], 2)]
                row['offers'][o] = {'laid': True, 'differPx': n, 'differBox': box_of(differs), 'light': li, 'mayBeWidePx': round(may, 1),
                                    'offKnucklePx': off, 'offKnuckle': round(float(np.hypot(*off)), 2)}
            if spins:
                ab = int((pic['A'] != pic['B']).any(2).sum())
                bc = int((pic['B'] != pic['C']).any(2).sum())
                if ab == 0:
                    die(f'{name} tick {tick}: offers A and B are equal pixel for pixel')
                if twinkles and bc == 0:
                    die(f'{name} tick {tick}: offers B and C are equal on a twinkle\'s tick')
                if not twinkles and bc != 0:
                    die(f'{name} tick {tick}: offers B and C differ ({bc} px) on a tick no twinkle is laid')
                row['differ'] = {'A-B': ab, 'B-C': bc}
            # THE TWIN: the handle as drawn
            off_twin = np.abs(pic['twin'] - pic['bare']).sum(2)
            his = [feet['px'] - HIS * ppl, feet['py'] - HIS * ppl, feet['px'] + HIS * ppl, feet['py'] + ppl]
            if not inside(box_of(off_twin > 0), his):
                die(f'{name} tick {tick}: the twin differs from the game as it is outside his own box ({box_of(off_twin > 0)} against {his})')
            strong = off_twin >= STRONG
            sweep = box_of(strong)
            row['twin'] = {'differPx': int((off_twin > 0).sum()), 'differBox': box_of(off_twin > 0), 'strongPx': int(strong.sum()), 'sweepBox': sweep}
            if spins and sweep is not None:
                ys, xs = np.nonzero(strong)
                for o in OFFERS:
                    r = row['offers'][o]
                    if not r['laid']:
                        continue
                    mx, my = r['light']['mid']
                    r['insideSweepBox'] = bool(sweep[0] <= mx <= sweep[2] + 1 and sweep[1] <= my <= sweep[3] + 1)
                    r['toNearestHandlePx'] = round(float(np.sqrt((xs + 0.5 - mx) ** 2 + (ys + 0.5 - my) ** 2).min()), 2)
                    r['offSweepMiddle'] = round(float(np.hypot(mx - (sweep[0] + sweep[2] + 1) / 2, my - (sweep[1] + sweep[3] + 1) / 2)), 2)
            # FLASHING OFF
            calm = (pic['off'] != pic['bareoff']).any(2)
            n = int(calm.sum())
            scene = int((pic['bareoff'] != pic['bare']).any(2).sum())
            if not spins:
                if n != 0:
                    die(f'{name} tick {tick}: under Flashing off {n} px differ on a tick the crank does not spin')
                row['off'] = {'laid': False, 'differPx': 0, 'sceneOwnPx': scene}
            else:
                if n == 0:
                    die(f'{name} tick {tick}: under Flashing off the offer is the game as it is (the steady glint should stay)')
                if not inside(box_of(calm), lim):
                    die(f'{name} tick {tick}: under Flashing off the offer differs outside the piece\'s box about the knuckle')
                li = light_of(pic['off'], pic['bareoff'])
                if li['wide'] > g['steadyL'] * ppl + LEAVE:
                    die(f'{name} tick {tick}: under Flashing off the glint is {li["wide"]} px broad, over the steady glint\'s {g["steadyL"] * ppl:.1f} (a twinkle was laid)')
                row['off'] = {'laid': True, 'differPx': n, 'light': li, 'steadyMayBeWidePx': round(g['steadyL'] * ppl, 1), 'sceneOwnPx': scene,
                              'mostAgainstCOn': [li['most'], row['offers']['C']['light']['most']]}
            rows.append(row)
            # the cuts of this row
            side = int(round(CUT * ppl))
            cx, cy = int(round(feet['px'])), int(round(feet['py'] - RISE * ppl))
            x0, y0 = min(max(cx - side // 2, 0), W - side), min(max(cy - side // 2, 0), H - side)
            tiles.append((row, [Image.fromarray(pic[c][y0:y0 + side, x0:x0 + side].astype(np.uint8)) for c, _ in COLS], side))
        out['windows'][name] = {'pictures': [W, H], 'level': facts[0]['level'], 'seed': facts[0]['seed'], 'pxPerL': rows[0]['pxPerL'], 'ticks': rows}

        # THE SHEET: cuts at 100 percent, the ticks down, the offers across
        side = tiles[0][2]
        GUT, PAD, HEAD_H, COL_H = 250, 6, 92, 26
        foot = [
            f'MEASURED on these pictures by crank_glint_sheet.py (it stops before a sheet is written if one fails): each offer is the game as it is outside the',
            f'piece\'s box about the knuckle, and whole where it lays nothing; the light\'s middle lies {max(r["offers"][o]["offKnuckle"] for r in rows for o in OFFERS if r["offers"][o]["laid"]):.1f} px at the most from the knuckle',
            f'the page said (0 wanted) and {max(r["offers"][o].get("toNearestHandlePx", 0) for r in rows for o in OFFERS if r["offers"][o]["laid"]):.1f} px at the most from the nearest px of the handle AS DRAWN (the twin); Flashing off: the steady glint alone.',
            f'No picture here is drawn larger than its file. A draft on the dev page: nothing of it is in the game.',
            LINE[:LINE.index(' Nothing')],
            LINE[LINE.index(' Nothing') + 1:],
        ]
        Wd = GUT + len(COLS) * (side + PAD) + PAD
        Hd = HEAD_H + COL_H + len(tiles) * (side + PAD) + PAD + len(foot) * 18 + 14
        sheet = Image.new('RGB', (Wd, Hd), BG)
        dr = ImageDraw.Draw(sheet)
        dr.text((12, 10), f'THE QUARRELMASTER\'S CRANK GLINT: three offers beside the game as it is, {plain} at true size', font=font(19, True), fill=INK)
        dr.text((12, 38), f'A draft on the dev page over main {MAIN[:8]} (head {HEAD[:8]}); level {facts[0]["level"]}, a real fight of the rules, seed {facts[0]["seed"]}; '
                          f'window {W} x {H}, cuts at 100 percent.', font=font(13), fill=DIM)
        dr.text((12, 58), f'The glint lies on the handle\'s knuckle through the rules\' window ({rows[0]["wholeTicks"]} ticks: `quarrel.crank_wind_s`). '
                          f'The piece: the steel part\'s kept glint, tinted pale brass.', font=font(13), fill=DIM)
        for i, (_, label) in enumerate(COLS):
            dr.text((GUT + PAD + i * (side + PAD), HEAD_H), label, font=font(13, True), fill=WARM if i else INK)
        for j, (row, cuts, _) in enumerate(tiles):
            y = HEAD_H + COL_H + j * (side + PAD)
            for i, cut in enumerate(cuts):
                sheet.paste(cut, (GUT + PAD + i * (side + PAD), y))
            r = row['rules']
            lines = [(f'tick {row["tick"]}', True, INK)]
            if row['spins']:
                lines.append((f'the window\'s tick {row["spentTicks"]} of {row["wholeTicks"]}', False, INK))
            else:
                lines.append(('the window is over', False, INK))
            lines.append((f'rules: {r["phase"]}{" of the " + r["attack"] if r["attack"] else ""}, {r["left"]} left', False, DIM))
            lines.append((f'bow picture: {row["frame"]}' if row['frame'] else 'no bow picture in this pose', False, DIM))
            for o in OFFERS:
                q = row['offers'][o]
                lines.append((f'{o}: {q["light"]["wide"]} x {q["light"]["high"]} px, {q["offKnuckle"]:.1f} px off' if q['laid'] else f'{o}: nothing laid (equal)', False, DIM))
            if row['twin']['sweepBox']:
                s = row['twin']['sweepBox']
                lines.append((f'twin\'s strong px: {row["twin"]["strongPx"]}, box {s[2] - s[0] + 1} x {s[3] - s[1] + 1}', False, DIM))
            q = row['off']
            lines.append((f'off: {q["light"]["wide"]} x {q["light"]["high"]} px, steady alone' if q['laid'] else 'off: nothing laid (equal)', False, DIM))
            for k, (text, bold, ink) in enumerate(lines):
                dr.text((12, y + 4 + k * 17), text, font=font(12, bold), fill=ink)
        y = HEAD_H + COL_H + len(tiles) * (side + PAD) + PAD
        for k, text in enumerate(foot):
            dr.text((12, y + k * 18), text, font=font(12, k >= len(foot) - 2), fill=INK if k >= len(foot) - 2 else DIM)
        title = (f'Dusk Knight - The Quarrelmasters crank glint, three offers beside the game as it is, {plain} at true size, a draft on the dev page - '
                 f'main {MAIN[:8]} - {Wd}x{Hd}.png')
        for old in list(PROOF.glob(f'Dusk Knight - The Quarrelmasters crank glint*{plain} at true size*.png')) + list(MAIL.glob(f'Dusk Knight - The Quarrelmasters crank glint*{plain} at true size*.png')):
            old.unlink()
        sheet.save(PROOF / title, optimize=True)
        size = (PROOF / title).stat().st_size
        if size > CAP_B:
            die(f'{title} is {size} B, over {CAP_B}')
        back = Image.open(PROOF / title)
        if back.size != (Wd, Hd):
            die(f'{title} reads back {back.size}')
        (MAIL / title).write_bytes((PROOF / title).read_bytes())
        sheets.append({'file': title, 'bytes': size, 'px': [Wd, Hd]})
        print(f'{name}: {title} ({size} B)')
        for row in rows:
            bits = []
            for o in OFFERS:
                q = row['offers'][o]
                bits.append(f'{o} {q["differPx"]} px differ, light {q["light"]["wide"]}x{q["light"]["high"]} of {q["mayBeWidePx"]} may, {q["offKnuckle"]} off knuckle, '
                            f'{q.get("toNearestHandlePx")} to handle, in sweep box {q.get("insideSweepBox")}' if q['laid'] else f'{o} nothing')
            t = row['twin']
            print(f'  tick {row["tick"]} spent {row["spentTicks"]} {row["frame"]}: ' + '; '.join(bits) + f'; twin {t["differPx"]} px at all, {t["strongPx"]} strong, sweep {t["sweepBox"]}; '
                  f'off {row["off"]}')
    out['sheets'] = sheets
    (PROOF / 'crank-glint-measures.json').write_text(json.dumps(out, indent=1) + '\n')
    print('proof/crank-glint-measures.json written')


if __name__ == '__main__':
    main()
