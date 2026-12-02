#!/usr/bin/env python3
"""Bring game-plan/SCREENS-run.md in line with the lead's rulings of Nov 30, 2026.

    python3 apply.py --root <copy of the repo> [--check-only]

Stdlib only. Every edit has id, ruling, file, old, new, note.

Rules the script keeps:
- An edit applies only if its `old` stands exactly once in the file as it is. If one edit of any
  file fails that, nothing is changed anywhere, the edit is printed, and the exit code is 1.
- All edits of a file are checked against the file as it is, and no two `old`s may overlap; then
  they are applied from the end of the file to its start.
- A second run finds every `new` in place once and every `old` gone (the `new`s are masked first,
  because an insert repeats its `old` inside its `new`), changes nothing, says so, exits 0.
- A file that is half changed (some `new`s in place, some `old`s still there) is an error: exit 1.
- One line is printed per file: edits applied, lines before and after.
- edits.json and EDITS.md are written beside this script on a run that sees the base file
  (a first run or --check-only on an unchanged copy), since only then are the base lines known.

Edits A55 to A66 and the changed words of B01 and A24 are the lead's answer A17 of 6:40 PM MT (`answer A17` below; A17 alone is the id of an edit),
Nov 30, 2026 (lead/integrate2/LEAD-ANSWERS.md), in its words; N5 and N6 are the small rulings of
lead/integrate2/NEW-SMALL-RULINGS.md.

Edit C takes its `new` from section_c.md beside this script; build_table.py makes that file from
the draft, so that no question is retyped.
"""
import argparse
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
F = "game-plan/SCREENS-run.md"

EDITS = []


def E(id, ruling, old, new, note, file=F):
    EDITS.append({"id": id, "ruling": ruling, "file": file, "old": old, "new": new, "note": note})


def INS(id, ruling, anchor, added, note, file=F):
    """Insert `added` directly after `anchor` (the anchor is repeated in `new`)."""
    E(id, ruling, anchor, anchor + added, note, file)


# ---------------------------------------------------------------- Redraw list (lines 3 to 48)

E("A01", "LR340",
  "first-chest skip/Collect note",
  "first-chest Skip caption on the reveal and Collect caption on the summary (LR340)",
  "Redraw list, teaching captions row: the first-chest lesson is two captions, not one note.")

E("A02", "LR374",
  "and four buttons (`NEXT LEVEL`, `UPGRADES`,",
  "and four buttons (`NEXT LEVEL` or, on a lord's level, `CONTINUE` per LR374; `UPGRADES`,",
  "Redraw list, Victory row: the main button's word on a lord's level. The same words on the page as before answer A17; the edit stops before `RETRY` so that A62 can stand beside it.")

E("A62", "LR151 (answer A17 point 8)",
  "`RETRY`, `MAIN MENU`, `LR26`)",
  "`RETRY`, `MAIN MENU`, `LR151`)",
  "Redraw list, Victory row: the four buttons are LR151's; LR26 names no four buttons (`RULINGS-6.md` R41 as corrected at 6:14 PM MT). The lead's words.")

INS("A64", "LR339 (answer A17 point 10)",
    "so Brandon can pick gameplay zoom.",
    " Picked: Option B (LR339).",
    "Redraw list, View choice row: the pick is made. The lead's words.")

# ---------------------------------------------------------------- Shared visual kit (lines 73 to 87)

E("A03", "LR374",
  "`NEXT LEVEL` plays the mount reveal (`game-plan/SCREENS-menus.md`) then the map with fog lifting, and after the Dawn Archon's first clear `NEXT LEVEL` plays the Gryphon reveal",
  "`CONTINUE` (LR374) plays the mount reveal (`game-plan/SCREENS-menus.md`) then the map with fog lifting, and after the Dawn Archon's first clear `CONTINUE` plays the Gryphon reveal",
  "Shared kit, end of level: both presses are on a lord's level, where the button reads CONTINUE.")

INS("A04", "LR360",
    "and if it still misses the layout's writer reports it.",
    " LR360 amends this for the chest's Evolve or Fuse choice (Screen 21) alone: there three or more ready changes scroll where they do not fit after these give-ups.",
    "Shared kit, Text size: the no-scroll rule is amended for one screen; said where the rule stands.")

E("A05", "LR349 (4)",
  "and Revive prompt Back does nothing.",
  "and Revive prompt Back does nothing, except that inside the pick step of Hold or Banish on the Level-up cards it does what the step's `Cancel` does and nothing else (LR349 (4)).",
  "Shared kit, Back rules: the one cell of the Back table that LR349 (4) amends.")

INS("D01", "LR333 (10), LR333 (3)",
    "hides **only** chest and elite arrows.",
    "\n- Hit and dodge moments in pictures (LR333 (10), PROPOSAL of Project Planner): In any picture, preview or lesson: a hit moment shows the pivot at least 0.15 L inside the painted footprint; a dodge moment shows it at least 0.40 L outside. The painted footprint is the card's shape grown outward by `mark_paint_outset_L` (0.47 L) on every side (LR333 (3)).",
    "Task D: the one line for LR333 point 10, in the ruling's words, with the painted footprint named from point 3. New line after base line 86.")

