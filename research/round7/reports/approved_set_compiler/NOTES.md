# Notes of the approved set compiler

These notes go with `APPROVED.tsv`. They hold every reading I made, every id of his that has no file of its own, every doubt, and the counts. Quotation marks hold Brandon's words alone, copied from `PLAN.md` at commit `5cf695e2`. Every quote here was checked by `gen_notes.py` against the line it names.

## Counts

All counts come from `APPROVED.tsv` by script. `verify.py` proves the same numbers against the repo.

- Rows: 172. Tier `named`: 17. Tier `set`: 155.
- Total bytes: 424,489,791.
- Distinct quotes of his that carry rows: 17.
- Rows with a stated change: 65.
- Rows that are moments of a strip: 64, from 20 strips, 205,231,643 bytes.

| Group | Rows | Named | Bytes |
|---|---|---|---|
| Knight (`KN`) | 1 | 1 | 1,202,725 |
| Mounts (`MO`) | 8 | 8 | 9,739,144 |
| Enemies (`EN`) | 27 | 0 | 45,272,489 |
| Lands (`LA`) | 8 | 2 | 29,663,255 |
| Finished views (`SC`) | 6 | 0 | 22,261,191 |
| Armour sets and dyes (`CO`) | 4 | 0 | 6,983,341 |
| Effects and danger marks (`FX`) | 56 | 0 | 194,539,429 |
| Mutations (`MU`) | 32 | 0 | 33,090,356 |
| Screens, icon and interface kit (`UI`) | 30 | 6 | 81,737,861 |
| All | 172 | 17 | 424,489,791 |

## The lead's starting list, item by item

Every picture id on the lead's list is proved from `PLAN.md` and is in. The look in motion has no row: the lead ruled the `ACE2` still out (ruling APPROVED-1, Dec 2, 2026). Two sets were added and the lead confirmed them.

| Item on the lead's list | Result | His words |
|---|---|---|
| `KN1-1` | In, named | "For the night, my favorite is KN1-1" (`PLAN.md` line 282) |
| Mounts `MO1-1`, `MO4-1`, `MO5-3`, `MO7-1`, `MO9-3`, `MO2-2`, `MO12-3` | In, named. `MO1-1` rests on a reading, see Doubts | "For the mounts MO1, mO4-1, mO5-3, mO7-1 mo1-6 (but red?), MO9-3, mO2-2, mO12-3" (`PLAN.md` line 283) |
| `MO14-2` | In, named | "UI17-1, m014-2 can we do LA7 and LA8?" (`PLAN.md` line 429) |
| `UI2-1` | In, named | "For the hood, my favorite is definitely UI2-1" (`PLAN.md` line 303) |
| `UI3-1` | In, named | "For the level up screen, I like UI3-1" (`PLAN.md` line 304) |
| `UI5-1` with his changes | In, named, changes carried | "For the base menu the first option UI5-1 definitely looks the best, but it doesn't give you everything that we need here." (`PLAN.md` line 305) |
| `UI6-2` | In, set | "The load out screen looks great. I don't really have any complaints there." (`PLAN.md` line 308) |
| `UI8` | In, set, as `UI8-1` and `UI8-2` | "Stable cosmetics, and outfitter look really good." (`PLAN.md` line 309) |
| `UI9-4` | In, named | "UI9-4 is my pick for the icon" (`PLAN.md` line 357) |
| `UI17-1` | In, named | "UI17-1, m014-2 can we do LA7 and LA8?" (`PLAN.md` line 429) |
| `UI12-1` | In, named | "For the world map ideas UI12-1 world map idea a is my favorite. I like that the levels you haven't unlocked yet are in fog" (`PLAN.md` line 437) |
| `EN1` to `EN27`, `LA1` to `LA6` | In, set | "All the enemies look really good, as well as the land areas" (`PLAN.md` line 284) |
| Round 4 effects and mutations | In, set. `FX6`, `FX7` and `MU10` rest on a reading, see Doubts | "All the new effects, mutations look great to me!" (`PLAN.md` line 433) |
| New treasure screens and evolve cards | In, set, as `UI13` and `UI14` | "The new treasure screens look great and the evolve cards" (`PLAN.md` line 441) |
| `LA7`, `LA8` | In, named | "can we do LA7 and LA8? of course we would have to make some new enemies/bosse for those areas" (`PLAN.md` line 429) |
| `UI18-1`, `UI18-2` with his one change | In, set, change carried on `UI18-2` | "Both the heights look good to me" (`PLAN.md` line 449) |
| The look in motion (`ACE2`) | Out, by the lead's ruling APPROVED-1. He approved the look of the videos and named no still (`PLAN.md` line 244). The still is a working picture | "I approved the look of the videos." (`PLAN.md` line 225) |
| Not on the lead's list: `SC1` to `SC6` | Added, set | "The first views look really good" (`PLAN.md` line 313) |
| Not on the lead's list: `CO1` to `CO4` | Added, set | "For the armor cosmetics that you picked out all of these look great I love if we could actually double the amount of armor that you have here they came out so good, I really like the dice too nice touch." (`PLAN.md` line 298) |

