# mkmd85c.py: writes DISK-PLAN-8.md from DISK-PLAN-8.tsv, .plan85f.json and a fresh df ('x'). Removes nothing.
import json, subprocess, time, os, collections
os.environ['TZ'] = 'America/Boise'; time.tzset()
rows = [l.rstrip('\n').split('\t') for l in open('DISK-PLAN-8.tsv')][1:]
P = json.load(open('.plan85f.json'))
free = int(subprocess.run(['df', '-B1', '--output=avail', '/'], capture_output=True, text=True).stdout.split()[-1]); clk = time.strftime('%I:%M:%S %p MT %b %d')
tot = collections.Counter(); n = collections.Counter(); np_ = collections.Counter()
for r in rows: tot[r[0]] += int(r[4]); n[r[0]] += 1; np_[r[0]] += 1 if int(r[4]) else 0
F = lambda x: format(x, ',')
L = []; a = L.append
a('# DISK-PLAN-8 (painter_ab, PAB85 job 1)\n')
a('Measured plan only. Nothing was removed, linked, packed or moved. Root runs each step. Free on / was %s B at %s (df -B1). The stage floor is 1,520,435,200 B, and the target is 1,620,000,000 B.\n' % (F(free), clk))
a('## Run order and free after each\n')
a('| step | class | rows with a step | B freed (blocks, MEASURED) | free on / after (from %s B) |' % F(free)); a('|---|---|---:|---:|---:|')
f = free
for i, c in enumerate(['A', 'E', 'C', 'B', 'D'], 1):
    f += tot[c]; a('| %d | %s | %d | %s | %s |' % (i, c, np_[c], F(tot[c]), F(f)))
a('')
a('The plan does not reach 1,620,000,000 B. It does not reach the stage floor of 1,520,435,200 B either. After all five classes, free would be about %s B. That is %s B short of the stage floor and %s B short of 1.62e9, and free on / falls while the painters work.\n' % (F(f), F(1520435200 - f), F(1620000000 - f)))
a('Largest things on the disk that are neither takes nor records, counted as single-link blocks (MEASURED). No step is proposed for any of them; root rules:\n')
big = [('/home/user/node_modules/ (react-icons 87,388,160; @img 28,377,088; openai 16,556,032; playwright-core 14,270,464)', 206385152, 'read by blender-test/ and motion-test/ tools (rg, by name)'),
       ('r6/deliver/check/*.tar (4 tars) plus r6/deliver-build13/check12/*.tar (3 tars)', 90411008 + 79351808, 'old check bundles; members are found nowhere loose outside game/ (class E), so they are held only there unless main or game/ holds them (UNKNOWN to me)'),
       ('/home/user/.local/ (python packages: skimage, lazy_loader, ...)', 48107520, 'imported by the painters\' and my runners: not removable'),
       ('blender-test/', 55869440, '6 readers by name, for example blender-test/tools/to_repo.sh'),
       ('motion-test/ + motion-test-raw/', 29331456 + 19329024, 'motion-test: 11 readers; motion-test-raw: no reader found by name outside game/'),
       ('/home/user/.cache/ms-playwright', 5304320, 'playwright browsers; network needed to fetch them again')]
