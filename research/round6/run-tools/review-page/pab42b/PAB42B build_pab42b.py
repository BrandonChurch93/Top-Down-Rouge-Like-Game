#!/usr/bin/env python3
"""PAB42b: build 18 of the Round 6 review page, on top of PAB42 (run build_pab42.py first).

Inputs (sha256 checked):
  /dev/shm/pab42/data6.d5.proposed.js   PAB42 output, made from rr6-deploy/data6.js b0e822c5 (build 17)
  /dev/shm/pab42/data5.d5.proposed.js   PAB42 output, made from rr5-deploy/data5.js e73f35c3
  /dev/shm/pab42/app6.patched.js        PAB42 app patch on rr6-deploy/app.js 745e92cd (3afc3660)
  /dev/shm/kba_b1/Rouge lite Game - Round 6 UI86-<n>_plate1 take 3 - Clean - 1292x336.webp (e0f8797f, knight_builder_a B1)
  rr6-deploy/index.html, style.css (read only)
Writes big files to /dev/shm/pab42b/, patches, TSV and proof JSON to r6/kit/out/pab42b/.
Reads nothing blind, nothing under game/.
"""
import copy, csv, difflib, hashlib, json, os, shutil, subprocess, sys

WS = '/home/user/workspace'
sys.path.insert(0, os.path.join(WS, 'r6/kit/out/pab42'))
import build_pab42 as P  # noqa: E402  (load, dump6, dump5, r5_tiles, pics, sha, HEAD, NOENEMY, GROUND_JS)

BIG = '/dev/shm/pab42b'
OUT = os.path.join(WS, 'r6/kit/out/pab42b')
D6 = '/dev/shm/pab42/data6.d5.proposed.js'
D5 = '/dev/shm/pab42/data5.d5.proposed.js'
APP6 = '/dev/shm/pab42/app6.patched.js'
B17 = os.path.join(WS, 'rr6-deploy')
KBA = '/dev/shm/kba_b1/Rouge lite Game - Round 6 UI86-%d_plate1 take 3 - Clean - 1292x336.webp'
KBA_SHA = 'e0f8797f66674b90a6b5a908817d978369969ac2aa06073e120b92b3586d6123'
NEW_PLATE = 'assets6/shown/UI86-%d_plate1_t3.webp'

# P8-A6 line, Project Planner's words kept whole; house rule 21: say whose ruling it is.
NOENEMY_B18 = P.NOENEMY + " (Project Planner's ruling, P8-A6.)"

FAULT_183 = "T5c: three of three blind readers place this picture after the one that follows it on the card"
NOTE_184 = ("T5c: three blind readers saw the javelin head red on W1 and W2 and blue on AT22-5 m1. By count the head is "
            "crimson on W1 and W2 and ice-blue on the kept m1 and m2. The card (TK12) asks for the crimson head of EN18-4 "
            "and for the kept m1 and m2 to be recoloured by code; that recolour is not on the page yet.")
PASS = "T5c: passed 3 of 3"
RB1 = "A step is missing judges nothing (Project Planner's ruling, RULINGS-7 B1)."
STEP_184 = ("T5c, in the packet W1, W2, AT22-5 m1, AT22-5 m2: 3 of 3 readers wrote that a step is missing between AT22-5 m1 "
            "and this picture. On this strip S1 stands between them; it was not in the packet. " + RB1)
STEP_185 = ("T5c, in the packet AT28-3 m1, S1, S2, AT28-3 m2, S4, AT28-3 m3: 3 of 3 readers wrote that a step is missing "
            "between S2 and this picture. " + RB1)

UI86_OLD = {1: "Moment 6 and comparison plate 1 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work.",
            3: "Comparison plate 1 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work."}
UI86_OLD[2] = UI86_OLD[4] = UI86_OLD[1]
PLATE_WORDS = ("Comparison plate 1 is now take 3: its panel 3 is cut by code from a take with no ground mark, "
               "words 'Full wind-up, no ground mark' (Project Planner's ruling, P8-B1). Take 2 stays beside it as a kept take and still shows the mark.")
UI86_NEW = {n: (P.HEAD + " Moment 6 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. "
                "Repaint in work. " + PLATE_WORDS) for n in (1, 2, 4)}
