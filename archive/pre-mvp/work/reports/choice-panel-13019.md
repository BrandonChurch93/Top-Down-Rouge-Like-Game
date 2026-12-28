# Final pick on the upright phone — Y13019 / Y13045

On trial/phase2-12911 at 4677843bf826e4666d302534f0b962833f999abe, the title disappeared but seven ornaments and the entire frame stayed opaque until close. The binder now retires the ornaments with the letters and the frame with the play dim. This is evidence from real bound compositions, not browser frames, pixels or a device verdict.

## Reproduction and correction

The first test draft (SHA256 76fc4cc060ca22c500c2d89d528eee8cdec4315861ba97327fbf8225378bf1f0) failed setup in all four cases: a bare card act returned none. No red or passing credit. The separately authorized correction measured why: toHand stopped at gate 639, combat tick 619, inputFrom 639, but the app still showed entrance step 47 (23 reduced). The rules gate alone is insufficient. One ordinary step reached rest at gate 640. The corrected test presents that hand, checks the topmost hit at the bound row centre, then uses handRest, handLift and act. One tap suffices: Text 100 has no one-open index; 125 and 150 already show index zero.

The first earned hand at 393 × 852 touch, seed from showcase, had Knight's Lance first and no queued hand. All four cases (100, 125, 150 and reduced 100) followed all 24 choice steps through the same pick and returned to the HUD with exactly one card taken and Lance equipped. Before the fix the trim differed on steps 1–23 and the frame on 13–23. Afterward neither differed on any step.

| Choice step | Letter alpha | Visible trim before → after | Frame alpha before → after | Dim / rest dim |
| --- | ---: | --- | --- | ---: |
| 0 | 1 | 7 → 7, each 1 | 1 → 1 | 1 |
| 12 | 0 | 7 at 1 → none | 1 → 1 | 1 |
| 23 | 0 | 7 at 1 → none | 1 → 0.08333333333333337 | 0.08333333333333341 |

## Layer ownership

The upright layouts put two sprigs, a seal with star, and the three-piece divider beside the title inside panel.frame. The prior title-banner branch does not own them. In src/ui/binders/hand-parts.ts the final choice now gives the crest and rule the lettering share. As the centre returns, the panel keeps its root position and box; its painted skin becomes the first child, taking only the complement of the centre share. This follows the existing lift and avoids multiplying every descendant's opacity. The other children retain their own projection, including the title depth marks. No added clock, gameplay, data, controls, card, flight, gear, lesson, entrance, rest or swap changes. The alternate banner path stays separate. The measured routes do not establish every device, flashing setting or queued sequence visually.

## Verification

On the dedicated T5768 profile with Node 20.20.2, stock Vitest 5.1.2 used one worker, no file parallelism or filesystem module cache. Each row below is a separate run. Only the corrected regression counts toward the before/after comparison. All native reports had zero pending, todo or as-marked cases; neither passing run wrote stderr. The two failure streams contained the setup assertion and the final comparison respectively.

| Run | Files | Passed / failed | Exit | Native JSON SHA256 |
| --- | ---: | ---: | ---: | --- |
| Invalid setup | 1 | 0 / 4 | 1 | edc757495948c669cc985429d1066323d1e4c1136f9dbee08ea4b6548ca7eb7f |
| Corrected red | 1 | 0 / 4 | 1 | 8d9f75e3bfbecd0eaba4480088e9139b0771e629b87ddc9a7d665a7c8ab4b2d2 |
| Unchanged test green | 1 | 4 / 0 | 0 | 7e851233016b0a97c521d8dd715997aa234911cf1c521ea681afbd593905a3d0 |
| Neighbors | 6 | 34 / 0 | 0 | 8cb91f17a30319777354a21d1f481692175ca4b1b55e62e4fe65d0c9025eba32 |

Neighbors: choice-heading-12846 (3), hand-porch-choice-stage (4), hand-whole-choice-press (2), hand-wiring (3), binders/hand-parts (15), level-up-head-rule (7). Plan-values --check passed (336 bytes, SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725). TypeScript 7.0.2 --noEmit --singleThreaded passed with both streams empty.

Corrected tests/app/choice-panel-13019.test.ts SHA256 0e27e0f9666317dfc0c5e2bacd3c752e7020fa67f660e0d492d78deef67963bc. Binder SHA256 04a8125be275cee4d7e4c6008c50976ab2735693b87438704b64af9dad0b1684 → b12801165f6d2f042124f3ef6652c2e36bdd3a0bf5fb051e6c724d1c79ed2fd9. No commit, push or publication.
