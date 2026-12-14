#!/usr/bin/env python3
"""THE LOOK SHEET of ribbon.card: the ribbon at the widths a card draws it, on a Level Up card, at 300 percent, on the
computer and on the iPad (the lead's order of Dec 9, 2026, 3:00 PM MT, (e): "your own look of the ribbon at the
widths a card draws it, on a Level Up card, at 300 percent, on a sheet to him and to me"). A WORKING PICTURE.

    python3 assets-src/ui-ribbon-card/look.py

Reads three folders of stills of ONE moment (look.json), each made by tests/world/kit/stills.mjs in the windows wide
and ipad (lay.py's head says the three lines): out/work/floors/ribbon/before (the game as it is: the stand-in pill),
after (the game's own composer and painter drawing ribbon.card at the same boxes, by the tool's trial) and wider (the
same with each state tag wider by what the notches take). This script changes no px of a still but the enlargement
(nearest px, `zoom` whole times), the two small whole views (reduced, named so) and the JPEG's own loss (quality 92).
IT PROVES BEFORE IT WRITES, on the stills (PNG), READ FROM THE DRAWN PICTURE, for each window:
  1 the three stills are of one size and no two are equal; the px in which before and after differ gather into as
    many places as the moment has state tags (look.json `tags`);
  2 THE RIBBON IS DRAWN, not the stand-in: in those places of the still AFTER the bright px (`face_brighter_than`)
    have the cream that make.py measured (measured.json), to within NEAR of 255 a channel;
  3 THE WORD'S INK HOLDS THE CONTRAST THE GOLD WORD HOLDS TODAY: the contrast (the web's rule of relative luminance)
    of the dark px (`ink_darker_than`) to the bright px of those places AFTER is no less than that of the bright px
    (the gold word) to the dark px (the pill) of the same places BEFORE; the four colours are written down;
  4 no two panels that the sheet sets one over the other are equal px for px.
It writes the page and look-sheet.json into proof/. The faults a fresh eye would find are read from
proof/look-faults.txt, written by hand after the look. Reads no clock and no random number."""
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

sys.dont_write_bytecode = True
import numpy as np  # noqa: E402
from PIL import Image, ImageDraw, ImageFont  # noqa: E402
from scipy import ndimage  # noqa: E402

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
J = json.loads((HERE / 'ribbon.json').read_text())
LOOK = json.loads((HERE / 'look.json').read_text())
MEASURED = json.loads((HERE / 'measured.json').read_text())
STILLS = ROOT / 'out/work/floors/ribbon'
OUT = HERE / 'proof'
QUALITY, LIMIT_B = 92, 3_000_000
FONT, BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
PAPER, INK, DIM = (244, 242, 236), (20, 20, 22), (90, 90, 96)
WIDE, EDGE, GAP = 3600, 40, 26       # the page: its width, its margin, the room between panels (px of the page)
NEAR = 14                            # of 255, a channel: how near the drawn face is to the measured cream
CARD = 12                            # px: what differs is grown by this to gather a card's tags into one place
BELOW = 2                            # times `pad`: how much of the card under its tags a panel keeps
SMALL = {'wide': 3, 'ipad': 4}       # the whole views: one px of every so many, for the place only
STATES = (('before', 'THE GAME TODAY: the stand-in, the plain dark pill, the word in gold'),
          ('after', 'ribbon.card AT THE BOXES OF TODAY, the word in the kit\'s ink (style %s)' % LOOK['ink']),
          ('wider', 'ribbon.card, EACH STATE TAG WIDER by what its notches take of the word\'s room'))
WINDOWS = {'wide': 'THE COMPUTER, the wide window', 'ipad': 'THE iPAD'}
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a '
          'copyright line before Brandon\'s word in writing.')


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def wrap(draw, text, f, width):
    lines = []
    for para in text.split('\n'):
        line = ''
        for word in para.split(' '):
            trial = (line + ' ' + word).strip()
            if draw.textlength(trial, font=f) <= width or not line:
                line = trial
            else:
                lines.append(line)
                line = word
        lines.append(line)
    return lines


def luma(rgb):
    return (rgb.astype(np.int64) * np.array(J['luma'], dtype=np.int64)).sum(-1) // sum(J['luma'])


