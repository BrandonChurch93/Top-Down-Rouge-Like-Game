// node tests/app/menu-turn-page-check.mjs [window=<name>] [case=<outfitter|panel>] [stills=<folder>]      (after `npm run build`)
// A PHONE TURNED ON A MENU, ON THE BUILT PAGE: THE MENU STANDS AFTER THE TURN (the keeper's row O3254, floor
// reader 7's finds; the lead's sa111 (1): "no turn of the phone on any screen or state may end in a throw ...
// on a built page ... turn the phone in those two places and send me the stills, before and after").
//
// THE RULE. game-plan/rulings/LR515.md l.21 (h): "nothing lost on an open hand or prompt: an open page is laid
// again in the new family at the same moment and focus."
//
// WHY A PAGE AND NO FILE OF VITEST: the throw is the page's (src/app/game.ts `refresh`: the core names a moment
// and the page asks the window's family for its layout); under Node tests/app/menu-turned-has-a-layout.test.ts
// and its neighbours hold the core's half.
//
// HOW THE PAGE IS OPENED: as its device opens it (tests/app/true-window.mjs: the family's own points, px a point
// and touch), by the clock (`?mode=live`), following its own size. THE TURN is the browser's window made as wide
// as it was high and as high as it was wide: the page hears `resize` and lays itself (no door of a tool).
//
// THE TWO PLACES, each from each phone:
//   outfitter: the returning Title, Main, Level Select, Enter, Start, the Loadout's Outfitter; the first look
//              whose press changes the screen's moment (a look under a lord who stands is composed in a file of
//              its own; which looks are such is the binder's, not typed here);
//   panel:     a ride ridden to the field, paused, saved and left; Main's Resume card; the first tile of the
//              panel that takes a press, where this family's panel has one (its name opens there; where it has
//              none the panel itself is turned).
// WHAT IS HELD of each: before the turn the place stands; AFTER THE TURN and AFTER THE TURN BACK the same screen
// stands, the page is not halted, it tells controls, and it threw nothing.
// stills=<folder>: a picture of the page is written before the turn, after it and after the turn back
// (<window>-<case>-<before|turned|back>.jpg). No still is committed.
// The patience below is this check's own; no number of the game is typed.
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { liveScreens } from '../doorways/live-screens.mjs';
import { trueWindow } from './true-window.mjs';

const NAME = 'menu-turn-page-check';
const arg = (name) => process.argv.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1) ?? null;
const wantWindow = arg('window');
const wantCase = arg('case');
const stills = arg('stills');
if (!existsSync(at('dist', 'index.html'))) { console.log(`${NAME}: no built site: run npm run build first`); process.exit(1); }
if (stills !== null) mkdirSync(stills, { recursive: true });

/** The windows of the showcase a hand turns: touched, and one glass with another (the one's width the other's height). */
const all = Object.entries(config().windows).filter(([, w]) => typeof w === 'object');
const TURNED = all.filter(([name, w]) => all.some(([other, o]) => other !== name && o.width === w.height && o.height === w.width) && trueWindow(name).context.hasTouch)
  .map(([name]) => name).filter((name) => wantWindow === null || name === wantWindow);

/** The roads of a player, by the controls' own names (src/ui/binders: title, main_menu, world_map, land_view, loadout, pause). */
const TO_LOADOUT = ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start'];
const OUTFITTER = 'menu.loadout.outfitter', RIDE_OUT = 'menu.loadout.ride_out';
const LOOK = 'menu.outfitter.look.', TAB = 'menu.outfitter.tab_';
const PAUSE = 'pause', LEAVE = 'run.pause.leave', SAVE_AND_LEAVE = 'run.pause.leave_save_btn', RESUME_CARD = 'resume_card';
const LIVE = liveScreens();
const TILE = /^tile_(weapons|relics)_tile_\d+_\w+$/;
const CASES = ['outfitter', 'panel'].filter((c) => wantCase === null || c === wantCase);
/** The check's own patience. */
const OPEN_MS = 60000;
const REST_MS = 1500;
/** A still's own fineness as a JPEG (the picture's, no number of the game). */
const STILL_QUALITY = 90;

const site = await serveDist();
const { browser, drawing } = await launch({});
console.log(`${NAME}: drawing with ${drawing}`);
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

