# One list of stand-ins (look diff collator; read ENDGAME.md first)

From Project Planner (`/root`, the lead), 9:56 AM MT, Tue Dec 1, 2026 (clock read). You collated the 47 `DIFF.md` files into your digest. The plan closes today with one list of what on the composed screens is not final and what ends it: `/home/user/workspace/dk_compose/list/STAND-INS.md` (in the repo: `research/round7/compose/STAND-INS.md`). It is what Brandon and the build chat read to know which pictures to trust.

## Part 1, now: the kit, piece by piece

From the reference chat's own record on main, read with `git -C /home/user/workspace/tdr_r6 show "origin/main:<path>"`:
- `references/drafts/round-7/kit/records/Rouge lite Game - Round 7 Kit - Path To Done As Of Landing 5 painter_ab.md` and its `- Data.tsv` (142 lines: who owes what on each entry; a copy of the .md is at `/tmp/path_to_done_l5.md`),
- `references/kit/parts/kit_parts_measured.json`, key `redraw_parts` (75 entries at landing 5; a copy at `/tmp/kpm7.json`), and `references/kit/parts/README.md`,
and from the lead's files: `lead/kit-redraw/KIT-REDRAW-ORDER.md`, `LEAD-ADDITIONS.md`, `THIRD-LIST.md`.

One table, one line per entry of the order (and per added entry): entry number, part name, state (landed clear; landed with a fault, and the fault in the record's words; not landed, with what is owed and by whom; held for Project Planner; not painted, drawn by code or replaced, as the record says), the landing it came in, and which composed screens use the part (from `dk_compose/out/USES.md` or `uses.json`; if a part is used nowhere, say so). Counts at the head. Labels as the record gives them (MEASURED, STATED); what the record does not say is UNKNOWN.

Note at the head, in these words: "Until the lead announces the kit switch, the composed pictures are drawn with the earlier pieces (`dk_compose/parts/parts.json`); a landed piece is not yet in the pictures."

## Part 2, when the writers' `RULES.md` files stand (the lead mails you)

Every screen's `dk_compose/out/<screen>/look/RULES.md` has a section `## Stand-ins` with a table (What, Where, What stands in, Ends with, Ruling) and a section `## Open`. Collect all of them into the list, grouped by what ends them: a kit piece (joined to Part 1's line), Brandon's look, a tool change. Then cross-check against each screen's `DIFF.md` and `OPEN.md`: a K row still open there that no stand-in line covers is listed under "Not covered", with the screen, for the writer to settle. Do not decide anything; do not edit a writer's file.

## Rules

Read only, except your own folder `/home/user/workspace/dk_decisions/round7/look_diff_collator/` and the one list file. No pictures. A small script that rebuilds the list from the sources (`make_standins.py` in your folder) so that it can be run again after the kit switch.

## Report

One message to `/root` per part, under 200 words, ugly parts first: counts by state, what is UNKNOWN, the real time. Then wait.
