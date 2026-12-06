#!/usr/bin/env python3
"""KIT 52. THE OPTION SHEETS of Level Up's card face (the lead's order of Dec 6, 2026, 12:21 AM MT, on Brandon's
word of 12:18 AM: "a third option, a hybrid ... I would just like to see the options and choose between them").

A LOOK, NOTHING CUT: no take, no src, no test moved. The lays are drawn by the game's own painter through the stills
tool (tests/world/kit/stills.mjs --lay), on the working pictures of KIT 50 (out/work/levelup/trial.json), under the
heading, the pill and the four round tools of KIT 50 (proof_levelup_forms.py, addenda 037 and 038), at Text size 100.

  python3 assets-src/ui-kit/proof_levelup_options.py make  [window ...]   -> out/work/levelup/opt_lay_<n>.json, opt_record.json
  (the stills, a lay file at a time: nice node tests/world/kit/stills.mjs --trial out/work/levelup/trial.json
     --lay out/work/levelup/opt_lay_<n>.json --windows <w> --out out/work/levelup/options<n> level_up/<moment> ...)
  python3 assets-src/ui-kit/proof_levelup_options.py sheet <main short> [window ...]   -> assets-src/ui-kit/proof/

The options (the lead's words, short):
  A  ICONS: picture, EVO partners, name, rank (KIT 50's card as drawn).
  B  HYBRID SHORT: A, and under the rank at most three lines: the special line in gold first (the mount's mutation in
     its own words; the evolution it readies), then the first of its changes; a new item its one description. The tags
     as ONE ribbon at the card's upper edge.
  C  HYBRID FULL: A, and every line today's card holds; the card as tall as its lines need, the three alike.
  D  ICONS AND ONE PANEL: the cards of A and under them one panel that holds everything of the card in focus (the middle one).
  E  the kit builder's own: THE WIDE CARD. Picture and name side by side, every line under them in the card's whole
     width; the cards as wide as the window lets.
  On the upright phone B and C also as three ROWS (Br, Cr).

What is typed here and is not the game's: the gaps and pads of these trial faces (named below). The letter sizes, the
cards' widths and the rooms for words are the apps builder's (level-up-fit--figures.txt, his mail of 12:25 AM), the
cards' lines are the game's own (src/ui/card-lines.ts through proof_levelup_cards.mjs -> out/work/levelup/cards.json).
The widths of words are this script's measure with the game's face file (STATED: not the game's breaker; every box
that holds words is given SLACK more than the measure asks, so that the painter never sets a word smaller to fit).
"""
import json
import math
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import proof_levelup_forms as F  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402

WORK = F.WORK
TEXT = F.TEXT
MOMENTS = ['hand_fallback_only', 'hand_held_card', 'hand_pick_banish', 'hand_pick_hold', 'hand_short_one_item_heal_gold',
           'hand_short_two_items_heal', 'hand_standard', 'hand_tools_used_up']    # the places of level_up a lay may stand in

# -- the apps builder's figures (his mail of 12:25 AM MT, Dec 6; MEASURED by his fit script, STATED to me)
ROOM = {'phoneSideways': 180.1, 'wide': 184.1, 'ipad': 239.3, 'phoneUpright': 97.1}     # a card's room for words today, pt
IPAD = 1.3                 # the iPad's letters: the computer's times this
LINE_H = 1.2               # a line's height in letter sizes where a layout says none (src/ui/compose.ts, LINE_HEIGHT)
WIDEST_STAT = 149.2        # the widest stat line of the data at 13 pt ("Extra shot damage +10%", Quiver rank 2)

# -- this trial's own gaps and pads, in pt on a card of the computer's growth (not the game's: a look)
SLACK = 3.0                # every box of words is this much wider than the script's measure asks
RIBBON_H = 19.0            # the ONE ribbon of tags: as tall as the level pill of 038
RIBBON_UP = 7.5            # it stands this far over the card's upper edge (038: the tags' top against the cards' top)
RIBBON_PAD = 8.0
RIBBON_GAP = 5.0           # between a word of the ribbon and its diamond
RIBBON_PIP = 5.0
HEAD_GAP = 6.0             # under the rank
BAND_X = 4.0               # the gold line's dark band: its pad
BAND_Y = 2.0
ITEM_GAP = 2.0             # over and under a gold line's band
FOOT = 8.0                 # under the last line
SHORT_LINES = 3            # option B: at most three lines
RULE = 'linear-gradient(90deg,#0000,#8b6a25 15%,#8b6a25 85%,#0000)'      # the hair line today's cards draw
PANEL_GAP = 6.0
PANEL_PAD_X = 12.0
PANEL_PAD_Y = 6.0
PANEL_COL_GAP = 14.0
E_ICON = 56.0              # option E on the phones, and the rows: the picture
E_ICON_ROOMY = 66.0        # option E on the iPad and the computer (the lead, 1:19 AM: "66 or more" where there is room)
KEPT_PLAIN = 2             # the lead, 3:38 AM MT: "THE WEAPON'S FIRST TWO PLAIN LINES NEVER GIVE WAY"
MORE_WORDS = '{n} more: keep a finger on the card'      # the last line of a card whose lines do not all fit (the lead's rule of 1:19 AM; my words, after the hint's; the text file holds no such key)
E_TOP = 12.0               # it begins this far under the card's top (the ribbon stands 11.5 inside)
E_GAP = 4.0                # option E: over and under its hair line
E_FOOT = 6.0
ROW_NAME = 112.0           # the rows: the column of name and rank
ROW_GAP = 8.0              # between two rows, under the ribbon of the lower one
INNER = 4.0                # words that begin at a card's left stand this far inside its room for words (the frame's own line is as wide as the pad)
FOCUS_VEIL = 'rgba(10,7,4,0.5)'      # option D: a shade over the two cards out of focus (this script's mark: the game draws none on a touch window)
E_UNDER_RIBBON = 15.0      # option E: a name under a centred ribbon begins this far under the card's top
FOCUS_PIP = 12.0           # and a diamond stands on the panel's upper edge under the card in focus
# F, THE OPEN CARD: the planner's sizes, pt at Text size 100 (the planning chat, Dec 6, 1:29 AM, section 2; STATED by his helper)
F_ROW = {'phoneSideways': (60.0, 792.0), 'phoneUpright': (16.0, 377.0)}     # the row's, the rows' left and right
F_OPEN, F_SLIM, F_GAP = 388.0, 160.0, 12.0      # the phone held sideways: the open card, a slim card, between two
F_CARD_H = 171.0           # its cards, y 128.6 to 299.6 (Take 2's own top)
F_OPEN_ROW, F_SLIM_ROW, F_TOP_UP = 171.0, 76.0, 328.8      # the upright phone: the open row, a slim row, the first row's top
F_ICON, F_NAME, F_STAT, F_STAT_COL, F_MUT = 64.0, 21.0, 13.0, 150.0, 12.5      # in the open card
F_HINT = 'Tap a card to open it. Tap the open card to take it.'      # the planner's NEW line in the hint's place (no key yet)
F_PAD = 12.0               # MINE (the planner gives none): the open card's side pad
F_COL_GAP = 14.0           # MINE: between the stat column and the right column
F_SLIM_ICON = 48.0         # MINE: a slim card's picture
GUARD = 2.0                # 038: a card's tag stays this far under the HUD's lit build rows

MINE = [('greatsword', 3, ['run.card.badge_mutation'], 'FFAEE', 'War Barding'),
        ('knight_lance', 5, ['run.card.badge_evolve_ready'], 'FFFFA', None),
        ('relic_whetstone', 1, ['run.card.badge_new'], 'AEEEE', None)]
# THE WORST HAND (a pick: the most stat lines and the most tags with the longest stage of the mount; the widest name of the
# data, the apps builder's measure; one of the two longest descriptions, 56 letters: the other is Knight's Lance's own)
# The card of the most lines stands in the middle: option D draws the middle card in focus.
WORST = [('relic_gamblers_bones', 1, ['run.card.badge_new'], 'AEEEE', None),
         ('knight_lance', 3, ['run.card.badge_mutation', 'run.card.badge_evolve_ready'], 'FFAEE', 'Living Lightning'),
         ('rime_glaive', 1, ['run.card.badge_new'], 'AEEEE', None)]
HANDS = {'mine': MINE, 'worst': WORST}
OPTIONS = {'phoneSideways': ['A', 'B', 'C', 'D', 'E', 'Ek', 'F', 'Fo'], 'phoneUpright': ['A', 'B', 'Br', 'C', 'Cr', 'D', 'E', 'F', 'Fo'],
           'ipad': ['A', 'B', 'C', 'D', 'E'], 'wide': ['A', 'B', 'C', 'D', 'E']}


def said(key, values=None):
    out = TEXT[key]
    for k, v in (values or {}).items():
        out = out.replace('{' + k + '}', str(v))
    return out


def hand_of(rows):
    data = json.loads((WORK / 'cards.json').read_text())
    stages = {s['name']: s['key'] for s in data['stages']}
    out = []
    for item, rank, tags, pips, stage in rows:
        row = next(c for c in data['cards'] if c['id'] == item and c['rank'] == rank)
        if stage is not None and stage not in stages:
            raise SystemExit(f'{stage} is no stage of the mount')
        lines = [{'key': ln['key'], 'vars': {k: str(v) for k, v in ln['vars'].items()}, 'said': ln['said']} for ln in row['lines']]
        names = [p['name'] for p in row['partners']]
        if row['kind'] == 'weapon':
            partner = ('run.card.partner_evolve', {'relic': names[0]})
        elif len(names) == 1:
            partner = ('run.card.partner_evolves_one', {'base_weapon': names[0]})
        else:
            partner = ('run.card.partner_evolves_two', {'base_weapon_a': names[0], 'base_weapon_b': names[1]})
        out.append({
            'id': item, 'word': row['name'], 'partners': [p['id'] for p in row['partners']], 'pips': pips,
            'kind': 'run.card.badge_weapon' if row['kind'] == 'weapon' else 'run.card.badge_relic', 'tags': tags,
            'rank': ('run.card.rank_new', {}) if rank == 1 else ('run.card.rank_change', {'from': rank - 1, 'to': rank}),
            'desc': [ln for ln in lines if ln['key'].endswith('.desc')], 'stats': [ln for ln in lines if not ln['key'].endswith('.desc')],
            'mutation': None if stage is None else {'key': 'run.card.mutation_line', 'vars': {'stage': stage}, 'said': said('run.card.mutation_line', {'stage': stage})},
            'partner': {'key': partner[0], 'vars': partner[1], 'said': said(*partner)},
            'sentence': None if stage is None else {'key': stages[stage].replace('.name', '.line'), 'vars': {}, 'said': TEXT[stages[stage].replace('.name', '.line')]},
            'ready': 'run.card.badge_evolve_ready' in tags,
        })
    return out


def lines_of(text, size, room):
    """The lines of words in a room, by the script's measure; a space that does not break is kept whole."""
    f, out, line = F.bold(200), [], ''
    for word in text.split(' '):
        trial = f'{line} {word}' if line else word
        if line and f.getlength(trial) * size / 200 > room:
            out.append(line)
            line = word
        else:
            line = trial
    return out + [line]


