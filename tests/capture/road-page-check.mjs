// node tests/capture/road-page-check.mjs [--window wide] [--to LA1.8] [--tries N] [--out DIR] [--no-buys]
// THE ROAD OF A NEW PLAYER BY HIS OWN HANDS, ON THE BUILT PAGE, IN THE MACHINE'S CHROMIUM: from the Title of a
// first launch through every level of the first ride's land, one after the other, with what the gold buys
// between them (row O1715 of the keeper's list: "A player's hands from the Victory of level 1 to level 8 of
// land 1 in the app"; ridden once, Dec 6, 2026, by a probe that no file of the repo held).
// tests/capture/road.test.ts holds the road's screens on the app's core with no browser; this check is the half
// with the page, the canvas, the page's own save and a device in it, run by hand (it needs dist/ and a browser,
// which the test list has not, and it rides for the better part of an hour).
//
// THE PAGE: the built site in the driven drive, one window, opened as a page that KEEPS ITS SAVE and holds none
// (tools/lib/game-page.mjs, openGamePage with an empty `save`): the page of a first launch. Nothing of a state
// is set from outside, no run is begun by a call, no seed is told: the page seeds its own runs, and what it
// keeps is what a player's page keeps.
// THE HANDS: every press is a device's, at the middle of the control's own box as the page gives it
// (window.showcase.controls()): a finger where the window takes one (the play proof's own, fingerDevice), the
// mouse where it takes none. The knight is steered by the keys W A S D where the window takes no finger, by the
// floating stick under a finger where it does.
// THE RIDER: the riders' own policy (bots/policy.ts, decide and makeMind, with the switches every rider of
// bots/ rides with), bundled for the page as the play proof bundles it (tools/playproof.mjs, liveRiderEntry):
// it reads the page's state and says what his device would send; this check sends it.
// THE ROAD: Title > Ride > the first level > its results; then, on each results screen: UPGRADES, where the
// player buys what his gold buys (the pick below), Back; on a Victory NEXT LEVEL, on a Defeat RETRY; the
// Loadout; RIDE OUT; the level. Until the Victory of the level named by --to (the last of the land by default),
// or until a level was lost --tries times running.
//   PICK (the row names no purchases; the probe of Dec 6 bought so): down the list of Upgrades from its top,
//   each row picked and BUY pressed where it is lit, the list gone down again until a whole pass lights no BUY.
//   --no-buys rides the road with nothing bought. To undo: another order is one function, `buys`.
//   PICK (no line says how often a player tries a level again): --tries, by default TRIES_DEFAULT, a patience
//   of this check and no number of the game. A level lost that often ends the road there and is said.
// WHAT IS HELD (a FAIL line where it is not):
//   - the page of a first launch stands on the Title of a first ride, and the one press of Ride begins the ride;
//   - every ride ends on a results screen, and its recording (window.showcase.gameReplay()), played by the
//     rules alone, meets every checkpoint and the end (tools/lib/replay-run.mjs, checkFile);
//   - after a Victory NEXT LEVEL opens the Loadout and RIDE OUT begins THE NEXT LEVEL of the land; after a
//     Defeat RETRY opens the Loadout and RIDE OUT begins THE SAME level;
//   - Back from Upgrades returns to the results screen it was opened from;
//   - what was bought is in the next ride's start (the ranks the recording's start holds are those the Upgrades
//     showed as bought), and the purse the Upgrades shows after a ride is the purse before it and what the ride
//     banked, less what was spent;
//   - the page says no fault and asks for nothing outside this machine;
//   - a FRESH page given what the storage held at the end stands on the Title of a returning player.
// WHAT IS SAID AND NOT JUDGED: how often the rider fell and where; the pictures of every screen of the road
// (out/work/road/<window>/, working pictures: no look is judged here); the words each screen shows.
// No number of the game is typed: the levels are the data's, the windows the config's, the prices the page's.
// Last line: `road page-check: ALL PASS` or `road page-check: FAIL`; exit code 0 only on ALL PASS.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { args, at, readJson } from '../../tools/lib.mjs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { call, keepStill, openGamePage, pageStorage, windowsAsked } from '../../tools/lib/game-page.mjs';
import { BOTS } from '../../tools/lib/judged-ride.mjs';
import { SEAM, chestOwnPress, fingerDevice, keysOf, liveRiderEntry, stickRules } from '../../tools/playproof.mjs';
import { checkFile, differenceWords, openRules } from '../../tools/lib/replay-run.mjs';

