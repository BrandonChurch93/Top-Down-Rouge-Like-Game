#!/usr/bin/env python3
"""THE FLAT FACE OF A PLATE, UP AND DOWN (KIT 65; the lead's order of Dec 6, 2026, 7:54 AM MT: "for each of the
eight, measure the face's own middle (the flat field a word stands on, without rim, shadow and tail) against the
frame's middle in px at the cut size, and write it into the kit's table as the face's inset (top, bottom), so that
the screens centre a word on the FACE and not on the frame ... No picture is painted again for this; no take.").

This script MEASURES the flat face on the picture the kit ships and writes the rows of insets.json;
`node pipeline/art/ui_kit.mjs` lays each on its row of the register as `face_inset`: [top, bottom], px IN from the
shipped picture's top and bottom to the first and the last row of the flat face.

WHERE THE PICTURES ARE READ: as faces/make.py reads its own (the cure of a lock, T52): from
`node pipeline/art/ui_kit.faces.mjs --insets --out <folder>`, the asked rows' pictures as the kit builds them with
no face and no inset laid (the very bytes it ships), in a folder of the machine's own for the length of this run.

HOW THE FLAT FACE IS READ, no number of a picture typed. The light of a row is the middle value (the median) of the
light of its px over the plate's run, between its caps (the caps hold the rounded ends, studs and points; the run is
what a plate drawn longer repeats). From the picture's middle row a walk goes up, and another down, while a row's
light stays within FLAT levels of the mean of the WINDOW rows behind it. FLAT is the lead's figure of 6:41 AM MT
("a row counts as the lit flat face when its light is within 4 of the face's own"); "the face's own" is taken where
the row stands, the mean of the rows behind the walk, because a painted face's light runs slowly from top to bottom
(the chip, the dark pill, the stepper's plate) and one figure for the whole face would end it in its own middle.
A rim, a line of shadow and the dark under a rim step by more than FLAT against the rows behind and end the face.

  python3 assets-src/ui-kit/faces/inset.py                  measure and write insets.json's rows
  python3 assets-src/ui-kit/faces/inset.py --check          measure again and hold insets.json to it
  python3 assets-src/ui-kit/faces/inset.py --sheet <file>   draw the faces over their pictures (a proof)
  python3 assets-src/ui-kit/faces/inset.py --say            the table of the faces' middles beside the frames'
"""
import hashlib, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
TABLE = os.path.join(HERE, 'insets.json')
HELPER = 'pipeline/art/ui_kit.faces.mjs'
FLAT = 4       # levels of 255: the lead's 6:41 AM MT, a row within this of the face's own light is of the face
WINDOW = 12    # rows behind the walk whose mean is the face's own light where the row stands
LIGHT = (0.2126, 0.7152, 0.0722)   # the light of a px: the weights of Rec. 709 on its red, green and blue


def pictures(folder):
    """The asked rows' pictures as the kit builds them with no face and no inset laid, written into `folder`."""
    got = subprocess.run(['node', os.path.join(ROOT, *HELPER.split('/')), '--insets', '--out', folder], cwd=ROOT, capture_output=True, text=True)
    if got.returncode != 0:
        sys.stderr.write(got.stderr)
        raise SystemExit(f'{HELPER} gave no pictures: the kit does not build (its faults above)')


def rows_light(path, caps):
    """The light of each row of the picture: the median over the run between the caps."""
    a = np.asarray(Image.open(path).convert('RGBA')).astype(float)
    run = a[:, caps[0]:a.shape[1] - caps[1], :3]
    return np.median(run[:, :, 0] * LIGHT[0] + run[:, :, 1] * LIGHT[1] + run[:, :, 2] * LIGHT[2], axis=1)


def reach(light, start, step):
    """The last row of the flat face from `start`, walking by `step`."""
    behind = [light[start]]
    y = start
    while 0 <= y + step < len(light):
        if abs(light[y + step] - np.mean(behind[-WINDOW:])) > FLAT:
            break
        y += step
        behind.append(light[y])
    return y


def measure(folder):
    table = json.load(open(TABLE))
    register = json.load(open(os.path.join(folder, 'kit', 'register.json')))['parts']
    rows, lights = {}, {}
    for name in table['asked']:
        part = register[name]
        path = os.path.join(folder, part['file'])
        light = rows_light(path, part['caps'])
        mid = len(light) // 2
        first, last = reach(light, mid, -1), reach(light, mid, 1)
        rows[name] = {'file': part['file'], 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'size': part['size'], 'inset': [int(first), int(len(light) - 1 - last)]}
        lights[name] = light
    return table, rows, lights


def middles(row):
    """(the face's first row, its last row, its middle, the frame's middle), rows of the picture from its top."""
    h = row['size'][1]
    first, last = row['inset'][0], h - 1 - row['inset'][1]
    return first, last, (first + last) / 2, (h - 1) / 2


