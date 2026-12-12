# Dusk Knight: every word the player reads

This file holds every string the player reads, in English, each under its own key (LR76). A painter or a build reads the words from here. Other files say what each screen shows; this file says what it reads. Named things (enemies, mounts, looks, Store items) live in `GAME-PLAN-catalogue.md` under their IDs; this file writes only the lines that carry those names. Number values live in the BALANCE files; this file names the setting that fills each number.

Labels: MEASURED (read off a picture by `SCREENS-run.md` or `SCREENS-menus.md`), STATED (read on a page opened for this file, with its link), PROPOSAL (a working word, to be shown to Brandon), UNKNOWN.

## 1. How to read the tables

- Key: the name the build uses. Every key appears once in this file. Prefixes: `run.` for screens inside a run, `menu.` for screens outside a run, `card.` for item text shared by cards, chests, Pause, the Armoury and the Store, `bestiary.` for lore, `achievement.` for achievement rows.
- Text: the English string, in code marks. Words in curly brackets are filled in by the build, for example `{gold}`. Every curly-bracket name is in the placeholder table in section 2 with the setting or data that fills it.
- Status: MEASURED with the picture code when the word is drawn on a picture Brandon passed and is kept exactly as drawn. MEASURED, retired, when a drawn word is replaced by a lead ruling, with the ruling. PROPOSAL for every other string, with the file it came from when another author proposed it first.
- Room: the space the string gets on the upright phone (393 x 852 pt), written as width in points / font size in points / most lines. The upright phone is the tightest of the four shapes (LR18), so a string that fits there fits on the others.
- Plurals use one whole sentence per form: `{n, plural, one {...} other {...}}`. A translator gets each whole form.

Rules every string follows (PROPOSAL, from the briefs and LR76):

