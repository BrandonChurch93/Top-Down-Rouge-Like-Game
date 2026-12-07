#!/usr/bin/env python3
"""The kit's plates made taller of their own px, and the rooms of the words laid on them: KIT 47, the two-line
warning plate `banner.danger.tall` and the `words` of both warning plates (words.json, written by hand).

    python3 assets-src/ui-kit/tall/make.py            writes the taller pictures; exit 1 on a fault of the words
    python3 assets-src/ui-kit/tall/make.py --check    writes nothing; exit 1 when a picture is not what the kept
                                                      plate gives now, or a number of words.json does not hold

THE ORDER (the lead, Dec 5, 2026, 7:55 PM MT): "a taller plate of the same family for each of the two files, made
by the kits own composer from the KEPT plates pieces (corners, studs, edges, the red field), no new painting if
the pieces allow it ... its record names the rooms: the names room for TWO lines at the names full size, and the
kind words room wide enough for the longest kind word of the data at the size BOSS has today, the hairlines moved
out to it." His ruling of 8:26 PM MT, after his look at the sheet (proof_warning_tall.py): "(a) YES one taller
picture of 240 px for the four windows; (b) YES banner.danger.tall, bound like the kept plate".

WHAT IS DONE TO THE KEPT PLATE, and nothing else (`taller`). NOTHING IS GENERATED, PAINTED OR STRETCHED. The
plate's picture (the row `of` of kit.json, its original under original/, which stays as it came) is read row by
row. Its four studs are found (`studs`: the gold of each at the least level of green at which the four stand
alone inside the field, and the 1 px dark line round it). The band of rows that hold nothing but the two edges
and the field is found between them (`band`). Rows of the band's middle are laid in until the picture is `high`
(words.json): the walk goes down the band and up again, so every row laid in lies beside the row it lay beside in
the plate, or beside itself, and no seam is cut. So the head down to the band and the foot from the band are the
plate's own px where they stood, the foot lower by the rows laid in; every column keeps its place, so the plate's
caps are the kept plate's.

WHAT IS HELD OF words.json, in both ways of running (each a fault, exit 1):
  the studs   the boxes of the one-line row are those read on the plate; the taller row's are the same, the lower
              two lower by the rows laid in;
  the name    its sides stand a stud's far edge and half a stud more inside the plate, or further; both rows have
              the same sides and the same head;
  the kind    its room begins where the name's ends, or lower; both rows have the same sides;
  the layouts in every carried layout of the warning (src/ui/layouts/boss_warning/, every family, every Text size),
              at the scale the one-line plate is drawn at there (its box's height over the plate's): a name on two
              lines is fitted to its room's height, so that room is as high as its `lines` lines at full size; words
              are centred on their room's middle (the third screens helper's rule, his mail of Dec 5, 2026, 8:12 PM
              MT: "a word on ONE line is judged by its WIDTH only and centred on its room's middle; a line box
              taller than its room neither shrinks nor fails"), so the name's lines and the kind word's line, each
              centred on its room, lie inside the picture and the name's end over the head of the kind word's; the
              longest kind word of the data (src/data/text.json, every text `run.boss.kind_...`) at the kind word's
              full size is no wider than the kind word's room on that layout's plate; and a rule of the layout's
              length and gap, set outside the kind word's room, ends inside the name's side;
  the caps    the bind's caps (binds.json) are the kept plate's.
A word's width is the face's own advances and the style's tracking (the kit's face, src/data/ui/styles.json), in
px of the judged window of the layout's family (config/showcase.json). Reads no clock and no random number.
Needs Pillow, numpy and scipy.
"""
import io
import json
import math
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFont
from scipy import ndimage

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import ribbon  # noqa: E402  (this folder's: the tall chest ribbon, KIT 71)
SRC = HERE.parent
ROOT = SRC.parents[1]
WORDS = HERE / 'words.json'
LAYOUTS = ROOT / 'src/ui/layouts/boss_warning'
# The judged windows (config/showcase.json) by the family of layouts each is given.
WINDOW_OF = {'computer': 'wide', 'ipad': 'ipad', 'sideways_phone': 'phoneSideways', 'upright_phone': 'phoneUpright'}
# The elements of a warning's layout, by their names.
PLATE, NAME, KIND, RULE = 'boss warning banner', 'boss name in capitals', 'boss kind', 'rule before the kind word'
KIND_KEYS = 'run.boss.kind_'   # every kind word of the data is a text of this start
# The plate's own measures, read on its px: what is field (red well over green and blue) and from where gold is sought.
SOLID, FIELD_RED, FIELD_OTHER, GOLD_FROM = 250, 60, 32, 45
# A room holds a line as high as itself to a rounding of the layouts' half units.
ROUNDING = 1e-6

