# First earned Level Up · iPad touch

The live hand shows **three “New” labels, one per card**. Knight’s Lance and Blight Curse each have a second ribbon, “Mutation,” with the horseshoe. Troll’s Heart has only “New.” There is no repeated “New” under any item name. The picture and the live page’s `shownTexts()` agree. This checks this first hand, not every hand or an older replay.

- [Original viewport PNG](earned-rest.png) — 2048 × 1536 native pixels. Stock `37a1e829a30921dc32e29d8b8cb338063781eb3e`, fresh save, first ride, Level 2, hand 1, `level_up / hand_standard`, `handMoment.name = rest`, device `touch`, Text 100%. No replay, simulation stepping, injected cards, layout copies or image retouching.
- [Equal-width comparison](comparison.jpg) — 3168 × 900 sheet. Each full picture is shown at 1024 px wide without cropping or stretching. The extra vertical space around the widescreen image is intentional.

## Reading the sheet

The middle image is the 1448 × 1086 tablet study `UI58-2_m1` named by `research/round7/compose/look/level_up/RULES.md:46` (source: `references/drafts/round-6/clean/Rouge lite Game - Round 6 UI58-2_m1 - Clean - 1448x1086.webp`). The right image is the approved 1672 × 941 Level Up concept `UI3-1` from `kit/04-LOOK.md:117` and `references/approved/`. The tablet study is not a second approval.

The live view follows the tablet study’s three parchment cards and four tools rather than the concept’s four dark cards and three tools. The live build leaves the inventory at upper left, puts the kind below the ribbon, keeps more empty parchment beneath each description and uses round tool icons with a shared hint. The study places a large inventory strip under the title, shows denser rank and stat details and labels each broad tool button. The study’s Whetstone says “New” both on the rim and in the body; that repetition is absent here.

## Reproduce

1. From the stock revision with dependencies installed, start `node_modules/.bin/vite --host 127.0.0.1 --port 16793 --strictPort`. Use a fresh Chromium context with a 1024 × 768 CSS viewport, device scale factor 2 and touch enabled, per `tests/app/true-window.mjs`. This was sandbox Chromium 159.0.8154.6 with SwiftShader, not physical iPad hardware.
2. Open `/?mode=live&window=ipad` on that server. Leave Text at 100%. Tap Ride with a touchscreen tap at (252, 326) CSS pixels. Leave the knight stationary; if a software-rendering stall opens Pause, tap Resume. This run required seven such taps. Do not press a card.
3. Wait for the first earned hand to settle. Confirm `window.game.core.ui().handMoment.name` is `rest`, `window.game.core.ui().lesson.device` is `touch`, and `window.game.core.store.textSizePct()` is 100. Capture the viewport at device scale. Count the visible ribbons and cross-check `window.game.shownTexts().filter(t => t === 'New').length`.
