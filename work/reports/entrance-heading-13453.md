# LEVEL UP: the banner appears with its letters

The plate, both sprigs, seal and star no longer appear before the lettering on either earned PC hand. Normal motion keeps the drop on the letters alone. Reduce Motion fades all five stationary pieces in with the letters, without multiplying the fade twice.

## Cause and scope

On trial 3b64ba424c4eb41bce9884065c19b922240350d9 (tree 1de1e29800df947a1606745440319bf8c653cd65), handParts already drew the words using the scheduled light. Its choice-only guard left their decoration at full opacity during entrance. The additional case is a named entrance and a title banner word. Only the sibling title banner plate and crest roots share the light; the crest passes it to its children. The roots stay in layout. No new clock, easing, movement or scale is applied to them.

This follows addendum 037 rules 7, 11 and 14 and the W3 distinction between motion and position. Unnamed frames, other heading types, the upright panel, queue counter, timer, controls, card motion and choice logic have no new policy. The guard is by frame and banner identity, not by screen size. Other layouts using that same banner can therefore receive the same correction.

## Submitted frames

The test drives the app at 960×540, keyboard only. It uses the default title route for PC100 and the settings menu for PC125 with Reduce Motion. Each fresh ride earns H1, picks Blight Curse with Digit2, returns to combat, earns H2, picks Thunder Bell with Digit1 and reaches the HUD again. The renderer boundary records submitted compositions. Both cases reached the final comparison before failing on the baseline.

| Route, each hand | Before | After |
| --- | --- | --- |
| PC100 normal, E0–47 | All five pieces opaque with no words on E0–4 | None on E0–4. All five and the letters at full light from E5. Only the letters change size. |
| PC125 reduced, E0–23 | All five opaque with no words on E0–5 and too bright on E6–13 | None on E0–5. Each matches the letters from 1/9 on E6 to 1 on E14, then stays at 1. Letter size stays 28 px. |

Each hand supplies its own positive reference at the last settled entrance submission (E47 or E23), before the later rest presenter. All five pieces have alpha 1 there. The star position identifies the title seal separately from the HUD seal even when the star is absent. The plate is 182×52.25 at y=75.25, x=388.875 normal or 389.125 reduced. Every visible trim box matches that hand's reference throughout the corrected entrance.

Across all 144 samples the recorded letter sizes, letter light, timer flourish light and five reference boxes matched the baseline. The two timer flourishes fall from 1 to 0.2 over E0–4 and are absent from E5. Only the recorded decoration light or presence changed: 5 steps per normal hand and 14 per reduced hand. The simulation tick stayed fixed during entrance, input was open by the observed rest, and all four 24-step choices finished with the expected card count and weapon on the next HUD.

## Checks

The identical new test ran before and after. Both plan checks passed and both single-threaded TypeScript no-emit checks passed with empty streams (51 s and 41 s). Stock Vitest ran with one worker and no file parallelism or filesystem module cache. No skipped, pending, todo or as-marked cases.

| Run | Passed | Exit | Seconds | Result JSON SHA-256 |
| --- | --- | --- | --- | --- |
| Before | 0/2 | 1 | 18 | b86f969dfbfcf102175bedc37887a5db5b96b4b86014d21b9fa1475d2c90e7cd |
| After | 2/2 | 0 | 18 | 5f0a70f09e530eaa13ab0e17883e9b36dd00fc3fdccbe990c56627f8ec92e08a |
| Unmodified controls | 33/33 | 0 | 38 | 292b7287ce5186199352d677f8310ee541bbd44876ba68faf167fcf428902666 |

Controls: hand-words (10), hand-parts (15), hand-title-motion (1), choice-heading-12846 (3), choice-panel-13019 (4). These are not browser pixels or hardware timing. The entrance test does not independently compare later rest decoration, every HUD glyph, exact gate ticks, queued hands, generated headings or all other layouts.

Bytes, SHA-256 and Git blob:

- src/ui/binders/hand-parts.ts before: 39773 b12801165f6d2f042124f3ef6652c2e36bdd3a0bf5fb051e6c724d1c79ed2fd9 c2e05e415c71a6505281b1cf27ebda86e8b7430b
- src/ui/binders/hand-parts.ts after: 39914 857abbf845cae1d6ded3643fb5bf6c92d8cc7ec272e6f6391952d0ff7bc878ca 732be4ebd79dacde064606121c540da419720937
- tests/app/entrance-heading-13453.test.ts: 9550 cf12999472d4aac7f5d1a9315b4a00f69ccd907b611565f7371832af6e1e2448 0261d43ea8e377e92d9dae357a91e212b5d90cd5
