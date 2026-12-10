#!/usr/bin/env python3
"""The Title's lettering, BRANDON'S PICK (take 1) MADE READY FOR THE FOUR WINDOWS (the lead's order gp5 of Dec 9,
2026, 5:27 PM MT): four cuts on clear ground, one a window family, their record, and one sheet.

    python3 "references/working/Dusk Knight - Working - Title lettering DUSK KNIGHT - take 1 cut.py" cuts
    node tests/world/kit/stills.mjs title/first_ride
    node tests/world/kit/stills.mjs --without "lettering word,lettering divider,lettering crest" title/first_ride
        (then its four pictures copied to out/work/title-lettering/without-three/)
    node tests/world/kit/stills.mjs --without "lettering word" title/first_ride
    python3 "references/working/Dusk Knight - Working - Title lettering DUSK KNIGHT - take 1 cut.py" sheet "<head and the main under it>"

NOTHING IS BOUND AND NOTHING IS LAID IN THE GAME. `cuts` writes four PNG files and one record beside this script;
`sheet` writes one JPEG beside it. Neither writes under src/, public/ or assets-src/. The take is opened to read and
held to its sha256; it is never saved again.

THE NAMES (the screens app builder's word of Dec 9, 2026, 5:30 PM MT: "YOUR PICK STANDS"): `art.title.lettering.<family>`,
beside `art.title.<family>` and `art.title.rider` of src/app/title-art.ts. The rows of the kit and public/assets/ are
the kit builder's; the laying is the screens app builder's.

A CUT (PICKS of mine, rule 24, each said in the record):
  what is cut     the take's px of alpha SOFT or more, in one box: the letters with their soft edge WHOLE. What the
                  box leaves out is counted and its greatest alpha is held to be under SOFT.
  how large       as large as fits the FREE BAND of the layout's box `lettering word` (the box less the rows the
                  crest's box above or the divider's box below lies on: the screens app builder's ruling for the
                  upright phone's overlap), at the px of the family's judged window. THE WHOLE CUT lies in the band,
                  its soft edge too, so that no px of the lettering lies on the crest's or the divider's rows.
  how it is made  smaller in ONE step from the take's own px (colour weighed by alpha, as the sheet of the three
                  takes was laid), never larger, no px painted or mended.
  where it lies   centred in the band, on whole px of the judged window; given as left, top, width, height from the
                  corner of the box `lettering word`, in the layout's own units. EVERY layout file of the family
                  that holds the three boxes is read and held to give the same band inside the word's box.
WHAT IS READ, none of it typed: the windows (config/showcase.json), the families' units (src/data/ui/rules.json),
the boxes by name (src/ui/layouts/title/*.json), the take's file, sha256 and model (the script of the three takes,
beside this one). Needs Pillow and numpy. Reads no clock and no random number: a second run writes the same bytes.
"""
import glob, hashlib, importlib.util, io, json, os, subprocess, sys
import numpy as np
import PIL
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
NAME = 'Dusk Knight - Working - Title lettering DUSK KNIGHT'
_spec = importlib.util.spec_from_file_location('lay', os.path.join(HERE, f'{NAME} - lay.py'))
lay = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(lay)

PICKED = 1                                  # the take Brandon picked
ROW = 'art.title.lettering'                 # the rows' name; a family's is ROW.<family>
RECORD = os.path.join(HERE, f'{NAME} - take {PICKED} cuts.json')
THREE = os.path.join(ROOT, 'out', 'work', 'title-lettering', 'without-three')
PICK_WORDS = ('Brandon\'s pick: take 1, the capitals of one height. His words in Partner\'s chat, Dec 9, 2026, 5:23 PM MT, whole: "Go with your recommendations all around." '
              'Relayed by Partner at 5:25 PM MT and by the lead at 5:27 PM MT (gp5); the lead\'s recommendation was take 1.')
# the script's own (alpha of a picture, shares and px of the sheet; none of the game's)
SOFT = 2               # a take's px of this alpha or more are cut: the letters and their soft edge
SHARE = 3              # the whole windows are shown one px for every SHARE by SHARE
NOISE = 1              # two stills of one moment, one from the built page and one from the page served from the source, may differ this much of 255 in a px
PAD, GAP, LEAD, LINE = 36, 28, 34, 28
QUALITY, HEAVY = 92, 3_000_000


def sha(data):
    return hashlib.sha256(data).hexdigest()


