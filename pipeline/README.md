# pipeline/: the plan read into src/data/

Plain Node 20 scripts (ES modules, no package). Python 3 is used only to run the plan's own check scripts.

| Command | What it does |
|---|---|
| `node pipeline/data.mjs` | Reads the plan at `plan.commit` of `config/showcase.json`, lays `pipeline/OVERRIDES.tsv` over it, writes `src/data/`, checks every setting again on its plan line, prints the pass evidence of M3. Exit 0 or 1. |
| `node pipeline/data.mjs --check` | Builds to a temporary folder and fails if it differs from the committed `src/data/`. |
| `node --test pipeline/tests/` | M3's first tests (the five check scripts as they stand, the data against what they read), the overrides and their two failures, stable bytes, the made views. Needs Python 3 with Pillow and NumPy (the check scripts import them). |
| `node pipeline/report.mjs` | Prints the results sheet (files read, not parsed, check scripts, tests, hash on two runs, what is not yet read). |

Other flags of `data.mjs`: `--out <folder>`, `--overrides <file>`, `--root <folder>`, `--no-git` (does not check the plan files against `plan.commit`).

## The files typed by hand here

- `OVERRIDES.tsv`: the changed settings. Columns: `setting`, `plan_file`, `plan_line`, `plan_value`, `new_value`, `reason`, `date`, `who_asked`. A column of a setting with several value columns is named `name#Column` (as `w_greatsword_damage#Rank 3`). The build fails on a line whose setting is gone from the plan, or whose plan value or line has moved.
- `first-run.where.tsv`: where each need of the first playable run stands in the plan (a file and the start of a heading). It holds no value of the game. The build fails on a heading that is gone.
- `field-numbers.where.tsv`: the two sizes of a number in the field, each named for the field and bound to a type role of the layout library's table (a file, the table's first column, the role, the column that says whether a role grows with Text size, and the word that column must hold). It holds no size.

## src/data/ (made files only)

