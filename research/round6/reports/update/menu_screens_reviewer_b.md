# menu_screens_reviewer_b, round 6: screens UI41 to UI50

Nov 29, 2026, about 4:15 to 5:05 PM MT. Repo read only; plan edits in `repo/` only, patch in `plan.patch`.

## What changes and why

- UI41 Stable, 4 tiles: element word before each stage name, one no-stats line, ninth slot shows the White Hart. UI41-1, -2, -4 edit; UI41-3 draw again (shape). All follow the MO15-1 second take and wait for it. STATED SCREENS-menus.md UI8-1 asked for `line name Steel, then stage name` and a no-stats promise, but no text key existed (plan gap), so two keys were added.
- UI42 phones, 4 pictures (UI42-3/-4 m1, m2): edit; text to the plan's Room sizes, back arrow to the touch floor; UI42-4 also widened to 2.168.
- UI43 Bestiary, 4 tiles (m1 grid only): edit; header count toward 176 and a land jump row. Keys added.
- UI44 Achievements, 4 tiles: edit; each prize preview its own catalogue look, dye prizes show the dye plus a swatch chip. Cause: picture fault.
- UI48 phones, 4 pictures: UI48-3 m1, m2 draw again (shape 0.401); UI48-4 m1, m2 edit (text and BACK).
- UI46: no entry. Moments 4 and 5 (ending, credits) are a title and an empty scroll on purpose; the words are Brandon's, later (gaps 33, 34, for the lead).
- UI47, UI49, UI50: keep, no entries. UI45 is not in this package.

Totals: 20 entries, 20 pictures; 17 edit, 3 draw again, 0 by code. 8 rulings. 5 gaps. Each entry's `follows` is its old tile and moment; `name` is the screen.

## Plan patch (only where missing)

- GAME-PLAN-exact-rules.md, H1: one sentence on the per-entry slain count.
- GAME-PLAN-text.md: count keys to `of` (three keys), new keys `menu.stable.line_stage` (`{element}: {stage}`, 312/14/1), `menu.stable.no_stats` (312/14/2), `menu.codex.bestiary_count` (`{met} of {met_total} met`, 150/16/1), `menu.codex.filter_all` (`All lands`, 120/14/1); placeholders `{element}`, `{met}`, `{met_total}` declared; `menu.stable.ninth` note now says White Hart.
- SCREENS-menus.md, Layouts by device: Stable, Bestiary and Achievements rows each get one sentence.
- `python3 game-plan/model/check_text.py`: first run gave 2 errors (undeclared `{element}`, `{met}`); after declaring them: `ERRORS: none` (MEASURED, output in repo/game-plan/model/check_text_output.txt).

## Measurements and how (second pass, every entry measured)

MEASURED on clean originals (getclean.py): `work/caph.py` (connected components, p90 height as cap height) and, for dark letters on gold tabs, the height of the dark-row band. Script and numbers: `work/measure_r6b.py`, `work/measure_r6b.json`. Type = cap / 0.7. Phones: cap scaled from 1100 to 1179 or 2556 wide, pt = type / 3. iPad: scaled to 2048, pt = type / 2. Computer: the lead set no text or touch floor, so computer text is recorded, not tested. Touch: control box read off the picture, scaled by width. Measuring error is about 1 px of cap at 1100 wide (about 0.5 pt on phones).

