# Text file edits for the integrator

Written by the text tools builder (`python3 -B -m dk.tests.text_file_edits`) on Nov 30, 2026, 3:21 AM MT. Asked by the lead at 2:23 AM MT, Nov 30, 2026 (points 3 and 4; accepted as RULINGS-5 TT4) and at 3:02 AM MT (RULINGS-5 TT5: edits 6 and 7). I did not edit the plan.

File for every edit: `game-plan/GAME-PLAN-text.md`. Line numbers are those of the file as it stands in the clone `tdr_r6`, before any edit (MEASURED: each old line below was read from that line by the script). Edits 6 and 7 each add one new row, so make the edits from the bottom of the file up, or find each old line by its words.
Widths are MEASURED by `dk/measure.py` in the real typeface (proof: `dk/tests/MEASURE-PROOF.md`).

Edits: 7 (9 lines changed, 2 new lines).

## Edit 1: line 74, `{class}`

- file: `game-plan/GAME-PLAN-text.md`
- line: 74
- old:

```
| `{class}` | `Hit and Run` | A Bestiary class word (Spine health, damage and speed classes) |
```

- new:

```
| `{class}` | `Crushing` | A Bestiary class word (Spine health, damage and speed classes) |
```

- why: Ruling 3 of the lead, 2:23 AM MT. STATED `SPINE.md` lines 121 to 123: the fifteen class words are Slow, Walk, Run, Sprint; Fodder, Light, Medium, Heavy, Elite, Boss, Lord; Graze, Hit, Heavy, Crushing. `Hit and Run` is not one of them. MEASURED: `Crushing` is the widest of the fifteen in each face tried: 70.4 pt at 16 pt Vollkorn Bold (next `Medium` 64.0; `Hit and Run` was 90.8), 51.0 pt at 12 pt Noto Sans (next `Medium` 46.8), and in capitals `CRUSHING` 83.0 pt at 16 pt Vollkorn Bold.

## Edit 2: line 70, `{element}`

- file: `game-plan/GAME-PLAN-text.md`
- line: 70
- old:

```
| `{element}` | `Blight` | Element word: Fire, Storm, Steel, Blight, Frost or Holy |
```

- new:

```
| `{element}` | `Storm` | Element word: Fire, Storm, Steel, Blight, Frost or Holy |
```

- why: Ruling 4. MEASURED in mixed case: `Storm` 47.0 pt against `Blight` 46.9 pt at 16 pt Vollkorn Bold; 34.4 against 33.1 pt at 12 pt Noto Sans. The gap is small, and it turns round in capitals: `BLIGHT` 60.4 pt against `STORM` 57.3 pt at 16 pt Vollkorn Bold. The one key that holds it, `menu.stable.line_stage` (line 504), is mixed case.

## Edit 3: line 59, `{look}`

- file: `game-plan/GAME-PLAN-text.md`
- line: 59
- old:

```
| `{look}` | `Crown of Swords Horse Cloth` | Look name from `GAME-PLAN-catalogue.md` (longest there may change; recheck) |
```

- new:

```
| `{look}` | `Black and white dye, quartered` | Look name from `GAME-PLAN-catalogue.md` (longest there may change; recheck) |
```

- why: Ruling 4. MEASURED by search of `GAME-PLAN-catalogue.md`: no look has the name `Crown of Swords Horse Cloth`. `Crown of Swords` is an armour set (catalogue line 50) and the six horse cloths have other names. MEASURED: the widest of the 69 look names is `Black and white dye, quartered` (catalogue line 78, id `dye_black_and_white`): 232.6 pt at 16 pt Vollkorn Bold against 220.5 pt for the old value; 160.2 against 150.8 pt at 11 pt Noto Sans. Next widest: `Patterned Damascus steel`, 192.7 pt at 16 pt Vollkorn Bold.

## Edit 4: line 58, `{item}`

- file: `game-plan/GAME-PLAN-text.md`
- line: 58
- old:

