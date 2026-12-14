# pipeline/compose/: the build's own composed files (every one NOT APPROVED)

Lent to screens_helper_2 (G2) by the lead (mail of Dec 3, 2026, 6:11 AM MT). The manager's BUILD-27 rules the
place: nothing is laid, changed, moved or removed under `research/`. The planning's composer
(`research/round7/compose/`) is run where it stands and writes nothing there; what the build lays goes here.

The word: a composed file of `research/round7/compose/layouts/` is "the planning's one". A file here is the
build's own: Brandon has not seen it, and it carries `not_approved` in its name.

| Here | Holds |
| --- | --- |
| `lay.py` | The one command. It puts the composer on the path (no bytecode written), lays the moments of `moments/<screen>.py` over the planning's module by import, and writes `layouts/<screen>/`. The painted art is the planning's own library, `research/round7/compose/art/artlib.py` (on main since 5e88c7a7): each piece is cut out of the repo's git objects at the revision the index names. The picture cache `dk/art.py` would write beside the composer goes to `--cache`, a folder outside the repo (default `/tmp/dk-compose-cache/real`); the layout names each picture `art/cache/<id>.webp` all the same. `--prove` rebuilds the planning's moments and compares each file with `origin/main`'s, byte for byte. `--tool <copy> --render <folder>`, both outside the repo, draws the pictures (the copy holds `art/`). |
| `moments/<screen>.py` | The build's moments of a screen: `more(mod)` gives the list; `build(mod, S, m)`, where it stands, lays a moment the planning's module has no state for, by the library's own parts. The planning's `screens/<screen>.py` stays byte-equal to main. |
| `layouts/<screen>/` | Every new composed file, `<moment>_<shape>[_t125 or _t150].json`, the moment's id holding `not_approved`. No file here stands over one of the planning's. |

    python3 -B pipeline/compose/lay.py title --prove      # the gate: the planning's files rebuild equal
    python3 -B pipeline/compose/lay.py title              # lay the build's moments, lint them

