#!/usr/bin/env python3
"""A big body killed in its opening, KEY BY KEY, TWO WAYS: the fall from its first key, and the fall begun on a later key.

  python3 src/world/bodies/big/dev/knee-fall-sheet.py <an at-play record> <the window in words> <part folder> "<the body's name>" <key> <made from>

WHY: the lead's ruling of Dec 8, 2026, 3:41 AM MT: "the first key of the fall BODY BY BODY through ONE door in big.ts
(the clips of a body may name the key its fall begins on out of an opening; absent: death-1, as today) ... each named
only after its own sheet and my look". A body that is low in its opening and stands in its first death key stands up
to die. Which key of a fall is low no data says: this sheet is for the eye. It names no key in any code.

WHAT IT LAYS: two rows, each a cell for the opening's last key as it lives, a cell for the hitstop (the same key: the
dead item keeps the scene's bit `open`), and a cell for each share of the fall. ABOVE, no key named: the fall's keys
from the first. BELOW, the key <key> named: it stands through the shares of the keys before it and its own, as the
ruled door lays it. Each row once with each pixel once and once with each pixel twice (nearest).

HOW: each key is its file under keys/ with its outline frame under edge/ laid over it (the two the painter lays for a
body, in that order), brought to the pixels a L of the window by the part's own size (part.json: `size.px` is
`size.L`), feet on one line. The pixels a L are read from the at-play record named first (`mostPxAL` of its first row:
what the game drew a L in that window on that ride). LAID BY THIS SCRIPT, NOT BY THE GAME'S PAINTER: no shadow, no
squash, no recoil of the blow, no flash, no fading of the last key; the reduction is Pillow's (Lanczos), not the
pack's. The heights are measured here: the paint's height of each key as a share of the opening's last key.

Writes `Dusk Knight - <what> - <W>x<H>.jpg` (JPEG, quality 92) and its record into <part folder>/proof/. Reads no
clock and no random number; no number of the game is typed (the margins are this sheet's).
"""
import hashlib, json, os, sys
from PIL import Image, ImageDraw, ImageFont

GROUND = (0x62, 0x6e, 0x24)   # the strips' flat ground (still.mjs)
PAD, LABEL, TIMES, MOST = 24, 15, 2, 3_000_000
record, window, folder, name, named, made = sys.argv[1], sys.argv[2], sys.argv[3].rstrip('/'), sys.argv[4], int(sys.argv[5]), sys.argv[6]
px_l = json.load(open(record, encoding='utf8'))['rows'][0]['mostPxAL']
part = json.load(open(os.path.join(folder, 'part.json'), encoding='utf8'))
have = {k[:-4] for k in os.listdir(os.path.join(folder, 'keys')) if k.endswith('.png')}
opens = sorted(k for k in have if k.startswith('open-'))
deaths = sorted((k for k in have if k.startswith('death-')), key=lambda k: int(k.split('-')[1]))
if not opens or len(deaths) < 2 or not 2 <= named <= len(deaths):
    sys.exit(f'knee-fall-sheet: {folder}: {len(opens)} keys of the opening, {len(deaths)} of the death, key {named} asked')
f = px_l * part['size']['L'] / part['size']['px']
foot = part['anchor'][1]

def fig(key):
    im = Image.open(os.path.join(folder, 'keys', key + '.png')).convert('RGBA')
    im.alpha_composite(Image.open(os.path.join(folder, 'edge', key + '.png')).convert('RGBA'))
    box = im.getbbox()
    cut = im.crop((box[0], box[1], box[2], foot))
    return cut.resize((max(1, round(cut.width * f)), max(1, round(cut.height * f))), Image.LANCZOS), foot - box[1]

last_open = opens[-1]
figs = {k: fig(k) for k in [last_open] + deaths}
tall = {k: figs[k][1] for k in figs}
share = {k: round(tall[k] / tall[last_open], 2) for k in figs}
slots = lambda first: [last_open, last_open] + [deaths[max(i, first - 1)] for i in range(len(deaths))]
rows = [('NO KEY NAMED: the fall from its first key', slots(1)), (f'THE KEY death-{named} NAMED: it stands through the shares before it and its own', slots(named))]
heads = ['alive, in its opening', 'the hitstop'] + [f'the fall, share {i + 1} of {len(deaths)}' for i in range(len(deaths))]
font, title_font = ImageFont.load_default(size=LABEL - 3), ImageFont.load_default(size=LABEL + 2)
ruler = ImageDraw.Draw(Image.new('RGB', (4, 4)))
cw = max(max(fg.width for fg, _ in figs.values()), max(int(ruler.textlength(h, font=font)) for h in heads) + 4) + PAD
ch = max(fg.height for fg, _ in figs.values()) + PAD

