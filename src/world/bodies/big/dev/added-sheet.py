#!/usr/bin/env python3
"""A GIANT'S ADDED ATTACK AT PLAY, the game's own stills tick by tick: the field round the body and the body close.

Run: python3 src/world/bodies/big/dev/added-sheet.py <dir> <part> <the body's name> <the attack's name> <main's sha>
        <the ride, in words> <further lines, split by |> [times=3] [row=6]

<dir> is what src/world/bodies/big/dev/still.mjs left of ONE attack of ONE body with `--after <ticks>` (--replay
<ride> --fight N --moment tell:<attack>:0 --nth <n> --after ...): fight<N>-wide-after<tick>-rules.png and -item.png
(the game playing the ride again at the wide window, a still a tick asked, the painter told by the rules and by the
scene's item) and FACTS-fight<N>.json (of each still its step, the rules' tick, the fight's word, the key the body's
code named, the view and the body's place).

The sheet: a COLUMN A TICK, in the order of the ticks, ROW cells to a band. In a column, ABOVE the field round the
body at 100 percent (a cell as wide as the close cell below it, the game's pixels: the marks on the ground and the
knight are seen), BELOW the body's own box with each pixel TIMES times (nearest). The box is the body's farthest
side and highest top of src/world/bodies/big/tops.json at the still's pixels a L and this sheet's margin, round the
body's feet as the rules' view and place say where they are. A cell that would leave the window is moved inside it.
Nothing is laid over a cell; the words stand under it: the ticks after the tell's first, the fight's word, the key.

SAID on the sheet and in its record: how many of the stills drawn with the painter told by the scene's item are
byte for byte the still told by the rules; and how many neighbours of the close row are one picture.

The sheet and its record go to assets-src/<part>/proof/. Reads no clock and no random number; no number of the game
is typed (the margins and the cells' counts are this sheet's).
"""
import glob, hashlib, json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
SRC = os.path.join(ROOT, 'assets-src')
sys.path.insert(0, os.path.join(SRC, 'body-common'))
import sheet as S    # noqa: E402

