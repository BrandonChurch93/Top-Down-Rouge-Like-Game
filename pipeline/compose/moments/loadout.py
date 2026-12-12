"""The build's own moments of the Loadout, laid over the planning's module (screens/loadout.py is not changed).

NOT APPROVED: Brandon has not seen it. Laid Dec 11, 2026 by screens_helper_2 for floor reader 1's red (d) of the
keeper's row of rev 278 (tests/ui/binders/loadout-turn-shown.test.ts): "the Loadout shows no turned figure". The
plan turns the figure on the Loadout as on the Store, the Outfitter and the Stable (game-plan/GAME-PLAN-settings.md
l.249, l.295; game-plan/SCREENS-menus.md l.529); the planning's module lays no turn, and no rider is painted
turned. The Store's own `preview_turned` lays the library's placeholder `TURNED` in the look's place (store.py
look_show: ART OWED, no kit part). build() below lays that placeholder in the figure's own box, where the
preview's turning gives the figure's picture, as moments/stable.py does for the mount in its stall; every other
element of the module's build stands as the module lays it.

THE FOUND WEAPONS (row O196, the Loadout's half; laid Dec 11, 2026 by screens_helper_2 for floor reader 10's red
tests/app/loadout-found.test.ts): the build carried the Loadout of Save A alone, whose Found weapons say that none
is revealed, so a weapon found and not bought stood nowhere on the Loadout (game-plan/GAME-PLAN-exact-rules.md
l.71, E3: "add the weapon to the Armoury and Store and Loadout sale"; SCREENS-menus.md l.501: "with explicit `BUY`
outside the starter choices"). The planning composed Save B alone (two found weapons); a player holds from one to
all of the catalogue's. `found_<n>_not_approved`, one a count, is the module's own build of Save A's Loadout with
n found weapons revealed; the binder shows the account's own in the tiles (src/ui/binders/loadout.ts).
"""
OWED = 'TURNED'         # the placeholder the Store's `preview_turned` lays (store.py look_show)
BASE = 'save_a'


def more(mod):
    by = {m['id']: m for m in mod.moments()}
    base = by[BASE]
    return [
        {'id': 'ride_turned_not_approved', 'entry': 'Loadout, the right turn arrow tapped once (rev 278, thing (d))',
         'state': dict(base['state']), 'turned': 1,
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): the Loadout as `save_a` lays it, the figure turned one step. No '
                 'rider is painted turned: ART OWED, the placeholder `TURNED` (no kit part) in the figure\'s own box, the one the '
                 'Store\'s `preview_turned` lays for a look. The arrows, the plinth, the tiles and the lines stand as in `save_a`.',
         **({'shapes': base['shapes']} if 'shapes' in base else {})},
    ] + _found(mod, base)


FOUND = 'F'             # the head of the name of a save of this file's own making, by its count of found weapons


def _hardest_first(mod):
    """The weapons that can be found, the longest word of a name first (then the longest name, then the catalogue's
    order). The module lays the found weapons in the form its names hold in (found_plan: the wide tile, else the
    tall one "where a word of a name does not hold"), and a count's file shows whichever weapons the account has
    found: so a count is laid with the names that ask the most, and every other name holds where those do
    (tests/ui/binders/g2-loadout-found.test.ts reads every weapon in every tile). They stand in the catalogue's
    order, as the binder lays an account's own: a count's file, bound with what it shows, is itself."""
    things = mod.findable(); name = lambda i: mod.N(i).text
    return sorted(things, key=lambda i: (-max(len(x) for x in name(i).split()), -len(name(i)), things.index(i)))


