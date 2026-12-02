"""Parts that only the Title, the Main menu, the Resume panel and the Abandon confirm use (one writer, four modules).
Not a screen: make.py does not run it.
Rulings, in the order they rule: RULINGS-G2 Part 2 (P2-8, P2-19, P2-26, P2-29, P2-44, P2-45), `part2/menus_a.md`
(title 1 to 11), `part2/prompts.md` (title 12 to 14), `part2/SHARED.md` (S1, S2, S8, S9), G2R-13a, G2R-13 Part 1,
RULINGS-6 Part 0 (TW) and Part 3 (M1 to M15; rules WL, BN, FX, DR), N15.

What is here: the saves the list names; the named values read off the paintings (the library holds every
name now); the owed painting; the rider's layer; the library's lettering at its named width; the rooms of Title and Main
on each shape; the top row (Back, wallet, gear); the Resume card with its gold face; the dark card of N15.
"""
from types import SimpleNamespace
import json
import math
from dk import art, chrome, measure, shapes, strings, widgets as w
from dk.box import Box, r05
from dk.chrome import Els
from dk.el import K, N, F, Words, LayoutError, el, nest, text, part, picture, group, width_of

# ------------------------------------------------------------------ the saves (SCREENS-menus.md lines 456 to 468)
SAVE_A = {'wallet': 1997, 'land': 'LA1', 'level': 4, 'clock': '04:30', 'kept': 266, 'wallet_after': 2263,
          'weapons': [('greatsword', 3), ('spiked_flail', 2), ('fireball', 3), ('longbow', 1), ('frost_horn', 1), ('thunder_bell', 1)],
          'relics': [('relic_fletching', 2), ('relic_barding', 1), ('relic_grimoire', 2), ('relic_whetstone', 1), None, None]}
FX = 'Layout fixture: values not modelled'              # rule FX: the label of a picture that shows a value no save holds
LETTERING_LABEL = ('Title lettering: STAND-IN, the word set by code; the painted lettering is art owed (LR246 (3)) and the kit '
                   'holds no part for it')      # S2, the lead's mail of 1:17 AM; P2C-147 (p): no part exists to name



def kit_file(pid):
    """The picture of a loaded kit part (the `file` of its row in parts/parts.json), for a part worn as a button's
    icon: the tool draws an icon given as a path as that picture. Stops where the kit holds no such part."""
    import os
    kit = json.load(open(os.path.join(os.path.dirname(measure.STYLES_FILE), 'parts', 'parts.json')))
    row = kit.get('parts', kit).get(pid)
    if not isinstance(row, dict) or not row.get('file'): raise LayoutError(f'the kit holds no picture for the part {pid!r} (parts/parts.json)')
    return row['file']


R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 '      # the boards' reference pictures


def ref(sheet): return f'{R6}{sheet} - Clean - 794x1722.webp'


# ------------------------------------------------------------------ named values (P2-8, P2-31, S1, S2)
# The library holds them (dk/README.md sections 0a and 0b; the land column's two since the second stamp, 2:29 AM
# MT, Dec 1): the lettering's widths, the hero's width, the action column, the Resume card's picture, the Resume
# panel's tile, the land column. Each was read off a painting; the sheets are in out/<screen>/look/DIFF.md.
def nv(S, name):
    """A named value of this shape, asked of the library; None where the shape has none."""
    if name == 'lettering_title_w': return S.lettering_title_w
    if name == 'lettering_main_w': return S.lettering_main_w
    if name == 'lettering_main_card_w': return S.lettering_main_card_w or S.lettering_main_w       # P2-45: the sideways phone alone
    if name == 'hero_title_w': return S.hero_title_w or None                                        # S1: iPad, computer: the column's width
    if name == 'action_col_w': return S.action_col_w
    if name == 'card_pic_w': return S.painted('resume_card_art_w')
    if name == 'card_pic_h': return S.painted('resume_card_art_h')
    if name == 'resume_tile': return S.resume_tile
    if name in ('resume_land_w', 'resume_land_pic_min'): return S.painted(name) or None             # title 12 (the library's second stamp, 2:29 AM MT)
    raise LayoutError(f'no named value {name!r}')


RIDER_UP = 0.76         # PROPOSAL: the rider takes this share of the upright phone's width (painted about 300 of 393 pt, UI67-3_m1_c)
RIDER_SHARE = 0.86      # PROPOSAL: the rider takes this share of his region's width on the wide shapes
OWED_WORDS = 'ART OWED: Title painting'       # the words drawn on the placeholder
PAINT_PX = {'upright_phone': '1179 x 2556', 'sideways_phone': '2556 x 1179', 'ipad': '2048 x 1536', 'computer': '1920 x 1080'}
RIDER = {None: 'knight', 'armour_tourney_champion': 'armour_tourney_champion'}     # the cut-out that stands in for each look


# ------------------------------------------------------------------ art
def painting(S, words=None, ghost=None):
    """The Title's painting is owed (no clean plate exists: every `title_*` picture has its buttons painted in).
    The library's placeholder at the true size: the whole picture. `words`: a box where its words stand; None:
    the marked box alone (no free ground holds the words on this view; the measures still name it).
    ghost: the layer's strength where it lies over the run's first frame (title 11): the marked box alone."""
    what = f'ART OWED: Title painting, {PAINT_PX[S.name]} px'
    if words is None or ghost is not None:
        e = w.placeholder(S, S.screen, what, words=False)
    else:
        e = w.placeholder(S, S.screen, what)
        kid = e['children'][0]; kid['text'] = OWED_WORDS            # the size in px is in the element's name and the notes
        kid['box'] = Box(words.x - S.screen.x, words.y - S.screen.y, words.w, words.h).list(); kid.b = words
    if ghost is not None: e['opacity'] = ghost
    return e


