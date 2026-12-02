"""Codex: Bestiary (list/screens_menus.json `codex_bestiary`): the 176 bodies by land, and one body opened.

Plan: SCREENS-menus.md 31-32, 234-254, 484, 504, 564, 587; GAME-PLAN-text.md (the `menu.codex.` keys). Rulings:
RULINGS-6 Part 3 (WL, FX, M67 to M71); G19 (the land row is one row that scrolls sideways); RULINGS-G2 G2R-13 Part 1
and Part 2 (P2-13, P2-31, P2-52, P2-55; SHARED N9; `codex_bestiary Q2, Q7, Q8` in part2/menus_c.md).
Count:  python3 make.py codex_bestiary --text-scale all --no-render

The views:
  grid     the land row; under it the grid's panel, the met count on a pill astride its top rail (N9); the bodies
           as picture tiles. A land chosen: that land's page (its painting, its name, its rule, its 22 bodies, a
           met body named). iPad and computer (M69, Q8): three columns, and the body chosen stands at the right.
  entry    phones: a full view under the Codex's own header and tabs (M69, M71). The painted upright form: the
           picture tile over the text panel (head: seal, name, rule; the land and SLAIN; the lore; the rule, the
           attacks; the class plate under them). Sideways phone: the picture at the left, the text at the right.
           A lord: the name panel and three phase cards (one under the other; side by side on the sideways phone);
           in each he fills his scene, the land's painting scaled with him (P2C-97 (f)). The class words of every
           entry, the eight lords' too, are read from the enemy's data by one rule (P2C-97 (h)).

STAND-IN after the kit switch of Dec 1 (P2C-147 (p); each names its part; the list is look/RULES.md, Stand-ins):
- a picture tile that is not the well's shape (the upright phone's whole-width tile, `w.tile(whole=True)`; a lord's
  phase tiles; a named tile on the upright land page): its rim and ground are drawn by the library's code in the
  colours of `well.art` until `well.art` is painted as a nine-slice (kit order 1.13; the kit's `tile.art` is a
  test pair today; P2C-116 (e)). The notes on those tiles are the library's (dk/tiles.py).
- lore of a lord and of a body with no `bestiary.` key: read from the plan's files as fixture words (F), each with
  its file and line. No part: keys the text tools builder owes (P2C-143 (c), item 78).
Ended by the switch: the grid's tiles (`well.art`, `well.art.chosen`, `well.art.locked`, `icon.padlock`), the
attack plates (`plate.row`), the lit chip's glow at the row's edge (the window is wider by the glow, P2C-128 (c)).
"""
import math

from dk import art, strings, tiles, widgets as w
from dk.box import Box
from dk.shapes import r05
from dk.el import F, K, N, caps, el, nest, num, part

from . import _codex as cx

ID = 'codex_bestiary'
TITLE = 'Codex: Bestiary'
SHEETS = ['UI78', 'UI43']

BODIES = cx.ids(prefix='enemy_')                    # the 176 bodies in the catalogue's order, 22 a land
LANDS = strings.names.of('land')
TOTAL = len(BODIES)

SLOTS = 15                          # SCREENS-menus.md 484: the grid keeps 15 slots in view
COLS = 3                            # upright phone (MEASURED on UI78-3_m1 take 2); iPad and computer (Q8)
COLS_WIDE = (5, 12)                 # sideways phone: five columns as painted (UI78-4), or as many more as keep SLOTS whole in view
PHASE_HIGH = 190 / 360              # P2C-97 (f): a lord's scene on the upright phone, its height as a share of its width (read by eye off UI43-3 m5: about 360 by 190 pt)
CUT = 0.4                           # PROPOSAL: the share of a row asked for at the window's top in `grid_scrolled`; cx.settle() then takes the nearest place where the top's cut falls between two rows or in a tile's rim (P2C-186 (b))
PICTURE = 0.4                       # PROPOSAL: the entry's picture tile is this share of the entry's height (painted about 0.45 on UI43-3_m2)
EASE = 0.25                         # PROPOSAL: how much of its height a land page's painting may give or take so that the page's last row stands by P2C-161 (d)
GAPS_KEEP = 1 / 3                   # PROPOSAL: what each gap above a land page's tiles keeps of itself where the gaps give so that the first row of tiles shows a third (the lead's mail of 10:02 PM MT, Dec 1, names no floor)
PAINTING = (0.4, 0.6)               # PROPOSAL: a land page's painting: this share of the window's height over its words, and beside them
LORE_W = 312                        # SCREENS-menus.md 504: the lore block is 312 pt wide, with room for eight lines
LORE_LINES = 8
PHASES_W = 0.6                      # sideways phone, a lord: the three phase cards' share of the width (MEASURED on UI43-4_m5: the tiles span 640 of the 1040 px between the page's rims, 0.61); at 0.6 the longest attack's name holds two lines under a tile at 100%

# A lord's three phases: the picture of each (the lord's own, then `.phase2`, `.phase3`); the attacks each names are
# P2C-61 (d)'s, read by cx.lord_phases() from the text tool (each phase the first card of its fight order that no
# earlier phase used; Phase III the signature as well where that is another card). Nothing of it is typed here.
PHASE_ART = ('', '.phase2', '.phase3')
LORDS = [i for i in cx.ids('enemy_') if cx.lord_phases(i)]
assert len(LORDS) == 8 and all(len(cx.lord_phases(i)) == len(PHASE_ART) for i in LORDS), LORDS
# The teaching enemies of a land's rule (SCREENS-menus.md 241): their entries name the rule.
RULE_BODIES = {'LA2': ('enemy_la2_briar_thrall', 'enemy_la2_thorn_archer', 'enemy_la2_bramble_pod')}

HOUND = 'enemy_la1_gargoyle_hound'; THRALL = 'enemy_la2_briar_thrall'
VANE = 'enemy_la1_castellan_vane'; CAPTAIN = 'enemy_la1_ironclad_captain'

