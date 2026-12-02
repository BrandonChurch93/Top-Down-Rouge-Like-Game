# CHECK: land_cards_integrator_b (lands 5 to 8)

By /root/edit_checker_land_cards for Project Planner. Written 10:06 PM MT, Mon Nov 30, 2026 (clock read). I changed nothing in the plan, in the integrator's folder or in the lead's. Line numbers are the base copy's (origin/main e5c94123, my copy in `/tmp/edit_checker_land_cards/base`).

Counts: 39 edits. OK 39, WRONG 0, DOUBT 0, MISSED 0. FOR-OTHERS: 11 lines, 9 taken up by an edit, 2 ORPHAN (one real: `references/SHEETS-PLAN.md` line 2054; one by the letter only: the section 4.7 line, which owes nothing; see part 7).

## 1. Script (MEASURED)

| Run | Exit code | What it printed |
|---|---|---|
| `python3 apply.py --root <work> --check-only` on a fresh copy | 0 | "CHECK ONLY: nothing was changed. 39 edits in 4 files pass the check"; no file changed |
| `python3 apply.py --root <work>` | 0 | LA5 12, LA6 9, LA7 12, LA8 6 applied; line counts stay 244, 243, 271, 278; "DONE: 39 edits in 4 files" |
| The same, a second time | 0 | "NOTHING TO DO: all 39 edits are already in place in 4 files. Nothing was changed"; no file changed |

- MEASURED: after the run only the four cards LA5 to LA8 differ between base and work. `BOSS-CARD-FORMAT.md` is untouched (83 lines).
- MEASURED: applying `edits.json` by hand to the base gives the same four files, byte for byte, as the script gives.
- STATED: READING.md does not say the script needs another script first.
- MEASURED: my runs wrote nothing in the integrator's folder. md5 the same before and after: `apply.py` 446fd51447fb28b0df62257e9f0664b3, `edits.json` 770dabdf8364bf0082e04239d2a49360, `EDITS.md` c1c5acbab32c85bdac7a9927b643db8c. I did not use `--dump`.

## 2. Every edit

MEASURED for all 39: the `old` string stands exactly once in the base file, at the line READING.md and the ruling name. The ruling file read is `lead/g23/RULING-WIDTHS.md` (LR471) unless said; "A9" is answer A9 in `lead/integrate2/LEAD-ANSWERS.md` (6:15 PM MT).

| Edit ids | Place | Ruling or answer read | Verdict |
|---|---|---|---|
| LB01 | LA5 28 | LR471 (8) point 4 (line 168): letter for letter, `ettin.chunk.dist_L` = 3.5 L | OK |
| LB02, LB03, LB04, LB05 | LA5 51 | LR471 (4) (line 78): "one gap of 2 neighbouring empty slots", "the gap", "one clear gap", "neighbouring slots left empty as the one gap". LB05 also strikes "centred on the rider": A9 point 2 (the reason of A1 point 1) says it stands | OK |
| LB13, LB14 | LA6 51 | LR471 (4) (line 78), the same words. LB14 also strikes "centred on the rider": A9 point 2 | OK |
| LB26, LB35 | LA7 78, LA8 81 | LR471 (4) (line 78), the same words | OK |
| LB06, LB07 | LA5 76 | LR471 (6) point 3 (line 135): "the centre is the boss's own, not the rider's way out" | OK |
| LB15, LB16 | LA6 76 | LR471 (6) point 3 (line 135). LB16 is the line's second "centre safe"; the ruling names one. A9 point 1 says all stand | OK |
| LB17 | LA6 76 | Self-worded ("while the centre stays safe for him" changed). A9 point 3 says it stands | OK |
| LB08 | LA5 80 | LR471 (8) point 5 (line 169): "a solid cluster 1.0 L across". A9 point 4 | OK |
| LB09 | LA5 83 | LR471 (8) point 5: the ruled clause letter for letter, joined with "; never". The ruling's line number was corrected to 83 (A9 point 6) | OK |
| LB10, LB11, LB12 | LA5 129 | LR471 (5) (line 109): 2 L becomes 2.1 L in the gap and aisle words | OK |
| LB18, LB19, LB20, LB21 | LA6 129 | LR471 (5) (line 109), the same | OK |
| LB27, LB36 | LA7 162, LA8 167 | LR471 (5) (line 109), the same | OK |
| LB22, LB23, LB24 | LA7 53 | LR471 (9) point 1 (lines 174 to 176): letter for letter (`boggart.lee_width_L` = 2.1 L, 0.3 L, 1.16 L). LB23 adds the join "; the strip" | OK |
| LB25, LB33 | LA7 56, LA7 265 | LR471 (9) point 1 (lines 174 to 176), letter for letter | OK |
| LB32 | LA7 257 | LR471 (9) point 1 (line 177): the picture is laid at the new width; the card says "(the strip laid 2.1 L wide, LR471 (9) point 1)" | OK |
| LB28, LB29 | LA7 165, LA7 166 | LR471 (9) point 3 (line 180): letter for letter, but "(B 128 is off for that time)" is written "(the soft shove of the bosses file's section 1, No instant kills, is off for that time)". A9 point 3 says it stands. MEASURED: `ENEMIES-bosses.md` line 51 is "## 1. The rules of a boss fight", line 121 "### No instant kills", line 128 holds the soft shove, so the words point at the right place | OK |
| LB30 | LA7 199 | LR467 (6) and (8) (`RULING-MARKS-WHO.md` lines 44 and 56): "authored attack", "full wind-up after the step, with a mark only where MW1 gives one". A9 point 3 | OK |
| LB31 | LA7 241 | LR471 (6) point 2 (line 129): the kit's new G4 words. The ruling does not name this line; A9 point 3 says it is right to change | OK |
| LB34 | LA8 52 | LR471 (9) point 5 (line 182): "(a gap is 2.1 L wide from 3.07 L from its feet" | OK |
| LB37 | LA8 170 | LR471 (9) point 4 (line 181): `hierarch.post_offset_L` = 0.75 L | OK |
| LB38 | LA8 171 | LR467 (6), self-worded. A9 point 3 | OK |
| LB39 | LA8 246 | LR471 (9) point 2 (line 178): letter for letter, the citation inside the bracket | OK |

