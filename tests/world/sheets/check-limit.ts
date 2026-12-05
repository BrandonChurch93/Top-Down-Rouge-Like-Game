// The time the whole check of the game's own pictures may take in a test, and the bytes that time is defended for.
// Read by held.test.ts and passed.test.ts, the two files that run checkAll over assets-src/ and public/assets/.
// Limits of the machine's time and of this defence, not expects of the game.

/**
 * The time limit of a test that runs the whole check, in ms.
 * WHY 300,000 (the lead's order of Dec 5, 2026, 2:36 PM MT): the check reads every source and every original the
 * packs name and takes the sha256 of each, and its time is the disk's reading (MEASURED Dec 5, 2026 on 54 parts,
 * 2,974 files, 824,822,746 B: 30.3 s alone here, 29.3 s of them inside the file read by node's profiler; the
 * hashing 0.4 s). It grew with every painted part: 25 parts and 2.1 s on Dec 3, 52 parts on the main of T48
 * (Castellan Vane's 186 frames and five more parts). The slowest whole run we have is the weapons' builder's of
 * Dec 5, 1:17 to 2:22 PM MT, on 52 parts: 127.4 s and 127.8 s for the two files against the 120,000 ms of before,
 * 75.1 s and 77.6 s alone on his machine (STATED here, MEASURED by him). 300,000 ms is 2.3 times that slowest
 * run and 3.9 times his time alone. Before the same day each file was read once for every frame that names it
 * (5,162 readings, 3,796,199,396 B); now once (see `read` of checkAll), which is 4.6 times fewer bytes and
 * 35.6 s to 32.9 s here: lighter, and not enough by itself, so the limit is raised too. No judgment is changed.
 */
export const CHECK_ALL_MS = 300_000;

/**
 * The bytes of assets-src/ the limit above is defended for. At the slowest rate seen (about 0.82 GB in 127.8 s,
 * the whole run named above) 1,500,000,000 B take about 232 s, under CHECK_ALL_MS. passed.test.ts goes red when
 * the check reads more: then the time is measured anew and both numbers are set anew, by the sheets' builder.
 */
export const CHECK_ALL_BYTES = 1_500_000_000;
