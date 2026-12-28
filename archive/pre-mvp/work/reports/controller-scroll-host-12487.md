# Controller Lost: the scroll test's window

Candidate based on 46c1a343379d63819488b8359affcff3ec78beb0. The only code change is in tests/app/controller-lost-scroll-place.test.ts:51. The test host now declares `followsPage = false` beside `driven = true`. No game code, imports, extracted blocks, assertions, case names, timeouts or configuration changed.

## Why false

In src/app/game.ts:340–346 and 365–366, only an omitted window follows the live page. A named window uses referenceWindow. The test uses makeCore with a sideways phone or the default wide window. Both pass a specific referenceWindow through windowOf (tests/app/helpers.ts:30–34). The fixture never follows a browser resize.

The test extracts the real refresh block starting at game.ts:1771, but not the outer declaration at 366. The deathPage assignment at 1937 reads followsPage before checking !driven. A missing binding therefore throws even in driven paint. The fix supplies that one host value, leaving the production condition and scroll, focus and paint logic intact. The live mouse fixtures correctly use a different window policy.

## Evidence

Before: the original eight cases ran, seven failed with `ReferenceError: followsPage is not defined` in refresh, and the independent Buy case passed. After: the same eight passed. The sorted file and case names have the same SHA256 before and after: be54ae63ff2c70cb8a6bbe4bf986b88872267b24d2d5201540ee636fd9022d21.

The checks cover the Stats row through keys, pad and pointer return, picture waits, changing tabs, hand focus without a pick, menu versus live interruption, and Buy's separate lists. The original free-mouse (31), click-11901 (4), lift-11916 (7) and early-11843 (2) controls also passed. Total: 52 passes across five files, no skips, todo or marked failures. Plan values and single-threaded TypeScript passed. No browser, visual or full-suite claim. The original error did not establish a gameplay defect.

## Copy verification

Before editing, the physical copy's unstaged diff with automatic index refresh off returned 1 with no patch or error text. Porcelain, staged diff and a separate patch comparison were empty. All 16,560 materialized files matched HEAD by blob and mode. The sparse index matched the original byte for byte, without refresh. After editing, the tracked diff matched the predicted one-line substitution.