a('| thing | bytes | who reads it / note |'); a('|---|---:|---|')
for t, b, w in big: a('| %s | %s | %s |' % (t, F(b), w))
a('')
a('These are larger, but they look like takes, lays or previews, so they are not offered. r6/out/ holds 384,991,232 B, of which r6/out/m5c is 376,270,848 B, almost all .webp lays. r6/tk/ holds 194,306,048 B (AT185-1, AT184-1, root_look, AT183-1). r6/gen/ holds 163,487,744 B. r6/preview/ holds 108,867,584 B (cut 58,068,992 B). The 2,476 files in .perplexity/attachments/ hold 131,059,712 B.\n')
a('## What went wrong in this run (stated plainly)\n')
a('- My first reader test (plan85.py, 1:33 to 1:37 PM) gave rg the whole workspace with the glob !game/** placed before the type globs. In rg the later globs win, so rg read tool files under game/. That breaks the PAB85 rule that nothing in game/ is read. The second try (plan85b.py) made the same mistake. Both runs and their outputs are renamed *_NOT-PROVED-rg-globs-*. The plan in force (plan85f.py) gives rg only the top-level entries of the workspace other than game/. Every reader file is asserted to lie outside game/.')
a('- To test main\'s tools for readers, I fetched their 1,460 blobs one by one through the REST API, 12 at a time (plan85c.py). That hit GitHub\'s secondary rate limit. GraphQL blob text is blocked here by the network filter (plan85d.py). A paced REST try (plan85e.py) kept backing off, and I stopped it. Main\'s tools, pages, stage plans and orders were therefore NOT read for readers. Every "no reader" below means none outside game/ in the workspace. Whether a file on main reads it is UNKNOWN.')
a('- My own earlier truncated scratch file .maintree85.xz was removed by me (my file, from this job). Its replacement is .maintree85b.xz.\n')
def sect(c, title, how, risk, tool):
    rs = [r for r in rows if r[0] == c]
    a('## Class %s: %s\n' % (c, title))
    a('Count: %d rows, %d with a step. Freed: %s B (blocks; 0 where the inode stays linked or no step is proposed).\n' % (len(rs), np_[c], F(tot[c])))
    a('- Proof that nothing is lost: ' + how); a('- Risk: ' + risk); a('- Tool plan: ' + tool + '\n')
    return rs
rs = sect('A', 'hard links of byte-equal twins (pictures and archives, 4 kB or more, outside game/)',
     'sha256 of both paths read in full and equal (MEASURED). The kept path is the inbox or workspace copy. Only link-count-1 twins outside /tmp, r5/, build15-prep and references/approved/ are turned into links.',
     'none for the bytes. Both paths now share one inode, so a later write through either path shows in both.',
     'A-LINKS.tsv (bytes, path that becomes the link, path kept). Step: ln -f KEPT LINK.')
a('Root\'s 23 from /tmp/dups_1320.tsv: I found all 23 again, in the same direction (keep = your keep, link = your twin). I correct none of them. My other 221 links are attachment copies of files in r6/marks/inbox and r6/kit inbox folders. The full list is in DISK-PLAN-8.tsv, class A.\n')
rs = sect('E', 'archives of 1 MB or more, link count 1',
     'sha256 of every member compared with the loose files outside game/ (MEASURED, arch85.py).',
     'the archive itself (member order, times, modes) is not kept; only the members.',
     'the manifest alone (rm of the two listed zips).')
a('| archive | members | bytes | members byte-equal to a loose file | step |'); a('|---|---:|---:|---|---|')
for r in rs: a('| %s | %s | %s | %s | %s |' % (r[1], r[2], F(int(r[3])), r[5].replace('|', '/'), r[7].replace('|', '/')))
a('\nOnly the two KBA-REDRAW-63 zips have every member loose; for 74 archives a member is held only inside, so no step is proposed for them.\n')
rs = sect('C', 'scratch that no record names',
     'rg of each /tmp name (with /tmp/ and as a bare name of 5 or more characters) over the workspace outside game/ found no record, mail, tool or order naming it (MEASURED). Entries changed in the last hour, entries with root in their name, /tmp/asi_exec-*, /tmp/pulse-* and dot-names are skipped. __pycache__ and ~/.cache are remade on use (STATED).',
     'scratch is not rebuilt. /tmp/main_5cf695e2 (1,736,704 B) may be someone\'s API copy of main at 5cf695e2: root, check it is not yours before you run that line.',
     'the manifest alone; C-PYCACHE-LIST.txt for the 7 __pycache__ folders.')
