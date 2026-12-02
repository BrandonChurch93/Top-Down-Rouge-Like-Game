"""dk.chrome: the screen itself and the pieces every screen shares: header, dock, modal, prompt, HUD.

    scr = Screen(S, 'Store, Armour tab', 'UI40')
    scr.add(w.backdrop(S))
    head = scr.add(chrome.header(S, K('menu.store.title'), coins=4825))      # head.body is the room under it
    dock = scr.add(chrome.dock(S, head.body, [('menu.store.buy', 'main')]))   # dock.rest is the room above it
    return scr.layout()
"""
import math
from .box import Box, r05, union
from .el import El, K, N, F, num, words, Words, LayoutError, el, text, group, lint, fits, lines_of, width_of, TOL, CONTROL_ROLES
from . import widgets as w, shapes, measure, strings


class Els(list):
    """A few elements made together (a header, a dock, a modal). Screen.add() takes it whole. It remembers boxes:
    .body or .inner (room for content), .rest (room left beside it), .b."""
    b = None; body = None; inner = None; rest = None; panel = None; row = None


class Screen:
    """Collects the elements of one screen on one shape and gives the layout the tool reads.
    add() stops at once when a thing that is not art lies outside the design box (LR-K4)."""
    def __init__(self, S, name, screen_id=None, ref=None, over_field=False):
        self.S, self.name, self.screen_id, self.ref = S, name, screen_id, ref
        self.over_field = bool(over_field)          # P2C-141 (e), P2C-151 (c): True = the layout lies over the live field; layout() writes "over_field": true and every top-level piece but the ground wears a "pin" (el.PINS; dk/hud.py writes the HUD's)
        self._origin = w._build_of(S, 2)            # the module's build(S, m) this screen is made in (w._seen100: what its buttons took at 100%)
        self.elements, self.proposals, self._controls = [], [], []

    def add(self, *els):
        for e in els:
            if e is None: continue
            if isinstance(e, (list, tuple)) and not isinstance(e, El):
                for x in e: self.add(x)
                continue
            if hasattr(e, 'element'): e = e.element()
            self._inside(e, 0, 0, bool(e.get('bleed')), top=True)
            self._covers(e)
            self.elements.append(e)
        return els[0] if len(els) == 1 else els

    def _inside(self, e, ox, oy, bleed, top=False):
        S = self.S
        if 'box' in e:
            b = Box(e['box'][0] + ox, e['box'][1] + oy, e['box'][2], e['box'][3])
            ruled = top or e.get('role') or any(k in e for k in ('text', 'text_key', 'name_id'))
            if (not bleed or e.get('role') or 'text_key' in e or 'name_id' in e) and ruled and not S.box.contains(b) \
                    and not (bleed and not e.get('role') and e.get('free')):
                raise LayoutError(f'"{e.get("name")}" at {b.list()} leaves the design box {S.box.list()} of {S.name} (LR-K4). '
                                  f'Only art and decoration may: give them bleed=True.')
            if e.get('clip'): return
            ox, oy = b.x, b.y
        for c in e.get('children', []): self._inside(c, ox, oy, bleed or bool(c.get('bleed')))

    def _covers(self, e):
        """Stop when a thing is laid over a control added before it. A dim layer covers all on purpose (the view
        under a modal); a tooltip floats; art and decoration with bleed=True lie under the controls."""
        if e.get('dim'): self._controls = []; return
        paint, ctl = [], []

        def walk(x, ox, oy, clip):
            if 'box' not in x: return
            b = Box(x['box'][0] + ox, x['box'][1] + oy, x['box'][2], x['box'][3])
            if clip:
                x0, y0, x1, y1 = max(b.x, clip.x), max(b.y, clip.y), min(b.x1, clip.x1), min(b.y1, clip.y1)
                if x1 <= x0 or y1 <= y0: return
                b = Box.ltrb(x0, y0, x1, y1)
            if x.get('role') not in (None, 'read'): ctl.append((x.get('name'), b))
            if any(k in x for k in ('part', 'picture', 'fill', 'text', 'text_key', 'name_id', 'role')): paint.append((x.get('name'), b))
            else:
                for c in x.get('children', []): walk(c, b.x - (x.get('scroll_x', 0) if x.get('clip') else 0), b.y - (x.get('scroll', 0) if x.get('clip') else 0), b if x.get('clip') else clip)
                return
            for c in x.get('children', []):
                if c.get('role') not in (None, 'read'): walk(c, b.x, b.y, clip)
        walk(e, 0, 0, None)
        if not e.get('bleed') and not getattr(e, 'floats', False):
            for pn, pb in paint:
                for cn, cb in self._controls:
                    if min(pb.x1, cb.x1) - max(pb.x, cb.x) > 0.5 and min(pb.y1, cb.y1) - max(pb.y, cb.y) > 0.5:
                        raise LayoutError(f'"{pn}" at {pb.list()} covers the control "{cn}" at {cb.list()}, added before it. '
                                          f'Lay it in the room that is left (the .body, .rest or .inner of what you added).')
        self._controls += ctl

    def propose(self, sentence):
        """Write down a design choice the plan leaves open: 'What. Why: one line.' It goes into the layout file and
        the tool's measures, so the lead can rule."""
        if sentence not in self.proposals: self.proposals.append(sentence)

    def warnings(self):
        out = []
        def walk(e):
            if getattr(e, 'warn', None): out.append(e.warn)
            for c in e.get('children', []): walk(c)
        for e in self.elements: walk(e)
        for e in self.elements: out += lint(e)
        return out

    def misses(self):
        """What the library itself counts as a MISS: a button whose word or icon does not stand between its rivets
        (RULINGS-G2 G2R-5 (6)); cards of one set that hold their content at unlike rooms (G2R-9 (2)). make.py
        prints each and ends with exit 1."""
        out = []
        def walk(e):
            if getattr(e, 'miss', None): out.append(e.miss)
            for c in e.get('children', []): walk(c)
        for e in self.elements: walk(e)
        return out + self._card_misses()

    def _card_misses(self):
        """RULINGS-G2 G2R-9 (2): cards shown together as one set hold their content at one room. Cards of one size
        on one screen are read as one set; where their rooms differ, each kind is named once."""
        sets = {}
        def walk(e):
            cr = getattr(e, 'card_room', None)
            if cr:
                b = e['box']; sets.setdefault((round(b[2]), round(b[3])), {}).setdefault(cr, e['name'])
            for c in e.get('children', []): walk(c)
        for e in self.elements: walk(e)
        out = []
        for (cw, ch), kinds in sets.items():
            if len({room for room, _ in kinds}) > 1:
                said = ', '.join(f'"{nm}" ({fr}) {room:g} pt' for (room, fr), nm in sorted(kinds.items(), key=str))
                out.append(f'cards of one set ({cw} by {ch} pt) hold their content at unlike rooms: {said}. Give every card of the '
                           f"set among=[the set's frames], and the same list as frame= to w.card_h, w.card_words_h, w.grid_cols, "
                           f'w.choice_fit (RULINGS-G2 G2R-9 (2): no word moves when a card changes its frame)')
        return out

    def _button_groups(self):
        """RULINGS-G2 G2R-13: the words of a group of buttons are one step of their size ladder, the smallest any of
        them needs. A group: buttons side by side in a row (S.gap apart, twice that at most), and rows or single
        buttons of one width stacked as near. A button that stands alone keeps the largest size its plate holds.
        Buttons made with w.button(group=<a name>) are one group by that name on their layer, however far apart.
        The icons of the `second` and `second2` buttons of a group whose words stand at one size take one height,
        the least of them (P2C-111 (f)).
        At 125% and 150% a group keeps the step it takes at 100% on the shape where its plates hold it, and gives
        up its icons for that where it must (P2C-109 (a), P2C-111 (g)); what it took at 100% is read from the
        screen laid there (w._seen100).
        The doors (kind `dock`) are a group of their own: a row of doors under a column of actions does not step
        the actions down with it, nor they it (P2C-91 (a): no word loses size by the doors' icons. PROPOSAL).
        Buttons under a dim layer and buttons over it are never one group (a prompt over its parent)."""
        S = self.S; found = []; lay = []; layer = [0]; over = [None]; held = []
        def walk(e, ox, oy):
            if e.get('dim'): layer[0] += 1; over[0] = e.get('dim')      # a dim layer parts what lies under it from what lies over it (a prompt over its parent)
            b = e.get('box')
            if b is None: return
            ab = Box(b[0] + ox, b[1] + oy, b[2], b[3])
            if getattr(e, 'btn', None):
                found.append((e, ab)); lay.append(layer[0])
                held.append(bool(getattr(e, 'keep100', False)) or over[0] in PROMPT_DIMS)      # a prompt's button (P2C-143 (m))
            clip = e.get('clip')
            for c in e.get('children', []): walk(c, ab.x - (e.get('scroll_x', 0) if clip else 0), ab.y - (e.get('scroll', 0) if clip else 0))
        for e in self.elements: walk(e, 0, 0)
        if not found: return
        near = 2 * S.gap + 0.5; par = list(range(len(found)))
        fam = [getattr(e, 'kind', None) == 'dock' for e, _ in found]
        def top(i):
            while par[i] != i: i = par[i]
            return i
        for i, (_, a) in enumerate(found):
            for j in range(i):
                c = found[j][1]
                side = min(a.y1, c.y1) - max(a.y, c.y) > 0.5 * min(a.h, c.h) and -0.5 <= max(a.x, c.x) - min(a.x1, c.x1) <= near
                if side and lay[i] == lay[j] and fam[i] == fam[j]: par[top(i)] = top(j)
        def boxes():
            g = {}
            for i, (_, a) in enumerate(found): g.setdefault(top(i), []).append(a)
            return {k: union(v) for k, v in g.items()}
        gb = boxes(); ks = list(gb)
        for x, i in enumerate(ks):
            for j in ks[:x]:
                a, c = gb[i], gb[j]
                if lay[i] == lay[j] and fam[i] == fam[j] and abs(a.x - c.x) <= 1 and abs(a.x1 - c.x1) <= 1 and -0.5 <= max(a.y, c.y) - min(a.y1, c.y1) <= near: par[top(i)] = top(j)
        named = {}                                   # w.button(group=<a name>): one group by name, where the reading by place parts it
        for i, (e, _) in enumerate(found):
            g = getattr(e, 'group', None)
            if g is None: continue
            j = named.setdefault((g, lay[i]), i)
            if j != i: par[top(i)] = top(j)
        groups = {}; keep = {}
        for i, (e, _) in enumerate(found):
            groups.setdefault(top(i), []).append(e); keep[top(i)] = keep.get(top(i), False) or held[i]
        for gk, es in groups.items():
            i = max(e.btn[1] for e in es); bare = False; cap = {}
            # P2C-109 (a), P2C-111 (g): at 125% and 150% a group's word keeps the step it takes at 100% on this shape.
            # Where the group stands under that step and every button holds it with no icon, the group's icons are
            # not drawn at this Text size (helper lines stay). At 100% correction 15 stands as it is.
            # (in pt, not in steps: a plate of another height at a larger Text size has another ladder; the step
            # looked for is the smallest word of this ladder that is not under the 100% size)
            at100 = [(e, w._seen100(S, 'group', (self.name, str(e.get('name')), getattr(e, 'kind', None)), self._origin, pick=max)) for e in es]
            if keep[gk] or w.KEEP_100: cap = {id(e): s100 for e, s100 in at100 if s100 is not None}
            at100 = [max([j for j, z in enumerate(e.btn[0]) if z >= s100 - TOL] or [0]) for e, s100 in at100 if s100 is not None]
            if at100 and i > max(at100):
                # the nearest step to the 100% one that every plate holds with no icon (PROPOSAL where that is still
                # under the 100% step: the word's size before the icon, as far as the plates go)
                hold = [(e.bare if e.bare is not None else len(e.btn[0])) if getattr(e, 'word', e).get('icon') else e.btn[1] for e in es]
                j = max(max(at100), max(hold))
                if j < i: i = j; bare = True
            elif at100 and cap and i < min(at100): i = min(at100)
            # P2C-143 (m), P2C-88 (f): the word of a prompt's button is never drawn larger at 125% or 150% than at 100%
            # on the shape. The group takes the smallest step of this Text size's ladder that is not under the 100%
            # size, and each word then its own 100% size where that step is still larger (a plate that grew has
            # another ladder). A prompt's button: one made by chrome.prompt, or one that lies over a prompt's dim
            # layer (PROMPT_DIMS). No button goes under its 100% size by this.
            for e in es:
                w._log100('group', (self.name, str(e.get('name')), getattr(e, 'kind', None)), e.btn[0][i])
                wd = getattr(e, 'word', e)
                if getattr(e, 'relay', None): e.relay(i, False) if (bare and getattr(e, 'figure', None) is None) else e.relay(i)       # a priced button lays its group again (SHARED N11)
                else:
                    wd['size'] = min(e.btn[0][i], cap.get(id(e), e.btn[0][i]))
                    if bare: wd.pop('icon', None); wd.pop('icon_h', None)
                if bare and e.bare is not None: e.btn = (e.btn[0], min(e.btn[1], e.bare)); e.bare = None     # its own step is now the one it holds with no icon (a parent laid again inside a prompt's screen reads it)
            # One disc for one word (P2C-111 (f); SEEN by the Title writer, Dec 1, 7:52 AM MT: a
            # `second2` beside a `second`, both words at 23.5, their icons 23 and 26): the icons of the `second` and
            # `second2` buttons of a group whose words stand at one size take one height, the least of them. No other
            # kind is touched (a tool's icon is its face; a priced button's coin is laid with its figure).
            by = {}
            for e in es:
                wd = getattr(e, 'word', e)
                if getattr(e, 'kind', None) in ('second', 'second2') and wd.get('icon') and wd.get('icon_h') and getattr(e, 'figure', None) is None:
                    by.setdefault(wd.get('size'), []).append(wd)
            for ws in by.values():
                least = min(x['icon_h'] for x in ws)
                for x in ws: x['icon_h'] = least
                e.btn = (e.btn[0], i)

    def _words_at(self, e, b):
        """Where an element's bare words stand inside its box b, as the library measures them (the widest line, the
        lines at 1.2 of the size unless the element says its own), with S.pad_s / 2 of air about them (PROPOSAL).
        The whole box where that cannot be read (an icon beside the words, a pad, a turn)."""
        S = self.S
        if any(k in e for k in ('icon', 'pad', 'rotate')) or 'style' not in e or 'size' not in e: return b
        try:
            t = strings.fill(e['text_key'], **e.get('vars', {})) if 'text_key' in e else strings.names.name(e['name_id']) if 'name_id' in e else e['text']
            size = e['size'] * (S.text_scale if e.get('scales') else 1); st = w._ms(e['style'])
            ww = min(b.w, measure.widest(t, st, size, b.w)); hh = min(b.h, measure.lines(t, st, size, b.w) * size * (e.get('line_height') or 1.2))
        except Exception: return b          # words the library cannot fill or measure here: their whole box counts
        al, va = e.get('align', 'center'), e.get('valign', 'center')
        x = b.x if al == 'left' else b.x1 - ww if al == 'right' else b.cx - ww / 2
        y = b.y if va == 'top' else b.y1 - hh if va == 'bottom' else b.cy - hh / 2
        return Box(x, y, ww, hh).outset(S.pad_s / 2)

    def _ornaments_clear(self):
        """A corner ornament (w.ORNAMENT, laid by w.panel(parchment=True)) is decoration: it is drawn only where
        nothing is laid on it. The pair at the top, or the pair at the foot, is left out where a word, a control,
        a piece or a picture added after it lies on either of the two (a pair goes together, so a panel never
        shows one corner alone), and where it is so in any moment of the screen at any Text size on this shape
        (P2C-147 (o): see _ornaments_off). What lies over a dim layer added later does not count: a view under a
        prompt keeps the ornaments it shows alone. What a window cuts counts only inside the window."""
        flat = []
        def walk(e, ox, oy, sibs, cut):
            b = None
            if 'box' in e:
                b = Box(e['box'][0] + ox, e['box'][1] + oy, e['box'][2], e['box'][3]); ox, oy = b.x, b.y
            flat.append((e, b, sibs, cut))
            if b is not None and e.get('clip'):          # True: cut on all four sides; 'x': at the two sides only; 'y': at the top and the foot only
                far = 1e6; c = e['clip']; x0, x1 = (b.x, b.x1) if c != 'y' else (-far, far); y0, y1 = (b.y, b.y1) if c != 'x' else (-far, far)
                cut = Box.ltrb(x0, y0, x1, y1) if cut is None else Box.ltrb(max(cut.x, x0), max(cut.y, y0), min(cut.x1, x1), min(cut.y1, y1))
            for c in e.get('children', []): walk(c, ox, oy, e['children'], cut)
        for e in self.elements: walk(e, 0, 0, self.elements, None)
        def on(a, b, cut):
            x0, y0, x1, y1 = max(a.x, b.x), max(a.y, b.y), min(a.x1, b.x1), min(a.y1, b.y1)
            if cut is not None: x0, y0, x1, y1 = max(x0, cut.x), max(y0, cut.y), min(x1, cut.x1), min(y1, cut.y1)
            return x1 - x0 > 0.5 and y1 - y0 > 0.5
        paints = ('part', 'fill', 'stroke', 'picture', 'text', 'text_key', 'name_id', 'icon', 'role')
        out = {}
        for i, (e, b, sibs, cut) in enumerate(flat):
            if e.get('part') != w.ORNAMENT or b is None: continue
            nm = str(e.get('name', '')); side = 'top' if ', top ' in nm else 'foot'
            pair = (id(sibs), side); out.setdefault(pair, [sibs, [], False, (nm.rsplit(' ornament, ', 1)[0], side)])[1].append(e)
            for e2, b2, _, cut2 in flat[i + 1:]:
                if e2.get('dim'): break
                if b2 is None or e2.get('part') == w.ORNAMENT or not any(k in e2 for k in paints): continue
                if not any(k in e2 for k in ('part', 'fill', 'stroke', 'picture', 'role')): b2 = self._words_at(e2, b2)       # bare words: where they stand, not their whole box
                if on(b, b2, cut2): out[pair][2] = True; break
        if not out: return
        if _ORN['pass'] is not None:                 # read for another layout of this screen: say which pairs are covered here, and no more
            _ORN['pass'].update(key for _, _, covered, key in out.values() if covered)
            return
        off = self._ornaments_off()
        for sibs, els, covered, key in out.values():
            if covered or key in off:
                sibs[:] = [x for x in sibs if not any(x is e for e in els)]

    def _ornaments_off(self):
        """P2C-147 (o): for one screen on one shape a pair of ornaments is on or off at every moment and every Text
        size, so that it never comes and goes. The pairs (panel's name, 'top' or 'foot') that are covered in any
        moment of this screen's module at any of the three Text sizes on this shape: the module's own build(S, m),
        found on the call stack, is run for each of its moments at each size, once a module and shape, and what
        each layout covers is kept. No module passes anything for it. Empty where no build is on the stack."""
        if not self._origin: return frozenset()
        fn = self._origin[0]; S = self.S
        key = (fn.__code__, S.name)
        if key not in _ORN['memo']:
            import sys, copy
            mod = sys.modules.get(getattr(fn, '__module__', None)); seen = set()
            try: moments = mod.moments() if hasattr(mod, 'moments') else []
            except Exception: moments = []
            owed = list(OWED); log = w._AT100['log']; _ORN['pass'] = seen; w._AT100['log'] = None
            try:
                for m in moments:
                    if S.name not in m.get('shapes', shapes.NAMES): continue
                    for sc in shapes.TEXT_SCALES:
                        try:
                            r = fn(shapes.get(S.name, sc), copy.deepcopy(m))
                            if hasattr(r, 'layout'): r.layout()
                        except Exception: pass          # a moment that stops says so in its own build
            finally:
                _ORN['pass'] = None; w._AT100['log'] = log; OWED[:] = owed
            _ORN['memo'][key] = frozenset(seen)
        return _ORN['memo'][key]

    def _over_view(self):
        """A panel over a dim layer, read on the finished screen (the lead, Dec 1, 9:12 PM MT): its seal never lies in
        part on the seal of the panel under the dim, and it never cuts the words of a button of the view under it.
        What it finds is written on the panel's element as one note line each, so the measures count it: `SEALS
        MEET` (the two seals' boxes meet and the two panels' tops differ: give the prompt under=), `PROMPT CUTS n`
        (n buttons of the view of whose words or mark the panel's box covers a part, in width or in height: the
        lead, Dec 1, 9:58 PM MT; then `plates only m`: buttons whose plate alone stands out from under the panel,
        their words covered whole or left whole, which the rule lets be). A note, not a MISS (PROPOSAL, until the
        lead rules)."""
        E = self.elements; dims = [i for i, e in enumerate(E) if e.get('dim')]
        if not dims: return
        last = dims[-1]
        pr = next((e for e in E[last + 1:] if str(e.get('part', '')).startswith('panel.') and 'box' in e), None)
        if pr is None: return
        pb = Box(*pr['box']); notes = []
        ps = _seal_of(pr); par = parent_panel(E[:last])
        if ps is not None and par is not None and _meet(ps, par[1]) and abs(pb.y - par[0].y) > TOL:
            notes.append(f'{SEALS_MEET}: this panel\'s seal at {ps.list()} lies in part on the seal at {par[1].list()} of the panel under the dim; its top is {pb.y:g} and that panel\'s {par[0].y:g}')
        cut = []; plates = 0
        for e in E[:last]:
            for x, wb, b in _seen(e, whole=True):
                if not str(x.get('part', '')).startswith('button') or x.get('role') in (None, 'read') or not _part_cut(b, pb): continue
                ob = _ink(self.S, x, wb, b)
                if ob is not None and _part_cut(ob, pb): cut.append(str(x.get('name')))
                else: plates += 1
        if cut or plates:
            notes.append(f'{PROMPT_CUTS} {len(cut)}' + (': ' + ', '.join(cut[:6]) + (' and more' if len(cut) > 6 else '') if cut else '') + (f'; plates only {plates}' if plates else ''))
        for n in notes: pr['note'] = (pr['note'] + ' | ' if pr.get('note') else '') + n

    def layout(self):
        self._ornaments_clear()
        self._button_groups()
        self._over_view()
        d = {'screen': self.name}
        if self.screen_id: d['screen_id'] = self.screen_id
        d['shape'] = self.S.name
        if self.ref: d['ref'] = self.ref
        if self.over_field: d['over_field'] = True
        if self.proposals: d['proposals'] = self.proposals
        d['text_scale'] = self.S.text_scale      # always: the boxes are laid for this Text size, and the lint and the tool read it
        d['elements'] = self.elements
        ws = self.warnings()
        if ws: d['_warnings'] = ws          # make.py prints these and takes them out before the file is written
        ms = self.misses()
        if ms: d['_misses'] = ms            # make.py prints these as MISS and ends with exit 1 (G2R-5 (6))
        return d


