"""The build's own moments of Banish confirm, laid over the planning's module (screens/banish_confirm.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 6, 2026 by screens_helper_2 on the lead's order of 10:23 PM MT
(his ruling on the apps builder's question, after SCREENS-run.md l.1050 and l.1051): on the Banish prompt CANCEL
carries the cap of Back always (Esc on the keyboard, B on a controller); BANISH carries the cap of the confirm key
(Enter on the keyboard, A on a controller) and shows it only while BANISH holds the focus; by the finger no cap.

more() gives the planning's two moments again under the build's names (`banish_carried_not_approved`,
`banish_new_not_approved`), state and all. build() lays the planning's own layout and then, on the computer and the
iPad (the two shapes a cap is drawn on; the two phones are the planning's layout under the build's name), lays FOUR
pieces, each a child of its button as `tool banish cap B` is a child of `tool banish` on the hand:

    CANCEL cap keys (key.wide, Esc), CANCEL cap pad (cap.round, B), BANISH cap keys (key.wide, Enter),
    BANISH cap pad (cap.round, A).

The game's binder shows one of a button's two by `hidden` alone and writes the cap's word from the keys bound; it
moves no box. So the file plans the room: each cap stands at its button's trailing end, inside the rivet and its
air, on the plate's middle; the two of one button end on the same place; the button's `pad` keeps the widest of
its two caps and S.pad_s free at that end (the tool's own rule, level_up._tool), so the word stands in the room
the cap leaves whether the cap is shown or not.

THE ROOM IS THE LIBRARY'S TO PLAN, not a cut made after it: while the module's own build lays its prompt, the
library's count of a button's two ends (w._btn_ends) takes the cap's room with it for the prompt's two kinds, so
chrome.prompt() picks the pair's widths and the step of its words as it does for every prompt (G2R-5 (4), (5);
G2R-13 points 14 and 16). The library stacks a pair that does not hold side by side (the confirm above Cancel);
this prompt is ruled side by side (SCREENS-run.md l.1050, LR354: "cancel left and confirm right"), so the prompt
is asked again one step wider on the library's own ladder (chrome.prompt_widths) until the pair stands side by
side. No number is typed here: the caps are w.cap()'s, the ends the library's, the widths the ladder's.

As laid (the sample with no fact): where the planning's sample holds a focus (the computer: the keyboard used last,
CANCEL in focus) the keys' cap of the button in focus is shown and the other three carry `hidden`; where it holds
none (the iPad: played by the finger) all four do.
"""
END = '_not_approved'
CAPPED = ('computer', 'ipad')                     # the shapes a key cap is drawn on (the lead, Dec 6, 10:23 PM MT; the apps builder's point 1)
# button: (the planning's kind of it, the sample word of its key, the sample word of its controller button)
CAPS = {'CANCEL': ('second', 'Esc', 'B'), 'BANISH': ('main', 'Enter', 'A')}
KEYS, PAD = 'key.wide', 'cap.round'
SHOWN = 'keys'                                    # the piece the sample shows on the button that holds its focus (none where no button does)
FACTS = []                                        # what each build measured, for the report (read by nothing else)


def more(mod):
    return [dict(m, id=m['id'] + END,
                 note='NOT APPROVED. PROPOSAL moment (not in the list): `' + m['id'] + '` with the key caps of its two buttons on the '
                      'computer and the iPad (CANCEL: Back; BANISH: the confirm key, only while it holds the focus). ' + m['note'])
            for m in mod.moments()]


def _find(lay, name):
    def walk(e):
        if e.get('name') == name: return e
        for c in e.get('children') or []:
            got = walk(c)
            if got is not None: return got
        return None
    for e in lay['elements']:
        got = walk(e)
        if got is not None: return got
    raise LookupError(f'no element `{name}`')


def _card_bands(lay, S, kind):
    """LR487: the visible band is 12, 8 or 6; slice_pt names the corner.
    Only a build prompt and only its hand. Preserve the planning module's objects."""
    old, corner = {'computer': (25.588, 21.187), 'ipad': (17.059, 14.125),
                   'upright_phone': (12.794, 10.593), 'sideways_phone': (12.794, 10.593)}[S.name]
    if kind not in ('banish_new', 'banish_carried'):
        raise ValueError(f'unexpected Banish moment: {kind}')
    base = kind.replace('_', ' ')
    tail = ['dim layer', base, base + ' art', base + ' line 1', 'CANCEL', 'BANISH']
    els = lay['elements']
    hand, prompt = els[:-len(tail)], els[-len(tail):]
    if ([e['name'] for e in prompt] != tail or prompt[0].get('dim') != 'panel'
            or [e['dim'] for e in els if 'dim' in e] != ['play', 'panel']):
        raise ValueError(f'unexpected Banish prompt: {kind} {S.name}')
    cards = [e for e in hand if e.get('name', '').startswith('card ')]  # includes card pane
    extra = (S.name == 'sideways_phone' and S.text_scale > 1) or (S.name == 'ipad' and S.text_scale == 1.5)
    if (len(cards) != 3 + int(extra)
            or any(e.get('part') != 'card.frame.default' or not isinstance(e.get('children'), (list, tuple)) for e in cards)
            or any(('slice_pt' in e) != e.get('name', '').startswith('card ') for e in els)
            or not any(all(e['slice_pt'] == v for e in cards) for v in (old, corner))):
        raise ValueError(f'unexpected Banish hand: {kind} {S.name}')
    return dict(lay, elements=[dict(e, slice_pt=corner) if 'slice_pt' in e else e for e in hand] + list(prompt))


