"""Victory (Screen 13 of SCREENS-run.md): the run's results over the settled field, and four actions.
Rulings: RULINGS-G2 Part 2: P2-14 (no HUD, the field sharp under black 50%), P2-4 (the gold lines are fact rows),
P2-6 (a row of more than two keeps each kind's height), P2-31 (stat plates and the red pennant are named values),
P2-44 `victory Q8` pick (3) (upright phone: UPGRADES beside RETRY; damage rows 28 pt), P2-55 (the gold block);
blocks victory Q1 to Q12 (part2/results_lessons.md); SHARED N5 (the sideways phone's small head).
RULINGS-6 R38 (things won in one strip under the header's values), R39 (achievement lines after the gold lines,
in the rows that scroll), R40 (Unopened chests 60, total 1,310), R41 (NEXT LEVEL, or CONTINUE on a lord's level).
The arrangement of a results panel is this module's and Defeat uses it too (screens/defeat.py imports it).
Every STAND-IN of this module is marked with that word: one search finds them all.
Count: python3 make.py victory --text-scale all --no-render
"""
import math, os
from dk import art, chrome, shapes, strings, tiles, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, N, F, num, icon_id, icon_w, picture, LayoutError

ID = 'UI62'
TITLE = 'Victory'
SHEETS = ['UI62', 'UI27', 'UI66']       # Round 6 UI62-1 (upright), UI66 moment 4 (wide shapes); Round 5 UI27-1 to -4
FX = 'Layout fixture: values not modelled'      # LR102: the label stands on the tile, not on the screen
PITCH = shapes.LIST_PITCH               # point 10: a list's lines stand at 1.1
PROBE = os.environ.get('DK_PROBE') == '1'   # P2C-100 (f): the widest-names probe is not a moment; it is built only when asked

# Named values (P2-31, P2C-9): read off the paintings, the sheet of each in out/victory/look/DIFF.md. The library
# holds them all since its stamp of 2:29 AM, Dec 1: S.painted(name) or S.<name>; named() reads them there.
INK = {'lit': '#e2b24a'}                            # the lit top row's gold line, by code (third list: no piece is ordered for it)
ROW_PLATE = 'plate.stat'                            # the phones' low row plate: the look of `plate.stat` (third list, `victory` T5 and `defeat` T4)


def named(S, name):
    """A named value of the library on this shape: a painted value, or a size of the shape (S.knight_l)."""
    try: return S.painted(name)
    except ValueError: return getattr(S, name)


# ---- the checked samples (BALANCE.md section 10, lines 701 to 716; SCREENS-run.md lines 778 and 790)
DMG_A = [('longbow', 38077, 65), ('greatsword', 22095, 37), ('fireball', 18059, 31), ('blight_curse', 13277, 31),
         ('frost_horn', 11007, 20), ('censer', 4066, 14)]
DMG_C = [('greatsword', 100025, 98), ('fireball', 91590, 93), ('blight_curse', 84510, 90), ('frost_horn', 66132, 74),
         ('thunder_bell', 50796, 51), ('spiked_flail', 35001, 43)]
A = {'clock': '10:00', 'kills': 3846, 'level': 27, 'total': 1250, 'damage': DMG_A, 'main': 'run.victory.next',
     'gold': [('collected', {}, 825), ('survival_bonus', {'n': 3}, 75), ('clear_bonus', {}, 150), ('first_clear_bonus', {}, 200)],
     # the settled field of sample A (P2-14: no HUD is drawn; the state only names the field)
     'hud': {'fixture': 'A', 'clock': '10:00', 'level': 27, 'gold': 825, 'kills': 3846, 'paused': True, 'damage_numbers': 'off'}}
C = {'clock': '16:59', 'kills': 7989, 'level': 38, 'total': 1935, 'damage': DMG_C, 'main': 'run.victory.continue',
     'gold': [('collected', {}, 1160), ('survival_bonus', {'n': 3}, 75), ('clear_bonus', {}, 300), ('first_clear_bonus', {}, 400)],
     'won': [('run.result.mount_won', {'mount': 'mount_giant_boar'}, None), ('run.result.land_open', {'land': 'LA2'}, None)],
     'hud': {'fixture': 'C', 'clock': '15:00', 'level': 38, 'gold': 1160, 'kills': 7989, 'paused': True, 'damage_numbers': 'off'}}


def moments():
    def mo(mid, entry, note, base=A, **over):
        return dict({'id': mid, 'entry': entry, 'state': dict(base, **over.pop('state', {})), 'note': note}, **over)
    chest = [('collected', {}, 825), ('ground_chests', {}, 60), ('survival_bonus', {'n': 3}, 75), ('clear_bonus', {}, 150),
             ('first_clear_bonus', {}, 200)]
    return [
        mo('victory_first_clear', 'The last boss of a level falls; the field settles',
           'Sample A, a first clear of Land 1 level 1: TIME 10:00, KILLS 3,846, LEVEL 27, four gold lines, total 1,250, '
           'six damage rows, NEXT LEVEL first of four actions', ref='/tmp/ref/v_up.webp'),
        mo('victory_lord_unlocks', 'A lord falls for the first time (Land 1 level 10)',
           'Sample C: Mount won: Giant Boar and Blackwood Weald is open. in the strip under the header (R38); the main '
           'button reads CONTINUE (R41)', base=C, ref='/tmp/ref/v_comp.webp'),
        mo('victory_weapon_revealed', 'A reveal level is won',
           f'{FX} (LR102): no checked sample is a level 5 win; sample A\'s values with Weapon revealed: Pyre Nova and '
           'its price line, 400 gold, in the strip (R38)',
           state={'won': [('run.result.weapon_revealed', {'weapon': 'pyre_nova'}, 400)], 'fx': True}),
        mo('victory_unopened_chests', 'A level is won with a chest left on the field',
           f'{FX} (LR102): sample A with one unopened one-item chest: Unopened chests 60, total 1,310 (R40)',
           state={'gold': chest, 'total': 1310, 'fx': True}),
        mo('victory_achievement_lines', 'A win that moves achievements',
           f'{FX} (LR102): Look won in the strip (R38); the achievement lines after the gold lines, in the rows that '
           'scroll (R39). Where they start under the fold the picture shows the rows scrolled just far enough that '
           'the last of them is in view. PROPOSAL fixture: a clear with no hit taken pays Winged Helm',
           state={'won': [('run.result.look_won', {'look': 'armour_winged_helm'}, None)], 'fx': True, 'reveal': 'details',
                  'detail': [('achievement_unscathed', 1, 1), ('achievement_forge_master', 1, 18)]}),
        mo('victory_focus_next_level', 'Victory opened with a controller',
           'Controller focus proof: the focus outline on NEXT LEVEL', state={'device': 'pad'},
           shapes=['computer', 'ipad', 'sideways_phone'], ref='/tmp/ref/v_comp.webp'),
        mo('victory_upright_scrolled', 'The player drags the rows up',
           'Upright phone: the damage rows dragged to their end; the head, the header values, the gold and the four '
           'actions stay', state={'scrolled': True}, shapes=['upright_phone'], ref='/tmp/ref/v_up.webp'),
    ] + ([mo('victory_probe_widest', 'A probe, not a moment (P2C-100 (f)): DK_PROBE=1',
             f'{FX} (LR102): sample C\'s values with the six widest names one run can hold in the damage rows',
             base=C, state={'widest': True, 'fx': True}, shapes=['computer', 'ipad', 'sideways_phone']),
          mo('victory_probe_midway', 'A probe, not a moment (P2C-193): DK_PROBE=1',
             f'{FX} (LR102): the achievement fixture on the sideways phone, the one list dragged midway: both columns '
             'move, the shorter one has not reached its rest',
             state={'won': [('run.result.look_won', {'look': 'armour_winged_helm'}, None)], 'fx': True, 'reveal': 'midway',
                    'detail': [('achievement_unscathed', 1, 1), ('achievement_forge_master', 1, 18)]},
             shapes=['sideways_phone'])] if PROBE else [])


# ---- the names a build can hold (P2C-100 (d) to (f)): read from the names table, never from a sample
def build_names():
    """{id: the base weapons it stands for} for every name a damage row can hold (GAME-PLAN-catalogue.md, Armoury
    and build IDs): a base weapon and its evolved form are one identity (the form takes its base's slot, exact
    rules D4); a fusion stands for both parents (it closes both and their evolved forms for the run)."""
    if not _BUILD:
        for i in strings.names.ids():
            row = strings.names.get(i).get('row', {})
            if row.get('evolved id') == i:
                _BUILD[i] = frozenset([row['base id']]); _BUILD.setdefault(row['base id'], frozenset([row['base id']]))
            elif row.get('fusion id') == i: _BUILD[i] = frozenset(x.strip() for x in row['parent ids'].split(','))
    return _BUILD


_BUILD = {}


def name_line(i): return w.L(N(i), 'name', tone='plain', lines=2)


def widest_name_w(S):
    """The width of the widest name of the names table at this shape and Text size (base, evolved or fused)."""
    return max(name_line(i).width(S) for i in build_names())


def widest_six(S):
    """The six widest names one run can hold, the widest first: six weapon slots, no two names of one base weapon,
    and no fusion beside a parent or a parent's evolved form. (The widest that the names before it leave is taken
    each time; 18 base weapons, so six are always found.)"""
    names = build_names(); out = []; used = set()
    for i in sorted(names, key=lambda i: (-name_line(i).width(S), i)):
        if len(out) < WEAPON_SLOTS and not (used & names[i]): out.append(i); used |= names[i]
    return out


def widest_run(S, base):
    """A probe, not a moment (P2C-100 (f)): a run with the six widest names one run can hold in its damage rows.
    The numbers are the sample's (LR102: no checked sample holds an evolved or fused weapon)."""
    return dict(base, damage=[(i, d, p) for i, (_, d, p) in zip(widest_six(S), base['damage'])], fx=True)


# ================================================================== the parts of a results panel (Defeat uses them too)
def gap_s(S): return r05(S.pad_s / 2)


DASH = '\u2013'          # R9, sheet item 59 (P2C-143 (c)): the library's short dash, as dk/hud.py, one sign on every screen


def val(v, what):
    """A value of the run; one no sample holds is None and is drawn as a dash."""
    return F(DASH, f'{what}: not modelled') if v is None else w.Words('free', v if isinstance(v, str) else num(v), what=what)


# ------------------------------------------------------------------ the three stat plates (victory Q6, P2-31)
class Stats:
    """TIME, KILLS, LEVEL: one `plate.stat` each: the icon as tall as the plate's inside, an upright rule, the label
    in `small` Bold capitals, the value in `number`. Three in a row; label over value on the upright phone, on one
    line on the wide shapes; column=True: one under the other (Defeat on the computer).
    STAND-IN: this module lays the plate (the kit's `plate.stat`) until the library holds it (asked 1:23 AM; a tool
    change: w.stat_plate is the older form); the plate's height and gap
    are named values (P2-31). Give-way at a larger Text size: one line, then label over value, then the column."""
    def __init__(self, st, column=False):
        self.items = [(w.L(K('run.result.time'), 'small', tone='bold'), w.L(val(st['clock'], 'run time'), 'number'), 'stat.hourglass'),
                      (w.L(K('run.result.kills'), 'small', tone='bold'), w.L(val(st['kills'], 'kills'), 'number'), 'skull.large'),
                      (w.L(K('run.result.level'), 'small', tone='bold'), w.L(val(st['level'], 'run level'), 'number'), 'stat.level')]
        self.column = column

    def gap(self, S): return named(S, 'stat_plate_gap')

    def _words(self, S, form):
        """(width, height) of the words of the widest plate in that form."""
        if form == 'stack': return (max(max(l.width(S), v.width(S)) for l, v, _ in self.items),
                                    max(l.h(S, 9999) + v.h(S, 9999) for l, v, _ in self.items))
        return (max(l.width(S) + S.pad_s + v.width(S) for l, v, _ in self.items), max(max(l.h(S, 9999), v.h(S, 9999)) for l, v, _ in self.items))

    def _plate_h(self, S, form, column):
        base = named(S, 'defeat_stat_h' if (column and S.name == 'computer') else 'stat_plate_h')
        return r05(max(base, self._words(S, form)[1] + S.pad_s) + 0.249)

    def _cell_need(self, S, form, column):
        """The least width of one plate: its ends, the icon no lower than the value's line, the rule, the words."""
        h = self._plate_h(S, form, column)
        return 2 * w.plate_pad(S, 'plate.stat', h, S.pad_s) + S.line_h('number') + S.pad_s + self._words(S, form)[0]

    def form(self, S, width):
        """(form, column): the first arrangement that holds at this width."""
        if self.column: tries = [('line', True), ('stack', True)]
        elif S.is_upright: tries = [('stack', False), ('line', True), ('stack', True)]
        else: tries = [('line', False), ('stack', False), ('line', True), ('stack', True)]
        for form, col in tries:
            cw = width if col else (width - 2 * self.gap(S)) / 3
            if self._cell_need(S, form, col) <= cw + 0.01: return form, col
        return tries[-1]

    def h(self, S, width):
        form, col = self.form(S, width); ph = self._plate_h(S, form, col)
        return 3 * ph + 2 * self.gap(S) if col else ph

    def need_w(self, S):
        """The least width of the row of three in its first form."""
        form = 'stack' if S.is_upright else 'line'
        return self._cell_need(S, form, self.column) * (1 if self.column else 3) + (0 if self.column else 2 * self.gap(S))

    def make(self, S, box):
        form, col = self.form(S, box.w); ph = self._plate_h(S, form, col); g = self.gap(S)
        cells = box.down([ph] * 3, g) if col else box.top(ph).across([(box.w - 2 * g) / 3] * 3, g)
        return [self._plate(S, c, it, form) for c, it in zip(cells, self.items)]

    def _plate(self, S, box, item, form):
        lab, v, ic = item; nm = lab.w.text
        ends = w.plate_pad(S, 'plate.stat', box.h, S.pad_s); inner = box.inset(ends, 0)
        top, foot = w.plate_lines('plate.stat', box.h)
        tw, th = self._words(S, form)
        ih = r05(max(S.line_h('number'), min(foot - top - S.pad_s, inner.w - S.pad_s - tw)))      # as tall as the inside, where the words leave it
        ib = Box(inner.x, r05(box.cy - ih / 2), ih, ih)
        kids = [w.el(ib, f'stat {nm} icon', icon=icon_id(ic), icon_h=ih),      # the kit's gold icons since the switch (P2C-130 (e)): icon.stat.hourglass, icon.skull.large, icon.stat.level
                w.rule(S, Box(ib.x1 + gap_s(S) - 0.5, box.y + box.h * 0.22, 1, box.h * 0.56), across=False, name=f'stat {nm} rule')]
        room = Box(ib.x1 + S.pad_s, box.y, inner.x1 - ib.x1 - S.pad_s, box.h)
        if form == 'stack':
            lh, vh = lab.h(S, room.w), v.h(S, room.w); blk = room.centre(h=lh + vh)
            kids += [lab.make(S, blk.top(lh), align='center', name=f'stat {nm} label'),
                     v.make(S, blk.bottom(vh), align='center', name=f'stat {nm} value')]
        else:
            lw, vw = lab.width(S), v.width(S); pair = room.centre(w=min(room.w, lw + S.pad_s + vw))
            kids += [lab.make(S, pair.left(lw).centre(h=lab.h(S, lw)), name=f'stat {nm} label'),
                     v.make(S, pair.right(vw).centre(h=v.h(S, vw)), align='right', name=f'stat {nm} value')]
        return w.el(box, f'stat plate {nm}', role='read', part='plate.stat', children=kids)


