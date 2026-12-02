# Notes of the weapons reader (group W)

Reader: `/root/weapon_sound_reader`. Started 11:01 AM Mountain Time, sheet complete 11:15 AM Mountain Time (clock read by command).
Labels: MEASURED (ran or counted by script), STATED (a file says it; the file is named), UNKNOWN, PROPOSAL (mine).
No ElevenLabs call was made and no credit was spent. The plan copy was read only.

## Files in this folder

- `events.tsv`: the sheet, 95 rows (MEASURED, `COUNTS.txt`).
- `COUNTS.txt`: every count, made by `count_events.py`.
- `build_events.py`: builds `events.tsv` from `rows_a.py` (weapons 1 to 9), `rows_b.py` (weapons 10 to 18) and `rows_c.py` (hits, statuses, fusions, weapon changes, and the reward, store and Outfitter rows). It reads the member lists out of the catalogue, so no ID was typed by hand for the store, stable, deed, evolved, fusion and bestiary rows. It stops on a wrong `how_often`, `loop`, `variants` or `tier` value, on a tab, a double quote or a non-ASCII character.
- `tags.txt`: row number and short tag of each row. The tag also stands at the end of each note (`tag: ...`) so that a row can be found after a merge renumbers it.
- `NOTES.md`: this file.

## What I read

| File | Bytes (MEASURED, wc -c) | Lines (MEASURED, wc -l) | How |
|---|---|---|---|
| `/home/user/workspace/dk_decisions/round7/lead/sound/BRIEF.md` | 8135 | not counted | whole |
| `/home/user/workspace/dk_decisions/round7/lead/sound/READER-SHEET.md` | 3384 | not counted | whole |
| `/tmp/lead_cite/tree/game-plan/BALANCE-weapons.md` | 143067 | 1633 | see below |
| `/tmp/lead_cite/tree/game-plan/GAME-PLAN-catalogue.md` | 65156 | 566 | see below |

Read in full in `BALANCE-weapons.md`: `How to read a weapon section`, `Rules shared by every weapon` with all its parts (Kinds and budgets, Aim in numbers, Attack speed and animation, Hits and re-hits, Elites giants bosses and lords, Chains and bounces with nowhere to go, Time in ticks, Attack timing all weapons), for each of the 18 weapons the opening lines, the rank table, the Rank adds list, the Evolved line and the Motion and shape lines, `The six fusions`, `Screen load`, `Which build stats change each weapon`, `Open items, least sure, unknown`.

Skimmed, not read line by line (say so if it matters):
- In `BALANCE-weapons.md`: the DPS check tables and the `Research and choice` paragraphs of the 18 weapons (numbers and reasons, no event); the first minute and last minute checks; `Settings introduced in this file` from line 1250 to the end (it repeats the values of the sections). A search of the whole file for the words sound, audio, heard, voice, spoken, music, cue, tolls, shout, narrat, speech found 2 lines (MEASURED): 102 and 135, both rowed.
- In `GAME-PLAN-catalogue.md`: the 176 body rows of the Bestiary and the Attacks table were read at the head and tail only; their IDs were taken by script. The same word search found 0 lines in the catalogue (MEASURED).

Read outside my two files, only to place my rows (each use is named in the row):
- `/tmp/lead_cite/tree/game-plan/GAME-PLAN-systems.md` section 4 (weapon table with elements, status effects), section 6 (chests, evolution and fusion screen UI14), section 13 (Sound in brief).
- `/tmp/dk_integrate/research/round2/sound_asset_list.md`, the old list, for the `old_cue` column (W01 to W66, R09, R10).

## Every rule about sound that my files hold

In my two files (STATED):
1. `BALANCE-weapons.md`, Chains and bounces with nowhere to go (LR78, LR82), line 102: `A return is drawn and heard, so the weapon never looks quiet on a lone boss, giant, elite or lord.` This is the only sentence in my two files that orders a sound. Rows 37 (chain_jump), 39 (stone_bounce), 55 (curse_jump).
2. `BALANCE-weapons.md`, Attack timing, all weapons, key bell, line 135: `The bell tolls over the knight for 0.25 s, then every bolt lands at once and is live 0.10 s.` Rows 34 and 35.

Rules in my files that are not about sound in words but decide when a sound may play (STATED, `BALANCE-weapons.md`):
3. Aim in numbers, setting `aim_hold_when_empty` = yes: a Nearest, Densest or Strongest weapon with nothing in reach does not fire. So those weapons are silent on an empty screen. Facing, Around the knight and Fixed pattern weapons fire on every cooldown, foe or no foe, so their sound plays over empty ground too.
4. Attack speed and animation, setting `weapon_anim_scale_rule`: the attack keeps its authored length unless the period is shorter than the end time; then every timing is scaled. PROPOSAL: a take that bakes two beats into one file (toll then bolts, cast then blast) can drift when the attack is scaled, so those are split into two rows.
5. Screen load: the caps `w_snares_max_alive`, `w_runestones_max_alive`, `w_curse_max_threads`, `w_mire_max_pools` and the line `Sum of the six largest estimates: 16 + 12 + 12 + 12 + 10 + 9 = 71 weapon bodies (estimate)`. PROPOSAL: this is the worst case for sounds at once; it is why every frequent row carries a voice limit in its note.
6. Hits and re-hits: `A cut, gust, ring, wave, beam pass, blast, snap or bolt hits each foe at most once`. One attack can still hit many foes in one frame; see question 2.
7. `GAME-PLAN-catalogue.md`, Achievements, achievement_unscathed: `Iron Bulwark's blocked hit is not a hit.` PROPOSAL: the block must sound unlike the knight being hurt. Row 26.
8. `GAME-PLAN-catalogue.md`, Store and Outfitter: `No cosmetic changes stats`. PROPOSAL: one equip sound per tab is enough.

