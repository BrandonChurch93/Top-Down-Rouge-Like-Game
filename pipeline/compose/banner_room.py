"""banner_room.py: a dialog of a ride composed in the room under the save's banner.

The keeper's rows O3019, O3033, O3042 and O2870 (b) (the lead's sb43: the banner's law, src/ui/save-banner.ts, "ruled
to stay as built for the round, the room under it owed by the composer of those panels").

THE FAULT, a layout's: the Pause and the results of a ride are composed for a page with no trouble of the save.
When one stands, the game lays the banner of rule BN over the file as it is (src/ui/save-banner.ts, the way OVER:
"the prompt not moved"), and the banner lies on the seal of the panel's head in every window, on the panel's frame,
and on the head's word on the phones.

THE PLAN: game-plan/SCREENS-menus.md l.511, rule BN: "Over a prompt it stands outside the prompt (LR365)"; LR365:
"stands at the top of the design box, outside the prompt". The planning's own Leave prompt is the form
(research/round7/compose/screens/leave_prompt.py: "The prompt is sized and placed for the room under the ... banner").

WHAT IS HELD HERE, by the files' own names and nothing typed of a screen:
  moments(mod, why)  the build's moments: each moment of the planning that the game carries of this screen
                     (src/ui/layouts/CARRY.json `screens`), once under each banner the library draws, named
                     `<the banner>_<the planning's id>_not_approved`.
  build(mod, S, m)   the module's own build(), handed the shape with its design box and its page begun under the
                     banner: its own give-way order then runs for that room. The banner is the library's own
                     (chrome.banner), added last, so the file holds it and the game's law leaves the file as
                     composed (the way OWN). The HUD under the dialog and the proof of the design box keep the
                     whole shape. Where the module's order holds nothing in that room, the head gives up its rule
                     and then its seal: the library's own order for a head short of height (w.head_h: "Give up the
                     rule, then the seal, where the height is short"). No gap goes under the library's own and no
                     word under its Text size: nothing here lays a box of the dialog.
  under(forms, why)  the build's own moments of a screen (a strip's forms, row O3331), each once under each banner.
  held(lay, S, box)  the proof: nothing of the file but a ground stands where the banner does. A file that fails
                     it stops the run.
A screen's moments/<screen>.py says where the banner stands (its `room`) and what else it asks.
"""
import copy, json, os
import lower

HERE = os.path.dirname(os.path.abspath(__file__))
CARRY = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'src', 'ui', 'layouts', 'CARRY.json')
MARK = '_not_approved'
BANNER = 'banner.save'                         # the kit's part of rule BN's banner
HAIR = 1e-6

RULE_GONE = ('CURE, in the room under the save\'s banner (row O3019): that room does not hold the panel by the module\'s own give-way '
             'order, so the head of the panel gives up its rule, the library\'s own next step for a head short of height (w.head_h).')
SEAL_GONE = ('CURE, in the room under the save\'s banner (row O3019): that room does not hold the panel by the module\'s own give-way '
             'order, nor with the head\'s rule given up, so the head gives up its seal too: the library\'s own order for a head short of '
             'height (w.head_h: "Give up the rule, then the seal").')


class NoSeal:
    """A module's view of the library's widgets with the head's rule and its seal given up: the library's own order
    for a head short of height, one step past lower.Bare. Every other part is the library's, as it stands."""
    def __init__(self, w): self._w = w
    def __getattr__(self, name): return getattr(self._w, name)
    def head_h(self, *a, **k): k['rule'] = False; k['seal'] = False; return self._w.head_h(*a, **k)
    def panel(self, *a, **k):
        if k.get('head') is not None: k['rule'] = False; k['seal'] = False
        return self._w.panel(*a, **k)