# ------------------------------------------------------------------ the gold lines (victory Q5, P2-4)
class Gold:
    """The gold lines, the total and its note. The lines are the library's result rows (w.R, w.result_rows; P2-4:
    the coin and the label in `body` Bold, the amount in `value` Bold, at the list pitch). The total is the gold
    block (P2C-10, P2-55: a coin stack, a divider and the figure, nothing else, 48, 45, 69, 88 high) at the place
    `victory Q5` gives the total: under the rule at the lines' foot, with `Already in your purse` in `small` under
    it. One gold block on a results screen. The achievement lines (R39) are detail rows.
    `Gold lost`: the label dim and the coin stack grey (P2C-47 (d): the tool's `icon_filter` `dim`, set by the
    library's w.R(tone='dim')); the amount stays plain, since the styles hold a number in two inks."""
    def __init__(self, st):
        def amt(v, what): return F(DASH, f'{what}: not modelled') if v is None else v
        self.lines = [w.R(K(f'run.result.{key}', **kw), amt(v, key), tone='dim' if key == 'gold_lost' else None) for key, kw, v in st['gold']]
        self.total = amt(st['total'], 'total gold')
        self.note = w.L(K('run.result.banked'), 'small', tone='dim', lines=2)       # centred under the block, as painted
        self.detail = [w.R(K('run.result.achievement_moved', achievement=N(a), done=num(d), count=num(c)), kind='detail')
                       for a, d, c in st.get('detail', [])]

    def need_w(self, S):
        """The width at which no gold line wraps (the labels as drawn) and the gold block holds."""
        ps = [r.parts() for r in self.lines]
        lines = max(lab.width(S) for lab, _ in ps) + S.pad + max(a.width(S) for _, a in ps)
        return max(lines, self.min_w(S))

    def min_w(self, S):
        """The least width: the gold block's (one width whatever was paid)."""
        return w.gold_block_w(S, self.total, bound='run.hud.gold')

    def lines_h(self, S, width): return w.result_rows_h(S, width, self.lines)

    def foot_h(self, S, width):
        return S.pad_s + w.gold_block_h(S) + self.note.h(S, width)

    def detail_h(self, S, width): return (S.pad_s + w.result_rows_h(S, width, self.detail)) if self.detail else 0

    def h(self, S, width): return self.lines_h(S, width) + self.foot_h(S, width) + self.detail_h(S, width)

    def make(self, S, box):
        """The lines, then the rule, the gold block and its note."""
        lh = self.lines_h(S, box.w)
        return [self.make_lines(S, Box(box.x, box.y, box.w, lh)), self.make_foot(S, Box(box.x, box.y + lh, box.w, self.foot_h(S, box.w)))]

    def make_lines(self, S, box): return w.result_rows(S, Box(box.x, box.y, box.w, self.lines_h(S, box.w)), self.lines, name='gold lines')

    def make_foot(self, S, box, lift=0):
        """lift: the points the gap over the rule gave to the lines' window (P2C-186 (b))."""
        bh = w.gold_block_h(S); nh = self.note.h(S, box.w)
        return w.group(Box(box.x, box.y + lift, box.w, S.pad_s - lift + bh + nh), [
            w.rule(S, Box(box.x, box.y + lift, box.w, S.pad_s - lift), name='rule above the gold block'),
            w.gold_block(S, Box(box.x, box.y + S.pad_s, box.w, bh), self.total, bound='run.hud.gold', name='total gold'),
            self.note.make(S, Box(box.x, box.y + S.pad_s + bh, box.w, nh), align='center', name='total gold note')], 'total gold: the gold block and its note', role='read')

    def make_detail(self, S, box):
        return w.result_rows(S, Box(box.x, box.y + S.pad_s, box.w, self.detail_h(S, box.w) - S.pad_s), self.detail, name='achievement lines')


# ------------------------------------------------------------------ damage by weapon (victory Q7, Q8, Q12)
class Damage:
    """Damage by weapon, the most first: the weapon's art, an upright rule, its name in `name`, its damage in
    `value` at the right and `{dps} DPS` in `fine` in a column of its own at the far right (Q7). The top row is
    lit on every shape and its damage is gold. On the phones each row is a low plate, as painted (28 pt, P2-44);
    on the iPad and the computer the rows stand between hairlines in a box (Q12).
    STAND-IN: the rows are laid here until the library holds them (asked 1:23 AM; a tool change: w.damage_rows is
    the older form). The low row plate is the kit's `plate.stat` at the row's size (third list, T5); the lit row's
    gold line is by code, over the plate (no piece is ordered for it)."""
    def __init__(self, st, dps=True, plates=True):
        self.rows = []; self.plates = plates
        for wid, dmg, per in st['damage']:
            if wid is None:                                   # a row no sample holds: an empty place and dashes
                self.rows.append((None, w.L(F(DASH, 'weapon: not modelled'), 'name', tone='plain', lines=2), w.L(F(DASH, 'damage: not modelled'), 'value'), None)); continue
            try: pic = art.path(wid)
            except KeyError: pic = None
            self.rows.append((pic, w.L(N(wid), 'name', tone='plain', lines=2), w.L(F(num(dmg), f'damage dealt by {wid}'), 'value'),
                              w.L(K('run.result.damage_dps', dps=num(per)), 'fine', tone='dim') if dps and per is not None else None))

    def row_min(self, S):
        """The least row: the painted pitch, or the name's line with a small pad (plates) or half of it (hairlines)."""
        return r05(max(named(S, 'damage_row_h'), S.line_h('name') + (S.pad_s if self.plates else gap_s(S))))

    def side(self, S): return S.pad_s

    def plan(self, S, width):
        plates = self.plates
        """(rows of (y, h), the total height, name width, damage width, DPS width, numbers under the name)."""
        rm = self.row_min(S); art_w = rm - gap_s(S)
        dw = max(d.width(S) for _, _, d, _ in self.rows); pw = max([p.width(S) for _, _, _, p in self.rows if p] + [0])
        left = self.side(S) + art_w + S.pad_s                 # the art, the rule, then the name
        nw = width - left - self.side(S) - dw - S.pad_s - (pw + S.pad_s if pw else 0)
        under = any(nw < 1 or not nm.word_fits(S, nw) for _, nm, _, _ in self.rows)
        if under:
            nw = width - left - self.side(S)
            for _, nm, d, p in self.rows:
                if not nm.word_fits(S, nw): raise LayoutError(f'damage rows: {width:g} pt is too narrow for "{nm.w.text}"')
        gap = gap_s(S) / 2 if plates else 0; y = 0; out = []
        for _, nm, d, p in self.rows:
            h = max(rm, nm.h(S, nw) + (S.pad_s if plates else gap_s(S)) + (max(d.h(S, dw), p.h(S, pw) if p else 0) if under else 0))
            out.append((y, h)); y += h + gap
        return out, y - gap, nw, dw, pw, under

    def h(self, S, width): return r05(self.plan(S, width)[1] + 0.249)

    def spread(self, S, width, room_h):
        """P2C-80 (d), the iPad and the computer: the rows share their box's height. ((y, h) of each row, the air
        between two rows.) Six rows (the game's weapon slots) stand from the box's top to its foot: each row's
        plate grows by no more than a quarter (ROW_GROW) and the rest of the spare is the air between rows. With
        fewer than six weapons the rows keep that plate and pitch from the top. Where the rows do not leave spare
        they stand as plan() lays them."""
        rows = self.plan(S, width)[0]; rm = self.row_min(S); n = len(rows); six = max(WEAPON_SLOTS, n)
        nat = sum(h for _, h in rows) + (six - n) * rm; spare = room_h - nat
        if self.plates or spare < 0.5: return rows, 0
        grow = math.floor(2 * min(rm * ROW_GROW, spare / six)) / 2
        air = (room_h - nat - six * grow) / (six - 1)
        out = []; y = 0
        for _, h in rows: out.append((r05(y), h + grow)); y += h + grow + air
        return out, air

    def rows_h(self, S, width, n):
        """The height of the first n rows."""
        rows = self.plan(S, width)[0][:n]
        return rows[-1][0] + rows[-1][1] if rows else 0

    def wraps(self, S, width):
        """How many lines the weapon names take over one each at this width (0: no name wraps)."""
        rows, total, nw, dw, pw, under = self.plan(S, width)
        return sum(nm.n(S, nw) - 1 for _, nm, _, _ in self.rows) + (len(self.rows) if under else 0)

    def need_w(self, S, name_w=None):
        """The width at which no weapon name wraps. name_w: a name that wide in the rows' place (the widest name of
        the names table: P2C-100 (e))."""
        rm = self.row_min(S); dw = max(d.width(S) for _, _, d, _ in self.rows); pw = max([p.width(S) for _, _, _, p in self.rows if p] + [0])
        nw = max(nm.width(S) for _, nm, _, _ in self.rows) if name_w is None else name_w
        return 2 * self.side(S) + rm - gap_s(S) + S.pad_s + nw + S.pad_s + dw + (pw + S.pad_s if pw else 0)

    def make(self, S, box, top=0, fill=False):
        """fill: the rows share the box's height (spread())."""
        plates = self.plates; rows, total, nw, dw, pw, under = self.plan(S, box.w); rm = self.row_min(S); art_w = rm - gap_s(S); kids = []
        air = 0
        if fill: rows, air = self.spread(S, box.w, box.h); total = rows[-1][0] + rows[-1][1]
        for i, ((pic, nm, d, p), (y, h)) in enumerate(zip(self.rows, rows)):
            rb = Box(box.x, box.y + y, box.w, h); n = nm.w.text; ks = []; lit = i == top
            if plates:
                ks.append(w.part(rb, ROW_PLATE, name=f'damage row plate {n}'))
                if lit: ks.append(w.rect(rb, None, stroke=INK['lit'], stroke_w=S.pt(1.5), radius=tiles.corner(S),
                                         name=f'damage row {n}, lit line (by code over plate.stat: no piece is ordered, third list)'))
            else:
                if lit: ks.append(w.rect(rb.inset(0, 1), None, stroke=INK['lit'], stroke_w=S.pt(1.5), radius=tiles.corner(S),
                                         name=f'damage row {n}, lit line (by code: no piece is ordered, third list)'))
                elif i > 1 or (i == 1 and top != 0): ks.append(w.rule(S, Box(rb.x + self.side(S), r05(rb.y - air / 2) - 0.5, rb.w - 2 * self.side(S), 1), name=f'hairline over {n}'))
            ab = Box(rb.x + self.side(S), rb.y, art_w, h).centre(h=min(h, rm) - gap_s(S))
            if pic: ks.append(picture(ab.centre(w=ab.h), pic, name=f'damage art {n}', fit='contain'))
            ks.append(w.rule(S, Box(ab.x1 + gap_s(S) - 0.5, rb.y + h * 0.2, 1, h * 0.6), across=False, name=f'damage rule {n}'))
            x = rb.x + self.side(S) + art_w + S.pad_s; right = rb.x1 - self.side(S)
            if lit: d.tone = 'gold'
            if under:
                nh = nm.h(S, nw); lh = max(d.h(S, dw), p.h(S, pw) if p else 0); blk = Box(x, rb.y, nw, h).centre(h=nh + lh)
                ks.append(nm.make(S, blk.top(nh), name=f'damage name {n}'))
                ln = blk.bottom(lh)
                ks.append(d.make(S, Box(ln.x, ln.y, dw, lh), name=f'damage {n}'))
                if p: ks.append(p.make(S, Box(ln.x1 - pw, ln.y, pw, lh), align='right', name=f'damage per second {n}'))
            else:
                # each line's box is the row's whole height, its words centred in it: inked() says where the letters stand
                ks.append(inked(nm.make(S, Box(x, rb.y, nw, h), name=f'damage name {n}'), nm.h(S, nw)))
                dx = right - (pw + S.pad_s if pw else 0) - dw
                ks.append(inked(d.make(S, Box(dx, rb.y, dw, h), align='right', name=f'damage {n}'), d.h(S, dw)))
                if p: ks.append(inked(p.make(S, Box(right - pw, rb.y, pw, h), align='right', name=f'damage per second {n}'), p.h(S, pw)))
            kids.append(w.group(rb, ks, f'damage row {n}'))
        return w.group(Box(box.x, box.y, box.w, max(total, 1)), kids, 'damage rows (STAND-IN: laid by the module until the library holds the damage rows of P2-55; a tool change, no kit piece)', role='read')


