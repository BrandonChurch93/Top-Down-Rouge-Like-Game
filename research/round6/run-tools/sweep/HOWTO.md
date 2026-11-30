# Round 6 sweep: how to mark one picture

This is written from the first 97 pictures, which painter_ab marked. It is about measuring only: nothing is drawn from the sweep.

## The one command
`R6_ROOT=<folder> python3 -B r6/tools/sweepbox6.py <PIC> --no-merge`
This reads `r6/sweep/boxes/<PIC>.json`, writes its result into that same file under `"measured"`, and writes `r6/sweep/look/<PIC>.jpg` when the picture fails. Open the look file and check that every box sits where you meant it. Send back the box files and the look files. Never write `sweep.json`.

## Box file (pixels of the shown copy, the file named in set.json; when `shown_crop` is set, use pixels inside that crop)
```
{"device": "phone", "picture": "<file from set.json>", "shown_crop": null,
 "touched": false,                       (only on a computer picture; leave it out on every other device)
 "controls": [{"name": "Pause", "box": [x0, y0, x1, y1]},
              {"name": "Chest tab", "box": null, "unknown": "frame hidden under the banner"}],
 "text": [{"name": "READY tag", "box": [x0, y0, x1, y1], "dark": false, "min_pt": 11}],
 "notes": "Item slots are display only, not controls."}
```
Worked examples are in `r6/sweep/boxes/`: UI19-2 (iPad), UI19-4 (sideways), UI20-1_m1 (computer) and UI22-3_m1 (phone), with their pictures.

## What counts as a finger control
- Count anything the player presses: buttons (RIDE, Restart, Cancel, Collect, NEXT LEVEL), Pause, the gear, tabs (BUILD / STATS), the chest tab at the screen's edge, choice cards, rows and level stops you tap, and close or back marks.
- Do not count display-only things: item slots in the HUD, the gold and kill counters, the health bar, the timer, banners, hint plates such as "Hold to ride", danger marks, and the player or enemies. Write one line in `notes` for any of these that looks pressable, for example "Item slots are display only".
- When the same control appears on several moments of one tile, box it on every moment.

## The control's box
A touch rectangle or hit area means the drawn frame of the control. Box the outer edge of its drawn frame, including the metal rim and the plate, but not the glow, shadow or a ribbon outside the frame. If two buttons share one plate, box each button's own part. Measure at 2x zoom on a grid view.

## `touched` (computer only)
The plan's computer play is keys and mouse (GAME-PLAN-text.md, `run.ctrl.lost_body`; GAME-PLAN-settings.md, line 176 says the 48 x 48 pt floor is for taps). So set `"touched": false` on every computer picture: the sizes are listed and not tested. All 26 computer pictures so far are false. Set it to true only if the plan names a touch screen for that computer screen, and write the file and heading in `notes`.

## Text
- Box the smallest text of each kind on the picture: the smallest HUD number or label (Level 21, kills), any tag (READY), the smallest body or caption line (`You keep 468 gold...`), small stat lines, and the smallest button label when it is smaller than the body text. Leave out large titles once a smaller line of the same face is boxed.
- Make each box tight around one line of letters, with 2 to 4 px of margin. Include no icon, rim or second line: cap_height reads the tallest letter run inside the box.
- `dark`: true for dark letters on a light plate (for example a black label on a gold button, or ink on parchment). Otherwise false.
- `min_pt`: 11, the text floor. Use a larger number only when the plan gives a larger minimum for that element, and then write the file and heading in `notes`. The Room column in GAME-PLAN-text.md (width/size/lines) is a fitting size, not a floor, so do not use it. All 97 pictures so far used 11.

## `box: null`
Write `"box": null, "unknown": "<why>"` when a control is there but its frame cannot be seen well enough to draw: it is cut off, under a dialog, blurred, or its edge is lost in the background. Never guess a box.

## `notes`
In one or two short lines, say what the moment is (for example "restart confirm" or "defeat summary, boss killer shown"), which pressable-looking things you left out and why, and any `min_pt` or `touched` source.
