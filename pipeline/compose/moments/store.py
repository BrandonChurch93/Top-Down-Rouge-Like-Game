"""The build's own moments of the Store, laid over the planning's module (screens/store.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 3, 2026 by screens_helper_2. The planning's list composes the
forms of a thing gold does not buy now (owned, short of gold, locked by a lord, locked by an achievement) on the
Armour tab alone. On the other five tabs the game's binder (src/ui/binders/store.ts, show) can only stand such a
thing on the tab's own file, which is laid for a thing with a live BUY: the dead plate says nothing of why, an
owned thing shows no OWNED, a dye locked by an achievement shows no goal. The item files are laid apart from the
tab files (the reason lies where the tab file holds the name and its rule), so no line is grafted in the binder.

more() asks the module for those forms on each other tab, with the tab's own composed thing, in the module's own
state: the save is a copy of the planning's Save B with the one field the form needs (the module reads a save by
its name from its SAVES, so the copies are added there under names that say what they are). build() is the
module's, unchanged.

UNDER THE SAVE'S BANNER, WHERE THE GAME'S HAND HAS NO ROOM OVER THE LIST (the keeper's row O3561; the lead's sb94 (5)(b):
"the panel is a fixed dock by BN's own words and does not move; the banner stands under the header over the column of
the list alone, as wide as that column, and the list gives the room"). The game lays that banner over the stock of a
calm file (src/ui/binders/g2/column-banner.ts, row O3466) and leaves the file bare where the stock would be left lower
than its tallest row (its PICK O3466-3): on the sideways phone at the first Text size the stock is a grid of cards, and
a card is taller than what the storage's banner leaves of the window, so a player whose storage refuses read nothing
of it in the shop there.
columned() below composes such a moment once more under that banner by the module's own build, with ONE thing handed
lower: the stock's window, begun under a banner as wide as the stock (the library's own, chrome.banner at that width)
and the shape's gap, both where the module counts the stock's one step for the six tabs (stock_step) and where it lays
the stock (lay_stock). The module's own rule then picks the step in the lower window (screens/store.py, stock_step:
"P2C-70 (b): one row stands whole, on every tab and at every Text size"): wide tiles in place of cards where a card
does not stand whole. The header, the tabs, the preview's frame and the action are the module's as with no banner.
The banner is laid last, at the corner the stock's window has with no banner; _free() proves that nothing in sight
but a ground and a frame around that window stands where it does. What the module remembers between its calls (its
tables keyed by a shape and a room) is emptied for the build and put back after it, so no calm build reads a step
counted under a banner and none counted calm is read here.
PICK O3561-1 (rule BN, game-plan/SCREENS-menus.md l.511: "a scrolling frame gives the room; a fixed dock does not
move", is silent on a list whose row is taller than what the banner leaves; ruled NO HOLD by the lead, g2s199 of Dec 13,
2026, a WORKING PICK, a builder's form): a moment is composed so under a banner, for a shape, ONLY where (a) the game's
hand leaves its calm carried file bare at some Text size though a piece stands beside the stock, and (b) the module
lays it in the lower window with a row whole at EVERY Text size (the carry's own rule, tests/ui/carry.test.ts: a moment
held in a window at the first Text size is held there at every Text size); it is then laid at every Text size, and
the game binds that file in place of the calm one with the hand's banner (src/ui/binders/g2/banner-room.ts
`ROOMED_WHERE_BARE`). Where (b) fails the moment stays as it was, NOT DONE, named in tests/ui/binders/
store-column.test.ts. Nothing of a shape or a moment is typed here: both are asked of the carried files and of the
module. Undo: take `columned(mod)` out of more() and `store` out of that list, and the names it made out of
src/ui/carry/store.json.
"""
import copy, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))       # pipeline/compose/, for banner_room.py and column_banner.py
import banner_room, column_banner

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
SCREEN = 'store'
LIST = column_banner.LISTS[SCREEN]            # the name the files give the stock (src/ui/binders/store.ts hands the binder the same)
TAGS = column_banner.L.TAGS                   # lay.py's own: how a file's name tells its Text size
EDGE = 1e-6
WHY = ('the planning\'s own module with the stock\'s window begun under the banner, the banner as wide as the stock; the header, the tabs, '
       'the preview and the action as with no banner (rule BN: a fixed dock does not move).')
