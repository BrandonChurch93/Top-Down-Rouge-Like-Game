"""First-run teaching captions (Screen 15 of SCREENS-run.md): one short lesson the first time each thing happens.
None of them takes focus, stops the clock or must be dismissed. Rulings: RULINGS-6 Part 2, rule PN, R7 (the first
chest's lesson is two keys, each where its control is), R8 (Hold to ride shows the icon of the device last used; P2C-131 (e): the mouse on the computer under Steer),
R9 (the first boss warning's values are a dash); RULINGS-G2 Part 2: P2-5 (the one notice plate, `body` Bold), P2-7
(`call`, the role of Hold to ride), P2-41 (the first hand), P2-57 (the break), and the blocks `teach_captions 1` to
`6`. Run:  python3 make.py teach_captions --text-scale all

Each lesson lies over the screen it teaches, built whole by that screen's own module (chrome.parent):
  the first hand        screens/level_up.py, its state hand 'first' with lessons True, and its lesson_rooms()
  the first chest       screens/chest.py, chest.FIRST_CHEST, and its lesson_room()
  the first boss        screens/boss_warning.py, its moment warning_giant, and its banner_box()
Hold to ride lies over the live HUD of the first ride (dk.hud, fixture first_ride).
"""
import importlib
import math

from dk import chrome, hud, measure, strings, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, F, LayoutError, el, part, text, ring, ellipse
from screens.found_banner import notice, notice_w, break_notes, grown_w, STAND_INS, _u

ID = 'teach_captions'
TITLE = 'First-run teaching captions'
SHEETS = ['UI85', 'UI53', 'UI29']        # Round 6 UI85 (m1 first hand, m2 Hold to ride); Round 5 UI53 (m1 to m3), UI29 (m1)

RIDE_S = 5.0                             # teach_ride_caption_s. STATED SCREENS-run.md, Screen 15, "How long it stays"
FOOT_AT = 0.8                            # Hold to ride on the wide shapes: its foot at the top of the bottom fifth.
#                                          STATED SCREENS-run.md, Screen 15, "slim centered ribbon above the bottom fifth"
PUSH = (0.5, -0.5)                       # the touch icon's knob, pushed up and right: the steering cue. PROPOSAL
KNOB = 0.4                               # knob across, as a share of the ring (LR-K8: 58 of 145)
NOT_MODELLED = 'Layout fixture: values not modelled'      # LR102; R9: the first boss warning's tile carries it
REF = 'out/teach_captions/ref/'          # the Round 5 and Round 6 pictures, read out of the plan repo (references/drafts)

# P2C-131 (e): on the computer, while Mouse control is Steer, Hold to ride shows the mouse in place of the caps.
# Hold click to steer on: the lit mouse and `Hold to ride`. Off (the default of Steer): the unlit mouse and
# `Point to ride`, the new key `run.teach.ride_point`. The pieces are ordered and not landed (P2C-131 (a) 9,
# parts/to_come.json): the element names the icon, and the tool draws a marked disc until the piece is in the kit.
MOUSE = {'point': 'icon.lesson.mouse', 'hold': 'icon.lesson.mouse_hold'}
POINT_KEY, POINT_WORDS = 'run.teach.ride_point', 'Point to ride'       # the ruling's words, letter for letter (P2C-167 (b): the key is ruled)

# The window rule (P2C-141 (e), P2C-151 (c)): the ride lesson and the first boss's lesson lie over the live field,
# so their layouts say `over_field` and the lesson's plate names its pin (SCHEMA.md section 2.1). The hand's and
# the chest's lessons are a part of the panel's or the page's block and carry none.
def ride_pin(S):
    """Upright phone: the top edge's middle (the plate hangs under the slot rows, mid width). Sideways phone: the
    top edge's middle, the clock's own pin (dk/hud.py, hud.pins(S)): it hangs under the clock. iPad and computer:
    the centre: it stands under the knight, who stands at the field's middle in any window."""
    return 'top' if S.is_upright else hud.pins(S)['clock'] if S.is_phone else 'centre'


def boss_pin(S):
    """Upright phone: the top edge's middle, the warning banner's own pin (screens/boss_warning.py): the lesson
    stands under the banner. Sideways phone, iPad, computer: the bottom edge's middle, the line at the foot."""
    return 'top' if S.is_upright else 'bottom'


