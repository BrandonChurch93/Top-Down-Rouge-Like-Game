#!/usr/bin/env python3
"""KIT 50. Level Up is a moment (addendum 037, rule 17, the kit builder's rows of the first round): THE FORMS THE
KIT LACKS, on sheets first. A LOOK, NOT APPROVED, NOTHING CUT: no picture of the pack, no row of the register, no
layout and no line of src/ is changed by this script. It makes no take.

What it does
  make <main commit> <commit of addendum 037> <commit of addendum 038>
      reads the layout's numbers (the second take, 038) and `level_up_field_light` (037) out of the addenda's own files at those commits
      (`git show`: nothing of the plan is typed here), builds the few working pictures a form needs that the kit
      does not hold as a piece (out/work/levelup/parts/, each from a kept original of the kit or drawn from a row
      of the register's `by_code`), writes trial.json (rows of parts bound in NO row of the game) and lay.json
      (lists of elements, as a layout writes them, in the place of moments this tree holds), and says the two
      commands of the stills.
  sheet <main short>
      proves the stills that stand side by side differ, cuts the forms out of them at 100 percent and writes the
      sheets under assets-src/ui-kit/proof/.

The stills are drawn by the game's own composer and painter through the kit's trial of them
(tests/world/kit/stills.mjs --trial --lay): the tool's trial, NOT a moment of the game.

  nice node tests/world/kit/stills.mjs --lay out/work/levelup/lay_none.json \
      --windows wide,ipad,phoneUpright,phoneSideways --out out/work/levelup/today \
      level_up/hand_standard level_up/hand_tools_used_up level_up/hand_pick_hold
  nice node tests/world/kit/stills.mjs --trial out/work/levelup/trial.json --lay out/work/levelup/lay.json \
      --windows wide,ipad,phoneUpright,phoneSideways --out out/work/levelup/forms \
      level_up/hand_fallback_only level_up/hand_held_card level_up/hand_pick_banish level_up/hand_short_one_item_heal_gold

Nothing of the game is typed: the windows are the config's, the plan's points and the field's light are read from
the addendum, the ground is the tree's own layout of the ride (src/ui/layouts/hud/hud_wave_<shape>.json), the
colours and the line of the dashed form are the register's (`by_code`, button.tool.spent). The numbers below are
the LOOK'S OWN PICKS (how tall a pill, how wide a badge), each named, each in points of the plan.
"""
import hashlib
import json
import math
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work/levelup'
PARTS = WORK / 'parts'
CONFIG = ROOT / 'config/showcase.json'
REGISTER = ROOT / 'public/assets/ui/kit/register.json'
STYLES = ROOT / 'src/data/ui/styles.json'
TEXT = json.loads((ROOT / 'src/data/text.json').read_text())['strings']
ADDENDUM = 'kit/addenda/037-level-up-is-a-moment.md'
FONT = HERE / 'fonts/Vollkorn-wght.ttf'

# The four windows, the family of layouts each takes, and the line of the plan's point 6 that lays it.
SHAPES = {
    'wide': {'family': 'computer', 'line': 'Computer', 'first': 'Computer', 'says': 'COMPUTER'},
    'ipad': {'family': 'ipad', 'line': 'iPad', 'first': None, 'says': 'iPAD'},
    'phoneSideways': {'family': 'sideways_phone', 'line': 'Phone held sideways', 'first': 'Phone held sideways', 'says': 'PHONE HELD SIDEWAYS'},
    'phoneUpright': {'family': 'upright_phone', 'line': 'Upright phone', 'first': 'Upright phone', 'says': 'UPRIGHT PHONE'},
}
SECOND = 'kit/addenda/038-level-up-keeps-one-margin.md'   # the second take's rule and numbers, word for word (its section The fact)
# The moments this tree holds, each the place one lay is drawn in (a trial's still is equal in whichever place it
# is laid: MEASURED in KIT 49, proof_chest_light.py).
SLOTS = {'rest': 'hand_fallback_only', 'finger': 'hand_held_card', 'pick': 'hand_pick_banish', 'board': 'hand_short_one_item_heal_gold'}
TODAY = ['hand_standard', 'hand_tools_used_up', 'hand_pick_hold']

# ---- the look's own picks: points of the plan, or shares where the line says so ----
FLOOR_TEXT = 11      # LR125: no text under 11 pt (the floor the plan names; nothing here is laid under it)
PLATE_W = 5.4        # the soft plate behind the heading: as wide as this many times the letters' height
PLATE_UP = 0.42      # it begins this share of the letters' height above the letters
PLATE_DOWN = 0.50    # and ends this share of it under the pill's lower edge
PLATE_FILL = 'radial-gradient(closest-side, rgba(0,0,0,.78) 42%, rgba(0,0,0,0))'   # the form mount_won's layouts draw by code today (the board shows it beside the picture)
PLATE_STRENGTH = 0.78  # the soft plate under the heading, its share of black (the strength mount_won's form has)
SOFT_CORE = 0.36     # the soft plate is whole within this share of half its height of its middle line
PILL_TEXT = 0.62     # the pill's words: this share of its height (Take 2 gives the pill's height)
PILL_PAD = 0.63      # the clear space at each end of its words, a share of its height
PILL_GAP = 0.32      # between its words and its diamond
PILL_PIP = 0.37      # its diamond
BADGE = 18           # a tool's count badge, across, on a tool of the computer's size
BADGE_TEXT = 11      # its figure
BADGE_OUT = 5        # it stands this far outside the button's box, up and right
SKIP_PILL = (52, 18)  # Skip's badge: what it gives
ICON_SHARE = 0.46    # a tool's icon is this share of its button
SPENT_ICON = 0.55    # the picture of a tool with no charge left, this share of its strength
CAP_TEXT = 11
BUMPER_WIDE = 1.75   # a controller's bumper is this many times as wide as its cap is tall
PIP = 14             # a rank pip (today's phones lay 14, the computer 30 units of 1920: 13.6)
PIP_GAP = 5
RING_GROW = 0.18     # the pip a card adds stands this share of a pip outside its box on every side
PARTNER = 24         # a partner's small icon
EVO = (28, 14)       # the mark under it
EVO_TEXT = 11
EVO_WORD = 'EVO'     # the plan's word for the mark; the text file holds no such key yet (said in the report)
SHEET_W = 300        # the sheet over a card, on a card of the computer's size
SHEET_PAD = 12
SHEET_ART = 40
SHEET_PIP = 11
EDGE = 8             # a sheet and a strip stay this far inside the window
CARD_PAD = 9         # inside a card's frame
CARD_TOP = 16        # the icon begins this far under the card's top (the tags and the kind word stand above it: the face is the apps builder's)
NARROW_CARD = 150    # under this width a card's partners stand in its upper corners and a long name takes two lines
NARROW_DOWN = 14     # and its icon begins this much lower, so that the partners' marks stand over the icon's empty corners
CARD_TAG_ROOM = 9.5  # a strip in the hint's place ends at least this far above the cards: their tags stand 7.5 pt over the top edge (038: the computer's tags' top against its cards' top) and 2 pt clear
STRIP_LINE = 1.25    # a line of the strip, a share of its letters
STRIP_PAD_X = 12
STRIP_PAD_Y = 4
STRIP_GAP = 1.6      # between two words of the strip, in letter heights
STRIP_WIDEST = 640   # no strip is wider than the computer's
STRIP_UNDER_HINT = 6
STRIP_CLEAR = 2      # a strip stays this far under the pill
ROWS_CLEAR = 2       # and this far from the HUD's lit build rows (the plan's 2 pt between drawn edges)
SHADE_PAST = 1.0     # the hint's shade is whole to this many letter heights past the words at each end
SHADE_TALL = 3.0     # and is this many times as tall as the hint's box (so its whole part is a little taller than the letters)
BOARD_W = 800        # the board of candidates is at most this wide
BOARD_EDGE = 16
BOARD_TOP = 40
BOARD_HEADING = 0.5  # the heading on the board, a share of the window's own
BOARD_FILL = '#15130f'   # the board's ground: one flat dark, so that two candidates differ in themselves and not in the field under them


def sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def git_show(commit, path):
    return subprocess.run(['git', 'show', f'{commit}:{path}'], cwd=ROOT, capture_output=True, check=True, text=True).stdout