UI86_NEW[3] = ("Moment 6 shows no ground mark. " + PLATE_WORDS + " Project Planner's ruling MW: this attack has none in the game.")


def tile(lst, tid):
    m = [t for t in lst if t['id'] == tid]
    assert len(m) == 1, tid
    return m[0]


def main():
    for p, h in ((D6, None), (D5, None), (APP6, '3afc3660')):
        assert os.path.exists(p), p
        if h:
            assert P.sha(p).startswith(h), p
    proof42 = json.load(open(os.path.join(WS, 'r6/kit/out/pab42/PAB42-proof.json')))
    assert P.sha(D6) == proof42['outputs'][D6]['sha256'] and P.sha(D5) == proof42['outputs'][D5]['sha256']
    for k in ('r6_reverse_deep_equal', 'r5_reverse_deep_equal', 'r6_pictures_unchanged', 'r6_tellKeys_unchanged'):
        assert proof42[k] is True, k
    os.makedirs(os.path.join(BIG, 'assets6/shown'), exist_ok=True)
    changes = []

    # ---------- assets ----------
    assets = []
    for n in (1, 2, 3, 4):
        src = KBA % n
        assert P.sha(src) == KBA_SHA, src
        rel = NEW_PLATE % n
        assert not os.path.exists(os.path.join(B17, rel)), 'name already in build 17: ' + rel
        dst = os.path.join(BIG, rel)
        if not os.path.exists(dst):
            shutil.copyfile(src, dst)
        assert P.sha(dst) == KBA_SHA
        assets.append({'source': src, 'target': 'rr6-deploy/' + rel, 'staged': dst, 'bytes': os.path.getsize(dst), 'sha256': KBA_SHA})

    # ---------- Round 6 ----------
    pre6, d6, raw6 = P.load(D6)
    assert P.dump6(pre6, d6) == raw6
    n6 = copy.deepcopy(d6)
    for n in (1, 2, 3, 4):
        t = tile(n6['tiles'], 'UI86-%d' % n)
        ix = [i for i, e in enumerate(t['extra']) if e.get('code') == 'UI86-%d_plate1' % n]
        assert len(ix) == 1
        i = ix[0]
        old = t['extra'][i]
        assert old['image'] == 'assets6/shown/UI86-%d_plate1_t2.jpg' % n and old['stamp'] == 'UI86-%d plate 1, take 2, by code' % n
        new = dict(old)
        new['image'] = NEW_PLATE % n
        new['stamp'] = 'UI86-%d plate 1, take 3, by code (P8-B1, no ground mark)' % n
        new['code'] = 'UI86-%d_plate1_t3' % n
        new['captionExtra'] = 'no ground mark in the game'
        kept = dict(old)
        kept['stamp'] = 'UI86-%d plate 1, take 2, by code (kept take; its panel 3 still shows the ground mark)' % n
        t['extra'][i:i + 1] = [new, kept]
        changes.append(('6', t['id'], 'extra[%d] (added, take 3 shown)' % i, '', json.dumps(new, ensure_ascii=False)))
        changes.append(('6', t['id'], 'extra[%d].stamp (take 2 kept)' % (i + 1), old['stamp'], kept['stamp']))
        # label
        hit = [f for f in t['faceLines'] if f.get('kind') == 'label' and UI86_OLD[n] in f['text']]
        assert len(hit) == 1, t['id']
        f = hit[0]
        was = f['text']
        assert was in (UI86_OLD[n], P.HEAD + ' ' + UI86_OLD[n]), (t['id'], was)
        f['text'] = UI86_NEW[n]
        changes.append(('6', t['id'], 'faceLines label (rewritten)', was, f['text']))
    ne6 = []
    for t in n6['tiles']:
        for f in t['faceLines']:
            if f.get('kind') == 'label' and f['text'] == P.NOENEMY:
                f['text'] = NOENEMY_B18
                ne6.append(t['id'])
                changes.append(('6', t['id'], 'faceLines no-enemy label', P.NOENEMY, NOENEMY_B18))
    tk = n6['tellKeys']['tiles']
    t183, t184, t185 = (tile(tk, x) for x in ('AT183-1', 'AT184-1', 'AT185-1'))
    t183['faceLines'].append({'kind': 'fault', 'text': FAULT_183})
    changes.append(('6', 'AT183-1', 'tellKeys faceLines (added, fault)', '', FAULT_183))
    for t, setname, res in ((t183, 'AT183-1 Change 2, the line packet (T5c)', FAULT_183),
                            (t184, 'AT184-1 Change 1, the line packet (T5c)', PASS),
                            (t185, 'AT185-1 Change 2, the line packet (T5c)', PASS)):
        t['orderReadings']['results'].append({'set': setname, 'result': res})
        changes.append(('6', t['id'], 'tellKeys orderReadings.results (added)', '', setname + ': ' + res))
    t184['faceLines'].append({'kind': 'label', 'text': NOTE_184})
    changes.append(('6', 'AT184-1', 'tellKeys faceLines (added, note)', '', NOTE_184))
    for t, code, words in ((t184, 'r5:AT22-5_m2', STEP_184), (t185, 'r5:AT28-3_m2', STEP_185)):
        ms = [m for m in t['moments'] if m.get('code') == code]
        assert len(ms) == 1 and 'captionExtra' not in ms[0], (t['id'], code)
        ms[0]['captionExtra'] = words
        changes.append(('6', t['id'], 'tellKeys moments %s captionExtra (added, note)' % ms[0]['k'], '', words))
    # the in-between really is next to the moment before it in the strip
    k184 = [m.get('code') for m in t184['moments']]
    k185 = [m.get('code') for m in t185['moments']]
    out6 = os.path.join(BIG, 'data6.b18.proposed.js')
    open(out6, 'w', encoding='utf-8').write(P.dump6(pre6, n6))

    # ---------- Round 5 (the same no-enemy line, attributed) ----------
    pre5, d5, raw5 = P.load(D5)
    assert P.dump5(pre5, d5) == raw5
    n5 = copy.deepcopy(d5)
    ne5 = []
    for path, t in P.r5_tiles(n5):
        if t.get('marksWho') == P.NOENEMY:
            t['marksWho'] = NOENEMY_B18
            ne5.append(t['id'])
            changes.append(('5', t['id'], 'marksWho', P.NOENEMY, NOENEMY_B18))
    out5 = os.path.join(BIG, 'data5.b18.proposed.js')
    open(out5, 'w', encoding='utf-8').write(P.dump5(pre5, n5))

    # ---------- patches against build 17 ----------
    a6 = open(os.path.join(B17, 'app.js'), encoding='utf-8').read()
    b6 = open(APP6, encoding='utf-8').read()
    i6 = open(os.path.join(B17, 'index.html'), encoding='utf-8').read()
    v_old_d, v_old_a = 'data6.js?v=b0e822c5cd', 'app.js?v=745e92cd34'
    assert i6.count(v_old_d) == 1 and i6.count(v_old_a) == 1
    j6 = i6.replace(v_old_d, 'data6.js?v=' + P.sha(out6)[:10]).replace(v_old_a, 'app.js?v=' + hashlib.sha256(b6.encode()).hexdigest()[:10])

    def patch(a, b, name, outname):
        d = difflib.unified_diff(a.splitlines(True), b.splitlines(True), 'a/' + name, 'b/' + name)
        open(os.path.join(OUT, outname), 'w').write(''.join(d))
    patch(a6, b6, 'rr6-deploy/app.js', 'b18-rr6-app.js.patch')
    patch(i6, j6, 'rr6-deploy/index.html', 'b18-rr6-index.html.patch')
    # apply the patches to fresh copies of build 17 and check the bytes
    work = os.path.join(BIG, 'apply_test')
    if os.path.exists(work):
        shutil.rmtree(work)
    os.makedirs(os.path.join(work, 'rr6-deploy'))
    for f in ('app.js', 'index.html'):
        shutil.copyfile(os.path.join(B17, f), os.path.join(work, 'rr6-deploy', f))
    for pf in ('b18-rr6-app.js.patch', 'b18-rr6-index.html.patch'):
        r = subprocess.run(['patch', '-p1', '-s', '-i', os.path.join(OUT, pf)], cwd=work, capture_output=True, text=True)
        assert r.returncode == 0, r.stderr + r.stdout
    applied_app = open(os.path.join(work, 'rr6-deploy/app.js'), encoding='utf-8').read() == b6
    applied_idx = open(os.path.join(work, 'rr6-deploy/index.html'), encoding='utf-8').read() == j6
    shutil.copyfile(out6, os.path.join(work, 'rr6-deploy/data6.js'))

    with open(os.path.join(OUT, 'PAB42b-changes.tsv'), 'w', encoding='utf-8', newline='') as fh:
        w = csv.writer(fh, delimiter='\t', lineterminator='\n')
        w.writerow(['page', 'tile', 'field', 'old_text', 'new_text'])
        for r in changes:
            w.writerow(r)

    # ---------- proofs ----------
    proof = {'changed_rows': len(changes)}
    # reverse PAB42b, compare with PAB42's output (whose own proof reverses to build 17)
    r6 = copy.deepcopy(n6)
    for n in (1, 2, 3, 4):
        t = tile(r6['tiles'], 'UI86-%d' % n)
        i = [i for i, e in enumerate(t['extra']) if e.get('code') == 'UI86-%d_plate1_t3' % n][0]
        del t['extra'][i]
        t['extra'][i]['stamp'] = 'UI86-%d plate 1, take 2, by code' % n
        for f in t['faceLines']:
            if f['text'] == UI86_NEW[n]:
                f['text'] = tile(d6['tiles'], t['id'])['faceLines'][t['faceLines'].index(f)]['text']
    for t in r6['tiles']:
        for f in t['faceLines']:
            if f['text'] == NOENEMY_B18:
                f['text'] = P.NOENEMY
    rk = r6['tellKeys']['tiles']
    for x in ('AT183-1', 'AT184-1', 'AT185-1'):
        t = tile(rk, x)
        t['orderReadings']['results'].pop()
    tile(rk, 'AT183-1')['faceLines'].pop()
    tile(rk, 'AT184-1')['faceLines'].pop()
    for x, code in (('AT184-1', 'r5:AT22-5_m2'), ('AT185-1', 'r5:AT28-3_m2')):
        for m in tile(rk, x)['moments']:
            if m.get('code') == code:
                del m['captionExtra']
    proof['r6_reverse_deep_equal_pab42'] = r6 == d6
    r5 = copy.deepcopy(n5)
    for _, t in P.r5_tiles(r5):
        if t.get('marksWho') == NOENEMY_B18:
            t['marksWho'] = P.NOENEMY
    proof['r5_reverse_deep_equal_pab42'] = r5 == d5
    # only intended tellKeys changes: compare tile by tile
    old_tk = {t['id']: json.dumps(t, sort_keys=True) for t in d6['tellKeys']['tiles']}
    new_tk = {t['id']: json.dumps(t, sort_keys=True) for t in n6['tellKeys']['tiles']}
    proof['tellKeys_tiles_changed'] = sorted(k for k in new_tk if new_tk[k] != old_tk.get(k))
    proof['tellKeys_other_keys_equal'] = {k: v for k, v in n6['tellKeys'].items() if k != 'tiles'} == {k: v for k, v in d6['tellKeys'].items() if k != 'tiles'}
    # pictures: only the four take 3 plates are new strings
    po, pn = P.pics(d6), P.pics(n6)
    proof['r6_picture_strings'] = [len(po), len(pn)]
    from collections import Counter
    proof['r6_picture_paths_added'] = sorted((Counter(x for _, x in pn) - Counter(x for _, x in po)).elements())
    proof['r6_picture_paths_removed'] = sorted((Counter(x for _, x in po) - Counter(x for _, x in pn)).elements())
    proof['r5_pictures_unchanged'] = P.pics(n5) == P.pics(d5)
    proof['in_between_order'] = {'AT184-1': k184, 'AT185-1': k185}
    proof['patches_apply_to_build17'] = {'app.js': applied_app, 'index.html': applied_idx}
    # every picture named by the new data exists in build 17 or in the staged assets
    def miss(ps):
        return sorted({x for _, x in ps if x.startswith('assets6/') and not (os.path.exists(os.path.join(B17, x.split('?')[0])) or os.path.exists(os.path.join(BIG, x.split('?')[0])))})
    proof['r6_assets6_missing'] = {'build17_data': miss(po), 'build18_data': miss(pn)}
    # top line: in node with the real groundLine, from the table in the data, and from the tsv
    rows = {r['row']: r for r in csv.DictReader(open(os.path.join(WS, 'r6/kit/out/pab42/ground_marks.tsv'), encoding='utf-8'), delimiter='\t')}
    g = n6['groundMarks']
    proof['data_counts_equal_tsv'] = (g['stills']['5'] == {'done': int(rows['round5_stills']['done']), 'left': int(rows['round5_stills']['left'])}
                                      and g['stills']['6'] == {'done': int(rows['round6_stills']['done']), 'left': int(rows['round6_stills']['left'])}
                                      and g['preview'] == {'done': int(rows['preview_rows']['done']), 'left': int(rows['preview_rows']['left'])}
                                      and n5['groundMarks']['stills'] == g['stills'] and n5['groundMarks']['preview'] == g['preview'])
    # the page, opened in the DOM stand-in (node, not a browser)
    opens = 'UI86-1,UI86-2,UI86-3,UI86-4,AT183-1,AT184-1,AT185-1,FX11-1,FX12-6'
    r = subprocess.run(['node', os.path.join(OUT, 'domstub.js'), os.path.join(work, 'rr6-deploy/index.html'), out6,
                        os.path.join(work, 'rr6-deploy/app.js'), opens], capture_output=True, text=True)
    page = json.loads(r.stdout)
    want = ("%s: %d pictures done, %d left. On this page (Round 6): %d done, %d left. Moving preview: %d of its %d rows draw no mark, %d still do."
            % (P.LEAD, g['stills']['5']['done'] + g['stills']['6']['done'], g['stills']['5']['left'] + g['stills']['6']['left'],
               g['stills']['6']['done'], g['stills']['6']['left'], g['preview']['done'], g['preview']['done'] + g['preview']['left'], g['preview']['left']))
    proof['page_errors'] = page['errors'] + ([r.stderr] if r.stderr else [])
    proof['page_top_line'] = page['groundMarks']
    proof['page_top_line_equals_tsv'] = page['groundMarks'] == want
    chk = {}
    for n in (1, 2, 3, 4):
        o = page['opened'].get('UI86-%d' % n, {})
        chk['UI86-%d' % n] = {'t3_img_in_view': (NEW_PLATE % n) in o.get('imgs', []),
                              't2_img_in_view': ('assets6/shown/UI86-%d_plate1_t2.jpg' % n) in o.get('imgs', []),
                              'label_on_card': UI86_NEW[n] in o.get('card', '')}
    o = page['opened']
    chk['AT183-1'] = {'fault_on_card': FAULT_183 in o['AT183-1']['card'], 'fault_in_order_list': o['AT183-1']['text'].count(FAULT_183)}
    chk['AT184-1'] = {'note_on_card': NOTE_184 in o['AT184-1']['card'], 'pass_in_view': PASS in o['AT184-1']['text'], 'step_in_view': STEP_184 in o['AT184-1']['text']}
    chk['AT185-1'] = {'pass_in_view': PASS in o['AT185-1']['text'], 'step_in_view': STEP_185 in o['AT185-1']['text']}
    chk['FX11-1'] = NOENEMY_B18 in o['FX11-1']['card']
    chk['FX12-6'] = NOENEMY_B18 in o['FX12-6']['card']
    proof['page_checks'] = chk
    proof['noenemy_tiles'] = {'6': ne6, '5': ne5}
    proof['assets'] = assets
    proof['outputs'] = {p: {'sha256': P.sha(p), 'bytes': os.path.getsize(p)} for p in (out6, out5)}
    proof['patched'] = {'app.js': hashlib.sha256(b6.encode()).hexdigest(), 'index.html': hashlib.sha256(j6.encode()).hexdigest()}
    json.dump(proof, open(os.path.join(OUT, 'PAB42b-proof.json'), 'w'), indent=1, ensure_ascii=False)
    print(json.dumps(proof, indent=1, ensure_ascii=False))


if __name__ == '__main__':
    main()