class Opt(F.Lay):
    def __init__(self, shape, hand, z=1.0):
        record = json.loads((WORK / 'record.json').read_text())
        super().__init__(shape, record['plan'], record['light'], record['hint'], record['shade'])
        self.p = dict(self.p)
        self.hand = hand
        self.CARDS = hand
        self.s = IPAD if shape == 'ipad' else 1.0
        self.small = F.FLOOR_TEXT * self.s
        self.z = z                 # the Text size: 1, 1.25, 1.5. Letters alone grow (a MEASURE at 1.25 and 1.5: the stills are drawn at 1)
        self.small *= z
        self.name_size, self.line = self.p['name'][0] * z, self.p['name'][1] * z
        self.lh = self.line * LINE_H
        self.cw0 = self.p['cards'][0]
        self.padx = (self.cw0 - ROOM[shape]) / 2
        self.inx = self.padx + INNER * self.c
        self.edge = next(e['box'][0] for e in self.ground if e['name'] == 'experience bar') / self.k      # the HUD's own left edge: the notch's side of a phone held sideways lies outside it
        rows = [e['box'] for e in self.ground if e['name'].startswith(('weapon slot', 'relic slot'))]
        self.rows_right = max(b[0] + b[2] for b in rows) / self.k
        self.rows_bottom = max(b[1] + b[3] for b in rows) / self.k
        self.note = {'unfit': [], 'lines': [], 'left_out': []}
        self.rows_fade = False      # RULED 1:19 AM: the HUD's two build rows fade with the experience bar for E (and C) on the phone held sideways alone

    # the lead's working pick of 12:21 AM: while Level Up is open the experience bar fades out with the strip's centre
    def under(self):
        gone = ('experience', 'weapon slot', 'relic slot') if self.rows_fade else ('experience',)
        return [e for e in super().under() if not e['name'].startswith(gone)]

    # -- the ONE ribbon of tags at a card's upper edge
    def ribbon(self, card, w, left=None):
        size, h = self.small, RIBBON_H * self.s
        pad, gap, pip = RIBBON_PAD * self.s, RIBBON_GAP * self.s, RIBBON_PIP * self.s
        words = [(card['kind'], 'small_bold', None)] + [(t, 'badge_gold', 'icon.horseshoe' if t.endswith('mutation') else None) for t in card['tags']]
        if len(words) > 2:        # RULED 1:19 AM: with three tags the kind word leaves the ribbon (the picture says weapon or relic)
            words = words[1:]
        kids, x = [], pad
        for i, (key, style, icon) in enumerate(words):
            if i:
                kids.append(self.el(f'{card["word"]} ribbon diamond {i}', x + gap, (h - pip) / 2, pip, pip, part='pips', state='diamond filled'))
                x += 2 * gap + pip
            ww = F.text_w(TEXT[key], size) + SLACK + ((h * 0.62 + 3 * self.s) if icon else 0)
            more = {'style': style, 'size': size, 'scales': True, 'text_key': key}
            if icon:
                more.update(icon=icon, icon_h=h * 0.62, gap=3 * self.s)
            kids.append(self.el(f'{card["word"]} ribbon {TEXT[key]}', x, 0, ww, h, **more))
            x += ww
        total = x + pad
        if total > w:
            self.note['unfit'].append(f"the ribbon of {card['word']} ({' + '.join(TEXT[k] for k, _, _ in words)}) is {total:.1f} pt wide on a card of {w:.1f} pt")
        rx = (w - total) / 2 if left is None else left
        return [self.el(f'{card["word"]} ribbon', rx, -RIBBON_UP * self.s, total, h, part='pill.dark.plain', role='read', children=kids)]

    # -- the head of A's card: picture, EVO partners, name, rank (as proof_levelup_forms.py lays it, one card)
    def head(self, card, w):
        icon, c = self.p['icon'], self.c
        pip, pip_gap = F.PIP * c, F.PIP_GAP * c
        narrow = w < F.NARROW_CARD
        ix, iy = (w - icon) / 2, (F.CARD_TOP + (F.NARROW_DOWN if narrow else 0)) * c
        kids = [self.el(f'{card["word"]} art', ix, iy, icon, icon, picture=f'art/cache/{card["id"]}.webp', fit='contain')]
        spots = [w - F.CARD_PAD - F.PARTNER + 2, F.CARD_PAD - 2] if narrow else [ix + icon + 6 * c, ix - 6 * c - F.PARTNER * c]
        for j, art in enumerate(card['partners']):
            kids += self.partner(f'{card["word"]} partner {j + 1}', spots[j], (F.CARD_PAD - 2) if narrow else iy + icon - (F.PARTNER + F.EVO[1]) * c + 8 * c, art, s=c)
        ny = iy + icon + 5 * c
        two = narrow and F.text_w(card['word'], self.name_size) > w - 2 * F.CARD_PAD
        nh = self.name_size * 1.05 * (2 if two else 1)
        kids.append(self.el(f'{card["word"]} name', F.CARD_PAD, ny, w - 2 * F.CARD_PAD, nh, style='ink_name', size=self.name_size, scales=True, lines=2, line_height=1.0, name_id=card['id']))
        row_w = 5 * pip + 4 * pip_gap
        kids.append(self.pips(card['word'], (w - row_w) / 2, ny + nh + 6 * c, card['pips'], 'ring', pip, pip_gap))
        return kids, ny + nh + 6 * c + pip

    # -- the lines of a card
    def items(self, card, mode):
        mutation = None if card['mutation'] is None else dict(card['mutation'], gold=True, icon=True)
        partner = dict(card['partner'], gold=card['ready'], pictures=card['partners'])
        if mode == 'short':       # the special line first, then the description of a new item, then the changes in the card's own order
            return ([mutation] if mutation else []) + ([dict(partner, pictures=[])] if card['ready'] else []) + card['desc'] + card['stats']      # the partner's picture stands beside the art already
        if mode == 'lines':       # every line but the partner's (option E says the partner beside the name)
            return card['desc'] + card['stats'] + ([mutation] if mutation else [])
        return card['desc'] + card['stats'] + ([mutation] if mutation else []) + [partner]      # today's order

    def column(self, name, items, x, y, w, align, most=None, dark=False, size=None):
        """Items one under another in a column. On a card a gold line stands on a dark band; on the dark panel it is gold alone.
        Returns the elements, the height, the count of lines, the count of items left out (option B's rule of three)."""
        kids, used, at, banded = [], 0, y, False
        size = self.line if size is None else size
        lh = size * LINE_H
        for i, item in enumerate(items):
            gold = item.get('gold', False)
            band = gold and not dark
            bx, by = (BAND_X, BAND_Y) if band else (0, 0)
            pics = item.get('pictures', []) if 'pictures' in item else []
            pics_w = len(pics) * (lh + 2)
            icon_w = (lh * 0.85 + 3) if item.get('icon') else 0
            room = w - 2 * bx - pics_w - icon_w - SLACK
            n = len(lines_of(item['said'], size, room))
            if i and (band or banded):
                at += ITEM_GAP
            banded = band
            if most is not None and used and used + n > most:
                return kids, at - y, used, len(items) - i
            more = {'style': ('small_gold' if gold else 'small') if dark else ('small_gold' if gold else 'ink_text'), 'size': size, 'scales': True,
                    'lines': n, 'line_height': LINE_H, 'text_key': item['key']}
            if item['vars']:
                more['vars'] = item['vars']
            if align == 'left':
                more['align'] = 'left'
            if item.get('icon'):
                more.update(icon='icon.horseshoe' if (gold or dark) else 'icon.horseshoe.ink', icon_h=lh * 0.85, gap=3)
            inner = [self.el(f'{name} line {i + 1} picture {j + 1}', bx + j * (lh + 2), by + (n * lh - lh) / 2, lh, lh, picture=f'art/cache/{art}.webp', fit='contain') for j, art in enumerate(pics)]
            inner.append(self.el(f'{name} line {i + 1}', bx + pics_w, by, w - 2 * bx - pics_w, n * lh, **more))
            h = n * lh + 2 * by
            if band:
                kids.append(self.el(f'{name} line {i + 1} band', x, at, w, h, part='plate.note', children=inner))
            else:
                kids.append(self.el(f'{name} line {i + 1} room', x, at, w, h, children=inner))
            used += n
            at += h
        return kids, at - y, used, 0

    def card_el(self, card, x, y, w, h, kids, focus=False):
        el = self.el(f'card {card["word"]}', x, y, w, h, role='row', part='card.frame.default', children=kids)
        slice_pt = F.find(self.today['elements'], 'card Greatsword').get('slice_pt')
        if slice_pt is not None:
            el['slice_pt'] = slice_pt
        if focus:
            el['focus'] = True
        return el

    # -- where a block stands: 038's rule (the same clear gap over the hint, or the tags, and under the cards), and its guard
    def place(self, block_h, hint, tags_up, x0):
        top_free = self.p['pill'][1]
        caps = None if self.touch else 'keys'
        bottom_free = self.tools_top(caps) - F.BADGE_OUT * self.t
        hint = hint and self.touch          # a window of keys has no hint (038)
        hint_h = hint_gap = 0.0
        if hint:
            a, b = self.p['hint']
            hint_h, hint_gap = b - a, self.p['cards'][3] - b
        group = hint_h + hint_gap + (0 if hint else tags_up) + block_h
        gap = (bottom_free - top_free - group) / 2
        top = top_free + max(gap, F.STRIP_CLEAR) + hint_h + hint_gap + (0 if hint else tags_up)
        if not self.rows_fade and x0 < self.rows_right + GUARD and top - tags_up < self.rows_bottom + GUARD:
            top = self.rows_bottom + GUARD + tags_up
        self.note['gap_over'] = round((top - hint_gap - hint_h if hint else top - tags_up) - top_free, 1)
        self.note['gap_under'] = round(bottom_free - (top + block_h), 1)
        if top + block_h > bottom_free + 0.05:
            self.note['unfit'].append(f'the cards end {top + block_h - bottom_free:.1f} pt under the top of the tools\' badges' + (f', {top + block_h - self.H:.1f} pt under the window\'s edge' if top + block_h > self.H else ''))
        if hint:
            self.p['hint'] = [top - hint_gap - hint_h, top - hint_gap]
        return top

    def whole(self, body, hint):
        out = self.under() + self.heading(None) + body
        if hint and self.touch:
            out += self.hint_line()
        tools = self.tools(getattr(self, 'tool_forms', ['charge'] * 4), getattr(self, 'tool_counts', [2, 1, 1, None]), None if self.touch else 'keys')
        T = self.p['tools'][0]
        low = max((e['box'][1] + e['box'][3]) / self.k for e in tools if e['name'].startswith('tool ') and 'cap' in e['name']) if not self.touch else self.tools_top(None) + T
        self.note['margin_over'] = round(self.p['letters'][1], 1)
        self.note['margin_under'] = round(self.H - low, 1)
        self.note['smallest'] = round(self.small, 1)
        return out + tools

    def row_x(self, cw, gap):
        return (self.W - 3 * cw - 2 * gap) / 2

    # -- A
    def opt_A(self):
        cw, ch, gap, top = self.p['cards']
        low = top + ch
        strip = []
        if not self.touch:            # the computer: KIT 50's strip of the card in focus (the first), where 038 sets it
            strip, got = self.strip()
            low = got['box_pt'][1] + got['box_pt'][3]
            self.note.update(strip=[round(v, 1) for v in got['box_pt'][2:]], strip_left_out=got['left_out'])
            if got['left_out']:
                self.note['unfit'].append(f"the strip leaves {got['left_out']} of the card's {got['words']} lines out")
        self.note.update(card=[cw, ch], lines=[0, 0, 0], gap_over=round((self.p['hint'][0] if self.touch else top) - self.p['pill'][1], 1),
                         gap_under=round(self.tools_top(None if self.touch else 'keys') - F.BADGE_OUT * self.t - low, 1))
        return self.whole(self.cards(focus=None if self.touch else 0) + strip, True)

    def card_words(self):
        """The strip's words: the card in focus, its own lines in today's order (KIT 50's strip held Greatsword's alone)."""
        card = self.hand[0]
        out = [{'text_key': card['rank'][0], 'vars': {k: str(v) for k, v in card['rank'][1].items()}}]
        for item in self.items(card, 'full'):
            out.append({'text_key': item['key'], 'vars': item['vars']} if item['vars'] else {'text_key': item['key']})
        return out

    # -- B and C, the card upright as A's
    def stacked(self, mode):
        cw, ch, gap, top = self.p['cards']
        c = self.c
        heads = [self.head(card, cw) for card in self.hand]
        hb = max(b for _, b in heads)
        y0 = hb + HEAD_GAP * c + (5 * c if mode == 'full' else 0)
        lx = self.inx if mode == 'full' else self.padx
        cols = [self.column(card['word'], self.items(card, mode), lx, y0, cw - 2 * lx, 'left' if mode == 'full' else 'centre', SHORT_LINES if mode == 'short' else None)
                for card in self.hand]
        tall = max(col[1] for col in cols)
        if mode == 'short':
            tall = max(tall, SHORT_LINES * self.lh + 2 * (2 * BAND_Y + ITEM_GAP))      # the room three lines ask, two of them gold
        h = y0 + tall + FOOT * c
        x0 = self.row_x(cw, gap)
        hint = mode == 'short'
        top = self.place(h, hint, RIBBON_UP * self.s, x0)
        body = []
        for i, (card, (kids, _), (lines, _, used, left)) in enumerate(zip(self.hand, heads, cols)):
            more = [self.el(f'{card["word"]} rule', self.padx, hb + HEAD_GAP * c, cw - 2 * self.padx, 1, fill=RULE)] if mode == 'full' else []
            body.append(self.card_el(card, x0 + i * (cw + gap), top, cw, h, kids + more + lines + self.ribbon(card, cw)))
            self.note['lines'].append(used)
            self.note['left_out'].append(left)
            if mode == 'short' and used > SHORT_LINES:
                self.note['unfit'].append(f"{card['word']}: its first line alone takes {used} lines, more than three")
        self.note['card'] = [round(cw, 1), round(h, 1)]
        return self.whole(body, hint)

    # -- D: the cards of A, no taller than they hold, and one panel under them
    def panel(self, card, x, y, w):
        """Everything of the card in focus on one dark panel: name, tags, rank; every line."""
        size, lh, c = self.line, self.lh, self.c
        px, py = PANEL_PAD_X * c, PANEL_PAD_Y * c
        pip, pip_gap = F.SHEET_PIP * c, 4 * c
        tags = ', '.join([TEXT[card['kind']]] + [TEXT[t] for t in card['tags']])
        rank = said(*card['rank'])
        name_w = F.text_w(card['word'], self.name_size) + SLACK
        rank_w = F.text_w(rank, size) + SLACK
        pips_w = 5 * pip + 4 * pip_gap
        items = self.items(card, 'full')
        top_form = w < 500 * c
        left_w = 0 if top_form else max(name_w, rank_w + 8 * c + pips_w, F.text_w(tags, self.small) + SLACK)
        best = None
        for n in (1, 2, 3):
            col_w = (w - 2 * px - (left_w + PANEL_COL_GAP * c if left_w else 0) - (n - 1) * PANEL_COL_GAP * c) / n
            if n > 1 and col_w < WIDEST_STAT * size / 13 + SLACK:
                continue
            counts = [len(lines_of(it['said'], size, col_w - SLACK - (len(it.get('pictures', [])) * (lh + 2)) - ((lh * 0.85 + 3) if it.get('icon') else 0))) for it in items]
            rows = max(max(counts), math.ceil(sum(counts) / n))
            while True:       # the fewest rows in which the items stand in n columns, none broken over two
                cols, at = [[]], 0
                for it, k in zip(items, counts):
                    if at + k > rows:
                        cols.append([])
                        at = 0
                    cols[-1].append(it)
                    at += k
                if len(cols) <= n:
                    break
                rows += 1
            if best is None or rows < best[0]:
                best = (rows, n, col_w, cols)
        rows, n, col_w, cols = best
        kids = []
        head_h = 0.0
        name_h = self.name_size * LINE_H
        if top_form:
            kids.append(self.el('panel name', px, py, name_w, name_h, style='item_name', size=self.name_size, scales=True, align='left', name_id=card['id']))
            kids.append(self.pips('panel', w - px - pips_w, py + (name_h - pip) / 2, card['pips'], 'ring', pip, pip_gap))
            kids.append(self.el('panel tags', px, py + name_h, F.text_w(tags, self.small) + SLACK, self.small * LINE_H, style='small', size=self.small, scales=True, align='left', text=tags))
            kids.append(self.el('panel rank words', w - px - rank_w, py + name_h, rank_w, self.small * LINE_H, style='small_gold', size=size, scales=True, align='right', text_key=card['rank'][0], vars=card['rank'][1]))
            head_h = name_h + self.small * LINE_H + 4 * c
            lx = px
        else:
            kids.append(self.el('panel name', px, py, left_w, name_h, style='item_name', size=self.name_size, scales=True, align='left', name_id=card['id']))
            kids.append(self.el('panel rank words', px, py + name_h, rank_w, lh, style='small_gold', size=size, scales=True, align='left', text_key=card['rank'][0], vars=card['rank'][1]))
            kids.append(self.pips('panel', px + rank_w + 8 * c, py + name_h + (lh - pip) / 2, card['pips'], 'ring', pip, pip_gap))
            kids.append(self.el('panel tags', px, py + name_h + lh, left_w, self.small * LINE_H, style='small', size=self.small, scales=True, align='left', text=tags))
            lx = px + left_w + PANEL_COL_GAP * c
        lines_h, count = 0.0, 0
        for j, col in enumerate(cols):
            got, hh, used, _ = self.column(f'panel column {j + 1}', col, lx + j * (col_w + PANEL_COL_GAP * c), py + head_h, col_w, 'left', None, dark=True)
            kids += got
            lines_h = max(lines_h, hh)
            count += used
        left_h = 0 if top_form else name_h + lh + self.small * LINE_H
        h = 2 * py + max(head_h + lines_h, left_h)
        return self.el('the panel of the card in focus', x, y, w, h, part='plate.note', role='read', children=kids), h, count, n

    def opt_D(self):
        cw, ch, gap, top = self.p['cards']
        c = self.c
        hb = max(self.head(card, cw)[1] for card in self.hand)
        h = hb + F.CARD_PAD * c
        x0 = self.row_x(cw, gap)
        pw = 3 * cw + 2 * gap
        panel, ph, count, n = self.panel(self.hand[1], x0, 0, pw)
        top = self.place(h + PANEL_GAP * c + ph, False, 0, x0)
        self.p['cards'] = [cw, h, gap, top]
        panel['box'] = self.box(x0, top + h + PANEL_GAP * c, pw, ph)
        cards = self.cards(focus=1)
        for i, el in enumerate(cards):
            if i != 1:
                el['children'] = el.get('children', []) + [self.el(f'the shade over card {i + 1}', 3 * c, 3 * c, cw - 6 * c, h - 6 * c, fill=FOCUS_VEIL)]
        fp = FOCUS_PIP * c
        mark = self.el('the mark of the card in focus', x0 + cw + gap + (cw - fp) / 2, top + h + PANEL_GAP * c - fp / 2, fp, fp, part='pips', state='diamond filled')
        self.note.update(card=[round(cw, 1), round(h, 1)], lines=[0, count, 0], panel=[round(pw, 1), round(ph, 1)], panel_columns=n)
        return self.whole(cards + [panel, mark], False)

    # -- E: the wide card
    def face_E(self, card, w, room=None):
        """room: the tallest this card may be. Where its lines ask more, the lead's rule of 1:19 AM: the gold lines stand, the plain
        lines are left off from the last, and the card's last line says how many more wait under a held finger."""
        step = 0
        while True:
            kids, h, used = self.face_E_of(card, w, *self.gives(card, step))
            if room is None or h <= room + 0.05 or step >= self.steps(card):
                return kids, h, used, self.gives(card, step)[0]
            step += 1

    # THE ORDER OF GIVING WAY ON A CARD (the lead, Dec 6, 3:38 AM MT; the working rule, Brandon picks the letter):
    # (1) the plain lines from the last up to the third; (2) then the mount's sentence (the gold band stays alone and the
    # sentence is read in the card's pop-up); (3) the first two plain lines and the band never.
    def steps(self, card):
        """How many times this card can give way. A subclass with `fourth` set also gives its first plain lines, after all else
        (not ruled: a builder's pick, drawn beside the rule where the rule does not fit)."""
        plain = len(card['desc']) + len(card['stats'])
        return max(0, plain - KEPT_PLAIN) + self.says_mount(card) + (min(plain, KEPT_PLAIN) if getattr(self, 'fourth', False) else 0)

    def says_mount(self, card):
        return 1 if getattr(self, 'full', False) and card['mutation'] is not None else 0

    def gives(self, card, step):
        """A step of giving way: the plain lines left off, and whether the mount's sentence still stands."""
        first = max(0, len(card['desc']) + len(card['stats']) - KEPT_PLAIN)
        mount = self.says_mount(card)
        self.note.setdefault('sentence_off', {})
        if step > first and mount:
            self.note['sentence_off'][card['word']] = True
            self.note.get('sentence', {}).pop(card['word'], None)
        else:
            self.note['sentence_off'].pop(card['word'], None)
        return (step if step <= first else first + max(0, step - first - mount)), step <= first

    def face_E_of(self, card, w, off, sentence=True):
        c, lh, size = self.c, self.lh, self.line
        icon, top, px = (E_ICON if self.shape.startswith('phone') else E_ICON_ROOMY) * c, E_TOP * c, self.inx
        plain = card['desc'] + card['stats']
        plain = plain[:len(plain) - off] if off else plain
        desc, stats = plain[:len(card['desc'])], plain[len(card['desc']):]
        pip, pip_gap = F.PIP * c, F.PIP_GAP * c
        x1 = px + icon + 6 * c
        rw = w - x1 - self.padx
        n = 2 if F.text_w(card['word'], self.name_size) + SLACK > rw else 1
        nh = self.name_size * 1.05 * n
        ny = max(top - 2 * c, E_UNDER_RIBBON * self.s)      # the name begins under the ribbon, with air (the lead, 1:19 AM)
        kids = [self.el(f'{card["word"]} art', px, top, icon, icon, picture=f'art/cache/{card["id"]}.webp', fit='contain'),
                self.el(f'{card["word"]} name', x1, ny, rw, nh, style='ink_name', size=self.name_size, scales=True, align='left', lines=2, line_height=1.0, name_id=card['id'])]
        y = ny + nh + 3 * c
        row_w = 5 * pip + 4 * pip_gap
        kids.append(self.pips(card['word'], x1, y + (lh - pip) / 2, card['pips'], 'ring', pip, pip_gap))
        rank = said(*card['rank'])
        partner = dict(card['partner'], gold=False, pictures=card['partners'])
        # THE NARROW HEAD: where the widest rank words ("Rank 4 to 5") do not stand beside the pips, the pips alone say the rank
        # (as on A's card) and the partner's line goes under the hair line, the first of the lines
        narrow = row_w + 8 * c + max(F.text_w(said('run.card.rank_change', {'from': a, 'to': a + 1}), size) for a in range(1, 5)) + SLACK > rw
        if not narrow:
            kids.append(self.el(f'{card["word"]} rank words', x1 + row_w + 8 * c, y, F.text_w(rank, size) + SLACK, lh, style='ink_text', size=size, scales=True, align='left',
                                line_height=LINE_H, text_key=card['rank'][0], vars={k: str(v) for k, v in card['rank'][1].items()}))
        y += lh + 2 * c
        used_head, hh = 0, 0
        if not narrow:
            got, hh, used_head, _ = self.column(f'{card["word"]} partner', [partner], x1, y, rw, 'left')
            kids += got
        hb = max(top + icon, y + hh)
        y = hb + E_GAP * c
        kids.append(self.el(f'{card["word"]} rule', px, y, w - 2 * px, 1, fill=RULE))
        y += E_GAP * c
        full = w - 2 * px
        used = used_head
        got, hh, u, _ = self.column(f'{card["word"]} says', ([partner] if narrow else []) + desc, px, y, full, 'left')
        kids += got
        used += u
        y += hh + (ITEM_GAP if desc else 0)
        two = (full - PANEL_COL_GAP * c) / 2 >= WIDEST_STAT * size / 13 + SLACK
        if two and len(stats) > 1:
            half = math.ceil(len(stats) / 2)
            col_w = (full - PANEL_COL_GAP * c) / 2
            a, ha, ua, _ = self.column(f'{card["word"]} changes 1', stats[:half], px, y, col_w, 'left')
            b, hb2, ub, _ = self.column(f'{card["word"]} changes 2', stats[half:], px + col_w + PANEL_COL_GAP * c, y, col_w, 'left')
            kids += a + b
            used += ua + ub
            y += max(ha, hb2)
        else:
            got, hh, u, _ = self.column(f'{card["word"]} changes', stats, px, y, full, 'left')
            kids += got
            used += u
            y += hh
        if card['mutation'] is not None:
            y += ITEM_GAP + 2 * c
            got, hh, u, _ = self.column(f'{card["word"]} mount', [dict(card['mutation'], gold=True, icon=True)], self.padx, y, w - 2 * self.padx, 'left')
            kids += got
            used += u
            y += hh
            if getattr(self, 'full', False) and sentence:      # THE MOUNT'S CHANGE SAID IN FULL (the lead, 2:11 AM): what the stage does, right under the gold band, in the card's plain letters
                y += ITEM_GAP
                got, hh, u, _ = self.column(f'{card["word"]} mount says', [card['sentence']], px, y, full, 'left')
                kids += got
                used += u
                self.note.setdefault('sentence', {})[card['word']] = [u, round(hh + ITEM_GAP, 1), card['sentence']['said']]
                y += hh
        # the card's LAST line (the lead, 1:19 AM). "N more" counts the mount's sentence too where it gave way (the lead, Dec 6, 4:34 AM MT, working)
        count = off + (1 if getattr(self, 'full', False) and not sentence and card['mutation'] is not None else 0)
        if count:
            more = MORE_WORDS.replace('{n}', str(count))
            y += ITEM_GAP if card['mutation'] is not None else 0
            kids.append(self.el(f'{card["word"]} more', px, y, full, lh, style='ink_text', size=size, scales=True, align='left', line_height=LINE_H, text=more))
            used += 1
            y += lh
        return kids, y + E_FOOT * c, used

    # -- the rows of the upright phone: picture left, name and rank, lines right
    def face_row(self, card, w, mode):
        c, lh = self.c, self.lh
        icon, top, px = E_ICON * c, E_TOP * c, self.inx
        pip, pip_gap = F.PIP * c, F.PIP_GAP * c
        kids = [self.el(f'{card["word"]} art', px, top, icon, icon, picture=f'art/cache/{card["id"]}.webp', fit='contain')]
        spots = [px + icon - F.PARTNER * c + 6 * c, px - 2 * c]
        for j, art in enumerate(card['partners']):
            kids += self.partner(f'{card["word"]} partner {j + 1}', spots[j], top + icon - F.PARTNER * c + 2 * c, art, s=c)
        left_bottom = top + icon + 2 * c + (F.EVO[1] - 4) * c
        x1 = px + icon + 10 * c
        mw = ROW_NAME * c
        n = 2 if F.text_w(card['word'], self.name_size) + SLACK > mw else 1
        nh = self.name_size * 1.05 * n
        kids.append(self.el(f'{card["word"]} name', x1, top, mw, nh, style='ink_name', size=self.name_size, scales=True, align='left', lines=2, line_height=1.0, name_id=card['id']))
        kids.append(self.pips(card['word'], x1, top + nh + 6 * c, card['pips'], 'ring', pip, pip_gap))
        mid_bottom = top + nh + 6 * c + pip
        x2 = x1 + mw + 8 * c
        got, hh, used, left = self.column(card['word'], self.items(card, mode), x2, top, w - x2 - px, 'left', SHORT_LINES if mode == 'short' else None)
        kids += got
        return kids, max(left_bottom, mid_bottom, top + hh) + FOOT * c, used, left

    def rows(self, mode):
        """Three rows under the centred heading, each as tall as it holds; the three alike."""
        w = self.W - 2 * self.edge
        faces = [self.face_row(card, w, mode) for card in self.hand]
        # a row of three lines is alike its neighbours; a row of every line is as tall as it holds, as today's rows are
        tall = [max(f[1] for f in faces)] * 3 if mode == 'short' else [f[1] for f in faces]
        between = ROW_GAP + RIBBON_UP * self.s
        hint = mode == 'short'
        top = self.place(sum(tall) + 2 * between, hint, RIBBON_UP * self.s, self.edge)
        body = []
        for i, (card, (kids, _, used, left)) in enumerate(zip(self.hand, faces)):
            body.append(self.card_el(card, self.edge, top + sum(tall[:i]) + i * between, w, tall[i], kids + self.ribbon(card, w, left=self.inx)))
            self.note['lines'].append(used)
            self.note['left_out'].append(left)
        self.note['card'] = [round(w, 1)] + [round(t, 1) for t in tall]
        return self.whole(body, hint)

    def opt_E(self, kept_rows=False):
        """kept_rows (the phone held sideways alone): the HUD's build rows stay, so the room ends early: the rule of the left-off lines, drawn."""
        cw, ch, gap, top = self.p['cards']
        if self.W < self.H:        # a standing window: three rows, each as wide as the HUD, as tall as it holds; equal gaps, the group in the middle
            w = self.W - 2 * self.edge
            between = ROW_GAP + RIBBON_UP * self.s
            offs = [0, 0, 0]
            while True:        # Text size 125 and 150: where the three rows ask more than the room, the tallest row that can gives way once more, by the lead's order
                faces = [self.face_E_of(card, w, *self.gives(card, off)) + (self.gives(card, off)[0],) for card, off in zip(self.hand, offs)]
                tall = [f[1] for f in faces]
                room = self.tools_top(None) - F.BADGE_OUT * self.t - self.p['pill'][1] - 2 * F.STRIP_CLEAR - RIBBON_UP * self.s
                can = [i for i, card in enumerate(self.hand) if offs[i] < self.steps(card)]
                if (self.z == 1 and not getattr(self, 'full', False)) or sum(tall) + 2 * between <= room + 0.05 or not can:
                    break
                offs[max(can, key=lambda i: tall[i])] += 1
            top = self.place(sum(tall) + 2 * between, False, RIBBON_UP * self.s, self.edge)
            body = [self.card_el(card, self.edge, top + sum(tall[:i]) + i * between, w, tall[i], f[0] + self.ribbon(card, w, left=self.inx)) for i, (card, f) in enumerate(zip(self.hand, faces))]
            self.note['card'] = [round(w, 1)] + [round(t, 1) for t in tall]
        else:
            self.rows_fade = (self.shape == 'phoneSideways' or getattr(self, 'fade_rows', False)) and not kept_rows      # fade_rows: a measure's alone (proof_levelup_order.py), not ruled
            w = min((self.W - 2 * self.edge - 2 * gap) / 3, 1.35 * cw)
            x0 = self.row_x(w, gap)
            room = None
            if kept_rows:
                room = self.tools_top(None if self.touch else 'keys') - F.BADGE_OUT * self.t - (self.rows_bottom + GUARD + RIBBON_UP * self.s)
            elif self.z > 1 or getattr(self, 'full', False):
                over = self.p['pill'][1] + F.STRIP_CLEAR if (self.rows_fade or x0 >= self.rows_right + GUARD) else self.rows_bottom + GUARD
                room = self.tools_top(None if self.touch else 'keys') - F.BADGE_OUT * self.t - over - RIBBON_UP * self.s
            faces = [self.face_E(card, w, room) for card in self.hand]
            h = max(f[1] for f in faces)
            top = self.place(h, False, RIBBON_UP * self.s, x0)
            body = [self.card_el(card, x0 + i * (w + gap), top, w, h, f[0] + self.ribbon(card, w)) for i, (card, f) in enumerate(zip(self.hand, faces))]
            self.note['card'] = [round(w, 1), round(h, 1)]
        self.note['lines'] = [f[2] for f in faces]
        self.note['left_out'] = [f[3] for f in faces]
        return self.whole(body, False)

    # -- F, THE OPEN CARD (the planner's sketch, section 2 of the planning chat's file of Dec 6, 1:29 AM)
    def face_F(self, card, w, room=None):
        """The open card. room (Text size 125 and 150): the lead's rule for E, the plain lines left off from the last."""
        off = 0
        while True:
            kids, need, used = self.face_F_of(card, w, off)
            if room is None or need <= room + 0.05 or off >= len(card['stats']):
                return kids, need, used, off
            off += 1

    def face_F_of(self, card, w, off):
        z = self.z
        name_size, stat, mut = F_NAME * z, F_STAT * z, F_MUT * z
        lh = stat * LINE_H
        px, top = F_PAD, E_TOP
        pip, pip_gap = F.PIP, F.PIP_GAP
        stats = card['stats'][:len(card['stats']) - off] if off else card['stats']
        x1 = px + F_ICON + 8
        rw = w - x1 - px
        n = 2 if F.text_w(card['word'], name_size) + SLACK > rw else 1
        nh = name_size * 1.05 * n
        ny = E_UNDER_RIBBON * self.s
        kids = [self.el(f'{card["word"]} art', px, top, F_ICON, F_ICON, picture=f'art/cache/{card["id"]}.webp', fit='contain'),
                self.el(f'{card["word"]} name', x1, ny, rw, nh, style='ink_name', size=name_size, scales=True, align='left', lines=2, line_height=1.0, name_id=card['id'])]
        y = ny + nh + 3
        row_w = 5 * pip + 4 * pip_gap
        kids.append(self.pips(card['word'], x1, y + (lh - pip) / 2, card['pips'], 'ring', pip, pip_gap))
        rank = said(*card['rank'])
        kids.append(self.el(f'{card["word"]} rank words', x1 + row_w + 8, y, F.text_w(rank, stat) + SLACK, lh, style='ink_text', size=stat, scales=True, align='left',
                            line_height=LINE_H, text_key=card['rank'][0], vars={k: str(v) for k, v in card['rank'][1].items()}))
        y += lh + 2
        partner = dict(card['partner'], gold=False, pictures=card['partners'])
        got, hh, used, _ = self.column(f'{card["word"]} partner', [partner], x1, y, rw, 'left', size=stat)
        kids += got
        y = max(top + F_ICON, y + hh) + E_GAP
        kids.append(self.el(f'{card["word"]} rule', px, y, w - 2 * px, 1, fill=RULE))
        y += E_GAP
        # the planner's two columns: the stat lines left, 150 wide; the description, the mount's line and its sentence right
        a, ha, ua, _ = self.column(f'{card["word"]} changes', stats, px, y, F_STAT_COL, 'left', size=stat)
        if off:
            more = MORE_WORDS.replace('{n}', str(off))
            a.append(self.el(f'{card["word"]} more', px, y + ha, w - 2 * px, lh, style='ink_text', size=stat, scales=True, align='left', line_height=LINE_H, text=more))
            ha += lh
            ua += 1
        right = card['desc'] + ([dict(card['mutation'], gold=True, icon=True), card['sentence']] if card['mutation'] is not None else [])
        rx = px + F_STAT_COL + F_COL_GAP
        b, hb, ub, _ = self.column(f'{card["word"]} says', right, rx, y, w - px - rx, 'left', size=mut)
        kids += a + b
        return kids, y + max(ha, hb) + E_FOOT, used + ua + ub

    def slim_line(self, card):
        """A slim card's ONE line (MINE: the planner names none): the gold line where the card has one (the mount's; the evolution it readies), else its first change, else its description."""
        if card['mutation'] is not None:
            return dict(card['mutation'], gold=True, icon=True)
        if card['ready']:
            return dict(card['partner'], gold=True, pictures=[])
        return (card['stats'] + card['desc'])[0]

    def face_F_slim(self, card, w):
        """A slim card of a lying window: picture, name, pips, one line, one under another."""
        icon, top = F_SLIM_ICON, E_UNDER_RIBBON * self.s
        pip, pip_gap = F.PIP, F.PIP_GAP
        kids = [self.el(f'{card["word"]} art', (w - icon) / 2, top, icon, icon, picture=f'art/cache/{card["id"]}.webp', fit='contain')]
        room = w - 2 * self.padx
        n = 2 if F.text_w(card['word'], self.name_size) + SLACK > room else 1
        nh = self.name_size * 1.05 * n
        y = top + icon + 4
        kids.append(self.el(f'{card["word"]} name', self.padx, y, room, nh, style='ink_name', size=self.name_size, scales=True, lines=2, line_height=1.0, name_id=card['id']))
        y += nh + 5
        row_w = 5 * pip + 4 * pip_gap
        kids.append(self.pips(card['word'], (w - row_w) / 2, y, card['pips'], 'ring', pip, pip_gap))
        y += pip + E_GAP
        kids.append(self.el(f'{card["word"]} rule', self.padx, y, room, 1, fill=RULE))
        y += E_GAP
        got, hh, used, _ = self.column(f'{card["word"]} says', [self.slim_line(card)], self.padx, y, room, 'centre')
        return kids + got, y + hh + E_FOOT, used, len(card['desc']) + len(card['stats']) + (2 if card['mutation'] else 0) + 1 - 1

    def face_F_slim_row(self, card, w):
        """A slim row of a standing window: picture left; name, and the pips at the row's right end; the one line under the name."""
        icon, top, px = F_SLIM_ICON, E_UNDER_RIBBON * self.s, self.inx
        pip, pip_gap = F.PIP, F.PIP_GAP
        row_w = 5 * pip + 4 * pip_gap
        x1 = px + icon + 8
        rw = w - x1 - px
        kids = [self.el(f'{card["word"]} art', px, top - 3, icon, icon, picture=f'art/cache/{card["id"]}.webp', fit='contain')]
        n = 2 if F.text_w(card['word'], self.name_size) + SLACK > rw - row_w - 8 else 1
        nh = self.name_size * 1.05 * n
        kids.append(self.el(f'{card["word"]} name', x1, top, rw - row_w - 8, nh, style='ink_name', size=self.name_size, scales=True, align='left', lines=2, line_height=1.0, name_id=card['id']))
        kids.append(self.pips(card['word'], w - px - row_w, top + (self.name_size * 1.05 - pip) / 2, card['pips'], 'ring', pip, pip_gap))
        y = top + nh + 4
        got, hh, used, _ = self.column(f'{card["word"]} says', [self.slim_line(card)], x1, y, rw, 'left')
        return kids + got, max(top - 3 + icon, y + hh) + E_FOOT, used, len(card['desc']) + len(card['stats']) + (2 if card['mutation'] else 0) + 1 - 1

    def opt_F(self, open_at):
        """The planner's boxes as he gives them: nothing is moved to make it fit. What a card's lines ask is measured against its box."""
        self.hint = F_HINT
        left, right = F_ROW[self.shape]
        ruled = self.z > 1          # Text size 125 and 150: the lead's rule for E on the open card
        tools_free = self.tools_top(None) - F.BADGE_OUT * self.t
        body, fits = [], []

        def fit(card, need, h, what):
            by = h - need
            fits.append(f"{card['word']} ({what}): its lines end {by:.1f} pt above its lower edge" if by >= -0.05 else f"{card['word']} ({what}): its lines run {-by:.1f} pt PAST its lower edge")
            if by < -0.05:
                self.note['unfit'].append(f"{card['word']} ({what}) asks {need:.1f} pt in a card of {h:.1f} pt: {-by:.1f} pt past its lower edge")

        def guard(card, tag_x, card_top):      # 038's guard: a card's tag stays 2 pt under the HUD's lit build rows
            into = self.rows_bottom + GUARD - (card_top - RIBBON_UP * self.s)
            if tag_x < self.rows_right + GUARD and into > 0.05:
                self.note['unfit'].append(f"the ribbon of {card['word']} stands {into:.1f} pt inside the 2 pt guard under the HUD's lit build rows")

        if self.W > self.H:
            top, h, x = self.p['cards'][3], F_CARD_H, left
            for i, card in enumerate(self.hand):
                is_open = i == open_at
                w = F_OPEN if is_open else F_SLIM
                kids, need, used, off = self.face_F(card, w, h if ruled else None) if is_open else self.face_F_slim(card, w)
                fit(card, need, h, 'open' if is_open else 'slim')
                tags = self.ribbon(card, w)
                guard(card, x + tags[0]['box'][0] / self.k, top)
                body.append(self.card_el(card, x, top, w, h, kids + tags))
                self.note['lines'].append(used)
                self.note['left_out'].append(off)
                x += w + F_GAP
            if abs((x - F_GAP) - right) > 0.05:
                raise SystemExit(f'F: the row ends at {x - F_GAP}, the planner says {right}')
            self.note['card'] = [F_OPEN, h]
            self.note['slim'] = [F_SLIM, h]
            low = top + h
            a = self.p['hint'][0]
        else:
            w, y = right - left, F_TOP_UP
            a0, b0 = self.p['hint']
            away = self.p['cards'][3] - b0
            self.p['hint'] = [y - away - (b0 - a0), y - away]     # the hint keeps 038's distance over the first row
            a = self.p['hint'][0]
            tall = []
            for i, card in enumerate(self.hand):
                is_open = i == open_at
                h = F_OPEN_ROW if is_open else F_SLIM_ROW
                kids, need, used, off = self.face_F(card, w, h if ruled else None) if is_open else self.face_F_slim_row(card, w)
                fit(card, need, h, 'open' if is_open else 'slim')
                tags = self.ribbon(card, w, left=self.inx)
                guard(card, left + tags[0]['box'][0] / self.k, y)
                body.append(self.card_el(card, left, y, w, h, kids + tags))
                self.note['lines'].append(used)
                self.note['left_out'].append(off)
                tall.append(h)
                y += h + F_GAP
            self.note['card'] = [round(w, 1)] + tall
            low = y - F_GAP
        self.note['fits'] = fits
        self.note['gap_over'] = round(a - self.p['pill'][1], 1)
        self.note['gap_under'] = round(tools_free - low, 1)
        if low > tools_free + 0.05:
            self.note['unfit'].append(f"the cards end {low - tools_free:.1f} pt under the top of the tools' badges")
        return self.whole(body, True)

    def lay(self, option):
        if option == 'A':
            return self.opt_A()
        if option == 'B':
            return self.stacked('short')
        if option == 'C':
            self.rows_fade = self.shape == 'phoneSideways'
            return self.stacked('full')
        if option == 'Ek':
            return self.opt_E(kept_rows=True)
        if option == 'F':
            return self.opt_F(0)
        if option == 'Fo':        # another card open: the third of the same hand, the card of the most lines (the second) of the worst
            return self.opt_F(2 if self.hand[0]['id'] == MINE[0][0] else 1)
        if option == 'Br':
            return self.rows('short')
        if option == 'Cr':
            return self.rows('full')
        if option == 'D':
            return self.opt_D()
        return self.opt_E()


