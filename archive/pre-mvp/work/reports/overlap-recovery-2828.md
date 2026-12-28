# H7: keep the warning until the latest checkpoint is saved

On trial/phase2-2819 (d0b23422), a completed pause write could clear
"Progress cannot be saved" even though a newer background checkpoint was
still in memory. Addendum 015 rule 1 forbids a write at hiding while the
page cannot save. In commitAll, both recovery routes (a successful Retry
probe or a real write) now require that nothing remains pending. No change
to ownership, game data, save format or existing stored rides.

R2 supersedes the fixture that stepped live play without requesting new
simulation checkpoints: saved() returns the last checkpoint, not live state.
The replacement steps Pause, blocks its write, then resumes, advances the
ride and steps background. It verifies a later clock tick, no write by
leave, and exact states on fresh opens: Pause first, then background after
the next Retry.

On the original code the successful-probe overlap stayed blocked correctly.
Two overlaps falsely returned saved and cleared the warning: Retry with a
failed probe and an ordinary checkpoint while blocked. The fourth case, a
failed probe followed by a complete write with no overlap, recovered as it
should. The existing failed-probe case with no write stayed blocked.

Only tests/app/save/retry-why.test.ts ran (Vitest 5.1.2, one worker).
Before: 15 passed, 2 failed at the answer/status assertion. After: 17
passed, including all 13 original tests. These are in-memory store tests,
not a browser, real storage, full suite or type check.
