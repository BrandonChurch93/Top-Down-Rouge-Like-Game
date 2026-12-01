# The look review: composed screens against the references

Project Planner, Mon Nov 30, 2026. Started 8:41 PM MT; this file first written 9:07 PM MT.
Labels: MEASURED (seen or measured by me, pictures opened), STATED (written in a named file), UNKNOWN, PROPOSAL (mine), HIS (Brandon's words).

## Why this exists

HIS (Nov 28, about 5:20 PM MT): "Then we can regenerate any of these screens that needs to change so we get finalize views of whatever everything is actually going to look like."
HIS (Nov 28, about 5:42 PM MT): "I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually."
HIS (Nov 30, about 12:30 AM MT): "Remember the easiest fastest option isn't always the best. We really need to think what's going to give the user the funnest best experience and the highest quality."
STATED (`game-plan/LEAD-RULINGS.md`, LR232): "A title is set at the size that matches the painted capital height".

The composed screens pass the G2 checks (floors, fit, touch, frames). Passing those is not looking like the references he approved.

## What I saw (MEASURED: side by side at one scale, reference left or top, composed right or bottom; opened 8:41 to 9:06 PM MT)

Sheets under `/tmp/lead_view/ban/` and `/tmp/lead_view/look/` (scratch; the recipe is `/tmp/lead_view/look/sbs.py`):

| Sheet | Screen, shape | What the reference has that the composed screen lacks |
| --- | --- | --- |
| `ban/up_whole.png`, `up_t2_whole.png` | Level up, upright, `hand_standard` against `UI58-3_m1 take 2` | Crest on the title; counter in a gold-rimmed pill; build strip of two rows of six slots about 42 pt in an iron panel (composed: one row of twelve 24 pt slots); cards with a framed dark picture tile, tag pills on the top edge, a big bold name, a material pill, large pips, bold stat lines |
| `ban/up_m4_whole.png` | Level up, upright, `hand_fallback_only` against `UI58-3_m4` | Large framed picture tile, `Supplies` pill on the top edge, name about 36 pt; composed cards are mostly empty parchment with 88 pt gaps above and below |
| `ban/ipad_whole.png` | Level up, iPad, against `UI58-2_m1` | Counter pill chained to the plate; strip in an iron panel, slots large; card with the picture tile at the left of the name, bold lines; tools large with icons; composed crest is twice the reference's and pale |
| `ban/side_whole.png` | Level up, sideways, against `UI58-4_m1 take 2` | Reference: banner, strip panel with `Weapons` and `Relics` rows, three row cards, tools in a bottom row. Composed: one band, three tall cards, tools on a right rail (the writer's logged PROPOSAL: painted rows hold no third badge at real type sizes; LR9 says three wide rows; not yet ruled) |
| `ban/pc_whole.png` | Level up, computer, against `UI58-1_m1` | Strip small and dim; cards without picture tiles; weak name and stat hierarchy |
| `ban/chest_m5.png` | Chest summary, upright, against Round 5 `UI22-3_m5` | Crest and divider on TREASURE; three tall cards (picture tile, name on an iron ribbon, parchment foot) two and one; the open chest large. Composed: three plain dark rows, more stat lines than painted (the plan's lines: kept), chest placeholder small |
| `look/main_saved.png` | Main menu, upright, against `UI68-3_m1_c take 4` | Resume card with a gold face and dark ink; LEVEL SELECT in gold; icons on STABLE and CODEX; words on every button about twice the composed size |
| `look/store_weapons.png` | Store, upright, against `UI75-3_m1` | Header plate with crest, centred title and divider; preview with the name under the medallion; section head as a pill centred on a rule; price on the BUY button; composed title at the left, no crest |
| `look/victory.png` | Victory, upright, against the Round 5 picture | Three stat plates with icons; GOLD strip; coin on every gold row; damage rows in plates; button words about 30 to 35 pt (composed 19 and 17) |
| `look/loadout_a.png` | Loadout, upright, against `UI73-3_m1 take 2` | Centred title with ornaments; mounts as a grid of portrait tiles; starters as four tall tiles; RIDE OUT about 75 pt high with a word about 40 pt. Composed: rows, a drill-in mount row, a 56 pt button with a 19 pt word |
| `look/land_open.png` | Land view, upright, against `UI71-3_m1_c` | Header plate with crest and centred land name; LEVEL 4 about 36 pt; section heads in gold capitals between rules; START about 70 pt high with a word about 44 pt. Composed: small words, a void in the panel |
| `look/title.png` | Title, upright, against `UI67-3_m1_c` | RIDE about 82 pt high, 330 wide, word about 45 pt. Composed: 56 pt high, word 19 pt |
| `look/kit_vs_ref_h.png` | Kit pieces at the reference's height | At equal height the kit's gold button, iron button and header plate are close to the painted ones: thinner rim, flatter face (no hammered amber, no darker edge). The crest's leaves are fatter and paler than the painted sprigs; the seal has no star (KG7) |

## Causes (PROPOSAL of Project Planner)

- S, sizes. The type scale and the button heights came from the plan's rooms (`SCREENS-menus.md` line 515; text file rooms) and from one painted screen (the pilot's Pause: `button` 19). STATED in `dk/shapes.py` lines 99 to 115. They were not measured on the other references. Painted: a button's word has capitals about 0.36 to 0.50 of the plate's height; composed 0.23 (19 pt word, capitals 12.8, on 56). Competitor, MEASURED by `competitor_buttons_measurer` (`notes.md` lines 35, 45): Vampire Survivors START, capitals 17 pt on a plate 49 pt high on the phone (0.35) and 24 on 65 on the iPad (0.37).
- A, arrangement. A writer's brief asked that a composed screen `lose nothing the player needs that the painted one had` (`g2/WRITER.md`). That is a floor for content, not a target for look. Writers fitted content under the floors and did not rebuild the reference's design.
- K, kit. Moderate: face richness of the gold plate, rim thickness, crest style, the seal's star, icons that do not exist yet (hourglass, level star, horse, book).
- Mine: LR332 (6) L4 (header title at the left, no crest) and the `display` and crest sizes were ruled without the references open beside them.

## The standard (PROPOSAL of Project Planner; ruled as G2R-13 in `RULINGS-G2.md` when the measures are in)

1. The target of a composed screen is its reference's design at Text size 100% on each shape: what stands where, what is large and what is small, the trim.
2. A composed screen departs from its reference only for one of four reasons, each written in the screen's notes with its reason: R, a ruling says so (named); F, a floor cannot be held otherwise (type, touch, contrast, design box; the measure is shown); C, the painting shows content the plan corrects (the plan's content, the painting's look); K, the kit lacks the piece (logged as a kit gap; the nearest piece stands until it is filled).
3. Sizes come from the references by role (LR232's rule for titles, applied to every role), one size per role per shape, never under the floors.
4. Proof: for every moment that has a reference on a shape, one sheet with the reference and the composed picture side by side at one scale. A reviewer who did not write the screen lists every difference and its reason letter, or writes MATCH. The lead opens the sheets before a screen passes.
5. A screen passes G2 when it passes the checks and the look review, both.

## Order of work

1. Measure the references by role on four shapes (three fresh measurers). Kit pieces against reference crops at equal height (one fresh helper).
2. Rule the look scale and the shared parts (title banner, header, buttons, card faces, strip, section heads, stat plates) for the library builder.
3. Level up first, as the model, with its writer.
4. Then each family: writer rebuilds to its reference, makes the sheets; a fresh reviewer per family; the lead opens the sheets.
5. Kit redraw list to the reference chat.