HIDDEN = 'damage number'       # the lead, 3:02 AM MT, Dec 6: every Level Up drawing from now is made without the two numbers of the made-up field
CLEAN = ('ipad', 'wide')       # the windows whose sheets were made after that word (the phones' sheets are of main 054cb0ea, before it)


def without(elements, start):
    """A lay without the elements whose name begins so, at any depth."""
    out = []
    for e in elements:
        if e.get('name', '').startswith(start):
            continue
        out.append(dict(e, children=without(e['children'], start)) if e.get('children') else e)
    return out


def make(shapes):
    record = json.loads((WORK / 'record.json').read_text())
    lays, notes, today = [], {}, {}
    for shape in shapes:
        notes[shape] = {}
        at = 0
        for which, rows in HANDS.items():
            hand = hand_of(rows)
            for option in OPTIONS[shape]:
                one = Opt(shape, hand)
                elements = one.lay(option)
                n, slot = divmod(at, len(MOMENTS))
                while len(lays) <= n:
                    lays.append({})
                lays[n][f'{MOMENTS[slot]}_{one.family}'] = without(elements, HIDDEN) if shape in CLEAN else elements
                notes[shape][f'{option} {which}'] = dict(one.note, file=n + 1, moment=MOMENTS[slot], W=one.W, H=round(one.H, 1))
                if option in ('E', 'F', 'Fo'):      # Text size 125 and 150, MEASURED by this script alone (no still): the lead's rule of the lines left off
                    for z in (1.25, 1.5):
                        big = Opt(shape, hand, z)
                        big.lay(option)
                        notes[shape][f'{option} {which}'][f'at_{round(z * 100)}'] = {'left_out': big.note['left_out'], 'unfit': big.note['unfit'], 'card': big.note['card']}
                at += 1
        if shape in CLEAN:       # today's hand too is drawn without the field's two numbers: the layout's own elements, less those pieces
            family = F.SHAPES[shape]['family']
            today[f'{F.TODAY[0]}_{family}'] = without(F.layout('level_up', F.TODAY[0], family)['elements'], HIDDEN)
    for n, lay in enumerate(lays):
        (WORK / f'opt_lay_{n + 1}.json').write_text(json.dumps(lay) + '\n')
    if today:                # a file of its own: the options use the same moment's name for one of their stills
        (WORK / 'opt_lay_today.json').write_text(json.dumps(today) + '\n')
    old = json.loads((WORK / 'opt_record.json').read_text()) if (WORK / 'opt_record.json').exists() else {'shapes': {}}
    old['main'] = record['main']
    old['shapes'].update(notes)
    (WORK / 'opt_record.json').write_text(json.dumps(old, indent=1) + '\n')
    for shape in shapes:
        for name, note in notes[shape].items():
            print(f"{shape} {name}: file {note['file']} {note['moment']}; card {note['card']}; lines {note['lines']}; left out {note['left_out']}; gaps {note.get('gap_over')} / {note.get('gap_under')}; "
                  f"margins {note['margin_over']} / {note['margin_under']}; {'FITS' if not note['unfit'] else 'NOT FITTING: ' + '; '.join(note['unfit'])}")