OVER_FIELD_NOTE = ('This layout lies over the live field (`over_field`; P2C-141 (e), P2C-151 (c)): in a real window '
                   'the lesson\'s plate hangs from the anchor its `pin` names; the HUD\'s and the boss warning\'s '
                   'pieces carry their own pins.')
# The painted mouse is in the kit since load 2 (Dec 1, 2026, 5:30 PM MT: `icon.lesson.mouse`, `icon.lesson.mouse_hold`,
# 78 by 114 px each); it is laid as high as a key cap and as wide as its own picture asks (w.part_size).

RIDE_STATE = {'hud': {'fixture': 'first_ride', 'damage_numbers': 'off'}}
#   00:00, Level 1, 100 / 100, gold 0, kills 0, Greatsword only; nothing has been hit yet, so no hit number stands
HAND = {'hand': 'first', 'lessons': True}                  # screens/level_up.py: 00:11, Level 2, the three legal offers


def moments():
    return [
        {'id': 'teach_ride', 'entry': 'Run start, first ride: nothing pressed yet',
         'state': dict(RIDE_STATE),
         'note': f'Hold to ride with the icon of the device last used (R8): the ring and knob on the three touch '
                 f'shapes, the W A S D caps on the computer (Mouse control is off by default). It fades when the '
                 f'knight rides, or after {RIDE_S:g} s.',
         'ref': REF + '5_UI29-3_m1_-_852x1846.webp'},
        {'id': 'teach_ride_controller', 'entry': 'Run start, first ride, a controller was used last',
         'state': dict(RIDE_STATE, device='pad'), 'shapes': ['sideways_phone', 'computer'],
         'note': 'Not in the list: the third icon of R8, the left stick, on the two shapes a controller is most '
                 'used with. A PROPOSAL moment, so that all three icons are seen laid.',
         'ref': REF + '5_UI29-1_m1_-_1672x941.webp'},
        {'id': 'teach_ride_mouse_point', 'entry': 'Run start, first ride, Mouse control is Steer, Hold click to steer is off',
         'state': dict(RIDE_STATE, mouse='point'), 'shapes': ['computer'],
         'note': 'P2C-131 (e): the unlit mouse in place of the W A S D caps and the words `Point to ride` '
                 '(`run.teach.ride_point`): nothing is held, the mount rides toward the pointer. A movement key '
                 'turns the lesson to the caps, a mouse press turns it back. Not in the list: a moment the ruling makes.',
         'ref': REF + '5_UI29-1_m1_-_1672x941.webp'},
        {'id': 'teach_ride_mouse_hold', 'entry': 'Run start, first ride, Mouse control is Steer, Hold click to steer is on',
         'state': dict(RIDE_STATE, mouse='hold'), 'shapes': ['computer'],
         'note': 'P2C-131 (e): the mouse with its left button lit in place of the caps and the words `Hold to ride`. '
                 'Not in the list: a moment the ruling makes.',
         'ref': REF + '5_UI29-1_m1_-_1672x941.webp'},
        {'id': 'teach_first_hand', 'entry': 'First level-up hand of the first ride (00:11)',
         'state': dict(HAND),
         'note': 'Both lessons in one notice plate (P2-41): phones in the strip\'s place (upright under the head, '
                 'sideways over the rows); iPad and computer between the strip and the first card. They stay until '
                 'the hand closes.',
         'ref': REF + '6_UI85-3_m1_c_take_2_-_794x1722.webp'},
        {'id': 'teach_second_hand', 'entry': 'Second level-up hand of the first ride',
         'state': dict(HAND, lessons=2),
         'note': 'P2C-56 (f), P2C-76: where a shape and Text size carry one lesson a hand, the tools\' lesson stands '
                 'alone on the second hand, over the tools (sideways phone: in the one plate over the rows). Elsewhere '
                 'both stood on the first hand and this hand has no plate. Not in the list: a moment the ruling makes. '
                 'PROPOSAL fixture: the first hand\'s three offers stand in for the second hand\'s.'},
        {'id': 'teach_first_chest_reveal', 'entry': 'First chest, during the reveal',
         'state': {'beat': 'burst', 'lesson': 'run.teach.first_chest'},
         'note': 'R7: the Skip lesson at Skip, on the reveal only.',
         'ref': REF + '6_UI85-3_m2_c_take_3_-_794x1722.webp'},
        {'id': 'teach_first_chest_summary', 'entry': 'First chest, the summary before Collect',
         'state': {'beat': 'summary', 'lesson': 'run.teach.first_chest_collect'},
         'note': 'R7: the Collect lesson at Collect, on the summary only.',
         'ref': REF + '6_UI85-3_m2_c_take_3_-_794x1722.webp'},
        {'id': 'teach_first_boss', 'entry': 'First boss warning (Giant, 05:00), danger marks in the default colours',
         'state': {'danger_mark_palette': 'default'},
         'note': f'One lesson: under the warning banner on the upright phone, on one line at the foot on the other shapes. {NOT_MODELLED} (LR102, R9).',
         'ref': REF + '5_UI53-3_m3_take_2_-_852x1846.webp'},
        {'id': 'teach_first_boss_alt', 'entry': 'First boss warning, danger_mark_palette not default (red_green)',
         'state': {'danger_mark_palette': 'red_green'},
         'note': f'The sentence without the colour word. {NOT_MODELLED} (LR102, R9).',
         'ref': REF + '5_UI53-3_m3_take_2_-_852x1846.webp'},
    ]


