#!/usr/bin/env python3
"""THE CHEST'S SHOW ON THE UPRIGHT PHONE, ITS GROUND DARKER AT TWO STRENGTHS BESIDE TODAY: A SHEET FOR THE LEAD'S
WORD, NOTHING BUILT (KIT 80; the lead's row of Dec 6, 2026, 12:00 PM MT, the second of two: a sheet of the show's
darker ground on the upright phone at two strengths, "a sheet first, nothing built before my word on the sheet").

WHAT THE GROUND IS. The chest's moments lay one element over the field and the HUD, under the show:
`{"name": "dim layer", "dim": "play"}` (src/ui/layouts/chest/chest_*_upright_phone.json), which the composer
draws from src/data/ui/styles.json, `dim_layer_play`: black at TODAY of 100 ("over live play (Level up, Chest,
Evolve, Pause)"). That one row is shared by Level up, Evolve and Pause.

THE STILLS (the game's own pictures of a ride: tools/views.mjs screens-run with a file of trial views, the judged
ride of LA1.1 on the upright phone, replays/judged/la1-1-none-seed-20261202-phone-upright.json, its first chest):
  lands    second 419.6: the screen chest/chest_lands (the chest set down, Skip, the gold count).
  summary  second 420.1: the screen chest/chest_summary_no_redraw (the ride of the replay skips the show: no
           still of the burst or of a peak is to be had from it, and none is drawn).
  today    the build as it is: out/work/show/today/{a,b}.png
  d<N>     the same build with the ONE row `dim_layer_play` of the built bundle reading black at N of 100 for the
           time of the stills, and set back (compared byte for byte): out/work/show/d<N>/{a,b}.png. A trial, NOT a
           state of the game: no file of src/, of the data or of a layout is touched.
The two strengths DARKER are MINE and named below.

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_show_ground.py sheet "<main, short sha>" "<the head, in words>"

IT PROVES BEFORE IT WRITES: each strength's still differs from today's and from the one before it, in both moments.
Reads no clock and no random number. Needs Pillow and numpy.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE / 'free'))
import proof_defeat_free as base    # noqa: E402

ROOT, PROOF = base.ROOT, base.PROOF
WORK = ROOT / 'out/work/show'
DARKER = (85, 92)                   # MINE: black of 100 over the field, the two strengths beside today's
MOMENTS = (('a', 'THE CHEST LANDS (chest/chest_lands)', (300, 880)),
           ('b', 'THE SUMMARY (chest/chest_summary_no_redraw)', (300, 180)))   # the still, its words, the true-size cut's corner (MINE)


def today_strength():
    """Today's black of 100, read from the data's row (rgba(0,0,0,.75) -> 75)."""
    color = json.loads((ROOT / 'src/data/ui/styles.json').read_text())['dim_layer_play']['color']
    return round(float(color.rstrip(')').split(',')[-1]) * 100)


def sheet(main, head):
    now = today_strength()
    ways = [('today', f'TODAY: black at {now} of 100')] + [(f'd{n}', f'DARKER: black at {n} of 100') for n in DARKER]
    stills = {(w, m): Image.open(WORK / w / f'{m}.png').convert('RGB') for w, _ in ways for m, _, _ in MOMENTS}
    counts, lights = [], []
    for m, words, _ in MOMENTS:
        for i in range(1, len(ways)):
            n, _, _ = base.differ(stills[ways[0][0], m], stills[ways[i][0], m])
            k, _, _ = base.differ(stills[ways[i - 1][0], m], stills[ways[i][0], m])
            if not n or not k: raise SystemExit(f'{ways[i][0]} of {m} does not differ from today or from the one before it: no sheet')
            counts.append(f'{words.split(" (")[0].lower()}, {ways[i][1].split(": ")[1]}: {n:,} px from today, {k:,} from the cell at its left')
        lights.append(f'{words.split(" (")[0].lower()}: ' + ', '.join(f'{np.asarray(stills[w, m]).mean():.1f}' for w, _ in ways))
    full = stills['today', 'a'].size
    half = (full[0] // 2, full[1] // 2)
    cut_w = full[0] - half[0] - 16
    pad, gap, f_title, f_text, f_cap = 28, 16, base.font(34), base.font(19), base.font(20)
    cell = full[0]
    width = cell * len(ways) + gap * (len(ways) - 1) + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines_of = lambda t, f, wd=None: base.wrapped(probe, t, f, wd or width - 2 * pad)
    title = 'Dusk Knight: the chest\'s show on the upright phone, its ground darker at two strengths beside today. NOT APPROVED: a look, nothing built.'
    head_lines = [
        f'THE GROUND is the one layer the chest\'s moments lay over the field and the HUD, under the show: the layouts\' "dim layer" with "dim": "play", drawn from the data\'s row dim_layer_play (src/data/ui/styles.json): black at {now} of 100 today. The same row is the ground of Level up, Evolve and Pause: a darker ground for the show alone would be a row of its own.',
        f'THE TWO STRENGTHS, {DARKER[0]} and {DARKER[1]} of 100, are MINE. In each cell: the whole window at 50 percent at the left, a cut of it at true size at the right.']
    foot_lines = [
        f'The stills are the game\'s own pictures of the judged ride of LA1.1 on the upright phone at its first chest (tools/views.mjs screens-run with trial views, seconds 419.6 and 420.1), from the build of {head}. TODAY is that build as it is. The two darker columns are the same build with the ONE row dim_layer_play of the built bundle reading the other strength for the time of the stills, and set back (compared byte for byte): a TRIAL, NOT a state of the game; nothing is built, no file of the source, the data or a layout is touched. The ride of the replay skips the show, so no still of the burst or of a peak is on this sheet.',
        f'MEASURED by this script before it wrote: every darker still differs from today\'s and from the cell at its left ({"; ".join(counts)}). The mean light of the whole still, of 255, at {now}, {DARKER[0]}, {DARKER[1]}: {"; ".join(lights)}.',
        base.STATUS]
    row_h = 30 + half[1] + gap
    height = pad + len(lines_of(title, f_title)) * 44 + 8 + sum(len(lines_of(l, f_text)) * 26 + 8 for l in head_lines)
    height += len(MOMENTS) * row_h + sum(len(lines_of(l, f_text)) * 26 + 6 for l in foot_lines) + pad
    out = Image.new('RGB', (width, height), (20, 18, 22))
    d = ImageDraw.Draw(out)
    y = pad
    for line in lines_of(title, f_title):
        d.text((pad, y), line, font=f_title, fill=(244, 236, 220)); y += 44
    y += 8
    for l in head_lines:
        for line in lines_of(l, f_text):
            d.text((pad, y), line, font=f_text, fill=(200, 194, 184)); y += 26
        y += 8
    for m, words, (cx, cy) in MOMENTS:
        for i, (w, cap) in enumerate(ways):
            x = pad + i * (cell + gap)
            d.text((x, y), f'{words}. {cap}', font=f_cap, fill=(226, 180, 90))
            im = stills[w, m]
            out.paste(im.resize(half, Image.LANCZOS), (x, y + 30))
            out.paste(im.crop((cx, cy, cx + cut_w, cy + half[1])), (x + half[0] + 16, y + 30))
        y += row_h
    for l in foot_lines:
        for line in lines_of(l, f_text):
            d.text((pad, y), line, font=f_text, fill=(200, 194, 184)); y += 26
        y += 6
    name = f'Dusk Knight - the chest show on the upright phone, its ground darker at two strengths beside today, the chest lands and the summary, not approved, nothing built, {main} - {width}x{height}.webp'
    for q in (92, 88, 84, 80, 74):
        out.save(PROOF / name, 'WEBP', quality=q, method=6)
        if (PROOF / name).stat().st_size < 2_900_000: break
    for c in counts + lights: print(c)
    print(f'WROTE {(PROOF / name).relative_to(ROOT)} {(PROOF / name).stat().st_size} B (WebP at quality {q})')


def main(argv):
    if argv[:1] == ['sheet'] and len(argv) == 3: return sheet(argv[1], argv[2])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