const a = args();
/** PICK: how often a player of this check tries a level again before the road is said to end there. */
const TRIES_DEFAULT = 8;
/** The most steps the rider is asked for in one call of the page, and the most times one answer is given on one screen (the play proof's own two bounds). */
const CHUNK = 600;
const STALL = 600;
/** The most calls of the loop a press between two rides is given to be taken (a ride waits for its land's files): the bound of tools/views.mjs. */
const WAITS_MOST = 40;
/** The most passes down the list of Upgrades: a bound of this check, more than any purse of the road buys. */
const BUY_PASSES_MOST = 12;
/** The moves of a finger's drag of a list, and the most drags or turns of the wheel that bring one row into sight: bounds of this check. */
const DRAG_MOVES = 4;
const LIST_MOVES_MOST = 40;

const NEEDS = ['advance', 'advanceUntil', 'controls', 'screen', 'clock', 'run', 'gameState', 'gameReplay', 'renderGame', 'gamePng', 'layout'];

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`road page-check: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`road page-check: NOTE  ${text}`);

const cfg = readJson('config/showcase.json');
const rules = await openRules();
const bots = await rules.load(BOTS);
const { data, sim } = rules;
const results = await rules.load('src/ui/binders/results.ts');
const loadout = await rules.load('src/ui/binders/loadout.ts');
const upgrades = await rules.load('src/ui/binders/upgrades.ts');
const confirm = await rules.load('src/ui/binders/buy_confirm.ts');
const mainMenu = await rules.load('src/ui/binders/main_menu.ts');
const store = await rules.load('src/ui/binders/store.ts');
const worldMap = await rules.load('src/ui/binders/world_map.ts');
const landView = await rules.load('src/ui/binders/land_view.ts');
const mountWon = await rules.load('src/ui/binders/mount_won.ts');
const appCore = await rules.load('src/app/core.ts');

const window = windowsAsked(typeof a.window === 'string' ? [a.window] : [windowsAsked(null, cfg)[0].name], cfg)[0];
const OUT = typeof a.out === 'string' ? a.out : `out/work/road/${window.name}`;
const tries = typeof a.tries === 'string' ? Number(a.tries) : TRIES_DEFAULT;
if (!Number.isInteger(tries) || tries < 1) throw new Error(`--tries takes a whole number of 1 or more, not "${a.tries}"`);

/** The levels of the road: those of the first ride's land in the data's order, to the one named by --to. */
const first = sim.firstRideStart(data).level;
const lands = readJson('src/data/levels.json').lands.map((land) => land.levels.map((l) => sim.levelId({ land: land.number, level: l.level })));
const land = lands.find((ids) => ids.includes(first));
if (!land) throw new Error(`the data's lands hold no level ${first}, the first ride's`);
const last = typeof a.to === 'string' ? a.to : land[land.length - 1];
if (!land.includes(last) || land.indexOf(last) < land.indexOf(first)) throw new Error(`--to names "${last}", which is no level of the first ride's land from ${first} on: ${land.join(', ')}`);
const road = land.slice(land.indexOf(first), land.indexOf(last) + 1);

/** The two buttons both results screens share, by the text keys the screens' list gives them. */
const RESULT_UPGRADES = 'run.result.upgrades';
const RESULT_RETRY = 'run.result.retry';
const RESULT_MAIN = 'run.result.main_menu';
const VICTORY = SEAM.screens.results.find((id) => /victory/.test(id));
const LIVE = SEAM.screens.run;
const short = (sha) => sha.slice(0, 12);
const said = (screen) => `${screen.id}/${screen.moment}`;

// ---------------------------------------------------------------------------------------------------------
// The rider, bundled for the page as the play proof bundles him.

async function bundleRider() {
  const { build } = await import('vite');
  const dir = at(OUT, 'rider');
  mkdirSync(dir, { recursive: true });
  const entry = join(dir, 'entry.ts');
  writeFileSync(entry, liveRiderEntry(relative(dir, at('.')).split('\\').join('/')));
  await build({ configFile: false, root: at('.'), logLevel: 'error', build: { outDir: dir, emptyOutDir: false, target: 'es2022', lib: { entry, formats: ['iife'], name: '__proofRiderLib', fileName: () => 'rider.js' } } });
  return { script: join(dir, 'rider.js') };
}

// ---------------------------------------------------------------------------------------------------------
// The devices.

