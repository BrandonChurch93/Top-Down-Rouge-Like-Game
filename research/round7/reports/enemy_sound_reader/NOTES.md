# NOTES of the enemy sound reader

Written by `write_notes.py` at 11:43 AM Mountain Time, Wed Dec 2, 2026 (clock read). Scope: regular enemies, group `E`.
The sheet is `events.tsv` beside this file; counts are in `COUNTS.txt`; `map.tsv` lists each roster entry with the rows that name it.

## The sheet in figures

- MEASURED: 133 rows; group E 116, group L 13, group B 4. Tier must 47, should 66, could 20.
- MEASURED: 76 family rows (more than one name in `members`); 460 names in all `members` cells.
- MEASURED: 96 of 96 roster entries are named in at least one `members` cell; 0 missing; 0 format faults (`build_report.json`).
- MEASURED: in 61 rows the plan gives the sound in words (`plan_says_sound` yes).
- MEASURED: `check_refs.py` looked for 45 quoted plan phrases on the lines given here and in the sheet; 45 stand on their line.

## How the families are cut

`BRIEF.md` decision 3: families first, by what the body is made of and how it attacks.

- Body: ten families by material (leather and cloth; plate; fur, feather and hide; stone, marble and bronze; wood and root; wet and soft; shell and scale; ash and ember; ice; weightless cloth, sand and light). Each has one `is struck` row and one `falls` row. Each of the 96 entries sits in exactly one body family (`rows_a.py`, table `FAM`).
- Attack: one wind-up row and one strike or release row for each of the twelve behaviours, split again only where the thing that makes the sound differs (iron blade against claw; bowstring against thrown javelin against ember against lantern against sung note; powder against gas against ice; horn against chant against chime against pipes).
- MEASURED: the 16 named elites are named in 10 rows, all of the kind `falls` and `is struck`: the body rows alone. Their own attacks belong to the elite and boss reader.
- PROPOSAL: the family of each LA7 and LA8 body rests on keywords of its `Look` line, because those bodies are `PROPOSAL, to be drawn` in the roster. Recheck when they are drawn.

## What I read

All under `/tmp/lead_cite/tree/game-plan/`, read only.

| File | Bytes | Lines | Read | Skipped |
|---|---|---|---|---|
| `ENEMIES-rosters.md` | 178338 | 990 | Every numbered entry under the eight land headings, by parser (`parse_roster.py` to `roster.json`): name, land, behaviour, key, attack line, land twist. `Look` and `Bestiary entry` lines by keyword flags and three-word windows (`flags.py`, `kwic.py`), not as whole prose. | Audit tables, art counts and decision records; the full prose of `Look` and `Bestiary entry`. |
| `ENEMIES-behaviours.md` | 199012 | 842 | `### Marks, sound and reserved attacks` (lines 31 to 41); `### Falls and elemental finish` (57 to 68); every attack card, lines 70 to 500 (When, Tell, Wind-up, Strike, Recovery); the seven land rules, lines 502 to 612; `## All attacks at a glance` (750 to 797); every line with a sound word, by scan (41 lines). | Research sections; progression (lines 614 to 749) and decision records (799 on) except their keyword hits. |
| `ENEMIES-animation.md` | 15903 | 118 | Sections 3, 7, 8 and 9; a scan of the whole file for sound, audio, cue, silent, hear, voice and noise. | The rest. MEASURED: 0 hits; the file holds no word about sound. |

Also read, outside the plan: `/tmp/dk_integrate/research/round2/sound_asset_list.md` (44292 bytes), the Nov 27 list, for `old_cue` (E01 to E27).

## Rules about sound in my files

All in `ENEMIES-behaviours.md` unless said. Plan words in code marks. Label: STATED, each with its place.

