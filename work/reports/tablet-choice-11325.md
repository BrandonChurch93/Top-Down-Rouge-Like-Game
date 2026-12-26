# Paid tablet choice: one visible badge per new offer

The earned Greatsword upgrade at native tablet 100% and 150% now leaves one fitted rim label each on Longbow and Lodestone during the first nine choice frames. Greatsword and its open pane have none. Both motion modes retain the same 24-frame choice and one rank grant.

## Failure and correction

On the exact tablet-mark-11262 result, the added assertions failed four of six cases before the production change. Each affected case had four visible New words on steps 0 through 8 instead of two: one rim and one interior per new offer. Steps 9 through 23 were clear. The 125% controls passed. The test bytes did not change between failure and success.

The ordinary tablet binder had admitted the paid deal and its redraw but excluded the chosen card, slot light and flight. The legacy branch also declined the departure. In src/ui/binders/level_up.ts, firstTabletCaption now admits the paid pick separately. It requires a proved spent reroll, the same displayed pre-grant cards in order, an eligible chosen position, a matching open pane where present, and no swap or detail. Quiet slot lighting requires a uniform fade without flight, fall or pulse.

The existing fit check retains all row positions during choice as during entrance. It removes only a redundant interior rank word on a visible new item with its own fitted rim replacement. No change to boxes, card binding, time, actions, reward, layout assets, lessons or motion. This precedes later tablet presentation; it is not a HUD or flight cue adjustment.

## Submitted evidence

The extended tests/app/tablet-partners-base-11253.test.ts follows actual app submissions at 1024 by 768, one device pixel per point, seed 20261215, normal and reduced motion. No overlay was synthesized. It checks the displayed deal across eight outgoing and seven incoming swap frames followed by eighteen settle frames. The reroll is recorded at gate 495, unlock at 516 and ready at 517.

After the idle frame, a primary touch on Greatsword moves to Lodestone and back before release. At 519 the hand is unchanged, with no detail, pick, second spend or credit. At 100% the next clean tap picks directly. At 150% it opens position one without picking; the separate pane has Greatsword art, rank text and two filled and three empty diamonds. A clean pane tap picks. A further tap during the lock produces no queued action.

Each submitted choice is checked by displayed name, actual drawn bounds, positive text and pip ink. A surviving card can change control number, and the pulsing pane keeps its center but grows. The two visible new faces each retain one crossing rim and zero interior labels on steps 0 through 8; all later steps have zero New words. Before the return to play the hand is uncommitted. The replay adds only the pick at 519 or 520 respectively. The HUD shows the committed state one tick later: one card taken, Greatsword rank 1 to 2, no extra reroll or relic change, both lesson credits at 100% and first card alone at 150%.

## Checks and scope

Stock Node 20.20.2, serial Vitest with one worker, no file parallelism or filesystem module cache. The original 16,472 selected files, allowed changes, index, runtime and installed dependency checks were verified before and after every command. Plan check and single-threaded no-emit type check each passed once. Final tests: 160 unique passing file and case pairs with no pending, todo or marked cases. Final standard error streams were empty.

| Run | Result | Result JSON SHA256 |
| --- | --- | --- |
| Added regression before fix | 4 failed, 2 passed | e5f7438833906e3167e9dab6bb27d68645f2f644d2042362125070cb060947fc |
| Partners and mixed deals | 25 passed | be9e2fc80da174cf74c679da004224d886b20d02900fde3523c2399d7b20876b |
| Earned tools, entry, guard, choices and credit | 72 passed | dd0bdb773afed0680fa56428e0ef515e9a3b4516ad01d9c6f971d1d4f3190fad |
| Caption, one-open, scaling and tablet controls | 63 passed | 1d4d5bacb31170293d963a033b8bb2ca1bb1b4a721dafd82bb14e9010172fdf6 |

This is an incremental result after tablet-mark-11262, not a combined run with other HUD or selector changes. The newly exercised selection is the Greatsword upgrade, not a direct purchase of either new item. The test observes compositions rather than physical display output. It makes no new claim about the separate 100% HUD slot issue.

| File | Prior SHA256 | Result SHA256 |
| --- | --- | --- |
| src/ui/binders/level_up.ts | 50f730d83456f39c98e16e628dc0b152187c5b81c71bf02c786098c75d853f91 | 5fdfcdbc41f8b1caaf14946296aab38917fe96d89d4aa88c71b4557c96de2fc1 |
| tests/app/tablet-partners-base-11253.test.ts | 7f15fbfc1c79668d8da31e3f94038c5106ce062e3587a16a3b83fe6c0c60e055 | ac90ce7a0afadbc4ac1e344618c910fe90a1bfb8c8d363ecaeb9b27bbc1eb119 |
