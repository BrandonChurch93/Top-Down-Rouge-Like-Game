# TX6: rooms for the keys that have none, from the layouts as they stand

Written by `python3 -B -m dk.tests.tx6_rooms`, 2:56 AM MT, Tue Dec 1, 2026. MEASURED by this script on the layout files of `layouts/settings` and `layouts/remap_keys` at 100% text (widths by `dk.measure`).

STATED: `RULINGS-7.md` Part A, TX6: the keys without a room get one from the layout that shows them, once that layout passes; the text tools builder fills them in; until then the rows stay out of the text file.

RULED (note added 4:26 AM MT, Tue Dec 1, 2026): STATED `lead/g2/part2/PART2-CORRECTIONS-2.md` P2C-61 (e): the rule below stands, with two changes: every `menu.remap.` action name takes the list row's room, 572/26/2 (so `menu.remap.reroll`, `menu.remap.previous_tab` and `menu.remap.next_tab` do not take the box this table read for them), and `menu.remap.capture_pad` takes the room of `menu.remap.capture`, 321/20/4. The ruled rooms are in `strings.TX6_ROOMS` (`dk/strings.py`) and the rows are in section C of `list/text_file_edits_g2.md`. This table is kept as the measurement the lead read; it is not written again.

The rule, as it was proposed (the text tools builder): the key's home layout (Settings for `menu.settings.`, Remap keys for `menu.remap.`); the upright phone where it draws the key (the text file's rule, line 12), else the iPad, since no phone draws the Remap view; the box with the least width for its size where there is more than one.

| Key | Longest words | Room (width / size / lines) | Shape | Style | Longest is | Fits | Also drawn in |
|---|---|---|---|---|---|---|---|
| `menu.settings.shake_reduced` | `0 (Reduce Motion)` | 138/16/1 | upright_phone | `number` | 135.1 pt, 1 line | yes |  |
| `menu.settings.save_browser` | `Saved in this browser` | 185/16/2 | upright_phone | `number` | 160.8 pt, 1 line | yes |  |
| `menu.settings.save_version` | `Save version 99` | 311/14/1 | upright_phone | `small_bold` | 100.2 pt, 1 line | yes | delete_save, import_save, save_notices |
| `menu.remap.title` | `REMAP KEYS` | 390/60/1 | ipad | `title` | 387.8 pt, 1 line | yes |  |
| `menu.remap.primary` | `Primary` | 134/26/1 | ipad | `item_name` | 104.4 pt, 1 line | yes |  |
| `menu.remap.secondary` | `Secondary` | 134/26/1 | ipad | `item_name` | 128.3 pt, 1 line | yes |  |
| `menu.remap.reset` | `Reset to defaults` | 211/18/1 | ipad | `button_on_iron` | 145.2 pt, 1 line | yes |  |
| `menu.remap.capture` | `Press any key, or Esc to cancel` | 321/20/4 | ipad | `small_bold` | 276.3 pt, 1 line | yes |  |
| `menu.remap.move_up` | `Move Up` | 572/26/2 | ipad | `label` | 106.0 pt, 1 line | yes |  |
| `menu.remap.move_down` | `Move Down` | 572/26/2 | ipad | `label` | 142.9 pt, 1 line | yes |  |
| `menu.remap.move_left` | `Move Left` | 572/26/2 | ipad | `label` | 120.6 pt, 1 line | yes |  |
| `menu.remap.move_right` | `Move Right` | 572/26/2 | ipad | `label` | 139.9 pt, 1 line | yes |  |
| `menu.remap.pause` | `Pause` | 572/26/2 | ipad | `label` | 71.8 pt, 1 line | yes |  |
| `menu.remap.reroll` | `Reroll` | 133/44/1 | ipad | `title` | 130.9 pt, 1 line | yes |  |
| `menu.remap.banish` | `Banish` | 572/26/2 | ipad | `label` | 86.9 pt, 1 line | yes |  |
| `menu.remap.hold` | `Hold` | 572/26/2 | ipad | `label` | 59.7 pt, 1 line | yes |  |
| `menu.remap.skip` | `Skip` | 572/26/2 | ipad | `label` | 55.8 pt, 1 line | yes |  |
| `menu.remap.quick_pick_1` | `Quick-pick 1` | 572/26/2 | ipad | `label` | 153.3 pt, 1 line | yes |  |
| `menu.remap.quick_pick_2` | `Quick-pick 2` | 572/26/2 | ipad | `label` | 153.3 pt, 1 line | yes |  |
| `menu.remap.quick_pick_3` | `Quick-pick 3` | 572/26/2 | ipad | `label` | 153.3 pt, 1 line | yes |  |
| `menu.remap.previous_tab` | `Previous Tab` | 100/16/1 | ipad | `small` | 97.1 pt, 1 line | yes | buy_confirm, delete_save, import_save, save_notices, settings, store |
| `menu.remap.next_tab` | `Next Tab` | 68/16/1 | ipad | `small` | 65.5 pt, 1 line | yes | buy_confirm, delete_save, import_save, save_notices, settings, store |
| `menu.remap.turn_plinth_left` | `Turn Plinth Left` | 572/26/2 | ipad | `label` | 198.0 pt, 1 line | yes | stable, store |
| `menu.remap.turn_plinth_right` | `Turn Plinth Right` | 572/26/2 | ipad | `label` | 217.3 pt, 1 line | yes | stable, store |
| `menu.remap.open_settings` | `Open Settings` | 572/26/2 | ipad | `label` | 171.3 pt, 1 line | yes |  |
| `menu.remap.tab_keyboard` | `Keyboard` | 458/26/1 | ipad | `tab_unselected` | 122.5 pt, 1 line | yes (a tab: the tab rule sizes it) |  |
| `menu.remap.tab_controller` | `Controller` | 458/26/1 | ipad | `tab_selected` | 133.8 pt, 1 line | yes (a tab: the tab rule sizes it) |  |
| `menu.remap.capture_pad` | `Press a button, or B to cancel` | none: no layout of its home draws it | | | | |  |

28 keys without a room; 27 drawn by their home layout; 1 not drawn (`menu.remap.capture_pad`); 0 do not fit the box read (none).