Outside my files, used in the `plan_says_sound` column (STATED, `GAME-PLAN-systems.md` section 13, Sound in brief):
- `Each weapon, evolution, mutation stage, chest moment and boss warning needs its own sound; the list covers them.` 41 rows cite it (MEASURED); each says that my two files give no sound for that event.
- `Nothing a player needs is in sound alone`.
- `No ElevenLabs number is stated here; Brandon has set none.`

## Text meant to be spoken aloud

None found in my two files (the word search above). The 18 weapon names, 18 evolved names, 6 fusion names, the deed names and the 87 attack names of the catalogue are text on screen. No row asks for a voice.

## What makes a sound and is left out, and why

- Push, root and pull: heard inside the blast, gust, wave, snap and maw rows; a row each would double them.
- Ticks of Bleed and Burn, the Censer ticks inside Cathedral of Dawn (4 a second), the ticks of a Plague Mire pool: too frequent; the bed loop or the take-hold sound carries them.
- Arrows and hatchets in flight: under 0.6 s, inside the release take. An arrow or hatchet that ends at its range: silent.
- Fireball scorch on the ground: picture only.
- Element deaths (a burning foe's death FX4, a frozen foe's death) and the thaw of a frozen foe: STATED in `GAME-PLAN-systems.md` section 4 and `BALANCE-build.md`, not in my files. Possible gap between readers: see question 7.
- A hit on an armoured big target (old cue W03): my files hold no such event.
- The Armoury entry being recorded, and the 87 attack names: text only.
- Store buttons, the refusal when gold is short, an item locked behind a deed: the interface readers hold the Store and Outfitter screens.
- The animals' own calls and hooves: the rider reader.
- Relics and mount mutations: my files hold only their names and IDs (the relic each evolution needs), no event. No row.
- The level-up card screen itself and the chest screen: the cards and rewards readers. My rows 80 to 83 are the weapon layer only.

## How the rows were made (PROPOSAL, mine)

- Each base weapon: its main attack sound is `must`; an evolved form gets one new part of its own and keeps the parent's sounds, tier `should`; fades, ready clicks and beds that add polish are `could`.
- What a hit does by element: three shared body impacts by the kind of iron (edge, point, blunt), one crit layer, and one sound per status (Bleed, Burn, Chill, Freeze, Shock, Smite, Rot). The magic weapons are heard in their cast and landing rows and in the status rows.
- `variants`: 3 for sounds heard several times a second or on every attack of a fast weapon, 2 for slower attacks, 1 for rare ones and loops.
- `length_s` and the takes and seconds totals in `COUNTS.txt` are PROPOSAL figures for the budget, not plan facts.
- Every `sounds_like` cell ends with `No voice, no music.` (MEASURED: 0 rows without it), holds no game or brand name, and names natural sources only (fire, wind, ice, thunder, bronze, iron, smoke).
- Every string in code marks in the sheet was checked by script against the three plan files: 36 strings, 0 not found word for word (MEASURED at 11:15 AM Mountain Time).

## Questions for the lead, each with my recommendation

1. Evolved forms: one own sound each, or the old list's six element overlays (W55 to W60)? STATED in systems section 13: `Each weapon, evolution ... needs its own sound`. Recommendation: keep the 18 own rows as rowed (one new part each, the parent's sounds kept). If the budget is short, they are tier `should` and can wait.
2. One voice limit for every hit and status row. Recommendation: the writer states one rule for the whole list: at most 3 voices per hit row, one play per attack per 0.05 s, statuses only when they take hold. My notes carry the figures per row; they are PROPOSALS.
3. Constant beds (rows 8, 43, 47, 58, and the sweep loops 22 and 51). Recommendation: keep censer_bed (47), mire_bed (58) and ray_sweep (51); flail_chain_bed (8) and falcon_circle (43) are `could` and can be dropped. Six loops running with the music may be tiring: the mix decides.
4. Thunder Bell: toll and bolts as one take or two. Recommendation: two rows (34 and 35). The toll is the weapon's identity and the plan gives it its own 0.25 s.
5. Storm Falcons: a bird cry only when a falcon is summoned (row 42), none on each dive. Recommendation: yes; a cry on every dive would be heard several times a second.
6. The Lance's couch-ready (row 4) and the Bulwark's block and recharge (rows 26 and 27) tell the player something he needs. Recommendation: the writer checks in `SCREENS-run.md` that each has a picture; if one has none, that is a gap in the plan to report, not a reason to drop the sound.
7. Overlap with other readers: rows 82 to 95 (evolution, fusion, deed, mount earned, Bestiary entry, Store and Outfitter) are here because the catalogue alone lists their IDs. Recommendation: merge them into the rewards, rider and interface readers' rows and keep my `members` cells. Possible gap to check at the merge: element deaths (FX4) and the statuses that mount mutations give; my status rows 65 to 71 can serve both.
8. Weapon taken and weapon rank gained (rows 80 and 81). Recommendation: fold them into the card-taken sound of group R unless the list has room; they are `should`.
9. Where the player is told that a found weapon's offer opened (row 88) is UNKNOWN in my files. Recommendation: the screens readers answer it; until then the row stays `could`.