| Picture | Shape | Text, pt (plan or floor) | Touch |
|---|---|---|---|
| UI41-1 m1 | 1.777 pass | no computer floor | none |
| UI41-2 m1 | 1.333 pass | stage 13.3 (14) fail; mount names 14.6, Equipped 13.3 (16) fail | back 134x74 px, fail 96 |
| UI41-3 m1 | 0.401 fail | stage 13.5 (14) fail; mount names 12.2 (16) fail; Equipped 9.2 (11) fail | back 86 px, fail |
| UI41-4 m1 | 2.165 pass | stage 10.0 (11) fail; mount names, ninth, Equipped 11.1 (16) fail | back 121x58, rows 77 tall, fail |
| UI42-3 m1 / m2 | 0.462 pass | recipe 14.8 / 14.3, found 15.3, Revealed 12.2 (16) fail; tab 12.2 (14) fail | back 86x60 / 84x80, fail |
| UI42-4 m1 / m2 | 2.161 fail | recipe 13.3 / 11.1, found 15.5, Revealed 11.1 (16) fail; tabs 15.5 pass | back 144x86 / 139x81, fail |
| UI43-1 m1 | 1.777 pass | no computer floor | none |
| UI43-2 m1 | 1.333 pass | tab 26.6 pass | back 138x102, tabs 102 tall, pass |
| UI43-3 m1 | 0.462 pass | tab 15.8 pass | back 144x107, tabs 96 tall, fail |
| UI43-4 m1 | 2.165 pass | tab 16.6 pass | back 151x93, tabs 88 tall, fail |
| UI44-1 m1 | 1.777 pass | no computer floor | none |
| UI44-2 m1 | 1.333 pass | task 17.3, progress 18.6, reward 17.3, pass | back 149x100, pass |
| UI44-3 m1 | 0.462 pass | task 12.2 (13) fail; progress 11.7 (14) fail; reward 9.7 (11) fail | back 141x92, fail |
| UI44-4 m1 | 2.165 pass | task 11.1, long 10.0 (13) fail; progress 11.1, reward 12.2 (14) fail | back 163x98, rows 102 tall, fail |
| UI48-3 m1 / m2 | 0.401 fail | Level 15.8 (16) fail by a hair; boss note m2 12.2 (16) fail; captions 11.7 to 12.7 (11, no key) pass | BACK 238x75 / 214x72, fail |
| UI48-4 m1 / m2 | 2.165 pass | weapon captions m1 10.0 (11) fail; boss note m2 15.5 (16) fail | BACK 286x88 / 279x81, fail |

Corrections to my first pass: tile-based estimates of 8 to 10 pt were too low; on clean originals most phone text is 11 to 15 pt. In the first hand-back I wrongly gave UI48 build-strip captions a 14 pt plan size; they have no text key, so the 11 pt floor is their test. UI44-3 already draws `3 of 80`; UI44-1, -2 and -4 draw `3 / 80`.

## Save rule and count form

- STATED Exact Rules G4 and G5 record one slain count per Bestiary entry on a true kill; Systems, Bestiary bullet: met on a true kill. H1's storage list said only `discoveries`; one sentence now names the per-entry slain count and says an entry is met at 1 or more (LR138).
- MEASURED key count in GAME-PLAN-text.md: 7 keys used `of`, 5 used `/`. Changed to `of`: `menu.codex.bestiary_count`, `menu.achievements.count`, `achievement.progress`. Kept: `menu.map.land_count` `{n}/10`; check_text.py printed `room 60/14/1: 99 of 10` as an error with `of`, so it reverted; `run.hud.health` is an amount, not a count. check_text.py final: `ERRORS: none` (LR139).
- Follow-ons outside this package: pictures that draw a slash count elsewhere (Store detail, Results) were not checked by me; for the lead.

## Pages opened this task

- [Vampire Survivors Bestiary](https://vampire.survivors.wiki/w/Bestiary): STATED the header shows unique enemies defeated and the maximum; the list scrolls; each entry lists its stages; no filter or stage grouping described.
- [Apple HIG accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility): STATED iOS text default 17 pt, minimum 11 pt; controls default 44x44 pt, minimum 28x28 pt. The lead's 48 pt floor is stricter.
- Earlier-round pages (VS Collection, Unlocks; Survivor.io pet guides) were not reopened; nothing here rests on them.

## Case against my calls

- Draw again for UI41-3 and UI48-3: an edit that extends the canvas from 0.401 to 0.461 could keep the art. I chose draw again because the whole frame outline changes, which the shared rule names as the draw-again case.
- Land jump row (kept by the lead): VS has no such filter (page above); a land grouping inside the grid (UI15-1) would cost no touch space but gives no jump across 176 entries.
- No-stats line words: PROPOSAL; one line could be read as clutter, but the plan asks for the promise to be shown.
- Count `{met} of 176 met`: the plan defines met as a true kill (Systems), so the word is the plan's; a player may still read it as seen.
- Keeping `{n}/10` breaks the one-form rule; widening the map seal room would remove the exception but touches UI12 pictures.
- UI42-4 shape fails by 0.002 past tolerance; a looser tolerance would pass it, but the lead set 0.005.

## UNKNOWN

- Competitor practice for dye or reward previews.
