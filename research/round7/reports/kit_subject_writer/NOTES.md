# NOTES of kit_subject_writer

Files: `out/kit/01-BRIEF.md` and `out/kit/02-SUBJECT.md`. Written Dec 2, 2026; these notes at 12:56 PM MT. Plan read at commit `5cf695e2`. Rulings followed: the task mail, KIT-2, KIT-3, APPROVED-1.

## Counts of slots

| File | Slots in the template | Filled from his words, the brief or the plan | Hold no value, and why |
| --- | --- | --- | --- |
| `01-BRIEF.md` | 52 on 36 lines | 18 | 34: the 30 slots of the five film sections (film not planned; one section says so, as the task mail orders), the hook window (1), the three figures of the mix (3) |
| `02-SUBJECT.md` | 45 on 28 lines | 38 | 7: No-WebGL fallback, developer menu, probe frames, lowest frame rate, largest audio size, and the keys and the views of the unit `film` (since KIT-15, point K, each of these is a sentence that says the thing, not a word in the slot) |

No `<FILL` is left in either file (`TEXT-CHECK.txt`).

## Slots I could not fill from his words or the brief

01-BRIEF.md
- Hook window: he states no number of seconds. The line says so and types none.
- Rules for the opening, Shot by shot, Timing, The camera, The card: he has stated nothing of the film. One section, `## The showcase film`, lists what is not stated and says the film addendum settles it.
- Mix: sample rate, loudness, true peak: `not stated` three times, in the template's own sentence.
- Sound effects: no loudness target of his. The line points to `game-plan/SOUND.md` and types no figure of it. That file was laid by Project Planner on Dec 2, 2026, after commit `5cf695e2`; it is in the commit that `plan.commit` names (KIT-4, point 4; KIT-3, point 11: its absence at `5cf695e2` is expected).
- ElevenLabs budget: he states no number. The line holds 0 (no calls) by house rule 17, with his words of Dec 2 that a budget will come.
- Music source: None; his one sentence on royalty free music is quoted.
- Final resolution and render host: not stated; both are asked before the final render.
- The live address and the review page address: none yet; the line names the config keys `hosting.liveAddress` and `hosting.publicReviewPage`.

