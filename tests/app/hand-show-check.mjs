// node tests/app/hand-show-check.mjs [--window=<name>] [--stills=<folder>]
// THE LEVEL UP MOMENT'S PAINT ON THE REAL PAGE (kit/addenda/037, rule 11: "a gold ring runs out from the knight
// ..., drawn by the app over the field at the knight's place in the window"; rule 17 and kit/addenda/044, rule 7:
// the rays, the sparks, the ring, the sweep and the pips' halo are the effects painter's, the wiring the apps
// builder's). tests/app/hand-show.test.ts holds what the paint is told, step by step on the app's core under
// Node, and tests/ui/depths.test.ts where a guest of the painter stands; this holds that the BUILT PAGE, running
// by its own clock (mode=live, a fresh save), DRAWS it: a ride begun from the Title, the knight left standing
// until the first hand opens, the hand's moment watched picture by picture through the page's own door
// `window.game.handShow()`, then a card tapped.
// The ride before the first hand is hastened, and a Pause the page lays on itself for a stalled picture is
// resumed, as tests/app/hand-page-check.mjs does and says; from the step a hand opens no step is asked beside
// the loop's.
// The proof holds when:
//   1. no part holds a light on a picture where the schedule says none of it (the ring, the sparks, the rays;
//      the rays and the sweep only while the schedule says words);
//   2. each of the ring, the rays, the sparks and the sweep held a light on some picture of the first hand,
//      and so did the newest pip's halo where the hand shows a newest pip;
//   3. at rest the four Containers stand in the picture in their order: the ring's, the one behind the words,
//      the one over them, the one behind the newest pip, each among what the screen's painter laid; the ring's,
//      the one behind the words and the one behind the pip straight on the painter's root, the one over the
//      words in its holder (cut to the letters);
//   4. the hand at rest is not one still picture: two stills through the page's own door, some pictures apart,
//      differ (the rays turn and the halo breathes; the field under the hand stands);
//   5. after the choice, off the hand, none of the four is in the picture and no part holds a light;
//   6. the page threw nothing;
//   7. the page lays the family of the window it is opened in (the window as its device opens it,
//      tests/app/true-window.mjs), so a line of the upright phone is a line of the upright phone's hand.
// Last line: `hand-show: PASS` or `hand-show: FAIL`; exit code 0 only on PASS.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';
import { STALL_WATCH, stallsHeld, stallsOf } from './stall-watch.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game): each wait's far limit, and the rest between two askings.
const PATIENCE_MS = 240000;
const REST_MS = 50;
/** The steps the watch asks of the page's core on each picture before the first hand opens. */
const HASTE = 30;
/** The pictures of a hand at rest the watch keeps (the check's own): the entrance and the choice are kept whole. */
const REST_KEPT = 120;
/** The pictures between the two stills of the hand at rest (the check's own). */
const APART = 12;
const FIRST_CARD = 'card:0';
const WINDOW = 'wide';
const HAND = 'level_up';
/** The name the hand's binder lays a newest pip under (src/ui/hand-moment.ts `HAND_DEPTHS.pip`). */
const PIP_DEPTH = 'level up paint: the newest pip';
const LAYERS = ['ring', 'behindWords', 'overWords', 'behindPip'];
const PARTS = ['ring', 'rays', 'sparks', 'sweep', 'pip'];