# ------------------------------------------------------------------ header
HEADER_AIR = 0.25       # PROPOSAL: the title's capitals stand this share of S.pad_s under the seal's foot (the upright form)


def header_h(S, bar=True):
    """The height a header takes from the page's top with a title that holds in its row: the seal's rise over
    the plate (the upright phone) and the plate, S.header_h. Read .body of header() for where the view starts."""
    return (r05(S.header_seal * shapes.CREST_LAP + 0.249) if (bar and S.is_upright) else 0) + S.header_h


def header(S, title, *, coins=None, back=True, bar=True, within=None, lap=False, among=(), coins_most=None, drop_seal=False):
    """The header of a view that fills the screen (RULINGS-G2 G2R-13 points 23 to 26, G2R-13a point 19; LR-K5 (1)):
    an iron plate S.header_h high across the page; Back as the arrow box at its left end; the title in gold
    capitals, centred; the wallet as a small plate with the coin at its right end. back=False: Title and the
    Main menu on touch shapes.
    The seal: on the upright phone it stands above the word, astride the plate's top edge (S.header_seal high,
    with its sprigs), and a hairline rule with a diamond stands under the word. On the sideways phone, the iPad
    and the computer it stands at the word's left inside the bar, the pair centred, and there is no rule.
    The title fits by its steps (shapes.TITLE_STEPS); one that fits at none takes a row of its own under the row,
    inside the plate (.title_row), and .body starts under it: read .body, never S.header_h, for where the view
    starts. On the upright phone (P2C-72 (d)) a title of two words or more first stands on two lines at its
    smallest step in the one row, centred between Back and the wallet (S.pad_min to each at the least), where
    that holds for every title of among= and their widest fills; .title_lines says which (1 or 2). The rule
    under the word is left out under two lines where it would lie on the plate's lower rim (the plate of 72).
    bar=False: a view painted without a bar (the Loadout, the Outfitter): Back, the title and the wallet alone,
    over the painting; no plate, no seal, no rule.
    lap=True (P2-44, `store 2`: Store, Land view, Codex, Stable, Upgrades, the upright phone only; nothing changes
    on the other shapes): the seal laps above the page's top edge, and the plate starts at the page's top; plate,
    Back, word and wallet stay inside the page. How the seal reads under the Dynamic Island is UNKNOWN (P2-44).
    One form whatever it carries: the title's step, its box and its row are laid for the title's key at its
    widest fill (G2R-1), for every title in among= (the other titles this header carries: a list of words) and
    for the wallet at coins_most= (the fullest wallet it may show: a number, or True for the text file's longest `{gold}`), so nothing under the header moves with the
    land or the gold. drop_seal=True: on the sideways phone, the iPad and the computer the seal beside the word
    gives way (it is not drawn, .seal False) before the title takes a row of its own; left out, the seal is kept
    and the title takes its row, as before.
    within: a part of the page the header stands over, when a side panel takes the page's whole height beside it
    (point 26); it must start at the page's top.
    .body is the room under the header; .row the plate's own row; .b all it takes; .title the title's box;
    .plate the plate's box (None with bar=False); .side how far in Back and the wallet stand from the plate's ends
    (the sideways phone: 8 pt; 6 at a larger Text size where that keeps the title in its row, P2C-99 (a))."""
    pg = within or S.page
    if pg.y > S.page.y + TOL: raise LayoutError(f'a header stands at the top of the page: its room starts at {pg.y:g}, the page at {S.page.y:g}')
    up = S.is_upright and bar
    sh = S.header_seal if bar else 0
    over = r05(sh * shapes.CREST_LAP + 0.249) if up else 0          # the seal's rise over the plate's top edge
    row = Box(pg.x, pg.y + (0 if lap else over), pg.w, S.header_h); out = Els(); out.row = row
    # from the plate's end to Back and to the wallet: 8, 12, 14 pt and 20 px on the sideways phone, the upright phone,
    # the iPad and the computer (P2C-96 (e): on the sideways phone 8, not 4, so the corner rivets of `header.bar`,
    # which reach 0.125 of the plate's height, 6.5 pt at 52, stand clear in front of them)
    side = min(S.pad, max(S.pad_s, (S.header_h - S.iconbox) / 2)) if bar else 0
    title = words(title); st = w.style_for('title'); sizes = S.steps('title', shapes.TITLE_STEPS)
    far = [y for t in [title] + [words(t) for t in among] for y in w._far_words(S, t, 'title', st)]      # each at its widest fill
    tw = lambda sz: max(math.ceil(measure.width(y.text, st, sz)) for y in far) + 2
    def ends(side):
        """Back, the wallet and the title's row with the two that far in: (controls, left, right, size, seal's width, lead)."""
        ctl = []; left = row.x + side; right = row.x1 - side
        if back:
            bb = Box(left, row.cy - S.iconbox / 2, S.iconbox, S.iconbox); ctl.append(w.back(S, bb)); left = bb.x1 + S.pad
        if coins is not None:
            wroom = Box(row.x, row.y, right - row.x, row.h)
            cp = w.wallet(S, wroom, coins); ctl.append(cp); right = cp.b.x - S.pad
            if coins_most is not None:
                most = F(strings.placeholders()['gold'], 'the fullest wallet (the text file\'s longest {gold})') if coins_most is True else coins_most
                right = min(right, w.wallet(S, wroom, most).b.x - S.pad)
        if bar and not up:
            # an end with no control on it: the title stands between the plate's corner rivets, as a button's word does
            # (MEASURED by the Codex writer's pictures, Dec 1, 3:28 AM MT: at the least width the title's last letter
            # lay on the two right rivets, 4, 14 and 20 pt from the plate's end on sideways phone, iPad and computer)
            # the upright phone's plate with the seal over it is left as it was: not measured there (UNKNOWN)
            rv = r05(max(w.plate_ends(w.kit_piece('header.bar') or 'header.plate', row.h, whole=True)) + 0.249)
            if not back: left = max(left, row.x + rv)
            if coins is None: right = min(right, row.x1 - rv)
        sw = w.seal_w(sh) if (bar and not up) else 0              # the seal beside the word
        lead = (sw + S.pad_s) if sw else 0
        size = next((sz for sz in sizes if lead + tw(sz) <= right - left + TOL), None)
        if size is None and sw and drop_seal:                             # the seal beside the word gives way first
            size = next((sz for sz in sizes if tw(sz) <= right - left + TOL), None)
            if size is not None: sw = 0; lead = 0
        return ctl, left, right, size, sw, lead
    ctl, left, right, size, sw, lead = ends(side)
    # P2C-99 (a): air closes before a row is added. At a larger Text size, where the title holds its row at no step,
    # the two stand in by three quarters of S.pad_s (the sideways phone: 6 pt, half a point inside the rivets' 6.5,
    # which lies under their rims) before the header takes a second row. The other shapes have no closer side.
    tight = min(side, max(0.75 * S.pad_s, (S.header_h - S.iconbox) / 2)) if bar else 0
    if size is None and bar and not up and S.text_scale > 1 and tight < side - TOL:
        t_ = ends(tight)
        if t_[3] is not None: ctl, left, right, size, sw, lead = t_; side = tight
    out.side = side

    # P2C-72 (d), the upright phone: before the header takes a second row, a title of two words or more that holds
    # one line at no step stands on two lines at its smallest step in the one row, centred between Back and the
    # wallet, which keep S.pad_min to it at the least. One form for the set: every title of among= and each widest
    # fill must hold so (a name that holds one line stands on one, at that step, in the same box).
    two = False; rule_y = None
    if size is None and up:
        sz = sizes[-1]; l2 = left - ((S.pad - S.pad_min) if back else 0); r2 = right + ((S.pad - S.pad_min) if coins is not None else 0)
        room2 = math.floor((r2 - l2) * 2) / 2; lh2 = r05(sz * 1.2 + 0.249); cap2 = sz * shapes.CAP_H
        def holds2(y):
            if measure.width(y.text, st, sz) + 2 <= room2 + TOL: return True
            return len(y.text.split()) >= 2 and measure.lines(y.text, st, sz, room2) <= 2 and measure.widest(y.text, st, sz, room2) <= room2 + TOL
        top2 = row.y + sh * (1 - shapes.CREST_LAP); air2 = HEADER_AIR * S.pad_s
        rim2 = row.y1 - S.pad_s                                       # the plate's lower rim (MEASURED on the Land view's picture, Dec 1: its gold line stands about 7 pt over the plate's foot)
        if room2 > 0 and all(holds2(y) for y in far) and top2 + air2 + cap2 + lh2 <= rim2 + TOL:
            two = True; size = sz
    foot = row.y1; own = size is None
    if two:
        cap = cap2; lh = lh2; rg = max(S.pad_s * 0.75, 0.2 * size)
        block = cap + lh + rg + S.pip                                 # two lines and the rule under them
        ruled = top2 + air2 + block <= rim2 + TOL                     # the rule gives way where it would lie on the plate's rim (72 pt: it does)
        if not ruled: block = cap + lh
        y0 = max(top2 + air2, top2 + (rim2 - top2 - block) / 2)       # the first line's capitals start here: the block centred between the seal's foot and the rim
        tb = Box(l2, r05(y0 - (lh - cap) / 2), room2, 2 * lh); lines = 2
        if ruled: rule_y = y0 + cap + lh + rg - S.pip / 2
    elif not own:
        pair = lead + tw(size)
        x = row.cx - pair / 2                                         # centred on the plate where that holds,
        if x < left - TOL or x + pair > right + TOL: x = (left + right - pair) / 2      # else between Back and the wallet
        cap = size * shapes.CAP_H; lh = r05(size * 1.2 + 0.249)
        if up:
            top = row.y + sh * (1 - shapes.CREST_LAP)                 # under the seal's foot
            rg = max(S.pad_s * 0.75, 0.2 * size)                      # from the word's base line to the rule
            block = cap + rg + S.pip / 2
            cy = max(top + HEADER_AIR * S.pad_s, top + (row.y1 - top - block) / 2) + cap / 2
        else:
            cy = row.cy
        tb = Box(r05(x + lead), r05(cy - lh / 2), tw(size), lh); lines = 1
        if up: rule_y = cy + cap / 2 + rg - S.pip / 2
    else:
        # the title fits at no step between Back and the wallet: a row of its own under them, inside the plate
        # the row stands between the plate's rivets, which grow with the plate's height (MEASURED by the Land view
        # writer's picture, Dec 1, 3:00 AM MT: a title 294.4 pt wide in a row of 337 stood on the two rivets)
        def ends(sz, n=1):
            ph = row.h + r05(sz * 1.2 + 0.249) * n + S.pad_s
            return max(S.pad, r05(max(w.plate_ends(w.kit_piece('header.bar') or 'header.plate', ph, whole=True)) + S.pad_s + 0.249)) if bar else S.pad      # the corner rivets, and S.pad_s of air
        size = next((sz for sz in sizes if tw(sz) <= row.w - 2 * ends(sz) + TOL), sizes[-1])
        lines = 1 if tw(size) <= row.w - 2 * ends(size) + TOL else 2; lh = r05(size * 1.2 + 0.249); side = ends(size, lines)
        tb = Box(row.x + side, row.y1, row.w - 2 * side, lh * lines); foot = tb.y1 + S.pad_s
        out.title_row = tb
    plate = Box(row.x, row.y, row.w, foot - row.y) if bar else None
    if bar: out.append(w.part(plate, w.kit_piece('header.bar') or 'header.plate', name='header plate'))
    if up: out.append(w.crest(S, Box(r05(row.cx - sh * w.CREST_ASPECT / 2), row.y - over, r05(sh * w.CREST_ASPECT), sh), 'header crest', **({'bleed': True} if lap else {})))
    out += ctl
    if sw and not own: out.append(w.seal(S, Box(r05(x), r05(row.cy - sh / 2), sw, sh), 'header seal'))
    e = w.el(tb, 'screen title', style=st, size=size, scales=False, align='center', lines=lines, line_height=1.2 if lines > 1 else None)
    out.append(title.put(e))
    if rule_y is not None:
        rw = min(S.head_rule_w, right - left)
        out.append(w.rule_diamond(S, Box(r05(row.cx - rw / 2) if abs(tb.cx - row.cx) < 1 else r05(tb.cx - rw / 2), r05(rule_y), rw, S.pip), name='header rule'))
    out.title_lines = lines
    out.title = tb; out.plate = plate; out.b = Box(row.x, pg.y, row.w, foot - pg.y); out.seal = bool(up or (sw and not own))
    out.lap = over if (up and lap) else 0                              # how far the seal stands above the page's top
    top = foot + S.gap; out.body = Box(pg.x, top, pg.w, pg.y1 - top)
    if S.banner:                      # rule BN: directly under the header; what is under it moves down by its height
        bn = banner(S, within=out.body); out += bn; out.banner = bn.b; out.body = bn.rest
    elif bar:
        # a focus ring on the first thing of the body must not lie over the plate's lower edge (G2R-11): the body
        # starts the ring's reach and 1 pt under the plate
        top = max(top, foot + w.ring_reach(S) + 1); out.body = Box(pg.x, top, pg.w, pg.y1 - top)
    return out