## Readings

1. Tier. A row is `named` when his words carry the id itself. A row is `set` when his words praise a group or a screen. Where `PLAN.md` names the ids, they are its reading: `EN1` to `EN27` and `LA1` to `LA6` on line 318, `UI6-2` and `UI8` on line 324, `CO1` to `CO4` on line 342, `UI18-1` and `UI18-2` on line 449. Where `PLAN.md` names none, they are the reading of Project Planner of Dec 2, 2026 (ruling APPROVED-1), and Brandon's to change: `SC1` to `SC6`; `FX4` to `FX7` and `MU5` to `MU10`; `UI13` and `UI14`; `UI8-1` and `UI8-2` as the two screens of `UI8`. A script found no line of `PLAN.md` that holds `SC1` to `SC6`, `UI13`, `UI14`, `UI8-1` or `UI8-2`, and none that holds `FX4` to `FX7` or `MU5` to `MU10` with his words of line 433. `UI6-2`, `UI8-1`, `UI8-2`, `UI18-1` and `UI18-2` are `set` for that reason, though the lead's list gives them by id.
2. Date. The `date` column is the text of the nearest heading of his words above the line, as `PLAN.md` gives it. `verify.py` checks this.
3. Line. `plan_line` is the line of `PLAN.md` at `5cf695e2` that holds the quote, counted from 1.
4. Whole sheet for a named tile of Round 3. `KN1-1`, `MO1-1`, `MO4-1`, `MO5-3`, `MO7-1`, `MO9-3`, `MO2-2` and `MO12-3` have no clean file of the single figure. The clean file is the whole sheet. I took the sheet and wrote in `what` which figure is his. I looked at each sheet on `contact-sheet-1.jpg` to place the figure. The table in `README.md` says the other figures are not approved.
5. The enemies. "All the enemies look really good, as well as the land areas" (`PLAN.md` line 284) was said when the enemy sheets were `EN1` to `EN27` and the lands were `LA1` to `LA6`. Enemy sheets drawn later are working.
6. The take shown. Where a picture was drawn more than once, the round's README has a column for the take shown to him. I took that take. The list of these is under Candidates below.
7. Strips of Round 4. A strip (a death, a danger mark, the chest opening, the evolution) exists as a stamped strip and as clean moments, one file each. The task says to use the clean file, and `REFERENCE-PLAN.md` says to copy the clean original. So each moment is a row and the key ends in `_m1`, `_m2` and so on.
8. `FX6` base files. The clean folder also holds a base picture for each danger mark (the ground before the mark is laid). They are ingredients and were not shown to him as pictures. They are left out.
9. "Stable cosmetics, and outfitter look really good" (`PLAN.md` line 309) is read by `PLAN.md` line 324 as `UI8`. That the two screens of `UI8` are the Stable (`UI8-1`) and the Outfitter, which sells the cosmetics (`UI8-2`), is the reading of Project Planner, not of `PLAN.md`.
10. "The new treasure screens look great and the evolve cards" (`PLAN.md` line 441) is read as every picture of `UI13` (the chest) and `UI14` (the evolution, the fusion and the card frame). `PLAN.md` names no id here (line 466). The ids are the reading of Project Planner.
11. "Both the heights look good to me" (`PLAN.md` line 449) is read by `PLAN.md` as `UI18-1` and `UI18-2`. The change he states in the same breath is carried on `UI18-2` alone, because he says it of the phone.
12. "The first views look really good" (`PLAN.md` line 313) is read by `PLAN.md` as the finished views. `PLAN.md` names no id. That they are `SC1` to `SC6` is the reading of Project Planner.
13. "all of these look great" (`PLAN.md` line 298) is said of the armour he was shown. The sets are on `CO1` and `CO2`. "I really like the dice too nice touch" (`PLAN.md` line 298) [dice = dyes] is read as `CO3` and `CO4`.
14. The app icon. He first leaned to `UI9-2`, then said "UI9-4 is my pick for the icon" (`PLAN.md` line 357). Only `UI9-4` is in.
15. `UI12-1`. Two clean takes exist. I compared both with the stamped tile he was shown, in memory. Take 2 matches it and take 1 does not, so take 2 is taken.
16. `UI2-1`, `UI5-1`, `UI6-2`. The file named take 2 has the same blob as the file with the plain name. I took the plain name.
17. The `changes` column holds his stated change to that picture, as his words, then the date and the line in round brackets. Where more than one change applies they are joined with ` | `.
18. The look in motion. He approved the look of the videos. The clips are not in the repo. My first list took the one still of Motion Test 04 under the key `ACE2`. The lead ruled it out, because `PLAN.md` line 244 says he has named no still. It is a working picture and `README.md` says so.
19. `MO1-1` carries the words `reading to confirm` in the `what` column and in `keys.json`. The file name does not carry them, so no file is renamed when he confirms.

