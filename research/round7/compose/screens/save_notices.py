"""Storage and tab notices (list id save_notices; SCREENS-menus.md lines 14, 476, 530; GAME-PLAN-exact-rules.md H6, H7,
H9, I5, I7; GAME-PLAN-settings.md lines 65, 248, 256; RULINGS-6 M31, M32, M33 and rules BN, FX).
Five of the six moments draw nothing of their own: each is another writer's view with the library's standing banner
(rule BN) or in its read-only state, so the view and the notice are seen together as the player meets them. The
sixth, a save this build cannot read, is a view of its own before the Title; the seventh is that view with the
sentence for a broken save (`menu.save.unreadable`, N3 of NEW-SMALL-RULINGS.md; the writers' asks sheet item 83,
P2C-143 (c) and (u): the key is in the library's text since Dec 1, and the moment is drawn).

RULINGS-G2 Part 2 (blocks `remap_keys 8`, `9`, `10` in part2/prompts.md; SHARED S3; P2-44, P2-54):
  the banner is the library's: its buttons `small`, `Take over` gold, `Retry save` and `Export code` iron, its
  words `label`, the buttons in a second row where the words do not stand beside them (S3).
  Nothing of the banner is drawn here: chrome.banner is S3 since the library's stamp of 2:29 AM MT, Dec 1.
  The view of a save that cannot be read: one panel with the head part (seal, `SAVE NOT LOADED` in `display2`,
  rule: P2-44, key `menu.save.incompatible_title` of P2-54), the sentence in `body` Bold, three buttons stacked at
  one width and one step: `EXPORT CODE` (`menu.save.export_code`, P2C-88) main and in focus, `PLAY WITHOUT SAVING` second, `DELETE SAVE` warn (M32).
Run:  python3 make.py save_notices --text-scale all --no-render
"""
from dk import chrome, widgets as w
from dk.box import Box
from dk.chrome import Screen
from dk.el import K, TOL

ID = 'save_notices'
TITLE = 'Storage and tab notices'
SHEETS = ['UI69', 'UI34']           # Round 6 UI69-1 to UI69-4 (m6 the cannot-save banner, m7 the other tab); Round 5 UI34-1, UI34-2 m6, m7

R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 '
FX_LABEL = 'Layout fixture: values not modelled'      # STATED rule FX (LEAD-RULINGS.md line 159)

HEAD = 'menu.save.incompatible_title'      # P2-54: live in the tool's text (MEASURED 1:22 AM MT: it reads SAVE NOT LOADED)


def moments():
    return [
        {'id': 'cannot_save_banner', 'entry': 'Storage fails; Main, the gear, Display', 'state': {'parent': ('settings', 'group_display'),
         'banner': 'cannot_save'}, 'ref': R6 + 'UI69-3_m6_c take 2 - Clean - 794x1741.webp',
         'note': 'Progress cannot be saved with Retry save and Export code, under the header of Settings, Display; the rows move down '
                 'by its height and the list scrolls. Save A held in memory'},
        {'id': 'cannot_save_first_launch', 'entry': 'First launch, storage blocked', 'state': {'parent': ('title', 'first_ride'),
         'banner': 'cannot_save'},
         'note': 'The same banner at the top of the Title on a fresh profile (temporary mode, exact rules I7); RIDE keeps the focus'},
        {'id': 'other_tab', 'entry': 'A second tab; Main, the gear, Save', 'state': {'parent': ('settings', 'group_save'),
         'banner': 'other_tab', 'over': {'read_only': True}}, 'ref': R6 + 'UI69-3_m7_c take 2 - Clean - 794x1741.webp',
         'note': 'Dusk Knight is open in another tab with Take over, under the header of Settings, Save, on Save A read-only: '
                 'Save status says so; Export, Import and Delete are dimmed'},
        {'id': 'other_tab_read_only', 'entry': 'A second tab; the Title, RIDE', 'state': {'parent': ('main_menu', 'saved'),
         'banner': 'other_tab', 'over': {'read_only': True, 'read_only_line': 'menu.save.other_tab'}},
         'note': 'Main on Save A in the read-only second tab (M33): the banner; the Resume card, LEVEL SELECT, UPGRADES and STORE '
                 'dimmed with one reason line; the gear still opens Settings'},
        {'id': 'incompatible', 'entry': 'Launch with local data this build cannot read', 'state': {'view': 'incompatible'},
         'note': f'A view of its own before the Title (M32): the notice, then EXPORT CODE (in focus), PLAY WITHOUT SAVING, DELETE SAVE. '
                 f'{FX_LABEL}: the plan holds no such save'},
        {'id': 'unreadable', 'entry': 'Launch with local data that is damaged', 'state': {'view': 'incompatible',
         'sentence': 'menu.save.unreadable'},
         'note': f'Not in the list; asked by the lead (the writers\' asks sheet item 83, P2C-143 (c)): the same view with the sentence '
                 f'for a broken save (N3) in the place of the one for a newer version. {FX_LABEL}: the plan holds no such save'},
        {'id': 'controller_lost_menu', 'entry': 'Settings, Display, a controller in use; unplug it', 'state': {'parent': ('settings',
         'focus_rail_and_row'), 'over': {'legend': False}, 'lost': True},
         'note': 'Nothing new is drawn (GAME-PLAN-settings.md line 256): no panel; the ring stays on Screen shake. On the computer '
                 'the legend now names keys; on the touch shapes the controller legend is gone'},
    ]