# ------------------------------------------------------------------ dock
def dock(S, within, actions, *, lone=False, step=None, name='dock'):
    """The bar of actions at the bottom of a view. actions: a list of (words, kind) or (words, kind, options), kind as
    in widgets.button; options: icon, state, focus. They are laid in the order given, left to right.
    within: the room the dock stands at the foot of: the header's .body on the upright phone, the pane the actions
    belong to on the other shapes (the detail side: SCREENS-menus.md, Layouts by device). One action fills the width.
    Two or three follow RULINGS-G2 G2R-5 (4), the first that holds every button's word and icon between its rivets:
    side by side (equal, or each the width its content needs), side by side with the words alone, stacked with the
    main one on top. step: 'icons', 'words' or 'stack' to give the step yourself, where this dock is one row of a
    larger group (Pause's two rows of two): ask w.buttons_step(S, rows) once and give every row its answer. .step
    is the step taken.
    lone=True: one action that stands alone on a wide view is S.main_max_w wide at most, centred (PROPOSAL).
    .rest is the room above the dock; .b the dock's box. For a view whose action is hidden in some states (an owned
    thing shows no Buy) use dock_room() in those states, so nothing above it moves."""
    pane = within
    acts = []
    for a in actions:
        ww, kind = words(a[0]), a[1]; opt = a[2] if len(a) > 2 else {}
        acts.append((ww, kind, opt))
    hs = [w.tap_h(S, S.small_h) if k == 'small' else getattr(S, w._BTN[k][4]) for _, k, _ in acts]
    pad_b = S.dock_pad if within.y1 >= S.page.y1 - TOL else 0
    out = Els()
    if not acts:
        out.b = pane.bottom(S.main_h + pad_b); out.rest = pane.cut_bottom(S.main_h + pad_b, S.gap)[1]; return out
    n = len(acts); total = sum(hs) + S.gap * (n - 1)
    # RULINGS-G2 G2R-5 (4): the first cure that holds every button's content between its rivets, the same for all:
    # side by side with the icons (each button the width its content needs where the row has it), side by side
    # with the words alone, one under the other at the dock's width with the main action first
    if step is None:
        step = 'stack' if n > 3 else w.buttons_step(S, [(pane.w, acts)])
    elif step not in w.BUTTON_STEPS:
        raise LayoutError(f'dock step must be one of {list(w.BUTTON_STEPS)} (ask w.buttons_step()), not {step!r}')
    if n == 1 and step == 'stack': step = 'words'                 # one button is its own stack: its word alone where the icon does not fit
    drop = lambda: [(ww, kind, {k: v for k, v in opt.items() if k != 'icon'}) for ww, kind, opt in acts]
    if step == 'words': acts = drop()
    if step == 'stack' and not w.buttons_stack_icons(S, pane.w, acts): acts = drop()
    if step != 'stack':
        h = max(hs); strip = Box(pane.x, pane.y1 - pad_b - h, pane.w, h)
        ws = w.buttons_widths(S, pane.w, acts); cells = []; x = strip.x
        for bw, hh, (_, kind, _o) in zip(ws, hs, acts):
            # point 16: side by side the plates have one height, the taller kind's (a small button's box is its touch space)
            cells.append(Box(x, strip.y, bw, h).centre(h=hh if kind == 'small' else h)); x += bw + S.gap
        if lone and n == 1: cells = [cells[0].centre(w=min(cells[0].w, max(S.main_max_w, w.button_w(S, acts[0][0], acts[0][1], acts[0][2].get('gold', False), acts[0][2].get('icon')))))]
    else:
        order = sorted(range(n), key=lambda i: 0 if acts[i][1] in ('hero', 'main') else 1)
        strip = Box(pane.x, pane.y1 - pad_b - total, pane.w, total)
        cells = [None] * n; y = strip.y
        for i in order: cells[i] = Box(strip.x, y, strip.w, hs[i]); y += hs[i] + S.gap
    if strip.y < pane.y - TOL:
        raise LayoutError(f'the dock\'s {n} actions need {strip.h:g} pt and the pane given is {pane.h:g} pt high '
                          f'({pane.w:g} wide: too narrow to set them side by side)')
    for (ww, kind, opt), c in zip(acts, cells):
        out.append(w.button(S, c, ww, kind, icon=opt.get('icon'), state=opt.get('state'), focus=opt.get('focus', False), gold=opt.get('gold', False)))
    out.b = strip; out.cells = cells; out.step = step
    out.rest = Box(pane.x, pane.y, pane.w, max(0, strip.y - S.gap - pane.y))
    return out


def dock_room(S, within):
    """The dock's place with no action in it (an owned or locked thing shows no Buy; the room is kept so nothing
    moves: SCREENS-menus.md line 543). Returns (the dock's box, the room above it)."""
    d = dock(S, within, [])
    return d.b, d.rest


def _lock_plan(S, width, line, second):
    if isinstance(line, (list, tuple)):
        if len(line) > 2 or second is not None: raise LayoutError('a lock line has one line or two')
        line, second = line[0], (line[1] if len(line) > 1 else None)
    # G2R-13 Part 2, P2-3: the lock lines are the role `lock` (16, 16, 20, 30, Bold) wherever they stand: the deed in the
    # plate's bright ink, the place in its second ink
    line = line if isinstance(line, w.L) else w.L(line, 'lock', icon='padlock', lines=3)
    two = None if second is None else second if isinstance(second, w.L) else w.L(second, 'lock', tone='dim', lines=2)
    ind = (w.icon_w(line.icon, line.icon_h(S)) + r05(S.pad_s / 2)) if (two is not None and line.icon) else 0
    h1 = line.h(S, width); h2 = two.h(S, width - ind) if two is not None else 0
    return line, two, ind, h1, h2


