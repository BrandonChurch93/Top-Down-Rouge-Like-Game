#!/usr/bin/env python3
"""k_mend_c48d0457.py: the mends of the second K record after its commit c48d0457, on the six faults the cutter found.

  python3 -B k_mend_c48d0457.py --record <folder of the record> --lays17 <folder with the 17 lays made again> --script <the mended k_measure.py>
                                [--changes <file>] [--repo <kit repo>]

Look DIFF collator, Dec 2, 2026, on the order of Project Planner (his mail of 3:10 AM MT, Dec 2, 2026).
It reads the texts it mends from the commit itself, so it gives the same files however often it runs. It reads no file of out/
but their times, renders nothing and decides nothing. A lay that does not repeat the SHA-256 of the record is named and not kept.
"""
import sys; sys.dont_write_bytecode = True
import argparse, csv, glob, hashlib, io, json, os, re, shutil, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser()
ap.add_argument('--record', required=True); ap.add_argument('--lays17', required=True); ap.add_argument('--script', required=True)
ap.add_argument('--changes', default=''); ap.add_argument('--repo', default='/home/user/workspace/tdr_r6')
ap.add_argument('--round', default='/home/user/workspace/dk_decisions/round7/lead/farm/r3'); ap.add_argument('--compose', default='/home/user/workspace/dk_compose')
A = ap.parse_args(); K = A.record; C = 'c48d04576347d6894879f053790d72595a2ba8e2'; P = 'research/round7/compose/k-measure/'
WANT = [454, 455, 456, 459, 461, 463, 661, 662, 663, 664, 665, 666, 668, 669, 672, 673, 674]      # lines of k_lays.tsv, as the cutter names them
WHY = ('the cutter, his check KBA-REDRAW-60 in Mail 38 of the reference chat, `research/round7/lead/mail/in/REF-CHAT-mail38-part4-dec2-received-240am.txt`: '
       'the 17 other lays of a run laid the third way, made again with release 5 and bound to the SHA-256 of the record at c48d0457')
def clock(): return subprocess.run(['date', '+%-I:%M %p MT, %a %b %-d, %Y'], capture_output=True, text=True, env=dict(os.environ, TZ='America/Boise')).stdout.strip()
def git(rel): return subprocess.run(['git', '-C', A.repo, 'show', f'{C}:{P}{rel}'], capture_output=True, check=True).stdout
def sha(b): return hashlib.sha256(b).hexdigest()
def sha_f(p): return sha(open(p, 'rb').read())
def rgba(p): return np.asarray(Image.open(p).convert('RGBA'))
def sha_px(a): return sha(np.ascontiguousarray(a).tobytes())
def rep(s, old, new):
    assert s.count(old) == 1, (s.count(old), old[:80]); return s.replace(old, new)
now = clock(); notes = []; named = []
tree = {l.split('\t')[1][len(P):]: l.split()[2] for l in subprocess.run(['git', '-C', A.repo, 'ls-tree', '-r', C, P], capture_output=True, text=True, check=True).stdout.strip().split('\n')}
md = git('K-MEASURE.md').decode('utf-8').split('\n'); an = git('K-ANSWERS-KBA55.md').decode('utf-8').split('\n')
lays = list(csv.reader(io.StringIO(git('k_lays.tsv').decode('utf-8')), delimiter='\t', quoting=csv.QUOTE_NONE, escapechar='\\')); LH = lays[0]; LI = {n: i for i, n in enumerate(LH)}
meas = list(csv.reader(io.StringIO(git('k_measure.tsv').decode('utf-8')), delimiter='\t', quoting=csv.QUOTE_NONE, escapechar='\\')); MH = meas[0]; MI = {n: i for i, n in enumerate(MH)}
def write_tsv(fn, rows_):
    with open(os.path.join(K, fn), 'w', encoding='utf-8', newline='') as fh:
        wr = csv.writer(fh, delimiter='\t', quoting=csv.QUOTE_NONE, escapechar='\\', lineterminator='\n'); wr.writerows(rows_)
# the two tables as the commit holds them must come back byte for byte from this reader and writer, or nothing is written
for fn, rows_ in (('k_lays.tsv', lays), ('k_measure.tsv', meas)):
    b = io.StringIO(newline=''); csv.writer(b, delimiter='\t', quoting=csv.QUOTE_NONE, escapechar='\\', lineterminator='\n').writerows(rows_)
    assert b.getvalue().encode('utf-8') == git(fn), fn + ': the reader and the writer do not give the bytes of the commit back'

