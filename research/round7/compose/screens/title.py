"""Title (list id title; SCREENS-menus.md lines 7, 476, 495, 519, 553; RULINGS-6 Part 0 TW1 to TW7, Part 3 M1 to M3,
rules WL and BN; RULINGS-G2 Part 2: P2-8, P2-19, P2-45, SHARED S1 and S2, `part2/menus_a.md` title 1, 2, 4 to 7, 11; N15).
The first thing a player sees: the painting, DUSK KNIGHT, one action and the gear. No header bar and no wallet
(rule WL). The lettering is laid by its width (S2): the word is set by code (STAND-IN: the painted lettering is art
owed, LR246 (3); the kit holds no part for it), with the kit's crest or its seal clear above it (P2C-147 (e); sheet
item 106: the crest stands on every shape). No picture carries the old placeholder word (TW).
Where the column does not hold, in this order (P2C-153 (b); _title_parts.arrange): the lettering's form, the Resume
card's two rows of build slots, the land's picture; only then the column scrolls (P2C-147 (j) at the window's foot).
Run:  python3 make.py title --text-scale all
"""
from dk import chrome, widgets as w
from dk.chrome import Screen
from dk.el import LayoutError
from dk.el import K
from screens import _title_parts as P

ID = 'title'
TRACE = []                          # what each build decided (read by the writer's own count; nothing is drawn from it)
TITLE = 'Title'
SHEETS = ['UI67', 'UI32']           # Round 6 UI67-1 to UI67-4; Round 5 UI32-1 to UI32-4
GHOST = 0.33                        # PROPOSAL (title 11): the Title's strength over the run's first frame (UI67-4_m4: "a faint Title")
# The HUD's pins by piece (P2C-151 (c): a layout that includes another takes the included one's pins). This is the HUD
# writer's table (out/hud/look/RULES.md, Arrangement), by the names dk.hud gives; used only for a piece that carries no
# pin of its own. The longer name stands first.
HUD_PINS = (('experience bar', 'span_top'),
            ('health', 'top_left'), ('level', 'top_left'), ('weapon slot', 'top_left'), ('relic slot', 'top_left'),
            ('clock', 'top'),
            ('gold', 'top_right'), ('kills', 'top_right'), ('Pause', 'top_right'))