def lock_line_h(S, width, line, second=None, *, dock=True):
    """The height a lock line takes at this width. dock=True: at least the dock's (S.main_h), so a locked and an
    open thing have one place; dock=False: its words only (a pinned line above a list)."""
    _, _, _, h1, h2 = _lock_plan(S, width, line, second)
    return max(S.main_h if dock else 0, h1 + h2)


def lock_line(S, within, line, second=None, *, dock=True, name='lock line'):
    """A locked thing's lock line in its detail area, in place of the action (LR-K6 (2), RULINGS-3 F3): the padlock
    and the words where the dock's button would stand, so the selected thing has one place, locked or not.
    second: a second line under the first, starting where its words start (RULINGS-6 M65: `Beat {lord}`, then
    `{land} • Level 10`); or give the two as a list: lock_line(S, within, [first, second]).
    within: as for dock(), or any pane: the lines stand at its foot. The room is the dock's (S.main_h), or higher
    when the words need it; dock=False takes the words' height only (a pinned line above a list). Ask
    lock_line_h() for the height. .rest is the room above."""
    line, two, ind, h1, h2 = _lock_plan(S, within.w, line, second)
    pad_b = S.dock_pad if (dock and within.y1 >= S.page.y1 - TOL) else 0
    h = max(S.main_h if dock else 0, h1 + h2)
    b = Box(within.x, within.y1 - pad_b - h, within.w, h)
    if b.y < within.y - TOL: raise LayoutError(f'the lock line needs {h:g} pt and the pane given is {within.h:g} pt high: ask chrome.lock_line_h()')
    if two is None:
        out = Els([line.make(S, b, name=name)])              # left, under the name, as the price is; the whole room is its box,
                                                             # so a longer value has the lines the room holds
    else:
        y = b.y + (b.h - h1 - h2) / 2
        out = Els([line.make(S, Box(b.x, y, b.w, h1), name=f'{name} 1'),
                   two.make(S, Box(b.x + ind, y + h1, b.w - ind, h2), name=f'{name} 2')])
    out.b = b; out.rest = Box(within.x, within.y, within.w, max(0, b.y - S.gap - within.y))
    return out


# ------------------------------------------------------------------ the standing banner (RULINGS-6, rule BN)
_BANNER_GOLD = ('menu.save.take_over',)       # SHARED S3: `Take over` is gold, the only way on; `Retry save` and `Export code` are iron
_BANNERS = {  # kind: the words, then its small buttons (exact rules H7 and H6; GAME-PLAN-text.md, menu.save.*)
 'cannot_save': ('menu.save.cannot_save', ('menu.save.retry', 'menu.save.export_btn')),
 'other_tab':   ('menu.save.other_tab', ('menu.save.take_over',)),
}


def _banner_plan(S, kind, width):
    key, btns = _BANNERS[kind]
    ln = w.L(K(key), 'label', icon='warning', lines=2)          # SHARED S3: the banner's words are `label`
    bw = [w.button_w(S, K(k), 'small', gold=k in _BANNER_GOLD) for k in btns]
    th = w.tap_h(S, S.small_h); inner = width - 2 * w.row_side(S)
    bsum = sum(bw) + S.gap * (len(bw) - 1)
    ri = w.row_in(S)                          # words and buttons keep inside the plate's band
    # S3: one row where the words stand on one or two lines beside the buttons; else the buttons take a second row,
    # two as equal halves of the banner's width, one alone at the full width (painted so on the upright phone)
    side = inner - bsum - S.pad > 0 and ln.word_fits(S, inner - bsum - S.pad) and ln.need(S, inner - bsum - S.pad) <= 2
    if w._add('H') and S.name == 'upright_phone': side = False        # H (the lead, Dec 2, 3:05 AM MT): on the upright phone the buttons go under the words at every Text size (KIT-GAP-RULINGS G9); `Take over` stood beside them at 100%
    if not side: bw = [(inner - S.gap * (len(bw) - 1)) / len(bw)] * len(bw); bsum = inner
    if side:
        h = max(th, ln.h(S, inner - bsum - S.pad)) + S.pad_s
        if w._ROW_BAND: h = max(th + S.pad_s, S.small_h + 2 * ri, ln.h(S, inner - bsum - S.pad) + 2 * ri)
    else:                                     # the words above the buttons (KIT-GAP-RULINGS G9: the upright phone)
        h = ri + ln.h(S, inner) + th + max(S.pad_s / 2, ri - (th - S.small_h) / 2)
    # a whole number of points: the view under a banner then stands on the same points as without one, so a
    # fixed piece under it (a toggle) is not drawn a pixel short (Saves writer, Nov 30)
    return dict(ln=ln, btns=btns, bw=bw, th=th, side=side, h=math.ceil(h - 0.001), bsum=bsum)


def banner_h(S, kind=None, width=None):
    """The height the standing banner takes on this shape at this Text size (0 when there is none)."""
    kind = kind or S.banner
    return 0 if not kind else _banner_plan(S, kind, width or S.page.w)['h']


def banner(S, kind=None, within=None, *, name=None):
    """The standing banner of rule BN (RULINGS-6 Part 3): `Progress cannot be saved` with `Retry save` and `Export
    code`, or `Dusk Knight is open in another tab` with `Take over`. One part: plate.row, the warning icon, small
    buttons. SHARED S3: its words are `label`; `Take over` is gold, the others iron; one row where the words stand
    on one or two lines beside the buttons, else the buttons take a second row under the words, two as equal
    halves of the banner's width, one alone at the full width; on the upright phone always the second row (stamp 24, H). It stands at the top of `within`, across its width,
    never takes focus and has no X.
    kind: 'cannot_save' or 'other_tab'; left out, it is S.banner (and nothing is drawn when that is None).
    A view with a header never calls this: chrome.header lays it under its row when the shape carries one
    (S = S.using(banner='cannot_save')). A view with no bar (Title, Main) calls chrome.banner(S) first and lays its
    content in .rest. Over a prompt in a run (R32) add chrome.banner(S, 'cannot_save') after the prompt.
    within: the room it stands at the top of; left out, the page. .rest is the room under it; .b its box."""
    kind = kind or S.banner; within = within or S.page
    out = Els(); out.rest = within; out.b = None
    if not kind: return out
    if kind not in _BANNERS: raise LayoutError(f'banner kind must be one of {list(_BANNERS)}, not {kind!r}')
    p = _banner_plan(S, kind, within.w); ln = p['ln']
    b = within.top(p['h'])
    if b.h > within.h + TOL: raise LayoutError(f'the banner needs {b.h:g} pt and its room is {within.h:g} pt high')
    inner = b.inset(w.row_side(S), 0); kids = []
    if p['side']:
        strip = inner.right(p['bsum']); tb = Box(inner.x, b.y, inner.w - p['bsum'] - S.pad, b.h)
        kids += w.lines(S, tb, [ln], name=f'banner {kind} words')
        brow = strip.centre(h=p['th'])
    else:
        tb = Box(inner.x, b.y + w.row_in(S), inner.w, ln.h(S, inner.w))
        kids.append(ln.make(S, tb, name=f'banner {kind} words'))
        brow = Box(inner.x1 - p['bsum'], tb.y1, p['bsum'], p['th'])
    x = brow.x
    for k, bw in zip(p['btns'], p['bw']):
        kids.append(w.button(S, Box(x, brow.y, bw, brow.h), K(k), 'small', gold=k in _BANNER_GOLD)); x += bw + S.gap
    e = el(b, name or f'banner {kind}', role='read', part=w.kit_piece('banner.save') or 'plate.row', children=kids)
    out.append(e); out.b = b
    out.rest = Box(within.x, b.y1 + S.gap, within.w, max(0, within.y1 - b.y1 - S.gap))
    return out


# ------------------------------------------------------------------ the view under a prompt (RULINGS-6; LIBRARY-2 item 4)
_ORN = {'pass': None, 'memo': {}}      # Screen._ornaments_off: the pairs of ornaments a screen keeps off on a shape (P2C-147 (o))
PROMPT_DIMS = (True, 'panel')    # the dim layers a prompt lies over (w.DIMS: 'menu' and 'panel'): a button over one is a prompt's button (P2C-143 (m))
OWED = []        # what a build still owes (a parent module that is not written yet); make.py prints these and exits 1


def parent(S, module, moment, *, state=None, banner=None, device=None, reveal=None):
    """The screen a prompt or a panel lies over, built whole by its own module for this shape and Text size, to be
    added before the prompt: a prompt over a menu screen shows that screen under the dim layer, never a flat colour.

        scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
        scr.add(chrome.parent(S, 'store', 'tab_weapons'))          # screens/store.py, its moment 'tab_weapons'
        scr.add(chrome.prompt(S, ...))                             # the prompt brings its own dim layer

    module: the parent's file name in screens/, without .py. moment: the id of one of its moments(), or a moment of
    your own as a dict {'id': ..., 'state': {...}} for a state its list does not hold. state: keys laid over the
    moment's state (another selected thing, a focus ring off). banner, device: as S.using().
    reveal: the name of a piece of the parent that must be in view under the prompt (the button that opened it:
      reveal='DELETE SAVE'): where a list's window shows none or a part of it, the list is brought the least way
      that shows it whole (its `scroll`; the tool draws the bar's thumb from that, so the thumb follows). .revealed
      says by how much (0: it was in view, or it stands in no window). Only the window's place moves: what the
      parent's module draws from a place of its own (a ring, an anchor it placed by its own offset) stays where
      the module put it, and that is its writer's to read from the window. A row that scrolls sideways is not
      moved. Stops where the parent has no piece of that name.
    A parent that is not written yet, or does not build: a marked placeholder is drawn, make.py prints OWED and
    exits 1, so the prompt can be looked at but the screen is not done."""
    import importlib
    S2 = S.using(banner=banner, device=device) if (banner or device) else S
    what = f'screens/{module}.py, moment {moment if isinstance(moment, str) else moment.get("id")!r}'
    try:
        mod = importlib.import_module(f'screens.{module}')
        if isinstance(moment, dict): m = dict(moment)
        else:
            found = [x for x in mod.moments() if x['id'] == moment]
            if not found: raise LayoutError(f'no moment {moment!r}; its moments are {[x["id"] for x in mod.moments()]}')
            m = dict(found[0])
        m['state'] = dict(m.get('state') or {}, **(state or {}))
        lay = mod.build(S2, m)
    except Exception as e:
        why = f'{type(e).__name__}: {e}'
        if not isinstance(e, (ImportError, LayoutError)): why += ' (run the parent module by itself to see where)'
        if w._AT100['log'] is None: OWED.append(f'the parent under this prompt is owed: {what}: {why}'[:400])     # not said twice by the 100% reading (w._seen100)
        out = Els([w.backdrop(S), w.placeholder(S, S.box, f'PARENT OWED: {what}')])
        return out
    out = Els(lay['elements']); out.layout = lay; out.revealed = 0
    if reveal is not None: out.revealed = _reveal(S2, out, reveal)
    return out


def _reveal(S, under, name):
    """Bring the piece called `name` into its list's window by the rule for a place brought to a row
    (w.Scroll.place(); chrome.parent(reveal=)). -> the points the list moved by (down the list is more than 0)."""
    def walk(e, chain):
        if 'box' not in e: return None
        if e.get('name') == name: return chain + [e]
        for c in e.get('children', []):
            r = walk(c, chain + [e])
            if r: return r
        return None
    for e in under:
        ch = walk(e, [])
        if ch: break
    else: raise LayoutError(f'chrome.parent(reveal=): the parent has no piece named {name!r}')
    i = next((j for j in range(len(ch) - 2, -1, -1) if ch[j].get('clip') in (True, 'y') and 'content_h' in ch[j]), None)
    if i is None: return 0
    win = ch[i]; H = win['box'][3]; at = win.get('scroll', 0); top = sum(k['box'][1] for k in ch[i + 1:]); foot = top + ch[-1]['box'][3]
    r = max(w.drawn_reach(S, k) for k in ch[i + 1:])       # what is drawn about it in that moment: a ring, a glow, or nothing (touch)
    keep = [(k['box'][1], k['box'][1] + k['box'][3]) for k in win.get('children', []) if 'box' in k and k is not ch[i + 1] and w._chosen(k)]
    py = sum(k['box'][1] for k in ch[:i + 1])       # the window's top on the page: the parent's pieces stand at the page's top level
    feet = dict(feet=w.foot_bands(S, win.get('children', []), py), feet_half=w.foot_bands(S, win.get('children', []), py + 0.5)) if w._add('C') else {}     # C: the foot takes its test at a brought place
    got = w.place_at(w.top_lines(S, win.get('children', []), py), H, max(0, win['content_h'] - H), at, top, foot, r, keep, w.top_lines(S, win.get('children', []), py + 0.5), **feet)
    to, clean = got[:2]; foot_ok = not feet or got[2]
    to = r05(to)
    if abs(to - at) <= TOL: return 0
    if to: win['scroll'] = to
    else: win.pop('scroll', None)
    win['note'] = ((win['note'] + ' | ' if win.get('note') else '') + f'REVEALED {to - at:g}: the list is brought from {at:g} to {to:g} so that {name!r} is in view under the prompt (chrome.parent(reveal=))'
                   + ('' if clean else f'; {w.TOP_IN_LETTERS}: no place that shows it whole has a top clear of letters and of every label')
                   + ('' if foot_ok else f'; {w.FOOT_IN_LETTERS}: no place that shows it whole with a clean top has a foot that passes the foot\'s test; it stands as it falls'))
    return to - at


