#!/usr/bin/env python3
"""PAB45 B: build 19 of the Round 6 review page, from a hand-in list of painted-back stills.

painter_ab for root, Mon Nov 30 2026. A proposal tool: it reads the deployed build (rr6-deploy/, read only) and a
LANDED file, and writes proposals with differences and proof into OUTDIR (default /dev/shm/pab45/b19). It never
writes under rr6-deploy/, rr5-deploy/ or game/, and runs no Git. Root places the outputs.

Usage:
  python3 r6/kit/out/pab45/build19.py LIST.tsv [--out DIR] [--base rr6-deploy] [--landed LANDED.json]
                                                [--ledger ground_marks_done.tsv] [--no-evidence-only]

LIST.tsv: UTF-8, tab-separated, one header line, one row per still (see HAND-IN.md beside this file):
  still_id  page  tile  take  new_take_file  new_take_sha256  record_line  bare_floor_file  bare_floor_sha256  measured_by
For each row:
  * data6: the tile's moment for that still shows the new take (assets6/shown/<tile>_m<k>_t<take>.<ext>, code <tile>_m<k>,
    stamp "<tile> m<k>, take <take>"); the picture it showed before goes to the tile's extra list as
    "Earlier take, kept for comparison" (evidenceOnly true, root's working pick 120 (b); --no-evidence-only leaves it out).
  * groundMarks.stills["6"]: done + 1, left - 1. files: + the number of new asset names.
  * when a tile has no List B still row left, its label loses painter_ef's words, from "Ground mark being removed
    (Brandon, Nov 30)." to "Repaint in work."; any words after them stay; an empty label line is removed.
  * LANDED: the record line goes in; the entry of the same picture that was shown before gets shown false.
"""
import argparse, copy, csv, difflib, hashlib, json, os, re, shutil, subprocess, sys, time

WS = '/home/user/workspace'
STILLS = WS + '/r6/out/m5c/MW_labels/MW-LABELS-STILLS.tsv'      # painter_ef's 111 List B still rows (PCD19 basis)
LEDGER0 = WS + '/r6/kit/out/pab45/ground_marks_done.tsv'       # rows of that list already done (PAB42b: UI86 plate 1)
DOMSTUB = WS + '/r6/kit/out/pab42b/domstub.js'
LABEL_HEAD = 'Ground mark being removed (Brandon, Nov 30). '
LABEL_TAIL = 'Repaint in work.'
REC_KEYS = ['tile', 'pic', 'take', 'verdict', 'shown', 'file', 'reference', 'faults']
VERDICTS = ('unreviewed', 'pass', 'fault')
COLS = ['still_id', 'page', 'tile', 'take', 'new_take_file', 'new_take_sha256', 'record_line', 'bare_floor_file',
        'bare_floor_sha256', 'measured_by']


def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def load(p):
    s = open(p, encoding='utf-8').read()
    m = re.match(r'\s*window\.(\w+)\s*=\s*', s)
    body = s[m.end():].rstrip()
    assert body.endswith(';')
    return m.group(0), json.loads(body[:-1]), s


def dump6(pre, o):
    return pre + json.dumps(o, ensure_ascii=False) + ';\n'


def dj(o):
    return (json.dumps(o, separators=(',', ':'), ensure_ascii=False) + '\n').encode()


def pics(o):
    out = []
    def walk(x):
        if isinstance(x, dict):
            [walk(v) for v in x.values()]
        elif isinstance(x, list):
            [walk(v) for v in x]
        elif isinstance(x, str) and x.startswith('assets6/'):
            out.append(x)
    walk(o)
    return out


def px(p):
    from PIL import Image
    with Image.open(p) as im:
        return im.size


def tree_state(root):
    """(path, size, mtime_ns) of every file under root, hashed: proves the tool wrote nothing there."""
    h = hashlib.sha256(); n = 0
    for dp, dn, fn in os.walk(root):
        dn.sort()
        for f in sorted(fn):
            p = os.path.join(dp, f); st = os.stat(p)
            h.update(('%s\t%d\t%d\n' % (os.path.relpath(p, root), st.st_size, st.st_mtime_ns)).encode()); n += 1
    return n, h.hexdigest()


