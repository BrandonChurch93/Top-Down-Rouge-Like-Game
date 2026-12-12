#!/usr/bin/env python3
"""lay.py: lay a screen's moments with the planning's composer where it stands, and write here.

    python3 -B pipeline/compose/lay.py <module>                 the build's own moments (moments/<module>.py), three Text sizes
    python3 -B pipeline/compose/lay.py <module> --prove         the planning's moments, each compared byte for byte with main's
    python3 -B pipeline/compose/lay.py <module> --tool <copy> --render <folder>     both outside the repo: the pictures

The composer (research/round7/compose/) is read and never written: no bytecode, no picture cache, no layout file
is laid under research/ (the manager's BUILD-27). Layout files go to pipeline/compose/layouts/<module>/, named
<moment>_<shape>[_t125|_t150].json as the composer's make.py names them; every moment laid here carries
`not_approved` in its id. The picture cache dk/art.py would write beside the composer goes to --cache, a folder
outside the repo (the layout names each picture `art/cache/<id>.webp` all the same). Pictures of a screen are
written only with --render, by a copy of the composer outside the repo.
The painted art: the planning's art/artlib.py (on main since 5e88c7a7) cuts each piece out of the repo's git
objects at the revision its index names (a partial clone fetches each picture as it is asked for).
--prove counts apart the files that are equal but for the root a path is named from (ROOTS below).
A file laid names the kit's row for an icon, never the row's picture: where the planning's module names the file
(references/kit/parts/...), the row the file is a piece of is written (kit_parts.json); a file no row owns is an ERROR.
Exit code: 0 all laid (or all equal, the root of a path aside); 1 a file differs, a lint MISS or a library MISS;
2 a layout not built.
"""
import argparse, importlib, importlib.util, json, os, re, subprocess, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
PLANNING = os.path.join('research', 'round7', 'compose')
TAGS = {1.0: '', 1.25: '_t125', 1.5: '_t150'}         # floats, as make.py gives the Text size to dk.shapes
MARK = 'not_approved'
KIT_AT = '/home/user/workspace/tdr_r6/'          # the root the planning's parts/parts.json names its kit pictures from
ROOTS = (KIT_AT, '/home/user/workspace/r6_drafts/', '/home/user/workspace/tdr/')     # the planning machine's roots: a module names a picture from one, main's file names it from the repo


def _rootless(b):
    for r in ROOTS: b = b.replace(r.encode('utf-8'), b'')
    return b


KIT_PARTS = 'references/kit/parts/'       # where the kit's pictures stand in the repo, the root of a path aside


def _kit_rows():
    """{the name of a picture of the kit without its ending: the id of the row it is a piece of}, from the
    repo's references/kit/kit_parts.json: a picture is named <row> or <row>.<piece>."""
    parts = json.load(open(os.path.join(REPO, 'references', 'kit', 'kit_parts.json'), encoding='utf-8'))['parts']
    rows = {p['id']: p['id'] for p in parts}
    for p in parts:
        for q in p.get('pieces', []): rows.setdefault(f'{p["id"]}.{q["piece"]}', p['id'])
    return rows


def _name_rows(node, rows, lost):
    """A layout names the kit's row, never the row's picture: an `icon` that is a file of the kit's parts takes
    the id of the row the file is a piece of. A file no row owns goes to `lost` and stays as it is."""
    if isinstance(node, list):
        for v in node: _name_rows(v, rows, lost)
    elif isinstance(node, dict):
        icon = node.get('icon')
        if isinstance(icon, str) and KIT_PARTS in icon:
            row = rows.get(os.path.splitext(os.path.basename(icon))[0])
            if row is None: lost.append(icon)
            else: node['icon'] = row
        for v in node.values(): _name_rows(v, rows, lost)


def _inside(path, root):
    return os.path.commonpath([os.path.realpath(path), os.path.realpath(root)]) == os.path.realpath(root)


def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(spec)
    sys.modules[name] = m; spec.loader.exec_module(m); return m


REL_CACHE = 'art/cache/'      # dk.art.path's own name of a cache picture, from the composer's root