# ------------------------------------------------------------------ modal and prompt
def modal(S, width=None, height=None, title=None, *, box=None, close_x=True, title_role='head', tone=None, crest=False,
          head=None, small=None, rule=True, seal=True, among=(), word2=False, over='menu', step=0, back=False, foot=None, under=None, opener=None, name='panel'):
    """A panel centred over the dim layer. step=1: the head one step down (SHARED N5); back=True, foot=: as
    w.panel() takes them (Back inside the head: then give close_x=False; a foot band). It asks no question, so it closes with the X at its top right (LR-K5 (2));
    a prompt (below) has close_x=False. width, height: in pt, cut to the design box; or box=, the panel's own box.
    head: the panel's head by the one head part (w.panel(head=)): the seal astride the top edge, the word in gold
      capitals, the rule; small (left out: the small form on the sideways phone), rule, seal, among, word2 as
      w.head() takes them. The seal's rise stands above the panel's box: with width and height the panel is
      placed so the seal stays in the design box; with box=, leave w.head_h(...).over above it.
    title: the old plain title in `title_role` (a panel that is not a moment's head).
    over: what the dim layer lies over: 'menu' (black 60%), 'play' (75%), 'panel' (a run panel, 45%); None: no
      dim layer (the HUD laid it: chrome.hud(S, state, dim='play')).
    .inner is the room for content; .panel the panel's element; .dim the dim layer."""
    if small is None: small = S.name == 'sideways_phone'
    ov = 0
    if head is not None and seal:
        ov = w.head_h(S, w.panel_head_w(S, box.w if box else min(width, S.box.w), back), head, small=small, rule=rule, among=among, word2=word2, step=step,
                      close_x=bool(close_x and not back)).over
    if box: b = box
    else:
        hh = min(height, S.box.h - ov); b = S.box.centre(min(width, S.box.w), hh + ov); b = Box(b.x, b.y + ov, b.w, hh)
    OP = None
    if under is not None:        # over the view that opened it (over_parent()): .inner is as much higher as the panel grew
        OP = over_parent(S, b, under, rise=ov, opener=opener); b = OP.b
    p = w.panel(S, b, title, close_x=close_x, title_role=title_role, tone=tone, crest=crest, head=head, small=small, rule=rule, seal=seal,
                among=among, word2=word2, name=name, step=step, back=back, foot=foot)
    d = w.dim(S, over) if over else None
    over_note(p, OP)
    out = Els(([d] if d else []) + [p]); out.panel = p; out.inner = p.inner; out.b = b; out.dim = d; out.over_parent = OP
    return out


_PROMPT_W = (361, 420, 480, 560, 640)      # pt: the prompt's width, then wider where its words would not fit the height; on the sideways phone then the design box (P2C-64 (c))
PROMPT_W = _PROMPT_W                       # the ladder by its public name, for a panel of a screen's own that walks it


def prompt_widths(S):
    """The widths a prompt or a notice of a screen's own tries in turn on this shape, in pt of the shape (px on the
    computer): the ladder, none wider than the design box; on the sideways phone the design box last (P2C-64 (c))."""
    out = []
    for v in [S.pt(v) for v in _PROMPT_W] + ([S.box.w] if S.name == 'sideways_phone' else []):
        v = min(S.box.w, v)
        if not out or v > out[-1] + TOL: out.append(v)
    return out


def panel_width(S, head, *, small=None, word2=False, among=(), least=None):
    """The width a centred panel takes for its head (PROPOSAL, as a prompt does): the first of the prompt's widths
    (361, 420, 480, 560, 640 pt; the design box at most) at which the head's word stands at the best size the
    design box gives it. The iPad's and the computer's heads ask a wider panel than the phone's 361 pt; a panel cut
    at a phone number times S.pt() does not hold them. least: a width in pt it is never under.
        pw = chrome.panel_width(S, title); mo = chrome.modal(S, pw, height, head=title)"""
    if small is None: small = S.name == 'sideways_phone'
    def at(pw): return w.head_h(S, min(S.box.w, pw) - 2 * S.panel_in, head, small=small, word2=word2, among=among)
    best = at(S.box.w); ws = [min(S.box.w, max(S.pt(v), least or 0)) for v in _PROMPT_W]
    # The twentieth stamp (found by the Title writer, Dec 1): a head is never larger at 125% or 150% than it
    # is laid at 100% (P2C-168 (b)), so at a larger Text size a narrower panel may hold the capped word; the panel is
    # then never narrower than the same call answers at 100% on the shape, so its body never takes more lines for it
    floor = panel_width(shapes.get(S.name, 1.0), head, small=small, word2=word2, among=among, least=least) if S.text_scale != 1.0 else 0
    for pw in ws:
        h = at(pw)
        if h.role == best.role and h.size >= best.size - TOL: return max(pw, floor)
    return max(ws[-1], floor)


_PROMPT_FAMILY = {'plain': 'prompt_plain_w', 'buy': 'prompt_buy_w', 'refund': 'prompt_refund_w'}      # SHARED S7


def prompt(S, title, body, confirm, cancel, *, kind='main', price=None, facts=(), art=None, focus=None, ring=None, more=(), width=None,
           over='menu', among=(), within=None, stack=False, icon=None, cancel_kind=None, note=None, note_icon=True, step=0, coins=None, under=None, opener=None, name='prompt'):
    """A prompt that asks a question (LR-K5 (3)): title, body, two worded buttons, no arrow and no X.
    confirm, cancel: the buttons' words; cancel is on the left, confirm on the right (RULINGS-5 L6). kind: the
    confirm button: 'main' (gold), 'warn' (End the run, Restart, Abandon, Delete step one) or 'danger' (Delete
    save, step two).
    body: one words, or a list of them: each is a paragraph at `body` (RULINGS-6 M58: the Buy prompt's lines,
    Refund's second paragraph). price: an amount; the coin and the price stand on their own line under the title.
    facts: a row of labelled values under the price, [(label, value), ...]: the label in `fine`, dim, the value in
    `number` (the Buy prompt of an upgrade: Now +10%, Next +20%); one under the other where the row is too wide.
    art: the picture of the thing the question is about (a path of dk.art; the Banish confirm shows the card's
    item while the prompt covers the hand): a slot S.art_min across at the left of the body, the body's words set
    left beside it; over the body, centred, where the words would not fit beside it.
    more: lines under the body in `small`, dim (w.L(...) or words).
    focus: 'confirm' or 'cancel', the button that holds the focus when the prompt opens (M56: BUY for an upgrade,
    CANCEL for a weapon or a look; M15, M30, R21: CANCEL where the act cannot be undone). The ring is drawn when
    the device last used is not touch (S.shows_focus); ring=True or False forces it.
    confirm=None: a notice with one button, cancel's (M23, the key capture).
    The head is the one head part (RULINGS-G2 G2R-13 point 20): the seal astride the panel's top edge (the small
    seal on the sideways phone), the title in `display2` by its steps, on two lines where it must, a rule with a
    diamond under it. among: the titles of the screen's other prompts, so all take one size. The body's lines are
    `body` in Bold (G2R-13a point 7). A pair side by side has one height, the taller kind's (point 16).
    over: what the prompt's dim layer lies over: 'menu' (black 60%), 'play' (75%), 'panel' (a run panel: 45%).
    within: a box the prompt is centred on (left out: the design box): the Banish confirm stands centred on the
    cards' block (G2R-13 correction 15 (7)). Where it does not hold inside that box it runs over it, and is moved
    as little as keeps it, with its seal, in the design box.
    width (SHARED S7): the prompt's family by name, never a typed number. 'plain' (a plain confirm or notice:
    Delete, Import, End the run, Restart): as wide as its longest line asks on one line, up to S.prompt_plain_w;
    the upright phone keeps the full column. 'buy', 'refund': S.prompt_buy_w, S.prompt_refund_w where the shape
    names one. Left out: the library's ladder of least widths (third list, 17 (d)). A named width is where the
    prompt starts: where its words do not hold the box's height at it, the prompt widens by the ladder.
    S8, which button is gold: kind='main' (nothing is lost: Buy, Refund): the action gold, Cancel iron.
    kind='warn' (a run is lost: End the run, Restart, Abandon): Cancel is the gold `main`, the action `warn`.
    kind='danger' (Delete save, step two): the action `danger`, Cancel iron. cancel_kind= says it otherwise
    (PROPOSAL: Delete's first step keeps an iron Cancel with the ring at rest, N3: cancel_kind='second').
    stack=True (`pause 6`): the two buttons at the panel's width, the action above, Cancel at the foot (End the
    run and Restart on the upright phone). icon=: an icon on the action (Restart's turning arrow); Cancel has
    none. It is kept where the action holds it with its word.
    note=: the note part under the body (w.note: a saved run a refund would end); note_icon=False: no triangle.
    step=1: the head one step down (SHARED N5).
    under= what chrome.parent() gave, opener= the button of that view that opened this prompt (its name there, or
    its Box): the prompt stands seal on seal over a panel whose seal it would lie on in part, and never cuts the
    button that opened it (over_parent(); the lead, Dec 1, 9:12 PM MT). A prompt with coins= takes it as under=.
    coins= (SHARED N2: a prompt that moves gold, Buy and Refund): what chrome.parent() gave. The parent's wallet
    is drawn again above the black 60%, at its own place; Back stays under it. .wallet is that element.
    The panel is as tall as its words need, and wider on a shape where they would not fit its height.
    The pair's words keep at 125% and 150% the step they stand at at 100% on the shape (P2C-109): equal widths are
    taken at a larger Text size only where they cost no step against 100% (w.buttons_widths does it)."""
    if kind not in ('main', 'warn', 'danger'): raise LayoutError(f'prompt kind must be main, warn or danger, not {kind!r}')
    if focus not in (None, 'confirm', 'cancel'): raise LayoutError(f'prompt focus must be confirm or cancel, not {focus!r}')
    if focus == 'confirm' and confirm is None: raise LayoutError('a prompt with one button has its focus on cancel')
    danger = kind != 'main'
    ck = cancel_kind or ('main' if (kind == 'warn' and confirm is not None) else 'second')          # SHARED S8
    if ck not in ('main', 'second'): raise LayoutError(f"cancel_kind: 'main' or 'second', not {ck!r}")
    title, cancel = words(title), words(cancel); confirm = None if confirm is None else words(confirm)
    bodies = [words(x) for x in (body if isinstance(body, (list, tuple)) else [body]) if x is not None]
    show = S.shows_focus if ring is None else bool(ring)
    if isinstance(width, str):
        if width not in _PROMPT_FAMILY: raise LayoutError(f'prompt width: one of {list(_PROMPT_FAMILY)} (SHARED S7), not {width!r}')
        most = getattr(S, _PROMPT_FAMILY[width])
        if width == 'plain':
            if S.name == 'upright_phone' or not most: width = S.box.w
            else:
                full = S.steps('display2', shapes.DISPLAY2_STEPS)[0]
                longest = [measure.width(x.text, w._ms('title'), full) for x in w._head_far(S, title, 'title')]
                for x in bodies: longest += [w.width_of(S, y, 'body', 'small_bold') for y in w.L(x, 'body', tone='bold')._far(S, 'small_bold')]
                if note is not None: longest.append(w.width_of(S, note, 'body', 'small_bold') + (w.icon_w('icon.warning', S.line_h('body', 2)) + 3 * S.pad_s + 1 if note_icon else 2 * S.pad_s))
                # a pair is drawn at one height, the taller kind's (point 16), and its words are set by that height: the
                # width is counted there, not at each kind's own (a fault the Pause writer MEASURED, 6:18 AM MT, Dec 1:
                # End the run's panel 550 pt on the iPad where the pair as drawn asks 594, so its words stepped down)
                pair_h = w.row_h(S, [(cancel, ck), (confirm, kind)]) if confirm is not None else None
                btn = (w.button_w(S, cancel, ck, i=0, h=pair_h) + S.gap + w.button_w(S, confirm, kind, icon=icon, i=0, h=pair_h)) if confirm is not None else w.button_w(S, cancel, ck, i=0)
                width = min(most, max(S.pt(_PROMPT_W[0]), math.ceil(max(longest + [btn])) + 2 + 2 * S.panel_in))
        else: width = most or None
    # a named width is where the prompt starts: where its words do not hold the design box's height there (a larger
    # Text size on the sideways phone), it widens by the ladder, then to the design box, as an unnamed one does
    widths = ([width] + [v for v in [S.pt(v) for v in _PROMPT_W] + [S.box.w] if v > width + TOL]) if width else [S.pt(v) for v in _PROMPT_W] + ([S.box.w] if S.name == 'sideways_phone' and S.box.w > S.pt(_PROMPT_W[-1]) + TOL else [])      # P2C-64 (c): the sideways phone's prompt widens to the design box (734 pt) before it stops
    if not width:
        # the panel is first as wide as lets the title stand at its full size on two lines or fewer (the iPad's and
        # the computer's `display2` asks a wider panel than the phone's 361 pt). PROPOSAL
        full = S.steps('display2', shapes.DISPLAY2_STEPS)[0]
        ok = [pw for pw in widths if w.head_h(S, min(S.box.w, pw) - 2 * S.panel_in, title, small=S.name == 'sideways_phone', word2=True, among=among, step=step).size >= full - TOL] if not step else []
        if ok: widths = [pw for pw in widths if pw >= ok[0]]
    for pw in widths:
        pw = min(S.box.w, pw); iw = pw - 2 * S.panel_in
        bl = [w.L(x, 'body', tone='bold', lines=4 if len(bodies) > 1 else 6, brk='sentence') for x in bodies]      # P2C-64 (d): two sentences on two lines break at the sentence end
        extra = [w._line(x, 'small', tone='dim') for x in more]
        for x in extra: x.lines = max(x.lines, 3)
        pl = None if price is None else w.L(K('menu.store.price', price=num(price)), 'number', tone='gold', icon='coin')
        # the title is laid for its key's widest fill, as the body's lines are (BUY BLACK AND WHITE DYE, QUARTERED?
        # takes two lines; the lint with --longest reads the same box). PROPOSAL: see dk/README.md 6a.
        small = S.name == 'sideways_phone'
        HP = w.head_h(S, iw, title, small=small, word2=True, among=among, step=step); t_need = HP.lines
        if measure.widest(max((x.text for x in w._head_far(S, title, 'title')), key=len), w._ms('title'), HP.size, iw) > iw + TOL: t_need = 3
        half = (iw - S.gap) / 2
        # RULINGS-G2 G2R-5 (4), (5): side by side where each word stands between its plate's rivets (equal halves, or
        # each button the width its word needs); else stacked at the panel's width, the confirm above Cancel (N5)
        pair = [(cancel, ck), (confirm, kind, {'icon': icon} if icon else {})]
        bstep = None if confirm is None else w.buttons_step(S, [(iw, pair)])
        side = confirm is None or (not stack and bstep != 'stack')
        ch = S.kind_h(kind); ckh = S.kind_h(ck); pair_h = max(ch, ckh)          # point 16: a pair side by side has one height, the taller kind's
        bh = (ckh if confirm is None else pair_h) if side else ch + S.gap + ckh
        act_icon = icon if (icon and confirm is not None and ((side and bstep == 'icons') or (not side and w.button_holds(S, iw, confirm, kind, icon=icon)))) else None
        fl = [(w.L(a, 'fine', tone='dim'), w.L(b_, 'number')) for a, b_ in facts]
        fw = [a.width(S) + S.pad_s / 2 + b_.width(S) for a, b_ in fl]
        f_side = sum(fw) + S.pad * (len(fw) - 1) <= iw + TOL
        fh = S.line_h('number') * (1 if f_side else len(fl))
        def lay_facts(rb, fl=fl, fw=fw, f_side=f_side):
            els = []; lh = S.line_h('number'); x = rb.cx - (sum(fw) + S.pad * (len(fw) - 1)) / 2; y = rb.y
            for i, ((a, b_), wd) in enumerate(zip(fl, fw)):
                if not f_side: x = rb.cx - wd / 2
                els.append(a.make(S, Box(x, y, a.width(S), lh), name=f'{name} fact {i + 1} label'))
                els.append(b_.make(S, Box(x + a.width(S) + S.pad_s / 2, y, b_.width(S), lh), name=f'{name} fact {i + 1} value'))
                if f_side: x += wd + S.pad
                else: y += lh
            return els
        body_rows = [(f'line {i + 1}', ln, ln.h(S, iw)) for i, ln in enumerate(bl + extra)]
        if art:
            aw = S.art_min; iw2 = iw - aw - S.pad
            if bl and iw2 > 0 and all(x.word_fits(S, iw2) and x.need(S, iw2) <= x.cap(S) for x in bl):
                hs = [x.h(S, iw2) for x in bl]; tall = sum(hs) + S.pad_s * (len(hs) - 1)
                def lay_art(rb, bl=bl, hs=hs, tall=tall, aw=aw, iw2=iw2):
                    els = [w.slot(S, rb.left(aw).centre(h=aw), art, name=f'{name} art')]; y = rb.cy - tall / 2
                    for i, (x, h) in enumerate(zip(bl, hs)):
                        els.append(x.make(S, Box(rb.x + aw + S.pad, y, iw2, h), align='left', name=f'{name} line {i + 1}')); y += h + S.pad_s
                    return els
                body_rows = [('body beside its picture', lay_art, max(aw, tall))] + body_rows[len(bl):]
            else:
                body_rows = [('art', lambda rb, aw=aw: [w.slot(S, rb.centre(w=aw, h=aw), art, name=f'{name} art')], aw)] + body_rows
        rows = ([('price', pl, pl.h(S, iw))] if pl else []) + ([('facts', lay_facts, fh)] if fl else []) + body_rows
        if note is not None:
            rows.append(('note', lambda rb: [w.note(S, rb, note, icon=note_icon, name=f'{name} note')], w.note_h(S, note, iw, icon=note_icon)))
        ph = max(HP.h + S.pad_s, S.panel_in) + S.panel_in + sum(h for _, _, h in rows) + S.pad_s * len(rows) + S.pad + bh
        # stamp 23: on the iPad and the computer the prompt takes the next step of its ladder while its body
        # would open with a lone word or run past four lines at the Text size drawn
        _bw = (iw - S.art_min - S.pad) if (art and body_rows and body_rows[0][0] == 'body beside its picture') else iw
        _bl = []
        for x in bl:
            _st = x.style or w.style_for(x.role, 'dark', x.tone)
            _ls = measure.broken(x.w.text, w._ms(_st or w._rs(x.role)), S.drawn(x.role), x.room(S, _bw), x.brk, pair_last=measure.pairs_last(w._pair_rule(), 'left' if _bw != iw else 'center'))[1]
            _bl.append((len(_ls), len(_ls) > 1 and ' ' not in _ls[0][0].strip()))
        _bad = S.name in ('ipad', 'computer') and any(n_ > 4 or lone_ for n_, lone_ in _bl)
        if (ph + HP.over <= S.box.h + TOL and t_need <= 2 and not _bad) or pw >= S.box.w - TOL or pw == widths[-1]: break
    if ph + HP.over > S.box.h + TOL:
        raise LayoutError(f'the prompt needs {ph + HP.over:g} pt of height at {pw:g} pt wide and the design box is {S.box.h:g} pt high: '
                          f'its words are too many for this shape at this Text size; report it to the lead')
    b = S.box.centre(pw, ph + HP.over); b = Box(b.x, b.y + HP.over, b.w, ph)        # the seal's rise stays in the design box
    if within is not None:
        x = min(max(r05(within.cx - pw / 2), S.box.x), S.box.x1 - pw)
        y = min(max(r05(within.cy - (ph + HP.over) / 2), S.box.y), S.box.y1 - ph - HP.over)
        b = Box(x, y + HP.over, pw, ph)
    WF = wallet_fit(S, b, coins) if coins is not None else None       # a prompt that moves gold: the lit wallet enters the fit
    if WF: b = WF.b
    if under is None and coins is not None and not isinstance(coins, (int, float)): under = coins
    OP = None
    if under is not None:        # over the view that opened it: seal on seal, and the opener never cut (over_parent())
        OP = over_parent(S, b, under, rise=HP.over, opener=opener, wallet=WF.wallet.b if (WF and WF.wallet is not None) else None); b = OP.b
    p = w.panel(S, b, head=title, small=small, word2=True, among=among, step=step, name=name); inner = Box(p.inner.x, p.inner.y, p.inner.w, b.y1 - S.panel_in - p.inner.y)
    over_note(p, OP)
    air = math.floor((OP.grew if OP else 0) / (len(rows) + 1) * 2) / 2      # the prompt's parts share the height it took with the parent's foot
    kids = []; y = inner.y + air
    for what, ln, h in rows:
        rb = Box(inner.x, y, inner.w, h); y += h + S.pad_s + air
        if callable(ln): kids += ln(rb)
        else: kids.append(ln.make(S, rb, align='center', name=f'{name} {what}'))
    strip = inner.bottom(bh)
    fc, fx = show and focus == 'confirm', show and focus == 'cancel'
    if confirm is None:
        btns = [w.button(S, strip.centre(w=max(S.main_min_w, half), h=ckh), cancel, ck, focus=fx)]
    elif side:
        bws = w.buttons_widths(S, strip.w, pair, icons=bool(act_icon))
        l = Box(strip.x, strip.y, bws[0], strip.h); r = Box(l.x1 + S.gap, strip.y, bws[1], strip.h)
        btns = [w.button(S, l.centre(h=pair_h), cancel, ck, focus=fx), w.button(S, r.centre(h=pair_h), confirm, kind, icon=act_icon, focus=fc)]
    else:
        btns = [w.button(S, strip.top(ch), confirm, kind, icon=act_icon, focus=fc), w.button(S, strip.bottom(ckh), cancel, ck, focus=fx)]
    for e in btns: e.keep100 = True                 # P2C-143 (m): a prompt's words never grow with the Text size (Screen._button_groups)
    d = w.dim(S, over); out = Els([d, p] + kids + btns); out.panel = p; out.inner = inner; out.b = b; out.buttons = btns; out.dim = d; out.head = p.head
    out.wallet = None; out.wallet_step = None; out.over_parent = OP
    if WF:
        out.wallet = WF.wallet; out.wallet_step = WF.step; wallet_note(p, WF)
        if WF.wallet is not None: out.append(WF.wallet)
    elif coins is not None: out.wallet = wallet_above(coins); out.append(out.wallet)
    return out


