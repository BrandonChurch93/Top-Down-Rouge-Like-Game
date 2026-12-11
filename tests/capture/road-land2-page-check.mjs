// node tests/capture/road-land2-page-check.mjs [--window wide] [--save FILE] [--saved-after LA1.8] [--tries N] [--out DIR]
// A PLAYER'S OWN SAVE REACHES A RUN'S START IN THE SECOND LAND BY HIS OWN ROAD, ON THE BUILT PAGE, IN THE
// MACHINE'S CHROMIUM (the last open thing of row O456 of the keeper's list, "--lands from a real save", lent by
// the capture's builder on Dec 10, 2026, 9:05 AM MT: "from a save that has cleared LA1.8, by the page's own
// buttons and keys: LA1.9, your lord at LA1.10, his Victory, then World Map / Land view / Level Select of Land
// 2, Loadout, RIDE OUT, LA2.1 begun").
// tests/capture/road-land2.test.ts holds the same road on the app's core with no browser; this check is the
// half with the page, the canvas, the page's own save and a device in it, run by hand (it needs dist/ and a
// browser, and it rides for more than an hour from a first launch).
//
// THE PAGE, THE HANDS, THE RIDER: those of tests/capture/road-page-check.mjs (row O1715), which stands before
// this check and rides the same land from a first launch: a page that KEEPS ITS SAVE (tools/lib/game-page.mjs,
// openGamePage with `save`), nothing of a state set from outside, no run begun by a call, no seed told; every
// press a device's at the middle of the control's own box (a finger where the window takes one, else the
// mouse; the keys W A S D steer where no finger does); the riders' own policy bundled for the page as the play
// proof bundles it. That file is a script that rides when it is read and gives no word to another: the hands
// here (the press, the ride, the purchases) are carried after its own, to be swapped for an import when its
// owner gives them from a module.
// THE ROAD:
//   1. THE SAVE. With --save FILE: what a page's storage held (a file this check wrote on an earlier road, each
//      name of the storage with its words). Without it: this check makes the save by the page itself, from the
//      Title of a first launch through the levels of the first ride's land as road-page-check.mjs goes (on each
//      results UPGRADES, BUY down the list where it is lit, Back; NEXT LEVEL after a Victory, RETRY after a
//      Defeat; the Loadout; RIDE OUT), to the Victory of the level --saved-after names (the row's by default);
//      there MAIN MENU, the storage read and written to <out>/save-after-<level>.json, and the page closed.
//   2. THE PLAYER COMES BACK: a FRESH page given that storage: the Title of a returning player > Main > LEVEL
//      SELECT > the World Map > ENTER > the Land view on the level to win next > START > the Loadout > RIDE OUT.
//   3. The land's levels from there to its last, the lord's, as in 1.
//   4. THE LORD'S VICTORY: no NEXT LEVEL on it; CONTINUE > the mount won > CONTINUE > the World Map with the fog
//      lifting over the land after; that land's plaque; ENTER > its Land view on its first level > START > the
//      Loadout > RIDE OUT: a ride of the first level of the land after has begun, and the page takes its steps.
//   PICK (the row names no purchases and no patience): the two picks of road-page-check.mjs: down the list of
//   Upgrades from its top until a whole pass lights no BUY; --tries, by default TRIES_DEFAULT, a patience of
//   this check and no number of the game: a level lost that often ends the road there, said as a FAIL.
//   PICK (which recordings are played again by the rules): the ride the lord fell in, alone; road-page-check.mjs
//   plays every ride of its road, and this road's rides are of the same making. To undo: `checked`.
// WHAT IS HELD (a FAIL line where it is not):
//   - the fresh page given the save stands on the Title of a returning player, and each press of the way back
//     opens the screen named above; the Land view stands on the level to win next of the save, and RIDE OUT
//     begins that level with the ranks the save holds;
//   - after a Victory NEXT LEVEL and RIDE OUT begin the next level of the land, after a Defeat RETRY and RIDE
//     OUT the same level; Back from Upgrades returns to the results it was opened from; what was bought is in
//     the next ride's start;
//   - the lord's level ends in a Victory within the patience, and its recording played by the rules alone
//     meets every checkpoint and the end;
//   - the lord's Victory shows a live CONTINUE and no live NEXT LEVEL; the mount won; the World Map says the
//     fog lifts over the land after and that land is open; its plaque picks it; ENTER opens its Land view on
//     its first level, open; START the Loadout; RIDE OUT a ride of that level, on a seed no ride of this road
//     had, with the ranks last bought; the ride takes steps and stands on a screen of live play;
//   - the pages said no fault and asked for nothing outside this machine.
// WHAT IS SAID AND NOT JUDGED: how often the rider fell and where; the pictures of the screens (out/work/
// road-land2/<window>/, working pictures: no look is judged here); the storage after every ride
// (<out>/save-after-ride-NN-<level>.json), so that a later road can begin at any of them by --save.
// No number of the game is typed: the levels and the lands are the data's, the windows the config's, the
// prices the page's; --saved-after's default is the row's own name of a level.
// Last line: `road-land2 page-check: ALL PASS` or `road-land2 page-check: FAIL`; exit code 0 only on ALL PASS.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { args, at, readJson } from '../../tools/lib.mjs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { call, keepStill, openGamePage, pageStorage, windowsAsked } from '../../tools/lib/game-page.mjs';
import { BOTS } from '../../tools/lib/judged-ride.mjs';
import { SEAM, chestOwnPress, fingerDevice, keysOf, liveRiderEntry, stickRules } from '../../tools/playproof.mjs';
import { checkFile, differenceWords, openRules } from '../../tools/lib/replay-run.mjs';

