# exec'd by stage_plan7r5.py --write (revision 5, PAB46); uses its names: out, summary, S, KIT, HELD, LREAD, B18B, W, R6E, PB3V2, pb3_bytes
f3 = lambda n: format(n, ',')
sm = summary
copies = sm['mem_bytes'] + sm['changed_bytes']
worst = copies + sm['now_bytes']
R4_WORST = 149305608
L = ['# STAGE-PLAN-7 revision 5: landing 23 (PAB46)', '',
     'Built by painter_ab for root, %s. Plan only: painter_ab staged nothing, wrote nothing under game/, ran no Git and read nothing under game/. '
     'Tree facts come from root\'s listing r6/state/head_tree_0edb751.txt (git ls-tree -r HEAD at 0edb751, sha256 272ebe29...). '
     'Every repo path below is in one of the four folders gitland7 lands. Built by r6/kit/out/pab46/stage_plan7r5.py (with write_plan7r5.py), '
     'which reads revision 4 as its base. Revision 4 is kept beside this file as STAGE-PLAN-7.rev4.md and .tsv (sha256 439e315a... and b453b372...); revision 3 is kept as .rev3.' % sm['stamp'], '',
     'Nothing here is Brandon\'s rule. The marks "held" and "after painter_cd reads" are root\'s working picks of PAB46, not approvals.', '',
     '## What changed from revision 4 (MEASURED)', '',
     '- Block 1 places r6/kit/out/pab44/LANDED.b18b.proposed.json (sha256 %s, 406,810 B) as references/drafts/round-6/LANDED.json, after painter_cd reads LANDED.b18b. LANDED.b18 (79357a12...) is kept and is not placed: it has no row now.' % B18B,
     '- Its three companions are new rows: make_landed_b18b.py, LANDED.b18b-differences.tsv and LANDED.b18b-proof.json. The three LANDED.b18 companions stay, now marked "%s", because b18b is made from b18.' % LREAD,
     '- The note "Two records disagree" of revision 4 is gone. Why: LANDED.b18b gives the four UI86 plate 1 take 2 entries "evidenceOnly": true, so LANDED.json and the review page (pick 120) now say the same for take 2 (4 differences from b18, r6/kit/out/pab44/LANDED.b18b-differences.tsv).',
     '- New rows filed after revision 4 was built (6:52 PM MT): %d files, %s B. Of these, %d files (%s B) land now and %d files (%s B) are held.' % (
         sm['new'], f3(sm['new_bytes']), sm['new_now'], f3(sm['new_now_bytes']), sm['held_new'], f3(sm['held_new_bytes'])),
     '- Revision 4 rows re-measured: %d sources changed bytes since revision 4.' % len(sm['changed_since_rev4']),
     '',
     '## Totals (MEASURED)', '',
     '- Rows in the plan: %d file rows, plus 1 folder row (block 17, held).' % sm['rows'],
     '- Land now: %d files, %s B. Of these, %d are stage7 kit rows; the other %d are for place_plan7.' % (sm['now'], f3(sm['now_bytes']), sm['stage7'], sm['now'] - sm['stage7']),
     '- Hard links (cost 0 on disk): %d files, %s B.' % (sm['links'], f3(sm['link_bytes'])),
     '- Copies from memory (they cost disk): %d files, %s B. They are the UI86 take 3 plates and records (/dev/shm/kba_b1), the five sheets for Project Planner, and new in revision 5 the M4 plate (/dev/shm/pef_m4), the two E3 plates (/dev/shm/pef_e3) and the three C1 text files (/dev/shm/pab42b/c1). These live only in memory: if memory is cleared before landing they are lost.' % (sm['mem'], f3(sm['mem_bytes'])),
     '- Changed landed files (always copies): %d files, %s B: LANDED.json (from LANDED.b18b) and ROOT-PICKS-R7.md.' % (sm['changed'], f3(sm['changed_bytes'])),
     '- Worst-case disk need at landing: %s B (revision 4: %s B). That is %s B of copies, plus git objects up to all %s B of new bytes (less once compressed). If every link were a copy instead: %s B.' % (
         f3(worst), f3(R4_WORST), f3(copies), f3(sm['now_bytes']), f3(2 * sm['now_bytes'])),
     '- If the held rows later land too, add up to %s B of git objects (they are links, not copies).' % f3(sm['held_bytes']),
     '- Free on / at %s: %s B. That is under both floors before any landing: stage7 1,450 MiB (1,520,435,200 B) and gitland7 1,500,000,000 B. Root is making room (STATED, PAB46).' % (sm['stamp'], f3(sm['free'])),
     '- Held (planned and sized, not placed): %d rows, %s B. These are the four files of x_ldb_PB2_queueB and the folder x_ldb_PB3_queueB_v2 (%s B, du -sb only, not opened), as in revision 4, and new in revision 5 the %d files of block 23.' % (sm['held'], f3(sm['held_bytes']), f3(pb3_bytes), sm['held_new']),
     '- Name clashes: %d, inside the plan and against every path of HEAD 0edb751, letter case ignored.' % sm['clashes'],
     '- Rows whose bytes are already at their repo path: %d. Rows whose bytes are already in the tree under another path: %d (state column).' % (sm['not_rows'], sm['same_elsewhere']),
     '- File names repeated inside the plan: only the two reader names ANSWER-FORM.txt and QUESTION.txt, as in revision 4 (packet files keep their names). House rule 12: %d new files named SHA256SUMS or SHA256SUMS.txt take their group name in front (for example "B8-read SHA256SUMS.txt"); files of r6/marks/out/pb3_matte_read take their reader and sub-folder in front (for example "painter_cd own c1 REGISTER.tsv").' % len(sm['renamed']),
     '- Hard links: %d sources have a link count above 1. They are listed at the end for root, who checks each inode against the tree.' % sm['multi'],
     '- Word counts (count only: "Card" plus a digit, "planted", "control card"): %d text sources have hits (revision 4 rows included); new rows with hits: %d. The word "key" (whole word, count only) appears in %d new text sources. Counts per row are in the tsv columns pab28_count and key_count. Blind sources were not counted. Whether any row is held for its words is root\'s call.' % (
         len(sm['cards']), sum(1 for o in out if o['new'] and o['cards'] not in ('', '0')), len(sm['keys'])),
     '',
     '## Held in revision 5 (reading open; root\'s list, PAB46)', '',
     '- W5-r3, being checked: r6/marks/inbox/x_hbb_W5r3/ (9 files, 6,448,771 B; the picture is filed in two parts, .png.part00 and .part01, and lands as filed).',
     '- E3-r2, being checked: r6/tools/mark_paint7_e3r2.py (99,343 B) and r6/out/pef_e3r2/ (6 files, 83,478 B).',
     '- painter_ef\'s 13 decided mask sets: r6/marks/out/pb3_matte_read/painter_ef/decided/ (38 files with the _d2 files and the DECIDED tables; __pycache__ left out). The rest of pb3_matte_read (both readers) lands in block 20.',
     '- LDB-PAINT-1 stills, no second hand yet: r6/marks/inbox/x_ldb_PAINT1_b1/ (15,848,795 B) and x_ldb_PAINT1_b2a/ (6,024,111 B).',
     '',
     '## Notes (STATED or root to say)', '',
     '- Carried from revision 4: the T5c forms note, the UI86 take 3 note, the files left out (phone screenshots, root_only folders, r6/marks/out/pcd21/, D1_proof) and the blind packets planned by hash only. See STAGE-PLAN-7.rev4.md.',
     '- x_hba_E3_check and x_kba_FINAL_check were revision 4 rows. Their files are unchanged; only the two new files of x_hba_E3_check (E3C-line10-line5.json and .log) are new rows. x_kba_FINAL_check has no new file.',
     '- x_ldb_AT23_4_v2 lands in block 18, as root listed it. The LDB brief says these masks go to a second hand before anything uses them; painter_cd\'s AT23-4-v2-READ is in block 20. Root to say whether it is held.',
     '- Not planned, root to say: r6/marks/inbox/x_ldb_PAINT1_b2b/ and x_ldb_PAINT1_b3/ (filed 8:00 PM MT, after root\'s list); the recipes/ and src/ copies in /dev/shm/pef_e3 (inputs of the E3 plates); painter_ab\'s own r6/kit/out/pab46/.',
     '- r6/kit/out/pab45/build19.py lands as a record only; PAB46 A found its List B duplicate-id flaw and build19b replaces it.',
     '- The C1 blind text was planned by path, size and sha256 only. r6/marks/root_only/ was not opened.',
     '- This plan\'s own .md and .tsv: root adds them at landing time, as before.', '']
