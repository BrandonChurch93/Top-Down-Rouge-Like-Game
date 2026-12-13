"""The build's own moments of the Stable, laid over the planning's module (screens/stable.py is not changed).

NOT APPROVED: Brandon has not seen it. Laid Dec 3, 2026 by screens_helper_2 for OWED O76, "the Outfitter and the
Stable have no composed moment of a turn". The planning's module lays no turn, and no mount is painted turned. The
Store's own `preview_turned` lays the library's placeholder `TURNED` in the look's place (store.py look_show: ART
OWED, no kit part). build() below lays that placeholder in the mount's own box, where the stall's turning gives
the mount's picture; every other element of the module's build stands as the module lays it.

The three `*_stepper_not_approved`, the same day: the horse cloth's row is a stepper once two cloths are owned
(M64), and the planning's module lays it from the state's `cloths`; its own fixture `horse_cloth_stepper` shows
it beside the mount ridden with no line previewed, and no other moment has it. With two cloths owned and a
mount under its lord in the stall, a mount won and not ridden, or a line previewed, the game's binder
(src/ui/binders/stable.ts) has only files whose row is the fact row: the cloth worn is told and cannot be
changed there. The stepper's row is taller than the fact row, so every part under it stands elsewhere and no
arrow is grafted. more() asks the module for those three moments of the list with the `cloths` of its own
fixture; build() is the module's own there.

`new_mount_not_approved`, laid Dec 13, 2026 for the map's row O2722, piece B (the lead's g2s206 and g2s229a of that
day; game-plan/rulings/LR511.md l.174, (17)(ae): the tag stands "never on the thing's picture nor on its name", and
"only a thing that is NEW now takes the tag's room"). A mount's tile is its picture to the rim, so the gold NEW
takes A ROOM OF ITS OWN over the tile. The planning's module lays no such room and no file of the Stable holds the
tag, so the game's binder (src/ui/binders/g2/stable-tag.ts) has no model of it: this moment is that model, and the
sample its law is held against. Save B with the Destrier in the stall and the Giant Boar won and not yet seen.
fresh() below lays it over the module's own build, by these rulings:
  THE ROOM   as high as the tag and the gap between two tiles, over each row of tiles that holds a new mount. In a
             list that scrolls the list grows. Where the column does not scroll THE STALL ABOVE GIVES IT: its frame,
             backdrop and art window lose that height, the turn arrows rise by it, the name plate stays, and the
             mount's picture keeps its top and its middle and is drawn smaller from below (g2s229a (4)).
  THE TAG    the library's own, whole, in a room as wide as its tile: at the largest of the three Text sizes at
             which the whole tag holds there, plate and word together, and at its 100% size where even that is
             wider than its tile (the lead's g2s230a (1), g2s231a (1); LR511 (14)(m): "never under its 100% size").
             Flush with its tile's right rim, running out over the left where it is wider (g2s229a (1), g2s231a
             (2), (3), (6)): in the room it may stand over the gap and over the left neighbour's column. Under it
             HALF the tiles' gap, so over it stands more (g2s229a (5): "the tag is laid NEARER ITS OWN TILE ...
             The figure is your pick"): PICK O2722-3 at fresh().
  THE GAP    `new_neighbours_not_approved` and `new_run_not_approved`, the same day (g2s231a (4) to (7), g2s234a (1)
             to (4), the lead's pick): where the tags of two new neighbours would not stand clear of each other THE
             LAYOUT GIVES. The gap between two tiles that are both new grows until their tags stand clear by the
             least clearance of the files where they stand clear with nothing given (least()). The width comes
             from the row's tiles alike down to their floor, then from the page's rim on the left down to the
             least gap; short with all at their floors, the gaps of the run take alike what is left (give(), with
             PICK O2722-4, O2722-5 and O2722-6). Bound to the cause, not to a file.
  A pair of tiles whose tags stand clear by more than nought is left as it stands, however little that is, and its
  file counts among those least() reads: the cause is tags that would touch or cross.
"""
import math

