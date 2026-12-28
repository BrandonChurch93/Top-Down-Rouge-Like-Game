# Gate evidence, Phase 2: M12.17 and M13

MEASURED on Dec 22, 2026. Base: `40919ba5005996b1f85b0218f126c685e028b74e`. The test-only commit `4191d01084185f031c23b9eb7241958578cad9d5` adds regression cases in `tests/tools/gate2.test.ts`. The fix changes only `tools/lib/gate2.mjs` and `tools/packs.mjs` plus this note. No change to the simulation, data set, settings, stored rides, plans or approved pictures.

## Decisions

- M12.17: `game-plan/STORES.md` lines 184 and 621 and `tools/store-seams.tsv` row 17 require two proofs. Among tests tagged M12.17, match the owner file and the start of the leaf title for the freshly saved false flag and for equal rises. The real suites contain other leaves: a later save or a charge check cannot substitute. A missing proof reads NOT BUILT; any named failure still wins. A future rename must keep the identifying prefix or update the gate and fixtures together.
- M13: the packs command can run tests even if it cannot summarize its output. Require the record to name the separate proof directory, with positive safe integer file and byte counts and a lowercase 64-hex SHA-256. The writer imports the path from the same module as its test reader so the two paths cannot drift. The empty, unbuilt case still reads NOT BUILT. This checks the record, not the files on disk.

## Proof and limits

MEASURED: one native Vitest 5.1.2 run per state on Node 20.20.2 (npm warned of an unsupported Vitest engine). Both ran only `tests/tools/gate2.test.ts` with approved references required, npm offline, Git lazy fetch disabled, one worker, no file parallelism or filesystem module cache, default and JSON reporters and the as-marked reporter. All 172 approved entries matched their manifest and key records.

- RED: exit 1. 93 passed. Four incomplete pairs returned PASS instead of NOT BUILT; ten absent or malformed output summaries returned PASS instead of FAIL. JSON SHA-256: `3ead57fe5c9db72b6c95bb56df1452f01e04c27637f3cf58b7782561139aefc3`.
- GREEN: exit 0. The same 107 tests, compared in order by ancestor titles and leaf, all passed. No stderr. JSON SHA-256: `138f3df2d7d188bf41a7c59b2375c9605d65439833da3e0ff5bd9d10547ecf79`.
- Both runs drained, with no skips or expected failures. The test file remained at blob `8c186bdd9a4a6196e011da6241da357b481d29a1` for both.

UNKNOWN here: the full gate, actual save and rider runs, proof and showcase builds, and replay results. The reader tests use synthetic records; this is not a Phase 2 gate pass.
