#!/usr/bin/env python3
"""Keys of a body BEFORE BESIDE AFTER a change of their pictures, at the game's size and enlarged.

  python3 src/world/bodies/big/dev/keys-before-after-sheet.py <an at-play record> "<the window in words>" <part folder>
      "<the body's name>" <the folder of the keys as they were> "<what that folder is, in words>" "<made from>"
      "<what changed, short, for the file's name>" <record's name> <key> [<key> ...]

WHY: the lead's order of Dec 8, 2026, 5:59 AM MT (O2024, the Powder-Badger's keg): "a sheet of the three keys before
beside after at the games size and enlarged". For the eye; it names no key in any code and measures nothing of the game.

WHAT IT LAYS: two rows, BEFORE above and AFTER below, a cell a key in the order asked; each row once with each pixel
once (the game's size) and once with each pixel three times (nearest). A key that is byte for byte the same before and
after says so under its cell.

HOW: as knee-fall-sheet.py lays a key: its file under keys/ with its outline frame under edge/ laid over it, brought
to the pixels a L of the window by the part's own size (part.json), feet on one line. BEFORE is read from the folder
named (its keys/ and edge/; this script asks git nothing: who runs it writes that folder and says of which sha); AFTER
from the part folder as it lies. The two cells of a key are cut by one box (the two pictures' paint together), so
nothing moves between them but what was changed. The pixels a L are read from the at-play record named first
(`mostPxAL` of its first row). LAID BY THIS SCRIPT, NOT BY THE GAME'S PAINTER: no shadow, no squash, no recoil, no
flash, no fading; the reduction is Pillow's (Lanczos), not the pack's.

Writes `Dusk Knight - <what> - <W>x<H>.jpg` (JPEG, quality 92) and its record into <part folder>/proof/. Reads no
clock and no random number; no number of the game is typed (the margins are this sheet's).
"""
import hashlib, json, os, sys
from PIL import Image, ImageDraw, ImageFont

GROUND = (0x62, 0x6e, 0x24)   # the strips' flat ground (still.mjs)
PAD, LABEL, TIMES, MOST = 24, 15, 3, 3_000_000
record, window, folder, name, was, was_said, made, what_short, rec_name = sys.argv[1], sys.argv[2], sys.argv[3].rstrip('/'), sys.argv[4], sys.argv[5].rstrip('/'), sys.argv[6], sys.argv[7], sys.argv[8], sys.argv[9]
keys = sys.argv[10:]
if not keys:
    sys.exit('keys-before-after-sheet: no key asked')
px_l = json.load(open(record, encoding='utf8'))['rows'][0]['mostPxAL']
part = json.load(open(os.path.join(folder, 'part.json'), encoding='utf8'))
f = px_l * part['size']['L'] / part['size']['px']
foot = part['anchor'][1]
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()


def whole(root, key):
    im = Image.open(os.path.join(root, 'keys', key + '.png')).convert('RGBA')
    im.alpha_composite(Image.open(os.path.join(root, 'edge', key + '.png')).convert('RGBA'))
    return im


figs, same, shas = {}, {}, {}
for k in keys:
    a, b = whole(was, k), whole(folder, k)
    ba, bb = a.getbbox(), b.getbbox()
    box = (min(ba[0], bb[0]), min(ba[1], bb[1]), max(ba[2], bb[2]), max(max(ba[3], bb[3]), foot))
    size = (max(1, round((box[2] - box[0]) * f)), max(1, round((box[3] - box[1]) * f)))
    figs[k] = (a.crop(box).resize(size, Image.LANCZOS), b.crop(box).resize(size, Image.LANCZOS))
    shas[k] = {sub: {'before': sha(os.path.join(was, sub, k + '.png')), 'after': sha(os.path.join(folder, sub, k + '.png'))} for sub in ('keys', 'edge')}
    same[k] = all(v['before'] == v['after'] for v in shas[k].values())

