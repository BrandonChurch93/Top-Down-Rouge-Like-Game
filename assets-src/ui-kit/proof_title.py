#!/usr/bin/env python3
"""The Title's painting, a WORKING SHEET (O1228; the lead's orders of Dec 4, 2026, 11:03 and 11:29 PM MT): each
of the four judged windows at 100 percent with the Title's own controls over the painting, beside the approved
UI10 picture at the same height, and the lettering's contrast against what lies behind it, by number.

    python3 assets-src/ui-kit/title/make.py && python3 assets-src/ui-kit/title/standin.py
    AS="1920 x 1080 px=art.title.wide,2048 x 1536 px=art.title.ipad,1179 x 2556 px=art.title.upright,2556 x 1179 px=art.title.sideways,rider layer=sheet.rider.standin"
    node tests/world/kit/stills.mjs title/first_ride title/first_ride_cannot_save --as "$AS" --without "placeholder words" --trial out/work/title/trial.json
    mv out/work/stills/kit-as/title out/work/title/stills
    node tests/world/kit/stills.mjs --wordless title/first_ride title/first_ride_cannot_save --as "$AS" --without "placeholder words" --trial out/work/title/trial.json
    mv out/work/stills/kit-as/title out/work/title/bare
    python3 assets-src/ui-kit/proof_title.py "<the tree's words>"

The stills are the game's own painter's, by the kit's trial (stills.mjs --trial): the four cuts are bound in NO row
of the game, and the rider is a STAND-IN laid for this sheet alone. No pixel of a still is scaled or touched. The
UI10 picture is read out of git (references/drafts/round-4/clean/, UI10-3 the wide layout B, UI10-4 the upright
one; LR123) and scaled to the still's height, which the sheet says.

THE MEASURE (the plan's own for words on a render: research/round7/compose/SCHEMA.md l.284, "contrast | letters
against what lies under them, on the render: under 4.5 to 1; under 3 to 1 for text of 18 pt or more"; l.424,
"`uneven ground under text` (contrast passes on the middle of the ground but not on its nearest tenth)"; the
floors by name from src/data/ui/rules.json `contrast`, `large` from the family's `large_text`):
  letters   the pixels of the word's box (the layout's `lettering word`, in the still's pixels) that the word made
            LIGHTER by more than WORDS_SHARE of the largest lightening there: the gold face of the letters (their
            dark edge and shadow, drawn by code too, darken the ground and stay out; they only help)
  ground    the same pixels of the still drawn with no word (stills.mjs --wordless)
  middle    the WCAG ratio of the letters' median relative luminance and the ground's median
  nearest tenth   the same against the tenth of the ground nearest the letters: its 90th percentile, the letters
            being the lighter
THE RIVALS: where out/work/title/rival/ holds the upright phone's stills (stills/ and bare/) of an earlier take,
a sheet more sets that take beside the picked one under the save's notice, each with its numbers; the two stills
are held to differ before the sheet is written, and the count of the pixels that differ is on the sheet.
Writes one sheet a window, one of the save's notice and the rivals' sheet to assets-src/ui-kit/proof/ (WebP), and
the numbers to out/work/title/contrast.json. Needs Pillow and numpy. Reads no clock and no random number.
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
WORK = os.path.join(ROOT, 'out', 'work', 'title')
STILLS, BARE = os.path.join(WORK, 'stills'), os.path.join(WORK, 'bare')
PROOF = os.path.join(HERE, 'proof')
RULES = json.load(open(os.path.join(ROOT, 'src', 'data', 'ui', 'rules.json')))
WINDOWS = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
# UI10, layout B (LR123): the wide picture beside the three wide windows, the upright one beside the upright phone
UI10 = {'wide': 3, 'ipad': 3, 'phoneUpright': 4, 'phoneSideways': 3}
UI10_PATH = {3: 'references/drafts/round-4/clean/Rouge lite Game - Round 4 UI10-3 - Clean - 1672x941.png', 4: 'references/drafts/round-4/clean/Rouge lite Game - Round 4 UI10-4 - Clean - 941x1672.png'}
MOMENT, NOTICE = 'first_ride', 'first_ride_cannot_save'
WORD = 'lettering word'
WORDS_SHARE, TENTH = 0.5, 90
# the rivals' sheet: the pick, the earlier take whose stills lie in out/work/title/rival/, the moment shown, and the sheet's words
# (at 1bd95481 this was take 10 beside take 9 under the save's notice; that sheet stays in proof/ as it was written)
RIVAL_NOW, RIVAL_WAS, RIVAL_AT = 'the tall plate\'s take 11, title_tall_t7.png', 'the tall plate\'s take 10, title_tall_t6.png', MOMENT
RIVAL_TITLE, RIVAL_WHAT = 'the upright phone, the ground under the rider, two takes', 'Title painting working sheet, the upright phone, take 11 beside take 10 at 100 percent'
# the sheet's own, px of the sheet
PAD, GAP, LEAD = 32, 28, 34
WEBP, HEAVY = 90, 3_000_000
PAPER, INK, FAINT, WARN = (24, 24, 28), (236, 232, 220), (160, 160, 150), (240, 170, 60)
FACE = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
FONT, SMALL, TITLE = (ImageFont.truetype(FACE, s) for s in (26, 22, 36))


def luminance(rgb):
    c = rgb.astype(np.float64) / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4) @ np.array([0.2126, 0.7152, 0.0722])


def ratio(a, b):
    return (max(a, b) + 0.05) / (min(a, b) + 0.05)


def word_box(family, moment, width):
    """The word's box in the still's pixels: the layout's own, laid at the still's width over the design's."""
    layout = json.load(open(os.path.join(ROOT, 'src', 'ui', 'layouts', 'title', f'{moment}_{family}.json')))
    found = {}

    def walk(o, ox, oy):
        if isinstance(o, list):
            for x in o:
                walk(x, ox, oy)
        elif isinstance(o, dict):
            x, y = ox, oy
            if isinstance(o.get('box'), list):
                x, y = ox + o['box'][0], oy + o['box'][1]
                if o.get('name') == WORD:
                    found['box'] = (x, y, o['box'][2], o['box'][3])
                    found['size'] = o.get('size')
            for child in o.get('children', []):
                walk(child, x, y)

    walk(layout['elements'], 0, 0)
    design = RULES['shapes'][family]['pt'][0]
    s = width / design
    x, y, w, h = found['box']
    return (round(x * s), round(y * s), round((x + w) * s), round((y + h) * s)), found['size'], RULES['shapes'][family]['large_text']