1. The wind-up sound is part of the warning. `### Marks, sound and reserved attacks`, line 36: `the same wind-up sound as the card has`. `## All attacks at a glance`, lines 757 to 797: a regular's close strike or shot has no ground mark: `None for a regular; wind-up pose and sound (LR467 (1))`. So every wind-up row in the sheet is a warning the rider leans on.
2. Sound may never be the only warning. Line 36: `keep the mark's shape, direction and timer readable with sound off, reduced effects, or in grey`. `## Decision records`, D5, line 809: `A louder impact never substitutes for lead time.`
3. Starts are spaced, so wind-up sounds do not stack. Line 38: `StartGap` is 0.25 s between starts of different enemies in the same behaviour; `This is why forty Skirmishers cannot fire together.` Each behaviour has a cap in its section, and `WarningBudget` by land (lines 38 and 519).
4. Three separate sounds per attack. Line 38: `Warn, strike and recovery have separate timing cues.` The sheet gives warn and strike a row each; recovery has no sound stated in any card, so it has no row.
5. The boss horn is reserved. Line 38: `None reuses the distinctive boss arrival horn.` The Rally horn rows say so in their notes.
6. Sound is a field of each card. Line 40: `attack.<card>.<field>` covers `range, path, width, time, cap, sound, frame count and hold`. The `plan_ref` of each attack row gives the card.
7. A dud is not a blast. `#### Dead Fuse`, line 303: `a short muffled pop, not the hiss`.
8. A raise is not a damaging chime. `#### Rank Raise, elite Summoner`, line 378: `each distinct from a damaging ritual chime`.
9. A land rule sounds apart from the attack that carries it. `#### Briar Snags`, line 540: `a light wood creak distinct from the attack`. `#### Sand Ridges`, line 562: `soft dry rattle, distinct from the parent attack`.
10. A second break sounds afresh. `#### Double Break, elite Burrower`, line 478: `never silently repeats`.
11. The false copy has no impact sound. `#### Fae Glamour`, line 595: `No danger fill, arrow or impact sound.`
12. A crowd must not go quiet as it thins. `## Decision records`, line 822: `don't turn a crowd into a silent health wall`.
13. Land rule frequency. `### Land rule caps and frequency (D36)`, lines 521 to 533: 3 to 8 visible starts in a crowd minute, by land. Hence `per minute` on those rows.
14. Finishes by element. `### Falls and elemental finish`, lines 63 to 68: six finishes (Steel, Fire, Frost, Storm, Holy, Blight); one row each.
15. `ENEMIES-rosters.md` says `silent` of entry 20, a flier of LA2, three times (lines 212 to 214) and of the strike of entry 74, a flanker of LA7, once (line 727). See question 8 and its ruling.

## Text meant to be spoken aloud

None found. MEASURED by reading every attack card and by the keyword scan: the voices in my files are wordless (grunt, call, chant on one note, bark, growl, snort). Under `BRIEF.md` decision 5 these are sound effects. No row adds a spoken word.

## What makes sound and is left out, and why

- Single arrivals of regulars: they come on from off screen (`### Ground, feet and screen`, line 29: `off screen on the spawn frame`); the crowd bed covers them.
- A touch or hit on the rider, and gem and gold drops: the rider and pickup readers own them.
- Ground marks (rings, lanes, cones): picture alone; the sound is the wind-up row.
- Recovery of each attack: no card states a sound for it.
- The tougher tier of regulars from level 6: same bodies, no new sound stated.
- Named elites' own attacks, the elite defeat sound and elite edge marks: the elite and boss reader.
- Boss warning and field clear timing: in the bosses file, not mine.
- A bolt in flight: 0.65 s at most; the release row carries it. No loop.
- A stun at a wall or pillar: line 25 speaks of a `Breaker`, not of a regular.
- The rider slowed inside a root patch: an effect on the rider.

## Questions for the lead, each with a recommendation, and the ruling

The lead ruled on all ten by mail at 11:33 AM Mountain Time, Wed Dec 2. Each ruling is a PROPOSAL until Brandon reads `SOUND.md`. Rulings 3, 5, 8 and 9 changed rows, and so did the answers of 11:42 AM below; `rulings.py` holds the changes and `build_events.py` applies them.

