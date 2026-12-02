"""Campaign ending (list id campaign_ending; SCREENS-menus.md lines 40, 507, 535, 567; RULINGS-6 M76, M77; LR103;
RULINGS-G2 Part 2: P2-51, SHARED S1 and S2, blocks `campaign_ending 1` to `4`).
After the Gryphon reveal and before the Credits: `DUSK KNIGHT` over the painting of the knight at dawn, and
`CONTINUE`. No prose: the ending's words are Brandon's to give (M76). The lettering and the button are set by code;
nothing is painted for words (M77). A reveal: no wallet (rule WL), no header bar, no Back arrow (P2-51).
Run:  python3 make.py campaign_ending --text-scale all
"""
from dk import chrome, widgets as w
from dk.box import Box
from dk.chrome import Screen
from dk.el import K, LayoutError

ID = 'campaign_ending'
TITLE = 'Campaign ending'
SHEETS = ['UI46']                   # Round 5 UI46-1 to UI46-4, moment 4 (the list's `earlier`); Round 6 drew none

# The painting is owed (art/ART-INDEX.md, `No art exists at all`, item 7): one clean plate per shape, no word on it.
PAINTING = {'upright_phone': '1179 x 2556', 'sideways_phone': '2556 x 1179', 'ipad': '2048 x 1536', 'computer': '1920 x 1080'}

# P2C-62 (h), P2C-96 (d), P2C-147 (o): the page's riveted frame, the library's `w.page_frame`, iPad and computer.
RISE = 0        # plates CONTINUE stands above the page's foot inside the frame. P2C-162 (a): none; it ends the second half of P2C-62 (h).
                # MEASURED on UI46-1 and UI46-2 m4, Dec 1, 1:10 PM MT: the painted plate's foot stands at about 1030 of
                # 1080 px and about 735 of 768 pt; the composed one at 1032 and 729, inside the frame's rails already.

def moments():
    return [{'id': 'ending', 'entry': 'Final lord beaten (or Main, View victory): Victory, NEXT, Mount won (Gryphon), CONTINUE',
             'state': {},
             'note': 'DUSK KNIGHT over the painting and CONTINUE; no prose (M76); no Back arrow (P2-51): Escape, B and the '
                     'device\'s Back return to that Victory with the ending still owed. Lettering: set by code (M1). '
                     'The painting is owed: a marked placeholder at the whole picture (the knight mounted at dawn, '
                     'clean, no word on it)'}]


def lettering_width(S, room_w):
    """S2: the Title's lettering width where the view holds it, else the Main's. Returns (width, which)."""
    tw = S.lettering_title_w
    if tw <= room_w + 0.01: return tw, 'Title'
    return min(S.lettering_main_w, room_w), 'Main menu'


def lettering_h(S, width):
    """The height the lettering takes at its named width (P2C-62 (b): its line follows the mark's size)."""
    return w.lettering_h(S, w=K('menu.ending.title'), width=width)


def lettering(S, top, width):
    """The game's name at the top of `top`, centred, laid to its named width `width` (S2; P2C-62 (a), (b)): a mark,
    the word set at the size that makes it that wide; the crest and the rule laid to the word; it does not grow
    with Text size."""
    return w.lettering(S, top.top(lettering_h(S, width)), K('menu.ending.title'), width=width)