# ---------------------------------------------------------------- the sheets
SAYS = {
    'A': ('A  ICONS', 'Picture, EVO partners, name, rank: KIT 50\'s card as drawn. Everything else waits on the sheet under a resting finger.'),
    'B': ('B  HYBRID SHORT', 'A, and under the rank at most three lines: the special line in gold first, then the first changes; a new item its one description. The tags as one ribbon.'),
    'Br': ('B  as three ROWS', 'B\'s words in three rows: picture left, name and rank, the three lines right.'),
    'C': ('C  HYBRID FULL', 'A, and every line today\'s card holds; the card as tall as its lines need, the three alike.'),
    'Cr': ('C  as three ROWS', 'C\'s words in three rows: picture left, name and rank, every line right; a row as tall as it holds, as today\'s rows are.'),
    'D': ('D  ICONS AND ONE PANEL', 'The cards of A, no taller than they hold, and one panel with everything of the card in focus (the middle one).'),
    'Ek': ('E  WHERE THE ROOM ENDS: the rule of the lines left off', 'E with the HUD\'s two build rows KEPT, so that the room ends early: the lead\'s rule of 1:19 AM for a card whose lines do not all fit (Text size 125 and 150 will bring such cards). The gold lines stand; the plain lines are left off from the last; the card\'s last plain line says how many more wait under a resting finger.'),
    'F': ('F  THE OPEN CARD (the planning chat\'s sketch of 1:29 AM, called Option E there)', 'One card of the three is always open and holds every line (the mount\'s line with its sentence too); the other two are slim: picture, name, pips and one line. A tap on a slim card opens it and closes the open one; a tap on the open card takes it. HERE AS THE HAND LANDS: card 1 open. The planner\'s boxes and sizes, unmoved; the hint is his new line.'),
    'Fo': ('F  AFTER ONE TAP: another card open', 'The same hand with card 3 open; the worst hand with its card of the most lines open (the second).'),
    'E': ('E  THE WIDE CARD (the kit builder\'s own)', 'Picture and name side by side; the evolution\'s partner in words (beside the name where the card is wide, the first line under them where it is not); every line under them in the card\'s whole width; the cards as wide as the HUD\'s edges let.'),
}
HAND_SAYS = {'mine': 'THE SAME HAND UNDER ALL: Greatsword 2 to 3 with the mount\'s mutation, Knight\'s Lance 4 to 5 evolve ready, Whetstone new',
             'worst': 'THE WORST HAND: Gambler\'s Bones new (the widest name), Knight\'s Lance 2 to 3 (the most lines: 5 changes, the mount\'s longest stage, evolve ready, three tags), Rime Glaive new (56 letters)'}
