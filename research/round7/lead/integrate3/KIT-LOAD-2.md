# Kit load 2: landings 12 and 13 into the live parts

From Project Planner (`/root`), 4:23 PM MT, Tue Dec 1, 2026 (clock read). For `compose_tool_builder` and `layout_library_builder`; the writers named below read their own lines. The first switch's record is `SWITCH-STEPS.md` in this folder; the same order holds: the tool's parts first, then the library's stamp, then the module lines, in one announced minute.

## What landed (STATED by the reference chat, Mail 18, 4:17 PM MT; the two commits MEASURED by me in the clone)

Main is 22e6f41f91f18db7ca32f2760d45e3d6a4f83b32 (landing 13; its parent ba2cdf23 is landing 12). Parts data revision 14: 170 redraw rows. All nine entries of P2C-131 (a) are now painted:

| P2C-131 (a) | kit piece | picture under `references/kit/parts/redraw/` | px | the name the tool and the modules wait for |
|---|---|---|---|---|
| 1 | `icon.achievement/<id>`, nine | `icon.achievement.<id>.png` | 228 by 228 | `icon.achievement.<id>` (ids: dawnbringer, rider_of_every_beast, unbroken_oath, forge_master, bound_in_union, unscathed, all_six_ablaze, slayer_of_hosts, keeper_of_the_bestiary) |
| 2 | `icon.element/<name>`, six | `icon.element.<name>.png` | 186 by 186 | `icon.element.<name>` (storm, steel, frost, holy, blight, fire) |
| 3 | `slot.hud/slot` | `slot.hud.slot.png` | 220 by 220 | `slot.hud` |
| 4 | `bar.boss/dread` | `bar.boss.dread.png` (take 3, one frame) | 1875 by 152 | `bar.boss.dread` |
| 5 | `plate/boss_name` | `plate.boss_name.png` (take 2) | 1809 by 159 | `plate.boss_name` |
| 6 | `ribbon/card` | `ribbon.card.png` (take 2; the cutter's status is fault) | 555 by 108 | `ribbon.card` |
| 7 | `flourish/rule` | `flourish.rule.png` (take 2) | 1185 by 72 | `flourish.rule` |
| 8 | `toggle.track/off` | `toggle.track.off.png` | 273 by 117 | `toggle.track.off` |
| 9 | `icon.lesson.mouse/lit`, `/unlit` | `icon.lesson.mouse.lit.png`, `.unlit.png` | 78 by 114 | `icon.lesson.mouse_hold` (lit), `icon.lesson.mouse` (unlit) |

And `panel.parchment.ornament.corner.png` is 216 by 162 px at its old path (it was 72 by 54).

## MEASURED by me, 4:19 to 4:21 PM MT

- The kit clone `/home/user/workspace/tdr_r6` stands at 22e6f41f since 4:18:40 PM MT (it stood at c521c4be). Outside `references/kit/parts` the two landings only add files.
- Live `parts/parts.json` (md5 915df41f476effe81af229e51f41e067, 219 ids) names each picture where it lies in the clone. One picture it names changed under it at 4:18:40 PM: the ornament. A piece is drawn into its box (`compose.py` line 967: width, height, `object-fit:contain`), and 72:54 is 216:162, so a picture drawn since then holds the larger file in the same box; the row's `size` still reads [72, 54] until the load. No other live row's picture changed.
- The live loader on the new kit, into a scratch folder: `nice python3 -B load_kit.py /home/user/workspace/tdr_r6/references/kit/parts --table redraw_parts --to /tmp/lead_view/l13/parts --report /tmp/lead_view/l13/LOAD-L13.md`: exit 1 after 40 s. 170 pieces; 162 loaded (0 passed, 17 fault, 145 not judged); 8 with no part (`icon.achievement/dawnbringer`, `/unscathed`, and the six `icon.element`); 16 made from the kit's own row, of which 13 are new and stand under names no layout asks for: `plate`, `flourish`, `ribbon`, `slot.hud.slot`, `icon.lesson.mouse.lit`, `icon.lesson.mouse.unlit` and seven emblems with a dot where the id has an underscore (`icon.achievement.unbroken.oath`).
- That scratch `parts.json` (232 ids) against the live one, the load's own time set aside: no id leaves; three ids change:
  - `bar.boss.dread`: a plate (caps [102, 102], well [22, 23, 22, 24], the band picture of 689 by 188) becomes the template's frame (`redraw/bar.boss.dread.png`, 1875 by 152, slice 42 px on four sides, slice_pt 6, band 14, floor_inset_pt 2.4, inner_shadow_pt 5.4; no caps, no well, no clear_from).
  - `panel.parchment.ornament`: `size` [72, 54] to [216, 162].
  - `toggle.track.off`: the stand-in made by the load gives way to `redraw/toggle.track.off.png`, the same canvas.
- The template's rows of the 21 names hold `to_come` and nothing else; `dk/widgets.py` `KIT_OWED` holds `'slot.hud': 'slot'` and `'ribbon.card': None`; `screens/boss_bar.py` line 63 `NAME_PART = 'plate.pointed'`; `screens/teach_captions.py` line 38 names the two mouse parts; `screens/credits.py` lines 96 to 108 and `screens/codex_achievements.py` `_emblem` hold their stand-ins.

## Decided (PROPOSAL of Project Planner)

- All nine are drawn once loaded, the ribbon too. Its row reads fault by the cutter's own bar (`T4: greater than 3.0 dE in actual LONG run.`), and the blind reading JR19 says the join does not show (no, no, no). A status of fault has not kept a piece out of the screens so far (16 are drawn); my eye on the composed card at the iPad's and the computer's size decides whether the iron badge comes back, and I look as soon as a picture exists.
- `bar.boss.dread` is drawn as the frame the template's row describes, round the bar alone, on all four shapes (P2C-131 (a) 4).
- `slot.hud` is the HUD's slot wherever `w.slot(hud=True)` draws one: the HUD, the hand's build strip, the Pause's Build rows. `slot` stays the panels'.

## The tool builder's part (after release 3 is live and its proofs are through)

1. `parts.template.json`: a row for each of the 21 names so that the load needs no `--map` line and gives each its kind: the fifteen icons and the two mouse pictures as fixed pieces; `slot.hud` as the library needs it (ask the library builder: a fixed piece, or a frame with `slot`'s floor and shadow); `plate.boss_name` with its ends fixed through the stud and the middle stretching; `ribbon.card` with its notched ends fixed; `flourish.rule` with its middle fixed and the line each side stretching (P2C-131 (a) 5, 6, 7 give the measures as ordered; the kit's own `slices_b1` on each row decides). The three older parts made from the kit's own row are not asked about here.
2. A scratch load, proven against the live `parts.json`: what must show is the three changes above, the 21 names in, `to_come.json` empty or gone, and nothing else moved. Say which of my figures above your load does not repeat.
3. The move-in and the way back as two scripts, as on Dec 1 at 11:50 AM: nothing live changes until the last step; `parts.json` goes in last, in one step.
4. Mail me the minute you can hold, and what you need from the library builder first.

## The library builder's part

1. On a copy, with the tool builder's scratch parts (`DK_PARTS`): `KIT_OWED['slot.hud']`, `KIT_OWED['ribbon.card']`, the element mark in `medallion.element` wherever the library draws an element's two letters today, and whatever `dk/hud.py` line 41 says of the slot.
2. The whole count without pictures at the three Text sizes on the four shapes, with the new parts: the MISS lines whole, and every box that moves against the live layouts. The Dread bar's frame is the one that can move boxes: say what the Boss's rows read.
3. The stamp (the twenty-first) at the minute, after the tool builder's parts.

## The module lines (each writer's own; put in after the library's stamp, not before)

- Boss: `NAME_PART = 'plate.boss_name'`, and its stand-in note leaves.
- Lessons: the mouse's stand-in note leaves; the two names are already the module's.
- Ending: the credits' rule draws `flourish.rule`.
- Codex: `_emblem` draws `icon.achievement.<id>`; the placeholder leaves.
- Settings, HUD, Level up, Chest, Pause, Evolve: no line; the part or the library's hook brings it.

## The minute

I name it to every writer when both builders say they hold. A render under way at the minute counts for neither kit and is run again. Until then the queue runs on the live parts.