| File | Holds |
|---|---|
| `settings.json` | Every named setting: `raw` (the plan's own text), `value`, `kind`, `unit`, `parsed`. A value that is not parsed keeps its text, has `value: null`, and is on `provenance/not-parsed.json`. |
| `text.json` | Every string under its key, the rank cards, the placeholders. |
| `sound.json` | The sound events and the list of music. |
| `first-run.json` | The needs of the first playable run: the settings named under each plan heading, its tables cell by cell, the level's bodies and fights. |
| `rosters.json`, `levels.json`, `boss-cards.json`, `weapons.json`, `catalogue.json` | The bodies of every land; which boss stands on which level and when, with its card, and the lord; the cards; each weapon and fusion with its section; the catalogue by ID. |
| `enemy-cards.json` | The cards of the enemies, the elites and the lords: one field per bullet `- **Label**: text`, the plan's own text, with the measures (number and unit) and the settings it names; and the cards of each behaviour. |
| `provenance/outside-addresses.json` | No made file outside `provenance/` holds an outside address (the page names none): a link of the plan, `[words](https://...)`, keeps its words in the made data, and the whole text with its address is kept here, by made file and place. The build fails on an address that is not such a link. |
| `views.json` | The views: values a setting holds only as text, or that stand in the plan's prose, each read by its own reader into a typed shape, beside the setting and never in its place (`pipeline/lib/views.mjs`). A text a reader cannot read whole fails the build. Its `prose` part holds the values no setting holds: each row of `pipeline/views.where.tsv` names one, its plan file and the plan's own words around it, with `<n>` where a number stands, `<w>` where a number is written as a word and `<list>` where numbers stand apart by commas; the words must stand once in the file, and a row that types a number fails the build. Each is flagged `readFromProse: true`. |
| `kit-cards.json` | The kit cards of `ENEMIES-bosses.md` (every line `**Card <code>: <name>** (<who>)`): one field a bullet in the plan's own words, the time its label names as `duration_s`, and the measures the words name (`named`: `radius_L`, `thick_L`, `from_L`, `to_L`, `centredInFront_L` ...). A name the words give two numbers stands in `unclear` and is not given (`pipeline/lib/kitcards.mjs`). |
| `enemy-card-measures.json` | The named measures of the fields of `enemy-cards.json`, by the card's heading and the field's label, by the same short list of shapes; `enemy-cards.json` itself is as it was. |
| `relics.json` | The relics keyed by their setting names, in the order of the plan's table, each row's cells as the plan writes them (`pipeline/lib/relics.mjs`). |
| `plan-tables/*.json` | Every table of the plan's catalogue files as the plan's cells, not interpreted. |
| `ui/*.json` | The composed screen lists, rules, styles, icons and the interface kit's list, carried as they stand. |
| `provenance/*.json` | Key to plan file and line for every file above, the not parsed list, the setting tables read. Not imported by `index.ts` or by any module. |
| `MANIFEST.json` | The plan commit, the sha256 of every plan file read, the counts, the sha256 of every made file, and `dataSetHash`. |
| `<module>.ts` | The typed access to one data file (needs `resolveJsonModule`): `settings.ts`, `text.ts`, `sound.ts`, `first-run.ts`, `rosters.ts`, `levels.ts`, `boss-cards.ts`, `enemy-cards.ts`, `catalogue.ts`, `weapons.ts`, `views.ts`, `kit-cards.ts`, `enemy-card-measures.ts`, `relics.ts`, `plan-tables.ts`, `manifest.ts`, and `types.ts` (types only, no data). A module imports its own data file and, of another module, types only. |
| `index.ts` | Every name of every module again, under the same name (`export * from './<module>'`). |

`dataSetHash` covers every made file but `provenance/`, `MANIFEST.json`, `index.ts` and the modules (their sha256 are in `MANIFEST.json`: `indexTsSha256`, `typedModulesSha256`). Keys are sorted, no time stamp is written, so the bytes are the same on every run.

A table cell in a made view is `{ raw }`, with `value` (and `kind`, `unit`) only when the whole cell is one value: a number, a number with its unit, a list of numbers, a range, clock times (in seconds).

## What a page carries

A page carries the data file of each name it uses and no other, whether it imports the name from its module (`src/data/settings`) or from `src/data/index`: every constant a module reads at its top is marked as having no effect (`/* @__PURE__ */`), so the builder drops a module whose names the page does not use, with its data file. `tests/data/modules.test.ts` builds a page that uses `settingNumber` alone with the page's own builder and fails when it carries more than `settings.json`.

The split is made in `pipeline/lib/indexts.mjs` (`PARTS`: the line a part opens with, and its module). The pipeline stops when a part's line is gone, when two modules import one data file, or when a data file is imported by none.

`planTable(name)` carries every file of `plan-tables/`: it answers at once, and a file loaded on demand would make it answer later (a promise), which would break its callers. A page should not use it; the tests do.

## The enemy attacks under one set of names

`views.json` holds `enemyAttacks`: the measures of the cards `pipeline/attacks.where.tsv` names, under the same names on every card (`range_L`, `rangeFrom_L`, `cooldown_s`, `tell_s`, `cuts`, `secondFanTurn_deg`, `strike_s`, `reach_L`, `laneWidth_L`, `cone_deg`, `recovery_s`; a name the plan writes in code marks keeps its spelling, with its unit after it: `CaptainRallyDuration_s`, `GuardArc_deg`), and `strikeClass`, the one damage class the first sentence of Strike names. The where file types no number: a row `card` names a card by the plan's heading, its plan file and the names it gives; a row `words` gives the names of the numbers in the plan's own words of one field (`<n>` a number, `<w>` a number written as a word, `^` the field's first words, `body:<label>` a field of the card above the attack). The pipeline stops, naming the card, when a card no longer gives a name its row lists, gives one it does not list, or gives one twice. The plan file and line of every name are in `provenance/views.json` under `enemyAttacks.cards`. Read with `enemyAttackNumber(card, name)`, `enemyAttackHas`, `enemyAttack(card).strikeClass`.

## Two places that must agree

Where the plan writes one value in two places the view reads one and checks the other, and the pipeline stops when they differ: `bossChestOddsFromLevel` (the prose line that names the setting and says "From level <n> of a land", against the cell of the setting's row), `armourSetPrices` (the setting's ladder, against the note's count of sets and the prices of the catalogue's sets in order of size), `bossHelperCaps` (the list by role of the line that names `boss_helper_cap`, against the row of the decision record its section names; the roles must be the roles of the boss cards), and every row of `views.where.tsv` with `agrees_with` (the name of another row, or `setting:<name>` for a setting that holds one number).

## Switches

`settingFlag(name)` reads yes and no, and the words on and off of a setting of the unit `flag` or of a table that has no column of units (`cap_toughness_convert`). A setting of the unit `enum` is a choice of several words and is no switch, even when its word today is on or off (`flashing`, `mouse_control_mode`): `settingFlag` throws for it. The entry of `settings.json` is not changed.

## A value of a table's row

A row of `views.where.tsv` may write `<cells>` in its words: any words of the same line between. With the row's first cell before it (`| Named elite |<cells>| <n> x while moving;`) the value is bound to its row of the table: the same words on another row are not read.

## The helpers of a boss and of a giant

`boss_helper_cap` in `settings.json` is one number, read off a boss card's sentence, and stays as it is. The six caps by role are the view `bossHelperCaps` (`bossHelperCaps()`, `bossHelperCap(role)`). The giant's cap is not in that view: it is the named measure `cap` of the field When of the giant's kit card (`kitCardNumber('G1', 'When', 'cap')`, beside `callsUpTo`), so a change to one never moves the other.

## Several names for the numbers of one sentence

A row of `views.where.tsv` may give several names apart by commas in its first column, one for each `<n>` or `<w>` of its words, in the order of the words (`w_lance_jab_hit_from_s, w_lance_jab_hit_to_s` for `hit from <n> to <n> s`). Each name is then one value, read by `proseNumber(name)`. Its unit is the one the words give right after its number, or after the next number where only `to` or `and` stands between. Such a row says no `agrees_with`. The record of every value of the prose in `provenance/views.json` holds its plan file, its line and `words`: the plan's own words as they stand on that line (for a row with `<cells>`, the words after it).

A number the plan writes as a word is read at `<w>`; the words known are the keys of `NUMBER_WORDS` in `pipeline/lib/views.mjs` (`half`, `third`, `one` to `twelve`). `the band at a <w> of its strength` gives one third, and the record keeps the plan's word in `raw`.

Where the prose gives a number beside a name in code marks that is no setting, the view keeps that name: `HitFlash_s` is the time of the plan's `HitFlash`, and `HitFlash_lasts_s` is its second place, which the build holds equal to the first.

The names that begin `reduce_motion_` are the numbers of the third column of the plan's list of what Reduce Motion changes (`GAME-PLAN-settings.md`); where the row names a setting, the view's name ends in it (`reduce_motion_camera_lead_s`, `reduce_motion_screen_shake_pct`).

The props of the field and the elites' way back: the Open Field's `prop_density_per_100L2` and the four other `prop_` names are settings; the Bridge's density stands in prose only and is the view `prop_density_per_100L2_bridge`, the plan's own name with the shape after it. The Long solid's two sizes are bound to its row of the table of prop kinds (`prop_long_length_L`, `prop_long_depth_L`). A number in code marks inside a row's words (the `100 L^2` of the density) is the plan's text to match and is no typed number. `elite_due_in_fight_arrives_after_s` has a second place in the same file (`elite_due_in_fight_arrives_after_s_spine`), which the build holds equal to the first.

## A line of the overrides for a number of the prose

A number that stands only in the plan's prose is no setting, yet it takes a line of `OVERRIDES.tsv` the same way: `setting` is the view's name (a name under `prose` of `views.json`), `plan_file` and `plan_line` are the file and line the view was read from, `plan_value` is the number as the plan's words write it, `new_value` is one plain number (the unit stays the plan's). The entry of `views.json` keeps its shape and the plan's words in `raw`; its `value` is the new number and it gains `overridden: true`; the record of the line (the plan's value, the new one, the reason, the date, who asked) stands under `overridden` beside the view's file, line and words in `provenance/views.json`. The build stops with a named fault when no value of the prose has the name, when the view is read from another file or line, when the plan's words no longer hold the number, when the new value is not a plain number, or when the number has a second place in the plan that has no line with the same new value. The data test (`pipeline/lib/verify.mjs`) holds the same against the plan's line by itself, and fails for a changed value that has no line.

