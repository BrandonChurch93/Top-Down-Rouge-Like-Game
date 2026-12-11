"""The build's own moments of the chest, laid over the planning's module (screens/chest.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 11, 2026 by the data's builder on the lead's mail of 10:27 AM MT
(row O3150, fault 47 of floor reader 7: the chest draws no cap on any window).

The rule: LR402 (game-plan/LEAD-RULINGS.md), "Key caps and controller caps show on menus whenever a keyboard or
a controller is the device last used, on every shape; with touch last used, none." The planning's module lays the
chest under a device with the focus ring alone (`chest_focus_collect`) and no cap, so the pieces are laid here.

WHICH CAP A BUTTON TAKES (game-plan/GAME-PLAN-settings.md, the bindings table):
  l.287, Chest opening: "`Space`/`Enter`/click skips reveal; Arrows/`Tab` + `Enter`/`Space` picks or collects;
         `R` triggers `Redraw`" and for a controller "`A` skips reveal or confirms";
  l.260, "Secondary action (Reroll / Redraw) | `R` | `X`".
THE LEAD'S RULING (a working pick; mail of Dec 11, 2026, 12:41 PM MT): "a button holds ONE cap. Where
GAME-PLAN-settings.md l.287 names two keys for one act, the cap is the FIRST key the row names for that act: skip
the reveal Space; pick or collect Enter; Redraw R. On a controller: A for the skip and the confirm, X for the
Redraw. The second key still works; it is only not drawn."
  Skip      Space or A.
  COLLECT   Enter or A.
  Redraw    R or X, its own key, shown also where Redraw is spent (as a spent tool of the hand keeps its cap).
The parts: a word on `key.wide`, one letter on `key.square`, a controller's letter on `cap.round`.

HOW IT IS LAID: NOTHING BUT A BUTTON'S INSIDE DIFFERS FROM THE PLANNING'S FILE (the second screens helper's ask of
Dec 11, 2026: his binder takes a button's caps, its `pad` and its word by the button's name, and follows nothing
else). The moment is the planning's own lay, every box where the planning's file has it, the plates too. Inside a
plate, as the hand's tools are laid (screens/level_up.py, _tool): the cap at the trailing end, on the plate's
middle; the word keeps the room before the cap, shown by the button's `pad`, the small room (S.pad_s) between.
Where the plate does not hold its content beside that room, it is as a tool of the hand does with a cap (the
fourth corrections list, point 23 (c)): the icon stays where the word holds at its own size beside it; else the
icon is not drawn; else the word steps down the kind's own ladder (w.button_sizes), the first step that holds.
Where no step holds without the icon either, the plate does not hold the cap: THAT BUTTON HOLDS NO CAP and stands
as the planning laid it, for the plate is the planning's and is not widened here; the file's note says so and the
lay says it aloud, a line each (`NO CAP`). MEASURED Dec 11, 2026, of 312 files (156 a device):
  a controller: every button holds its cap, in the 156.
  a keyboard:   53 files hold a button with no cap (the word caps of the kit's wide key):
    `Skip` with `Space`: the computer at the three Text sizes, the seven moments of the reveal (21 files, which
      hold no cap at all); short by 1.4, 19.4 and 36.4 pt at the least step, with 1,289.5 pt free at its right;
    `COLLECT` with `Enter`: `chest_summary_one`, `chest_summary_redraw_1`, `chest_summary_redraw_0` on the
      computer at 125 and 150%, the iPad and the upright phone at the three sizes, the sideways phone at 100 and
      150%; `chest_summary_no_redraw` and `chest_overflow` on the sideways phone at 150% (32 files; short by 1.2
      to 33 pt, with 0 to 16 pt free beside the plate on 27 of them). Redraw keeps its `R` there.
  Named to the lead as one point (what a player with a keyboard sees on those 53).
No number is typed here: the caps are w.cap()'s, the ends, the ladder and the widths the library's.

  `<moment>_keys_not_approved`   the moment with a keyboard used last, on the four shapes.
  `<moment>_pad_not_approved`    the moment with a controller used last, on the four shapes.
The caps are named `<the button's name> cap <letters>` (`Skip cap Space`, `COLLECT cap A`, `Redraw (1) cap R`).
"""
import re
END = '_not_approved'
# the moments the game carries (src/ui/layouts/CARRY.json, `screens.chest`), in its order
CARRIED = ('chest_lands', 'chest_open', 'chest_burst', 'chest_lock_in', 'chest_peak_one', 'chest_peak_three', 'chest_peak_five',
           'chest_summary_one', 'chest_summary_no_redraw', 'chest_summary_redraw_1', 'chest_summary_redraw_0', 'chest_overflow',
           'chest_war_chest')
# button (the head of its name): the library's kind of it, (letters, part) under a keyboard, (letters, part) under a controller
CAPS = {'Skip': ('tool', ('Space', 'key.wide'), ('A', 'cap.round')),
        'COLLECT': ('main', ('Enter', 'key.wide'), ('A', 'cap.round')),
        'Redraw': ('tool', ('R', 'key.square'), ('X', 'cap.round'))}
DEVICES = (('keys', 'a keyboard used last', 0), ('pad', 'a controller used last', 1))