## Ids of his with no file of their own

- `KN1-1`, `MO1-1`, `MO4-1`, `MO5-3`, `MO7-1`, `MO9-3`, `MO2-2`, `MO12-3`: no single-figure file. The whole clean sheet is taken (reading 4).
- The drake. His earlier pick of the drake of sheet `MO1` in red has no file. `MO14-2`, which he named later, is that drake in red and has its own clean tile.
- The videos of the look: not in the repo. No picture stands for them in the list (reading 18).
- `UI8`: no file has that key alone. The two screens are `UI8-1` and `UI8-2`.

## Doubts, and the lead's ruling on each

I sent these doubts to the lead with the first list of 173 rows. The lead answered with ruling APPROVED-1 on Dec 2, 2026. The list of 172 rows follows that ruling.

1. `ACE2`. His words: "I approved the look of the videos." (`PLAN.md` line 225). `PLAN.md` line 244 says he has not named a still picture. Ruling: out. It is a working picture.
2. `FX6` and `FX7` (29 rows, 97,396,240 bytes). His words: "All the new effects, mutations look great to me!" (`PLAN.md` line 433). `SHEETS-PLAN.md` reads the words as `FX4` to `FX7`. The reading in `PLAN.md` at line 464 says only the Round 4 effects and mutations. `FX6` shows each danger mark two ways, A and B. Ruling: in. His words did not choose between A and B. Where two approved pictures show two ways of one thing, the plan says which is built, and it is his to change. Neither picture is a fault of the other.
3. `MU10` (6 rows). Second ideas for Frost and Holy, another way to draw the steps of `MU6`. Ruling: in, on the same reading. Which picture a stage uses is the plan's to say.
4. `CO3` and `CO4` (0 rows). The dyes. The word is dictated as dice. Ruling: in. Dyes is the reading `PLAN.md` gives at line 298.
5. `MO1-1`. His word was the sheet id with no number. `PLAN.md` line 339 reads it as the Destrier and says to confirm. Ruling: in, and marked to confirm wherever it is listed.
6. The size of the set. Ruling: keep the clean moment files. Nothing is swapped.

Doubts I did not put to the lead as questions. They are written as cautions in `README.md`:

- `SC1` to `SC6` (6 rows). His praise is clear, but the views show things he changed later: the effects of Round 3, the unfilled danger marks, and the first interface kit.
- `UI8-1` shows the old names and looks of the mutations. He asked for new names (line 433).
- `MU9-2` shows the drake in the colour it was first drawn in. The drake he picked is `MO14-2`.