def measure(window, moment=MOMENT, stills=STILLS, bare=BARE):
    still = np.array(Image.open(os.path.join(stills, f'{moment}_{window}.png')).convert('RGB'))
    bare = np.array(Image.open(os.path.join(bare, f'{moment}_{window}.png')).convert('RGB'))
    family = json.load(open(os.path.join(stills, f'{moment}_{window}.controls.json')))['family']
    (x0, y0, x1, y1), size, large = word_box(family, moment, still.shape[1])
    a, b = luminance(still[y0:y1, x0:x1]), luminance(bare[y0:y1, x0:x1])
    up = a - b
    if up.max() <= 0:
        raise SystemExit(f'{window}: the word lightens no pixel of its box: the two stills do not differ there')
    letters = up > WORDS_SHARE * up.max()
    ink, ground = float(np.median(a[letters])), float(np.median(b[letters]))
    near = float(np.percentile(b[letters], TENTH))
    floor = RULES['contrast']['large' if size >= large else 'normal']
    return {'window': window, 'moment': moment, 'family': family, 'box': [x0, y0, x1, y1], 'size': size, 'large_text': large, 'floor': floor, 'letters_px': int(letters.sum()),
            'differ_px': int((still != bare).any(axis=2).sum()), 'middle': ratio(ink, ground), 'nearest_tenth': ratio(ink, near)}


