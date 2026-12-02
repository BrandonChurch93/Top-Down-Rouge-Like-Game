# A lone word on the line above the last: the count of P2C-191 (d)

Text tools builder, 6:54 PM MT, Tue Dec 1, 2026 (clock read). Nothing live is changed: `research/round7/compose/dk/measure.py` was patched in memory only, by two scratch scripts.

The step counted. The text tools put a no-break space in place of a paragraph's last space, where the last two words hold one line of the room, so that the last line never holds one word alone (`_glue` in `dk/measure.py`; `pair_last_word` is `all` in `rules.json`). The count: what moves if that step is not taken wherever, with it, the line above the last holds one word alone. A word is what stands between spaces or no-break spaces.

All figures below are MEASURED by the text tools builder, 6:34 PM to 6:52 PM MT, Dec 1, 2026.

## Ugly parts first

- No one set holds every layout at the three Text sizes. Every layout file names the one Text size it is laid for (921 at 100%, 13 at 125%, 428 at 150%, of 1,362 files counted at 6:50 PM MT), and the lint reads a file at that size alone. The other sizes exist only as pictures, in the measures files beside them. So there are two counts, and they do not hold the same paragraphs.
- The pictures can be older than their layouts: 2,421 of 2,673 measures files are older than the layout file they name. They are counted all the same.
- 39 wrapped texts of the pictures are left out: my lines for them are not as many as the picture says it drew.
- 74 measures files name a layout that is not under `layouts/` and are left out.
- My first run of the count was lost at 6:33 PM MT: I started a proof that made its plan copy new under it. The run here read the working plan, as the writers' lint does.

## Count 1: the pictures built, the three Text sizes

Read: `research/round7/compose/out/<screen>/*_measures.json`, 2,673 files (1,214 at 100%, 715 at 125%, 744 at 150%), 3,812 texts on two lines or more, each laid again in the room and at the size the picture gives.

- Paragraphs that would move: 239, in 154 pictures of 124 layouts; 40 keys. By Text size: 56 at 100%, 51 at 125%, 132 at 150%.
- 235 of them are paragraphs of two lines, where the line above is the first line: the choice is only which of the two lines holds the one word. 4 have three lines or more.
- No paragraph gains or loses a line, and none gets a line wider than its room: no miss made, none cured.

In the tables a cell shows the last three lines of the key's longest paragraph, with ` / ` between lines; `U+2014` stands for the long dash a picture drew for a missing value.

