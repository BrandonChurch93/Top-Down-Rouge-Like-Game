"""THE ONE METHOD OF MEASURING FLASHES (the lead's fx99 of Dec 11, 2026, 12:27 AM MT): the web guide's own terms, typed with their numbers
and their source, counted on the drawn pictures of a ride. One tool for every owner who measures a flash. A measure; no sheet of looks.

NOT A RULE OF THE GAME. game-plan names no count in a second and no area for a weapon's light (GAME-PLAN-settings.md l.36, l.96;
GAME-PLAN-systems.md l.608). The numbers typed below are the guide's and this measure's own; none is a number of the game. What the game
knows is read by name: `sim_step_hz` (src/data/settings.json), the windows and their device scale (src/scenes/test/plan-values.json,
`windows`, which names the plan's line for each), the plan's px a L and mm a L of each window (game-plan/BALANCE-feel.md, the lines so named).

THE GUIDE'S TERMS, READ AT THEIR SOURCE Dec 11, 2026 (quoted where a number hangs on the words):
  [W]  Web Content Accessibility Guidelines (WCAG) 2.2, https://www.w3.org/TR/WCAG22/
  [U]  Understanding Success Criterion 2.3.1, https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html
  [G]  Technique G176, Keeping the flashing area small enough, https://www.w3.org/WAI/WCAG22/Techniques/general/G176
  1. THE BAR [W, 2.3.1]: "Web pages do not contain anything that flashes more than three times in any one second period, or the flash is
     below the general flash and red flash thresholds."
  2. BELOW THE THRESHOLD [W, "general flash and red flash thresholds"] if ANY of these is true: "there are no more than three general
     flashes and / or no more than three red flashes within any one-second period; or the combined area of flashes occurring concurrently
     occupies no more than a total of .006 steradians within any 10 degree visual field on the screen (25% of any 10 degree visual field
     on the screen) at typical viewing distance".
  3. A GENERAL FLASH [W]: "a pair of opposing changes in relative luminance of 10% or more of the maximum relative luminance (1.0) where
     the relative luminance of the darker image is below 0.80; and where 'a pair of opposing changes' is an increase followed by a
     decrease, or a decrease followed by an increase".
  4. A TRANSITION [W, Note 2]: "the change in relative luminance ... between adjacent peaks and valleys in a plot of relative luminance
     ... measurement against time. A flash consists of two opposing transitions."
  5. RELATIVE LUMINANCE [W]: L = 0.2126 * R + 0.7152 * G + 0.0722 * B, each of R, G, B from its byte over 255: at or under 0.04045
     divided by 12.92, else ((c + 0.055) / 1.055) ^ 2.4.
  6. A RED FLASH [W, Note 3]: "a pair of opposing transitions where, one transition is either to or from a state with a value
     R/(R + G + B) that is greater than or equal to 0.8, and the difference between states is more than 0.2 (unitless) in the CIE 1976
     UCS chromaticity diagram"; R, G, B as in 5 [U].
  7. THE AREA AS A PART OF THE VIEW [W, Note 1]: "using a 341 x 256 pixel rectangle anywhere on the displayed screen area when the content
     is viewed at 1024 x 768 pixels will provide a good estimate of a 10 degree visual field for standard screen sizes and viewing
     distances (e.g., 15-17 inch screen at 22-26 inches)." A quarter of it [G]: "a contiguous area of 21,824 sq pixels (any shape)".
  8. HOW IT CARRIES TO ANOTHER SCREEN, A PHONE IN THE HAND AMONG THEM [U]: "On a mobile screen, the image may take up most or all of the
     screen; however, the mobile screen itself takes up a smaller portion of the user's visual field. So the same dimension of the
     flashing content, represented in CSS pixels can still provide a consistent means of assessment. Substituting CSS pixels for the
     original pixel block means that the combined area of flashing becomes 341 x 256 CSS pixels, or a flashing area of 87,296 CSS
     pixels." So the field is 341 by 256 CSS px on every screen, and a CSS px is the window's device px over its device scale (the
     plan's: @1x the computer, @2x the iPad, @3x the phones).
  9. A KNOWN SCREEN AND A KNOWN DISTANCE [G, Formula 2]: the field is 10 degrees wide and 7.5 high; "multiply the viewing distance by
     0.1745 ... to get the width of the rectangle, and multiply the viewing distance by 0.1309 ... to get the height"; times the
     screen's px a length; "Multiply the width of the rectangle by the height and divide by 4."
  10. WHAT THE GUIDE CANNOT SAY [U]: "The specification cannot account for the actual viewing distance that a person chooses. Users that
     are closer to their screens than the idealized viewing distance will be affected by flashing areas that normatively pass."

WHAT THE GUIDE LEAVES OPEN, AND THIS TOOL'S PICK FOR EACH (each a term of the tool, said in every record it writes):
  a. THE CELL. The guide names no cell. The picture is cut into blocks of BLOCK_CSS CSS px a side (0.29 degree of the guide's field); a
     block's state is the mean of its px' linear R, G, B, its relative luminance by 5 of that mean. A flash smaller than a block is
     thinned by the mean; the record says the same counts at blocks 2 and 6 times as wide beside it.
  b. PEAKS AND VALLEYS. A block's plot is read from its first picture on: a rise or a fall is a TRANSITION once it holds CHANGE or more
     between a valley and a peak that are adjacent (a move back of less than CHANGE ends no peak and no valley), and its darker state is
     under DARKER_BELOW. It is dated on the picture where both first hold.
  c. A FLASH IS A WHOLE PAIR: of a block's transitions in a one-second period (the pictures of `sim_step_hz` steps in a row), half, the
     odd one dropped.
  d. "OCCURRING CONCURRENTLY", read two ways and both counted; the bar is held OVER if either is:
     BY THE PLACE: the blocks that EACH flash more than OVER times within one and the same one-second period; their area within any
       one field, against a quarter of the field.
     BY THE MOMENT: the blocks that make a transition of one direction on one and the same picture; where their area within any one
       field is over a quarter of the field the SCREEN makes a large transition on that picture; a large flash is a pair of opposing
       large transitions, and more than OVER of them in a one-second period is over the bar.
  e. THE FIELD is the guide's rectangle, 341 wide and 256 high in CSS px, never turned with the phone, laid wherever it holds the most.
  f. RED. Counted by the block's state (6): its share R / (R + G + B) of the mean linear R, G, B, and its place in the CIE 1976 UCS
     diagram, u' = 4X / (X + 15Y + 3Z), v' = 9Y / (X + 15Y + 3Z), X, Y, Z from linear R, G, B by the sRGB matrix (STATED: the standard's
     own, IEC 61966-2-1, not read at its source here; its Y row is the guide's 5). A block makes a RED TRANSITION on the picture where
     its state stands more than RED_UCS from the state it last settled in and one of the two is a saturated red; it then settles in the
     new state (and settles anew, with no transition, where it has moved as far and neither is a saturated red). A red flash is a
     whole pair (c); the area is counted BY THE PLACE (d). A state darker than DARK in every channel has no colour to measure and is
     never a saturated red (this tool's pick: under it the share is the noise of the last bit).
  g. THE DISTANCE. The plan names no distance of the eye. The record says, by 9 and the plan's own mm a L and px a L of the window, the
     distance of the eye from which on the whole area of the worst second, laid in one field, is under a quarter of the field: nearer
     than that the guide's area may be passed; the guide's own carry (8) stands beside it.
  h. THE STRETCH. A whole ride is some 47,000 pictures; the measure takes STRETCH_STEPS steps in a row of it, those on which the rules
     reported the most events (src/world/effects/dev/dev.ts, busiest): chosen by the ride, by no eye. What lies outside is NOT MEASURED.
     The stretch may be asked for by ONE event of the rules, by the rules' own name for it (still.mjs --busiestby riderHit; the ride
     script's fifth word): the steps in a row where the knight is hit most, which the stretch of every event need not hold. The
     record's `busiest` file says the name.
     A STAND. While a hand of cards is open the world's tick stands still and the steps go on: such steps are steps of the stretch,
     each with its picture (the keeper's row O3486; before it the stills tool passed over them and its job ended red). The record names
     every stand of a run (`standsOfTheWorldTick`: its first step, its steps, the tick that stood). The hand of cards itself is the
     screens' and is drawn by no page of this tool: what it adds to a flash is NOT MEASURED.

  i. WHICH SECOND. BY THE PLACE the record says two one-second periods, which may not be one: the period with the most px of blocks over the
     bar within ONE FIELD (the bar is held to it, `mark` draws it) and the period with the most over the WHOLE WINDOW. Each by its name.
  j. WHAT TRAVELS UNDER THE VIEW. A block is a place of the screen, not of the world: detail of the floor travelling under a moving view
     changes a block and is counted, as the guide counts whatever the screen shows (the floors builder, Dec 11, 2026, 3:01 AM, STATED by him:
     on the computer 378 of 1,173 blocks marked with no light lay far from any weapon). The tool cannot tell a light's block from the
     travel's; the same steps ridden with the light off and measured beside it do.
  k. THE SHARE OF THE TICK. The game draws a picture between two ticks of its rules by a share (scene.draw's second word): what is eased (the
     bodies, the knight, the shake) lies so far between its last place and this tick's; what is laid by the tick does not move with it. The
     guide names no such thing. Every picture of a run is drawn at SHARE_OF_TICK, the tick's start: the capture's film draws there unless told
     (src/app/game.ts, `drawOptions.alpha ?? 0`), the app itself at whatever share its loop leaves (src/app/core.ts), so no share is the game's
     one. MEASURED Dec 11, 2026, 5:52 to 5:57 AM MT, one window and stretch on two pages (the effects' and the floors'): at 0 and at 1 a
     tenth more px over the bar than at 0.5 (51,330 and 51,070 against 45,880; the most flashes of a block 12, 12 and 10), and at one share
     the two pages within three blocks of each other. A run says its share (`reduce --share`; the effects' page writes it; a run of that
     page from before this term was drawn at 0). `measure` takes a run of another share, or of none said, only with --beside, and the
     record then names it: a figure is the method's only at the method's share.

HOW TO RUN IT
  A whole ride at one window, every step below in its order (assets-src/fx-flare/flash_guide_ride.sh):
    sh assets-src/fx-flare/flash_guide_ride.sh <wide|ipad|phoneUpright|phoneSideways> <the stored ride>
  The effects' dev page reads each drawn picture back in the page (src/world/effects/dev/still.mjs --guide; dev.ts, guideBlocks):
    node src/world/effects/dev/still.mjs --windows wide --packed public/assets --out out/work/guide --replay <ride> --busiest 180 [--busiestby riderHit]
    node src/world/effects/dev/still.mjs --windows wide --packed public/assets --out out/work/guide --replay <ride> --guide <step>:180 \
         --guideblock 10 [--flashing reduced|off] [--guidecontrol 60]
    python3 assets-src/fx-flare/flash_guide.py control --folder out/work/guide --window wide --word on
    python3 assets-src/fx-flare/flash_guide.py measure --folder out/work/guide --window wide --words on,reduced,off [--record <file>]
  Any owner's own pictures (one PNG a step, the whole window at its own size, named so that they sort in the order of the steps):
    python3 assets-src/fx-flare/flash_guide.py reduce  --pictures <folder> --folder <out> --window wide --word <a name of the run> --share 0 [--keep worst]
    python3 assets-src/fx-flare/flash_guide.py measure --folder <out> --window wide --words <name>[,<name>] [--beside]
    (--share: the share of the tick YOUR page drew them at, k; the method's is 0. --beside: a run of another share is measured and named so.)
    (--keep worst stores, beside the blocks, the first picture of the worst second, so that `mark` can draw once your own pictures are gone;
     --keep 0,60,120 stores those pictures. Asked for by the floors builder, Dec 11, 2026, 3:01 AM.)
  Where it flashes, for an eye (the blocks over the bar in the worst second, outlined on a stored picture of that second):
    python3 assets-src/fx-flare/flash_guide.py mark --folder out/work/guide --window wide --word on --out <a PNG>
  The tool held to plots, fields and pictures made by hand:
    python3 assets-src/fx-flare/flash_guide.py selftest
"""
import argparse
import json
import math
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]

