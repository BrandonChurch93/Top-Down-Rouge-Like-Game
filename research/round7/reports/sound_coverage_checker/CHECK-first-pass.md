# CHECK.md: the sound list, checked from the plan's side (checker two, sound_coverage_checker)

Written 12:22 PM MT, Wed Dec 2, 2026 (clock read), by `check_md.py`. Folder: `/home/user/workspace/dk_decisions/round7/sound_coverage_checker/`.

Labels: MEASURED (a count by one of my scripts, on the build named), STATED (the file and line, or the page and the day), UNKNOWN, PROPOSAL (mine unless another name stands). Quotation marks hold Brandon's words alone; a file's or a page's words stand in code marks. No ElevenLabs call was made and no credit was spent. Nothing of the writer's was run, copied or changed; the plan copy was read only.

## 1. What was checked, on which build

Builds (copies of the writer's folder, read only): `snap/` = build of 11:53 AM; `snap2/` = copy of 12:18 PM. `at-start/` is the copy of 11:44 AM (1,187 cue rows), kept and not reported on.

The reading of check 3 (every sample row read by me, not by script) was done on the build of 11:53 AM. A row whose text changed after it was read is marked `to read` by `read.py` until it is read again; the count is in the table.

| Check of the task | Script (argument: the build folder, then the folder for the output) | Output |
|---|---|---|
| 1. The plan against the list | `plan_things.py`, `plan_things_hand.py`, `plan_side.py`, `boss_attacks.py` | `plan_side.tsv`, `boss_attacks.tsv` |
| 2. What a high-quality mobile game of this kind has | `kinds_hand.py`, `kinds.py` | `kinds.tsv` |
| 3. The descriptions, read | `sample.py` (the fixed sample), `verdicts_hand.py` (my verdicts), `read.py`, `desc_flags.py` (patterns over every row) | `read.tsv`, `sample.tsv`, `flags.tsv` |
| 4. The tiers | `tiers.py` | `tiers.tsv` |
| 5. The rules of section 5 | `stated.py`, `proposals.py` | `stated.tsv`, `proposals.tsv` |
| All of it on one build | `runall.sh <build> <outdir>` | |
| This file | `counts.py`, `check_md.py` | `CHECK.md` |

## 2. The counts

| Count (MEASURED, counts.py) | build of 11:53 AM | copy of 12:18 PM |
|---|---:|---:|
| cue rows of the build | 1268 | 1356 |
| - tier must | 676 | 733 |
| - tier should | 517 | 547 |
| - tier could | 75 | 76 |
| coverage rows of the build | 4036 | 4230 |
| check 1: things on my plan-side list | 2482 | 2482 |
| - found: sound | 2281 | 2376 |
| - found: nothing | 149 | 83 |
| - found: sound of the kit family only | 32 | 3 |
| - found: no event for a player in the plan | 9 | 9 |
| - found: rule of play | 5 | 5 |
| - found: sound, other group only | 3 | 3 |
| - found: reason for no sound | 3 | 3 |
| check 1: boss attacks (48 cards x 4) | 192 | 192 |
| - tell and strike | 100 | 145 |
| - tell only | 31 | 32 |
| - strike only, no tell | 31 | 11 |
| - no sound at all | 30 | 4 |
| - with no tell sound | 61 | 15 |
| check 2: kinds | 65 | 65 |
| - the plan has the event and the list has the sound | 60 | 60 |
| - the plan has the event and the list has no sound (fault) | 0 | 0 |
| - the plan has no such event (gap for Brandon) | 5 | 5 |
| check 3: rows in read.tsv | 330 | 333 |
| - of them in the fixed sample | 323 | 326 |
| - first five minutes | 91 | 91 |
| - section 5.9 | 17 | 17 |
| - verdict ok | 280 | 256 |
| - verdict reword | 33 | 9 |
| - verdict length | 12 | 2 |
| - verdict tier | 2 | 1 |
| - verdict wrong moment | 7 | 0 |
| - verdict to read | 0 | 66 |
| - sample rows by group | A 24 B 21 D 21 E 34 L 27 M 22 P 14 R 32 S 33 U 35 W 36 X 24 | A 24 B 24 D 21 E 34 L 27 M 22 P 14 R 32 S 33 U 35 W 36 X 24 |
| check 3: pattern flags over every cue row | 166 | 88 |
| - flag: bell | 45 | 39 |
| - flag: leans on another sound | 32 | 20 |
| - flag: count or source left open | 24 | 2 |
| - flag: loop under 3 s | 15 | 0 |
| - flag: tell sound under 0.6 of the tell time | 12 | 12 |
| - flag: press sound over 0.3 s | 10 | 10 |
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
| check 5: code-marked passages in STATED sentences of 4.1 and 5 | 24 | 24 |
| - page | 11 | 11 |
| - stands | 11 | 11 |
| - stands (the file is named by words, not by its name) | 2 | 2 |
| check 5: 5.9 cue that carries meaning (boss warning, hurt, save failed, Collect) with more than one take | 0 | 0 |
| check 5: 5.9 cue that carries meaning and is not `must` | 1 | 1 |
| check 5: 5.2 take counts in the text that differ from cues.tsv | 1 | 1 |
| check 5: 5.2 cue with more takes than 5 (the rule: up to 5) | 2 | 2 |
| check 5: 5.4 `no sound for a tick of damage`: cue whose name or moment is a tick of damage | 1 | 1 |
| check 5: 5.6 `no music track holds a horn`: music or stinger row of group S that names a horn | 2 | 0 |
| check 5: 5.6 `before a lord there is no horn`: war horn row whose moment says it plays before the lord | 8 | 8 |
| check 5: 5.7 setting key named in section 5 that is not in GAME-PLAN-settings.md | 0 | 0 |
| check 5: 5.7 `Stingers follow Music volume`: `must` rows of group S that are one-shots under 6 s (heard or lost with the Music slider) | 12 | 12 |
| check 5: 5.9 `Every sound in this file doubles something that is drawn`: row that plays `At random gaps` | 21 | 16 |
| check 5: 5.9 rows whose picture the file itself says no run screen shows (11.2: lance couched, Bulwark block and recharge) | 2 | 2 |
| check 5: plan line that names the older list as the sound list | 2 | 2 |
| check 5: 11.3 count of the gaps of 11.2 that differs from the list of 11.2 | 0 | 0 |

## 3. The faults, in order of weight

Each: the place, the words as they stand, the words or number I hold to be right. Where a fault is a list of rows, the rows and my words for each are in `read.tsv` (column `words`), `flags.tsv`, `tiers.tsv` or `boss_attacks.tsv`.

### F1. Boss attacks with no warning sound (check 1). Weight: highest

- Place: group B of `cues.tsv` and `coverage.tsv`, against the 48 boss cards of `game-plan/boss-cards/` (4 attacks each).
- STATED (`ENEMIES-bosses.md`, line 99): `The player never has to read the HUD to know which attack is coming; the marks and sounds say it.`
- MEASURED: attacks with no tell sound: 61 on the build of 11:53 AM, 15 on the copy of 12:18 PM, of 192. With no sound at all: 30 on the build of 11:53 AM, 4 on the copy of 12:18 PM.
- Right: every one of the 192 attacks has a tell sound, its own or the kit family's (the lead's ruling of 11:51 AM, SOUND.md 5.3), and the card is a member of the family row in `coverage.tsv`.
- The attacks still without a tell on the copy of 12:18 PM (MEASURED, `out_snap2/boss_attacks.tsv`): Brigand Quarrelmaster (LA1), Bolt Wall (stronger form) (kit M4); Briar Huntmistress (LA2), Living Bow Wall (kit M4); Hollowmoon Owl (LA2), Four-Eye Cross Dive (kit S4); Bloodfen Mosquito Queen (LA3), Mud Clot Drop (kit S2); Frostbow Draugr (LA5), Hoarfrost Vault (kit M3); Crag Wyvern Matriarch (LA5), Crag Swoop (kit S1); Crag Wyvern Matriarch (LA5), Twin Crag Cross (kit S4); Ruin Arbalester (LA6), Ember Vault (kit M3); Ember Wyrm (LA6), Cinder Swoop (kit S1); Ember Wyrm (LA6), Molten Slab Drop (kit S2); Ember Wyrm (LA6), Twin Cinder Cross (kit S4); Briar Boggart (LA7), Quake Stomp (bare-handed) (kit B3); Spore Duchess (LA7), Great Cap (stronger form) (kit Bo4); Hollow Herald (LA7), Muster Line (stronger form) (kit W4); Hob Horse-Thief (LA7), Coffer Swing (stronger form) (kit R4).
- Also MEASURED on the same build: 83 things of my list are found nowhere in `coverage.tsv` (`plan_side.tsv`, column `found` = `nothing`): parts of boss cards (the `Stronger form`, some opening poses, the attack a giant inherits) and the tell or strike halves of the attacks above. The writer took fault 1 as a fault at 12:03 PM and is adding the kit family rows.