# The kit builder's own faults, worst first, as SEEN on these stills (a figure is the script's: STATED).
TRADE = {
    'A': 'A PLAYER GAINS the calmest hand: three pictures and three names read at a glance. LOSES every word of what a pick does, the tags too, until a finger rests on the card.',
    'B': 'A PLAYER GAINS the line that decides most picks (the mount\'s mutation, the evolution made ready, the first changes) with no finger\'s rest, in A\'s look. LOSES the lines after the third: they wait under a resting finger.',
    'Br': 'A PLAYER GAINS B\'s three lines unbroken, in letters as large, and tags that fit. LOSES the row of three pictures: the hand reads as a list, as today\'s.',
    'C': 'A PLAYER GAINS every line today\'s card holds, on all three cards at once. LOSES the calm and the room: the cards are the tallest of all and the words break often.',
    'Cr': 'A PLAYER GAINS every line of all three cards, unbroken. LOSES the row of three pictures and rows of one height.',
    'D': 'A PLAYER GAINS every line of ONE card in a wide panel, the hand as calm as A. LOSES a tap (the first brings into focus, the second takes) and the sight of three picks\' lines at once.',
    'Ek': 'A PLAYER GAINS the sight of what he carries while he chooses, and never a card that runs under the tools. LOSES the last plain lines of the fullest card until a finger rests on it.',
    'F': 'A PLAYER GAINS every line of ONE card with no finger\'s rest, the mount\'s sentence too, in letters larger than E\'s, on Take 2\'s own stage; and one line of each other card. LOSES a tap on two cards of three (two taps to take) and the sight of three picks\' lines at once: he compares by opening.',
    'Fo': 'A PLAYER SEES the hand MOVE when a card opens: the opened card grows where the finger is, the other two shrink and slide.',
    'E': 'A PLAYER GAINS every line of all three cards at once in a card shorter than C\'s, the lines unbroken in the card\'s whole width. LOSES A\'s larger picture and some of A\'s calm.',
}
FAULTS = {
    ('phoneSideways', 'F'): [
        'Two cards of three cost two taps, and nothing but the 11 pt hint says so. A quick double tap on a slim card opens it and takes it unread: it needs the guard the planner gives the pop-up (350 ms).',
        'A slim card\'s room for words is 144.1 pt inside the frame\'s rim: the widest change line of the data (149.2 pt at 13 pt) breaks in two there, and the ribbon of a card with three tags (Mutation and Evolve Ready, 168.8 pt) is wider than the slim card (160 pt): drawn NOT fitting on the worst hand.',
        'SIZES THAT DO NOT HOLD IN THE KIT: the name at 21 pt (the build\'s table gives this window 19); the mount\'s line and sentence at 12.5 pt (the table\'s line is 13 here, 12 on the upright phone; no 12.5); the stat column of 150 pt for a widest line of 149.2 leaves 0.8 pt, under this script\'s 3 pt of slack: the game\'s own breaker may break that line.',
        'The planner names no ONE line for a slim card: drawn with my pick (the gold line where the card has one, else its first change). He names no pad either: 12 pt at the open card\'s sides, 14 pt between its two columns are mine.',
        'The open card of a new relic is half empty at 388 pt (Whetstone: its lines end 51 pt above the lower edge).',
        'Text size 125 and 150: the planner\'s boxes do not hold (see MEASURED): the open card loses every change line by the rule at 125 and still runs past. The boxes must grow there; there is room (32 pt over and under).'],
    ('phoneSideways', 'Fo'): [
        'The cards slide when one opens: with card 3 open, card 2 stands 228 pt left of where it stood. The tapped card itself always grows under the finger (checked for every pair by the planner\'s boxes), the others move away.',
        'The worst open card (Knight\'s Lance 2 to 3) fits with 3.0 pt to spare by the script\'s measure: one more line of words and it does not.'],
    ('phoneUpright', 'F'): [
        'Two rows of three cost two taps, and nothing but the 11 pt hint says so; a quick double tap on a slim row opens it and takes it unread.',
        'On this window E already shows every line of all three rows and fits with 50 pt over and under: F hides lines here that the window has room for. What F has over E here is the larger letter (name 21 against 15.5, lines 13 against 12).',
        'SIZES THAT DO NOT HOLD IN THE KIT: the name at 21 pt (the build\'s table gives this window 15.5); lines at 13 pt and 12.5 pt (the table\'s line is 12 here); the stat column of 150 pt leaves the widest line 0.8 pt.',
        'The slim row (76 pt) is laid by me: picture 48 pt, the name, the pips at the row\'s right end, the one line under the name, in the kit\'s sizes for this window (15.5 and 12): the planner gives the row\'s height alone.',
        'Text size 125 and 150: the open row (171 pt) does not hold: at 125 it loses every change line by the rule and still runs 10.6 pt past (see MEASURED). The row must grow there; there is room (59 pt over and under).'],
    ('phoneUpright', 'Fo'): [
        'The rows jump when one opens: the opened row grows by 95 pt and the other two shrink; the tapped row always grows under the finger, the others move.',
        'The worst open row (Knight\'s Lance 2 to 3, five changes, the mount\'s line and its sentence) fits with 0.0 pt to spare by the script\'s measure: it is the edge.'],
    ('phoneSideways', 'A'): [
        'Nothing of what a pick does stands on the card: the mount\'s mutation, the evolution and every change wait under a resting finger. It is the loss Brandon named at 12:18 AM.',
        'No tag stands on the card as KIT 50 drew it: New, Evolve Ready and Mutation are not said.'],
    ('phoneSideways', 'B'): [
        'Lines are left out (the same hand 3 and 2, the worst hand 1 and 5). Which changes are the GREATEST is no rule of the data: the card shows the first in the card\'s own order.',
        'The HUD\'s two build rows push the cards down: 3.4 pt stay over the tools\' badges where 32.5 pt stand over the hint. It fits; the two gaps are not equal.',
        'Gold letters do not read on the pale card: each gold line needs its dark band, and two bands on one card (mount and evolution) weigh heavy.'],
    ('phoneSideways', 'C'): [
        'IT DOES NOT FIT THIS WINDOW, even with the HUD\'s two build rows faded (ruled 1:19 AM for C and E here): the same hand ends 5.4 pt under the top of the tools\' badges, the worst hand 40.6 pt. Drawn so.',
        'The player does not see what he carries while he chooses (the build rows fade), and gains no fit by it.',
        'A room for words of 180 pt breaks the mount\'s line and some evolutions into two lines.'],
    ('phoneSideways', 'D'): [
        'Two taps take a card where one does today, and the first tap\'s meaning must be told: the panel itself says the hint while no card is in focus (ruled 1:19 AM; not drawn: the middle card is in focus here).',
        'One card speaks at a time: to weigh three picks a player taps three times and remembers.',
        'The worst hand\'s panel (8 lines in two columns) ends 5.7 pt under the top of the tools\' badges: NOT fitting by that much; the same hand fits with 5.2 pt.',
        'The focus is this script\'s mark (a shade over the two other cards, a diamond on the panel\'s edge): the game draws a focus for keys and pad only.'],
    ('phoneSideways', 'E'): [
        'THE PRICE ON THIS WINDOW (ruled 1:19 AM, here alone): the HUD\'s two build rows fade while the hand is open, and return when it closes. The player does not see what he carries while he chooses. With them kept the room ends early: the next row.',
        'The cards are 234 pt wide, the widest the HUD\'s own edges let (today\'s are 196 pt): no room is left to grow.',
        'At this width the rank is said by the pips alone, as in A: the words (Rank 2 to 3) do not stand beside them, and the evolution\'s line goes under the hair line.',
        'The picture is 56 pt where A\'s is 66 pt.'],
    ('phoneSideways', 'Ek'): [
        'The worst hand\'s fullest card leaves 2 plain lines off and spends one line to say so: 7 lines stand where 8 are owed.',
        '4.0 pt stay over the tools\' badges under both hands: it fits, tight.',
        'The words of the last line are the kit builder\'s (after the hint\'s): the text file holds no such key yet.'],
    ('phoneUpright', 'A'): [
        'Nothing of what a pick does stands on the card, and no tag: the loss Brandon named at 12:18 AM.',
        'A card of 113 pt breaks the longer names in two lines.'],
    ('phoneUpright', 'B'): [
        'The ribbons do NOT fit: 142.4 to 168.8 pt of tags on cards of 113 pt, even with the kind word gone from a ribbon of three. Drawn overhanging and lying over one another.',
        'A room for words of 97 pt breaks the mount\'s line into three lines: the three lines hold one sentence and no change. A description of 56 letters alone takes four lines, more than three.',
        'Lines left out: the same hand 4, 3 and 1; the worst hand 2 and 6.'],
    ('phoneUpright', 'Br'): [
        'Lines are left out (the same hand 3 and 3, the worst hand 1 and 6); which changes are the greatest is no rule of the data.',
        'It is today\'s list of rows under the new heading: less of the new look than three cards side by side.'],
    ('phoneUpright', 'C'): [
        'The ribbons do NOT fit, as in B.',
        'Words break after every second word: 13, 11 and 9 lines on the same hand, 18 lines on the worst hand\'s middle card. It fits by its height (447.8 pt, 20.9 pt of gap) and reads badly.',
        'The gold bands are three and four lines tall.'],
    ('phoneUpright', 'Cr'): [
        'The rows are of three heights (143.2, 112.4 and 92.0 pt on the same hand).',
        'The evolution\'s line stands last, under the mount\'s band, far from the EVO mark it explains.'],
    ('phoneUpright', 'D'): [
        'Two taps take a card where one does today; the first tap\'s meaning must be told (ruled: the panel says the hint while no card is in focus).',
        'One card speaks at a time.',
        'A card of 113 pt breaks the longer names in two lines; the focus is this script\'s own mark.'],
    ('phoneUpright', 'E'): [
        'The rows are of three heights (133.2, 110.8 and 112.8 pt on the same hand). MY PICK between equal rows and equal gaps: EQUAL GAPS, as drawn (15.5 pt between two rows, the group in the middle: 50.9 pt clear over it and under it); equal rows would add 43 pt of empty parchment.',
        'It is the fullest face: the rank is said twice (pips and words), the changes stand in two columns.',
        'The picture is 56 pt where A\'s is 70 pt on this window.'],
    ('ipad', 'A'): [
        'Nothing of what a pick does stands on the card, and no tag: the loss Brandon named at 12:18 AM.',
        'The window has room for every line (140 pt clear over the hint and under the cards) and the card uses none of it.'],
    ('ipad', 'B'): [
        'Lines are left out (the same hand 3 and 2, the worst hand 1 and 5) on a window that has room for all of them.',
        'Two gold bands on one card (mount and evolution) weigh heavy.'],
    ('ipad', 'C'): [
        'The cards are the tallest of all (365.6 pt, the worst hand 410.2 pt) and narrow: the mount\'s line and some evolutions break in two.',
        'Under the worst hand the HUD\'s build rows push the cards down: 91.4 pt clear over them, 60.2 pt under.',
        'Three cards alike as tall as the fullest: the shortest card (4 lines) is half empty.'],
    ('ipad', 'D'): [
        'Two taps take a card where one does today (ruled: the panel says the hint while no card is in focus).',
        'One card speaks at a time, on the window that has the most room to let all three speak.',
        'The focus is this script\'s own mark.'],
    ('ipad', 'E'): [
        'Three cards alike as tall as the fullest (249.9 pt, the worst hand 290.4 pt): a card of few lines stands half empty under its hair line.',
        'At the iPad\'s letters (27.3 and 16.9 pt) the head is narrow: the rank is said by the pips alone and the evolution\'s line goes under the hair line; the widest name breaks in two lines.',
        'The picture is 85.8 pt where A\'s is 109 pt.'],
    ('wide', 'A'): [
        'Nothing of what a pick does stands on the card, and no tag; the strip under the cards speaks of ONE card, the one in focus.',
        'The strip runs its words one after another: 7 lines of a card read as two lines of running text.'],
    ('wide', 'B'): [
        'Lines are left out (the same hand 3 and 2, the worst hand 1 and 5).',
        'With the lines on the cards the strip of the card in focus is not drawn: the lines left out have no place on this window but a strip, and both together were not tried.'],
    ('wide', 'C'): [
        'IT DOES NOT FIT THIS WINDOW: the same hand ends 4.5 pt under the top of the tools\' badges, the worst hand 39.7 pt. Drawn so.',
        'A room for words of 184 pt breaks the mount\'s line and some evolutions in two.'],
    ('wide', 'D'): [
        'One card speaks at a time. On this window it costs no tap: keys and the pointer move the focus, as KIT 50\'s strip does; the panel is that strip, larger and in columns.',
        'The shade over the two other cards and the diamond are this script\'s marks beside the game\'s own focus.'],
    ('wide', 'E'): [
        'Three cards alike as tall as the fullest (178.0 pt, the worst hand 204.4 pt): a card of few lines stands half empty.',
        'The cards are 270 pt wide (today\'s 200 pt): the row is 854 pt of the window\'s 873.',
        'The picture is 66 pt where A\'s is 74 pt.'],
}
PICK = {
    'phoneSideways': 'E, with the lead (his working pick of 1:19 AM): every line of today\'s card in the new look. It fits both hands here once the HUD\'s two build rows fade while the hand is open (30.2 and 22.5 pt of clear gap); where the room still ends (Text size 125 and 150) the rule of the lines left off, drawn in the last row. B is the second: the short face, with the build rows kept. Not C (it does not fit), not D (two taps, one card at a time). F, the open card, is my third: A\'s calm with one card whole, at the price of a tap on two cards of three and a hand that moves; over B only if Brandon wants the hand as short as Take 2 drew it.',
    'phoneUpright': 'ROWS, not columns: three columns of 113 pt hold the ribbon of no card and break a line after every second word. Of the rows E: every line, every hand fits with 50 pt of clear gap over and under, every ribbon fits. B as rows if Brandon wants the short face (gaps 85 pt). F hides lines here that E shows in the same room; what it has over E is its larger letter, and E\'s rows could take that (offered, not drawn: name 19 and lines 13 pt in E\'s rows).',
    'ipad': 'E: every line of all three cards, with 135 pt and more of clear gap over and under. C fits here too and is the tallest and the narrowest; B hides lines on the window that has the most room.',
    'wide': 'E: every line of all three cards; it fits both hands with 50 pt and more over and under. D is the second here, where it costs no tap. C does not fit.',
}
CLEAN_NOTE = ('The two numbers of the made-up field (164 and 96) are NOT DRAWN, in today\'s hand as in every option: this script takes the pieces named "damage number ..." out of every lay (the lead, 3:02 AM MT). '
              'F, the open card, is the planning chat\'s sketch for the two phones alone: it gives no iPad and no computer, so this sheet holds today\'s hand and A to E. '
              'The lines left off at Text size 125 and 150 on this sheet were counted by the order of 1:19 AM (from the last line up); the order of 3:38 AM (the first two plain lines never give way) came into this script after the sheet.')