OVER_PARENT = 'OVER PARENT'      # the first words of the note over_parent() writes: what the prompt did over the panel under it
SEALS_MEET = 'SEALS MEET'        # Screen.layout(): a panel over a dim whose seal lies in part on the seal under the dim
PROMPT_CUTS = 'PROMPT CUTS'      # Screen.layout(): `PROMPT CUTS n`: the view's buttons the panel over the dim covers in part
SEAL_LAP = 0.40                  # the seal laps its panel's top edge by this share of its height (w.head: `.over`)


def _seen(e, ox=0, oy=0, clip=None, whole=False):
    """Every piece under e with the part of its box that is drawn (a scroll window cuts its children): (el, Box);
    whole=True: (el, its whole box, the part that is drawn)."""
    if 'box' not in e: return
    b = Box(e['box'][0] + ox, e['box'][1] + oy, e['box'][2], e['box'][3])
    if clip is not None:
        x0, y0, x1, y1 = max(b.x, clip.x), max(b.y, clip.y), min(b.x1, clip.x1), min(b.y1, clip.y1)
        if x1 <= x0 or y1 <= y0: return
        vis = Box.ltrb(x0, y0, x1, y1)
    else: vis = b
    yield (e, b, vis) if whole else (e, vis)
    for c in e.get('children', []):
        yield from _seen(c, b.x - (e.get('scroll_x', 0) if e.get('clip') else 0), b.y - (e.get('scroll', 0) if e.get('clip') else 0), vis if e.get('clip') else clip, whole)


def _seal_of(e):
    return next((b for x, b in _seen(e) if x.get('part') == 'seal'), None)


def _meet(a, b):
    return min(a.x1, b.x1) - max(a.x, b.x) > TOL and min(a.y1, b.y1) - max(a.y, b.y) > TOL


def parent_panel(under):
    """The panel a prompt stands over: the last panel with a seal among the top pieces of `under` (what
    chrome.parent() gave, or a list of elements), as (the panel's box, its seal's box); None where there is none."""
    got = None
    for e in under:
        if e.get('dim'): got = None; continue
        if str(e.get('part', '')).startswith('panel.') and 'box' in e:
            sb = _seal_of(e)
            if sb is not None: got = (Box(*e['box']), sb)
    return got


LINE_MORE_NOT_TAKEN = 'LINE MORE NOT TAKEN'


def _plain_where_it_stops(make):
    """A prompt's body counts its lines by the breaker that draws them, so it may take one line more at a
    sentence's end (w.L._count; the lead, Dec 1, 9:58 PM MT). A prompt that does not hold with that line is laid
    again with the plain count, its bodies' `lines` at that count so the tool takes no line more either, and
    its panel's note begins `LINE MORE NOT TAKEN`. A prompt that holds neither way stops with the first reason."""
    import functools
    @functools.wraps(make)
    def prompt(*a, **k):
        try: return make(*a, **k)
        except LayoutError as first:
            if w.PLAIN_BODY[0]: raise
            w.PLAIN_BODY[0] = True
            try: out = make(*a, **k)
            except LayoutError: raise first
            finally: w.PLAIN_BODY[0] = False
            pn = next((e for e in out if str(e.get('part', '')).startswith('panel.')), None)
            if pn is not None:
                pn['note'] = (pn['note'] + ' | ' if pn.get('note') else '') + f'{LINE_MORE_NOT_TAKEN}: with one line more at a sentence\'s end this prompt does not hold ({str(first)[:160]}); its body keeps the plain count of lines'
            return out
    return prompt


prompt = _plain_where_it_stops(prompt)


def _find(under, name):
    """(the element, its whole box, the part of it that is drawn) of the first piece called `name`; the last is None
    where a window shows nothing of it; stops where the view has no piece of that name."""
    def walk(e, ox, oy, clip):
        if 'box' not in e: return None
        b = Box(e['box'][0] + ox, e['box'][1] + oy, e['box'][2], e['box'][3]); vis = b
        if clip is not None:
            x0, y0, x1, y1 = max(b.x, clip.x), max(b.y, clip.y), min(b.x1, clip.x1), min(b.y1, clip.y1)
            vis = Box.ltrb(x0, y0, x1, y1) if (x1 > x0 and y1 > y0) else None
        if e.get('name') == name: return e, b, vis
        for c in e.get('children', []):
            r = walk(c, b.x - (e.get('scroll_x', 0) if e.get('clip') else 0), b.y - (e.get('scroll', 0) if e.get('clip') else 0), (vis or Box(0, 0, 0, 0)) if e.get('clip') else clip)
            if r is not None: return r
        return None
    for e in under:
        r = walk(e, 0, 0, None)
        if r is not None: return r
    raise LayoutError(f'chrome.find: the view under the prompt has no piece named {name!r}')


def find(under, name):
    """The box, as drawn, of the piece called `name` in the view under a prompt (the button that opens it:
    chrome.find(par, 'DELETE SAVE')). None where the view holds the piece and its window shows nothing of it (a
    list scrolled past it); stops where the view has no piece of that name at all."""
    return _find(under, name)[2]


