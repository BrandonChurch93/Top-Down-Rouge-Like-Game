// node tests/app/main-rider-check.mjs [window=NAME] [stills=DIR]
// ROW O2417 (the keeper's list; the lead's line of Dec 9, 2026, 4:37 PM MT: "the picture of the rider is not
// drawn for 1.6 s after Main opens from Defeat"; from the second screens helper's record of the receipt on Main,
// work/reports/screens_helper_2.md: "UNKNOWN: in 2 of 8 stills taken about 1.6 s after Main opened from Defeat
// the rider's picture was not yet drawn; at 5 s it was, in both. A slow machine or a late picture: not measured").
// MEASURED HERE: for how many painted frames after Defeat's MAIN MENU the rider is not on the canvas, and what
// stands there.
//
// The built page is played by its own clock (the address alone, mode=live), each of the four judged windows as
// its device opens it (tests/app/true-window.mjs). Two rides a window: the first from the Title's RIDE (begun
// before the rest of the kit has come, src/ui/paint.ts `Kit.short`), the second through the menus (Level select,
// Enter, Start, Ride out). Each ride falls as tests/app/page-check.mjs `menus` makes one fall (the rider's health
// gone with no revive left, by the check's hand; a fall is the one road to Defeat), and Defeat's MAIN MENU is
// pressed. From that press EVERY frame the page paints is read in the frame, after the page's own drawing: the
// composition that stands on the canvas (window.game.laid()), whether the menus' pictures are waited for
// (window.game.world().holding), the count of controls, the rider's composed pieces (window.game.drawn of the
// kit's row, src/app/title-art.ts `RIDER_ROW`), and the canvas's own pixels in the box the carried file of Main
// gives the rider's layer.
//
// WHAT THE PAGE DOES, BY ITS OWN LINES (src/app/core.ts `leaveRun`: the ride is gone at the press and Main is the
// screen at once, no step between; src/app/game.ts: the menus' pictures were let go in the ride, and "a menu's
// first frame after a ride waits until the hold has answered, with the frame before kept", the lead's ruling of
// Dec 3, 2026, 3:30 PM MT on O732; then `withPaintings` lays the rider outside a ride). So the lines held are:
//   1. the ride falls to Defeat, and Defeat stands laid (else nothing is proved, said in red);
//   2. from the press, a painted frame is the wait (Defeat's composition kept, no control) or Main with its
//      controls, and no frame of the wait comes after a frame of Main;
//   3. EVERY painted frame of Main holds the rider's piece, and the pixels of the rider's box on it are those of
//      the Main that stands at the end of the watch: no frame of Main is painted without its rider;
//   4. no file of the kit is asked of the site from the press on (the kit kept the menus' bytes), no page fault.
// The count of the wait's frames and its length by the page's clock are PRINTED, not judged: they are this
// machine's (the browser draws in software here), and no line of the plan gives a bound for them.
// No number of the game is typed here. The check's own numbers (how long it watches, how finely it reads the
// box, how far two pictures of the box may stand apart) are named below; none is a number of the game.
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config, readJson } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

/** The kit's row of the rider and the name its layer has in the carried files (src/app/title-art.ts; tests/app/title-art.test.ts holds them the kit's own). */
const RIDER_ROW = 'art.title.rider';
const RIDER_AT = 'rider layer (knight; Greatsword rider owed)';
/** How long a ride, a fall and Main's coming are each waited for, in ms (software drawing: seconds a frame on the largest windows). */
const WAITS_MS = 120_000;
/** How long Main is watched after its first painted frame, in ms. */
const WATCH_MS = 3_000;
/** The side of the square the rider's box is read down to, in px, and the width a kept still is drawn at. */
const READ_PX = 96;
const STILL_PX = 480;
/** Two readings of the box are one picture where their channels stand this far apart or less, in the mean (of 255). */
const SAME = 1;

const only = process.argv.find((a) => a.startsWith('window='))?.slice('window='.length) ?? null;
const stillsTo = process.argv.find((a) => a.startsWith('stills='))?.slice('stills='.length) ?? null;
const windows = Object.entries(config().windows).filter(([, w]) => typeof w === 'object').map(([name]) => name).filter((name) => only === null || name === only);
ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`main-rider-check: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
console.log(`main-rider-check: NOTE  the browser draws in ${drawing}; the times below are this machine's`);
if (stillsTo !== null) mkdirSync(stillsTo, { recursive: true });

/** A Pause the page lays on itself on a stalled picture is resumed (tests/app/page-check.mjs `OWN_PAUSE_WATCH`: software drawing passes the plan's stall line). */
const OWN_PAUSE = `(() => {
  const look = () => {
    try { const g = window.game; if (g && g.state && g.state() !== null && g.screen().id === 'pause' && (g.core.ui().selfPause ?? null) !== null) g.pressControl('run.pause.resume'); } catch { /* the page is not up yet */ }
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
})()`;
/** The presses of a second ride, as a player goes from Main (the ids the composed screens give their controls). */
const SECOND_ROAD = ['level_select', 'menu.map.enter', 'menu.land.start', 'menu.loadout.ride_out'];

