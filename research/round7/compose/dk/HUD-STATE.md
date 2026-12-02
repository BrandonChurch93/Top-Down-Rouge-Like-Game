# The HUD's state

Owner: `/root/hud_layout_writer`. Posted Nov 30, 2026, 12:27 PM MT. After posting, this file changes only by adding.

A screen over a run lays the run under it with `chrome.hud(S, state)`. `state` is a plain dict. Every key is
optional: a key you leave out takes the value of the fixture, and the fixture you leave out is `A`. So
`chrome.hud(S, {})` is the Pause example's run (sample A at 07:42), and `chrome.hud(S, {'fixture': 'C'})` is the
lord fight. Pass only what your moment changes, for example
`chrome.hud(S, {'fixture': 'A', 'paused': True})` or `chrome.hud(S, {'hp': 0, 'max_hp': 150})`.

Until `dk/hud.py` lands (`chrome.hud` is a marked placeholder today) the same dicts are accepted and ignored, so
write the true state now and nothing changes in your module later.

## 1. Fixtures (`state['fixture']`)

| fixture | for | clock | level | hp / max_hp | gold | kills | boss | source |
|---|---|---|---|---|---|---|---|---|
| `A` (default) | waves, sample A, seed 20015, Land 1 level 1 | `07:42` | 21 | 79 / 100 | 624 | 2504 | none | STATED `game-plan/SCREENS-run.md:731`, `game-plan/BALANCE.md:701` |
| `C` | lord fight, sample C, seed 20069, Land 1 level 10 | `15:00` (parked) | 36 | 112 / 120 | 1118 | 7989 | lord `enemy_la1_castellan_vane`, phase 1 of 3 | STATED `game-plan/SCREENS-run.md:274`, `game-plan/BALANCE.md:710` |
| `first_ride` | the first ride's start | `00:00` | 1 | 100 / 100 | 0 | 0 | none | STATED `list/screens_run.json`, `teach_ride` (exact rules I2); Greatsword rank 1 only |
| `dash` | values not modelled (RULINGS-6 R9, LR102) | `05:00` | dash | dash | dash | dash | none | STATED RULINGS-6 R9: a dash for level, health, gold and kills |

Slots in `A` and `C` (STATED `game-plan/SCREENS-run.md`, redraw brief A item 4, `an illustrative build, separate
from the checked counters`; the Pause example shows the same four): weapons Greatsword rank 3, Knight's Lance
rank 5 with the ready mark; relics Gilded Spurs rank 2, Whetstone rank 1; four empty slots in each row.