blocks = []
for o in out:
    if o['block'] not in blocks:
        blocks.append(o['block'])
key = lambda b: (int(b.split()[0]) if b.split()[0].isdigit() else 99, b)
for b in sorted(blocks, key=key):
    rows = [o for o in out if o['block'] == b]
    st7 = [o for o in rows if o['by'] == 'stage7']
    hand = [o for o in rows if o['by'] != 'stage7']
    for kind in ('records', 'readings', 'proofs', 'raw'):
        k = [o for o in st7 if o['repo'].startswith(KIT + '/' + kind + '/')]
        if not k:
            continue
        L += ['## %s (%d rows, stage7) -> references/drafts/round-7/kit/%s/' % (b, len(k), kind), '',
              '| repo name | sha256 | bytes | px | present path under r6/kit/ |', '|---|---|---|---|---|']
        L += ['| %s | `%s` | %s | %s | `%s` |' % (os.path.basename(o['repo']), o['sha256'], f3(o['bytes']), o['px'], o['src'][len('r6/kit/'):]) for o in k]
        L += ['']
    if hand:
        held_b = any(o['by'] == 'held' for o in hand)
        pb3row = any(o['mark'] == HELD for o in hand)
        L += ['## %s (%d rows, %s)' % (b, len(hand) + (1 if pb3row else 0), ('HELD: lands with phase 24, not placed in landing 23' if pb3row else 'HELD: reading open, planned and sized, not placed') if held_b else 'placed by place_plan7, not stage7'), '',
              '| source path | repo path | bytes | sha256 | links | state | mark | note |', '|---|---|---|---|---|---|---|---|']
        L += ['| `%s` | `%s` | %s | `%s` | %d | %s | %s | %s |' % (o['src'], o['repo'], f3(o['bytes']), o['sha256'], o['nlink'], o['state'] + (' ' + o['clash'] if o['clash'] else ''),
                                                              o['mark'] or '-', o['note'] or '-') for o in hand]
        if pb3row:
            L += ['| `r6/marks/inbox/x_ldb_PB3_queueB_v2/` (folder, not opened) | `%s/PB3-queueB-v2/` | %s | - | - | folder, sized by du -sb | %s | the corrected mattes of the second try and six inspection sheets (STATED by root); the reading is open |' % (R6E, f3(pb3_bytes), HELD)]
        L += ['']