def moments():
    lab = P.LETTERING_LABEL
    out = [
        {'id': 'first_ride', 'entry': 'First launch, fresh profile', 'state': {'action': 'ride'},
         'note': f'DUSK KNIGHT, RIDE and the gear; no Resume, no wallet. RIDE holds the focus. {lab}'},
        {'id': 'returning_main', 'entry': 'Launch, returning profile, no saved run', 'state': {'action': 'main'},
         'note': f'MAIN MENU alone, as the Title\'s hero. {lab}'},
        {'id': 'returning_resume', 'entry': 'Launch, returning profile, Save A with a saved run', 'state': {'action': 'resume'},
         'note': f'The gold Resume card first (Borderland Keep, Level 4, Saved time 04:30, the build: two rows of six with '
                 f'rank pips), then MAIN MENU, iron. {lab}'},
        {'id': 'returning_unreadable', 'entry': 'Launch, returning profile, a saved run this build cannot read (N15, LR390)',
         'state': {'action': 'unreadable'},
         'note': f'N15: a dark card in the Resume card\'s place: RESUME, the warning icon and the reason line, the open '
                 f'mark; no land, level, clock or build. MAIN MENU is gold, leads and holds the focus. {lab}'},
        {'id': 'first_ride_starting', 'entry': 'First launch, RIDE pressed, Reduce Motion on', 'state': {'action': 'ride', 'starting': True},
         'note': 'title 11: the run\'s first frame (Keep Level 1, 100/100, 00:00, 0 gold, 0 kills, the Greatsword in slot '
                 '1, the Pause box) under a faint Title; no lettering, gear or RIDE. Nothing slides.'},
        {'id': 'focus_ride', 'entry': 'First launch, a controller or the keys used last', 'state': {'action': 'ride', 'ring': True},
         'note': f'PROPOSAL moment: the focus ring on RIDE on every shape (on a touch shape, a controller used last). {lab}'},
        {'id': 'first_ride_cannot_save', 'entry': 'First launch, the browser refuses storage (exact rules H7)',
         'state': {'action': 'ride', 'banner': 'cannot_save'},
         'note': f'PROPOSAL moment (M3, rule BN): the banner over the sky at the top of the design box; RIDE keeps the focus. {lab}'},
        # NOT APPROVED (Brandon has not seen them). Laid Dec 3, 2026 by screens_helper_2 (the composer's owner by the lead's
        # mail of 5:22 AM MT) for OWED O88, "the other-tab notice on Title [has] no composed moment". No code of this
        # module is changed for them: each is a state the module already lays (an action and rule BN's banner).
        {'id': 'returning_other_tab_not_approved', 'entry': 'Launch, returning profile, the game open in another tab (exact rules H6; OWED O88)',
         'state': {'action': 'main', 'banner': 'other_tab'},
         'note': f'NOT APPROVED. PROPOSAL moment (not in the list): the banner `Dusk Knight is open in another tab` with Take over at the '
                 f'top of the design box, over the Title as `returning_main` lays it. MAIN MENU stays live: H6 lets the other tab view the '
                 f'last saved menu read-only. {lab}'},
        {'id': 'returning_cannot_save_not_approved', 'entry': 'Launch, returning profile, the browser refuses storage (exact rules H7)',
         'state': {'action': 'main', 'banner': 'cannot_save'},
         'note': f'NOT APPROVED. PROPOSAL moment (not in the list): the banner `Progress cannot be saved` with Retry save and Export code, '
                 f'over the Title as `returning_main` lays it; as `first_ride_cannot_save`, for a profile that is not fresh. {lab}'},
    ]
    refs = {'first_ride': 'UI67-3_m1_c', 'returning_main': 'UI67-3_m2_c', 'returning_resume': 'UI67-3_m3_c take 2'}
    for m in out:
        if m['id'] in refs: m['ref'] = P.ref(refs[m['id']])
    return out


