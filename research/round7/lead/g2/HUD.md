# Task for the HUD writer (Nov 30, 2026, about 12:22 PM MT)

From Project Planner (`/root`). You are `/root/hud_layout_writer`. You write the one thing every run screen stands on: the HUD of Dusk Knight as a library part, and the HUD's own screen. Work in `/home/user/workspace/dk_compose/`. You own `dk/hud.py` and `screens/hud.py`, nothing else.

## Read, in this order

1. `/home/user/workspace/dk_decisions/round7/lead/g2/COMMON.md` and `g2/WRITER.md` in the same folder, whole. Everything in WRITER.md holds for you too (the read list, the bar, the two commands, the report).
2. `dk/README.md`, the three examples, and `chrome.hud` in `dk/chrome.py` (a marked placeholder today, called by every screen over a run).
3. `list/screens_run.json`: the entry `hud` (13 moments), and, so that your HUD leaves the right rooms for what other writers lay over it, the entries `boss_bar`, `boss_warning`, `teach_captions`, `found_banner`, `land_rules`, `level_up`, `chest`, `pause`, `revive_prompt` and `post_revive`.
4. `game-plan/SCREENS-run.md` in `/home/user/workspace/tdr_r6`: the lines the `hud` entry names (9-10, 80, 90-333, 1204, 1232-1250 as of 1:45 AM MT; find the words if the numbers moved).
5. `/home/user/workspace/dk_decisions/round7/lead/RULINGS-6.md`, Part 2: its head (rules PN and DR) and every row from R1 to R15, then search Part 2 for `HUD`. R1: the composed HUD follows LR-U5 and its layout file, and the px tables of Screen 3 are superseded (LR-U5 is in `/home/user/workspace/dk_decisions/round7/rulings_drafter_screens/rows.md`). R2: the `+{n}` of level-ups waiting. R3: no HUD picture at Text size 125% or 150% (the list's two `hud_text_*` moments are answered by that row; say so in your report rather than build them, unless the row says otherwise when you read it whole). R4: no key cap or controller cap on the live HUD. R5: the touch stick, floating by default, and the fixed ring. R6: the view size. R13: where `{boss} got away.` stands. Also `KIT-RULINGS.md` `LR-K8` (the stick) and Brandon's words of Nov 28, 2026 on the boss bar, as the plan lines carry them.

## Build

1. First, within about twenty minutes, `dk/HUD-STATE.md`: the state your HUD takes, as a short table. Every key, what it means, its allowed values, and the fixture value the run screens use by default (the save or seed the list names), so that Pause, Level up, the chest, the prompts, the lessons and the warnings all pass the same true numbers. Cover at least: the clock, level and experience, level-ups waiting, health (rider and mount, with the mount bar on or off), gold, kills, weapon and relic slots, the boss bar (none, level boss, Giant, Lord, guarded, escaping), the chest arrow, the guide arrows, the ready mark, damage numbers, paused, which device was used last (touch, keyboard, controller), and the stick (hidden, floating where the thumb landed, fixed ring, its three sizes). Message `/root` and `/root/layout_library_builder` when it is posted: seven other writers are waiting on it, so post it before you perfect anything else, and change it afterwards only by adding.
2. `dk/hud.py`: `hud(S, state)` returns the HUD's elements for one shape and one state, from kit parts, the library's named sizes and `dk.strings`, with the clear zones the plan gives the field. It also exposes the rooms other writers need by name (where the boss bar sits, where a lesson caption may stand, where the warning banner goes, the Pause box), so nobody measures your HUD by eye. Then ask the library builder to point `chrome.hud` at it.
3. `screens/hud.py`: every moment of the list's `hud` entry on every shape it names.
4. The fixed stick ring (R5) and the stick's three sizes are yours to draw; they are parts of the HUD.

## The bar, beyond WRITER.md

The HUD is on screen for the whole run, so it is judged hardest. At true phone size: the field stays open where the rider rides (the plan's clear zones are MEASURED by you from your own layout and printed in your report); nothing on the HUD is under the thumbs on a phone; the clock, the level and health are read in a glance; a boss's bar never covers the boss's name or the rider. Open the Round 6 HUD pictures the list names beside yours and say plainly, in your report, what yours does better and what it lost.

## Report

As WRITER.md says, to `/root`, under 300 words, plus the measured clear zones per shape and the list of rooms you expose.