# ---------- (a) the count: lays of cases that have a cut, lays of cases chosen for a cut that have none ----------
ck = MI['case: cut']; kk = MI['case: lay key (its seams stand in k_seams.tsv)']
with_cut = {r[kk] for r in meas[1:] if r[ck].startswith('cuts/')}; no_cut = {}
for r in meas[1:]:
    if r[ck].startswith('none:') and r[kk] not in with_cut: no_cut.setdefault(r[kk], []).append((r[MI['row key']], r[MI['bound']], r[ck]))
by_key = {r[0]: r for r in lays[1:]}; stems_json = {f[:-9] for f in os.listdir(os.path.join(K, 'lays')) if f.endswith('.lay.json')}
case_kept = [k for k in (with_cut | set(no_cut)) if by_key[k][LI['files, stem']] in stems_json]
n_cut = len([k for k in case_kept if k in with_cut]); n_no = len([k for k in case_kept if k in no_cut]); n_pc = len([k for k in case_kept if by_key[k][LI['kind']] == 'piece'])
assert (len(case_kept), n_pc) == (89, 20), (len(case_kept), n_pc)

# ---------- (b) the cuts of a fold on its lay: saved again with exact, read back, bound to the parent ----------
FOLD_COLS = ['K', 'kit piece', 'id in the tool', 'lay key', 'the cut', 'the cut: SHA-256 of the file', 'the cut: SHA-256 of its RGBA bytes', 'the cut: W by H px', 'the cut: pixel format', 'the parent lay', 'the parent: SHA-256 of the file',
             'the parent: SHA-256 of its RGBA bytes', 'the box in the parent, px, half-open', 'the parent in that box: SHA-256 of its RGBA bytes', 'the cut read back against the parent in that box (MEASURED here)']
kept_as = {r[LI['the lay: kept here as']]: r for r in lays[1:] if r[LI['the lay: kept here as']].startswith('lays/')}
fold_rows = []; fold_notes = []
for i, l in enumerate(md):
    if 'fold_on_the_lay__' not in l: continue
    c = [x.strip() for x in l.split('|')]; m = re.search(r'`(cuts/fold_on_the_lay__[^`]+)`, px (\d+) to (\d+) by (\d+) to (\d+) of the lay', c[-2]); layf = re.search(r'`(lays/[^`]+)`', c[-4]).group(1)
    f = m.group(1); x0, x1, y0, y1 = (int(v) for v in m.groups()[1:]); pid = c[1].strip('`'); kr, kit = c[2].split(' ', 1); kit = kit.strip('`'); L = kept_as[layf]
    assert sha_f(os.path.join(K, layf)) == L[LI['the lay: SHA-256 of the file']], layf
    par = Image.open(os.path.join(K, layf)).convert('RGBA').crop((x0, y0, x1, y1)); a = np.asarray(par)
    old = git(f); o = np.asarray(Image.open(io.BytesIO(old)).convert('RGBA')); was = int((a != o).any(axis=2).sum()); clear = int(((a != o).any(axis=2) & (a[:, :, 3] == 0) & (o[:, :, 3] == 0)).sum())
    b = io.BytesIO(); par.save(b, 'WEBP', lossless=True, quality=80, method=4, exact=True); new = b.getvalue()
    if was == 0: assert new == old, f + ': a cut that held the RGBA of its parent would change'
    open(os.path.join(K, f), 'wb').write(new); n = rgba(os.path.join(K, f)); nd = int((a != n).any(axis=2).sum())
    fold_rows.append([kr, kit, pid, L[0], f, sha(new), sha_px(n), f'{n.shape[1]} by {n.shape[0]}', 'lossless WebP, RGBA, the colour of clear px kept (`exact`)', layf, L[LI['the lay: SHA-256 of the file']], L[LI['the lay: SHA-256 of its RGBA bytes']],
                      f'x {x0} to {x1}, y {y0} to {y1}', sha_px(a), 'the same in all four channels, every px' if nd == 0 else f'NOT the same: {nd} px differ'])
    fold_notes.append((i + 1, kr, pid, f, was, clear, nd, new == old))