ROW_NOTE = 'Each option is a row here, the same hand left and the worst hand right (the lead\'s order names them one under the other: turned for a lying window).'
NOTES = {
    'phoneSideways': [ROW_NOTE, 'F is the planning chat\'s sketch of 1:29 AM, laid in its own boxes and sizes, nothing moved to make it fit; what is mine in it is said in its faults. The tags\' ribbon stands on it as on B to E. Its second row is the same hand after one tap.', 'RULED 1:19 AM: for E and C the HUD\'s two build rows fade with the experience bar on THIS window alone, and return when the hand closes; with three tags the kind word leaves the ribbon.'],
    'phoneUpright': ['Each option is a column here: the same hand above, the worst hand under it. B and C stand twice: as three columns and as three rows.', 'F is the planning chat\'s sketch of 1:29 AM, laid in its own boxes and sizes, nothing moved to make it fit; what is mine in it is said in its faults. The tags\' ribbon stands on it as on B to E. Its second column is the same hand after one tap.', 'RULED 1:19 AM: with three tags the kind word leaves the ribbon.'],
    'ipad': [ROW_NOTE, 'RULED 1:19 AM: with three tags the kind word leaves the ribbon; E\'s picture is 66 pt of the computer\'s growth here (85.8 pt).'],
    'wide': [ROW_NOTE, 'The computer has no hint (038) and key caps under the tools. A keeps KIT 50\'s strip of the card in focus (the first card); B, C and E stand without a strip; D\'s panel is that strip, larger. RULED 1:19 AM: with three tags the kind word leaves the ribbon; E\'s picture is 66 pt here.'],
}
Z = 0.5       # a still on the sheet: this share of its px (the window at 3 px a pt: 1.5 px a pt here)


