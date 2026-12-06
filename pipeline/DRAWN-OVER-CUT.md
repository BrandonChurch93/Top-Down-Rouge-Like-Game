# What is drawn above its cut at the closer start

Made by `node pipeline/drawn-over-cut.mjs`; never by hand. Made Dec 6, 2026, 6:14 AM MT. Read from the tree of commit ebe45feb9a429af5d879d4f8982cd0c675acf792 (tree d01f2a86cc81c353ff029bbb73a707a4fc19a144). The level: LA1.1.

The lead's row of Dec 6, 2026, 5:18 AM MT: one row a kind of picture drawn in a ride, by the four windows: (a) drawn pixels over cut pixels at the start value of the field's view and at 1.00; (b) for how many seconds of the level the view is closer than the zoom at which the kind is drawn at 1.00; (c) the bytes on the card today and if cut so that it is drawn at no more than 1.00 at the start value.

## How to read a figure

- MEASURED: summed by the script from the files named under "What was read". No test holds a figure of this table: by the lead's rule a figure of a builder's own probe is STATED until a test holds it, so read MEASURED here as "summed by the script on this tree", and the sums themselves as held by `pipeline/tests/drawn-over-cut.test.mjs` on made-up packs.
- STATED: read by the data builder from the painter's line the row names. The script only holds that line to its words (it stops by name when the file no longer holds them); it does not run the painter.
- UNKNOWN: not read. Where a row's scale at the draw is UNKNOWN the figure is that of the part laid at its own size.
- Drawn over cut is of the PART: the window's px to one L at the zoom, times the scale the painter lays at, over the part's px to one L in the pack. Over 1.00 the picture is drawn larger than it was cut (it blurs); under 1.00 it is drawn smaller. The worst picture is the frame whose own pixels (its w and h beside its wL and hL, which carry the rounding of the cut) are drawn furthest over; frames under 24 px a side are left out of that, since one px of rounding is too large a share of them.

## The windows and the view (MEASURED)

| window | px | shown at 1.00, L | px to one L at 1.00 | px to one L at the start 0.75 |
|---|---|---|---|---|
| wide screen (`wide`) | 1920 x 1080 | 24.00 x 13.50 | 80.00 | 106.67 |
| iPad (`ipad`) | 2048 x 1536 | 20.78 x 15.59 | 98.53 | 131.38 |
| upright phone (`phoneUpright`) | 1179 x 2556 | 12.23 x 26.50 | 96.44 | 128.59 |
| sideways phone (`phoneSideways`) | 2556 x 1179 | 26.50 x 12.23 | 96.44 | 128.59 |

The packs: `public/assets/la1/pack.json` at 98.534446 px to one L (213,255,312 B of sheets, whole); `public/assets/common/pack.json` at 98.534446 (14,843,904 B). A part may carry a px to one L of its own (the rows below name it).

## The zoom's schedule in the level (MEASURED from the settings and the level's row; the rule STATED from the pinned lines)

- The field's value starts at 0.75. THE CLOCK'S FLOOR holds it for 20 s, then widens by the smooth step to 1.00 where the level's clock stands at 360 s (the level is 10 min, 600 s).
- A RING ENDS THE CLOSE VIEW: the level's first ring fight is "5:00 Giant S" (Giant Boar Raider), at 300 s of the level's clock; from the first tick of its warning the field's value is 1.00 to the level's end. That is before the floor is whole: the floor stands at 0.979 there.
- IT HANGS ON THE CROWD TOO, AND NOT ON THE CLOCK ALONE: the field goes toward the WIDER of the floor and the crowd's ask (the smoothed count of live enemies in the base rectangle: 20 or fewer ask the start value, 90 or more ask 1.00, the same step between). So every figure of seconds below is the MOST the clock allows; a crowd ends the close view sooner, and the table names the count at which it does. How large the crowd of LA1.1 is, second by second, is UNKNOWN here: no file this script reads holds it.
- The rate: the field's value moves no faster than 0.004 a second; the floor's steepest rise is 0.00110 a second, so the rate never holds the floor back. A crowd's ask can be held back by the rate; that is not summed here.
- The seconds are of the level's clock, which parks in a boss's warning and fight. A ring fight itself is shown wider than 1.00 (kit/addenda/033), so in a ring nothing is drawn larger than at 1.00.

## (a) Drawn pixels over cut pixels

Each cell: at the start 0.75 / at 1.00. The scale column is what the painter lays the picture at (STATED or UNKNOWN, as it says).

