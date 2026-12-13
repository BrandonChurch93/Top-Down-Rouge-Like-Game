// node tests/capture/first-pictures-page-check.mjs [--window NAME]
// THE FIRST PICTURE OF A RIDE IS OF ITS LAND, BY EVERY DOOR A RECORDER OF THIS UNIT BEGINS A RIDE BY AND DRAWS
// A PICTURE BY (the keeper's row O3077, by the lead's pm253 (1), Dec 11, 2026, 4:22 AM MT: "whatever records a
// ride through the tool's door must not open on the black pictures, and you say whether any film or still of
// yours does"). In a real browser, on the built site, in the first window of the config or the one named.
// The plain page is opened as its device opens it, by the one opener (row O3688; see plainPage); the driven
// page by openGamePage, whose address names its window.
//
// The fact behind the row, the prober's, MEASURED by him Dec 11, 2026, 3:47 to 3:55 AM MT on main caf5e0f3, the
// page by its plain address and its own frames: a ride begun by the tool's door `window.game.pressControl`
// opens on black pictures, 24 rides of 24 (6 to 10 pictures each: the app hides the scene while the land comes
// in, src/app/game.ts, paint); by a mouse's press on the same control 0 of 12. BLACK is his word and his
// measure, taken over here as it stands: the picture drawn into a canvas of 480 by 270, the mean light of the
// middle of the field (x from 25 to 75 in a hundred, y from 30 to 75), under 10 of 255. None of these is a
// number of the game.
//
// What this unit's recorders keep is never a picture of the page's own frames at a ride's start: every still
// and every picture of a clip is asked of the capture's door (window.showcase.gamePng, renderGame), which is
// the Game's own `draw`, and that waits for what the page asked for, the land of a ride among it (src/app/game.ts:
// `entered` among `pending`, awaited by `draw`). So:
//   - the sight (the page by its plain address, moved by its own frames; a reader laid behind each of the
//     page's own frame callbacks, as the prober's): a ride begun by the tool's door DOES open on black
//     pictures of the page's own. This line holds that the check can see the black pictures at all; where it
//     fails the lines below prove less, and the check says FAIL.
//   - the door after the tool's door, on that same plain page: the same press, and a picture asked of the
//     capture's door at once: not black, the land entered, the ride at its step 0.
//   - the same on the driven page (the capture's address), by the capture's door and by the Game's own draw.
//   - the views', the judged set's and `npm run view`'s door (loadRide of tools/lib/game-page.mjs, which is
//     window.showcase.loadReplay of a stored ride; then gamePng): not black at the ride's start.
//   - the device's own press on the control, then pictures until the ride stands: the first picture of the
//     ride is not black. By the mouse, as the road's check presses where a window takes no finger
//     (tests/capture/road-page-check.mjs), and by a finger's own tap, as the clip of a route is pressed
//     (tools/views.mjs) and the road's check presses where a window takes one. EACH PRESS RIDES IN A WINDOW
//     THAT HAS ITS DEVICE, THE NAMED ONE FIRST (pressesOf of tests/capture/first-pictures-presses.mjs, held by
//     tests/capture/first-pictures-presses.test.ts; the keeper's row O3696 of Dec 13, 2026). The play proof
//     presses by the keys, a finger or a controller (tools/playproof.mjs, INPUTS) and by no mouse.
// Last line: `first-pictures page-check: ALL PASS` or `first-pictures page-check: FAIL`; exit code 0 only on
// ALL PASS.
import { readdirSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, readJson } from '../../tools/lib.mjs';
import { call, loadRide, openGamePage, openLivePage, windowsAsked } from '../../tools/lib/game-page.mjs';
import { SEAM } from '../../tools/playproof.mjs';
import { pressesOf } from './first-pictures-presses.mjs';

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`first-pictures page-check: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

/** The prober's measure of a black picture (see the head of this file): this check's own numbers. */
const LIGHT = { width: 480, height: 270, x: [25, 75], y: [30, 75], black: 10, of: 255 };

/** The mean light of the middle of a picture given as a PNG data address, measured in the page. */
const lightOf = (page, png) => page.evaluate(async ([address, m]) => {
  const image = new Image();
  image.src = address;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = m.width;
  canvas.height = m.height;
  const pen = canvas.getContext('2d');
  pen.fillStyle = '#000';
  pen.fillRect(0, 0, m.width, m.height);
  pen.drawImage(image, 0, 0, m.width, m.height);
  const [x0, x1] = m.x.map((share) => Math.round((m.width * share) / 100));
  const [y0, y1] = m.y.map((share) => Math.round((m.height * share) / 100));
  const dots = pen.getImageData(x0, y0, x1 - x0, y1 - y0).data;
  let sum = 0;
  for (let i = 0; i < dots.length; i += 4) sum += (dots[i] + dots[i + 1] + dots[i + 2]) / 3;
  return sum / (dots.length / 4);
}, [png, LIGHT]);
const black = (light) => light < LIGHT.black;

/**
 * Laid into the plain page before its code runs: behind each frame callback of the page's own, once armed, the
 * page's largest canvas is drawn as it stands into a canvas of the measure's size and its middle is read.
 * `window.__firstPictures` keeps each reading with what the page says then.
 */
const readerScript = (m) => `(() => {
  const m = ${JSON.stringify(m)};
  const seen = { armed: false, pictures: [] };
  window.__firstPictures = seen;
  let small = null;
  const read = () => {
    const canvases = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height);
    if (!canvases.length || typeof window.showcase?.screen !== 'function') return;
    if (small === null) { small = document.createElement('canvas'); small.width = m.width; small.height = m.height; }
    const pen = small.getContext('2d', { willReadFrequently: true });
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, m.width, m.height);
    pen.drawImage(canvases[0], 0, 0, m.width, m.height);
    const x0 = Math.round(m.width * m.x[0] / 100), x1 = Math.round(m.width * m.x[1] / 100);
    const y0 = Math.round(m.height * m.y[0] / 100), y1 = Math.round(m.height * m.y[1] / 100);
    const dots = pen.getImageData(x0, y0, x1 - x0, y1 - y0).data;
    let sum = 0;
    for (let i = 0; i < dots.length; i += 4) sum += (dots[i] + dots[i + 1] + dots[i + 2]) / 3;
    const world = typeof window.game?.world === 'function' ? window.game.world() : null;
    seen.pictures.push({ light: sum / (dots.length / 4), screen: window.showcase.screen().id, step: window.showcase.run()?.step ?? null, entering: world ? world.entering === true : null });
  };
  const real = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (callback) => real((t) => { callback(t); if (seen.armed) read(); });
})();`;

/**
 * The plain page (no word of the capture in its address), come to the Title of a first launch with its Ride.
 * OPENED AS ITS DEVICE OPENS IT, BY THE ONE OPENER (the keeper's row O3688, Dec 13, 2026): openLivePage of
 * tools/lib/game-page.mjs, the window's size in points, the device's scale, touch. On the plain address the
 * page lays a family by those alone; this check typed a context of its own before, the window's pixels at one
 * px a point, in which every window is laid as the computer (the lead's kp110 of Dec 12, 2026). The opener
 * says in one line what the page laid, stops on another family than the window's own, refuses every request
 * that leaves this machine and counts it, and keeps what the page threw or said as an error. The reader is
 * laid through it, before the page's own code runs.
 */
async function plainPage(browser, baseUrl, where, patienceMs, lookMs) {
  const opened = await openLivePage(browser, baseUrl, where.name, { script: readerScript(LIGHT), patienceMs, say: (line) => console.log(`first-pictures page-check: ${line}`) });
  const { page, outside, faults } = opened;
  const route = SEAM.routes.first;
  const id = SEAM.lead({ id: route.screen, moment: route.moment });
  const until = async (test, given) => {
    for (let left = patienceMs; left > 0; left -= lookMs) {
      if (await page.evaluate(test, given).catch(() => false)) return true;
      await page.waitForTimeout(lookMs);
    }
    return false;
  };
  if (!(await until(([screen, control]) => typeof window.showcase?.screen === 'function' && window.showcase.screen().id === screen && window.showcase.controls().some((c) => c.id === control && c.enabled), [route.screen, id]))) {
    await opened.close();
    throw new Error(`the plain address did not come to the screen ${route.screen} with the control ${id}`);
  }
  return { page, id, title: route.screen, outside, faults, until, close: opened.close };
}
const shown = (light) => `${light.toFixed(1)} of ${LIGHT.of}`;

/** What the page says of the ride and of its land. */
const state = (page) => page.evaluate(() => ({
  screen: window.showcase.screen().id,
  step: window.showcase.run()?.step ?? null,
  entering: typeof window.game.world === 'function' ? window.game.world().entering === true : null,
}));

/** The Title of a first launch, drawn once, with the control that leads on into the ride. */
async function title(page) {
  const screen = await call(page, 'openScreen', SEAM.routes.first.screen, SEAM.routes.first.moment);
  await call(page, 'renderGame');
  const id = SEAM.lead(screen);
  const control = (await call(page, 'controls')).find((c) => c.id === id);
  if (!control) throw new Error(`the Title of a first launch shows no control ${id}`);
  return { screen, id, control };
}

/** Pictures by the capture's door until the ride stands, as the play proof asks them after a press (tools/playproof.mjs). */
async function untilRide(page, from, most) {
  for (let n = 0; n < most; n++) {
    if ((await call(page, 'clock')) !== null) return true;
    const now = await call(page, 'screen');
    if (now.id === from.id && now.moment === from.moment) await call(page, 'advance', 1);
    if ((await call(page, 'clock')) !== null) return true;
    await call(page, 'renderGame');
  }
  return (await call(page, 'clock')) !== null;
}

const words = process.argv.slice(2);
const named = words.includes('--window') ? words[words.indexOf('--window') + 1] : null;
const cfg = readJson('config/showcase.json');
const all = windowsAsked(null, cfg);
const [window] = named === null ? all : windowsAsked([named], cfg);
/** The device's own presses and the window each rides in (tests/capture/first-pictures-presses.mjs; the keeper's row O3696). */
const presses = pressesOf(window, all);
const ride = readdirSync(at('replays')).filter((name) => name.endsWith('.json')).sort()[0];
const NEEDS = ['openScreen', 'controls', 'screen', 'run', 'clock', 'advance', 'renderGame', 'gamePng', 'loadReplay'];
/** The pictures a press may take until its ride stands: this check's own patience, no number of the game. */
const MOST = 12;
/** How long the plain page may take to come to its Title, and to its first lit picture, and how often it is asked: this check's own. */
const PATIENCE_MS = 120_000;
const LOOK_MS = 100;

ensureBuilt();
const site = await serveDist();
const launched = await launch();
console.log(`first-pictures page-check: ${launched.version}, ${launched.drawing}; the window ${window.name}; the device's own presses: ${presses.map((p) => `${p.device} in the window ${p.window.name}`).join(', ')}; the stored ride ${ride}`);
try {
  // The sight: the plain page by its own frames, a ride begun by the tool's door, the page's own pictures read.
  {
    const opened = await plainPage(launched.browser, site.url, window, PATIENCE_MS, LOOK_MS);
    try {
      await opened.page.evaluate((control) => {
        window.__firstPictures.armed = true;
        if (!window.game.pressControl(control)) throw new Error(`the tool's door took no press of ${control}`);
      }, opened.id);
      const came = await opened.until(([title, under]) => window.__firstPictures.pictures.some((p) => p.screen !== title && p.step !== null && p.light >= under), [opened.title, LIGHT.black]);
      const pictures = await opened.page.evaluate(() => { window.__firstPictures.armed = false; return window.__firstPictures.pictures; });
      const ofRide = pictures.filter((p) => p.screen !== opened.title && p.step !== null);
      const firstLit = ofRide.findIndex((p) => !black(p.light));
      const dark = firstLit < 0 ? ofRide : ofRide.slice(0, firstLit);
      say(came && dark.length > 0 && dark.every((p) => p.entering === true), `THE SIGHT: the plain address by its own frames, a ride begun by the tool's door (pressControl ${opened.id}): ${dark.length} pictures of the page's own open the ride black (their middles read ${dark.length ? `${shown(Math.min(...dark.map((p) => p.light)))} to ${shown(Math.max(...dark.map((p) => p.light)))}` : 'none'}, black is under ${LIGHT.black}; the land entering on each: ${dark.every((p) => p.entering === true)}); the first that is not black${firstLit < 0 ? ' did not come' : ` reads ${shown(ofRide[firstLit].light)} at step ${ofRide[firstLit].step}, entering ${ofRide[firstLit].entering}`}`);
      say(opened.faults.length === 0 && opened.outside.length === 0, `that page threw nothing and asked for nothing outside${opened.faults.length ? `: ${opened.faults.slice(0, 2).join(' | ')}` : ''}`);
    } finally { await opened.close(); }
  }

  // The capture's door after the tool's door, on the plain page by its own frames.
  {
    const opened = await plainPage(launched.browser, site.url, window, PATIENCE_MS, LOOK_MS);
    try {
      const got = await opened.page.evaluate(async (control) => {
        if (!window.game.pressControl(control)) throw new Error(`the tool's door took no press of ${control}`);
        // On the plain page the kit may still be coming in two parts: the ride then stands when the kit is whole
        // (src/app/game.ts, toolWaits), so at the press either the land is entering or no ride stands yet.
        const before = { entering: window.game.world().entering === true, rides: window.showcase.run() !== null };
        const png = await window.showcase.gamePng();
        return { before, png, screen: window.showcase.screen().id, step: window.showcase.run()?.step ?? null, entering: window.game.world().entering === true };
      }, opened.id);
      const light = await lightOf(opened.page, got.png);
      say((got.before.entering || !got.before.rides) && !black(light) && got.entering === false && got.screen !== opened.title && got.step !== null, `THE CAPTURE'S DOOR AFTER THE TOOL'S DOOR, the plain address by its own frames: the same press, and a picture asked at once (gamePng): at the press the land was entering (${got.before.entering}) or no ride stood yet (${!got.before.rides}); the picture's middle reads ${shown(light)}; as it was read: screen ${got.screen}, step ${got.step}, entering ${got.entering}`);
      say(opened.faults.length === 0 && opened.outside.length === 0, `that page threw nothing and asked for nothing outside${opened.faults.length ? `: ${opened.faults.slice(0, 2).join(' | ')}` : ''}`);
    } finally { await opened.close(); }
  }

  // The same on the driven page: by the capture's door, and by the Game's own draw, which the door is.
  for (const door of ['the capture\'s door (gamePng)', 'the Game\'s own draw']) {
    const opened = await openGamePage(launched.browser, site.url, window, { needs: NEEDS });
    try {
      const { id } = await title(opened.page);
      const got = await opened.page.evaluate(async ([control, own]) => {
        if (!window.game.pressControl(control)) throw new Error(`the tool's door took no press of ${control}`);
        const before = window.game.world().entering === true;
        if (!own) return { before, png: await window.showcase.gamePng() };
        await window.game.draw({ alpha: 1 });
        const canvases = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height);
        return { before, png: canvases[0].toDataURL('image/png') };
      }, [id, door === 'the Game\'s own draw']);
      const light = await lightOf(opened.page, got.png);
      const now = await state(opened.page);
      say(got.before && !black(light) && now.entering === false && now.step === 0, `THE DRIVEN PAGE AFTER THE TOOL'S DOOR, drawn by ${door}: the land was entering at the press (${got.before}), the picture's middle reads ${shown(light)}; after it screen ${now.screen}, step ${now.step}, entering ${now.entering}`);
      say(opened.faults.length === 0 && opened.outside.length === 0, `that page threw nothing and asked for nothing outside${opened.faults.length ? `: ${opened.faults.slice(0, 2).join(' | ')}` : ''}`);
    } finally { await opened.close(); }
  }

  // The views' door: a stored ride loaded, then the picture of its start.
  {
    const opened = await openGamePage(launched.browser, site.url, window, { needs: NEEDS });
    try {
      await loadRide(opened.page, readJson(`replays/${ride}`));
      const light = await lightOf(opened.page, await call(opened.page, 'gamePng'));
      const now = await state(opened.page);
      say(!black(light) && now.entering === false && now.step === 0, `THE VIEWS' DOOR: ${ride} loaded (loadRide of tools/lib/game-page.mjs: loadReplay) and drawn (gamePng): the picture's middle reads ${shown(light)}; screen ${now.screen}, step ${now.step}, entering ${now.entering}`);
      say(opened.faults.length === 0 && opened.outside.length === 0, `that page threw nothing and asked for nothing outside${opened.faults.length ? `: ${opened.faults.slice(0, 2).join(' | ')}` : ''}`);
    } finally { await opened.close(); }
  }

  // The device's own press: the mouse and a finger, each in a window that has it (pressesOf).
  for (const { device, window: where } of presses) {
    const opened = await openGamePage(launched.browser, site.url, where, { needs: NEEDS });
    try {
      const { screen, id, control } = await title(opened.page);
      const point = { x: control.x + control.width / 2, y: control.y + control.height / 2 };
      if (device === 'the mouse') await opened.page.mouse.click(point.x, point.y);
      else await opened.page.touchscreen.tap(point.x, point.y);
      const rides = await untilRide(opened.page, screen, MOST);
      const light = await lightOf(opened.page, await call(opened.page, 'gamePng'));
      const now = await state(opened.page);
      say(rides && !black(light) && now.entering === false, `THE DEVICE'S OWN PRESS: ${device} on ${id} in the window ${where.name}, pictures until the ride stood (${rides}): its first picture's middle reads ${shown(light)}; screen ${now.screen}, step ${now.step}, entering ${now.entering}`);
      say(opened.faults.length === 0 && opened.outside.length === 0, `that page threw nothing and asked for nothing outside${opened.faults.length ? `: ${opened.faults.slice(0, 2).join(' | ')}` : ''}`);
    } finally { await opened.close(); }
  }
} finally {
  await launched.browser.close();
  await site.close();
}

console.log(`first-pictures page-check: ${bad === 0 ? 'ALL PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
