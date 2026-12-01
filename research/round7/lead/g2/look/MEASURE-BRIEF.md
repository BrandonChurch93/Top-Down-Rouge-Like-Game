# Brief for the reference measurers (Project Planner, Mon Nov 30, 2026, 9:10 PM MT)

You are one of four measurers. Your part (a shape, and for the upright phone a half of the screens) is in the message that sent you here. You do not see the lead's conversation; everything you need is in this file and in `/home/user/workspace/dk_decisions/round7/lead/g2/LOOK.md` (read it first, 5 minutes).

## What this is for

Dusk Knight is a top-down roguelite being planned (not built yet). Its screens were painted as reference pictures, and Brandon approved their look. The same screens are now composed by code from kit pieces, and the composed ones came out much plainer: words half the painted size, buttons low, weak hierarchy. The lead will rule one size per role per shape from the painted references. Your numbers become that table, so a wrong number becomes a wrong game. Measure what is there; do not tidy it.

## The pictures

- Round 6 references: `/home/user/workspace/r6_drafts/references/drafts/round-6/clean/` named `Rouge lite Game - Round 6 UI<sheet>-<n>_m<moment>[_c][ take <k>] - Clean - <width>x<height>.webp`. Pick by the size in the name, not by `<n>`: upright phone about 852x1846 or 794x1722; sideways phone about 1846x852; iPad 1448x1086; computer 1672x941. For one sheet and moment take the highest `take`. Other aspect ratios are crops or strips: skip them.
- Round 5 references the plan still uses (chest, results, boss warning, revive): `/home/user/workspace/dk_compose/out/chest/ref/` and `/tmp/ref/` (names carry the size).
- Which screen a sheet shows: you can see it. Sheets by number, STATED in the screen lists (`/home/user/workspace/dk_compose/list/screens_menus.json`, `screens_run.json`, field `entries`): UI55 app icon; UI56, UI57 HUD; UI58 Level up; UI59 Evolution; UI60 to UI66 run screens (pause, results, prompts, tools); UI67 Title; UI68 Main menu; UI69 Settings; UI70, UI81 World map; UI71 Land view; UI73 Loadout; UI74 Outfitter; UI75 Store; UI76 Stable; UI77 to UI79 Codex; UI80 prompts; UI82 to UI86 others. Where this line is wrong, trust the picture and say so.
- A shape's size in pt: upright phone 393 by 852; sideways phone 852 by 393; iPad 1024 by 768; computer 1920 by 1080 (its unit is px, written as pt here). Pixels per pt = picture width / pt width. Where the picture's height gives another figure (a crop), use the width's and note it.

## How to measure

Use `/home/user/workspace/dk_decisions/round7/lead/g2/look/ruler.py` (read its header): it writes an enlarged crop with rulers in picture pixels (top, left) and in pt (bottom, right). Open the crop and read the edges by eye. An automatic detector fails on these pictures (gold frames on parchment); a number you did not see on a ruler is not MEASURED. Give each number its error (usually plus or minus 1 to 2 picture pixels at the zoom you used). Keep crops under 1,000,000 pixels (the tool does) and save them as you go.

## What to measure, on each reference of your part

One row per element. Roles:

1. `hero`: the one big gold button of a screen that starts play (RIDE, START, RIDE OUT). Plate height and width at the outer metal edge (glow left out); capital height of its word.
2. `main`: any other gold button (NEXT LEVEL, Collect, BUY, CONFIRM). Same three numbers.
3. `second`: an iron button that is a screen's second action (UPGRADES, RETRY, MAIN MENU, LEVEL SELECT, CANCEL). Same.
4. `small`: a small button inside a row, card or dock (OUTFITTER; STORE, STABLE, CODEX). Same, and whether it has an icon.
5. `tool`: Reroll, Hold, Banish, Skip, Redraw. Same, plus the helper line's capital height.
6. `tab`, `chip`, `badge`, `pill`: plate height, width, capital height.
7. `banner`: the title plate of a reveal or result (VICTORY, DEFEAT, PAUSED, FUSION, a mount won, a boss warning; Level up, Treasure and Evolution are already measured: skip those three). Plate height and width, the seal's height, how far the seal laps over the plate's top edge, capital height of the word, whether a divider stands under the word.
8. `header`: the top bar of a menu screen. Bar or plate height; the title's capital height; is the title centred or at the left; the seal's height if a crest is there; the Back control (width, height, an arrow or a word); the coin pill (height, digit height).
9. `panel title` (LEVEL 4, RESUME) and `section head` (FEATURED EVENT, MOUNT, STARTER, GOLD): capital height, colour in words, and what frames it (rules either side, a pill on a rule, a strip).
10. `name`: the name of a thing on a card, tile or row. Capital height.
11. `line`: reading text: sentences, stat lines, helper lines. Capital height (use a capital letter or a digit). `value`: numbers read as values and prices: digit height.
12. `slot`, `tile`, `pip`: side of a build slot, of a picture tile, of a rank pip.
13. `gap`: between stacked buttons, between cards, from a panel's edge to its content, from the screen's edge to the outermost control.

For each reference also write three lines: what stands where from top to bottom, what is the largest thing, what the eye lands on first.

Typeface facts for turning a capital height into a size: Vollkorn Bold capitals are 0.676 of the size; Noto Sans capitals are 0.714 of the size (MEASURED earlier from the font files; STATED in LR241 for Noto Sans at 11 pt: 7.85). Report capital heights in pt; give the size only as capital height divided by 0.676, marked as derived.

## Order and time

Buttons, banners, headers, panel titles and section heads first, across every screen family of your part (one moment per sheet is enough unless another moment has a different build). Then names, lines, values. Then slots, tiles, pips, gaps. Report at 45 minutes with what is done, then go on and report again when finished. Coverage of many screens with the first group matters more than every gap on one screen.

## What to write, in your own folder only

`/home/user/workspace/dk_decisions/round7/<your task name>/`:
- `MEASURES.md`: one table: reference file (short name), screen, element (its word), role, plate h pt, plate w pt, capital h pt, derived size pt, error, crop file, note.
- `SUMMARY.md`: per role: how many measured, least, median, most, and the two or three clusters if the role has clearly separate sizes (say which screens fall in which). A list of anything painted under the floors (capitals under 7.5 pt; a tapped thing under 44 pt). The arrangement notes.
- `crops/`: the ruler crops, named `<sheet>_<element>.png`. Keep the folder under 80 MB (the disk has about 1 GB free).

Do not write in another folder. Do not render or run the compose tool. The machine is loaded (4 cores): start commands with `nice`. Label claims MEASURED (you saw it on a ruler), STATED (a file says it; name the file) or UNKNOWN. Times in Mountain Time from `TZ=America/Boise date`, read before you write one.

When you report, message `/root`: the role table from SUMMARY.md, what you did not get to, and anything that surprised you. Under 300 words.