def inked(e, th):
    """A line of words laid in a box higher than its lines (a damage row's name: the box is the row's height, the
    words centred in it): note where the letters stand in the box, (top, height), for letters(). The layout file
    does not hold it; what is over and under the letters is the plate's padding (P2C-186 (b))."""
    bh = e['box'][3]
    if th < bh - 0.01: e.ink = ((bh - th) / 2, th)
    return e


def won_items(st):
    """The things won, for w.won_strip: (line, price line or None)."""
    out = []
    for key, names, price in st.get('won', []):
        line = K(key, **{k: N(v) for k, v in names.items()})
        out.append((line, K('run.result.weapon_price', price=num(price))) if price is not None else line)
    return out


# ------------------------------------------------------------------ the actions
class Actions:
    """The buttons at a results panel's foot.
    Victory: upright phone: the main one, then UPGRADES beside RETRY in one row, then MAIN MENU (P2-44, pick (3));
    wide shapes: `main` beside three `second` plates, each at its own height, centred on one line (P2-6, Q3).
    Defeat: RETRY, UPGRADES, MAIN MENU, one under the other on the upright phone and in one row on the wide shapes,
    each at its own height. With the first-buy hint: the hint stands under the UPGRADES plate, outside, in `small`,
    centred on the plate; the two take `second2`'s room or what the line needs (S10); on the wide shapes RETRY spans
    that height, the three tops are level, and the UPGRADES plate is as wide as the hint on one line where the
    other two keep their words."""
    def __init__(self, S, kind, main, hint=None):
        self.kind = kind; self.hint = hint
        up, retry, menu = K('run.result.upgrades'), K('run.result.retry'), K('run.result.main_menu')
        if kind == 'victory': self.acts = [(main, 'main'), (up, 'second'), (retry, 'second'), (menu, 'second')]
        else: self.acts = [(retry, 'main'), (up, 'second'), (menu, 'second')]

    def hint_line(self): return w.L(self.hint, 'small', lines=3)

    def pair_h(self, S, plate_w):
        """Defeat: the room of UPGRADES and the hint under it; with no hint, the plate's."""
        if self.hint is None: return S.second_h
        return r05(max(S.second2_h, S.second_h + gap_s(S) / 2 + self.hint_line().h(S, plate_w)) + 0.249)

    def own(self, S, width):
        """(the widths of a wide row, the step with each as wide as its word asks): the library's count (its fifth
        stamp, 4:49 AM MT, Dec 1: point 16's rule with each plate of a row of more than two at its own kind's
        height, P2-6). Equal widths where that costs one step or less; otherwise each as wide as its word asks and
        the spare shared out evenly."""
        st = w.buttons_step(S, [(width, self.acts)])
        if st == 'stack': raise LayoutError(f'results: the row of buttons does not hold in {width:g} pt at the last step')
        return w.buttons_widths(S, width, self.acts), st.i

    def drawn(self, S, width):
        """The step of the ladder the words of a wide row are drawn at in that width: each plate holds its word at
        its own first step, and the group stands at the lowest of them (the screen: one size in a group)."""
        ws, span = self._row(S, width); last = len(shapes.BTN_LADDER) - 1; out = 0
        for n, ((words, kind), ww) in enumerate(zip(self.acts, ws)):
            h = max(S.main_h, self.pair_h(S, ws[1])) if (span and n == 0) else None
            i = w.button_step(S, ww - 1, words, kind, h=h)       # 1 pt short: the row's cells are rounded to the half point
            out = max(out, last if i is None else i)
        return out

    def h(self, S, width):
        if self.kind == 'victory':
            return S.main_h + 2 * (S.gap + S.second_h) if S.is_upright else S.main_h
        if S.is_upright: return S.main_h + S.gap + self.pair_h(S, width) + S.gap + S.second_h
        return max(S.main_h, self.pair_h(S, self.widths(S, width)[1]))

    def widths(self, S, width): return self._row(S, width)[0]

    def _hint_step(self, S, width):
        """The step of the ladder the row with the hint stands at. At 100%: the row's own step where the hint then
        holds on one line under UPGRADES, else one step under it where it holds there (point 16's cost for equal
        widths, taken for the hint's one line: with the kit's plates the row's own step rose on the sideways
        phone, the hint wrapped and the two boxes fell into one list), else the row's own. At 125% and 150%: the
        step of 100% in the same width, or the row's own where that is lower (P2C-88 (f), P2C-109 (a))."""
        i0 = self.own(S, width)[1]
        if S.text_scale > 1: return max(i0, self._hint_step(shapes.at100(S), width))
        hw = self.hint_line().width(S); total = sum(self.own(S, width)[0])
        for i in (i0, min(i0 + 1, len(shapes.BTN_LADDER) - 1)):
            up, menu = (w.button_w(S, a[0], a[1], i=i) for a in self.acts[1:])
            for span in ((True, False) if S.name == 'computer' else (False,)):
                h = max(S.main_h, self.pair_h(S, max(hw, up))) if span else None
                if w.button_w(S, self.acts[0][0], 'main', i=i, h=h) + max(hw, up) + menu <= total + 0.01: return i
        return i0

    def _row(self, S, width):
        """(the widths of a wide row, True where RETRY spans the pair's height)."""
        ws = list(self.own(S, width)[0])
        if self.kind != 'defeat' or self.hint is None: return ws, False
        # with the hint, in this order: the hint on one line under an UPGRADES plate as wide as it, RETRY as high
        # as the pair (a higher plate holds less between its rivets, so RETRY takes what its word then asks); the
        # same with RETRY at its own height, the three tops level; then the hint wrapped, RETRY as high as the
        # pair; then that with RETRY at its own height
        # this row is never equal (UPGRADES is as wide as the hint asks), so its words stand at the by-word step
        total = sum(ws); hw = self.hint_line().width(S)
        # P2C-100 (g): RETRY spans the pair on the computer alone; on the iPad and the sideways phone it stands
        # at its own height, whatever the plates' art asks (the kit switch made room for the span on the iPad)
        spans = (True, False) if S.name == 'computer' else (False,)
        i = self._hint_step(S, width)
        up, menu = (w.button_w(S, a[0], a[1], i=i) for a in self.acts[1:])
        retry = lambda mid, span: w.button_w(S, self.acts[0][0], 'main', i=i, h=max(S.main_h, self.pair_h(S, mid)) if span else None)
        one = max(hw, up)
        for span in spans:                                      # the hint on one line
            spare = total - retry(one, span) - one - menu
            if spare >= -0.01: return [retry(one, span) + spare / 2, one, menu + spare / 2], span
        for span in spans:                                      # the hint wraps: UPGRADES takes all the others leave
            mid = total - retry(total - retry(hw, False) - menu, span) - menu
            mid = min(mid, total - retry(mid, span) - menu)
            if mid >= up - 0.01 and retry(mid, span) + mid + menu <= total + 0.01: return [total - mid - menu, mid, menu], span
        return ws, False

    def make(self, S, box, focus=False):
        out = []; A = self.acts
        if self.kind == 'victory' and S.is_upright:
            a, b, c = box.down([S.main_h, S.second_h, S.second_h], S.gap)
            out.append(w.button(S, a, A[0][0], 'main', focus=focus))
            l, r = b.across(w.buttons_widths(S, b.w, A[1:3]), S.gap)
            out += [w.button(S, l, A[1][0], 'second'), w.button(S, r, A[2][0], 'second'), w.button(S, c, A[3][0], 'second')]
        elif S.is_upright:
            ph = self.pair_h(S, box.w)
            a, b, c = box.down([S.main_h, ph, S.second_h], S.gap)
            out += [w.button(S, a, A[0][0], 'main', focus=focus), w.button(S, b.top(S.second_h), A[1][0], 'second'),
                    w.button(S, c, A[2][0], 'second')]
            out += self._hint(S, b)
        elif self.kind == 'victory' or self.hint is None:
            for (words, kind), c in zip(A, box.across(self.widths(S, box.w), S.gap)):
                h = S.main_h if kind == 'main' else S.second_h
                out.append(w.button(S, c.centre(h=h), words, kind, focus=focus and kind == 'main'))
        else:
            ws, span = self._row(S, box.w); ph = self.h(S, box.w)
            a, b, c = box.top(ph).across(ws, S.gap)
            out += [w.button(S, a if span else a.top(S.main_h), A[0][0], 'main', focus=focus), w.button(S, b.top(S.second_h), A[1][0], 'second'),
                    w.button(S, c.top(S.second_h), A[2][0], 'second')]
            out += self._hint(S, b)
        return out

    def _hint(self, S, pair):
        if self.hint is None: return []
        hl = self.hint_line(); hh = hl.h(S, pair.w); y = pair.y + S.second_h + gap_s(S) / 2
        return [hl.make(S, Box(pair.x, y, pair.w, hh), align='center', valign='top', name='first-buy hint under UPGRADES')]


# ------------------------------------------------------------------ the panel's arrangement
class Spec:
    """What one results panel holds. block: a thing with .h(S, width) and .make(S, box), laid under the head
    (Defeat's ring block). ribbon: the red pennant in the rule's place (Victory). stats_left: the stat plates stand
    as a column over the gold box (Defeat on the computer), while the give-way level leaves them there."""
    def __init__(self, S, st, kind, title, main=None, hint=None, block=None):
        self.st = st; self.kind = kind; self.title = title; self.block = block
        self.ribbon = kind == 'victory'
        self.stats_left = kind == 'defeat' and S.name == 'computer'
        self.plates = S.is_phone                                # Q12: plates on the phones, hairlines in a box on the other two
        self.stats_col = Stats(st, column=True); self.stats_row = Stats(st)
        self.gold = Gold(st); self.dmg = Damage(st, plates=self.plates)
        self.won = won_items(st); self.acts = Actions(S, kind, main, hint)
        self.small = S.is_phone and not S.is_upright            # N5: the sideways phone's small head

    def col(self, level): return self.stats_left and level < 3

    def stats(self, level): return self.stats_col if self.col(level) else self.stats_row

    def head(self, S, iw, rule):
        return w.head_h(S, iw, self.title, small=self.small, rule=rule, among=(K('run.victory.title'), K('run.defeat.title')))

    def has_rule(self, S, level):
        """Defeat's head keeps its rule; Victory's head has the pennant in the rule's place, so no rule. On the
        sideways phone the rule stands where the height holds it (N5): it is the first thing given up."""
        return self.kind == 'defeat' and not (self.small and level >= 1)

    def ribbon_h(self, S, level):
        return named(S, 'victory_ribbon_h') if self.ribbon and level < 1 else 0


LEVELS = (0, 1, 2, 3)   # the give-way of a wide panel that misses: 0 as ruled; 1 the pennant or the rule goes (N5: "where
                        # the height holds it"); 2 the gaps between the panel's parts halve; 3 a column of stat plates
                        # (Defeat on the computer) stands as a row of three over the two boxes, as on the other shapes


def gap_of(S, level): return gap_s(S) if level >= 2 else S.pad_s


def view_floor(S):
    """The least window a list of results is read in: the GOLD strip and two gold lines."""
    return w.strip_h(S, gold=True) + gap_s(S) + 2 * S.line_h('body', 1, PITCH)