def boxes(*things):
    """The boxes of elements, lists of elements and boxes, flat (None left out)."""
    out = []
    for t in things:
        if t is None: continue
        if isinstance(t, Box): out.append(t)
        elif isinstance(t, (list, tuple)): out += boxes(*t)
        elif getattr(t, 'b', None) is not None: out.append(t.b)
    return out


def owed_room(S, R, taken=0, avoid=()):
    """Where the owed painting's words stand: the first of these lines that touches nothing in `avoid` (the boxes
    of the rider, the lettering and what else is drawn over the painting) and holds the words; None where none
    does. Upright phone: the top row at the left of the wallet and the gear (`taken`: their width). Wide shapes:
    the top row over the rider's region at the left of the wallet and the gear, then the foot of the region."""
    lh = S.line_h('small'); need = measure.width(OWED_WORDS, 'small', S.t.fine) + 2 * S.pad_s
    if R.art is None: cands = [Box(R.top.x, R.top.y, max(0, R.top.w - taken - S.pad), R.top.h)]
    else:
        cands = [Box(R.art.x, R.top.y, max(0, R.top.x1 - taken - S.pad - R.art.x), R.top.h),
                 Box(R.art.x, R.page.y1 - lh, R.page.x1 - R.art.x, lh)]
    def hits(a, b): return a.x < b.x1 - 0.01 and b.x < a.x1 - 0.01 and a.y < b.y1 - 0.01 and b.y < a.y1 - 0.01
    for c in cands:
        if c.w >= need and not any(hits(c, a) for a in avoid if a is not None): return c
    return None


RIDER_LEAST = 0.5       # PROPOSAL: under this share of his size on the shape the rider is not made smaller
RIDER_KEEP = 0.75       # PROPOSAL: the upright phone's lettering takes its next form before the rider falls under this share


def rider_room(S, R, els):
    """The rider's room. Wide shapes: his region (R.art_room). Upright phone: what stands free between the
    lettering's foot and the top of the actions `els` (S.pad_s of air at each end)."""
    if R.art is not None: return R.art_room
    y = R.letter.y1 + S.pad_s
    tops = [b.y for b in boxes(els)]
    return Box(R.page.x, y, R.page.w, max(0, (min(tops) if tops else R.col.y1) - S.pad_s - y))


def rider(S, room, look=None, top=False, whole=False):
    """The rider: his own layer over the painting, because Main shows the look that is equipped (M5, M7).
    Stand-in: the catalogue's cut-out of that look (he holds a lance). Owed: the rider with the Greatsword.
    His size on a shape is rider_w()'s; `room` is rider_room()'s.
    Upright phone: he stands whole in the room, centred, and is made smaller where the room is lower than he is,
    as the paintings do (MEASURED on the sheet of the upright Main with a card, UI68-3_m2: the rider about 0.66
    of his size on the Title, his hooves over the card's top; a card never cuts him).
    Wide shapes: centred in his region, or from its top where the region is lower than he is (the doors' row
    under it ends at his left); made smaller only where he would pass the design box's foot (a standing banner).
    Under RIDER_LEAST of his size he is not made smaller: on the upright phone he is then left out (a banner
    over a card, a larger Text size: the painting alone carries the view; a rider cut at the chest by a card
    reads as a fault); on the wide shapes he keeps that size.
    whole=True (P2C-81 (a): the sideways Main, the doors' row under him): the room is all he has, as on the
    upright phone: he stands whole in it, smaller where it is lower than he is, left out under RIDER_LEAST."""
    pid = RIDER[look]; sz = art.info(pid)['size']; shape = sz[0] / sz[1]
    rw = min(rider_w(S, room), room.w); rh = rw / shape
    holds = room.h if (S.is_upright or whole) else max(room.h, S.box.y1 - room.y)
    if (S.is_upright or whole) and holds < RIDER_LEAST * rh - 0.01: return []
    k = max(RIDER_LEAST, min(1.0, holds / rh)) if rh > 0 else 1.0
    rw = r05(rw * k); rh = r05(rw / shape)
    y = room.y if (top or rh > room.h) and rh > room.h - 0.01 else r05(room.cy - rh / 2)
    b = Box(r05(room.cx - rw / 2), y, rw, rh)
    return [picture(b, art.path(pid, S=S, box=b), name=f'rider layer ({pid}; Greatsword rider owed)', fit='contain', bleed=True)]


def rider_h(S, room, look=None):
    """The rider's height at his size on this shape."""
    sz = art.info(RIDER[look])['size']
    return min(rider_w(S, room), room.w) * sz[1] / sz[0]


def rider_w(S, room):
    if S.is_upright: return r05(S.screen.w * RIDER_UP)
    return r05(room.w * RIDER_SHARE)


# ------------------------------------------------------------------ the lettering (TW, M1, S2, title 1, P2-45, P2C-147 (e), (f))
LOGO = K('menu.title.logo')
CREST_OF_WORD = 0.8     # title 1: the crest is about 0.8 of the word's width (MEASURED by the menus_a drafter, UI67-3_m1_c)
RULE_OF_WORD = 0.9      # title 1: the rule about 0.9
WORD_STEP = shapes.DISPLAY_STEPS[1]     # sheet item 106 (P2C-143 (s)): "the word steps down one size": the library's first step of `display`, 0.87


def letter_air(S):
    """PROPOSAL: the air between the crest's foot and the top of the word's capitals, and between their foot and
    the rule's box, where the lettering stands close (half of S.pad_s: 4 pt, 5.5 px)."""
    return r05(S.pad_s / 2)


_REACH = {}