MEASURED on work after the run: no "2 L gap" and no "2 L wide" is left in the rows that LR471 (5) names.

### WRONG

None.

### DOUBT

None.

## 3. READING.md (a)

"Already true" lines, each MEASURED in the base, all true:

- LA6 51: "orange eyes checking the two empty slots" stands.
- No "line of march" anywhere in LA5 to LA8.
- Pose words stand as READING.md says: LA5 76 "Held deep squat in the safe centre" and "hunkers in the safe centre"; LA6 76 "he stands unharmed in the safe centre"; LA7 105 "she sits safe in the middle"; LA8 108 "he kneels safe in the middle". These tell where the boss is, not a way out for the rider.
- The Mark cells of LA7 105 and LA8 108 say nothing of the centre.
- No card calls the strip against a boss safe. Only LA7 has G4 Bulwark Slam (line 241), and LB31 fixes it. The other uses of "safe" on work are LA6 28, 238; LA7 30, 54, 265, 269; LA8 33, 246, as READING.md (c) lists.
- LA5 31, the Never line, stands.
- LA7 269: `herald.stilt_gap_L` = 1.2 stands.
- LA8 171: "only outward" is kept.
- LA7 82: "within 0.5 L of its centre" stands.
- Helper lines that stand are sound: LA5 132 to 137 (the Javelineers' Bolt line is on the boss's own signature card, LR467 (6) second sentence); LA5 160; LA6 57, 126; LA8 117, 204; the giants keep their marks; LA7 227 stands by A9 point 5.

"Not applied", reasons sound:

- P8-A6 / LR473: MEASURED, "elite, a giant" is found 0 times in LA5 to LA8, so there is nothing to change.
- `BOSS-CARD-FORMAT.md`: no edit. MEASURED: it holds no way-out width and no safe-gap number; lines 71 and 79 read as READING.md says.

Left-over numbers (MEASURED on work):

- `boss_safe_gap_L` stands only at LA7 53 (beside 2.1 L) and LA8 52 (no number).
- `EscapeGap` stands only at LA8 246 (2.1 L, 1.63 L).
- No "1.25" anywhere.
- Every "1.5 L" and "1.50 L" matches READING.md's list exactly: LA5 28, 37, 76 (twice), 108, 128 (twice); LA6 76 (three times), 128 (twice); LA7 36 (three times), 53; LA8 171. None is a way-out width.
- The count of ruling lines matches the lead's.

One small slip in READING.md, not an edit fault: its foot line "Bare 1.5 with no L, all times: LA5 28 and 239, LA7 54, 55, 81, 265, 266" is not complete. MEASURED: a bare 1.5 (seconds, or a `_s` setting) also stands at LA5 29, 30, 75, 100, 103, 132, 133, 134, 137, 155, 243; LA6 75, 81, 82, 100, 103, 154, 159, 160, 240, 243; and LA8 276 (`hierarch.inside_L` = 1.5, which READING.md does name elsewhere). None is a way-out width. The task asked only for the "1.5 L" list, and that list is complete.

MISSED: none.

## 4. READING.md (b), the self-worded sentences

All eight OK.

| No. | Edit | What it is | Verdict |
|---|---|---|---|
| 1 | LB17 | LA6 76, the centre no longer called safe for the rider | OK, A9 point 3 |
| 2 | LB23 | LA7 53, the join "; the strip" | OK, A9 point 1 |
| 3 | LB29 | LA7 166, "the soft shove of the bosses file's section 1, No instant kills" for "B 128" | OK, A9 point 3 |
| 4 | LB30 | LA7 199, "authored attack" and the wind-up words | OK, A9 point 3 |
| 5 | LB31 | LA7 241, the kit's new G4 words | OK, A9 point 3 |
| 6 | LB32 | LA7 257, the strip laid 2.1 L wide | OK, A9 point 1 |
| 7 | LB38 | LA8 171, the helpers' words after LR467 (6) | OK, A9 point 3 |
| 8 | (placing) | Where each citation sits; eight edits lean on a citation in the same line | OK, A9 point 1 |

