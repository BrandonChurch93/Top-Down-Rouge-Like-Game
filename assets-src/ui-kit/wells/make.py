#!/usr/bin/env python3
"""The shape of a bar track's well, as a picture: for every track of kit.json that has two ends, a run and a
`well`, `<name>.well.png` in this folder, of the track picture's own size, white and whole where the well is and
clear everywhere else (the rim, its lines, the studs). The screens' painter lays it exactly as it lays the
track and shows the fill only inside it (the row's `well_mask`; asked by the screens' painter, G3, by mail of
Dec 3, 2026, 11:00 AM MT).

    python3 assets-src/ui-kit/wells/make.py                      writes the masks and wells.json
    python3 assets-src/ui-kit/wells/make.py --rev <commit>       the commit the record's measure is read from; with
                                                                 no word, HEAD, the commit the seat stands on
                                                                 (KIT 195, row O2899: the PICK at `take` of
                                                                 pipeline/art/ui_kit.mjs)
    python3 assets-src/ui-kit/wells/make.py --check              writes nothing; exit 1 when a mask or wells.json is
                                                                 not what the track's picture and the measure
                                                                 wells.json names give now

HOW THE WELL IS FOUND. Not here: by the record's own measure, the method `well` of the compose tool
(research/round7/compose/compose.py; SCHEMA.md l.545: "read on the track's own picture: the dark floor around the
middle of the plain run ..., as far as it runs unbroken into the two ends. The rim and its lines stay outside").
The method's text is read from git (research/ is never checked out) and run as it stands on the track's picture,
asked to lay the well at the picture's own size; its numbers (the lift, the rows it calls the middle, the filter)
are the tool's and none is typed here. A picture the record marks `turned` is read lying down, as the tool reads
it (`image`, "its top is its left end"), and the mask is turned back, so that it lies as the file lies.

ONE THING IS DONE TO WHAT THE MEASURE GIVES, and it is a PICK (a second follows): of the well, only the one piece that holds the
middle of the picture is kept. Why: the measure floods the dark floor from the middle and then closes specks with
a filter; where the flood ran out along a hairline of shadow (bar.xp.track: under the stud of its left tip), the
filter cuts the hairline into islands that lie on the rim, not on the floor. An island is not reached from the
middle, so it is no part of the well. Where the measure leaves no island the mask is the measure's, pixel for pixel.
The bounds of the mask (`well`: px in from each side of the picture, as SCHEMA.md l.546 writes them) and the
record's own (`record_well`) are both written; they differ only where an island was dropped.

A SECOND THING IS DONE, and it is a PICK too (the lead's order of Dec 3, 2026, 2:51 PM MT, on the nick the third
screens agent measured in bar.xp.track's mask): a hole one row deep is closed. Why: on the row where the floor
meets the rim's shadow the picture stands at the measure's own line between floor and rim, so the measure takes
that row in runs with holes between them (bar.xp.track, as the file lies: its topmost row, six px under the left
tip), and a fill laid in the mask showed the track through the hole, a dark nick in the fill's edge. A hole is
closed when it lies between two px of the well on one row and the well runs all along it on the row next toward
the middle of the picture (read as the measure reads the picture: lying down, where the record marks it `turned`).
A hole deeper than a row is a thing of the track (bar.health.track: the stud that stands in its well) and stays
out of the mask; and no end of a row is moved: where the measure ends a row, the mask ends it. `closed_px` says
how many px were closed, 0 where the measure left no such hole.

A THIRD THING IS DONE, to the tracks `SHORT_ROW` names and to no other, and it is a PICK too (the lead's yes of
Dec 4, 2026, 4:46 AM MT, row O1019 of the list of what is owed, on the finding of KIT 20's sheet of the HUD's
fills at a whole bar; and the lead's ruling of 5:33 AM MT the same day for bar.boss.track): a short outermost
row is cut from the mask. Why: on bar.xp.track the measure's last row (as the file lies, its bottommost) ends
far short of the row over it at both ends, where every other row of the well's corners steps in by a px or two;
a whole fill laid in the mask ended in a step along its lower edge, one row deep. On bar.boss.track the
measure's first row is a stub of a few px at the left end of the row under it: a fill laid in the mask carried
a speck over its upper edge there. The row is cut whole, so the mask ends on the row next toward the middle,
which is the measure's as it stands. The script cuts only where the named row stands out past the row next
toward the middle at neither end AND steps in from it, both ends together, farther than the row of the other
side steps in from its own neighbour; where it does not, the script stops and says so, so that a track whose
picture changes is not cut by habit. `cut_px` says how many px were cut, 0 for every track that is not named.
What was not asked stays as drawn: no row of another track is cut (bar.health.track's first row stands in a
few px at each end and stays: the lead, the same mail, "a row, not a stub").

THE THREE TILES (KIT 154; the lead's ruling of Dec 10, 2026, 10:57 PM MT, on the kit's sheet of the head
portraits' straight cut on the Loadout's tiles: "RULED ..., A WORKING PICK: B. ... YOURS: the row of the tiles
well shape with its slanted corners (well.art, well.art.chosen, well.art.locked), failing test first, no picture
moved"). The rows `TILES` names get a shape too, `<name>.well.png`, of the tile's own size, so that a picture
laid to cover the tile's well is shown inside the well and not over the rim at the four slanted corners. A tile
is a piece, not a track, and what is done is a PICK in three parts, each read on the picture and none typed:
  1. THE FLOOR is read by the record's same measure. The measure refuses a piece (it asks for two ends and a
     run), so the tile is handed to it as a plate whose two ends are its two halves but for one middle column,
     the least run a plate can have. Islands are dropped and holes
     one row deep closed as on a track; no row is cut.
  2. THE BOX is the row's own `well`, the record's: the shape lies inside it and its bounds ARE it, so the box
     a composer reads does not move. (The measure reads the floor a px or two wider than the record's box on
     some sides, into the rim's shadow: those px are left out.)
  3. THE FOUR CORNERS are cut straight. The slant of each is the slant of the tile's own outline at that
     corner, read on the picture: how far its first row and its first column stand clear from the corner. The
     cut is set as far in as the innermost px of that corner's quarter of the box that the measure does not
     read as floor, so the shape lies wholly on the floor. Why straight and not the measure's own edge: where
     the floor meets the rim's shadow the measure's edge steps in and out by a px or two (well.art.locked, its
     upper left corner), and a portrait cut by it would end in a ragged line; the straight cut leaves a few
     tens of px of floor uncovered along the slants (`left_out_px` counts them with those outside the box).
The script stops where a corner would be cut longer than the tile's own outline is cut there (a thing stands
in the well: not a plain tile), where the shape holds a px the measure does not read as floor, or where its
bounds are not the row's `well`. A tile gets no rim picture and no narrow shape (rims/make.py says why by
name): its own picture is its rim, and nothing of a tile is filled by an amount.

Needs Pillow and numpy. Reads no clock and no random number: the same sources give the same bytes.
"""
import hashlib, io, json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
ROOT = os.path.dirname(os.path.dirname(SRC))
MEASURE = 'research/round7/compose/compose.py'
INDEX = 'wells.json'
# The tracks a short outermost row is cut from, each with the row: `last`, the bottommost row of the well as the
# measure reads the picture (lying down); `first`, the topmost. See the head, A THIRD THING.
SHORT_ROW = {'bar.xp.track': 'last', 'bar.boss.track': 'first'}
# The tiles that get the shape of their well, by the lead's ruling of Dec 10, 2026, 10:57 PM MT. See the head, THE THREE TILES.
TILES = ('well.art', 'well.art.chosen', 'well.art.locked')


