#!/usr/bin/env python3
"""THE FLOOR STAYS UNDER ITS FRAME (KIT 112): for every frame of kit.json that has a floor of its own, how far in
from the frame's edge its floor must begin so that none of it stands OUTSIDE the frame's outline as drawn,
written to floors.json in this folder. The kit's script (pipeline/art/ui_kit.mjs) puts the number of a CURED
frame on its row of the register as `floor_inset_pt`, in the place of the record's.

    python3 assets-src/ui-kit/floors/make.py            writes floors.json
    python3 assets-src/ui-kit/floors/make.py --check    writes nothing; exit 1 when floors.json is not what the
                                                        frames' pictures, kit.json and the bands' index give now

WHY. The screens' painter lays a floor as a RECTANGLE, `floor_inset_pt` in from the frame's outer edge on every
side (src/ui/kit-register.ts `floorOf`, src/ui/paint.ts `floor`). A frame whose corners are cut in (a notch)
is clear there deeper than the record's inset, so the rectangle's four corners stand outside the outline: on
card.frame.default the light parchment shows as four tan squares on the dark ground, on every card of the Level
up hand, in every window (SEEN by the sheets builder at the film's wide window, his mail of Dec 7, 2026,
7:45 PM MT; MEASURED here on the picture and on stills of the four judged windows, the report's KIT 112).

THE MEASURE, on the frame's cut picture (the file kit.json names, held to its sha256):
  OUTSIDE is every px clearer than CLEAR_UNDER that is joined, side to side, to a clear px of the picture's own
  border: what lies outside the frame's outline. (The clear middle of a hollow frame is not joined to the border
  and is not counted: that is where the floor belongs.)
  `shows_px`: the px of OUTSIDE whose middle lies inside the floor's rectangle at the RECORD'S inset
  (`record_pt` times the top slice over `slice_pt`: the scale a frame is drawn at, as the bands' maker has it).
  `least_px`: the least whole number of px in from the nearest edge at which no px of OUTSIDE lies inside the
  rectangle; `least_pt` is that in pt, rounded UP to the hundredth so that the px is reached.
  `band_px`: the least of the frame's four reaches of its band (bands/bands.json), where its picture could be
  read: a floor that begins at `least_px` still lies under the band on every side only where it is less.

WHAT IS WRITTEN ON THE REGISTER. A frame whose floor shows nowhere keeps the record's number (`from` "record").
A frame whose floor shows is in ONE of the two lists below, or this script stops:
  CURED: the row's `floor_inset_pt` is `least_pt` (`from` "picture"). Nothing else of the row moves: the soft
  dark edge keeps its width and goes in with the floor.
  LEFT: the record's number stays, with the reason in words (`left`); the count is held by the index, so it can
  not grow unseen.
Neither list holds a number.

CLEAR_UNDER is this tool's own measure and no number of the game: half of the full alpha. PICK (KIT 112): a px
of the frame's edge that is half painted or more hides the floor well enough that no light fringe was seen on
the stills at 800 percent; card.frame.default reads the same `least_px` at a tenth of that and at 250.

Needs Pillow. Reads no clock and no random number: the same sources give the same bytes.
"""
import hashlib, io, json, math, os, sys
from collections import deque
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
INDEX = 'floors.json'
BANDS = 'bands/bands.json'
CLEAR_UNDER = 128
# A frame is put in one of these two by its reason in words; no number stands here.
CURED = {
    'card.frame.default': 'PICK of the kit builder (KIT 112), NOT APPROVED until the lead has looked at its sheet: the parchment is light and the ground behind a card is dark, so its four corners outside the cut corners of the frame are seen on every card of the Level up hand, which a player meets at the first level gained. Easy to undo: this one line, then this script and `node pipeline/art/ui_kit.mjs`.',
}
LEFT = {
    'card.frame.evolved': 'Not moved (KIT 112): its edge is a soft glow, so its outline is no hard line and the measure counts the glow\'s own px; its floor is the dark iron, and its screens are evolution and fusion. LOOKED AT by the kit builder alone (KIT 113, Dec 7, 2026; the sentence of KIT 112 that the kit\'s stills tool does not draw these screens was wrong) on stills of evolution_m3 and fusion_m3, the computer at 600 percent and of evolution_m3 the upright phone at 300: nothing of the floor seen outside the frame. The row\'s status is `fault` already and its picture is owed again; the floor is measured anew with that picture.',
    'field.text': 'Not moved (KIT 112): its middle is painted, so its flat fill lies under the face and is seen only in the cut corners, a near-black on dark panels of a menu (import_save). LOOKED AT by the kit builder alone (KIT 113, Dec 7, 2026) on stills of import_save/paste_empty, the computer at 600 percent and the upright phone at 1000: nothing of the floor seen outside the frame. Its row names no band, so a reader takes the floor\'s inset for the band (src/ui/kit-register.ts `frameIn`): the number is not moved without the composer\'s keeper.',
}


def sha256(b):
    return hashlib.sha256(b).hexdigest()


def outside(picture):
    """-> the px clearer than CLEAR_UNDER joined to a clear px of the picture's border, as a list of (x, y)"""
    a = picture.getchannel('A'); wd, ht = a.size; px = a.load()
    seen = bytearray(wd * ht); queue = deque()
    def start(x, y):
        if px[x, y] < CLEAR_UNDER and not seen[y * wd + x]:
            seen[y * wd + x] = 1; queue.append((x, y))
    for x in range(wd): start(x, 0); start(x, ht - 1)
    for y in range(ht): start(0, y); start(wd - 1, y)
    out = []
    while queue:
        x, y = queue.popleft(); out.append((x, y))
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < wd and 0 <= ny < ht: start(nx, ny)
    return out