def moments(mod, why):
    """The build's moments: the planning's carried moments of this screen, each once under each banner."""
    from dk import chrome
    carried = json.load(open(CARRY, encoding='utf-8'))['screens'][mod.__name__.rsplit('.', 1)[-1]]
    return [dict(m, id=f'{kind}_{m["id"]}{MARK}', of=m['id'], banner=kind,
                 note=f'NOT APPROVED. The planning\'s moment `{m["id"]}` with the save\'s banner `{kind}` standing (rows O3019, O3033, O3042, '
                      f'O2870 (b)), the panel laid in the room under the banner: {why}')
            for m in mod.moments() if m['id'] in carried for kind in chrome._BANNERS]


def under(forms, why):
    """The build's own moments (a strip's forms; the keeper's row O3331), each once under each banner: named as the
    game names a moment in that room (src/ui/binders/g2/banner-room.ts `roomedMoment`: the banner, the calm
    moment's name, and `not_approved` once at the end)."""
    from dk import chrome
    bare = lambda mid: mid[:-len(MARK)] if mid.endswith(MARK) else mid
    return [dict(m, id=f'{kind}_{bare(m["id"])}{MARK}', banner=kind,
                 note=f'NOT APPROVED. The build\'s moment `{m["id"]}` with the save\'s banner `{kind}` standing (row O3331), '
                      f'the panel laid in the room under the banner: {why}')
            for m in forms for kind in chrome._BANNERS]


def _meets(a, b): return a[0] < b[0] + b[2] - HAIR and b[0] < a[0] + a[2] - HAIR and a[1] < b[1] + b[3] - HAIR and b[1] < a[1] + a[3] - HAIR


def held(lay, S, box):
    """The layout, with the proof that it is cured: no piece of it but a ground or a dim layer (the files' `bleed`),
    a thing that covers the window whole, or the banner itself stands where the banner does. A layout that is not
    stops the run."""
    from dk.el import LayoutError
    whole = lambda b: b[0] <= HAIR and b[1] <= HAIR and b[0] + b[2] >= S.screen.w - HAIR and b[1] + b[3] >= S.screen.h - HAIR
    for top in lay['elements']:
        if top.get('part') == BANNER or top.get('hidden') is True or top.get('bleed') is True: continue
        for e, b in lower._placed([top]):
            if whole(b) or not _meets(b, box): continue
            raise LayoutError(f'"{e.get("name")}" at {[round(v, 2) for v in b]} stands where the save\'s banner does ({[round(v, 2) for v in box]}): report it to the lead')
    return lay


def build(mod, S, m, room=None, shape=None, drop=0, holds=None, short=None):
    """The module's layout of the moment in the room under the banner, the banner last.
    room(S): the room the banner stands at the top of (left out: the page).
    shape(S, top): the shape handed the module for a room begun at `top` (left out: its design box and its page begun there).
    drop: how much lower than S.gap under the banner the room begins (left out: nothing).
    holds(lay): a screen's own word on a layout its module did lay: False where the module took a step the head can
                pay for instead (left out: every layout the module lays holds). The head then gives up its rule, then
                its seal, as where the module lays nothing; where no view holds, the last stands (the head given up:
                the room is the panel's). short: the screen's words for that step, written into the file's proposals."""
    from dk import chrome
    from dk.box import Box
    from dk.chrome import Screen
    from dk.el import LayoutError
    ban = chrome.banner(S, m['banner'], room(S) if room else S.page)
    top = ban.b.y1 + S.gap + drop

    def low(s, at):
        f = lower.under(s, at); f.page = Box.ltrb(s.page.x, max(s.page.y, at), s.page.x1, s.page.y1); return f

    def full(s): f = copy.copy(s); f.box, f.page = S.box, S.page; return f

    class Whole(Screen):                        # the proof of the design box (LR-K4) keeps the whole box
        def __init__(self, s, *a, **k): super().__init__(s, *a, **k); self.S = full(s)

    # What the module remembers between its calls (a table of its own named in capitals) is the planning's: put back.
    kept = {k: copy.deepcopy(v) for k, v in vars(mod).items() if k.startswith('_') and k[1:].isupper() and isinstance(v, dict)}
    hud, scr, w = chrome.hud, mod.Screen, mod.w
    chrome.hud = lambda s, *a, **k: hud(full(s), *a, **k); mod.Screen = Whole
    lay = err = None; took = False
    try:
        for view, said in ((w, None), (lower.Bare(w), RULE_GONE), (NoSeal(w), SEAL_GONE)):
            mod.w = chrome.w = view
            try: got = mod.build((shape or low)(S, top), m)
            except LayoutError as e: err = err or e; continue
            lay, stepped = got, holds is not None and not holds(got)
            if said: lay['proposals'] = [said + (' ' + short if short and (stepped or took) else '')] + list(lay.get('proposals', []))
            if not stepped: break
            took = True
    finally:
        mod.w = chrome.w = w; chrome.hud, mod.Screen = hud, scr
        for k, v in kept.items(): d = getattr(mod, k); d.clear(); d.update(v)
    if lay is None: raise err
    last = Screen(S, 'the banner', mod.ID); last.add(ban)
    lay['elements'] = lay['elements'] + last.layout()['elements']
    return held(lay, S, ban.b.list())