REFS = dict({'grid': cx.R6 % ('UI78-3_m1 take 2', '852x1846')},             # the boards' painted pictures
            **{mid: cx.R5 % f'UI43-3_m{n}' for n, mid in enumerate(('entry', 'land_page', 'land_rule_entry', 'lord_entry', 'elite_entry'), 2)})


def moments():
    def m(mid, entry, note, **state):
        fx = f' {cx.FX}: {state["fx"]}.' if state.get('fx') else ''
        return {'id': mid, 'entry': entry, 'note': note + fx, 'state': dict({'save': 'A', 'land': None, 'also': ()}, **state)}
    return cx.with_refs([
        m('grid', 'UI78-1 to UI78-4', 'Save A: 5 of 176 met, the land row starts at All lands; unmet bodies are dark shapes with a padlock. '
          'iPad and computer: the first body met stands beside the grid.'),
        m('entry', 'UI43-1 to UI43-4 m2', 'Gargoyle Hound opened: portrait, lore first, SLAIN with a dash (no save holds a tally: rule FX), '
          'LIGHT, HIT and RUN at the foot.', open=HOUND, view='entry'),
        m('land_page', 'UI43-1 to UI43-4 m3', 'Blackwood Weald chosen in the land row: its page names its rule (LAND RULE, Briar Snags) '
          'over its 22 bodies.', land='LA2', also=RULE_BODIES['LA2'], open=THRALL,
          fx='the three teaching enemies of the Weald are met, the count is a dash'),
        m('land_rule_entry', 'UI43-1 to UI43-4 m4', 'Briar Thrall opened: its entry names the land rule it teaches.', open=THRALL, view='entry',
          also=RULE_BODIES['LA2'], fx='the three teaching enemies of the Weald are met, the count is a dash'),
        m('lord_entry', 'UI43-1 to UI43-4 m5', 'Castellan Vane opened after he has fallen: his three phases, each with its picture and its attacks.',
          open=VANE, view='entry', also=(VANE,), fx='Castellan Vane has fallen, the count is a dash'),
        m('elite_entry', 'UI43-1 to UI43-4 m6', 'Ironclad Captain opened in a save that has killed him: lore, his two attacks, ELITE, HEAVY, WALK.',
          open=CAPTAIN, view='entry', also=(CAPTAIN,), fx='the Ironclad Captain has been killed, the count is a dash'),
        m('grid_scrolled', 'never drawn (SCREENS-menus.md 587)', 'Save A, the grid about three rows down: the scroll bar has moved; the top of the window falls between two rows or in a tile\'s rim (P2C-186 (b)).', rows_down=3),
        m('land_filter_selected', 'never drawn', 'Save A, Borderland Keep chosen in the land row: the grid shows that land\'s page.', land='LA1'),
        m('focus_cell', 'never drawn', 'Save A, a controller in use: the focus ring on the last cell of the first row, where a press to the right stays (the focus clamps at the grid\'s edge).',
          focus='row_end', device='pad'),
    ], REFS)


# ------------------------------------------------------------------ what a save has met, what an entry says
def met_of(st):
    return set(cx.SAVES[st['save']]['met']) | set(st.get('also') or ())


def count_words(st):
    n = cx.dash('the met count') if st.get('fx') else num(len(met_of(st)))
    return K('menu.codex.bestiary_count', met=n, met_total=num(TOTAL))


def listed(st):
    return [b for b in BODIES if not st['land'] or cx.row(b)['land'] == st['land']]


def facts(body):
    """What an entry says, read from the plan: the land, the lore and where it stands, the three class words."""
    r = cx.row(body); shown = r['shown name']; out = dict(land=r['land'], kind=r['kind and role'], classes=None, lore=None)
    if out['kind'] == 'Lord':
        d = cx.lord(shown)
        cl, at = cx.lord_classes(shown)         # P2C-97 (h): one rule from the enemy's data, for all eight lords
        out.update(lore=F(d['lore'], f'lore, ENEMIES-lords.md line {d["lore_line"]}'), classes=tuple(c.upper() for c in cl), class_lines=at, lord=d)
    elif f'bestiary.{body}.lore' in strings.keys():
        out.update(lore=K(f'bestiary.{body}.lore'))
    else:
        d = cx.roster(shown)
        out.update(lore=F(d['lore'], f'lore, ENEMIES-rosters.md line {d["lore_line"]}'),
                   classes=tuple(d[k].upper() for k in ('health', 'damage', 'speed')))
    for c in out['classes'] or ():
        if c not in strings.values('class_caps'): raise ValueError(f'{body}: {c} is not a class word of the text file')
    return out


def rule_keys(land):
    """(the rule's name, the rule's sentence) by key, or None for a land with no local rule."""
    k = f'menu.codex.rule_{land.lower()}'; t = f'run.hud.land_rule_{land.lower()}'
    return (K(k), K(t)) if k in strings.keys() and t in strings.keys() else None


# ------------------------------------------------------------------ the land row
def land_items():
    return [K('menu.codex.filter_all')] + [N(l) for l in LANDS]


# ------------------------------------------------------------------ small parts
class Stack:
    """Blocks one under the other, planned before they are laid: each (height, make(box), gap under it). gk: what
    at_rest() grew the gaps of the list the blocks stand in (P2C-161 (d) (2), P2C-186 (b)); 1 is as written."""
    def __init__(self, S, width, gk=1.0): self.S, self.w, self.items, self.gk = S, width, [], gk

    def put(self, h, make, gap=None): self.items.append((h, make, cx._r05((self.S.pad_s if gap is None else gap) * self.gk)))

    def line(self, ln, name, gap=None, align='center'):
        self.put(ln.h(self.S, self.w), lambda b: ln.make(self.S, b, align=align, name=name), gap)

    def h(self): return sum(h + g for h, _, g in self.items) - (self.items[-1][2] if self.items else 0)

    def gaps(self): return [g for _, _, g in self.items[:-1]]

    def set_gaps(self, gs): self.items[:-1] = [(h, make, g) for (h, make, _), g in zip(self.items[:-1], gs)]

    def lay(self, box):
        out = []; y = box.y
        for h, make, g in self.items: out.append(make(Box(box.x, y, box.w, h))); y += h + g
        return out


