# mkmd9.py (PAB86 job 2): DISK-PLAN-9.md from .mk9.json, .s86.json and DISK-PLAN-9.tsv. Mode 'x'.
import json, os, subprocess
W = '/home/user/workspace/'; O = W + 'r6/marks/out/pab86/'
m = json.load(open(O + '.mk9.json')); s = json.load(open(O + '.s86.json')); F = lambda b: format(int(b), ',')
clock = lambda: subprocess.run(['date'], env={'TZ': 'America/Boise'}, capture_output=True, text=True).stdout.strip()
fn = m['free_now']; off = m['xb'] + m['ab']; after = fn + off - m['lc']; T = 1500000000
H = {r[0]: r for r in m['hold_rows']}
near = ['rr6-deploy/data6.js', 'rr5-deploy/data5.js', 'rr-deploy/data5.js', 'r6/state/landed.json']
nb = sum(H[p][1] for p in near)
L = ['# DISK-PLAN-9 (painter_ab, PAB86 job 2)', '',
 'Measured plan only. Nothing was removed, moved, linked or packed by me; packing was done in memory to count. Root runs every step, each with DRYRUN=1 first. game/ was never entered or read; r6/build15-prep/ is left out (xz_cold10.py refuses it); paths holding seat, score, root_only, root_view, ROOT-ONLY or QUAL- were never opened. Full lines: DISK-PLAN-9.tsv. Root\'s working picks; not Brandon\'s rule, not an approval.', '',
 'Clock: survey %s to %s; plan written %s. Free on / at my start 1,363,312,640 B (4:41:42 PM, JOB 1 start) and %s B at the survey; %s B when the plan was made (MEASURED, statvfs). Free on /dev/shm: 159,801,344 B at start, %s B when the plan was made.' % (s['start'], s['end'], clock(), F(s['free0'][0]), F(fn), F(m['shm_now'])), '',
 '## Does it reach 1,500,000,000 B', '',
 '| step | tool | files | B freed (blocks, MEASURED) | free on / after |', '|---|---|---:|---:|---:|',
 '| now | - | - | - | %s |' % F(fn),
 '| 1 attachment twins | att_twin_link1.py | %d | %s | %s |' % (m['ao'], F(m['ab']), F(fn + m['ab'])),
 '| 2 cold files packed | xz_cold10.py | %d | %s | %s |' % (m['xo'], F(m['xb']), F(fn + off)),
 '| landing 27 (R27B) | stage7 copy and git | 643 | -%s (loose objects at zlib level 1, my estimate) | %s |' % (F(m['lc']), F(after)), '',
 '- MEASURED: the offered steps alone end at about %s B, which is %s B short of 1,500,000,000 B. They do not get / back over the line.' % (F(after), F(T - after)),
 '- MEASURED: four held files would close the gap with %s B to spare. They are rr6-deploy/data6.js %s, rr5-deploy/data5.js %s, rr-deploy/data5.js %s and r6/state/landed.json %s (all B freed). Each is held because a tool or page names it, or because it lies in root\'s live state folder. Root rules; I do not offer them.' % (F(after + nb - T), F(H[near[0]][1]), F(H[near[1]][1]), F(H[near[2]][1]), F(H[near[3]][1])),
 '- MEASURED: DISK-PLAN-8 classes C, B and E are still open: 32 + 21 + 2 lines, about 14.7 + 1.3 + 5.4 MB. They are removals, so neither tool named here does them. They stay open for root.',
 '- STATED by root: free on / falls while the painters work (1,363,312,640 at 4:41 PM; %s at %s).' % (F(fn), m['clock']),
 '- UNKNOWN: the landing\'s real cost on / (index, trees, any pack made by git). My figure counts loose blobs only.', '',
 '## Commands (DRYRUN=1 first; run from /home/user/workspace)', '',
 '- Step 1: `PLAN=r6/marks/out/pab86/ATT-TWIN-PLAN-9.tsv DRYRUN=1 python3 -B r6/tools/att_twin_link1.py`, then the same without DRYRUN=1. The plan has %d rows (bytes, attachment, filed copy), one attachment per copy and one copy per attachment.' % m['ao'],
 '- Step 2: `xargs -d \'\\n\' -a r6/marks/out/pab86/XZ-OFFER-9.txt env DRYRUN=1 python3 -B r6/tools/xz_cold10.py`, then the same without `DRYRUN=1`. The list has %d paths, largest first. The tool checks every path before it packs any, so one bad path stops the call. The per-file command is in the tsv, column command_DRYRUN_first.' % m['xo'],
 '- /dev/shm: no line. shm_twin_link1.py is not needed for /.', '',
 '## What could go wrong', '',
 '- att_twin_link1.py: no byte is lost. The copy and the attachment share one inode, so a later write through either path shows in both, and the copy takes the attachment\'s file time. 55 of the 195 rows are DISK-PLAN-8 class A rows.',
 '- xz_cold10.py: a reader that opens the original name fails until `xz -dk <name>.xz` is run. The .xz is written before the original goes, so the largest file needs its packed size free first (largest packed: 25,969,764 B).',
 '- Offered xz files are named, outside my own folders, only in records (plans, lists, mails) or nowhere. That was found with rg by name, game/ not entered. Old stage plans (STAGE-PLAN-2*.md and others) name many of the kit inbox tars as sources. Re-running such a plan would fail until the tar is unpacked again.',
 '- 13 tars over 16 MB were packed in full in memory (full86.py), so all figures are MEASURED. Tars of pictures pack poorly (about 0.85 to 0.99).', '',
 '## Offered xz files, largest 25 (B freed; bytes; packed)', '']
