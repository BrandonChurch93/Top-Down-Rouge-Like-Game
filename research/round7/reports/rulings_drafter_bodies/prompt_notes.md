# Method paragraphs for the next prompt to the reference chat: bodies

From `rulings_drafter_bodies`, Nov 30, 2026. Each paragraph says what the reference chat does differently, with the ruling it comes from. The Round 6 prompt is not edited. All of this is Project Planner's PROPOSAL.

## Veterans are made by code (LR-B19, LR-B1)
Do not send a veteran to the generator as an edit of the whole figure. Eleven of the fourteen second takes redrew the body when asked to add one part.
1. Start from the untouched Round 5 veteran cut-out. Widen the canvas on the side the part needs. Change no pixel of the old body.
2. Get the part alone. Cut it from the Round 6 take that drew it best, after lining that take up with the old body. Where no take has a usable part, ask the generator for the part only, on a plain ground, with the Round 5 veteran passed in for light and material.
3. Before laying it, prove the size: lay a flat shape of the card's size on the untouched veteran and run `veteran_check_v2.py PLAIN DUMMY --frame ROUND5_VETERAN`. Lay the real part at a size whose dummy reads 0.045 or more.
4. Lay the part under the body where it rises from behind it (spikes, shards, chimneys, halo, horn). A head that replaces a head is handled as in the next section.
5. Run `veteran_check_v2.py PLAIN NEW --frame ROUND5_VETERAN --offset dx,dy`. Pass: part 0.035 or more and lost_old 0.02 or less. A part of 0.029 to 0.041 or a lost_old of 0.015 to 0.025 is a tie: write `tie` with the reading.
6. Check by code that every pixel of the Round 5 veteran outside the part's footprint is unchanged. Show the join at game size and at 200%.
7. The body stays at its plain elite's size in L. The part lies outside that size. Never shrink the figure to fit a box.
Sizes the dummies prove: EN144-2 spikes 0.20 L on roots 0.10 L; EN144-3 forks 0.15 L past the stone on roots 0.08 L; EN145-1 horn 0.35 L on a root 0.14 L; EN145-3 shards on roots 0.10 L; EN145-5 chimneys on roots 0.12 L; EN146-4 bell 0.30 L across on a short arm at the staff head, over open air (LR-B7). Still to prove with a dummy before anything is laid: the chain of EN144-1, the crossbar of EN144-4, the halo of EN145-6, the chain loops of EN146-1, the hoop of EN146-2.

## A head that replaces a head (LR-B1 (6), LR-B19)
On EN145-2, EN145-4 and EN146-3 the old head is not kept under the new one. The staff is longer and the new head stands on its top, clear above the figure.
1. Mark a box round the old head on the Round 5 veteran and save it beside the tile. Erase the old head inside that box by code. Change no pixel outside it.
2. Ask the generator for the new head alone, on its added length of staff, on a plain ground, with the Round 5 veteran passed in for light and material. Ask for the target size; the floor and the ceiling are the limits.
- EN145-2: a four-armed star 0.40 L across (0.35 L to 0.45 L), staff 0.15 L longer.
- EN145-4: two crescents, each 0.30 L across (0.30 L to 0.35 L), the upper turned against the lower, staff 0.10 L longer, clear of the body.
- EN146-3: an eight-point head 0.45 L across (0.40 L to 0.50 L), staff 0.15 L longer, its points clear of the helm's horns.
3. Scale the painted head by code to the target size and lay it so that the staff joins the old staff where the old head sat.
4. Run `veteran_check_v2.py PLAIN NEW --frame ROUND5_VETERAN --offset dx,dy --replace BOX`. The pass line is still part 0.035 with lost_old 0.02. The sizes above are what is asked for, so that a head drawn a little small still passes.
5. Size: the 1.35 L is read on the box of the untouched Round 5 veteran, saved beside the tile. Never scale the new figure so that its long side is 1.35 L. Print the whole figure's height in L on the tile (the flat dummies stand 1.58 L, 1.35 L and 1.60 L tall). The strips that carry these three (AT181-2, AT181-4, AT182-2) take px per L from the saved box.
The dummies behind these sizes are flat shapes by code. They prove the sizes, not the look.