def more(mod):
    by_id = {m['id']: m for m in mod.moments()}
    out = []
    for mid in CARRIED:
        m = by_id[mid]
        for dev, entry, _ in DEVICES:
            out.append(dict(m, id=f'{mid}_{dev}{END}', entry=f'{m["entry"]}, {entry}', state=dict(m.get('state') or {}, device=dev),
                            note=f'NOT APPROVED. PROPOSAL moment (not in the list): `{mid}` with {entry} (LR402: caps on every shape by '
                                 'the device last used): one cap a button, Skip\'s through the reveal, COLLECT\'s and Redraw\'s on the summary, '
                                 'each where the planning\'s plate holds it. ' + m.get('note', '')))
    return out


def _buttons(lay):
    """(element, the head of CAPS it is) of every button of the layout that takes a cap."""
    out = []
    def walk(e):
        name = str(e.get('name', ''))
        head = next((h for h in CAPS if name == h or (h == 'Redraw' and re.fullmatch(r'Redraw \(\d+\)', name))), None)
        if head and str(e.get('part', '')).startswith('button'): out.append((e, head))
        for c in e.get('children') or []: walk(c)
    for e in lay['elements']: walk(e)
    return out


def build(mod, S, m):
    from dk import widgets as w
    from dk.box import Box
    from dk.el import K, TOL
    dev = m['state']['device']; at = next(i for d, _, i in DEVICES if d == dev)
    plain = dict(m, id=m['id'][:-len(f'_{dev}{END}')])
    lay = mod.build(S, plain)          # the planning's own lay: no box of it is moved below
    Sd = S.using(device=dev); said = []; stepped = []; lacks = []
    for e, head in _buttons(lay):
        kind = CAPS[head][0]; bw, bh = e['box'][2], e['box'][3]
        caps = [w.cap(Sd, Box(0, 0, 9999, 9999), glyph, kind=part) for glyph, part in CAPS[head][1:]]
        c = caps[at]; room = c.b.w + S.pad_s          # the cap and the small room before it
        word = K(e['text_key'], **(e.get('vars') or {}))
        sizes = w.button_sizes(S, kind, bh)
        first = next((i for i, z in enumerate(sizes) if z <= e['size'] + TOL), len(sizes) - 1)          # the word's own step
        if abs(sizes[first] - e['size']) > TOL: lay.setdefault('_misses', []).append(f'`{e.get("name")}` stands at {e["size"]:g}, no step of its ladder {sizes}')
        def step(icon):
            for i in range(first, len(sizes)):
                if w._btn_content(S, word, kind, False, icon, i, bh) <= w.button_room(S, kind, bw, False, bh, icon) - room + TOL: return i
            return None
        icon = e.get('icon'); i = first if step(icon) == first else None          # the icon stays where the word holds at its own size beside it
        if i is None: icon = None; i = step(None)
        if i is None or bh < c.b.h:          # the plate does not hold the cap: the button stands as the planning laid it
            lacks.append(f'`{e.get("name")}` ({bw:g} by {bh:g} pt: its word holds at no step beside the cap `{CAPS[head][1 + at][0]}`, {c.b.w:g} by {c.b.h:g} pt)')
            continue
        if 'pad' in e: lay.setdefault('_misses', []).append(f'`{e.get("name")}` has a `pad` of its own: {e["pad"]}')
        if icon is None and e.get('icon'):
            stepped.append(f'`{e["name"]}` without its icon'); e.pop('icon'); e.pop('icon_h', None)
        if i != first:
            stepped.append(f'`{e["name"]}` at {sizes[i]:g} for {e["size"]:g}')
        if sizes[i] < e['size'] - TOL: e['size'] = sizes[i]
        lead = w._btn_ends(S, kind, False, bh, icon); trail = w._btn_ends(S, kind, False, bh, None) / 2          # a word's two ends are alike; an icon widens the leading one
        lead -= trail
        piece = dict(c); piece['name'] = f'{e["name"]} cap {CAPS[head][1 + at][0]}'
        piece['box'] = [w.r05(bw - trail - c.b.w), w.r05((bh - c.b.h) / 2), c.b.w, c.b.h]
        e['pad'] = [w.r05(lead), w.r05(trail + c.b.w + S.pad_s)]          # the room before the cap shown
        e.setdefault('children', []).append(piece); said.append(piece['name'])
    lay['screen'] = f'{mod.TITLE}, {m["id"]}'
    under = 'a keyboard' if dev == 'keys' else 'a controller'
    lay['notes'] = lay.get('notes', []) + [
        f'NOT APPROVED, the build\'s own: the cap of each button under {under} (GAME-PLAN-settings.md l.287 and l.260; LR402; the lead\'s '
        'ruling of Dec 11, 2026, 12:41 PM MT: one cap a button, the first key the row names)'
        + (': ' + ', '.join(f'`{n}`' for n in said) + '. Nothing but a button\'s inside differs from the planning\'s file: the cap, the `pad` '
           'that shows the room before it' + (', and ' + ', '.join(stepped) if stepped else '') + '.' if said else '.')
        + (' NO CAP on ' + '; '.join(lacks) + ': the plate is the planning\'s and is not widened here, and the button stands as the '
           'planning laid it.' if lacks else '')]
    for x in lacks: print(f'NO CAP  chest {m["id"]} {S.name} at {S.text_scale * 100:g}%: {x}')
    return lay