### F2. The boss warning follows the Music slider (check 5). Weight: high. The lead rules

- Place: SOUND.md 5.7, `Stingers follow Music volume`, with group S (section 6.12, headed Stingers).
- MEASURED: 12 on the build of 11:53 AM, 12 on the copy of 12:18 PM one-shot rows of tier `must` in group S (S009; S010; S011; S012; S013; S014; S015; S016; S017; S022; S023; S025): the eight war horns, the warning drum, the land cleared, Victory, Defeat.
- Against: SOUND.md 5.6 calls the horn and the drum `sound effects`; 5.9 and `GAME-PLAN-systems.md` line 608 (STATED) name the boss warning among `The cues that carry meaning`; the setting's own words (STATED, `GAME-PLAN-settings.md`, row `audio_sfx_pct`) are `Scales weapon hits, enemy tells, pickups, chests and menu cues.` STATED (a Survivor.io player, `PRACTICE.md` line 207): `Background music off, sound effects on.` Such a player would lose the warning.
- Right (PROPOSAL): only looping music tracks follow Music volume. Every one-shot of group S follows Effects volume. 5.7 says it by ID.

### F3. The horn before a lord: the rule and the rows disagree (check 5). Weight: high

- Place: SOUND.md 5.6, `before a lord there is no horn`, against the `plays_when` of the war horn rows.
- MEASURED: 8 on the build of 11:53 AM, 8 on the copy of 12:18 PM war horn rows say `(and before the lord, see note)`.
- STATED (`ENEMIES-lords.md`, line 26): `Show the title and a distinct entrance sound, then close the Arena ring`; the line names no horn. So the rule of 5.6 fits the plan and the rows do not.
- Right: strike `and before the lord` from the rows (or strike the rule; the lead rules which).

