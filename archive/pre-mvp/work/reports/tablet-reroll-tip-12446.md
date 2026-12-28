# Tablet Reroll cancellation at 150% — Y12446

The no-op cancellation moved “Choose a weapon or relic” from beside LEVEL UP to below it on all five subsequent submissions. Nothing was spent, awarded or credited. The single failure is the lane comparison, not a requirement to show a second lesson or to keep a caption in a fixed spot.

## Reproduction

Baseline: `trial/phase2-12372`, commit `e957ecbda1c910467c0f3f169d57e5e1aef57fa8`, tree `d60cf275479d8a28d853640a864e72a650202e89`. No production changes. One new Vitest file, `tests/app/tablet-reroll-tip-12446.test.ts`, covers the gap between the mixed 125% release test (12257), the seeded paid swap (11385) and the pure-touch immediate card selection (12363).

The test uses the app's clock loop, save system with an in-memory door, real layout, touch handlers and simulation. Like 12363, it supplies host boundaries for the window, stage, art and scene. It inspects the composition at renderer submission, not a cached control read. Node events model the order of the trusted touch sequence seen in Y12433; they do not establish DOM trust, hardware timing or actual pixels.

At 1024×768 and DPR 1, touch Settings → Display, drag the list, increase text from 100% to 125% to 150%, return and touch Ride. Earn the first hand normally. Wait for rest and an open input gate. The cards were Knight's Lance, Blight Curse and Troll's Heart, with one New badge on each offer. The open detail pane is not a fourth card.

At the enabled Reroll centre (386, 695.25), send a primary touch pointerdown and matching pointercancel 10 ms apart with no render, gate step or world tick between them. This models the boundary between Y12433 pictures 828 and 829. The following observations are diagnostics, not absolute coordinate or tick assertions.

| Submitted rest | Gate tick | Ride tick | Lesson plate (x, y, width, height) |
| --- | ---: | ---: | --- |
| Before down; input opens at 641 | 645 | 621 | 690, 117.25, 286, 108 |
| First after cancel | 646 | 621 | 306.5, 209, 411, 48 |

The heading did not move. The test compares the instruction lane relative to that heading. Before comparing the five lanes it checks the same hand, operation, offers, open card, badge counts, gear slots, gear art, ranks, build, awards, charges, ride tick, action history and lesson credit. The instruction remains readable; no tool help appears. A real long press is different: the test allows relocation when a visible caption needs space, checking that the two texts fit separately instead.

## Single baseline run

Node 20.20.2, npm 10.8.2, Vitest 5.1.2. Stock one-worker command on this file alone, no filtering or retries. Exit 1 in 13,104 ms; 1 file, 3 ordinary cases, 2 passed, 1 failed, 0 skipped, todo, as-marked or timed out.

- FAIL — `150% touch: cancelling Reroll between draws keeps the resting lesson in its lane`. Line 270 received five “below title” lanes instead of five “beside title” lanes.
- PASS — `150% touch: a held Reroll can share the page with the lesson without spending`. Holding through the configured threshold displayed help; lifting dismissed it without a redraw.
- PASS — `150% touch: the unprinted charges lesson waits for the next earned hand`. The first selection credited FIRST_CARD alone in the app and save. Steering the floating stick toward actual gems earned hand two. CARD_TOOLS alone was due and printed there, without early credit. This case stops at second rest, not a second grant.

## Readback

The planned byte-sorted relative path, space, full name and LF list matched the native JSON exactly. Its SHA-256 is `d2c50fab07379973dadbfc3d67a4fe7b0d921284e0916dd9a4fb93b904b35123`.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| Test | 14848 | `eec6a55d46aa1a5ac1bfdaac6e1815bead069e21641e149ba2285f8703137643` |
| stdout | 1646 | `67ac4ef8af6ae38f6615185e1e3a9dd530449a2388ce97111738bbea183e482b` |
| stderr | 1285 | `99e95c9156f440e627bbf7eedaf90aab7321f748fb4f4cddf6372a052c16de71` |
| Native JSON | 1920 | `8fe2e3158cfcaf9a87ba867b848c2e59dd833e50ca58d03dff83f4cae2dbca18` |
| As-marked JSON | 21 | `318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1` |

