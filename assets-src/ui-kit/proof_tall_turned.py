#!/usr/bin/env python3
"""THE TALL CHEST RIBBON ON A TURNED CARD AT 300 PERCENT, BESIDE THE KEPT ONE: THE LOOK KIT 71 LEFT OWING (KIT 81;
KIT 71's report: "Not looked at: the tall ribbon on a turned card at 300 percent"). A sheet, nothing built.

The two side cards of the three-item chest (chest/chest_peak_three) are turned in the fan on the computer and the
iPad; there the painter turns the ribbon with its card. The stills are KIT 71's trial drawn again on this head
(the words of proof_tall_ribbon.py's head stand: `now` is the carried moment, `tall` the same moment through the
stills tool's `--lay` with every card's ribbon drawn as section.strip.iron.tall, grown about its own middle; the
tool's trial, NOT a moment of the game):

  S="node tests/world/kit/stills.mjs --source --windows wide,ipad"
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_tall_ribbon.py lay
  $S --out out/work/tallr/turn_now chest/chest_peak_three
  $S --lay out/work/tallr/lay_tall.json --out out/work/tallr/turn_tall chest/chest_peak_three
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_tall_turned.py sheet "<main, short sha>" "<the head, in words>"

The cuts are found by the script: the columns in which the two stills differ fall into three runs, a card a run;
the first and the last are the turned cards. Every px is drawn 3 x 3, none smoothed.
IT PROVES BEFORE IT WRITES: the two stills differ in each cut. Reads no clock and no random number.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE / 'free'))
import proof_defeat_free as base    # noqa: E402

ROOT, PROOF = base.ROOT, base.PROOF
WORK = ROOT / 'out/work/tallr'
MOMENT = 'chest/chest_peak_three'
WINDOWS = (('wide', 'the computer'), ('ipad', 'the iPad'))
TIMES, ROOM, LEAST = 3, 10, 20      # the look's size; px of the still about a cut; a run of columns narrower is no card


def cuts(now, tall):
    d = np.abs(np.asarray(now).astype(int) - np.asarray(tall).astype(int)).sum(2) > 0
    runs, start = [], None
    for x, c in enumerate(list(d.any(0)) + [False]):
        if c and start is None: start = x
        if not c and start is not None:
            if x - start > LEAST: runs.append((start, x))
            start = None
    if len(runs) != 3: raise SystemExit(f'{len(runs)} cards found where the two stills differ, not three: no sheet')
    out = []
    for x0, x1 in (runs[0], runs[-1]):
        rows = np.nonzero(d[:, x0:x1].any(1))[0]
        out.append(((x0 - ROOM, int(rows.min()) - ROOM, x1 + ROOM, int(rows.max()) + 1 + ROOM), int(d[:, x0:x1].sum())))
    return out


def sheet(main, head):
    rows, counts = [], []
    for w, said in WINDOWS:
        now, tall = (Image.open(WORK / f'turn_{k}' / f'{MOMENT}_{w}.png').convert('RGB') for k in ('now', 'tall'))
        for side, (box, n) in zip(('the left card', 'the right card'), cuts(now, tall)):
            if not n: raise SystemExit('a cut in which the two stills do not differ: no sheet')
            big = lambda im: im.crop(box).resize(((box[2] - box[0]) * TIMES, (box[3] - box[1]) * TIMES), Image.NEAREST)
            rows.append((f'{said}, {side}', big(now), big(tall))); counts.append(f'{said}, {side}: {n:,} px')
    pad, gap, f_title, f_text, f_cap = 28, 16, base.font(32), base.font(19), base.font(20)
    cell = max(r[1].width for r in rows)
    width = 2 * cell + gap + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines_of = lambda t, f: base.wrapped(probe, t, f, width - 2 * pad)
    title = 'Dusk Knight: the tall chest ribbon on a turned card at 300 percent, beside the kept ribbon. NOT APPROVED: a look, nothing built.'
    foot = [
        f'The stills are painted by the game\'s own composer and painter from the source of {head}: the carried moment {MOMENT} (left) and the same moment through the stills tool\'s trial (right: every card\'s ribbon drawn as section.strip.iron.tall, grown about its own middle, nothing else moved; the name stands where the composer sets a word on a plate it does not know). The tool\'s trial, NOT a moment of the game. Every px is drawn 3 x 3, none smoothed.',
        f'MEASURED by this script before it wrote: the two stills differ in every cut ({"; ".join(counts)}).',
        base.STATUS]
    height = pad + len(lines_of(title, f_title)) * 42 + 10 + sum(30 + r[1].height + gap for r in rows) + sum(len(lines_of(l, f_text)) * 26 + 6 for l in foot) + pad
    out = Image.new('RGB', (width, height), (20, 18, 22))
    d = ImageDraw.Draw(out)
    y = pad
    for line in lines_of(title, f_title):
        d.text((pad, y), line, font=f_title, fill=(244, 236, 220)); y += 42
    y += 10
    for said, now, tall in rows:
        d.text((pad, y), f'{said}: THE KEPT RIBBON, as it stands', font=f_cap, fill=(226, 180, 90))
        d.text((pad + cell + gap, y), f'{said}: THE TALL RIBBON, the trial', font=f_cap, fill=(226, 180, 90))
        out.paste(now, (pad, y + 30)); out.paste(tall, (pad + cell + gap, y + 30))
        y += 30 + now.height + gap
    for l in foot:
        for line in lines_of(l, f_text):
            d.text((pad, y), line, font=f_text, fill=(200, 194, 184)); y += 26
        y += 6
    name = f'Dusk Knight - the tall chest ribbon on a turned card at 300 percent beside the kept ribbon, computer and iPad, not approved, nothing built, {main} - {width}x{height}.webp'
    for q in (92, 88, 84, 80, 74):
        out.save(PROOF / name, 'WEBP', quality=q, method=6)
        if (PROOF / name).stat().st_size < 2_900_000: break
    for c in counts: print(c)
    print(f'WROTE {(PROOF / name).relative_to(ROOT)} {(PROOF / name).stat().st_size} B (WebP at quality {q})')


def main(argv):
    if argv[:1] == ['sheet'] and len(argv) == 3: return sheet(argv[1], argv[2])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
