# screens_helper_2 (G2: eight menu screens), newest on top

Branch `agent/screens-2`. Folders written: `src/ui/layouts/<screen>/`, `src/ui/carry/<screen>.json`,
`src/ui/binders/<screen>.ts`, `tests/ui/binders/<screen>.test.ts`, `tests/ui/binders/g2-kit.ts` (what the G2
tests share), this file. Nothing else. Claims are MEASURED (I ran it), STATED (a file says it) or UNKNOWN.

## State of the eight (updated at each rev)

| Screen | Layouts carried | Binder | Test | Stills |
|---|---|---|---|---|
| world_map | 78 (7 moments; `scrolled` on the two phones only) | yes | 8 tests | 4 windows x 5 moments (as composed) |
| mount_won | 48 (4 moments) | yes | 5 tests | see the rev's lines |
| upgrades | 108 (9 moments) | yes | 8 tests | see the rev's lines |
| refund_confirm | 24 (2 moments) | yes | 5 tests | see the rev's lines |
| buy_confirm | not yet | | | |
| stable | not yet | | | |
| outfitter | not yet | | | |
| store | not yet | | | |

## How a G2 binder is built (for G, who wires them)

Each binder exports a plain view type, a pure `show(elements, view)`, `momentOf(view)` (the composed moment whose
pieces the view needs: a binder says words and states, it adds no piece and moves no box but those named below),
and `bind`, which shows the view of a NEW save (PICK, below). After T21 the app builds the view from the save,
opens `momentOf(view)` and calls `show`.

### world_map (`src/ui/binders/world_map.ts`)

- View `MapView { gold, cleared: levels cleared by land number, knight: the land the knight stands on, picked,
  lifting: the land whose fog lifts now or null }`.
- `momentOf(view)`: `fully_open` (every land open), `fog_lifting` (a land lifting), `locked_land_tooltip` (the
  picked land is locked), else `realm_save_a`. `show(elements, view, file.shape)`.
- Says: the wallet; each land's count of cleared levels (gold on the knight's land); the padlock or the open
  plaque by the rule "the first land, or the land before it wholly cleared" (exact-rules l.141 I1, l.143 I2);
  the fog over a locked land (hidden when open) and its soft edge toward the open land; the picked plaque's
  state and halo; the knight's marker; the tip (name, count, ENTER, or the lock's deed and place).
