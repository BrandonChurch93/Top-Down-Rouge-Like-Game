# Tablet Level Up: quick lifts, held reads and clean cancellation

On trial 12372 (e957ecbda1c910467c0f3f169d57e5e1aef57fa8), the grant was correct even when the picture was wrong. The private candidate keeps the submitted gear, one readable New per exposed face and a single outgoing item through the receiving frame. Final selected results: 43 new and 173 existing ordinary cases passed; plan values and full type check passed.

## Evidence and limits

The app test uses a new in-memory account per case, real title/settings controls and the earned first Level Up at 1024×768, DPR 1. It drives the normal app clock and pointer/key event listeners, capturing composed pages at renderer submission rather than at layout preparation. Graphics, world loading and presentation boundaries are doubles. These are synthetic event and composition checks, not a browser run, trusted input, screenshot comparison or evidence of GPU pixels. Gate G and ride clock T are distinct. Event timestamps and frame cadence are controlled separately; durations are not production thresholds.

The earlier 12363 route gave the hand time to clear focus between down and up. Here KeyA goes down and up on the riding HUD at G=T300 (301 for the alternate 125% coordinates); no intervening touch before Reroll. Both events of each quick tap arrive within one presentation. The prior frozen 12306 file was absent from the sealed checkout; it was neither retrieved nor substituted. The committed 12363 suite ran unchanged.

## Before and after

- Mixed immediate: G672/T621 Reroll at (386,655) for 100%, (386,695) for 125/150%, or (386,703) in the alternate 125% case. G673 pays once; G694 Iron at (182,456), (182,487), (265,347), or (82,385) respectively. The due-frame variant shows G672 rest again before swap 0. Choice poses 1,1,2,4,4,5,7,7,8,10,10,11,13,13,14,16,16,17,19,19,20,22,22,23 lead to first HUD G696/T623. Unit steps 0–23 lead to G695/T622. Mixed help at rest is FIRST_CARD only; no pair or early credit.
- Before: 100% switched to the horizontal strip and flew toward it, with no settled copy on step 23. At 125% three labels became six and no cue appeared. At 150% the selector [38,305,88,84] and pane [533,340,88,84] faded in place without the third, moving picture. After: the 12 bound slots stay in two rows, the loan stays at [14,108,36,36], and the outgoing copy starts at the submitted selector on step 8, not the pane. The seated picture on step 23 and the first HUD are both [62,108,36,36] inside W2 [58,104,44,44]; delta [0,0,0,0], rank one only on grant. The two fixed images still fade. During choice the other faces fall away, leaving one eligible label, or two with the pane.
- Held Reroll: G671 down, G695 tooltip, G700 lift, five untouched submissions through G705. Before, the first tooltip broke the 100% rack and duplicated 125% labels. After, the unchanged offer survives both reveal and lift. G705 fresh tap, G706 spend, G727 paid rest, G749 Iron, G750/T622 HUD. A separate paid-card hold shows its sheet at G719, lifts at G724 and requires a new G729 pick. A sheet can cover a badge; at 150% the neighboring covered badge is not counted as a visible face. An isolated zero-step rest after paid lift also stays on the correct rack and labels.
- Pure 150%: G671 (386,695) 25.3 ms, same-gate rest, G672 swap 0, G693 paid rest, G695 (265,347) 13.3 ms and another G695 rest before choice. Poses 0,2,2,3,5,5,6,8,8,9,11,11,12,14,14,15,17,17,18,20,20,21,23,23. Before, all 17 expected cue pictures were missing, including both settled pictures. After, all 17 are present, one cue each. G696/T622 grants once; only FIRST_CARD is credited. The direct pure routes at 100/125% retain both lessons and their fitted paths, not the split seat's interpolation. All direct pure routes pick at G693 and return G694/T622.
- Mixed sole cancellation: a centered 25.6 ms down/cancel, no up or later input, keeps 12 slots, 3/3/4 visible labels and FIRST_CARD on the immediate G672 submission and G673–676, with the original offer, build, one charge and no grant. The separate advancing cancellation originally lost the 100% rack and doubled 125% words, and even the apparently intact 150% offer lost the retry flight. A fresh G676 Reroll now pays at G677 and G698 Iron returns G699/T622. At 100%, before: W2 [239.5,221,50,50], step 22 [236.933,222.612,50.484,50.433], step 23 absent. After: W2 [58,104,44,44], step 22 [61.694,111.051,36.663,36.612], step 23 and first HUD identical at [62,108,36,36]. The last moving-to-seated delta is [+0.306,−3.051,−0.663,−0.612] rounded.
- Final log: 5,378 submitted hand records, including 600 choice pictures across 25 grants, 26 of them step 23. No repeated spend, early grant or early lesson credit on these paths. The 40 common cases between cancellation red and final have matching phase, step, gate, op, detail, focus, device, visible lessons, replay actions and grant summaries apart from the ink assertions.