a('| path | files | bytes on disk | freed | step |'); a('|---|---:|---:|---:|---|')
for r in rs: a('| %s | %s | %s | %s | %s |' % (r[1], r[2], F(int(r[3])), F(int(r[4])), r[7].replace('|', '/')))
a('')
rs = sect('B', 'files outside game/ whose git blob id equals a blob of main %s (main read through the API, by folder where the answer was truncated)' % P['head'][:8],
     'git hash-object id of each file equals the blob id at a path of main\'s tree (MEASURED, classes85.py); the bytes come back from main.',
     'a reader on main or in game/ is not tested (see above); bytes come back only from main.',
     'B-REMOVE-LIST.txt (path, blob id).')
a('How I tested for a reader, folder by folder: I ran rg with fixed strings for the folder\'s workspace path and its last name (when 8 or more characters). It went over .py, .sh, .mjs, .js, .cjs, .html, STAGE-PLAN*.md and *_sent.txt files in the workspace outside game/ and node_modules/ (MEASURED). No step is proposed for folders under r6/marks, r6/state, r5, r6/run-tools, r6/tools, r6/code, r6/kit/tools, r6/kit/out, r6/kit/inbox, r6/kit/redraw, r6/inbox, .perplexity, build15-prep or deploy folders. None is proposed for /tmp, which is class C. None is proposed for a folder whose path names a tool, src, order, mail, look, brief, prompt, guide or root, or for blender-test/ or motion-test/. Bytes kept on those grounds: %s.\n' % ', '.join('%s %s' % (k, F(v)) for k, v in sorted(P['BKEPT'].items(), key=lambda x: -x[1])[:10]))
a('| folder | files | freed | readers found | step |'); a('|---|---:|---:|---|---|')
for r in sorted(rs, key=lambda r: -int(r[3]))[:60]: a('| %s | %s | %s | %s | %s |' % (r[1], r[2], F(int(r[4])), r[8].replace('|', '/')[:90], r[7].replace('|', '/')[:90]))
a('\n(%d B rows in all; the rest are in DISK-PLAN-8.tsv.)\n' % len(rs))
rs = sect('D', 'cold text for xz',
     'xz at preset 6 measured in memory per file; files of 16 kB or more, link count 1, unchanged for 8 hours, outside every excluded name and folder of the order, and outside r5/, build15-prep and references/approved/.',
     'a reader that opens the plain name fails until the file is unpacked.',
     'D-XZ-LIST.txt (workspace-relative paths). Step: xz -k, then xz -t and a byte compare of xz -dc against the file, then remove the plain file.')
a('## Class F: the rest, with who reads each (no step)\n')
a('| folder | files | single-link bytes | readers (outside game/) |'); a('|---|---:|---:|---|')
for r in [r for r in rows if r[0] == 'F']: a('| %s | %s | %s | %s |' % (r[1], r[2], F(int(r[3])), r[8].replace('|', '/')[:110]))
a('\n## Never listed for removal\n')
a('No take, record, mail, file under r6/tmp/build15-prep or named build15-prep, file under references/approved/, or file with a hard link that is staged or landed carries a remove step. Class A links only link-count-1 copies, and the kept path keeps its inode. Classes B and C skip records, mail and orders by folder. The landing-27 src/ links (r6/kit/out/pab84/land_r27/src) have link count 2 and are not touched.\n')
a('## Files\n')
a('DISK-PLAN-8.tsv, A-LINKS.tsv, B-REMOVE-LIST.txt, C-PYCACHE-LIST.txt and D-XZ-LIST.txt are in force. The runners are survey85.py, tree85.py, classes85.py, arch85.py, plan85f.py, mkmd85b.py and mkmd85c.py. Files named *_NOT-PROVED-* are kept as runs that failed, and are not in force.\n')
open('DISK-PLAN-8.md', 'x').write('\n'.join(L))
print(free, clk, f)