The baseline used an ordinary regression assertion with no candidate fix applied. Its original report (4278 bytes, SHA-256 `2acb1fcda936828afb20cfc87a3b6775bb689f85095c465c1dc30ed7d1573130`) and native evidence are retained separately.

## Y12417 candidate: still red

One fresh STOCK run of the unchanged file exited 1 in 13,193 ms. The same cancellation case failed at line 270: all five submissions put the lesson below the title instead of beside it. Gate ticks, ride tick, first two plates and title matched the baseline above. The unchanged-hand checks passed before the lane assertion. Held help and the next earned hand both passed. Native membership matched the baseline ledger exactly: 1 file, 3 ordinary cases, 0 skipped, todo, marked or timed out. Stderr was byte-identical.

| Replacement under src/app | Bytes | Git blob | Added / removed |
| --- | ---: | --- | ---: |
| game.ts | 294263 | `889e9188037e675b445f7da4426dbed4e8402bb0` | 6 / 1 |
| hand-bay-cue.ts | 14117 | `3dab29cfc253b0b801e575dd607f8ce905adf972` | 29 / 12 |
| hand-marginalia.ts | 85666 | `ff82a51ec57a3edc387a05dcab7adaa2bc2516e6` | 44 / 15 |

Each blob passed size, SHA-256 and Git ID checks before copying. A preliminary verifier variable collision compared the new game.ts against the old blob, stopping before test launch. After correcting only the in-memory verifier, preflight and postflight verified the original selected tree with saved originals, the three replacements separately, the index, locks, dependencies and unchanged test. The test and report remained the only untracked files.

| Candidate output | Bytes | SHA-256 |
| --- | ---: | --- |
| stdout | 1652 | `8240bc2a63493e6eb9dc3b2fcd98a36ecdb5daa776e8795eafa7a90c3fa7e1a4` |
| stderr | 1285 | `99e95c9156f440e627bbf7eedaf90aab7321f748fb4f4cddf6372a052c16de71` |
| Native JSON | 1929 | `db259f1ed014eb765c2d267bd93d48ef74232f4711e6e2250451f957546c5949` |
| As-marked JSON | 21 | `318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1` |

Static diagnosis, not an instrumented branch trace: the changed opening path in hand-marginalia.ts:863–866 and 920–922 requires mixed input and keyboard history. The new bayTapped call handles an accepted tap, not cancellation. In unchanged hand-bay-route.ts:172–189 and 235–248, returning without a touch token or an already returned page requires a displayed tool sheet and a read receipt. Cancelling between submissions produces neither. This can discard the special layout before drawCistern at line 266 even though the hand did not change. The pure-touch return after cancellation is the path to investigate separately from dismissing visible help.

## Phase 3: controlled repair

C passes both event sequences and the six control groups. This is a native app result on e957ecbd with the Y12417 triplet and the four changes below. It is not a PAGE capture, an independent checkout of 12452, or a merged build. All four preimages match the supplied sizes and Git IDs for 12452 src/app tree d5f3bb692f7bb207255b8baa82fbc0ed8898de75. The hand-bay-cue.ts overlay remains exactly Y12417.

### Evidence by attempt

