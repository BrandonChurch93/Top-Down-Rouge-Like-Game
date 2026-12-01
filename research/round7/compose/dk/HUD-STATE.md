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
