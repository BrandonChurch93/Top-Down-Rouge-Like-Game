# Tablet first rack: 11969

The first earned hand now keeps the combat rack visible while the cards rise. On 11870, control 11840 passed, but frozen regression 11948 failed at both DPR 1 and 2: 12 slots in combat, none on steps 0–47, then 12 at first rest.

## Decision

The rack belongs to the current build, not to a particular combination of offered cards. For the first full-motion opening at 100% text, reuse the native rows on a fixed 1024 × 768 touch tablet. Verify the actual density, zero raw insets, designed safe area, original layout and uninterrupted idle pointer. Exclude pending windows and refits.

The rows-only path returns no touch for a pick. Existing paths retain their touch behavior. Attempts 11959 and 11963 stopped before tests: TypeScript reported TS2322 at game.ts:1896 because the inferred touch lacked the required fields. Attempt 11969 kept the 11963 row logic, declared the full filigree return contract including unchanged and paid results, and returned the fields explicitly. No game.ts change was needed.

## Evidence and limits

The unchanged 11948 test earned Lance, Blight Curse and Troll’s Heart with showcase seed 20261202. At both densities, every entrance submission and first rest matched combat: one set of 12 opaque, unobscured slots with the same positions, Greatsword and rank. FIRST stayed visible, New appeared at steps 24, 29 and 34, and the second lesson joined at rest. The build and gate checks held without a pick.

Plan validation and type checking passed. All 39 cases in 14 files passed in 11 serial groups: 11948 (2), 11840 + 11848 (5), 11300 (2), 11384 (1), 10643 (1), 10698 (3), 11253 (6), 10345 (2), 11750 (3), 11763 + 11783 + 11828 (5) and 11145 (9). No marked or omitted cases.

These are focused checks of submitted layouts, not browser pixels, physical hardware or the full suite. Gameplay, input rules, awards, saves, datasets and stored rides are unchanged. Stored rides were not replayed.