Experience fill and the boss's health share have no number in the plan. PROPOSAL (HUD writer): `xp` 0.52 in `A`
and `first_ride` 0.0, `C` 0.65 (MEASURED by the plan's audit on UI2-1 and UI18-1: about 52% and 65%); the lord's
`hp` 0.78 (inside phase 1, above the 2/3 notch).

A moment with its own numbers (first hand, first chest, revive) takes the nearest fixture and names its own keys.

## 2. Keys

| key | means | allowed values | `A` |
|---|---|---|---|
| `fixture` | which row of section 1 fills the keys you leave out | `'A'`, `'C'`, `'first_ride'`, `'dash'` | `'A'` |
| `clock` | the wave clock, `run.hud.clock`; parks at `15:00` on a lord level | a string `'MM:SS'` | `'07:42'` |
| `level` | run level, `run.hud.level` | 1 to 199, or `None` (drawn as a dash) | 21 |
| `xp` | how full the experience bar is | 0.0 to 1.0 | 0.52 |
| `levelups_waiting` | level-ups waiting, `run.hud.levelups_waiting`, directly after the level word (R2); 0 draws nothing | 0 to 99 | 0 |
| `hp`, `max_hp` | health now and most health, `run.hud.health` | whole numbers 0 to 9999, or `None` for both (a dash) | 79, 100 |
| `mount_bar` | the setting `show_mount_health_bar`: the thin bar under the mount. It shows the same `hp / max_hp`; the plan gives the mount no health of its own | `True`, `False` | `True` |
| `gold` | gold collected this run, `run.hud.gold` | 0 to 9999999, or `None` (a dash) | 624 |
| `kills` | true kills this run, `run.hud.kills` | 0 or more, or `None` (a dash) | 2504 |
| `weapons` | the weapon row, left to right; missing places are empty slots | a list of up to 6 `(catalogue id, rank 1 to 5)` | `[('greatsword', 3), ('knight_lance', 5)]` |
| `relics` | the relic row; a relic is never in the weapon row | a list of up to 6 `(catalogue id, rank 1 to 5)` | `[('relic_gilded_spurs', 2), ('relic_whetstone', 1)]` |
| `ready` | weapons that wear the ready mark (rank 5, relic carried): the word `run.hud.ready` on computer and iPad, a gold double frame and a corner star on both phones (LR142) | a list of weapon ids from `weapons` | `['knight_lance']` |
| `boss` | the boss bar; see section 3 | `None`, or a dict | `None` |
| `chest_arrow` | the edge arrow to an unopened chest off screen. On the upright phone the right edge keeps it below the boss bar | `None`, `'right'`, `'left'`, `'top'`, `'bottom'` | `None` |
| `elite_arrow` | the edge arrow to an elite off screen | `None`, `'right'`, `'left'`, `'top'`, `'bottom'` | `None` |
| `boss_marker` | the boss, lord or Runner direction marker; always on (LR83) | `None`, `'right'`, `'left'`, `'top'`, `'bottom'` | `None` |
| `guide_arrows` | the setting `offscreen_arrows`. `'off'` hides `chest_arrow` and `elite_arrow` whatever they say; `boss_marker` stays | `'on'`, `'off'` | `'on'` |
| `damage_numbers` | the setting `damage_numbers`; the field shows sample hits to match | `'off'`, `'big_hits'`, `'all'` | `'big_hits'` |
| `paused` | the run is stopped under a panel: the Pause box is drawn dimmed and no stick is drawn | `True`, `False` | `False` |
| `device` | the device used last. It never puts a key cap or controller cap on the live HUD (R4); it decides the stick (touch only) and is there for your own captions (R8) | `'touch'`, `'keyboard'`, `'controller'` | `'touch'` on the three touch shapes, `'keyboard'` on the computer |
| `stick` | the touch stick. `'hidden'`: nothing drawn (floating at rest, or not touch). `'floating'`: the thumb is down, the ring stands where it landed. `'fixed'`: the ring at rest in its R5 place | `'hidden'`, `'floating'`, `'fixed'` | `'hidden'` |
| `stick_size` | the setting `touch_stick_size`: ring 116, 145, 174 pt; knob 46, 58, 70 pt (LR-K8) | `'small'`, `'medium'`, `'large'` | `'medium'` |
| `stick_at` | where the thumb landed, for `'floating'`: the ring's centre in pt from the upper left of the screen. Left out, the HUD takes a place in the lower 40% | `(x, y)` | left out |
| `stick_push` | how far the knob is pushed from the ring's centre, as shares of the ring's radius | `(dx, dy)`, each -1.0 to 1.0 | `(0, 0)` |
| `field` | what `chrome.hud` lays under the HUD. `'waves'`: the open field, rider and mount in the middle. `'ring'`: the boss ring. `'none'`: HUD parts only, you lay your own field first | `'waves'`, `'ring'`, `'none'` | `'waves'`, or `'ring'` when `boss` is set |

Numbers are whole numbers, not strings: the HUD sets the thousands commas itself (`2504` is drawn `2,504`).

## 3. The boss bar (`state['boss']`)

`None` is no bar. Else a dict; only `kind` and `name` are needed.

| key | means | allowed values | default |
|---|---|---|---|
| `kind` | which bar | `'boss'` (a level boss), `'giant'` (the same layout, the name swapped, R15), `'dread'` (the name through `run.boss.dread_name` and a second iron band), `'runner'`, `'lord'`, `'twins'` | needed |
| `name` | the boss, by catalogue id; for `'dread'` the base boss's id | a catalogue id | needed |
| `hp` | how full the red bar is | 0.0 to 1.0 | 1.0 |
| `phase`, `phases` | a lord's phase, `run.boss.phase`; notches at 2/3 and 1/3 | 1 to 3; 3 | 1, 3 |
| `guarded` | a lord between phases: the held fill hatched, `run.boss.phase_break` under the bar | `True`, `False` | `False` |
| `clear` | the last hit: the empty frame stays, `run.boss.stage_clear` alone under the bar | `True`, `False` | `False` |
| `escape` | a Runner's gate clock, the thin bar under the health bar | 0.0 to 1.0 left, or `None` | 1.0 for `'runner'`, else `None` |
| `escape_paused` | the Runner cannot be hit: the gate clock stands still | `True`, `False` | `False` |
| `escaping` | the gate clock ran out: the word `run.boss.escape` | `True`, `False` | `False` |
| `got_away` | the Runner left: `run.boss.escaped` in the caption ribbon where the name stood, as the bar empties (R13) | `True`, `False` | `False` |
| `reduce_motion` | Reduce Motion: the same words and place, a steady hatch | `True`, `False` | `False` |

## 4. Rooms the HUD gives out (names are fixed now; the boxes come with `dk/hud.py`)

`from dk import hud`, then `R = hud.rooms(S, state)`: a dict of `Box` in the shape's unit. Nobody measures the HUD
by eye.

| name | what stands there |
|---|---|
| `R['top']` | the HUD's own block at the top: nothing of yours goes in it |
| `R['pause']` | the Pause box (the same as `S.pause_box`) |
| `R['boss_bar']` | where the boss's name and bar sit, bar or no bar |
| `R['under_bar']` | the row under the boss bar: `Guarded`, `Level clear`, the Runner's gate clock |
| `R['warning']` | where the boss warning banner (`banner.danger`) goes |
| `R['caption']` | where a lesson caption or a passing notice (rule PN) may stand |
| `R['field']` | the open field: the part of the screen the HUD keeps free for the rider |
| `R['rider']` | the rider and mount, with the mount bar under them: a caption never covers it |
| `R['stick']` | the fixed ring's box at the largest size; on touch shapes the lower 40% is the thumbs' |

## 5. What this file does not hold

The words of a caption, a banner or a card are their own screens'. The HUD holds no dim layer: a panel or a card
lays its own over it.

## 6. Added Nov 30, 2026, 12:48 PM MT: `dk/hud.py` is in

`chrome.hud(S, state)` now draws the HUD (it calls `dk.hud.hud`). Nothing above changed. Added:

- `hud.hud(S, state)` lays its own stand-in field first (state `field`), so do not add `w.backdrop(S, art.field(S))`
  under it: that picture has a painted Round 5 HUD in it. Pass `'field': 'none'` to lay your own ground.
- `hud.state(state, S)` gives the state with every key filled. A key that is not in section 2 stops the build.
- `hud.ROLE`: the HUD's type roles, all fixed (R3): `value` (`hud`: 14, 14, 18, 25), `clock` (`hud_clock`: 22, 22,
  28, 40), `boss_name` and `under` (`hud_name`: 14, 14, 16, 22), `tag` (`hud_tag`: 12, 12, 12, 18).
- More rooms from `hud.rooms(S, state)`, beside those of section 4: `boss_name` (the name plate's room, as wide as
  the longest name), `boss_band` (the bar with 8 pt at each end and 6 pt above and below: the Dread band),
  `boss` (name, band and under-row together), `steer` (the lower 40% on phones, else `None`), and the HUD's own
  pieces `clock`, `slots`, `gold`, `kills`, `level`, `health`, `xp`.
- `R['boss_bar']` is the bar alone (section 4 said name and bar: the name has its own room now, and `R['boss']`
  is both).
- Rooms are places and do not change with the state, with one exception: `R['caption']` starts under what the
  state draws above it (the HUD with no boss, the boss bar, or the under-row when the state fills it) and ends
  above the rider. A ribbon stands at its top, centred. On the sideways phone with a boss and a filled under-row it
  is almost empty: say so to me if your moment needs it.
- `R['stick']` is the fixed ring's place at its largest size whatever `stick` says; `None` on the computer.
- `R['rider']` is true with `'field': 'none'` too: the rider stands in the middle of the screen.
- The boss bar itself is drawn by `screens/boss_bar.py` (`boss_bar(S, R, boss)`), called from `dk.hud.hud`.