## The card lines of a relic in the plan's order

`text.json` writes its keys by the alphabet, so the order of a relic's lines on its card is not in it. The view `relicCardLines` holds it: for every relic of `relics.json`, in that order, `desc` (the key of its description) and `lines` (the keys of its tag lines), in the order of the rows of the text file (`pipeline/lib/extras.mjs`). A key is of a relic when it has four parts and its second and third, joined, are the relic's setting name (`card.relic.fletching.pierce` is of `relic_fletching`); the first row of a relic is its description and every relic's first row ends in the same word. The pipeline stops when a relic has no tag line, when a first row is not a description, or when the rows stand in two files. The line of every key is in `provenance/views.json` under `relicCardLines.relics`. Read with `relicCardLineKeys(id)` (a fresh list of text keys) and `relicCardDescKey(id)`.

## The push share a named elite's card gives for its recovery

Where the Recovery of a card of `enemyAttacks` writes its own share of the push, the card gives it as the measure `recoveryPushShare` (`<n>x guarded push per`, `elite recovery push (<n>x per`): `enemyAttackNumber(card, 'recoveryPushShare')`, a share of the requested distance, without unit. The class table's share stays where it was (`named_elite_push_share_named_recovery`); which of the two a pose takes is the game's rule, not the data's. Two later cards split the share by side. They are not cards of `enemyAttacks` (a card there must give every measure its row lists), so each side is a value of the prose under the card's name and the plan's word for the side: `obsidian_lance_charge_recovery_push_share_front`, `obsidian_lance_charge_recovery_push_share_flanks_or_rear`, `cardinal_bastion_march_recovery_push_share_front`, `cardinal_bastion_march_recovery_push_share_rear` (`proseNumber(name)`).