def _found(mod, base):
    """The Loadout of a save that has found weapons, one moment a count (row O196, the Loadout's half)."""
    out = []
    things = _hardest_first(mod)
    for n in range(1, len(things) + 1):
        mod.SAVES[f'{FOUND}{n}'] = dict(mod.SAVES[base['state']['save']], revealed=tuple(i for i in mod.findable() if i in things[:n]))
        out.append({'id': f'found_{n}_not_approved', 'entry': f'Land view, START, a save with {n} of the found weapons revealed (row O196)',
                    'state': dict(base['state'], save=f'{FOUND}{n}'), 'found': n,
                    'note': f'NOT APPROVED. PROPOSAL moment (not in the list): the Loadout as `save_a` lays it, {n} of the found weapons in the '
                            'Found weapons, each with its picture, its name, coin and price and BUY, as the module lays `save_b_found`. '
                            'On the iPad and the computer the box takes half the column under the figure at most and the weapons beyond '
                            'scroll inside it (the module lets the box grow until the figure has no room: this file\'s _found_box).',
                    **({'shapes': base['shapes']} if 'shapes' in base else {})})
    return out


def build(mod, S, m):
    """mod.build, the figure's picture on the plinth giving its box to the library's placeholder (a turned
    moment), and the found weapons kept to their share of the column under the figure (a moment of found weapons)."""
    real = mod.w.turning
    legend, box = mod.key_legend, mod.found_box
    body = []

    def turning(S_, *a, **k):
        t = real(S_, *a, **k)
        if t.art is not None:
            t[0] = mod.w.placeholder(S_, t.art, OWED)
            t[0]['note'] = 'ART OWED: no rider is painted turned; the placeholder stands in the figure\'s own box (not approved)'
        return t

    def key_legend(S_, within, *a, **k):
        made = legend(S_, within, *a, **k)
        del body[:]; body.append(made.rest)          # the room under the head and over the legend: the two columns are as high
        return made

    if m.get('turned'): mod.w.turning = turning
    if m.get('found'): mod.key_legend = key_legend; mod.found_box = lambda S_, *a: _found_box(mod, box, body, S_, *a)
    try: return mod.build(S, m)
    finally: mod.w.turning = real; mod.key_legend = legend; mod.found_box = box


def _found_box(mod, real, body, S, x, y, width, save, at, ring, where):
    """mod.found_box, kept to its share of the column where it stands under the figure (iPad, computer; on a phone
    it lies in the column that scrolls and stands as the module lays it).
    THE FAULT IT CURES (MEASURED Dec 11, 2026, the module's own build with every count of found weapons): under
    the figure the box grows by a row a weapon and the figure gives the height, to nothing: with the eight found
    weapons of the catalogue 17 of the 24 files of the two shapes with five or more did not build (`Low: the
    preview's figure has 801.5 by 41.5 pt`, a box of a size under zero, the box over `Back`).
    PICK (rule 24, mine; P2-47 keeps the figure from S.loadout_preview_min on every shape and names no share for
    these two): the box takes HALF the column at most, the figure being what the screen is for (SCREENS-menus.md
    l.582: "the large preview always shows what rides out"); the weapons beyond lie in a list that scrolls inside
    the box's own frame, laid by the library's `fitted` (the bar's room kept only where it scrolls, the foot
    settled by the library's foot rule), each weapon laid by the module's own found_box at the list's width."""
    out, h = real(S, x, y, width, save, at, ring, where)
    if S.is_phone or not body: return out, h
    w = mod.w
    cap = mod.r05((body[0].h - S.gap) / 2)
    if h <= cap + 0.01: return out, h
    over = w.section_pill_h(S) / 2; top = max(mod.grp_in(S), over + S.pad_s / 2); side = mod.grp_side(S)
    room = mod.Box(x + side, y + over + top, width - 2 * side, cap - over - top - mod.grp_in(S))

    def fill(lst):
        els, _ = real(S, -side, -(over + top), lst.content.w + 2 * side, save, at, ring, {})
        lst.add(els[2:]); lst.settle()

    lst = w.fitted(S, room, fill, name='found weapons list')
    h = over + top + lst.window.h + mod.grp_in(S)
    frame = mod.Box(x, y + over, width, h - over)
    return [mod.part(frame, mod.GROUP_FRAME, name='found weapons'), w.section_head(S, frame, mod.K('menu.store.found_heading'), form='pill', rail=True), lst], h