const a = args();
/** The level the row names: the save is taken at its Victory and met again by a fresh page. */
const SAVED_AFTER_DEFAULT = 'LA1.8';
/** PICK: how often a player of this check tries a level again before the road is said to end there (road-page-check.mjs's own). */
const TRIES_DEFAULT = 8;
/** The most steps the rider is asked for in one call of the page, and the most times one answer is given on one screen (the play proof's own two bounds). */
const CHUNK = 600;
const STALL = 600;
/** The most calls of the loop a press between two rides is given to be taken (a ride waits for its land's files): the bound of tools/views.mjs. */
const WAITS_MOST = 40;
/** The most passes down the list of Upgrades: a bound of this check, more than any purse of the road buys. */
const BUY_PASSES_MOST = 12;

const NEEDS = ['advance', 'advanceUntil', 'controls', 'screen', 'clock', 'run', 'gameState', 'gameReplay', 'renderGame', 'gamePng', 'layout'];

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`road-land2 page-check: ${ok ? 'PASS' : 'FAIL'}  ${text}`); return ok; };
const note = (text) => console.log(`road-land2 page-check: NOTE  ${text}`);

const cfg = readJson('config/showcase.json');
const rules = await openRules();
const bots = await rules.load(BOTS);
const { data, sim } = rules;
const results = await rules.load('src/ui/binders/results.ts');
const loadout = await rules.load('src/ui/binders/loadout.ts');
const upgrades = await rules.load('src/ui/binders/upgrades.ts');
const confirm = await rules.load('src/ui/binders/buy_confirm.ts');
const mainMenu = await rules.load('src/ui/binders/main_menu.ts');
const worldMap = await rules.load('src/ui/binders/world_map.ts');
const landView = await rules.load('src/ui/binders/land_view.ts');
const mountWon = await rules.load('src/ui/binders/mount_won.ts');
const appCore = await rules.load('src/app/core.ts');

const window = windowsAsked(typeof a.window === 'string' ? [a.window] : [windowsAsked(null, cfg)[0].name], cfg)[0];
const OUT = typeof a.out === 'string' ? a.out : `out/work/road-land2/${window.name}`;
const tries = typeof a.tries === 'string' ? Number(a.tries) : TRIES_DEFAULT;
if (!Number.isInteger(tries) || tries < 1) throw new Error(`--tries takes a whole number of 1 or more, not "${a.tries}"`);