02-SUBJECT.md
- Minimum touch target: the plan has it as a setting. No number of the game is typed, so the slot holds `set in the plan` and the place (`game-plan/GAME-PLAN-settings.md`, section 4, Touch controls; LR125).
- No-WebGL fallback: neither Brandon nor the plan gives one. The plan says WebGL 2 is the base (`game-plan/STORES.md`, section 4). The line labels the template's plain page as a PROPOSAL of the kit. The lead may strike it.
- Developer or review menu: none (KIT-4, point 6). `live` holds nothing a visitor cannot see; at a play review he uses a save code, taken in by the game's own import (`game-plan/GAME-PLAN-exact-rules.md`, H8). The clause that allowed a menu for the play reviews is out.
- Quality levels: the plan has no automatic probe and no step down by frame rate. Both slots hold `none in the plan`. What the plan does have (the setting `graphics_quality`, `frame_cap`, the crowd cap by the window rule) follows.
- Loading indicator: not in the plan. The line says the Builder draws it from the interface kit parts and logs it.
- Largest audio size: `not stated`. The whole build's size has its line in `game-plan/STORES.md`, section 4.
- Framing checks: None for the film. For the game I list five things the plan already tests by setting (the view area, the rings, the smallest sizes, the safe box, the plan's own way to verify).
- Unit `film`: its keys and views are set by the film addendum.

## My own choices, and why

01-BRIEF.md
1. A paragraph of labels under the first lines (HIS, STATED, MEASURED, UNKNOWN, PROPOSAL; where quotes come from). The template has none; the rules of writing need it once per file.
2. The five film sections of the template stand as one section, `## The showcase film`. The task mail orders one short section. Any other kit file that points to `kit/01-BRIEF.md`, Shot by shot, Timing, The camera or The card should point to `## The showcase film`. Template lines of those sections that still hold for this project are kept inside it word for word (the `cut/MAP.json` line, the `cut/SHOTS.md` line, the prompt opening sentence).
3. The section `## What is built` of `PLAN.md` has no day or time in its heading. I wrote that it has none and that the plan was first written on Nov 27, 2026, and typed no date for those quotes. `## Where it runs and what Brandon receives` is said the same way (KIT-6, point 1: the day of brief section 3 is withdrawn).
4. A fifth thing received, the stage 2 items (store seams, pack pages off and proven in a proof build, the measurement page, the store captures), from section 4 of the brief.
5. Two names are the kit's and not a house rule's: `Dusk Knight - Store Capture <NN> - <Description> - <Resolution>` and `Dusk Knight - Screenshot <NN> - <Description> - <Resolution>`. Both follow the pattern of house rule 12. The same eight names stand in `export.files` of the config (`AGREE-CHECK.txt`).
6. The summary types no count of the game (KIT-4, point 7): it names the units `land-1` to `land-8` and points to `game-plan/README.md`, `## The plan in brief`. The pointer to the prompt opening names `kit/03-METHOD.md`, The film. The ElevenLabs line has the wording of 07 and 08 (KIT-4, point 5).
7. What the Builder may tune: I named the start value of any setting as open, on the words of `game-plan/README.md`, and said that the Builder does not edit the plan's files.

02-SUBJECT.md
1. A paragraph on how to read the file, and a second table (by unit: what it holds, plan files, sheets and round folders), with three lines of compose modules. The template has one table; section 5 of the brief asks for the plan files and folders of each unit.
2. Part names and long cells of the tables stand without code marks; ids, paths, settings and Phase numbers keep them. Code marks are for words of a file or a page.
3. Approved ids are named as ids or ranges only, never as file names. `config/showcase.json`, `keys` is said to win. Every id in the two columns of approved references is in `keys` (`AGREE-CHECK.txt`). `ACE2` is out (APPROVED-1): the row The look in motion says None by id and names the record of the motion test. `MO1-1` is marked to confirm in each place.
4. The ground view is worded as KIT-2, point 3, and KIT-3, point 7. The path of the pair, `references/drafts/round-6/extra/ground/pair/`, is from the tree and from `references/drafts/round-6/README.md`; `PLAN.md` and `game-plan/LEAD-RULINGS.md` do not give that path.
5. Settled differences: eight, as KIT-3, point 3, with the same quotes as `settled` of the config or a longer cut of the same line. Rejected directions: no count typed (KIT-4, point 7); mine are those that bear on the subject, as bullets, and the line points to `kit/04-LOOK.md`, section 1, What the bar means for the build, the bullet Never (KIT-6, point 2), and `references/approved/REJECTED.tsv`. The Round 3 effects stand in both lists.
6. The rejected direction of the two first names: `PLAN.md` gives no time for his words, so none is typed. The rejected direction of `LA9`: his words name LA7 and LA8; that the ninth painting is not taken is the plan's count, and the line says so.
7. What reads at a glance on a phone: four bullets (the knight, the crowd, the marks, pickups) with the plan's settings and no number. The sentence on what reviewers hold against the two games is marked background from `PLAN.md`, `## The look`, and not his rule.
8. The first minutes of play come from `game-plan/GAME-PLAN-exact-rules.md`, I1 to I3, `game-plan/SCREENS-run.md`, Screen 15, and `game-plan/BALANCE-weapons.md`, `## The first minute`. No second is typed.
9. What a large crowd may drop is written as UNKNOWN: the plan sets no rule (`game-plan/ENEMIES-animation.md`, section 9).
10. Which file wins is not restated (KIT-3, point 1): the file points to `kit/00-README.md`, Which file wins.
11. The file names the land of land 8 as Highdawn Terrace and says that one boss card file keeps an older name.
12. No count of the game is typed in 02 (lands, levels, mounts, weapons, relics, enemies, bosses). The first draft had the counts of brief section 5; I took them out after KIT-3, point 2, so that the units table reads as `units` of the config. The file points to `game-plan/README.md`, `## The plan in brief`, and `PLAN.md`, `## Counts`. Ordinals that name a thing stay (level 1, land 2, the first, second and third stage of a mutation).

## Where the template did not fit a game

- 01: Rules for the opening, Shot by shot, Timing and The card are a film's. The camera of the game is not a film slot; the section points to `game-plan/BALANCE-feel.md`, section 3.
- 01: `Product modes` has four modes in `kit/05-ARCHITECTURE.md` and the config; the brief names the two a visitor and the film meet (`live`, `capture`).
- 02: `Scale and dimensions`: no real-world size; every size is in the unit `L`.
- 02: `No-WebGL fallback (3D only)` and `Quality levels: auto-probe` assume a 3D piece.
- 02: `Framing checks (films and 3D)`: bent to the tests of the view the plan already has.
- 02: the units table of the template has one cell for the views; the views stand in the brief's table 5a, copied as it stands, and the cells point to its rows.

## Checks (run again with: python3 checks.py; python3 checks2.py)

- `QUOTES-CHECK.txt`: every string between double quotation marks is an exact substring of `PLAN.md` at `5cf695e2`. `QUOTES.tsv` lists file, line, quote and the `PLAN.md` line. Each quote was also seen to lie inside quotation marks on its `PLAN.md` line, and each typed time was read against the heading above that line.
- `PATHS-CHECK.txt`: every code-marked path, by `git cat-file -e`. Not at the commit: `game-plan/SOUND.md` (expected), the kit's own files, `references/approved/` (with `REJECTED.tsv`), and the paths the build makes (`cut/`, `review/`, `deliver/`).
- `TOKENS-CHECK.txt`: every other code-marked word found in the plan files, the config, the brief or the template.
- `TEXT-CHECK.txt`: no `<FILL`; added text is ASCII, with no dash character and no exclamation point outside his words; template headings kept.
- `AGREE-CHECK.txt`: table 5a equals the brief's; the delivered names equal `export.files`; settled count and quotes agree with the config; approved ids are in `keys`; unit ids are in `units`.
- `PLAN-CHECK.txt`: each cited heading stands in the file named before it; each sheet code named beside a round folder has a picture there; the compose modules named equal the folders of the repo; the template's own lines stand.

Not checked by a script: that each plain sentence about the game says what the plan says. I read each against the plan file it names; the checker should sample them.

KIT-4 (1:00 PM MT, Dec 2, 2026), what I mended: point 3 (the ground pair: He had not said flat or tilted when this kit was written), point 4 (the line on `game-plan/SOUND.md`), point 5 (ElevenLabs), point 6 (no hidden menu), point 7 (the pointer to The film, the count out of the summary, no count of rejected directions). `work/fix04.py` holds the edits.

Checker's sheet, run 2 (1:05 PM MT, Dec 2, 2026), what I mended: B1 (01, Open to tuning: a changed value is one line in `pipeline/OVERRIDES.tsv` with the reason, as KIT-1), D1 (02, the long sentence on the ground split in three). D2 (01, the day of `## Where it runs`) is left for the lead: the day is the brief's, section 3.

KIT-6 (1:07 PM MT, Dec 2, 2026), what I mended: point 1 (01 line 31, the day is out) and point 2 (02 line 180, the pointer names the heading that 04 has). The checker's D2 is closed by point 1. The files are frozen after this.

Checker's sheet, run 4 (1:25 PM MT, Dec 2, 2026), what I mended: B1 (02, rejected directions: the effects of Round 3 are `FX1` and `FX2`; `FX3` is the sheet of the danger marks of Round 3, `references/SHEETS-PLAN.md`, and is settled difference 4). My fault: I had typed the range without reading the row of `FX3`.

KIT-15 (2:13 PM MT, Dec 2, 2026: Partner's check of the kit as laid, and Brandon's words of the afternoon), what I mended. No line was added or removed in either file. `work/fix15.py` holds the edits.
- Q, 01 line 76: his words of 2:03 PM MT added after those of Nov 27; no music is generated; he picks the tracks; the files come by an addendum and stand in `sound.musicFiles`; until then the plan's list (`game-plan/SOUND.md`, section 7; `game-plan/sound/music.tsv`); the stingers; the sentence on what the first status asks, in the words of Q4. I typed no count of tracks or stingers: the file types no count of the game.
- Answer 11, 01 line 78: the point names other owners, and my line said the same thing, so I mended it: his words of 2:00 PM MT on a test first, with the reading; the test is the first batch of `game-plan/SOUND.md`; the first status asks for its number. I typed none of the figures of the batch: the line points to `game-plan/SOUND.md`, sections 3 and 9.5. The last sentence keeps the words of KIT-4, point 5.
- K, 01 line 79: the three slot words are gone; the line says that the sample rate, the loudness and the true peak are not stated and that the film addendum sets them.
- C, 01 lines 91 and 93: no line of mine said that the host is the Builder's to choose. I added that the live address is a Vercel project of his (pointing to `AGENTS.md`, The live address, the section kit_rules_writer adds on this ruling) and, for the film's review page, C9. My choice, so that the list of what he receives does not read as if the host were open.
- 01 line 8: the quotes are copied from `PLAN.md` at `5cf695e2` or, for his words of the afternoon of Dec 2, 2026, from `research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`. Needed because two quotes now come from that file.
- K, 02 lines 86 and 88: the two leftover lines of the template are reworded in plain words (`checks2.py`, part E, lists them as reworded).
- K, 02 lines 97, 119 and 121: the slot words in code marks (set in the plan, none in the plan, not stated) became sentences. Lines 97 and 121 are not named by the point; they are the same kind.
- M, 02 line 99: cut to the dash and labelled as STATED by Partner; the ban on exclamation points is out.
- A, 02 line 129: one sentence added to my own paragraph: the quality hours of rule 54 are, for the game's units, the game's share (pointing to `AGENTS.md`, The clock, and `kit/08-BUILD-ORDER.md`). The template line 127 above it stands unchanged. My choice; the point names other owners.
- Looked for and not found in my two files: a gate on the live address (B), a push rule (D), the comparison sets (E), the check of the approved pictures (F), a check that counts as met after the last try (answer 4), the commit f3d58b2 (C10), who is asked (R).
- `checks.py` now takes a quote from either source: `PLAN.md` at `5cf695e2`, or `HIS-DEC2-AFTERNOON.txt` where the line cites it and types the time of the message. The paths laid after `5cf695e2` are printed as LAID.

KIT-16 (2:18 PM MT, Dec 2, 2026: who decides and who is asked): read against both files; no line changed. No line of mine sends the Builder to Brandon with a question about the game. The things of S6 and the open choices of his that the plan records stand as they were.

KIT-19 (2:36 PM MT, Dec 2, 2026: the route of his music files), what I mended: 01 line 76 alone, inside the line. C1: the sentence on an addendum is out; before the build chat exists he gives the files to Project Planner, after its start to the build chat; the rule is `kit/06-ASSETS.md`, Music and sounds, and is not repeated. C2: the list of the places was put to him as the Music Plan; its copy is `game-plan/sound/MUSIC-PLAN.md`. The sentences of KIT-15, Q3 and Q4 (the stingers; what the first status asks) stay as that ruling gave them; they agree with R6 and R9. `work/fix19.py` holds the edit. `checks.py` reads the Music Plan at the lead's copy and compares its sha256 with the one the ruling gives.

Checker's sheet CHECK-2 (2:37 PM MT, Dec 2, 2026), what I mended: B1 (01 line 53, the last sentence: the three play reviews were put to him about 10:58 AM MT; his words of 2:07 PM MT name review checks and no number of them; the three stay a PROPOSAL he may change in the chat). My fault: I searched my lines for this on KIT-15 and read only the first part of each long line. `work/fix15b.py` holds the edit.

Checker's run on KIT-19 (2:41 PM MT, Dec 2, 2026), what I mended: B1 (01 line 76: a place with no file is silent or falls back as the rule of `kit/06-ASSETS.md`, Music and sounds, says, named in full because house rule 16 stands between; the rule is R9 of `kit/06-ASSETS.md`, Music and sounds, and is not repeated). `work/fix19b.py` holds the edit.

KIT-24 (3:42 PM MT, Dec 2, 2026: Partner's second check of the kit, six small mends), what I mended, at 3:43 PM MT: M4a alone. 01 line 14: the words which he is asked to confirm are out; what this build holds is a PROPOSAL of Project Planner, a working reading; the build goes on with it; he may say otherwise. Partner's mail is cited there once by its repo path, `research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2.answer.txt`. No line added or removed. Nothing of M1, M2, M3, M5 or M6 stands in my two files; 01 line 91 stays (the deliverable is the Vercel address). Left and told to the lead: `MO1-1` is marked to confirm in 02, lines 25, 30 and 135, as KIT-3, point 4, ruled; that is another reading than the one M4 mends. `work/fix24.py` holds the edit.
