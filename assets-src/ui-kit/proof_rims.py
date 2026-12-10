#!/usr/bin/env python3
"""KIT 121: THE RIM OF panel.frame DRAWN ANEW WEIGHED BESIDE THE OTHER RIMS OF THE KIT (the lead's word of Dec 9, 2026,
3:57 PM MT: it "reads greyer and thinner in its gold than the kept one: weigh it beside the other rims of the kit").

    python3 assets-src/ui-kit/proof_rims.py <the record's frame as it shipped> <its register> <out file .jpg>

One sheet: the top left corner of each frame, each at the SAME px a point (so the rims stand as thick beside each
other as the game lays them at one size of a point), first the record's picture of panel.frame as it shipped before
the swap (the file and the register of that rev, given by hand: `git show <sha>:public/assets/ui/kit/...`), then the
one drawn anew, then the other frames of the kit's register that a panel or a plate is laid with. Under each: its
name, its `slice_pt`, and where the register holds them the measured thickness of its band in points (`band_pt`:
left, top, right, bottom). The script measures nothing itself; it reads the register. The px of this sheet are its
own, no number of the game. Reads no clock and no random number. Needs Pillow.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[2]
PACK = ROOT / 'public/assets/ui'
SWAPPED = 'panel.frame'
BESIDE = ['panel.gold', 'panel.parchment.frame', 'tooltip', 'card.frame.evolved', 'plate.row', 'button.iconbox']
PX_A_PT = 12         # a point of the game is this many px of the sheet
SHOWN = 2            # of each corner: this many times its slice, each way
MOST_PT = 40         # and no more than this many points each way
FONT = ImageFont.load_default(size=17)
GAP = 20
LABEL = 60
GROUND = (24, 22, 20)
INK = (236, 226, 200)
QUALITY = 90


def corner(file, row):
    im = Image.open(file).convert('RGBA')
    f = row['frame']
    im = im.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
    s = row['slice']
    scale = row['slice_pt'] * PX_A_PT / s['left']
    most = round(MOST_PT * PX_A_PT / scale)
    w, h = min(im.width, SHOWN * s['left'], most), min(im.height, SHOWN * s['top'], most)
    cut = im.crop((0, 0, w, h)).resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)
    ground = Image.new('RGBA', cut.size, GROUND + (255,))
    ground.alpha_composite(cut)
    return ground.convert('RGB')


def main(argv):
    if len(argv) != 3:
        raise SystemExit(__doc__)
    was_file, was_register, out = argv
    now = json.loads((PACK / 'kit/register.json').read_text(encoding='utf8'))['parts']
    was = json.loads(Path(was_register).read_text(encoding='utf8'))['parts'][SWAPPED]
    cells = [(f'{SWAPPED}, THE RECORD\'S', was, corner(was_file, was)),
             (f'{SWAPPED}, DRAWN ANEW', now[SWAPPED], corner(PACK / now[SWAPPED]['file'], now[SWAPPED]))]
    for name in BESIDE:
        cells.append((name, now[name], corner(PACK / now[name]['file'], now[name])))
    high = max(c[2].height for c in cells)
    said = [(name, f'slice_pt {row["slice_pt"]}' + (f'; band_pt {", ".join(map(str, row["band_pt"]))}' if row.get('band_pt') else '')) for name, row, _ in cells]
    # a cell is as wide as its corner or its words, whichever is wider, so no word runs under its neighbour
    wide = [max(im.width, *(round(FONT.getlength(line)) for line in words)) for (_, _, im), words in zip(cells, said)]
    sheet = Image.new('RGB', (GAP + sum(w + GAP for w in wide), LABEL + high + GAP + LABEL), GROUND)
    draw = ImageDraw.Draw(sheet)
    draw.text((GAP, 16), f'The top left corner of each frame at {PX_A_PT} px a point: panel.frame of the record, the one drawn anew (KIT 121, not approved), other rims of the kit. band_pt: left, top, right, bottom.', fill=INK, font=FONT)
    x = GAP
    for (_, _, im), words, w in zip(cells, said, wide):
        sheet.paste(im, (x, LABEL))
        draw.text((x, LABEL + high + 6), words[0], fill=INK, font=FONT)
        draw.text((x, LABEL + high + 30), words[1], fill=INK, font=FONT)
        x += w + GAP
    sheet.save(out, quality=QUALITY)
    print(f'{len(cells)} corners at {PX_A_PT} px a point: {out} ({sheet.width} x {sheet.height})')


if __name__ == '__main__':
    main(sys.argv[1:])
