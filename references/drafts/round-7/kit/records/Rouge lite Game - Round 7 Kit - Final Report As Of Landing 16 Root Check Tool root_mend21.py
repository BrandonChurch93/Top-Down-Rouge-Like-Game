#!/usr/bin/env python3
"""root_mend21.py - root, Dec 1 2026. Root's answers to painter_cd's PCD-REDRAW-39 (N14 and the stale lines found by root's own sweep),
made by exact string in COPIES of draft 21: each old string is asserted to stand exactly as many times as named. Draft 21 is not written to.
usage: CLOCK='7:27 PM MT' root_mend21.py"""
import os, sys
P = '/home/user/workspace/r6/kit/out/pab53/'; O = '/home/user/workspace/r6/kit/out/root_r17/final/'
CLOCK = os.environ['CLOCK']
def mend(src, dst, subs):
    s = open(P + src, encoding='utf-8').read()
    for old, new, n in subs:
        assert s.count(old) == n, '%s: %r stands %d times, wanted %d' % (src, old[:60], s.count(old), n)
        s = s.replace(old, new)
    assert not os.path.exists(O + dst), dst + ' exists'
    open(O + dst, 'w', encoding='utf-8', newline='').write(s)
    print('written', dst, len(s.encode('utf-8')), 'B')
mend('FINAL-KIT-REPORT-DRAFT21.md', 'FINAL-KIT-REPORT-DRAFT21R.md', [
 ("whether it is clean is painter_cd's to say in PCD-REDRAW-39, not this file's. DRAFT21-FIXES.tsv lists every change from draft 20.\n",
  "whether it is clean is painter_cd's to say, not this file's. His PCD-REDRAW-39 (7:21 PM MT) said NOT CLEAN on three points, N09, N13 and N14, none of them a bin, a count or a blind reading. Root answered them by code at " + CLOCK + ", in this copy (FINAL-KIT-REPORT-DRAFT21R.md) and in the path's (PATH-TO-DONE-L16E): N14 by three changed lines here (this one, the clock line, and the first line under \"Still open at landing 16\"); N13 by root's pick 387 (the nine K rows of the path keep their whole cells); N09 by root's own list of every change from draft 20, ROOT-DIFF-D20-D21.tsv (477 rows, made by code), which lands beside this report, while painter_ab's DRAFT21-FIXES.tsv is incomplete and is not landed. painter_cd's check of root's answers is PCD-REDRAW-40.\n", 1),
 ("Prepared by painter_ab for root. Clock at writing: 7:04 PM MT, Tue Dec 1 2026.",
  "Prepared by painter_ab for root. Clock at writing: 7:04 PM MT, Tue Dec 1 2026 (painter_ab's, for draft 20, whose text this draft keeps); draft 21's own changes were written at 7:17 PM MT (MEASURED by root from the file's time on disk) and root's three changed lines at " + CLOCK + " (clock read).", 1),
 ("(PATH-TO-DONE-L16C)",
  "(PATH-TO-DONE-L16E; on main as \"Rouge lite Game - Round 7 Kit - Path To Done As Of Landing 16 painter_ab.md\")", 1),
])
mend('PATH-TO-DONE-L16D.md', 'PATH-TO-DONE-L16E.md', [
 ("# PATH-TO-DONE, as of landing 16 (PAB-REDRAW-35)\n", "# PATH-TO-DONE, as of landing 16 (PAB-REDRAW-36)\n", 1),
 ("whether it is clean is painter_cd's to say in PCD-REDRAW-39, not this file's.\n",
  "whether it is clean is painter_cd's to say, not this file's. His PCD-REDRAW-39 (7:21 PM MT) said NOT CLEAN on N09, N13 and N14; root answered them by code at " + CLOCK + " (the report's third line says how). In this copy (PATH-TO-DONE-L16E) root changed five lines of PATH-TO-DONE-L16D and nothing else: the first line names the order that made the table (PAB-REDRAW-36), this line, and the three table headings, whose last column now names draft 21 (its 142 cells equal draft 21's STAND-IN cells, MEASURED by root). The nine K rows keep their whole cells (root's pick 387). painter_cd's check of root's answers is PCD-REDRAW-40.\n", 1),
 ("STAND-IN (draft 20)", "STAND-IN (draft 21)", 3),
])
mend('PATH-TO-DONE-L16D.tsv', 'PATH-TO-DONE-L16E.tsv', [("\tSTAND-IN (draft 20)\n", "\tSTAND-IN (draft 21)\n", 1)])