def letter_reach(size):
    """How far the word's letters are drawn under their capitals' foot, in pt at that size: the dark layer under
    the gold (moved down, with half of its stroke) and the shift of that layer's shadow, as shares of the size,
    read from styles.json (the `title` style's treatment); the shadow's blur fades past it and is not counted.
    Round 3, by sight on the iPad at 125% and 150%: the rule's diamond stood in the letters' shadow, because
    letter_air() is the same 4 pt at every size of the word and the letters' reach grows with the word."""
    if 'em' not in _REACH:
        import re
        sj = json.load(open(measure.STYLES_FILE, encoding='utf-8')); tr = sj['treatments'].get(sj['styles']['title'].get('treatment'), {})
        m = re.match(r'\s*\S+\s+([0-9.]+)em', str(tr.get('base_shadow') or ''))
        _REACH['em'] = float(tr.get('base_dy_em') or 0) + float(tr.get('base_stroke_em') or 0) / 2 + (float(m.group(1)) if m else 0.0)
    return _REACH['em'] * size


def forms(S, view='title', card=False):
    """The lettering's give-way order, first to last (PROPOSAL, after P2-45; P2C-147 (e); sheet item 106).
    `full`: the library's lettering whole, with its air (iPad, computer). `crest`: the crest clear above the
    word, the rule close under it (the phones start here). `seal`: the seal alone above the word, without its
    sprigs (P2C-147 (e): where the height does not hold both). In no form does anything of the crest lie behind
    a letter. The Title keeps its crest or its seal on every shape (item 106); on the sideways phone with a
    card its word steps down one size (`crest small`, then `seal small`). Main, where a card stands, may end at
    the word alone (`word`), as P2C-125 accepted it."""
    f = ['crest', 'seal'] if S.is_phone else ['full', 'crest', 'seal']
    if view == 'title' and card and S.is_phone and not S.is_upright: f = ['crest', 'crest small', 'seal small']
    if view == 'main': f.append('word')
    return tuple(f)


def letter_plan(S, form, width):
    """The lettering's parts in a form of forms(), laid by `width` (the view's named width, or its box's where
    that is less; P2C-62 (b): a mark laid by its width). .h its height; .mark 'full', 'crest', 'seal' or 'word';
    .width the width the word is laid by (WORD_STEP of it in a `small` form); .line the word's line. In `crest`
    and `seal`: .mark_h the crest's or the seal's height (the seal alone stands at the small crest's height,
    S.crest_s_h, a named value: PROPOSAL), .word_y the top of the word's line and .rule_y the top of the rule's
    box, from the lettering's top. The parts are laid to the capitals themselves, read from the font (the
    library's w.cap_lift and dk.measure.cap_height): the crest's foot letter_air() over their top, the rule's
    box under their foot by letter_air() or by letter_reach() of the word's size, down to the half point, where
    that is more (the iPad and the upright phone's Title; the diamond's own tip starts about half a point inside
    its box, MEASURED on round 3's pictures); the empty top and foot of the word's line take no height."""
    mark = form.split()[0]; wd = r05(width * WORD_STEP) if form.endswith('small') else width
    line = w.lettering_h(S, alone=True, w=LOGO, width=wd)
    out = SimpleNamespace(form=form, mark=mark, width=wd, line=line, h=line, word_y=0, rule_y=None, mark_h=0)
    if mark == 'word': return out
    if mark == 'full': out.h = w.lettering_h(S, w=LOGO, width=wd); out.word_y = S.crest_h; out.mark_h = S.crest_h; return out
    size = w.mark_size(S, LOGO, wd); cap = measure.cap_height('title', size); lift = w.cap_lift('title', size)
    over = line / 2 - lift - cap / 2; under = line / 2 + lift - cap / 2       # the line's empty top and foot
    a = letter_air(S); out.mark_h = S.crest_h if mark == 'crest' else min(S.crest_h, S.crest_s_h)
    b = max(a, math.floor(letter_reach(size) * 2) / 2)      # PROPOSAL (round 3's cure): the rule's box stands under what the letters draw under their foot, down to the half point       # PROPOSAL (round 3's cure): the rule's box stands clear of what the letters draw under their foot
    out.word_y = r05(out.mark_h + a - over); out.rule_y = r05(out.word_y + line - under + b + 0.249)
    out.h = r05(max(out.rule_y + S.divider_h, out.word_y + line) + 0.249)
    return out


def lettering_h(S, form, width):
    """The height of the lettering in a form of forms(), laid by `width` (letter_plan())."""
    return letter_plan(S, form, width).h


def lettering(S, box, width, form):
    """The lettering (STAND-IN: painted art, LR246 (3), art owed and no kit part; the word is set by code until
    it is painted): a form of forms() at the view's named width (P2-8, P2-29, P2-45), centred at the top of
    `box`. `full` and `word` are the library's w.lettering(); `crest` and `seal` are laid here from the
    library's pieces (w.crest, w.seal with its star, the word by w.lettering(alone=True), w.divider), because
    the library's compact form lays the crest's foot behind the word (P2C-147 (e))."""
    lp = letter_plan(S, form, min(width, box.w) if width else box.w)
    if lp.mark in ('full', 'word'):
        out = w.lettering(S, box, LOGO, width=lp.width, alone=lp.mark == 'word')
        word = out[0] if lp.mark == 'word' else out[1]
    else:
        got = w.lettering(S, Box(box.x, box.y + lp.word_y, box.w, lp.line), LOGO, width=lp.width, alone=True)
        word = got[0]
        if lp.mark == 'crest':
            cw = min(S.crest_w, box.w); mk = w.crest(S, Box(r05(box.cx - cw / 2), box.y, cw, lp.mark_h), 'lettering crest')
        else:
            cw = w.seal_w(lp.mark_h); mk = w.seal(S, Box(r05(box.cx - cw / 2), box.y, cw, lp.mark_h), 'lettering seal')
        dw = min(box.w, max(min(S.crest_w, box.w), got.word_w))
        rule = w.divider(S, Box(r05(box.cx - dw / 2), box.y + lp.rule_y, dw, S.divider_h), name='lettering divider')
        out = Els([mk, word, rule]); out.b = Box(box.x, box.y, box.w, lp.h); out.word_w = got.word_w
    word['note'] = LETTERING_LABEL
    out.form = form; out.plan = lp
    return out


