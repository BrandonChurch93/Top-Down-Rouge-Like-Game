"""dk.measure: how wide and how tall words really are, in pt, for the styles in styles.json.

The interface (names fixed Nov 30, 2026):

    from dk import measure
    measure.width(text, style, size)                 -> width of one line in pt (float)
    measure.wrap(text, style, size, width)           -> list of lines, wrapped as the browser wraps
    measure.fit(text, style, size, width, lines=1)   -> True if the words fit in that many lines of that width
    measure.lines(text, style, size, width)          -> len(wrap(...))
    measure.height(n_lines, size, line_height=1.2)   -> height of n lines in pt
    measure.cap_height(style, size)                  -> capital height in pt
    measure.missing(text, style)                     -> characters the style's font file does not hold
    measure.widest(text, style, size, width)         -> width in pt of the widest wrapped line
    measure.line_widths(text, style, size, width)    -> width in pt of each wrapped line
    measure.flow(items, style, size, width, gap_pt)  -> rows of whole items (tags) side by side, never broken
    measure.styles()                                 -> the style names
    measure.scales(style, element_scales=None, fixed_size=None)   -> does this text grow with Text size (RULINGS-3 T1)
    measure.size_at(style, size, text_scale, element_scales=None) -> the size it is drawn at under 1, 1.25 or 1.5

style is a name in styles.json ('title', 'small', ...). size is in pt (1 pt = 1 CSS px in the tool).
width, wrap, lines, widest and fit also take weight= and tracking_em= to change the style for one call, as a layout
element may. For Text size 125% or 150% pass size_at(style, size, 1.25) or size_at(style, size, 1.5): a style with
"scales": false in styles.json (capitals labels, titles) keeps its size.

How it measures: the words are shaped with HarfBuzz (the shaper Chromium uses) on the same font files, at the
weight the style names, with the features of styles.json ('lnum', 'tnum') on top of the browser's defaults
(kerning, ligatures, contextual forms). Letter spacing (tracking_em) is added after every character, the last one
too, and switches the ligatures and contextual forms off, as Chromium does (MEASURED: 'fl' in Vollkorn Bold). Runs of spaces and line ends count as one space, as on the page.
Lines break where Chromium breaks them: after a space and after a hyphen inside a word (see _breaks). A word wider than the line is not cut; it overflows, and fit() says False.

Needs: pip install uharfbuzz fonttools

Command line (run in dk_compose/):
    python3 -m dk.measure --fit-all            every key of GAME-PLAN-text.md against its room at 100%, 125% and 150% -> list/text_fit.md
    python3 -m dk.measure "RIDE OUT" title 48  width of one string
"""
import functools, json, math, os, re, sys