def strip_w(S, box_w):
    """The GOLD strip astride a box's rail: its named share of the box, never narrower than its word asks."""
    need = w.L(K('run.result.gold'), 'head').width(S) + 2 * w.plate_pad(S, 'section.strip', w.strip_h(S, gold=True), S.pad, ('iron', 'gold'))
    return r05(min(box_w, max(need, box_w * named(S, 'gold_strip_share'))))


def box_overs(S):
    """How far the two heads stand over their boxes' top rails: (the GOLD strip, the pill)."""
    return w.strip_h(S, gold=True) / 2, w.section_pill_h(S) / 2


def gold_box_need(S, spec, width):
    """The height of the gold box with all its lines, from its top rail."""
    return box_overs(S)[0] + gap_s(S) + spec.gold.h(S, width - 2 * S.pad) + gap_s(S)


def dmg_box_need(S, spec, width, rows=None):
    iw = width - 2 * (0 if spec.plates else S.pad_s)
    hh = spec.dmg.h(S, iw) if rows is None else spec.dmg.rows_h(S, iw, rows)
    return box_overs(S)[1] + gap_s(S) + hh + gap_s(S)


def least_w(ok, lo, hi):
    """The least width from lo to hi, to the half point, at which ok(width) holds; None where it does not at hi.
    (A wider box never wraps more.)"""
    def good(x):
        try: return bool(ok(x))
        except LayoutError: return False
    if hi < lo or not good(hi): return None
    a, b = math.ceil(2 * lo), math.floor(2 * hi)
    while a < b:
        m = (a + b) // 2
        if good(m / 2): b = m
        else: a = m + 1
    return a / 2


def one_line_split(S, spec, room, side, pill, lose=(0, 0)):
    """P2C-86 (b): the damage box's width at which the gold box's longest line stands on one line and every weapon's
    name still holds on one line, counted to the half point (need_w() rounds each word up); None where the room
    does not hold both: the line then wraps as built. Each box takes its count and half the spare."""
    memo = spec.__dict__.setdefault('_one_line', {}); key = (S.name, S.text_scale, room, side, tuple(lose))
    if key not in memo:
        flat = spec.gold.lines_h(S, 4 * room)
        gl = least_w(lambda x: spec.gold.lines_h(S, x) <= flat + 0.01, max(spec.gold.min_w(S), spec.gold.need_w(S) - 12), room - 2 * S.pad - lose[0])
        dl = least_w(lambda x: spec.dmg.wraps(S, x) == 0, spec.dmg.need_w(S) - 12, room - 2 * side - lose[1])
        memo[key] = None
        if gl is not None and dl is not None:
            tl = gl + 2 * S.pad + lose[0]; tr = max(dl + 2 * side + lose[1], pill)
            if tl + tr <= room + 0.01: memo[key] = math.floor(2 * (tr + (room - tl - tr) / 2)) / 2
    return memo[key]


def gold_least(S, gold):
    """P2C-100 (d), (2): the gold box's least inside width: the gold block and its note hold, and each label stands
    in two lines or fewer beside its amount (never over it). None where no width does."""
    ps = [r.parts() for r in gold.lines]; aw = max([a.width(S) for _, a in ps if a] + [0])
    def ok(x):
        lw = x - aw - S.pad
        return lw >= S.pt(60) and all(lab.word_fits(S, lw) and lab.n(S, lw) <= 2 for lab, _ in ps)
    return least_w(ok, max(gold.min_w(S), gold.note.width(S)), max(gold.need_w(S), gold.note.width(S)) + 1)


def damage_pill_w(S):
    """The damage box is never narrower than its pill on one line."""
    ph = w.section_pill_h(S)
    return math.ceil(w.L(K('run.result.damage_heading'), 'section_pill').width(S)) + 2 * w.plate_pad(S, w.kit_piece('section.pill') or 'pill.dark', ph, S.pad) + 2


def split(S, spec, width, lose=(0, 0)):
    """The widths of the two boxes of a wide panel.
    The sideways phone: equal where no line wraps then; else each takes what its longest line asks and half the
    spare, where both hold (counted to the half point: P2C-86 (b)); else the box whose words wrap takes what they
    ask, in steps of a twentieth, the fewest wrapped lines winning; and where a name then takes two lines, names
    first as below (PROPOSAL).
    The iPad and the computer, names first (P2C-100 (d)): (1) that same count where every gold line and every
    weapon's name of this run then holds on one line; (2) else the damage box takes what its names ask on one line
    each and the gold box the rest, down to its least (gold_least: a label that does not hold takes two lines);
    (3) else the gold box stands at its least and the names that still do not hold take two lines.
    lose: the width the words of (the gold box, the damage box) give to a scroll bar, where its lines scroll."""
    memo = spec.__dict__.setdefault('_split', {}); key = (S.name, S.text_scale, width, tuple(lose))
    if key not in memo: memo[key] = _split(S, spec, width, lose)
    return memo[key]


def _split(S, spec, width, lose):
    side = 0 if spec.plates else S.pad_s; room = width - S.pad; pill = damage_pill_w(S)
    lw, rw = first = _by_count(S, spec, room, side, pill, lose)
    gold, dmg = spec.gold, spec.dmg
    try: wraps = dmg.wraps(S, rw - 2 * side - lose[1]); flat = wraps == 0 and gold.lines_h(S, lw - 2 * S.pad - lose[0]) <= gold.lines_h(S, 4 * room) + 0.01
    except LayoutError: wraps = 1; flat = False
    if flat: return first                                                           # (1)
    # PROPOSAL, the sideways phone: its own count stands wherever every name of the run holds on one line (the
    # pictures of P2C-86 stand); where a name would take two lines, names first, as on the two large shapes
    if S.is_phone and wraps == 0: return first
    gl = gold_least(S, gold)
    if gl is None: return first
    least = math.ceil(2 * (gl + 2 * S.pad + lose[0])) / 2
    dl = least_w(lambda x: dmg.wraps(S, x) == 0, dmg.need_w(S) - 12, room)
    if dl is not None:
        ask = max(math.ceil(2 * (dl + 2 * side + lose[1])) / 2, pill)
        if room - ask >= least - 0.01: return room - ask, ask                       # (2)
    rest = room - least
    try: dmg.plan(S, rest - 2 * side - lose[1])
    except LayoutError: return first
    return (least, rest) if rest >= pill else first                                 # (3)


def _by_count(S, spec, room, side, pill, lose):
    best = None
    cands = [r05(room * 0.5)]
    nl = spec.gold.need_w(S) + 2 * S.pad + lose[0]; nr = max(spec.dmg.need_w(S) + 2 * side + lose[1], pill)
    if nl + nr <= room + 0.01: cands.append(math.floor(2 * (nr + (room - nl - nr) / 2)) / 2)
    one = one_line_split(S, spec, room, side, pill, lose)
    if one is not None: cands.append(one)
    cands += [r05(room * share) for share in (0.55, 0.45, 0.6, 0.4, 0.65)]
    for rw in cands:
        lw = room - rw
        if lw - 2 * S.pad < spec.gold.min_w(S) - 0.01: continue          # the gold block is one width (P2C-10)
        try:
            cost = (spec.gold.lines_h(S, lw - 2 * S.pad - lose[0]) + spec.dmg.wraps(S, rw - 2 * side - lose[1]) * S.line_h('name'))
        except LayoutError: continue
        if best is None or cost < best[0] - 0.5: best = (cost, lw, rw)
    if best is None: raise LayoutError(f'results: {room + S.pad:g} pt is too narrow for two boxes side by side')
    return best[1], best[2]


def boxes_h(S, spec, width, level):
    """The height of the two boxes side by side with every line in them, their heads astride the rails."""
    lw, rw = split(S, spec, width); g = gap_of(S, level)
    left = gold_box_need(S, spec, lw) + (spec.stats(level).h(S, lw) + g if spec.col(level) else 0)
    return r05(max(left, dmg_box_need(S, spec, rw)) + max(box_overs(S)) + 0.249)


def pre_parts(S, spec, level):
    """What stands between the head and the rows, top down: (height at a width, maker in a box) each."""
    out = []
    if spec.ribbon_h(S, level):
        out.append((lambda wd: spec.ribbon_h(S, level),
                    lambda b: [w.part(b.centre(w=min(b.w, w.part_size('pennant.victory', h=b.h)[0])), 'pennant.victory',
                                      name='pennant under VICTORY')]))      # P2C-130 (d): one piece, scaled whole, as high as the painted cloth
    if spec.block is not None: out.append((lambda wd: spec.block.h(S, wd), lambda b: spec.block.make(S, b)))
    if not spec.col(level):
        stats = spec.stats(level); out.append((lambda wd: stats.h(S, wd), lambda b: stats.make(S, b)))
    if spec.won: out.append((lambda wd: w.won_strip_h(S, wd, spec.won), lambda b: w.won_strip(S, b, spec.won)))
    return out


def top_h(S, spec, iw, level):
    """The height of what stands between the head and the two boxes (or the one column), with its gaps."""
    return sum(hf(iw) + gap_of(S, level) for hf, _ in pre_parts(S, spec, level))


def wide_need(S, spec, pw, level):
    """(the height a wide panel asks so that nothing scrolls, how far its head stands over it) at this give-way level."""
    iw = pw - 2 * S.panel_in; g = gap_of(S, level)
    H = spec.head(S, iw, spec.has_rule(S, level))
    fixed = H.h + S.pad_s + top_h(S, spec, iw, level) + g + spec.acts.h(S, iw) + S.panel_in
    return r05(fixed + boxes_h(S, spec, iw, level) + 0.249), H.over


def wide_level(S, spec, pw, room_h):
    """(level, height, over): the first give-way level at which the panel holds whole in the room; the last one
    where none does (the boxes then scroll)."""
    for level in (LEVELS if spec.stats_left else LEVELS[:3]):
        need, over = wide_need(S, spec, pw, level)
        if need + over <= room_h + 0.01: return level, need, over
    return level, min(need, room_h - over), over


def upright_need(S, spec, pw):
    """The upright phone: (the height of all that never scrolls, of the gold part, of the damage part, the head's over)."""
    iw = pw - 2 * S.panel_in; H = spec.head(S, iw, spec.has_rule(S, 0)); g = S.pad_s
    fixed = H.h + S.pad_s + top_h(S, spec, iw, 0) + g + spec.acts.h(S, iw) + S.panel_in
    gold = w.strip_h(S, gold=True) + gap_s(S) + spec.gold.h(S, iw - 2 * S.pad_s)
    dmg = S.pad_s + w.strip_h(S) + gap_s(S) + spec.dmg.h(S, iw)
    return fixed, gold, dmg, H.over


def frame(S, box, what):
    """The box round a results block: the tool's `box.block` (P2C-47 (e), P2C-55 (c)), the stat plate's picture as a
    nine-slice with corners of 5 pt. Accepted: `plate.stat` at block size (LA15; sheet item 58, P2C-143 (c)): the
    box and not a stand-in. Drawn by the library's w.block_box (eighteenth stamp)."""
    return w.block_box(S, box, f'{what} box (box.block: plate.stat at block size, LA15)')


WEAPON_SLOTS = 6        # the game's weapon slots (dk/hud.py: "the HUD has six weapon and six relic slots")
ROW_GROW = 0.25         # P2C-80 (d): a damage row's plate grows by no more than a quarter where its box has spare

HUG = ('The panel hugs here: it is {band:g} pt lower than the room and stands in the room\'s middle, so the actions '
       'stand {band:g} pt nearer the list. Why: the label rule (the foot shows none of a label or all its lines) raised '
       'the list\'s foot, one row alone stayed in view, and no bare band stands inside the panel under a window that '
       'rose (the lead, Dec 2, 5:00 AM MT, PROPOSAL of Project Planner for P2C-194). It goes before `one box on a '
       'shape and Text size` on this layout alone.')
TRACE = []      # how each panel was laid, for the writer's count (read by no screen)
NAMES_FIRST_PHONE = ('Sideways phone: where a weapon\'s name would take two lines in its box, the damage box takes what '
                     'the names ask on one line and the gold box gives down to its least, as P2C-100 (d) rules for '
                     'the iPad and the computer; where every name holds, the split stands as built. Why: MEASURED on '
                     'the widest six names one run can hold, the split by twentieths leaves three names on two lines '
                     'in a 340.5 pt box where 361.5 pt holds all six, and the gold box loses no line by it.')


def fill_panel(S, scr, panel, spec, level=0, focus=False):
    """Lay a results panel's content. panel: the library's panel with its head (.inner starts under the head).
    The give-way where the rows miss, in this order: the damage rows scroll in their place (N5, R44); the gold
    lines scroll over a total that stays in view; the rows are one list; and where even that list would be lower
    than a strip and two lines, everything between the head and the buttons is one list."""
    inner = panel.inner; g = gap_of(S, level)
    ab, inner = inner.cut_bottom(spec.acts.h(S, inner.w), g)
    scr.add(spec.acts.make(S, ab, focus=focus))
    pre = pre_parts(S, spec, level)
    rest = inner.h - sum(hf(inner.w) + g for hf, _ in pre)
    if spec.__dict__.get('hugged'): rest += spec.__dict__['hugged'][0]          # the form is the first count's: a panel that hugs changes no give-way
    if rest >= view_floor(S) - 0.5:
        for hf, mk in pre:
            b, inner = inner.cut_top(hf(inner.w), g); scr.add(mk(b))
        if S.is_upright: how = lay_column(S, scr, inner, spec, g, level)
        elif boxes_hold(S, inner, spec, g, level): how = lay_boxes(S, scr.add, inner, spec, g, level, scr=scr)
        else: how = one_list(S, scr, inner, spec, g, level, [])
    else:
        how = one_list(S, scr, inner, spec, g, level, pre) + ', with the plates'
        scr.propose('Where the room under the stat plates is lower than the GOLD strip and two lines, everything between '
                    'the head and the buttons is one list that scrolls. Why: a window of one line cannot be read; the '
                    'head and the buttons keep their places.')
    TRACE.append((S.name, S.text_scale, spec.kind, level, how, round(inner.h, 1)))