def measured(note, option):
    out = []
    w = note['card']
    size = f'{w[0]} x {w[1]} pt' if len(w) == 2 else f'{w[0]} pt wide, {w[1]}, {w[2]} and {w[3]} pt tall'
    out.append(f"card {size}; lines under the rank {', '.join(str(n) for n in note['lines'])}" + (f"; lines of today's card NOT shown {', '.join(str(n) for n in note['left_out'])}" if any(note['left_out']) else '')
               + (f"; the panel {note['panel'][0]} x {note['panel'][1]} pt, {note['panel_columns']} column(s) of lines" if 'panel' in note else ''))
    out.append(f"clear gap over (pill to {'hint' if option in ('A', 'B', 'Br') else 'cards'}) {note['gap_over']} pt, under (cards to the tools' badges) {note['gap_under']} pt")
    out.append('EVERY WORD FITS' if not note['unfit'] else 'NOT FITTING: ' + '; '.join(note['unfit']))
    if 'fits' in note:
        out.append('In the planner\'s boxes: ' + '; '.join(note['fits']))
    for z in (125, 150):
        big = note.get(f'at_{z}')
        if big:
            bad = big['unfit']
            out.append(f"Text size {z} (the script's measure, not drawn; the rule of the lines left off): plain lines left off {', '.join(str(n) for n in big['left_out'])}; "
                       + ('every card then fits' if not bad else f"and STILL NOT FITTING: {'; '.join(bad[:2])}" + (f' (and {len(bad) - 2} more)' if len(bad) > 2 else '')))
    return out