| kind | parts, px to one L | scale at the draw | wide screen | iPad | upright phone | sideways phone | worst picture (iPad, at the start) |
|---|---|---|---|---|---|---|---|
| the land's ground | 1 of `la1`, 98.534446 | STATED: 1 (its own size) | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `floor-la1/flowers_violet` 1.33 |
| the walls of a ring fight | 1 of `la1`, 98.527778 | STATED: 1 (its own size) | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `walls-la1/ring_blue_2` 1.33 |
| the land's walls | 1 of `la1`, 98.527778 | STATED: 1 (its own size) | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `walls-la1/corner_ur_foot` 1.33 |
| solids: the props that break | 1 of `la1`, 98.534446 | STATED: 1 (its own size) | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `props-la1/crate_break_1` 1.34 |
| solids: a boss's own (the pack's kind solid) | 1 of `la1`, 98.534446 | STATED: 1 (its own size) | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `body-la1-castellan-vane-pikes/rise-1` 1.34 |
| bodies: regulars and their tougher forms | 12 of `la1`, 98.534446 | STATED: 1 (its own size) | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `body-la1-rookery-gargoyle/death-3` 1.35 |
| bodies: elite forms | 4 of `la1`, 98.534446 | STATED: 1 (its own size) | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `body-la1-ogre-knight-elite/head-death-1` 1.36 |
| bodies: named elites | 2 of `la1`, 98.534446 | STATED: 1 (its own size) | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `body-la1-ironclad-captain/edge-death-4` 1.35 |
| bodies: giants | 3 of `la1`, 98.534446 | STATED: 1 (its own size) | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `body-la1-giant-gargoyle-hound/cutin-tell-1` 1.34 |
| bodies: bosses and the lord (the pack's form boss) | 7 of `la1`, 98.534446 | STATED: 1 (its own size) | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `body-la1-brigand-quarrelmaster/edge-hood-1` 1.35 |
| bodies: a carried part (the pack's form part) | 1 of `la1`, 98.534446 | STATED: 1 (its own size) | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `body-la1-warchief-standard/lie-1` 1.34 |
| items and pickups on the ground | 1 of `la1`, 98.534446 | STATED: 1 (its own size) | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `props-la1/gem_tier1` 1.35 |
| effects of the land | 1 of `la1`, 98.534446 | UNKNOWN: not read: shown at 1 | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `fx-keg/side-1` 1.35 |
| the knight | 1 of `common`, 131.379261 (cut for the closer start) | STATED: 1 (its own size) | 0.81 / 0.61 | 1.00 / 0.75 | 0.98 / 0.73 | 0.98 / 0.73 | `rider/edge-cape-3` 1.01 |
| the mount | 1 of `common`, 131.379261 (cut for the closer start) | STATED: 1 (its own size) | 0.81 / 0.61 | 1.00 / 0.75 | 0.98 / 0.73 | 0.98 / 0.73 | `mount-destrier/flash-frost-3-horse-gallop-2` 1.02 |
| bodies: the shadow under a body | 1 of `common`, 98.534446 | UNKNOWN: not read: shown at 1 | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `body-common/shadow` 1.33 |
| bodies: the ice over a frozen body | 1 of `common`, 98.534446 | UNKNOWN: not read: shown at 1 | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `body-ice/cluster-2` 1.34 |
| marks: the health mark under an enemy | 1 of `common`, 98.534446 | MEASURED from the settings, the rule STATED: 0.33 to 1.20 (`enemy_fodder_body_radius_L` 0.20 to `enemy_lord_body_radius_L` 0.72, over the part's unit `enemy_giant_body_radius_L` 0.6) | 0.36 to 1.30 / to 0.97 | 0.44 to 1.60 / to 1.20 | 0.44 to 1.57 / to 1.17 | 0.44 to 1.57 / to 1.17 | `ui-kit/health_rim` 1.61 |
| marks: the health mark under the knight | 1 of `common`, 98.534446 | MEASURED from the settings and the pack, the rule STATED: 0.46 (`contact_shadow_w_L` 0.75 L over the 1.640471 L of ui-kit/health_track) | 0.49 / 0.37 | 0.61 / 0.46 | 0.60 / 0.45 | 0.60 / 0.45 | `ui-kit/health_rim` 0.61 |
| marks: the numbers of a hit | 1 of `common`, 98.534446 | UNKNOWN: not read: shown at 1 | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `ui-kit/digit_1` 1.34 |
| effects | 20 of `common`, 98.534446 at the least | UNKNOWN: not read: shown at 1 | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | `fx-rings/tick` 1.35 |

## (b) Seconds of the level the view is closer than the zoom at which the kind is drawn at 1.00

Each cell: the zoom at which the kind is drawn at 1.00, then the most seconds of the level's clock the view is closer than that. MEASURED by the clock's floor and the first ring fight. CLOCK: the floor comes to that zoom then. RING: the level's first ring fight ends the close view before the floor comes there. ALWAYS: over its cut at 1.00 too (by more than one part in a thousand), so the level's whole length. "crowd N": the close view ends sooner once the crowd's smoothed count stands at N live enemies in the base rectangle; whether and when the level's crowd comes to N is UNKNOWN here. Where a row gives a least and a most scale, this is for the most.

| kind | wide screen | iPad | upright phone | sideways phone |
|---|---|---|---|---|
| the land's ground | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| the walls of a ring fight | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| the land's walls | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| solids: the props that break | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| solids: a boss's own (the pack's kind solid) | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| bodies: regulars and their tougher forms | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| bodies: elite forms | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| bodies: named elites | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| bodies: giants | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| bodies: bosses and the lord (the pack's form boss) | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| bodies: a carried part (the pack's form part) | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| items and pickups on the ground | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| effects of the land | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| the knight | 0.609: 0 s | 0.750: 0 s | 0.734: 0 s | 0.734: 0 s |
| the mount | 0.609: 0 s | 0.750: 0 s | 0.734: 0 s | 0.734: 0 s |
| bodies: the shadow under a body | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| bodies: the ice over a frozen body | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| marks: the health mark under an enemy | 0.974: 292 s, CLOCK; crowd 76 | 1.200: 600 s, ALWAYS | 1.175: 600 s, ALWAYS | 1.175: 600 s, ALWAYS |
| marks: the health mark under the knight | 0.371: 0 s | 0.457: 0 s | 0.447: 0 s | 0.447: 0 s |
| marks: the numbers of a hit | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |
| effects | 0.812: 130 s, CLOCK; crowd 43 | 1.000: 300 s, RING; crowd 90 | 0.979: 299 s, CLOCK; crowd 77 | 0.979: 299 s, CLOCK; crowd 77 |

## (c) Bytes on the card (width x height x 4)

- "Frames" is THE DATA BUILDER'S SUM, MEASURED: every frame's w x h x 4. "Sheets" is each sheet's width x height x 4 (MEASURED, the pack's own sizes) shared among the kinds by their frames' pixels on it (the data builder's sharing: a sheet holds margins and empty ground that belong to no kind).
- "If cut" is THE DATA BUILDER'S SUM: the bytes times the square of the worst window's drawn over cut at the start, part by part, where that is over 1.00; unchanged where it is not. It is no lay: how the frames pack into sheets after a cut (the margins, the sheet side of at most 4096 px, a part split over more sheets) is THE SHEETS BUILDER'S figure and is UNKNOWN in this table: what he gives stands in the data builder's report beside it.
- "If cut" asks nothing of the SOURCE. A part can be cut closer only where its source picture holds the pixels: the packer never scales a picture up. Whether a part's source holds them is not read here (the sources are the painters' and the sheets builder's): where it does not, the row's "if cut" is the size of a picture that would have to be painted anew, and what that costs is UNKNOWN.
- WHICH WINDOW DECIDES. One pack serves the four windows, so "no more than 1.00 at the start" is decided by the window with the most px to one L, iPad. A part at the pack's 98.534446 px to one L would grow, were one window alone to decide: wide screen by 1.172, iPad by 1.778, upright phone by 1.703, sideways phone by 1.703.
- THE LEDGER'S OWN LINES today (`pipeline/PICTURE-MEMORY.tsv`, quoted, not summed here): "danger line | 300 MB"; "level | LA1 | LA1.10 | 143.4 MB"; "peak | the base, the pictures marked over, the pictures marked asked, the kept bytes of the let-go files, the page's own textures and LA1 by its heaviest level LA1.10 | 298.4 MB | of 300 MB".
- "In LA1.1" counts of the land's pack what the level loads (`pipeline/art/LEVELS.tsv`: its base and the groups body-la1-boar-raider, body-la1-boar-raider-elite, body-la1-gargoyle-hound, body-la1-gargoyle-hound-elite, body-la1-giant-boar-raider, body-la1-ironclad-captain, body-la1-siege-breaker-ogre; 73,747,600 B by that file); the base pack is loaded whole in every ride.

