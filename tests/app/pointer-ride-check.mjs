// node tests/app/pointer-ride-check.mjs [--window=<name>] [rides=1]
// A RIDE BEGUN AS A PLAYER BEGINS IT: BY THE POINTER (the lead's YES of Dec 6, 2026, 5:52 AM MT, finding (1) of
// the stand-in red: "a check that presses RIDE by the pointer as a player does, red first, then the land sent
// to the card only when the menus are let go"). tests/doorways/stand-in-check.mjs begins its rides by the
// tool's door (`game.pressControl`), which asks no land at the press; a player's press asks the land while the
// menu stands (R119, src/app/core.ts `atPress`, src/app/game.ts `asksLand`), and what the page holds between
// that press and the ride's first step was held by no check.
// The built page of a visitor (mode=live, a fresh save) in the four windows, every press made by the pointer
// on the middle of the control as the page lays it (a finger's tap where the window's device is touched, the
// mouse's click where it is not). Two rides: the first from the Title the page opens on,
// pressed as soon as RIDE stands (the rest of the kit is still coming); the second through the menus (Level
// select, Enter, Start, Ride out) on a whole kit. At every frame the page paints a row is kept, as the
// stand-in check keeps it (the page's own count, TALLY_SCRIPT of src/app/doorways/picture-memory.mjs; the
// judging is tests/doorways/held-together.mjs, held by its own test).
// Before the first press, in every window: when the Title stands on a fresh save, the first land's list has
// been asked of the net no later than a rest after it (the lead's ruling of Dec 6, 2026, 6:58 AM MT: "the
// land is asked as soon as the Title stands ... on a fresh save the land's files are asked no later than
// the step after the Title is laid"; src/app/game.ts `kitHolds`, src/app/world.ts `warm`).
// The proof holds when, in every window and for each ride:
//   1. the pointer's press began the ride: its state stands and the rules took their first step;
//   2. no painted frame from that press to the first step holds pictures of the menus and of a land together
//      (row O619: the ledger's peak is the base and the HEAVIER of the menus and a land, never both), and the
//      land's were held at the first step (else the line proves nothing, and says so in red);
//   3. at no INSTANT of that stretch is a picture laid on the card while the card holds pictures of the menus
//      and of a land together: the frames of line 2 are the painted ones, and a land sent to the card and
//      the menus let go inside one step are between two of them (BOTH_SCRIPT: the count is read at every
//      picture the page lays on the card, after the page's own count has taken it);
//   4. no file of the menus is asked of the server A SECOND TIME from the ride's beginning on. The bytes of
//      the menus' rows a ride cut short are asked for once, from the ride's first step on (the lead's ruling of
//      Dec 6, 2026, 12:29 PM MT, "from the first step of the ride"; src/app/game.ts `brought`, src/ui/paint.ts
//      `Kit.bring`), and are counted and said; that no picture is made of them in the stretch is lines 2 and 3.
//      The line read "no file of the menus is asked" before, and went red in ride 1 of all four windows with
//      K1's cb0ebfaa (the asking told from the first picture on which the ride may step).
//   5. the page lays the family of the window it is opened in (the window as its device opens it,
//      tests/app/true-window.mjs), so a line of the upright phone is a line of the upright phone's menus.
// Last line: `pointer-ride: PASS` or `pointer-ride: FAIL`; exit code 0 only on PASS.
import { readFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { STALL_WATCH, stallsHeld, stallsOf } from './stall-watch.mjs';
import { LEDGER, MENUS, TALLY_SCRIPT, landCodes } from '../../src/app/doorways/picture-memory.mjs';
import { heldTogether, ofLands, ownSizes } from '../doorways/held-together.mjs';
import { liveScreens } from '../doorways/live-screens.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game): each wait's far limit, and the rest between two askings.
const PATIENCE_MS = 240000;
const REST_MS = 100;
// How long a press is watched before it is made again, in ms (the check's own patience, no number of the game).
const AGAIN_MS = 10000;
const LIVE = liveScreens();
// The presses that end a ride, as a person makes them (the stand-in check's own road).
const END = [[LIVE, 'pause'], ['pause', 'run.pause.leave'], ['leave_prompt', 'run.pause.leave_end_btn'], ['end_run_confirm', 'run.pause.leave_end_btn']];
const INTO = [
  [['title', 'menu.title.ride']],
  [['main_menu', 'level_select'], ['world_map', 'menu.map.enter'], ['land_view', 'menu.land.start'], ['loadout', 'menu.loadout.ride_out']],
];
// Handed to the page after the page's own count (TALLY_SCRIPT): at every picture laid on the card while the
// watch is on, the menus' and the lands' own held are read, and a laying that finds both is kept.
const BOTH_SCRIPT = `(() => {
  const P = typeof WebGL2RenderingContext === 'undefined' ? null : WebGL2RenderingContext.prototype;
  const R = (window.__pointerBoth = { own: [], land: [], on: false, laid: 0, hits: [] });
  if (!P) return;
  for (const name of ['texImage2D', 'texStorage2D']) {
    const real = P[name];
    if (typeof real !== 'function') continue;
    P[name] = function (...a) {
      const out = real.apply(this, a);
      try {
        if (R.on) {
          R.laid += 1;
          const held = window.__pictureMemory.held;
          const menus = R.own.reduce((n, s) => n + (held[s] ?? 0), 0);
          const land = R.land.reduce((n, s) => n + (held[s] ?? 0), 0);
          if (menus > 0 && land > 0) R.hits.push({ menus, land, laid: window.game && window.game.laid ? window.game.laid() : null, ride: !!window.game && window.game.state() !== null });
        }
      } catch (e) { /* the watch never breaks the page */ }
      return out;
    };
  }
})()`;
// The first land's pack: its code in small letters (src/world/index.ts `packOf`).
const FIRST_PACK = String(landCodes()[0]).toLowerCase();
const only = process.argv.find((a) => a.startsWith('--window='))?.slice('--window='.length) ?? null;
const rides = Number(process.argv.find((a) => a.startsWith('rides='))?.slice('rides='.length) ?? INTO.length);

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
/** The stalls of each window's rides, said before the last line (tests/app/stall-watch.mjs). */
const stallLines = [];
// The presses of a road that the page did not take and the check made again (said, not judged: see `walk`).
const againLines = [];
const say = (ok, text) => { if (!ok) bad += 1; console.log(`pointer-ride: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
console.log(`pointer-ride: drawing with ${drawing}`);

try {
  const rows = readFileSync(at(LEDGER), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).slice(1).map((l) => l.split('\t')).map(([group, file, width, height]) => ({ group, file, size: `${width}x${height}` }));
  const menus = rows.filter((r) => r.group === MENUS);
  const others = new Set(rows.filter((r) => r.group !== MENUS).map((r) => r.size));
  const menusOwn = [...new Set(menus.map((r) => r.size))].filter((size) => !others.has(size));
  const landOwn = ownSizes(rows, ofLands(landCodes()));
  say(menusOwn.length > 0 && landOwn.length > 0, `the ledger tells the menus' pictures by ${menusOwn.length} sizes of their own and the lands' by ${landOwn.length}`);
  const ofMenus = (address) => { const path = decodeURIComponent(new URL(address).pathname); return menus.some((r) => path.endsWith(`/${r.file}`)); };

  for (const [name, win] of menusOwn.length > 0 && landOwn.length > 0 ? Object.entries(config().windows).filter(([n, w]) => typeof w === 'object' && (only === null || n === only)) : []) {
    // The window as its device opens it: the points, the px a point and the touch of its family (tests/app/true-window.mjs).
    const device = trueWindow(name);
    const context = await browser.newContext(device.context);
    await context.addInitScript(STALL_WATCH);
    await context.addInitScript(TALLY_SCRIPT);
    await context.addInitScript(BOTH_SCRIPT);
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
    let riding = false;
    const late = [];
    /** Every file of the menus asked of the server since the page was opened, by its path; and those first asked in a ride. */
    const askedOnce = new Set();
    const brought = [];
    /** The files of the first land's pack asked of the server so far, by their names. */
    const ofLand = [];
    page.on('request', (r) => {
      const path = decodeURIComponent(new URL(r.url()).pathname);
      if (ofMenus(r.url())) {
        if (riding) (askedOnce.has(path) ? late : brought).push(path.split('/').pop());
        askedOnce.add(path);
      }
      if (path.includes(`/assets/${FIRST_PACK}/`)) ofLand.push(path.split('/').pop());
    });
    await page.goto(`${site.url}?mode=live&window=${name}`);
    const up = await page.evaluate(({ own, land }) => {
      const P = (window.__pointerRide = { rows: [], faults: [] });
      window.__pointerBoth.own = own;
      window.__pointerBoth.land = land;
      const frame = () => {
        (window.__watchRaf ?? requestAnimationFrame)(frame);
        try {
          const g = window.game;
          if (g === undefined) return;
          const held = window.__pictureMemory.held;
          const state = g.state();
          P.rows.push({ t: Math.round(performance.now()), laid: g.laid ? g.laid() : g.screen().id, menus: own.reduce((n, s) => n + (held[s] ?? 0), 0), land: land.reduce((n, s) => n + (held[s] ?? 0), 0), ride: state !== null, tick: state === null ? null : state.clock.tick });
        } catch (e) { P.faults.push(String(e?.message ?? e)); }
      };
      (window.__watchRaf ?? requestAnimationFrame)(frame);
      return true;
    }, { own: menusOwn, land: landOwn }).catch((e) => String(e.message ?? e));
    if (up !== true) { say(false, `${name}: the page did not come up: ${up}`); await context.close(); continue; }

    const until = (fn, arg) => page.waitForFunction(fn, arg, { timeout: PATIENCE_MS, polling: REST_MS }).then(() => true, () => false);
    const soon = (fn, arg) => page.waitForFunction(fn, arg, { timeout: AGAIN_MS, polling: REST_MS }).then(() => true, () => false);
    const again = [];
    /** The pointer on the middle of a control as the page lays it; false where the control is not on the screen laid. */
    const point = async (id) => {
      const where = await page.evaluate((c) => {
        const canvas = document.getElementById('stage');
        const k = window.game.controls().find((b) => b.id === c && b.enabled !== false);
        if (!k || !canvas) return null;
        const r = canvas.getBoundingClientRect();
        return { x: r.left + r.width * (k.x + k.width / 2) / canvas.width, y: r.top + r.height * (k.y + k.height / 2) / canvas.height };
      }, id);
      if (where === null) return false;
      // PICK (the lead's YES of Dec 6, 2026, 5:52 AM MT says "presses RIDE by the pointer as a player does" and
      // names no device): where the window's device is touched the player's pointer is a finger, so the press is
      // a tap; else the mouse's click. To undo: the mouse's click everywhere, as before.
      if (device.context.hasTouch) await page.touchscreen.tap(where.x, where.y);
      else await page.mouse.click(where.x, where.y);
      return true;
    };
    /**
     * A road is walked by the pointer: each press waits for its screen laid with the control on it; a screen further down the road laid already is taken as reached.
     * A PRESS THE PAGE DID NOT TAKE IS MADE AGAIN, AS A PERSON MAKES IT (the landing builder's measure of Dec 11,
     * 2026, 7:20 AM MT, on main 567ee9a4 and a slow seat: the page paused itself at the ride's first step, and after
     * a Pause the player did not ask for it drops the first finger that lands in the stick's zone, src/app/
     * deaf-moment.ts; on the iPad and the sideways phone the Pause's row of the way out lies there, the check's one
     * tap was dropped, and the check waited its whole patience out and said the ride was not left). This check
     * judges the pictures of the way into a ride, not the Pause's taps: each press made again is counted and SAID
     * with the window's lines, and the way out fails only where the page never takes the press in the check's patience.
     */
    const walk = async (road) => {
      for (let i = 0; i < road.length; i++) {
        const on = [road[i][0]].flat();
        const id = road[i][1];
        const further = road.slice(i + 1).flatMap(([s]) => s);
        const there = await until(([screens, c, later]) => {
          const g = window.game;
          if (!g) return false;
          const laid = String(g.laid ? g.laid() : `${g.screen().id}/`);
          if (later.some((f) => laid.startsWith(`${f}/`))) return true;
          return screens.some((o) => laid.startsWith(`${o}/`)) && g.controls().some((b) => b.id === c && b.enabled !== false);
        }, [on, id, further]);
        const laid = await page.evaluate(() => String(window.game.laid ? window.game.laid() : window.game.screen().id));
        if (!there) return `${id} was never to be pressed on ${on.join(' or ')}: ${laid} is laid`;
        if (further.some((f) => laid.startsWith(`${f}/`))) continue;
        if (!(await point(id))) { i -= 1; await page.waitForTimeout(REST_MS); continue; }
        // The press is taken when the screen laid is another, or the control is gone from it. Watched for a
        // while and not taken, it is made again where the control still stands on the screen laid.
        for (let tries = 1; ; tries++) {
          if (await soon(([was, c]) => { const g = window.game; return String(g.laid ? g.laid() : g.screen().id) !== was || !g.controls().some((b) => b.id === c && b.enabled !== false); }, [laid, id])) break;
          if (tries * AGAIN_MS >= PATIENCE_MS) return `${id} was pressed ${tries} times on ${laid} and never taken`;
          if (!(await point(id))) break;
          again.push(`${id} on ${laid}`);
        }
      }
      return null;
    };

    // The Title stands on a fresh save: a rest later the first land's list has been asked.
    const titled = await until(() => { const g = window.game; return !!g && String(g.laid ? g.laid() : g.screen().id).startsWith('title/') && g.controls().some((b) => b.id === 'menu.title.ride' && b.enabled !== false); });
    await page.waitForTimeout(REST_MS);
    // The window is the judged one AS ITS DEVICE OPENS IT (tests/app/true-window.mjs): the family the page lays is the window's own.
    const laidFamily = titled ? await page.evaluate(() => window.game.layout().family) : null;
    say(laidFamily === trueWindow(name).family, `${name}: the page lays the family of the window, ${trueWindow(name).family} (it lays ${laidFamily})`);
    say(titled && ofLand.includes('pack.json'), `${name}: a rest after the Title stood the first land's list is asked of the net (assets/${FIRST_PACK}/: ${ofLand.length} files asked${ofLand.length ? `, ${ofLand.slice(0, 3).join(', ')}` : ''})`);

    for (let ride = 1; ride <= Math.min(rides, INTO.length); ride++) {
      const road = INTO[ride - 1];
      const lost = await walk(road.slice(0, -1));
      const [lastOn, lastId] = road.at(-1);
      const stands = lost === null && await until(([o, c]) => { const g = window.game; return !!g && String(g.laid ? g.laid() : g.screen().id).startsWith(`${o}/`) && g.controls().some((b) => b.id === c && b.enabled !== false); }, [lastOn, lastId]);
      if (!stands) { say(false, `${name}, ride ${ride}: the road to ${lastId} was not walked: ${lost ?? `${lastId} never stood on ${lastOn}`}`); break; }
      const from = await page.evaluate(() => { const B = window.__pointerBoth; B.hits = []; B.laid = 0; B.on = true; return window.__pointerRide.rows.length; });
      late.length = 0;
      brought.length = 0;
      const pressed = Date.now();
      const took = await point(lastId);
      const began = took && await until(() => window.game.state() !== null);
      riding = began;
      const stepped = began && await until(() => { const s = window.game.state(); return s !== null && s.clock.tick > 0; });
      const stepMs = Date.now() - pressed;
      say(took && began && stepped, `${name}, ride ${ride}: the pointer on ${lastId} began the ride and the rules took their first step (${stepped ? `${stepMs} ms after the press` : `pressed ${took}, state ${began}, step ${stepped}`})`);
      if (!stepped) break;
      // The frame that paints the first step is waited for: the stretch ends with it.
      await until((n) => window.__pointerRide.rows.slice(n).some((r) => r.tick !== null && r.tick > 0), from);
      const both = await page.evaluate(() => { const B = window.__pointerBoth; B.on = false; return { laid: B.laid, hits: B.hits }; });
      const seen = await page.evaluate((n) => window.__pointerRide.rows.slice(n), from);
      const first = seen.findIndex((r) => r.tick !== null && r.tick > 0);
      const wait = first < 0 ? seen : seen.slice(0, first + 1);
      const together = heldTogether(wait);
      const landAtStep = first < 0 ? 0 : seen[first].land;
      say(landAtStep > 0 && together.length === 0, `${name}, ride ${ride}: no painted frame from the press to the first step holds the menus' pictures and a land's together (${together.length} of ${wait.length} frames${together.length ? `, for ${together.at(-1).t - together[0].t} ms, laid ${[...new Set(together.map((r) => r.laid))].join(', ')}, the menus' ${Math.max(...together.map((r) => r.menus))} with the land's ${Math.max(...together.map((r) => r.land))}` : ''}; the frame of the first step holds ${landAtStep} of the land's and ${first < 0 ? '-' : seen[first].menus} of the menus')`);
      say(both.laid > 0 && both.hits.length === 0, `${name}, ride ${ride}: at no instant of that stretch is a picture laid on the card while it holds the menus' pictures and a land's together (${both.hits.length} of ${both.laid} layings${both.hits.length ? `; the most: the menus' ${Math.max(...both.hits.map((h) => h.menus))} with the land's ${Math.max(...both.hits.map((h) => h.land))}; laid ${[...new Set(both.hits.map((h) => h.laid))].join(', ')}; the ride's state stood at ${both.hits.filter((h) => h.ride).length} of them` : ''})`);
      await page.waitForTimeout(REST_MS);
      say(late.length === 0, `${name}, ride ${ride}: no file of the menus is asked a second time from the ride's beginning on (${late.length} asked again${late.length ? `: ${late.slice(0, 4).join(', ')}` : ''}; ${brought.length} asked for the first time, their bytes alone)`);
      if (ride < Math.min(rides, INTO.length)) {
        const out = await walk(END);
        const home = out === null && await until(() => { const g = window.game; return String(g.laid ? g.laid() : g.screen().id).startsWith('main_menu/') && g.state() === null; });
        riding = false;
        if (!home) { say(false, `${name}, ride ${ride}: the ride was not left for the Main menu: ${out ?? 'the Main menu never stood'}`); break; }
      }
    }
    stallsHeld(say, stallLines, 'pointer-ride', name, await stallsOf(page).catch(() => null));
    if (again.length > 0) againLines.push(`pointer-ride: PRESSED AGAIN  ${name}: ${again.length} presses of a road were not taken and were made again (said, not judged): ${[...new Set(again)].join('; ')}`);
    const unseen = await page.evaluate(() => window.__pointerRide.faults.slice(0, 3)).catch(() => []);
    say(faults.length === 0 && unseen.length === 0, `${name}: page faults ${faults.length}${faults.length ? `: ${faults.slice(0, 2).join(' | ')}` : ''}; frames not counted ${unseen.length}${unseen.length ? `: ${unseen.join(' | ')}` : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
for (const line of stallLines) console.log(line);
for (const line of againLines) console.log(line);
console.log(`pointer-ride: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