# the guide's numbers, each by the term above that holds it
LUM = (0.2126, 0.7152, 0.0722)          # 5
KNEE, SLOPE, OFF, DIV, POW = 0.04045, 12.92, 0.055, 1.055, 2.4   # 5
CHANGE = 0.10                            # 3
DARKER_BELOW = 0.80                      # 3
OVER = 3                                 # 1, 2
FIELD_CSS = (341, 256)                   # 7, 8
QUARTER = 0.25                           # 2
RED_SHARE = 0.8                          # 6
RED_UCS = 0.2                            # 6
FIELD_RAD = (0.1745, 0.1309)             # 9
# the tool's own picks
BLOCK_CSS = 10                           # a
COARSER = (2, 6)                         # a: the same counts at blocks so many times as wide
DARK = 1 / 255 / SLOPE                   # f: one step of a byte, linear
STRETCH_STEPS = 180                      # h: the steps in a row measured of a ride, the busiest by the rules' events
CONTROL_EVERY = 60                       # the control: every so many-th picture stored as a PNG too
SHARE_OF_TICK = 0                        # k: the share of the tick every picture of a run is drawn at
XYZ = ((0.4124, 0.3576, 0.1805), LUM, (0.0193, 0.1192, 0.9505))   # f: STATED, the sRGB matrix; its middle row is the guide's 5
WINDOWS = {'wide': 'the computer', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
WHICH_SECOND = ('TWO SECONDS, WHICH MAY NOT BE ONE: `thatWithinOneField_px`, `thatWithinOneField_cssPx2`, `shareOfTheSafeArea`, `thatSecondBeginsAtStep` and '
                '`over` are of the one-second period with the most px of such blocks within ONE FIELD (the bar is held to that one); '
                '`pxOfBlocksOverThreeFlashes_inOneAndTheSameSecond` is of the period with the most over the WHOLE WINDOW. Each is said whole below.')
TRAVEL = ('A block is a place of the SCREEN, not of the world: detail of the floor that travels under a moving view changes a block and is counted, '
          'as the guide counts whatever the screen shows. The tool cannot say which block is a light\'s and which the travel\'s: a ride of the same '
          'steps with the light off, measured beside it, does.')
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a '
        'copyright line before Brandon\'s word in writing.')