INS("B01", "PN, DR (LR346, LR367, LR350, LR355)",
    "deal the weapon's configured share of the first hit.",
    "\n- Passing notices, rule PN (LR346, LR367; PROPOSAL of Project Planner): A notice that passes on its own is drawn in `ribbon.caption`, one at a time. It stays `found_weapon_banner_s` (4.0 s) and fades over 0.4 s (Screen 16, `How long it stays`). It never takes focus and never stops the clock. Two that arise together are shown in the order they arose. A boss warning or a boss bar that needs the place takes it at once and the notice is not brought back. The rows that use it: LR346 (`{boss} got away.`, Screen 18) and LR367 (`Kept {amount} gold from the last run.`, Screen 22)."
    "\n- A dimmed control says why, rule DR (LR350, LR355; PROPOSAL of Project Planner): Any dimmed button that the player could expect to work carries one reason line under it, as the hand's tools already do (`run.card.tool_dim_reroll` and `run.card.tool_dim_used` in `GAME-PLAN-text.md`). The rows that use it: LR350 (the hand's dimmed tools, Screens 4 and 20) and LR355 (the chest's dimmed Redraw, Screen 5).",
    "Task B: the two rules, each once, in the ruling's words, naming the rows that use them. Two new lines after base line 87. By answer A17 point 1 the rulings' two file-and-line pointers are named places, in the lead's words: plan files hold no pointer of that form.")

# ---------------------------------------------------------------- Screen 3 (HUD px tables)

INS("A06", "LR334",
    "y 60 to 108 pt), and the HUD layout file (`game-plan/layouts/`) is the layout of record once it is composed (LR231, LR236).",
    " The composed HUD follows LR302 and its layout file; the px tables of Screen 3 are superseded (LR334).",
    "Screen 3, the Read with line before the upright table: what LR334 adds (the whole tables, not three boxes).")

INS("A07", "LR334",
    "y 12 to 60 pt), and the HUD layout file (`game-plan/layouts/`) is the layout of record once it is composed (LR231, LR236).",
    " The composed HUD follows LR302 and its layout file; the px tables of Screen 3 are superseded (LR334).",
    "Screen 3, the Read with line before the sideways table: the same sentence.")

# ---------------------------------------------------------------- Screen 4 (Level-up cards)

E("A08", "LR349 (4)",
  "so a player cannot lose a pick by accident;",
  "so a player cannot lose a pick by accident, except that inside the pick step of Hold or Banish Back does what the step's `Cancel` does and nothing else and never closes the hand (LR349 (4));",
  "Screen 4, Input and Back: Back inside the pick step.")

# ---------------------------------------------------------------- Screen 5 (Chest)

E("A09", "LR355",
  "after use it dims to `Redraw (0)`; if unspent but no other legal rank distribution exists, it dims at `Redraw (1)`;",
  "after use it dims to `Redraw (0)` with the reason line `Used this run` (`run.chest.redraw_dim_used`) under it; if unspent but no other legal rank distribution exists, it dims at `Redraw (1)` with `Nothing to redraw in this chest` (`run.chest.redraw_dim_none`) under it (rule DR, LR355);",
  "Screen 5, the Redraw variant: a dimmed Redraw keeps its count and carries its reason line.")

INS("A10", "LR358",
    "it does not press `Collect`;",
    " the plated Skip button is drawn on every reveal and holds focus (`LR144` stands), and a tap anywhere on the reveal also skips, as do `Space`, `Enter`, a click and controller `A`; on a choice and on the summary only the buttons act, and a tap elsewhere does nothing (LR358);",
    "Screen 5, Skip rules: how a reveal is skipped and where a tap does nothing.")

INS("A11", "LR356",
    "`game-plan/GAME-PLAN-exact-rules.md` J5.)",
    " The summary's gold is one number, `+{amount}` (`run.chest.gold`), the sum of every source. Each extra is told once, where it arises: an overflow by its item, in the place of that item's rank line (`run.chest.overflow`); a war chest by one line under the number, `War chest: +{amount}` (`run.chest.war_gold`). A plain chest shows the number alone (LR356).",
    "Screen 8, the gold counter line, the one place that speaks of war chest gold and overflow gold.")

# ---------------------------------------------------------------- Screen 12 (Pause)

E("A12", "LR362",
  "leave them unfilled in its picture rather than copying end-of-run totals.",
  "leave live damage per weapon unfilled in its picture and show Hits taken as a dash (LR362) rather than copying end-of-run totals.",
  "Screen 12, Build tab: Hits taken is a dash, not an empty place.")

E("A13", "LR363",
  "on upright phone the rows scroll above the sticky actions.",
  "on upright phone the rows scroll above the sticky actions only where they miss at LR223 sizes, in whole rows with one cut row; rows and text never shrink (LR363).",
  "Screen 12, Stats tab: when Build and Stats scroll.")

