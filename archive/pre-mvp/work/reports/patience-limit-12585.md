# Y12585 · Five real-loop tests now use the named limit

Base: b6e5adfdf600f977aff3145f5ef6b668ae2e20e9, tree 2d02dcdda3a40d158bb64191b71e26d6218ebebe. This is a test-only candidate. Both files step the game loop, so their first import now loads tests/ui/fit/limit-loop.ts, which selects RIDES_LOOP_MS (240,000 ms). The two hand-new-exit cases no longer override that setting with 30,000 ms. The three tablet-new cases previously named no limit. No assertion, case name, runner, guard, threshold, exception, gameplay, data or ride changed.

## Evidence

The prior Y12553 guard run on this base found 10 cases below 60,000 ms: the five kept tap cases, two hand-new-exit and three tablet-new. It also reported a separate collection failure for g2-lined-well (1,253 files, 14,861 rows). That run did not measure individual loop durations. The new checkout included the one source record the binder reads on import: assets-src/ui-kit-hand/well.lined/well.lined.json, 3,308 bytes, Git 257eed6a17d01727946ffc1f012e85d19b0cc8eb, SHA256 41f12c8d166733eb61453371ef4e2e9a373902fe0e6c331609f08c27f7933de4. No fixture was substituted.

On Node 20.20.2, TypeScript 7.0.2 and Vitest 5.1.2, plan-values --check passed in 59 ms and full tsc --noEmit --singleThreaded passed silently in 33,018 ms. The first single-worker run passed 8/8 in 11,021 ms: hand-new-exit 2 (646 and 558 ms), tablet-new 3 (549, 380 and 325 ms), g2-lined-well 3. The separate unchanged patience guard passed 5/5 in 277,905 ms. It checked all 1,253 files with no load failure, collecting 14,864 cases without executing their bodies. Only the five tests in tests/app/tap.test.ts remained below 60,000 ms, exactly KEPT. The guard verifies the floor, not a measurement of the individual 240,000 ms settings. No outer skips, expected failures, retries or timeouts.

## Pins

Each file row gives bytes, Git blob and SHA256. The two-test-file diff is +4/−2; git diff --binary --full-index SHA256 923a971b603ca494ae0b8804b967afb9f14ea50120cb5d96e69ba83a16763d29.

- tests/app/hand-new-exit.test.ts (+3/−2): 12560 106ce1cb9af2872ff863be2a3b84155cc347f390 19c96246a6158b009a578da784b476a5ffe5b991018e01ccc3bdea1b94bbaca6 → 12577 97c1cbe51ad7680e5cc7617252162d93578a4711 30295b06bc3bf8bd54c8a5031202f77593b54828fc8487c4b85edcf45351c3a7
- tests/ui/tablet-new-9455.test.ts (+1/−0): 5749 fae92b0c3f8e03ccdfcafc08e8245d14dc0d57c0 a4608aaaddd5878be8f5ebaefe521ee13263d03e009e8370d942bf24e11cce7e → 5776 0850cad988f890009f35eb1f9886b8ee97781111 aa1844ca1cd46d15827861510633dc5148a6043a7903bf765e30d923c5424da9

Native JSON SHA256: focus 4b1339321b9194b6a0a3d3cbdeb4710672688dba10db118be48324c84d26cc03; guard 1b1c7c4022d86d4b49c9ab421aa0e9c39050677e47bdab5f07046d8dd882e7cf. Identity SHA256 over byte-sorted relative filename, space, fullName, LF: focus 0ee5f3a364372bcc85845c1dc15b1829e25b07fdf5c288474f1c7fbb4a5afd86; guard 24f3228fbfaf49a7415019b76b0833f80e6146109fe8981418e9fc17e108a86e.
