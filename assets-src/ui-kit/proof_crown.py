#!/usr/bin/env python3
"""THE LAND VIEW WITH THE CROWN'S GROUND LAID, BESIDE THE LAND VIEW AS IT STANDS (KIT 145, the keeper's row O1425).

NO CODE OF THE PAGE LAYS THE CROWN'S GROUND (the carried files lay the kit's `icon.crown` on the wax `seal`, a
stand-in by their own note; the laying is the screens'), so the stills with the ground are the tool's trial, NOT a
moment of the game: the game's own composer and painter, served from the source, draw the carried file with ONE word
changed: the `part` of the element `seal 10 badge` (`seal`) is answered as a part read beside the register for the
trial alone (tests/world/kit/stills.mjs `--lay`, `--trial`). Its box, its icon and the icon's height stay the file's.

THE TRIAL'S PICTURE is the piece `assets-src/ui-kit/crown/ground.crown.png` made smaller ONCE (Lanczos), as the kit's
step makes a piece smaller (pipeline/art/ui_kit.trim.mjs: to its widest draw), to the widest the box of `seal 10
badge` is drawn in any carried file of the Land view in its family's judged window (READ from the files and the
rules, not typed). It is written under the folder `--lay` names and is never committed. MINE and the sheet's alone.

  python3 assets-src/ui-kit/proof_crown.py --lay out/work
  node tests/world/kit/stills.mjs --source --windows <the windows> --out out/work/stills/crown-today land_view/<moment>
  node tests/world/kit/stills.mjs --source --windows <the windows> --lay out/work/lay_crown.json --trial out/work/trial_crown.json \\
      --out out/work/stills/crown-trial land_view/<moment>
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_crown.py <moment> "<the head, in words>" "<the head, short, for the file's name>"

IT PROVES BEFORE IT WRITES, for each window of the sheet: the two stills DIFFER inside the box of `seal 10 badge` as
far as the window shows it (in how many px), and are EQUAL px for px everywhere outside it (the script refuses a
sheet when a single px outside differs: one word of one element was changed, so nothing else may move). The box is
read from the carried file by name; the px of a unit is the rules' own word for the file's shape. Every px of a still
is the window's own; the cuts above the stills are those px enlarged `LARGER` times with no smoothing, and say so.
Reads no clock and no random number. Needs Pillow and numpy.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402
from proof_fog import shown  # noqa: E402

HERE = Path(__file__).resolve().parent
LAYOUTS = ROOT / 'src/ui/layouts'
SCREEN = 'land_view'
# The windows of the sheet: the still's word (config/showcase.json), the family of the carried file, the name on the sheet.
WINDOWS = [('wide', 'computer', 'THE COMPUTER'), ('phoneUpright', 'upright_phone', 'THE UPRIGHT PHONE')]
STILLS = {'today': ROOT / 'out/work/stills/crown-today', 'trial': ROOT / 'out/work/stills/crown-trial'}
# The element, by the name the carried files give it, the part it names today and the trial's part.
BADGE = 'seal 10 badge'
TODAY = 'seal'
PART = 'ground.crown'
RULES = json.loads((ROOT / 'src/data/ui/rules.json').read_text())
RECORD = json.loads((HERE / 'crown/crown.json').read_text())
SMALLER = 'crown-trial/ground.crown.png'  # the trial's picture, under the folder `--lay` names (never committed)
GAP = 24           # px between two stills of the sheet (MINE, the sheet's alone)
LARGER = 4         # how many times a cut of a still is enlarged, with no smoothing (MINE, the sheet's alone)
AROUND = 1.5       # how much of the still a cut shows around the badge's box, in the box's own sizes (MINE, the sheet's alone)
WIDTH = 2
LIMIT = 3_000_000  # the bytes a proof may weigh (the lead's rule); the sheet is saved at the first of `QUALITIES` that fits
QUALITIES = [90, 85, 80, 75, 70]


def badges():
    """Every carried file of the Land view with the badge: (its path, its elements changed for the trial, the badge's
    width in px of its family's judged window)."""
    found = []
    for path in sorted((LAYOUTS / SCREEN).glob('*.json')):
        layout = json.loads(path.read_text())
        if 'elements' not in layout: continue
        scale = RULES['shapes'][layout['shape']]['px_per_pt']
        wide = []

        def walk(el):
            if el.get('name') == BADGE:
                if el.get('part') != TODAY: raise SystemExit(f'{path.name}: `{BADGE}` names the part {el.get("part")}, not `{TODAY}`: the trial\'s head is no longer true')
                el['part'] = PART
                wide.append(el['box'][WIDTH] * scale)
            for child in el.get('children', []): walk(child)
        for el in layout['elements']: walk(el)
        if wide: found.append((path, layout['elements'], max(wide)))
    return found


def lay(out):
    """The files `stills.mjs --lay` and `--trial` read, and the trial's picture."""
    out = Path(out)
    found = badges()
    widest = max(w for _, _, w in found)
    piece = Image.open(HERE / 'crown' / RECORD['piece']).convert('RGBA')
    size = (int(np.ceil(widest)), int(np.ceil(widest * piece.size[1] / piece.size[0])))
    (out / SMALLER).parent.mkdir(parents=True, exist_ok=True)
    piece.resize(size, Image.LANCZOS).save(out / SMALLER)
    row = {'file': 'trial/ground.crown.png', 'size': list(size), 'frame': {'x': 0, 'y': 0, 'w': size[0], 'h': size[1]}, 'kind': 'piece', 'status': 'not approved',
           'from': str((out / SMALLER).resolve().relative_to(ROOT))}
    (out / 'lay_crown.json').write_text(json.dumps({path.stem: elements for path, elements, _ in found}))
    (out / 'trial_crown.json').write_text(json.dumps({'parts': {PART: row}}))
    print(f'{len(found)} files with `{BADGE}`, its part answered as `{PART}`; drawn {widest:g} px wide at the most; the trial\'s picture {size[0]} x {size[1]} of the piece\'s {piece.size[0]} x {piece.size[1]}')


def proved(moment, window, family):
    """The two stills of a window, the badge's box in px, and what the proof says of them."""
    stills = {k: Image.open(STILLS[k] / SCREEN / f'{moment}_{window}.png').convert('RGB') for k in STILLS}
    if stills['today'].size != stills['trial'].size: raise SystemExit(f'{window}: the stills are of two sizes')
    w, h = stills['today'].size
    layout = json.loads((LAYOUTS / SCREEN / f'{moment}_{family}.json').read_text())
    scale = RULES['shapes'][layout['shape']]['px_per_pt']
    seen = shown(layout, lambda name: name == BADGE)
    if len(seen) != 1: raise SystemExit(f'{window}: the window shows `{BADGE}` {len(seen)} times, not once')
    box = (max(0, int(np.floor(seen[0][0] * scale))), max(0, int(np.floor(seen[0][1] * scale))), min(w, int(np.ceil(seen[0][2] * scale))), min(h, int(np.ceil(seen[0][3] * scale))))
    inside = np.zeros((h, w), dtype=bool)
    inside[box[1]:box[3], box[0]:box[2]] = True
    d = np.abs(np.asarray(stills['today']).astype(np.int16) - np.asarray(stills['trial']).astype(np.int16)).max(axis=2) > 0
    if not (d & inside).any(): raise SystemExit(f'{window}: the two stills are EQUAL inside the badge\'s box: no sheet')
    if (d & ~inside).any(): raise SystemExit(f'{window}: {int((d & ~inside).sum()):,} px differ OUTSIDE the badge\'s box: more than one word moved: no sheet')
    said = f'{w} x {h}: {int((d & inside).sum()):,} of {int(inside.sum()):,} px differ inside the box of `{BADGE}` ({box[2] - box[0]} x {box[3] - box[1]} px at {box[0]}, {box[1]}), 0 of {int((~inside).sum()):,} outside it'
    return stills, box, said


def cut(still, box):
    """A still's px around the badge's box, enlarged with no smoothing."""
    bw, bh = box[2] - box[0], box[3] - box[1]
    x0, y0 = max(0, int(box[0] - AROUND * bw)), max(0, int(box[1] - AROUND * bh))
    x1, y1 = min(still.size[0], int(box[2] + AROUND * bw)), min(still.size[1], int(box[3] + AROUND * bh))
    part = still.crop((x0, y0, x1, y1))
    return part.resize((part.size[0] * LARGER, part.size[1] * LARGER), Image.NEAREST)


def main(moment, head, short):
    seen = [(name, *proved(moment, window, family)) for window, family, name in WINDOWS]
    for name, _, _, said in seen: print(f'{name}, {said}')
    (wide_name, wide, _, _), (tall_name, tall, _, _) = seen
    ww, wh = wide['today'].size
    tw, th = tall['today'].size
    # The cuts: a row of two for each window.
    cuts = [[(f'{name}: {words}, enlarged {LARGER} times, no smoothing', cut(stills[k], box)) for k, words in (('today', 'AS IT STANDS (the wax seal)'), ('trial', 'THE GROUND LAID (the tool\'s trial)'))] for name, stills, box, _ in seen]
    f_title, f_text, f_small = font(34), font(22), font(20)
    width = max(ww, 2 * tw + GAP, *(sum(c.size[0] for _, c in row) + GAP * (len(row) - 1) for row in cuts)) + 2 * PAD
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f, room=width - 2 * PAD):
        lines, line = [], ''
        for word in words.split(' '):
            t = (line + ' ' + word).strip()
            if probe.textlength(t, font=f) <= room or not line: line = t
            else: lines.append(line); line = word
        return lines + [line]
    lines = [(l, f_title, INK) for l in wrapped(f'THE LAND VIEW (the moment "{moment}") AT TRUE SIZE: AS IT STANDS, AND WITH THE CROWN\'S GROUND OF ONE TAKE LAID UNDER THE CROWN OF SEAL 10. NOT APPROVED: a working picture, Brandon has not seen it; nothing is finished before the look sample is approved.', f_title)]
    lines += [(l, f_text, SOFT) for l in wrapped(f'Drawn by the game\'s composer and painter from the source of {head}. THE TOOL\'S TRIAL, NOT A MOMENT OF THE GAME: no code of the page lays the ground (the carried files lay the kit\'s crown on the wax seal, a stand-in by their own note; the laying is the screens\'), so ONE word of the carried file is answered otherwise for the still alone: the part of `{BADGE}`, `{TODAY}`, as the piece crown/ground.crown.png ({RECORD["size"][0]} x {RECORD["size"][1]}, of one take of the model {RECORD["model"]}, its alpha alone set by code) made smaller once to its widest judged draw. Its box, the crown and the crown\'s height stay the file\'s.', f_text)]
    lines += [(l, f_text, SOFT) for l in wrapped('MEASURED by the script before it wrote: ' + '; '.join(f'{name}, {said}' for name, _, _, said in seen) + '.', f_text)]
    foot = wrapped(STATUS, f_small)
    cut_high = sum(30 + max(c.size[1] for _, c in row) + 20 for row in cuts)
    rows = [(f'{wide_name}, {ww} x {wh}: AS IT STANDS', wide['today']), (f'{wide_name}, {ww} x {wh}: THE GROUND LAID (the tool\'s trial)', wide['trial'])]
    height = PAD + sum(48 if f is f_title else 30 for _, f, _ in lines) + 16 + cut_high + len(rows) * (30 + wh + 20) + 30 + th + 20 + len(foot) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
    y += 16
    for row in cuts:
        x = PAD
        for words, c in row:
            dr.text((x, y), words, font=f_small, fill=INK)
            sheet.paste(c, (x, y + 30)); dr.rectangle([x - 1, y + 29, x + c.size[0], y + 30 + c.size[1]], outline=RULE)
            x += c.size[0] + GAP
        y += 30 + max(c.size[1] for _, c in row) + 20
    for words, still in rows:
        dr.text((PAD, y), words, font=f_small, fill=INK); y += 30
        sheet.paste(still, (PAD, y)); dr.rectangle([PAD - 1, y - 1, PAD + ww, y + wh], outline=RULE); y += wh + 20
    for i, (words, still) in enumerate(((f'{tall_name}, {tw} x {th}: AS IT STANDS', tall['today']), (f'{tall_name}, {tw} x {th}: THE GROUND LAID (the tool\'s trial)', tall['trial']))):
        x = PAD + i * (tw + GAP)
        dr.text((x, y), words, font=f_small, fill=INK)
        sheet.paste(still, (x, y + 30)); dr.rectangle([x - 1, y + 29, x + tw, y + 30 + th], outline=RULE)
    y += 30 + th + 20
    for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the Land view as it stands and with the crown\'s ground of one take laid under the crown of seal 10, computer and upright phone at true size, {moment}, not approved, {short} - {width}x{height}.webp'
    for quality in QUALITIES:
        sheet.save(out, 'WEBP', quality=quality, method=6)
        if out.stat().st_size <= LIMIT: break
    else: raise SystemExit(f'{out.name}: over {LIMIT:,} B at every quality tried')
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B at quality {quality}')


if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == '--lay': lay(sys.argv[2])
    elif len(sys.argv) == 4: main(sys.argv[1], sys.argv[2], sys.argv[3])
    else: raise SystemExit(__doc__)
