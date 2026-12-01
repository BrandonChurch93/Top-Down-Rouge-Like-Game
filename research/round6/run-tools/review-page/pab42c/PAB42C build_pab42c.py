#!/usr/bin/env python3
"""PAB42c: four deltas on PAB42b (root's pick 120, after painter_cd's PCD22b).

1. Top line, preview clause reworded (app.js groundLine; Round 5 app gets the same function, optional).
2. UI86-1..4 plate 1 take 2 kept entries: evidenceOnly true (under "Earlier takes, unscored evidence").
3. The three T5c order results carry their own source (entry.source); app.js shows it on the row, and the
   old footer says it is for the rows without their own source.
4. AT184-1 colour note: m2 worded by the count (r6/kit/out/pab42c/PAB42c-tip-m2.json).

Inputs: /dev/shm/pab42b/data6.b18.proposed.js (d9b371b4), /dev/shm/pab42/app6.patched.js (3afc3660),
/dev/shm/pab42/app5.patched.js (6e604a29), rr6-deploy/ (build 17), rr5-deploy/app.js.
Writes big files to /dev/shm/pab42c/, patches, TSV and proof to r6/kit/out/pab42c/.
"""
import copy, csv, difflib, hashlib, json, os, shutil, subprocess, sys

WS = '/home/user/workspace'
sys.path.insert(0, os.path.join(WS, 'r6/kit/out/pab42'))
sys.path.insert(0, os.path.join(WS, 'r6/kit/out/pab42b'))
import build_pab42 as P   # noqa: E402
import build_pab42b as B  # noqa: E402

BIG = '/dev/shm/pab42c'
OUT = os.path.join(WS, 'r6/kit/out/pab42c')
D6 = '/dev/shm/pab42b/data6.b18.proposed.js'
APP6 = '/dev/shm/pab42/app6.patched.js'
APP5 = '/dev/shm/pab42/app5.patched.js'
B17 = os.path.join(WS, 'rr6-deploy')

SOURCE = ("T5c forms and scores: r6/packets/t5c/ (scored by root, and again by painter_ab in "
          "r6/kit/out/pab43/PAB43-T5c-SCORE.md)")
NOTE_OLD = B.NOTE_184
NOTE_NEW = ("T5c: three blind readers saw the javelin head red on W1 and W2 and blue on AT22-5 m1. By count the head is "
            "crimson on W1 and W2; ice-blue on the kept m1; on the kept m2 too few blue pixels to say (4 px). "
            "The card (TK12) asks for the crimson head of EN18-4 and for the kept m1 and m2 to be recoloured by code; "
            "that recolour is not on the page yet.")

OLD_PREVIEW_JS = ("' left. Moving preview: ' + v.done + ' of its ' + (v.done + v.left) + ' rows draw no mark, ' + v.left + ' still do.';")
NEW_PREVIEW_JS = ("' left. Moving preview: ' + (v.left === 0 ? 'the mark being removed is no longer drawn on any of its ' + (v.done + v.left) +\n"
                  "      ' listed clip rows; 0 left.' : 'the mark being removed is no longer drawn on ' + v.done + ' of its ' + (v.done + v.left) +\n"
                  "      ' listed clip rows; ' + v.left + ' left.') + ' Marks that stay under the ruling (elites, bosses, lords, Shatter Shards) are still drawn.';")
OLD_ORDER_JS = ("        item.append(make('strong', 'order-set', entry.set), ': ', make('span', 'order-result', entry.result));\n")
NEW_ORDER_JS = OLD_ORDER_JS + ("        if (entry.source) item.append(make('span', 'order-source', ' Source: ' + entry.source));\n")
OLD_FOOT_JS = "      body.append(orders, make('p', 'order-file', t.orderReadings.file));\n"
NEW_FOOT_JS = ("      const ownSource = t.orderReadings.results.some(e => e.source);\n"
               "      body.append(orders, make('p', 'order-file', (ownSource ? 'Source of the rows without their own: ' : '') + t.orderReadings.file));\n")


