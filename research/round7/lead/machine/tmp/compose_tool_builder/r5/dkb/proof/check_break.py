#!/usr/bin/env python3
"""The key "break" (P2-57 and P2C-31; the lead's word of 2:02 AM MT and the lessons writer's ask of 2:07 AM MT, Dec 1, 2026).
On upright_phone (3 px to the pt), words on white. Where the words break is dk/measure.py's own count (broken); this proof reads the lines off the
render: the ink of each line of the block, left edge to right edge, against the width dk.measure gives for that line.
  1. "break": "hl": the lessons writer's example (text scale 1.25, a box 265 pt wide, small_bold 16 -> 20, 3 lines, the Found line with `Censer`):
     the sentence by the breaker, the name alone on the last line; without the key the name ends the second line;
  2. "break": "sentence": a notice of two sentences breaks at the sentence end; one of three at the sentence end nearest the middle; without the key the
     breaker's lines;
  3. a value that is neither word stops the tool (exit 2); on a text of one line the key changes no px; the lint reads the lines drawn;
  4. with --old-tool <compose.py as it was before the key>, in the live folder: the key stops it (unknown key), and the pages without the key are the
     same px for px.
  python3 proof/check_break.py [--tool compose.py] [--old-tool file] [--rules rules.json]
writes out/proof/BREAK.md; exit 0 when every line is as it must be. Run it through the slot wrapper."""
import os, sys, json, subprocess, tempfile, shutil, traceback
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'out', 'proof'); os.makedirs(OUT, exist_ok=True); PY = sys.executable
os.environ.setdefault('DK_PARTS', os.path.join(ROOT, 'proof', 'standin_parts')); sys.path.insert(0, ROOT)
from dk import measure as M
from dk import strings as ST          # release 5: the words of a key are read, not typed (dk/strings.py may put a no-break space or a word joiner in them)
arg = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
TOOL = os.path.join(ROOT, arg('--tool', 'compose.py')); OLD = arg('--old-tool'); RULES = os.path.join(ROOT, arg('--rules', 'rules.json')); os.environ['DK_RULES'] = RULES; R = json.load(open(RULES))
rows = []; bad = 0
def row(what, measured, asked, ok):
    global bad; bad += not ok; rows.append((what, measured, asked, 'yes' if ok else 'NO'))
def page(el):
    W, H = R['shapes']['upright_phone']['pt']; return dict(screen='Proof: the key break', shape='upright_phone', elements=[dict(name='ground', fill='#ffffff', box=[0, 0, W, H], bleed=True), el])
def run(tmp, tool, tag, layouts, *more):
    o = os.path.join(tmp, 'o_' + tag); files = []; suf = '_t125' if '1.25' in more else ''
    for name, L in layouts.items():
        f = os.path.join(tmp, f'{tag}_{name}.json'); json.dump(L, open(f, 'w')); files.append(f)
    p = subprocess.run([PY, tool, *files, '--out', o, '--format', 'png', '--quiet', *more], capture_output=True, text=True); got = {}
    for name in layouts:
        b = os.path.join(o, f'{tag}_{name}{suf}')
        got[name] = (json.load(open(b + '_measures.json')), np.asarray(Image.open(b + '.png').convert('RGB')).astype(float)) if os.path.exists(b + '_measures.json') else None
    return got, p.returncode, (p.stdout + p.stderr).strip()
def lines_drawn(m, A, k=3):
    """-> the ink width of each line of the text `words`, pt (the block cut into its lines by its own line height)"""
    t = next(t for t in m['texts'] if t['name'] == 'words'); x, y, w, h = t['box']; n = t['lines_used']; out = []
    for i in range(n):
        band = (A[int(round((y + h * i / n) * k)):int(round((y + h * (i + 1) / n) * k))] < 200).any(axis=2).any(axis=0); xs = np.nonzero(band)[0]
        out.append((xs[-1] + 1 - xs[0]) / k if len(xs) else 0.0)
    return t, out
