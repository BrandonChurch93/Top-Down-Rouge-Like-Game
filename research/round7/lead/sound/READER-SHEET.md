# What a reader makes

You read your part of the plan and list every moment in it that a player of a high-quality mobile game would expect to hear. You write three files in your folder.

## 1. `events.tsv`

Tab separated, UTF-8, one header row, one row for each sound event. No tab and no line break inside a cell.

| Column | What goes in it |
|---|---|
| `row` | Your own running number |
| `group` | One code: `M` knight and mount; `W` weapons; `X` mutations, relics and other effects on the rider; `E` regular enemies; `L` elites; `B` bosses and giants; `D` lords; `P` pickups; `U` interface (every screen and control, the store and the pack pages too); `R` cards, chests, rewards and milestones; `A` ambience of a place; `S` music and stingers |
| `event` | A short plain name |
| `plan_ref` | The file and the heading, key or line where the plan has this event. Give the key the plan uses (a weapon key, an enemy key, a screen number) |
| `when` | What happens on screen at that moment, in one line |
| `how_often` | One of `constant`, `many per second`, `per second`, `per minute`, `per run`, `rare` |
| `plan_says_sound` | `yes` and the plan's words in code marks, or `no` |
| `sounds_like` | One or two sentences, written as `BRIEF.md` says |
| `length_s` | A number of seconds |
| `loop` | `loop` or `one-shot` |
| `variants` | How many different takes it needs so that it does not sound repeated: 1 for a rare sound, up to 3 for the most frequent |
| `tier` | `must`, `should` or `could` |
| `shares_cue_with` | Row numbers of your own rows that can use the same sound, or blank |
| `members` | For a family row: every plan key or name it covers, separated by `; `. Every enemy, weapon, screen or control in your files must appear in a row or in a `members` cell |
| `old_cue` | The matching cue ID in the Nov 27 list, or blank |
| `note` | Anything the writer needs |

What makes a row:

- The parts of an action: it starts (wind-up, draw, cast, warning), it travels (a loop), it lands (impact), it ends. Give each part a row only where a player would hear it apart.
- A state changes: opened, closed, selected, locked, bought, equipped, levelled, failed.
- A warning or a reward.
- A place: its air, its weather, its floor under the hooves.
- Music: where a track starts, changes or stops.

What does not make a row: a game event the plan does not have. Do not invent content. An event the plan has gets a row even where the plan never says the word sound.

Families: where many things share a nature, give one family row and list every member in `members`. Say in `note` why they share. Hundreds of bodies sound at once in this kind of game.

## 2. `NOTES.md`

- What you read: each file with its size in bytes, and what you skipped.
- Every rule about sound that your files hold (how many sounds at once, which sounds must be the same every time, which must never be alone without a picture, loudness, settings), each with its place and the plan's words in code marks.
- Any text in your files that is meant to be spoken aloud.
- What makes sound in your files that you left out of the sheet, and why.
- Your questions for the lead, each with your recommendation.

## 3. `COUNTS.txt` and the script that made it

Rows by group, by tier and by `how_often`; the number of family rows; the number of names in all `members` cells. Made by a script that you keep beside it.