def die(why):
    print(f'flash guide: {why}', file=sys.stderr)
    sys.exit(1)


def hz():
    return int(json.loads((ROOT / 'src/data/settings.json').read_text())['sim_step_hz']['value'])


def plan_window(name):
    """The window as the plan gives it: its px, its device scale, and its mm a px where the plan's line is in the tree."""
    w = json.loads((ROOT / 'src/scenes/test/plan-values.json').read_text())['windows'].get(name)
    if not w:
        die(f'the plan names no window {name}')
    mm_px = None
    f = ROOT / w['file']
    if f.exists():
        lines = f.read_text().splitlines()
        row = [c.strip() for c in lines[w['line'] - 1].split('|')]
        head = next(([c.strip() for c in l.split('|')] for l in reversed(lines[:w['line'] - 1]) if l.startswith('| Device shape')), None)
        if head and 'Scale (px / L)' in head and 'Physical size (mm / L)' in head:
            mm_px = float(row[head.index('Physical size (mm / L)')]) / float(row[head.index('Scale (px / L)')])
    return {'width': w['widthPx'], 'height': w['heightPx'], 'scale': w['deviceScale'], 'mmPerPx': mm_px, 'planLine': f'{w["file"]} l.{w["line"]}'}


def linear():
    c = np.arange(256) / 255
    return np.where(c <= KNEE, c / SLOPE, ((c + OFF) / DIV) ** POW)


def blocks_of_picture(file, width, height, block):
    """The tool's own reading of one stored picture: by block the means of linear R, G, B and the count of its px of saturated red."""
    from PIL import Image
    im = Image.open(file)
    if im.size != (width, height):
        die(f'{file} is {im.size}, the window is {(width, height)}: a picture is never read at another size than its own')
    a = linear()[np.asarray(im.convert('RGB'))]
    rows, cols = height // block, width // block
    a = a[:rows * block, :cols * block]
    red = (a[..., 0] >= RED_SHARE * a.sum(-1)) & (a[..., 0] > 0)
    out = np.zeros((rows, cols, 4), np.float32)
    out[..., :3] = a.reshape(rows, block, cols, block, 3).mean((1, 3))
    out[..., 3] = red.reshape(rows, block, cols, block).sum((1, 3))
    return out


def share_of(facts):
    """The share of the tick a run was drawn at (k): what its facts say; the effects' page before the term (its facts name `fromStep`) drew at 0; else not said."""
    if 'shareOfTheTick' in facts:
        return facts['shareOfTheTick']
    return 0 if 'fromStep' in facts else None


def stands_of(steps, ticks):
    """The stands of the world's tick in a run (h): each run of pictures whose tick is the tick of the picture before; None where the facts say no ticks."""
    if not ticks:
        return None
    out = []
    for i in range(1, len(ticks)):
        if ticks[i] != ticks[i - 1]:
            continue
        if out and out[-1]['fromStep'] + out[-1]['steps'] == steps[i] and out[-1]['tick'] == ticks[i]:
            out[-1]['steps'] += 1
        else:
            out.append({'fromStep': steps[i], 'steps': 1, 'tick': ticks[i]})
    return out


def load(folder, word, window):
    facts = json.loads((folder / f'guide-{word}-{window}.json').read_text())
    if facts['blockCss'] != BLOCK_CSS:
        die(f'{word}: its blocks are {facts["blockCss"]} CSS px, the tool\'s are {BLOCK_CSS}')
    w = plan_window(window)
    if (facts['width'], facts['height'], facts['deviceScale']) != (w['width'], w['height'], w['scale']):
        die(f'{word}: its window is not the plan\'s {window}')
    a = np.fromfile(folder / f'guide-{word}-{window}.f32', np.float32)
    n, rows, cols = facts['pictures'], facts['rows'], facts['cols']
    if a.size != n * rows * cols * 4:
        die(f'{word}: {a.size} numbers stand, {n * rows * cols * 4} were told')
    return facts, a.reshape(n, rows, cols, 4), w


def reduce(a):
    """Any owner's own pictures of a ride, one PNG a step, brought to the blocks the page makes of its own."""
    w = plan_window(a.window)
    block = BLOCK_CSS * w['scale']
    files = sorted(Path(a.pictures).glob('*.png'))
    if len(files) < 2:
        die('fewer than two pictures')
    folder = ROOT / a.folder
    folder.mkdir(parents=True, exist_ok=True)
    out = folder / f'guide-{a.word}-{a.window}.f32'
    with out.open('wb') as to:
        for f in files:
            b = blocks_of_picture(f, w['width'], w['height'], block)
            to.write(b.tobytes())
    rows, cols = w['height'] // block, w['width'] // block
    facts = {'window': a.window, 'width': w['width'], 'height': w['height'], 'deviceScale': w['scale'], 'blockCss': BLOCK_CSS, 'blockPx': block, 'rows': rows,
             'cols': cols, 'pictures': len(files), 'hz': hz(), 'steps': list(range(len(files))), 'from': 'stored pictures, read by the tool',
             'first': files[0].name, 'last': files[-1].name, 'shareOfTheTick': getattr(a, 'share', None)}
    keep = getattr(a, 'keep', None)
    if keep:
        # --keep: pictures stored beside the blocks, so that `mark` has one to draw on once the owner's own pictures are gone
        if keep == 'worst':
            S = np.fromfile(out, np.float32).reshape(len(files), rows, cols, 4)
            fw, fh = FIELD_CSS[0] * w['scale'], FIELD_CSS[1] * w['scale']
            got = count(lum(S), hz(), block, fw, fh, round(fw * fh * QUARTER), w['scale'])
            which = [got['thatSecond']] if got['over'][got['thatSecond']].any() else []
            if not which:
                print('flash guide: --keep worst: no block flashes more than the bar in any second: no picture is kept', flush=True)
        else:
            which = sorted({int(k) for k in keep.split(',')})
            if which and not (0 <= which[0] and which[-1] < len(files)):
                die(f'--keep {keep}: the pictures are 0 to {len(files) - 1}')
        import shutil
        (folder / 'guide-control').mkdir(exist_ok=True)
        facts['control'] = []
        for i in which:
            to = folder / 'guide-control' / f'{a.word}-{a.window}-{i:05d}.png'
            shutil.copyfile(files[i], to)
            facts['control'].append({'i': i, 'file': str(to.relative_to(ROOT)) if to.is_relative_to(ROOT) else str(to), 'of': files[i].name})
        facts['kept'] = keep
    (folder / f'guide-{a.word}-{a.window}.json').write_text(json.dumps(facts) + '\n')
    print(f'flash guide: {out}: {len(files)} pictures, {rows} by {cols} blocks of {block} px' + (f'; kept {[c["of"] for c in facts["control"]]}' if keep else ''), flush=True)