## The guard of the Heavy Shieldbearer

The body's own words (`ENEMIES-behaviours.md`, under `### Heavy Shieldbearer`) give its guard: the arc is `heavy_shieldbearer_GuardArc_deg` and what the guard leaves of a direct frontal hit is `GuardMultiplier`, the plan's own name, both of one line. The arc of the tougher tier stands on the Changes of the body's first card: `heavy_shieldbearer_tougher_tier_GuardArc_deg`. All three by `proseNumber(name)`. The arc of a named elite is a measure of his cards (`GuardArc_deg` of `enemyAttacks`), not one of these. A row's words may give degrees as `<n> degrees` or `<n>-degree`: the unit is `degree` either way.

## The sizes of a number in the field

The view `fieldNumberSizes` holds the sizes of a number drawn in the field under names of the field's own (`plain`, `big`), one size for each window family. The sizes are the cells of a type role's row in the table of type roles of `research/round7/compose/dk/README.md`; `field-numbers.where.tsv` names the role of each (`hud` for `plain`, `mark` for `big`) and the word its last column must hold (`no`: the role does not grow with Text size). The families are the table's columns written as the keys of `shapes` of `ui/rules.json` (`upright phone` is `upright_phone`), and every family of the rules must have its column. The unit of a family is the one its column gives in brackets (`computer (px)`), else the first the line above the table gives (`pt`). The pipeline stops when the role's row is gone or stands twice, when the role now grows, when a cell is no number, or when a column is no window family. Read with `fieldNumberSize(face, family)` and `fieldNumberUnit(family)`; `views.fieldNumberSizes.faces[face].role` names the role.

