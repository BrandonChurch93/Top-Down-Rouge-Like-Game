#!/usr/bin/env python3
"""The Title's lettering, THREE WORKING TAKES FOR BRANDON'S PICK (the lead's order gp1 of Dec 9, 2026, 2:55 PM MT):
one sheet, each take laid by script in the reserved box of the Title's layout, the computer and the upright phone
at 100 percent of the window, beside the lettering set by code as it stands today.

    node tests/world/kit/stills.mjs title/first_ride
    node tests/world/kit/stills.mjs --without "lettering word" title/first_ride
    python3 "references/working/Dusk Knight - Working - Title lettering DUSK KNIGHT - lay.py" "<head and the main under it>"

NOTHING IS BOUND AND NOTHING IS LAID IN THE GAME. The script writes one JPEG beside itself and one record under
out/; it writes nothing under src/, public/ or assets-src/, and no take is changed (each is opened to read and held
to its sha256). No px is painted or mended: a take is cut to its letters, made smaller in one step and laid.

WHAT IT READS
  the takes      the three files beside this script, the picture tool's files as they came
  the stills     out/work/stills/kit/title/first_ride_<window>.png (the Title as the game draws it today) and
                 out/work/stills/kit-without/title/first_ride_<window>.png (the same with the element
                 `lettering word` left out: the ground a take is laid on); both by the kit's own tool, unedited
  the layout     src/ui/layouts/title/first_ride_<family>.json: the boxes of `lettering word`, `lettering crest`
                 and `lettering divider`, by name; the family is the still's own (its .controls.json)
  the model      the two Round 4 title pictures UI10-3 and UI10-4, read out of git, shown at their own size with
                 the caption the plan orders for a picture painted before the name (LR459 (3))
WHERE A TAKE LIES (PICK; game-plan/LEAD-RULINGS.md LR378: "a reserved box"; the order: "in the reserved box of the
layout"): in the FREE BAND of the word's box, which is the box less every row that the box of the crest above or
of the divider below lies on (on the upright phone both reach into the word's box; on the computer neither does).
The take's letters (its px of alpha SOLID or more) are made as large as fits the band, and centred in it.
The stills are held to differ from one another nowhere but about the word's box before anything is laid.
Needs Pillow and numpy. Reads no clock and no random number: a second run writes the same bytes.
"""
import hashlib, io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
NAME = 'Dusk Knight - Working - Title lettering DUSK KNIGHT'
STILLS = os.path.join(ROOT, 'out', 'work', 'stills', 'kit', 'title')
BARE = os.path.join(ROOT, 'out', 'work', 'stills', 'kit-without', 'title')
RECORD = os.path.join(ROOT, 'out', 'work', 'title-lettering', 'lay.json')
RULES = json.load(open(os.path.join(ROOT, 'src', 'data', 'ui', 'rules.json')))
MOMENT, WORD, CREST, DIVIDER = 'first_ride', 'lettering word', 'lettering crest', 'lettering divider'
WINDOWS = [('wide', 'the computer'), ('phoneUpright', 'the upright phone')]
SPELLS = 'DUSK KNIGHT'
# the takes: the file, its sha256 as the tool gave it, the model named in the call, its name and its one line
TAKES = [
    {'n': 1, 'file': f'{NAME} - take 1 - 2172x724.png', 'sha256': '8d4c7cfdaf7c5b0372c72edb1e3871b51f191f063654051b6cef7749944090c7',
     'model': 'gpt_image_2_6_flare', 'name': 'AS PAINTED',
     'is': 'the capitals of the two title pictures with the new words: all one height, broad strokes, a rounded bevel, a broad dark rim.'},
    {'n': 2, 'file': f'{NAME} - take 2 - 1672x941.png', 'sha256': '644dbdca1ac5d9ec2ed7a9e07f942091a6fb684ac5938ff20ae0a8a7787ff154',
     'model': 'gpt_image_2_6_sunburst', 'name': 'TALL INITIALS',
     'is': 'the D and the K of KNIGHT a head taller, the other eight as small capitals, a fine engraved line down every stroke.'},
    {'n': 3, 'file': f'{NAME} - take 3 - 2172x724.png', 'sha256': 'a82fd1a65d1902f8d3edb1f72bbcd351279128e3d6a5f3a286ad77dde78f1f85',
     'model': 'gpt_image_2_6_flare', 'name': 'FORGED',
     'is': 'taller, narrower capitals with pointed serifs, each stroke cut in two flat planes that meet in a ridge.'},
]
# what a fresh eye would fault, take by take (kinds of kit/FAULTS.md; seen on this sheet at full size; no number given)
FAULTS = {
    1: 'does not match the model, in that its dark rim is broad where the model\'s is thin and its gold is smooth where the model\'s is scratched and worn (flat or plastic material); '
       'the word space is narrow; on the computer it fills the box\'s width, so its T ends against the castle\'s tower.',
    2: 'one thing reads as another, in that the word space is thin and at a glance it reads as one word with a tall letter in its middle; the tops of the tall D and K stand against the '
       'crest\'s sprigs in both windows; the eight small capitals are small on the phone, where the band\'s height holds the take narrow in the box.',
    3: 'does not match the model, in that it is narrower and more pointed than the model\'s capitals; the N\'s diagonal drops under the line the other letters stand on; the H and the T run '
       'together; on the computer its tops stand against the crest\'s sprigs; on the phone the band\'s height holds it narrow in the box.',
}
# the model: the two title pictures and where their word lies on them (places on a picture, read by eye on it)
UI10 = [
    ('UI10-3, the wide one', 'references/drafts/round-4/clean/Rouge lite Game - Round 4 UI10-3 - Clean - 1672x941.png',
     'f656180b42ec5f4977b13269f4013c9df3bebb51061756481cb305b78f2be062', (40, 50, 760, 215)),
    ('UI10-4, the upright one', 'references/drafts/round-4/clean/Rouge lite Game - Round 4 UI10-4 - Clean - 941x1672.png',
     '95fd0287b46abf3bd10abc7a1d01b29e3a517b51c43d743cc2e3ef4c785dcc71', (90, 140, 850, 290)),
]
BEFORE_THE_NAME = 'Painted before the name. The word ROUGELITE on it is the old placeholder; the game\'s title is Dusk Knight.'
# the script's own (shares and px of a picture or of the sheet, none of the game's)
SOLID = 128            # a take's px of this alpha or more are its letters
EDGE_SHARE = 0.02      # the cut keeps this share of the letters' height about them, for their soft edge
ROUND_SHARE = 0.5      # the tile shows this share of the word's box height about the lettering's boxes
ABOUT_SHARE = 0.25     # the two stills may differ this share of the box's height outside the word's box (its shadow)
PAD, GAP, LEAD = 36, 28, 34
QUALITY, HEAVY = 92, 3_000_000
PAPER, INK, FAINT, WARN = (24, 24, 28), (236, 232, 220), (166, 166, 156), (240, 170, 60)
FACE = os.path.join(ROOT, 'assets-src', 'ui-kit', 'fonts', 'Vollkorn-wght.ttf')
FONT, SMALL, TITLE = (ImageFont.truetype(FACE, s) for s in (26, 22, 38))