# ------------------------------------------------------------------ Hold to ride
def _in_kit(pid):
    """True once the kit holds the piece (w.part_size gives its size); False while it is to come."""
    try: w.part_size(pid, h=1); return True
    except Exception: return False


def _ride_words(mouse):
    """-> (words, note): `Hold to ride`; with the unlit mouse `Point to ride` (P2C-131 (e)), the key
    `run.teach.ride_point` (P2C-167 (b); in dk.strings since 3:30 PM MT, Dec 1, 2026, STATED by the text tools
    builder). The stand-in of free words ended with it; the note is None."""
    return K(POINT_KEY if mouse == 'point' else 'run.teach.ride'), None


def _ride_icon(S, x, cy, h, mouse=None):
    """-> (elements, width): the icon of the device last used (R8), h high where it is one piece, its left edge at x.
    mouse: 'point' or 'hold' (P2C-131 (e)): the mouse in place of the key caps."""
    if mouse:
        pid = MOUSE[mouse]; wd = r05(w.part_size(pid, h=h)[0])                # the kit's piece at its own shape
        return [el(Box(x, cy - h / 2, wd, h), f'mouse icon, {"left button lit" if mouse == "hold" else "unlit"}', icon=pid, icon_h=h)], wd
    if S.device == 'touch':                               # the ring and knob of the touch stick, small, the knob pushed
        rb = Box(x, cy - h / 2, h, h); k = r05(h * KNOB)
        knob = Box(rb.cx + PUSH[0] * h / 2 - k / 2, rb.cy + PUSH[1] * h / 2 - k / 2, k, k)
        # drawn by code in the touch stick's own colours (LR-K8), with a firm line: the kit's ring is painted for
        # 116 pt and more and its line is too thin to read at an icon's size. An order to the painters.
        lw = S.pt(2)
        return [ring(rb.outset(lw / 2), w.INK['stick_dark'], lw * 2, name='touch icon: ring shade'),
                ring(rb, w.INK['knob_rim'], lw, fill=w.INK['stick_in'], name='touch icon: the ring'),
                ellipse(knob, w.INK['knob_rim'], name='touch icon: the knob, pushed')], h
    ch = S.grown(S.cap_h, 'fine')
    if S.device == 'pad':                                 # the left stick, in the glyph family of the Settings row
        return [w.cap(S, Box(x, cy - ch / 2, ch, ch), 'L', kind='cap.stick', name='controller icon: left stick')], ch
    out = []; step = ch + S.pad_s / 2                     # the keyboard: W A S D, four caps side by side
    for i, g in enumerate('WASD'):
        out.append(w.cap(S, Box(x + i * step, cy - ch / 2, ch, ch), g, kind='key.square', name=f'key cap {g}'))
    return out, 3 * step + ch