/** One press of the mouse at a control's middle, a picture frame after the button down and after it up (tools/views.mjs, mousePress). */
async function mousePress(page, control) {
  const point = await page.evaluate(([px, py]) => {
    const r = document.querySelector('canvas').getBoundingClientRect();
    const layout = window.showcase.layout();
    return { x: r.left + (px * r.width) / layout.widthPx, y: r.top + (py * r.height) / layout.heightPx };
  }, [control.x + control.width / 2, control.y + control.height / 2]);
  const frame = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done(null))));
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await frame();
  await page.mouse.up();
  await frame();
}

/** A control's middle and its height as the page has them: a point of the page and a length in its own pixels. */
const onPage = (page, control) => page.evaluate(([px, py, h]) => {
  const r = document.querySelector('canvas').getBoundingClientRect();
  const layout = window.showcase.layout();
  return { x: r.left + (px * r.width) / layout.widthPx, y: r.top + (py * r.height) / layout.heightPx, height: (h * r.height) / layout.heightPx };
}, [control.x + control.width / 2, control.y + control.height / 2, control.height]);
const pictureFrame = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done(null))));

/**
 * A finger's drag of a list by one row: down on a row in sight, moved by the row's height in DRAG_MOVES moves,
 * lifted (src/app/game.ts: a finger on a control inside a list that scrolls is held until it lifts or drags,
 * and a drag moves the list). `way` 1 brings the rows below into sight, -1 the rows above.
 */
async function fingerDrag(page, cdp, row, way) {
  const at = await onPage(page, row);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at.x, y: at.y, id: 1 }] });
  await pictureFrame(page);
  for (let move = 1; move <= DRAG_MOVES; move++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: at.x, y: at.y - (way * at.height * move) / DRAG_MOVES, id: 1 }] });
    await pictureFrame(page);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await pictureFrame(page);
}

/** The hands of a player at a computer: the mouse presses, its wheel turns a list, the keys W A S D steer. */
function keysAndMouse(page) {
  let held = [];
  return {
    name: 'keys and mouse',
    async press(control) { await mousePress(page, control); return true; },
    /** The wheel turned over a row in sight, by one row's height (src/app/game.ts, onWheel: the list under the pointer). */
    async list(row, way) {
      const at = await onPage(page, row);
      await page.mouse.move(at.x, at.y);
      await page.mouse.wheel(0, way * at.height);
      await pictureFrame(page);
    },
    async steer(x, y) {
      const want = keysOf(x, y);
      for (const code of held.filter((k) => !want.includes(k))) await page.keyboard.up(code);
      for (const code of want.filter((k) => !held.includes(k))) await page.keyboard.down(code);
      held = want;
    },
    async rest() { await this.steer(0, 0); },
  };
}

// ---------------------------------------------------------------------------------------------------------
// The road.