def plan_of(addendum_commit, second_commit):
    """The layout's points, the field's light and the hint's words. The first plan's point 6 and the settings are
    read from addendum 037's own file at a commit; the numbers of the second take (the planning chat's mail of
    11:07 PM, on Brandon's words of 10:26 PM) from addendum 038's own file at its commit, where they stand word for
    word, and they stand over the first plan's (038, rule 2)."""
    text = git_show(addendum_commit, ADDENDUM)
    first = {}
    for line_name in {s['first'] for s in SHAPES.values() if s['first'] is not None}:
        line = next(l for l in text.splitlines() if l.startswith(f'> - {line_name}, '))
        def num(pattern, count=1):
            m = re.search(pattern, line, re.I)
            if m is None:
                raise SystemExit(f"the addendum's line of {line_name} holds no {pattern}")
            got = [float(g) for g in m.groups()]
            return got[0] if count == 1 else got
        first[line_name] = {'letters': num(r'letters ([\d.]+), top'), 'gap': num(r'Cards \d+ x \d+, gap (\d+)'), 'icon': num(r'Icon ([\d.]+)'),
                            'name': num(r'Name ([\d.]+), line ([\d.]+)', 2), 'tools_gap': num(r'Tools \d+(?: across)?, top \d+, gap (\d+)')}
    light = float(re.search(r'^- `level_up_field_light` = ([\d.]+)', text, re.M).group(1))
    hint = re.search(r'`([^`]+)`, under the key `run\.card\.hint_read_all`', text).group(1)
    take2 = '\n'.join(l[2:] if l.startswith('> ') else l for l in git_show(second_commit, SECOND).splitlines())
    shade = float(re.search(r'soft dark shade behind it \(about (\d+) percent black', take2).group(1)) / 100
    out = {}
    for shape, row in SHAPES.items():
        line = next(l for l in take2.splitlines() if l.startswith(f'- {row["line"]}, '))
        old = first.get(row['first'], {})
        def num(pattern, count=1, need=True):
            m = re.search(pattern, line, re.I)
            if m is None:
                if need:
                    raise SystemExit(f"Take 2's line of {row['line']} holds no {pattern}")
                return None
            got = [float(g) for g in m.groups()]
            return got[0] if count == 1 else got
        own_letters = num(r'letters (\d+), top ([\d.]+)', 2, need=False)
        letters = own_letters if own_letters is not None else [old['letters'], num(r"letters' top ([\d.]+)")]
        cards = re.search(r'; cards ([^;]*)[;.]', line).group(1)
        def of_cards(pattern, count=1):
            m = re.search(pattern, cards)
            return None if m is None else ([float(g) for g in m.groups()] if count > 1 else float(m.group(1)))
        tools = num(r'tools (\d+), top ([\d.]+)', 2)
        hint_box = num(r'hint ([\d.]+) to ([\d.]+)', 2, need=False)
        hint_letters = None if hint_box is None else (re.search(r'hint [\d.]+ to [\d.]+, letters ([\d.]+)', line) or [None, hint_box[1] - hint_box[0]])[1]
        out[shape] = {
            'size': num(r', (\d+) by (\d+):', 2),
            'letters': letters,
            'margin': num(r'margin under the (?:tools|key caps) ([\d.]+)'),
            'pill': num(r'pill ([\d.]+) to ([\d.]+)', 2),
            'hint': hint_box,
            'hint_letters': None if hint_letters is None else float(hint_letters),
            'cards': [*of_cards(r'^(\d+) by (\d+)', 2), of_cards(r'gap (\d+)') or old['gap'], of_cards(r'top ([\d.]+)$')],
            'icon': of_cards(r'icon (\d+)') or old['icon'],
            'name': of_cards(r'name letters ([\d.]+), line letters ([\d.]+)', 2) or old['name'],
            'strip': num(r'detail strip (\d+) by (\d+), top ([\d.]+)', 3, need=False),
            'tools': [tools[0], tools[1], num(r'tools \d+, top [\d.]+, gap (\d+)', need=False) or old['tools_gap']],
            'cap': num(r"from (\d+) pt above its circle's lowest point to (\d+) pt under it", 2, need=False),
        }
    cap = next(p['cap'] for p in out.values() if p['cap'] is not None)
    for p in out.values():        # a cap is the computer's on every shape, grown with the shape's tool
        p['cap'] = [c * p['tools'][0] / out['wide']['tools'][0] for c in cap]
    return out, light, hint, shade


def windows():
    judged = json.loads(CONFIG.read_text())['windows']
    return {name: (judged[name]['width'], judged[name]['height']) for name in SHAPES}


def layout(screen, moment, family):
    return json.loads((ROOT / f'src/ui/layouts/{screen}/{moment}_{family}.json').read_text())


def find(elements, name):
    for el in elements:
        if el.get('name') == name:
            return el
        got = find(el.get('children', []), name)
        if got is not None:
            return got
    return None


# ---------------------------------------------------------------- the working pictures
def bold(size):
    f = ImageFont.truetype(str(FONT), size)
    f.set_variation_by_axes([700])
    return f


def text_w(words, size):
    """The width of words in the display face, bold, at a size: the script's own measure (STATED, not the game's)."""
    return bold(200).getlength(words) * size / 200


def cut_alpha(im):
    im = im.convert('RGBA')
    return im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())