### F4. Tiers of what a player needs (check 4). Weight: high. The lead rules

MEASURED on the copy of 12:18 PM (`out_snap2/tiers.tsv`):
- First five minutes of a run in land 1, not `must`: 48 cues: A009, A010, A011, B001, E001, E003, E007, E027, E037, E044, E086, E087, L005, L007, M004, M005, M006, M007, M008, M009, M010, M012, M014, P002, P003, P005, P008, P009, P010, P011, P013, P014, R002, R004, R009, R010, R011, R012, R017, R018, R021, R028, U001, U002, W004, W008, W064, W065.
- Hurt, not `must`: M012, X015, X017. M012 is the heavy or crushing hit, the hurt a player most needs to tell apart; 5.9 lists hurt among the cues that carry meaning. I hold `must`.
- B001, a boss or giant enters: `should`. STATED (`ENEMIES-bosses.md`, line 911): the first giant of level 1 enters at 5:00. I hold `must`.
- Warnings and tells, not `must`: 29 cues: B006, B016, B019, B036, B054, B062, B104, B108, B137, B219, B222, B242, B244, B256, B262, B269, B272, B275, B288, B308, B317, B319, B323, B328, B338, B420, B490, E079, L004. Some of these matches are rests or strikes by their words; each needs the lead's eye.
- The chest, not `must`: R004, R005, R009, R019, R020, R021. The level-up hand, not `must`: R002, R004, R009, R010, R011, R012, R023. A press of a button, not `must`: R004, R009, R011, R012, U012, U013, U014, U020, U023, U025, U026, U027, U029, U030, U031, U032.
- `must` that a player might never miss: U008 (heard only with keys or a controller); E002, E004, E006, E008, E010, E012, E014, E016, E018, E020 (ten fall families of regular enemies, 5 takes each: STATED, a third party page on Vampire Survivors, `most fodder vanishes silently on death`; STATED, Lone Survivors patch notes of Oct 5, 2026, `Kills have their own pop`; practice is split); A055, A056, A058, A060, A061 (land rule starts); U024, U033, U034, U035 (menu moments outside a run).
- PROPOSAL: beyond the list's own `must`, I hold `must` for M012, B001, U001 and U002 (pause and resume frame every stop of the fight), R009 (the reroll is a press on the level-up hand) and R021 (the chest's summary). The rest of the first-five-minutes rows can stay `should` if the first pass buys every `should` row once before any second take.