## Left out, and why

| What | Why |
|---|---|
| Weapons in play, `WE-EV1` to `WE-EV5`, `WE-FU1`, `WE-FU2` | "for the most part. A lot of them look cool" (`PLAN.md` line 288). He does not say good, great or right, and he faults the icons in the same sentence. `PLAN.md` line 319 says the pictures in play stay, which makes them working |
| Codex, `UI7` | "I love the Kodak" (`PLAN.md` line 309) praises the feature and then asks for more. `PLAN.md` line 351 says `UI7-1` was not spoken of |
| `UI1-1`, `UI1-2`, the first interface kits | "they both look really good!" (`PLAN.md` line 302) Then he asked for a new one: "We should have him generate a new UI kit." (`PLAN.md` line 358) and picked `UI17-1`. Listed in `REJECTED.tsv` as each alone |
| Chest and evolution of Round 3, `UI4` | "look pretty good as well" (`PLAN.md` line 304), then he asks for more animation and calls the evolution screen mid. Replaced by `UI13` and `UI14` |
| Store layout B | "For the store, I might prefer a layout B" (`PLAN.md` line 445) is a lean, not a pick |
| `UI9-2` | His first favourite for the icon. He then picked `UI9-4` |
| `MO14-1`, `MO14-3`, `UI17-2`, the other figures of the mount sheets | Shown beside a pick of his and not picked |
| `LA9` | Not taken. He named `LA7` and `LA8` and did not speak against `LA9`. It has a row in `REJECTED.tsv` that says so |
| `PA1` to `PA4`, `PR1` to `PR6`, `CO5` to `CO8`, `UI7-1` | `PLAN.md` line 351: not said in his message |
| The `ACE2` still of Motion Test 04 | He approved the look of the videos and named no still. Working, by the lead's ruling |
| `UI10`, `UI11`, `UI15`, `UI16`, weapons and cosmetics of Round 4 | Not spoken of by id or by group in `PLAN.md` |
| Everything of Rounds 5, 6 and 7 | Working. "Looks great to me! Let's get to work on this" (`PLAN.md` line 558) answers a list of recommendations, not a picture. I found no words of his that name a picture of these rounds as right |
| `FX6` base pictures | Ingredients, not pictures shown to him |

## Candidates, where more than one file could be the picture

The take shown is from the round's README. The stamped file with the plain name is take 1 in every case I checked.

