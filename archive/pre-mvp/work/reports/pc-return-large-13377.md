# PC Text 150: keep the second keyboard hand on its measured rows

Parent: 5af265d38b833e5d2cac055858ef5f028f544491. On a full 960 × 540 computer block at DPR 1, the second hand had three presentations: tall incoming cards, a compact reading at rest, then tall cards again on release. The tall faces repeated New inside each card. Thunder Bell was awarded but never had a separate bright picture moving to the third weapon slot.

## Decision

Use the current binding, not an earlier page. Portico requires an ordinary full-motion keyboard frame, normal flashing, no mixed contact, a live lesson and the exact half-scale block. The second hand must be the first operation, unqueued, with a single prior rank-one weapon grant, three distinct new unheld rank-one weapons outside that rack, no loan, FIRST_CARD seen and CARD_TOOLS still owed. This differs from the default and 125 returns, which have retired both lessons. A pick must identify the same before-cards and the outgoing tools lesson.

Arcade recovers the design anchors of the actual bound elements, removing only the frame transform for measurement. Guild shares its layout calculation without opening the rest gate, registering an origin, submitting a lesson or lending a previous control. The moving layer excludes the lesson and HUD. Project the actual stagger, fade and pulse, retaining the live dim and rack. The ordinary rest still owns the focus reading and credit. The cue uses the measured art and the native vacant slot, not an item, seed, position or tick special case.

Both hands had the same symmetric pulse overspending the space beside a visible neighbour. Only where needed, leave the kit row clearance by taking the excess back equally on the two horizontal sides and counter-shifting the children. No change to vertical travel, art size, timing or the launch calculation.

## Observed in the app test

- H1 Digit2 took Blight Curse. H2 used passive rest, right and left focus, then Digit1 down and release for Thunder Bell. Across all 152 observations the clock, gate and 12 slot boxes agreed with the parent. The two 36 × 36 rows begin at x 10, pitch 39, y 63 and 103.5. Both picks occurred once, at gates 577 and 1377. The first HUDs were respectively (clock, gate) = (556, 578) and (1332, 1378). Only the first instruction was credited on H1 close; the tools instruction followed on H2 close.
- The original adjacent gaps on choice steps 4–7 were −0.816, −1.769, −1.769 and −0.816 px on both sides of Blight and to the right of Bell. H1 now has at least 1.4 px to rounding. Only steps 3–8 needed horizontal adjustment, at most 3.169 px per side. At peak the frame changed from x 319.481, width 320.788 to x 322.65, width 314.45, still y 141.481, height 335.788. The measured H1 source x differed by less than 0.000001 px; cue boxes were unchanged. H2 now has at least 4.813 px without further narrowing.
- H2 rose with 1, 2 and 3 rim labels at steps 24, 29 and 34 instead of 2, 4 and 6. The three cards kept their own labels through passive and focused rest. The additional rank on focus belongs to a separate named detail strip. Choice steps 0–8 had three labels and steps 9–23 one, formerly six and two.
- The first H2 row at entrance end, rest, held and choice 0 was (24, 178.683, 297.25, 131) px. The parent switched to (24, 153.25, 297.25, 312.25) on either side of rest. The heading stayed at y 25.1 across those boundaries instead of moving to 95.315. Both hands lost the heading and its measured grounds together at choice 12.
- Opaque launches at step 8 were (341, 192.5) and (33.75, 201.083), each 52.25 × 50. At step 22 the pictures reached (55.682, 67.612) and (90.271, 67.721). At 23 both matched their first HUD insets exactly: 30 × 30 at (52, 66) and (91, 66). The moving picture is not a second grant. In particular the destination pip remained empty until the HUD.

## Verification

The unchanged new case pc-return-large-13355.test.ts was 18,838 bytes, SHA256 c750562fc20635174b68e0c1a9c5b09291ecef559cad3fd64e03208211e5d742. Plan check and TypeScript 7.0.2 no-emit single-threaded passed on both sides. Stock Vitest ran each named group once per version, one worker, no file parallelism or filesystem module cache. JSON byte counts and SHA256:

| Group | Native result | Bytes | SHA256 |
| --- | --- | ---: | --- |
| Parent plus case | 1 failed | 1342 | 1e2d0250d4a8c63124dd318d779bb8a8cf611052c385f21183d33ae48b047d9c |
| Same case on candidate | 1 passed | 994 | 4502eb2fefe50f29d19f9faa82f77cad4b3f44a39e9092820f88abb3cd8b048d |
| Ten prior PC files | 54 passed | 14572 | 5c23a8dd1b9d52ed6c1aaa02a3fe53c058df3b41eea75f3ffe2f2c0a52009407 |
| hand-guild-stage | 6 passed | 2659 | d029985bc78e80290a46494aa4d68252f1f2831ca513a36b4e89c4364a4e8b26 |
| hand-wide-earned-detail | 83 passed | 26239 | a4591004e28f875006e846100dff6d54705b2afa73f0de72a73431720052012f |

All five as-marked lists were empty (21 bytes, SHA256 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1). No skips, todos or timeouts. These are composed app and layout observations, not browser pixels, physical-device evidence, a full suite, or a claim about cap numeral and word clearance.