def build(S, m):
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    scr.add(w.backdrop(S, owed='the Ending painting'))        # its true size: the whole picture, PAINTING[S.name] px; the same marked ground the Credits' finale stands on
    fr = None
    if w.has_page_frame(S):
        # over the scene and under what the page holds; decoration; the phones' paintings carry none (P2C-96 (d))
        fr = scr.add(w.page_frame(S))        # the library writes the frame's STAND-IN note itself (eighteenth stamp)

    page = S.page
    go = K('menu.common.continue'); gw = S.hero_continue_w; gh = S.hero_h
    keys = [({'keys': 'Enter', 'pad': ('A', 'cap.round')}, go), ({'keys': 'Esc', 'pad': ('B', 'cap.round')}, K('menu.common.back'))]
    # P2C-183 (d): the legend lies over the painting, so it stands on the library's dark ground (ground=True).

    if S.is_wide and S.is_phone:
        # Sideways phone (block 2, MEASURED on UI46-4 m4): the rider at the left; the lettering and CONTINUE one
        # group in the right half, centred in its height, the button a group's distance under the divider.
        page = scr.add(chrome.legend(S, keys, page, ground=True)).rest
        half = Box.ltrb(page.cx, page.y, page.x1, page.y1)
        lw, which = lettering_width(S, half.w)
        col = half.centre(w=max(lw, gw), h=lettering_h(S, lw) + S.pad + gh)
        scr.add(lettering(S, col, lw))
        scr.add(w.button(S, col.bottom(gh).centre(w=gw), go, 'hero', focus=S.shows_focus))
    else:
        # Upright phone, iPad, computer: the lettering over the sky at the top, CONTINUE at the foot, the knight
        # between (SCREENS-menus.md line 507). On the iPad and the computer the lettering hangs from the top edge
        # (MEASURED on UI46-1 and UI46-2 m4: the crest's top about 15 px down on the computer).
        foot = page.bottom(gh).centre(w=min(gw, page.w))
        if fr is not None and RISE: foot = Box(foot.x, foot.y - RISE * gh, foot.w, foot.h)
        if S.is_upright:
            page = scr.add(chrome.legend(S, keys, page, ground=True)).rest
            foot = page.bottom(gh).centre(w=min(gw, page.w)); top = page.cut_top(S.pad)[1]
        else:
            # The key legend (M25) stands at the foot's left beside the button: CONTINUE keeps the painted foot line.
            leg = scr.add(chrome.legend(S, keys, Box.ltrb(page.x, page.y, foot.x - S.pad, page.y1), ground=True))
            top = Box.ltrb(page.x, S.box.y + S.pad_s, page.x1, page.y1)
        lw, which = lettering_width(S, page.w)
        mark = scr.add(lettering(S, top, lw))
        btn = scr.add(w.button(S, foot, go, 'hero', focus=S.shows_focus))
        if fr is not None:
            # the words and the controls keep inside the rails and clear of the four corner blocks; the crest's seal
            # may lie on the top rail, as painted (UI46-1, UI46-2 m4: the seal breaks the frame)
            c = fr.corner; sc = S.screen
            held = [('CONTINUE', btn.b)] + ([] if S.is_upright else [('the key legend', leg.b)])
            for nm, b in held:
                if b is None or b.w <= 0 or b.h <= 0: continue
                if not (b.x >= fr.inner.x - 0.01 and b.y >= fr.inner.y - 0.01 and b.x1 <= fr.inner.x1 + 0.01 and b.y1 <= fr.inner.y1 + 0.01):
                    raise LayoutError(f'{nm} leaves the room inside the page frame\'s rails ({fr.rail:g} from each edge)')
                if (b.x < sc.x + c or b.x1 > sc.x1 - c) and (b.y < sc.y + c or b.y1 > sc.y1 - c):
                    raise LayoutError(f'{nm} lies on a corner block of the page frame ({c:g} a side)')

    scr.propose(f'P2C-62 (a), (b): the Ending keeps the {which}\'s lettering at its named width, {lw:g}, on this shape '
                f'(its room is {(half.w if S.is_wide and S.is_phone else page.w):g} wide); the word is set at the size that fills '
                f'that width, and the Round 5 painted widths are not taken.')
    if not S.is_touch:
        scr.propose('P2C-62 (c): on the computer the key legend stands at the foot\'s left beside CONTINUE, not in a row of '
                    'its own under it: the button keeps the painted foot line (its top about 908 px on UI46-1 m4).')
    if fr is not None:
        scr.propose('P2C-62 (h), P2C-96 (d), P2C-147 (o): the riveted frame at the page\'s edge is the library\'s `w.page_frame`, '
                    'over the scene and under the lettering and CONTINUE; the crest\'s seal lies on the top rail where the '
                    'lettering hangs from the top edge, as painted. The frame is ground (P2C-161 (c)).' + (' ' + fr.stand_in + '.' if fr.stand_in else ''))
        scr.propose('P2C-162 (a): CONTINUE does not rise inside the frame (`RISE = 0`); P2C-62 (h) keeps "wears it as painted". MEASURED '
                    'on UI46-1 and UI46-2 m4, the painted plate\'s foot stands at about 1030 of 1080 px and about 735 of 768 pt, '
                    'the composed one at 1032 and 729, inside the rails.')
    return scr.layout()