def _ink(S, e, b, vis):
    """The box of a piece's words and mark, as the tool draws them: the lines from the top of the tallest letter
    to the foot of the lowest, as wide as the widest line, with the icon beside them; cut to `vis`, what the
    piece's window shows of it. e: the piece, b: its whole box on the screen. None where it holds no words or
    none of them is drawn."""
    got = []
    def walk(k, ox, oy):
        if 'box' not in k: return
        x, y, bw, bh = k['box']; ax, ay = ox + x, oy + y
        if 'style' in k and 'size' in k and any(q in k for q in ('text_key', 'name_id', 'text')):
            ink = w._text_ink(S, k)
            if ink:
                role = k.get('role'); pad = k.get('pad', 8 if (role in w._PAD_ROLES and 'part' in k) else (bh if role == 'stepper' else 0))
                pl, pr = (pad, pad) if isinstance(pad, (int, float)) else pad
                wd = strings.fill(k['text_key'], **(k.get('vars') or {})) if 'text_key' in k else strings.names.name(k['name_id']) if 'name_id' in k else str(k['text'])
                st = k['style']; size = measure.size_at(st, k['size'], S.text_scale, element_scales=measure.scales(st, k.get('scales'), k.get('fixed_size')), shape=S.name)
                iw = 0; y0, y1 = ay + ink[0][0], ay + ink[-1][2]
                if k.get('icon') and k.get('icon_side', 'left') != 'top':
                    ih = k.get('icon_h', round(bh * 0.5, 2)); iw = w.icon_w(k['icon'], ih) + k.get('gap', 8); y0, y1 = min(y0, ay + bh / 2 - ih / 2), max(y1, ay + bh / 2 + ih / 2)
                rw = bw - pl - pr - iw; kw = dict(weight=k.get('weight'), tracking_em=k.get('tracking_em'))
                tw = min(rw, (max(measure.line_widths(wd, st, size, rw, **kw) or [0]) if len(ink) > 1 else measure.width(wd, st, size, **kw))) + iw
                al = k.get('align', 'center'); x0 = ax + pl if al == 'left' else ax + bw - pr - tw if al == 'right' else ax + pl + (bw - pl - pr - tw) / 2
                got.append(Box.ltrb(x0, y0, x0 + tw, y1))
        if k.get('clip'): return
        for c in k.get('children', []): walk(c, ax, ay)
    walk(e, b.x - e['box'][0], b.y - e['box'][1])
    if not got or vis is None: return None
    x0, y0, x1, y1 = max(min(g.x for g in got), vis.x), max(min(g.y for g in got), vis.y), min(max(g.x1 for g in got), vis.x1), min(max(g.y1 for g in got), vis.y1)
    return Box.ltrb(x0, y0, x1, y1) if (x1 > x0 and y1 > y0) else None


def _part_cut(ob, p):
    """True where the box p covers the box ob in part: more than half a point of it each way, and not all of it."""
    return (min(ob.x1, p.x1) - max(ob.x, p.x) > 0.5 and min(ob.y1, p.y1) - max(ob.y, p.y) > 0.5
            and not (ob.x >= p.x - TOL and ob.x1 <= p.x1 + TOL and ob.y >= p.y - TOL and ob.y1 <= p.y1 + TOL))


def words_box(S, under, name):
    """The box of a piece's words and mark, not of its plate (the lead, Dec 1, 9:58 PM MT; see _ink()). None where
    its window shows nothing of the piece; the piece's own box, as drawn, where it holds no words. What
    over_parent() tests of the button that opened a prompt."""
    e, b, vis = _find(under, name)
    if vis is None: return None
    return _ink(S, e, b, vis) or vis


def over_parent(S, b, under, *, rise=0, opener=None, wallet=None):
    """Where a prompt's panel stands over the view that opened it (the lead, Dec 1, 9:12 PM and 9:58 PM MT). Two rules:
    Seal on seal: a prompt's seal never lies in part on the seal of the panel under it. Where the two seals' boxes
      meet, the prompt takes that panel's top; where its foot then stands within the frame's corner height
      (w.corner_pt('panel.frame')) above that panel's foot, it takes the foot too and is that much higher: .grew,
      and the prompt's parts share that air.
    The opener: a prompt never cuts the words or the mark of the button that opened it; the plate's ends may stand
      out at the prompt's sides under the dim. The words are covered whole or left whole, in width and in height:
      where the panel's box would cover them in part, it stands the least lower or higher that covers them whole
      or leaves them whole, inside the design box and clear of a lit wallet. Where the seals rule holds the top
      or the box gives no room, it stands as counted and the note says `OPENER CUT`.
    b: the panel's box as it would stand (after wallet_fit(), for a prompt that moves gold). under: what
    chrome.parent() gave. rise: what the seal takes above the panel's top (w.head_h(...).over; 0: no seal).
    opener: the button that opened the prompt: its name in the view (its words and mark are read: words_box()), or
      a Box of your own (taken as the words' box). A button its window shows nothing of cuts nothing.
    wallet: the lit wallet's box (wallet_fit().wallet.b): the panel takes no place nearer to it than S.pad_s.
    Returns .b, .moved (pt down; up is less than 0), .grew (pt of height added), .seals (True: seal on seal),
    .note (a sentence for the measures, or None: give the panel's element to over_note()).
    chrome.prompt(under=, opener=) and chrome.modal(under=, opener=) do all of it."""
    out = type('OverParent', (), {})(); out.b, out.moved, out.grew, out.seals, out.note = b, 0, 0, False, None
    said = []; a = S.pad_s
    def free(x):
        if x.y - rise < S.box.y - TOL or x.y1 > S.box.y1 + TOL: return False
        return wallet is None or not (x.x < wallet.x1 + a - TOL and x.x1 > wallet.x - a + TOL and x.y - rise < wallet.y1 + a - TOL and x.y1 > wallet.y - a + TOL)
    par = parent_panel(under) if rise > 0 else None
    if par is not None:
        qb, qs = par; sd = r05(rise / SEAL_LAP); ps = Box(b.cx - sd / 2, b.y - rise, sd, sd)
        if _meet(ps, qs):
            nb = Box(b.x, qb.y, b.w, b.h)
            if abs(nb.y - b.y) <= TOL: out.seals = True
            elif free(nb):
                out.seals = True; out.moved = nb.y - b.y; out.b = nb
            else:
                said.append(f'the seals meet and the panel has no room to take the top of the panel under it ({qb.y:g}): it stands as counted')
            if out.seals:
                gap = qb.y1 - out.b.y1
                if TOL < gap <= w.corner_pt('panel.frame') + TOL:
                    out.grew = gap; out.b = Box(out.b.x, out.b.y, out.b.w, out.b.h + gap)
                said.insert(0, 'seal on seal: the panel takes the top of the panel under it' + (f', moved by {out.moved:g} pt' if out.moved else '')
                            + (f', and its foot too, {out.grew:g} pt higher' if out.grew else ''))
    if opener is not None:
        ob = words_box(S, under, opener) if isinstance(opener, str) else opener; x = out.b
        cuts = lambda p: _part_cut(ob, p)
        if ob is not None and cuts(x):
            up = lambda d: math.floor(d * 2 + 1e-6) / 2
            dn = lambda d: math.ceil(d * 2 - 1e-6) / 2
            tries = [dn(ob.y1 - x.y1), up(ob.y - x.y),                  # covered whole: the foot under the words, or the top over them
                     up(ob.y - x.y1), dn(ob.y1 - (x.y - rise))]         # left whole: the panel over the words, or under them with its seal
            best = None
            if not out.seals:
                for d in sorted(set(tries), key=abs):
                    nb = Box(x.x, x.y + d, x.w, x.h)
                    if d and free(nb) and not cuts(nb) and not (min(ob.x1, nb.x1) - max(ob.x, nb.x) > 0.5 and nb.y - rise < ob.y1 - TOL and nb.y > ob.y + TOL):
                        best = (d, nb); break
            if best:
                out.b = best[1]; out.moved += best[0]
                whole = best[1].y <= ob.y + TOL and best[1].y1 >= ob.y1 - TOL
                said.append(f'the panel moved by {best[0]:g} pt and ' + ('covers the words of the button that opened it whole' if whole else 'leaves the words of the button that opened it whole'))
            else:
                said.append(f'OPENER CUT: the panel cuts the words of the button that opened it at {ob.list()}'
                            + (' and the seals rule holds its top' if out.seals else ' and the box gives no room to cover them whole or leave them whole') + ': it stands as counted')
    if said: out.note = f'{OVER_PARENT}: ' + '; '.join(said)
    return out


def over_note(panel, fit):
    """Write over_parent()'s sentence on the panel's element, so the measures carry it."""
    if fit is not None and fit.note: panel['note'] = (panel['note'] + ' | ' if panel.get('note') else '') + fit.note
    return panel


WALLET_STEP = 'WALLET STEP'      # the first words of the note a gold prompt's panel carries: `WALLET STEP 1`, `2` or `3` (wallet_fit())


def wallet_fit(S, b, under, *, second=None):
    """The ladder of a prompt that moves gold, Buy and Refund (the lead, Dec 1, 8:42 PM and 8:55 PM MT): the view's
    wallet stays lit above the dim, and the panel never lies under it, never stands nearer to it than S.pad_s, and
    never leaves the middle sideways.
    b: the panel's box as it would stand (centred). under: what chrome.parent() gave, or a list of elements.
      step 1: the panel stands where it is if it clears the wallet by S.pad_s; else it moves down by what clears,
              where its foot stays in the design box (the room under a panel is counted to the design box's foot);
      step 2: second= (the Buy prompt alone: a function that gives the panel's box in its second form, the two
              columns over the buttons): that box, tried as in step 1;
      step 3: neither clears: the wallet stays under the dim on this layout and nothing lit lies over the panel.
    Returns .b (the panel's box to draw), .step (1, 2 or 3), .moved (pt down), .wallet (the element to add after
    the dim and the panel, or None at step 3), .second (True where the second form is the one to draw), .note
    (the sentence for the measures: give the panel's element to wallet_note()). chrome.prompt(coins=) does all of
    it; a module that lays its own panel calls this and wallet_note()."""
    wl = wallet_above(under); a = S.pad_s; wb = wl.b
    def near(x): return x.x < wb.x1 + a - TOL and x.x1 > wb.x - a + TOL and x.y < wb.y1 + a - TOL and x.y1 > wb.y - a + TOL
    def tried(x):
        if not near(x): return x, 0
        d = math.ceil((wb.y1 + a - x.y) * 2 - 1e-6) / 2
        return (Box(x.x, x.y + d, x.w, x.h), d) if x.y1 + d <= S.box.y1 + TOL else (None, d)
    out = type('WalletFit', (), {})(); out.wallet = wl; out.second = False
    nb, d = tried(b)
    if nb is not None:
        out.b, out.step, out.moved = nb, 1, d
        out.note = f'{WALLET_STEP} 1: the lit wallet is clear of the panel by S.pad_s or more' + (f', the panel moved down by {d:g} pt' if d else ', the panel centred')
        return out
    if second is not None:
        b2 = second(); nb2, d2 = tried(b2)
        if nb2 is not None:
            out.b, out.step, out.moved, out.second = nb2, 2, d2, True
            out.note = f'{WALLET_STEP} 2: the panel in its second form (two columns over the buttons) clears the lit wallet' + (f', moved down by {d2:g} pt' if d2 else '')
            return out
    out.b, out.step, out.moved, out.wallet = b, 3, 0, None
    out.note = (f'{WALLET_STEP} 3: the wallet stays under the dim: the panel would have to move down by {d:g} pt to clear it by S.pad_s '
                f'and has {max(0, S.box.y1 - b.y1):g} pt under its foot')
    return out


def wallet_note(panel, fit):
    """Write wallet_fit()'s step on the panel's element, so the measures carry one line that says which step the
    layout took (`WALLET STEP 3` is counted from the measures, not by eye)."""
    panel['note'] = (panel['note'] + ' | ' if panel.get('note') else '') + fit.note
    return panel


def wallet_above(under):
    """The wallet of the view under a dim layer, to be drawn again above it (SHARED N2). under: what
    chrome.parent() gave, or a list of elements. Add it after the dim layer and the prompt."""
    import copy
    def walk(e, ox, oy):
        b = e.get('box')
        if b is None: return None
        ax, ay = b[0] + ox, b[1] + oy
        if e.get('name') == 'wallet':
            c = El(copy.deepcopy(dict(e))); c['box'] = [ax, ay, b[2], b[3]]; c['name'] = 'wallet above the dim'; c.b = Box(ax, ay, b[2], b[3])
            return c
        for k in e.get('children', []):
            r = walk(k, ax, ay)
            if r is not None: return r
        return None
    for e in under:
        r = walk(e, 0, 0)
        if r is not None: return r
    raise LayoutError('wallet_above: the view under the prompt has no wallet (an element named `wallet`, as w.wallet and chrome.header lay it)')


# ------------------------------------------------------------------ HUD
def hud(S, state=None, dim=None):
    """The run's HUD under a panel or a card: dk.hud.hud(S, state). It lays its own field with no HUD painted in
    it, so no backdrop goes under it; the keys of `state` are in dk/HUD-STATE.md, and one that is not there stops
    the build by name.
    dim='play' (a run panel: Level up, Chest, Evolve, Pause) or 'menu': the dim layer is laid inside the HUD, over
    the field, the stick and the Pause box and under the HUD's readouts, which stay at full strength (RULINGS-G2
    G2R-13 point 35). Add the panel after it; lay no dim layer of your own then. .dim is the layer."""
    try:
        from . import hud as H
    except ImportError:
        H = None
    if H is not None and hasattr(H, 'hud'):
        out = H.hud(S, state)
        if dim is None: return out
        if not hasattr(out, 'under'): raise LayoutError('dk/hud.py gives no .under and .over: ask the HUD writer')
        d = w.dim(S, dim); res = Els(list(out.under) + [d] + list(out.over))
        for k, v in vars(out).items(): setattr(res, k, v)
        res.dim = d
        return res
    out = Els([w.placeholder(S, S.box.top(S.pt(48)).left(S.box.w - S.pause_box.w - S.gap) if S.is_touch else Box(S.pt(14), S.pt(14), S.pt(400), S.pt(48)),
                             'HUD: dk/hud.py not built yet'), w.pause_box(S, dimmed=bool(state and state.get('paused')))])
    return out


# ------------------------------------------------------------------ parts that more than one screen shares (LIBRARY-2)
SKIP_ASPECT = 2.4       # STATED by the Evolve's writer (button.iron for Skip, 2.4 times as wide as it is high)
_ONE_LINE = Words('free', 'X', what='a head of one line, for its height')


def _banner_kw(crest, counter, short, small):
    if short: return dict(form='bare', small=True, seal=False, counter=counter)
    return dict(form='plate', small=small, seal=crest, counter=counter)


