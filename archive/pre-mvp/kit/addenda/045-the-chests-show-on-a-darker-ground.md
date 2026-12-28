# Addendum 045: the chest's show stands on a darker ground

Dec 6, 2026, 2:23 PM MT. Written by the lead (the Builder, the build chat: addendum 026, point 2 (g)).

One topic: how dark the ground is that the chest's show lays between the field and itself. The plan gives one strength for every panel over live play, black 75%, and names the Chest among them. On the kit builder's sheet the field's things read through that ground beside the parts of the show. This addendum gives the chest's show a named value of its own, black 85%, as Victory has one (`victory_dim`). Level up, Evolve and Pause keep the plan's 75%. Nothing under `game-plan/` or `research/` changes: the plan's lines stand as they were written and are read no more for the Chest's strength.

## The setting

One, new, and not typed in code: the data reads it from its line here by a row of `pipeline/addenda.where.tsv`. A share of 1: how much black the ground lays over what is under it.

- `chest_show_ground_black` = 0.85

## The fact

- The plan, `game-plan/rulings/LR487.md`, point 34: "Over live play (Level up, Chest, Evolve, Pause): black 75%, the painted strength". Its correction 16: "The dim over live play is black 75%, not the working 45% (point 34)."
- The data, `src/data/ui/styles.json`: `dim_layer_play` holds `rgba(0,0,0,.75)` with no blur. Its note, of `dim_layer_play`: "over live play (Level up, Chest, Evolve, Pause), black 75%". The same file's note of the states: "Values of the states are PROPOSAL start values (LR-K2 (2)); the build tunes them."
- A named ground of one screen is the plan's own way: `game-plan/rulings/LR489.md`, (39): "a named value for Victory (`victory_dim`)".
- The kit builder's sheet (KIT 80, `5c7f158e`, written Dec 6, 2026, 1:54 PM MT; a sheet, nothing built): the game's own stills of the judged ride of level 1 of land 1 on the upright phone at its first chest, the chest landing and the summary, at black 75, 85 and 92 of 100. His measure, the mean light of the whole still, of 255, at 75, 85 and 92: "the chest lands 33.5, 24.6, 18.2; the summary 64.6, 59.7, 56.2". His words of what he sees: "AT 85: the field falls back a clear step and still reads as the field the chest was found on; the chest and the cards stand out more." "AT 92: the field is nearly gone: the show stands on a black page." His pick: "85 for the chest's show, AS A ROW OF ITS OWN in the data".
- The lead ruled 85 for the chest's show alone at 2:11 PM MT, in his mail to the kit builder, and looked at the sheet whole at about a third of its size at 2:22 PM MT: at 75 the knight, two enemies with their red health marks and the gems read between the title and the chest; at 85 they fall back and the field is still a field; at 92 the show stands on black. Not looked at at true size.

## The rules

1. The chest's show has its own ground. On every moment of the chest's show, from the chest landing to the close of its summary, and under a lesson laid over it, the ground between the field and the show is black at `chest_show_ground_black`. It has no blur, as every dim layer (LR487, point 34).
2. The others keep theirs. `dim_layer_play` stays black 75% for Level up, Evolve and Pause. No strength, time or layer of those three moves.
3. How the ground comes and goes, and what lies under it and over it, stand as they are built. This addendum moves one strength.
4. How the page comes to it is the builders' pick: a row of the styles beside `victory_dim`, or the page answering the layouts' `"dim": "play"` with the chest's value on a chest moment. No file under `research/` is edited by hand, and the number is typed in no code.
5. A test holds it. Red first: on a chest moment the ground's black is `dim_layer_play`'s. Then: on every chest moment it is the setting's; on Level up, Evolve and Pause it is `dim_layer_play`'s.
6. The rows, each red first with one owner: the where-file's row, the setting and the style (the data builder); the page and the test of rule 5 (the apps builder), with one sheet through the door: today beside the new ground, in the four windows, at the chest landing, at a peak and at the summary.
7. This changes no rule of the game and no number of the balance.

## What is UNKNOWN

- The burst and the peaks, where the light of the show meets the ground: no still. The kit builder's own words of his sheet: "no still of the burst or of a peak".
- The computer, the iPad and the sideways phone: not drawn at 85.
- Whether 0.85 is right: a start value, by the kit builder's eye and the lead's on one sheet. Brandon's eye at the play copy says.
- The HUD under the ground. On the sheet the level, the health, the time and the gold lie under the ground and are fainter at 85; the kit builder: "The HUD under the ground (level, health, time, gold) is fainter and still read." LR487, point 35, says of a run panel: "the HUD's readouts (level, health, clock, gold, kills, slots) are drawn above the dim layer at full strength". Whether that point holds for the chest's show, and for Level up, as they are built today is not settled here: a row of the apps builder.
- A real phone and a real GPU: not seen.