def _stage(tool, cache):
    """Put the composer on the path and keep it from writing where it stands: the picture cache goes to `cache`.
    The art library is the planning's (<tool>/art/artlib.py), its pictures read from the repo's git objects."""
    sys.path.insert(0, tool)
    from PIL import Image
    sys.path.insert(0, os.path.join(tool, 'art')); import artlib
    if not os.path.exists(os.path.join(artlib.REPO, '.git')): artlib.REPO = REPO       # the planning machine's root: the pictures are read from this repo's objects
    real_open = Image.open
    from dk import shapes, el, art
    at = os.path.join(os.path.abspath(shapes.ROOT), 'art', 'cache') + os.sep

    def open_(fp, *a, **k):
        if isinstance(fp, str) and not os.path.exists(fp):
            if fp.startswith(KIT_AT): fp = os.path.join(REPO, fp[len(KIT_AT):])          # the planning's parts.json names its kit pictures from another root: read them from this repo
            elif os.path.abspath(fp).startswith(at): fp = os.path.join(cache, os.path.abspath(fp)[len(at):])      # a cache picture: it stands in `cache`, not beside the composer
            elif fp.startswith(REL_CACHE): fp = os.path.join(cache, fp[len(REL_CACHE):])      # the same picture by the name dk.art.path returns, read by a module that stands at the composer's root (land_rules)
        return real_open(fp, *a, **k)
    Image.open = open_
    if not os.path.exists(os.path.join(shapes.ROOT, 'kit', 'kit_parts.json')):        # the composer's kit/ is in no tree: the kit's list is the repo's
        ids = {p['id'] for p in json.load(open(os.path.join(REPO, 'references', 'kit', 'kit_parts.json'), encoding='utf-8'))['parts']}
        pj = os.path.join(shapes.ROOT, 'parts', 'parts.json')
        if os.path.exists(pj): ids |= set(json.load(open(pj, encoding='utf-8')))
        el._kit = ids
    os.makedirs(cache, exist_ok=True)

    def path(pid, max_px=640, *, S=None, box=None):
        """dk.art.path, line for line, the file written to `cache`: the layout takes the same name."""
        art.info(pid)
        if S is not None and box is not None:
            need = max(box.w, box.h) * S.k
            max_px = next((v for v in (640, 1280, 2560) if v >= need - 0.5), 2560)
        rel = os.path.join('art', 'cache', f'{pid}.webp') if max_px == 640 else os.path.join('art', 'cache', f'{pid}_{max_px}.webp')
        out = os.path.join(cache, os.path.basename(rel))
        if not os.path.exists(out):
            im = artlib.piece(pid)
            if max(im.size) <= 640 and max_px > 640: return path(pid)          # the source has no more: one file
            if max(im.size) > max_px: im.thumbnail((max_px, max_px), Image.LANCZOS)
            im.save(out, quality=88, method=4)
        return rel
    art.path = path


def _kit_absent(tool):
    """The kit's pictures the planning's parts/parts.json names (from KIT_AT) that stand neither there nor in this
    repo. The composer reads a piece's band on its picture and, where the picture cannot be read, takes the piece's
    `slice_pt` and says nothing (dk/widgets.py band_pt): every frame then holds its content further in. MEASURED
    Dec 11, 2026 on a sparse seat with 4 of the 208 pictures: the Stable's own 108 files all differed from main's."""
    pj = os.path.join(tool, 'parts', 'parts.json')
    if not os.path.exists(pj): return []
    named = set()
    def walk(o):
        if isinstance(o, dict):
            for v in o.values(): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
        elif isinstance(o, str) and o.startswith(KIT_AT): named.add(o)
    walk(json.load(open(pj, encoding='utf-8')))
    return sorted(f for f in named if not os.path.exists(f) and not os.path.exists(os.path.join(REPO, f[len(KIT_AT):])))