## 7. Added Nov 30, 2026, 2:10 PM MT: small changes after the first pictures

Nothing above changed. Added:

- The stand-in ring follows the kind of fight: 6 L for `boss`, `giant`, `dread` and `twins`, 8 L for `lord`, 9 L for
  `runner` with two stand-in gate marks, each at its own scale from the BALANCE-feel rings table.
- `boss_marker` set means the boss is off the screen: the stand-in boss is then not drawn in the field. A `top`
  marker stands away from the rider's column: under the boss's rooms on the upright phone, right of them elsewhere.
- Sample hit numbers are held inside the design box, and the stand-in foes stay below the HUD on every shape.
- A ready frame, and the word READY over slot 1 on the iPad, stop at the design box's edge: the first slot may be
  ready.
- The field group is always element 0 of the returned list when `field` is not `'none'`.

## 8. Added Nov 30, 2026, 5:44 PM MT: the ready frame with the kit's real pieces

Nothing above changed, but one line of section 7 is replaced by this: the ready frame is no longer cut at the design
box's edge. `frame.ready` is a fixed piece now (laid whole). Its box is always square, centred on its slot and 1 pt
out; where the slot stands on the design box's edge (slot 1) the whole frame is drawn the slot's own size.

## 9. Added Nov 30, 2026, 7:23 PM MT: the record of the last run, for the reviewer

Nothing above changed. This section is a record only.

- MEASURED, 7:05 PM MT: `make.py hud --text-scale all` on the final tool and the kit's real pieces: 150 PASS,
  0 MISS, exit 0. The 50 pictures and 14 boards in `out/hud/` are from that run and are the HUD's set.
- MEASURED, 7:21 PM MT, after the library change of 7:19 PM (RULINGS-G2 G2R-5 to G2R-7):
  `make.py hud --no-render --text-scale all` PASS at the three text sizes, exit 0; the fit check exit 0, 50 files,
  0 misses; 0 of 50 layouts at 100% changed. No second picture run was made (the lead agreed, 7:23 PM MT).
- 125% and 150% layouts not compared before and after the library change of 7:19 PM; the code path uses none of the
  changed parts.

## 10. Added 10:23 PM MT, Mon Nov 30, 2026: two lists for a run panel (G2R-13 Part 1 point 35)

