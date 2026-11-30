# Round 6 Report: `mount_practice_researcher`

Completed on Nov 29, 2026 (Mountain Time). Scope (`STATED`, `round6/PACKAGES.md`, `## mount_practice_researcher`): write the White Hart into `game-plan/` as the ninth mount won from The Gloaming Queen in Land 7, keep riding stats identical to every other mount, record ruling `LR111` following `LR72`, run `check_catalogue.py` and `check_text.py`, and write no `SHEETS-PLAN.md` entries.

## Plan Files Changed (`plan.patch`: 26 hunks across 8 files; `newfiles.txt`: 0 files)

- `game-plan/GAME-PLAN-catalogue.md` (`## Stable`, `## Review notes`): kept internal ID `mount_ninth` (`STATED`, `GAME-PLAN-catalogue.md` line 136, so saves and `Rider of Every Beast` never break if the working name changes), changed Shown name from `The ninth mount` to `White Hart`, set Look to `Ivory-white hart with wide branching pale antlers.`, set Picture to `MO15-1 (until second take passes)`, replaced the candidate-sheet placeholder paragraph with the approved `LR111` summary, and updated the `UNKNOWN` review note to cover `White Hart` trademark clearance and the `MO15-1` second take (`PROPOSAL`).
- `game-plan/model/check_catalogue.py`: updated line 291 to assert Shown name `White Hart` maps to `mount_ninth` and line 405 alias `'A ninth mount': 'White Hart'` so section 10 of `references/SHEETS-PLAN.md` passes `names_check` without editing `SHEETS-PLAN.md` (`MEASURED` by running `check_catalogue.py --save-report`).
- `game-plan/GAME-PLAN-systems.md` (`### Animals with no mane (MU9)`, `## 8. Mounts and the Stable`, `## 14. Open for Brandon, and working picks`): updated `MU9` line 348 for `White Hart (MO15-1)` neck-crest/tail Storm placement and clear six-line zones once the second take passes, set the Land 7 mount row on line 368 to `White Hart (working name)` and `MO15-1 (until second take passes; LR111)`, named `White Hart` in `### The Stable (UI8-1)` line 377, removed the ninth mount bullet from `What only he can decide` (line 596), and recorded `White Hart` as an approved working pick in `Working picks made for him` (line 636) (`PROPOSAL`).
- `game-plan/GAME-PLAN-text.md` (sections 6, 7, 11, 18): documented `White Hart` on `run.result.mount_won` (`Mount won: {mount}`), added `WHITE HART` to `menu.mount_won.name` (`{mount_caps}`), changed `menu.stable.ninth` from `The ninth mount` to `White Hart` (10 characters, inside the 200 px / 16 px / 1-line box and shorter than 14-character `Wingless Drake` in `{mount}`, `MEASURED` by `check_text.py`), and updated section 18's `UNKNOWN` bullet to trademark clearance for `White Hart`.
- `game-plan/SCREENS-menus.md` (audit table rows `Stable` and `Mount won`, `UI6-2` Loadout audit row, `Brief for the painter` `Stable` row, `Copy for new screens and states` `Mount won` row, `Questions for the team lead` `Mounts and mutations`, and decision record `L2`): replaced every unnamed ninth-mount placeholder with `White Hart` (`MO15-1` until second take passes, cosmetic look with unchanged stats, awarded by The Gloaming Queen, `WHITE HART` on `Mount won`).
- `game-plan/SCREENS-run.md` (line 82): noted `Mount won: White Hart` after The Gloaming Queen (cosmetic look, same stats) in the lord first-clear Victory-to-`Mount won` flow (`PROPOSAL`).
- `game-plan/ENEMIES-lords.md` (`## Gloaming Glade: The Gloaming Queen` `Death and reward` line 558, keeping the old name `Dawnreach Terrace` per `BRIEF6.md`, and `D18 Identity and reward per fight` line 858): set first-clear reward to `White Hart, ivory white (MO15-1 until its second take passes; LR111, working name, not cleared)` with unchanged riding stats.
- `game-plan/README.md` (`## Still Brandon's to decide` line 97 and `## Working picks he can overrule` line 117): removed the ninth-mount open item and noted `White Hart` (working name, not cleared) from Land 7's lord.
- Historical files left untouched (`STATED`, `game-plan/README.md` line 77 and `PACKAGES.md` rule 1): `LEAD-RULINGS.md` (`LR72` preserved verbatim; new row delivered in `rulings.md`), `SPINE.md` line 69, and `LEAD-NOTES-ROUND2.md` lines 51, 57 and 102.

## Merge Overlap Notes for Project Planner

- `mount_shape_judge` also edits `GAME-PLAN-systems.md` lines 348 and 368 while adding the six-place mutation ruler table in section 7 (`MEASURED` by diffing sibling folder).
- `menu_screens_reviewer_b` touches `GAME-PLAN-text.md` line 475 (`menu.stable.ninth`) while adding `menu.stable.line_stage` and `menu.stable.no_stats`; keep `White Hart` as the string for `menu.stable.ninth`.
- `menu_judge` deletes the adjacent `- The main menu layout, A or B...` bullet right below our deleted ninth-mount bullet in `GAME-PLAN-systems.md` line 596 and `README.md` line 97.

