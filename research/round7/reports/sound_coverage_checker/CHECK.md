# CHECK.md: the sound list, checked from the plan's side (checker two, sound_coverage_checker)

Written 1:57 PM MT, Wed Dec 2, 2026 (clock read), by `check_md.py`. Folder: `/home/user/workspace/dk_decisions/round7/sound_coverage_checker/`.

Labels: MEASURED (a count by one of my scripts, on the build named), STATED (the file and line, or the page and the day), UNKNOWN, PROPOSAL (mine unless another name stands). Quotation marks hold Brandon's words alone; a file's or a page's words stand in code marks. No ElevenLabs call was made and no credit was spent. Nothing of the writer's was run, copied or changed; the plan copy was read only.

## 1. What was checked, on which build

Builds (copies of the writer's folder, read only): `snap/` = build of 11:53 AM; `last/` = build of 12:21 PM; `last2/` = build of 12:49 PM; `last3/` = build of 1:28 PM; `last4/` = build of 1:34 PM. `at-start/` is the copy of 11:44 AM (1,187 cue rows), kept and not reported on.

The build that is laid is the build of 1:55 PM, the rebuild of the writer after the ruling SND-23 of Project Planner (1:51 PM; a fault of `cut.py`, found by the lead, not by me). MEASURED by script on my copy `last5/SOUND.md`: sha256 8194738bd6c09f8c6e6d8bc3db07b45313094723f380a44f80573fd0b5f21348, 623,023 bytes, 2,538 lines; `game-plan/SOUND.md` of my copy of the writer's lay: the same sha256. By the word of the ruling that build got one test only (O7): that `SOUND.md` differs from the build of 1:34 PM (sha256 40d8c109c2f1d8e4ddcaeb42729b4f61e16d5798279d502ae9722f0308dde9a0) in the lines the writer names and in no other. Every other check and count of this sheet was run on the build of 1:34 PM and stands as run there; the lists of the cues and of the map, on which those checks rest, are byte-equal in the two builds (O7).

The reading of check 3 (every sample row read by me, not by script) was done on the build of 11:53 AM (`verdicts_hand.py`); every row of the sample whose text changed, and every new row of the sample, was read again on the build of 12:21 PM (`verdicts_last.py`) and again on the build of 12:49 PM (`verdicts_last2.py`) and on the build of 1:28 PM (`verdicts_last3.py`). The build of 12:49 PM is the writer's build after the ruling of Project Planner of 12:40 PM (SND-14 in the writer's mail); `rulings.py` tests that ruling point by point. MEASURED by `sha256sum` at 12:50 PM and again at 12:53 PM: `last2/SOUND.md` b1a4ab11d725613548ff3c6d363aa3ed0db376945d009870ed327ed87382639c, `last2/cues.tsv` 858b1618cedf018afdd7b465285d45180b503d8dc6c486a4e3ccdbe9d01c30a0, `last2/music.tsv` 71d25b7e168c4ac1f8a5b9527d71e2e5779d6e90ef4ba2ace01e7ba1ef628296, equal to the writer's word of 12:49 PM and to the files in its folder. The build of 1:28 PM (`last3/SOUND.md` 78f14baa895f4c3349468b5fe73b76d6b7ad7dceaee073b424fd5594a15cc0fd) is the rebuild against the plan as pushed, commit 5cf695e2, after the rulings SND-17 to SND-19; `snd19.py` tests them. The last build is the small rebuild after the rulings SND-21 and SND-22 (the writer's mail of 1:34 PM; copied 1:35 PM). MEASURED by this script as it wrote this file: `last4/SOUND.md` 40d8c109c2f1d8e4ddcaeb42729b4f61e16d5798279d502ae9722f0308dde9a0, `cues.tsv` f2ee70f3c9ee3cba7be057dc25dfad45a070c954b58151d09ed506af392cc654, `coverage.tsv` e5abed241be585295eea3b71e12cdd08c9109c49a8ed98a790a26c0010564a4d, `music.tsv` 71d25b7e168c4ac1f8a5b9527d71e2e5779d6e90ef4ba2ace01e7ba1ef628296. It was tested as a difference against the build of 1:28 PM (`bdiff.py`, `snd21.py`) and every other check was run on it again.

| Check of the task | Script (argument: the build folder, then the folder for the output) | Output |
|---|---|---|
| 1. The plan against the list | `plan_things.py`, `plan_things_hand.py`, `plan_side.py`, `boss_attacks.py` | `plan_side.tsv`, `boss_attacks.tsv` |
| 2. What a high-quality mobile game of this kind has | `kinds_hand.py`, `kinds.py` | `kinds.tsv` |
| 3. The descriptions, read | `sample.py` (the fixed sample), `verdicts_hand.py`, `verdicts_last.py`, `verdicts_last2.py` and `verdicts_last3.py` (my verdicts of the four readings), `read.py`, `desc_flags.py` (patterns over every row) | `read.tsv`, `sample.tsv`, `flags.tsv` |
| 4. The tiers | `tiers.py` | `tiers.tsv` |
| 5. The rules of section 5 | `stated.py`, `proposals.py` | `stated.tsv`, `proposals.tsv` |
| The ruling of Project Planner of 12:40 PM, points A to D | `rulings.py` | `rulings.tsv` |
| The plan as pushed, commit 5cf695e2 (ruling SND-17, point 3) | `pdiff.py`, `plan_delta.py`, `packs_check.py`, `linecites.py` | `plan_delta.tsv`, `text_keys.tsv`, `packs.tsv`, `linecites.tsv` |
| The rulings SND-17 to SND-19 | `snd19.py` | `snd19.tsv` |
| The rulings SND-21 and SND-22 | `snd21.py` | `snd21.tsv` |
| All of the above on one build | `runall.sh <build> <outdir>` | |
| One build against the build before | `bdiff.py <older build> <newer build> <outdir>` | `bdiff.tsv` |
| The file list of the lay | `lay_check.py <copy of the lay> <build> <outdir>` | `lay.tsv`, `lay_names.tsv`, `lay_stale.tsv` |
| This file | `counts.py`, `check_md.py` | `CHECK.md` |

