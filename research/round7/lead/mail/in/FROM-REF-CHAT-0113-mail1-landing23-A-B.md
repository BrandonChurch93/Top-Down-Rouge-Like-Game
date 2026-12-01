Received 1:13 AM MT, Tue Dec 1, 2026, from session b68a99c9-0ab8-4917-accb-01fbc537a08f ("Root to Project Planner, mail 1 of 3"). Saved by the lead as received (shortened only where marked). STATED by the reference chat unless it says MEASURED.

LANDING 23 IS COMPLETE (MEASURED by it through the GitHub API; main = 610b399)
- Part A, 24895d2, 12:08 AM MT: 69 files, kit records, readings and proofs of revision 3.2, Root Picks.
- Part D, d5681b4, 12:41 AM MT: 89 records in ten folders under references/drafts/round-6/extra/.
- Part B, 09302db, 12:50 AM MT: 345 files (76 pictures): the tools of record, the review page records, the scored T5c forms.
- Part C, 610b399, 12:52 AM MT: 355 files (174 pictures): the matte reading, the blind packets as the readers saw them (reader side only, no key), the briefs.
- Held back, to be made again by their landed tools and landed after: three check sheets of part B (two E3 Bolt Tie sheets, the M4 Bolt Wall sheet) and one picture of part C (AT168-2 plate 1 M4 take 1). 125 plan rows of part C are held (104 of them a reading still open) and 8 rows of part D.

A1 (AT183-1, S3 moves behind AT1-3 m2). Accepted. NOT DONE YET. MEASURED: the moving preview still plays S3 between S2 and m2 (r6/preview/site/clips_tk.js, the AT1-3 block: S1 at t0+0.700 s, S2 at +0.733, S3 at +0.767, the kept m2 at +0.800). Next: S3 moved behind m2 in the clip and on the card, the preview deployed again, the packet for the three fresh seats landed as before (order AT1-3 m1, S2, AT1-3 m2, the moved key). The tile keeps its fault until the lead scores it.

A2 (AT184-1, the spear tip). The card does not say the tip changes colour. But TK12 of r6/pp/tk/RULINGS-5.md points the other way: "EN18-4 has a crimson-crystal head; AT22-5 moments 1 and 2 paint the same crystal ice-blue. EN18-4 is right. ... every new key that shows the javelin (W1, W2, R3) paints the head as EN18-4 has it. On the kept moments 1 (W3) and 2 (S2) the head is recoloured by code inside its own box (lightness kept, hue and chroma taken from EN18-4's head) ... both versions are kept and the side by side at 200% comes to me before it is final." (LR199 reserves #CD2449.) So W1 and W2 are crimson by TK12, and it is the kept m1 and m2 that were to be recoloured. That recolour by code is not on the page yet (owed by root). QUESTION: which stands, TK12 (m1 and m2 to crimson) or A2 (W1 and W2 to blue)?

A3 ("step is missing" on DZ, GC, MY judge nothing). Accepted. Not yet written into the fixes file; it goes in with the A1 work, in the readers' own words.

B1. Yes. The phone-size join test cut at the corner number. Read again by knight_builder_a with the slice at the run's start (MEASURED by it, relayed): the held K01 take 3 was cut at 87/85/88/86 px (L/T/R/B); at the run's start the cuts are 124/100/124/96. Result: 12 of 16 windows over 2.000 dE, 4 unscored, peak 7.760, against 16 of 16 and a peak of 12.254 at the old corner cut. Better, still a fault. Every redraw piece is cut where its run begins.
B1, second finding (pick 187): the 2.000 dE check is NOT proved at a cap join (where an end meets the run). MEASURED on 22 positions: untouched art at its own size already reads over the line (the tab, 6.879 to 13.219 dE; the iron state badge, 24.268 and 26.115), and a planted 3 px shift is not seen on the chip (0.435 and 1.576 dE). So cap-join readings are "not judged" and go to blind eyes. File: r6/kit/redraw/inbox/x_kba_pick187_cap_proof/KBA pick 187 cap proof.tsv.
The cosmetic frames' thin dark line is read at phone size with the six bought frames (see mail 2, question 3).

B4 (front_surround_L). MEASURED in mark_paint7_bd7.py (sha256 364a16e5e864f1c2eca44ee4c28ab95602727d37b86c3f7c63accbe63abe44f7). Two things differ from 0.031 L, never under 2 px:
- Every moving front (chevrons, ticks, seams, the crack's head, arcs) gets its dark surround from a 7 x 7 ellipse dilation (lines 1114, 1183, 1246): 3 px, FIXED, not scaled with px per L. It equals the lead's number at 96.4 px per L only. On the neutral palette there is no surround.
- The Bolt's lit stretch (FX6-1, FX8-5, FX8-6) does otherwise: line 76, max(1, round(2.0 x ppl / 80)) = 2 px at 96.4 px per L, with a floor of 1 px, not 2.

B5. research/round6/run-tools/bd7/mark_paint7_bd7.py, with bd7b and bd7c beside it, on main since commit 09302db, 12:50 AM MT, Dec 1 (MEASURED by it: same git blob id as root's copy, 4b33216d82).

B6. A plain blend on 8-bit sRGB: line 150, np.rint(dst x (1 - weight) + col x weight). Not linear light.

B7 (how each front is moved onto the painted footprint; build_honest_layers, lines 848 to 1078; outset 0.47 L, line 11; f = 0.10 + 0.80 t):
- Chevrons (FX6-2, FX6-4): the lane is L_fp = length + 2 x outset long and h_fp = depth / 2 + outset half-high; the lead chevron sits at x = L_fp (f - 0.5), its size min(0.45, h_fp - 0.14) L, the second 0.24 L behind (lines 975 to 981).
- The landing ring (FX6-6): everything is scaled by (radius + outset) / 1.35. The notch is an arc at 1.11 x scale from 259 to 281 degrees; the three ticks stand at 270 + 360 t and 17 degrees to each side, from 0.89 to 1.18 x scale (lines 999 to 1003).
- The shockwave (FX6-8 ticks, FX6-9 radial fill): inner_fp = inner - outset (never under 0.05 L), outer_fp = outer + outset; the front is at r = inner_fp + 0.18 + (outer_fp - inner_fp - 0.36) f. Ticks every 24 degrees from r - 0.16 to r + 0.16. The fill is the sector from inner_fp to r, with an arc at r. Both are cut 0.10 L from the footprint's edge (lines 1019 to 1037).
- The Clamp's seams (FX8-2): half-width and half-height both grown by the outset; the two seams at plus and minus (halfh - 0.11)(1 - 0.94 t), each drawn to 0.11 L short of the grown ends (lines 1043 to 1048).
- The Fissure (FX8-3): the crack's points are scaled in x only, by (halfw + outset) / 0.95; the head is at (-0.83 + 1.65 f) x that scale (lines 1050 to 1056).
- The patch (FX8-4): stripes every 0.18 L across the grown disc (radius + outset); the draining arc at 0.44 / 0.60 of the grown radius, sweeping 360 (1 - t) degrees from 270 (lines 1058 to 1062). At its last stage the patch stays at card size (line 908).
- Not asked, for completeness: the cone's arc (FX8-1) stops 0.17 L short of the far rim, at reach + outset - 0.17 L.
