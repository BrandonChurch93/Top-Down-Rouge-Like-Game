# The Bolt's lit stretch (Board C5), and Brandon's overlap picture after his rule on marks

Project Planner (lead). Written 2:38 PM MT, Mon Nov 30, 2026 (clock read). PROPOSAL of the lead throughout, under Brandon's words of about 12:30 AM MT, Nov 30, 2026: "any decisions that come up? Let's go with your best recommendation. Just make sure you actually think it through and make the right decision. Remember the easiest fastest option isn't always the best." Adds BD7 and BD8 to `RULING-BOARDS-2.md` to `-5.md`. Changes point 3 of M1 (`MARKS-ORDER-ref-chat.md`) in one clause. Orders one board (`ORDER-7-builder.md`, Part B).

## BD7. The Bolt's lit stretch carries a dark surround (way W1), on every land and in every palette

What was asked (BD6, `RULING-BOARDS-4.md`): on the three pale lands the lit stretch stood only 5 to 9 L* over the faint stretch, so the tip, which carries the Bolt's clock, was soft. Three ways were painted: W0 as it was; W1 a 2 px dark surround round the lit stretch; W2 a near-white core (#FFF0F4) a third of the beam wide.

Seen by me, every cell at one to one (`lead/g23/look_c5/`, strips cut under the viewer's limit), the half-size board whole in three strips, and the quarter cells of LA4, LA5 and LA8.

MEASURED by the builder (`honest_paint_5/boardC5_table.csv`; the step is the L* jump the eye crosses at the tip on the track's middle line):

| Land | W0 step | W1 step (half size) | W2 step |
|---|---|---|---|
| LA4 | 5.09 | 70.14 (38.40) | 25.38 |
| LA5 | 8.43 | 70.14 (39.30) | 28.72 |
| LA8 | 8.70 | 70.14 (39.23) | 28.99 |
| LA1 | 15.64 | 70.14 (41.43) | 35.93 |
| LA2 | 27.84 | 70.14 (44.53) | 48.13 |
| LA6 | 29.54 | 70.14 (45.34) | 49.83 |

By the rule written before the board (a step of at least 12 L* on each of the six lands): W0 fails on LA4, LA5 and LA8. W1 and W2 pass at both sizes.

By eye, at both sizes: I find the tip at once in W1 and in W2 on all six lands, at half way and at both quarters. W2 is the sleeker in a still picture. W1 is the sturdier. On finding the tip my eye does not separate them, and the rule's own tie-break is W1. Two measured facts point the same way, and I rule on them rather than on the tie-break alone.

1. Contrast at the tip, measured the way the plan measures marks (`GAME-PLAN-settings.md`, Section 3: WCAG contrast ratio, held to 3:1 for a mark's parts, XAG 102). Computed by me from the builder's zone means (so these are ratios of means, not of single pixels):

| Land | W0 lit against faint | W2 core against faint | W1 lit against surround | W1 surround against faint |
|---|---|---|---|---|
| LA4 | 1.17 | 2.05 | 9.67 | 8.28 |
| LA5 | 1.30 | 2.28 | 9.67 | 7.46 |
| LA8 | 1.31 | 2.30 | 9.67 | 7.39 |
| LA1 | 1.64 | 2.89 | 9.67 | 5.89 |
| LA2 | 2.51 | 4.42 | 9.67 | 3.85 |
| LA6 | 2.67 | 4.70 | 9.67 | 3.62 |

W2 passed my 12 L* line and still sits under 3:1 on four of the six lands, the three pale ones among them. W1 is over 3:1 everywhere. On a phone in daylight the 2:1 line is the one that goes first.

2. The palettes. The game has three (`danger_mark_palette`: `default`, `red_green`, `blue_yellow`). W1 uses each palette's own rim and bright colours, whose contrast the plan has measured: 9.66, 13.37 and 13.93 to 1 (my own arithmetic gives the same three numbers). W2 needs a fifth colour in each palette, and there is no room for one: pure white stands 1.94 to 1 over the default bright colour (#FF9EB5) and only 1.34 to 1 over the bright colours of the other two (#A6E9FF, #FFD6C2). A pale core cannot do its work for a player who has switched palette.

And the kit's own rule: Section 3 holds a mark readable on any floor only "if both opaque layers (outer rim and bright motion) remain adjacent". The cone's travelling arc has its dark neighbour. The Bolt's lit stretch was the one bright moving part painted without it (M1 point 3: "no dark edge"). The plan said the same of the palest land in plain words: "pale snow require the same dark red border, not a white-only warning" (`ENEMIES-behaviours.md`, LA5).

Practice (search excerpts read, pages not opened in full): a shot warned by a thin bright line along its path is common: [TV Tropes, Crosshair Aware](https://tvtropes.org/pmwiki/pmwiki.php/Main/CrosshairAware) (Touhou's lasers announced by a thin white beam; Mass Effect's snipers), [Enter the Gungeon wiki, Sniper Shell](https://enterthegungeon.fandom.com/wiki/Sniper_Shell_(Exit_the_Gungeon)) (a red sight that flashes white before the shot), [Nuclear Throne wiki, Sniper](https://nuclear-throne.fandom.com/wiki/Sniper). Those lines are drawn over dark floors. Dusk Knight has three pale lands of eight, which is why white alone does not carry here. The Bolt keeps the line along the path (BD1); only how the lit part is made to stand out is settled here.

**Ruled.**
- The lit stretch of a Bolt's track carries a dark surround in the palette's rim colour, on both sides and round the tip, as wide as the surround of the cone's travelling arc (2 px on the boards at 80 px per L; it scales as that one does). It is laid over the faint stretch and under the lit one. The faint stretch has none. One way for all eight lands and all three palettes. Setting: `bolt_lit_surround = on` (not a player's option).
- M1 point 3 is changed in one clause: the track is "in the paint's pale colour, no dark edge" becomes "in the paint's pale colour; the lit stretch has the 2 px dark surround of BD7, the faint stretch has no dark edge".
- W0 and W2 are closed.

What W1 costs, said plainly, and why I take it:
- In a still picture the lit stretch reads as a small outlined pill inside the band (the builder's first ugly, and I see it too), most at one quarter.
- The closed end lies under the shooter's body in the game. The boards show a cross there, not a body.
- The surround is 2 px against the band's 6 px rim, so the band stays the heavier outline.
- It moves. A thin-outlined bar that grows along a track is a filling gauge.
- No reading of it is harmful: the band's rim is still the outermost line, and leaving the band is right whatever the pill is taken for.

For the build's first looks (added to the checks of `RULING-MARKS-WHO.md`, MW9):
- In motion, on a phone, is the outlined stretch read as the clock. If players take it for a second attack: first thin the two side lines to 1 px and keep 2 px round the tip; if that is not enough, keep the surround round the tip only.
- Shatter Shards (LA5) have no shooter's body over the closed end, and up to two sets of three lines. Look at that moment first.

## The faint stretch, now that the tip no longer leans on it

- STATED by the builder: at half size the faint stretch is hard to see on LA2 and LA6 in every way.
- Seen by me: Board C4's first frame and its raised cells, reduced by an exact 2 x 2 average (`look_c5/c4_first_frame_half.png`, `c4_raised_half.png`). At the first frame, at half size: seen at once on LA1, LA4, LA5 and LA8; weak on LA2, LA3 and LA7 even at BD6's raised strengths; weak on LA6. The L* number does not predict it: the pale lands read only +6.2 to +7.1 over the wash and are seen; the dark lands read +8 to +11 and are weak, because their floors' own pattern is as strong as the stripe.
- The phones are the first screens of this game, so half size is where the track has to be seen.
- With W1 the tip has its own step, so the reason for keeping the faint stretch low on the dark lands (leave room between faint and lit) is gone.
- Ordered: Board C6 (`ORDER-7-builder.md`, Part B): a ladder of strengths on LA1, LA2, LA3, LA6 and LA7, first frame and half way, W1, at one to one and at half size.
- How I will judge it, written now: for each land, the lowest strength of the ladder at which the builder's eye and mine both find the track at once at half size at the first frame. If 0.50 passes on every land and nowhere reads as the lit stretch, one number (`bolt_track_ghost_strength` = 0.50 for all eight lands) is ruled in place of the table, because a table tuned on one crop of each land is the weaker tool on floors that change inside a land. Until then BD6's table stands.

## BD8. Brandon's picture "when attacks overlap", after his rule of Nov 30 on which attacks get a mark

His rule (`RULING-MARKS-WHO.md`, MW1): a regular's close swing and a regular's shot have no ground mark. What that does to the reading scenes (MEASURED, `honest_paint_5/overlap3_lead/key.csv` and `marks.csv`):

| Scene | Land | Marks | Allowed at once there | A moment from the game |
|---|---|---|---|---|
| S1 | LA1 | 5: disk, lane, bolt line, two small cones | 2, and 1 more in a set-piece | no: a stress test |
| S2 | LA8 | 4: lane, disk, bolt line, cone; the rider stands clear | 4 | yes, if the cone and the bolt are an elite's |
| S3 | LA6 | 3: disk, small cone, lane | 3 | yes, if the cone is an elite's |
| S4 | LA2 | 3: two lanes, bolt line | 2, and 1 more in a set-piece | only in a set-piece |

- The readings stand as tests of the paint: an elite Swarmer's cut has the cone's shape, and an elite's or a boss's bolt has the line.
- The picture leads with S3, the one scene that is an ordinary moment of the game with the rider in danger, at phone size and at computer size. S1 follows at phone size, labelled as a stress test, because it is where the chosen paint is at its heaviest and where the readers were least agreed (reading 3, S1, both sizes together: whole outlines easiest 14 of 24 and hardest 6 of 24; one outline easiest 3 of 24 and hardest 17 of 24. S3: whole outlines easiest 21 of 24; one outline hardest 23 of 24). Leaving S1 out would hide the weak place.
- The pictures are reading 3's own paintings (1c and way 3), without the readers' letters and number strip. The Bolt in S1 is as the readers saw it (W0, before BD7); the picture's subject is the outlines.
- Order: `ORDER-7-builder.md`, Part A.

## Added 4:57 PM MT, Mon Nov 30 (clock read)

- STATED by the builder, on picture (b)'s foot: reading 2's "whole outlines called easiest 19 of 24" is way 1 alone (whole outlines before the "c" change); reading 3's 35 of 48 is the chosen paint, 1c. The picture's foot says "Whole outlines" for reading 2 and "Whole outlines as chosen" for reading 3 for that reason.
- Picture (b) after its two foot changes (`honest_paint_5/brandon_overlap_paint.jpg`, 1318 x 2120, written 4:54 PM MT): the foot opened by me at one to one, taken. MEASURED by the builder: everything above the foot is unchanged to the pixel against the file I read at 3:53 PM MT.
- Board C6 is ruled in `RULING-BOARDS-7.md` (BD9).
