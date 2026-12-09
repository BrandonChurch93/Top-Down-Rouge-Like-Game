// node tests/app/ride-memory-check.mjs [--window=<name>]
// WHAT THE PAGE MAKES ITSELF IN A RIDE, HELD UNDER THE LEAD'S FIGURE (his order of Dec 8, 2026, 4:35 AM MT:
// "THE CURE IS YOURS ... red first: the pages own textures in a ride at most 9.6 MB in every window as his
// check measures them, and lower where the first hand still opens without its hitch"; O2025). The hand made
// ahead of its first opening (src/app/hand-ahead.ts) kept every word of the hand's carried file off the stage,
// its sample numbers among them, which no hand takes (a word is kept by its letters, src/ui/paint.ts
// `wordLabel`); the prober's check (tests/doorways/picture-memory-check.mjs, his; read here, not written)
// found the page's own textures in a ride at 6.7, 11.1, 10.8 and 9.7 MB in the four judged windows, and the
// ledger's peak over his line.
//
// HOW: the built page in its driven drive, each judged window opened as the prober's check opens it (the
// window's size, one dot a point), under his count of the textures held (`TALLY_SCRIPT`, `CLOCK_DOOR`,
// src/app/doorways/picture-memory.mjs) and by his reading of it (`madeByThePage`, tests/doorways/page-made.mjs:
// what is held less the pictures of the ledger's files). A fresh page, the Title, the Title's Ride pressed,
// three pictures of the ride. NOT his ride (his is begun on a second page after every menu was shown, and
// stands): MEASURED on 352dc77000 (Dec 8, 2026, 6:27 AM MT), this count stood within 12 bytes of his in each
// of the four windows. His check stays the judge of his row; this is the page's side of it, quick.
//
// HELD, a window: (1) the ride is on and the hand was made ahead in a picture the clock gave no frame (the
// page's door `aheadLaid`): a ride that made nothing ahead would hold little and open its first hand with the
// hitch; (2) the page's own textures weigh at most the lead's figure. SAID beside them: the Title's own, and
// what the hand's first two pictures add. The first hand's own count is the prober's (hand-paint-check.mjs).
import { readFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { clockScript } from '../doorways/over-let-go.mjs';
import { madeByThePage } from '../doorways/page-made.mjs';
import { CLOCK_DOOR, LEDGER, TALLY_SCRIPT, mb } from '../../src/app/doorways/picture-memory.mjs';

/** The lead's figure (Dec 8, 2026, 4:35 AM MT): "at most 9.6 MB in every window". Typed once, here. */
const RIDE_OWN_MOST_MB = 9.6;
/** A unit, no number of the game: the decimal megabyte, as the ledger counts (src/app/doorways/picture-memory.mjs `mb`). */
const BYTES_A_MB = 1e6;
const MOST = RIDE_OWN_MOST_MB * BYTES_A_MB;
/** The pictures of the ride read before the count, and the steps before each: as the measure that stood beside the prober's. */
const PICTURES = 3;
const STEPS_A_PICTURE = 60;
/** The steps a ride is driven at the most to its first hand (a bound of the check, no number of the game). */
const STEPS_MOST = 6000;
/** On the way to the hand a picture is drawn every so many steps (the check's own pace, no number of the game). */
const STEPS_A_DRAW = 20;
/** The pictures drawn of the first hand before its count is said. */
const HAND_PICTURES = 2;

const ONE = (process.argv.find((a) => a.startsWith('--window=')) ?? '').slice('--window='.length) || null;
const cfg = config();
const windows = Object.entries(cfg.windows).filter(([name, w]) => typeof w === 'object' && (ONE === null || name === ONE)).map(([name]) => name);
if (windows.length === 0) { console.log(`ride-memory: no window ${ONE} in the window rule`); process.exit(1); }

ensureBuilt();
const rows = readFileSync(at(LEDGER), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).slice(1).map((l) => l.split('\t'))
  .map(([group, file, width, height, bytes]) => ({ group, file, size: `${width}x${height}`, bytes: Number(bytes) }));

const site = await serveDist();
const { browser } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`ride-memory: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const figures = [];

for (const name of windows) {
  const win = cfg.windows[name];
  const context = await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1 });
  await context.addInitScript(clockScript(CLOCK_DOOR));
  await context.addInitScript(TALLY_SCRIPT);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
  const out = await page.evaluate(async ({ pictures, steps, most, every, handPictures }) => {
    try {
      await window.showcase.ready;
      const g = window.game;
      const snap = () => ({ liveBytes: window.__pictureMemory.liveBytes, held: { ...window.__pictureMemory.held } });
      g.openScreen('title', 'first_ride');
      await g.draw();
      const title = snap();
      g.pressControl('menu.title.ride');
      for (let i = 0; i < pictures; i++) { g.advance(steps); await g.draw(); }
      const ride = snap();
      const on = g.state() !== null;
      const ahead = typeof g.aheadLaid === 'function' ? g.aheadLaid() : null;
      let driven = 0;
      while (g.screen().id !== 'level_up' && driven < most) { g.advance(1); driven += 1; if (driven % every === 0 && g.screen().id !== 'level_up') await g.draw(); }
      const opened = g.screen().id === 'level_up';
      for (let i = 0; i < handPictures; i++) await g.draw();
      return { title, ride, on, ahead, opened, hand: snap(), step: g.state()?.clock.tick ?? null };
    } catch (e) { return { fault: String(e.message ?? e) }; }
  }, { pictures: PICTURES, steps: STEPS_A_PICTURE, most: STEPS_MOST, every: STEPS_A_DRAW, handPictures: HAND_PICTURES });
  await context.close();
  if (out.fault || faults.length > 0) { say(false, `${name}: ${out.fault ?? faults.join(' | ').slice(0, 300)}`); continue; }
  const title = madeByThePage(out.title, rows);
  const ride = madeByThePage(out.ride, rows);
  const hand = madeByThePage(out.hand, rows);
  const laid = Array.isArray(out.ahead) ? out.ahead : [];
  say(out.on && laid.length > 0 && laid.every((one) => one.clocked === false), `${name} (${win.width} by ${win.height}): the ride is on and the hand was made ahead in a picture the clock gave no frame (${JSON.stringify(out.ahead)})`);
  say(ride.bytes <= MOST, `${name}: the page's own textures in a ride weigh ${ride.bytes} bytes (${mb(ride.bytes)} MB, ${ride.textures} textures) of ${MOST} at the most (${mb(MOST)} MB; the lead's order of Dec 8, 2026, 4:35 AM MT)`);
  console.log(`ride-memory: SAID  ${name}: the Title's own ${title.bytes} bytes (${title.textures} textures); ${out.opened ? `with the first hand open at step ${out.step}, ${HAND_PICTURES} pictures drawn, ${hand.bytes} bytes (${hand.textures} textures)` : `no hand opened in ${STEPS_MOST} steps`}`);
  figures.push(`${name} ${ride.bytes}`);
}
await browser.close();
await site.close?.();
console.log(`ride-memory: the page's own textures in a ride, bytes: ${figures.join('; ')}`);
console.log(`ride-memory: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
