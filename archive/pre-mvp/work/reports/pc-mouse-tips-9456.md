# PC mouse lessons on earned hands

Phase 2, 9456. Base `trial/phase2-9326` at `8ff78d305b96ba532ea268493df795c307bf8e33`, tree `f5b26708df95a82415448f628365101bb481a758`. This is an interface adjustment, not a painted-look approval.

## What the player sees

At Text 150, a Face mouse can stay over the first choice at 960 × 540. The first earned hand (Lance, Blight Curse, Troll’s Heart) shows the choose-card instruction. Picking Lance leaves Greatsword and Lance in the build. The second earned hand (Censer, Iron Bulwark, Longbow) shows the charges instruction. Each selector has one New tag and one filled rank pip. A separate focused reading may name the rank; Longbow still explains the Frost mount gain and benefit.

## Decisions

- The PC150 projections priced their contents in reference units but required an actual reference-sized canvas. A smaller window therefore fell back to stock geometry before either lesson could be submitted. This was not a request to mark unseen words as read.
- `src/ui/window-rule.ts` checks one full computer block from half to full reference (LR515(g)). Require DPR 1 by equality of scale and pixels per unit, exact scaled dimensions, zero insets, and both safe and block equal to the entire canvas. This keeps the pinned HUD and centred cards on one transform; aspect ratio alone is insufficient.
- `src/ui/binders/g2/hand-balcony.ts` permits the scaled opening only through the existing mouse reading. `hand-guild.ts` permits it only on an ordinary non-touch second hand with keys lesson vocabulary. Face and keys share that vocabulary; the ordinary H2 display is not proof of physical mouse ownership. Staged key landings and controller fits remain reference-only. No new input authority, profile rule or forced lesson.
- Use the existing fitted faces. They keep the badges and rank pips, not the stock face's duplicate New line. No change to shared Level Up, tablet, cards, offers, charges, game data, stored rides or goldens. No stored ride was rewritten or replay comparison claimed.

## Evidence

Red commit `d697fdcfdd3f74ffe6fedf177f760ddebd6889ae`, before production: 8 failed, 6 passed in the focused mouse run. Each 960 hand had New counts [2, 2, 2] instead of [1, 1, 1]. Both hands showed zero instructions instead of one at 960 and 1280. Two hidden-submission checks could not obtain an opening receipt. The reference and negative geometry controls passed.

`tests/app/hand-wide-earned-detail.test.ts` shares the existing presenter harness. It uses a fresh memory save, held forms, real widths and a seeded ride. It reports the stationary field reach from (173, 320) at 960, earns XP without steering or installing hands, re-hits the installed page without a new move, then exercises fresh hover and same-deal release. H2 uses ordinary binding, not H1’s mouse callback. At the fitted H2 lower boundary the parked point can be off the cards; focus follows the actual hit.

- Accepted: 960 × 540, 1280 × 720, 1920 × 1080. Rejected: 962 × 540, 960 × 542, left inset, DPR 2 and a proportional window below half reference. The same input-switch test checks reference success and scaled refusal for staged keys and controller openings.
- Check all seven choices, gear and pips, uncropped unshrunk instruction on one plate, visible text and overhang clearance, original H1 tag reserve, and addendum 038 painted margins at actual scale. At half scale one kit point is 0.7 device px; the two-point build clearance is 1.4 px. At two thirds the reroll count and badge had identical dimensions but their top coordinates differed by 1.14e-13 px. Only the parked harness allows machine rounding for equal-size boxes; existing calls keep zero tolerance.
- Invisible submissions earn nothing. Visible words credit at close, not on hover or press. H2 remains due even after an invisible H1. Replaced pictures lose currency.

Final serial, isolated Vitest run on pinned Node 20.20.2 and npm 10.8.2: **164 passed, 12 files**, 87.71 s. The complete app suite includes Text 100, 125 and 150. Command from the repository root (Bash):

```sh
node_modules/.bin/vitest run --no-cache --maxWorkers=1 --no-file-parallelism --isolate --silent=true tests/app/hand-wide-earned-detail.test.ts tests/ui/hand-{balcony,guild,tympanum,portico,sconce,vault,gallery}-stage.test.ts tests/ui/window-rule.test.ts tests/app/hand-porch-{owner,choice-stage,stage}.test.ts
```

Scoped TypeScript check passed on the three changed production files, app suite, env declarations and Balcony, Guild, Tympanum and Portico stage tests with the repository compiler options. A whole-project check is not green in this sparse view: unrelated test imports such as `../../bots/policy` are absent. The first setup run also lacked the UI register; its empty geometry was discarded. The reference mouse controls and all 25 tests in the four stage suites passed before production with the official JSON fixtures present. Vitest reported a newer engine requirement during the locked install; the runs above completed on the specified runtime.

This measures composed and submitted pages, not browser event delivery, GPU pixels or an exact timing replay. Browser evidence and the final integration gate belong to the lead.
