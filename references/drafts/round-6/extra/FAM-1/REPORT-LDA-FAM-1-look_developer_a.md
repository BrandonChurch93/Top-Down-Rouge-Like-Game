# LDA-FAM-1, family references on real bodies, look_developer_a (Mon Nov 30 2026, 16:09 MT)

This is a candidate only. Nothing was deployed, and nothing under r6/preview/site or game/ was changed. It is built on a copy of my LDA-BD7-2 candidate (r6/pv/fam1); setting A is unchanged. r6/pv/bd72 is kept as it was.

Contents of this folder (19 MB, MEASURED):
- `site/`: the full candidate, with real image files.
- `lda_fam_1_vs_lda_bd7_2.patch`: changes clips_family.js and the index.html stamps. Apply with `patch -p2` inside site/; MEASURED, it applies and gives a byte-identical tree.
- `FAM1-family-bodies.tsv`: the table.
- `phone_FR-cone_f84.png` and `phone_FR-lane_f66.png`: a 390 x 1010 window at scale 1.5, giving 585 x 1515 px.
- `caption_FR-cone.png` and `caption_FR-lane.png`: the captions under each canvas, from a taller window of the same width.
- `proofs/`: the proof files and their tools.

Free disk (MEASURED): 2,967,392,256 B at the end, so above 1,560,000,000.

Path correction (MEASURED): the sheets plan is `references/SHEETS-PLAN.md` in the repo, not `game-plan/SHEETS-PLAN.md` as my earlier reports wrote. All plan files were read at origin/main 2655fe78, and my /tmp copies are byte-identical to them.

## 1. Table (written before any code; full table in the TSV)

| Family | Body in the key sets with it on its own card | Class (STATED) | Card mark numbers (STATED) | Clip |
|---|---|---|---|---|
| Cone | AT18-4 (r5, r6 m1-m8): V5 Banner Reversal, Castellan Vane | lord. ENEMIES-lords.md line 1 "# Dusk Knight: the eight lords"; line 34 "Health class Lord"; line 48 | Cone 145 deg to 2.5 L; tell 1.25 s; strike 0.40 s Heavy; recovery 0.96 s (lines 105, 108, 110, 111) | FR-cone |
| Lane | AT8-4 (r5, r6 m1-m12): G2 Pounce Chain, Giant Gargoyle Hound | giant of the Pack Flanker. boss-cards/LA1-borderland-keep.md line 198; ENEMIES-rosters.md line 38 | three Charge lanes FX6-2, 1.3 x 2.25 L, 0.45 s apart, 0.9 s each; lunges 2.25 L in 0.30 s; recovery 1.0 s (ENEMIES-bosses.md lines 635, 638-642) | FR-lane |
| Box | none in the preview | - | - | none. The preview has no box clip, so there is no present clip to keep. Landed strip on an elite: none known (AT5-2 has no keys) |
| Bolt line | none in the preview | - | - | none. AT22-5 (a regular, ENEMIES-rosters.md line 515) keeps its present clip and caption. Landed strip on an elite, giant, boss or lord: none known |

Other bodies with a lane on their own card, listed in the TSV but not used:
- AT28-5 Huntsman of the Glade (named elite, ENEMIES-elites.md line 428; lane 4.20 x 0.60 L). The main sets lack W2-W4 and the strike keys, and tk.html does not load the family clips.
- AT1-2 Siege-Breaker Ogre B1 (a boss).
- AT1-4 Castellan Vane V2 (a lord).

The giant was picked because it is the Cut-in family's own giant.

No elite or giant in the key sets has a Cone on its own card (STATED from the Hound, Huntsman, Ogre and Vane cards). Castellan Vane's V1 Gate Sweep is also a Cone, but it has no keys.

## 2. The family reference clips

FR-cone and FR-lane are new entries in clips_family.js.
- Each is the body's own card attack, played from that body's own strip keys. The keys are the same entries, read under a second id; no body is drawn or changed.
- The mark is laid by M1 at the card numbers, the same calls as AT18-4 and AT8-4.
- Each is captioned with the card name, the class, the plan lines and the words "family reference" (see caption_*.png).