## 5. Later governs

- A9 (6:15 PM MT) is the latest word and confirms all 39 edits.
- LR471 (8) point 5 named a wrong line; A9 point 6 corrects it to LA5 83, and LB09 sits there.
- A1 point 1 (the reason for striking "centred on the rider") is carried to LB05 and LB14 by A9 point 2.
- I found no edit that follows an earlier wording against a later one.

## 6. Style in every `new` (MEASURED by script and by reading)

- No em dash. Neither banned word. No clock time written.
- The counts of MEASURED, STATED, UNKNOWN and PROPOSAL are the same in every `old` and its `new`: no label is lost or added.
- No short ruling names (WD, MW) in the cards; the citations read LR471 and LR467.
- No quote of Brandon's in any `new`, so there is nothing to check letter for letter.
- No lead decision is newly stated in a way that needs "PROPOSAL of Project Planner".
- A note, not a break: 8 edits carry no citation of their own (LB03, LB04, LB11, LB17, LB19, LB20, LB22, LB24). Each sits in a line that carries the citation through another edit. `COMMON.md` line 36 allows it ("One citation per changed sentence is enough"); READING.md (b) 8 says so and A9 point 1 lets them stand.
- Mark cells cite in backticks (`LR471 (4)`), as the cells' own `LR105` does.

No style break.

## 7. FOR-OTHERS.md, line by line (MEASURED: search of the fourteen `edits.json` and the lead sweep's)

| Line | Who took it up |
|---|---|
| `BALANCE.md` line 1234, `boggart.lee_width_L` 2.1 L | feel_integrator B14 (also in B09) |
| `BALANCE.md` new row `ettin.chunk.dist_L` 3.5 L | feel_integrator B13 (also in B09) |
| `BALANCE.md` new row `hierarch.post_offset_L` 0.75 L | feel_integrator B15 (also in B09) |
| B 349 and 353, M4 Bolt Wall | boss_kit_integrator BK06, BK07, BK08 |
| B 522, W4 Muster Line | boss_kit_integrator BK13 |
| B 397 and 401, Bo3 Powder Ring | boss_kit_integrator BK09, BK10 |
| B 659, G4 Bulwark Slam | boss_kit_integrator BK17 |
| Section 4.7 and the Fae Glamour words in `ENEMIES-bosses.md` | ORPHAN by the letter; nothing is owed (see below) |
| Beh 598 | regulars_integrator GF1 |
| `BALANCE-feel.md` line 367, PR20-3 | feel_integrator F10 |
| `references/SHEETS-PLAN.md` line 2054, `PR18-1` | ORPHAN (see below) |

The two ORPHAN lines:

- `references/SHEETS-PLAN.md` line 2054. A real one. MEASURED: the base line reads "- `PR18-1`: Planted spiral stone and its ivory-edged lee strip." None of sheets_plan_integrator's 11 edits and none of the lead sweep's 9 (LS01 to LS09) holds "PR18-1" or "lee strip"; a search of sheets_plan_integrator's .md files and of `lead/FIXES-FILE-NOTES.md` found nothing either. STATED: A9 point 7 named this line the sheets plan integrator's. The other half of the line, telling the reference chat, is carried: `lead/mail/TO-REF-CHAT-1646-widths-changed-cards.md` line 12 says the lee strip is 2.1 L wide. So after the merge LA7 257 (LB32) says the picture is laid 2.1 L wide and the sheets plan's own line does not say a width.
- Section 4.7 and the Fae Glamour words. No edit in any `edits.json` touches the bosses file's Glamour words or the sentence "The mark is always the truth". MEASURED: the base `ENEMIES-bosses.md` holds no "marked attack" or "marked carrier" words, so LR467 (8) has nothing to change there; its Fae Glamour words are carried in the files that do hold them, by regulars_integrator G1, G2 and GL8 (`ENEMIES-behaviours.md`) and elites_integrator R37 (`ENEMIES-rosters.md`). The integrator's line is conditional ("if the kit's sentence changes, LA7 5 must follow it"); the kit's sentence does not change, so LA7 5 stays true and nothing is owed. A side finding, outside this integrator's list: MEASURED, the base `ENEMIES-elites.md` line 439 (the Huntsman) says "before his first marked attack", and no edit in any `edits.json` changes those words there (elites_integrator E58 touches the Huntsman's line in another place, for LR471 (13) point 3). UNKNOWN: whether LR467 (8) is meant to reach that line; that is for the elites checker and the lead.

## What I did not do

- I did not judge whether any ruling is wise, and did no research.
- I did not search the whole repo; I read only the four cards, `BOSS-CARD-FORMAT.md`, the named lines of the other plan files, the rulings, the answers and the `edits.json` files.
- I did not check the other integrators' edits for rightness; for FOR-OTHERS I only looked for who took each line up.
- I made no pictures and changed no file outside my folder and `/tmp/edit_checker_land_cards/`.