## Outline pass-ins are black masks (LR-B11)
When a picture is passed in for its outline only, pass a black mask on a transparent ground, never the painted cut-out. EN145-2 take 2 took navy robes from the painted plain form.

## The colour sentence (LR-B8)
Build the colour sentence from the card. If the plain card names a danger source the body holds or throws, use these exact words:
`COLOUR RULE: the <part, in the card's words> stays crimson exactly as on the passed-in picture (#CD2449 to #E63962); it is the only crimson on the figure. Nowhere else is there magenta, pink, rose or crimson; other warm glows are amber, orange or gold.`
If the card names none:
`COLOUR RULE: no magenta, pink, rose or crimson anywhere on the figure; warm glows are amber, orange or gold.`
Test both halves: `danger_check.py` with the part's box as `--exclude` (at most 0.10%), and inside the box at least half as many danger pixels as the passed-in picture has in the same box. If the generator repainted the part, put it back from the passed-in picture by code. Bodies this bites today: EN144-3 (hex stones), EN145-4 (crystal shards).

## Strings are laid by code (LR-B14)
Do not ask the generator for a bowstring. On EN106-1, EN112-1, EN117-1, EN122-2 and EN126-2:
1. Tag the anchors on the cut-out: upper bow tip, lower bow tip, and the nock in the draw hand only where a hand draws.
2. Erase by code any painted string that crosses floor.
3. Draw the string by code: 1.5 game px wide at 96.4 px per L (about 13 px on the full-size picture), pale, its colour sampled from the body's own string, with a dark edge a quarter of the width on each side. Rest pose: straight from tip to tip, in front of the bow arm. A second string runs 2 game px from the first away from the anchors.
4. A stronger form gets its string from the same code as its plain form.
5. A reviewer looks at game size and at 200%.

## A gripped prop: painted alone, placed by code, join repainted only if it shows (LR-B15, LR-B16)
Never leave a prop's size to the generator. Paint the prop once, alone, as a cut-out with its shadow. Place it by code at the card's size. Look at the join of hand and grip at 200%. Only if it shows: pass the by-code picture in and have the generator repaint inside a mask round the hand and grip; then restore by code every pixel outside the mask and check it pixel for pixel.
The Boggart's slab is the first: a box 1.50 L long, 1.00 L tall, 0.40 L thick, two spirals on one 1.50 L by 1.00 L face, the silver-birch-root grip on one short end outside the 1.50 L (the look: the slab of AT136-1 take 1, moment 2). The same cut-out is used on EN99-1, twice on EN126-1, and on AT136-1.

## A tile waits on its plain form (LR-B9)
Do not draw a stronger form, tougher form or veteran while the tile it is drawn after is shown with a fault. Write `waits on <tile>` on it; it carries no fault. When the plain passes, run the same-body lines against the plain's shown take. Waiting now: EN117-1 (on EN106-1), EN120-2 (EN110-1), EN122-2 (EN112-1), EN126-1 (EN99-1), EN140-4 (EN96-1), EN119-1 (EN108-1).

## Which take is shown (LR-B11; every kind of picture)
1. A take that changes something Keep names, and the Change did not ask for, is not shown while another take keeps it.
2. Of the takes left, show the one nearest the line on the entry's first numeric test.
3. Inside the tool's tie band, show the later take.
A part that code lays afterwards (shadow, string, rim) never counts against a take. Write on the tile why the other take was set aside.

## Which picture a form is tested against (LR-B3)
Test a form against the shown take of the other form from this round where there is one; against the earlier round's tile only where there is none. A lord's Phase II and Phase III are measured once, as a pair, on the two shown takes, after both are drawn, and again if either changes.