E("A14", "LR362",
  "Leave Hits taken unfilled in the reference unless a trace supplies it.",
  "Hits taken shows a dash with the `Layout fixture: values not modelled` label (`LR102`) until the hits of seed 20015 at 07:42 are read from its trace (LR362).",
  "Screen 12, Round 6 proof: the same ruling on the proof line the draft quotes.")

# ---------------------------------------------------------------- Screen 13 (Victory)

E("A15", "LR374",
  "on the first defeat of a lord in Lands 1 to 7, `NEXT LEVEL` opens the `Mount won` screen (`game-plan/SCREENS-menus.md`) and then the World Map with fog lifting on the next land; on the first defeat of the Dawn Archon (Land 8 level 10), `NEXT LEVEL` opens the `Gryphon` mount reveal",
  "on every lord's level the main button reads `CONTINUE` (`run.victory.continue`), where it never opens a level (LR374): on the first defeat of a lord in Lands 1 to 7, `CONTINUE` opens the `Mount won` screen (`game-plan/SCREENS-menus.md`) and then the World Map with fog lifting on the next land; on the first defeat of the Dawn Archon (Land 8 level 10), `CONTINUE` opens the `Gryphon` mount reveal",
  "Screen 13, end-of-level flow: the main button's word on a lord's level.")

E("A16", "LR374",
  "then the fully open World Map (per `F6`/`I4`,",
  "then the fully open World Map; a replay goes straight to the World Map (per `F6`/`I4`,",
  "Screen 13, end-of-level flow: what CONTINUE does on a replay of a lord's level.")

E("A63", "LR151 (answer A17 point 9)",
  "- Single `CONTINUE` button: CHANGE (`LR26` revised, `game-plan/GAME-PLAN-systems.md` section 11 `Victory`, `DR-14`)",
  "- The single `CONTINUE` button of the drawn picture (`UI11-2`): CHANGE (`LR26` revised, `game-plan/GAME-PLAN-systems.md` section 11 `Victory`, `DR-14`; the four buttons are LR151's)",
  "Screen 13, Check: the head names the drawn picture's button, so it no longer reads against CONTINUE on a lord's level, and the four buttons are cited to LR151. The lead's words.")

E("A17", "LR374",
  "Show four direct buttons: `NEXT LEVEL` (primary gold),",
  "Show four direct buttons: `NEXT LEVEL` on levels 1 to 9 or `CONTINUE` on every lord's level (primary gold, LR374),",
  "Screen 13, Check: the four buttons.")

INS("A18", "LR373",
    "does not tell us how many were left.",
    " One fixture shows the line: sample A with one unopened one-item chest, `Unopened chests 60`, total 1,310, the tile labelled by `LR102` because the sum is not a checked sample (LR373).",
    "Screen 13, Round 6 UI27 proof: the fixture for Unopened chests.")

E("A19", "LR374",
  "with `NEXT LEVEL` opening the `Mount won` reveal screen per `LR26` revised;",
  "with `CONTINUE` opening the `Mount won` reveal screen per `LR26` revised and LR374;",
  "Screen 13, Unlocks list: the button on Borderland Keep level 10 is CONTINUE.")

INS("A20", "LR371, LR372",
    "on Land 1 level 5 per `LR23`).",
    " `Mount won: {mount}`, `{land} is open.`, `Weapon revealed: {weapon}` with its price line, and `Look won: {look}` stand in one strip directly under the title and the header's values: above the gold lines on the upright phone, at the head of the left column on the two-column shapes. They are never in the scrolling rows. Each is one line in `name` (18 pt, gold); the price line is in `small`. No cap on their number (LR371). `{achievement}: {done} of {count}` lines are detail: all of them, no cap, in `small`, after the gold lines, in the rows that scroll; a look that an achievement pays is a thing won and stands in the strip (LR372).",
    "Screen 13, Unlocks list: where the things won stand and where the achievement lines stand, in the rulings' words.")

E("A21", "LR374",
  "**Four action buttons**: `NEXT LEVEL` (primary gold),",
  "**Four action buttons**: `NEXT LEVEL` on levels 1 to 9 or `CONTINUE` on every lord's level (primary gold, LR374),",
  "Screen 13, what the redraw needs: the four buttons.")

E("A22", "LR371, LR374",
  "list unlocks (`Mount won: Giant Boar` and `Blackwood Weald is open.`, noting `NEXT LEVEL` leads into `Mount won` per `LR26` revised) or `Weapon revealed: Pyre Nova` (`LR23`) on the left,",
  "show the things won (`Mount won: Giant Boar` and `Blackwood Weald is open.`, noting `CONTINUE` leads into `Mount won` per `LR26` revised and LR374) or `Weapon revealed: Pyre Nova` (`LR23`) in one strip at the head of the left column, directly under the title and the header's values (LR371),",
  "Screen 13, Verdict: the strip's place on the two-column shape, and the button that leads into Mount won.")