def sha(p):
    return P.sha(p)


def main():
    assert sha(D6).startswith('d9b371b4') and sha(APP6).startswith('3afc3660') and sha(APP5).startswith('6e604a29')
    os.makedirs(BIG, exist_ok=True)
    changes = []
    pre6, d6, raw6 = P.load(D6)
    assert P.dump6(pre6, d6) == raw6
    n6 = copy.deepcopy(d6)
    # 2. kept take 2 plates -> evidenceOnly
    for n in (1, 2, 3, 4):
        t = B.tile(n6['tiles'], 'UI86-%d' % n)
        ks = [e for e in t['extra'] if e.get('code') == 'UI86-%d_plate1' % n]
        assert len(ks) == 1 and 'evidenceOnly' not in ks[0]
        i = t['extra'].index(ks[0])
        assert t['extra'][i - 1]['code'] == 'UI86-%d_plate1_t3' % n
        ks[0]['evidenceOnly'] = True
        changes.append(('6', t['id'], 'extra[%d].evidenceOnly (added)' % i, '', 'true'))
    # 3. own source on the three T5c rows
    for x in ('AT183-1', 'AT184-1', 'AT185-1'):
        t = B.tile(n6['tellKeys']['tiles'], x)
        e = t['orderReadings']['results'][-1]
        assert '(T5c)' in e['set'] and 'source' not in e
        e['source'] = SOURCE
        changes.append(('6', x, 'tellKeys orderReadings.results[-1].source (added)', '', SOURCE))
    # 4. AT184-1 note
    t = B.tile(n6['tellKeys']['tiles'], 'AT184-1')
    hit = [f for f in t['faceLines'] if f['text'] == NOTE_OLD]
    assert len(hit) == 1
    hit[0]['text'] = NOTE_NEW
    changes.append(('6', 'AT184-1', 'tellKeys faceLines note (reworded)', NOTE_OLD, NOTE_NEW))
    out6 = os.path.join(BIG, 'data6.b18c.proposed.js')
    open(out6, 'w', encoding='utf-8').write(P.dump6(pre6, n6))

    # 1 and 3: app.js
    a6 = open(APP6, encoding='utf-8').read()
    for o in (OLD_PREVIEW_JS, OLD_ORDER_JS, OLD_FOOT_JS):
        assert a6.count(o) == 1, o
    b6 = a6.replace(OLD_PREVIEW_JS, NEW_PREVIEW_JS).replace(OLD_ORDER_JS, NEW_ORDER_JS).replace(OLD_FOOT_JS, NEW_FOOT_JS)
    open(os.path.join(BIG, 'app6.b18c.js'), 'w').write(b6)
    a5 = open(APP5, encoding='utf-8').read()
    assert a5.count(OLD_PREVIEW_JS) == 1
    b5 = a5.replace(OLD_PREVIEW_JS, NEW_PREVIEW_JS)
    open(os.path.join(BIG, 'app5.b18c.js'), 'w').write(b5)
    for p in (os.path.join(BIG, 'app6.b18c.js'), os.path.join(BIG, 'app5.b18c.js')):
        r = subprocess.run(['node', '--check', p], capture_output=True, text=True)
        assert r.returncode == 0, r.stderr
    changes.append(('6', '(app.js)', 'groundLine preview clause', OLD_PREVIEW_JS, NEW_PREVIEW_JS))
    changes.append(('6', '(app.js)', 'order row source', OLD_ORDER_JS, NEW_ORDER_JS))
    changes.append(('6', '(app.js)', 'order footer', OLD_FOOT_JS, NEW_FOOT_JS))

    # patches against build 17
    a17 = open(os.path.join(B17, 'app.js'), encoding='utf-8').read()
    i17 = open(os.path.join(B17, 'index.html'), encoding='utf-8').read()
    j6 = i17.replace('data6.js?v=b0e822c5cd', 'data6.js?v=' + sha(out6)[:10]).replace(
        'app.js?v=745e92cd34', 'app.js?v=' + hashlib.sha256(b6.encode()).hexdigest()[:10])
    assert j6 != i17
    a5_17 = open(os.path.join(WS, 'rr5-deploy/app.js'), encoding='utf-8').read()

    def patch(a, b, name, outname):
        d = difflib.unified_diff(a.splitlines(True), b.splitlines(True), 'a/' + name, 'b/' + name)
        open(os.path.join(OUT, outname), 'w').write(''.join(d))
    patch(a17, b6, 'rr6-deploy/app.js', 'b18c-rr6-app.js.patch')
    patch(i17, j6, 'rr6-deploy/index.html', 'b18c-rr6-index.html.patch')
    patch(a5_17, b5, 'rr5-deploy/app.js', 'b18c-rr5-app.js.patch')
    work = os.path.join(BIG, 'apply_test')
    if os.path.exists(work):
        shutil.rmtree(work)
    os.makedirs(os.path.join(work, 'rr6-deploy')); os.makedirs(os.path.join(work, 'rr5-deploy'))
    for f in ('app.js', 'index.html'):
        shutil.copyfile(os.path.join(B17, f), os.path.join(work, 'rr6-deploy', f))
    shutil.copyfile(os.path.join(WS, 'rr5-deploy/app.js'), os.path.join(work, 'rr5-deploy/app.js'))
    for pf in ('b18c-rr6-app.js.patch', 'b18c-rr6-index.html.patch', 'b18c-rr5-app.js.patch'):
        r = subprocess.run(['patch', '-p1', '-s', '-i', os.path.join(OUT, pf)], cwd=work, capture_output=True, text=True)
        assert r.returncode == 0, r.stderr + r.stdout
    applied = {'rr6 app.js': open(os.path.join(work, 'rr6-deploy/app.js')).read() == b6,
               'rr6 index.html': open(os.path.join(work, 'rr6-deploy/index.html')).read() == j6,
               'rr5 app.js': open(os.path.join(work, 'rr5-deploy/app.js')).read() == b5}

    with open(os.path.join(OUT, 'PAB42c-changes.tsv'), 'w', encoding='utf-8', newline='') as fh:
        w = csv.writer(fh, delimiter='\t', lineterminator='\n')
        w.writerow(['page', 'tile', 'field', 'old_text', 'new_text'])
        for r in changes:
            w.writerow(r)

    proof = {'changed_rows': len(changes), 'patches_apply_to_build17': applied}
    r6 = copy.deepcopy(n6)
    for n in (1, 2, 3, 4):
        for e in B.tile(r6['tiles'], 'UI86-%d' % n)['extra']:
            if e.get('code') == 'UI86-%d_plate1' % n:
                del e['evidenceOnly']
    for x in ('AT183-1', 'AT184-1', 'AT185-1'):
        del B.tile(r6['tellKeys']['tiles'], x)['orderReadings']['results'][-1]['source']
    for f in B.tile(r6['tellKeys']['tiles'], 'AT184-1')['faceLines']:
        if f['text'] == NOTE_NEW:
            f['text'] = NOTE_OLD
    proof['reverse_deep_equal_pab42b'] = r6 == d6
    proof['app_reverse_equal_pab42b'] = (b6.replace(NEW_FOOT_JS, OLD_FOOT_JS).replace(NEW_ORDER_JS, OLD_ORDER_JS)
                                         .replace(NEW_PREVIEW_JS, OLD_PREVIEW_JS) == a6)
    proof['pictures_unchanged_vs_pab42b'] = P.pics(n6) == P.pics(d6)
    old_tk = {t['id']: json.dumps(t, sort_keys=True) for t in d6['tellKeys']['tiles']}
    proof['tellKeys_tiles_changed'] = sorted(t['id'] for t in n6['tellKeys']['tiles'] if json.dumps(t, sort_keys=True) != old_tk[t['id']])
    old_t = {t['id']: json.dumps(t, sort_keys=True) for t in d6['tiles']}
    proof['tiles_changed'] = sorted(t['id'] for t in n6['tiles'] if json.dumps(t, sort_keys=True) != old_t[t['id']])

    rows = {r['row']: r for r in csv.DictReader(open(os.path.join(WS, 'r6/kit/out/pab42/ground_marks.tsv'), encoding='utf-8'), delimiter='\t')}
    S5 = (int(rows['round5_stills']['done']), int(rows['round5_stills']['left']))
    S6 = (int(rows['round6_stills']['done']), int(rows['round6_stills']['left']))
    PV = (int(rows['preview_rows']['done']), int(rows['preview_rows']['left']))
    g = n6['groundMarks']
    proof['data_counts_equal_tsv'] = (g['stills']['5'] == dict(done=S5[0], left=S5[1]) and g['stills']['6'] == dict(done=S6[0], left=S6[1])
                                      and g['preview'] == dict(done=PV[0], left=PV[1]))
    want = ("%s: %d pictures done, %d left. On this page (Round 6): %d done, %d left. Moving preview: the mark being removed is no longer "
            "drawn on any of its %d listed clip rows; 0 left. Marks that stay under the ruling (elites, bosses, lords, Shatter Shards) are still drawn."
            % (P.LEAD, S5[0] + S6[0], S5[1] + S6[1], S6[0], S6[1], PV[0] + PV[1]))
    assert PV[1] == 0
    shutil.copyfile(out6, os.path.join(work, 'rr6-deploy/data6.js'))
    opens = 'UI86-1,UI86-2,UI86-3,UI86-4,AT183-1,AT184-1,AT185-1'
    r = subprocess.run(['node', os.path.join(WS, 'r6/kit/out/pab42b/domstub.js'), os.path.join(work, 'rr6-deploy/index.html'),
                        os.path.join(work, 'rr6-deploy/data6.js'), os.path.join(work, 'rr6-deploy/app.js'), opens], capture_output=True, text=True)
    page = json.loads(r.stdout)
    proof['page_errors'] = page['errors'] + ([r.stderr] if r.stderr else [])
    proof['page_top_line'] = page['groundMarks']
    proof['page_top_line_equals_tsv'] = page['groundMarks'] == want
    o = page['opened']; chk = {}
    for n in (1, 2, 3, 4):
        v = o['UI86-%d' % n]['text']
        h_plates, h_ev = v.find('Plates and checks'), v.find('Earlier takes, unscored evidence')
        s3 = v.find('UI86-%d plate 1, take 3, by code' % n); s2 = v.find('UI86-%d plate 1, take 2, by code (kept take' % n)
        chk['UI86-%d' % n] = {'take3_under_plates': h_plates < s3 < (h_ev if h_ev > s3 else 10 ** 9),
                              'take2_under_evidence': h_ev >= 0 and s2 > h_ev}
    for x in ('AT183-1', 'AT184-1', 'AT185-1'):
        v = o[x]['text']
        chk[x] = {'row_source_shown': ('Source: ' + SOURCE) in v,
                  'footer_marked': 'Source of the rows without their own: r6/tk/t5/T5_results.json' in v}
    chk['AT184-1']['new_note_on_card'] = NOTE_NEW in o['AT184-1']['card']
    chk['AT184-1']['old_note_gone'] = NOTE_OLD not in o['AT184-1']['text']
    chk['tiles_with_orderReadings'] = sorted(t['id'] for t in n6['tiles'] + n6['tellKeys']['tiles'] if t.get('orderReadings'))
    proof['page_checks'] = chk
    proof['outputs'] = {p: {'sha256': sha(p), 'bytes': os.path.getsize(p)} for p in
                        (out6, os.path.join(BIG, 'app6.b18c.js'), os.path.join(BIG, 'app5.b18c.js'))}
    proof['index_html_sha256'] = hashlib.sha256(j6.encode()).hexdigest()
    json.dump(proof, open(os.path.join(OUT, 'PAB42c-proof.json'), 'w'), indent=1, ensure_ascii=False)
    print(json.dumps(proof, indent=1, ensure_ascii=False))


if __name__ == '__main__':
    main()