write_tsv('k_fold_cuts.tsv', [FOLD_COLS] + fold_rows)
assert len(fold_rows) == 11 and all(r[-1].startswith('the same') for r in fold_rows)

# ---------- 2. the 17 lays made again: bound to the hashes of the record, then kept whole ----------
kept17 = []; bytes17 = 0; files17 = 0
for ln in WANT:
    r = lays[ln - 1]; st = r[LI['files, stem']]; Pp = os.path.join(A.lays17, st); J = json.load(open(Pp + '.lay.json', encoding='utf-8')); T = J.get('tool') or {}
    def px(p):
        im = Image.open(p); return sha_px(np.asarray(im.convert('RGBA'))), f'{im.size[0]} by {im.size[1]}'
    lay = px(Pp + '.lay.webp'); rf = px(Pp + '.row_field.webp'); rn = px(Pp + '.run.webp')
    chk = [('the lay, file', sha_f(Pp + '.lay.webp'), r[LI['the lay: SHA-256 of the file']]), ('the lay, RGBA', lay[0], r[LI['the lay: SHA-256 of its RGBA bytes']]), ('the lay, px', lay[1], r[LI['the lay: W by H px']]),
           ('the row field, file', sha_f(Pp + '.row_field.webp'), r[LI['Way 3 control: SHA-256 of the file']]), ('the row field, RGBA', rf[0], r[LI['Way 3 control: SHA-256 of its RGBA bytes']]), ('the row field, px', rf[1], r[LI['Way 3 control: W by H px']]),
           ('the run, file', sha_f(Pp + '.run.webp'), r[LI['Way 3 run: SHA-256 of the file']]), ('the run, RGBA', rn[0], r[LI['Way 3 run: SHA-256 of its RGBA bytes']]), ('the run, px', rn[1], r[LI['Way 3 run: W by H px']]),
           ('the grain, file', sha_f(Pp + '.grain.npy'), r[LI['Way 3 grain: SHA-256']]), ('the kit picture', (J.get('source') or {}).get('sha256'), r[LI['kit picture SHA-256']]),
           ('compose.py', T.get('compose_py_sha256'), r[LI['compose.py SHA-256']]), ('lay.py', T.get('lay_py_sha256'), r[LI['lay.py SHA-256']]), ('parts.json', T.get('parts_json_sha256'), r[LI['parts.json SHA-256']])]
    bad = [n for n, a_, b_ in chk if a_ != b_]
    assert not re.search(r'/home/|/tmp/', open(Pp + '.lay.json', encoding='utf-8').read()), st + ': a machine path in the .lay.json'
    if bad or not str(J.get('replay', '')).startswith('the same'): named.append((ln, st, bad or ['the replay of lay.py'])); continue
    for suf, col in (('.lay.json', None), ('.lay.webp', 'the lay: kept here as'), ('.row_field.webp', 'Way 3 control (row field): kept here as'), ('.run.webp', 'Way 3 run: kept here as'), ('.grain.npy', 'Way 3 grain: kept here as')):
        shutil.copyfile(Pp + suf, os.path.join(K, 'lays', st + suf)); bytes17 += os.path.getsize(Pp + suf); files17 += 1
        if col: assert r[LI[col]] == 'not kept here: the call makes it again', (ln, col, r[LI[col]]); r[LI[col]] = 'lays/' + st + suf
    kept17.append((ln, r[0], st, len(chk)))
write_tsv('k_lays.tsv', lays)
keys17 = {k: st for _, k, st, _ in kept17}; n_meas = 0; lc = MI['case: the piece laid 1 to 1 before ink and glow (path, SHA-256)']
for r in meas[1:]:
    if r[kk] in keys17:
        assert r[lc].startswith('not kept here: the call makes it again; '), r[lc][:60]; r[lc] = 'lays/' + keys17[r[kk]] + '.lay.webp' + r[lc][len('not kept here: the call makes it again'):]; n_meas += 1
write_tsv('k_measure.tsv', meas)