| Key | Paragraphs | Text sizes | Lines | As it is now | Without the step |
|---|---|---|---|---|---|
| `menu.resume.incompatible` | 1 | 150% | 5 | `of the game and` / `cannot` / `be resumed.` | `of the game and` / `cannot be` / `resumed.` |
| `card.weapon.longbow.desc` | 1 | 150% | 4 | `nearest foe and` / `pierces` / `one. Chills.` | `nearest foe and` / `pierces one.` / `Chills.` |
| `card.relic.whetstone.desc` | 1 | 150% | 3 | `Sharpens every` / `weapon` / `you carry.` | `Sharpens every` / `weapon you` / `carry.` |
| `menu.packs.restore_failed` | 1 | 150% | 3 | `Could not` / `restore.` / `Try again.` | `Could not` / `restore. Try` / `again.` |
| `run.card.partner_evolve` | 58 | 100%, 125%, 150% | 2 | `Evolves` / `with Whetstone` | `Evolves with` / `Whetstone` |
| `run.card.partner_evolves_one` | 36 | 125%, 150% | 2 | `Evolves` / `Knight's Lance` | `Evolves Knight's` / `Lance` |
| `menu.land.boss_row` | 16 | 100%, 150% | 2 | `Giant` / `Battering Rammer` | `Giant Battering` / `Rammer` |
| `armour_crown_of_swords` | 15 | 100%, 125% | 2 | `Crown` / `of Swords` | `Crown of` / `Swords` |
| `run.pause.stat_gold` | 12 | 125%, 150% | 2 | `Gold` / `so far` | `Gold so` / `far` |
| `menu.store.lock_lord` | 11 | 100%, 125% | 2 | `Beat` / `Castellan Vane` | `Beat Castellan` / `Vane` |
| `menu.settings.touch_stick_sensitivity.label` | 10 | 125%, 150% | 2 | `Touch` / `stick sensitivity` | `Touch stick` / `sensitivity` |
| `run.pause.stat_chest_luck` | 6 | 125%, 150% | 2 | `Chest` / `luck bonus` | `Chest luck` / `bonus` |
| `dye_damascus_steel` | 5 | 100% | 2 | `Patterned` / `Damascus steel` | `Patterned Damascus` / `steel` |
| `menu.settings.gamepad_deadzone.label` | 5 | 125%, 150% | 2 | `Controller` / `dead zone` | `Controller dead` / `zone` |
| `run.pause.stat_redraw_left` | 5 | 125%, 150% | 2 | `Chest` / `redraws left` | `Chest redraws` / `left` |
| `achievement.achievement_slayer_of_hosts.task` | 4 | 100% | 2 | `Defeat` / `250,000 enemies.` | `Defeat 250,000` / `enemies.` |
| `achievement_bound_in_union` | 4 | 100% | 2 | `Bound` / `in Union` | `Bound in` / `Union` |
| `menu.settings.audio_mute_background.label` | 4 | 100%, 150% | 2 | `Mute` / `in background` | `Mute in` / `background` |
| `card.stat.attack_speed_up` | 3 | 100%, 150% | 2 | `Attack` / `speed +4%` | `Attack speed` / `+4%` |
| `card.stat.couched` | 3 | 150% | 2 | `Couched` / `damage +10%` | `Couched damage` / `+10%` |
| `dye_obsidian_ember` | 3 | 100% | 2 | `Obsidian` / `Ember dye` | `Obsidian Ember` / `dye` |
| `menu.land.first_clear` | 3 | 150% | 2 | `FIRST` / `CLEAR REWARD` | `FIRST CLEAR` / `REWARD` |
| `menu.settings.touch_stick_mode.label` | 3 | 150% | 2 | `Touch` / `stick placement` | `Touch stick` / `placement` |
| `menu.upgrades.buy_title` | 3 | 100%, 125%, 150% | 2 | `BUY` / `TOURNEY CHAMPION?` | `BUY TOURNEY` / `CHAMPION?` |
| `card.stat.proj_speed` | 2 | 100%, 125% | 2 | `Projectile` / `speed +7%` | `Projectile speed` / `+7%` |
| `dye_sand_and_turquoise` | 2 | 100% | 2 | `Sand` / `and turquoise` | `Sand and` / `turquoise` |
| `menu.land.longest` | 2 | 150% | 2 | `Longest` / `survived 15:00` | `Longest survived` / `15:00` |
| `menu.map.land_lock` | 2 | 125%, 150% | 2 | `Beat` / `Castellan Vane` | `Beat Castellan` / `Vane` |
| `menu.save.delete1_title` | 2 | 100%, 125% | 2 | `DELETE` / `LOCAL SAVE?` | `DELETE LOCAL` / `SAVE?` |
| `menu.settings.card_input_delay_s.label` | 2 | 100% | 2 | `Card` / `input delay` | `Card input` / `delay` |
| `menu.settings.danger_mark_palette.label` | 2 | 150% | 2 | `Danger` / `mark colour` | `Danger mark` / `colour` |
| `menu.settings.highlight_enemy_attacks.label` | 2 | 100%, 150% | 2 | `Highlight` / `enemy attacks` | `Highlight enemy` / `attacks` |
| `run.boss.dread_name` | 2 | 100%, 150% | 2 | `Dread` / `Hollow Sentinel` | `Dread Hollow` / `Sentinel` |
| `run.boss.name_banner` | 2 | 100%, 150% | 2 | `DREAD` / `HOLLOW SENTINEL` | `DREAD HOLLOW` / `SENTINEL` |
| `card.relic.gilded_spurs.mount_speed` | 1 | 100% | 2 | `Mount` / `speed +2.5%` | `Mount speed` / `+2.5%` |
| `menu.main.longest` | 1 | 150% | 2 | `Longest` / `survived 04:30` | `Longest survived` / `04:30` |
| `menu.resume.clock` | 1 | 150% | 2 | `Saved` / `time 04:30` | `Saved time` / `04:30` |
| `menu.settings.touch_stick_size.label` | 1 | 100% | 2 | `Touch` / `stick size` | `Touch stick` / `size` |
| `run.result.first_clear_bonus` | 1 | 150% | 2 | `First` / `clear bonus` | `First clear` / `bonus` |
| `run.result.survival_bonus` | 1 | 125% | 2 | `Survival` / `bonus, U+2014 quarters` | `Survival bonus, U+2014` / `quarters` |

## Count 2: the layout files as they stand, each at the size it is laid for

Read: the lint, `dk.measure --fit-layout layouts/*/*.json --longest`, on the 1,354 layout files of 6:34 PM MT, run twice in one process, as it is and without the step.

