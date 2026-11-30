# The lead's rulings on the kit and on the controls (Nov 30, 2026, about 1:15 AM MT)

Written by Project Planner. Each is a PROPOSAL made for Brandon under his words of Nov 30, 2026, about 12:30 AM MT ("any decisions that come up? Let's go with your best recommendation. Just make sure you actually think it through and make the right decision") and is his to change. Labels: MEASURED, STATED, UNKNOWN, PROPOSAL.

These rows are the lead's own. Final numbers: LR238 to LR247 (placeholders `LR-K1` to `LR-K10` in helper files; `LR-K10` is the row of the gap rulings G1 to G20). Bodies rows start at LR248. (Corrected Nov 30, RULINGS-3 I14.)

Evidence read for these rulings:
- The kit order: `kit_parts_lister/KIT-PARTS.md` (68 parts, 27 kit pictures, 14 icon pictures).
- The compose tool: `compose_tool/` and `screen_compose_pilot/notes.md`, section Job 2. MEASURED by me: I opened `out/levelup_upright_phone.png` and `out/pause_upright_phone.png`; both read as the painted game with every size right.
- Competitors on their phone versions: `competitor_buttons_measurer/notes_controls.md` and crops `ctl_*.jpg`. MEASURED by me: I opened the crops for Back, the pop-up X, the joystick, the Evolve bubble, the locked avatars and the Stage Selection list.
- [Apple, Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars): "People know that the standard Back button lets them retrace their steps through a hierarchy of information, and the standard Close button closes a modal view." and "Prefer the standard symbols for each, and don't use a text label that says Back or Close." and "Elements that let people return to the previous document and show or hide a sidebar appear at the far leading edge, followed by the view title." and "If you create a custom version of either, make sure it still looks the same, behaves as people expect, and matches the rest of your interface, and ensure you consistently implement it throughout your app or game."
- [Xbox Accessibility Guideline 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101): "PC/VR: Font size should equal or exceed: 18 px at 1080p".
- iPad insets, STATED (search excerpts): 24 pt top and 20 pt bottom on iPads with a home indicator ([1440px, safe area](https://1440px.com/safe-area/); [Use Your Loaf, iPad 2021](https://useyourloaf.com/blog/ipad-2021-screen-sizes/)); 32 pt top and 20 pt bottom ([Modaal](https://docs.modaal.dev/articles/screen-design-constraints)); 32 pt top and 25 pt bottom on iPadOS 26 ([RMApps](https://rmapps.io/tools/device-sizes/)).

## LR-K1 (LR238). The kit: what is painted, how it is cut, how it is sized

1. Screens are composed by code from painted blank parts (LR231). The order is `KIT-PARTS.md`, adopted with the changes below.
2. A border is painted hollow. The field inside it (`floor.iron`, `floor.parchment`) is painted once as a whole plain picture and cropped by code. A panel's darker edge is an inner shadow made by code.
3. No grained surface is stretched. A plate is scaled whole to its height, its end caps keep their shape, and its centre is cropped from the painted plain run (or repeated from a run at least as long as the widest use). A centre is never stretched more than 10%. Why: MEASURED by the pilot, a stretched gold centre smears into streaks and a tiled short strip shows a repeat.
4. Paint size: about 6 px per pt of the largest drawn size, never under 180 px on the short side. Code measures each piece after the cut and sets its slice lines from the piece.
5. Key colour: magenta `#FF00FF` for iron, gold, parchment and cyan pieces; green `#00FF00` for red, crimson and orange-red pieces. The reference chat may use another flat colour where its own cut tool is proved on it, and says so in the record. After the cut no pixel of a piece lies in the key's hue band (a fringe test by code): the danger colour is reserved (STATED `references/SHEETS-PLAN.md` line 183) and no pink edge may reach a screen.
6. Acceptance, by code, before a piece joins the kit: the background corners are one colour; the pieces found equal the pieces asked for; each plain run is at least the length asked; mirror halves match; a reading check finds no text. LR229 holds: two tries the same way at most, then the method changes (the best piece is kept and its centre rebuilt from the floor).
7. Icons. Evolved (18) and fused (6) icons: the Round 4 cut-outs stand. Base weapons (18) and relics (12): cut first from the passed Round 3 sheets (`WE1 Icons` to `WE5 Icons`, `PA1`, `PA2`); only an icon whose cut fails the fringe test is painted again, as an edit with the passed sheet handed in, so a passed look does not drift (Brandon, Nov 27, 2026: reference photos before approval for "the weapons"). The 82 small icons and 9 medals as listed.
8. Not painted: the touch ring and knob (LR-K8), so picture K25 is dropped. Added: K28, one plain gold-leaf field painted edge to edge like the floors (LR-K9).
9. What stays painted art and is only placed: as `KIT-PARTS.md` section 4. Fog is its own layer, white on black, so code reads brightness as the see-through amount.

## LR-K2 (LR239). States are made by code; what is painted as a pair

1. Painted as two pieces because shape or material differs: tab and chip (unselected, selected), toggle track (off, on), the four map nodes, pips (filled, empty), section strips and badges (iron, gold).
2. Made by code from the one painted piece: pressed, disabled, locked, focused, selected glow, the dim layer. Start values, in `compose_tool/styles.json`: pressed is the piece moved down 1 pt and darkened 12% with its glow off; disabled is the piece with its colour taken down and darkened, its label still at least 3 to 1 against the plate; locked is disabled plus the padlock icon.
3. Focus ring: a gold line 3 pt wide with a dark line 1 pt wide outside it, drawn 3 pt outside the metal edge. Two tones give it 3 to 1 against any ground ([WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)). LR223's sizes stay the metal edge.
4. Dim layer behind a panel: black at 60% with a blur of 3 pt. The cost of the blur on a phone is a `build check` (LR235).
5. No state is told by colour alone ([WCAG 1.4.1](https://www.w3.org/WAI/WCAG21/Understanding/use-of-color)): a toggle moves its knob and sets the word On or Off beside the pill; a selected tab is gold-faced and its label darkens; a locked thing carries the padlock.
6. How a press feels (dip, scale, timing, sound) is a `build check`. No painted pressed plate is ordered. Why: the generator cannot hold an outline between two pictures (LR229 (5)), so a painted pressed plate would jump against its normal plate; a press is read in motion, which only the running game shows.

## LR-K3 (LR240). Sizes the plan did not give (adds to LR223)

Touch shapes, in pt. Each control's touch rectangle is at least 48 by 48 and no two overlap (LR223).
1. Toggle: track drawn 60 by 32 (iPad 64 by 34), knob 28. The whole row, at least 52 high, is the touch rectangle: a tap anywhere on the row flips it.
2. Slider: groove drawn 8 high, knob 28. The touch rectangle is the groove's length by 48 high; a tap on it moves the knob there. The value is shown in numbers at the row's end.
3. Stepper (left arrow, value, right arrow): plate drawn 40 high (iPad 44) and 150 to 220 wide; each arrow's touch rectangle 48 by 48. Why a stepper: it is the one choice control that works alike with a thumb, a mouse and a controller's left and right; MEASURED, Vampire Survivors uses left and right gold arrows on its Music Selection row.
4. Small button inside a row, banner or card: drawn 40 high, touch 48 high, at least 64 wide, label at least 15 pt. Never a screen's main or second action: those are LR223's 56 and 52. This adds one kind to LR223 (2)'s list of controls that may be drawn smaller than their touch rectangle.
5. Icon box: Pause, gear and Back are drawn 48 by 48, the same as their touch rectangle. Close and info on a panel are drawn 40 by 40 with a 48 by 48 touch rectangle (LR223 (2)).
6. Chip: drawn 32 high (iPad 36), touch 48 high, at least 56 wide.
7. Text box: at least 52 high.
8. Scroll bar: one look on every list that scrolls, run screens too: a dark track and a gold thumb, no arrow caps; 6 wide on phones, 8 on the iPad. On touch it shows the place only; the list is dragged. Why: MEASURED, Vampire Survivors' Stage Selection list has a dark track about 5 pt wide with a small gold handle and no caps; Survivor.io draws none.
9. Level-up tools (Reroll, Hold, Banish, Skip) and the chest's Redraw and Skip are second actions: iron plates 52 high. The cards are the main action. On the upright phone the four tools stand two by two (MEASURED by the pilot: four at 120 pt need 504 pt against 353 pt of room).

## LR-K4 (LR241). The computer and the iPad: design boxes and sizes

1. Computer: laid out at 1 px per pt on 1920 by 1080 (STATED `BALANCE-feel.md` section 1: "1920x1080 @1x", 80.0 px per L and 80.0 pt per L). Every LR223 and LR-K3 number is multiplied by 1.40 (1080 over 768, the iPad's layout at the computer's height) and rounded: main button 78 px high and at least 168 wide; second button, tab and tapped row 73; small button 56; Pause and Back 67 by 67; gaps 11. Smallest text 18 px (Xbox guideline 101, quoted above); a button's label at least 21 px. There is no touch rectangle test on the computer. The computer's Pause keeps its top right corner from the plan's table (x 1834 to 1901, from y 61) and is square.
2. iPad: design box x 10 to 1014, y 32 to 743 pt of 1024 by 768 (the largest insets any page states: 32 top, 25 bottom; the device has no side inset, and 10 pt is the side margin LR147's Pause already keeps). LR147's iPad Pause (x 966 to 1014, y 37 to 85 pt) lies inside it and stands.
3. Phones: the design boxes of the second-pass decisions stand (upright x 16 to 377, y 60 to 818; sideways x 59 to 793, y 12 to 369). Sideways Pause: x 745 to 793, y 12 to 60.
4. On every shape the build reads the device's insets at run time; the boxes are what a reference picture and a layout file use.
5. Capital height: at least 7.5 pt (22.5 px at 3 px per pt), the tool's reading of LR125's "about 23 px". MEASURED by the pilot from the font files: at 11 pt Noto Sans gives 7.85 pt and passes, Vollkorn gives 7.44 pt and misses. So text under 12 pt is Noto Sans (LR232 already gives small text to Noto Sans).
6. The tool tests sizes as "this size or more" (LR223: a larger size in a plan table stands) and lists every control drawn at other than the standard size, as a note and not a miss.

## LR-K5 (LR242). Back and Close (replaces draft 11 of the screens drafts)

1. A view that replaces the whole screen has a header bar, and goes back with one control: the icon box with a left arrow at the left end of the header bar, inside the design box. No word. Drawn 48 by 48 pt on touch shapes, 67 by 67 px on the computer. It is the same on every such screen of every shape.
2. A panel (a view drawn over its dimmed parent) that asks no question closes with one control: the icon box with an X at the panel's top right corner. No word.
3. A prompt that asks a question (Buy, Refund, Delete save, Abandon, Restart, Leave, Banish, Import) has two worded buttons and neither an arrow nor an X.
4. No view draws two of these. Title draws none. The Main menu draws none on touch shapes (LR124).
5. Escape, controller B and Android Back take the routes of exact rules I4, unchanged. On the computer the key legend names the key with the word from `menu.common.back`; that key and a new `menu.common.close` (`CLOSE`, PROPOSAL) are also the controls' names for a screen reader.
Why:
- STATED, exact rules I4: "Escape, controller B, the visible Back arrow and Android Back use the same route". The plan's own word is arrow.
- STATED, Apple (quoted above): the standard symbols, no text label that says Back or Close; Back at the far leading edge; Close for a modal view; one consistent form through the whole game.
- MEASURED on competitors: Vampire Survivors has a red button with the word BACK at the top right, 61 by 31 pt on a phone, which is under every touch floor, so its size is not copied. Survivor.io has no Back on its pages (a bottom bar) and closes pop-ups with a white X on a tab at the panel's top right, the same on three panels. Both put the way out at the top.
- Room: on the upright phone a header is 361 pt wide inside the box. An arrow box, a coin pill of about 90 pt and two gaps leave about 207 pt for the title, which holds a land's name at 22 pt; a worded plate of 104 pt or more leaves about 151 pt, which does not (PROPOSAL arithmetic; the tool measures the real widths).
- Round 6 drew a worded plate on some screens and an arrow box on others (STATED, faults_screens_b). One form ends that.
The case against: Vampire Survivors, one of the two baselines, uses the word. A player who knows it will still know a left arrow at the top left; it is the form every phone uses. If Brandon wants the word, the change is one line in the layout library.

## LR-K6 (LR243). How a locked thing explains itself

1. A locked thing is drawn darkened with the padlock and can still be selected.
2. Where the screen has a detail area for the selected thing (Store, Outfitter, Loadout, Stable, Codex, Upgrades, the Land view's level panel, the World Map's land tip), the lock line of LR122 (target, reason, place) is shown there, in place of the price or the action. Nothing pops up.
3. Where the screen has none (a locked row of the Main menu, and any later case), selecting the locked thing opens the `tooltip` part: a small dark plate whose pointer faces the thing, inside the design box, above the thing on touch shapes where there is room so the finger does not cover it. It does not dim the screen and has no button. It closes on the next tap, or by Back, Escape or B (I4: the deepest open detail closes first). With a mouse it also shows on hover; with a controller, on focus.
Corrected by F3 (`RULINGS-3.md`), Nov 30, 2026: points 2 and 3 first named lands on the World Map and levels on the Land view as screens without a detail area; both have one (STATED `SCREENS-menus.md` lines 480, 497 and 559), so their lock line is shown there.
4. No centred lock panel and no hanging plaque: the looks of UI80-3_m4 and of the computer's chained plaque are retired. One part, one look, every shape.
Why: STATED, a [Steam forum answer](https://steamcommunity.com/app/1794680/discussions/0/596264060842935690/) on Vampire Survivors: "When you click on a locked character, it should say below whats needed to unlock them."; STATED, [Vampire Survivors wiki, Character](https://vampire.survivors.wiki/w/Character): "Characters that are locked have their selection icon entirely colored blue-gray". MEASURED on Survivor.io (crops): locked avatars are darkened with a padlock over each and a fixed detail strip sits under the grid; an unbought Evolve node opens a bubble pointing at the node. Neither stops the player with a centred panel.

## LR-K7 (LR244). Tabs and the Settings group picker

1. A tab is 52 pt high on every touch shape (LR223). The Store's upright fixture (`SCREENS-menus.md` line 541, 115 by 48) becomes 115 by 52: tab rows at y 116 and y 176, preview y 236 to 408 (its 172 pt of height kept), stock y 416 to 682. The 8 pt comes from the stock list, which scrolls.
2. A tab's label is always a word, at least 15 pt, on one or two lines inside the 52 pt. An icon is added only where the word and the icon both fit; the tool measures it.
3. Every group is in view at once; no row of tabs scrolls sideways. The Settings groups use the `tab` part on every shape: three by two on the upright phone (as the Store has), one row of six on the sideways phone, a rail on the iPad and the computer. The iPad's painted square tiles are retired; no extra part is ordered.
Why: MEASURED on Survivor.io, the selected bottom tab is yellow with icon and word and the others are dark with an icon only; its "Avatar | Frame" strip is words only. A hidden tab is a setting a player never finds (PROPOSAL by reasoning).

## LR-K8 (LR245). The touch stick is drawn by code

1. Ring: a pale cream line 3 pt wide at about 65% with a dark line 1 pt wide outside it at about 35%, the inside black at 10%. Diameters 116, 145 and 174 pt (STATED `BALANCE-feel.md` section 5).
2. Knob: a dark iron disc at about 75% with a pale cream rim 2 pt wide, 40% of the ring's diameter (46, 58 and 70 pt).
3. No red (the danger colour is reserved) and no gold. Nothing is painted for it.
4. How strong it should be and how it moves is a `build check`.
Why: MEASURED on a Survivor.io store picture: a thin white ring 129 pt across, stroke about 3 pt, about 65% opaque, with a dark knob 45 pt across and a pale rim to 64 pt. The Round 6 pictures show a flat red see-through disc, which is the danger colour's family. A painted iron and gold ring would lie over the field at the thumb; a thin two-tone line reads on the palest and the darkest floor and hides the least.

## LR-K9 (LR246). Words are set in the typeface, the big ones too

1. Every word and number on a screen is set by code in the faces of LR232, including LEVEL UP, TREASURE, EVOLUTION, VICTORY, DEFEAT and PAUSED.
2. Big gold words wear the three-layer treatment of the pilot (dark base, colour ramp, light top edge). A painted gold-leaf field (K28) is tried once as the fill of those letters on the first composed screens; the lead keeps whichever reads better by eye.
3. The game's own title lettering stays painted art and stays Brandon's to choose.
Why: STATED LR229 (5): words and numbers are code. A painted word cannot be resized, respelled or put in another language. MEASURED by me on the pilot's boards: PAUSED in Vollkorn Bold reads as the painted word.
