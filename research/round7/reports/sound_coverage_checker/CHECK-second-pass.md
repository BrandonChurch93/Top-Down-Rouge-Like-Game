# CHECK.md: the sound list, checked from the plan's side (checker two, sound_coverage_checker)

Written 12:33 PM MT, Wed Dec 2, 2026 (clock read), by `check_md.py`. Folder: `/home/user/workspace/dk_decisions/round7/sound_coverage_checker/`.

Labels: MEASURED (a count by one of my scripts, on the build named), STATED (the file and line, or the page and the day), UNKNOWN, PROPOSAL (mine unless another name stands). Quotation marks hold Brandon's words alone; a file's or a page's words stand in code marks. No ElevenLabs call was made and no credit was spent. Nothing of the writer's was run, copied or changed; the plan copy was read only.

## 1. What was checked, on which build

Builds (copies of the writer's folder, read only): `snap/` = build of 11:53 AM; `last/` = last build of 12:21 PM. `at-start/` is the copy of 11:44 AM (1,187 cue rows), kept and not reported on.

The reading of check 3 (every sample row read by me, not by script) was done on the build of 11:53 AM (`verdicts_hand.py`), and every row of the sample whose text changed, and every new row of the sample, was read again on the last build (`verdicts_last.py`). `read.py` marks a row `to read` when its text is not a text I read; the count is in the table. The last build: `SOUND.md` sha256 `deb56c73aff24daece4836ee7eb45c6aafa69cebc2d6f13c402bb5fe72180491`, MEASURED equal on my copy to the writer's word of 12:21 PM.

| Check of the task | Script (argument: the build folder, then the folder for the output) | Output |
|---|---|---|
| 1. The plan against the list | `plan_things.py`, `plan_things_hand.py`, `plan_side.py`, `boss_attacks.py` | `plan_side.tsv`, `boss_attacks.tsv` |
| 2. What a high-quality mobile game of this kind has | `kinds_hand.py`, `kinds.py` | `kinds.tsv` |
| 3. The descriptions, read | `sample.py` (the fixed sample), `verdicts_hand.py` and `verdicts_last.py` (my verdicts of the two readings), `read.py`, `desc_flags.py` (patterns over every row) | `read.tsv`, `sample.tsv`, `flags.tsv` |
| 4. The tiers | `tiers.py` | `tiers.tsv` |
| 5. The rules of section 5 | `stated.py`, `proposals.py` | `stated.tsv`, `proposals.tsv` |
| All of it on one build | `runall.sh <build> <outdir>` | |
| This file | `counts.py`, `check_md.py` | `CHECK.md` |

## 2. The counts

| Count (MEASURED, counts.py) | build of 11:53 AM | last build of 12:21 PM |
|---|---:|---:|
| cue rows of the build | 1268 | 1356 |
| - tier must | 676 | 733 |
| - tier should | 517 | 547 |
| - tier could | 75 | 76 |
| coverage rows of the build | 4036 | 4230 |
| check 1: things on my plan-side list | 2482 | 2482 |
| - found: sound | 2339 | 2440 |
| - found: nothing | 98 | 6 |
| - found: sound of the kit family only | 25 | 0 |
| - found: no event for a player in the plan | 9 | 9 |
| - found: rule of play | 5 | 21 |
| - found: sound, other group only | 3 | 3 |
| - found: reason for no sound | 3 | 3 |
| check 1: boss attacks (48 cards x 4) | 192 | 192 |
| - tell and strike | 126 | 172 |
| - tell, and no strike by a rule of play | 0 | 16 |
| - tell only | 28 | 2 |
| - strike only, no tell | 21 | 2 |
| - no sound at all | 17 | 0 |
| - with no tell sound | 38 | 2 |
| check 2: kinds | 65 | 65 |
| - the plan has the event and the list has the sound | 60 | 60 |
| - the plan has the event and the list has no sound (fault) | 0 | 0 |
| - the plan has no such event (gap for Brandon) | 5 | 5 |
| check 3: rows in read.tsv | 330 | 333 |
| - of them in the fixed sample | 323 | 326 |
| - first five minutes | 91 | 91 |
| - section 5.9 | 17 | 17 |
| - verdict ok | 280 | 318 |
| - verdict reword | 33 | 12 |
| - verdict length | 12 | 2 |
| - verdict tier | 2 | 2 |
| - verdict wrong moment | 7 | 0 |
| - verdict to read | 0 | 0 |
| - sample rows by group | A 24 B 21 D 21 E 34 L 27 M 22 P 14 R 32 S 33 U 35 W 36 X 24 | A 24 B 24 D 21 E 34 L 27 M 22 P 14 R 32 S 33 U 35 W 36 X 24 |
| check 3: pattern flags over every cue row | 173 | 104 |
| - flag: bell | 45 | 39 |
| - flag: leans on another sound | 32 | 20 |
| - flag: count or source left open | 24 | 2 |
| - flag: loop under 3 s | 15 | 0 |
| - flag: tell sound under 0.6 of the tell time | 12 | 12 |
| - flag: press sound over 0.3 s | 10 | 10 |
| - flag: form of the words (doubled ending or stray space) | 7 | 15 |
| - flag: loop with a single event in it | 6 | 1 |
| - flag: tell sound longer than the tell time | 6 | 2 |
| - flag: horn rule: says war horn | 4 | 0 |
| - flag: drum rule: a large low drum outside the warning | 4 | 0 |
| - flag: loop whose moment is `At random gaps` | 4 | 0 |
| - flag: more than 5 takes under one description | 2 | 2 |
| - flag: horn in a music or stinger row (5.6: no music track holds a horn) | 2 | 0 |
| check 4: rows in tiers.tsv | 137 | 129 |
| - distinct cues | 123 | 115 |
| - a press of a button, not must | 16 | 16 |
| - a warning or tell, not must | 37 | 29 |
| - first five minutes, not must | 48 | 48 |
| - hurt, not must | 3 | 3 |
| - must, a fall sound of regular enemies (5 takes) | 10 | 10 |
| - must, a land rule start (3 takes) | 5 | 5 |
| - must, a menu moment outside a run | 4 | 4 |
| - must, heard only with keys or a controller | 1 | 1 |
| - the chest, not must | 6 | 6 |
| - the level-up hand, not must | 7 | 7 |
| check 5: code-marked passages in STATED sentences of 4.1 and 5 | 24 | 25 |
| - page | 11 | 11 |
| - stands | 11 | 12 |
| - stands (the file is named by words, not by its name) | 2 | 2 |
| check 5: 5.9 cue that carries meaning (boss warning, hurt, save failed, Collect) with more than one take | 0 | 0 |
| check 5: 5.9 cue that carries meaning and is not `must` | 1 | 1 |
| check 5: 5.2 take counts in the text that differ from cues.tsv | 1 | 0 |
| check 5: 5.2 cue with more takes than 5 (the rule: up to 5) | 2 | 2 |
| check 5: 5.4 `no sound for a tick of damage`: cue whose name or moment is a tick of damage | 1 | 0 |
| check 5: 5.6 `no music track holds a horn`: music or stinger row of group S that names a horn | 2 | 0 |
| check 5: 5.6 `before a lord there is no horn`: war horn row whose moment says it plays before the lord | 8 | 0 |
| check 5: 5.7 setting key named in section 5 that is not in GAME-PLAN-settings.md | 0 | 0 |
| check 5: 5.7 `Stingers follow Music volume`: `must` rows of group S that are one-shots under 6 s (heard or lost with the Music slider) | 12 | 0 |
| check 5: 4.1 rule 6: row whose description names a bell and whose body is not in the table of bells | 23 | 0 |
| check 5: 4.1 rule 6: name in the table of bells that stands nowhere in the plan files (game-plan/*.md, top folder) | 0 | 1 |
| check 5: coverage.tsv: row with no cue id (classed `no sound file, a rule of play`) whose own note says a family row or take plays | 0 | 4 |
| check 5: 5.9 `Every sound in this file doubles something that is drawn`: row that plays `At random gaps` | 21 | 0 |
| check 5: 5.9 rows whose picture the file itself says no run screen shows (11.2: lance couched, Bulwark block and recharge) | 2 | 2 |
| check 5: plan line that names the older list as the sound list | 2 | 2 |
| check 5: 11.3 count of the gaps of 11.2 that differs from the list of 11.2 | 0 | 0 |
| - flag: count in the moment differs from the count in the description | 0 | 1 |
| check 5: 4.1 rule 6: row whose description names a bell and whose body is not in the table of bells (the rule says `No other sound of the list is a bell`) | 0 | 12 |

## 3. The faults that stand on the last build of 12:21 PM, in order of weight

Each: the place, the words as they stand, the words or number I hold to be right. Where a fault is a list of rows, the rows and my words for each are in `read.tsv` (column `words`), `flags.tsv`, `tiers.tsv`, `proposals.tsv` or `boss_attacks.tsv`. Section 3b says what became of the faults of the first pass.

### S1. Tiers of what a player needs (check 4). Weight: high. The lead rules

MEASURED on the last build of 12:21 PM (`tiers.tsv`):
- First five minutes of a run in land 1, not `must`: 48 cues: A009, A010, A011, B001, E001, E003, E007, E027, E037, E044, E086, E087, L005, L007, M004, M005, M006, M007, M008, M009, M010, M012, M014, P002, P003, P005, P008, P009, P010, P011, P013, P014, R002, R004, R009, R010, R011, R012, R017, R018, R021, R028, U001, U002, W004, W008, W064, W065.
- Hurt, not `must`: M012, X015, X017. M012 is the heavy or crushing hit, the hurt a player most needs to tell apart; 5.9 lists hurt among the cues that carry meaning. I hold `must`.
- B001, a boss or giant enters: `should`. STATED (`ENEMIES-bosses.md`, line 911): the first giant of level 1 enters at 5:00. I hold `must`.
- Warnings and tells, not `must`: 29 cues: B006, B016, B019, B036, B054, B062, B104, B108, B137, B219, B222, B242, B244, B256, B262, B269, B272, B275, B288, B308, B317, B319, B323, B328, B338, B420, B490, E079, L004. Some of these matches are rests or strikes by their words; each needs the lead's eye.
- The chest, not `must`: R004, R005, R009, R019, R020, R021. The level-up hand, not `must`: R002, R004, R009, R010, R011, R012, R023. A press of a button, not `must`: R004, R009, R011, R012, U012, U013, U014, U020, U023, U025, U026, U027, U029, U030, U031, U032.
- `must` that a player might never miss: U008 (heard only with keys or a controller); E002, E004, E006, E008, E010, E012, E014, E016, E018, E020 (ten fall families of regular enemies, 5 takes each: STATED, a third party page on Vampire Survivors, `most fodder vanishes silently on death`; STATED, Lone Survivors patch notes of Oct 5, 2026, `Kills have their own pop`; practice is split); A055, A056, A058, A060, A061 (land rule starts); U024, U033, U034, U035 (menu moments outside a run).
- PROPOSAL: beyond the list's own `must`, I hold `must` for M012, B001, U001 and U002 (pause and resume frame every stop of the fight), R009 (the reroll is a press on the level-up hand) and R021 (the chest's summary). The rest of the first-five-minutes rows can stay `should` if the first pass buys every `should` row once before any second take.

### S2. Four boss attacks with half a sound (check 1). Weight: high

- STATED (`ENEMIES-bosses.md`, line 99): `The player never has to read the HUD to know which attack is coming; the marks and sounds say it.`
- MEASURED (`boss_attacks.tsv`): of 192 attacks, tell and strike 172; tell, and the strike answered by a rule row of the map 16; tell only 2; strike only 2; no sound at all 0.
- No tell found: Crag Wyvern Matriarch (LA5), Twin Crag Cross (kit S4); Ember Wyrm (LA6), Twin Cinder Cross (kit S4). For these two cards `coverage.tsv` has `tell of S1 ... (added row, checker)` on B432 and `for S4 ...` on the strike row B704, and no row that names the tell of S4; the family row B687 (reader row ELB:814) has the Battlement Gargoyle and the Seraph as its only members. Right: both cards as members of B687, or `tell of S1 and of S4` in their B432 rows.
- No strike found: Bloodfen Mosquito Queen (LA3), Double-Whine Cross (kit S4); Great Roc (LA4), Desert Eyrie Cry (kit S3). The Mosquito Queen has no `for S4` member row as the other five S4 cards have. The Great Roc's cry: STATED (the card, `LA4-scorched-wastes.md` line 124) `piercing scream pose as the 3 L shockwave band starts (0.6 s, Graze)`: the band hurts by itself, so the rule row for attacks that only call helpers (ELB:832) does not answer it, and the card is not a member of that row. Right: a strike row for each, or a rule row that says why not.
- Things of my list found nowhere on the last build of 12:21 PM: 6 (`plan_side.tsv`, column `found` = `nothing`): Bloodfen Mosquito Queen (LA3): attack Double-Whine Cross (kit S4), strike; Great Roc (LA4): attack Desert Eyrie Cry (kit S3), strike; Crag Wyvern Matriarch (LA5): Stronger form; Crag Wyvern Matriarch (LA5): attack Twin Crag Cross (kit S4), tell; Ember Wyrm (LA6): Stronger form; Ember Wyrm (LA6): attack Twin Cinder Cross (kit S4), tell.
- How the count was made, so that it can be weighed: 25 answers are derived, not found by name (`matched_by` starts with `derived`): a `Stronger form` is held answered when the tell of the card's fourth attack has its sound; an `Opening pose` with no winded sound of its own is held answered by the one shared cue D002; a strike is held answered when the tell cue's own moment runs on into the release. D002: its name says `bosses, giants and lords`, its `plays_when` says `the lord holds`; right: `the body holds`.

### S3. The map counts four sounds as rules of play (check 1). Weight: middle; it moves two figures of SOUND.md

- Place: `coverage.tsv`, rows ELB:669 Briar Huntmistress (LA2): strike of M2 Drawn Thorn Burst; ELB:672 Rotcap Sporemother (LA2): travel of Bo2 Puffball Bowl; ELB:682 Wolfmother Thane (LA2): strike of W3 Hook Across the Moss; ELB:687 Reliquary Hart (LA2): the Hart loses a fifth of its health.
- As they stand: cue_ids empty, note `no sound file, a rule of play: No new sound is made for this moment: ...` and then the family row or take that plays (`the family take of bow_release played lighter`, `family row roll_loop`, `family row swing_metal`, `family row coin_spill`).
- Right: the family cue id in cue_ids, and the four counted with the things that use a sound. SOUND.md line 40 says `4,080 use a sound, 121 are answered by a rule of play`; with these four it would be 4,084 and 117 (PROPOSAL; the numbers checker holds the figures).

### S4. The bells (check 3 and check 5). Weight: middle

- Place: SOUND.md 4.1 rule 6 (line 67): `No other sound of the list is a bell`.
- MEASURED: 12 rows name a bell in `sounds_like` and have no body in the table of rule 6: L062; B341; B343; B531; B610; D101; D110; D114; D130; S001; S022; S030. A simile (`bell-like`) and `no bell` are not counted. By their names: an elite and a giant of land 7, tells of two lords (groups D and its A and G attacks), the land 1 track and two stingers.
- Right: the sentence narrowed (`no other sound of lands 3 and 8, and none of the knight's`), or rows in the table for lands 6 and 7; S001, S022 and S030 without a bell or named.
- Same table, line 82: `the Storm Crown's flash`. MEASURED: 1 name of the table stands in no `.md` of `game-plan/` (Storm Crown). The row is X024 `Radiant Glory` (STATED, `GAME-PLAN-systems.md` line 334). Right: `Radiant Glory`.
- L068, the Chime Caller: `a bell tone` in the row, `a chime staff, a struck bar` in the table. Right: `one struck metal bar rings high, pure and thin`.
- Whether the order of the bells holds by ear: UNKNOWN until the first listening stop (the file says the same).

### S5. Tell sounds shorter than their tell (check 3). Weight: middle. The lead rules

- MEASURED: 12 tell sounds are under 0.6 of the tell time their own moment gives: B154, B308, B538, B586, B609, D015, D022, D030, D032, D074, D137, D158. D032: a 0.5 s branch snap for a cone shown 1.05 s. SOUND.md 11.2 point 12 puts the question to the lead and keeps the readers' lengths.
- Right (PROPOSAL): either the sound lasts the tell, or `plays_when` says it marks the start of the tell.
- Tell sounds longer than the tell: 2 flags (B142, B409). Read: each row's own moment says the file runs on through the strike (`1.5 s in all`, `into its strike`). Not faults.

### S6. Words (check 3). Weight: light

- Still held from the first reading, rows unchanged: P007 (`A long easy breath let out by a tired man` in 0.6 s; a man's breath is a voice to a generator; right: the strap and the cup alone). L016 (`one sharper bark marks each turn of the chain of lunges`: the count is open, the name says Triple; right: three barks). A060 (`a beat of quiet, then` at the start of a 0.75 s file for a 0.75 s warning; right: the crackle from the start). S011 and S015 (war horns that end `sagging in pitch` and `bending slightly upward` against `one steady note` of rule 4).
- The ending stands twice (`no voice, no music. No voice, no music.`) or a space stands before a comma: 15 rows: X007, X009, B023, B032, B086, B293, B456, B458, B503, B540, B542, B543, B629, B639, A064.
- A count in the moment that differs from the count in the description: B660 (`five coins` and `three coins`). A count left open: A014, A018.
- The flag `leans on another sound`: 20 rows. Read by the flagged words: each compares inside its own description (`than the first`, `the same instant`) or with a thing of the world (`than a man`); none leans on another cue. The flag `loop with a single event in it` on W051 is a false flag of my script.
- The verdicts of the rows read, on the last build of 12:21 PM: ok 318, reword 12 (A060, B540, B660, L016, L068, P007, S011, S015, S030, X007, X009, X024), length 2 (A060, D032), tier 2 (B001, M012), wrong moment 0, to read 0.

### S7. Rules of section 5 (check 5). Weight: light; three points are the lead's

- 5.7, the Music slider: the last build says every one-shot of group S follows Effects volume, by ID, as a PROPOSAL for the lead. The setting's own words (STATED, `GAME-PLAN-settings.md`, row `audio_sfx_pct`): `Scales weapon hits, enemy tells, pickups, chests and menu cues.` The lead rules.
- 5.9 `Every sound in this file doubles something that is drawn`: W026; W027 have no picture by SOUND.md 11.2 point 3 itself. The lead rules (a picture, or the rows out).
- 5.2: rows with more takes than `up to 5`: M010 (6); B001 (7). The section names the two as sets of surfaces and `SETS.tsv` gives each take its own words (read: 13 rows). Stands as an exception said in the text.
- 5.2 take counts of the text against `cues.tsv`: no difference. 5.4 a tick of damage: no row. 5.6 a horn in a music or stinger row: 0; a war horn row that plays before a lord: 0. 5.9 rows at random gaps: 0. 5.9 cues that carry meaning with more than one take: 0. 5.7 setting keys missing from `GAME-PLAN-settings.md`: 0.
- STATED passages of 4.1 and 5 that name a plan file or `PRACTICE.md`: 12 stand at the place named, 2 more stand with the file named by words only (`boss-cards/LA3-blighted-mire.md` line 122, `GAME-PLAN-systems.md` line 608), 0 not found. 11 passages are given to web pages and were not opened again in this check.
- For the lead, not the writer: `GAME-PLAN-systems.md` lines 606 and 765 still name `research/round2/sound_asset_list.md` as the sound list. `PACKS.md` is not in the plan copy `/tmp/lead_cite/tree/`; I read it in `store_plan_writer/`.

## 3b. The faults of the first pass and what became of them

The first pass was made on the build of 11:53 AM and mailed to the writer at 12:02, about 12:09 and 12:19 PM and to the lead at 12:22 PM (`CHECK-first-pass.md` is that report as it stood). Numbers below: first the build of 11:53 AM, then the last build of 12:21 PM, both by the scripts as they stand now.

| Fault of the first pass | build of 11:53 AM | last build of 12:21 PM | State |
|---|---:|---:|---|
| Boss attacks with no tell sound, of 192 | 38 | 2 | mended but for S2 |
| Things of my list found nowhere in the map | 98 | 6 | mended but for S2 |
| `must` one-shots of group S under `Stingers follow Music volume` | 12 | 0 | reworded as a PROPOSAL in 5.7; the lead rules |
| War horn rows that say they play before a lord | 8 | 0 | mended |
| Rows of group S that name a horn against 5.6 | 2 | 0 | mended |
| Rows that say `war horn` outside the eight | 4 | 0 | mended |
| A large low drum outside the warning | 4 | 0 | mended |
| Tell sounds longer than the tell | 6 | 2 | mended (the two left are not faults, S5) |
| Loops under 3 s | 15 | 0 | mended |
| Loops with a single event | 6 | 1 | mended (the one left is a false flag) |
| Loops whose moment is `At random gaps` | 4 | 0 | mended |
| Rows that play `At random gaps` against 5.9 | 21 | 0 | mended: `While the drawn prop is in view` |
| Rows that lean on another sound (flag) | 32 | 20 | mended (those left do not lean on a cue, S6) |
| A count or a source left open (flag) | 24 | 2 | mended but for A014, A018 |
| Rows that name a bell outside the table of rule 6 | 23 | 12 | the knight's bells are in the table; S4 stands |
| 5.2 take counts that differ from `cues.tsv` | 1 | 0 | mended: the text says the 18 music tracks are not counted |
| 5.4 a cue on a tick of damage | 1 | 0 | mended: W048 plays once for the circle |
| Verdict marks of the reading other than ok (a row may carry two) | 54 | 16 | see S6 |

Withdrawn in writing: my first report gave 149 things found nowhere and 61 attacks with no tell on the build of 11:53 AM. Those were made with my first matcher, which looked for the names of the plan in the list. The second matcher also reads the writer's map (`coverage.tsv`, column `thing`, and the moment of the cue on the same reader row) and three derived answers (S2). On the same build it gives 98 and 38. The fault was real at either number; the first figures overstated it.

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
- Rows marked `to read` on the last build of 12:21 PM: 0.
- The writer's count of 4,230 things with 0 without an answer is the count of its own map; I did not run its scripts. My list has 2482 things of the plan and is made another way, so the two totals are not the same count.
- Survivor.io's own list of effects, and how either game limits voices: UNKNOWN (no page found; `PRACTICE.md` line 175 says the same).
- The passages of section 5 given to web pages (11): not opened again by me in check 5; the numbers checker and the researcher hold them.
- The 24 regular enemies of lands 7 and 8 are not drawn (`PROPOSAL, to be drawn` in `ENEMIES-rosters.md`); their families can only be checked against words.
- The writer's build changed while I worked; a copy can be taken between two of its files. Every script runs again on the build the writer names as last.