# ------------------------------------------------------------------ the rooms of Title and Main
def rooms(S, view, within=None, *, form=None, band=False, wallet_w=0):
    """The rooms of Title (view='title') and Main ('main') inside `within` (the page, or what a standing banner
    leaves of it): .top the row of Back, wallet and gear; .letter the lettering's box; .lw its width; .col the action
    column; .art the rider's region (None on the upright phone: he stands between the lettering and the actions).
    Upright phone: the lettering under the gear's row, the column at the foot (the thumb). Sideways phone (title
    2): the lettering top left over the column, the rider right, the gear top right. iPad: the lettering centred
    across the top, the column under it at the left. Computer: the lettering over the column at the left.
    band=True (P2-45: the sideways Main with a Resume card): the lettering is the word alone in the band between
    the column and the wallet (`wallet_w`: the wallet's and the gear's width), and the column keeps the whole height.
    form: the lettering's form, forms(S); a view whose column does not hold asks the next.
    P2C-147 (f) (the iPad, where the lettering is centred across the top beside the wallet and the gear): where
    the word's line stands beside the top row, the lettering's box ends S.pad_s before the wallet (the gear on
    the Title), as far from the page's middle at the left, and the word is laid by that width where it is less
    than the named one; the wallet and the gear do not move. .lp is the lettering's plan (letter_plan())."""
    form = form or forms(S, view)[0]
    P = within or S.page; R = SimpleNamespace(page=P, form=form, band=band)
    gear = w.icon_box_side(S, 'gear'); cw = min(P.w, nv(S, 'action_col_w'))
    R.lw = nv(S, 'lettering_title_w' if view == 'title' else 'lettering_main_card_w' if band else 'lettering_main_w')
    # the lettering's box is as wide as: the page (upright phone, iPad), the column (sideways phone, computer), the
    # band between the column and the wallet (P2-45). The mark is laid by the named width, or the box's where less.
    side_w = P.w - cw - S.pad
    bw = P.w if (S.is_upright or S.name == 'ipad') else max(R.lw, side_w - wallet_w - S.pad) if band else cw
    lp = letter_plan(S, form, min(R.lw, bw))
    if S.name == 'ipad' and lp.word_y < gear - 0.01:          # P2C-147 (f)
        clear = 2 * (P.x1 - (wallet_w or gear) - S.pad_s - P.cx)
        if clear < min(R.lw, bw) - 0.01:
            R.named = R.lw; R.lw = max(1, math.floor(clear * 2) / 2); lp = letter_plan(S, form, R.lw)
    lh = lp.h; R.lp = lp
    if S.is_upright:
        R.top = P.top(gear)
        R.letter = Box(P.x, R.top.y1 + S.pad_s, P.w, lh)
        R.col = Box(r05(P.cx - cw / 2), R.letter.y1 + S.pad_s, cw, P.y1 - R.letter.y1 - S.pad_s - S.dock_pad)
        R.art = None
    elif S.is_phone:
        right = Box(P.x + cw + S.pad, P.y, P.w - cw - S.pad, P.h)
        R.top = right.top(gear)
        if band:
            R.letter = Box(right.x, R.top.y + r05((gear - lh) / 2), max(R.lw, right.w - wallet_w - S.pad), lh)
            R.col = P.left(cw)
        else:
            R.letter = Box(P.x, P.y, cw, lh)
            R.col = Box(P.x, R.letter.y1 + S.pad_s, cw, P.y1 - R.letter.y1 - S.pad_s)
        R.art = Box(right.x, R.top.y1 + S.pad_s, S.screen.x1 - right.x, P.y1 - R.top.y1 - S.pad_s)
    elif S.name == 'ipad':
        R.top = P.top(gear); R.letter = P.top(lh)
        y = R.letter.y1 + S.pad
        R.col = Box(P.x, y, cw, P.y1 - y)
        R.art = Box(P.x + cw + S.pad, y, S.screen.x1 - P.x - cw - S.pad, P.y1 - y)
    else:
        R.top = P.top(gear); R.letter = P.left(cw).top(lh)
        y = R.letter.y1 + S.pad
        R.col = Box(P.x, y, cw, P.y1 - y)
        y = R.top.y1 + S.gap
        R.art = Box(P.x + cw + S.pad, y, S.screen.x1 - P.x - cw - S.pad, P.y1 - y)
    R.art_room = None if R.art is None else Box(R.art.x, R.art.y, R.art.w, R.art.h - S.line_h('small') - S.pad_s)   # the owed words' line stays clear
    # T4, T5 (title 2): the stack hangs under the lettering on the sideways phone, the iPad and the computer, as
    # painted; on the upright phone it stands at the foot, where the thumb is.
    R.hang = not S.is_upright
    return R


def column(S, R, h):
    """The box of an action stack `h` high in the column: hung from its top on the wide shapes, at its foot on the
    upright phone. A stack taller than the column takes the whole column (and scrolls)."""
    h = min(h, R.col.h)
    return R.col.top(h) if R.hang else R.col.bottom(h)


def wallet_w(S, amount):
    """The width the wallet's plate takes for this amount (the library's part, asked of it)."""
    e = w.wallet(S, Box(0, 0, S.page.w, w.wallet_h(S)), amount, align='right')
    return S.page.w - min(k.b.x for k in ([e] if not isinstance(e, list) else e))


