#!/usr/bin/env python3
"""The sheet of the plain dark pill's caps (KIT 33): the Level up's hand, old beside new, in the wide window and on
the upright phone, at 100 and at 400 percent, a tag of each width (the lead's word of Dec 5, 2026, 5:18 AM MT: "a
sheet for my eye (the Level up's hand, old beside new, wide and upright phone at 100 and 400 percent, a tag of
each width)").

    python3 assets-src/ui-kit/proof_caps.py --moments
        says the moment the sheet needs stills of, for tests/world/kit/stills.mjs
    python3 assets-src/ui-kit/proof_caps.py <stills old> <stills new> <the main the stills were made on>
        writes the sheet under assets-src/ui-kit/proof/ and says every row

OLD: the register gives the pill the record's caps (a short left one, a long right one). NEW: the kit's own caps,
the right as short as the left (ui_kit.mjs OWN_CAPS). Both are the game's own page drawn by the game's own
painter (tests/world/kit/stills.mjs); nothing is enlarged but the 400 percent cells, and those by whole pixels.

WHERE A TAG STANDS on a still is not typed: `node pipeline/art/ui_kit.no_run.mjs --where` gives, by the game's own
composer, every box the hand's layout draws the pill in, in each window; the sheet takes one box of each width,
the first the layout names. Whether a box had a run under the record's caps is reckoned as the painter does
(src/ui/kit-register.ts `lay`: the scale of the box's height, and where the two caps at that scale are wider than
the box, the smaller scale at which they fill it); the caps are read from the register, none is typed.
THE SCRIPT PROVES THAT THE TWO STILLS OF EVERY ROW DIFFER inside the tag's box before it writes the sheet, and
stops where a pair is one still twice. Reads no clock and no random number.
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from proof_trim import HERE, ROOT, PAPER, INK, FAINT, RED, GROUND, FAR, counts  # noqa: E402

PART = 'pill.dark.plain'
SCREEN, MOMENT = 'level_up', 'hand_standard'
# The two windows of the lead's word: the still's name by the tool, the layout's family, the window's name by the measure.
WINDOWS = [('wide', 'computer', '1920 x 1080', 'wide window'), ('phoneUpright', 'upright_phone', '1179 x 2556', 'upright phone')]
# The sheet's own measures (px of the sheet, not of the game): the cells' enlargement, the px of the still taken around a tag.
TIMES, AROUND = 4, 8
PAD, GAP, LABEL_W, HEAD, CAP, FOOT, EDGE = 20, 10, 470, 150, 30, 30, 10
LIMIT = 3_000_000
REGISTER = os.path.join(ROOT, 'public', 'assets', 'ui', 'kit', 'register.json')


def places():
    """Every box the hand's layout draws the pill in, by the game's composer: { window's name: [place] }."""
    run = subprocess.run(['node', 'pipeline/art/ui_kit.no_run.mjs', '--where', PART, f'{SCREEN}/{MOMENT}_'], cwd=ROOT, capture_output=True, text=True)
    if run.returncode != 0: sys.exit(run.stderr)
    out = {}
    for p in json.loads(run.stdout.strip().split('\n')[-1]):
        if p['layout'] == f'{SCREEN}/{MOMENT}_' + next((f for _, f, w, _ in WINDOWS if w == p['window']), '?'):
            out.setdefault(p['window'], []).append(p)
    return out


def drawn(row, caps, rect):
    """As the painter lays a plate: the caps' widths in px of the window and the run's, for a box and a pair of caps."""
    height = rect[3] / row['size'][1]
    scale = min(height, rect[2] / (caps[0] + caps[1]))
    return caps[0] * scale, caps[1] * scale, rect[2] - (caps[0] + caps[1]) * scale, scale / height


def main():
    if '--moments' in sys.argv:
        print(f'{SCREEN}/{MOMENT}')
        return
    if len(sys.argv) != 4: sys.exit(__doc__)
    old_dir, new_dir, main_sha = sys.argv[1:]
    row = json.load(open(REGISTER, encoding='utf8'))['parts'][PART]
    if 'caps_record' not in row: sys.exit(f'{PART}: the register says no caps of the record beside the kit\'s own: the pack is not of this rev')
    found = places()
    face = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
    big, mid, small = ImageFont.truetype(face, 28), ImageFont.truetype(face, 19), ImageFont.truetype(face, 16)
    rows = []
    for still, family, window, said in WINDOWS:
        name = f'{SCREEN}/{MOMENT}_{still}.png'
        old, new = (Image.open(os.path.join(d, name)).convert('RGB') for d in (old_dir, new_dir))
        if old.size != new.size: sys.exit(f'{name}: the two stills are not of one size')
        whole = counts(old, new, (0, 0) + old.size)
        if whole[0] == 0: sys.exit(f'{name}: the two stills are one still twice')
        seen = set()
        for p in found.get(window, []):
            x, y, w, h = p['rect']
            if (w, h) in seen: continue
            seen.add((w, h))
            box = (int(x) - AROUND, int(y) - AROUND, int(x + w + 0.999) + AROUND, int(y + h + 0.999) + AROUND)
            n, far, of = counts(old, new, box)
            if n == 0: sys.exit(f'{name}: the two stills do not differ in the box {box} of a tag {w} x {h}')
            was, now = drawn(row, row['caps_record'], p['rect']), drawn(row, row['caps'], p['rect'])
            rows.append({'said': said, 'w': w, 'h': h, 'box': box, 'old': old.crop(box), 'new': new.crop(box), 'n': n, 'far': far, 'of': of, 'was': was, 'now': now})
            print(f'{said}: a box of {w:g} x {h:g} px: old caps {was[0]:.1f} and {was[1]:.1f} px, run {was[2]:.1f} px, drawn {was[3]:.2f} across; new caps {now[0]:.1f} and {now[1]:.1f} px, run {now[2]:.1f} px; {n} of {of} px differ, {far} by more than {FAR} of 255')
    # The sheet: a row a tag; the label, then old and new at 100 percent, then old and new at 400 percent.
    cell_w = max(r['old'].width for r in rows)
    col = [LABEL_W, cell_w, cell_w, cell_w * TIMES, cell_w * TIMES]
    left = [PAD + sum(col[:i]) + GAP * i for i in range(len(col))]
    width = left[-1] + col[-1] + PAD
    height = HEAD + sum(r['old'].height * TIMES + CAP + GAP for r in rows) + FOOT
    sheet = Image.new('RGB', (width, height), PAPER)
    pen = ImageDraw.Draw(sheet)
    pen.text((PAD, 14), 'Dusk Knight: the Level up\'s tags, the plain dark pill with the record\'s caps (old) and with equal caps (new)', font=big, fill=INK)
    pen.text((PAD, 54), f'The game\'s own page ({SCREEN}/{MOMENT}) drawn by the game\'s own painter, main {main_sha[:8]} with the kit of this rev; old: caps {row["caps_record"][0]} and {row["caps_record"][1]} px of {row["size"][0]}; new: {row["caps"][0]} and {row["caps"][1]}. The picture is the same file.', font=mid, fill=FAINT)
    pen.text((PAD, 80), 'A tag of each width in each window. NO RUN: the old caps were wider than the box, so the painter drew both smaller across and they met.', font=mid, fill=FAINT)
    for i, word in enumerate(['', 'old, 100 percent', 'new, 100 percent', f'old, {TIMES * 100} percent (whole pixels)', f'new, {TIMES * 100} percent (whole pixels)']):
        pen.text((left[i], HEAD - 30), word, font=mid, fill=INK)
    y = HEAD
    for r in rows:
        tall = r['old'].height * TIMES
        no_run = r['was'][2] < 0.5
        pen.text((left[0], y + 4), f'{r["said"]}: box {r["w"]:g} x {r["h"]:g} px', font=mid, fill=INK)
        pen.text((left[0], y + 32), 'OLD: NO RUN' if no_run else f'old: run {r["was"][2]:.0f} px', font=mid, fill=RED if no_run else FAINT)
        pen.text((left[0], y + 58), f'old caps {r["was"][0]:.1f} and {r["was"][1]:.1f} px' + (f', drawn {r["was"][3]:.2f} across' if no_run else ''), font=small, fill=FAINT)
        pen.text((left[0], y + 80), f'new caps {r["now"][0]:.1f} and {r["now"][1]:.1f} px, run {r["now"][2]:.0f} px', font=small, fill=FAINT)
        pen.text((left[0], y + 102), f'MEASURED: {r["n"]} of {r["of"]} px differ,', font=small, fill=FAINT)
        pen.text((left[0], y + 124), f'{r["far"]} by more than {FAR} of 255', font=small, fill=FAINT)
        for i, key in enumerate(['old', 'new']):
            pen.rectangle((left[1 + i], y, left[1 + i] + col[1 + i] - 1, y + tall - 1), fill=GROUND)
            sheet.paste(r[key], (left[1 + i], y))
            pen.rectangle((left[3 + i], y, left[3 + i] + col[3 + i] - 1, y + tall - 1), fill=GROUND)
            sheet.paste(r[key].resize((r[key].width * TIMES, tall), Image.NEAREST), (left[3 + i], y))
        y += tall + CAP + GAP
    pen.text((PAD, height - FOOT + 4), 'Every pair above is proved to differ inside its box by the script that made the sheet (assets-src/ui-kit/proof_caps.py).', font=small, fill=FAINT)
    out = os.path.join(HERE, 'proof', f'Dusk Knight - kit caps, the Level up tags old beside new at 100 and 400 percent (main {main_sha[:8]}) - {width}x{height}.png')
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    if size >= LIMIT: sys.exit(f'{out}: {size} B, over the proof\'s limit of {LIMIT}')
    print(f'{os.path.relpath(out, ROOT)}: {width} x {height}, {size} B, {len(rows)} rows, every pair differs')


if __name__ == '__main__':
    main()
