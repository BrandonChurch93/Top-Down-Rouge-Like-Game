# R27B second check

MEASURED at 2026-12-02 17:05:42 MST; 1360683008 B free on / at start. Independent read-only checker, no stage/DRYRUN, Git, link creation or edits to the plan.

## MEASURED

- Frozen inputs matched size and full SHA-256 both before and after the check: STAGE-PLAN-R27B.md 280889 B, 0de34f5822586893a6db2ea40f558ec0b1c6091a1acb07919a6de9828b8ab805; LINKS-R27B.tsv 50694 B, 7c7c4f41f11509008238c1a2ef3c64940a0727ba998b4b29dc28622aff0ccf11.
- Parsed 643 records, 11192781 B planned: 331 existing prior links, 78 direct sources, 234 proposed links. Joined by the plan's Sources appendix and checked each proposed link mapping against the plan.
- Originals: 642 match. Across original and stage paths, 1 byte/sha discrepancy, 0 unexpected missing source or alias, 0 inode mismatch. 331 existing aliases match the frozen bytes. 234 proposed aliases are absent as planned; the TSV lists each individually. These are not source losses.
- Plan line 28, r6/state/status_dec2l_to_brandon.md: planned 11628 B / d1cc535464ff1f69643b098e3bb517d58cca61da6659c39ef2d8374f1829518f; current 12662 B / f7e1606fb07cef577aac7aa0d33040a12259eade478cc9788de034c37a616006. NOT an exact frozen prefix; plan source clock Dec 02 04:40:32 PM; current modification 2026-12-02 16:49:52 MST. MEASURED: frozen bytes match r6/state/status_dec2l_to_brandon.md_VOID-says-seven-compactions-were-eight-not-sent. Ongoing append not established.
- Checked staging paths, destination names and original names as strings: 0 flagged field occurrences for seat, score, root_view, root_only, QUAL- (case-insensitive); 0 duplicate/case-only collision member occurrences. These tests are within this plan separately for destinations, aliases and originals, not against main.
- Credential screen: 643 text versions scanned, 0 candidate file/line coordinates. 0 planned rows skipped by the restricted-path rule. No credential values or matching text are reported. This is a pattern screen, not proof of absence.

## STATED

- PAB86 Job 1 hand-in (r6/kit/redraw/inbox/x_mail_dec2/MAIL-0445PM-painter_ab-PAB86-JOB1-handin.txt), lines 19–32: freeze at 16:43:37 MST, with root to make the proposed aliases before any dry run. Line 34 flags one failed inventory for listing game/ paths. The actual text scan found references in all four inventories.
- The current status, r6/state/status_dec2l_to_brandon.md:26, states the earlier text said seven rather than eight compactions, was corrected after the 16:44 MST reread, and was not sent. This agrees with the frozen digest recovered from the void copy. This is a replacement, not a byte-for-byte append.

## UNKNOWN

- No check can rule out unfamiliar, split, encoded, low-entropy or unlabeled secrets. No credentials were exercised and no restricted referenced contents were inspected. Whether the corrected status will change again, and the eventual link/landing state, are not established. No count is an approval.

## Drop from this freeze

- Plan line 28, Rouge lite Game - Round 7 Kit - Root Status Dec 2l To Brandon root.md: original no longer matches frozen bytes; use a separately verified corrected record in a fresh plan, not the void copy.
- Plan line 606, Rouge lite Game - Round 7 Kit - Phase 24 painter_ab PAB85 DISK-PLAN-8_NOT-PROVED-B-kept-mail-look-briefs.tsv: unproved inventory contains game/ path references (112 lines reference it; first line 363; field counts {6: 111, 2: 1}).
- Plan line 607, Rouge lite Game - Round 7 Kit - Phase 24 painter_ab PAB85 DISK-PLAN-8_NOT-PROVED-B-overlaps-C.tsv: unproved inventory contains game/ path references (112 lines reference it; first line 363; field counts {6: 111, 2: 1}).
- Plan line 608, Rouge lite Game - Round 7 Kit - Phase 24 painter_ab PAB85 DISK-PLAN-8_NOT-PROVED-C-proof-said-main-read.tsv: unproved inventory contains game/ path references (112 lines reference it; first line 363; field counts {6: 111, 2: 1}).
- Plan line 609, Rouge lite Game - Round 7 Kit - Phase 24 painter_ab PAB85 DISK-PLAN-8_NOT-PROVED-rg-globs-let-game-in.tsv: unproved inventory contains game/ path references (100 lines reference it; first line 276; field counts {9: 25, 2: 1, 6: 74}).

The absent proposed aliases are operational prerequisites, not additional recommended drops. After dropping the 5 rows above, 638 rows account for 10328679 planned bytes; regenerate the plan and link list before staging.

Reproduce the read-only check with `python3 -B r6/marks/out/pcd65/r27b_second_check.py`. The TSV includes every expected missing alias. `--write` is for first-time report generation only; it refuses to overwrite.