kit = json.loads((SRC / 'kit.json').read_text())


def kept(of):
    # KIT 105. The plate a taller one is made of is the KEPT plate: where the kit's row of that name is cut anew of
    # the record's picture (binds.json `cut_anew_of_the_record`, pipeline/art/ui_kit.mjs CUT_ANEW; the name plate
    # of the boss's bar with a larger lit face), what the record's row held stands in the row as `record_row`, and
    # the taller plate stays made of that (the lead's word of Dec 7, 2026, 10:43 AM MT: "plate.boss_name.tall stays
    # as it is").
    row = kit['rows'][of]
    return row.get('record_row', row)

styles = json.loads((ROOT / 'src/data/ui/styles.json').read_text())
texts = json.loads((ROOT / 'src/data/text.json').read_text())
judged = json.loads((ROOT / 'config/showcase.json').read_text())['windows']
FACE = str(SRC / kit['fonts']['display']['file'])


def field(im):
    a = np.asarray(im).astype(int)
    return (a[..., 3] > SOLID) & (a[..., 0] >= FIELD_RED) & (a[..., 1] < FIELD_OTHER) & (a[..., 2] < FIELD_OTHER)


def studs(im):
    """The four studs' boxes [x, y, w, h], upper left, upper right, lower left, lower right: the gold of each at
    the least level of green at which the four stand alone inside the field (no gold of the frame joined to one),
    and the 1 px dark line round it."""
    a = np.asarray(im).astype(int)
    high, wide = a.shape[:2]
    # the field's own rectangle: the columns and the rows that are field for more than half their length
    f = field(im)
    cols, rws = np.where(f.mean(axis=0) > 0.5)[0], np.where(f.mean(axis=1) > 0.5)[0]
    x0, x1, y0, y1 = cols.min(), cols.max(), rws.min(), rws.max()
    for level in range(GOLD_FROM, 256):
        lab, _ = ndimage.label((a[..., 3] > SOLID) & (a[..., 1] >= level))
        found = []
        for box in ndimage.find_objects(lab):
            ys, xs = box
            w, h = xs.stop - xs.start, ys.stop - ys.start
            # a stud: a small round thing, wholly inside the field and off its middle column and row
            if xs.start > x0 and xs.stop <= x1 and ys.start > y0 and ys.stop <= y1 and w < wide / 20 and h < high / 4 and w > 2 * h / 3 and h > 2 * w / 3 and w * h > (high / 12) ** 2 and (xs.stop < wide / 2 or xs.start > wide / 2) and (ys.stop < high / 2 or ys.start > high / 2):
                found.append([int(xs.start) - 1, int(ys.start) - 1, w + 2, h + 2])
        if len(found) == 4:
            found.sort(key=lambda b: (b[1] > high / 2, b[0] > wide / 2))
            return found, level
    raise SystemExit('tall: the plate shows no four studs')


def band(im, found):
    """The rows that hold nothing but the two edges and the field: the longest run of them from under the upper
    studs to over the lower studs. A row is of the band where no px between the studs' columns, and none of the
    upper studs' own columns (their shade falls under them), is not field."""
    f = field(im)
    left = max(b[0] + b[2] for b in found if b[0] < im.width / 2)
    right = min(b[0] for b in found if b[0] > im.width / 2)
    inner = max(left, im.width - right)
    clear = [bool(f[y, inner:im.width - inner].all()) and all(bool(f[y, b[0]:b[0] + b[2]].all()) for b in found[:2]) for y in range(im.height)]
    top = max(b[1] + b[3] for b in found if b[1] < im.height / 2)
    low = min(b[1] for b in found if b[1] > im.height / 2)
    best, run = [], []
    for y in range(top, low):
        if clear[y]: run.append(y)
        else:
            if len(run) > len(best): best = run
            run = []
    if len(run) > len(best): best = run
    if not best: raise SystemExit('tall: no row between the studs is field alone')
    return best[0], best[-1]