| kind | frames | frames, B | sheets in LA1.1, B | sheets, the land whole, B | grows by | sheets in LA1.1 if cut, B | more in LA1.1 | sheets whole if cut, B | more, whole |
|---|---|---|---|---|---|---|---|---|---|
| the land's ground | 37 | 10,867,332 | 11,528,503 | 11,528,503 | 1.778 | 20,495,117 | 9.0 MB | 20,495,117 | 9.0 MB |
| the walls of a ring fight | 22 | 455,648 | 505,198 | 505,198 | 1.778 | 898,251 | 0.4 MB | 898,251 | 0.4 MB |
| the land's walls | 49 | 13,735,892 | 17,658,875 | 17,658,875 | 1.778 | 31,397,805 | 13.7 MB | 31,397,805 | 13.7 MB |
| solids: the props that break | 6 | 338,424 | 375,226 | 375,226 | 1.778 | 667,069 | 0.3 MB | 667,069 | 0.3 MB |
| solids: a boss's own (the pack's kind solid) | 7 | 122,992 | 136,367 | 136,367 | 1.778 | 242,430 | 0.1 MB | 242,430 | 0.1 MB |
| bodies: regulars and their tougher forms | 542 | 10,971,256 | 1,245,184 | 14,342,144 | 1.778 | 2,213,660 | 1.0 MB | 25,497,145 | 11.2 MB |
| bodies: elite forms | 575 | 23,511,732 | 13,385,728 | 28,016,640 | 1.778 | 23,796,850 | 10.4 MB | 49,807,360 | 21.8 MB |
| bodies: named elites | 252 | 15,700,588 | 8,552,448 | 18,710,528 | 1.778 | 15,204,352 | 6.7 MB | 33,263,161 | 14.6 MB |
| bodies: giants | 210 | 20,633,036 | 9,175,040 | 26,935,296 | 1.778 | 16,311,182 | 7.1 MB | 47,884,971 | 20.9 MB |
| bodies: bosses and the lord (the pack's form boss) | 700 | 76,467,552 | 10,649,600 | 93,577,216 | 1.778 | 18,932,622 | 8.3 MB | 166,359,495 | 72.8 MB |
| bodies: a carried part (the pack's form part) | 8 | 618,792 | 0 | 933,888 | 1.778 | 0 | 0.0 MB | 1,660,245 | 0.7 MB |
| items and pickups on the ground | 16 | 173,736 | 192,629 | 192,629 | 1.778 | 342,452 | 0.1 MB | 342,452 | 0.1 MB |
| effects of the land | 19 | 309,180 | 342,802 | 342,802 | 1.778 | 609,426 | 0.3 MB | 609,426 | 0.3 MB |
| the knight | 27 | 1,106,440 | 1,208,667 | 1,208,667 | 1.000 | 1,208,667 | 0.0 MB | 1,208,667 | 0.0 MB |
| the mount | 110 | 2,060,560 | 2,250,941 | 2,250,941 | 1.000 | 2,250,941 | 0.0 MB | 2,250,941 | 0.0 MB |
| bodies: the shadow under a body | 1 | 7,104 | 7,760 | 7,760 | 1.778 | 13,796 | 0.0 MB | 13,796 | 0.0 MB |
| bodies: the ice over a frozen body | 8 | 719,728 | 786,226 | 786,226 | 1.778 | 1,397,735 | 0.6 MB | 1,397,735 | 0.6 MB |
| marks: the health mark under an enemy | 3 | 47,240 | 51,605 | 51,605 | 2.560 | 132,108 | 0.1 MB | 132,108 | 0.1 MB |
| marks: the health mark under the knight | 3 | the same pictures as "marks: the health mark under an enemy": counted there | | | | | | | |
| marks: the numbers of a hit | 10 | 62,212 | 67,960 | 67,960 | 1.778 | 120,818 | 0.1 MB | 120,818 | 0.1 MB |
| effects | 77 | 9,585,144 | 10,470,744 | 10,470,744 | 1.699 | 17,786,381 | 7.3 MB | 17,786,381 | 7.3 MB |
| ALL ROWS | | 187,494,588 | 88,591,504 (88.6 MB) | 228,099,216 (228.1 MB) | | 154,021,662 (154.0 MB) | 65.4 MB | 402,035,372 (402.0 MB) | 173.9 MB |

### The land's heaviest level, LA1.10 (the level the ledger's peak counts; 143,385,744 B of the land's pack by `pipeline/art/LEVELS.tsv`)

| kind | sheets in LA1.10, B | if cut, B | more |
|---|---|---|---|
| the land's ground | 11,528,503 | 20,495,117 | 9.0 MB |
| the walls of a ring fight | 505,198 | 898,251 | 0.4 MB |
| the land's walls | 17,658,875 | 31,397,805 | 13.7 MB |
| solids: the props that break | 375,226 | 667,069 | 0.3 MB |
| solids: a boss's own (the pack's kind solid) | 136,367 | 242,430 | 0.1 MB |
| bodies: regulars and their tougher forms | 13,301,760 | 23,647,573 | 10.3 MB |
| bodies: elite forms | 23,248,896 | 41,331,371 | 18.1 MB |
| bodies: named elites | 18,710,528 | 33,263,161 | 14.6 MB |
| bodies: giants | 0 | 0 | 0.0 MB |
| bodies: bosses and the lord (the pack's form boss) | 56,451,072 | 100,357,461 | 43.9 MB |
| bodies: a carried part (the pack's form part) | 933,888 | 1,660,245 | 0.7 MB |
| items and pickups on the ground | 192,629 | 342,452 | 0.1 MB |
| effects of the land | 342,802 | 609,426 | 0.3 MB |
| the knight | 1,208,667 | 1,208,667 | 0.0 MB |
| the mount | 2,250,941 | 2,250,941 | 0.0 MB |
| bodies: the shadow under a body | 7,760 | 13,796 | 0.0 MB |
| bodies: the ice over a frozen body | 786,226 | 1,397,735 | 0.6 MB |
| marks: the health mark under an enemy | 51,605 | 132,108 | 0.1 MB |
| marks: the numbers of a hit | 67,960 | 120,818 | 0.1 MB |
| effects | 10,470,744 | 17,786,381 | 7.3 MB |
| ALL ROWS | 158,229,648 (158.2 MB) | 277,822,806 (277.8 MB) | 119.6 MB |

## (d) Can it stand in the window while the close view holds

The lead's column of Dec 6, 2026, 5:41 AM MT. No ride: each answer is summed from the made data by the lines named here (the rule STATED from the pinned lines, the sums MEASURED). "Can" is said of a PART and of the LAND: a pack is cut once for all its levels, so a part can where in at least one level of the land it comes while the view of that window is still closer than the part's cut.

- A RING ENDS THE CLOSE VIEW (kit/addenda/033-a-ring-ends-the-close-view.md l.17: "On the first tick of the warning of a level's first ring fight ... a giant's, a boss's and a lord's ring alike"). Every fight of a level is a ring fight, and from the warning of the first the view is at 1.00 or wider to the level's end. So a giant, a boss, the lord, what a boss carries, a boss's own solids and the wall of a ring come when the close view has ended, in every level and every window: NO. Nothing new comes by the waves in a warning or a fight (src/sim/director/index.ts l.1690).
- AN ELITE comes by its slot. The body of each slot: the plan's two tables (game-plan/ENEMIES-behaviours.md l.678 and l.686, made into `src/data/plan-tables/ENEMIES-behaviours.json`); the second of each slot: the view `eliteTimes` of the setting `elite_times_s`, src/data/views.json (game-plan/BALANCE.md l.927); a slot falls due on the tick the level's clock stands at its time and no sooner (src/sim/loop/sim.ts l.359); a slot due within 30 s before a fight waits for the fight's end (the setting `elite_clear_before_boss_s`, src/data/settings.json (game-plan/BALANCE.md l.928); src/sim/director/plan-of-level.ts l.580). An elite stands in the close view where its slot falls due before the view is at the part's cut.
- A REGULAR is in a level's waves from the level its roster row first meets it (`src/data/rosters.json`, `First met`; src/sim/director/plan-of-level.ts l.48), in its further picture from level 6 on where the pack holds one (the setting `tier2_from_level`, src/data/settings.json (game-plan/BALANCE.md l.958); src/world/sheets/levels.ts l.110). THE SECOND a regular first comes in a level was NOT READ (the minute plan, the lessons and the events are the director's): it is counted from the level's start, so "yes" for a regular is STATED.
- Everything else (the ground, the walls, the props, the pickups, the knight, the marks, the effects) is there from the level's start. Which effect a ride shows hangs on the weapons the player takes: not read.

### The levels of LA1 (the close view's end is for a part at the pack's 98.534446 px to one L laid at its own size)

| level | length | first ring fight | wide screen: closer for | iPad: closer for | upright phone: closer for | sideways phone: closer for | the elite slots: the body and the second (IN: it stands in the close view on iPad) |
|---|---|---|---|---|---|---|---|
| LA1.1 | 10 min | "5:00 Giant S" (Giant Boar Raider), 300 s | 130 s | 300 s | 299 s | 299 s | 1 Ironclad Captain 90 s IN; 2 Boar Raider 180 s IN; 3 Gargoyle Hound 375 s; 4 Boar Raider 450 s; 5 Gargoyle Hound 525 s |
| LA1.2 | 10 min | "5:00 Giant F" (Giant Gargoyle Hound), 300 s | 130 s | 300 s | 299 s | 299 s | 1 Houndmaster 90 s IN; 2 Boar Raider 180 s IN; 3 Ironclad Captain 375 s; 4 Ogre-Knight 450 s; 5 Brigand Crossbowman 525 s |
| LA1.3 | 10 min | "3:30 Breaker" (Siege-Breaker Ogre), 210 s | 130 s | 210 s | 210 s | 210 s | 1 Boar Raider 90 s IN; 2 Ironclad Captain 165 s IN; 3 Gargoyle Hound 300 s; 4 Houndmaster 375 s; 5 Brigand Crossbowman 510 s |
| LA1.4 | 10 min | "3:30 Marksman" (Brigand Quarrelmaster), 210 s | 130 s | 210 s | 210 s | 210 s | 1 Boar Raider 90 s IN; 2 Ironclad Captain 165 s IN; 3 Gargoyle Hound 300 s; 4 Houndmaster 375 s; 5 Brigand Crossbowman 510 s |
| LA1.5 | 10 min | "3:30 Bombardier" (Powder-Badger), 210 s | 130 s | 210 s | 210 s | 210 s | 1 Boar Raider 90 s IN; 2 Ironclad Captain 165 s IN; 3 Gargoyle Hound 300 s; 4 Houndmaster 375 s; 5 Brigand Crossbowman 510 s |
| LA1.6 | 10 min | "3:30 Runner" (Fox Plunder-Rider), 210 s | 130 s | 210 s | 210 s | 210 s | 1 Gargoyle Hound 90 s IN; 2 Houndmaster 165 s IN; 3 Brigand Crossbowman 300 s; 4 Ironclad Captain 375 s; 5 Ogre-Knight 510 s |
| LA1.7 | 10 min | "3:30 Skylord+" (Battlement Gargoyle), 210 s | 130 s | 210 s | 210 s | 210 s | 1 Gargoyle Hound 90 s IN; 2 Houndmaster 165 s IN; 3 Brigand Crossbowman 300 s; 4 Ironclad Captain 375 s; 5 Ogre-Knight 510 s |
| LA1.8 | 10 min | "3:30 Warlord" (Skull-Banner Warchief), 210 s | 130 s | 210 s | 210 s | 210 s | 1 Gargoyle Hound 90 s IN; 2 Houndmaster 165 s IN; 3 Brigand Crossbowman 300 s; 4 Ironclad Captain 375 s; 5 Ogre-Knight 510 s |
| LA1.9 | 10 min | "3:30 Bombardier+" (Powder-Badger), 210 s | 130 s | 210 s | 210 s | 210 s | 1 Gargoyle Hound 90 s IN; 2 Houndmaster 165 s IN; 3 Brigand Crossbowman 300 s; 4 Ironclad Captain 375 s; 5 Ogre-Knight 510 s |
| LA1.10 | 15 min | "5:00 Warlord+" (Skull-Banner Warchief), 300 s | 189 s | 300 s | 300 s | 300 s | 1 Ogre-Knight 120 s IN; 2 Ironclad Captain 240 s IN; 3 Boar Raider 450 s; 4 Houndmaster 720 s; 5 Gargoyle Hound 810 s |

### Kind by kind

Each cell: can the kind stand in that window while the view is closer than its cut, in at least one level of the land. "n of m": so many of its parts that are drawn over their cut at the start can. "at its cut": no part of the kind is drawn over 1.00 at the start there, so the question does not arise.

| kind | how it comes | wide screen | iPad | upright phone | sideways phone | the parts that cannot (iPad) |
|---|---|---|---|---|---|---|
| the land's ground | from the level's start | YES | YES | YES | YES |  |
| the walls of a ring fight | in a ring fight alone | NO | NO | NO | NO | `walls-la1` |
| the land's walls | from the level's start | YES | YES | YES | YES |  |
| solids: the props that break | from the level's start | YES | YES | YES | YES |  |
| solids: a boss's own (the pack's kind solid) | in a ring fight alone | NO | NO | NO | NO | `body-la1-castellan-vane-pikes` |
| bodies: regulars and their tougher forms | by the land's roster | YES | YES | YES | YES |  |
| bodies: elite forms | by the level's elite slots | 3 of 4 | 3 of 4 | 3 of 4 | 3 of 4 | `body-la1-brigand-crossbowman-elite` |
| bodies: named elites | by the level's elite slots | YES | YES | YES | YES |  |
| bodies: giants | in a ring fight alone | NO | NO | NO | NO | every one |
| bodies: bosses and the lord (the pack's form boss) | in a ring fight alone | NO | NO | NO | NO | every one |
| bodies: a carried part (the pack's form part) | in a ring fight alone | NO | NO | NO | NO | `body-la1-warchief-standard` |
| items and pickups on the ground | from the level's start | YES | YES | YES | YES |  |
| effects of the land | from the level's start | YES | YES | YES | YES |  |
| the knight | from the level's start | at its cut | at its cut | at its cut | at its cut |  |
| the mount | from the level's start | at its cut | at its cut | at its cut | at its cut |  |
| bodies: the shadow under a body | from the level's start | YES | YES | YES | YES |  |
| bodies: the ice over a frozen body | from the level's start | YES | YES | YES | YES |  |
| marks: the health mark under an enemy | from the level's start | YES | YES | YES | YES |  |
| marks: the numbers of a hit | from the level's start | YES | YES | YES | YES |  |
| effects | from the level's start | YES | YES | YES | YES |  |

### The bodies, part by part (iPad, the window that decides)

| kind | part | in the close view | the levels of the land in which it stands in the close view (an elite: with the second of its slot) |
|---|---|---|---|
| the walls of a ring fight | `walls-la1` | NO | none: it comes in a ring fight alone |
| solids: a boss's own (the pack's kind solid) | `body-la1-castellan-vane-pikes` | NO | none: it comes in a ring fight alone |
| bodies: regulars and their tougher forms | `body-la1-battering-rammer` | YES | 3 to 10 |
| bodies: regulars and their tougher forms | `body-la1-boar-raider` | YES | 1 to 10 |
| bodies: regulars and their tougher forms | `body-la1-brigand-crossbowman` | YES | 2 to 5 |
| bodies: regulars and their tougher forms | `body-la1-brigand-crossbowman-tougher` | YES | 6 to 10 |
| bodies: regulars and their tougher forms | `body-la1-camp-looter` | YES | 6 to 10 |
| bodies: regulars and their tougher forms | `body-la1-carrion-crow-swarm` | YES | 5 to 10 |
| bodies: regulars and their tougher forms | `body-la1-gargoyle-hound` | YES | 1 to 10 |
| bodies: regulars and their tougher forms | `body-la1-ogre-knight` | YES | 2 to 10 |
| bodies: regulars and their tougher forms | `body-la1-rookery-gargoyle` | YES | 4 to 10 |
| bodies: regulars and their tougher forms | `body-la1-siege-sapper` | YES | 3 to 10 |
| bodies: regulars and their tougher forms | `body-la1-warhorn-herald` | YES | 4 to 5 |
| bodies: regulars and their tougher forms | `body-la1-warhorn-herald-tougher` | YES | 6 to 10 |
| bodies: elite forms | `body-la1-boar-raider-elite` | YES | 1 (180 s), 2 (180 s), 3 (90 s), 4 (90 s), 5 (90 s) |
| bodies: elite forms | `body-la1-brigand-crossbowman-elite` | NO | none: its slots fall due at 525 s (level 2), 510 s (level 3), 510 s (level 4), 510 s (level 5), 300 s (level 6), 300 s (level 7), 300 s (level 8), 300 s (level 9) |
| bodies: elite forms | `body-la1-gargoyle-hound-elite` | YES | 6 (90 s), 7 (90 s), 8 (90 s), 9 (90 s) |
| bodies: elite forms | `body-la1-ogre-knight-elite` | YES | 10 (120 s) |
| bodies: named elites | `body-la1-houndmaster` | YES | 2 (90 s), 6 (165 s), 7 (165 s), 8 (165 s), 9 (165 s) |
| bodies: named elites | `body-la1-ironclad-captain` | YES | 1 (90 s), 3 (165 s), 4 (165 s), 5 (165 s), 10 (240 s) |
| bodies: giants | `body-la1-giant-battering-rammer` | NO | none: it comes in a ring fight alone |
| bodies: giants | `body-la1-giant-boar-raider` | NO | none: it comes in a ring fight alone |
| bodies: giants | `body-la1-giant-gargoyle-hound` | NO | none: it comes in a ring fight alone |
| bodies: bosses and the lord (the pack's form boss) | `body-la1-battlement-gargoyle` | NO | none: it comes in a ring fight alone |
| bodies: bosses and the lord (the pack's form boss) | `body-la1-brigand-quarrelmaster` | NO | none: it comes in a ring fight alone |
| bodies: bosses and the lord (the pack's form boss) | `body-la1-castellan-vane` | NO | none: it comes in a ring fight alone |
| bodies: bosses and the lord (the pack's form boss) | `body-la1-fox-plunder-rider` | NO | none: it comes in a ring fight alone |
| bodies: bosses and the lord (the pack's form boss) | `body-la1-powder-badger` | NO | none: it comes in a ring fight alone |
| bodies: bosses and the lord (the pack's form boss) | `body-la1-siege-breaker-ogre` | NO | none: it comes in a ring fight alone |
| bodies: bosses and the lord (the pack's form boss) | `body-la1-skull-banner-warchief` | NO | none: it comes in a ring fight alone |
| bodies: a carried part (the pack's form part) | `body-la1-warchief-standard` | NO | none: it comes in a ring fight alone |

### The bytes if only what can stand in the close view is cut for the start (THE DATA BUILDER'S SUMS, as in (c): no lay, and nothing asked of the sources)

| kind | more in LA1.10 (the peak), every part | more in LA1.10, only the parts that can | more in LA1.1, every part | more in LA1.1, only the parts that can | more, the land whole, only the parts that can |
|---|---|---|---|---|---|
| the land's ground | 9.0 MB | 9.0 MB | 9.0 MB | 9.0 MB | 9.0 MB |
| the walls of a ring fight | 0.4 MB | 0.0 MB | 0.4 MB | 0.0 MB | 0.0 MB |
| the land's walls | 13.7 MB | 13.7 MB | 13.7 MB | 13.7 MB | 13.7 MB |
| solids: the props that break | 0.3 MB | 0.3 MB | 0.3 MB | 0.3 MB | 0.3 MB |
| solids: a boss's own (the pack's kind solid) | 0.1 MB | 0.0 MB | 0.1 MB | 0.0 MB | 0.0 MB |
| bodies: regulars and their tougher forms | 10.3 MB | 10.3 MB | 1.0 MB | 1.0 MB | 11.2 MB |
| bodies: elite forms | 18.1 MB | 18.1 MB | 10.4 MB | 10.4 MB | 18.4 MB |
| bodies: named elites | 14.6 MB | 14.6 MB | 6.7 MB | 6.7 MB | 14.6 MB |
| bodies: giants | 0.0 MB | 0.0 MB | 7.1 MB | 0.0 MB | 0.0 MB |
| bodies: bosses and the lord (the pack's form boss) | 43.9 MB | 0.0 MB | 8.3 MB | 0.0 MB | 0.0 MB |
| bodies: a carried part (the pack's form part) | 0.7 MB | 0.0 MB | 0.0 MB | 0.0 MB | 0.0 MB |
| items and pickups on the ground | 0.1 MB | 0.1 MB | 0.1 MB | 0.1 MB | 0.1 MB |
| effects of the land | 0.3 MB | 0.3 MB | 0.3 MB | 0.3 MB | 0.3 MB |
| the knight | 0.0 MB | 0.0 MB | 0.0 MB | 0.0 MB | 0.0 MB |
| the mount | 0.0 MB | 0.0 MB | 0.0 MB | 0.0 MB | 0.0 MB |
| bodies: the shadow under a body | 0.0 MB | 0.0 MB | 0.0 MB | 0.0 MB | 0.0 MB |
| bodies: the ice over a frozen body | 0.6 MB | 0.6 MB | 0.6 MB | 0.6 MB | 0.6 MB |
| marks: the health mark under an enemy | 0.1 MB | 0.1 MB | 0.1 MB | 0.1 MB | 0.1 MB |
| marks: the numbers of a hit | 0.1 MB | 0.1 MB | 0.1 MB | 0.1 MB | 0.1 MB |
| effects | 7.3 MB | 7.3 MB | 7.3 MB | 7.3 MB | 7.3 MB |
| ALL ROWS | 119.6 MB | 74.5 MB | 65.4 MB | 49.5 MB | 75.6 MB (every part: 173.9 MB) |

- AT THE PEAK, LA1.10: 119.6 MB more if every part is cut for the start, 74.5 MB more if only the parts that can stand in the close view are; the 45.1 MB between them are the parts that cannot.
- "Only the parts that can" leaves at today's cut every part that cannot stand in the close view in any window, and cuts the others for the worst of the windows in which they can.
- The rows of the ground and the walls stand in these sums as in (c): whether their sources hold the pixels is not read here.

## (e) Only the regulars met in the first 300 s of each level, and "effects"

The lead's order of Dec 6, 2026, 6:06 AM MT: "the same sums if ONLY the regulars met in the first 300 s of each level and the common effects are cut at the closer view's size ... per level of land 1, with the megabytes the knight's own denser cut already took". The 300 s are the order's (`--first-s`), the kinds beside the regulars are named at the call (`--first-kinds`).

- WHO IS MET, AND WHEN: asked of the director's own code on this tree, loaded by the tree's vite and not copied (`src/sim/director/index.ts`: `rowsOfLevel`, `minutePlan`, `taughtBodies`, `eventBody`, `EVENT_KINDS`, `goldRunner`, `goldTimesS`; `src/sim/director/sweep.ts`: `sweepBody`; the settings `ev_<kind>_first_s`). A body is met at the start of the first row of the minute plan that holds it, at an event's first second (every outcome of the event's draw counted), or at a gold runner's time. These are the PLAN'S seconds: no ride; an event waits for its gap and its place, so it may come later than its first second, never sooner. MEASURED that the plan says so; STATED that a ride shows it then.
- NOT COUNTED: what a body bears (a Summoner's raise, a Splitter's children: bodies of the same land's regulars, met or not by this list), and an elite (section (d)).
- A pack is cut once for all its levels: THE PARTS CUT are those met in the first 300 s of ANY level of the land (11 of the 12 regular parts; not cut: `body-la1-warhorn-herald-tougher`). Each level pays for the cut parts it loads. "Only its own" is what the level would pay were the parts of its own first 300 s alone cut.
- The 300 s are taken as the order writes them. AFTER THE RING marks a body the plan first sends at or after the level's first ring fight, when the close view has ended (section (d)).
- The factor is that of (c): each part cut for the worst window. THE DATA BUILDER'S SUMS: no lay.

| level | the regulars met in its first 300 s (the second, and what brings it) | the land's pack in the level today, B | more, the cut parts it loads | more, only its own | more, effects | MORE IN ALL |
|---|---|---|---|---|---|---|
| LA1.1 | Boar Raider 0 s (the waves); Gargoyle Hound 60 s (the waves) | 73,747,600 | 1.0 MB | 1.0 MB | 7.3 MB | 8.3 MB |
| LA1.2 | Boar Raider 0 s (the waves); Ogre-Knight 60 s (the waves); Gargoyle Hound 120 s (the waves); Brigand Crossbowman 180 s (the waves) | 88,370,320 | 4.1 MB | 4.1 MB | 7.3 MB | 11.5 MB |
| LA1.3 | Boar Raider 0 s (the waves); Siege Sapper 60 s (the waves); Gargoyle Hound 120 s (the waves); Battering Rammer 180 s (the waves); Brigand Crossbowman 240 s (the waves, AFTER THE RING) | 108,887,184 | 6.4 MB | 4.0 MB | 7.3 MB | 13.7 MB |
| LA1.4 | Boar Raider 0 s (the waves); Warhorn Herald 60 s (the waves); Gargoyle Hound 120 s (the waves); Rookery Gargoyle 180 s (the waves); Brigand Crossbowman 240 s (the waves, AFTER THE RING) | 103,922,832 | 8.2 MB | 3.7 MB | 7.3 MB | 15.6 MB |
| LA1.5 | Boar Raider 0 s (the waves); Gargoyle Hound 60 s (the waves); Carrion Crow-Swarm 120 s (the Crow Sweep); Brigand Crossbowman 180 s (the waves); Siege Sapper 240 s (the waves, AFTER THE RING) | 109,839,504 | 8.6 MB | 2.6 MB | 7.3 MB | 15.9 MB |
| LA1.6 | Boar Raider 0 s (the waves); Gargoyle Hound 60 s (the waves); Carrion Crow-Swarm 120 s (the Crow Sweep); Camp Looter 135 s (the gold runner); Brigand Crossbowman 180 s (the waves); Siege Sapper 240 s (the waves, AFTER THE RING) | 111,985,808 | 9.2 MB | 3.2 MB | 7.3 MB | 16.5 MB |
| LA1.7 | Boar Raider 0 s (the waves); Gargoyle Hound 60 s (the waves); Carrion Crow-Swarm 120 s (the Crow Sweep); Camp Looter 135 s (the gold runner); Brigand Crossbowman 180 s (the waves); Siege Sapper 240 s (the waves, AFTER THE RING) | 115,639,440 | 9.2 MB | 3.2 MB | 7.3 MB | 16.5 MB |
| LA1.8 | Boar Raider 0 s (the waves); Gargoyle Hound 60 s (the waves); Carrion Crow-Swarm 120 s (the Crow Sweep); Camp Looter 135 s (the gold runner); Brigand Crossbowman 180 s (the waves); Siege Sapper 240 s (the waves, AFTER THE RING) | 110,445,712 | 9.2 MB | 3.2 MB | 7.3 MB | 16.5 MB |
| LA1.9 | Boar Raider 0 s (the waves); Gargoyle Hound 60 s (the waves); Carrion Crow-Swarm 120 s (the Crow Sweep); Camp Looter 135 s (the gold runner); Brigand Crossbowman 180 s (the waves); Siege Sapper 240 s (the waves, AFTER THE RING) | 116,016,272 | 9.2 MB | 3.2 MB | 7.3 MB | 16.5 MB |
| LA1.10 | Boar Raider 0 s (the waves); Gargoyle Hound 60 s (the waves); Carrion Crow-Swarm 120 s (the Crow Sweep); Brigand Crossbowman 180 s (the waves); Camp Looter 180 s (the gold runner); Ogre-Knight 240 s (the waves) | 143,385,744 | 9.2 MB | 5.1 MB | 7.3 MB | 16.5 MB |

The parts cut, with the levels that meet each in their first seconds and the sheet bytes each holds where it is loaded:

| part | px to one L | grows by | met in the first seconds of the levels | its share of the sheets, B (the most of any level) | more |
|---|---|---|---|---|---|
| `body-la1-battering-rammer` | 98.534446 | 1.778 | 3 | 2,260,992 | 1.8 MB |
| `body-la1-boar-raider` | 98.534446 | 1.778 | 1 to 10 | 565,248 | 0.4 MB |
| `body-la1-brigand-crossbowman` | 98.534446 | 1.778 | 2 to 5 | 1,040,384 | 0.8 MB |
| `body-la1-brigand-crossbowman-tougher` | 98.534446 | 1.778 | 6 to 10 | 966,656 | 0.8 MB |
| `body-la1-camp-looter` | 98.534446 | 1.778 | 6 to 10 | 884,736 | 0.7 MB |
| `body-la1-carrion-crow-swarm` | 98.534446 | 1.778 | 5 to 10 | 411,648 | 0.3 MB |
| `body-la1-gargoyle-hound` | 98.534446 | 1.778 | 1 to 10 | 679,936 | 0.5 MB |
| `body-la1-ogre-knight` | 98.534446 | 1.778 | 2, 10 | 3,031,040 | 2.4 MB |
| `body-la1-rookery-gargoyle` | 98.534446 | 1.778 | 4 | 811,008 | 0.6 MB |
| `body-la1-siege-sapper` | 98.534446 | 1.778 | 3, 5 to 9 | 610,304 | 0.5 MB |
| `body-la1-warhorn-herald` | 98.534446 | 1.778 | 4 | 1,597,440 | 1.2 MB |

### What the knight's own denser cut already took (this tree beside main 06f459f606e86668a4520d2e1f8d8023a53359e4)

Every part whose px to one L differs between the two trees' packs; its bytes are its share of the sheets it lies on (THE DATA BUILDER'S SUM), the pack's whole sheets are MEASURED from the two `pack.json`.

| pack | part | px to one L before | now | its share of the sheets before, B | now, B | more |
|---|---|---|---|---|---|---|
| `land` | THE PACK'S SHEETS WHOLE (no part's px to one L differs: what differs between the trees here is no denser cut) | | | 190,907,536 | 213,255,312 | 22.3 MB |
| `common` | `mount-destrier` | 98.534446 | 131.379261 | 1,258,115 | 2,250,941 | 1.0 MB |
| `common` | `rider` | 98.534446 | 131.379261 | 676,431 | 1,208,667 | 0.5 MB |
| `common` | THE PACK'S SHEETS WHOLE | | | 13,172,736 | 14,843,904 | 1.7 MB |

## Part by part (MEASURED)

| kind | part | px to one L | frames | frames, B | in LA1.1 | in LA1.10 | wide screen, start / 1.00 | iPad, start / 1.00 | upright phone, start / 1.00 | sideways phone, start / 1.00 | grows by if cut |
|---|---|---|---|---|---|---|---|---|---|---|---|
| the land's ground | `floor-la1` | 98.534446 | 37 | 10,867,332 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| the walls of a ring fight | `walls-la1` | 98.527778 | 22 | 455,648 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| the land's walls | `walls-la1` | 98.527778 | 49 | 13,735,892 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| solids: the props that break | `props-la1` | 98.534446 | 6 | 338,424 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| solids: a boss's own (the pack's kind solid) | `body-la1-castellan-vane-pikes` | 98.534446 | 7 | 122,992 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: regulars and their tougher forms | `body-la1-battering-rammer` | 98.534446 | 54 | 1,826,692 | no | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: regulars and their tougher forms | `body-la1-boar-raider` | 98.534446 | 46 | 432,344 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: regulars and their tougher forms | `body-la1-brigand-crossbowman` | 98.534446 | 46 | 774,928 | no | no | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: regulars and their tougher forms | `body-la1-brigand-crossbowman-tougher` | 98.534446 | 46 | 765,240 | no | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: regulars and their tougher forms | `body-la1-camp-looter` | 98.534446 | 46 | 675,296 | no | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: regulars and their tougher forms | `body-la1-carrion-crow-swarm` | 98.534446 | 32 | 314,240 | no | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: regulars and their tougher forms | `body-la1-gargoyle-hound` | 98.534446 | 46 | 467,996 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: regulars and their tougher forms | `body-la1-ogre-knight` | 98.534446 | 54 | 2,308,216 | no | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: regulars and their tougher forms | `body-la1-rookery-gargoyle` | 98.534446 | 46 | 601,388 | no | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: regulars and their tougher forms | `body-la1-siege-sapper` | 98.534446 | 34 | 487,116 | no | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: regulars and their tougher forms | `body-la1-warhorn-herald` | 98.534446 | 46 | 1,171,724 | no | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: regulars and their tougher forms | `body-la1-warhorn-herald-tougher` | 98.534446 | 46 | 1,146,076 | no | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: elite forms | `body-la1-boar-raider-elite` | 98.534446 | 171 | 6,839,956 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: elite forms | `body-la1-brigand-crossbowman-elite` | 98.534446 | 62 | 3,682,024 | no | no | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: elite forms | `body-la1-gargoyle-hound-elite` | 98.534446 | 171 | 4,697,824 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: elite forms | `body-la1-ogre-knight-elite` | 98.534446 | 171 | 8,291,928 | no | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: named elites | `body-la1-houndmaster` | 98.534446 | 126 | 8,751,300 | no | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: named elites | `body-la1-ironclad-captain` | 98.534446 | 126 | 6,949,288 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: giants | `body-la1-giant-battering-rammer` | 98.534446 | 70 | 8,103,580 | no | no | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: giants | `body-la1-giant-boar-raider` | 98.534446 | 66 | 7,206,404 | yes | no | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: giants | `body-la1-giant-gargoyle-hound` | 98.534446 | 74 | 5,323,052 | no | no | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: bosses and the lord (the pack's form boss) | `body-la1-battlement-gargoyle` | 98.534446 | 80 | 8,440,724 | no | no | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: bosses and the lord (the pack's form boss) | `body-la1-brigand-quarrelmaster` | 98.534446 | 46 | 3,550,288 | no | no | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: bosses and the lord (the pack's form boss) | `body-la1-castellan-vane` | 98.534446 | 186 | 28,155,956 | no | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: bosses and the lord (the pack's form boss) | `body-la1-fox-plunder-rider` | 98.534446 | 108 | 9,948,180 | no | no | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: bosses and the lord (the pack's form boss) | `body-la1-powder-badger` | 98.534446 | 90 | 8,238,920 | no | no | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: bosses and the lord (the pack's form boss) | `body-la1-siege-breaker-ogre` | 98.534446 | 106 | 8,450,668 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: bosses and the lord (the pack's form boss) | `body-la1-skull-banner-warchief` | 98.534446 | 84 | 9,682,816 | no | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: a carried part (the pack's form part) | `body-la1-warchief-standard` | 98.534446 | 8 | 618,792 | no | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| items and pickups on the ground | `props-la1` | 98.534446 | 16 | 173,736 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects of the land | `fx-keg` | 98.534446 | 19 | 309,180 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| the knight | `rider` (closer: `field_zoom_start`) | 131.379261 | 27 | 1,106,440 | yes | yes | 0.81 / 0.61 | 1.00 / 0.75 | 0.98 / 0.73 | 0.98 / 0.73 | 1.000 |
| the mount | `mount-destrier` (closer: `field_zoom_start`) | 131.379261 | 110 | 2,060,560 | yes | yes | 0.81 / 0.61 | 1.00 / 0.75 | 0.98 / 0.73 | 0.98 / 0.73 | 1.000 |
| bodies: the shadow under a body | `body-common` | 98.534446 | 1 | 7,104 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| bodies: the ice over a frozen body | `body-ice` | 98.534446 | 8 | 719,728 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| marks: the health mark under an enemy | `ui-kit` | 98.534446 | 3 | 47,240 | yes | yes | 1.30 / 0.97 | 1.60 / 1.20 | 1.57 / 1.17 | 1.57 / 1.17 | 2.560 |
| marks: the numbers of a hit | `ui-kit` | 98.534446 | 10 | 62,212 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-bell` | 98.534446 | 2 | 111,408 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-bulwark` | 98.534446 | 1 | 1,222,836 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-censer` | 98.534446 | 1 | 444,888 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-curse` | 98.534446 | 2 | 107,428 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-fireball` | 98.534446 | 3 | 802,528 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-flail` | 98.534446 | 2 | 29,416 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-frost` | 98.534446 | 12 | 1,054,056 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-greatsword` | 98.534446 | 9 | 1,223,588 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-horn` | 98.534446 | 4 | 1,740,736 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-knife` | 98.534446 | 1 | 1,960 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-lance` | 98.534446 | 3 | 83,652 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-longbow` | 98.534446 | 1 | 7,600 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-pulse` | 98.534446 | 5 | 242,952 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-quarrel` | 98.534446 | 1 | 1,764 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-rings` | 98.534446 | 8 | 737,940 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-rot` | 98.534446 | 4 | 355,540 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-steel` | 211.849059 | 13 | 974,856 | yes | yes | 0.50 / 0.38 | 0.62 / 0.47 | 0.61 / 0.46 | 0.61 / 0.46 | 1.000 |
| effects | `fx-stone` | 98.534446 | 2 | 20,604 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-sunder` | 98.534446 | 1 | 274,576 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |
| effects | `fx-trail` | 98.534446 | 2 | 146,816 | yes | yes | 1.08 / 0.81 | 1.33 / 1.00 | 1.31 / 0.98 | 1.31 / 0.98 | 1.778 |

## What is in a ride and in no row

- The pack `items`, the single pictures a screen places by name (a weapon, a relic on a card): 56 pictures, 36,341,620 B as textures were every one loaded (MEASURED, public/assets/items/pack.json; which of them a ride holds is the ledger's, pipeline/PICTURE-MEMORY.tsv). They are laid in points of the screen by the screens, not in L: kit/addenda/031-the-fields-view-starts-closer.md l.42 keeps them at the same device pixels at every zoom, so the closer start draws them no larger, and (b) is 0 s. Drawn over cut is their size in points times the window's px to a point over the picture's px: UNKNOWN here (no file this script reads holds the size in points of each place).
- The pack `ui`, the kit's pieces (the HUD, the cards, the plates): 233 pictures, 158,396,204 B as textures were every one loaded (MEASURED, public/assets/ui/pack.json; which of them a ride holds is the ledger's, pipeline/PICTURE-MEMORY.tsv). They are laid in points of the screen by the screens, not in L: kit/addenda/031-the-fields-view-starts-closer.md l.42 keeps them at the same device pixels at every zoom, so the closer start draws them no larger, and (b) is 0 s. Drawn over cut is their size in points times the window's px to a point over the picture's px: UNKNOWN here (no file this script reads holds the size in points of each place).
- The danger marks, the rings and the lines of the ground: drawn by code as shapes (src/world/marks/, `sink.add`), no picture and no cut: they are as sharp at every zoom (STATED, read in src/world/marks/paint.ts; not pinned).
- The flash of a hit body made at the draw, and the words the page makes itself: textures no pack holds (pipeline/PICTURE-MEMORY.tsv counts them). Not in this table.

## How each kind is laid (the painter's line each row is pinned to)

| kind | scale | line | what it says |
|---|---|---|---|
| the land's ground | STATED: 1 (its own size) | src/world/floors/layout.ts l.58 | the base tile is laid a tile wide and tall; the paving, the flowers and the other pieces at their own wL and hL (the same file) |
| the walls of a ring fight | STATED: 1 (its own size) | src/world/floors/look.ts l.317 | the wall of a ring fight (RING_WALL names the frames the pack calls ring_): the stakes, the banners, the gates and the broken pieces, risen at a fight's warning and laid by src/world/floors/ring-wall.ts at their own wL and hL (a stake is cut from its foot as it rises) |
| the land's walls | STATED: 1 (its own size) | src/world/floors/walls.ts l.406 | a piece of a wall is laid at its own wL and hL; a run laid along a wall is stretched along its length alone (the same file), which this table does not count |
| solids: the props that break | STATED: 1 (its own size) | src/world/floors/things.ts l.104 | a thing of the ground is laid at its own size (the scale of lay is 1 where none is handed) |
| solids: a boss's own (the pack's kind solid) | STATED: 1 (its own size) | src/world/floors/solids.ts l.97 | laid at its own wL; its height falls as it gives way |
| bodies: regulars and their tougher forms | STATED: 1 (its own size) | src/world/bodies/regular.ts l.246 | a body is laid at the state's radius over the plan's: 1 where the state holds the plan's radius |
| bodies: elite forms | STATED: 1 (its own size) | src/world/bodies/big/elite.ts l.294 | a body is laid at the state's radius over the plan's: 1 where the state holds the plan's radius |
| bodies: named elites | STATED: 1 (its own size) | src/world/bodies/big/painter.ts l.57 | the painters of src/world/bodies/big (painter.ts, elite.ts, layered.ts, standard.ts) each hold this line; which of them lays a given body was not read |
| bodies: giants | STATED: 1 (its own size) | src/world/bodies/big/painter.ts l.57 | the painters of src/world/bodies/big each hold this line; which of them lays a given body was not read |
| bodies: bosses and the lord (the pack's form boss) | STATED: 1 (its own size) | src/world/bodies/big/painter.ts l.57 | the painters of src/world/bodies/big each hold this line; which of them lays a given body was not read; a ring fight is shown wider than 1.00 (kit/addenda/033), where a body is drawn smaller than this table says |
| bodies: a carried part (the pack's form part) | STATED: 1 (its own size) | src/world/bodies/big/standard.ts l.322 | laid at the state's radius over the plan's |
| items and pickups on the ground | STATED: 1 (its own size) | src/world/floors/things.ts l.104 | a thing of the ground is laid at its own size |
| effects of the land | UNKNOWN: not read: shown at 1 | src/world/effects/kegs.ts l.401 | a keg is laid at the size the state gives it; its sparks, puffs and splinters are scaled by the painter (the same file). The scales were not read one by one: the figure is at the part's own size |
| the knight | STATED: 1 (its own size) | src/world/rider/index.ts l.907 | a piece of the knight is laid at its own wL and hL (w is the share of a turn's squash, 1 when he rides level) |
| the mount | STATED: 1 (its own size) | src/world/rider/index.ts l.907 | a piece of the mount is laid at its own wL and hL |
| bodies: the shadow under a body | UNKNOWN: not read: shown at 1 | src/world/bodies/regular.ts l.262 | laid at a share of its size that each body's look gives; the shares were not read: the figure is at the part's own size. A soft picture with no hard line |
| bodies: the ice over a frozen body | UNKNOWN: not read: shown at 1 | src/world/bodies/ice.ts l.194 | fitted to the body under it; the fit was not read: the figure is at the part's own size |
| marks: the health mark under an enemy | MEASURED from the settings, the rule STATED: 0.33 to 1.20 (`enemy_fodder_body_radius_L` 0.20 to `enemy_lord_body_radius_L` 0.72, over the part's unit `enemy_giant_body_radius_L` 0.6) | src/world/marks/field.ts l.149 | laid at the body's radius over the part's unit; which bodies carry the mark was not read, so the row gives the least and the most of the plan's body radii |
| marks: the health mark under the knight | MEASURED from the settings and the pack, the rule STATED: 0.46 (`contact_shadow_w_L` 0.75 L over the 1.640471 L of ui-kit/health_track) | src/scenes/level/mount-bar.ts l.77 | laid as wide as the knight's shadow: the setting over the track's own width |
| marks: the numbers of a hit | UNKNOWN: not read: shown at 1 | src/world/marks/field.ts l.121 | laid at the number's em, which has a floor in points of the screen; the em was not read: the figure is at the part's own size |
| effects | UNKNOWN: not read: shown at 1 | src/world/effects/steel.ts l.435 | each effect's painter scales its pieces itself (this line of the big death's spray: the body's radius over the part's unit, over 1 for a body larger than the unit). The painters' scales were not read one by one: the figure is at the part's own size, which the pack cuts for the largest use its manifest names |

## What was read (every setting by its name, every rule by its line)

| what | how | where | it reads | why |
|---|---|---|---|---|
| area | the setting `view_area_L2` | src/data/settings.json (game-plan/BALANCE-feel.md l.443) | 324.0 | the ground a window shows at 1.00 (game-plan/BALANCE-feel.md, section 1, The screen in L): every window shows this much |
| min_aspect | the setting `view_min_aspect` | src/data/settings.json (game-plan/BALANCE-feel.md l.444) | 0.42 | the narrowest shape the rule holds a window to (the same section) |
| max_aspect | the setting `view_max_aspect` | src/data/settings.json (game-plan/BALANCE-feel.md l.445) | 2.35 | the widest shape the rule holds a window to (the same section) |
| zoom_start | the setting `field_zoom_start` | src/data/settings.json (kit/addenda/035-the-start-value-is-three-quarters.md l.11) | 0.75 | kit/addenda/035: the value the field's view starts a level at |
| hold_s | the setting `field_zoom_hold_s` | src/data/settings.json (kit/addenda/031-the-fields-view-starts-closer.md l.12) | 20 s | kit/addenda/031: the clock's floor keeps the start value this long |
| full_share | the setting `field_zoom_full_share` | src/data/settings.json (kit/addenda/031-the-fields-view-starts-closer.md l.13) | 0.60 | kit/addenda/031: the clock's floor is 1.00 at this share of the level's length |
| crowd_lo | the setting `field_zoom_crowd_lo` | src/data/settings.json (kit/addenda/031-the-fields-view-starts-closer.md l.14) | 20 | kit/addenda/031: this many live enemies in the base rectangle or fewer ask the start value |
| crowd_hi | the setting `field_zoom_crowd_hi` | src/data/settings.json (kit/addenda/031-the-fields-view-starts-closer.md l.15) | 90 | kit/addenda/031: this many or more ask 1.00 |
| rate_per_s | the setting `field_zoom_rate_per_s` | src/data/settings.json (kit/addenda/031-the-fields-view-starts-closer.md l.17) | 0.004 | kit/addenda/031: the field's value moves no faster than this |
| view_width | a line held to its words | src/core/window.ts l.48 | `let widthL = Math.sqrt(rule.areaL2 * clamped);` | the window rule: the width in L of the area at the held aspect |
| view_px | a line held to its words | src/core/window.ts l.52 | `return { widthL, heightL, pxPerL: width / widthL };` | the window rule: px to one L at 1.00 are the window's width over its width in L |
| zoom_shown | a line held to its words | src/sim/contract/state.ts l.137 | `return { x: 0, y: 0, w: view.w * zoom, h: view.h * zoom, zoom, base: baseOf(` | the rectangle shown is the base's sides times the zoom: px to one L at a zoom are those at 1.00 over the zoom |
| zoom_step | a line held to its words | src/sim/rider/field-zoom.ts l.70 | `return start + (ZOOM_NONE - start) * (share * share * (3 - (share + share)));` | the smooth step from the start value to 1.00 |
| zoom_full | a line held to its words | src/sim/rider/field-zoom.ts l.100 | `const full = data.number(FULL_SHARE) * data.level(state.meta.start.level).lengthS;` | the floor is whole at the share of the level's own length |
| zoom_floor | a line held to its words | src/sim/rider/field-zoom.ts l.101 | `const floor = widened(start, shareOf(state.clock.wave * step, hold, full));` | the clock's floor rides the wave clock from the hold to the full |
| zoom_crowd | a line held to its words | src/sim/rider/field-zoom.ts l.106 | `const crowded = widened(start, shareOf(crowd, data.number(CROWD_LO), data.number(CROWD_HI)));` | the crowd's ask: the same step between the two counts |
| zoom_wider | a line held to its words | src/sim/rider/field-zoom.ts l.108 | `const to = Math.max(floor, crowded);` | the field goes toward the wider of the two |
| zoom_ring | a line held to its words | kit/addenda/033-a-ring-ends-the-close-view.md l.17 | `On the first tick of the warning of a level's first ring fight` | a ring ends the close view: from the warning of the level's first ring fight the field's value is 1.00 |
| clock_parks | a line held to its words | game-plan/ENEMIES-bosses.md l.57 | `The waves stop spawning at the first frame of the warning, and the level clock parks.` | the warning begins where the level's clock stands at the fight's time, and the clock parks there |
| hud_points | a line held to its words | kit/addenda/031-the-fields-view-starts-closer.md l.42 | `The HUD, the edge markers and every size set in points keep their device pixels at every zoom` | what is laid in points is the same at every zoom of the field |
| further_from | the setting `tier2_from_level` | src/data/settings.json (game-plan/BALANCE.md l.958) | 6 | the level a land's regulars take their tougher picture from |
| clear_before | the setting `elite_clear_before_boss_s` | src/data/settings.json (game-plan/BALANCE.md l.928) | 30 | no elite comes this many seconds before a fight: a slot that falls due then waits for the fight to end |
| elite_times | the view `eliteTimes` of the setting `elite_times_s` | src/data/views.json (game-plan/BALANCE.md l.927) | two-boss: 90, 180, 375, 450, 525; three-boss: 90, 165, 300, 375, 510; level 10: 120, 240, 450, 720, 810 | the second of the level's clock each elite slot falls due, by the level's number (the view of src/data/views.json of the setting it names) |
| ring_alike | a line held to its words | kit/addenda/033-a-ring-ends-the-close-view.md l.17 | `a giant's, a boss's and a lord's ring alike` | every fight of a level is a ring fight: a giant, a boss, a lord and what belongs to them stand in a ring alone, and the first of them ends the close view |
| slot_due | a line held to its words | src/sim/loop/sim.ts l.359 | `if (at === wave) due.elites.push(slot);` | an elite slot falls due on the tick the level's clock stands at its time, and no sooner |
| slot_clear | a line held to its words | src/sim/director/plan-of-level.ts l.580 | `return level.fights.some((f) => waveS > f.atS - before && waveS < f.atS + after);` | the clear time about a fight: a slot due inside it does not arrive there |
| slot_letters | a line held to its words | game-plan/ENEMIES-behaviours.md l.678 | `| Level | Slot 1 | Slot 2 | Slot 3 | Slot 4 | Slot 5 |` | the plan's table of the letter of each elite slot by the level (Body per clock slot); the script finds the made table by this line's own cells |
| slot_bodies | a line held to its words | game-plan/ENEMIES-behaviours.md l.686 | `| Land | E1, named | E2, named | A, Swarmer | B, Flanker | C, Heavy Shieldbearer | D, Skirmisher |` | the plan's table of the body of each letter by the land; found by this line's own cells |
| roster_met | a line held to its words | src/sim/director/plan-of-level.ts l.48 | `if (!role || !hpClass || met === undefined || met > level.level) continue;` | a regular is in a level's waves from the level its roster row first meets it |
| further_picture | a line held to its words | src/world/sheets/levels.ts l.110 | `const regular = at.level >= settingNumber(TOUGHER_FROM) ? TOUGHER : FIRST;` | from the level of the tougher tier a regular is shown in its further picture where the pack holds one |
| queue_stands | a line held to its words | src/sim/director/index.ts l.1690 | `During a boss warning and a fight the spawn queue stands` | nothing new comes by the waves in a warning or a fight |
| the windows | the list `windows` | config/showcase.json | wide 1920 x 1080, ipad 2048 x 1536, phoneUpright 1179 x 2556, phoneSideways 2556 x 1179 | the four judged windows |
| the level | the land's level, its `Length` and its `fights` | src/data/levels.json | LA1.1: 10 min; first fight "5:00 Giant S" | the level of the seconds |
| the kinds | 24 rows | pipeline/drawn-over-cut.where.tsv | | a row names a pack's parts, its frames, the painter's line and the scale that line gives |

