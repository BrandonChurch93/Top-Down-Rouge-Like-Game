// node tools/live-ride.mjs --hands tests/capture/live-ride-hands.mjs [--window wide,ipad] [--dist DIR] [--out DIR]
// HANDS FOR THE DRIVER OF A LIVE RIDE: THE SMALLEST RIDE THAT SHOWS THE DRIVER RIDES A REAL PAGE (row O3484, the
// lead's cap102 of Dec 13, 2026, 4:53 AM MT). tests/capture/live-ride.test.ts holds the driver on a browser of
// words; this file is the half with a real browser and the built page, run by hand through the driver (it needs
// a built site and a browser, which the test list has not). It is also the pattern of a hands file: one
// function, called once for each window with what the driver hands (see the head of tools/live-ride.mjs).
//
// WHAT THE HANDS DO in each window, on the page's own clock:
//   1. wait until the Title stands with RIDE enabled, and press RIDE by the page's own door (pressControl);
//   2. wait until the ride's tick has left 0;
//   3. hold one real key (KEY) for HOLD_MS, up to ROUNDS times, until the tick has grown over a hold. Where the
//      page stands under its own Pause (the screen `pause`), RESUME is pressed by the page's door and the round
//      is said: the page pauses itself after a long picture, and a slow machine draws long pictures;
//   4. keep one still of the window (the page as the browser draws it) under the driver's --out.
// HELD (the function throws, and the driver says the window NOT RIDDEN TO ITS END): the Title stood with RIDE;
// the ride began; the tick grew over a hold. SAID, NOT HELD: where the rider stood before and after the holds
// (whether a touch family is steered by a key is no matter of this file), the screens, the still's bytes.
// It judges nothing of the game and no look. The spans below are the hands' own patience, no number of the game.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** How long the Title and the ride's first step are waited for, a hold of the key, and how many holds at most. */
const TITLE_MS = 60_000;
const START_MS = 120_000;
const HOLD_MS = 2_000;
const ROUNDS = 6;
/** The real key held. */
const KEY = 'ArrowRight';
/** The page's own names of the two controls pressed (src/data's, read by tools/playproof.mjs the same way). */
const RIDE = 'menu.title.ride';
const RESUME = 'run.pause.resume';

/** What the page says of the ride now. */
const now = (page) => page.evaluate(() => {
  const g = window.game;
  const s = g.state();
  return {
    screen: g.screen().id,
    tick: s === null || s === undefined ? null : s.clock.tick,
    rider: s === null || s === undefined ? null : [Math.round(s.rider.pos?.x ?? s.rider.x ?? NaN), Math.round(s.rider.pos?.y ?? s.rider.y ?? NaN)],
    over: s?.run?.overlay?.kind ?? null,
  };
});

export default async function hands({ page, window: own, laid, say, out }) {
  const stands = await page.waitForFunction((ride) => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === ride && c.enabled), RIDE, { timeout: TITLE_MS }).then(() => true, () => false);
  if (!stands) throw new Error(`the Title did not stand with RIDE in ${TITLE_MS} ms: ${JSON.stringify(await now(page))}`);
  await page.evaluate((ride) => { window.game.pressControl(ride); }, RIDE);
  const began = await page.waitForFunction(() => (window.game.state()?.clock.tick ?? 0) > 0, null, { timeout: START_MS }).then(() => true, () => false);
  if (!began) throw new Error(`no ride began in ${START_MS} ms after RIDE: ${JSON.stringify(await now(page))}`);
  const first = await now(page);
  say(`the family ${laid.family} at scale ${laid.scale}: RIDE pressed, the ride began: ${JSON.stringify(first)}`);
  let grew = null;
  for (let round = 1; round <= ROUNDS && grew === null; round++) {
    const before = await now(page);
    await page.keyboard.down(KEY);
    await page.waitForTimeout(HOLD_MS);
    await page.keyboard.up(KEY);
    const after = await now(page);
    if (before.tick !== null && after.tick !== null && after.tick > before.tick) grew = { round, before, after };
    else if (after.screen === 'pause') say(`hold ${round}: the page stands under its Pause, RESUME pressed (${String(await page.evaluate((resume) => window.game.pressControl(resume), RESUME))}): ${JSON.stringify(after)}`);
    else say(`hold ${round}: the tick did not grow: ${JSON.stringify(after)}`);
  }
  if (grew === null) throw new Error(`the tick did not grow over any of ${ROUNDS} holds of ${KEY} of ${HOLD_MS} ms: ${JSON.stringify(await now(page))}`);
  say(`${KEY} held ${HOLD_MS} ms (hold ${grew.round}): the tick grew from ${grew.before.tick} to ${grew.after.tick}; the rider stood at ${JSON.stringify(grew.before.rider)} and stands at ${JSON.stringify(grew.after.rider)} (said, not held)`);
  if (out !== null) {
    const still = await page.screenshot({ type: 'png' });
    const file = join(out, `${own.name}.png`);
    writeFileSync(file, still);
    say(`a still of ${still.length} bytes: ${file}`);
  }
}

/**
 * THIS CHECK'S OWN RIDE ON A PAGE HANDED TO IT, for the proof of row O3077 (tests/capture/ride-land.test.ts: a
 * check that begins a ride by the tool's door and keeps a picture is ridden on a page of words whose land
 * enters first, and must shoot no picture of the ride before the ride's first step). It is the hands
 * themselves, the one place this check presses RIDE and shoots; the window's name and what the page laid are
 * words of the proof's own, and its still goes where the proof says.
 * @param {object} page
 * @param {{ say: (line: string) => void, out: string | null }} with_
 */
export const shootsOn = (page, { say, out }) => hands({ page, window: { name: 'a page handed for the proof' }, laid: { family: null, scale: null }, say, out });
