#!/usr/bin/env python3
"""mk_own4.py : round 4's own lines for the twenty writers -> own_lines.json (the lead writes them; edit here, run again)."""
import json
L = {}
L['hud'] = ("HUD. `w.ready_frame` follows `hud._slot` in stamp 24: say in your ready line that `dk/hud.py`, the library and the Level up draw one READY slot "
  "(the frame's box and the star's centre the same in all three). Your slot gaps stand whole. The rank marks in `w.slot` (I): see the list above. "
  "`slot.hud.final` is now the draft take of 440 by 440 px (42 layouts hold it): on the farm's pictures look at the rim at 72 px on the computer and at 83.5 pt on the phones.")
L['level_up'] = ("Level up. A is in if the list above says so: pass `name=` to `w.choice_pane` and `w.choice_pane_h` and count the pane at 125% and 150% on the sideways phone; "
  "if A is left out the pane stands as drawn and is your known item. F (`name_w`) and G (a two line name's air): if in, your own reckoning comes out. "
  "`button.tool.spent` is opaque from release 6 (36 of your layouts hold it, the row only). The badges 2 pt under the lesson plate on the upright phone's first hand at 125% and 150%: cured, or named in `round 4 read`.")
L['chest'] = ("Chest. `button.tool.spent` is opaque from release 6 (`face` #211F1B, `face_alpha` 1; 24 of your layouts hold it): your own backing comes out, as ruled at 3:06 AM MT. "
  "The panel hugs its lines where nothing scrolls, and a lone card takes its own lines: say both hold by your count. The HUD's slot gaps moved `slots`, `caption` and `field` by up to 2.5 pt on the sideways phone and the iPad: read it in the count.")
L['evolve'] = ("Evolve. `Take` / `ranks instead.` (`run.chest.not_now_helper`, 5 texts at 150%) is not turned and is a known item of yours, with this cure in words: a pairing of the last two words that leaves the text's first word alone is not taken, and the two lines break evenly (`Take ranks` / `instead.`). "
  "Do not cure it by hand. The READY frame is the library's now: count again and say that your 28 by 28 stands. The HUD's slot gaps moved `evolve_fuse_choice` by up to 2.5 pt.")
L['boss'] = ("Boss. Release 6 holds the ramp `bar.fill.steel` (cut to the well of its track): bind it for the Dread bar's steel and take out your own gradient. Its colours are yours of today, by PROPOSAL, and it is a stand-in until the kit holds a steel fill. "
  "Lay `bar.boss.dread.floor` (a stand-in, a draft take). The HUD writer's zone edge moved by 2.5 pt. The text tools keep a hyphened word of a name whole: `run.boss.escaped` now reads `Dread` / `Gold-Thief on` / `a Sand Strider` / `got away.` (2 texts at 150%). It stands; cure nothing by hand. "
  "Your iPad ladder step (0.87) stands as built.")
L['lessons'] = ("Lessons. E (the stud's air, the common part): check `teach_captions/teach_first_chest_summary_upright_phone` in your count; as first built it stopped one layout of `land_rules`, as rebuilt it stops none. "
  "`run.teach.first_chest` is marked in the pair: where four lines are open (your `lines=3` over 100%) it gives `Skip the show` / `any time.` / `The reward` / `is the same.`; count the plate at 125% and 150%, and where four do not hold the three stand. "
  "The found banner's picture rule stands as taken at 3:13 AM MT (`found_banner.py` 0ca908f1); I look at the iPad at 100% and 150% and both phones at 150%. The HUD's slot gaps moved `found_banner`, `teach_captions` and `land_rules` by up to 2.5 pt.")
L['pause'] = ("Pause. B (the label rule at the resting foot) takes `Damage` over `dealt` on the iPad at 150%: check it. C: your own brought places come out, with a count. "
  "The panel 880 px wide and 25 px lower on the computer, End run's opener `LEAVE`, and `under=` and `opener=` on the three prompts stand as built. `restart_confirm` stands on the HUD: its slots moved by up to 2.5 pt.")
L['results'] = ("Results. Point 2 of my 2:57 AM MT mail is reversed, by sight (the common part): a stacked row's name whole over its hidden figure stands at a foot. B still takes a name of two lines, so `Knight's` no longer stands alone: check `defeat_standard_sideways_phone` and `defeat_weapon_revealed_sideways_phone` at 125%. "
  "Item 11 gives the run's total its own bound (`run.hud.gold`): say whether six whole rows return on the iPad at 125%. The quarter is not taken, as ruled. `revive_prompt` stands on the HUD: its slots moved by up to 2.5 pt.")
