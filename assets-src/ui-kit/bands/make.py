#!/usr/bin/env python3
"""How far a frame's painted band reaches in from its edge, AS DRAWN: for every frame of kit.json, four numbers
in pt in the order left, top, right, bottom, written to bands.json in this folder. The kit's script
(pipeline/art/ui_kit.mjs) puts them on the frame's row of the register as `band_pt`, so that what a frame holds
starts inside its band (the lead's order of Dec 3, 2026, 3:35 PM MT, and its ruling of 3:44 PM MT: "THE BAND IS
AS DRAWN, not the record's function's figure ... band_pt is a list of four numbers in pt in the order left, top,
right, bottom"; asked by the third screens agent, whose painter reads it).

    python3 assets-src/ui-kit/bands/make.py                      writes bands.json
    python3 assets-src/ui-kit/bands/make.py --rev <commit>       the commit the record's walk is read from; with
                                                                 no word, HEAD, the commit the seat stands on
                                                                 (KIT 195, row O2899: the PICK at `take` of
                                                                 pipeline/art/ui_kit.mjs)
    python3 assets-src/ui-kit/bands/make.py --check              writes nothing; exit 1 when bands.json is not
                                                                 what the frames' pictures and the walk it names
                                                                 give now

THE REACH is read on the frame's cut picture (the file kit.json names, held to its sha256): from the middle of
each edge inward, on the picture's middle row (left, right) and its middle column (top, bottom), to where the
piece is clear. The walk is not written here: it is the record's own, the function `reach` inside `band_pt` of
research/round7/compose/dk/widgets.py, whose text is read from git (research/ is never checked out) and run as
it stands; how faint a px counts as clear and how many clear px in a row end the band are its numbers, and
none is typed here. The clear margin outside the band is counted in: the reach is the band's inner edge, in px
from the picture's edge.

THE SCALE is the one a frame is drawn at, not the record's function's: one px of the picture is the row's
`slice_pt` over its TOP slice in pt (the record's lay.py l.359 and the screens' painter scale a frame so; the
record's function divides by the mean of the four slices and understates a frame whose slices differ: the
lead's ruling). `band_pt` is the reach times that, rounded to the hundredth of a pt.

A FRAME THAT CANNOT BE READ (its middle is painted, so the walk finds no clear px on a side) names a band only
where the record's own row says one (the record's key of a frame with a painted face, widgets.py: "a frame with
a painted face says its band itself"): four times that number, `from` "record". Where the record says none, NO
band is written: `band_pt` null, `from` "none", and the kit's script puts no band_pt, band_px or band_from on
the row, so that a reader takes the record's floor inset as it did before there was a band (KIT 14; the lead's
ruling of Dec 3, 2026, 5:36 PM MT: "a number that is not the band as drawn is not written"). KIT 13 wrote the
row's `slice_pt` there, as the record's function has it; that is the corner the frame is cut by, not its band
as drawn (box.block: slice_pt 5, its rim and gold line end at 2.5 pt on the picture).

A FRAME RULED TO NAME NO BAND (RULED_NONE below) names none though its row of the record says one: the record's
number there is not the band as drawn. The list holds names and the words of each ruling, no number; the index
says it of the row (`ruled`) and whole (`ruled_none`), and the record's own row is let be.

Needs Pillow. Reads no clock and no random number: the same sources give the same bytes.
"""
import hashlib, io, json, os, re, subprocess, sys, textwrap
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
ROOT = os.path.dirname(os.path.dirname(SRC))
MEASURE = 'research/round7/compose/dk/widgets.py'
INDEX = 'bands.json'
SIDES = ['left', 'top', 'right', 'bottom']
# The frames that name no band though the record's row says one, each with its ruling. A frame is put here by a
# ruling alone, never to make a test green.
RULED_NONE = {
    'plate.row': 'The lead, Dec 3, 2026, 6:48 PM MT: "plate.row names no band". Its band_pt of the record is the inner edge of its gold line, not where its face begins: measured on the picture at 400 percent (work/reports/kit_builder.md, "plate.row: which line is the band"). A reader finds nothing of a band on the row and holds what it lays as composed.',
}


