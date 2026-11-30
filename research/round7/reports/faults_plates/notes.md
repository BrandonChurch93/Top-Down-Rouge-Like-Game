# faults_plates: the five prop boards where neutral cues were called danger

Written Nov 30, 2026, about 12:25 AM MT. Slice: `slices/faults_plates.txt` (10 terminal pictures: the boards after PR15, PR17, PR19, PR20, PR21, each as the full board and as its greyscale review crop `_plate1`).

Files here: `faults.jsonl` (one line per picture), `measure.txt` (the contrast numbers), `v/colour_pairs.jpg` (take 1 left, take 2 right, of every cell that changed, in colour).

## Answer in one paragraph

The fault is in all three places, in this order of weight. (1) The cues: five neutral cues are drawn in the shapes that mean danger (closed cone, closed ring, straight ray, wall-to-wall line), and two of them glow orange with a hard bright edge. These are real faults of the game's look. (2) The test: the reader saw each cue alone on bare floor, with no body, no knight and no attack beside it, and was asked for names no one can know. The proof is that take 2 faded the cues until they almost vanished and they were still called danger. (3) The board: the layout is not the problem (cells are separate, unlabelled, at true size), but a geometry board is the wrong picture for a reading test.

## What I opened and saw (MEASURED by looking, at 1:1 crops and at reduced size)

Pictures: `/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 Plate after <PR..>[ take 2] - Clean - ....webp` and the `_plate1` crops. Cells are 1179 x 2556 px, three per row.

| Board | Neutral cue misread | Why it reads as danger | Take 2 did | Verdict |
|---|---|---|---|---|
| PR15 cell 2 | Pennant tether | One straight pale line with a small pennant at the tip: an arrow or bolt | Sagging rope between two stakes | Cue fault, fixed by take 2 |
| PR15 cell 4 | Dig swirl, 3.00 L | A round vortex with a dark eye, alone on the sand | Faded to a grey-green smudge | Mostly test; cue needs no ring edge |
| PR15 cell 5 | Downdraft, 60 degrees, 4.00 L | A fan with a fine outline and a point at its origin: the cone telegraph | Faded to a smudge | Cue fault |
| PR17 cell 1 | Heat wedge, 20 degrees | Glowing saturated orange cone, hard bright edge, on dark basalt | Faded almost to nothing | Cue fault, the clearest one |
| PR17 cell 5 | Marshal aura, 6.00 L across | Glowing orange closed ring with a hot core line | Dull tan closed ring | Cue fault; also against LR162 |
| PR17 cell 2 | Jammed groove | 90 x 18 px slot on a mount; too small to name alone | Lowered highlight | Test fault (naming) |
| PR19 cell 3 | Stretched shadow | Take 1 faint smear, not called danger. Take 2 solid black comet with silver rim, then called danger | Made it worse | Take 1 is nearer; test fault on the name |
| PR20 cell 1 | Dawn Compass, 7.00 L | Gold ring with a dark outline and four stars, on a floor already full of ring inlays | Faint thin ring | Mostly test |
| PR20 cell 5 | Watch hand, 12.00 L | Rod from wall to wall with an orb: a beam | Faint thin line | Cue fault |
| PR21 cell 4 | Rails | Take 1 pale gold circles and spokes, called an attack; take 2 thin grey, not called | Fixed | Passed on take 2 |

PR19 and PR21 passed the danger sort on the shown take. They are terminal only because the reader did not say "blackthorn", "burr", "gilt nails" or "gold spark". In greyscale each pair is the same striped disc at 1.20 and 1.40 L. The entries' own Change lines mount both plants, and both Terrace patches, in one shared stripe mask, so "one mark at two sizes" is the correct reading.

## Numbers (MEASURED; `measure.txt`)

Method: for each cell that differs between take 1 and take 2, the pixels that changed; WCAG relative luminance; the brightest and darkest tenth of those pixels against the median of the unchanged floor in the same cell. It is a rough check, not the LR160 paired-edge tool.