- A: the cancellation observer restored the first frame at G646 only. The next four moved below the heading, failing line 270. The one-use signal did not survive normal rest animation. PLAN and TYPE passed; the unchanged three-case file ran once. Bay SHA-256 e37baed7fdbedbf9e51a7432c5bc53962025c77dc808678a97c058d3f1e60193.
- B: a visible return can prove the next fresh layout while the same hand, owner, display and quiet generation stand. The proof uses the existing resting pointer for animated pips and rays, not another credit submission. All 147 planned cases passed; case-list SHA-256 eb14b5188d9741c95ea645026de007a314c67daf4e54cf59347954edc457cc8b. Bay SHA-256 5db75d713c57e8660364d08e00ef4ff92a2de9946605e0a08041244592cd3277.
- B, separate sibling only: `150% touch: the lesson keeps its lane during a short Reroll press and after cancellation` failed at line 266. The original case intentionally had no submission while down. The new case starts at stable G674, checks submissions at G674 and G676, cancels without a render in the handler and checks 40 untouched submissions at G677–716. Ride tick remained 621; input opened at 641. The lesson shifted below the heading on 2/2 down and 40/40 post-cancel submissions without a caption. No other assertion failed. Copied line numbers were removed before the first run; the sibling has not changed since.
- C: the sibling records 0/2 and 0/40 shifts. Each sample checks the hand, offers, badges, equipment, charges, actions, awards, credit and ride tick. The original case keeps the prior lane on all five frames. Visible help and the later earned lesson both pass. The tests compare placement relative to the heading, not absolute coordinates or an animation deadline.

### What changed

Game forwards a local cancellation callback through tabletRoute. Marginalia checks a sole accepted primary touch cancellation at 150% on iPad, interrupts normally, then supplies a quiet check bound to the new generation and owner. Its normal idle predicate still requires touch. While down, a read-only predicate consults the existing sole-contact observer. Bay observes the exact enabled Reroll on a submitted first offer. It requires the same waiting tap and rest, no tablet touch token, no sheet or mixed input, and a valid visible proof. A hit refresh is not a submission. Only successful matching presentations renew the evidence. Real help uses the normal sheet path. Another down, loss, changed identity or failed ownership cannot renew the proof. Passive presentations do not call raw.submit. No new listener, map, timer, synthetic tap, cancellation redraw, renderer special case, lesson text, credit or spending change.

Neighboring controls include “A real Reroll leaves the tablet replacement on its ordinary file and one charge is spent”, “Unsent, replaced, changed-pointer and stale tablet reads cannot borrow an old landing”, “Interruption disarms the held read and resume requires a new guarded tap” and “iPad 150: Reroll read on both hands, native Tools, Longbow and restored Censer pick”. These do not exercise every possible gesture on the exact G674 path.

### Private pins

| Path | Preimage Git ID | Bytes | Final Git ID | SHA-256 |
| --- | --- | ---: | --- | --- |
| src/app/game.ts | 889e9188037e675b445f7da4426dbed4e8402bb0 | 294289 | 76e6468cdc7f0f143f19119ded915511f69536b8 | d206ccf6d66d22c355f43a94a52ef1a8c3e854280a93d3bf0b82663011fd8086 |
| src/app/hand-bay-route.ts | e0d029848b81901ea62be130805e8ffa2e2111ff | 22479 | 91e90db1e034ad5a04e86b15354207aa50578cd0 | 65fc0f345df915b99d0839b5060b6a5473eed8f23086b6309aff4ee819c86730 |
| src/app/hand-marginalia.ts | ff82a51ec57a3edc387a05dcab7adaa2bc2516e6 | 86784 | f4f8249afdde7e6b047a67effb054bcd0ece7b00 | 8d46a40ee110d6c86d55b878517280a1d6a4888d965f2e933c2f275c7e8b5877 |
| src/app/hand-terrace.ts | 7fa87812b0b98f061b6429c53b4a08cfa1bcb910 | 40475 | d0fc1545b1504e34860cb8e7d7003ebdb5552c00 | 206bb60ea8bd8eed54333bcc6939cfe262b53f5d500e47722241226742081180 |
| tests/app/tablet-reroll-tip-12446.test.ts | — | 14848 | f06d6201c3d7c9386595a2ed796f4cd099895fcd | eec6a55d46aa1a5ac1bfdaac6e1815bead069e21641e149ba2285f8703137643 |
| tests/app/tablet-reroll-rest-12446.test.ts | — | 12184 | a534dd081253ef68748e9117fae96628dc0e4271 | e933587d2ede3b094247636cf687f8e88b7b2e995cd3f82d0689dee88b7c69ee |
| tests/app/tablet-key-taps-12417.test.ts | — | 31870 | 5ba4b574baff216c50500a0e5bbfe74a8843f19a | 7691655db15ebb1b647fa609acb144d3d1126f4bf1694bf2ff3efd84f6a7c3df |

