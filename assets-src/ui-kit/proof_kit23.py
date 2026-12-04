#!/usr/bin/env python3
"""KIT 23, a sheet made by script, nothing generated: THE SEVEN PARTS OF THE BOSS'S BAR'S KINDS, carried from
the planning record (kit.json, the rows AWAITED names for the screen boss_bar: six pictures byte for byte and
one ramp by code), each registered as not judged.

  1. the six pictures, each at its own px (the three small ones also at TIMES times, every px);
  2. the two tracks among them, each with the mask of its well (wells/make.py) and with a fill laid inside
     the mask by the sheet: the Dread bar with its floor resampled once under its clear well and the red
     fill, the gate clock's track with the steel ramp, each at the share the record's layout names;
  3. the Twins' pin over the middle of the boss's track, sized and placed by the boxes of the record's layout.

  python3 assets-src/ui-kit/proof_kit23.py <tree's word>

NOT the game's painter: every panel is laid by this sheet from the kit's own files, the track at the
picture's own length. How the game lays them is the screens' painter's, on its layouts.

A track alone and the same track with its floor and fill are two states side by side, so the script PROVES
each pair apart before it writes (not equal pixel for pixel), counts the px that differ, and holds that
every px of a fill lies inside the mask; it stops where one does not hold. The same for the boss's track
with and without the pin. What it measured stands beside each panel.

Nothing of the game is typed here: sizes are read from the pictures, colours and wells from kit.json and
wells.json, shares and boxes from the record's layouts by their blobs (kit.json, `awaited`). The grounds,
the gaps and the times are the sheet's own. Not a test. Writes a WebP into assets-src/ui-kit/proof/, named
with its size.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from proof_kit21 import big, on, PAD, GAP, WEBP, PAPER, INK, FAINT, GROUND, SMALL, TITLE
from proof_kit22 import labelled

SCREEN = 'boss_bar'
DREAD, FLOOR, TWIN, ESCAPE, STEEL = 'bar.boss.dread', 'bar.boss.dread.floor', 'bar.boss.twin', 'bar.escape.track', 'bar.fill.steel'
BOSS_TRACK = 'bar.boss.track'
# the sheet's own: times of the small pictures and of the gate clock's track; px of the boss's track each side of the pin
TIMES, T_TRACK, EACH_SIDE = 4, 2, 260


def kit_of():
    return json.load(open(os.path.join(HERE, 'kit.json'), encoding='utf8'))


def picture(row):
    return Image.open(os.path.join(HERE, row['original'])).convert('RGBA')


def layout_of(kit, name):
    held = kit['awaited'][name]
    return json.loads(subprocess.run(['git', '-C', ROOT, 'cat-file', 'blob', held['blob']], check=True, capture_output=True).stdout), held


def nodes(layout, name):
    """Every node of a layout that names the part or the icon, with the node it lies in: [(node, parent)]."""
    found = []

    def walk(e, parent):
        if e.get('part') == name or e.get('icon') == name:
            found.append((e, parent))
        for c in e.get('children', []):
            walk(c, e)
    for e in layout.get('elements', []):
        walk(e, None)
    return found


def ramp(row, size):
    """A ramp by code, top to bottom, no gloss (the sheet's own drawing of the row's two colours)."""
    top, bottom = (np.array([int(row[k][i:i + 2], 16) for i in (1, 3, 5)], dtype=float) for k in ('top', 'bottom'))
    t = np.linspace(0, 1, size[1])[:, None, None]
    rows = (top[None, None, :] * (1 - t) + bottom[None, None, :] * t).round().astype(np.uint8)
    rgb = np.broadcast_to(rows, (size[1], size[0], 3))
    return np.dstack([rgb, np.full((size[1], size[0], 1), 255, dtype=np.uint8)])


def filled(kit, wells, track, fill, share, floor=None):
    """The track with a fill of `share` of its well laid inside the mask (and a floor under its well) -> (alone, with, lines)."""
    row = kit['rows'][track]
    pic = picture(row)
    mask = np.array(Image.open(os.path.join(HERE, wells[track]['file'])).convert('RGBA'))[..., 3] > 0
    if mask.shape != (pic.height, pic.width):
        raise SystemExit(f'{track}: its mask is not of its picture\'s size')
    left, top, right, bottom = wells[track]['well']
    box = (left, top, pic.width - right, pic.height - bottom)
    out = Image.new('RGBA', pic.size, (0, 0, 0, 0))
    said = []
    if floor is not None:
        under = picture(kit['rows'][floor]).resize((box[2] - box[0], box[3] - box[1]), Image.LANCZOS)
        out.alpha_composite(under, (box[0], box[1]))
        said.append(f'{floor} resampled once to the well\'s box, {under.width} x {under.height}, under the track')
    out.alpha_composite(pic)
    end = box[0] + round((box[2] - box[0]) * share)
    paint = np.zeros((pic.height, pic.width, 4), dtype=np.uint8)
    paint[box[1]:box[3], box[0]:end] = ramp(kit['rows'][fill], (end - box[0], box[3] - box[1]))
    paint[~mask] = 0
    out.alpha_composite(Image.fromarray(paint, 'RGBA'))
    alone, withal = np.array(on(GROUND, pic)), np.array(on(GROUND, out))
    differ = (alone != withal).any(axis=2)
    if not differ.any():
        raise SystemExit(f'{track}: alone and with its fill are equal pixel for pixel')
    laid = paint[..., 3] > 0
    if (laid & ~mask).any() or not laid.any():
        raise SystemExit(f'{track}: a px of the fill lies outside the mask, or no px of it is laid')
    said += [f'{fill} at {share:g} of the well, {int(laid.sum())} px, every one inside the mask', f'{int(differ.sum())} px differ from the track alone (MEASURED)']
    return on(GROUND, pic), on(GROUND, out), on(GROUND, Image.fromarray(np.dstack([np.full(mask.shape + (3,), 255, dtype=np.uint8), (mask * 255).astype(np.uint8)]), 'RGBA')), said, int(differ.sum()), int(mask.sum())


def pictures_part(kit):
    blocks, said = [], []
    for name in sorted(n for n, held in kit['awaited'].items() if held['screen'] == SCREEN):
        row = kit['rows'][name]
        held = kit['awaited'][name]
        if row.get('by_code'):
            said.append(f'{name}: by code, no picture ({row["kind"]}, top {row["top"]}, bottom {row["bottom"]}, gloss_strength {row["gloss_strength"]}); the record calls it a PROPOSAL; status {row["status"]}')
            continue
        pic = picture(row)
        small = pic.width * TIMES <= 400
        lines = [f'{name} (asked as {held["as"]} by {os.path.basename(held["layout"])})', f'{pic.width} x {pic.height}, {os.path.basename(row["original"])}', f'the record\'s kind: {row["kind"]}; status: {row["status"]}' + (f'; {TIMES} times, every px' if small else '; its own px')]
        blocks.append(labelled([(big(on(GROUND, pic), TIMES) if small else on(GROUND, pic), lines)], ''))
        said.append(f'{name}: {pic.width} x {pic.height}')
    return blocks, said


def tracks_part(kit, wells):
    blocks, said = [], []
    for track, fill, floor in [(DREAD, None, FLOOR), (ESCAPE, STEEL, None)]:
        if fill is None:
            layout, held = layout_of(kit, track)
            (node, _), = nodes(layout, track)
            child, = [c for c in node.get('children', []) if c.get('well') is True]
            fill, share, where = child['part'], child['amount'], held['layout']
        else:
            layout, held = layout_of(kit, fill)
            (node, parent), = [(n, p) for n, p in nodes(layout, fill) if p is not None]
            if parent.get('part') != track or node.get('well') is not True:
                raise SystemExit(f'{held["layout"]}: {fill} is no fill of the well of {track}')
            share, where = node['amount'], held['layout']
        alone, withal, mask, lines, differ, well = filled(kit, wells, track, fill, share, floor)
        t = T_TRACK if alone.width * T_TRACK <= 2000 else 1
        w = wells[track]
        panels = [(big(alone, t), [f'{track} alone, {alone.width} x {alone.height}' + (f', {t} times' if t > 1 else '')]),
                  ]
        blocks.append(labelled(panels, f'{track}: the track, the mask of its well, and the track with its fill (share {share:g}, read from {os.path.basename(where)})'))
        blocks.append(labelled([(big(mask, t), [f'the mask, wells/{os.path.basename(w["file"])}: well {w["well"]}, the record\'s {w["record_well"]}; {well} px; dropped {w["dropped_px"]}, closed {w["closed_px"]}, cut {w["cut_px"]}'])], ''))
        blocks.append(labelled([(big(withal, t), lines)], ''))
        said.append(f'{track}: the mask holds {well} px; with its fill it differs from the track alone in {differ} px')
    return blocks, said


def twin_part(kit):
    layout, held = layout_of(kit, TWIN)
    (pin, _), = nodes(layout, TWIN)
    (track, _), = nodes(layout, BOSS_TRACK)
    row = kit['rows'][BOSS_TRACK]
    pic = picture(row)
    per = pic.height / track['box'][3]  # px of the track's picture a unit of the layout
    piece = picture(kit['rows'][TWIN])
    laid = piece.resize((max(1, round(pin['box'][2] * per)), max(1, round(pin['box'][3] * per))), Image.LANCZOS)
    middle = pic.width // 2
    above = max(0, round((track['box'][1] - pin['box'][1]) * per))
    below = max(0, round((pin['box'][1] + pin['box'][3] - track['box'][1] - track['box'][3]) * per))
    alone = Image.new('RGBA', (2 * EACH_SIDE, above + pic.height + below), (0, 0, 0, 0))
    alone.alpha_composite(pic.crop((middle - EACH_SIDE, 0, middle + EACH_SIDE, pic.height)), (0, above))
    withal = alone.copy()
    # by the layout's boxes: the pin's left edge against the track's, in the track's px, where the track's middle is the crop's
    x = round((pin['box'][0] - (track['box'][0] + track['box'][2] / 2)) * per) + EACH_SIDE
    withal.alpha_composite(laid, (x, 0))
    a, b = np.array(on(GROUND, alone)), np.array(on(GROUND, withal))
    differ = (a != b).any(axis=2)
    if not differ.any():
        raise SystemExit('the boss\'s track with the pin and without it are equal pixel for pixel')
    xs = np.where(differ.any(axis=0))[0]
    panels = [(on(GROUND, alone), [f'the middle {2 * EACH_SIDE} px of {BOSS_TRACK}, its own px']),
              (on(GROUND, withal), [f'{TWIN} over it, laid {laid.width} x {laid.height} px by the sheet (Lanczos)', f'box {pin["box"][2]:g} x {pin["box"][3]:g} over a track {track["box"][3]:g} high, {os.path.basename(held["layout"])}', f'{int(differ.sum())} px differ, x {int(xs.min())} to {int(xs.max())} of the crop (MEASURED)'])]
    return labelled(panels, f'{TWIN}: the Twins\' pin over the middle of the boss\'s track, by the boxes of the record\'s layout'), f'{TWIN}: over the boss\'s track it differs from the track alone in {int(differ.sum())} px'


def main():
    tree = sys.argv[1]
    kit = kit_of()
    wells = json.load(open(os.path.join(HERE, 'wells', 'wells.json'), encoding='utf8'))['rows']
    pics, said_pics = pictures_part(kit)
    tracks, said_tracks = tracks_part(kit, wells)
    twin, said_twin = twin_part(kit)
    blocks = pics + tracks + [twin]
    title = 'Dusk Knight, KIT 23: the seven parts of the boss\'s bar\'s kinds, carried from the record, not judged. A WORKING SHEET by script, nothing generated.'
    foot = [tree, 'Laid by the sheet from the kit\'s own files, NOT by the game\'s painter.'] + said_pics + said_tracks + [said_twin]
    width = max([b.width for b in blocks] + [int(TITLE.getlength(title))] + [int(SMALL.getlength(l)) for l in foot]) + 2 * PAD
    height = PAD + TITLE.size + GAP + sum(b.height + GAP for b in blocks) + len(foot) * (SMALL.size + 8) + PAD
    sheet = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), title, font=TITLE, fill=INK)
    y = PAD + TITLE.size + GAP
    for b in blocks:
        sheet.paste(b, (PAD, y))
        y += b.height + GAP
    for l in foot:
        d.text((PAD, y), l, font=SMALL, fill=FAINT)
        y += SMALL.size + 8
    what = 'kit the seven parts of the boss bar kinds carried from the record, with the wells of the two tracks'
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    name = os.path.join(HERE, 'proof', f'Dusk Knight - {what} - {width}x{height}.webp')
    sheet.save(name, quality=WEBP, method=6, use_sharp_yuv=True)
    for l in foot[2:]:
        print(l)
    print('PROVED apart: each of the two tracks alone and with its fill, and the boss\'s track with and without the pin')
    print(name, os.path.getsize(name))


if __name__ == '__main__':
    main()
