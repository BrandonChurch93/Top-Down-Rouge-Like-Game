# PC150 keyboard choice: keep the shortcut and New above the flight

Base: T13430, 3b64ba424c4eb41bce9884065c19b922240350d9. The actual-app test observes submitted painting commands and glyph bounds, not sampled pixels or browser output. The previous large return check could count badges and confirm landing without proving that the flyer stayed below the ink.

## Before the product change

Plan check and TYPE passed. STOCK ran only tests/app/pc-large-layer-13458.test.ts (SHA-256 59e72314090c5dac616f1678d8aa9efac327c51b6a7c4467dc55f0d1c5a2ae0c). The final empty-fault assertion failed with ten entries:

- Blight Curse, hand 1, gate 577, tick 555: the flyer covered the bounds of shortcut 2 at choice steps 8–11.
- Thunder Bell, hand 2, gate 1375, tick 1331: the flyer crossed the New backing at steps 11–16. Glyph bounds intersected Ne at 12–14 and New at 15. Steps 11 and 16 were backing-only contacts.

## Change and verification

The normal PC100/125 route stays in place. For eligible standard PC150 keyboard departures at native half-scale, DPR 1, full motion and ordinary flash, hand 1 uses the existing insertion rule. On hand 2 the rim starts below the stationary source. Raising only the unique crossed New backing and label together lets the flight sit above its source but below both. The move refuses intervening overlapping paint and depth anchors, including empty ones. No animation clock, trajectory, input or reward code changed.

Plan check and TYPE passed again. Single-worker STOCK passed 5/5, one case each in tests/app/{pc-large-layer-13458,pc-pick-layers-13392,pc-return-choice-13318,pc-return-default-13327,pc-return-large-13355}.test.ts. Both runs had no marked exceptions. The regression was unchanged.

Each hand supplied 26 samples. The same ten contacts now order source, flyer, backing, text. For example, hand 1 step 9 changed from indices 45/66/54/55 to 45/54/55/56; hand 2 step 15 changed from 53/63/45/46 to 51/52/53/54. Both flights retained their paths, picks and HUD endpoints (W2 and W3). This focused run does not establish other input, display or motion variants.
