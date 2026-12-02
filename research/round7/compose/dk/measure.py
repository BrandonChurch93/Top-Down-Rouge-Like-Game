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
    measure.size_at(style, size, text_scale, element_scales=None, fixed_size=None, grow_max=None, shape=None)
                                                     -> the size it is drawn at under 1, 1.25 or 1.5. G2R-13 point 11:
                                                        a text never gains more pt than `body` gains on its shape. Give
                                                        the cap in pt as grow_max=, or the shape's name as shape= (the
                                                        cap is then read from rules.json); with neither, no cap
    measure.grow_cap(shape, text_scale)              -> that cap in pt, or None while rules.json does not carry it
    measure.glue_last(text, style, size, width)      -> G2R-13 point 41: the words with a no-break space in place of
                                                        the last space, so that the last word is not alone on the last
                                                        line; unchanged where the last two words are wider than width
    wrap, line_widths, lines, widest and fit take pair_last=True to break the words so (for a centred paragraph)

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
    python3 -m dk.measure --fit-layout layouts/x.json [more.json] [--text-scale 1.5] [--longest]
                                               the layout lint: every text of a layout in its own box at 100%, 125%
                                               and 150% (RULINGS-3 T1); exit 1 on a miss
    python3 -m dk.measure --card-bodies        the tallest body of each kind of card at 100%, 125%, 150% -> list/card_bodies.md
    python3 -m dk.measure "RIDE OUT" title 48  width of one string
