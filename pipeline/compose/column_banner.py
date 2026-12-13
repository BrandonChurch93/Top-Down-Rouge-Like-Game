#!/usr/bin/env python3
"""column_banner.py: the save's banner composed as wide as the list of a view whose panel does not move.

    python3 -B pipeline/compose/column_banner.py            lay src/ui/binders/g2/column-banners.json, lint the forms
    python3 -B pipeline/compose/column_banner.py --check    write nothing: exit 1 where that file is not what is laid

The keeper's row O3466 (the lead's sb94 (5)(b)): on the Store and on the Upgrades the panel beside the list "is a
fixed dock by BN's own words and does not move; the banner stands under the header over the column of the list
alone, as wide as that column, and the list gives the room". The banner the notices compose is as wide as the
page; laid as wide as a list it is another banner: its words break, and where they do not stand on two lines
beside the buttons the buttons take a row of their own under them (the library's own rule, chrome.banner,
SHARED S3). So it is composed here, by the planning's library where it stands (research/round7/compose/, read
and never written), at every width a list of those screens has in a carried file with a piece beside it, for the
four shapes at the three Text sizes; the game's binders lay it (src/ui/binders/g2/column-banner.ts).

NOT APPROVED: Brandon has not seen these forms. The file written is the build's own and says so.

What is written: for each shape, Text size (in per cent) and banner of the library, the forms by width, each with
the banner's piece as the library lays it (its box begun at 0, 0; the binder gives the place) and the space the
shape keeps under a banner (S.gap). No picture is written and none is read but the kit's rows for the icon's name.
The lint is the composer's own (dk.measure --fit-layout: each text in its own box), on a layout of each form laid
in --cache, a folder outside the repo.
Exit code: 0 laid (or equal); 1 a lint MISS, a form the library refuses, or --check differs; 2 a setting wrong.
"""
import argparse, json, os, re, subprocess, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import lay as L
import banner_room

OUT = os.path.join('src', 'ui', 'binders', 'g2', 'column-banners.json')
CARRIED = os.path.join('src', 'ui', 'layouts')
# The list of each screen by the name its files give it (src/ui/binders/store.ts and upgrades.ts hand the same name to the binder).
LISTS = {'store': 'stock', 'upgrades': 'upgrades list'}
NAME = re.compile(r'^(.+?)(_t\d+)?\.json$')
EDGE = 1e-6
NOTE = ('NOT APPROVED. Made by pipeline/compose/column_banner.py (the keeper\'s row O3466): the save\'s banner as the planning\'s library lays it at the '
        'width of a list, by shape, Text size in per cent and banner. Never changed by hand: run the maker.')


def _foot(b): return b[1] + b[3]
def _holds(o, i): return i[0] >= o[0] - EDGE and i[1] >= o[1] - EDGE and i[0] + i[2] <= o[0] + o[2] + EDGE and _foot(i) <= _foot(o) + EDGE


def _beside(els, lst):
    """Whether a piece stands beside the list: in the height of its window, wholly to its left or its right
    (src/ui/binders/g2/column-banner.ts asks the same). A ground and a frame that holds the list are not beside it."""
    lb = lst['box']
    for e in els:
        b = e.get('box')
        if e is lst or b is None or e.get('bleed') or e.get('hidden') or _holds(b, lb): continue
        if b[1] < _foot(lb) - EDGE and _foot(b) > lb[1] + EDGE and (b[0] >= lb[0] + lb[2] - EDGE or b[0] + b[2] <= lb[0] + EDGE): return True
    return False