def _more(name):
    """(more, build) of moments/<name>.py: the build's moments, and its own build where a moment asks the library
    for what the planning's module does not (build(mod, S, m); absent: the module's own build)."""
    f = os.path.join(HERE, 'moments', f'{name}.py')
    if not os.path.exists(f): return None, None
    m = _load(f'dk_build_moments_{name}', f)
    return m.more, getattr(m, 'build', None)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('module'); ap.add_argument('--tool', default=os.path.join(REPO, PLANNING))
    ap.add_argument('--prove', action='store_true', help="build the planning's moments and compare each file with origin/main's")
    ap.add_argument('--ref', default='origin/main', help='the rev --prove compares with')
    ap.add_argument('--moment', action='append'); ap.add_argument('--out', default=os.path.join(HERE, 'layouts'))
    ap.add_argument('--render', default=None, help='a folder outside the repo for the pictures; needs --tool outside the repo')
    ap.add_argument('--no-lint', action='store_true')
    ap.add_argument('--no-kit-check', action='store_true', help="lay though a picture of the kit is absent (the composer's fallbacks; never for a file that is carried)")
    ap.add_argument('--device-twins', action='store_true', help="lay, in place of the build's moments, the twins of each device of every moment of the screen the game carries (device_twins.py)")
    ap.add_argument('--cache', default=None, help='the folder of the picture cache, outside the repo (default: /tmp/dk-compose-cache/real)')
    a = ap.parse_args(argv)
    tool = os.path.abspath(a.tool); inside = _inside(tool, REPO); name = a.module
    if a.render and (inside or _inside(a.render, REPO)): print('ERROR --render writes pictures: give --tool and --render outside the repo'); return 2
    if inside and not _inside(a.out, os.path.join(REPO, 'pipeline', 'compose')) and _inside(a.out, REPO): print('ERROR --out is pipeline/compose/ or outside the repo'); return 2
    cache = os.path.abspath(a.cache or os.path.join('/tmp', 'dk-compose-cache', 'real'))
    if _inside(cache, REPO): print('ERROR --cache is a folder outside the repo'); return 2
    if not os.path.exists(os.path.join(tool, 'art', 'artlib.py')): print('ERROR the composer has no art/artlib.py: merge main 5e88c7a7 or later'); return 2
    gone = _kit_absent(tool)
    if gone and not a.no_kit_check:
        print(f'ERROR {len(gone)} picture(s) of the kit that parts/parts.json names stand neither under {KIT_AT} nor in the repo (the first: {gone[0][len(KIT_AT):]}): '
              'the composer would lay every frame of such a piece with a wider band and say nothing. Write them from the repo\'s objects (README, "How a sparse seat lays"), or say --no-kit-check'); return 2
    _stage(tool, cache)
    from dk import shapes, chrome
    mod = importlib.import_module(f'screens.{name}')
    planning = mod.moments(); ids = {m['id'] for m in planning}
    build = mod.build
    if a.prove: moments = planning
    elif a.device_twins:
        device_twins = _load('dk_device_twins', os.path.join(HERE, 'device_twins.py'))
        more, own = _more(name); want, whole = device_twins.carried(REPO, name)
        by_id = {m['id']: m for m in planning + (more(mod) if more else [])}
        for i in [i for i in want if i not in by_id]: print(f'ERROR {name}: the game carries the moment {i!r} and neither the planning nor the build lays it'); return 2
        moments = device_twins.twins(mod, [by_id[i] for i in want], whole)
        build = lambda S, m: device_twins.build(mod, S, m, own)
    else:
        more, own = _more(name)
        if own: build = lambda S, m: own(mod, S, m)
        if more is None: print(f'ERROR no pipeline/compose/moments/{name}.py'); return 2
        moments = more(mod)
        for m in moments:
            if not re.fullmatch(r'[a-z0-9][a-z0-9_]*', m['id']) or MARK not in m['id'] or m['id'] in ids:
                print(f'ERROR moment id {m["id"]!r}: small letters, digits and _, `{MARK}` in it, and none of the planning\'s'); return 2
    if a.moment: moments = [m for m in moments if m['id'] in a.moment]
    outdir = os.path.join(a.out, name); os.makedirs(outdir, exist_ok=True)
    code, files, same, rooted, differ, absent = 0, {sc: [] for sc in TAGS}, 0, [], [], 0
    rows = _kit_rows()
    for sc, tag in TAGS.items():
        for m in moments:
            if 'text_scale' in m and m['text_scale'] != sc: continue
            for sn in shapes.NAMES:
                if sn not in m.get('shapes', shapes.NAMES): continue
                try:
                    del chrome.OWED[:]
                    lay = build(shapes.get(sn, sc), m)
                except Exception as e:
                    print(f'ERROR {name} {m["id"]} {sn}{tag}: {type(e).__name__}: {e}'); code = 2; continue
                lay.setdefault('screen', f'{mod.TITLE}, {m["id"]}'); lay.setdefault('screen_id', mod.ID)
                lay.pop('_warnings', None)
                for mi in lay.pop('_misses', []): print(f'MISS  {name} {m["id"]} {sn}{tag}: {mi}'); code = max(code, 1)
                for o in chrome.OWED: print(f'OWED  {name} {m["id"]} {sn}{tag}: {o}'); code = max(code, 1)
                del chrome.OWED[:]
                fn = f'{m["id"]}_{sn}{tag}.json'
                if not a.prove:        # the planning's own files stand as they are: --prove compares them byte for byte
                    lost = []; _name_rows(lay, rows, lost)
                    for f in lost: print(f'ERROR {name} {m["id"]} {sn}{tag}: the icon {f} is a picture of the kit that no row of kit_parts.json owns'); code = 2
                text = json.dumps(lay, indent=1, ensure_ascii=False)
                if a.prove:
                    r = subprocess.run(['git', '-C', REPO, 'show', f'{a.ref}:{PLANNING}/layouts/{name}/{fn}'.replace(os.sep, '/')], capture_output=True)
                    if r.returncode: absent += 1
                    elif r.stdout == text.encode('utf-8'): same += 1
                    elif _rootless(r.stdout) == _rootless(text.encode('utf-8')): rooted.append(fn)
                    else: differ.append(fn)
                else:
                    p = os.path.join(outdir, fn)
                    with open(p, 'w', encoding='utf-8') as f: f.write(_rootless(text.encode('utf-8')).decode('utf-8'))       # a file laid names a picture from the repo, as main's files do, never from a machine's root
                    files[sc].append(p)
    if a.prove:
        for fn in differ[:20]: print(f'DIFF  {fn}')
        print(f'{name}: {same} equal to {a.ref}, {len(rooted)} equal but for the root of a path (the planning machine\'s, {" or ".join(ROOTS)}), '
              f'{len(differ)} differ, {absent} not on {a.ref}' + (', a layout not built' if code == 2 else ''))
        return max(code, 1 if differ else 0)
    laid = sum(len(v) for v in files.values()); print(f'{laid} layout file(s) in {os.path.relpath(outdir, REPO) if _inside(outdir, REPO) else outdir}/')
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1')
    if laid and not a.no_lint:      # the composer's own lint: each text in its own box
        r = subprocess.run([sys.executable, '-B', '-m', 'dk.measure', '--fit-layout'] + [p for v in files.values() for p in v], cwd=tool, capture_output=True, text=True, env=env)
        for l in [l for l in (r.stdout + r.stderr).splitlines() if l.strip().startswith('MISS')][:12]: print('LINT  ' + l.strip()[:300])
        print(f'lint (dk.measure --fit-layout): {"MISS, exit " + str(r.returncode) if r.returncode else "PASS"}'); code = max(code, 1 if r.returncode else 0)
    if a.render:
        import shutil
        shutil.copytree(cache, os.path.join(tool, 'art', 'cache'), dirs_exist_ok=True)        # the copy's own cache: compose.py reads the pictures beside it
        for sc, fs in files.items():
            if not fs: continue
            out = os.path.join(os.path.abspath(a.render), name, f'{sc:g}'); os.makedirs(out, exist_ok=True)
            cmd = [sys.executable, '-B', os.path.join(tool, 'compose.py')] + fs + ['--out', out, '--format', 'webp', '--repo', REPO] + (['--text-scale', f'{sc:g}'] if sc != 1 else [])
            r = subprocess.run(cmd, cwd=tool, capture_output=True, text=True, env=env); ll = (r.stdout + r.stderr).splitlines()
            miss = [l for l in ll if re.search(r'\b(MISS|ERROR|Traceback)\b', l)]
            for l in miss[:12]: print('      ' + l[:300])
            print(f'render at {sc:g}: {len(fs)} file(s), tool exit {r.returncode}, {len(miss)} MISS or ERROR line(s), pictures in {out}'); code = max(code, r.returncode)
    return code


if __name__ == '__main__':
    sys.exit(main())