That file is not in a build agent's sparse set. The build reads it from the tree when it is there, and otherwise from the plan commit itself (`git show <plan.commit>:<path>`; a partial clone fetches the one file). Its sha256 stands in `MANIFEST.json` under `sources` either way, and a file of the tree that is not the plan commit's stops the build. With `--no-git`, or when git cannot give the file, the build stops and names the line that brings it: `git sparse-checkout add /research/round7/compose/dk/README.md`.

The view `courtyardPillars` holds the pinned pillars of the Walled Courtyard (`pipeline/lib/courtyard.mjs`): the one line of the plan that names `courtyard_pillar_count = <n>` and lists the two diagonal rings gives each ring under the plan's own word (`inner`, `outer`) with its count, its points in the plan's order (`x_L`, `y_L`, from the centre the line names) and its `offset_L`, the one distance every point of the ring stands from the centre along x and along y. The build stops by name when the line no longer reads so, when a ring lists another number of points than it says, when a ring is not diagonal, when the line's unit is not `L`, or when the rings together are not the setting's number. The setting stands as it was. Read it with `courtyardPillarRing(ring)` or `courtyardPillars()`.

The view `eliteBodies` holds the numbers a named elite keeps between its cards (`pipeline/lib/elitebodies.mjs`, `pipeline/elite-bodies.where.tsv`): by the elite's name as the heading of its own section of `game-plan/ENEMIES-elites.md` writes it, the two ends of the band it holds to the rider (`bandFrom_L`, `bandTo_L`) and, where the line gives one, the distance inside which it retreats (`retreatInside_L`). Each is read from the section's "Class words" line by the plan's own words; the keys are a PICK (the plan names the band `RitualBand` and gives its ends no names). Code reads `eliteBodyNumber(elite, key)` and `eliteBodyHas(elite, key)`; a key the view does not hold throws and no number is fallen back to. The staff's tether of the Solar Standard is a number of that attack card (`tether_L` in `views.eliteAttacks`).

The view `lordFights` holds each lord's fight as its own section of `game-plan/ENEMIES-lords.md` writes it (`pipeline/lib/lordfights.mjs`): the cards of each phase in the plan's order, the plain fallback and the signature ("Fight order"); the helpers ("Helpers": none, or the body by its catalogue id, the cap in the plan's words, the card that calls them, the rest, and the regular's attack the line gives); and the first clear ("First clear": the mount, the picture, the land it opens, the words). Code reads `lordFight(lord)` and `lordFightOfLand(land)`. A section without one of the three lines, or a card the section has no heading for, stops the build by name.

An attack card whose Strike names one class first and writes a later hit of another class as "<Class> once" keeps its `strikeClass` and gains `strikeClasses`, all of them in the plan's order (`pipeline/lib/attackcards.mjs`, a PICK said there).

A setting the plan names after its value ("sit 1.5 L inside ... (`name`)") is a form the settings' reader does not take; a row of `pipeline/settings.prose.tsv` whose last column opens with no PICK reads it by the plan's words and holds that the plan's line names it in code marks.

The view `landMults` holds the factors that go by land (`pipeline/lib/landmults.mjs`): the one sentence of `game-plan/BALANCE.md` that says the first lands are one value in every row, and each row of the table under it by the name the row bears in code marks, as `byLand`, one factor a land. The row's own tuple setting is held equal. `landMult(name, land)` gives one.

The view `lordRules` holds what every lord's fight shares (`pipeline/lib/lordrules.mjs`): the two shares of health at which a three-phase lord's gates stand, each under its own name, the keys of a gate and of a death in seconds, and the base rest of each land from its own table. `lordGateShare(name)` and `lordBaseRest(land)` give them.