### STOCK results

C: 12 files, 148/148 ordinary cases. Byte-sorted path/full-name inventory SHA-256 df4b16589d07539ea08a80f54dabf633024100063b5b287ca5b589b1374310d9. Planned and native inventories matched. Zero skips, todo, expected failures, as-marked cases or timeouts. Each group was a separate command with no filtering or same-source reruns.

| Group | Files (without .test.ts) | Cases |
| --- | --- | ---: |
| g0 | tablet-reroll-tip-12446 | 3 |
| short / g7 | tablet-reroll-rest-12446 | 1 |
| g1 | tablet-key-taps-12417 | 43 |
| g2 | tablet-reroll-release-12257, tablet-second-contact-12256 | 4 + 2 |
| g3 | tablet-key-seats-12363, tablet-mixed-11145 | 12 + 9 |
| g4 | tablet-bay-cue-11306 | 15 |
| g5 | ui/hand-bay-route-stage, ui/hand-bay-continuity-stage, ui/hand-cistern-stage | 13 + 12 + 7 |
| g6 | hand-tablet-earned-tools | 27 |

Unprefixed runs are A. Each PLAN stdout was 336 bytes. Empty streams hash to e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855. Each as-marked JSON matches the baseline SHA-256 above.

| Run | Exit | Passed | ms | stdout SHA-256 | stderr SHA-256 | Native JSON SHA-256 |
| --- | ---: | ---: | ---: | --- | --- | --- |
| plan | 0 | — | 52 | 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725 | empty | — |
| type | 0 | — | 29559 | e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 | empty | — |
| g0 | 1 | 2/3 | 13114 | c988187fe84578bd4bd609d4e36a8e80d506262fd9b285deaec2a165ddc78dda | 99fc9a5f551a48a39402e89580a63af3240a1d508cd44d39cb5d0f2dcd7fd5b6 | 30c3059e24149f2d4c532b1a99c75321b34c9e04b4879bfb3aef74548fdcd659 |
| bplan | 0 | — | 51 | 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725 | empty | — |
| btype | 0 | — | 29640 | e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 | empty | — |
| bg0 | 0 | 3/3 | 13196 | 8650d5a483995b7cc871198d5a3faffc8c2eef0da41787f30fd3866444beabaa | empty | 4dd2a16ba2f9a1fbbaf515b3aa20ad51d14bcfba085c11712e9fbddcb6bdd5b8 |
| bg1 | 0 | 43/43 | 109431 | b56678a6baea492d9636a36e380e5c31b4c16342e7550de90148ba35f26b3fef | empty | 3e61003b0c7a2c4a0d82d92d4829066ef3792dd88b6be1be664e21daa1e9a5a2 |
| bg2 | 0 | 6/6 | 27694 | 16619aff1692e3a828a1dfd0d75568781ec1a7880343a08789219ce0523f014c | empty | dee0209b76679bca8286a2c226660c3f242d875d01b06ed02e64c264667285a6 |
| bg3 | 0 | 21/21 | 65332 | 62edb3242d33072413123eb0ea147288df88577542a6bfbf79c6ff27881bfe38 | empty | d706809d2ae2ab2d4b246fefe4252bc7618dec68d168c9447f5da85327d9db61 |
| bg4 | 0 | 15/15 | 30055 | 8802726d90ad37d21a2ed6bfbfe37b7423499e177a77f760cb124336a1eedf79 | empty | eadd64b6e78b2c87a1fd921b4c4212135b235e3155f9f9498209617b467bbc76 |
| bg5 | 0 | 32/32 | 31059 | 86ddb8d7f17f90ccd2e24d36efce921a42cb250cadc3ed624cb6c7deb1472132 | empty | 69366bb6f81696b7ff77ffef6d63a7d99510e6e7711f545d7b5f828afcee03d4 |
| bg6 | 0 | 27/27 | 21646 | b221b4f44740922722e361fc4e6ca147ecd3ae963587622c21e11cdc709e03a8 | empty | 2039b91a606b7dab51a2f9cafdc81aad48bf747d58b99b77c429d010efd217de |
| bshort | 1 | 0/1 | 10582 | 59065a5dcf4f8ef5722739d4713d0b86578240ae1a6b63bd86ce9a60f72a3204 | c0e6d250fef385045d367b07a348e9debb3c2d0a8c33f7baaccde5e031c1da26 | 0d804add05a5f39f1de5f3dcef5df7afbb54f111d51d86d00d0081a05e8a9a06 |
| cplan | 0 | — | 50 | 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725 | empty | — |
| ctype | 0 | — | 29487 | e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 | empty | — |
| cg0 | 0 | 3/3 | 13685 | fe25e7c83cb2794ab8a2b5784601895cb318560cd1d36e134b208867c7d76aff | empty | 2c59833745898e4e809741c73549468c41d477ea296985871e29d2e098c82edf |
| cg7 | 0 | 1/1 | 11332 | ba7537bf18c5681b7c96d1566299d73e41a23ee5b30d87b3533946643d294b64 | empty | 9129efdbad3a4dafbc2e1545485f36de6b7b20e89f63c5502ba4913e7e7e4b5b |
| cg1 | 0 | 43/43 | 109230 | 55c07ad583929f3ef79b0ef78b6c703ec2bc5173cf5411c3bef5a73bc7342a29 | empty | 006fbd7be4fd513885b9dc7275299921f4704270010f0891fe0ced0a675c085d |
| cg2 | 0 | 6/6 | 27531 | b9944bac969e632e00749b449539c3619b62ddcb4051753ffba708498dc03924 | empty | 23329c6d1d9550d8c3e6f27b6cd7fcb988a5b42d6d883dce7e0cbf9a215d6956 |
| cg3 | 0 | 21/21 | 65802 | f010e0ce54e906e0b69eb72e4faea6ab7dc691376ab1c3a307e00adf833f5482 | empty | c2137789be6d7756e24624559316b411aaa883e46e8d0743a8e5431b1c678a78 |
| cg4 | 0 | 15/15 | 30247 | 31dd8c868c36bf7f58d7dd4156f627058d85dd495c9ceaf9d5cd5bc0ecb9d921 | empty | 80447bf3f7cc5e97dcdf27e4a31b97b9b2f3e7a06f42cfd0957f73639eadcf3c |
| cg5 | 0 | 32/32 | 31381 | f1ef79582f92196183eebe84e162a3b72fe1332bcfb3d01d3b3f8aa6ff9c26b2 | empty | 8ebdac55edc6810e3efa62007d69b1ce50881368a55f9ab30f95c47aa297097a |
| cg6 | 0 | 27/27 | 21659 | 099422c58ab2ede85066ca1ff8cc50607a0e5fbe83a9a3228f2b6a3cbff41aca | empty | c28f7052e8cbf26ba38ddff549428f1ef12d73449b198f8a41a868feb3d0aae3 |

The seven assigned heads matched, including agent/tablet-key-taps-12417 at fb2f73dff3596211fbd45276d100ca6896682cfe. Minimum observed phase 3 PLAN, TYPE and STOCK guards were 17504 MiB effective memory and 85234 MiB disk free. Original tracked bytes were checked with saved preimages for the five overlays, replacements separately, with original index, runtime, locks and dependencies. Only the three tests and this report are untracked. All evidence and earlier versions remain private. No branch switch, staging, commit, upload, browser, PAGE, build or image generation.