| Picture | Taken | Candidates |
|---|---|---|
| `EN1` | take 2 | take 1: `references/drafts/round-3/clean/Rouge lite Game - Round 3 EN1 - Clean - 1672x941.png`<br>take 2: `references/drafts/round-3/clean/Rouge lite Game - Round 3 EN1 take 2 - Clean - 1672x941.png` |
| `EN6` | take 2 | take 1: `references/drafts/round-3/clean/Rouge lite Game - Round 3 EN6 - Clean - 1672x941.png`<br>take 2: `references/drafts/round-3/clean/Rouge lite Game - Round 3 EN6 take 2 - Clean - 1672x941.png` |
| `EN10` | take 2 | take 1: `references/drafts/round-3/clean/Rouge lite Game - Round 3 EN10 - Clean - 1672x941.png`<br>take 2: `references/drafts/round-3/clean/Rouge lite Game - Round 3 EN10 take 2 - Clean - 1672x941.png` |
| `EN26` | take 2 | take 1: `references/drafts/round-3/clean/Rouge lite Game - Round 3 EN26 - Clean - 1672x941.png`<br>take 2: `references/drafts/round-3/clean/Rouge lite Game - Round 3 EN26 take 2 - Clean - 1672x941.png` |
| `MU6-4` | take 2 | take 1: `references/drafts/round-4/clean/Rouge lite Game - Round 4 MU6-4 - Clean - 1449x1085.png`<br>take 2: `references/drafts/round-4/clean/Rouge lite Game - Round 4 MU6-4 take 2 - Clean - 1449x1085.png` |
| `MU6-5` | take 2 | take 1: `references/drafts/round-4/clean/Rouge lite Game - Round 4 MU6-5 - Clean - 1450x1085.png`<br>take 2: `references/drafts/round-4/clean/Rouge lite Game - Round 4 MU6-5 take 2 - Clean - 1450x1085.png` |
| `MU6-6` | take 2 | take 1: `references/drafts/round-4/clean/Rouge lite Game - Round 4 MU6-6 - Clean - 1450x1085.png`<br>take 2: `references/drafts/round-4/clean/Rouge lite Game - Round 4 MU6-6 take 2 - Clean - 1450x1085.png` |
| `MU8-3` | take 2 (the only clean file) | take 2: `references/drafts/round-4/clean/Rouge lite Game - Round 4 MU8-3 take 2 - Clean - 1450x1085.png` |
| `MU8-4` | take 2 (the only clean file) | take 2: `references/drafts/round-4/clean/Rouge lite Game - Round 4 MU8-4 take 2 - Clean - 1450x1085.png` |
| `MU9-1` | take 2 | take 1: `references/drafts/round-4/clean/Rouge lite Game - Round 4 MU9-1 - Clean - 1448x1086.png`<br>take 2: `references/drafts/round-4/clean/Rouge lite Game - Round 4 MU9-1 take 2 - Clean - 1448x1086.png` |
| `UI2-1` | take 1 (same blob as take 2) | take 1: `references/drafts/round-3/clean/Rouge lite Game - Round 3 UI2-1 - Clean - 1672x941.png`<br>take 2: `references/drafts/round-3/clean/Rouge lite Game - Round 3 UI2-1 take 2 - Clean - 1672x941.png` |
| `UI5-1` | take 1 (same blob as take 2) | take 1: `references/drafts/round-3/clean/Rouge lite Game - Round 3 UI5-1 - Clean - 1671x941.png`<br>take 2: `references/drafts/round-3/clean/Rouge lite Game - Round 3 UI5-1 take 2 - Clean - 1671x941.png` |
| `UI6-2` | take 1 (same blob as take 2) | take 1: `references/drafts/round-3/clean/Rouge lite Game - Round 3 UI6-2 - Clean - 1672x941.png`<br>take 2: `references/drafts/round-3/clean/Rouge lite Game - Round 3 UI6-2 take 2 - Clean - 1672x941.png` |
| `UI12-1` | take 2 | take 1: `references/drafts/round-4/clean/Rouge lite Game - Round 4 UI12-1 - Clean - 1672x941.png`<br>take 2: `references/drafts/round-4/clean/Rouge lite Game - Round 4 UI12-1 take 2 - Clean - 1671x941.png` |
| `UI13-1_m4` | take 2 | take 1: `references/drafts/round-4/clean/Rouge lite Game - Round 4 UI13-1_m4 - Clean - 1671x941.png`<br>take 2: `references/drafts/round-4/clean/Rouge lite Game - Round 4 UI13-1_m4 take 2 - Clean - 1670x941.png` |

Every other row has one clean file and no other candidate, apart from the stamped copy of the same picture.

## How the files were made

- `build.py` holds the list as a spec and writes `APPROVED.tsv`, `keys.json` and `MANIFEST.sha256`. It reads each file from the repo through a pipe and writes no picture.
- `gen_docs.py` writes `README.md`, `SETTLED-DIFFERENCES.md` and `REJECTED.tsv`, and stops if a quote is not on its line.
- `make_sheets.py` writes the six contact sheets. I opened all six and looked: labels readable, nothing cut, no blank cell inside a group. Sheet 1 was made again after `ACE2` left the list, and I looked at it again.
- `gen_notes.py` writes this file.
- `verify.py` proves the list and writes `VERIFY.txt`.
- The repo at `/tmp/dk_integrate` was only read. Twice I held a text copy of a plan file in `/dev/shm` for a moment and deleted it. No picture was written outside this folder.

## Not checked

- I did not open each of the 172 pictures at full size. I looked at each as a thumbnail on the contact sheets.
- I did not read the other chats' records. A word of his that is not in `PLAN.md` is not in this list.
- The reading of which figure on a mount sheet is his rests on the order of the options on the sheet, left to right, and on the sheet's README text.
