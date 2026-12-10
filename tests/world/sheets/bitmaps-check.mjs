// node tests/world/sheets/bitmaps-check.mjs [windows=ipad,wide] [ridden=<ms>]      (DIST=<built site>, else dist/)
// node tests/world/sheets/bitmaps-check.mjs road=defeat [windows=..] [death=<ms>]  the played road to a Defeat ALONE (line 4)
// THE COUNT OF THE SHEETS' BITMAPS NOT CLOSED (the lead's ruling of Dec 6, 2026, 9:00 PM MT: "a row for the
// sheets builder ... red first (a count of the bitmaps not closed after a land is laid and after it is left;
// the two sheets alive under the Main menu named in it): each sheet closed once it is on the card and at part").
// The count and its road are the prober's (his scratch of Dec 6, 2026, 8:56 PM MT, placed here by his word;
// the road was tests/doorways/ride-first-measure.mjs's: the Title, RIDE, the ride, the run ended by the pause's
// own buttons). What his scratch measured beside the count (the line's speed, the frames' times, the menus'
// files) is not here.
// THE ROAD SINCE Dec 9, 2026 (the lead's pk13; the screens app builder's c21f4cb6): End the run leaves to the
// Main menu, no Defeat between, and the check walks what a player walks: the confirm's press, then the Main
// menu. A Defeat stands only after a real death now, and the live road holds none.
// THE DEFEAT, SINCE THE LEAD'S R52 (Dec 9, 2026, 4:16 PM MT: "THE LOSS IS NOT LEFT ... the sheets bitmaps are
// judged at Defeat again, reached as a player reaches it: a stored ride that ends in a death, ridden on the
// page"): a SECOND ROAD, DRIVEN, on a page of its own in each window (tests/world/sheets/bitmaps-road.mjs holds
// both roads' words; the door is the capture builder's, Dec 9, 2026, 4:46 PM MT). The capture page that keeps a
// save stands on the Title of a first launch; the stored ride's seed is told to it (seedNextRun), RIDE is pressed
// by the pointer, the ride's inputs are handed to the page's own run (queueInputs) and the loop is called
// (advanceUntil) until Defeat stands. A driven page draws only when asked: one picture where the land is laid,
// one at Defeat, each before its count. The ride's seed, inputs and steps are read from the file at run time.
// THE RIDE IS THE FILE'S only where the page begins as the file does (its cap row and every word of its start,
// the view among them: the file is of one window). Elsewhere the same inputs are handed and the death that comes
// is the page's own ride's, NOT the file's: the line says which, with the step of the death (PICK: a Defeat in
// every window is worth more than one window's alone, and the count asks for a death, not for that death. A
// window where no death comes by the file's last step is said NOT RIDDEN TO A DEFEAT and fails. Easiest to
// undo: judge the driven road only where the ride is the file's).
//
// THE COUNT, said at SIX MOMENTS (a seventh by `road=defeat`: the Defeat screen after a death, in the played game) (live: the Title stands; a land is laid: the rules' first step; in the ride,
// `ridden` ms later; back at the Main menu. Driven: a land is laid; the Defeat screen after a death): every
// ImageBitmap that was handed to the card
// (texImage2D or texSubImage2D of either WebGL context) and is still alive and not closed, after the browser's
// own collecting (three rounds of HeapProfiler.collectGarbage over the DevTools line), each with its size,
// told apart by who made it: "page" (window.createImageBitmap on the page: the kit's, src/ui/paint.ts `keptIo`;
// a sheet loaded again after a lost card, src/world/sheets/load.ts `again`) or "worker" (not made by the
// page's call: the canvas library's worker, which makes the land's sheets and the common sheet for
// src/world/sheets/load.ts). A size is named by the ledger's rows of that size (pipeline/PICTURE-MEMORY.tsv);
// "on the card xN" is the ledger's own count of textures of that size at that moment.
// NOT SEEN by it: a bitmap that was never sent to the card. The blank that stands in for a closed sheet
// (load.ts `Unpacked`) is the page's, one pixel, and goes to a card only after a lost one.
//
// THE LINES IT JUDGES (exit 1 where one fails; all others are said, not judged):
//   1. a land is laid, in the ride: no bitmap made by the library's worker (a land's sheet,
//      the common sheet) that was sent to the card is alive and not closed;
//   2. back at the Main menu: none is alive, and each one whose picture the card no longer holds is named.
//   3. driven: the ride ended in a death and Defeat stands; at Defeat the sheets' bitmaps alive and not closed
//      are those of the land laid on that page, size for size, and no more: the death and its screen bring none.
//      NOT JUDGED on the driven page: that none is alive. The driven drive is never told that a sheet is on the
//      card (the lead's order of Dec 7, 2026, 2:29 AM MT, src/app/world.ts `card`: "in the played game alone (the
//      driven drive is never told)"), so each sheet sent keeps its bitmap there by that order; the count is said.
//   4. played to a Defeat (the lead's YES of Dec 9, 2026, 7:35 PM MT: "none alive at Defeat judged on the played
//      page by the stored ride as well ... in the sha after the bake"), BY ITS OWN COMMAND ALONE, `road=defeat`
//      (the lead's ruling of Dec 9, 2026, 10:52 PM MT: "the third road of the bitmaps check (42 minutes by your
//      measure, 3 before) rides by its own command alone; it is in no whole list and in no closing checks of a
//      landing"): the command with no `road` rides lines 1 to 3 and not this one; this command rides this one
//      and not lines 1 to 3. A THIRD ROAD on a page of its own, the
//      PLAYED game's (the address a player opens, the clock's drive, the devices heard). The ride's seed is told
//      (window.game.seedNextRun), RIDE is pressed by the pointer, the ride's inputs are handed at the first frame a
//      ride stands (window.game.queueInputs) and the clock rides them. Where the page lays a Pause of itself (its
//      frames came far apart: software drawing) the Pause's own Resume is pressed by the pointer, as a player
//      would; a hand that stands longer than the check's wait (the ride's own picks are past) gets its first card
//      pressed. So the ride is the page's own under the file's inputs, the file's only where no Pause came: the
//      line says which, with the step of the death. Judged: the ride ended in a death and Defeat stands, and AT
//      DEFEAT NONE IS ALIVE (the played game is told that a sheet is on the card). A window where no Defeat
//      stands within the wait is said NOT RIDDEN TO A DEFEAT and fails. PICK (the contract says of seedNextRun
//      "`driven` only", src/contracts/game.ts; the word is the played page's game's too and takes the seed there,
//      MEASURED Dec 9, 2026, 9:26 PM MT, wide: a death at the page's step 5945 after 355 s): the same two words as
//      the driven road, asked of the played game. Easiest to undo: leave the third road out.
// A PICK of the prober, kept: the common sheet (assets/common/, group base, the same loader) is judged with the
// land's: it is on the card at every one of the moments. Easiest to undo: leave its files out of SHEET_FILES.
// The live page is the played game's (the address a player opens, the clock's drive, presses by the pointer);
// the driven page is the same built site's, its loop called from here (say "driven" with every figure of it).
// It reads the game through window.game (src/contracts/game.ts), the canvas's own calls and the browser's
// DevTools line, nothing inner. Last line `bitmaps: PASS` or `bitmaps: <n> FAIL`.
import { existsSync, readFileSync } from 'node:fs';
import { join, normalize, resolve } from 'node:path';
import { launch, serveDist } from '../../../tools/browser.mjs';
import { at, config } from '../../../tools/lib.mjs';
import { LEDGER, MENUS, TALLY_SCRIPT } from '../../../src/app/doorways/picture-memory.mjs';
import { liveScreens } from '../../doorways/live-screens.mjs';
import { DEATH_RIDE, DEATH_ROUTE, DEFEAT, DRIVEN_MOMENTS, HAND_CARD, JUDGED_DRIVEN, JUDGED_LEFT, JUDGED_PLAYED_DEFEAT, JUDGED_STANDING, LIVE_MOMENTS, PAUSE_RESUME, PLAYED_DEATH_MOMENTS, ROAD_DEFEAT, drivenAddress } from './bitmaps-road.mjs';

