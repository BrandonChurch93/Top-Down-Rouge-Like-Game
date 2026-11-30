# Working picks, README lines 30 to 125 (reader A)

Source: `/home/user/workspace/r6_drafts/references/drafts/round-6/README.md` lines 32 to 125 (line 30 is the heading, 31 blank). 94 lines grouped into 43 picks. Data: `picks.jsonl` (built by `build.py`, same folder).

Counts: K 23, R 19, W 1, E 0.

## What I did and did not do

- MEASURED: read every line; ran the entries from `references/ROUND6-ENTRIES.json` (same data as `entry.py`) for UI63, UI65, UI66, UI68, UI69, UI71, UI81, EN105, EN142, FX11, FX12, AT93, AT100-4, AT102-2, AT108, LB10; grepped `game-plan/LEAD-RULINGS.md` (LR102, LR104, LR125, LR160, LR202), `GAME-PLAN-settings.md`, `GAME-PLAN-text.md`, `SCREENS-run.md`, `SCREENS-menus.md`; grepped README lines 126 to 220 for contradictions.
- MEASURED: opened three pictures (below).
- NOT DONE: PLAN.md was not searched for Brandon's words on any of these picks, so no pick is marked as his. No competitor or guideline page was opened; nothing here rests on one. Entries for UI84, EN107, EN131, EN117 to EN129, EN143, AT94 to AT103, AT106 were not read. No EN, AT, FX or LB picture was opened. Caption times of AT93-2 were not checked.

## Pictures opened

1. `clean/Rouge lite Game - Round 6 UI69-1_m5 take 2 - Clean - 1717x916.webp` (crop kept: `ui69_1_m5_t2.jpg`). DELETE SAVE reads orange with a black label, beside CANCEL lit in gold. MEASURED fill medians (pixels with R>200, 60<G<150, B<90) and hue:
   - UI69-1_m5 take 2: (232,118,24), hue 27, black label 6.4:1
   - UI69-2_m5: (246,80,12), hue 17, black label 5.6:1
   - UI69-4_m5 take 2: (229,104,2), hue 27, black label 5.8:1
   - UI69-3_m5_c take 2: (242,120,44), hue 23, black label 6.9:1
   - Seal medians (122 to 128, 22 to 30, 11 to 20).
   - A red that passes the plan's own test against seal (122,30,20): (214,48,40) gives dE76 35.0 and a white label at 4.87:1; (200,40,36) gives 30.6 and 5.55:1. So contrast does not force orange.
   - STATED by `LANDED.json`: take 1 of UI69-1, -3, -4 m5 failed label contrast (4.42, 4.09, 3.98:1), which is why the run went to a near-black label on a brighter fill.
2. `clean/... UI66-1_m5_c - Clean - 1672x941.webp` (`ui66_1_m5.jpg`, `ui66_retry_zoom.png`). The focus line round RETRY is a clean pale gold line, dark gap, chamfered corners; 1,444 px within 12 of #F0C35A. #F0C35A against #120E0A is 11.6:1. The top row of Damage by weapon (Greatsword) keeps its Round 5 gold frame and glow and reads like a second outline at a glance.
3. `clean/... UI68-3_m3_c take 2 - Clean - 794x1722.webp` (`ui68_3_m3_t2.jpg`). Wallet 0, 'Longest survived' with a dash, NEW on STORE, Stable and Codex locked, one panel with two padlock lines ('Trigger your first mutation', 'Defeat your first boss'). Nothing but order ties a line to its button.

## The one W

Line 48, UI69 DELETE SAVE. Plan: `SCREENS-menus.md` line 476 and `LEAD-RULINGS.md` line 185 say 'a high-contrast destructive red'. Drawn: orange, hue 17 to 27 degrees on all four shapes. It sits in the kit's gold and amber family and next to the gold focus glow. Should be red (hue 0 to 10) with a pale label; add a hue line to the test. Four pictures change (UI69-1 to -4 m5). Part of this is taste, so Brandon could be shown orange beside red; the plan's word is red.

## Contradictions between picks

- Tell fill (lines 57, 59, 107, 125): FX12 stops at 90%; AT93-2 gives a quarter per key (first key 25%); AT108-2 gives fill for its time (first state 1.7%). AT108-3 in the other slice starts at 0%.
- Ground squash (lines 110, 113 to 118, 123, and the other slice): 0.55, 0.581, 0.59, 0.61, 1. STATED: `rg -i squash game-plan/*.md` finds only `enemy_squash_height_share`. Entries name 0.58 (6 times), 0.49 (4), 0.57 (1).
- Lane after its strike (lines 109, 120, 122): AT100-4 drops a run lane after its lunge; AT102-2 and AT93-4 keep the whole path.
- Scale source (line 106 against AT93-4 and the other slice): old mark's length against the body's roster size.
- Edge width (line 110): LR160 says device px; AT93-3 scaled them by squash to about 3.3 and 1.65 px at game size.
- Generator-painted mark (line 104 against line 101): AT93-1 m6's faint Cone.

## R, in order of weight

1. Squash: plate prints its px per L and squash; the build's camera squash is a plan gap.
2. Tell fill for its time (one rule for FX, AT93, AT108).
3. LR160 edge widths are screen px, not scaled by squash (AT93-3 m5 to m8 change if taken).
4. Mark outline stays whole until its own strike ends.
5. Every ground mark by code, faint ones too (AT93-1 m6 changes if taken).
6. Focus outline: #F0C35A and #120E0A, one size in points (3 and 2 proposed).
7. Edits joined by code inside the named place, 4 of 255 outside (UI81; agrees with AT161).
8. Scale from the body, not an old mark.
9. Class rim: scaled width on full-size cut-outs; body only.
10. 'Luminance' beside chroma means L*; EN105-2 fails if Y was meant (0.419 against 0.60).
11. Cue test at phone size; boxes checked by someone other than the author.
12. Mark size tolerance (2 px or 3%).
13. Prompt panel off the rider; lock tips panel; scroll only when needed; found-weapon badge; coat measure.

Full text of each proposed ruling is in `picks.jsonl`.