Needs Python 3 with Pillow, numpy and scipy (the art library's), `references/kit/` and
`research/round7/compose/art/` checked out, and `origin/main` fetched for `--prove`. In a partial clone git
fetches each source picture as the library asks for it, by its path. A screen is laid here only after `--prove`
says 0 differ for it. After a run `git status` shows nothing of `research/`.

The stand-in art library (`standin/`, COMPOSER 1 to 3) is gone: it stood until the planning's `art/` landed, and
every screen it carried rebuilds equal with the real one (the table below).

## The gate with the real art (MEASURED Dec 3, 2026, main 5e88c7a7)

`python3 -B pipeline/compose/lay.py <screen> --prove`, three Text sizes, four shapes: the planning's moments
rebuilt here and each file compared with `origin/main:research/round7/compose/layouts/<screen>/`.

| screen (module) | the planning's files | byte-equal | equal but for the root of a path | differ |
| --- | --- | --- | --- | --- |
| title | 84 | 84 | 0 | 0 |
| main_menu | 219 | 207 | 12 | 0 |
| loadout | 57 | 21 | 36 | 0 |
| stable | 108 | 84 | 24 | 0 |
| outfitter | 99 | 75 | 24 | 0 |
| store | 182 | 182 | 0 | 0 |
| codex_armoury | 66 | 66 | 0 | 0 |
| codex_bestiary | 108 | 108 | 0 | 0 |
| settings | 302 | 302 | 0 | 0 |
| packs | 84 | 84 | 0 | 0 |
| pack_page | 168 | 168 | 0 | 0 |
| save_notices | 84 | 60 | 24 | 0 |
| import_save | 72 | 48 | 24 | 0 |
| delete_save | 24 | 0 | 24 | 0 |
| all 14 | 1657 | 1489 | 168 | 0 |

Run again (MEASURED Dec 3, 2026, 9:08 PM MT, with `lay.py` as it stands on `agent/screens-2` 7ffd3689 against
`origin/main` 55509eee, the composer a copy of main's outside the repo): the 13 screens other than `title`,
one at a time. Each gives the row above again: 1573 files, 1405 byte-equal, 168 equal but for the root of a
path, 0 differ, 0 not on origin/main; every run exits 0. This is the run COMPOSER 5 left NOT DONE (O410).

"Equal but for the root of a path": the module names a picture from the planning machine's root
(`/home/user/workspace/tdr_r6/`, `/home/user/workspace/r6_drafts/` or `/home/user/workspace/tdr/`) and main's file names the same picture
from the repo root; nothing else differs (main_menu: the seal's `icon` of the 12 `view_victory_*`; loadout,
stable, outfitter, save_notices, import_save, delete_save: the `ref` line). UNKNOWN: by what step the planning's files took the repo-root form.

The cache: the 14 runs wrote 328 pictures to `/tmp/dk-compose-cache/real`; by sha256 328 are equal to
`research/round7/compose/art/CACHE-SHA256.txt` (807 listed), 0 differ, 0 are not listed there. The other 479
listed pictures are of screens not run here.

## The gate over the other 35 modules (MEASURED Dec 3, 2026; counts only, no screen of these is laid here)

The same command, one module at a time, on main 5e88c7a7's composer (`research/round7/compose` is the same
tree on main 7fcf9876 but for the 36 record paths of `art/`, STATED by the lead's T29 mail). `boss_warning`
and `land_rules` were run again after two cures of `lay.py` (a third root of the planning machine,
`/home/user/workspace/tdr/`; a cache picture opened by the name `dk.art.path` returns).

| module | the planning's files | byte-equal | equal but for the root of a path | differ |
| --- | --- | --- | --- | --- |
| abandon_confirm | 36 | 36 | 0 | 0 |
| app_icon | 3 | 3 | 0 | 0 |
| banish_confirm | 24 | 12 | 12 | 0 |
| boss_bar | 168 | 48 | 120 | 0 |
| boss_warning | 72 | 60 | 12 | 0 |
| buy_confirm | 84 | 84 | 0 | 0 |
| campaign_ending | 12 | 12 | 0 | 0 |
| chest | 180 | 168 | 12 | 0 |
| codex_achievements | 42 | 42 | 0 | 0 |
| controller_lost | 24 | 24 | 0 | 0 |
| credits | 48 | 48 | 0 | 0 |
| defeat | 69 | 69 | 0 | 0 |
| end_run_confirm | 12 | 12 | 0 | 0 |
| evolution | 60 | 0 | 60 | 0 |
| evolve_fuse_choice | 60 | 24 | 36 | 0 |
| found_banner | 12 | 12 | 0 | 0 |
| fusion | 48 | 0 | 48 | 0 |
| hud | 174 | 150 | 24 | 0 |
| kit_swatch | 3 | 3 | 0 | 0 |
| land_rules | 84 | 84 | 0 | 0 |
| land_view | 142 | 142 | 0 | 0 |
| leave_prompt | 24 | 24 | 0 | 0 |
| level_up | 228 | 168 | 60 | 0 |
| mount_won | 48 | 24 | 24 | 0 |
| pause | 53 | 53 | 0 | 0 |
| post_revive | 12 | 12 | 0 | 0 |
| refund_confirm | 24 | 24 | 0 | 0 |
| remap_keys | 54 | 54 | 0 | 0 |
| restart_confirm | 24 | 24 | 0 | 0 |
| resume_panel | 66 | 66 | 0 | 0 |
| revive_prompt | 12 | 12 | 0 | 0 |
| teach_captions | 96 | 96 | 0 | 0 |
| upgrades | 108 | 108 | 0 | 0 |
| victory | 72 | 72 | 0 | 0 |
| world_map | 78 | 54 | 24 | 0 |
| all 35 | 2256 | 1824 | 432 | 0 |

`land_view`, measured again Dec 3, 2026 against origin/main 3717e06c (the module mended on main, `screens/land_view.py`),
with a copy of the composer whose every file equals main's by hash: 142 files, 142 byte-equal, 0 differ, exit 0
(the prove began 2:43 PM MT, READ from the output folder's file time). The row above is that count. The other rows
and the two sums below are the measure of the earlier main and were not run again: on that main `land_view` was
82 equal and 60 differ, in each the `ref` line alone (the module named `/tmp/land_view_ref/UI71-3_m1_c.webp`, main's
files `references/drafts/round-6/clean/...`).

Both gates together, on the earlier main: 49 modules, 3913 files rebuilt, 3253 byte-equal, 600 equal but for the
root of a path, 60 differ (the `ref` line of `land_view`, since mended: see above), 0 not on origin/main.

The cache after all 49: 368 pictures in `/tmp/dk-compose-cache/real`; by sha256 368 are equal to
`research/round7/compose/art/CACHE-SHA256.txt` (807 listed), 0 differ, 0 are not listed there.

## What the build has laid (every file NOT APPROVED)

| screen | moment | files | for |
| --- | --- | --- | --- |
| main_menu | `cannot_save_not_approved`, `cannot_save_saved_not_approved`, `other_tab_not_approved` | 36 | O88: the storage banner; the other tab's banner over the early menu, read-only, LEVEL SELECT in its iron face |
| main_menu | `cannot_save_tooltip_not_approved`, `cannot_save_tooltip_codex_not_approved`, `other_tab_tooltip_not_approved`, `other_tab_tooltip_codex_not_approved` | 48 | A lock tooltip beside a banner (the lead's mail of Dec 3, 7:50 AM MT). MEASURED on all 48: the tooltip (the notice of P2C-147 (g) on the upright phone) covers no control and not the banner. On the upright phone, in 10 of 12 files, the notice laps the foot of the rider's box by 6.5 to 31 pt of 204.5 (the banner takes the page's top, the rider stands lower); the planning's two tooltips do not on that shape and do on the sideways phone |
| main_menu | `cannot_save_view_victory_not_approved`, `other_tab_view_victory_not_approved` | 24 | View victory beside a banner. Under the other tab's banner it is laid in rule DR's state by the library's own button (PICK, H6 and F6: seeing the reveal through changes the profile, which a read-only tab cannot write) |
| main_menu | `view_victory_not_approved` | 12 | The planning's `view_victory` laid again in its own state: equal to it file for file but for the icon of View victory, named by the kit's row `seal` (lay.py `_name_rows`) and not by the path `references/kit/parts/redraw/seal.seal.png`, which the game does not hold, and for the moment's name. PICK of the lead (10:41 AM MT, Dec 3, 2026): the game shows this copy in the planning's place; the planning's 12 stay byte for byte |
| main_menu | `early_new_not_approved`, `tooltip_new_not_approved`, `tooltip_codex_new_not_approved`, `cannot_save_new_not_approved`, `cannot_save_tooltip_new_not_approved`, `cannot_save_tooltip_codex_new_not_approved` | 72 | O2418 (LEAD-RULINGS.md LR430 (2), (3); SCREENS-menus.md l.113): the menu with no ride saved and no presentation owed while the Store holds a new thing: the menu alone and each lock tip, under no banner and under the storage banner, each its twin with the gold NEW across STORE's top edge and the room the module keeps over the doors' row for it (`badge_room`). The view is the module's own `early` told `new`, handed to it for the build (moments/main_menu.py `build`). MEASURED on all 72 against their twins: the pair `door STORE with its badge` and `NEW badge` are the only names more, none less; on the computer and the iPad STORE's row stands lower by the badge's rise, on the upright phone UPGRADES stands higher by it, on the sideways phone nothing moves. None under the other tab's banner: the module lays no NEW on a STORE that cannot be opened. |
| title | `returning_other_tab_not_approved`, `returning_cannot_save_not_approved`, `first_ride_other_tab_not_approved` | 36 | O88: the other-tab notice, the storage notice; the other tab's banner on a first launch, RIDE disabled (H6) |
| stable | `stall_turned_not_approved` | 12 | O76: the placeholder `TURNED` in the mount's own box |
| outfitter | `look_turned_not_approved` | 12 | O76: the library's `on_plinth(owed='TURNED')`, the form of the Store's `preview_turned` |
| mount_won | `war_wolf_not_approved`, `aurochs_not_approved`, `sabre_cat_not_approved`, `war_bear_not_approved` | 48 | The four mounts the planning's list composes no reveal for (it lays the Giant Boar, the Gryphon, the White Hart and the Wingless Drake as `longest_name`): the module's own build with each mount's id, nothing wrapped. Both pictures are the module's stand-ins; the reveal paintings are owed |
| upgrades | `single_owned_not_approved`, `single_none_bought_not_approved`, `short_none_bought_not_approved` | 36 | Three states of an account the planning's list composes no file for, each laid by the module from its own state, nothing wrapped: a single purchase owned and picked (no plate, `Owned` in BUY's place, N11); nothing bought and a single purchase picked; a new profile (wallet 0, nothing bought, the first kind picked). `No upgrades to refund.` stands in 16 of the 24 files of the last two: the module lays it where its window has the room (not on the computer at 100%, not on the sideways phone), as in the planning's own `refund_none` |
| store | `<tab>_item_short_gold_not_approved` and `<tab>_item_owned_not_approved` for weapons, dyes, banners, card_frames, horse_cloth; the same two for `weapons_found_none` and `new_badge`; `dyes_item_achievement_locked_not_approved` | 180 | The forms without BUY that the planning's list composes on the Armour tab alone (`item_short_gold`, `item_owned`, `item_achievement_locked`), laid on the other five tabs with each tab's own composed thing, and on the Weapons tab's two other moments in their own state. The saves are copies of the planning's with the one field the form needs (wallet 0; the thing bought; the achievement at 0), added to the module's SAVES by name. On the sideways phone at 150% the dye's achievement reason takes the preview's room (the module's own rule, store.py l.59): that one file holds no plinth |
| buy_confirm | `look_dyes_not_approved`, `look_banners_not_approved`, `look_card_frames_not_approved`, `look_horse_cloth_not_approved` | 48 | The planning's `look` (a look bought on the Armour tab) over each other tab of looks: the state of `look` with the parent that tab's own moment of the Store (`tab_<name>`) and the thing it has picked. Without them the prompt for a dye, a banner, a card frame or a horse cloth stands over the Armour tab's stock |
| outfitter | `locked_look_lord_not_approved` | 9 | The planning's `locked_look_lord` (a look under a lord not beaten: the lord's line and the place's line in the foot bar, M50), which the list lays for the upright phone only, in the other three windows (computer, iPad, sideways phone), in the same state. Without it those windows have `locked_look`, whose foot holds one line: the lord and not the place |
| stable | `locked_mount_stepper_not_approved`, `earned_mount_stepper_not_approved`, `mutation_preview_stepper_not_approved` | 36 | The cloth's stepper (M64: two cloths owned) beside a mount under its lord, a mount won and not ridden, and a line previewed: each of those moments of the list with the `cloths` of the module's own fixture `horse_cloth_stepper`. Without them the stepper stands only beside the mount ridden with no line previewed; elsewhere the row is the fact row and the cloth cannot be changed |
| remap_keys | each of the planning's nine moments as `<moment>_not_approved`: `list`, `capture`, `capture_pad`, `swap`, `after_reset`, `key_caps`, `controller_caps`, `controller_caps_playstation`, `controller_caps_nintendo` | 54 | Remap keys on the two phones, where the planning laid none (GAME-PLAN-settings.md l.55: the row that opens the view is shown by what is attached, not by the shape). The sideways phone: the module's own build; with a controller the read-only row `Button prompts` stands on the tabs' line at its right (MEASURED on the module's build: the list's window was 54 pt at 100% and 17 at 150%, a row 56). The upright phone: this build's own (`moments/remap_keys.py` `upright()`), Settings' form there: one tall panel with Back in its head, a plate per action, each slot on its own line under the action's name with its column word at the left (the word over its slot at 150%); the controller's one slot beside the name, under it at 150%. FINDING for the composer's owner: in 323 pt the tab widget lays KEYBOARD and CONTROLLER unequal (the rivets' reach beside a label) and the composer's test asks them equal (16 beside a label); this build changes neither and takes the tabs 2 pt in at each side, where both read the row alike. The triggers' caps (LT, RT and the other families' names) wear the kit's wide plate `cap.trigger.wide` at every Text size, as on the computer and the iPad; the library's `cap()` names the piece `cap.trigger` on the phones at 100%, where the word holds in it, and the game holds no painting of the piece (`wide_caps()`; the screens agent's finding O844, the lead's yes of Dec 3, 2026, 8:26 PM MT): 8 files, 2 names each, no box moved |
| remap_keys | `list_tabs_not_approved`, `controller_caps_alone_not_approved`, `controller_caps_playstation_alone_not_approved`, `controller_caps_nintendo_alone_not_approved` | 48 | O2640, by what is attached (GAME-PLAN-settings.md l.309: "with one of the two the view holds that one list and no tabs, with both the two tabs"): the planning's `list` is the keyboard's list with no tab and its controller lists all bear the tabs, so a keyboard beside a controller had no way to the controller's list and a controller alone showed a tab that leads nowhere. `list_tabs` is the keyboard's list with the two tabs; `<controller list>_alone` is that list with no tab and a legend without the tab-turn caps. Four shapes, three Text sizes. The sideways phone with both: the tabs stand on the column heads' line, as wide as the controller's, and the list keeps two rows. CURE in the same build (4 files of `<controller list>_not_approved` at 125% on the sideways phone): the read-only row `Button prompts` lapped the well, because the library builds a 125% file's 100% twin inside the same run and the tabs' line kept one plan for both; the plan is now kept by Text size (`sideways_pad()`) |
| settings | `group_controls_computer_not_approved` | 6 | The Controls group on the two phones with a keyboard attached: the four touch stick rows, then REMAP KEYS (the phone's twin of `group_controls_computer`; l.55) |
| settings | `group_controls_touch_remap_not_approved` | 9 | The Controls group on the three touch shapes with a controller attached and the row shown (l.55: "or a controller, while the controller list of Section 4 stays"): the four touch stick rows, the four controller rows, REMAP KEYS. The planning's `group_controls_touch` holds the eight and not the row |
| settings | `group_controls_keys_only_not_approved` | 3 | O2919: the Controls group on the computer with a pointer and a keyboard and no controller attached (l.51 to l.54: "Shown while a controller is attached (LR394)"): Mouse control, Hold click to steer, REMAP KEYS, and none of the controller's four rows. The planning's `group_controls_computer` lays the computer with a controller, so no file of the computer lacked the four. A touch shape with nothing attached needs none of the build's: the planning's `controls_touch_only` holds it |
| settings | `focus_group_tab_forced_zero_not_approved`, `focus_rail_and_row_forced_zero_not_approved` | 18 | The two controller moments of Display with Reduce motion on, on the three touch shapes (the lead's mail of Dec 3, 2026, stamped 2:45 PM MT): the list over the key legend with the forced row of Screen shake, `0 (Reduce Motion)` (l.93). `slider_forced_zero` holds the forced row in the list of `group_display`, which is another list there |
| teach_captions | `teach_ride_keys_not_approved`, `teach_ride_controller_not_approved`, `teach_ride_mouse_hold_not_approved`, `teach_ride_mouse_point_not_approved` | 33 | O83 (15 files): Hold to ride with the icon of the device last used on the shapes the planning's list does not lay that icon on (R8: the device last used, not the shape): the W A S D caps on the three touch shapes (a keyboard attached; 9), the left stick on the iPad and the upright phone (the list lays it on the sideways phone and the computer; 6). The module's own build in its own state with `device` named, nothing wrapped. NOT LAID: the touch's ring on the computer, which the library refuses (`dk/shapes.py` `using()`: "the computer has no touch (LR-K4 (1))"). O3191 (18 files, Dec 11, 2026; the lead's ruling sa104 (2): the mouse form of the lesson shows where a pointer is attached and Mouse control is Steer, not by the shape): the planning's `teach_ride_mouse_hold` (the mouse with its left button lit, `Hold to ride`) and `teach_ride_mouse_point` (the unlit mouse, `Point to ride`), which the list lays on the computer alone, on the iPad, the sideways phone and the upright phone, each in the listed moment's own state (`mouse`). PICK: the state names `device='keys'` there too, so each file differs from `teach_ride_keys_not_approved` of its shape by the icon and the words alone (MEASURED: no other line); undo: drop it in `moments/teach_captions.py` (`MOUSE_AS`) and lay again |
| banish_confirm | `banish_carried_not_approved`, `banish_new_not_approved` | 24 | O1887, the key caps of the Banish prompt (the lead's ruling of Dec 6, 2026, 10:23 PM MT, after SCREENS-run.md l.1050 and l.1051): on the computer and the iPad each of the two buttons holds two caps as its children at its trailing end, `CANCEL cap keys` (`key.wide`, Esc), `CANCEL cap pad` (`cap.round`, B), `BANISH cap keys` (`key.wide`, Enter), `BANISH cap pad` (`cap.round`, A); the app's binder shows one of a button's two by `hidden` alone. The planning's plates hold no word beside a cap at any step, so the library plans the prompt again with each plate's ends grown by its widest cap and the small room, and the prompt is asked one step of the library's own ladder wider until the pair stands side by side (LR354): the words keep their sizes, the panel is wider and lower. A button whose cap the sample shows (the computer's CANCEL) keeps the cap's room by its `pad`; the others keep their word in the middle. The two phones are the planning's layout under the build's name (by the finger no cap). |
| land_view | `level_open_found_not_approved`, `level_cleared_found_not_approved` | 24 | O2011, the found weapon's row of the level panel on a level that is open or cleared (the lead's ruling of Dec 8, 2026, 5:56 AM MT; game-plan/GAME-PLAN-text.md l.430: the row "on every level that holds one"). The planning's list lays the row under a lock only (`level_locked`) and on a save that has revealed its weapons (`found_mark_revealed`, not carried). `moments/land_view.py` asks the module for the panel of save A's first level that holds a weapon, once open and once cleared, the weapon not revealed: the row with the find hint and the dark shape, START under it; the cleared one holds Cleared over the row and, the level having one, FEATURED EVENT under it. The lane of each file is save A's own, element for element the lane of `level_locked` (the level panel alone is given a save that stands further on: `build()` wraps `mod.level_panel` and nothing else), because the game's binder lays one lane for every file and a lane composed for another level to win shows another fog. A fixture of the layout: no checked save shows such a panel over such a lane. The row once the weapon is revealed (`menu.land.found_named`, the weapon's own icon, LR418) is NOT laid: the lead's word, the hint only now. MEASURED Dec 8, 2026: `lay.py land_view --prove` 142 equal, 0 differ (main 6315bbcc, before the lay); `lay.py land_view` exit 0, 24 files, its lint PASS. |
| level_up | `<hand>_keys_not_approved` and `<hand>_pad_not_approved` for the eight hands the game carries (`hand_standard`, `hand_pick_banish`, `hand_pick_hold`, `hand_held_card`, `hand_tools_used_up`, `hand_fallback_only`, `hand_short_two_items_heal`, `hand_short_one_item_heal_gold`) | 192 | O3150 (fault 47), the caps of the hand by the device last used (LR402: on every shape): each hand laid whole by the planning's module with the one word `device` of its state, on the four shapes at the three sizes. A keys file holds `key cap 1`, `2`, `3` on the cards a key can pick and `tool <tool> cap R`, `H`, `B`, `S`; a pad file `tool <tool> cap X`, `LB`, `Y`, `RB` and no cap on a card. MEASURED: the elements of `hand_standard_pad_not_approved` are the planning's `hand_focus_first_card` on 12 of 12 files, of `hand_standard_keys_not_approved` on the iPad the planning's `hand_key_caps` on 3 of 3, and of the 24 keys files of the computer the planning's own hands; the four tools stand at one box in all eight hands of a shape, size and device (24 of 24) |
| settings | `<moment>_keys_not_approved` and `<moment>_pad_not_approved` for the 23 moments of the planning the game carries on a touch shape and lays under a device, the four of this table's rows above and the five Save forms of the row O2812 (`pipeline/compose/moments/settings.py`, section 3; the twins are its section 4) (a moment whose state is that device already has no twin of it; `controls_touch_only` has none, touch alone being attached; `group_controls_touch` has none, holding no REMAP KEYS, the row l.55 shows while a keyboard or a controller is attached) | 450 | O3150 (fault 47), Settings on the three touch shapes by the device last used: the whole moment laid with the key legend at its foot (`cap Q`, `cap E`, `cap Esc`; `cap LB`, `cap RB`, `cap B`; on the upright phone at 125% and 150% the legend stands on two lines, `key legend 1` and `key legend 2`, as the planning's does), the list over it laid shorter. 243 keys files and 207 pad files (378 before the join with the seventh's line of Dec 11, 2026; 72 more for the five Save forms, and the two twins of `save_export_done` on the sideways phone at 150% now stand with the list at the page's own place, 23.5, by the build() of section 3, as every form of the build's with Export's tip does). NOT LAID of the five Save forms: `save_no_run_read_only` on the upright phone (the same word of the module at 150%), and `save_cannot_save_export_done` and `save_no_run_cannot_save_export_done` on the sideways phone at every Text size (with the legend at the foot build() finds "no place of the list at which Export is whole in view and the tip lies on it alone"; a twin of a form with the tip comes out of build() or is not laid). NOT LAID of the planning's, 6 files: `save_read_only` on the upright phone under either device, where at 150% the planning's module stops ("a fact row's value "Dusk Knight is open in another tab" has a word wider than its 132 pt at text size 1.5": under a device the Save status block is 299 pt wide at 125%, 311 pt in the planning's file) and the game carries a moment at every Text size of a shape or at none (tests/ui/carry.test.ts); owed to the planning's module. The computer is not laid: its legend stands at one box in every moment of a size |
| stable | `new_mount_not_approved`, `new_neighbours_not_approved`, `new_run_not_approved` | 27 | O2722, piece B (the lead's rulings of Dec 13, 2026, g2s229a to g2s235a; game-plan/rulings/LR511.md (17)(ae), (14)(m)): the gold NEW in a room of its own over the tile of a mount that is new, flush with the tile's right rim, as the library draws it. One new mount (Save B's Giant Boar), 12 files; two new neighbours, 12 files (a fixture of three mounts owned): on the computer at Text size 150% THE LAYOUT GIVES, the gap between the two grows until their tags stand clear by the least clearance of the other eleven files, and the row's tiles stand narrower for it; the longest run, eight new neighbours, on the computer alone, 3 files (a fixture of nine owned): at 150% the tiles stand at their floor, the row runs out to the least gap from the page's rim and the gaps of the run take alike what is left (`moments/stable.py` `fresh`, `give`, `least`; PICK O2722-3 to O2722-7 there). The samples of the law of `src/ui/binders/g2/stable-tag.ts`, held equal by `tests/ui/binders/stable-tag.test.ts` |
| resume_panel | `tile_name_plate_clear_not_approved` | 3 | O3845 (the lead's g2s254a of Dec 13, 2026): the planning's `tile_name` on the sideways phone at the three Text sizes with ONE rule more: the plate of the tile's name stands clear of the lines of the saved run and of the head's word. It is laid as the library lays it, over the tile and then under; where it meets one of them it is slid at that height to the nearer end of what it meets, kept only if it keeps its size, meets nothing and the pointer stays at the tile's middle; where no place holds the build stops (PICK O3845-1 in `moments/resume_panel.py`; game-plan/SCREENS-menus.md l.545 is silent). MEASURED on the three files: the plate under its tile, its left edge at the right end of the first line; against the planning's file of the same size three values differ: the plate's x, the pointer's x, the file's title. It stands IN PLACE of the planning's `tile_name` in those three windows (`inPlace` of src/ui/layouts/CARRY.json; carried by src/ui/carry-screen.mjs, the list src/ui/carry/resume_panel.json names the three `notApproved` and `inPlaceOf`); the gate's row of resume_panel above stays as measured, since `--prove` reads the planning's files and not the carried ones. A working pick until the look sample |

### How a sparse seat lays (Dec 11, 2026, the data's builder)

A seat whose cone holds neither `research/round7/compose/` nor the kit's pictures lays with a copy of the composer outside the repo (`--tool <copy>`) and three things said to the tools:
- `DK_REPO=<the repo>` in the environment, so `dk/strings.py` reads the plan's words from the repo (it looks above its own folder otherwise).
- the kit's pictures the modules measure, written from the repo's objects to `/home/user/workspace/tdr_r6/references/kit/parts/` (the root the planning's `parts/parts.json` names them from; `lay.py` reads the repo only where that file is absent): `redraw/card.frame.default.frame.png` for the hand, `redraw/card.frame.dark.frame.png`, `redraw/card.frame.gold.frame.png` and `tooltip.plate.webp` for the chest. Without them a frame's band is not read and three values of a hand (`slice_pt` of the cards) differ from the planning's.
- `uharfbuzz 0.57.0` (the composer's README names it) for the lint.
PROVED on that seat before a file was laid: `lay.py settings --prove --ref HEAD` 302 of 302 equal; `chest` 168 equal and 12 equal but for the root of a path, 0 differ; `level_up` 96 equal, 60 equal but for the root, 72 differ, all 72 the six cosmetic Card Frames (`hand_in_*`), whose pictures were not written and which no moment laid here uses.