def taller(im, high, found):
    """The plate with rows of its own band laid in until it is `high`: the walk goes down the band's middle and up
    again, so each row lies beside its own neighbour (or itself). Returns the picture and the walk's measures."""
    more = high - im.height
    first, last = band(im, found)
    half = more // 2
    if more <= 0 or half > last - first: raise SystemExit(f'tall: {more} rows more do not come of a band of {last - first + 1} rows walked twice')
    lo = first + (last - first - half) // 2
    hi = lo + half
    walk = list(range(0, hi + 1)) + list(range(hi - 1, lo - 1, -1)) + ([lo] if more % 2 else []) + list(range(lo + 1, hi + 1)) + list(range(hi + 1, im.height))
    if len(walk) != high: raise SystemExit('tall: the walk is not the height asked')
    return Image.fromarray(np.asarray(im)[walk]), {'band': [first, last], 'walked': [lo, hi], 'more': more}


def png(im):
    out = io.BytesIO()
    im.save(out, 'PNG', optimize=False, compress_level=9)
    return out.getvalue()


def kind_words():
    out = []
    def walk(n):
        if isinstance(n, dict):
            for k, v in n.items():
                if isinstance(v, str) and k.startswith(KIND_KEYS): out.append(v)
                else: walk(v)
    walk(texts)
    if not out: raise SystemExit(f'tall: src/data/text.json holds no text {KIND_KEYS}...')
    return sorted(set(out))


def wide_of(words, size, style):
    """A line's width by the face's own advances and the style's tracking."""
    f = ImageFont.truetype(FACE, size)
    f.set_variation_by_axes([styles['styles'][style]['weight']])
    return f.getlength(words) + styles['styles'][style].get('tracking_em', 0) * size * len(words)


def layouts():
    """Every carried layout of the warning: its file, the px of its family's judged window for a unit, its elements."""
    out = []
    for path in sorted(LAYOUTS.glob('*.json')):
        lay = json.loads(path.read_text())
        family = next((f for f in sorted(WINDOW_OF, key=len, reverse=True) if f'_{f}' in path.stem), None)
        if family is None: raise SystemExit(f'tall: {path.name} is of no family of the judged windows')
        ground = lay['elements'][0]
        if ground['box'][:2] != [0, 0]: raise SystemExit(f'tall: {path.name}: its first element is not the field')
        el = {}
        for name in (PLATE, NAME, KIND, RULE):
            found = [e for e in lay['elements'] if e.get('name') == name]
            if len(found) != 1: raise SystemExit(f'tall: {path.name} holds {len(found)} elements named {name}')
            el[name] = found[0]
        out.append({'file': path.name, 'px': judged[WINDOW_OF[family]]['width'] / ground['box'][2], **el})
    if not out: raise SystemExit('tall: no carried layout of the warning')
    return out