def build(mod, S, m):
    plain = dict(m, id=m['id'][:-len(END)])
    if S.name not in CAPPED: return _card_bands(mod.build(S, plain), S, plain['id'])
    from dk import widgets as w, chrome
    from dk.box import Box
    from dk.el import LayoutError
    def pieces_of(S_):
        return {name: {'keys': w.cap(S_, Box(0, 0, 9999, 9999), key, kind=KEYS), 'pad': w.cap(S_, Box(0, 0, 9999, 9999), pad, kind=PAD)}
                for name, (kind, key, pad) in CAPS.items()}

    def room_of(S_):
        """By the button's kind: its widest cap and the small room, AT THE TEXT SIZE ASKED (the library lays the screen
        again at 100% to learn the step a prompt's words keep, w._seen100: there the caps are the caps of 100%)."""
        ps = pieces_of(S_)
        return {CAPS[name][0]: max(c.b.w for c in ps[name].values()) + S_.pad_s for name in CAPS}

    pieces = pieces_of(S); room = room_of(S)
    most = {name: room[CAPS[name][0]] - S.pad_s for name in CAPS}
    ends, prompt = w._btn_ends, chrome.prompt
    on = [False]; asked = []

    def ends_with_cap(S_, kind, gold=False, h=None, icon=None):
        return ends(S_, kind, gold, h, icon) + (room_of(S_).get(kind, 0) if on[0] else 0)

    def side_by_side(S_, *a, **k):
        """The module's prompt, the caps' room counted, at the first width of the ladder where the pair is side by side."""
        on[0] = True
        try:
            first = k.get('width'); out = None
            for wd in [first] + [v for v in chrome.prompt_widths(S_)]:
                out = prompt(S_, *a, **dict(k, width=wd))
                l, r = out.buttons[0].b, out.buttons[-1].b
                asked.append((S_.text_scale, wd, abs(l.y - r.y) < 0.01))
                if asked[-1][2]: return out
            raise LayoutError(f'the pair of the Banish prompt stands side by side at no width of the ladder with its key caps ({asked})')
        finally: on[0] = False

    # The library keeps what a screen took at 100% by its build and its moment (w._AT100): the planning's layout and
    # this one are one build and one moment to it, so what it kept is dropped between the two, and after.
    memo = w._AT100['memo']
    memo.clear(); was = mod.build(S, plain)                               # the planning's own, for the measure of what the caps cost
    memo.clear(); w._btn_ends, chrome.prompt = ends_with_cap, side_by_side
    try: lay = mod.build(S, plain)
    finally: w._btn_ends, chrome.prompt = ends, prompt; memo.clear()
    rows = []
    for name, (kind, key, pad) in CAPS.items():
        e = _find(lay, name); old = _find(was, name); bw, bh = e['box'][2], e['box'][3]
        end = ends(S, kind, False, bh, None) / 2                           # a rivet and its air (the two ends alike for a word)
        shows = e.get('focus') is True                                     # the sample shows this button's cap
        # The word's room: where the sample shows the cap the button's `pad` ends it at the widest cap and the small room
        # (as on the tools, screens/level_up.py _tool); where it shows none the word keeps the middle of the whole plate,
        # so a button with no cap (by the finger; the confirm out of focus) is not a word aside of an empty room. In the
        # game the room ends at whichever cap is shown (src/ui/strip-words.ts capRooms), and the plate holds the word
        # beside its widest cap either way: the library planned it so (ends_with_cap above).
        if shows: e['pad'] = [w.r05(end), w.r05(end + room[kind])]
        kids = e.setdefault('children', [])
        for device, c in pieces[name].items():
            piece = dict(c); piece['name'] = f'{name} cap {device}'
            piece['box'] = [w.r05(bw - end - c.b.w), w.r05((bh - c.b.h) / 2), c.b.w, c.b.h]
            if not (shows and device == SHOWN): piece['hidden'] = True
            kids.append(piece)
        rows.append(dict(moment=m['id'], shape=S.name, text=S.text_scale, button=name, plate=[old['box'][2], bw], size=[old['size'], e['size']],
                         room=[round(old['box'][2] - 2 * end, 2), round(bw - 2 * end - room[kind], 2)], cap=most[name], small_room=S.pad_s,
                         caps={d: [c.b.w, c.b.h] for d, c in pieces[name].items()}))
    panel = [_panel(was)['box'], _panel(lay)['box']]
    for r in rows: r['panel'] = panel; r['asked'] = asked
    lay['notes'] = lay.get('notes', []) + [
        'NOT APPROVED, the build\'s own: the four key caps of the two buttons (the lead\'s ruling of Dec 6, 2026, 10:23 PM MT). Each '
        'plate holds its word beside its widest cap and the small room; a button whose cap the sample shows keeps that room by its `pad`, '
        'a button with no cap shown keeps its word in the middle. The binder shows one cap of a button by '
        f'`hidden` and moves no box. The planning\'s panel is {panel[0][2]:g} by {panel[0][3]:g}; with the caps\' room it is {panel[1][2]:g} by {panel[1][3]:g}.']
    import os, json
    if os.environ.get('DK_CAP_FACTS'):
        with open(os.environ['DK_CAP_FACTS'], 'a') as f:
            for row in rows: f.write(json.dumps(row) + '\n')
    return _card_bands(lay, S, plain['id'])


def _panel(lay):
    return next(e for e in lay['elements'] if str(e.get('part', '')).startswith('panel.') and e.get('effect') == 'panel_shadow')