def top_row(S, row, *, wallet=None, back=False, gear=True, gear_focus=False):
    """Rule WL: the wallet's plate, then the gear, at the top right. M6, S9: the computer's Main draws Back, the
    arrow box, at the top left of the page, in this row. .gear, .back: their boxes; .wallet_x: the wallet's left."""
    gs = w.icon_box_side(S, 'gear'); bs = w.icon_box_side(S, 'back')
    out = Els(); out.gear = Box(row.x1 - gs, row.y, gs, gs); out.back = Box(row.x, row.y, bs, bs) if back else None
    out.wallet_x = out.gear.x
    if back: out.append(w.back(S, out.back))
    if wallet is not None:
        left = (bs + S.gap) if back else 0
        wb = Box(row.x + left, row.y, row.w - left - gs - S.gap, gs)
        e = w.wallet(S, wb, wallet, align='right'); out.append(e)
        out.wallet_x = wb.x1 - wallet_w(S, wallet)
    if gear: out.append(w.icon_box(S, out.gear, 'gear', name='Settings', focus=gear_focus))
    return out


# ------------------------------------------------------------------ words on a disabled plate
_STYLES = json.load(open(measure.STYLES_FILE))
OFF_INK = _STYLES['treatments']['disabled']['color']       # the kit's disabled label colour, as a disabled button's word has it


def off_words(e):
    """The words of `e` as a disabled button's label is drawn: the same face, weight, tracking and size, in the
    kit's disabled label colour, with no filter of their own (a state on the words would darken them twice).
    A layered style (gold, cream, cut-in) cannot take a colour, so the plain style of the same face stands in."""
    st = _STYLES['styles'][e['style']]
    plain = 'fill' not in _STYLES['treatments'][st['treatment']]
    if not plain:
        e['style'] = 'number' if st['font'] == 'display' else 'small'
        if st.get('tracking_em'): e['tracking_em'] = st['tracking_em']
        if st.get('scales') is False: e['scales'] = False
    e['color'] = OFF_INK
    return e


# ------------------------------------------------------------------ the Resume card (Title and Main)
# title 6 pick (1), title 7, P2-8, P2-19. Full form (upright phone, iPad, computer): the picture at the left, RESUME
# in `display2` (upright) or `head`, the three lines in `label`. Compact form (sideways phone): RESUME in `head`,
# the lines in `body`. Under them the build: two rows of six slots with the ranks held as pips inside each slot's
# foot, no names. The face is gold and every word is the dark ink: the kit's `panel.gold` (redraw order 3.7, painted
# for this card: the gold face with its bevel and corner rivets, a nine-slice with its own middle; landed Dec 1,
# 11:50 AM MT by its row in parts/parts.json). Until it landed the card wore `card.frame.gold` filled with `fill.goldleaf`.
CARD_PART = 'panel.gold'


def card_pad(S):
    """From the Resume card's edge to what it holds: the library's rule for the gold frame (G2R-6), and never
    less than the shape's pad."""
    return max(S.pad, w.card_in(S, 'gold'))


def card_side(S):
    """From the gold card's side to what it holds (stamp 24; Project Planner, 12:52 AM and 5:00 AM MT, Dec 2, 2026:
    `panel.gold` has a rivet in each corner and nothing lies on a rivet; the side pad is about 28 pt, the top and
    the foot keep card_pad(), and the build strip is never dropped for a rivet's sake). What the card holds stands
    in the library's room between the left and the right rivets (w.gold_panel_room().upright), a quarter of
    S.pad_s clear of them (w.FRAME_AIR, the library's air inside a band); never less than card_pad(). Where the
    kit's piece is not the cut the rivets were measured on, card_pad()."""
    room = w.gold_panel_room(S, Box(0, 0, 400, 400))
    if not room.rivets: return card_pad(S)
    return max(card_pad(S), r05(room.upright.x + S.pad_s * w.FRAME_AIR + 0.249))


def card_inner(S, box):
    """The room of what a gold card on `box` holds: card_side() in from its sides, card_pad() from its top and foot."""
    side, pad = card_side(S), card_pad(S)
    return Box(box.x + side, box.y + pad, box.w - 2 * side, box.h - 2 * pad)


OWN_LAND = ('P2C-194, own words (Project Planner, 2:57 AM MT, Dec 2, 2026; P2C-71\'s mark): the Resume card shows one saved run and is filled anew '
            'when the run changes, so its land\'s name takes the lines of its own words and no empty line stands under RESUME. The land with '
            'the longest name is counted on each shape and Text size by the writer.')


def card_lines(S, save):
    """RESUME and the three lines of the saved run, each with the key of its value. The land's name takes the lines of
    its own words (OWN_LAND); the level and the saved clock keep the room of their key's longest value."""
    compact = S.is_phone and not S.is_upright
    head = 'display2' if S.is_upright else 'head'; role = 'body' if compact else 'label'
    pitch = dict(pitch=measure_pitch()) if compact else {}
    return [(w.L(K('menu.title.resume'), head), None),
            (w.L(K('menu.resume.land', land=N(save['land'])), role, own_words=True, note=OWN_LAND, **pitch), 'menu.resume.land'),
            (w.L(K('menu.resume.level', level=save['level']), role, **pitch), 'menu.resume.level'),
            (w.L(K('menu.resume.clock', clock=save['clock']), role, **pitch), 'menu.resume.clock')]


def measure_pitch():
    """The pitch of a list of lines (G2R-13 point 10): the library's own number."""
    from dk import shapes
    return shapes.LIST_PITCH


def _line_h(S, ln, key, width):
    """The height of a line: what its words need, or what the longest value of its key needs where that is more
    (another land's name is longer and may take a second line; the box is cut for it now)."""
    if key is None: return ln.h(S, width)
    far = w.L(Words('free', strings.longest(key), what='the longest value of ' + key), ln.role, pitch=ln.pitch)
    return max(ln.h(S, width), far.h(S, width))


def _own_h(S, ln, width):
    """The height the words drawn take at this width (ln.h() counts the longest value of the line's key too)."""
    return w.L(Words('free', ln.w.text, what='the words drawn'), ln.role, pitch=ln.pitch).h(S, width)