def fail(errs):
    for e in errs:
        print('CHECK FAILED  ' + e)
    print('STOP: nothing written.')
    sys.exit(3)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('list')
    ap.add_argument('--out', default='/dev/shm/pab45/b19')
    ap.add_argument('--base', default=WS + '/rr6-deploy')
    ap.add_argument('--landed', default=WS + '/r6/kit/out/pab44/LANDED.b18b.proposed.json')
    ap.add_argument('--ledger', default=LEDGER0)
    ap.add_argument('--no-evidence-only', action='store_true')
    a = ap.parse_args()
    out = os.path.abspath(a.out)
    for bad in (WS + '/rr6-deploy', WS + '/rr5-deploy', WS + '/game'):
        if out == bad or out.startswith(bad + '/'):
            fail(['--out may not be under %s' % bad])
    before = tree_state(a.base)
    D6, APP, IDX = (os.path.join(a.base, x) for x in ('data6.js', 'app.js', 'index.html'))
    pre, d6, raw6 = load(D6)
    assert dump6(pre, d6) == raw6, 'data6.js does not round-trip'
    lraw = open(a.landed, 'rb').read(); L = json.loads(lraw); assert dj(L) == lraw, 'LANDED does not round-trip'
    stills = {r['id']: r for r in csv.DictReader(open(STILLS, encoding='utf-8'), delimiter='\t')}
    done0 = [r['still_id'] for r in csv.DictReader(open(a.ledger, encoding='utf-8'), delimiter='\t')]
    rows = list(csv.DictReader(open(a.list, encoding='utf-8'), delimiter='\t'))
    errs = []
    if not rows or list(rows[0].keys()) != COLS:
        fail(['the list header must be exactly: ' + '\t'.join(COLS)])
    # the counts in the deployed data must equal the list less the ledger (Round 6)
    r6 = [k for k, r in stills.items() if r['round'] == '6']
    g0 = d6['groundMarks']['stills']['6']
    left6 = [k for k in r6 if k not in done0]
    if g0['left'] != len(left6):
        errs.append('deployed groundMarks Round 6 left %d, but the List B rows less the ledger give %d' % (g0['left'], len(left6)))
    tiles = {t['id']: t for t in d6['tiles']}
    have_assets = set()
    for dp, dn, fn in os.walk(os.path.join(a.base, 'assets6')):
        for f in fn:
            have_assets.add(os.path.relpath(os.path.join(dp, f), a.base).lower())
    seen, plan = set(), []
    for i, r in enumerate(rows, 2):
        w = 'list line %d (%s): ' % (i, r['still_id'])
        sid = r['still_id']
        if sid in seen:
            errs.append(w + 'still listed twice'); continue
        seen.add(sid)
        st = stills.get(sid)
        if not st:
            errs.append(w + 'not a List B still row (MW-LABELS-STILLS.tsv)'); continue
        if r['page'] != '6' or st['round'] != '6':
            errs.append(w + 'only Round 6 rows: a Round 5 file is never changed by this tool (root\'s call)'); continue
        if sid in done0:
            errs.append(w + 'already done (ledger)'); continue
        if st['tile'] != r['tile']:
            errs.append(w + 'tile %s, but List B says %s' % (r['tile'], st['tile'])); continue
        if st['row_unit'] != 'moment':
            errs.append(w + 'row unit %s: only moment rows are handled' % st['row_unit']); continue
        t = tiles.get(r['tile'])
        m = re.match(r'(.+)_t(\d+)$', sid)
        base, oldtake = m.group(1), int(m.group(2))
        ms = [x for x in (t or {}).get('moments') or [] if x['code'] in (base, 'r5:' + base)]
        if len(ms) != 1:
            errs.append(w + 'no single moment of tile %s has code %s or r5:%s' % (r['tile'], base, base)); continue
        mo = ms[0]
        mt = re.search(r', take (\d+)', mo['stamp'])
        if not mt or int(mt.group(1)) != oldtake:
            errs.append(w + 'the moment shows "%s", not take %d: the page no longer shows this still' % (mo['stamp'], oldtake)); continue
        try:
            take = int(r['take'])
        except ValueError:
            errs.append(w + 'take is not a whole number'); continue
        src = r['new_take_file']
        if not os.path.isfile(src):
            errs.append(w + 'new take file missing: %s' % src); continue
        if sha(src) != r['new_take_sha256']:
            errs.append(w + 'new take sha256 differs from the list'); continue
        if not os.path.isfile(r['bare_floor_file']) or sha(r['bare_floor_file']) != r['bare_floor_sha256']:
            errs.append(w + 'bare-floor file missing or not the listed sha256'); continue
        if not r['measured_by'].strip():
            errs.append(w + 'measured_by is empty: say who measured that the mark is gone, and in which file'); continue
        ext = os.path.splitext(src)[1].lower()
        if ext not in ('.webp', '.jpg', '.png'):
            errs.append(w + 'new take must be .webp, .jpg or .png'); continue
        code = '%s_m%s' % (r['tile'], mo['k'])
        img = 'assets6/shown/%s_t%d%s' % (code, take, ext)
        if img.lower() in have_assets or any(p['img'].lower() == img.lower() for p in plan):
            errs.append(w + 'asset name %s is taken (house rule 12)' % img); continue
        try:
            rec = json.loads(r['record_line'])
        except ValueError as e:
            errs.append(w + 'record_line is not JSON: %s' % e); continue
        ks = list(rec)
        if ks != REC_KEYS and ks != REC_KEYS[:7] + ['evidenceOnly', 'faults']:
            errs.append(w + 'record_line keys must be, in order: ' + ', '.join(REC_KEYS)); continue
        W_, H_ = px(src)
        want = 'clean/Rouge lite Game - Round 6 %s take %d - Clean - %dx%d%s' % (code, take, W_, H_, ext)
        if (rec['tile'], rec['pic'], rec['take'], rec['shown'], rec['file']) != (r['tile'], code, take, True, want):
            errs.append(w + 'record_line must have tile %s, pic %s, take %d, shown true, file "%s"' % (r['tile'], code, take, want)); continue
        if rec['verdict'] not in VERDICTS:
            errs.append(w + 'verdict must be one of %s' % (VERDICTS,)); continue
        same = [e for e in L['pictures'] if e['pic'] == code and e['take'] == take]
        if same:
            errs.append(w + 'LANDED already has %s take %d' % (code, take)); continue
        plan.append(dict(row=r, st=st, mo=mo, code=code, img=img, take=take, rec=rec, src=src, px=(W_, H_)))
    if errs:
        fail(errs)

    # ---- apply to copies ----
    n6 = copy.deepcopy(d6); NL = copy.deepcopy(L)
    nt = {t['id']: t for t in n6['tiles']}
    diffs = []
    for p in plan:
        t = nt[p['row']['tile']]
        mi = [i for i, x in enumerate(t['moments']) if x['code'] == p['mo']['code']][0]
        mo = t['moments'][mi]
        old = {'image': mo['image'], 'code': mo['code'], 'stamp': mo['stamp']}
        mo['image'], mo['code'], mo['stamp'] = p['img'], p['code'], '%s m%s, take %d' % (p['row']['tile'], mo['k'], p['take'])
        for f in ('image', 'code', 'stamp'):
            diffs.append(('data6', t['id'], 'moments[%d].%s' % (mi, f), old[f], mo[f], p['row']['still_id']))
        kept = {'image': old['image'], 'name': 'Earlier take, kept for comparison', 'code': p['code'], 'stamp': old['stamp']}
        if not a.no_evidence_only:
            kept['evidenceOnly'] = True
        t['extra'].append(kept)
        diffs.append(('data6', t['id'], 'extra[%d] (added)' % (len(t['extra']) - 1), '', json.dumps(kept, ensure_ascii=False), p['row']['still_id']))
    g = n6['groundMarks']['stills']['6']
    g['done'] += len(plan); g['left'] -= len(plan)
    diffs.append(('data6', '-', 'groundMarks.stills.6', json.dumps(d6['groundMarks']['stills']['6']), json.dumps(g), 'all rows'))
    n6['files'] = d6['files'] + len(plan)
    diffs.append(('data6', '-', 'files', str(d6['files']), str(n6['files']), 'new asset names'))
    done1 = done0 + [p['row']['still_id'] for p in plan]
    label_changes = {}
    for tid in sorted({p['row']['tile'] for p in plan}):
        left_here = [k for k, r in stills.items() if r['tile'] == tid and r['round'] == '6' and k not in done1]
        t = nt[tid]
        hits = [i for i, f in enumerate(t['faceLines']) if f.get('kind') == 'label' and f['text'].startswith(LABEL_HEAD)]
        if left_here:
            label_changes[tid] = {'left': left_here, 'label': 'kept (rows left)'}
            continue
        assert len(hits) == 1, tid
        i = hits[0]; txt = t['faceLines'][i]['text']
        j = txt.find(LABEL_TAIL); assert j > 0, tid
        rest = txt[j + len(LABEL_TAIL):].strip()
        if rest:
            t['faceLines'][i]['text'] = rest
            if 'display' in t['faceLines'][i]:
                t['faceLines'][i]['display'] = rest
            diffs.append(('data6', tid, 'faceLines[%d].text' % i, txt, rest, 'no List B still row left on the tile'))
        else:
            del t['faceLines'][i]
            diffs.append(('data6', tid, 'faceLines[%d] (removed)' % i, txt, '', 'no List B still row left on the tile'))
        label_changes[tid] = {'left': [], 'label': 'painter_ef\'s words removed', 'kept_words': rest}
    for p in plan:
        prev = [i for i, e in enumerate(NL['pictures']) if e['pic'] == p['code'] and e['shown']]
        for i in prev:
            NL['pictures'][i]['shown'] = False
            diffs.append(('LANDED', p['row']['tile'], 'pictures[%d].shown (%s take %d)' % (i, p['code'], NL['pictures'][i]['take']), 'true', 'false', p['row']['still_id']))
        same_tile = [i for i, e in enumerate(NL['pictures']) if e['tile'] == p['row']['tile']]
        at = (max(i for i, e in enumerate(NL['pictures']) if e['pic'] == p['code']) + 1) if any(e['pic'] == p['code'] for e in NL['pictures']) else \
             ((max(same_tile) + 1) if same_tile else len(NL['pictures']))
        NL['pictures'].insert(at, p['rec'])
        diffs.append(('LANDED', p['row']['tile'], 'pictures[%d] (new; later entries move down by one)' % at, '', json.dumps(p['rec'], ensure_ascii=False), p['row']['still_id']))

    # ---- write ----
    os.makedirs(os.path.join(out, 'assets6/shown'), exist_ok=True)
    s6 = dump6(pre, n6)
    o6 = os.path.join(out, 'data6.b19.proposed.js'); open(o6, 'w', encoding='utf-8').write(s6)
    ol = os.path.join(out, 'LANDED.b19.proposed.json'); open(ol, 'wb').write(dj(NL))
    for p in plan:
        shutil.copyfile(p['src'], os.path.join(out, p['img']))
    h6 = hashlib.sha256(s6.encode()).hexdigest()
    idx = open(IDX, encoding='utf-8').read()
    m = re.search(r'data6\.js\?v=([0-9a-f]+)', idx); assert m
    idx2 = idx.replace(m.group(0), 'data6.js?v=' + h6[:10])
    patch = ''.join(difflib.unified_diff(idx.splitlines(True), idx2.splitlines(True), 'a/rr6-deploy/index.html', 'b/rr6-deploy/index.html'))
    open(os.path.join(out, 'b19-rr6-index.html.patch'), 'w').write(patch)
    with open(os.path.join(out, 'b19-differences.tsv'), 'w', newline='', encoding='utf-8') as fh:
        w = csv.writer(fh, delimiter='\t', lineterminator='\n')
        w.writerow(['file', 'tile', 'where', 'before', 'after', 'why']); w.writerows(diffs)
    with open(os.path.join(out, 'ground_marks_done.b19.tsv'), 'w', newline='', encoding='utf-8') as fh:
        w = csv.writer(fh, delimiter='\t', lineterminator='\n')
        w.writerow(['still_id', 'source'])
        for r in csv.DictReader(open(a.ledger, encoding='utf-8'), delimiter='\t'):
            w.writerow([r['still_id'], r['source']])
        for p in plan:
            w.writerow([p['row']['still_id'], 'build 19 list: %s (bare floor %s, measured by %s)' % (p['img'], p['row']['bare_floor_sha256'][:8], p['row']['measured_by'])])

    # ---- proof ----
    proof = {'clock': time.strftime('%a %b %d %H:%M:%S %Y', time.localtime()), 'base': {'data6.js': sha(D6), 'index.html': sha(IDX), 'app.js': sha(APP)},
             'landed_base': sha(a.landed), 'list': sha(a.list), 'rows': len(plan)}
    back = copy.deepcopy(n6); bt = {t['id']: t for t in back['tiles']}
    for p in reversed(plan):
        t = bt[p['row']['tile']]
        k = t['extra'].pop(); mo = [x for x in t['moments'] if x['code'] == p['code'] and x['image'] == p['img']][0]
        mo['image'], mo['stamp'] = k['image'], k['stamp']; mo['code'] = p['mo']['code']
    back['groundMarks'] = copy.deepcopy(d6['groundMarks']); back['files'] = d6['files']
    for tid in label_changes:
        bt[tid]['faceLines'] = copy.deepcopy(tiles[tid]['faceLines'])
    proof['data6_reverses_to_base_byte_for_byte'] = dump6(pre, back) == raw6
    proof['labels_restored_by_reverse'] = {k: v['label'] for k, v in label_changes.items()}
    bl = copy.deepcopy(NL)
    bl['pictures'] = [e for e in bl['pictures'] if not any(e is p['rec'] or (e == p['rec']) for p in plan)]
    for p in plan:
        for e in bl['pictures']:
            if e['pic'] == p['code'] and any(x['pic'] == p['code'] and x['shown'] and x['take'] == e['take'] for x in L['pictures']):
                e['shown'] = True
    proof['landed_reverses_to_base_byte_for_byte'] = dj(bl) == lraw
    from collections import Counter
    po, pn = Counter(pics(d6)), Counter(pics(n6))
    proof['picture_paths_added'] = sorted((pn - po).elements())
    proof['picture_paths_removed'] = sorted((po - pn).elements())
    proof['picture_paths_added_are_the_new_takes'] = sorted((pn - po).elements()) == sorted(p['img'] for p in plan)
    miss = sorted({x for x in pn if not (os.path.exists(os.path.join(a.base, x)) or os.path.exists(os.path.join(out, x)))})
    proof['assets6_missing'] = miss
    proof['groundMarks'] = {'before': d6['groundMarks']['stills'], 'after': n6['groundMarks']['stills']}
    proof['left6_equals_list_less_ledger'] = n6['groundMarks']['stills']['6']['left'] == len([k for k in r6 if k not in done1])
    proof['labels'] = label_changes
    proof['tellKeys_unchanged'] = n6['tellKeys'] == d6['tellKeys']
    other = [t['id'] for t in n6['tiles'] if t != tiles[t['id']]]
    proof['tiles_changed'] = other
    proof['tiles_changed_only_listed'] = set(other) <= {p['row']['tile'] for p in plan}
    # the page in the DOM stand-in (node, not a browser), from a work copy in OUTDIR
    work = os.path.join(out, 'page_test'); os.makedirs(work, exist_ok=True)
    open(os.path.join(work, 'index.html'), 'w', encoding='utf-8').write(idx2)
    opens = ','.join(sorted({p['row']['tile'] for p in plan}))
    r = subprocess.run(['node', DOMSTUB, os.path.join(work, 'index.html'), o6, APP, opens], capture_output=True, text=True)
    try:
        page = json.loads(r.stdout)
    except ValueError:
        page = {'errors': ['domstub gave no JSON'], 'groundMarks': None, 'opened': {}}
    proof['page_errors'] = page.get('errors', []) + ([r.stderr[:500]] if r.stderr else [])
    proof['page_top_line'] = page.get('groundMarks')
    chk = {}
    for p in plan:
        o = page.get('opened', {}).get(p['row']['tile'], {})
        chk[p['row']['still_id']] = {'new_take_in_view': p['img'] in o.get('imgs', []), 'kept_take_in_view': p['mo']['image'] in o.get('imgs', []),
                                     'old_label_on_card': LABEL_HEAD.strip() in o.get('card', '')}
    proof['page_checks'] = chk
    after = tree_state(a.base)
    proof['base_untouched'] = {'files': after[0], 'listing_sha256_before': before[1], 'listing_sha256_after': after[1], 'same': before == after}
    proof['outputs'] = {os.path.relpath(x, out): {'sha256': sha(x), 'bytes': os.path.getsize(x)} for x in
                        [o6, ol, os.path.join(out, 'b19-rr6-index.html.patch'), os.path.join(out, 'b19-differences.tsv'),
                         os.path.join(out, 'ground_marks_done.b19.tsv')] + [os.path.join(out, p['img']) for p in plan]}
    json.dump(proof, open(os.path.join(out, 'b19-proof.json'), 'w'), indent=1, ensure_ascii=False)
    print(json.dumps(proof, indent=1, ensure_ascii=False))


if __name__ == '__main__':
    os.environ['TZ'] = 'America/Boise'; time.tzset()
    main()