```
| `{item}` | `Horn of the Long Winter` | Any weapon, evolved form, fusion or relic |
```

- new:

```
| `{item}` | `Black and white dye, quartered` | Any weapon, evolved form, fusion or relic; in `menu.store.item_name` also a look name, and a look name is the widest |
```

- why: Ruling 4. STATED line 472: "`{look}` for looks". So `menu.store.item_name` also holds look names. MEASURED: among weapons, evolved forms, fusions and relics `Horn of the Long Winter` stays the widest (184.5 pt at 16 pt Vollkorn Bold); the widest look name is wider (232.6 pt). MEASURED, the three keys that keep `{item}`, with the new value, lines at 100 / 125 / 150% against the room: `run.card.banish_new` (line 158) 2/2/2 of 2 in `small`; `run.card.banish_carried` (line 159) 2/3/3 of 3 in `small`; `menu.store.item_name` (line 472) 2/2/2 of 2 in `item_name`. All three fit. Changed at 3:02 AM MT (RULINGS-5 TT5): the description no longer names `menu.upgrades.buy_title`, whose blank becomes `{item_caps}` (edit 6).

## Edit 5: line 71, `{upgrade}`

- file: `game-plan/GAME-PLAN-text.md`
- line: 71
- old:

```
| `{upgrade}` | `Knight's Lance` | A thing the first defeat's gold can buy: an upgrade kind or a starter (LR58) |
```

- new:

```
| `{upgrade}` | `Knight's Lance` | A thing the first defeat's gold can buy: an upgrade kind or a starter (LR58). It stands inside a sentence, so it is filled with the name in mixed case, as `{land}` stands beside `{land_caps}` |
```

- why: Ruling 4. The value stands. MEASURED with the 17 names in mixed case (4 starter weapons, 13 upgrade names): `Knight's Lance` is the widest, 74.7 pt at 11 pt Noto Sans (the size of `run.defeat.first_buy_hint`, line 300); next `Chest Redraw` 71.0 and `Pickup Range` 69.8. Only the description changes.

## Edit 6: `{item_caps}`: a new row after line 58, and line 457

- file: `game-plan/GAME-PLAN-text.md`
- line: a new line after line 58
- old: no line
- new:

```
| `{item_caps}` | `BLACK AND WHITE DYE, QUARTERED` | `{item}` in capitals, for a capitals title: the upgrade, weapon or look name in `menu.upgrades.buy_title` |
```

- file: `game-plan/GAME-PLAN-text.md`
- line: 457
- old:

```
| `menu.upgrades.buy_title` | `BUY {item}?` | PROPOSAL | 312/22/2 | Shared Buy confirm; `{item}` is the upgrade, weapon or look name |
```

- new:

```
| `menu.upgrades.buy_title` | `BUY {item_caps}?` | PROPOSAL | 312/22/2 | Shared Buy confirm; `{item_caps}` is the upgrade, weapon or look name in capitals |
```

- why: RULINGS-5 TT5: `BUY {item}?` stands in a capitals title, so its blank fills in capitals and is named `{item_caps}`, as `{land_caps}` and `{mount_caps}` are; the room is measured with the capitals. MEASURED at the title's size, 22 pt (room 312/22/2): the widest value is `BLACK AND WHITE DYE, QUARTERED`, 408.8 pt alone in `button_on_gold` (Vollkorn Bold, the face the fit check takes for a capitals label) and 402.2 pt in `heading`; next `PATTERNED DAMASCUS STEEL` 337.6 pt. The whole title `BUY BLACK AND WHITE DYE, QUARTERED?` takes 2 lines, 259.8 and 205.9 pt wide, in `button_on_gold`, and 2 lines, 310.7 and 147.6 pt wide, in `heading`: it fits the 2 lines of its room in both. A capitals title does not grow with Text size (T1 (1)), so it is 2/2/2 of 2 lines at 100 / 125 / 150%. Read among 136 names: weapons, evolved forms, fusions, relics, looks and upgrade names.

