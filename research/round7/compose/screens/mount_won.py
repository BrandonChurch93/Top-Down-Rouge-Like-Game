"""Mount won (SCREENS-menus.md lines 38, 507, 534, 566; GAME-PLAN-exact-rules.md F6; RULINGS-6 M74, M75;
RULINGS-G2 G2R-13 points 7, 8, 20, 21, 34; Part 2: P2-31, P2-34, SHARED N6, `mount_won stable 8` and `stable 9`).
A reveal that fills the screen after the first win over a lord: MOUNT WON, the mount, its name, CONTINUE.
No header, no wallet (rule WL: the Victory before it has shown the coins), no arrow (M74): CONTINUE is the one
thing to press; Escape, B and the device's Back return to that Victory with the reveal still pending.

Upright phone (Round 6, UI81-3): one panel holds the head, the scene, the name and CONTINUE.
Sideways phone (Round 5 board UI46-4): the scene to the page's edge, the mount at the left; at the right a panel
with the head, the name and CONTINUE.
iPad and computer (`mount_won stable 8`; the iPad board UI46-2's plates on both): the scene to the page's edge;
MOUNT WON on a plate of its own at the top with the seal lapping; the name on its plate (`plate.name`, P2C-131)
above CONTINUE at the foot, clear of the mount, a short rule each side of it by code (P2C-41 (c), P2C-53; its
length and gold: P2C-143 (s), item 110); the page's riveted frame over the scene (P2C-65 (i), P2C-147 (o)). On
the phones the name stands bare on the panel's own ground (P2C-41 (c)) and there is no page frame (P2C-96 (d)).

Count:  python3 make.py mount_won --text-scale all --no-render
Render: bash /home/user/workspace/dk_decisions/round7/lead/g2/slot.sh python3 make.py mount_won --text-scale all
"""
from dk import art, chrome, measure, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, N, LayoutError, caps, part, picture, rect, words, _measure_style

ID = 'UI81'
TITLE = 'Mount won'
SHEETS = ['UI81', 'UI46']           # Round 6 sheet UI81-3 (upright), Round 5 sheet UI46 (the three wide shapes)
R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 '

# STATED GAME-PLAN-catalogue.md: the mount each land's lord gives (the White Hart from land 7: LEAD-RULINGS LR111).
MOUNTS = ['mount_giant_boar', 'mount_war_wolf', 'mount_aurochs', 'mount_sabre_cat', 'mount_war_bear', 'mount_wingless_drake',
          'mount_ninth', 'mount_gryphon']
LAND_OF = {m: f'LA{i + 1}' for i, m in enumerate(MOUNTS)}
PLATE = 'plate.name.mount'          # P2C-53, P2C-131 (b), P2C-140 (g): the name's plate is the landed `plate.name` (kit piece plate.name/mount,
                                    # RT5b: a dark face, a thin gold rim, cut corners, one stud inside each end, blank). No stand-in.
# P2C-143 (s), item 110: the rule each side of the name is the library's `w.flank_rules` since its eighteenth stamp (lifted from this
# module): one S.pad from the name, w.FLANK_SHARE (0.1) of the plate's width at the most, w.RULE_GOLD, none under S.pt(w.FLANK_FLOOR).

# P2-31, P2-34: the name plate's size on the iPad and the computer is the library's named value,
# S.painted('mount_name_plate_w') and ('mount_name_plate_h'): 720 by 78 pt, MEASURED on the Round 5 board UI46-2,
# state 1 (a cut 553 px wide, so about 4 pt of error); 1008 by 109 px, PROPOSAL, the iPad's times 1.40 (the
# computer's board UI46-1 paints no plate).