- Boxes the binder moves, each by a measure read off the same file: the halo and the knight's marker (by their
  offset from the old land's plate and flag), the fog's soft edges (a strip in the open land, as thick as the
  file's sample), the plaque's lock/open form (by the file's own samples of the two forms).
- Controls: `menu.map.enter` (ENTER: open the picked land's Land view; off when the land is locked);
  `menu.map.land.<LA code>` on each plaque and each flag (pick that land).
- Dead today (compose.ts makes no control of the role): **Back** (`iconbox`, should go to Main,
  game-plan/SCREENS-menus.md l.580); the pan bar and the map's scroll on the phones.

### mount_won (`src/ui/binders/mount_won.ts`)

- View `MountWonView { mount }` (an id of the Stable's table). `momentOf(view, moments)`: the moment named by the
  mount's shown name (`giant_boar`, `white_hart`, `gryphon`), or `longest_name` for the longest-named mount
  (Wingless Drake today, read from the data); **null for the four mounts no moment is composed for** (War Wolf,
  Aurochs, Sabre Cat, War Bear): the painting, the land behind it and the rules beside the name are the
  moment's own pieces, so those four cannot be shown rightly yet. `show` says the name in capitals on any file.
- `bind` shows the mount the file is composed for (PICK below).
- Controls: `menu.mount_won.continue` (CONTINUE: on, to where the Clear's results lead). No dead control.

### upgrades (`src/ui/binders/upgrades.ts`)

- View `ForgeView { gold, ranks by kind id, singles owned, selected }`. Data: the ten kinds and their base prices
  from the plan's table (PICK below), the rank price = base x `pricePerRankWeights()`, the singles' prices and
  every worth from the settings of the same names.
- `momentOf(view)`: `forge_save_a` (a rank the wallet pays), `short_gold` (one it cannot), `maxed_and_owned`
  (a maxed kind), `single_selected` (a single). The detail card is composed in these four forms and their pieces
  differ; on a file of another form `show` still says rows, wallet, selection, BUY and REFUND rightly and hides
  the card's lines that have no meaning for the view, but cannot add the lines the file lacks.
- Says: wallet; each kind's pips and next price, or `n/5` when maxed; each single's price or Owned; the picked
  row; the card's name, effect, rank, now and next values (by the kind's own words: percent, armour, healing);
  BUY's price, BUY dead with its reason (short of gold by how much; all ranks bought); REFUND dead with
  "No upgrades to refund." when nothing is bought.
- Controls: `menu.upgrades.<kind or single id>` on each row (pick it); `menu.upgrades.buy` (BUY: open Buy
  confirm for the picked row); `menu.upgrades.refund` (REFUND: open Refund confirm).
- Dead today: **Back** (`iconbox`, to Main). The list's scroll on touch families is the app's.
- NOT DONE: boxes that follow a word's width stay the file's (the card's name pill on the computer, the centred
  row of facts on touch families, the BUY word and price pair, the reason line, the wallet plate). With another
  row picked than the file's the words are right and their boxes are the sample's. Ask to G below.
- A single picked that is already owned has no composed form. PICK below.
- SEEN in the files: `nothing to refund` stands on the computer at 125% and 150% but not at 100%
  (`refund_none_computer.json`, `first_defeat_buy_computer.json`): REFUND is dead there with no reason line.

### refund_confirm (`src/ui/binders/refund_confirm.ts`)

- View `RefundView { forge: ForgeView, savedRun }`. `momentOf`: `refund_with_saved_run` or `refund`.
- Under the dim the forge is shown by the forge's own `show`; over it the amount (all the gold spent, exact-rules
  l.199 I8), the saved run's line only with a saved run, the wallet drawn again.
- Controls: `menu.upgrades.refund.confirm` (the prompt's REFUND: do the refund, back to Upgrades; named apart
  because its text key is the forge's REFUND's), `menu.common.cancel` (CANCEL: close, nothing changed).
- SEEN in the files: `refund_with_saved_run_sideways_phone_t150.json` holds no `wallet above the dim` (the
  other 23 files do).
- MEASURED by the test: on every composed file the amount equals the spending of the forge drawn under it.

## PICKS (each marked PICK in the code with its plan line)

1. `src/ui/binders/world_map.ts` newSaveView: the view of a new save (exact-rules l.141 I1, l.143 I2; wallet
   the layouts' mark of no value, as the Loadout).
2. `src/ui/binders/world_map.ts` the fog's soft edge turned toward the locked land from the file's one sample
   (exact-rules l.89 F6).
3. `src/ui/binders/mount_won.ts` shownView: until a save keeps the Clear receipt's `mount_awarded_id`
   (exact-rules l.127 H5) the mount shown is the one the file is composed for.
4. `src/ui/binders/upgrades.ts` KINDS: a kind's base price is read from the plan's own table cell
   (BALANCE.md l.99) until DATA1's `dataTable('upgrades')` is on main (DV14 is on agent/data-views).
5. `src/ui/binders/upgrades.ts` newSaveView: no rank, no single, the first kind picked, no wallet
   (exact-rules l.119 H1).
6. `src/ui/binders/upgrades.ts` a single picked and owned: BUY dead, no reason line (the row says Owned;
   exact-rules l.199 I8).
7. `src/ui/binders/refund_confirm.ts` newSaveView: the forge of a new save, no saved run (exact-rules l.119 H1).

## Asks to G (compose.ts, paint.ts, the app), none worked around

1. `iconbox` is no control: Back is dead on world_map, upgrades (and will be on store, outfitter, stable).
2. `shape: 'line'` pieces are not drawn: the roads of the map.
3. A `free: true` box is not sized to its words (wallet plate, count pills); nor is a `section.pill` or a centred
   group whose box follows its word. The binders keep the file's box.
4. The map's scroll should bring the picked land into view on the phones; the forge's list its picked row.
5. `openScreen(screen, moment)` shows the file with `live` false, so a still never shows a binder's work. Ask: a
   way to open a menu screen live (the app's own road will do after T21).
6. Text size 125% and 150%: judged at 100% as told (the fault of `size` not scaled is G's).

## What I saw in the stills (MEASURED: files under out/work/screens/, not committed)

- world_map, four windows, as composed: plaques, counts, tip, ENTER, wallet and legend draw; the pictures draw as
  stand-in shapes (the padlock a ring, the flags grey squares, the land paintings flat); the roads and the
  knight's marker are not seen.

## Mails sent

- 12:35 AM MT to /root/phase1_mapper: CONTRACT 3 lines.
- 12:47 AM MT to /root/pipeline_builder: the tables G2 needs; answered 12:52 AM MT (DV14 on agent/data-views).
