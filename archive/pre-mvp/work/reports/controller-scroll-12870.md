# Controller lost: scroll-place harness (12870)

On a2e671cc3f8ae1d95327d56e680cfe6f867996c5, the original tests/app/controller-lost-scroll-place.test.ts passed only Buy. The other seven cases stopped at the same ReferenceError: fromPortrait is not defined.

The harness extracts src/app/game.ts:1774-1958. Line 1902 reads fromPortrait before checking !driven, but the extraction omits the mutable outer binding initialized to null at line 1008. Test line 50 now gives page() that same initial binding. No production code, extraction boundaries, assertions, timeouts or gates changed.

The same eight cases passed after the edit. plan-values --check and TypeScript --noEmit --singleThreaded passed. A separate stock run passed all 228 cases in the other 17 controller-lost files, including 31 free-mouse cases. No skips, todo cases, expected failures, timeouts or retries. These are local test results, not browser or device evidence.
