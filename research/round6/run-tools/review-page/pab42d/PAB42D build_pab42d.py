#!/usr/bin/env python3
"""PAB42d: one sentence on PAB42c (root's pick 122, after painter_cd's PCD22c).

The top line's last sentence changes, in app.js groundLine only (Round 6 app; the Round 5 app, optional, the same):
  old: Marks that stay under the ruling (elites, bosses, lords, Shatter Shards) are still drawn.
  new: Marks that stay under Project Planner's ruling (RULING-MARKS-WHO) are still drawn.
data6 is not touched (the sentence is not in it): /dev/shm/pab42c/data6.b18c.proposed.js (bb162691) stands.
index.html: only the app.js cache key changes from PAB42c.

Inputs: /dev/shm/pab42c/app6.b18c.js (18b4e5da), app5.b18c.js (6a08e35b), data6.b18c.proposed.js (bb162691),
rr6-deploy/ (build 17), rr5-deploy/app.js. Big files to /dev/shm/pab42d/, patches and proof to r6/kit/out/pab42d/.
"""
import difflib, hashlib, json, os, shutil, subprocess

WS = '/home/user/workspace'
C = '/dev/shm/pab42c'
BIG = '/dev/shm/pab42d'
OUT = os.path.join(WS, 'r6/kit/out/pab42d')
OUTC = os.path.join(WS, 'r6/kit/out/pab42c')
B17 = os.path.join(WS, 'rr6-deploy')
D6 = os.path.join(C, 'data6.b18c.proposed.js')

OLD = "Marks that stay under the ruling (elites, bosses, lords, Shatter Shards) are still drawn."
NEW = "Marks that stay under Project Planner's ruling (RULING-MARKS-WHO) are still drawn."
OLD_JS = "' " + OLD + "'"
NEW_JS = '" ' + NEW + '"'   # double quotes in JS: the sentence carries an apostrophe


def sha_b(b):
    return hashlib.sha256(b).hexdigest()


def sha(p):
    return sha_b(open(p, 'rb').read())


def rd(p):
    return open(p, encoding='utf-8').read()