for (const name of windows) {
  const { family, context: opens } = trueWindow(name);
  const context = await browser.newContext(opens);
  await context.addInitScript(OWN_PAUSE);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  let asked = 0;
  await page.route('**/assets/ui/kit/**', (route) => { asked += 1; void route.continue(); });
  const until = (fn, ms) => page.waitForFunction(fn, null, { timeout: ms }).then(() => true, () => false);
  await page.goto(`${site.url}?mode=live`);
  await page.evaluate(async () => { await window.showcase.ready; });
  const laysFamily = await page.evaluate(() => window.game.layout().family);
  say(laysFamily === family, `${name}: the live page lays the family of its window, ${family} (${laysFamily})`);
  // The rider's box, as each carried file of Main at this family gives it (Text size 100, the page's first), in shares of the family's reference window.
  const shape = readJson('src/data/ui/rules.json').shapes[family];
  const boxes = {};
  for (const file of readdirSync(at('src', 'ui', 'layouts', 'main_menu'))) {
    const tail = `_${family}.json`;
    if (!file.endsWith(tail)) continue;
    const layer = readJson(`src/ui/layouts/main_menu/${file}`).elements.find((el) => el.name === RIDER_AT);
    if (layer?.box !== undefined) boxes[file.slice(0, -tail.length)] = [layer.box[0] / shape.pt[0], layer.box[1] / shape.pt[1], layer.box[2] / shape.pt[0], layer.box[3] / shape.pt[1]];
  }
  for (const ride of ['the first ride, from the Title', 'the second ride, through the menus']) {
    const kitBefore = await page.evaluate(() => window.game.kitParts());
    if (ride.startsWith('the first')) await page.evaluate(() => { window.game.pressControl('menu.title.ride'); });
    else {
      await page.evaluate(async ({ road, ms }) => {
        const g = window.game;
        const comes = (ok) => new Promise((done) => { const from = performance.now(); const look = () => (ok() || performance.now() - from > ms ? done(ok()) : requestAnimationFrame(look)); look(); });
        for (const id of road) { await comes(() => g.controls().some((c) => c.id === id && c.enabled)); g.pressControl(id); await new Promise((next) => requestAnimationFrame(next)); }
      }, { road: SECOND_ROAD, ms: WAITS_MS });
    }
    const riding = await until(() => window.game.screen().id === 'hud' && window.game.state() !== null && window.game.state().clock.tick > 0, WAITS_MS);
    await page.evaluate(() => { const s = window.game.state(); if (s !== null) { s.rider.reviveLeft = 0; s.rider.hp = 0; } });
    const fell = await until(() => window.game.screen().id === 'defeat' && window.game.laid() !== null && window.game.laid().startsWith('defeat/') && window.game.controls().some((c) => c.id === 'run.result.main_menu' && c.enabled), WAITS_MS);
    const atDefeat = await page.evaluate(() => ({ whole: window.game.kitParts().whole, held: window.game.world().held, holding: window.game.world().holding }));
    say(riding && fell, `${name}, ${ride}: the ride falls to Defeat and Defeat stands laid with its MAIN MENU live: ${JSON.stringify({ riding, fell, kitWholeAtThePressOnRide: kitBefore.whole, atDefeat })}`);
    if (!(riding && fell)) continue;
    const askedBefore = asked;
    // THE WATCH: put in at the press; it reads after the page's own drawing of the frame (the page asked for its
    // frame before the watch asked for its own, so the page's comes first), while the canvas still holds it.
    await page.evaluate(({ RIDER_ROW, READ_PX, STILL_PX, boxes }) => {
      const g = window.game;
      const canvas = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
      const read = document.createElement('canvas'); read.width = READ_PX; read.height = READ_PX;
      const pen = read.getContext('2d', { willReadFrequently: true });
      const still = document.createElement('canvas'); still.width = STILL_PX; still.height = Math.round(STILL_PX * canvas.height / canvas.width);
      const stillPen = still.getContext('2d');
      const from = performance.now();
      const w = (window.__riderWatch = { on: true, frames: [], stills: {}, box: null, canvas: [canvas.width, canvas.height] });
      const look = () => {
        if (!w.on) return;
        const laid = g.laid();
        const frame = { t: Math.round(performance.now() - from), laid, holding: g.world().holding, screen: g.screen().id, controls: g.controls().length, rider: g.drawn(RIDER_ROW).length, px: null };
        if (w.box !== null) {
          pen.clearRect(0, 0, READ_PX, READ_PX);
          pen.drawImage(canvas, w.box[0] * canvas.width, w.box[1] * canvas.height, w.box[2] * canvas.width, w.box[3] * canvas.height, 0, 0, READ_PX, READ_PX);
          frame.px = Array.from(pen.getImageData(0, 0, READ_PX, READ_PX).data);
        }
        stillPen.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, still.width, still.height);
        const kind = laid !== null && laid.startsWith('main_menu/') ? (w.stills.firstMain === undefined ? 'firstMain' : 'lastMain') : 'wait';
        w.stills[kind] = still.toDataURL('image/png');
        w.frames.push(frame);
        requestAnimationFrame(look);
      };
      g.pressControl('run.result.main_menu');
      w.pressed = { screen: g.screen(), state: g.state() === null };
      // The moment of Main the page stands on names the file whose rider's box is read.
      w.box = w.pressed.screen.id === 'main_menu' ? boxes[w.pressed.screen.moment] ?? null : null;
      requestAnimationFrame(look);
    }, { RIDER_ROW, READ_PX, STILL_PX, boxes });
    const pressed = await page.evaluate(() => window.__riderWatch.pressed);
    const box = pressed.screen.id === 'main_menu' ? boxes[pressed.screen.moment] ?? null : null;
    const came = await until(() => window.game.laid() !== null && window.game.laid().startsWith('main_menu/'), WAITS_MS);
    await page.waitForTimeout(WATCH_MS);
    const watch = await page.evaluate((SAME) => {
      const w = window.__riderWatch;
      w.on = false;
      const read = w.frames.filter((f) => f.px !== null);
      const last = read.length > 0 ? read[read.length - 1].px : null;
      for (const f of w.frames) {
        if (f.px === null || last === null) { f.far = null; f.clear = null; delete f.px; continue; }
        let sum = 0, clear = 0;
        for (let i = 0; i < last.length; i++) { sum += Math.abs(f.px[i] - last[i]); }
        for (let i = 3; i < f.px.length; i += 4) if (f.px[i] === 0) clear += 1;
        f.far = sum / last.length; f.clear = clear; delete f.px;
      }
      return { frames: w.frames, stills: w.stills, canvas: w.canvas, same: SAME };
    }, SAME);
    const isMain = (f) => f.laid !== null && f.laid.startsWith('main_menu/');
    const frames = watch.frames;
    const main = frames.filter(isMain);
    const wait = frames.filter((f) => !isMain(f));
    const firstMain = frames.findIndex(isMain);
    const inOrder = firstMain < 0 || frames.slice(firstMain).every(isMain);
    const waitIsDefeat = wait.every((f) => f.laid !== null && f.laid.startsWith('defeat/') && f.controls === 0 && f.screen === 'main_menu');
    const mainLive = main.every((f) => f.controls > 0 && !f.holding && f.screen === 'main_menu');
    const bare = main.filter((f) => f.rider === 0);
    const unlike = main.filter((f) => f.far === null || f.far > SAME);
    const unread = main.filter((f) => f.clear === null || f.clear > 0);
    say(pressed.screen.id === 'main_menu' && pressed.state && box !== null, `${name}, ${ride}: at the press the page's screen is Main and the ride is gone, with no step between (${JSON.stringify(pressed)}); the file of that moment holds the rider's layer`);
    say(came && main.length > 0 && inOrder && waitIsDefeat && mainLive,
      `${name}, ${ride}: from the press ${frames.length} frames were painted: ${wait.length} of the wait (the canvas keeps ${JSON.stringify([...new Set(wait.map((f) => f.laid))])}, no control; ${wait.filter((f) => f.holding).length} of them with the menus' pictures waited for), then ${main.length} of ${JSON.stringify([...new Set(main.map((f) => f.laid))])} with its controls; no frame of the wait after a frame of Main. MEASURED, this machine: Main's first frame ${main[0]?.t ?? 'never'} ms after the press`);
    say(main.length > 0 && bare.length === 0 && unlike.length === 0 && unread.length === 0,
      `${name}, ${ride}: every painted frame of Main holds the rider's piece and the pixels of the rider's box are those of the Main that stands at the end: ${bare.length} of ${main.length} frames without the piece, ${unlike.length} whose box stands further than ${SAME} of 255 from the last (the first frame of Main: ${main[0]?.far ?? 'none'}; the last frame of the wait: ${wait.length > 0 ? wait[wait.length - 1].far : 'none'}), ${unread.length} not read whole`);
    say(asked === askedBefore && faults.length === 0, `${name}, ${ride}: ${asked - askedBefore} files of the kit asked of the site from the press on; page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
    if (stillsTo !== null) {
      const tag = `${name}-${ride.startsWith('the first') ? 'first' : 'second'}`;
      for (const [kind, url] of Object.entries(watch.stills)) writeFileSync(`${stillsTo}/${tag}-${kind}.png`, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
    }
  }
  await context.close();
}
await browser.close();
await site.close();
console.log(`main-rider-check: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