"""
import functools, json, math, os, re, sys

ROOT = os.environ.get('DK_COMPOSE', os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STYLES_FILE = os.path.join(ROOT, 'styles.json')
EPS = 1 / 64          # Chromium lays out in 1/64 px; a line this much over still fits
_FINE = 1024          # HarfBuzz works in whole units of the font's scale: at the font's own units per em it rounds each glyph's
                      # advance at a weight between the masters to a whole unit (0.0075 pt a glyph at 15 pt). At 1024 times that
                      # scale the sum agrees with Chromium's to its 1/64 px (MEASURED 11:17 PM MT, Nov 30, 2026, on seven words)


def _over(w, room):
    """Is a line w wide too wide for a room, as Chromium decides it? MEASURED on Chromium 159 (11:17 PM MT, Nov 30,
    2026; dk/tests/test_measure.py proves it on every string): the browser rounds a line's width UP to 1/64 px and
    the room's width DOWN to 1/64 px, and the line stays if it is no more than 1/64 px over. (Vollkorn Bold `New
    foes` at 16 pt with 0.03 em: 70.010, drawn as 70.015625, stays in 70 and breaks in 69.98.)"""
    return math.ceil(w * 64 - 1e-6) > math.floor(room * 64 + 1e-6) + 1


@functools.lru_cache(None)
def _styles():
    with open(STYLES_FILE, encoding='utf-8') as f: return json.load(f)


@functools.lru_cache(None)
def _rules():
    try:
        with open(os.path.join(ROOT, 'rules.json'), encoding='utf-8') as f: return json.load(f)
    except OSError: return {}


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
    hb = _hb(); face = _face(fam); font = hb.Font(face); font.scale = (face.upem * _FINE, face.upem * _FINE)
    font.set_variations({'wght': float(weight)})
    return font, face.upem * _FINE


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


WJ_TRACK = 1          # 1: the letter spacing is not added after a word joiner; 0: it is. Set by what Chromium does (dk/tests/test_joiner.py)


def _w(text, st, size, space_after=False):
    tr = st.get('tracking_em', 0) or 0
    return (_advance(text, st['font'], st['weight'], bool(tr), space_after) + (len(text) - text.count(WJ) * WJ_TRACK) * tr) * size


def width(text, style, size, weight=None, tracking_em=None):
    """Width in pt of the words set on one line (no wrapping). The letter spacing after the last letter is counted,
    as Chromium counts it."""
    return _w(_clean(text), _style(style, weight, tracking_em), size)


WJ = '\u2060'          # the word joiner: no width, no mark, and no line may end beside it. strings.fill puts one after a dash that a no-break
                       # space follows (`• –` + WJ + ` of 176`), for Chromium 159 ends a line after a hyphen or an en dash even where a no-break space
                       # follows (MEASURED by the text tools builder, 10:06 PM MT, Dec 1, 2026). The lead's mail of 10:22 PM MT, Dec 1, 2026, point 5.


def _breaks(t):
    """Places where a line may end: index i means the line may end before t[i]. MEASURED against Chromium 159 on
    every string of the text file and on made-up hard cases (dk/tests/test_measure.py): a line ends after a space;
    after a hyphen or an en dash (not when the hyphen starts a word and a figure follows, as in -5); after a
    question mark that a letter or figure follows; before and after an em dash. Not after a slash, a comma, a full
    stop, a colon or a semicolon inside a word."""
    out = []
    for i in range(1, len(t)):
        a, b = t[i - 1], t[i]
        if b == ' ' or a == '\u00a0': continue                      # never after a no-break space (glue_last puts one in)
        if a == WJ or b == WJ: continue                             # never beside a word joiner (the lead's mail of 10:22 PM MT, Dec 1, 2026, point 5)
        if a == ' ': out.append(i)
        elif a == '-' and not (b.isdigit() and (i < 2 or t[i - 2] in ' \u00a0')): out.append(i)
        elif b == '\u00a0' and a == '\u2014': continue            # an em dash holds on to a no-break space after it
        elif a == '\u2013' or a == '\u2014' or b == '\u2014': out.append(i)
        elif a == '?' and b.isalnum(): out.append(i)
    return out


def _wrap(t, st, size, width_pt): return [(l, w) for l, w, _e in _wrap_ends(t, st, size, width_pt)]


def _wrap_ends(t, st, size, width_pt):
    """-> [(line, width in pt, the index in t where the next line starts)] for cleaned text t. The breaker alone:
    what the browser does with these words and no help (proved against Chromium by dk/tests/test_measure.py)."""
    if not t: return [('', 0.0, 0)]
    out = []; start = 0; stops = _breaks(t) + [len(t)]
    while start < len(t):
        best = None
        for e in stops:
            if e <= start: continue
            ln = t[start:e].rstrip(' '); w = _w(ln, st, size, space_after=len(ln) < e - start)
            if best is None or not _over(w, width_pt): best = (e, ln, w)     # one word wider than the line stays whole and overflows
            if _over(w, width_pt): break
        out.append((best[1], best[2], best[0])); start = best[0]
    return out


NBSP = '\u00a0'
_DOTS = '\u2022\u00b7'; _SP = ' \u00a0'
_DOT = re.compile('([ \u00a0][\u2022\u00b7][ \u00a0])')          # the separator dot (P2C-50 (f), P2C-61 (g)): a bullet or a middle dot with a space or a no-break space each side


LONE_ABOVE = True          # the lead's ruling of 7:33 PM MT, Dec 1, 2026 (P2C-193): see _glue


def _one_word(line): line = line.strip(' '); return bool(line) and ' ' not in line and NBSP not in line


def _glue(t, st, size, width_pt):
    """G2R-13 point 41 for cleaned text t: a no-break space in place of the last space, where the last two words set
    on one line are no wider than width_pt. The browser then cannot leave the last word alone on the last line: it
    brings the word before it down too. Where the two are wider than the room the words are left as they are (a
    pair that cannot stand on one line would run out of its box). Words that all stand on one line are not changed
    by it, and a last line that holds two words or more already breaks the same with it or without.
    RULINGS-G2 P2C-114 (a), P2C-117 (a): two words joined by a no-break space count as two words for the last line.
    Where the last word already holds a no-break space (`3 quarters` of `run.result.survival_bonus`, the count
    `• 3 of 80` of `menu.store.achievement_task`) the words are left as they are: the last line then shows two
    words, which is all point 41 asks.
    The lead's ruling of 7:33 PM MT, Dec 1, 2026 (it goes into P2C-193; the count is P2C-191 (d)): words that the glue
    would set on three lines or more, with one word alone on the line above the last, are left as they are, and the
    lines fall as they fall (`of the game and` / `cannot be` / `resumed.`, not `cannot` alone in the middle). Words
    on two lines keep the glue: there it only chooses which line holds the one word, and it keeps the tail of a name
    whole (`Beat` / `Castellan Vane`). The lines counted are those of the words given here: a run between forced
    line ends. LONE_ABOVE = False gives the lines as they were before the ruling (for a proof; never for a picture)."""
    i = t.rfind(' ')
    if i < 0: return t
    if NBSP in t[i + 1:]: return t          # P2C-114 (a), P2C-117 (a)
    j = t.rfind(' ', 0, i); glued = t[:i] + NBSP + t[i + 1:]
    if t[i - 1] in '-\u2013\u2014':
        # a dash before the last space: a line may end after a hyphen or an en dash, so the glue alone would not hold.
        # A dash that stands by itself is not a word: the word before it comes down with it. A hyphen at the end of
        # a word (not seen in the plan's text) is left alone.
        if j < 0 or j != i - 2: return t
        glued = glued[:j] + NBSP + glued[j + 1:]; j = t.rfind(' ', 0, j)
    if _over(_w(glued[j + 1:], st, size), width_pt): return t
    if LONE_ABOVE:
        lw = _wrap(glued, st, size, width_pt)
        if len(lw) >= 3 and _one_word(lw[-2][0]): return t          # P2C-193: no hole in the middle of a longer paragraph
    return glued


def _lay(t, st, size, width_pt, pair_last=False):
    """The lines of cleaned text t as the game draws them: the breaker's, and RULINGS-G2 P2C-61 (g) on top of it: a
    line never begins or ends with the separator dot; where the wrap falls at it the dot is not drawn. The dot, with
    the space or no-break space on each side of it, gives way to a forced line end (U+000A), and the words after it
    are laid again from a new line. A dot that starts or ends the whole text is no separator and is left alone;
    words on one line are never touched. pair_last: G2R-13 point 41 on each run of lines between forced ends.
    -> (the words for the browser, [(line, width pt)]); a line keeps the no-break spaces of the words."""
    rows = []; rest = t
    while True:
        g = _glue(rest, st, size, width_pt) if pair_last else rest; cut = None
        if _DOT.search(rest):
            if pair_last:          # words with a dot that hold one line are left as they are: the glue's no-break space is kerned a little otherwise than a space, and at the room's edge it could push the dot to a new line
                one = _wrap(rest, st, size, width_pt)
                if len(one) == 1 and not _over(one[0][1], width_pt): rows.append(rest); break
            for _l, _w_, e in _wrap_ends(g, st, size, width_pt)[:-1]:
                if g[e - 1] != ' ': continue                    # the line ends after a hyphen or a dash, not at a space
                if e - 3 > 0 and g[e - 2] in _DOTS and g[e - 3] in _SP: cut = (e - 3, e); break                   # the line would end with the dot
                if e + 2 < len(g) and g[e] in _DOTS and g[e + 1] in _SP and e - 1 > 0: cut = (e - 1, e + 2); break      # the next line would begin with it
        if cut is None: rows.append(g); break
        head = rest[:cut[0]]; rows.append(_glue(head, st, size, width_pt) if pair_last else head); rest = rest[cut[1]:]
    return '\n'.join(rows), [lw for r in rows for lw in _wrap(r, st, size, width_pt)]


def glue_last(text, style, size, width_pt, weight=None, tracking_em=None):
    """G2R-13 point 41 (no last word alone on the last line of a centred paragraph): the words to give the browser.
    A no-break space (U+00A0) stands in place of the last space where the last two words fit the room together.
    Where the last word already holds a no-break space nothing is glued (P2C-114 (a), P2C-117 (a))."""
    return _glue(_clean(text), _style(style, weight, tracking_em), size, width_pt)


def sentence_break(text, style, size, width_pt, weight=None, tracking_em=None):
    """RULINGS-G2 G2R-13 Part 2, P2-57: a notice of two lines breaks at a sentence end where each part holds one
    line, at the sentence end nearest the middle where there is more than one; else the breaker's lines. The sentence
    ends are the string's own (a full stop, a question mark or an exclamation mark before a space); nothing is typed
    into a string or a key.
    RULINGS-G2 P2C-167 (c) (asked by the lessons writer, 3:16 PM MT, Dec 1, 2026): words that take three lines or
    more stand one sentence to a line where they have as many sentences as lines and each sentence holds one line
    of the room; then `lines` holds every sentence and `glued` breaks at every sentence end.
    -> None where the words hold on one line, take three lines or more and are not one sentence to a line, or no
       sentence end leaves two parts of one line each (then the breaker's lines stand: wrap()); else a dict:
       lines   [first line, second line] (or one line for each sentence)
       glued   ONE string for the browser: a no-break space (U+00A0) for every space but the one at the break, so
               the browser can break nowhere else (as glue_last does for point 41). wrap(glued, ...) gives `lines`.
               Where a separator dot follows the sentence end (P2C-61 (g)) the break is a line feed (U+000A) and
               the dot is left out of `lines` and of `glued`
       widths  [width of each line, pt]: the wider of the line drawn plain and drawn with the glue
       room    the narrowest whole pt of room that holds both lines
       by_width  True where the plain words, with no glue, break at that sentence end in a box `room` wide (with
               point 41's pairing on or off): then a layout that lays the words' box that wide gets the break with
               no key and no glue. False where no width does it (a short first sentence: the browser pulls words
               of the second up beside it); then only `glued` gives the break"""
    t = _clean(text); st = _style(style, weight, tracking_em)
    n = len(_lay(t, st, size, width_pt)[1])
    if n > 2: return _sentence_lines(t, st, style, size, width_pt, weight, tracking_em, n)
    if n != 2: return None
    best = None
    for m in re.finditer(r'[.?!]["\u201d\u2019)]?(?= )', t):
        a, b = t[:m.end()], t[m.end() + 1:]
        if not b: continue
        ga, gb = a.replace(' ', NBSP), b.replace(' ', NBSP); g = ga + ' ' + gb
        if len(b) > 2 and b[0] in _DOTS and b[1] in _SP: b = b[2:]; gb = gb[2:]          # P2C-61 (g): a separator dot after the sentence end is not drawn at the break (_lay makes it a forced line end)
        # the widths as drawn with the glue (the typeface kerns a no-break space a little otherwise than a space), and plain: both must hold
        wa = max(width(ga, style, size, weight, tracking_em), width(a, style, size, weight, tracking_em))
        wb = max(width(gb, style, size, weight, tracking_em), width(b, style, size, weight, tracking_em))
        if _over(wa, width_pt) or _over(wb, width_pt): continue
        g, got = _lay(g, st, size, width_pt); got = [l.replace(NBSP, ' ') for l, _ in got]
        if got != [_plain(a), _plain(b)]: continue          # a hyphen in the second part lets the browser pull a piece of it up: not this end
        if best is None or abs(wa - wb) < abs(best[2] - best[3]): best = (a, b, wa, wb, g)
    if best is None: return None
    a, b, wa, wb, g = best; room = math.ceil(max(wa, wb))
    if not _over(max(wa, wb), room - 1): room -= 1
    plain = [l.replace(NBSP, ' ') for l, _ in _lay(t, st, size, room)[1]] == [_plain(a), _plain(b)] and [l.replace(NBSP, ' ') for l, _ in _lay(t, st, size, room, True)[1]] == [_plain(a), _plain(b)]
    return dict(lines=[_plain(a), _plain(b)], glued=g, widths=[wa, wb], room=room, by_width=plain)


def _plain(s):
    """A line as the breaker gives it back: a no-break space the string itself carries (the game's name, the lead's mail
    of 9:12 PM MT, Dec 1, 2026) reads as a space, so a string that holds one still breaks at its sentence ends."""
    return s.replace(NBSP, ' ')


def _sentence_lines(t, st, style, size, width_pt, weight, tracking_em, n):
    """sentence_break for words on n lines, three or more (RULINGS-G2 P2C-167 (c)): one sentence to a line, where the
    words are n sentences and each holds one line of the room; else None. The dict is sentence_break's."""
    parts = []; i = 0
    for m in re.finditer(r'[.?!]["\u201d\u2019)]?(?= )', t): parts.append(t[i:m.end()]); i = m.end() + 1
    if i < len(t): parts.append(t[i:])
    if len(parts) != n: return None
    g = ' '.join(p.replace(' ', NBSP) for p in parts)
    parts = [p[2:] if len(p) > 2 and p[0] in _DOTS and p[1] in _SP else p for p in parts]          # P2C-61 (g): a separator dot after a sentence end is not drawn at the break (_lay makes it a forced line end)
    ws = [max(width(p.replace(' ', NBSP), style, size, weight, tracking_em), width(p, style, size, weight, tracking_em)) for p in parts]
    if any(_over(w, width_pt) for w in ws): return None
    g, got = _lay(g, st, size, width_pt)
    lines = [_plain(p) for p in parts]
    if [l.replace(NBSP, ' ') for l, _ in got] != lines: return None          # a hyphen inside a sentence lets the browser pull a piece of it up
    room = math.ceil(max(ws))
    if not _over(max(ws), room - 1): room -= 1
    plain = all([l.replace(NBSP, ' ') for l, _ in _lay(t, st, size, room, pl)[1]] == lines for pl in (False, True))
    return dict(lines=lines, glued=g, widths=ws, room=room, by_width=plain)


_SENT = re.compile(r'[.?!]["\u201d\u2019)]?(?= )')


# The little words a line does not end on, where a way without it holds (the line rule). The lead's mail of 1:16 AM MT, Dec 2, 2026,
# point 2 (g) (PROPOSAL of Project Planner): the articles, the three joining words, and the prepositions of up to three letters.
# `with`, `from`, `up`, `off`, `out` stay out. `in` and `on` can close a phrase: where a turn tears one from its verb the cure is
# a joiner in the text file, not a case here.
LITTLE = frozenset(('a', 'an', 'the', 'and', 'or', 'but', 'of', 'to', 'at', 'in', 'on', 'by', 'for'))
_SENT_END = re.compile(r'[.?!]["\u201d\u2019)]?$')
_NAME_END = re.compile(r'[.?!,;:]["\u201d\u2019)]?$')          # PROPOSAL of the text tools builder, 1:30 AM MT, Dec 2, 2026: a word that ends on a comma, a semicolon or a colon closes a name as a sentence end does (`Dread Gold-Thief on a Sand Strider,` / `Phase 3 of 3` parts no name)


def ends_little(line):
    """Does this line end on a little word (LITTLE: the word alone, in any case)? A little word that a no-break space joins to the word before it
    (`carry on` in `run.ctrl.lost_body`) is one with that word and ends no line as a little word: the lead's mail of 1:52 AM MT, Dec 2, 2026, point 4."""
    w = line.split(' ')[-1]
    return NBSP not in w and w.replace(WJ, '').lower() in LITTLE


def little_ends(lines, text=None):
    """For each line but the last: does it end on a little word? The lines of broken() hold plain spaces, so with `text` (the words as the strings
    hold them, their no-break spaces in them) a little word that a no-break space joins to the word before it is not counted (ends_little)."""
    out = [ends_little(l) for l in lines[:-1]]
    if text and NBSP in text and any(out):
        cut = '[ \n' + NBSP + ']'; words = re.split(cut, text); seps = re.findall(cut, text)          # seps[i] stands before words[i + 1]
        if [w for l in lines for w in re.split(cut, l)] == words:
            i = 0
            for n, l in enumerate(lines[:-1]):
                i += len(re.split(cut, l))
                if out[n] and i >= 2 and seps[i - 2] == NBSP: out[n] = False
    return out


def parts_name(line, nxt):
    """Does the line end between two words that both begin with a capital letter (a name parted)? Not where the line ends
    a sentence or on a comma, a semicolon or a colon (_NAME_END)."""
    up = lambda q: next((c for c in q if c.isalnum()), '').isupper()
    a = re.split('[ ' + NBSP + ']', line)[-1]; b = re.split('[ ' + NBSP + ']', nxt)[0]
    return up(a) and up(b) and not _NAME_END.search(a)


_CAT = []


def _cat_names():
    """One pattern for every name of the catalogue of two words or more (strings.names), the longest first."""
    if not _CAT:
        try: from dk import strings as _s
        except ImportError: import strings as _s
        ns = set()
        for i in _s.names.ids():
            n = str(_s.names.name(i) or '').replace(NBSP, ' ').strip()
            if ' ' in n: ns.add(n)
        _CAT.append(re.compile('(?<![A-Za-z0-9])(?:' + '|'.join(re.escape(n) for n in sorted(ns, key=lambda n: (-len(n), n))) + ')(?![A-Za-z0-9])') if ns else None)
    return _CAT[0]


def _name_cuts(tok):
    """tok: the words, split at plain blanks. -> (two, whole): for each word i, would a line that begins with it part a name?
    two: the words i-1 and i both begin with a capital letter, and word i-1 does not end a sentence or end on a comma, a
    semicolon or a colon (the lead's mail of 1:52 AM MT, Dec 2, 2026, point 2: one meaning wherever the capital line is asked).
    whole: two, or the words i-1 and i both stand inside one name of the catalogue as it stands in the text, little words
    and commas and all (the same mail, point 3: `Horn of the Long Winter`, `Black and white dye, quartered`)."""
    k = len(tok); up = [next((c for c in x if c.isalnum()), '').isupper() for x in tok]
    two = [i > 0 and up[i - 1] and up[i] and not _NAME_END.search(tok[i - 1]) for i in range(k)]
    whole = list(two); pat = _cat_names()
    if pat is not None and k > 1:
        tk = [x.replace(WJ, '') for x in tok]          # a word joiner inside a name (_whole_hyphens) does not hide the name
        flat = ' '.join(tk).replace(NBSP, ' '); at = []; c = 0
        for i, x in enumerate(tk): at += [i] * (len(x) + 1); c += len(x) + 1
        for mt in pat.finditer(flat):
            for i in range(at[mt.start()] + 1, at[mt.end() - 1] + 1): whole[i] = True
    return two, whole


_HYPH = []


def _whole_hyphens(t):
    """t with a word joiner (WJ) after each hyphen that stands between two letters inside a name of the catalogue
    (strings.names: `Fox Plunder-Rider`, `Gold-Thief on a Sand Strider`), so that no line ends inside that word.
    The lead's mail of 3:05 AM MT, Dec 2, 2026, point 7: "a hyphened word of a name stays whole where the name has a space
    to break at". broken() takes these words only where they keep the count of lines and every line stays inside the room."""
    if '-' not in t: return t
    if not _HYPH:
        try: from dk import strings as _s
        except ImportError: import strings as _s
        ns = {str(_s.names.name(i) or '').replace(NBSP, ' ').strip() for i in _s.names.ids()}; ns = {n for n in ns if re.search(r'[A-Za-z]-[A-Za-z]', n)}
        _HYPH.append(re.compile('(?<![A-Za-z0-9])(?:' + '|'.join(re.escape(n) for n in sorted(ns, key=lambda n: (-len(n), n))) + ')(?![A-Za-z0-9])') if ns else None)
    if _HYPH[0] is None: return t
    out = []; i = 0
    for mt in _HYPH[0].finditer(t.replace(NBSP, ' ')):
        out.append(t[i:mt.start()]); out.append(re.sub(r'(?<=[A-Za-z])-(?=[A-Za-z])', '-' + WJ, t[mt.start():mt.end()])); i = mt.end()
    return ''.join(out) + t[i:]


def name_ends(lines):
    """For each line but the last: does it end inside a name (_name_cuts, the whole meaning)?"""
    tok = ' '.join(l.replace(NBSP, ' ') for l in lines).split(' '); whole = _name_cuts(tok)[1]; out = []; i = 0
    for l in lines[:-1]: i += len(l.replace(NBSP, ' ').split(' ')); out.append(i < len(tok) and whole[i])
    return out


def _trials(two, whole, with_none):
    """The order of the trials (the lead's mails of 1:16 and 1:52 AM MT, Dec 2, 2026): the whole names with the line rule; the
    whole names alone; then as before: two capitals with the line rule; two capitals alone; the line rule alone; neither."""
    out = [(whole, True), (whole, False)] if whole != two else []
    return out + [(two, True), (two, False), (None, True)] + ([(None, False)] if with_none else [])


def _turn(p, st, size, width_pt, pair_last=False):
    """The line rule and the capital line for words that keep the breaker's lines (the lead's mail of 1:16 AM MT, Dec 2, 2026,
    point 2 (b) to (f); PROPOSALS of Project Planner): a text of one sentence, or a part the even break does not turn.
    p: the cleaned words between two forced line ends. -> None (the breaker's lines stand), or (the words for the browser with
    a line feed at each line end, [(line, width pt)]), as _even gives them.
    The lines are turned only where a line of the breaker's ends on a little word (LITTLE) or between two words that both
    begin with a capital letter (not after a sentence end, a comma, a semicolon or a colon). The count of lines is kept and every line stays inside the room.
    No even break: of the ways that hold, the one that moves the fewest words to another line; of equals, the one whose
    first moved word stands earliest. No way leaves one word alone on a line, unless the breaker's own lines have that
    line (two words a no-break space joins count as two, P2C-114 (a)). The ways are tried in the order of _trials: a
    name of the catalogue kept whole with the line rule, then alone; then two capitals with the line rule, then alone;
    then the line rule alone (the lead's mail of 1:52 AM MT, Dec 2, 2026, points 1 to 3). In the trial of two capitals alone no new
    line ends on a little word inside a name of the catalogue (`Horn of the` / `Long Winter`: the lead's mail of 3:05 AM MT,
    Dec 2, 2026, point 1; a turn adds no fault that was not there). Where none holds, or the way found is the
    breaker's own, the breaker's lines stand (None). The pairing of the last two words stands: a last line of one word
    is no way unless the breaker has it.
    None also where the words hold a separator dot (P2C-61 (g) has laid them), where a line of the breaker's ends after
    a hyphen or a dash inside a word (the line ends here are plain blanks only), and where every word begins with a
    capital letter (a text in capitals is left to the breaker)."""
    if _DOT.search(p): return None
    words, base = _lay(p, st, size, width_pt, pair_last); m = len(base)
    if m < 2 or '\n' in words: return None
    tok = p.split(' '); k = len(tok); plain = lambda s: s.replace(NBSP, ' ')
    s0 = []; i = 0
    for l, _ in base:          # where each line of the breaker's starts, in words
        s0.append(i); acc = ''; want = plain(l)
        while i < k and len(acc) < len(want): acc = (acc + ' ' if acc else '') + plain(tok[i]); i += 1
        if acc != want: return None
    if i != k: return None
    up = [next((c for c in x if c.isalnum()), '').isupper() for x in tok]
    if all(up): return None
    two, cap = _name_cuts(tok)          # cap: a line that begins with word i parts a name (the whole meaning)
    lit = [i > 0 and ends_little(tok[i - 1]) for i in range(k)]                                          # a line that begins with word i follows a little word
    if not any(cap[a] or lit[a] for a in s0[1:]): return None
    own = set(zip(s0, s0[1:] + [k])); line0 = [0] * k
    for j, (a, b) in enumerate(sorted(own)):
        for i in range(a, b): line0[i] = j
    W = {}
    def w(a, b):
        if (a, b) not in W: W[(a, b)] = _w(' '.join(tok[a:b]), st, size)
        return W[(a, b)]
    ok = lambda a, b: (a, b) in own or ((b - a >= 2 or NBSP in tok[a]) and not _over(w(a, b), width_pt))
    INF = (float('inf'), float('inf'), ())
    def fewest(shut):          # the way on m lines that moves the fewest words, then the earliest first moved word -> the line starts, or None
        dp = [[INF] * (k + 1) for _ in range(m + 1)]; dp[0][0] = (0, k, ())
        for j in range(1, m + 1):
            for b in range(j, k + 1):
                for a in range(j - 1, b):
                    if dp[j - 1][a] is INF or shut[a] or not ok(a, b): continue
                    mv = [i for i in range(a, b) if line0[i] != j - 1]; c0, f0, st0 = dp[j - 1][a]
                    c = (c0 + len(mv), min(f0, mv[0]) if mv else f0, st0 + (a,))
                    if c < dp[j][b]: dp[j][b] = c
        return None if dp[m][k] is INF else list(dp[m][k][2])
    got = None
    for names, little in _trials(two, cap, False):
        inside = names is two and not little          # the lead's mail of 3:05 AM MT, Dec 2, 2026, point 1: a turn made for a name alone ends no new line on a little word of a name of the catalogue
        got = fewest([bool(names and names[i]) or (little and lit[i]) or (inside and cap[i] and lit[i] and i not in s0) for i in range(k)])
        if got: break
    if got is None or got == s0: return None
    starts = got + [k]; lines = [' '.join(tok[a:b]) for a, b in zip(starts, starts[1:])]
    if any((a, b) not in own and (len(_wrap(l, st, size, width_pt)) != 1 or _over(w(a, b), width_pt)) for l, a, b in zip(lines, starts, starts[1:])): return None          # a line of the breaker's own may be wider than the room (one long word): it stands as it stood
    return '\n'.join(lines), [(l, w(a, b)) for l, a, b in zip(lines, starts, starts[1:])]


def _even(p, st, size, width_pt, pair_last=False):
    """One sentence that takes two lines or more, broken evenly inside its own count of lines (the lead's mail of 10:22 PM MT,
    Dec 1, 2026, point 6: `Update the game, or export` / `the code to keep it.`, not `... the code to` / `keep it.`).
    p: the cleaned words between two forced line ends. -> None (the breaker's lines stand), or (the words for the browser with
    a line feed at each new line end, [(line, width pt)]).
    None where p holds a sentence end inside it (more than one sentence: left to the breaker), a separator dot at a line end
    (P2C-61 (g) has laid it), one line, or where the even lines are the breaker's own. The line ends are plain blanks only
    (never a no-break space, never after a hyphen or a dash, never beside a separator dot). Of all ways to set the words on
    that count of lines with no line wider than the room and no line of one word alone: the one whose widest line is
    narrowest; among those the one whose lines differ least (the least sum of squares of the widths).
    The lead's mail of 10:39 PM MT, Dec 1, 2026: a line never ends between two words that both begin with a capital letter,
    where another way holds (a name stays whole: `Uses Knight's Lance` / `at rank 5.`, not `Uses Knight's` / `Lance at rank 5.`);
    where none holds, the ways are tried without this line. Words that all begin with a capital letter (a text in capitals)
    are left to the breaker.
    The line rule (PROPOSAL of Project Planner, the lead's mails of 10:39 PM MT, Dec 1, 2026 and 1:16 AM MT, Dec 2, 2026; P2C-193 (bj)):
    a line does not end on a little word (LITTLE, the word alone, in any case) where a way without it holds. The two lines
    are tried in this order (PROPOSAL of the text tools builder: a name parted is worse than a line that ends on a little
    word): both; the capital line alone; the line rule alone; neither.
    The lead's mail of 1:52 AM MT, Dec 2, 2026, points 2 and 3 (PROPOSALS of Project Planner): a word that ends on a comma, a
    semicolon or a colon closes a name; a name of the catalogue is one name with the little words inside it, and is
    tried whole first (_name_cuts, _trials); where no way keeps it whole the order above stands, as it stood in the frozen
    code (`Uses Horn of the` / `Long Winter at rank 5.`: two capitals are not parted to mend the `the`). The lead's mail of
    3:05 AM MT, Dec 2, 2026, point 1, speaks of a turn of the breaker's lines and is built in _turn alone."""
    if _SENT.search(p) or _DOT.search(p): return None
    words, base = _lay(p, st, size, width_pt, pair_last); m = len(base)
    if m < 2 or '\n' in words: return None
    tok = p.split(' '); k = len(tok)
    if k < 2 * m: return None
    W = {}
    def w(a, b):          # the line of words a..b-1, drawn alone (a forced end follows it, or the text's end)
        if (a, b) not in W: W[(a, b)] = _w(' '.join(tok[a:b]), st, size)
        return W[(a, b)]
    two = lambda a, b: b - a >= 2 or NBSP in tok[a]          # no line of one word alone (two words joined by a no-break space count as two, P2C-114 (a))
    INF = float('inf')
    up = [next((c for c in x if c.isalnum()), '').isupper() for x in tok]          # the word begins with a capital letter
    if all(up): return None
    low = [ends_little(x) for x in tok]          # the word is one of the little words a line does not end on (not one a no-break space joins to the word before it)
    two_, whole_ = _name_cuts(tok)
    for names, little in _trials(two_, whole_, True):
        got = _even_ways(tok, m, w, two, width_pt, [i > 0 and (bool(names and names[i]) or (little and low[i - 1])) for i in range(k)])
        if got: break
    if got is None: return None
    starts = got + [k]; lines = [' '.join(tok[a:b]) for a, b in zip(starts, starts[1:])]
    if [l.replace(NBSP, ' ') for l in lines] == [l.replace(NBSP, ' ') for l, _ in base]: return None
    lw = [(l, w(a, b)) for l, a, b in zip(lines, starts, starts[1:])]
    if any(len(_wrap(l, st, size, width_pt)) != 1 for l in lines): return None
    return '\n'.join(lines), lw


def _even_ways(tok, m, w, two, width_pt, shut):
    """The line starts of the evenest way to set the words tok on m lines (see _even), or None where no way holds.
    shut[i]: no line may begin with word i (a line end between two words that both begin with a capital letter, or after
    a little word)."""
    k = len(tok); INF = float('inf')
    def best(cap, cost):          # the least sum of cost over the lines, each line no wider than cap -> (sum, the line starts) or None
        dp = [[(INF, None)] * (k + 1) for _ in range(m + 1)]; dp[0][0] = (0.0, None)
        for j in range(1, m + 1):
            for b in range(1, k + 1):
                for a in range(j - 1, b):
                    if dp[j - 1][a][0] == INF or not two(a, b) or shut[a]: continue
                    x = w(a, b)
                    if _over(x, cap): continue
                    c = dp[j - 1][a][0] + cost(x)
                    if c < dp[j][b][0] - 1e-9: dp[j][b] = (c, a)
        if dp[m][k][0] == INF: return None
        cuts = []; b = k
        for j in range(m, 0, -1): a = dp[j][b][1]; cuts.append(a); b = a
        return dp[m][k][0], cuts[::-1]
    if best(width_pt, lambda x: 0.0) is None: return None
    caps = sorted({w(a, b) for a in range(k) for b in range(a + 1, k + 1) if not _over(w(a, b), width_pt)})
    lo, hi = 0, len(caps) - 1          # the narrowest widest line: the least cap that still holds the words on m lines
    while lo < hi:
        mid = (lo + hi) // 2
        if best(caps[mid], lambda x: 0.0) is None: lo = mid + 1
        else: hi = mid
    got = best(caps[lo], lambda x: x * x)
    return got[1] if got else None


_SL = []


def _marked(t):
    """Do the words t carry the mark of strings.sentence_lines()?"""
    if not _SL:
        try: from dk import strings as _s
        except ImportError: import strings as _s
        _SL.append(_s.sentence_lines())
    return t.replace(NBSP, ' ').replace(WJ, '') in _SL[0]


def by_sentence(text, style, size, width_pt, weight=None, tracking_em=None, pair_last=False, max_lines=None, even=None):
    """The sentence-end break for words on any count of lines (PROPOSAL of Project Planner, ruled in the lead's mail of
    9:43 PM MT, Dec 1, 2026): "a break at a sentence's end is taken where the text keeps its count of lines, or where
    its box gives one line more and the balanced break would part a sentence's first word from the rest; else the
    balanced break stands."
    The words stay the string's own: a forced line end (U+000A) stands for the space after a sentence end, and each
    part between forced ends is laid as any words are (_lay: the breaker, point 41's pairing where pair_last, the
    separator dot of P2C-61 (g); a dot right after the forced end is not drawn).
    (a) the count kept: of the sets of sentence ends whose forced ends leave the count of lines as the breaker's and no
        line wider than the room, the one with the most ends; among those the one whose widest line is narrowest.
    (b) one line more: only where (a) gives nothing, max_lines says the box holds one line more, and a line of the
        breaker's ends with the first word of a sentence that goes on: a forced end before each such sentence, taken
        where that makes exactly one line more and no line wider than the room.
    even (the lead's mail of 10:22 PM MT, Dec 1, 2026, point 6; switch rules.json "sentence_even": true, None reads it): where a
        sentence-end break is taken, a sentence that then takes two lines or more is broken evenly inside its own count of
        lines (_even), with a forced line end at each of its line ends; the count of lines of the text does not change.
    marked (the lead's mail of 3:05 AM MT, Dec 2, 2026, point 6; one key, `run.teach.first_chest`, by a mark in the text file's
        row, strings.sentence_lines()): "a text of sentences that does not hold one sentence a line starts each sentence on a
        new line and breaks inside by the line rule" (`Skip the show` / `any time.` / `The reward` / `is the same.`). Tried
        first, and taken where it makes more lines than the breaker's, no more than max_lines (the box's own `lines`,
        line_cap(); PROPOSAL of the text tools builder: without that room the breaker's lines stand) and no line wider than the room.
    -> None (the breaker's lines stand), or a dict: words (ONE string for the browser, line feeds at the forced
       ends), lines [(line, width pt)], more (0 or 1), ends (how many sentence ends carry a forced end)."""
    import itertools
    t = _clean(text); st = _style(style, weight, tracking_em)
    base = [l.replace(NBSP, ' ') for l, _ in _lay(t, st, size, width_pt, pair_last)[1]]; n = len(base)
    ends = [m.end() for m in _SENT.finditer(t) if t[m.end() + 1:]]
    if n < 2 or not ends: return None
    def lay(sub, even=False):
        parts = []; i = 0
        for e in sub: parts.append(t[i:e]); i = e + 1
        parts.append(t[i:])
        parts = [p[2:] if len(p) > 2 and p[0] in _DOTS and p[1] in _SP else p for p in parts]          # P2C-61 (g)
        outs = [((_even(p, st, size, width_pt, pair_last) or _turn(p, st, size, width_pt, pair_last)) if even else None) or _lay(p, st, size, width_pt, pair_last) for p in parts]          # _turn: the lead's mail of 1:16 AM MT, Dec 2, 2026, point 2 (b)
        return '\n'.join(o[0] for o in outs), [lw for o in outs for lw in o[1]]
    even = bool(_rules().get('sentence_even')) if even is None else even
    fits = lambda ls: not any(_over(w, width_pt) for _, w in ls)
    if max_lines is not None and _marked(t):          # the lead's mail of 3:05 AM MT, Dec 2, 2026, point 6 (see the docstring)
        g, ls = lay(ends, even)
        if n < len(ls) <= max_lines and fits(ls): return dict(words=g, lines=ls, more=len(ls) - n, ends=len(ends))
    for k in range(min(len(ends), n - 1), 0, -1):
        best = None
        for sub in itertools.combinations(ends, k):
            g, ls = lay(sub)
            if len(ls) == n and fits(ls) and (best is None or max(w for _, w in ls) < best[0][0] - 1e-9): best = ((max(w for _, w in ls), sub), g, ls)
        if best:
            if even: _b, g, ls = best; g, ls = lay(_b[1], True); assert len(ls) == n and fits(ls); best = (0, g, ls)
            return dict(words=best[1], lines=best[2], more=0, ends=k)
    if max_lines is None or n + 1 > max_lines: return None
    # the sentence ends the breaker's lines part from their sentence: a line (not the last) that ends with the first word of a sentence that goes on
    parted = []
    for i in range(n - 1):
        w = base[i].split(' ')
        if len(w) >= 2 and re.search(r'[.?!]["\u201d\u2019)]?$', w[-2]) and not re.search(r'[.?!]["\u201d\u2019)]?$', w[-1]):
            k = len(_SENT.findall(' '.join(base[:i + 1]) + ' '))          # that sentence end is the k-th of the text
            if 0 < k <= len(ends): parted.append(ends[k - 1])
    if not parted: return None
    g, ls = lay(sorted(set(parted)))
    if len(ls) == n + 1 and fits(ls):
        if even: g, ls = lay(sorted(set(parted)), True); assert len(ls) == n + 1 and fits(ls)
        return dict(words=g, lines=ls, more=1, ends=len(set(parted)))
    return None


def line_cap(lines, how, rules=None, room_h=None, line_h=None):
    """The most lines a text may take by the line more of by_sentence() -> an int, or None for no line more.
    The lead's mail of 9:58 PM MT, Dec 1, 2026: only a text laid with the "break" key 'sentence' may take the line more,
    and it takes it up to its `lines`. `how` is the element's own "break" key (not the default of "sentence_first");
    `lines` is the element's `lines` (the library, before the element is made: the most lines the text may take there).
    Switch: rules.json "sentence_line_more": true; without it None. The library, the tool and the lint call this one
    function, so they agree by construction. Pass the answer to broken(..., max_lines=).
    room_h, line_h (asked by the compose tool builder, 10:25 PM MT, Dec 1, 2026; MEASURED by him: four live layouts carry
    `lines` 5 or 6 on a box two lines tall and the line more ran out of it): the height in pt of the text's room and of one
    line; where both are given the cap is no more than the lines that room holds, int((room_h + 0.5) // line_h)."""
    rules = _rules() if rules is None else rules
    if not (how == 'sentence' and lines and rules.get('sentence_line_more')): return None
    cap = int(lines)
    if room_h is not None and line_h: cap = min(cap, int((room_h + 0.5) // line_h))
    return cap


def broken(text, style, size, width_pt, how, hl=None, weight=None, tracking_em=None, pair_last=False, max_lines=None, even=None):
    """A text element's "break" key, one place for the tool and the lint (so they agree by construction).
    how 'sentence' (P2-57; P2C-167 (c) for three lines or more): sentence_break(); where it gives None the breaker's lines stand.
    how 'hl' (P2C-31, asked by the lessons writer, 2:07 AM MT, Dec 1, 2026): a forced line end before the element's
        `hl` words where they end the text (the found line: the sentence, then the weapon's name alone on the last
        line). The words before it break by the breaker (with point 41's pairing where pair_last); the `hl` words
        break by the breaker too if they are wider than the room. Where no `hl` word ends the text: the breaker's.
    how 'dot' (RULINGS-G2 P2C-50 (f); the name agreed with the compose tool builder, 3:55 AM MT, Dec 1, 2026): a line
        ends at the separator dot and the dot is not drawn there. The dot is U+2022 or U+00B7 with one space or
        no-break space each side. Where the whole text holds one line of the room it is left untouched, dot and all. Else the parts
        between dots are set like words: a line takes each next part, with its dot, while the line still holds the
        room; where the next part does not hold, the dot and its two spaces give way to a forced line end. A part
        wider than the room breaks by the breaker (with point 41's pairing where pair_last). No dot: the breaker's.
    how None, or any other word: the breaker's lines.
    how 'sentence', more (the lead's mails of 9:31 and 9:43 PM MT, Dec 1, 2026): where sentence_break() gives None, by_sentence():
        a break at a sentence's end is taken where the text keeps its count of lines, or, where the box gives one line more
        (max_lines: the most lines the box holds; None: no line more) and the breaker's lines part a sentence's first word
        from the rest, with that one line more; else the breaker's lines stand. rules.json "sentence_first": true makes
        'sentence' the `how` of every text that names no "break" (the tool and the lint read the same key).
        The line more is bounded (the lead's mail of 9:58 PM MT, Dec 1, 2026): only a text that carries the "break" key
        'sentence' may take it, up to its own `lines`; a text that is 'sentence' by the default alone keeps its count of
        lines. line_cap() gives that max_lines to the library, the tool and the lint alike. Switch: rules.json
        "sentence_line_more": true.
        The even break (the lead's mail of 10:22 PM MT, Dec 1, 2026, point 6; switch rules.json "sentence_even": true): where a
        sentence-end break is taken, a sentence that then takes two lines or more is broken evenly inside its own count of lines
        (_even), by forced line ends; the text's count of lines does not change. `even` is the caller's own value of that
        switch (the lead's mail of 11:07 PM MT, Dec 1, 2026, a PROPOSAL of the compose tool builder; P2C-193 (bj)): the tool and
        the lint pass the rules they read; None reads the rules.json beside the tools, as before.
        The line rule and the capital line (the lead's mail of 1:16 AM MT, Dec 2, 2026, point 2) ride with the same switch and
        reach every text of how 'sentence' on two lines or more: inside the even break (_even), and where the breaker's
        lines are kept (_turn: a part the even break does not turn, and a text with no sentence-end break). `even=False`
        turns the even break and both lines off together.
        A hyphened word of a name (the lead's mail of 3:05 AM MT, Dec 2, 2026, point 7; rides with the same switch): where a
        name of the catalogue holds a hyphen between two letters (`Fox Plunder-Rider`), the words are tried with a word
        joiner after that hyphen (_whole_hyphens), and taken where the lines then differ, the count of lines is kept and
        no line is wider than the room (`Fox` / `Plunder-Rider got away.`, not `Fox Plunder-` / `Rider got away.`); else
        the words stand as they stood. The lines given back hold no word joiner; the words for the browser do.
        The first word of the name may then stand alone on its line (`Dread` / `Siege-Breaker Ogre`), which no other turn
        allows. Switch (PROPOSAL of the text tools builder): rules.json "hyphen_whole": false, read beside the tools, leaves
        the hyphened word to the breaker; a rules.json without the key keeps it whole.
    In every case RULINGS-G2 P2C-61 (g) holds, for every string: a line never begins or ends with the separator dot;
        where the wrap falls at it the dot, with the space each side of it, gives way to a forced line end (_lay).
        So the tool calls this for every text that may wrap, with how=None where the layout names no "break".
    -> (the words for the browser, [(line, width pt)]). In the words a no-break space (U+00A0) is glue and a line
       feed (U+000A) is a forced line end: the tool writes it as <br>."""
    t = _clean(text); args = (style, size, width_pt, how, hl, weight, tracking_em, pair_last, max_lines, even)
    r = _broken(t, *args)
    if how == 'sentence' and '-' in t and (bool(_rules().get('sentence_even')) if even is None else even) and _rules().get('hyphen_whole', True):          # the lead's mail of 3:05 AM MT, Dec 2, 2026, point 7
        t2 = _whole_hyphens(t)
        if t2 != t:
            r2 = _broken(t2, *args); l2 = [(l.replace(WJ, ''), w) for l, w in r2[1]]
            if len(l2) == len(r[1]) and [l for l, _ in l2] != [l for l, _ in r[1]] and not any(_over(w, width_pt) for _, w in l2): return r2[0], l2
    return r


def _broken(t, style, size, width_pt, how, hl, weight, tracking_em, pair_last, max_lines, even):
    """broken() for the cleaned words t, as they stand."""
    st = _style(style, weight, tracking_em); kw = dict(weight=weight, tracking_em=tracking_em)
    plain = lambda r: (r[0], [(l.replace(NBSP, ' '), w) for l, w in r[1]])
    if how == 'sentence':
        sb = sentence_break(t, style, size, width_pt, **kw)
        # the glue's line feed (a separator dot after the sentence end, P2C-61 (g)) is a forced line end: each part is laid alone, so a line
        # never holds a line feed (found 9:34 PM MT, Dec 1, 2026: the two parts came back as one line, their widths summed)
        if sb: return sb['glued'], [(l.replace(NBSP, ' '), w) for r in sb['glued'].split('\n') for l, w in _wrap(r, st, size, width_pt)]
        bs = by_sentence(t, style, size, width_pt, pair_last=pair_last, max_lines=max_lines, even=even, **kw)
        if bs: return bs['words'], [(l.replace(NBSP, ' '), w) for l, w in bs['lines']]
        if bool(_rules().get('sentence_even')) if even is None else even:          # the line rule reaches every text on two lines or more (the lead's mail of 1:16 AM MT, Dec 2, 2026, point 2); it rides with the switch of the even break
            tr = _turn(t, st, size, width_pt, pair_last)
            if tr: return plain(tr)
    elif how == 'hl':
        tail = next((h for h in sorted((_clean(str(x)) for x in (hl or [])), key=len, reverse=True) if h and t.endswith(' ' + h)), None)
        if tail:
            a = plain(_lay(t[:-len(tail) - 1], st, size, width_pt, pair_last)); b = plain(_lay(tail, st, size, width_pt))
            return a[0] + '\n' + b[0], a[1] + b[1]
    elif how == 'dot':
        bits = _DOT.split(t)                       # part, dot, part, dot, part
        one = _wrap(t, st, size, width_pt)
        if len(bits) > 1 and (len(one) > 1 or _over(one[0][1], width_pt)):
            rows = [bits[0]]
            for sep, part in zip(bits[1::2], bits[2::2]):
                cand = rows[-1] + sep + part; cw = _wrap(cand, st, size, width_pt)
                if len(cw) == 1 and not _over(cw[0][1], width_pt): rows[-1] = cand
                else: rows.append(part)
            rows = [_glue(r, st, size, width_pt) if pair_last else r for r in rows]
            return '\n'.join(rows), [(l.replace(NBSP, ' '), w) for r in rows for l, w in _wrap(r, st, size, width_pt)]
    return plain(_lay(t, st, size, width_pt, pair_last))


def _wrapped(text, style, size, width_pt, weight, tracking_em, pair_last):
    t = _clean(text); st = _style(style, weight, tracking_em)          # P2C-61 (g) is in _lay: every public measure gives the lines the game draws
    if pair_last: return [(l.replace(NBSP, ' '), w) for l, w in _lay(t, st, size, width_pt, True)[1]]
    return _lay(t, st, size, width_pt)[1]


def wrap(text, style, size, width_pt, weight=None, tracking_em=None, pair_last=False):
    """The lines the browser makes of these words in a box width_pt wide. Greedy; spaces at a line end hang.
    pair_last=True: broken as G2R-13 point 41 asks of a centred paragraph (see glue_last)."""
    return [l for l, _ in _wrapped(text, style, size, width_pt, weight, tracking_em, pair_last)]


def line_widths(text, style, size, width_pt, weight=None, tracking_em=None, pair_last=False):
    """The width in pt of each wrapped line, as the browser draws it."""
    return [w for _, w in _wrapped(text, style, size, width_pt, weight, tracking_em, pair_last)]


def flow(items, style, size, width_pt, gap_pt):
    """Whole items (tags) set side by side with gap_pt between them, wrapping to a new row when the next does not
    fit. An item is never broken. -> list of rows, each a list of items."""
    rows = [[]]; x = 0.0
    for it in items:
        w = width(it, style, size)
        if rows[-1] and _over(x + gap_pt + w, width_pt): rows.append([]); x = 0.0
        x += (gap_pt if rows[-1] else 0) + w; rows[-1].append(it)
    return rows


def lines(text, style, size, width_pt, weight=None, tracking_em=None, pair_last=False): return len(wrap(text, style, size, width_pt, weight, tracking_em, pair_last))


def widest(text, style, size, width_pt, weight=None, tracking_em=None, pair_last=False):
    return max(line_widths(text, style, size, width_pt, weight, tracking_em, pair_last))


def fit(text, style, size, width_pt, lines=1, weight=None, tracking_em=None, pair_last=False):
    """True if the words fit in at most `lines` lines of width_pt, with no line wider than width_pt."""
    w = line_widths(text, style, size, width_pt, weight, tracking_em, pair_last)
    return len(w) <= lines and not any(_over(x, width_pt) for x in w)


def height(n_lines, size, line_height=1.2): return n_lines * size * line_height


def cap_height(style, size):
    t, _ = _tt(_style(style)['font']); return t['OS/2'].sCapHeight * size / t['head'].unitsPerEm


def missing(text, style):
    """Characters the style's font does not hold. Chromium would draw them in another face, so the measure of a
    string with such a character is not to be trusted."""
    _, cmap = _tt(_style(style)['font']); return sorted({c for c in _clean(text) if ord(c) not in cmap and c != WJ})          # the word joiner draws nothing in any face


# ---------------------------------------------------------------------------------------------- --fit-all

def face_of(style):
    """The face a style is set in, in words, read from styles.json: 'Vollkorn 700' or 'Vollkorn 700, letter spacing 0.02 em'."""
    st = _style(style); f = _styles()['fonts'][st['font']]['file']
    name = re.sub(r'(?<=[a-z])(?=[A-Z])', ' ', re.sub(r'[-_](wght|var).*$', '', os.path.splitext(os.path.basename(f))[0]))
    return f'{name} {st["weight"]:g}' + (f', letter spacing {st["tracking_em"]:g} em' if st.get('tracking_em') else '')


def is_tab_key(key):
    """Is this the key of a tab's label (run.pause.tab_build, menu.store.tab_dyes, menu.codex.tab_bestiary)?"""
    return bool(key and re.search(r'(^|\.)tab_[a-z0-9_]+$', key))


def style_for(text, size, raw=None, key=None):
    """PROPOSAL (text tools builder): which style a key is checked in, since the text file gives a size but no face.
    The style gives the face (styles.json; since G2R-13 Part 1 point 6 every style is Vollkorn, so the choice only
    moves the weight and the letter spacing): `small` for text under 12 pt, a sentence or a help line;
    `button_on_gold` for capitals; `item_name` for a name, a label or a number.
    text: the filled words. raw: the words with the placeholders still in (a name that fills a placeholder is not
    counted as a sentence). key: the key, if known: a tab's key (is_tab_key) is always judged in
    `tab_selected` (`tab_unselected` sets the same widths)."""
    raw = text if raw is None else raw
    if is_tab_key(key): return 'tab_selected'       # a tab's label is a tab's style whatever size the set gives (G2R-13 correction 13); never `small`
    if key is not None:
        try: from dk import strings as _s
        except ImportError: import strings as _s
        if key in _s.TX6_STYLES: return _s.TX6_STYLES[key]          # a key whose room was read from a layout (TX6, P2C-61 (e)): the style of that box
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


PAIR_KEY = 'pair_last_word'      # rules.json: true: a centred paragraph keeps no last word alone (G2R-13 point 41); "all": every wrapped paragraph, centred or not (P2C-143 (s), item 100)


def pairs_last(rule, align='center'):
    """Whether a text that may wrap keeps no last word alone on its last line, by rules.json "pair_last_word" (rule) and
    the element's "align" (absent: centred). true: a centred paragraph only (G2R-13 point 41). "all": every wrapped
    paragraph, centred or not (P2C-143 (s), item 100). false or absent: none. One test for the tool and the lint: both
    call this, so they turn in one edit of rules.json."""
    return rule == 'all' or (bool(rule) and align == 'center')
GROW_KEY = 'text_grow_max'       # rules.json: {shape: [cap in pt at 125%, cap at 150%]}, beside "text_scales" after its first entry


def grow_cap(shape, text_scale):
    """G2R-13 point 11: the most pt a text may gain on this shape at this Text size, which is what `body` gains there
    (STATED in the ruling: 4 and 8 on the phones, 5 and 10 on the iPad, 7 and 14 on the computer). Read from
    rules.json "text_grow_max"; None while rules.json does not carry it (the tool does not cap yet), for a shape it
    does not name, and at 100%. For a Text size between or beyond the listed ones the cap follows in proportion."""
    t = (_rules().get(GROW_KEY) or {}).get(shape)
    if not t or text_scale <= 1: return None
    sc = [x for x in _rules().get('text_scales', [1, 1.25, 1.5]) if x > 1]
    for x, cap in zip(sc, t):
        if abs(x - text_scale) < 1e-9: return float(cap)
    return float(t[-1]) * (text_scale - 1) / (sc[min(len(sc), len(t)) - 1] - 1)


def size_at(style, size, text_scale=1, element_scales=None, fixed_size=None, grow_max=None, shape=None):
    """The size in pt a text is drawn at under a Text size of 1, 1.25 or 1.5. G2R-13 point 11: a text that grows
    gains 25% and 50% of its own size, but never more pt than `body` gains on that shape. grow_max: that cap in pt
    for this Text size (the library passes it from its shape); or shape: the shape's name, and the cap is read from
    rules.json (grow_cap). With neither, or while rules.json has no cap, the size is not capped."""
    if text_scale == 1 or not scales(style, element_scales, fixed_size): return size
    cap = grow_max if grow_max is not None else (grow_cap(shape, text_scale) if shape else None)
    if cap is None or size * (text_scale - 1) <= cap: return size * text_scale
    return size + cap


def ruled_fill(key):
    """Kept for callers of Nov 30: always {} now. A fill a ruling set that the text file does not carry yet (N17:
    `{charges}`, `{xp}`; P2-60: `{base_weapon}`) lives in dk/strings.py (PENDING_TEXT, PENDING_PH; strings.pending()),
    so strings.longest(key) and widest_fill(key, ...) give it with no override."""
    return {}


def widest_fill(key, style, size=16, ruled=True):
    """The words of a key with each placeholder at its widest value in the real typeface: the placeholder table's
    longest value, or a wider word read from the plan (strings.values: names of the catalogue and the other lists).
    A ruling the text file does not carry yet is read from strings (strings.pending()); for the file as it stands
    call strings.set_pending(False) first, as the plan's gate does. `ruled` is kept for old callers and not used.
    -> (words, [(placeholder, table value, wider word)])"""
    try: from dk import strings
    except ImportError: import strings
    r = strings.get(key)
    if r['kind'] != 'text': return r['text'], []
    ph = strings.placeholders(); over = {}; notes = []
    kl = strings.key_longest(key) if hasattr(strings, 'key_longest') else None
    if kl:          # P2C-24: the key's own longest values, where a rule or a measure bounds them; of several cases the widest in this style
        best = max(kl['cases'], key=lambda c: width(strings.longest(key, **c), style, size))
        return strings.longest(key, **best), notes
    caps = 'in capitals' in r['fills'] and not any(q.endswith('_caps') for q in strings.used(key))
    for p in strings.used(key):
        base = p[:-5] if p.endswith('_caps') else p
        ruled_caps = _RULED_CAPS.get(key) == p               # TT5: the text file still writes {item} or {class} in a capitals title
        capsp = caps or ruled_caps or p.endswith('_caps')
        cand = list(strings.values(base))
        if r['text'] == '{' + p + '}':          # a bare name: the Fills cell may name another placeholder that fills it too
            for q in re.findall(r'`\{(\w+)\}`', r['fills']): cand += strings.values(q)
        if base == 'item' and 'look' in r['fills'].lower(): cand += strings.values('look')          # "the upgrade, weapon or look name"
        if base == 'item' and 'upgrade' in r['fills'].lower(): cand += strings.values('upgrade')
        if p not in ph: continue
        tv = ph[p].upper() if capsp else ph[p]
        if capsp: cand = [c.upper() for c in cand]
        if base in _RULED_OUT and ph[p] not in strings.values(p) and ph[p] not in cand and cand:   # the table's value is not one of the words (ruling 3 of 2:23 AM MT)
            best = max(cand, key=lambda c: width(c, style, size)); over[p] = best; notes.append((p, ph[p], best)); continue
        best = max(cand + [tv], key=lambda c: width(c, style, size))
        if width(best, style, size) > width(tv, style, size) + 0.01: over[p] = best; notes.append((p, ph[p], best))
        elif capsp and not p.endswith('_caps'): over[p] = tv
    return strings.longest(key, **over), notes


# Rulings of the lead that game-plan/GAME-PLAN-text.md does not carry yet (the screens drafter writes the plan edit).
# Each is used only while the text file still differs; then the file's own row is used.
_TABS_BOX = 361; _TAB_GAP = 8; _TAB_MIN = 88; _TAB_SIZE = 15
_TAB_PAD = 16      # RULINGS-5 L15 (1): on every tab the label stands at least 16 pt from the plate's left and right edges (RULINGS-3 F1 said 8)
_PAUSE_TAB = 156; _STORE_TAB = 115     # tab widths: F1 gave the inner rooms 140 and 99 at 8 pt each side; L15 names the Store's 115 pt cell
_RULED_ROOM = {'run.pause.tab_build': ((_PAUSE_TAB - 2 * _TAB_PAD, 15, 1), 'F1, L15'), 'run.pause.tab_stats': ((_PAUSE_TAB - 2 * _TAB_PAD, 15, 1), 'F1, L15'),
               **{f'menu.store.tab_{t}': ((_STORE_TAB - 2 * _TAB_PAD, 15, 2), 'F1, L15') for t in ('weapons', 'armour', 'dyes', 'banners', 'card_frames', 'horse_cloth')}}
_CODEX_TABS = ('menu.codex.tab_armoury', 'menu.codex.tab_bestiary', 'menu.codex.tab_achievements')
_RULED_TEXT = {'run.teach.first_chest': ('Skip the show any time. The reward is the same.', 'F10')}
_RULED_NEW = {'run.teach.first_chest_collect': ('Press Collect to take it.', (361, 12, 1), 'F10')}
_HUD = ('run.hud.', 'run.boss.')
_RULED_CAPS = {'menu.upgrades.buy_title': 'item', 'menu.codex.health': 'class', 'menu.codex.damage': 'class', 'menu.codex.speed': 'class'}
#   RULINGS-5 TT5: these blanks stand in capitals titles and fill in capitals (to be named {item_caps}, {class_caps} in the text file)
_TAB_SIZES = (15, 14, 13)       # RULINGS-5 L15 (3), as amended 3:12 AM MT, Nov 30, 2026: 15 pt, then 14, then 13, never lower


def tab_row(labels, box=_TABS_BOX, gap=_TAB_GAP, lines=1, style='tab_selected', pad=_TAB_PAD, min_w=_TAB_MIN, sizes=_TAB_SIZES):
    """How a row of tabs is laid (RULINGS-5 L15 (3), as amended 3:12 AM MT, Nov 30, 2026). The first of these that
    gives every label its 16 pt from each edge of its plate (L15 (1)):
      (a) equal widths at 15 pt;
      (b) each tab its label plus the same padding at 15 pt, none under 88 pt, the row filling its box (CT1);
      (c) as (b) with every label of the row at 14 pt, then at 13 pt;
      (d) a grid of fewer columns at 15 pt in which every row fills the width (five tabs are three over two).
    lines: how many lines a label may take in an equal cell (F1 gives the Store's two); by content it is on one line.
    MY READING: the 88 pt floor holds for an equal cell too; in (d) each row is laid by (a), else by (b), at 15 pt, and
    the tabs are shared out as evenly as they go, the longer rows first.
    -> dict(step, size, rows=[[dict(label, label_w, tab_w, pad, lines)]]); step is None if nothing fits."""
    labels = list(labels)
    def equal(row, size):
        n = len(row); cell = (box - gap * (n - 1)) / n; room = cell - 2 * pad; out = []
        if cell < min_w - EPS: return None
        for t in row:
            w1 = width(t, style, size)
            if w1 <= room + EPS: out.append(dict(label=t, label_w=w1, tab_w=cell, pad=(cell - w1) / 2, lines=1)); continue
            lw = line_widths(t, style, size, room) if lines > 1 else []
            if not lw or len(lw) > lines or max(lw) > room + EPS: return None
            out.append(dict(label=t, label_w=max(lw), tab_w=cell, pad=(cell - max(lw)) / 2, lines=len(lw)))
        return out
    def content(row, size):
        n = len(row); ws = [width(t, style, size) for t in row]; avail = box - gap * (n - 1)
        f = lambda q: sum(max(min_w, w + 2 * q) for w in ws)
        if f(pad) > avail + EPS: return None
        lo, hi = pad, avail
        for _ in range(60):
            mid = (lo + hi) / 2
            if f(mid) > avail: hi = mid
            else: lo = mid
        return [dict(label=t, label_w=w, tab_w=max(min_w, w + 2 * lo), pad=(max(min_w, w + 2 * lo) - w) / 2, lines=1) for t, w in zip(row, ws)]
    r = equal(labels, sizes[0])
    if r: return dict(step='a', size=sizes[0], rows=[r])
    for i, size in enumerate(sizes):
        r = content(labels, size)
        if r: return dict(step='b' if i == 0 else 'c', size=size, rows=[r])
    n = len(labels)
    for nrows in range(2, n + 1):
        base, more = divmod(n, nrows); rows = []; at = 0
        for j in range(nrows):
            k = base + (1 if j < more else 0); row = labels[at:at + k]; at += k
            rows.append(equal(row, sizes[0]) or content(row, sizes[0]))
        if all(rows): return dict(step='d', size=sizes[0], rows=rows)
    return dict(step=None, size=sizes[0], rows=[])


_RULED_OUT = ('class',)       # placeholders whose table value is struck where it is not among the plan's words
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
        if any(p.startswith(('_', 'bad_')) for p in rel.split(os.sep)) or len(rel.split(os.sep)) < 3: continue          # a file at the top of layouts/ is a fixture of the pilot, not a screen (RULINGS-G2 P2C-94, point 2)
        try:
            with open(f, encoding='utf-8') as fh: walk(json.load(fh), rel)
        except (OSError, ValueError): pass
    return uses


def tab_room(el, shape, RJ=None):
    """The room of a tab's label in the layout element that draws it: (inner width, size, lines), as the lint
    (fit_layout) judges it under G2R-13 correction 13: the plate's width less the side room at each side (the
    element's `pad`, never under the shape's least side room) and less an icon beside the word."""
    RJ = RJ or _rules(); ins = _tab_rule(RJ, shape)[2]; w = el['box'][2]
    pad = el.get('pad', RJ.get('label_inset_pt', 8)); pl, pr = (pad, pad) if isinstance(pad, (int, float)) else pad
    rw = w - max(pl, ins) - max(pr, ins)
    if el.get('icon') and el.get('icon_side', 'left') != 'top':
        rw -= _icon_w(el['icon'], el.get('icon_h', round(el['box'][3] * 0.5, 2)))[0] + el.get('gap', 8)
    return (round(rw, 2), el['size'], el.get('lines', 1))


def tab_uses(labels, layouts=None):
    """G2R-13 correction list (f): a tab key's room comes from the layout that draws it.
    labels: {tab key: its words}. layouts: [(file, the layout's dict)]; None reads layouts/ (examples left out).
    -> {key: dict(room, file, el, shape, spare, boxes, uses)}. The text file's rule for a room (its line 12): the
    upright phone's box; where no upright phone layout draws the key, the iPad's. PROPOSAL (text tools builder): of
    the boxes of that shape the hardest one stands, the one with the least width to spare beside the word at the
    box's own size (a set is drawn at 15 pt in one view and at 18 pt in another, so the least width alone would not
    name it)."""
    if layouts is None:
        import glob
        layouts = []
        for sh in ('upright_phone', 'ipad'):
            for f in sorted(glob.glob(os.path.join(ROOT, 'layouts', '**', f'*_{sh}.json'), recursive=True)):
                rel = os.path.relpath(f, ROOT)
                if any(p.startswith(('_', 'bad_')) for p in rel.split(os.sep)) or len(rel.split(os.sep)) < 3: continue          # a file at the top of layouts/ is a fixture of the pilot, not a screen (RULINGS-G2 P2C-94, point 2)
                try:
                    with open(f, encoding='utf-8') as fh: layouts.append((rel, json.load(fh)))
                except (OSError, ValueError): pass
    RJ = _rules(); found = {}
    def walk(e, f, shape):
        if isinstance(e, dict):
            k = e.get('text_key')
            if k in labels and e.get('role') == 'tab' and 'part' in e and 'box' in e and 'size' in e and e.get('style'):
                room = tab_room(e, shape, RJ)
                spare = room[0] - width(labels[k], e['style'], room[1], e.get('weight'), e.get('tracking_em'))
                if room[2] > 1:          # a tab whose box holds two lines or more (the Store's, Dec 1, 2026): the widest line of the words as they break there, where they hold in those lines
                    lw_ = line_widths(labels[k], e['style'], room[1], room[0], e.get('weight'), e.get('tracking_em'))
                    if lw_ and len(lw_) <= room[2]: spare = room[0] - max(lw_)
                found.setdefault(k, {}).setdefault(shape, []).append(dict(room=room, file=f, el=e, shape=shape, spare=spare))
            for v in e.values(): walk(v, f, shape)
        elif isinstance(e, list):
            for v in e: walk(v, f, shape)
    for f, L in layouts:
        if isinstance(L, dict) and L.get('shape') in ('upright_phone', 'ipad'): walk(L, f, L['shape'])
    out = {}
    for k, by in found.items():
        us = by.get('upright_phone') or by['ipad']
        d = dict(min(us, key=lambda u: (round(u['spare'], 2), u['file']))); d['boxes'] = len({u['room'] for u in us}); d['uses'] = len(us)
        out[k] = d
    return out


_TAB_ROWS = [   # (screen, the keys in the order drawn, the box of the row in pt, lines a label may take in an equal cell, where the box comes from)
    ('Codex, upright phone', _CODEX_TABS, _TABS_BOX, 1, 'STATED RULINGS-5 L15 (3): 361 pt, two 8 pt gaps'),
    ('Store, upright phone', tuple(f'menu.store.tab_{t}' for t in ('weapons', 'armour', 'dyes', 'banners', 'card_frames', 'horse_cloth')), _TABS_BOX, 2, 'STATED RULINGS-5 L15: 115 pt cells in 361 pt; RULINGS-3 F1: up to two lines'),
    ('Outfitter, upright phone', tuple(f'menu.store.tab_{t}' for t in ('armour', 'dyes', 'banners', 'card_frames', 'horse_cloth')), _TABS_BOX, 2, 'STATED SCREENS-menus.md line 486: the five look tabs of the Store; box 361 pt is MY READING, the Store\'s'),
    ('Pause, upright phone', ('run.pause.tab_build', 'run.pause.tab_stats'), 2 * _PAUSE_TAB + _TAB_GAP, 1, 'MY READING: two 156 pt tabs and a gap, from F1\'s room of 140 at 8 pt each side'),
]
_STEP_WORDS = {'a': '(a) equal widths at 15 pt', 'b': '(b) label plus the same padding at 15 pt', 'c': '(c) label plus the same padding at {size:g} pt', 'd': '(d) a grid at 15 pt', None: 'none of the four'}


def _tab_rows_text(strings, tabs=None):
    """The section of the fit list on rows of tabs. tabs: tab_uses(); a row whose keys a layout draws is listed with
    its room from that layout; a row no layout draws is laid by tab_row(), with what was tried before."""
    tabs = tabs or {}; o = []
    if tabs:
        o += ['## Tab keys: the room from the layout that draws the tab', '',
              'STATED `dk_decisions/round7/lead/g2/RULINGS-G2.md` line 376 (f): `fit-all` takes a tab key\'s room from the layout that draws it. '
              'MEASURED by `dk.measure.tab_uses()` at this run: the room is the plate\'s width less the side room at each side '
              '(the element\'s `pad`, never under the shape\'s least side room; correction 13) and less an icon beside the word, at the element\'s size and lines, as the lint judges it. '
              'The shape is the upright phone; where no upright phone layout draws the key, the iPad (the text file\'s rule for a room, its line 12). '
              'PROPOSAL (text tools builder): of the boxes of that shape the hardest stands, the one with the least width to spare beside the word at the box\'s own size (where the box holds two lines or more and the words hold in them, beside their widest line). '
              'Whether a set has one size, stands at its kind\'s size and fills its rows is the lint\'s to judge (`--fit-layout`), not this list\'s.', '',
              '| key | words | layout | shape | plate pt | side room pt | room | word pt | to spare pt | boxes of that shape | the text file\'s room |', '|---|---|---|---|---|---|---|---|---|---|---|']
        for k, u in tabs.items():
            r = u['room']; fr = u.get('file_room')
            o.append(f'| `{k}` | `{u["label"]}` | `{u["file"]}` | {u["shape"].replace("_", " ")} | {u["el"]["box"][2]:g} | {(u["el"]["box"][2] - r[0]) / 2:g} | {r[0]:g}/{r[1]:g}/{r[2]} | {r[0] - u["spare"]:.1f} | {u["spare"]:.1f} | '
                     f'{u["boxes"]} in {u["uses"]} uses | ' + ('{:g}/{:g}/{}'.format(*fr) if fr else 'none') + ' |')
        o.append('')
    left = [row for row in _TAB_ROWS if not all(k in tabs for k in row[1])]
    if not left: return o
    o += ['## The rows of tabs (F1, F2, L15)', '',
         '**Re-ruled.** G2R-13 correction 13 (`dk_decisions/round7/lead/g2/RULINGS-G2.md`, 10:16 PM and 10:41 PM MT, Nov 30, 2026) replaces the rule this section lays rows by: a set is at 18 pt or at the floor of 15 pt, '
         'the side room goes from 16 pt down to 8, and a set takes more rows before its letters step down. The rows below are RULINGS-5 L15\'s and are kept as a record until the layouts are rebuilt; '
         'the lint (`--fit-layout`) judges a set of tabs by correction 13 in the layout that draws it.', '',
         f'STATED RULINGS-5 L15: (1) the label stands at least {_TAB_PAD} pt from each edge of its plate; (3), as amended 3:12 AM MT, Nov 30, 2026: a row is laid by the first of '
         f'(a) equal widths at 15 pt, (b) label plus the same padding at 15 pt, none under {_TAB_MIN} pt, the row filling its box, (c) as (b) at 14 pt then 13 pt for every label of the row, '
         '(d) a grid of fewer columns at 15 pt whose rows each fill the width. MEASURED by `dk.measure.tab_row()` in `tab_selected` (Vollkorn Bold, letter spacing 0.02 em; `tab_unselected` sets the same widths). '
         f'MY READING: the {_TAB_MIN} pt floor holds for an equal cell too; in (d) each row is laid by (a), else (b). Tab labels do not grow with Text size (L2), so each row holds at 125% and 150%.', '']
    for screen, ks, box, nl, src in left:
        try: labels = [strings.get(k)['text'] for k in ks]
        except Exception: continue
        lay = tab_row(labels, box=box, lines=nl); n = len(labels); gaps = _TAB_GAP * (n - 1)
        o += [f'### {screen}: {n} tabs in {box:g} pt', '', f'The box: {src}. Laid by **{_STEP_WORDS[lay["step"]].format(size=lay["size"])}**.', '',
              '| size | ' + ' | '.join(f'`{t}`' for t in labels) + ' | sum | padding each side if the row fills the box | verdict |', '|---|' + '---|' * (n + 3)]
        for size in _TAB_SIZES:
            ws = [width(t, 'tab_selected', size) for t in labels]; q = (box - gaps - sum(ws)) / (2 * n)
            o.append(f'| {size} pt | ' + ' | '.join(f'{w:.1f}' for w in ws) + f' | {sum(ws):.1f} | {q:.1f} | ' + (f'under {_TAB_PAD}' if q < _TAB_PAD - EPS else ('fits' if n * _TAB_MIN + gaps <= box + EPS else f'{n} tabs of {_TAB_MIN} pt and the gaps are {n * _TAB_MIN + gaps:g} pt, over the box')) + ' |')
        cell = (box - gaps) / n
        o += ['', f'Equal widths: {cell:.1f} pt each, {cell - 2 * _TAB_PAD:.1f} pt inside' + (f' (under the {_TAB_MIN} pt floor).' if cell < _TAB_MIN - EPS else '.'), '']
        if lay['step']:
            o += ['| row | tab | label width | lines | tab width | padding each side | room for the label |', '|---|---|---|---|---|---|---|']
            for i, row in enumerate(lay['rows']):
                for c in row: o.append(f'| {i + 1} | `{c["label"]}` | {c["label_w"]:.1f} | {c["lines"]} | {c["tab_w"]:.1f} | {c["pad"]:.1f} | {c["tab_w"] - 2 * _TAB_PAD:.1f}/{lay["size"]:g}/{c["lines"]} |')
            o.append('')
            if nl > 1 and any(c['lines'] > 1 for row in lay['rows'] for c in row):
                one = tab_row(labels, box=box, lines=1)
                o += [f'With every label held to one line the same rule gives {_STEP_WORDS[one["step"]].format(size=one["size"])} in {len(one["rows"])} rows of '
                      + ', '.join(str(len(r)) for r in one['rows']) + f' ({len(one["rows"]) * 52 + (len(one["rows"]) - 1) * 8} pt of tabs against {len(lay["rows"]) * 52 + (len(lay["rows"]) - 1) * 8} pt).', '']
    return o


def fit_all(out_path=None, quiet=False):
    try: from dk import strings
    except ImportError: import strings
    import datetime, subprocess
    out_path = out_path or os.path.join(ROOT, 'list', 'text_fit.md')
    rows = []; miss_chars = []; wider_names = {}; ruled = []; uses = _layout_uses(); size_diff = []
    pend_ph = {}          # placeholder rows and values a ruling set that the text file does not carry yet (strings.pending())
    for d_ in strings.pending():
        if d_['what'] in ('placeholder row', 'placeholder value') and not d_['landed']: pend_ph.setdefault(d_['name'], []).append(d_)
    recs = [(k, strings.get(k)) for k in strings.keys()]
    tabs = tab_uses({k: (strings.longest(k) if r['kind'] == 'text' else r['text']) for k, r in recs if is_tab_key(k) and r.get('text')})      # correction list (f)
    for k, (t, room, why) in _RULED_NEW.items():
        if k not in {x for x, _ in recs}:
            recs.append((k, dict(key=k, text=t, room=tuple(float(x) for x in room[:2]) + (room[2],), status=f'RULINGS-3 {why}', fills='', line=None, section='', kind='text', new=True, own=True)))
            ruled.append((k, why, 'new key', f'`{t}`, room {room[0]}/{room[1]}/{room[2]}'))
    # L15 (3): the Codex tabs on the upright phone are laid by tab_row(); the room of a label is its tab less 16 pt each side
    codex = None
    if all(k in dict(recs) for k in _CODEX_TABS):
        lay = tab_row([dict(recs)[k]['text'] for k in _CODEX_TABS]); cells = [c for row in lay['rows'] for c in row]
        codex = dict(lay=lay, room={k: (c['tab_w'] - 2 * _TAB_PAD, lay['size'], c['lines']) for k, c in zip(_CODEX_TABS, cells)})
    for k, r in recs:
        if r['room'] is None: rows.append(dict(key=k, room=None, line=r['line'])); continue
        room = r['room']; text_over = None; tu = tabs.get(k)
        if tu:          # G2R-13 correction list (f): the tab's room is its plate's in the layout that draws it
            tu['label'] = strings.longest(k); tu['file_room'] = tuple(room)
            if (round(room[0], 1), room[1], room[2]) != (round(tu['room'][0], 1), tu['room'][1], tu['room'][2]):
                ruled.append((k, 'G2R-13 correction list (f), correction 13', f'room {room[0]:g}/{room[1]:g}/{room[2]}' + (f' (line {r["line"]})' if r['line'] else ' (its ruling row)'),
                              f'room {tu["room"][0]:g}/{tu["room"][1]:g}/{tu["room"][2]}, the inside of its tab in `{tu["file"]}`'))
            room = tu['room']
        elif k in _RULED_ROOM and tuple(room) != tuple(_RULED_ROOM[k][0]):
            ruled.append((k, _RULED_ROOM[k][1], f'room {room[0]:g}/{room[1]:g}/{room[2]} (line {r["line"]})', 'room {}/{}/{}'.format(*_RULED_ROOM[k][0]))); room = _RULED_ROOM[k][0]
        if not tu and codex and k in codex['room'] and (round(codex['room'][k][0], 1), codex['room'][k][1], codex['room'][k][2]) != (round(room[0], 1), room[1], room[2]):
            cr = codex['room'][k]
            ruled.append((k, 'F1, F2, L15 (3)', f'room {room[0]:g}/{room[1]:g}/{room[2]} (line {r["line"]})', f'room {cr[0]:.1f}/{cr[1]:g}/{cr[2]}, the inner width of its tab at {cr[1]:g} pt')); room = (round(cr[0], 2), cr[1], cr[2])
        if k in _RULED_CAPS and '{' + _RULED_CAPS[k] + '}' in r['text']:
            ruled.append((k, 'TT5', f'`{r["text"]}` (line {r["line"]})', f'the blank filled in capitals, as `{{{_RULED_CAPS[k]}_caps}}`'))
        if k in _RULED_TEXT and r['text'] != _RULED_TEXT[k][0]:
            ruled.append((k, _RULED_TEXT[k][1], f'`{r["text"]}` (line {r["line"]})', f'`{_RULED_TEXT[k][0]}`')); text_over = _RULED_TEXT[k][0]
        w, size, nl = room
        if r.get('pending'): ruled.append((k, r['pending'], f'`{r["file_text"]}` (line {r["line"]})', f'`{r["text"]}`'))
        for p_ in strings.used(k) if r['kind'] == 'text' else ():
            for d_ in pend_ph.get(p_, ()): ruled.append((k, d_['ruling'], f'`{{{p_}}}` ' + (f'at its longest is `{d_["was"]}` (the placeholder table)' if d_['was'] else 'is not in the placeholder table'), f'`{{{p_}}}` at its longest is `{d_["now"]}`'))
        kl_ = strings.key_longest(k) if not r.get('own') else None
        if kl_ and not kl_['landed']:          # P2C-24
            strings.set_pending(False)
            try: was_ = f'longest by the placeholder table: `{strings.longest(k)}`'
            except strings.Unfilled: was_ = 'a blank of it is not in the placeholder table'          # a new key with a new blank (P2C-43)
            finally: strings.set_pending(True)
            ruled.append((k, kl_['ruling'], was_, f'its own longest: `{strings.longest(k)}`' + (f' (the widest of {len(kl_["cases"])} cases read from the plan)' if len(kl_['cases']) > 1 else '')))
        t = text_over or (r['text'] if r.get('own') else strings.longest(k))       # a new key of strings is filled as any other (its blanks at their longest)
        tabkey = is_tab_key(k)
        if tu:             # the tab's own element, on its own shape
            el = tu['el']; st = el['style']; src = tu['file']; grows = scales(st, el.get('scales'), el.get('fixed_size'))
        elif k in uses:    # the layout's style decides the face (ruled by the lead, 2:05 AM MT)
            us = uses[k]; own_ = strings.TX6_STYLES.get(k)
            # the lead, 7:55 PM MT, Dec 1, 2026: where a key stands in boxes of two styles, the box the row's room was read from
            # governs; strings.TX6_STYLES names its style (`menu.packs.restore_failed`: `text` on the list of packs, `small` in Settings)
            if own_ and any(fe[1]['style'] == own_ for fe in us): us = [fe for fe in us if fe[1]['style'] == own_]
            f, el = max(us, key=lambda fe: width(t, fe[1]['style'], size, fe[1].get('weight'), fe[1].get('tracking_em')))
            st = el['style']; src = f; grows = scales(st, el.get('scales'), el.get('fixed_size'))
            for f2, e2 in uses[k]:
                if e2.get('size') is not None and abs(e2['size'] - size) > 0.01: size_diff.append((k, f2, e2.get('name', ''), e2['size'], size))
        else:
            st = 'tab_selected' if tabkey else style_for(t, size, text_over or (r['text'] if r['kind'] == 'text' else None), key=k); src = None; grows = scales(st)
        if not (text_over or r.get('own')):
            t, wider = widest_fill(k, st, size)
            for x in wider: wider_names.setdefault(x, []).append(k)
            if src is None and not tabkey: st = style_for(t, size, r['text'] if r['kind'] == 'text' else None, key=k); grows = scales(st)
        hud = k.startswith(_HUD) and not re.search(r'[.?]$', r['text'])
        if hud and src is None: grows = False
        if k in strings.SYSTEM_TEXT: grows = False          # the system draws it: judged at 100% alone (the lead's mail of 9:31 PM MT, Dec 1, 2026)
        other = 'small' if _style(st)['font'] == 'display' else ('button_on_gold' if t.upper() == t else 'item_name')
        d = dict(key=k, line=r['line'], text=t, room=room, style=st, kind=r.get('kind', 'text'), grows=grows, hud=hud, layout=src)
        sz = {s: size_at(st, size, s, element_scales=grows, shape=tu['shape'] if tu else 'upright_phone') for s in SCALES}          # the text file's rooms are the upright phone's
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
        d['over'] = {s: _over(d['wide'][s], w) for s in SCALES}                 # a word (or a tag) wider than the room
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
         f'- MEASURED by `dk/measure.py` (HarfBuzz {_hb().version_string()} on the font files `styles.json` names for its styles, ' + ', '.join(sorted({'`' + _styles()['fonts'][_style(x)['font']]['file'] + '`' for x in styles()})) + f', weights and letter spacing from `styles.json`, features `lnum` and `tnum`). '
         'The measure agrees with what the tool draws in Chromium; the proof and its largest difference are in `dk/tests/MEASURE-PROOF.md`.',
         f'- Source: `game-plan/GAME-PLAN-text.md`. Keys read: {len(strings.keys())} ({len([d for d in checked if d["kind"] == "text" and d["line"]])} with words, {len([d for d in checked if d["kind"] == "rank_card"])} rank card bodies). '
         f'Rows not parsed: {len(strings.problems())}. Keys added by a ruling and not yet in the file: {len([d for d in checked if not d["line"]])}.',
         '- Each placeholder is filled with its longest value (section 2 of that file), or with a wider word where the plan holds one (listed below); a plural is checked in its longest form. Room is width in pt / size in pt / most lines (STATED, section 1 of that file).',
         '- Rulings used (STATED, `dk_decisions/round7/lead/RULINGS-3.md`): T1 (what grows with Text size), F1 and F2 (tab labels), F10 (the first-chest lesson). A tab key\'s room comes from the layout that draws the tab (STATED `dk_decisions/round7/lead/g2/RULINGS-G2.md` line 376 (f)); the table is below. Where the text file does not carry a ruling yet, the ruling is used and the row is listed below.',
         f'- What grows (T1 (1)): reading text in mixed case grows; a capitals label on a button, tab or header, the title, and the HUD\'s numerals and name plate do not. The word on a badge grows (RULINGS-5 L2). In this tool: the style\'s `scales` ({in_file}), or the layout element\'s own `scales`. '
         + ''.join(f'`{k_}` does not grow: {w_}. ' for k_, w_ in sorted(strings.SYSTEM_TEXT.items())) +
         'PROPOSAL (text tools builder), for keys no layout draws yet: HUD text is every key under `run.hud.` and `run.boss.` that is not a sentence; the sentences there (land rule lines, `run.boss.escaped`) are captions and grow.',
         '- Size at 125% and 150%: the room\'s size times 1.25 and 1.5 for a key that grows; the same size for one that does not. The room\'s width stays.',
         '- How a key is judged (T1 (2): "a row or card grows in height ... a line wraps to a second line"; STATED `compose.py`: a text that grows may take one line more than its `lines`). '
         '**Fits**: no more lines than the room has. **One line more**: allowed at 125% and 150% for a key that grows; the layout must give the height. '
         '**Miss**: at 100%, any line beyond the room or a line wider than it; at 125% and 150%, two lines more or more, or one word wider than the room (wrapping cannot help; the layout must give more width).',
         '- A rank card body is checked as the file says it is shown: "Each line is a whole line from the stat table below; lines sit side by side with a wide gap and wrap as tags" (STATED, `GAME-PLAN-text.md` line 658), '
         'in the room 250/11/3 (STATED, line 768), filled at the start values the table gives; a tag is kept whole, the gap is three spaces (accepted by the lead, 2:05 AM MT).',
         f'- Style: the layout\'s style decides the face (ruled by the lead, 2:05 AM MT). {len([d for d in checked if d["layout"]])} keys are drawn by an upright phone layout in `layouts/` and take its style. '
         f'For the others, PROPOSAL (text tools builder) until a layout draws them: a tab label `tab_selected` ({face_of("tab_selected")}); under 12 pt `small` ({face_of("small")}); all capitals `button_on_gold` ({face_of("button_on_gold")}); '
         f'a sentence or a line of more than six words `small`; any other label, name or number `item_name` ({face_of("item_name")}). The faces are read from `styles.json` at this run (G2R-13 Part 1 point 6: every style is Vollkorn).', '',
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
    o += _tab_rows_text(strings, tabs)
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
    o += ['## Placeholder values in the text file that are not the widest, or not a word of the plan', '',
          'MEASURED: either a word read from the plan is wider in the real typeface than the "longest value" the placeholder table (section 2) gives, '
          'or the table\'s value is not one of the plan\'s words (ruled for `{class}` by the lead, 2:23 AM MT, Nov 30, 2026, point 3: the value becomes the widest of the fifteen). '
          'The check above used the word in the third column for these keys. '
          '`menu.store.item_name` is `{item}`, and its Fills cell says "`{look}` for looks", so it was checked with the look names too.', '']
    if not wider_names: o += ['None.', '']
    else:
        o += ['| placeholder | value in the table | word used in its place | why | keys checked with it |', '|---|---|---|---|---|']
        for (p, tv, nm), ks in sorted(wider_names.items()):
            why = 'the table\'s value is not one of the plan\'s words; this is the widest of them' if tv not in strings.values(p) else 'wider in the real typeface'
            o.append(f'| `{{{p}}}` | `{tv}` | `{nm}` | {why} | ' + ', '.join(f'`{k}`' for k in ks) + ' |')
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
    return dict(checked=len(checked), bad=bad, missed=missed, plus1=plus1, grow=grow, problems=probs, rows=rows, wider_names=wider_names, ruled=ruled, codex=codex, tabs=tabs)


# ---------------------------------------------------------------------------------------------- --fit-layout

OWN_WORDS = 'own_words'      # P2C-71: the element's mark for a box a ruling sizes to its own words
LONGEST_KEY = 'longest_key'  # the lead's mail of 12:54 AM MT, Dec 2, 2026: the element names the key whose bound its longest values take


def longest_as(key, other, style, size):
    """The words of `key` with its blanks filled, in order, by the bound of another key (the lead's mail of 12:54 AM MT,
    Dec 2, 2026; a PROPOSAL of the text tools builder): an element may carry "longest_key": "<key>", and the lint's
    --longest then fills the element's blanks with that key's bound in the place of its own key's. So one block can
    be laid for two bounds: `run.chest.gold` (`+{amount}`) holds a chest's gold, four digits by its own bound, and a
    run's total on the same block names `run.hud.gold`, five digits. The first blank of `key` takes the first value of
    the other key's bound, and so on; of several cases the widest in this style.
    -> (the words, None), or (None, why) where the other key has no bound of its own or the counts of blanks differ.
    An unknown key raises strings.UnknownKey."""
    try: from dk import strings
    except ImportError: import strings
    strings.get(other); kl = strings.key_longest(other); mine = strings.used(key)
    if not kl: return None, f'"{LONGEST_KEY}": `{other}` has no bound of its own (no `Longest:` in its row of the text file and no row in strings.KEY_LONGEST)'
    cases = [c for c in kl['cases'] if len(c) == len(mine)]
    if not cases: return None, f'"{LONGEST_KEY}": `{key}` has {len(mine)} blank{"s" if len(mine) != 1 else ""} and the bound of `{other}` gives {len(kl["cases"][0])}; they are filled in order, so the counts must be the same'
    return max((strings.longest(key, **dict(zip(mine, c.values()))) for c in cases), key=lambda x: width(x, style, size)), None
_RULING_NAME = re.compile(r'\b(P2C-\d+(?: \([a-z]\))?|P2-\d+|G2R-\d+[a-z]?|RULINGS-[A-Z0-9]+|LR\d+|correction \d+)')      # how a note names a ruling
_PAD_ROLES = ('primary', 'secondary', 'tab', 'small', 'chip', 'field')     # as compose.py: these labels keep 8 pt each side on a plate
_TAB_INSET = 16      # RULINGS-5 L15 (1): a tab's label stood at least 16 pt from each edge of its plate (re-ruled: see _tab_rule)
# G2R-13 correction 13 with its line "Rows", G2R-13a points 6 and 15 (STATED dk_decisions/round7/lead/g2/RULINGS-G2.md): a tab's
# label is at its kind's size or lower, never under the floor; its side room goes from 16 pt down to S.pad_s. shape ->
# (the kind's size, the floor, the least side room), in the shape's own unit (px on the computer). Used while rules.json
# does not carry these (the compose tool builder's keys, named in its mail of 11:09 PM MT, Nov 30, 2026).
_TAB_RULE = {'upright_phone': (18, 15, 8), 'sideways_phone': (18, 15, 8), 'ipad': (26, 18, 8), 'computer': (38, 26, 11)}


def _tab_rule(RJ, shape):
    """-> (the kind's size, the floor, the least side room, where the numbers come from) for a tab's label on this
    shape, in the shape's own unit. From rules.json where it carries the new keys: shapes.<shape>.tab_label
    {"size", "min"}; shapes.<shape>.tab_label_inset, else tab_label_inset_pt times the shape's scale. Else the table
    above (rules.json still holds RULINGS-5 L15's 16 pt and 15, 14, 13)."""
    sh = (RJ.get('shapes', {}) or {}).get(shape, {}) or {}; tl = sh.get('tab_label')
    if isinstance(tl, dict) and 'size' in tl and 'min' in tl:
        ins = sh['tab_label_inset'] if 'tab_label_inset' in sh else RJ.get('tab_label_inset_pt', 8) * float(sh.get('scale', 1) or 1)
        return float(tl['size']), float(tl['min']), float(ins), 'rules.json'
    top, floor, ins = _TAB_RULE.get(shape, _TAB_RULE['upright_phone'])
    return float(top), float(floor), float(ins), 'dk/measure.py (rules.json does not carry correction 13 yet)'
_TOL = 0.05                                                                 # as compose.py: an overflow under 0.05 is not a miss


def _icon_w(icon, icon_h):
    """Width of an icon drawn icon_h high: from the part's size in parts/parts.json; a square if it is not there."""
    try:
        with open(os.path.join(ROOT, 'parts', 'parts.json'), encoding='utf-8') as f: P = json.load(f)
        sw, sh = P.get('parts', P)[icon]['size']; return icon_h * sw / sh, True
    except (OSError, ValueError, KeyError, TypeError): return icon_h, False


def _tab_words(el, strings):
    """The words of a tab element, or None if they cannot be read."""
    try:
        if el.get('text_key'): return strings.fill(el['text_key'], **(el.get('vars') or {}))
        if 'name_id' in el: return strings.names.name(el['name_id'])
        return str(el['text']) if 'text' in el else None
    except Exception: return None


def _long_hl(template, words, long_words, hl):
    """The `hl` words of a "break": "hl" element when its blanks hold their longest values: a layout names the value
    it draws (`"hl": ["Pyre Nova"]`), and the longest fill ends with another. Where the key ends with a blank and the
    drawn words end with an `hl` word, the tail of the longest fill after the key's last fixed words stands for it."""
    m = re.search(r'([^{}]*)\{\w+\}$', template or ''); lit = _clean(m.group(1)) if m else ''
    if not lit or not any(_clean(words).endswith(' ' + _clean(str(h))) for h in (hl or [])): return hl
    lw = _clean(long_words); i = lw.rfind(lit)
    return [lw[i + len(lit):].strip()] if i >= 0 and lw[i + len(lit):].strip() else hl


def fit_layout(path, text_scales=None, longest=False, quiet=False):
    """The layout lint (RULINGS-3 T1; asked by the lead, 2:23 AM MT, Nov 30, 2026). Every text element of one layout
    file is measured in its own box at Text size 100%, 125% and 150%, the way compose.py lays it:
      room = the box, less "pad" each side (default 8 on a plate of a button, tab, chip or field; the height of the
             box on a stepper; else 0), less the icon and the gap beside it;
      size = the element's size, times the Text size if the text grows ("scales" of the element, then "fixed_size",
             then the style's "scales" in styles.json);
      a text that grows may take one line more than its "lines" at 125% and 150%, if its box has the height.
    A miss: a line wider than the room, more lines than allowed, or the lines taller than the box. Type is never
    made smaller to pass. A file with "text_scale" at its top is laid out for that size and is checked at that size
    only. longest=True also counts as a miss a key that does not fit when its blanks hold their longest values.
    P2C-71: an element marked `"own_words": true` is a box a ruling sizes to its own words (a land's plaque is as wide
    as its land's name). The longest values are not put into it; it is checked against the words the layout gives it.
    The mark is allowed only where the element's "note" names the ruling; without one it is a miss. `false` is the
    same as not written; any other value is a miss.
    -> dict(file, texts, misses=[...], warns=[...], scales, own_words=[...]). Prints one line for each miss."""
    try: from dk import strings
    except ImportError: import strings
    with open(path, encoding='utf-8') as f: L = json.load(f)
    with open(os.path.join(ROOT, 'rules.json'), encoding='utf-8') as f: RJ = json.load(f)
    unit = float((RJ.get('shapes', {}).get(L.get('shape'), {}) or {}).get('scale', 1) or 1)     # the computer draws every size at 1.40 times (LR-K4 (1))
    inset = RJ.get('label_inset_pt', 8); tab_top, tab_floor, tab_inset, tab_src = _tab_rule(RJ, L.get('shape'))
    pair = RJ.get(PAIR_KEY)
    own = L.get('text_scale')
    scales_ = list(text_scales) if text_scales else ([float(own)] if own else [1, 1.25, 1.5])
    texts = []; misses = []; warns = []; tabs = []; marked = []; kept = []
    def walk(el, trail):
        if not isinstance(el, dict): return
        nm = el.get('name') or el.get('text_key') or el.get('name_id') or el.get('role') or '?'
        who = ' > '.join(trail + [str(nm)])
        if any(k in el for k in ('text_key', 'name_id', 'text')): texts.append((el, who))
        if el.get('role') == 'tab' and 'part' in el and 'size' in el and 'box' in el: tabs.append((el, who, ' > '.join(trail)))
        for c in el.get('children', []) or []: walk(c, trail + [str(nm)])
    for e in L.get('elements', []): walk(e, [])
    def judge(el, who, words, s, what, hl=None):
        st = el['style']; x, y, w, h = el['box']; role = el.get('role')
        pad = el.get('pad', inset if (role in _PAD_ROLES and 'part' in el) else (h if role == 'stepper' else 0))
        pl, pr = (pad, pad) if isinstance(pad, (int, float)) else pad
        if role == 'tab' and 'part' in el: pl, pr = max(pl, tab_inset), max(pr, tab_inset)        # correction 13: the side room is S.pad_s or more
        rw, rh = w - pl - pr, h; side = el.get('icon_side', 'left'); note = ''
        if el.get('icon'):
            ih = el.get('icon_h', round(h * 0.5, 2)); iw, known = _icon_w(el['icon'], ih)
            if side == 'top': rh -= ih + el.get('gap', 8)
            else: rw -= iw + el.get('gap', 8)
            if not known: note = f' (icon {el["icon"]} is not in parts.json; taken as a square)'
        grows = scales(st, el.get('scales'), el.get('fixed_size')); size = size_at(st, el['size'], s, element_scales=grows, shape=L.get('shape'))     # G2R-13 point 11
        kw = dict(weight=el.get('weight'), tracking_em=el.get('tracking_em')); lh = size * el.get('line_height', 1.2)
        nl = el.get('lines', 1); allowed = nl + (1 if (s > 1 and grows) else 0); wraps = nl > 1 or (s > 1 and grows)
        how_ = el.get('break') or ('sentence' if RJ.get('sentence_first') else None)          # the lead's mail of 9:43 PM MT, Dec 1, 2026: the sentence-end break for every text, by the switch of rules.json (the tool reads the same key)
        if wraps and how_ in ('sentence', 'hl', 'dot'):          # P2-57, P2C-31: the element's "break" key, judged by the same function the tool calls
            ll = broken(words, st, size, rw, how_, max_lines=line_cap(nl, el.get('break'), RJ, room_h=rh, line_h=lh), even=bool(RJ.get('sentence_even')), hl=hl if hl is not None else el.get('hl'), pair_last=pairs_last(pair, el.get('align', 'center')), **kw)[1]
            lw = [w_ for _l, w_ in ll]; ls_ = [l_ for l_, _w in ll]
            # the lead's mail of 1:16 AM MT, Dec 2, 2026, point 2 (f): where no way holds the breaker's lines stand; no MISS, no LOOK, one count in the run's last lines
            lit_ = [l_ for l_, e_ in zip(ls_, little_ends(ls_, words)) if e_]; nam_ = [a_ for a_, x_ in zip(ls_, name_ends(ls_)) if x_]
            if what == 'drawn' and (lit_ or nam_): kept.append(dict(file=path, element=who, at=s, words=words, lines=ls_, little=len(lit_), names=len(nam_), how=how_))
            used = len(lw); wide = max(lw) if lw else 0; over_y = used * lh - min(rh, allowed * lh) - 0.5
        elif wraps:
            # G2R-13 point 41: a centred paragraph keeps no last word alone (rules.json "pair_last_word": true); every wrapped paragraph where it says "all" (P2C-143 (s)): pairs_last, as the tool then draws it
            lw = line_widths(words, st, size, rw, pair_last=pairs_last(pair, el.get('align', 'center')), **kw); used = len(lw); wide = max(lw) if lw else 0
            over_y = used * lh - min(rh, allowed * lh) - 0.5
        else:
            used = 1; wide = width(words, st, size, **kw); over_y = lh - rh - 0.5
        over_x = wide - rw
        if over_x > _TOL or over_y > _TOL or used > allowed:
            why = []
            if over_x > _TOL: why.append(f'{"a word" if wraps else "the line"} is {wide:.1f} wide, the room is {rw:.1f} (over by {over_x:.1f})')
            if used > allowed: why.append(f'{used} lines, {allowed} allowed')
            elif over_y > _TOL: why.append(f'{used} line{"s" if used > 1 else ""} of {lh:.1f} need {used * lh:.1f} of height, the box has {rh:.1f}')
            return dict(file=path, element=who, at=s, what=what, words=words, style=st, size=round(size, 3), box=[x, y, w, h], room_w=round(rw, 2), room_h=round(rh, 2),
                        widest=round(wide, 2), lines_used=used, lines_allowed=allowed, grows=grows, why='; '.join(why) + note)
        return None
    notes = []          # a pending key filled under a blank's old name (ruled by the lead, 1:17 AM MT, Dec 1: a note now, one line per file; it fails once the text file carries the key)
    for el, who in texts:
        if 'style' not in el or 'size' not in el or 'box' not in el:
            misses.append(dict(file=path, element=who, at=None, what='drawn', words=str(el.get('text', '')), why='words with no "style", "size" or "box"')); continue
        try: _style(el['style'])
        except KeyError as e: misses.append(dict(file=path, element=who, at=None, what='drawn', words='', why=str(e))); continue
        key = el.get('text_key'); words = None; long_words = None
        try:
            if key:
                words = strings.fill(key, **(el.get('vars') or {}))
                for old_, new_ in strings.old_names(key, el.get('vars') or {}):
                    if (key, old_, new_) not in notes: notes.append((key, old_, new_))
                if strings.used(key): long_words = widest_fill(key, el['style'], el['size'])[0]
                if el.get(LONGEST_KEY) is not None:          # the lead's mail of 12:54 AM MT, Dec 2, 2026: the longest values are another key's bound
                    lw_, why_ = longest_as(key, str(el[LONGEST_KEY]), el['style'], el['size'])
                    if why_: misses.append(dict(file=path, element=who, at=None, what='rule', words=words, why=why_))
                    else: long_words = lw_
                if strings.get(key).get('kind') == 'rank_card': long_words = None
            elif 'name_id' in el: words = strings.names.name(el['name_id'])
            else: words = str(el['text'])
            if not key and el.get(LONGEST_KEY) is not None: misses.append(dict(file=path, element=who, at=None, what='rule', words=words, why=f'"{LONGEST_KEY}" stands on an element with a "text_key" only: it fills that key\'s blanks'))
        except strings.UnknownKey as e: misses.append(dict(file=path, element=who, at=None, what='drawn', words=str(el.get('text', '')), why=f'unknown key or id: {e}')); continue
        except strings.Unfilled as e:
            words = str(el['text']) if 'text' in el else strings.longest(key)
            warns.append(dict(file=path, element=who, at=None, what='drawn', words=words, why=f'a blank is left unfilled ({e}); measured with "{words}"'))
        ck = (el.get('vars') or {}).get('clock') if key else None          # P2C-106 (a): the clock has one form on every screen
        if ck is not None and not strings.clock_ok(ck):
            digits = any(ch.isdigit() for ch in str(ck))          # P2C-111 (e): a clock filled with no digit is a miss too (a fixture gives the time)
            misses.append(dict(file=path, element=who, at=None, what='rule', words=words, why=(
                f'P2C-106 (a): the clock is written with two digits of minutes, a colon and two of seconds (`03:30`); `{key}` is filled with clock="{ck}"' if digits else
                f'P2C-106 (a), P2C-111 (e): the clock is written with two digits of minutes, a colon and two of seconds (`03:30`); `{key}` is filled with clock="{ck}", which holds no time (the fixture gives one)')))
        if el.get(OWN_WORDS, False) is not False:          # P2C-71; false is the same as not written (as compose.py reads it)
            if el[OWN_WORDS] is not True: misses.append(dict(file=path, element=who, at=None, what='rule', words=words, why=f'P2C-71: "{OWN_WORDS}" is true or false; this one is {el[OWN_WORDS]!r}'))
            else:
                ruling = ', '.join(dict.fromkeys(_RULING_NAME.findall(str(el.get('note', '')))))
                marked.append(dict(file=path, element=who, words=words, key=key, ruling=ruling or None))
                if not ruling: misses.append(dict(file=path, element=who, at=None, what='rule', words=words,
                                                  why=f'P2C-71: "{OWN_WORDS}" is allowed only where a ruling sizes a box to its own words, and the element\'s "note" names that ruling (as `P2C-50 (b)`); this one has no such note'))
                long_words = None          # the box holds its own words only: the longest values are not put into it
        if (el.get('role') == 'badge' or str(el.get('part', '')).split('.')[0] == 'badge') and not scales(el['style'], el.get('scales'), el.get('fixed_size')):
            warns.append(dict(file=path, element=who, at=None, what='rule', words=words, why='RULINGS-5 L2: the word on a badge grows with Text size, and its plate with it; this one is set not to grow'))
        for s in scales_:
            m = judge(el, who, words, s, 'drawn')
            if m: misses.append(m)
            if long_words and long_words != words:
                m2 = judge(el, who, long_words, s, 'longest values', hl=_long_hl(strings.get(key)['text'], words, long_words, el.get('hl')) if el.get('break') == 'hl' else None)
                if m2 and not m: (misses if longest else warns).append(m2)
    # G2R-13 correction 13 (it re-rules RULINGS-5 L15 (3)): a set of tabs is the tabs of one parent, in all its rows
    sets_ = {}; R13 = 'G2R-13 correction 13'
    for el, who, parent in tabs: sets_.setdefault(parent, []).append((el, who))
    u = 'px' if unit != 1 else 'pt'; tol = 0.05
    for parent, tset in sorted(sets_.items()):
        sizes = sorted({round(float(el['size']), 2) for el, _ in tset}); said = ', '.join(f'{v:g}' for v in sizes) + f' {u}'
        names = ', '.join(who.split(' > ')[-1] for _, who in tset); where = (parent + ' > ' if parent else '') + f'set of {len(tset)} tabs ({names})'
        miss = lambda why: misses.append(dict(file=path, element=where, at=None, what='rule', words='', why=why))
        look = lambda why: warns.append(dict(file=path, element=where, at=None, what='rule', words='', why=why))
        if len(sizes) > 1: miss(f'{R13}: every tab of one set wears one size, in every row; this set has {said}')
        if sizes[0] < tab_floor - tol: miss(f'{R13}: a tab label is never under the floor, {tab_floor:g} {u} on this shape; this set has {said}')
        if sizes[-1] > tab_top + tol:
            look(f'{R13}: a tab label is at its kind\'s size, {tab_top:g} {u} on this shape, or lower; this set has {said} (right only on a plate taller than the kind\'s: G2R-13 point 14)')
        two = [who.split(' > ')[-1] for el, who in tset if el.get('lines', 1) > 1 and float(el['size']) > tab_floor + tol]
        if two: miss(f'{R13} (d): a label takes two lines only at the floor, {tab_floor:g} {u}; at {said} two lines are given to {", ".join(two)}')
        if len(sizes) == 1 and sizes[0] < tab_top - tol:
            # under the kind's size: would step (b) hold at the kind's size in the rows the set has? Then the set stepped down too soon
            rws = {}
            for el, _ in tset: rws.setdefault(round(el['box'][1], 1), []).append(el)
            rws = [sorted(r, key=lambda e: e['box'][0]) for _, r in sorted(rws.items())]
            wd = [[(_tab_words(e, strings), e) for e in r] for r in rws]
            if all(w for r in wd for w, _ in r):
                def beside(e):          # the room beside a tab's word: the rule's least or the tab's own "pad" where that is more (the rivets' reach, P2C-135 (a); the lead's mail of 12:54 AM MT, Dec 2, 2026; asked by the layout library builder, item F of its OPEN-23.md)
                    p = e.get('pad', 0); a, b = (p, p) if isinstance(p, (int, float)) else p
                    return max(a, tab_inset) + max(b, tab_inset)
                need = [[width(w, e['style'], tab_top, e.get('weight'), e.get('tracking_em')) + beside(e) for w, e in r] for r in wd]
                grid = len(rws) > 1 and len({len(r) for r in rws}) == 1 and all(abs(a['box'][0] - b['box'][0]) <= 0.5 for r in rws[1:] for a, b in zip(rws[0], r))
                if grid: need = [[max(col) for col in zip(*need)]] * len(rws)        # the columns line up: each as wide as its widest word asks
                room = [sum(e['box'][2] for e in r) for r in rws]
                if all(sum(n) <= rm + tol for n, rm in zip(need, room)):
                    look(f'{R13}: this set is at {said}, under the kind\'s {tab_top:g} {u}; yet in the rows it has every label holds on one line at {tab_top:g} {u} with its side room beside it ({tab_inset:g} {u}, or the tab\'s own "pad" where that is more) (step (b)). '
                         'A set goes under the kind\'s size only when the most rows its view allows do not hold it')
    if not quiet:
        pc = lambda s: f'{s * 100:g}%'
        print(f'{path}: {len(texts)} texts at ' + ', '.join(pc(s) for s in scales_) + (f' (the file is laid out for {pc(float(own))})' if own and not text_scales else '')
              + f': {len(misses)} miss{"es" if len(misses) != 1 else ""}' + (f', {len(warns)} to look at' if warns else '') + (f', {len(notes)} old blank name{"s" if len(notes) != 1 else ""}' if notes else '')
              + (f', {len(marked)} box{"es" if len(marked) != 1 else ""} marked "{OWN_WORDS}"' if marked else ''))
        for key_, old_, new_ in notes:
            print(f'  NOTE: {path}: `{key_}` is filled with the old blank `{old_}=`; the new one is `{new_}=` ({strings.get(key_).get("pending") or strings.get(key_).get("new")}). It fills while the key is pending and fails once the text file carries it')
        for tag, lst in (('MISS', misses), ('LOOK', warns)):
            for m in lst:
                at = f' at {pc(m["at"])}' if m.get('at') else ''; lv = ' with the longest values' if m['what'] == 'longest values' else ''
                bx = f' box {[round(v, 2) for v in m["box"]]}, {m["style"]} {m["size"]:g}' + (' (grows)' if m['grows'] else ' (does not grow)') + ':' if 'box' in m else ':'
                wd = f' "{m["words"]}"' if m.get('words') or 'box' in m else ''
                print(f'  {tag}{at}{lv}: {m["element"]}:{wd}{bx} {m["why"]}')
    return dict(file=path, texts=len(texts), misses=misses, warns=warns, scales=scales_, notes=notes, own_words=marked, kept=kept)


# ---------------------------------------------------------------------------------------------- --card-bodies

_CARD_KINDS = [   # (kind, what it is, test on the key)
    ('New weapon, rank 1', 'the one sentence', lambda k: re.fullmatch(r'card\.weapon\.[a-z_]+\.desc', k)),
    ('Weapon rank card, ranks 2 to 5', 'stat tags side by side, three spaces apart', lambda k: re.fullmatch(r'card\.weapon\.[a-z_]+\.rank\d', k)),
    ('Evolved form', 'one or two sentences', lambda k: re.fullmatch(r'card\.evolved\.[a-z_]+\.desc', k)),
    ('Fusion', 'one or two sentences', lambda k: re.fullmatch(r'card\.fusion\.[a-z_]+\.desc', k)),
    ('Relic, the sentence (rank 1 only)', 'one sentence', lambda k: re.fullmatch(r'card\.relic\.[a-z_]+\.desc', k)),
    ('Relic, one stat line', 'one line', lambda k: re.fullmatch(r'card\.relic\.[a-z_]+\.[a-z_]+', k) and not k.endswith('.desc')),
    ('Mutation stage, its line', 'one sentence', lambda k: re.fullmatch(r'card\.mutation\.[a-z_]+\.line', k)),
    ('Mutation stage, its name', 'a name', lambda k: re.fullmatch(r'card\.mutation\.[a-z_]+\.name', k), ('item_name', 'ink_text')),
    ('Mutation stage, the count', 'Stage n of 3', lambda k: k == 'card.mutation.stage'),
    ('Fallback card (Heal, Gold)', 'one sentence', lambda k: re.fullmatch(r'run\.card\.fallback_[a-z]+_text', k)),
    ('Card foot: partner or mount line', 'one line under the body', lambda k: k.startswith('run.card.partner_') or k == 'run.card.mutation_line'),
    ('One stat line on its own', 'a tag', lambda k: k.startswith(('card.stat.', 'card.count.'))),
    ('Chest prize: rank change', 'one line', lambda k: k == 'run.chest.rank_change'),
    ('Chest prize: gold', 'a number', lambda k: k == 'run.chest.gold', ('item_name',)),      # RULINGS-5 TT3: drawn in Vollkorn Bold
    ('Chest prize: no rank to give', 'one sentence', lambda k: k == 'run.chest.overflow'),
    ('Chest choice (evolve or fuse): what it uses', 'one or two sentences', lambda k: k.startswith('run.chest.choice_uses_')),
    ('Chest choice: the mount line', 'one sentence', lambda k: k.startswith('run.chest.choice_mount_')),
    ('Chest choice: what it closes or keeps', 'one sentence', lambda k: k.startswith(('run.chest.choice_closes', 'run.chest.choice_keeps'))),
    ('Chest: helper under Not now', 'one sentence', lambda k: k == 'run.chest.not_now_helper'),
    ('Reward line on Victory and Defeat', 'one line', lambda k: k in ('run.result.weapon_revealed', 'run.result.weapon_price', 'run.result.mount_won', 'run.result.land_open', 'run.result.look_won', 'run.result.achievement_moved')),
    ('Found-weapon caption', 'one sentence', lambda k: k == 'run.found.banner'),
]
_RELIC_NOT_RANK1 = {'quiver': ('extra_damage',)}   # STATED GAME-PLAN-text.md line 848: Quiver's extra shot damage line shows at ranks 2 and 4 only
_CARD_STYLES = ('ink_text', 'small')       # the card style of the level-up pilot layout (on parchment), and plain small text; faces from styles.json


def card_bodies(out_path=None, quiet=False):
    """For the level-up, chest and reward layout writers: the tallest body of each kind of card at Text size 100%,
    125% and 150%: lines, and height in pt at line height 1.2, in the room the text file gives (asked by the lead,
    2:23 AM MT, Nov 30, 2026). Writes list/card_bodies.md."""
    try: from dk import strings
    except ImportError: import strings
    import subprocess
    out_path = out_path or os.path.join(ROOT, 'list', 'card_bodies.md')
    def measure_key(k, st):
        r = strings.get(k); w, size, nl = r['room']; out = {}
        if r.get('kind') == 'rank_card':
            for s in SCALES:
                z = size * s; rws = flow(r['lines'], st, z, w, width('n   n', st, z) - width('nn', st, z)); out[s] = (len(rws), max(width(x, st, z) for x in r['lines']))
            out['one'] = width('   '.join(r['lines']), st, size * 1.5)
            return out, '   '.join(r['lines'])
        t = widest_fill(k, st, size)[0]
        for s in SCALES: lw = line_widths(t, st, size * s, w) or [0.0]; out[s] = (len(lw), max(lw))
        out['one'] = width(t, st, size * 1.5)
        return out, t
    rows = []; allkeys = strings.keys()
    for kind, what, test, *own in _CARD_KINDS:
        kind_styles = own[0] if own else _CARD_STYLES
        ks = [k for k in allkeys if test(k) and strings.get(k)['room']]
        if not ks: continue
        rooms = sorted({strings.get(k)['room'] for k in ks})
        for room in rooms:
            kk = [k for k in ks if strings.get(k)['room'] == room]
            for st in kind_styles:
                res = {k: measure_key(k, st) for k in kk}; d = dict(kind=kind, what=what, n=len(kk), room=room, style=st, at={})
                for s in SCALES:
                    top = max(kk, key=lambda k: (res[k][0][s][0], res[k][0][s][1])); nlines = res[top][0][s][0]
                    d['at'][s] = dict(lines=nlines, height=nlines * room[1] * s * 1.2, key=top, words=res[top][1], wide=max(res[k][0][s][1] for k in kk),
                                      one=max(res[k][0]['one'] for k in kk), over=len([k for k in kk if res[k][0][s][0] > room[2]]), too_wide=len([k for k in kk if res[k][0][s][1] > room[0] + EPS]))
                rows.append(d)
    # a relic's whole rank 1 body: the sentence, then its stat lines as tags side by side that wrap (RULINGS-5 TT2)
    relic = []
    for rid in sorted({k.split('.')[2] for k in allkeys if k.startswith('card.relic.')}):
        for st in _CARD_STYLES:
            dk_ = f'card.relic.{rid}.desc'; desc = measure_key(dk_, st)[0]; bw, dsz, _n = strings.get(dk_)['room']
            stats = [k for k in allkeys if k.startswith(f'card.relic.{rid}.') and not k.endswith('.desc') and k.split('.')[-1] not in _RELIC_NOT_RANK1.get(rid, ())]
            tags = [widest_fill(k, st, strings.get(k)['room'][1])[0] for k in stats]; tsz = strings.get(stats[0])['room'][1]; at = {}
            for s in SCALES:
                z = tsz * s; rws = flow(tags, st, z, bw, width('n   n', st, z) - width('nn', st, z))
                at[s] = (desc[s][0], len(rws), desc[s][0] * dsz * s * 1.2 + len(rws) * z * 1.2)
            relic.append(dict(id=rid, style=st, stats=len(stats), at=at, tags='   '.join(tags)))
    now = subprocess.run(['date', '+%b %-d, %Y, %-I:%M %p MT'], capture_output=True, text=True, env=dict(os.environ, TZ='America/Boise')).stdout.strip()
    esc = lambda s: str(s).replace('|', '\\|'); rmf = lambda r: f'{r[0]:g}/{r[1]:g}/{r[2]}'
    o = ['# Card bodies: the tallest body of each kind of card at Text size 100%, 125% and 150%', '',
         f'Written by `python3 -m dk.measure --card-bodies` on {now}. Do not edit by hand; run it again.', '',
         '## How to read it', '',
         '- MEASURED by `dk/measure.py` in the real typeface (proof: `dk/tests/MEASURE-PROOF.md`). Words: `game-plan/GAME-PLAN-text.md`, each blank at its widest value. Room: width / size / most lines, as the text file gives it (STATED there).',
         '- Each cell is the tallest key of that kind: lines, then height in pt = lines x size x Text size x 1.2 (line height 1.2 is the tool\'s default, STATED `SCHEMA.md`). Card text is reading text, so it grows (RULINGS-3 T1 (1)).',
         f'- Two styles are given. `ink_text` ({face_of("ink_text")}) is the style the level-up pilot layout draws card words in (STATED `proof/hand_layouts/levelup_upright_phone.json`); `small` ({face_of("small")}) is plain small text. The faces are read from `styles.json` at this run. The layout\'s style decides; use the row of the style you draw in. A name and a number (the mutation stage name, the chest\'s gold) are given in `item_name` ({face_of("item_name")}) and in `ink_text`.',
         '- "over" counts the keys of that kind that need more lines than the room has at that size. At 125% and 150% one line more is allowed where the card has the height (T1 (2)); the card must grow to the height given here. '
         '"too wide" counts keys where one word or one tag alone is wider than the room.',
         '- Ruling 2 of the lead (2:23 AM MT, Nov 30, 2026): widen before wrapping where the card has room. The last column of the second table gives the width a one-line kind needs to stay on one line at 150%.',
         '- T1 (3): a screen that offers a choice shows every choice without scrolling at every size. So the height to plan for is the 150% column.', '',
         '## The table', '',
         '| kind of card text | keys | room | style | 100%: lines, height | 125%: lines, height | 150%: lines, height | over the room at 100 / 125 / 150% | tallest key at 150% |', '|---|---|---|---|---|---|---|---|---|']
    for d in rows:
        c = lambda s: f'{d["at"][s]["lines"]}, {d["at"][s]["height"]:.1f} pt'
        tw = sum(d['at'][s]['too_wide'] for s in SCALES)
        o.append(f'| {d["kind"]} ({d["what"]}) | {d["n"]} | {rmf(d["room"])} | {d["style"]} | {c(1)} | {c(1.25)} | {c(1.5)} | ' + ' / '.join(str(d['at'][s]['over']) for s in SCALES)
                 + (f'; too wide: {tw}' if tw else '') + f' | `{d["at"][1.5]["key"]}` |')
    o += ['', '## The words of the tallest key of each kind at 150%', '', '| kind | style | key | words | widest line at 150% as wrapped (pt) | room width (pt) | width the widest key of the kind needs to stay on one line at 150% (pt) |', '|---|---|---|---|---|---|---|']
    for d in rows:
        if d['style'] in ('ink_text', 'item_name') and not (d['style'] == 'ink_text' and any(e is not d and e['kind'] == d['kind'] and e['room'] == d['room'] and e['style'] == 'item_name' for e in rows)): a = d['at'][1.5]; o.append(f'| {d["kind"]} | {d["style"]} | `{a["key"]}` | `{esc(a["words"])}` | {a["wide"]:.1f} | {d["room"][0]:g} | {a["one"]:.1f} |')
    o += ['', '## A relic\'s whole body at rank 1', '',
          'STATED `GAME-PLAN-text.md` section 13: "A relic card shows its name (catalogue), the sentence on rank 1 only, and its stat lines on every rank". '
          'STATED RULINGS-5 TT2: relic stat lines are tags side by side that wrap, as weapon rank lines are. So: the sentence, then the tags three spaces apart in the body\'s width '
          '(250 pt, the sentence\'s room and the rank card\'s; that the tags take this width is MY READING, text tools builder), with no gap between the two. '
          'Quiver\'s extra shot damage line is left out: it shows at ranks 2 and 4 only (STATED line 848). At ranks 2 to 5 a relic card has its tags only, so rank 1 is the tallest. '
          'Height = sentence lines x 13 x Text size x 1.2 + tag rows x 11 x Text size x 1.2.', '',
          '| relic | style | tags at rank 1 | 100%: sentence lines + tag rows, height | 125% | 150% | the tags, widest values |', '|---|---|---|---|---|---|---|']
    for d in relic:
        c = lambda s: f'{d["at"][s][0]} + {d["at"][s][1]}, {d["at"][s][2]:.1f} pt'
        o.append(f'| `{d["id"]}` | {d["style"]} | {d["stats"]} | {c(1)} | {c(1.25)} | {c(1.5)} | `{esc(d["tags"])}` |')
    for st in _CARD_STYLES:
        parts = []
        for s in SCALES:
            hi = max(d['at'][s][2] for d in relic if d['style'] == st); who = [d['id'] for d in relic if d['style'] == st and abs(d['at'][s][2] - hi) < 0.01]
            parts.append(f'{hi:.1f} pt at {s * 100:g}% (' + ', '.join(f'`{w}`' for w in who) + ')')
        o += ['', f'Tallest relic body at rank 1 in `{st}`: ' + '; '.join(parts) + '.']
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, 'w', encoding='utf-8') as f: f.write('\n'.join(o).rstrip('\n') + '\n')
    if not quiet: print(f'{len(rows)} rows for {len({d["kind"] for d in rows})} kinds of card text; wrote {out_path}')
    return dict(rows=rows, relic=relic)


def main(argv):
    if '--fit-all' in argv:
        out = argv[argv.index('--out') + 1] if '--out' in argv else None
        fit_all(out); return 0
    if '--card-bodies' in argv:
        out = argv[argv.index('--out') + 1] if '--out' in argv else None
        card_bodies(out); return 0
    if '--fit-layout' in argv:
        ts = None; rest = []; it = iter(argv)
        for a in it:
            if a == '--text-scale': ts = [float(next(it))]
            elif not a.startswith('--'): rest.append(a)
        if not rest: print('give one layout file or more: python3 -m dk.measure --fit-layout layouts/x_upright_phone.json'); return 2
        bad = 0; marked = []; kept = []
        for p in rest:
            try: r = fit_layout(p, ts, '--longest' in argv); bad += len(r['misses']); marked += r['own_words']; kept += r['kept']
            except (OSError, ValueError) as e: print(f'{p}: could not be read: {e}'); bad += 1
        if marked:          # P2C-71: the run's report lists every marked box by layout and name, with their count
            print(f'Boxes marked "{OWN_WORDS}" (P2C-71: sized to their own words by a ruling; the longest values are not put into them): {len(marked)} in {len({d["file"] for d in marked})} layout{"s" if len({d["file"] for d in marked}) != 1 else ""}')
            for d in marked: print(f'  OWN: {d["file"]}: {d["element"]}: "{d["words"]}"' + (f' ({d["ruling"]})' if d['ruling'] else ' (no ruling named in its note: a MISS above)'))
        if kept:          # the lead's mail of 1:16 AM MT, Dec 2, 2026, point 2 (f): a count, not a MISS and not a LOOK
            lit_ = [d for d in kept if d['little']]; nam_ = [d for d in kept if d['names']]; nf = lambda ds: len({d['file'] for d in ds})
            print(f'The line rule: {len(lit_)} text{"s" if len(lit_) != 1 else ""} in {nf(lit_)} layout{"s" if nf(lit_) != 1 else ""} keep a line that ends on a little word, '
                  f'and {len(nam_)} in {nf(nam_)} a line that ends inside a name (two words with capitals, or a name of the catalogue), as drawn at the sizes read. The breaker\'s lines stand there: no way holds on the same count of lines, the words are all in capitals, or the text is laid by its own "break"')
        return 1 if bad else 0
    if len(argv) >= 3:
        t, st, size = argv[0], argv[1], float(argv[2]); print(f'{width(t, st, size):.2f} pt wide, capitals {cap_height(st, size):.2f} pt')
        if len(argv) >= 4: print('\n'.join(wrap(t, st, size, float(argv[3]))))
        return 0
    print(__doc__); return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