## The frame is held (LR-B2)
When a picture is compared with the one it was made from, scale both by the same body ruler (the unchanged body's box). Never scale each to its own long side or height. Save the body box beside the tile.

## Flyers: mark the core (LR-B5)
Never measure wingspan on a side or three-quarter picture. Mark one box round the core (head to rump or tail root; no wings, tail, crest or cargo) and save it beside the tile. Scale the picture by code so the core's long side is the card's size (1.60 L for a Skylord, 1.50 L to 1.70 L). Print the whole figure's longest side in L. Do not shrink a spread-winged Skylord to 2.40 L. Lay marks on its strips from the core's scale (LR-S14). Make each land's contact board at game size with the Skylord beside its lord and send it to the lead before the size is called final.

## A ring with gaps (LR-B4)
To test `shows as a ring with a hole`: take the alpha mask at game size (96.4 px per L), pad it, close it with a 5 x 5 square, and find the largest single enclosed region of floor in the top 30% of the rows. It must be at least 36 px (a hole 6 px across). 30 to 42 px is a tie: write `tie` and the reading. Do not close the picture itself. Run it at game size only.

## Camouflage without a dark prop (LR-B12)
Where the card itself names a carried prop in a dark colour, mark its box, save it beside the tile, and measure the camouflage share and the grey level without that box. Leave nothing else out: the outline stays in. Say on the tile what was left out.
EN106-2 (the Hollowmoon Owl): with the log left out take 2 passes grey (0.523) and still fails camouflage (15.7% against 10%). Do not lift it with gamma: after gamma 0.9 it still reads 14.5% to 17.2%. Make one generator edit of take 2: the dark bars on the feathers painted as pale silver-grey barring, nothing else changed, the outline held by a black mask passed in. Then measure again without the log's box.

## Tone and colour steps by code (LR-B10, LR-B17, LR-B18)
Code may lift tone by one stated curve on the whole body or one named part, and may recolour one named part by one hue shift that keeps lightness. Write the factor on the tile. Always show the changed picture beside the unchanged one at game size and at 200%. Code never stretches part of a body and never repaints a part to make a tougher form.
- EN96-1 (Toadstool), on take 2: darken the root basket only (rows 60% to 100% of the tight body, grey under 0.55, alpha 192 or more) by the mildest of 0.90, 0.80, 0.70 that reads 23 px clear of the tie band. Show it beside the undarkened take on the amber patch. A reviewer ticks that the weave still shows. If 0.70 does not reach the line, send both pictures to the lead. EN140-4 waits, then is an edit on the passed plain, colours only, with the same factor applied by code after.
- EN106-1: show take 1. Lay the string by code. Lift tone by the mildest gamma of 0.95, 0.90, 0.85 that reaches 0.40. If 0.85 does not, join take 2's body under take 1's hood by code and show it at game size and 200%.
- EN109-1: by code first. Mark boxes on boots, belt, helm and pole; lift and grey the rust-brown pixels in them by one stated curve; lift the whole body by a gamma not under 0.85 with the lantern glow masked out; set the body at 1.75 L. If the four parts read as a wash at 200%, make one generator edit of those four parts only, with the by-code picture passed in as the tone guide, and restore the rest by code.
- EN136-2: by code on the untouched EN84-4, recolour the spearhead box only to the danger crimson, lightness kept; check every pixel outside the box is equal.
- EN100-2: code may scale the whole figure and pin one anchor. No stretch of the robe between brooch and ground. If the drift is still over the line (4 px), the body is drawn another way.
- EN142-1: by code. The halo of the passed EN101-1, tinted ivory, on the untouched EN90-4 at the same body scale.

## Every test line is proved first and carries a band (LR-B13, LR-B20, LR229 (1) and (2))
Before a line judges a picture, run it on the earlier round's picture (it must still report the old fault) and on a by-code dummy (it must pass). Write both readings beside the line. A reading inside the tool's band is a tie: write `tie` and the reading. Bands known today: veteran part 0.029 to 0.041, lost_old 0.015 to 0.025; lord phase outline 0.01; boss separation 0.01 (working); camouflage 1.3 points; the ring line 30 to 42 px. Measure a tool's band before using it where the band is UNKNOWN: nine runs, the test size moved by 1 px each way, three resize filters. Reworded lines waiting for their proof: EN102-3 tick (3), EN119-1, EN129-1, LB10-2, EN142-1, EN99-1's slab ratios.