NEW = 'menu.main.new'   # the word of the NEW tag (GAME-PLAN-text.md): the library's own NEW_KEY
FRESH = 'new_mount_not_approved'
PAIR = 'new_neighbours_not_approved'
RUN = 'new_run_not_approved'
TILE = 'tile tile '     # a mount's tile, as the planning's module names it
STALL = 'stall'         # the stall's frame, as the planning's module names it
PICTURE = ' picture'    # a tile's picture, as the planning's module names it
HAIR = 1e-6
OWED = 'TURNED'         # the placeholder the Store's `preview_turned` lays (store.py look_show)
BASE = 'stall_save_a'
STEPPER = 'horse_cloth_stepper'                                   # the module's own fixture of two cloths owned
BESIDE = ('locked_mount', 'earned_mount', 'mutation_preview')    # the list's moments the binder shows a view on beside the mount ridden at rest


def more(mod):
    by = {m['id']: m for m in mod.moments()}
    base = by[BASE]; cloths = by[STEPPER]['state']['cloths']
    fx = 'NOT APPROVED. PROPOSAL moment (not in the list): layout fixture, values not modelled (rule FX): no checked save owns two cloths. '
    return [
        {'id': 'stall_turned_not_approved', 'entry': 'Stable, the right turn arrow tapped once (OWED O76)',
         'state': dict(base['state']), 'turned': 1,
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): the stall as `stall_save_a` lays it, the mount turned one step. No '
                 'mount is painted turned: ART OWED, the placeholder `TURNED` (no kit part) in the mount\'s own box, the one the Store\'s '
                 '`preview_turned` lays for a look. The arrows, the name plate, the tiles and the lines stand as in `stall_save_a`.'},
        {'id': FRESH, 'entry': 'Victory over Castellan Vane, Mount won, Continue; then Main menu, Stable (row O2722, piece B)',
         'state': {'save': 'b'}, 'fresh': (1,),
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): Save B after Castellan Vane (SCREENS-menus.md line 468) with the '
                 'Destrier in the stall and the Giant Boar won and not yet seen. The Boar\'s tile is its picture to the rim, so the gold '
                 'NEW stands in a room of its own over the tile (LR511 (17)(ae)), flush with the tile\'s right rim; the room is as high as '
                 'the tag and the gap between two tiles; where the column does not scroll the stall above gives it. All else as the '
                 'module lays Save B.'},
        {'id': PAIR, 'entry': 'Stable, with the Giant Boar and the War Wolf both won and neither yet seen (row O2722, piece B)',
         'state': {'save': 'b'}, 'fresh': (1, 2), 'owned': 3,
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): layout fixture, values not modelled (rule FX): no checked save owns '
                 'three mounts. Save B with the War Wolf won too, and both it and the Giant Boar not yet seen: two new neighbours. Each '
                 'wears the gold NEW over its tile as in `new_mount_not_approved`. Where the two tags would not stand clear of each other '
                 'the layout gives (the lead\'s pick of Dec 13, 2026, by LR321 (3) read across): the gap between the two new tiles grows '
                 'until the tags stand clear, and the row\'s tiles alike stand a little narrower for it.'},
        {'id': RUN, 'entry': 'Stable, with every lord\'s mount won and none yet seen (row O2722, piece B)', 'shapes': ('computer',),
         'state': {'save': 'b'}, 'fresh': tuple(range(1, 9)), 'owned': 9,
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): layout fixture, values not modelled (rule FX): no checked save owns nine '
                 'mounts. Save B with all nine mounts won and the eight after the Destrier not yet seen: the longest run of new neighbours. '
                 'On the computer alone: at Text size 100% the nine stand in two rows and each row takes its room, at 125% and 150% '
                 'they stand in one row. At 150% the layout gives all it has '
                 '(the lead\'s pick of Dec 13, 2026, g2s234a (2), (3)): the tiles stand at their floor, the row runs out to the page\'s rim '
                 'on the left down to the least gap, and the gaps of the run take alike what is left, so that the tags stand clear by less '
                 'than the least clearance. The sample of that law for the game\'s binder.'},
    ] + [
        {'id': f'{mid}_stepper_not_approved', 'entry': by[mid]['entry'] + ', with a second cloth owned',
         'state': dict(by[mid]['state'], cloths=cloths),
         'note': fx + f'The state of `{mid}` with the cloths of `{STEPPER}`: the cloth strip is a stepper among the cloths owned (M64), '
                      'at its first value; all else as the list\'s moment states it.',
         **({'shapes': by[mid]['shapes']} if 'shapes' in by[mid] else {})}
        for mid in BESIDE
    ]


def _walk(els, parent=None):
    for e in els:
        yield e, parent
        yield from _walk(e.get('children') or (), e)


