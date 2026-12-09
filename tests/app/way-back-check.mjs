// node tests/app/way-back-check.mjs [--window=<name>] [--end=<defeat|victory>] [--stills=<folder>]
// A RESULTS SCREEN ON THE WAY BACK TO THE MENU, ON THE REAL PAGE (the lead's ruling of Dec 6, 2026, 5:42 PM MT:
// "STILL. Defeat stands whole over ONE picture of its field of the size of the canvas from the press until the
// menu is laid; the land is let go as today; the picture is let go when the menu is laid ... A test holds that
// between the press and the first frame of the menu no frame draws the panel without the picture of its field,
// and that the picture is let go with the menu laid. Victory goes the same way").
// tests/app/way-back.test.ts holds the rule under Node (src/app/way-back.ts); this holds that the BUILT PAGE,
// running by its own clock (mode=live, a fresh save), DRAWS it. A ride is begun from the Title and ended: by
// the rider's death for Defeat, by the settling's end for Victory (the state is set as tests/app/page-check.mjs
// sets it for Defeat; the run's end and the screen are the game's own). With the results screen at rest the
// kit's files and the menu's layout are held back at the site (tests/app/page-check.mjs `menus` holds the
// kit's so), so the wait stands as long as the check wants, and MAIN MENU is pressed.
// The proof holds when, for each end and window:
//   1. the results screen stands laid and at rest over its field, the picture not held, none ever taken;
//   2. on every painted picture from the press while the results screen's picture stays (the page says the
//      screen laid is the results', the screen showing is the menu's), the picture of the field is held;
//   3. one picture was taken, of the canvas's size (its bytes are the canvas's dots, four a dot);
//   4. the still of the wait (the page's own canvas, read after a painted picture of the wait) loses no dot
//      of the field: no dot that was not black in the still at rest is black in it;
//   5. the land was let go as today (the door to the painted world says no level is entered);
//   6. with the files let through the menu is laid, and on its pictures the picture is not held: one taken,
//      one let go, no bytes;
//   7. the page threw nothing.
// A PRESS WHILE THE RESULTS SCREEN RISES (O1928, the prober's side finding; the lead's order of Dec 8, 2026, 2:30
// AM MT: "a press while Defeat rises freezes the half-risen panel for the way back. YOURS, RED FIRST"). The
// ruling's own word is "Defeat stands WHOLE ... from the press until the menu is laid", and a press is taken
// from the screen's first picture (kit/addenda/043, rule 7). A second visit of each end and window: the menu's
// layout alone is held back, from the start; MAIN MENU is pressed in the task of the first painted picture on
// which the results screen stands laid and its rise is not whole. The proof holds when:
//   8. the press fell on a rising screen: the page said a rise, and the panel's frame stood fainter than at
//      rest (so the proof is of a panel that was not whole when pressed);
//   9. on every painted picture of the wait after it the panel's frame stands as at rest, its place and its
//      strength (read at rest in the first visit, proof 1), and the picture of the field is held;
//  10. the page threw nothing.
// It NOTES, and holds nothing by, the longest gap between two pictures of the wait beside the longest of the
// results screen at rest (software drawing here: no figure of a device).
// Last line: `way-back: PASS` or `way-back: FAIL`; exit code 0 only on PASS.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';
import { STALL_WATCH, stallsHeld, stallsOf } from './stall-watch.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game): each wait's far limit.
const PATIENCE_MS = 240000;
/** The painted pictures read of the wait, and of the menu after it (the check's own). */
const WAITED = 30;
const AFTER = 3;
/** The windows of the ruling's sheet ("on the iPad and the upright phone"). */
const WINDOWS = ['ipad', 'phoneUpright'];
const ENDS = ['defeat', 'victory'];
const RIDE = 'menu.title.ride';
const LEAVE = 'run.result.main_menu';
// What the site holds back from the press on, so that the wait stands as long as the check wants: the kit's
// pictures (asked again where the kit did not keep their bytes) and the menu's own layout (a chunk of the
// build, never asked before a fresh save's first way back to the menu).
const HELD_BACK = ['**/assets/ui/kit/**', '**/layouts-*-main_menu-*.js'];
/** What the second visit holds back from its start: the menu's layout alone (the results screen's own pictures come as on any page). */
const MENU_FORM = HELD_BACK[1];
/** The panel's own frame, by the kit's name of it (the composed files' `panel.frame`). */
const PANEL = 'panel.frame';
/** The bytes of a dot of a picture (red, green, blue and its light). */
const BYTES_A_DOT = 4;