def card_strip(S, width):
    """The card's build strip (P2-8): two rows of six, each slot as wide as the card's row gives and never under
    the strip's cell (S.slot_l). STAND-IN: the library's strip_fit() stops at S.slot_l; its answer is widened here
    until the library holds the Resume card's strip. The sideways phone keeps S.slot_l (the compact card: its
    height is the column's)."""
    fit = w.strip_fit(S, width, 6)
    if fit.ok and fit.slot >= S.slot_l - 0.01 and not (S.is_phone and not S.is_upright):
        fit.slot = max(fit.slot, math.floor((width - fit.gap * 5) / 6 * 2) / 2); fit.w = 6 * fit.slot + 5 * fit.gap
    return fit


GIVES = (0, 1, 2)       # P2C-153 (b): the Resume card whole; without its two rows of build slots; without them and the land's picture


def card_plan(S, width, save, give=0):
    """The Resume card's parts at this width: .h its height, .head the height of the picture and the words, .fit
    the strip's slots, .pic the picture's size.
    give (P2C-153 (b): on the Title and on Main, where the column does not hold at a Text size on a shape, the
    card gives way before anything scrolls): 1: its two rows of build slots leave; 2: then the land's picture;
    its lines stay (they take the picture's width). The build is shown whole in the Resume panel, one press on."""
    iw = width - 2 * card_side(S)
    pw, ph = (nv(S, 'card_pic_w'), nv(S, 'card_pic_h')) if give < 2 else (0, 0)
    tw = iw - pw - S.pad if pw else iw
    fit = sh = None
    if give < 1:
        fit = card_strip(S, iw)
        sh = w.build_strip_h(S, iw, save['weapons'] + save['relics'], cols=6, fit=fit)
    def plan(ws):
        hs = [_own_h(S, ln, lw) if ln.own.get('own_words') else _line_h(S, ln, key, lw) for (ln, key), lw in zip(card_lines(S, save), ws)]
        head = max(ph, r05(sum(hs) + 0.249))
        return SimpleNamespace(h=r05(2 * card_pad(S) + head + ((S.pad_s + sh) if sh else 0) + 0.249), head=head, hs=hs, fit=fit, sh=sh,
                               pic=(pw, ph), tw=tw, tws=ws, give=give)
    # The lines' rooms (stamp 24: nothing lies on a rivet). A line whose rows meet a rivet's rows ends before the right
    # rivets (card_side()); a line that stands clear under the upper rivets and over the lower ones runs on to the
    # card's pad, on the rail between them (the library's room .across). Where that does not hold for every line
    # after RESUME, all keep the narrow room.
    n = len(card_lines(S, save)); cp = plan([tw] * n); wide = tw + card_side(S) - card_pad(S)
    if wide > tw + 0.01:
        tr = plan([tw] + [wide] * (n - 1))
        rv = w.gold_panel_rivets(S, Box(0, 0, width, tr.h))
        y = r05(card_pad(S) + tr.head / 2 - sum(tr.hs) / 2) + tr.hs[0]          # as resume_card() lays them; half a point kept for its rounding
        if rv and y >= rv[1].y1 + 0.5 and y + sum(tr.hs[1:]) <= rv[3].y - 0.5: cp = tr
    return cp


def resume_card(S, box, save, plan, *, focus=False, state=None):
    """The Resume card: the one gold card that leads the view. The whole card is the thing tapped; it opens the
    Resume panel. The picture (point 29's tile at the painted size), RESUME, the land, the level, the saved clock,
    then the build strip."""
    inner = card_inner(S, box)
    hb, sb = inner.cut_top(plan.head, S.pad_s) if plan.sh else (inner.top(plan.head), None)
    pw, ph = plan.pic; kids = []
    tb = Box(hb.x + ((pw + S.pad) if pw else 0), hb.y, plan.tw, hb.h)
    if pw:
        pb = Box(hb.x, r05(hb.cy - ph / 2), pw, ph)
        kids.append(w.tile(S, pb, art.path(save['land'], S=S, box=pb), tapped=False, fit='cover', label=f'Resume card picture, {save["land"]}'))
    y = r05(tb.cy - sum(plan.hs) / 2); words = []
    for i, ((ln, _), h) in enumerate(zip(card_lines(S, save), plan.hs)):
        # the land's name takes the lines of its own words (OWN_LAND; this replaces the lead's word of 9:31 PM MT, Dec 1, a room
        # cut for the longest land's name with the name at its foot): the three lines read as one block under RESUME
        e = ln.make(S, Box(tb.x, y, plan.tws[i], h), on='parchment', name=f'Resume card line {i + 1}'); y += h
        if state == 'disabled': off_words(e); e['state'] = 'disabled'      # a disabled control's words: the tool judges them as its label
        words.append(e)
    strip = [w.build_strip(S, sb.top(plan.sh), save['weapons'] + save['relics'], cols=6, fit=plan.fit, name='Resume card build')] if plan.sh else []
    over = words if state == 'disabled' else []       # the kit's filter takes a disabled plate's children: its words lie over it
    w.gold_panel_check(S, box, kids + words + strip, 'Resume card')       # the library's stop line: a child's box on a rivet's box (stamp 24)
    e = el(box, 'Resume card', role='row', part=CARD_PART, state=state, focus=focus,
           children=kids + ([] if over else words) + strip)
    if plan.give:
        e['note'] = ('P2C-153 (b): the column does not hold at this Text size on this shape, so the card stands without its two rows of '
                     'build slots' + (' and without the land\'s picture' if plan.give > 1 else '') + '; its lines stay. The build is whole in the Resume panel.')
    if over: e = group(box, [e] + over, 'Resume card, disabled')
    e.inner = inner
    return e