def land_name(land): return K('menu.map.land_name', land_caps=caps(N(land)))


def _picture(S, box, item, *, name, cover=False):
    """A picture in a tile that is only looked at (point 29), as large as its box lets the kit's well be."""
    return w.tile(S, box, cx.art_path(item, S=S, box=tiles.pic_box(S, box)), tapped=False, fit='cover' if cover else 'contain', label=name)


# Q7 (P2-55): where each land's painting has its open ground, as a share of the painting's height over its foot,
# and the spot of the painting kept in view. MEASURED by eye on art/cache/LA1.webp to LA8.webp (640 by 360): the
# open ground lies in the middle of every painting; walls, roots and rails stand in the lower quarter (a third on
# the Scorched Wastes' and the Ashen Bastion's). The body's foot stands just over them.
STAND = {'LA1': 0.25, 'LA2': 0.28, 'LA3': 0.25, 'LA4': 0.3, 'LA5': 0.25, 'LA6': 0.32, 'LA7': 0.25, 'LA8': 0.25}
BACK_AT = [0.5, 0.55]


def _body_picture(S, box, body, land, *, name, whole=False):
    """Q7 (P2-55): an opened body standing on its land's painting, both in one tile that is only looked at.
    whole (P2C-97 (g)): the tile takes its whole box, wider than the kit's well: the library's picture tile with no
    words (the fourteenth stamp). STAND-IN (K, P2C-116 (e)): its rim and ground are drawn by code in the colours of
    `well.art` until `well.art` is painted as a nine-slice (kit order 1.13; the kit's `tile.art` is a test pair)."""
    if whole:
        return w.tile(S, box, cx.art_path(body), whole=True, back=cx.art_path(land, S=S, box=box), stand=STAND[land], back_anchor=BACK_AT,
                      tapped=False, label=name)
    return w.tile(S, box, cx.art_path(body), back=cx.art_path(land), stand=STAND[land], back_anchor=BACK_AT, tapped=False, label=name)


# ------------------------------------------------------------------ the grid
def grid_plan(S, width, height, n):
    """The opening grid's tiles. Upright phone, iPad, computer: COLS columns. Sideways phone: five columns as
    painted where SLOTS slots then stand whole in view; else the fewest columns that keep them in view (the kit's
    tile is near square, so five columns show one row and a half there)."""
    if S.is_upright or not S.is_phone: return w.tile_grid(S, width, n, cols=COLS)
    plan = None
    for cols in range(COLS_WIDE[0], COLS_WIDE[1] + 1):
        nxt = w.tile_grid(S, width, n, cols=cols)
        if nxt.tile_h < S.row_min: break
        plan = nxt
        if plan.rows_in(height) * cols >= SLOTS: break
    return plan


def page_plan(S, width, names):
    """A land page's tiles, a met body's name under its picture, inside the rim (third list, 19 (a)). The grid's
    own columns where every name holds; else fewer; else wide tiles, the name at the picture's right, in two
    columns, then one (the give-way order at a larger Text size)."""
    first = COLS if (S.is_upright or not S.is_phone) else COLS_WIDE[0]
    for cols in range(first, 1, -1):
        try: return w.tile_grid(S, width, len(names), cols=cols, names=names, name_at='under')
        except cx.LayoutError: pass
    for cols in (2, 1):
        try: return w.tile_grid(S, width, len(names), cols=cols, names=names, name_at='right')
        except cx.LayoutError:
            if cols == 1: raise


def page_head(S, col, land, window, ease=0.0, bare=False, centre=False):
    """A land page's head, in the grid's list: the land's painting in a framed tile; the land's name as a head
    with its rule; LAND RULE between two rules; the rule's name; its sentence. The painting stands over the words;
    on the sideways phone beside them. bare: the head is its words alone (grid(), the order of 10:50 PM MT).
    centre: the head alone stands in the window, centred on its height, the tiles under the foot (the same mail)."""
    beside = S.is_phone and not S.is_upright; rk = rule_keys(land); name = N(land).text
    th = math.floor(window * PAINTING[1 if beside else 0] + (max(0.0, ease) if beside else ease)); tw = w.well_w(S, th)     # ease: the points at_rest() has the painting give or take (P2C-161 (d): what is left); beside the words it is the gaps that give
    if tw > col.w: tw = col.w; th = math.floor(tw / w.WELL_ASPECT)
    ww = col.w - tw - S.pad if beside else col.w
    st = Stack(S, ww); hd = w.head_h(S, ww, land_name(land), form='bare', seal=False)
    st.put(hd.h, lambda b: w.head(S, b, land_name(land), form='bare', seal=False, name='land name'))
    if rk:
        st.put(w.strip_h(S), lambda b: w.section_head(S, b, K('menu.codex.rule_heading'), form='rules', name='land rule heading'), gap=0)
        st.line(w.L(rk[0], 'head', tone='gold', lines=2), 'land rule name', gap=S.pad_s / 2)
        st.line(w.L(rk[1], 'body', tone='bold', lines=6), 'land rule words')
    else:
        # P2C-43 (e): a land with no rule of its own (the Keep) draws no LAND RULE head and no rule name; its lesson stands in their place
        st.line(cx.LL(K(f'menu.codex.lesson_{land.lower()}'), 'body', tone='bold', lines=6), 'land lesson')
    if beside:
        lift = S.pad_s / 2                                               # a head's capitals stand a little over its line box
        # The lead's mail of 10:02 PM MT, Dec 1 (PROPOSAL of Project Planner): where the words stand as high as the
        # window and no tile shows a third at rest, the gaps above the tiles take what is left, so that the first
        # row of tiles shows a third and no bare band lies under the words. The gaps: those between the words'
        # blocks and the one over the tiles. Each gives the same share, to the half point, and keeps GAPS_KEEP of
        # itself or more; .gaps_give is the most they give in all (at_rest()'s ease).
        gs = st.gaps() + [S.pad]; G = sum(gs)
        col.lst.gaps_give = math.floor(G * (1 - GAPS_KEEP) * 2) / 2
        e = min(-ease, col.lst.gaps_give) if ease < 0 else 0.0
        if e and G:
            ng = [math.floor(g * (1 - e / G) * 2) / 2 for g in gs]; i = max(range(len(gs)), key=lambda j: gs[j]); ng[i] += (G - e) - sum(ng)
            st.set_gaps(ng[:-1]); gs = ng
        bh = max(th, lift + st.h()); lst = col.lst; r = 0 if getattr(lst, '_in', False) else lst.ring
        if centre: col.y = max(0.0, cx._r05((lst.b.h - bh) / 2) - r)     # as much bare ground over the head as under it
        col.put(bh, lambda b: [_picture(S, b.left(tw).top(th), land, name=f'{name} painting', cover=True),
                               st.lay(Box(b.x + tw + S.pad, b.y + lift, ww, st.h()))], gap=gs[-1])
        if centre: col.y = max(col.y, lst.b.h + S.pad - r)                # the first row of tiles begins a pad under the foot: nothing of it, and no light of a lit tile, in the window
    elif bare:
        lift = S.pad_s / 2                                               # a head's capitals stand a little over its line box
        col.put(lift + st.h(), lambda b: st.lay(Box(b.x, b.y + lift, b.w, st.h())), gap=S.pad)
    else:
        col.put(th, lambda b: _picture(S, b.centre(w=tw), land, name=f'{name} painting', cover=True), gap=S.pad_s)
        col.put(st.h(), st.lay, gap=S.pad)