def boxes_hold(S, box, spec, g, level):
    """True where the two boxes show the gold lines whole, or two of them or more over the total."""
    lw, rw = split(S, spec, box.w); so, po = box_overs(S)
    h = box.h - (spec.stats(level).h(S, lw) + g + so if spec.col(level) else max(so, po))
    gw = lw - 2 * S.pad; room = h - so - 2 * gap_s(S)
    if spec.gold.h(S, gw) <= room + 0.5: return True
    return room - spec.gold.foot_h(S, gw) >= 2 * S.line_h('body', 1, PITCH) - 0.5 and h - po - 2 * gap_s(S) >= spec.dmg.row_min(S)


def column_parts(S, spec, room, y0, add, lift=0):
    """Lay the GOLD strip, the gold lines, the total, the achievement lines and the pill `Damage by weapon` from y0
    in `room`'s x and width. Returns (the y under the pill's row, the y where the gold part ends)."""
    gold = spec.gold; sh = w.strip_h(S, gold=True); ph = w.strip_h(S)
    add(w.section_strip(S, Box(room.x, y0, room.w, sh), K('run.result.gold'), gold=True)); y = y0 + sh + gap_s(S)
    lines = Box(room.x + S.pad_s, y, room.w - 2 * S.pad_s, gold.h(S, room.w - 2 * S.pad_s) - gold.detail_h(S, room.w - 2 * S.pad_s))
    add(gold.make(S, lines)); y = lines.y1
    if gold.detail: add(gold.make_detail(S, Box(lines.x, y, lines.w, gold.detail_h(S, lines.w)))); y += gold.detail_h(S, lines.w)
    end = y; y += S.pad_s - lift             # lift: the points the gap over the pill gives to the rows' window (P2C-147 (j))
    add(w.section_head(S, Box(room.x, y, room.w, ph), K('run.result.damage_heading'), form='pill'))
    return y + ph + gap_s(S), end


def lay_column(S, scr, box, spec, g, level):
    """One column (the upright phone): the GOLD strip, the gold lines, the total, the achievement lines, the pill
    `Damage by weapon`, the damage rows. All of it stands where it fits. Where it does not, the damage rows scroll
    in their own window under the pill while two of them or more show; else the whole column is one list that
    scrolls over the actions (R44, R39)."""
    st = spec.st; gold, dmg = spec.gold, spec.dmg; iw = box.w - 2 * S.pad_s
    gold_h = w.strip_h(S, gold=True) + gap_s(S) + gold.h(S, iw); head_h = S.pad_s + w.strip_h(S) + gap_s(S)
    if gold_h + head_h + dmg.h(S, box.w) <= box.h + 0.5:
        y, _ = column_parts(S, spec, box, box.y, scr.add)
        scr.add(dmg.make(S, Box(box.x, y, box.w, dmg.h(S, box.w))))
        return 'whole'
    if gold_h + head_h + dmg.rows_h(S, box.w - bar_room(S), 2) <= box.h + 0.5 and not gold.detail:
        def rows(l): l.add(dmg.make(S, Box(0, 0, l.content.w, dmg.h(S, l.content.w))))
        y, _ = column_parts(S, spec, box, box.y, lambda *e: None)
        # P2C-147 (j): the row the foot cuts shows a third of itself; the gap over the pill gives up to half of
        # itself for that (never under the gap between the pill and the rows), else the foot rises
        lst, more = rested(S, Box(box.x, y, box.w, box.y1 - y), rows, 'damage rows list', grow=S.pad_s - gap_s(S))
        lift = max(0, more)
        y, _ = column_parts(S, spec, box, box.y, scr.add, lift=lift)
        if lift: lst = w.fitted(S, Box(box.x, y, box.w, box.y1 - y), rows, name='damage rows list')
        end_tail(lst)                                       # P2C-193: the tail at the list's end
        if st.get('scrolled'): put(lst, rest_scroll(lst, max(0, lst.height() - win_h(lst))))      # P2C-186 (b): the list's end is a rest; the top's cut
        scr.add(noted(lst))
        return (f'rows scroll, {rows_in_view(lst)} of {len(dmg.rows)} in view'
                + (f', the gap over the pill gives {lift:g}' if lift else grown(lst, more)))
    return one_list(S, scr, box, spec, g, level, [])


def cut_kinds(kids):
    """What a list's foot can cut, in the list's own space: (top, height, name, kind) each. A thing is a damage row,
    a plate with what stands on it, a line of words, an icon or a picture; a plate's own lines are things too, so
    no word shows as a sliver. A box round a block and a hairline are not things, but the rule over the
    gold block is listed as a head: it never shows without a third of the block (P2C-147 (j): not the hairline over it). The kinds (P2C-186 (b)): `plate`
    (a row, a plate, a tile, and what stands on one: left as it falls under the third of P2C-147 (j)), `words` (a
    line of words that stands on no plate: whole or not at all) and `head` (a strip or a pill: whole or not at all,
    and never alone at the foot)."""
    out = []
    def walk(e, oy, on_plate):
        if 'box' not in e: return
        y, h = oy + e['box'][1], e['box'][3]; nm = str(e.get('name', '')); kids_ = e.get('children') or []
        part = str(e.get('part') or '')
        if nm == 'rule above the gold block': out.append((y, h, nm, 'head')); return      # the hairline over the gold block goes with it (P2C-147 (j))
        if part == 'box.block' or h <= 1.5: return
        if nm.startswith('damage row '): out.append((y, h, nm, 'plate')); return
        kind = 'head' if part.startswith('section.') else 'plate'
        if not kids_:
            words = not part and not on_plate and any(k in e for k in ('text', 'text_key', 'runs'))
            out.append((y, h, nm, 'words' if words else kind)); return
        if part: out.append((y, h, nm, kind))
        for k in kids_: walk(k, y, on_plate or bool(part))
    for e in kids: walk(e, 0, False)
    return out


def cut_things(kids):
    """cut_kinds() without the kinds: (top, height, name) each."""
    return [t[:3] for t in cut_kinds(kids)]


def _bad_cut(things, H):
    """The things (of cut_kinds) that a foot at H may not cut as it does. A plate: it shows a third of its height
    or more, or nothing of it and not the hairline over it (P2C-147 (j)). A line of words on no plate and a head:
    whole or not at all (P2C-186 (b)). A head that shows whole stands with a third or more of the first thing of
    its group, or it is bad too (P2C-186 (b): a head never stands alone at a list's foot)."""
    def ok(y, th, kind):
        if y + th <= H + 0.01: return True
        if kind == 'plate': return y - 1 >= H - 0.01 or H - y >= th / 3 - 0.01
        return y >= H - 0.01
    bad = [t for t in things if not ok(t[0], t[1], t[3])]
    for i, (y, th, nm, kind) in enumerate(things):
        if kind != 'head' or y + th > H + 0.01: continue
        nxt = next((t for t in things[i + 1:] if t[3] != 'head' and t[0] >= y + th - 0.51), None)
        if nxt and H - nxt[0] < nxt[1] / 3 - 0.01: bad.append(things[i])
    return bad


def rest_foot(things, h, grow=0, step=0.5):
    """P2C-147 (j), P2C-186 (b): the window's height at which the foot cuts nothing badly (_bad_cut). Returns the
    nearest above h within `grow`, in steps of `step` (a gap gives the points: P2C-183 (b), 6 pt or less in whole
    points), else the nearest under h (the foot rises: nothing of the cut thing shows, or its third)."""
    up = [h + i * step for i in range(0, int(grow / step + 0.01) + 1)]
    down = [h - i / 2 for i in range(1, int(h * 2))]
    return next((H for H in up + down if not _bad_cut(things, H)), h)


GROWS = ('plate.stat', 'plate.row', 'box.block')      # the parts that are a row's or a block's own ground: they grow with it
STRETCH_MOST = 2                                      # P2C-161 (d) (2): the rows grow, and their gaps up to twice the gap; past that the foot rises


def stretch(lst, H, most=STRETCH_MOST):
    """P2C-161 (d) (2): where the foot at H cuts a thing under its third, what stands over that thing grows evenly
    (rows, their plates and the air between them alike, by one factor) until the cut thing and the hairline over it
    stand under the foot: whole rows fill the window and no bare band is left. Words, icons, pictures, head pills, bars and
    hairlines keep their size and move with their centres; a group, a row's plate, the lit line and a block's box
    grow. Nothing ever comes nearer to another thing: every distance is kept or grows. Returns the factor the
    content over the cut grew by (1 where nothing was cut badly), or None where it cannot be done within `most`
    (the list is then left as it was laid)."""
    import copy
    kids0 = copy.deepcopy(lst.kids); marks0 = {a: getattr(lst, a) for a in ('gold_end', 'end', 'col_y') if hasattr(lst, a)}
    total = 1.0
    for _ in range(8):
        bad = _bad_cut(cut_kinds(lst.kids), H)
        if not bad: return total
        P = min(y - (1 if kind == 'plate' else 0) for y, _, _, kind in bad)       # a plate's hairline goes with it
        if P <= 0.5 or total * H / P > most + 1e-6: break
        total *= _grow(lst, P, H)
    lst.kids[:] = kids0
    for a, v in marks0.items(): setattr(lst, a, v)
    return None


def _grow(lst, P, H):
    """What stands over P in the list grows evenly by H / P, so P comes to stand at H; what stands under P moves
    down by H - P (stretch()). Returns the factor."""
    k = H / P
    def f(y): return k * y if y <= P else y + (H - P)
    def walk(e, oy, noy):
        """oy: the parent's top in the list as laid; noy: the parent's top as stretched."""
        if 'box' not in e: return
        x, y, bw, bh = e['box']; t = oy + y; kids_ = e.get('children') or []
        lit = bool(e.get('stroke')) and not kids_ and bh > 1.5 and abs(y) < 0.01
        bar = any(c.get('well') for c in kids_)       # a bar with its fill ("well": the fill lies at its track's whole box) keeps its size
        if (kids_ and not bar) or e.get('part') in GROWS or lit:
            nt, nb = r05(f(t)), r05(f(t + bh))
        else:
            nt = r05(f(t + bh / 2) - bh / 2); nb = nt + bh
        e['box'] = [x, r05(nt - noy), bw, r05(nb - nt)]
        if getattr(e, 'b', None) is not None: e.b = Box(*e['box'])
        if not bar:
            for c in kids_: walk(c, t, nt)
    for e in lst.kids: walk(e, 0, 0)
    for a in ('gold_end', 'end', 'col_y'):
        if hasattr(lst, a): setattr(lst, a, r05(f(getattr(lst, a))))
    return k