const arg = (name, fallback = null) => process.argv.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1) ?? fallback;
const dir = process.env.DIST ? normalize(resolve(process.cwd(), process.env.DIST)) : at('dist');
/** The check's own: its patience, the rest between two askings, how long the ride goes before it is left. No number of the game. */
const ONLY = arg('windows')?.split(',') ?? null;
/** The road asked for: none (the live and the driven road), or the played road to a Defeat alone (ROAD_DEFEAT). */
const ROAD = arg('road');
if (ROAD !== null && ROAD !== ROAD_DEFEAT) { console.log(`bitmaps: road=${ROAD} is no road of this check (road=${ROAD_DEFEAT}, or none)`); process.exit(1); }
const PATIENCE_MS = 600000;
const REST_MS = 20;
const RIDDEN_MS = Number(arg('ridden', '2000'));
const SETTLE_MS = 1500;
const AGAIN_MS = 2000;
/** The played road to a Defeat: how long a window is waited for its death, the rest between two looks, how long a hand may stand before its first card is pressed. */
const DEATH_MS = Number(arg('death', '1200000'));
const LOOK_MS = 250;
const HAND_MS = 60000;
const PIXEL_BYTES = 4;
const COLLECTINGS = 3;
if (!existsSync(join(dir, 'index.html'))) { console.log(`bitmaps: no built site at ${dir}`); process.exit(1); }

