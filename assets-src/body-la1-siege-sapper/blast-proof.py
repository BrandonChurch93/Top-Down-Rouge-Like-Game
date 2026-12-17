#!/usr/bin/env python3
"""ROW O1607 of work/OWED.md: the Siege Sapper's six keys of the blast (Lit Fuse: strike-1 to strike-3, recovery-1 to
recovery-3; game-plan/ENEMIES-behaviours.md l.283 to l.285) at the size of the game on land 1's painted floor, beside
the effects painter's keg in the world (fx-keg: the standing keg, its two puffs, a splinter) and the giants' painter's
keg on the Powder-Badger's body (lob-tell-3), on one sheet (the lead's ruling of Dec 5, 2026, 8:24 AM MT: the blast's
keys are set beside the effects painter's burst and the giants' painter's keg on one sheet before either is packed).
WORKING PICTURES: shown as not approved and not finished.

Run, after the judge's two first steps have laid the floors (they are the game's own window on the painted floor):
     node src/world/bodies/dev/still.mjs --seed <seed> --floor painted
     python3 assets-src/body-ice/painted-proof.py floors out/work/bodies/judge-floors
     python3 assets-src/body-la1-siege-sapper/blast-proof.py

One sheet (JPEG, quality 92) under its legend, and proof/blast-measures.json. A block a window (wide, iPad, upright
phone, sideways phone), at 100 percent of the window's own pixels, three bands each:
  1. on the PALEST place of the floor: the wind-up's last key (windup-3, in the pack) and then the six new keys in the
     order they play, feet on one line, as the pack is cut from them (baked/: the key with its dark outline), scaled as
     the painter draws them (part.json's size over the still's pixels a L);
  2. the same seven on the DARKEST place of the floor;
  3. on the palest place again, what the two other hands hold in land 1's pack (public/assets/la1, read, not written):
     fx-keg/stand-1, puff-1, puff-2, splinter-1 and body-la1-powder-badger/lob-tell-3, each at the pack's own length
     (the frame's pixels over the part's pixels a L, times the still's). The effects' code lays and sizes its puffs
     and splinters at a blast by its own rules (src/world/effects/kegs.ts, deadfuse.ts): this band shows the pictures,
     not a played blast.
Under the blocks the six new keys once more on the wide window's palest place, each pixel three times (nearest).

No size of the game is typed: the pixels a L and the places are read from floors.json, the keys' scale from part.json,
the others' from pack.json. BAND, CELLS, TALL, FEET, CLOSE and ZOOM are the page's own framing.
What it removes by its own lines: an older sheet in proof/ whose name begins as this one's does.
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S  # noqa: E402

PART = os.path.basename(HERE)
FLOORS = os.path.join(ROOT, 'out', 'work', 'bodies', 'judge-floors', 'floors.json')
PACK = os.path.join(ROOT, 'public', 'assets', 'la1')
BEFORE = 'windup-3'
NEW = ['strike-1', 'strike-2', 'strike-3', 'recovery-1', 'recovery-2', 'recovery-3']
OTHERS = ['fx-keg/stand-1', 'fx-keg/puff-1', 'fx-keg/puff-2', 'fx-keg/splinter-1', 'body-la1-powder-badger/lob-tell-3']
# the page's own framing, in body lengths L of the still: a band's breadth, its height for the keys and for the others, the feet's line
BAND, TALL, TALL_OTHERS, FEET = 11.0, 1.5, 2.9, 0.82
CLOSE, ZOOM = 4.6, 3
PAD, DARK, WORDS = 12, (20, 20, 20), (220, 220, 220)
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
NAME = "Dusk Knight - Siege Sapper blast keys, take 1, at the game size on land 1's painted floor beside the keg's pieces and the Powder-Badger's keg"


def band(place, px, breadth, tall):
    """A strip of the game's own floor picture round a place the judge found, `breadth` by `tall` lengths."""
    im = Image.open(os.path.join(ROOT, place['picture'])).convert('RGBA')
    w, h = min(im.width, round(breadth * px)), round(tall * px)
    x = round(place['placePx'][0] + place['sidePx'] / 2 - w / 2)
    y = round(place['placePx'][1] + place['sidePx'] / 2 - h / 2)
    x, y = max(0, min(x, im.width - w)), max(0, min(y, im.height - h))
    return im.crop((x, y, x + w, y + h))


def lay(strip, figures):
    """Figures (picture, anchor x, anchor y) in even cells, their anchors on the feet's line; returns their boxes."""
    cell, feet, boxes = strip.width / len(figures), round(strip.height * FEET), []
    for i, (fig, ax, ay) in enumerate(figures):
        x, y = round(cell * (i + 0.5) - ax), round(feet - ay)
        strip.alpha_composite(fig, (max(0, x), max(0, y)), (max(0, -x), max(0, -y)))
        boxes.append(fig.getbbox())
    return boxes


