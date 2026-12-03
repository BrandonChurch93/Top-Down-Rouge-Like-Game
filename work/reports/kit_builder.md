# kit_builder: report (newest on top)

Q8, the interface kit (P13 of work/SAMPLE-MAP.md 3.2; its section 1.8). Branch `agent/world-kit`. Start: Dec 3, 2026, 2:32 AM MT.

## KIT 1 (the lead's package Q8, 2:32 AM MT): the script, the index, the list of parts lacking

Takes made: 0. Takes kept: 0. Nothing was generated.

### What it holds

- `pipeline/art/ui_kit.mjs`. `node pipeline/art/ui_kit.mjs` writes `public/assets/ui/`; `--check` writes nothing and exits 0 only when the folder is whole and made from the sources as they are; `--list` prints the parts, the parts by code and the parts lacking; `--take` renews `assets-src/ui-kit/` from the planning record, read from git one file at a time.
- `assets-src/ui-kit/`: `kit.json` (the record's rows of the names the three screens ask, written by `--take`), `original/` (the kit's 49 files, byte for byte), `fonts/` (Vollkorn and its licence), `made/part.json`, `RECIPE.md`, `proof.py`, `proof/`.
- `tests/world/kit/ui_kit.test.ts`: 11 tests.
- `ASSETS.md`: two rows at the end of the table Pictures (the 49 parts; the face).

### The index: public/assets/ui/kit/register.json

The shape is the one the screens' painter already reads (PAINT c823ed9 on agent/screens-3, `src/ui/kit-register.ts`), agreed with /root/screens_helper_3 in one mail each way (2:38 and 2:40 AM MT) and its place with /root/sheets_builder (2:41 AM MT).

