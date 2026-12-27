# The first computer hand: one level figure in the centre

On trial 1ac669f1e848b70f1469d8f3e23cd1042a5eeeaf the first wide hand submitted **Level 2 twice** at E22. The corner was correct. The centre label was already Level 2 even though the roll was only 4/9 complete. The failing test commit is e863c2f66307dbb74affacc81c38d505f83ba63b.

## What was measured

The new test uses the renderer boundary of pc-key-departure-15636. It collects the last Composed page submitted to render, not the parts clock as a substitute for text. It uses the real app clock path with simulated frame timestamps and keyboard events, in-memory saves, and stand-ins for the external renderer, painter, scene and world loading. This measures submitted words, boxes, clips and alpha, not rasterized pixels, real hardware or elapsed animation speed.

Computer 1920×1080, DPR 1, Text 100, Face, normal motion, Flashing On. Enter from Title; earn hand one without a mouse. Inspect all E0–47, rest, a held Digit2 after ArrowRight, C0–23 and the first HUD. On the original, E5–22 inclusive failed the figure check; all ten E18–27 centre boxes started at y=322.4. The old wide presenter took the final XP level directly when it replaced the ordinary banner counter.

## Change and evidence

The HUD and Level Up references remain UI2-1 and UI3-1 (kit/04-LOOK). Addendum 037 §§7, 11, 14 calls for the figure to roll in its pill and not roll in Reduce Motion. No change to 044 paint timing or the separate 057 sideways rule. In wideMotion only, the existing single child now shows the previous level before halfway and the new level from halfway. Its moving line uses the available leading and a foot anchor derived from the resting capitals and line baseline. This prevents the plate centring pass from cancelling motion. The original pill clips the line. A completed roll, including calm, bypasses this path.

The pill stayed at (855, 322.4), 210×52. The word kept x=883 and width 154. Its submitted y values, rounded to three decimals:

| Steps | Centre | y in order |
| --- | --- | --- |
| E18–22 | Level 1 | 322.400, 319.956, 317.511, 315.067, 312.622 |
| E23–27 | Level 2 | 332.178, 329.733, 327.289, 324.844, 322.400 |

At E22 the clip began at y=322.4; at E23 it ended at y=374.4. The corner kept Level 2. The centre was absent at E0, present at E5, settled at E27 and rest, at 1/12 alpha at C11 and absent from C12 through C23. No second centre label. The wave tick and grant stayed put through C23; one position-1 pick seated Blight Curse in W2 on return to the HUD.

## Verification

Fresh T5768 checkout, Node 20.20.2, npm 10.8.2 (Vitest engine warning), Vitest 5.1.2. The auxiliary directory query expanded overlapping pathspecs; reconstructing trees from the sealed full rows matched all seven directory IDs and the root. The original test draft failed transformation on an extra brace: zero tests, not a red. The corrected test ran once on the original code and failed its sole assertion case on the 18 figures above. The same corrected file passed after the fix.

Plan-values check and full single-threaded no-emit TypeScript passed before and after the change. Final stock run: seven files, 24 passed, no failed, pending, todo or as-marked tests, empty stderr. Exact counts: pc-level-roll-15846 (1), pc-key-departure-15636 (1), pc-wide-anchors-15446 (3), pc-lesson-entry-15712 (2), hand-arcade-stage (6), hand-portico-stage (7), hand-moment/strike (4). This was not a full suite or a browser run.