1. The ten `is struck` rows (the odd rows 1 to 19) play many times a second under the weapon's own landing sound. Recommended: keep, tier should, capped and kept quiet by code. Ruling: yes; held by the voice limit. By the amended decision 4 a row heard many times a second may have up to 5 takes, the fourth and fifth at should; this holds for the ten `falls` rows too. The sheet still carries 3 in `variants` for these rows; the writer sets the fourth and fifth.
2. Thirteen cards of elite forms and four giant moves stand in my file (rows 117 to 129 in group L, rows 130 to 133 in group B). Recommended: no new sound for fifteen; two new short sounds (the lone snort of Turnback Ram, the two-note horn of Marching Rally). Ruling: yes; the fifteen take the regular's sound one fixed step lower by the code. The horn follows the lead's horn rule (a small horn, pitched well above the land's war horn, short notes). Rows 86 and 127: see the answers of 11:42 AM below. The writer sets the seventeen against the elite and boss reader's rows.
3. One looped bed for the crowd (old cue E01, row 28). Recommended: keep, should. Ruling: yes; movement alone, no voices and no metal, so that it fits all eight lands. Applied to the sentence.
4. LA7 and LA8 bodies are not drawn. Recommended: accept the families as PROPOSAL, recheck the 24 entries when drawn. Ruling: yes; `SOUND.md` will say so.
5. The burrowers travel through different ground by land. Recommended: one earth loop and one ice take. Ruling, changed: four takes of one recipe by the ground of the land (earth and root; mud; sand; ice), the same shape and length. Applied: rows 33, 34, 35, 36, one body each, all at should.
6. The Crow Sweep warning length, 1.5 s, comes from `BALANCE.md` line 972, outside my files. Ruling: the writer checks it there.
7. Wordless voices (grunt, bark, snort, one-note chant) stand in 28 sound descriptions the plan itself gives. Ruling: yes, they are sound effects; every such row says no words.
8. The plan calls the strike of entries 20 and 74 `silent` (rule 15). Recommended: read it as a word for the movement. Ruling, changed: literal. The code plays no strike sound for the two; their wind-up sound stays, because it is the warning. Applied: the two entries are taken out of `members` of the shared strike rows (rows 93 and 48), the notes of those rows say why, and `map.tsv` carries a note on the two entries' lines.
9. Seven wind-up rows sat at should because few bodies use them. Recommended: raise to must. Ruling: yes. Applied: rows 46, 47, 51, 61, 63, 65, 102 are must. MEASURED: 0 wind-up rows of group E are left below must.
10. The loops for the live pool and the marching file (rows 106, 116) are tier could. Ruling: yes; cut first.

Three answers of the lead by mail at 11:42 AM Mountain Time, Wed Dec 2 (each a PROPOSAL until Brandon reads `SOUND.md`), all applied:

- Entries 20 and 74 stay out of `members` of the two strike rows.
- The Rally horn (rows 86 and 127). The plan's words `low horn` and `low two-note horn` stay; the sentences changed. The amended horn rule: a horn is told apart from the war horn by length and shape first, since a phone's speaker carries length and rhythm better than low pitch. The regular's row is one short note on a small bone hand horn, low for a hand horn, cut off cleanly, under one second with the breath; the elite card is the same horn in two short notes, the second a step below the first. MEASURED: 0 horn sentences say `long` or `war horn`.
- The burrowers. The dig row (row 32) stays one sound. The two Erupt rows are now four takes each of one recipe by ground (earth and root; mud; sand; ice), the same shape (the ground strains, then gives) and the same length: wind-up rows 94, 95, 96, 97 at must, strike rows 98, 99, 100, 101 at should. The elite card Double Break (row 129) names the four wind-up takes in `shares_cue_with` and its sentence names no single ground.

Nothing is open on my side. Left to the writer by the rulings: the fourth and fifth takes of the struck and falls rows (ruling 1), the seventeen elite and giant cards set against the elite and boss reader (ruling 2), the 1.5 s of the Crow warning (ruling 6).

## Files

- `events.tsv`, 94245 bytes
- `COUNTS.txt`, 1540 bytes
- `map.tsv`, 7499 bytes
- `roster.json`, 191050 bytes
- `parse_roster.py`, 1526 bytes
- `rows_a.py`, 15217 bytes
- `rows_b.py`, 34152 bytes
- `rows_c.py`, 16760 bytes
- `rulings.py`, 8610 bytes
- `build_events.py`, 4587 bytes
- `count_events.py`, 4066 bytes
- `check_refs.py`, 2999 bytes
- `write_notes.py`, 16551 bytes
- `flags.py`, 2516 bytes
- `kwic.py`, 1188 bytes
- `rd.py`, 721 bytes