L += ['## Sources with a link count above 1 (root checks the inode against the tree)', '', '| source path | links |', '|---|---|']
L += ['| `%s` | %d |' % (o['src'], o['nlink']) for o in out if o['nlink'] > 1]
L += ['', '## Commands for root, in order', '',
      'painter_ab ran none of these, because each reads game/. Root runs the dry runs, then the real ones.', '',
      '1. `DRYRUN=1 PLAN=r6/kit/STAGE-PLAN-7.md python3 r6/kit/tools/stage7.py`, then the same without DRYRUN=1. This links the %d kit rows. stage7 checks the 1,450 MiB floor itself.' % sm['stage7'],
      '2. `PLAN=r6/kit/STAGE-PLAN-7.tsv python3 r6/kit/out/pab46/place_plan7.py` (revision 5; a dry run by default), then the same with `DRYRUN=0`.',
      '   - Block 1 (LANDED.b18b) is refused unless `LANDED_READ=%s` is set, after painter_cd\'s read of LANDED.b18b.' % B18B,
      '   - Held rows are always refused.',
      '3. `DRYRUN=1 r6/tools/gitland7.sh <message file>`, then the same without DRYRUN=1.', '']
open(W + '/r6/kit/STAGE-PLAN-7.md', 'w').write('\n'.join(L) + '\n')
with open(W + '/r6/kit/STAGE-PLAN-7.tsv', 'w') as fh:
    fh.write('plan\tblock\tsource_path\trepo_path\tbytes\tsha256\tlinks\tgit_blob\tstate\tby\tpx\tmark\tnote\tpab28_count\tkey_count\n')
    for o in out:
        fh.write('\t'.join(['7r5', o['block'], o['src'], o['repo'], str(o['bytes']), o['sha256'], str(o['nlink']), o['blob'], o['state'], o['by'], o['px'],
                            o['mark'], o['note'], o['cards'], o['keys']]) + '\n')
    fh.write('\t'.join(['7r5', '17 Held: lands with phase 24', 'r6/marks/inbox/x_ldb_PB3_queueB_v2/', R6E + '/PB3-queueB-v2/', str(pb3_bytes), '-', '-', '-',
                        'folder, sized by du -sb, not opened', 'held', '-', HELD, 'reading open', '', '']) + '\n')
print('wrote', len(out) + 1, 'tsv rows')
