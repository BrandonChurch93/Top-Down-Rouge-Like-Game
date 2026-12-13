// THE STILLS TOOL TAKES ITS TURN: NO MORE THAN `TURNS` RUNS OF IT DRAW AT ONE TIME ON A SEAT (KIT 150).
//
// THE FAULT (MEASURED Dec 10, 2026, on 4cbc29e6; the red is kept whole in assets-src/ui-kit/red/, "KIT 150 the
// stills tool dies in the lay test where the lot's three files draw beside it on one seat, before the cure.txt"):
// four files of this folder draw stills before their tests (ui_kit.lay and the lot's three, ui_kit.lot_O1794,
// lot_O1921, lot_O1922), each two runs of tests/world/kit/stills.mjs at one time, each run a server of the
// source and a browser of its own. One list rides the four files at once: eight runs on a seat of 4 cores and
// 8 GB. The load stood at 50, 7.5 of 8 GB were held, and a run of the lay test's ended with 1: the whole file red.
//
// THE CURE: the tool takes a turn before it serves or opens a browser (stills_turn.mjs): a folder of its own
// under out/work/, a turn a folder made by one rename, the holder's process named inside. A run that finds every
// turn held waits. A turn whose holder is gone is free. The turn is given back when the run ends, however it ends.
// The four files' limit for their drawing is raised with it: a file may now wait for the three others.
//
// Held here: the turns by their own module, in a folder of this test's own, with no browser and no picture; and
// that the tool takes its turn before it serves or launches, read in its source.
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { ROOT } from '../../../pipeline/art/ui_kit.mjs';
import { TURNS, TURN_DIR, takeTurn } from './stills_turn.mjs';

/** Every test here reads a carried file or a folder of its own: the named limit of a test that reads (the lead's
 * rule of Dec 4, 2026, 1:22 AM MT). */
const READS_MS = 60_000;
/** How long a waiter sleeps between two looks, in these tests, in ms: short, so that a wait is seen at once. */
const LOOK_MS = 5;
/** How many looks a waiter is given before the test says it is still waiting. */
const LOOKS = 12;
/** A process number no process of the seat has: over the largest the kernel gives (4,194,304). */
const NOBODY = 4_194_305;

type Turn = { slot: string; release: () => void };
type Ask = { dir: string; turns?: number; pid?: number; waitMs?: number; alive?: (pid: number) => boolean; atExit?: boolean };
const take = takeTurn as (ask: Ask) => Promise<Turn>;
const sleep = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
const DIRS: string[] = [];
const fresh = (): string => { const dir = mkdtempSync(join(tmpdir(), 'stills-turn-')); DIRS.push(dir); return dir; };

describe('the stills tool takes its turn: no more runs of it at one time than the named number', { timeout: READS_MS }, () => {
  afterAll(() => { for (const dir of DIRS) rmSync(dir, { recursive: true, force: true }); });

  it('names a whole number of turns, at least one, and a folder of its own under out/work', () => {
    expect(Number.isInteger(TURNS)).toBe(true);
    expect(TURNS).toBeGreaterThanOrEqual(1);
    expect((TURN_DIR as string).startsWith(join(ROOT, 'out', 'work'))).toBe(true);
  });

  it('gives as many turns as it names and no more: the next run waits, and goes when one is given back', async () => {
    const dir = fresh();
    const held: Turn[] = [];
    for (let n = 0; n < TURNS; n++) held.push(await take({ dir, waitMs: LOOK_MS, atExit: false }));
    expect(new Set(held.map((t) => t.slot)).size).toBe(TURNS);
    expect(readdirSync(dir).length).toBe(TURNS);
    let got: Turn | null = null;
    const waiting = take({ dir, waitMs: LOOK_MS, atExit: false }).then((t) => { got = t; return t; });
    await sleep(LOOK_MS * LOOKS);
    expect(got, 'a run more than the turns named was let through').toBeNull();
    held[0]!.release();
    const late = await waiting;
    expect(late.slot).toBe(held[0]!.slot);
    for (const t of [...held.slice(1), late]) t.release();
    expect(readdirSync(dir)).toEqual([]);
  });

  it('a turn whose holder is gone is free, and a turn whose holder lives is not taken from it', async () => {
    const dir = fresh();
    const dead: Turn[] = [];
    for (let n = 0; n < TURNS; n++) dead.push(await take({ dir, pid: NOBODY + n, waitMs: LOOK_MS, atExit: false }));
    // Every turn is held by a process that is not there: a new run takes one at its first look.
    const mine = await take({ dir, waitMs: LOOK_MS, atExit: false });
    expect(dead.map((t) => t.slot)).toContain(mine.slot);
    expect(readFileSync(join(mine.slot, String(process.pid)), 'utf8')).toBe(String(process.pid));
    // The others are freed and taken the same way; then every turn is held by this process, which lives.
    const rest: Turn[] = [];
    for (let n = 1; n < TURNS; n++) rest.push(await take({ dir, waitMs: LOOK_MS, atExit: false }));
    let got: Turn | null = null;
    const waiting = take({ dir, pid: NOBODY, waitMs: LOOK_MS, atExit: false }).then((t) => { got = t; return t; });
    await sleep(LOOK_MS * LOOKS);
    expect(got, 'a turn was taken from a holder that lives').toBeNull();
    mine.release();
    (await waiting).release();
    for (const t of rest) t.release();
    // A turn given back twice, or by a run that lost it, removes nothing of another's.
    for (const t of dead) t.release();
    expect(readdirSync(dir)).toEqual([]);
  });

  it('the tool takes its turn before it serves the page or opens a browser', () => {
    const tool = readFileSync(join(ROOT, 'tests', 'world', 'kit', 'stills.mjs'), 'utf8');
    const code = tool.split('\n').filter((line) => !line.trimStart().startsWith('//')).join('\n');
    const turn = code.indexOf('await takeTurn(');
    expect(turn, 'stills.mjs takes no turn').toBeGreaterThan(-1);
    for (const call of ['await serveDist()', 'await serveWhole()', 'await launch()']) {
      expect(code.indexOf(call), call).toBeGreaterThan(-1);
      expect(turn, `the turn is taken after ${call}`).toBeLessThan(code.indexOf(call));
    }
  });
});