def sha256(b):
    return hashlib.sha256(b).hexdigest()


def measure_text(rev):
    """The record's method as it stands at `rev`: from the line that sets its lift to the line before the next method."""
    whole = subprocess.run(['git', '-C', ROOT, 'show', f'{rev}:{MEASURE}'], check=True, capture_output=True).stdout.decode('utf8')
    lines = whole.split('\n')
    first = next((i for i, l in enumerate(lines) if re.match(r'\s+WELL_LIFT\s*=', l)), None)
    start = next((i for i, l in enumerate(lines) if re.match(r'\s+def well\(self, pid, w, h, k\):', l)), None)
    if first is None or start is None or first > start:
        raise SystemExit(f'{MEASURE} at {rev}: no `WELL_LIFT` before a method `well(self, pid, w, h, k)`')
    end = next(i for i in range(start + 1, len(lines)) if re.match(r'\s+def \w+\(', lines[i]))
    return '\n'.join(lines[first:end]).rstrip() + '\n'


def measure_of(text):
    """The method, made to run on one picture: a stand-in for the tool that holds what the method asks of it."""
    scope = {'np': np, 'Image': Image, 'ImageDraw': ImageDraw, 'ImageFilter': ImageFilter, 'LANCZOS': Image.LANCZOS}
    exec('class Tool:\n' + text, scope)
    return scope['Tool']