def band(keys):
    im = Image.new('RGB', (cw * len(keys), ch), GROUND)
    for i, k in enumerate(keys):
        fg = figs[k][0]
        im.paste(fg, (i * cw + (cw - fg.width) // 2, ch - PAD // 2 - fg.height), fg)
    return im

bands = [(said, keys, band(keys)) for said, keys in rows]
head = [f'{name}, killed in its opening: the fall key by key, two ways. Laid by script from the keys and their outlines at {px_l:.2f} px a L ({window}); NOT the game\'s painter:',
        f'no shadow, no squash, no recoil, no flash, no fading. Made from {made}. The paint\'s height of each key as a share of {last_open}: ' + ', '.join(f'{k} {share[k]:g}' for k in deaths) + '.']
w = cw * len(heads) * (1 + TIMES) + PAD * 3
w = max(w, max(int(ruler.textlength(line, font=title_font)) for line in head) + 2 * PAD)
row_h = LABEL + 4 + ch * TIMES + 2 * LABEL + PAD
sheet = Image.new('RGB', (w, PAD + len(head) * (LABEL + 6) + PAD // 2 + row_h * len(bands)), (30, 30, 30))
draw = ImageDraw.Draw(sheet)
y = PAD // 2
for line in head:
    draw.text((PAD, y), line, font=title_font, fill=(255, 222, 150)); y += LABEL + 6
y += PAD // 2
for said, keys, im in bands:
    draw.text((PAD, y), said + '  [left: each pixel once; right: each pixel twice]', font=title_font, fill=(236, 236, 236))
    top = y + LABEL + 4
    sheet.paste(im, (PAD, top + ch * TIMES - ch))
    x2 = PAD * 2 + im.width
    sheet.paste(im.resize((im.width * TIMES, im.height * TIMES), Image.NEAREST), (x2, top))
    for i, k in enumerate(keys):
        for x, wide in ((PAD + i * cw, cw), (x2 + i * cw * TIMES, cw * TIMES)):
            draw.text((x + 2, top + ch * TIMES + 2), heads[i], font=font, fill=(200, 200, 200))
            draw.text((x + 2, top + ch * TIMES + 2 + LABEL), k + (f' ({share[k]:g})' if i >= 2 else ''), font=font, fill=(255, 255, 255))
    y += row_h
out = os.path.join(folder, 'proof')
os.makedirs(out, exist_ok=True)
what = f'Work In Progress - {name} killed in its opening, the fall key by key from death-1 and from death-{named}, laid by script at the size of the {window}, {made}'
file = f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.jpg'
if len(file.encode('utf8')) > 250:
    sys.exit(f'knee-fall-sheet: the file name is {len(file.encode("utf8"))} bytes')
path = os.path.join(out, file)
sheet.save(path, 'JPEG', quality=92)
data = open(path, 'rb').read()
if len(data) >= MOST:
    os.remove(path); sys.exit(f'knee-fall-sheet: {len(data)} bytes, over the proof rule')
rec = {'sheet': file, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(), 'madeFrom': made, 'window': window, 'pxAL': px_l, 'pxALReadFrom': os.path.basename(record),
       'laidBy': 'src/world/bodies/big/dev/knee-fall-sheet.py: by script from keys/ and edge/, not by the game\'s painter', 'opening': last_open, 'named': f'death-{named}',
       'paintHeightPx': tall, 'shareOfTheOpening': share, 'rows': [{'row': said, 'cells': keys} for said, keys, _ in bands],
       'keysSha256': {k: hashlib.sha256(open(os.path.join(folder, 'keys', k + '.png'), 'rb').read()).hexdigest() for k in figs}}
json.dump(rec, open(os.path.join(out, 'KNEE-FALL.json'), 'w', encoding='utf8', newline='\n'), indent=1, ensure_ascii=False)
print(f'knee-fall-sheet: {path}  {len(data)} bytes; shares {share}')
