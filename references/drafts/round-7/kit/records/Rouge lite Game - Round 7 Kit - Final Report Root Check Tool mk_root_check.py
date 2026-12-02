# root: write the record of root's own check of the final kit report as of landing 13. Reads result files; writes ROOT-CHECK.md.
import hashlib, os, subprocess
P='/home/user/workspace/r6/kit/out/'
def sha(p):
    b=open(p,'rb').read(); return len(b), hashlib.sha256(b).hexdigest()
now=subprocess.run(['date','+%-I:%M %p MT, %a %b %-d %Y'],env=dict(os.environ,TZ='America/Boise'),capture_output=True,text=True).stdout.strip()
def block(p):
    return ''.join(open(p,encoding='utf-8').read().rstrip('\n').split('\r'))
files=[('painter_ab, draft 17, text',P+'pab53/FINAL-KIT-REPORT-DRAFT17.md'),
       ('painter_ab, draft 17, data table',P+'pab53/FINAL-KIT-REPORT-DRAFT17.tsv'),
       ('painter_ab, draft 17, K path table',P+'pab53/FINAL-KIT-REPORT-DRAFT17-K-PATHS.tsv'),
       ('painter_ab, path to done as of landing 13, text',P+'pab53/PATH-TO-DONE-L13.md'),
       ('painter_ab, path to done as of landing 13, data',P+'pab53/PATH-TO-DONE-L13.tsv'),
       ('painter_ab, draft 16, data table (for the bins that moved)',P+'pab53/FINAL-KIT-REPORT-DRAFT16.tsv'),
       ('parts data revision 14, as landed with landing 13',P+'pab53/land_r13/parts/kit_parts_status.json'),
       ('as landed: the report with root\'s note',P+'root_report1/FINAL-KIT-REPORT-AS-OF-L13.md'),
       ('as landed: the data table with the two commit ids',P+'root_report1/FINAL-KIT-REPORT-AS-OF-L13-DATA.tsv'),
       ('as landed: the path to done with root\'s note',P+'root_report1/PATH-TO-DONE-AS-OF-L13.md'),
       ('painter_cd, second-hand check of part B',P+'pcd31/PCD31-RESULT.md'),
       ('main\'s tree at landing 13 (22e6f41f), listed through GitHub\'s API',P+'root_report1/main_tree_22e6f41f.tsv'),
       ('main\'s tree at 5a73edc1, listed through GitHub\'s API',P+'root_report1/main_tree_full_5a73edc1.tsv')]
o=[]
o.append('# Root\'s own check of the final kit report as of landing 13 (painter_ab\'s draft 17)\n')
o.append('Written by root; clock read %s. Everything here is MEASURED by root with the tool named, unless it is marked STATED with its speaker. A check of figures and paths, not of looks: no picture was opened for it. Nothing here is an approval; only Brandon approves a look. "Not judged" is added neither to the passes nor to the faults.\n'%now)
o.append('## Files read (paths on root\'s disk; bytes, sha256)\n')
for name,p in files:
    n,h=sha(p); o.append('- %s: %s, %s B, sha256 %s'%(name, p.replace('/home/user/workspace/',''), format(n,','), h))