def boxes(family):
    """The boxes of the lettering's three elements in the layout's own units, by name."""
    layout = json.load(open(os.path.join(ROOT, 'src', 'ui', 'layouts', 'title', f'{MOMENT}_{family}.json')))
    found = {}

    def walk(o, ox, oy):
        if isinstance(o, list):
            for x in o:
                walk(x, ox, oy)
        elif isinstance(o, dict):
            x, y = ox, oy
            if isinstance(o.get('box'), list):
                x, y = ox + o['box'][0], oy + o['box'][1]
                if o.get('name') in (WORD, CREST, DIVIDER):
                    if o['name'] in found:
                        raise SystemExit(f'{family}: two elements are named {o["name"]}')
                    found[o['name']] = (x, y, x + o['box'][2], y + o['box'][3])
            for child in o.get('children', []):
                walk(child, x, y)

    walk(layout['elements'], 0, 0)
    for name in (WORD, CREST, DIVIDER):
        if name not in found:
            raise SystemExit(f'{family}: the layout names no element {name}')
    return found


def window(key):
    """A window: its two stills, the word's box and its free band in the still's px, and the tile's cut."""
    still = Image.open(os.path.join(STILLS, f'{MOMENT}_{key}.png')).convert('RGB')
    bare = Image.open(os.path.join(BARE, f'{MOMENT}_{key}.png')).convert('RGB')
    if still.size != bare.size:
        raise SystemExit(f'{key}: the two stills are not one size')
    family = json.load(open(os.path.join(STILLS, f'{MOMENT}_{key}.controls.json')))['family']
    s = still.width / RULES['shapes'][family]['pt'][0]
    b = {k: tuple(v * s for v in box) for k, box in boxes(family).items()}
    word, crest, divider = b[WORD], b[CREST], b[DIVIDER]
    # the free band: the word's box less the rows the crest's box (above) or the divider's box (below) lies on
    top = max(word[1], crest[3]) if crest[1] < word[1] else word[1]
    bottom = min(word[3], divider[1]) if divider[3] > word[3] else word[3]
    band = (round(word[0]), round(top), round(word[2]), round(bottom))
    if band[3] - band[1] < (word[3] - word[1]) / 2:
        raise SystemExit(f'{key}: the free band is under half the word\'s box')
    # the stills differ about the word's box and nowhere else
    differ = (np.array(still, dtype=np.int16) != np.array(bare, dtype=np.int16)).any(axis=2)
    ys, xs = np.where(differ)
    if len(ys) == 0:
        raise SystemExit(f'{key}: the two stills do not differ: the word was not left out')
    about = ABOUT_SHARE * (word[3] - word[1])
    if xs.min() < word[0] - about or xs.max() > word[2] + about or ys.min() < word[1] - about or ys.max() > word[3] + about:
        raise SystemExit(f'{key}: the two stills differ outside the word\'s box: {xs.min()},{ys.min()} to {xs.max()},{ys.max()}')
    around = ROUND_SHARE * (word[3] - word[1])
    cut = (max(0, round(min(word[0], crest[0], divider[0]) - around)), max(0, round(crest[1] - around)),
           min(still.width, round(max(word[2], crest[2], divider[2]) + around)), min(still.height, round(divider[3] + around)))
    return {'key': key, 'family': family, 'still': still, 'bare': bare, 'px_per_unit': s, 'word': tuple(round(v) for v in word), 'band': band,
            'crest_in': crest[3] > word[1], 'divider_in': divider[1] < word[3], 'cut': cut, 'today': (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)}