ROOT = os.environ.get('DK_COMPOSE', os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STYLES_FILE = os.path.join(ROOT, 'styles.json')
EPS = 1 / 64          # Chromium lays out in 1/64 px; a line this much over still fits


@functools.lru_cache(None)
def _styles():
    with open(STYLES_FILE, encoding='utf-8') as f: return json.load(f)


def _style(style, weight=None, tracking_em=None):
    """style: a name in styles.json, or a dict {'font', 'weight', 'tracking_em'}. weight and tracking_em change the
    style for one call, as a layout element may (SCHEMA.md: `weight`, `tracking_em`)."""
    st = style if isinstance(style, dict) else _styles()['styles'].get(style)
    if st is None: raise KeyError(f'no style "{style}" in {STYLES_FILE}; styles are {sorted(_styles()["styles"])}')
    if weight is not None or tracking_em is not None:
        st = dict(st)
        if weight is not None: st['weight'] = weight
        if tracking_em is not None: st['tracking_em'] = tracking_em
    return st


def styles(): return sorted(_styles()['styles'])


def _font_path(fam): return os.path.join(os.path.dirname(STYLES_FILE), _styles()['fonts'][fam]['file'])


@functools.lru_cache(None)
def _hb():
    try:
        import uharfbuzz
    except ImportError as e:
        raise ImportError('dk.measure needs HarfBuzz for Python: pip install uharfbuzz') from e
    return uharfbuzz


@functools.lru_cache(None)
def _face(fam):
    hb = _hb(); return hb.Face(hb.Blob.from_file_path(_font_path(fam)))


@functools.lru_cache(None)
def _hbfont(fam, weight):
    hb = _hb(); face = _face(fam); font = hb.Font(face); font.scale = (face.upem, face.upem)
    font.set_variations({'wght': float(weight)})
    return font, face.upem


@functools.lru_cache(None)
def _tt(fam):
    from fontTools.ttLib import TTFont
    t = TTFont(_font_path(fam)); return t, t.getBestCmap()


def _features(tracked):
    f = {}
    for tag in re.findall(r"'(\w{4})'\s*(\d+|on|off)?", _styles().get('features', '')):
        f[tag[0]] = tag[1] not in ('0', 'off')
    if tracked:      # MEASURED against Chromium 159: with letter spacing the ligatures and the contextual forms are off
        f['liga'] = False; f['clig'] = False; f['calt'] = False
    return f


@functools.lru_cache(200000)
def _advance(text, fam, weight, tracked, space_after=False):
    """Advance of one line in em. space_after: the line is followed by a space that hangs (a wrapped line); the
    space is shaped with the line, as Chromium does, and left out of the sum. It matters because a font may kern a
    letter against the space (MEASURED: Vollkorn Bold 'f' is 0.079 em wider before a space)."""
    hb = _hb(); font, upem = _hbfont(fam, weight)
    buf = hb.Buffer(); buf.add_str(text + (' ' if space_after else '')); buf.guess_segment_properties()
    hb.shape(font, buf, _features(tracked))
    n = len(text.encode('utf-32-le')) // 4
    return sum(p.x_advance for i, p in zip(buf.glyph_infos, buf.glyph_positions) if not space_after or i.cluster < n) / upem


def _clean(text): return re.sub(r'[ \t\r\n\f]+', ' ', str(text)).strip(' ')


def _w(text, st, size, space_after=False):
    tr = st.get('tracking_em', 0) or 0
    return (_advance(text, st['font'], st['weight'], bool(tr), space_after) + len(text) * tr) * size


def width(text, style, size, weight=None, tracking_em=None):
    """Width in pt of the words set on one line (no wrapping). The letter spacing after the last letter is counted,
    as Chromium counts it."""
    return _w(_clean(text), _style(style, weight, tracking_em), size)


def _breaks(t):
    """Places where a line may end: index i means the line may end before t[i]. MEASURED against Chromium 159 on
    every string of the text file and on made-up hard cases (dk/tests/test_measure.py): a line ends after a space;
    after a hyphen or an en dash (not when the hyphen starts a word and a figure follows, as in -5); after a
    question mark that a letter or figure follows; before and after an em dash. Not after a slash, a comma, a full
    stop, a colon or a semicolon inside a word."""
    out = []
    for i in range(1, len(t)):
        a, b = t[i - 1], t[i]
        if b == ' ': continue
        if a == ' ': out.append(i)
        elif a == '-' and not (b.isdigit() and (i < 2 or t[i - 2] == ' ')): out.append(i)
        elif a == '\u2013' or a == '\u2014' or b == '\u2014': out.append(i)
        elif a == '?' and b.isalnum(): out.append(i)
    return out


def _wrap(t, st, size, width_pt):
    """-> [(line, width in pt)] for cleaned text t."""
    if not t: return [('', 0.0)]
    out = []; start = 0; stops = _breaks(t) + [len(t)]
    while start < len(t):
        best = None
        for e in stops:
            if e <= start: continue
            ln = t[start:e].rstrip(' '); w = _w(ln, st, size, space_after=len(ln) < e - start)
            if best is None or w <= width_pt + EPS: best = (e, ln, w)     # one word wider than the line stays whole and overflows
            if w > width_pt + EPS: break
        out.append((best[1], best[2])); start = best[0]
    return out


def wrap(text, style, size, width_pt, weight=None, tracking_em=None):
    """The lines the browser makes of these words in a box width_pt wide. Greedy; spaces at a line end hang."""
    return [l for l, _ in _wrap(_clean(text), _style(style, weight, tracking_em), size, width_pt)]


def line_widths(text, style, size, width_pt, weight=None, tracking_em=None):
    """The width in pt of each wrapped line, as the browser draws it."""
    return [w for _, w in _wrap(_clean(text), _style(style, weight, tracking_em), size, width_pt)]


def flow(items, style, size, width_pt, gap_pt):
    """Whole items (tags) set side by side with gap_pt between them, wrapping to a new row when the next does not
    fit. An item is never broken. -> list of rows, each a list of items."""
    rows = [[]]; x = 0.0
    for it in items:
        w = width(it, style, size)
        if rows[-1] and x + gap_pt + w > width_pt + EPS: rows.append([]); x = 0.0
        x += (gap_pt if rows[-1] else 0) + w; rows[-1].append(it)
    return rows


def lines(text, style, size, width_pt, weight=None, tracking_em=None): return len(wrap(text, style, size, width_pt, weight, tracking_em))


def widest(text, style, size, width_pt, weight=None, tracking_em=None):
    return max(line_widths(text, style, size, width_pt, weight, tracking_em))


def fit(text, style, size, width_pt, lines=1, weight=None, tracking_em=None):
    """True if the words fit in at most `lines` lines of width_pt, with no line wider than width_pt."""
    w = line_widths(text, style, size, width_pt, weight, tracking_em)
    return len(w) <= lines and all(x <= width_pt + EPS for x in w)


def height(n_lines, size, line_height=1.2): return n_lines * size * line_height


def cap_height(style, size):
    t, _ = _tt(_style(style)['font']); return t['OS/2'].sCapHeight * size / t['head'].unitsPerEm


def missing(text, style):
    """Characters the style's font does not hold. Chromium would draw them in another face, so the measure of a
    string with such a character is not to be trusted."""
    _, cmap = _tt(_style(style)['font']); return sorted({c for c in _clean(text) if ord(c) not in cmap})


# ---------------------------------------------------------------------------------------------- --fit-all

def style_for(text, size, raw=None):
    """PROPOSAL (text tools builder): which style a key is checked in, since the text file gives a size but no face.
    STATED LR232: Vollkorn Bold for titles, button labels, names and numerals; Noto Sans for small text and help
    lines. STATED LR-K4 (5): text under 12 pt is Noto Sans.
    text: the filled words. raw: the words with the placeholders still in (a name that fills a placeholder is not
    counted as a sentence)."""
    raw = text if raw is None else raw
    if size < 12: return 'small'
    letters = [c for c in text if c.isalpha()]
    if letters and all(c.isupper() for c in letters): return 'button_on_gold'        # capitals: a title, a button, a tab
    if re.search(r'[.?]( |$)', raw) or len(raw.split()) > 6: return 'small'            # a sentence or a help line
    return 'item_name'                                                                  # a name, a label, a number


# What does not grow with Text size until styles.json carries "scales" (RULINGS-3 T1 (1); agreed with the compose
# tool builder at 2:10 AM MT, Nov 30, 2026: per style "scales", absent = true; an element's "scales" overrides;
# an element's "fixed_size": true is the old name for "scales": false).
_SCALES_START = {s: False for s in ('title', 'title_red', 'heading', 'button_on_gold', 'button_on_iron', 'button_on_danger',
                                    'button_on_warn', 'tab_selected', 'tab_unselected')}


def scales(style, element_scales=None, fixed_size=None):
    """Does text in this style grow with Text size 125% and 150%? The element's own "scales" wins, then its
    "fixed_size", then the style's "scales" in styles.json, then the start values of T1 (1)."""
    if element_scales is not None: return bool(element_scales)
    if fixed_size: return False
    _style(style); st = _styles()['styles'][style]
    return bool(st['scales']) if 'scales' in st else _SCALES_START.get(style, True)


def size_at(style, size, text_scale=1, element_scales=None, fixed_size=None):
    """The size in pt a text is drawn at under a Text size of 1, 1.25 or 1.5."""
    return size * (text_scale if scales(style, element_scales, fixed_size) else 1)


def widest_fill(key, style, size=16):
    """The words of a key with each placeholder at its widest value in the real typeface: the placeholder table's
    longest value, or a wider word read from the plan (strings.values: names of the catalogue and the other lists).
    -> (words, [(placeholder, table value, wider word)])"""
    try: from dk import strings
    except ImportError: import strings
    r = strings.get(key)
    if r['kind'] != 'text': return r['text'], []
    ph = strings.placeholders(); over = {}; notes = []
    caps = 'in capitals' in r['fills']
    for p in strings.used(key):
        cand = list(strings.values(p))
        if r['text'] == '{' + p + '}':          # a bare name: the Fills cell may name another placeholder that fills it too
            for q in re.findall(r'`\{(\w+)\}`', r['fills']): cand += strings.values(q)
        if p not in ph: continue
        tv = ph[p].upper() if caps else ph[p]
        if p.endswith('_caps') or caps: cand = [c.upper() for c in cand]
        best = max(cand + [tv], key=lambda c: width(c, style, size))
        if width(best, style, size) > width(tv, style, size) + 0.01: over[p] = best; notes.append((p, ph[p], best))
        elif caps: over[p] = tv
    return strings.longest(key, **over), notes


# Rulings of the lead that game-plan/GAME-PLAN-text.md does not carry yet (the screens drafter writes the plan edit).
# Each is used only while the text file still differs; then the file's own row is used.
_TABS_BOX = 361; _TAB_GAP = 8; _TAB_PAD = 8; _TAB_MIN = 88; _TAB_SIZE = 15
_RULED_ROOM = {'run.pause.tab_build': ((140, 15, 1), 'F1'), 'run.pause.tab_stats': ((140, 15, 1), 'F1'),
               **{f'menu.store.tab_{t}': ((99, 15, 2), 'F1') for t in ('weapons', 'armour', 'dyes', 'banners', 'card_frames', 'horse_cloth')}}
_CODEX_TABS = ('menu.codex.tab_armoury', 'menu.codex.tab_bestiary', 'menu.codex.tab_achievements')
_RULED_TEXT = {'run.teach.first_chest': ('Skip the show any time. The reward is the same.', 'F10')}
_RULED_NEW = {'run.teach.first_chest_collect': ('Press Collect to take it.', (361, 12, 1), 'F10')}
_HUD = ('run.hud.', 'run.boss.')
SCALES = (1, 1.25, 1.5)


def _layout_uses():
    """{key: [(file, element)]} for every text with a text_key in the upright phone layouts (examples left out)."""
    import glob
    uses = {}
    def walk(e, f):
        if isinstance(e, dict):
            if e.get('text_key') and e.get('style'): uses.setdefault(e['text_key'], []).append((f, e))
            for v in e.values(): walk(v, f)
        elif isinstance(e, list):
            for v in e: walk(v, f)
    for f in sorted(glob.glob(os.path.join(ROOT, 'layouts', '**', '*_upright_phone.json'), recursive=True)):
        rel = os.path.relpath(f, ROOT)
        if any(p.startswith(('_', 'bad_')) for p in rel.split(os.sep)): continue
        try:
            with open(f, encoding='utf-8') as fh: walk(json.load(fh), rel)
        except (OSError, ValueError): pass
    return uses


def fit_all(out_path=None, quiet=False):
    try: from dk import strings
    except ImportError: import strings
    import datetime, subprocess
    out_path = out_path or os.path.join(ROOT, 'list', 'text_fit.md')
    rows = []; miss_chars = []; wider_names = {}; ruled = []; uses = _layout_uses(); size_diff = []
    recs = [(k, strings.get(k)) for k in strings.keys()]
    for k, (t, room, why) in _RULED_NEW.items():
        if k not in {x for x, _ in recs}:
            recs.append((k, dict(key=k, text=t, room=tuple(float(x) for x in room[:2]) + (room[2],), status=f'RULINGS-3 {why}', fills='', line=None, section='', kind='text', new=True)))
            ruled.append((k, why, 'new key', f'`{t}`, room {room[0]}/{room[1]}/{room[2]}'))
    # F2: the Codex tabs take their widths by content where one label does not fit an equal share
    codex = None
    if all(k in dict(recs) for k in _CODEX_TABS):
        lw = {k: width(dict(recs)[k]['text'], 'tab_selected', _TAB_SIZE) for k in _CODEX_TABS}; n = len(lw)
        equal = (_TABS_BOX - _TAB_GAP * (n - 1)) / n; eq_ok = all(v <= equal - 2 * _TAB_PAD + EPS for v in lw.values())
        tabs = {k: max(_TAB_MIN, v + 2 * _TAB_PAD) for k, v in lw.items()}; total = sum(tabs.values()) + _TAB_GAP * (n - 1); spare = (_TABS_BOX - total) / n
        codex = dict(lw=lw, equal=equal, eq_ok=eq_ok, tabs=tabs, total=total, spare=spare,
                     room={k: ((equal if eq_ok else tabs[k] + spare) - 2 * _TAB_PAD, _TAB_SIZE, 2) for k in _CODEX_TABS})
    for k, r in recs:
        if r['room'] is None: rows.append(dict(key=k, room=None, line=r['line'])); continue
        room = r['room']; text_over = None
        if k in _RULED_ROOM and tuple(room) != tuple(_RULED_ROOM[k][0]):
            ruled.append((k, _RULED_ROOM[k][1], f'room {room[0]:g}/{room[1]:g}/{room[2]} (line {r["line"]})', 'room {}/{}/{}'.format(*_RULED_ROOM[k][0]))); room = _RULED_ROOM[k][0]
        if codex and k in _CODEX_TABS and (room[1], room[2]) != (_TAB_SIZE, 2):
            ruled.append((k, 'F1, F2', f'room {room[0]:g}/{room[1]:g}/{room[2]} (line {r["line"]})', f'room {codex["room"][k][0]:.1f}/15/2, the inner width of its tab')); room = codex['room'][k]
        if k in _RULED_TEXT and r['text'] != _RULED_TEXT[k][0]:
            ruled.append((k, _RULED_TEXT[k][1], f'`{r["text"]}` (line {r["line"]})', f'`{_RULED_TEXT[k][0]}`')); text_over = _RULED_TEXT[k][0]
        w, size, nl = room
        t = text_over or (r['text'] if r.get('new') else strings.longest(k))
        tabkey = k in _RULED_ROOM or k in _CODEX_TABS
        if k in uses:      # the layout's style decides the face (ruled by the lead, 2:05 AM MT)
            f, el = max(uses[k], key=lambda fe: width(t, fe[1]['style'], size, fe[1].get('weight'), fe[1].get('tracking_em')))
            st = el['style']; src = f; grows = scales(st, el.get('scales'), el.get('fixed_size'))
            for f2, e2 in uses[k]:
                if e2.get('size') is not None and abs(e2['size'] - size) > 0.01: size_diff.append((k, f2, e2.get('name', ''), e2['size'], size))
        else:
            st = 'tab_selected' if tabkey else style_for(t, size, text_over or (r['text'] if r['kind'] == 'text' else None)); src = None; grows = scales(st)
        if not (text_over or r.get('new')):
            t, wider = widest_fill(k, st, size)
            for x in wider: wider_names.setdefault(x, []).append(k)
            if src is None and not tabkey: st = style_for(t, size, r['text'] if r['kind'] == 'text' else None); grows = scales(st)
        hud = k.startswith(_HUD) and not re.search(r'[.?]$', r['text'])
        if hud and src is None: grows = False
        other = 'small' if _style(st)['font'] == 'display' else ('button_on_gold' if t.upper() == t else 'item_name')
        d = dict(key=k, line=r['line'], text=t, room=room, style=st, kind=r.get('kind', 'text'), grows=grows, hud=hud, layout=src)
        sz = {s: size * (s if grows else 1) for s in SCALES}
        if r.get('kind') == 'rank_card':
            # a rank card body: whole stat lines side by side as tags, three spaces apart, wrapping; a tag is not broken
            ls = r['lines']; d['tags'] = len(ls)
            d['n'] = {s: len(flow(ls, st, sz[s], w, width('n   n', st, sz[s]) - width('nn', st, sz[s]))) for s in SCALES}
            d['wide'] = {s: max(width(x, st, sz[s]) for x in ls) for s in SCALES}; d['other_fits'] = None
        else:
            d['n'] = {s: lines(t, st, sz[s], w) for s in SCALES}
            d['wide'] = {s: widest(t, st, sz[s], w) for s in SCALES}
            d['one_line'] = width(t, st, size); d['other'] = other; d['other_fits'] = fit(t, other, size, w, nl)
        d['widest'] = d['wide'][1]
        d['over'] = {s: d['wide'][s] > w + EPS for s in SCALES}                 # a word (or a tag) wider than the room
        d['more'] = {s: max(0, d['n'][s] - nl) for s in SCALES}                # lines beyond the room's
        d['fits'] = not d['over'][1] and d['more'][1] == 0
        # under T1 (2) a text that grows may take a second line; the tool allows one line more (compose.py, "allowed = lines + 1")
        d['miss'] = {s: d['over'][s] or d['more'][s] > (1 if (s > 1 and grows) else 0) for s in SCALES}
        m = missing(t, st)
        if m: miss_chars.append((k, m))
        rows.append(d)
    checked = [d for d in rows if d.get('room')]
    bad = [d for d in checked if not d['fits']]
    one = [d for d in checked if d['room'][2] == 1 and d['kind'] == 'text']
    grow = [d for d in checked if d['grows']]
    cnt = lambda f: ' | '.join(str(len([d for d in checked if f(d, s)])) for s in SCALES)
    missed = [d for d in checked if any(d['miss'].values())]
    plus1 = {s: [d for d in checked if not d['miss'][s] and d['more'][s] == 1] for s in (1.25, 1.5)}
    now = subprocess.run(['date', '+%b %-d, %Y, %-I:%M %p MT'], capture_output=True, text=True, env=dict(os.environ, TZ='America/Boise')).stdout.strip() \
        or datetime.datetime.now().isoformat()
    esc = lambda s: str(s).replace('|', '\\|')
    rm = lambda d: f'{d["room"][0]:.4g}/{d["room"][1]:g}/{d["room"][2]}'
    ln = lambda d: d['line'] if d['line'] else 'new'
    in_file = 'styles.json' if any('scales' in v for v in _styles()['styles'].values()) else 'the start values of T1 (1), held in `dk/measure.py` until `styles.json` carries the field `scales`'
    o = ['# Text fit: every key against its room on the upright phone, in the real typeface, at Text size 100%, 125% and 150%', '',
         f'Written by `python3 -m dk.measure --fit-all` on {now}. Do not edit by hand; run it again.', '',
         '## What was done', '',
         f'- MEASURED by `dk/measure.py` (HarfBuzz {_hb().version_string()} on `fonts/Vollkorn-wght.ttf` and `fonts/NotoSans-var.ttf`, weights and letter spacing from `styles.json`, features `lnum` and `tnum`). '
         'The measure agrees with what the tool draws in Chromium; the proof and its largest difference are in `dk/tests/MEASURE-PROOF.md`.',
         f'- Source: `game-plan/GAME-PLAN-text.md`. Keys read: {len(strings.keys())} ({len([d for d in checked if d["kind"] == "text" and d["line"]])} with words, {len([d for d in checked if d["kind"] == "rank_card"])} rank card bodies). '
         f'Rows not parsed: {len(strings.problems())}. Keys added by a ruling and not yet in the file: {len([d for d in checked if not d["line"]])}.',
         '- Each placeholder is filled with its longest value (section 2 of that file), or with a wider word where the plan holds one (listed below); a plural is checked in its longest form. Room is width in pt / size in pt / most lines (STATED, section 1 of that file).',
         '- Rulings used (STATED, `dk_decisions/round7/lead/RULINGS-3.md`): T1 (what grows with Text size), F1 and F2 (tab labels), F10 (the first-chest lesson). Where the text file does not carry a ruling yet, the ruling is used and the row is listed below.',
         f'- What grows (T1 (1)): reading text in mixed case grows; a capitals label on a button, tab, header or badge, the title, and the HUD\'s numerals and name plate do not. In this tool: the style\'s `scales` ({in_file}), or the layout element\'s own `scales`. '
         'PROPOSAL (text tools builder), for keys no layout draws yet: HUD text is every key under `run.hud.` and `run.boss.` that is not a sentence; the sentences there (land rule lines, `run.boss.escaped`) are captions and grow.',
         '- Size at 125% and 150%: the room\'s size times 1.25 and 1.5 for a key that grows; the same size for one that does not. The room\'s width stays.',
         '- How a key is judged (T1 (2): "a row or card grows in height ... a line wraps to a second line"; STATED `compose.py`: a text that grows may take one line more than its `lines`). '
         '**Fits**: no more lines than the room has. **One line more**: allowed at 125% and 150% for a key that grows; the layout must give the height. '
         '**Miss**: at 100%, any line beyond the room or a line wider than it; at 125% and 150%, two lines more or more, or one word wider than the room (wrapping cannot help; the layout must give more width).',
         '- A rank card body is checked as the file says it is shown: "Each line is a whole line from the stat table below; lines sit side by side with a wide gap and wrap as tags" (STATED, `GAME-PLAN-text.md` line 658), '
         'in the room 250/11/3 (STATED, line 768), filled at the start values the table gives; a tag is kept whole, the gap is three spaces (accepted by the lead, 2:05 AM MT).',
         f'- Style: the layout\'s style decides the face (ruled by the lead, 2:05 AM MT). {len([d for d in checked if d["layout"]])} keys are drawn by an upright phone layout in `layouts/` and take its style. '
         'For the others, PROPOSAL (text tools builder) until a layout draws them: a tab label `tab_selected`; under 12 pt `small` (Noto Sans; STATED LR-K4 (5)); all capitals `button_on_gold` (Vollkorn Bold, letter spacing 0.02 em); '
         'a sentence or a line of more than six words `small`; any other label, name or number `item_name` (Vollkorn Bold). Basis: STATED LR232.', '',
         '## Counts', '',
         '| what | 100% | 125% | 150% |', '|---|---|---|---|',
         f'| keys checked | {len(checked)} | {len(checked)} | {len(checked)} |',
         f'| keys that grow with Text size | - | {len(grow)} | {len(grow)} |',
         f'| keys that do not grow (capitals labels, title, HUD) | - | {len(checked) - len(grow)} | {len(checked) - len(grow)} |',
         f'| fit in the lines of their room | {cnt(lambda d, s: not d["over"][s] and d["more"][s] == 0)} |',
         f'| take one line more (allowed where the key grows) | {cnt(lambda d, s: not d["miss"][s] and d["more"][s] == 1)} |',
         f'| of those, one-line labels that wrap to two lines | {cnt(lambda d, s: not d["miss"][s] and d["more"][s] == 1 and d["room"][2] == 1 and d["kind"] == "text")} |',
         f'| **miss** | {cnt(lambda d, s: d["miss"][s])} |',
         f'| of those, two lines more or more | {cnt(lambda d, s: d["miss"][s] and not d["over"][s])} |',
         f'| of those, one word wider than the room | {cnt(lambda d, s: d["over"][s])} |',
         f'| keys with a character the typeface does not hold | {len(miss_chars)} | | |', '',
         f'One-line keys (room of 1 line): {len(one)}, of which {len([d for d in one if d["grows"]])} grow.', '']
    o += ['## Keys that miss', '']
    if not missed: o += ['None at any of the three sizes.', '']
    else:
        o += ['| key | line | room | style | grows | words, longest values filled | at 100% | at 125% | at 150% |', '|---|---|---|---|---|---|---|---|---|']
        def cell(d, s):
            w = d['room'][0]; a = f'{d["n"][s]} lines' if d['n'][s] != 1 else '1 line'
            if d['over'][s]: return f'**miss**: a word {d["wide"][s]:.1f} pt wide, room {w:.4g}'
            return (f'**miss**: {a}, {d["more"][s]} more than the room' if d['miss'][s] else ('fits' if d['more'][s] == 0 else f'{a}, one more'))
        for d in sorted(missed, key=lambda d: (d['line'] or 10 ** 6)):
            words = '   '.join(strings.get(d['key'])['lines']) if d['kind'] == 'rank_card' else d['text']
            o.append(f'| `{d["key"]}` | {ln(d)} | {rm(d)} | {d["style"]} | {"yes" if d["grows"] else "no"} | `{esc(words)}` | {cell(d, 1)} | {cell(d, 1.25)} | {cell(d, 1.5)} |')
        o.append('')
    o += ['## One-line labels that wrap to two lines at 125% or 150%', '',
          'These are allowed (T1 (2)); the screen must give each the height of two lines, or stack the pair it sits in.', '']
    both = sorted({d['key']: d for s in (1.25, 1.5) for d in plus1[s] if d['room'][2] == 1 and d['kind'] == 'text'}.values(), key=lambda d: (d['line'] or 10 ** 6))
    if not both: o += ['None.', '']
    else:
        o += ['| key | line | room | style | words, longest values filled | width at 100% (pt) | lines at 125% | lines at 150% |', '|---|---|---|---|---|---|---|---|']
        for d in both: o.append(f'| `{d["key"]}` | {ln(d)} | {rm(d)} | {d["style"]} | `{esc(d["text"])}` | {d["one_line"]:.1f} | {d["n"][1.25]} | {d["n"][1.5]} |')
        o.append('')
    o += ['## Keys of 2 lines or more that take one line more at 125% or 150%', '', 'Allowed (T1 (2): the row or card grows in height).', '']
    multi = sorted({d['key']: d for s in (1.25, 1.5) for d in plus1[s] if not (d['room'][2] == 1 and d['kind'] == 'text')}.values(), key=lambda d: (d['line'] or 10 ** 6))
    if not multi: o += ['None.', '']
    else:
        o += ['| key | line | room | style | lines at 100% | at 125% | at 150% |', '|---|---|---|---|---|---|---|']
        for d in multi: o.append(f'| `{d["key"]}` | {ln(d)} | {rm(d)} | {d["style"]} | {d["n"][1]} | {d["n"][1.25]} | {d["n"][1.5]} |')
        o.append('')
    o += ['## Rulings used that the text file does not carry yet', '']
    if not ruled: o += ['None: the text file carries F1, F2 and F10.', '']
    else:
        o += ['| key | ruling | the text file says | checked as |', '|---|---|---|---|']
        for k, why, was, now_ in ruled: o.append(f'| `{k}` | {why} | {esc(was)} | {esc(now_)} |')
        o.append('')
    if codex:
        c = codex
        o += ['## The Codex tab row (F2)', '',
              f'MEASURED (`tab_selected`, Vollkorn Bold, letter spacing 0.02 em, 15 pt): ' + ', '.join(f'{strings.get(k)["text"]} {v:.1f} pt' for k, v in c['lw'].items()) + '. '
              f'Three equal tabs in {_TABS_BOX} pt with two {_TAB_GAP} pt gaps are {c["equal"]:.1f} pt wide, {c["equal"] - 2 * _TAB_PAD:.1f} pt inside: ' + ('every label fits, so the tabs stay equal.' if c['eq_ok'] else 'one label does not fit, so each tab is as wide as its label plus 8 pt each side, never under 88 pt.'),
              '' if c['eq_ok'] else f'By content: ' + ', '.join(f'{v:.1f}' for v in c['tabs'].values()) + f' pt, with the gaps {c["total"]:.1f} of {_TABS_BOX} pt: ' + ('the row fits' if c['total'] <= _TABS_BOX + EPS else '**the row does not fit**') + f', {max(0, c["spare"] * 3):.1f} pt to spare. Tab labels do not grow with Text size, so the row is the same at 125% and 150%.',
              '', '']
    o += ['## Keys a layout draws at another size than the room gives', '',
          'The room\'s size is the plan\'s; the layout decides in the end. Listed so the two can be brought together.', '']
    if not size_diff: o += ['None.', '']
    else:
        o += ['| key | layout | element | size in the layout | size of the room |', '|---|---|---|---|---|']
        for k, f, nm, a, b in sorted(set(size_diff)): o.append(f'| `{k}` | `{f}` | {esc(nm)} | {a:g} | {b:g} |')
        o.append('')
    o += ['## Keys that fit in the style checked but not in the other typeface (100%)', '',
          'If a layout writer sets one of these in the other face, it does not fit its room.', '']
    flip = [d for d in checked if d['fits'] and d.get('other_fits') is False]
    if not flip: o += ['None.', '']
    else:
        o += ['| key | line | room | fits in | does not fit in | words, longest values filled |', '|---|---|---|---|---|---|']
        for d in sorted(flip, key=lambda d: (d['line'] or 10 ** 6)): o.append(f'| `{d["key"]}` | {ln(d)} | {rm(d)} | {d["style"]} | {d["other"]} | `{esc(d["text"])}` |')
        o.append('')
    o += ['## Placeholder values in the text file that are not the widest', '',
          'MEASURED: a word read from the plan is wider in the real typeface than the "longest value" the placeholder table (section 2) gives. The check above used the wider word for these keys. '
          '`menu.store.item_name` is `{item}`, and its Fills cell says "`{look}` for looks", so it was checked with the look names too.', '']
    if not wider_names: o += ['None.', '']
    else:
        o += ['| placeholder | value in the table | wider word read | keys checked with the wider word |', '|---|---|---|---|']
        for (p, tv, nm), ks in sorted(wider_names.items()): o.append(f'| `{{{p}}}` | `{tv}` | `{nm}` | ' + ', '.join(f'`{k}`' for k in ks) + ' |')
        o.append('')
    o += ['Where the words for each placeholder were read (`strings.values`):', '']
    for p in ('boss', 'upgrade', 'rule', 'class', 'element'):
        v = strings.values(p); tv = strings.placeholders().get(p)
        o.append(f'- `{{{p}}}`: {len(v)} words, {strings.values_source(p)}. The table\'s value `{tv}` is ' + ('among them.' if tv in v else '**not among them**.'))
    o += ['- Not checked against a list: `{stat_value}` and the number placeholders are taken from the table as they stand.', '']
    o += ['## Could not check', '']
    probs = strings.problems(); noroom = [d for d in rows if not d.get('room')]
    if not probs and not noroom and not miss_chars: o += ['Nothing: every row was parsed, every key has a room, every character is in the typeface.', '']
    for p in probs: o.append(f'- `{os.path.basename(p[0])}` line {p[1]}: {p[2]}')
    for d in noroom: o.append(f'- `{d["key"]}` (line {d["line"]}): no room given')
    for k, m in miss_chars: o.append(f'- `{k}`: the typeface does not hold {" ".join(m)}')
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, 'w', encoding='utf-8') as f: f.write('\n'.join(x for x in o if x is not None).rstrip('\n') + '\n')
    if not quiet:
        print(f'{len(checked)} keys checked ({len(grow)} grow); miss at 100% / 125% / 150%: {cnt(lambda d, s: d["miss"][s])}; one line more: {cnt(lambda d, s: not d["miss"][s] and d["more"][s] == 1)}; '
              f'{len(probs)} rows not parsed; wrote {out_path}')
        for d in sorted(missed, key=lambda d: (d['line'] or 10 ** 6)):
            print(f'   MISS  {d["key"]}  room {rm(d)}  {d["style"]}  grows {d["grows"]}  lines {d["n"][1]}/{d["n"][1.25]}/{d["n"][1.5]} of {d["room"][2]}  widest {d["wide"][1]:.1f}/{d["wide"][1.25]:.1f}/{d["wide"][1.5]:.1f} pt')
    return dict(checked=len(checked), bad=bad, missed=missed, plus1=plus1, grow=grow, problems=probs, rows=rows, wider_names=wider_names, ruled=ruled, codex=codex)


def main(argv):
    if '--fit-all' in argv:
        out = argv[argv.index('--out') + 1] if '--out' in argv else None
        fit_all(out); return 0
    if len(argv) >= 3:
        t, st, size = argv[0], argv[1], float(argv[2]); print(f'{width(t, st, size):.2f} pt wide, capitals {cap_height(st, size):.2f} pt')
        if len(argv) >= 4: print('\n'.join(wrap(t, st, size, float(argv[3]))))
        return 0
    print(__doc__); return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