TABS = {0: 'weapons', 2: 'dyes', 3: 'banners', 4: 'card_frames', 5: 'horse_cloth'}       # the tabs but Armour (1), by the module's own index


def own(mod):
    by = {m['id']: m for m in mod.moments()}
    base = mod.SAVES[by['tab_armour']['state']['save']]
    fx = 'NOT APPROVED. PROPOSAL moment (not in the list): layout fixture, values not modelled (rule FX). '
    out = []
    for tab, name in TABS.items():
        item = by[f'tab_{name}']['state']['item']; cost = mod.price(item)
        short, owned = f'{name}_short_not_approved', f'{name}_owned_not_approved'
        mod.SAVES[short] = dict(base, wallet=0)
        mod.SAVES[owned] = dict(base, wallet=base['wallet'] - cost, owned=tuple(base['owned']) + (item,))
        out.append({'id': f'{name}_item_short_gold_not_approved', 'entry': f'Store, {name} tab, an empty wallet, tap the thing of `tab_{name}`',
                    'state': dict(save=short, tab=tab, item=item),
                    'note': fx + f'The form of `item_short_gold` on the {name} tab: Save B with wallet 0, `{item}` picked: the plate keeps its place, '
                                 'dead, under what the wallet is short of (SHARED N11).'})
        out.append({'id': f'{name}_item_owned_not_approved', 'entry': f'Store, {name} tab, after BUY of the thing of `tab_{name}`',
                    'state': dict(save=owned, tab=tab, item=item),
                    'note': fx + f'The form of `item_owned` on the {name} tab: Save B after buying `{item}`: OWNED on the card in the price\'s place; '
                                 'no plate, OWNED in its room (SHARED N11).'})
    # The Weapons tab's two other moments of the list, each in its own state (save, thing, scroll, NEW): the same two forms.
    for mid, told in (('weapons_found_none', 'No weapons revealed yet. under Found weapons'), ('new_badge', 'NEW on the unseen card and on its tab')):
        st = by[mid]['state']; bare = mod.SAVES[st['save']]; item = st['item']
        short, owned = f'{mid}_short_not_approved', f'{mid}_owned_not_approved'
        mod.SAVES[short] = dict(bare, wallet=0)
        mod.SAVES[owned] = dict(bare, wallet=bare['wallet'] - mod.price(item), owned=tuple(bare['owned']) + (item,))
        out.append({'id': f'{mid}_item_short_gold_not_approved', 'entry': f'Store, weapons tab as `{mid}`, an empty wallet',
                    'state': dict(st, save=short),
                    'note': fx + f'`{mid}` with wallet 0: `{item}` picked, the plate dead under what the wallet is short of; {told}.'})
        out.append({'id': f'{mid}_item_owned_not_approved', 'entry': f'Store, weapons tab as `{mid}`, after BUY',
                    'state': dict(st, save=owned),
                    'note': fx + f'`{mid}` after buying `{item}`: OWNED on the card and in the plate\'s room; {told}.'})
    tab = next(t for t, n in TABS.items() if n == 'dyes')
    locked = [(i, s[1]) for i, s in mod.stock(tab, base) if s[0] == 'achievement']
    if locked:
        item, deed = locked[0]; save = 'dyes_deed_not_approved'
        mod.SAVES[save] = dict(base, deeds=dict(base['deeds'], **{deed: 0}))         # the count the save holds: none done, as the list's own `item_achievement_locked` shows its 0 of 9
        out.append({'id': 'dyes_item_achievement_locked_not_approved', 'entry': 'Store, dyes tab, tap a dye an achievement opens',
                    'state': dict(save=save, tab=tab, item=item),
                    'note': fx + f'The form of `item_achievement_locked` on the dyes tab: Save B with `{deed}` at 0, `{item}` picked: ACHIEVEMENT, its goal '
                                 'and count in the action\'s place; no price, no BUY.'})
    return out


# ------------------------------------------------------------------ under the save's banner, the stock begun lower (row O3561)