def moments():
    def mo(mid, entry, note, mount, ref=None):
        d = {'id': mid, 'entry': entry, 'state': {'mount': mount}, 'note': note}
        if ref: d['ref'] = ref
        return d
    return [
        mo('giant_boar', 'Victory over Castellan Vane, Next',
           'Save B first lord handoff (SCREENS-menus.md line 468): Destrier ridden, Giant Boar awarded. MOUNT WON, GIANT BOAR, CONTINUE; '
           'no wallet, no arrow (WL, M74)', 'mount_giant_boar', ref=R6 + 'UI81-3_m1_c - Clean - 804x1744.webp'),
        mo('gryphon', 'Victory over the Dawn Archon, Next',
           'The finale: no wallet or tally is invented (line 468). MOUNT WON, GRYPHON; CONTINUE goes on to the ending (F6)',
           'mount_gryphon', ref=R6 + 'UI81-3_m3 - Clean - 851x1848.webp'),
        mo('white_hart', 'Victory over The Gloaming Queen, Next',
           'Layout fixture: values not modelled (rule FX): no checked save reaches land 7. MOUNT WON, WHITE HART (LR111)', 'mount_ninth'),
        mo('longest_name', 'Victory over The Ashen Monarch, Next',
           'Not in the list as its own id: the text-fit proof of M75 with the longest mount name, WINGLESS DRAKE. '
           'Layout fixture: values not modelled (rule FX): no checked save reaches land 6', 'mount_wingless_drake'),
    ]


HEAD = K('menu.mount_won.title')
GO = K('menu.mount_won.continue')


def name_of(mount): return K('menu.mount_won.name', mount_caps=caps(N(mount)))


def keys_of(): return [({'keys': 'Enter', 'pad': ('A', 'cap.round')}, GO), ({'keys': 'Esc', 'pad': ('B', 'cap.round')}, K('menu.common.back'))]


# ------------------------------------------------------------------ the name (SHARED N6, `mount_won stable 9`)
def name_plan(S, width, title_size):
    """The name's room and its head: `display` by fit on one line, one step for all eight mounts (the head part lays
    the word for its key's widest fill, WINGLESS DRAKE), never above the title's step: where the room alone would
    give a larger step than the title has, the room is drawn in until it does not."""
    wd = width
    while True:
        H = w.head_h(S, wd, name_of(MOUNTS[0]), form='bare', seal=False)
        if H.size <= title_size + 0.01 or wd <= width / 2: return wd, H
        wd -= S.pad


def name_word(S, box, mount, title_size):
    """The mount's name in the box, centred: a bare head (the word alone in gold capitals)."""
    wd, H = name_plan(S, box.w, title_size)
    return w.head(S, Box(box.cx - wd / 2, box.cy - H.h / 2, wd, H.h), name_of(mount), form='bare', seal=False, name='mount name')


def name_h(S, width, title_size): return name_plan(S, width, title_size)[1].h


def name_rules(S, plate, room, mount, size):
    """P2C-41 (c), P2C-53 as P2C-143 (s), item 110 rules them: on its plate (iPad, computer) the name has a short
    rule each side, the library's `w.flank_rules` (MEASURED at the three Text sizes: 72 pt and 101 px for every
    mount but WINGLESS DRAKE, which has 40.5 pt and 65.5 px to the plate's inner end)."""
    ink = measure.width(words(name_of(mount)).text, _measure_style('title'), size)
    return w.flank_rules(S, plate, room, ink, size)


# ------------------------------------------------------------------ the scene
def scene(S, room, mount, stand, name='scene'):
    """The reveal's scene in `room` (the whole picture, or the panel's picture room). STAND-IN: the eight reveal
    paintings are owed (the mount in its lord's land, lit by a low sun); until they land the room carries the land's
    own painting, the marked placeholder's wash, and the mount's own picture standing in `stand` as large as that
    room holds, so the place the painted mount keeps clear of the plates can be judged."""
    ground = room.w >= S.screen.w - 0.01 and room.h >= S.screen.h - 0.01     # P2C-161 (b): `bleed` marks ground, nothing else
    land = picture(room, art.path(LAND_OF[mount], S=S, box=room), name=f'{name}: land painting {LAND_OF[mount]}', fit='cover',
                   **({'bleed': True} if ground else {}))
    land['note'] = 'STAND-IN: the land\'s painting, until the reveal painting of this mount lands (K)'
    owed = w.placeholder(S, room, f'reveal painting owed: {N(mount).text} in its lord\'s land', words=False)
    pw, ph = art.info(mount)['size']; k = min(stand.w / pw, stand.h / ph); mw, mh = r05(pw * k), r05(ph * k)
    mb = Box(stand.cx - mw / 2, stand.y1 - mh, mw, mh)
    rider = picture(mb, art.path(mount, S=S, box=mb), name=f'mount art {mount}', fit='contain')
    rider['note'] = 'STAND-IN: the mount\'s own picture marks the room the painted mount keeps'
    return [land, owed, rider]


