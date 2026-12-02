# CHECK of /root/feel_integrator (34 edits)

By /root/edit_checker_feel_lords_systems. Written 9:58 PM Mountain Time, Mon Nov 30, 2026. I changed nothing. MEASURED = I ran or counted it. STATED = I read it. Line numbers are base lines.

Counts: OK 33, WRONG 1 (one clause of F06), DOUBT 0, MISSED 0, ORPHAN 0.

## 1. Script (MEASURED)

Run from a copy of `apply.py` in `/tmp`, on a fresh `work` copy of `base`.

| Run | Exit code | What it printed or did |
|---|---|---|
| `--check-only` | 0 | Changed no file. |
| apply | 0 | `BALANCE-feel.md` 12 edits (540 to 570 lines), `model/check_feel.py` 4 (530 to 534), `BALANCE.md` 16 (1333 to 1344), `BALANCE-weapons.md` 2 (1633 to 1633). `Done: 34 edits applied in 4 files`. |
| second apply | 0 | `Nothing to do`; no file changed. |

- The `edits.json` the script writes is byte for byte the integrator's own.
- READING.md names no other script that must run first.
- On the work copy: appendix rows 190 to 194; Section 8 rows 99 to 113; `check_feel.py` compiles. Run without the pictures (I fetch none) it exits 1 with only the five `Art file missing` lines, and prints `113 Section 8 settings`, `ClearancePad floor (LR333 point 4): 0.150 L >= 0.125 L -> PASS` and `4.95 L >= 3.12 L (2.10 safe gap + 2x0.51) -> PASS`. READING's `exit 0` is with the pictures; I did not repeat that (UNKNOWN to me, STATED by the integrator).
- No `EscapeGap` beside 1.25 and no `boss_safe_gap_L` beside 1.5 or 1.50 is left in the four files.

## 2. Every edit

| Edits | Verdict |
|---|---|
| F01, F02, F03, F04, F05, F07, F08, F09, F10, F11, F12 | OK |
| C01, C02, C03, C04 | OK |
| B01, B02, B03, B04, B05, B06, B07, B08, B09, B10, B11, B12, B13, B14, B15, B16 | OK |
| W01, W02 | OK |
| F06 | WRONG, one clause |

### WRONG

- F06 (`BALANCE-feel.md`, the new block `The shot in flight`). The edit writes: `With highlight_enemy_attacks on, the dark rim doubles to 0.062 L, as a mark's does.` The ruling no longer says the last four words: `research/g23/RULING-PART8.md` line 81 was corrected at 7:15 PM MT, Nov 30 (a mark's dark edge does not double; the value 0.062 L stands), and LEAD-ANSWERS A19 point 2 says so. The integrator was brought up only to A15 (6:28 PM MT), so the clause is the ruling's old wording, not a slip of its own. Cure: drop `, as a mark's does`. The rest of F06 (points 1 to 8 and every value) matches the ruling. F12's row for `shot_rim_dark_L` does not carry the clause and is right. The mark settings integrator's E03 says the same doubling without the clause.

### Notes on OK edits (none is a fault)

- F02 puts `(LR467 (2))` right after `which has no ground mark`. That fact is LR467 (1); (2) is the wind-up as the warning. The sentence as a whole is true to both.
- F05 and F11 cite LR458 only, in the exact words LR471 (10) gives; A15 lets all stand.
- F06 point 8 drops the quotation marks round the card's words. READING (b) says why (double marks are kept for Brandon's words). Sound.
- F06 leaves out the ruling's reasons and its fall-back order. The task did not ask for them.
- B09's `194` is in neither `old` nor the ruling. READING (c) explains it as 190 + 4. MEASURED: 190 rows before, 194 after. The sum is right. A15 point 3: it stands.
- B11 to B15 carry no citation in the cell. A15 point 4 rules that.

## 3. READING (a)

`Already true` lines, checked in base:

- Feel 361 says `No danger or collider`: true.
- Feel 370 gives the 3.00 by 3.00 opening: true.
- Feel 355 no change: sound (LR471 (12) point 7).
- `ev_ring_gap_L` at balance 324 and 971 stays: true, it is the event's ring, not the Warlord's.

`Not applied` and `stands` reasons:

- LR333 point 12 not applied: sound, LR458 and LR471 are later and govern.
- Feel 105, 127, 116, 87, 188, 383; balance 186 to 197 and 1306; `BALANCE-build.md` 94 and 108; `weapon_mark_colour_rule`: each speaks of bosses, lords, events or marks in general. Sound.
- Feel 288 and 290, the 25 keys, no rows for the dash settings or the LR477 names: ruled by A15 points 6, 7 and 8.

MISSED: none found.

One line READING does not list, for the lead to glance at: `BALANCE-build.md` line 39 says a build pulls away from a sprint `but not from a closed lane or a marked reach attack`. It names no regular's close strike or shot, so I read it as marks in general and it stands. No other line in the plan uses the words `reach attack` (MEASURED by search of my copy).

## 4. READING (b)

Every sentence the integrator worded itself was read against the ruling's sense. All OK. The one clause that is not OK is in F06 and is the ruling's old wording (see WRONG above), so it is not listed under (b) by the integrator.

## 5. Later governs

- LR458 and LR471 over LR333 point 12 (2.1 L, 1.63 L, 1.16 L): carried in F05, F07, F08, F11, C02, C04, B07.
- A15 over the ruling's first wording: B05's Mirror sentence and B16 follow A15 points 1 and 2.
- A19 point 2 over LR474 (8) point 2's first wording: not carried (F06, above).

## 6. Style in every `new` (MEASURED by scan, then read)

- Em dash: none. The words scrape or crawl: none. Clock times: none written. Brandon's words: none quoted in any `new`.
- Labels: `PROPOSAL of Project Planner` in F03, F04 (twice) and F06; `UNKNOWN` once in F06, as the ruling has it.
- One small thing, not counted as a break: F06's heading writes PROPOSAL without the backticks F03 and F04 use.

## 7. FOR-OTHERS (18 lines)

| Line | Who took it up |
|---|---|
| `check_feel_output.txt`, whole file | The lead (A15 point 8: made again by the lead). No edit can do it. |
| Bosses 144, the three widths | boss_kit_integrator BK01 |
| Bosses 349, M4 Bolt Wall (`gap_L` 2.1, `gap_lines_over` 2, `gap_fit_min_range_L` 2.5) | boss_kit_integrator BK06 |
| Bosses 522, W4 (`warlord.muster.gap_offset_L` 2.5) | boss_kit_integrator BK13 |
| Bosses 557, R1 (`runner.caltrop.spacing_L` 1.2) | boss_kit_integrator BK14 |
| Behaviours 38 (`EscapeGap` 2.1 L and the two names) | regulars_integrator K1 (and W3) |
| LA2 113 (`owl.feather.bank_step_deg` 23) | land_cards_integrator_a B2 |
| LA3 85 (`ferryman.pocket_ring_L` 2.9 L) | land_cards_integrator_a C5 |
| LA5 28 (`ettin.chunk.dist_L` 3.5 L) | land_cards_integrator_b LB01 |
| LA7 53, 56, 265 (`boggart.lee_width_L` 2.1 L) | land_cards_integrator_b LB23, LB33 |
| LA8 170 (`hierarch.post_offset_L` 0.75 L) | land_cards_integrator_b LB37 |
| The eight cards together (194 pairs) | The five card edits above write each name with its value in the form the rows use. The count on the merged copy is the lead's (A15 point 3). |
| Settings 111, edges painted inward from the grown outline | mark_settings_integrator E05, E07 |
| Settings, `mark_state` and the three dash settings | mark_settings_integrator E04, E13 (and E19 for `mark_preview_close_s`) |
| Settings, the four options and a shot | mark_settings_integrator E01 (`vfx_brightness_pct`), E02 and E15 (palette), E03 (highlight, 0.062 L); menu_screens_integrator ST16 (graphics tier) |
| Settings, LR477 names | mark_settings_integrator E04, E13, E16. `cone_arc_surround_L` is written `front_surround_L` there (the lead's N10); the feel edits use neither name. |
| Behaviours, Single Bolt card and the other shots | regulars_integrator SB3, X3, FS1, AG2, SH1, GF3 |
| Lords 30, the three widths | lords_integrator LD01 |

ORPHAN: none.
