#!/usr/bin/env python3
"""PAB42: review-page labels under RULING-PART8 P8-D5 (with P8-A6 last bullet, P8-B4).

Re-makes everything from the inputs below. Writes big files to /dev/shm/pab42/,
patches, TSV and proof JSON to r6/kit/out/pab42/. Reads nothing blind.

Inputs (sha256 checked):
  rr6-deploy/data6.js            b0e822c5...
  rr5-deploy/data5.js            e73f35c3...
  /dev/shm/pef_mwl/data5.mwl.proposed.js 931abfa9... (painter_ef, checked by painter_cd PCD19)
  rr6-deploy/app.js, rr6-deploy/index.html, rr5-deploy/app.js (patched copies only)
  r6/kit/out/pab42/ground_marks.tsv  (the one table of counts; edit it and re-run)

Usage: python3 build_pab42.py [--only-families]
  --only-families: put the no-enemy line only on the 15 tiles named in MW-WHO-families.tsv
                   instead of every tile of FX8, FX11 and FX12 (21).
"""
import copy, csv, difflib, hashlib, json, os, re, subprocess, sys

WS = '/home/user/workspace'
BIG = '/dev/shm/pab42'
OUT = os.path.join(WS, 'r6/kit/out/pab42')
IN6 = os.path.join(WS, 'rr6-deploy/data6.js')
IN5 = os.path.join(WS, 'rr5-deploy/data5.js')
PEF5 = '/dev/shm/pef_mwl/data5.mwl.proposed.js'
APP6 = os.path.join(WS, 'rr6-deploy/app.js')
IDX6 = os.path.join(WS, 'rr6-deploy/index.html')
APP5 = os.path.join(WS, 'rr5-deploy/app.js')
TABLE = os.path.join(OUT, 'ground_marks.tsv')
SHA = {IN6: 'b0e822c5', IN5: 'e73f35c3', PEF5: '931abfa9'}

HEAD = 'Ground mark being removed (Brandon, Nov 30).'
PEF_KEY = 'Repaint in work'
NOENEMY = ("These are the shapes of the marks. Who gets one is in RULING-MARKS-WHO MW1: "
           "a regular's close strike and a regular's shot before release get none.")
LEAD = "Ground marks being removed (Brandon, Nov 30; which attacks: Project Planner's ruling MW1)"
FAMILIES = {'FX8-1', 'FX8-2', 'FX8-3', 'FX8-5', 'FX8-6', 'FX11-1', 'FX11-2', 'FX11-3', 'FX11-4',
            'FX11-5', 'FX12-1', 'FX12-2', 'FX12-3', 'FX12-5', 'FX12-6'}
ONLY_FAMILIES = '--only-families' in sys.argv

# One JS function, the same text in both pages (ES5, so the Round 5 page can run it).
GROUND_JS = r"""  function groundLine(g) {
    var s = g.stills || {}, all = { done: 0, left: 0 }, own = s[g.page] || { done: 0, left: 0 }, v = g.preview || { done: 0, left: 0 };
    Object.keys(s).forEach(function (r) { all.done += s[r].done; all.left += s[r].left; });
    return g.lead + ': ' + all.done + (all.done === 1 ? ' picture' : ' pictures') + ' done, ' + all.left + ' left. On this page (Round ' + g.page + '): ' +
      own.done + ' done, ' + own.left + ' left. Moving preview: ' + v.done + ' of its ' + (v.done + v.left) + ' rows draw no mark, ' + v.left + ' still do.';
  }
"""


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def load(p):
    s = open(p, encoding='utf-8').read()
    m = re.match(r'\s*window\.(\w+)\s*=\s*', s)
    body = s[m.end():].rstrip()
    assert body.endswith(';')
    return m.group(0), json.loads(body[:-1]), s


def dump6(pre, o):
    return pre + json.dumps(o, ensure_ascii=False) + ';\n'


def dump5(pre, o):
    return pre + json.dumps(o, ensure_ascii=False, separators=(',', ':')) + ';\n'


