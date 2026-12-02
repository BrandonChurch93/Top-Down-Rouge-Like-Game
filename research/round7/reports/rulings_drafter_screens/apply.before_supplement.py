#!/usr/bin/env python3
"""Plan edits for the screens rulings LR-U1 to LR-U23 (placeholders), and for the lead's
LR234 (rule C5 and the Skip text rows) and L6 (Highdawn in SPINE.md line 70).

Use:  python3 apply.py --root <repo root>

Every edit is an exact old-to-new replacement in one file under game-plan/.
The old text must be found exactly once, or the script stops and names the file and the text.
If the new text is already there it prints `already applied` and goes on.
In game-plan/LEAD-RULINGS.md it only puts a pointer at the start of an older ruling's cell.
It edits no caption or size table that a tool reads, nothing under references/ and no layout file
(game-plan/layouts/ does not exist yet).
"""
import argparse, sys
from pathlib import Path

E = []  # (ruling, file, old, new)
def ed(ruling, file, old, new):
    E.append((ruling, file, old, new))

M = "game-plan/SCREENS-menus.md"
R = "game-plan/SCREENS-run.md"
T = "game-plan/GAME-PLAN-text.md"
X = "game-plan/GAME-PLAN-exact-rules.md"
S = "game-plan/SPINE.md"
L = "game-plan/LEAD-RULINGS.md"

# ---------------------------------------------------------------- SCREENS-menus.md
ed("LR-U4", M,
   "paint `DELETE SAVE` in a high-contrast destructive red distinct from the UI17-1 header wax seal (`CIE76 dE >= 28`, label contrast `>= 4.5:1`) with `CANCEL` focused by default.",
   "paint `DELETE SAVE` in a high-contrast destructive red distinct from the UI17-1 header wax seal (fill `#CC2C16` with a white label, set by code; fill hue 355 to 12 degrees; `CIE76 dE >= 28` from the seal, from `#CD2449` and from `#E63962`; label contrast `>= 4.5:1`; LR-U4) with `CANCEL` focused by default.")
ed("LR-U16", M,
   "progress plaques at the touch floor, keeping the first six identities and route order.",
   "progress plaques at the touch floor (a tapped land flag or seal is drawn at least 52 pt across, with a touch rectangle of at least 52 x 52 pt and 8 pt gaps, and a tapped plaque is at least 52 pt high; LR-U16, LR223), keeping the first six identities and route order.")
ed("LR-U16", M,
   "with every map seal meeting the touch floor.",
   "with every map seal drawn at least 52 pt across, its touch rectangle at least 52 x 52 pt and 8 pt from its neighbours' (LR-U16).")
ed("LR-U20", M,
   "Set the focused look's name in a dark-iron nameplate, never styled like a gold primary button.",
   "Set the focused look's name in a dark-iron nameplate, never styled like a gold primary button. Set a look's name at 16 pt on up to two lines and `ACHIEVEMENT` with its task and count at 14 pt; text does not shrink to a cell, so the cell is as wide as the longest name of its tab needs and the number of columns follows; where a task does not fit its cell at 14 pt on two lines, the cell reads `ACHIEVEMENT` and the task and count sit in the fixed lower area (LR-U20).")
ed("LR-U19", M,
   "| Preview above one picker at a time; fixed Ride Out or Equip at bottom. |",
   "| Preview above one picker at a time; a closed picker is a one-line row that names what is equipped; fixed Ride Out or Equip at bottom. A proof opens one picker: one moment for the mounts, one for the weapons (LR-U19). |")
ed("LR-U21", M,
   "| Stack stall, mount strip and mutation details; pin selected mount name. | Stall beside one active list at a time; switching lists preserves selection. |",
   "| Stack stall, mount strip and mutation details; pin selected mount name. The six mutation rows are tapped and at least 52 pt high (LR-U21); where they do not fit, the list scrolls inside a fixed frame (LR-U7). | Stall beside one active list at a time; switching lists preserves selection. The six mutation rows are tapped and at least 52 pt high (LR-U21): two columns of three are tried first, and if a line does not fit at 11 pt on two lines the six rows scroll inside a fixed frame (LR-U7). |")
ed("LR-U8", M,
   "its build and boss note need the full panel.",
   "its build and boss note need the full panel. On the upright phone the Resume build strip is two rows of three slots, each at least 110 pt wide, with the name under the icon on up to two lines at 11 pt or larger; a name is never shortened (LR-U8).")
ed("LR-U5", M,
   "Leave at least 8 pt between neighboring targets.",
   "Leave at least 8 pt between neighboring targets. No control, word or readout lies outside the safe box of its shape (LR-U5). A control's drawn box is the outer edge of its visible frame with its bevel, without glow, shadow or focus ring; its touch rectangle is that box grown by up to half the gap to each neighbour, never past the safe box; a reading within one pixel is a tie (LR-U10).")