def take(t):
    """A take as it came: held to its sha256, then cut to its letters with a little about them. Nothing is saved."""
    data = open(os.path.join(HERE, t['file']), 'rb').read()
    if hashlib.sha256(data).hexdigest() != t['sha256']:
        raise SystemExit(f'{t["file"]}: not the file the tool gave')
    im = Image.open(io.BytesIO(data))
    if im.mode != 'RGBA':
        raise SystemExit(f'{t["file"]}: no clear ground (mode {im.mode})')
    alpha = np.array(im)[:, :, 3]
    ys, xs = np.where(alpha >= SOLID)
    letters = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    e = round(EDGE_SHARE * (letters[3] - letters[1]))
    cut = (max(0, letters[0] - e), max(0, letters[1] - e), min(im.width, letters[2] + e), min(im.height, letters[3] + e))
    return {'size': im.size, 'letters': letters, 'cut': cut, 'picture': im.crop(cut), 'clear_share': float((alpha == 0).mean())}


def smaller(picture, size):
    """A picture with alpha made smaller in one step, its colour weighed by its alpha (no dark fringe)."""
    a = np.array(picture, dtype=np.float64) / 255.0
    a[:, :, :3] *= a[:, :, 3:4]
    chans = [np.array(Image.fromarray(a[:, :, i].astype(np.float32)).resize(size, Image.LANCZOS), dtype=np.float64) for i in range(4)]
    al = np.clip(chans[3], 0.0, 1.0)
    out = np.zeros((size[1], size[0], 4), dtype=np.float64)
    for i in range(3):
        out[:, :, i] = np.clip(np.where(al > 0, chans[i] / np.maximum(al, 1e-6), 0.0), 0.0, 1.0)
    out[:, :, 3] = al
    return Image.fromarray(np.round(out * 255.0).astype(np.uint8), 'RGBA')


def lay(win, tk):
    """The take laid on the still that has no word: its letters as large as fits the free band, centred in it."""
    bx0, by0, bx1, by1 = win['band']
    lw, lh = tk['letters'][2] - tk['letters'][0], tk['letters'][3] - tk['letters'][1]
    f = min((bx1 - bx0) / lw, (by1 - by0) / lh)
    if f >= 1:
        raise SystemExit(f'{win["key"]}: the take would be made larger, not smaller')
    size = (max(1, round(tk['picture'].width * f)), max(1, round(tk['picture'].height * f)))
    small = smaller(tk['picture'], size)
    w, h = round(lw * f), round(lh * f)
    # where the letters' own corner goes, then the cut's corner from it
    x = round((bx0 + bx1) / 2 - w / 2) - round((tk['letters'][0] - tk['cut'][0]) * f)
    y = round((by0 + by1) / 2 - h / 2) - round((tk['letters'][1] - tk['cut'][1]) * f)
    out = win['bare'].convert('RGBA')
    out.alpha_composite(small, (x, y))
    return out.convert('RGB'), {'letters_px': [w, h], 'shrunk_to': round(f, 4), 'limit': 'the band\'s width' if (bx1 - bx0) / lw <= (by1 - by0) / lh else 'the band\'s height'}


