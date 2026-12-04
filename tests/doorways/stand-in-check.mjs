// node tests/doorways/stand-in-check.mjs
// The check of row O732 (the lead's rulings of Dec 3, 2026, 3:07 and 3:30 PM MT): "a stand-in a person can see
// on Results, the death screen or the menu is a FAULT of the rev that lets the pictures go". The menus' pictures
// (a pack's field `hold: "menus"`, read by the ledger) are let go when a land is loaded; the cure is ruled in two
// halves: a menu's first frame after a ride waits until the hold has answered, with the frame before kept
// (window.game.world().holding, window.game.laid(): the screens' agent's words), and the kit keeps the fetched
// bytes of the menus' files while their pictures are released, so no file of them is asked of the server after
// a ride (the third screens agent's seam, `keptIo` of src/ui/paint.ts).
//
// The built page is played as a person opens it (the address alone, by the clock, no capture mode), at each of
// the four judged windows, the browser's cache off from the first request. The pictures are counted by the
// page's own count (TALLY_SCRIPT of src/app/doorways/picture-memory.mjs; the pictures of the menus are told by
// the sizes no other picture has). A ride is begun from the Title and the network is slowed (SLOW below,
// Chrome's own emulation), so that a file asked again would be seen for seconds; the presses a person makes end
// the ride: Pause, Leave, End the run, End the run again (the Defeat screen stands, the ride still in hand),
// Main menu. A second ride is begun through the menus (Level select, Enter, Start, Ride out: the kept bytes
// must serve a second release as the first) and left the same way. At every frame the page
// paints a row is kept: the screen's name, the composition on the canvas (laid), whether the hold is waited
// for, the count of controls, the count of the menus' own textures, the count of the lands' own textures.
// The proof holds when, in every window and after each ride:
//   1. the menus' pictures were let go in the ride (else the check proves nothing, and says so in red);
//   2. no file of the menus is asked of the server from the ride's beginning on;
//   3. no painted frame whose composition is the menu's holds fewer of the menus' own textures than that menu
//      holds when it stands (a stand-in a person can see);
//   4. while the hold is waited for, the composition is the screen before's and no control can be pressed;
//   5. the hold answers and the menu stands, holding pictures of the menus;
//   6. no painted frame, from the ride's first press to the menu that stands after it, holds pictures of the
//      menus and of a land together, and the land's were seen held (row O619, "a land loaded under" a menu:
//      the ledger's peak is the base and the HEAVIER of the menus and a land, never both; a page that held
//      both would hold more than the ledger says). The lands' pictures are told as the menus' are, by the
//      sizes no other picture has; the judging is tests/doorways/held-together.mjs, held by its own test.
//      NOT PLAYED here: Mount won over a lord's Victory (no ride of a lord's level is played by this check).
// That a showing holds after a ride what the same showing held before any ride is the picture check's line
// (tests/doorways/picture-memory-check.mjs), not asked again here.
// Each wait is a condition under a far limit of the clock (PATIENCE_MS), never a count of rests, as in
// tests/doorways/picture-memory-check.mjs. The time from the last press to the Main menu's first frame is
// printed (the decode's cost, a measure, no line of the proof).
//
// Last line: `stand-in: PASS` or `stand-in: FAIL`; exit code 0 only on PASS. The rows are kept in
// out/work/stand-in/check.json.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { LEDGER, MENUS, TALLY_SCRIPT, landCodes } from '../../src/app/doorways/picture-memory.mjs';
import { heldTogether, ofLands, ownSizes } from './held-together.mjs';
import { liveScreens } from './live-screens.mjs';