o.append('\n## 1. The data table, the K path table and the path to done (tool check17.py, run 4:22 PM MT on draft 17 as painter_ab filed it)\n')
o.append(block('CHECK17-RESULT.md'))
o.append('\nRead with it: the tool prints the first 40 of the 69 names and, in section 2, the first 12 of the 99. The 19 codes that are not passed and have no path-to-done row are left out by the table\'s own rule: the 10 K pictures in the bin fault ("yes: shown with its fault after its tries"), the 6 K numbers with no picture of kit 3.2, and the 3 entries whose tries are spent (2.8, 2.11, 3.11). The 69 redraw files that the report text does not name by file name are reached through their entries; painter_cd\'s check assigns all 170 files of revision 14 to a row of part B ("170/170 assigned, 0 unowned", STATED by painter_cd, MEASURED by its tool check_part_b.py, which lands beside this file).\n')
o.append('## 2. The K path section against the K path table; each entry against its landed pieces (tool check17b.py, run 4:24 PM MT)\n')
o.append(block('CHECK17B-RESULT.md'))
o.append('\nRead with it: the rule in the report makes an entry fault where its ledger state names a fault or where one of its rows in the parts data is fault. By that rule 3.3 and 3.32 are fault although each also holds a piece that is not judged; painter_cd found a third such entry, 1.12, by joining files to entries by path (its plate.row.row.png carries no ledger code in the parts data, so this tool did not see it). Each piece keeps its own bin in the parts data.\n')
o.append('## 3. Every figure of root\'s note on the landed report, measured again (tool verify_note.py; output as printed)\n')
o.append('```\n'+block('VERIFY-NOTE-RESULT.txt')+'\n```\n')
o.append('## 4. The landings and one file\'s history (GitHub\'s API, read 5:03 PM MT, Tue Dec 1 2026)\n')
o.append('- Landing 12: ba2cdf23e3b9fd274c756ee7b531543d3407a5fb, committed 2026-12-01T23:08:18Z (4:08:18 PM MT), 55 files, parent 5ace5d57c744bf79128254ccfd38e6df0baa3021 (the looks landing of Ask 3).')
o.append('- Landing 13: 22e6f41f91f18db7ca32f2760d45e3d6a4f83b32, committed 2026-12-01T23:13:10Z (4:13:10 PM MT), 26 files, parent ba2cdf23e3b9fd274c756ee7b531543d3407a5fb.')
o.append('- references/kit/parts/redraw/field.text.field.png: two commits touch the path, 27fe086d93 (landing 3, 2026-12-01T14:21:55Z) and c521c4be64 (landing 10, 2026-12-01T17:54:11Z); the path is not in main\'s tree now.')
o.append('- Main\'s head when this check was written: 5a73edc13380d2af41f0588efbf2eea0b12036e6 (2026-12-01T23:32:23Z, 4:32:23 PM MT; its message begins "Round 7 lead: ruling P2C-182"), read again at 5:07 PM MT.')
o.append('- For each of the 130 paths of the K path table and for each of the 170 redraw files, the commit that first carried it on main: the two tables "K Paths On Main" and "Redraw Files On Main" beside this file (tools kpath_commits.py and redraw_commits.py, through GitHub\'s API). The tools named in this record land beside it under names that begin "Rouge lite Game - Round 7 Kit - Final Report Root Check Tool".\n')
o.append('## 5. painter_cd\'s second-hand check of part B (order PCD-REDRAW-31), and what root measured again\n')
o.append('painter_cd read root\'s written records only and reports what it MEASURED with its own tool; its record lands beside this file. Root measured again, in section 3 above:\n')
o.append('- landed 111 and not landed 24 among the 135 entries (the report\'s line says 110 and 25); A17 is landed in its own right;')
o.append('- 25 entry rows and 6 K rows with a STAND-IN cell filled (the report\'s line says 16 entry rows); the 25 are the 24 entries not landed and 3.32;')
o.append('- entry 1.10: pill.dark.pill.png first on main with landing 1 (8ad58629), pill.dark.riveted.png with landing 3 (27fe086d); entry 1.12: plate.row.row.png with landing 1, plate.row.normal_t3.webp with landing 7 (34871fe4);')
o.append('- entry 3.19: only field.text.field_c2.png (landing 5, 7f90a1eb) is on main; the earlier field.text.field.png came with landing 3 and went with landing 10, as the entry itself says;')
o.append('- three entries in the bin fault that also hold a piece that is not judged: 1.12, 3.3, 3.32;')
o.append('- eight cells of the data table\'s column "why, with whose" that end with one space: 3.7, 3.9, 3.17, RI.8, RI.10, A7a, A17, T3.\n')
o.append('Not measured again by root, STATED by painter_cd: that 43 files have one row of part B and one K path reference, and that after stripping the eight spaces all 1,485 shared cells of the text and the data table agree.\n')
o.append('## 6. Corrections that the landed files carry, and where\n')
o.append('- Root\'s note above the report\'s text: points 1 to 4 (the two landings; this check; the figures and marks left as written; the column that does not show JR18 and JR19).')
o.append('- Root\'s note above the path to done: "each of the 401 entries" is wrong and is left as written; the redraw order has 135 entries. 401 is the number of rows of the ledger table r6/kit/redraw/LEDGER.tsv (1,813,730 B, sha256 c08e096931747427ea0fa659507c95ac8b81db129b292e5f8a21af7541f4b6b1: 135 rows of the type entry, 266 of the type take). The tables as of landings 5 and 6 said 135; as of landing 7, 398; as of landing 8, 399; as of landings 9, 10, 12 and 13, 401.')
o.append('- painter_ab\'s text is not changed anywhere, except that the two marks for the commits of landings 12 and 13 are replaced by the commit ids (8 and 11 places in the report\'s text, 4 and 7 in the data table, 2 and 2 in the path to done\'s text).\n')
o.append('## 7. What this check did not do\n')
o.append('- It opened no picture and judged no look. The bins are as the parts data and the ledger give them.')
o.append('- It did not read the 135 entries\' words against the ledger line by line; painter_cd\'s check compared the text with the data table, not with the ledger.')
o.append('- The six K numbers with no picture of kit 3.2 (K10, K11, K12, K16, K25, K27) have no path to check.')
open('ROOT-CHECK.md','w',encoding='utf-8').write('\n'.join(o)+'\n')
n,h=sha('ROOT-CHECK.md'); print('ROOT-CHECK.md',n,h,'clock',now)