- `hud.hud(S, st)` gives the same list in the same order as before, and two more fields, each back to front:
  `.under` (what lies under a run panel's dim layer) and `.over` (what stands above it). Together they are the
  list's elements. A caller that adds the whole list sees no change.
- `.over`: experience bar, level plate, seal, level word, health bar and numerals, clock, gold, kills, the slots,
  and with a boss its name plate, bar and tags. `.under`: the field with its hit numbers, the edge markers, the
  stick, the Pause box.
- PROPOSAL, not ruled (`out/hud/look/OPEN.md` line 8): the experience bar and the boss bar count as readouts.
- MEASURED 10:22 PM MT: `make.py hud --no-render --text-scale all` exit 0; fit check exit 0; 50 of 50 layout
  files byte for byte as before the change.
- STATED: the sizes in sections above (words 14, 18, 25; clock 22, 28, 40; slots 24, 24, 42, 62) fall with
  G2R-13 Part 1 point 2 and will be replaced after the library's stamp. Until then the code still builds them.

## 11. The Part 2 build (added Dec 1, 1:30 AM MT)

`dk/hud.py` is rebuilt to RULINGS-G2 Part 2: SHARED L2 as amended by P2-15, S5, N2, P2-1, P2-8, P2-30, P2-38,
P2-44, hud 9, correction 14 (a). Where this section and sections 1 to 10 differ, this section stands. Every call
of sections 1 to 10 still works; the boxes moved.

### 11.1 New state keys

| key | values | what it does |
|---|---|---|
| `run_panel` | `None`, `'level_up'`, `'head'` | What is not drawn while a run panel is open. `'level_up'`: the upright phone loses kills, both slot rows and the boss's block (correction 14 (a)); on the sideways phone nothing of the HUD is drawn, `.over` is empty and `.under` is the field alone, no Pause box (P2-38); the iPad and the computer keep all. `'head'` (a panel with a head plate: chest, evolution, fusion, the choice): the sideways phone loses the clock and the boss's plate, bar and tags (P2-1); the other shapes keep all (P2-2 is not ruled). |
| `hide` | a tuple of `'clock'`, `'boss'`, `'kills'`, `'slots'` | Leaves those pieces out on any shape, on top of `run_panel`. For P2-2: a writer whose head collides with the boss's block on the upright phone passes `hide=('boss',)` and says so. |

`hud.hidden(S, state)` gives the set that is left out (`{'all'}` under the sideways Level up).

Added Dec 1, 3:09 PM MT (P2C-165 (c), a PROPOSAL of Project Planner; nothing above is changed): the build is shown
once under a hand. Where a hand draws the build strip, the HUD's two slot rows are not drawn, on the iPad and the
computer as on the upright phone: the hand's writer passes `hide=('slots',)` there with `run_panel='level_up'`. Where
no strip is drawn (the iPad at 125% and 150%) the slot rows stay, since they are then the only place the build is
seen. The Banish prompt stands over the same hand and follows it. `run_panel='level_up'` alone still keeps the slots
on the iPad and the computer: the HUD does not know whether a strip is drawn.

### 11.2 New fixture

`'deep'`: the boss's block at its deepest on the upright phone (P2-2): the Runner `Gold-Thief on a Sand Strider`
(the catalogue's longest boss name, two lines at `value` in the plate), its bar, the escape bar and the word
Escaping. Clock, level, health, gold and kills as fixture C. Every lord's name holds on one line (MEASURED: the
longest, `The Winter Sovereign`, 163.2 pt in a room of 175).

### 11.3 New rooms and calls

| name | what |
|---|---|
| `rooms()['level_row']` | The level row as L2 rules it (level, health, clock, gold; on the wide shapes kills too). Its foot is the row's foot (upright phone y 103). The seal and the clock stand over that foot by 4 and 4.5 pt. |
| `rooms()['stays']` | All that the upright Level up leaves drawn: experience bar, seal, level row, clock, Pause box (upright phone y 60 to 108). |
| `rooms()['boss_zone']` | Where the boss's block may stand: top edge fixed, foot at the rider's top. Upright phone: right of the slots (x 178 to 377) from y 131. Wide shapes: centred on the clock, from under it, as wide as the slots leave. |
| `rooms()['boss_name']`, `['boss_bar']`, `['boss_band']`, `['under_bar']`, `['boss']` | The block's boxes for the state's boss, from `screens.boss_bar.block(S, zone, boss)` once it is there; until then this module's stand-in block. With no boss: a lord with a one-line name. |
| `hud.block(S, boss)` | The same five boxes as a dict (`name`, `bar`, `band`, `under`, `all`). |
| `hud.deepest_boss(S)` | The box of the deepest block on the shape. |
| `hud.health_plate(S, state, x, y, width=None)` | The health bar with its numerals as a piece of its own at the HUD's size; `.b` is its box. `hud.health_plate_size(S)` gives (width, height): 65.5 by 21, 130 by 21, 200 by 36, 300 by 52. |
| `hud.role(S, what)` | The library role of a HUD word on the shape: `word`, `plus`, `value`, `clock`, `boss_name`. |
| `hud.slot_size(S)` | The HUD's slot: 24, 28, 44, 72 (P2-8). |

`rooms()` and `hud()` give the same boxes at every Text size: nothing in the HUD grows.

### 11.4 The boxes at 100% (MEASURED from `hud.geo(S)`, 1:30 AM MT)

| piece | upright phone | sideways phone | iPad | computer |
|---|---|---|---|---|
| experience bar | 16, 60, 309 by 10 | 59, 12, 678 by 10 | 10, 32, 932 by 14 | 20, 12, 1880 by 16 |
| level row | y 82 to 103 | y 26 to 47 | y 50 to 86 | y 53 to 105 |
| seal | 16, 78, 29 | 59, 22, 29 | 10, 43, 50 | 20, 43, 72 |
| level plate | x 30.5 to 122 | x 73.5 to 185 | x 35 to 190 | x 56 to 279 |
| health (seen) | x 122 to 187.5 | x 185 to 315 | x 190 to 390 | x 279 to 579 |
| clock | 191.5, 77.5, 61 by 30 | 393.5, 21.5, 65 by 30 | 458, 43, 108.5 by 50 | 886, 44.5, 148.5 by 69 |
| gold | x 256.5 to 325 | x 536 to 632.5 | x 621 to 777.5 | x 1324 to 1561 |
| kills | x 256.5 to 325, y 105 to 126 | x 640.5 to 737 | x 785.5 to 942 | x 1572 to 1809 |
| slots | 16, 117, 154 by 51 | 59, 59, 180.5 by 59.5 | 10, 101, 281.5 by 93.5 | 20, 126, 462 by 153 |
| boss zone | 178, 131, 199 wide | 247.5, 53.5, 357 wide | 299.5, 95, 425 wide | 493, 116.5, 934 wide |
| Pause box | 329, 60, 48 | 745, 12, 48 | 950, 37, 64 | 1825, 61, 76 |

### 11.5 What stands in (each marked `STAND-IN` in `dk/hud.py`)

1. The clock's dark plate, until the outlined numeral style is in `styles.json`.
2. The slot's size is typed in `dk/hud.py` until the library names it.
3. On the iPad and the computer the level line is whole in `small`; the ruled `value` for its numeral needs a way
   to set two sizes in one keyed line, or a key for the numeral.
4. The upright phone's row is laid for L2's longest values (`Level 99`, `+9`, `200 / 200`, `99,999`). The plan's
   placeholder table still holds `Level 199`, `+99`, `9,999 / 9,999`, `9,999,999`, so the lint with `--longest`
   counts three misses there until the table or `strings.PENDING_PH` follows L2.
5. This module's own boss block, until `screens/boss_bar.py` has `block()`.

## 12. After the library's early release (added Dec 1, 1:45 AM MT; nothing above is changed)

Where this section and section 11 differ, this section stands.

- The clock is bare: `head` size in the tool's style `hud_clock_outline` (`styles.json`, since 1:27 AM). No plate.
  The outline's room is 0.1 of the type size round the numerals, so the clock's box is 1 to 2 wider on the wide
  shapes than 11.4 says: sideways 393, 21.5, 66 by 30; iPad 457, 43, 109.5 by 50; computer 885, 44.5, 150.5 by 69.
  The upright box did not move (191.5, 77.5, 61 by 30). STAND-IN 1 of 11.5 is cured.
- The slot is the library's `S.hud_slot` (24, 28, 44, 72). STAND-IN 2 of 11.5 is cured.
- The boss's block is `screens/boss_bar.block(S, zone, boss)` (live since 1:33 AM). `hud.block()`,
  `hud.deepest_boss()`, `hud.rooms()` and the drawing pass it the true shape (its Text size): the boss writer holds
  the name and the tags still and lets `{boss} got away.` grow. STAND-IN 5 of 11.5 is cured; this module's own
  block stays as a fallback that is not drawn.
- MEASURED with the boss writer's block at 100%: the block's foot for fixture C is y 200 upright, 120.5 sideways,
  199 iPad, 260 computer; at its deepest (`hud.deepest_boss(S)`) y 219.5 upright, the same as C on the other three.
  These replace the feet in 11.4.
- The boss dict has a new key `dread` (default False): a Dread of another kind, such as a Dread Runner. The `deep`
  fixture is kind `runner` with `dread: True`.
- STAND-INs 3 and 4 of 11.5 stand as written.

## 13. After PART2-CORRECTIONS-1, P2C-23 (added Dec 1, 2:06 AM MT; nothing above is changed)

Where this section and sections 11 and 12 differ, this section stands. Calls, keys and room names are as before.

- Longest values on every shape: `Level 99`, `200 / 200`, gold `99,999`, kills `99,999`, `+9` (P2C-23 (a)). Typed
  in `dk/hud.py` (STAND-IN 4) until `strings.PENDING_PH` holds them per key (P2C-24).
- The count of level-ups waiting stands on the seal's face, centred, `fine` Bold, gold. The level plate ends after
  `Level 99` on every shape. STAND-IN 6: no outline on the gold count until the tool has that style.
- The clock: `name_l` (21) on the upright phone with 8 pt of air on each side; `head` on the other three. The
  outline's room is 0.06 of the type size.
- The health bar: 83.5 on the upright phone (what the row leaves, 90 at the most; pads 4), 108, 170, 260 on the
  others. `hud.health_plate_size(S)`: 83.5 by 21, 108 by 21, 170 by 36, 260 by 52.
- The experience bar is 17 high on the iPad and 27 on the computer (10 on both phones). On the iPad the level row,
  the slots and the boss's zone stand 3 pt lower than in 11.4.
- MEASURED boxes at 100% (x, y, width, height):

| Box | Upright | Sideways | iPad | Computer |
| --- | --- | --- | --- | --- |
| Experience bar | 16, 60, 309, 10 | 59, 12, 678, 10 | 10, 32, 932, 17 | 20, 12, 1880, 27 |
| Seal | 16, 78, 29, 29 | 59, 22, 29, 29 | 10, 46, 50, 50 | 20, 43, 72, 72 |
| Level plate | 30.5, 82, 74, 21 | 73.5, 26, 78.5, 21 | 35, 53, 111.5, 36 | 56, 53, 161, 52 |
| Health | 104.5, 82, 83.5, 21 | 152, 26, 108, 21 | 146.5, 53, 170, 36 | 217, 53, 260, 52 |
| Clock | 196, 79, 52.5, 27 | 394, 21.5, 64, 30 | 459, 46, 106.5, 50 | 887, 44.5, 146.5, 69 |
| Gold | 256.5, 82, 68.5, 21 | 574, 26, 77.5, 21 | 682, 53, 126, 36 | 1419, 53, 189.5, 52 |
| Kills | 256.5, 105, 68.5, 21 | 659.5, 26, 77.5, 21 | 816, 53, 126, 36 | 1619.5, 53, 189.5, 52 |
| Slots | 16, 117, 154, 51 | 59, 59, 180.5, 59.5 | 10, 104, 281.5, 93.5 | 20, 126, 462, 153 |
| Boss zone, from | 178, 131, 199 wide | 247.5, 53.5, 357 wide | 299.5, 98, 425 wide | 493, 116.5, 934 wide |

- The boss's block is the boss writer's: ask `hud.rooms(S, st)['boss']` and `hud.deepest_boss(S)` for its foot;
  the feet written in 11.4 and 12 no longer hold.

## 14. After PART2-CORRECTIONS-2, P2C-39 (added Dec 1, 2:39 AM MT; nothing above is changed)

Where this section and section 13 differ, this section stands. Calls, keys and room names are as before.

- The longest values are read from `strings.longest` (held per key in `strings.KEY_LONGEST` since 2:25 AM, P2C-24).
  Nothing is typed in `dk/hud.py`: STAND-IN 4 is cured.
- Upright phone, the level row (P2C-39 (a), (b)): a word or a number keeps 8 pt from its plate's end, an icon 6;
  the health bar gives the room. MEASURED boxes at 100% (x, y, width, height): level plate 30.5, 82, 78, 21;
  health 108.5, 82, 73.5, 21; clock 190, 79, 52.5, 27; gold 250.5, 82, 74.5, 21; kills 250.5, 105, 74.5, 21.
  `hud.health_plate_size(S)` on the upright phone: 73.5 by 21. Every other box of section 13 stands.
- Every shape (P2C-39 (c)): in the gold and kills pills the number starts right after its icon (3, 3, 5, 7.5 pt
  after it); the air stands at the pill's end. No box moved on the sideways phone, the iPad or the computer.
- STAND-IN 3 stands: the library's `w.line2` (2:29 AM) carries two sizes, but the text file has no key for the
  word `Level` alone. STAND-IN 6 stands (P2C-39 (e)).
- `run_panel: 'level_up'` is also what P2C-40 asks for the Evolve or Fuse choice: on the upright phone kills,
  slots and the boss's block are not drawn; on the sideways phone nothing of the HUD is drawn.

## 15. After P2C-46 (added Dec 1, 3:22 AM MT; nothing above is changed)

Where this section and sections 13 and 14 differ, this section stands. Calls, keys and room names are as before.

- The level line is one line in one size on every shape: `small` Bold (14) on the phones, `body` Bold (20, 30) on
  the iPad and the computer. STAND-IN 3 is closed (P2C-46 (a)); no split line, no new key.
- Sideways phone, iPad, computer: in the gold and kills pills the number stands a quarter of the pill's height
  after its icon (5.5, 9, 13) and the icon is as high as the pill's inside (18.5, 31.5, 45). The upright phone
  keeps 3 and 14.5.
- MEASURED boxes at 100% that moved (x, y, width, height); every other box of sections 13 and 14 stands:

| Box | Sideways | iPad | Computer |
| --- | --- | --- | --- |
| Level plate | 73.5, 26, 78.5, 21 (as before) | 35, 53, 119, 36 | 56, 53, 176, 52 |
| Health | 152, 26, 108, 21 (as before) | 154, 53, 170, 36 | 232, 53, 260, 52 |
| Gold | 561, 26, 84, 21 | 661, 53, 136.5, 36 | 1391, 53, 203.5, 52 |
| Kills | 653, 26, 84, 21 | 805.5, 53, 136.5, 36 | 1605.5, 53, 203.5, 52 |

- Not moved: the experience bar, the seal, the clock, the slots, the boss's zone, `stays`, `top`, the Pause box,
  `hud.health_plate_size(S)`, and every box on the upright phone.
- A sixth digit (past `99,999`) steps to `fine` Bold in the game (P2C-23 (a), P2C-46 (g)); no layout shows it.

## 16. STAND-IN 6 cured (added Dec 1, 3:44 AM MT; nothing above is changed)

- The count of level-ups waiting on the seal (`+9` at the longest) is now in the tool's style
  `hud_count_outline` (flat gold, dark outline; STATED live in styles.json since 3:35 AM by the compose tool
  builder). Its role (`fine`), its box (the seal) and its key are as before. No STAND-IN stands in `dk/hud.py`.
- No box, call, key or room name moved. Nothing for a neighbour to change.
- MEASURED 3:43 AM: tool exit 0 at 100, 125, 150%; fit check PASS; `--longest` 0 misses in 58 files at each size.

## 17. After P2C-58 (added Dec 1, 3:59 AM MT; nothing above is changed)

- The health numerals are in the tool's cream outlined style (`hud_clock_outline`) on all four shapes, in the
  HUD and in `hud.health_plate(S, st, x, y)`. Same role, same box, same key. Why: on the painted red of the fill
  (#e00c08, P2C-47 (f)) plain cream numerals read 4.22 to 1 on the phones, under the floor's 4.5 (MEASURED by
  the evolve, lessons and chest writers in renders after 3:39 AM).
- No box, call, key or room name moved. A neighbour renders again to pass; it changes nothing of its own.
- MEASURED 3:54 AM and again 3:59 AM: tool exit 0, fit check PASS, `--longest` 0 misses in 58 files (100, 125,
  150% at 3:54 AM; 100% at 3:59 AM). Contrast in a render: see `out/hud/look/DIFF.md` once the pictures are made.

## 18. `hide=('all',)` (added Dec 1, 4:20 AM MT; nothing above is changed)

- `hud.hud(S, dict(..., hide=('all',)))` draws nothing of the HUD on any shape and at any Text size: `.over` is
  empty, `.under` is the field alone, no Pause box. `.rooms` is as ever. Asked by the Level up writer for
  P2C-56 (e) (the upright hand that has risen to the design box's top).
- It gives what `run_panel: 'level_up'` gives on the sideways phone, on every shape. It can stand beside
  `run_panel`.
- MEASURED 4:19 AM: on the four shapes at 100% and 150%, `.over` 0 elements, `.under` 1 (the field); tool exit
  0, fit check PASS, `--longest` 0 misses in 58 files at 100, 125, 150%. No picture of mine shows it.

## 19. The slot and its rank marks are the library's (added Dec 1, 10:12 AM MT; nothing above is changed)

- `dk/hud.py` now calls `w.slot(S, box, art, rank=rank, name=name, hud=True)` (the library's fifth and sixth
  stamps; P2C-57, P2C-67 (f)). `hud._pips` is gone. The five rank marks are the slot's children, named
  `<slot name> rank pip N`. The slot's piece is `w.kit_piece('slot.hud')`, today the panels' `slot`.
- MEASURED 10:11 AM: every drawn piece of the 58 layouts stands where it stood before the change (3,994 pieces
  compared by place, size, part and state); tool exit 0, fit check PASS, `--longest` 0 misses in 58 files at
  100, 125, 150%.

## 20. Part B, the kit switch (added Dec 1, 1:17 PM MT; nothing above is changed)

Built on the kit as loaded at 11:50 AM MT (STATED, `parts/parts.json`). No key of the state, no fixture and no
room's name changes. What a screen over the HUD may see:

- **The pills are narrower on the three wide shapes.** The coin and the skull are as high as the plain pill's
  inside (P2C-46 (e); MEASURED on `pill.dark.plain`: 54 of its 72 px, 0.75), 16, 27, 39 where they were 18.5,
  31.5, 45. So `rooms()['gold']` and `rooms()['kills']` are 81.5, 132 and 197.5 wide (were 84, 136.5, 203.5):
  gold x 566 to 647.5, 670 to 802, 1403 to 1600.5; kills x 655.5 to 737, 810 to 942, 1611.5 to 1809. The kills
  pill's right end, the level row, the clock, the slots, the boss's zone and every room of the upright phone
  stand where they stood.
- **The pieces.** The level plate is `plate.level` (its take by drawn height, P2C-130 (g)); the pills are
  `w.pill_plate(S, h, plain=True)` (`pill.dark.plain`, P2C-41 (e)); the seal is `w.seal(S, box, star=False)` and,
  where no level-up waits, the pale star `w.kit_piece('seal.star.pale')` named `level seal star`; with a count
  the wax is plain (P2C-23 (b)). `slot.hud` has not landed: `w.slot(hud=True)` still draws `slot`.
- **The join (hud 9).** The health track and the level plate both end in a point. The track now starts
  `_up(rh * (16 / 58 + 71 / 130))` left of the plate's tip (17.5, 17.5, 30, 43), so its left point lies under
  the plate's body. `rooms()['health']` and `health_plate_size(S)` are as before; the fill is laid from the
  bar's seen left end to the well's right tip, so a full bar is full to its point.
- **`health_plate(S, st, x, y)` alone** (the Level up's rail): the same box; the track's left point is seen
  there, since no plate lies on it.
- **The sparks** are as wide as `timer.flourish`'s own proportion gives (`w.part_size`): 24 by 12, 40.5 by 20,
  55.5 by 27.5 (were 19, 32, 44 wide). They still stand S.gap from the clock.
- **The chest's edge marker** is the kit's `marker.chest` laid whole: 52 by 30, 45 by 26, 67.5 by 39 pt, 97 by
  56 px; flipped for the left edge and turned (`rotate` 270 or 90) for the top and the bottom; the chest art in
  its body; no arrow. The elite's and the boss's markers are as they were.
- **Names.** The field's three notes now end `art owed: the field` (P2C-147 (p)).
- **The layouts' `proposals`** list what still stands (screens/hud.py): the damage numbers, the field, the
  chest marker's size, the elite's and boss's markers, the pins.
- MEASURED 1:17 PM MT: tool exit 0, fit check PASS, `--longest` 0 misses in 58 files at 100, 125, 150%. No picture is
  made in Part B's first half; the pins (`over_field`, `pin`) go into the layouts in the second half.

## 21. Part B, second half: the pins, a final form in a slot, the build shown once (added Dec 1, 3:09 PM MT; nothing above is changed but the one paragraph added under 11.1)

- **The pins (P2C-141 (e), P2C-151 (c)).** Every top-level piece `hud.hud()` returns carries `"pin"`, so every
  layout that lays the HUD has the HUD's pins with no code of its own. A piece that comes with a pin keeps it (the
  boss writer pins its own block). The field group keeps `bleed` and has no pin: it is the ground.

| piece | `pin` |
|---|---|
| experience bar | `span_top` |
| health bar and numerals, level plate, seal, star or count, level line | `top_left` |
| the two slot rows (slot, READY frame, star) | `top_left` |
| clock and its two sparks | `top` |
| gold and kills pills (plate, icon, number) | `top_right` |
| Pause box | `top_right` |
| the boss's block | upright phone `top_left`; sideways phone, iPad, computer `top` |
| an edge marker | the middle of its edge: `left`, `right`, `top`, `bottom` |
| the fixed stick | upright phone `bottom`; sideways phone and iPad `bottom_left` |
| the floating stick | `bottom_left` |

- **`hud.pins(S)`** gives the same table by room (`xp`, `level`, `health`, `slots`, `clock`, `gold`, `kills`,
  `pause`, `boss`, `stick`, `stick_floating`, `marker` by side). A screen that places a piece of its own from one
  of the HUD's rooms gives it that room's pin, so the two keep their places by each other in any window.
- **`over_field`.** This module writes pins alone. A layout that lies over the field writes
  `lay['over_field'] = True` on what its `Screen.layout()` returns (screens/hud.py does).
- **A final form in a slot (P2C-166 (b)).** An item of `weapons` whose rank is `None`, for example
  `('evolved_morning_star_of_ruin', None)`, is a final form: the slot shows its own icon, no rank marks, and never
  the READY frame or star, whatever `ready` holds. The slot's size and place do not change. What says "final"
  beyond the icon is not painted: a STAND-IN until the PAINT order of P2C-166 (d) lands.
- **The moment that shows it (P2C-166 (e)).** `hud_longest_values`: weapon slot 3 holds the Morning Star of Ruin
  beside the Greatsword at rank 3 and the Knight's Lance at rank 5, READY. No moment is added, no box moves.
- **The build shown once (P2C-165 (c)).** The paragraph added under 11.1.

## 22. After the window views (added Dec 1, 4:58 PM MT; nothing above is changed)

- **The pins are proved.** 36 window pictures (five moments on each shape's two windows, drawn 4:47 to 4:51 PM MT
  on the compose tool's release 3): every pinned piece stands where its pin says, inside the real safe box, on no
  piece of another pin. The numbers are in `out/hud/look/RULES.md`, Arrangement.
- **The experience bar's fill names no box** (`_span_fill`, 4:33 PM MT). A `span_top` bar grows with the window;
  a fill with `well` written at the design width stops the window view on a window of another width. The tool
  gives the fill its track's whole box, so the picture in the design window is the same. A module that lays a bar
  of its own with a span pin does the same: leave `box` out of the `well` fill. A module that takes the HUD's
  pieces from `hud.hud()` needs no line of its own.
- **A final form in a slot, P2C-179 (4:16 PM MT).** The slot's rim is the gold of `card.frame.evolved`: a kit
  piece asked of the reference chat (to load as `slot.hud.final`). Until it lands the form of section 21 stands
  in: the ordinary slot, the final form's own icon, no rank marks. This completes the last sentence of section
  21's point on the final form. `READY` does not change; no box moves.

## 23. Kit load 2 and the boss's name plate (added Dec 1, 5:57 PM MT; nothing above is changed)

- **`slot.hud` is drawn.** Since the library's twenty-first stamp (5:35 PM MT, STATED by the library builder) the
  HUD's slot is the kit's `slot.hud`, a fixed piece, through `w.slot(..., hud=True)`. No call changes and no box
  moves; the part's name in the layout does. The slot of section 20 is no longer a stand-in. The gold-rim slot of
  a final form (`slot.hud.final`, section 22) is still owed.
- **The boss's block reaches lower where the name takes two lines.** The boss writer draws the name plate as
  `plate.boss_name` since 5:47 PM MT (STATED by the boss writer); its studs take room from the name, and the
  longest name now takes two lines on every shape. MEASURED by me at 5:57 PM MT, the same at the three Text sizes:
  `hud.deepest_boss(S)` ends at y 228 on the upright phone, 145.5 on the sideways phone, 236.5 on the iPad and
  313.5 px on the computer (228, 126, 210 and 272.5 before, STATED by the boss writer). Fixture C's block ends at
  y 200, 120.5, 202 and 260. A head or a panel laid under the boss's block asks `hud.deepest_boss(S)` or
  `hud.rooms(S, st)['boss']` again; a number typed from the old feet is stale.
- **What an overlay may leave out (P2C-188 (b), 5:23 PM MT).** The clock, the boss's block, the kills and the
  slots: the four names `hide` takes, and it gains no other. The level with the health, and the gold, are never
  left out for an overlay: the overlay keeps clear of them. `hide=('all',)` (P2C-56 (e)) and the sideways Level
  up (P2-38) leave all of the HUD out and are older rulings; which governs there is asked of the lead in
  `close/READING.md` (b). Nothing in the module changes until it is ruled.
- **Added 7:13 PM MT: the upright phone's deepest block ends at y 247.5, not 228.** The boss writer's
  `boss_bar.deepest()` grew at 6:59 PM MT (STATED by the boss writer: with `plate.boss_name` the lord
  `The Winter Sovereign` takes two lines on the upright phone). MEASURED by me at 7:12 PM MT:
  `hud.deepest_boss(S)` ends at y 247.5 on the upright phone, 145.5 on the sideways phone, 236.5 on the iPad and
  313.5 px on the computer, the same at the three Text sizes. Fixture C's block is as written above.
- **Added 7:42 PM MT: kit load 3 and the library's twenty-second stamp.** `_slot` passes `final=rank is None`
  to `w.slot(..., hud=True)` since 7:31 PM MT (`STAMP-22.md`, the HUD's line; P2C-190 (h)): a slot that holds a
  final form is drawn as `slot.hud.final`. No box moves and no name a caller uses changes. `dk/hud.py` md5
  c3d29f99b118908fa65e4a1278c2bc73, `screens/hud.py` cc4887c3663e7513f06a8ec58c1a854c. MEASURED by me at 7:31 PM MT:
  `hud.deepest_boss(S)` now ends at y 239.5 on the upright phone, 140.5 on the sideways phone, 258 on the iPad and
  307 px on the computer, the same at the three Text sizes (the Dread frame lies higher on its bar since the
  stamp, STATED in `STAMP-22.md`). Fixture C's block ends at 200, 120.5, 202 and 260.
- **Added 8:57 PM MT: the ready frame's body is centred on its slot.** One line of section 8 is replaced by this:
  the frame's box is no longer square. The kit's `frame.ready` is a canvas of 352 by 346 px whose double frame
  runs x 0 to 328 and y 28 to 346 (MEASURED by me at 8:44 PM MT); the rest is the reach of the piece's own small
  star. `_slot` now centres that body on the slot; the body stands out of the slot by what the square box
  stood out before (1 pt on the phones, 2 on the iPad, 3 px on the computer); the box follows the canvas: on weapon
  slot 2 it is [41, 114, 27.5, 27] on the upright phone, [88.5, 56, 32, 31.5] on the sideways phone,
  [55.5, 98.5, 51.5, 50.5] on the iPad and [95, 117.5, 83.5, 82] on the computer. Near the design box's edge the
  whole piece is drawn smaller, never cut. The element names `... ready frame` and `... ready star` are as before
  and the star's box is as before. No name a caller uses changes and no other box moves. `dk/hud.py` md5
  6d62a16fe6400e6eaff029d5aed5d534, `screens/hud.py` cc4887c3663e7513f06a8ec58c1a854c.
- **Added 9:19 PM MT: the ready star lies on the piece's own star.** One clause of the line above is replaced by
  this: the star's box moved. By the lead's word of 9:12 PM MT the five-pointed star keeps its side (3/8 of the
  slot) and is laid so that it hides the small star the kit's frame carries (centre x 312, y 41 px on the canvas,
  MEASURED by me at 9:16 PM MT): its box is centred there, then moved down by 0.07 of its side, on the half point
  (`_READY_SPARK`). On weapon slot 2 the star's box is [61, 113, 9, 9] on the upright phone,
  [111.5, 55, 10.5, 10.5] on the sideways phone, [93, 97, 16.5, 16.5] on the iPad and [155.5, 115.5, 27, 27] on
  the computer. Its right point reaches 2 pt, 2 pt, 4.5 pt and 6.5 px past the next slot's left edge. The element's
  name is as before; no name a caller uses changes and no other box moves. `dk/hud.py` md5
  0211f71bdfe2d38cfd1d6b8b16e68cbd, `screens/hud.py` cc4887c3663e7513f06a8ec58c1a854c.
- **Added 2:17 AM MT, Wed Dec 2: the ready frame and the ready star lie on whole points.** The boxes in the two lines
  above are replaced by these; the rule of both lines stands (the frame's body centred on the slot, the star on
  the piece's own star). MEASURED by me in round 3's pictures on the four shapes, 2:05 to 2:08 AM MT: the tool's
  browser draws a picture's box on whole points, each edge to the nearest whole point and a half upward, so a
  box on a half point is drawn up to 0.6 pt from where it is laid; on the upright phone the dark rim of the
  piece's own star showed left of the five-pointed star. Frame and star are now reckoned from the slot as it is
  drawn and laid on whole points; the star's side is 3/8 of the slot cut down to a whole point (9 pt, 10 pt, 16 pt,
  27 px). On weapon slot 2 the frame is [41, 114, 28, 28] on the upright phone, [89, 56, 32, 31] on the sideways
  phone, [56, 98, 52, 51] on the iPad and [95, 117, 84, 83] on the computer; the star is [61, 113, 9, 9],
  [112, 55, 10, 10], [94, 97, 16, 16] and [156, 115, 27, 27]. The star's right point reaches 2 pt, 2 pt, 5 pt and
  7 px past the next slot's left edge. The element names are as before, `_READY_PX` and `_READY_SPARK` keep
  their names and values, no name a caller uses changes and no other box moves. `dk/hud.py` md5
  604c09234ec3ac2d18e8500fecb0b9d9, `screens/hud.py` cc4887c3663e7513f06a8ec58c1a854c.
- **Added 3:00 AM MT, Wed Dec 2: the slot gaps are whole points on the sideways phone and the iPad.** By the lead's word
  of 2:57 AM MT (a PROPOSAL of Project Planner, it goes into P2C-194: like pictures in a row with gaps under 4 pt
  stand on whole points with whole gaps, since a browser draws every box on whole points). The gap between slots is
  2 pt on the sideways phone (2.5 before) and 4 pt on the iPad (3.5 before); the gap between the two rows is 4 pt
  and 6 pt (3.5 and 5.5 before). The upright phone (2 and 3 pt) and the computer (6 and 9 px) keep theirs. Every
  slot now stands on whole points on the four shapes. What moved in `rooms()`, on these two shapes only, MEASURED
  by me at 3:00 AM MT: `slots` is [59, 59, 178, 60] on the sideways phone (180.5 by 59.5 before) and
  [10, 104, 284, 94] on the iPad (281.5 by 93.5 before); `top` is 0.5 pt taller (107 and 166 high) and `field` begins
  0.5 pt lower (y 119 and 198); `boss_zone`, `warning` and `caption` begin at x 245 and are 362 wide on the
  sideways phone (247.5, 357 before) and begin at x 302 and are 420 wide on the iPad (299.5, 425 before), their y
  and height as before. The boss's block does not move and `deepest_boss(S)` is as before. On weapon slot 2 the
  frame and the star are [88, 56, 32, 31] and [111, 55, 10, 10] on the sideways phone (1 pt left of the line
  above, with the slot, now [89, 59, 28, 28]); on the iPad they stand as in the line above, [56, 98, 52, 51] and
  [94, 97, 16, 16], on the slot now [58, 104, 44, 44]. The star's right point reaches 2 pt, 2 pt, 4 pt and 7 px
  past the next slot's left edge. `dk/hud.py` md5 07dd23a6a263f718ff87218ea592490c, `screens/hud.py`
  cc4887c3663e7513f06a8ec58c1a854c. Counted without render at 2:59 AM MT: 58 layouts, 0 misses at each size.
