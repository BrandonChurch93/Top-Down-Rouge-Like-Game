# Controller loss: restore the hand test host

Base: 1ac669f1e848b70f1469d8f3e23cd1042a5eeeaf. The first hand paint threw ReferenceError: HAND_STANDARD is not defined before controller loss. The page imports the constant, but the test extracts refresh without that import. The test now imports HAND_STANDARD from the same UI module and supplies it to the host. No production code, assertions, timing or fixtures changed.

Single-file stock Vitest 5.1.2, Node 20.20.2, T5768. Native JSON receipts (bytes, SHA256):

- tests/app/controller-lost-scroll-place.test.ts before: exit 1, 6900 ms, 7/8 passed. Only the hand case failed at 187:19. 4708, 8d9e90a93f09e37d68c736d23683cd05b42ed642defbf79b2566e8ce2f16100b
- Same file after: exit 0, 6914 ms, 8/8 passed. Resume restored the selected focus and retained the identical hand overlay. Stats scroll and return checks passed. 4010, 1da50487a7512ffcce7f01c0fcdb831498bea091cdb7149ef59b04c43e153c60
- tests/app/controller-lost-free-mouse.test.ts: exit 0, 7120 ms, 31/31 passed. 14069, a0d4b577cf37cef3d942bb2aede8e1bc97e7c8145baec4c12d4d61b50df33118

All three runs: exact case membership, no marked, skipped or todo cases. Plan values matched (57 ms); TypeScript 7.0.2 --noEmit --singleThreaded passed (32688 ms). These are focused checks, not a full suite or device run.