ed("LR-U5", M,
   "No essential control outside x 16 to 377 or y 60 to 818; use the actual safe-area insets in the build.",
   "No control, word or readout outside x 16 to 377 or y 60 to 818 (the upright safe box, which holds on every screen; LR-U5); use the actual safe-area insets in the build.")
ed("LR-U5", M,
   "- PROPOSAL, UI40 sideways fixture: Six tabs in one row x 56 to 796 at y 68 to 116, with 8 pt gaps and each at least 48 pt high. Header starts at y 12; use x 56 to 328 for left preview and x 344 to 796 for right stock from y 124. Keep the name and fixed action on the left, with Buy at x 56, y 313, width 272, height 56. Keep content within x 56 to 796 and y 12 to 369 in the drawing. Use the actual safe-area insets in the build.",
   "- PROPOSAL, UI40 sideways fixture: Six tabs in one row x 59 to 793 at y 68 to 116, with 8 pt gaps and each at least 48 pt high. Header starts at y 12; use x 59 to 328 for left preview and x 344 to 793 for right stock from y 124. Keep the name and fixed action on the left, with Buy at x 59, y 313, width 269, height 56. Keep every control, word and readout within x 59 to 793 and y 12 to 369 in the drawing (the sideways safe box, which holds on every screen; LR-U5; the box was 3 pt wider on each side until Nov 30, 2026). Use the actual safe-area insets in the build.")
ed("LR-U11", M,
   "Escape, controller B, the visible back arrow and the Android back gesture take the same route where available.",
   "Escape, controller B, the visible Back plate (one kit part: an arrow and the word `BACK`, `menu.common.back`, 52 pt high and at least 120 pt wide; LR-U11) and the Android back gesture take the same route where available.")

# ---------------------------------------------------------------- SCREENS-run.md
ed("LR-U5", R,
   "Exact zero-collision pixel layout for the redrawn upright phone HUD (",
   "Round 6 record, to be laid again (LR-U5): no control, word or readout may lie outside the upright safe box (x 16 to 377, y 60 to 818 pt, which is x 48 to 1131 px and y 180 to 2454 px on the canonical picture). The Pause row below is already moved to the box's top right corner. The other rows are laid down from y 60 in the HUD layout file (`game-plan/layouts/`, LR231, LR236); until that file exists they stand as Round 6 wrote them, and several of them cross the box or the moved Pause. Exact zero-collision pixel layout, as it was before the Pause moved, for the redrawn upright phone HUD (")
ed("LR-U5", R,
   "| Pause button (`||`) | 812 to 927 | 1017 to 1161 | 61 to 176 (144 px canonical tall) | 144 x 144 px canonical = 48 x 48 pt touch floor (Round 6 correction; was 76 audit px = 95 px = 32 pt); right edge locked to margin |",
   "| Pause button (`||`) | 788 to 903 | 987 to 1131 | 144 to 259 (180 to 324 px canonical, 144 px tall) | 144 x 144 px canonical = 48 x 48 pt touch floor; top right corner of the safe box, x 329 to 377 pt, y 60 to 108 pt (LR-U5; until Nov 30, 2026 at audit x 812 to 927, canonical x 1017 to 1161, `art y = 61` to `176`, about 25 to 73 pt down, inside the status-bar strip) |")
ed("LR-U5", R,
   "Pause `||` at `x = 812` to `927` (`1017` to `1161 px` canonical), `art y = 61` to `176`, `144 x 144 px` canonical (`48 x 48 pt`, `LR141`).",
   "Pause `||` at `x = 788` to `903` (`987` to `1131 px` canonical), `art y = 144` to `259` (`180` to `324 px` canonical), `144 x 144 px` canonical (`48 x 48 pt`, `LR141`), the top right corner of the safe box (x 329 to 377 pt, y 60 to 108 pt; LR-U5); the other places in this list are laid again from y 60 in the HUD layout file.")
ed("LR-U5", R,
   "Sideways phone HUD, `UI19-4` (`2556 x 1179 px` @3x;",
   "Read with LR-U5: the sideways safe box is x 59 to 793 pt, y 12 to 369 pt (177 to 2379 px by 36 to 1107 px); the rows of this table that cross it, the corrected Pause at 2261 to 2405 px among them, are laid again inside it in the HUD layout file (`game-plan/layouts/`, LR231, LR236, LR223). Sideways phone HUD, `UI19-4` (`2556 x 1179 px` @3x;")