/** The lands in the data's order; the first ride's land, its levels from the first ride's on, its lord's level, and the land after it. */
const first = sim.firstRideStart(data).level;
const lands = readJson('src/data/levels.json').lands.map((land) => ({ number: land.number, levels: land.levels.map((l) => sim.levelId({ land: land.number, level: l.level })) }));
const home = lands.find((land) => land.levels.includes(first));
if (!home) throw new Error(`the data's lands hold no level ${first}, the first ride's`);
const after = lands[lands.indexOf(home) + 1];
if (!after || after.levels.length === 0) throw new Error(`the data holds no land after the first ride's (land ${home.number})`);
const road = home.levels.slice(home.levels.indexOf(first));
const lords = road[road.length - 1];
if (bots.levelFactsOf(lords, data).lord !== true) throw new Error(`the last level of the first ride's land, ${lords}, holds no lord by the data`);
const savedAfter = typeof a['saved-after'] === 'string' ? a['saved-after'] : SAVED_AFTER_DEFAULT;
if (!road.slice(0, -1).includes(savedAfter)) throw new Error(`--saved-after names "${savedAfter}", which is no level of the first ride's land before its last: ${road.slice(0, -1).join(', ')}`);
const codeOf = (number) => worldMap.LANDS.find((l) => l.number === number)?.code ?? null;
const levelOf = (code, level) => sim.levelId({ land: worldMap.LANDS.find((l) => l.code === code)?.number, level });

/** The buttons both results screens share, by the text keys the screens' list gives them. */
const RESULT_UPGRADES = 'run.result.upgrades';
const RESULT_RETRY = 'run.result.retry';
const RESULT_MAIN = 'run.result.main_menu';
const VICTORY = SEAM.screens.results.find((id) => /victory/.test(id));
const LIVE = SEAM.screens.run;
const short = (sha) => sha.slice(0, 12);
const said = (screen) => `${screen.id}/${screen.moment}`;
/** The ranks above none, as words that two lists of them can be laid side by side by. */
const ranksWords = (ranks) => JSON.stringify(Object.entries(ranks ?? {}).filter(([, n]) => n > 0).sort(([x], [y]) => (x < y ? -1 : 1)));
const fileWord = (level) => level.toLowerCase().replace(/[^a-z0-9]+/g, '-');

// ---------------------------------------------------------------------------------------------------------
// The rider, bundled for the page as the play proof bundles him (road-page-check.mjs, bundleRider).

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
// The devices (road-page-check.mjs, mousePress and keysAndMouse).

/** One press of the mouse at a control's middle, a picture frame after the button down and after it up. */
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