def title_banner_h(S, *, crest=True, counter=None, short=False, title=None, width=None, small=False, among=()):
    """The height chrome.title_banner() takes: the seal's rise over the plate and the plate. Give it what the
    banner is given. title, width: the head's words and its room; with them a head that takes two lines is
    counted (its plate is taller by the second line's pitch); left out, one line is counted."""
    H = w.head_h(S, width or S.box.w, title or _ONE_LINE, among=among, **_banner_kw(crest, counter, short, small))
    return r05(H.over + H.h + 0.249)


def title_banner(S, title, within=None, *, crest=True, counter=None, short=False, tone=None, small=False, among=(), name='title banner'):
    """The head of a reveal or of a hand that stands free of any panel (FUSION, EVOLUTION READY, the chest's head,
    the Level up on the iPad and the computer): the one head part on a plate of its own (w.head, form 'plate';
    RULINGS-G2 G2R-13 points 20, 21): an iron plate with four rivets, as wide as its word and its air ask, the
    seal lapping its top edge, the word in `display` by fit. It stands at the top of `within` (left out: the
    design box), centred; the seal's rise is inside `within`.
    crest=False: the plate alone. counter: words on a pill at the plate's right end (`1 of 3`).
    small=True: the small plate: the small seal, the word in `display2` (the Level up on the iPad and computer).
    among: the heads of the screen's other moments, so all take one size.
    short=True: where the view has no height for the plate: the word alone in `display2`, the counter at its right.
    tone='danger': the word in red (DEFEAT). .b is its box, .plate the plate's (None when short), .rest the room
    under it, .head what w.head() gave. Ask title_banner_h() for the height."""
    within = within or S.box; title = words(title)
    kw = _banner_kw(crest, counter, short, small)
    P = w.head_h(S, within.w, title, among=among, **kw); h = r05(P.over + P.h + 0.249)
    if h > within.h + TOL: raise LayoutError(f'{name} needs {h:g} pt and its room is {within.h:g} pt high: ask chrome.title_banner_h() with title= and width=, or short=True')
    H = w.head(S, Box(within.x, within.y + P.over, within.w, P.h), title, among=among, tone=tone, name=name, **kw)
    out = Els(list(H)); out.plate = H.plate; out.head = H
    out.b = Box(within.x, within.y, within.w, h); out.rest = Box(within.x, out.b.y1 + S.gap, within.w, max(0, within.y1 - out.b.y1 - S.gap))
    return out


def skip_w(S):
    """The width of the Skip button: 2.4 times its height, or what its icon and word need between the plate's
    rivets where that is more (RULINGS-G2 G2R-5 (4a): 132 pt on the phones and the iPad, 185 on the computer).
    Cut Skip's room with this, never with SKIP_ASPECT alone."""
    return max(r05(S.tool_h * SKIP_ASPECT), w.button_w(S, K('run.chest.skip'), 'tool', icon='skip'))


def skip(S, within=None, *, focus=None, name='Skip'):
    """The Skip button of a reveal (RULINGS-6 R25: drawn on every reveal, and it holds the focus): the `tool` kind,
    iron (SHARED S6, P2-37), with the skip icon and `Skip`, S.tool_h high and skip_w(S) wide, at the bottom left of the design box (or of
    `within`; a room narrower than skip_w(S) gets a button that wide, and the lint says MISS where the word does
    not stand between the rivets). The focus ring is drawn when the device last used is not touch; focus=True or
    False forces it. .b is its box, .rest the room above it."""
    within = within or S.box
    # SHARED S6, P2-37: Skip is `tool`, iron, on the evolution, the fusion and the chest (52 / 22, 52 / 22, 64 / 28, 76 / 31)
    b = Box(within.x, within.y1 - S.tool_h, max(r05(S.tool_h * SKIP_ASPECT), min(skip_w(S), within.w)), S.tool_h)
    if not within.contains(b): raise LayoutError(f'Skip is {b.w:g} by {b.h:g} pt and its room is {within.w:g} by {within.h:g}')
    out = Els([w.button(S, b, K('run.chest.skip'), 'tool', icon='skip', focus=S.shows_focus if focus is None else bool(focus), name=name)])
    out.b = b; out.rest = Box(within.x, within.y, within.w, max(0, b.y - S.gap - within.y))
    return out


LEGEND_GROUND = 'rgba(12,9,6,.75)'      # PROPOSAL of the library builder: the dark ground of a legend that lies over a painting (P2C-183 (d)): the sheet caption's dark, at 75%. Why: by sum, over a white painting it is (73, 70, 68) and the cream of `small` (244, 236, 216) stands 7.9 to 1 on it, so 4.5 to 1 holds over any painting; the tool's measure on the picture is the proof


def legend(S, items, within=None, *, align='left', ground=False, name='key legend'):
    """The key legend at the foot of a view: caps and what they do. It is drawn only when keys or a controller
    were used last (S.shows_focus); on touch it draws nothing and takes no room.
    items: (glyph, words) or (glyph, words, cap kind), as w.legend; a glyph may be a dict by device,
    {'keys': 'Esc', 'pad': ('B', 'cap.round')}, and an item with no glyph for the device in use is left out.
    It stands at the foot of `within` (left out: the page), on as many rows as its width needs. Before a row is
    added the gap between its items gives, from S.pad down to S.gap (P2C-90 (a): three items of 446 pt hold the
    iPad's left column of 466 at gaps of 10, not at 14); the gap is one for the whole legend. .gap says it.
    ground=True (P2C-183 (d)): the legend lies over a painting, not over a panel or the page's dark ground: each
    row stands on a dark ground of its own, as wide as the row asks and S.pad_s more at each side, half of S.pad_s
    over and under; the ground stays inside `within`, so the rows stand that much in from its edges.
    .rest is the room above it (all of `within` when nothing is drawn); .b its box (with its ground)."""
    within = within or S.page
    out = Els(); out.rest = within; out.b = None
    gp, gv = (S.pad_s, S.pad_s / 2) if ground else (0, 0); outer = within; within = within.inset(gp, 0) if ground else within
    if not S.shows_focus: return out
    its = []
    for it in items:
        g = it[0]; kind = it[2] if len(it) > 2 else None
        if isinstance(g, dict):
            g = g.get(S.device)
            if g is None: continue
            if isinstance(g, tuple): g, kind = g
        its.append((g, it[1], kind) if kind else (g, it[1]))
    if not its: return out
    h = S.grown(S.cap_h, 'fine'); iws = [w.legend(S, Box(0, 0, 100000, h), [it]).b.w for it in its]
    def pack(gap):
        rows = [[]]; x = 0
        for j, iw in enumerate(iws):
            if rows[-1] and x + gap + iw > within.w + TOL: rows.append([]); x = 0
            x += (gap if rows[-1] else 0) + iw; rows[-1].append(j)
        return rows
    rows = pack(S.pad); gap = S.pad
    if len(pack(S.gap)) < len(rows):
        # the rows at the least gap, and the largest gap (to the half point) at which every one of them still holds
        rows = pack(S.gap)
        gap = min([S.pad] + [math.floor((within.w - sum(iws[j] for j in r)) / (len(r) - 1) * 2 + TOL) / 2 for r in rows if len(r) > 1])
    rows = [[its[j] for j in r] for r in rows]; out.gap = gap
    total = len(rows) * h + (len(rows) - 1) * S.pad_s / 2 + 2 * gv
    b = within.bottom(total)
    if b.y < within.y - TOL: raise LayoutError(f'the key legend needs {total:g} pt and its room is {within.h:g} pt high')
    for i, row in enumerate(rows):
        nm = name if len(rows) == 1 else f'{name} {i + 1}'
        lg = w.legend(S, Box(b.x, b.y + gv + i * (h + S.pad_s / 2), b.w, h), row, align=align, gap=None if gap == S.pad else gap, name=nm)
        if ground:      # the rows' grounds meet between two rows and never lie twice over one place
            y0 = lg.b.y - (gv if i == 0 else S.pad_s / 4); y1 = lg.b.y1 + (gv if i == len(rows) - 1 else S.pad_s / 4)
            out.append(w.el(Box.ltrb(lg.b.x - gp, y0, lg.b.x1 + gp, y1), f'{nm} ground', fill=LEGEND_GROUND))
        out.append(lg)
    if ground: b = Box(outer.x, b.y, outer.w, b.h); within = outer
    out.b = b; out.rest = Box(within.x, within.y, within.w, max(0, b.y - S.gap - within.y))
    return out


_SIDE_W = {'lost': 'side_lost_w', 'fallen': 'side_fallen_w'}


def side_panel(S, width, height, *, rider=None, title=None, dim='local', title_role='head', close_x=False, crest=False, within=None, side=None,
               head=None, small=None, rule=True, among=(), word2=False, name='panel'):
    """A panel that lies over the run beside the rider, so the rider stays in view (the Pause panel where the plan
    keeps the field; FALLEN, RULINGS-6 R36; CONTROLLER LOST). rider: the rider's box (dk.hud.rooms(S, state)
    ['rider']); the panel takes the side of the page that is farther from it: left or right on the wide shapes, top
    or bottom on the upright phone (under the Pause box at the top). No rider: the right side, or the bottom.
    It stands inside S.page, so on the iPad and the computer it keeps the page's margin from the screen's edge and
    never reads as a panel the screen cuts (on the phones the page is the design box).
    dim: 'local' (w.local_dim behind the panel only; the field stays in play to the eye), 'full' (the dim layer
    over live play, black 75%) or None (no shade: the HUD laid the dim, chrome.hud(S, state, dim='play')).
    head: the panel's head by the one head part (w.panel(head=)); small (left out: the small form on the sideways
    phone), rule, among, word2 as w.head() takes them. Its seal's rise is kept inside the page, as the crest's is.
    crest=True: the panel wears the crest on its top edge (w.panel); the crest's rise is kept inside the page and
    under the Pause box, and with no title .inner starts under the crest's foot.
    within: a box the panel and its crest's rise stay inside (the open field under the HUD: dk.hud.rooms(S, state)
    ['field']); the part of it inside S.page is used; default S.page. The panel takes a side of it and stands
    centred in it the other way.
    side: 'left' or 'right' on the wide shapes, 'top' or 'bottom' on the upright phone: the side to take, said
    plainly (FALLEN: away from the foe that felled the knight). It goes before rider; a side the shape does not
    have is not read, and rider chooses.
    width: 'lost' (Controller lost: S.side_lost_w) or 'fallen' (FALLEN: S.side_fallen_w), SHARED S7; or pt.
    width, height: in pt, cut to the page or to within. .b is the panel's box, .inner the room for content, .panel its element."""
    if dim not in ('local', 'full', None): raise LayoutError(f"side_panel dim is 'local', 'full' or None, not {dim!r}")
    if isinstance(width, str):          # SHARED S7, P2-16: the side panel's width by name, never a typed number
        if width not in _SIDE_W: raise LayoutError(f'side_panel width by name: one of {list(_SIDE_W)}, not {width!r}')
        width = getattr(S, _SIDE_W[width]) or (within or S.page).w        # 0: none is named (the upright phone: as wide as its room gives)
    if side not in (None, 'left', 'right', 'top', 'bottom'): raise LayoutError(f"side_panel side is 'left', 'right', 'top' or 'bottom', not {side!r}")
    box = S.page; over = S.crest_h * w.CREST_RISE if crest else 0
    if small is None: small = S.name == 'sideways_phone'
    if head is not None:
        if crest or title is not None: raise LayoutError('side_panel: head= is the whole head (seal, word, rule): leave crest and title out')
        HP = w.head_h(S, min(width, box.w) - 2 * S.panel_in, head, small=small, rule=rule, among=among, word2=word2); over = HP.over
        crest_w = HP.over and (S.crest_s_w if small else S.crest_w)
    else: crest_w = S.crest_w if crest else 0
    if within is not None:
        x0, y0, x1, y1 = max(box.x, within.x), max(box.y, within.y), min(box.x1, within.x1), min(box.y1, within.y1)
        if x1 - x0 <= 0 or y1 - y0 <= over: raise LayoutError(f'side_panel within={within.list()} leaves no room inside the page {box.list()}')
        box = Box(x0, y0, x1 - x0, y1 - y0)
    pw, ph = min(width, box.w), min(height, box.h - over)
    if crest and pw < S.crest_w: raise LayoutError(f'side_panel crest=True: the crest is {S.crest_w:g} pt wide, the panel {pw:g}')
    if S.is_upright:
        y0 = max(box.y, S.pause_box.y1 + S.gap) + over
        ph = min(ph, box.y1 - y0)
        at_top = side == 'top' if side in ('top', 'bottom') else (rider is not None and rider.cy > box.cy)
        b = Box(box.cx - pw / 2, y0 if at_top else box.y1 - ph, pw, ph)
    else:
        at_left = side == 'left' if side in ('left', 'right') else (rider is not None and rider.cx > box.cx)
        b = Box(box.x if at_left else box.x1 - pw, box.cy - ph / 2 + over / 2, pw, ph)
        pb = S.pause_box; cx0, cx1 = (min(b.x, b.cx - crest_w / 2), max(b.x1, b.cx + crest_w / 2)) if crest_w else (b.x, b.x1)
        if min(cx1, pb.x1) - max(cx0, pb.x) > 0 and b.y - over < pb.y1 + S.gap:       # the Pause box stays free: the panel starts under it
            y = pb.y1 + S.gap + over; b = Box(b.x, y, pw, min(ph, box.y1 - y))
    p = w.panel(S, b, title, close_x=close_x, title_role=title_role, crest=crest, head=head, small=small, rule=rule, among=among, word2=word2, name=name)
    shade = [w.dim(S, 'play')] if dim == 'full' else ([w.local_dim(S, b)] if dim == 'local' else [])
    out = Els(shade + [p]); out.panel = p; out.b = b; out.head = p.head
    out.inner = p.inner if (title is not None or head is not None or not crest) else Box(p.inner.x, p.crest_foot, p.inner.w, p.inner.y1 - p.crest_foot)
    return out