ed("LR-U6", R,
   "the word `Skip`, bottom left), at least 144 x 144 px on both phone pictures and 96 x 96 px on a 2048-wide iPad picture.",
   "the word `Skip`, bottom left), at least 144 x 144 px on both phone pictures and 96 x 96 px on a 2048-wide iPad picture. That floor is its touch rectangle; it is drawn as a secondary button 52 pt high and 2.3 to 2.5 times as wide, about 125 x 52 pt, one kit part laid by code inside the safe box (LR-U6).")
ed("LR234", R,
   "Reroll 1, Banish 1 and Hold 1; Skip has no counter.",
   "Reroll 1, Banish 1 and Hold 1; Skip has no charge counter and shows `+1 XP` (`run.card.tool_skip_xp`; exact rule C5 never pays less than 1; LR234).")
ed("LR-U17", R,
   "Keep the caption during the skippable reveal and the summary; never add Skip to the summary to explain it.",
   "Keep the caption during the skippable reveal. Its first sentence, `Skip the show any time.`, is shown only where the screen has Skip; the summary has no Skip, so it does not print that sentence, and Skip is never added to the summary to explain it (LR-U17; what the summary prints in its place is not yet settled). The cards on the first hand use the one card face of LR143, as UI58 draws it (LR-U17).")
ed("LR-U18", R,
   "from the behaviour card) crosswise to the carrier's strike",
   "from the behaviour card; drawn flat and placed by code together with the carrier, clear of its body: LR230, LR-U18) crosswise to the carrier's strike")
ed("LR-U18", R,
   "begins at its new, shadowed feet.",
   "begins at its new, shadowed feet. That beat is moment 6 of `UI86` on every shape; a frame with the copy still standing and no lane is the wrong beat (LR-U18).")
ed("LR-U18", R,
   "up to two lines at 12 pt or larger (36 px at 1179 px width).",
   "up to two lines at 12 pt or larger (36 px at 1179 px width). The ribbon is one kit part, 36 pt high on every shape whether its caption takes one line or two, laid by code with its words inside the safe box (LR-U18).")
ed("LR-U6", R,
   "at the bottom left, at least 48 x 48 pt (skippable from chest 1;",
   "at the bottom left inside the safe box, drawn 52 pt high and 2.3 to 2.5 times as wide (about 125 x 52 pt, LR-U6), touch rectangle at least 48 x 48 pt (skippable from chest 1;")
ed("LR-U22", R,
   "by `Your gold can buy MIGHT.` per `LR58`)",
   "by `Your gold can buy MIGHT.` per `LR58`, set on its own line beside the button and outside its plate, `run.defeat.first_buy_hint`, LR-U22)")

# ---------------------------------------------------------------- GAME-PLAN-exact-rules.md
ed("LR234", X,
   "multiplied by `skip_xp_share`, rounded down in the smallest XP unit.",
   "multiplied by `skip_xp_share`, rounded down in the smallest XP unit and never less than 1 (LR234).")

# ---------------------------------------------------------------- GAME-PLAN-text.md (notes columns and one note only)
ed("LR-U17", T,
   "| 361/12/2 | First chest opened |",
   "| 361/12/2 | First chest opened; the first sentence is shown only where the screen has Skip, which is the reveal (LR-U17) |")
ed("LR234", T,
   "Note on `run.teach.first_card_tools`: Skip has no counter; its helper shows the actual experience returned on a hand that can be skipped (exact rules C1, C5 and C6; fallback-only hands disable all tools).",
   "Note on `run.teach.first_card_tools`: Skip has no charge counter; it always shows the actual experience returned (`run.card.tool_skip_xp`), never less than `+1 XP`, on a hand that can be skipped (exact rules C1, C5 and C6; LR234; fallback-only hands disable all tools). On the first hand it reads `+1 XP`.")
ed("LR234", T,
   "| 86/11/1 | `skip_xp_share` of this level's experience |",
   "| 86/11/1 | `skip_xp_share` of this level's experience, rounded down and never less than 1 (exact rule C5); always shown with `Skip` (LR234) |")
ed("LR-U22", T,
   "| First defeat only, beside `UPGRADES`;",
   "| First defeat only, on its own line beside `UPGRADES` and outside the button's plate (LR-U22);")
ed("LR-U11", T,
   "| Visible back control on every menu screen except Title, which has no parent (exact rules I4) |",
   "| Visible back control on every menu screen except Title, which has no parent (exact rules I4); one Back plate, an arrow and this word, 52 pt high and at least 120 pt wide (LR-U11); not drawn on Main on touch shapes (LR124) |")

# ---------------------------------------------------------------- SPINE.md (the lead's L6, under LR110)
ed("L6", S,
   "| 8 | LA8 | Dawnreach Terrace (PP working name) |",
   "| 8 | LA8 | Highdawn Terrace (PP working name; Dawnreach Terrace until Nov 29, 2026, LR110; this line corrected Nov 30, 2026) |")