def held(name, row, of, im, found, more, lays, faults):
    """What is held of a row's words (see the head of this file). `im` the row's own picture, `found` its studs."""
    fault = lambda why: faults.append(f'{name}: {why}')
    w = row['words']
    if w['studs'] != found: fault(f'words.json says its studs are {w["studs"]}, and the picture reads {found}')
    wide, high = im.size
    left = max(b[0] + b[2] + b[2] / 2 for b in found if b[0] < wide / 2)
    right = max(wide - b[0] + b[2] / 2 for b in found if b[0] > wide / 2)
    if w['name'][0] < left or w['name'][2] < right: fault(f'its name\'s sides {w["name"][0]} and {w["name"][2]} are not half a stud clear of the studs ({left:g} and {right:g})')
    if w['kind'][1] < high - w['name'][3]: fault(f'its kind word\'s room begins at {w["kind"][1]}, over the name\'s end at {high - w["name"][3]:g}')
    for room in (w['name'], w['kind']):
        if not (room[0] + room[2] < wide and room[1] + room[3] < high and min(room) >= 0): fault(f'its room {room} leaves nothing of the picture')
    longest = None
    for lay in lays:
        plate, nm, kd, rl = (lay[n] for n in (PLATE, NAME, KIND, RULE))
        if plate.get('part') != of: fault(f'{lay["file"]}: the banner is {plate.get("part")}, not {of}'); continue
        s = plate['box'][3] / (high - more)           # units of the layout to a px of the picture: the one-line plate's scale
        line = nm['box'][3] / nm['lines']
        kind_line = kd['box'][3]
        name_room = (high - w['name'][1] - w['name'][3]) * s
        # a name on more lines than one is fitted to its room's height: the room holds its lines at full size
        if w['lines'] > 1 and name_room + ROUNDING < w['lines'] * line: fault(f'{lay["file"]}: its name\'s room is {name_room:g} high for {w["lines"]} lines of {line:g}')
        # words are centred on their room's middle (the helper's rule; a line box taller than its room neither shrinks
        # nor fails): the name's lines and the kind word's line, so centred, lie inside the picture, the name's over the kind's
        name_mid, kind_mid = (w['name'][1] + high - w['name'][3]) / 2 * s, (w['kind'][1] + high - w['kind'][3]) / 2 * s
        if name_mid - w['lines'] * line / 2 < -ROUNDING: fault(f'{lay["file"]}: its name\'s lines, centred on their room, begin {w["lines"] * line / 2 - name_mid:g} over the picture\'s head')
        if name_mid + w['lines'] * line / 2 > kind_mid - kind_line / 2 + ROUNDING: fault(f'{lay["file"]}: its name\'s lines end at {name_mid + w["lines"] * line / 2:g}, under the head of the kind word\'s line at {kind_mid - kind_line / 2:g}')
        if kind_mid + kind_line / 2 > high * s + ROUNDING: fault(f'{lay["file"]}: its kind word\'s line ends at {kind_mid + kind_line / 2:g}, under the picture\'s foot at {high * s:g}')
        # the longest kind word of the data at full size, in px of the window, against the room on this layout's plate
        size = kd['size'] * lay['px']
        need = max(wide_of(word, size, kd['style']) for word in kind_words())
        room = (plate['box'][2] - (w['kind'][0] + w['kind'][2]) * s) * lay['px']
        if room < need: fault(f'{lay["file"]}: its kind word\'s room is {room:.1f} px wide for the longest kind word\'s {need:.1f}')
        if longest is None or room - need < longest[0]: longest = (room - need, lay['file'], room, need)
        # a rule of the layout's length and gap outside the kind word's room ends inside the name's side
        reach = (kd['box'][0] - rl['box'][0]) / s
        if w['kind'][0] - reach < w['name'][0] or w['kind'][2] - reach < w['name'][2]: fault(f'{lay["file"]}: a rule and its gap, {reach:.1f} px of the picture, outside the kind word\'s room reach past the name\'s side')
    return longest


# ---------------------------------------------------------------------------------------------------------------
# KIT 53: THE TWO-LINE NAME PLATE OF A BOSS, `plate.boss_name.tall` (the lead's rule of Dec 6, 2026, 1:50 AM MT,
# point 4: "No ink on a border: a name too long for its plate goes to a smaller size down to the kit's least size or
# to a plate made for two lines, never over the rim"; the kit builder's table of 2:04 AM, row (a), and the lead's
# word of 2:05 AM: "KIT 53's TABLE STANDS"). The kept plate `plate.boss_name` has ONE stud at each end, at the
# middle of its height, and each stud's shade falls into the lower corner's bevel: no row under a stud is field
# alone, so rows cannot be laid in under the studs as `taller` lays them. What is done instead (`taller_moved`),
# NOTHING GENERATED, PAINTED OR STRETCHED, every px a px of the kept plate:
#   1. rows of the plate's ONE row over the studs that is field and straight sides alone (`moved.row`) are laid in
#      under that row, half of the rows asked; so the head stands as it stood and the row lies beside itself;
#   2. the other half are laid in under the last row of the straight sides (`moved.foot`): that row, with the
#      columns of each stud's shade (`moved.stud`, mirrored for the right end) taken from `moved.row`, where the
#      field is clean; so the foot stands as it stood, lower by the rows laid in;
#   3. each stud's shade under the foot row (`moved.shade`, rows of the lower bevel's corner) goes with its stud:
#      its px are laid under the stud where they lay, and where they stood the same columns of `moved.row` stand.
# So both studs stand at the middle of the taller plate's height with their whole shade, and the corner under each
# is field. What is HELD (a fault, exit 1): every px of the taller picture outside the two shade boxes is the px of
# the same column of a row of the kept plate; where a moved box meets the field laid beside it, no px differs from
# its neighbour by more than SEAM levels (measured and printed); the studs are read at the middle of both heights;
# and the name's room (words.json) holds two lines of the name at its full size on every carried layout of the
# boss's bar where a name of that layout does not hold on one line of its box (the face's own advances).
BAR_LAYOUTS = ROOT / 'src/ui/layouts/boss_bar'
BAR_PLATE, BAR_NAME = 'boss name plate', 'boss name'
# A seam: the most levels (of 255, any channel) a px laid in may differ from the px it comes to lie beside.
SEAM = 12
# Gold of a stud on the dark field: red well over blue, and light.
STUD_RED_OVER_BLUE, STUD_LIGHT = 40, 45


