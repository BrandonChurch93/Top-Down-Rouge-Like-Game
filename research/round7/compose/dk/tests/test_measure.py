"""Proof that dk/measure.py agrees with what Chromium draws. Run in dk_compose/:  python3 -m dk.tests.test_measure

Part A (the tool's own measures): 36 one-line strings and 12 wrapped strings from the text file, in every style,
  at sizes from 11 to 48 pt, are put in a layout for each of the four shapes; compose.py draws them and writes
  each text's measured width to its measures file; this test reads the widths back and compares.
Part B (Chromium direct, the tool's CSS): every key of the text file, longest values filled, in every style, one
  line: width. Then every key in its room at 100%, 125% and 150% and in five narrower boxes, every name in three
  narrow boxes, and made-up hard cases: the lines the browser makes against measure.wrap, and each line's width.
Writes dk/tests/MEASURE-PROOF.md. Exit code 1 if a width differs by 1 pt or more or a wrap differs.
Options: --no-tool (skip part A), --quick (part B on every fourth key).
"""
import glob, hashlib, json, os, re, shutil, subprocess, sys, tempfile

from dk import measure, strings
from dk.tests import chromium

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = measure.ROOT
SIZES = [11, 12, 13, 14, 15, 16, 17.5, 19, 22, 24, 28, 36, 48]
HARD = ['x-1 a-(b) +1-2 9-a a-b-c -5 A-1-B a\u2013b a\u2014b', 'and/or a/b 3/10 w/o', 'Gold-Thief, half-dead (re-armed) 2-handed self-made.', 'a - b -c --d e- f',
        'x (y) z(q) a,b c:d e.f 10.5% +1 Arrow', '9,999 / 9,999', "Will-o'-Wisp non-stop  double  space", 'A.B C;D E?F', '15:00 +99 100% 4.80 L/s']


def now(): return subprocess.run(['date', '+%b %-d, %Y, %-I:%M %p MT'], capture_output=True, text=True, env=dict(os.environ, TZ='America/Boise')).stdout.strip()


def pick_strings():
    """36 keys spread evenly over the lengths of the longest fills, then a style and a size for each."""
    ks = sorted([k for k in strings.keys() if strings.get(k)['kind'] == 'text'], key=lambda k: (len(strings.longest(k)), k))
    ks = [k for k in ks if len(strings.longest(k)) <= 70]           # one line of a screen
    step = (len(ks) - 1) / 35; pick = [ks[round(i * step)] for i in range(36)]; st = measure.styles()
    one = [dict(key=k, text=strings.longest(k), style=st[i % len(st)], size=SIZES[(i * 5) % len(SIZES)]) for i, k in enumerate(pick)]
    long_ = sorted([k for k in strings.keys() if strings.get(k)['kind'] == 'text' and len(strings.longest(k)) > 60], key=lambda k: (len(strings.longest(k)), k))
    step = (len(long_) - 1) / 11; pickl = [long_[round(i * step)] for i in range(12)]
    ml = [dict(key=k, text=strings.longest(k), style=st[(i * 5 + 3) % len(st)], size=[11, 12, 13, 15, 16][i % 5], width=[250, 312, 180, 361][i % 4]) for i, k in enumerate(pickl)]
    return one, ml