def r5_tiles(d):
    for gi, g in enumerate(d['groups']):
        for si, sh in enumerate(g['sheets']):
            for ri, r in enumerate(sh.get('rows', [])):
                for ti, t in enumerate(r.get('tiles', [])):
                    yield '/groups[%d]/sheets[%d]/rows[%d]/tiles[%d]' % (gi, si, ri, ti), t


def read_table():
    rows = list(csv.DictReader(open(TABLE, encoding='utf-8'), delimiter='\t'))
    st = {r['row']: {'done': int(r['done']), 'left': int(r['left'])} for r in rows}
    return {'lead': LEAD,
            'stills': {'5': st['round5_stills'], '6': st['round6_stills']},
            'preview': st['preview_rows']}


def pics(o):
    """Every string that looks like a picture path, with its JSON path."""
    out = []
    def walk(x, p):
        if isinstance(x, dict):
            for k, v in x.items():
                walk(v, p + '/' + k)
        elif isinstance(x, list):
            for i, v in enumerate(x):
                walk(v, p + '[%d]' % i)
        elif isinstance(x, str) and re.search(r'\.(webp|png|jpe?g|gif|mp4)(\?|$)', x, re.I):
            out.append((p, x))
    walk(o, '')
    return out


def main():
    for p, h in SHA.items():
        assert sha(p).startswith(h), (p, sha(p))
    os.makedirs(BIG, exist_ok=True)
    table = read_table()
    changes = []  # page, tile, field, old, new

    # ---------- Round 6 ----------
    pre6, d6, raw6 = load(IN6)
    assert dump6(pre6, d6) == raw6
    n6 = copy.deepcopy(d6)
    keys6 = json.dumps(d6['tellKeys'], sort_keys=True)
    lab6 = []
    for t in n6['tiles']:
        for i, f in enumerate(t['faceLines']):
            if f.get('kind') == 'label' and PEF_KEY in f['text']:
                assert not f['text'].startswith(HEAD) and 'display' not in f
                old = f['text']
                f['text'] = HEAD + ' ' + old
                lab6.append(t['id'])
                changes.append(('6', t['id'], 'faceLines[%d].text' % i, old, f['text']))
    assert len(lab6) == 18, len(lab6)
    ne6 = []
    for t in n6['tiles']:
        if t.get('sheet') in ('FX11', 'FX12') and (not ONLY_FAMILIES or t['id'] in FAMILIES):
            t['faceLines'].append({'kind': 'label', 'text': NOENEMY})
            ne6.append(t['id'])
            changes.append(('6', t['id'], 'faceLines[%d] (added)' % (len(t['faceLines']) - 1), '', NOENEMY))
    n6['groundMarks'] = dict(table, page='6')
    changes.append(('6', '(page top)', 'groundMarks (added)', '', json.dumps(n6['groundMarks'], ensure_ascii=False)))
    out6 = os.path.join(BIG, 'data6.d5.proposed.js')
    open(out6, 'w', encoding='utf-8').write(dump6(pre6, n6))

    # ---------- Round 5 ----------
    pre5, d5, raw5 = load(IN5)
    assert dump5(pre5, d5) == raw5
    _, p5, _ = load(PEF5)
    n5 = copy.deepcopy(d5)
    base = dict(r5_tiles(d5))
    pef = dict(r5_tiles(p5))
    assert list(base) == list(pef)
    lab5, ne5 = [], []
    for path, t in r5_tiles(n5):
        old, pn = base[path].get('note'), pef[path].get('note')
        if old != pn:
            label = pn if old is None else pn[len(old) + 1:]
            assert old is None or pn == old + ' ' + label
            assert PEF_KEY in label
            t['note'] = HEAD + ' ' + label + ('' if old is None else ' ' + old)
            lab5.append((path, t['id']))
            changes.append(('5', t['id'], 'note', '' if old is None else old, t['note']))
        if str(t.get('id', '')).startswith('FX8-') and (not ONLY_FAMILIES or t['id'] in FAMILIES):
            assert 'marksWho' not in t
            t['marksWho'] = NOENEMY
            ne5.append(t['id'])
            changes.append(('5', t['id'], 'marksWho (added)', '', NOENEMY))
    assert len(lab5) == 24, len(lab5)
    # pef's proposal changed only notes (checked here, again)
    pchk = copy.deepcopy(p5)
    for path, t in r5_tiles(pchk):
        t['note'] = base[path].get('note')
        if t['note'] is None and 'note' not in base[path]:
            del t['note']
    assert pchk == d5, 'painter_ef proposal changes more than notes'
    assert 'groundMarks' not in d5
    n5['groundMarks'] = dict(table, page='5')
    changes.append(('5', '(page top)', 'groundMarks (added)', '', json.dumps(n5['groundMarks'], ensure_ascii=False)))
    out5 = os.path.join(BIG, 'data5.d5.proposed.js')
    open(out5, 'w', encoding='utf-8').write(dump5(pre5, n5))

    # ---------- Patches ----------
    a6 = open(APP6, encoding='utf-8').read()
    anchor6 = "      $('progress').after(progress);\n    }\n"
    assert a6.count(anchor6) == 1
    add6 = ("    if (d.groundMarks) {\n      const gm = make('p', 'ground-marks', groundLine(d.groundMarks));\n"
            "      gm.id = 'groundMarks';\n      ($('tellProgress') || $('progress')).after(gm);\n    }\n")
    b6 = a6.replace(anchor6, anchor6 + add6)
    anchor6b = '  function begin() {\n'
    assert b6.count(anchor6b) == 1
    b6 = b6.replace(anchor6b, GROUND_JS + anchor6b)
    a5 = open(APP5, encoding='utf-8').read()
    anchor5 = '    if (R5) renderStatus5(st);\n    else if (pageA() && S.r5) renderStatus5link(st);\n'
    assert a5.count(anchor5) == 1
    b5 = a5.replace(anchor5, anchor5 + "    if (R5 && R5.groundMarks) st.appendChild(el('div', 'line ground-marks', groundLine(R5.groundMarks)));\n")
    anchor5b = "    if (t.note) add('nt', 'Note: ', t.note);\n"
    assert b5.count(anchor5b) == 1
    b5 = b5.replace(anchor5b, "    if (t.marksWho) add('nt', '', t.marksWho);\n" + anchor5b)
    anchor5c = '  function renderStatus() {\n'
    assert b5.count(anchor5c) == 1
    b5 = b5.replace(anchor5c, GROUND_JS + anchor5c)
    open(os.path.join(BIG, 'app6.patched.js'), 'w').write(b6)
    open(os.path.join(BIG, 'app5.patched.js'), 'w').write(b5)
    i6 = open(IDX6, encoding='utf-8').read()
    v_old_d, v_old_a = 'data6.js?v=b0e822c5cd', 'app.js?v=745e92cd34'
    assert i6.count(v_old_d) == 1 and i6.count(v_old_a) == 1
    j6 = i6.replace(v_old_d, 'data6.js?v=' + sha(out6)[:10]).replace(
        v_old_a, 'app.js?v=' + hashlib.sha256(b6.encode()).hexdigest()[:10])

    def patch(a, b, name, outname):
        d = difflib.unified_diff(a.splitlines(True), b.splitlines(True), 'a/' + name, 'b/' + name)
        open(os.path.join(OUT, outname), 'w').write(''.join(d))
    patch(a6, b6, 'rr6-deploy/app.js', 'rr6-app.js.patch')
    patch(i6, j6, 'rr6-deploy/index.html', 'rr6-index.html.patch')
    patch(a5, b5, 'rr5-deploy/app.js', 'rr5-app.js.patch')

    # ---------- TSV ----------
    with open(os.path.join(OUT, 'PAB42-changes.tsv'), 'w', encoding='utf-8', newline='') as fh:
        w = csv.writer(fh, delimiter='\t', lineterminator='\n')
        w.writerow(['page', 'tile', 'field', 'old_text', 'new_text'])
        for r in changes:
            w.writerow(r)

    # ---------- Proofs ----------
    proof = {}
    r6 = copy.deepcopy(n6)
    del r6['groundMarks']
    for t in r6['tiles']:
        t['faceLines'] = [f for f in t['faceLines'] if not (f.get('kind') == 'label' and f['text'] == NOENEMY)]
        for f in t['faceLines']:
            if f['text'].startswith(HEAD + ' ') and PEF_KEY in f['text']:
                f['text'] = f['text'][len(HEAD) + 1:]
    proof['r6_reverse_deep_equal'] = r6 == d6
    r5 = copy.deepcopy(n5)
    del r5['groundMarks']
    for path, t in r5_tiles(r5):
        t.pop('marksWho', None)
        n = t.get('note')
        if n and n.startswith(HEAD + ' '):
            old = base[path].get('note')
            rest = n[len(HEAD) + 1:]
            label = rest if old is None else rest[:-(len(old) + 1)]
            assert old is None or rest == label + ' ' + old
            t['note'] = old
    proof['r5_reverse_deep_equal'] = r5 == d5
    # and the Round 5 labels equal painter_ef's, word for word
    proof['r5_labels_equal_pef'] = all(
        (lambda n, o, pn: (pn if o is None else pn[len(o) + 1:]) == (n[len(HEAD) + 1:] if o is None else n[len(HEAD) + 1:-(len(o) + 1)]))(
            dict(r5_tiles(n5))[p]['note'], base[p].get('note'), pef[p].get('note')) for p, _ in lab5)
    proof['r6_pictures_unchanged'] = pics(n6) == pics(d6)
    proof['r5_pictures_unchanged'] = pics(n5) == pics(d5)
    proof['r6_picture_strings'] = len(pics(d6))
    proof['r5_picture_strings'] = len(pics(d5))
    proof['r6_tellKeys_unchanged'] = json.dumps(n6['tellKeys'], sort_keys=True) == keys6
    proof['r6_label_tiles_in_tellKeys'] = sorted(set(lab6) & {t['id'] for t in d6['tellKeys']['tiles']})
    proof['r5_has_tellKeys'] = 'tellKeys' in d5
    # top line: run the patched JS function in node on each data file's table
    lines = {}
    for page, o in (('6', n6), ('5', n5)):
        js = GROUND_JS + 'process.stdout.write(groundLine(%s));' % json.dumps(o['groundMarks'])
        lines[page] = subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout
        g = o['groundMarks']
        D = sum(v['done'] for v in g['stills'].values()); L = sum(v['left'] for v in g['stills'].values())
        own = g['stills'][page]; v = g['preview']
        want = ("%s: %d pictures done, %d left. On this page (Round %s): %d done, %d left. Moving preview: %d of its %d rows draw no mark, %d still do."
                % (LEAD, D, L, page, own['done'], own['left'], v['done'], v['done'] + v['left'], v['left']))
        proof['top_line_equals_table_r' + page] = lines[page] == want
    proof['top_line'] = lines
    proof['label_tiles_r6'] = lab6
    proof['label_tiles_r5'] = [i for _, i in lab5]
    proof['noenemy_tiles_r6'] = ne6
    proof['noenemy_tiles_r5'] = ne5
    proof['changed_rows'] = len(changes)
    proof['outputs'] = {p: {'sha256': sha(p), 'bytes': os.path.getsize(p)} for p in (out6, out5)}
    proof['patched'] = {n: hashlib.sha256(open(os.path.join(BIG, n), 'rb').read()).hexdigest()
                        for n in ('app6.patched.js', 'app5.patched.js')}
    proof['only_families'] = ONLY_FAMILIES
    json.dump(proof, open(os.path.join(OUT, 'PAB42-proof.json'), 'w'), indent=1, ensure_ascii=False)
    print(json.dumps({k: v for k, v in proof.items() if k not in ('outputs',)}, indent=1, ensure_ascii=False))
    print(json.dumps(proof['outputs'], indent=1))


if __name__ == '__main__':
    main()
