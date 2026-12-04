#!/usr/bin/env python3
"""The Giant Battering Rammer's ONE RAM: every cut key at 300 percent of the game's size beside the approved painting
(the manager's BUILD-55, the lead's mail of Dec 4, 2026, 9:56 AM MT: "one ram in every key, the approved painting's ...
with one sheet of every key that shows the ram at 300 percent beside the approved painting").

Run: python3 assets-src/body-la1-giant-battering-rammer/ram-proof.py <FACTS of a still of the game>

The FACTS file is what `node src/world/bodies/big/dev/still.mjs --fight 0 ...` writes under out/ beside its stills;
this script reads of it only the px a L at which the wide window drew that still. Every key shows the ram (on its
back, in its hands or on the ground), so every key of part.json stands here, clip by clip, each with its outline
pair laid over it as the game lays it, brought to that px a L by the part's own size (part.json: `size.px` is
`size.L`) and enlarged 3 times to the nearest pixel, feet on one line. First cell: the approved painting (the cut
off EN3 under passed-in/) by the same two steps. LAID BY SCRIPT on a flat ground of the script's own: no shadow, not
the game's painter; the reduction is Pillow's (Lanczos), not the pack's. It stops if two cells are one picture.
No number of the game is typed. Reads no clock and no random number.
"""
import hashlib, json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S  # noqa: E402

GROUND = (58, 60, 68)
ZOOM, PAD, LABEL = 3, 14, 20
PER_ROW = 2      # clips laid on one row of the sheet


def at_size(im, f):
    small = im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.LANCZOS)
    return small.resize((small.width * ZOOM, small.height * ZOOM), Image.NEAREST), small.size


def main():
    facts = json.load(open(sys.argv[1]))
    st = next(s for s in facts['stills'] if s.get('window') == 'wide' and s.get('painter') == 'item')
    part = json.load(open(os.path.join(HERE, 'part.json'), encoding='utf8'))
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json'), encoding='utf8'))
    f = st['pxPerL'] * part['size']['L'] / part['size']['px']
    foot = part['anchor'][1]
    ref = Image.open(os.path.join(HERE, index['reference']['file'])).convert('RGBA')
    ref = ref.crop(ref.getbbox())
    cells, seen = [], set()
    approved, approved_px = at_size(ref, f * index['reference']['px'] / ref.height)
    seen.add(hashlib.sha256(approved.tobytes()).hexdigest())
    sheets = {}
    for clip, names in part['looks'][0]['sets'].items():
        row = []
        for name in names:
            im = Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA')
            im.alpha_composite(Image.open(os.path.join(HERE, 'edge', name + '.png')).convert('RGBA'))
            box = im.getbbox()
            fig, _ = at_size(im.crop((box[0], box[1], box[2], max(box[3], foot))), f)
            sha = hashlib.sha256(fig.tobytes()).hexdigest()
            if sha in seen:
                sys.exit(f'STOPPED, no sheet written: {name} is the same picture as a cell before it')
            seen.add(sha)
            row.append((name, fig))
            sheets[index['keys'][name]['sheet']] = sheets.get(index['keys'][name]['sheet'], 0) + 1
        cells.append((clip, row))
    font = ImageFont.load_default(size=LABEL - 4)
    tall = max(max(fig.height for _, fig in row) for _, row in cells)
    tall = max(tall, approved.height) + LABEL + 2 * PAD
    blocks = []
    for clip, row in cells:
        w = sum(fig.width for _, fig in row) + PAD * (len(row) + 1)
        b = Image.new('RGB', (w, tall), GROUND)
        d, x = ImageDraw.Draw(b), PAD
        for name, fig in row:
            b.paste(fig, (x, tall - PAD - fig.height), fig)
            d.text((x, 4), name, font=font, fill=(236, 236, 236))
            x += fig.width + PAD
        blocks.append(b)
    first = Image.new('RGB', (approved.width + 2 * PAD, tall), GROUND)
    first.paste(approved, (PAD, tall - PAD - approved.height), approved)
    ImageDraw.Draw(first).text((PAD, 4), 'the approved painting (EN3)', font=font, fill=(255, 222, 150))
    blocks.insert(0, first)
    # rows of the sheet: the approved painting and the first clip, then PER_ROW clips a row, packed in the plan's order
    rows, line = [], [blocks[0]]
    for b in blocks[1:]:
        if len(line) > PER_ROW or (len(line) == PER_ROW and line[0] is not blocks[0]):
            rows.append(line); line = []
        line.append(b)
    rows.append(line)
    width = max(sum(b.width for b in r) for r in rows)
    sheet = Image.new('RGB', (width, tall * len(rows)), GROUND)
    for j, r in enumerate(rows):
        x = 0
        for b in r:
            sheet.paste(b, (x, j * tall)); x += b.width
    keys = sum(len(r) for _, r in cells)
    out = S.legend(sheet, f"Giant Battering Rammer: THE ONE RAM. Its {keys} cut keys at 300 percent of the game's size beside the approved painting. WORKING PICTURES, not approved.", [
        f"EVERY KEY shows the ram, on its back, in its hands or on the ground: {', '.join(f'{c} {len(r)}' for c, r in cells)}. FIRST CELL: the approved painting of EN3 (the cut off the approved sheet, NOT a take), by the same two steps as every key.",
        f"SIZE: each key with its dark and ivory outline pair laid over it, brought to the wide window's {st['pxPerL']:.2f} px a L (the committed replay {st['replay']}, the window pulled back for the giant's fight) by the part's own size, where the approved painting stands {approved_px[1]} px tall, then enlarged 3 times to the nearest pixel. Feet on one line.",
        "THE MEND (the manager's one fault of Dec 4, 2026: \"one ram in every key, the approved painting's\"): the eight sheets that show the ram off its back were taken again with a close view of the painting's ram passed in; the ram is a bundle of squared beams bound by riveted iron bands, its ends ragged, with no head and no studs. For a fresh eye: the bands seen are two in some keys and three in others, and the bundle is thicker in the breaker's tell than under the arm.",
        f"NOT BUILT: cut and outlined by script and laid on a flat ground of the script's own; no shadow; in no pack: NOT in the game. MEASURED before this sheet was written: {keys} keys of {keys} named by part.json, {keys + 1} different pictures with the painting; cut from {len(sheets)} sheets.",
        "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.",
    ])
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    stem = "Dusk Knight - Work In Progress - Giant Battering Rammer the one ram, every cut key at 300 percent of the game size beside the approved painting"
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith(stem):
            os.remove(os.path.join(HERE, 'proof', old))
    path = os.path.join(HERE, 'proof', f'{stem} - {out.width}x{out.height}.jpg')
    size = S.write(out, path)
    print(os.path.basename(path), size, 'bytes')
    print(f'MEASURED: {keys} keys, the approved painting {approved_px[0]}x{approved_px[1]} px at the game\'s size; {len(sheets)} sheets: ' + ', '.join(f'{k} {v}' for k, v in sorted(sheets.items())))


if __name__ == '__main__':
    main()