### F5. Bells outside the order of rule 6 (check 3). Weight: middle

- Place: SOUND.md 4.1 rule 6 has a table of seven bells for lands 3 and 8. MEASURED: 45 on the build of 11:53 AM, 39 on the copy of 12:18 PM cue rows name a bell (`flags.tsv`, flag `bell`); those of lands 3 and 8 bodies are in the table.
- Rows read that ring a bell the table does not hold: L003 (the arrival of every elite in all lands: `a small brass hand bell`), L004, W036 (`A large dark bronze bell struck once`, every 1.3 s), W006, R024 (`A large bronze bell struck once whose note swells instead of fading`), R027, X024 (`One large bronze bell struck once in a stone hall`), S008 (the land 8 track: `small bright hand bells on the strong beats`), L068 (`a bell tone` where the table has `a chime staff, a struck bar`).
- Right: either a second table for the bells of the rider, the rewards and the elites with size and pitch (so that a boss bell of land 3 or 8 is never mistaken), or another source for each. My words for each row: `read.tsv`.

### F6. Lengths against the moment (check 3). Weight: middle

- Tell sounds longer than the plan's tell: 6 on the build of 11:53 AM, 2 on the copy of 12:18 PM (`flags.tsv`). STATED (`ENEMIES-behaviours.md`, line 784): the Rally outline unfolds for 0.70 s; E082 to E085 are 0.9 s. Right: 0.7 s.
- Tell sounds under 0.6 of the tell they mark: 12 on the build of 11:53 AM, 12 on the copy of 12:18 PM (B154, B308, B538, B586, B609, D015, D022, D030, D032, D074, D137, D158 on the 11:53 AM build). D032: a 0.5 s branch snap for a cone shown 1.05 s. Right: the sound lasts the tell, or `plays_when` says it marks the start of the tell and what marks the strike.
- Loops under 3 s: 15 on the build of 11:53 AM, 0 on the copy of 12:18 PM. M001 to M003 (the gallop, 2 s) are heard for the whole of a run; any creak in them comes round every 2 s. Right: 4 s or more, and no single event in the loop.
- A060: `a beat of quiet, then` at the start of a 0.75 s file that marks a 0.75 s warning. Right: the crackle starts at once.
- Press sounds over 0.3 s: 10 on the build of 11:53 AM, 10 on the copy of 12:18 PM (U020, U021, U023, U024, U026, U029, U030, R008, R009, R022). Read and held `ok` where the row is a reward or a confirm with a tail; the lead may hold U020 (0.5 s) and U030 (0.35 s) to 0.3 s.

### F7. Rows a generator cannot make from the words alone (check 3). Weight: middle

- M010: one description names 8 surfaces, 6 takes. B001: 7 takes, `the wall's material`. MEASURED: 2 on the build of 11:53 AM, 2 on the copy of 12:18 PM rows have more than 5 takes under one description; 5.2 says up to 5. Right: one row or one text for each surface and each wall.
- Rows that lean on another sound (`lower than the on sound`, `than a jab`, `The arrival bell call played backward`): 32 on the build of 11:53 AM, 20 on the copy of 12:18 PM (`flags.tsv`). A generator has no other sound to compare with. Right: say the pitch and weight outright.
- Rows that leave a count or a source open (`one or two`, `yelp or squawk`): 24 on the build of 11:53 AM, 2 on the copy of 12:18 PM.
- U006: its first clause is not a sound a file can hold, and `one slow low strike on a slack war drum` is the warning drum of rule 5 at another moment. P007: `A long easy breath` in 0.6 s, and a man's breath against rule 1. E005: a cry on every hit of a horde.