def ui10(n):
    im = Image.open(io.BytesIO(subprocess.check_output(['git', '-C', ROOT, 'show', f'origin/main:{UI10_PATH[n]}'])))
    return im.convert('RGB')


def sheet(still, beside, title, lines, what):
    """A sheet: the title and its lines, then the still at 100 percent and, where given, a picture beside it."""
    w = PAD * 2 + still.width + (GAP + beside[0].width if beside else 0)
    head = PAD + LEAD + 14 + LEAD * len(lines) + LEAD + 8
    made = Image.new('RGB', (w, head + still.height + PAD), PAPER)
    d = ImageDraw.Draw(made)
    d.text((PAD, PAD - 6), title, font=TITLE, fill=INK)
    y = PAD + LEAD + 14
    for text, colour in lines:
        d.text((PAD, y), text, font=SMALL, fill=colour)
        y += LEAD
    d.text((PAD, y), f'THE GAME\'S OWN PAINTER, {still.width} x {still.height}, at 100 percent', font=SMALL, fill=FAINT)
    if beside:
        d.text((PAD + still.width + GAP, y), beside[1], font=SMALL, fill=FAINT)
        made.paste(beside[0], (PAD + still.width + GAP, head))
    made.paste(still, (PAD, head))
    for old in os.listdir(PROOF):
        if old.startswith(f'Dusk Knight - {what} - '):
            os.remove(os.path.join(PROOF, old))
    name = f'Dusk Knight - {what} - {made.width}x{made.height}.webp'
    made.save(os.path.join(PROOF, name), 'WEBP', quality=WEBP, method=6)
    size = os.path.getsize(os.path.join(PROOF, name))
    if size > HEAVY:
        raise SystemExit(f'{name}: {size} B, over {HEAVY}')
    print(f'{name}: {size} B')