## 3. AT3-1 title (STATED)

- I follow references/SHEETS-PLAN.md line 1407: "| `AT3-1` | Ogre-Knight (`EN1-3`) | Shield Shove | Full | 9 | Cone (`FX8-1`) | `game-plan/ENEMIES-behaviours.md`, `#### Shield Shove, Heavy Shieldbearer` |".
- It also agrees with ENEMIES-rosters.md line 58 "#### 3. Ogre-Knight" and line 60 (`EN1-3`).
- The plan is of one mind: "Orc Shieldbearer" appears nowhere in game-plan/ or references/ at origin/main (MEASURED, git grep).
- The live preview says "Shield Shove, Heavy Shieldbearer (Orc Shieldbearer)". The candidate says "Shield Shove, Heavy Shieldbearer (Ogre-Knight, EN1-3)". That fix came in with my BD7 patch, so this patch does not repeat it.

## Working pick, needing your word

Your check asks that a regular's Cut-in and Shield Shove lay no ground mark anywhere, but in LDA-BD7-2, AT2-3 and AT3-1 were still painted family clips.
- Now that the lane and the cone have real references, I set both to unmarked (MW1.3). The hit shape, tell, damage and frames are kept.
- Their captions now say "no ground mark in the game" and point to FR-lane and FR-cone.
- Main AT22-5 Single Bolt stays painted, because the Bolt line has no body ("a family with no body keeps its present clip and its present caption"). So the shot check is 0 everywhere except there.

## 4. Proofs (MEASURED)

- stamp.py, then `--check`: "stale stamps: none".
- frames.csv against LDA-BD7-2, by clip (rowdiff_fam_result.json):
  - 0 rows differ in every existing clip: main AT1-1, AT1-2, AT1-3, AT1-4, AT10-2, AT18-4, AT2-3, AT22-5, AT28-5, AT3-1, AT8-4, and tk AT1-3, AT22-5, AT28-5.
  - Touched clips AT2-3 and AT3-1 also have 0 differing rows, because the table records state, not paint.
  - Added rows: FR-cone 2820 and FR-lane 3168. Main goes from 34944 to 40932 rows; tk stays at 4710.
  - fr_equiv.txt: the added rows equal their source clip's rows except in clip, family, and the crowd columns crowd_moved_px and hitflash_ids of the stress copy only, because the crowd is seeded by the clip id. 0 rows differ in rider flash.
- Rider flash (flashcheck_fam.txt): 0 rows broken on main (40932 rows, 228 onsets) and tk (4710 rows, 18 onsets). Must-fail (flash one frame late): 456 and 36 rows broken.
- No ground mark for a regular (nomark.js; frames where M1 would paint a harmful mark, over every set and copy):

| Clip (attack) | Candidate | Must-fail copy (engine ignores "unmarked") |
|---|---|---|
| AT1-1 (Hook) | 0 of 1740 | 576 |
| AT1-3 (Hook, Briar Snags) | 0 of 3828 | 576 |
| AT3-1 (Shield Shove) | 0 of 2040 | 708 |
| AT2-3 (Cut-in) | 0 of 1968 | 708 |
| tk AT1-3 (Hook) | 0 of 1800 | 288 |
| tk AT22-5 (shot before release) | 0 of 1530 | 270 |
| main AT22-5 (shot before release, kept family clip) | 540 of 3048 | 540 |

Shell Snap and Back Kick have no clip in the preview (MEASURED: no title contains them), so they count 0 frames.

## UNKNOWN

- Whether the main AT22-5 Single Bolt line should also go unmarked (question below).

## Question to root (one line)

Main AT22-5 Single Bolt (a regular, no Bolt body in the preview) paints its line before release in 540 frames: keep it painted as the kept family clip, or set it unmarked like tk AT22-5 with the caption kept? My pick is to keep it, which is built.