def _ride_room(S, R):
    """Where Hold to ride stands -> (room, 'top' | 'middle' | 'bottom'). iPad and computer: under the knight, its
    foot at the top of the bottom fifth. Upright phone: in the middle between the slot rows and the knight.
    Sideways phone: at the top of the notices' room, level with slot row 1, under the clock (the lower part is the
    thumbs')."""
    c = R['caption']
    if S.is_upright: return c, 'middle'
    if S.is_phone: return Box(c.x, R['slots'].y, c.w, R['rider'].y - S.gap - R['slots'].y), 'top'
    foot = r05(S.screen.h * FOOT_AT)
    top = R['rider'].y1 + S.gap
    return Box(S.box.x, top, S.box.w, foot - top), 'bottom'


def ride(S, R, mouse=None):
    """Hold to ride (P2C-3): the library's lesson plate, the icon of the device last used before the words (R8),
    the words in `call` (P2-7), cream, the spark after them. P2C-41 (i): the spark is the kit's `timer.flourish`
    "at the lesson's height, in its own proportions"; the lesson's height is read as the height of its type (the
    role's drawn size): the star then stands about as high as the capitals and the piece is about as long as the
    painted one (about 39 pt beside the words on `5_UI29-3_m1`, read on the sheet)."""
    words, _ = _ride_words(mouse); role = 'call'
    ih = S.grown(S.cap_h, 'fine') if S.device != 'touch' else S.line_h(role)
    _, iw = _ride_icon(S, 0, 0, ih, mouse)
    fw, fh = w.part_size('timer.flourish', h=r05(S.drawn(role)))
    kw = dict(role=role, lines=1, lead=lambda bx: _ride_icon(S, bx.x, bx.cy, ih, mouse)[0], lead_w=iw, lead_h=ih,
              trail='timer.flourish', trail_w=fw, trail_h=fh)
    room, at = _ride_room(S, R)
    wd = w.notice_w(S, words, most=room.w, **{k: v for k, v in kw.items() if k != 'lines'})
    h = w.notice_h(S, words, wd, **kw)
    if wd > room.w + 0.01 or h > room.h + 0.01:
        raise LayoutError(f'{words.text} needs {wd:g} by {h:g} pt and its room is {room.w:g} by {room.h:g} on {S.name} at Text size {S.text_scale:g}')
    b = room.centre(w=wd)
    y = b.y if at == 'top' else b.y1 - h if at == 'bottom' else r05(b.cy - h / 2)
    e = w.notice(S, Box(b.x, y, wd, h), words, name=f'lesson {POINT_KEY if mouse == "point" else "run.teach.ride"}', **kw)
    e['pin'] = ride_pin(S)
    return [e]


# ------------------------------------------------------------------ the lessons over another screen
def _box_of(parent, name):
    """The box of a named element of the parent screen as laid, or None."""
    for e in getattr(parent, 'layout', {}).get('elements', []):
        if str(e.get('name', '')) == name and e.get('box'): return Box(*e['box'])
    return None


def _hand(S, scr, st):
    """P2C-2 (changes P2-41): the first hand's lessons stand in the rooms the level up screen keeps for them (its
    lesson_rooms()). Upright phone, iPad and computer: two lesson plates, `Choose a weapon or relic` under the head
    and the tools' lesson directly over the tools. Sideways phone: one plate with both, over the rows. The hand
    draws nothing there; this module draws the library's plate in each box as given, the tools' lesson broken at its
    sentence end (P2-57). Up to two lines is per plate."""
    second = st.get('lessons') == 2
    parent = chrome.parent(S, 'level_up', {'id': 'second_hand' if second else 'first_hand', 'state': dict(st)})
    scr.add(parent)
    # What the hand gives up to make room for the lessons is said on this screen too (R17: reported, not hidden).
    for line in getattr(parent, 'layout', {}).get('proposals', []):
        if line.startswith('MISS'): scr.propose('The level up screen under the lessons: ' + line)
    rooms = importlib.import_module('screens.level_up').lesson_rooms(S, dict(st))
    plates = rooms['plates']
    lu = importlib.import_module('screens.level_up')
    if (S.name, S.text_scale) in lu.LESSON_ONE:
        scr.propose('P2C-56 (f): this shape at this Text size carries one lesson a hand: `Choose a weapon or relic` on '
                    'the first hand, the tools\' lesson on the second, over the tools.')
    if second and not plates:
        if lu.lesson_waits(S, dict(st)):
            scr.propose('P2C-76 (d): this hand does not hold the tools\' plate, so it is drawn without it; the lesson '
                        'is not marked as shown and stands on the next hand that holds it.')
        else:
            scr.propose('No lesson on this hand: on this shape at this Text size both lessons stood on the first hand '
                        '(P2C-56 (f)).')
    for i, (box, words) in enumerate(plates):
        two = isinstance(words, (list, tuple)) and len(words) == 2
        words = list(words) if two else (words[0] if isinstance(words, (list, tuple)) else words)
        nt = notice(S, box, words, valign='middle', skin='lesson',
                    name='the first hand\'s lessons' if two else f'the {"second" if second else "first"} hand\'s lesson {i + 1}')
        scr.add(nt.els)
        for wd, p in zip(words if two else [words], nt.plans):
            break_notes(scr, p, f'the lesson `{wd.text}`')
        n = sum(p.n for p in nt.plans)
        if n > 2:
            scr.propose(f'The plate holds {n} lines here ({", ".join(str(p.n) for p in nt.plans)}); P2-5 says up to two a plate.')
        if nt.box.h < box.h - 0.5:
            scr.propose(f'STAND-IN: the level up screen keeps {box.h:g} {_u(S)} for this plate and the library\'s plate is '
                        f'{nt.box.h:g} {_u(S)} high; it stands in the middle of that room.')