def control(a):
    """The page's reading of a picture against the tool's own reading of the same picture stored as a PNG: the same numbers wanted."""
    folder = ROOT / a.folder
    facts, b, w = load(folder, a.word, a.window)
    if not facts.get('control'):
        die('no picture was stored for the control (--guidecontrol)')
    worst, reds = 0.0, 0
    for c in facts['control']:
        mine = blocks_of_picture(ROOT / c['file'], w['width'], w['height'], facts['blockPx'])
        worst = max(worst, float(np.abs(mine[..., :3] - b[c['i'], ..., :3]).max()))
        reds += int((mine[..., 3] != b[c['i'], ..., 3]).sum())
    ok = worst <= 1e-6 and reds == 0
    said = {'word': a.word, 'window': a.window, 'picturesCompared': len(facts['control']), 'largestDifferenceOfABlocksMean_noughtWanted': worst,
            'blocksWhoseCountOfRedPxDiffers_noughtWanted': reds, 'equal': ok}
    (folder / f'control-{a.word}-{a.window}.json').write_text(json.dumps(said) + '\n')
    print('flash guide: control', json.dumps(said), flush=True)
    if not ok:
        die('the page\'s reading and the tool\'s differ')


def transitions(L):
    """By picture and block: +1 where a rise becomes a transition, -1 where a fall does (b of the picks), else 0."""
    n = L.shape[0]
    tr = np.zeros(L.shape, np.int8)
    d = np.zeros(L.shape[1:], np.int8)
    lo, hi, ext = L[0].copy(), L[0].copy(), L[0].copy()
    pending = np.zeros(L.shape[1:], bool)
    for t in range(1, n):
        v = L[t]
        unknown, rising, falling = d == 0, d == 1, d == -1
        lo, hi = np.minimum(lo, v), np.maximum(hi, v)
        up0 = unknown & (v - lo >= CHANGE)
        dn0 = unknown & ~up0 & (hi - v >= CHANGE)
        ext = np.where(rising & (v > ext), v, ext)
        ext = np.where(falling & (v < ext), v, ext)
        back_dn = rising & (ext - v >= CHANGE)
        back_up = falling & (v - ext >= CHANGE)
        # a fall of CHANGE or more whose darker state now comes under the guide's 0.80
        late = falling & pending & ~back_up & (ext < DARKER_BELOW)
        tr[t][late] = -1
        pending[late] = False
        new_up = up0 | back_up
        valley = np.where(up0, lo, ext)
        tr[t][new_up & (valley < DARKER_BELOW)] = 1
        new_dn = dn0 | back_dn
        tr[t][new_dn & (v < DARKER_BELOW)] = -1
        pending = np.where(new_dn, v >= DARKER_BELOW, np.where(new_up, False, pending))
        d = np.where(new_up, 1, np.where(new_dn, -1, d)).astype(np.int8)
        ext = np.where(new_up | new_dn, v, ext)
    return tr


