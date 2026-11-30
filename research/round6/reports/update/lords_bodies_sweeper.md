# lords_bodies_sweeper, Round 6 part

Nov 29, 2026, about 4:50 PM MT. Two pictures go back, plus one check on the Ashen Monarch.

## What I decided

- EN62-2, Winter Sovereign phase III: draw again, 1 picture. Its outline overlaps phase II (EN62-1) 0.78, against a line of 0.64. The crown is still one spire, the head is level and the mantle is as wide as in phase II. The change names split crown blades, a bowed head, a braced staff and a lower, narrower mantle, as the lords file asks.
- EN41-3, Dawn Archon phase III: edit, 1 picture. Only the upper halo changes, into three arcs; the lower ring stays whole. The test checks that the body is unchanged (overlap with the old EN41-3 at least 0.95).
- Ashen Monarch: no entry. Against the danger colour itself, the body share is 0.03%, 0.03% and 0.00% for phases I, II and III (EN26-4 take 2, EN63-1, EN63-2). The line is 0.10%. The rise seen in Round 5 came from that round's rough hue window, which counts rust and ember orange (10.4%, 13.5%, 15.4%).
- Gaps #122 to #126: `plan has it`. Each lord's `Phase pictures and layers` line already lists the floor-bound cues as separate layers (water skin, gutter mask, ice rim, snow front, root, furrow, heat). The cut-outs rightly carry no ground.
- Plan patch, 4 hunks in 2 files.
- `ENEMIES-lords.md`: a new `Phase outlines` rule, and one added sentence each to the Sovereign's and the Archon's phase lines.
- `GAME-PLAN-settings.md` section 3: a numeric body test for the danger colour.
- New tool: `research/round6/tools/lord_phase_check.py`. It needs only PIL and numpy, and prints pass or fail.

## Measured, and how

Clean originals came from git. The Round 5 phase pictures are RGBA webp. Each phase I figure is the lower-right figure of the Round 3 clean PNG, picked by connected components. Every number below is in `measure.txt`.

| Pair (clean cut-outs) | Overlap |
|---|---|
| EN22-4 to EN59-1 / EN59-2; EN59-1 to EN59-2 | 0.67 / 0.59; 0.55 |
| EN23-4 to EN60-1 / EN60-2; EN60-1 to EN60-2 | 0.56 / 0.63; 0.58 |
| EN24-4 to EN61-1 / EN61-2; EN61-1 to EN61-2 | 0.68 / 0.58; 0.64 |
| EN25-4 to EN62-1 / EN62-2; EN62-1 to EN62-2 | 0.72 / 0.70; 0.78 (fails) |
| EN26-4 take 2 to EN63-1 / EN63-2; EN63-1 to EN63-2 | 0.61 / 0.72; 0.63 |
| EN41-1 to EN41-2 / EN41-3; EN41-2 to EN41-3 | 0.53 / 0.47; 0.47 |

Overlap here is intersection over union of the body masks, scaled to equal area at upright-phone lord size (212 px long side), centred, taking the better of plain and mirrored.

- The lines are the highest values among the lords kept on Nov 29: 0.64 for phase III against II, and 0.72 against phase I. Only EN62-2 against EN62-1 breaks them.
- Danger share counts body pixels (alpha over 127) within CIELAB dE76 20 of `#CD2449` or `#E63962`. Every lord tile tested is 0.00% to 0.04%.

## Pages opened in this task

- [Pro Game Guides, Survivor.io chapters 1-10](https://progameguides.com/survivor-io/how-to-clear-chapters-1-10-in-survivor-io/) (STATED): Rushgnasher `has different phases`, told by its attacks. The page does not say it changes form.
- [Game Accessibility Guidelines, colour alone](https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-fixed-colour-alone/) (STATED): `use colour as a back-up for another means ... such as text or a symbol, pattern or shape`. That supports judging phases by outline, not by colour.
- Vampire Survivors: no page opened in this task. The first pass opened [The Reaper](https://vampire.survivors.wiki/w/The_Reaper), which lists one sprite and no phases.

## Waits for his pick

These show the body only, so they are drawn after the new bodies are picked:

- On EN62-2: AT59-2, AT60-1, AT60-3, and the back view LB5-3 (Round 5 README, their Passed in lines).
- On EN41-3: the Archon strips for cards R6 and R8 (AT67 to AT69, `R6, R8 on EN41-3`), and LB8-3.
- No stronger form, tougher form or giant follows either lord.

## The case against

- The 0.64 line comes from only five kept phase III to II pairs. A phase III that is a deliberate, small shift from phase II could fail it, and the Sovereign's file text (`set the shoulders down`) asks for a lower pose more than a new outline. A redraw that only crouches may land near 0.70, and could then need a second take.
- The 0.10% danger line is tight. A single red gem would fail a body. That is the intent of the reserved colour, but it may bite later art.

## Unknown

- The overlap the redrawn EN62-2 will reach: it is not drawn yet.
- Whether players on the blue_yellow palette confuse the Monarch's ember with vermilion marks. 1.8% to 3.0% of his body lies within dE 20 of `#E03A14` or `#F05024`. I left this as a question for the lead, not a body test, because the non-colour rule carries the marks.
- Castellan Vane: not re-measured on clean originals (Round 3 EN6 take 2; the first pass's JPEG numbers were 0.47 to 0.56).
