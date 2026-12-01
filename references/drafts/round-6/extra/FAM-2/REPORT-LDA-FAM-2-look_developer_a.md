# LDA-FAM-2: main AT22-5 Single Bolt unmarked before release (look_developer_a)

Started 16:13 MT and finished 16:24 MT (report written 16:23), Mon Nov 30 2026 (the times come from `TZ=America/Boise date`). This is a candidate only: nothing is deployed or pushed, and nothing is changed in `game/`, `references/approved/` or r6/preview/site.

The candidate is in `r6/pv/fam2/site`, a copy of the FAM-1 candidate (`r6/pv/fam1` is untouched). The stack is: live (index.html 769f89eb, tk.html 4f261d8a), then BD7-2, then FAM-1, then FAM-2.

## The change (MEASURED, see lda_fam_2_vs_lda_fam_1.patch, 41 lines)

The change touches two site files, `clips_family.js` and `index.html` (the stamps only).

- The main AT22-5 Bolt line (`laneG`, 0.14 L wide) now has `unmarked: true`, with the comment "MW1.4: no line before release". The hit shape, `p`, the tell and the frames are not changed. M1.paint skips it in the same way as tk AT22-5.
- The main AT22-5 caption is now tk's caption, word for word (MEASURED, a string comparison of the main and tk markNote gives True): "Single Bolt on a regular: no ground mark in the game before release (RULING-MARKS-WHO MW1.4); the wind-up is the warning and the javelin is seen in flight. The Shatter Shards keep their three thin lines (MW4). Hit shapes, tell and frames unchanged (MW3)."
- A code comment on the FR clips now says the Bolt line and the Box have no reference (a gap) instead of "the Bolt line keeps AT22-5". It is a comment only and has no effect on the output.
- The `family` field is not changed, because it is in the CSV.
- The Shatter Shards code is not changed.

## Proofs (MEASURED)

