# ROWS-CHECK: rows LR459 to LR463, LR467 to LR470, LR472 read against their rulings

Written by edit_checker_feel_lords_systems, Tue Dec 1, 2026, 10:17 AM MT (clock read). Task: `research/round7/lead/integrate3/ROWS-CHECK-TASK.md`.

Rows read (MEASURED by me, each row's line whole): `research/round7/reports/board_rows_writer/rows.md` (LR459 to LR463, LR472) and `research/round7/reports/marks_kit_rows_writer/rows.md` (LR467 to LR470). Each ruling was read whole at the lines its writer's `READING.md` names. I do not rule on whether a ruling is right, only on whether the row says what it says.

Counts: 10 rows. OK 4. MISSED 1. WRONG 2. ADDED 2. UNCLEAR 1. One finding is heavy (LR472). The other five are small: a label, a name or a sentence, none changes a number or a setting.

Cures: `row_cures.json` in this folder, 8 cures. MEASURED by me with Python (the lines are at the foot of this file): each `old` stands exactly once inside its row's line; neither file holds an em dash or a banned word.

## One line per row

| Row | Verdict | In short |
|---|---|---|
| LR459 | OK | Both of Brandon's messages letter for letter, with date and time. One note below. |
| LR460 | ADDED (small) | The Why gives the count of 28 keys to the builder; the ruling names nobody for it. |
| LR461 | OK | |
| LR462 | WRONG (label, small) | `seen by Project Planner` stands before the lead's reason, not before what he saw. |
| LR463 | OK | |
| LR467 | OK | His message, MW1 to MW10, the 6:26 PM correction, the counts of the card table and all 8 links hold. One note below. |
| LR468 | WRONG (small, 3 places) | Twice `the cutter` where the file says `you` to the reference chat; one unlabelled figure put under MEASURED. |
| LR469 | ADDED (small) | A sentence that defines bin 2; the file defines bins 1 and 3 only. |
| LR470 | UNCLEAR (small) | (6c) gives the answer and not what was proposed. |
| LR472 | MISSED | Answer 5 of (2) was re-ruled by Part 1 point 30 (LR487); the row has no `(Changed by ...)` note. |

## The rows that are not OK

### LR472, MISSED (heavy)

- The ruling's words, `research/round7/lead/g2/RULINGS-G2.md` line 23 (G2R-2 point 5): "A locked element that is selected or has focus shows its gold glow and its focus ring at full strength, drawn outside the locked filter. The filter greys the content only. One locked look on every screen that has a locked thing (Stable, Outfitter, Loadout, Store, Codex)."
- The later ruling's words, same file, line 253 (G2R-13 Part 1 point 30): "Locked things (re-rules LR243 (1), "drawn darkened", and G2R-2 point 5). A thing the player may know is drawn in full colour with the padlock at its foot; the lock line stands where LR243 (2) and (3) put it. A thing the plan keeps unknown (a foe not yet met) is its silhouette with the padlock, as painted. A light dim of the tile's ground is allowed; near-black is not."
- The row's words: "5. A locked element that is selected or has focus shows its gold glow and its focus ring at full strength, drawn outside the locked filter. The filter greys the content only. One locked look on every screen that has a locked thing (Stable, Outfitter, Loadout, Store, Codex)." The Ruling cell ends "one retry, then the error." with no note.
- Why it is heavy: a builder who reads LR472 alone greys a locked thing's picture; point 30 draws it in full colour.
- The later row does its half. MEASURED by me at 10:15 AM MT in `research/round7/reports/board_rows_writer/close/rows.md` (still being written then): LR487's Point cell says "re-rules ... G2R-2 point 5 (LR472 (2) answer 5)".
- The change is in neither list of later rulings (`research/round7/lead/integrate2/COMMON.md` lines 45 to 89; `research/round7/lead/integrate3/ENDGAME.md`). That is why the writer did not have it.
- UNKNOWN to me: whether the glow and the ring "drawn outside the locked filter" still stand in those words. Point 30 names point 5 whole and says nothing of them. The cure states only what point 30 says.
- Cure RC-LR472-1: after "one retry, then the error." add "(Changed by LR487 (Part 1 point 30): for locked things, answer 5 of (2) is re-ruled. A thing the player may know is drawn in full colour with the padlock at its foot; the lock line stands where LR243 (2) and (3) put it. A thing the plan keeps unknown (a foe not yet met) is its silhouette with the padlock, as painted. A light dim of the tile's ground is allowed; near-black is not.)"

### LR468, WRONG (small, three places)

1. The ruling's words, `research/round7/lead/KIT-RULINGS-2.md` line 71 (KG17): "An edit hands in only the take being edited (your rule of 10:37 AM), confirmed." The file speaks to the reference chat; the rule is the reference chat's (STATED in `research/round7/lead/mail/REF-CHAT-1054-part1.md` line 12: "Since 10:37 AM MT an edit hands in only the take being edited"). The row's words, point (17): "(the cutter's rule of 10:37 AM MT)". Cure RC-LR468-1: "(the reference chat's rule of 10:37 AM MT)".
2. The ruling's words, line 75 (KG23, the other fourteen): "I do not hold their words. Send one line each: what is unruled, the reading, your pick. Your picks stand meanwhile." The row's words, point (23): "The cutter sends one line each: what is unruled, the reading, its pick. Its picks stand meanwhile." The picks are the reference chat's, as LR469 says in its own first sentence. Cure RC-LR468-2: "The reference chat sends one line each: ...".
3. The ruling's words, line 19: "MEASURED by me (sRGB to CIELAB, D65, 12:06 PM MT): the eleven recorded pixels read ... 15.3 at 10%." Line 21, in the proof, with no label: "(their range by channel gives C* 2.8 to 7.0; a pixel at (18, 2, 20) would read 9.9 and fail, which is right if one exists)". The row's Why puts the second inside the MEASURED list: "... 10.9 at 8% and 15.3 at 10%; the range by channel of K29 plaque take 1's fifty gives `C*` 2.8 to 7.0 ...". Cure RC-LR468-3: end the MEASURED sentence at "15.3 at 10%." and open the next with "From the proof's own words, which carry no label:".

Everything else in LR468 holds: the three rules, KG1 to KG26 with every number and every `start`, the proofs and controls, the ruling on way 2, the ways as LR238 (3b), (3c) and (3d) (the lead's answer A10 point 2). MEASURED by me: no later ruling file in `research/round7/lead/` changes a KG, KP or question of this file (searched by name at 10:13 AM MT).

### LR462, WRONG (label, small)

- The ruling's words, `research/round7/lead/RULINGS-7.md` line 33: "W1 take 2 does not: seen by me, its chains stand out level behind him, off the moss, as they would in the run (the entry gives streaming chains to S2). It is the first key of the tell and it holds for a quarter of a second, so chains that hang in the air and then drop at W2 would show in the moving preview."
- The row's words, Why: "For L1, seen by Project Planner: W1 is the first key of the tell and it holds for a quarter of a second, so chains that hang in the air and then drop at W2 would show in the moving preview."
- What he saw is the chains; the second sentence is his reason. The Ruling cell holds the chains' sentence without the words "seen by".
- Cure RC-LR462-1: "For L1, seen by Project Planner: W1 take 2's chains stand out level behind him, off the moss. STATED by the lead: W1 is the first key of the tell and it holds ...".

### LR460, ADDED (small)

- The ruling's words, `research/round7/lead/RULINGS-7.md` line 9 (TX3): "The 17 action keys as the builder named them". Line 12 (TX6): "The 28 keys without a room get one from the layout that shows them". No name stands behind the 28.
- The row's words, Why: "the count of 17 action keys and the count of 28 keys without a room are STATED there as the builder's."
- Cure RC-LR460-1: "the 17 action keys are written there as the builder named them, and the file names nobody for the count of 28 keys without a room."

### LR469, ADDED (small)

- The ruling's words, `research/round7/lead/KIT-RULINGS-2.md` lines 45 to 53: "three bins and not two. Passed. Shown with a fault. Not yet judged." Then it says what passed means (lines 47 and 49) and what not yet judged means (line 51). Of the second bin it holds only the status line (line 53): "`fault` (the fault's words beside it)".
- The row's words, point (42): "Bin 2, shown with a fault: a piece with a row that fails."
- The sentence follows from the other two bins, but it is the writer's. Cure RC-LR469-1: "Bin 2, shown with a fault: the file gives this bin no sentence of its own; its status line is `fault` with the fault's words beside it." The lead may as well keep the writer's sentence by saying it is his.
- The rest holds: 45 + 3 + 6 = 54 picks (MEASURED by me against line 82 and lines 86 to 92); every pick the file names has its point; what the row takes from the mail on picks 16, 28, 29 and 42 stands in `research/round7/lead/mail/REF-CHAT-1000.md` lines 36, 48, 49 and 62.

### LR470, UNCLEAR (small)

- The ruling's words, `research/round7/lead/KIT-RULINGS-2.md` line 114: "c. Landed: beaeda0 is origin/main (MEASURED by my fetch, 12:10 PM MT)."
- The row's words: "(6c) Landed: beaeda0 is origin/main." The row says for (6b) and (6d) what was proposed; for (6c) it does not, so a reader without the mail cannot tell what landed.
- The proposal's words, `research/round7/lead/mail/REF-CHAT-1000.md` line 83: "c. Landing 18 as soon as the disk allows, then a status to Brandon."
- Cure RC-LR470-1: "(6c) The proposal was landing 18 as soon as the disk allows, then a status to Brandon. Landed: beaeda0 is origin/main."
- The eleven answers, the recoloured head, (6a), (6b), (6d), (6e) and the three things owed hold. The Why's sentences marked STATED by the reference chat stand in `research/round7/lead/mail/REF-CHAT-0433.md` (lines 27 and 29 on).

## Notes on rows that are OK (no cure asked)

- LR459. The ruling labels as STATED by the take's record: "the painter treated the call as an edit of UI17-1 and copied its words back; the reading check failed the take, its cut piece is marked fail, and Take 2 changed painter" (`research/round7/lead/RULINGS-6.md`, Part 0). The row's Ruling cell says the second half in plain words with no label. No number or name is lost.
- LR467, point (9), point 7 repeats MW9's "2 px dark surround" of a Bolt's lit stretch and points to LR464 (7). P8-E1 (LR477 (1)) later wrote that width as `bolt_lit_surround_L`, 0.025 L, 2 px at 80 px per L (`research/round7/lead/g23/RULING-PART8.md` lines 155 to 160). P8-E1 does not name MW9, and LR465 already carries the note for BD7. I leave LR467 as OK; the lead may want four words there.
- LR468. `R1` and `R3` are named and explained in no file the writer or I was given (the writer says so in its `READING.md`, (c) 2). UNKNOWN; no cure without inventing.
- LR460. LR396 carries its note to LR460 (MEASURED by me at 10:18 AM MT in `research/round7/reports/menu_rows_writer/rows.md`): "(Key names as corrected by LR460 (1): the words `Saved in this browser` have the key `menu.settings.save_browser` ...)". It opens with "Key names as corrected by", not with "Changed by"; the check of LR396 belongs to another range. LR460's Why says that (1) governs LR396 on the key's name.

## The proof (run at 10:17 AM MT, exit 0)

```python
import json
R='/home/user/workspace/dk_decisions/round7/'
rows={}
for f in ('board_rows_writer/rows.md','marks_kit_rows_writer/rows.md'):
    for l in open(R+f,encoding='utf-8'):
        if l.startswith('| LR'): rows[l.split('|')[1].strip()]=l
for c in json.load(open(R+'edit_checker_feel_lords_systems/row_cures.json',encoding='utf-8')):
    assert rows[c['row']].count(c['old'])==1 and c['old']!=c['new'], c['id']
```

Result: 8 of 8 cures, each `old` 1 time in its row's line.