## Why the fix is narrow

The host observes down before switching devices. A quick lift can still see the submitted keyboard default because no picture called tellHandFocus. The previous null-only check discarded this real contact. In hand-marginalia.ts the exception is the very same default focus object taken only on the submitted keyboard Reroll. A different focus, a different deal, a slip or another pointer cannot substitute. A clean pointercancel retains only passive offer identity. A matching active read can retain ordinary ink; a tool read must also produce the actual consumed releaseHand read receipt. A paid row read is not a choice. Lifted same-gate rest can display the old ink but swap must still prove its own spend and choice must match the row, cards and gate. A fresh action still requires a new submitted rest and down.

Pure split hands had a different failure: hand-bay-cue.ts cleared the selector witness on a quiet rest submitted after up but before choice. The game.ts change observes only a non-null accepted releaseHand tap immediately before the original act, leaving focus, pressed state, input order and simulation unchanged. The observer checks the captured pointer, coordinates, control, open card, state, build, layout and gate. A matching submitted rest can bridge that gate only, never extend it. Geometry and source are checked again. Another landing, a failed submission, a mismatch or a turn cannot supply that flight. No timers, extra pictures, fixture coordinates or changes to the rules were introduced.

## Boundaries

- Blur, overlapping contacts, foreign cancellation and keyboard navigation check safety, not restoration of passive ink after ownership is lost. These interruptions do not buy a choice. Some revert to ordinary presentation; this is not a blanket layout fix. Pure 150% paid-selector cancellation and release outside the row followed by opening a different closed selector check that no old tap grants a card. A turn during the press pauses without granting; long read and held-across-frame controls exercise a subsequent valid release.
- The independent Y12437 parent observation is distinct: title KeyA, 125%, Reroll at (386,695.25), two submissions, then slide 61 px left to (325,695.25). At the same G674, pictures 997→998 changed three New labels to six on three cards (reported 1,224 changed pixels); farther left to (230,695.25), lift at G677, no spend, 6+6 slots intact. Not reproduced locally and not fixed here: leaving the landing drops the waiting tap; a move is neither an accepted lift nor a clean pointercancel. The 12257 release-miss guard uses its own earlier F13 route, not this drag or a zero-frame riding KeyA miss.
- Pure 150% Reroll cancellation moving the single help line from upper right to center is not the paid-selector cancellation case. No assertion here about that tip's position and no change to its layout owner. The single lesson itself is expected.

## Reproduction and checks

Fresh T5768 selection on tree d60cf275479d8a28d853640a864e72a650202e89: 16,559 selected paths, 354,576,539 baseline bytes. Raw commit, parent, tree, index selection, test identities, pins and selected file bytes checked. Node 20.20.2, npm 10.8.2, clean lock install without scripts, audit, funding or update checks; expected Vitest 5.1.2 engine warning. Dependency inventory excluding the ordinary Vite cache: 5,481 files, seven links. No old test artifacts or edits to committed tests.

Stock Vitest used one worker, no file parallelism, no FS module cache, default, JSON and as-marked reporters, fresh output directories and a 440 s cap per command. The initial six observations used a sub-frame interval that did not cause a submission and hit the harness loss guard; the separate 0.9-tick cadence confirmed the real zero-step picture. The 24-case first strict run failed all 12 mixed presentation cases. The 26-case extension also exposed two control assumptions: a fitted arc is not a straight path, and the pure 125% Reroll uses its own target. After correcting those and adding negatives, 14/28 failed. The locked 34-case test then failed 17 on the baseline and passed unchanged after the first fix. The clean-cancel extension failed 3/40 on that first candidate and passed unchanged after the focus check was shared. Three additional same-gate cancellation controls bring the final count to 43. Earlier exploratory and intermediate results are not counted toward the final total.

