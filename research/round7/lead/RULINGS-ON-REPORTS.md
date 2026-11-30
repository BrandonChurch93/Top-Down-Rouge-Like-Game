# Rulings on the drafters' and the assembler's reports

Project Planner, Nov 30, 2026, 1:35 AM, Mountain Time. Every line is a PROPOSAL of Project Planner under Brandon's words of about 12:30 AM MT, Nov 30 ("any decisions that come up? Let's go with your best recommendation. Just make sure you actually think it through"). Brandon can change any of them.

## R1. Harmless cues against three cards (LR-S23, LR-S24)

Ruled: LR-S23 stands. The three cards' words change; no number changes.

Why the rule and not the cards: danger and harmless must differ by shape, not by colour alone ([WCAG 1.4.1](https://www.w3.org/WAI/WCAG21/Understanding/use-of-color), and the pages LR-S23 cites). A silver closed rim, an orange glow on the floor and a tan ring are danger's shapes in a harmless colour; MEASURED by faults_plates, cues in those shapes were tagged as danger even when faded to 1.0:1. What each cue tells the player is kept:

- LA7 Horse-Thief shadow (PR19-4). Kept: where to ride (the head, the last 1.0 L; the pin test is its centre). New form: a soft cast shadow, plum-charcoal, no solid black; its last 1.0 L is the shadow of the Hob's own head with its two ears, a tone darker than the stretch; three to five separated silver glints sit on that head's edge and never join into a rim. Card line 193: `its head, the last 1.0 L, is a disc with a thin silver rim (neutral, never the danger colour)` becomes `its head, the last 1.0 L, is the shadow of the Hob's own head and ears, a tone darker than the stretch, with a few separated silver glints on its edge that never join into a rim (neutral, never the danger colour)`. Line 197: `silver rim glinting` becomes `silver glints on its head`.
- LA6 Marshal aura (PR17-5). Kept: the aura's two states (a guard inside; empty). New form: separated segments with the neutral ally pennant (LR162), never one closed ring, no glow on the floor, no hot core line; the segments are warm amber while any guard stands inside and turn ash grey and flicker when none does. Card line 132: `a neutral 3.0 L banner aura ring (...) glows warm orange on the basalt around the Marshal whenever any guard stands inside it, and turns flickering grey the instant` becomes `a neutral 3.0 L banner aura (...) of separated segments with the ally pennant (LR162), never one closed ring and with no glow on the floor, shows warm amber around the Marshal whenever any guard stands inside it, and its segments turn ash grey and flicker the instant`. The reference shows both states, side by side.
- LA4 dig cue (PR15-4). Kept: how near to ride (1.5 L from the Strider). New form: a loose spiral of flying sand, no ring edge, no dark eye, its outer arm reaching 1.5 L. Card line 186 and every other `swirl ring` on that card: `a neutral tan swirl ring (radius ... 1.5 L` becomes `a neutral tan swirl of flying sand, a loose spiral with no ring edge and no dark eye (reaching ... 1.5 L from the Strider`; `the neutral 1.5 L swirl ring` becomes `the neutral 1.5 L swirl`.
- `game-plan/BALANCE-feel.md` section 6: PR19-4 `last 1.00 L is the head disc` becomes `last 1.00 L is the head`; `The rim is neutral` becomes `The glints are neutral`. PR17-5 `aura ring` becomes `aura`.
- LR-S24's forms for PR19-4 and PR17-5 take the words above; the line `those three are not drawn until the lead has squared the ruling and the card` goes, and all six are drawn. LR-S23's case against keeps its first sentence; its second says the cards were changed (this ruling).
- The S23 pilot includes the shadow's head on the LA7 moss and the aura's two states on the LA6 basalt, since those two are the cues a player must find.

Case against: the shadow's head as a head with ears is a design detail nobody has seen; if it reads poorly on the moss, the pilot says so and the form is ruled again.

## R2. Bodies

- LR-B1, replaced heads (EN145-2, EN145-4, EN146-3). The proved sizes (0.65 to 0.80 L across) are not adopted yet. MEASURED by looking at `rulings_drafter_bodies/proof/head_dummies.jpg`: at those sizes the head is as wide as the figure's shoulders or wider. Tried first: the staff lengthened by 0.10, 0.15 and 0.20 L so the new head stands clear above the figure, heads of 0.30 to 0.50 L. The smallest head that reads 0.045 or more with lost_old at most 0.02 is the one written. I look at the picture before it is written.
- LR-B4 (ring with gaps). 5 by 5 closing adopted. The line is 36 px in the largest single enclosed region (a hole 6 px across at game size, 2 pt on the phone), tie band 30 to 42. Why not 12: a hole 3 to 4 px across is not a hole a player sees; UNKNOWN: no reader test of the smallest hole seen. The proof is run again on the largest region (old pictures must fail, take 2 must pass).
- LR-B7: 0.30 L adopted (0.058).
- LR-B12: only the prop the card paints dark is left out, by its marked box. The outer 2 px is not left out: on EN106-2 it is 15% of the body and lifts the grey from 0.479 to 0.525 with no pixel changed, and the lines of LR192 and LR194 were set on whole bodies. EN106-2 take 2 with the log out: camouflage 15.7% (line 10%), grey 0.523 (line 0.50). Its fault stays, on camouflage alone. Next way: one generator edit, the dark bars on the feathers painted as pale silver-grey barring (the card's `moon-pale` owl, `game-plan/ENEMIES-bosses.md` line 710), outline held by a mask; not a gamma lift (14.5% to 17.2% after gamma 0.9, still a fail).
- LR-B13: plus or minus 1.3 points adopted (measured spread).
- LR-B5 pointer on LR191; the six wingspan entries; `strings a pixel wide` written UNKNOWN: adopted as written.

## R3. Strips

- AT135-2 re-test; AT117-3 minimum-area rectangle: adopted.
- `research/round6/caption-times.md` line 74 and `research/round6/caption-times-pack7.md` line 58: corrected by the lead in the commit to `Recovery 0.6 s` (card G1 Warcry Rally, `game-plan/ENEMIES-bosses.md` line 631, read by me). AT132-1 m3's caption is printed again by code.

## R4. The assembler's eight rows

- EN146-4: 0.30 L.
- EN101-1: 5 by 5, line 36 on the largest enclosed region, band 30 to 42 (R2).
- UI85-2_m2, UI86-2_m2, UI86-2_m6, UI86-3_m2, UI86-4_m2: pass under LR236 as look references, on one condition: one row on the HUD's own tile carries the Pause fault, names the five moments and gives each measured size. Each of the five tiles prints `The HUD here is not the reference (LR236)`. Their compose rows stay. If the HUD has no tile of its own in the file, the assembler makes that row and tells me its name.
- UI68-3_m1_c take 4: measured by code under LR-U1 and LR-U5 like every kept crop; it stays pass if every control and word is whole and inside the safe box, else fault of shape.
- EN106-2: generator edit of the bars (R2), not gamma.