def tag_for(mod, S, wide):
    """The NEW tag of a tile `wide` pt wide, its box at 0, 0: the library's own tag (w.badge), whole, plate and word
    together (the lead's g2s230a (1) of Dec 13, 2026: no plate is squeezed and no word stands at another size than
    its plate). game-plan/rulings/LR511.md (14)(m): at the largest of the three Text sizes at which the whole tag
    holds in its room, never under its 100% size; the library notes the size where it is not the file's. Its room is
    its tile's width (g2s230a (2)); where the tag at its 100% size is wider than its tile it stands at that size
    and runs out over the tile's left (g2s231a (1) to (3)), which the note here says."""
    w = mod.w; word = w.words(mod.K(NEW))
    least = w._badge_w(mod.shapes.at(S, 1.0), word)
    e = w.badge(S, mod.Box(0, 0, max(wide, least), w.badge_h(S)), word, align='right')
    e['box'] = [0, 0, e['box'][2], e['box'][3]]
    if least > wide + w.TOL:
        e['note'] = (f'{e["note"]}. ' if e.get('note') else '') + (f'NOT APPROVED (row O2722, piece B): the NEW tag at its 100% size, {least:g} pt wide over a tile of {wide:g} pt. LR511 (14)(m): never '
                     f'under its 100% size; so it stands whole, flush with its tile\'s right rim, and runs out {least - wide:g} pt over the left.')
    return e


def _tiles(mod, lay):
    """The mounts' tiles of a build, their one holder, a tile's box and THE TILES' GAP: the one between the first
    two tiles of the first row (a row's gaps differ by half a point where its tiles stand on the half grid)."""
    tiles = [(e, p) for e, p in _walk(lay['elements']) if e.get('role') == 'row' and str(e.get('name', '')).startswith(TILE)]
    holder = tiles[0][1] if tiles else None
    if holder is None or any(p is not holder for _, p in tiles): raise mod.LayoutError('the Stable\'s tiles do not stand in one holder')
    tiles = [e for e, _ in tiles]; row = _rows(tiles)[0]; one = row[0]['box']
    return tiles, holder, one, row[1]['box'][0] - one[0] - one[2]


def _rows(tiles):
    """The tiles by their rows, the upper row first, each from the left."""
    return [sorted((e for e in tiles if abs(e['box'][1] - y) < HAIR), key=lambda e: e['box'][0]) for y in sorted({e['box'][1] for e in tiles})]


def least(mod, m):
    """The least clearance between the tags of two new neighbours among the Stable's files where every two
    neighbours' tags stand clear with nothing given (the lead's g2s231a (4): "no less than the least clearance of
    your four good files"), and how many files those are: read from the module's own build in every shape and Text
    size, so that no figure of it is typed."""
    keep, out, files = list(mod.chrome.OWED), [], 0
    try:
        for sn in mod.shapes.NAMES:
            for sc in mod.shapes.TEXT_SCALES:
                S = mod.shapes.get(sn, sc); tiles, _, one, _ = _tiles(mod, mod.build(S, m))
                wide = tag_for(mod, S, one[2])['box'][2]
                c = [b['box'][0] - a['box'][0] - wide for row in _rows(tiles) for a, b in zip(row, row[1:])]
                if min(c) > HAIR: out += c; files += 1
    finally: mod.chrome.OWED[:] = keep
    if not out: raise mod.LayoutError('in no file of the Stable do every two neighbours\' tags stand clear: there is no least clearance to read')
    return min(out), files