Plan check: exit 0, 336 bytes, SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725. TypeScript --noEmit --singleThreaded: exit 0, empty streams. All final groups have empty stderr, no marked, skipped, pending or todo cases. The minimum pre-command effective memory and free disk across final stages were 9,475 and 63,631 MiB. No full-suite or browser claim.

Final X0 is 12363; X1 is 12256/12257; X2 is 12292. C11 is 11984/11995; C12 is 12123/12124; C13 is 12129/12178/12183. H8 is 11637; H6 is 11384/11385/11253/11188/11306/11300; HM is 11145. Reroll is 11695. Stages are hand-marginalia, hand-bay-route and hand-bay-continuity (27/13/12).

Identities use byte-sorted relative filename, space, full test name, LF. Final prior 173 SHA256 8e63aaae22f2b46a756ac7d3abc751788a0d78c6025385b08324f017b2240186. All 216 distinct in 24 files SHA256 8c61e6100691678a5ba247534d23ada448bb9a6c55530a2e1a85f537a3d714ac. Native JSON contains run-specific metadata; its digest is not the identity seal. Empty as-marked JSON SHA256 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1.

| Run | Passed | Exit | ms | Identity SHA256 | Native JSON SHA256 |
|---|---:|---:|---:|---|---|
| observe | 0/6 | 1 | 24319 | 296e1281065e3c57af3d93ebde6a17d555dd44bcae50cccc3747d0411775ac2b | 2c49bc2cb3296c6b5a963518d3567bf652ccbdd769d6495ec2a3a4232cd211de |
| cadence | 6/6 | 0 | 27176 | 296e1281065e3c57af3d93ebde6a17d555dd44bcae50cccc3747d0411775ac2b | e2dd9f00fec89f338c9414a1f7cb829b74e30db0bd2a64c9c3a15b059bfc0c90 |
| redFirst | 12/24 | 1 | 69832 | 552da1bbd166785372bc1832f86a551b672d7d21b19844dca9fa978f92b77293 | e9928cb719fa314c5a1b9aa8f8bff82eb9a49432ef2719e9bd5f9f94a5daf2d4 |
| redSecond | 10/26 | 1 | 73171 | 86357a78515ffa1cd56143781205af553cdfc905c508ead5443349526178e5ca | 0488dc6da09b092a205c438f1e8343dba03fcc5c097266a5d8e8bcf38fbed018 |
| redThird | 14/28 | 1 | 78386 | cc04c0ce855b5c3b4482a9f1b34bdb8795f31fe6dcfefaee008ed757a08b974d | 787c487f8ac7e105e4c35f766666cc0ee0bc53e1a382fa933163cc5e6f097079 |
| redFourth | 17/34 | 1 | 95228 | 87e893b475b53db2e935dfd18c6eedf701bae298e45346fa640337e43e9f876e | 9e6581e8dfa8847265ad945dd4c6b966169bbfb50fb4c8327d2c9642b2095414 |
| firstFix | 34/34 | 0 | 100571 | 87e893b475b53db2e935dfd18c6eedf701bae298e45346fa640337e43e9f876e | cdc2284b37a73802e8b70b99c5dffefd955a19c1f5b2048b87de8d1d01006d07 |
| redCancel | 37/40 | 1 | 113276 | 08b4b272d1d4c89ba6f81c202e49c69d358d23acdab0df37767b5b2db6546a27 | 44691dd0ba8ff49237a8c4c282ff972c414f4a9d59b7a3c898b592af153dd9d5 |
| green | 40/40 | 0 | 113797 | 08b4b272d1d4c89ba6f81c202e49c69d358d23acdab0df37767b5b2db6546a27 | 32ed4673f2fa4095e3c6eb1726ff586f4e970370d1655b72f611de2537871365 |
| finalNew | 43/43 | 0 | 119904 | e5d763ad058954602911dffc57e48e9ff3615747673e45f0f21222110282838d | a4895852be99ad086c2bf13175a808bdfb362262909912447c1bb7012b4e6464 |
| finalX0 | 12/12 | 0 | 42667 | 7870da28d98a751db976673839a0e59d25ea2179fe2cf6fe62dc6fc9f59cc3bd | 5ead96a3e10caec1c4bb5c3ac6e8fd820afbdaae780570d8e6cdf68bd72545e8 |
| finalX1 | 6/6 | 0 | 29944 | 269c168fb7c96ff6470e6ae7d01ddb29c95f83701fb337caacfa846804f1acd4 | de6e0e659780cae2f2e7414c0c215b3cfccb14362b5e1927e6f4b73650bf2d93 |
| finalX2 | 16/16 | 0 | 10040 | 2d7b4f446b061705534f2e8ce84ff205639b86199504078261b4d7c0d504a452 | d5e6691153d44bba1c328a9371963f6c5f0dbc556a9b8b5d3627385b615f99c1 |
| finalC11 | 8/8 | 0 | 36323 | 4ea6b1258b12b80e1b9e7bda3719dab310d8c92fa53a002a92b6843325b8b96e | e70af698e71f00b14106b0989b7e907ec6661d073d053e23aeb91cec951605f3 |
| finalC12 | 9/9 | 0 | 34308 | 1e4c4fc9f38859b4b27aa61926702416e59ffbda280e03037f4197d125311610 | 5ebcc5763d392ee66d2e8db7ad66c9f8facaf17dcf39fd20abd7a9ec9dd9eaa6 |
| finalC13 | 18/18 | 0 | 70482 | acb5020478babf11d63a4c05b3df9c42925f994566b089ef31d508b31dc7daed | 3c6fe4fc06926f1ec51445a2f06343f89f86657841d58b6e4efc1e22fe05608a |
| finalH8 | 4/4 | 0 | 19620 | eac2be56424bfa0f972b600e4bd4089765fcf4ce23030955209f7fe8d5a5459f | 6855cf83da27fe36c36f93e139f9c58470d77e23ccbc9155bfdbd74bb16d72ea |
| finalH6 | 36/36 | 0 | 85455 | 7e18b4e62756c59d85c8af166cb7987c2769a93245e509769228c82ea5697179 | fcf783b3e648f52c14ef362850607d3e61460d16f4921e13ef62a0059ccfb4a6 |
| finalHM | 9/9 | 0 | 37252 | 45b8581255652888ad783b1a4e3f0760b699c61340473c3ffd51ff503abfaa9d | ec695e7fafa604cfaa181a55e0cd81b6dc2e8b48f36137e8a81bb5c866c75acc |
| finalReroll | 3/3 | 0 | 21032 | 82c635267ebf6b8200b2d915f98efce01ff2f36fcd6be636664f4f20246e29a9 | 3513071cbb8d338cd46e395e7dfa21d4e6d6bf3adeed2ec5ec127a6d1627b23a |
| finalStages | 52/52 | 0 | 58606 | 0c8db62f7034f4ccb4c3f29ea36d868008fcc07f49481869bce07c21d7f224ac | f2a65c2317e3f5f64ec2180334e0dd8852b63d3e1b0861b4db7a512cea6a4660 |

## Candidate bytes

| Path | +/− | Bytes | SHA256 | Git blob |
|---|---:|---:|---|---|
| src/app/game.ts | 6/1 | 294263 | 5f7074c375597b136ad1a973e4346e452ce524666c224711e95007ceaf22b9d8 | 889e9188037e675b445f7da4426dbed4e8402bb0 |
| src/app/hand-bay-cue.ts | 29/12 | 14117 | 8db188735d52173785faee52139bec9505cad9b837d7da6d725fccd3a11663f1 | 3dab29cfc253b0b801e575dd607f8ce905adf972 |
| src/app/hand-marginalia.ts | 44/15 | 85666 | b1044de57840aa3094ef461faaf0910c9f8bdc8dfe626f1ad255cb9f3a1c2337 | ff82a51ec57a3edc387a05dcab7adaa2bc2516e6 |
| tests/app/tablet-key-taps-12417.test.ts | 602/0 | 31870 | 7691655db15ebb1b647fa609acb144d3d1126f4bf1694bf2ff3efd84f6a7c3df | 5ba4b574baff216c50500a0e5bbfe74a8843f19a |