def studs_two(im):
    """The two studs of a plate with one at each end: the gold things that stand free in the dark field."""
    a = np.asarray(im).astype(int)
    gold = (a[..., 3] > SOLID) & (a[..., 0] - a[..., 2] > STUD_RED_OVER_BLUE) & (a[..., :3].sum(2) / 3 > STUD_LIGHT)
    labels, n = ndimage.label(gold)
    found = []
    for ys, xs in ndimage.find_objects(labels):
        w, h = xs.stop - xs.start, ys.stop - ys.start
        if w < im.height / 2 and h < im.height / 2 and w > im.height / 6 and h > im.height / 6 and w > 2 * h / 3 and h > 2 * w / 3 and im.height / 3 < (ys.start + ys.stop) / 2 < 2 * im.height / 3:
            found.append([int(xs.start) - 1, int(ys.start) - 1, w + 2, h + 2])
    if len(found) != 2: raise SystemExit(f'tall: the plate shows {len(found)} free studs, not two')
    found.sort()
    return found


def zones_of(wide, moved):
    """The columns of the three zones: the ends (each end's rim and bevel), the field far from the studs, and the
    studs' own between them."""
    x = np.arange(wide)
    ends = (x < moved['ends']) | (x >= wide - moved['ends'])
    far = (x >= moved['far']) & (x < wide - moved['far'])
    return ends, far, ~ends & ~far


