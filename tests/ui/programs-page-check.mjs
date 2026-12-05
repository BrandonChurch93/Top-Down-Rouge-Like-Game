// node tests/ui/programs-page-check.mjs [--ride=<name>] [--window=<name>|all] [--side=<px>] [--steps=<n>] [--every=<n>]
// NO WAIT INSIDE A RIDE, the card's programs, BY DISCOVERY (the lead's order of Dec 5, 2026, 12:51 AM MT): on
// the BUILT PAGE, with the browser's own card, a stored ride is ridden in the driven drive, one picture drawn
// after every step of the rules, and every program the page asks the card to link is kept with the step it was
// made at. A program made at the ride's first step or after it, before the ride's end, is a FAULT: the page
// stands still while the card makes it (measured Dec 5, 2026 on main f66c178e: 591 to 690 ms of one picture,
// 2 to 4 s into a ride, the test machine's card). Each is told by the lengths of its texts and by the words no
// program before it holds, so whose it is can be read from the line.
//   --ride    a ride of the built page's replays/ by its name without the ending; without it the first of the folder, by name
//   --window  a judged window of config/showcase.config.json, or `all`; without it the first of the list
//   --side    the longer side, in pixels, of the small copy of the window the ride is drawn in (which programs
//             are made does not hang on the size; the time of a picture on a card of software does)
//   --steps   how many steps of the ride; without it the whole ride
//   --every   a picture every so many steps; without it every step, as a player's page draws
// It is a command, not a test of `npm test`: that has neither a built page nor a browser. What needs no page
// (the recorder, the judge, the naming) is tests/ui/programs-made.mjs, held by tests/ui/programs-made.test.ts.
// Last line: `programs: PASS` or `programs: FAIL`; exit code 0 only on PASS.
import { readdirSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { KEEP, judge, lineOf, recorder, smallOf } from './programs-made.mjs';

// The command's own numbers (none of the game's).
const arg = (name, otherwise) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? otherwise;
const SIDE = Number(arg('side', '240'));
const EVERY = Math.max(1, Number(arg('every', '1')));
const STEPS = arg('steps', null) === null ? null : Number(arg('steps', '0'));
const CHUNK = 1000;
const AFTER_END = 3;
const REPLAYS = 'replays';
const ENDING = '.json';

const windows = Object.entries(config().windows).filter(([, w]) => typeof w === 'object');
const asked = arg('window', windows[0][0]);
const names = asked === 'all' ? windows.map(([name]) => name) : [asked];

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`programs: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const tell = (text) => console.log(`programs: told  ${text}`);

ensureBuilt();
// The rides the built page itself holds.
const rides = readdirSync(at('dist', REPLAYS)).filter((f) => f.endsWith(ENDING)).map((f) => f.slice(0, -ENDING.length)).sort();
const RIDE = arg('ride', rides[0]);
const site = await serveDist();
const { browser, version } = await launch({});
tell(`the built page of dist/, ${version ?? 'the machine\'s browser'}; the ride ${RIDE}; a picture every ${EVERY === 1 ? 'step' : `${EVERY} steps`}; the window's small copy ${SIDE} px the longer side`);

async function ride(name) {
  const win = windows.find(([n]) => n === name)?.[1];
  if (!win) { say(false, `${name}: no judged window of that name (${windows.map(([n]) => n).join(', ')})`); return; }
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await context.addInitScript(`(${String(recorder)})(window, ${JSON.stringify(KEEP)});`);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  const from = Date.now();
  try {
    await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
    // The window's family as the game tells it, then the small copy that the game tells the same family of.
    const small = smallOf(win, SIDE);
    const family = await page.evaluate(async ({ small }) => {
      await window.showcase.ready;
      const own = window.showcase.layout().family;
      for (const touch of [false, true]) {
        window.showcase.setWindow({ ...small, touch });
        if (window.showcase.layout().family === own) return { own, small: own, touch };
      }
      return { own, small: window.showcase.layout().family, touch: null };
    }, { small });
    if (family.small !== family.own) { say(false, `${name}: its small copy of ${small.width} by ${small.height} is of the family ${family.small}, the window of ${family.own}: nothing was ridden`); return; }
    const info = await page.evaluate(async ({ ride, keep }) => {
      const replay = await window.showcase.loadReplay(ride);
      window[keep].screen = window.showcase.screen().id;
      await window.showcase.renderGame();
      return { steps: replay.steps, at: window.showcase.run().step, layout: window.showcase.layout() };
    }, { ride: RIDE, keep: KEEP });
    const want = STEPS === null ? info.steps : Math.min(STEPS, info.steps);
    let now = { step: info.at, ended: false, pictures: 1 };
    while (now.step < want && !now.ended) {
      const chunk = await page.evaluate(async ({ keep, to, every, afterEnd }) => {
        const seen = window[keep];
        let pictures = 0;
        let run = window.showcase.run();
        while (run.step < to && run.end === null) {
          run = window.showcase.advance(1);
          seen.step = run.step;
          seen.ended = run.end !== null;
          if (run.step % every !== 0 && run.end === null) continue;
          seen.screen = window.showcase.screen().id;
          await window.showcase.renderGame();
          pictures += 1;
        }
        // The ride's end: the pictures of the screen that follows are told apart, and are no fault of the ride.
        if (run.end !== null) for (let n = 0; n < afterEnd; n += 1) { seen.screen = window.showcase.screen().id; await window.showcase.renderGame(); pictures += 1; }
        return { step: run.step, ended: run.end !== null, pictures };
      }, { keep: KEEP, to: Math.min(want, now.step + CHUNK), every: EVERY, afterEnd: AFTER_END });
      now = { step: chunk.step, ended: chunk.ended, pictures: now.pictures + chunk.pictures };
      tell(`${name}: step ${now.step} of ${want}, ${now.pictures} pictures, ${Math.round((Date.now() - from) / 1000)} s`);
    }
    const list = await page.evaluate((keep) => window[keep].list, KEEP);
    const judged = judge(list);
    const where = `${name} (${family.own}, ${info.layout.widthPx} by ${info.layout.heightPx}), ${now.step} steps of ${info.steps}${now.ended ? ', to the ride\'s end' : ''}, ${now.pictures} pictures, ${Math.round((Date.now() - from) / 1000)} s`;
    for (const p of judged.before) tell(`${name}: before the ride: ${lineOf(list, list.indexOf(p))}`);
    for (const p of judged.after) tell(`${name}: after the ride's end: ${lineOf(list, list.indexOf(p))}`);
    say(faults.length === 0, `${name}: the page threw nothing${faults.length ? `: ${faults.slice(0, 3).join(' | ')}` : ''}`);
    say(!judged.blind, `${name}: the recorder saw the card: ${judged.before.length} program${judged.before.length === 1 ? '' : 's'} made before the ride's first step${judged.blind ? ' (none: the count below proves nothing)' : ''}`);
    say(now.step >= want, `${name}: the ride was ridden as far as asked (${now.step} of ${want} steps)`);
    for (const p of judged.inside) say(false, `${name}: MADE INSIDE THE RIDE: ${lineOf(list, list.indexOf(p))}`);
    say(judged.inside.length === 0, `${where}: ${judged.inside.length === 0 ? 'no program of the card is made inside the ride' : `${judged.inside.length} program${judged.inside.length === 1 ? '' : 's'} of the card made inside the ride`}`);
  } finally {
    await context.close();
  }
}

try {
  for (const name of names) await ride(name);
} finally {
  await browser.close();
  await site.close();
}
console.log(bad === 0 ? 'programs: PASS' : 'programs: FAIL');
process.exit(bad === 0 ? 0 : 1);