| Check | Result | Must-fail copy |
|---|---|---|
| Stamps (`python3 tools/stamp.py`, then `--check`) | stale stamps: none | n/a |
| frames.csv, main, FAM-2 vs FAM-1 | 40932 → 40932 rows, 0 rows differ in every one of the 13 clips; `cmp` says the files are byte-identical | n/a (the proof is the identity; FAM-1's own rowdiff showed the +2820/+3168 FR rows) |
| frames.csv, tk, FAM-2 vs FAM-1 | 4710 → 4710 rows, 0 rows differ (AT1-3, AT22-5, AT28-5); byte-identical | n/a |
| AT22-5 Shatter Shards rows (aux shTell or shards) | 900 in FAM-1, 900 in FAM-2, 0 differ | n/a |
| AT22-5 marks-only paint, FAM-1 vs FAM-2 (proof3 flat render) | f130 0 px, f140 0 px, f158 0 px differ (shards unchanged) | f60 (Bolt line in the tell): 58399 px differ, so the check can see a change |
| Flash, main | 40932 rows, 228 touch onsets, 0 rows break the rule | flash one frame late: 456 break |
| Flash, tk | 4710 rows, 18 onsets, 0 break | 36 break |
| No-mark, main AT22-5 (the Single Bolt line before release) | 0 of 3048 frames (FAM-1: 540) | 540 of 3048 |
| No-mark, main AT1-1 / AT1-3 / AT2-3 / AT3-1 | 0 of 1740 / 0 of 3828 / 0 of 1968 / 0 of 2040 | 576 / 576 / 708 / 708 |
| No-mark, tk AT1-3 / tk AT22-5 | 0 of 1800 / 0 of 1530 | 288 / 270 |
| lda_fam_2_vs_lda_fam_1.patch applied (`patch -p2`) to a copy of fam1/site | byte-identical to fam2/site (`diff -r`, img excluded) | n/a |
| lda_fam_2_vs_live.patch applied (`patch -p2`) to a copy of the live site (bd7_base) | byte-identical to fam2/site | n/a |

The must-fail copy is `/tmp/fam2_mf`, where engine.js and engine_tk.js have `unmarked: false` in place of `!!o.unmarked` and `!!clip.noGroundMark`.

## Building the same site (MEASURED)

`lda_fam_2_vs_live.patch` is one patch of the three changes stacked (BD7-2, FAM-1, FAM-2) against the live build. It is 310 lines and touches these files:

- clips_family.js
- clips_tk.js
- engine.js
- engine_tk.js
- index.html
- m1.js
- tk.html

To apply it, run `cd site && patch -p2 < lda_fam_2_vs_live.patch`. The paths in the patch are `bd7_base/site/…` and `fam2/site/…`, so `-p2` strips the first two parts.

`lda_fam_2_sha256.txt` lists the sha256 of every file after the patch is applied: the 15 site files, plus every file in img/. MEASURED: img/ is the same as live, file for file.

## Screenshots (MEASURED: 390 wide at scale 1.5, `?clip=ID&f=N`, from the candidate)

The frame numbers come from frames.csv (r6, alone).

- AT2-3 f73. This is the first strike frame, where mark_progress first reached 1 in BD7-2. The tell runs f30–72. Now there is no cone or lane, only the body.
- AT3-1 f81, the first strike frame, with mark_progress 1 in BD7-2. The tell runs f30–80. Now there is no cone, only the body.
- FR-cone f84 and FR-lane f66, the same frames as FAM-1.
- Main AT22-5 f74. This is the last tell frame with the Bolt at 0.98; release is at f75 (aux "proj"). Now there is no line.
- before_after_AT2-3_AT3-1_AT22-5.png shows live (BD7-2) and FAM-2 side by side at the same frames.

## Table for Project Planner: every clip in the preview

The sources are the card files from origin/main 2655fe78, read with `git show`:

- R = game-plan/ENEMIES-rosters.md
- B = ENEMIES-behaviours.md
- E = ENEMIES-elites.md
- Lo = ENEMIES-lords.md
- Bo = ENEMIES-bosses.md
- LA1 = boss-cards/LA1-borderland-keep.md

"Before" means live (BD7-2). "After" means the FAM-2 candidate.

| Clip (page) | Whose attack, class from the cards | Mark before | Mark after | Ruling line it follows |
|---|---|---|---|---|
| AT1-1 (main) | Hook, Boar Raider. Regular: R line 42 "1. Boar Raider"; B line 681, LA1 "A, Swarmer" | none (MW1) | none | MW1.3, no mark for a regular's close strike |
| AT1-2 (main) | Breaker Charge, Siege-Breaker Ogre. Boss: LA1 line 18 "Siege-Breaker Ogre (Breaker)" | M1 lane, whole | unchanged | M1 (a boss's attack keeps its mark) |
| AT1-3 (main) | Briar Snags on Hook, Briar Thrall. Regular: R line 154; B line 502, LA2 Swarmer | Hook: none; root circle: shown | unchanged | MW1.3 (Hook); MW1.5, a harmless cue stays (root circle) |
| AT1-4 (main) | V2 Gate Thrust, Castellan Vane. Lord: Lo line 34 "Health class Lord", line 48 | marked | unchanged | a lord's attack keeps its mark (M1) |
| AT2-3 (main) | Cut-in, Gargoyle Hound (Pack Flanker). Regular: R line 50; B line 681 "B, Flanker" | painted lane (live) | none (FAM-1) | MW1.3; its lane reference is FR-lane (MW7c) |
| AT3-1 (main) | Shield Shove, Ogre-Knight EN1-3. Regular: R line 58; B line 681 "C, Heavy Shieldbearer"; SHEETS-PLAN line 1407 | painted cone (live) | none (FAM-1) | MW1.3; its cone reference is FR-cone (MW7c) |
| AT18-4 (main) | V5 Banner Reversal, Castellan Vane. Lord: Lo line 34, lines 105–112 | marked | unchanged | a lord's attack keeps its mark |
| AT8-4 (main) | G2 Pounce Chain, Giant Gargoyle Hound. Giant: R line 38 (EN3-4, 2.5x); LA1 lines 198, 207; Bo lines 635–642 | marked | unchanged | a giant's attack keeps its mark |
| AT10-2 (main) | B3 Quake Stomp, Siege-Breaker Ogre. Boss: LA1 line 18 | marked | unchanged | a boss's attack keeps its mark |
| AT22-5 (main) | Single Bolt, then Shatter Shards, Rime Javelineer. Regular: R line 514 "52. Rime Javelineer"; B line 685, LA5 "D, Skirmisher"; Shatter Shards is a land effect (B lines 505, 565) | Bolt line before release painted (540 of 3048 frames); shards: three thin lines | Bolt: none before release (0 of 3048); shards: three thin lines, unchanged (0 rows and 0 px differ) | MW1.4 (no line before a regular's release); MW4 (shards keep their lines); MW3 (hit shapes, tell and frames unchanged) |
| AT28-5 (main) | Fae Glamour step, then Glamour Spear-Vault, Huntsman of the Glade. Named elite: E line 428 "LA7 Named Elite 1" | marked | unchanged | an elite's attack keeps its mark |
| FR-cone (main) | V5 Banner Reversal, Castellan Vane. Lord (as AT18-4) | none (new in FAM-1) | marked, the cone family reference | MW7c (reference on a body that keeps the mark) |
| FR-lane (main) | G2 Pounce Chain, Giant Gargoyle Hound. Giant (as AT8-4) | none (new in FAM-1) | marked, the lane family reference | MW7c |
| AT1-3 (tk) | Hook, then Briar Snags, Briar Thrall. Regular | Hook: none; root circle: shown | unchanged | MW1.3, MW1.5 |
| AT22-5 (tk) | Single Bolt, then Shatter Shards, Rime Javelineer. Regular | Bolt: none before release; shards: three thin lines | unchanged | MW1.4, MW4 |
| AT28-5 (tk) | Huntsman of the Glade. Named elite | marked | unchanged | an elite's attack keeps its mark |

About the ruling lines:

- UNKNOWN: the full text of RULING-MARKS-WHO is not on file in my sandbox. It is not in game origin/main or in r6/inbox.
- STATED: the line labels above (MW1.3, MW1.4, MW1.5, MW3, MW4, MW7c) are as the preview captions, my MW1 class TSV and root's messages give them.
- STATED: Project Planner's 2:43 PM MT line, as root quotes it: "a Bolt line is painted only for an elite's or a boss's shot and for Shatter Shards".
- STATED: "the ruling it follows" for the marked rows (a lord, giant, boss or elite keeps its mark) is my paraphrase of MW1. It is not a quote.

## Gap for Project Planner (STATED, from root's 4:11 PM ruling)

The Bolt line (a shot before release) and the Box family now have no family reference clip. No body in the key sets keeps such a mark on its own card. No body was invented. A reference can be added once an elite, giant, boss or lord key set with a shot or a Box exists. That is a PROPOSAL; root reports the gap to Planner.

## Not done

- No deploy or push.
- I did not copy a full candidate folder (about 16 MB). The patch and the sha256 list are enough to rebuild it from live. Free disk at 16:22 MT was 2,920,218,624 B (MEASURED), well above the 1,560,000,000 B floor.