def text_block(d, x, y, width, title, lines, size=20):
    """Lines of (colour, text), wrapped; returns the y under them."""
    if title:
        F.words(d, (x, y), title, int(size * 1.5), F.SHEET_GOLD)
        y += int(size * 1.5 * 1.35)
    for fill, text in lines:
        for line in F.wrap(text, size, width):
            F.words(d, (x, y), line, size, fill)
            y += int(size * 1.3)
        y += int(size * 0.35)
    return y


def option_text(record, window, option):
    lines = [(F.SHEET_DIM, SAYS[option][1]), (F.SHEET_GOLD, TRADE[option])]
    for hand in HANDS:
        note = record['shapes'][window][f'{option} {hand}']
        lines.append((F.SHEET_INK, ('MEASURED, the same hand: ' if hand == 'mine' else 'MEASURED, the worst hand: ') + '. '.join(measured(note, option)) + '.'))
    for i, fault in enumerate(FAULTS.get((window, option), [])):
        lines.append(((240, 150, 120) if i == 0 else F.SHEET_INK, f'FAULT {i + 1}: {fault}'))
    return lines


def sheet(main_short, windows):
    record = json.loads((WORK / 'opt_record.json').read_text())
    if not record['main'].startswith(main_short):
        raise SystemExit(f"the lays were made on main {record['main'][:8]}, not {main_short}")
    F.PROOF.mkdir(exist_ok=True)
    sizes = F.windows()
    proved, written = [], []
    for window in windows:
        w, h = sizes[window]
        notes = record['shapes'][window]
        got = {'today': F.still('today_clean' if window in CLEAN else 'today', F.TODAY[0], window)}
        for name, note in notes.items():
            got[name] = F.still(f"options{note['file']}", note['moment'], window)
        for name, im in got.items():
            if im.size != (w, h):
                raise SystemExit(f'{window} {name}: {im.size}, not the window {w}x{h}')
        # THE PROOF: every two stills that stand side by side or one over the other differ
        names = list(got)
        for i, a in enumerate(names):
            for b in names[i + 1:]:
                count = F.apart(got[a], got[b])
                if count == 0:
                    raise SystemExit(f'{window}: {a} and {b} are EQUAL: no sheet')
                proved.append(f'{window}: {a} and {b} differ in {count} px of {w * h}')
        options = OPTIONS[window]
        zw, zh = round(w * Z), round(h * Z)
        small = {name: im.resize((zw, zh), Image.LANCZOS) for name, im in got.items()}
        any_note = notes[f'{options[0]} mine']
        head = [
            (F.SHEET_INK, f"NOT APPROVED, NOTHING CUT: a look for Brandon's choice. No take, no file of the game and no test moved. Drawn by the game's own painter from trial layouts, at Text size 100, on main {record['main'][:8]}."),
            (F.SHEET_INK, f"Under every option: the heading, the pill and the four round tools of KIT 50 (addenda 037 and 038) where 038 sets them; margins MEASURED: over the heading {any_note['margin_over']} pt, under the tools {any_note['margin_under']} pt"
                          + (' (the heading stays under the HUD on this window: 038 sets the lower margin equal to the HUD bar\'s own upper margin, 60 pt)' if window == 'phoneUpright' else '') + '. The experience bar fades with the HUD\'s centre while Level Up is open (the lead\'s working pick).'),
            (F.SHEET_INK, f"Letters (the apps builder's figures): name {any_note_size(window, 'name')} pt, a line {any_note_size(window, 'line')} pt, tags, EVO and the hint {any_note['smallest']} pt, the smallest allowed. No letter is under it, no word is cut, nothing is set smaller to fit: what does not fit is drawn NOT fitting."),
            (F.SHEET_DIM, 'The words are the game\'s own (src/ui/card-lines.ts and src/data/text.json). A gold line stands on a dark band: gold letters do not read on the card\'s pale face. NOT DRAWN in any option: the element word of today\'s card (Steel, Holy), Held and Found, Text size 125 and 150, the home bar, motion.'),
        ] + [(F.SHEET_DIM, n) for n in NOTES.get(window, [])] + ([(F.SHEET_DIM, CLEAN_NOTE)] if window in CLEAN else [])
        pick = [(F.SHEET_GOLD, 'THE KIT BUILDER\'S PICK: ' + PICK.get(window, ''))]
        pad, gap = 40, 28
        title = f"Dusk Knight: Level Up, the options of the card's face on {F.WINDOW_SAYS[window]} ({any_note['W']:.0f} x {any_note['H']:.0f} pt)"
        if w > h:      # a lying window: an option a row, the two hands side by side
            tw = 820
            W = pad * 2 + tw + gap + 2 * zw + gap
            canvas = Image.new('RGB', (W, 12000), F.SHEET_GROUND)
            d = ImageDraw.Draw(canvas)
            F.words(d, (pad, pad), title, 44, F.SHEET_GOLD)
            y = pad + 70
            y0 = y
            ty = text_block(d, pad, y, tw, "TODAY'S HAND", head, 20)
            canvas.paste(small['today'], (pad + tw + gap, y0 + 34))
            F.words(d, (pad + tw + gap, y0), "today's hand, as the game draws it on this main", 22, F.SHEET_DIM)
            py = text_block(d, pad + tw + gap + zw + gap, y0 + 34, zw, None, pick, 24)
            y = max(ty, y0 + 34 + zh, py) + gap
            F.words(d, (pad + tw + gap, y), HAND_SAYS['mine'][:HAND_SAYS['mine'].index(':')], 24, F.SHEET_GOLD)
            F.words(d, (pad + tw + gap + zw + gap, y), HAND_SAYS['worst'][:HAND_SAYS['worst'].index(':')], 24, F.SHEET_GOLD)
            y += 36
            for i, hand in enumerate(HANDS):
                for j, line in enumerate(F.wrap(HAND_SAYS[hand][HAND_SAYS[hand].index(':') + 2:], 18, zw)):
                    F.words(d, (pad + tw + gap + i * (zw + gap), y + j * 23), line, 18, F.SHEET_DIM)
            y += 56
            for option in options:
                ty = text_block(d, pad, y, tw, SAYS[option][0], option_text(record, window, option), 19)
                for i, hand in enumerate(HANDS):
                    canvas.paste(small[f'{option} {hand}'], (pad + tw + gap + i * (zw + gap), y))
                y = max(ty, y + zh) + gap
            canvas = canvas.crop((0, 0, W, y + pad - gap))
        else:          # a standing window: an option a column, the worst hand under the same hand
            cols = ['today'] + options
            W = pad * 2 + len(cols) * zw + (len(cols) - 1) * gap
            canvas = Image.new('RGB', (W, 12000), F.SHEET_GROUND)
            d = ImageDraw.Draw(canvas)
            F.words(d, (pad, pad), title, 44, F.SHEET_GOLD)
            y = text_block(d, pad, pad + 70, W - 2 * pad, None, head + pick, 22) + 10
            for j, col in enumerate(cols):
                for k, line in enumerate(F.wrap("TODAY'S HAND" if col == 'today' else SAYS[col][0], 26, zw)):
                    F.words(d, (pad + j * (zw + gap), y + k * 32), line, 26, F.SHEET_GOLD)
            y += 74
            for hand in HANDS:
                F.words(d, (pad + zw + gap, y), HAND_SAYS[hand], 20, F.SHEET_DIM)
                y += 34
                for j, col in enumerate(cols):
                    if col == 'today':
                        if hand == 'mine':
                            canvas.paste(small['today'], (pad, y))
                        else:
                            text_block(d, pad, y, zw, None, [(F.SHEET_DIM, "today's hand, as the game draws it on this main: every line on the card, three rows, the tools as four bars")], 19)
                    else:
                        canvas.paste(small[f'{col} {hand}'], (pad + j * (zw + gap), y))
                y += zh + gap
            low = y
            for j, col in enumerate(cols[1:], start=1):
                low = max(low, text_block(d, pad + j * (zw + gap), y, zw, None, option_text(record, window, col), 18))
            canvas = canvas.crop((0, 0, W, low + pad))
        name = f"Dusk Knight - Level Up options of the card on {F.WINDOW_SAYS[window]}, not approved, nothing cut, main {record['main'][:8]} - {canvas.size[0]}x{canvas.size[1]}.webp"
        for old in F.PROOF.glob(f"Dusk Knight - Level Up options of the card on {F.WINDOW_SAYS[window]}, *"):
            old.unlink()
        how = F.save_webp(canvas, F.PROOF / name)
        written.append((name, how, (F.PROOF / name).stat().st_size))
    old = (WORK / 'opt_proved.txt').read_text().splitlines() if (WORK / 'opt_proved.txt').exists() else []
    keep = [line for line in old if line.split(':')[0] not in windows]
    (WORK / 'opt_proved.txt').write_text('\n'.join(keep + proved) + '\n')
    print(f'level up options: {len(proved)} pairs of stills proven different before a sheet was written ({", ".join(windows)})')
    for name, how, weight in written:
        print(f'  {name}  {weight} B, {how}')


def any_note_size(window, which):
    record = json.loads((WORK / 'record.json').read_text())
    return record['plan'][window]['name'][0 if which == 'name' else 1]


def main(argv):
    if len(argv) >= 2 and argv[1] == 'make':
        return make(argv[2:] or list(OPTIONS))
    if len(argv) >= 3 and argv[1] == 'sheet':
        return sheet(argv[2], argv[3:] or list(OPTIONS))
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv)