E("A23", "LR374",
  "put `NEXT LEVEL`, `UPGRADES`, `RETRY`, and `MAIN MENU` along the bottom",
  "put `NEXT LEVEL` (or `CONTINUE` on a lord's level, LR374), `UPGRADES`, `RETRY`, and `MAIN MENU` along the bottom",
  "Screen 13, Verdict: the bottom buttons.")

# ---------------------------------------------------------------- Screen 14 (Defeat)

INS("A61", "LR371 (answer A17 point 7)",
    "because unlocks stick even on defeat.",
    " It stands in the things-won strip directly under the title and the header's values, as on Victory, with any `Look won: {look}` line (LR371).",
    "Screen 14, Weapon revealed on a lost run: LR371's strip stands on Defeat too. The lead's words.")

# ---------------------------------------------------------------- Screen 15 (teaching captions)

E("A66", "LR340 (answer A17 point 2)",
  "What it shows: Four lightweight, non-blocking teaching captions shown once each at the first time its moment is reached",
  "What it shows: Lightweight, non-blocking teaching captions at four moments (five captions, since the first chest has two, LR340), shown once each at the first time its moment is reached",
  "Screen 15, What it shows, the head: four moments, five captions. The lead's words. The lead counts this with A24, since it is the same line.")

E("A24", "LR341",
  "showing the active input icon (mouse button, finger, keyboard keys, or left stick) and steering cue.",
  "showing the icon of the device last used (touch, the ring and knob; keyboard, the `W` `A` `S` `D` caps; controller, the left stick in the glyph family the Settings row names; a mouse press counts as the keyboard's, so the caps show and no mouse icon is drawn; it changes at once when the player changes device; LR341; the mouse's part is a PROPOSAL of Project Planner, Nov 30, 2026) and steering cue.",
  "Screen 15, moment 1: which icon Hold to ride shows. The mouse's part is N6 of `NEW-SMALL-RULINGS.md`, in the lead's words (answer A17 point 2).")

E("A25", "LR340",
  "a caption explaining that skipping the ceremony never changes the reward and that `Collect` is separate.",
  "two captions, each where its control is: `run.teach.first_chest` on the reveal beside Skip and `run.teach.first_chest_collect` on the summary before Collect (LR340).",
  "Screen 15, moment 3: the first-chest lesson is two keys. The lines that print the words (861, 867) already hold two keys.")

E("A55", "N6, LR90 (answer A17 point 3)",
  "Mouse press/drag, touch press/drag, movement keys (`WASD`/Arrows), or left stick immediately steers the knight",
  "Touch press/drag, movement keys (`WASD`/Arrows), the left stick, or a mouse press/drag where `mouse_control_mode` is `steer` (`game-plan/GAME-PLAN-settings.md`) immediately steers the knight",
  "Screen 15, What each control does: the mouse does not steer as shipped (settings, the mouse-alone route, LR90). The lead's words.")

# ---------------------------------------------------------------- Screen 17 (Boss warning)

E("A26", "LR345",
  "- Kind subtitle (`run.boss.kind_boss`",
  "- Kind word (`run.boss.kind_boss`",
  "Screen 17: the ruling's name for the line, since it stands above the name and not under it.")

E("A27", "LR345",
  "`RUNNER`, or `LORD`.",
  "`RUNNER`, or `LORD`, on its own row above the name. The warning is the kit part `banner.danger`; the name is never shortened and never under its size; the room grows, then wraps to a second line (LR345).",
  "Screen 17: the kind word's row, the kit part and what the name does when it is long.")

# ---------------------------------------------------------------- Screen 18 (Boss bar, Runner, UI51)

E("A28", "LR346",
  "flashes briefly,",
  "stands where the boss's name stood on its bar, in `ribbon.caption`, as the bar empties, and follows rule PN (LR346);",
  "Screen 18, Runner: where the got away line stands and how long.")

INS("A29", "LR347",
    "with no extra `UI51` tile requested.",
    " Read with LR347 of Nov 30, 2026: Guarded and Level clear get a composed computer picture, as every screen does (LR231); the words `no extra tile` here, in the redraw list, in this screen's computer layout line, in the coverage table and in brief G speak of generated tiles only.",
    "Screen 18, deliverable scope: one sentence for the five places that say no extra tile (lines 19, 941, 958, 1215, 1315).")

# ---------------------------------------------------------------- Screen 19 (land rules)

E("A30", "LR474 (1)",
  "Show the marked beat after the carrier's `0.22 s` physical step: the copy body is gone and the carrier's Cut-in lane (`1.50 \u00d7 0.52 L`, `0.72 s`) begins at its new, shadowed feet. That beat is moment 6 of `UI86` on every shape; a frame with the copy still standing and no lane is the wrong beat (LR314).",
  "Show the beat after the carrier's `0.22 s` physical step: the copy body is gone and the real hound, on its own shadow at its new feet, is in the first key of its full `0.72 s` wind-up (LR474 (1)). A regular carrier has no ground lane (LR467 (1) point 3); an elite, giant or named carrier shows its mark from this beat and never before the step. That beat is moment 6 of `UI86` on every shape; a frame with the copy still standing is the wrong beat (LR314, LR474 (1)).",
  "Screen 19, LA7: the ruling's words letter for letter; MW1.3 is written LR467 (1) point 3, as COMMON.md writes it, and the citations are added.")