def rested(S, win, fill, name, grow=0, step=0.5, spread=True):
    """A list that scrolls only where its rows miss (w.fitted), with its foot set by P2C-147 (j) and P2C-161 (d).
    Returns the list and the points the window asks to grow by (the caller moves its gap and lays the list again),
    or 0 or less where the foot rose. In order: the foot as it falls; a gap that gives the points (`grow`: the cut
    thing then shows its third); the rows grown until whole rows fill the window (stretch); and only where that
    cannot be done the foot rises, the air it leaves standing under the window. spread=False: the list is lines of
    words over a block that keeps the box's foot (the gold lines): the foot rises to the last whole line and the
    lines keep their pitch, as P2C-80 (d) lays lines that do not fill their box."""
    lst = w.fitted(S, win, fill, name=name)
    if lst.height() <= win.h + 0.5: return lst, 0
    def held(l): return not _bad_cut(cut_kinds(l.kids), win_h(l))
    if held(lst): return lst, 0                 # as it falls, the window's own foot with it (the sliver: FOOT ROSE)
    lr0 = tuple(getattr(lst, 'label_rise', (0, 0)))         # the trial: what the label rule (stamp 24, B) raised the foot by in the room given
    # a gap gives the points (P2C-183 (b)): the least height over the room at which the window's foot does not rise
    # and nothing is cut badly; the caller moves its gap and lays the list again at that height
    for i in range(1, int(grow / step + 0.01) + 1):
        H = win.h + i * step; l2 = w.fitted(S, Box(win.x, win.y, win.w, H), fill, name=name)
        if l2.height() <= H + 0.5 or (held(l2) and not l2.rise): return lst, H - win.h
    # P2C-193 (ab), the sliver first, then the third: (1) the window fixes its foot (win_h); (2) P2C-161 (d) in the
    # room that remains: the rows grow until whole rows fill the window, else the foot rises to where the cut thing
    # shows its third or nothing; (3) the window is asked once more, two more counts at most; (4) where both still
    # do not hold the sliver rule governs and the list says so (lst.not_both: the words stand in the layout's notes)
    lane = win.h
    for turn in range(3):
        Hw = win_h(lst)
        if not _bad_cut(cut_kinds(lst.kids), Hw): break
        # the first count in the room given (whole rows fill it, and the window's foot then stands on its room);
        # each later count in the lower room the window left
        room = lane if turn == 0 else Hw
        if room < lane - 0.01: lane = room; lst = w.fitted(S, Box(win.x, win.y, win.w, lane), fill, name=name)
        k = stretch(lst, room) if spread else None
        if k is not None: lst.grown = k; continue
        lane = rest_foot(cut_kinds(lst.kids), min(room, Hw), 0, step)
        lst = w.fitted(S, Box(win.x, win.y, win.w, lane), fill, name=name)
    if not held(lst): lst.not_both = True
    elif spread and lr0[0] and lane < win.h - 0.5:
        # The lead, Dec 2, 5:00 AM MT (PROPOSAL of Project Planner, for P2C-194): no bare band stands inside the
        # panel under a window whose foot the label rule raised in the trial. Where several rows are whole in view
        # they share the room's height: what stands in the window grows evenly until the window's foot is the
        # room's (within STRETCH_MOST all told). Where one row alone is in view the list asks the panel to hug
        # (lst.hug: the band; one_list() hands it to the screen). The window that stands says LABEL ROSE (noted())
        rows = sum(1 for y, th, nm, _ in cut_kinds(lst.kids) if nm.startswith('damage row ') and y + th <= lane + 0.5)
        k0 = getattr(lst, 'grown', None) or 1
        if rows >= 2 and k0 * win.h / lane <= STRETCH_MOST + 1e-6:
            l2 = w.fitted(S, win, fill, name=name)
            if k0 > 1.0001: stretch(l2, lane)
            _grow(l2, lane, win.h)
            if win_h(l2) >= win.h - 0.01 and held(l2):
                l2.grown = k0 * win.h / lane; l2.label_rose = lr0 + (win.h, 'share'); return l2, 0
        lst.hug = win.h - lane; lst.label_rose = lr0 + (win.h, 'band')
    return lst, lane - win.h


def noted(lst):
    """The list's element for the screen. A window whose foot the label rule raised in the trial, and which this
    screen then laid without that rise (its rows share the room, or its panel hugs), carries the library's words
    LABEL ROSE from the trial (the lead, Dec 2, 5:00 AM MT): the library writes them only where its own window rose."""
    e = lst.element(); lr = getattr(lst, 'label_rose', None)
    if lr and w.LABEL_ROSE not in str(e.get('note', '')):
        how = {'share': 'the rows whole in view then grew evenly to fill the room, so no bare band stands under the window',
               'hug': 'one row alone was in view, so the panel hugs: it is lower by the band and the actions rise with the foot',
               'band': 'the band under the window stands (a known item)'}[lr[3]]
        e['note'] = ((e['note'] + ' | ') if e.get('note') else '') + (
            f'{w.LABEL_ROSE} {lr[0]:g} BY {lr[1]}: in the trial, in a room of {lr[2]:g} pt, the label rule raised this window\'s foot by {lr[0]:g} pt '
            f'({lr[1]} line(s) of words out of view): the foot shows none of a label or all its lines; {how} (the lead, Dec 2, 5:00 AM MT)')
    return e


def tell_not_both(scr, lst):
    """P2C-193 (ab) (4): where the sliver rule and the third still do not both hold after two more counts, the
    sliver rule governs and the layout's notes say so in plain words."""
    if scr is None or not getattr(lst, 'not_both', False): return
    Hw = win_h(lst, again=False); bad = _bad_cut(cut_kinds(lst.kids), Hw)       # as settled: the picture's own moves are not the first place
    left = '; '.join(f'`{nm}` shows {r05(Hw - y):g} of {r05(h):g} pt' for y, h, nm, kind in bad if kind == 'plate') or \
           'a line of words on no plate, or a head, does not show whole'
    scr.__dict__.setdefault('game_notes', []).append(
        f'NOT BOTH (P2C-193 (ab) (4)): after two more counts the sliver rule and the third do not both hold at the foot of the {getattr(lst, "name", "list")}. '
        f'The sliver rule governs: the window is {Hw:g} pt high in a room of {lst.b.h:g} pt (its foot rose {lst.rise:g} pt), no line of words is cut '
        f'under half its capitals, and under a third shows of the row at the foot: {left}.')


def win_h(lst, again=True):
    """P2C-193 (aa): the window's settled height, read from the window itself (w.Scroll.settle(), .window): its room
    less what its foot rose by against a sliver of a line of words. The third, the end stop, a tail and the short
    column's rest all hang from it, never from the room given. again=False: as it was last settled (after the
    picture's own moves, which are not the list's first place)."""
    if again or not getattr(lst, '_settled', False): lst.settle()
    return lst.window.h


def put(lst, o):
    """Set the list's place, counted on the window's settled height. The library counts a place on the room given
    and moves one given at that room's end stop to the window's (w.Scroll.element()), so a place past the room's
    end stop is given as the room's end stop: the window's end stop, which holds by its tail. lst.at keeps the
    place as the picture shows it."""
    stop = max(0, lst.height() - win_h(lst)); lane_stop = max(0, lst.height() - lst.b.h)
    if getattr(lst, 'rise', 0) and o > lane_stop - 0.5: lst.offset = lane_stop; lst.at = r05(stop)
    else: lst.offset = o; lst.at = o
    return lst.at


def at(lst):
    """The list's place as the picture shows it (put())."""
    return getattr(lst, 'at', lst.offset)


def letters(kids):
    """Every line of words in a list, in the list's own space: (top, height) each: where its letters stand."""
    out = []
    def walk(e, oy):
        if 'box' not in e: return
        y = oy + e['box'][1]
        if any(k in e for k in ('text', 'text_key', 'runs')):
            ink = getattr(e, 'ink', None)                   # inked(): the letters stand in a part of the box
            out.append((y + ink[0], ink[1]) if ink else (y, e['box'][3]))
        for k in e.get('children') or []: walk(k, y)
    for e in kids: walk(e, 0)
    return out


def top_clean(words, o):
    """P2C-186 (b): a window's top at `o` (the list's own space) cuts through no line of the words given (letters())."""
    return not any(y + 0.01 < o < y + h - 0.01 for y, h in words)


def cut_row_h(kids, at):
    """The height of the row a top at `at` cuts: the tallest thing (cut_kinds: a row, a plate with what stands on
    it, a line of words, a head) that spans it; 0 where it cuts none."""
    return max([h for y, h, _, _ in cut_kinds(kids) if y + 0.01 < at < y + h - 0.01] + [0])


def least_tail(ok, at, row, far=0):
    """P2C-193: the least tail of bare ground, in half points, that sets a top's cut at `at` between two rows or in
    a plate's padding, never through letters (ok(position)). It is less than one row's height (`row`: the row the
    top cuts needs less than its own height to leave the window). 0 where the cut is clean as it falls; None where
    no tail under that height does it (far: look that far all the same, for the writer's count)."""
    if ok(at): return 0
    return next((i / 2 for i in range(1, int(max(row, far) * 2 + 0.99)) if i / 2 < max(row, far) - 0.01 and ok(at + i / 2)), None)


def set_columns(lst):
    """P2C-193: the sideways phone's one list has two columns of unlike height. One drag moves both; the shorter
    rests at its own end while the longer goes on: when its last row reaches the window's foot it stops there, and
    it moves again when the list is dragged back past that point. Rows keep their heights. Its top's cut at rest
    follows P2C-186 (b); where it would not, the column's rest takes the least tail (least_tail). Sets lst.col_h
    (the two columns' heights from their common top) and lst.two (None where the two end as one)."""
    lst.two = None; lst.col_h = None
    if not hasattr(lst, 'col_x'): return
    H = win_h(lst); cy, cx = lst.col_y, lst.col_x
    kids = [e for e in lst.kids if 'box' in e]
    pre = [e for e in kids if e['box'][1] < cy - 0.26]; body = [e for e in kids if e['box'][1] >= cy - 0.26]
    L = [e for e in body if e['box'][0] + e['box'][2] / 2 < cx]; R = [e for e in body if e['box'][0] + e['box'][2] / 2 >= cx]
    if not L or not R: return
    eL = max(e['box'][1] + e['box'][3] for e in L); eR = max(e['box'][1] + e['box'][3] for e in R)
    lst.col_h = (r05(eL - cy), r05(eR - cy))
    if lst.height() <= H + 0.5 or abs(eL - eR) < 0.5: return
    short, long_, e, side = (R, L, eR, 'right') if eR < eL else (L, R, eL, 'left')
    rest0 = max(0, e - H); tail = 0
    if rest0 > 0.01:
        sw = letters(short)
        tail = least_tail(lambda o: top_clean(sw, o), rest0, cut_row_h(short, rest0))
        if tail is None: tail = 0; lst.no_tail = True
    lst.two = dict(rest=r05(rest0 + tail), tail=tail, side=side, short=short, long=pre + long_)


def end_tail(lst):
    """P2C-193 (the list's end; one ruling for every window that scrolls): the list's end, where the player's drag
    leaves it, is a place of rest, and P2C-186 (b) holds there: the window's top never cuts through letters. Where
    it would, the list's content ends with a tail of bare ground under the last row: the least that sets the top's
    cut between two rows or in a plate's padding, less than one row's height, shown at the end stop only. Sets the
    content's height and lst.air; returns the tail. In the list of two columns the top's cut is that of the longer
    column: the shorter one rests (set_columns)."""
    H = win_h(lst); hh = lst.height()
    if hh <= H + 0.5 or getattr(lst, 'air', 0): return getattr(lst, 'air', 0)
    c = getattr(lst, 'two', None); end = hh - H
    if c:
        # two columns: the longer one's cut, and the shorter one's where it stands (with the list until its rest)
        lw, sw = letters(c['long']), letters(c['short']); rest = c['rest']
        def ok(o): return top_clean(lw, o) and top_clean(sw, min(o, rest))
        row = max(cut_row_h(c['long'], end), cut_row_h(c['short'], min(end, rest)))
    else:
        words = letters(lst.kids); row = cut_row_h(lst.kids, end)
        def ok(o): return top_clean(words, o)
    tail = least_tail(ok, end, row)
    if tail is None:
        lst.no_tail = True; tail = least_tail(ok, end, row, far=H / 2)       # no tail under a row's height: said in the count, for the lead
        if tail is None: return 0
    if tail: lst.tail(tail); lst.air = tail                # the library carries the tail (w.Scroll.tail(), stamp 23)
    return tail


def rest_scroll(lst, base):
    """P2C-186 (b): where the screen itself sets a list's position (a reveal: the foot of what is revealed stands at
    the window's foot; a list dragged to its end), the cut at the window's top falls between two lines or in a
    plate's padding, never through a line of words, and the foot keeps its own rule (_bad_cut). Returns the nearest
    position at or past `base` that holds so (what is revealed stays in view), up to the list's end stop, which
    holds by its tail (P2C-193: end_tail); else the nearest that keeps the top's rule alone, else `base`. In the
    list of two columns (set_columns) the shorter column is read where it stands: with the list until its rest,
    at its rest after it."""
    H = win_h(lst); end_tail(lst)
    stop = max(0, lst.height() - H); end = max(0, stop - getattr(lst, 'air', 0)); base = max(0, min(stop, base))
    if base <= 0.01: return 0
    c = getattr(lst, 'two', None)
    if c:
        lw, sw = letters(c['long']), letters(c['short']); lt, st_ = cut_kinds(c['long']), cut_kinds(c['short']); rest = c['rest']
        def top_ok(o): return top_clean(lw, o) and top_clean(sw, min(o, rest))
        def foot_ok(o): return o >= end - 0.01 or not (_bad_cut(lt, o + H) or _bad_cut(st_, min(o, rest) + H))
    else:
        words = letters(lst.kids); things = cut_kinds(lst.kids)
        def top_ok(o): return top_clean(words, o)
        def foot_ok(o): return o >= end - 0.01 or not _bad_cut(things, o + H)
    up = [base + i / 2 for i in range(0, int((end - base) * 2) + 1) if base + i / 2 <= end + 0.01] + [stop]
    o = next((o for o in up if top_ok(o) and foot_ok(o)), None)
    if o is not None: return o
    return next((o for o in up if top_ok(o)), base)