def build(S, m):
    st = m['state']
    if st.get('banner'): S = S.using(banner=st['banner'])
    if st.get('ring') and S.is_touch: S = S.using(device='pad')
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)

    held = st.get('focus', 'main' if st['action'] == 'unreadable' else st['action'])       # the control that holds the focus; None: no ring
    ring = lambda what: bool(S.shows_focus and held == what)

    # 1. Rule BN: a standing banner takes the top of the page; everything else is laid in the room it leaves.
    bn = chrome.banner(S)

    # 2. The rows of the column for this profile.
    form = {}
    def plan(width, give=0):
        if st['action'] in ('ride', 'main'):
            key = 'menu.title.ride' if st['action'] == 'ride' else 'menu.title.main_menu'
            return [('hero', P.hero_h(S), 0, lambda b: P.hero(S, b, K(key), focus=ring(st['action'])))]
        if st['action'] == 'unreadable':        # N15: the dark card in the gold card's place; MAIN MENU is gold and leads
            return [('card', P.dead_card_h(S, width), 0, lambda b: P.dead_card(S, b, focus=ring('resume'))),
                    ('hero', P.hero_h(S), S.gap, lambda b: P.hero(S, b, K('menu.title.main_menu'), focus=ring('main')))]
        cp = P.card_plan(S, width, P.SAVE_A, give); form['card'] = cp      # P2C-153 (b): give, the card's step
        return [('card', cp.h, 0, lambda b: P.resume_card(S, b, P.SAVE_A, cp, focus=ring('resume'))),
                ('main', S.second_h, S.gap, lambda b: w.button(S, b, K('menu.title.main_menu'), 'second', focus=ring('main')))]     # title 5

    carded = st['action'] in ('resume', 'unreadable')
    R = P.arrange(S, 'title', bn.rest, plan, card=carded, gives=st['action'] == 'resume')      # the dark card has nothing to give
    col = P.stack(S, R, plan, show=('hero',) if st['action'] == 'unreadable' else ('card',))   # the list rests on the row that holds the focus

    # 3. The painting (owed: a marked placeholder), the rider's layer, the lettering, the gear (no wallet: rule WL).
    top = P.top_row(S, R.top)
    room = P.rider_room(S, R, col.els)
    rid = P.rider(S, room, top=S.is_upright)
    TRACE.append((m['id'], S.name, S.text_scale, dict(form=R.form, give=R.give, col=(P.r05(R.total), P.r05(R.col.h)), scrolls=col.scrolls,
                                                     cut=col.cut, foot_up=col.foot_up, rest=col.rest, lw=R.lw, named=getattr(R, 'named', None),
                                                     rider=round(rid[0].b.w / P.rider_w(S, room), 2) if rid else 0)))

    if st.get('starting'):
        # title 11 (SCREENS-menus.md line 476): Reduce Motion on, no slide: RIDE cross-fades into Keep Level 1 at
        # 00:00. The still is the run's first frame, whole, under a faint Title. The library lays the frame (its
        # own field under its HUD); no call into another writer's module. The faint Title is its painting (owed:
        # the marked box alone) and the rider where the Title stood him, both at GHOST; no lettering, gear or RIDE.
        # The faint Title lies where the library lays a dim layer (G2R-13 point 35): over the field and under the
        # HUD's readouts, which stay at full strength.
        # STAND-IN: the fixture's field shows sample foes and hits; a frame at 00:00 with 0 kills has no hit yet,
        # and a sample hit under the faint rider fell to 3.78 to 1 on the sideways phone (MEASURED, 3:59 AM MT,
        # Dec 1). The sample hits are left out by the state's own key; the foes stay (the HUD writer's field).
        h = chrome.hud(S, {'fixture': 'first_ride', 'damage_numbers': 'off'})
        # The pins (P2C-141 (e), P2C-151 (c); SCHEMA.md sections 1 and 2.1). The field and the faint painting are
        # ground (bleed, the whole design window): no pin, scaled to cover the window. The HUD's pieces take the HUD
        # writer's pins: one that dk.hud gives is kept; one it does not give yet is filled by name from the table
        # under Arrangement of out/hud/look/RULES.md, and a name that table does not hold stops the build.
        # The faint rider is pinned to the centre: on the Title he is a piece of the page block (the design box
        # times the scale, centred in the real safe box), and the centre keeps him in that same place.
        for e in list(h.under) + list(h.over):
            if e.get('bleed') or e.get('dim') or e.get('pin'): continue
            nm = str(e.get('name', ''))
            pin = next((v for k, v in HUD_PINS if nm.startswith(k)), None)
            if pin is None: raise LayoutError(f'title, first_ride_starting: the HUD lays a piece "{nm}" that carries no pin and is not in the HUD writer\'s table: ask the HUD writer')
            e['pin'] = pin
        # A bar's fill with "well": true lies at its track's whole box, and the tool says to leave "box" out. The HUD
        # gives the fill the track's box at the design size; on a real window the tool widens a `span_top` track to
        # the window and then stops on the fill's old box (MEASURED 4:26 PM MT, Dec 1: five of the eight window views
        # of this layout ended with that ERROR). The fill's box is left out here, which draws the same picture in the
        # design window. PROPOSAL of mine until `dk/hud.py` or the tool does it; told to both.
        def no_well_box(e):
            for c in e.get('children') or ():
                if c.get('well') and 'box' in c: del c['box']
                no_well_box(c)
        for e in list(h.under) + list(h.over): no_well_box(e)
        scr.add(*h.under)
        scr.add(P.painting(S, ghost=GHOST))
        for e in rid: e['opacity'] = GHOST; e['pin'] = 'centre'; scr.add(e)
        scr.add(*h.over)
        scr.propose(f'RIDE pressed with Reduce Motion on is the run\'s first frame (the library\'s HUD fixture first_ride: '
                    f'Level 1, 100/100, 00:00, 0 gold, 0 kills, the Greatsword) with the Title\'s painting and its rider at '
                    f'{GHOST:g} of their strength over the field and under the HUD\'s readouts, with no lettering, gear or '
                    f'RIDE, as UI67-4_m4 paints it (title 11). Why this strength: the painting reads it as faint and gives no '
                    f'number. Why under the readouts: point 35 lays a dim layer there, so every HUD word keeps its contrast.')
        scr.propose('STAND-IN: the first frame is drawn with no sample hit numbers (state key damage_numbers off). Why: at '
                    '00:00 with 0 kills no hit has landed, the painting shows none, and a sample hit under the faint rider '
                    'measured 3.78 to 1 on the sideways phone. Owed by the HUD: a first-frame field with no foes and no hits.')
        scr.propose('The pins (P2C-141 (e), P2C-151 (c)): this layout lies over the live field. The field and the faint painting '
                    'are ground and are scaled to cover the window. The HUD\'s pieces hang by the HUD writer\'s pins (the table '
                    'under Arrangement of out/hud/look/RULES.md). The faint rider hangs from the centre. Why: on the Title he is '
                    'a piece of the page block, centred in the real safe box, and the centre keeps him there when the fade starts.')
        scr.over_field = True                    # the library's own field (Screen(over_field=True), the nineteenth stamp)
        return scr.layout()
    let = P.lettering(S, R.letter, R.lw, R.form)
    owed = P.owed_room(S, R, taken=w.icon_box_side(S, 'gear'), avoid=P.boxes(rid, let.b, col.els))
    scr.add(P.painting(S, owed), *rid)          # rid is empty where the rider has no room (P.rider)
    scr.add(let, top, *col.els, bn)

    # ---- what is proposed (WRITER.md: say it, do not decide in silence)
    scr.propose('The Title\'s painting is a marked placeholder at the whole picture and the rider is a layer of his own '
                'over it, whole in the room the lettering and the actions leave him: made smaller where the room is lower '
                f'than he is, never cut by a card, and not under {P.RIDER_LEAST:g} of his size on the shape. Why: no clean '
                'Title painting exists (each has its buttons painted in), and Main must show the look that is equipped '
                '(M5, M7), which a painted-in rider cannot.')
    if R.form != P.forms(S, 'title', carded)[0]:
        scr.propose(f'On this shape and Text size the lettering stands {P.FORM_WORDS[R.form]}: '
                    f'in the form before it the column does not hold{", or the rider would fall under " + format(P.RIDER_KEEP, "g") + " of his size" if S.is_upright else ""}. '
                    f'Why: the lettering is the one thing on the page that is not pressed (P2-45\'s reasoning); no control '
                    f'changes its size, and the rider stands whole. P2C-147 (e): nothing of the crest lies behind a letter. '
                    f'Sheet item 106: the Title keeps its crest or its seal on every shape.')
    if getattr(R, 'named', None):
        scr.propose(f'P2C-147 (f), as ruled: the word\'s line stands beside the gear, so the lettering\'s box ends S.pad_s before it and the '
                    f'word is laid {R.lw:g} pt wide (its named width is {R.named:g}). The gear does not move.')
    if R.give:
        scr.propose(P.GIVE_WORDS[R.give])
    if rid and not S.box.contains(rid[0].b):
        scr.propose('The rider reaches outside the design box on this shape. He is ground, a layer of the Title\'s painting that is '
                    'neither read nor pressed, and is marked `bleed`; he goes with the page block (P2C-161 (b), P2C-170 (b) (2)).')
    if not rid:
        scr.propose(f'The rider is left out on this view: the lettering and the actions leave him less than {P.RIDER_LEAST:g} of '
                    f'his size. Why: a rider cut at the chest by a card reads as a fault; the painting alone carries the view.')
    if col.scrolls:
        scr.propose('The column scrolls on this shape and Text size; the card and the button keep their sizes. Why: a '
                    'control under its touch size is worse than a short scroll (SCREENS-menus.md line 495).'
                    + (' P2C-153 (b): the card has given way first and the column still does not hold.' if R.give else ''))
        if col.cut: scr.propose(P.cut_words(col))
    if st['action'] == 'unreadable':
        scr.propose(P.DEAD_WHY)
        scr.propose('With a run this build cannot read, MAIN MENU is the Title\'s gold hero under the dark card. Why: one '
                    'gold thing leads each view, and the dark card cannot lead.')
    return scr.layout()
