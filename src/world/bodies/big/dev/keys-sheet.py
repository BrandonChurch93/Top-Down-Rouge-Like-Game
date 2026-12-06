#!/usr/bin/env python3
"""Proof sheet of a built giant: every cut key on its own canvas, clip by clip, beside the approved painting at the
same scale, on a dark ground; the ground line and the anchor's column are drawn over each cell, so a key that jumps
is seen. Writes proof/Dusk Knight - Work In Progress - <name> every cut key beside the approved painting ... .jpg

  python3 src/world/bodies/big/dev/keys-sheet.py assets-src/body-la1-giant-gargoyle-hound [share of the size, 0.5]
                                                 [words for the file's name, as "keys of the branch on main aad6367d"]

A sheet that shows a body of the game names the main it was made from (the lead's word of Dec 4, 2026, 10:32 PM MT):
the third word is laid into the file's name before its size.

Nothing is repainted: the keys are pasted as they are cut, scaled by one factor for the sheet (named in the file)."""
import json, os, sys

from PIL import Image, ImageDraw

GROUND = (58, 60, 68)

REF = 'the approved painting'   # what the first cell of every row is: said in the cell and in the file's name


def main():
    folder = sys.argv[1]
    share = float(sys.argv[2]) if len(sys.argv) > 2 else 0.5
    made = ', ' + sys.argv[3] if len(sys.argv) > 3 else ''
    plan = json.load(open(os.path.join(folder, 'prepared.json'), encoding='utf8'))
    part = json.load(open(os.path.join(folder, 'part.json'), encoding='utf8'))
    index = json.load(open(os.path.join(folder, 'keys', 'index.json'), encoding='utf8'))
    cv = index['canvas']
    sets = part['looks'][0]['sets']
    # the cell: the box that holds the paint of every key, on the canvas
    x0 = min(k['box'][0] for k in index['keys'].values()); y0 = min(k['box'][1] for k in index['keys'].values())
    x1 = max(k['box'][0] + k['box'][2] for k in index['keys'].values()); y1 = max(k['box'][1] + k['box'][3] for k in index['keys'].values())
    x0, y0, x1, y1 = max(0, x0 - 8), max(0, y0 - 8), min(cv['width'], x1 + 8), min(cv['height'], y1 + 24)
    cw, ch = round((x1 - x0) * share), round((y1 - y0) * share)
    cols = max(len(k) for k in sets.values()) + 1
    sheet = Image.new('RGB', (cols * cw, len(sets) * ch), GROUND)
    draw = ImageDraw.Draw(sheet)
    global REF
    REF = 'the approved painting' if plan['drawn'] else 'the kept look, a working picture,'
    if plan['drawn']:
        ref = Image.open(os.path.join(folder, plan['parent']['cut']['file'])).convert('RGBA')
    else:
        # the kept look, cut by its alpha off the tool's canvas and brought to the size the keys were scaled to
        box, r = plan['look']['box'], json.load(open(os.path.join(folder, 'keys', 'index.json'), encoding='utf8'))['reference']
        ref = Image.open(os.path.join(folder, plan['look']['of'])).convert('RGBA').crop(tuple(box))
        f = r['px'] / (ref.width if r['measure'] == 'width' else ref.height)
        ref = ref.resize((max(1, round(ref.width * f)), max(1, round(ref.height * f))), Image.LANCZOS)
    for r, (clip, keys) in enumerate(sets.items()):
        cells = [None] + keys
        for c, key in enumerate(cells):
            ox, oy = c * cw, r * ch
            if key is None:
                im = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
                im.paste(ref, (cv['footX'] - ref.width // 2, cv['footY'] - ref.height))
            else:
                im = Image.open(os.path.join(folder, 'keys', key + '.png')).convert('RGBA')
            cell = im.crop((x0, y0, x1, y1)).resize((cw, ch), Image.LANCZOS)
            gy, gx = oy + round((cv['footY'] - y0) * share), ox + round((cv['footX'] - x0) * share)
            draw.line([(ox, gy), (ox + cw - 1, gy)], fill=(96, 100, 112))
            draw.line([(gx, gy - 6), (gx, gy + 6)], fill=(150, 156, 170))
            sheet.paste(cell, (ox, oy), cell)
            draw.text((ox + 6, oy + 4), REF if key is None else key, fill=(210, 214, 224))
    os.makedirs(os.path.join(folder, 'proof'), exist_ok=True)
    for old in os.listdir(os.path.join(folder, 'proof')):
        if ' every cut key beside the ' in old:
            os.remove(os.path.join(folder, 'proof', old))
    name = (f"Dusk Knight - Work In Progress - {plan['name']} every cut key beside {REF} at {round(share * 100)} percent "
            f"of the painting's size{made} - {sheet.width}x{sheet.height}.jpg")
    sheet.save(os.path.join(folder, 'proof', name), quality=92)
    print(name, os.path.getsize(os.path.join(folder, 'proof', name)))


if __name__ == '__main__':
    main()
