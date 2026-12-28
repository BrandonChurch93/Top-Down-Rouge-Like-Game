# Landscape flight clearance · 13388

Trial 13373, 5af265d38b833e5d2cac055858ef5f028f544491. Both earned sideways touch picks now clear the submitted text and arrive at the first combat picture on time. These are 852 × 393 app submissions at Text 100%, not browser, hardware or raster evidence.

## Scope and decision

037:29–35,104,132/138 governs the clock and handoff, not a straight segment. On the previous private 13367 candidate the original tests failed only “flight to native art” (13151) and “route” (13243), each on 9–22. That 13349 landscapegroup run exited 1 in 18974 ms; retained stdout, stderr and native JSON SHA256 respectively:

- edaac50c11d20c0c385253299caa4cef0c324b607a63c5a034a7198a0f1dc6e1
- 5307a94748b0c406688e671071ccb1b57ed3935ce9247d56928a206ff6cd11f6
- 5012cefaffdef99d6237f2847ba69a04160720e16201eb0bf9b5af854cb7cadd

Only those two assertions and supporting observations change in the earlier tests. The separate landscape-ink-13367 regression is byte-identical. No fixture, generated case, input clock, label, obstacle, slot, selection or award implementation changed. Only the moving copy on an eligible native sideways departure changes. The original cue supplies the valid endpoint and flight share. The route leaves below the kind, rounding the corner outside the text before rising. A side label needs an early shrink and dip; an overhead label does not.

After RED, the exact 14434-byte candidate (97275c0ced6f54cd3d805e2ade9d82b8e4b138646e5e3ef78f734b0a3bf810b9) was restored and compared byte for byte. Its Censer side had exceeded the ordinary curve on 17–22, worst +0.407004 px on 19. One correction (+4/−1 versus that candidate) caps the dip route at the ordinary cue width and insets both axes by half the excess. The maximum measured center difference versus the previous candidate was zero for Lance and below 4e−14 px for Censer. The final source is 14611 bytes, 5ebc7a8c65d4d305a20a81c88fb46f1278e46c324f64771d172225db10a76521.

## Independent guards and results

Both tests compare step 8 to the stationary source and 23 to the actual first HUD inset, not the larger empty slot. They keep the original per-step source, labels, brightness, safe area, rack and single-grant checks. Exact ordered keys 8–23 and 16 measurements reject omissions; the launch, fall, land and choice length tuple is 8, 9, 23, 24. Every adjacent center distance must be positive and at most half the observed source side (31 px), excluding stalls and direct jumps. A straight shot failed both real baseline tests: neither witnessed the left turn while vertically crossing Weapon. A missing passage or out-of-order rise fails the ordered witnesses. No production path function or intermediate coordinate table is used by the tests.

On every flight submission the signed gap is the greatest of the four axis separations against each visible text room and lesson plate, as in tablet-flight-10814. Any obstacle closer than 2 px fails, including touch or overlap. The chosen type stays in its measured room with the prescribed light; the separate ink regression also checks the badge backings and Mutation. RED: 22 intersections, Lance Weapon 10–16, New 12–15, Mutation 12–13; Censer Weapon 11–15, New 10–13. GREEN: none. These are conservative rooms, not counts of obscured glyphs.

- Lance: [183,161.5,62] → [48,61,24] (x,y,side). Weapon above the art ends at y=157.5. The copy exits below it, crosses its height on the left on 17–18, and clears above on 19. No sleeve cap. Ordinary smoothstep dimensions on every frame. Min gap 4; adjacent centers 3.252–25.029 px.
- Censer: [183,148.5,62] → [78,61,24]. Weapon spans x=126–177 and ends at y=162.5; name starts at 214.5. Raw gap 52; the whole copy stays in [164.5,212.5] during padded horizontal overlap on 13–17. Sides there: 47.309, 45.701, 43.375, 40.540, 37.376 px. The center passes inside the rail on 15–16. Right edge clears x=124 before vertical crossing on 18–19; above on 20. Min gap 2; adjacent centers 1.524–28.842 px. Square and shrinking between endpoints; side deficit versus ordinary 0–8.240688 px (worst on 11, limit 9), exactly ordinary from 17 onward. No overshoot permitted.
- Combined ink ride gate/combat clocks 578/542 and 1137/1067. These are distinct from the individual older rides. Observations apply to discrete submitted frames only, not arbitrary interpolated time or untested layouts.

## Verification

Fresh T profile, pinned Node 20.20.2, npm 10.8.2 and stock one-worker runs. Both plan checks exited 0 in 55 ms each (336 bytes, 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725). Both full single-thread no-emit checks exited 0 with empty streams (31447 and 30740 ms). Identical sealed tests before and after the source edit. No retry, pending, todo, timeout, unexpected assertion or as-marked case.

| Stage | Files / assertions | Exit | ms | stdout / stderr bytes | JSON bytes |
| --- | --- | ---: | ---: | ---: | ---: |
| redgroup · ink, Lance, Censer | 3 / 3 failed | 1 | 20073 | 7582 / 10340 | 3216 |
| postgroup · same A | 3 / 3 passed | 0 | 20341 | 22539 / 0 | 2041 |
| controlgroup · B | 6 / 9 passed | 0 | 48886 | 107649 / 0 | 4546 |

B: landscape-fall-13228, portrait-long-press-13199, pc-return-labels-13242, pc-return-choice-13318, pc-return-default-13327 and tablet-flight-10814 (four rows). No broader suite or browser run. SHA256 in stdout, stderr, native JSON order:

- RED: 43085be0de8009fc34b7a365a72c5b0b1aa2143c3368e4d7eb0b2393919457a1 / 98dca85dab6cdbb731166778a38868ca1dc4079c06b7355fbcc5ef808312430b / 38f6032fe40d5ef629f8339be9ee1cbdd0971f7a0c41a87036bc99dd71271e1c
- A: 58f15b82b1ccc4cd9437c426726b751bf1006008f8b4a66c387a13cbb2469a97 / empty / 788a896495bd8b5db90ffaa92c21767ccf514a3c01b75aa471c008a12582b0bd
- B: 716eebd6b5ce6478c2a90e78f52514bc8063ee7a13f8680d956753b099a00219 / empty / 008abaad9fef1d921edbcb475013e417813af04101b33dd5b1e7288d87993ae1
- Empty stream: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855. Each as-marked record: 21 bytes, 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1.