font, title_font = ImageFont.load_default(size=LABEL - 3), ImageFont.load_default(size=LABEL + 2)
ruler = ImageDraw.Draw(Image.new('RGB', (4, 4)))
under = {k: k + (': the same file before and after' if same[k] else ': CHANGED') for k in keys}
cw = max(max(fg[0].width for fg in figs.values()), max(int(ruler.textlength(u, font=font)) for u in under.values()) // TIMES + 4) + PAD
ch = max(fg[0].height for fg in figs.values()) + PAD


def band(which):
    im = Image.new('RGB', (cw * len(keys), ch), GROUND)
    for i, k in enumerate(keys):
        fg = figs[k][which]
        im.paste(fg, (i * cw + (cw - fg.width) // 2, ch - PAD // 2 - fg.height), fg)
    return im


rows = [(f'BEFORE: {was_said}', band(0)), ('AFTER: the part as it lies in this tree', band(1))]
head = [f'{name}: {what_short}. The keys before beside after, laid by script from the keys and their outlines at {px_l:.2f} px a L ({window}); NOT the game\'s painter:',
        f'no shadow, no squash, no recoil, no flash, no fading. Made from {made}. Left: each pixel once, the game\'s size. Right: each pixel {TIMES} times.']
w = cw * len(keys) * (1 + TIMES) + PAD * 3
w = max(w, max(int(ruler.textlength(line, font=title_font)) for line in head) + 2 * PAD)
row_h = LABEL + 4 + ch * TIMES + LABEL + PAD
sheet = Image.new('RGB', (w, PAD + len(head) * (LABEL + 6) + PAD // 2 + row_h * len(rows)), (30, 30, 30))
draw = ImageDraw.Draw(sheet)
y = PAD // 2
for line in head:
    draw.text((PAD, y), line, font=title_font, fill=(255, 222, 150)); y += LABEL + 6
y += PAD // 2
for said, im in rows:
    draw.text((PAD, y), said, font=title_font, fill=(236, 236, 236))
    top = y + LABEL + 4
    sheet.paste(im, (PAD, top + ch * TIMES - ch))
    x2 = PAD * 2 + im.width
    sheet.paste(im.resize((im.width * TIMES, im.height * TIMES), Image.NEAREST), (x2, top))
    for i, k in enumerate(keys):
        draw.text((PAD + i * cw + 2, top + ch * TIMES + 2), k, font=font, fill=(255, 255, 255))
        draw.text((x2 + i * cw * TIMES + 2, top + ch * TIMES + 2), under[k], font=font, fill=(255, 255, 255))
    y += row_h
out = os.path.join(folder, 'proof')
os.makedirs(out, exist_ok=True)
what = f'Work In Progress - {name}, {what_short}, the keys before beside after, laid by script at the size of the {window} and enlarged {TIMES} times, {made}'
file = f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.jpg'
if len(file.encode('utf8')) > 250:
    sys.exit(f'keys-before-after-sheet: the file name is {len(file.encode("utf8"))} bytes')
path = os.path.join(out, file)
sheet.save(path, 'JPEG', quality=92)
data = open(path, 'rb').read()
if len(data) >= MOST:
    os.remove(path); sys.exit(f'keys-before-after-sheet: {len(data)} bytes, over the proof rule')
rec = {'sheet': file, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(), 'madeFrom': made, 'window': window, 'pxAL': px_l, 'pxALReadFrom': os.path.basename(record),
       'laidBy': 'src/world/bodies/big/dev/keys-before-after-sheet.py: by script from keys/ and edge/, not by the game\'s painter', 'before': was_said, 'times': TIMES,
       'keys': keys, 'theSameFileBeforeAndAfter': same, 'sha256OfEachFile': shas}
json.dump(rec, open(os.path.join(out, rec_name), 'w', encoding='utf8', newline='\n'), indent=1, ensure_ascii=False)
print(f'keys-before-after-sheet: {path}  {len(data)} bytes; the same before and after: {same}')