def main():
    tree = sys.argv[1]
    notice_in = sys.argv[2] if len(sys.argv) > 2 else 'wide'
    rows = [measure(window) for window in WINDOWS]
    under = [measure(window, NOTICE) for window in WINDOWS]
    # a still and its wordless still that were one picture would measure nothing: each pair is held to differ
    if any(r['differ_px'] == 0 for r in rows + under):
        raise SystemExit('a still and its wordless still do not differ')
    os.makedirs(WORK, exist_ok=True)
    json.dump({'rule': 'research/round7/compose/SCHEMA.md l.284, l.424; src/data/ui/rules.json contrast', 'rows': rows, 'under_the_notice': under}, open(os.path.join(WORK, 'contrast.json'), 'w'), indent=1)
    common = [
        ('A WORKING PICTURE, NOT APPROVED. The painting is bound in NO row of the game: drawn by the game\'s own painter through the kit\'s trial (stills.mjs --trial), not a moment of the game.', WARN),
        ('The rider is a STAND-IN laid for this sheet alone (the picked knight KN1-1, in the layout\'s rider box): no line of the game draws the Title\'s rider today. The lettering is the stand-in set by code.', WARN),
        (tree, FAINT),
    ]
    said = lambda r: f'middle {r["middle"]:.2f} to 1, nearest tenth of the ground {r["nearest_tenth"]:.2f} to 1'
    passes = lambda r: 'PASSES' if min(r['middle'], r['nearest_tenth']) >= r['floor'] else ('UNEVEN GROUND' if r['middle'] >= r['floor'] else 'MISSES')
    for r in rows:
        window = r['window']
        still = Image.open(os.path.join(STILLS, f'{MOMENT}_{window}.png')).convert('RGB')
        ref = ui10(UI10[window])
        by = still.height / ref.height
        ref = ref.resize((round(ref.width * by), still.height), Image.LANCZOS)
        verdict = 'PASSES' if min(r['middle'], r['nearest_tenth']) >= r['floor'] else ('UNEVEN GROUND' if r['middle'] >= r['floor'] else 'MISSES')
        lines = common + [(f'DUSK KNIGHT against what lies behind it (SCHEMA.md l.284 and l.424, on the render): middle {r["middle"]:.2f} to 1, nearest tenth of the ground {r["nearest_tenth"]:.2f} to 1; '
                           f'floor {r["floor"]} to 1 (the word is {r["size"]:g}, large text from {r["large_text"]:g}): {verdict}. {r["letters_px"]} px of letters; the still and its wordless still differ in {r["differ_px"]} px.', INK)]
        sheet(still, (ref, f'UI10-{UI10[window]} (Round 4, clean; layout B, LR123), {UI10_PATH[UI10[window]].split(" - ")[-1][:-4]} scaled by {by:.3f} to the still\'s height'),
              f'The Title\'s painting, working sheet: {WINDOWS[window]}', lines, f'Title painting working sheet, {WINDOWS[window]} at 100 percent beside UI10-{UI10[window]}')
    still = Image.open(os.path.join(STILLS, f'{NOTICE}_{notice_in}.png')).convert('RGB')
    sheet(still, None, f'The Title\'s painting, working sheet: the save\'s notice over it, {WINDOWS[notice_in]}',
          common + [(f'The moment `{NOTICE}`: the notice at the top, and the lettering, RIDE and the rider as the layout lays them under it.', INK),
                    ('DUSK KNIGHT against what lies behind it under the notice (the same measure; floor ' + f'{under[0]["floor"]} to 1): ' + '; '.join(f'{WINDOWS[r["window"]]} {said(r)}, {passes(r)}' for r in under if r['window'] == notice_in) + '.', INK),
                    ('The other three windows under the notice: ' + '; '.join(f'{WINDOWS[r["window"]]} {r["middle"]:.2f} and {r["nearest_tenth"]:.2f}, {passes(r)}' for r in under if r['window'] != notice_in) + '.', FAINT)],
          f'Title painting working sheet, the save notice over it, {WINDOWS[notice_in]} at 100 percent')
    rival = os.path.join(WORK, 'rival')
    if os.path.isdir(rival):
        window = 'phoneUpright'
        was = [measure(window, m, os.path.join(rival, 'stills'), os.path.join(rival, 'bare')) for m in (MOMENT, NOTICE)]
        now = [r for r in rows + under if r['window'] == window]
        old = Image.open(os.path.join(rival, 'stills', f'{RIVAL_AT}_{window}.png')).convert('RGB')
        new = Image.open(os.path.join(STILLS, f'{RIVAL_AT}_{window}.png')).convert('RGB')
        differ = int((np.array(old) != np.array(new)).any(axis=2).sum())
        if old.size != new.size or differ == 0:
            raise SystemExit('the rivals: the two stills do not differ, or are not of one size')
        take = lambda rows_: '; '.join(f'{"under the notice" if r["moment"] == NOTICE else "with no notice"} {r["middle"]:.2f} and {r["nearest_tenth"]:.2f}, {passes(r)}' for r in rows_)
        sheet(new, (old, f'THE EARLIER TAKE ({RIVAL_WAS}), the same moment, at 100 percent'), f'The Title\'s painting, working sheet: {RIVAL_TITLE}',
              common + [(f'LEFT, THE PICK ({RIVAL_NOW}): DUSK KNIGHT against what lies behind it, middle and nearest tenth, floor {now[0]["floor"]} to 1: {take(now)}.', INK),
                        (f'RIGHT, {RIVAL_WAS}: {take(was)}. The two stills differ in {differ} px of {new.width * new.height}.', INK)],
              RIVAL_WHAT)
        rows_all = was
    else:
        rows_all = []
    for r in rows + under + rows_all:
        print(f'{"rival " if r in rows_all else ""}{r["moment"]} {r["window"]}: middle {r["middle"]:.2f}, nearest tenth {r["nearest_tenth"]:.2f}, floor {r["floor"]}, letters {r["letters_px"]} px, differ {r["differ_px"]} px')


if __name__ == '__main__':
    main()