def _foot(b): return b[1] + b[3]
def _meets(a, b): return a[0] < b[0] + b[2] - EDGE and b[0] < a[0] + a[2] - EDGE and a[1] < _foot(b) - EDGE and b[1] < _foot(a) - EDGE
def _holds(o, i): return i[0] >= o[0] - EDGE and i[1] >= o[1] - EDGE and i[0] + i[2] <= o[0] + o[2] + EDGE and _foot(i) <= _foot(o) + EDGE
def _stock(els): return next((e for e in els if e.get('name') == LIST and e.get('clip') == 'y' and e.get('box') and e.get('hidden') is not True), None)
def _tallest(lst): return max([k['box'][3] for k in lst.get('children', []) if k.get('box') and k.get('hidden') is not True] or [0])
def _whole(lst): return lst['box'][3] > 0 and lst['box'][3] >= _tallest(lst) - EDGE


def _seen(els, x=0.0, y=0.0, cut=None):
    """Every piece in sight with its box told from the file's corner, cut to the window of the list that holds it."""
    for e in els:
        b = e.get('box')
        if e.get('hidden') is True or b is None: continue
        box = [b[0] + x, b[1] + y, b[2], b[3]]
        if cut is not None:
            left, top = max(box[0], cut[0]), max(box[1], cut[1])
            box = [left, top, min(box[0] + box[2], cut[0] + cut[2]) - left, min(_foot(box), _foot(cut)) - top]
            if box[2] <= EDGE or box[3] <= EDGE: continue
        yield e, box
        yield from _seen(e.get('children', []), b[0] + x, b[1] + y, box if e.get('clip') else cut)


class Stands(Exception):
    """A piece in sight stands where the save's banner does: no reason to leave a moment, a stop of the run (`_free`)."""


def _free(lay, S, ban, window):
    """The layout, with the proof that the banner lies on its grounds alone: no piece in sight stands where it does
    but a ground (the files' `bleed`), a thing that covers the screen whole, a frame that holds the window the stock
    has with no banner, and the banner itself. A layout that is not stops the run."""
    for top in lay['elements']:
        if top.get('part') == banner_room.BANNER or top.get('bleed') is True: continue
        for e, b in _seen([top]):
            if _holds(b, S.screen.list()) or _holds(b, window) or not _meets(b, ban): continue
            raise Stands(f'"{e.get("name")}" at {[round(v, 2) for v in b]} stands where the save\'s banner does ({[round(v, 2) for v in ban]}): report it to the lead')
    return lay


def _lowered(mod, S, m):
    """The module's layout of the moment with its stock begun under the banner `m['banner']`, the banner last."""
    from dk import chrome
    from dk.box import Box
    from dk.chrome import Screen
    from dk.el import LayoutError
    kind = m['banner']
    step = lambda s, width: chrome.banner_h(s, kind, width) + s.gap
    memos = [v for k, v in vars(mod).items() if k.startswith('_') and k[1:].isupper() and isinstance(v, dict) and all(isinstance(key, tuple) for key in v)]
    kept = [dict(v) for v in memos]
    for v in memos: v.clear()
    stock_step, lay_stock, calls = mod.stock_step, mod.lay_stock, []

    def low_step(s, window, tabs):
        d = step(s, window.w)
        return stock_step(s, Box(window.x, window.y + d, window.w, window.h - d), tabs)

    def low_stock(s, scr, box, *a, **k):
        d = step(s, box.w); calls.append((s, box, d))
        return lay_stock(s, scr, Box(box.x, box.y + d, box.w, box.h - d), *a, **k)
    mod.stock_step, mod.lay_stock = low_step, low_stock
    try: lay = mod.build(S, m)
    finally:
        mod.stock_step, mod.lay_stock = stock_step, lay_stock
        for v, was in zip(memos, kept): v.clear(); v.update(was)
    # The banner's place is read off the stock AS LAID, never off a call: at a larger Text size the library runs the
    # module's build once more at the first Text size (dk/widgets.py `_seen100`), through the same two hands.
    lst = _stock(lay['elements'])
    at = [c for c in calls if c[0].text_scale == S.text_scale]
    if lst is None or not at: raise LayoutError('the module laid no stock at this Text size')
    s, window, d = at[-1]
    low = [window.x, window.y + d, window.w, window.h - d]
    if abs(lst['box'][0] - low[0]) > EDGE or abs(lst['box'][2] - low[2]) > EDGE or not _holds(low, lst['box']):
        raise LayoutError(f'the stock as laid, {lst["box"]}, is not in the window it was handed, {low}')
    ban = chrome.banner(s, kind, window)
    if lst['box'][1] < ban.b.y1 + s.gap - EDGE: raise LayoutError(f'the stock as laid, {lst["box"]}, begins over the foot of the banner and its gap ({ban.b.y1 + s.gap:g})')
    last = Screen(S, 'the banner', mod.ID); last.add(ban)
    lay['elements'] = lay['elements'] + last.layout()['elements']
    return _free(lay, S, ban.b.list(), window.list())