def say(rows, lights):
    print('row | picture | size | face_inset [top, bottom] | flat face rows | its light top, middle, bottom | face middle | frame middle | the face lies lower by (px at the cut size; share of the height)')
    for name, row in rows.items():
        first, last, face, frame = middles(row)
        light = lights[name]
        print(f"{name} | {row['file']} | {row['size'][0]}x{row['size'][1]} | {row['inset']} | {first} to {last} ({last - first + 1}) | {light[first]:.0f}, {light[(first + last) // 2]:.0f}, {light[last]:.0f} | {face} | {frame} | {face - frame:+.1f}; {(face - frame) / row['size'][1]:+.4f}")


def sheet(folder, rows, lights, out):
    """Each picture's run at its own px (no scaling up or down of rows: one px a row), the flat face between two
    lines, the frame's middle and the face's middle as ticks, and the rows' light beside it."""
    wide, pad, graph = 900, 20, 256
    tiles = []
    for name, row in rows.items():
        im = Image.open(os.path.join(folder, row['file'])).convert('RGBA')
        w, h = im.size
        first, last, face, frame = middles(row)
        zoom = 2
        part = im.crop((0, 0, min(w, wide // zoom), h)).resize((min(w, wide // zoom) * zoom, h * zoom), Image.NEAREST)
        tile = Image.new('RGBA', (pad + wide + pad + graph * 2 + pad + 160, h * zoom + 60), (70, 70, 70, 255))
        tile.alpha_composite(part, (pad, 40))
        d = ImageDraw.Draw(tile)
        for y, colour in ((first, (0, 255, 255, 255)), (last + 1, (0, 255, 255, 255))):
            d.line([pad, 40 + y * zoom - (1 if y == last + 1 else 0), pad + wide, 40 + y * zoom - (1 if y == last + 1 else 0)], fill=colour)
        gx = pad + wide + pad
        light = lights[name]
        for y in range(h):
            d.line([gx, 40 + y * zoom, gx + int(light[y]) * 2, 40 + y * zoom], fill=(0, 255, 255, 255) if first <= y <= last else (150, 150, 150, 255), width=zoom)
        tx = gx + graph * 2 + pad
        d.line([tx, 40 + (frame + 0.5) * zoom, tx + 40, 40 + (frame + 0.5) * zoom], fill=(255, 255, 255, 255), width=1)
        d.text((tx + 46, 34 + (frame + 0.5) * zoom - 12), 'frame', fill=(255, 255, 255, 255))
        d.line([tx, 40 + (face + 0.5) * zoom, tx + 40, 40 + (face + 0.5) * zoom], fill=(0, 255, 255, 255), width=1)
        d.text((tx + 46, 34 + (face + 0.5) * zoom + 4), 'face', fill=(0, 255, 255, 255))
        d.text((pad, 12), f"{name}  {row['file']}  {w}x{h}, its left {min(w, wide // zoom)} px at 2 times  face_inset [top, bottom] {row['inset']}  flat face rows {first} to {last} ({last - first + 1} of {h})  face middle {face}, frame middle {frame}: the face lower by {face - frame:+.1f} px", fill=(255, 255, 255, 255))
        tiles.append(tile)
    foot = 'Cyan lines: the first and the last row of the flat face. Right: the light of each row (median over the run between the caps), cyan where the row is of the face. Made by assets-src/ui-kit/faces/inset.py --sheet; no picture is changed.'
    width = max(t.width for t in tiles)
    page = Image.new('RGB', (width, sum(t.height for t in tiles) + 30), (70, 70, 70))
    y = 0
    for t in tiles:
        page.paste(t.convert('RGB'), (0, y)); y += t.height
    ImageDraw.Draw(page).text((pad, y + 8), foot, fill=(255, 255, 255))
    page.save(out)
    print(f'{out}: {page.width}x{page.height}')


def main():
    with tempfile.TemporaryDirectory() as folder:
        pictures(folder)
        table, rows, lights = measure(folder)
        if '--sheet' in sys.argv:
            sheet(folder, rows, lights, sys.argv[sys.argv.index('--sheet') + 1]); return 0
        if '--say' in sys.argv:
            say(rows, lights); return 0
        if '--check' in sys.argv:
            faults = [name for name in set(rows) | set(table.get('rows', {})) if rows.get(name) != table.get('rows', {}).get(name)]
            for name in sorted(faults):
                print(f'FAULT {name}: insets.json says {json.dumps(table.get("rows", {}).get(name))}, the picture of the kit gives {json.dumps(rows.get(name))} (run assets-src/ui-kit/faces/inset.py)')
            print(f'{len(rows)} insets checked, {len(faults)} faults')
            return 1 if faults else 0
        table['rows'] = rows
        with open(TABLE, 'w') as f:
            json.dump(table, f, indent=2); f.write('\n')
        say(rows, lights)
        print(f'{len(rows)} insets made, 0 faults')
        return 0


if __name__ == '__main__':
    sys.exit(main())
