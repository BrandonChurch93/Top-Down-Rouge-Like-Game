# mkfin85.py: joins my own tsvs (OWN, OWNX, CMP, CMPB) and adds the painter-figure lines (read 2:08:07 PM MT, after my counts) into PAB85-ROW38.tsv / PAB85-ROW39.tsv ('x').
import os
OPEN = 'painters folders opened 2:08:07 PM MT (Wed 2026-12-02), after my own counts were written by 14:08:04'
PF = {'ROW38': [
 ('painter not met', 'their parent file 2,277,008 B sha e9f059a8... and witness 2,295,370 B sha 2e16e57b... (copies in r7/LDB_P24_10/in/)', 'ordered files are 668,152 B b7885fca... and 605,024 B 191d8a8e...: bytes not met; whether the decoded px are the same is UNKNOWN (my a. figures meet theirs)'),
 ('painter met', 'laid 64,107 (fp minus key): 64,086 changed, 21 equal to parent', 'met (64,086; 21 in 20 places)'),
 ('painter met', 'key 10 px [392,389,399,397), all old mark; old mark held under unresolved 73, under UF 10,490', 'met'),
 ('painter not met', 'registration 12/12 anchors, max residual 0.4937 px, quiet MAE 1.8443', 'mine 25 anchors, residual 0 (integer), quiet MAE [2.4, 2.29, 1.54]: method differs, both registered at (0,0)'),
 ('painter met', 'fixed seam 159 px; 152 laid px 8-adjacent to outside old mark', 'met by cmp85.py 8-adjacency (159; 152)'),
 ('painter not met', 'ring hits, their pink detector: UF ring 376, unresolved ring 28', 'my lane reader 334 and 21 (other detector); 0 take hits on changed px in both'),
 ('painter not met', 'held old_mark_out ring 974 px, 403 hits', 'my "old mark kept outside fp, no UF, no unresolved" ring is 0 px; their class takes old mark under UF and unresolved in'),
 ('painter not met', 'dark locator 22 px [384,345,412,396)', 'my dark reader (proved) 54 px [1238,357,1248,364), the witness own floor (70 of 70 equal m3_t1)'),
 ('painter STATED', 'the 10 key px are vocal-sac black outline', 'my 400% read (STATED) sees the dark outline arc there kept; meets')],
 'ROW39': [
 ('painter met', 'inputs (parent 678,308 fade2f9a..., m3_t2 623,084 d0636d05..., m3_t1 635,130 7821e6a6..., take 2,213,448 e86fe10d...)', 'met'),
 ('painter met', 'fp 51,001 [535,474,1465,583); outside 0/1,522,351, body 0/55,416, unresolved 0/4,335, UF 0/41,473; 50,166 changed / 25 equal; 835 fp equal', 'met'),
 ('painter met', 'routing: primary m3_t2 20,585, supplemental m3_t1 29,606, parent-keyed 810 (707 old mark)', 'met px for px from their source table (cmp85.py)'),
 ('painter not met', 'm3_t1 applied at (+1,0), source(x-1,y); m3_t2 (0,0)', 'my def-03 registration put m3_t1 at (0,0) with residual 1 (6 of 11 anchors at -1): not met. Read at source(x-1,y), all 29,606 supplemental px equal m3_t1 exactly; at (0,0) only 1,813. My (0,0) exact-equality join is renamed _NOT-PROVED'),
 ('painter not met', 'quiet MAE 0.862 / 1.046 (RGB sigma-25), 10 anchors each', 'mine [1.2,1.21,1.45] / [1.09,1.25,1.0], 10 and 11 anchors (other method)'),
 ('painter not met', 'key split: 747 parent guard + 63 without donor [771,476,919,566)', 'not counted by me (UNKNOWN); my key 810 in 18 pieces'),
 ('painter not met', 'rings: exterior 12 px 14,751 px; held-old UF ring 17,411; held-old unresolved ring 374', 'my no-mask ring 18,119, UF ring 18,602, unresolved ring 663 (other ring rule); 0 hits on the exterior ring meets'),
 ('painter met', 'seam 1,786; laid abut UF old 1,491, unresolved old 0, keyed old 303, union 1,766', 'met by cmp85.py 8-adjacency'),
 ('painter not met', 'own-parent dark locator 2,140 px [546,482,651,571)', 'my dark reader (NOT proved on row 39) 822 px in 8 places')]}
for JK in ('ROW38', 'ROW39'):
    L = ['part\titem\tvalue\tlabel', 'clock\t%s\t-\tMEASURED' % OPEN]
    for f in ['PAB85-%s-OWN.tsv' % JK] + (['PAB85-ROW39-OWNX.tsv'] if JK == 'ROW39' else []) + ['PAB85-CMP-%s.tsv' % JK, 'PAB85-CMPB-%s.tsv' % JK]:
        L += [l for l in open(f).read().splitlines()[1:]]
    L += ['%s\t%s\t%s\tSTATED (their figure) / MEASURED (mine)' % p for p in PF[JK]]
    open('PAB85-%s.tsv' % JK, 'x').write('\n'.join(L) + '\n'); print(JK, len(L))