def read_well(Tool, name, row, picture, short=None):
    """-> (the mask as the file lies, H x W of True where the well is; the record's bounds; the mask's bounds; px of islands dropped; px of holes one row deep closed; px of a short outermost row cut)
    `short`: the tracks a short outermost row is cut from, each with the row; SHORT_ROW where none is given (the
    record's pictures). A picture painted again is read with its own table (assets-src/ui-kit/redrawn/make.py,
    KIT 87): a row that is short on one picture of a track need not be short on another."""
    SHORT_ROW = globals()['SHORT_ROW'] if short is None else short
    tool = Tool()
    lying = picture.transpose(Image.ROTATE_90) if row.get('turned') else picture
    tool.P = {name: row}; tool.cache = {}; tool.image = lambda pid: lying
    sw, sh = lying.size
    laid, box, why = tool.well(name, sw, sh, 1)
    if why:
        raise SystemExit(f'{name}: the record\'s measure does not read its well: {why}')
    well = laid > 0.5      # the measure's own line between in and out: it takes its bounds of the well so
    # The one piece that holds the middle of the picture (flooded by Pillow, four ways, as the measure floods).
    row_mid = np.where(well[sh // 2])[0]
    seed = int(row_mid[np.argmin(np.abs(row_mid - sw // 2))])
    flood = Image.fromarray((well * 255).astype('uint8'), 'L').copy()      # a copy: a picture made of an array may not be written to
    ImageDraw.floodfill(flood, (seed, sh // 2), 128)
    kept = np.asarray(flood) == 128
    dropped = int(well.sum() - kept.sum())
    # A hole one row deep is closed (the second thing done to the measure, see the head): px between two px of
    # the well on one row, with the well all along them on the row next toward the middle.
    whole = kept.copy()
    for y in np.where(kept.any(axis=1))[0]:
        inner = y + 1 if y < sh // 2 else y - 1 if y > sh // 2 else None
        if inner is None:
            continue
        xs = np.where(kept[y])[0]
        for left, right in zip(xs[:-1], xs[1:]):
            if right > left + 1 and kept[inner, left + 1:right].all():
                whole[y, left + 1:right] = True
    closed = int(whole.sum() - kept.sum())
    kept = whole
    # A short outermost row is cut (the third thing done to the measure, see the head): only of a named track.
    cut = 0
    if name in SHORT_ROW:
        ys = np.where(kept.any(axis=1))[0]
        if SHORT_ROW[name] not in ('first', 'last'):
            raise SystemExit(f'{name}: SHORT_ROW names the row {SHORT_ROW[name]!r}, neither `first` nor `last`')
        last = SHORT_ROW[name] == 'last'
        y, inner = (int(ys[-1]), int(ys[-1]) - 1) if last else (int(ys[0]), int(ys[0]) + 1)
        other, other_inner = (int(ys[0]), int(ys[0]) + 1) if last else (int(ys[-1]), int(ys[-1]) - 1)

        def steps(a, b):
            xa, xb = np.where(kept[a])[0], np.where(kept[b])[0]
            return int(xa.min() - xb.min()), int(xb.max() - xa.max())

        (left, right), (o_left, o_right) = steps(y, inner), steps(other, other_inner)
        if not (left >= 0 and right >= 0 and left + right > o_left + o_right):
            raise SystemExit(f'{name}: its {SHORT_ROW[name]} row steps in {left} and {right} px, the other side\'s {o_left} and {o_right}: it is not short, nothing is cut; take the name out of SHORT_ROW')
        cut = int(kept[y].sum())
        kept = kept.copy()
        kept[y] = False

    def bounds(m):
        ys, xs = np.where(m)
        return [int(xs.min()), int(ys.min()), int(sw - 1 - xs.max()), int(sh - 1 - ys.max())]

    out = Image.fromarray(kept)
    if row.get('turned'):
        out = out.transpose(Image.ROTATE_270)
    return np.asarray(out), bounds(well), bounds(kept), dropped, closed, cut


def read_tile(Tool, name, row, picture):
    """-> (the shape as the file lies, H x W of True where the well is; the bounds of the floor as the measure
    reads it; the shape's bounds; px of islands dropped; px of holes one row deep closed; px of the measure's
    floor the shape leaves out; the four corners by name, each [px the outline stands clear along the picture's
    first row, px along its first column, px the shape is cut along the box's row, px along its column]).
    See the head, THE THREE TILES."""
    sw, sh = picture.size
    # 1. The floor, by the record's measure: the tile as a plate whose two ends are its halves but for one column.
    end = (sw - 1) // 2
    floor, _, measured, dropped, closed, _ = read_well(Tool, name, {'kind': 'plate', 'caps': [end, sw - end - 1]}, picture, short={})
    # 2. The box: the row's own well, the record's.
    left, top, right, bottom = row['well']
    box = np.zeros((sh, sw), bool); box[top:sh - bottom, left:sw - right] = True
    inside = floor[top:sh - bottom, left:sw - right]
    h, w = inside.shape
    # The painted px of the tile, as the measure counts a px painted: over half.
    solid = np.asarray(picture)[..., 3] > 127
    ys, xs = np.mgrid[0:h, 0:w]
    shape, corners = np.ones((h, w), bool), {}
    # 3. The four corners, each read with the tile turned so that the corner is its upper left.
    for corner, flip_y, flip_x in (('upper_left', False, False), ('upper_right', False, True), ('lower_left', True, False), ('lower_right', True, True)):
        turn = lambda a: (a[::-1] if flip_y else a)[:, ::-1] if flip_x else (a[::-1] if flip_y else a)
        s, f = turn(solid), turn(inside)
        if not s[0].any() or not s[:, 0].any():
            raise SystemExit(f'{name}: the picture does not reach its own edge at its {corner} corner: the slant of its outline is not read')
        along, down = int(np.argmax(s[0])), int(np.argmax(s[:, 0]))
        if along == 0 or down == 0:
            raise SystemExit(f'{name}: its outline is not cut at its {corner} corner: a tile with a square corner is not shaped by this script')
        oy, ox = np.where(~f[:h // 2, :w // 2])
        if not len(ox):
            raise SystemExit(f'{name}: the floor fills the {corner} corner of its well\'s box: no slanted corner to cut')
        # A px x, y of the box (from this corner) lies on the line of the outline's slant through `reach`.
        reach = int((ox * down + oy * along).max()) + 1
        if reach > along * down:
            raise SystemExit(f'{name}: its {corner} corner would be cut {-(-reach // down)} px along and {-(-reach // along)} px down, longer than the tile\'s own outline is cut there ({along} and {down}): a thing stands in the well, not a plain tile')
        shape &= ~turn(xs * down + ys * along < reach)
        corners[corner] = [along, down, -(-reach // down), -(-reach // along)]
    whole = np.zeros((sh, sw), bool); whole[top:sh - bottom, left:sw - right] = shape
    if (whole & ~floor).any():
        raise SystemExit(f'{name}: the shape holds {int((whole & ~floor).sum())} px the measure does not read as floor')
    ys, xs = np.where(whole)
    own = [int(xs.min()), int(ys.min()), int(sw - 1 - xs.max()), int(sh - 1 - ys.max())]
    if own != list(row['well']):
        raise SystemExit(f'{name}: the shape\'s bounds are {own}, the row\'s well {row["well"]}: the box a composer reads would move')
    return whole, measured, own, dropped, closed, int(floor.sum() - whole.sum()), corners


def png_of(mask):
    """White and whole where the well is; white and clear elsewhere (no dark edge when a scaler mixes the two)."""
    h, w = mask.shape
    a = np.full((h, w, 4), 255, 'uint8'); a[..., 3] = np.where(mask, 255, 0)
    buf = io.BytesIO(); Image.fromarray(a, 'RGBA').save(buf, 'PNG', optimize=False, compress_level=9)
    return buf.getvalue()


def make(text, measure):
    kit = json.load(open(os.path.join(SRC, 'kit.json'), encoding='utf8'))
    Tool = measure_of(text)
    files, rows = {}, {}
    for name in sorted(kit['rows']):
        row = kit['rows'][name]
        if name in TILES:
            if row.get('kind') != 'piece' or row.get('caps') or row.get('turned') or row.get('copy_of') or 'well' not in row or 'original' not in row:
                raise SystemExit(f'{name}: TILES names it, and it is not a piece with a well and a picture of its own')
            original = open(os.path.join(SRC, row['original']), 'rb').read()
            if sha256(original) != row['sha256']:
                raise SystemExit(f'{name}: {row["original"]} is not the file kit.json holds (sha256)')
            mask, measured, own, dropped, closed, left_out, corners = read_tile(Tool, name, row, Image.open(io.BytesIO(original)).convert('RGBA'))
            png = png_of(mask)
            file = f'{name}.well.png'
            files[file] = png
            rows[name] = {'file': f'wells/{file}', 'sha256': sha256(png), 'size': [int(mask.shape[1]), int(mask.shape[0])],
                          'of': row['original'], 'of_sha256': row['sha256'], 'record_well': list(row['well']), 'well': own,
                          'tile': True, 'measured_well': measured, 'corners': corners, 'dropped_px': dropped, 'closed_px': closed, 'cut_px': 0, 'left_out_px': left_out}
            continue
        if row.get('kind') != 'plate' or not row.get('caps') or 'well' not in row or 'original' not in row:
            continue
        original = open(os.path.join(SRC, row['original']), 'rb').read()
        if sha256(original) != row['sha256']:
            raise SystemExit(f'{name}: {row["original"]} is not the file kit.json holds (sha256)')
        mask, record, own, dropped, closed, cut = read_well(Tool, name, row, Image.open(io.BytesIO(original)).convert('RGBA'))
        if record != row['well']:
            raise SystemExit(f'{name}: the measure gives the well {record}, the record\'s row says {row["well"]}: the measure and the row are not of one record')
        png = png_of(mask)
        file = f'{name}.well.png'
        files[file] = png
        rows[name] = {'file': f'wells/{file}', 'sha256': sha256(png), 'size': [int(mask.shape[1]), int(mask.shape[0])],
                      'of': row['original'], 'of_sha256': row['sha256'], 'record_well': record, 'well': own,
                      **({'turned': True} if row.get('turned') else {}), 'dropped_px': dropped, 'closed_px': closed, 'cut_px': cut}
    index = {
        'note': 'Written by `python3 assets-src/ui-kit/wells/make.py`; never by hand. The shape of each track\'s well as a picture of the track picture\'s own size, read by the record\'s own measure (`measure`). `well` and `record_well` are px in from the left, the top, the right and the bottom of the picture as the measure reads it (a `turned` picture lying down); `dropped_px` counts the pixels of the measure\'s well that are not reached from the middle and are left out, `closed_px` the pixels of holes one row deep that are closed, `cut_px` the pixels of a short outermost row cut from the mask of a track make.py names (see make.py). A row with `tile` is one of the three tiles make.py names (its head, THE THREE TILES): its shape is the row\'s own `well` box, the record\'s, less four straight corners; `measured_well` are the bounds of its floor as the measure reads it, `corners` for each corner the px the tile\'s outline stands clear along the picture\'s first row and along its first column, then the px the shape is cut along the box\'s row and along its column, and `left_out_px` the pixels of the measure\'s floor the shape leaves out.',
        'measure': measure,
        'rows': rows,
    }
    for name in TILES:
        if name not in rows:
            raise SystemExit(f'{name}: TILES names it, and kit.json holds no such row')
    files[INDEX] = (json.dumps(index, indent=2) + '\n').encode('utf8')
    return files


def main(argv):
    check = '--check' in argv
    rev = argv[argv.index('--rev') + 1] if '--rev' in argv else 'HEAD'
    index_path = os.path.join(HERE, INDEX)
    if check:
        # The measure wells.json names, read by its own blob: the same text, whatever main holds now.
        held = json.load(open(index_path, encoding='utf8'))['measure']
        whole = subprocess.run(['git', '-C', ROOT, 'cat-file', 'blob', held['blob']], check=True, capture_output=True).stdout.decode('utf8')
        lines = whole.split('\n')
        text = '\n'.join(lines[held['lines'][0] - 1:held['lines'][1]]).rstrip() + '\n'
        if sha256(text.encode('utf8')) != held['sha256']:
            raise SystemExit(f'{MEASURE}: blob {held["blob"]} l.{held["lines"][0]} to l.{held["lines"][1]} is not the text wells.json holds (sha256)')
        measure = held
    else:
        text = measure_text(rev)
        whole = subprocess.run(['git', '-C', ROOT, 'show', f'{rev}:{MEASURE}'], check=True, capture_output=True).stdout.decode('utf8')
        at = whole.index(text.rstrip())
        first = whole.count('\n', 0, at) + 1
        blob = subprocess.run(['git', '-C', ROOT, 'rev-parse', f'{rev}:{MEASURE}'], check=True, capture_output=True).stdout.decode().strip()
        lift = re.search(r'WELL_LIFT\s*=\s*(\d+)', text)
        measure = {'file': MEASURE, 'blob': blob, 'lines': [first, first + text.rstrip().count('\n')], 'sha256': sha256(text.encode('utf8')),
                   'method': 'well', 'lift': int(lift.group(1))}
    files = make(text, measure)
    bad = []
    for file, data in files.items():
        path = os.path.join(HERE, file)
        if check:
            if not os.path.exists(path): bad.append(f'{file} is not there')
            elif open(path, 'rb').read() != data: bad.append(f'{file} is not what the sources give now')
        else:
            open(path, 'wb').write(data)
    if check:
        for f in sorted(os.listdir(HERE)):
            if f.endswith('.png') and f not in files: bad.append(f'{f} is a picture this script did not write')
    rows = json.loads(files[INDEX])['rows']
    for name, r in rows.items():
        print(f'{name}: {r["size"][0]} x {r["size"][1]}, well {r["well"]}' + (', as the record\'s' if r['well'] == r['record_well'] else f', the record\'s {r["record_well"]}') + (f', {r["dropped_px"]} px dropped' if r['dropped_px'] else '') + (f', {r["closed_px"]} px of holes one row deep closed' if r['closed_px'] else '') + (f', {r["cut_px"]} px of a short outermost row cut' if r['cut_px'] else '') + (f', a tile: the floor measured {r["measured_well"]}, {r["left_out_px"]} px of it left out, corners cut {[c[2:] for c in r["corners"].values()]}' if r.get('tile') else ''))
    for b in bad: print('FAULT', b)
    print(f'wells: {len(rows)} masks ({sum(1 for r in rows.values() if r.get("tile"))} of them tiles), measure {measure["file"]} l.{measure["lines"][0]} to l.{measure["lines"][1]} (blob {measure["blob"][:8]}), lift {measure["lift"]}' + (', whole' if check and not bad else ''))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