The view `eliteTrims` holds what a named elite gains from the level the elites' file names (`elite_veteran_from_level`), as the `Changes` field of its cards writes it (`pipeline/lib/elitetrims.mjs`): the elite, the card that bears the trim, the plan's verb (adds, upgrades, widens) and the trim's own name. `eliteTrim(elite)` and `eliteTrimOfCard(heading)` give them. The numbers of a trim are not named: they are rows a build agent asks for.

The view `bestiaryWords` holds the two sentences of every Bestiary entry by the catalogue's id (`pipeline/lib/bestiarywords.mjs`), each from the one place of the plan that holds it: the line "Bestiary entry" of the rosters, the row `bestiary.<id>.lore` of the text file, or, for a lord, the first two sentences under its heading in the lords' file. Beside them stand the lords' three class words in capitals by the capitals line (`lordClassCaps(line)`) and the health word of a boss, a giant and a lord (`bestiaryHealthCaps(id)`): the name of its class row in `game-plan/BALANCE.md`, a giant's the class its variant row stands on (the manager's ruling, mail BUILD-22, Dec 3, 2026, 3:39 AM MT). The damage word and the speed word of a boss and of a giant stand in the view `bestiaryClasses`.

A kit number may be read from a field's note (`Wind-up note.before_s`): the where row names the field with the word `note`, and the reader takes the note's words in place of the field's (`pipeline/lib/kitnumbers.mjs`).

A setting the not-parsed list holds as "a setting in sentences" leaves that list when a row of `pipeline/settings.prose.tsv` takes its name (`marksman.fan.angle_deg`: the role's own line gives the base value; the land card's Overrides cell that gives another for one boss stays in `bossCards`, read there).

An enemy card that shoots times the shot's travel in the first sentence of its Strike. Its `strike_s` is the body's strike: the time after the words "Source strike", or the time of "the <n> s release pose sequence" in its Recovery (`pipeline/lib/attackcards.mjs`, a PICK said there; `game-plan/ENEMIES-behaviours.md` l.257, l.269).

The sound triggers know two more kinds of row (`pipeline/sound-triggers.where.tsv`): `beat`, a cue keyed to a named beat of an attack, and `beatAsked`, a beat the sound asks of the simulation and no card names yet. The sound's ends know `whileLordLives` (`pipeline/sound-ends.where.tsv`). The four trigger names the sound no longer keys a cue to stay in the trigger table and in `SoundTriggerName`.

What a named elite's card lays beside its strike (a pool, a snag, a glyph, a ridge, a death ring, a copy) stands on the same card of `views.eliteAttacks` under a prefix a thing (`pool...`, `snag...`, `glyph...`, `ridge...`, `finality...`, `glamour...`), each number by the plan's own words as a pattern (`pipeline/elite-numbers.where.tsv`). A cap by level is three keys: the cap, the later cap and the level the later cap holds from (`poolCap`, `poolCapLater`, `poolCapLaterFromLevel`).

The curve a body travels between the keys of a tell (`game-plan/ENEMIES-animation.md` l.49) is four values of the prose a curve, the four numbers of the plan's `cubic-bezier(...)` in its order: `tell_key_curve_x1`, `_y1`, `_x2`, `_y2` between keys and `tell_last_key_curve_x1`, `_y1`, `_x2`, `_y2` into the last key, read by `proseNumber(name)`. The share of the tell at which the last key is reached is the setting `tell_last_key_share` (l.47).

The view `bestiaryClasses` holds the three class words of every Bestiary entry by the catalogue's id, in capitals (`pipeline/lib/bestiaryclasses.mjs`): `health`, `damage`, `speed`; `bestiaryClasses(id)` gives them. A regular's are the three words of the "Stats" line of its roster entry. A lord's are its capitals line. A boss's health is the name of its class row; its damage is the strongest class word its fight writes (the Strike of the kit cards of its role's table, the Overrides cells of its land card, and the "Sees" and "Happens" lines of its own section), strongest by the numbers of the table "The class words, with their numbers" of `game-plan/BALANCE.md`; its speed is the fastest gait word of its role's "How it moves" or "How it flees" line. A giant's damage is the strongest of its row of the giants' table and of its G card's Strike. Two PICKs stand in the module: a giant's speed is its regular's gait (the roster's "Stats" line), and the Runner's speed counts its Sprint bursts. The build stops by name when a body has no line of the kind, when a line holds no class word, or when the count is not the catalogue's.

The measures of a boss's signature that its land card writes without a name are settings of the plan's words, named in the manner of the card's own (`pipeline/settings.prose.tsv`, each a PICK of the name): the Scorpion's `scorpion.spray_lines` and its line's `..._wide_L`, `..._apart_deg`, `..._len_L`, `scorpion.spray_strike_s`, `scorpion.spray_clear_from_L`, `scorpion.spray_flank_within_L`; the Ettin's `ettin.blind_arc_deg`, `ettin.blind_from_L`, `ettin.blind_to_L`, `ettin.chunk.ring_L`, `ettin.chunk.tell_s` and the three `ettin.chunk.bearing_..._deg`; the Boggart's `boggart.stone_across_L`, `boggart.stone_min_from_L`; the Titan's `titan.drum_long_L`, `titan.drum_across_L`, `titan.drum_line_within_L`; the Matriarch's, the Mammoth's and the sled's of land 5 (`matriarch.breath_...`, `mammoth.crew_...`, `sled.cut_loose_...`). `lingering_ground_every_s` is the clock of lingering ground (`game-plan/ENEMIES-bosses.md`, "at most once a second"): the plan writes no figure, and the reader takes the word "a" before a unit as one of it, in a row that sets `<w>` there. `lord_march_step_L` is the lords' march step (`game-plan/ENEMIES-lords.md`).

The paint of the danger marks (`game-plan/GAME-PLAN-settings.md`, `game-plan/BALANCE-feel.md`) is read under names of this file's (`pipeline/views.where.tsv`, values of the prose, `proseNumber(name)`): `mark_fill_from_pct`, `mark_fill_release_pct`, `highlight_dark_rim_add_pt`, `highlight_mark_fill_add_pct`, `core_stroke_strength`, `danger_border_L`, `pale_edge_dark_share` (the plan's word "half"), `pale_edge_min_pt`, `front_surround_min_px`, `cone_arc_side_deg`, `cone_front_from`, `cone_front_run`, `cone_front_of`, `disk_front_from`, `disk_front_run`, `disk_front_of`. The two colours of a neutral cue are the settings `neutral_cue_outer_rgb` and `neutral_cue_inner_rgb`. The numbers that stand only in `research/round6/tools/mark_paint.py` are not in the game plan and are not read.

The view `runnerLands` holds what the Runner of each land spills and how long it can be out of reach (`pipeline/lib/runnerlands.mjs`), by the land's code. The bosses' file writes the pattern in code marks with the role's word in angle brackets (`<runner>.spill.pouches`, `<runner>.spill.coins`, `<runner>.unreachable_max_s`); the reader takes the role's word and the three names from those code marks, finds the land's one boss of that role and the first part its settings bear (`fox`), and gives each setting under the plan's own name (`spill.pouches` is `spill` then `pouches`). The Runner's other spills stand beside them as `events`, by the event's own name (`fox.cart_thump.coins` is `events.cart_thump.coins`). `runnerLand(land)` gives one. The build stops by name when the pattern is gone, when a land has no Runner or two, when its settings bear no first part or two, or when a setting of the pattern is no number.

The damage classes a named elite's veteran trim writes as "<Class> once" in the Changes of the card that bears it stand in `views.eliteTrims.strikeClasses`, by the elite's name, in the plan's order (an empty list where the Changes write none); `eliteTrimClasses(elite)` gives them. The entries of `elites` and `cards` stand as they were.

