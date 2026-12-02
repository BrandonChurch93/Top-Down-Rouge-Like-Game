#!/usr/bin/env python3
"""make.py: build a screen module's layouts, run the tool on them, say PASS or the MISS lines.

    python3 make.py <module> [--shape S] [--moment M] [--text-scale 1.25|all] [--touch] [--no-render] [--no-board]

Imports screens/<module>.py, builds each moment on each shape, writes layouts/<module>/<moment>_<shape>.json, runs
compose.py on them (pictures and measures in out/<module>/), prints one line per picture, and makes one board per
moment with board.py (all four shapes; beside the moment's "ref" picture when it names one).
A moment may carry "shapes": ["ipad", "computer"] where the list gives it fewer shapes; the others are not built.
A moment may carry "text_scale": 1.25 or 1.5 where it states its own Text size: it is built and drawn only in the
run of that size (--text-scale 1.25, 1.5 or all), under that size's tag, and by no other run.
OWED lines: a prompt's parent screen (chrome.parent) is not written yet or does not build; the exit code is 1 or more.
--text-scale all runs Text size 100%, 125% and 150% one after the other (RULINGS-3 T1 (4): a miss at any of them
is a layout fault) and exits with the worst code.
Exit code: 0 all pass; 1 a MISS; 2 a layout could not be built or read. The board does not change the exit code.
The contract a module keeps is in dk/README.md.
"""
import argparse, importlib, json, os, re, subprocess, sys, time, traceback
ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)
from dk import shapes
from dk.el import LayoutError
from dk import strings, chrome


OWN_SIZES = (1.25, 1.5)         # the Text sizes a moment may state as its own ("text_scale"); 100% is every moment's size and is not stated
_TAGS = {1: '', 1.25: '_t125', 1.5: '_t150'}


def _other_size(m, scale):
    """True where the moment states its own Text size and this run is of another."""
    return 'text_scale' in m and m['text_scale'] != scale


