import json
F = 'game-plan/SCREENS-menus.md'
def pointer(screen):
    return ("Read with LR503 of Dec 1, 2026: this screen was composed on the four shapes at the three Text sizes after this section was written. "
            "Where each part stands, its size, its order and what changes at 125% and 150% Text size are those of the composed layouts in "
            f"`research/round7/compose/layouts/{screen}/`, with the rules in words in `research/round7/compose/look/{screen}/RULES.md`. "
            "Where this section differs from them in placement, size or order, the composed layouts hold. "
            "What this section says the screen holds and does stands, except where LR503 says otherwise.")
E = []
def add(ruling, old, new, note):
    E.append(dict(id='LR503-%02d' % (len(E) + 1), ruling=ruling, file=F, old=old, new=new, note=note))

add('CLOSE-TASK A3, kind 1 (LR503)', "### UI6-2: old Loadout\n", "### UI6-2: old Loadout\n\n" + pointer('loadout') + "\n",
    "The pointer line for the Loadout. The file has no `## Screen` heading; `## Loadout and Stable` (line 297) is shared with the Stable, so the line stands under the `###` heading that is the Loadout's alone (line 301).")
add('CLOSE-TASK A3, kind 1 (LR503)', "### UI8-2: old Outfitter\n", "### UI8-2: old Outfitter\n\n" + pointer('outfitter') + "\n",
    "The pointer line for the Outfitter. `## Outfitter and Store` (line 332) is shared with the Store, so the line stands under the `###` heading that is the Outfitter's alone (line 336).")
add('P2-47 (amends M45, LR422); P2C-28 first point',
    "Preview above one picker at a time; a closed picker is a one-line row that names what is equipped; fixed Ride Out or Equip at bottom. The weapon picker is open first; a tap on a closed row opens it and closes the other; the picker that was open is open again on return from the Outfitter or a Buy prompt (LR422).",
    "Preview above the pickers; fixed Ride Out or Equip at bottom. On the Loadout all pickers stand open in one column in the painted order; the head, the preview and Ride Out do not scroll. The preview takes what the pickers leave and is never under 120 pt; where the column does not hold with the preview at 120 pt, the column scrolls under a preview of 150 pt (LR503, which amends LR422).",
    "Line 500, the upright phone's cell: which control stands there. The next sentence, on the proofs (LR315), is left as it is; see READING (b).")
add('P2-3 (amends M46 place, LR423); P2C-16 as changed by P2C-43 (a); P2-13; loadout 4',
    "The Loadout's detail area is one strip between the pickers and the dock: the focused thing's name and its state (`Equipped`, `Owned`, coin and price, or the lock line in their place, LR243).",
    "The Loadout's detail area is one line inside the mount group, under the mount tiles, its room always held: the mount in focus, or the worn mount when no other has focus, as its name, a bullet and its state (`Equipped`, `Owned`) or the lock sentence in the state's place (`menu.loadout.mount_line`, `{mount} • {state}`, LR243); where the longest does not hold on one line at a shape and Text size, the name stands over the state for every mount. The starters and the found weapons carry their names and prices on their tiles (LR503, which amends LR423 in the line's place).",
    "Line 560, the Loadout's cell: where the line stands, what it reads, its key.")
add('P2-3 (amends M46 place, LR423)',
    "A locked mount is named and explained in the strip and seen large in the Stable (LR423).",
    "A locked mount is named and explained on that line and seen large in the Stable (LR423, LR503).",
    "Line 560: the strip is the line of the edit before.")
add('P2C-45 (e)',
    "Owned looks show `EQUIP` or `EQUIPPED`;",
    "Owned looks show `EQUIP` or `EQUIPPED`; the worn look in focus shows the `Equipped` pill where `EQUIP` stands, and no button (LR503);",
    "Line 486: which control stands in the foot bar for the worn look.")
add('P2-49 (amends N10 for this tile); P2C-45 (b); S11 (LR489); fourth list 21 (d)',
    "Set a look's name at 16 pt on up to two lines and `ACHIEVEMENT` with its task and count at 14 pt; text does not shrink to a cell, so the cell is as wide as the longest name of its tab needs and the number of columns follows; where a task does not fit its cell at 14 pt on two lines, the cell reads `ACHIEVEMENT` and the task and count sit in the fixed lower area (LR316).",
    "Set a look's name on its tile in `small` Bold (14, 14, 18 and 26 on the upright phone, the sideways phone, the iPad and the computer) on up to two lines (LR503); on the sideways phone the tiles are pictures with no name, and the name stands on the nameplate (LR503). Text does not shrink to a cell, so the cell is as wide as the longest name of its tab needs and the number of columns follows (LR316). An achievement look's tile reads its name and `ACHIEVEMENT` and nothing else; its achievement's name, over its goal and count (`menu.store.achievement_task`), stands in the fixed lower area while the look is in focus (LR489, LR503).",
    "Line 486: a number (16 pt to 14, 14, 18, 26), and where the task and count stand.")
add('S11 (LR489); P2-49',
    "shows one achievement-locked card reading `ACHIEVEMENT` and `Rider of Every Beast: 0 of 9`.",
    "shows one achievement-locked card reading its name and `ACHIEVEMENT`; its task and count stand in the fixed lower area while it is in focus (LR489, LR503).",
    "Line 486, the end: what the achievement card reads.")
json.dump(E, open('close/edits.json', 'w'), indent=1, ensure_ascii=False)
print(len(E))
