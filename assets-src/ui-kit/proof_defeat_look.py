"""KIT 88: THE LOOK OF DEFEAT, DRAWN BY THE GAME, BEFORE AND AFTER (the lead's ruling KIT 84 of Dec 6, 2026,
2:58 PM, 3:14 PM and 3:25 PM MT: "black of 0.60 over the field for DEFEAT ALONE, all four windows, a working
value; Victory keeps 0.50"; "the upright phone takes the knight cut free ... so the four windows wear one look";
"the box of the knight on the upright phone moved down until its foot stands on the frame of the panel"; "a sheet
of the four windows by the game, in a ring and in the open field, before I show it").

THE STILLS are the game's own pictures of a ride that ended in Defeat, in the four windows, on two grounds:
  ring    LA1.5, rider none, the config's seed: the knight falls inside the boss's ring (paving)
  field   LA1.1, rider none, seed 1: he falls in the open field (grass)
Both rides are ridden anew on this tree's data set by `node tools/judged.mjs --ride` (the stored replays are of
an older data set and are refused), kept under out/work (git ignores it), and drawn at their last step by
`npm run view -- --replay <ride> --tick <its last step> --window all`. One ride, recorded in the computer's
window, is drawn in the four windows: the rules play it step for step the same, the drawing is each window's.
  before  the build of this tree with src/ui/binders/results.ts and public/assets/ui as they were at the commit
          before KIT 88, the rest as it stands
  after   the build of this tree as it stands
-> out/work/look/<before|after>/<ring|field>/<the ride>-s<its last step>-<window>.png

IT PROVES BEFORE IT WRITES: in every one of the eight rows the still before and the still after differ (the count
and the box are written over the row); a sheet of two states is not written when they do not. On the upright
phone it reads the box about the knight of BOTH states out of the px that differ by more than the black alone can
move a px (`knight_box`), so the close look shows the place and not a guess.

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_defeat_look.py "<main, short sha>" "<the head, in words>"

Reads no clock and no random number. Needs Pillow and numpy.
"""
import json
import math
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_defeat_free import PROOF, ROOT, STATUS, WINDOWS, differ, font, wrapped  # noqa: E402

WORK = ROOT / 'out/work/look'
FLOORS = [('ring', 'IN A RING: LA1.5, the knight fallen inside the boss\'s ring (paving)'),
          ('field', 'IN THE OPEN FIELD: LA1.1, the knight fallen on the grass')]
LONG = 880                  # px of a whole window's longer side on the sheet (MINE, the sheet's alone)
CLOSE = 'phoneUpright'      # the window whose piece and place move
ROOM = 36                   # px of the still shown about the knight in the close look (MINE, the sheet's alone)


def still(which, floor, window):
    found = sorted((WORK / which / floor).glob(f'*-{window}.png'))
    if len(found) != 1: raise SystemExit(f'out/work/look/{which}/{floor}: {len(found)} stills of {window}, one is asked')
    return Image.open(found[0]).convert('RGB')


def small(im):
    k = LONG / max(im.size)
    return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS), k


def strength(style):
    """The strength of a black of the styles (src/data/ui/styles.json), read from its colour's last number."""
    styles = json.loads((ROOT / 'src/data/ui/styles.json').read_text())
    return float(re.findall(r'[0-9.]+', styles[style]['color'])[-1])


def knight_box(before, after):
    """The box about the knight on the upright phone in both states: the px that differ by MORE than the black
    alone can move a px. The black moves a px by no more than the whole of a level's range times the difference of
    the two strengths (the styles' dim_layer and dim_layer_victory), and one level for the rounding; a knight who
    moved, or whose ground was cut away, moves it by more."""
    d = np.abs(np.asarray(before).astype(np.int16) - np.asarray(after).astype(np.int16)).max(axis=2)
    alone = math.ceil(np.iinfo(np.uint8).max * (strength('dim_layer') - strength('dim_layer_victory'))) + 1
    ys, xs = np.nonzero(d > alone)
    if not len(ys): raise SystemExit('the upright phone: no px differs by more than the black alone: the knight did not move')
    return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1), alone


