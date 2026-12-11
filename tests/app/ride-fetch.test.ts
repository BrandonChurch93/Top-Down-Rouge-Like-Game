// THE ORDER OF WHAT A RIDE ASKS OF THE NET BEHIND ITSELF: THE MENUS' BYTES FIRST, THE LEVEL AFTER WHEN THEY
// HAVE COME (O1666; the lead's order sa39 of Dec 10, 2026, 1:08 AM MT: "7 next-level sheets, 7,166,366 B, are
// drawn before the 79 files of the screens; the screen after a short rides end was laid 7,029 to 7,448 ms
// after it. A failing test first"; the sandbox prober's measure on the build of main c0a13e39, STATED by the
// keeper's row: "at a ride's first step the page asks 7 sheets of the land ... and the menus' rows left, 79
// files ..., none of which must come then; the sheets stand in the line before the menus' files").
// WHY THE ORDER: the screen after a ride's end is laid on the menus' rows, so a ride left within seconds of
// its first step waits for them; the level after is played, at the earliest, when this level is won, and its
// own beginning asks for what did not come (src/app/world.ts `ahead`: "the level's own `enter` asks for what
// did not come"). So the menus' bytes go first and the level after is asked when they have come.
// WHAT STAYS (the lead's ruling of Dec 5, 2026, 9:10 PM MT, row (a): "ahead is called at the rides first step,
// not at the lands answer"): where the kit has no row to bring, the level after is asked at the first step.
// What is held here is src/app/ride-fetch.ts on a made-up kit; src/app/game.ts asks by its word. The page
// itself is measured by tests/doorways/ride-first-measure.mjs (the prober's, read and not moved). No number
// of the game and no word of it is typed here.
import { describe, expect, it } from 'vitest';
import { rideFetch } from '../../src/app/ride-fetch';
import type { MenusBytes } from '../../src/app/ride-fetch';

/** The test's own time limit, in milliseconds: none of its clauses stands on vitest's own. */
const OWN_MS = 60_000;
/** Turns of the queue awaited after an answer (a patience of the test, no number of the game). */
const TURNS = 8;
const turns = async (): Promise<void> => { for (let i = 0; i < TURNS; i++) await Promise.resolve(); };
const [BYTES, AHEAD] = ['the menus\' bytes', 'the level after'];
const ROWS = ['made_up/row_a', 'made_up/row_b'];

/** A made-up kit: `left` the rows it would bring, `log` each asking of the bytes, `come()` and `fail()` answer the oldest asking. */
const madeUp = (left: readonly string[] | null, keeps = true) => {
  const log: string[] = [];
  const open: { come: () => void; fail: () => void }[] = [];
  const kit: MenusBytes = {
    ...(keeps ? { bring: () => { log.push(BYTES); return new Promise<void>((come, fail) => { open.push({ come, fail: () => fail(new Error('made up')) }); }); } } : {}),
    ...(left !== null ? { toBring: () => left } : {}),
  };
  const fetches = rideFetch(kit);
  /** A step of the ride as the page takes it: the level after is asked where the order says so, once a level (src/app/world.ts `stepped`). */
  let told = false;
  const step = (): void => { if (fetches.stepped() && !told) { told = true; log.push(AHEAD); } };
  return {
    fetches, log, step,
    /** A new level's ride: the door has told nothing ahead for it yet. */
    fresh: (): void => { told = false; },
    come: async (): Promise<void> => { open.shift()?.come(); await turns(); },
    fail: async (): Promise<void> => { open.shift()?.fail(); await turns(); },
  };
};