## 2. The counts

| Count (MEASURED, counts.py) | build of 11:53 AM | build of 12:21 PM | build of 12:49 PM | build of 1:28 PM | build of 1:34 PM |
|---|---:|---:|---:|---:|---:|
| cue rows of the build | 1268 | 1356 | 1356 | 1356 | 1356 |
| - tier must | 676 | 733 | 740 | 740 | 740 |
| - tier should | 517 | 547 | 540 | 540 | 540 |
| - tier could | 75 | 76 | 76 | 76 | 76 |
| coverage rows of the build | 4036 | 4230 | 4234 | 4249 | 4248 |
| effects (cue rows that are not rows of music.tsv) | 1250 | 1338 | 1332 | 1332 | 1332 |
| - effects of tier must | 665 | 722 | 726 | 726 | 726 |
| - effects of tier must or should | 1179 | 1266 | 1261 | 1261 | 1261 |
| - takes of the effects | 1856 | 1972 | 1966 | 1966 | 1966 |
| rows of music.tsv | 18 | 18 | 24 | 24 | 24 |
| check 1: things on my plan-side list | 2482 | 2482 | 2482 | 2482 | 2482 |
| - found: sound | 2339 | 2440 | 2448 | 2448 | 2448 |
| - found: nothing | 98 | 6 | - | - | - |
| - found: sound of the kit family only | 25 | - | - | - | - |
| - found: no event for a player in the plan | 9 | 9 | 9 | 9 | 9 |
| - found: rule of play | 5 | 21 | 19 | 19 | 19 |
| - found: sound, other group only | 3 | 3 | 3 | 3 | 3 |
| - found: reason for no sound | 3 | 3 | 3 | 3 | 3 |
| check 1: boss attacks (48 cards x 4) | 192 | 192 | 192 | 192 | 192 |
| - tell and strike | 126 | 172 | 178 | 178 | 178 |
| - tell, and no strike by a rule of play | 0 | 16 | 14 | 14 | 14 |
| - tell only | 28 | 2 | 0 | 0 | 0 |
| - strike only, no tell | 21 | 2 | 0 | 0 | 0 |
| - no sound at all | 17 | 0 | 0 | 0 | 0 |
| - with no tell sound | 38 | 2 | 0 | 0 | 0 |
| check 2: kinds | 65 | 65 | 65 | 65 | 65 |
| - the plan has the event and the list has the sound | 60 | 60 | 60 | 60 | 60 |
| - the plan has the event and the list has no sound (fault) | 0 | 0 | 0 | 0 | 0 |
| - the plan has no such event (gap for Brandon) | 5 | 5 | 5 | 5 | 5 |
| check 3: rows in read.tsv | 330 | 333 | 337 | 341 | 341 |
| - of them in the fixed sample | 323 | 326 | 326 | 326 | 326 |
| - first five minutes | 91 | 91 | 91 | 91 | 91 |
| - section 5.9 | 17 | 17 | 17 | 17 | 17 |
| - verdict ok | 280 | 318 | 336 | 341 | 341 |
| - verdict reword | 33 | 12 | 1 | 0 | 0 |
| - verdict length | 12 | 2 | 0 | 0 | 0 |
| - verdict tier | 2 | 2 | 0 | 0 | 0 |
| - verdict wrong moment | 7 | 0 | 0 | 0 | 0 |
| - verdict to read | 0 | 0 | 0 | 0 | 0 |
| - sample rows by group | A 24 B 21 D 21 E 34 L 27 M 22 P 14 R 32 S 33 U 35 W 36 X 24 | A 24 B 24 D 21 E 34 L 27 M 22 P 14 R 32 S 33 U 35 W 36 X 24 | A 24 B 24 D 21 E 34 L 27 M 22 P 14 R 32 S 33 U 35 W 36 X 24 | A 24 B 24 D 21 E 34 L 27 M 22 P 14 R 32 S 33 U 35 W 36 X 24 | A 24 B 24 D 21 E 34 L 27 M 22 P 14 R 32 S 33 U 35 W 36 X 24 |
| check 3: pattern flags over every cue row | 173 | 104 | 83 | 81 | 81 |
| - flag: bell | 45 | 39 | 33 | 33 | 33 |
| - flag: leans on another sound | 32 | 20 | 21 | 20 | 20 |
| - flag: count or source left open | 24 | 2 | 1 | - | - |
| - flag: loop under 3 s | 15 | - | - | - | - |
| - flag: tell sound under 0.6 of the tell time | 12 | 12 | 12 | 12 | 12 |
| - flag: press sound over 0.3 s | 10 | 10 | 10 | 10 | 10 |
| - flag: form of the words (doubled ending or stray space) | 7 | 15 | - | - | - |
| - flag: loop with a single event in it | 6 | 1 | 2 | 2 | 2 |
| - flag: tell sound longer than the tell time | 6 | 2 | 2 | 2 | 2 |
| - flag: horn rule: says war horn | 4 | - | - | - | - |
| - flag: drum rule: a large low drum outside the warning | 4 | - | - | - | - |
| - flag: loop whose moment is `At random gaps` | 4 | - | - | - | - |
| - flag: more than 5 takes under one description | 2 | 2 | 2 | 2 | 2 |
| - flag: horn in a music or stinger row (5.6: no music track holds a horn) | 2 | - | - | - | - |
| check 4: rows in tiers.tsv | 137 | 129 | 118 | 118 | 118 |
| - distinct cues | 123 | 115 | 109 | 109 | 109 |
| - a press of a button, not must | 16 | 16 | 15 | 15 | 15 |
| - a warning or tell, not must | 37 | 29 | 29 | 29 | 29 |
| - first five minutes, not must | 48 | 48 | 42 | 42 | 42 |
| - hurt, not must | 3 | 3 | 2 | 2 | 2 |
| - must, a fall sound of regular enemies (5 takes) | 10 | 10 | 10 | 10 | 10 |
| - must, a land rule start (3 takes) | 5 | 5 | 5 | 5 | 5 |
| - must, a menu moment outside a run | 4 | 4 | 4 | 4 | 4 |
| - must, heard only with keys or a controller | 1 | 1 | 1 | 1 | 1 |
| - the chest, not must | 6 | 6 | 4 | 4 | 4 |
| - the level-up hand, not must | 7 | 7 | 6 | 6 | 6 |
| check 5: code-marked passages in STATED sentences of 4.1 and 5 | 24 | 25 | 25 | 25 | 26 |
| - page | 11 | 11 | 11 | 11 | 11 |
| - stands | 11 | 12 | 12 | 12 | 13 |
| - stands (the file is named by words, not by its name) | 2 | 2 | 2 | 2 | 2 |
| check 5: 5.9 cue that carries meaning (boss warning, hurt, save failed, Collect) with more than one take | 0 | 0 | 0 | 0 | 0 |
| check 5: 5.9 cue that carries meaning and is not `must` | 1 | 1 | 0 | 0 | 0 |
| check 5: 5.2 take counts in the text that differ from cues.tsv | 1 | 0 | 0 | 0 | 0 |
| check 5: 5.2 cue with more takes than 5 (the rule: up to 5) | 2 | 2 | 2 | 2 | 2 |
| check 5: 5.4 `no sound for a tick of damage`: cue whose name or moment is a tick of damage | 1 | 0 | 0 | 0 | 0 |
| check 5: 5.6 `no music track holds a horn`: music or stinger row of group S that names a horn | 2 | 0 | 0 | 0 | 0 |
| check 5: 5.6 `before a lord there is no horn`: war horn row whose moment says it plays before the lord | 8 | 0 | 0 | 0 | 0 |
| check 5: 5.7 setting key named in section 5 that is not in GAME-PLAN-settings.md | 0 | 0 | 0 | 0 | 0 |
| check 5: 5.7 `Stingers follow Music volume`: `must` rows of group S that are one-shots under 6 s (heard or lost with the Music slider) | 12 | 0 | 0 | 0 | 0 |
| check 5: 4.1 rule 6: row whose description names a bell and whose body is not in the table of bells | 23 | - | - | - | - |
| check 5: 4.1 rule 6: name in the table of bells that stands nowhere in the plan files (game-plan/*.md, top folder) | 0 | 1 | 0 | 0 | 0 |
| check 5: coverage.tsv: row with no cue id (classed `no sound file, a rule of play`) whose own note says a family row or take plays | 0 | 4 | 0 | 0 | 0 |
| check 5: 5.9 `Every sound in this file doubles something that is drawn`: row that plays `At random gaps` | 21 | 0 | 0 | 0 | 0 |
| check 5: 5.9 rows whose picture the file itself says no run screen shows (11.2: lance couched, Bulwark block and recharge) | 2 | 2 | 2 | 2 | 2 |
| check 5: plan line that names the older list as the sound list | 2 | 2 | 1 | 1 | 1 |
| check 5: 11.3 count of the gaps of 11.2 that differs from the list of 11.2 | 0 | 0 | 0 | 0 | 0 |
| ruling A: the seven cues ruled `must` that are not `must` (or not in cues.tsv) | 7 | 7 | 0 | 0 | 0 |
| ruling B: tell sounds under 0.6 of their tell whose plays_when does not say the rest is silent | 12 | 12 | 0 | 0 | 0 |
| ruling B: B308 does not say three plays that fill the tell | 0 | 0 | 0 | 0 | 0 |
| ruling C: war horns and warning drum (S009 to S017) that 5.7 does not put on Effects volume | 9 | 0 | 0 | 0 | 0 |
| ruling C: the six stingers that 5.7 does not put on Music volume | 6 | 6 | 0 | 0 | 0 |
| ruling C: the six stingers that are not rows of music.tsv (the music line) | 6 | 6 | 0 | 0 | 0 |
| ruling C: war horns and warning drum that are rows of music.tsv | 0 | 0 | 0 | 0 | 0 |
| ruling C: D076: the description does not say a tone | 1 | 1 | 0 | 0 | 0 |
| ruling C: D142: the description does not say many voices on one held note | 1 | 1 | 0 | 0 | 0 |
| ruling C: D149: the description does not say many voices on one held note | 1 | 1 | 0 | 0 | 0 |
| ruling C: D156: the description does not say many voices on one held note | 1 | 1 | 0 | 0 | 0 |
| ruling C: D160: the description does not say many voices on one held note | 1 | 1 | 0 | 0 | 0 |
| ruling B: tell sounds that run past their tell into the strike, by the flag list or by their own moment | 7 | 3 | 4 | 4 | 4 |
| ruling B: of them, rows that neither 5.4 nor 11.2 names | 7 | 3 | 3 | 0 | 0 |
| ruling C: stingers of music.tsv with no effect beside them, or whose effect is not a `must` effect row of cues.tsv | 0 | 0 | 0 | 0 | 0 |
| ruling D: W026 or W027 gone from cues.tsv, or 11.2 point 3 no longer names the gap (the lance couched, the Bulwark) | 0 | 0 | 0 | 0 | 0 |
| ruling B: 11.2 point 12 still puts the question to the lead (1 = yes) | 0 | 1 | 0 | 0 | 0 |
| - flag: count in the moment differs from the count in the description | - | 1 | - | - | - |
| check 5: 4.1 rule 6: row whose description names a bell and whose body is not in the table of bells (the rule says `No other sound of the list is a bell`) | - | 12 | 0 | 0 | 0 |
| - tracks | - | - | 18 | 18 | 18 |
| - stingers | - | - | 6 | 6 | 6 |
| ruling C: the count of the list in SOUND.md section 1 differs from cues.tsv and music.tsv (1 = yes) | - | - | 0 | 0 | 0 |

## 3. What stands on the build of 1:34 PM, in order of weight

Each: the place, the words as they stand, the words or number I hold to be right. MEASURED on the build of 1:34 PM: no thing of my plan-side list is without an answer (0), no boss attack is without a tell sound (0 of 192) or without a strike answer (0), no kind of check 2 has an event in the plan and no sound (0). No fault of the list stands open on the build of 1:34 PM. Open, by weight: the first point of O6 (middle) and the second (light), both for the lay of Project Planner and neither a fault of the list. O1 and O2 stood against the ruling of Project Planner of 12:40 PM on the build of 12:49 PM and are closed by the ruling SND-19 (1:22 PM); O5 is the last build against the one before it; O6 is the file list of the lay, with two points for the lead. The rest is with the lead or Brandon by ruling, or is a flag I read and do not hold as a fault. Section 3b says what became of the faults of the two passes before.

### O1. Tell sounds that run past their tell (ruling B, SOUND.md 5.4). Closed by the ruling SND-19, point 1

- MEASURED (`rulings.tsv`): 4 rows are one file for the tell and the strike of their attack, and are longer than the tell: B142, B185, B409, B589. Of them, named neither in 5.4 nor in 11.2: 0.
- STATED (ruling SND-19 of Project Planner, 1:22 PM, point 1): the four rows stand and 5.4 gains the exception. STATED (SOUND.md of the build of 1:34 PM, section 5.4): `Where a body makes one unbroken sound from its tell into its strike, the row is one file as long as the two together, and the strike has no second sound.` MEASURED (`snd19.tsv`): 5.4 names the four rows; the check of B142, B409 and B589 places the hardest point of the sound at the end of the tell, 0.9 s, within 0.05 s; 11.2 point 13 says ruled, under the exception of 5.4.
- `flags.tsv` still lists B142, B409 as `tell sound longer than the tell time`: the pattern knows no exception. They are two of the four rows and are not faults.
- The other half of the ruling is done. MEASURED: 12 tell sounds are under 0.6 of their tell (B154, B308, B538, B586, B609, D015, D022, D030, D032, D074, D137, D158); rows of them that do not say the rest is silent on purpose: 0; B308 fills its tell with three plays (rows that fail: 0); 11.2 point 12 is closed (still open: 0).

### O2. D149 (ruling C). Closed by the ruling SND-19, point 2

- The ruling of 12:40 PM: D142, D149, D156 and D160 become many voices on one held note. On the build of 12:49 PM D149 stepped its note up four times: five pitches in 1.3 s.
- As it stands on the build of 1:34 PM, D149: `Many soft wordless voices, low and high, hold one note together that swells and stops suddenly, in a stone hall. No words, no chord, no instruments.` As ruled (read).
- D156 (one low note, a silence, `then the same note one step higher`): stands, by the same ruling.
- D076 (one low sustained tone), D142 and D160: as ruled (read). The script's own test of the words finds 0 + 0 + 0 + 0 + 0 rows that fail.

### O3. The rest of the ruling of 12:40 PM, checked

- A, the tiers. MEASURED: of M012, B001, U001, U002, R009, R021 and R029, not `must`: 0. The list now has 740 `must` rows. `Every other tier stands` (the ruling, in code marks as a mail's words): `tiers.tsv` is kept as the list the lead ruled on (118 rows, 109 cues: first five minutes not `must` 42, warnings and tells not `must` 29, presses 15, the chest 4, the level-up hand 6, hurt 2). No fault is held on any of them.
- C, horns and stingers. MEASURED: war horn and warning drum rows that 5.7 does not put on Effects volume: 0; that are rows of `music.tsv`: 0. The six stingers that 5.7 does not put on Music volume: 0; that are not rows of `music.tsv`: 0. Stingers with no `must` effect beside them in `music.tsv`: 0. Read: S025 with M013 and U006; S022 with D007; S030 with U033; S031 with U034; S023 with R029; S019 with the eight ring wall rows and B005; all fifteen are `must` effect rows. A player with Music at 0 still hears each of those moments.
- C, the count of the list. MEASURED from `cues.tsv` and `music.tsv` of the build of 1:34 PM: 1,332 effects in 1,966 takes, 18 tracks and 6 stingers; SOUND.md section 1 says the same (difference: 0). By tier, the effects (MEASURED, `counts.py`): must 726, must and should 1261, all 1332, the counts of SOUND.md 9.5 as the writer mailed them (726, 1,261 and 1,332); the credits beside them in 9.5 are the numbers checker's.
- D, the gap of the lance and the Bulwark. W026 and W027 stand, with no picture on a run screen by SOUND.md 11.2 point 3 itself (W026; W027); gone, or the gap no longer named: 0. With the lead, for Brandon.
- The five kinds with no event in the plan stand in SOUND.md 11.2 point 14, one line each. The point cites `research/round7/reports/sound_coverage_checker/CHECK.md`, section 4, with no line number (ruling SND-19, point 4; `snd19.tsv`). Section 4 of this file and its heading stand as they stood at 1:19 PM.
- E, whether the order of the bells holds by ear: UNKNOWN until the first listening stop. F, as corrected at 1:18 PM: at the commit 5cf695e2 `GAME-PLAN-systems.md` line 606 names `SOUND.md` as the sound list and gives the older file only as the record it replaces; the lines that still give `research/round2/sound_asset_list.md` and not `SOUND.md` number 1 (MEASURED by `proposals.py`; the D56 row of the table of decisions). My word of 12:57 PM, `lines 606 and 765`, is withdrawn: it was read on the old trial copy. The lead's, at the lay.

### O4. Flags of the pattern script that I read and do not hold as faults

- `more than 5 takes`: M010 (6); B001 (7). 5.2 names the two as sets of surfaces and `SETS.tsv` gives each take its own words. An exception said in the text.
- `leans on another sound`: 20 rows. Read by the flagged words: each compares inside its own description or with a thing of the world; none leans on another cue.
- `loop with a single event in it`: W051, S001. False flags: W051 is one even note made to repeat; S001 is a land track whose wooden block marks the turn of the phrase.
- `press sound over 0.3 s`: U020, U021, U023, U024, U026, U029, U030, R008, R009, R022. Read by name: each is the answer to a press (a purchase, a refund, a card chosen, `COLLECT`), not the tap itself.
- `count or source left open`: none. A018 said `A few pebbles` and now says `Three pebbles` (ruling SND-19, point 3).
- `bell`: 33 rows name a bell; with a body outside the table of rule 6: 0. Names of the table that stand nowhere in the plan: 0.
- The verdicts of the rows read, on the build of 1:34 PM: ok 341, reword 0 (none), length 0, tier 0, wrong moment 0, to read 0.
- STATED passages of 4.1 and 5 that name a plan file or `PRACTICE.md`: 13 stand at the place named, 2 more stand with the file named by words only, 0 not found; 11 are given to web pages and were not opened again by me.

### O5. The build of 1:34 PM against the build of 1:28 PM (rulings SND-21 and SND-22 of Project Planner)

- MEASURED (`bdiff.py last3 last4`): byte-equal: `ATTACK-ROWS.tsv`, `BUDGET.txt`, `ORDER.tsv`, `SETS.tsv`, `budget.json`, `cues.tsv`, `music.tsv`, `rates.json`. Differ: `COUNTS.txt`, `SOUND.md`, `coverage.tsv`.
- `SOUND.md`: 5 lines changed, gone or new, at lines 40 (3. For Brandon), 217 (5.8 Phones), 1682 (8. The map: what uses which sound), 2188 (8. The map: what uses which sound), 2530 (11.2 What the plan does not yet say (gaps found while the li). Read by me: each is of SND-21 or SND-22.
- `cues.tsv`: 0 rows gone, new or changed in a cell; so no row was read again and the verdicts of the reading stand.
- `coverage.tsv`: rows 4249 to 4248; gone 1 (`An owned pack thing is chosen in the Stable`, U026), new 0, changed in a cell 0. Events 1598 to 1598, members 2651 to 2650, with a sound 4096 to 4095, by a rule of play 124 to 124, left out 29 to 29, no answer 0 to 0.
- SND-21 (1:32 PM): no kind of pack thing is a mount, so the member of U026 is struck and the horse cloth is the stepper under U010. SND-22 (1:33 PM), on my fault of 1:32 PM: rule 6 of 5.8 said the game makes no sound under the store's purchase sheet, while the rule row of the map (STO:7) says the menu's music and air carry on; ruled: the map's words stand and rule 6 says the same, with the UNKNOWN on whether the sheet takes the sound. The fault stood in every build since 11:53 AM and I did not see it before 1:32 PM. MEASURED on the build of 1:34 PM (`snd21.tsv`): 19 tests, 19 hold. Not holding: none.
- The rulings SND-17 to SND-19 on the build of 1:34 PM (`snd19.tsv`): 20 tests, 20 hold. Not holding: none. The test of point 6 for U026 tests SND-21, which withdrew that part.

### O6. The file list of the lay (for the lead; no fault of the list)

- MEASURED (`lay_check.py` on my copy of the writer's `lay/`, `lay.tsv`): 82 files: game-plan/SOUND.md 1; game-plan/sound/ 19; research/round7/reports/sound_plan_writer/ 62. Bytes together 3,062,173; over 1 MB 0. Files of `game-plan/sound/` not named in the paragraph `Where the files are` of SOUND.md: 0. Laid files that differ from the file of the same name in my copy of the build: 0 (of 10 that I copied).
- Weight: middle, for the lay. MEASURED (`lay_stale.tsv`, by `git ls-tree` on the commit 5cf695e2, read only): the repo already holds 21 files in `research/round7/reports/sound_plan_writer/`; 16 of them are not in the record of the lay, so a copy of the lay over the repo leaves them as they stood: `.start_time`, `BUDGET.txt`, `COUNTS.txt`, `LINT.txt`, `ORDER.tsv`, `SOUND-CHECK.txt`, `SOUND.md`, `budget.json`, `budget.py`, `counts.json`, `counts.py`, `coverage.tsv`, `cues.tsv`, `lib.py`, `music.tsv`, `rates.json`. 13 of them carry a name the lay puts in `game-plan/` (an old `SOUND.md` of 23066 bytes among them). Right (PROPOSAL): the sound commit removes them.
- Weight: light, for the lay. MEASURED (`lay_names.tsv`): SOUND.md names 48 files in code marks. Neither in the lay nor at 5cf695e2, standing on this machine in the folder of their helper (5): `build_report.json`, `elite_boss_sound_reader/NOTES.md`, `elite_boss_sound_reader/build_report.json`, `research/round7/lead/sound/CHECK-TASK.md`, `store_sound_reader/NOTES.md`. Outside this repo (2): `studio-workflow/HOUSE-RULES.md`, `studio-workflow/PERPLEXITY-FACTS.md`. UNKNOWN to me whether the lay of Project Planner brings the first group.

### O7. The build of 1:55 PM against the build of 1:34 PM (ruling SND-23 of Project Planner): one test

- MEASURED (`only_lines.py last4 last5 out_last5 2462 2463`, `only_lines.tsv`): the writer names 2 lines (2462, 2463). Lines of `SOUND.md` that differ: 2 (2462, 2463), all in: 10.2 The order. Lines that differ and are not named: 0. Lines named that do not differ: 0. The test holds.
- MEASURED (`bdiff.py last4 last5 out_last5`), beside the test and not asked for: byte-equal in the two builds: `ATTACK-ROWS.tsv`, `COUNTS.txt`, `ORDER.tsv`, `SETS.tsv`, `budget.json`, `coverage.tsv`, `cues.tsv`, `music.tsv`, `rates.json`. Differing: `BUDGET.txt`, `LAY.txt`, `SOUND.md`. The cue rows, the music rows and the rows of the map are the same, so the counts of section 2 hold for the build of 1:55 PM as well.
- UNKNOWN: whether the new sentence of 10.2 and part 9 of `BUDGET.txt` hold the right numbers. That is the check of sound_numbers_checker; I did not read `cut.py` and did not run it.
- The lay of the build of 1:55 PM (MEASURED, `lay_check.py last5_lay last5 out_last5`): 86 files, 3,086,111 bytes together, over 1 MB 0. The two points of O6 for the lay were measured on the lay of the build of 1:34 PM and were not measured again.

## 3b. The faults of the two passes before and what became of them

The first pass was made on the build of 11:53 AM and mailed to the writer at 12:02, about 12:09 and 12:19 PM and to the lead at 12:22 PM (`CHECK-first-pass.md` is that report as it stood). The second was made on the build of 12:21 PM and mailed to the writer at 12:31 PM (faults 20 to 24) and to the lead at 12:34 PM (`CHECK-second-pass.md`). The numbers below are by the scripts as they stand now, one column for each build. The plan was read in the copy `/tmp/lead_cite/tree/` for the two builds before and from the repo at commit 5cf695e2 for the last (`plan_5cf695e2/`).

| Fault | build of 11:53 AM | build of 12:21 PM | build of 12:49 PM | build of 1:28 PM | build of 1:34 PM | State on the last |
|---|---:|---:|---:|---:|---:|---|
| Boss attacks with no tell sound, of 192 | 38 | 2 | 0 | 0 | 0 | mended |
| Boss attacks with a tell and no strike answer | 28 | 2 | 0 | 0 | 0 | mended: four member things added, no new sound |
| Things of my list found nowhere in the map | 98 | 6 | 0 | 0 | 0 | mended |
| Map rows classed as a rule of play whose note names a family sound | 0 | 4 | 0 | 0 | 0 | mended: the family cue stands in cue_ids |
| `must` one-shots of group S under `Stingers follow Music volume` | 12 | 0 | 0 | 0 | 0 | ruled (C): horns and drum on Effects, six stingers on the music line |
| War horn rows that say they play before a lord | 8 | 0 | 0 | 0 | 0 | mended |
| Rows of group S that name a horn against 5.6 | 2 | 0 | 0 | 0 | 0 | mended |
| Rows that say `war horn` outside the eight | 4 | 0 | 0 | 0 | 0 | mended |
| A large low drum outside the warning | 4 | 0 | 0 | 0 | 0 | mended |
| Tell sounds longer than the tell, where the row gives the tell time | 6 | 2 | 2 | 2 | 2 | ruled (SND-19): the four rows stand under the exception of 5.4; the two flagged are of the four |
| Tell sounds under 0.6 of the tell | 12 | 12 | 12 | 12 | 12 | ruled (B): each says the rest is silent, or fills the tell |
| Loops under 3 s | 15 | 0 | 0 | 0 | 0 | mended |
| Loops with a single event | 6 | 1 | 2 | 2 | 2 | mended (those left are false flags, O4) |
| Loops whose moment is `At random gaps` | 4 | 0 | 0 | 0 | 0 | mended |
| Rows that play `At random gaps` against 5.9 | 21 | 0 | 0 | 0 | 0 | mended: `While the drawn prop is in view` |
| Rows that lean on another sound (flag) | 32 | 20 | 21 | 20 | 20 | mended (those left do not lean on a cue, O4) |
| A count or a source left open (flag) | 24 | 2 | 1 | 0 | 0 | mended; A018 says `Three pebbles` |
| A count in the moment that differs from the description | 0 | 1 | 0 | 0 | 0 | mended: B660 five coins |
| A doubled ending or a stray space | 7 | 15 | 0 | 0 | 0 | mended |
| Rows that name a bell outside the table of rule 6 | 23 | 12 | 0 | 0 | 0 | mended: the table has lands 6 and 7; S001, S022, S030 without a bell |
| A name of the table of bells that the plan does not have | 0 | 1 | 0 | 0 | 0 | mended: `Radiant Glory` |
| 5.2 take counts that differ from `cues.tsv` | 1 | 0 | 0 | 0 | 0 | mended |
| 5.4 a cue on a tick of damage | 1 | 0 | 0 | 0 | 0 | mended: W048 plays once for the circle |
| 5.9 cue that carries meaning and is not `must` | 1 | 1 | 0 | 0 | 0 | mended by ruling A |
| The seven cues ruled `must` that are not `must` | 7 | 7 | 0 | 0 | 0 | mended by ruling A |
| Verdict marks of the reading other than ok (a row may carry two) | 54 | 16 | 1 | 0 | 0 | mended: D149 reworded as ruled (SND-19) |

Mended words of the second reading, read again on the last build (`verdicts_last2.py`): P007 (the strap and the cup, no breath), L016 (three barks), L068, L069 and L071 (a struck metal bar, no bell), S001 (a wooden block), S011 and S015 (the endings), S022 and S030 (no bell), A014 (two bubbles), A060 (starts at once), B540 (one ending), B660 (five coins), D002, D032, X007, X009, X024 (`the flash of Radiant Glory` in the table).

Withdrawn in writing: my first report gave 149 things found nowhere and 61 attacks with no tell on the build of 11:53 AM. Those were made with my first matcher, which looked for the names of the plan in the list. The second matcher also reads the writer's map (`coverage.tsv`) by the plan line and the name, and gives the figures of the table above. The two first figures are withdrawn; the faults they stood for were real and are mended.

## 3c. The plan as pushed, commit 5cf695e2, against the older trial copy (ruling SND-17, point 3)

STATED by Project Planner (ruling SND-17 of 1:07 PM, Dec 2, 2026, point 3): the first three builds were read against `/tmp/lead_cite/tree/`, an older trial copy; the plan as pushed is `/tmp/plan_5cf695e2/`. All counts below are MEASURED on the build of 1:34 PM by `plan_delta.py`, `packs_check.py` and `linecites.py` (files `plan_delta.tsv`, `text_keys.tsv`, `packs.tsv`, `linecites.tsv`).

- Things of my list (2,482 on both copies): line moved 29. No thing is gone and none is new; the heading of `STORES.md` section 13 is renamed (`Later, packs` to `Packs: the stores' side`).
- Text keys of `GAME-PLAN-text.md`: a no-break space came, the words are the same, named on the map 8; a no-break space came, the words are the same, not named on the map 50; gone at the commit, not named on the map 1; new at the commit, held by its words, not by its key, on the map 1; new at the commit, named on the map 23; new at the commit, not named on the map 5; words changed, not named on the map 2.
- New keys the map does not name by the key (6): `run.teach.ride_point` `Point to ride` (its words stand on the map: U003); `run.card.tool_dim_hold` `No item to hold`; `run.card.tool_dim_banish` `No item to banish`; `run.pause.item_evolved` `Evolved`; `run.pause.item_fused` `Fused`; `menu.packs.contents` `IN THIS PACK`. By my reading: the words of `run.teach.ride_point` stand on the map as a member of U003 where the script says so (my mail of 1:18 PM asked for a member the build of 12:49 PM already held: withdrawn at 1:24 PM); `run.card.tool_dim_skip` is a press on a dimmed tool (U017); the others are labels or reason lines with no moment of their own. No new key asks for a new row.
- `PACKS.md` sections 3 to 8, 56 things on my hand list: no moment to hear (my reading) 10; rule of play 8; sound 36; sound and rule of play 1; sound, by a general row 1.
- Pack things with nothing on the map (0): none.
- Line cites of `coverage.tsv` (305 distinct): 0 stood on the older copy and do not stand at the commit. The test reads a backticked word of the cite or the heading of its section number on the cited line; a cite that stands on neither copy is one the test cannot read, not a fault.
- `SCREENS-run.md` lines 633 and 677 (LR495): `Skip` on Moments 1 to 3 of the evolution and the fusion reveal now lands on the card at rest. Ruled (SND-19, point 5): R025 plays also then, and the two screens are members of R025; done (`snd19.tsv`).
- PROPOSAL for the lead: one of the six kinds of a pack thing is `WEAPON`; `PACKS.md` section 14 names no step for the sounds of a pack weapon, and the words sound and audio stand nowhere in that file (MEASURED, grep, 0 lines). Ruled (SND-19, point 8): it is a point of SOUND.md 11.2 (point 15 on the last build), for Brandon.
- Not read whole: the twelve changed or new files of `game-plan/rulings/` and `model/check_text_output.txt`; they were searched for sound words only.

## 4. What a high-quality mobile game of this kind has (check 2)

Brandon: "pretty much everything that a typical high-quality mobile game would have in it sound wise needs to be accounted for ours as well". `kinds.tsv` holds 65 kinds, each with the claim of practice and its label, the plan line of the event, and the cue IDs.

- The plan has the event and the list has the sound: 60.
- The plan has the event and the list has no sound: 0.
- The plan has no such event (gaps for Brandon, not faults of the list): 5: low health; wave or timer marks; weather; daily or milestone rewards; touch feedback (vibration) on a phone.

On the gaps. Low health: STATED (third party page on Vampire Survivors, no date, read Dec 2, 2026): `The wiki does not document a dedicated low-health warning cue`; Survivor.io UNKNOWN; SOUND.md 11.2 names the gap. Wave or timer marks: UNKNOWN for both games; the plan parks the clock at a boss and marks no other minute. Weather: the plan has none. Daily or milestone rewards: STATED, `GAME-PLAN-systems.md` line 57, `No ads, energy, daily rewards, mail, events or second currency`, so this one is ruled out by the plan, not open. Touch feedback on a phone: not a sound; SOUND.md 11.2 names it.

Two places where the list goes its own way from the baseline, both sound to me: a purchase that fails is heard as the denied sound (U017), with no sound of its own; Vampire Survivors' one voice (the evolution's announcer) has no twin, by the rule of no spoken words.

What the practice rests on: `PRACTICE.md` part 2 (lines 161 to 241); for Vampire Survivors a third party walkthrough with no author and no date (https://teemo.dev/game-design/vampire-survivors/systems/audio-design-and-feedback/), a fan soundboard of Jan 26, 2023 (https://www.101soundboards.com/boards/76130-vampire-survivors-soundboard), the wiki pages Music and Options (https://vampire.survivors.wiki/w/Music , https://vampire.survivors.wiki/w/Options); for Survivor.io players' posts (https://www.reddit.com/r/Survivorio/comments/z96lxj/survivor_io_sound_design/ , https://www.reddit.com/r/Survivorio/comments/1bd6y44/anyone_else/) and one review (https://hardcoreios.com/super-ninja-survivor-io-review/). All read by me on Dec 2, 2026. No page lists the effects of Survivor.io: UNKNOWN. No game was played or heard by me.

## 5. What could not be checked, and why

- Whether any description makes the sound it names: UNKNOWN until a sound is made. No generation is allowed (house rule 17), and I cannot hear.
- The rows outside the sample: read by pattern only (`desc_flags.py`), not by me. The sample is 326 of 1356 rows.
- Rows marked `to read` on the build of 1:34 PM: 0.
- The writer's count of 4248 things with 0 without an answer is the count of its own map; I did not run its scripts. My list has 2482 things of the plan and is made another way, so the two totals are not the same count.
- Survivor.io's own list of effects, and how either game limits voices: UNKNOWN (no page found; `PRACTICE.md` line 175 says the same).
- The passages of section 5 given to web pages (11): not opened again by me in check 5; the numbers checker and the researcher hold them.
- The 24 regular enemies of lands 7 and 8 are not drawn (`PROPOSAL, to be drawn` in `ENEMIES-rosters.md`); their families can only be checked against words.
- Whether a store's purchase sheet takes the game's sound on a phone: UNKNOWN (SOUND.md 5.8 rule 6, by the ruling SND-22); I read no page on it.
- The lay: I tested the file list and the names SOUND.md cites; I did not run the writer's `lay.py` or its proof run, and I did not read the 62 files of its record.
- The writer's build changed while I worked; a copy can be taken between two of its files. Every script runs again on the build the writer names as last.