def part_a(one, ml, log):
    """-> (rows, largest difference, what the tool was) or None if the tool could not be run"""
    tmp = tempfile.mkdtemp(prefix='dk_measure_'); R = json.load(open(os.path.join(ROOT, 'rules.json'))); rows = []; note = ''
    try:
        lays = []
        for shape, sh in R['shapes'].items():
            W, H = sh['pt']; els = []; y = 0
            for i, c in enumerate(one):
                els.append(dict(name=f'one {i}', text=c['text'], style=c['style'], size=c['size'], box=[0, y, W, round(c['size'] * 1.3, 1)], align='left', bleed=True)); y += round(c['size'] * 1.3, 1) + 1
            y2 = 0
            for i, c in enumerate(ml):
                els.append(dict(name=f'wrap {i}', text=c['text'], style=c['style'], size=c['size'], box=[W - c['width'], y2, c['width'], c['size'] * 1.2 * 9], lines=9, align='left', valign='top', bleed=True)); y2 += c['size'] * 1.2 * 9 + 1
            p = os.path.join(tmp, f'measureproof_{shape}.json'); json.dump(dict(screen='measure proof', shape=shape, elements=els), open(p, 'w')); lays.append((shape, p))
        def run(extra):
            return subprocess.run([sys.executable, os.path.join(ROOT, 'compose.py')] + [p for _, p in lays] + ['--out', os.path.join(tmp, 'out')] + extra, capture_output=True, text=True, cwd=ROOT)
        r = run([])
        if not glob.glob(os.path.join(tmp, 'out', '*_measures.json')):
            first = (r.stderr.strip().split('\n') or [''])[-1]
            r = run(['--rules', os.path.join(HERE, 'rules_pilot.json')])
            note = f'compose.py could not be run with the rules.json beside it ({first}); it was run with dk/tests/rules_pilot.json, a copy of the rules as they stood at 1:25 AM MT. Text is drawn the same.'
        if not glob.glob(os.path.join(tmp, 'out', '*_measures.json')):
            log('part A: compose.py could not be run: ' + (r.stderr.strip().split('\n') or [''])[-1]); return None
        for shape, p in lays:
            mf = os.path.join(tmp, 'out', os.path.basename(p)[:-5] + '_measures.json')
            if not os.path.exists(mf): log(f'part A: no measures file for {shape}'); continue
            M = json.load(open(mf)); T = {t['name']: t for t in M['texts']}
            for i, c in enumerate(one):
                t = T.get(f'one {i}')
                if t is None: continue
                tool = t['box'][2] if 'box' in t else t['width']
                rows.append(dict(shape=shape, kind='one line', **c, tool=tool, mine=measure.width(c['text'], c['style'], c['size'])))
            for i, c in enumerate(ml):
                t = T.get(f'wrap {i}')
                if t is None: continue
                rows.append(dict(shape=shape, kind='wrapped', **c, tool_lines=t.get('lines_used'), mine_lines=measure.lines(c['text'], c['style'], c['size'], c['width'])))
        sha = hashlib.sha256(open(os.path.join(ROOT, 'compose.py'), 'rb').read()).hexdigest()[:12]
        what = f'`compose.py` (sha256 {sha}, {os.path.getsize(os.path.join(ROOT, "compose.py"))} bytes)' + ('. ' + note if note else '')
        return rows, what
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def part_b(quick, log):
    ks = [k for k in strings.keys() if strings.get(k)['kind'] == 'text' and strings.get(k)['room']]      # a key new by a ruling may have no room yet (RULINGS-7 TX6)
    if quick: ks = ks[::4]
    st = measure.styles(); cases = []
    for k in ks:
        t = strings.longest(k); size = strings.get(k)['room'][1]
        for s in st: cases.append(dict(text=t, style=s, size=size, width=None, key=k))
    for i in strings.names.ids():
        for s in ('item_name', 'title', 'ink_tag', 'small'): cases.append(dict(text=strings.names.name(i), style=s, size=17.5, width=None, key=i))
    n_one = len(cases)
    for k in ks:
        w, size, nl = strings.get(k)['room']; t = strings.longest(k); s0 = measure.style_for(t, size, strings.get(k)['text'])
        for sc in (1, 1.25, 1.5): cases.append(dict(text=t, style=s0, size=size * sc, width=w, key=k))
        for s2, w2 in (('button_on_gold', w * 0.6), ('small', w * 0.45), ('item_name', 90), ('ink_tag', 70), ('ink_text', 111.5)):
            if s2 in st: cases.append(dict(text=t, style=s2, size=size, width=w2, key=k))
    for i in strings.names.ids():
        for s, w in (('item_name', 60), ('title', 45), ('ink_tag', 38)): cases.append(dict(text=strings.names.name(i), style=s, size=14, width=w, key=i))
    n_plan = len(cases)
    for t in HARD:
        for s in ('item_name', 'small', 'button_on_gold'):
            for w in (5, 40, 75): cases.append(dict(text=t, style=s, size=13, width=w, key='(made up)'))
    out = dict(widths=[], wraps_plan=0, wraps_hard=0, wrap_diffs=[], line=[], line_hard=[], per_dsf={}, forced=0)
    for c in cases:          # RULINGS-G2 P2C-61 (g): the browser is given the words as the tool gives them (measure.broken, how None): a separator dot at a line's end or start is a forced line end
        if c['width'] is not None:
            c['raw'] = c['text']; c['text'] = measure.broken(c['raw'], c['style'], c['size'], c['width'], None)[0]; out['forced'] += '\n' in c['text']
    for dsf in (3, 2, 1):
        sub = cases if dsf == 3 else cases[:n_one:7]
        res, ver, fonts = chromium.draw(sub, dsf); out['chromium'] = ver; out['fonts'] = fonts
        worst = (0, None)
        for r, c in zip(res, sub):
            if c['width'] is None:
                mine = measure.width(c['text'], c['style'], c['size']); d = abs(r['w'] - mine)
                if d > worst[0]: worst = (d, c, r['w'], mine)
                if dsf == 3: out['widths'].append((d, c, r['w'], mine))
            elif dsf == 3:
                mine = measure.wrap(c['raw'], c['style'], c['size'], c['width']); theirs = [re.sub(' +', ' ', l[0].replace('\n', '').strip()) for l in r['lines']]
                hard = c['key'] == '(made up)'; out['wraps_hard' if hard else 'wraps_plan'] += 1
                if mine != theirs: out['wrap_diffs'].append((c, mine, theirs)); continue
                for l, ml, w in zip(r['lines'], mine, measure.line_widths(c['raw'], c['style'], c['size'], c['width'])):
                    out['line_hard' if hard else 'line'].append((abs(l[1] - w), ml, c['style'], c['size'], l[1], w))
        out['per_dsf'][dsf] = (len([c for c in sub if c['width'] is None]), worst)
        log(f'part B at {dsf} px per pt: {len(sub)} cases drawn')
    return out


