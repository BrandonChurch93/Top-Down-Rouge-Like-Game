# screens_helper_3 (G3): twelve screens and the lessons

Newest on top. Branch `agent/screens-3`. Times are Mountain Time by `TZ=America/Boise date`.

## REV 1 (Dec 3, 2026, about 1:00 AM MT): credits and resume_panel bound; all twelve screens carried

### What the rev holds

- `src/ui/layouts/<screen>/` for the twelve screens: byte copies of `research/round7/compose/layouts/<screen>/`,
  written by `node src/ui/carry-screen.mjs` (564 layouts), and the twelve lists `src/ui/carry/<screen>.json`.
  Ten of the twelve have no binder yet: they show their file's own sample words (allowed by G's note, item 3).
- `src/ui/binders/credits.ts`: the screen `credits`.
  - `creditsMoment({ finale, paused, endingSeen })` names the moment: `first_viewing` (after the ending, the one
    time), `from_settings_paused` (from Settings while a run is paused), `from_settings_seen` (from Settings,
    the ending seen), `from_settings`.
  - `show(elements, view)`: the view is `{ names }`. No name is written in the plan, so none is shown and the
    well `credit names` stays as composed. A view with a name throws: the lists compose no row for one.
  - With a run under it (state not null) the HUD under the panel is bound by `bindHud`.
- `src/ui/binders/resume_panel.ts`: the screen `resume_panel`.
  - `resumeMoment(view, discarding)` names the moment: `incompatible` (the run cannot be read), `discard_prompt`,
    `boss_note` (the run was saved at the boss), `panel`.
  - `show(elements, view)`: the land's name, the level, the saved clock, the wallet, and the build: a tile and a
    name for each weapon and relic carried with its rank pips, an empty slot for each one not carried; the
    strip of the upright phone; the name's tooltip of the sideways phone.
- `src/ui/binders/fixtures/accounts.json` and `account.ts`: Save A of the lists, each number with its source
  line. It stands in for the save until `src/app/save/` exists.
- `tests/ui/binders/credits.test.ts` (6 tests), `tests/ui/binders/resume_panel.test.ts` (9 tests),
  `tests/ui/binders/screens3_helpers.ts` (shared by my tests), `tests/ui/stills/screens3.mjs` (the stills).

### MEASURED

- `npx vitest run tests/ui/binders/credits.test.ts tests/ui/binders/resume_panel.test.ts`: 2 files, 15 passed.
- Whole `npm test`, `npx tsc --noEmit`, `npm run build`: see the mail of the rev (the counts are read at the
  mail, on the rev's head).
- RED, and not mine to mend: 5 tests of `tests/ui/carry.test.ts` and `tests/ui/carry-screen.test.ts`. The carry
  frame takes every moment as four families by three text sizes; the source holds these moments in fewer:
  - `resume_panel`: `over_title` (upright phone only), `tile_name` (sideways phone only)
  - `codex_armoury`: `focus_tab` (computer and upright phone only)
  - `codex_achievements`: `list_scrolled` (upright phone and sideways phone only)
  - `kit_swatch`: `swatch` (computer only); `app_icon`: `icon` (computer only)
  Mailed to G at 12:50 AM MT with my pick: the list's `files` is the truth.
- Stills: `node tests/ui/stills/screens3.mjs credits resume_panel` wrote 38 PNGs to
  `out/work/stills/screens-3/<screen>/<moment>_<window>.png` (credits 16, resume_panel 22; `out/work` is not
  committed). A still is the file as carried, at Text size 100%. For both screens the test proves the bound
  Save A view equals the file as carried (resume_panel but for `boss_note`, whose file is a run at the boss).
  I looked at six of the 38: credits first_viewing wide and from_settings_paused upright phone; resume_panel
  panel in the four windows. They draw whole. UNKNOWN: the other 32, and every still at 125% and 150% (not made:
  G's note names a fault of compose.ts at those sizes, G's to mend).

### Controls (ids are the text keys; G wires the presses)

credits:
- `menu.credits.to_map`: to the World Map. Composed in `first_viewing` only.
- `Back` (role `iconbox`, no text key): `first_viewing` back to the ending; otherwise back to the caller
  (Settings, or Settings over the paused run).

resume_panel:
- `menu.resume.resume`: resume the saved run.
- `menu.resume.abandon`: opens `abandon_confirm`.
- `Close` (role `icon`, no text key): back to the Title or the Main Menu, the run kept.
- `menu.resume.discard` (moment `incompatible`): opens `discard_prompt`.
- `menu.resume.discard_btn` (moment `discard_prompt`): discards the run; its cancel goes back to `incompatible`.

FAULT, G's file: `compose.ts` `CONTROL_ROLES` holds primary, secondary, row, pause, tab, seal. `iconbox` and
`icon` are not in it, so `Back` and `Close` are not controls today. Mailed to G.

### PICKS (3)

1. `src/ui/binders/credits.ts` `shownView`: no name is shown (game-plan/LEAD-RULINGS.md LR103;
   game-plan/SCREENS-menus.md l.41).
2. `src/ui/binders/resume_panel.ts` `shownView`: the view of Save A until the save exists
   (research/round7/compose/list/SCREENS-menus.md l.69; game-plan/SCREENS-menus.md l.497, l.492).
3. `src/ui/binders/fixtures/accounts.json`: Save A as the lists write it
   (research/round7/compose/list/SCREENS-menus.md l.69: the land, the level, the saved time, the six weapons
   and four relics with their ranks; its wallet and open level from the same file's moments).

### CONTRACT 3

Mailed to /root/phase1_mapper at 12:31 AM MT. Ask 6, the lessons' part: CHANGE. Strike "the lesson's window as a
named field of the state"; ask `RunStart.lessonsSeen: string[]` and `Stats.firstSteerTick`. Until then: seen is
read from a fixture, and "has steered" is the rider off its start.

### NOT DONE

- Binders and tests of the other ten screens; the four lessons; their stills.
- Unread of READ FIRST: kit/PROGRESS.md, kit/addenda/, kit/05-ARCHITECTURE.md, kit/08-BUILD-ORDER.md (skimmed
  as a thing needs them).