def wrap(draw, text, font, width):
    lines, line = [], ''
    for word in text.split(' '):
        trial = (line + ' ' + word).strip()
        if draw.textlength(trial, font=font) <= width or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    return lines + [line]


def main():
    tree = sys.argv[1] if len(sys.argv) > 1 else None
    if not tree:
        raise SystemExit('say the head and the main under it, as the sheet is to print them')
    wins = [window(k) for k, _ in WINDOWS]
    takes = [take(t) for t in TAKES]
    record = {'tree': tree, 'windows': {}, 'takes': {}}
    for w in wins:
        record['windows'][w['key']] = {k: w[k] for k in ('family', 'px_per_unit', 'word', 'band', 'crest_in', 'divider_in', 'cut', 'today')}
        record['windows'][w['key']]['window_px'] = list(w['still'].size)
    # the rows: today, then each take; a row is one tile a window, each the window's own px
    rows = [{'head': 'TODAY, the lettering set by code', 'is': 'the words of `menu.title.logo` in the display face: the stand-in that holds the box until Brandon picks. A still of the game, untouched.',
             'tiles': [w['still'].crop(w['cut']) for w in wins], 'notes': 'The code\'s letters with their shade lie ' + '; '.join(f'{w["today"][2] - w["today"][0]} x {w["today"][3] - w["today"][1]} px on {nm}' for w, (_, nm) in zip(wins, WINDOWS)) + '.', 'faults': None}]
    for t, tk in zip(TAKES, takes):
        tiles, notes, rec = [], [], {'file': t['file'], 'sha256': t['sha256'], 'model': t['model'], 'size': list(tk['size']), 'letters_on_the_take': list(tk['letters']), 'clear_share': round(tk['clear_share'], 4), 'laid': {}}
        for w, (_, nm) in zip(wins, WINDOWS):
            laid, how = lay(w, tk)
            tiles.append(laid.crop(w['cut']))
            notes.append(f'{how["letters_px"][0]} x {how["letters_px"][1]} px on {nm} (held by {how["limit"]})')
            rec['laid'][w['key']] = how
        record['takes'][str(t['n'])] = rec
        rows.append({'head': f'TAKE {t["n"]}, {t["name"]} (model named in the call: {t["model"]})', 'is': t['is'], 'tiles': tiles, 'notes': 'Its letters are laid ' + '; '.join(notes) + '.', 'faults': FAULTS.get(t['n'])})
    # the model strip
    models = []
    for label, path, sha, cut in UI10:
        data = subprocess.check_output(['git', '-C', ROOT, 'show', f'HEAD:{path}'])
        if hashlib.sha256(data).hexdigest() != sha:
            raise SystemExit(f'{path}: not the picture this script was written on')
        models.append((label, Image.open(io.BytesIO(data)).convert('RGB').crop(cut)))

    tile_w = [w['cut'][2] - w['cut'][0] for w in wins]
    tile_h = max(w['cut'][3] - w['cut'][1] for w in wins)
    width = PAD * 2 + sum(tile_w) + GAP * (len(wins) - 1)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    inner = width - PAD * 2
    band_words = []
    for w, (_, nm) in zip(wins, WINDOWS):
        reach = [n for n, on in (('the crest\'s box', w['crest_in']), ('the divider\'s box', w['divider_in'])) if on]
        band_words.append(f'{nm[0].upper() + nm[1:]} ({w["still"].width} x {w["still"].height} px): the box is {w["word"][2] - w["word"][0]} x {w["word"][3] - w["word"][1]} px, '
                          + (f'{" and ".join(reach)} reach{"es" if len(reach) == 1 else ""} into it, the free band is {w["band"][3] - w["band"][1]} px high' if reach else 'no other box of the lettering lies on it, the free band is the whole box'))
    head = [
        ('WORKING PICTURES, nothing called finished, none approved: what Brandon has not seen is not approved. NOTHING IS BOUND AND NOTHING IS LAID IN THE GAME: '
         'until he picks, the Title holds the words set by code (game-plan/LEAD-RULINGS.md LR246 (3), LR378, LR459 (4); game-plan/SCREENS-menus.md l.496).', INK),
        ('Each take was generated by a machine (the workspace\'s picture tool) on clear ground and is its file as it came. It is laid by script, no px painted or mended, on the game\'s own still of the '
         'Title with the word left out, shown at 100 percent of the window: every tile is a cut of the window, not made smaller.', INK),
        ('Where a take lies: in the layout\'s box `lettering word`, in the rows of it that the crest\'s box and the divider\'s box leave free, as large as fits, centred. ' + '. '.join(band_words) + '.', INK),
        (f'Each take read letter by letter at full size: D, U, S, K, a word space, K, N, I, G, H, T. All three spell {SPELLS}; none was dropped and none was mended. Made on {tree}.', INK),
    ]
    head_lines = [(ln, c) for text, c in head for ln in wrap(probe, text, SMALL, inner)]
    model_h = max(m.height for _, m in models)
    model_words = wrap(probe, 'THE MODEL, at the pictures\' own size: the lettering of the two title pictures of Round 4, UI10-3 and UI10-4 (layout B, the approved main menu layout by LR123; the files lie under references/drafts/round-4/clean/, none under references/approved/). ' + BEFORE_THE_NAME, SMALL, inner)
    row_text = []
    for r in rows:
        lines = wrap(probe, r['is'][0].upper() + r['is'][1:] + ' ' + r['notes'], SMALL, inner)
        fl = wrap(probe, 'A fresh eye would fault: ' + r['faults'], SMALL, inner) if r['faults'] else []
        row_text.append((lines, fl))
    height = PAD + LEAD + 18 + 28 * len(head_lines) + GAP
    height += 28 * len(model_words) + 10 + model_h + GAP
    height += 30 + 10  # the windows' names
    for lines, fl in row_text:
        height += LEAD + 28 * (len(lines) + len(fl)) + 10 + tile_h + GAP
    height += PAD - GAP
    sheet = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    d.text((PAD, y), 'DUSK KNIGHT, the Title\'s painted lettering: three takes for Brandon\'s pick', font=TITLE, fill=INK)
    y += LEAD + 18
    for ln, c in head_lines:
        d.text((PAD, y), ln, font=SMALL, fill=c)
        y += 28
    y += GAP
    for ln in model_words:
        d.text((PAD, y), ln, font=SMALL, fill=WARN)
        y += 28
    y += 10
    x = PAD
    for label, m in models:
        sheet.paste(m, (x, y))
        d.text((x + 8, y + m.height - 30), label, font=SMALL, fill=INK, stroke_width=3, stroke_fill=(0, 0, 0))
        x += m.width + GAP
    y += model_h + GAP
    x = PAD
    for w, (_, nm) in zip(wins, WINDOWS):
        d.text((x, y), f'{nm[0].upper() + nm[1:]}, a cut of the {w["still"].width} x {w["still"].height} px window at 100 percent', font=SMALL, fill=FAINT)
        x += (w['cut'][2] - w['cut'][0]) + GAP
    y += 30 + 10
    for r, (lines, fl) in zip(rows, row_text):
        d.text((PAD, y), r['head'], font=FONT, fill=INK)
        y += LEAD
        for ln in lines:
            d.text((PAD, y), ln, font=SMALL, fill=FAINT)
            y += 28
        for ln in fl:
            d.text((PAD, y), ln, font=SMALL, fill=WARN)
            y += 28
        y += 10
        x = PAD
        for tile in r['tiles']:
            sheet.paste(tile, (x, y))
            x += tile.width + GAP
        y += tile_h + GAP
    out = os.path.join(HERE, f'{NAME}, three takes laid in the reserved box beside the lettering set by code, the computer and the upright phone at 100 percent, nothing bound - {sheet.width}x{sheet.height}.jpg')
    for old in os.listdir(HERE):
        if old.startswith(f'{NAME}, three takes laid') and old.endswith('.jpg') and os.path.join(HERE, old) != out:
            raise SystemExit(f'an older sheet of another size lies beside the script: {old}; remove it by git and run again')
    sheet.save(out, 'JPEG', quality=QUALITY, subsampling=0, optimize=True)
    size = os.path.getsize(out)
    if size > HEAVY:
        raise SystemExit(f'the sheet is {size} B, over {HEAVY} B')
    record['sheet'] = {'file': os.path.basename(out), 'px': [sheet.width, sheet.height], 'bytes': size, 'sha256': hashlib.sha256(open(out, 'rb').read()).hexdigest()}
    os.makedirs(os.path.dirname(RECORD), exist_ok=True)
    json.dump(record, open(RECORD, 'w'), indent=1)
    print(json.dumps(record, indent=1))


if __name__ == '__main__':
    main()