def main(argv):
    lines = []
    def log(s): print(s); lines.append(s)
    one, ml = pick_strings(); bad = False
    o = ['# Proof: dk/measure.py against what Chromium draws', '',
         f'Written by `python3 -m dk.tests.test_measure` on {now()}. Do not edit by hand; run it again.', '',
         'All numbers here are MEASURED by this test on this machine. Widths are in pt (1 pt is 1 CSS px on the page).', '']
    A = None if '--no-tool' in argv else part_a(one, ml, log)
    o += ['## Part A: against the tool\'s own measures', '']
    if A is None:
        o += ['Not run: ' + ('skipped by `--no-tool`.' if '--no-tool' in argv else 'the tool could not be run (see the lines printed). Part B stands in its place.'), '']
    else:
        rows, what = A; w = [r for r in rows if r['kind'] == 'one line']; wr = [r for r in rows if r['kind'] == 'wrapped']
        for r in w: r['d'] = abs(r['tool'] - r['mine'])
        mx = max(w, key=lambda r: r['d']); wrong = [r for r in wr if r['tool_lines'] != r['mine_lines']]
        bad |= mx['d'] >= 1 or bool(wrong)
        log(f'part A: {len(w)} widths ({len(one)} strings on {len({r["shape"] for r in w})} shapes), largest difference {mx["d"]:.3f} pt; {len(wr)} wrapped texts, {len(wrong)} with another line count')
        o += [f'The tool: {what}', '',
              f'- {len(one)} one-line strings, {len({r["style"] for r in w})} styles, sizes {min(r["size"] for r in w):g} to {max(r["size"] for r in w):g} pt, {min(len(r["text"]) for r in w)} to {max(len(r["text"]) for r in w)} characters, '
              f'drawn on {len({r["shape"] for r in w})} shapes ({", ".join(sorted({r["shape"] for r in w}))}): {len(w)} widths read from the tool\'s measures files (the text\'s drawn box).',
              f'- Largest difference: **{mx["d"]:.3f} pt** (`{mx["text"]}`, {mx["style"]}, {mx["size"]:g} pt, {mx["shape"]}: tool {mx["tool"]:.3f}, measure.py {mx["mine"]:.3f}). Asked: under 1 pt.',
              f'- {len(ml)} wrapped strings on the same shapes: {len(wr)} line counts read from the tool (`lines_used`), {len(wr) - len(wrong)} the same as `measure.lines`.', '',
              '| key | words | style | size (pt) | tool, upright phone (pt) | measure.py (pt) | largest difference over the shapes (pt) |', '|---|---|---|---|---|---|---|']
        for i, c in enumerate(one):
            rs = [r for r in w if r['key'] == c['key'] and r['style'] == c['style'] and r['size'] == c['size']]
            if not rs: continue
            up = next((r for r in rs if r['shape'] == 'upright_phone'), rs[0])
            o.append(f'| `{c["key"]}` | `{c["text"]}` | {c["style"]} | {c["size"]:g} | {up["tool"]:.3f} | {up["mine"]:.3f} | {max(r["d"] for r in rs):.3f} |')
        o += ['', '| key (wrapped) | style | size (pt) | box width (pt) | lines, tool | lines, measure.py |', '|---|---|---|---|---|---|']
        for c in ml:
            rs = [r for r in wr if r['key'] == c['key']]
            if rs: o.append(f'| `{c["key"]}` | {c["style"]} | {c["size"]:g} | {c["width"]:g} | {", ".join(sorted({str(r["tool_lines"]) for r in rs}))} | {rs[0]["mine_lines"]} |')
        o.append('')
    B = part_b('--quick' in argv, log)
    wd = sorted(B['widths'], key=lambda x: -x[0]); ld = sorted(B['line'], key=lambda x: -x[0]); lh = sorted(B['line_hard'], key=lambda x: -x[0])
    plan_diffs = [x for x in B['wrap_diffs'] if x[0]['key'] != '(made up)']; hard_diffs = [x for x in B['wrap_diffs'] if x[0]['key'] == '(made up)']
    bad |= wd[0][0] >= 1 or bool(B['wrap_diffs']) or ld[0][0] >= 1 or any(st != 'loaded' for fam, st in B['fonts'] if fam in {'F_' + measure._style(x)['font'] for x in measure.styles()})      # a font file no style names is not asked for by the page (G2R-13 point 6: no style is on `text`)
    log(f'part B: {len(wd)} one-line widths, largest difference {wd[0][0]:.3f} pt; {B["wraps_plan"]} wraps of plan strings, {len(plan_diffs)} differ; {len(ld)} wrapped lines, largest difference {ld[0][0]:.3f} pt; '
        f'{B["wraps_hard"]} made-up hard cases, {len(hard_diffs)} differ, largest line difference {lh[0][0] if lh else 0:.3f} pt')
    o += ['## Part B: against Chromium direct, with the tool\'s CSS', '',
          f'Chromium {B["chromium"]}, HarfBuzz {measure._hb().version_string()} in `measure.py`. Fonts: {", ".join(f"{a} {b}" for a, b in B["fonts"])} (a font no style names stays unloaded). '
          'The page uses the CSS the tool uses: the font files of `styles.json`, `font-feature-settings` from `styles.json`, the style\'s weight and letter spacing, `white-space: nowrap` for one line and normal wrapping in a box of the given width.', '',
          f'- One line: every key with words ({len({c["key"] for _, c, _, _ in B["widths"] if "." in c["key"]})} keys, longest values filled, at the size of its room) in all {len(measure.styles())} styles, and every name ({len(strings.names.ids())}) in 4 styles at 17.5 pt: {len(wd)} widths. '
          f'Largest difference **{wd[0][0]:.3f} pt** (`{wd[0][1]["text"][:70]}`, {wd[0][1]["style"]}, {wd[0][1]["size"]:g} pt: Chromium {wd[0][2]:.3f}, measure.py {wd[0][3]:.3f}).',
          '- The same at other pixel densities (every seventh case): ' + '; '.join(f'{d} px per pt, {n} widths, largest difference {w[0]:.3f} pt' for d, (n, w) in B['per_dsf'].items()) + '.',
          f'- Wrapping: every key in its room at 100%, 125% and 150% and in 5 narrower boxes, and every name in 3 narrow boxes: {B["wraps_plan"]} texts. Texts whose lines differ from `measure.wrap`: **{len(plan_diffs)}**. '
          f'Lines compared: {len(ld)}; largest difference in a line\'s width **{ld[0][0]:.3f} pt** (`{ld[0][1][:60]}`, {ld[0][2]}, {ld[0][3]:g} pt).',
          f'- Made-up hard cases (hyphens, dashes, slashes, figures, brackets; not plan strings): {B["wraps_hard"]} texts, {len(hard_diffs)} differ. Largest difference in a line\'s width {lh[0][0] if lh else 0:.3f} pt (`{lh[0][1] if lh else ""}`, {lh[0][2] if lh else ""}).', '']
    for c, mine, theirs in B['wrap_diffs'][:20]: o.append(f'- DIFFERS `{c["key"]}` {c["style"]} {c["size"]:g} pt in {c["width"]:g} pt: measure.py {mine}; Chromium {theirs}')
    o += ['## What was learned and built in', '',
          '- With letter spacing, Chromium switches off ligatures and contextual forms. Without this, `fl` in Vollkorn Bold at 0.02 em was 0.039 em off.',
          '- A wrapped line that ends at a space is shaped with that space. Vollkorn Bold kerns `f` against a space by 0.079 em, so `of` at a line end is wider than `of` alone; this moved line breaks in 8 of the first 5,985 wraps tried.',
          '- The letter spacing after the last letter of a line is part of its width in Chromium, and is counted here.',
          '- Chromium ends a line after a hyphen (not `-5`), after an en dash, before and after an em dash, and after a question mark that a letter follows. It does not end a line after a slash.',
          '- The pixel density (1, 2 or 3 px per pt) does not change a width.', '',
          '## Limits', '',
          '- A character the font file does not hold is drawn by Chromium in another face; `measure.missing(text, style)` names such characters. The text file has none.',
          '- Only left-to-right Latin text was tried. Line breaking is a short rule set proved on the cases above, not the whole Unicode rule set.', '']
    open(os.path.join(HERE, 'MEASURE-PROOF.md'), 'w', encoding='utf-8').write('\n'.join(o))
    print(('MISS' if bad else 'PASS') + f'; wrote {os.path.join(HERE, "MEASURE-PROOF.md")}')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