L['title'] = ("Title. `panel.gold` is now the draft take of 1283 by 861 px with stretched rails (177 layouts hold it across the modules; a stand-in): the library's stop line (a child's box on a rivet's box) is your test in the count for the Resume card. "
  "N (the divider at its box's length, T6): see the list above; if left out it is your known item. Your rulings of 2:57 AM MT stand as built: the name plate flips under its tile, the panel inside `S.page`, captions in `body` Bold, the card on its own words, `VIEW VICTORY` at the column's width.")
L['world_map'] = ("World map. `plaque.land` is the picture of main at 4dae2c7e from release 6 (row 0 cleared; 78 layouts hold it across the modules). Nothing to build. In `round 4 read`, say in one line whether the plaque's top edge reads clean on the four shapes. `EVEN_LINES` stands.")
L['land_view'] = ("Land view. The text tools keep a hyphened word of a name whole: `menu.land.boss_row` now reads `Dread` / `Siege-Breaker Ogre` (25 texts under that key across the three sizes, by the builder's count on round 3). It stands and is no fault: a first word over a whole name reads as a rank over a name. Cure nothing by hand; if a line then misses its room, tell me. "
  "Your rule rows (equal parts, each keeping its diamond and half its air) and the three tails at 150% stand. `plaque.land` is the new picture.")
L['loadout'] = ("Loadout. C is in if the list above says so: your `bring()` comes out, with the count of layouts that move against your own. B takes `Coiled`: check it. "
  "The iPad at 150% in one column (the preview 292.5 by 200.5) and the preview's 13.5 pt over `RIDE OUT` stand as built. Where stamp 24's `cap()` lays `cap.trigger.wide` under LT and RT, it is a stand-in (a draft take).")
L['stable'] = ("Stable. D (the square tick badge, at most 0.3 of the tile's width, in the top right corner on the rim): if in, check the rider's head and plume on `horse_cloth` on the four shapes; it is a stand-in, since the kit owes a square tick badge without rivets. "
  "C: your `place()` comes out, with a count. The iPad stall: the name's step is off everywhere, as ruled at 4:17 AM MT. The iPad layouts where the stacked form leaves the mount smaller than his plate stand as built and are one known item, with cure 2 as its cure in words.")
L['upgrades'] = ("Upgrades. C: a brought place takes the foot's test; check the iPad 125% sliver of `CHEST REDRAW` and the sideways `REVIVE`. B: a head is one label, whole or none. Your own places come out, with a count.")
L['store'] = ("Store. J (a prompt's title never smaller than its body): see the list above; if left out it is your known item 4, with the cure in words as ruled. `new_badge` on the sideways phone at 150% is a known item. "
  "B binds the end stop too: say that the tail of 35 clears it. Your `store.py` of 3:05 AM MT stands.")
L['codex'] = ("Codex. B takes `Gargoyle` alone at the foot (`codex_bestiary/land_filter_selected_computer`): check it. The pair gives a deed's task line the deed's own target (`strings.key_longest()`): count the Achievements with it. "
  "The text tools keep a hyphened word of a name whole: `menu.codex.attack_name` now reads `Judgement` / `Halberd-Cross` (14 texts). It stands; cure nothing by hand. K (the chips' cue) and L (the bar's 2 px rim): see the list above; left out, they are known items. "
  "I look at `list_scrolled_sideways_phone` at 150% and at the pane's foot.")
L['settings'] = ("Settings. B takes `Right-stick` and `Reduce` at the foot; C takes your brought places: check both and take out your own. `Screen` / `shake` stands.")
L['saves'] = ("Saves. H (the banner's buttons under its words on the upright phone): if in, `Take over` stands under the words at 100%; check it at the three sizes. O (legend casing, the head rule on `unreadable_sideways_phone_t125`, the prompt ring): see the list above; left out, they are known items. "
  "Where stamp 24's `cap()` lays `cap.trigger.wide` under LT and RT in `remap_keys`, it is a stand-in (a draft take). `remap_keys.py` c4b29970 stands.")
L['ending'] = ("Ending. The Credits head drops its rule (`rule=False`) and the well keeps both flourishes: say it is built. M (the swatch's stat wrap): see the list above; left out, it is a known item of `kit_swatch`, which is a kit sheet and no screen of the game.")
L['packs'] = ("Packs. B is the cure of F4: your `foot_parts()` comes out, with the count of the 13 `pack_page` layouts on the sideways phone at 125%; the `NOT SOLVED` sentences go where it holds. "
  "Q2 as built (`packs.py` b73584cd) and the Store's legend rule stand. `panel.gold` on `packs_second_tab` is the draft take. E as first built stopped 9 layouts of `pack_page`; as rebuilt it stops none: say which of them carry `STUD AIR`.")
import os; json.dump(L, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'own_lines.json'), 'w'), indent=1, ensure_ascii=False)
print(len(L), 'writers;', sum(len(v) for v in L.values()), 'chars; longest', max((len(v), k) for k, v in L.items()))
import re
for k, v in L.items():
    if re.search(r'[—–]', v): print('DASH in', k)