# ------------------------------------------------------------------ the card of a run this build cannot read
DEAD_MARK = 'arrow'      # the icon in the card's open mark: Back's arrow turned round (parts/icons.json)
DEAD_WHY = ('The card of a saved run this build cannot read (N15, LR390) is the dark card frame, as high as its words '
            'need: RESUME, under it the warning icon with the one reason line, and at its right end the kit\'s small '
            'icon box (the one Close wears) with Back\'s arrow turned round. No land, level, clock or build; no gold, '
            'no glow. Why the icon box: it is the kit\'s one part that is only ever pressed (gear, Back, Close), so the '
            'dark card reads as a way in and not as a notice; the whole card is the touch space and opens the panel.')


DEAD_LINES = 4          # P2C-191 (c): the reason may take this many lines beside its icon
DEAD_TRACE = []         # where the icon moved to the heading line, for the writer's count (read by no screen)


def _dead_lines(S, tw):
    """The card's heading and its reason in a text column `tw` wide, and whether the icon stands in the heading line.
    P2C-191 (c), which ends P2C-190 (e) and completes P2C-186 (f) (form (B), ruled on sight at 6:01 PM MT, Dec 1): where the reason
    would take more than DEAD_LINES lines beside the `warning` icon, the icon stands at the head of the heading line,
    before the heading's word, and the reason takes the column's full measure. Where it takes four lines or fewer
    nothing changes. Why not the icon in the reason's first line, as P2C-186 (f) (1) words it: the text tools lay an
    icon beside wrapped words in a column of its own and hold no first line shorter than the rest."""
    role = 'display2' if S.is_upright else 'head'
    note = w.L(K('menu.resume.incompatible'), 'body', tone='bold', icon='warning', lines=8)
    if note.need(S, tw) <= DEAD_LINES: return w.L(K('menu.title.resume'), role), note, False
    full = w.L(K('menu.resume.incompatible'), 'body', tone='bold', lines=8)
    DEAD_TRACE.append((S.name, S.text_scale, tw, note.need(S, tw), full.need(S, tw)))
    return w.L(K('menu.title.resume'), role, icon='warning'), full, True


def dead_card_h(S, width):
    """The height of the card of a run this build cannot read, at `width`: as high as its words need (N15 (4))."""
    tw = width - 2 * card_pad(S) - S.pad - S.icon
    head, note, _ = _dead_lines(S, tw)
    return r05(2 * card_pad(S) + max(S.icon, head.h(S, tw) + r05(S.pad_s / 2) + note.h(S, tw)) + 0.249)


def dead_card(S, box, *, focus=False):
    """N15: in the Resume card's place, a dark card that can be pressed and can take the focus; it opens the panel
    of LR390. RESUME, the warning icon with menu.resume.incompatible, and the open mark at the right end. It holds
    its content by the card's pad (the dark frame has no rivets; the gold card's sides stand further in since
    stamp 24, card_side()). The icon stands before the
    reason, or before the heading's word where the reason is long (_dead_lines())."""
    inner = box.inset(card_pad(S))
    mb, tb = inner.cut_right(S.icon, S.pad)
    mb = mb.centre(S.icon, S.icon)
    head, note, moved = _dead_lines(S, tb.w)
    hh, nh = head.h(S, tb.w), note.h(S, tb.w); gap = r05(S.pad_s / 2)
    y = r05(tb.cy - (hh + gap + nh) / 2)
    kids = [head.make(S, Box(tb.x, y, tb.w, hh), name='Resume card, unreadable run, heading'),
            note.make(S, Box(tb.x, y + hh + gap, tb.w, nh), name='Resume card, unreadable run, reason line'),
            el(mb, 'Resume card, unreadable run, open mark', part='button.iconbox', icon=w.icon_id(DEAD_MARK), icon_h=r05(mb.h / 2))]
    if moved:
        kids[0]['note'] = (kids[0].get('note', '') + ' P2C-191 (c): beside its icon the reason would take more than '
                         f'{DEAD_LINES} lines here, so the `warning` icon stands before the heading\'s word and the reason takes the card\'s full measure.').strip()
    e = el(box, 'Resume card, unreadable run', role='row', part='card.frame.dark', focus=focus, children=kids)
    e.inner = inner
    return e


# ------------------------------------------------------------------ a gold face where the library has none yet
def gold_button(S, box, words, kind, **kw):
    """A button with the gold face of P2-26 where its kind is iron by the table (`second2`: LEVEL SELECT where no
    card stands): the library's gold=True (`button.gold`)."""
    return w.button(S, box, words, kind, gold=True, **kw)


# ------------------------------------------------------------------ the column: its rows, the lettering's form, the scroll
def arrange(S, view, within, plan, *, band=False, wallet=0, card=False, gives=None):
    """The rooms and the rows of a view. plan(width, give) gives the rows of the column: (name, height, gap
    before, make(box)); give is the Resume card's step of GIVES (card_plan()).
    What gives way, in this order, before the column scrolls:
    1. the lettering, by forms() (PROPOSAL, after P2-45's reasoning: the lettering is the one thing on the page
       that is not pressed); on the upright phone it also gives way before the rider, whole between it and the
       actions, falls under RIDER_KEEP of his size (PROPOSAL);
    2. card=True (a Resume card stands), P2C-153 (b): the card's two rows of build slots, then the land's
       picture, the lettering's forms tried again at each step.
    gives: False where the card has nothing to give (the dark card of a run that cannot be read: no slots, no
    picture); None: as `card`.
    A view whose rows hold at no step keeps the last and its column scrolls (.scrolls). .give the card's step."""
    fs = ('word',) if band else forms(S, view, card)
    for give in (GIVES if (card if gives is None else gives) else GIVES[:1]):
        held = None
        for form in fs:
            R = rooms(S, view, within, form=form, band=band, wallet_w=wallet)
            rows = plan(R.col.w, give); total = sum(h + g for _, h, g, _ in rows)
            R.rows, R.total, R.scrolls, R.give = rows, total, total > R.col.h + 0.01, give
            if R.scrolls: continue
            held = R                              # the last form that holds: the least lettering, the most rider
            if R.art is not None: return R
            free = R.col.y1 - total - R.letter.y1 - 2 * S.pad_s          # the upright phone: what the lettering and the actions leave the rider
            if free >= RIDER_KEEP * rider_h(S, R.page) - 0.01: return R
        if held is not None: return held
    return R