def families():
    """Each family with its judged window: the window of the config whose px are one whole number of the family's units."""
    windows = {k: v for k, v in json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows'].items() if isinstance(v, dict)}
    out = {}
    for family, shape in lay.RULES['shapes'].items():
        fits = [(k, w['width'] / shape['pt'][0]) for k, w in windows.items() if w['width'] * shape['pt'][1] == w['height'] * shape['pt'][0]]
        if len(fits) != 1 or fits[0][1] != shape['px_per_pt'] or fits[0][1] != int(fits[0][1]):
            raise SystemExit(f'{family}: not one judged window of a whole number of px a unit: {fits}')
        out[family] = {'window': fits[0][0], 'window_px': [windows[fits[0][0]]['width'], windows[fits[0][0]]['height']], 'px_per_unit': int(fits[0][1])}
    if sorted(o['window'] for o in out.values()) != sorted(windows):
        raise SystemExit('a judged window is no family\'s')
    return out


def band_of(family):
    """The free band inside the word's box (left, top, right, bottom from its corner, in units), the word's box size, and how many layout files hold it: every one the same."""
    seen, files = set(), 0
    for path in sorted(glob.glob(os.path.join(ROOT, 'src', 'ui', 'layouts', 'title', '*.json'))):
        layout = json.load(open(path))
        if layout.get('shape') != family:
            continue
        found = {}

        def walk(o, ox, oy):
            if isinstance(o, list):
                for x in o:
                    walk(x, ox, oy)
            elif isinstance(o, dict):
                x, y = ox, oy
                if isinstance(o.get('box'), list):
                    x, y = ox + o['box'][0], oy + o['box'][1]
                    if o.get('name') in (lay.WORD, lay.CREST, lay.DIVIDER):
                        if o['name'] in found:
                            raise SystemExit(f'{path}: two elements are named {o["name"]}')
                        found[o['name']] = (x, y, x + o['box'][2], y + o['box'][3])
                for child in o.get('children', []):
                    walk(child, x, y)

        walk(layout['elements'], 0, 0)
        if not found:
            continue
        if len(found) != 3:
            raise SystemExit(f'{path}: holds some of the lettering\'s three boxes and not all')
        word, crest, divider = found[lay.WORD], found[lay.CREST], found[lay.DIVIDER]
        top = max(word[1], crest[3]) if crest[1] < word[1] else word[1]
        bottom = min(word[3], divider[1]) if divider[3] > word[3] else word[3]
        seen.add((0.0, top - word[1], word[2] - word[0], bottom - word[1], word[2] - word[0], word[3] - word[1]))
        files += 1
    if len(seen) != 1:
        raise SystemExit(f'{family}: the layout files do not give one band inside the word\'s box: {sorted(seen)}')
    b = seen.pop()
    return {'band': b[:4], 'word': b[4:], 'files': files}


def window(key):
    """A judged window: the game's still, the same with the word left out, the word's box and its free band in px, the tile's cut.
    As `window` of the script of the three takes, but for one thing: the two stills are held to differ by MORE than NOISE
    about the word's box alone, and the px that differ by NOISE or less elsewhere are counted and said (the still is the
    built page's, the one without the word is the page's served from the source)."""
    still = Image.open(os.path.join(lay.STILLS, f'{lay.MOMENT}_{key}.png')).convert('RGB')
    bare = Image.open(os.path.join(lay.BARE, f'{lay.MOMENT}_{key}.png')).convert('RGB')
    if still.size != bare.size:
        raise SystemExit(f'{key}: the two stills are not one size')
    family = json.load(open(os.path.join(lay.STILLS, f'{lay.MOMENT}_{key}.controls.json')))['family']
    s = still.width / lay.RULES['shapes'][family]['pt'][0]
    b = {k: tuple(v * s for v in box) for k, box in lay.boxes(family).items()}
    word, crest, divider = b[lay.WORD], b[lay.CREST], b[lay.DIVIDER]
    top = max(word[1], crest[3]) if crest[1] < word[1] else word[1]
    bottom = min(word[3], divider[1]) if divider[3] > word[3] else word[3]
    band = (int(np.ceil(word[0] - 1e-9)), int(np.ceil(top - 1e-9)), int(np.floor(word[2] + 1e-9)), int(np.floor(bottom + 1e-9)))
    apart = np.abs(np.array(still, dtype=np.int16) - np.array(bare, dtype=np.int16)).max(axis=2)
    ys, xs = np.where(apart > NOISE)
    if len(ys) == 0:
        raise SystemExit(f'{key}: the two stills do not differ: the word was not left out')
    about = lay.ABOUT_SHARE * (word[3] - word[1])
    if xs.min() < word[0] - about or xs.max() > word[2] + about or ys.min() < word[1] - about or ys.max() > word[3] + about:
        raise SystemExit(f'{key}: the two stills differ outside the word\'s box: {xs.min()},{ys.min()} to {xs.max()},{ys.max()}')
    faint = (apart > 0) & (apart <= NOISE)
    faint[max(0, int(word[1] - about)):int(word[3] + about) + 1, max(0, int(word[0] - about)):int(word[2] + about) + 1] = False
    around = lay.ROUND_SHARE * (word[3] - word[1])
    cut = (max(0, round(min(word[0], crest[0], divider[0]) - around)), max(0, round(crest[1] - around)),
           min(still.width, round(max(word[2], crest[2], divider[2]) + around)), min(still.height, round(divider[3] + around)))
    return {'key': key, 'family': family, 'still': still, 'bare': bare, 'px_per_unit': s, 'band': band, 'cut': cut, 'noise_px_elsewhere': int(faint.sum())}


def the_take():
    t = next(t for t in lay.TAKES if t['n'] == PICKED)
    data = open(os.path.join(HERE, t['file']), 'rb').read()
    if sha(data) != t['sha256']:
        raise SystemExit(f'{t["file"]}: not the file the tool gave')
    im = Image.open(io.BytesIO(data))
    if im.mode != 'RGBA':
        raise SystemExit(f'{t["file"]}: no clear ground')
    alpha = np.array(im)[:, :, 3]
    box_of = lambda least: (lambda ys, xs: (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))(*np.where(alpha >= least))
    cut, letters = box_of(SOFT), box_of(lay.SOLID)
    outside = alpha.copy()
    outside[cut[1]:cut[3], cut[0]:cut[2]] = 0
    if int(outside.max()) >= SOFT:
        raise SystemExit('the cut leaves out a px it should hold')
    return t, im.crop(cut), {'file': t['file'], 'sha256': t['sha256'], 'model': t['model'], 'size': list(im.size), 'cut_box': list(cut), 'letters_box': list(letters),
                             'left_out': {'px_not_clear': int((outside > 0).sum()), 'greatest_alpha': int(outside.max())}}


def cuts():
    t, picture, take = the_take()
    cw, ch = picture.size
    record = {
        'what': 'The Title\'s painted lettering made ready for the four window families: four cuts of take 1 on clear ground. NOT BOUND and NOT LAID IN THE GAME.',
        'pick': PICK_WORDS,
        'names': f'{ROW}.<family>, the screens app builder\'s word of Dec 9, 2026, 5:30 PM MT; the rows of the kit and public/assets/ are the kit builder\'s, the hold `menus` as the paintings\'.',
        'how': 'Each cut: the take\'s px of alpha `soft` or more in one box (the letters with their soft edge whole), made smaller in one step, never larger, no px painted or mended, as large as fits the '
               'free band of the layout\'s box `lettering word` at `px_per_unit`, the px of the family\'s judged window (config/showcase.json); centred in the band on whole px. '
               '`in_word_box` is the cut\'s place from the corner of the box `lettering word` in the layout\'s own units: left, top, width, height; the same in every layout file of the family.',
        'soft': SOFT, 'take': take, 'cuts': {}, 'made_with': {'Pillow': PIL.__version__, 'numpy': np.__version__},
    }
    for family, fam in families().items():
        b = band_of(family)
        ppu = fam['px_per_unit']
        left, top, right, bottom = (v * ppu for v in b['band'])
        x0, y0, x1, y1 = int(np.ceil(left - 1e-9)), int(np.ceil(top - 1e-9)), int(np.floor(right + 1e-9)), int(np.floor(bottom + 1e-9))
        f = min((x1 - x0) / cw, (y1 - y0) / ch)
        if f >= 1:
            raise SystemExit(f'{family}: the take would be made larger, not smaller')
        w, h = min(x1 - x0, round(cw * f)), min(y1 - y0, round(ch * f))
        small = lay.smaller(picture, (w, h))
        x, y = round((left + right) / 2 - w / 2), round((top + bottom) / 2 - h / 2)
        x, y = min(max(x, x0), x1 - w), min(max(y, y0), y1 - h)
        name = f'{ROW}.{family}'
        file = f'{NAME} - take {PICKED} cut {name} - {w}x{h}.png'
        for old in os.listdir(HERE):
            if old.startswith(f'{NAME} - take {PICKED} cut {name} - ') and old != file:
                raise SystemExit(f'an older cut of another size lies beside the script: {old}; remove it by git and run again')
        buf = io.BytesIO()
        small.save(buf, 'PNG', compress_level=9)
        open(os.path.join(HERE, file), 'wb').write(buf.getvalue())
        a = np.array(small)[:, :, 3]
        record['cuts'][name] = {
            'family': family, 'window': fam['window'], 'window_px': fam['window_px'], 'px_per_unit': ppu,
            'file': file, 'size': [w, h], 'bytes': len(buf.getvalue()), 'sha256': sha(buf.getvalue()),
            'in_word_box': [round(v / ppu, 6) for v in (x, y, w, h)], 'in_word_box_px': [x, y, w, h],
            'word_box_units': list(b['word']), 'free_band_in_word_box': [b['band'][0], b['band'][1], b['band'][2] - b['band'][0], b['band'][3] - b['band'][1]],
            'shrunk_to': round(f, 6), 'held_by': 'the band\'s width' if (x1 - x0) / cw <= (y1 - y0) / ch else 'the band\'s height',
            'letters_px': [round((take['letters_box'][2] - take['letters_box'][0]) * f), round((take['letters_box'][3] - take['letters_box'][1]) * f)],
            'px_not_clear': int((a > 0).sum()), 'layout_files_read': b['files'],
        }
    json.dump(record, open(RECORD, 'w', newline='\n'), indent=1)
    open(RECORD, 'a', newline='\n').write('\n')
    for name, c in record['cuts'].items():
        print(f'{name}: {c["size"][0]} x {c["size"][1]} px, {c["bytes"]} B, {c["px_per_unit"]} px a unit ({c["window"]}), in the word\'s box at {c["in_word_box"]} units, shrunk to {c["shrunk_to"]} ({c["held_by"]}), {c["layout_files_read"]} layout files, sha256 {c["sha256"]}')
    print(f'the take: cut box {take["cut_box"]}, letters {take["letters_box"]}, left out {take["left_out"]}')


def sheet(tree):
    record = json.load(open(RECORD))
    fams = families()
    wins = []
    for name, c in record['cuts'].items():
        fam = fams[c['family']]
        if fam['px_per_unit'] != c['px_per_unit'] or fam['window'] != c['window']:
            raise SystemExit(f'{name}: the record is not of this tree')
        data = open(os.path.join(HERE, c['file']), 'rb').read()
        if sha(data) != c['sha256']:
            raise SystemExit(f'{c["file"]}: not the cut the record holds')
        cut = Image.open(io.BytesIO(data))
        if cut.mode != 'RGBA' or list(cut.size) != c['size']:
            raise SystemExit(f'{c["file"]}: not the size the record holds')
        w = window(c['window'])                           # the two stills, held to differ about the word's box alone
        if w['family'] != c['family'] or w['px_per_unit'] != c['px_per_unit'] or list(w['still'].size) != c['window_px']:
            raise SystemExit(f'{name}: the still is not the family\'s judged window')
        three = Image.open(os.path.join(THREE, f'{lay.MOMENT}_{c["window"]}.png')).convert('RGB')
        if three.size != w['bare'].size:
            raise SystemExit(f'{name}: the still without the three is of another size')
        word = lay.boxes(c['family'])[lay.WORD]
        wx, wy = word[0] * c['px_per_unit'], word[1] * c['px_per_unit']
        if wx != int(wx) or wy != int(wy):
            raise SystemExit(f'{name}: the word\'s box does not stand on whole px in this moment')
        x, y = int(wx) + c['in_word_box_px'][0], int(wy) + c['in_word_box_px'][1]
        # MEASURED: the cut lies in the band; and how many of its px lie on a px the crest or the divider paints
        painted = np.array(cut)[:, :, 3] > 0
        bx0, by0, bx1, by1 = w['band']
        if x < bx0 or y < by0 or x + cut.width > bx1 or y + cut.height > by1:
            raise SystemExit(f'{name}: the cut lies outside the free band {w["band"]}: {x},{y} {cut.size}')
        theirs = (np.array(w['bare'], dtype=np.int16) != np.array(three, dtype=np.int16)).any(axis=2)
        if not theirs.any():
            raise SystemExit(f'{name}: the crest and the divider were not left out of the third still')
        on_theirs = int((painted & theirs[y:y + cut.height, x:x + cut.width]).sum())
        laid = w['bare'].convert('RGBA')
        laid.alpha_composite(cut, (x, y))
        laid = laid.convert('RGB')
        wins.append({'name': name, 'c': c, 'w': w, 'laid': laid, 'at': (x, y), 'on_theirs': on_theirs,
                     'whole': laid.resize((laid.width // SHARE, laid.height // SHARE), Image.LANCZOS), 'tile': laid.crop(w['cut'])})
    models = []
    for label, path, digest, cut in lay.UI10:
        data = subprocess.check_output(['git', '-C', ROOT, 'show', f'HEAD:{path}'])
        if sha(data) != digest:
            raise SystemExit(f'{path}: not the picture the script of the three takes was written on')
        im = Image.open(io.BytesIO(data)).convert('RGB')
        models.append({'label': label, 'whole': im.resize((im.width // SHARE, im.height // SHARE), Image.LANCZOS), 'word': im.crop(cut), 'size': im.size})
    said = {'wide': 'the computer', 'ipad': 'the iPad', 'phoneSideways': 'the sideways phone', 'phoneUpright': 'the upright phone'}
    by = {x['c']['window']: x for x in wins}
    # the rows of whole windows and of tiles: (label, picture) lists
    cap = lambda x: f'{said[x["c"]["window"]][0].upper() + said[x["c"]["window"]][1:]}, {x["c"]["window_px"][0]} x {x["c"]["window_px"][1]} px'
    whole_rows = [[(cap(by['wide']), by['wide']['whole']), (cap(by['phoneSideways']), by['phoneSideways']['whole']), (f'APPROVED: {models[0]["label"]}, {models[0]["size"][0]} x {models[0]["size"][1]} px', models[0]['whole'])],
                  [(cap(by['ipad']), by['ipad']['whole']), (cap(by['phoneUpright']), by['phoneUpright']['whole']), (f'APPROVED: {models[1]["label"]}, {models[1]["size"][0]} x {models[1]["size"][1]} px', models[1]['whole'])]]
    tile_note = lambda x: f'{cap(x)}: the cut {x["c"]["size"][0]} x {x["c"]["size"][1]} px'
    tile_rows = [[(tile_note(by['wide']), by['wide']['tile']), (tile_note(by['phoneSideways']), by['phoneSideways']['tile']), (tile_note(by['phoneUpright']), by['phoneUpright']['tile'])],
                 [(tile_note(by['ipad']), by['ipad']['tile'])],
                 [(f'APPROVED: the word on {m["label"]}, at the picture\'s own size', m['word']) for m in models]]
    row_w = lambda row: sum(p.width for _, p in row) + GAP * (len(row) - 1)
    width = PAD * 2 + max(row_w(r) for r in whole_rows + tile_rows)
    inner = width - PAD * 2
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    files = sorted({x['c']['layout_files_read'] for x in wins})
    facts = '; '.join(f'{said[x["c"]["window"]]} ({x["c"]["px_per_unit"]} px a unit): the cut {x["c"]["size"][0]} x {x["c"]["size"][1]} px, the take shrunk to {x["c"]["shrunk_to"]:.3f} of itself, held by {x["c"]["held_by"]}, '
                      f'{x["on_theirs"]} of its px on a px the crest or the divider paints' for x in wins)
    head = [
        (record['pick'] + ' Takes 2 and 3 are not picked and are bound nowhere.', lay.INK),
        ('NOT BOUND AND NOT LAID IN THE GAME: the cuts lie beside the take with their record; the kit\'s rows are the kit builder\'s and the laying is the screens app builder\'s. Until then the Title holds '
         'the words set by code. A WORKING PICTURE: the pick is of the take; this sheet is the first look at its four cuts.', lay.INK),
        (f'The take was generated by a machine (the workspace\'s picture tool; the model named in the call: {record["take"]["model"]}) on clear ground and is its file as it came. Each cut is the take cut to its '
         'letters with their soft edge whole and made smaller ONCE, never larger, no px painted or mended, to the px of its family\'s judged window. Here each cut is laid by script, px for px, '
         'on the game\'s own still of the Title with the word left out (the kit\'s stills tool).', lay.FAINT),
        ('Where a cut lies: in the layout\'s box `lettering word`, in the rows of it that the crest\'s box and the divider\'s box leave free, as large as fits with its soft edge inside, centred; the same '
         f'place in every moment and Text size of the family ({", ".join(str(n) for n in files)} layout files a family read and held to it). MEASURED by this script: every cut lies inside its free band; '
         + facts + '. The still with the word left out is the game\'s still but about the word\'s box; elsewhere '
         + ', '.join(f'{x["w"]["noise_px_elsewhere"]} px ({said[x["c"]["window"]]})' for x in wins) + f' differ from it, each by {NOISE} of 255 at most (the built page against the page served from the source).', lay.FAINT),
        (f'Made on {tree}.', lay.FAINT),
    ]
    head_lines = [(ln, c) for text, c in head for ln in lay.wrap(probe, text, lay.SMALL, inner)]
    model_lines = lay.wrap(probe, 'THE APPROVED TITLE PICTURES of Round 4, UI10-3 and UI10-4 (layout B, the approved main menu layout by LR123; approved where they lie, references/drafts/round-4/clean/). '
                           + lay.BEFORE_THE_NAME, lay.SMALL, inner)
    sections = [(f'THE WHOLE TITLE with the cut laid, each window at 1 px for every {SHARE} by {SHARE} (made smaller in one step: a look at the place, not at the px), beside the approved title pictures at the same share', whole_rows),
                ('THE LETTERING AT 100 PERCENT: a cut of each window about the lettering\'s boxes, no px made smaller; and the approved pictures\' word at its own size', tile_rows)]
    height = PAD + LEAD + 18 + LINE * (len(head_lines) + len(model_lines)) + GAP
    for _, rows in sections:
        height += LEAD + 6 + sum(LINE + 4 + max(p.height for _, p in row) + GAP for row in rows)
    height += PAD - GAP
    out_sheet = Image.new('RGB', (width, height), lay.PAPER)
    d = ImageDraw.Draw(out_sheet)
    y = PAD
    d.text((PAD, y), 'DUSK KNIGHT, the Title\'s painted lettering: Brandon\'s pick, take 1, cut for the four windows', font=lay.TITLE, fill=lay.INK)
    y += LEAD + 18
    for ln, c in head_lines:
        d.text((PAD, y), ln, font=lay.SMALL, fill=c)
        y += LINE
    for ln in model_lines:
        d.text((PAD, y), ln, font=lay.SMALL, fill=lay.WARN)
        y += LINE
    y += GAP
    for title, rows in sections:
        d.text((PAD, y), title, font=lay.FONT, fill=lay.INK)
        y += LEAD + 6
        for row in rows:
            x = PAD
            for label, p in row:
                d.text((x, y), label, font=lay.SMALL, fill=lay.WARN if label.startswith('APPROVED') else lay.FAINT)
                out_sheet.paste(p, (x, y + LINE + 4))
                x += p.width + GAP
            y += LINE + 4 + max(p.height for _, p in row) + GAP
    main = tree.split('main ', 1)[1].split(' ')[0].rstrip(')') if 'main ' in tree else None
    if not main:
        raise SystemExit('say the head and the main under it ("head <sha> (main <sha> under it)")')
    start = f'{NAME}, the pick (take {PICKED}) cut for the four windows and laid in each beside the approved title pictures, nothing bound, '
    out = os.path.join(HERE, f'{start}main {main} - {out_sheet.width}x{out_sheet.height}.jpg')
    for old in os.listdir(HERE):
        if old.startswith(start) and os.path.join(HERE, old) != out:
            raise SystemExit(f'an older sheet lies beside the script: {old}; remove it and run again')
    out_sheet.save(out, 'JPEG', quality=QUALITY, subsampling=0, optimize=True)
    size = os.path.getsize(out)
    if size > HEAVY:
        os.remove(out)
        raise SystemExit(f'the sheet is {size} B, over {HEAVY} B')
    print(json.dumps({'sheet': os.path.basename(out), 'px': list(out_sheet.size), 'bytes': size, 'sha256': sha(open(out, 'rb').read()), 'tree': tree,
                      'laid': {x['name']: {'at_px': list(x['at']), 'band_px': list(x['w']['band']), 'px_on_the_crest_or_the_divider': x['on_theirs'], 'px_of_the_ground_apart_from_the_still_by_noise': x['w']['noise_px_elsewhere']} for x in wins}}, indent=1))


if __name__ == '__main__':
    if len(sys.argv) == 2 and sys.argv[1] == 'cuts':
        cuts()
    elif len(sys.argv) == 3 and sys.argv[1] == 'sheet':
        sheet(sys.argv[2])
    else:
        raise SystemExit(__doc__)