# ------------------------------------------------------------------ the view of its own: a save that cannot be read
def _incompatible(S, scr, sentence='menu.save.incompatible'):
    # sentence: `menu.save.incompatible` for a save of a newer version, `menu.save.unreadable` for a broken one (N3).
    # The width: no painting and no named value, so the library's least for this head stands (SHARED S7: "Where no
    # value is named the library's least stands"); the upright phone takes its full column.
    small = S.name == 'sideways_phone'
    # P2C-88 (a), (d): a command plate's word is in capitals; the gold plate takes `menu.save.export_code`
    # (`menu.save.export_btn`, `Export code`, stays for the small plates inside notices).
    acts = [('menu.save.export_code', 'main'), ('menu.save.play_unsaved', 'second'), ('menu.save.delete_btn', 'warn')]
    bhs = [S.kind_h(k) for _, k in acts]
    # P2C-64 (c): on the sideways phone the notice takes width up to the design box before its sentence scrolls:
    # its least width, then the library's own ladder for a prompt, then the design box (what chrome.prompt walks).
    least = chrome.panel_width(S, K(HEAD), word2=True)
    lad = [least] + [v for v in [S.pt(x) for x in chrome.PROMPT_W] + [S.box.w] if least + TOL < v <= S.box.w + TOL]
    # P2C-88 (g): the plate is widened, not the word stepped down: the panel takes the first width of that ladder at
    # which every button holds its word at its full size (`PLAY WITHOUT SAVING` on the sideways phone). Where the
    # design box gives no such width the library's step stands.
    # P2C-110 (a): a panel that picks its own width takes the first rung at which every button holds its word at its
    # full size with a whole S.pad_s of air to each rivet (the library's room keeps half of it at each end, so the
    # plate is asked S.pad_s narrower); where no rung gives that, the first that holds at the floor (the half); where
    # none holds, the library's step (the upright phone's column, P2C-110 (b)).
    def full(pw, air=0):
        return all(w.button_step(S, pw - 2 * S.panel_in - air, K(k), kind) == 0 for k, kind in acts)
    aired = [pw for pw in lad if full(pw, S.pad_s)]; held = [pw for pw in lad if full(pw)]
    base = aired[0] if aired else held[0] if held else lad[-1]
    widths = [base] + ([v for v in lad if v > base + TOL] if small else [])
    for pw in widths:
        iw = pw - 2 * S.panel_in
        line = w.L(K(sentence), 'body', tone='bold', lines=5, brk='sentence')     # P2C-64 (d)
        # The give-way order where the height is short: the padding to 8 pt, then the head's rule (SHARED N5).
        for pad, rule in ((S.pad, True), (S.pad_min, True), (S.pad_min, False)):
            H = w.head_h(S, iw, K(HEAD), small=small, rule=rule, word2=True)
            # the two ways on stand together; the destructive one stands apart under them (the padding, not the gap)
            content = line.h(S, iw) + pad + sum(bhs) + S.gap + pad
            ph = max(H.h + S.pad_s, S.panel_in) + content + S.panel_in
            if ph + H.over <= S.box.h + TOL: break
        if ph + H.over <= S.box.h + TOL: break
    told = []; well = None
    if ph + H.over > S.box.h + TOL and S.text_scale > 1:
        # P2C-27: at Text size 125% and 150% the head and the buttons never move and are always in view; what lies
        # between them (here the one sentence) stands in a well that scrolls, two whole lines in view at the least,
        # clipped at its top and foot only (P2-52). The head keeps its rule where two whole lines then still stand.
        for rule in (True, False):
            H = w.head_h(S, iw, K(HEAD), small=small, rule=rule, word2=True)
            well = S.box.h - H.over - max(H.h + S.pad_s, S.panel_in) - S.panel_in - (pad + sum(bhs) + S.gap + pad)
            if well + TOL >= S.line_h('body', 2): break
        ph = S.box.h - H.over
        told.append(f'P2C-27: on the {S.name} at Text size {S.text_scale * 100:g}% the sentence stands in a well {well:g} pt high that '
                    f'scrolls; the head and the three buttons do not move.')
    elif ph + H.over > S.box.h + TOL:
        # At Text size 100% the head would take its next step down (P2C-27; w.panel(step=)); no shape needs it today
        # (MEASURED: the view holds on all four at 100% and 125%), so a miss here is told, not cured in silence.
        told.append(f'MISS: the panel on the {S.name} at Text size {S.text_scale * 100:g}% asks {ph + H.over:g} pt of height and the '
                    f'design box has {S.box.h:g} (over by {ph + H.over - S.box.h:g}).')
    steps = [w.button_step(S, pw - 2 * S.panel_in, K(k), kind) for k, kind in acts]
    if base > least + TOL:
        told.append(f'P2C-88 (g), P2C-110 (a): on the {S.name} the panel takes the rung of {base:g} and not its least {least:g}, so that every button '
                    f'holds its word at its full size' + (f' with a whole {S.pad_s:g} of air to each rivet' if aired else ' (at the floor of air)')
                    + f' (the plates are {base - 2 * S.panel_in:g} wide).')
    if any(steps):
        told.append(f'P2C-88 (g): on the {S.name} a button\'s word stands a step down (steps {steps}) in a plate {pw - 2 * S.panel_in:g} wide; '
                    f'the design box gives no wider panel (P2C-110 (b)).')
    if pw > base + TOL:
        told.append(f'P2C-64 (c): on the {S.name} at Text size {S.text_scale * 100:g}% the panel is {pw:g} wide (the rung that holds its buttons is {base:g}; '
                    f'the design box is {S.box.w:g}) and asks {ph + H.over:g} pt of {S.box.h:g}' + ('.' if well is None else '; the sentence still scrolls.'))
    scr.add(w.backdrop(S))
    b = S.box.centre(pw, min(ph + H.over, S.box.h)); b = Box(b.x, b.y + H.over, b.w, b.h - H.over)     # the seal's rise stays in the design box
    p = scr.add(w.panel(S, b, head=K(HEAD), small=small, rule=rule, word2=True, name='recovery panel'))
    room = p.inner
    if well is not None:
        wb, room = room.cut_top(well, pad)
        lst = w.Scroll(S, wb, name='notice well'); cw = lst.content.w
        lst = w.Scroll(S, wb, content_h=max(line.h(S, cw), well), name='notice well')
        lst.add(line.make(S, Box(0, 0, cw, line.h(S, cw)), align='center', name='incompatible notice'))
        scr.add(lst)                             # the library's list is clipped at its top and foot only (P2-52)
    else:
        lb, room = room.cut_top(line.h(S, iw), pad)
        scr.add(line.make(S, lb, align='center', name='incompatible notice'))
    for i, ((key, kind), bh) in enumerate(zip(acts, bhs)):
        bb, room = room.cut_top(bh, S.gap if i == 0 else pad)
        scr.add(w.button(S, bb, K(key), kind, focus=S.shows_focus and i == 0))
    scr.propose('The recovery view is one panel on the plain iron floor, with no header, no Back arrow and no X. Why: it stands '
                'before the Title, so there is nowhere to go back to; the three buttons are the only ways on (M32).')
    scr.propose('The three buttons are stacked on every shape: EXPORT CODE, PLAY WITHOUT SAVING, then DELETE SAVE with more room '
                'above it. Why: one order to learn; the safe act is first and in focus, the destructive one last and apart.')
    # N3: a save of a newer version reads `menu.save.incompatible`, a broken one `menu.save.unreadable`; the view is
    # the same but for the sentence (the writer's PROPOSAL of Nov 30 that the second sentence was owed is answered).
    return told