E("A31", "LR474 (1)",
  "then complete warning at new feet.",
  "then the full wind-up at the new feet (LR474 (1)).",
  "Screen 19, LA7: the end of the same passage, the ruling's words.")

E("D02", "LR467 (1), LR467 (2)",
  "guiding cardinal Bolt rays and parallel staggered Ram lanes.",
  "guiding the Cantor's cardinal bolts and parallel staggered Ram lanes; a regular Cantor's bolt has no ground mark before release (LR467 (1) point 4) and its wind-up is the warning (LR467 (2)), and the Ram lane stays (LR467 (1) point 2); LR467 follows Brandon's words of Nov 30, 2026.",
  "Screen 19, LA8: the only other line that shows a ground mark under one of the eight moves by a regular.")

# ---------------------------------------------------------------- Screen 20 (short hand, Banish confirm)

E("A32", "LR350",
  "Reroll explains `No choices to redraw` (`run.card.tool_dim_reroll`) on focus/hover.",
  "the four tool helper lines are always visible, on every device, and a dimmed tool shows its reason in the helper's place, so Reroll shows `No choices to redraw` (`run.card.tool_dim_reroll`) there (rule DR, LR350).",
  "Screen 20: on focus/hover is struck.")

INS("A33", "LR354",
    "confirms `Banish` or `Cancel`;",
    " the confirm opens with `Cancel` in focus, cancel left and confirm right (LR354);",
    "Screen 20, Banish confirm controls: focus and order.")

E("A58", "LR354, N5 (answer A17 point 5)",
  "Banish confirm fills 88% width with full-width `Banish` and `Cancel` buttons.",
  "Banish confirm fills 88% width with `Cancel` on the left and `Banish` on the right (LR354); where the two words do not stand whole side by side they are stacked, `Banish` above `Cancel`, and `Cancel` still holds the focus (LR354; the stacked order is a PROPOSAL of Project Planner, Nov 30, 2026).",
  "Screen 20, upright phone layout: the order of the two buttons, and the stacked order of N5 of `NEW-SMALL-RULINGS.md`. The lead's words.")

# ---------------------------------------------------------------- Screen 21 (Evolve or Fuse choice)

INS("A34", "LR360",
    "and a clearly separated `Not now` option below (`LR25`).",
    " The choice shows every ready change and `Not now`, with no cap (`game-plan/GAME-PLAN-exact-rules.md` D3). One or two ready changes are shown whole without scrolling at every text size on every shape; a miss there is a layout fault. Three or more are shown whole wherever they fit after the give-ups of LR321 (3); where they do not, the cards scroll along their own run (down where they are stacked, across where they stand side by side), whole cards with one cut card to show there is more, and `Not now` with its helper stays fixed outside the scroll (LR360).",
    "Screen 21, What it shows: the ruling's words; RULINGS-3 T1 point 3 is written LR321 (3).")

INS("A35", "LR360",
    "In other builds list only the unevolved parents affected (D4, LR25).",
    " The fixture for three ready changes is this sample build with Barding carried, which adds a third card and needs no new number (LR360).",
    "Screen 21, sample cards: the three-card fixture.")

INS("A36", "LR359",
    "or selects `Not now` (rolls normal chest upgrades).",
    " The choice opens with the first card in focus, as the hand does. On this choice only, a press that lands inside `card_input_delay_s` is ignored and starts the delay again, so the choice arms only after 0.35 s without a press (`build check`, LR359).",
    "Screen 21, controls: focus and the delay that starts again.")

E("A37", "LR360",
  "- Computer (`1920x1080`): up to 3 vertical cards side by side (horizontal scroll only if 4+ are simultaneously ready)",
  "- Computer (`1920x1080`): every ready change as a vertical card, side by side (three or more scroll across only where they do not fit, LR360)",
  "Screen 21, computer layout: the cap and the scroll at four are struck. The same words on the page as before answer A17; the edit now opens at the head of the line, so that its words stand once beside A56's.")

E("A56", "LR360 (answer A17 point 4)",
  "- iPad (`2048x1536`): 2 to 3 vertical cards side by side with `Not now` centered below.",
  "- iPad (`2048x1536`): every ready change as a vertical card, side by side (three or more scroll across only where they do not fit, LR360) with `Not now` centered below.",
  "Screen 21, iPad layout: A37's words, so no shape reads as capped. The lead's words.")

E("A38", "LR360",
  "(scrolling vertically if 3+)",
  "(three or more scroll down only where they do not fit, LR360)",
  "Screen 21, upright layout: the scroll at three is struck.")

E("A57", "LR360 (answer A17 point 4)",
  "- Phone held sideways (`2556x1179`): 2 to 3 wide compact cards side by side with `Not now` centered below.",
  "- Phone held sideways (`2556x1179`): every ready change as a wide compact card, side by side (three or more scroll across only where they do not fit, LR360) with `Not now` centered below.",
  "Screen 21, sideways phone layout: the same. The lead's words.")