### F8. Loops with an event that comes round, and wrong moments (check 3). Weight: middle

- Loops with a single event: 6 on the build of 11:53 AM, 1 on the copy of 12:18 PM (A063 `a cloth banner fluttering slowly now and then`; X007 `stray spark ticks`; X009; M001 to M003).
- Loops whose moment is `At random gaps`: 4 on the build of 11:53 AM, 16 on the copy of 12:18 PM (A011, A022, A024, A028): a stream does not start at random. A029: the name says `when a ring locks`, the moment says random gaps. B570: one file for two moments. B150: the writer's own open note stands in `plays_when`.
- W051: `a fine, even, shimmering hum`, `Bright`, a loop, `must`: against rule 3 of 4.1 (`nothing bright and steady`) and close to electronic.

### F9. Rules of section 5 against the list and the plan (check 5). Weight: middle to light

- 5.2, the take counts in the text differ from `cues.tsv`: 1 takes: text 914, cues.tsv 932. Right: the number made from the file.
- 5.4 `no sound for a tick of damage` against W048 (`Censer: a tick of the smoke burns the foes inside`).
- 5.6 `no music track holds a horn`: 2 on the build of 11:53 AM, 0 on the copy of 12:18 PM rows of group S name a horn (S030, S032 on the 11:53 AM build). Horn rule, rows that say `war horn` outside the eight: 4 on the build of 11:53 AM, 0 on the copy of 12:18 PM. Drum rule, a large low drum outside the warning: 4 on the build of 11:53 AM, 0 on the copy of 12:18 PM. S011 and S015: a war horn that sags or bends up, where rule 4 has one steady note.
- 5.9 `Every sound in this file doubles something that is drawn`: 21 on the build of 11:53 AM, 16 on the copy of 12:18 PM rows of group A play `At random gaps in a level, or when the rider is near the drawn prop`; at a random gap the prop may be off screen. Right: `when the drawn prop is in view`. And W026; W027 have no picture by SOUND.md 11.2 point 3 itself.
- 5.9 against `GAME-PLAN-systems.md` line 608 `are the same every time`: MEASURED, 0 on the build of 11:53 AM, 0 on the copy of 12:18 PM cues that carry meaning have more than one take. Stands.
- 5.7 `this file adds no setting`: MEASURED, 0 on the build of 11:53 AM, 0 on the copy of 12:18 PM setting keys named in 5.7 are missing from `GAME-PLAN-settings.md`. Stands.
- STATED passages of 4.1 and 5 that name a plan file: 11 on the build of 11:53 AM, 11 on the copy of 12:18 PM stand at the place named and 2 on the build of 11:53 AM, 2 on the copy of 12:18 PM more stand in the plan with the file named by words only; 0 on the build of 11:53 AM, 0 on the copy of 12:18 PM not found. 11 on the build of 11:53 AM, 11 on the copy of 12:18 PM passages are given to web pages and were not opened again in this check.
- For the lead, not the writer: `GAME-PLAN-systems.md` lines 606 and 765 still name `research/round2/sound_asset_list.md` as the sound list. `PACKS.md` is not in the plan copy `/tmp/lead_cite/tree/`; I read it in `store_plan_writer/`.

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
- Rows marked `to read` on the copy of 12:18 PM: 66. They changed after my reading; they are read again on the writer's last build.
- Survivor.io's own list of effects, and how either game limits voices: UNKNOWN (no page found; `PRACTICE.md` line 175 says the same).
- The passages of section 5 given to web pages (11): not opened again by me in check 5; the numbers checker and the researcher hold them.
- The 24 regular enemies of lands 7 and 8 are not drawn (`PROPOSAL, to be drawn` in `ENEMIES-rosters.md`); their families can only be checked against words.
- The writer's build changed while I worked; a copy can be taken between two of its files. Every script runs again on the build the writer names as last.