def taller_moved(im, high, moved):
    """The plate `high` px high with its two studs at the middle (see the head of this part). Returns the picture
    and its measures: the rows laid in, the greatest seam, the picture before the shades were laid under the studs."""
    a = np.asarray(im)
    wide, more = im.width, high - im.height
    if more <= 0 or more % 2: raise SystemExit(f'tall: {more} rows more are no even number of rows from 2')
    half, row, side, foot = more // 2, moved['row'], moved['side'], moved['foot']
    mirror = lambda b: [wide - b[0] - b[2], b[1], b[2], b[3]]
    stud = [moved['stud'], mirror(moved['stud'])]
    shade = [b for box in moved['shade'] for b in (box, mirror(box))]
    if not row < side < foot: raise SystemExit('tall: the clean row, the first row of the straight sides and the foot row do not stand in that order')
    for b in stud:
        if b[1] != row + 1 or b[1] + b[3] - 1 != foot or b[0] != moved['ends'] and b[0] + b[2] != wide - moved['ends']: raise SystemExit('tall: a stud\'s box does not stand from under the clean row to the foot row, from the end\'s zone')
    if moved['stud'][0] + moved['stud'][2] != moved['far']: raise SystemExit('tall: the stud\'s box does not end where the far field begins')
    for b in shade:
        if b[1] <= foot or b[0] < moved['ends'] or b[0] + b[2] > wide - moved['ends']: raise SystemExit('tall: a shade\'s box does not lie under the foot row, between the ends')
    ends, far, near = zones_of(wide, moved)
    # the far field's rows laid in: a walk up from the row and down again to it, so each lies beside its neighbour or itself
    up = [row - k for k in range((half + 1) // 2)]
    upper = (up + up[::-1])[:half] if half % 2 == 0 else (up + up[-2::-1])
    down = [foot - k for k in range((half + 1) // 2)]
    lower = (down + down[::-1])[:half] if half % 2 == 0 else (down + down[-2::-1])
    if len(upper) != half or len(lower) != half: raise SystemExit('tall: the far field\'s walk is not half the rows asked')
    out = np.zeros((high, wide, a.shape[2]), a.dtype)
    # the ends: the head down to the first straight row, that row `half` times, on to the foot row, that row `half` times, the foot
    rows_ends = list(range(0, side + 1)) + [side] * half + list(range(side + 1, foot + 1)) + [foot] * half + list(range(foot + 1, im.height))
    out[:, ends] = a[rows_ends][:, ends]
    # the far field: the head down to the clean row, the walk, on to the foot row, the walk, the foot
    rows_far = list(range(0, row + 1)) + upper + list(range(row + 1, foot + 1)) + lower + list(range(foot + 1, im.height))
    out[:, far] = a[rows_far][:, far]
    # the studs' own: the head down to the clean row, that row `half` times, on to the foot row, the clean row
    # `half` times, the foot with the clean row's px where the stud's shade stood
    rows_near = list(range(0, row + 1)) + [row] * half + list(range(row + 1, foot + 1)) + [row] * half + list(range(foot + 1, im.height))
    out[:, near] = a[rows_near][:, near]
    for b in shade: out[b[1] + more:b[1] + more + b[3], b[0]:b[0] + b[2]] = a[row, b[0]:b[0] + b[2]][None]
    plain = out.copy()                                  # before the shades are laid under their studs
    for b in shade: out[b[1] + half:b[1] + half + b[3], b[0]:b[0] + b[2]] = a[b[1]:b[1] + b[3], b[0]:b[0] + b[2]]
    # the seams, a px against the px it has come to lie beside: across, where two zones meet, in every row from the
    # clean row down to the last row a shade stood in; and round every shade's box, where it lies and where it stood
    o = out.astype(int)
    last = max(b[1] + b[3] for b in shade) + more
    seam = 0
    for x in (moved['ends'], moved['far'], wide - moved['far'], wide - moved['ends']):
        seam = max(seam, int(np.abs(o[row:last + 1, x - 1, :3] - o[row:last + 1, x, :3]).max() - np.abs(a[row:foot + 1, x - 1, :3].astype(int) - a[row:foot + 1, x, :3].astype(int)).max()))
    def edge(x0, y0, x1, y1):
        nonlocal seam
        for ya, yb in ((y0 - 1, y0), (y1 - 1, y1)): seam = max(seam, int(np.abs(o[ya, x0:x1, :3] - o[yb, x0:x1, :3]).max()))
        for xa, xb in ((x0 - 1, x0), (x1 - 1, x1)): seam = max(seam, int(np.abs(o[y0:y1, xa, :3] - o[y0:y1, xb, :3]).max()))
    for b in shade: edge(b[0], b[1] + more, b[0] + b[2], b[1] + more + b[3])
    under = max(b[1] + b[3] for b in shade) + half      # the row under the lowest shade where it lies now
    for b in stud: seam = max(seam, int(np.abs(o[under - 1, b[0]:b[0] + b[2], :3] - o[under, b[0]:b[0] + b[2], :3]).max()))
    return Image.fromarray(out), {'more': more, 'half': half, 'seam': seam, 'plain': plain, 'zones': (ends, far, near), 'walk': [upper[-1 if half % 2 else (half - 1) // 2], row]}


def text_of(key, vars_):
    def find(n):
        if isinstance(n, dict):
            if isinstance(n.get(key), str): return n[key]
            for v in n.values():
                got = find(v)
                if got is not None: return got
        return None
    words = find(texts)
    if words is None: raise SystemExit(f'tall: src/data/text.json holds no text {key}')
    for k, v in (vars_ or {}).items(): words = words.replace('{' + k + '}', str(v))
    return words


def held_name(name, row, of, tall, found, faults):
    """What is held of the taller name plate's words: the studs, the name's sides, and its room on the layouts."""
    fault = lambda why: faults.append(f'{name}: {why}')
    w = row['words']
    if w['studs'] != found: fault(f'words.json says its studs are {w["studs"]}, and the picture reads {found}')
    wide, high = tall.size
    for b in found:
        if abs(b[1] + b[3] / 2 - high / 2) > 1: fault(f'a stud\'s middle stands at {b[1] + b[3] / 2:g}, not at the middle of {high}')
    left = max(b[0] + b[2] + b[2] / 2 for b in found if b[0] < wide / 2)
    right = max(wide - b[0] + b[2] / 2 for b in found if b[0] > wide / 2)
    if w['name'][0] < left or w['name'][2] < right: fault(f'its name\'s sides {w["name"][0]} and {w["name"][2]} are not half a stud clear of the studs ({left:g} and {right:g})')
    room_px = high - w['name'][1] - w['name'][3]
    tight, two = None, 0
    for path in sorted(BAR_LAYOUTS.glob('*.json')):
        lay = json.loads(path.read_text())
        plates = [e for e in lay['elements'] if e.get('name') == BAR_PLATE and e.get('part') == of]
        names = [e for e in lay['elements'] if e.get('name') == BAR_NAME]
        if len(plates) != 1 or len(names) != 1: continue
        plate, nm = plates[0], names[0]
        lines = nm.get('lines', 1)
        if lines < w['lines']: continue
        words = text_of(nm['text_key'], nm.get('vars')) if 'text_key' in nm else nm.get('text', '')
        if wide_of(words, nm['size'], nm['style']) <= nm['box'][2]: continue      # holds on one line of its box
        two += 1
        s = plate['box'][3] / (high - row['high'] + kept(of)['size'][1])   # units of the layout to a px: the one-line plate's scale
        line = nm['box'][3] / lines
        room = room_px * s
        if room + ROUNDING < w['lines'] * line: fault(f'{path.name}: its name\'s room is {room:g} high for {w["lines"]} lines of {line:g}')
        if tight is None or room - w['lines'] * line < tight[0]: tight = (room - w['lines'] * line, path.name, room, w['lines'] * line, words)
    if two == 0: fault('no carried layout of the boss\'s bar holds a name that takes two lines')
    return tight, two


def main_moved(name, row, words, binds, check, faults):
    of = row['of']
    base = kept(of)
    im = Image.open(SRC / base['original']).convert('RGBA')
    if list(im.size) != base['size']: faults.append(f'{of}: its original is not of the size kit.json says')
    one = studs_two(im)
    tall, walk = taller_moved(im, row['high'], row['moved'])
    a, t, plain = np.asarray(im), np.asarray(tall), walk['plain']
    # every px outside the moved shades is the px of the same column of a row of the kept plate, but for the columns
    # of the stud's and the shade's boxes in the rows laid in and where the shade stood, which are the clean row's
    ends, far, near = walk['zones']
    for zone, cols in (('the ends', ends), ('the far field', far)):
        if not all(any((plain[y][cols] == a[k][cols]).all() for k in range(im.height)) for y in range(tall.height)): faults.append(f'{name}: in {zone} a row of the picture is no row of {base["original"]}')
    clean = a[row['moved']['row']]
    if not all(any(((plain[y][near] == a[k][near]) | (plain[y][near] == clean[near])).all() for k in range(im.height)) for y in range(tall.height)): faults.append(f'{name}: in the studs\' columns a px is neither its row\'s nor the clean row\'s')
    if not (t == plain).all(-1)[:, ~near].all(): faults.append(f'{name}: a shade was laid outside the studs\' columns')
    if walk['seam'] > SEAM: faults.append(f'{name}: a moved box meets the field with a step of {walk["seam"]} levels, over {SEAM}')
    data = png(tall)
    path = HERE / f'{name}.png'
    if check:
        if not path.exists() or path.read_bytes() != data: faults.append(f'{name}.png is not what {base["original"]} gives now')
    else: path.write_bytes(data)
    found = studs_two(tall)
    if [[b[0], b[1] + walk['half'], b[2], b[3]] for b in one] != found: faults.append(f'{name}: its studs {found} are not the kept plate\'s {one}, lower by {walk["half"]}')
    tight, two = held_name(name, row, of, tall, found, faults)
    bind = binds.get(name)
    if bind is not None and bind.get('caps') != base['caps']: faults.append(f'{name}: binds.json says its caps are {bind.get("caps")}, and {of}\'s are {base["caps"]}')
    if row['words'].get('one_line') != im.height: faults.append(f'{name}: words.json says the one-line plate is {row["words"].get("one_line")} px high at this picture\'s scale, and it is {im.height}')
    print(f'tall: {name}.png {tall.width} x {tall.height} from {base["original"]} ({im.width} x {im.height}): {walk["more"]} rows of its own laid in, {walk["half"]} under row {row["moved"]["row"]} (at the ends under row {row["moved"]["side"]}; in the far field a walk of the rows {walk["walk"][0]} to {walk["walk"][1]} and back) and {walk["half"]} under row {row["moved"]["foot"]}; the studs at {found}; the greatest seam {walk["seam"]} levels of 255 (at most {SEAM}); {len(data)} B')
    if tight: print(f'tall: {name}: {row["words"]["lines"]} lines; name {row["words"]["name"]}; {two} carried layouts of the boss\'s bar hold a name that takes two lines; the room nearest its lines on {tight[1]} ("{tight[4]}"): {tight[2]:.2f} for {tight[3]:.2f}')


def main():
    check = '--check' in sys.argv[1:]
    words = json.loads(WORDS.read_text())['rows']
    binds = json.loads((SRC / 'binds.json').read_text())['rows']
    lays = layouts()
    faults, made = [], 0
    for name, row in words.items():
        of = row.get('of')
        if of is None: continue
        if 'moved' in row: main_moved(name, row, words, binds, check, faults); made += 1; continue
        base = kept(of)
        if 'words' not in words.get(of, {}) or words[of]['words'].get('taller') != name: faults.append(f'{of}: words.json does not name {name} as its taller plate')
        im = Image.open(SRC / base['original']).convert('RGBA')
        found, level = studs(im)
        tall, walk = taller(im, row['high'], found)
        a, t = np.asarray(im), np.asarray(tall)
        if not all(any((t[y] == a[k]).all() for k in range(im.height)) for y in range(tall.height)): faults.append(f'{name}: a row of the picture is no row of {base["original"]}')
        data = png(tall)
        path = HERE / f'{name}.png'
        if check:
            if not path.exists() or path.read_bytes() != data: faults.append(f'{name}.png is not what {base["original"]} gives now')
        else: path.write_bytes(data)
        made += 1
        print(f'tall: {name}.png {tall.width} x {tall.height} from {base["original"]} ({im.width} x {im.height}): {walk["more"]} rows of its own laid in, the rows {walk["walked"][0]} to {walk["walked"][1]} of the band {walk["band"][0]} to {walk["band"][1]} walked down and up; its studs read from green {level}')
        tall_studs = [[b[0], b[1] + (walk['more'] if b[1] > im.height / 2 else 0), b[2], b[3]] for b in found]
        for nm, r, pic, st, more in ((of, words[of], im, found, 0), (name, row, tall, tall_studs, walk['more'])):
            tight = held(nm, r, of, pic, st, more, lays, faults)
            if tight: print(f'tall: {nm}: {r["words"]["lines"]} lines; name {r["words"]["name"]}, kind {r["words"]["kind"]}; held on {len(lays)} layouts; the kind word\'s room nearest its longest word on {tight[1]}: {tight[2]:.1f} px for {tight[3]:.1f}')
        one, two = words[of]['words'], row['words']
        if one['name'][:3] != two['name'][:3] or [one['kind'][0], one['kind'][2]] != [two['kind'][0], two['kind'][2]]: faults.append(f'{name}: its rooms have not the sides and the head of {of}\'s')
        bind = binds.get(name)
        if bind is not None and bind.get('caps') != base['caps']: faults.append(f'{name}: binds.json says its caps are {bind.get("caps")}, and {of}\'s are {base["caps"]}')
    # KIT 71: the tall chest ribbon (ribbon.py, ribbon.json), made of the kept ribbon's own px by pieces moved and cut.
    made += ribbon.main(check, faults, binds)
    for f in faults: print(f'tall: FAULT {f}')
    print(f'tall: {made} {"checked" if check else "made"}, {len(faults)} faults')
    sys.exit(1 if faults else 0)


if __name__ == '__main__': main()