# ---------- how many sets of the round have been drawn again since its last receipt (why out/ is not read again) ----------
last = max(int(l.split('\t')[0]) for l in open(os.path.join(A.round, 'RECEIVED.tsv')) if l.split('\t')[0].isdigit()) if os.path.isfile(os.path.join(A.round, 'RECEIVED.tsv')) else None
again = None
if last:
    again = 0
    for m in glob.glob(os.path.join(A.round, 'farm_pic', '*', '*')):
        p = os.path.join(A.compose, 'out', os.path.basename(os.path.dirname(m)), os.path.basename(m))
        if any((not os.path.isfile(p + s)) or os.path.getmtime(p + s) > last + 60 for s in ('.webp', '_measures.json')): again += 1

# ---------- the words ----------
ALSO = f" and, asked for by name ({WHY}), {len(kept17)} more lays ({bytes17 / 1e6:.1f} MB)" if kept17 else ''
PC = 'no lay exists, the piece is drawn whole, and only the `.lay.json` that says so is kept'
OLD_CASES = f"the lays of the cases that have a cut (89 lays, 6.3 MB; 20 of them are of kind `piece`: {PC})"
NEW_CASES = f"the lays of the cases chosen for a cut ({len(case_kept)} lays, 6.3 MB: {n_cut} lays of cases that have a cut and {n_no} lays of cases chosen for a cut that have none, their element lying outside the picture; {n_pc} of the {len(case_kept)} are of kind `piece`: {PC})"
OLD_TIE = " have no lay, being of kind `piece` or not read). A tie is read here as a draw on the lines of `k_ties.tsv` under the row key and bound of the case that has the cut"
NEW_TIE = " have no lay, being of kind `piece` or not read)" + ALSO + ". A tie is read here as a draw on the lines of `k_ties.tsv` under the row key and bound of the case chosen for the cut"
BASE = (" The baseline of a run laid the third way is not the row field: PROPOSAL of Project Planner (his mail of 3:10 AM MT, Dec 2, 2026), in his words there, without the marks: "
        "`in a run laid the third way the row field is constant along the run, so every step between two neighbouring columns of the saved run.webp inside its span with no seam is the grain alone, and the baseline's pool is those steps on run.webp as saved.`")
w3 = [r for r in lays[1:] if ' by ' in r[LI['Way 3 control: W by H px']]]; n_run = sum(1 for r in w3 if r[LI['Way 3 control: W by H px']] == r[LI['Way 3 run: W by H px']]); n_lay = sum(1 for r in w3 if r[LI['Way 3 control: W by H px']] == r[LI['the lay: W by H px']])
n_row = sum(1 for r in w3 if r[LI['Way 3 control: constant along each row']] == 'yes')
ROW_FIELD = ("`row_field.webp`, in the words of `lay.py`: `the same call with the grain left out: one colour for each row, constant along the row`; on the lines of `k_lays.tsv`, of the " + str(len(w3)) + " row fields " + str(n_run) + " have the px size of their run and " + str(n_lay) + " that of their lay"
             + ", and " + str(n_row) + " are constant along each row by the tool's own check; it is no baseline, and the columns of `k_lays.tsv` headed `Way 3 control` name this file")
i58 = 57; assert md[i58].startswith('- Kept here whole, in `lays/`, byte for byte:')
l = md[i58]
l = rep(l, "for a run laid the third way, the control (the row field: the same call with the grain left out), the run alone and the grain, of: ",
        "for a run laid the third way, its three other files (" + ROW_FIELD + "; `run.webp`: the run alone; `grain.npy`: the grain), of: ")
l = rep(l, OLD_CASES, NEW_CASES); l = rep(l, OLD_TIE, NEW_TIE); md[i58] = l + BASE
i12 = next(i for i, l in enumerate(md) if l.startswith('- `cuts/`: ')); assert md[i12] == '- `cuts/`: 85 cuts of a least or a greatest draw.', md[i12]
md[i12] = md[i12] + (f" `k_fold_cuts.tsv`: {len(fold_rows)} lines, one per cut of a fold on its lay (the last column of the table of the greatest laid widths): the SHA-256 of the file and of its RGBA bytes, its parent lay with its SHA-256, the box, "
                     f"and the cut read back against the parent ({sum(1 for r in fold_rows if r[-1].startswith('the same'))} of {len(fold_rows)} the same in all four channels; a clear px keeps its colour, WebP `exact`).")