def hex_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def dashed_round(row, across_pt, px_per_pt=12):
    """The register's dashed dark form (by_code, button.tool.spent) as a circle: its colours, line, dash and gap."""
    n = round(across_pt * px_per_pt)
    ss = 4
    big = Image.new('RGBA', (n * ss, n * ss), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    line = row['line_pt'] * px_per_pt * ss
    r = n * ss / 2 - line / 2 - ss
    c = n * ss / 2
    d.ellipse([c - r, c - r, c + r, c + r], fill=hex_rgb(row['face']) + (round(255 * row['face_alpha']),))
    around = 2 * math.pi * (r) / (px_per_pt * ss)                       # the circle's length in points
    count = max(1, round(around / (row['dash_pt'] + row['gap_pt'])))
    share = row['dash_pt'] / (row['dash_pt'] + row['gap_pt'])
    for i in range(count):
        a0 = 360 * i / count
        d.arc([c - r, c - r, c + r, c + r], a0, a0 + 360 * share / count, fill=hex_rgb(row['stroke']) + (255,), width=max(1, round(line)))
    return big.resize((n, n), Image.LANCZOS)


def pip_ring(filled, gold):
    """The filled diamond, smaller, set in a diamond's outline of its own gold: the pip a card ADDS (candidate 1)."""
    w, h = filled.size
    ss = 4
    W, H = w * ss * 4, h * ss * 4
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(out)
    cx, cy = W / 2, H / 2
    def diamond(share):
        return [(cx, cy - H / 2 * share), (cx + W / 2 * share, cy), (cx, cy + H / 2 * share), (cx - W / 2 * share, cy)]
    d.polygon(diamond(0.985), fill=(24, 15, 6, 255))
    d.polygon(diamond(0.93), fill=gold + (255,))
    d.polygon(diamond(0.75), fill=(24, 15, 6, 255))
    d.polygon(diamond(0.69), fill=(0, 0, 0, 0))
    out = out.resize((w * 4, h * 4), Image.LANCZOS)
    core = filled.resize((round(w * 4 * 0.50), round(h * 4 * 0.50)), Image.LANCZOS)
    out.alpha_composite(core, ((out.width - core.width) // 2, (out.height - core.height) // 2))
    return out


def pip_plus(filled, dark):
    """The filled diamond with a dark plus cut on it (candidate 2)."""
    out = filled.resize((filled.width * 4, filled.height * 4), Image.LANCZOS)
    d = ImageDraw.Draw(out)
    cx, cy = out.width / 2, out.height / 2
    arm, half = out.width * 0.20, out.width * 0.055
    d.rectangle([cx - arm, cy - half, cx + arm, cy + half], fill=dark + (255,))
    d.rectangle([cx - half, cy - arm, cx + half, cy + arm], fill=dark + (255,))
    return out


def pip_glow(filled, gold):
    """The filled diamond, whole, with a soft gold light round it: no white, a calm form (candidate 3)."""
    from PIL import ImageFilter
    big = filled.resize((filled.width * 4, filled.height * 4), Image.LANCZOS)
    pad = big.width // 2
    out = Image.new('RGBA', (big.width + 2 * pad, big.height + 2 * pad), (0, 0, 0, 0))
    halo = Image.new('RGBA', out.size, (0, 0, 0, 0))
    mask = Image.new('L', out.size, 0)
    mask.paste(big.getchannel('A'), (pad, pad))
    mask = mask.filter(ImageFilter.GaussianBlur(big.width * 0.16)).point(lambda a: min(255, round(a * 1.5)))
    halo.paste(gold + (255,), (0, 0, out.width, out.height))
    halo.putalpha(mask)
    out.alpha_composite(halo)
    out.alpha_composite(big, (pad, pad))
    return out


def banish_slash(icon, colour):
    """The kit's Banish icon with one slash in the place of its cross: the ring is the icon's own, the slash as thick as the ring."""
    a = np.asarray(icon.convert('RGBA')).astype(float)[..., 3] / 255
    n = a.shape[0]
    c = (n - 1) / 2
    row = a[int(round(c))]
    solid = np.nonzero(row > 0.5)[0]
    outer0 = solid[0]
    thick = next(i for i in range(outer0, n) if row[i] <= 0.5) - outer0        # the ring's thickness on the middle row
    yy, xx = np.mgrid[0:n, 0:n]
    r = np.hypot(xx - c, yy - c)
    inner = (n / 2 - outer0) - thick                                            # the ring's inner radius
    ring = np.where(r >= inner - 0.5, a, 0.0)
    ss = 8
    big = Image.new('L', (n * ss, n * ss), 0)
    d = ImageDraw.Draw(big)
    reach = (inner + thick / 2) * math.sqrt(0.5)
    d.line([((c + 0.5 - reach) * ss, (c + 0.5 - reach) * ss), ((c + 0.5 + reach) * ss, (c + 0.5 + reach) * ss)], fill=255, width=round(thick * ss))
    slash = np.asarray(big.resize((n, n), Image.LANCZOS)).astype(float) / 255
    alpha = np.clip(np.maximum(ring, slash), 0, 1)
    out = np.zeros((n, n, 4), dtype=np.uint8)
    out[..., :3] = colour
    out[..., 3] = np.round(alpha * 255)
    return Image.fromarray(out, 'RGBA')


def soft_bar(tall=160, long=5, core=SOFT_CORE):
    """The soft dark plate: black, its strength whole within `core` of half its height of its middle line and
    falling smoothly to nothing at its edge; its two ends are caps of half its height, the middle runs."""
    w, h = tall * long, tall
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    cy = (h - 1) / 2
    near = np.clip(xx, h / 2, w - 1 - h / 2)
    d = np.hypot(xx - near, yy - cy)
    r0, r1 = core * h / 2, h / 2
    t = np.clip((r1 - d) / (r1 - r0), 0, 1)
    out = np.zeros((h, w, 4), dtype=np.uint8)
    out[..., 3] = np.round(255 * t * t * (3 - 2 * t))
    return Image.fromarray(out, 'RGBA')


def drawn_edges(im):
    """Where a picture's hard edge stands inside its box, as shares of the box: the first px of half strength from each side, on the middle row and column."""
    a = np.asarray(im.convert('RGBA'))[..., 3]
    row, col = a[a.shape[0] // 2] >= 128, a[:, a.shape[1] // 2] >= 128
    xs, ys = np.nonzero(row)[0], np.nonzero(col)[0]
    return {'left': round(xs[0] / a.shape[1], 4), 'right': round((a.shape[1] - 1 - xs[-1]) / a.shape[1], 4),
            'top': round(ys[0] / a.shape[0], 4), 'bottom': round((a.shape[0] - 1 - ys[-1]) / a.shape[0], 4)}


def gold_of(im):
    a = np.asarray(im.convert('RGBA')).astype(float)
    solid = a[a[..., 3] > 200][:, :3]
    bright = solid[solid.sum(axis=1) > np.percentile(solid.sum(axis=1), 55)]
    return tuple(int(v) for v in np.median(bright, axis=0))


def make_parts():
    PARTS.mkdir(parents=True, exist_ok=True)
    register = json.loads(REGISTER.read_text())
    styles = json.loads(STYLES.read_text())
    made = {}
    def keep(name, im, of, **more):
        path = PARTS / f'{name}.png'
        im.save(path)
        made[name] = {'file': f'kit/{name}.png', 'size': list(im.size), 'frame': {'x': 0, 'y': 0, 'w': im.width, 'h': im.height},
                      'kind': 'piece', 'status': 'not approved', 'from': str(path.relative_to(ROOT)), 'of': of, 'edges': drawn_edges(im), **more}
    orig = HERE / 'original'
    keep('trial.tool.round', cut_alpha(Image.open(orig / 'cap.round.cap.webp')), 'assets-src/ui-kit/original/cap.round.cap.webp, cut to its drawn box')
    keep('trial.tool.medallion', cut_alpha(Image.open(orig / 'redraw/medallion.element.medallion.png')), 'assets-src/ui-kit/original/redraw/medallion.element.medallion.png, cut to its drawn box')
    keep('trial.tool.round.spent', dashed_round(register['by_code']['button.tool.spent'], 52), 'drawn by this script from the register\'s by_code row button.tool.spent (its colours, line, dash and gap), as a circle')
    keep('trial.badge.count', cut_alpha(Image.open(orig / 'redraw/pips.dot.empty.png')), 'assets-src/ui-kit/original/redraw/pips.dot.empty.png, cut to its drawn box')
    keep('trial.badge.count.gold', cut_alpha(Image.open(orig / 'node.badge.badge.webp')), 'assets-src/ui-kit/original/node.badge.badge.webp, cut to its drawn box')
    filled = cut_alpha(Image.open(orig / 'redraw/pips.diamond.filled.png'))
    gold = gold_of(filled)
    dark = hex_rgb(styles['icon_colors']['dark'])
    keep('trial.pips.adds.ring', pip_ring(filled, gold), 'the kit\'s filled diamond (original/redraw/pips.diamond.filled.png) at half its size, set by this script in a diamond\'s outline of its own gold')
    keep('trial.pips.adds.plus', pip_plus(filled, dark), 'the kit\'s filled diamond with a plus drawn on it by this script in the icons\' dark colour (styles.json)')
    keep('trial.pips.adds.glow', pip_glow(filled, gold), 'the kit\'s filled diamond with a soft light of its own gold round it, by this script')
    light = hex_rgb(styles['icon_colors']['light'])
    keep('trial.icon.banish.slash', banish_slash(Image.open(orig / 'redraw/icon.banish.png'), light), "the kit's Banish icon (original/redraw/icon.banish.png): its ring kept, its cross taken out and ONE slash of the ring's own thickness drawn by this script, in the icons' light colour (styles.json)")
    bar = soft_bar()
    keep('trial.plate.soft', bar, 'drawn by this script: black, whole near its middle line and feathered to nothing at its edge; a plate with two caps of half its height and a run between them',
         kind='plate', caps=[bar.height // 2, bar.height // 2], run=bar.width - bar.height, clear_from=[0, 0])
    return made


# ---------------------------------------------------------------- the lays
class Lay:
    """One window's lists of elements, written in points of the plan and laid in the layout's own units."""

    CARDS = [
        {'id': 'greatsword', 'word': 'Greatsword', 'partners': ['relic_whetstone'], 'pips': 'FFAEE'},
        {'id': 'knight_lance', 'word': "Knight's Lance", 'partners': ['relic_gilded_spurs'], 'pips': 'FFFFA'},
        {'id': 'relic_whetstone', 'word': 'Whetstone', 'partners': ['greatsword', 'spiked_flail'], 'pips': 'AEEEE'},
    ]
    # A tool: its name, the kit's icon of it today, its key, its controller button (game-plan/GAME-PLAN-settings.md, lines 282 to 285, as addendum 037 rule 5 quotes them).
    TOOLS = [('reroll', 'icon.reroll.light', 'R', 'X'), ('hold', 'icon.hold.light', 'H', 'LB'), ('banish', 'icon.banish.light', 'B', 'Y'), ('skip', 'icon.skip', 'S', 'RB')]

    def __init__(self, shape, plan, light, hint, shade):
        self.shape = shape
        self.family = SHAPES[shape]['family']
        self.p = plan[shape]
        self.light, self.hint, self.shade = light, hint, shade
        self.ground = layout('hud', 'hud_wave', self.family)['elements']
        self.units_w, self.units_h = self.ground[0]['box'][2], self.ground[0]['box'][3]
        self.W = self.p['size'][0]
        self.k = self.units_w / self.W                       # layout units a point of the plan
        self.H = self.units_h / self.k
        self.today = layout('level_up', 'hand_standard', self.family)
        self.touch = self.p['hint'] is not None              # Take 2 draws the window for a finger where it gives it a hint
        self.t = self.p['tools'][0] / plan['wide']['tools'][0]     # the tools' own growth over the computer's
        self.c = max(1.0, self.p['cards'][0] / plan['wide']['cards'][0])   # a card's own growth over the computer's

    # -- units
    def box(self, x, y, w, h):
        k = self.k
        return [round(x * k, 2), round(y * k, 2), round(w * k, 2), round(h * k, 2)]

    def el(self, name, x, y, w, h, **more):
        out = {'name': name, 'box': self.box(x, y, w, h)}
        for key, value in more.items():
            if key in ('size', 'icon_h', 'gap') and value is not None:
                value = round(value * self.k, 2)
            if key == 'children':
                value = [c for c in value if c is not None]
            out[key] = value
        return out

    # -- the ground: the ride as the tree lays it, its centre gone, dimmed; the build rows lit over the dim
    def under(self):
        centre, rows = ('clock',), ('weapon slot', 'relic slot')
        low = [e for e in self.ground if not e['name'].startswith(centre) and not e['name'].startswith(rows)]
        dim = {'name': "the dim of the field (trial: the addendum's level_up_field_light)", 'box': [0, 0, self.units_w, self.units_h],
               'fill': f'rgba(0,0,0,{round(1 - self.light, 3)})', 'bleed': True}
        return low + [dim] + [e for e in self.ground if e['name'].startswith(rows)]

    # -- the heading, its plate and its pill
    def heading(self, queue):
        L, top = self.p['letters']
        cx = self.W / 2
        y0 = top - PLATE_UP * L
        y1 = self.p['pill'][1] + PLATE_DOWN * L
        return [
            self.el('heading plate (soft)', cx - PLATE_W * L / 2, y0, PLATE_W * L, y1 - y0, part='trial.plate.soft', opacity=PLATE_STRENGTH),
            self.el('heading word', cx - 3 * L, top, 6 * L, L, style='title', size=L, scales=False, line_height=1.0, text_key='run.card.title'),
        ] + self.pill(cx, self.p['pill'], queue)

    def pill(self, cx, span, queue, name='pill'):
        h = span[1] - span[0]
        size = max(FLOOR_TEXT, h * PILL_TEXT)
        pad, gap, pip = h * PILL_PAD, h * PILL_GAP, h * PILL_PIP
        level_w = text_w('Level 21', size)
        if queue is None:
            w = level_w + 2 * pad
            kids = [self.el(f'{name} level', 0, 0, w, h, style='small_bold', size=size, scales=True, text_key='run.hud.level', vars={'run_level': 21})]
        else:
            queue_w = text_w(f'{queue[0]} of {queue[1]}', size)
            w = pad + level_w + gap + pip + gap + queue_w + pad
            x = pad
            kids = [self.el(f'{name} level', x - 1, 0, level_w + 2, h, style='small_bold', size=size, scales=True, text_key='run.hud.level', vars={'run_level': 21})]
            x += level_w + gap
            kids.append(self.el(f'{name} diamond', x, (h - pip) / 2, pip, pip, part='pips', state='diamond filled'))
            x += pip + gap
            kids.append(self.el(f'{name} queue', x - 1, 0, queue_w + 2, h, style='small_gold', size=size, scales=True, text_key='run.card.queue', vars={'from': queue[0], 'to': queue[1]}))
        return [self.el(name, cx - w / 2, span[0], w, h, part='pill.dark.plain', role='read', children=kids)]

    # -- the cards: the frame at the plan's size, and of the face ONLY what this row shows (icon, partners, name, pips)
    def card_boxes(self):
        cw, ch, gap, top = self.p['cards']
        x0 = (self.W - 3 * cw - 2 * gap) / 2
        return [(x0 + i * (cw + gap), top, cw, ch) for i in range(3)]

    def pips(self, name, x, y, states, adds, size, gap):
        kids = []
        for i, s in enumerate(states):
            px = i * (size + gap)
            if s == 'A':
                kids.append(self.adds(f'{name} pip {i + 1} (adds)', px, 0, size, adds))
            else:
                kids.append(self.el(f'{name} pip {i + 1}', px, 0, size, size, part='pips', state='diamond filled' if s == 'F' else 'diamond empty'))
        return self.el(f'{name} rank', x, y, 5 * size + 4 * gap, size, children=kids)

    def adds(self, name, x, y, size, which):
        if which == 'star':
            return self.el(name, x - size * 0.1, y - size * 0.1, size * 1.2, size * 1.2, part='pips', state='star filled')
        if which == 'glow':
            return self.el(name, x - size / 2, y - size / 2, size * 2, size * 2, part='trial.pips.adds.glow')
        grow = RING_GROW if which == 'ring' else 0.0
        return self.el(name, x - size * grow, y - size * grow, size * (1 + 2 * grow), size * (1 + 2 * grow), part=f'trial.pips.adds.{which}')

    def partner(self, name, x, y, art, mark='word', s=1.0):
        """A partner's small icon and its mark."""
        P, ew, eh = PARTNER * s, EVO[0] * s, EVO[1] * s
        seat = self.el(f'{name} seat', x, y, P, P, part='trial.badge.count', children=[
            self.el(f'{name} art', P * 0.16, P * 0.16, P * 0.68, P * 0.68, picture=f'art/cache/{art}.webp', fit='contain')])
        if mark == 'word':
            return [seat, self.el(f'{name} EVO', x + (P - ew) / 2, y + P - 4 * s, ew, eh, part='pill.dark.plain', style='badge_gold', size=max(FLOOR_TEXT, EVO_TEXT * s), scales=True, text=EVO_WORD)]
        if mark == 'star':
            return [seat, self.el(f'{name} star', x + P - 9 * s, y - 4 * s, 13 * s, 13 * s, part='pips', state='star filled')]
        return [self.el(f'{name} ready frame', x - 3 * s, y - 4.5 * s, P + 7.5 * s, P + 7 * s, part='frame.ready'), seat]

    def cards(self, adds='ring', focus=0):
        slice_pt = find(self.today['elements'], 'card Greatsword').get('slice_pt')
        icon, c = self.p['icon'], self.c
        name_size = self.p['name'][0]
        pip, pip_gap = PIP * c, PIP_GAP * c
        out = []
        for i, ((x, y, w, h), card) in enumerate(zip(self.card_boxes(), self.CARDS)):
            narrow = w < NARROW_CARD
            ix, iy = (w - icon) / 2, (CARD_TOP + (NARROW_DOWN if narrow else 0)) * c
            kids = [self.el(f'{card["word"]} art', ix, iy, icon, icon, picture=f'art/cache/{card["id"]}.webp', fit='contain')]
            spots = [w - CARD_PAD - PARTNER + 2, CARD_PAD - 2] if narrow else [ix + icon + 6 * c, ix - 6 * c - PARTNER * c]
            for j, art in enumerate(card['partners']):
                kids += self.partner(f'{card["word"]} partner {j + 1}', spots[j], (CARD_PAD - 2) if narrow else iy + icon - (PARTNER + EVO[1]) * c + 8 * c, art, s=c)
            ny = iy + icon + 5 * c
            two = narrow and text_w(card['word'], name_size) > w - 2 * CARD_PAD
            kids.append(self.el(f'{card["word"]} name', CARD_PAD, ny, w - 2 * CARD_PAD, name_size * 1.05 * (2 if two else 1), style='ink_name', size=name_size, scales=True, lines=2, line_height=1.0, name_id=card['id']))
            row_w = 5 * pip + 4 * pip_gap
            kids.append(self.pips(card['word'], (w - row_w) / 2, ny + name_size * 1.05 * (2 if two else 1) + 6 * c, card['pips'], adds, pip, pip_gap))
            el = self.el(f'card {card["word"]}', x, y, w, h, role='row', part='card.frame.default', children=kids)
            if slice_pt is not None:
                el['slice_pt'] = slice_pt          # the frame's band as today's layout of this shape lays it
            if i == focus:
                el['focus'] = True
            out.append(el)
        return out

    # -- the tools
    def tool(self, name, x, y, icon, form, count=None, skip=None, cap=None, face='trial.tool.round', badge='trial.badge.count'):
        T, t = self.p['tools'][0], self.t
        more = {'role': 'secondary', 'kind': 'tool'}
        kids = []
        if form == 'spent':       # today's dashed dark form; its picture dim as the register's `content` is (a child, so that the plate keeps its own colours)
            more['part'] = 'trial.tool.round.spent'
            kids.append(self.el(f'tool {name} picture', 0, 0, T, T, icon=icon, icon_h=T * ICON_SHARE, opacity=SPENT_ICON))
        elif form == 'cancel':    # the tool that waits for its card: today's gold plate with the cross
            more.update(part='trial.badge.count.gold', icon='icon.close', icon_h=T * ICON_SHARE * 0.8, state='selected')
        else:
            more.update(part=face, icon=icon, icon_h=T * ICON_SHARE)
            if form == 'cannot':
                more['state'] = 'disabled'
        B, out_by = BADGE * t, BADGE_OUT * t
        if count is not None:
            b = self.el(f'tool {name} count', T - B + out_by, -out_by, B, B, part=badge,
                        style='number_ink' if badge.endswith('gold') else ('small_dim' if count == 0 else 'number_gold'), size=max(FLOOR_TEXT, BADGE_TEXT * t), scales=True, text=str(count))
            if form == 'cannot':
                b['state'] = 'disabled'
            kids.append(b)
        if skip is not None:
            sw, sh = SKIP_PILL[0] * t, SKIP_PILL[1] * t
            b = self.el(f'tool {name} gives', T - B / 2 + out_by - sw / 2, -out_by - (sh - B) / 2, sw, sh, part='pill.dark.plain', style='number_gold', size=max(FLOOR_TEXT, BADGE_TEXT * t), scales=True,
                        text_key='run.card.tool_skip_xp', vars={'xp': skip})
            if form == 'cannot':
                b['state'] = 'disabled'
            kids.append(b)
        out = [self.el(f'tool {name}', x, y, T, T, children=kids, **more)]
        if cap is not None:       # a cap covers the lowest points of its circle and runs under it, as Take 2 measures it
            above, under = self.p['cap']
            ch = above + under
            cw = ch * BUMPER_WIDE if cap in ('LB', 'RB') else ch
            part = 'cap.bumper' if cap in ('LB', 'RB') else 'cap.round' if cap in ('X', 'Y') else 'key.square'
            out.append(self.el(f'tool {name} cap {cap}', x + (T - cw) / 2, y + T - above, cw, ch, part=part, style='small_bold', size=max(FLOOR_TEXT, CAP_TEXT * t), scales=True, text=cap))
        return out

    def tools_top(self, caps):
        """The tools' top: Take 2's; where caps stand under them on a window Take 2 drew without, the caps' lower edge keeps the margin (the lead's ruling 2 of 11:09 PM)."""
        T, top, gap = self.p['tools']
        if caps is not None and self.touch:
            return self.H - self.p['margin'] - self.p['cap'][1] - T
        return top

    def tools(self, forms, counts, caps, face='trial.tool.round', badge='trial.badge.count'):
        T, _, gap = self.p['tools']
        top = self.tools_top(caps)
        x0 = (self.W - 4 * T - 3 * gap) / 2
        out = []
        for i, (name, icon, key, pad) in enumerate(self.TOOLS):
            cap = None if caps is None else (key if caps == 'keys' else pad)
            out += self.tool(name, x0 + i * (T + gap), top, icon, forms[i], count=counts[i] if name != 'skip' else None,
                             skip=18 if name == 'skip' else None, cap=cap, face=face, badge=badge)
        return out

    # -- the words on demand: the strip and the sheet. The words are the first card's own, as today's layout holds them.
    def card_words(self):
        card = find(self.today['elements'], 'card Greatsword')
        order = ['Greatsword rank words', 'Greatsword stat 1', 'Greatsword stat 2', 'Greatsword stat 3', 'Greatsword stat 4', 'Greatsword foot 1', 'Greatsword foot 2']
        return [find(card['children'], n) for n in order]

    def said(self, word):
        """A word's string as the text file holds it, its names filled in: for the script's measure of its width only."""
        out = TEXT[word['text_key']]
        for key, value in word.get('vars', {}).items():
            out = out.replace('{' + key + '}', str(value))
        return out

    def strip(self):
        """The detail strip. Where Take 2 gives it a place (the computer), there; else in the hint's place (rule 8),
        as wide as the cards' row at most, its lower edge where the hint's shade ends, as tall as its words ask and no
        taller than the room under the pill. Its words run one after another and turn at the strip's end: no word is
        shrunk, and what finds no line is counted as left out."""
        words = self.card_words()

        def flow(width, most):
            lines, at = [[]], 0.0
            for word in words:
                ww = text_w(self.said(word), size) + 2
                if lines[-1] and at + ww > width - 2 * STRIP_PAD_X:
                    lines.append([])
                    at = 0.0
                lines[-1].append((word, at, ww))
                at += ww + STRIP_GAP * size
            return lines[:most], sum(len(line) for line in lines[most:])

        if self.p['strip'] is not None:
            size = self.p['name'][1]
            line_h = size * STRIP_LINE
            w, h, y = self.p['strip']
            lines, left_out = flow(w, max(1, int((h - 2 * STRIP_PAD_Y) // line_h)))
        else:
            size = self.p['hint_letters']          # in the hint's place it speaks at the hint's size
            line_h = size * STRIP_LINE
            cw, ch, gap, top = self.p['cards']
            w = min(3 * cw + 2 * gap, self.W - 2 * EDGE, STRIP_WIDEST * self.c)
            soft, hard = self.p['hint'][1] + STRIP_UNDER_HINT, top - CARD_TAG_ROOM      # where it ends if it can; where it must
            most = max(1, int((hard - (self.p['pill'][1] + STRIP_CLEAR) - 2 * STRIP_PAD_Y) // line_h))
            lines, left_out = flow(w, most)
            # the lit build rows are never covered (038, rule 5): a strip that would stand beside them is as narrow as they ask, and stays centred
            rows = [e['box'] for e in self.ground if e['name'].startswith(('weapon slot', 'relic slot'))]
            rows_right = max(b[0] + b[2] for b in rows) / self.k
            rows_bottom = max(b[1] + b[3] for b in rows) / self.k
            if soft - len(lines) * line_h - 2 * STRIP_PAD_Y < rows_bottom + ROWS_CLEAR and (self.W - w) / 2 < rows_right + ROWS_CLEAR:
                w = min(w, 2 * (self.W / 2 - rows_right - ROWS_CLEAR))
                lines, left_out = flow(w, most)
            h = len(lines) * line_h + 2 * STRIP_PAD_Y
            y = min(max(soft, self.p['pill'][1] + STRIP_CLEAR + h), hard) - h
        x = (self.W - w) / 2
        top = (h - len(lines) * line_h) / 2
        kids = []
        for r, line in enumerate(lines):
            run = line[-1][1] + line[-1][2]
            for word, at, ww in line:
                first = word is words[0]
                more = {'style': 'small_gold' if first else 'small', 'size': size, 'scales': True, 'align': 'left', 'text_key': word['text_key']}
                if 'vars' in word:
                    more['vars'] = word['vars']
                kids.append(self.el(f'strip word {len(kids) + 1}', (w - run) / 2 + at, top + r * line_h, ww, line_h, **more))
        return [self.el('detail strip', x, y, w, h, part='plate.note', role='read', children=kids)], {'box_pt': [x, y, w, h], 'words': len(words), 'lines': len(lines), 'left_out': left_out}

    def sheet(self, over=0):
        """The sheet that opens over a card under a resting finger: every word the card says today."""
        x, y, w, h = self.card_boxes()[over]
        c = self.c
        sw = min(SHEET_W * c, self.W - 2 * EDGE)
        words = self.card_words()
        name_size, line = self.p['name']
        line_h = line * 1.28
        pad, art = SHEET_PAD * c, SHEET_ART * c
        rule = 'linear-gradient(90deg,#0000,#b58a2e 15%,#b58a2e 85%,#0000)'      # the gold hair line today's layouts draw
        kids = [self.el('sheet art', pad, pad, art, art, picture='art/cache/greatsword.webp', fit='contain'),
                self.el('sheet name', pad + art + 8 * c, pad, sw - 2 * pad - art - 8 * c, name_size * 1.1, style='item_name', size=name_size, scales=True, align='left', name_id='greatsword'),
                self.el('sheet rank words', pad + art + 8 * c, pad + name_size * 1.1 + 3, text_w('Rank 2 to 3', line) + 4, line_h, style='small_gold', size=line, scales=True, align='left', text_key=words[0]['text_key'], vars=words[0].get('vars', {})),
                self.pips('sheet', pad + art + 8 * c + text_w('Rank 2 to 3', line) + 12 * c, pad + name_size * 1.1 + 3 + (line_h - SHEET_PIP * c) / 2, 'FFAEE', 'ring', SHEET_PIP * c, 4 * c)]
        cy = pad + max(art, name_size * 1.1 + 3 + line_h) + 7 * c
        for group, names in ((1, words[1:5]), (2, words[5:])):
            kids.append(self.el(f'sheet rule {group}', pad, cy, sw - 2 * pad, 1 / self.k if self.k > 1 else 1, fill=rule))
            cy += 6 * c
            for i, word in enumerate(names):
                kids.append(self.el(f'sheet line {group}.{i + 1}', pad, cy, sw - 2 * pad, line_h, style='small', size=line, scales=True, align='left', text_key=word['text_key'], vars=word.get('vars', {})))
                cy += line_h
            cy += 5 * c
        sh = cy - 5 * c + pad
        sx = min(max(EDGE, x + w / 2 - sw / 2), self.W - EDGE - sw)
        sy = min(max(EDGE, y + h / 2 - sh / 2), self.H - EDGE - sh)
        return [self.el('sheet over the card', sx, sy, sw, sh, part='tooltip', role='read', children=kids)], [sx, sy, sw, sh]

    def hint_line(self):
        """The hint above the cards on a soft dark shade (038, rule 5): the soft plate at the second take's share of black, whole behind the words and a letter past them."""
        a, b = self.p['hint']
        size = self.p['hint_letters']
        w = text_w(self.hint, size)
        sh = (b - a) * SHADE_TALL
        sw = w + 2 * SHADE_PAST * size + sh          # its caps, half its height each, lie past the whole part
        cx, cy = self.W / 2, (a + b) / 2
        return [self.el('hint shade (soft)', cx - sw / 2, cy - sh / 2, sw, sh, part='trial.plate.soft', opacity=self.shade),
                self.el('hint', cx - w / 2 - 8, a - 2, w + 16, b - a + 4, style='small', size=size, scales=True, text=self.hint)]

    # -- the three lays and the board
    def rest(self):
        """At rest, one level gained. A finger where Take 2 draws the window for one (the hint, no cap); keys on the computer (caps, the strip of the card in focus)."""
        out = self.under() + self.heading(None) + self.cards(focus=None if self.touch else 0)
        strip = None
        if self.touch:
            out += self.hint_line()
        else:
            got, strip = self.strip()
            out += got
        return out + self.tools(['charge'] * 4, [2, 1, 1, None], None if self.touch else 'keys'), strip

    def finger(self):
        """Three levels wait; Hold and Banish have no charge left; a finger rests on the first card: the sheet is open, no cap."""
        out = self.under() + self.heading((1, 3)) + self.cards(focus=None)
        if self.touch:
            out += self.hint_line()
        out += self.tools(['charge', 'spent', 'spent', 'charge'], [1, 0, 0, None], None)
        sheet, box = self.sheet(over=0)
        return out + sheet, box

    def pick(self):
        """The pick step of Hold with a controller: Reroll, Banish and Skip cannot act, Hold is Cancel; a controller's caps; the strip (on a window with a hint, in the hint's place)."""
        out = self.under() + self.heading((2, 3)) + self.cards(focus=0)
        got, strip = self.strip()
        return out + got + self.tools(['cannot', 'cancel', 'cannot', 'cannot'], [2, None, 1, None], 'pad'), strip

    def board(self):
        """The candidates side by side at this window's sizes, on one flat dark: nothing of the hand. Each group's box is kept for the sheet."""
        out = [{'name': "the board's ground (flat)", 'box': [0, 0, self.units_w, self.units_h], 'fill': BOARD_FILL, 'bleed': True}]
        T, t, c = self.p['tools'][0], self.t, self.c
        L = self.p['letters'][0]
        pip, pip_gap = PIP * c, PIP_GAP * c
        places = {}
        x0 = max(BOARD_EDGE, (self.W - BOARD_W) / 2)
        wide = self.W - 2 * x0
        y = BOARD_TOP
        air = 12 * t

        def group(name, x, y, w, h, elements):
            places[name] = [x - 6, y - air, w + 12, h + 2 * air]
            out.extend(elements)

        # the round face: three candidates, each with a charge, with none, and where it cannot act
        x = x0
        for face, short in (('trial.tool.round', 'face cap.round'), ('trial.tool.medallion', 'face medallion.element'), ('button.seat', 'face button.seat')):
            w = 3 * T + 2 * 12 * t + BADGE_OUT * t
            if x + w > x0 + wide + 1:
                x, y = x0, y + T + 2 * air + 8
            row, xx = [], x
            for form, count in (('charge', 2), ('spent', 0), ('cannot', 1)):
                row += self.tool(f'{face} {form}', xx, y, 'icon.reroll.light', form, count=count, face=face)
                places[f'{short}/{form}'] = [xx - 4, y - air, T + 8 + BADGE_OUT * t, T + 2 * air]
                xx += T + 12 * t
            group(short, x, y, w, T, row)
            x += w + 26 * t
        # the badge, two candidates; Skip's; the tool that waits for its card
        x, y = x0, y + T + 2 * air + 8
        for badge, short in (('trial.badge.count', 'badge dark'), ('trial.badge.count.gold', 'badge gold')):
            group(short, x, y, T + BADGE_OUT * t, T, self.tool(f'{badge} badge', x, y, 'icon.hold.light', 'charge', count=1, badge=badge))
            x += T + 26 * t
        group('skip gives', x, y, T + SKIP_PILL[0] * t / 2, T, self.tool('skip gives', x, y, 'icon.skip', 'charge', skip=18))
        x += T + SKIP_PILL[0] * t / 2 + 26 * t
        group('cancel', x, y, T, T, self.tool('cancel', x, y, 'icon.close', 'cancel'))
        x += T + 26 * t
        # Hold and Banish: the kit's icon today, and the script's slashed ring beside Banish's
        if x + 3 * T + 2 * 12 * t > x0 + wide + 1:
            x, y = x0, y + T + 2 * air + 8
        row = self.tool('icons hold', x, y, 'icon.hold.light', 'charge') + self.tool('icons banish', x + T + 12 * t, y, 'icon.banish.light', 'charge') + self.tool('icons banish slash', x + 2 * (T + 12 * t), y, 'trial.icon.banish.slash', 'charge')
        group('icons', x, y, 3 * T + 2 * 12 * t, T, row)
        for i, short in enumerate(('icon hold', 'icon banish', 'icon banish slash')):
            places[short] = [x + i * (T + 12 * t) - 4, y - air, T + 8, T + 2 * air]
        # the pip a card adds: four candidates, each between a filled and an empty
        x, y = x0, y + T + 2 * air + 8
        for which in ('ring', 'plus', 'glow', 'star'):
            kids = [self.el(f'pips {which} filled', 0, 0, pip, pip, part='pips', state='diamond filled'),
                    self.adds(f'pips {which} adds', pip + pip_gap, 0, pip, which),
                    self.el(f'pips {which} empty', 2 * (pip + pip_gap), 0, pip, pip, part='pips', state='diamond empty')]
            w = 3 * pip + 2 * pip_gap
            group(f'pip {which}', x, y, w, pip, [self.el(f'pips candidate {which}', x, y, w, pip, children=kids)])
            for i, short in enumerate(('filled', 'adds', 'empty')):
                places[f'pip {which}/{short}'] = [x + i * (pip + pip_gap) - pip_gap / 2, y - pip_gap, pip + pip_gap, pip + 2 * pip_gap]
            x += w + 26 * c
        # the EVO mark: three candidates
        if x + 3 * (PARTNER * c + 24 * c) > x0 + wide + 1:
            x, y = x0, y + pip + 2 * air + 14
        for mark in ('word', 'star', 'frame'):
            group(f'evo {mark}', x, y - 4 * c, PARTNER * c + 4, (PARTNER + EVO[1]) * c, self.partner(f'partner {mark}', x + 2, y - 4 * c, 'relic_whetstone', mark, s=c))
            x += PARTNER * c + 26 * c
        # the heading's plate: the kit's hard plate beside the soft one by code, at half the heading's size
        x, y = x0, y + (PARTNER + EVO[1]) * c + 2 * air + 4
        hl = L * BOARD_HEADING
        hw, hh = 4.6 * hl, hl * 1.5
        if 3 * hw + 32 > wide:
            hl = (wide - 32) / 3 / 4.6
            hw, hh = 4.6 * hl, hl * 1.5
        for short, part in (('plate hard', 'header.plate'), ('plate soft', None), ('plate bar', 'trial.plate.soft')):
            if part == 'trial.plate.soft':
                plate = self.el(f'heading {short}', x - hw * 0.08, y - hh * 0.25, hw * 1.16, hh * 1.5, part=part, opacity=PLATE_STRENGTH)
            else:
                plate = self.el(f'heading {short}', x, y, hw, hh, part=part) if part else self.el(f'heading {short}', x - hw * 0.08, y - hh * 0.25, hw * 1.16, hh * 1.5, fill=PLATE_FILL)
            word = self.el(f'heading {short} word', x, y + hh * 0.17, hw, hh * 0.66, style='title', size=hl, scales=False, line_height=1.0, text_key='run.card.title')
            group(short, x, y, hw, hh, [plate, word])
            x += hw + 16
        # the strip's plate: three candidates
        x, y = x0, y + hh + 2 * air + 4
        size = self.p['name'][1]
        sw, sh = min(wide, 230 * c), size * 2.2
        for part in ('plate.note', 'tooltip', 'header.bar'):
            if x + sw > x0 + wide + 1:
                x, y = x0, y + sh + 2 * air
            group(f'strip {part}', x, y, sw, sh, [self.el(f'strip on {part}', x, y, sw, sh, part=part, style='small', size=size, scales=True, text_key='run.card.rank_change', vars={'from': 2, 'to': 3})])
            x += sw + 14
        return out, places


def make(main_rev, addendum_rev, second_rev):
    main = subprocess.run(['git', 'rev-parse', main_rev], cwd=ROOT, capture_output=True, check=True, text=True).stdout.strip()
    addendum = subprocess.run(['git', 'rev-parse', addendum_rev], cwd=ROOT, capture_output=True, check=True, text=True).stdout.strip()
    second = subprocess.run(['git', 'rev-parse', second_rev], cwd=ROOT, capture_output=True, check=True, text=True).stdout.strip()
    plan, light, hint, shade = plan_of(addendum, second)
    WORK.mkdir(parents=True, exist_ok=True)
    parts = make_parts()
    (WORK / 'trial.json').write_text(json.dumps({'parts': parts}, indent=1) + '\n')
    (WORK / 'lay_none.json').write_text('{}\n')
    lay = {}
    record = {'main': main, 'addendum': addendum, 'second': second, 'light': light, 'shade': shade, 'hint': hint, 'plan': plan, 'shapes': {}}
    for shape in SHAPES:
        one = Lay(shape, plan, light, hint, shade)
        rest, strip_rest = one.rest()
        finger, sheet_box = one.finger()
        pick, strip_pick = one.pick()
        board, places = one.board()
        for which, elements in (('rest', rest), ('finger', finger), ('pick', pick), ('board', board)):
            lay[f'{SLOTS[which]}_{one.family}'] = elements
        record['shapes'][shape] = {'family': one.family, 'k': one.k, 'W': one.W, 'H': one.H, 'touch': one.touch, 'strip_rest': strip_rest, 'strip_pick': strip_pick,
                                   'sheet_pt': sheet_box, 'cards': one.card_boxes(), 'tools': one.p['tools'], 'tools_top_caps': one.tools_top('pad'), 'board': places}
    (WORK / 'lay.json').write_text(json.dumps(lay) + '\n')
    (WORK / 'record.json').write_text(json.dumps(record, indent=1) + '\n')
    print(f'level up forms: {len(parts)} working pictures, {len(lay)} lays in {len(SHAPES)} windows; main {main[:8]}, addenda 037 at {addendum[:8]} and 038 at {second[:8]}; the field keeps {light} of its light')
    for name, row in parts.items():
        print(f'  {name} {row["size"][0]}x{row["size"][1]} sha256 {sha256(ROOT / row["from"])[:16]}  {row["of"]}')


# ---------------------------------------------------------------- the sheets
# The kit builder's own list of faults, as seen on these stills (SEEN by eye unless a figure is given; a figure is the script's or a probe's: STATED).
FAULTS = [
    "CANNOT ACT is faint: the painter's state `disabled` on the dark round face leaves little to see on a dark field. It is weaker than the dashed form of a tool with no charge left, which reads. No stronger form is drawn here.",
    "CANCEL: the kit's cross (`icon.close`) is dark only and cannot be read on the dark round face, so Cancel stands here on a gold disc (the original of `node.badge`). A light cross is a row the kit lacks.",
    "BANISH: today's circled cross reads as Cancel's cross beside it in the pick step; the slashed ring, made by script from the kit's own icon, is my pick. HOLD: today's bookmark reads as kept. No padlock is drawn and no take was made for either.",
    "THE ROUND FACE of the pack (`cap.round`, 100 x 102 px) is too small: a tool of 52 pt on the upright phone is 156 px. It must be CUT AGAIN from the kept original (297 x 304 px, shown here), which is not square: in a square box it is pressed by 2 percent. Cancel's gold disc likewise (pack 101 px, original 251 px).",
    "THE DASHED FORM as a circle is a picture by this script (the register's colours, line, dash and gap). In the game the form is drawn by code and its row holds a corner of 5 pt: a round form of it is a line of the painter (src/ui), asked of the lead.",
    "EVO: the text file holds no word EVO. At the floor of 11 pt the mark is 28 x 14 pt; on the upright phone's card of 113 pt two partners with their marks do not fit beside the icon (70 pt) and stand over its upper corners.",
    "THE STRIP IN THE HINT'S PLACE (a controller on a touch window) holds this card's seven lines at the hint's letters only: 2 lines on the iPad, 3 on both phones. On the phone held sideways it is narrowed to 374 pt to clear the lit build rows and stands 2 pt under the pill and 2 pt over the cards' tags: no room is left. A card with longer words is NOT drawn.",
    "THE SHEET over a card (300 pt wide, 390 on the iPad) covers its neighbours: 2.6 cards of the upright phone. Its frame `tooltip` is held with the menus (`hold: over`), not with the run: a bind to change when it is cut.",
    "TEXT SIZE: the pill is 19 pt tall with letters of 11.8 pt (23.5 and 14.6 on the iPad) and a key cap 16 pt tall with letters of 11 pt: at Text size 125 and 150 neither has room to grow. Text size 125 and 150 are NOT drawn.",
    "THE HEADING AGAINST TODAY'S HUD (a probe of these stills: STATED): on the iPad the letters stand over the experience bar and their right end meets the gold plate (0 pt between); on the phone held sideways they stand over the experience bar. The computer and the upright phone are clear.",
    "THE CARD'S FACE IS NOT DRAWN (the apps builder's): no tag, no kind word, no line of text, so the lower part of a card is empty here. The field under the dim is the stills tool's stand-in, not a ride.",
    "NOT DRAWN: the home bar's case; keys on the phones; any motion; the rays, sparks, ring and sweep (the effects painter's).",
]


PROOF = HERE / 'proof'
SHEET_INK = (236, 226, 200)
SHEET_DIM = (168, 160, 140)
SHEET_GOLD = (232, 184, 74)
SHEET_GROUND = (12, 11, 9)
SHEET_MOST = 3_000_000       # no proof of this build is heavier (the lead's rule for a new proof)

WINDOW_SAYS = {'wide': 'the computer', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the phone held sideways'}
LAY_SAYS = {
    'today': "TODAY'S HAND (level_up/hand_standard, main {main}): as the game draws it now",
    'rest': {True: 'AT REST, a finger: one level gained; the hint on its shade; no cap', False: 'AT REST, keys: one level gained; a key cap under each tool; the strip of the card in focus'},
    'finger': 'A FINGER RESTS ON A CARD: 1 of 3 wait; Hold and Banish have no charge left; the sheet is open',
    'pick': "THE PICK STEP OF HOLD, a controller: Hold is Cancel, the three others cannot act; a controller's caps; the strip",
}
# The board's rows: a heading, and the candidates of it as (the place's name, the words under it).
BOARD_ROWS = [
    ('(a) THE ROUND TOOL, three faces. In each: a charge left, none left (the dashed dark form stands INSTEAD of a face: one picture in all three), cannot act', [
        ('face cap.round', "cap.round, the kit's original (MY PICK)"), ('face medallion.element', 'medallion.element'), ('face button.seat', 'button.seat')]),
    ("(a) THE COUNT BADGE, Skip's figure, the tool that waits for its card;  (b) HOLD AND BANISH (the lead's ruling 3)", [
        ('badge dark', 'dark, gold figure (MY PICK)'), ('badge gold', 'gold, dark figure'), ('skip gives', "Skip: its XP on the kit's pill"), ('cancel', 'Cancel, the pick step'),
        ('icon hold', 'Hold today: icon.hold'), ('icon banish', 'Banish today: icon.banish'), ('icon banish slash', 'Banish, one slash, by script (MY PICK)')]),
    ('(h) THE PIP A CARD ADDS, between a filled and an empty;  (g) THE EVO MARK on a partner', [
        ('pip ring', 'ring (MY PICK)'), ('pip plus', 'plus'), ('pip glow', 'light'), ('pip star', "the kit's star"),
        ('evo word', 'the word (MY PICK)'), ('evo star', "the kit's star"), ('evo frame', 'frame.ready')]),
    ("(d) THE PLATE BEHIND THE HEADING, at half the heading's size", [('plate hard', 'header.plate (rivets: out)'), ('plate soft', 'soft, an ellipse by code'), ('plate bar', 'soft, ONE picture by script, also the hint\'s shade (MY PICK)')]),
    ("(e) THE STRIP'S PLATE", [('strip plate.note', 'plate.note (MY PICK)'), ('strip tooltip', 'tooltip'), ('strip header.bar', 'header.bar')]),
]
# Pairs of the board that must differ: every two of a list.
BOARD_APART = [
    # a tool with no charge left wears the dashed dark form INSTEAD of a face, so it is one picture under every face: it is held apart from the two other forms of its own face, and the faces are held apart in the two forms that wear one
    *[[f'{face}/{form}' for form in ('charge', 'spent', 'cannot')] for face in ('face cap.round', 'face medallion.element', 'face button.seat')],
    *[[f'{face}/{form}' for face in ('face cap.round', 'face medallion.element', 'face button.seat')] for form in ('charge', 'cannot')],
    ['badge dark', 'badge gold'],
    ['icon hold', 'icon banish', 'icon banish slash'],
    [f'pip {which}/adds' for which in ('ring', 'plus', 'glow', 'star')] + ['pip ring/filled', 'pip ring/empty'],
    ['evo word', 'evo star', 'evo frame'],
    ['plate hard', 'plate soft', 'plate bar'],
    ['strip plate.note', 'strip tooltip', 'strip header.bar'],
]


def still(folder, moment, window):
    return Image.open(WORK / folder / 'level_up' / f'{moment}_{window}.png').convert('RGB')


def apart(a, b):
    """The count of the px in which two pictures of one size differ."""
    if a.size != b.size:
        raise SystemExit(f'two pictures of {a.size} and {b.size} cannot be laid side by side as one state and another')
    return int(np.any(np.asarray(a) != np.asarray(b), axis=-1).sum())


def cut(im, box_pt, px):
    x, y, w, h = box_pt
    x0, y0 = round(x * px), round(y * px)
    return im.crop((x0, y0, x0 + round(w * px), y0 + round(h * px)))


def words(d, xy, text, size, fill=SHEET_INK):
    d.text(xy, text, font=bold(size), fill=fill)


def wrap(text, size, width):
    f, out, line = bold(size), [], ''
    for word in text.split():
        trial = f'{line} {word}'.strip()
        if line and f.getlength(trial) > width:
            out.append(line)
            line = word
        else:
            line = trial
    return out + [line]


def save_webp(im, path):
    """As good as the weight allows: lossless first, then the best quality that stays under the proof's weight."""
    for quality in (None, 96, 92, 88, 84, 80, 74, 68):
        if quality is None:
            im.save(path, 'WEBP', lossless=True, method=4)
        else:
            im.save(path, 'WEBP', quality=quality, method=4)
        if path.stat().st_size <= SHEET_MOST:
            return 'lossless' if quality is None else f'quality {quality}'
    raise SystemExit(f'{path.name} is heavier than {SHEET_MOST} B at every quality tried')


def sheet(main_short):
    record = json.loads((WORK / 'record.json').read_text())
    if not record['main'].startswith(main_short):
        raise SystemExit(f"the lays were made on main {record['main'][:8]}, not {main_short}")
    PROOF.mkdir(exist_ok=True)
    sizes = windows()
    said, written = [], []
    stills = {}
    for window, (w, h) in sizes.items():
        got = {'today': still('today', TODAY[0], window)}
        for which, slot in SLOTS.items():
            got[which] = still('forms', slot, window)
        for name, im in got.items():
            if im.size != (w, h):
                raise SystemExit(f'{window} {name}: {im.size}, not the window {w}x{h}')
        stills[window] = got
        # THE PROOF: the four that stand side by side differ two by two
        for a, b in (('today', 'rest'), ('today', 'finger'), ('today', 'pick'), ('rest', 'finger'), ('rest', 'pick'), ('finger', 'pick')):
            count = apart(got[a], got[b])
            if count == 0:
                raise SystemExit(f'{window}: {a} and {b} are EQUAL: no sheet')
            said.append(f'{window}: {a} and {b} differ in {count} px of {w * h}')

    # -- a sheet a window: today's hand and the three lays at 100 percent
    for window, (w, h) in sizes.items():
        shape = record['shapes'][window]
        upright = h > w
        cols = 4 if upright else 2
        rows = 1 if upright else 2
        cap_size = max(26, round(w / 62))
        cap_h = round(cap_size * 1.9)
        head_h = round(cap_size * 5.6)
        pad = 24
        W, H = cols * w + (cols + 1) * pad, head_h + rows * (h + cap_h) + (rows + 1) * pad
        im = Image.new('RGB', (W, H), SHEET_GROUND)
        d = ImageDraw.Draw(im)
        words(d, (pad, pad), f'Dusk Knight. Level Up is a moment: THE FORMS THE KIT LACKS, on {WINDOW_SAYS[window]}, {w} x {h}, at 100 percent.', round(cap_size * 1.25), SHEET_GOLD)
        words(d, (pad, pad + round(cap_size * 1.8)), f"A LOOK, NOT APPROVED, NOTHING CUT. main {main_short}. The layout: addendum 038 (the second take, on Brandon's words of 10:26 PM). The card's own face waits for the apps builder: a card shows its icon, partners, name and pips only.", cap_size, SHEET_INK)
        words(d, (pad, pad + round(cap_size * 3.2)), "Drawn by the game's own painter through the kit's trial of it; the working pictures are bound in no row of the game. No take was made.", cap_size, SHEET_DIM)
        for i, which in enumerate(('today', 'rest', 'finger', 'pick')):
            cx, cy = i % cols, i // cols
            x, y = pad + cx * (w + pad), head_h + pad + cy * (h + cap_h + pad)
            line = LAY_SAYS[which]
            line = line[shape['touch']] if isinstance(line, dict) else line.format(main=main_short)
            for j, part in enumerate(wrap(line, cap_size if not upright else round(cap_size * 0.9), w)[:2]):
                words(d, (x, y + j * round(cap_size * 0.95) - (round(cap_size * 0.5) if upright else 0)), part, cap_size if not upright else round(cap_size * 0.9), SHEET_GOLD if which == 'today' else SHEET_INK)
            im.paste(stills[window][which], (x, y + cap_h))
        path = PROOF / f'Dusk Knight - Level Up forms on {WINDOW_SAYS[window]}, not approved, nothing cut, main {main_short} - {W}x{H}.webp'
        how = save_webp(im, path)
        written.append((path, how))

    # -- the board: the candidates of every form in the four windows at 100 percent, today's tools, and the faults
    label = 24
    blocks = []
    for window, (w, h) in sizes.items():
        shape = record['shapes'][window]
        px = w / shape['W']
        board = stills[window]['board']
        places = shape['board']
        # THE PROOF: the candidates that stand side by side differ two by two
        for names in BOARD_APART:
            for i, a in enumerate(names):
                for b in names[i + 1:]:
                    count = apart(cut(board, places[a], px), cut(board, places[b], px))
                    if count == 0:
                        raise SystemExit(f'{window}: {a} and {b} are EQUAL on the board: no sheet')
                    said.append(f'{window} board: {a} and {b} differ in {count} px')
        rows = []
        for heading, cands in BOARD_ROWS:
            crops = [(cut(board, places[name], px), text) for name, text in cands]
            rows.append((heading, crops))
        # today's tools, cut out of today's three moments at the union of their boxes
        k = shape['k']
        crops = []
        for moment, text in zip(TODAY, ("today's tools at rest", "today: Hold and Banish used up", "today: the pick step of Hold")):
            els = [e for e in layout('level_up', moment, shape['family'])['elements'] if e['name'].startswith('tool ')]
            x0 = min(e['box'][0] for e in els) / k - 6
            y0 = min(e['box'][1] for e in els) / k - 6
            x1 = max(e['box'][0] + e['box'][2] for e in els) / k + 6
            y1 = max(e['box'][1] + e['box'][3] for e in els) / k + 6
            crops.append((cut(still('today', moment, window), [x0, y0, x1 - x0, y1 - y0], px), text))
        for i, a in enumerate(crops):
            for b in crops[i + 1:]:
                count = apart(a[0], b[0])
                if count == 0:
                    raise SystemExit(f"{window}: two of today's tool rows are EQUAL: no sheet")
                said.append(f"{window}: today's tools, {a[1]} and {b[1]} differ in {count} px")
        rows.append(("TODAY'S TOOLS, beside them (cut out of today's three moments)", crops))
        blocks.append((window, px, rows))

    def flow(rows, width):
        """Lays rows of crops, turning at the width: returns the placed things and the height."""
        placed, y = [], 0
        for heading, crops in rows:
            placed.append(('words', 0, y, heading))
            y += label + 14
            x, tall = 0, 0
            for crop, text in crops:
                lines = wrap(text, label - 4, max(crop.width, 150))
                cw = max(crop.width, max(bold(label - 4).getlength(t) for t in lines))
                if x and x + cw > width:
                    x, y, tall = 0, y + tall + 14, 0
                placed.append(('crop', x, y, crop))
                for j, t in enumerate(lines):
                    placed.append(('label', x, y + crop.height + 4 + j * (label + 2), t))
                tall = max(tall, crop.height + 4 + len(lines) * (label + 2))
                x += round(cw) + 22
            y += tall + 26
        return placed, y

    col_w = 2500
    pad = 30
    laid = []
    for window, px, rows in blocks:
        placed, tall = flow(rows, col_w)
        laid.append((window, px, placed, tall))
    faults = FAULTS
    fault_lines = []
    for n, fault in enumerate(faults, 1):
        got = wrap(f'{n}. {fault}', 26, 2 * col_w + pad - 20)
        fault_lines += got
    head_h = 150
    row_h = [max(laid[0][3], laid[1][3]) + 70, max(laid[2][3], laid[3][3]) + 70]
    faults_h = 60 + len(fault_lines) * 34 + pad
    W, H = 2 * col_w + 3 * pad, head_h + sum(row_h) + faults_h + pad
    im = Image.new('RGB', (W, H), SHEET_GROUND)
    d = ImageDraw.Draw(im)
    words(d, (pad, pad), 'Dusk Knight. Level Up is a moment: THE FORMS THE KIT LACKS, the candidates of each side by side in the four windows, at 100 percent.', 36, SHEET_GOLD)
    words(d, (pad, pad + 50), f"A LOOK, NOT APPROVED, NOTHING CUT. main {main_short}. On one flat dark, so that two candidates differ in themselves. Drawn by the game's own painter through the kit's trial; no take was made.", 28, SHEET_INK)
    for i, (window, px, placed, tall) in enumerate(laid):
        ox, oy = pad + (i % 2) * (col_w + pad), head_h + sum(row_h[:i // 2])
        w, h = sizes[window]
        words(d, (ox, oy), f'{WINDOW_SAYS[window].upper()}, {w} x {h}: {px:.2f} px a point', 30, SHEET_GOLD)
        for kind, x, y, what in placed:
            if kind == 'crop':
                im.paste(what, (ox + x, oy + 50 + y))
            else:
                words(d, (ox + x, oy + 50 + y), what, label if kind == 'words' else label - 4, SHEET_INK if kind == 'words' else SHEET_DIM)
    fy = head_h + sum(row_h)
    words(d, (pad, fy), "THE KIT BUILDER'S OWN LIST OF FAULTS", 30, SHEET_GOLD)
    for j, line in enumerate(fault_lines):
        words(d, (pad, fy + 50 + j * 34), line, 26, SHEET_INK)
    path = PROOF / f'Dusk Knight - Level Up forms, the candidates side by side, not approved, nothing cut, main {main_short} - {W}x{H}.webp'
    how = save_webp(im, path)
    written.append((path, how))

    (WORK / 'proved.txt').write_text('\n'.join(said) + '\n')
    hands = [s for s in said if 'board' not in s and 'tools' not in s]
    print(f'MEASURED before a sheet was written: {len(said)} pairs that stand side by side differ, none is equal ({len(hands)} of whole stills, {len(said) - len(hands)} of cuts); the least: {min(said, key=lambda s: int(s.split(" differ in ")[1].split()[0]))}')
    for line in hands:
        print('  ' + line)
    for path, how in written:
        print(f'{path.relative_to(ROOT)}  {path.stat().st_size} B  {how}  sha256 {sha256(path)[:16]}')


def main(argv):
    if len(argv) >= 5 and argv[1] == 'make':
        make(argv[2], argv[3], argv[4])
    elif len(argv) >= 3 and argv[1] == 'sheet':
        sheet(argv[2])
    else:
        raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv)