def _four_lines(S, room, words, nt, parent, kw):
    """The Skip lesson on a line for each sentence start (the text tools' mark for `run.teach.first_chest`, the round
    4 pair): where the plate as laid (`nt`) parts a sentence across a line end and the mark gives a line more in the
    same words' box, the plate is laid as narrow as the mark's lines ask and that line higher, its foot where it
    was (directly over Skip). It stands only where nothing the chest screen draws over its dim layer lies under the
    taller plate. -> the notice, or None (the three lines stand)."""
    from screens.found_banner import _texts, _measure_style, lines_h, ROLE
    c = _texts(nt.els[0])[0]; n = nt.plan.n; cap = w._notice_cap(S, 3, ROLE) if hasattr(w, '_notice_cap') else 4
    if n >= cap: return None
    size = S.drawn(ROLE)
    T = measure.broken(words.text, _measure_style(c.get('style')), size, c['box'][2], 'sentence', pair_last=True, max_lines=n + 1)[1]
    if len(T) != n + 1: return None                       # no mark, or the lines as laid hold a sentence each
    side = c['box'][0]; h = lines_h(S, n + 1); want = [l for l, _ in T]
    for W in range(math.ceil(2 * side + max(x for _, x in T)) + 2, int(nt.box.w) + 1):
        box = Box(room.x, room.y1 - h, W, h)
        try: f = notice(S, box, words, lines=3, **kw)
        except LayoutError: continue
        if f.plan.n != n + 1 or [l.replace('\u00a0', ' ') for l in f.plan.lines] != [l.replace('\u00a0', ' ') for l in want]: continue
        over = False; seen_dim = False
        for e in parent:
            if str(e.get('name')) == 'dim layer': seen_dim = True; continue
            if not seen_dim or str(e.get('name')) == 'Skip': continue
            b = Box(*e['box'])
            if b.x < f.box.x1 and f.box.x < b.x1 and b.y < f.box.y1 and f.box.y < b.y1: over = True
        return None if (over or not seen_dim) else f
    return None