/** Put in the page before its own code: a Pause the page lays on itself for a stalled picture is resumed (software drawing; tests/app/hand-page-check.mjs does and says the same). */
const WATCH_SCRIPT = `(() => {
  const W = (window.__wayBack = { resumed: 0 });
  const look = () => {
    try {
      const g = window.game;
      const state = g && g.state ? g.state() : null;
      if (state && state.run.pause !== null && (g.core.ui().selfPause ?? null) !== null && g.pressControl('run.pause.resume')) W.resumed += 1;
    } catch (e) { /* the page's own faults are heard by the check */ }
    (window.__watchRaf ?? requestAnimationFrame)(look);
  };
  (window.__watchRaf ?? requestAnimationFrame)(look);
})()`;

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const windows = arg('window') === null ? WINDOWS : [arg('window')];
const ends = arg('end') === null ? ENDS : [arg('end')];
const stills = arg('stills');

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
/** The stalls of each window's ride, said before the last line (tests/app/stall-watch.mjs). */
const stallLines = [];
const say = (ok, text) => { if (!ok) bad += 1; console.log(`way-back: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`way-back: NOTE  ${text}`);
console.log(`way-back: drawing with ${drawing}`);

try {
  for (const end of ends) for (const name of windows) {
    const win = config().windows[name];
    if (typeof win !== 'object') throw new Error(`No window named ${name} in config/showcase.json.`);
    const tag = `${end} ${name}`;
    const context = await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1 });
    await context.addInitScript(STALL_WATCH);
    await context.addInitScript(WATCH_SCRIPT);
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
    let shut = false;
    const waiting = [];
    for (const held of HELD_BACK) await page.route(held, (route) => { if (shut) waiting.push(route); else void route.continue(); });
    const run = (fn, given) => page.evaluate(fn, given).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    const until = (fn, given = null) => page.waitForFunction(fn, given, { timeout: PATIENCE_MS }).then(() => true, () => false);
    /** What the page says of itself on each of some painted pictures, and when each came. */
    const frames = (count) => run(async (n) => {
      const g = window.game;
      const seen = [];
      for (let i = 0; i < n; i++) {
        const at = await new Promise((next) => requestAnimationFrame(next));
        const way = g.wayBack ? g.wayBack() : null;
        seen.push({ at, screen: g.screen().id, laid: g.laid(), controls: g.controls().length, holding: g.world().holding, held: way === null ? null : way.held, taken: way === null ? null : way.taken, dropped: way === null ? null : way.dropped, bytes: way === null ? null : way.bytes });
      }
      return seen;
    }, count);
    /**
     * The picture the player has before him, written where stills are asked for: the page's own canvas, read in
     * the task of a painted picture, after the page's own drawing of it. Not through `window.showcase.gamePng`:
     * that door waits for the screen asked for and draws it (src/app/game.ts `draw`), so it cannot show a wait.
     */
    const still = async (word) => {
      const url = await page.evaluate(async () => {
        await new Promise((next) => requestAnimationFrame(next));
        return document.querySelector('canvas').toDataURL('image/png');
      }).catch((e) => `fault: ${String(e.message ?? e).slice(0, 120)}`);
      if (url.startsWith('data:') && stills !== null) {
        mkdirSync(stills, { recursive: true });
        writeFileSync(join(stills, `${end}-${name}-${word}.png`), Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
      }
      return url;
    };
    const gap = (seen) => Math.round(Math.max(0, ...seen.slice(1).map((f, i) => f.at - seen[i].at)));

    await page.goto(`${site.url}?mode=live&window=${name}`);
    await run(async (ride) => { await window.showcase.ready; window.game.pressControl(ride); }, RIDE);
    const riding = await until(() => window.game.state() !== null && window.game.state().clock.tick > 0 && !window.game.world().entering && window.game.state().run.pause === null);
    // The window is the judged one AS ITS DEVICE OPENS IT (tests/app/true-window.mjs): the family the page lays is the window's own.
    const laidFamily = await run(() => window.game.layout().family);
    say(laidFamily === trueWindow(name).family, `${tag}: the page lays the family of the window, ${trueWindow(name).family} (it lays ${JSON.stringify(laidFamily)})`);
    // The run's end: the rider's death, or the end of the settling (src/sim/field `settle`).
    await run((how) => {
      const s = window.game.state();
      if (how === 'defeat') { s.rider.reviveLeft = 0; s.rider.hp = 0; } else { s.run.phase = 'settling'; s.run.settleUntil = s.clock.tick; }
    }, end);
    const stands = await until((id) => {
      const g = window.game;
      return g.screen().id === id && g.laid() !== null && g.laid().startsWith(`${id}/`) && (g.core.ui().resultsRise ?? null) === null && g.controls().some((c) => c.id === 'run.result.main_menu' && c.enabled);
    }, end);
    const rest = stands ? await frames(WAITED) : [];
    const atRest = Array.isArray(rest) ? rest[rest.length - 1] : undefined;
    say(riding && stands && atRest !== undefined && atRest.held === false && atRest.taken === 0 && atRest.bytes === 0,
      `${tag}: the ride ended and ${end} stands laid, at rest, over its field; no picture of the field is held and none was taken: ${JSON.stringify({ riding, stands, atRest: atRest ?? rest })}`);
    const before = await still('rest');
    /** The panel's frame at rest: its place and its strength (proof 9 reads the wait beside it). */
    const restPanel = stands ? await run((part) => window.game.drawn(part), PANEL) : [];

    shut = true;
    await run((leave) => { window.game.pressControl(leave); }, LEAVE);
    const seen = await frames(WAITED);
    const all = Array.isArray(seen) ? seen : [];
    const waited = all.filter((f) => f.laid !== null && f.laid.startsWith(`${end}/`) && f.screen !== end);
    say(all.length === WAITED && waited.length === all.length && waiting.length > 0 && waited.every((f) => f.held === true),
      `${tag}: on ${waited.filter((f) => f.held === true).length} of the ${waited.length} painted pictures after the press on which the picture of ${end} stays (${all.length} read; ${waiting.length} files held back at the site), the picture of its field is held`);
    const held = waited.find((f) => f.held === true);
    const dots = win.width * win.height;
    say(waited.length > 0 && waited.every((f) => f.taken === 1 && f.dropped === 0 && f.bytes === dots * BYTES_A_DOT),
      `${tag}: one picture taken, of the canvas's size: ${held === undefined ? 'none held' : `${held.bytes} bytes`} (the canvas ${win.width} by ${win.height}, ${dots * BYTES_A_DOT} bytes at ${BYTES_A_DOT} a dot)`);
    const after = await still('back');
    // The two stills, read by the page's own decoder: the dots of the field that went black.
    const read = before.startsWith('data:') && after.startsWith('data:') ? await run(async ([a, b]) => {
      const dotsOf = async (url) => {
        const img = new Image();
        img.src = url;
        await img.decode();
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const x = c.getContext('2d');
        x.drawImage(img, 0, 0);
        return x.getImageData(0, 0, c.width, c.height).data;
      };
      const [p, q] = [await dotsOf(a), await dotsOf(b)];
      let lost = 0;
      let differ = 0;
      let black = 0;
      for (let i = 0; i < p.length && i < q.length; i += 4) {
        const dark = q[i] === 0 && q[i + 1] === 0 && q[i + 2] === 0;
        const was = p[i] === 0 && p[i + 1] === 0 && p[i + 2] === 0;
        if (dark) black += 1;
        if (dark && !was) lost += 1;
        if (p[i] !== q[i] || p[i + 1] !== q[i + 1] || p[i + 2] !== q[i + 2]) differ += 1;
      }
      return { same: p.length === q.length, dots: p.length / 4, lost, differ, black };
    }, [before, after]) : { fault: `${before.slice(0, 80)} | ${after.slice(0, 80)}` };
    say(read.same === true && read.lost === 0,
      `${tag}: the still of the wait beside the still at rest: ${read.fault ?? `${read.lost} of ${read.dots} dots that were not black at rest are black on the way back (${read.black} black in all; ${read.differ} differ at all)`}`);
    const land = await run(() => { const w = window.game.world(); return { level: w.level ?? null, entering: w.entering, state: window.game.state() === null }; });
    say(land.state === true && land.level === null,
      `${tag}: the run is gone and the land was let go as today: ${JSON.stringify(land)}`);
    const resumed = await run(() => window.__wayBack.resumed);
    note(`${tag}: the page paused itself on a stalled picture and was resumed ${resumed} times; the longest gap between two pictures, ${gap(Array.isArray(rest) ? rest : [])} ms on ${end} at rest and ${gap(all)} ms from the press through the wait (software drawing: no figure of a device)`);

    shut = false;
    for (const route of waiting) void route.continue();
    const came = await until(() => window.game.world().holding === false && window.game.laid() !== null && window.game.laid().startsWith('main_menu/'));
    const settled = await frames(AFTER);
    const last = Array.isArray(settled) ? settled[settled.length - 1] : undefined;
    say(came && Array.isArray(settled) && settled.every((f) => f.laid.startsWith('main_menu/') && f.controls > 0 && f.held === false && f.taken === 1 && f.dropped === 1 && f.bytes === 0),
      `${tag}: the files let through, the menu is laid and the picture of the field is let go: ${JSON.stringify(last ?? settled)}`);
    await still('menu');
    say(faults.length === 0, `${tag}: the page threw nothing${faults.length ? `: ${faults.join(' | ').slice(0, 300)}` : ''}`);
    stallsHeld(say, stallLines, 'way-back', tag, await stallsOf(page).catch(() => null));
    await context.close();

    // THE SECOND VISIT: THE PRESS WHILE THE SCREEN RISES (O1928).
    const early = await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1 });
    await early.addInitScript(STALL_WATCH);
    await early.addInitScript(WATCH_SCRIPT);
    const second = await early.newPage();
    const thrown = [];
    second.on('pageerror', (e) => thrown.push(String(e.message).slice(0, 200)));
    const kept = [];
    await second.route(MENU_FORM, (route) => { kept.push(route); });
    const on = (fn, given) => second.evaluate(fn, given).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    await second.goto(`${site.url}?mode=live&window=${name}`);
    await on(async (ride) => { await window.showcase.ready; window.game.pressControl(ride); }, RIDE);
    const rode = await second.waitForFunction(() => window.game.state() !== null && window.game.state().clock.tick > 0 && !window.game.world().entering && window.game.state().run.pause === null, null, { timeout: PATIENCE_MS }).then(() => true, () => false);
    await on((how) => {
      const s = window.game.state();
      if (how === 'defeat') { s.rider.reviveLeft = 0; s.rider.hp = 0; } else { s.run.phase = 'settling'; s.run.settleUntil = s.clock.tick; }
    }, end);
    // Read and pressed in the page, picture by picture: the press falls in the task of the picture that shows the rise.
    const rose = rode ? await on(async ([id, leave, part, count, patience]) => {
      const g = window.game;
      const picture = () => new Promise((next) => requestAnimationFrame(next));
      const from = await picture();
      let press = null;
      while (press === null) {
        const at = await picture();
        if (at - from > patience) return { fault: 'the results screen never stood rising' };
        const rise = g.core.ui().resultsRise ?? null;
        const laid = g.laid();
        if (g.screen().id !== id || laid === null || !laid.startsWith(`${id}/`) || rise === null) continue;
        if (!g.controls().some((c) => c.id === leave && c.enabled)) continue;
        press = { rise, panel: g.drawn(part), pressed: g.pressControl(leave) };
      }
      const seen = [];
      for (let i = 0; i < count; i++) {
        await picture();
        const way = g.wayBack();
        seen.push({ screen: g.screen().id, laid: g.laid(), held: way.held, panel: g.drawn(part) });
      }
      return { press, seen };
    }, [end, LEAVE, PANEL, WAITED, PATIENCE_MS]) : { fault: 'no ride' };
    const pressAt = rose.press ?? null;
    const lower = (a, b) => a.length === b.length && a.length > 0 && a.every((p, i) => p.alpha < b[i].alpha);
    say(pressAt !== null && pressAt.pressed === true && lower(pressAt.panel, restPanel),
      `${tag}, pressed while it rises: the press fell on a rising screen, its panel fainter than at rest: ${JSON.stringify(pressAt === null ? rose : { rise: pressAt.rise, panel: pressAt.panel, atRest: restPanel })}`);
    const wait = (rose.seen ?? []).filter((f) => f.laid !== null && f.laid.startsWith(`${end}/`) && f.screen !== end);
    const whole = wait.filter((f) => JSON.stringify(f.panel) === JSON.stringify(restPanel));
    say(wait.length === WAITED && kept.length > 0 && whole.length === wait.length && wait.every((f) => f.held === true),
      `${tag}, pressed while it rises: on ${whole.length} of the ${wait.length} painted pictures of the wait (${WAITED} read; the menu's layout held back) the panel's frame stands as at rest ${JSON.stringify(restPanel)}${whole.length === wait.length ? '' : `; the first that does not: ${JSON.stringify(wait.find((f) => JSON.stringify(f.panel) !== JSON.stringify(restPanel))?.panel ?? null)}`}; the picture of the field held on ${wait.filter((f) => f.held === true).length}`);
    if (stills !== null) {
      const url = await second.evaluate(async () => { await new Promise((next) => requestAnimationFrame(next)); return document.querySelector('canvas').toDataURL('image/png'); }).catch(() => '');
      if (url.startsWith('data:')) { mkdirSync(stills, { recursive: true }); writeFileSync(join(stills, `${end}-${name}-pressed-rising.png`), Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')); }
    }
    say(thrown.length === 0, `${tag}, pressed while it rises: the page threw nothing${thrown.length ? `: ${thrown.join(' | ').slice(0, 300)}` : ''}`);
    for (const route of kept) void route.abort().catch(() => undefined);
    stallsHeld(say, stallLines, 'way-back', `${tag}, pressed while it rises`, await stallsOf(second).catch(() => null));
    await early.close();
  }
} finally {
  await browser.close();
  await site.close();
}
for (const line of stallLines) console.log(line);
console.log(`way-back: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
