"""The twins of a screen's moments for each device used last, asked of the planning's own module.

Laid Dec 11, 2026 by the data's builder for the keeper's rows O3154 to O3158 (floor reader 2: the caps of the World
map, the Loadout, the Outfitter, the Stable and the Store do not follow the device used last).

The rule: game-plan/LEAD-RULINGS.md LR402, "Key caps and controller caps show on menus whenever a keyboard or a
controller is the device last used, on every shape; with touch last used, none"; game-plan/GAME-PLAN-settings.md
l.254 and its table l.256 to l.266 (each action's key and its button).

What the planning lays: a moment's file holds the caps of ONE device, the keyboard's on the computer and none on
the three touch shapes (but the one moment of each screen it lays under a controller's focus). Each of the
planning's modules takes the device used last from the shape (S.using(device=...), dk/shapes.py) and lays its
legend by it, so nothing is composed here: the module is asked for the same moment with the other device.

  `<moment>_keys_not_approved`   the moment with a keyboard used last, on the three touch shapes (the computer's
                                 own file is that already); on the computer too for a screen of CARRY.json, whose
                                 moments are carried on all four shapes or counted missing.
  `<moment>_pad_not_approved`    the moment with a controller used last, on the four shapes.
The shape of the names and which shapes hold which twin are the third screens helper's (his mail of Dec 11, 2026,
12:08 PM MT); his binder (src/ui/device-caps.ts, bindScreenCaps) takes from a twin its key legend, the ground
under it and the caps of a button, by their names, and follows nothing else of it.
"""
import json, os

END = '_not_approved'
COMPUTER = 'computer'
DEVICES = (('keys', 'a keyboard used last', 'the keyboard\'s caps'), ('pad', 'a controller used last', 'the controller\'s caps'))


def carried(repo, name):
    """The ids of the moments of a screen the game carries, the planning's and the build's own: the screen's list
    under src/ui/carry/ (carry-screen.mjs) or its two lists of src/ui/layouts/CARRY.json (carry-layouts.mjs). A twin
    is no moment to lay a twin of. With them, whether the screen is one of CARRY.json's: a moment named there is
    carried on all four shapes or the carry counts its files missing, so the keyboard's twin is laid on the
    computer too (as the hand's and the chest's are)."""
    own = os.path.join(repo, 'src', 'ui', 'carry', f'{name}.json')
    whole = not os.path.exists(own)
    if not whole:
        c = json.load(open(own, encoding='utf-8')); ids = list(c.get('moments', [])) + list(c.get('build', {}).get('moments', []))
    else:
        c = json.load(open(os.path.join(repo, 'src', 'ui', 'layouts', 'CARRY.json'), encoding='utf-8'))
        ids = list(c['screens'].get(name, [])) + list(c['build'].get(name, []))
    return [i for i in ids if not any(i.endswith(f'_{dev}{END}') for dev, _, _ in DEVICES)], whole


def twins(mod, moments, whole=False):
    """The two twins of each moment given (the planning's or the build's own, as its module's moments() or more()
    gives it), on the shapes the moment is laid for; the keyboard's on the computer only where `whole`."""
    from dk import shapes
    out = []
    for m in moments:
        base = m['id'][:-len(END)] if m['id'].endswith(END) else m['id']         # the build's ending stands once, after the device
        for dev, entry, caps in DEVICES:
            on = [s for s in m.get('shapes', shapes.NAMES) if whole or s != COMPUTER or dev != 'keys']
            if not on: continue
            out.append(dict(m, id=f'{base}_{dev}{END}', entry=f'{m["entry"]}, {entry}', shapes=on, twin_of=m['id'], twin_device=dev,
                            note=f'NOT APPROVED. PROPOSAL moment (not in the list): `{m["id"]}` with {entry} (LR402: caps on every shape by '
                                 f'the device last used): {caps}, laid by the planning\'s module for that device. ' + m.get('note', '')))
    return out


def build(mod, S, m, own=None):
    """The moment a twin is of, laid by its own build (`own(mod, S, m)`; left out: the module's) on the shape with
    the twin's device used last. A moment that is no twin is laid as it is.

    Where the module cannot lay the moment under the device on a shape and Text size (its LayoutError: no room for
    the legend's row), THAT FORM HOLDS NO CAPS: it stands as the moment itself is laid there, the file's `notes` say
    so and the lay says it aloud, a line each (`NO CAPS`). So a twin is whole on every form its moment is."""
    lay_of = (lambda S_, m_: own(mod, S_, m_)) if own else mod.build
    if 'twin_device' not in m: return lay_of(S, m)
    st = dict(m['state']); st.pop('device', None)          # the device is the shape's word here, on every shape
    of = {k: v for k, v in m.items() if k not in ('twin_of', 'twin_device')}
    try: lay = lay_of(S.using(device=m['twin_device']), dict(of, id=m['twin_of'], state=st))
    except Exception as e:
        if not any(c.__name__ == 'LayoutError' for c in type(e).__mro__): raise          # the library's own word that the form does not hold; any other stop is a stop
        lay = lay_of(S, dict(of, id=m['twin_of']))
        why = ' '.join(str(e).split())
        lay['notes'] = lay.get('notes', []) + [f'NOT APPROVED, the build\'s own: NO CAPS on this form. The planning\'s module does not lay `{m["twin_of"]}` '
                                               f'under {"a keyboard" if m["twin_device"] == "keys" else "a controller"} here ({why}), so the form stands as the moment itself is laid.']
        print(f'NO CAPS  {mod.ID} {m["id"]} {S.name} at {S.text_scale * 100:g}%: {why[:160]}')
    lay['screen'] = f'{mod.TITLE}, {m["id"]}'
    return lay
