# Button and tab words' case: the rule of P2C-88, and every use that breaks it

Written by `python3 -B -m dk.tests.button_case --write` on Dec 1, 2026, 8:55 AM MT. Do not edit by hand; run it again. The layouts move as the writers work: the counts are of that minute.

## The rule

STATED `dk_decisions/round7/lead/g2/RULINGS-G2.md` P2C-88: (a) a command plate's word is in capitals (every `hero`, `main`, `second`, `second2`, `dock` and `warn` plate); a tab's word is in capitals; the word on a `tool` plate or a `small` plate is as its key gives; a chip is mixed case. (b) The six group plates of Settings stay in mixed case. (d) One key cannot wear two cases.

What fails here (asked by the lead with the ruling): a command plate or a tab whose word has a small letter, the six group keys excepted by name; and a key drawn on both a command plate and a `tool` or `small` plate in a case that breaks the rule for either (mixed case breaks the command plate; capitals break a tool plate). PROPOSAL (text tools builder): a `danger` plate (`button.danger`) is read as a command plate; the ruling does not name it.

## What was read

- MEASURED by this script: 1148 layout files in `layouts/` (examples and `bad_` files left out); 3997 words on button and tab plates with a key, 88 keys; the words are filled from `dk/strings.py` by the key, as `compose.py` fills them.
- Uses by the kind of plate: danger 4, dock 237, hero 73, main 575, second 822, second2 79, small 72, tab 1707, tool 388, warn 40.
- Plates this script could not name a kind for: 0.
- Words on a button or tab plate with no key: 0 elements in 0 files.
- Chips: 13 keys and names, in capitals 0.
- Not seen: a button no layout draws yet; a key the layouts draw only as plain text.

## Uses that break the rule: 0 uses, 0 keys

None.

## Keys on a command plate and on a small plate, in capitals: 1 (kept: the small plate's word is as its key gives)

| key | words | plates (uses) | screens |
|---|---|---|---|
| `menu.store.buy` | `BUY` | main 82, small 16 | buy_confirm, loadout, store |

## The six group keys of Settings (P2C-88 (b)): 6 drawn

| key | words | plates (uses) |
|---|---|---|
| `menu.settings.group_controls` | `Controls` | tab 132 |
| `menu.settings.group_danger` | `Danger Marks` | tab 132 |
| `menu.settings.group_display` | `Display` | tab 132 |
| `menu.settings.group_gameplay` | `Gameplay` | tab 132 |
| `menu.settings.group_save` | `Save` | tab 132 |
| `menu.settings.group_sound` | `Sound` | tab 132 |

## Keys drawn only on tool and small plates: 10 (as their key gives)

| key | words | plates (uses) |
|---|---|---|
| `menu.save.export_btn` | `Export code` | small 20 |
| `menu.save.retry` | `Retry save` | small 20 |
| `menu.save.take_over` | `Take over` | small 16 |
| `run.card.tool_banish` | `Banish {charges}` | tool 68 |
| `run.card.tool_cancel` | `Cancel` | tool 16 |
| `run.card.tool_hold` | `Hold {charges}` | tool 76 |
| `run.card.tool_reroll` | `Reroll {charges}` | tool 80 |
| `run.card.tool_skip` | `Skip` | tool 80 |
| `run.chest.redraw` | `Redraw ({n})` | tool 12 |
| `run.chest.skip` | `Skip` | tool 56 |
