#!/usr/bin/env python3
"""THE SHEET of scene_spark_check.py: the guard's spark on a giant as THE SCENE'S OWN ITEM draws it on the merged tree,
beside the item without form and radius and beside the dev page's own stamp. Run scene_spark_check.py first (it proves
the stills and writes proof/scene-spark-measured.json; this script reads those numbers and draws nothing it did not
measure).  python3 assets-src/fx-rings/scene_spark_sheet.py --main <sha> wide:<dir> phoneUpright:<dir>
"""
import json, os, sys
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
from big_forms_proof import font, wrapped, LINE
from sheet_file import write_sheet
BG, INK, DIM, PAD, Z, CW, CH = (22, 22, 26), (236, 232, 222), (170, 166, 158), 24, 3, 200, 180
COLS = [('spark-before', 'the item with no form and no radius (main 5c604899)'), ('spark-scene', "THE SCENE'S OWN ITEM, untouched (this tree)"), ('spark-after', "the dev page's own stamp of form and radius")]


def main():
    args = sys.argv[1:]
    main_sha = args[args.index('--main') + 1]
    measured = json.load(open(os.path.join(HERE, 'proof', 'scene-spark-measured.json')))
    assert measured['main'] == main_sha
    rows = []
    for arg in [a for a in args if ':' in a]:
        window, name = arg.split(':')
        folder = os.path.join(ROOT, 'out', 'work', name)
        facts = json.load(open(os.path.join(folder, f'slowed-{window}.json')))
        for m in [m for m in measured['stills'] if m['window'] == window]:
            by = {f['what']: f for f in facts if f['tick'] == m['tick']}
            b = by['spark-scene']['body']
            cx, cy = int(round(b['px'])), int(round(b['py'])) - 30
            cells = [Image.open(os.path.join(folder, by[w]['file'])).convert('RGB').crop((cx - CW // 2, cy - CH // 2, cx + CW // 2, cy + CH // 2)).resize((CW * Z, CH * Z), Image.NEAREST) for w, _ in COLS]
            rows.append((m, cells))
    big, small = font(22), font(15)
    W = PAD * 2 + 3 * CW * Z + 2 * 12
    head = 150
    H = head + len(rows) * (CH * Z + 64) + PAD
    sheet = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(sheet)
    d.text((PAD, 16), f"The guard's spark on a giant: the scene's own item after the merge of main {main_sha}, 300 percent", font=big, fill=INK)
    wrapped(d, (PAD, 50), "MEASURED on the drawn stills (scene_spark_check.py): the middle still is equal to the right one pixel for pixel (0 px unlike on all four; 0 wanted) and unlike the left one and the bare still by the counts written under each row; the scene's item said form giant and size2 0.6, the body's own form and radius. A stand-in guarded hit laid into a copy of the state on a dev page; level 1.1, the Giant Boar Raider. " + LINE, small, DIM, W - PAD * 2)
    y = head
    for m, cells in rows:
        for i, (c, (_, label)) in enumerate(zip(cells, COLS)):
            x = PAD + i * (CW * Z + 12)
            sheet.paste(c, (x, y)); d.text((x, y + CH * Z + 4), label, font=small, fill=INK)
        d.text((PAD, y + CH * Z + 24), f"{m['window']} tick {m['tick']}: the scene said form {m['sceneSaid']['form']}, size2 {m['sceneSaid']['size2']}; scene to stamp {m['sceneUnlikeAfterPx']} px unlike; scene to no-form {m['sceneUnlikeBeforePx']} px; scene to bare {m['sceneUnlikeBarePx']} px", font=small, fill=DIM)
        y += CH * Z + 64
    print(write_sheet(sheet, os.path.join(HERE, 'proof'), f"Dusk Knight - the guards spark on a giant drawn from the scenes own item after the merge beside the item without form and the dev pages stamp, wide and upright phone at 300 percent - main {main_sha}"))


if __name__ == '__main__':
    main()