for (const name of TURNED) for (const which of CASES) {
  const tag = `${name}: ${which}`;
  const opens = trueWindow(name).context;
  const context = await browser.newContext(opens);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
  const run = (fn, a) => page.evaluate(fn, a).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
  await page.goto(`${site.url}?mode=live`);

  const opened = await run(async ([which, road, ids, tileSource, ms]) => {
    await window.showcase.ready;
    const g = window.game;
    const tile = new RegExp(tileSource);
    const t0 = performance.now();
    const live = (id) => g.controls().some((c) => c.id === id && c.enabled && !c.unseen);
    const trail = [];
    const mark = () => { const now = `${g.screen().id}/${g.screen().moment}`; if (trail[trail.length - 1] !== now) trail.push(now); };
    const wait = async (is) => { while (!is() && performance.now() - t0 < ms) { mark(); await new Promise((r) => setTimeout(r, 50)); await g.draw(); } mark(); return is(); };
    const press = async (id) => { if (!(await wait(() => live(id)))) return false; g.pressControl(id); await g.draw(); return true; };
    g.openScreen('title', 'returning_main');
    await g.draw();
    for (const id of road) if (!(await press(id))) return { stuck: id, screen: g.screen() };
    if (which === 'outfitter') {
      if (!(await press(ids.outfitter))) return { stuck: ids.outfitter, screen: g.screen() };
      if (!(await wait(() => g.controls().some((c) => c.id.startsWith(ids.look))))) return { stuck: 'a look', screen: g.screen() };
      const plain = g.screen().moment;
      const tabs = g.controls().filter((c) => c.id.startsWith(ids.tab)).map((c) => c.id);
      for (const tab of [null, ...tabs]) {
        if (tab !== null) { if (!live(tab)) continue; g.pressControl(tab); await g.draw(); await new Promise((r) => setTimeout(r, 200)); await g.draw(); }
        const before = g.screen().moment;
        for (const look of g.controls().filter((c) => c.id.startsWith(ids.look) && c.enabled && !c.unseen).map((c) => c.id)) {
          g.pressControl(look);
          await g.draw();
          if (g.screen().moment !== before && g.screen().moment !== plain) return { screen: g.screen(), picked: look, tab, family: g.layout().family };
        }
      }
      return { stuck: 'a look whose press changes the moment', screen: g.screen() };
    }
    // The panel: a ride, paused, saved and left; Main's card; a tile.
    if (!(await press(ids.rideOut))) return { stuck: ids.rideOut, screen: g.screen() };
    // The ride is on where a screen of live play stands; where the page has paused it by itself (a window out
    // of focus pauses) the Pause already stands and is not asked twice.
    if (!(await wait(() => g.state() !== null && (ids.live.includes(g.screen().id) || live(ids.leave))))) return { stuck: 'the field', screen: g.screen(), trail };
    for (const id of [ids.pause, ids.leave, ids.saveAndLeave]) {
      if (id === ids.pause && live(ids.leave)) continue;
      if (!(await press(id))) return { stuck: id, screen: g.screen(), trail };
    }
    const main = g.screen().id;
    if (!(await press(ids.card))) return { stuck: ids.card, screen: g.screen(), trail };
    if (!(await wait(() => g.screen().id !== main && g.controls().length > 0))) return { stuck: 'the panel', screen: g.screen(), trail };
    const panel = g.screen();
    const first = g.controls().find((c) => tile.test(c.id) && c.enabled && !c.unseen);
    if (first !== undefined) { g.pressControl(first.id); await g.draw(); }
    return { screen: g.screen(), panel, picked: first?.id ?? null, family: g.layout().family };
  }, [which, TO_LOADOUT, { outfitter: OUTFITTER, look: LOOK, tab: TAB, rideOut: RIDE_OUT, pause: PAUSE, leave: LEAVE, saveAndLeave: SAVE_AND_LEAVE, card: RESUME_CARD, live: LIVE }, TILE.source, OPEN_MS]);
  const stands = !opened.fault && opened.stuck === undefined && opened.family === trueWindow(name).family && faults.length === 0;
  say(stands, `${tag}: the place stands before the turn, in the window's own family: ${JSON.stringify(opened).slice(0, 400)}`);
  if (!stands) { await context.close(); continue; }

  const read = async () => {
    await page.waitForTimeout(REST_MS);
    return run(async () => {
      const g = window.game;
      await g.draw().catch(() => undefined);
      return { screen: g.screen().id, moment: g.screen().moment, family: g.layout().family, halted: g.core.halted(), told: g.controls().length };
    });
  };
  const still = async (word) => { if (stills !== null) await page.screenshot({ path: join(stills, `${name}-${which}-${word}.jpg`), type: 'jpeg', quality: STILL_QUALITY }); };
  const before = await read();
  await still('before');
  const size = opens.viewport;
  await page.setViewportSize({ width: size.height, height: size.width });
  const turned = await read();
  await still('turned');
  await page.setViewportSize({ width: size.width, height: size.height });
  const back = await read();
  await still('back');

  const holds = (now) => !now.fault && now.screen === before.screen && now.halted === false && now.told > 0;
  say(turned.family !== undefined && turned.family !== before.family, `${tag}: the turn gives the window another family: ${JSON.stringify({ before: before.family, turned: turned.family })}`);
  say(holds(turned), `${tag}: AFTER THE TURN the same screen stands, not halted, with controls: ${JSON.stringify({ before, turned })}`);
  say(holds(back) && back.family === before.family, `${tag}: AFTER THE TURN BACK the same screen stands, not halted, with controls: ${JSON.stringify(back)}`);
  say(faults.length === 0, `${tag}: the page threw nothing: ${JSON.stringify(faults).slice(0, 400)}`);
  await context.close();
}
say(TURNED.length > 0 || wantWindow !== null, `the showcase holds a window that turns: ${JSON.stringify(TURNED)}`);
await browser.close();
await site.close();
console.log(`${NAME}: ${bad === 0 ? 'ALL PASS' : 'FAIL'}  ${bad} of the lines above failed`);
process.exit(bad === 0 ? 0 : 1);