def _chest(S, scr, m):
    """R7: the Skip lesson on the reveal, the Collect lesson on the summary, each in the room the chest screen
    keeps free at its control (its lesson_room(), cut with the plate's own height)."""
    chest = importlib.import_module('screens.chest')
    st = dict(chest.FIRST_CHEST, **m['state'])
    parent = chrome.parent(S, 'chest', {'id': m['id'], 'state': st})
    scr.add(parent)
    room = chest.lesson_room(S, st)
    # The room starts at the control the lesson teaches (Skip at the left on the reveal); the plate is as wide as
    # its lines ask and stands at that end. On the summary the chest cuts the room to the plate (P2C-21 (f)).
    # On the summary's wide shapes the room lies in the foot row at Collect's left (P2C-101 (b)): the plate stands at
    # the room's right end, the button's side. Over Collect (upright phone; a room the row does not hold) it is centred.
    summary = st.get('beat') == 'summary'
    beside = summary and not S.is_upright and room.x1 < S.W / 2
    hug = 'left' if not summary else 'right' if beside else 'centre'
    # The lead, Dec 2, 2026, 2:57 and 3:06 AM MT (item 4): where the Skip lesson does not hold one sentence a line it
    # starts each sentence on a new line (the text tools' mark for this key), which can ask four lines at a larger
    # Text size: the library's `lines` is three for this key there (one more at a larger Text size is its own rule).
    more = 3 if (st['lesson'] == 'run.teach.first_chest' and S.text_scale > 1) else None
    kw = dict(valign='bottom', skin='lesson', name=f'lesson {st["lesson"]}', hug=hug)
    try: nt = notice(S, room, K(st['lesson']), lines=more, **kw)
    except LayoutError:
        if not more: raise
        nt = notice(S, room, K(st['lesson']), **kw)      # "If four lines do not hold, the three lines stand." (the lead, same mail)
    four = _four_lines(S, room, K(st['lesson']), nt, parent, kw) if more else None
    if four:
        up = four.box.y1 - four.box.h - room.y
        scr.propose(f'PROPOSAL of Project Planner (the lead\'s mail of 2:57 AM MT, Dec 2, 2026, item 4): this lesson does not hold one sentence a line here, '
                    f'so each sentence starts a new line ({" / ".join(four.plan.lines)}). The plate is {four.box.w:g} by {four.box.h:g} {_u(S)}, as narrow as '
                    f'those lines ask, and its top stands {-up:g} {_u(S)} over the room the chest screen keeps ({room.h:g} {_u(S)} high, counted for three lines): '
                    'nothing of the chest screen over its dim layer lies there. On three lines the plate was '
                    f'{nt.box.w:g} {_u(S)} wide ({" / ".join(nt.plan.lines)}).')
        nt = four
    if nt.box.w < room.w - 2 and hug != 'centre':        # a room rounded up by a point is the same arrangement
        scr.propose(f'The lesson\'s plate is as wide as its lines ask ({nt.box.w:g} of the room\'s {room.w:g} {_u(S)}) and stands '
                    f'at the room\'s {hug} end, {"beside Collect" if beside else "over Skip"}. Why: a lesson stands at the '
                    'control it teaches; a plate as wide as the room would centre the words away from it.')
    scr.add(nt.els)
    break_notes(scr, nt.plan, 'the chest lesson')


def _boss(S, scr, m):
    """Block `teach_captions 5`: on the upright phone the lesson stands under the warning banner; on the three wide
    shapes on one line at the foot, as painted, clear of the fixed stick."""
    bw = importlib.import_module('screens.boss_warning')
    base = [x for x in bw.moments() if x['id'] == 'warning_giant'][0]['state']
    st = dict(base, **m['state'])
    parent = chrome.parent(S, 'boss_warning', 'warning_giant', state=dict(m['state']))
    scr.add(parent)
    R = hud.rooms(S, bw.hud_state(st)); banner = bw.banner_box(S, st)
    key = 'run.teach.first_boss' if st['danger_mark_palette'] == 'default' else 'run.teach.first_boss_alt'
    words = K(key)
    if S.is_upright:
        top = banner.y1 + S.gap
        wd = grown_w(S, notice_w(S), S.box.w)
        room = Box(r05(S.box.cx - wd / 2), top, wd, R['rider'].y - S.gap - top)
        at = 'top'
    else:
        x0 = S.box.x if R.get('stick') is None else R['stick'].x1 + S.gap
        wd = w.notice_w(S, words, most=S.box.x1 - x0)
        x = min(max(x0, r05(S.screen.cx - wd / 2)), S.box.x1 - wd)       # in the middle; moved right only as far as clears the stick
        top = R['rider'].y1 + S.gap
        room = Box(x, top, wd, S.box.y1 - top); at = 'bottom'
    for e in parent.layout['elements']:                  # the boss's entry marker at the edge: never under the lesson
        if 'edge marker' in str(e.get('name', '')):
            mx, my, mw, mh = e['box']; h3 = w.notice_h(S, words, room.w)
            y0, y1 = (room.y, room.y + h3) if at == 'top' else (room.y1 - h3, room.y1)
            if my < y1 and my + mh > y0 and mx < room.x1 and mx + mw > room.x:
                if mx + mw / 2 > S.screen.cx: room = Box(room.x, room.y, mx - S.gap - room.x, room.h)
                else: room = Box(mx + mw + S.gap, room.y, room.x1 - mx - mw - S.gap, room.h)
    pin = boss_pin(S)
    if S.is_upright:                                     # under the banner: the banner's own pin where the parent lays one
        pin = next((e['pin'] for e in parent.layout['elements'] if e.get('name') == 'boss warning banner' and e.get('pin')), pin)
    nt = notice(S, room, words, valign=at, give=S.gap / 2 if at == 'top' else 0, skin='lesson', name=f'lesson {key}', pin=pin)
    scr.add(nt.els)
    break_notes(scr, nt.plan, 'the first-boss lesson')
    if not S.is_upright and nt.plan.n > 1:
        scr.propose(f'The first-boss lesson stands on {nt.plan.n} lines at the foot here (the block asks one): on one '
                    f'line it asks {w.notice_w(S, words):g} {_u(S)} and {room.w:g} lie right of the fixed stick.')
    if nt.gave:
        scr.propose(f'At this Text size the plate takes {nt.gave:g} {_u(S)} of the gap above the knight. Why: its lines '
                    'stand in no less; the type is not made smaller.')
    if S.is_upright:
        for x in STAND_INS: scr.propose(x)
    return [NOT_MODELLED + ' (LR102; R9: clock 05:00, a dash for level, health, gold and kills).']


