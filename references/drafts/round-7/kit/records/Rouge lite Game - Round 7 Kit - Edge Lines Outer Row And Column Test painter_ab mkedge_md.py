# Writes EDGE-LINES.md from edge1.json and EDGE-LINES-SOLID-READINGS.tsv. Reads only.
import json, collections, hashlib
O = '/home/user/workspace/r6/kit/out/pab68'
J = json.load(open(O + '/edge1.json')); c = J['caught']; s2 = J['second']
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
NOA = sorted({l.split('\t')[0] for l in open(O + '/EDGE-LINES-ALL.tsv', encoding='utf-8') if l.split('\t')[3] == 'False'})
cc = collections.Counter(r['cls'] for r in c)
sr = [l.rstrip('\n').split('\t') for l in open(O + '/EDGE-LINES-SOLID-READINGS.tsv', encoding='utf-8')][1:]
cnt = {n: (sum(1 for r in sr if r[2 + 4 * i + 3] == 'True'), len({r[0] for r in sr if r[2 + 4 * i + 3] == 'True'})) for i, n in enumerate(('alpha > 0', 'alpha >= 128', 'alpha = 255'))}
def row(r): return '| `%s` | %s | %d | %d | %d | %s | %s | %s | %s | %s | %s |' % (r['picture'], r['side'], r['runs'], r['solid'], r['next_solid'], r['ratio'], r['mean_luma_line'], r['mean_luma_inward'], r['mean_alpha_line'], r['cls'], r['mend2_flag'] or '-')
H = ['| picture | side | runs | solid px | next line solid px | ratio | mean luma, line | mean luma, next inward | mean alpha, line | class | Mend 2 "S between K" flag |', '|---|---|---|---|---|---|---|---|---|---|---|']
P = J['proof']
L = ['# EDGE-LINES: the outer-line test over the 258 pictures on main (PAB-REDRAW-40, job 2; painter_ab)', '',
 'Root\'s working picks and Project Planner\'s proposals; nothing here is Brandon\'s rule or an approval. Only Brandon approves a look. A catch is not a fault bin and a count is not an approval; nothing is mended. Made apart from Project Planner\'s list, which I have not seen. Labels: MEASURED, STATED or UNKNOWN.', '',
 '## The test', '',
 '- Project Planner\'s words, as root gave them (STATED): "an outer row or column with three runs or more and under 0.6 of the next line\'s solid px".',
 ('- Read here (MEASURED by `edge1.py`): for each picture, the outermost row or column on each of the four sides; solid = alpha > 0 on the decoded RGBA (%d pictures are RGB with no alpha channel: %s; every px of theirs counts solid, so their outer lines are 1 run and none is caught)' % (len(NOA), ', '.join('`%s`' % x for x in NOA))) + '. Runs = maximal stretches of solid px along the line. Caught when runs >= 3 and solid px < 0.6 x the solid px of the next line in. The same for the second line in (against the third), for information only.',
 '- Class, named in the tool before the run: half-clear fringe if the line\'s solid px have mean alpha < 128; else dark on bright if their mean luma (0.299 R + 0.587 G + 0.114 B) is 40 or more under that of the solid px directly inward of them; bright on dark if 40 or more over; alike otherwise.',
 '- Pictures: the 258 in r6/kit/out/root_scan2/KIT-ON-MAIN-PICTURES-2.tsv (main 833d94a, STATED by root), each checked against its listed bytes and sha256 before reading (MEASURED). Read only.', '',
 '## The test proved first (MEASURED)', '', '| made-up line (next line 100 solid px) | runs | solid | caught | wanted |', '|---|---|---|---|---|',
 '| 3 runs, half the next line | %d | %d | %s | caught |' % (P['must_catch']['runs'], P['must_catch']['solid'], P['must_catch']['caught']),
 '| 1 run, half the next line | %d | %d | %s | not caught |' % (P['must_not_1run']['runs'], P['must_not_1run']['solid'], P['must_not_1run']['caught']),
 '| 3 runs, 0.9 of the next line | %d | %d | %s | not caught |' % (P['must_not_3runs_0p9']['runs'], P['must_not_3runs_0p9']['solid'], P['must_not_3runs_0p9']['caught']), '',
 '## Count (MEASURED, frozen)', '',
 '- Outer lines caught: %d on %d pieces (of 258 pictures, 1,032 outer lines). By class: %s.' % (len(c), len({r['picture'] for r in c}), ', '.join('%s %d' % kv for kv in sorted(cc.items()))),
 '- Second lines in caught (information only): %d on %d pieces.' % (len(s2), len({r['picture'] for r in s2})),
 '- Among the 64 lines the Mend 2 record flags "S pixels lie between K pixels": %d of the caught outer lines, and %d of the caught second lines in (listed in the last column).' % (sum(1 for r in c if r['mend2_flag']), sum(1 for r in s2 if r['mend2_flag'])),
 '- Other readings of solid, for information only (`edge1b.py`, EDGE-LINES-SOLID-READINGS.tsv): ' + '; '.join('%s: %d lines on %d pieces' % (k, *v) for k, v in cnt.items()) + '. The main count stays alpha > 0, the order\'s reading.', '',
 '## Caught outer lines (MEASURED)', ''] + H + [row(r) for r in c] + ['',
 '## Caught second lines in, for information only (MEASURED)', ''] + H + [row(r) for r in s2] + ['',
 '## Views (not landed)', '',
 '- /dev/shm/pab_edge1/: `line_8x <picture> <side> - WxH.png` for each caught outer line (%d): the outer line and the 2nd and 3rd in, at 8x, nearest, on dark (20, 18, 16) and parchment (214, 196, 160), in strips of 240 px; `piece_1to1 <picture> - WxH.jpg` for each caught piece (%d): the piece at 1:1 on dark and on parchment, a red bar outside the caught side(s). In names, "/" is written "__". The 1:1 views are JPEG quality 88 to fit /dev/shm (MEASURED free after: about 0.65 MB); pieces wider than 1,972 px are cut into a left and a right half, stacked, still 1:1. List: edge1_views.txt.' % (len(c), len({r['picture'] for r in c})), '',
 '## Files', '', '- EDGE-LINES.tsv (caught outer lines, then caught second lines), EDGE-LINES-ALL.tsv (all 2,064 lines read), EDGE-LINES-SOLID-READINGS.tsv, edge1.json, edge1.py (sha256 `%s`), edge1b.py, edge1_views.py, mkedge_md.py, edge1_views.txt, SHA256SUMS.' % sha(O + '/edge1.py'), '']
open(O + '/EDGE-LINES.md', 'x', encoding='utf-8').write('\n'.join(L)); print('ok')