## Competitor, Folklore and Naming Evidence (`entries.jsonl`: None)

- No `entries.jsonl` or `gaps.jsonl` files were written (`STATED`, `PACKAGES.md`: `No entries.`; `MEASURED`: `gaps.py MO15` returned `0 gaps`).
- Competitor mount practice (`STATED`): Vampire Survivors rewards boss kills with playable characters carrying distinct stats and starting weapons such as Mask of the Red Death ([Vampire Survivors Wiki, Mask of the Red Death](https://vampire.survivors.wiki/w/Mask_of_the_Red_Death)), and a cosmetic boss-earned mount roster is `UNKNOWN` in opened pages; Survivor.io gates mounts behind Chapter 80 and 30 to 80 shards with active skills and stat grids ([MTurboGamer Survivor.io Mount Guide](https://mturbogamer.com/2026/07/survivor-io-mount-guide/)) and gates pets through chests across six stat tiers ([One Chilled Gamer Survivor.io Pet Guide](https://onechilledgamer.com/survivor-io-pet-guide/)). Keeping `White Hart` a guaranteed cosmetic lord drop with unchanged stats is `PROPOSAL` following `LR72` and `D14`/`D18`.
- Folklore and working-name check (`STATED`): the white hart or stag is the traditional Celtic Otherworld messenger and Arthurian quest beast ([Wikipedia, White stag](https://en.wikipedia.org/wiki/White_stag); [University of Rochester Camelot Project, Deer](https://d.lib.rochester.edu/camelot/theme/deer.html)), fitting Gloaming Glade and The Gloaming Queen. `White Hart` is an archaic English descriptive phrase, Richard II's badge and a common English pub name ([Wikipedia, White Hart](https://en.wikipedia.org/wiki/White_Hart)), also used descriptively for a mount variety in Dragon Age: Inquisition ([Dragon Age Wiki, Hart](https://dragonage.fandom.com/wiki/Hart)), supporting low risk as a working name (`PROPOSAL`).
- Counter-argument (`PROPOSAL`): `MO15-1` adds a third white or pale animal alongside the ivory War Bear (`MO5-3`) and pale-grey Gryphon (`MO12-3`) and a second horned quadruped beside the Aurochs (`MO2-2`), whereas `MO15-3` Glade Strider gave a two-legged bird silhouette; `MO15-1` still separates on phone screens through its high branching antlers above the rider and upright cervine neck.

## What Remains `UNKNOWN`

- `UNKNOWN`: formal trademark clearance for the working name `White Hart` (`mount_ninth`).
- `UNKNOWN`: passing art for the `MO15-1` second take (removing harness bluebells, birch-twig crest, bridle metalwork and saddlecloth so all six mutation places are clear) and standalone `Mount won` reveal art for `White Hart`.
- `UNKNOWN`: whether Vampire Survivors has any cosmetic mount collection outside character skins in pages not opened here.

## Exact Checker Outputs (`MEASURED`)

`python3 game-plan/model/check_catalogue.py --save-report`:

```text
MEASURED Weapons: 12 rows, 11 gold offers, 6,950 gold.
MEASURED Armour: 19 rows, 12 gold offers, 13,500 gold.
MEASURED Dyes: 24 rows, 20 gold offers, 6,500 gold.
MEASURED Banners: 13 rows, 12 gold offers, 2,400 gold.
MEASURED Card Frames: 7 rows, 6 gold offers, 2,400 gold.
MEASURED Horse Cloth: 6 rows, 5 gold offers, 1,500 gold.
MEASURED Store: 81 rows, 6 defaults, 66 gold offers, 9 deed items; 33,250 gold with weapons, 26,300 for looks.
MEASURED Stable: 9 mounts; achievement rewards: 9 distinct matching gated Store IDs (6 armour, 3 dyes).
MEASURED Bestiary: 80 regulars, 16 named elites, 24 giants, 48 bosses, 8 lords: 176 bodies, 22 per land.
MEASURED Bestiary art labels: 84 base portraits marked To draw; 92 carry picture references.
MEASURED Armoury: 18 base IDs, 18 evolved IDs and 6 fusion IDs; all weapon offers and fusion parents join.
MEASURED Names scan: 29 Markdown files in game-plan/ and 2 outside it (section 10 of the sheets plan, the Round 5 prompt); 265 canonical names across 12 kinds.
MEASURED Names candidates: 0 unresolved notices.
```

`python3 game-plan/model/check_text.py`:

```text
Placeholders declared: 41
Keys with text: 686; rank card keys: 72; total keys: 758
Tightest five strings (lines used / lines allowed): run.victory.title 1/1; run.victory.next 1/1; run.teach.ride 1/1; run.teach.first_chest 2/2; run.teach.first_card_tools 2/2
Weapon settings in the weapons file closing table: 312
Rank card bodies checked: 72 (18 weapons x ranks 2 to 5 = 72 expected)
Existing Bestiary entries checked: 104 (104 expected), longest 8 lines of 8
Lore keys: 72; catalogue lore IDs: 72
Screens covered: 26 run screens, 18 menu pictures, 15 menu copy rows

ERRORS: none
```