L += ['- %s: %s; %s; %s. %s' % (p, F(fr), F(z), F(x), why) for p, fr, z, x, why in m['xtop'][:25]]
L += ['- The other %d are in the tsv.' % (m['xo'] - 25), '', '## Held, not offered (%d files, %s B)' % (m['hold'], F(m['hb'])), '',
 '- A tool or page names it: %d files.' % sum(1 for r in m['hold_rows'] if r[2].startswith('a tool')),
 '- In root\'s live state folder r6/state/: %d files.' % sum(1 for r in m['hold_rows'] if r[2].startswith('root')),
 '- Frees under 64 KiB: %d files.' % sum(1 for r in m['hold_rows'] if r[2].startswith('frees')),
 '- Every one is in the tsv with its reason.', '',
 '## DISK-PLAN-8: what the disk shows (MEASURED by name, inode and existence)', '',
 '- Carried out: none.',
 '- Still open: class A, 244 of 244 (the two paths still have two inodes); class C, 32 of 32 (the pycache line counts its 7 folders); class B, 21 of 21; class E, 2 of 2; class D, 1 of 1.',
 '- No COLD-TEXT-XZ or ATT-TWIN-LINK manifest in r6/state/disk/ is later than 10:34 AM MT. ROOT-PICKS-376-ON.md picks 469 and 475 name other relief: a helper\'s own links, and /dev/shm twins (164,610,048 B on /dev/shm at 3:35 PM).',
 '- Of class A, 55 rows are in this plan\'s step 1. The other 189 fail a test of att_twin_link1.py:',
 '- copy not under the four folders: 97',
 '- copy already linked: 89 (overlapping with the line above)',
 '- names differ: 31',
 '- not a picture or archive the tool takes: 6',
 '- 71 fail no test I made. Why they are not in my twin list is UNKNOWN; most likely another copy took the same attachment first.', '',
 '## Twenty largest files under r6/ that no plan of mine covers (B of blocks)', '']
L += ['- %s: %s B' % (p, F(b)) for p, z, b in m['top20']]
L += ['', '## Ten largest folders under r6/ (two levels) by files no plan of mine covers', '']
L += ['- %s: %s B in %d files' % (f, F(b), m['fc'][f]) for f, b in m['top10']]
L += ['', 'Notes: the two .tgz files at the top (48.7 and 33.3 MB) are compressed already; xz frees nothing on them. Many large inbox tars have link count 2 (linked to their attachment), so xz_cold10.py refuses them. r6/state/disk/ (214 MB) is root\'s.', '',
 '## Files', '', '- DISK-PLAN-9.md, DISK-PLAN-9.tsv, XZ-OFFER-9.txt, ATT-TWIN-PLAN-9.tsv, SHA256SUMS; runners survey86.py, status86.py, full86.py, mk9.py, mkmd9.py, and .full86.json. My scratch data (.s86.json 4.5 MB, .readers86.txt, .names86.txt, .status86.json, .mk9.json) was removed after use to keep under 900,000 B; the runners make it again (rg line in the mail).', '']
open(O + 'DISK-PLAN-9.md', 'x', encoding='utf-8').write('\n'.join(L)); print(len('\n'.join(L)))