def make():
    kit = json.load(open(os.path.join(SRC, 'kit.json'), encoding='utf8'))
    bands = json.load(open(os.path.join(SRC, BANDS), encoding='utf8'))['rows']
    rows = {}
    for name in sorted(kit['rows']):
        row = kit['rows'][name]
        floor = row.get('floor', row.get('floor_fill'))
        if row.get('kind') != 'frame' or 'original' not in row or floor is None or 'floor_inset_pt' not in row:
            continue
        slice_pt, top, record = row.get('slice_pt'), (row.get('slice') or {}).get('top'), row['floor_inset_pt']
        if not (isinstance(slice_pt, (int, float)) and slice_pt > 0 and isinstance(top, int) and top > 0):
            raise SystemExit(f'{name}: a frame with no slice_pt or no top slice in kit.json')
        if not (isinstance(record, (int, float)) and record >= 0):
            raise SystemExit(f'{name}: its floor_inset_pt in the record is no number: {record!r}')
        original = open(os.path.join(SRC, row['original']), 'rb').read()
        if sha256(original) != row['sha256']:
            raise SystemExit(f'{name}: {row["original"]} is not the file kit.json holds (sha256)')
        picture = Image.open(io.BytesIO(original)).convert('RGBA'); wd, ht = picture.size
        out_px = outside(picture)
        at = record * top / slice_pt
        shows = sum(1 for x, y in out_px if at <= x + 0.5 <= wd - at and at <= y + 0.5 <= ht - at)
        least = max((min(x, y, wd - 1 - x, ht - 1 - y) + 1 for x, y in out_px), default=0)
        least_pt = math.ceil(least * slice_pt / top * 100 - 1e-9) / 100
        band = bands.get(name, {}).get('px')
        out = {'of': row['original'], 'of_sha256': row['sha256'], 'size': [wd, ht], 'slice_pt': slice_pt, 'top': top, 'floor': floor,
               'record_pt': record, 'shows_px': shows, 'least_px': least, 'least_pt': least_pt, 'band_px': min(band) if band else None}
        if shows == 0:
            if name in CURED or name in LEFT:
                raise SystemExit(f'{name}: its floor shows nowhere outside its outline at the record\'s inset: take it out of the list')
            out.update({'floor_inset_pt': record, 'from': 'record'})
        elif name in CURED:
            if name in LEFT:
                raise SystemExit(f'{name}: in both lists')
            if out['band_px'] is None or least >= out['band_px']:
                raise SystemExit(f'{name}: a floor that begins {least} px in would not lie under the band on every side (the band\'s least reach: {out["band_px"]} px): not to be cured by the inset')
            out.update({'floor_inset_pt': least_pt, 'from': 'picture', 'cured': CURED[name]})
        elif name in LEFT:
            out.update({'floor_inset_pt': record, 'from': 'record', 'left': LEFT[name]})
        else:
            raise SystemExit(f'{name}: {shows} px of its floor stand outside its outline at the record\'s inset of {record} pt (none at {least_pt} pt), and it is in neither list: cure it or leave it with a reason')
        rows[name] = out
    for name in list(CURED) + list(LEFT):
        if name not in rows:
            raise SystemExit(f'the lists name {name}, no frame of kit.json with a picture and a floor')
    index = {
        'note': 'Written by `python3 assets-src/ui-kit/floors/make.py`; never by hand. For every frame of kit.json with a floor of its own: `shows_px`, the px outside the frame\'s outline (clearer than `clear_under`, joined to a clear px of the picture\'s border) that lie inside the floor\'s rectangle at the record\'s inset `record_pt`, on the frame\'s cut picture (`of`); `least_px`, the least whole px in from the nearest edge at which none does, and `least_pt`, that in pt at `slice_pt` over `top`, rounded up to the hundredth; `band_px`, the least reach of the frame\'s band (bands/bands.json), null where it could not be read. `floor_inset_pt` is what the register\'s row holds: the record\'s (`from` "record"), or `least_pt` where the frame is cured (`from` "picture", `cured` the reason). A frame whose floor shows and is not cured says why (`left`). See make.py.',
        'clear_under': CLEAR_UNDER,
        'rows': rows,
    }
    return (json.dumps(index, indent=2) + '\n').encode('utf8')


def main(argv):
    check = '--check' in argv
    index_path = os.path.join(HERE, INDEX)
    data = make()
    bad = []
    if check:
        if not os.path.exists(index_path): bad.append(f'{INDEX} is not there')
        elif open(index_path, 'rb').read() != data: bad.append(f'{INDEX} is not what the sources give now')
    else:
        open(index_path, 'wb').write(data)
    rows = json.loads(data)['rows']
    print('part: px of the floor outside the outline at the record\'s inset; the record\'s pt; the least px and pt that hide it; the band\'s least px; what the register holds')
    for name, r in rows.items():
        print(f'{name}: {r["shows_px"]}; {r["record_pt"]}; {r["least_px"]} px, {r["least_pt"]} pt; {r["band_px"] if r["band_px"] is not None else "not read"}; {r["floor_inset_pt"]} pt ({"CURED, from the picture" if r["from"] == "picture" else "LEFT, the record\'s" if "left" in r else "the record\'s"})')
    for b in bad: print('FAULT', b)
    cured = sum(1 for r in rows.values() if r['from'] == 'picture'); left = sum(1 for r in rows.values() if 'left' in r)
    print(f'floors: {len(rows)} frames with a floor, {cured} cured from the picture, {left} left with a reason, {len(rows) - cured - left} whose floor shows nowhere outside the outline' + (f'; {len(bad)} faults' if bad else ', whole' if check else ', written'))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
