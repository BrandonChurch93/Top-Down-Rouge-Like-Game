# Defeat before a second turn: a lookup is not a submission

This is a separate follow-up to W56, not a change to either original fixture. The clock-driven page can compose a result on a navigation key, then receive another resize before rendering. Its old wait handler treated that composition as a result already shown. The first result consequently appeared whole.

## Parent and changes

- Original trial a3ee283bd1662ef77101db977fbd28f7bca0c8e7, tree a5055ed4dee407ac257a2aea5bda3d4364f47b7f. W5 tree 0f640cf5b856998224733dba48f2174d0d692047, W6 tree 6dbcfd03ddd4df458c960d74ee872b64914579ee.
- Exact input W56 tree f9afb5aac9e35436cc2b1f3d7c5f1a796c21a496, reproduced in both orders, with the two reports and fixtures intact. The sparse copy began with 16,489 selected files and 353,588,723 bytes. W56 is a content tree, not a new commit.
- src/app/game.ts before: 284417 B SHA256 56e199072c705f7f65fab400118fd21fbc68a67bbbf2cab8479a905f6973f0f5 Git 2d4a3180e7a9f2fe9b25c4ce7c41e0a8ab0425c9. After: 285253 B SHA256 45d12e0bc0ae86bf8e1bd3d2e49f9dc3ea95f4869097f0de5f8b390eaeaf9500 Git d977099a3298a728aa0a8178e6398d59cfa0a562. Four U3 hunks +19/-3: old/new starts 630/630, 1876/1877, 1889/1892, 2274/2287.
- New tests/app/viewport/result-preturn-11451.test.ts +325/-0: 15626 B SHA256 b72845d9e7ce8979b77ef0ed0535294f87d52263b96e5fef6a977f0f8013d89e Git 5eb501e06858c8c4caa22337f0dede0f063bb7fa. Red tree 0c71f7201a4cc89a894a078490d4ad21f7a874fc; tested green tree before this report 0f0978a13c69da9dd2c9d27983aa7358a3de7c85.
- The lookup used to discard the predecessor and arm the whole-at-rest fallback. Retain the inert page with its own form, family and source window for an unsubmitted Defeat of the same ride. On another wait with that Defeat still current, restore this page and invalidate the composition cache instead of setting wholeFor. The next matching result submission retires the predecessor. A result actually submitted still waits whole (O1928). No change to simulation, settlement, results clock or input policy.

## Route and observations

This is fixture evidence, not a naturally played ride or a display measurement. It uses the result-rise-11420 renderer, scene, kit and world stand-ins, memory save with the revive purchase, showcase seed 20261202 and the same lethal HP setup. There is no injected result, submission, screen, rise or focus. Asset timing uses the layout map and actual files. The clock advances by 16.667 ms per frame.

1. At 1024 × 768 use touch down/up at the drawn center of Ride, then Fall after the prompt accepts input. At the last death-moment step resize to 852 × 393. The cold ordinary case uses 100% text, quiet uses 125%, and the warm control uses 150%.
2. For cold Defeat, release the sideways file, let the binding ask for both strips, and let them load. No result has been submitted. Send ArrowDown keydown and keyup, repeat and shift false. Passive laid and drawn readings change from hud/hud_wave to defeat/defeat_standard with panel alpha zero, without increasing the submission count. Before the next frame resize to 393 × 852 with the upright form cold. The warm control instead submits the sideways result at zero before turning.
3. Before repair both cold waits submitted the sideways result at full panel and dim with the identity transform (panel y 29 ordinary, 45 quiet). Both first native upright results were already submission three, y 166.5, shares 1 and 1. The warm control passed.
4. After repair both cold waits kept the original HUD, scale 393/1024 centered vertically, no live Pause or Main and zero result submissions. The HUD stayed through the upright strip wait. The first native upright page was result one, panel and dim both zero, y 193.10416666666666 ordinary or 166.5 quiet. Every share through rest plus one frame matched the data-derived cubic curve. Dim completed at +15, panel at +18; quiet completed both at +9 without motion. The warm wait and new native page stayed whole without rewinding.
5. On each cold native frame focus must belong to an enabled visible control, not a particular ID or order. Main placement must match its drawing. Fall advances the gate once; a touch on Main returns to Main with one ride counted and none active.

The fix does not depend on ArrowDown. Static inspection only: other page intents and pad navigation call refresh (game.ts:2342–2360, 2550–2583); pointer lookups do too (hand-pointer.ts:128–141). Repeated lookups alone cannot mark a submission (game.ts:2287–2292). Confirm or a hit can still leave an already laid result before a frame; this change adds no press lock (043.7). It does not prove cold Victory, a restored result without a prior HUD, mixed-device sequences or physical timing.

## Native verification

Node 20.20.2, Vitest 5.1.2, independent unfiltered stock invocations, one worker, no file parallelism or filesystem module cache. Red and green used the identical new file and names. Each existing viewport control ran separately once. No retries, skips, todos, timeouts or marked exceptions. All hashes below are SHA256.

| File or phase | Passed | Exit | Seconds | stdout | Native JSON |
| --- | ---: | ---: | ---: | --- | --- |
| red | 1/3 | 1 | 11.121 | 2652 B 918f021d669523470a6ae745ab08a92deb3060eeb1bb6098b8d9cea50c429f79 | 6510 B cbcfa05abb0721dccb093c97d960913b0bbf4592e7b07a6f0ad8ba2337744ef5 |
| green | 3/3 | 0 | 11.357 | 2490 B 389f07fc922a0374110b46e3c526d59a46e51ea6d59225cb00817c4a9935741f | 1557 B c53af58c920a3117f2534a629e8f2baf753f0c95d75bc187a451dd8ed0dd6e7c |
| result-rise-11420 | 3/3 | 0 | 11.312 | 924 B a990083e70cc4276728aac011d546b321970bdac3f648129af784c9fb9f4c4dd | 1521 B d34f1f4560fe6eb0f5c437d3353237eb2d187e03e735f2ed10510690c68bfb8c |
| turn-cold-result-11312 | 6/6 | 0 | 13.588 | 3512 B ac67abb4bc9cfafe167e6431fe87ec00c4d80642158065b0c0ff6349699439c2 | 2353 B c006ec7f7b2b36bbd14a9b6ca98bb62e03050935d41ec098919720fbfe6a1943 |
| turn-result-11297 | 5/5 | 0 | 10.608 | 4771 B 8ba1e4628b7ab7d693f7ad18676360806e427db61107d2092f85c2616ec80508 | 2066 B 7581de541e0dcb14ee3b9ae8ab8748414d6e8cf4ce05a57aa426fb7b4386c7e7 |

Red stderr 8058 B 416288638735d83b33ec304ee1f0ff43f9bacb13aaa79b61669e4b7022c7a78c, assertion failures only. Each marked file 21 B 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1. All passing stderr streams empty. Total post-change 17/17 across four files.

Plan values --check exit 0 in 0.065 s, stdout 336 B 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725. TypeScript 7.0.2 --noEmit --singleThreaded exit 0 in 32.097 s with both streams empty. No full suite, build or browser run.