/** Put in the page before its own code: the ride to the first hand hastened, the page's own Pause resumed, and every picture of a hand's moment read. */
const WATCH_SCRIPT = `(() => {
  const W = (window.__handShow = { resumed: 0, hastened: 0, faults: [], pictures: 0, seen: [], rest: 0 });
  const look = () => {
    try {
      W.pictures += 1;
      const g = window.game;
      const state = g && g.state ? g.state() : null;
      if (state) {
        const ui = g.core.ui();
        if (state.run.pause !== null && (ui.selfPause ?? null) !== null && g.pressControl('run.pause.resume')) W.resumed += 1;
        if (state.run.overlay === null && !W.met) {
          for (let i = 0; i < ${HASTE}; i++) {
            const now = g.state();
            if (now === null || now.run.overlay !== null || now.run.pause !== null || now.run.end !== null) break;
            g.core.step();
            W.hastened += 1;
          }
        } else if (state.run.overlay !== null && state.run.overlay.kind === 'hand') W.met = true;
        const moment = ui.handMoment ?? null;
        if (W.met && g.handShow && g.screen().id === '${HAND}' && g.laid() !== null && g.laid().startsWith('${HAND}/') && state.run.pause === null && moment !== null) {
          const resting = moment.name === 'rest';
          if (!resting || W.rest < ${REST_KEPT}) {
            if (resting) W.rest += 1;
            const shown = g.handShow();
            W.seen.push({
              name: moment.name,
              hand: state.run.overlay === null ? null : state.run.overlay.handNo,
              said: { ring: moment.parts.ring !== null, sparks: moment.parts.sparks !== null, rays: moment.parts.rays !== null, words: moment.stage.words !== null },
              lights: shown.lights, seats: shown.seats, straight: shown.straight, laid: shown.laid,
              pips: shown.depths.filter((d) => d.to > d.from && d.name === '${PIP_DEPTH}').length,
            });
          }
        }
      }
    } catch (e) { W.faults.push(String(e && e.message ? e.message : e).slice(0, 200)); }
    (window.__watchRaf ?? requestAnimationFrame)(look);
  };
  (window.__watchRaf ?? requestAnimationFrame)(look);
})()`;

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const only = arg('window') ?? WINDOW;
const stills = arg('stills');

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
/** The stalls of each window's ride, said before the last line (tests/app/stall-watch.mjs). */
const stallLines = [];
const say = (ok, text) => { if (!ok) bad += 1; console.log(`hand-show: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
console.log(`hand-show: drawing with ${drawing}`);

try {
  const win = config().windows[only];
  if (typeof win !== 'object') throw new Error(`No window named ${only} in config/showcase.json.`);
  const name = only;
  // The window as its device opens it: the points, the px a point and the touch of its family (tests/app/true-window.mjs).
  const context = await browser.newContext(trueWindow(name).context);
  await context.addInitScript(STALL_WATCH);
  await context.addInitScript(WATCH_SCRIPT);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
  await page.goto(`${site.url}?mode=live&window=${name}`);
  const until = async (what, test, given, patience = PATIENCE_MS) => {
    const t0 = Date.now();
    for (;;) {
      if (await page.evaluate(test, given)) return true;
      if (Date.now() - t0 > patience) { say(false, `${name}: ${what} did not come in ${patience} ms`); return false; }
      await new Promise((r) => setTimeout(r, REST_MS));
    }
  };
  /** The picture the game draws, by its hash; written where stills are asked for. */
  const still = async (word) => {
    const url = await page.evaluate(() => window.showcase.gamePng()).catch((e) => `fault: ${String(e.message ?? e).slice(0, 120)}`);
    if (!url.startsWith('data:')) return url;
    const bytes = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    if (stills !== null) { mkdirSync(stills, { recursive: true }); writeFileSync(join(stills, `${name}-${word}.png`), bytes); }
    return createHash('sha256').update(bytes).digest('hex');
  };
  const atRest = () => until('the hand at rest, unpaused', () => {
    const g = window.game;
    const s = g && g.state ? g.state() : null;
    const ui = s ? g.core.ui() : null;
    return !!s && s.run.pause === null && s.run.overlay !== null && s.run.overlay.kind === 'hand' && (ui.handMoment ?? null) !== null && ui.handMoment.name === 'rest';
  });
  const picturesNow = () => page.evaluate(() => window.__handShow.pictures);
  const pictures = async (n) => until(`${n} pictures more`, (to) => window.__handShow.pictures >= to, (await picturesNow()) + n);

  const title = await until('the Title', () => !!window.game && window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === 'menu.title.ride'));
  const began = title && await page.evaluate(() => window.game.pressControl('menu.title.ride'));
  say(began === true, `${name}: RIDE pressed on the Title of a fresh save`);
  // The window is the judged one AS ITS DEVICE OPENS IT (tests/app/true-window.mjs): the family the page lays is the window's own.
  const laidFamily = title ? await page.evaluate(() => window.game.layout().family) : null;
  say(laidFamily === trueWindow(name).family, `${name}: the page lays the family of the window, ${trueWindow(name).family} (it lays ${laidFamily})`);

  // The first hand, to its rest; two stills of it, some pictures apart.
  const rested = began === true && await atRest();
  const first = rested ? await still('rest-a') : null;
  if (rested) await pictures(APART);
  const second = rested && await atRest() ? await still('rest-b') : null;
  const seen = rested ? await page.evaluate(() => window.__handShow.seen) : [];
  const hand = seen.length > 0 ? seen[0].hand : null;
  const own = seen.filter((s) => s.hand === hand);
  const count = (part) => own.filter((s) => s.lights[part]).length;

  // 1. No light the schedule does not say.
  const unsaid = own.filter((s) => (s.lights.ring && !s.said.ring) || (s.lights.sparks && !s.said.sparks) || (s.lights.rays && !(s.said.rays && s.said.words)) || (s.lights.sweep && !s.said.words));
  say(own.length > 0 && unsaid.length === 0, `${name}: on ${own.length} pictures of the first hand no part holds a light the schedule does not say (${unsaid.length} do: ${JSON.stringify(unsaid.slice(0, 2).map((s) => ({ name: s.name, said: s.said, lights: s.lights })))})`);

  // 2. Each part held a light on some picture.
  const lit = Object.fromEntries(PARTS.map((part) => [part, count(part)]));
  const pips = own.reduce((most, s) => Math.max(most, s.pips), 0);
  for (const part of PARTS) {
    const owed = part !== 'pip' || pips > 0;
    say(!owed || lit[part] > 0, `${name}: ${part === 'pip' ? `the newest pip's halo (${pips} newest pips on the hand)` : `the ${part}`} held a light on ${lit[part]} of ${own.length} pictures`);
  }

  // 3. The order of the four at rest.
  const rest = [...own].reverse().find((s) => s.name === 'rest') ?? null;
  const seats = rest === null ? null : LAYERS.map((layer) => rest.seats[layer]);
  const inOrder = seats !== null && seats.every((seat, i) => seat >= 0 && seat < rest.laid && (i === 0 || seat > seats[i - 1]));
  say(inOrder, `${name}: at rest the four stand in the picture in their order, ${LAYERS.join(', ')}: places ${JSON.stringify(seats)} of ${rest?.laid ?? '-'} laid`);
  say(rest !== null && rest.straight.ring && rest.straight.behindWords && rest.straight.behindPip && !rest.straight.overWords,
    `${name}: the ring's, the one behind the words and the one behind the pip lie straight on the painter's root; the one over the words in its holder (${JSON.stringify(rest?.straight ?? null)})`);

  // 4. The hand at rest moves.
  say(typeof first === 'string' && typeof second === 'string' && !first.startsWith('fault') && !second.startsWith('fault') && first !== second,
    `${name}: two stills of the hand at rest, ${APART} pictures apart, differ (${String(first).slice(0, 12)} and ${String(second).slice(0, 12)})`);

  // 5. After the choice, off the hand.
  let off = null;
  if (rested && await atRest()) {
    await page.evaluate((id) => window.game.pressControl(id), FIRST_CARD);
    const left = await until('the hand closed', (no) => {
      const s = window.game.state();
      return s === null || s.run.overlay === null || s.run.overlay.kind !== 'hand' || s.run.overlay.handNo !== no;
    }, hand);
    await pictures(2);
    off = left ? await page.evaluate(() => ({ screen: window.game.screen().id, shown: window.game.handShow() })) : null;
  }
  const gone = off !== null && off.screen !== HAND && LAYERS.every((layer) => off.shown.seats[layer] < 0) && PARTS.every((part) => !off.shown.lights[part]);
  say(off !== null && (off.screen === HAND || gone), `${name}: after the choice${off !== null && off.screen === HAND ? ', another hand stands (a chain): not read' : `, on ${off?.screen}, none of the four is in the picture and no part holds a light`} (${JSON.stringify(off === null ? null : { seats: off.shown.seats, lights: off.shown.lights })})`);
  const choice = (await page.evaluate(() => window.__handShow.seen)).filter((s) => s.hand === hand && s.name === 'choice');
  console.log(`hand-show: NOTE  ${name}: the choice was read on ${choice.length} pictures; by part, the pictures that held a light through the whole hand: ${JSON.stringify(lit)}`);

  const told = await page.evaluate(() => ({ resumed: window.__handShow.resumed, hastened: window.__handShow.hastened, faults: window.__handShow.faults }));
  console.log(`hand-show: NOTE  ${name}: the ride before the first hand was hastened by ${told.hastened} steps of the page's own core; the page paused itself on a stalled picture and was resumed ${told.resumed} times (software drawing)`);
  say(faults.length === 0 && told.faults.length === 0, `${name}: the page threw nothing (${JSON.stringify([...faults, ...told.faults].slice(0, 3))})`);
  stallsHeld(say, stallLines, 'hand-show', name, await stallsOf(page));
  await context.close();
} finally {
  await browser.close();
  await site.close();
}
for (const line of stallLines) console.log(line);
console.log(`hand-show: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