## Edit 7: `{class_caps}`: a new row after line 74, and lines 539 to 541

- file: `game-plan/GAME-PLAN-text.md`
- line: a new line after line 74
- old: no line
- new:

```
| `{class_caps}` | `CRUSHING` | A Bestiary class word in capitals, for the capitals lines `menu.codex.health`, `menu.codex.damage` and `menu.codex.speed` |
```

- file: `game-plan/GAME-PLAN-text.md`
- line: 539
- old:

```
| `menu.codex.health` | `HEALTH {class}` | MEASURED UI15-2 (`HEALTH`, numbers replaced by class words per SCREENS-menus) | 150/14/1 | |
```

- new:

```
| `menu.codex.health` | `HEALTH {class_caps}` | MEASURED UI15-2 (`HEALTH`, numbers replaced by class words per SCREENS-menus) | 150/14/1 | |
```

- file: `game-plan/GAME-PLAN-text.md`
- line: 540
- old:

```
| `menu.codex.damage` | `DAMAGE {class}` | MEASURED UI15-2 | 150/14/1 | |
```

- new:

```
| `menu.codex.damage` | `DAMAGE {class_caps}` | MEASURED UI15-2 | 150/14/1 | |
```

- file: `game-plan/GAME-PLAN-text.md`
- line: 541
- old:

```
| `menu.codex.speed` | `SPEED {class}` | MEASURED UI15-2 | 150/14/1 | |
```

- new:

```
| `menu.codex.speed` | `SPEED {class_caps}` | MEASURED UI15-2 | 150/14/1 | |
```

- why: RULINGS-5 TT5: `HEALTH {class}` stands in capitals, so its blank fills in capitals and is named `{class_caps}`. MEASURED at the lines' size, 14 pt (room 150/14/1): the widest of the fifteen class words in capitals is `CRUSHING`, 74.9 pt alone in `button_on_gold` (Vollkorn Bold); next `MEDIUM` 62.7 pt. The whole lines, width and lines at 100 / 125 / 150%: `menu.codex.health` `HEALTH CRUSHING` 136.6 pt, 1/1/1 of 1; `menu.codex.damage` `DAMAGE CRUSHING` 141.3 pt, 1/1/1 of 1; `menu.codex.speed` `SPEED CRUSHING` 123.9 pt, 1/1/1 of 1. All three fit on their one line at every Text size (a capitals label does not grow). After this edit no key uses `{class}`; its row (line 74, edit 1) may stay as the mixed-case form beside `{class_caps}`, as `{land}` stands beside `{land_caps}`.

## Seen and not edited

- `{relic}` (line 57, `Gambler's Bones`): MEASURED the widest of the 12 relic names in mixed case (125.4 pt at 16 pt Vollkorn Bold; `Scholar's Crown` 120.5). In capitals it turns round: `SCHOLAR'S CROWN` 151.9 pt against `GAMBLER'S BONES` 148.1 pt. No key in the file sets `{relic}` in capitals, so no edit.
- `{rule}` (line 73) and `{boss}` (line 60): MEASURED, each is the widest of the words read from the plan for it; no edit.

## The checks on a copy of the plan that holds all 7 edits

MEASURED by `python3 -B -m dk.tests.text_file_edits --prove` on Nov 30, 2026, 3:21 AM MT: the plan was copied to a temporary folder (links, with the text file rewritten), the three checks were run there, and the folder was deleted.

- `python3 game-plan/model/check_text.py` (the plan's own check, unchanged): exit 0, `ERRORS: none`.
- `python3 -B -m dk.tests.check_text_real` (widths in the real typefaces): exit 0, `ERRORS: none`.
- `python3 -B -m dk.measure --fit-all`: exit 0, 781 keys checked (641 grow); miss at 100% / 125% / 150%: 0 | 4 | 10; one line more: 0 | 11 | 63; 0 rows not parsed.
- The fit list's table of placeholder values that are not the widest: none left.
- Rows of the fit list still checked by ruling TT5 and not by the file: 0.