// Each bitmap the page's own call makes is known as the page's until it is closed: the others are a worker's.
const MADE_SCRIPT = `(() => {
  if (typeof createImageBitmap !== 'function' || typeof ImageBitmap === 'undefined') return;
  const made = new WeakSet(); window.__mainMade = made;
  const real = window.createImageBitmap;
  window.createImageBitmap = function (...a) {
    return real.apply(this, a).then((bitmap) => { try { made.add(bitmap); } catch (e) { /* the count never breaks the page */ } return bitmap; });
  };
})();`;
// THE COUNT: each bitmap handed to the card, kept by a weak word (it holds nothing alive), with its size and who made it. A closed bitmap is of no width.
const SENT_SCRIPT = `(() => {
  const seen = new WeakSet(); const refs = [];
  window.__sent = { count: () => { const by = {}; for (const r of refs) { const b = r.ref.deref(); if (b === undefined) continue; let w = 0; try { w = b.width; } catch (e) { w = 0; } if (w === 0) continue; const k = r.kind + ' ' + r.key; by[k] = (by[k] ?? 0) + 1; } return { by, ever: refs.length }; } };
  const hook = (proto) => { if (!proto) return; for (const word of ['texImage2D', 'texSubImage2D']) { const real = proto[word]; if (!real) continue; proto[word] = function (...a) { try { for (const x of a) { if (typeof ImageBitmap !== 'undefined' && x instanceof ImageBitmap && !seen.has(x)) { seen.add(x); refs.push({ ref: new WeakRef(x), key: x.width + 'x' + x.height, kind: window.__mainMade && window.__mainMade.has(x) ? 'page' : 'worker' }); } } } catch (e) { /* the count never breaks the page */ } return real.apply(this, a); }; } };
  hook(typeof WebGL2RenderingContext !== 'undefined' ? WebGL2RenderingContext.prototype : null);
  hook(typeof WebGLRenderingContext !== 'undefined' ? WebGLRenderingContext.prototype : null);
})();`;

// The ledger's rows name a size's files; the files the sheets' loader loads: every land's, and the common sheet (group base; PICK, above).
const rows = readFileSync(at(LEDGER), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).slice(1).map((l) => l.split('\t')).map(([group, file, width, height]) => ({ group, file, size: `${width}x${height}` }));
const KIT_GROUPS = ['base', 'over', 'asked', MENUS];
const SHEET_FILES = new Set(rows.filter((r) => r.file.startsWith('assets/common/') || !KIT_GROUPS.includes(r.group)).map((r) => r.file));
let failed = 0;
const judge = (ok, line) => { if (!ok) failed += 1; console.log(`bitmaps: ${ok ? 'PASS' : 'FAIL'}  ${line}`); };