def main(argv):
    if len(argv) != 2: raise SystemExit(__doc__)
    main_sha, head = argv
    rows, said = [], []
    for floor, floor_words in FLOORS:
        for window, called, _ in WINDOWS:
            before, after = still('before', floor, window), still('after', floor, window)
            n, box, most = differ(before, after)
            if not n: raise SystemExit(f'{floor} {window}: the still before and the still after do not differ: no sheet')
            words = f'{n:,} px of {before.width * before.height:,} differ, in x {box[0]} to {box[2]}, y {box[1]} to {box[3]} (the most {most} levels)'
            said.append(f'{floor} {window}: {words}')
            (b, k), (a, _) = small(before), small(after)
            pics = [(f'BEFORE: the black of Victory (0.50){", the matte on its own ground, y as the file has it" if window == CLOSE else ""}', b),
                    (f'AFTER: the black of the prompts (0.60){", cut free, his foot on the panel" if window == CLOSE else ""}', a)]
            rows.append((f'{floor_words}. {called.upper()}, the whole window {before.width} x {before.height} shown at {k * 100:.0f} percent. {words}.', pics))
            if window == CLOSE:
                kb, alone = knight_box(before, after)
                w, h = before.size
                crop = (max(0, kb[0] - ROOM), max(0, kb[1] - ROOM), min(w, kb[2] + ROOM), min(h, kb[3] + ROOM))
                said.append(f'{floor} {window}, the knight: the px that differ by more than the black alone ({alone} levels) lie in x {kb[0]} to {kb[2]}, y {kb[1]} to {kb[3]}')
                rows.append((f'{floor_words}. {called.upper()}, THE KNIGHT AND THE HEAD OF THE PANEL, px for px (100 percent): x {crop[0]} to {crop[2]}, y {crop[1]} to {crop[3]} of the still.',
                             [('BEFORE', before.crop(crop)), ('AFTER', after.crop(crop))]))
    head_lines = [
        'RULED Dec 6, 2026, 2:58 PM, 3:14 PM and 3:25 PM MT (KIT 84): "black of 0.60 over the field for DEFEAT ALONE, all four windows, a working value; Victory keeps 0.50"; "Defeat takes dim_layer of the styles (black 60 percent), no new key"; "the upright phone takes the knight cut free ... so the four windows wear one look"; "the box of the knight on the upright phone moved down until its foot stands on the frame of the panel; no number typed".',
        'WHAT MOVED: (1) THE BLACK over the field of Defeat, in the four windows: the styles\' dim_layer, the one the prompts lie on, where it wore Victory\'s. (2) THE PIECE of the upright phone, art.defeat.knight: cut free of its own ground with his own shadow, as KIT 78 cut the other three windows\' piece. (3) THE PLACE on the upright phone: the knight\'s box moved down until its foot stands on the panel\'s frame. The computer, the iPad and the sideways phone change by the black alone. Victory is not touched.']
    foot_lines = [
        f'The stills are the game\'s own pictures of two rides that ended in Defeat, ridden anew on this tree\'s data set (node tools/judged.mjs --ride LA1.5 --rider none, the config\'s seed; --ride LA1.1 --rider none --seed 1; both in the computer\'s window) and drawn at their last step in the four windows by npm run view. BEFORE: the build of this tree with src/ui/binders/results.ts and public/assets/ui as they were before KIT 88. AFTER: the build of {head}. Both hold main {main_sha}. A whole window is shown smaller than it is (the percent stands over each row); the close look of the upright phone is px for px.',
        f'MEASURED by this script before the sheet was written: the still before and the still after differ in every one of the {sum(1 for _ in FLOORS) * len(WINDOWS)} whole windows (the counts stand over each row), and on the upright phone the knight\'s px differ by more than the black alone can move a px.',
        'NOT APPROVED: a working look, the lead\'s to rule and Brandon\'s to change. The values are working values.',
        STATUS]
    pad, gap, f_title, f_text = 28, 16, font(34), font(19)
    width = max(sum(im.width for _, im in pics) + gap * (len(pics) - 1) for _, pics in rows) + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    title = 'Dusk Knight: the look of Defeat in the four windows, in a ring and in the open field, drawn by the game: the black of the prompts over the field, and on the upright phone the knight cut free with his foot on the panel. NOT APPROVED: a working picture.'
    blocks = [('title', wrapped(probe, title, f_title, width - 2 * pad))] + [('text', wrapped(probe, l, f_text, width - 2 * pad)) for l in head_lines]
    height = pad + sum(len(l) * (44 if k == 'title' else 26) + 8 for k, l in blocks)
    for words, pics in rows:
        height += len(wrapped(probe, words, f_text, width - 2 * pad)) * 26 + 6 + 26 + max(im.height for _, im in pics) + gap
    height += sum(len(wrapped(probe, l, f_text, width - 2 * pad)) * 26 + 6 for l in foot_lines) + pad
    out = Image.new('RGB', (width, height), (20, 18, 22))
    d = ImageDraw.Draw(out)
    y = pad
    for kind, lines in blocks:
        for line in lines:
            d.text((pad, y), line, font=f_title if kind == 'title' else f_text, fill=(244, 236, 220) if kind == 'title' else (200, 194, 184))
            y += 44 if kind == 'title' else 26
        y += 8
    for words, pics in rows:
        for line in wrapped(probe, words, f_text, width - 2 * pad):
            d.text((pad, y), line, font=f_text, fill=(244, 236, 220)); y += 26
        y += 6
        x = pad
        for t, im in pics:
            d.text((x, y), t, font=f_text, fill=(226, 180, 90))
            out.paste(im, (x, y + 26))
            x += max(im.width, (width - 2 * pad - gap) // 2 if len(pics) == 2 and im.width < (width - 2 * pad - gap) // 2 else im.width) + gap
        y += 26 + max(im.height for _, im in pics) + gap
    for l in foot_lines:
        for line in wrapped(probe, l, f_text, width - 2 * pad):
            d.text((pad, y), line, font=f_text, fill=(200, 194, 184)); y += 26
        y += 6
    PROOF.mkdir(exist_ok=True)
    name = f'Dusk Knight - the look of Defeat in the four windows by the game, in a ring and in the open field, before and after, not approved, main {main_sha} - {width}x{height}.webp'
    for q in (90, 86, 82, 78, 72, 66):
        out.save(PROOF / name, 'WEBP', quality=q, method=6)
        if (PROOF / name).stat().st_size < 2_900_000: break
    for line in said: print(line)
    print(f'WROTE {(PROOF / name).relative_to(ROOT)} {(PROOF / name).stat().st_size} B (WebP at quality {q})')


if __name__ == '__main__':
    main(sys.argv[1:])