def _own_size_strays(out, m):
    """The files in out/<module>/ that a moment with its own Text size must not have: its pictures, measures and
    boards under no tag and under every tag but its own. That moment's names alone."""
    fs = []
    for sc, t in _TAGS.items():
        if sc == m['text_scale']: continue
        fs += [os.path.join(out, f'{m["id"]}_{sn}{t}{x}') for sn in shapes.NAMES for x in ('.webp', '_measures.json', '_measures.md')]
        fs.append(os.path.join(out, f'{m["id"]}{t}_board.webp'))
    return fs


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('module'); ap.add_argument('--shape', action='append', choices=shapes.NAMES)
    ap.add_argument('--moment', action='append'); ap.add_argument('--text-scale', default='1', choices=['1', '1.0', '1.25', '1.5', 'all'])
    ap.add_argument('--touch', action='store_true', help='also write the pictures with the touch spaces drawn')
    ap.add_argument('--no-render', action='store_true', help='write the layout files only')
    ap.add_argument('--no-board', action='store_true')
    a = ap.parse_args(argv)
    if a.text_scale == 'all':
        argv = list(sys.argv[1:] if argv is None else argv); i = argv.index('all'); worst = 0
        for sc in ('1', '1.25', '1.5'):
            print(f'---- Text size {float(sc) * 100:g}%')
            worst = max(worst, main(argv[:i] + [sc] + argv[i + 1:]))
        print(f'{"PASS" if worst == 0 else "MISS" if worst == 1 else "ERROR"} at the three text sizes: exit {worst}')
        return worst
    a.text_scale = float(a.text_scale)
    name = a.module[:-3] if a.module.endswith('.py') else a.module
    name = os.path.basename(name)
    try:
        mod = importlib.import_module(f'screens.{name}')
    except Exception:
        traceback.print_exc(); print(f'ERROR screens/{name}.py could not be read'); return 2
    for need in ('ID', 'TITLE', 'SHEETS', 'moments', 'build'):
        if not hasattr(mod, need): print(f'ERROR screens/{name}.py has no {need} (dk/README.md, the contract)'); return 2
    moments = mod.moments()
    ids = [m['id'] for m in moments]
    for m in moments:
        for k in ('id', 'entry', 'state', 'note'):
            if k not in m: print(f'ERROR moment {m.get("id")} has no "{k}"'); return 2
        if not re.fullmatch(r'[a-z0-9][a-z0-9_]*', m['id']): print(f'ERROR moment id {m["id"]!r}: small letters, digits and _ only'); return 2
        if 'only_shapes' in m: print(f'ERROR moment {m["id"]}: the key is "shapes", e.g. "shapes": ["ipad", "computer"] (dk/README.md section 3)'); return 2
        if 'shapes' in m and (not m['shapes'] or any(x not in shapes.NAMES for x in m['shapes'])):
            print(f'ERROR moment {m["id"]}: "shapes" must be a list of one or more of {list(shapes.NAMES)}, not {m["shapes"]!r}'); return 2
        if 'text_scale' in m and m['text_scale'] not in OWN_SIZES:
            print(f'ERROR moment {m["id"]}: "text_scale" is 1.25 or 1.5 (a moment that states its own Text size; leave the key out for a moment drawn at every size), not {m["text_scale"]!r}'); return 2
    if a.moment:
        for mid in a.moment:
            if mid not in ids: print(f'ERROR no moment {mid!r}; moments are {ids}'); return 2
        moments = [m for m in moments if m['id'] in a.moment]
        for m in moments:
            if _other_size(m, a.text_scale): print(f'NOTE  moment {m["id"]} states its own Text size, {m["text_scale"] * 100:g}%: it is not built in this run; run it with --text-scale {m["text_scale"]:g}')
    outdir = os.path.join(ROOT, 'layouts', name); os.makedirs(outdir, exist_ok=True)
    files, bad, warns, owed, missed = [], 0, 0, [], 0
    for m in moments:
        if _other_size(m, a.text_scale):                     # a moment with its own Text size, in a run of another: not built; its pictures and measures under every tag but its own go, its layout file stays
            for old in _own_size_strays(os.path.join(ROOT, 'out', name), m):
                if os.path.exists(old): os.remove(old)
            continue
        for sn in shapes.NAMES:
            p = os.path.join(outdir, f'{m["id"]}_{sn}.json')
            if sn not in m.get('shapes', shapes.NAMES):      # a moment the list gives fewer shapes: no layout, no picture
                for old in [p] + [os.path.join(ROOT, 'out', name, f'{m["id"]}_{sn}{t}{x}') for t in ('', '_t125', '_t150') for x in ('.webp', '_measures.json')]:
                    if os.path.exists(old): os.remove(old)
                continue
            if a.shape and sn not in a.shape: continue
            S = shapes.get(sn, a.text_scale)
            try:
                del chrome.OWED[:]
                lay = mod.build(S, m)
            except Exception as e:
                if not isinstance(e, (LayoutError, strings.UnknownKey, strings.Unfilled)): traceback.print_exc()
                print(f'ERROR {name} {m["id"]} {sn}: {type(e).__name__}: {e}'); tb = traceback.extract_tb(e.__traceback__)
                here = [f for f in tb if f'screens{os.sep}{name}' in f.filename]
                if here: print(f'      at screens/{name}.py line {here[-1].lineno}: {here[-1].line}')
                bad += 1; continue
            lay.setdefault('screen', f'{mod.TITLE}, {m["id"]}'); lay.setdefault('screen_id', mod.ID)
            ws = lay.pop('_warnings', [])
            for wn in ws: print(f'WARN  {name} {m["id"]} {sn}: {wn}')
            warns += len(ws)
            ms = lay.pop('_misses', [])         # the library's own misses (G2R-5 (6): a button's word on a rivet; G2R-9 (2): a set's cards)
            for mi in ms: print(f'MISS  {name} {m["id"]} {sn}: {mi}')
            missed += len(ms)
            for o in chrome.OWED: print(f'OWED  {name} {m["id"]} {sn}: {o}')
            owed += chrome.OWED; del chrome.OWED[:]
            json.dump(lay, open(p, 'w', encoding='utf-8'), indent=1, ensure_ascii=False); files.append(p)
    print(f'{len(files)} layout file(s) in layouts/{name}/' + (f', {bad} not built' if bad else '') + (f', {warns} warning(s)' if warns else '')
          + (f', {missed} MISS of the library (a button\'s content on its rivets, or cards of one set at unlike rooms: exit 1)' if missed else '')
          + (f', {len(owed)} with a parent that is owed (the screen is not done: exit 1 or more)' if owed else ''))
    lint = 1 if (owed or missed) else 0
    if files:           # the layout lint (text tools builder; the lead's rule for every G2 layout): each text in its own box
        r = subprocess.run([sys.executable, '-m', 'dk.measure', '--fit-layout'] + files, cwd=ROOT, capture_output=True, text=True)
        ll = (r.stdout + r.stderr).splitlines(); lint = 1 if (r.returncode or owed or missed) else 0
        looks = sum(1 for l in ll if l.strip().startswith('LOOK'))
        bad_l = [l for l in ll if l.strip().startswith('MISS')] if r.returncode else []
        for l in bad_l[:12]: print('LINT  ' + l.strip()[:400])
        if len(bad_l) > 12: print(f'LINT  and {len(bad_l) - 12} more: run the lint by hand to read them')
        if r.returncode and not bad_l:
            for l in ll[-6:]: print('LINT  ' + l[:400])
        print(f'lint (python3 -m dk.measure --fit-layout): {"MISS, exit " + str(r.returncode) if r.returncode else "PASS"}'
              + (f', {looks} to look at with the longest values (run the lint by hand to read them)' if looks else ''))
    if a.no_render or not files: return 2 if bad else lint
    out = os.path.join(ROOT, 'out', name); os.makedirs(out, exist_ok=True)
    cmd = [sys.executable, os.path.join(ROOT, 'compose.py')] + files + ['--out', out, '--format', 'webp']
    if a.text_scale != 1: cmd += ['--text-scale', f'{a.text_scale:g}']
    if a.touch: cmd.append('--touch')
    t0 = time.time(); r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    lines = (r.stdout + r.stderr).splitlines()
    shown = [l for l in lines if re.search(r'\b(PASS|MISS|ERROR|NOTE|Traceback|Error|not built yet)\b', l)] or lines[-15:]
    for l in shown: print(l)
    code = r.returncode
    if 'Traceback (most recent call last)' in r.stderr:         # the tool itself stopped: show why, and do not call it a MISS
        for l in r.stderr.strip().splitlines()[-8:]: print('   ' + l)
        print('   the tool stopped before it finished (compose.py may be mid-edit): run again; if it stops again, tell /root/compose_tool_builder')
        code = 2
    print(f'{"ERROR" if bad or code == 2 else "PASS" if (code == 0 and not missed) else "MISS"}: {name}, {len(files)} picture(s) in out/{name}/, '
          + (f'{bad} layout(s) not built, ' if bad else '') + f'tool exit {code}, {time.time() - t0:.0f} s')
    board = os.path.join(ROOT, 'board.py')
    if os.path.exists(board) and not a.no_board and not a.shape and code != 2 and not bad:
        for m in moments:               # the board: the four shapes side by side, beside the moment's reference
            if _other_size(m, a.text_scale): continue                    # a moment with its own Text size: no board in a run of another size
            if len(m.get('shapes', shapes.NAMES)) < 2: continue          # one shape alone is its own picture
            cmd = [sys.executable, board, os.path.join('layouts', name, m['id']), '--out', out, '--format', 'webp']
            cmd += ['--ref', m['ref']] if m.get('ref') else ['--no-ref']
            if a.text_scale != 1: cmd += ['--text-scale', f'{a.text_scale:g}']
            b = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
            last = (b.stdout + b.stderr).strip().splitlines()[-1:] or ['']
            print(f'board {m["id"]}: {last[0][:200]}')
    return 2 if bad or code == 2 else max(code, lint)


if __name__ == '__main__':
    sys.exit(main())