# ---------------------------------------------------------------- Screen 22 (Leave, End the run, Restart)

E("A39", "LR367",
  "On restart, a brief line (`run.pause.restart_kept`) confirms gold kept as the level reopens at `0:00`.",
  "On restart, `Kept {amount} gold from the last run.` (`run.pause.restart_kept`) is a passing notice (rule PN) at the place of the Found banner, as the restarted level opens at `0:00`; where the level also has a Found banner the kept line goes first (LR367).",
  "Screen 22, State B: where the kept line stands and how long.")

E("A40", "LR366",
  "triggers `Cancel` and returns to Pause (`LR28`, `game-plan/GAME-PLAN-exact-rules.md` I4).",
  "triggers `Cancel`: on the Leave prompt and the Restart confirm it returns to Pause, and on the End the run confirm it returns to Leave (LR366; `LR28`, `game-plan/GAME-PLAN-exact-rules.md` I4).",
  "Screen 22, Back: the End the run confirm's parent is Leave.")

INS("A41", "LR366",
    "keeps Pause visible dimmed behind it so context is clear.",
    " The End the run confirm takes the Leave prompt's place over the dimmed Pause, and the Restart confirm stands over the dimmed Pause (LR366).",
    "Screen 22, what stands under each confirm.")

# ---------------------------------------------------------------- Screen 23 (Revive prompt)

E("A42", "LR369",
  "under a crimson-darkened vignette;",
  "under a crimson-dark vignette at the screen's edges only: nothing is tinted within 4 L of the rider's ground pivot and, at its strongest, at the edge, the ground still shows (LR369; its strength is a `build check`);",
  "Screen 23, Moment 1: the vignette is at the edges only.")

INS("A43", "LR369",
    "with no full-screen fog",
    " (the edge vignette of LR369 is not a fog; the panel stands where `LR153` puts it, with its own local dim)",
    "Screen 23, Round 6 frozen-field proof: no full-screen fog stands, read with the vignette.")

# ---------------------------------------------------------------- Screen 24 (Controller lost)

INS("A44", "LR370, LR369",
    "or a full-screen veil.",
    " Over a hand, a chest or Pause it is the same prompt in the same place as over live play (`LR153`): what is under it keeps its choices, its focus and its layout and is drawn dimmed as a whole, as any screen under a prompt; over live play the dim stays local (LR370). CONTROLLER LOST has no vignette (LR369).",
    "Screen 24, Round 6 frozen-field proof: the prompt over a hand, a chest or Pause; no vignette here.")

E("A59", "LR370 (answer A17 point 6)",
  "- Mouse: clicking `RESUME` clears the interruption cleanly without firing a card pick or movement press.",
  "- Mouse: any fresh click, on `RESUME` or anywhere else, clears the interruption cleanly without firing a card pick or movement press (LR370).",
  "Screen 24, controls: LR370's width, any fresh press. The lead's words.")

E("A60", "LR370 (answer A17 point 6)",
  "- Touch: tapping `RESUME` clears the interruption cleanly without starting a steering hold.",
  "- Touch: any fresh tap, on `RESUME` or anywhere else, clears the interruption cleanly without starting a steering hold (LR370).",
  "Screen 24, controls: the same for touch. The lead's words.")

# ---------------------------------------------------------------- Screens 25 and 26 (scale proofs)

E("D03", "LR333 (3), LR333 (8)",
  "Include one active red danger mark (`0.60 L` Landing circle)",
  "Include one active red danger mark (`0.60 L` Landing circle on its card, painted grown outward by `mark_paint_outset_L`, 0.47 L, on every side; what the player sees is tested on that painted footprint, LR333 (3) and (8))",
  "Screen 25: the one test line that gives a size for a mark.")

INS("A45", "LR339",
    "so Brandon can pick his preferred gameplay zoom directly.",
    " The pick is made: Option B, `324 L^2` (LR339); the sheet stands as the record of what he chose from.",
    "Screen 26, What it shows: the pick is made.")

E("D04", "LR333 (3)",
  "Ground marks are drawn flat at card sizes (no foreshortening; top-down view).",
  "Ground marks are drawn flat at card sizes in `UI50` as it stands (no foreshortening; top-down view); LR333 (3) paints every floor mark that can hurt the rider as the card's shape grown outward by `mark_paint_outset_L` (0.47 L) on every side.",
  "Screen 26, Round 6 notes on UI50: card sizes is how the picture was drawn, not how a mark is painted now.")

# ---------------------------------------------------------------- Summary table, briefs, questions, records

E("A46", "LR374",
  "with `NEXT LEVEL` opening `Mount won` on lord clear",
  "with `CONTINUE` in place of `NEXT LEVEL` on a lord's level (LR374), opening `Mount won` on lord clear",
  "Summary verdict table, row 13.")