TIMES = {2: 'twice', 3: 'three times', 4: 'four times'}
SIDE, ABOVE, BELOW = 0.3, 0.2, 0.4     # L: this sheet's margins round the body's box (beside, over its top, under its feet)
FIELD_UP = 0.6                         # the share of the field cell's height that lies above the body's feet
LABEL, BACK, LINE = 40, (14, 14, 14), (60, 60, 60)


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def sheet(root, part, body, attack, main, ride, more, zoom, per):
    facts = glob.glob(os.path.join(root, 'FACTS-fight*.json'))
    if len(facts) != 1:
        sys.exit('added-sheet: the folder holds not one FACTS-fight<N>.json')
    f = json.load(open(facts[0]))
    rows = sorted((s for s in f['stills'] if s.get('painter') == 'rules' and 'after' in s), key=lambda s: s['after'])
    items = {s['after']: s for s in f['stills'] if s.get('painter') == 'item' and 'after' in s}
    if not rows:
        sys.exit('added-sheet: the facts hold no still of --after')
    tops = json.load(open(os.path.join(ROOT, 'src/world/bodies/big/tops.json')))['parts'][part]
    if any(s['body']['id'] != tops['look'] for s in rows):
        sys.exit('added-sheet: a still is of another body than the part')
    px = rows[0]['pxPerL']
    if any(abs(s['pxPerL'] - px) > 1e-9 for s in rows):
        sys.exit('added-sheet: the stills are of more than one scale')
    bw = round(2 * (tops['sideL'] + SIDE) * px)
    bh = round((tops['topL'] + ABOVE + BELOW) * px)
    cw, ch = bw * zoom, bh * zoom
    fw, fh = cw, round(cw * 0.62)

    def cut(s, w, h, up):
        path = os.path.join(root, os.path.basename(s['file']))
        if sha(path) != s['sha256']:
            sys.exit(f'added-sheet: {path} is not the still the facts name')
        im = Image.open(path).convert('RGB')
        if im.size != (s['width'], s['height']):
            sys.exit(f'added-sheet: {path} is not of the size the facts name')
        b, v = s['body'], s['view']
        x = s['width'] / 2 + (b['x'] - v['x']) * s['pxPerL']
        y = s['height'] / 2 + (b['y'] - v['y']) * s['pxPerL']
        left, top = round(x - w / 2), round(y - up)
        moved = (min(max(left, 0), s['width'] - w), min(max(top, 0), s['height'] - h))
        return im.crop((moved[0], moved[1], moved[0] + w, moved[1] + h)), moved != (left, top)

    cells, same_item, moved_any = [], 0, []
    for s in rows:
        field, m1 = cut(s, fw, fh, fh * FIELD_UP)
        close, m2 = cut(s, bw, bh, (tops['topL'] + ABOVE) * px)
        if m1 or m2:
            moved_any.append(s['after'])
        it = items.get(s['after'])
        if it and it['sha256'] == s['sha256']:
            same_item += 1
        cells.append((s, field, close.resize((cw, ch), Image.NEAREST), close))
    one = sum(1 for a, b in zip(cells, cells[1:]) if a[3].tobytes() == b[3].tobytes())

    def under(s):
        return f"{s['after']} after: {s['phase']}, {s.get('key') or 'no key said'}"

    probe, size = ImageDraw.Draw(Image.new('RGB', (8, 8))), 30
    while size > 12 and max(probe.textlength(under(c[0]), font=ImageFont.load_default(size=size)) for c in cells) > cw - 12:
        size -= 1
    font, head = ImageFont.load_default(size=size), ImageFont.load_default(size=34)
    bands = [cells[i:i + per] for i in range(0, len(cells), per)]
    width = per * cw
    band_h = LABEL + 4 + fh + 4 + ch + LABEL
    out = Image.new('RGB', (width, len(bands) * band_h + 4), BACK)
    draw, y = ImageDraw.Draw(out), 4
    for n, band in enumerate(bands):
        draw.text((8, y), f"ABOVE the field round him at 100 percent, BELOW his own box with each pixel {TIMES[zoom]}: ticks {band[0][0]['after']} to {band[-1][0]['after']} after the tell's first"
                  + (' (a column a tick asked, left to right)' if n == 0 else ''), font=head, fill=(255, 214, 120))
        y += LABEL + 4
        for k, (s, field, big, _) in enumerate(band):
            out.paste(field, (k * cw, y))
            out.paste(big, (k * cw, y + fh + 4))
            if k:
                draw.line([(k * cw, y), (k * cw, y + fh + 4 + ch + LABEL - 6)], fill=LINE)
            draw.text((k * cw + 6, y + fh + 4 + ch + 2), under(s), font=font, fill=(236, 236, 236))
        y += fh + 4 + ch + LABEL

    first = rows[0]
    lines = [f"The {attack} of the {body} AT PLAY as the dev page of the big bodies draws it (src/world/bodies/big/dev/still.mjs): the game itself playing a recorded ride again at the wide window "
             f"({first['width']}x{first['height']}, {px:.2f} px a L), the painter told by the rules; a still a tick asked, steps {rows[0]['step']} to {rows[-1]['step']} of the ride. Under a column: "
             "the ticks after the tell's first, what the rules said the fight was in, and the key the body's code named.",
             f'THE RIDE: {os.path.basename(f["replay"])}, {ride}; under out/, not committed, no stored ride.',
             f"THE PACK is a private one made under out/ from this tree's parts ({f['pack']}) by the game's own packer: the committed packs do not hold this body's frames and no door of the game draws it yet.",
             f"SAID: of the {len(rows)} stills, {same_item} are byte for byte the still of the same step with the painter told by the scene's item; "
             f"{one} of the {len(cells) - 1} pairs of neighbours of the close row are one picture" + (f"; the cells of ticks {', '.join(str(a) for a in moved_any)} were moved to stay inside the window." if moved_any else '.'),
             *[m.strip() for m in more.split('|') if m.strip()],
             f'A WORKING LOOK: the look sample is not approved and nothing here is called finished. This tree was made from main {main}.']
    done = S.legend(out, f'Dusk Knight - WORK IN PROGRESS - {body}: the {attack} at play, tick by tick', lines)
    title = f'Dusk Knight - Work In Progress - {body} the {attack} at play tick by tick, the field at 100 percent and his box at {zoom}00 percent of the wide window, keys of the branch on main {main[:8]} - {done.width}x{done.height}.jpg'
    proof = os.path.join(SRC, part, 'proof')
    size_b = S.write(done, os.path.join(proof, title))
    word = ''.join(c for c in attack.lower().replace(' ', '-') if c.isalnum() or c == '-')
    json.dump({'sheet': title, 'bytes': size_b, 'sha256': sha(os.path.join(proof, title)), 'main': main, 'tree': S.tree(), 'replay': f['replay'], 'pack': f['pack'], 'moment': f.get('moment'), 'nth': f.get('nth'),
               'eachPixelTimes': zoom, 'closeCellPx': [bw, bh], 'fieldCellPx': [fw, fh], 'marginsL': {'beside': SIDE, 'above': ABOVE, 'below': BELOW},
               'stillsTheItemPaintsTheSame': same_item, 'neighboursOnePicture': one, 'movedInside': moved_any,
               'cells': [{k: s.get(k) for k in ('after', 'step', 'tick', 'phase', 'attack', 'key', 'sha256')} for s in rows],
               'factsSha256': sha(facts[0])},
              open(os.path.join(proof, f'ADDED-AT-PLAY-{word}.json'), 'w'), indent=1)
    print(title, size_b)


if __name__ == '__main__':
    v = sys.argv
    zoom, per = 3, 6
    for word in v[8:]:
        if word.startswith('times='):
            zoom = int(word[6:])
        elif word.startswith('row='):
            per = int(word[4:])
    sheet(v[1], v[2], v[3], v[4], v[5], v[6], v[7], zoom, per)