def grid(S, box, st, *, selected=None):
    """The grid's panel, the met count on a pill astride its top rail (N9): the bodies as picture tiles, an unmet
    body its silhouette with the padlock at the foot's centre (point 30, P2-13); a land chosen: its page."""
    pb, pill = cx.rail(S, box, count_words(st)); panel = w.panel(S, pb, name='grid panel')
    bodies = listed(st); met = met_of(st); land = st['land']; at = {}; mode = {}

    def fill(lst):
        cw = lst.content.w; col = cx.Col(S, lst)
        if land:
            page_head(S, col, land, cx.lay_h(lst), cx.ease(lst), **mode)
            plan = page_plan(S, cw, [N(b) if b in met else None for b in bodies])
        else: plan = grid_plan(S, cw, cx.lay_h(lst), len(bodies))
        top = col.y; more = cx.gap(lst, plan.gap) - plan.gap             # P2C-161 (d) (2): the rows' gaps grow, up to twice, where whole rows then fill the window (a picture tile keeps the kit's shape)
        for i, (cell, body) in enumerate(zip(plan.cells(Box(0, top, cw, 0)), bodies)):
            cell = Box(cell.x, cell.y + (i // plan.cols) * more, cell.w, cell.h)
            ok = body in met; at[body] = cell
            lst.add(plan.tile(cell, cx.art_path(body, S=S, box=cell), name=N(body) if (land and ok) else None, selected=body == selected,
                              focus=st.get('focus') == 'row_end' and i == plan.cols - 1, locked=None if ok else 'unknown',
                              label=N(body).text if ok else f'unmet {body}'))
        most = max(0, lst.height() - lst.b.h); c = at.get(selected)
        if st.get('rows_down'): lst.offset = min(most, top + st['rows_down'] * (plan.cell_h + plan.gap + more) - plan.cell_h * CUT)
        elif land and st.get('view') != 'entry': pass                    # a land just chosen: its page from the top (the painting, the rule), whatever stands beside it
        elif c is not None: lst.keep = (c.y, c.y1)                       # settle(): the list takes the shortest move from its first place to one where the chosen body is whole in view
    inner = cx.inner(panel, pill)
    beside = S.is_phone and not S.is_upright

    def rest():
        e = 0 if not land or mode.get('bare') else (lambda lst: getattr(lst, 'gaps_give', 0)) if beside else math.floor(inner.h * PAINTING[0] * EASE)
        return cx.at_rest(S, inner, fill, ring=True, name='bodies', ease=e)

    def shows(lst):                                                       # the first row of tiles is in view at the list's first place: by a third or more, as at_rest() leaves a cut tile (or as it falls, where a tile is higher than the window)
        c = at[bodies[0]]; return c.y + lst.ring < cx.win_h(lst) - 0.05       # the cell's box is the plan's, in the content's space; the window's height as the library settles it
    lst = rest()
    if land and bodies and not shows(lst):
        # The lead's order of 10:50 PM MT, Dec 1 (PROPOSAL of Project Planner, for P2C-193), for a land page's head at
        # the list's first place. The painting over the words (upright phone, iPad, computer): (a) the painting gives
        # a quarter (at_rest()'s ease, above); (b) where that brings no third of the first row of tiles into view, the
        # painting is not drawn and the head is its words alone, if the first row then shows a third or more; (c)
        # else as it was. The painting beside the words (sideways phone; it frees no height): the head alone in the
        # window stands, centred on the window's height, so that no bare band lies under the words; where a list so
        # laid finds no place for a top clear of letters, it is left as it was. .head says which was taken.
        mode.update(centre=True) if beside else mode.update(bare=True)
        alt = rest()
        if (alt.settled[1] != 'no place found') if beside else shows(alt): lst = alt; lst.head = 'centred' if beside else 'words alone'
        else: mode.clear(); lst = rest(); lst.head = 'as it was'
    out = [panel, lst]
    return out + [pill] if pill is not None else out


# ------------------------------------------------------------------ the entry
def _class_lines(cl):
    return [cx.LL(K(f'menu.codex.{k}', class_caps=v), 'small', tone='bold', lines=2) for k, v in zip(('health', 'damage', 'speed'), cl)]


def _classes_plan(S, width, cl):
    """The class words' plate: three cells side by side where each word fits its cell, else one under the other."""
    ls = _class_lines(cl); cw = (width - 2 * S.pad_s) / 3 - 2 * S.pad_s
    across = all(x.word_fits(S, cw) for x in ls)
    if across: return ls, True, max(x.h(S, cw) for x in ls) + 2 * S.pad_s
    return ls, False, sum(x.h(S, width - 4 * S.pad_s) for x in ls) + 2 * S.pad_s + 2 * (S.pad_s / 2)


def classes(S, box, cl):
    """HEALTH, DAMAGE and SPEED with their class words: one plate, a rule between the cells (the kit's stat plate,
    each cell one line of words by key, `small` Bold)."""
    ls, across, _ = _classes_plan(S, box.w, cl); inner = box.inset(S.pad_s); kids = []
    if across:
        for i, (c, ln) in enumerate(zip(inner.across([None] * 3, 0), ls)):
            e = ln.make(S, c.inset(S.pad_s, 0), align='center', name=f'class {i + 1}'); e.pop('valign', None)     # centred in the plate
            kids.append(e)
            if i: kids.append(w.rule(S, Box(c.x - 0.5, inner.y + inner.h * 0.15, 1, inner.h * 0.7), across=False, name=f'class rule {i}'))
    else:
        y = inner.y
        for i, ln in enumerate(ls):
            h = ln.h(S, inner.w - 2 * S.pad_s)
            kids.append(ln.make(S, Box(inner.x + S.pad_s, y, inner.w - 2 * S.pad_s, h), align='center', name=f'class {i + 1}')); y += h + S.pad_s / 2
    g = part(box, 'plate.stat', name='classes', role='read')
    return nest(g, kids)


def _plate(S, box, name, kids): return el(box, name, role='read', part='plate.row', children=kids)


def rule_plate(S, st, land):
    """`land_rule_entry`: one plate row, LAND RULE on the gold badge and the rule's name beside it; the rule's
    sentence under the plate."""
    rk = rule_keys(land)
    if not rk: return
    bw = w._badge_w(S, K('menu.codex.rule_heading'), gold=True); nw = st.w - 2 * w.row_side(S) - bw - S.pad
    name = w.L(rk[0], 'name', lines=3); full = st.w - 2 * w.row_side(S)
    # give-way: the name under the badge where a word of ANY land's rule name does not hold beside it: one form for a
    # shape and a Text size, never by the land (PART2-CORRECTIONS-1 section C)
    beside = all(w.L(rule_keys(x)[0], 'name', lines=3).word_fits(S, nw) for x in LANDS if rule_keys(x))
    h = 2 * w.row_in(S) + (max(w.badge_h(S), name.h(S, nw)) if beside else w.badge_h(S) + S.pad_s / 2 + name.h(S, full))

    def make(b):
        c = b.inset(w.row_side(S), w.row_in(S))
        if beside:
            kids = [w.badge(S, c.left(bw), K('menu.codex.rule_heading'), gold=True, valign='center', name='land rule heading'),
                    name.make(S, c.right(nw), name='land rule name')]
        else:
            bh = w.badge_h(S); nb = Box(c.x, c.y + bh + S.pad_s / 2, c.w, c.h - bh - S.pad_s / 2)
            kids = [w.badge(S, Box(c.x + (c.w - bw) / 2, c.y, bw, bh), K('menu.codex.rule_heading'), gold=True, valign='center', name='land rule heading'),
                    name.make(S, nb, align='center', name='land rule name')]
        return _plate(S, b, 'land rule', kids)
    st.put(h, make, gap=S.pad_s / 2)
    st.line(w.L(rk[1], 'body', lines=6), 'land rule words', gap=S.pad)


def attack_plates(S, st, names):
    """A named elite's attacks under the ATTACKS head (P2C-43 (d)), by their names in the lead's table
    (cx.attacks): iron plates that are read, not pressed; side
    by side where the longest name holds in half the room on two lines at most, else one under the other."""
    ls = [(x, cx.LL(K('menu.codex.attack_name', attack=x), 'body', tone='bold', lines=3)) for x in names]; n = len(ls)
    st.put(w.strip_h(S), lambda b: w.section_head(S, b, K('menu.codex.attacks'), form='rules', name='attacks heading'), gap=S.pad_s / 2)   # P2C-43 (d)
    cw = (st.w - S.gap * (n - 1)) / n; iw = cw - 2 * w.row_side(S)
    # side by side, as painted, where every word of the longest attack's name holds in half the room and the name takes
    # two lines at most there (LL counts the key's longest value, so the answer is one for a shape and a Text size)
    across = all(x.word_fits(S, iw) and x.n(S, iw) <= 2 for _, x in ls)
    if across:
        h = max(S.row_h, 2 * w.row_in(S) + max(x.h(S, iw) for _, x in ls))

        def one(c, t, x):
            e = x.make(S, c.inset(w.row_side(S), w.row_in(S)), align='center', name=f'attack {t} words'); e.pop('valign', None)   # a short name centred on its plate
            return _plate(S, c, f'attack {t}', [e])
        st.put(h, lambda b: [one(c, t, x) for c, (t, x) in zip(b.across([None] * n, S.gap), ls)], gap=S.pad)
    else:
        iw = st.w - 2 * w.row_side(S)
        for i, (t, x) in enumerate(ls):
            st.put(max(S.row_h, 2 * w.row_in(S) + x.h(S, iw)), lambda b, x=x, t=t: _plate(S, b, f'attack {t}', [x.make(S, b.inset(w.row_side(S), w.row_in(S)), align='center', name=f'attack {t} words')]),
                   gap=S.gap if i < n - 1 else S.pad)


def entry_words(S, st, body, d):
    """The text panel's blocks under its head, centred, in the painted order: the land in capitals with the tally
    beside it; the lore; the land rule a teaching body names; a named elite's attacks; the class plate."""
    land = w.L(land_name(d['land']), 'section', lines=2); slain = cx.LL(K('menu.codex.slain', count=cx.dash('a slain tally')), 'small', tone='bold')
    lw, sw = land.width(S), slain.width(S)
    if lw + S.pad + sw <= st.w:
        h = max(land.h(S, lw), slain.h(S, sw)); x0 = (st.w - lw - S.pad - sw) / 2
        st.put(h, lambda b: [land.make(S, Box(b.x + x0, b.y, lw, h), name='land'), slain.make(S, Box(b.x + x0 + lw + S.pad, b.y, sw, h), name='slain')])
    else:
        st.line(land, 'land', gap=S.pad_s / 2); st.line(slain, 'slain')
    if d['lore'] is not None: st.line(w.L(d['lore'], 'body', lines=2 * LORE_LINES), 'lore', gap=S.pad)
    if body in RULE_BODIES.get(d['land'], ()): rule_plate(S, st, d['land'])
    if d['kind'] == 'Named elite':
        attack_plates(S, st, [n for n, _ in cx.attacks(body)])
    if d['classes']: st.put(_classes_plan(S, st.w, d['classes'])[2], lambda b: classes(S, b, d['classes']))


def words_panel(S, x, y, width, body, d, *, height=None, gk=1.0):
    """The text panel with its head (point 20: the seal astride the top edge, the name, the rule with a diamond).
    height=None: as high as its words, for a list that scrolls as a whole; it returns (elements, the height taken
    from y, the seal's lap included). height given (sideways phone): the panel fills it and its words scroll."""
    iw = width - 2 * S.panel_in; title = K('menu.codex.entry_name', item_caps=caps(N(body))); over = w.head_h(S, iw, title).over   # P2C-43 (c)
    if height is not None:
        p = w.panel(S, Box(x, y + over, width, height - over), head=title, name='entry panel')

        def fill(lst):
            st = Stack(S, lst.content.w, gk=lst.gk); entry_words(S, st, body, d); lst.add(st.lay(Box(0, 0, st.w, st.h())))
        return [p, cx.at_rest(S, p.inner, fill, name='entry words')], height
    st = Stack(S, iw, gk=gk); entry_words(S, st, body, d)
    probe = w.panel(S, Box(x, y + over, width, S.page.h), head=title, name='entry panel'); top = probe.inner.y - probe.b.y
    ph = top + st.h() + S.panel_in
    p = w.panel(S, Box(x, y + over, width, ph), head=title, name='entry panel')
    return [p] + st.lay(Box(p.inner.x, p.inner.y, iw, st.h())), over + ph


class Roomy(cx.LL):
    """An attack's name in a phase's tile. Every tile's words have one height, that of the fullest phase any lord
    has with each name in the room of the key's longest value, so the tiles take one form and one size whichever
    lord is opened and the phase heads stand at one height. Own words (cx.OWN, the lead's ruling C of 2:57 AM MT,
    Dec 2): a name with another under it takes the lines of its own words (.lead = True; before, the longest
    name's second line stood empty between `Banner Reversal` and `Last Gate`); the last name of a tile keeps the
    room that is left (`times` names' rooms and what the names over it gave up: .before), and the spare room lies
    under it (the words stand at their room's top: cx.LL.make)."""
    times = 1; lead = False; before = ()

    def full_h(self, S, width): return cx.LL.h(self, S, width)

    def own_h(self, S, width):
        return S.line_h(self.role, max(1, cx.lines_of(S, self.w, self.role, self.room(S, width), self._st())), self.pitch or 1.2)

    def h(self, S, width):
        if self.lead: return self.own_h(S, width)
        return self.times * self.full_h(S, width) + sum(e.full_h(S, width) - e.own_h(S, width) for e in self.before)

    def make(self, S, box, on='dark', align='left', name=None):
        e = super().make(S, box, on=on, align=align, name=name)
        if self.lead: e['own_words'] = True; e['note'] = cx.OWN        # P2C-71's mark: this box is as high as its own words; the tile's words keep the room of the longest values (the last name's box)
        return e


def scenes(S, width, cards):
    """Wide scenes one under the other, the words under each scene inside the rim (the upright phone's form).
    P2C-97 (f): the scene is PHASE_HIGH of its width high (190 for each 360). PROPOSAL: the scene is the painting's
    own box, the box the lord is sized in, not the tile with its words: the tile is as much higher as its words ask,
    and the scene keeps its height at every Text size. (Before: the tile was 190 for 360 and the words took the
    painting down to 107, 94 and 81.5 pt at the three Text sizes.)"""
    n = len(cards); lines = [ls for _, ls, _ in cards]; high = round(width * PHASE_HIGH); a, ls, land = cards[0]
    for _ in range(8):                  # a higher tile has a wider rim line: until the scene stands at its height
        plan = w.tile_grid(S, width, n, cols=1, lines=lines, name_at='under', high=high, tapped=False)
        e = plan.tile(plan.cells(Box(0, 0, width, 0))[0], a, lines=ls, back=cx.art_path(land), stand=STAND[land], back_anchor=BACK_AT, label='scene')
        want = round(e.back.w * PHASE_HIGH)
        if e.back.h + 0.5 >= want: break
        high = math.ceil(plan.tile_h + want - e.back.h)
    return plan


def phase_plan(S, width, body, d, across, high=None):
    """A lord's three phases as picture tiles, each with the phase's own picture, `Phase {n} of 3` in `small`, gold,
    over the attacks it brings in `name`. across: tall tiles side by side, raised to `high` (the room's height) where
    they are lower, so the scene fills the tile as painted (they fall to wide tiles where a word does not hold: the
    library's rule 25 (c2)); else one under the other: on the upright phone a wide scene with the
    words under it; on the iPad and the computer wide tiles, the picture at the left, which take the upright phone's form
    where the words do not hold beside the picture.
    The words' room is that of the fullest phase any lord has (two attacks, each name with the room of the key's
    longest value), so the tiles take one form and one size on a shape at a Text size whichever lord is opened
    (PART2-CORRECTIONS-1 section C)."""
    cards = []; phases = cx.lord_phases(body); most = max(len(x) for b in LORDS for x in cx.lord_phases(b))
    for i, (suffix, names) in enumerate(zip(PHASE_ART, phases)):
        ls = [cx.LL(K('menu.codex.phases', phase=num(i + 1), phases=num(len(phases))), 'small', tone='gold', lines=2)]
        for k, x in enumerate(names):                                   # P2C-43 (d), P2C-61 (d); three lines: the longest attack's name in a tall tile of the sideways phone
            ln = Roomy(K('menu.codex.attack_name', attack=x), 'name', tone='plain', lines=3)
            if k == len(names) - 1: ln.times = most - len(names) + 1; ln.before = tuple(e for e in ls if isinstance(e, Roomy))
            else: ln.lead = True
            ls.append(ln)
        cards.append((cx.art_path(body + suffix), ls, cx.row(body)['land']))
    n = len(cards); lines = [ls for _, ls, _ in cards]
    if across:
        plan = w.tile_grid(S, width, n, cols=n, lines=lines, name_at='under', tall=True, tapped=False)
        if high and plan.tall and plan.tile_h + 0.5 < high:
            plan = w.tile_grid(S, width, n, cols=n, lines=lines, name_at='under', tall=True, tapped=False, high=high)
    elif S.is_phone:                                                     # upright phone, as painted (UI43-3 m5): three wide scenes one under the other, the words under each scene
        plan = scenes(S, width, cards)
    else:
        try: plan = w.tile_grid(S, width, n, cols=1, lines=lines, name_at='right', tapped=False)
        except cx.LayoutError: plan = scenes(S, width, cards)            # give-way: the words under the picture, the upright phone's form
    if not (across and plan.tall):                                       # tiles one under the other: each tile's own words stand at their room's middle or foot (the heads are not side by side); the tile's size is the same either way
        for ls in lines:
            for ln in ls:
                if isinstance(ln, Roomy): ln.times = 1
    return plan, cards


# P2C-97 (f): a lord fills his scene on every shape. He is drawn at LORD_HIGH of the scene's height or LORD_WIDE of
# its width, whichever binds; the land's painting behind him is scaled with him and cut by the scene's box, his
# feet on its ground.
LORD_HIGH = 0.8
LORD_WIDE = 0.92
LORD_FOOT = 0.1                     # PROPOSAL: his feet stand this share of the scene's height over its foot where the painting's ground reaches so low; else on the ground line, higher


def lord_scene(S, e, art_path, land):
    """P2C-97 (f) on one phase tile the library laid by Q7 (painting to the rim, the body whole over the ground line).
    The body is laid again at min(LORD_HIGH of the scene's height, LORD_WIDE of its width), centred. The painting is
    scaled by one factor for the three phases of a shape (how much a body bound by the scene's height grows over
    Q7's: LORD_HIGH of the scene over Q7's room; never under 1), about the spot of its ground under his feet, and
    cut by the scene's box (`crop`). The feet stand LORD_FOOT of the scene over its foot where the scaled painting
    still covers the scene with its ground spot there; else the painting is laid at its own top edge and the feet
    stand on its ground line, a little higher: the feet are on the ground before they are at a fixed height.
    The three phases stand on one line. (For lifting into the library: the tile form helper is told.)"""
    bk, old = e.back, e.body; o = e.b
    kid = {k.get('name'): k for k in e.kids()}; title = next(n for n in kid if n.endswith(' painting'))[:-len(' painting')]
    paint, body = kid[f'{title} painting'], kid[f'{title} picture']
    pw, ph = cx.art_px(art_path)
    k = min(LORD_HIGH * bk.h / ph, LORD_WIDE * bk.w / pw); bw, bh = r05(pw * k), r05(ph * k)
    # the painting as Q7 laid it: cover, BACK_AT kept in view; its ground line under the old body's foot
    P = cx.art_px(paint['picture']); s0 = max(bk.w / P[0], bk.h / P[1])            # pt for each px of the painting's file
    dx = (P[0] - bk.w / s0) * BACK_AT[0]; dy = (P[1] - bk.h / s0) * BACK_AT[1]
    fx = dx + (bk.w / 2) / s0; fy = dy + (old.y1 - bk.y) / s0                 # the ground spot under his feet, px of the file
    room_h = old.y1 - (bk.y + S.pad_s / 2)                                         # Q7's room for a body, by height
    z = max(1.0, LORD_HIGH * bk.h / room_h); s1 = s0 * z
    vw, vh = bk.w / s1, bk.h / s1                                                  # the piece of the painting the scene shows, px
    x = min(max(0.0, fx - (bk.w / 2) / s1), P[0] - vw)
    y = min(max(0.0, fy - (1 - LORD_FOOT) * bk.h / s1), P[1] - vh)
    feet = bk.y + (fy - y) * s1                                                    # where the ground spot lies now
    feet = min(max(feet, bk.y + bh + S.pad_s / 2), bk.y1)                          # the head keeps the least air under the rim
    nb = Box(r05(bk.cx - bw / 2), r05(feet - bh), bw, bh)
    big = cx.art_path(land, S=S, box=Box(0, 0, P[0] * s1, P[1] * s1))      # enough pixels for the scaled painting (RULINGS-5 L14)
    q = cx.art_px(big)[0] / P[0]
    paint['picture'] = big; paint['crop'] = [round(x * q, 1), round(y * q, 1), round(vw * q, 1), round(vh * q, 1)]; paint.pop('anchor', None)
    body['box'] = [r05(nb.x - o.x), r05(nb.y - o.y), nb.w, nb.h]; body.b = nb; e.body = nb
    return e


def phase_cards(S, plan, cards, box):
    # Q7 (P2-55) on a phase's tile too, as painted (UI43-4 m5): the lord stands on his land's painting; P2C-97 (f): he fills the scene
    return [lord_scene(S, plan.tile(cell, a, lines=ls, back=cx.art_path(land), stand=STAND[land], back_anchor=BACK_AT, label=f'phase {i + 1}'), a, land)
            for i, (cell, (a, ls, land)) in enumerate(zip(plan.cells(box), cards))]


def entry(S, box, body, st):
    """One body opened (the views are described in the module's head)."""
    d = facts(body); name = N(body).text; lord = body in LORDS
    if S.is_phone and not S.is_upright:                                  # sideways phone: picture, or the three phases, at the left
        if lord:
            lb, rb = box.across([math.floor(box.w * PHASES_W), None], S.pad)
            plan, cards = phase_plan(S, lb.w, body, d['lord'], True)
            left = [cx.at_rest(S, lb, lambda lst: lst.add(phase_cards(S, *phase_plan(S, lst.content.w, body, d['lord'], True, high=cx.lay_h(lst)), Box(0, 0, lst.content.w, 0))), name='phases', give=0)]
        else:
            lb, rb = box.across([min(w.well_w(S, box.h), math.floor(box.w * 0.5)), None], S.pad)
            left = [_body_picture(S, lb, body, d['land'], name=f'{name} picture')]
        els, _ = words_panel(S, rb.x, rb.y, rb.w, body, d, height=rb.h)
        return left + els

    def fill(lst):
        cw = lst.content.w; y = 0
        if not lord:
            th = math.floor(box.h * PICTURE)
            tw = cw if S.is_phone else min(cw, w.well_w(S, th))        # P2C-97 (g): upright phone, the column's whole width at the built height, the body fitted in it
            lst.add(_body_picture(S, Box((cw - tw) / 2, 0, tw, th), body, d['land'], name=f'{name} picture', whole=S.is_phone))
            y = th + cx.gap(lst, S.pad_s)
        els, h = words_panel(S, 0, y, cw, body, d, gk=lst.gk); lst.add(els); y += h + cx.gap(lst, S.gap)      # the gaps between the blocks grow where a line of words is cut at the foot (P2C-186 (b))
        if lord:
            plan, cards = phase_plan(S, cw, body, d['lord'], False)
            lst.add(phase_cards(S, plan, cards, Box(0, y, cw, 0)))
    return [cx.at_rest(S, box, fill, name='entry', give=0)]


# ------------------------------------------------------------------ the screen
def grid_w(S):
    """iPad and computer (Q8): the grid's panel as wide as three columns at the painted cell pitch ask
    (S.painted('codex_cell_pitch'): 186 pt on UI78-2_m1, 349 px on UI78-1_m1), with the list's ring room and scroll
    bar and the panel's inset. The entry takes the rest of the row."""
    return COLS * S.painted('codex_cell_pitch') - S.gap + 2 * w.ring_reach(S) + S.scroll_w + S.pad_s + 2 * S.panel_in


def build(S, m):
    st = m['state']; save = cx.SAVES[st['save']]
    if st.get('device') and S.is_touch: S = S.using(device=st['device'])
    full = S.is_phone and st.get('view') == 'entry'         # M69: on a phone an entry is a full view
    scr, room = cx.shell(S, f'{TITLE}, {m["id"]}', ID, cx.BESTIARY, save['wallet'])
    met = met_of(st)
    if full:
        scr.add(entry(S, room, st['open'], st))
    else:
        items = land_items(); sel_land = 0 if not st['land'] else 1 + LANDS.index(st['land'])
        cb, rest = room.cut_top(w.chips_h(S, items, room.w, wrap=False), S.gap)
        scr.add(w.chips(S, cb, items, sel_land, wrap=False, name='land chips'))          # G19: one row that scrolls sideways
        if S.is_phone:
            scr.add(grid(S, rest, st))
        else:                                               # M69, Q8: iPad and computer, the entry at the grid's right
            shown = st.get('open') or next(b for b in listed(st) if b in met)
            gb, eb = rest.across([grid_w(S), None], S.pad)
            scr.add(grid(S, gb, st, selected=shown))
            scr.add(entry(S, eb, shown, st))

    scr.propose('The land row stands under the tabs across the whole width on every shape, outside the grid\'s panel; it is one row '
                'that scrolls sideways (G19), the chosen chip brought into view and a chip cut at the row\'s end to show there are more.')
    scr.propose('Sideways phone: the grid takes the fewest columns that keep 15 slots whole in view (SCREENS-menus.md 484), five at '
                'the least. The painted five by three does not hold: the kit\'s tile is near square, so five columns show one row and a half.')
    scr.propose('All lands is one grid of the 176 bodies in the catalogue\'s order with no land headings; a land chosen in the row '
                'shows that land\'s page in the grid\'s place: its painting, its name, its rule, then its 22 bodies, each met body named '
                'under its picture inside the rim.')
    scr.propose(f'The entry\'s picture tile takes {PICTURE:g} of the entry\'s height on the upright phone, the iPad and the computer, and the '
                'entry scrolls as a whole where its words ask more; on the sideways phone the picture is as high as the room and the '
                'text panel\'s words scroll.')
    scr.propose('SLAIN shows a dash: no checked save holds a tally (rule FX).')
    scr.propose('A named elite\'s attacks stand under the ATTACKS head on two iron row plates that are read, not pressed: side by side '
                'where the longest attack\'s name holds in half the room on two lines at most, else one under the other; one answer for a shape '
                'and a Text size.')
    scr.propose('A lord has no portrait tile: his name panel, then his three phases as picture tiles, each with its own picture, '
                'Phase n of 3 and the attacks it brings; the class plate stands inside the name panel. Upright phone: a phase is a wide '
                'scene with its words under it; the scene itself (the painting\'s box) is 190 high for 360 wide as painted (UI43-3 m5), so '
                'the tile is higher by its words; the entry scrolls. In every scene the lord stands at 0.8 of its height or 0.92 of its '
                'width, the land\'s painting scaled with him, his feet on its ground (P2C-97 (f)). Sideways phone: three '
                'tall tiles on 0.6 of the width (painted 0.61), as high as their room, the three phase heads at one height.')
    return scr.layout()