| Cue | Take 1 against floor | Take 2 against floor |
|---|---|---|
| PR15 tether | 1.39:1 | 1.11:1 bright, 1.70:1 dark |
| PR15 swirl | 1.42:1 | 1.01:1 |
| PR15 downdraft | 1.41:1 | 1.04:1 |
| PR17 heat wedge | 2.43:1, chroma 0.46 | 1.48:1, chroma 0.09 |
| PR17 aura | 2.92:1, chroma 0.55 | 1.68:1, chroma 0.12 |
| PR20 Compass | 4.89:1 (dark outline) | 1.49:1 |
| PR20 Watch hand | 4.34:1 (dark outline) | 1.25:1 |
| PR19 shadow | 1.74:1 | 3.40:1 |
| PR21 rails | 1.49:1 | 1.77:1 |

Reading of the numbers:
- A danger mark must reach 3:1 (LR160). The PR15 cues sit at about 1.4:1 and were tagged anyway, and again at about 1.0:1. So brightness did not cause the PR15 tags. Shape and missing context did.
- PR17 aura (2.92:1), PR20 Compass and Watch hand (over 4:1 by their dark outlines) and PR19 shadow take 2 (3.40:1) are at or over the danger line. There the paint is at fault too.
- Take 2's answer was to fade. That is the wrong direction: LR162's own evidence says faint rims get lost on the phone. A harmless cue the player cannot see is a second fault.

## What the reader was asked: UNKNOWN

The prompts say only "By code" and "the desk's literal blind-test faults". The reader's replies are not in the pushed folder (for attack strips the README names `r6/blind/<code>/replies_t2.json`; none is named for plates). The README lines say "Reader", singular. So STATED: one reader per take; UNKNOWN: the question, whether the reader saw letters, and whether the reader knew what a danger mark looks like in this game. Ask the reference chat for the plate replies before ruling.

## What competitors and guidelines do (addresses I read)