def sha256(b):
    return hashlib.sha256(b).hexdigest()


def walk_text(whole, where):
    """-> (the record's walk as it stands: `def reach(line):` inside `def band_pt(pid):`, to its last line; its first and last line, from 1)"""
    lines = whole.split('\n')
    outer = next((i for i, l in enumerate(lines) if re.match(r'def band_pt\(pid\):', l)), None)
    if outer is None:
        raise SystemExit(f'{where}: no function `band_pt(pid)`')
    after = next((i for i in range(outer + 1, len(lines)) if re.match(r'\S', lines[i])), len(lines))
    first = next((i for i in range(outer, after) if re.match(r'\s+def reach\(line\):', lines[i])), None)
    if first is None:
        raise SystemExit(f'{where}: no walk `reach(line)` inside `band_pt(pid)`')
    indent = len(lines[first]) - len(lines[first].lstrip())
    last = first
    for i in range(first + 1, after):
        if lines[i].strip() and len(lines[i]) - len(lines[i].lstrip()) <= indent:
            break
        if lines[i].strip():
            last = i
    return '\n'.join(lines[first:last + 1]) + '\n', [first + 1, last + 1]


def walk_of(text):
    scope = {}
    exec(textwrap.dedent(text), scope)
    return scope['reach']


def read_reach(reach, picture):
    """-> the four reaches in px, in the order of SIDES; None for a side on which the walk finds no clear px"""
    a = picture.getchannel('A'); wd, ht = a.size; px = a.load()
    row = [px[x, ht // 2] for x in range(wd)]; col = [px[wd // 2, y] for y in range(ht)]
    return [reach(row), reach(col), reach(row[::-1]), reach(col[::-1])]


def make(text, measure):
    kit = json.load(open(os.path.join(SRC, 'kit.json'), encoding='utf8'))
    reach = walk_of(text)
    rows = {}
    for name in sorted(kit['rows']):
        row = kit['rows'][name]
        if row.get('kind') != 'frame' or 'original' not in row:
            continue
        slice_pt, top = row.get('slice_pt'), (row.get('slice') or {}).get('top')
        if not (isinstance(slice_pt, (int, float)) and slice_pt > 0 and isinstance(top, int) and top > 0):
            raise SystemExit(f'{name}: a frame with no slice_pt or no top slice in kit.json')
        original = open(os.path.join(SRC, row['original']), 'rb').read()
        if sha256(original) != row['sha256']:
            raise SystemExit(f'{name}: {row["original"]} is not the file kit.json holds (sha256)')
        picture = Image.open(io.BytesIO(original)).convert('RGBA')
        got = read_reach(reach, picture)
        out = {'of': row['original'], 'of_sha256': row['sha256'], 'size': list(picture.size), 'slice_pt': slice_pt, 'top': top}
        if all(g is not None for g in got):
            out.update({'px': got, 'band_pt': [round(g * slice_pt / top, 2) for g in got], 'from': 'picture'})
        else:
            said = row.get('band_pt')
            if said is not None and not (isinstance(said, (int, float)) and said > 0):
                raise SystemExit(f'{name}: its band_pt in the record is no one number over 0: {said!r}')
            if name in RULED_NONE:
                if said is None:
                    raise SystemExit(f'{name}: ruled to name no band, and the record says none of it: take it out of RULED_NONE')
                said = None
            out.update({'px': None, 'unread': [s for s, g in zip(SIDES, got) if g is None], 'band_pt': [said] * 4 if said is not None else None, 'from': 'record' if said is not None else 'none'})
            if name in RULED_NONE:
                out['ruled'] = RULED_NONE[name]
        if name in RULED_NONE and 'ruled' not in out:
            raise SystemExit(f'{name}: ruled to name no band, and its picture is read: take it out of RULED_NONE')
        rows[name] = out
    index = {
        'note': 'Written by `python3 assets-src/ui-kit/bands/make.py`; never by hand. How far each frame\'s painted band reaches in from its edge, as drawn: `px` is the reach on the frame\'s cut picture (`of`) from the middle of each edge inward to where the piece is clear, read by the record\'s own walk (`measure`), in the order left, top, right, bottom; `band_pt` is that times `slice_pt` over `top` (the frame\'s top slice: the scale a frame is drawn at). A frame whose middle is painted cannot be read (`px` null, `unread` the sides with no clear px): its `band_pt` is four times the row\'s own band_pt in the record where the record says one (`from` "record"), and null where it says none (`from` "none"): no number that is not the band as drawn is written, and the register\'s row then names no band. A frame ruled to name no band though the record says one is listed under `ruled_none` with its ruling and carries it as `ruled`: `from` "none" as well. See make.py.',
        'measure': measure,
        'order': SIDES,
        'ruled_none': {name: RULED_NONE[name] for name in sorted(RULED_NONE)},
        'rows': rows,
    }
    for name in RULED_NONE:
        if name not in rows:
            raise SystemExit(f'RULED_NONE names {name}, no frame of kit.json with a picture')
    return (json.dumps(index, indent=2) + '\n').encode('utf8')


def main(argv):
    check = '--check' in argv
    rev = argv[argv.index('--rev') + 1] if '--rev' in argv else 'HEAD'
    index_path = os.path.join(HERE, INDEX)
    if check:
        # The walk bands.json names, read by its own blob: the same text, whatever main holds now.
        held = json.load(open(index_path, encoding='utf8'))['measure']
        whole = subprocess.run(['git', '-C', ROOT, 'cat-file', 'blob', held['blob']], check=True, capture_output=True).stdout.decode('utf8')
        text, lines = walk_text(whole, f'{MEASURE} (blob {held["blob"]})')
        if lines != held['lines'] or sha256(text.encode('utf8')) != held['sha256']:
            raise SystemExit(f'{MEASURE}: blob {held["blob"]} l.{held["lines"][0]} to l.{held["lines"][1]} is not the text bands.json holds (sha256)')
        measure = held
    else:
        whole = subprocess.run(['git', '-C', ROOT, 'show', f'{rev}:{MEASURE}'], check=True, capture_output=True).stdout.decode('utf8')
        text, lines = walk_text(whole, f'{MEASURE} at {rev}')
        blob = subprocess.run(['git', '-C', ROOT, 'rev-parse', f'{rev}:{MEASURE}'], check=True, capture_output=True).stdout.decode().strip()
        measure = {'file': MEASURE, 'blob': blob, 'lines': lines, 'sha256': sha256(text.encode('utf8')), 'function': 'band_pt', 'walk': 'reach'}
    data = make(text, measure)
    bad = []
    if check:
        if not os.path.exists(index_path): bad.append(f'{INDEX} is not there')
        elif open(index_path, 'rb').read() != data: bad.append(f'{INDEX} is not what the sources give now')
    else:
        open(index_path, 'wb').write(data)
    rows = json.loads(data)['rows']
    print('part: reach in px left top right bottom; slice_pt; top slice; band_pt left top right bottom')
    for name, r in rows.items():
        px = ' '.join(str(v) for v in r['px']) if r['px'] else f'not read ({", ".join(r["unread"])}: no clear px, its middle is painted)'
        band = ' '.join(str(v) for v in r['band_pt']) if r['band_pt'] else 'none named'
        print(f'{name}: {px}; {r["slice_pt"]}; {r["top"]}; {band}' + (' (kept: the record\'s own band_pt)' if r['from'] == 'record' else ' (ruled: the record\'s band_pt is not the band as drawn)' if r.get('ruled') else ''))
    for b in bad: print('FAULT', b)
    read = sum(1 for r in rows.values() if r['from'] == 'picture')
    none = sum(1 for r in rows.values() if r['from'] == 'none')
    print(f'bands: {len(rows)} frames, {read} read on their pictures, {len(rows) - read} not read ({none} of them name no band); walk {measure["file"]} l.{measure["lines"][0]} to l.{measure["lines"][1]} (blob {measure["blob"][:8]})' + (', whole' if check and not bad else ''))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