# ------------------------------------------------------------------ the screen
def build(S, m):
    mount = m['state']['mount']
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref'))
    focus = S.shows_focus
    fi = w.frame_in(S, 'panel.frame')

    if S.is_upright:
        # One panel in the design box (Round 6): the head on its top edge, the scene from rim to rim, the name with
        # the rule under it, CONTINUE inside the foot. Behind it the land's painting under the menu dim (point 34).
        scr.add(w.backdrop(S, art=art.path(LAND_OF[mount], S=S, box=S.screen)), w.dim(S, 'menu'))
        # The legend (keys or a controller last used) lies over that painting. STATED by Project Planner's mail of Dec 1,
        # 9:31 PM MT (a) (PROPOSAL of Project Planner): a legend over a painting takes the library's dark ground of its
        # own, dimmed or not; the menu dim is no panel. No moment draws it: every moment's upright phone is by touch.
        page = scr.add(chrome.legend(S, keys_of(), S.page, ground=True)).rest
        box = page.inset(S.panel_in, 0)                                   # MEASURED: the painted panel is about 322 of 393 pt wide
        over = w.head_h(S, box.w - 2 * S.panel_in, HEAD, rule=False).over
        box = Box(box.x, box.y + over, box.w, box.h - over)
        pan = scr.add(w.panel(S, box, head=HEAD, rule=False, name='reveal panel'))      # no rule: a picture follows at once (point 20)
        inner = pan.inner
        go, rest = inner.cut_bottom(S.main_h, S.pad)
        nh = name_h(S, inner.w, pan.head.size)
        dv, rest = rest.cut_bottom(S.divider_h, S.pad_s)
        nb, rest = rest.cut_bottom(nh, S.pad_s)
        room = Box(box.x + fi, rest.y, box.w - 2 * fi, rest.h - S.pad_s)
        scr.add(scene(S, room, mount, room.inset(S.pad_s, S.pad_s)))
        scr.add(name_word(S, nb, mount, pan.head.size), w.divider(S, dv, name='rule under the name'))
        scr.add(w.button(S, go, GO, 'main', focus=focus))
    elif S.is_phone:
        # Sideways (Round 5 board UI46-4; line 507: mount at one side and action on the other): the scene to the
        # page's edge with the mount at the left; at the right a panel with the head, the name and CONTINUE.
        pw = S.main_max_w + 2 * S.panel_in                                # CONTINUE stands alone in the panel, as wide as a lone main may be
        left, right = S.page.across([None, pw], S.pad)
        keys = chrome.legend(S, keys_of(), left, ground=True)             # P2C-183 (d): over the scene, so on a dark ground of its own
        scr.add(scene(S, S.screen, mount, keys.rest))
        scr.add(keys)
        over = w.head_h(S, right.w - 2 * S.panel_in, HEAD).over
        box = Box(right.x, right.y + over, right.w, right.h - over)
        # The panel is as high as its three things ask (the board's panel does not fill the page's height: head,
        # rule, name and CONTINUE stand close, and the scene shows over and under it), centred on the page's height;
        # at a Text size where they ask the whole height it takes the whole height.
        trial = w.panel(S, box, head=HEAD, name='reveal panel')
        ask = (box.h - trial.inner.h) + name_h(S, trial.inner.w, trial.head.size) + S.pad + S.main_h
        if ask < box.h:
            box = Box(box.x, right.y + over + r05((right.h - over - ask) / 2), box.w, ask)
        scr.add(w.local_dim(S, box))
        pan = scr.add(w.panel(S, box, head=HEAD, name='reveal panel'))
        go, rest = pan.inner.cut_bottom(S.main_h, S.pad)
        scr.add(name_word(S, rest, mount, pan.head.size))
        scr.add(w.button(S, go, GO, 'main', focus=focus))
    else:
        # iPad and computer (`mount_won stable 8`): the scene fills the picture to the edge; MOUNT WON on a plate of
        # its own at the top with the seal lapping (point 20's second form); at the foot the name on its plate
        # above CONTINUE (`main`, P2-34), clear of the mount. The legend stands at CONTINUE's left.
        page = S.page
        title = chrome.title_banner(S, HEAD, page)
        dock = chrome.dock(S, page, [(GO, 'main', {'focus': focus})], lone=True)
        bw = min(S.main_max_w, page.w)
        keys = chrome.legend(S, keys_of(), Box.ltrb(page.x, page.y, page.cx - bw / 2 - S.pad, page.y1), ground=True)   # P2C-183 (d)
        plate_w, plate_h = S.painted('mount_name_plate_w'), S.painted('mount_name_plate_h')
        pb = Box(page.cx - plate_w / 2, dock.b.y - S.pad - plate_h, plate_w, plate_h)
        stand = Box.ltrb(page.x, title.b.y1 + S.gap, page.x1, pb.y - S.gap)
        scr.add(scene(S, S.screen, mount, stand))
        if w.has_page_frame(S):
            # P2C-65 (i), P2C-147 (o): the library's page frame, over the scene and under what the page holds
            fr = scr.add(w.page_frame(S))          # it says by itself that it is a STAND-IN while its two pieces are `fault`; ground by P2C-161 (c)
            for nm_, b in (('MOUNT WON', title.b), ('the key legend', keys.b), ('the name plate', pb), ('CONTINUE', dock.b)):
                if b is not None and not (b.x >= fr.inner.x - 0.01 and b.y >= fr.inner.y - 0.01 and b.x1 <= fr.inner.x1 + 0.01 and b.y1 <= fr.inner.y1 + 0.01):
                    raise LayoutError(f'{nm_} leaves the room inside the page frame\'s rails ({fr.rail:g} from each edge)')
        scr.add(title, keys)
        ends = w.plate_pad(S, PLATE, plate_h, S.pad_s / 2)
        scr.add(part(pb, PLATE, name='mount name plate', role='read'))
        nm = name_word(S, pb.inset(ends, 0), mount, title.head.size)
        scr.add(nm)
        scr.add(name_rules(S, pb, pb.inset(ends, 0), mount, nm.size))
        scr.add(dock)

    scr.propose('STAND-IN: the scene is drawn from art that exists: the land\'s painting, the placeholder\'s wash over it, and the '
                'mount\'s own picture. The eight reveal paintings are owed (the mount in its lord\'s land, lit by a low sun).')
    if S.is_upright:
        scr.propose('P2C-161 (b), P2C-170 (b) (2): the placeholder\'s wash over the scene is marked `bleed` by the library\'s placeholder; '
                    'here the scene lies inside the panel, so the wash goes with the page\'s one block. The land\'s painting under it '
                    'carries no `bleed` on this shape: it is a picture in the panel, not ground.')
    elif S.is_phone:
        scr.propose('P2C-161 (b), P2C-170 (b) (2): the library\'s local dim under the box (`w.local_dim`) is marked `bleed` and is '
                    'smaller than the screen; it goes with the box, the page\'s one block.')
    scr.propose('P2C-161 (b), P2C-170 (b) (2): the head\'s seal and sprigs are marked `bleed` by the library (they rise over the '
                'top edge of the head\'s plate or panel); they lie inside the design box and go with the page\'s one block.')
    scr.propose('The name is a head (SHARED N6): `display` by fit on one line, one step for all eight mounts, never above the '
                'title\'s step. Why: the reveal looks the same whichever mount is won.')
    if not S.is_phone:
        scr.propose('The name plate\'s size is the library\'s named value (P2-31, P2-34): 720 by 78 pt on the iPad, MEASURED on the '
                    'Round 5 board UI46-2; 1008 by 109 px on the computer, the iPad\'s times 1.40, since its board paints no plate.')
        scr.propose('P2C-65 (i), P2C-147 (o): the riveted frame at the page\'s edge is the library\'s `w.page_frame`, as on the Ending '
                    '(P2C-62), over the scene and under the plates; it is ground (P2C-161 (c)).' + (' ' + w.page_frame_stand_in() + '.' if w.page_frame_stand_in() else ''))
        scr.propose('CONTINUE stays `main` at the library\'s width (S.main_max_w), not the painted `hero` size (S1 keeps `hero` '
                    'to four buttons, P2-34).')
        scr.propose('P2C-143 (s), item 110: the rule each side of the name starts one S.pad from the name, is 0.1 of the plate\'s '
                    'width at the most, and takes the diamond rule\'s gold.')
    if S.shows_focus:
        scr.propose('With keys or a controller last used the legend shows Continue and Back (Enter and Esc; A and B). '
                    'Why: no arrow is drawn (M74), so the legend is where Back is told.'
                    + ('' if S.is_upright else ' It lies over the scene, so it stands on the library\'s dark ground of its own (P2C-183 (d)).'))
    return scr.layout()