- Survivor.io reserves red on the ground for danger. "Look out for red target areas on the ground while fighting the boss" and the player's own Forcefield is green: [Talk Android guide](https://www.talkandroid.com/24372-survivor-io-ultimate-game-guide-with-tips-2023/). A red line shows a boss charge path: [mturbogamer Chapter 200](https://mturbogamer.com/2026/08/survivor-io-chapter-200-guide/), [simplegameguide Chapter 1](https://simplegameguide.com/how-to-beat-chapter-1-survivor-io/). STATED from those pages; I did not open the game.
- Vampire Survivors has almost no floor warnings; harm is contact. The few enemy projectiles use saturated magenta and orange; player effects are additive light; Garlic is a flat half-clear circle: [teemo.dev analysis](https://teemo.dev/game-design/vampire-survivors/systems/visual-style-and-art-direction/) (a third-party write-up, STATED). So Vampire Survivors gives no pattern for harmless floor cues; Dusk Knight asks more of its floor than its baseline does.
- Final Fantasy XIV is the best documented grammar. Every dodge-this area is one flat orange fill, whatever the shape (circle, cone, line, ring). Other meanings get a different object, not a different colour of the same fill: arrows for stack, a drawn tether between bodies for a link: [The Gamer](https://www.thegamer.com/final-fantasy-14-universal-markers-tips-tricks-guide/), [Phoenix Uprising](https://www.phoenixuprising.net/final-fantasy-xiv-area-of-effect-mechanics-guide/), [thonky gallery](https://www.thonky.com/final-fantasy-xiv/gallery-of-mechanics).
- Riot, [Clarity in League](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/): "the amount of attention an ability grabs should match its level of importance" and noise is kept minimal. A harmless cue that glows louder than the rift beside it breaks this.
- [Game Accessibility Guidelines, colour](https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-fixed-colour-alone/): use colour as a back-up for "a symbol, pattern or shape". [Xbox guideline 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103): colour needs a second signifier such as shape or pattern. The greyscale sort is the right test for this. Its lesson here: orange-versus-red is the only thing that separated the PR17 wedge and aura from a danger cone and ring, and that is colour alone.
- A small studio's public rule set, [Cobo, Telegraphing attacks](https://cobomakesgames.com/blog/telegraphing-attacks/): red means it will hurt; an option adds diagonal hatching to red areas and rings to counter areas. Same idea as the Dusk Knight stripe.
- A thesis on roguelite readability, [Minenko, Theseus](https://www.theseus.fi/bitstream/handle/10024/900621/Thesis_Minenko_Egor.pdf?sequence=2&isAllowed=y): threat cues should use hues and shapes clearly distinct from friendly or decorative graphics, and the strongest motion and flash should be kept for telegraphs.

What I did not find: any published rule from Vampire Survivors or Survivor.io on how a harmless floor effect is drawn. UNKNOWN.

## Recommended ruling (PROPOSAL, for the whole game)

Add to LR162, "Harmless marks":

1. Danger owns five things: the flat floor fill, the closed loop with the dark-plus-pale edge (LR160), the stripe, the reserved colours, and the moving front (LR161). It also owns glow on the floor.
2. A neutral cue is never a flat floor shape. It is a thing: rope, dust, shimmer, shadow, inlay, a clock hand. It has no closed outline, no point at its origin, no glow, and it is attached to the body or the floor that makes it.
3. A neutral cue stays visible. Proposed band, to be checked on a pilot: between 1.5:1 and 2.5:1 against its floor, always under the danger mark's edge on the same land. Fading is not a fix.
4. The reading test moves off the geometry board. The board keeps the measured checks (sizes, angles, palette). The blind read is run on a scene crop with the source body, the knight and at least one real danger mark, in greyscale, by three fresh readers, with the question "mark every place the knight must not stand". Pass at 3 of 3.
5. Names are tested by matching from a given list, in colour. A reader is never asked to produce a name.

## Slice as a whole

- Counts: C 6 (PR15, PR17, PR20, board and crop each), A 4 (PR19, PR21). Every one of the ten also has the test fault as a second cause.
- Main causes: (a) neutral cues drawn in telegraph shapes, two with glow; (b) a blind test with no context and with naming no reader can pass; (c) the by-code way could only fade or re-set old cut-outs, so take 2 could not change a shape.
- The one change of method: split the entry in two. Geometry by code on the board; reading by three readers on a scene crop. And where a cue's shape is the fault, the way is a redraw of the cue, not a by-code fade.

## How far the ruling reaches

MEASURED by grep of `game-plan/BALANCE-feel.md` section 6: of the 49 rows PR7 to PR21, 15 are neutral cues of this kind (PR15-4, PR15-5, PR16-2, PR16-5, PR17-2, -3, -4, -5, -6, PR18-4, PR18-5, PR19-4, PR20-1, PR20-2, PR20-6), plus PR15-2 and PR21-4. Six need a redraw under rule 2 (PR15-5, PR17-2, PR17-5, PR20-6 for shape; PR15-4 and PR19-4 for edge). PR16-5 (a neutral outline ring) and PR17-3 (foot rim) passed this round but are closed loops and should be re-checked under rule 2. The plates that passed (PR7, PR8, PR10, PR11, PR13, PR16, PR18; README lines 728 to 737) hold neutral things that are objects or haze, which supports rule 2. Not counted: the FX9 and FX10 neutral marks, which LR162 already covers.

## Odd things

- LR162 says the aura uses separated segments and a pennant. The PR17-5 cut-out on the plate is one closed ring. Either LR162 means a different aura or the plate ignored it; the entry's Keep ("Orange/grey aura is neutral") does not repeat LR162's form. Worth one line in the next entry.
- The `_plate1` crop is 2532 px wide on take 1 and 3537 px wide on take 2 for PR20 and PR21 (file names). The two takes were not read at the same framing.
- PR15 take 2's tether is better than take 1's, but take 1 is the shown take. The next step should compose from both.
- The LA8 floor art itself has large rings and stars. Any ring cue on that land competes with the floor.

## Not done

- I did not run the LR160 paired-edge tool or the size checks (2 px, 1 degree); sizes are STATED from the prompts' logs.
- I did not open the Round 5 PR tiles; the Round 5 cut-outs are visible inside take 1.
- I did not open Survivor.io or Vampire Survivors footage; the competitor lines are from the pages above.
- I ran over the time asked (about 30 minutes, not 15).
