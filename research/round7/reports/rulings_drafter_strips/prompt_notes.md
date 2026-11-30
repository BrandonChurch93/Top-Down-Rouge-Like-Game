# Method notes for the next prompt to the reference chat: strips, plates, marks and cues

By the strips drafter (`rulings_drafter_strips`), Nov 30, 2026, Mountain Time. Every line is a PROPOSAL of Project Planner. The Round 6 prompt is not edited. Each paragraph names its ruling by placeholder.

## Marks on a strip

1. Every mark on the ground of a strip is laid by code from its card's numbers: danger or harmless, faint or full. Tell the generator to paint the floor bare and to paint no mark. Glow, sparks and dust that belong to the body's attack are paint, not marks. (LR-S13)
2. A mark is laid at the card's numbers, starting where the painted mark starts and running along the painted bearing. `Path` in a Keep line means that start and that bearing; every length, width and radius is the card's. (LR-S20, LR-S5)
3. No picture carries the words `not to scale`. One exception (LR-T6 (1)): the seven tiles AT163-2 m1 and m2, AT165-2 m1 and m2, AT167-2 m1 and m2 and AT169-2 m1 keep `mark not to scale, see plate` until the second pass makes them again. If the body then stands away from the card-size mark, the body is drawn again; the caption is not the fix. (LR-S5)
4. Test a laid mark on every size its card gives (length, width, radius, angle), each within the tolerance of LR-S26 (an angle within 5 degrees); 5% stays only for a Round 6 picture whose entry says 5%. On a new flat plate a size passes within 2 px or 3% of the card's number, whichever is larger, measured on the ground mask. Write plates and proofs that are tested by pixel as lossless files. (LR-S5, LR-S26)
5. A strip's px per L comes from its body: the body's card length over its length in the picture. Print it on the tile. (LR-S14)
6. Sizes and angles of a mark are ground numbers. On an old slanted painting, measure the picture's own squash on a known circle or square of its floor, print it on the tile, lay the mark on the ground and project it. Never test a rectangle on the screen. A squash read off a Round 6 painting carries nothing to the build. (LR-S21)
7. Which FX6 way a mark is: read the fight card. G2 Pounce Chain and the Giant Cut-in are FX6-2, way A (running chevrons, no fill). G3 has no chevrons. (LR-S3, LR-S5)

## The tell's fill and when a mark clears