/** The hands of a player at a computer: the mouse presses, the keys W A S D steer. */
function keysAndMouse(page) {
  let held = [];
  return {
    name: 'keys and mouse',
    async press(control) { await mousePress(page, control); return true; },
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
const record = {
  window: window.name, device: null, road, lords, after: after.levels[0], savedAfter, tries, from: typeof a.save === 'string' ? a.save : 'a first launch',
  browser: launched.version ?? null, drawing: launched.drawing ?? null, rides: [], screens: [], bought: [], saves: [], back: [], on: [], begun: null, faults: [], outside: 0,
};
let stills = 0;
let opened = null;
try {
  const text = (file) => readFileSync(at(file), 'utf8');
  const rider = await bundleRider();
  const score = bots.readCardScore(text(bots.MODEL_FILE)).value;
  const recipes = bots.readRecipes(text(bots.SYSTEMS_FILE), text(bots.BUILD_FILE), bots.weaponIdsByName(data)).value;

  /** A page that keeps its save, given what a storage held (nothing: a first launch), with the hands of a player on it. */
  const hands = async (entries) => {
    opened = await openGamePage(launched.browser, site.url, window, { needs: NEEDS, save: entries });
    const { page } = opened;
    const cdp = window.touch === true ? await opened.context.newCDPSession(page) : null;
    const device = cdp !== null ? { name: 'a finger', ...fingerDevice({ page, cdp }, sim.STEER_GRID, await stickRules(rules)) } : keysAndMouse(page);
    record.device = device.name;
    await page.addScriptTag({ path: rider.script });

    const screen = () => call(page, 'screen');
    const clock = () => call(page, 'clock');
    /** The controls of the screen as it stands, after one picture (the app lays a screen's layout at its first picture). */
    const controlsNow = async () => { await call(page, 'renderGame'); return call(page, 'controls'); };
    const live = async () => (await controlsNow()).filter((c) => c.enabled).map((c) => c.id);
    /** The view of the screen that stands, as the app's core gives it to its binder (the page's own door, window.game.core). */
    const view = () => page.evaluate(() => { try { return JSON.parse(JSON.stringify(window.game?.core?.view?.() ?? null)); } catch { return null; } });

    /** One picture of the screen that stands, kept, with what it lets a player press. */
    const keep = async (name) => {
      const now = await screen();
      const controls = await controlsNow();
      stills += 1;
      const still = await keepStill(page, `${OUT}/${String(stills).padStart(3, '0')}-${name}-${now.id}.png`);
      const row = { name, screen: said(now), still: still.file, sha256: short(still.sha256), live: controls.filter((c) => c.enabled).map((c) => c.id), dead: controls.filter((c) => !c.enabled).map((c) => c.id), view: await view() };
      record.screens.push(row);
      return row;
    };
    /**
     * One press between two rides: the control by its id, live, pressed by the device; then the loop is called
     * until the screen or its moment has changed or a ride has begun. Gives the screen that stands after.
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
    /** One step of a walk between rides: the control pressed where it is live, the screen it must open; kept with its still, in `list`. */
    const go = async (list, id, to, what) => {
      const from = await screen();
      const lit = await live();
      if (!say(lit.includes(id), `${window.name}: ${said(from)} shows a live ${id} (${what})${lit.includes(id) ? '' : `; it shows ${lit.join(', ') || 'none'}`}`)) return null;
      const now = await press(id, what);
      const ok = say(to.includes(now.id), `${window.name}: ${what}: ${id} on ${said(from)} opens ${said(now)}${to.includes(now.id) ? '' : ` and not ${to.join(' or ')}`}`);
      const row = await keep(`walk-${what.replace(/[^A-Za-z0-9]+/g, '-').toLowerCase()}`);
      list.push({ what, pressed: id, from: said(from), opened: said(now), still: row.still, view: row.view });
      return ok ? row : null;
    };

    /** One ride of the level that has begun, by the rider and the device, to a results screen (road-page-check.mjs, `ride`). */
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
        const next = await call(page, 'advanceUntil', 1);
        stands = next.screen;
        now = next.clock;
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
    /** The player's purchases on the Upgrades that stand: down the list, BUY where it is lit, until a pass lights none (road-page-check.mjs's pick). */
    const buys = async () => {
      const ids = [...upgrades.KINDS.map((k) => k.id), ...upgrades.SINGLES];
      const rows = (await controlsNow()).map((c) => ({ control: c.id, id: ids.find((id) => upgrades.rowControl(id) === c.id) ?? null })).filter((r) => r.id !== null);
      const bought = [];
      for (let pass = 0; pass < BUY_PASSES_MOST; pass++) {
        let lit = 0;
        for (const row of rows) {
          const control = (await controlsNow()).find((c) => c.id === row.control && c.enabled);
          if (!control) continue;
          await device.press(control);
          await call(page, 'advance', 1);
          const buy = (await controlsNow()).find((c) => c.id === upgrades.BUY) ?? null;
          if (buy === null || buy.enabled !== true) continue;
          const before = await forge();
          const price = upgrades.priceOf({ ...before, selected: row.id }, row.id);
          const stood = await screen();
          const asked = await press(upgrades.BUY, 'BUY');
          if (asked.id !== stood.id) await press(confirm.CONFIRM, 'the yes of the purchase');
          const then = await forge();
          const now = await screen();
          const got = upgrades.isSingle(row.id) ? then.singles.includes(row.id) : (then.ranks[row.id] ?? 0) === (before.ranks[row.id] ?? 0) + 1;
          say(now.id === stood.id && got && then.gold === before.gold - price, `${window.name}: ${row.id} bought for ${price}: the purse from ${before.gold} to ${then.gold}, ${upgrades.isSingle(row.id) ? 'owned' : `rank ${then.ranks[row.id] ?? 0}`}, ${said(now)} stands`);
          lit += 1;
          bought.push({ id: row.id, price, rank: then.ranks[row.id] ?? null });
        }
        if (lit === 0) break;
      }
      return bought;
    };
    return { page, device, screen, clock, controlsNow, live, view, keep, press, go, ride, forge, buys };
  };
  /** What the page that stands said and asked for, held; then the page is closed. */
  const leave = async (what) => {
    record.faults.push(...opened.faults);
    record.outside += opened.outside.length;
    say(opened.faults.length === 0 && opened.outside.length === 0, `${window.name}: ${what} said ${opened.faults.length ? opened.faults.join('; ') : 'no fault'} and asked ${opened.outside.length} times for something outside this machine`);
    await opened.close();
    opened = null;
  };
  /** The storage of the page that stands, written as a file that --save takes. */
  const keepSave = async (h, name) => {
    const entries = await pageStorage(h.page);
    const file = `${OUT}/${name}.json`;
    writeFileSync(at(file), `${JSON.stringify(entries, null, 1)}\n`);
    record.saves.push({ file, names: Object.keys(entries).length });
    return entries;
  };

  /**
   * THE PLAYER COMES BACK: a fresh page given what a storage held, from its Title to the ride of the level to
   * win next of the first ride's land. Gives the hands on that page, the level, and the ranks the save holds;
   * null where a press of the way did not open its screen.
   */
  const comeBack = async (entries, whence) => {
    const h = await hands(entries);
    const met = await h.screen();
    const back = SEAM.routes.returning;
    say(met.id === back.screen && met.moment === back.moment, `${window.name}: a fresh page given ${whence} (${Object.keys(entries).length} names of the storage) stands on ${said(met)} (the Title of a returning player is ${back.screen}/${back.moment})`);
    await h.keep('save-met');
    if (await h.go(record.back, SEAM.lead(met), mainMenu.screens, 'the way on from the Title') === null) return null;
    if (await h.go(record.back, mainMenu.LEVEL_SELECT, worldMap.screens, 'LEVEL SELECT of Main') === null) return null;
    const map = await h.view();
    const homeCode = codeOf(home.number);
    say(map !== null && map.picked === home.number && worldMap.isOpen(map, home.number), `${window.name}: the World Map of the save stands picked on land ${map?.picked} (the first ride's is ${home.number}) with ${map === null ? 'no view' : worldMap.clearedIn(map, home.number)} of its ${home.levels.length} levels cleared`);
    const at_ = await h.go(record.back, worldMap.ENTER, landView.screens, 'ENTER of the World Map');
    if (at_ === null) return null;
    const land = at_.view;
    const wanted = land === null ? null : levelOf(land.land, land.level);
    const frontier = land === null ? null : landView.frontierOf(land);
    say(land !== null && land.land === homeCode && land.level === frontier && landView.isOpenLevel(land, land.level) && road.includes(wanted), `${window.name}: the Land view of the save stands on ${wanted} of the land ${land?.land}, the level to win next (cleared: ${(land?.cleared ?? []).join(', ') || 'none'}), and it is open`);
    if (!road.includes(wanted)) return null;
    if (await h.go(record.back, landView.START, loadout.screens, 'START of the Land view') === null) return null;
    const kit = await h.live();
    if (!say(kit.includes(loadout.RIDE_OUT), `${window.name}: the Loadout shows a live ${loadout.RIDE_OUT}${kit.includes(loadout.RIDE_OUT) ? '' : `; it shows ${kit.join(', ')}`}`)) return null;
    const stands = await h.press(loadout.RIDE_OUT, 'RIDE OUT');
    return { h, wanted, stands };
  };

  // 1. The save.
  let h = null;
  let stands = null;
  let wanted = null;
  let lost = 0;
  let ranks = null;
  let purse = null;
  let metAgain = false;
  if (typeof a.save === 'string') {
    const entries = JSON.parse(readFileSync(at(a.save), 'utf8'));
    const came = await comeBack(entries, `the save of ${a.save}`);
    if (came === null) throw new Error('the save given did not reach a ride by the screens');
    ({ h, wanted, stands } = came);
    metAgain = true;
    note(`${window.name}: the road begins at the save of ${a.save}: the level to win next is ${wanted}`);
  } else {
    h = await hands({});
    const opens = await h.screen();
    const route = SEAM.routes.first;
    say(opens.id === route.screen && opens.moment === route.moment, `${window.name}: the page that keeps its save and holds none stands on ${said(opens)} (the Title of a first ride is ${route.screen}/${route.moment})`);
    stands = await h.press(SEAM.lead(opens), 'the way on from the Title');
    wanted = road[0];
  }

  // 1 and 3. The rides, to the lord's Victory.
  let fell = null;
  for (let n = 1; ; n++) {
    const begun = await call(h.page, 'gameReplay');
    const level = begun?.start?.level ?? null;
    say((await h.clock()) !== null && level === wanted, `${window.name}: ride ${n} begins on ${level ?? 'no level'} (the road asks ${wanted}), seed ${begun?.seed ?? 'none'}, on ${said(stands)}`);
    if (level === null) throw new Error('no ride stands after the press that leads to one');
    if (ranks !== null) say(ranksWords(begun.start?.permanentRanks) === ranksWords(ranks), `${window.name}: ride ${n} begins with the ranks the Upgrades showed as bought: ${ranksWords(begun.start?.permanentRanks)}${ranksWords(begun.start?.permanentRanks) === ranksWords(ranks) ? '' : ` against ${ranksWords(ranks)}`}`);
    say(!record.rides.some((r) => r.seed === begun.seed), `${window.name}: ride ${n} has a seed no ride of this road had (${begun.seed})`);
    const startedAt = process.hrtime.bigint();
    const rode = await h.ride(level, begun.seed);
    const wallMs = Number((process.hrtime.bigint() - startedAt) / 1000000n);
    stands = rode.stands;
    const run = await call(h.page, 'run');
    const file = await call(h.page, 'gameReplay');
    const state = await call(h.page, 'gameState');
    const name = `ride-${String(n).padStart(2, '0')}-${fileWord(level)}`;
    writeFileSync(at(`${OUT}/${name}.replay.json`), `${JSON.stringify(file)}\n`);
    const won = stands.id === VICTORY;
    const row = { n, level, seed: file.seed, end: run.end, steps: run.step, hash: run.hash, screen: said(stands), won, wallMs, answers: rode.answers, ranks: file.start?.permanentRanks ?? null, lord: state?.stats?.lordKilled ?? null, replay: `${OUT}/${name}.replay.json` };
    record.rides.push(row);
    say(SEAM.screens.results.includes(stands.id), `${window.name}: ride ${n}, ${level}: ${JSON.stringify(run.end)} at step ${run.step}, ${said(stands)} stands (${Math.round(wallMs / 1000)} s of the wall)`);
    const shown = await h.keep(`${name}-results`);

    // What the gold buys.
    if (say(shown.live.includes(RESULT_UPGRADES), `${window.name}: ${said(stands)} shows a live way to Upgrades (${RESULT_UPGRADES})${shown.live.includes(RESULT_UPGRADES) ? '' : `; it shows ${shown.live.join(', ')}`}`)) {
      const from = stands;
      const forgeAt = await h.press(RESULT_UPGRADES, 'Upgrades from the results');
      const before = await h.forge();
      const banked = run.end?.bankedGold ?? null;
      if (purse !== null) say(before.gold === purse + banked, `${window.name}: after ride ${n} the Upgrades (${said(forgeAt)}) show a purse of ${before.gold}: ${purse} before the ride and ${banked} banked by it`);
      const got = await h.buys();
      const then = await h.forge();
      record.bought.push({ after: name, bought: got, goldBefore: before.gold, goldAfter: then.gold, ranks: then.ranks, singles: then.singles });
      note(`${window.name}: after ride ${n}: bought ${got.length ? got.map((g) => `${g.id} (${g.price})`).join(', ') : 'nothing'}; the purse then ${then.gold}`);
      purse = then.gold;
      ranks = then.ranks;
      const back = await h.press(appCore.BACK, 'Back from Upgrades');
      say(back.id === from.id && back.moment === from.moment, `${window.name}: Back from Upgrades returns to ${said(back)} (opened from ${said(from)})`);
      stands = back;
    }
    await keepSave(h, `save-after-${name}`);

    if (won && level === lords) { fell = { row, file }; break; }
    lost = won ? 0 : lost + 1;
    if (lost >= tries) { say(false, `${window.name}: ${level} was lost ${lost} times running with the ranks ${ranksWords(ranks)}: the road of this check ends there`); break; }
    if (won && level === savedAfter && !metAgain) {
      // 2. The save taken at the Victory the row names, and the player who comes back to it on a fresh page.
      const main = await h.press(RESULT_MAIN, 'MAIN MENU of the results');
      say(mainMenu.screens.includes(main.id), `${window.name}: MAIN MENU of the Victory of ${level} opens ${said(main)}`);
      const entries = await keepSave(h, `save-after-${fileWord(level)}`);
      await leave(`the page of the road to ${level}`);
      const came = await comeBack(entries, `what the storage held after the Victory of ${level}`);
      if (came === null) break;
      metAgain = true;
      h = came.h;
      stands = came.stands;
      wanted = road[road.indexOf(level) + 1];
      say(came.wanted === wanted, `${window.name}: the level to win next of the save is ${came.wanted}; the land's level after ${level} is ${wanted}`);
      continue;
    }
    wanted = won ? road[road.indexOf(level) + 1] : level;
    const kit = await h.press(won ? results.NEXT : RESULT_RETRY, won ? 'NEXT LEVEL' : 'RETRY');
    say(kit.id === loadout.screens[0], `${window.name}: ${won ? 'NEXT LEVEL' : 'RETRY'} of ${said(stands)} opens ${said(kit)}`);
    if (!(await h.live()).includes(loadout.RIDE_OUT)) throw new Error(`${said(kit)} shows no live ${loadout.RIDE_OUT}`);
    stands = await h.press(loadout.RIDE_OUT, 'RIDE OUT');
  }

  // 4. The lord's Victory, and the road into the land after.
  say(fell !== null, `${window.name}: the road reached the Victory of ${lords}, the lord's level, in ${record.rides.length} rides (${record.rides.filter((r) => !r.won).length} lost on the way)`);
  if (fell !== null) {
    const checked = checkFile(rules, fell.file);
    fell.row.check = { equal: checked.equal, checkpoints: checked.checkpoints, matched: checked.matched, words: differenceWords(checked) };
    say(checked.equal, `${window.name}: the recording of the ride the lord fell in, played by the rules alone: ${checked.equal ? `equal at ${checked.matched} of ${checked.checkpoints} checkpoints and the end` : differenceWords(checked)}`);
    const lord = fell.row.lord;
    say(lord !== null && lord.opensLand === after.number && mountWon.WON.includes(lord.mount), `${window.name}: the ride's state names the lord fallen: ${JSON.stringify(lord)} (the land after is ${after.number})`);
    const lit = await h.live();
    say(lit.includes(results.CONTINUE) && !lit.includes(results.NEXT), `${window.name}: the lord's Victory shows a live ${results.CONTINUE} and no live ${results.NEXT}; it shows ${lit.join(', ')}`);
    const code = codeOf(after.number);
    const walk = async () => {
      const mount = await h.go(record.on, results.CONTINUE, mountWon.screens, 'CONTINUE of the lord\'s Victory');
      if (mount === null) return false;
      say(mount.view?.mount === lord?.mount, `${window.name}: the mount won shown is ${mount.view?.mount} (the lord's is ${lord?.mount})`);
      const map = await h.go(record.on, mountWon.CONTINUE, worldMap.screens, 'CONTINUE of the mount won');
      if (map === null) return false;
      if (map.view === null) return say(false, `${window.name}: the World Map gives no view at the page's own door`);
      say(map.view.lifting === after.number && worldMap.isOpen(map.view, after.number) && worldMap.clearedIn(map.view, home.number) === home.levels.length, `${window.name}: the World Map says the fog lifts over land ${map.view?.lifting} (the land after is ${after.number}), which is ${worldMap.isOpen(map.view, after.number) ? 'open' : 'SHUT'}; ${worldMap.clearedIn(map.view, home.number)} of ${home.levels.length} levels of land ${home.number} cleared`);
      const picked = await h.go(record.on, worldMap.landControl(code), worldMap.screens, 'the plaque of the land after');
      if (picked === null) return false;
      say(picked.view?.picked === after.number, `${window.name}: the plaque picks land ${picked.view?.picked} (asked: ${after.number})`);
      const land = await h.go(record.on, worldMap.ENTER, landView.screens, 'ENTER of the World Map on the land after');
      if (land === null) return false;
      const shown = land.view === null ? null : levelOf(land.view.land, land.view.level);
      say(land.view !== null && land.view.land === code && shown === after.levels[0] && landView.isOpenLevel(land.view, land.view.level), `${window.name}: the Land view stands on ${shown} of the land ${land.view?.land} (the first level of the land after is ${after.levels[0]}), and it is ${land.view !== null && landView.isOpenLevel(land.view, land.view.level) ? 'open' : 'SHUT'}`);
      if (await h.go(record.on, landView.START, loadout.screens, 'START of the Land view of the land after') === null) return false;
      const kit = await h.live();
      if (!say(kit.includes(loadout.RIDE_OUT), `${window.name}: the Loadout of ${after.levels[0]} shows a live ${loadout.RIDE_OUT}${kit.includes(loadout.RIDE_OUT) ? '' : `; it shows ${kit.join(', ')}`}`)) return false;
      stands = await h.press(loadout.RIDE_OUT, 'RIDE OUT into the land after');
      return true;
    };
    if (await walk()) {
      const begun = await call(h.page, 'gameReplay');
      const before = await h.clock();
      say(before !== null && begun?.start?.level === after.levels[0], `${window.name}: RIDE OUT begins a ride of ${begun?.start?.level ?? 'no level'} (the first level of the land after is ${after.levels[0]}), seed ${begun?.seed ?? 'none'}, on ${said(stands)}`);
      if (before !== null && begun) {
        say(!record.rides.some((r) => r.seed === begun.seed), `${window.name}: the ride into the land after has a seed no ride of this road had (${begun.seed})`);
        say(ranksWords(begun.start?.permanentRanks) === ranksWords(ranks), `${window.name}: it begins with the ranks last bought: ${ranksWords(begun.start?.permanentRanks)}${ranksWords(begun.start?.permanentRanks) === ranksWords(ranks) ? '' : ` against ${ranksWords(ranks)}`}`);
        // The page takes the ride's steps: one call of the loop for as many as the rider is asked for at once, the knight steered nowhere.
        await call(h.page, 'advance', CHUNK);
        const then = await h.clock();
        const now = await h.screen();
        const run = await call(h.page, 'run');
        // What stands then is the ride's own: its field, or a hand the ride itself opened in those steps (the trial of
        // Dec 10 met a level's hand of cards there); a results screen there would be an end.
        say(then !== null && then.step > before.step && run.end === null && !SEAM.screens.results.includes(now.id), `${window.name}: the ride of ${begun.start.level} takes its steps: from step ${before.step} to ${then?.step}, no end and no results; ${said(now)} stands`);
        const row = await h.keep(`begun-${fileWord(begun.start.level)}`);
        record.begun = { level: begun.start.level, seed: begun.seed, ranks: begun.start.permanentRanks ?? null, steps: then?.step ?? null, screen: said(now), still: row.still };
        await keepSave(h, `save-in-${fileWord(begun.start.level)}`);
      }
    }
  }
  if (opened !== null) await leave('the last page of the road');
} catch (e) {
  bad += 1;
  record.faults.push(String(e.message ?? e).split('\n')[0]);
  console.log(`road-land2 page-check: FAIL  ${String(e.message ?? e).split('\n')[0]}`);
} finally {
  await launched.browser.close();
  await site.close();
}
writeFileSync(at(`${OUT}/road-land2.json`), `${JSON.stringify(record, null, 1)}\n`);
console.log(`road-land2 page-check: the record is ${OUT}/road-land2.json (${record.rides.length} rides, ${stills} stills, ${record.saves.length} saves)`);
console.log(`road-land2 page-check: ${bad === 0 ? 'ALL PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
