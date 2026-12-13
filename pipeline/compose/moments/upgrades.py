"""The build's own moments of Upgrades, laid over the planning's module (screens/upgrades.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 3, 2026 by screens_helper_2. The planning's module lays every
form of the detail card and of REFUND from a state (wallet, ranks, owned, selected), and its list composes each
form once. Three states an account stands in have no file, so the game's binder can only show them on a file of
another form (src/ui/binders/upgrades.ts):
  a single purchase owned and picked: the module lays no plate, `Owned` in BUY's place (N11); the list shows an
    owned single only in its row (`maxed_and_owned`), never picked;
  nothing bought and a single purchase picked: the dead REFUND under `No upgrades to refund.` beside a single's
    card; the list lays that reason only beside a rank the wallet pays (`refund_none`, `first_defeat_buy`);
  nothing bought and a rank the wallet cannot pay: both reasons at once, the forge as a new profile first opens
    it (exact rules H1: a new profile holds nothing).
own() below asks the module for the three in its own state; build() is the module's, unchanged.

WHERE NO LIST STANDS, IN THE ROOM UNDER THE SAVE'S BANNER (the keeper's row O3467; the lead's sb94 (5)(c), way 1).
Rule BN (game-plan/SCREENS-menus.md l.511): the banner stands "directly under the header bar where the view has
one ... What is under it moves down by its height and a scrolling frame gives the room". Where the module lays every
purchase on the page at once and no list scrolls (MEASURED Dec 13, 2026: the computer at the first Text size, and
no other window), nothing gives the room: the game's law (src/ui/save-banner.ts) leaves such a file as it was and
the banner is not laid. roomed() below composes each moment the game carries of this screen once more under each
banner, FOR THOSE WINDOWS ALONE, by the module's own build handed the page begun under the banner
(pipeline/compose/banner_room.py `build`): its own give-way order then runs, and it lays the list it lays wherever
the page is shorter. The banner is the library's own, at the top of the page: this view has no header bar, and
the law's own place for a view without one is the same. Which windows: asked of the module itself, the ones in
which its calm layout of a moment at the first Text size holds no list that scrolls; none is typed here.
PICK O3467-1 (l.511 is silent on a view that holds no scrolling frame; the row asks a composed form): the form is
the planning's own module run for the lower page, no line of it changed and no box laid here. Undo: take
`roomed(mod)` out of more(), and the names it made out of src/ui/carry/upgrades.json.
PICK O3467-3 (no line of the plan; the carry's own rule, tests/ui/carry.test.ts: a moment held in a window at the
first Text size is held there at every Text size): in such a window the room's form is laid at EVERY Text size,
also where the calm layout at a larger size holds a list and the banner could be laid over it (row O3466,
src/ui/binders/g2/column-banner.ts): one form of the forge under a banner a window, and the banner as wide as the
page with its words on one line. Undo: only together with PICK O3467-1.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))       # pipeline/compose/, for banner_room.py
import banner_room

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
WHY = 'the module\'s own order run for that room; the banner at the top of the page (rule BN: this view has no header bar).'


def own(mod):
    by = {m['id']: m for m in mod.moments()}
    story, first = by['maxed_and_owned']['state'], by['refund_none']['state']
    single = story['owned'][0]
    fx = 'NOT APPROVED. PROPOSAL moment (not in the list): layout fixture, values not modelled (rule FX). '
    return [
        {'id': 'single_owned_not_approved', 'entry': 'Save B after refund, Pickup range bought to rank 5, Chest redraw bought, tap CHEST REDRAW',
         'state': dict(story, selected=single, scroll='end'),
         'note': fx + f'The state of `maxed_and_owned` with its owned single, `{single}`, picked: its line, the note on single purchases, '
                      'no plate, Owned in BUY\'s place (N11); REFUND alive.'},
        {'id': 'single_none_bought_not_approved', 'entry': 'First defeat, Upgrades, nothing bought, tap REVIVE',
         'state': dict(first, selected=by['single_selected']['state']['selected'], scroll='end'),
         'note': fx + 'The state of `refund_none` with the single of `single_selected` picked: the wallet short of its price, BUY dead '
                      'under its reason, and REFUND dead under No upgrades to refund.'},
        {'id': 'short_none_bought_not_approved', 'entry': 'A new profile, Main menu, Upgrades',
         'state': dict(first, wallet=0, selected=mod.KINDS[0], scroll='top'),
         'note': fx + 'A new profile (exact rules H1): wallet 0, every kind at rank 0, the first kind picked: BUY dead under what it is '
                      'short of, and REFUND dead under No upgrades to refund.'},
    ]


def _scrolls(lay):
    """Whether a layout holds a list that scrolls down (the files' `clip`: y)."""
    def any_in(els): return any(e.get('clip') == 'y' or any_in(e.get('children', [])) for e in els)
    return any_in(lay['elements'])


def roomed(mod):
    """Each moment the game carries of this screen (src/ui/carry/upgrades.json: the planning's and the build's own),
    once under each banner, at every Text size, for the windows in which the module's calm layout of it at the first
    Text size holds no list that scrolls. The names this makes are themselves carried after the first run: they are
    known by their banner and left out, so a second run asks the same."""
    from dk import chrome, shapes
    told = json.load(open(os.path.join(REPO, 'src', 'ui', 'carry', 'upgrades.json'), encoding='utf-8'))
    held = set(told['moments']) | set(told.get('build', {}).get('moments', []))
    sizes = [pct / 100 for pct in json.load(open(os.path.join(REPO, 'src', 'ui', 'layouts', 'CARRY.json'), encoding='utf-8'))['textSizes']]
    plain = lambda mid: mid[:-len(banner_room.MARK)] if mid.endswith(banner_room.MARK) else mid       # the game ends a name once (banner-room.ts `roomedMoment`)
    out = []
    for m in [m for m in list(mod.moments()) + own(mod) if m['id'] in held]:
        bare = [sn for sn in shapes.NAMES if not _scrolls(mod.build(shapes.get(sn, sizes[0]), m))]
        del chrome.OWED[:]
        if not bare: continue
        out += [dict(m, id=f'{kind}_{plain(m["id"])}{banner_room.MARK}', of=m['id'], banner=kind, shapes=bare,
                     note=f'NOT APPROVED. The moment `{m["id"]}` with the save\'s banner `{kind}` standing (row O3467), '
                          f'laid in the room under the banner: {WHY}')
                for kind in chrome._BANNERS]                            # no `text_scale`: lay.py lays every Text size
    return out


def more(mod):
    return own(mod) + roomed(mod)


def build(mod, S, m):
    return banner_room.build(mod, S, m) if m.get('banner') else mod.build(S, m)