def widths(shapes, scales):
    """{(shape, scale): the widths, ascending} of the lists a banner is laid over, read from the carried files."""
    out = {}
    for screen, name in sorted(LISTS.items()):
        folder = os.path.join(REPO, CARRIED, screen)
        for fn in sorted(os.listdir(folder)):
            if not NAME.match(fn): continue
            f = json.load(open(os.path.join(folder, fn), encoding='utf-8'))
            if f.get('shape') not in shapes or f.get('text_scale') not in scales: continue
            # A form composed in the room under a banner holds the banner itself, as wide as the page (the keeper's
            # row O3467; moments/upgrades.py `roomed`): no banner is laid over its list, and its width asks no form.
            if any(e.get('part') == banner_room.BANNER for e in f['elements']): continue
            for e in f['elements']:
                if e.get('name') == name and e.get('clip') == 'y' and e.get('box') and not e.get('hidden') and _beside(f['elements'], e):
                    out.setdefault((f['shape'], f['text_scale']), set()).add(e['box'][2])
    return {k: sorted(v) for k, v in out.items()}


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument('--check', action='store_true', help='write nothing; exit 1 where the file is not what is laid')
    ap.add_argument('--cache', default=None, help='a folder outside the repo for the lint\'s layouts and the picture cache (default: /tmp/dk-compose-cache/real)')
    ap.add_argument('--no-lint', action='store_true')
    a = ap.parse_args(argv)
    tool = os.path.join(REPO, L.PLANNING)
    cache = os.path.abspath(a.cache or os.path.join('/tmp', 'dk-compose-cache', 'real'))
    if L._inside(cache, REPO): print('ERROR --cache is a folder outside the repo'); return 2
    L._stage(tool, cache)
    from dk import shapes, chrome
    from dk.box import Box
    from dk.chrome import Screen
    from dk.el import LayoutError
    rows = L._kit_rows()
    code, forms, lints, count = 0, {}, [], 0
    for (sn, sc), ws in sorted(widths(set(shapes.NAMES), set(L.TAGS)).items(), key=lambda kv: (shapes.NAMES.index(kv[0][0]), kv[0][1])):
        S = shapes.get(sn, sc); pct = str(round(sc * 100))
        for kind in chrome._BANNERS:
            for width in ws:
                try:
                    ban = chrome.banner(S, kind, Box(S.page.x, S.page.y, width, S.page.h))
                    scr = Screen(S, f'the banner {kind} at the width of a list', 'column_banner'); scr.add(ban)
                    lay = scr.layout()
                except LayoutError as e:
                    print(f'ERROR {sn} {pct} {kind} at {width:g}: {e}'); code = max(code, 1); continue
                for mi in lay.pop('_misses', []): print(f'MISS  {sn} {pct} {kind} at {width:g}: {mi}'); code = max(code, 1)
                lay.pop('_warnings', None)
                lost = []; L._name_rows(lay, rows, lost)
                for f in lost: print(f'ERROR {sn} {pct} {kind} at {width:g}: the icon {f} is a picture of the kit that no row of kit_parts.json owns'); code = 2
                (piece,) = lay['elements']
                if not a.no_lint:
                    p = os.path.join(cache, 'column_banner', f'{kind}_{width:g}_{sn}{L.TAGS[sc]}.json'); os.makedirs(os.path.dirname(p), exist_ok=True)
                    with open(p, 'w', encoding='utf-8') as f: f.write(json.dumps(lay, indent=1, ensure_ascii=False))
                    lints.append(p)
                piece = dict(piece, box=[0.0, 0.0, piece['box'][2], piece['box'][3]])
                forms.setdefault(sn, {}).setdefault(pct, {}).setdefault(kind, []).append({'width': width, 'gap': S.gap, 'banner': piece})
                count += 1
    text = L._rootless((json.dumps({'_note': NOTE, 'forms': forms}, indent=1, ensure_ascii=False) + '\n').encode('utf-8')).decode('utf-8')
    if lints:
        env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1')
        r = subprocess.run([sys.executable, '-B', '-m', 'dk.measure', '--fit-layout'] + lints, cwd=tool, capture_output=True, text=True, env=env)
        for l in [l for l in (r.stdout + r.stderr).splitlines() if l.strip().startswith('MISS')][:12]: print('LINT  ' + l.strip()[:300])
        print(f'lint (dk.measure --fit-layout) of {len(lints)} form(s): {"MISS, exit " + str(r.returncode) if r.returncode else "PASS"}'); code = max(code, 1 if r.returncode else 0)
    out = os.path.join(REPO, OUT)
    if a.check:
        same = os.path.exists(out) and open(out, encoding='utf-8').read() == text
        print(f'{count} form(s): {OUT} is {"what is laid" if same else "NOT what is laid"}')
        return max(code, 0 if same else 1)
    if code == 2: return code
    with open(out, 'w', encoding='utf-8') as f: f.write(text)
    print(f'{count} form(s) in {OUT}')
    return code


if __name__ == '__main__':
    sys.exit(main())