def build(S, m):
    st = m['state']; mid = m['id']
    if st.get('device'): S = S.using(device=st['device'])
    scr = Screen(S, f'{TITLE}, {mid}', ID, ref=m.get('ref'))
    notes = []
    if mid.startswith('teach_ride'):
        hs = dict(st['hud'], device={'touch': 'touch', 'keys': 'keyboard', 'pad': 'controller'}[S.device])
        scr.add(chrome.hud(S, hs))
        mouse = st.get('mouse')
        scr.add(ride(S, hud.rooms(S, hs), mouse))
        scr.propose('Hold to ride shows one icon, that of the device last used (R8): the touch ring with its knob '
                    'pushed, the W A S D caps, or the left stick with L on it. Why: the icon is the steering cue; '
                    'a pushed knob says move the thumb better than a still one. On the computer, while Mouse control '
                    'is Steer, the mouse stands in place of the caps (P2C-131 (e), changes LR341): lit with `Hold to '
                    'ride` where Hold click to steer is on, unlit with `Point to ride` where it is off. Mouse control '
                    'is off by default (mouse_control_mode), so the caps are what a first ride shows.')
        scr.propose('Hold to ride stands on the notice plate (P2-5: every lesson), its words in `call` (P2-7), cream. '
                    'Why: the two points name the same lesson; the plate keeps the words read over a crowd.')
        scr.propose('iPad and computer: the plate\'s foot stands at the top of the bottom fifth, under the knight. '
                    'Upright phone: in the middle between the slot rows and the knight. Sideways phone: under the '
                    'clock, level with slot row 1. Why: Screen 15 names these places; on the phones the lower part is '
                    'the thumbs\'.')
        scr.propose('PROPOSAL (P2C-41 (i)): the spark after `Hold to ride` is `timer.flourish` as high as the lesson\'s '
                    'type (its drawn size), as wide as its own proportions give, on every shape and device. Why: '
                    '"at the lesson\'s height" read as the height of its words, which gives about the painted length; '
                    'half that height, the first build, gave a spark half the painted length. One lesson, one form '
                    '(the painting shows the spark on the touch shapes only).')
        if S.device == 'touch':
            scr.propose('The touch icon (ring and knob) is drawn by code in the touch stick\'s colours and is no stand-in: '
                        'P2C-131 (e), "for touch the ring and knob stay" (the painted hand is not used); the kit\'s '
                        '`stick.ring` is painted for 116 pt and more.')
        notes.append(f'Hold to ride fades as soon as the knight rides, or after {RIDE_S:g} s (teach_ride_caption_s).')
    elif mid in ('teach_first_hand', 'teach_second_hand'): _hand(S, scr, st)
    elif mid.startswith('teach_first_chest'): _chest(S, scr, m)
    else: notes += _boss(S, scr, m)
    lay = scr.layout()
    if mid.startswith('teach_ride') or mid.startswith('teach_first_boss'):
        lay['over_field'] = True; notes.append(OVER_FIELD_NOTE)
    if notes: lay['notes'] = notes
    return lay