def same(drawn, want, tol=3.0): return len(drawn) == len(want) and all(abs(d - w) <= tol for d, (_, w) in zip(drawn, want))
def say(drawn): return ', '.join(f'{d:.1f}' for d in drawn)
def want_say(want): return ' / '.join(f'`{l}` {w:.1f}' for l, w in want)
tmp = tempfile.mkdtemp(prefix='ctb_br_')
try:
    FOUND = dict(text_key='run.found.banner', vars=dict(weapon='Censer')); STY = 'small_bold'
    def el(words, w, size, lines, how=None, **more):
        e = dict(name='words', box=[40, 100, w, size * 1.25 * 1.2 * lines + 8], style=STY, size=size, lines=lines, **words, **more)
        if how: e['break'] = how
        return e
    # ---- 1. "hl"
    sent = 'A weapon can be found on this level: Censer'
    want = M.broken(sent, STY, 20, 265, 'hl', hl=['Censer'], pair_last=True)[1]; plain = [(l, M.width(l, STY, 20)) for l in M.wrap(sent, STY, 20, 265, pair_last=True)]
    got, code, said = run(tmp, TOOL, 'h', {'hl': page(el(FOUND, 265, 16, 3, 'hl', hl=['Censer'])), 'none': page(el(FOUND, 265, 16, 3, hl=['Censer']))}, '--text-scale', '1.25')
    if not all(got.values()): row('1. "break": "hl"', f'not drawn (exit {code}): {said[-300:]}', 'drawn', False)
    else:
        t, d = lines_drawn(*got['hl']); t0, d0 = lines_drawn(*got['none'])
        row('1. "break": "hl": the Found line with `Censer`, text scale 1.25, a box 265 pt wide, small_bold 20, 3 lines allowed', f'{t["lines_used"]} lines drawn; their ink is {say(d)} pt wide; the lint: {t["lines_used"]} of {t["lines_allowed"]} lines, room {t["room_w"]:g}, misses of the page {sum(not c["ok"] for c in got["hl"][0]["checks"])}',
            f'dk.measure.broken\'s lines: {want_say(want)} (each within 3 pt: ink is a little narrower than the advance); the name alone on the last line', same(d, want) and len(want) == 3 and want[-1][0] == 'Censer')
        row('1. control: the same element without "break"', f'{t0["lines_used"]} lines drawn; their ink is {say(d0)} pt wide', f'the breaker\'s lines: {want_say(plain)}', same(d0, plain) and len(plain) == 2)
    # ---- 2. "sentence"
    T2 = dict(text_key='run.hud.land_rule_la6'); T3 = dict(text_key='run.hud.land_rule_la2')
    s2 = 'Some foes burst when they fall. Wait for the embers, then take the gems.'; s3 = 'Root patches slow your horse. They do not hurt. Ride a clean path.'
    got, code, said = run(tmp, TOOL, 's', {'two': page(el(T2, 347, 14, 2, 'sentence')), 'two_none': page(el(T2, 347, 14, 2)), 'three': page(el(T3, 347, 14, 2, 'sentence')), 'three_none': page(el(T3, 347, 14, 2))})
    if not all(got.values()): row('2. "break": "sentence"', f'not drawn (exit {code}): {said[-300:]}', 'drawn', False)
    else:
        for name, s_, n in (('two', s2, 'two sentences (`run.hud.land_rule_la6`)'), ('three', s3, 'three sentences (`run.hud.land_rule_la2`)')):
            want = M.broken(s_, STY, 14, 347, 'sentence', pair_last=True)[1]; plain = [(l, M.width(l, STY, 14)) for l in M.wrap(s_, STY, 14, 347, pair_last=True)]
            t, d = lines_drawn(*got[name]); t0, d0 = lines_drawn(*got[name + '_none'])
            row(f'2. "break": "sentence": a notice of {n}, a box 347 pt wide, small_bold 14, 2 lines', f'{t["lines_used"]} lines drawn; their ink is {say(d)} pt wide; misses of the page {sum(not c["ok"] for c in got[name][0]["checks"])}',
                f'dk.measure.broken\'s lines: {want_say(want)}; each line ends at a sentence end', same(d, want) and all(l.endswith('.') for l, _ in want) and [l for l, _ in want] != [l for l, _ in plain])
            # release 5 (the lead's ruling of 9:43 PM MT, Dec 1, 2026): with "sentence_first" in the rules read, a text that names no "break" breaks as "sentence" does
            on = bool(R.get('sentence_first')); exp0 = want if on else plain
            row('2. control: the same notice without "break"' + (' (`sentence_first` is on in the rules read)' if on else ''), f'{t0["lines_used"]} lines drawn; their ink is {say(d0)} pt wide',
                (f'as with the key, dk.measure.broken\'s lines: {want_say(exp0)}' if on else f'the breaker\'s lines: {want_say(plain)}'), same(d0, exp0))
    # ---- 2b. the line more (release 5; the lead's mail of 9:58 PM MT, Dec 1, 2026): rules.json "sentence_line_more", only with the key, up to the element's "lines"
    more = bool(R.get('sentence_line_more')) and hasattr(M, 'line_cap'); kwm = dict(max_lines=M.line_cap(3, 'sentence', R)) if more else {}
    got, code, said = run(tmp, TOOL, 'm', {'key': page(el(T2, 249, 14, 3, 'sentence')), 'none': page(el(T2, 249, 14, 3)), 'two': page(el(T2, 249, 14, 2, 'sentence'))})
    if not all(got.values()): row('2b. the line more', f'not drawn (exit {code}): {said[-300:]}', 'drawn', False)
    else:
        want = M.broken(s2, STY, 14, 249, 'sentence', pair_last=True, **kwm)[1]; kept = M.broken(s2, STY, 14, 249, 'sentence', pair_last=True)[1]
        (t, d), (t0, d0), (t2, d2) = lines_drawn(*got['key']), lines_drawn(*got['none']), lines_drawn(*got['two'])
        row('2b. the line more: `run.hud.land_rule_la6` in a box 249 pt wide, small_bold 14, with "break": "sentence" and 3 lines allowed (`sentence_line_more` is ' + ('on' if more else 'not on') + ' in the rules read)',
            f'{t["lines_used"]} lines drawn; their ink is {say(d)} pt wide', f'dk.measure.broken\'s lines' + (' with line_cap' if more else '') + f': {want_say(want)}' + ('; one line more than the count kept, the first line ends at the sentence end' if more else '; the count kept'),
            same(d, want) and (len(want) == len(kept) + 1 and want[0][0].endswith('.') if more else len(want) == len(kept)))
        row('2b. control: the same without the key (the default alone keeps its count of lines)', f'{t0["lines_used"]} lines drawn; their ink is {say(d0)} pt wide', f'the count kept: {want_say(kept)}', same(d0, kept))
        row('2b. control: the same with the key and 2 lines allowed (no line more than its "lines")', f'{t2["lines_used"]} lines drawn; their ink is {say(d2)} pt wide', f'the count kept: {want_say(kept)}', same(d2, kept))
    # ---- 3. a wrong word; one line
    _, code, said = run(tmp, TOOL, 'w', {'wrong': page(el(T2, 347, 14, 2, 'middle'))})
    row('3. "break": "middle"', f'exit {code}: {said.splitlines()[-1][:200] if said else ""}', 'the tool stops (exit 2) and names the two words', code == 2 and 'sentence' in said and 'hl' in said)
    ONE = dict(text_key='menu.common.back')
    got, code, said = run(tmp, TOOL, 'o', {'one': page(el(ONE, 200, 16, 1, 'sentence')), 'one_none': page(el(ONE, 200, 16, 1))})
    if not all(got.values()): row('3. a text of one line with "break"', f'not drawn (exit {code}): {said[-300:]}', 'drawn', False)
    else:
        df = int((np.abs(got['one'][1] - got['one_none'][1]).sum(axis=2) > 0).sum())
        row('3. a text of one line with "break": "sentence" and without', f'{df} px of the page differ', '0: the key does nothing where the words do not wrap', df == 0)
    # ---- 4. the tool as it was
    if OLD:
        old = os.path.join(ROOT, OLD)
        _, code, said = run(tmp, old, 'x', {'hl': page(el(FOUND, 265, 16, 3, 'hl', hl=['Censer']))}, '--text-scale', '1.25')
        knows = "'break'" in open(old).read()      # 4:49 AM MT, Dec 1, 2026: an old tool made after 3:36 AM knows the key; then this line says so and does not judge a stop
        if knows: row(f'4. control: the tool as it was ({OLD}) on "break": "hl"', f'exit {code}; this old tool has the key in its list of keys', 'a tool made since 3:36 AM MT, Dec 1 draws it (exit 0 or 1); a tool before that stops (exit 2)', code in (0, 1))
        else: row(f'4. control: the tool as it was ({OLD}) on "break": "hl"', f'exit {code}: {said.splitlines()[-1][:200] if said else ""}', 'the key is not known to it (exit 2)', code == 2 and 'break' in said)
        L = {'none': page(el(FOUND, 265, 16, 3, hl=['Censer'])), 'two_none': page(el(T2, 347, 14, 2)), 'one_none': page(el(ONE, 200, 16, 1))}
        a, c1, s1 = run(tmp, TOOL, 'a', L, '--text-scale', '1.25'); b, c2, s2_ = run(tmp, old, 'b', L, '--text-scale', '1.25')
        if not (all(a.values()) and all(b.values())): row('4. the pages without the key, this tool and the tool as it was', f'not drawn (exit {c1}, {c2}): {(s1 + s2_)[-300:]}', 'drawn', False)
        else:
            df = sum(int((np.abs(a[n][1] - b[n][1]).sum(axis=2) > 0).sum()) for n in L); chk = all([(c['check'], c['measured'], c['ok']) for c in a[n][0]['checks']] == [(c['check'], c['measured'], c['ok']) for c in b[n][0]['checks']] for n in L)
            row('4. three pages without the key (text scale 1.25), this tool and the tool as it was', f'{df} px differ; the checks are {"the same" if chk else "not the same"}', '0 px; the same checks', df == 0 and chk)
    # ---- 5. the separator dot (P2C-50 (f))
    PL = dict(text_key='menu.map.lock_place', vars=dict(land='Borderland Keep')); sp = ST.fill('menu.map.lock_place', land='Borderland Keep'); wd = M.broken(sp, STY, 16, 150, 'dot', pair_last=True)
    if '\n' not in wd[0]: print('NOTE "break": "dot" is not in dk/measure.py broken yet: not proved here')
    else:
        want = wd[1]; plain = M.broken(sp, STY, 16, 150, None, pair_last=True)[1]; one = '\n' not in M.broken(sp, STY, 16, 300, 'dot', pair_last=True)[0]
        FW = dict(text_key='menu.codex.found_where', vars=dict(land='Borderland Keep', level='10')); fs = ST.fill('menu.codex.found_where', land='Borderland Keep', level='10')
        fplain = M.broken(fs, STY, 16, 180, None, pair_last=True)[1]; fdot = M.broken(fs, STY, 16, 180, 'dot', pair_last=True)[1]
        got, code, said = run(tmp, TOOL, 'd', {'dot': page(el(PL, 150, 16, 2, 'dot')), 'none': page(el(PL, 150, 16, 2)), 'wide': page(el(PL, 300, 16, 2, 'dot')), 'wide_none': page(el(PL, 300, 16, 2)),
                                               'f': page(el(FW, 180, 16, 3)), 'fdot': page(el(FW, 180, 16, 3, 'dot'))})
        if not all(got.values()): row('5. "break": "dot"', f'not drawn (exit {code}): {said[-300:]}', 'drawn', False)
        else:
            t, d = lines_drawn(*got['dot']); t0, d0 = lines_drawn(*got['none']); dw = int((np.abs(got['wide'][1] - got['wide_none'][1]).sum(axis=2) > 0).sum())
            row('5. "break": "dot": the place line `menu.map.lock_place` with Borderland Keep, a box 150 pt wide, small_bold 16, 2 lines', f'{t["lines_used"]} lines drawn; their ink is {say(d)} pt wide; the words in the measures: `{t["text"]}`',
                f'dk.measure.broken\'s lines: {want_say(want)}: the line ends at the dot and the dot is not drawn; the words in the measures are the key\'s own, dot and all', same(d, want) and [l for l, _ in want] == ['Borderland Keep', 'Level 10'] and t['text'] == sp)
            notes = lambda g: [n_['note'] for n_ in g[0].get('notes', []) if n_['element'] == 'words' and n_['note'] == 'separator dot not drawn']
            row('6. P2C-61 (g), every string: the same element without "break" (the wrap falls at the dot)', f'{t0["lines_used"]} lines drawn; their ink is {say(d0)} pt wide; notes `separator dot not drawn`: {len(notes(got["none"]))}; the words in the measures: `{t0["text"]}`',
                f'dk.measure.broken\'s lines with how None: {want_say(plain)}: no line ends or begins with the dot; one note; the words in the measures whole', same(d0, plain) and not any('\u2022' in l for l, _ in plain) and len(notes(got['none'])) == 1 and t0['text'] == sp)
            tf, df_ = lines_drawn(*got['f']); tg, dg = lines_drawn(*got['fdot'])
            row('6. control: `menu.codex.found_where` with Borderland Keep and 10, a box 180 pt wide, 3 lines, without "break" (the wrap does not fall at the dot)', f'{tf["lines_used"]} lines drawn; their ink is {say(df_)} pt wide; notes `separator dot not drawn`: {len(notes(got["f"]))}',
                f'the breaker\'s lines: {want_say(fplain)}: the dot stands inside a line and is drawn; no note', same(df_, fplain) and any('\u2022' in l for l, _ in fplain) and not notes(got['f']))
            row('6. the same with "break": "dot" (the stronger form)', f'{tg["lines_used"]} lines drawn; their ink is {say(dg)} pt wide', f'dk.measure.broken\'s lines: {want_say(fdot)}: the break is at the dot, the dot not drawn', same(dg, fdot) and not any('\u2022' in l for l, _ in fdot) and len(fdot) != len(fplain))
            if OLD:
                go, co, so = run(tmp, os.path.join(ROOT, OLD), 'do', {'none': page(el(PL, 150, 16, 2))})
                if not all(go.values()): row('6. control: the tool as it was', f'not drawn (exit {co}): {so[-300:]}', 'drawn', False)
                else:
                    _, do_ = lines_drawn(*go['none']); wdot = M.width('Borderland Keep \u2022', STY, 16)
                    row(f'6. control: the same element without "break" drawn by the tool as it was ({OLD})', f'{len(do_)} lines; their ink is {say(do_)} pt wide', f'the first line ends with the dot: about {wdot:.1f} pt, wider than the line without it by 6 pt or more', len(do_) == 2 and abs(do_[0] - wdot) <= 3 and do_[0] - d0[0] >= 6)
            row('5. the same line in a box 300 pt wide, with the key and without', f'{dw} px of the page differ; broken leaves the text on one line there: {one}', '0 where the words stay on one line: the dot is drawn as ever', (dw == 0) == one)
except Exception:
    row('the proof itself', traceback.format_exc()[-600:], 'runs to its end', False)
finally:
    shutil.rmtree(tmp, ignore_errors=True)
when = subprocess.run(['date', '+%-I:%M %p MT, %b %-d, %Y'], capture_output=True, text=True, env=dict(os.environ, TZ='America/Boise')).stdout.strip()
md = [f'# The key "break": MEASURED by proof/check_break.py with {os.path.basename(TOOL)}, {when}', '', '| What | MEASURED | Must be | As it must be |', '|---|---|---|---|']
md += ['| ' + ' | '.join(str(c).replace('|', '/').replace('\n', ' ') for c in r) + ' |' for r in rows]
open(os.path.join(OUT, 'BREAK.md'), 'w').write('\n'.join(md) + '\n')
for r in rows: print(('ok  ' if r[3] == 'yes' else 'NO  ') + r[0] + ': ' + str(r[1])[:330])
print(f'{len(rows)} lines, {bad} not as it must be'); sys.exit(1 if bad else 0)