describe('what a ride asks of the net behind itself, and in which order', () => {
  it('with rows of the menus left, the ride\'s first step asks for their bytes and NOT for the level after', async () => {
    const ride = madeUp(ROWS);
    ride.step();
    await turns();
    expect(ride.log).toEqual([BYTES]);
  }, OWN_MS);

  it('the steps taken while the bytes come ask nothing ahead; the first step after they have come asks the level after, once', async () => {
    const ride = madeUp(ROWS);
    ride.step();
    ride.step();
    ride.step();
    expect(ride.log).toEqual([BYTES]);
    await ride.come();
    // Their coming asks nothing of itself: the door is told at a step of the ride, as before.
    expect(ride.log).toEqual([BYTES]);
    ride.step();
    ride.step();
    expect(ride.log).toEqual([BYTES, AHEAD]);
  }, OWN_MS);

  it('the bytes are asked for once a ride, whether the page says the ride may step, the ride steps, or both, and in either order', async () => {
    const first = madeUp(ROWS);
    first.fetches.due();
    first.fetches.due();
    first.step();
    first.step();
    expect(first.log).toEqual([BYTES]);
    const second = madeUp(ROWS);
    second.step();
    second.fetches.due();
    await second.come();
    second.fetches.due();
    second.step();
    expect(second.log).toEqual([BYTES, AHEAD]);
  }, OWN_MS);

  it('a ride that ends before the bytes have come and takes no step after asks nothing ahead', async () => {
    const ride = madeUp(ROWS);
    ride.step();
    // The ride has ended: the page says so at every picture, and the rules step no more.
    ride.fetches.due();
    await ride.come();
    ride.fetches.due();
    expect(ride.log).toEqual([BYTES]);
  }, OWN_MS);

  it('a ride left before its first step asks for the bytes at its end, and nothing ahead', async () => {
    const ride = madeUp(ROWS);
    ride.fetches.due();
    await ride.come();
    expect(ride.log).toEqual([BYTES]);
  }, OWN_MS);

  it('WHAT STAYS: where the kit has no row to bring, the level after is asked at the ride\'s first step', () => {
    const ride = madeUp([]);
    ride.step();
    expect(ride.log.filter((word) => word === AHEAD)).toEqual([AHEAD]);
    // The asking of the bytes is told all the same, as before (it asks the loader for nothing).
    expect(ride.log.filter((word) => word === BYTES)).toEqual([BYTES]);
    ride.step();
    expect(ride.log.length).toBe([BYTES, AHEAD].length);
  }, OWN_MS);

  it('WHAT STAYS: a kit that keeps no bytes asks the level after at the ride\'s first step', () => {
    const ride = madeUp(null, false);
    ride.step();
    expect(ride.log).toEqual([AHEAD]);
  }, OWN_MS);

  it('a kit that brings bytes and does not say which waits for their coming all the same', async () => {
    const ride = madeUp(null);
    ride.step();
    expect(ride.log).toEqual([BYTES]);
    await ride.come();
    ride.step();
    expect(ride.log).toEqual([BYTES, AHEAD]);
  }, OWN_MS);

  it('bytes that fail hold nothing back: the level after is asked at the first step after the answer', async () => {
    const ride = madeUp(ROWS);
    ride.step();
    await ride.fail();
    ride.step();
    expect(ride.log).toEqual([BYTES, AHEAD]);
  }, OWN_MS);

  it('with no ride on hand the order begins anew: the next ride asks for the bytes again, and the answer to the ride before is no answer to it', async () => {
    const ride = madeUp(ROWS);
    ride.step();
    ride.fetches.none();
    ride.fresh();
    ride.step();
    expect(ride.log).toEqual([BYTES, BYTES]);
    // The answer to the first ride's asking comes while the second's is on its way.
    await ride.come();
    ride.step();
    expect(ride.log).toEqual([BYTES, BYTES]);
    await ride.come();
    ride.step();
    expect(ride.log).toEqual([BYTES, BYTES, AHEAD]);
  }, OWN_MS);

  it('a ride begun again with a ride still on hand (Restart) asks for the bytes no second time', async () => {
    const ride = madeUp(ROWS);
    ride.step();
    await ride.come();
    ride.step();
    // No picture with no ride stood between: the page told `none` not.
    ride.fetches.due();
    ride.step();
    expect(ride.log).toEqual([BYTES, AHEAD]);
  }, OWN_MS);
});