def give(mod, S, m, lay, holder, row, pairs, wide, first=False):
    """THE LAYOUT GIVES (the lead's g2s231a (4) to (7), his pick by LR321 (3) read across to the Stable): in the row
    of tiles `row`, `pairs` the places whose tile and the next are both new and whose tags would not stand clear,
    the gap of each such pair grows until their tags stand clear by least(); the row's tiles alike stand narrower
    by what that takes, and every other gap keeps its own width."""
    n, p = len(row), len(pairs); x0, _, t, _ = row[0]['box']; W = row[-1]['box'][0] + row[-1]['box'][2] - x0
    gaps = [b['box'][0] - a['box'][0] - t for a, b in zip(row, row[1:])]
    kept = sum(g for i, g in enumerate(gaps) if i not in pairs)
    clear, files = least(mod, m)
    P = wide + clear                                                      # from right rim to right rim of two new neighbours
    t2 = (W - kept - p * P) / (n - p)
    pic = next(c for c in row[0]['children'] if str(c.get('name', '')).endswith(PICTURE))
    # the floors of g2s231a (4), "no picture under 48 pt and no touch rectangle under 48 by 48": the touch size (LR223
    # (1)), read by its name and drawn as this shape draws a size the plan gives in pt (S.pt: times its scale on
    # the computer, LR-K4 (1), whose own touch size is nought)
    # the lead's g2s237a (3): "no picture under 48 pt, or under the size the composed rule lays in that window where
    # that is less already. Where the pictures stand under 48 by the plan, the tiles give NO width in that window":
    # the floor is never over the tile as the module lays it
    floor = min(t, max(S.pt(max(mod.shapes.get(sn).touch for sn in mod.shapes.NAMES)) + t - pic['box'][2], S.touch))
    out = 0
    if t2 < floor - HAIR:
        # PICK O2722-5 (the lead's g2s231a (7), asked of him in g2s232 and g2s234 and taken by his g2s234a (2) as a
        # working pick; the plan names no such row): where the tiles at their floor (g2s231a (4): "no picture under
        # 48 pt and no touch rectangle under 48 by 48") do not give the whole of it, the row takes the rest from the
        # page's rim on its left, no nearer that rim than the least gap (g2s231a (6); LR223 (3)), and stands that
        # far left of the stall's rim. To undo: stop here.
        t2 = floor; out = n * t2 + kept + p * (P - t2) - W
        rim = holder['box'][0] + x0 - S.gap                               # what the page's rim gives
        # the row's first tile new (`first`): its tag begins left of its tile, and it is the tag that stays the
        # least gap from the page's rim (g2s231a (6): "no nearer its rim than 8 pt")
        if first: rim = max(0, rim - max(0, wide - t2))
        if out > rim + HAIR:
            # PICK O2722-6 (g2s234a (3), my pick of g2s234 taken as a working pick; the plan names no such row): SHORT
            # WITH ALL THREE AT THEIR FLOORS, the gaps of the run take alike what is left, and its tags stand clear
            # by less than least(). No smaller type, no squeeze, no overlap: where what is left would keep no two
            # tags apart the composer stops (g2s234a (4)). To undo: stop here.
            out = rim; P = (W + out - n * t2 - kept) / p + t2; short = P - wide
            if short <= HAIR:
                raise mod.LayoutError(f'{p} pairs of new neighbours: with the tiles at their floor of {floor:g} pt and the row {S.gap:g} pt from the page\'s rim '
                                      f'their tags would stand {-short:g} pt over each other (g2s234a (4): the lead\'s to rule)')
    # PICK O2722-4 (the lead's law of g2s234a (2): the width comes "(i) from the holders spare padding down to 8 pt;
    # (ii) from the nine tiles alike, down to their floors ...; (iii) from the pages rim on the left, down to its
    # floor of 8 pt"; asked of him in g2s232, QUESTION 2, and taken by his g2s232a as a working pick): this holder
    # has no padding of its own (its tiles fill it rim to rim; give() is called for no other, see fresh()), so THE
    # TILES GIVE FIRST and the row keeps the column's two rims. To undo: `t2 = t` and `out` the whole of it, the
    # row running out to the left with its tiles whole.
    d = t - t2; x = x0 - out
    inside = lambda b, o: b[0] >= o[0] - HAIR and b[1] >= o[1] - HAIR and b[0] + b[2] <= o[0] + o[2] + HAIR and b[1] + b[3] <= o[1] + o[3] + HAIR
    # what lies on a tile from outside it (the check mark of the mount ridden) keeps its place from the right rim
    riders = [[(k, e['box'][0] + t - k['box'][0]) for k in holder['children'] if not any(k is r for r in row) and inside(k['box'], e['box'])] for e in row]
    for i, e in enumerate(row):
        e['box'][0], e['box'][2] = x, t2
        for c in e.get('children') or ():
            if str(c.get('name', '')).endswith(PICTURE): c['box'][2] -= d      # the picture keeps its two margins
            else: c['box'][0] -= d / 2                                         # all else its place from the middle
        for k, off in riders[i]: k['box'][0] = x + t2 - off
        if i in pairs:
            good = f'in the {files} files where every two neighbours\' tags stand clear'
            how = (f'by {clear:g} pt, the least clearance {good}' if P - wide > clear - HAIR else
                   f'by {P - wide:g} pt: SHORT WITH ALL THREE AT THEIR FLOORS, under the least clearance of {clear:g} pt {good}')
            row[i + 1]['note'] = (f'{row[i + 1]["note"]}. ' if row[i + 1].get('note') else '') + (
                f'NOT APPROVED (row O2722, piece B): THE LAYOUT GIVES. This tile and the one to its left are both new, and their tags, each {wide:g} pt wide '
                f'and flush with its tile\'s right rim, would stand {wide - t - gaps[i]:g} pt over each other. The gap between the two is grown from '
                f'{gaps[i]:g} to {P - t2:g} pt, so that the tags stand clear {how}; the row\'s {n} tiles stand {t2:g} pt wide for it, not {t:g}'
                + (f', and the row begins {out:g} pt left of its holder.' if out else '.'))
        if i < n - 1: x += P if i in pairs else t2 + gaps[i]