const LIVE = liveScreens();
const END = [[LIVE, 'pause'], ['pause', 'run.pause.leave'], ['leave_prompt', 'run.pause.leave_end_btn'], ['end_run_confirm', 'run.pause.leave_end_btn']];
const [TITLE_RIDE, MENU] = ['menu.title.ride', 'main_menu'];
/** The most pictures the driven ride is waited for after RIDE (a bound of this check; tools/views.mjs's rideOnPage holds one of the same kind), and the stored ride, read now. */
const RIDE_WAITS_MOST = 40;
const RIDE = JSON.parse(readFileSync(at(DEATH_RIDE), 'utf8'));
if (RIDE.end?.route !== DEATH_ROUTE) { console.log(`bitmaps: ${DEATH_RIDE} does not end in a death (${RIDE.end?.route})`); process.exit(1); }

const site = await serveDist(dir);
const { browser, version, drawing } = await launch({});
console.log(`bitmaps: ${dir}: Chromium ${version}, ${drawing}; the ride left ${RIDDEN_MS} ms after its first step`);
const windows = Object.entries(config().windows).filter(([name, w]) => typeof w === 'object' && (ONLY === null || ONLY.includes(name)));
try {
  for (const [name, win] of windows) {
    const moments = [];
    const faults = [];
    // A page of the built site with the three counts laid before its first script: the live one, then the driven one.
    const open = async () => {
      const context = await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1 });
      await context.addInitScript(TALLY_SCRIPT);
      await context.addInitScript(MADE_SCRIPT);
      await context.addInitScript(SENT_SCRIPT);
      const page = await context.newPage();
      page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 160)));
      page.on('crash', () => faults.push('the page crashed'));
      const cdp = await context.newCDPSession(page);
      await cdp.send('HeapProfiler.enable').catch(() => undefined);
      return { context, page, cdp };
    };
    let { context, page, cdp } = await open();
    const count = async (moment) => {
      for (let i = 0; i < COLLECTINGS; i += 1) await cdp.send('HeapProfiler.collectGarbage').catch((e) => console.log(`bitmaps: ${name}: the collecting failed: ${e.message}`));
      const c = await page.evaluate(() => ({ sent: window.__sent.count(), held: { ...window.__pictureMemory.held }, card: window.__pictureMemory.liveBytes, laid: window.game.laid ? window.game.laid() : window.game.screen().id }));
      const list = Object.entries(c.sent.by).map(([k, n]) => {
        const [kind, key] = k.split(' '); const [w, h] = key.split('x').map(Number);
        const all = rows.filter((r) => r.size === key); const sheetsOf = all.filter((r) => SHEET_FILES.has(r.file));
        const named = kind === 'worker' && sheetsOf.length > 0 ? sheetsOf : all;
        return { kind, key, n, bytes: w * h * PIXEL_BYTES * n, onCard: c.held[key] ?? 0, files: named.map((r) => r.file) };
      }).sort((x, y) => y.bytes - x.bytes);
      const of = (kind) => list.filter((e) => e.kind === kind);
      const total = (l) => ({ n: l.reduce((t, e) => t + e.n, 0), bytes: l.reduce((t, e) => t + e.bytes, 0) });
      // Every bitmap not made by the page's call is a sheet's: the kit makes its own (`keptIo`).
      const [pages, sheets] = [of('page'), of('worker')];
      const row = { moment, laid: c.laid, card: c.card, ever: c.sent.ever, page: total(pages), worker: total(sheets), sheets, gone: sheets.filter((e) => e.onCard === 0) };
      moments.push(row);
      console.log(`bitmaps: ${name}: ${moment} (${c.laid}): the card ${c.card} B; SENT TO THE CARD, ALIVE AND NOT CLOSED: the page's ${row.page.n}, ${row.page.bytes} B; the worker's ${row.worker.n}, ${row.worker.bytes} B (${c.sent.ever} ever sent)`);
      for (const e of sheets) console.log(`bitmaps: ${name}: ${moment}:   worker ${e.key} x${e.n} ${e.bytes} B, on the card x${e.onCard}: ${e.files.length === 0 ? 'no row of the ledger' : e.files.slice(0, 4).join(' | ')}`);
      return row;
    };
    const lost = (why) => { failed += 1; console.log(`bitmaps: FAIL  ${name}: ${why}; faults ${JSON.stringify(faults)}`); };
    const same = (a, b) => (a !== null && typeof a === 'object' ? b !== null && typeof b === 'object' && Object.keys(a).every((k) => same(a[k], b[k])) : a === b);
    const sumOf = (m) => m.sheets.reduce((x, e) => ({ n: x.n + e.n, bytes: x.bytes + e.bytes }), { n: 0, bytes: 0 });
    // No sheet's bitmap alive and not closed at the moments named: the land stands on the card there.
    const standing = (words) => {
      for (const m of moments.filter((r) => words.includes(r.moment))) {
        const t = sumOf(m);
        judge(t.n === 0, `${name}: ${m.moment}: no sheet's bitmap that is on the card is alive and not closed: ${t.n} are, ${t.bytes} B${t.n === 0 ? '' : `: ${m.sheets.map((e) => `${e.files[0]?.split('/').pop() ?? e.key} ${e.bytes} B`).join(', ')}`}`);
      }
    };
    // The played game's page until its Title stands (the live road and the played road to a Defeat open it alike).
    const title = async () => {
      await page.goto(site.url, { waitUntil: 'commit' });
      return page.evaluate(async (patience) => {
        const until = Date.now() + patience;
        while (!(window.game && window.game.controls) && Date.now() < until) await new Promise((d) => setTimeout(d, 10));
        if (!(window.game && window.game.controls)) return { fault: 'no window.game' };
        try { await window.showcase?.ready; } catch (e) { return { fault: String(e?.message ?? e) }; }
        return { at: Date.now() };
      }, PATIENCE_MS).catch((e) => ({ fault: String(e.message ?? e).slice(0, 200) }));
    };

    // A press as a player makes it: the pointer on the control's box, when the screen laid holds it live.
    const boxOf = (id) => page.evaluate((c) => {
      const stage = document.getElementById('stage'); const k = window.game.controls().find((b) => b.id === c && b.enabled);
      if (!k || !stage) return null;
      const r = stage.getBoundingClientRect();
      return { x: r.left + r.width * (k.x + k.width / 2) / stage.width, y: r.top + r.height * (k.y + k.height / 2) / stage.height };
    }, id);
    // `leaves`: the press is made again while the screen it was made on still stands (a press that fell in a
    // frame that took none is no player's road ended). `later`: the screens further down the road: one of them
    // standing already is taken as reached (the ride pauses itself where the page's frames come far apart).
    const press = async (screens, id, leaves = true, later = []) => {
      const until = Date.now() + PATIENCE_MS;
      const mine = [screens].flat();
      let last = null;
      while (Date.now() < until) {
        const on = await page.evaluate(() => window.game.screen().id);
        if (last !== null && !mine.includes(on)) return last;
        if (later.includes(on)) return Date.now();
        const box = mine.includes(on) ? await boxOf(id) : null;
        if (box !== null) {
          last = Date.now();
          await page.mouse.click(box.x, box.y);
          if (!leaves) return last;
          const turned = Date.now() + AGAIN_MS;
          while (Date.now() < turned && mine.includes(await page.evaluate(() => window.game.screen().id))) await page.waitForTimeout(REST_MS);
          continue;
        }
        await page.waitForTimeout(REST_MS);
      }
      return null;
    };
    const wait = async (ask, word) => {
      const until = Date.now() + PATIENCE_MS;
      while (Date.now() < until) { const got = await page.evaluate(ask, word); if (got !== null && got !== false) return got; await page.waitForTimeout(REST_MS); }
      return null;
    };

    if (ROAD === ROAD_DEFEAT) {
      // THE PLAYED ROAD to a Defeat (the header's line 4): the played game's own page, the clock's drive, the devices heard.
      const again = await title();
      if (again.fault) { lost(`the Title did not stand on the page of the played road to a Defeat: ${again.fault}`); await context.close(); continue; }
      const lacks = await page.evaluate(() => ['seedNextRun', 'queueInputs', 'replay'].filter((w) => typeof window.game[w] !== 'function'));
      if (lacks.length > 0) { lost(`the played game lacks ${lacks.join(', ')}`); await context.close(); continue; }
      await page.evaluate((seed) => window.game.seedNextRun(seed), RIDE.seed);
      // The inputs are handed in the page itself, in the first frame a ride stands: the step they are handed at is said.
      const handing = page.evaluate(([inputs, patience]) => new Promise((done) => {
        const until = Date.now() + patience;
        const look = () => { const s = window.game.state(); if (s !== null) { window.game.queueInputs(inputs); done(window.game.replay()?.steps ?? s.clock.tick); } else if (Date.now() > until) done(null); else requestAnimationFrame(look); };
        look();
      }), [RIDE.inputs, PATIENCE_MS]).catch(() => null);
      const rode = await press('title', TITLE_RIDE, false);
      // The pointer is taken off the button's place after each press of this road (PICK: it would lie over the field).
      const off = () => page.mouse.move(1, 1);
      await off();
      const handed = rode === null ? null : await handing;
      if (handed === null) { lost(`the played ride to a Defeat did not begin (RIDE pressed: ${rode !== null})`); await context.close(); continue; }
      const tardy = RIDE.inputs.find((input) => input.tick < handed) ?? null;
      if (tardy !== null) { lost(`the played ride stood at step ${handed} before the inputs could be handed, and ${DEATH_RIDE} holds an input of tick ${tardy.tick}`); await context.close(); continue; }
      const began = Date.now();
      let [on, since, resumed, cards] = [null, began, 0, 0];
      while (Date.now() - began < DEATH_MS) {
        const now = await page.evaluate(() => window.game.screen().id);
        if (now !== on) { on = now; since = Date.now(); }
        if (on === DEFEAT) break;
        const id = on === 'pause' ? PAUSE_RESUME : !LIVE.includes(on) && Date.now() - since > HAND_MS ? HAND_CARD : null;
        const box = id === null ? null : await boxOf(id);
        if (box !== null) { await page.mouse.click(box.x, box.y); await off(); if (id === PAUSE_RESUME) resumed += 1; else { cards += 1; since = Date.now(); } }
        await page.waitForTimeout(LOOK_MS);
      }
      const took = Math.round((Date.now() - began) / 1000);
      const played = await page.evaluate(() => { const r = window.game.replay(); return r === null ? null : { steps: r.steps, end: r.end, seed: r.seed, capRow: r.capRow }; });
      const sameEnd = played !== null && played.steps === RIDE.steps && same(RIDE.end, played.end ?? null);
      const which = `${sameEnd ? `the ride of ${DEATH_RIDE} itself, ended as the file ends` : `the page's own ride under the inputs of ${DEATH_RIDE}, NOT the file's`} (the seed ${played?.seed === RIDE.seed ? 'the file\'s' : `NOT the file's: ${played?.seed}`}; Resume pressed ${resumed} times after a Pause the page laid of itself, a hand's first card pressed ${cards} times)`;
      if (on !== DEFEAT) { lost(`NOT RIDDEN TO A DEFEAT, played: ${on} stands after ${took} s at step ${played?.steps ?? 'none'} of the file's ${RIDE.steps}; ${which}`); await context.close(); continue; }
      await page.waitForTimeout(SETTLE_MS);
      await count(PLAYED_DEATH_MOMENTS[0]);
      console.log(`bitmaps: ${name}: PLAYED to ${DEFEAT} by the clock's drive in ${took} s: ${which}; the death at step ${played?.steps ?? 'none'} of the file's ${RIDE.steps}, the end's route ${played?.end?.route ?? 'none'}`);
      judge(played?.end?.route === DEATH_ROUTE && played?.seed === RIDE.seed, `${name}: the played ride, of the stored ride's seed, ended in a death and ${DEFEAT} stands: the end's route ${played?.end?.route ?? 'none'}`);
      standing([JUDGED_PLAYED_DEFEAT]);
      judge(faults.length === 0, `${name}: the page threw nothing on the road: ${faults.length === 0 ? 'nothing' : JSON.stringify(faults)}`);
      await context.close();
      continue;
    }

    const stood = await title();
    if (stood.fault) { lost(`the Title did not stand: ${stood.fault}`); await context.close(); continue; }
    await count(LIVE_MOMENTS[0]);
    const pressed = await press('title', TITLE_RIDE, false);
    const step = pressed === null ? null : await wait(() => { const s = window.game.state(); return s !== null && s.clock.tick > 0 ? Date.now() : null; });
    if (step === null) { lost(`the ride did not begin (RIDE pressed: ${pressed !== null})`); await context.close(); continue; }
    await count(LIVE_MOMENTS[1]);
    await page.waitForTimeout(RIDDEN_MS);
    await count(LIVE_MOMENTS[2]);
    let walked = true;
    for (const [i, [screens, id]] of END.entries()) { if (await press(screens, id, true, END.slice(i + 1).flatMap(([on]) => on)) === null) { walked = false; break; } }
    const menu = !walked ? null : await wait((id) => ((window.game.laid ? window.game.laid().startsWith(`${id}/`) : window.game.screen().id === id) && window.game.controls().some((k) => k.enabled) ? Date.now() : null), MENU);
    if (menu === null) { lost(`the road was not walked to the ${MENU} (the run ended by the pause's own buttons: ${walked})`); await context.close(); continue; }
    await page.waitForTimeout(SETTLE_MS);
    await count(LIVE_MOMENTS[3]);
    await context.close();

    // THE DRIVEN ROAD to a Defeat (R52; the header says the door). Nothing of a state is set from here but the seed.
    ({ context, page, cdp } = await open());
    await page.goto(drivenAddress(site.url, name), { waitUntil: 'commit' });
    const door = await page.evaluate(async (patience) => {
      const until = Date.now() + patience;
      const there = () => window.game && window.showcase && typeof window.showcase.advanceUntil === 'function';
      while (!there() && Date.now() < until) await new Promise((d) => setTimeout(d, 10));
      if (!there()) return { fault: 'no window.showcase.advanceUntil' };
      try { await window.showcase.ready; } catch (e) { return { fault: String(e?.message ?? e) }; }
      return { screen: window.showcase.screen().id, capRow: window.showcase.layout().capRow };
    }, PATIENCE_MS).catch((e) => ({ fault: String(e.message ?? e).slice(0, 200) }));
    if (door.fault || door.screen !== 'title') { lost(`the driven page did not open on the Title of a first launch: ${door.fault ?? door.screen}`); await context.close(); continue; }
    const call = (word, ...a) => page.evaluate(([w, args]) => window.showcase[w](...args), [word, a]);
    const draw = () => page.evaluate(async () => { await window.showcase.renderGame(); });
    await call('seedNextRun', RIDE.seed);
    let ride = (await call('controls')).find((k) => k.id === TITLE_RIDE && k.enabled) ?? null;
    if (ride === null) { await draw(); ride = (await call('controls')).find((k) => k.id === TITLE_RIDE && k.enabled) ?? null; }
    if (ride === null) { lost(`the driven Title shows no ${TITLE_RIDE} that takes a press`); await context.close(); continue; }
    // The pointer on the control's middle, a point of the game's window as a point of the page.
    const point = await page.evaluate(([px, py]) => {
      const r = document.querySelector('canvas').getBoundingClientRect(); const layout = window.showcase.layout();
      return { x: r.left + (px * r.width) / layout.widthPx, y: r.top + (py * r.height) / layout.heightPx };
    }, [ride.x + ride.width / 2, ride.y + ride.height / 2]);
    const frame = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done(null))));
    await page.mouse.move(point.x, point.y); await page.mouse.down(); await frame(); await page.mouse.up(); await frame();
    // One call of the loop takes the press; the ride stands when the page has the land's files: a picture and a call more, while none does.
    await call('advanceUntil', 1);
    for (let waits = 0; waits < RIDE_WAITS_MOST && (await call('clock')) === null; waits += 1) { await draw(); await call('advanceUntil', 1); }
    let clock = await call('clock');
    if (clock === null) { lost(`the driven ride did not begin (RIDE pressed, ${RIDE_WAITS_MOST} pictures waited)`); await context.close(); continue; }
    const late = RIDE.inputs.find((input) => input.tick < clock.step) ?? null;
    if (late !== null) { lost(`the driven ride stood at step ${clock.step} before the inputs could be handed, and ${DEATH_RIDE} holds an input of tick ${late.tick}`); await context.close(); continue; }
    // Is the page's ride the file's? Its seed, its cap row and every word of the file's start (the view among them).
    const begun = await call('gameReplay');
    const apart = [...(begun?.seed === RIDE.seed ? [] : ['seed']), ...(begun?.capRow === RIDE.capRow ? [] : ['capRow']), ...Object.keys(RIDE.start).filter((k) => !same(RIDE.start[k], begun?.start?.[k] ?? null)).map((k) => `start.${k}`)];
    await call('queueInputs', RIDE.inputs);
    await draw();
    await count(DRIVEN_MOMENTS[0]);
    let stands = await call('screen');
    for (;;) {
      if (stands.id === DEFEAT || clock === null || clock.step >= RIDE.steps) break;
      const before = clock.step;
      const now = await call('advanceUntil', RIDE.steps - clock.step);
      stands = now.screen; clock = now.clock;
      if (clock !== null && clock.step === before && stands.id !== DEFEAT) break;
    }
    const run = await call('run');
    const how = apart.length === 0 ? `the ride of ${DEATH_RIDE} itself, begun as the file` : `the page's own ride under the inputs of ${DEATH_RIDE}, NOT the file's (apart: ${apart.join(', ')})`;
    if (stands.id !== DEFEAT) { lost(`NOT RIDDEN TO A DEFEAT, driven: ${stands.id}/${stands.moment} stands at step ${clock?.step ?? run?.step ?? 'none'} of ${RIDE.steps}; ${how}`); await context.close(); continue; }
    await draw();
    await page.waitForTimeout(SETTLE_MS);
    await draw();
    await count(DRIVEN_MOMENTS[1]);
    console.log(`bitmaps: ${name}: DRIVEN to ${stands.id}/${stands.moment}: ${how}; the death at step ${run?.step ?? 'none'} of the file's ${RIDE.steps}, the end's route ${run?.end?.route ?? 'none'}${apart.length === 0 ? `, ended as the file ends: ${same(RIDE.end, run?.end ?? null) && run?.step === RIDE.steps}` : ''}`);
    judge(run?.end?.route === DEATH_ROUTE, `${name}: the driven ride ended in a death and ${DEFEAT} stands: the end's route ${run?.end?.route ?? 'none'}`);

    standing(JUDGED_STANDING);
    {
      const [from, here] = [JUDGED_DRIVEN.from, JUDGED_DRIVEN.at].map((word) => moments.find((r) => r.moment === word));
      const sizes = (m) => m.sheets.map((e) => `${e.key} x${e.n}`).sort().join(', ');
      const [a, b] = [sumOf(from), sumOf(here)];
      judge(sizes(from) === sizes(here), `${name}: ${here.moment}: the sheets' bitmaps alive and not closed are those of the land laid on the driven page and no more (the driven drive is never told a sheet is on the card: said, not judged, ${b.n} are alive, ${b.bytes} B): at the land laid ${a.n}, ${a.bytes} B; at Defeat ${b.n}, ${b.bytes} B`);
    }
    {
      const m = moments.find((r) => r.moment === JUDGED_LEFT); const t = sumOf(m);
      judge(t.n === 0, `${name}: ${m.moment}: no sheet's bitmap is alive and not closed: ${t.n} are, ${t.bytes} B; of a size the card no longer holds: ${m.gone.length === 0 ? 'none' : m.gone.map((e) => `${e.files[0] ?? e.key} ${e.bytes} B`).join(', ')}`);
    }
    judge(faults.length === 0, `${name}: the page threw nothing on the road: ${faults.length === 0 ? 'nothing' : JSON.stringify(faults)}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(`bitmaps: ${failed === 0 ? 'PASS' : `${failed} FAIL`}`);
process.exitCode = failed === 0 ? 0 : 1;