def middle(px):
    return [int(v) for v in np.sort(px, axis=0)[(px.shape[0] - 1) // 2]]


def contrast(a, b):
    def light(c):
        c = np.array(c, dtype=np.float64) / 255
        return float(np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4) @ np.array([0.2126, 0.7152, 0.0722]))
    hi, lo = sorted((light(a), light(b)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)


def differs(a, b):
    return np.abs(a.astype(np.int64) - b.astype(np.int64)).max(-1) > LOOK['differ']


def prove(window):
    """The three stills of a window, what was read on them, and the boxes of its cards' tags."""
    name = f"{LOOK['windows'][window].replace('_computer', '').replace('_ipad', '')}_{window}.png"
    paths = {state: STILLS / state / LOOK['screen'] / name for state, _ in STATES}
    still = {state: np.asarray(Image.open(path).convert('RGB')) for state, path in paths.items()}
    facts = {'stills': {state: {'file': str(path.relative_to(ROOT)), 'sha256': sha(path), 'size': [still[state].shape[1], still[state].shape[0]]} for state, path in paths.items()}}
    assert len({s.shape for s in still.values()}) == 1, f'{window}: the stills are not of one size'
    facts['px_that_differ'] = {}
    for a, b in (('before', 'after'), ('before', 'wider'), ('after', 'wider')):
        count = int(differs(still[a], still[b]).sum())
        assert count > 0 and not np.array_equal(still[a], still[b]), f'{window}: {a} and {b} are equal'
        facts['px_that_differ'][f'{a} and {b}'] = count
    tags, count = ndimage.label(ndimage.binary_closing(differs(still['before'], still['after']), iterations=LOOK['grow']))
    assert count == len(LOOK['tags']), f'{window}: before and after differ in {count} places, not the {len(LOOK["tags"])} state tags'
    places = tags > 0
    facts['state_tags_found'] = count
    facts['tags_px'] = [[s[1].stop - s[1].start, s[0].stop - s[0].start] for s in ndimage.find_objects(tags)]
    read = {}
    for state in ('before', 'after'):
        px = still[state][places]
        light = luma(px)
        read[state] = {'bright': middle(px[light > LOOK['face_brighter_than']]), 'dark': middle(px[light < LOOK['ink_darker_than']])}
    cream = MEASURED['face']['cream']
    off = max(abs(a - b) for a, b in zip(read['after']['bright'], cream))
    assert off <= NEAR, f'{window}: the drawn face {read["after"]["bright"]} is not the measured cream {cream}: the ribbon is not drawn'
    assert max(abs(a - b) for a, b in zip(read['before']['bright'], cream)) > NEAR, f'{window}: the still BEFORE shows the cream already'
    today, now = contrast(read['before']['bright'], read['before']['dark']), contrast(read['after']['bright'], read['after']['dark'])
    assert now >= today, f'{window}: the ink on the cream holds {now:.2f} to 1, less than the gold on the pill, {today:.2f} to 1'
    facts['read_on_the_drawn_picture'] = {
        'today': {'the_gold_word': read['before']['bright'], 'the_dark_pill': read['before']['dark'], 'contrast_to_1': round(today, 2)},
        'the_ribbon': {'the_cream_face': read['after']['bright'], 'the_measured_cream': cream, 'furthest_channel_off': off, 'the_word_s_ink': read['after']['dark'], 'contrast_to_1': round(now, 2)},
    }
    moved = differs(still['before'], still['after']) | differs(still['before'], still['wider'])
    cards, _ = ndimage.label(ndimage.binary_dilation(moved, iterations=CARD))
    pad = LOOK['pad']
    high, wide = moved.shape
    boxes = []
    for s in sorted(ndimage.find_objects(cards), key=lambda s: s[1].start):
        boxes.append((max(0, s[1].start + CARD - pad), max(0, s[0].start + CARD - pad), min(wide, s[1].stop - CARD + pad), min(high, s[0].stop - CARD + BELOW * pad)))
    facts['cards'] = len(boxes)
    return still, facts, boxes


def main():
    what, faults = sys.argv[1] if len(sys.argv) > 1 else '', (OUT / 'look-faults.txt').read_text().strip().split('\n')
    zoom = LOOK['zoom']
    scratch = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    numbers = {'note': 'Written by look.py: what it proved on the stills before it wrote the page.', 'windows': {}}
    env = {**os.environ, 'GIT_NO_LAZY_FETCH': '1'}
    head = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], cwd=ROOT, capture_output=True, text=True, env=env).stdout.strip()
    files = {name: sha(HERE / name) for name in ('ribbon.card.png', 'ribbon.json', 'measured.json', 'make.py', 'trial.json', 'look.json', 'lay.py')}
    numbers['made_on'] = {'head': head, 'files_of_this_folder': files, 'the_take_it_is_made_of': {J['of']['file']: sha(ROOT / J['of']['file'])}}
    blocks = []  # (kind, payload)
    # THE PICTURE
    ground = tuple(MEASURED['not_kept']['the_card_s_parchment']['colour'])
    made, take = Image.open(HERE / J['file']).convert('RGBA'), Image.open(ROOT / J['of']['file']).convert('RGBA')
    assert not np.array_equal(np.asarray(made), np.asarray(take)), 'the picture made is the take'
    numbers['the_picture'] = {'px_that_differ_from_the_take': int((np.asarray(made) != np.asarray(take)).any(-1).sum()), 'ground_of_the_panels': list(ground)}

    def on_ground(im, times):
        big = im.resize((im.width * times, im.height * times), Image.NEAREST)
        panel = Image.new('RGBA', (big.width + 2 * GAP, big.height + 2 * GAP), ground + (255,))
        panel.alpha_composite(big, (GAP, GAP))
        return panel.convert('RGB')
    blocks.append(('head', 'THE PICTURE, %d x %d, at %d00 percent on a ground of the card\'s parchment as measured' % (*J['size'], zoom)))
    blocks.append(('row', [('WHAT IT IS MADE OF: take 2 (RO6), a generated take of the kit\'s earlier round, untouched', on_ground(take, zoom)),
                           ('ribbon.card AS MADE BY SCRIPT: the face toned to the measured cream, the middle a true run', on_ground(made, zoom))]))
    blocks.append(('row', [('the take at 100 percent', on_ground(take, 1)), ('ribbon.card at 100 percent', on_ground(made, 1))]))
    lines = []
    for window, title in WINDOWS.items():
        still, facts, boxes = prove(window)
        numbers['windows'][window] = facts
        r = facts['read_on_the_drawn_picture']
        lines.append(f"{title}: the three stills differ (before and after in {facts['px_that_differ']['before and after']} px, in {facts['state_tags_found']} places, the four state tags); the drawn face is "
                     f"{r['the_ribbon']['the_cream_face']} against the measured cream {r['the_ribbon']['the_measured_cream']}; the word's ink {r['the_ribbon']['the_word_s_ink']} on it holds {r['the_ribbon']['contrast_to_1']} to 1; "
                     f"today the gold word {r['today']['the_gold_word']} on the dark pill {r['today']['the_dark_pill']} holds {r['today']['contrast_to_1']} to 1.")
        blocks.append(('head', f"{title}, {still['before'].shape[1]} x {still['before'].shape[0]}: the tags over each card of the moment {LOOK['moment']}, at {zoom}00 percent, the still's own px"))
        columns = []
        for box in boxes:
            x0, y0, x1, y1 = box
            panels = [Image.fromarray(still[state][y0:y1, x0:x1]).resize(((x1 - x0) * zoom, (y1 - y0) * zoom), Image.NEAREST) for state, _ in STATES]
            for i in range(len(panels)):
                for k in range(i + 1, len(panels)):
                    assert not np.array_equal(np.asarray(panels[i]), np.asarray(panels[k])), f'{window}: two panels of the card at {box} are equal'
            columns.append(panels)
        numbers['windows'][window]['panels'] = {'cards': [list(map(int, b)) for b in boxes], 'no_two_of_a_card_equal': True}
        blocks.append(('cards', columns))
        small = Image.fromarray(still['wider']).reduce(SMALL[window])
        blocks.append(('row', [(f"the whole window with the wider tags, one px of every {SMALL[window]}: for the place only, not for judging", small)]))
    legend = [
        ('WHAT IT IS', 'A WORKING PICTURE, NOT APPROVED, and not called finished before Brandon approves the look sample. ribbon.card, the state tag of a Level Up card (STAND-INS l.312, level_up 131; O6): a cream ribbon with a gold rim and '
         'notched ends, 555 x 108, the ends fixed, the middle a run. Bound in NO row of the game: the panels are the game\'s own composer and painter drawing it through the kit\'s trial of its stills tool.'),
        ('TAKE OR SCRIPT', 'No take was made for this piece: takes made 0, kept 0. The picture is made BY SCRIPT (make.py) of take 2 of the kit\'s earlier round (RO6; painted by look_developer_a; its model is not in the records read here: UNKNOWN), '
         'which stays untouched. The cream is measured on the approved Level Up picture UI3-1 (the letters of "Damage +15%"); the rim\'s gold is the take\'s, measured against UI3-1\'s gold in measured.json. No colour is typed.'),
        ('THE ROWS', ' / '.join(f'{i + 1} {words}' for i, (_, words) in enumerate(STATES)) + '. Row 3 is a look of what the ribbon asks of a layout, NOT a layout: no file of src/ is written. '
         'The game has four state tags today (New, Evolve Ready, Mutation, Held); STAND-INS names a fifth, Found, which no layout holds.'),
        ('THE TREE', f'{head} with this folder\'s files as they stand beside the sheet (their sha256 in proof/look-sheet.json). {what}'),
        ('PROVED BY THE SCRIPT, MEASURED', ' '.join(lines) + ' No two panels of a card are equal px for px. The picture made differs from the take in %d px.' % numbers['the_picture']['px_that_differ_from_the_take']),
        ('MARGIN TICKS', 'None: the sheet draws no tick and no mark on a still.'),
        ('A FRESH EYE WOULD FAULT', ' '.join(f'({i + 1}) {line}' for i, line in enumerate(faults))),
        ('STATUS', STATUS + ' WORKING pictures, not approved: what Brandon has not seen is not approved.'),
    ]
    f_title, f_head, f_body, f_small = font(46, True), font(27, True), font(24), font(21)
    width = WIDE - 2 * EDGE
    # the page's height is found by laying it twice: once to measure, once to draw
    page = None
    for draw_it in (False, True):
        y = EDGE
        d = ImageDraw.Draw(page) if draw_it else scratch

        def text(words, f, fill=INK, x=EDGE, w=width, lead=1.32):
            nonlocal y
            for line in wrap(d, words, f, w):
                if draw_it:
                    d.text((x, y), line, font=f, fill=fill)
                y += int(f.size * lead)
        text('Dusk Knight - WORKING, not approved - ribbon.card, the state tag of a Level Up card: the look at the widths a card draws it, at 300 percent', f_title)
        y += 10
        for label, words in legend:
            text(label, f_head)
            text(words, f_body)
            y += 8
        for kind, payload in blocks:
            y += 14
            if kind == 'head':
                text(payload, f_head)
            elif kind == 'row':
                x, tall = EDGE, 0
                for words, im in payload:
                    if x + im.width > WIDE - EDGE and x > EDGE:
                        x, y, tall = EDGE, y + tall + GAP, 0
                    if draw_it:
                        d.text((x, y), words, font=f_small, fill=DIM)
                        page.paste(im, (x, y + int(f_small.size * 1.5)))
                    x += max(im.width, int(d.textlength(words, font=f_small))) + GAP
                    tall = max(tall, im.height + int(f_small.size * 1.5))
                y += tall
            else:
                x, tall = EDGE, 0
                for panels in payload:
                    w = panels[0].width
                    if x + w > WIDE - EDGE and x > EDGE:
                        x, y, tall = EDGE, y + tall + GAP, 0
                    yy = y
                    for i, im in enumerate(panels):
                        if draw_it:
                            d.text((x, yy), f'{i + 1}', font=f_small, fill=DIM)
                            page.paste(im, (x, yy + int(f_small.size * 1.4)))
                        yy += im.height + int(f_small.size * 1.4) + 6
                    x += w + GAP
                    tall = max(tall, yy - y)
                y += tall
        y += 10
        text('WORKING pictures, not approved. Nothing here is bound, shipped or called finished.', f_head)
        if not draw_it:
            page = Image.new('RGB', (WIDE, y + EDGE), PAPER)
    OUT.mkdir(exist_ok=True)
    name = f'Dusk Knight - Working - ribbon.card on a Level Up card, the look at 300 percent, the computer and the iPad - {page.width}x{page.height}.jpg'
    for old in OUT.glob('Dusk Knight - Working - ribbon.card on a Level Up card*.jpg'):
        old.unlink()
    page.save(OUT / name, 'JPEG', quality=QUALITY)
    size = (OUT / name).stat().st_size
    assert size <= LIMIT_B, f'the page is {size} bytes, over {LIMIT_B}'
    numbers['sheet'] = {'file': name, 'bytes': size, 'quality': QUALITY, 'size': [page.width, page.height], 'sha256': sha(OUT / name)}
    (OUT / 'look-sheet.json').write_text(json.dumps(numbers, indent=1) + '\n')
    print('\n'.join(lines))
    print(f'wrote proof/{name} ({size} bytes)')


if __name__ == '__main__':
    main()