FORM_WORDS = {'full': 'whole, with its air', 'crest': 'with the crest clear above the word and the rule close under it',
              'seal': 'with the seal alone above the word, without its sprigs (P2C-147 (e))',
              'crest small': 'with its crest and the word one size down (sheet item 106)',
              'seal small': 'with the seal alone above the word (P2C-147 (e)) and the word one size down (sheet item 106)',
              'word': 'as the word alone'}
GIVE_WORDS = {1: 'P2C-153 (b), as ruled: the column does not hold at this Text size on this shape with the Resume card whole, so the card '
                 'stands without its two rows of build slots; the land\'s picture and the lines stay. The build is shown whole in the '
                 'Resume panel, one press on.',
              2: 'P2C-153 (b), as ruled: the column does not hold at this Text size on this shape with the Resume card whole, nor without '
                 'its build slots, so the card stands without its two rows of build slots and without the land\'s picture; its lines stay. '
                 'The build is shown whole in the Resume panel, one press on.'}


def cut_words(col):
    """The proposal of a list whose window's foot was moved (P2C-147 (j))."""
    nm, shown, h = col.cut
    return (f'P2C-147 (j), as ruled: at rest the window\'s foot would cut `{nm}` showing {shown:g} of its {h:g} pt, under a third, so the '
            f'window\'s foot stands {col.foot_up:g} pt higher and shows nothing of it; the scroll bar says the list goes on.')


CUT_SHARE = 1 / 3       # P2C-147 (j): at rest the thing cut by a list's foot shows this share of its height or more, or nothing


def stack(S, R, plan, *, show=(), name='action column'):
    """Lay the rows of R (arrange()) in the column: hung or at the foot where they hold, in a list that scrolls
    where they do not (SCREENS-menus.md line 495; the rows keep their sizes). show: the names of rows the scroll
    brings into view (the one in focus). .els the elements, .cells the rows' boxes by name, .top the stack's top.
    P2C-147 (j): where the list scrolls, the row its window's foot cuts at rest shows a third of its height or
    more, or nothing: where it would show less, the window's foot moves up to the foot of the row before it
    (.cut: the row, what it showed, its height; .foot_up: by how much the foot moved). .rest: where the list
    scrolls, each row at its rest: (name, the pt of its height in the window, its height)."""
    out = SimpleNamespace(els=[], cells={}, scrolls=R.scrolls, cut=None, foot_up=0, rest=())

    def lay(rows, x, y, width, sink, whole=False):
        boxes = {}
        for nm, h, gap, make in rows:
            y += gap
            if whole: y = math.ceil(y - 0.01)      # in a scrolling window each row starts on a whole point, so a row
            b = Box(x, y, width, h); boxes[nm] = b; y += h           # cut by the window is drawn at its full height
            made = make(b)
            if isinstance(made, tuple): made, more = made; boxes.update(more)
            sink(made)
        return boxes

    if not R.scrolls:
        cb = column(S, R, R.total)
        out.cells = lay(R.rows, cb.x, cb.y, cb.w, out.els.append); out.top = cb.y
        return out

    def window(box):
        lst = w.Scroll(S, box, ring=True, name=name)        # ring=True: the window keeps a focus ring's reach free
        rows = plan(lst.content.w, R.give)
        cells = lay(rows, 0, 0, lst.content.w, lst.add, whole=True)
        for nm in show:
            if nm in cells: lst.reveal(cells[nm])
        return lst, rows, cells

    box = R.col
    for _ in range(4):                            # a shorter window may rest elsewhere (the row in focus): look again
        lst, rows, cells = window(box)
        H = lst.settle().h                        # P2C-193 (ab) (1): the window fixes its own foot first (the sliver rule, stamp 23); the third counts in what remains
        names = [nm for nm, _, _, _ in rows]; up = 0
        for i, nm in enumerate(names):            # the row the window's foot cuts, in the window's own space
            top = lst.ring + cells[nm].y - lst.offset; foot = top + cells[nm].h
            if top < H - 0.01 and foot > H + 0.01:
                shown = H - top
                if shown < CUT_SHARE * cells[nm].h - 0.01 and i > 0:
                    prev = cells[names[i - 1]]
                    up = H - (prev.y1 + 2 * lst.ring - lst.offset)          # the window ends the ring's reach under the row before
                    if not 0 < up < H: up = 0
                    elif out.cut is None: out.cut = (nm, r05(shown), cells[nm].h)
                break
        if not up: break
        out.foot_up = r05(out.foot_up + up + lst.rise); box = Box(box.x, box.y, box.w, H - up)
    seen = []                                     # .rest: each row at the list's rest: (name, pt of it in the window, its height)
    for nm in names:
        top = lst.ring + cells[nm].y - lst.offset
        seen.append((nm, r05(max(0, min(lst.window.h, top + cells[nm].h) - max(0, top))), cells[nm].h))
    out.rest = tuple(seen)
    out.cells = {k: Box(R.col.x + lst.ring + b.x, R.col.y + lst.ring + b.y - lst.offset, b.w, b.h) for k, b in cells.items()}
    out.els = [lst]; out.top = R.col.y; out.window = lst.window
    return out


def hero(S, box, words, **kw):
    """The Title's own hero (S1, title 4): RIDE and MAIN MENU, as wide as painted where a painting stands, else
    the column's width; centred in its row."""
    hw = min(box.w, nv(S, 'hero_title_w') or box.w)
    return w.button(S, box.centre(w=hw), words, 'hero_title', **kw)


def hero_h(S): return S.kind_h('hero_title')