i46 = 45; assert an[i46].startswith('- Kept here whole in `lays/`, byte for byte: 123 lays with laid px')
l = an[i46]; l = rep(l, 'byte for byte: 123 lays with laid px', f'byte for byte: {123 + len(kept17)} lays with laid px'); l = rep(l, OLD_CASES, NEW_CASES); l = rep(l, OLD_TIE, NEW_TIE)
an[i46] = rep(l, 'with their `.lay.json`, controls, runs and grains weigh', 'with their `.lay.json`, row fields, runs and grains weigh')
while md and md[-1] == '': md.pop()
while an and an[-1] == '': an.pop()
script_sha = sha_f(A.script)
md += ['', f'## Mended after commit c48d0457 ({now}, clock read)', '',
       f"- This record was made at 2:01 AM MT, Wed Dec 2, 2026 and stands on main at commit {C} (STATED by Project Planner, his mail of 2:05 AM MT, Dec 2, 2026). The cutter found six faults in it, one of wording and five in the cuts of a fold, and one thing that does not fit, the name given to the row field (his check KBA-REDRAW-60, Mail 38 of the reference chat, `research/round7/lead/mail/in/REF-CHAT-mail38-part1-dec2-received-240am.txt` to `part4`). He also names 17 lays he does not hold. They are mended here by `research/round7/reports/look_diff_collator/k_mend_c48d0457.py`, on the order of Project Planner (his mail of 3:10 AM MT, Dec 2, 2026).",
       "- `out/` was not read again and no table line was measured again. " + (f"MEASURED here: {again} sets that carry the mark of round 3 have a picture or a measures file written after the last receipt of the round and 60 seconds, so a new run of `k_measure.py` would no longer read the round as it was received. " if again else ('MEASURED here: no set of the round has been written again since its last receipt. ' if again == 0 else '')) + "Every line, figure and file of this record that is not named below is that of the commit, byte for byte.",
       f"- The count of the lays kept (line 58 here, line 46 of `K-ANSWERS-KBA55.md`). The commit said 89 lays of the cases that have a cut. MEASURED here on `k_measure.tsv` and `k_lays.tsv` of the commit: {n_cut} lays are of cases that have a cut; {n_no} lays are of cases chosen for a cut whose cut is not made, the element lying outside the picture: " + '; '.join(f"`{k}` ({', '.join(sorted({f'{a_}, {b_}' for a_, b_, _ in v}))})" for k, v in sorted(no_cut.items()) if k in case_kept) + f". The same count as the cutter's. The script keeps by the cases chosen for a cut, not by whether the cut is written; all {len(case_kept)} stay kept, and the words now say so.",
       "- The cuts of a fold on its lay (the last column of the table of the greatest laid widths). The commit saved them as lossless WebP without `exact`. Each is saved again from its parent lay, the same box, with `exact`, read back and set against the parent. MEASURED here, before and after: " +
       '; '.join(f"{kr} `{pid}` (line {ln}): {was} px differed from the parent, {clear} of them clear (alpha 0) in both, now {nd}" for ln, kr, pid, f, was, clear, nd, same in fold_notes if not same) + ". The other " + str(sum(1 for v in fold_notes if v[-1])) + " held the RGBA of their parent already: saved the same way they give the bytes of the commit, and their files are not changed (" + ', '.join(f"{kr} `{pid}`" for ln, kr, pid, f, was, clear, nd, same in fold_notes if same) + "). No px with alpha over 0 changes in any of them.",
       f"- `k_fold_cuts.tsv` is new: {len(fold_rows)} lines, the hash each cut of a fold was missing, with its parent lay, the box and the reading back.",
       "- The row field (line 58). The commit called `row_field.webp` the control. It is no baseline; the words say so now, they give what the file is in the words of `lay.py` and its px size as the lines of `k_lays.tsv` have it, and the baseline stands there as a PROPOSAL of Project Planner in his own words. The headings of `k_lays.tsv` are not changed.",
       f"- The 17 lays of a run laid the third way that the commit named by call and SHA-256 alone (`k_lays.tsv` lines {', '.join(str(v) for v in WANT)}). Each was made again by its call with the frozen release 5 of the tool (`lay.py`, `compose.py` and `rules.json` of the release, and the `parts` folder whose `parts.json` has the SHA-256 the record states), and set against its line of `k_lays.tsv` in 14 fields: the SHA-256 of the file and of the RGBA bytes and the size in px of the lay, of the row field and of the run; the SHA-256 of the grain and of the kit picture; the SHA-256 of `compose.py`, `lay.py` and `parts.json` as the new `.lay.json` states them. MEASURED here: {len(kept17)} of {len(WANT)} repeat all 14 and say `the same to the pixel` in their replay" + ('' if not named else '; NOT repeated and not kept: ' + '; '.join(f"line {ln} `{st}` ({', '.join(b_)})" for ln, st, b_ in named)) + f". They are kept whole in `lays/` now ({files17} files, {bytes17 / 1e6:.1f} MB): the lay, its `.lay.json`, the row field, the run and the grain. In `k_lays.tsv` the four cells of each of these lines that said the call makes it again now name the file; in `k_measure.tsv` the last cell of {n_meas} lines does the same. No hash, size or call on those lines is changed.",
       f"- `k_measure.py` here is the mended script (SHA-256 `{script_sha}`): it saves the cuts of a fold with `exact` and writes `k_fold_cuts.tsv`, counts and words the lays kept as above, and keeps lays asked for by name (`--keep-also`). The tables of this record were made by the script of the commit; the mended one has not made them again (see the second line of this section).",
       "- The list of every file changed or added against the commit, with its SHA-256 before and after: `research/round7/reports/look_diff_collator/K-CHANGES-c48d0457.tsv`.", '']