- MISS lines: 0 as it is, 0 without the step. None made, none cured.
- Paragraphs that would move, with the words the layout draws: 93, in 69 layouts; 29 keys and one text that two layouts hold in their own words (a land's page of the Bestiary). 82 of two lines, 11 of three or more.
- With the longest values in the blanks 98 more move, in 31 layouts (92 of two lines): `menu.achievements.progress` 72, `card.stat.couched` 11, `menu.codex.entry_name` 6, `run.card.partner_evolves_one` 4, `card.stat.proj_speed` 2, `card.stat.attack_speed_up` 2, `card.relic.gilded_spurs.mount_speed` 1.

| Key | Paragraphs | Text sizes | Lines | As it is now | Without the step |
|---|---|---|---|---|---|
| `(words of the layout)` | 2 | 125%, 150% | 9, 10 | `stubbornness of weeds` / `pushing` / `through flagstones.` | `stubbornness of weeds` / `pushing through` / `flagstones.` |
| `menu.settings.offscreen_arrows.help` | 3 | 150% | 5 | `elites. Danger` / `warnings` / `always show.` | `elites. Danger` / `warnings always` / `show.` |
| `card.weapon.greatsword.desc` | 3 | 150% | 4 | `right, across` / `your` / `front. Bleeds.` | `right, across` / `your front.` / `Bleeds.` |
| `run.card.partner_evolves_two` | 2 | 150% | 4 | `Greatsword` / `or` / `Spiked Flail` | `Greatsword` / `or Spiked` / `Flail` |
| `menu.save.cannot_save` | 1 | 150% | 3 | `Progress` / `cannot` / `be saved` | `Progress` / `cannot be` / `saved` |
| `armour_crown_of_swords` | 8 | 100% | 2 | `Crown` / `of Swords` | `Crown of` / `Swords` |
| `menu.store.lock_lord` | 8 | 150% | 2 | `Beat` / `Castellan Vane` | `Beat Castellan` / `Vane` |
| `run.card.partner_evolve` | 8 | 100%, 150% | 2 | `Evolves` / `with Whetstone` | `Evolves with` / `Whetstone` |
| `menu.land.boss_row` | 6 | 100% | 2 | `Giant` / `Battering Rammer` | `Giant Battering` / `Rammer` |
| `dye_damascus_steel` | 5 | 100%, 150% | 2 | `Patterned` / `Damascus steel` | `Patterned Damascus` / `steel` |
| `dye_obsidian_ember` | 5 | 100%, 125% | 2 | `Obsidian` / `Ember dye` | `Obsidian Ember` / `dye` |
| `menu.settings.touch_stick_sensitivity.label` | 5 | 150% | 2 | `Touch` / `stick sensitivity` | `Touch stick` / `sensitivity` |
| `achievement.achievement_slayer_of_hosts.task` | 4 | 100% | 2 | `Defeat` / `250,000 enemies.` | `Defeat 250,000` / `enemies.` |
| `achievement_bound_in_union` | 4 | 100% | 2 | `Bound` / `in Union` | `Bound in` / `Union` |
| `run.card.partner_evolves_one` | 4 | 150% | 2 | `Evolves` / `Knight's Lance` | `Evolves Knight's` / `Lance` |
| `menu.settings.gamepad_deadzone.label` | 3 | 150% | 2 | `Controller` / `dead zone` | `Controller dead` / `zone` |
| `menu.settings.touch_stick_mode.label` | 3 | 150% | 2 | `Touch` / `stick placement` | `Touch stick` / `placement` |
| `run.result.first_clear_bonus` | 3 | 150% | 2 | `First` / `clear bonus` | `First clear` / `bonus` |
| `card.stat.attack_speed_up` | 2 | 100% | 2 | `Attack` / `speed +4%` | `Attack speed` / `+4%` |
| `dye_sand_and_turquoise` | 2 | 100% | 2 | `Sand` / `and turquoise` | `Sand and` / `turquoise` |
| `menu.settings.danger_mark_palette.label` | 2 | 150% | 2 | `Danger` / `mark colour` | `Danger mark` / `colour` |
| `run.pause.restart_title` | 2 | 150% | 2 | `RESTART` / `THE LEVEL?` | `RESTART THE` / `LEVEL?` |
| `card.relic.gilded_spurs.mount_speed` | 1 | 100% | 2 | `Mount` / `speed +2.5%` | `Mount speed` / `+2.5%` |
| `card.stat.proj_speed` | 1 | 100% | 2 | `Projectile` / `speed +7%` | `Projectile speed` / `+7%` |
| `menu.packs.restore_none` | 1 | 100% | 2 | `Nothing` / `to restore.` | `Nothing to` / `restore.` |
| `menu.save.delete1_title` | 1 | 100% | 2 | `DELETE` / `LOCAL SAVE?` | `DELETE LOCAL` / `SAVE?` |
| `menu.settings.highlight_enemy_attacks.label` | 1 | 150% | 2 | `Highlight` / `enemy attacks` | `Highlight enemy` / `attacks` |
| `menu.upgrades.buy_title` | 1 | 150% | 2 | `BUY` / `TOURNEY CHAMPION?` | `BUY TOURNEY` / `CHAMPION?` |
| `run.boss.dread_name` | 1 | 150% | 2 | `Dread` / `Hollow Sentinel` | `Dread Hollow` / `Sentinel` |
| `run.boss.name_banner` | 1 | 150% | 2 | `DREAD` / `HOLLOW SENTINEL` | `DREAD HOLLOW` / `SENTINEL` |

## The two counts together

- Keys that move in either count: 46, and that one text of the Bestiary.
- Keys with a paragraph of three lines or more that moves, in either count: 8, and that one text of the Bestiary: `card.relic.whetstone.desc`, `card.weapon.greatsword.desc`, `card.weapon.longbow.desc`, `menu.packs.restore_failed`, `menu.resume.incompatible`, `menu.save.cannot_save`, `menu.settings.offscreen_arrows.help`, `run.card.partner_evolves_two`.
- PROPOSAL of the text tools builder, if the step is changed at all: leave paragraphs of two lines as they are and change only those of three lines or more. On two lines the change only moves the lone word from the first line to the last, which is what the pairing was ruled to stop.