E("A47", "LR355",
  "plus a dimmed `Redraw (0)` reference once spent and no button when unowned.",
  "plus a dimmed `Redraw (0)` reference once spent, with its reason line `Used this run` under it (LR355), and no button when unowned.",
  "Brief C item 5: the painter's dimmed Redraw carries its reason line.")

E("A48", "LR374",
  "and pressing `NEXT LEVEL` opens the `Mount won` reveal per `LR26` revised):",
  "and pressing `CONTINUE` opens the `Mount won` reveal per `LR26` revised and LR374):",
  "Brief F item 2: sample C is a lord's level.")

E("A49", "LR371",
  "plus the unlocks list reading `Mount won: Giant Boar` and `Blackwood Weald is open.`",
  "plus, in one strip at the head of this column, directly under the title and the header's values (LR371), `Mount won: Giant Boar` and `Blackwood Weald is open.`",
  "Brief F item 2: the strip's place.")

E("A50", "LR374",
  "primary gold `NEXT LEVEL` (routes to next level Loadout on levels 1 to 9, `Mount won` -> World Map on first defeat of lords 1 to 7, or `Gryphon` -> ending and credits -> open World Map on Dawn Archon per `LR26` revised)",
  "primary gold `NEXT LEVEL` on levels 1 to 9 (routes to next level Loadout) or `CONTINUE` (`run.victory.continue`) on every lord's level (`Mount won` -> World Map on first defeat of lords 1 to 7, `Gryphon` -> ending and credits -> open World Map on Dawn Archon per `LR26` revised, or straight to the World Map on a replay; LR374)",
  "Brief F item 5: the line the draft quotes for row 41.")

E("A51", "LR345",
  "(`Castellan Vane` / `LORD`, no second crimson seal per `LR57`)",
  "(`LORD` on its own row above `Castellan Vane`, LR345; no second crimson seal per `LR57`)",
  "Brief G item 2: the kind word's row.")

E("D05", "LR333 (3)",
  "one `0.60 L` red Landing danger mark,",
  "one `0.60 L` red Landing danger mark (the card's size; painted grown outward by `mark_paint_outset_L`, 0.47 L, on every side, LR333 (3)),",
  "Brief H item 1: the same mark as Screen 25, asked of the painter.")

INS("A65", "LR339 (answer A17 point 10)",
    "lock gameplay zoom (`LEAD-NOTES-ROUND2.md` item 5, `game-plan/BALANCE-feel.md`).",
    " The zoom is locked since Nov 29, 2026: Option B (LR339).",
    "Brief H, the line that asks for the two sheets first: the zoom is locked. The lead's words.")

E("A52", "LR339",
  "Only two forward-looking sign-off items remain:",
  "Of the two forward-looking sign-off items below, the first is settled (LR339) and the second remains:",
  "Remaining questions: the count of what is open.")

E("A53", "LR339",
  "1. **Brandon's gameplay zoom pick (Screen 26 `View choice`)**: Present Options A (`225 L^2`), B (`324 L^2`, recommended baseline), and C (`400 L^2`) on computer (`1920x1080`) and upright phone (`1179x2556`) before locking final bulk redraw zoom.",
  "1. **Brandon's gameplay zoom pick (Screen 26 `View choice`)**: picked. Brandon, about 12:24 PM MT, Nov 29, 2026: \"Pick the Recommended view size for the Round 5 run screens\" (STATED, `PLAN.md`). That is Option B (`324 L^2`, recommended baseline) of the three shown on computer (`1920x1080`) and upright phone (`1179x2556`), beside A (`225 L^2`) and C (`400 L^2`); LR339 is the record of the pick.",
  "Remaining questions, item 1: the line that called the zoom open is struck; his words as PLAN.md has them.")

E("A54", "LR374",
  "and 4 buttons (`NEXT LEVEL` opens `Mount won` -> map on lords 1 to 7, or `Gryphon` -> ending & credits on Dawn Archon).",
  "and 4 buttons (the main one reads `NEXT LEVEL` on levels 1 to 9 and, by LR374, a PROPOSAL of Project Planner, `CONTINUE` on a lord's level, where it opens `Mount won` -> map on lords 1 to 7, or `Gryphon` -> ending & credits on Dawn Archon).",
  "Decision record DR-14, a cell that opens with STATED: the new word is labelled as the lead's.")


def load_section_c():
    p = os.path.join(HERE, "section_c.md")
    if not os.path.exists(p):
        sys.exit("section_c.md is missing beside apply.py: run build_table.py first")
    return open(p, encoding="utf-8").read().rstrip("\n")


E("C01", "LR334 to LR377",
  "## Decision records",
  load_section_c() + "\n\n---\n\n## Decision records",
  "Task C: the table of pointers, built by build_table.py from the draft, directly before Decision records.")


# ---------------------------------------------------------------- the machinery

def line_of(text, pos):
    return text.count("\n", 0, pos) + 1


def n_lines(text):
    return text.count("\n") + (0 if text.endswith("\n") or not text else 1)


def show(e, why):
    print("EDIT FAILS: %s (%s) in %s: %s" % (e["id"], e["ruling"], e["file"], why))
    print("  old: %r" % e["old"][:300])
    print("  new: %r" % e["new"][:300])