// The check's own numbers (none of the game's). The slowed network: bytes a second down and up, and the
// latency of each request, in ms (about a poor phone line; the stand-ins of O732 were measured on it).
const SLOW = { bytesASecond: 200000, latencyMs: 150 };
const PATIENCE_MS = 900000;
const REST_MS = 250;
// The roads a person takes into a ride and out of it: each press is made on the screen that is laid on the
// canvas (a person presses what is seen). The first ride is begun from the Title the page opens on and left
// for the Main menu; the second is begun through the menus (so their pictures are made and let go a second
// time) and left for the Main menu again. (The Upgrades, the Defeat screen's other way out, holds no picture
// of a size the count can tell, MEASURED Dec 3, 2026: the check could prove nothing on it.)
// Pause is pressed on whichever screen of live play is laid (the game's own list, read by name: a first ride
// stands on the ride's lesson before the HUD, a ride may stand on a banner over it; Pause is theirs all).
const LIVE = liveScreens();
const END = [[LIVE, 'pause'], ['pause', 'run.pause.leave'], ['leave_prompt', 'run.pause.leave_end_btn'], ['end_run_confirm', 'run.pause.leave_end_btn']];
const ROADS = [
  { in: [['title', 'menu.title.ride']], out: [...END, ['defeat', 'run.result.main_menu']], menu: 'main_menu' },
  { in: [['main_menu', 'level_select'], ['world_map', 'menu.map.enter'], ['land_view', 'menu.land.start'], ['loadout', 'menu.loadout.ride_out']], out: [...END, ['defeat', 'run.result.main_menu']], menu: 'main_menu' },
];
// The frames of the menu that are looked at, at least, once it stands.
const FRAMES_SEEN = 10;

ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`stand-in: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const windows = Object.entries(config().windows).filter(([, w]) => typeof w === 'object');
let patienceLeft = PATIENCE_MS;
// With `trace` each step's time is told on the error stream (for the reading of a red; no line of the proof).
const began = Date.now();
const trace = process.argv.includes('trace') ? (word) => console.error(`  ${((Date.now() - began) / 1000).toFixed(1)} s  ${word}`) : () => {};
const only = process.argv.find((a) => a.startsWith('--window='))?.slice('--window='.length) ?? null;
const record = [];

try {
  const rows = readFileSync(at(LEDGER), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).slice(1).map((l) => l.split('\t')).map(([group, file, width, height]) => ({ group, file, size: `${width}x${height}` }));
  const menus = rows.filter((r) => r.group === MENUS);
  const others = new Set(rows.filter((r) => r.group !== MENUS).map((r) => r.size));
  const menusOwn = [...new Set(menus.map((r) => r.size))].filter((size) => !others.has(size));
  say(menus.length > 0 && menusOwn.length > 0, `the ledger holds ${menus.length} pictures of the ${MENUS}; ${menusOwn.length} of their sizes are no other picture's, and by these the page's count tells them`);
  // The lands' pictures: every group of the ledger named by a land's code (the groups of the words `over` and
  // `asked` are no land's: their pictures can stand with the menus).
  const ofLand = ofLands(landCodes());
  const lands = rows.filter((r) => ofLand(r.group));
  const landOwn = ownSizes(rows, ofLand);
  say(lands.length > 0 && landOwn.length > 0, `the ledger holds ${lands.length} pictures of the lands (${[...new Set(lands.map((r) => r.group))].join(', ') || 'none'}); ${landOwn.length} of their sizes are no other picture's, and by these the page's count tells them`);
  const ofMenus = (address) => { const path = decodeURIComponent(new URL(address).pathname); return menus.some((r) => path.endsWith(`/${r.file}`)); };

  for (const [name, win] of menus.length > 0 && menusOwn.length > 0 ? windows.filter(([n]) => only === null || n === only) : []) {
    const context = await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1 });
    await context.addInitScript(TALLY_SCRIPT);
    const page = await context.newPage();
    const wire = await context.newCDPSession(page);
    await wire.send('Network.enable');
    await wire.send('Network.setCacheDisabled', { cacheDisabled: true });
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    let phase = 'the first load';
    const asked = [];
    // The files of the menus that are asked and not yet answered: a menu is not taken as standing while one is
    // on its way (a page that asks them again after a ride is then judged on all its frames until they are in).
    let onTheWay = 0;
    page.on('request', (r) => { if (ofMenus(r.url())) { onTheWay += 1; asked.push({ phase, file: r.url().split('/').pop() }); } });
    const answered = (r) => { if (ofMenus(r.url())) onTheWay -= 1; };
    page.on('requestfinished', answered);
    page.on('requestfailed', answered);
    trace(`${name}: the page is asked`);
    await page.goto(site.url);
    const begun = await page.evaluate(async ({ own, landOwn: ofLands }) => {
      try { await window.showcase.ready; } catch (e) { return String(e.message ?? e); }
      const g = window.game;
      const P = (window.__standIn = { rows: [], marks: [], faults: [] });
      const frame = () => {
        // The next frame is asked first: a word of the page that throws ends no watching.
        requestAnimationFrame(frame);
        try {
          const held = window.__pictureMemory.held;
          const sc = g.screen();
          const world = g.world?.() ?? {};
          P.rows.push({
            t: Math.round(performance.now()),
            screen: sc.id,
            // A page without the word `laid` lays a screen as soon as it shows it.
            laid: g.laid ? g.laid() : `${sc.id}/${sc.moment ?? ''}`,
            holding: world.holding === true,
            controls: (() => { try { return g.controls().length; } catch { return 0; } })(),
            menus: own.reduce((n, s) => n + (held[s] ?? 0), 0),
            land: ofLands.reduce((n, s) => n + (held[s] ?? 0), 0),
            ride: g.state() !== null,
          });
        } catch (e) {
          P.faults.push(`${Math.round(performance.now())} ms: ${String(e?.message ?? e)}`);
        }
      };

      requestAnimationFrame(frame);
      return null;
    }, { own: menusOwn, landOwn });
    if (begun !== null) { say(false, `${name}: the page did not come up: ${begun}`); await context.close(); continue; }

    // A wait: the asking (it answers how far the condition is, 0 when it holds) is made again after a rest. It
    // is given up only when an asking begun after the far limit came no nearer than the one before it.
    const until = async (ask, arg) => {
      const start = Date.now();
      let before = Infinity;
      for (;;) {
        const late = Date.now() - start > patienceLeft;
        const far = await page.evaluate(ask, arg);
        if (far === 0) return true;
        if (late && far >= before) { patienceLeft = 0; return false; }
        before = far;
        await new Promise((done) => setTimeout(done, REST_MS));
      }
    };
    const mark = (word) => page.evaluate((w) => { const P = window.__standIn; P.marks.push({ word: w, frame: P.rows.length, t: Math.round(performance.now()) }); return P.rows.length; }, word);
    const lost = [];
    // A road is walked: each press waits until its screen is laid with the control on it. A screen further
    // down the road that is laid already is taken as reached (the ride pauses itself where the page's frames
    // come far apart, as they do in the largest windows on a software card), and the steps before it are left out.
    const walk = async (road) => {
      const start = Date.now();
      for (let i = 0; i < road.length; i++) {
        // A step's screen is one name, or the names of several screens of which any one will do.
        const screen = [road[i][0]].flat();
        const id = road[i][1];
        const later = road.slice(i + 1).flatMap(([on]) => on);
        for (;;) {
          const there = await until(([on, c, further]) => {
            const g = window.game;
            const laid = String(g.laid ? g.laid() : `${g.screen().id}/`);
            if (further.some((f) => laid.startsWith(`${f}/`))) return 0;
            if (!on.some((o) => laid.startsWith(`${o}/`))) return 2;
            try { return g.controls().some((b) => b.id === c) ? 0 : 1; } catch { return 1; }
          }, [screen, id, later]);
          const laid = await page.evaluate(() => { const g = window.game; return String(g.laid ? g.laid() : `${g.screen().id}/`); });
          if (!there) { lost.push(`${id} was never to be pressed on ${screen.join(' or ')}: ${laid} is laid`); return false; }
          if (later.some((f) => laid.startsWith(`${f}/`))) { trace(`${name}: ${laid} is laid already, ${id} is not pressed`); break; }
          await mark(`press ${id}`);
          trace(`${name}: ${laid} is laid, press ${id}`);
          // A press that did nothing (the screen changed under it) is made again on the screen that is laid then.
          if (await page.evaluate((c) => { try { return window.game.pressControl(c); } catch { return false; } }, id)) break;
          if (Date.now() - start > patienceLeft) { patienceLeft = 0; lost.push(`the press of ${id} on ${screen.join(' or ')} did nothing`); return false; }
          await new Promise((done) => setTimeout(done, REST_MS));
        }
      }
      return true;
    };
    // The screen stands: it is laid, no hold is waited for, and two askings a rest apart count the same.
    const laidStill = (id) => until(async ({ id: want, rest }) => {
      const P = window.__standIn;
      const now = () => P.rows.at(-1);
      const a = now();
      if (!a || a.holding || !String(a.laid).startsWith(`${want}/`)) return 2;
      await new Promise((done) => setTimeout(done, rest));
      const b = now();
      return b.menus === a.menus && !b.holding && String(b.laid).startsWith(`${want}/`) ? 0 : 1;
    }, { id, rest: REST_MS });
    // And no file of the menus is on its way (the far limit of the clock holds here too: the wait is given up
    // only when, after it, a rest brought no file in).
    const stands = async (id) => {
      const start = Date.now();
      let before = Infinity;
      for (;;) {
        if (!(await laidStill(id))) return false;
        if (onTheWay === 0) return true;
        if (Date.now() - start > patienceLeft && onTheWay >= before) { patienceLeft = 0; return false; }
        before = onTheWay;
        await new Promise((done) => setTimeout(done, REST_MS));
      }
    };

    for (const [n, road] of ROADS.entries()) {
      const ride = n + 1;
      const MENU = road.menu;
      const from = await mark(`ride ${ride}`);
      const rides = (await walk(road.in)) && (await until(() => (window.game.state() !== null ? 0 : 1)));
      // From the ride's beginning on no file of the menus may be asked.
      phase = `ride ${ride}`;
      // The pictures are let go in the kit's own time: the ride goes on until none of them is held.
      trace(`${name}: the ride is in hand`);
      const letGo = rides && (await until(() => { const r = window.__standIn.rows.at(-1); return r.ride ? r.menus : Number.MAX_SAFE_INTEGER; }));
      // The land's own pictures are let in before the network is slowed (the slowing is for what is asked
      // after the ride, not for the land's sheets).
      const landed = letGo && (await until(() => (window.game.world?.().painted === false ? 1 : 0)));
      await wire.send('Network.emulateNetworkConditions', { offline: false, latency: SLOW.latencyMs, downloadThroughput: SLOW.bytesASecond, uploadThroughput: SLOW.bytesASecond });
      trace(`${name}: let go ${letGo}, the land stands ${landed}; the network is slowed`);
      const out = landed && (await walk(road.out));
      const back = out && (await stands(MENU)) && (await until(({ id, want }) => {
        const P = window.__standIn;
        const since = P.marks.at(-1).frame;
        return Math.max(0, want - P.rows.slice(since).filter((r) => String(r.laid).startsWith(`${id}/`)).length);
      }, { id: MENU, want: FRAMES_SEEN }));
      await wire.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
      trace(`${name}: the menu stands ${back}`);
      const seen = (await page.evaluate((n) => ({ rows: window.__standIn.rows.slice(n), marks: window.__standIn.marks }), from));
      const lastPress = seen.marks.filter((m) => m.word === `press ${road.out.at(-1)[1]}`).at(-1);
      const after = lastPress ? seen.rows.filter((r) => r.t >= lastPress.t) : [];
      const inRide = seen.rows.filter((r) => r.ride);
      if (lost.length) say(false, `${name}, ride ${ride}: the road was not walked: ${lost.join('; ')}`);
      say(letGo && inRide.some((r) => r.menus === 0), `${name}, ride ${ride}: the menus' pictures are let go in the ride (${inRide.filter((r) => r.menus === 0).length} of ${inRide.length} frames of the ride hold none of them)`);
      const again = asked.filter((a) => a.phase === phase);
      say(again.length === 0, `${name}, ride ${ride}: no file of the menus is asked of the server from the ride's beginning on (${again.length} asked${again.length ? ': ' + [...new Set(again.map((a) => a.file))].slice(0, 4).join(', ') + ' ...' : ''}; ${asked.filter((a) => a.phase === 'the first load').length} at the page's first load)`);
      const last = seen.rows.at(-1);
      const full = back ? last.menus : 0;
      const menuFrames = after.filter((r) => String(r.laid).startsWith(`${MENU}/`));
      const short = menuFrames.filter((r) => r.menus < full);
      say(back && menuFrames.length > 0 && short.length === 0, `${name}, ride ${ride}: no frame of the menu after the ride holds a stand-in (${short.length} of ${menuFrames.length} frames laid as ${MENU} hold fewer than its ${full} textures${short.length ? `, for ${short.at(-1).t - short[0].t} ms, the fewest ${Math.min(...short.map((r) => r.menus))}` : ''})`);
      const waited = after.filter((r) => r.holding);
      const wrong = waited.filter((r) => String(r.laid).startsWith(`${MENU}/`) || r.controls > 0);
      say(wrong.length === 0, `${name}, ride ${ride}: while the hold is waited for the frame before stays and nothing can be pressed (${waited.length} frames waited${waited.length ? `, ${waited.at(-1).t - waited[0].t} ms, laid ${waited[0].laid}` : ''}; ${wrong.length} of them laid as ${MENU} or with a control)`);
      const firstMs = menuFrames.length && lastPress ? menuFrames[0].t - lastPress.t : null;
      say(back && full > 0 && !last.holding, `${name}, ride ${ride}: the hold answers and the menu stands (${last.laid}) with ${full} textures of the menus' own sizes; its first frame ${firstMs ?? '-'} ms after the press${waited.length ? `, ${waited.at(-1).t - waited[0].t} ms of them waited for the hold` : ''}, on a network of ${SLOW.bytesASecond * 8 / 1e6} Mbit/s and ${SLOW.latencyMs} ms`);
      // Line 6: the menus' pictures and a land's are never held together, and the land's were seen held.
      const withLand = seen.rows.filter((r) => r.land > 0);
      const together = heldTogether(seen.rows);
      say(landed && withLand.length > 0 && together.length === 0, `${name}, ride ${ride}: no painted frame holds the menus' pictures and a land's together (${together.length} of ${seen.rows.length} frames from the ride's first press to the menu${together.length ? `, for ${together.at(-1).t - together[0].t} ms, laid ${[...new Set(together.map((r) => r.laid))].join(', ')}` : ''}; ${withLand.length} frames held the land's, ${seen.rows.filter((r) => r.menus > 0).length} the menus')`);
      record.push({ window: name, ride, full, together: together.length, withLand: withLand.length, frames: seen.rows.length, afterPress: after.length, menuFrames: menuFrames.length, short: short.length, waited: waited.length, waitedMs: waited.length ? waited.at(-1).t - waited[0].t : 0, firstMenuFrameMs: firstMs, menu: last.laid, askedAgain: again.length, rows: after });
      if (!back) break;
    }
    trace(`${name}: judged`);
    const unseen = await page.evaluate(() => window.__standIn.faults);
    say(faults.length === 0 && unseen.length === 0, `${name}: the page raised no error and every frame was read${faults.length ? ': ' + faults.slice(0, 3).join(' | ') : ''}${unseen.length ? `: ${unseen.length} frames not read, the first ${unseen[0]}` : ''}`);
    await context.close();
    trace(`${name}: closed`);
  }
} finally {
  await browser.close();
  await site.close();
}
mkdirSync(at('out', 'work', 'stand-in'), { recursive: true });
writeFileSync(at('out', 'work', 'stand-in', 'check.json'), JSON.stringify({ slow: SLOW, rides: ROADS.length, record }, null, 1) + '\n');
console.log(`stand-in: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