def brought(lst, name, base):
    """A place brought to what the screen reveals (the thing called `name` in the list). The library carries the
    rule since stamp 24 (lst.place(): the thing whole in view, the top never through letters or between the lines
    of one label, the foot by the line rule and the label rule, by the least move), so this screen's own count
    (rest_scroll) is out for a list of one column. The list of two columns keeps it: the library cannot read a
    column that rests at its own end (set_columns), and its foot is this screen's third (P2C-147 (j)). base: the
    place at which the thing's foot stands at the window's foot (the own count starts there)."""
    if getattr(lst, 'two', None): return put(lst, rest_scroll(lst, base))
    box = None
    def walk(e, oy):
        nonlocal box
        if 'box' not in e or box is not None: return
        y = oy + e['box'][1]
        if e.get('name') == name: box = Box(0, y, lst.content.w, e['box'][3]); return
        for k in e.get('children') or []: walk(k, y)
    for e in lst.kids: walk(e, 0)
    if box is None: return put(lst, rest_scroll(lst, base))
    end_tail(lst)                                           # P2C-193: the tail at the list's end, before the library reads the content's height
    o = lst.place(box, reach=0, keep=[])
    if lst.top_cut:
        # no place that shows the thing whole has a clean top by the library's count (letters and labels): the
        # tail is this screen's to give (P2C-193), so the list's end takes the least tail, under the cut row's
        # height, at which the library finds one; where none does, the tail stays and the note says TOP IN LETTERS
        air0 = getattr(lst, 'air', 0); row = cut_row_h(lst.kids, o)
        for i in range(1, int(row * 2)):
            lst.tail(air0 + i / 2); lst.offset = 0; o = lst.place(box, reach=0, keep=[])
            if not lst.top_cut: lst.air = air0 + i / 2; break
        else:
            lst.tail(air0); lst.offset = 0; o = lst.place(box, reach=0, keep=[])
    lst.at = o; return o


def settle(lst):
    """P2C-193: the picture of a list of two columns at its position: past the shorter column's rest that column
    stands where it rested (its things are laid lower in the content by what the list went on)."""
    c = getattr(lst, 'two', None); s = r05(max(0, at(lst) - c['rest'])) if c else 0
    if s:
        def low(): return max(e['box'][1] + e['box'][3] for e in lst.kids if 'box' in e)
        end0 = low()
        for e in c['short']:
            e['box'] = [e['box'][0], r05(e['box'][1] + s)] + list(e['box'][2:])
            if getattr(e, 'b', None) is not None: e.b = Box(*e['box'])
        # the library ends the content with its tail under the lowest thing (w.Scroll.height()). The column at rest
        # now stands lower in the content than the longer column's end, so the tail the library carries is less by
        # that: the content's end, the end stop and the place given stay where they were counted (lst.air keeps
        # the tail that is owed, for the notes)
        more = r05(low() - end0)
        if more > 0.01 and getattr(lst, 'air', 0): lst.tail(max(0, r05(lst.air - more)))
    return s


def bar_room(S):
    """The width a list that scrolls keeps free for its bar: read from the library's own list (dk/widgets.py Scroll),
    never counted here, so a word the count holds on one line does not wrap beside the bar."""
    return 200 - w.Scroll(S, Box(0, 0, 200, 100)).content.w


def rows_in_view(lst):
    """How many damage rows stand whole in the list's window at its top, as the list is laid (grown rows counted
    as they stand)."""
    return sum(1 for y, th, nm in cut_things(lst.kids) if nm.startswith('damage row ') and y + th <= win_h(lst, again=False) + 0.5)


def grown(lst, more=0):
    """The words for the notes: what was done at the list's foot."""
    k = getattr(lst, 'grown', None)
    tail = f', a tail of {lst.air:g} at the list\'s end (P2C-193)' if getattr(lst, 'air', 0) else ''
    if k and k > 1.0001: return f', the rows grow by {(k - 1) * 100:.1f}% and fill the window (P2C-161 (d))' + tail
    if more > 0: return f', the foot takes {more:g} from the gap under it (P2C-186 (b))' + tail
    return (f', the foot rises {-more:g}' if more < 0 else '') + tail


def one_list(S, scr, box, spec, g, level, pre):
    """One list that scrolls: `pre` (the parts under the head, where they must give way), then the upright phone's
    column, or the wide shapes' two boxes side by side with every line in them."""
    st = spec.st
    def fill(l):
        cw = l.content.w; y = 0
        for hf, mk in pre:
            h = hf(cw); l.add(mk(Box(0, y, cw, h))); y += h + g
        if S.is_upright:
            y, end = column_parts(S, spec, Box(0, 0, cw, 0), y, l.add)
            l.add(spec.dmg.make(S, Box(0, y, cw, spec.dmg.h(S, cw)))); l.gold_end = end
        else:
            # P2C-193: where the list scrolls each column is as high as its own lines (the shorter one rests at its
            # own end); where all of it stands in the window the two boxes are as high as the taller, as before
            bh = boxes_h(S, spec, cw, level); own = y + bh > l.b.h + 0.5
            lay_boxes(S, l.add, Box(0, y, cw, bh), spec, g, level, listed='own' if own else True)
            l.col_x, l.gold_end = spec.__dict__['_cols']; l.col_y = y
            if not own: l.gold_end = y + bh
    # P2C-147 (j), P2C-161 (d): the rows grow where a row would show under its third. P2C-186 (b): a line of words
    # or a head shows whole or not at all; where 6 pt or less lack, the foot takes them from the gap over the
    # buttons, in whole points, and 2 pt of the gap stay (P2C-183 (b))
    lst, more = rested(S, box, fill, 'results list', grow=max(0, min(6, math.floor(g - 2))), step=1)
    if more > 0: lst = w.fitted(S, Box(box.x, box.y, box.w, box.h + more), fill, name='results list')
    # the lead, Dec 2, 5:00 AM MT: one row alone in view under a window the label rule raised: the panel hugs
    # (build() lays the screen again with a panel lower by the band; the second count does not ask again)
    hg = spec.__dict__.get('hugged')
    if hg and not getattr(lst, 'hug', 0): lst.label_rose = tuple(hg[1][:3]) + ('hug',)
    elif getattr(lst, 'hug', 0) and not hg and not S.is_upright and scr is not None: spec.__dict__['hug'] = (lst.hug, lst.label_rose)
    wh = win_h(lst)                                         # P2C-193 (aa): the window's settled height, from the window
    set_columns(lst); end_tail(lst)                         # P2C-193: the shorter column's rest, and the tail at the list's end
    c = lst.two
    if st.get('reveal') == 'details' and spec.gold.detail: brought(lst, 'achievement lines', lst.gold_end - wh)       # the place brought to what is revealed
    if st.get('reveal') == 'midway' and c: put(lst, rest_scroll(lst, r05(c['rest'] / 2)))      # the probe of P2C-193: both columns move
    if st.get('scrolled'): put(lst, rest_scroll(lst, max(0, lst.height() - wh)))      # P2C-186 (b): the list's end is a rest; the top's cut
    seen = rows_in_view(lst) if not lst.offset else None
    if lst.col_h:
        # the two numbers the game needs (P2C-193): each column's height, and the offset where the shorter one rests
        stop = r05(max(0, lst.height() - wh))
        note = (f'The one list of two columns (P2C-193), window {wh:g} pt high: the left column (GOLD) is {lst.col_h[0]:g} pt high and the '
                f'right column (Damage by weapon) {lst.col_h[1]:g} pt, both from {lst.col_y:g} pt under the list\'s top. ')
        if c and c['rest'] >= stop - 0.01:
            note += (f'The {c["side"]} column is the shorter, but the list ends before it would rest (at offset {c["rest"]:g} pt): the two move as one to the end. ')
        elif c:
            note += (f'The {c["side"]} column is the shorter: it rests at the list\'s offset {c["rest"]:g} pt'
                     + (f' (its last row then stands {c["tail"]:g} pt over the window\'s foot: the tail that keeps its top\'s cut out of letters)'
                        if c['tail'] else ' (its last row at the window\'s foot)')
                     + f' and moves again when the list is dragged back past that offset. ')
        else: note += 'No column rests: the two end as one. '
        note += (f'The list\'s end stop is at offset {stop:g} pt' + (f', a tail of {lst.air:g} pt of bare ground with it' if getattr(lst, 'air', 0) else '')
                 + f'. This picture: offset {at(lst):g} pt' + (f', the {c["side"]} column at rest.' if c and at(lst) >= c['rest'] - 0.01 else ', both columns with the list.' if c else '.'))
        scr.__dict__.setdefault('game_notes', []).append(note)
    tell_not_both(scr, lst); settle(lst)
    scr.add(noted(lst))
    if not S.is_upright:
        scr.propose('Where the two boxes cannot show two of the gold lines over the total (the sideways phone with a ring '
                    'block or things won, or a larger Text size), the two boxes stand side by side in one list that '
                    'scrolls. Why: both lists are read from their tops at once, and nothing is cut inside a box.')
        how, din = spec.__dict__['_laid']       # the writer's count: the damage rows whole in the list's window at its top
        rest = (f', the {c["side"]} column rests at {c["rest"]:g}' + (f' (tail {c["tail"]:g})' if c['tail'] else '')) if c else ''
        cols = f', columns {lst.col_h[0]:g} and {lst.col_h[1]:g} high{rest}, offset {at(lst):g}' if lst.col_h else ''
        view = f'{seen} of {len(spec.dmg.rows)} damage rows in view at its top' if seen is not None else 'scrolled'
        return f'one list, {view}{grown(lst, more)}{cols}; {how}'
    return 'one list'