def state_of(text, edits):
    """Return ('base', spans) | ('done', None) | ('bad', None), printing what fails."""
    # already applied? every new once, and no old left once the news are masked
    masked = text
    news_ok = 0
    for i, e in enumerate(edits):
        if masked.count(e["new"]) == 1:
            news_ok += 1
            masked = masked.replace(e["new"], "\x00%d\x00" % i)
    if news_ok == len(edits):
        left = [e for e in edits if e["old"] in masked]
        if not left:
            return "done", None
        for e in left:
            show(e, "its new is in place but its old still stands elsewhere")
        return "bad", None
    # the file as is: every old exactly once, no new in place, no overlap
    bad = False
    spans = []
    for e in edits:
        c = text.count(e["old"])
        if c != 1:
            show(e, "old stands %d times, not once" % c)
            bad = True
            continue
        if e["old"] not in e["new"] and e["new"] in text:
            show(e, "new already stands in the file while other edits are not applied")
            bad = True
        a = text.index(e["old"])
        spans.append((a, a + len(e["old"]), e))
    if news_ok and not bad:
        print("FILE HALF CHANGED: %d of %d edits are already in place" % (news_ok, len(edits)))
        bad = True
    spans.sort(key=lambda s: s[0])
    for (a1, b1, e1), (a2, b2, e2) in zip(spans, spans[1:]):
        if a2 < b1:
            show(e2, "old overlaps the old of %s" % e1["id"])
            bad = True
    return ("bad", None) if bad else ("base", spans)


def write_records(records):
    with open(os.path.join(HERE, "edits.json"), "w", encoding="utf-8") as f:
        json.dump(records, f, indent=1, ensure_ascii=False)
        f.write("\n")

    def cell(s, n):
        s = s.replace("\n", " / ").replace("|", "\\|")
        return s[:n] + (" ..." if len(s) > n else "")

    with open(os.path.join(HERE, "EDITS.md"), "w", encoding="utf-8") as f:
        f.write("# Edits of run_screens_integrator\n\n")
        f.write("Written by apply.py. %d edits in %d file. `old` is cut at 160 letters and `new` at 240; "
                "a line break is shown as ` / `. The whole text is in edits.json.\n\n"
                % (len(records), len({r["file"] for r in records})))
        f.write("| id | ruling | file and base line | old (first 160 letters) | new (first 240 letters) |\n")
        f.write("|---|---|---|---|---|\n")
        for r in records:
            f.write("| %s | %s | `%s:%d` | %s | %s |\n" % (
                r["id"], r["ruling"], r["file"], r["base_line"], cell(r["old"], 160), cell(r["new"], 240)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", required=True, help="root of the copy of the repo")
    ap.add_argument("--check-only", action="store_true", help="check every edit, change nothing")
    a = ap.parse_args()

    ids = [e["id"] for e in EDITS]
    if len(ids) != len(set(ids)):
        sys.exit("two edits share an id")

    files = []
    for e in EDITS:
        if e["file"] not in files:
            files.append(e["file"])

    plan = {}
    failed = False
    for fn in files:
        path = os.path.join(a.root, fn)
        if not os.path.exists(path):
            print("FILE MISSING: %s" % path)
            failed = True
            continue
        text = open(path, encoding="utf-8").read()
        edits = [e for e in EDITS if e["file"] == fn]
        st, spans = state_of(text, edits)
        if st == "bad":
            failed = True
        plan[fn] = (path, text, edits, st, spans)
    if failed:
        print("NOTHING CHANGED: at least one edit does not fit; exit 1")
        return 1

    records = []
    all_base = all(v[3] == "base" for v in plan.values())
    for fn in files:
        path, text, edits, st, spans = plan[fn]
        before = n_lines(text)
        if st == "done":
            print("%s: nothing to do, all %d edits are already in place (every new found once, every old gone); %d lines"
                  % (fn, len(edits), before))
            continue
        out = text
        for s, t, e in sorted(spans, key=lambda x: -x[0]):
            out = out[:s] + e["new"] + out[t:]
        for s, t, e in spans:
            r = dict(e)
            r["base_line"] = line_of(text, s)
            records.append(r)
        after = n_lines(out)
        if a.check_only:
            print("%s: check only, %d edits fit (each old found once, none overlap); lines %d before, %d after if applied"
                  % (fn, len(edits), before, after))
        else:
            with open(path, "w", encoding="utf-8") as f:
                f.write(out)
            print("%s: %d edits applied; lines %d before, %d after" % (fn, len(edits), before, after))
    if records and all_base:
        order = {e["id"]: i for i, e in enumerate(EDITS)}
        records.sort(key=lambda r: (files.index(r["file"]), r["base_line"], order[r["id"]]))
        write_records(records)
        print("edits.json and EDITS.md written beside apply.py (%d edits)" % len(records))
    elif not records:
        print("nothing changed; edits.json and EDITS.md left as the first run wrote them")
    return 0


if __name__ == "__main__":
    sys.exit(main())