def main():
    if not os.path.exists(FLOORS):
        sys.exit('STOPPED, no sheet written: ' + os.path.relpath(FLOORS, ROOT) + ' is not laid (the two commands of this file\'s header lay it)')
    floors = json.load(open(FLOORS))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    pack = json.load(open(os.path.join(PACK, 'pack.json')))
    by = {f['name']: f for f in part['frames']}
    ax, ay = part['anchor']
    sheets = {}

    def key(name, px):
        im = Image.open(os.path.join(HERE, by[name]['file'])).convert('RGBA')
        k = part['size']['L'] * px / part['size']['px']
        return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS), round(ax * k), round(ay * k)

    def packed(name, px):
        f = pack['frames'][name]
        if f['sheet'] not in sheets:
            sheets[f['sheet']] = Image.open(os.path.join(PACK, pack['sheets'][f['sheet']]['file'])).convert('RGBA')
        im = sheets[f['sheet']].crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
        k = px / pack['parts'][name.split('/')[0]]['pxPerL']
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        # the others stand on the feet's line by their lowest paint, at their middle (the page's own placing)
        return im, im.width // 2, im.getbbox()[3]

    said = {'part': PART, 'new': NEW, 'others': OTHERS, 'windows': {}}
    blocks = []
    for window in S.WINDOWS:   # floors.json holds the four windows and, beside them, the judge's own word of its procedure
        places = floors[window]
        px = places['palest']['pxPerL']
        seven = [key(n, px) for n in [BEFORE, *NEW]]
        rows = []
        for where in ('palest', 'darkest'):
            strip = band(places[where], px, BAND, TALL)
            boxes = lay(strip, seven)
            rows.append((f'{S.WINDOWS[window]}, {px:.1f} px a L, the {where} place of the floor: {BEFORE} (in the pack), then the six new keys as they play', strip))
        strip = band(places['palest'], px, BAND, TALL_OTHERS)
        lay(strip, [packed(n, px) for n in OTHERS])
        rows.append((f'{S.WINDOWS[window]}, the palest place, from land 1\'s pack at the pack\'s own length: ' + ', '.join(OTHERS), strip))
        said['windows'][window] = {'pxPerL': px, 'floorPicture': places['palest']['picture'], 'floorPictureSha256': places['palest']['pictureSha256'],
                                   'paintPx': {n: [b[2] - b[0], b[3] - b[1]] for n, b in zip([BEFORE, *NEW], boxes)}}
        blocks.append(rows)
    # the six new keys on the wide window's palest place, each pixel ZOOM times
    wide = floors['wide']['palest']
    strip = band(wide, wide['pxPerL'], CLOSE, TALL)
    lay(strip, [key(n, wide['pxPerL']) for n in NEW])
    close = strip.resize((strip.width * ZOOM, strip.height * ZOOM), Image.NEAREST)
    blocks.append([(f'{S.WINDOWS["wide"]}, the palest place, the six new keys, each pixel {ZOOM} times (nearest)', close)])

    font = ImageFont.load_default(size=16)
    line = round(font.size * 1.5)
    width = max(s.width for rows in blocks for _, s in rows) + 2 * PAD
    height = PAD + sum(line + s.height + PAD for rows in blocks for _, s in rows)
    sheet = Image.new('RGB', (width, height), DARK)
    draw, y = ImageDraw.Draw(sheet), PAD
    for rows in blocks:
        for words, s in rows:
            draw.text((PAD, y), words, font=font, fill=WORDS)
            sheet.paste(s.convert('RGB'), (PAD, y + line))
            y += line + s.height + PAD
    out = S.legend(sheet, 'The Siege Sapper\'s blast (Lit Fuse), six new keys: WORKING PICTURES, NOT APPROVED and not finished. Row O1607.', [
        'What it shows: a block a window at 100 percent of the window\'s own pixels. Band 1 and band 2: the wind-up\'s last key and the six new keys (strike 1 to 3: the keg opens with a small hot core, a low skirt of smoke hides the body, bent empty hoops and flat smoke remain; recovery 1 to 3: the pieces fall inward, dark wisps lift, the ground clears), on the palest and on the darkest place of land 1\'s painted floor, as the pack is cut from them (the key with its dark outline).',
        'Band 3: the pictures of the two other hands in land 1\'s pack, at the pack\'s own length: the effects painter\'s standing keg, two puffs and a splinter (the effects\' code lays and sizes them at a blast by its own rules: not a played blast), and the giants\' painter\'s Powder-Badger with his keg overhead.',
        'The new keys are in no pack until the sheets builder packs: nothing here is a still of a played blast. The floors are the game\'s own window on the painted floor (the judge\'s floors).',
        STATUS,
    ])
    proof = os.path.join(HERE, 'proof')
    for old in os.listdir(proof):
        if old.startswith(NAME):
            os.remove(os.path.join(proof, old))
    head = S.tree().split(' ')[1].rstrip(',')[:8]
    path = os.path.join(proof, f'{NAME} (over {head}) - {out.width}x{out.height}.jpg')
    size = S.write(out, path)
    said['sheet'] = os.path.relpath(path, ROOT)
    said['bytes'] = size
    with open(os.path.join(proof, 'blast-measures.json'), 'w') as f:
        json.dump(said, f, indent=1)
        f.write('\n')
    print(os.path.relpath(path, ROOT), size, 'bytes')


if __name__ == '__main__':
    main()