def main():
    assert sha(D6).startswith('bb162691')
    assert sha(os.path.join(C, 'app6.b18c.js')).startswith('18b4e5da')
    assert sha(os.path.join(C, 'app5.b18c.js')).startswith('6a08e35b')
    os.makedirs(BIG, exist_ok=True)
    proof = {}
    d6 = rd(D6)
    proof['old_sentence_in_data6'] = d6.count(OLD)
    proof['old_sentence_in_style_css'] = rd(os.path.join(B17, 'style.css')).count(OLD)
    outs = {}
    for name in ('app6', 'app5'):
        c = rd(os.path.join(C, name + '.b18c.js'))
        assert c.count(OLD_JS) == 1, name
        d = c.replace(OLD_JS, NEW_JS)
        p = os.path.join(BIG, name + '.b18d.js')
        open(p, 'w', encoding='utf-8').write(d)
        outs[name] = d
        cl, dl = c.splitlines(), d.splitlines()
        diff = [(i, a, b) for i, (a, b) in enumerate(zip(cl, dl)) if a != b]
        proof[name + '_vs_b18c'] = {'same_line_count': len(cl) == len(dl), 'lines_changed': len(diff),
                                    'line_no': [i + 1 for i, _, _ in diff],
                                    'only_the_sentence': all(a.replace(OLD_JS, NEW_JS) == b for _, a, b in diff),
                                    'reverses_exactly': d.replace(NEW_JS, OLD_JS) == c}
        r = subprocess.run(['node', '--check', p], capture_output=True, text=True)
        proof[name + '_node_check'] = r.returncode == 0
    b6, b5 = outs['app6'], outs['app5']

    a17 = rd(os.path.join(B17, 'app.js'))
    i17 = rd(os.path.join(B17, 'index.html'))
    k_d6 = sha(D6)[:10]
    k_c = sha(os.path.join(C, 'app6.b18c.js'))[:10]
    k_d = sha_b(b6.encode())[:10]
    j6 = i17.replace('data6.js?v=b0e822c5cd', 'data6.js?v=' + k_d6).replace('app.js?v=745e92cd34', 'app.js?v=' + k_d)
    jc = i17.replace('data6.js?v=b0e822c5cd', 'data6.js?v=' + k_d6).replace('app.js?v=745e92cd34', 'app.js?v=' + k_c)
    proof['index_b18c_rebuilt_sha256'] = sha_b(jc.encode())
    proof['index_b18c_rebuilt_matches_PAB42c'] = sha_b(jc.encode()).startswith('63e4627b')
    proof['index_vs_b18c'] = {'only_app_cache_key': jc.replace('app.js?v=' + k_c, 'app.js?v=' + k_d) == j6 and jc != j6,
                              'app_key_old': k_c, 'app_key_new': k_d, 'data6_key': k_d6}
    a5_17 = rd(os.path.join(WS, 'rr5-deploy/app.js'))

    def patch(a, b, name, outname):
        d = difflib.unified_diff(a.splitlines(True), b.splitlines(True), 'a/' + name, 'b/' + name)
        open(os.path.join(OUT, outname), 'w').write(''.join(d))
    patch(a17, b6, 'rr6-deploy/app.js', 'b18d-rr6-app.js.patch')
    patch(i17, j6, 'rr6-deploy/index.html', 'b18d-rr6-index.html.patch')
    patch(a5_17, b5, 'rr5-deploy/app.js', 'b18d-rr5-app.js.patch')

    # patch-set difference from b18c: only the sentence line and the cache key line
    pd = {}
    for s in ('rr6-app.js', 'rr6-index.html', 'rr5-app.js'):
        pc = rd(os.path.join(OUTC, 'b18c-%s.patch' % s)).splitlines()
        pn = rd(os.path.join(OUT, 'b18d-%s.patch' % s)).splitlines()
        ch = [l for l in difflib.unified_diff(pc, pn, lineterm='', n=0) if l[:1] in '+-' and l[:3] not in ('+++', '---')]
        pd[s] = ch
    proof['patch_set_vs_b18c'] = pd

    work = os.path.join(BIG, 'apply_test')
    if os.path.exists(work):
        shutil.rmtree(work)
    os.makedirs(os.path.join(work, 'rr6-deploy')); os.makedirs(os.path.join(work, 'rr5-deploy'))
    for f in ('app.js', 'index.html'):
        shutil.copyfile(os.path.join(B17, f), os.path.join(work, 'rr6-deploy', f))
    shutil.copyfile(os.path.join(WS, 'rr5-deploy/app.js'), os.path.join(work, 'rr5-deploy/app.js'))
    for pf in ('b18d-rr6-app.js.patch', 'b18d-rr6-index.html.patch', 'b18d-rr5-app.js.patch'):
        r = subprocess.run(['patch', '-p1', '-s', '-i', os.path.join(OUT, pf)], cwd=work, capture_output=True, text=True)
        assert r.returncode == 0, r.stderr + r.stdout
    proof['patches_apply_to_build17'] = {'rr6 app.js': rd(os.path.join(work, 'rr6-deploy/app.js')) == b6,
                                         'rr6 index.html': rd(os.path.join(work, 'rr6-deploy/index.html')) == j6,
                                         'rr5 app.js': rd(os.path.join(work, 'rr5-deploy/app.js')) == b5}
    shutil.copyfile(D6, os.path.join(work, 'rr6-deploy/data6.js'))
    r = subprocess.run(['node', os.path.join(WS, 'r6/kit/out/pab42b/domstub.js'), os.path.join(work, 'rr6-deploy/index.html'),
                        os.path.join(work, 'rr6-deploy/data6.js'), os.path.join(work, 'rr6-deploy/app.js'), 'UI86-1,AT184-1'],
                       capture_output=True, text=True)
    page = json.loads(r.stdout)
    proof['page_errors'] = page['errors'] + ([r.stderr] if r.stderr else [])
    proof['page_top_line'] = page['groundMarks']
    pc = json.load(open(os.path.join(OUTC, 'PAB42c-proof.json')))
    proof['page_top_line_equals_PAB42c_with_new_sentence'] = page['groundMarks'] == pc['page_top_line'].replace(OLD, NEW)
    proof['page_top_line_ends_with_new_sentence'] = page['groundMarks'].endswith(NEW)
    proof['outputs'] = {p: {'sha256': sha(p), 'bytes': os.path.getsize(p)} for p in
                        (D6, os.path.join(BIG, 'app6.b18d.js'), os.path.join(BIG, 'app5.b18d.js'))}
    proof['index_html_sha256'] = sha_b(j6.encode())
    json.dump(proof, open(os.path.join(OUT, 'PAB42d-proof.json'), 'w'), indent=1, ensure_ascii=False)
    print(json.dumps(proof, indent=1, ensure_ascii=False))


if __name__ == '__main__':
    main()