- `parts{}` by the layout's `part` or `icon` name: `file` (under `assets/ui/`, here `kit/<name>.<png|webp>`), `size`, `frame` (the part's box on its file), `kind` frame, plate or piece, `slice` in pixels with `slice_pt` on a frame, `caps` on a plate, `states` (the layout's state to another row), `from` (the original it is a byte copy of), and what the record says more of it: `floor`, `floor_inset_pt`, `floor_fill`, `inner_shadow_pt`, `px_per_pt`, `run`, `way`, `well`, `clear_from`, `fixed`, `middle`, `ink` with `ink_colour` and `copy_of`, `status`, `asked_by`.
- `originals{}`: each original's path and sha256. `fonts.display`: family and weights read from the file. `by_code{}`: the record's rows of the three parts drawn by code. `lacking[]`: each name with the screens that ask it and why.
- `public/assets/ui/pack.json` beside it: the row of what ships for `npm run marks` (every file, its original, its sha256), `"packer": "ui_kit"`, which `npm run art` leaves alone from Q1's efb9453e on.
- No slice is worked out here. LR479 (c) (game-plan/LEAD-RULINGS.md l.638) names the compose tool's `research/round7/compose/parts/parts.json` as the slices the game is built from; the script copies its numbers and holds each size to the picture's header. PICK: the record, not a second cut of mine (LEAD-RULINGS.md l.638).

### MEASURED (`node pipeline/art/ui_kit.mjs --list`, on this rev)

- The three screens name 57 names over all families and Text sizes: 45 as a `part` and 12 as an `icon` only (`icon.coin` is asked both ways and counted once); hud 22 names, level_up 41, chest 32. Eleven states are asked with them.
- 56 rows on 49 pictures: 4 frames, 20 plates, 32 pieces (the two floors are pieces with `px_per_pt`). 3 rows of states: `pips` (diamond empty, diamond filled, star filled), `button.small` (iron, gold), `section.strip` (iron). 4 rows in another ink of the same file: `icon.banish.light`, `icon.hold.light`, `icon.reroll.light`, `icon.horseshoe.ink`.
- By code, no picture, no row (3): `bar.fill.cyan`, `bar.fill.red` (ramps), `button.tool.spent` (a dashed box).
- LACKING (3), each with the screens that ask it:
  - `icon.guide_arrow` (hud): the slicing record holds no row of this name.
  - `icon.close` (level_up): the slicing record holds no row of this name.
  - `icon.boss_skull` (hud, level_up, chest): the record holds only a placeholder the compose tool drew by code, no piece of the kit.
- The states the layouts ask that are no picture (`dimmed`, `disabled`, `armed`, `selected`, `held`, `filled`, `ready`) are all rows of `states` of `src/data/ui/styles.json`: made by code from the one piece, so not lacking. The test holds that.
- Status in the record of the 49 pictures: passed 7 (`bar.boss.notch`, `floor.iron`, `floor.parchment`, `frame.ready`, `key.square`, `node.badge`, `slot`), not judged 38, fault 4 (`panel.frame`: the joins failed the phone-size test; `divider`: the centre diamond interrupts the plain run; `button.disabled`: cap join read by eye; `pips.star.filled`: the alpha path's danger-hue row). A status is the reference chat's count, not an approval.
- Weight: 52 files, 8,692,976 bytes; the pictures 8,054,482 bytes, of which the two floors 3,362,282. The painter loads every row's picture at the start (STATED by /root/screens_helper_3).
- MEASURED Dec 3, 2026, 2:57 AM MT: with the licence's text written under `public/assets/ui/fonts/`, `npm run build` FAILS (`tools/build.mjs`: "outside addresses in dist/: 2 that could be loaded", both in `Vollkorn-OFL.txt`). So the text does not ship: it stays at `assets-src/ui-kit/fonts/Vollkorn-OFL.txt`, the register names it (`fonts.display.licence_text`, `licence_sha256`), and the face that ships carries its notice and its licence in its own name table (records 0, 13 and 14, read with fontTools). The script faults a face that does not carry the licence's name, and any shipped text that names an address; the test holds both.
- Every shipped picture differs from its source in 0 pixels (MEASURED by `assets-src/ui-kit/proof.py`, printed under each pair).

### Proof (assets-src/ui-kit/proof/)

Each part as it ships beside its source at 100%, the register's slice drawn in green: six sheets, `Dusk Knight - kit sliced, frames`, `plates` (2), `pieces` (2), `floors`. What a fresh eye would fault on them, by kind: nothing of the copy (0 pixels differ). Of the parts themselves the record already names four faults (above). Of the laying, to be seen on the screens and not on these sheets: a plate's run is stretched by the painter where the kit crops or mirrors it (a fault of kind for KIT, agreed with /root/screens_helper_3); the hollow frames show the field through their middle until PAINT 2 draws the floor behind.

The screens beside `UI2-1`, `UI18-1`, `UI18-2`, `UI3-1` and `UI13-1_m1` to `_m5`: NOT in this rev (they need PAINT and the composer's `piece`); the sideways phone has no approved picture.

### What I ran

MEASURED on c85686e (holds main d8ad8b5b, merged, never rebased), Dec 3, 2026, 2:57 to 3:07 AM MT, in this sparse clone:

- `npm test` (plan-values --check, tsc --noEmit, vitest), with `public/assets/ui/` not written, the tree as committed: exit 0; 227 files passed, 0 failed; 3,105 tests passed, 0 failed, 33 skipped; 484 s. `tsc --noEmit` is the second step of it: no error.
- `npx vitest run tests/world/kit`: 1 file, 11 passed.
- `npm run build`, with `public/assets/ui/` written by `node pipeline/art/ui_kit.mjs` first: exit 0; dist/ 755 files, 25.13 MiB; 0 outside addresses. (Before the licence's text was kept out: the build FAILED on its two addresses.)
- The same tree before the merge of d8ad8b5b (old main d3960359 with agent/world-sheets and agent/gate): `npm test` exit 0, 210 files, 2,914 passed, 0 failed, 34 skipped.
- `npm run marks` (not part of `npm test`) with `public/assets/ui/` written: FAIL, 14 fault lines: 11 are the kit's WebP originals (`the file cannot be read for a block (not a PNG file)`: marks reads a PNG only); 2 are the face (`carries no block ... and no line says why`, `has no row in the table Pictures`: its row is the last of ASSETS.md and says why, but marks takes no .ttf from a row); 1 is main's own (the floors' row l.76). Without `public/assets/ui/` it is main's 1 alone. `tools/marks.mjs` is not mine: asked of the lead in the mail.

### NOT DONE

- `public/assets/ui/` is not committed: `public/assets/` is committed by the packs' owner alone (the lead, 2:40 AM MT). One command makes it.
- No npm line: `package.json` is not mine (asked in the mail).
- The three screens painted at the four windows (KIT).
- The enemy's health bar and the numbers (`level.enemy.health`, `level.number`: Q8's by the lead's mail of 2:40 AM MT): not begun.
- The three parts lacking: none generated; each goes to the lead first as a reference, with `UI17-1` passed in.