def fresh(mod, S, m, lay, new):
    """The module's build `lay` with a room over each row of tiles that holds a new mount (`new`: the mounts' places
    among the tiles) and the NEW tag in it over each such tile: the law of this file's head."""
    els = lay['elements']
    tiles, holder, one, gap = _tiles(mod, lay)
    model_tile = one[2]; model = tag_for(mod, S, model_tile); wide, high = model['box'][2], model['box'][3]
    if not any(e is holder for e in els): raise mod.LayoutError('the tiles\' holder is no element of the page: its place on the page is not read here')
    marked = [tiles[n] for n in new]; rows = _rows(tiles)
    for row in rows:
        # THE CAUSE (g2s231a (5)): the tags of two new neighbours, each flush with its tile's right rim, would not
        # stand clear of each other. Bound to the cause, not to a file.
        pairs = [i for i, (a, b) in enumerate(zip(row, row[1:]))
                 if any(a is f for f in marked) and any(b is f for f in marked) and b['box'][0] - a['box'][0] - wide <= HAIR]
        if pairs and len(rows) > 1:
            raise mod.LayoutError('two new neighbours\' tags would not stand clear where the tiles stand in more than one row: g2s231a (4) rules '
                                  '"the nine tiles alike", and no ruling says how the other row stands then')
        if pairs and (row[0]['box'][0] > HAIR or row[-1]['box'][0] + row[-1]['box'][2] < holder['box'][2] - HAIR):
            raise mod.LayoutError('two new neighbours\' tags would not stand clear in a holder with padding of its own beside its tiles: g2s234a (2) (i) '
                                  'has that padding give first, and give() does not read it')
        if pairs: give(mod, S, m, lay, holder, row, pairs, wide, any(row[0] is f for f in marked))
    now = tiles[0]['box'][2]
    if abs(now - model_tile) > HAIR:          # the tiles gave: the same tag, and its note names the tile as it stands now
        model = tag_for(mod, S, now)
        if model['box'][2] != wide or model['box'][3] != high: raise mod.LayoutError('the NEW tag is another over the narrower tile: the cause was read by the first')
    # PICK O2722-3 (the lead's g2s229a (5) of Dec 13, 2026: "the tag is laid NEARER ITS OWN TILE; the room grows no
    # higher; over the tag at least twice what is under it. The figure is your pick"; the plan names no figure):
    # under the tag HALF the tiles' gap, the gap's whole points halved so that the tag stands on the half grid; the
    # rest of the room, never less than the gap and a half where a row stands above, is over it. To undo: `under =
    # gap`, the tag as far from its own tile as two tiles are from each other.
    R, under = high + gap, math.floor(gap) / 2
    scrolls = holder.get('clip') == 'y'
    tops = sorted({e['box'][1] for e in marked})
    if not scrolls:
        # The stall gives: only while its lower parts stay clear of its upper ones; rows are served from the top.
        frame = next((e for e in els if e.get('name') == STALL), None)
        if frame is None: raise mod.LayoutError('no stall over a column that does not scroll')
        fx, fy, fw, fh = frame['box']
        inside = lambda b: b[0] >= fx - HAIR and b[1] >= fy - HAIR and b[0] + b[2] <= fx + fw + HAIR and b[1] + b[3] <= fy + fh + HAIR
        parts = [e for e in els if e is not frame and e is not holder and 'box' in e and inside(e['box'])]
        tall = [e for e in parts if e['box'][3] > fh / 2]
        foot = [e for e in parts if e not in tall and e['box'][1] + e['box'][3] / 2 > fy + fh / 2]
        head = [e for e in parts if e not in tall and e not in foot]
        crossed = lambda a, b: a[0] < b[0] + b[2] - HAIR and b[0] < a[0] + a[2] - HAIR and a[1] < b[1] + b[3] - HAIR and b[1] < a[1] + a[3] - HAIR
        can = lambda n: all(not crossed([f['box'][0], f['box'][1] - n * R, f['box'][2], f['box'][3]], h['box']) for f in foot for h in head)
        while tops and not can(len(tops)): tops.pop()
        gives = len(tops) * R
        if gives:
            frame['box'][3] -= gives
            for e in tall:
                H = e['box'][3]; e['box'][3] = H - gives
                for c in e.get('children') or ():
                    x, y, cw, ch = c['box']; k = (H - gives - y) / (H - y)
                    c['box'] = [x + (cw - cw * k) / 2, y, cw * k, ch * k]
            for e in foot: e['box'][1] -= gives
            holder['box'][1] -= gives; holder['box'][3] += gives
    for top in reversed(tops):
        for kid in holder['children']:
            b = kid['box']
            if b[1] >= top - HAIR: b[1] += R
            elif b[1] + b[3] > top + HAIR: b[3] += R
    if scrolls and 'content_h' in holder: holder['content_h'] += len(tops) * R
    served = [top + R * (i + 1) for i, top in enumerate(tops)]           # where each served row stands now
    for t in marked:
        x, y, tw, th = t['box']
        if not any(abs(y - s) < HAIR for s in served):
            # PICK O2722-7 (my pick of g2s236, taken by the lead's g2s235a (2) and (4) of Dec 13, 2026; silent:
            # game-plan/rulings/LR511.md l.174, (17)(ae), which did not foresee a tile that stands in view with no
            # room for its tag, and game-plan/LEAD-RULINGS.md l.408, LR321 (2), which forbids the overlap): where
            # the stall cannot give a row its room, the rows are served from the top and a new mount of the row
            # left wears NO tag in this view; it stays new (g2s235a (3)). Bound to the cause, not to a file. UNDO:
            # lay its tag here as the others'; src/ui/binders/g2/stable-tag.ts holds the same mark.
            t['note'] = (f'{t["note"]}. ' if t.get('note') else '') + (
                f'New, and it wears NO tag in this view: the stall above cannot give its row {R:g} pt more of room '
                'without an overlap, so the rows are served from the top (the lead\'s g2s235a (2) of Dec 13, 2026)')
            continue
        tag = dict(model); tag['name'] = f'NEW over {t["name"]}'
        tag['box'] = [x + tw - wide, y - under - high, wide, high]
        if holder['box'][0] + tag['box'][0] < S.gap - HAIR:
            raise mod.LayoutError(f'the NEW tag over {t["name"]} begins {holder["box"][0] + tag["box"][0]:g} pt from the page\'s rim, nearer than the least gap of {S.gap:g} pt (g2s231a (6))')
        holder['children'].append(tag)
    return lay


def build(mod, S, m):
    """mod.build; with `fresh`, the room and the tag of fresh(); with `turned`, the mount's picture in the stall
    giving its box to the library's placeholder."""
    if m.get('fresh'):
        if 'owned' not in m: return fresh(mod, S, m, mod.build(S, m), m['fresh'])
        saves = mod.SAVES; mod.SAVES = {k: dict(v, owned=m['owned']) for k, v in saves.items()}   # a fixture: no checked save owns three mounts
        try: return fresh(mod, S, m, mod.build(S, m), m['fresh'])
        finally: mod.SAVES = saves
    if not m.get('turned'): return mod.build(S, m)
    real = mod.w.turning

    def turning(S_, *a, **k):
        t = real(S_, *a, **k)
        if t.art is not None:
            t[0] = mod.w.placeholder(S_, t.art, OWED)
            t[0]['note'] = 'ART OWED: no mount is painted turned; the placeholder stands in the mount\'s own box (not approved)'
        return t
    mod.w.turning = turning
    try: return mod.build(S, m)
    finally: mod.w.turning = real