def most_in_field(mask, block, fw, fh, scale):
    """The most px of the blocks of `mask` that one field of fw by fh px holds, laid wherever it holds the most. Counted on the grid of CSS px
    (a block and the field are whole CSS px), and said in device px."""
    if not mask.any():
        return 0
    b = block // scale
    m = np.repeat(np.repeat(mask.astype(np.int32), b, 0), b, 1)
    fh, fw = min(fh // scale, m.shape[0]), min(fw // scale, m.shape[1])
    s = np.zeros((m.shape[0] + 1, m.shape[1] + 1), np.int64)
    s[1:, 1:] = m.cumsum(0).cumsum(1)
    box = s[fh:, fw:] - s[:-fh, fw:] - s[fh:, :-fw] + s[:-fh, :-fw]
    return int(box.max()) * scale * scale


def count(L, per_s, block, fw, fh, safe, scale):
    n, rows, cols = L.shape
    tr = transitions(L)
    c = np.concatenate([np.zeros((1, rows, cols), np.int32), np.abs(tr).astype(np.int32).cumsum(0)])
    starts = max(1, n - per_s + 1)
    flashes = (c[per_s:per_s + starts] - c[:starts]) // 2 if n >= per_s else (c[-1:] - c[:1]) // 2
    over = flashes > OVER
    # by the place
    px_all = over.sum((1, 2)) * block * block
    in_field, at = 0, 0
    for s in np.argsort(-px_all):
        if px_all[s] <= in_field:
            break
        got = most_in_field(over[s], block, fw, fh, scale)
        if got > in_field:
            in_field, at = got, int(s)
    # by the moment
    big = []            # (picture, direction, px within a field)
    most_moment = 0
    for t in range(n):
        for way in (1, -1):
            m = tr[t] == way
            if int(m.sum()) * block * block <= min(most_moment, safe):
                continue
            got = most_in_field(m, block, fw, fh, scale)
            most_moment = max(most_moment, got)
            if got > safe:
                big.append((t, way))
    pairs, last = [], 0
    for t, way in big:      # opposing large transitions, in the order of the pictures
        if way != last:
            pairs.append(t)
            last = way
    large_flashes = 0
    for s in range(starts):
        large_flashes = max(large_flashes, sum(1 for t in pairs if s <= t < s + per_s) // 2)
    return {'tr': tr, 'flashes': flashes, 'over': over, 'mostFlashes': int(flashes.max()), 'pxOverAnySecond': int(over.any(0).sum()) * block * block,
            'pxOverInOneSecond': int(px_all.max()), 'pxOverInOneSecondInOneField': in_field, 'thatSecond': at,
            'thatSecondOverTheWindow': int(px_all.argmax()), 'pxOverInThatSecond': int(px_all[at]),
            'mostPxOfOneMomentInOneField': most_moment, 'largeTransitions': len(big), 'largeFlashesInASecond': large_flashes}


def red_transitions(S):
    """By picture and block: 1 where the block makes a red transition (f of the picks), else 0."""
    R, G, B = S[..., 0].astype(np.float64), S[..., 1].astype(np.float64), S[..., 2].astype(np.float64)
    X, Y, Z = (m[0] * R + m[1] * G + m[2] * B for m in XYZ)
    d = X + 15 * Y + 3 * Z
    lit = np.maximum(np.maximum(R, G), B) >= DARK
    dd = np.where(lit, d, 1.0)
    u, v = np.where(lit, 4 * X / dd, 0.0), np.where(lit, 9 * Y / dd, 0.0)
    red = lit & (R / np.where(lit, R + G + B, 1.0) >= RED_SHARE)
    tr = np.zeros(R.shape, np.int8)
    au, av, ared, alit = u[0].copy(), v[0].copy(), red[0].copy(), lit[0].copy()
    for t in range(1, R.shape[0]):
        far = lit[t] & alit & (np.hypot(u[t] - au, v[t] - av) > RED_UCS)
        tr[t][far & (red[t] | ared)] = 1
        settle = far | (lit[t] & ~alit)
        au, av = np.where(settle, u[t], au), np.where(settle, v[t], av)
        ared, alit = np.where(settle, red[t], ared), alit | lit[t]
    return tr, red


def count_red(S, per_s, block, fw, fh, scale):
    tr, red = red_transitions(S)
    n, rows, cols = tr.shape
    c = np.concatenate([np.zeros((1, rows, cols), np.int32), tr.astype(np.int32).cumsum(0)])
    starts = max(1, n - per_s + 1)
    flashes = (c[per_s:per_s + starts] - c[:starts]) // 2 if n >= per_s else (c[-1:] - c[:1]) // 2
    over = flashes > OVER
    px_all = over.sum((1, 2)) * block * block
    in_field, at = 0, 0
    for s in np.argsort(-px_all):
        if px_all[s] <= in_field:
            break
        got = most_in_field(over[s], block, fw, fh, scale)
        if got > in_field:
            in_field, at = got, int(s)
    return {'states': int(red.sum()), 'transitions': int(tr.sum()), 'mostFlashes': int(flashes.max()), 'pxOverInOneSecond': int(px_all.max()),
            'pxOverInOneSecondInOneField': in_field, 'thatSecond': at, 'thatSecondOverTheWindow': int(px_all.argmax()),
            'pxOverInThatSecond': int(px_all[at])}


def coarser(S, k):
    n, rows, cols, _ = S.shape
    r, c = rows // k, cols // k
    return S[:, :r * k, :c * k, :3].reshape(n, r, k, c, k, 3).mean((2, 4))


def lum(S):
    return S[..., 0] * LUM[0] + S[..., 1] * LUM[1] + S[..., 2] * LUM[2]


def measure(a):
    folder = ROOT / a.folder
    per_s = hz()
    said = {'line': LINE, 'tool': 'assets-src/fx-flare/flash_guide.py', 'sources': {
        'W': 'https://www.w3.org/TR/WCAG22/ (2.3.1; general flash and red flash thresholds; relative luminance)',
        'U': 'https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html',
        'G': 'https://www.w3.org/WAI/WCAG22/Techniques/general/G176'},
        'terms': {'changeOfRelativeLuminance': CHANGE, 'theDarkerStateBelow': DARKER_BELOW, 'flashesInASecondOver': OVER, 'fieldCssPx': FIELD_CSS,
                  'shareOfTheField': QUARTER, 'safeAreaCssPx2': round(FIELD_CSS[0] * FIELD_CSS[1] * QUARTER), 'saturatedRedShare': RED_SHARE, 'redDifferenceInTheUcsDiagramOver': RED_UCS,
                  'blockCssPx': BLOCK_CSS, 'stretchSteps': STRETCH_STEPS, 'stepsInASecond_byName_sim_step_hz': per_s, 'shareOfTheTick': SHARE_OF_TICK},
        'whatTravelsUnderTheView': TRAVEL,
        'window': a.window, 'main': a.main, 'head': a.head, 'wordsNotAtTheMethodsShare': [], 'words': {}}
    beside = bool(getattr(a, 'beside', False))
    for word in a.words.split(','):
        facts, S, w = load(folder, word, a.window)
        share = share_of(facts)
        if share != SHARE_OF_TICK:
            if not beside:
                die(f'{word}: drawn at the share {share} of the tick (None: its facts say none); the method\'s is {SHARE_OF_TICK}. With --beside it is measured, '
                    f'and the record names it as no figure of the method')
            said['wordsNotAtTheMethodsShare'].append(word)
        scale, block = w['scale'], facts['blockPx']
        fw, fh = FIELD_CSS[0] * scale, FIELD_CSS[1] * scale
        safe = round(fw * fh * QUARTER)
        n = S.shape[0]
        got = count(lum(S), per_s, block, fw, fh, safe, scale)
        rd = count_red(S, per_s, block, fw, fh, scale)
        red_states = rd['states']
        css = scale * scale
        m = {
            'replay': facts.get('replay'), 'rideAs': facts.get('rideAs'), 'flashing': facts.get('flashing'), 'sceneReduce': facts.get('sceneReduce'), 'looksWhoseAddedLightIsNotLaid': facts.get('unlit') or [],
            'shareOfTheTick': share, 'pictures': n, 'steps': [facts['steps'][0], facts['steps'][-1]], 'ticks': [facts['ticks'][0], facts['ticks'][-1]] if facts.get('ticks') else None,
            'standsOfTheWorldTick': stands_of(facts['steps'], facts.get('ticks')),
            'windowPx': [w['width'], w['height']], 'deviceScale': scale, 'blockPx': block, 'fieldPx': [fw, fh], 'safeAreaPx': safe,
            'mostFlashesOfABlockInAOneSecondPeriod': got['mostFlashes'],
            'byThePlace': {
                'pxOfBlocksOverThreeFlashes_anySecondLaidTogether': got['pxOverAnySecond'],
                'pxOfBlocksOverThreeFlashes_inOneAndTheSameSecond': got['pxOverInOneSecond'],
                'thatWithinOneField_px': got['pxOverInOneSecondInOneField'],
                'thatWithinOneField_cssPx2': round(got['pxOverInOneSecondInOneField'] / css),
                'shareOfTheSafeArea': round(got['pxOverInOneSecondInOneField'] / safe, 3),
                'thatSecondBeginsAtStep': facts['steps'][got['thatSecond']],
                'whichSecond': WHICH_SECOND,
                'theSecondWithTheMostInOneField': {'beginsAtStep': facts['steps'][got['thatSecond']], 'withinOneField_px': got['pxOverInOneSecondInOneField'],
                                                   'overTheWholeWindow_px': got['pxOverInThatSecond']},
                'theSecondWithTheMostOverTheWholeWindow': {'beginsAtStep': facts['steps'][got['thatSecondOverTheWindow']],
                                                           'overTheWholeWindow_px': got['pxOverInOneSecond']},
                'over': bool(got['pxOverInOneSecondInOneField'] > safe)},
            'byTheMoment': {
                'mostPxOfTransitionsOfOneDirectionOnOnePictureWithinOneField': got['mostPxOfOneMomentInOneField'],
                'thatInCssPx2': round(got['mostPxOfOneMomentInOneField'] / css),
                'shareOfTheSafeArea': round(got['mostPxOfOneMomentInOneField'] / safe, 3),
                'largeTransitions': got['largeTransitions'], 'mostLargeFlashesInAOneSecondPeriod': got['largeFlashesInASecond'],
                'over': bool(got['largeFlashesInASecond'] > OVER)},
            'red': {'blockStatesOfSaturatedRed': rd['states'], 'mostPxOfSaturatedRedOnOnePicture': int(S[..., 3].sum((1, 2)).max()),
                    'redTransitions': rd['transitions'], 'mostRedFlashesOfABlockInAOneSecondPeriod': rd['mostFlashes'],
                    'pxOfBlocksOverThreeRedFlashes_inOneAndTheSameSecond': rd['pxOverInOneSecond'],
                    'thatWithinOneField_px': rd['pxOverInOneSecondInOneField'],
                    'theSecondWithTheMostInOneField': {'beginsAtStep': facts['steps'][rd['thatSecond']], 'withinOneField_px': rd['pxOverInOneSecondInOneField'],
                                                       'overTheWholeWindow_px': rd['pxOverInThatSecond']},
                    'theSecondWithTheMostOverTheWholeWindow': {'beginsAtStep': facts['steps'][rd['thatSecondOverTheWindow']],
                                                               'overTheWholeWindow_px': rd['pxOverInOneSecond']},
                    'shareOfTheSafeArea': round(rd['pxOverInOneSecondInOneField'] / safe, 3),
                    'over': bool(rd['pxOverInOneSecondInOneField'] > safe)},
            'atCoarserBlocks': {},
        }
        m['overTheGuidesBar'] = bool(m['byThePlace']['over'] or m['byTheMoment']['over'] or m['red']['over'])
        if w['mmPerPx']:
            area_mm2 = got['pxOverInOneSecond'] * w['mmPerPx'] ** 2
            m['byTheScreenAndTheEye'] = {'mmPerPx_fromThePlan': round(w['mmPerPx'], 4), 'planLine': w['planLine'],
                                         'theWholeAreaOfTheWorstSecond_mm2': round(area_mm2, 1),
                                         'underAQuarterOfTheFieldFromThisDistanceOfTheEyeOn_mm': round(math.sqrt(area_mm2 / (QUARTER * FIELD_RAD[0] * FIELD_RAD[1])))}
        for k in COARSER:
            g = count(lum(coarser(S, k)), per_s, block * k, fw, fh, safe, scale)
            m['atCoarserBlocks'][f'{BLOCK_CSS * k} css px'] = {'mostFlashes': g['mostFlashes'], 'pxOverInOneSecond': g['pxOverInOneSecond'],
                                                               'withinOneField_px': g['pxOverInOneSecondInOneField'], 'largeTransitions': g['largeTransitions']}
        said['words'][word] = m
        b = m['byThePlace']
        print(f'{a.window} {word}: most flashes {m["mostFlashesOfABlockInAOneSecondPeriod"]}; place: {b["pxOfBlocksOverThreeFlashes_inOneAndTheSameSecond"]} px in one second, '
              f'{b["thatWithinOneField_px"]} px in one field = {b["thatWithinOneField_cssPx2"]} css px2 = {b["shareOfTheSafeArea"]} of the safe area (step {b["thatSecondBeginsAtStep"]}); '
              f'moment: {m["byTheMoment"]["shareOfTheSafeArea"]} of the safe area, large transitions {m["byTheMoment"]["largeTransitions"]}; '
              f'red: states {red_states}, transitions {rd["transitions"]}, most flashes {rd["mostFlashes"]}, {m["red"]["shareOfTheSafeArea"]} of the safe area; eye {m.get("byTheScreenAndTheEye", {}).get("underAQuarterOfTheFieldFromThisDistanceOfTheEyeOn_mm")} mm; '
              f'coarser {json.dumps(m["atCoarserBlocks"])}; OVER {m["overTheGuidesBar"]}'
              + ('' if share == SHARE_OF_TICK else f'; BESIDE THE METHOD: drawn at the share {share} of the tick, the method\'s is {SHARE_OF_TICK}'), flush=True)
    if a.record:
        out = Path(a.record) if Path(a.record).is_absolute() else ROOT / a.record
        if out.exists():
            die(f'{out.name} stands: a record is never written over')
        out.write_text(json.dumps(said, indent=1) + '\n')
        print(out, flush=True)


def mark(a):
    """WHERE IT FLASHES, for an eye: the blocks that each flash more than OVER times in the worst one-second period (BY THE PLACE), drawn as
    outlines on a stored picture of that second (the control's), cut to the place with a margin. A picture of a measure, no sheet of looks."""
    from PIL import Image, ImageDraw
    folder = ROOT / a.folder
    facts, S, w = load(folder, a.word, a.window)
    scale, block = w['scale'], facts['blockPx']
    fw, fh = FIELD_CSS[0] * scale, FIELD_CSS[1] * scale
    got = count(lum(S), hz(), block, fw, fh, round(fw * fh * QUARTER), scale)
    s, m = got['thatSecond'], got['over'][got['thatSecond']]
    if not m.any():
        die('no block flashes more than the bar in any second: nothing to mark')
    inside = [c for c in facts.get('control') or [] if s <= c['i'] < s + hz()]
    if not inside:
        die(f'no stored picture lies in the worst second (pictures {s} to {s + hz() - 1}): of the page, --guidecontrol; of your own pictures, reduce --keep worst')
    c = inside[0]
    im = Image.open(ROOT / c['file']).convert('RGB')
    d = ImageDraw.Draw(im)
    ys, xs = np.nonzero(m)
    for y, x in zip(ys, xs):
        d.rectangle([x * block, y * block, x * block + block - 1, y * block + block - 1], outline=(0, 255, 255), width=scale)
    margin = 15 * block
    box = (max(0, int(xs.min()) * block - margin), max(0, int(ys.min()) * block - margin),
           min(w['width'], (int(xs.max()) + 1) * block + margin), min(w['height'], (int(ys.max()) + 1) * block + margin))
    cut = im.crop(box)
    out = Path(a.out) if Path(a.out).is_absolute() else ROOT / a.out
    if out.exists():
        die(f'{out.name} stands: a picture is never written over')
    cut.save(out)
    said = {'picture': str(out), 'size': list(cut.size), 'bytes': out.stat().st_size, 'theSecondBeginsAtStep': facts['steps'][s],
            'thatSecondIs': 'the one-second period with the most px of such blocks within one field; EVERY block of it over the bar is marked, over the whole window',
            'thePictureIsOfStep': facts['steps'][c['i']], 'blocksMarked': int(m.sum()), 'pxMarked': int(m.sum()) * block * block,
            'cutFromTheWindowAt': list(box)}
    print(json.dumps(said), flush=True)
    return said


def selftest(a):
    """Plots made by hand, and what the guide's words give for each: the tool is held to them before it is trusted on a ride."""
    def tr(v):
        return transitions(np.array(v, float).reshape(-1, 1, 1))[:, 0, 0].tolist()
    cases = [
        ('four flashes between 0.3 and 0.5', [.3, .5, .3, .5, .3, .5, .3, .5, .3], [0, 1, -1, 1, -1, 1, -1, 1, -1]),
        ('moves under a tenth are no transition', [.3, .35, .3, .39, .3, .38], [0, 0, 0, 0, 0, 0]),
        ('a rise in small steps is one transition, dated where it holds a tenth', [.3, .36, .33, .41, .38, .5, .2], [0, 0, 0, 1, 0, 0, -1]),
        ('no flash where the darker state is 0.80 or more', [.85, .99, .85, .99, .85], [0, 0, 0, 0, 0]),
        ('a fall counts once its darker state is under 0.80', [.95, .82, .79, .95], [0, 0, -1, 1]),
        ('a still picture, then one flash', [.5, .5, .5, .9, .9, .5], [0, 0, 0, 1, 0, -1]),
    ]
    for what, plot, want in cases:
        if tr(plot) != want:
            die(f'selftest: {what}: {tr(plot)}, wanted {want}')
    # a field of 341 by 256 CSS px holds a square of 100 CSS px whole, at any device scale
    for scale in (1, 2, 3):
        m = np.zeros((40, 60), bool)
        m[5:15, 20:30] = True
        got = most_in_field(m, BLOCK_CSS * scale, FIELD_CSS[0] * scale, FIELD_CSS[1] * scale, scale)
        if got != 100 * 100 * scale * scale:
            die(f'selftest: the field at scale {scale} holds {got} px of the square')
    # two squares farther apart than the field is wide are never in one field
    m = np.zeros((40, 80), bool)
    m[5:15, 0:10] = True
    m[5:15, 60:70] = True
    if most_in_field(m, BLOCK_CSS, FIELD_CSS[0], FIELD_CSS[1], 1) != 100 * 100:
        die('selftest: two squares far apart were laid in one field')
    # sixty pictures a second, a block that flashes five times in a second, alone: counted five, its area its own
    L = np.full((120, 30, 40), 0.3)
    for k in range(5):
        L[6 + 10 * k:9 + 10 * k, 10:13, 10:13] = 0.6
    g = count(L, 60, BLOCK_CSS, FIELD_CSS[0], FIELD_CSS[1], round(FIELD_CSS[0] * FIELD_CSS[1] * QUARTER), 1)
    if g['mostFlashes'] != 5 or g['pxOverInOneSecondInOneField'] != 9 * BLOCK_CSS * BLOCK_CSS or g['largeTransitions'] != 0:
        die(f'selftest: the flashing square: {g["mostFlashes"]} flashes, {g["pxOverInOneSecondInOneField"]} px, {g["largeTransitions"]} large transitions')
    # the whole picture flashing four times in a second is over by the moment and by the place
    L = np.full((120, 30, 40), 0.3)
    for k in range(4):
        L[10 + 12 * k:16 + 12 * k] = 0.6
    g = count(L, 60, BLOCK_CSS, FIELD_CSS[0], FIELD_CSS[1], round(FIELD_CSS[0] * FIELD_CSS[1] * QUARTER), 1)
    if g['mostFlashes'] != 4 or g['largeFlashesInASecond'] != 4 or g['pxOverInOneSecondInOneField'] <= round(FIELD_CSS[0] * FIELD_CSS[1] * QUARTER):
        die(f'selftest: the flashing picture: {g["mostFlashes"]} flashes, {g["largeFlashesInASecond"]} large flashes')
    # a square between grey and a saturated red four times in a second: four red flashes; between two reds that stand close: none
    S = np.zeros((120, 30, 40, 4), np.float32)
    S[..., :3] = 0.2
    for k in range(4):
        S[10 + 12 * k:16 + 12 * k, 10:13, 10:13, :3] = (0.5, 0.02, 0.02)
        S[10 + 12 * k:16 + 12 * k, 20:23, 10:13, :3] = (0.5, 0.2, 0.2)
    S[:, 2:5, 30:33, :3] = (0.5, 0.02, 0.02)
    S[10:16, 2:5, 30:33, :3] = (0.6, 0.03, 0.02)
    g = count_red(S, 60, BLOCK_CSS, FIELD_CSS[0], FIELD_CSS[1], 1)
    if g['mostFlashes'] != 4 or g['transitions'] != 8 * 9 or g['pxOverInOneSecondInOneField'] != 9 * BLOCK_CSS * BLOCK_CSS:
        die(f'selftest: the red square: {g["mostFlashes"]} red flashes, {g["transitions"]} red transitions, {g["pxOverInOneSecondInOneField"]} px')
    bad = []
    # WHICH SECOND (the floors builder's note of Dec 11, 3:01 AM): a second with a small square whole in one field, and a later second with
    # more blocks over the window in two groups too far apart for one field: the two "worst seconds" are not one second, and each is told
    L = np.full((180, 30, 40), 0.3)
    for k in range(4):
        L[6 + 10 * k:9 + 10 * k, 10:13, 10:13] = 0.6
        L[106 + 10 * k:109 + 10 * k, 5:8, 0:2] = 0.6
        L[106 + 10 * k:109 + 10 * k, 5:8, 38:40] = 0.6
    g = count(L, 60, BLOCK_CSS, FIELD_CSS[0], FIELD_CSS[1], round(FIELD_CSS[0] * FIELD_CSS[1] * QUARTER), 1)
    one = BLOCK_CSS * BLOCK_CSS
    told = (g['thatSecond'], g.get('thatSecondOverTheWindow'), g['pxOverInOneSecondInOneField'], g.get('pxOverInThatSecond'), g['pxOverInOneSecond'])
    if not (0 <= told[0] <= 6 and told[1] is not None and 46 <= told[1] <= 106 and told[2:] == (9 * one, 9 * one, 12 * one)):
        bad.append(f'which second: the second of the most in one field, the second of the most over the window, the px in one field, the px of '
                   f'that second over the window, the most px over the window: {told}; wanted 0 to 6, 46 to 106, {9 * one}, {9 * one}, {12 * one}')
    # REDUCE --keep worst, THEN MARK (his first note): an owner's own pictures, a square of nine blocks flashing four times in a second; the
    # folder that `reduce` made holds a picture of the worst second, and `mark` draws on it with no page and no control of the page's
    import tempfile
    from PIL import Image
    w = plan_window('wide')
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        (tmp / 'in').mkdir()
        for i in range(70):
            im = Image.new('RGB', (w['width'], w['height']), (90, 90, 90))
            if i >= 8 and (i - 8) % 10 < 3 and (i - 8) // 10 < 4:
                im.paste((200, 200, 200), (100, 200, 100 + 3 * BLOCK_CSS * w['scale'], 200 + 3 * BLOCK_CSS * w['scale']))
            im.save(tmp / 'in' / f'{i:05d}.png')
        base = dict(folder=str(tmp / 'out'), window='wide', word='mine', pictures=str(tmp / 'in'))
        reduce(argparse.Namespace(keep='worst', **base))
        facts = json.loads((tmp / 'out' / 'guide-mine-wide.json').read_text())
        kept = facts.get('control') or []
        if len(kept) != 1 or not (0 <= kept[0]['i'] <= 8) or not Path(kept[0]['file']).is_file():
            bad.append(f'reduce --keep worst: kept {kept}; wanted one picture of the worst second (its first, picture 0 to 8), standing as a file')
        else:
            said = mark(argparse.Namespace(out=str(tmp / 'marked.png'), **base))
            if not said or said.get('blocksMarked') != 9 or not (tmp / 'marked.png').is_file():
                bad.append(f'mark on a folder made by reduce --keep worst: {said}; wanted nine blocks marked on a picture written')
        reduce(argparse.Namespace(keep='3,40', **dict(base, word='two')))
        kept = json.loads((tmp / 'out' / 'guide-two-wide.json').read_text()).get('control') or []
        if [c['i'] for c in kept] != [3, 40]:
            bad.append(f'reduce --keep 3,40: kept {[c["i"] for c in kept]}')
        # k. THE SHARE OF THE TICK: a run says the share it was drawn at; a record holds the method's share alone unless a run is asked for BESIDE it
        def measured(words, beside, name):
            try:
                measure(argparse.Namespace(folder=str(tmp / 'out'), window='wide', words=words, main=None, head=None, record=str(tmp / name), beside=beside))
            except SystemExit:
                return None
            return json.loads((tmp / name).read_text())
        reduce(argparse.Namespace(keep=None, share=SHARE_OF_TICK, **dict(base, word='atthetick')))
        reduce(argparse.Namespace(keep=None, share=0.5, **dict(base, word='half')))
        reduce(argparse.Namespace(keep=None, share=None, **dict(base, word='unsaid')))
        got = [json.loads((tmp / 'out' / f'guide-{name}-wide.json').read_text()).get('shareOfTheTick', 'no key') for name in ('atthetick', 'half', 'unsaid')]
        if got != [SHARE_OF_TICK, 0.5, None]:
            bad.append(f'reduce --share: the facts say {got}; wanted [{SHARE_OF_TICK}, 0.5, None]')
        r = measured('atthetick', False, 'r1.json')
        if not r or r['terms'].get('shareOfTheTick') != SHARE_OF_TICK or r['words']['atthetick'].get('shareOfTheTick') != SHARE_OF_TICK or r.get('wordsNotAtTheMethodsShare') != []:
            bad.append('measure: a run at the method\'s share: the record does not say the term, the run\'s share and no word beside it')
        if measured('atthetick,half', False, 'r2.json') is not None:
            bad.append('measure: a run at the share 0.5 was taken into a record without --beside')
        if measured('unsaid', False, 'r3.json') is not None:
            bad.append('measure: a run that says no share was taken into a record without --beside')
        r = measured('atthetick,half,unsaid', True, 'r4.json')
        if not r or r.get('wordsNotAtTheMethodsShare') != ['half', 'unsaid'] or r['words']['half'].get('shareOfTheTick') != 0.5 or r['words']['unsaid'].get('shareOfTheTick') is not None:
            bad.append('measure --beside: the record does not name the runs that are not at the method\'s share, each with its own')
    # A STAND (h): twelve steps from step 101, the world's tick standing for the four steps after the fifth, and once more at the last
    stood = stands_of(list(range(101, 113)), [1, 2, 3, 4, 5, 5, 5, 5, 5, 6, 7, 7])
    if stood != [{'fromStep': 106, 'steps': 4, 'tick': 5}, {'fromStep': 112, 'steps': 1, 'tick': 7}]:
        bad.append(f'stands: {stood}; wanted a stand of four steps from step 106 at tick 5 and one of one step at step 112')
    if stands_of([1, 2, 3], [1, 2, 3]) != [] or stands_of([1, 2, 3], None) is not None:
        bad.append('stands: a run with no stand names one, or a run whose facts say no ticks is said to hold none')
    if bad:
        die('selftest: ' + ' | '.join(bad))
    print('flash guide: selftest: the hand-made plots, fields and pictures are counted as the guide\'s words give them', flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('stage', choices=('reduce', 'control', 'measure', 'mark', 'selftest', 'terms'))
    ap.add_argument('--folder')
    ap.add_argument('--term', choices=('BLOCK_CSS', 'STRETCH_STEPS', 'CONTROL_EVERY', 'SHARE_OF_TICK'))
    ap.add_argument('--window', choices=tuple(WINDOWS))
    ap.add_argument('--word')
    ap.add_argument('--words')
    ap.add_argument('--pictures')
    ap.add_argument('--keep', help='reduce: `worst` (a picture of the worst second, for `mark`) or picture numbers from 0, with commas')
    ap.add_argument('--record')
    ap.add_argument('--out')
    ap.add_argument('--main')
    ap.add_argument('--head')
    ap.add_argument('--share', type=float, help='reduce: the share of the tick the pictures were drawn at (k); left out, the facts say none')
    ap.add_argument('--beside', action='store_true', help='measure: runs of another share of the tick than the method\'s are taken, and named in the record')
    a = ap.parse_args()
    {'reduce': reduce, 'control': control, 'measure': measure, 'mark': mark, 'selftest': selftest, 'terms': lambda a: print(globals()[a.term])}[a.stage](a)


if __name__ == '__main__':
    main()