def _left_bare(mid, sn, kind, sizes):
    """Whether the game's hand leaves the moment's calm carried file of a shape without the banner at some Text size
    though a piece stands beside its stock: the window less the banner and the gap under it would be lower than
    the tallest row in sight (src/ui/binders/g2/column-banner.ts `underColumnBanner`, PICK O3466-3)."""
    from dk import chrome, shapes
    for sc in sizes:
        p = os.path.join(REPO, 'src', 'ui', 'layouts', SCREEN, f'{mid}_{sn}{TAGS[sc]}.json')
        if not os.path.exists(p): continue
        els = json.load(open(p, encoding='utf-8'))['elements']; lst = _stock(els)
        if lst is None or not column_banner._beside(els, lst): continue
        S = shapes.get(sn, sc); left = lst['box'][3] - chrome.banner_h(S, kind, lst['box'][2]) - S.gap
        if left <= 0 or left < _tallest(lst) - EDGE: return True
    return False


_LAID = {}        # (moment, shape, Text size): the layout columned() laid to ask its rule, with what the library said it owes


def columned(mod, say=None):
    """Each moment the game carries of this screen (src/ui/carry/store.json: the planning's and the build's own),
    once under a banner for a shape, where the game's hand leaves it bare there at some Text size (_left_bare) and
    the module lays it with the stock begun lower and a row whole at every Text size. The names this makes are
    themselves carried after the first run: they are known by their banner and left out, so a second run asks the
    same. A moment that states a Text size of its own is a look of that size alone and is left out.
    say: where given, told a line a moment, a banner and a shape (a long run shows that it lives)."""
    from dk import chrome, shapes
    told = json.load(open(os.path.join(REPO, 'src', 'ui', 'carry', f'{SCREEN}.json'), encoding='utf-8'))
    held = set(told['moments']) | set(told.get('build', {}).get('moments', []))
    sizes = [pct / 100 for pct in json.load(open(os.path.join(REPO, 'src', 'ui', 'layouts', 'CARRY.json'), encoding='utf-8'))['textSizes']]
    plain = lambda mid: mid[:-len(banner_room.MARK)] if mid.endswith(banner_room.MARK) else mid       # the game ends a name once (banner-room.ts `roomedMoment`)
    out = []
    for m in [m for m in list(mod.moments()) + own(mod) if m['id'] in held and 'text_scale' not in m]:
        for kind in chrome._BANNERS:
            under = dict(m, id=f'{kind}_{plain(m["id"])}{banner_room.MARK}', of=m['id'], banner=kind,
                         note=f'NOT APPROVED. The moment `{m["id"]}` with the save\'s banner `{kind}` standing (row O3561), '
                              f'the stock begun under the banner: {WHY}')
            took = []
            for sn in [sn for sn in m.get('shapes', shapes.NAMES) if _left_bare(m['id'], sn, kind, sizes)]:
                why = None
                for sc in reversed(sizes):                       # the largest Text size first: where a row does not stand whole it is there
                    del chrome.OWED[:]
                    try:
                        lay = _lowered(mod, shapes.get(sn, sc), under)
                        if not _whole(_stock(lay['elements'])): why = f'no row stands whole at Text size {sc:g}'
                        else: _LAID[(under['id'], sn, sc)] = (lay, list(chrome.OWED))
                    except Stands: raise                         # never a reason to leave a moment quietly: the run stops
                    except Exception as e: why = f'not laid at Text size {sc:g}: {type(e).__name__}: {e}'[:200]
                    del chrome.OWED[:]
                    if why: break
                if say: say(f'{m["id"]} under {kind}, {sn}: {why or "laid, a row whole at every Text size"}')
                if why is None: took.append(sn)
            if took: out.append(dict(under, shapes=took))
    return out


def more(mod):
    return own(mod) + columned(mod)


def build(mod, S, m):
    if not m.get('banner'): return mod.build(S, m)
    from dk import chrome
    got = _LAID.get((m['id'], S.name, S.text_scale))
    if got is None: return _lowered(mod, S, m)
    chrome.OWED.extend(got[1])
    return copy.deepcopy(got[0])