8. A tell mark on a still shows its progress: fill = the moment's time over the tell's length. Wind-up key k of n stands at 0.8 x (k - 1) / (n - 1), so the first key shows the whole outline, empty. The last tell moment is drawn at the end of its hold and shows 100%; its caption says `held to release`. A moment drawn at any other state is named by its state. A fill within 5 points of the rule stands. (LR-S8; Heavy Cleave's crescent is 26.7% and 53.3% at W2 and W3, LR-S7)
9. A mark's outline stays whole from its first tell frame until its own strike ends, then clears. In a chain each mark clears when its own strike ends. On a strip `live` means the mark whose strike is running; a mark still in its tell shows its fill; a mark whose strike has ended is not drawn, and is not drawn faded. (LR-S12)
10. The edge widths of LR160 are widths on the screen, the same all round the mark. On a picture at another scale they scale with its px per L only. (LR-S11)

## Places, bodies and props

11. A strip is a pose reference; its card holds the places. Test a body's place only against the card-size marks laid by code on that picture, in L: within 0.5 L, or 0.25 L where the card gives the place to two decimals. Never test against an old painted mark, another moment's pixel place or a bare pixel count. A line with no tolerance is not run. Use a fraction between two points only when they are at least 1 L apart. Print the reading's spread when the picture is shifted one pixel; a miss smaller than the spread is a tie. (LR-S17)
12. A body outside the tolerance is drawn again as an edit: pass in the picture that already carries the card-size marks and ask for the body on them. After two failures, move the body's matte by code. (LR-S17 with LR-S13)
13. Code lays marks, never bodies. One exception: a rigid thing that stands on the ground and has a size in L on its card (a standing stone, a pillar, a planted ram) is painted once, alone, as a cut-out with its shadow, and code places and scales it on each moment. Where a hand grips it, repaint only inside a mask round the grip. (LR-S15, with LR-B10)
14. A helper that a card calls by name is drawn from that helper's own cut-out, passed in. Do not describe it in words alone. (LR-S29)
15. A drawn or added moment is scored under LR226 point 6 with two more lines: the body's torso length within 10% of the reference moment's at the same px per L, and a reviewer's tick `same floor painting, same view`. The mask drops marks and body parts that cross the reference's border band; if under half the band is left, use another moment with a clean border. (LR-S27)
16. A by-code removal that leaves any part of an old mark is a fault. Its next way is the join of LR226 point 3: the generator paints the floor back on a copy, and code copies from it only inside the old mark's footprint widened 8 px, less the body's matte. Then the marks are laid. (LR-S30)
17. A strip moment may be any shape. Write its size in px on the tile. (LR-S28)

## Tests and entries

18. Where two lines of one entry cannot both be met, the Change line that states the card's pose wins, and the other is struck and said so on the tile. (LR-S19)
19. Run a blind sort exactly as its entry words it: those pictures, that many readers, that pass count. Where marks carry the order, the readers see the moments with the by-code marks on. (LR-S18)
20. A Test names only pictures that an entry of the same tile orders. If it names one that none orders, use an existing picture with the same mark on the same floor and view; if there is none, add a by-code test companion to the tile and list it in `references/SHEETS-PLAN.md` section 11. Where a by-code entry and a draw-again entry touch one moment, lay the mark on the take that passed. (LR-S22)
21. A caption's time is the card's. Where the caption table and a card differ, print the card's time and report the line. (LR-S4; the one known line is AT41-1 m3, `Recovery 0.6 s`)
22. A corrected test stands only when it is shown to fail on a known-wrong picture and pass on a known-right one (LR229, point 1). `entry_changes.json` lists 36 reworded tests whose proof is owed, each with what to run.

## Lord arenas

23. One form for every lord arena plate, LR164's: seen from straight above, round rim at 8.00 L radius, 16.00 L across, 96.4 px per L, the 1179 px upright-phone box drawn, nothing squashed. (LR-S16)
24. The gate is the rim point where the lord enters; the back is the rim point opposite; the gate line is the diameter through both. It runs straight up and down the screen, gate at the top. The Runner's two gates are at the top and the bottom of its ring. (LR-S10)
25. A lord's moving front or head with no depth on its card is 0.7 L deep (`lord_moving_head_depth_L`). On a swept cone it is a 13 degree wedge at the 3.1 L rim. (LR-S9)

## Harmless cues

26. Only danger may be: a flat filled shape on the floor, a closed loop with the dark and pale edge, the stripe, the reserved danger colours, a moving front, glow on the floor. (LR-S23)
27. Draw a harmless cue as a thing or the trace of a thing: rope, dust, shimmer, a cast shadow, an inlay, a clock hand. No closed outline, no point at its origin, no glow, no flat fill. It touches the body or floor feature that makes it. A ring-shaped cue is broken into separated segments. A cue with two states is drawn in both, side by side. A cue's highlight is a few separated glints, never a rim that joins. Do not fade a cue to fix it. Draw each cue alone; code places and sizes it. (LR-S23, LR-S24)
28. Read a cue in a scene crop: the source body, the knight and at least one true danger mark, in greyscale, three fresh readers, one question: `mark every place the knight must not stand`. Pass at 3 of 3 with the cue unmarked. The geometry board keeps only measured checks. (LR-S23)
29. Never ask a reader to produce a name. A naming line is run only as matching from a printed list, in colour. Two marks mounted in one shared stripe are one mark at two sizes. (LR-S25)
30. The contrast band for a cue (1.5:1 to 2.5:1 against its floor) judges nothing until its pilot is run. The pilot includes the cues a player must find: the Horse-Thief shadow's head on the LA7 moss and the Marshal aura's two states on the LA6 basalt. (LR-S23)
31. A cue's form words on its card and in `game-plan/BALANCE-feel.md` section 6 are the brief for the picture. Where a card gave a cue a rim, a ring or a glow on the floor, the card's words were changed, not the rule. (LR-S23, LR-S24)

## Open, for the lead before this goes into a prompt

- Other harmless cues on the boss cards and in `game-plan/ENEMIES-*.md` whose words give them a closed rim, a glow on the floor or a fill are listed in `cue_list.md`. They are not edited; the lead rules on the list.
- `game-plan/LEAD-RULINGS.md` lines 304 (LR226) and 306 (LR228) still print `mark not to scale, see plate`. Note 3 above is the later word; the lead says so where those are quoted.