# ---------------------------------------------------------------- LEAD-RULINGS.md: pointers at the start of older cells only
def ptr(ruling, head, words):
    ed(ruling, L, head, head + words + " ")

ptr("LR-U5", "| LR109 | Upright phone: the row under a lord's bar | ",
    "(Read with LR-U5 of Nov 30, 2026: the px places here are laid again inside the upright safe box, x 48 to 1131 px, in the HUD layout file.)")
ptr("LR-U11", "| LR124 | Main menu, Back | ",
    "(Read with LR-U11 of Nov 30, 2026: where a Back is drawn it is one plate with an arrow and the word BACK.)")
ptr("LR-U1", "| LR125 | Every screen | ",
    "(Read with LR-U1, LR-U2, LR-U5 and LR-U10 of Nov 30, 2026: the crop window for upright pictures already painted, the shape test for computer and iPad, the safe box on every shape, and what is measured as a drawn box.)")
ptr("LR-U3", "| LR126 | Measured fog, lord flags and seal badges on the maps | ",
    "(Read with LR-U3 and LR-U16 of Nov 30, 2026: fog boxes are set by rule before the first score, and a tapped seal or flag is drawn at least 52 pt across.)")
ptr("LR-U20", "| LR127 | Outfitter tabs, catalogue order and two-moment proof | ",
    "(Read with LR-U20 of Nov 30, 2026: names at 16 pt and the achievement task at 14 pt in rooms that hold them.)")
ptr("LR-U4", "| LR128 | Import preview values, destructive Delete red and Pause Save state on UI34 | ",
    "(Read with LR-U4 of Nov 30, 2026: the destructive fill is `#CC2C16` with a white label, tested by hue and set by code.)")
ptr("LR-U5", "| LR140 | Upright phone boss bar | ",
    "(Read with LR-U5 of Nov 30, 2026: the px places here are laid again inside the upright safe box, x 48 to 1131 px, in the HUD layout file.)")
ptr("LR-U5", "| LR141 | Touch floor on phones and iPad | ",
    "(Read with LR-U5 and LR-U13 of Nov 30, 2026: the upright Pause box is inside the safe box, 987 to 1131 px by 180 to 324 px, and the other HUD places are laid again inside it; a picture whose only fault is a size stands as a look reference.)")
ptr("LR-U17", "| LR143 | Level-up card design | ",
    "(Read with LR-U17 of Nov 30, 2026: the same one face on the first-hand cards of UI85, on every shape.)")
ptr("LR-U6", "| LR144 | Skip cue | ",
    "(Read with LR-U6 of Nov 30, 2026: the Skip plate is drawn 52 pt high and 2.3 to 2.5 times as wide, one kit part laid by code.)")
ptr("LR-U5", "| LR147 | HUD on computer, iPad, sideways phone | ",
    "(Read with LR-U5 of Nov 30, 2026: no control, word or readout lies outside the safe box; the sideways Pause and rows are laid again inside x 59 to 793 pt, y 12 to 369 pt.)")

ALLOWED_PREFIX = "game-plan/"
FORBIDDEN = ("references/ROUND6-", "prompts/", "research/round6/")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", required=True)
    a = ap.parse_args()
    root = Path(a.root)
    applied = already = 0
    texts = {}
    for i, (ruling, file, old, new) in enumerate(E, 1):
        if not file.startswith(ALLOWED_PREFIX) or any(file.startswith(f) for f in FORBIDDEN):
            sys.exit(f"STOP edit {i}: {file} is not a file this script may edit")
        if file == L:
            if not (new.startswith(old) and old.startswith("| LR") and new[len(old):].startswith("(Read with ")):
                sys.exit(f"STOP edit {i}: in {file} only a pointer at the start of an older cell is allowed")
            num = int(old.split("|")[1].strip()[2:])
            if num >= 222:
                sys.exit(f"STOP edit {i}: LR{num} is not an older ruling")
        p = root / file
        if file not in texts:
            if not p.is_file():
                sys.exit(f"STOP edit {i}: file not found: {p}")
            texts[file] = p.read_text(encoding="utf-8")
        s = texts[file]
        short = old[:70].replace("\n", " ")
        if new in s:
            print(f"{i:02d} already applied | {ruling} | {file} | {short}")
            already += 1
            continue
        n = s.count(old)
        if n != 1:
            sys.exit(f"STOP edit {i}: old text found {n} times, not once, in {file}:\n{old}")
        texts[file] = s.replace(old, new)
        p.write_text(texts[file], encoding="utf-8")
        print(f"{i:02d} applied | {ruling} | {file} | {short}")
        applied += 1
    print(f"done: {applied} applied, {already} already applied, {len(E)} edits in all")

if __name__ == "__main__":
    main()
