# Part B, second half (B2): start

Project Planner, 3:01 PM MT, Tue Dec 1, 2026 (clock read). For the nineteen layout writers. `PART-B-TASK.md`, section "Second half (B2)", steps 1 to 5, and "The report" hold as written. This file adds what is live, the form of a pin and its proof, and what to read first.

## What is live (MEASURED by me, md5, 3:01 PM MT)

- The library's eighteenth stamp, since 2:11 PM MT: `dk/widgets.py` 8e1b8a48ec8df646eed7371046e6c312, `dk/chrome.py` 40729c989c1a22e2af36dadf2bc39a2d, `dk/shapes.py` 08b8229de6182cfaef2d7a78e2917ff3, `dk/tiles.py` 3bdb121198aaa7eef1b3136841c132d0, `dk/tabs2.py` f8c22017110a8437cefc547aa8eb55c5. What changed: `dk_compose/README.md` section 0b.
- The compose tool, release 2, since 2:18 PM MT: `compose.py` 65ad40b9c014647fb16023cd5e74392a. What changed: `README.md`, the block "2:18 PM MT, Dec 1".
- If an md5 differs when you start, say so in the first line of your report and go on with what is there.

## Step 1, the pins

- The form: `dk_compose/SCHEMA.md` section 1 (`"over_field": true` on a layout that lies over the field) and section 2.1 (`"pin"` on each of its top-level pieces). The eleven values: `top_left`, `top`, `top_right`, `left`, `centre`, `right`, `bottom_left`, `bottom`, `bottom_right`, `span_top`, `span_bottom`.
- The NOTE `pin missing` is gone from every layout of yours. It becomes a stop when all nineteen have reported (P2C-170 (g)).
- The proof of a pin is the window view, not the reference window. For each screen of yours that lies over the field: its fullest moment, on each shape, on that shape's two windows below, into `/tmp/<your task name>/win/`. Open every one of these pictures yourself: each pinned piece stands where its pin says, inside the insets, whole, and on no other piece. Delete them after your report.
- Upright phone: `--window 360x800 --insets 30,0,0,0` and `--window 750x832`.
- Sideways phone: `--window 800x360` and `--window 956x440 --insets 0,20,62,62`.
- iPad: `--window 852x883 --insets 56,32,0,0` and `--window 1376x1032 --insets 32,20,0,0`.
- Computer: `--window 1366x768` and `--window 2560x1080`.
- The command, through the slot: `bash /home/user/workspace/dk_decisions/round7/lead/g2/slot.sh python3 compose.py <layout files> --window WxH --insets top,bottom,left,right --out /tmp/<your task name>/win/` (insets in the order top, bottom, left, right; none given is 0; `--hits` draws the tap boxes).
- A screen laid in blocks (not over the field) has no pins and owes no window picture.

## Step 2, the count

- `bash /home/user/workspace/dk_decisions/round7/lead/g2/slot.sh python3 make.py <module> --text-scale all`

## Read before you build

- P2C-161 whole. (a) A part that is read or pressed lies whole inside the design box; its light may reach 7 pt outside. (b) `bleed` marks ground and such a light, nothing else; every other part outside the box moves in. (d) A scroll window's last row: a third of its height or more, or nothing, and never a bare band under the last whole row. (f), (g) The tool's list of 2:09 PM MT: class every line that is yours and say so in your report; words that cross are misses and are cured now.
- The tool's lists: `dk_compose/out/proof/P2C-147_lists/` (`LISTS.md` and four tsv).
- P2C-159 (g): the wallet's count. P2C-168 (b) and (c): a head is never larger at 125% or 150% than at 100%; a button outside a prompt is not capped at its 100% size.
- P2C-170. (a) On the tool buttons the light form of `icon.hold`, `icon.banish` and `icon.reroll` is the piece, not a stand-in: strike those notes; on the Upgrades' two rows `icon.reroll.light` stays a stand-in. (b) (2) A small piece marked `bleed` in a layout of blocks goes with its block, and the layout's file says so in a note. (d) A light within 7 pt needs no mark.
- Your own rulings since 1:02 PM MT: named in my mail to you.
- Every ruling: `/home/user/workspace/dk_decisions/round7/lead/integrate3/rulings_out/P2C-NNN.md`.

## Disk

About 1.3 GB is free (MEASURED 2:56 PM MT). Render in place, keep scratch small, delete it after the report, one line in `lead/DISK-NOTES.md`.