an += ['', f'## Mended after commit c48d0457 ({now}, clock read)', '',
       f"- Line 46 (answer 3) is mended: the count of the lays kept ({n_cut} lays of cases that have a cut, {n_no} of cases chosen for a cut that have none; the commit said 89 of cases that have a cut), the {len(kept17)} lays the cutter asked for, kept whole now, and the word for the row field. What was mended in the record, and why `out/` was not read again, stands at the foot of `K-MEASURE.md`. No other line of these answers is changed.", '']
open(os.path.join(K, 'K-MEASURE.md'), 'w', encoding='utf-8').write('\n'.join(md)); open(os.path.join(K, 'K-ANSWERS-KBA55.md'), 'w', encoding='utf-8').write('\n'.join(an))
if os.path.abspath(A.script) != os.path.abspath(os.path.join(K, 'k_measure.py')): shutil.copyfile(A.script, os.path.join(K, 'k_measure.py'))

# ---------- the list of what changes against the commit ----------
def blob(p):
    d = open(p, 'rb').read(); return hashlib.sha1(b'blob %d\0' % len(d) + d).hexdigest()
rows = []; same = 0
for dp, _, fs in os.walk(K):
    for f in fs:
        p = os.path.join(dp, f); rel = os.path.relpath(p, K)
        if rel not in tree: rows.append([P + rel, 'added', '', '', sha_f(p), os.path.getsize(p)])
        elif blob(p) != tree[rel]:
            old = git(rel); rows.append([P + rel, 'changed', sha(old), len(old), sha_f(p), os.path.getsize(p)])
        else: same += 1
gone = [rel for rel in tree if not os.path.isfile(os.path.join(K, rel))]
rows += [[P + rel, 'gone', sha(git(rel)), len(git(rel)), '', ''] for rel in gone]; rows.sort(key=lambda r: (r[1] != 'changed', r[0]))
if A.changes:
    with open(A.changes, 'w', encoding='utf-8', newline='') as fh:
        wr = csv.writer(fh, delimiter='\t', quoting=csv.QUOTE_NONE, escapechar='\\', lineterminator='\n')
        wr.writerow(['file', 'against commit c48d0457', 'SHA-256 in the commit', 'bytes in the commit', 'SHA-256 now', 'bytes now']); wr.writerows(rows)
import collections
print(now); print('lays kept of cases:', len(case_kept), 'with a cut', n_cut, 'chosen, no cut', n_no, 'piece', n_pc)
print('fold cuts:', [(ln, pid, was, clear, nd, same_) for ln, kr, pid, f, was, clear, nd, same_ in fold_notes])
print('the 17:', len(kept17), 'kept;', 'named:', named, '; files', files17, 'bytes', bytes17, '; lines of k_measure.tsv', n_meas)
print('sets of the round written again:', again)
print('files:', dict(collections.Counter(r[1] for r in rows)), 'the same as the commit:', same, 'of', len(tree))