def lay_boxes(S, add, box, spec, g, level, scr=None, listed=False):
    """Two boxes side by side (the wide shapes): GOLD at the left with its strip astride the top rail, Damage by
    weapon at the right with its pill astride the rail. Each box is as high as the room, and is filled (P2C-80 (d)):
    the gold lines stand from the gold box's top and the rule, the gold block and its note at its foot; on the iPad
    and the computer the damage rows share their box's height (Damage.spread). Where the damage rows miss they
    scroll in their box (N5). Where the gold lines miss, the gold block and its note keep the box's foot, always in
    view, and the lines over them scroll (PROPOSAL). listed: the boxes stand in a list that scrolls."""
    st = spec.st; gold, dmg = spec.gold, spec.dmg; how = 'boxes'
    lw, rw = split(S, spec, box.w); so, po = box_overs(S); over = max(so, po)
    # a box whose lines scroll gives its scroll bar some of its width: the split is counted again without that
    # width, so a line that held in the count does not wrap beside the bar
    col = spec.col(level); ds = 0 if spec.plates else S.pad_s
    gh = box.h - ((spec.stats(level).h(S, lw) + g + so) if col else over) - so - 2 * gap_s(S)
    dh = box.h - (po if col else over) - po - 2 * gap_s(S)
    lose = ((bar_room(S) + gap_s(S) - S.pad) if gold.h(S, lw - 2 * S.pad) > gh + 0.5 else 0,
            bar_room(S) if dmg.h(S, rw - 2 * ds) > dh + 0.5 else 0)
    if any(lose): lw, rw = split(S, spec, box.w, lose)
    left, right = box.cut_left(lw, S.pad)
    if spec.col(level):
        stats = spec.stats(level)
        sb, left = left.cut_top(stats.h(S, left.w), g)
        add(stats.make(S, sb))
        gb = Box(left.x, left.y + so, left.w, left.h - so)
        db = Box(right.x, right.y + po, right.w, right.h - po)
    else:
        gb = Box(left.x, left.y + over, left.w, left.h - over)
        db = Box(right.x, right.y + over, right.w, right.h - over)
    if listed == 'own':
        # P2C-193: in the list that scrolls each column is as high as its own lines, so the shorter one ends where
        # its last line ends and rests there (set_columns); no box is stretched into bare iron beside the longer
        gb = Box(gb.x, gb.y, gb.w, r05(gold_box_need(S, spec, gb.w) + 0.249))
        db = Box(db.x, db.y, db.w, r05(dmg_box_need(S, spec, db.w) + 0.249))
    spec.__dict__['_cols'] = (right.x, gb.y1)
    # ---- the gold box
    add(frame(S, gb, 'gold'))
    sw = strip_w(S, gb.w)
    add(w.section_strip(S, Box(r05(gb.cx - sw / 2), gb.y - so, sw, 2 * so), K('run.result.gold'), gold=True))
    gin = Box(gb.x + S.pad, gb.y + so + gap_s(S), gb.w - 2 * S.pad, gb.h - so - 2 * gap_s(S))
    if gold.h(S, gin.w) <= gin.h + 0.5:
        # P2C-80 (d): the gold lines stand from the box's top; the rule, the gold block and its note stand at the
        # box's foot; the achievement lines go between them
        # (in a list that scrolls the block stays right under the lines, the achievement lines after it: a box
        # there is only as high as the taller of the two, and the total must not sink under the fold)
        lh = gold.lines_h(S, gin.w); fh = gold.foot_h(S, gin.w); dh = gold.detail_h(S, gin.w)
        add(gold.make_lines(S, Box(gin.x, gin.y, gin.w, lh)))
        if listed:
            add(gold.make_foot(S, Box(gin.x, gin.y + lh, gin.w, fh)))
            if gold.detail: add(gold.make_detail(S, Box(gin.x, gin.y + lh + fh, gin.w, dh)))
        else:
            if gold.detail: add(gold.make_detail(S, Box(gin.x, gin.y + lh, gin.w, dh)))
            add(gold.make_foot(S, Box(gin.x, r05(gin.y1 - fh), gin.w, fh)))
    else:
        fb, top = gin.cut_bottom(gold.foot_h(S, gin.w), 0)
        def lines(l):
            cw = l.content.w; l.add(gold.make_lines(S, Box(0, 0, cw, gold.lines_h(S, cw)))); l.end = gold.lines_h(S, cw)
            if gold.detail: l.add(gold.make_detail(S, Box(0, l.end, cw, gold.detail_h(S, cw)))); l.end += gold.detail_h(S, cw)
        # P2C-186 (b): a gold line shows whole or not at all. Where 6 pt or less lack, the window takes them from
        # the gap over the block's rule, in whole points, and the rule keeps 2 pt on each side; else the foot
        # rises to the last whole line
        lb = Box(top.x, top.y, top.w + S.pad - gap_s(S), top.h)
        grow = max(0, min(6, math.floor(S.pad_s - 4)))
        lst, more = rested(S, lb, lines, 'gold lines list', grow=grow, step=1, spread=False)
        if more < 0 and win_h(lst) < max(h for _, h, _, _ in cut_kinds(lst.kids)) - 0.01:
            # PROPOSAL (said to the lead, 9:15 PM MT, Dec 1): the risen foot would leave a window shorter than its
            # tallest line, so that line never stands whole in it and the end stop shows bare ground. The 6 pt of
            # P2C-186 (b) then come from both gaps beside the window: what the gap over the block's rule gives, and
            # the rest from the gap under the GOLD strip, in whole points, 2 pt of it kept.
            for t in range(1, max(0, min(6 - grow, math.floor(gap_s(S) - 2))) + 1):
                lb2 = Box(lb.x, lb.y - t, lb.w, lb.h + t)
                l2, m2 = rested(S, lb2, lines, 'gold lines list', grow=grow, step=1, spread=False)
                if m2 >= 0: lb, lst, more = lb2, l2, m2; how += f', the gap under the strip gave {t:g}'; break
        if more > 0: lst = w.fitted(S, Box(lb.x, lb.y, lb.w, lb.h + more), lines, name='gold lines list')
        end_tail(lst)                                       # P2C-193: the tail at the list's end
        if st.get('reveal') == 'details' and gold.detail: brought(lst, 'achievement lines', lst.end - win_h(lst))       # the place brought to what is revealed
        tell_not_both(scr, lst); add(noted(lst)); add(gold.make_foot(S, fb, lift=max(0, more))); how += ', gold lines scroll' + grown(lst, more)
        if scr: scr.propose('Where the gold box does not hold all its lines, the gold block (the total and its note) keeps the box\'s foot and the '
                            'lines over it scroll. Why: the total is what the player came for and must not be under the fold.')
    # ---- the damage box
    side = 0 if spec.plates else S.pad_s
    if not spec.plates: add(frame(S, db, 'damage'))
    hd = w.section_head(S, db, K('run.result.damage_heading'), form='pill', rail=True)
    if spec.plates: add(w.rule(S, Box(db.x, db.y - 0.5, db.w, 1), name='rule under the pill Damage by weapon'))
    add(hd)
    din = Box(db.x + side, db.y + po + gap_s(S), db.w - 2 * side, db.h - po - 2 * gap_s(S))
    if dmg.h(S, din.w) <= din.h + 0.5:
        if spec.plates or listed: add(dmg.make(S, Box(din.x, din.y, din.w, dmg.h(S, din.w))))
        else:
            add(dmg.make(S, din, fill=True))            # P2C-80 (d): six rows from the box's top to its foot
            rows, air = dmg.spread(S, din.w, din.h)
            how += f', rows plate {rows[0][1]:g} (least {dmg.row_min(S):g}), air {air:.1f}, pitch {rows[0][1] + air:.1f}'
    else:
        def rows(l): l.add(dmg.make(S, Box(0, 0, l.content.w, dmg.h(S, l.content.w))))
        lst, more = rested(S, din, rows, 'damage rows list'); end_tail(lst); tell_not_both(scr, lst); add(noted(lst))       # P2C-147 (j), P2C-161 (d); P2C-193: the tail at the list's end
        how += f', damage rows scroll, {rows_in_view(lst)} of {len(dmg.rows)} in view{grown(lst, more)}'
    # the writer's count (P2C-100 (f)): the boxes' widths, and which words take two lines
    nw = dmg.plan(S, din.w - (bar_room(S) if 'damage rows scroll' in how else 0))[2]
    two = [nm.w.text for _, nm, _, _ in dmg.rows if nm.n(S, nw) > 1]
    ps = [r.parts() for r in gold.lines]; glw = gin.w - lose[0] - max([a.width(S) for _, a in ps if a] + [0]) - S.pad
    gtwo = [lab.w.text for lab, _ in ps if lab.n(S, glw) > 1]
    how += f'; gold box {gb.w:g}, damage box {db.w:g}, name room {nw:g}; names on two lines: {two or "none"}; gold labels on two lines: {gtwo or "none"}'
    spec.__dict__['_laid'] = (how, din)
    return how


def names_ask(S, sp):
    """P2C-100 (e): the panel's width at which the two boxes hold the widest name of the names table on one line
    beside this run's gold lines on one line each."""
    boxes = sp.gold.need_w(S) + 2 * S.pad + S.pad + sp.dmg.need_w(S, widest_name_w(S)) + 2 * (0 if sp.plates else S.pad_s)
    return math.ceil(boxes) + 2 * S.panel_in


def names_least(S, widest, probes, room_w):
    """P2C-105 (a): the least panel width at which every name of the widest run holds on one line, the gold box
    standing at its least (P2C-100 (d), (2): each label in two lines or fewer beside its amount); None where the
    room has no such width. The gold box's least is the widest of the probes', so it is one width whatever the run."""
    iw = room_w - 2 * S.panel_in; side = 0 if widest.plates else S.pad_s
    gls = [gold_least(S, sp.gold) for sp in tuple(probes) + (widest,)]
    if any(g is None for g in gls): return None
    gold = max(math.ceil(2 * (g + 2 * S.pad)) / 2 for g in gls)
    dl = least_w(lambda x: widest.dmg.wraps(S, x) == 0, widest.dmg.need_w(S) - 12, iw)
    if dl is None: return None
    ask = max(math.ceil(2 * (dl + 2 * side)) / 2, damage_pill_w(S))
    pw = gold + S.pad + ask + 2 * S.panel_in
    return pw if pw <= room_w + 0.01 else None


def wide_width(S, spec, room_w, probes=(), names=True, floor=0):
    """The width of a wide results panel: the least width at which the words of its row of buttons are drawn at
    the largest step the room gives, and never less than the stat plates and the two boxes ask; never wider than
    the room. The boxes' ask is read on the widest name of the names table, base, evolved or fused, not on the
    samples' names (P2C-100 (e); names=False: on the samples' own names, and never less than floor). The step is read from the plates as they are drawn (Actions.drawn): the library sets equal widths
    where that costs one step, so the step does not fall evenly as the row narrows, and NEXT LEVEL and CONTINUE do
    not hold their best step at one width: the width is the one where the worst of the probes stands highest, then
    all of them together, then the first probe (the commonest run)."""
    iw = room_w - 2 * S.panel_in; lo = 0
    rows = tuple(probes) or (spec,)         # the width is the probes' alone: one panel per shape and Text size
    for sp in rows:                         # (and so is the boxes' ask: a run of wider names does not widen the panel)
        boxes = sp.gold.need_w(S) + 2 * S.pad + S.pad + sp.dmg.need_w(S) + 2 * (0 if sp.plates else S.pad_s)
        lo = max(lo, boxes, sp.stats_row.need_w(S), names_ask(S, sp) - 2 * S.panel_in if names else 0)
    lo = max(lo, floor - 2 * S.panel_in)    # floor: a least panel width a ruling sets (P2C-105 (a))
    lo = min(iw, math.ceil(2 * lo) / 2 if floor else math.ceil(lo)); d = S.pt(1); best = None
    n = int((iw - lo) / d)
    for k in range(n + 1):
        width = iw if k == n else lo + k * d
        try: steps = tuple(sp.acts.drawn(S, width) for sp in rows); spec.acts.drawn(S, width)
        except LayoutError: continue
        # the lowest worst step; then the lowest steps taken together; then the first probe's (the commonest run)
        key = (max(steps), sum(steps), steps)
        if best is None or key < best[0]: best = (key, width)
        if best[0][0] == 0: break
    if best is None: raise LayoutError(f'results: the row of buttons does not hold in {iw:g} pt')
    return r05(best[1] + 2 * S.panel_in)


def on_field(under, *pieces):
    """The HUD's field elements with `pieces` laid inside the field's own group, last, over the rider and the foes:
    a thing that stands on the field (the revive ring, the safety aura) is ground with it (P2C-161 (b)). The
    HUD's own element is not changed: the group is copied."""
    import copy
    f = copy.copy(under[0]); f['children'] = list(under[0].get('children') or []) + list(pieces)
    return [f] + list(under[1:])


def whole_window(S, e):
    """True where a top-level element covers the whole design window (the tool's test of a ground)."""
    x, y, bw, bh = e['box']
    return x <= 0.01 and y <= 0.01 and x + bw >= S.screen.w - 0.01 and y + bh >= S.screen.h - 0.01


def field(S, hud_state):
    """The settled field with no HUD (P2-14): the HUD's own field elements and nothing else of it."""
    run = list(chrome.hud(S, hud_state))
    under = [e for e in run if str(e.get('name', '')).startswith('the field')]
    if not under: raise LayoutError('dk/hud.py gave no element named "the field ..."; ask the HUD writer')
    return under


def build(S, m, hug=None):
    """hug: None, or (the band, the trial's label rise) where the first count asked the panel to hug (HUG)."""
    st = m['state']
    if st.get('device'): S = S.using(device=st['device'])
    if st.get('widest'): st = widest_run(S, st)
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    scr.add(field(S, st['hud']))
    scr.add(w.dim(S, 'victory'))                            # P2-14: black 50%, the library's named value

    spec = Spec(S, st, 'victory', K('run.victory.title'), main=K(st['main'])); spec.__dict__['hugged'] = hug
    band = hug[0] if hug else 0
    if S.is_upright:
        pw = S.box.w; fixed, gold_h, dmg_h, over = upright_need(S, spec, pw)
        ph = S.box.h - over; level = 0                      # one box whatever was won, also with one weapon (section C, 5)
        pb = Box(S.box.x, S.box.y + over, pw, ph)
    else:
        room = S.box if S.is_phone else S.page
        # one width on a shape whatever was won: read on samples A and C as well as on this moment
        probes = tuple(Spec(S, p, 'victory', K('run.victory.title'), main=K(p['main'])) for p in (A, C))
        pw = wide_width(S, spec, room.w, probes)
        level, _, over = wide_level(S, spec, pw, room.h)
        # one box on a shape and Text size whatever was won (P2C section C, 5): the room's height, so no win moves a button
        ph = room.h - over - band
        pb = Box(r05(S.screen.cx - pw / 2), room.y + over + math.floor(band / 2), pw, ph)
    panel = w.panel(S, pb, head=spec.title, small=spec.small, rule=spec.has_rule(S, level),
                    among=(K('run.victory.title'), K('run.defeat.title')), name='Victory panel')
    scr.add(panel)
    fill_panel(S, scr, panel, spec, level, focus=S.shows_focus)
    if not hug and spec.__dict__.get('hug'): return build(S, m, hug=spec.__dict__['hug'])
    if hug: scr.propose(HUG.format(band=band))

    scr.propose('Victory draws no X. Why: it asks the player to pick one of four ways on; Back goes to MAIN MENU '
                '(LR28), so an X would be a fifth control for the fourth.')
    scr.propose('The panel is one box on a shape and Text size, whatever was won: the room\'s height on the wide shapes, '
                'as on the upright phone. Why: NEXT LEVEL is pressed after every level and must not move with the '
                'things won (the first corrections, section C, 5); the spare goes to the two boxes.')
    scr.propose('Wide shapes: the panel is the least width at which the words of its four buttons stand at the '
                'largest step the screen gives and the two boxes hold the widest name of the names table on one '
                'line (P2C-100 (e)), and no wider; where the boxes ask the whole room (larger Text), the row takes '
                'point 16 as it falls. Why: the words of the actions stay as large as they can, a late run\'s '
                'evolved and fused names stay on one line, and the two boxes do not stretch into empty iron.')
    if S.is_phone and not S.is_upright: scr.propose(NAMES_FIRST_PHONE)
    scr.propose('The damage rows on the iPad and the computer are as high as the weapon\'s name in `name` asks with half '
                'a small pad over and under, where that is more than the painted pitch. Why: the painted names are '
                'smaller than the table\'s `name`; the table decides (point 3).')
    if st.get('detail'):
        scr.propose('The achievement fixture: a clear with no hit taken, so Unscathed: 1 of 1 pays Winged Helm (the strip) '
                    'and Forge Master: 1 of 18 moves. Why: the plan names no fixture; these two show their count on '
                    'Results on change (GAME-PLAN-catalogue.md, Achievements).')
    lay = scr.layout()
    if st.get('fx'): lay['notes'] = list(lay.get('notes', [])) + [m['note']]
    if getattr(scr, 'game_notes', None): lay['notes'] = list(lay.get('notes', [])) + scr.game_notes
    return lay