# ------------------------------------------------------------------ a prompt that stands over the Pause
# Under each banner, as the Pause: under the storage's a prompt opens from the Pause; on a page that lost the profile to
# another page LEAVE leaves at once and RESTART takes no press (row O2870 (a), (c)), but a prompt that stood open when
# the profile was lost stays (tests/app/legend-pair-roads.test.ts), and shuts onto the Pause in the room under that banner.


def _pause():
    """(the planning's module of the Pause, the build's moments of it: moments/pause.py)."""
    import importlib, importlib.util
    spec = importlib.util.spec_from_file_location('dk_build_moments_pause_under', os.path.join(HERE, 'moments', 'pause.py'))
    pm = importlib.util.module_from_spec(spec); spec.loader.exec_module(pm)
    return importlib.import_module('screens.pause'), pm


def over_pause(mod, S, m, build=None):
    """A prompt that stands over the Pause, both under the banner (the Leave prompt, End the run, Restart).
    THE FAULT this keeps out: a prompt's file holds the Pause whole under its dim layer, as the planning's module of
    the Pause lays it for a page with no trouble. Opened from a Pause that stands in the room under the banner, such a
    file would show the dimmed Pause back in its calm place and the banner in the place of its form: both would hop.
    HERE: while the prompt's module builds, the Pause it asks for (chrome.parent) is the Pause as moments/pause.py
    lays it under this banner, its banner taken out; the prompt's module then stands its panel over that Pause by
    the library's own rule (chrome.over_parent: seal on seal, the opener whole). The banner is laid last, over the
    prompt's dim layer (R32), in the Pause's own place for it (moments/pause.py `room`: P2C-193 (d)), so it stands
    where it stood before the prompt opened; held() proves nothing but a ground stands where it does.
    build(S, m): the prompt's build for this moment (left out: the module's own), called with the Pause so laid."""
    from dk import chrome
    from dk.chrome import Screen
    pause, pm = _pause()
    own = pause.build

    def roomed(s, moment):
        pause.build = own                       # moments/pause.py calls the module's own build for that room
        try: lay = pm.build(pause, s, dict(moment, banner=m['banner']))
        finally: pause.build = roomed
        lay['elements'] = [e for e in lay['elements'] if e.get('part') != BANNER]
        return lay

    pause.build = roomed
    try: lay = (build or mod.build)(S, m)
    finally: pause.build = own
    ban = chrome.banner(S, m['banner'], pm.room(S))
    last = Screen(S, 'the banner', mod.ID); last.add(ban)
    lay['elements'] = lay['elements'] + last.layout()['elements']
    return held(lay, S, ban.b.list())


def top_under(S, kind):
    """The top of the room under the banner where the Pause holds it: a prompt over that Pause never stands above it."""
    from dk import chrome
    _, pm = _pause()
    return chrome.banner(S, kind, pm.room(S)).b.y1 + S.gap