def build(S, m):
    st = m['state']
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref'))
    if st.get('view') == 'incompatible':
        told = _incompatible(S, scr, st.get('sentence', 'menu.save.incompatible'))
        lay = scr.layout()
        lay['notes'] = [FX_LABEL + ' (rule FX): no checked save is one this build cannot read; the view shows no value of a save.'] + told
        return lay
    module, moment = st['parent']
    over = dict(st.get('over') or {})
    device = None
    if st.get('lost'):
        # The controller is gone. Computer: the keyboard takes over, the ring stays and the legend names keys.
        # Touch shapes: the ring stays until the first touch; the legend goes with the controller.
        device = 'keys' if not S.is_touch else 'pad'
        if not S.is_touch: over.pop('legend', None); over['device'] = 'keys'      # the parent's moment names a controller
        scr.propose('After a controller is unplugged on a menu the ring stays where it was; on a touch shape the caps legend goes '
                    'at once, on the computer it changes to keys. Why: the legend must not name buttons that are no longer there.')
    scr.add(chrome.parent(S, module, moment, state=over or None, banner=st.get('banner'), device=device))
    if st.get('banner'):
        scr.propose('The moment is the parent view built whole with the banner of rule BN on it, and nothing drawn over it. Why: '
                    'the banner moves the view down by its height, so only the parent can lay it truly.')
    return scr.layout()