ensureBuilt();
mkdirSync(at(OUT), { recursive: true });
const site = await serveDist();
const launched = await launch({ gpu: false });
const record = { window: window.name, device: null, road, tries, buys: a['no-buys'] !== true, browser: launched.version ?? null, drawing: launched.drawing ?? null, rides: [], screens: [], bought: [], end: null, faults: [] };
let stills = 0;
try {
  const text = (file) => readFileSync(at(file), 'utf8');
  const rider = await bundleRider();
  const score = bots.readCardScore(text(bots.MODEL_FILE)).value;
  const recipes = bots.readRecipes(text(bots.SYSTEMS_FILE), text(bots.BUILD_FILE), bots.weaponIdsByName(data)).value;

  const opened = await openGamePage(launched.browser, site.url, window, { needs: NEEDS, save: {} });
  const { page } = opened;
  const cdp = window.touch === true ? await opened.context.newCDPSession(page) : null;
  const device = cdp !== null ? { name: 'a finger', ...fingerDevice({ page, cdp }, sim.STEER_GRID, await stickRules(rules)), list: (row, way) => fingerDrag(page, cdp, row, way) } : keysAndMouse(page);
  record.device = device.name;
  await page.addScriptTag({ path: rider.script });

  const screen = () => call(page, 'screen');
  const clock = () => call(page, 'clock');
  /** The controls of the screen as it stands, after one picture (the app lays a screen's layout at its first picture). */
  const controlsNow = async () => { await call(page, 'renderGame'); return call(page, 'controls'); };
  /** The view of the screen that stands, as the app's core gives it to its binder (the page's own door, window.game.core). */
  const view = () => page.evaluate(() => { try { return JSON.parse(JSON.stringify(window.game?.core?.view?.() ?? null)); } catch { return null; } });

  /** One picture of the screen that stands, kept, with what it lets a player press. */
  const keep = async (name) => {
    const now = await screen();
    const controls = await controlsNow();
    stills += 1;
    const still = await keepStill(page, `${OUT}/${String(stills).padStart(3, '0')}-${name}-${now.id}.png`);
    const row = { name, screen: said(now), still: still.file, sha256: still.sha256, live: controls.filter((c) => c.enabled).map((c) => c.id), dead: controls.filter((c) => !c.enabled).map((c) => c.id), view: await view() };
    record.screens.push(row);
    return row;
  };
  /**
   * One press between two rides: the control by its id, live, pressed by the device; then the loop is called
   * until the screen or its moment has changed or a ride has begun (a ride waits for its land's files, and a
   * picture is what the page waits by: tools/views.mjs, rideOnPage). Gives the screen that stands after.
   */
  const press = async (id, what) => {
    const before = await screen();
    const controls = await controlsNow();
    const control = controls.find((c) => c.id === id) ?? null;
    if (control === null) throw new Error(`${said(before)} shows no control ${id} (${what}); it shows ${controls.map((c) => c.id).join(', ') || 'none'}`);
    if (control.enabled !== true) throw new Error(`the control ${id} of ${said(before)} takes no press (${what})`);
    await device.press(control);
    await call(page, 'advance', 1);
    for (let waits = 0; waits < WAITS_MOST; waits++) {
      const now = await screen();
      if (now.id !== before.id || now.moment !== before.moment || (await clock()) !== null) break;
      await call(page, 'renderGame');
      await call(page, 'advance', 1);
    }
    return screen();
  };

  /** One ride of the level that has begun, by the rider and the device, to a results screen. */
  const ride = async (level, seed) => {
    const facts = bots.levelFactsOf(level, data);
    const guard = bots.STEP_GUARD * Math.round(facts.lengthS * data.stepHz);
    await page.evaluate((o) => window.__proofRider.start(o), { score, recipes, lord: facts.lord, seed });
    let stands = await screen();
    let now = await clock();
    let aim = { x: 0, y: 0 };
    let relay = false;
    let again = 0;
    let lastSaid = '';
    let same = 0;
    const answers = { pick: 0, collect: 0, choice: 0, own: 0, other: 0 };
    const relayNow = async () => { if (relay && now !== null && LIVE.includes(stands.id)) { await device.steer(aim.x, aim.y); relay = false; } };
    while (!SEAM.screens.results.includes(stands.id)) {
      if (now === null) throw new Error(`the ride of ${level} is gone on the screen ${said(stands)} before its results`);
      if (now.step > guard) throw new Error(`the ride of ${level} has no end after ${now.step} steps, the riders' guard`);
      const r = await page.evaluate((n) => window.__proofRider.ride(n), CHUNK);
      stands = r.screen;
      now = r.clock;
      await relayNow();
      if (r.inputs.length === 0) continue;
      const stoodAt = `${now?.step}`;
      for (const input of r.inputs) {
        if (input.type === 'steer') { aim = { x: input.x, y: input.y }; await device.steer(aim.x, aim.y); continue; }
        const controls = await controlsNow();
        let id = null;
        let kind = 'other';
        if (input.type === 'resume') id = SEAM.controls.resume(controls);
        else if (input.type === 'pick') { id = SEAM.controls.card(input.position); kind = 'pick'; }
        else if (input.type === 'prompt' && input.prompt === 'chestCollect') { id = SEAM.controls.collect; kind = 'collect'; }
        else if (input.type === 'prompt' && input.prompt === 'chestChoice') { id = input.position >= 0 ? SEAM.controls.card(input.position) : SEAM.controls.notNow; kind = 'choice'; }
        let control = controls.find((c) => c.id === id && c.enabled) ?? null;
        if (control === null && input.type === 'prompt' && input.prompt.startsWith('chest')) {
          // A chest still being shown has no Collect yet: its Skip, the Continue of a reveal at rest, or a step's wait (the play proof's chestOwnPress).
          control = chestOwnPress(controls);
          kind = 'own';
          if (control === null) continue;
        }
        // An answer the seam names no control for takes the first control of the screen that takes a press (the play proof's pick).
        control ??= controls.find((c) => c.enabled && !SEAM.noFocus.includes(c.id)) ?? null;
        if (control === null) throw new Error(`the screen ${said(stands)} gives no control for the rider's ${JSON.stringify(input)}; it gives: ${controls.map((c) => c.id).join(', ') || 'none'}`);
        answers[kind] += 1;
        await device.press(control);
        relay = true;
      }
      const after = await call(page, 'advanceUntil', 1);
      stands = after.screen;
      now = after.clock;
      await relayNow();
      const told = `${stands.id}/${JSON.stringify(r.inputs.filter((i) => i.type !== 'steer'))}`;
      again = told === lastSaid && r.inputs.some((i) => i.type !== 'steer') ? again + 1 : 0;
      lastSaid = told;
      if (again > STALL) throw new Error(`the page does not take the rider's ${JSON.stringify(r.inputs)} on the screen ${said(stands)} (pressed ${again} times, step ${now?.step})`);
      same = `${now?.step}` === stoodAt ? same + 1 : 0;
      if (same > CHUNK) throw new Error(`the page takes no step on the screen ${said(stands)} after the rider's ${JSON.stringify(r.inputs)}`);
    }
    await device.rest();
    return { stands, answers };
  };

  /** The Upgrades as the page's view tells them (src/ui/binders/upgrades.ts, ForgeView): the purse, the ranks bought, the singles owned. */
  const forge = async () => {
    const v = await view();
    if (v === null || typeof v.gold !== 'number' || v.ranks === null || typeof v.ranks !== 'object') throw new Error(`the Upgrades give no view with a purse and ranks at the page's own door (window.game.core.view()); it gave ${JSON.stringify(v)?.slice(0, 200)}`);
    return { gold: v.gold, ranks: { ...v.ranks }, singles: [...(v.singles ?? [])] };
  };
  /** The rows of the Upgrades in the page's own order, each with the id the app's binder prices it by. */
  const forgeRows = async () => {
    const ids = [...upgrades.KINDS.map((k) => k.id), ...upgrades.SINGLES];
    return (await controlsNow()).map((c) => ({ control: c.id, id: ids.find((id) => upgrades.rowControl(id) === c.id) ?? null })).filter((r) => r.id !== null);
  };
  let listMoves = 0;
  /**
   * A row of the Upgrades as a player reaches it: where it stands in the list's box it is given as it is; where
   * the list holds it out of sight (the page gives it as a control that takes no press, src/app/game.ts,
   * controls: `enabled && !unseen`), the list is moved a row at a time by the device, a finger's drag or the
   * mouse's wheel on a row in sight, until it takes a press. Null where no move brings it.
   */
  const rowInSight = async (id) => {
    const rowIds = (await forgeRows()).map((r) => r.control);
    for (let moves = 0; moves <= LIST_MOVES_MOST; moves++) {
      const rows = (await controlsNow()).filter((c) => rowIds.includes(c.id));
      const at = rows.findIndex((c) => c.id === id);
      if (at < 0) return null;
      if (rows[at].enabled) return rows[at];
      const seen = rows.map((c, i) => ({ c, i })).filter((r) => r.c.enabled);
      if (seen.length === 0) return null;
      const below = at > seen[seen.length - 1].i;
      // A finger drags from the row nearest the wanted one, away from it; the wheel turns over the same row.
      await device.list(below ? seen[seen.length - 1].c : seen[0].c, below ? 1 : -1);
      await call(page, 'advance', 1);
      listMoves += 1;
    }
    return null;
  };
  let cancelled = false;
  /**
   * The player's purchases on the Upgrades that stand: down the list, BUY where it is lit, until a pass lights
   * none. BUY asks to be confirmed on a screen of its own (src/ui/binders/buy_confirm.ts): the first BUY of the
   * road is answered with Cancel once, which must buy nothing and return, and then with the yes.
   * Gives what was bought, each with the price the app's own binder names for it on the view before the press.
   */
  const unreached = new Set();
  const buys = async () => {
    const bought = [];
    for (let pass = 0; pass < BUY_PASSES_MOST; pass++) {
      let lit = 0;
      for (const row of await forgeRows()) {
        const control = await rowInSight(row.control);
        if (control === null) { unreached.add(row.id); continue; }
        await device.press(control);
        await call(page, 'advance', 1);
        const buy = (await controlsNow()).find((c) => c.id === upgrades.BUY) ?? null;
        if (buy === null || buy.enabled !== true) continue;
        const before = await forge();
        const price = upgrades.priceOf({ ...before, selected: row.id }, row.id);
        const stood = await screen();
        if (!cancelled) {
          cancelled = true;
          const asked = await press(upgrades.BUY, 'BUY, to be cancelled');
          const back = await press(confirm.CANCEL, 'Cancel of the purchase');
          const after = await forge();
          say(confirm.screens.includes(asked.id) && back.id === stood.id && after.gold === before.gold && JSON.stringify(after.ranks) === JSON.stringify(before.ranks), `${window.name}: BUY of ${row.id} asks on ${said(asked)}; Cancel returns to ${said(back)} with the purse at ${after.gold} (before: ${before.gold}) and nothing bought`);
        }
        const asked = await press(upgrades.BUY, 'BUY');
        if (asked.id !== stood.id) await press(confirm.CONFIRM, 'the yes of the purchase');
        const after = await forge();
        const now = await screen();
        const got = upgrades.isSingle(row.id) ? after.singles.includes(row.id) : (after.ranks[row.id] ?? 0) === (before.ranks[row.id] ?? 0) + 1;
        say(now.id === stood.id && got && after.gold === before.gold - price, `${window.name}: ${row.id} bought for ${price}: the purse from ${before.gold} to ${after.gold}, ${upgrades.isSingle(row.id) ? 'owned' : `rank ${after.ranks[row.id] ?? 0}`}, ${said(now)} stands`);
        lit += 1;
        bought.push({ id: row.id, price, rank: after.ranks[row.id] ?? null });
      }
      if (lit === 0) break;
    }
    return bought;
  };
  /** The ranks above none, as words that two lists of them can be laid side by side by. */
  const ranksWords = (ranks) => JSON.stringify(Object.entries(ranks ?? {}).filter(([, n]) => n > 0).sort(([x], [y]) => (x < y ? -1 : 1)));

  // The page of a first launch.
  const opens = await screen();
  const route = SEAM.routes.first;
  say(opens.id === route.screen && opens.moment === route.moment, `${window.name}: the page that keeps its save and holds none stands on ${said(opens)} (the Title of a first ride is ${route.screen}/${route.moment})`);
  await keep('first-launch');
  let stands = await press(SEAM.lead(opens), 'the way on from the Title');

  let wonAll = false;
  let lost = 0;
  let wanted = road[0];
  let purse = null;
  let ranks = null;
  for (let n = 1; ; n++) {
    const begun = await call(page, 'gameReplay');
    const level = begun?.start?.level ?? null;
    say((await clock()) !== null && level === wanted, `${window.name}: ride ${n} begins on ${level ?? 'no level'} (the road asks ${wanted}), seed ${begun?.seed ?? 'none'}, on ${said(stands)}`);
    if (level === null) throw new Error('no ride stands after the press that leads to one');
    const startedAt = process.hrtime.bigint();
    const rode = await ride(level, begun.seed);
    const wallMs = Number((process.hrtime.bigint() - startedAt) / 1000000n);
    stands = rode.stands;
    const run = await call(page, 'run');
    const file = await call(page, 'gameReplay');
    const name = `ride-${String(n).padStart(2, '0')}-${level.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    writeFileSync(at(`${OUT}/${name}.replay.json`), `${JSON.stringify(file)}\n`);
    const check = checkFile(rules, file);
    const state = await call(page, 'gameState');
    const won = stands.id === VICTORY;
    const row = {
      n, level, seed: file.seed, end: run.end, steps: run.step, hash: run.hash, screen: said(stands), won, wallMs, answers: rode.answers,
      ranks: file.start?.permanentRanks ?? null, loadout: file.start?.loadout ?? null,
      level_: state?.rider?.level ?? null, kills: state?.stats?.kills ?? null, gold: state?.stats?.gold ?? state?.run?.gold ?? null,
      replay: { file: `${OUT}/${name}.replay.json`, equal: check.equal, checkpoints: check.checkpoints, matched: check.matched, words: differenceWords(check) },
    };
    record.rides.push(row);
    say(SEAM.screens.results.includes(stands.id) && check.equal, `${window.name}: ride ${n}, ${level}: ${JSON.stringify(run.end)} at step ${run.step}, ${said(stands)} stands; its recording played by the rules alone: ${check.equal ? `equal at ${check.matched} of ${check.checkpoints} checkpoints and the end` : differenceWords(check)} (${Math.round(wallMs / 1000)} s)`);
    const shown = await keep(`${name}-results`);
    row.results = { live: shown.live, dead: shown.dead };

    // What was bought before this ride is in its start.
    if (ranks !== null) say(ranksWords(file.start?.permanentRanks) === ranksWords(ranks), `${window.name}: ride ${n} began with the ranks the Upgrades showed as bought: ${ranksWords(file.start?.permanentRanks)}${ranksWords(file.start?.permanentRanks) === ranksWords(ranks) ? '' : ` against ${ranksWords(ranks)}`}`);

    // What the gold buys.
    const door = shown.live.find((id) => id === RESULT_UPGRADES) ?? null;
    say(door !== null, `${window.name}: ${said(stands)} shows a live way to Upgrades (${RESULT_UPGRADES}); it shows ${shown.live.join(', ')}`);
    if (door !== null) {
      const from = stands;
      const forgeAt = await press(door, 'Upgrades from the results');
      const before = await forge();
      const banked = run.end?.bankedGold ?? null;
      // The purse of a save that has not ridden is read nowhere before its first ride (the Title of a first ride leads to no Upgrades): said, and held from the second ride on.
      if (purse === null) note(`${window.name}: after ride ${n} the Upgrades (${said(forgeAt)}) show a purse of ${before.gold}; the ride banked ${banked}`);
      else say(before.gold === purse + banked, `${window.name}: after ride ${n} the Upgrades (${said(forgeAt)}) show a purse of ${before.gold}: ${purse} before the ride and ${banked} banked by it`);
      await keep(`${name}-upgrades`);
      const got = record.buys ? await buys() : [];
      const after = await forge();
      if (got.length) await keep(`${name}-upgrades-bought`);
      if (record.buys) {
        // The player has bought all the purse pays for: no row of the list is left that it pays (the app's own binder asked of the page's view).
        const left = [...upgrades.KINDS.map((k) => k.id), ...upgrades.SINGLES].filter((id) => upgrades.pays({ ...after, selected: id }, upgrades.priceOf({ ...after, selected: id }, id)));
        say(left.length === 0 && unreached.size === 0, `${window.name}: after the buys the purse of ${after.gold} pays for ${left.length ? left.join(', ') : 'no row more'}${unreached.size ? `; rows ${device.name} never brought into sight: ${[...unreached].join(', ')}` : ''} (the list moved ${listMoves} times by ${device.name} so far)`);
      }
      record.bought.push({ after: name, screen: said(forgeAt), bought: got, goldBefore: before.gold, goldAfter: after.gold, ranks: after.ranks, singles: after.singles });
      note(`${window.name}: after ride ${n}: bought ${got.length ? got.map((g) => `${g.id} (${g.price})`).join(', ') : 'nothing'}; the purse then ${after.gold}`);
      purse = after.gold;
      ranks = after.ranks;
      const back = await press(appCore.BACK, 'Back from Upgrades');
      say(back.id === from.id && back.moment === from.moment, `${window.name}: Back from Upgrades returns to ${said(back)} (opened from ${said(from)})`);
      stands = back;
    }

    if (won && level === last) { wonAll = true; break; }
    lost = won ? 0 : lost + 1;
    if (lost >= tries) { note(`${window.name}: ${level} was lost ${lost} times running: the road of this check ends there`); break; }
    wanted = won ? road[road.indexOf(level) + 1] : level;
    const way = won ? results.NEXT : RESULT_RETRY;
    const kit = await press(way, won ? 'NEXT LEVEL' : 'RETRY');
    say(kit.id === loadout.screens[0], `${window.name}: ${won ? 'NEXT LEVEL' : 'RETRY'} of ${said(stands)} opens ${said(kit)}`);
    const laid = await keep(`${name}-then-loadout`);
    if (!laid.live.includes(loadout.RIDE_OUT)) throw new Error(`${said(kit)} shows no live ${loadout.RIDE_OUT}; it shows ${laid.live.join(', ')}`);
    stands = await press(loadout.RIDE_OUT, 'RIDE OUT');
  }

  // The road's end, and the screens a player goes on to from the last results: each press held, each screen kept.
  record.end = { wonAll, level: record.rides[record.rides.length - 1]?.level ?? null, rides: record.rides.length, purse, walked: [] };
  say(wonAll, `${window.name}: the road reached the Victory of ${last} in ${record.rides.length} rides (${record.rides.filter((r) => !r.won).length} lost on the way)`);
  const live = async () => (await controlsNow()).filter((c) => c.enabled).map((c) => c.id);
  /** One step of the walk: the control pressed, the screen it must open; kept with its still. */
  const go = async (id, to, what) => {
    const from = await screen();
    if (!(await live()).includes(id)) { say(false, `${window.name}: ${said(from)} shows no live ${id} (${what}); it shows ${(await live()).join(', ')}`); return false; }
    const now = await press(id, what);
    say(now.id === to, `${window.name}: ${what}: ${id} on ${said(from)} opens ${said(now)}${now.id === to ? '' : ` and not ${to}`}`);
    const row = await keep(`walk-${what.replace(/[^A-Za-z0-9]+/g, '-').toLowerCase()}`);
    record.end.walked.push({ what, pressed: id, from: said(from), opened: said(now), still: row.still });
    return now.id === to;
  };
  if ((await live()).includes(results.CONTINUE)) {
    // A lord's Victory (exact-rules F6): CONTINUE plays the mount won, whose CONTINUE opens the World Map.
    if (await go(results.CONTINUE, mountWon.screens[0], 'CONTINUE of the lord\'s Victory')) await go(mountWon.CONTINUE, worldMap.screens[0], 'CONTINUE of the mount won');
    if ((await screen()).id === worldMap.screens[0]) await go(appCore.BACK, mainMenu.screens[0], 'Back from the World Map');
  } else {
    await go(RESULT_MAIN, mainMenu.screens[0], 'MAIN MENU of the results');
  }
  if ((await screen()).id === mainMenu.screens[0]) {
    const main = await live();
    const dead = (await controlsNow()).filter((c) => !c.enabled).map((c) => c.id);
    note(`${window.name}: Main after the road shows live ${main.join(', ')}${dead.length ? `; dead ${dead.join(', ')}` : ''}`);
    if (await go(mainMenu.STORE, store.screens[0], 'STORE of Main')) await go(appCore.BACK, mainMenu.screens[0], 'Back from the Store');
    if (await go(mainMenu.UPGRADES, upgrades.screens[0], 'UPGRADES of Main')) await go(appCore.BACK, mainMenu.screens[0], 'Back from the Upgrades');
    if (await go(mainMenu.LEVEL_SELECT, worldMap.screens[0], 'LEVEL SELECT of Main')
      && await go(worldMap.ENTER, landView.screens[0], 'ENTER of the World Map')
      && await go(landView.START, loadout.screens[0], 'START of the Land view')) {
      await go(appCore.BACK, landView.screens[0], 'Back from the Loadout');
      await go(appCore.BACK, worldMap.screens[0], 'Back from the Land view');
      await go(appCore.BACK, mainMenu.screens[0], 'Back from the World Map to Main');
    }
  }
  const entries = await pageStorage(page);
  record.faults.push(...opened.faults);
  record.outside = opened.outside.length;
  say(opened.faults.length === 0 && opened.outside.length === 0, `${window.name}: the page said ${opened.faults.length ? opened.faults.join('; ') : 'no fault'} and asked ${opened.outside.length} times for something outside this machine`);
  await opened.close();
  const again = await openGamePage(launched.browser, site.url, window, { needs: NEEDS, save: entries });
  try {
    const met = await call(again.page, 'screen');
    const back = SEAM.routes.returning;
    say(met.id === back.screen && met.moment === back.moment, `${window.name}: a fresh page given what the storage held (${Object.keys(entries).length} names) stands on ${said(met)} (the Title of a returning player is ${back.screen}/${back.moment})`);
    await call(again.page, 'renderGame');
    const still = await keepStill(again.page, `${OUT}/${String(++stills).padStart(3, '0')}-save-met-${met.id}.png`);
    record.end.met = { screen: said(met), still: still.file, sha256: short(still.sha256), names: Object.keys(entries).length, faults: again.faults };
  } finally {
    await again.close();
  }
} catch (e) {
  bad += 1;
  record.faults.push(String(e.message ?? e).split('\n')[0]);
  console.log(`road page-check: FAIL  ${String(e.message ?? e).split('\n')[0]}`);
} finally {
  await launched.browser.close();
  await site.close();
}
writeFileSync(at(`${OUT}/road.json`), `${JSON.stringify(record, null, 1)}\n`);
console.log(`road page-check: the record is ${OUT}/road.json (${record.rides.length} rides, ${stills} stills)`);
console.log(`road page-check: ${bad === 0 ? 'ALL PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