- Plain short words in the game's world. No jokes the art does not make. No em dashes, en dashes, exclamation marks or emojis. No quotation marks inside a string.
- A sentence is never built from pieces. Numbers and names are filled into a whole sentence or a whole line, never a sentence glued from two keys. A card body is a list of whole lines, each its own key, shown one under another.
- Drawn stat lines keep the drawn shape, stat word first and the change after: `Damage +15%`, `Pierce +2`, `+1 Arrow` (MEASURED, UI3-1).
- Status words are capitalised as the systems file writes them: Bleed, Burn, Chill, Freeze, Shock, Smite, Rot.
- The player's word for a whole attempt is run (`End the run`, LR59). `RIDE` and `RIDE OUT` stay as drawn and as the Title button.
- No last word stands alone on the last line of a centred paragraph: the build brings the word before it down too (LR487 point 41). Two words joined by a no-break space (U+00A0) count as two words for the last line, so no word is brought down to them (LR512 P2C-114, LR512 P2C-117).
- A sentence names a button by its word with a capital first letter, never in the button's capitals: `Press Collect to take it.` stands under a button that reads `COLLECT` (LR494 P2C-101 (e); STATED there: [Google's style guide for interface text](https://developers.google.com/style/ui-elements) says the same, `When a label is all uppercase, use sentence case`).
- The case of a word goes by its plate. A command plate's word is in capitals: every `hero`, `main`, `second`, `second2`, `dock`, `warn` and `danger` plate, on every screen and prompt. A tab's word is in capitals. The word on a `tool` plate or a `small` plate is as its key gives: mixed case on the tools and inside notices; the small `BUY` on the Loadout keeps its capitals. A chip is mixed case; a badge is as its key gives. The one exception: the six group plates of Settings stay in mixed case (`Sound`, `Display`, `Danger Marks`, `Controls`, `Gameplay`, `Save`) (LR512 P2C-88 (a) and (b); the `danger` plate: LR512 P2C-94 (e)).

### The length model (PROPOSAL)

The check script `game-plan/model/check_text.py` fits each string into its room by word wrap:

- Characters per line = floor(0.95 x width / (font size x k)). k = 0.52 for mixed case and 0.66 for a string in capitals. These are average letter widths for a serif face like the kit's (UI17-1); the shipped font may differ, so the build measures real widths at Text size 100% and this model is the first gate, not the last.
- Each placeholder is replaced by the longest value it can take (section 2) before wrapping. A plural string is checked in its longest form.
- The string passes if the wrapped lines are no more than the room's lines.
- The gate for fit is the real measure, `research/round7/compose/dk/tests/check_text_real.py`, which lays each string in the real typefaces. This model is an estimate: where it refuses a string that the real measure passes, `check_text.py` prints the refusal as a note, not an error, and the row's last cell says so with the real widths (LR512 P2C-94 (a)).
- At Text size 125% and 150% (settings) reading text scales: sentences, names, descriptions, values, row labels, tooltips, lock lines, prompt bodies, captions, teach lines, card text and the words on chips; the word on a button or a tab, in whatever case it is set, a header title, the title lettering and the HUD's numerals and name plate keep their size; every badge grows, and its plate with it, whatever case its word is set in (LR321). A screen answers in this order: a row or card grows in height, a pair of controls side by side stacks, a line wraps to a second line; never smaller type, an ellipsis, an overlap or a touch rectangle under 48 by 48 pt, as `SCREENS-menus.md` says (wrap or stack, not shrink). The compose tool runs every layout at 1.25 and 1.5 on all four shapes, and a miss is a layout fault.

Rooms come from the run screens auditor (run screens, given in pixels at 3x and divided by 3 here) and the menu screens auditor (menus, given in CSS px on a 390 px viewport, used as points). Rooms neither gave were sized from the nearest drawn panel of the same kind and are PROPOSAL.

## 2. Placeholders

| Placeholder | Longest value used in the check | Filled from |
|---|---|---|
| `{level}` | `10` | Level number in its land, 1 to 10 |
| `{run_level}` | `199` | Run level, starts at 1 each run (Systems section 5) |
| `{hp}`, `{max_hp}` | `9,999` | Health now and most health, rounded down (`BALANCE.md`) |
| `{clock}` | `15:00` | Wave clock, two digits of minutes and two of seconds |
| `{gold}` | `9,999,999` | Gold in the wallet or in a run, with thousands commas. The wallet stops at `9,999,999`: gold banked past it is not added (LR502 P2C-106 (d); exact rules H10) |
| `{amount}` | `999,999` | A gold sum on a prompt (kept gold, refund, shortfall, price) |
| `{price}` | `99,999` | Price in gold (`BALANCE.md` prices, `GAME-PLAN-catalogue.md`) |
| `{kills}` | `99,999` | True kills this run (exact rules G4) |
| `{n}` | `99` | A small count (charges, ranks, items, waiting level-ups) |
| `{charges}` | `9` | Charges left of a card tool: Reroll, Banish, Hold (`starting_rerolls` and `extra_reroll_charges`, `starting_banishes`, `starting_holds`; 2 at most today). One digit is the bound: a setting that lets a tool hold ten charges is a layout change, and the level up layouts are linted again. |
| `{count}` | `250,000` | A target count (achievement targets, Slain) |
| `{done}` | `250,000` | Progress toward an achievement target |
| `{pct}` | `100` | A whole percent |
| `{s}` | `10.5` | Seconds with one decimal |
| `{deg}` | `120` | Degrees |
| `{xp}` | `9,999` | Skip's experience: `skip_xp_share` of the level's cost, 2,551 at run level 199; four digits hold to about run level 400. |
| `{rank}`, `{from}`, `{to}` | `5` | Item rank, 1 to 5 |
| `{phase}`, `{phases}` | `3` | Lord phase number and phase count |
| `{weapon}` | `Horn of the Long Winter` | Any weapon, evolved form or fusion name (`GAME-PLAN-catalogue.md`) |
| `{base_weapon}`, `{base_weapon_a}`, `{base_weapon_b}` | `Cinder Hatchets` | A base weapon a relic evolves |
| `{weapon_a}`, `{weapon_b}` | `Horn of the Long Winter` | The two parents of a fusion |
| `{relic}` | `Gambler's Bones` | Relic name (`GAME-PLAN-catalogue.md`) |
| `{item}` | `Black and white dye, quartered` | Any weapon, evolved form, fusion or relic; in `menu.store.item_name` also a look name, and a look name is the widest (LR327 and LR331; `Horn of the Long Winter` until Nov 30, 2026) |
| `{item_caps}` | `BLACK AND WHITE DYE, QUARTERED` | `{item}` in capitals, for a capitals title: the upgrade, weapon or look name in `menu.upgrades.buy_title` (LR327 and LR331; a new row of Nov 30, 2026) |
| `{look}` | `Black and white dye, quartered` | Look name from `GAME-PLAN-catalogue.md` (longest there may change; recheck) (LR327; `Crown of Swords Horse Cloth` until Nov 30, 2026) |
| `{boss}` | `Dread Gold-Thief on a Sand Strider` | Boss, giant, Runner or lord name with any Dread form (`ENEMIES-bosses.md`, `ENEMIES-lords.md`) |
| `{base_boss}` | `Gold-Thief on a Sand Strider` | Boss, giant, Runner or lord name without the Dread word, for `run.boss.dread_name` (`ENEMIES-bosses.md`) |
| `{lord}` | `The Winter Sovereign` | Lord name (`ENEMIES-lords.md`) |
| `{land}` | `Highdawn Terrace` | Land name |
| `{land_caps}` | `HIGHDAWN TERRACE` | Land name in capitals |
| `{mount}` | `Wingless Drake` | Mount name (`GAME-PLAN-catalogue.md`) |
| `{state}` | `Beat The Winter Sovereign` | A mount's state in the Loadout's focus line: `menu.loadout.owned`, `menu.loadout.equipped`, or the lock sentence `menu.loadout.mount_lock` with its lord |
| `{mount_caps}` | `WINGLESS DRAKE` | Mount name in capitals |
| `{stage}`, `{stage_b}` | `Living Lightning` | Mutation stage name (section 14); two names for a fusion |
| `{stat_value}` | `4.80 L/s` | Locale-formatted run stat and its unit; also used for a plain multiplier or percentage |
| `{dps}` | `9,999` | Whole damage per second, displayed beside damage totals when its ledger supplies the value. Four digits: the bound and its reason stand on `run.result.damage_dps`, the one key that holds it (LR512 P2C-94 (f); `999,999` until Dec 1, 2026) |
| `{element}` | `Storm` | Element word: Fire, Storm, Steel, Blight, Frost or Holy (LR327; `Blight` until Nov 30, 2026) |
| `{upgrade}` | `Knight's Lance` | A thing the first defeat's gold can buy: an upgrade kind or a starter (LR58). It stands inside a sentence, so it is filled with the name in mixed case, as `{land}` stands beside `{land_caps}` (LR327) |
| `{achievement}` | `Keeper of the Bestiary` | Achievement name (`GAME-PLAN-catalogue.md`) |
| `{goal}` | `Beat a lord riding each of the 9 mounts, your first horse too.` | An achievement's goal sentence: its line `achievement.<id>.task` with the count filled (`goal(id)` of `research/round7/compose/dk/strings.py`) |
| `{rule}` | `Geometric Formation` | Land rule name (`menu.codex.rule_la2` to `_la8`) |
| `{attack}` | `Judgement Halberd-Cross` | An attack's shown name, as `ENEMIES-elites.md` and `ENEMIES-lords.md` write it in the head of its card (`GAME-PLAN-catalogue.md`, Attacks, holds them by ID) |
| `{class}` | `Crushing` | A Bestiary class word (Spine health, damage and speed classes) (LR327; `Hit and Run` until Nov 30, 2026) |
| `{class_caps}` | `CRUSHING` | A Bestiary class word in capitals, for the capitals lines `menu.codex.health`, `menu.codex.damage` and `menu.codex.speed` (LR327 and LR331; a new row of Nov 30, 2026). The class words of an entry are read from the enemy's data by one rule, not typed for each: HEALTH is its health class; DAMAGE is the class of its strongest strike; SPEED is its fastest gait between attacks. For the eight lords that gives `LORD`, `CRUSHING`, `WALK` (LR507 P2C-97 (h)) |
| `{granted}`, `{total}` | `9` | Achievements granted and the number there are (catalogue achievement table) |
| `{version}` | `99` | Save version number (exact rules H8) |
| `{met}`, `{met_total}` | `176` | Bestiary bodies met and the number there are (176 under LR65) |
| `{pack}` | `Sample pack of 25 letters` | A pack's name, from the pack list: 2 to 25 characters. No pack is named yet; `Sample pack of 25 letters` is the sample the check counts with. A pack's name and its one line (45 characters at most) are data of the pack list, not keys |

## 3. What Vampire Survivors and Survivor.io cards read like

All STATED, in plain words, from pages opened for this file. No text from either game is copied here.

- On the Vampire Survivors wiki's [Level up page](https://vampire.survivors.wiki/w/Level_up), choosing an item you do not own adds it, and choosing one you own raises it a level. With six weapons and six passives and nothing left to raise, the game offers gold or a roast chicken in place of cards.
- The [Magic Wand page](https://vampire.survivors.wiki/w/Magic_Wand) gives the weapon a short base description of about five words, then one short line per level, each stating one change in plain words (one more shot, a shorter cooldown, more base damage, passing one more enemy). Each line is about five or six words.
- The [Fire Wand page](https://vampire.survivors.wiki/w/Fire_Wand) works the same way: an eight-word base description, then one plain change per line; a level with two changes gives two short sentences. The page names the evolution and the passive it needs.
- A [Survivor.io skill guide](https://onechilledgamer.com/survivor-io-skill-guide/) says a level-up offers three random skills; each shows a brief effect, levels one to five and then an evolution, and a passive shows which active skill it helps evolve.
- The [Survivor.io wiki's evolution guide](https://survivorio.fandom.com/wiki/Weapon_Skill_Evolution_Guide) says an evolution is the final form of an active skill, usually needs a passive, and gives more damage or changes how the skill works. It does not give the cards' effect text.

What Dusk Knight takes from this (PROPOSAL): a new item's card says what it does in one short sentence; a rank card says only what changes, one change per line, stat first, as drawn on UI3-1; a relic card names the weapon it evolves; an evolved card says what is new about it. Dusk Knight words its fallback cards as plain actions (`Restore 10% of your health.`, `Gain 25 gold.`), not as a food joke, because the art draws no food on that card.

## 4. Run HUD and captions (Screens 1 to 3, 15, 16, 19)

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `run.hud.level` | `Level {run_level}` | MEASURED UI18-2 (`Level 12`) | 76/20/1 | Run level. Longest: `{run_level}` `99`. No rule caps the run level. MEASURED by the HUD writer on the plan's model (`model/balance_model.py`, 1,000 seeds a lord level, 10:26 PM MT, Nov 30, 2026): the largest seen is 48. Two digits are laid for; past them the numeral steps down to `fine` Bold (LR492 P2C-23 (a)). (LR492 P2C-23 (a), LR512 P2C-24). Room: the text's box in the HUD with the longest values on the iPad (the computer's, 114/30/1 in px, is as tight), the tightest of the four shapes by width over size, MEASURED by the HUD writer in `research/round7/compose/layouts/hud/hud_longest_values_ipad.json`, 3:42 PM MT, Dec 1, 2026 (LR492 P2C-143 (e)); what this cell says before of a room is of the room before, 79/12/1. A no-break space (U+00A0) stands after Level, so the word and its figure stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.hud.health` | `{hp} / {max_hp}` | MEASURED UI18-2 (`120 / 150`) | 57.5/14/1 | Health now and most health. Longest: `{hp}` `200`, `{max_hp}` `200`. STATED `BALANCE-build.md` line 40: `max_health_mult_cap` = 2.00, times `knight_health` = 100 (`BALANCE.md` line 69). (LR492 P2C-23 (a), LR512 P2C-24). Room: the text's box in the HUD with the longest values on the upright phone, the tightest of the four shapes by width over size, MEASURED by the HUD writer in `research/round7/compose/layouts/hud/hud_longest_values_upright_phone.json`, 3:42 PM MT, Dec 1, 2026 (LR492 P2C-143 (e)); what this cell says before of a room is of the room before, 120/11/1. |
| `run.hud.clock` | `{clock}` | MEASURED UI18-2 (`07:42`) | 52.5/21/1 | Wave clock; parks at `15:00` on a lord level. Room: the text's box in the HUD with the longest values on the upright phone, the tightest of the four shapes by width over size, MEASURED by the HUD writer in `research/round7/compose/layouts/hud/hud_longest_values_upright_phone.json`, 3:42 PM MT, Dec 1, 2026 (LR492 P2C-143 (e)); what this cell says before of a room is of the room before, 51/14/1. |
| `run.hud.gold` | `{gold}` | MEASURED UI18-2 (`1,284`) | 103.5/34/1 | Gold collected this run. Longest: `{gold}` `99,999`. No rule caps gold in a run. MEASURED by the HUD writer on the plan's model (`model/balance_model.py`, 1,000 seeds a lord level, 10:26 PM MT, Nov 30, 2026): the largest seen is 6,190. Five digits are laid for; past them the numeral steps down to `fine` Bold (LR492 P2C-23 (a)). (LR492 P2C-23 (a), LR512 P2C-24). Room: the text's box in the HUD with the longest values on the computer, in px, the tightest of the four shapes by width over size, MEASURED by the HUD writer in `research/round7/compose/layouts/hud/hud_longest_values_computer.json`, 3:42 PM MT, Dec 1, 2026 (LR492 P2C-143 (e)); what this cell says before of a room is of the room before, 70/12/1. |
| `run.hud.kills` | `{kills}` | PROPOSAL (LR35, kill count under gold) | 103.5/34/1 | True kills this run. Longest: `{kills}` `99,999`. No rule caps kills in a run. MEASURED by the HUD writer on the plan's model (`model/balance_model.py`, 1,000 seeds a lord level, 10:26 PM MT, Nov 30, 2026): the largest seen is 11,578. Five digits are laid for; past them the numeral steps down to `fine` Bold (LR492 P2C-23 (a)). (LR492 P2C-23 (a), LR512 P2C-24). Room: the text's box in the HUD with the longest values on the computer, in px, the tightest of the four shapes by width over size, MEASURED by the HUD writer in `research/round7/compose/layouts/hud/hud_longest_values_computer.json`, 3:42 PM MT, Dec 1, 2026 (LR492 P2C-143 (e)); what this cell says before of a room is of the room before, 61/12/1. |
| `run.hud.levelups_waiting` | `+{n}` | PROPOSAL (Systems section 5, count waiting) | 29/12/1 | Level-ups queued. Longest: `{n}` `9`. No rule caps the count. MEASURED by the HUD writer on the plan's model (`model/balance_model.py`, 1,000 seeds a lord level, 10:26 PM MT, Nov 30, 2026): the largest seen is +2, from one boss. One digit is laid for. (LR492 P2C-23 (a), LR512 P2C-24). Room: the text's box in the HUD with the longest values on the upright phone (the sideways phone's is the same), the tightest of the four shapes by width over size, MEASURED by the HUD writer in `research/round7/compose/layouts/hud/hud_longest_values_upright_phone.json`, 3:42 PM MT, Dec 1, 2026 (LR492 P2C-143 (e)); what this cell says before of a room is of the room before, 40/11/1. |
| `run.hud.ready` | `READY` | PROPOSAL (SCREENS-run Screen 1, Ready mark) | 40/11/1 | Said of a rank 5 weapon whose relic is carried. It is read out for a screen reader and not drawn: on every shape the slot shows the shape cue instead, gold double frame and corner star (LR492, G2R-13 Part 2 P2-30; changes LR142 for the iPad and the computer) |
| `run.teach.ride` | `Hold to ride` | PROPOSAL (exact rules I2) | 361/12/1 | Shown with the active device's icon for `teach_ride_caption_s` |
| `run.teach.ride_point` | `Point to ride` | PROPOSAL (LR512 P2C-167 (b)) | 331/55/1 | The ride lesson's caption on the computer where the mouse steers: while `Mouse control` is `Steer` and `Hold click to steer` is off, shown with the unlit mouse in the place of `run.teach.ride` (LR491 P2C-131 (e)); nothing is held then, the mount rides toward the pointer. The phones and the iPad keep `run.teach.ride`. Room: only the computer draws it, so it is the computer's box in px, not the upright phone's (PROPOSAL of the text tools builder): MEASURED by the Lessons writer on its layout: one line in `call` Bold at 55 px, 331 px wide, at Text size 100% |
| `run.teach.first_card` | `Choose a weapon or relic` | PROPOSAL (exact rules I2) | 361/12/1 | First hand |
| `run.teach.first_card_tools` | `Reroll, Banish and Hold use charges. Skip is free.` | PROPOSAL (exact rules C1 and C5) | 361/12/2 | First hand, under the first caption |
| `run.teach.first_chest` | `Skip the show any time. The reward is the same.` | PROPOSAL | 361/12/2 | First chest opened, on the reveal, where Skip is (LR313). Each sentence starts a line: where its two sentences do not each hold one line, each starts on a new line and breaks inside by the line rule, if the box holds the lines; this key alone, by these words, which `research/round7/compose/dk/strings.py` reads (LR512 P2C-194 (e); the lead's mail of 3:05 AM MT, Dec 2, 2026, point 6): keep the first five words as they are |
| `run.teach.first_chest_collect` | `Press Collect to take it.` | PROPOSAL | 361/12/1 | First chest opened, on the summary before Collect (LR313) |
| `run.teach.first_boss` | `A boss is coming. Red marks show where and when it will strike.` | PROPOSAL (Systems section 11, first boss warning) | 361/11/2 | First boss warning; colour word follows `danger_mark_palette` (see `run.teach.first_boss_alt`) |
| `run.teach.first_boss_alt` | `A boss is coming. The marks show where and when it will strike.` | PROPOSAL | 361/11/2 | Used when `danger_mark_palette` is not `default` |
| `run.found.banner` | `A weapon can be found on this level: {weapon}` | PROPOSAL (exact rules E1 wrote ride; changed to level) | 361/12/2 | Found weapon of this level, shown for `found_weapon_banner_s` as the level opens |
| `run.hud.land_rule_la2` | `Root patches slow your horse. They do not hurt. Ride a clean path.` | PROPOSAL | 361/12/2 | Briar Snags, first meeting, `land_rule_caption_s` |
| `run.hud.land_rule_la3` | `Hits can leave pools. Stay clear until they dry.` | PROPOSAL | 361/12/2 | Lingering Bile |
| `run.hud.land_rule_la4` | `Ride around the sand ridge. Use it to block bolts.` | PROPOSAL (locked in `ENEMIES-behaviours.md`) | 361/12/2 | Sand Ridges |
| `run.hud.land_rule_la5` | `Ice shards fly on after a strike. Leave on a slant.` | PROPOSAL | 361/12/2 | Shatter Shards |
| `run.hud.land_rule_la6` | `Some foes burst when they fall. Wait for the embers, then take the gems.` | PROPOSAL | 361/12/2 | Cinder Fall |
| `run.hud.land_rule_la7` | `Some foes cast a copy with no shadow. Strike it, or keep both on one side.` | PROPOSAL (Fae Glamour, LR55) | 361/12/2 | Fae Glamour |
| `run.hud.land_rule_la8` | `Foes here march in files and shoot in straight lines. Look for the gaps.` | PROPOSAL | 361/12/2 | Geometric Formation |

Note on `run.teach.first_card_tools`: Skip has no charge counter; it always shows the actual experience returned (`run.card.tool_skip_xp`), never less than `+1 XP`, on a hand that can be skipped (exact rules C1, C5 and C6; LR234; fallback-only hands disable all tools). On the first hand it reads `+1 XP`. The first run shows 1 each for Reroll, Banish and Hold. Use live counts when teaching is first reached on a later run.

## 5. Level-up cards and the short hand (Screens 4 and 20)

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `run.card.title` | `LEVEL UP` | MEASURED UI3-1 | 300/24/1 | |
| `run.card.queue` | `{from} of {to}` | PROPOSAL (Systems D17, `1 of 3`) | 80/12/1 | Hand number in a chain and chain length. No-break spaces (U+00A0) stand before and after the word of, so the two figures of the progress stay on one line (the lead's mail of 10:02 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.card.badge_weapon` | `Weapon` | PROPOSAL (LR8) | 80/11/1 | |
| `run.card.badge_relic` | `Relic` | PROPOSAL (LR8) | 80/11/1 | |
| `run.card.badge_new` | `New` | PROPOSAL (LR8 names it NEW; written in the drawn badge case) | 80/11/1 | |
| `run.card.badge_found` | `Found` | PROPOSAL (LR23) | 80/11/1 | |
| `run.card.badge_evolve_ready` | `Evolve Ready` | MEASURED UI3-1 | 80/11/1 | |
| `run.card.badge_mutation` | `Mutation` | MEASURED UI3-1 | 80/11/1 | Card that will show a new mount stage |
| `run.card.badge_held` | `Held` | PROPOSAL | 80/11/1 | The card picked by Hold in this hand, and the card kept by Hold from the last hand (LR349 (5)). On a held card `Held` stands in the place of `New` (`run.card.badge_new`), always; the rank line still reads `New` (`run.card.rank_new`), and a card never wears more than three tags (LR493 P2C-156 (b)) |
| `run.card.rank_new` | `New` | PROPOSAL | 80/11/1 | Rank slot of a card that gives a new item |
| `run.card.rank_change` | `Rank {from} to {to}` | PROPOSAL | 80/11/1 | Item rank before and after. A no-break space (U+00A0) stands after Rank, so the word and its figure stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.card.partner_evolve` | `Evolves with {relic}` | PROPOSAL | 250/11/1 | Weapon card's relic |
| `run.card.partner_evolves_one` | `Evolves {base_weapon}` | PROPOSAL | 250/11/1 | Relic card with one weapon |
| `run.card.partner_evolves_two` | `Evolves {base_weapon_a} or {base_weapon_b}` | PROPOSAL | 250/11/2 | Relic card with two weapons |
| `run.card.mutation_line` | `Your mount gains {stage}.` | PROPOSAL | 250/11/1 | Stage this card's pick would show (section 14) |
| `run.card.fallback_badge` | `Supplies` | PROPOSAL | 73/11/1 | Heal and Gold fallback cards (LR24) |
| `run.card.fallback_heal_name` | `Heal` | PROPOSAL (SCREENS-run Screen 20) | 250/16/1 | |
| `run.card.fallback_heal_text` | `Restore {pct}% of your health.` | PROPOSAL | 250/13/2 | `full_build_heal` |
| `run.card.fallback_gold_name` | `Gold` | PROPOSAL (SCREENS-run Screen 20) | 250/16/1 | |
| `run.card.fallback_gold_text` | `Gain {amount} gold.` | PROPOSAL | 250/13/2 | `full_build_gold`. A no-break space (U+00A0) stands before gold, so the figure and its unit stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.card.tool_reroll` | `Reroll {charges}` | MEASURED UI3-1 (`Reroll 2`) | 86/12/1 | Reroll charges left |
| `run.card.tool_banish` | `Banish {charges}` | MEASURED UI3-1 (`Banish 1`) | 86/12/1 | Banish charges left |
| `run.card.tool_hold` | `Hold {charges}` | PROPOSAL (not on UI3-1; same shape as the drawn tools) | 86/12/1 | Hold charges left |
| `run.card.tool_skip` | `Skip` | MEASURED UI3-1 | 86/12/1 | |
| `run.card.tool_cancel` | `Cancel` | PROPOSAL (LR512 P2C-88 (d)) | 86/12/1 | The tool plate's word while a card is being picked (the level-up and the banish prompt), in mixed case as the tools are; `run.card.cancel` (`CANCEL`) stays for command plates. Room PROPOSAL of the text tools builder: the room of the other tool words (`run.card.tool_skip`, line 150) |
| `run.card.tool_skip_xp` | `+{xp} XP` | PROPOSAL (exact rules C6, actual Skip amount) | 86/11/1 | `skip_xp_share` of this level's experience, rounded down and never less than 1 (exact rule C5); always shown with `Skip` (LR234). A no-break space (U+00A0) stands before XP, so the figure and its unit stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.card.help_reroll` | `Redraw unheld choices. Guarantees stay.` | PROPOSAL (exact rules C6) | 340/11/2 | |
| `run.card.help_hold` | `Save an item for the next hand.` | PROPOSAL (exact rules C6) | 340/11/2 | |
| `run.card.help_banish` | `Remove an item for this run. You still choose.` | PROPOSAL (exact rules C6) | 340/11/2 | |
| `run.card.help_skip` | `Pass and regain part of this level's experience.` | PROPOSAL (exact rules C6) | 340/11/2 | |
| `run.card.tool_dim_reroll` | `No choices to redraw` | PROPOSAL (SCREENS-run Screen 20) | 340/11/2 | All shown cards are fixed |
| `run.card.tool_dim_used` | `Used this run` | PROPOSAL | 340/11/2 | Tool with no charge left |
| `run.card.tool_dim_hold` | `No item to hold` | PROPOSAL (LR493 P2C-194 (i)) | 340/11/2 | Hold holds a charge and no item card is on the hand |
| `run.card.tool_dim_banish` | `No item to banish` | PROPOSAL (LR493 P2C-194 (i)) | 340/11/2 | Banish holds a charge and no item card is on the hand |
| `run.card.tool_dim_skip` | `No item to skip` | PROPOSAL (LR493 P2C-194 (i)) | 340/11/2 | Skip on a hand of supplies alone |
| `run.card.hold_released` | `{item} is no longer a choice. Hold charge returned.` | PROPOSAL (the lead's ruling of Dec 11, 2026, pm289, under exact rules C3) | 340/11/2 | A reserve the rules released (exact rule C3: "If no longer legal, release and refund the charge, show why, and draw normally"). `{item}` is the name of the item let go, from the rules' event of the release. Shown on the hand that opens after the release, in the place of a tool's reason (LR489), until a tool's own line takes its place or the hand closes. Room PROPOSAL of the cards' builder: the room of the tools' reasons (`run.card.tool_dim_hold`); not measured with the longest item's name |
| `run.card.pick_hold` | `Choose a card to hold.` | PROPOSAL | 340/12/1 | After Hold is pressed |
| `run.card.pick_banish` | `Choose a card to banish.` | PROPOSAL | 340/12/1 | After Banish is pressed |
| `run.card.banish_title` | `BANISH?` | PROPOSAL | 313/16/1 | Banish confirm (LR38) |
| `run.card.banish_new` | `Remove {item} from choices for this run.` | PROPOSAL (exact rules C4) | 313/11/2 | Item not carried. The words end with a full stop, as the file's other prompt bodies do (the lead's mail of 8:21 PM MT, Dec 1, 2026); exact rules C4 gives the same words (the lead's mail of 8:36 PM MT). No line turns for the stop |
| `run.card.banish_carried` | `Keep {item}, but it cannot gain more ranks from cards or chests this run.` | PROPOSAL (exact rules C4) | 313/11/3 | Item already carried. The words end with a full stop, as the file's other prompt bodies do (the lead's mail of 8:21 PM MT, Dec 1, 2026); exact rules C4 gives the same words (the lead's mail of 8:36 PM MT). No line turns for the stop |
| `run.card.banish_confirm` | `BANISH` | PROPOSAL | 132/13/1 | |
| `run.card.cancel` | `CANCEL` | PROPOSAL | 132/13/1 | Shared Cancel on run prompts |

Retired key: `run.card.partner_none` (`Does not evolve`) is struck. Nothing draws it: no hand offers a final form (LR493 P2C-165 (a)), and on the Pause the Build row of a final form reads `Evolved` or `Fused` with no third line (LR498 P2C-179 (e) and (f)).

## 6. Boss warning and boss bar (Screens 1 to 3, 17, 18)

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `run.boss.kind_boss` | `BOSS` | PROPOSAL (SCREENS-run Screen 17) | 200/12/1 | Middle and last bosses of levels 1 to 9 |
| `run.boss.kind_giant` | `GIANT` | PROPOSAL (SCREENS-run Screen 17) | 200/12/1 | Giant fights |
| `run.boss.kind_dread` | `DREAD BOSS` | PROPOSAL (SCREENS-run Screen 17) | 200/12/1 | Stronger boss form |
| `run.boss.kind_runner` | `RUNNER` | PROPOSAL (SCREENS-run Screen 17) | 200/12/1 | Runner bosses |
| `run.boss.kind_lord` | `LORD` | PROPOSAL (SCREENS-run Screen 17 wrote LAND LORD; shortened) | 200/12/1 | Lords on level 10 |
| `run.boss.name_banner` | `{boss}` | PROPOSAL | 340/16/1 | Boss name in capitals on the warning banner, for 3 s |
| `run.boss.dread_name` | `Dread {base_boss}` | PROPOSAL | 220/11/1 | Stronger form's name; the build fills the base name, so one key serves all 48 bosses |
| `run.boss.bar_name` | `{boss}` | PROPOSAL | 220/11/1 | Boss bar name, centred above the bar |
| `run.boss.phase` | `Phase {phase} of {phases}` | PROPOSAL (UI2-1 drew `Phase 1/3`; written as words so a reader does not take it for a fraction) | 132/14/1 | Lord phase. No-break spaces (U+00A0) stand after Phase and before and after the word of, so the word and its progress stay on one line (the lead's mails of 10:02 PM and 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.boss.phase_break` | `Guarded` | PROPOSAL (SCREENS-run Screen 18 wrote Phase Break) | 80/14/1 | Lord between phases, cannot be hurt |
| `run.boss.escape` | `Escaping` | PROPOSAL (exact rules F3) | 120/11/1 | Runner's escape bar |
| `run.boss.escaped` | `{boss} got away.` | PROPOSAL | 340/12/1 | Runner leaves by its gate (LR32) |
| `run.boss.twin_label` | `One health for both` | PROPOSAL | 220/11/1 | Twin Forge-Wardens divider on the shared bar |
| `run.boss.stage_clear` | `Level clear` | PROPOSAL (LR92, asked by the lords designer as Stage clear; Level is the player's word for it, and Stage names mutation stages) | 120/14/1 | Caption under the boss bar when the level's last boss or lord falls, before Victory |

## 7. Chest, evolution and fusion (Screens 5 to 11, 21)

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `run.chest.title` | `TREASURE` | MEASURED UI13-1 | 300/24/1 | |
| `run.chest.gold` | `+{amount}` | MEASURED UI13-2 (`+60`), UI13-3 (`+150`), UI13-4 (`+250`) | 100/16/1 | The sum of every source: `chest_gold`, `chest_overflow_gold` and, in a war chest, `war_chest_gold` (LR356). Longest: `{amount}` `9,999`. MEASURED by Project Planner in `BALANCE.md` (lines 398, 404, 406, 410, 110; the lead's mail of 12:51 AM MT, Dec 2, 2026): the most one chest pays is (250 + 300 + 5 x 25) x 2.75 x 1.30 = 2,413 gold (a chest of five, a caught Runner's war chest, five items with no legal rank, land 8, Gold gain at rank 5). Four digits are laid for. The bound is the chest's alone: a run's total on the same block takes the bound its caller names. (LR512 P2C-24, LR512 P2C-194 (e)) |
| `run.chest.war_gold` | `War chest: +{amount}` | PROPOSAL (LR356) | 300/12/1 | One line under the chest summary's gold number, only for a war chest; room 300 pt, `fine`, 1 line |
| `run.chest.collect` | `COLLECT` | PROPOSAL (LR512 P2C-88 (c); UI13-1 paints `Collect`) | 180/14/1 | |
| `run.chest.skip` | `Skip` | PROPOSAL (SCREENS-run Screen 5, Skip cue) | 86/12/1 | |
| `run.chest.redraw` | `Redraw ({n})` | PROPOSAL (Systems section 6, `Redraw (1)`) | 140/14/1 | `chest_redraw_charges` left. Longest: `{n}` `9`. STATED `BALANCE.md` line 1046: `chest_redraw_charges` = 1. One digit is the bound: a setting of ten or more is a layout change. (LR512 P2C-24) |
| `run.chest.redraw_dim_used` | `Used this run` | PROPOSAL (LR355) | 300/12/2 | Reason line under a dimmed Redraw with no charge left; room 300 pt, `fine`, 2 lines |
| `run.chest.redraw_dim_none` | `Nothing to redraw in this chest` | PROPOSAL (LR355) | 300/12/2 | Reason line under a dimmed Redraw with a charge left and no other way to give the ranks |
| `run.chest.rank_change` | `Rank {from} to {to}` | PROPOSAL (SCREENS-run Screen 6 wrote Rank 3 -> 4) | 100/11/1 | Item rank before and after. A no-break space (U+00A0) stands after Rank, so the word and its figure stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.chest.overflow` | `No rank to give. Paid in gold: +{amount}` | PROPOSAL | 300/11/2 | `chest_overflow_gold` (exact rules D8) |
| `run.chest.choice_title_evolve` | `EVOLUTION READY` | PROPOSAL (SCREENS-run Screen 21) | 320/17/1 | One evolution ready, no fusion |
| `run.chest.choice_title_fuse` | `FUSION READY` | PROPOSAL (SCREENS-run Screen 21) | 320/17/1 | One fusion ready, no evolution |
| `run.chest.choice_title_multi` | `CHOOSE ONE CHANGE` | PROPOSAL (SCREENS-run Screen 21 wrote CHOOSE TRANSFORMATION) | 320/17/1 | Two or more changes ready |
| `run.chest.choice_badge_evolve` | `Evolution` | PROPOSAL | 80/11/1 | |
| `run.chest.choice_badge_fuse` | `Fusion` | PROPOSAL | 80/11/1 | |
| `run.chest.choice_uses_evolve` | `Uses {weapon} at rank 5. {relic} stays.` | PROPOSAL (LR13, relic stays) | 300/11/2 | A no-break space (U+00A0) stands after rank, so the word and its figure stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.chest.choice_uses_fuse` | `Uses {weapon_a} and {weapon_b}. One weapon slot is freed.` | PROPOSAL (LR13) | 300/11/3 | |
| `run.chest.choice_mount_one` | `Your mount gains {stage}.` | PROPOSAL | 300/11/1 | Stage the change shows |
| `run.chest.choice_mount_two` | `Your mount gains {stage} and {stage_b}.` | PROPOSAL (exact rules D4) | 300/12/2 | Fusion: use both parents' named stage 3s with their separate icons |
| `run.chest.choice_closes` | `{weapon} can no longer evolve this run.` | PROPOSAL (LR25) | 300/14/2 | Unevolved fusion parent |
| `run.chest.choice_closes_both` | `Neither {weapon_a} nor {weapon_b} can evolve this run.` | PROPOSAL (LR25, exact rules D4) | 300/14/3 | Both unevolved fusion parents |
| `run.chest.choice_closes_fusion` | `{weapon} can no longer be fused this run.` | PROPOSAL (LR25) | 300/14/2 | Only if a recipe is actually closed; never merely because a parent evolved. No state shows this with the six fusions of the catalogue (each of the twelve parents is in one fusion only). Kept for a catalogue where a weapon is a parent of two (LR478). |
| `run.chest.choice_keeps_fusion` | `{weapon} can still be fused at a later chest.` | PROPOSAL (exact rules D3) | 300/14/2 | Evolved form of a parent whose fusion remains possible |
| `run.chest.not_now` | `NOT NOW` | PROPOSAL (exact rules D3) | 180/14/1 | |
| `run.chest.not_now_helper` | `Take ranks instead. The change stays ready for a later chest.` | PROPOSAL | 340/11/2 | |
| `run.evolve.title` | `EVOLUTION` | MEASURED UI14-1 | 300/24/1 | |
| `run.fuse.title` | `FUSION` | MEASURED UI14-2 | 300/24/1 | |
| `run.evolve.continue` | `CONTINUE` | PROPOSAL (LR512 P2C-88 (c); UI14-1 paints `Continue`) | 180/14/1 | |
| `run.evolve.recipe` | `{base_weapon} + {relic}` | PROPOSAL (G2R-13 Part 2 P2-54 (`evolution O7`, LR76)) | 250/14/1 | Moment 3: the recipe line on its parchment strip, in `small`. The blank is `{base_weapon}`, not the ruling's `{weapon}` (PROPOSAL of the text tools builder, by G2R-13 Part 2 P2-60: a relic evolves a base weapon). Room PROPOSAL: the card's 250 pt of `run.fuse.slot_freed`; MEASURED widest fill 228.8 pt at 14, widest real pair 204.7. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 32 characters at 14 pt; it makes 2 lines of these words, the longest of 27 characters, for a room of 1 line), the real measure passes it (1 line, the widest 228.8 pt in Vollkorn 700), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)). |
| `run.fuse.slot_freed` | `One weapon slot freed` | PROPOSAL (SCREENS-run Screen 10) | 250/11/1 | |
| `run.fuse.recipe` | `{weapon_a} + {weapon_b}` | PROPOSAL (G2R-13 Part 2 P2-54 (`evolution O7`, LR76)) | 250/14/2 | Moment 3 of a fusion: the recipe line. An evolved weapon can be a parent (`GAME-PLAN-systems.md` line 218), so the blanks stay `{weapon_a}`, `{weapon_b}`. Room PROPOSAL of the text tools builder: 250 pt, two lines; MEASURED widest fill 336.1 pt at 14, widest real pair 264.0 |

Retired drawn word: UI14-1 and UI14-3 drew `Damage +100%` and UI14-2 drew `Fire damage +100%` on the resting card. `SCREENS-run.md` Screens 9 to 11 replace them with the form's own line, so the resting card shows the evolved or fusion line from section 9 (MEASURED, retired by that screen verdict and LR13).

## 8. Pause, Leave, Restart, Revive, controller lost (Screens 12, 22, 23, 24)

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `run.pause.title` | `PAUSED` | MEASURED UI11-1 | 300/24/1 | |
| `run.pause.resume` | `RESUME` | MEASURED UI11-1 | 293/13/1 | |
| `run.pause.settings` | `SETTINGS` | MEASURED UI11-1 | 293/13/1 | |
| `run.pause.restart` | `RESTART` | PROPOSAL (LR59) | 293/13/1 | |
| `run.pause.leave` | `LEAVE` | PROPOSAL (LR59; drawn `QUIT RUN` is MEASURED, retired) | 293/13/1 | |
| `run.pause.tab_build` | `BUILD` | PROPOSAL (SCREENS-run Screen 12) | 94.5/18/1 | Tab label, 15 pt (LR244; 12 pt until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 140/15/1. |
| `run.pause.tab_stats` | `STATS` | PROPOSAL (SCREENS-run Screen 12) | 94.5/18/1 | Tab label, 15 pt (LR244; 12 pt until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 140/15/1. |
| `run.pause.stat_time` | `Time` | PROPOSAL | 180/11/1 | |
| `run.pause.stat_gold` | `Gold so far` | PROPOSAL (D54) | 180/11/1 | |
| `run.pause.stat_hits` | `Hits taken` | PROPOSAL (D54) | 180/11/1 | |
| `run.pause.stat_kills` | `Kills` | PROPOSAL | 180/11/1 | |
| `run.pause.stat_damage` | `Damage dealt` | PROPOSAL (D54) | 180/11/1 | Heading over each weapon's damage so far |
| `run.pause.stat_health` | `Health` | PROPOSAL (SCREENS-run Screen 12) | 180/11/1 | Value uses `run.hud.health` |
| `run.pause.stat_armour` | `Armour` | PROPOSAL (BALANCE-build, Stat order and limits) | 180/11/1 | Flat HP off incoming hits before the armour floor |
| `run.pause.stat_speed` | `Ride speed` | PROPOSAL (BALANCE-build, Stat order and limits) | 180/11/1 | Capped normal speed in L/s before steering and terrain |
| `run.pause.stat_might` | `Damage multiplier` | PROPOSAL (BALANCE-build, Stat order and limits) | 180/11/1 | Build layer only, not attack-local or target factors |
| `run.pause.stat_area` | `Area multiplier` | PROPOSAL (BALANCE-build, Stat order and limits) | 180/11/1 | Multiplier for eligible lengths, before viewport clipping |
| `run.pause.stat_attack_rate` | `Attack rate` | PROPOSAL (BALANCE-build, Stat order and limits) | 180/11/1 | Rate multiplier for eligible cooldowns, not seconds off every weapon |
| `run.pause.stat_crit` | `Critical chance` | PROPOSAL (BALANCE-build, Critical hits and Luck) | 180/11/1 | Effective percentage per eligible direct hit |
| `run.pause.stat_chest_luck` | `Chest luck bonus` | PROPOSAL (BALANCE-build, Critical hits and Luck) | 180/11/1 | Percentage points moved from eligible one-item rolls; no generic Luck stat |
| `run.pause.stat_pickup` | `Pickup range` | PROPOSAL (BALANCE-build, Stat order and limits) | 180/11/1 | Effective gems-and-gold radius in L |
| `run.pause.stat_reroll_left` | `Rerolls left` | PROPOSAL (exact rules C1) | 180/11/1 | Live remaining count |
| `run.pause.stat_banish_left` | `Banishes left` | PROPOSAL (exact rules C1) | 180/11/1 | Live remaining count |
| `run.pause.stat_hold_left` | `Holds left` | PROPOSAL (exact rules C1) | 180/11/1 | Live remaining count |
| `run.pause.stat_redraw_left` | `Chest redraws left` | PROPOSAL (exact rules D6) | 180/11/1 | 0 if not owned; otherwise remaining count |
| `run.pause.stat_revive_left` | `Revives left` | PROPOSAL (exact rules G1) | 180/11/1 | 0 if not owned; otherwise remaining count |
| `run.pause.stat_value` | `{stat_value}` | PROPOSAL (SCREENS-run Screen 12) | 120/11/1 | Local number and unit; decimal precision appropriate to the value |
| `run.pause.item_rank` | `Rank {rank}` | PROPOSAL | 80/11/1 | A no-break space (U+00A0) stands after Rank, so the word and its figure stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.pause.item_evolved` | `Evolved` | PROPOSAL (LR498 P2C-179 (f)) | 80/11/1 | Build row of an evolved weapon on the Pause: it stands where `run.pause.item_rank` stands on a ranked row; no pips and no third line (LR498 P2C-179 (e)). The room and the size are those of `run.pause.item_rank` |
| `run.pause.item_fused` | `Fused` | PROPOSAL (LR498 P2C-179 (f)) | 80/11/1 | Build row of a fused weapon on the Pause: it stands where `run.pause.item_rank` stands on a ranked row; no pips and no third line (LR498 P2C-179 (e)). The room and the size are those of `run.pause.item_rank` |
| `run.pause.leave_title` | `LEAVE THE RUN?` | PROPOSAL (SCREENS-run Screen 22 wrote LEAVE RUN?) | 313/16/1 | |
| `run.pause.leave_save_btn` | `SAVE AND LEAVE` | PROPOSAL (LR59) | 293/13/1 | |
| `run.pause.leave_save_desc` | `Your run is kept. Resume it from the menu.` | PROPOSAL | 313/11/2 | |
| `run.pause.leave_end_btn` | `END THE RUN` | PROPOSAL (LR59) | 293/13/1 | |
| `run.pause.leave_end_desc` | `You keep {amount} gold. No survival or clear bonuses.` | PROPOSAL (exact rules G6) | 313/11/2 | Collected gold x `gold_kept_on_death`, rounded down once. A no-break space (U+00A0) stands before gold, so the figure and its unit stay on one line (the lead's mails of 9:43 PM and 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.pause.leave_cancel` | `CANCEL` | PROPOSAL (LR59) | 293/13/1 | |
| `run.pause.restart_title` | `RESTART THE LEVEL?` | PROPOSAL (SCREENS-run Screen 22 wrote RESTART RUN?) | 313/16/1 | |
| `run.pause.restart_desc` | `You keep {amount} gold. No survival or clear bonuses.` | PROPOSAL (exact rules G6) | 313/11/2 | As `run.pause.leave_end_desc`. A no-break space (U+00A0) stands before gold, so the figure and its unit stay on one line (the lead's mails of 9:43 PM and 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.pause.restart_btn` | `RESTART` | PROPOSAL | 132/13/1 | |
| `run.pause.restart_kept` | `Kept {amount} gold from the last run.` | PROPOSAL | 361/11/1 | Brief line as the restarted level opens. A no-break space (U+00A0) stands before gold, so the figure and its unit stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.pause.end_title` | `END THE RUN?` | PROPOSAL (exact rules G6: End the run needs its own confirmation) | 313/16/1 | Title of the confirmation that End the run opens. Its body is `run.pause.leave_end_desc`, its buttons `run.pause.leave_end_btn` and `run.pause.leave_cancel`; Cancel has the focus as it opens |
| `run.revive.title` | `FALLEN` | PROPOSAL (SCREENS-run Screen 23) | 313/17/1 | |
| `run.revive.subline` | `Rise with {pct}% health. Revives left this run: {n}` | PROPOSAL | 313/11/2 | `revive_health`, `revive_charges` left. Longest: `{pct}` `50`, `{n}` `1`. STATED `BALANCE.md` line 117: one revive in every run, back on the field at 50% health; line 1019: `revive_health` 0.50; line 1047: `revive_charges` 1; `SCREENS-run.md` line 1086 gives the same line. The prompt is shown only while a revive is left. Two digits and one digit are laid for: 100% or ten revives is a layout change. (LR512 P2C-24 (asked by the Results writer, Dec 1, 2026, for LR499 P2C-100 (a))). A no-break space (U+00A0) stands before health, so the figure and its unit stay on one line (the lead's mails of 9:43 PM and 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.revive.rise` | `RISE AGAIN` | PROPOSAL (exact rules G1) | 293/13/1 | |
| `run.revive.fall` | `FALL` | PROPOSAL (exact rules G1) | 293/13/1 | |
| `run.ctrl.lost_title` | `CONTROLLER LOST` | PROPOSAL (SCREENS-run Screen 24 wrote CONTROLLER DISCONNECTED) | 307/15/1 | |
| `run.ctrl.lost_body` | `Connect it again, or carry on with keys, mouse or touch. The run waits until you press a button.` | PROPOSAL (exact rules I5) | 307/11/3 | A no-break space (U+00A0) stands between carry and on, so the verb and its word stay on one line (LR512 P2C-194 (e); the lead's mail of 1:52 AM MT, Dec 2, 2026, point 4): copy this row, do not retype it. Showcase wording. The wording for touch and for an app is kept in `STORES.md` section 16 (LR513 S6) |
| `run.ctrl.lost_resume` | `RESUME` | PROPOSAL | 160/13/1 | |

## 9. Victory and Defeat (Screens 13 and 14)

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `run.victory.title` | `VICTORY` | MEASURED UI11-2 | 300/28/1 | |
| `run.defeat.title` | `DEFEAT` | MEASURED UI11-4 | 300/28/1 | |
| `run.result.time` | `TIME` | MEASURED UI11-2 | 100/12/1 | Value beside it is `{clock}` |
| `run.result.kills` | `KILLS` | MEASURED UI11-2 | 100/12/1 | |
| `run.result.gold` | `GOLD` | MEASURED UI11-2 | 100/12/1 | |
| `run.result.level` | `LEVEL` | PROPOSAL (D55, run level) | 100/12/1 | |
| `run.result.damage_heading` | `Damage by weapon` | PROPOSAL (D55) | 180/12/1 | |
| `run.result.damage_dps` | `{dps} DPS` | PROPOSAL (SCREENS-run Screens 13 and 14) | 105/11/1 | Optional value in the existing results row when known; does not open another view. Longest: `{dps}` `9,999`. No rule of play caps it; the bound is a PROPOSAL of the text tools builder, accepted (LR512 P2C-94 (f)). STATED `BALANCE.md` line 162, from the model's arithmetic: the whole build's ceiling, all six weapons evolved with all upgrades, is 3,960 crowd DPS, and one weapon is a share of it; the largest in the sample runs of lines 705 to 722 is 103. Four digits are laid for. (LR512 P2C-24 (asked by the Results writer, 6:17 AM MT, Dec 1, 2026)). A no-break space (U+00A0) stands before DPS, so the figure and its unit stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.result.collected` | `Collected` | PROPOSAL (SCREENS-run Screen 13) | 180/12/1 | |
| `run.result.ground_chests` | `Unopened chests` | PROPOSAL (SCREENS-run Screen 13 wrote Ground Chests) | 180/12/1 | LR26 |
| `run.result.survival_bonus` | `{n, plural, one {Survival bonus, 1 quarter} other {Survival bonus, # quarters}}` | PROPOSAL | 180/12/1 | Quarters survived x `quarter_bonus`. Longest: `{n}` `3`. STATED `BALANCE.md` line 1007: `quarter_bonus_marks` are three, a quarter, a half and three quarters of the level's length; a clear pays the three it has passed. (LR512 P2C-24 (asked by the Results writer, 6:17 AM MT, Dec 1, 2026)). A no-break space (U+00A0) stands between the number and quarter or quarters in both forms, so the number never ends a line and the label breaks after the comma (LR499 P2C-112 (c)): copy this row, do not retype it. |
| `run.result.clear_bonus` | `Clear bonus` | PROPOSAL | 180/12/1 | `clear_bonus`, `lord_clear_bonus` |
| `run.result.first_clear_bonus` | `First clear bonus` | PROPOSAL | 180/12/1 | `first_clear_bonus`, `lord_first_clear_bonus` |
| `run.result.gold_kept` | `Gold kept` | PROPOSAL (LR22) | 180/12/1 | `gold_kept_on_death` |
| `run.result.gold_lost` | `Gold lost` | PROPOSAL (SCREENS-run wrote Gold not kept) | 180/12/1 | |
| `run.result.base_pay` | `Base pay` | PROPOSAL (SCREENS-run wrote Defeat Floor) | 180/12/1 | `defeat_floor` |
| `run.result.banked` | `Already in your purse` | PROPOSAL (SCREENS-run wrote Already banked) | 180/11/1 | Gold is saved at settlement (exact rules G3) |
| `run.result.weapon_revealed` | `Weapon revealed: {weapon}` | PROPOSAL (exact rules E3) | 313/11/1 | |
| `run.result.weapon_price` | `Buy it in the Store or Loadout for {price} gold.` | PROPOSAL | 313/11/2 | `price_found_weapon_base`, `price_found_weapon_step`. A no-break space (U+00A0) stands before gold, so the figure and its unit stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.result.mount_won` | `Mount won: {mount}` | PROPOSAL | 313/11/1 | Mount from `GAME-PLAN-catalogue.md`, including `White Hart` after The Gloaming Queen; cosmetic look, same stats |
| `run.result.land_open` | `{land} is open.` | PROPOSAL | 313/11/1 | Next land after a lord's first defeat |
| `run.result.look_won` | `Look won: {look}` | PROPOSAL | 313/11/1 | Achievement reward granted at settlement |
| `run.result.achievement_moved` | `{achievement}: {done} of {count}` | PROPOSAL (Systems D43, a line on Results when a count moves) | 313/11/1 | No-break spaces (U+00A0) stand before and after the word of, so the two figures of the progress stay on one line (the lead's mail of 10:02 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.victory.next` | `NEXT LEVEL` | PROPOSAL (Systems section 11; the drawn `CONTINUE` is MEASURED and stands on a lord's level as `run.victory.continue`, LR374) | 150/13/1 | |
| `run.victory.continue` | `CONTINUE` | PROPOSAL (LR374) | 150/13/1 | The main button on every lord's level, in the place and room of `run.victory.next` |
| `run.result.upgrades` | `UPGRADES` | PROPOSAL (Systems section 11) | 150/13/1 | |
| `run.result.retry` | `RETRY` | MEASURED UI11-4 | 150/13/1 | |
| `run.result.main_menu` | `MAIN MENU` | MEASURED UI11-4 | 150/13/1 | |
| `run.defeat.ring_heading` | `{boss}` | PROPOSAL (LR68) | 313/11/1 | Boss whose ring the knight fell in; its health bar as it stood shows under it, no escape bar for a Runner |
| `run.defeat.ring_heading_lord` | `{boss}, Phase {phase} of {phases}` | PROPOSAL (LR68; SCREENS-run sample `Castellan Vane, Phase 2 of 3`) | 313/11/1 | Lord, with its phase marks on the bar. No-break spaces (U+00A0) stand after Phase and before and after the word of, so the word and its progress stay on one line (the lead's mails of 10:02 PM and 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `run.defeat.first_buy_hint` | `Your gold can buy {upgrade}.` | PROPOSAL (LR58) | 313/11/2 | First defeat only, on its own line beside `UPGRADES` and outside the button's plate (LR318); the build names a rank or a starter the wallet really covers |

## 10. Title, Main menu, Resume and save prompts

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `menu.title.logo` | `DUSK KNIGHT` | PROPOSAL (Systems section 11; drawn `ROUGELITE` is MEASURED, retired) | 300/28/1 | Game name; the painted logo carries it, this key is its read-out text |
| `menu.title.ride` | `RIDE` | PROPOSAL (SCREENS-menus, Title) | 300/22/1 | First launch |
| `menu.title.main_menu` | `MAIN MENU` | PROPOSAL (SCREENS-menus, Title) | 300/22/1 | Returning Title |
| `menu.title.resume` | `RESUME` | MEASURED UI10-3 | 300/22/1 | Only with a valid saved run, or as the heading of the dark card of a run this build cannot read (LR390) |
| `menu.app.name` | `Dusk Knight` | PROPOSAL | 90/12/1 | Name under the app icon (UI9-4). The system draws this label: it never takes the game's Text size (the lead's mail of 9:31 PM MT, Dec 1, 2026). A no-break space (U+00A0) stands between Dusk and Knight, so the game's name never breaks across two lines (the lead's mail of 9:12 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.main.level_select` | `LEVEL SELECT` | MEASURED UI10-3 | 300/22/1 | |
| `menu.main.upgrades` | `UPGRADES` | MEASURED UI10-3 | 300/22/1 | |
| `menu.main.store` | `STORE` | MEASURED UI10-3 | 90/16/1 | With the build setting `packs` on, the word stands in the room the row of `menu.main.packs` gives |
| `menu.main.stable` | `STABLE` | MEASURED UI10-3 | 90/16/1 | With the build setting `packs` on, the word stands in the room the row of `menu.main.packs` gives |
| `menu.main.codex` | `CODEX` | MEASURED UI10-3 | 90/16/1 | With the build setting `packs` on, the word stands in the room the row of `menu.main.packs` gives |
| `menu.main.packs` | `PACKS` | PROPOSAL (LR516 P2C-184 (l)) | 59.5/15/1 | The fourth `dock` door on Main, after `menu.main.codex` (LR516 P2C-184 (c)). Drawn only where the build setting `packs` is on (LR516 P2C-184 (b)). Room: the word's room in the door on the upright phone, where the four doors stand in one row with each icon over its word (LR500 P2C-189 (a)): a door 79.5 pt wide less the plate's frame of 8 pt at each side leaves 63.5 pt, and the longest of the four words leaves 2 pt or more at each side (LR500 P2C-191 (b)), so the room is 59.5 pt, the word at 15 on one line and not growing with the Text size (LR512 P2C-192 (f), which replaces 63.5/16.5/1 in LR512 P2C-190 (n); the row read 63.5/16.5/1 until 6:26 PM MT, Dec 1, 2026), MEASURED by the Title writer on `research/round7/compose/layouts/main_menu/packs_saved_upright_phone.json` (its mail of 6:05 PM MT, Dec 1, 2026; LR512 P2C-61 (e)). Where packs are on, `menu.main.store`, `menu.main.stable` and `menu.main.codex` stand in the same room (`STABLE`, the longest, is 57.6 pt of the 59.5, MEASURED by the Title writer and by the text tools builder); their rows keep the room they have without packs |
| `menu.main.new` | `NEW` | MEASURED UI10-3 | 44/11/1 | Badge on an entry with something new |
| `menu.main.view_victory` | `VIEW VICTORY` | PROPOSAL (exact rules F6) | 290/16/1 | |
| `menu.main.land_line` | `{land} • Level {level}` | MEASURED UI10-3 shape (`Borderland Keep • Level 4 • Best 8:21`), last part retired by LR14 | 290/16/1 | Last land and level played. A no-break space (U+00A0) stands after Level, so the word and its figure stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.main.longest` | `Longest survived {clock}` | PROPOSAL (LR14) | 290/16/1 | Best time on an uncleared level; left off until a run on that level has ended |
| `menu.main.codex_lock` | `Defeat your first boss` | PROPOSAL (SCREENS-menus, D48) | 312/16/2 | |
| `menu.main.stable_lock` | `Trigger your first mutation` | PROPOSAL (SCREENS-menus, D48) | 312/16/2 | |
| `menu.resume.title` | `RESUME RUN` | PROPOSAL (SCREENS-menus) | 312/22/1 | |
| `menu.resume.level` | `Level {level}` | PROPOSAL (SCREENS-menus) | 150/16/1 | Land name shows above it as `{land}`. A no-break space (U+00A0) stands after Level, so the word and its figure stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.resume.land` | `{land}` | PROPOSAL | 150/16/2 | |
| `menu.resume.clock` | `Saved time {clock}` | PROPOSAL (SCREENS-menus) | 150/16/2 | A no-break space (U+00A0) stands between Saved and time, so the line breaks only before the clock (LR500 P2C-111 (d)): copy this row, do not retype it. |
| `menu.resume.boss_note` | `This fight restarts at its warning. The boss returns at full health.` | PROPOSAL (SCREENS-menus, exact rules H5) | 312/16/3 | Only when saved in a boss fight |
| `menu.resume.resume` | `RESUME` | PROPOSAL | 132/16/1 | |
| `menu.resume.abandon` | `ABANDON` | PROPOSAL (SCREENS-menus) | 132/16/1 | |
| `menu.resume.incompatible` | `This run is from an older version of the game and cannot be resumed.` | PROPOSAL (LR390) | 312/16/3 | Reason line under the dimmed `RESUME` for a saved run this build cannot read |
| `menu.resume.discard` | `DISCARD RUN` | PROPOSAL (LR390) | 132/16/1 | Stands in the place of `ABANDON` for such a run |
| `menu.resume.discard_title` | `DISCARD THIS RUN?` | PROPOSAL (LR390) | 312/22/1 | Title of the discard prompt |
| `menu.resume.discard_body` | `It cannot be resumed. Your gold and unlocks stay as they are.` | PROPOSAL (LR390) | 312/16/3 | Body of the discard prompt |
| `menu.resume.discard_btn` | `DISCARD` | PROPOSAL (LR390) | 132/16/1 | Confirm button of the discard prompt |
| `menu.common.back` | `BACK` | PROPOSAL | 90/16/1 | The control is an arrow in an icon box (LR242); this word is its name on the key legend and for a screen reader |
| `menu.common.close` | `CLOSE` | PROPOSAL | 90/16/1 | The X icon box on a panel (LR242); its name on the key legend and for a screen reader |
| `menu.common.cancel` | `CANCEL` | PROPOSAL | 132/16/1 | |
| `menu.common.confirm` | `CONFIRM` | PROPOSAL | 132/16/1 | |
| `menu.common.continue` | `CONTINUE` | PROPOSAL | 132/16/1 | |
| `menu.abandon.title` | `ABANDON THIS RUN?` | PROPOSAL (SCREENS-menus) | 312/22/1 | From Resume |
| `menu.abandon.title_ride` | `ABANDON AND RIDE?` | PROPOSAL (SCREENS-menus) | 312/22/1 | Ride would replace a saved run |
| `menu.abandon.action` | `ABANDON` | PROPOSAL (LR500 P2C-26) | 132/16/1 | The action of the Abandon prompt on both of its titles, in place of `menu.common.confirm` (`CONFIRM`): a button that names its act is read without its title. Room as `menu.resume.abandon` (line 331) |
| `menu.abandon.body` | `You keep {amount} gold. No survival or clear bonuses.` | PROPOSAL (exact rules G6) | 312/16/3 | Saved collected gold x `gold_kept_on_death`, rounded down once. A no-break space (U+00A0) stands before gold, so the figure and its unit stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.abandon.receipt` | `Run abandoned. {amount} gold kept.` | PROPOSAL | 312/16/2 | Main menu after Confirm from Resume (exact rules G6). A no-break space (U+00A0) stands before gold, so the figure and its unit stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.save.import_title` | `IMPORT SAVE` | PROPOSAL (SCREENS-menus) | 312/22/1 | |
| `menu.save.import_version` | `Save version {version}` | PROPOSAL (SCREENS-menus) | 312/16/1 | |
| `menu.save.import_cleared` | `Lands and levels cleared` | PROPOSAL (SCREENS-menus) | 200/16/2 | Value beside it |
| `menu.save.import_gold` | `Gold` | PROPOSAL (SCREENS-menus) | 200/16/1 | |
| `menu.save.import_mounts` | `Unlocked mounts` | PROPOSAL (SCREENS-menus) | 200/16/1 | |
| `menu.save.import_weapons` | `Unlocked weapons` | PROPOSAL (SCREENS-menus) | 200/16/1 | |
| `menu.save.import_warning` | `This replaces this profile and any saved run. It does not combine them.` | PROPOSAL (SCREENS-menus wrote ride) | 312/16/3 | |
| `menu.save.import_btn` | `IMPORT` | PROPOSAL | 132/16/1 | |
| `menu.save.import_invalid` | `This code could not be read. Your save has not changed.` | PROPOSAL (exact rules H8, LR85) | 312/16/3 | Code that fails the base64url or check step |
| `menu.save.import_newer` | `This code is from a newer version of Dusk Knight. Update the game to use it. Your save has not changed.` | PROPOSAL (LR85) | 312/16/4 | Version above `account_schema_version` or `run_schema_version`. A no-break space (U+00A0) stands between Dusk and Knight, so the game's name never breaks across two lines (the lead's mail of 9:12 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.save.import_unknown` | `This code holds an item this version does not know. Your save has not changed.` | PROPOSAL (LR85) | 312/16/3 | Unknown key or id |
| `menu.save.import_paste` | `Paste your save code here.` | PROPOSAL | 312/16/2 | Empty code field |
| `menu.save.export_done` | `Save code copied.` | PROPOSAL | 312/16/1 | After Export |
| `menu.save.delete1_title` | `DELETE LOCAL SAVE?` | PROPOSAL (SCREENS-menus) | 312/22/1 | |
| `menu.save.delete1_body` | `This removes progress and any saved run on this device only.` | PROPOSAL (SCREENS-menus wrote ride) | 312/16/3 | |
| `menu.save.delete2_title` | `DELETE THIS SAVE FOR GOOD?` | PROPOSAL (SCREENS-menus) | 312/22/2 | |
| `menu.save.delete2_body` | `This cannot be undone. Exports and saves on other devices are not affected.` | PROPOSAL (SCREENS-menus) | 312/16/3 | |
| `menu.save.delete_btn` | `DELETE SAVE` | PROPOSAL (SCREENS-menus) | 132/16/1 | |
| `menu.save.cannot_save` | `Progress cannot be saved` | PROPOSAL (exact rules H7) | 312/16/2 | Banner while storage fails |
| `menu.save.retry` | `Retry save` | PROPOSAL (exact rules H7) | 132/16/1 | |
| `menu.save.export_btn` | `Export code` | PROPOSAL (exact rules H7) | 132/16/1 | |
| `menu.save.export_code` | `EXPORT CODE` | PROPOSAL (LR512 P2C-88 (d)) | 323/23/1 | The gold plate of the prompt for a save that cannot be read (`save_notices/incompatible`), over `PLAY WITHOUT SAVING` and `DELETE SAVE`; `menu.save.export_btn` (`Export code`) stays for the small plates in notices. Room PROPOSAL of the text tools builder, by the rule of LR512 P2C-61 (e) (the upright phone's box in the layout that draws it): MEASURED on `research/round7/compose/layouts/save_notices/incompatible_upright_phone.json`, 6:35 AM MT, Dec 1, 2026: 323 pt wide at 23, one line (the word is 164.4 pt) |
| `menu.save.other_tab` | `Dusk Knight is open in another tab` | PROPOSAL (exact rules H6) | 312/16/2 | Read-only notice. On a view where the banner of rule BN stands, the banner is rule DR's one reason line for everything its condition dims, and the sentence is not drawn a second time (LR500 P2C-111 (b)). A no-break space (U+00A0) stands between Dusk and Knight, so the game's name never breaks across two lines (the lead's mail of 9:12 PM MT, Dec 1, 2026): copy this row, do not retype it. Showcase wording; not shown in the store build (`game-plan/STORES.md` section 16). |
| `menu.save.take_over` | `Take over` | PROPOSAL (exact rules H6) | 132/16/1 | |
| `menu.save.incompatible_title` | `SAVE NOT LOADED` | PROPOSAL (G2R-13 Part 2 P2-54 (`remap_keys 10`)) | 312/32/1 | Title of the panel for a save this build cannot read, in `display2` under its seal; stands before `menu.save.incompatible`. Room PROPOSAL of the text tools builder: the prompt's 312 pt; MEASURED 294.6 pt at 32. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 14 characters at 32 pt; it makes 2 lines of these words, the longest of 8 characters, for a room of 1 line), the real measure passes it (1 line, the widest 299.4 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)). |
| `menu.save.incompatible` | `This save is from a newer version. Update the game, or export the code to keep it.` | PROPOSAL (exact rules H9) | 312/16/4 | Recovery for data the build cannot read. Shown when the save is from a newer version (LR409) |
| `menu.save.unreadable` | `This save is damaged and cannot be read. Export the code to keep what is left, or play without saving.` | PROPOSAL of Project Planner, Nov 30, 2026 (read with LR409) | 312/16/4 | Shown in the place of `menu.save.incompatible` when the save is broken and not from a newer version |
| `menu.save.play_unsaved` | `PLAY WITHOUT SAVING` | PROPOSAL (LR409; capitals LR512 P2C-88 (c)) | 132/16/2 | Second button on the view for a save this build cannot read. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 11 characters at 16 pt; it makes 3 lines of these words, the longest of 7 characters, for a room of 2 lines), the real measure passes it (2 lines, the widest 123.9 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)). |
| `menu.mount_won.title` | `MOUNT WON` | PROPOSAL (SCREENS-menus) | 300/28/1 | |
| `menu.mount_won.name` | `{mount_caps}` | PROPOSAL (SCREENS-menus, `GIANT BOAR`, `WHITE HART`, `GRYPHON`) | 300/22/1 | Mount from `GAME-PLAN-catalogue.md` |
| `menu.mount_won.continue` | `CONTINUE` | PROPOSAL | 132/16/1 | |
| `menu.ending.title` | `DUSK KNIGHT` | PROPOSAL (SCREENS-menus, Ending) | 300/28/1 | Ending prose is UNKNOWN (section 18) |
| `menu.credits.title` | `CREDITS` | PROPOSAL (SCREENS-menus) | 300/28/1 | Credit names are UNKNOWN |
| `menu.credits.to_map` | `WORLD MAP` | PROPOSAL (SCREENS-menus) | 132/16/1 | |

## 11. Menus

### 11a. World map and land view (UI12-1, UI12-2)

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `menu.map.title` | `WORLD MAP` | MEASURED UI12-1 | 300/28/1 | |
| `menu.map.land_name` | `{land_caps}` | MEASURED UI12-1 (land names in capitals) | 200/14/1 | |
| `menu.map.land_count` | `{n}/10` | MEASURED UI12-1 (`3/10`); kept as the one exception to `{done} of {count}` because `10 of 10` is 8 characters and the room holds 7 | 60/14/1 | Levels cleared in the land |
| `menu.map.land_lock` | `Beat {lord}` | PROPOSAL (SCREENS-menus) | 312/16/2 | Previous land's lord |
| `menu.map.lock_place` | `{land} • Level 10` | PROPOSAL (SCREENS-menus wrote a middle dot; the drawn separator on UI10-3 is a bullet) | 312/16/1 | Second line of a lord lock. A no-break space (U+00A0) stands after Level, so the word and its figure stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.map.enter` | `ENTER` | PROPOSAL (LR460 (5)) | 132/16/1 | The land's action in the World Map's land tip (LR414); opens the Land view; room as `menu.land.start` |
| `menu.land.level` | `LEVEL {level}` | MEASURED UI12-2 (`LEVEL 4`) | 312/22/1 | A no-break space (U+00A0) stands after LEVEL, so the word and its figure stay on one line (the lead's mail of 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.land.featured` | `FEATURED EVENT` | PROPOSAL (SCREENS-menus) | 312/16/1 | Event name from Systems section 9 shows under it. The row names what happens in play on that level; a found weapon is not an event and has its own row, `menu.land.found_hint` (LR502 P2C-106 (b)) |
| `menu.land.bosses` | `BOSSES` | MEASURED UI12-2 | 312/16/1 | Boss names and times under it, `{boss}` at 252 and `{clock}` at 44 |
| `menu.land.boss_row` | `{boss}` | PROPOSAL | 252/16/2 | |
| `menu.land.boss_time` | `{clock}` | PROPOSAL | 44/16/1 | Two digits of minutes: `03:30`, `07:00`, `10:00` (LR502 P2C-106 (a)) |
| `menu.land.length` | `LENGTH {clock}` | MEASURED UI12-2 (`LENGTH 10:00`) | 290/16/1 | |
| `menu.land.longest` | `Longest survived {clock}` | PROPOSAL (LR14; drawn `BEST TIME 8:21` is MEASURED, retired) | 290/16/1 | Left off until a run on that level has ended |
| `menu.land.first_clear` | `FIRST CLEAR REWARD` | PROPOSAL (SCREENS-menus) | 290/16/1 | Coin and `+{amount}` beside it |
| `menu.land.first_clear_value` | `+{amount}` | PROPOSAL | 90/16/1 | `first_clear_bonus`, `lord_first_clear_bonus` |
| `menu.land.cleared` | `Cleared` | PROPOSAL (LR14) | 150/16/1 | |
| `menu.land.best_lord` | `Best lord fight` | PROPOSAL (LR68) | 290/16/1 | Best lord health bar with phase marks under it |
| `menu.land.level_lock` | `Win the level before` | PROPOSAL (SCREENS-menus) | 312/16/2 | |
| `menu.land.found_hint` | `A weapon can be found on this level` | PROPOSAL (SCREENS-menus wrote ride) | 312/16/2 | Dark found-weapon shape. A found weapon is told by this row with the seal's badge, then by `menu.land.found_named` once revealed, on every level that holds one (LR502 P2C-106 (b)): Levels 5 and 8 of land 1 and Level 3 of lands 2 to 7 (`GAME-PLAN-systems.md` lines 187 and 684). It stands over FEATURED EVENT where a level holds both rows (LR502 P2C-112 (f)) |
| `menu.land.found_named` | `Found here: {weapon}` | PROPOSAL (LR418) | 312/16/2 | Takes the place of `menu.land.found_hint` once the level's weapon is revealed |
| `menu.land.start` | `START` | MEASURED UI12-2 | 132/16/1 | |


Featured event names on the level panel (Systems section 9, D33). The event kind decides the key:

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `menu.land.event_new_foes` | `New foes` | PROPOSAL | 312/16/1 | Level 1 |
| `menu.land.event_rule` | `Land rule: {rule}` | PROPOSAL | 312/16/1 | Levels 2 and 3 in LA2 to LA8 |
| `menu.land.event_ring_or_wall` | `Ring or wall` | PROPOSAL (Systems section 9) | 312/16/1 | Levels 4 and 9 |
| `menu.land.event_stampede` | `Stampede lane` | PROPOSAL (Systems section 9) | 312/16/1 | Levels 5 and 8 |
| `menu.land.event_crow_sweep` | `Crow Sweep` | PROPOSAL (Systems section 9) | 312/16/1 | LA1 level 5 |
| `menu.land.event_gold_runner` | `Gold runner` | PROPOSAL (Systems section 9) | 312/16/1 | Level 6 |
| `menu.land.event_ambush` | `Ambush` | PROPOSAL (Systems section 9) | 312/16/1 | Level 7 |
| `menu.land.event_lord` | `The lord` | PROPOSAL (Systems section 9) | 312/16/1 | Level 10 |

### 11b. Upgrades (UI11-3)

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `menu.upgrades.title` | `UPGRADES` | MEASURED UI10-3 | 300/28/1 | |
| `menu.upgrades.up_damage` | `MIGHT` | MEASURED UI11-3 | 150/16/1 | `up_damage` |
| `menu.upgrades.up_health` | `HEALTH` | MEASURED UI11-3 | 150/16/1 | `up_health` |
| `menu.upgrades.up_armour` | `ARMOUR` | PROPOSAL | 150/16/1 | `up_armour` |
| `menu.upgrades.up_healing` | `HEALING` | PROPOSAL | 150/16/1 | `up_healing` |
| `menu.upgrades.up_attack_speed` | `ATTACK SPEED` | PROPOSAL | 150/16/1 | `up_attack_speed` |
| `menu.upgrades.up_area` | `AREA` | PROPOSAL | 150/16/1 | `up_area` |
| `menu.upgrades.up_mount_speed` | `SPEED` | MEASURED UI11-3 | 150/16/1 | `up_mount_speed` |
| `menu.upgrades.up_pickup` | `PICKUP RANGE` | PROPOSAL | 150/16/1 | `up_pickup` |
| `menu.upgrades.up_xp` | `EXPERIENCE` | PROPOSAL | 150/16/1 | `up_xp` |
| `menu.upgrades.up_gold` | `GOLD GAIN` | PROPOSAL | 150/16/1 | `up_gold` |
| `menu.upgrades.up_damage_desc` | `All your weapons deal more damage.` | PROPOSAL | 312/14/2 | |
| `menu.upgrades.up_health_desc` | `More health for knight and mount.` | PROPOSAL | 312/14/2 | |
| `menu.upgrades.up_armour_desc` | `Each hit takes less health.` | PROPOSAL | 312/14/2 | |
| `menu.upgrades.up_healing_desc` | `Regain health slowly while you ride.` | PROPOSAL | 312/14/2 | |
| `menu.upgrades.up_attack_speed_desc` | `Your weapons attack more often.` | PROPOSAL | 312/14/2 | |
| `menu.upgrades.up_area_desc` | `Your weapons cover more ground.` | PROPOSAL | 312/14/2 | |
| `menu.upgrades.up_mount_speed_desc` | `Your mount rides faster.` | PROPOSAL | 312/14/2 | |
| `menu.upgrades.up_pickup_desc` | `Gems and gold come to you from farther away.` | PROPOSAL | 312/14/2 | |
| `menu.upgrades.up_xp_desc` | `Gain more experience from gems.` | PROPOSAL | 312/14/2 | |
| `menu.upgrades.up_gold_desc` | `Gain more gold from coins, chests and cards.` | PROPOSAL (Systems section 10) | 312/14/2 | |
| `menu.upgrades.value_pct` | `+{pct}%` | PROPOSAL | 70/16/1 | Total for percent kinds: rank x `up_*`. Longest: one case of the plan's own, by id. STATED `BALANCE.md` lines 97 to 110 (Permanent upgrades) and line 1014 (the row `Worth of each permanent rank`): five ranks, rank times the kind's worth; no percent kind passes +50% (Health, Pickup range). (LR512 P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026)) |
| `menu.upgrades.value_armour` | `+{s}` | PROPOSAL | 70/16/1 | Armour total: rank x `up_armour`, one decimal. Longest: one case of the plan's own, by id. STATED `BALANCE.md` line 103 and line 1014: Armour is 0.6 a rank, 3.0 at rank 5. (LR512 P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026)) |
| `menu.upgrades.value_healing` | `+{s} a second` | PROPOSAL | 150/16/1 | Healing total: rank x `up_healing`. Longest: one case of the plan's own, by id. STATED `BALANCE.md` line 104 and line 1014: Healing is +0.1 a second a rank, +0.5 at rank 5. (LR512 P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026)) |
| `menu.upgrades.now` | `Now` | PROPOSAL | 60/14/1 | |
| `menu.upgrades.next` | `Next` | PROPOSAL | 60/14/1 | |
| `menu.upgrades.rank` | `Rank {rank} of 5` | PROPOSAL | 150/14/1 | No-break spaces (U+00A0) stand after Rank and before and after the word of, so the word and its progress stay on one line (the lead's mails of 9:43 PM and 10:02 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.upgrades.rank_count` | `{rank}/5` | PROPOSAL (G2R-13 Part 2 P2-54 (`upgrades UQ7`)) | 55/18/1 | A maxed row shows it where the price was, in `number`. Room PROPOSAL of the text tools builder: the price's place, as wide as the longest price `99,999` at 18 (MEASURED 54.7 pt); `5/5` is 26.7 |
| `menu.upgrades.maxed` | `All ranks bought` | PROPOSAL | 150/14/1 | |
| `menu.upgrades.buy` | `BUY` | PROPOSAL (LR5) | 90/16/1 | Coin and `{price}` beside it |
| `menu.upgrades.singles_heading` | `SINGLE PURCHASES` | PROPOSAL | 312/22/1 | |
| `menu.upgrades.single_revive` | `REVIVE` | PROPOSAL | 150/16/1 | `single_revive` |
| `menu.upgrades.single_extra_reroll` | `EXTRA REROLL` | PROPOSAL | 150/16/1 | `single_extra_reroll` |
| `menu.upgrades.single_chest_redraw` | `CHEST REDRAW` | PROPOSAL | 150/16/1 | `single_chest_redraw` |
| `menu.upgrades.single_revive_desc` | `A second life once in every run, in any fight, with {pct}% health.` | PROPOSAL (LR87) | 312/14/2 | `revive_health` (0.50 shown as 50), `revive_charges`. A no-break space (U+00A0) stands before health, so the figure and its unit stay on one line (the lead's mails of 9:43 PM and 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.upgrades.single_extra_reroll_desc` | `One more card reroll in every run.` | PROPOSAL | 312/14/2 | `extra_reroll_charges` |
| `menu.upgrades.single_chest_redraw_desc` | `One chest redraw each run.` | PROPOSAL (SCREENS-menus) | 312/14/2 | `chest_redraw_charges` |
| `menu.upgrades.single_note` | `Bought once. Charges reset for each new run.` | PROPOSAL (SCREENS-menus wrote ride) | 312/14/2 | |
| `menu.upgrades.owned` | `Owned` | PROPOSAL (SCREENS-menus) | 90/16/1 | Owned single, in place of its price |
| `menu.upgrades.short` | `Need {amount} more gold.` | PROPOSAL (SCREENS-menus) | 312/14/2 | |
| `menu.upgrades.refund` | `REFUND` | MEASURED UI11-3 | 132/16/1 | |
| `menu.upgrades.refund_none` | `No upgrades to refund.` | PROPOSAL (SCREENS-menus) | 312/14/2 | |
| `menu.upgrades.refund_title` | `REFUND UPGRADES?` | PROPOSAL (SCREENS-menus wrote REFUND TRAINING?) | 312/22/1 | |
| `menu.upgrades.refund_body` | `You get {amount} gold back. All upgrade ranks and single purchases reset. Weapons and looks stay owned.` | PROPOSAL (LR61) | 312/16/4 | All gold spent on Upgrades. A no-break space (U+00A0) stands before gold, so the figure and its unit stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.upgrades.refund_saved` | `Your saved run keeps the upgrades it started with. Charges it has spent stay spent.` | PROPOSAL (LR61, exact rules I8) | 312/16/3 | Only when a run is saved |
| `menu.upgrades.buy_title` | `BUY {item_caps}?` | PROPOSAL | 312/22/2 | Shared Buy confirm; `{item_caps}` is the upgrade, weapon or look name in capitals (LR327 and LR331; `BUY {item}?` until Nov 30, 2026) |
| `menu.upgrades.buy_refundable` | `You can refund this in Upgrades at any time.` | PROPOSAL (Systems section 11) | 312/16/2 | Upgrade or single |
| `menu.upgrades.buy_final` | `Weapons and looks cannot be refunded.` | PROPOSAL (Systems section 10) | 312/16/2 | Weapon or look |

### 11c. Store, Loadout, Outfitter, Stable (UI16-2, UI6-2, UI8-1, UI8-2)

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `menu.store.title` | `STORE` | MEASURED UI10-3 | 300/28/1 | |
| `menu.store.tab_weapons` | `WEAPONS` | MEASURED UI16-2 | 77.5/15/1 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2. |
| `menu.store.tab_armour` | `ARMOUR` | MEASURED UI8-2 | 99/18/1 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2. |
| `menu.store.tab_dyes` | `DYES` | MEASURED UI8-2 | 99/18/1 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2. |
| `menu.store.tab_banners` | `BANNERS` | MEASURED UI8-2 | 77.5/15/1 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2. |
| `menu.store.tab_card_frames` | `CARD FRAMES` | MEASURED UI8-2 | 111/15/1 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 10 characters at 15 pt; it makes 2 lines of these words, the longest of 6 characters, for a room of 1 line), the real measure passes it (1 line, the widest 110.3 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)). |
| `menu.store.tab_horse_cloth` | `HORSE CLOTH` | PROPOSAL (SCREENS-menus) | 108.5/15/1 | Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 10 characters at 15 pt; it makes 2 lines of these words, the longest of 5 characters, for a room of 1 line), the real measure passes it (1 line, the widest 108.3 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)). |
| `menu.store.item_name` | `{item}` | PROPOSAL | 200/16/2 | Shown name from `GAME-PLAN-catalogue.md`; `{look}` for looks |
| `menu.store.buy` | `BUY` | PROPOSAL (LR5; drawn `EXCHANGE` is MEASURED UI16-2, retired) | 90/16/1 | |
| `menu.store.price` | `{price}` | PROPOSAL | 90/16/1 | |
| `menu.store.owned` | `OWNED` | MEASURED UI8-2 | 90/16/1 | |
| `menu.store.achievement` | `ACHIEVEMENT` | MEASURED UI16-2 (drawn `DEED ONLY` on UI8-2 is MEASURED, retired) | 132/14/1 | Achievement-only look; its task shows under it |
| `menu.store.achievement_task` | `{goal} • {done} of {count}` | PROPOSAL (Systems D43) | 312/14/2 | Longest: one case of the plan's own, by id. The goal and the count are one achievement's: the rows `achievement.<id>.task` and their counts (section 15); `{done}` ends at `{count}`. (LR512 P2C-24). No-break spaces (U+00A0) stand after the dot and on each side of the word of, so the count never splits (LR512 P2C-61 (f)): copy this row, do not retype it. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 40 characters at 14 pt; it makes 3 lines of these words, the longest of 40 characters, for a room of 2 lines), the real measure passes it (2 lines, the widest 291.1 pt in Vollkorn 700), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)). |
| `menu.store.found_none` | `No weapons revealed yet.` | PROPOSAL (SCREENS-menus) | 312/16/2 | |
| `menu.store.found_heading` | `Found weapons` | PROPOSAL (SCREENS-menus) | 312/22/1 | |
| `menu.store.found_note` | `Adds to card choices on every level. Not a starter.` | PROPOSAL (exact rules E5) | 312/16/2 | Buy confirm of a found weapon |
| `menu.store.short` | `Need {amount} more gold.` | PROPOSAL (SCREENS-menus) | 312/14/2 | |
| `menu.store.lock_lord` | `Beat {lord}` | PROPOSAL (SCREENS-menus) | 312/16/2 | Land set locked behind its lord |
| `menu.packs.title` | `PACKS` | PROPOSAL (LR516 P2C-184 (l)) | 300/28/1 | Title of the list of packs, in the Store's header bar (LR516 P2C-184 (d)). The pack pages are drawn only where the build setting `packs` is on (LR516 P2C-184 (b)). Room: the Store's header title, `title` at 28 on one line, MEASURED by the Packs writer on `research/round7/compose/layouts/packs/three_packs_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, LR512 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures. The box there is laid to the word, so the width stays that of `menu.store.title` (PROPOSAL of the text tools builder) |
| `menu.packs.contents` | `IN THIS PACK` | PROPOSAL (LR516 P2C-184 (l)) | 361/16/1 | Heading over the things a pack gives, on a pack's page (LR516 P2C-184 (e)). Room: the section head's room, `section` at 16 on one line, MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/s06_cancelled_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, LR512 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures |
| `menu.packs.owned` | `Owned` | PROPOSAL (LR516 P2C-184 (l)) | 321/18/1 | With the tick, in the price's place on an owned pack's card and in the action place of its page (LR516 P2C-184 (d), (e)). The price that stands there otherwise is the store's own string and not a key of this file; it is shown whole, on one line (LR512 P2C-187 (b)). Its place is counted for 14 characters, one over the sample `Rp 249.000,00`, which has 13. The sample's measures (MEASURED by the text tools builder, `dk.measure`, at 16): 108.3 pt in a button's weight and 104.1 pt in the weight of `Owned`. The Store's plate of 90 pt is for prices in gold and is not the pack card's place, which the Packs writer lays 126 pt wide for 14 characters, in `number` at 18 on the upright phone (its mail of 5:23 PM MT, Dec 1, 2026); the sample is 117.1 pt there (MEASURED by the text tools builder). Room: a card's price place, `number` at 18 on one line, the tick standing in it before the word, MEASURED by the Packs writer on `research/round7/compose/layouts/packs/three_packs_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, LR512 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures; on the pack's page the place is 345 pt |
| `menu.packs.pending` | `Pending` | PROPOSAL (LR516 P2C-184 (l)) | 345/18/1 | In the action place while a purchase waits for approval; it cannot be pressed (LR516 P2C-184 (f) 8). Room: the action place of a pack's page, `number` at 18 on one line, MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/s08_waiting_approval_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, LR512 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures |
| `menu.packs.unreachable` | `Cannot reach the store.` | PROPOSAL (LR516 P2C-184 (l)) | 160.5/16/3 | The store cannot be reached or returns no product (LR516 P2C-184 (f) 2). Room: the note part of the list, `body` Bold at 16 on up to three lines, the tighter of its two places, MEASURED by the Packs writer on `research/round7/compose/layouts/packs/store_not_reached_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, LR512 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures; on the pack's page it is `small` at 14 on up to two lines in 345 pt |
| `menu.packs.try_again` | `TRY AGAIN` | PROPOSAL (LR516 P2C-184 (l)) | 107/18/1 | Button with `menu.packs.unreachable` (LR516 P2C-184 (f) 2). Room: the word's room on the list's `small` button, a plate 131 pt wide, at 18 on one line, the tighter of its two places (the room MEASURED by the text tools builder with the library's `button_room`; the plate MEASURED by the Packs writer on `research/round7/compose/layouts/packs/store_not_reached_upright_phone.json` at Text size 100% (its mail of 6:55 PM MT, Dec 1, 2026; the upright phone of the key's home layout, LR512 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures); on the pack's page it is a `second` plate 345 pt wide at 30 |
| `menu.packs.payments_off` | `Purchases are turned off on this device.` | PROPOSAL (LR516 P2C-184 (l)) | 345/14/2 | Purchases are not allowed on the phone: the price shows and the button is dimmed (LR516 P2C-184 (f) 3). Room: the line over the action on a pack's page, `small` at 14 on up to two lines, MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/s03_purchases_off_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, LR512 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures |
| `menu.packs.failed` | `Purchase not completed.` | PROPOSAL (LR516 P2C-184 (l)) | 320/16/2 | Notice when a purchase fails; nothing is said about a charge (LR516 P2C-184 (f) 7). Room: the words' room on the notice plate, two lines of `body` Bold at 16 (three on the sideways phone, in 252 pt), MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/s07_failed_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, LR512 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures |
| `menu.packs.waiting` | `Waiting for approval. The pack arrives when the purchase is approved.` | PROPOSAL (LR516 P2C-184 (l)) | 320/16/2 | Notice when a purchase waits for approval; nothing is granted (LR516 P2C-184 (f) 8). Room: the words' room on the notice plate, two lines of `body` Bold at 16 (three on the sideways phone, in 252 pt), MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/s08_waiting_approval_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, LR512 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures |
| `menu.packs.added` | `{pack} added.` | PROPOSAL (LR516 P2C-184 (l)) | 320/16/2 | Notice when a pack is bought, or when its approval arrives (LR516 P2C-184 (f) 5 and 8). Room: the words' room on the notice plate, two lines of `body` Bold at 16 (three on the sideways phone, in 252 pt), MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/s05_bought_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, LR512 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures |
| `menu.packs.removed` | `{pack} is no longer owned and was removed.` | PROPOSAL (LR516 P2C-184 (l)) | 320/16/2 | Notice when a pack was refunded or revoked (LR516 P2C-184 (f) 10). Room: the words' room on the notice plate, two lines of `body` Bold at 16 (three on the sideways phone, in 252 pt), MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/s10_refunded_upright_phone.json` at Text size 100% (its mail of 5:23 PM MT, Dec 1, 2026; the upright phone of the key's home layout, LR512 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures |
| `menu.packs.restore` | `RESTORE PURCHASES` | PROPOSAL (LR516 P2C-184 (l)) | 187.3/17/1 | Button at the foot of the list of packs; it runs only on the player's press (LR516 P2C-184 (d), (g)). Room: the word's room between the rivets of a `second` plate 236 pt wide, at 17 on one line; the word is 187.2 pt (the room and the word MEASURED by the text tools builder, the room with the library's `button_room`; the plate MEASURED by the Packs writer on `research/round7/compose/layouts/packs/three_packs_upright_phone.json` at Text size 100% (its mail of 6:55 PM MT, Dec 1, 2026; the upright phone of the key's home layout, LR512 P2C-61 (e)). The layout is a PROPOSAL of the Packs writer until the lead rules on its pictures) |
| `menu.packs.restored` | `Purchases restored.` | PROPOSAL (LR516 P2C-184 (l)) | 113/14/2 | One of the three answers of Restore, on a notice (LR516 P2C-184 (g)). Room: the line beside the button `menu.packs.restore` in the foot's row of the list of packs, 113 pt, `text` at 14 on up to two lines, the tighter of its two places, MEASURED by the Packs writer on `research/round7/compose/layouts/packs/restore_restored_upright_phone.json` at Text size 100% (its mail of 6:55 PM MT, Dec 1, 2026; the upright phone, LR512 P2C-61 (e)); in Settings it stands in the `tooltip` part over the button `menu.settings.restore`, 305 pt at 14 on up to two lines (MEASURED by the Settings writer on its upright phone layout, 5:06 PM MT, Dec 1, 2026) |
| `menu.packs.restore_none` | `Nothing to restore.` | PROPOSAL (LR516 P2C-184 (l)) | 113/14/2 | One of the three answers of Restore, on a notice (LR516 P2C-184 (g)). Room: the line beside the button `menu.packs.restore` in the foot's row of the list of packs, 113 pt, `text` at 14 on up to two lines, the tighter of its two places, MEASURED by the Packs writer on `research/round7/compose/layouts/packs/restore_none_upright_phone.json` at Text size 100% (its mail of 6:55 PM MT, Dec 1, 2026; the upright phone, LR512 P2C-61 (e)); in Settings it stands in the `tooltip` part over the button `menu.settings.restore`, 305 pt at 14 on up to two lines (MEASURED by the Settings writer on its upright phone layout, 5:06 PM MT, Dec 1, 2026) |
| `menu.packs.restore_failed` | `Could not restore. Try again.` | PROPOSAL (LR516 P2C-184 (l)) | 113/14/2 | One of the three answers of Restore, on a notice (LR516 P2C-184 (g)). Room: at 100%; a row of its own at 125% and 150% (the lead, 7:55 PM MT, Dec 1, 2026). At 100% it is the line beside the button `menu.packs.restore` in the foot's row of the list of packs, 113 pt, `text` at 14 on up to two lines, the tighter of its two places, MEASURED by the Packs writer on `research/round7/compose/layouts/packs/restore_failed_upright_phone.json` at Text size 100% (its mail of 6:55 PM MT, Dec 1, 2026; the upright phone, LR512 P2C-61 (e)); in Settings it stands in the `tooltip` part over the button `menu.settings.restore`, 305 pt at 14 on up to two lines (MEASURED by the Settings writer on its upright phone layout, 5:06 PM MT, Dec 1, 2026). At Text size 125% and 150% the words would take three lines in the 113 pt (MEASURED by the Packs writer and by the text tools builder), so the list of packs lays them on a row of their own there, and Settings will lay them on a row of their own over `menu.settings.restore` at every size (the lead, 7:53 PM and 7:55 PM MT); that row's width is added here when the Settings writer names it |
| `menu.packs.kind_weapon` | `WEAPON` | PROPOSAL (LR512 P2C-192 (h)) | 101.5/12/1 | The kind of a thing on its tile on a pack's page, in the singular: a weapon (LR512 P2C-192 (h) (3), which changes LR516 P2C-184 (l)). The Store's tab word, `menu.store.tab_weapons`, is not used there. Room: the tile's line for the kind, 101.5 pt, `small_dim` at 12 on one line, MEASURED by the Packs writer on `research/round7/compose/layouts/pack_page/long_pack_upright_phone.json` at Text size 100% (its mail of 6:55 PM MT, Dec 1, 2026; the upright phone, LR512 P2C-61 (e)); it is the room the text tools builder proposed at 6:32 PM MT. The word is 53.2 pt there (MEASURED by the text tools builder) |
| `menu.packs.kind_armour` | `ARMOUR` | PROPOSAL (LR512 P2C-192 (h)) | 101.5/12/1 | The kind of a thing on its tile on a pack's page, in the singular: an armour (LR512 P2C-192 (h) (3)); not the Store's tab word `menu.store.tab_armour`. Room: as `menu.packs.kind_weapon`. The word is 54.0 pt there (MEASURED by the text tools builder) |
| `menu.packs.kind_dye` | `DYE` | PROPOSAL (LR512 P2C-192 (h)) | 101.5/12/1 | The kind of a thing on its tile on a pack's page, in the singular: a dye (LR512 P2C-192 (h) (3)); not the Store's tab word `menu.store.tab_dyes`. Room: as `menu.packs.kind_weapon`. The word is 23.5 pt there (MEASURED by the text tools builder) |
| `menu.packs.kind_banner` | `BANNER` | PROPOSAL (LR512 P2C-192 (h)) | 101.5/12/1 | The kind of a thing on its tile on a pack's page, in the singular: a banner (LR512 P2C-192 (h) (3)); not the Store's tab word `menu.store.tab_banners`. Room: as `menu.packs.kind_weapon`. The word is 49.7 pt there (MEASURED by the text tools builder) |
| `menu.packs.kind_card_frame` | `CARD FRAME` | PROPOSAL (LR512 P2C-192 (h)) | 101.5/12/1 | The kind of a thing on its tile on a pack's page, in the singular: a card frame (LR512 P2C-192 (h) (3)); not the Store's tab word `menu.store.tab_card_frames`. Room: as `menu.packs.kind_weapon`. The word is 78.9 pt there (MEASURED by the text tools builder) |
| `menu.packs.kind_horse_cloth` | `HORSE CLOTH` | PROPOSAL (LR512 P2C-192 (h)) | 101.5/12/1 | The kind of a thing on its tile on a pack's page, in the singular: a horse cloth (LR512 P2C-192 (h) (3)); not the Store's tab word `menu.store.tab_horse_cloth`. Room: as `menu.packs.kind_weapon`. The word is 84.0 pt there (MEASURED by the text tools builder) |
| `menu.loadout.title` | `LOADOUT` | MEASURED UI6-2 | 300/28/1 | |
| `menu.loadout.rider` | `RIDER` | MEASURED UI6-2 | 120/16/1 | |
| `menu.loadout.mount` | `MOUNT` | MEASURED UI6-2 | 120/16/1 | |
| `menu.loadout.starter` | `STARTER` | MEASURED UI6-2 | 120/16/1 | |
| `menu.loadout.ride_out` | `RIDE OUT` | MEASURED UI6-2 | 300/22/1 | |
| `menu.loadout.outfitter` | `OUTFITTER` | MEASURED UI8-2 | 132/16/1 | Route to the Outfitter |
| `menu.loadout.owned` | `Owned` | PROPOSAL (SCREENS-menus) | 90/16/1 | |
| `menu.loadout.equipped` | `Equipped` | PROPOSAL (SCREENS-menus) | 90/16/1 | |
| `menu.loadout.mount_lock` | `Beat {lord}` | PROPOSAL | 312/16/2 | Locked mount |
| `menu.loadout.mount_line` | `{mount} • {state}` | PROPOSAL (LR512 P2C-43 (a) (LR503 P2C-16)) | 478/20/1 | The Loadout's focus line where it holds on one line (iPad, computer): the mount's name, the bullet, then `menu.loadout.owned`, `menu.loadout.equipped` or `menu.loadout.mount_lock`. On the two phones the name stands over the state, two lines, no mark, and this key is not drawn. Room: no phone draws it, so it is the iPad's box, not the upright phone's (PROPOSAL of the text tools builder): MEASURED by the Loadout writer on its layout, 3:03 AM MT, Dec 1, 2026: 478 pt wide at 20, one line, at Text size 100% (the computer: 922 px at 30). MEASURED (dk.measure, `item_name` at 20) the widest real line, `Wingless Drake • Beat The Ashen Monarch`, is 396.9 pt. Longest: one case of the plan's own, by id. STATED `GAME-PLAN-catalogue.md`, the Stable table, column Opened by: a locked mount names its own lord; an owned one reads `menu.loadout.owned` or `menu.loadout.equipped`. (LR512 P2C-43 (a), LR512 P2C-24) |
| `menu.outfitter.title` | `OUTFITTER` | MEASURED UI8-2 | 300/28/1 | |
| `menu.outfitter.equip` | `EQUIP` | PROPOSAL (SCREENS-menus) | 132/16/1 | |
| `menu.outfitter.equipped` | `EQUIPPED` | PROPOSAL (SCREENS-menus) | 132/16/1 | |
| `menu.outfitter.get_in_store` | `Buy this look in the Store.` | PROPOSAL | 312/16/2 | Unowned look shown locked |
| `menu.stable.title` | `STABLE` | MEASURED UI10-3 | 300/28/1 | |
| `menu.stable.mount_name` | `{mount}` | PROPOSAL | 200/16/1 | |
| `menu.stable.ninth` | `White Hart` | PROPOSAL (`GAME-PLAN-catalogue.md`, `mount_ninth`, LR111) | 200/16/1 | Working name for Land 7's mount (MO15-1, the working picture, LR233); same stats as every mount |
| `menu.stable.equipped` | `Equipped` | PROPOSAL (SCREENS-menus) | 90/16/1 | |
| `menu.stable.equip` | `EQUIP` | PROPOSAL (LR441; room LR504 P2C-29) | 102/32/1 | Action of an owned mount that is not equipped: gold `main`. The plate is as wide as the word at `main` and the plate's ends ask (`equip_w`, about 148 on the upright phone; LR504 P2C-29). The room is the word's own: MEASURED by the text tools builder (dk.measure), `EQUIP` is 101.7 pt at 32, 102 in whole numbers. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 4 characters at 32 pt, and the longest of these words has 5), the real measure passes it (1 line, the widest 101.7 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)). |
| `menu.stable.preview` | `MUTATION PREVIEW` | PROPOSAL (SCREENS-menus) | 312/22/1 | |
| `menu.stable.trigger_2` | `Stage 2: that weapon reaches rank 3.` | PROPOSAL (Systems section 7) | 312/14/2 | A no-break space (U+00A0) stands after Stage and after rank, so each word and its figure stay on one line (the lead's mails of 9:43 PM and 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.stable.trigger_3` | `Stage 3: that weapon evolves. A fusion counts for both its elements.` | PROPOSAL (Systems section 7) | 312/14/3 | A no-break space (U+00A0) stands after Stage, so the word and its figure stay on one line (the lead's mail of 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.stable.cloth` | `HORSE CLOTH` | PROPOSAL (SCREENS-menus) | 200/16/1 | |
| `menu.stable.line_stage` | `{element}: {stage}` | PROPOSAL (SCREENS-menus, UI8-1 `Use line name Steel, then stage name`) | 312/14/1 | Element word from the six lines, stage name from the mutation list |
| `menu.stable.no_stats` | `Mounts change how you look, not how strong you are.` | PROPOSAL (SCREENS-menus, UI8-1 no-stats-difference promise) | 312/14/2 | Shown once under the mount strip |

The stage 1 trigger needs the element's name, so each element has its own whole line:

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `menu.stable.trigger_1_fire` | `Stage 1: carry a Fire weapon.` | PROPOSAL | 312/14/2 | A no-break space (U+00A0) stands after Stage, so the word and its figure stay on one line (the lead's mail of 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.stable.trigger_1_storm` | `Stage 1: carry a Storm weapon.` | PROPOSAL | 312/14/2 | A no-break space (U+00A0) stands after Stage, so the word and its figure stay on one line (the lead's mail of 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.stable.trigger_1_steel` | `Stage 1: carry a Steel weapon.` | PROPOSAL | 312/14/2 | A no-break space (U+00A0) stands after Stage, so the word and its figure stay on one line (the lead's mail of 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.stable.trigger_1_blight` | `Stage 1: carry a Blight weapon.` | PROPOSAL | 312/14/2 | A no-break space (U+00A0) stands after Stage, so the word and its figure stay on one line (the lead's mail of 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.stable.trigger_1_frost` | `Stage 1: carry a Frost weapon.` | PROPOSAL | 312/14/2 | A no-break space (U+00A0) stands after Stage, so the word and its figure stay on one line (the lead's mail of 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.stable.trigger_1_holy` | `Stage 1: carry a Holy weapon.` | PROPOSAL | 312/14/2 | A no-break space (U+00A0) stands after Stage, so the word and its figure stay on one line (the lead's mail of 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |

### 11d. Codex: Armoury, Bestiary, Achievements (UI7-1, UI15)

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `menu.codex.title` | `CODEX` | MEASURED UI10-3 | 300/28/1 | |
| `menu.codex.entry_name` | `{item_caps}` | PROPOSAL (LR512 P2C-43 (c)) | 312/22/2 | A Codex entry's name in capitals: an Armoury thing or a Bestiary body. Room PROPOSAL of the text tools builder: as `menu.upgrades.buy_title`, the other capitals name line. Longest: one case of the plan's own, by id. STATED `GAME-PLAN-catalogue.md`: a Codex entry is a row of `Armoury and build IDs`, `Relics` or the Bestiary's eight land tables; a look is not an entry. (LR512 P2C-43 (c), LR512 P2C-24) |
| `menu.codex.tab_armoury` | `ARMOURY` | MEASURED UI15-1 | 85.5/15/1 | Tab label. On the upright phone the Codex's three tabs stand in one row at 13 pt, each its label plus the same padding of 17.7 pt; the room is its 103.3 pt tab less 16 pt each side. On the other shapes the label is 15 pt (LR244, LR310; 100/14/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 71/13/1. |
| `menu.codex.tab_bestiary` | `BESTIARY` | MEASURED UI15-1 | 82/15/1 | Tab label. On the upright phone the Codex's three tabs stand in one row at 13 pt, each its label plus the same padding of 17.7 pt; the room is its 100.2 pt tab less 16 pt each side. The old length model of `game-plan/model/check_text.py` refuses this one row (it asks 72.3 pt of room for eight capitals at 13 pt), the real measure passes it (the word is 64.9 pt wide in Vollkorn Bold), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)). On the other shapes the label is 15 pt (LR244, LR310; 100/14/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 68/13/1. |
| `menu.codex.tab_achievements` | `ACHIEVEMENTS` | MEASURED UI15-1 (drawn `DEEDS` on UI7-1 is MEASURED, retired) | 129.5/15/1 | Tab label. On the upright phone the Codex's three tabs stand in one row at 13 pt, each its label plus the same padding of 17.7 pt; the room is its 141.6 pt tab less 16 pt each side. On the other shapes the label is 15 pt (LR244, LR310; 120/14/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 109/13/1. |
| `menu.codex.section_weapons` | `Weapons` | PROPOSAL (SCREENS-menus) | 312/22/1 | |
| `menu.codex.section_evolved` | `Evolved Forms` | PROPOSAL (SCREENS-menus) | 312/22/1 | |
| `menu.codex.section_relics` | `Relics` | PROPOSAL (SCREENS-menus) | 312/22/1 | |
| `menu.codex.section_fusions` | `Fusions` | PROPOSAL (SCREENS-menus) | 312/22/1 | |
| `menu.codex.unmet` | `Not yet found` | PROPOSAL | 312/16/1 | Dark shape |
| `menu.codex.recipe_evolve` | `{weapon} at rank 5 with {relic}` | PROPOSAL | 312/16/2 | Evolved entry's recipe. A no-break space (U+00A0) stands after rank, so the word and its figure stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.codex.recipe_fuse` | `{weapon_a} and {weapon_b}, both at rank 5` | PROPOSAL | 312/16/2 | Fusion entry's recipe once made. A no-break space (U+00A0) stands after rank, so the word and its figure stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.codex.hint_evolve` | `A weapon at rank 5 and its relic, at a chest.` | PROPOSAL | 312/16/2 | Unmet evolved form. A no-break space (U+00A0) stands after rank, so the word and its figure stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.codex.hint_fuse` | `Two weapons at rank 5, at a chest.` | PROPOSAL (Systems section 4, recipes found by play) | 312/16/2 | Unmet fusion. A no-break space (U+00A0) stands after rank, so the word and its figure stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.codex.found_where` | `Found on {land} • Level {level}` | PROPOSAL (replaces drawn `CLEAR LEVEL 8`, MEASURED UI7-1, retired by SCREENS-menus) | 312/16/2 | Unseen found weapon. A no-break space (U+00A0) stands after Level, so the word and its figure stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.codex.found_on_sale` | `Revealed. Buy it in the Store or Loadout.` | PROPOSAL (SCREENS-menus) | 312/16/2 | Revealed, not bought |
| `menu.codex.rank_note` | `Rank 5 and a chest` | PROPOSAL (SCREENS-menus, rank 5 and next chest) | 312/16/1 | A no-break space (U+00A0) stands after Rank, so the word and its figure stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.codex.slain` | `SLAIN {count}` | MEASURED UI15-2 (`SLAIN 37`) | 150/16/1 | |
| `menu.codex.health` | `HEALTH {class_caps}` | MEASURED UI15-2 (`HEALTH`, numbers replaced by class words per SCREENS-menus) | 150/14/1 | (LR327 and LR331; `HEALTH {class}` until Nov 30, 2026) |
| `menu.codex.damage` | `DAMAGE {class_caps}` | MEASURED UI15-2 | 150/14/1 | (LR327 and LR331; `DAMAGE {class}` until Nov 30, 2026) |
| `menu.codex.speed` | `SPEED {class_caps}` | MEASURED UI15-2 | 150/14/1 | (LR327 and LR331; `SPEED {class}` until Nov 30, 2026) |
| `menu.codex.lands` | `Found in {land}` | PROPOSAL (Systems section 10) | 312/14/2 | |
| `menu.codex.unmet_enemy` | `Not yet met` | PROPOSAL | 150/16/1 | |
| `menu.codex.bestiary_count` | `{met} of {met_total} met` | PROPOSAL (Bestiary header count; total 176 under LR65) | 150/16/1 | Bodies met of 176. No-break spaces (U+00A0) stand before and after the word of, so the two figures of the progress stay on one line (the lead's mail of 10:02 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.codex.filter_all` | `All lands` | PROPOSAL (SCREENS-menus, UI15-1 land grouping) | 120/14/1 | First chip of the land jump row; other chips use land names |
| `menu.codex.phases` | `Phase {phase} of {phases}` | PROPOSAL | 150/14/1 | Lord page picture captions. No-break spaces (U+00A0) stand after Phase and before and after the word of, so the word and its progress stay on one line (the lead's mails of 10:02 PM and 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.codex.attacks` | `ATTACKS` | PROPOSAL (LR512 P2C-43 (d)) | 312/22/1 | The head over an entry's attack plates. Room PROPOSAL of the text tools builder: as `menu.codex.rule_heading`, the page's other head |
| `menu.codex.attack_name` | `{attack}` | PROPOSAL (LR512 P2C-43 (d)) | 312/16/2 | An attack's shown name on its plate, as the `ENEMIES-*.md` files write it. Room PROPOSAL of the text tools builder: the lore block's 312 pt at the size of the rule names, two lines |
| `menu.codex.rule_heading` | `LAND RULE` | PROPOSAL (SCREENS-menus, land page) | 312/22/1 | |
| `menu.codex.rule_la2` | `Briar Snags` | PROPOSAL (`ENEMIES-behaviours.md`) | 312/16/1 | Text of the page is `run.hud.land_rule_la2` |
| `menu.codex.rule_la3` | `Lingering Bile` | PROPOSAL (`ENEMIES-behaviours.md`) | 312/16/1 | |
| `menu.codex.rule_la4` | `Sand Ridges` | PROPOSAL (`ENEMIES-behaviours.md`) | 312/16/1 | |
| `menu.codex.rule_la5` | `Shatter Shards` | PROPOSAL (`ENEMIES-behaviours.md`) | 312/16/1 | |
| `menu.codex.rule_la6` | `Cinder Fall` | PROPOSAL (`ENEMIES-behaviours.md`) | 312/16/1 | |
| `menu.codex.rule_la7` | `Fae Glamour` | PROPOSAL (`ENEMIES-behaviours.md`) | 312/16/1 | |
| `menu.codex.rule_la8` | `Geometric Formation` | PROPOSAL (`ENEMIES-behaviours.md`) | 312/16/1 | |
| `menu.codex.lesson_la1` | `This land has no rule of its own. Learn how each foe attacks.` | PROPOSAL (LR512 P2C-43 (e)) | 312/16/2 | The Keep's land page: it stands where the other lands' rule words stand; the page draws no `LAND RULE` head and no rule name (`SCREENS-menus.md` line 240) |
| `menu.achievements.count` | `{granted} of {total}` | PROPOSAL (one count form; drawn `12/40` shape MEASURED UI15-3, retired) | 90/16/1 | Achievements granted of nine. No-break spaces (U+00A0) stand before and after the word of, so the two figures of the progress stay on one line (the lead's mail of 10:02 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.achievements.done` | `DONE` | MEASURED UI15-3 | 90/14/1 | |
| `menu.achievements.progress` | `{done} of {count}` | PROPOSAL | 150/14/1 | On its own line on the upright phone |
| `menu.achievements.reward` | `Reward: {look}` | PROPOSAL | 312/14/2 | Reward ID's shown name in the catalogue. Longest: one case of the plan's own, by id. STATED `GAME-PLAN-catalogue.md` lines 160 to 168, column Reward ID: the nine rewards an achievement gives. (LR512 P2C-24) |
| `menu.achievements.reward_label` | `Reward:` | PROPOSAL (LR512 P2C-43 (b)) | 312/14/1 | The label of an achievement's reward where the prize's name stands beside or under it; the name is the catalogue's shown name of the Reward ID. `menu.achievements.reward` stays where a layout draws one line. Room PROPOSAL of the text tools builder: the width of `menu.achievements.reward`, one line |

### 11e. Settings (`GAME-PLAN-settings.md`, labels from the settings writer)

Values and their order belong to `GAME-PLAN-settings.md` (LR77). Labels and choice words are here. Sliders show their number with `%` or as a plain number; that number is not a key.

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `menu.settings.title` | `SETTINGS` | MEASURED UI11-1 | 300/28/1 | |
| `menu.settings.group_sound` | `Sound` | PROPOSAL (SCREENS-menus) | 312/22/1 | |
| `menu.settings.group_display` | `Display` | PROPOSAL (SCREENS-menus) | 312/22/1 | |
| `menu.settings.group_danger` | `Danger Marks` | PROPOSAL (SCREENS-menus) | 312/22/1 | |
| `menu.settings.group_controls` | `Controls` | PROPOSAL (SCREENS-menus) | 312/22/1 | |
| `menu.settings.group_gameplay` | `Gameplay` | PROPOSAL (SCREENS-menus) | 312/22/1 | |
| `menu.settings.group_save` | `Save` | PROPOSAL (SCREENS-menus) | 312/22/1 | |
| `menu.settings.audio_master_pct.label` | `Master volume` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.audio_music_pct.label` | `Music volume` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.audio_sfx_pct.label` | `Effects volume` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.audio_mute_background.label` | `Mute in background` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.show_mount_health_bar.label` | `Health bar under mount` | PROPOSAL (settings writer) | 200/16/2 | |
| `menu.settings.blood_effects.label` | `Blood` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.vfx_brightness_pct.label` | `Effect brightness` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.screen_shake_pct.label` | `Screen shake` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.shake_reduced` | `0 (Reduce Motion)` | PROPOSAL (LR396) | 138/16/1 | Value of Screen shake while Reduce Motion is active. Room: LR460 (6), LR512 P2C-61 (e). The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 15 characters at 16 pt; it makes 2 lines of these words, the longest of 9 characters, for a room of 1 line), the real measure passes it (1 line, the widest 135.1 pt in Vollkorn 700), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)). |
| `menu.settings.flashing.label` | `Flashing` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.reduce_motion.label` | `Reduce motion` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.damage_numbers.label` | `Damage numbers` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.offscreen_arrows.label` | `Guide arrows` | PROPOSAL (LR83; settings writer wrote Off-screen arrows) | 200/16/1 | |
| `menu.settings.offscreen_arrows.help` | `Arrows at the screen edge to chests and elites. Danger warnings always show.` | PROPOSAL (LR83) | 312/13/3 | `offscreen_arrows` |
| `menu.settings.text_size_pct.label` | `Text size` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.graphics_quality.label` | `Graphics quality` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.frame_cap.label` | `Frame cap` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.danger_mark_palette.label` | `Danger mark colour` | PROPOSAL (settings writer; SCREENS-menus wrote Colour-safe marks) | 200/16/1 | |
| `menu.settings.highlight_enemy_attacks.label` | `Highlight enemy attacks` | PROPOSAL (settings writer) | 200/16/2 | |
| `menu.settings.touch_stick_mode.label` | `Touch stick placement` | PROPOSAL (settings writer) | 200/16/2 | |
| `menu.settings.touch_stick_size.label` | `Touch stick size` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.touch_stick_deadzone.label` | `Touch stick dead zone` | PROPOSAL (settings writer) | 200/16/2 | |
| `menu.settings.touch_stick_sensitivity.label` | `Touch stick sensitivity` | PROPOSAL (settings writer) | 200/16/2 | |
| `menu.settings.mouse_control_mode.label` | `Mouse control` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.mouse_steer_hold_required.label` | `Hold click to steer` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.needs_steer` | `Needs Mouse control set to Steer` | PROPOSAL (LR399) | 312/14/1 | Reason line under the dimmed `Hold click to steer` |
| `menu.settings.right_stick_facing.label` | `Right-stick facing` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.gamepad_deadzone.label` | `Controller dead zone` | PROPOSAL (settings writer) | 200/16/2 | |
| `menu.settings.gamepad_vibration.label` | `Controller vibration` | PROPOSAL (settings writer) | 200/16/2 | |
| `menu.settings.gamepad_prompts.label` | `Button prompts` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.key_bindings.label` | `REMAP KEYS` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.pause_on_focus_loss.label` | `Pause on focus loss` | PROPOSAL (exact rules I6) | 200/16/1 | |
| `menu.settings.quick_chests.label` | `Quick chests` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.card_input_delay_s.label` | `Card input delay` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.language.label` | `Language` | PROPOSAL (settings writer; hidden in the English browser build, LR36) | 200/16/1 | |
| `menu.settings.save_status` | `Save status` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.export` | `EXPORT SAVE CODE` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.import` | `IMPORT SAVE CODE` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.delete` | `DELETE SAVE` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.credits` | `CREDITS` | PROPOSAL (settings writer) | 200/16/1 | |
| `menu.settings.restore` | `RESTORE PURCHASES` | PROPOSAL (LR516 P2C-184 (l); capitals LR512 P2C-187 (a)) | 262.3/23.5/1 | Row in Settings, a button among buttons, so in capitals as its neighbours and as `menu.packs.restore` (LR512 P2C-187 (a)); it runs only on the player's press (LR516 P2C-184 (g)). Drawn only where the build setting `packs` is on (LR516 P2C-184 (b)). Room: the word's room between the rivets of a `second` plate 311 pt wide, one line at 23.5, MEASURED by the Settings writer on its upright phone layout, 5:06 PM MT, Dec 1, 2026 (LR512 P2C-61 (e)) |
| `menu.settings.no_saved_run` | `No saved run.` | PROPOSAL (SCREENS-menus wrote ride) | 312/16/1 | |
| `menu.settings.save_ok` | `Saved on this device` | PROPOSAL | 312/16/1 | Save status value |
| `menu.settings.save_browser` | `Saved in this browser` | PROPOSAL (LR460 (1) (words: LR396)) | 185/16/2 | Save status value, beside `menu.settings.save_ok`. LR396 named `menu.settings.save_status`, which is the row's label `Save status` and stays (LR460 (1)). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.settings.save_version` | `Save version {version}` | PROPOSAL (LR396) | 311/14/1 | In the Save group; the words of `menu.save.import_version`. Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.settings.save_scope` | `This save stays on this device. Importing a code replaces it.` | PROPOSAL (LR396) | 312/14/2 | In the Save group |
| `menu.settings.not_in_run` | `Not during a run. Open Settings from the main menu.` | PROPOSAL (LR396) | 312/14/2 | Reason line under Import and Delete when Settings is opened from Pause |
| `menu.settings.choice.on` | `On` | PROPOSAL (settings writer) | 100/16/1 | Every on and off setting shares these two |
| `menu.settings.choice.off` | `Off` | PROPOSAL (settings writer) | 100/16/1 | |
| `menu.settings.choice.reduced` | `Reduced` | PROPOSAL (settings writer) | 100/16/1 | `flashing` |
| `menu.settings.choice.auto` | `Auto` | PROPOSAL (settings writer) | 100/16/1 | `reduce_motion`, `gamepad_prompts` |
| `menu.settings.choice.big_hits` | `Big hits` | PROPOSAL (settings writer) | 100/16/1 | `damage_numbers` |
| `menu.settings.choice.all` | `All` | PROPOSAL (settings writer) | 100/16/1 | `damage_numbers` |
| `menu.settings.choice.text_100` | `100%` | PROPOSAL (settings writer) | 100/16/1 | `text_size_pct` |
| `menu.settings.choice.text_125` | `125%` | PROPOSAL (settings writer) | 100/16/1 | |
| `menu.settings.choice.text_150` | `150%` | PROPOSAL (settings writer) | 100/16/1 | |
| `menu.settings.choice.low` | `Low` | PROPOSAL (settings writer) | 100/16/1 | `graphics_quality` |
| `menu.settings.choice.medium` | `Medium` | PROPOSAL (settings writer) | 100/16/1 | `graphics_quality`, `touch_stick_size` |
| `menu.settings.choice.high` | `High` | PROPOSAL (settings writer) | 100/16/1 | `graphics_quality` |
| `menu.settings.choice.small` | `Small` | PROPOSAL (settings writer) | 100/16/1 | `touch_stick_size` |
| `menu.settings.choice.large` | `Large` | PROPOSAL (settings writer) | 100/16/1 | `touch_stick_size` |
| `menu.settings.choice.fps_30` | `30` | PROPOSAL (settings writer) | 100/16/1 | `frame_cap` |
| `menu.settings.choice.fps_60` | `60` | PROPOSAL (settings writer) | 100/16/1 | |
| `menu.settings.choice.fps_120` | `120` | PROPOSAL (settings writer) | 100/16/1 | |
| `menu.settings.choice.unlimited` | `No limit` | PROPOSAL (settings writer value `unlimited`) | 100/16/1 | |
| `menu.settings.choice.palette_default` | `Standard` | PROPOSAL (settings writer value `default`) | 100/16/1 | `danger_mark_palette` |
| `menu.settings.choice.palette_red_green` | `Red-green safe` | PROPOSAL (settings writer value `red_green`) | 150/16/1 | |
| `menu.settings.choice.palette_blue_yellow` | `Blue-yellow safe` | PROPOSAL (settings writer value `blue_yellow`) | 150/16/1 | |
| `menu.settings.choice.floating` | `Floating` | PROPOSAL (SCREENS-menus) | 100/16/1 | `touch_stick_mode` |
| `menu.settings.choice.fixed` | `Fixed` | PROPOSAL (SCREENS-menus) | 100/16/1 | |
| `menu.settings.choice.steer` | `Steer` | PROPOSAL (settings writer) | 100/16/1 | `mouse_control_mode` |
| `menu.settings.choice.face` | `Face` | PROPOSAL (settings writer) | 100/16/1 | |
| `menu.settings.choice.xbox` | `Xbox` | PROPOSAL (settings writer) | 100/16/1 | `gamepad_prompts` |
| `menu.settings.choice.playstation` | `PlayStation` | PROPOSAL (settings writer) | 100/16/1 | |
| `menu.settings.choice.nintendo` | `Nintendo` | PROPOSAL (settings writer) | 100/16/1 | |
| `menu.settings.choice.en` | `English` | PROPOSAL (settings writer value `en`) | 100/16/1 | `language` |
| `menu.settings.choice.delay_0` | `None` | PROPOSAL (settings writer value `0.00`) | 100/16/1 | `card_input_delay_s` |
| `menu.settings.choice.delay_s` | `{s} s` | PROPOSAL | 100/16/1 | `0.20`, `0.35`, `0.50`. A no-break space (U+00A0) stands before s, so the figure and its unit stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `menu.remap.title` | `REMAP KEYS` | PROPOSAL (LR401) | 390/60/1 | Title of the Remap keys view. Room: LR460 (6), LR512 P2C-61 (e). The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 9 characters at 60 pt; it makes 2 lines of these words, the longest of 5 characters, for a room of 1 line), the real measure passes it (1 line, the widest 387.8 pt in Vollkorn 700, letter spacing 0.01 em), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)). |
| `menu.remap.primary` | `Primary` | PROPOSAL (LR460 (2) (key: LR401; word: LR400)) | 134/26/1 | Head of the first key slot. Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.secondary` | `Secondary` | PROPOSAL (LR460 (2) (key: LR401; word: LR400)) | 134/26/1 | Head of the second key slot. Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.reset` | `RESET TO DEFAULTS` | PROPOSAL (LR460 (4) (LR401); capitals LR512 P2C-88 (c)) | 211/18/1 | Fixed outside the scroll. Takes the place of `menu.settings.key_bindings.reset`, retired by LR460 (4). Room: LR460 (6), LR512 P2C-61 (e). The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 16 characters at 18 pt; it makes 2 lines of these words, the longest of 8 characters, for a room of 1 line), the real measure passes it (1 line, the widest 183.9 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)). |
| `menu.remap.capture` | `Press any key, or Esc to cancel` | PROPOSAL (LR460 (4) (LR401)) | 321/20/4 | The small prompt over the view while a slot waits for a key Takes the place of `menu.settings.key_bindings.prompt`, retired by LR460 (4). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.move_up` | `Move Up` | PROPOSAL (LR460 (3) (LR401)) | 572/26/2 | Action name, row 1 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.move_down` | `Move Down` | PROPOSAL (LR460 (3) (LR401)) | 572/26/2 | Action name, row 2 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.move_left` | `Move Left` | PROPOSAL (LR460 (3) (LR401)) | 572/26/2 | Action name, row 3 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.move_right` | `Move Right` | PROPOSAL (LR460 (3) (LR401)) | 572/26/2 | Action name, row 4 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.pause` | `Pause` | PROPOSAL (LR460 (3) (LR401)) | 572/26/2 | Action name, row 5 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.reroll` | `Reroll` | PROPOSAL (LR460 (3) (LR401)) | 572/26/2 | Action name, row 6 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.banish` | `Banish` | PROPOSAL (LR460 (3) (LR401)) | 572/26/2 | Action name, row 7 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.hold` | `Hold` | PROPOSAL (LR460 (3) (LR401)) | 572/26/2 | Action name, row 8 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.skip` | `Skip` | PROPOSAL (LR460 (3) (LR401)) | 572/26/2 | Action name, row 9 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.quick_pick_1` | `Quick-pick 1` | PROPOSAL (LR460 (3) (LR401)) | 572/26/2 | Action name, row 10 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.quick_pick_2` | `Quick-pick 2` | PROPOSAL (LR460 (3) (LR401)) | 572/26/2 | Action name, row 11 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.quick_pick_3` | `Quick-pick 3` | PROPOSAL (LR460 (3) (LR401)) | 572/26/2 | Action name, row 12 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.previous_tab` | `Previous Tab` | PROPOSAL (LR460 (3) (LR401)) | 572/26/2 | Action name, row 13 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.next_tab` | `Next Tab` | PROPOSAL (LR460 (3) (LR401)) | 572/26/2 | Action name, row 14 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.turn_plinth_left` | `Turn Knight Left` | PROPOSAL (LR460 (3) (LR401); words LR504 P2C-85 (e)) | 572/26/2 | Action name, row 15 of 17 (`GAME-PLAN-settings.md` line 234). Words by LR504 P2C-85 (e): line 234 writes `Turn Plinth Left` and changes with this key; the key's name stays. Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.turn_plinth_right` | `Turn Knight Right` | PROPOSAL (LR460 (3) (LR401); words LR504 P2C-85 (e)) | 572/26/2 | Action name, row 16 of 17 (`GAME-PLAN-settings.md` line 234). Words by LR504 P2C-85 (e): line 234 writes `Turn Plinth Right` and changes with this key; the key's name stays. Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.open_settings` | `Open Settings` | PROPOSAL (LR460 (3) (LR401)) | 572/26/2 | Action name, row 17 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.tab_keyboard` | `KEYBOARD` | PROPOSAL (LR403 (a)) | 442/26/1 | Tab of the keyboard list (LR403 (a) stays: LR511 P2C-67 (e)). The room is the word's own inside the tab (the plate less its side rooms), the hardest a layout gives it. Capitals LR512 P2C-88 (c). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.tab_controller` | `CONTROLLER` | PROPOSAL (LR403 (a)) | 442/26/1 | Tab of the controller list (LR403 (a) stays: LR511 P2C-67 (e)). The room is the word's own inside the tab (the plate less its side rooms), the hardest a layout gives it. Capitals LR512 P2C-88 (c). Room: LR460 (6), LR512 P2C-61 (e). |
| `menu.remap.capture_pad` | `Press a button, or B to cancel` | PROPOSAL (LR403 (a)) | 321/20/4 | The capture line of the controller list (LR403 (a) stays: LR511 P2C-67 (e)). Room: LR460 (6), LR512 P2C-61 (e). |

Button glyph words (the settings writer): the prompt icons show the device's own button names, kept as the hardware prints them, so they are not translated and are not keys here: keyboard `W`, `A`, `S`, `D`, `Arrows`, `Tab`, `Shift+Tab`, `Enter`, `Space`, `Esc`, `P`, `R`, `B`, `H`, `1`, `2`, `3`, `Q`, `E`, `[`, `]`, `J`, `L`, `G`, `PageUp`, `PageDown`; Xbox `A`, `B`, `X`, `Y`, `LB`, `RB`, `LT`, `RT`, `Menu`; PlayStation `Cross`, `Circle`, `Square`, `Triangle`, `L1`, `R1`, `L2`, `R2`, `Options`; Nintendo `A`, `B`, `Y`, `X`, `L`, `R`, `ZL`, `ZR`, `+`. One exception is keyed: `menu.glyph.arrows` below, because `Arrows` is an English word.

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `menu.glyph.arrows` | `Arrows` | PROPOSAL (settings writer) | 60/12/1 | Arrow keys glyph |

## 12. Item cards: weapons, evolved forms, fusions

What a card shows (Systems section 5): icon, name, the rank change, its text, element, and partner. The name is the shown name in `GAME-PLAN-catalogue.md` (Armoury and build IDs); this file does not repeat names. The text is:

- A new weapon (rank 1): its one sentence, `card.weapon.<id>.desc`.
- A rank card (ranks 2 to 5): the stat lines that change at that rank, from the Rank adds lists of `BALANCE-weapons.md`, in the order written there. Each line is a whole line from the stat table below; lines sit side by side with a wide gap and wrap as tags.
- An evolved form or fusion: its one or two sentences, `card.evolved.<id>.desc` or `card.fusion.<id>.desc`. The same text shows in the Armoury, on the resting card (UI14) and in Pause. A final form has no rank card and is never offered on a hand: it is not an ordinary card or a rank target (exact rules A1, A3 and A5; LR492 P2C-143 (g)). On the Pause the Build row of a final form shows its name, then `run.pause.item_evolved` or `run.pause.item_fused` where `run.pause.item_rank` stands on a ranked row, no pips and no third line (LR498 P2C-179 (e)).

Percent fills are the change from the rank before, rounded to a whole percent: damage new / old - 1; attack speed old cooldown / new cooldown - 1. When a rank makes something slower or smaller to pay for another gain, the card shows it with a minus, so the card never hides a trade.

Element words on a card: `card.element.<element>`. The values in the rank table are at the start values in `BALANCE-weapons.md` as read for this file; the build computes them from the settings, so the table is a check, not a source.

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `card.element.steel` | `Steel` | PROPOSAL (Systems section 4) | 80/11/1 | |
| `card.element.fire` | `Fire` | PROPOSAL | 80/11/1 | |
| `card.element.frost` | `Frost` | PROPOSAL | 80/11/1 | |
| `card.element.storm` | `Storm` | PROPOSAL | 80/11/1 | |
| `card.element.holy` | `Holy` | PROPOSAL | 80/11/1 | |
| `card.element.blight` | `Blight` | PROPOSAL | 80/11/1 | |
| `card.stat.damage` | `Damage +{pct}%` | MEASURED UI3-1 (`Damage +15%`) | 120/11/1 | The weapon's own setting, named in its rank row |
| `card.stat.damage_down` | `Damage per pool -{pct}%` | PROPOSAL | 160/11/1 | `w_mire_damage` when a pool is added |
| `card.stat.couched` | `Couched damage +{pct}%` | PROPOSAL | 160/11/1 | `w_lance_couch_damage` |
| `card.stat.couched_reach` | `Couched reach +{pct}%` | PROPOSAL | 160/11/1 | `w_lance_couch_length_L` |
| `card.stat.attack_speed_up` | `Attack speed +{pct}%` | PROPOSAL (UI3-1 drew `Speed +10%`; named so it is not read as riding speed) | 160/11/1 | The weapon's own setting, named in its rank row |
| `card.stat.attack_speed_down` | `Attack speed -{pct}%` | PROPOSAL | 160/11/1 | The weapon's own setting, named in its rank row when a rank adds a body and waits longer |
| `card.stat.arc` | `Arc +{deg} degrees` | PROPOSAL | 120/11/1 | The weapon's own setting, named in its rank row. A no-break space (U+00A0) stands before degrees, so the figure and its unit stay on one line (the lead's mails of 9:43 PM and 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `card.stat.area` | `Area +{pct}%` | PROPOSAL | 120/11/1 | The weapon's own setting, named in its rank row |
| `card.stat.reach` | `Reach +{pct}%` | PROPOSAL | 120/11/1 | The weapon's own setting, named in its rank row |
| `card.stat.spin` | `Spin speed +{pct}%` | PROPOSAL | 160/11/1 | Flail circle time |
| `card.stat.sweep` | `Sweep speed +{pct}%` | PROPOSAL | 160/11/1 | Saint's Ray full circle time |
| `card.stat.proj_speed` | `Projectile speed +{pct}%` | PROPOSAL | 160/11/1 | The weapon's own setting, named in its rank row |
| `card.stat.pierce` | `Pierce +{n}` | MEASURED UI3-1 (`Pierce +2`) | 120/11/1 | The weapon's own setting, named in its rank row |
| `card.stat.bounces` | `Bounces +{n}` | PROPOSAL | 120/11/1 | `w_runestones_bounces` |
| `card.stat.jumps` | `Jumps +{n}` | PROPOSAL | 120/11/1 | `w_curse_jumps` |
| `card.stat.push` | `Push +{pct}%` | PROPOSAL | 120/11/1 | The weapon's own setting, named in its rank row |
| `card.stat.root` | `Root +{s} s` | PROPOSAL | 120/11/1 | `w_snares_root_s`. A no-break space (U+00A0) stands before s, so the figure and its unit stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `card.stat.bleed` | `Bleed +{s} s` | PROPOSAL | 120/11/1 | The weapon's own setting, named in its rank row. A no-break space (U+00A0) stands before s, so the figure and its unit stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `card.stat.rot` | `Rot +{s} s` | PROPOSAL | 120/11/1 | The weapon's own setting, named in its rank row. A no-break space (U+00A0) stands before s, so the figure and its unit stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `card.stat.chill` | `Chill stacks +{n}` | PROPOSAL | 160/11/1 | The weapon's own setting, named in its rank row |
| `card.stat.lasts` | `Lasts +{s} s` | PROPOSAL | 120/11/1 | `w_mire_life_s`. A no-break space (U+00A0) stands before s, so the figure and its unit stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `card.stat.couch_time` | `Couches {s} s sooner` | PROPOSAL | 160/11/1 | Lance couch time. A no-break space (U+00A0) stands before s, so the figure and its unit stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `card.stat.recharge` | `Shield back {s} s sooner` | PROPOSAL | 160/11/1 | Iron Bulwark recharge. A no-break space (U+00A0) stands before s, so the figure and its unit stay on one line (the lead's mail of 9:43 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `card.stat.status_burn` | `Hits now Burn` | PROPOSAL (Systems D46) | 160/11/1 | Rank 3 |
| `card.stat.status_chill` | `Hits now Chill` | PROPOSAL | 160/11/1 | Rank 3 |
| `card.stat.status_shock` | `Hits now Shock` | PROPOSAL | 160/11/1 | Rank 3 |
| `card.stat.status_smite` | `Hits now Smite` | PROPOSAL | 160/11/1 | Rank 3 |
| `card.stat.status_smite_couched` | `Couched hits now Smite` | PROPOSAL | 160/11/1 | Lance rank 3 |
| `card.count.cinder_hatchets` | `{n, plural, one {+1 Hatchet} other {+# Hatchets}}` | PROPOSAL (UI3-1 shape `+1 Arrow`) | 120/11/1 | `w_hatchets_count` |
| `card.count.iron_snares` | `{n, plural, one {+1 Snare} other {+# Snares}}` | PROPOSAL | 120/11/1 | `w_snares_count` |
| `card.count.thunder_bell` | `{n, plural, one {+1 Bolt} other {+# Bolts}}` | PROPOSAL | 120/11/1 | `w_bell_count` |
| `card.count.rune_stones` | `{n, plural, one {+1 Stone} other {+# Stones}}` | PROPOSAL | 120/11/1 | `w_runestones_count` |
| `card.count.storm_falcons` | `{n, plural, one {+1 Falcon} other {+# Falcons}}` | PROPOSAL | 120/11/1 | `w_falcons_count` |
| `card.count.plague_mire` | `{n, plural, one {+1 Pool} other {+# Pools}}` | PROPOSAL | 120/11/1 | `w_mire_count` |
| `card.count.longbow` | `{n, plural, one {+1 Arrow} other {+# Arrows}}` | MEASURED UI3-1 (`+1 Arrow`) | 120/11/1 | Kept for a later rank that adds arrows; no rank uses it at start values |

### New weapon text (rank 1)

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `card.weapon.greatsword.desc` | `Cuts left, then right, across your front. Bleeds.` | PROPOSAL | 250/13/2 | |
| `card.weapon.knight_lance.desc` | `Jabs ahead. Ride straight to couch it and pierce a line.` | PROPOSAL | 250/13/2 | |
| `card.weapon.spiked_flail.desc` | `A spiked ball whirls round you. Rots.` | PROPOSAL | 250/13/2 | |
| `card.weapon.longbow.desc` | `Shoots the nearest foe and pierces one. Chills.` | PROPOSAL | 250/13/2 | |
| `card.weapon.fireball.desc` | `Lobs a blast at the thickest crowd and pushes it back.` | PROPOSAL | 250/13/2 | |
| `card.weapon.cinder_hatchets.desc` | `Throws a fan of hatchets the way you face.` | PROPOSAL | 250/13/2 | |
| `card.weapon.pyre_nova.desc` | `A ring of flame spreads from you and pushes foes back.` | PROPOSAL | 250/13/2 | |
| `card.weapon.frost_horn.desc` | `Blows a cone of freezing wind ahead. Chills.` | PROPOSAL | 250/13/2 | |
| `card.weapon.rime_glaive.desc` | `Throws a blade at the nearest foe. It flies back to you.` | PROPOSAL | 250/13/2 | |
| `card.weapon.iron_bulwark.desc` | `Blocks one hit, then sends out a shockwave that pushes.` | PROPOSAL | 250/13/2 | |
| `card.weapon.iron_snares.desc` | `Drops traps behind you that root and Bleed.` | PROPOSAL | 250/13/2 | |
| `card.weapon.thunder_bell.desc` | `Each peal drops bolts on the nearest foes.` | PROPOSAL | 250/13/2 | |
| `card.weapon.rune_stones.desc` | `Stones fly the way you face and bounce off foes.` | PROPOSAL | 250/13/2 | |
| `card.weapon.storm_falcons.desc` | `Falcons dive at elites first, then the toughest foe.` | PROPOSAL | 250/13/2 | |
| `card.weapon.censer.desc` | `Holy smoke hurts foes close round you.` | PROPOSAL | 250/13/2 | |
| `card.weapon.saints_ray.desc` | `A beam sweeps round you, starting where you face.` | PROPOSAL | 250/13/2 | |
| `card.weapon.blight_curse.desc` | `Curses the nearest foe, then jumps to the next. Rots.` | PROPOSAL | 250/13/2 | |
| `card.weapon.plague_mire.desc` | `Opens rotting pools under the thickest crowd.` | PROPOSAL | 250/13/2 | |

### Evolved forms

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `card.evolved.evolved_crimson_oath.desc` | `Every third cut is a full circle.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_sunderlance.desc` | `The couched thrust pierces a whole line of the screen and ends in a burst of light.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_morning_star_of_ruin.desc` | `Two balls on a longer chain. Heavier Rot.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_bow_of_the_long_winter.desc` | `Three arrows, more damage to big foes. Hits Freeze ordinary foes.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_hellfire_barrage.desc` | `Lobs a cluster of five blasts.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_wildfire_volley.desc` | `A wider fan of hatchets. The last hit bursts.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_pyre_of_kings.desc` | `Two rings of flame. The second leaves Burn.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_horn_of_the_long_winter.desc` | `A wider cone that Freezes ordinary foes.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_winters_crescent.desc` | `Two glaives: one at the nearest foe, one the opposite way.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_aegis_of_the_last_keep.desc` | `Blocks two hits. The shockwave Bleeds.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_maw_of_the_pit.desc` | `A ring of snares round you that pull foes in.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_doom_bell.desc` | `Each bolt jumps once to the next nearest foe.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_wyrd_stones.desc` | `More stones. Hits Shock.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_storm_eagles.desc` | `Each dive calls down lightning.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_thurible_of_judgement.desc` | `Wider smoke. Each kill heals you a little.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_eye_of_dawn.desc` | `Two beams, back to back.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_pestilence.desc` | `Cursed foes burst into more curses.` | PROPOSAL | 250/13/3 | |
| `card.evolved.evolved_drowned_fen.desc` | `Pools spread and join.` | PROPOSAL | 250/13/3 | |

### Fusions

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `card.fusion.unbroken_charge.desc` | `Shielded while you gallop. Each lance hit sends a shockwave.` | PROPOSAL | 250/13/3 | |
| `card.fusion.stormward_snares.desc` | `Each snare that snaps calls lightning onto nearby foes.` | PROPOSAL | 250/13/3 | |
| `card.fusion.frostfire_maelstrom.desc` | `The ring turns fire, then ice. Burning shatters frozen foes.` | PROPOSAL | 250/13/3 | |
| `card.fusion.the_wild_hunt.desc` | `Falcons mark the toughest foes. Arrows seek the marked.` | PROPOSAL | 250/13/3 | |
| `card.fusion.cathedral_of_dawn.desc` | `Beams burst from the ground in a star round you.` | PROPOSAL | 250/13/3 | |
| `card.fusion.comet_flail.desc` | `The ball becomes a burning comet. Each full turn hurls a fireball.` | PROPOSAL | 250/13/3 | |

### Rank cards (ranks 2 to 5)

Each row is one card's body: the stat lines shown and their fills at the start values. Room for the joined body: 250/11/3.

| Key | Weapon ID | Rank | Lines and fills |
|---|---|---|---|
| `card.weapon.greatsword.rank2` | greatsword | 2 | `card.stat.damage` pct=33 from `w_greatsword_damage` |
| `card.weapon.greatsword.rank3` | greatsword | 3 | `card.stat.damage` pct=17 from `w_greatsword_damage`; `card.stat.attack_speed_up` pct=5 from `w_greatsword_cooldown_s`; `card.stat.arc` deg=10 from `w_greatsword_arc_deg`; `card.stat.bleed` s=0.5 from `w_greatsword_bleed_s` |
| `card.weapon.greatsword.rank4` | greatsword | 4 | `card.stat.damage` pct=14 from `w_greatsword_damage`; `card.stat.attack_speed_up` pct=17 from `w_greatsword_cooldown_s` |
| `card.weapon.greatsword.rank5` | greatsword | 5 | `card.stat.damage` pct=12 from `w_greatsword_damage`; `card.stat.attack_speed_up` pct=6 from `w_greatsword_cooldown_s`; `card.stat.arc` deg=5 from `w_greatsword_arc_deg`; `card.stat.bleed` s=0.5 from `w_greatsword_bleed_s` |
| `card.weapon.knight_lance.rank2` | knight_lance | 2 | `card.stat.damage` pct=30 from `w_lance_jab_damage`; `card.stat.couched` pct=35 from `w_lance_couch_damage` |
| `card.weapon.knight_lance.rank3` | knight_lance | 3 | `card.stat.damage` pct=15 from `w_lance_jab_damage`; `card.stat.couched` pct=13 from `w_lance_couch_damage`; `card.stat.attack_speed_up` pct=7 from `w_lance_cooldown_s`; `card.stat.couch_time` s=0.2 from `w_lance_couch_s`; `card.stat.status_smite_couched` from `w_lance_couch_smite` |
| `card.weapon.knight_lance.rank4` | knight_lance | 4 | `card.stat.damage` pct=20 from `w_lance_jab_damage`; `card.stat.couched` pct=19 from `w_lance_couch_damage`; `card.stat.attack_speed_up` pct=4 from `w_lance_cooldown_s`; `card.stat.reach` pct=9 from `w_lance_jab_length_L`; `card.stat.couched_reach` pct=12 from `w_lance_couch_length_L` |
| `card.weapon.knight_lance.rank5` | knight_lance | 5 | `card.stat.damage` pct=33 from `w_lance_jab_damage`; `card.stat.couched` pct=10 from `w_lance_couch_damage`; `card.stat.attack_speed_up` pct=4 from `w_lance_cooldown_s`; `card.stat.couch_time` s=0.2 from `w_lance_couch_s` |
| `card.weapon.spiked_flail.rank2` | spiked_flail | 2 | `card.stat.damage` pct=12 from `w_flail_damage`; `card.stat.spin` pct=19 from `w_flail_period_s` |
| `card.weapon.spiked_flail.rank3` | spiked_flail | 3 | `card.stat.damage` pct=22 from `w_flail_damage`; `card.stat.reach` pct=12 from `w_flail_chain_L`; `card.stat.rot` s=0.5 from `w_flail_rot_s` |
| `card.weapon.spiked_flail.rank4` | spiked_flail | 4 | `card.stat.damage` pct=9 from `w_flail_damage`; `card.stat.spin` pct=17 from `w_flail_period_s` |
| `card.weapon.spiked_flail.rank5` | spiked_flail | 5 | `card.stat.damage` pct=25 from `w_flail_damage`; `card.stat.rot` s=0.5 from `w_flail_rot_s` |
| `card.weapon.longbow.rank2` | longbow | 2 | `card.stat.damage` pct=25 from `w_longbow_damage`; `card.stat.pierce` n=1 from `w_longbow_pierce` |
| `card.weapon.longbow.rank3` | longbow | 3 | `card.stat.damage` pct=33 from `w_longbow_damage`; `card.stat.proj_speed` pct=7 from `w_longbow_speed_L_s` |
| `card.weapon.longbow.rank4` | longbow | 4 | `card.stat.attack_speed_up` pct=31 from `w_longbow_cooldown_s` |
| `card.weapon.longbow.rank5` | longbow | 5 | `card.stat.damage` pct=20 from `w_longbow_damage`; `card.stat.chill` n=1 from `w_longbow_chill_stacks`; `card.stat.proj_speed` pct=7 from `w_longbow_speed_L_s` |
| `card.weapon.fireball.rank2` | fireball | 2 | `card.stat.damage` pct=20 from `w_fireball_damage`; `card.stat.attack_speed_up` pct=3 from `w_fireball_cooldown_s`; `card.stat.area` pct=4 from `w_fireball_radius_L` |
| `card.weapon.fireball.rank3` | fireball | 3 | `card.stat.damage` pct=25 from `w_fireball_damage`; `card.stat.status_burn` from `w_fireball_burn`; `card.stat.push` pct=17 from `w_fireball_push_L` |
| `card.weapon.fireball.rank4` | fireball | 4 | `card.stat.attack_speed_up` pct=19 from `w_fireball_cooldown_s` |
| `card.weapon.fireball.rank5` | fireball | 5 | `card.stat.damage` pct=27 from `w_fireball_damage`; `card.stat.push` pct=14 from `w_fireball_push_L` |
| `card.weapon.cinder_hatchets.rank2` | cinder_hatchets | 2 | `card.count.cinder_hatchets` n=1 from `w_hatchets_count` |
| `card.weapon.cinder_hatchets.rank3` | cinder_hatchets | 3 | `card.stat.damage` pct=22 from `w_hatchets_damage`; `card.stat.status_burn` from `w_hatchets_burn` |
| `card.weapon.cinder_hatchets.rank4` | cinder_hatchets | 4 | `card.stat.attack_speed_up` pct=25 from `w_hatchets_cooldown_s` |
| `card.weapon.cinder_hatchets.rank5` | cinder_hatchets | 5 | `card.count.cinder_hatchets` n=1 from `w_hatchets_count`; `card.stat.damage` pct=9 from `w_hatchets_damage`; `card.stat.arc` deg=2 from `w_hatchets_fan_deg`; `card.stat.attack_speed_down` pct=2 from `w_hatchets_cooldown_s` |
| `card.weapon.pyre_nova.rank2` | pyre_nova | 2 | `card.stat.damage` pct=29 from `w_pyre_damage`; `card.stat.area` pct=7 from `w_pyre_radius_L` |
| `card.weapon.pyre_nova.rank3` | pyre_nova | 3 | `card.stat.damage` pct=33 from `w_pyre_damage`; `card.stat.push` pct=12 from `w_pyre_push_L` |
| `card.weapon.pyre_nova.rank4` | pyre_nova | 4 | `card.stat.damage` pct=4 from `w_pyre_damage`; `card.stat.attack_speed_up` pct=19 from `w_pyre_cooldown_s`; `card.stat.push` pct=11 from `w_pyre_push_L` |
| `card.weapon.pyre_nova.rank5` | pyre_nova | 5 | `card.stat.damage` pct=24 from `w_pyre_damage`; `card.stat.push` pct=10 from `w_pyre_push_L` |
| `card.weapon.frost_horn.rank2` | frost_horn | 2 | `card.stat.damage` pct=28 from `w_horn_damage`; `card.stat.reach` pct=7 from `w_horn_length_L` |
| `card.weapon.frost_horn.rank3` | frost_horn | 3 | `card.stat.damage` pct=30 from `w_horn_damage` |
| `card.weapon.frost_horn.rank4` | frost_horn | 4 | `card.stat.attack_speed_up` pct=25 from `w_horn_cooldown_s`; `card.stat.chill` n=1 from `w_horn_chill_stacks` |
| `card.weapon.frost_horn.rank5` | frost_horn | 5 | `card.stat.damage` pct=23 from `w_horn_damage` |
| `card.weapon.rime_glaive.rank2` | rime_glaive | 2 | `card.stat.damage` pct=25 from `w_glaive_damage`; `card.stat.reach` pct=11 from `w_glaive_throw_L`; `card.stat.attack_speed_up` pct=6 from `w_glaive_cooldown_s` |
| `card.weapon.rime_glaive.rank3` | rime_glaive | 3 | `card.stat.damage` pct=30 from `w_glaive_damage`; `card.stat.status_chill` from `w_glaive_chill`; `card.stat.proj_speed` pct=6 from `w_glaive_speed_L_s` |
| `card.weapon.rime_glaive.rank4` | rime_glaive | 4 | `card.stat.attack_speed_up` pct=26 from `w_glaive_cooldown_s`; `card.stat.proj_speed` pct=6 from `w_glaive_speed_L_s` |
| `card.weapon.rime_glaive.rank5` | rime_glaive | 5 | `card.stat.damage` pct=23 from `w_glaive_damage` |
| `card.weapon.iron_bulwark.rank2` | iron_bulwark | 2 | `card.stat.damage` pct=27 from `w_bulwark_damage`; `card.stat.push` pct=20 from `w_bulwark_push_L` |
| `card.weapon.iron_bulwark.rank3` | iron_bulwark | 3 | `card.stat.damage` pct=11 from `w_bulwark_damage`; `card.stat.attack_speed_up` pct=15 from `w_bulwark_pulse_s`; `card.stat.recharge` s=2 from `w_bulwark_recharge_s` |
| `card.weapon.iron_bulwark.rank4` | iron_bulwark | 4 | `card.stat.damage` pct=24 from `w_bulwark_damage`; `card.stat.area` pct=7 from `w_bulwark_radius_L` |
| `card.weapon.iron_bulwark.rank5` | iron_bulwark | 5 | `card.stat.damage` pct=19 from `w_bulwark_damage`; `card.stat.push` pct=17 from `w_bulwark_push_L`; `card.stat.recharge` s=1 from `w_bulwark_recharge_s` |
| `card.weapon.iron_snares.rank2` | iron_snares | 2 | `card.stat.damage` pct=27 from `w_snares_damage`; `card.stat.root` s=0.2 from `w_snares_root_s` |
| `card.weapon.iron_snares.rank3` | iron_snares | 3 | `card.count.iron_snares` n=1 from `w_snares_count`; `card.stat.attack_speed_down` pct=31 from `w_snares_cooldown_s` |
| `card.weapon.iron_snares.rank4` | iron_snares | 4 | `card.stat.damage` pct=21 from `w_snares_damage`; `card.stat.bleed` s=0.5 from `w_snares_bleed_s` |
| `card.weapon.iron_snares.rank5` | iron_snares | 5 | `card.count.iron_snares` n=1 from `w_snares_count`; `card.stat.attack_speed_down` pct=17 from `w_snares_cooldown_s`; `card.stat.root` s=0.2 from `w_snares_root_s` |
| `card.weapon.thunder_bell.rank2` | thunder_bell | 2 | `card.count.thunder_bell` n=1 from `w_bell_count`; `card.stat.attack_speed_down` pct=13 from `w_bell_cooldown_s` |
| `card.weapon.thunder_bell.rank3` | thunder_bell | 3 | `card.stat.damage` pct=30 from `w_bell_damage`; `card.stat.status_shock` from `w_bell_shock` |
| `card.weapon.thunder_bell.rank4` | thunder_bell | 4 | `card.stat.attack_speed_up` pct=23 from `w_bell_cooldown_s` |
| `card.weapon.thunder_bell.rank5` | thunder_bell | 5 | `card.count.thunder_bell` n=1 from `w_bell_count`; `card.stat.attack_speed_down` pct=7 from `w_bell_cooldown_s` |
| `card.weapon.rune_stones.rank2` | rune_stones | 2 | `card.count.rune_stones` n=1 from `w_runestones_count`; `card.stat.attack_speed_down` pct=33 from `w_runestones_cooldown_s` |
| `card.weapon.rune_stones.rank3` | rune_stones | 3 | `card.stat.damage` pct=38 from `w_runestones_damage`; `card.stat.attack_speed_down` pct=3 from `w_runestones_cooldown_s` |
| `card.weapon.rune_stones.rank4` | rune_stones | 4 | `card.stat.attack_speed_up` pct=25 from `w_runestones_cooldown_s`; `card.stat.proj_speed` pct=7 from `w_runestones_speed_L_s` |
| `card.weapon.rune_stones.rank5` | rune_stones | 5 | `card.stat.damage` pct=9 from `w_runestones_damage`; `card.stat.bounces` n=1 from `w_runestones_bounces` |
| `card.weapon.storm_falcons.rank2` | storm_falcons | 2 | `card.count.storm_falcons` n=1 from `w_falcons_count`; `card.stat.attack_speed_down` pct=33 from `w_falcons_dive_s` |
| `card.weapon.storm_falcons.rank3` | storm_falcons | 3 | `card.stat.status_shock` from `w_falcons_shock`; `card.stat.attack_speed_up` pct=27 from `w_falcons_dive_s` |
| `card.weapon.storm_falcons.rank4` | storm_falcons | 4 | `card.stat.damage` pct=25 from `w_falcons_damage` |
| `card.weapon.storm_falcons.rank5` | storm_falcons | 5 | `card.count.storm_falcons` n=1 from `w_falcons_count`; `card.stat.attack_speed_down` pct=18 from `w_falcons_dive_s` |
| `card.weapon.censer.rank2` | censer | 2 | `card.stat.damage` pct=33 from `w_censer_damage`; `card.stat.area` pct=4 from `w_censer_radius_L` |
| `card.weapon.censer.rank3` | censer | 3 | `card.stat.attack_speed_up` pct=25 from `w_censer_tick_s`; `card.stat.status_smite` from `w_censer_smite` |
| `card.weapon.censer.rank4` | censer | 4 | `card.stat.damage` pct=25 from `w_censer_damage` |
| `card.weapon.censer.rank5` | censer | 5 | `card.stat.damage` pct=20 from `w_censer_damage`; `card.stat.area` pct=3 from `w_censer_radius_L` |
| `card.weapon.saints_ray.rank2` | saints_ray | 2 | `card.stat.damage` pct=29 from `w_ray_damage`; `card.stat.reach` pct=5 from `w_ray_length_L` |
| `card.weapon.saints_ray.rank3` | saints_ray | 3 | `card.stat.damage` pct=27 from `w_ray_damage`; `card.stat.status_smite` from `w_ray_smite` |
| `card.weapon.saints_ray.rank4` | saints_ray | 4 | `card.stat.damage` pct=7 from `w_ray_damage`; `card.stat.attack_speed_up` pct=17 from `w_ray_cooldown_s`; `card.stat.sweep` pct=33 from `w_ray_sweep_s` |
| `card.weapon.saints_ray.rank5` | saints_ray | 5 | `card.stat.damage` pct=27 from `w_ray_damage` |
| `card.weapon.blight_curse.rank2` | blight_curse | 2 | `card.stat.damage` pct=30 from `w_curse_damage`; `card.stat.attack_speed_up` pct=3 from `w_curse_cooldown_s` |
| `card.weapon.blight_curse.rank3` | blight_curse | 3 | `card.stat.damage` pct=23 from `w_curse_damage`; `card.stat.jumps` n=1 from `w_curse_jumps`; `card.stat.rot` s=0.5 from `w_curse_rot_s` |
| `card.weapon.blight_curse.rank4` | blight_curse | 4 | `card.stat.attack_speed_up` pct=28 from `w_curse_cooldown_s` |
| `card.weapon.blight_curse.rank5` | blight_curse | 5 | `card.stat.damage` pct=19 from `w_curse_damage`; `card.stat.rot` s=0.5 from `w_curse_rot_s` |
| `card.weapon.plague_mire.rank2` | plague_mire | 2 | `card.stat.damage` pct=33 from `w_mire_damage` |
| `card.weapon.plague_mire.rank3` | plague_mire | 3 | `card.count.plague_mire` n=1 from `w_mire_count`; `card.stat.damage_down` pct=30 from `w_mire_damage` |
| `card.weapon.plague_mire.rank4` | plague_mire | 4 | `card.stat.damage` pct=14 from `w_mire_damage`; `card.stat.area` pct=4 from `w_mire_radius_L`; `card.stat.lasts` s=0.5 from `w_mire_life_s` |
| `card.weapon.plague_mire.rank5` | plague_mire | 5 | `card.count.plague_mire` n=1 from `w_mire_count`; `card.stat.damage_down` pct=13 from `w_mire_damage` |


## 13. Relic cards

A relic card shows its name (catalogue), the sentence on rank 1 only, and its stat lines on every rank. The fill is what this rank adds, from the relic table of `BALANCE.md` (settings named in each row). A line whose stat does not change at a rank is left off that card: Quiver's projectile line shows at ranks 1, 3 and 5 and its extra shot damage line at ranks 2 and 4 (`quiver_extra_hit_share`, `BALANCE-build.md`); Fletching's pierce line shows at ranks 1, 3 and 5. Every relic rank shows at least one line.

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `card.relic.whetstone.desc` | `Sharpens every weapon you carry.` | PROPOSAL | 250/13/2 | |
| `card.relic.whetstone.damage` | `Damage +{pct}%` | MEASURED UI3-1 shape, drawn kit `Crit +8%` retired | 160/11/1 | `relic_whetstone` step, pct = 8 at start values |
| `card.relic.barding.desc` | `Armour for horse and rider. Each hit takes less health.` | PROPOSAL | 250/13/2 | |
| `card.relic.barding.armour` | `Armour +{n}` | PROPOSAL | 160/11/1 | `relic_barding` step, n = 1 at start values |
| `card.relic.gilded_spurs.desc` | `Your mount rides faster.` | PROPOSAL | 250/13/2 | |
| `card.relic.gilded_spurs.mount_speed` | `Mount speed +{s}%` | PROPOSAL | 160/11/1 | `relic_gilded_spurs` step, s = 2.5 at start values |
| `card.relic.quiver.desc` | `More projectiles for weapons that throw or shoot.` | PROPOSAL | 250/13/2 | |
| `card.relic.quiver.extra_damage` | `Extra shot damage +{pct}%` | PROPOSAL | 160/11/1 | `quiver_extra_hit_share` change from the rank before (new / old - 1): pct = 10 at rank 2, 9 at rank 4 (`BALANCE-build.md`) |
| `card.relic.quiver.projectiles` | `Projectiles +{n}` | PROPOSAL | 160/11/1 | `relic_quiver` step, n = 1 at ranks 1, 3 and 5 at start values |
| `card.relic.hourglass.desc` | `All your weapons attack sooner.` | PROPOSAL | 250/13/2 | |
| `card.relic.hourglass.attack_speed` | `Attack speed +{pct}%` | PROPOSAL | 160/11/1 | `relic_hourglass` step, pct = 6 at start values |
| `card.relic.grimoire.desc` | `All your attacks cover more ground.` | PROPOSAL | 250/13/2 | |
| `card.relic.grimoire.area` | `Area +{pct}%` | PROPOSAL | 160/11/1 | `relic_grimoire` step, pct = 8 at start values |
| `card.relic.reliquary.desc` | `Pools, traps and fields last longer.` | PROPOSAL | 250/13/2 | |
| `card.relic.reliquary.duration` | `Duration +{pct}%` | PROPOSAL | 160/11/1 | `relic_reliquary` step, pct = 10 at start values |
| `card.relic.fletching.desc` | `Projectiles fly faster and pass through more foes.` | PROPOSAL | 250/13/2 | |
| `card.relic.fletching.proj_speed` | `Projectile speed +{pct}%` | PROPOSAL | 160/11/1 | `relic_fletching` step, pct = 12 at start values |
| `card.relic.fletching.pierce` | `Pierce +{n}` | PROPOSAL | 160/11/1 | `relic_fletching` step, n = 1 at ranks 1, 3 and 5 at start values |
| `card.relic.trolls_heart.desc` | `More health, and you heal slowly.` | PROPOSAL | 250/13/2 | |
| `card.relic.trolls_heart.health` | `Max health +{pct}%` | PROPOSAL | 160/11/1 | `relic_trolls_heart` step, pct = 10 at start values |
| `card.relic.trolls_heart.mend` | `Heal {s} health a second` | PROPOSAL | 160/11/1 | `relic_trolls_heart` step, s = 0.1 at start values. A no-break space (U+00A0) stands before health, so the figure and its unit stay on one line (the lead's mails of 9:43 PM and 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `card.relic.lodestone.desc` | `Gems and gold come to you from farther away.` | PROPOSAL | 250/13/2 | |
| `card.relic.lodestone.pickup` | `Pickup range +{pct}%` | PROPOSAL | 160/11/1 | `relic_lodestone` step, pct = 20 at start values |
| `card.relic.gamblers_bones.desc` | `More critical hits. Chests hold more.` | PROPOSAL | 250/13/2 | |
| `card.relic.gamblers_bones.crit` | `Critical chance +{pct}%` | PROPOSAL | 160/11/1 | `relic_gamblers_bones` step, pct = 2 at start values |
| `card.relic.gamblers_bones.chests` | `Better chests` | PROPOSAL | 160/11/1 | `gamblers_bones_chest_shift` |
| `card.relic.scholars_crown.desc` | `Gain more experience.` | PROPOSAL | 250/13/2 | |
| `card.relic.scholars_crown.experience` | `Experience +{pct}%` | PROPOSAL | 160/11/1 | `relic_scholars_crown` step, pct = 5 at start values |

## 14. Mutation stage cards

Each stage card shows the stage name and one line (Systems section 7), never a health number (LR56). The stage word sits above the name.

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `card.mutation.stage` | `Stage {n} of 3` | PROPOSAL | 160/11/1 | 1 to 3. No-break spaces (U+00A0) stand after Stage and before and after the word of, so the word and its progress stay on one line (the lead's mails of 10:02 PM and 10:22 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `card.mutation.mutation_fire_ember_hooves.name` | `Ember Hooves` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_fire_ember_hooves.line` | `A short flame trail behind your mount Burns foes.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_fire_blazing_hooves.name` | `Blazing Hooves` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_fire_blazing_hooves.line` | `A longer flame trail, with more Burn.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_fire_scorched_earth.name` | `Scorched Earth` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_fire_scorched_earth.line` | `A wide trail of scorched ground that lasts longer.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_storm_static_charge.name` | `Static Charge` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_storm_static_charge.line` | `Foes close to you while you gallop take Shock.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_storm_stormcrest.name` | `Stormcrest` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_storm_stormcrest.line` | `Now and then an arc leaps from the mane to a near foe.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_storm_living_lightning.name` | `Living Lightning` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_storm_living_lightning.line` | `Mane and tail turn to lightning. Arcs chain between foes.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_steel_forged_plate.name` | `Forged Plate` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_steel_forged_plate.line` | `Foes your mount rams take Bleed.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_steel_war_barding.name` | `War Barding` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_steel_war_barding.line` | `Foes that touch your mount take damage.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_steel_ironclad.name` | `Ironclad` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_steel_ironclad.line` | `When you are hit, a pulse pushes foes back, then rests a while.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_blight_blight_veins.name` | `Blight Veins` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_blight_blight_veins.line` | `Foes that touch your mount get Rot.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_blight_plague_hide.name` | `Plague Hide` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_blight_plague_hide.line` | `When you are hit, a puff of rot bursts out.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_blight_blightborn.name` | `Blightborn` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_blight_blightborn.line` | `Foes that die with Rot burst and spread it.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_frost_frost_breath.name` | `Frost Breath` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_frost_frost_breath.line` | `Now and then your mount breathes a short cold cone that Chills.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_frost_rime_horns.name` | `Rime Horns` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_frost_rime_horns.line` | `A longer breath with stronger Chill.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_frost_winter_crown.name` | `Winter Crown` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_frost_winter_crown.line` | `A long freezing breath that Freezes small foes.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_holy_halo.name` | `Halo` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_holy_halo.line` | `Each kill heals you a little.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_holy_wings_of_light.name` | `Wings of Light` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_holy_wings_of_light.line` | `A wing sweep beside your mount pushes small foes back.` | PROPOSAL | 250/13/2 | |
| `card.mutation.mutation_holy_radiant_glory.name` | `Radiant Glory` | PROPOSAL (Systems section 7) | 250/16/1 | |
| `card.mutation.mutation_holy_radiant_glory.line` | `Now and then a flash Smites the strongest foes on screen.` | PROPOSAL | 250/13/2 | |

## 15. Achievement tasks

Names are in the catalogue achievement table. Each task is a short verb, the deed and the number, as the systems planner asked. The count shown under it uses `achievement.progress`.

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `achievement.progress` | `{done} of {count}` | PROPOSAL (one count form, as `menu.achievements.progress`) | 160/12/1 | The target column of the catalogue achievement table. No-break spaces (U+00A0) stand before and after the word of, so the two figures of the progress stay on one line (the lead's mail of 10:02 PM MT, Dec 1, 2026): copy this row, do not retype it |
| `achievement.achievement_forge_master.task` | `Evolve {count} different weapons.` | PROPOSAL | 300/13/2 | 18 |
| `achievement.achievement_bound_in_union.task` | `Make all {count} fusions.` | PROPOSAL | 300/13/2 | 6 |
| `achievement.achievement_unscathed.task` | `Win a level without taking a hit.` | PROPOSAL | 300/13/2 |  |
| `achievement.achievement_all_six_ablaze.task` | `Reach stage 3 in {count} mutation lines in one run.` | PROPOSAL | 300/13/2 | `achievement_all_lines_count`, 6 |
| `achievement.achievement_rider_of_every_beast.task` | `Beat a lord riding each of the {count} mounts, your first horse too.` | PROPOSAL (LR84) | 300/13/2 | 9; counts the mount ridden on each lord level clear |
| `achievement.achievement_dawnbringer.task` | `Win all {count} levels.` | PROPOSAL | 300/13/2 | 80 |
| `achievement.achievement_slayer_of_hosts.task` | `Defeat {count} enemies.` | PROPOSAL | 300/13/2 | `achievement_kill_total`, 250,000 shown with a thousands mark |
| `achievement.achievement_keeper_of_the_bestiary.task` | `Defeat each of the {count} enemies in the Bestiary.` | PROPOSAL | 300/13/2 | 176 |
| `achievement.achievement_unbroken_oath.task` | `Beat each of the {count} lords without a revive.` | PROPOSAL | 300/13/2 | 8 |

## 16. Bestiary entries

Each Bestiary entry shows two sentences (Systems section 10). Room: 312/15/8 in the entry panel on the upright phone.

The 104 entries that already have their sentences are not rewritten here; the build reads them from the file that owns them:

- 80 regulars and 16 named elites: the Bestiary entry line under each body in `ENEMIES-rosters.md`. MEASURED by `check_text.py`: all 96 fit the room.
- 8 lords: the first two sentences under each lord heading in `ENEMIES-lords.md`. MEASURED: all 8 fit; across the 104 the longest takes 8 lines of 8, so none may grow.

The 72 below are the 24 giants and 48 bosses, keyed by the catalogue's Bestiary ID. The first sentence says what the body is in its land; the second says what to watch for, taken from the giant's added attack card (G1 to G4, `ENEMIES-bosses.md` section 3) or the boss card's Sees line (`boss-cards/`). Great Roc, Ruin Arbalester and Hob Horse-Thief follow their signatures as rewritten under LR73 (read 7:30 PM MT). Sent to the boss designer to check against the cards.

| Key | Text | Status | Room | Fills |
|---|---|---|---|---|
| `bestiary.enemy_la1_giant_boar_raider.lore` | `A Boar Raider grown as big as a cart, cleaver and shield to match. Once each round it gives a war cry in a ring round itself and calls up to six more. Be outside the ring when it braces.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la1_giant_gargoyle_hound.lore` | `The oldest gutter cur of the Keep, its stone gone green and its chain still on. It pounces three times along marked lanes. Turn hard after each one, because a straight line away loses.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la1_giant_battering_rammer.lore` | `A Rammer the size of a gatehouse, with a whole tree trunk for a ram. Its long charge ends in a ring at the end of the lane. Step out of both, then strike while its ram is stuck in the ground.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la1_siege_breaker_ogre.lore` | `An ogre in a horned helm who swings a log club bound in iron bands. He cannot sidestep, so after each charge or smash, ride close round his shoulder.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la1_brigand_quarrelmaster.lore` | `A masked brigand in a green hood with a crossbow that fires five bolts. After each volley he cranks it, and he cannot leap while it spins.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la1_powder_badger.lore` | `A badger in a leather cap with three kegs on its back and a lit match. It aims by your hoofbeats, so stand still outside the rings, though its helpers still come for you.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la1_battlement_gargoyle.lore` | `A moss-grown gargoyle that tears blocks from the walls and drops them. A fallen block stops its swoop short, so keep one between you.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la1_skull_banner_warchief.lore` | `A boar-man chief who carries an ox-skull standard. Guards near the standard take less harm, so break the pole first.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la1_fox_plunder_rider.lore` | `A fox thief riding a boar loaded with treasure. Its dust trail shows its path, so cut across and wait on the trail.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la2_giant_briar_thrall.lore` | `A Briar Thrall so old the roots in its ribs have grown into a thicket. Once each round it gives a war cry in a ring round itself and calls up to six more. Be outside the ring when it braces.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la2_giant_dire_wolf.lore` | `The oldest wolf of the Blackwood, grey at the muzzle and as big as a horse. It pounces three times along marked lanes. Turn hard after each one, because a straight line away loses.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la2_giant_barkskin_treant.lore` | `A walking oak taller than the others, with a bark slab like a door. Its slam strikes a wide ring with a gap at its back. Ride round behind it before the shield comes down.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la2_hollow_sentinel.lore` | `A hollow tree giant split down the middle, with embers glowing in its chest. Cross the root seam and back, and the roots pull its chest open.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la2_briar_huntmistress.lore` | `A huntress with grey bark for skin and a bow that is still alive. Two missed darts grow a vine; draw her next shot across it from the far side.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la2_rotcap_sporemother.lore` | `A crone with shelf fungus for a hat and a spore sack on her back. Steer her rolling ball through her own cloud, and the backdraft bursts the sack.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la2_hollowmoon_owl.lore` | `A barred owl as big as a hut that roosts on dead branches. From its second perch it sheds quills; come in through the clear flank and strike the bare wing.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la2_wolfmother_thane.lore` | `A wolf chieftain with a spear for a standard. Leave the first wolf's lane, then strike her raised hand before the next wolf is marked.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la2_reliquary_hart.lore` | `A tawny fawn stag with a gold chest caught in its antlers. Ride level with it on the inside and strike the hinge from the side.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la3_giant_bog_drowned.lore` | `A Bog Drowned grown huge on the water it swallowed, its boat-hook as long as a mast. Once each round it gives a war cry in a ring round itself and calls up to six more. Be outside the ring when it braces.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la3_giant_marsh_leech.lore` | `A leech as long as a punt that has fed on the Mire for years. It pounces three times along marked lanes. Turn hard after each one, because a straight line away loses.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la3_giant_mire_troll.lore` | `A troll that has lashed a whole stretch of causeway to its arm. Its slam strikes a wide ring with a gap at its back. Ride round behind it before the shield comes down.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la3_drowned_colossus.lore` | `A stone knight hung with weed, with a bell for an arm. Its sinkhole has a dashed outline; dodge toward the bell side and ride round the marked lip.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la3_fen_hydra_spawn.lore` | `A six-headed coil that lives in the deep pools. One spit ends in a marked pool; lead its retreat through it and the heads choke.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la3_marsh_gas_ferryman.lore` | `A ferryman with a punt pole and jars of marsh gas. Burst one of the linked pockets; the trench sets off the pair and the jars blow open.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la3_bloodfen_mosquito_queen.lore` | `A mosquito as long as a horse that rules the Bloodfen. When she aims her needle, ride out past the dashed rim.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la3_drowned_bell_captain.lore` | `A drowned captain with a lantern boathook who tolls the shore bells. Strike the clapper of a bell on the quiet bank to stop the next toll.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la3_toadback_smuggler.lore` | `A smuggler riding a huge toad with a strongbox on its back. Cross its lane and wait inside; catch the toad when the end ring stops hurting.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la4_giant_sand_skitterer.lore` | `A Sand Skitterer the size of a wagon, its shell scoured white. Once each round it gives a war cry in a ring round itself and calls up to six more. Be outside the ring when it braces.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la4_giant_jackal_raider.lore` | `A jackal outrider taller than a camel, still running on bare paws. It pounces three times along marked lanes. Turn hard after each one, because a straight line away loses.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la4_giant_sandstone_golem.lore` | `A tomb guard carved to hold up a whole roof, its domed shield cracked. Its slam strikes a wide ring with a gap at its back. Ride round behind it before the shield comes down.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la4_giant_dune_scorpion.lore` | `A scorpion so big it carries a watchtower on its back. When the stinger pins the floor, stay out of the ring and ride into a gap between the eight lines near its flank.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la4_jackal_sun_archer.lore` | `A jackal archer who carries two mirrors to catch the sun. Watch which mirror is lit, then ride round its dark back to his shaded side.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la4_cinder_dung_roller.lore` | `A beetle that rolls a ball of hot cinders across the sand. Herd a Sand Skitterer close, and the beetle's own blast sets it off under its belly.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la4_great_roc.lore` | `A great bird of the Wastes that carries a column drum in its talons. When it lands to cry and beats its wings to rise, ride straight up into its sand wind to stall it.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la4_sand_khan_of_the_jackals.lore` | `A jackal lord in a lion skin with a sun-disc standard. Ripples in the sand show his outriders; cut inside the fork and down the nearer one first.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la4_gold_thief_on_a_sand_strider.lore` | `A thief riding a racing lizard with stolen gold. When it stops to dig, ride onto its tail and it cannot burrow.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la5_giant_frost_draugr.lore` | `A frozen soldier taller than the pass gate, still keeping watch. Once each round it gives a war cry in a ring round itself and calls up to six more. Be outside the ring when it braces.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la5_giant_snow_stalker.lore` | `The grey leader of the Snow Stalkers, as big as a bear. It pounces three times along marked lanes. Turn hard after each one, because a straight line away loses.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la5_giant_glacial_ram.lore` | `A ram buck big enough to knock down a whole byre. Its long charge ends in a ring at the end of the lane. Step out of both, then strike while its horns are stuck in the ground.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la5_avalanche_ettin.lore` | `A two-headed giant who swings a pine trunk. Hold its blind side and the heads fight over the club.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la5_frostbow_draugr.lore` | `A draugr archer with a bow of horn and ice. Lead him to an ice wall and sidestep his shot, so the arrow strikes the ice beside him and its shard hits his bow arm.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la5_icebound_mortarman.lore` | `A frost dwarf with a mortar on his back. His shells leave ice spikes; circle close so three of them hem in the mortar.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la5_crag_wyvern_matriarch.lore` | `The mother of the crag wyverns, with wings like grey sails. She lands to breathe; ride round the edge of the breath to her folded wings.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la5_mammoth_bull.lore` | `A mammoth bull with a war platform and two javelin throwers on its back. Read the throwers' lines and strike the flank behind its hind legs.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la5_draugr_sled_robber.lore` | `A draugr on a stolen sled pulled by two Snow Stalkers. At half health he cuts them loose and the sled slows to a walk.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la6_giant_ash_thrall.lore` | `An Ash Thrall built from a whole burned wall, light as cinders for its size. Once each round it gives a war cry in a ring round itself and calls up to six more. Be outside the ring when it braces.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la6_giant_hellhound.lore` | `A Hellhound as big as a horse that leaves burning prints on stone. It pounces three times along marked lanes. Turn hard after each one, because a straight line away loses.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la6_giant_iron_juggernaut.lore` | `A Juggernaut the size of a siege tower, with a forge burning in its helm. Its long charge ends in a ring at the end of the lane. Step out of both, then strike while it is stuck fast at the end.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la6_basalt_behemoth.lore` | `A beast of black stone with lava running in its seams. A burning crack cools into a grey plate; stand on it before the crush, then step clear.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la6_ruin_arbalester.lore` | `A gaunt siege marksman in charred mail and a furnace-visor helm, with a heavy iron arbalest. Sidestep each narrow bolt and stay inside the heat band, so its shots run down one line and foul the groove.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la6_twin_forge_wardens.lore` | `Two forge guards who share one life, one with a cannon and one with a hammer. Lead the hammer warden into the cannon's rings and the blast stuns him.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la6_ember_wyrm.lore` | `A wyrm with an iron collar that sheds cinders as it flies. Step between the four shard lines and break the slab, and the smoke brings it down.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la6_marshal_of_ruin.lore` | `The citadel's marshal, who carries a burning banner. Keep two of his guards alive and lead them away from the banner's glow until it goes out, then turn back and strike him.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la6_ashen_tithe_rider.lore` | `A tax rider on a Hellhound who drips molten gold. The puddles cool into coins; ride the cooled line and gather three to make him skid.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la7_giant_redcap_cutthroat.lore` | `A Redcap grown as tall as a birch, its sickle as long as a scythe. Once each round it gives a war cry in a ring round itself and calls up to six more. Be outside the ring when it braces.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la7_giant_gloam_hound.lore` | `A Gloam Hound with a coat as pale as moonlight and a horse's height. It pounces three times along marked lanes. Turn hard after each one, because a straight line away loses.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la7_giant_blackthorn_knight.lore` | `A thorn-bronze shell grown round a whole standing stone. Its slam strikes a wide ring with a gap at its back. Ride round behind it before the shield comes down.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la7_briar_boggart.lore` | `A boggart with toadstools on its scalp and a spiral stone in its hand. Its Smash leaves the stone as shelter; step out and get behind it before the quake.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la7_lantern_courtier.lore` | `A fae courtier in a gown of moth wings and a half-mask. Follow her through the vine arch.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la7_spore_duchess.lore` | `A fae duchess with skirts like the gills of a mushroom. Ride over her buds before they hatch into new foes.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la7_deaths_head_moth.lore` | `A charcoal hawk-moth with a skull on its back. Its dust cloud never hurts you, so wait inside while it rests, though its helpers still come.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la7_hollow_herald.lore` | `A herald on tall stilts who calls the court to order. When it plants its stilts wide, ride between its legs.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la7_hob_horse_thief.lore` | `A hob thief on a water horse, heavy with gold, that makes for the gate. Stay on its tail, and when its shadow stretches out behind, ride onto the shadow's head.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la8_giant_marble_acolyte.lore` | `A witness statue as tall as the colonnade, still marching in step. Once each round it gives a war cry in a ring round itself and calls up to six more. Be outside the ring when it braces.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la8_giant_brazen_eye_wheel.lore` | `A Brazen Eye-Wheel as wide as a gate that turns with no axle. It rolls three times along marked lanes. Turn hard after each one, because a straight line away loses.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la8_giant_dawn_lancer.lore` | `A Dawn Lancer twice a man's height whose lance is a temple beam. Its long charge ends in a ring at the end of the lane. Step out of both, then strike while its lance is stuck in the ground.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la8_gold_seam_titan.lore` | `A marble titan mended with gold seams that guards the terrace gate. Get a drum between you and it, then push the drum into it.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la8_arbiter_of_rays.lore` | `A judge of the terrace with a halo of eight blades. It shoots only along eight bearings, so stay between two.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la8_smoke_chain_bearer.lore` | `A priest who swings a censer on a long chain. After the burst, ride straight across its lane, not round it.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la8_seraph_of_the_long_watch.lore` | `A seraph with six iron wings that has watched the terrace for an age. After its head drops, wait beside it and watch the gold hand that marks its next dive.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la8_hierarch_of_the_host.lore` | `The high priest of the host, with a sun standard and a square of guards. Ride to the open side of the square right after the chime.` | PROPOSAL | 312/15/8 | |
| `bestiary.enemy_la8_treasury_chariot.lore` | `A winged marble horse drawing a chariot of gold on gold rails. Stand ahead of a junction so it turns inward, then cut across to the tight curve.` | PROPOSAL | 312/15/8 | |

## 17. Screen coverage

Every screen heading in both screens files, and the keys that hold its words. `check_text.py` reads this table and fails if a screen heading in either file is missing from it, or if a prefix here has no key.

| Screen | Key prefixes |
|---|---|
| SCREENS-run Screen 1: HUD on a computer (UI2-1) | `run.hud.` |
| SCREENS-run Screen 2: HUD on an iPad (UI18-1) | `run.hud.` |
| SCREENS-run Screen 3: HUD on an upright phone (UI18-2) | `run.hud.` |
| SCREENS-run Screen 4: Level-up cards (UI3-1) | `run.card.`, `card.weapon.`, `card.relic.`, `card.stat.`, `card.count.`, `card.element.` |
| SCREENS-run Screen 5: Chest opening as five moments (UI13-1) | `run.chest.` |
| SCREENS-run Screen 6: Chest peak, one item (UI13-2) | `run.chest.` |
| SCREENS-run Screen 7: Chest peak, three items (UI13-3) | `run.chest.` |
| SCREENS-run Screen 8: Chest peak, five items (UI13-4) | `run.chest.` |
| SCREENS-run Screen 9: Evolution as four moments (UI14-1) | `run.evolve.`, `card.evolved.` |
| SCREENS-run Screen 10: Fusion as four moments (UI14-2) | `run.fuse.`, `card.fusion.` |
| SCREENS-run Screen 11: The evolved card's moving frame (UI14-3) | `card.evolved.` |
| SCREENS-run Screen 12: Pause (UI11-1) | `run.pause.` |
| SCREENS-run Screen 13: Victory (UI11-2) | `run.victory.`, `run.result.` |
| SCREENS-run Screen 14: Defeat (UI11-4) | `run.defeat.`, `run.result.` |
| SCREENS-run Screen 15: First-run teaching captions | `run.teach.` |
| SCREENS-run Screen 16: Found-weapon banner | `run.found.` |
| SCREENS-run Screen 17: Boss warning | `run.boss.` |
| SCREENS-run Screen 18: Boss bar variants | `run.boss.` |
| SCREENS-run Screen 19: Land-rule ground marks and first-meeting captions | `run.hud.land_rule_` |
| SCREENS-run Screen 20: Short Level-up hand and Banish confirm | `run.card.` |
| SCREENS-run Screen 21: Chest Evolve or Fuse choice | `run.chest.` |
| SCREENS-run Screen 22: Leave prompt and Restart confirm | `run.pause.` |
| SCREENS-run Screen 23: Revive prompt | `run.revive.` |
| SCREENS-run Screen 24: Controller lost | `run.ctrl.` |
| SCREENS-run Screen 25: Size check | None: a review sheet with figure labels, no player text |
| SCREENS-run Screen 26: View choice | None: a review sheet for Brandon; the chosen view is a setting (`GAME-PLAN-settings.md`), no player text |
| SCREENS-menus UI10-1 and UI10-2: Main menu, layout A | None: archived comparison |
| SCREENS-menus UI10-3 and UI10-4: Main menu, layout B | `menu.title.`, `menu.main.`, `menu.resume.` |
| SCREENS-menus UI11-3: forge (Upgrades) | `menu.upgrades.` |
| SCREENS-menus UI12-1: World map | `menu.map.` |
| SCREENS-menus UI12-2: Land view on upright phone | `menu.land.` |
| SCREENS-menus Found-weapon proofs | `menu.land.`, `run.found.` |
| SCREENS-menus UI15-1: Bestiary grid | `menu.codex.` |
| SCREENS-menus UI15-2: Bestiary entry | `menu.codex.`, `bestiary.` |
| SCREENS-menus Bestiary land pages, lords and elites | `menu.codex.` |
| SCREENS-menus UI15-3: Achievements | `menu.achievements.`, `achievement.` |
| SCREENS-menus UI7-1: Codex, Armoury | `menu.codex.` |
| SCREENS-menus UI6-2: Loadout | `menu.loadout.` |
| SCREENS-menus UI8-1: Stable | `menu.stable.`, `card.mutation.` |
| SCREENS-menus UI8-2: Outfitter | `menu.outfitter.` |
| SCREENS-menus UI16-1: Store directory, layout A | None: archived comparison |
| SCREENS-menus UI16-2: Store with tabs | `menu.store.` |
| SCREENS-menus UI17-1: kit swatch | None: its sample words `Choose your fate`, `Begin Run` and `Ride into darkness.` are swatch samples and are not placed |
| SCREENS-menus UI9-4: app icon | `menu.app.` |
| SCREENS-menus Copy: Title and Main | `menu.title.`, `menu.main.` |
| SCREENS-menus Copy: Settings | `menu.settings.`, `menu.remap.`, `menu.glyph.` |
| SCREENS-menus Copy: Empty and unavailable states | `menu.common.`, `menu.codex.`, `menu.settings.` |
| SCREENS-menus Copy: Resume panel | `menu.resume.` |
| SCREENS-menus Copy: Abandon or replacing a run | `menu.abandon.` |
| SCREENS-menus Copy: Import preview, Delete, Storage and tab notices | `menu.save.` |
| SCREENS-menus Copy: Locked tips, Buy and Refund | `menu.map.`, `menu.land.`, `menu.upgrades.`, `menu.store.` |
| SCREENS-menus Copy: First defeat link to Upgrades | `run.defeat.`, `run.result.` |
| SCREENS-menus Copy: Mount won | `menu.mount_won.` |
| SCREENS-menus Copy: Ending and Credits | `menu.ending.`, `menu.credits.` |

## 18. Open items and UNKNOWN

UNKNOWN, not written here:

- Ending prose after the last lord, and the names in the credits. SCREENS-menus says not to invent either; only the titles and buttons have keys.
- Trademark clearance for the working name `White Hart` (`mount_ninth` in `GAME-PLAN-catalogue.md`, LR111); `{mount}`, `{mount_caps}` and `menu.stable.ninth` now read `White Hart` and `WHITE HART`.
- Closed, not UNKNOWN any more: the boss signatures rewritten under LR73 (Great Roc, Ruin Arbalester, Marshal of Ruin, Hob Horse-Thief). The cards landed, and Project Planner read the four Bestiary sentences in section 16 against the Signature, Sees and Can do lines of their cards in `boss-cards/` at about 9:20 PM MT, Nov 28, 2026: each sentence tells the play its card gives (Buck the Downdraft, Slag-Fused Groove, Empty the Banner, Pin the Shadow).

Least sure, PROPOSAL:

- Showing trades with a minus (`Attack speed -33%` on Rune Stones rank 2 beside `+1 Stone`). Vampire Survivors cards show only gains, but hiding a slower attack would make the card lie.
- `Attack speed` in place of the drawn `Speed +10%`, so the card is not read as riding speed, while `SPEED` stays as drawn in the Bestiary class row.
- The word run for the player's attempt everywhere, while `RIDE` and `RIDE OUT` stay as drawn buttons.

## 19. Decision records

| Decision | Vampire Survivors | Survivor.io | Dusk Knight | Why |
|---|---|---|---|---|
| Rank card text | STATED: a level-up line names the stat change, such as base damage up by a number ([Magic Wand](https://vampire.survivors.wiki/w/Magic_Wand)) | STATED: each skill level adds a short effect line ([skill guide](https://onechilledgamer.com/survivor-io-skill-guide/)) | PROPOSAL: one whole line per stat changed, percent of the rank before, as drawn on UI3-1 | Short, readable on the upright phone, never built from pieces |
| New weapon text | STATED: a one-line description on the first offer ([Level up](https://vampire.survivors.wiki/w/Level_up)) | STATED: a one-line effect per skill ([skill guide](https://onechilledgamer.com/survivor-io-skill-guide/)) | PROPOSAL: one sentence of what it does and where it aims | The rider learns aim from the card |
| Evolution text | STATED: the evolved weapon has its own description ([Fire Wand](https://vampire.survivors.wiki/w/Fire_Wand)) | STATED: evolved skills are listed with their pair ([evolution guide](https://survivorio.fandom.com/wiki/Weapon_Skill_Evolution_Guide)) | PROPOSAL: one or two sentences of what changes in play | Says the new play, not the numbers |
| Trades on a rank | UNKNOWN in opened pages | UNKNOWN in opened pages | PROPOSAL: shown with a minus | A card that hides a cost is a lie |
| Bestiary sentences | UNKNOWN wording rules in opened pages | UNKNOWN | PROPOSAL: what it is, then what to watch, from its card | Teaches the fight, never promises a move the card lacks |
| Achievement tasks | Short verb, deed, number (the systems planner, from VS) | UNKNOWN | PROPOSAL: same | Matches the count shown under it |
