// node tests/app/page-check.mjs [stills] [bound] [only=<screen or screen/moment> | only=live | only=devices | only=stick | only=locks | only=save | only=fresh | only=bar | only=menus | only=map | only=teach | only=fights [window=<name>] | only=landrule [window=<name>] | only=mouse | only=face | only=gap | only=refused | only=list | only=fault | only=review | only=turn | only=net | only=parts | only=cut]
// The app's own headless check: the built page, with the game in the driven drive, opens at the three windows
// (and the sideways phone), shows every screen moment it has a layout for, and reaches a hand from the Title by
// the screens. With `stills` it keeps a still of every screen at every window under out/work/screens/.
// With `bound` each moment is also opened as the road shows it (window.game.openLive: its binder's content laid
// over the file, its controls live), with a still named `...--bound`: a binder's work, not the file as composed.
// It reads the game through window.game (src/contracts/game.ts) and nothing inner.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { decodePng } from '../../tools/lib/png.mjs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { STALL_WATCH, stallsHeld, stallsSum } from './stall-watch.mjs';
import { trueWindow } from './true-window.mjs';

const stills = process.argv.includes('stills');
const boundToo = process.argv.includes('bound');
const only = process.argv.find((a) => a.startsWith('only='))?.slice('only='.length) ?? null;
const windows = Object.entries(config().windows).filter(([, w]) => typeof w === 'object');
ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`page-check: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
// THE STALLS OF THE PAGES THAT RIDE BY THE CLOCK (tests/app/stall-watch.mjs; row O2009 (3a)): every context of
// this check carries the watch, put in before the page's own code and before a part's own scripts, and each
// page of the live drive says its stalls where its context is closed; the lines stand before the last line.
// A page loaded again in a part (the fault's plate, a visit begun anew) hands the counts of the document that
// goes to the check as it goes (`__stallsKeep`), and the page's line is the sum of its documents.
// A page of the driven drive rides by no clock and says nothing. The parts' own small looks ask their pictures
// of the page's `requestAnimationFrame` and are counted with the page's own code: a few lines a picture.
const LIVE_DRIVE = 'mode=live';
const stallLines = [];
const openContext = browser.newContext.bind(browser);
browser.newContext = async (options) => {
  const context = await openContext(options);
  /** The counts of the documents that went, by the page and by the document's own stamp (a document tells once or more; the last telling stands). */
  const went = new Map();
  await context.exposeBinding('__stallsKeep', ({ page }, text) => {
    const { doc, told } = JSON.parse(text);
    if (!went.has(page)) went.set(page, new Map());
    went.get(page).set(doc, told);
  });
  await context.addInitScript(STALL_WATCH);
  const close = context.close.bind(context);
  context.close = async () => {
    for (const page of context.pages()) {
      let address = '';
      try { address = page.url(); } catch { address = ''; }
      if (!address.includes(LIVE_DRIVE)) continue;
      const name = `the page ${stallLines.length + 1} by the clock, ${address.slice(address.indexOf('?'))}`;
      // A page that no longer answers (ended by its part, or its loop stopped on purpose) is named, not judged.
      const told = await page.evaluate(() => (window.__stalls ? { doc: performance.timeOrigin, told: window.__stalls } : null)).then((t) => ({ t }), (e) => ({ gone: String(e.message ?? e).split('\n')[0].slice(0, 120) }));
      const docs = went.get(page) ?? new Map();
      if (told.gone === undefined && told.t !== null) docs.set(told.t.doc, told.t.told);
      if (told.gone !== undefined && docs.size === 0) stallLines.push(`page-check: STALLS  ${name}: the page no longer answered (${told.gone})`);
      else stallsHeld(say, stallLines, 'page-check', `${name}${docs.size > 1 ? `, ${docs.size} documents` : ''}`, told.gone === undefined && told.t === null ? null : stallsSum([...docs.values()]));
    }
    return close();
  };
  return context;
};
const out = at('out', 'work', 'screens');
/** The two settings of the danger marks, by the plan's names (game-plan/GAME-PLAN-settings.md, the master table). */
const MARK_SETTINGS = ['danger_mark_palette', 'highlight_enemy_attacks'];
// The packs of the painted world the built site holds (a folder of dist/assets with a pack.json); none: stand-ins.
const packsAt = at('dist', 'assets');
const packs = existsSync(packsAt) ? readdirSync(packsAt).filter((d) => existsSync(`${packsAt}/${d}/pack.json`)) : [];
if (stills) mkdirSync(out, { recursive: true });

/**
 * THE LIVE PAGE'S WINDOW (row O2088). The live page reads no window's name from its address (src/app/mode.ts:
 * "Never read in `live`"): it lays the window the browser gives it. The live parts here open A COMPUTER'S
 * WINDOW smaller than the judged one, so the page lays the computer's family under a scale, and they prove
 * nothing of the iPad or of a phone. PICK (row O2088; the plan names no window for a live check): the smaller
 * window is kept, since it proves the pointer and the layout under a scale; the judged windows as their
 * devices open them are tests/app/hand-page-check.mjs, title-chunk-check.mjs, hand-show-check.mjs,
 * pointer-ride-check.mjs and way-back-check.mjs. The line says the family and the scale the page lays.
 */
async function liveLays(page, tag) {
  const laid = await page.evaluate(() => { const l = window.game.layout(); return { family: l.family, scale: l.scale, width: window.innerWidth, height: window.innerHeight }; }).catch(() => null);
  const family = trueWindow(windows[0][0]).family;
  say(laid !== null && laid.family === family, `${tag}: the live page lays the family of a computer's window, ${family}, in a window of the browser's own (${JSON.stringify(laid)})`);
}

/**
 * A PAUSE THE PAGE LAYS ON ITSELF IS RESUMED, AND COUNTED, in the parts that ride by the page's own clock and
 * wait for the rules to go on (menus, mouse, face). A picture drawn in software may pass the plan's stall line
 * (game-plan/BALANCE-feel.md l.412) and the page then pauses the ride itself (src/app/core.ts,
 * RunFacts.selfPause); under that Pause the rules take no step. MEASURED Dec 8, 2026, 8:19 PM MT, in the whole
 * check on 47049215: in `menus` the page paused itself at tick 40 on a picture of 517 ms (its own code 38 ms),
 * the knight never fell and four lines went red. The watch is put in the page before its own code; at every
 * picture it resumes a Pause that is the page's own and no other (a Pause the player or the check pressed has
 * no selfPause and is not touched), as tests/app/hand-page-check.mjs does. The stalls themselves are still
 * counted and judged by tests/app/stall-watch.mjs: a Pause on a picture of the page's own making stays red.
 */
const OWN_PAUSE_WATCH = `(() => {
  window.__ownResumed = 0;
  const raf = (fn) => (window.__watchRaf ?? requestAnimationFrame)(fn);
  const look = () => {
    try {
      const g = window.game;
      if (g && g.state && g.state() !== null && g.screen().id === 'pause' && (g.core.ui().selfPause ?? null) !== null && g.pressControl('run.pause.resume')) window.__ownResumed += 1;
    } catch { /* the page is not up yet */ }
    raf(look);
  };
  raf(look);
})()`;
/** The line that says how often the watch resumed the page's own Pause in a part. */
async function ownResumed(page, tag) {
  const times = await page.evaluate(() => window.__ownResumed ?? null).catch(() => null);
  console.log(`page-check: NOTE  ${tag}: the page paused itself on a stalled picture and was resumed by the check ${times} times (software drawing)`);
}

async function still(page, name) {
  if (!stills) return;
  const url = await page.evaluate(async () => { await window.game.draw(); return document.getElementById('stage').toDataURL('image/png'); });
  writeFileSync(`${out}/${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
}

try {
  for (const [name, size] of only === 'devices' || only === 'stick' || only === 'locks' || only === 'save' || only === 'fresh' || only === 'bar' || only === 'menus' || only === 'map' || only === 'teach' || only === 'fights' || only === 'refused' || only === 'list' || only === 'fault' || only === 'review' || only === 'turn' || only === 'net' || only === 'taps' || only === 'press' || only === 'taken' || only === 'parts' || only === 'cut' || only === 'gap' ? [] : windows) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    // What the page loads: every answer of the server, its status and its bytes (the server here sends plain bytes, not packed).
    const loads = [];
    page.on('response', (res) => { loads.push(res.body().then((b) => ({ url: res.url().replace(site.url, ''), status: res.status(), bytes: b.length }), () => ({ url: res.url().replace(site.url, ''), status: res.status(), bytes: 0 }))); });
    await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
    const opened = await page.evaluate(async () => {
      try { await window.showcase.ready; } catch (e) { return { fault: String(e.message ?? e) }; }
      return { screen: window.game.screen(), layout: window.game.layout(), controls: window.game.controls().length, world: window.game.world() };
    });
    say(!opened.fault && opened.screen.id === 'title' && opened.layout.widthPx === size.width && opened.layout.heightPx === size.height && opened.controls > 0,
      `${name}: opens on ${JSON.stringify(opened).slice(0, 260)}`);
    // THE FAMILY OF THE WINDOW NAMED (row O2088). The driven page lays a named window as its reference shape
    // (src/ui/window-rule.ts, referenceWindow), whatever the browser's own window is: so each of the judged
    // windows is laid in its own family here, and the line says so (tests/app/true-window.mjs names the family).
    say(!opened.fault && opened.layout.family === trueWindow(name).family, `${name}: the driven page lays the family of the window, ${trueWindow(name).family} (it lays ${opened.fault ? null : opened.layout.family})`);
    // WORLD BOOT (kit/REQUESTS.md R8): at boot no land is entered, the scene has been told a graphics quality, no load failed.
    say(!opened.fault && opened.world.level === null && typeof opened.world.quality === 'string' && typeof opened.world.flashing === 'string' && opened.world.faults.length === 0, `${name}: the painted world at boot: ${JSON.stringify(opened.world)}`);
    const loaded = await Promise.all(loads.splice(0));
    const missing = loaded.filter((l) => l.status >= 400);
    say(missing.length === 0, `${name}: the Title loads ${loaded.length} files, ${loaded.reduce((sum, l) => sum + l.bytes, 0)} bytes, none refused${missing.length ? ': ' + missing.map((l) => `${l.status} ${l.url}`).join(', ') : ''}`);
    if (stills) console.log(`page-check: NOTE  ${name}: the Title's files: ${loaded.map((l) => `${l.url.split('/').pop()} ${l.bytes}`).join(', ').slice(0, 900)}`);
    if (opened.fault) { await context.close(); continue; }

    // Every screen moment that has a layout, at this window, with the fixed state of its moment.
    const moments = await page.evaluate(() => window.game.moments());
    let shown = 0;
    for (const m of moments) {
      if (only !== null && !m.startsWith(only)) continue;
      const [id, moment] = m.split('/');
      const r = await page.evaluate(async ([i, mo]) => {
        try { window.game.openScreen(i, mo); await window.game.draw(); return { screen: window.game.screen(), controls: window.game.controls().length }; } catch (e) { return { fault: String(e.message ?? e) }; }
      }, [id, moment]);
      if (r.fault || r.screen.id !== id || r.screen.moment !== moment) say(false, `${name}: ${m}: ${JSON.stringify(r).slice(0, 200)}`); else shown += 1;
      await still(page, `${name}--${id}--${moment}`);
      if (!boundToo) continue;
      const b = await page.evaluate(async ([i, mo]) => {
        try { window.game.openLive(i, mo); await window.game.draw(); return { screen: window.game.screen(), controls: window.game.controls().length }; } catch (e) { return { fault: String(e.message ?? e) }; }
      }, [id, moment]);
      if (b.fault || b.screen.id !== id) say(false, `${name}: ${m} bound: ${JSON.stringify(b).slice(0, 200)}`);
      await still(page, `${name}--${id}--${moment}--bound`);
    }
    // A screen composed for some windows only (remap_keys: the computer and the iPad) has no moment here: a NOTE.
    if (only !== null && only !== 'live' && !moments.some((m) => m.startsWith(only))) console.log(`page-check: NOTE  ${name}: no layout of ${only} for this window`);
    else say(shown > 0 || only === 'live', `${name}: ${shown} screen moments shown by id and moment`);

    // From the Title of a first launch to a hand, by the screens, on what the registry holds.
    const hand = await page.evaluate(async () => {
      const g = window.game;
      g.openScreen('title', 'first_ride');
      await g.draw();
      const ride = g.controls().find((c) => c.id === 'menu.title.ride');
      if (!ride || !ride.enabled) return { fault: 'The Title has no Ride that takes a press.' };
      g.pressControl('menu.title.ride');
      if (g.state() === null) return { fault: 'Ride started no run.' };
      const limit = g.handLimitSteps();
      let steps = 0;
      while (g.screen().id !== 'level_up' && steps < limit) { g.advance(60); steps += 60; }
      await g.draw();
      return { screen: g.screen(), steps, cards: g.controls().filter((c) => c.id.startsWith('card:')).length, hash: g.stateHash(), standIns: g.standIns().screens.map((s) => s.id), world: g.world(), level: g.state().meta.start.level };
    });
    say(!hand.fault && hand.screen.id === 'level_up' && hand.cards > 0, `${name}: Title, Ride, a hand: ${JSON.stringify(hand).slice(0, 300)}`);
    // The option Graphics quality changed in the live page: the scene is told each new word at the next drawing, and the first one again.
    const told = await page.evaluate(async () => {
      const g = window.game;
      const first = g.world().quality;
      const seen = [];
      for (const word of [...g.graphicsQualities().filter((w) => w !== first), first]) { g.setGraphicsQuality(word); await g.draw(); seen.push([word, g.world().quality]); }
      return { first, seen };
    });
    say(told.seen.length > 1 && told.seen.every(([asked, got]) => asked === got) && told.seen.at(-1)[1] === told.first, `${name}: the scene is told each change of the graphics quality: ${JSON.stringify(told)}`);
    // The setting Flashing changed in the live page: the level's scene takes each word at the next drawing, and the first one again.
    const flash = await page.evaluate(async () => {
      const g = window.game;
      const first = g.world().flashing;
      const seen = [];
      const all = g.flashings();
      // While Reduce Motion is active the first choice is told as the middle one (src/app/core.ts, flashingWord).
      const want = (word) => (g.reduceMotion() && word === all[0] ? all[1] : word);
      for (const word of [...all.filter((w) => w !== first), first]) { g.setFlashing(word); await g.draw(); seen.push([want(word), g.world().flashing]); }
      return { first, calm: g.reduceMotion(), seen };
    });
    say(flash.seen.length > 1 && flash.seen.every(([asked, got]) => asked === got) && flash.seen.at(-1)[1] === flash.first, `${name}: the scene is told each change of the flashing: ${JSON.stringify(flash)}`);
    // The setting Guide arrows changed in the live page: the level's own scene has the part (setGuideArrows) and
    // takes each word at the next drawing and the first again. STRICT (row O920, gap (a), the elites builder's
    // reading of Dec 10, 2026, 2:05 AM MT): a scene with no such part passes no more.
    const arrows = await page.evaluate(async () => {
      const g = window.game;
      const first = g.guideArrows();
      await g.draw();
      const atBoot = g.world().guideArrows;
      const seen = [];
      for (const on of [!first, first]) { g.setGuideArrows(on); await g.draw(); seen.push([on, g.world().guideArrows]); }
      return { first, atBoot, seen };
    });
    const arrowsTold = arrows.atBoot === arrows.first && arrows.seen.every(([asked, got]) => asked === got);
    say(arrowsTold, `${name}: the scene is told each change of the Guide arrows: ${JSON.stringify(arrows)}`);
    // THE FIVE DISPLAY DOORS (src/app/display-doors.ts; the lead's order of Dec 5, 2026, 11:56 PM MT): Damage
    // numbers, Screen shake, Effect brightness, Blood and the Health bar under the mount, each set as the Settings
    // set it (the store's own way) to every value its row can take and to its first again: a scene that has the
    // door has taken each at the next drawing; a door the scene does not have is told nothing (null) and said OWED.
    const doors = await page.evaluate(async () => {
      const g = window.game;
      await g.draw();
      const rows = [];
      for (const door of g.displayDoors()) {
        const first = g.core.store.setting(door.setting);
        const seen = [];
        for (const value of [...door.values.filter((v) => v !== first), first]) {
          g.core.store.setSetting(door.setting, value);
          await g.draw();
          const now = g.displayDoors().find((d) => d.setting === door.setting);
          seen.push([value, now.stored, now.told]);
        }
        rows.push({ setting: door.setting, member: door.member, atBoot: door.told, stored: door.stored, values: door.values.length, seen });
      }
      return rows;
    });
    say(doors.length > 0 && doors.every((d) => d.values > 1 && d.seen.length === d.values), `${name}: the five display doors and the two of the danger marks, each with a row of more values than one: ${JSON.stringify(doors.map((d) => [d.setting, d.member, d.values]))}`);
    // THE TWO OF THE DANGER MARKS (the lead's row of Dec 7, 2026, 12:28 AM MT: "the players danger_mark_palette and
    // highlight_enemy_attacks reach no door to the scene"): they are among the doors, and the level's own scene,
    // which has both members, took the stored word of each before the first picture.
    const marks = MARK_SETTINGS.map((setting) => doors.find((d) => d.setting === setting) ?? null);
    say(marks.every((d) => d !== null && d.atBoot !== null && d.atBoot === d.stored), `${name}: the scene took the player's ${MARK_SETTINGS.join(' and ')} at boot: ${JSON.stringify(marks.map((d) => d && [d.setting, d.member, d.atBoot, d.stored]))}`);
    for (const door of doors) {
      const told = door.atBoot === door.stored && door.seen.every(([, stored, got]) => got === stored) && new Set(door.seen.map(([, , got]) => got)).size === door.seen.length;
      const bare = door.atBoot === null && door.seen.every(([, , got]) => got === null);
      say(told || bare, `${name}: the scene is told each change of ${door.setting} (${door.member})${bare ? ' (OWED: this scene has no such door yet, nothing told)' : ''}: ${JSON.stringify(door)}`);
    }
    // THE SCREEN SHAKE BY THE GAME'S OWN CALL (the capture's builder's ask of Dec 10, 2026, 2:00 AM MT, a want of
    // the floors' builder: a stills maker draws a ride with the shake off): `setScreenShake(pct)` on the app's Game
    // writes the setting as a player's row does, so the store holds each value its row can take and the scene has
    // taken it at the next drawing (a scene with no such door is told nothing, as the display doors' line above says).
    const shake = await page.evaluate(async () => {
      const g = window.game;
      if (typeof g.setScreenShake !== 'function') return null;
      const door = g.displayDoors().find((d) => d.member === 'setScreenShake');
      const first = g.core.store.setting(door.setting);
      const seen = [];
      for (const value of [...door.values.filter((v) => v !== first), first]) {
        g.setScreenShake(value);
        await g.draw();
        seen.push([value, g.core.store.setting(door.setting), g.displayDoors().find((d) => d.setting === door.setting).told]);
      }
      return { first, seen };
    });
    say(shake !== null && shake.seen.length > 1 && shake.seen.at(-1)[1] === shake.first && shake.seen.every(([value, stored, told]) => stored === value && (told === value || told === null)), `${name}: the Game's own call sets the screen shake as a player's row does, each value of its row and the first again: ${JSON.stringify(shake)}`);
    // THE EDGE CUES OF THE FRAME LAST LAID (row O920; the door the elites builder's tests/app/cued-page-check.mjs
    // reads): the bodies the scene cues as the app read them for that frame, and the names of the gold markers
    // the app laid at the border for it. The door stands and answers two lists; what they hold is his check's.
    const cues = await page.evaluate(async () => { const g = window.game; if (typeof g.edgeCues !== 'function') return null; await g.draw(); return g.edgeCues(); });
    say(cues !== null && Array.isArray(cues.cued) && Array.isArray(cues.markers), `${name}: the door of the edge cues answers the scene's cued bodies and the gold markers laid: ${JSON.stringify(cues)}`);
    // The level's land was entered before its scene was drawn; with no pack on disk it answers false and the scene shows its stand-ins.
    say(!hand.fault && hand.world.level === hand.level && hand.world.entering === false && hand.world.faults.length === 0 && (hand.world.painted || packs.length === 0), `${name}: the painted world in the run: ${JSON.stringify(hand.world)}; packs of the built site [${packs.join(', ')}]`);
    await still(page, `${name}--live--hand`);

    // The run's own screens, bound to the run (stills only): the HUD after a pick, Pause on both tabs, the
    // Leave prompt, End the run, Defeat; then Retry, the field a while in, and that run to its results.
    if (stills && (only === null || only === 'live')) {
      const walk = [
        ['hud', async (g) => { g.advance(60); g.pressControl('card:0'); g.advance(2); }],
        ['pause_build', async (g) => { g.pressControl('pause'); g.advance(2); }],
        ['pause_stats', async (g) => { g.pressControl('run.pause.tab_stats'); }],
        ['leave_prompt', async (g) => { g.pressControl('run.pause.leave'); g.advance(2); }],
        ['end_run_confirm', async (g) => { g.pressControl('run.pause.leave_end_btn'); g.advance(2); }],
        // THE STILL OF DEFEAT IS OF A REAL DEATH (the lead's ruling of Dec 9, 2026, 3:57 AM MT, (B) (v); End the run
        // goes to the Main menu by the plan, game-plan/exact-rules l.113): the confirm is left and the Pause
        // resumed (under it no hit lands), the last of the rider's health goes with no revive left by this
        // check's hand, as tests/app/helpers.ts `toDefeat` has it under Node, and the ride is stepped past the
        // death moment until Defeat stands.
        ['defeat', async (g) => {
          const limit = g.handLimitSteps();
          for (let n = 0; g.state().run.pause !== null && n < limit; n++) { g.pressControl(g.controls().some((c) => c.id === 'run.pause.leave_cancel' && c.enabled) ? 'run.pause.leave_cancel' : 'run.pause.resume'); g.advance(1); }
          const state = g.state();
          state.rider.reviveLeft = 0;
          state.rider.hp = 0;
          for (let n = 0; g.screen().id !== 'defeat' && n < limit; n++) g.advance(1);
        }],
        // Retry (the same level's Loadout, then RIDE OUT), then the field as it stands a while in (the scene of the level under the HUD).
        ['field', async (g) => { g.pressControl('run.result.retry'); if (g.screen().id === 'loadout') g.pressControl('menu.loadout.ride_out'); for (let s = 0; s < 20 && g.screen().id !== 'level_up'; s++) g.advance(60); if (g.screen().id === 'level_up') { g.pressControl('card:0'); g.advance(2); } g.advance(600); if (g.screen().id === 'level_up') { g.pressControl('card:0'); g.advance(30); } }],
        // The same run ridden to its end by this check's plain hand (it picks the first card and does not steer): the results of the route it ends by.
        ['results', async (g) => {
          const ended = () => g.screen().id === 'victory' || g.screen().id === 'defeat';
          for (let s = 0; s < 4000 && !ended(); s++) {
            const id = g.screen().id;
            if (id === 'level_up') { g.pressControl('card:0'); g.advance(1); if (g.screen().id === 'level_up') g.advance(60); }
            else if (id === 'chest') { g.pressControl(g.screen().moment === 'chest_lands' ? 'run.chest.skip' : 'run.chest.collect'); g.advance(2); }
            else if (id === 'evolve_fuse_choice') { g.pressControl('card:0'); g.advance(2); }
            else if (id === 'evolution' || id === 'fusion') { g.pressControl(String(g.screen().moment).endsWith('_m4') ? 'run.evolve.continue' : 'run.chest.skip'); g.advance(2); }
            else g.advance(60);
          }
        }],
      ];
      for (const [label, move] of walk) {
        const at = await page.evaluate(async (src) => { const g = window.game; await (0, eval)(`(${src})`)(g); await g.draw(); return g.screen(); }, move.toString());
        say(at.id === label || at.moment === label || (label === 'field' && ['hud', 'boss_bar', 'boss_warning', 'level_up'].includes(at.id)) || (label === 'results' && (at.id === 'victory' || at.id === 'defeat')), `${name}: live ${label}: ${JSON.stringify(at)}`);
        if (label === 'results') {
          const end = await page.evaluate(() => { const s = window.game.state(); return { end: s.run.end, scene: window.game.standIns().scene.map((x) => x.id), modules: window.game.standIns().screens.map((x) => x.id) }; });
          console.log(`page-check: NOTE  ${name}: the run's end ${JSON.stringify(end.end)}; stand-ins of the scene [${end.scene.join(', ')}], of the app [${end.modules.join(', ')}]`);
        }
        await still(page, `${name}--live--${label}`);
      }
    }
    say(faults.length === 0, `${name}: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
    await context.close();
  }
  // A locked control takes the pointer (game-plan/SCREENS-menus.md l.576: a locked door of Main shows its lock
  // tip; l.581: a locked level of the Land view shows its lock line in place of START). On a fresh profile, by a
  // real pointer on the canvas at the middle of what the page reports of the control: no call of the game's own.
  if (only === null || only === 'locks') {
    for (const [name] of windows) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message)));
      await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
      const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
      // A screen as the road shows it, opened on a composed moment of this window that is not `not` (the lock's own moment is to be reached by the press, not opened).
      // THE MOMENT OPENED IS THE ONE THE ROAD ITSELF NAMES WHERE THE WINDOW HOLDS IT (`first`; Dec 12, 2026): since
      // Main's lock tip opens under the mouse's rest (rows O3256, O3232; src/app/lock-tip.ts) the tip stands as
      // the pointer comes to the door, before the press. Opened on the first moment of the list (a Main under the
      // storage banner, which this page's core is not under) the tip's own form laid the doors elsewhere, the
      // press fell beside the door and put the tip away (MEASURED on the built page: 2 FAIL, wide and ipad).
      const open = (id, not, first) => run(async ([i, n, f]) => {
        await window.showcase.ready;
        const of = window.game.moments().map((m) => m.split('/')).filter(([s, mo]) => s === i && !mo.startsWith(n)).map(([, mo]) => mo);
        const moment = of.includes(f) ? f : of[0];
        if (moment === undefined) return { fault: `no moment of ${i} for this window` };
        window.game.openLive(i, moment);
        await window.game.draw();
        return window.game.screen();
      }, [id, not, first ?? null]);
      // The pointer goes down on the canvas where the control's box lies, as shares of the canvas.
      const point = async (id) => {
        const at = await run((i) => {
          const c = document.getElementById('stage');
          const k = window.game.controls().find((b) => b.id === i);
          if (!k) return { fault: `no control ${i} among ${window.game.controls().map((b) => b.id).join(' ')}` };
          const r = c.getBoundingClientRect();
          return { enabled: k.enabled, x: r.left + r.width * (k.x + k.width / 2) / c.width, y: r.top + r.height * (k.y + k.height / 2) / c.height };
        }, id);
        if (at.fault || !at.enabled) return { fault: at.fault ?? `the control ${id} takes no press` };
        await page.mouse.click(at.x, at.y);
        return run(async () => { await window.game.draw(); return window.game.screen(); });
      };
      const main = await open('main_menu', 'locked_row_tooltip', 'early_locked');
      const doors = (await run(() => window.game.controls().map((b) => b.id))).filter?.((id) => id.startsWith('menu.main.') && ['stable', 'codex'].some((d) => id.endsWith(`.${d}`))) ?? [];
      const tips = [];
      for (const door of doors) tips.push({ door, after: await point(door) });
      say(!main.fault && main.id === 'main_menu' && doors.length > 1 && tips.every((t) => !t.after.fault && t.after.id === 'main_menu' && t.after.moment.startsWith('locked_row_tooltip')) && new Set(tips.map((t) => t.after.moment)).size === tips.length,
        `${name}: a locked door of Main takes the pointer and shows its own lock tip: ${JSON.stringify({ main, tips }).slice(0, 400)}`);
      await still(page, `${name}--locks--main_menu`);
      const land = await open('land_view', 'level_locked');
      // The seals the page reports, and the ones a press of START is refused on are the locked: the last seal of a fresh profile's land is one.
      const seals = (await run(() => window.game.controls().map((b) => b.id))).filter?.((id) => id.startsWith('seal_')) ?? [];
      const last = seals.map((id) => Number(id.slice('seal_'.length))).sort((a, b) => a - b).at(-1);
      const picked = seals.length > 1 ? await point(`seal_${last}`) : { fault: 'no seals' };
      say(!land.fault && land.id === 'land_view' && !picked.fault && picked.id === 'land_view' && picked.moment === 'level_locked',
        `${name}: a locked seal of the Land view takes the pointer and shows the locked level's panel: ${JSON.stringify({ land, seals: seals.length, last, picked }).slice(0, 300)}`);
      await still(page, `${name}--locks--land_view`);
      say(faults.length === 0, `${name}: locks: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
      await context.close();
    }
  }
  // The save of the page (game-plan/GAME-PLAN-exact-rules.md l.119, H1; l.127, H5; l.141, I1): the driven page
  // that keeps a save (`save=page`, src/app/mode.ts) rides from the Title and ends the ride; the page loaded
  // again in the same browser is the returning profile's, with the ride's one receipt and no ride under way.
  // The page that asks for none writes nothing; the live page opens with a save of its own.
  if (only === null || only === 'save') {
    const name = windows[0][0];
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    /**
     * The page's own storage: its keys, and the account as the save wrote it. A record is its check, its count
     * and its body, a full stop between (src/app/save/record.ts); of the places that read, the newest is the thing.
     */
    const stored = () => run(() => {
      const keys = Object.keys(localStorage).sort();
      const read = keys.map((k) => {
        const [, count, body] = /^[^.]*\.(\d+)\.(.*)$/s.exec(localStorage.getItem(k)) ?? [];
        try { return { count: Number(count), body: JSON.parse(body) }; } catch { return null; }
      }).filter((r) => r !== null).sort((a, b) => b.count - a.count);
      const find = (v, d = 0) => (v === null || typeof v !== 'object' || d > 3 ? null : 'receipts' in v && 'rides' in v ? v : Object.values(v).map((x) => find(x, d + 1)).find((x) => x !== null) ?? null);
      const account = read.map((r) => find(r.body)).find((v) => v !== null) ?? null;
      return { keys, account: account === null ? null : { gold: account.gold, rides: account.rides, receipts: Object.values(account.receipts).map((r) => ({ route: r.route, gold: r.gold, level: r.level })) } };
    });
    const opens = () => run(async () => { await window.showcase.ready; await window.game.draw(); return window.game.screen(); });
    const kept = `${site.url}?mode=capture&window=${name}&scene=game&save=page`;

    await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
    const plain = await opens();
    await run(() => { window.game.pressControl('menu.title.ride'); window.game.advance(2); });
    const none = await stored();
    say(plain.id === 'title' && none.keys.length === 0, `save: the capture's page that asks for none writes nothing: ${JSON.stringify({ plain, none })}`);

    await page.goto(kept);
    const fresh = await opens();
    const ridden = await run(async () => {
      const g = window.game;
      g.pressControl('menu.title.ride');
      const limit = g.handLimitSteps();
      for (let n = 0; g.screen().id !== 'hud' && n < limit; n++) g.advance(1);
      g.advance(1);
      // End the run goes to the Main menu (the lead's order of Dec 9, 2026, 12:53 AM MT, sa8 (3); exact-rules
      // l.113): no ride stands after it, so its end is heard at the ending step, beside the page's own listener.
      const heard = g.core.onStep;
      let end = null;
      g.core.onStep = (state, events) => { heard?.(state, events); for (const e of events) if (e.type === 'runEnded') end = { route: e.route, gold: e.bankedGold }; };
      for (const id of ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) { g.pressControl(id); g.advance(1); }
      g.core.onStep = heard;
      await g.draw();
      return { screen: g.screen().id, ride: g.state() !== null, end };
    });
    // The save writes when the page's task ends (its asks are answered in turn): by the next call of the page it has.
    const after = await stored();
    const prefix = `${config().slug}.`;
    say(fresh.id === 'title' && fresh.moment === 'first_ride' && ridden.end?.route === 'endRun' && ridden.screen === 'main_menu' && ridden.ride === false && after.keys.length > 0 && after.keys.every((k) => k.startsWith(prefix))
      && after.account?.rides === 1 && after.account.receipts.length === 1 && after.account.receipts[0].route === ridden.end.route && after.account.receipts[0].gold === ridden.end.gold && after.account.gold === ridden.end.gold,
      `save: a ride from the Title, ended by End the run, leaves for Main and is settled in the page's storage under ${prefix}: ${JSON.stringify({ fresh, ridden, after }).slice(0, 500)}`);

    await page.goto(kept);
    const again = await opens();
    const still2 = await stored();
    say(again.id === 'title' && again.moment === 'returning_main' && JSON.stringify(still2.account) === JSON.stringify(after.account),
      `save: the page loaded again is the returning profile's, the account as it was: ${JSON.stringify({ again, account: still2.account }).slice(0, 300)}`);
    await still(page, `${name}--save--returning`);
    const main = await run(async () => { const g = window.game; g.pressControl('menu.title.main_menu'); await g.draw(); return g.screen(); });
    say(main.id === 'main_menu', `save: its Title leads to Main: ${JSON.stringify(main)}`);

    // The live page keeps a save without being asked: the same storage, so it opens as the returning profile.
    await page.goto(`${site.url}?mode=live&window=${name}`);
    const liveOpens = await run(async () => { await window.showcase.ready; return window.game.screen(); });
    say(liveOpens.id === 'title' && liveOpens.moment === 'returning_main', `save: the live page reads the same profile: ${JSON.stringify(liveOpens)}`);
    await liveLays(page, 'save');
    say(faults.length === 0, `save: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);

    // The build's own composed banner views (CARRY 1; not approved), in the browser's own tabs and storage.
    // A second tab beside the live page, which writes (H6): its Title and its Main carry the other tab's banner, Take over live.
    const looks = async (tab, label) => {
      const seen = await tab.evaluate(async () => {
        await window.showcase.ready;
        const g = window.game;
        const offers = () => g.controls().filter((c) => c.enabled && c.id.startsWith('menu.save.')).map((c) => c.id);
        await g.draw();
        const title = { at: g.screen(), offers: offers() };
        return { title };
      }).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
      { const page = tab; await still(page, `${name}--save--${label}_title`); }
      const main = await tab.evaluate(async () => {
        const g = window.game;
        g.pressControl('menu.title.main_menu');
        await g.draw();
        return { at: g.screen(), offers: g.controls().filter((c) => c.enabled && c.id.startsWith('menu.save.')).map((c) => c.id) };
      }).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
      { const page = tab; await still(page, `${name}--save--${label}_main`); }
      return { ...seen, main };
    };
    const second = await context.newPage();
    const secondFaults = [];
    second.on('pageerror', (e) => secondFaults.push(String(e.message)));
    await second.goto(kept);
    const beside = await looks(second, 'other_tab');
    say(!beside.fault && !beside.main.fault && beside.title.at.moment === 'returning_other_tab_not_approved' && beside.title.offers.includes('menu.save.take_over')
      && beside.main.at.moment === 'other_tab_not_approved' && beside.main.offers.includes('menu.save.take_over') && secondFaults.length === 0,
      `save: a second tab beside the page that writes: its Title and its Main carry the other tab's banner, Take over live: ${JSON.stringify({ beside, faults: secondFaults }).slice(0, 500)}`);
    await second.close();
    // The profile is read, and the browser then refuses every write (H7): the returning Title and its Main carry the storage banner.
    const full = await context.newPage();
    const fullFaults = [];
    full.on('pageerror', (e) => fullFaults.push(String(e.message)));
    await full.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('the store is full', 'QuotaExceededError'); }; });
    await full.goto(kept);
    const refused = await looks(full, 'cannot_save_returning');
    say(!refused.fault && !refused.main.fault && refused.title.at.moment === 'returning_cannot_save_not_approved' && refused.title.offers.includes('menu.save.retry')
      && refused.main.at.moment === 'cannot_save_not_approved' && refused.main.offers.includes('menu.save.retry') && refused.main.offers.includes('menu.save.export_btn') && fullFaults.length === 0,
      `save: writes refused on a returning profile: its Title and its Main carry the storage banner with its offers: ${JSON.stringify({ refused, faults: fullFaults }).slice(0, 500)}`);
    await full.close();
    await context.close();

    // Storage refused by the browser (H7): the first launch's Title carries the banner with its two offers at
    // every window, and Ride rides under it.
    for (const [shape] of windows) {
      const shut = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      const blocked = await shut.newPage();
      const shutFaults = [];
      blocked.on('pageerror', (e) => shutFaults.push(String(e.message)));
      await blocked.addInitScript(() => { Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('storage is blocked', 'SecurityError'); } }); });
      await blocked.goto(`${site.url}?mode=capture&window=${shape}&scene=game&save=page`);
      const under = await blocked.evaluate(async () => {
        await window.showcase.ready;
        const g = window.game;
        await g.draw();
        const at = g.screen();
        const offers = g.controls().filter((c) => c.enabled && c.id.startsWith('menu.save.')).map((c) => c.id);
        return { at, offers };
      }).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
      if (shape === windows[0][0]) { const page = blocked; await still(page, `${shape}--save--cannot_save`); }
      const rode = await blocked.evaluate(() => { const g = window.game; const took = g.pressControl('menu.title.ride'); g.advance(2); return { took, run: g.state() !== null }; }).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
      say(!under.fault && under.at.id === 'title' && under.at.moment === 'first_ride_cannot_save' && under.offers.includes('menu.save.retry') && under.offers.includes('menu.save.export_btn') && rode.took === true && rode.run === true && shutFaults.length === 0,
        `save: ${shape}: storage refused: the Title carries the banner and its offers, Ride rides: ${JSON.stringify({ under, rode, faults: shutFaults }).slice(0, 400)}`);
      await shut.close();
    }
  }
  // The devices' wiring in the built page (APP 10): a key, a finger and a controller held across the change of
  // screen. The record of the run (window.game.replay()) says what reached the rules.
  if (only === null || only === 'devices') {
    const name = windows[0][0];
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    await page.addInitScript(() => { window.__pad = null; navigator.getGamepads = () => (window.__pad ? [window.__pad] : []); });
    await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
    const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    const lastSteer = () => run(() => { const all = window.game.replay().inputs.filter((i) => i.type === 'steer'); return { count: all.length, last: all.at(-1) ?? null, screen: window.game.screen().id }; });
    const toHand = () => run(async () => {
      const g = window.game;
      const limit = g.handLimitSteps();
      for (let n = 0; g.screen().id !== 'level_up' && n < limit; n++) g.advance(1);
      // The hand takes a press from its own tick on (the overlay's inputFrom).
      for (let n = 0; g.state().run.overlay !== null && g.state().run.gateTick < g.state().run.overlay.inputFrom && n < limit; n++) g.advance(1);
      await g.draw();
      return { screen: g.screen().id };
    });
    const started = await run(async () => {
      await window.showcase.ready;
      const g = window.game;
      g.openScreen('title', 'first_ride');
      await g.draw();
      g.pressControl('menu.title.ride');
      return { run: g.state() !== null };
    });
    say(started.run === true, `devices: a run from the Title: ${JSON.stringify(started)}`);

    // The keyboard: a steering key that goes down while a hand shows sends nothing there, and held on it steers when the ride comes back.
    await toHand();
    await page.keyboard.down('KeyD');
    await run(() => window.game.advance(2));
    const inHand = await lastSteer();
    await page.keyboard.press('Digit1');
    await run(() => window.game.advance(3));
    const afterHand = await lastSteer();
    say(inHand.screen === 'level_up' && inHand.count === 0 && afterHand.screen !== 'level_up' && afterHand.count === 1 && afterHand.last.x > 0 && afterHand.last.y === 0,
      `devices: a key pressed in a hand and held on steers when the ride comes back, and not before: ${JSON.stringify({ inHand, afterHand })}`);

    // The window loses the keyboard: the key that is down is held no more, and its late keyup changes nothing.
    // O1337 (the lead's order of Dec 4, 2026, 11:23 PM MT): by the plan's Pause on focus loss
    // (game-plan/GAME-PLAN-settings.md l.56, on by default; src/app/game.ts onBlur: the keys let go, then
    // core.focusLost) the ride stands paused there, so the case reads the Pause too.
    await run(() => { window.dispatchEvent(new Event('blur')); window.game.advance(2); });
    const blurred = await lastSteer();
    await page.keyboard.up('KeyD');
    await run(() => window.game.advance(2));
    const lateUp = await lastSteer();
    say(blurred.count === afterHand.count + 1 && blurred.last.x === 0 && blurred.last.y === 0 && blurred.screen === 'pause' && lateUp.count === blurred.count,
      `devices: the window loses the keyboard, the held key steers no more and the ride is paused (Pause on focus loss, on): ${JSON.stringify({ blurred, lateUp })}`);
    // Under that Pause a key steers nothing, down or up.
    await page.keyboard.down('KeyD');
    await run(() => window.game.advance(2));
    const underPause = await lastSteer();
    await page.keyboard.up('KeyD');
    await run(() => window.game.advance(2));
    const underPauseUp = await lastSteer();
    say(underPause.screen === 'pause' && underPause.count === lateUp.count && underPauseUp.count === lateUp.count,
      `devices: under the Pause of a focus lost a key steers nothing: ${JSON.stringify({ underPause, underPauseUp })}`);
    // Resumed by the control, the key pressed again steers (the case below presses it).
    const left = await run(async () => {
      const g = window.game;
      const took = g.pressControl('run.pause.resume');
      g.advance(2);
      await g.draw();
      return { took, screen: g.screen().id };
    });
    say(left.took === true && left.screen === 'hud', `devices: the Pause of a focus lost is left by its Resume: ${JSON.stringify(left)}`);
    // The page hidden: the same, beside what the page does when it is hidden.
    await page.keyboard.down('KeyD');
    await run(() => window.game.advance(2));
    const again = await lastSteer();
    await run(async () => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
      window.game.advance(2);
      delete document.hidden;
      await window.game.draw();
    });
    const hidden = await lastSteer();
    // The page is seen again with the key still down: resumed, the rider stands until the key is pressed again.
    const seen = await run(async () => {
      const g = window.game;
      if (g.screen().id === 'pause') { g.pressControl('run.pause.resume'); g.advance(2); await g.draw(); }
      const all = g.replay().inputs.filter((i) => i.type === 'steer');
      return { count: all.length, screen: g.screen().id };
    });
    await page.keyboard.up('KeyD');
    say(again.screen === 'hud' && again.count === underPauseUp.count + 1 && again.last.x > 0 && hidden.count === again.count + 1 && hidden.last.x === 0 && hidden.last.y === 0 && seen.screen === 'hud' && seen.count === hidden.count, `devices: resumed, the key pressed again steers; the page hidden, the held key steers no more: ${JSON.stringify({ again, hidden, seen })}`);

    // O3400 (sa142, Dec 12, 2026) supersedes O1874 for a thumb already anchored before the hand.
    // The hand stops steering; the moves under it send no steer. Back on the ride the thumb keeps
    // its anchor, not a new one at LEAN, and steers right again. Only a finger waiting from the
    // hand starts anew (O1929; src/app/inputs/touch.ts `anew`; tests/app/stick-anew-check.mjs A/B).
    const finger = (type, id, at) => run(({ type, id, at }) => {
      const canvas = document.getElementById('stage');
      const r = canvas.getBoundingClientRect();
      const target = type === 'pointerdown' ? canvas : window;
      target.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: r.left + r.width * at[0], clientY: r.top + r.height * at[1], bubbles: true, cancelable: true }));
    }, { type, id, at });
    // The stick's zone is the window's lower part; these are shares of the canvas, in the zone and far to the right of the landing.
    const zone = await run(() => { const c = document.getElementById('stage'); const pause = window.game.controls().find((k) => k.id === 'pause'); return { pause: [(pause.x + pause.width / 2) / c.width, (pause.y + pause.height / 2) / c.height] }; });
    const LAND = [1 / 4, 9 / 10];
    const LEAN = [3 / 4, 9 / 10];
    const FIRST = 1;
    const SECOND = 2;
    await finger('pointerdown', FIRST, LAND);
    await finger('pointermove', FIRST, LEAN);
    await run(() => window.game.advance(2));
    const leaning = await lastSteer();
    await toHand();
    const opened = await lastSteer();
    await finger('pointermove', FIRST, LEAN);
    await finger('pointermove', FIRST, LAND);
    await finger('pointermove', FIRST, LEAN);
    await run(() => window.game.advance(2));
    const moved = await lastSteer();
    await run(() => { window.game.pressControl('card:0'); window.game.advance(3); });
    const resumed = await lastSteer();
    await finger('pointermove', FIRST, LAND);
    await run(() => window.game.advance(2));
    const slidBack = await lastSteer();
    await finger('pointerup', FIRST, LAND);
    await run(() => window.game.advance(2));
    const lifted = await lastSteer();
    say(leaning.screen === 'hud' && leaning.last?.x > 0 && leaning.last.y === 0
      && opened.screen === 'level_up' && opened.count === leaning.count + 1 && opened.last?.x === 0 && opened.last.y === 0
      && moved.screen === 'level_up' && moved.count === opened.count && moved.last?.x === 0 && moved.last.y === 0
      && resumed.screen === 'hud' && resumed.count === moved.count + 1 && resumed.last?.x === leaning.last.x && resumed.last.y === 0
      && slidBack.screen === 'hud' && slidBack.count === resumed.count + 1 && slidBack.last?.x < 0 && slidBack.last.y === 0
      && lifted.screen === 'hud' && lifted.count === slidBack.count + 1 && lifted.last?.x === 0 && lifted.last.y === 0,
      `devices: the anchored thumb through a hand (O3400): neutral under the hand despite moves; back on the ride one steer right as before; slid back it steers left; lifted, it stops: ${JSON.stringify({ leaning, opened, moved, resumed, slidBack, lifted })}`);
    // A finger that went down on a control never becomes the stick.
    await run(async () => { await window.game.draw(); });
    await finger('pointerdown', SECOND, zone.pause);
    await run(async () => { window.game.advance(2); await window.game.draw(); });
    const paused = await lastSteer();
    await run(() => { window.game.pressControl('run.pause.resume'); window.game.advance(2); });
    await finger('pointermove', SECOND, LEAN);
    await run(() => window.game.advance(2));
    const dragged = await lastSteer();
    await finger('pointerup', SECOND, LEAN);
    say(paused.screen === 'pause' && dragged.screen !== 'pause' && dragged.count === lifted.count, `devices: a finger that went down on a control never becomes the stick: ${JSON.stringify({ paused, dragged })}`);

    // The controller: it steers, goes, and comes back with A held and the stick leaning: no press and no focus step until it has been at rest.
    const padIs = (x, a) => run(({ x, a }) => { window.__pad = x === null ? null : { connected: true, axes: [x, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: a && i === 0 })) }; }, { x, a });
    const lost = () => run(async () => { const g = window.game; await g.draw(); return { screen: g.screen(), focus: typeof g.focus === 'function' ? g.focus() : undefined }; });
    await padIs(1, false);
    await run(() => window.game.advance(2));
    const padSteers = await lastSteer();
    await padIs(null, false);
    await run(() => window.game.advance(2));
    const gone = await lost();
    await padIs(1, true);
    await run(() => window.game.advance(30));
    const back = await lost();
    await padIs(0, false);
    await run(() => window.game.advance(1));
    await padIs(0, true);
    await run(() => window.game.advance(2));
    const pressed = await lost();
    say(padSteers.last.x > 0 && gone.screen.id === 'controller_lost' && back.screen.id === 'controller_lost' && back.focus === gone.focus && pressed.screen.id !== 'controller_lost',
      `devices: a controller that comes back with A held and the stick leaning: held, not fresh, until at rest: ${JSON.stringify({ gone, back, pressed })}`);
    say(faults.length === 0, `devices: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
    await context.close();

    // O1337, the switch off: a focus lost lets the held key go and the ride goes on (GAME-PLAN-settings.md l.56;
    // src/app/core.ts focusLost reads the player's switch). The switch is turned by the store's own door.
    {
      const SWITCH = 'pause_on_focus_loss';
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message)));
      await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
      const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
      const lastSteer = () => run(() => { const g = window.game; const all = g.replay().inputs.filter((i) => i.type === 'steer'); return { count: all.length, last: all.at(-1) ?? null, screen: g.screen().id, tick: g.state().clock.tick }; });
      const set = await run(async (name) => {
        await window.showcase.ready;
        const g = window.game;
        const on = String(g.core.store.setting(name));
        g.core.store.setSetting(name, 'off');
        const off = String(g.core.store.setting(name));
        g.openScreen('title', 'first_ride');
        await g.draw();
        g.pressControl('menu.title.ride');
        // To the ride itself: the first hand is taken by its first card.
        const limit = g.handLimitSteps();
        for (let n = 0; g.screen().id !== 'level_up' && n < limit; n++) g.advance(1);
        for (let n = 0; g.state().run.overlay !== null && g.state().run.gateTick < g.state().run.overlay.inputFrom && n < limit; n++) g.advance(1);
        await g.draw();
        return { on, off, run: g.state() !== null, screen: g.screen().id };
      }, SWITCH);
      await page.keyboard.press('Digit1');
      await run(() => window.game.advance(3));
      await page.keyboard.down('KeyD');
      await run(() => window.game.advance(2));
      const held = await lastSteer();
      await run(() => { window.dispatchEvent(new Event('blur')); window.game.advance(2); });
      const blurred = await lastSteer();
      await page.keyboard.up('KeyD');
      await run(() => window.game.advance(2));
      const lateUp = await lastSteer();
      await page.keyboard.down('KeyD');
      await run(() => window.game.advance(2));
      const again = await lastSteer();
      await page.keyboard.up('KeyD');
      say(!set.fault && set.off !== set.on && set.run === true && held.screen === 'hud' && held.last !== null && held.last.x > 0
        && blurred.count === held.count + 1 && blurred.last.x === 0 && blurred.last.y === 0 && blurred.screen === 'hud' && blurred.tick > held.tick
        && lateUp.count === blurred.count && lateUp.screen === 'hud' && again.count === lateUp.count + 1 && again.last.x > 0 && again.screen === 'hud' && faults.length === 0,
        `devices: Pause on focus loss off: a focus lost lets the held key go and the ride goes on; the key pressed again steers: ${JSON.stringify({ set, held, blurred, lateUp, again, faults })}`);
      await context.close();
    }
  }
  // THE STICK READS THE PLAYER'S FOUR ROWS OF CONTROLS ON THE BUILT PAGE (the lead's order of Dec 5, 2026, 5:03 PM MT;
  // game-plan/GAME-PLAN-settings.md l.45 to 48; tests/app/touch-rows.test.ts holds the stick's half). In a window
  // that has touch, each row is pressed in the Settings as its list presses it; then a finger rides and the stick
  // is read (window.game.stick()): the placement fixed, the size's radius, the dead zone, the sensitivity.
  if (only === null || only === 'stick') {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => {
      const fault = String(e.message ?? e).slice(0, 300);
      faults.push(fault); // A move, lift or window probe must not fail silently.
      return { fault };
    });
    // The first of the judged windows that has touch.
    let name = null;
    for (const [n] of windows) {
      await page.goto(`${site.url}?mode=capture&window=${n}&scene=game`);
      if ((await run(async () => { await window.showcase.ready; return window.game.core.window().touch; })) === true) { name = n; break; }
    }
    const ROWS = ['touch_stick_mode', 'touch_stick_size', 'touch_stick_deadzone', 'touch_stick_sensitivity'];
    const [MODE, SIZE, DEAD, SENS] = ROWS;
    const { touchStickSize: { sizes }, touchStickPlace: place, prose } = JSON.parse(readFileSync(at('src', 'data', 'views.json'), 'utf8'));
    const STEER_GRID = 1000; // src/sim/contract/inputs.ts: a file-format constant, not a number of the game.
    // A finger at a point of the canvas, in its px; `tap` is down and up at one point, as a thumb presses a control.
    const finger = (type, at) => run(({ type, at }) => {
      const canvas = document.getElementById('stage');
      const r = canvas.getBoundingClientRect();
      const target = type === 'pointerdown' ? canvas : window;
      target.dispatchEvent(new PointerEvent(type, { pointerId: 1, pointerType: 'touch', clientX: r.left + (at.x / canvas.width) * r.width, clientY: r.top + (at.y / canvas.height) * r.height, bubbles: true, cancelable: true }));
      // The ride assigns a landing at the next device read (addendum 066, rule 1).
      // Here there is no live frame loop, and draw() alone does not read the thumbs.
      if (type === 'pointerdown' && window.game.screen().id === 'hud') window.game.advance(1);
      return window.game.stick();
    }, { type, at });
    const tap = async (at) => { await finger('pointerdown', at); await finger('pointerup', at); await run(async () => { await window.game.draw(); }); };
    const opened = await run(async (rows) => {
      const g = window.game;
      const reach = g.stick().reachPx;
      const was = Object.fromEntries(rows.map((r) => [r, g.core.store.setting(r)]));
      g.openScreen('title', 'first_ride');
      await g.draw();
      g.pressControl('settings');
      await g.draw();
      g.pressControl('menu.settings.group_controls');
      await g.draw();
      return { was, reach, screen: g.screen() };
    }, ROWS);
    // Each row's own control of the list, tapped once by the finger: a stepper's next choice, a slider's groove
    // three quarters along (GAME-PLAN-settings.md l.297, "tap its groove").
    const laid = [];
    for (const r of ROWS) {
      const box = await run((r) => {
        const all = window.game.controls();
        const c = all.find((k) => k.id === `setting:${r}:more` && k.enabled) ?? all.find((k) => k.id === `setting:${r}` && k.enabled) ?? null;
        return c === null ? null : { id: c.id, x: c.x, y: c.y, width: c.width, height: c.height };
      }, r);
      laid.push(box?.id ?? null);
      if (box && !box.fault) await tap({ x: box.x + box.width * (box.id.endsWith(':more') ? 1 / 2 : 3 / 4), y: box.y + box.height / 2 });
    }
    const rode = await run(async (rows) => {
      const g = window.game;
      const now = Object.fromEntries(rows.map((r) => [r, g.core.store.setting(r)]));
      g.pressControl('back');
      await g.draw();
      g.pressControl('menu.title.ride');
      const limit = g.handLimitSteps();
      for (let n = 0; g.screen().id !== 'level_up' && n < limit; n++) g.advance(1);
      for (let n = 0; g.state().run.overlay !== null && g.state().run.gateTick < g.state().run.overlay.inputFrom && n < limit; n++) g.advance(1);
      await g.draw();
      g.pressControl('card:0');
      g.advance(3);
      await g.draw();
      const c = document.getElementById('stage');
      return { now, tilt: g.core.data.number('steer_full_tilt'), riding: g.screen().id, canvas: [c.width, c.height] };
    }, ROWS);
    const set = opened.fault || rode.fault ? { fault: opened.fault ?? rode.fault } : { ...opened, ...rode, laid };
    let read = null;
    if (!set.fault && set.riding === 'hud') {
      // The finger lands in the stick's zone, a quarter across: not on the fixed stick's place.
      const land = { x: set.canvas[0] / 4, y: (set.canvas[1] * 9) / 10 };
      const down = await finger('pointerdown', land);
      const mid = down.middle ?? land;
      const lean = (share) => ({ x: mid.x + (share * down.reachPx) / Number(set.now[SENS]), y: mid.y });
      // Between the dead zone of the data's start and the player's: nothing steers under the player's.
      const inDead = await finger('pointermove', lean((Number(set.was[DEAD]) + Number(set.now[DEAD])) / 2));
      // At the full tilt's share of the radius over the player's sensitivity: the full tilt.
      const atTilt = await finger('pointermove', lean(set.tilt));
      // Far to the right: the whole lean, and the fixed stick's middle where it stood.
      const far = await finger('pointermove', { x: set.canvas[0], y: mid.y });
      await finger('pointerup', { x: set.canvas[0], y: mid.y });
      read = { land, down, inDead: inDead.steer, atTilt: atTilt.steer, far };
    }
    const rowsSet = !set.fault && ROWS.every((r) => set.now[r] !== set.was[r]) && set.laid.every((l) => l !== null);
    say(name !== null && rowsSet && set.now[MODE] === 'fixed' && faults.length === 0, `stick: in the Settings' Controls of ${name} each of the stick's four rows is laid and takes a finger's tap: ${JSON.stringify({ ...set, faults })}`);
    say(read !== null && faults.length === 0
      && read.down.middle != null && read.far.middle != null && read.down.middle.x !== read.land.x && read.far.middle.x === read.down.middle.x && read.far.middle.y === read.down.middle.y
      && Math.abs(read.down.reachPx / set.reach - sizes[set.now[SIZE]].radius_pt / sizes[set.was[SIZE]].radius_pt) < 1e-9
      && read.inDead?.x === 0 && read.inDead.y === 0
      && read.far.steer?.x === STEER_GRID && read.far.steer.y === 0 && read.atTilt?.x === Math.round(set.tilt * read.far.steer.x) && read.atTilt.y === 0,
      `stick: under a finger the stick is the player's: fixed, its middle stands at its place (not where the finger landed) through a far drag; its radius is ${set.now?.[SIZE]}'s (${read?.down.reachPx} px, was ${set.reach}); inside the player's dead zone ${set.now?.[DEAD]} nothing steers; the full tilt at its share of the radius over ${set.now?.[SENS]}: ${JSON.stringify({ read, faults })}`);
    // THE STICK IS DRAWN (the lead's order of Dec 5, 2026, 7:49 PM MT; game-plan/BALANCE-feel.md l.274 and l.275;
    // LEAD-RULINGS.md LR338; tests/app/stick-look.test.ts holds the circles' numbers to the plan's lines). The
    // page says what its last picture drew of the stick (window.game.stick().drawn): on the ride above, fixed, the
    // ring at rest with no finger, the knob with a finger and no farther than the ring; under Pause nothing; then
    // floating: nothing with no finger, the ring where the thumb lands, and after it in the chase.
    let seen = null;
    if (!set.fault && set.riding === 'hud') {
      const drawn = () => run(async () => { const g = window.game; await g.draw(); return g.stick(); });
      const of = (s, part) => (s.drawn ?? []).find((c) => c.part === part) ?? null;
      const land = { x: set.canvas[0] / 4, y: (set.canvas[1] * 9) / 10 };
      const rest = await drawn();
      // Where the plan puts the fixed stick (LR338; src/data/views.json `touchStickPlace`), in this window's px.
      const lay = await run(() => { const g = window.game; return { ...g.core.layout(), deviceScale: g.core.window().deviceScale }; });
      const across = place.across[lay.family] ?? null;
      const k = lay.scale * lay.deviceScale;
      const planned = across === null ? null : { x: across.fromLeft_pt === undefined ? lay.block.x + lay.block.width / 2 : lay.block.x + across.fromLeft_pt * k, y: lay.block.y + lay.block.height - place.fromBottom_pt * k };
      await finger('pointerdown', land);
      const held = await drawn();
      await finger('pointermove', { x: set.canvas[0], y: land.y });
      const far = await drawn();
      await finger('pointerup', { x: set.canvas[0], y: land.y });
      const back = await drawn();
      const paused = await run(async () => { const g = window.game; g.pressControl('pause'); g.advance(2); await g.draw(); const out = { screen: g.screen().id, drawn: g.stick().drawn }; g.pressControl('run.pause.resume'); g.advance(2); await g.draw(); return { ...out, after: g.screen().id }; });
      const floats = await run(async (mode) => { const g = window.game; g.core.store.setSetting(mode.row, mode.other); await g.draw(); return { mode: g.core.store.setting(mode.row), ...g.stick() }; },
        { row: MODE, other: JSON.parse(readFileSync(at('src', 'data', 'settings.json'), 'utf8'))[MODE].value });
      await finger('pointerdown', land);
      const landed = await drawn();
      // Keep every move to the edge. Halfway through the same chase there is room for the full reach.
      const MOVES = 60;
      const [width, height] = set.canvas;
      const fingerX = (i) => land.x + ((width - land.x) * i) / MOVES;
      let chased = null;
      for (let i = 1; i <= MOVES; i++) {
        await finger('pointermove', { x: fingerX(i), y: land.y });
        if (i === MOVES / 2) chased = await drawn();
      }
      const edge = await drawn();
      await finger('pointerup', { x: set.canvas[0], y: land.y });
      const lifted = await drawn();
      seen = { land, rest, held, far, back, paused, floats, landed, chased, edge, lifted, planned };
      const near = (a, b) => Math.abs(a - b) < 1e-6;
      const PARTS = ['inside', 'line', 'outer', 'disc', 'rim'];
      const whole = (s) => s?.drawn?.length === PARTS.length && PARTS.every((p) => of(s, p) !== null);
      const ringAt = (s, at) => at != null && whole(s) && ['inside', 'line', 'outer'].every((p) => near(of(s, p).x, at.x) && near(of(s, p).y, at.y));
      const knobAt = (s, at) => whole(s) && ['disc', 'rim'].every((p) => near(of(s, p).x, at.x) && near(of(s, p).y, at.y));
      // BALANCE-feel.md l.270, 273, 275: the chase leaves the same gap behind the thumb even
      // when the knob's paint must stop short. The disc includes the outer half of the rim stroke.
      const reach = sizes[set.now[SIZE]].radius_pt * k;
      const gap = Math.max(prose.touch_stick_chase_beyond_radii.value, set.tilt / Number(set.now[SENS])) * reach;
      const radius = reach * prose.touch_knob_of_ring_pct.value / 100;
      const follows = (s, x) => whole(s) && ringAt(s, s.middle) && s.middle.x > land.x
        && near(s.middle.x, x - gap) && near(s.middle.y, land.y)
        && near(s.reachPx, reach) && near(of(s, 'inside').r, reach)
        && s.steer?.x === STEER_GRID && s.steer.y === 0;
      const wholeKnob = (s, x) => {
        if (!knobAt(s, { x, y: land.y })) return false;
        const disc = of(s, 'disc'), rim = of(s, 'rim');
        if (!near(disc.r, radius) || !near(rim.line?.width, prose.touch_knob_rim_pt.value * k)) return false;
        const outside = rim.r + rim.line.width / 2;
        return near(outside, radius) && rim.x - outside >= 0 && rim.y - outside >= 0
          && rim.x + outside <= width && rim.y + outside <= height;
      };
      seen.ok = {
        'fixed, no finger: the ring at rest, the knob in its middle': whole(rest) && rest.middle === null && ringAt(rest, of(rest, 'inside')) && knobAt(rest, of(rest, 'inside')) && near(of(rest, 'inside').r, rest.reachPx),
        'fixed, no finger: the ring stands where the plan puts it (LR338)': planned !== null && ringAt(rest, planned),
        'fixed, a finger down: the ring where it rested, the stick\'s own middle': held.middle != null && whole(held) && ringAt(held, of(rest, 'inside')) && near(held.middle.x, of(rest, 'inside').x) && near(held.middle.y, of(rest, 'inside').y),
        'fixed, dragged far: the knob stands the reach from the ring\'s middle': far.middle != null && whole(far) && ringAt(far, of(rest, 'inside')) && near(Math.hypot(of(far, 'disc').x - far.middle.x, of(far, 'disc').y - far.middle.y), far.reachPx),
        'fixed, the finger lifted: at rest again': whole(back) && JSON.stringify(back.drawn) === JSON.stringify(rest.drawn),
        'under Pause nothing is drawn': paused.screen === 'pause' && (paused.drawn ?? [0]).length === 0 && paused.after === 'hud',
        'floating, no finger: nothing is drawn': floats.mode !== set.now[MODE] && (floats.drawn ?? [0]).length === 0,
        'floating, a finger down: the ring and the knob where the thumb landed': whole(landed) && ringAt(landed, land) && knobAt(landed, land),
        'floating, dragged far: the ring has come after the finger and the knob stands on its line': follows(chased, fingerX(MOVES / 2)) && of(chased, 'inside').x > land.x
          && near(of(chased, 'disc').x - chased.middle.x, chased.reachPx) && wholeKnob(chased, chased.middle.x + reach),
        'floating, at the edge: the ring follows, the whole rim just fits, the steer stays full': follows(edge, width)
          && edge.middle.x > chased?.middle?.x && edge.middle.x < width - radius && edge.middle.x + reach > width - radius
          && wholeKnob(edge, width - radius) && near(of(edge, 'rim').x + radius, width),
        'floating, the finger lifted: nothing is drawn': (lifted.drawn ?? [0]).length === 0,
      };
    }
    say(seen !== null && faults.length === 0 && Object.values(seen.ok).every((v) => v === true),
      `stick: the stick is drawn as the page's last picture says (the ring and the knob by code, LR338): ${JSON.stringify(seen === null ? { set, faults } : { ok: seen.ok, faults, planned: seen.planned, rest: seen.rest, held: seen.held.middle, far: seen.far.middle, chased: seen.chased, edge: seen.edge })}`);
    // ONE PLACE (the lead's word of Dec 5, 2026, 8:48 PM MT: "the place the fixed stick steers from and the place
    // it is drawn are read from the same row of the data, and a test holds them equal in the three touch
    // windows"). In every judged window that has touch, on a fresh page: the mode fixed, a ride, the ring at rest
    // read; then a finger lands elsewhere in the stick's zone and the stick's own middle is read. Both are the
    // plan's place (LR338; src/data/views.json `touchStickPlace`) in that window's px.
    const checked = [];
    for (const [n] of windows) {
      await page.goto(`${site.url}?mode=capture&window=${n}&scene=game`);
      if ((await run(async () => { await window.showcase.ready; return window.game.core.window().touch; })) !== true) continue;
      const rode = await run(async ({ row, fixed }) => {
        const g = window.game;
        g.core.store.setSetting(row, fixed);
        g.openScreen('title', 'first_ride');
        await g.draw();
        g.pressControl('menu.title.ride');
        const limit = g.handLimitSteps();
        for (let i = 0; g.screen().id !== 'level_up' && i < limit; i++) g.advance(1);
        for (let i = 0; g.state().run.overlay !== null && g.state().run.gateTick < g.state().run.overlay.inputFrom && i < limit; i++) g.advance(1);
        await g.draw();
        g.pressControl('card:0');
        g.advance(3);
        await g.draw();
        const c = document.getElementById('stage');
        return { riding: g.screen().id, canvas: [c.width, c.height], lay: { ...g.core.layout(), deviceScale: g.core.window().deviceScale }, rest: g.stick() };
      }, { row: MODE, fixed: place.mode });
      let one = null;
      let half = null;
      if (!rode.fault && rode.riding === 'hud') {
        checked.push(rode.lay.family);
        const across = place.across[rode.lay.family] ?? null;
        const k = rode.lay.scale * rode.lay.deviceScale;
        const planned = across === null ? null : { x: across.fromLeft_pt === undefined ? rode.lay.block.x + rode.lay.block.width / 2 : rode.lay.block.x + across.fromLeft_pt * k, y: rode.lay.block.y + rode.lay.block.height - place.fromBottom_pt * k };
        // The finger lands three quarters across the stick's zone: not on the stick's place in any family.
        const land = { x: (rode.canvas[0] * 3) / 4, y: (rode.canvas[1] * 9) / 10 };
        const down = await finger('pointerdown', land);
        const held = await run(async () => { const g = window.game; await g.draw(); return g.stick(); });
        await finger('pointerup', land);
        const lifted = await run(async () => { const g = window.game; await g.draw(); return g.stick(); });
        const ring = (rode.rest.drawn ?? []).find((c) => c.part === 'line') ?? null;
        one = { family: rode.lay.family, planned, drawn: ring === null ? null : { x: ring.x, y: ring.y }, steersFrom: down.middle ?? null, land };
        // HALF STRENGTH AT REST (the lead's ruling of Dec 5, 2026, 8:56 PM MT: "in the fixed mode, while NO
        // finger is down, the whole stick ... is drawn at half the plans strength; from the step a finger lands
        // it is drawn at the plans strength, and at half again from the step the finger lifts; no easing"). The
        // plan's strengths are read from its two lines (BALANCE-feel.md l.274, l.275); the rim's is the disc's.
        const strengths = (s) => Object.fromEntries((s.drawn ?? []).map((c) => [c.part, (c.fill ?? c.line)?.alpha]));
        const plan = readFileSync(at('game-plan', 'BALANCE-feel.md'), 'utf8').split('\n');
        const pct = (starts, re) => { const m = re.exec(plan.find((l) => l.startsWith(starts)) ?? ''); return m === null ? null : Number(m[1]) / 100; };
        const RING = '- Look of the stick, ring', KNOB = '- Look of the stick, knob';
        const disc = pct(KNOB, /disc at about (\d+)%/);
        const planned5 = { inside: pct(RING, /inside black at (\d+)%/), line: pct(RING, /cream line \d+ pt wide at about (\d+)%/), outer: pct(RING, /dark line \d+ pt wide outside it at about (\d+)%/), disc, rim: disc };
        half = { plan: planned5, rest: strengths(rode.rest), held: strengths(held), lifted: strengths(lifted) };
        const close = (a, b) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-9;
        half.ok = Object.values(planned5).every((v) => v !== null && v > 0)
          && Object.entries(planned5).every(([p, v]) => close(half.held[p], v) && close(half.rest[p] + half.rest[p], v) && close(half.lifted[p], half.rest[p]))
          && [rode.rest, held, lifted].every((s) => s.drawn?.length === Object.keys(planned5).length)
          && Object.keys(half.rest).length === Object.keys(planned5).length;
      }
      const same = (a, b) => a !== null && b !== null && Math.abs(a.x - b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6;
      say(one !== null && faults.length === 0 && same(one.drawn, one.planned) && same(one.steersFrom, one.planned) && !same(one.land, one.planned),
        `${n}: stick: fixed, the ring is drawn at rest and the stick steers from one place, the plan's for the family (LR338): ${JSON.stringify(one === null ? { rode } : { ...one, faults }).slice(0, 600)}`);
      say(half !== null && half.ok === true && faults.length === 0,
        `${n}: stick: fixed, no finger: the whole stick at half the plan's strength; a finger down: the plan's; lifted: half again: ${JSON.stringify(half === null ? { rode } : { ...half, faults }).slice(0, 600)}`);
    }
    say(faults.length === 0 && checked.length === place.families.length && place.families.every((family) => checked.includes(family)),
      `stick: checked fixed placement and strength in every touch family: ${JSON.stringify({ checked, expected: place.families, faults })}`);
    await context.close();
  }
  // Defeat acts on a fresh press alone (the lead's ruling of Dec 3, 2026, on BUILD-31; tests/app/defeat-fresh.test.ts
  // holds the core's half): a key, a thumb and a controller's button held from the ride through the death moment
  // are no press when Defeat opens, and a press made in the moment is none; each device's next fresh press is one.
  // The rider is struck by the check's own hand (his health gone, no revive left), as the tests strike him.
  if (only === null || only === 'fresh') {
    const name = windows[0][0];
    let retryAt = null;
    /** A driven page on a ride, a step past its first HUD. */
    const ridingPage = async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, hasTouch: true });
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message)));
      await page.addInitScript(() => { window.__pad = null; navigator.getGamepads = () => (window.__pad ? [window.__pad] : []); });
      await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
      const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
      await run(async () => {
        await window.showcase.ready;
        const g = window.game;
        g.openScreen('title', 'first_ride');
        await g.draw();
        g.pressControl('menu.title.ride');
        const limit = g.handLimitSteps();
        for (let n = 0; g.screen().id !== 'hud' && n < limit; n++) g.advance(1);
        g.advance(1);
        await g.draw();
      });
      /** The lethal step; `into` true goes on to the step Defeat opens in, false stops a step into the moment. */
      const fall = (into) => run(async (into) => {
        const g = window.game;
        const s = g.state();
        s.rider.reviveLeft = 0;
        s.rider.hp = 0;
        g.advance(2);
        const limit = g.handLimitSteps();
        for (let n = 0; into && g.screen().id !== 'defeat' && n < limit; n++) g.advance(1);
        await g.draw();
        return { screen: g.screen().id, route: g.state()?.run.end?.route ?? null };
      }, into);
      const looks = (steps) => run(async (steps) => { const g = window.game; if (steps > 0) g.advance(steps); await g.draw(); return g.screen().id; }, steps);
      /** Retry's middle on Defeat, in the page's own px. */
      const retry = () => run(() => {
        const c = document.getElementById('stage');
        const k = window.game.controls().find((b) => b.id === 'run.result.retry' && b.enabled);
        if (!k) return null;
        const r = c.getBoundingClientRect();
        return { x: r.left + r.width * (k.x + k.width / 2) / c.width, y: r.top + r.height * (k.y + k.height / 2) / c.height };
      });
      return { context, page, faults, run, fall, looks, retry };
    };
    const padIs = (run, a) => run((a) => { window.__pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: a && i === 0 })) }; }, a);

    // The controller: A held on the ride, through the moment, on Defeat; then let go and pressed.
    {
      const p = await ridingPage();
      await padIs(p.run, true);
      await p.looks(2);
      const fell = await p.fall(true);
      const held = await p.looks(3);
      retryAt = await p.retry();
      await padIs(p.run, false);
      const rest = await p.looks(1);
      await padIs(p.run, true);
      const fresh = await p.looks(1);
      say(fell.route === 'death' && fell.screen === 'defeat' && held === 'defeat' && rest === 'defeat' && fresh !== 'defeat' && retryAt !== null && p.faults.length === 0,
        `defeat: the controller's A held from the ride through the death moment is no press on Defeat; let go and pressed it is one: ${JSON.stringify({ fell, held, rest, fresh, faults: p.faults.length })}`);
      await p.context.close();
    }
    // The keys: Enter held (the browser repeats it), and Space and a click on Retry's place pressed in the moment.
    {
      const p = await ridingPage();
      await p.page.keyboard.down('Enter');
      const moment = await p.fall(false);
      await p.page.keyboard.press('Space');
      if (retryAt !== null) await p.page.mouse.click(retryAt.x, retryAt.y);
      const inMoment = await p.looks(0);
      const opened = await p.run(async () => { const g = window.game; const limit = g.handLimitSteps(); for (let n = 0; g.screen().id !== 'defeat' && n < limit; n++) g.advance(1); await g.draw(); return g.screen().id; });
      // The key is down still: every further keydown of it is the browser's repeat.
      for (let n = 0; n < 3; n++) await p.page.keyboard.down('Enter');
      const repeated = await p.looks(1);
      await p.page.keyboard.up('Enter');
      const lifted = await p.looks(1);
      await p.page.keyboard.down('Enter');
      await p.page.keyboard.up('Enter');
      const fresh = await p.looks(1);
      say(moment.route === 'death' && moment.screen !== 'defeat' && inMoment === moment.screen && opened === 'defeat' && repeated === 'defeat' && lifted === 'defeat' && fresh !== 'defeat' && p.faults.length === 0,
        `defeat: Enter held from the ride (its repeats), and Space and a click on Retry's place in the moment, are no press; Enter let go and pressed is one: ${JSON.stringify({ moment, inMoment, opened, repeated, lifted, fresh, faults: p.faults.length })}`);
      await p.context.close();
    }
    // The thumb: a finger down on the ride where Retry will stand (the stick's zone), held through the moment, lifted on Defeat; then a tap.
    {
      const p = await ridingPage();
      const at = retryAt ?? { x: 0, y: 0 };
      const touch = await p.context.newCDPSession(p.page);
      const finger = (type) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(at.x), y: Math.round(at.y) }] });
      await finger('touchStart');
      await p.looks(2);
      const fell = await p.fall(true);
      const held = await p.looks(2);
      await finger('touchEnd');
      const lifted = await p.looks(2);
      await finger('touchStart');
      await finger('touchEnd');
      const fresh = await p.looks(1);
      say(retryAt !== null && fell.screen === 'defeat' && held === 'defeat' && lifted === 'defeat' && fresh !== 'defeat' && p.faults.length === 0,
        `defeat: a thumb held on the ride where Retry will stand, through the moment, and lifted on Defeat is no press; a tap there is one: ${JSON.stringify({ fell, held, lifted, fresh, faults: p.faults.length })}`);
      await p.context.close();
    }
  }
  // WHAT A LIST'S WINDOW CUTS STAYS CUT ON THE CANVAS (the kit builder's sight of Dec 10, 2026, 6:09 AM MT, on
  // the head 3f875a44: the Achievements of the Codex on the computer and the iPad stood with its rows over the
  // header and the tabs, out of the pane; game-plan/LEAD-RULINGS.md LR363: "a list longer than its box scrolls"
  // inside that box). The composing was whole and no test of it could see the fault: the library drew the rows
  // after the first bar's fill straight on the canvas (src/ui/paint.ts, `mendTargets`). So this part reads the
  // canvas itself. In each window, on the first moment of each screen that carries a list which moves up and
  // down and is longer than its box (the page's door `lists()`): the canvas is read, the wheel is turned over
  // the list's middle by half the list's height, and the canvas is read again. Above the list's top and under
  // its foot, in the rows of the canvas no list of the screen stands in, NO PIXEL MAY DIFFER: what moves with a
  // list is inside its window. A list's rows here are its box and one soft end's length over and under it (the
  // page's door names the length, `soft`): at an end that cuts nothing the painter's mask reaches that far, so
  // that the glow of a lit row and a row's shadow stand whole past the box (src/ui/paint.ts `endBands`); MEASURED
  // on the upright phone, Upgrades at its top: the lit first row's glow stands 21 px over the list's box. The canvas is read twice before the wheel as well: a page that does not stand
  // still there (a part that plays) is a NOTE and is not judged. No number of the game is typed: the boxes
  // are the page's.
  if (only === null || only === 'cut') {
    const oneWindow = process.argv.find((a) => a.startsWith('window='))?.slice('window='.length) ?? null;
    const oneScreen = process.argv.find((a) => a.startsWith('screen='))?.slice('screen='.length) ?? null;
    for (const [name] of windows.filter(([n]) => oneWindow === null || n === oneWindow)) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message)));
      await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
      await page.evaluate(async () => { await window.showcase.ready; });
      /** The canvas as drawn now, the lists of the screen laid, and where the canvas stands on the page. */
      const read = async () => {
        const got = await page.evaluate(async () => {
          await window.game.draw();
          const c = document.getElementById('stage');
          const r = c.getBoundingClientRect();
          return { lists: window.game.lists(), url: c.toDataURL('image/png'), left: r.left, top: r.top, kx: r.width / c.width, ky: r.height / c.height };
        });
        return { ...got, picture: decodePng(new Uint8Array(Buffer.from(got.url.split(',')[1], 'base64'))) };
      };
      /** The rows of the canvas no list of the screen stands in (a list's box and its soft end's reach, grown to whole pixels), and the pixels of them that differ between two readings. */
      const differ = (a, b, lists) => {
        if (a.picture.width !== b.picture.width || a.picture.height !== b.picture.height) return { rows: 0, pixels: -1, first: null };
        const { width, height, data } = a.picture;
        // The soft end's length the page names of a list a thing of which is cut (`soft`), the longest of them.
        const reach = Math.max(0, ...lists.map((l) => l.soft ?? 0));
        let rows = 0;
        let pixels = 0;
        let first = null;
        for (let y = 0; y < height; y += 1) {
          if (lists.some((l) => y >= Math.floor(l.y - reach) && y < Math.ceil(l.y + l.height + reach))) continue;
          rows += 1;
          for (let x = 0; x < width; x += 1) {
            const i = (y * width + x) * 4;
            if (data[i] === b.picture.data[i] && data[i + 1] === b.picture.data[i + 1] && data[i + 2] === b.picture.data[i + 2] && data[i + 3] === b.picture.data[i + 3]) continue;
            pixels += 1;
            if (first === null) first = { x, y };
          }
        }
        return { rows, pixels, first };
      };
      const moments = await page.evaluate(() => window.game.moments());
      const done = new Set();
      let judged = 0;
      for (const m of moments) {
        const [id, moment] = m.split('/');
        if (done.has(id) || (oneScreen !== null && id !== oneScreen)) continue;
        const ok = await page.evaluate(([i, mo]) => { try { window.game.openScreen(i, mo); return window.game.screen().id === i; } catch { return false; } }, [id, moment]);
        if (!ok) continue;
        const rest = await read();
        const list = rest.lists.find((l) => l.axis === 'y' && l.over > 0) ?? null;
        if (list === null) continue;
        done.add(id);
        const again = await read();
        const still = differ(rest, again, rest.lists);
        if (still.pixels !== 0) { console.log(`page-check: NOTE  ${name}: cut: ${m} does not stand still before the wheel (${still.pixels} pixels differ outside its lists): not judged`); continue; }
        // The pointer rests at the canvas's corner at both readings and stands over the list only to turn the
        // wheel: what a pointer lights as it rests on a row (and what a screen says of the row it rests on) is
        // then the same in both.
        await page.mouse.move(rest.left, rest.top);
        const hovered = await read();
        await page.mouse.move(rest.left + (list.x + list.width / 2) * rest.kx, rest.top + (list.y + list.height / 2) * rest.ky);
        await page.mouse.wheel(0, (list.height / 2) * rest.ky);
        await page.mouse.move(rest.left, rest.top);
        const turned = await read();
        const now = turned.lists.find((l) => l.name === list.name) ?? null;
        if (now === null || now.at === list.at) { console.log(`page-check: NOTE  ${name}: cut: ${m}: the wheel did not move the list ${list.name}: not judged`); continue; }
        const past = differ(hovered, turned, [...hovered.lists, ...turned.lists]);
        judged += 1;
        if (stills && past.pixels !== 0) for (const [word, got] of [['before', hovered], ['after', turned]]) writeFileSync(`${out}/cut--${name}--${id}--${moment}--${word}.png`, Buffer.from(got.url.split(',')[1], 'base64'));
        say(past.pixels === 0 && faults.length === 0, `${name}: cut: ${m}: the list ${list.name} wheeled from ${list.at} to ${now.at}: outside the rows of its lists (${[...hovered.lists, ...turned.lists].map((l) => `${l.name} ${l.axis} ${Math.round(l.x)},${Math.round(l.y)} ${Math.round(l.width)}x${Math.round(l.height)} soft ${l.soft === undefined ? 'none' : Math.round(l.soft)}`).filter((w, i, all) => all.indexOf(w) === i).join('; ')}; ${past.rows} rows of the canvas) ${past.pixels} pixels differ${past.first === null ? '' : `, the first at ${past.first.x}, ${past.first.y}`}${faults.length ? `; faults: ${faults.join('; ').slice(0, 200)}` : ''}`);
      }
      say(judged > 0, `${name}: cut: ${judged} screens with a list longer than its box were wheeled and judged`);
      await context.close();
    }
  }
  // The scroll bar (LEAD-RULINGS.md l.391, LR304: "on touch it shows the place only and the list is dragged, and
  // with a mouse the bar itself is dragged"): on a live screen with a list that scrolls, the thumb is found by
  // the page's door `lists()` (src/app/list-boxes.ts, the lead's row O2251), then dragged by a mouse, the track
  // pressed, and the bar dragged by a finger. tests/ui/compose-scroll-bar.test.ts holds the composer's half.
  // UNTIL settings.173 the thumb was found on the canvas by its own flat colour (styles.json `scrollbar.thumb`);
  // since then the thumb is the kit's picture `scroll.thumb` laid over that pill (src/ui/compose.ts `scrollBar`),
  // so no run of that colour is left to find. What the canvas shows is still held: the thumb's middle is not the
  // track's colour, and the page says the kit's picture is drawn in the thumb's place (`drawn`).
  if (only === null || only === 'bar') {
    const name = windows[0][0];
    const KIT_THUMB = 'scroll.thumb';
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, hasTouch: true });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
    await page.evaluate(async () => { await window.showcase.ready; });
    /**
     * The thumb of the first list of the screen laid that carries a bar, by the page's door, in the canvas's px
     * (`x` its middle, `y0` its top, `y1` its foot); the canvas on the page; whether the page draws the kit's
     * picture there (`kit`); and the colour of the canvas at the thumb's middle and at the middle of the track
     * free of it (`seen`, `bare`).
     */
    const thumb = async () => {
      const got = await page.evaluate(async (part) => {
        await window.game.draw();
        const c = document.getElementById('stage');
        const r = c.getBoundingClientRect();
        const list = window.game.lists().find((l) => l.thumb !== undefined && l.bar !== undefined) ?? null;
        return { list, drawn: window.game.drawn(part), url: c.toDataURL('image/png'), left: r.left, top: r.top, kx: r.width / c.width, ky: r.height / c.height };
      }, KIT_THUMB);
      if (got.list === null) return null;
      const { thumb: t, bar } = got.list;
      const picture = decodePng(new Uint8Array(Buffer.from(got.url.split(',')[1], 'base64')));
      const x = Math.floor(t.x + t.width / 2);
      const hex = (y) => { const i = (Math.floor(y) * picture.width + x) * 4; return [0, 1, 2].map((k) => picture.data[i + k].toString(16).padStart(2, '0')).join(''); };
      const above = t.y - bar.y;
      const below = bar.y + bar.height - (t.y + t.height);
      const bare = above < 1 && below < 1 ? null : hex(below >= above ? t.y + t.height + below / 2 : bar.y + above / 2);
      const kit = got.drawn.some((d) => Math.abs(d.y - t.y) < 1e-6 && d.alpha > 0);
      return { x, y0: t.y, y1: t.y + t.height, kit, seen: hex(t.y + t.height / 2), bare, list: got.list.name, page: (y) => ({ x: got.left + (x + 0.5) * got.kx, y: got.top + y * got.ky }), ky: got.ky };
    };
    // The first live screen moment with a thumb shorter than the screen is high.
    const moments = (await page.evaluate(() => window.game.moments())).filter((m) => ['codex_bestiary/', 'store/', 'settings/'].some((s) => m.startsWith(s)));
    let found = null;
    for (const m of moments) {
      const [id, moment] = m.split('/');
      const ok = await page.evaluate(([i, mo]) => { try { window.game.openLive(i, mo); return window.game.screen().id === i; } catch { return false; } }, [id, moment]);
      if (!ok) continue;
      const t = await thumb();
      if (t !== null && t.y1 - t.y0 > 8) { found = { m, t }; break; }
    }
    say(found !== null, `bar: a live screen with a list that scrolls names its thumb by the page's door: ${found === null ? `none among ${moments.length} moments` : `${found.m}, list ${found.t.list}, ${found.t.y1 - found.t.y0} px long at x ${found.t.x}, from y ${found.t.y0}`}`);
    if (found !== null) say(found.t.kit && found.t.bare !== null && found.t.seen !== found.t.bare, `bar: the thumb is the kit's picture ${KIT_THUMB}, drawn in its place, and the canvas shows it apart from the track: the page draws the picture there ${found.t.kit}, the canvas at the thumb's middle #${found.t.seen}, at the bare track #${found.t.bare}`);
    if (found !== null) {
      const t0 = found.t;
      const by = Math.max(4, Math.round((t0.y1 - t0.y0) / 2));
      const mid = (t) => (t.y0 + t.y1) / 2;
      // A mouse on the thumb, dragged down by half its length and let go: the thumb has followed it.
      const a = t0.page(mid(t0));
      await page.mouse.move(a.x, a.y);
      await page.mouse.down();
      await page.mouse.move(a.x, a.y + by * t0.ky, { steps: 4 });
      await page.mouse.up();
      const t1 = await thumb();
      say(t1 !== null && Math.abs(t1.y0 - t0.y0 - by) <= 2 && t1.x === t0.x, `bar: the thumb dragged ${by} px down by a mouse follows it: from y ${t0.y0} to ${t1?.y0}`);
      // Dragged back up past its top: it stops at the track's top.
      const b = t1.page(mid(t1));
      await page.mouse.move(b.x, b.y);
      await page.mouse.down();
      await page.mouse.move(b.x, b.y - (by + (t0.y1 - t0.y0)) * t0.ky, { steps: 4 });
      await page.mouse.up();
      const t2 = await thumb();
      say(t2 !== null && t2.y0 === t0.y0, `bar: dragged up past its top it stops where it began: y ${t2?.y0}`);
      // Dragged down past the track's foot: it stops there, which tells where the track ends.
      const e = t2.page(mid(t2));
      await page.mouse.move(e.x, e.y);
      await page.mouse.down();
      await page.mouse.move(e.x, e.y + (t0.y1 + by) * t0.ky, { steps: 4 });
      await page.mouse.up();
      const foot = await thumb();
      const f = foot.page(mid(foot));
      await page.mouse.move(f.x, f.y);
      await page.mouse.down();
      await page.mouse.move(f.x, f.y - (t0.y1 + by) * t0.ky, { steps: 4 });
      await page.mouse.up();
      const back = await thumb();
      say(foot !== null && back !== null && foot.y0 > t0.y0 && Math.abs((foot.y1 - foot.y0) - (t0.y1 - t0.y0)) <= 1 && back.y0 === t0.y0, `bar: dragged down past its foot it stops at the track's foot: y ${foot?.y0} to ${foot?.y1}; and back to the top: y ${back?.y0}`);
      // A press on the track under the thumb: the thumb's middle comes under the pointer, or as near as the track's foot lets it.
      const press = t0.y1 + Math.max(2, Math.round((foot.y1 - t0.y1) / 2));
      const reach = Math.min(press, foot.y1 - (t0.y1 - t0.y0) / 2);
      const c = t0.page(press);
      await page.mouse.click(c.x, c.y);
      const t3 = await thumb();
      say(t3 !== null && t3.y0 > t0.y0 && Math.abs(mid(t3) - reach) <= 2, `bar: a press on the track under the thumb (y ${press}) brings the thumb's middle there or to the foot's reach: asked ${reach}, its middle ${t3 === null ? null : mid(t3)}`);
      // A finger on the bar drags the list, not the bar: dragged up, the rows go up and the thumb goes DOWN, by less than the finger went.
      const touch = await context.newCDPSession(page);
      const finger = (type, y) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(t3.page(y).x), y: Math.round(t3.page(y).y) }] });
      await page.mouse.move(0, 0);
      // Back to the top first, by the mouse.
      const d = t3.page(mid(t3));
      await page.mouse.move(d.x, d.y);
      await page.mouse.down();
      await page.mouse.move(d.x, d.y - (t3.y1 + by) * t0.ky, { steps: 4 });
      await page.mouse.up();
      const t4 = await thumb();
      await finger('touchStart', mid(t4) + by);
      await finger('touchMove', mid(t4) + by / 2);
      await finger('touchMove', mid(t4));
      await finger('touchEnd', 0);
      const t5 = await thumb();
      say(t4 !== null && t5 !== null && t4.y0 === t0.y0 && t5.y0 > t4.y0 && t5.y0 - t4.y0 < by, `bar: a finger on the bar dragged ${by} px up drags the list (the thumb goes down, by less): from y ${t4?.y0} to ${t5?.y0}`);
    }
    say(faults.length === 0, `bar: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
    await context.close();
  }

  // After a ride no menu is laid until the menus' pictures have come (the lead's ruling of Dec 3, 2026, 3:30 PM
  // MT, O732; src/app/game.ts, refresh; src/app/world.ts, holding): the live page by its own clock, the kit's
  // files held back on the way from the site. The picture of the screen before stays and nothing can be pressed.
  if (only === null || only === 'menus') {
    const name = windows[0][0];
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    await context.addInitScript(OWN_PAUSE_WATCH);
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    let asked = 0;
    let shut = false;
    const waiting = [];
    await page.route('**/assets/ui/kit/**', (route) => { asked += 1; if (shut) waiting.push(route); else void route.continue(); });
    const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    const until = (fn, ms) => page.waitForFunction(fn, null, { timeout: ms }).then(() => true, () => false);
    /** What the page says of itself on each of some painted frames. */
    const frames = (count) => run(async (count) => {
      const g = window.game;
      const seen = [];
      for (let n = 0; n < count; n++) {
        await new Promise((next) => requestAnimationFrame(next));
        seen.push({ controls: g.controls().length, holding: g.world().holding, laid: g.laid(), screen: g.screen().id });
      }
      return seen;
    }, count);
    await page.goto(`${site.url}?mode=live&window=${name}`);
    await run(async () => { await window.showcase.ready; window.game.pressControl('menu.title.ride'); });
    const riding = await until(() => window.game.screen().id === 'hud' && window.game.state() !== null && window.game.state().clock.tick > 0, 60000);
    await liveLays(page, 'menus');
    const inRide = await run(() => ({ held: window.game.world().held, holding: window.game.world().holding }));
    await run(() => { const s = window.game.state(); s.rider.reviveLeft = 0; s.rider.hp = 0; });
    const fell = await until(() => window.game.screen().id === 'defeat' && window.game.laid() !== null && window.game.laid().startsWith('defeat/'), 60000);
    await ownResumed(page, 'menus');
    say(riding && fell && inRide.held === 'run' && inRide.holding === false, `menus: a live ride falls to Defeat; in the ride the kit holds the word run and nothing is waited for: ${JSON.stringify({ riding, fell, inRide })}`);
    // Defeat is a screen of the time over a ride (the register's own list): it is laid when the pictures of that
    // time have come (the lead's order of Dec 4, 2026, 12:57 PM MT; src/app/world.ts `timeOf`, `holds`).
    const atDefeat = await run(() => ({ held: window.game.world().held, holding: window.game.world().holding, late: window.game.lateAsks() }));
    say(fell && atDefeat.held === 'over' && atDefeat.holding === false && Array.isArray(atDefeat.late) && atDefeat.late.length === 0,
      `menus: Defeat stands laid with the kit told the time over a ride and nothing waited for any more; the loader counted no late ask in the ride: ${JSON.stringify(atDefeat)}`);
    const askedBefore = asked;
    shut = true;
    await run(() => { window.game.pressControl('run.result.main_menu'); });
    const SAMPLED = 30;
    const held = await frames(SAMPLED);
    const fetched = waiting.length;
    // Where the site is asked again and the files are held back the wait stands as long as they are held: a key
    // and a click then are no press on a menu that is not laid. Where the kit kept the bytes of the menus'
    // pictures (src/ui/paint.ts, keptIo) nothing is asked again and the wait is the pictures' decoding alone:
    // the frames from the press on are read as they come, and a frame that holds is never after one that does not.
    // (A frame may stand between the wait's end and the menu's first picture: it holds nothing, shows the screen
    // before still and takes no press.)
    let after = [];
    if (fetched > 0) {
      await page.keyboard.press('Enter');
      await page.mouse.click(640, 360);
      after = await frames(2);
    }
    const all = Array.isArray(held) && Array.isArray(after) ? [...held, ...after] : [];
    const waited = all.filter((f) => f.holding);
    const lastHeld = all.map((f) => f.holding).lastIndexOf(true);
    const inOrder = all.slice(0, lastHeld + 1).every((f) => f.holding);
    say(all.length === SAMPLED + after.length && all.every((f) => f.screen === 'main_menu') && waited.every((f) => f.laid.startsWith('defeat/') && f.controls === 0) && all.filter((f) => !f.holding).every((f) => (f.laid.startsWith('main_menu/') && f.controls > 0) || (fetched === 0 && f.laid.startsWith('defeat/') && f.controls === 0))
      && all.length > 0 && all[all.length - 1].laid.startsWith('main_menu/') === (fetched === 0)
      && inOrder && (fetched === 0 ? asked === askedBefore : waited.length === all.length),
      `menus: Defeat left for Main (${fetched} of the kit's files asked of the site again and held back; ${askedBefore} asked before the ride ended${fetched === 0 ? '; the kit kept their bytes' : ''}): on ${waited.length} of ${all.length} painted frames the page says holding, the canvas keeps ${JSON.stringify([...new Set(waited.map((f) => f.laid))])} and no control can be pressed${fetched > 0 ? '; a key and a click change nothing' : '; no frame holds after one that does not, and no menu is laid on a frame that holds'}: ${JSON.stringify(all[all.length - 1] ?? held)}`);
    shut = false;
    for (const route of waiting) void route.continue();
    const came = await until(() => window.game.world().holding === false && window.game.laid() !== null && window.game.laid().startsWith('main_menu/'), 60000);
    const settled = await frames(2);
    say(came && Array.isArray(settled) && settled.every((f) => !f.holding && f.laid.startsWith('main_menu/') && f.controls > 0 && f.screen === 'main_menu'),
      `menus: the files let through, the wait ends and Main is laid with its controls: ${JSON.stringify(Array.isArray(settled) ? settled[settled.length - 1] : settled)}`);
    say(faults.length === 0, `menus: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
    await context.close();
  }

  // THE KIT IN TWO PARTS (the lead's ruling of Dec 6, 2026, 12:48 AM MT on the first load; src/ui/paint.ts
  // `Kit.take`, src/app/game.ts `kitHolds`): the live page by its own clock, every file of the kit held back on
  // the way from the site and let through only while the first screen has not stood. What is asked for after
  // the Title stands (the rest, a gang at a time, and the pictures of RIDE's mark) stays held back, and the
  // Title stands with its RIDE on its own pictures alone: no stand-in of the kit, the words in their own face.
  // A menu opened then waits for its own pictures; let through one at a time, the oldest first, it is laid
  // before the kit is whole; with all let through the kit is whole, each file asked for once.
  if (only === null || only === 'parts') {
    const name = windows[0][0];
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    /** The check's own patience, in ms: the Title, a menu's pictures, the whole kit. No number of the game. */
    const [TITLE_MS, MENU_MS, WHOLE_MS] = [30000, 30000, 120000];
    /** Every file of the kit asked of the site, in the order asked; those held back; whether all go through. */
    const order = [];
    let waiting = [];
    let open = false;
    /** Every other file of the built site's assets asked for, with the count of the kit's files asked before it. */
    const others = [];
    /** Where the register's pictures lie in the built site: the kit's folder, and each file the register names outside it (the app's icon), read from the built register. */
    const KIT_AT = 'assets/ui/kit/';
    const outside = new Set();
    // A row's file is told from the folder over the kit's (`kit/...`, `icon/...`): a word of a row that is a file of that folder in the built site, outside the kit's.
    const UI_AT = KIT_AT.slice(0, KIT_AT.length - 'kit/'.length);
    const walk = (value) => { if (typeof value === 'string') { if (!value.startsWith('kit/') && !value.includes(' ') && value.includes('/') && existsSync(at('dist', UI_AT, value))) outside.add(new URL(`${UI_AT}${value}`, site.url).pathname); } else if (value !== null && typeof value === 'object') for (const inner of Object.values(value)) walk(inner); };
    walk(JSON.parse(readFileSync(at('dist', 'assets', 'ui', 'kit', 'register.json'), 'utf8')).parts);
    const ofKit = (pathname) => pathname.includes(KIT_AT) || outside.has(pathname);
    page.on('request', (req) => { const url = new URL(req.url()); if (url.pathname.includes('assets/') && !ofKit(url.pathname)) others.push({ url: url.pathname, after: order.length }); });
    await page.route((url) => ofKit(url.pathname), (route) => { order.push(route.request().url().replace(site.url, '')); if (open) void route.continue(); else waiting.push(route); });
    const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    const until = (fn, ms, arg = null) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
    const frames = (count) => run(async (count) => {
      const g = window.game;
      const seen = [];
      for (let n = 0; n < count; n++) {
        await new Promise((next) => requestAnimationFrame(next));
        seen.push({ controls: g.controls().length, laid: g.laid(), screen: g.screen().id, whole: g.kitParts().whole, come: g.kitParts().come });
      }
      return seen;
    }, count);
    const bytesOf = (urls) => urls.reduce((sum, url) => { const file = at('dist', decodeURIComponent(url.split('?')[0]).replace(/^\//, '')); return sum + (existsSync(file) ? readFileSync(file).length : 0); }, 0);
    // THE PAGE'S OWN STAMPS (the lead's order of Dec 8, 2026, 3:31 AM MT: of the layouts of the top bars 24 were
    // asked for before the Title stood on another machine, 2 on mine, on one tree): the line below tells
    // "before" by how many of the kit's files the watcher had heard of when it heard of a bar's file, two kinds
    // of request that reach it by two roads, and the page asked for both in one task. Laid under the page: the
    // moment each script of the site began to be asked for, by the page's own clock (the browser's stamp of the
    // file), and the moment of the first picture that BEGAN with the first screen laid: the look is asked for
    // before any script of the page is read, so in every picture it is made before the page's own turn, and the
    // picture it sees the screen laid in comes after the one that laid it was painted.
    const STAMPS = '__partsStamps';
    await context.addInitScript(`(() => {
      const S = (window[${JSON.stringify(STAMPS)}] = { laidSeen: null, asks: [] });
      new PerformanceObserver((list) => { for (const entry of list.getEntries()) S.asks.push({ name: entry.name, at: entry.startTime }); }).observe({ type: 'resource', buffered: true });
      const look = (t) => { let first = false; try { first = window.game !== undefined && window.game.kitParts().first === true; } catch { first = false; } if (first) S.laidSeen = t; else requestAnimationFrame(look); };
      requestAnimationFrame(look);
    })()`);
    await page.goto(`${site.url}?mode=live&window=${name}`);
    // Until the first screen stands, what was asked for before each look is let through; what waits when the
    // look says it stands was asked for after it (the Title lacked nothing then) and stays held back.
    const firstStood = () => run(() => window.game !== undefined && window.game.kitParts().first === true);
    let stood = false;
    const began = Date.now();
    while (!stood && Date.now() - began < TITLE_MS) {
      const batch = waiting;
      waiting = [];
      stood = (await firstStood()) === true;
      if (stood) waiting = [...batch, ...waiting]; else for (const route of batch) void route.continue();
      if (!stood) await new Promise((next) => setTimeout(next, 5));
    }
    const first = order.length - waiting.length;
    const ready = stood && await until(() => window.showcase !== undefined && window.game.kitParts().come > 0 && window.game.laid() !== null, TITLE_MS);
    if (ready) await run(async () => { await window.showcase.ready; });
    const atTitle = await run(() => {
      const g = window.game;
      return { screen: g.screen().id, laid: g.laid(), ride: g.controls().filter((c) => c.id === 'menu.title.ride' && c.enabled).length, parts: g.kitParts(), kitFiles: g.standIns().screens.filter((s) => s.id === 'ui.kit.file').length, holding: g.world().holding };
    });
    const firstFiles = order.slice(0, first);
    say(ready && !atTitle.fault && atTitle.screen === 'title' && typeof atTitle.laid === 'string' && atTitle.laid.startsWith('title/') && atTitle.ride === 1
      && atTitle.parts.twoParts === true && atTitle.parts.first === true && atTitle.parts.faced === true && atTitle.parts.whole === false && atTitle.parts.come === first && first > 0 && first < atTitle.parts.asked && atTitle.kitFiles === 0,
      `parts: the Title stands with its RIDE on ${first} files of the kit (${bytesOf(firstFiles)} bytes) of the ${atTitle.parts?.asked} of this window, the ${waiting.length} asked for after it held back; the kit is not whole, the words are in their own face and no file of the kit is a stand-in: ${JSON.stringify(atTitle)}`);
    console.log(`page-check: NOTE  parts: the kit's files asked for before the Title stood: ${firstFiles.map((url) => url.split('/').pop()).join(', ').slice(0, 1200)}`);
    // The shared pack (src/app/world.ts `WorldDoor.common`): asked for when the Title stands, on a door that has the word.
    const commonBefore = others.filter((o) => o.url.includes('assets/common/') && o.after < first);
    console.log(`page-check: NOTE  parts: of the shared pack ${commonBefore.length} files were asked for before the last of the Title's own pictures${commonBefore.length > 0 ? ' (OWED: the door of this tree asks at its install; its word `common` moves it behind the Title)' : ''}; other files of the site's assets asked for by then: ${others.filter((o) => o.after < first && !o.url.includes('assets/common/')).map((o) => o.url.split('/').pop()).join(', ').slice(0, 600)}`);
    // THE LAYOUTS OF THE TOP BARS BY FAMILY AND TEXT SIZE (the same ruling, (3): "132 layouts, 1.02 megabytes; one
    // window needs 11"; src/ui/hud-top.ts): of the files of the boss's bar's layouts and the HUD's own, those
    // asked for before the Title stood are this window's family's at the page's Text size, and no other's.
    const family = await run(() => window.game.layout().family);
    // The build names a script of the layouts by the seam it is cut at (vite.config.ts): one a layout file
    // (`bar_giant_computer-<hash>.js`), or one a family, Text size and screen (`layouts-computer-boss_bar-<hash>.js`,
    // the sheets builder's cut of Dec 6, 2026). Both are read, so the line holds on either cut.
    const FAMILIES = '(computer|ipad|sideways_phone|upright_phone)';
    const barFile = (family, sized) => new RegExp(`^((bar_[a-z_]+|hud_wave)_${family}${sized}|layouts-${family}${sized}-(boss_bar|hud))-[^.]*\\.js$`);
    const barFiles = others.filter((o) => o.after <= first).map((o) => o.url.split('/').pop()).filter((file) => barFile(FAMILIES, '(_t\\d+)?').test(file));
    const notMine = barFiles.filter((file) => !barFile(family, '').test(file));
    say(typeof family === 'string' && barFiles.length > 0 && notMine.length === 0,
      `parts: of the layouts of the top bars ${barFiles.length} were asked for before the Title stood (${bytesOf(barFiles.map((file) => `assets/${file}`))} bytes), each of the ${family} at the page's Text size; of another family or size: ${notMine.length}${notMine.length ? ` (${notMine.slice(0, 4).join(', ')} ...)` : ''}`);
    // The same by the page's own stamps: no file of the top bars of another family or size began to be asked for
    // before a picture began with the first screen laid (the Title's first picture was painted by then).
    const allBars = readdirSync(at('dist', 'assets')).filter((file) => barFile(FAMILIES, '(_t\\d+)?').test(file));
    const otherBars = allBars.filter((file) => !barFile(family, '').test(file));
    await until(([files, key]) => files.every((file) => window[key].asks.some((a) => a.name.endsWith(`/${file}`))), WHOLE_MS, [otherBars, STAMPS]);
    const stamps = await run((key) => window[key], STAMPS);
    const askedAt = (file) => (stamps.asks ?? []).filter((a) => a.name.endsWith(`/${file}`)).map((a) => a.at).sort((a, b) => a - b)[0] ?? null;
    const tooSoon = otherBars.filter((file) => askedAt(file) === null || !(askedAt(file) >= stamps.laidSeen));
    const soonest = otherBars.map(askedAt).filter((t) => t !== null).sort((a, b) => a - b)[0] ?? null;
    say(typeof stamps.laidSeen === 'number' && otherBars.length > 0 && tooSoon.length === 0,
      `parts: by the page's own stamps each of the ${otherBars.length} files of the top bars of another family or size was asked for after a picture began with the first screen laid (that picture at ${typeof stamps.laidSeen === 'number' ? stamps.laidSeen.toFixed(1) : stamps.laidSeen} ms of the page, the soonest of them at ${soonest === null ? 'none' : soonest.toFixed(1)} ms); asked for before it or not at all: ${tooSoon.length}${tooSoon.length ? ` (${tooSoon.slice(0, 4).join(', ')} ...)` : ''}`);
    const SAMPLED = 30;
    const held = await frames(SAMPLED);
    say(Array.isArray(held) && held.length === SAMPLED && held.every((f) => f.screen === 'title' && f.controls > 0 && f.laid.startsWith('title/') && f.whole === false && f.come === first),
      `parts: on ${SAMPLED} painted frames with the rest held back the Title stands laid with its controls and the kit is not whole: ${JSON.stringify(Array.isArray(held) ? held[held.length - 1] : held)}`);
    // A menu opened while the rest is held back: it waits for its own pictures, the Title's picture stays and
    // nothing of it can be pressed; with those pictures alone let through it is laid, the kit still not whole.
    const menu = await run(() => window.game.moments().find((m) => m.startsWith('main_menu/')) ?? null);
    if (typeof menu !== 'string') say(false, `parts: no moment of the Main menu for this window: ${JSON.stringify(menu)}`);
    else {
      const before = order.length;
      await run((m) => { const [id, moment] = m.split('/'); window.game.openLive(id, moment); }, menu);
      const waits = await frames(SAMPLED);
      const mine = waiting.filter((route) => order.indexOf(route.request().url().replace(site.url, '')) >= before);
      say(Array.isArray(waits) && waits.every((f) => f.screen === 'main_menu' && f.whole === false) && mine.length > 0 && waits.slice(-1).every((f) => f.laid.startsWith('title/') && f.controls === 0),
        `parts: the Main menu opened with the rest held back asks for ${mine.length} files of its own; while they are held back the Title's picture stays and nothing of it can be pressed: ${JSON.stringify(Array.isArray(waits) ? waits[waits.length - 1] : waits)}`);
      // The files held back are let through one at a time, the oldest first (the menu takes its controls' other
      // states with its pictures, and one of those may be on its way already, asked for with RIDE's mark), each
      // when the one before has come, until the menu stands: it stands before the kit is whole.
      let laid = false;
      let freed = 0;
      const from = Date.now();
      while (!laid && Date.now() - from < MENU_MS) {
        const route = waiting.shift();
        if (route !== undefined) { freed += 1; const want = first + freed; void route.continue(); await until((n) => window.game.kitParts().come >= n, MENU_MS, want); }
        laid = (await run(async () => { await new Promise((next) => requestAnimationFrame(next)); return window.game.laid() !== null && window.game.laid().startsWith('main_menu/') && window.game.controls().length > 0; })) === true;
        if (!laid && route === undefined) await new Promise((next) => setTimeout(next, 5));
      }
      const atMenu = await run(() => ({ laid: window.game.laid(), controls: window.game.controls().length, parts: window.game.kitParts(), kitFiles: window.game.standIns().screens.filter((s) => s.id === 'ui.kit.file').length }));
      say(laid && !atMenu.fault && atMenu.parts.whole === false && atMenu.parts.come < atMenu.parts.asked && atMenu.kitFiles === 0 && waiting.length > 0,
        `parts: ${freed} of the files held back let through, the oldest first, the Main menu is laid with its controls while ${waiting.length} files of the rest are still held back and the kit is not whole: ${JSON.stringify(atMenu)}`);
    }
    // All let through: the kit is whole, the menus told at boot are answered, each file was asked for once.
    open = true;
    // The frames from here to the whole kit, read as they come: the screen keeps its controls on every one of them.
    const through = run(async (ms) => {
      const g = window.game;
      let bare = 0;
      let seen = 0;
      for (let waited = 0, last = null; !g.kitParts().whole && waited < ms;) {
        const now = await new Promise((next) => requestAnimationFrame(next));
        if (last !== null) waited += now - last;
        last = now;
        seen += 1;
        if (g.controls().length === 0) bare += 1;
      }
      return { seen, bare };
    }, WHOLE_MS);
    for (const route of waiting.splice(0)) void route.continue();
    const passed = await through;
    const whole = await until(() => window.game.kitParts().whole === true && window.game.world().holding === false && window.game.controls().length > 0, WHOLE_MS);
    const settled = await frames(SAMPLED);
    const end = await run(() => ({ parts: window.game.kitParts(), kitFiles: window.game.standIns().screens.filter((s) => s.id === 'ui.kit.file').length, late: window.game.lateAsks() }));
    const twice = order.filter((url, i) => order.indexOf(url) !== i);
    say(whole && !passed.fault && passed.bare === 0 && Array.isArray(settled) && settled.every((f) => f.controls > 0 && f.whole === true) && !end.fault && end.parts.come === end.parts.asked && end.kitFiles === 0,
      `parts: all let through, the kit is whole (${end.parts?.come} of ${end.parts?.asked}) and no file of it is a stand-in; the screen kept its controls on each of the ${passed.seen} painted frames on the way and on ${SAMPLED} after: ${JSON.stringify(passed)}`);
    say(twice.length === 0 && order.length === end.parts?.asked,
      `parts: each file of the register for this window was asked of the site once: ${order.length} asked, ${end.parts?.asked} in the register${twice.length ? `; twice: ${twice.slice(0, 6).join(', ')}` : ''}`);
    say(faults.length === 0, `parts: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
    await context.close();
  }

  // The World Map by the keyboard, the wheel and a drag on the built page, in each window (the lead's order of
  // Dec 3, 2026, 3:34 PM MT; tests/app/map-focus.test.ts walks it by the composer): the page's list holds each
  // control once; the arrows walk the LANDS and the land in focus is in sight (on the phones the map is moved to
  // it: game-plan/SCREENS-menus.md l.517); a wheel and a drag on the map's ground move the map where it is more
  // than its window, and nothing where it is whole.
  // THE ARROWS' RULE NOW (the lead's ruling fr7za of Dec 11, 2026, 6:20 AM MT, (a): "With keys or a controller
  // the focus moves over the lands and the land in focus is the land picked ... the stops clamp, no wrap; the ring
  // lies on plaques alone. My YES of Dec 3, 4:12 PM ... is withdrawn"; the owner's pick of the order, held by
  // tests/app/map-focus.test.ts: Right and Down come to the next land of the page's list, Left and Up to the one
  // before, and at the last and the first land a step that way is nothing). Until Dec 12, 2026 this part held the
  // rule withdrawn (each arrow, pressed once for each control, stood on every control once, ENTER and Back too).
  if (only === null || only === 'map') {
    for (const [name] of windows) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message)));
      await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
      const open = () => page.evaluate(async () => {
        await window.showcase.ready;
        const g = window.game;
        g.openScreen('title');
        g.openLive('world_map', 'realm_save_a');
        await g.draw();
        return { at: g.screen().id, all: g.controls().map((c) => ({ ...c })), size: [g.layout().widthPx, g.layout().heightPx] };
      });
      const listed = await open();
      const all = listed.all.map((c) => c.id);
      const lands = [...new Set(all.filter((id) => id.startsWith('menu.map.land.')))];
      const away = listed.all.filter((c) => !c.enabled && c.id.startsWith('menu.map.land.')).map((c) => c.id.split('.').pop());
      say(listed.at === 'world_map' && new Set(all).size === all.length && lands.length > 0 && all.includes('menu.map.enter'),
        `${name}: map: the page's list holds each control once: ${all.length} rows, ${new Set(all).size} ids, ${lands.length} lands, out of sight at first: ${away.length === 0 ? 'none' : away.join(' ')}`);
      // Each arrow pressed once for each land, from where the focus stands: the lands it is to come to are told
      // from the page's own list (the next land, or the one before, resting at the end), never typed.
      const short = (id) => String(id).split('.').pop();
      const walked = new Set();
      for (const [code, way] of [['ArrowRight', 1], ['ArrowLeft', -1], ['ArrowDown', 1], ['ArrowUp', -1]]) {
        // Where no key has moved the focus yet it stands on the land picked (the page's door `placed`).
        const from = await page.evaluate(async (ids) => { const g = window.game; await g.draw(); const on = ids.indexOf(g.focus()); return on >= 0 ? on : ids.findIndex((id) => g.placed(id)?.picked === true); }, lands);
        const due = lands.map((_, n) => lands[Math.min(lands.length - 1, Math.max(0, from + way * (n + 1)))]);
        const stood = [];
        let hidden = 0;
        for (let n = 0; n < lands.length; n++) {
          await page.keyboard.press(code);
          const on = await page.evaluate(async () => { const g = window.game; await g.draw(); const id = g.focus(); return { id, seen: g.controls().some((c) => c.id === id && c.enabled) }; });
          stood.push(on.id);
          walked.add(on.id);
          if (!on.seen) hidden += 1;
        }
        say(from >= 0 && stood.join() === due.join() && hidden === 0,
          `${name}: map: ${code} pressed ${lands.length} times from ${from < 0 ? 'no land' : short(lands[from])} comes to the ${way > 0 ? 'next land' : 'land before'} each time and rests at the ${way > 0 ? 'last' : 'first'}, each in sight (${hidden} not): ${stood.map(short).join(' ')}`);
      }
      say(lands.every((id) => walked.has(id)) && [...walked].every((id) => lands.includes(id)),
        `${name}: map: the arrows together stood on every land and on nothing else (the ring on plaques alone): ${[...walked].map(short).sort().join(' ')}`);
      // The wheel and a drag, each from the map as it opens: where the first land stands after.
      const first = lands[0];
      const where = () => page.evaluate(async (id) => { const g = window.game; await g.draw(); const c = g.controls().find((c) => c.id === id); return c === undefined ? null : { x: Math.round(c.x), y: Math.round(c.y), enabled: c.enabled }; }, first);
      const frame = await page.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
      const toPage = (p) => ({ x: frame.x + p.x / listed.size[0] * frame.width, y: frame.y + p.y / listed.size[1] * frame.height });
      // A point of the canvas on no control: the map's ground.
      const STEPS = 12;
      let ground = null;
      for (let i = 1; i < STEPS && ground === null; i++) for (let j = 1; j < STEPS && ground === null; j++) {
        const p = { x: listed.size[0] * i / STEPS, y: listed.size[1] * j / STEPS };
        if (!listed.all.some((c) => p.x >= c.x - c.width && p.x < c.x + 2 * c.width && p.y >= c.y - c.height && p.y < c.y + 2 * c.height)) ground = p;
      }
      const moves = away.length > 0;
      const reopened = await open();
      const before = await where();
      const mid = toPage({ x: listed.size[0] / 2, y: listed.size[1] / 2 });
      await page.mouse.move(mid.x, mid.y);
      await page.mouse.wheel(0, frame.height / 2);
      const wheeled = await where();
      const movedBy = (a, b) => (a === null || b === null ? null : [a.x - b.x, a.y - b.y]);
      const byWheel = movedBy(before, wheeled);
      say(reopened.at === 'world_map' && byWheel !== null && (moves ? byWheel[0] + byWheel[1] > 0 && byWheel[0] * byWheel[1] === 0 : byWheel[0] === 0 && byWheel[1] === 0),
        `${name}: map: a wheel turned over the map ${moves ? 'moves it one way' : 'moves nothing (the map is whole in its window)'}: the first land by ${JSON.stringify(byWheel)} px`);
      await open();
      const start = await where();
      let byDrag = null;
      if (ground !== null) {
        const from = toPage(ground);
        const pull = Math.min(frame.width, frame.height) / STEPS;
        await page.mouse.move(from.x, from.y);
        await page.mouse.down();
        await page.mouse.move(from.x - pull, from.y - pull, { steps: 4 });
        await page.mouse.up();
        byDrag = movedBy(start, await where());
      }
      say(ground !== null && byDrag !== null && (moves ? byDrag[0] + byDrag[1] > 0 && byDrag[0] * byDrag[1] === 0 : byDrag[0] === 0 && byDrag[1] === 0),
        `${name}: map: the ground dragged up and to the left ${moves ? 'drags the map one way' : 'moves nothing'}: the first land by ${JSON.stringify(byDrag)} px`);
      if (stills) {
        await open();
        for (let n = 0; n < lands.length - 1; n++) await page.keyboard.press('ArrowRight');
        await still(page, `${name}--world_map--focus_last_land--bound`);
      }
      say(faults.length === 0, `${name}: map: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
      await context.close();
    }
  }
  // A FINGER ON A LIST THAT SCROLLS (the lead's ruling of Dec 5, 2026, 4:14 AM MT, and 4:45 AM: "on touch, inside
  // a list that scrolls, a press on a control does not act at the press: it acts at the release if the finger has
  // not moved past a small threshold (a tap), and a finger that moves past it drags the list and picks nothing.
  // Outside a scrolling list and with a mouse nothing changes"): the World Map of the two phones, where the lands
  // are a list (upright) and a map that pans (sideways). A land picked changes the screen's moment.
  if (only === null || only === 'taps') {
    for (const [name] of windows) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, hasTouch: true });
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message)));
      await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
      const open = () => page.evaluate(async () => {
        await window.showcase.ready;
        const g = window.game;
        // The Title is drawn between, so the map opens as it first opens: a place moved before is not kept (src/app/game.ts, refresh).
        g.openScreen('title');
        await g.draw();
        g.openLive('world_map', 'realm_save_a');
        await g.draw();
        return { screen: g.screen(), all: g.controls().map((c) => ({ ...c })), touch: g.core.window().touch === true, size: [g.layout().widthPx, g.layout().heightPx] };
      });
      /** The screen and where every land stands, after a picture. */
      const stands = () => page.evaluate(async () => {
        const g = window.game;
        await g.draw();
        return { id: g.screen().id, moment: g.screen().moment, lands: Object.fromEntries(g.controls().filter((c) => c.id.startsWith('menu.map.land.')).map((c) => [c.id, [Math.round(c.x), Math.round(c.y)]])) };
      });
      /** A pointer's event at a point of the canvas, in the canvas's pixels: a finger's unless told a mouse's. */
      const pointer = (type, at, by = 'touch') => page.evaluate(({ type, at, by }) => {
        const canvas = document.getElementById('stage');
        const r = canvas.getBoundingClientRect();
        const target = type === 'pointerdown' ? canvas : window;
        target.dispatchEvent(new PointerEvent(type, { pointerId: 1, pointerType: by, button: 0, clientX: r.left + (at.x / canvas.width) * r.width, clientY: r.top + (at.y / canvas.height) * r.height, bubbles: true, cancelable: true }));
      }, { type, at, by });
      const listed = await open();
      // A window of no touch has no finger (the computer); a window whose lands all stand in sight has no list that scrolls.
      if (!listed.touch) { await context.close(); continue; }
      const seen = listed.all.filter((c) => c.enabled && c.id.startsWith('menu.map.land.'));
      const scrolls = listed.all.some((c) => !c.enabled && c.id.startsWith('menu.map.land.'));
      // The land a press picks: the first in sight whose pick, by the tool's door, changes the moment.
      let land = null;
      let picked = null;
      for (const c of seen) {
        await open();
        const moment = await page.evaluate(async (id) => { const g = window.game; g.pressControl(id); await g.draw(); return g.screen().moment; }, c.id);
        if (moment !== listed.screen.moment) { land = c; picked = moment; break; }
      }
      say(listed.screen.id === 'world_map' && land !== null, `${name}: taps: the World Map shows ${seen.length} lands in sight and a press of one picks it (the moment ${listed.screen.moment} becomes ${picked}): ${land?.id}`);
      if (land === null) { await context.close(); continue; }
      const mid = { x: land.x + land.width / 2, y: land.y + land.height / 2 };
      /** The map opened anew: the land stands where it first stood (else the points below are not the land's). */
      const anew = async () => { const o = await open(); const c = o.all.find((k) => k.id === land.id); if (c === undefined || c.x !== land.x || c.y !== land.y || !c.enabled) say(false, `${name}: taps: the map opened anew shows ${land.id} where it first stood: ${JSON.stringify(c)} for ${JSON.stringify(land)}`); return o; };
      const movedBy = (a, b) => Object.keys(a.lands).filter((id) => b.lands[id] !== undefined).map((id) => Math.abs(a.lands[id][0] - b.lands[id][0]) + Math.abs(a.lands[id][1] - b.lands[id][1])).reduce((m, v) => Math.max(m, v), 0);
      if (!scrolls) {
        // No list that scrolls: nothing changes, the finger picks at the press.
        await anew();
        await pointer('pointerdown', mid);
        const held = await stands();
        await pointer('pointerup', mid);
        say(held.moment === picked, `${name}: taps: the lands all stand in sight (no list scrolls): a finger set down on a land picks it at the press: the moment ${held.moment}`);
        say(faults.length === 0, `${name}: taps: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
        await context.close();
        continue;
      }

      // A tap: nothing at the press, the land picked at the lift.
      await anew();
      const t0 = await stands();
      await pointer('pointerdown', mid);
      const tHeld = await stands();
      await pointer('pointerup', mid);
      const tUp = await stands();
      say(tHeld.moment === t0.moment && movedBy(t0, tHeld) === 0 && tUp.moment === picked,
        `${name}: taps: a finger set down on a land picks nothing at the press (the moment ${tHeld.moment}) and picks it at the lift (${tUp.moment}, asked ${picked})`);

      // A drag begun on the land: the list goes with the finger and nothing is picked, at the press, on the way or at the lift.
      await anew();
      const d0 = await stands();
      const pull = Math.min(land.width, land.height);
      const WAY = 4;
      await pointer('pointerdown', mid);
      const dHeld = await stands();
      for (let n = 1; n <= WAY; n++) await pointer('pointermove', { x: mid.x - pull * n / WAY, y: mid.y - pull * n / WAY });
      const dWay = await stands();
      await pointer('pointerup', { x: mid.x - pull, y: mid.y - pull });
      const dUp = await stands();
      // The land under the finger goes with it one way (the list's), never farther than the finger went.
      const own = dWay.lands[land.id] === undefined ? null : [d0.lands[land.id][0] - dWay.lands[land.id][0], d0.lands[land.id][1] - dWay.lands[land.id][1]];
      say(dHeld.moment === d0.moment && dWay.moment === d0.moment && dUp.moment === d0.moment && dUp.id === 'world_map' && movedBy(d0, dWay) > 0 && movedBy(dWay, dUp) === 0
        && own !== null && own[0] * own[1] === 0 && own[0] + own[1] > 0 && own[0] + own[1] <= Math.round(pull),
        `${name}: taps: a finger set down on a land and drawn ${Math.round(pull)} px up and to the left drags the list (the land under the finger goes ${JSON.stringify(own)} px with it, the boxes of the lands to press by ${movedBy(d0, dWay)} px at most) and picks nothing (the moment at the press ${dHeld.moment}, on the way ${dWay.moment}, at the lift ${dUp.moment}; it opened at ${d0.moment})`);

      // A finger that only trembles (one pixel of the canvas) has tapped: the list has not moved and the land is picked at the lift.
      await anew();
      const w0 = await stands();
      await pointer('pointerdown', mid);
      await pointer('pointermove', { x: mid.x + 1, y: mid.y + 1 });
      const wHeld = await stands();
      await pointer('pointerup', { x: mid.x + 1, y: mid.y + 1 });
      const wUp = await stands();
      say(wHeld.moment === w0.moment && movedBy(w0, wHeld) === 0 && wUp.moment === picked,
        `${name}: taps: a finger that trembles by one pixel moves no list (${movedBy(w0, wHeld)} px), picks nothing while it is down (${wHeld.moment}) and picks the land at the lift (${wUp.moment})`);

      // A touch the browser takes away (pointercancel) picks nothing.
      await anew();
      const c0 = await stands();
      await pointer('pointerdown', mid);
      await pointer('pointercancel', mid);
      const cUp = await stands();
      say(cUp.moment === c0.moment && cUp.id === 'world_map', `${name}: taps: a touch taken away by the browser (pointercancel) picks nothing: the moment ${cUp.moment}`);

      // With a mouse nothing changes: the land is picked at the press.
      await anew();
      await pointer('pointerdown', mid, 'mouse');
      const mHeld = await stands();
      await pointer('pointerup', mid, 'mouse');
      say(mHeld.moment === picked, `${name}: taps: a mouse pressed on the same land picks it at the press: the moment ${mHeld.moment}`);

      // Outside the list nothing changes: a finger on a control of the screen's own acts at the press.
      const again = await anew();
      const outside = again.all.find((c) => c.enabled && !c.id.startsWith('menu.map.land.') && c.id !== 'menu.map.enter');
      let left = null;
      if (outside !== undefined) {
        await pointer('pointerdown', { x: outside.x + outside.width / 2, y: outside.y + outside.height / 2 });
        left = await stands();
        await pointer('pointerup', { x: outside.x + outside.width / 2, y: outside.y + outside.height / 2 });
      }
      say(outside !== undefined && left !== null && (left.id !== 'world_map' || left.moment !== again.screen.moment),
        `${name}: taps: a finger on a control outside the list (${outside?.id}) acts at the press: the screen ${again.screen.id}/${again.screen.moment} is ${left?.id}/${left?.moment} before the lift`);
      say(faults.length === 0, `${name}: taps: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
      await context.close();
    }
  }
  // The lessons on a real ride (game-plan/SCREENS-run.md, Screen 15, l.889 (1), l.907; the lead's ruling of Dec 4,
  // 2026, 2:14 AM MT: "The red test rides a FIRST ride from the Title on the built page in the four windows and for
  // the three devices and reads the lesson's screen by step"). The device is told by the device itself: a key
  // pressed on the Title, a stick of a controller moved on it, and the window's own touch where neither is.
  if (only === null || only === 'teach') {
    const SCREEN = 'teach_captions';
    // The moments of the ride's lesson by device, as src/ui/binders/teach_captions.ts names them (RIDE_MOMENTS, builtRide): names of files, no number.
    const OWN = { touch: 'teach_ride', keys: 'teach_ride', controller: 'teach_ride_controller' };
    const built = (device) => `teach_ride_${device}_not_approved`;
    /** The right trigger in the standard mapping of a controller (the W3C Gamepad's `buttons[7]`): the place of a button, no number of the game. */
    const TRIGGER = 7;
    const carried = (moment, family) => existsSync(at('src', 'ui', 'layouts', SCREEN, `${moment}_${family}.json`));
    const stood = [];
    for (const [name] of windows) {
      for (const device of ['touch', 'keys', 'controller']) {
        const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
        const page = await context.newPage();
        const faults = [];
        page.on('pageerror', (e) => faults.push(String(e.message)));
        await page.addInitScript(() => { window.__pad = null; navigator.getGamepads = () => (window.__pad ? [window.__pad] : []); });
        await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
        const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
        const opened = await run(async () => {
          await window.showcase.ready;
          const g = window.game;
          g.openScreen('title', 'first_ride');
          await g.draw();
          return { family: g.layout().family, screen: g.screen() };
        });
        // The device, by itself, on the Title.
        if (device === 'keys') await page.keyboard.press('KeyD');
        if (device === 'controller') {
          // A trigger: a button of the controller that is no press of a menu (src/app/inputs/gamepad.ts) and steers nothing.
          await run((trigger) => { window.__pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === trigger })) }; window.game.advance(1); }, TRIGGER);
          await run(() => { window.__pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) }; window.game.advance(1); });
        }
        // The first ride, read by step: the screen that stands, the picture that is laid.
        const ride = await run(async (SCREEN) => {
          const g = window.game;
          g.pressControl('menu.title.ride');
          if (g.state() === null) return { fault: 'Ride started no run.' };
          const limit = g.handLimitSteps();
          const steps = [];
          let laidAs = null;
          for (let n = 0; n < limit; n++) {
            const screen = g.screen();
            if (screen.id !== SCREEN) break;
            steps.push(`${screen.id}/${screen.moment}`);
            if (n === 0 || n % 60 === 0) {
              await g.draw();
              laidAs = laidAs === null || laidAs === g.laid() ? g.laid() : `${laidAs} then ${g.laid()}`;
            }
            g.advance(1);
          }
          await g.draw();
          return { moments: [...new Set(steps)], count: steps.length, laidAs, tick: g.state().clock.tick, after: g.screen(), laidAfter: g.laid(), steers: g.replay().inputs.filter((i) => i.type === 'steer').length };
        }, SCREEN);
        // A window with no touch tells no touch: the lesson there is the keys' (the window's own device).
        const told = device === 'touch' && opened.family === 'computer' ? 'keys' : device;
        const want = carried(built(told), opened.family) ? built(told) : OWN[told];
        const ok = !opened.fault && !ride.fault && ride.count > 0 && ride.moments.length === 1 && ride.moments[0] === `${SCREEN}/${want}` && carried(want, opened.family)
          && ride.laidAs === `${SCREEN}/${want}` && ride.after.id === 'hud' && ride.laidAfter.startsWith('hud/') && ride.steers === 0 && ride.tick === ride.count;
        say(ok, `${name}: teach: ${device}${told === device ? '' : ' (a window with no touch: the keys)'}: a first ride from the Title stands on ${SCREEN}/${want} for ${ride.count} steps unsteered, laid as it, then the HUD: ${JSON.stringify(ride).slice(0, 360)}`);
        if (ok) stood.push(ride.count);
        say(faults.length === 0, `${name}: teach: ${device}: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
        await context.close();
      }
      // The device changed in the lesson changes it at once; the first steer ends it in its step.
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      await page.addInitScript(() => { window.__pad = null; navigator.getGamepads = () => (window.__pad ? [window.__pad] : []); });
      await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
      const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
      const first = await run(async () => {
        await window.showcase.ready;
        const g = window.game;
        g.openScreen('title', 'first_ride');
        await g.draw();
        g.pressControl('menu.title.ride');
        g.advance(1);
        await g.draw();
        return { family: g.layout().family, screen: g.screen(), laid: g.laid() };
      });
      await run((trigger) => { window.__pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === trigger })) }; window.game.advance(1); }, TRIGGER);
      const withPad = await run(async () => { const g = window.game; await g.draw(); return { screen: g.screen(), laid: g.laid(), steers: g.replay().inputs.filter((i) => i.type === 'steer').length }; });
      if (stills) await still(page, `${name}--${SCREEN}--ride-controller`);
      // The controller at rest, still attached (one that goes away is the Controller Lost's, not this check's).
      await run(() => { window.__pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) }; });
      await page.keyboard.down('KeyD');
      await run(() => window.game.advance(2));
      const steered = await run(async () => { const g = window.game; await g.draw(); return { screen: g.screen(), laid: g.laid(), steers: g.replay().inputs.filter((i) => i.type === 'steer').length, tick: g.state().clock.tick }; });
      await page.keyboard.up('KeyD');
      const wantPad = carried(built('controller'), first.family) ? built('controller') : OWN.controller;
      say(!first.fault && first.screen.id === SCREEN && withPad.screen?.id === SCREEN && withPad.screen.moment === wantPad && withPad.laid === `${SCREEN}/${wantPad}` && withPad.steers === 0,
        `${name}: teach: a button of a controller pressed in the lesson turns it to the controller's at once, nothing steered: ${JSON.stringify({ first, withPad }).slice(0, 300)}`);
      say(steered.screen?.id === 'hud' && String(steered.laid).startsWith('hud/') && steered.steers > 0,
        `${name}: teach: a steering key held ends the lesson in its steps: ${JSON.stringify(steered).slice(0, 200)}`);
      await context.close();
    }
    say(stood.length > 0 && stood.every((n) => n === stood[0]), `teach: the lesson stood the same steps in every window for every device: ${JSON.stringify([...new Set(stood)])} steps`);
  }
  // A fight of each kind of the boss's bar ridden on the built page (src/ui/hud-top.ts, BarKind: the plain bar,
  // a stronger form's, a lord's, a Runner's, the Twins'), in every window. The level and the fight are the
  // first of the plan's that show the kind (window.game.barKindFights); the ride is begun as the Ride screen's
  // deed begins it (window.game.core.rideAt), with the rules' own test switch `keptAlive`, since no one
  // steers the knight. THE ONE THING SET BY HAND: the fight is called early, by the mark the loop itself sets
  // when a fight's time has come (state.due.bossWarning = the fight's place in the level's list; no fight
  // before it has been fought). From that step on everything is the real loop on the real page: the warning,
  // the ring, the boss's own module, the bar, and what the fight ends in.
  if (only === null || only === 'fights') {
    /** The check's own patience, not a number of the game: the most steps one fight is ridden for. */
    const FIGHT_PATIENCE_STEPS = 1_000_000;
    const KINDS = ['bar', 'dread', 'captioned', 'runner', 'twin'];
    const CLEAR = 'bar_level_clear';
    const GOT_AWAY = 'bar_runner_got_away';
    const oneWindow = process.argv.find((a) => a.startsWith('window='))?.slice('window='.length) ?? null;
    for (const [name] of windows.filter(([n]) => oneWindow === null || n === oneWindow)) {
      for (const kind of KINDS) {
        const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
        const page = await context.newPage();
        const faults = [];
        page.on('pageerror', (e) => faults.push(String(e.message)));
        await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
        const rode = await page.evaluate(async ({ kind, patience, clear, gotAway, wantStills }) => {
          await window.showcase.ready;
          const g = window.game;
          const pick = g.barKindFights()[kind];
          if (pick === undefined) return { fault: `no level of the data holds a fight of the kind "${kind}"` };
          g.core.rideAt(pick.level, true);
          await g.draw();
          g.state().due.bossWarning = pick.fight;
          // The end of a ride by its kind: a lord's is his first break over (the knight's own hits bring him to
          // his first gate; no later one was reached by a knight no one steers); a Runner's is the HUD back
          // after it got away; the rest end when their fight is over (the Twins' too, from the trial's head
          // origin/trial/t39 0592589f on: before it their one health stood whole under a knight no one steers).
          const stand = patience;
          const seen = [];
          const stills = [];
          const wrong = [];
          let last = null, steps = 0, held = null, breaks = 0, afterBreak = false, entryMoment = null, ended = null, pressed = 0;
          for (; steps < stand && ended === null; steps++) {
            g.advance(1);
            const st = g.state();
            const sc = g.screen();
            const at = `${sc.id}/${sc.moment}`;
            const boss = st.boss;
            const standing = boss !== null && boss.stage !== 'warning' && boss.stage !== 'dead';
            const inBreak = boss !== null && (boss.stage === 'break' || boss.pose === 'break');
            if (at !== last) {
              await g.draw();
              seen.push({ at, tick: st.clock.tick, laid: g.laid(), stage: boss?.stage ?? null, pose: boss?.pose ?? null, phase: boss?.phase ?? null });
              if (wantStills && stills.length < 8) stills.push({ at, url: document.getElementById('stage').toDataURL('image/png') });
              last = at;
            }
            if (st.run.overlay !== null) {
              // A hand that opens over the fight: its first card, as a press does. Anything else over it ends the ride.
              const card = g.controls().find((c) => c.id.startsWith('card:') && c.enabled);
              if (st.fightsDone.includes(pick.fight) || card === undefined) { ended = `overlay ${st.run.overlay.kind}`; break; }
              g.pressControl(card.id); pressed += 1;
              continue;
            }
            if (st.run.end !== null) { ended = `end ${st.run.end.route}`; break; }
            if (standing) {
              if (entryMoment === null) entryMoment = at;
              const own = sc.id === 'boss_bar' && (pick.moments.includes(sc.moment) || (kind === 'captioned' && sc.moment === clear));
              if (!own && wrong.length < 4) wrong.push(`${at} at tick ${st.clock.tick} (stage ${boss.stage}, pose ${boss.pose ?? ''})`);
              // A lord in his break shows `Guarded` and nothing else; out of it never.
              if (kind === 'captioned' && (inBreak !== (sc.moment === pick.moments[1])) && wrong.length < 4) wrong.push(`${at} at tick ${st.clock.tick} with the lord ${inBreak ? 'in' : 'out of'} his break`);
              if (inBreak) breaks += 1; else if (breaks > 0) afterBreak = true;
              if (kind === 'captioned' && afterBreak) ended = 'the first break over';
            } else if (boss === null && st.fightsDone.includes(pick.fight) && sc.id === 'hud') ended = 'the HUD back';
            else if (boss === null && st.fightsDone.includes(pick.fight) && sc.moment !== gotAway) ended = `fight over, ${at}`;
          }
          await g.draw();
          const st = g.state();
          return { pick, seen, stills, wrong, steps, ended, breaks, entryMoment, pressed, laid: g.laid(), done: st.fightsDone.includes(pick.fight), keptAlive: st.meta.start.keptAlive === true, level: st.meta.start.level, hp: st.rider.hp };
        }, { kind, patience: FIGHT_PATIENCE_STEPS, clear: CLEAR, gotAway: GOT_AWAY, wantStills: stills }).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
        const tag = `${name}: fights: ${kind}`;
        if (rode.fault) { say(false, `${tag}: ${rode.fault}`); await context.close(); continue; }
        for (const [i, shot] of rode.stills.entries()) writeFileSync(`${out}/fights--${name}--${kind}--${i}-${shot.at.replace('/', '-')}.png`, Buffer.from(shot.url.split(',')[1], 'base64'));
        const road = rode.seen.map((m) => `${m.at}@${m.tick}`).join(', ');
        const moments = rode.seen.map((m) => m.at);
        const bars = moments.filter((m) => m.startsWith('boss_bar/')).map((m) => m.slice('boss_bar/'.length));
        say(rode.keptAlive && rode.level === rode.pick.level, `${tag}: ${rode.pick.level}, fight ${rode.pick.fight} of its list, begun as the Ride's deed begins it, the knight kept alive by the rules' test switch`);
        say(moments.length > 0 && !moments[0].startsWith('boss_bar/') && !moments[0].startsWith('hud/') && rode.seen[0].stage === 'warning',
          `${tag}: the fight's warning stands first: ${moments[0]} (stage ${rode.seen[0]?.stage})`);
        say(rode.entryMoment === `boss_bar/${rode.pick.moments[0]}`, `${tag}: from the first step its boss stands the bar is the kind's own: ${rode.entryMoment} (the kind's: ${rode.pick.moments.join(', ')})`);
        say(rode.wrong.length === 0, `${tag}: while its boss stands no other screen moment than the kind's shows: ${rode.wrong.length === 0 ? 'none' : rode.wrong.join(' | ')}`);
        say(rode.seen.every((m) => m.laid === m.at), `${tag}: every screen moment of the ride is laid on the canvas when drawn: ${road}`);
        if (kind === 'captioned') {
          say(rode.breaks > 0 && bars.includes(rode.pick.moments[1]) && rode.ended === 'the first break over' && rode.seen.at(-1).phase > rode.seen.find((m) => m.at === `boss_bar/${rode.pick.moments[0]}`).phase,
            `${tag}: the knight's own hits bring the lord to his first gate: \`Guarded\` stands through his break (${rode.breaks} steps), then his bar with the next phase: ${JSON.stringify({ ended: rode.ended, steps: rode.steps, phase: rode.seen.at(-1).phase })}`);
        } else if (kind === 'runner') {
          const [running, , escaping] = rode.pick.moments;
          const order = [running, escaping, GOT_AWAY].map((m) => bars.indexOf(m));
          say(order.every((i) => i >= 0) && order[0] < order[1] && order[1] < order[2] && rode.ended === 'the HUD back' && rode.done,
            `${tag}: the clock runs out, \`Escaping\` stands, the Runner gets away, the notice stands, the HUD comes back: ${JSON.stringify({ ended: rode.ended, steps: rode.steps })}`);
        } else if (kind === 'twin') {
          say(rode.done && rode.ended !== null && bars[0] === rode.pick.moments[0] && bars.at(-1) === CLEAR && bars.length === 2,
            `${tag}: the Twins' one bar stands to their fight's end, then the clear's caption and nothing between: ${JSON.stringify({ ended: rode.ended, steps: rode.steps, bars, laid: rode.laid, handsPressed: rode.pressed })}`);
        } else {
          say(rode.done && rode.ended !== null, `${tag}: the knight's own hits end the fight: ${JSON.stringify({ ended: rode.ended, steps: rode.steps, laid: rode.laid, handsPressed: rode.pressed })}`);
        }
        say(faults.length === 0, `${tag}: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
        await context.close();
      }
    }
  }

  // THE LAND'S RULE, TOLD ONCE, ON THE BUILT PAGE (game-plan/SCREENS-run.md, Screen 19, l.1026): the first level
  // of every land that has a rule, in each window, begun by Core.rideAt with the rules' test switch `keptAlive`
  // (no one steers the knight; the land's rule comes to him). Nothing is set by hand: the meeting is the rules'
  // own event, kept by the app (ui.landRuleMetAt). The notice is drawn and read back from the canvas when it
  // comes and in its fade; it stands its stay of the world's clock and the HUD comes back; its key is kept.
  if (only === null || only === 'landrule') {
    /** The check's own patience, not a number of the game: the most steps a ride waits for the land's rule. */
    const RULE_PATIENCE_STEPS = 60_000;
    const oneWindow = process.argv.find((a) => a.startsWith('window='))?.slice('window='.length) ?? null;
    for (const [name] of windows.filter(([n]) => oneWindow === null || n === oneWindow)) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message)));
      await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
      const lands = await page.evaluate(async () => { await window.showcase.ready; return window.game.ruleLands(); });
      say(lands.length > 0, `${name}: landrule: the data holds ${lands.length} lands with a rule to tell`);
      await context.close();
      for (const row of lands) {
        const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
        const page = await context.newPage();
        const faults = [];
        page.on('pageerror', (e) => faults.push(String(e.message)));
        await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
        const rode = await page.evaluate(async ({ row, patience, wantStills }) => {
          await window.showcase.ready;
          const g = window.game;
          g.core.rideAt(row.level, true);
          // The ride's own lesson is steered away at the first step, as on any ride of a profile that came this far.
          g.core.steer(1, 0); g.advance(1); g.core.steer(0, 0);
          await g.draw();
          const NOTICE = 'land_rules';
          const wrong = [];
          const drawn = [];
          const stills = [];
          let met = null, shown = 0, covered = 0, steps = 0, after = null, lastTick = -1;
          for (; steps < patience && after === null; steps++) {
            g.advance(1);
            const st = g.state();
            const sc = g.screen();
            const at = `${sc.id}/${sc.moment}`;
            const tick = st.clock.tick;
            if (met === null) met = g.core.ui().landRuleMetAt ?? null;
            if (st.run.overlay !== null) {
              // A hand over the ride holds the world's clock: skipped, as a press does (Skip is free).
              if (met !== null && tick < met + row.stay && tick !== lastTick) { covered += 1; lastTick = tick; }
              g.pressControl('run.card.tool_skip');
              continue;
            }
            if (met === null) { if (sc.id === NOTICE && wrong.length < 4) wrong.push(`${at} at tick ${tick}, before any meeting`); continue; }
            if (tick < met + row.stay) {
              if (sc.id === NOTICE && sc.moment === row.moment) {
                shown += 1;
                // Drawn and read back at its first tick and at its last (the end of its fade).
                if (tick === met || tick === met + row.stay - 1) {
                  await g.draw();
                  drawn.push({ tick, laid: g.laid() });
                  if (wantStills) stills.push({ tick, url: document.getElementById('stage').toDataURL('image/png') });
                }
              } else if (wrong.length < 4) wrong.push(`${at} at tick ${tick}, in the notice's stay`);
            } else after = at;
          }
          await g.draw();
          return { met, shown, covered, wrong, drawn, stills, steps, after, laid: g.laid(), kept: (g.core.ui().lessonsSeen ?? []).includes(row.key), keptAlive: g.state().meta.start.keptAlive === true, level: g.state().meta.start.level };
        }, { row, patience: RULE_PATIENCE_STEPS, wantStills: stills }).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
        const tag = `${name}: landrule: LA${row.land}`;
        if (rode.fault) { say(false, `${tag}: ${rode.fault}`); await context.close(); continue; }
        for (const shot of rode.stills) writeFileSync(`${out}/landrule--${name}--la${row.land}--tick-${shot.tick}.png`, Buffer.from(shot.url.split(',')[1], 'base64'));
        say(rode.keptAlive && rode.level === row.level && rode.met !== null, `${tag}: ${row.level}, begun as the Ride's deed begins it, the knight kept alive by the rules' test switch; the rules say the rule was met at tick ${rode.met} (${rode.steps} steps ridden)`);
        say(rode.wrong.length === 0 && rode.shown > 0 && rode.shown + rode.covered === row.stay,
          `${tag}: the notice ${row.moment} stands from the meeting for the whole stay of ${row.stay} ticks (${rode.shown} shown, ${rode.covered} held under a hand), and nothing else in it: ${rode.wrong.length === 0 ? 'none' : rode.wrong.join(' | ')}`);
        say(rode.drawn.length > 0 && rode.drawn.every((d) => d.laid === `land_rules/${row.moment}`), `${tag}: the notice is laid on the canvas when drawn, at its first tick and its last: ${rode.drawn.map((d) => `${d.laid}@${d.tick}`).join(', ')}`);
        say(rode.after !== null && rode.after.startsWith('hud/') && rode.laid === rode.after && rode.kept, `${tag}: after its stay the HUD is back (${rode.after}, laid ${rode.laid}) and its key is among the lessons seen: ${rode.kept}`);
        say(faults.length === 0, `${tag}: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
        await context.close();
      }
    }
  }

  // THE STEPS OF MOUSE CONTROL (the lead's cm312 (2), cm314 (1) and cm317 (1) of Dec 17, 2026). The parts below
  // reach a value of Mouse control from whichever value they find, where they once counted clicks from the
  // start value, or took it with no step, and broke each time that value moved. The choices and their order
  // are the plan's own, read here from the table the page reads its rows from (src/data/plan-tables/
  // GAME-PLAN-settings.json, the columns `Setting name` and `Range or choices`; src/ui/settings-rows.ts): no
  // value is typed here. A step is one click of an end of the stepper, back or on, toward the value wanted by
  // that order; it is waited for as the old lines waited, and a step that does not come ends the walk short,
  // so the say that reads where the walk ends falls.
  const mouseModeSteps = (run, until, click) => {
    const ENDS = ['setting:mouse_control_mode:less', 'setting:mouse_control_mode:more'];
    const CHOICES = (() => {
      for (const t of JSON.parse(readFileSync(at('src', 'data', 'plan-tables', 'GAME-PLAN-settings.json'), 'utf8')).tables ?? []) {
        const name = (t.header ?? []).indexOf('Setting name'), list = (t.header ?? []).indexOf('Range or choices');
        const row = name < 0 || list < 0 ? undefined : (t.rows ?? []).find((r) => r[name] === '`mouse_control_mode`');
        if (row !== undefined) return [...String(row[list]).matchAll(/`([^`]+)`/g)].map((m) => m[1]);
      }
      return [];
    })();
    // The page gives an empty list of controls while it is not yet laid anew (src/app/game.ts, `controlsNow`), so
    // every click and every read of a row waits first for an end of the stepper to be laid and to take a press.
    const laid = () => until((ends) => window.game.controls().some((c) => ends.includes(c.id) && c.enabled), 20000, ENDS);
    const mode = () => run(() => String(window.game.core.store.setting('mouse_control_mode')));
    /** One step toward `want` by the plan's order: the click, and whether the value then changed; null where there is no step to make. */
    const step = async (want) => {
      await laid();
      const was = await mode(), here = CHOICES.indexOf(was), there = CHOICES.indexOf(want);
      if (here < 0 || there < 0 || here === there) return null;
      const id = ENDS[there > here ? 1 : 0];
      const went = await click(id);
      const moved = went && (await until((was) => String(window.game.core.store.setting('mouse_control_mode')) !== was, 20000, was));
      return { id, went, moved };
    };
    /**
     * A walk to `want`, a step at a time, no more steps than the plan has choices: the values met. `told` takes
     * each click that moved. `ahead`, where given, is read ahead of each step, and the walk keeps the read made
     * ahead of the step that reached `want`.
     */
    const walk = async (want, told = null, ahead = null) => {
      const met = [await mode()];
      let read = null;
      for (let n = 0; n < CHOICES.length && met.at(-1) !== want; n += 1) {
        await laid();
        const now = ahead === null ? null : await ahead();
        const s = await step(want);
        if (s === null || !s.moved) break;
        told?.push([s.id, s.went]);
        met.push(await mode());
        if (met.at(-1) === want) read = now;
      }
      return { met, read };
    };
    /** The control set at `from` by its own steps, from wherever it stands: by which steps, in words. */
    const setAt = async (from) => {
      const was = await mode(), { met } = await walk(from);
      return met.length === 1 ? 'as it stood' : `${met.length - 1} ${CHOICES.indexOf(from) < CHOICES.indexOf(was) ? 'back' : 'on'}`;
    };
    /** The walk `to` made from the value the page is found at, then from each choice of the plan, each set by steps of the control itself and by no other means. */
    const fromEach = async (to) => {
      const found = await mode();
      const walks = [{ from: found, began: found, how: 'as found', ...(await to()), ends: await mode() }];
      for (const from of CHOICES) {
        const how = await setAt(from);
        walks.push({ from, began: await mode(), how, ...(await to()), ends: await mode() });
      }
      return { found, walks };
    };
    /** Whether every walk began at its value and ends at `want`, one walk for the value found and one for each choice of the plan. */
    const allEnd = (want, found, walks) => CHOICES.includes(want) && CHOICES.includes(found) && walks.length === CHOICES.length + 1
      && walks.every((w, i) => w.began === w.from && w.ends === want && (i === 0 || w.from === CHOICES[i - 1]));
    return { CHOICES, laid, mode, walk, fromEach, allEnd };
  };

  // THE MOUSE ALONE (game-plan/GAME-PLAN-settings.md l.274, LR90; BALANCE-feel.md l.282): on the built live page
  // in the computer's window, by real presses and moves of a mouse and nothing else: the Settings' gear on the
  // Title, Controls, Mouse control to Steer (and, the second time, Hold click to steer), Back, Ride. Then the
  // knight rides toward the pointer beyond the dead zone and stands with the pointer on him; with Hold click to
  // steer he rides only while the left button is held on the field, and a press on a control of the interface
  // (Pause) does not steer. The distances are the data's; the pointer is laid by the view's rectangle.
  if (only === null || only === 'mouse') {
    const name = windows[0][0];
    for (const hold of [false, true]) {
      const tag = `${name}: mouse${hold ? ', Hold click to steer' : ''}`;
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      await context.addInitScript(OWN_PAUSE_WATCH);
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message)));
      const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
      const until = (fn, ms, arg = null) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
      /** The middle of a control of the screen showing, in the page's own points; null where it is not laid or takes no press. */
      const middle = (id) => run((id) => {
        const c = document.getElementById('stage');
        const r = c.getBoundingClientRect();
        const k = window.game.controls().find((b) => b.id === id && b.enabled && !b.unseen);
        return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height } : null;
      }, id);
      const click = async (id) => { const at = await middle(id); if (at === null || at.fault) return false; await page.mouse.click(at.x, at.y); return true; };
      /** The ride as the rules hold it, and where a point `ahead` L to the knight's right lies on the page. */
      const ride = (ahead = 0) => run((ahead) => {
        const g = window.game;
        const s = g.state();
        if (s === null) return null;
        const c = document.getElementById('stage');
        const r = c.getBoundingClientRect();
        const data = g.core.data;
        const px = (x, y) => ({ x: r.left + ((x - (s.view.x - s.view.w / 2)) / s.view.w) * r.width, y: r.top + ((y - (s.view.y - s.view.h / 2)) / s.view.h) * r.height });
        return {
          tick: s.clock.tick, screen: g.screen(), steer: { ...s.rider.steer }, pos: { ...s.rider.pos }, speed: Math.hypot(s.rider.vel.x, s.rider.vel.y), full: s.build.derived.mountSpeed,
          overlay: s.run.overlay !== null, at: px(s.rider.pos.x + ahead, s.rider.pos.y),
          deadzone: data.number('mouse_steer_deadzone_L'), fullL: data.number('mouse_steer_full_L'), fullTilt: data.number('steer_full_tilt'),
          settle: Math.ceil((data.number('rider_accel_s') + data.number('rider_stop_s')) * data.stepHz),
        };
      }, ahead);
      /** Wait until the rules have stepped `steps` ticks more. */
      const stepped = async (steps) => { const from = (await ride())?.tick ?? 0; return until((to) => (window.game.state()?.clock.tick ?? 0) >= to, 20000, from + steps); };
      const tilt = (r) => Math.hypot(r.steer.x, r.steer.y);
      /** The float's own slack under the full speed (a rounding of arithmetic, not a number of the game). */
      const SLACK = 1e-9;

      await page.goto(`${site.url}?mode=live&window=${name}`);
      await run(async () => { await window.showcase.ready; });
      await liveLays(page, tag);
      // The route, by clicks alone.
      const route = [];
      route.push(['settings', await click('settings')]);
      await until(() => window.game.screen().id === 'settings' && window.game.controls().some((c) => c.id === 'menu.settings.group_controls' && c.enabled), 20000);
      route.push(['menu.settings.group_controls', await click('menu.settings.group_controls')]);
      const walker = mouseModeSteps(run, until, click);
      await walker.laid();
      // THE WALK ENDS AT STEER FROM WHICHEVER VALUE IT FINDS (the lead's cm314 of Dec 17, 2026, (1)). Ahead of each
      // step it reads whether Hold click to steer takes no press, and keeps the read made ahead of the step that
      // reached Steer (the lead's cm317, (2)(viii)). That row is dim at every value but Steer, so a walk found at
      // Steer first steps off it, to the plan's next choice or else the one before, and comes back.
      const holdDim = async () => (await middle('setting:mouse_steer_hold_required')) === null;
      const toSteer = async () => {
        const met = [await walker.mode()];
        if (met[0] === 'steer') {
          const i = walker.CHOICES.indexOf('steer'), off = walker.CHOICES[i + 1] ?? walker.CHOICES[i - 1];
          if (off !== undefined) met.push(...(await walker.walk(off, route)).met.slice(1));
        }
        const back = await walker.walk('steer', route, holdDim);
        return { met: [...met, ...back.met.slice(1)], dim: back.read };
      };
      const { found, walks } = await walker.fromEach(toSteer);
      const dimmed = walks.every((w) => w.dim === true);
      say(walker.allEnd('steer', found, walks),
        `${tag}: the walk ends at Steer from the value it found (${found}) and from each choice of Mouse control as the plan holds them (${walker.CHOICES.join(', ')}), each set by steps of the control itself, back or on; dim tells whether Hold click to steer took no press ahead of the step that reached Steer: ${JSON.stringify(walks)}`);
      await until(() => window.game.controls().some((c) => c.id === 'setting:mouse_steer_hold_required' && c.enabled), 20000);
      if (hold) route.push(['setting:mouse_steer_hold_required', await click('setting:mouse_steer_hold_required')]);
      const set = await run(() => ({ mode: String(window.game.core.store.setting('mouse_control_mode')), hold: String(window.game.core.store.setting('mouse_steer_hold_required')) }));
      route.push(['back', await click('back')]);
      await until(() => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === 'menu.title.ride' && c.enabled), 20000);
      route.push(['menu.title.ride', await click('menu.title.ride')]);
      const riding = await until(() => window.game.state() !== null && window.game.state().clock.tick > 0, 60000);
      say(route.every(([, went]) => went) && riding && dimmed && set.mode === 'steer' && (set.hold === 'on') === hold,
        `${tag}: the route by clicks alone: ${route.map(([id, went]) => `${id}${went ? '' : ' (NOT LAID)'}`).join(', ')}; Hold click to steer took no press before Steer: ${dimmed}; the settings then: ${JSON.stringify(set)}; the ride begun: ${riding}`);

      // The ride's lesson draws the mouse's own icon, by the way it steers (the device told at the press of Ride).
      // The ride's first pictures are the ones a software card stalls on (row O2009); a Pause of the page's own
      // is resumed by the watch within a picture (OWN_PAUSE_WATCH), and the lesson is read when none stands.
      await until(() => window.game.screen().id !== 'pause', 20000);
      const first = await ride();
      const lesson = `teach_ride_mouse_${hold ? 'hold' : 'point'}`;
      const device = await run(() => window.game.core.ui().lesson?.device ?? null);
      // With Hold click to steer nothing rides until the button is held, and the lesson stands. Without it the
      // pointer, still where Ride was pressed, steers from the first step, and the lesson "fades as soon as the
      // player steers" (game-plan/SCREENS-run.md l.907): the device told is read, and that he rode at once.
      if (hold) say(first !== null && !first.fault && device === 'mouse_hold' && first.screen.id === 'teach_captions' && String(first.screen.moment).startsWith(lesson), `${tag}: the device told is ${device} and the ride's lesson is the mouse's (${lesson}): ${JSON.stringify(first?.screen)}`);
      else say(first !== null && !first.fault && device === 'mouse_point' && (first.screen.id === 'hud' ? tilt(first) > 0 : String(first.screen.moment).startsWith(lesson)), `${tag}: the device told is ${device}; the pointer, where Ride was pressed, steers from the first step, so the lesson (${lesson}) is over at once: ${JSON.stringify({ screen: first?.screen, steer: first?.steer })}`);
      if (stills) await page.screenshot({ path: `${out}/mouse--${name}--${hold ? 'hold' : 'point'}--lesson.png` });

      // The pointer on the knight: inside the dead zone he stands.
      let r = await ride(0);
      await page.mouse.move(r.at.x, r.at.y);
      await stepped(r.settle * 2);
      const onHim = await ride(0);
      say(tilt(onHim) === 0 && onHim.speed === 0, `${tag}: the pointer on the knight (inside ${onHim.deadzone} L): no steer and no speed: ${JSON.stringify({ steer: onHim.steer, speed: onHim.speed })}`);

      // The pointer beyond the full distance, to his right.
      const beyond = r.fullL + (r.fullL - r.deadzone);
      r = await ride(beyond);
      await page.mouse.move(r.at.x, r.at.y, { steps: 3 });
      await stepped(r.settle * 2);
      const far = await ride(0);
      if (!hold) {
        say(far.steer.x > 0 && far.speed >= far.full - SLACK && far.pos.x > onHim.pos.x,
          `${tag}: the pointer ${beyond} L to his right (the full distance is ${far.fullL} L): he rides to it at the full speed: ${JSON.stringify({ steer: far.steer, speed: far.speed, full: far.full, from: onHim.pos.x, to: far.pos.x })}`);
      } else {
        say(tilt(far) === 0 && far.speed === 0 && far.pos.x === onHim.pos.x, `${tag}: the pointer ${beyond} L to his right, no button held: no steer, he stands: ${JSON.stringify({ steer: far.steer, speed: far.speed })}`);
        await page.mouse.down();
        await stepped(r.settle * 2);
        const held = await ride(0);
        say(held.steer.x > 0 && held.speed >= held.full - SLACK && held.pos.x > far.pos.x,
          `${tag}: the left button held on the field: he rides to the pointer at the full speed: ${JSON.stringify({ steer: held.steer, speed: held.speed, full: held.full, from: far.pos.x, to: held.pos.x })}`);
        await page.mouse.up();
        await stepped(r.settle * 2);
        const let_go = await ride(0);
        say(tilt(let_go) === 0 && let_go.speed === 0, `${tag}: the button let go: no steer, he stands: ${JSON.stringify({ steer: let_go.steer, speed: let_go.speed })}`);
      }

      // A press on a control of the interface (Pause) does not steer: the press is the control's.
      const pauseId = await run(() => window.game.controls().find((c) => c.enabled && !c.unseen && /pause/.test(c.id))?.id ?? null);
      const pauseAt = pauseId === null ? null : await middle(pauseId);
      if (pauseAt === null) say(false, `${tag}: the HUD lays no Pause to press: ${JSON.stringify(pauseId)}`);
      else {
        // Brought back onto the knight first, so nothing rides while the pointer goes to the control.
        r = await ride(0);
        if (hold) { await page.mouse.move(pauseAt.x, pauseAt.y, { steps: 3 }); }
        else { await page.mouse.move(r.at.x, r.at.y); await stepped(r.settle * 2); await page.mouse.move(pauseAt.x, pauseAt.y); }
        const before = await ride(0);
        await page.mouse.down();
        const paused = await until(() => window.game.screen().id === 'pause', 20000);
        const under = await ride(0);
        await page.mouse.up();
        say(paused && (hold ? tilt(under) === 0 && under.pos.x === before.pos.x && under.pos.y === before.pos.y : under.tick - before.tick <= r.settle),
          `${tag}: a press on ${pauseId}: the Pause opens${hold ? ' and the press steered nothing (he stands where he stood)' : ''}: ${JSON.stringify({ screen: under.screen, steer: under.steer, ticks: under.tick - before.tick })}`);
      }
      await ownResumed(page, tag);
      say(faults.length === 0, `${tag}: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
      await context.close();
    }
  }

  // THE TOLD FACING SIDE (R101, the input `face`; game-plan/GAME-PLAN-systems.md l.93, D4; GAME-PLAN-settings.md
  // l.49, l.51, l.279): on the built live page in the computer's window. By the mouse: Mouse control set to Face
  // by clicks, then the pointer's side of the knight is told, held when the pointer leaves the window (kit/addenda/065,
  // rule 3: its last place holds), and
  // the mouse steers nothing (the keys do). By the controller: Right-stick facing turned on by a click, then the
  // right stick's lean past the dead zone is told and its letting go takes it away. What is read is the rules'
  // own: state.rider.faceTold and the ride's log. The dead zone and the distance are the data's.
  if (only === null || only === 'face' || only === 'gap') {
    const name = windows[0][0];
    // THE FIELD BY THE PAGE'S OWN WORD (the lead's cm388 of Dec 17, 2026): the screens the page itself rides on, read
    // from src/ui/flow.ts `LIVE_SCREENS` as it stands in the tree (src/app/game.ts `ground`: a ride and one of these);
    // none is typed here. Where the line is not found the list is empty and every telling below is no reading.
    const LIVE = (/export const LIVE_SCREENS: readonly string\[\] = \[([^\]]*)\];/.exec(readFileSync(at('src', 'ui', 'flow.ts'), 'utf8'))?.[1] ?? '').split(',').map((w) => w.trim().replace(/^'|'$/g, '')).filter((w) => w !== '');
    // THE SIX RIDES (the lead's cm415 and cm417 of Dec 17, 2026; floor reader 5's terms of 2:44:59 PM and his ordered
    // inventory of 2:48:02 PM). WHY: the ride of log 4c13cf81 waited at its first hand's checkpoint with nothing
    // sent (299 steps by the mouse, 376 by the stick) and each of the two long rides then stood on the screen defeat
    // before its last tellings (stamps at tick 1,414 and 1,104); eight tellings were refused by the helper and one
    // say of a rule printed PASS over a refused telling. WHAT: the same tellings, each once and in its old order,
    // ride on SIX fresh rides, A to C by the mouse and D to F by the right stick, each with the whole route, its
    // says and its close as they stood. A state the old ride handed on is laid anew by a deed the text had (a wake
    // by the deed of 6 in B, of 14 in C, of 29 in F; the walk over the Pause and the three tellings 23 to 25 again
    // in E). The first hand's checkpoint is the helper as it stood, called where it stood in A and in D, and in B and
    // E at a place where the pointer is silent and nothing is told. No deed, wait, guard, clock, seed, route or
    // number of the game is turned; no deed is made within a checkpoint.
    // `PLAN`: every member of each ride in its order, TYPED FROM THE PLAN and held against what the helpers
    // themselves lay (`member`, `ridden`). `tell`: one of the 33 tellings that stood (each once); `wake`: a telling
    // added to lay a told side anew (3); `again`: a telling of D made again in E (3): 39 readings. The others are
    // no readings and are members of their ride's group all the same: `walk` (the clicks of a walk, answered for
    // by `walked`), `door` (a Pause opened and closed), `key` (the block of the key), `pause` (the deed under the
    // Pause), `checkpoint` (the first hand's).
    const ROUTE = ['walk', 'the route, by clicks alone'];
    const OVER = [['door', 'the Pause opened, each click of the walk laid, back to the Pause and on to the ride'], ['walk', 'the walk over the Pause to Face, by clicks']];
    const PLAN = {
      A: [
        ROUTE,
        ['tell', 'the pointer where the click of Ride left it'],
        ['tell', 'a move shorter than the dead zone'],
        ['tell', 'a move of a pointer the browser calls touch'],
        ['tell', 'a move of a pointer the browser calls pen'],
        ['tell', 'the pointer moved straight over him, the first move of the ride past the dead zone'],
        ['checkpoint', 'behind the first wake straight over him, before the pointer to his right and to his left'],
        ['tell', 'the pointer to his right'],
        ['tell', 'the pointer to his left'],
        ['tell', 'the pointer out of the window'],
        ['tell', 'the pointer back, to his right'],
      ],
      B: [
        ROUTE,
        ['wake', 'the pointer to his right, the wake of this ride'],
        ['key', 'a key held to the left while the pointer tells'],
        ['tell', 'the pointer within the dead zone of the knight, on his left'],
        ['tell', 'a touch that lands on the field and lifts'],
        ['tell', 'the pointer still behind the touch'],
        ['checkpoint', 'behind the pointer lying still behind the touch, before the move shorter than the dead zone'],
        ['tell', 'a move shorter than the dead zone behind the touch'],
        ['tell', 'the pointer moved again, to his left'],
      ],
      C: [
        ROUTE,
        ['wake', 'the pointer moved again, to his left, the wake of this ride'],
        ['tell', 'a second touch that lands and lifts'],
        ['pause', 'the pointer moved far to his right under the Pause'],
        ['door', "the Pause opened and closed by the page's own door"],
        ['tell', 'the pointer where it lay under the Pause'],
        ['tell', 'the pointer moved again, to his left, behind the Pause'],
      ],
      D: [
        ROUTE,
        ['tell', 'the right stick inside the dead zone'],
        ['tell', 'the right stick to the right'],
        ['tell', 'the right stick to the left'],
        ['tell', 'the right stick straight up'],
        ['tell', 'the right stick let go'],
        ...OVER,
        ['checkpoint', 'behind the walk over the Pause to Face, before the pointer moved far to his right, then far to his left'],
        ['tell', 'the pointer moved far to his right, then far to his left'],
        ['tell', 'the right stick leaned to the right, the pointer not moved'],
        ['tell', 'the right stick let go, the pointer not moved'],
      ],
      E: [
        ROUTE,
        ...OVER,
        ['again', 'the pointer moved far to his right, then far to his left'],
        ['again', 'the right stick leaned to the right, the pointer not moved'],
        ['again', 'the right stick let go, the pointer not moved'],
        ['tell', 'the pointer still behind the stick'],
        ['checkpoint', 'behind the pointer lying still behind the stick, before the move shorter than the dead zone'],
        ['tell', 'a move shorter than the dead zone behind the stick'],
        ['tell', 'the pointer moved again, straight under him, behind the stick'],
        ['tell', 'the pointer moved again, to his right'],
      ],
      F: [
        ROUTE,
        ...OVER,
        ['wake', 'the pointer moved again, to his right, the wake of this ride'],
        ['tell', 'the left stick leaned to the right, the pointer not moved'],
        ['tell', 'the left stick let go, the pointer not moved'],
        ['tell', 'the pointer still behind the left stick'],
        ['tell', 'the pointer moved again, far to his right, then far to his left'],
      ],
    };
    /** The kinds of the plan that are readings, and how many of each the lead's ruling holds (cm415, cm417): typed from the plan, no number of the game. */
    const READS = ['tell', 'wake', 'again'];
    const HELD = { tell: 33, wake: 3, again: 3 };
    /** A reading the helper did not refuse: it carries its list `unknown`, and the list is empty. Anything else is refused. */
    const valid = (t) => t !== null && typeof t === 'object' && Array.isArray(t.unknown) && t.unknown.length === 0;
    // NO SAY OF A RULE PRINTS PASS OVER A READING THE HELPER REFUSED (the lead's cm414 (4) and cm415; floor reader
    // 5's term 3: log 4c13cf81 l.108 printed PASS on the Pause over the refused telling of l.107, and log 2f3e08be
    // l.98 over that of l.97). `reads`: every reading the say's clause reads. Where each is valid the say is the say
    // it was, clause and words; where one is refused it falls by words of its own, NO CREDIT, and no fall of its rule.
    const ruled = (tag, reads, ok, text) => {
      const no = reads.filter((t) => !valid(t)).map((t) => String(t?.what ?? 'no reading'));
      if (no.length > 0 || reads.length === 0) return [false, `${tag}: NO CREDIT, UNKNOWN OF THE PAGE, no fall of a rule: this say reads ${reads.length} readings and the helper refused ${no.length} of them (${no.map((w) => `"${w}"`).join(', ')}): it prints no PASS and tells no fall of its rule; its words were: ${text}`];
      return [ok, text];
    };
    // THE GROUP OF A RIDE (cm415; floor reader 5's term 4): the members the helpers laid in this ride against the
    // plan's, by kind, name and order, each not refused. Each `why` begins with a word of its own and a colon.
    const grouped = (plan, parts) => {
      const why = parts.filter((p) => !valid(p)).map((p) => `refused: the ${p?.kind} "${p?.what}"`);
      const want = plan.map(([kind, what]) => `${READS.includes(kind) ? 'tell' : kind}: ${what}`);
      const got = parts.map((p) => `${p?.kind}: ${p?.what}`);
      for (const w of new Set(want)) { const n = got.filter((g) => g === w).length; if (n !== 1) why.push(`${n === 0 ? 'missing' : 'twice'}: the member "${w}" was laid ${n} times`); }
      for (const g of new Set(got)) if (!want.includes(g)) why.push(`stray: a member no plan names: "${g}"`);
      if (why.length === 0 && JSON.stringify(got) !== JSON.stringify(want)) why.push('order: the members do not stand in the order of the plan');
      return why;
    };
    // THE INVENTORY (cm415: "inventory names/order/identities of all 33 originals and six added readings
    // independently, plus each close/stall, not counts alone"; floor reader 5's term 5): the readings the helper
    // itself laid, by ride, name and order, against the plan's; each group said once; each ride's page closed once
    // with one STALLS line of a page that answered (tests/app/stall-watch.mjs `stallsHeld` says once where it lays
    // that line). It falls on a name missing, twice, strange or out of its place.
    const inventory = (plan, ridden, groups, closes) => {
      const why = [];
      const legs = Object.keys(plan);
      const named = (kind) => legs.flatMap((leg) => plan[leg].filter(([k]) => k === kind).map(([, what]) => what));
      if (READS.some((kind) => named(kind).length !== HELD[kind]) || new Set(named('tell')).size !== HELD.tell || named('again').some((what) => !named('tell').includes(what))) why.push(`plan: the plan does not hold ${JSON.stringify(HELD)}, the old ones each once: ${JSON.stringify(Object.fromEntries(READS.map((kind) => [kind, named(kind).length])))}`);
      const want = legs.flatMap((leg) => plan[leg].filter(([kind]) => READS.includes(kind)).map(([, what]) => `${leg}: ${what}`));
      const got = ridden.map((t) => `${t.leg}: ${t.what}`);
      for (const w of want) { const n = got.filter((g) => g === w).length; if (n !== 1) why.push(`${n === 0 ? 'missing' : 'twice'}: the reading "${w}" was ridden ${n} times`); }
      for (const g of new Set(got)) if (!want.includes(g)) why.push(`stray: a reading no plan names: "${g}"`);
      if (why.length === 0 && JSON.stringify(got) !== JSON.stringify(want)) why.push('order: the readings do not stand in the order of the plan');
      for (const leg of legs) { const n = groups.filter((g) => g === leg).length; if (n !== 1) why.push(`${n === 0 ? 'group-missing' : 'group-twice'}: the group ${leg} was said ${n} times`); }
      for (const g of new Set(groups)) if (!legs.includes(g)) why.push(`group-stray: a group no plan names: "${g}"`);
      for (const leg of legs) { const c = closes.filter((k) => k.leg === leg); if (c.length !== 1 || c[0].lines !== 1 || c[0].gone !== false) why.push(`close: the page of ride ${leg}: ${JSON.stringify(c)}: one close with one STALLS line of a page that answered is looked for`); }
      return why;
    };
    /** What the helpers laid in the rides: the readings (`tell`), the groups said, the pages closed. */
    const ridden = [];
    const groups = [];
    const closes = [];
    // `gap`: the helper of the tellings asked of itself in the driven drive (part F below); it rides with the whole
    // check and by `only=gap`, and not by `only=face`.
    for (const leg of [...(only === 'gap' ? [] : Object.keys(PLAN)), ...(only === 'face' ? [] : ['gap'])]) {
      const by = leg === 'gap' ? 'gap' : 'ABC'.includes(leg) ? 'mouse' : 'stick';
      const began = Date.now();
      const tag = `${name}: ${by === 'gap' ? 'the stamps of a telling, in the driven drive' : `face by the ${by === 'mouse' ? 'mouse' : 'right stick'}, ride ${leg} of six`}`;
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      await context.addInitScript(OWN_PAUSE_WATCH);
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message)));
      // The controller of this check: both sticks at rest, no button down; `aim` leans its right stick.
      // THE STAMPS (the lead's cm387 of Dec 17, 2026, part C; this check's own, the page's code hears nothing of
      // them): every event of a pointer the page can hear is stamped in its own task, before the page's own ears
      // (capture, at the window), with its type, kind, place, whether the browser made it (`real`), the screen, whether
      // a ride stands and the tick. A pointer's leaving is stamped where the page listens for it (the document's root).
      // A lean of the pad is stamped at the first asking of the pads behind it (the page asks once a picture, src/app/
      // game.ts `pollPad`). A hand is stamped by `handAway` below before it is answered.
      await page.addInitScript((there) => {
        window.__aim = [0, 0];
        window.__stamps = [];
        window.__padDue = false;
        window.__stamp = (of) => {
          let screen = null;
          let rides = false;
          let tick = null;
          try { const g = window.game; if (g) { screen = g.screen(); const s = g.state(); rides = s !== null; tick = s === null ? null : s.clock.tick; } } catch { /* the page is not up yet */ }
          window.__stamps.push({ n: window.__stamps.length, ...of, screen, rides, tick });
        };
        for (const type of ['pointermove', 'pointerdown', 'pointerup', 'pointercancel', 'pointerleave']) {
          window.addEventListener(type, (e) => { if (type !== 'pointerleave' || e.target === document.documentElement) window.__stamp({ type, kind: e.pointerType, x: e.clientX, y: e.clientY, real: e.isTrusted }); }, true);
        }
        const pad = { connected: true, get axes() { return [0, 0, window.__aim[0], window.__aim[1]]; }, buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
        navigator.getGamepads = () => { if (window.__padDue === true) { window.__padDue = false; window.__stamp({ type: 'pad', axes: [...pad.axes] }); } return there ? [pad] : []; };
      }, by === 'stick');
      const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
      const until = (fn, ms, arg = null) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
      const middle = (id) => run((id) => {
        const c = document.getElementById('stage');
        const r = c.getBoundingClientRect();
        const k = window.game.controls().find((b) => b.id === id && b.enabled && !b.unseen);
        return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height } : null;
      }, id);
      // Where the last click lay on the page: the pointer lies there until it is moved (kit/addenda/065, rule 3).
      let clicked = null;
      // `lies`: where the pointer lies as this check last sent it, the place a move of steps begins at (playwright-core
      // lib/coreBundle.js `Mouse.move`: nought and nought on a page not yet moved on). `clicks`: the clicks since the last answer for a walk.
      let lies = { x: 0, y: 0 };
      const clicks = [];
      const click = async (id) => { const at = await middle(id); if (at === null || at.fault) return false; await page.mouse.click(at.x, at.y); clicked = at; lies = { x: at.x, y: at.y }; clicks.push(id); return true; };
      /** The ride as the rules hold it: the told side, the log's `face` and `steer` inputs, and where a point `ahead` L to the knight's right lies on the page. */
      const ride = (ahead = 0) => run((ahead) => {
        const g = window.game;
        const s = g.state();
        if (s === null) return null;
        const c = document.getElementById('stage');
        const r = c.getBoundingClientRect();
        const inputs = g.replay().inputs;
        const faces = inputs.filter((i) => i.type === 'face');
        return {
          tick: s.clock.tick, told: s.rider.faceTold ?? null, faces: faces.length, last: faces.at(-1) ?? null, steers: inputs.filter((i) => i.type === 'steer').length, steer: { ...s.rider.steer },
          lastSteer: inputs.filter((i) => i.type === 'steer').at(-1) ?? null, screen: g.screen(),
          at: { x: r.left + ((s.rider.pos.x + ahead - (s.view.x - s.view.w / 2)) / s.view.w) * r.width, y: r.top + ((s.rider.pos.y - (s.view.y - s.view.h / 2)) / s.view.h) * r.height },
          reach: g.core.data.number('mouse_steer_full_L'), dead: g.core.data.number('gamepad_deadzone'), wait: g.core.data.stepHz,
        };
      }, ahead);
      // THE RIDE'S LESSON AS THE PAGE HOLDS AND DRAWS IT NOW (row O4483; the lead's cm368, cm431 and cm433 of Dec
      // 17, 2026; floor reader 5's terms T1 to T5 of 4:01:49 PM MT that day). MEASURED on the build of the pointer
      // rules (log ce037532 l.91, 93, 96, 111, 127): behind the route Off, Steer, Face by clicks alone, no key
      // pressed and nothing steered, the first ride stood on teach_ride_mouse_point (`Point to ride`). One read by
      // the page's own doors, which change nothing: the device the lesson reads (`core.ui().lesson.device`: the touch
      // and the keys stand on one moment by name, so the device is read apart), the screen with its moment, Mouse
      // control, the steer inputs so far, the words drawn (`shownTexts`), and the pieces drawn of the keys' caps
      // (`key.square`, src/ui/layouts/teach_captions/teach_ride_computer.json) and of the mouse's two icons
      // (`icon.lesson.mouse`, `icon.lesson.mouse_hold`). No key, no move, no click and no wait is made for it.
      const taughtNow = () => run(() => {
        const g = window.game;
        const words = g.shownTexts();
        return {
          device: g.core.ui().lesson?.device ?? null, screen: g.screen(), mode: String(g.core.store.setting('mouse_control_mode')),
          tick: g.state()?.clock.tick ?? null, steers: g.replay().inputs.filter((i) => i.type === 'steer').length,
          words, caps: g.drawn('key.square').length, mouse: g.drawn('icon.lesson.mouse').length + g.drawn('icon.lesson.mouse_hold').length,
        };
      });
      // The keys' moment is held EQUAL to one of its two names, never by its first letters: teach_ride_mouse_point
      // begins as teach_ride does (src/ui/binders/teach_captions.ts: RIDE_MOMENTS.keys, and the build's own file of
      // the keys, `builtRide`). The controller's the same way.
      const KEYS_MOMENTS = ['teach_ride', 'teach_ride_keys_not_approved'];
      const PAD_MOMENTS = ['teach_ride_controller', 'teach_ride_controller_not_approved'];
      // The words of the two lessons, the data's own (src/data/text.json), found in the words drawn joined by a space.
      const STRINGS = JSON.parse(readFileSync(at('src', 'data', 'text.json'), 'utf8')).strings;
      const WORDS = { ride: String(STRINGS['run.teach.ride']), point: String(STRINGS['run.teach.ride_point']) };
      const wordsOf = (taught) => { const all = ` ${taught.words.join(' ')} `; return { ride: WORDS.ride.length > 0 && all.includes(WORDS.ride), point: WORDS.point.length > 0 && all.includes(WORDS.point) }; };
      // A HAND OVER THE RIDE (MEASURED Dec 17, 2026, the first ride of the rules text, log 3417c2a7 l.100: screen
      // level_up at tick 423, and nothing of the pointer heard behind it): the says of 065 make this ride longer than
      // the first hand is far. A hand is answered as a press does, its first card that can be pressed (as the part of
      // the fights above does), by the page's own control (`window.game.pressControl`) and not by a click, a touch, a
      // key or a controller: the pointer is not moved and nothing rules 3 and 4 hear is used (floor reader 5's term
      // (1) of Dec 17, 2026). `window.__hands` counts the presses. It gives back whether no hand stands.
      const handAway = () => until(() => {
        const g = window.game;
        if (g.screen().id !== 'level_up') return true;
        const card = g.controls().find((c) => c.id.startsWith('card:') && c.enabled);
        // The hand's screen and tick are stamped BEFORE the press (cm387: "Stamp the first hand before answering it").
        if (card !== undefined) { window.__stamp({ type: 'hand' }); if (g.pressControl(card.id) === true) window.__hands = (window.__hands ?? 0) + 1; }
        return false;
      }, 20000);
      // The wait ends at the step asked or at a hand; a hand is answered and the wait goes on, four times at most. It
      // gives back whether the step asked was reached (counted). A wait that ran out with no hand ends there.
      const stepped = async (steps) => {
        const to = ((await ride())?.tick ?? 0) + steps;
        for (let n = 0; n < 4; n++) {
          // A hand not answered within its look ends the wait there, not counted (floor reader 5's turn two).
          if (!(await handAway())) return false;
          await until((to) => (window.game.state()?.clock.tick ?? 0) >= to || window.game.screen().id === 'level_up', 20000, to);
          if (await run((to) => (window.game.state()?.clock.tick ?? 0) >= to, to)) return true;
          if (!(await run(() => window.game.screen().id === 'level_up'))) return false;
        }
        return false;
      };

      // THE STAMPS OF A TELLING (the lead's cm387 and cm388 of Dec 17, 2026; this check's own: no line of the game, of a
      // clock, of the pictures, of the stall watch, of the order of a deed's events or of a wait is turned). WHY: three
      // rides of this part on one build (logs 5fd8e52f, 61fae9bc, d896c5e9) each met a hand between the look before a
      // deed and the read behind it, and the print could not say whether the page had heard the deed on the field.
      // WHAT STANDS NOW:
      // (1) The deeds of a telling go by the senders below (`move`, `make`, `aim`). Each takes its LAST LOOK in ONE task
      //     of the page straight before its events (`look`: the screen, whether it is the field, the tick, the hands
      //     answered, the count of stamps and the place asked, read fresh). Events made in the page and a lean of the
      //     pad are made in that very task.
      // (2) Before the FIRST event of a telling, and never behind one, a hand found by the look is answered by
      //     `handAway` as it stands, and the look is made anew (four looks at most). A deed is made once.
      // (3) At the reading the stamps must be the events sent: the same number, type, kind, order and places, each on
      //     the field, their ticks in order behind the look. A place the browser hands is `Math.fround` of the place
      //     sent (MEASURED in the logs above: 282.1333333333334 sent, 282.1333312988281 handed); a place of an event
      //     made in the page is read off the event itself.
      // (4) A hand answered behind the deed, in the wait or at the reading, stands only where its tick is the last
      //     event's tick plus `WHOLE_STEP` or more: one whole step of the field lies between them. A hand at the read
      //     behind the deed (`atDeed`) is credited only so, and only to a telling that sent events and whose stamps
      //     hold in all else; a telling that sent none keeps the guard as it was.
      // (5) THE FIELD is what the page itself rides on (`LIVE` above, with a ride that stands): no screen passes for
      //     not being a hand (cm388).
      // (6) The move made on purpose under the Pause is answered for apart (`paused`: the same compare, each event
      //     under the Pause); the clicks of a walk over screens apart (`walked`: a real mouse's alone, one press and
      //     one lift a click; their places and their moves are printed and not asked, NOT MEASURED).
      // Anything else, a stamp too many or too few, a read that failed: the helper's own say falls, UNKNOWN OF THE
      // PAGE and no fall of a rule. No say of a rule, no clause, no wait and no count below is turned.
      const WHOLE_STEP = 2; // The lead's cm387: "hand tick >= last stamp + 2". A measure of this check, not a number of the game.
      let r = null;
      /** The pad's axes as this check last set them (left stick, right stick). */
      let pads = [0, 0, 0, 0];
      /** The stamps of the page answered for so far, and the tick of the last event among them. */
      let seen = 0;
      let lastTick = null;
      /** The telling, or the deed under the Pause, under way. */
      let h = null;
      /** Where a fall of the helper's own say goes: the check's `say`, but for part F, whose cases ask that the helper refused (it hands a list). */
      let refused = null;
      const voided = (text) => { if (refused !== null) refused.push(text); else say(false, text); };
      /** The members of this ride's group, as the helpers lay them (`grouped` above holds them against the plan). */
      const parts = [];
      const member = (kind, what, unknown) => { const m = { kind, what, unknown }; parts.push(m); return m; };
      /** The say of a rule over the readings it reads (`ruled` above). */
      const rule = (reads, ok, text) => say(...ruled(tag, reads, ok, text));
      // ONE TASK OF THE PAGE: the look, the place asked (`ahead` L to the knight's right, as `ride` reckons it; `to`, a
      // place of the page; `under`, the straight place `upright` seeks) and, where a deed made in the page is handed
      // and the field stands (or `force`), the deed itself. The count of stamps is read before the deed.
      const look = (place, deed, force) => run(([place, deed, force, LIVE]) => {
        const g = window.game;
        const s = g.state();
        const screen = g.screen();
        const seen = { screen, field: s !== null && LIVE.includes(screen.id), tick: s === null ? null : s.clock.tick, hands: window.__hands ?? 0, stamps: window.__stamps.length, at: null, spot: null, made: null };
        if (s === null) return seen;
        const b = document.getElementById('stage').getBoundingClientRect();
        if (place !== null && 'ahead' in place) seen.at = { x: b.left + ((s.rider.pos.x + place.ahead - (s.view.x - s.view.w / 2)) / s.view.w) * b.width, y: b.top + ((s.rider.pos.y - (s.view.y - s.view.h / 2)) / s.view.h) * b.height };
        if (place !== null && 'to' in place) seen.at = place.to;
        if (place !== null && 'under' in place) { seen.spot = window.__seek(place.under); seen.at = seen.spot.x === null ? null : { x: seen.spot.x, y: seen.spot.y }; }
        if (deed === null || !(seen.field || force)) return seen;
        const sent = (target, type, init) => { const e = new PointerEvent(type, init); target.dispatchEvent(e); return { type, kind: e.pointerType, x: e.clientX, y: e.clientY, real: false }; };
        if (deed.make === 'alien' && seen.at !== null) seen.made = [sent(window, 'pointermove', { pointerId: 7, pointerType: deed.kind, clientX: seen.at.x, clientY: seen.at.y, bubbles: true, cancelable: true })];
        if (deed.make === 'leave') seen.made = [sent(document.documentElement, 'pointerleave', { pointerType: 'mouse' })];
        if (deed.make === 'touch' && seen.at !== null) {
          const init = { pointerId: 9, pointerType: 'touch', button: 0, clientX: seen.at.x, clientY: seen.at.y, bubbles: true, cancelable: true };
          seen.made = [sent(document.getElementById('stage'), 'pointerdown', init), sent(window, 'pointerup', init)];
        }
        if (deed.make === 'aim') { window.__aim = deed.to; window.__padDue = true; seen.made = []; }
        if (deed.make === 'lean') { window.__lean = deed.to; window.__padDue = true; seen.made = []; }
        return seen;
      }, [place, deed, force, LIVE]);
      // The last look of a sender. Off the field a deed of the page is made all the same, once, as the text before
      // this one made it: its stamps then say where it fell.
      const sight = async (place = null, deed = null) => {
        const t = h;
        const first = t.from === null;
        let s = await look(place, deed, false);
        for (let n = 0; n < 4 && first && !s.fault && !s.field && s.screen.id === 'level_up'; n++) {
          if (!(await handAway())) break;
          s = await look(place, deed, false);
        }
        if (!s.fault && deed !== null && s.made === null) s = await look(place, deed, true);
        if (first) { t.from = s.fault ? seen : s.stamps; t.clear = s.field === true; t.hands0 = s.fault ? null : s.hands; t.tick0 = s.fault ? null : s.tick; }
        return s;
      };
      // A MOVE OF THE MOUSE, the browser's own, in `steps` places as playwright hands them (playwright-core lib/
      // coreBundle.js `Mouse.move`: from + (to - from) * (i / steps)). `between`: part F's alone, what the page does
      // between the look and the events (the very gap the look cannot shut); the rides above hand none.
      const move = async (place, steps, between = null) => {
        const s = await sight(place);
        if (between !== null) await between();
        if (s.fault) { h.sent.push({ type: 'no look', look: s }); return s; }
        if (s.at === null) return s;
        for (let i = 1; i <= steps; i++) h.sent.push({ type: 'pointermove', kind: 'mouse', x: Math.fround(lies.x + (s.at.x - lies.x) * (i / steps)), y: Math.fround(lies.y + (s.at.y - lies.y) * (i / steps)), real: true });
        await page.mouse.move(s.at.x, s.at.y, { steps });
        lies = { x: s.at.x, y: s.at.y };
        return s;
      };
      // A DEED MADE IN THE PAGE (a pointer the browser calls a touch or a pen, a pointer's leaving, a touch that lands
      // and lifts) or A LEAN OF THE PAD, in the task of its look.
      const make = async (deed, place = null) => {
        const s = await sight(place, deed);
        if (s.fault || s.made === null) { h.sent.push({ type: 'not made', look: s }); return s; }
        if (deed.make === 'aim') pads = [pads[0], pads[1], deed.to[0], deed.to[1]];
        if (deed.make === 'lean') pads = [deed.to[0], deed.to[1], pads[2], pads[3]];
        h.sent.push(...(deed.make === 'aim' || deed.make === 'lean' ? [{ type: 'pad', axes: pads }] : s.made));
        return s;
      };
      const aim = (x, y) => make({ make: 'aim', to: [x, y] });
      /** The stamps of the page from the last answer on. */
      const stamps = () => run((seen) => window.__stamps.slice(seen), seen);
      const account = (got) => {
        if (!Array.isArray(got)) return;
        seen += got.length;
        for (const g of got) if (g.type !== 'hand' && typeof g.tick === 'number') lastTick = g.tick;
      };
      // THE PROOF: what the stamps say of the deed `t` sent. Each `why` begins with a word of its own and a colon.
      const proven = (t, got, under) => {
        if (!Array.isArray(got)) return { why: [`unread: the stamps of the page were not read: ${JSON.stringify(got)}`], events: [], hands: [] };
        const why = [];
        const from = t.from ?? seen;
        const events = got.filter((g) => g.type !== 'hand' && g.n >= from);
        const bare = (e) => JSON.stringify([e.type, e.kind ?? null, e.x ?? null, e.y ?? null, e.real ?? null, e.axes ?? null]);
        if (got.some((g) => g.type !== 'hand' && g.n < from)) why.push('stray: a stamp no telling answers for stands before the last look');
        if (events.length !== t.sent.length) why.push(`count: ${t.sent.length} events sent, ${events.length} heard`);
        else if (events.some((e, i) => bare(e) !== bare(t.sent[i]))) why.push('other: the events heard are not the events sent, by type, kind, order or place');
        if (events.some((e) => !(e.rides === true && (under === 'pause' ? e.screen?.id === 'pause' : LIVE.includes(e.screen?.id))))) why.push(under === 'pause' ? 'off: an event not under the Pause' : 'off: an event off the field');
        if (events.some((e, i) => typeof e.tick !== 'number' || e.tick < (i === 0 ? (t.tick0 ?? e.tick) : events[i - 1].tick))) why.push('order: the ticks of the events do not stand in order behind the look');
        let last = lastTick;
        const hands = [];
        for (const g of got) {
          if (g.type !== 'hand') { if (g.n >= from && typeof g.tick === 'number') last = g.tick; continue; }
          hands.push(g.tick);
          if (events.length > 0 && g.n >= from && g.n < events.at(-1).n) why.push('split: a hand answered between the events');
          if (typeof g.tick !== 'number' || (last !== null && g.tick < last + WHOLE_STEP)) why.push(`near: a hand at tick ${g.tick}, the last event at tick ${last}: no whole step of the field between them`);
        }
        return { why, events, hands };
      };
      // A DEED MADE ON PURPOSE UNDER THE PAUSE, no telling: its events are answered for here.
      const paused = async (what, act) => {
        const t = h = { what, sent: [], from: null, clear: false, hands0: null, tick0: null };
        await act();
        const got = await stamps();
        const proof = proven(t, got, 'pause');
        if (proof.why.length > 0 || t.sent.length === 0) voided(`${tag}: UNKNOWN OF THE PAGE, no fall of a rule: the deed under the Pause "${what}" is not answered for: ${JSON.stringify({ why: proof.why, sent: t.sent, stamps: got })}`);
        account(got);
        return member('pause', what, [...proof.why, ...(t.sent.length === 0 ? ['count: nothing was sent under the Pause'] : [])]);
      };
      // THE CLICKS OF A WALK OVER SCREENS, no telling.
      const walked = async (what) => {
        const got = await stamps();
        const of = Array.isArray(got) ? got.filter((g) => g.type !== 'hand') : [];
        const count = (type) => of.filter((g) => g.type === type).length;
        const mouse = of.every((g) => g.kind === 'mouse' && g.real === true && ['pointermove', 'pointerdown', 'pointerup'].includes(g.type));
        const off = !Array.isArray(got) || !mouse || count('pointerdown') !== clicks.length || count('pointerup') !== clicks.length;
        if (!Array.isArray(got) || !mouse || count('pointerdown') !== clicks.length || count('pointerup') !== clicks.length) voided(`${tag}: UNKNOWN OF THE PAGE, no fall of a rule: the clicks of "${what}" are not answered for: ${JSON.stringify({ clicks, stamps: got })}`);
        console.log(`page-check: NOTE  ${tag}: ${what}: ${clicks.length} clicks, stamped ${count('pointerdown')} presses, ${count('pointerup')} lifts and ${count('pointermove')} moves of a real mouse, on the screens ${[...new Set(of.map((g) => g.screen?.id ?? null))].join(', ')}`);
        clicks.length = 0;
        account(got);
        return member('walk', what, off ? ['clicks: the clicks of the walk are not answered for'] : []);
      };
      // WHAT A TELLING HANDS ON BESIDE WHAT WAS TOLD (floor reader 5's terms (2) and (3) of Dec 17, 2026): `clear`, the
      // last look before the first event of the deed lay on the field (a hand is looked for and answered before it: a
      // move made under a hand is a move under a screen by rule 3 and does not count); `counted`, the wait reached its
      // step; `screen`, the screen at the reading; `hands`, the hands answered on this page so far, and `met`, those
      // answered within this telling behind that look; `heard`, the events sent and stamped with their ticks, and the
      // ticks of the hands stamped; `unknown`, why the telling is no reading of the field (empty where it is one).
      const tell = async (what, act) => {
        const t = h = { what, sent: [], from: null, clear: false, hands0: null, tick0: null };
        await act();
        // A telling with no deed: the look all the same, and a hand before it answered.
        if (t.from === null) await sight();
        const clear = t.clear;
        // `atDeed`: ONE read of the screen straight behind the deed and before the wait (floor reader 5's turn one of
        // Dec 17, 2026): a hand cannot close of itself, so a hand that stood at the deed stands at this read.
        const deedAt = await run((LIVE) => { const g = window.game; const screen = g.screen(); return { screen, field: g.state() !== null && LIVE.includes(screen.id) }; }, LIVE);
        const atDeed = deedAt.fault ? deedAt : deedAt.screen;
        const counted = await stepped(r.wait);
        const first = await ride();
        // `again`: a hand that stands at the reading behind a counted wait is answered by the same helper and the
        // reading is taken again, ONCE, on the field (floor reader 5's ruling of Dec 17, 2026, 12:50 PM), as the wait
        // does with a hand that opens inside it; the hand so answered counts in `met`. The first reading is NOT
        // dropped (his term of 12:51 PM): it is handed on as `under` with its tick, and the two must be EQUAL in
        // what the says read (the side told, the count of faces, the last face, the count of steers), so no reading
        // that would make a rule's say fall is replaced by one that makes it stand.
        const again = counted && first.screen.id === 'level_up';
        const away = again ? await handAway() : true;
        const now = again ? await ride() : first;
        const read = (of) => ({ told: of.told, faces: of.faces, last: of.last, steers: of.steers, tick: of.tick });
        const both = again ? { under: read(first), field: read(now) } : {};
        const same = !again || JSON.stringify({ ...both.under, tick: 0 }) === JSON.stringify({ ...both.field, tick: 0 });
        const hands = await run(() => window.__hands ?? 0);
        const got = await stamps();
        const proof = proven(t, got, 'field');
        account(got);
        // A hand at the read behind the deed: credited to a deed of events proven heard a whole step before it.
        const hand = atDeed.id === 'level_up';
        const credited = t.sent.length > 0 && proof.why.length === 0;
        const why = [...proof.why];
        if (!clear) why.push('look: the last look before the deed did not lie on the field');
        if (hand ? !credited : !deedAt.field) why.push(hand ? 'deed-hand: a hand stood at the read behind the deed' : 'deed-screen: the screen at the read behind the deed is not the field');
        if (!counted) why.push('wait: the wait did not reach its step');
        if (!away) why.push('answer: the hand at the reading was not answered');
        if (!same) why.push('unequal: the reading under the hand and the reading on the field are not equal');
        if (!LIVE.includes(now.screen.id)) why.push('reading: the screen at the reading is not the field');
        const met = hands - t.hands0;
        const heard = { sent: t.sent.length, events: proof.events.length, ticks: proof.events.map((e) => e.tick), hands: proof.hands };
        if (why.length > 0) voided(`${tag}: UNKNOWN OF THE PAGE, no fall of a rule: the telling "${what}" is no reading of the field: ${JSON.stringify({ why, clear, atDeed, counted, again, ...both, screen: now.screen, tick: now.tick, hands, met, sent: t.sent, stamps: got })}`);
        member('tell', what, why);
        ridden.push({ leg, what, valid: why.length === 0 });
        return { what, told: now.told, faces: now.faces, last: now.last, steers: now.steers, clear, atDeed, counted, again, ...both, screen: now.screen, hands, met, heard, unknown: why };
      };

      // THE FIRST HAND'S CHECKPOINT (the lead's cm402 and cm404 of Dec 17, 2026). WHY: in the ride of log 2f3e08be the
      // first hand of the mouse's ride opened WITHIN the move of three places of the telling "the pointer to his left"
      // (the first place heard on the field at tick 404, the two behind it under the hand; the hand's one stamp tick
      // read there is 410). WHAT: ONE place of the
      // ride, behind a reading and before the next deed, where this check sends NOTHING and lets the ride run until
      // its first hand opens of itself; the hand is answered by the helper that stood (`handAway`), once. Behind a
      // hand answered HERE (under the wait, or one standing at the look) the wait that stood is made whole
      // (`stepped(r.wait)`) and must be counted (`wait`) BEFORE the last read, so that a face told in the first steps
      // behind the hand is read. A hand already met on this page in an earlier wait is the checkpoint met: no wait is
      // made, nothing is sent and no second hand may be answered here. `hands`: the hands answered behind the
      // checkpoint are not the first hand alone, once (one exactly where it was answered here; as many as before it
      // where it was met before).
      // WHAT IT ASKS, or the helper's own say falls (UNKNOWN OF THE PAGE, no fall of a rule; its words by their first
      // word): `unread`, a read failed; `bound`, no hand opened within the bound, by the ride's own tick (the bound is
      // the page's `handLimitSteps`, the bound this check gives a first hand everywhere else; `limit` is part F's
      // alone); `answer`, the hand was not answered; the words of `proven` with nothing sent (`count`, an event of a
      // pointer or of the pad stamped within the window: no input is added; `stray`, `off`, `order`, `near`);
      // `unequal`, the side told, the count of faces, the last face and the count of steers are not the same before
      // the window, under the hand and behind it; `field`, the ride does not stand on the field behind it.
      // No deed is made, none is made again, no wait of a telling and no say is turned. `inside` is part F's alone:
      // what the page does once the window stands open (the clock of the driven drive, and the faults F asks of it).
      const firstHand = async (what, limit = null, inside = null) => {
        const t = h = { what, sent: [], from: null, clear: false, hands0: null, tick0: null };
        const ok = (of) => of !== null && of !== undefined && !of.fault;
        const read = (of) => (ok(of) ? { told: of.told, faces: of.faces, last: of.last, steers: of.steers } : null);
        const before = await ride();
        const pre = await run(() => window.__hands ?? 0);
        // The look: a hand that stands at it is answered there, as before the first event of a telling.
        const s = await sight();
        const hands0 = await run(() => window.__hands ?? 0);
        const bound = limit ?? (await run(() => window.game.handLimitSteps()));
        const waited = !s.fault && typeof s.tick === 'number' && hands0 === 0 && typeof bound === 'number';
        let under = null;
        let opened = false;
        let away = true;
        let counted = null;
        let ran = null; // what the checkpoint's own wait gave back (cm407): false where it was refused or ran out in real time.
        if (waited) {
          if (inside !== null) await inside();
          const to = s.tick + bound;
          ran = await until((to) => { const g = window.game; return g.screen().id === 'level_up' || (g.state()?.clock.tick ?? to) >= to; }, Math.ceil(bound / r.wait) * 1000 + 20000, to);
          under = await ride();
          // The hand counts where it opened at a tick of the bound; a hand that stands is answered all the same.
          opened = ran === true && ok(under) && under.screen.id === 'level_up' && under.tick <= to;
          if (ok(under) && under.screen.id === 'level_up') { away = await handAway(); if (away) counted = await stepped(r.wait); }
        } else if (typeof pre === 'number' && typeof hands0 === 'number' && hands0 > pre) counted = await stepped(r.wait); // a hand answered at the look
        const now = await ride();
        const hands = await run(() => window.__hands ?? 0);
        const got = await stamps();
        const proof = proven(t, got, 'field');
        account(got);
        const why = [...proof.why];
        if (s.fault || !ok(before) || !ok(now) || typeof pre !== 'number' || typeof hands !== 'number' || typeof bound !== 'number' || (waited && !ok(under))) why.push('unread: a read of the page failed');
        if (waited && ran !== true) why.push('poll: the wait for the hand was refused or ran out in real time: no credit for a hand read behind it');
        if (waited ? ran === true && !opened : !(hands0 > 0)) why.push(`bound: no hand opened within ${bound} steps of the look at tick ${s.tick}`);
        if (!away) why.push('answer: the hand was not answered');
        if (counted === false) why.push(`wait: the wait of ${r.wait} steps behind the hand answered was not counted`);
        if ((waited ? opened : hands0 > 0) && hands !== Math.max(pre, 1)) why.push(`hands: ${hands} hands answered behind the checkpoint, ${pre} before it: not the first hand alone, once`);
        if (JSON.stringify(read(before)) !== JSON.stringify(read(now)) || (waited && JSON.stringify(read(before)) !== JSON.stringify(read(under)))) why.push('unequal: the side told, the faces, the last face or the steers are not the same before the window, under the hand and behind it');
        if (!ok(now) || !LIVE.includes(now.screen.id)) why.push('field: the ride does not stand on the field behind the checkpoint');
        const out = { what, waited, bound, from: s.tick ?? null, hand: opened ? under.tick : null, ran, pre, hands0, hands, counted, before: read(before), under: read(under), field: read(now), screen: ok(now) ? now.screen : null, tick: ok(now) ? now.tick : null, heard: { events: proof.events.length, hands: proof.hands }, unknown: why };
        if (why.length > 0) voided(`${tag}: UNKNOWN OF THE PAGE, no fall of a rule: the first hand's checkpoint "${what}" is not met: ${JSON.stringify({ ...out, stamps: got })}`);
        console.log(`page-check: NOTE  ${tag}: the first hand's checkpoint, ${what}: ${waited ? `waited from tick ${s.tick}, the hand ${opened ? `opened at tick ${under.tick}` : 'did not open within the bound'}` : `no wait, ${hands0} met before`}; the wait behind a hand answered here ${counted === null ? 'not made' : counted ? 'counted' : 'NOT counted'}; hands ${hands}; behind it tick ${out.tick}`);
        member('checkpoint', what, why);
        return out;
      };

      // PART F (the lead's cm387 of Dec 17, 2026): THE SAME HELPER ASKED OF ITSELF, IN THE DRIVEN DRIVE, AT THE TRUE
      // BOUND. The page of the driven drive steps only when it is asked (src/app/game.ts `advance`), so the step of a
      // hand can be met to the step. THE HAND'S STEP IS FOUND, NOT TYPED: one ride goes by steps of one from the Title
      // to its first hand and its tick is read; each case then rides anew on a page loaded anew (the same ride: the
      // case itself says so, by the tick its own hand was stamped at) and stops as many steps before that tick as it
      // names. The moves are the browser's own, by the sender `move` of the rides above; the wait of `tell` is fed by a
      // clock of this check (a step of the page at a time, begun by `forth` behind the deed and never before it).
      // THE CASES: (a) a whole move of three places, then two steps, the second of which opens the hand: one whole
      // step of the field lies between: THE TELLING STANDS (it fell by the text before this one, 808099eb, which
      // refused every hand at the read behind a deed). (b) the same move one step before the hand; (c) the move made
      // under the hand, which opened between the look and the events; (d) the three places split by the hand: EACH IS
      // REFUSED, and the case asks the helper's own words for it, by their first word, the events' ticks and the
      // hand's. A case that was not made as it names itself falls. No case hides a fall of a ride above: `refused` is
      // handed here alone.
      if (by === 'gap') {
        const board = async () => {
          await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
          const rides = await run(async () => {
            await window.showcase.ready;
            const g = window.game;
            g.openScreen('title', 'first_ride');
            await g.draw();
            const ride = g.controls().find((c) => c.id === 'menu.title.ride');
            if (!ride || !ride.enabled) return false;
            g.pressControl('menu.title.ride');
            window.__go = false;
            setInterval(() => { if (window.__go === true) window.game.advance(1); }, 1);
            return g.state() !== null;
          });
          seen = 0;
          lastTick = null;
          pads = [0, 0, 0, 0];
          r = rides === true ? await ride() : null;
          return r !== null && !r.fault;
        };
        const found = (await board()) ? await run(() => {
          const g = window.game;
          const limit = g.handLimitSteps();
          const screens = [];
          let steps = 0;
          while (g.screen().id !== 'level_up' && steps < limit) { g.advance(1); steps += 1; if (screens.at(-1) !== g.screen().id) screens.push(g.screen().id); }
          return { tick: g.state().clock.tick, screen: g.screen(), steps, screens };
        }) : null;
        const H = found !== null && !found.fault && found.screen.id === 'level_up' ? found.tick : null;
        say(H !== null && H > WHOLE_STEP, `${tag}: the first hand of the ride is found by steps of one, its tick read and not typed: ${JSON.stringify(found)}`);
        if (H === null) { await context.close(); continue; }
        const PLACES = 3; // The places of a move, as the rides above send them (`{ steps: 3 }`).
        // Two places of the page; a move goes to the one the pointer does not lie at.
        const spots = [{ x: 300, y: 200 }, { x: 420, y: 260 }];
        const next = () => (lies.x === spots[0].x && lies.y === spots[0].y ? spots[1] : spots[0]);
        const forth = (steps) => run((steps) => { if (steps > 0) window.game.advance(steps); window.__go = true; }, steps);
        const gapCase = async (what, back, act) => {
          if (!(await board())) return { what, made: false };
          const stood = await run((to) => { const g = window.game; while (g.state().clock.tick < to && g.screen().id !== 'level_up') g.advance(1); return { tick: g.state().clock.tick, screen: g.screen() }; }, H - back);
          refused = [];
          const now = await tell(what, act);
          const said = refused;
          refused = null;
          await run(() => { window.__go = false; });
          // `made`: the case stood where it names itself, on the field, and its hand opened at the tick found.
          const made = stood.tick === H - back && LIVE.includes(stood.screen?.id) && now.heard.events === PLACES && now.heard.hands[0] === H && now.atDeed.id === 'level_up';
          return { what, made, stood, words: [...new Set(now.unknown.map((w) => w.split(':')[0]))], ticks: now.heard.ticks, said, now };
        };
        const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        const a = await gapCase('a whole move of three places, two steps before the hand', WHOLE_STEP, async () => { await move({ to: next() }, PLACES); await forth(WHOLE_STEP); });
        say(a.made === true && same(a.ticks, [H - WHOLE_STEP, H - WHOLE_STEP, H - WHOLE_STEP]) && a.words.length === 0 && a.said.length === 0 && a.now.counted && a.now.met > 0 && LIVE.includes(a.now.screen.id),
          `${tag}: (a) a whole move of ${PLACES} places heard on the field at tick ${H - WHOLE_STEP}, the hand at tick ${H}, one whole step between: THE TELLING STANDS, the hand behind a proven deed counted as met: ${JSON.stringify(a)}`);
        const b = await gapCase('a whole move of three places, one step before the hand', 1, async () => { await move({ to: next() }, PLACES); await forth(1); });
        say(b.made === true && same(b.ticks, [H - 1, H - 1, H - 1]) && same(b.words, ['near', 'deed-hand']) && b.said.length === 1 && b.said[0].includes('UNKNOWN OF THE PAGE'),
          `${tag}: (b) the move heard on the field at tick ${H - 1}, the hand at tick ${H}, no whole step between: THE HELPER REFUSED IT (near, deed-hand): ${JSON.stringify(b)}`);
        const c = await gapCase('a whole move of three places under the hand', WHOLE_STEP, async () => { await move({ to: next() }, PLACES, () => run((steps) => { window.game.advance(steps); }, WHOLE_STEP)); await forth(0); });
        say(c.made === true && same(c.ticks, [H, H, H]) && same(c.words, ['off', 'near', 'deed-hand']) && c.said.length === 1 && c.said[0].includes('UNKNOWN OF THE PAGE'),
          `${tag}: (c) the look on the field at tick ${H - WHOLE_STEP}, the hand opened before the events, the move heard under it at tick ${H}: THE HELPER REFUSED IT (off, near, deed-hand): ${JSON.stringify(c)}`);
        const d = await gapCase('a move of three places split by the hand', 1, async () => {
          const from = lies;
          const to = next();
          const part = (i) => ({ x: from.x + (to.x - from.x) * (i / PLACES), y: from.y + (to.y - from.y) * (i / PLACES) });
          await move({ to: part(1) }, 1);
          await run(() => { window.game.advance(1); });
          await move({ to: part(2) }, 1);
          await move({ to }, 1);
          await forth(0);
        });
        say(d.made === true && same(d.ticks, [H - 1, H, H]) && same(d.words, ['off', 'near', 'deed-hand']) && d.said.length === 1 && d.said[0].includes('UNKNOWN OF THE PAGE'),
          `${tag}: (d) the first place heard on the field at tick ${H - 1}, the hand opened, the two places behind heard under it at tick ${H}: THE HELPER REFUSED IT (off, near, deed-hand): ${JSON.stringify(d)}`);
        // THE FIRST HAND'S CHECKPOINT ASKED OF ITSELF (the lead's cm402: "include tests for checkpoint failures"; cm404: the five cases), on
        // pages loaded anew, at the bound found above. The clock of this check starts INSIDE the window (`go`), so no
        // step lies between the look and the wait but the ones the case names. (e) the checkpoint two steps before
        // the hand: it waits, the hand opens at the tick found, is answered, the readings are the same: MET. (f) a
        // hand met in the wait of a telling before it: MET with no wait. (g) a bound of two steps, far before the
        // hand: REFUSED (bound). (h) a move of the mouse inside the window, sent by no telling: REFUSED (count). (i) a
        // steering key held inside the window: REFUSED (unequal). No case hides a fall of a ride above.
        const go = () => run(() => { window.__go = true; });
        const handCase = async (what, back, act) => {
          if (!(await board())) return { what, made: false };
          const stood = await run((to) => { const g = window.game; while (g.state().clock.tick < to && g.screen().id !== 'level_up') g.advance(1); return { tick: g.state().clock.tick, screen: g.screen() }; }, H - back);
          refused = [];
          const now = await act();
          const said = refused;
          refused = null;
          await run(() => { window.__go = false; });
          return { what, made: stood.tick === H - back && LIVE.includes(stood.screen?.id), stood, words: [...new Set(now.unknown.map((w) => w.split(':')[0]))], said, now };
        };
        const met = await handCase('the checkpoint two steps before the hand', WHOLE_STEP, () => firstHand('two steps before the hand', null, go));
        say(met.made === true && met.now.waited === true && met.now.hand === H && met.words.length === 0 && met.said.length === 0 && met.now.pre === 0 && met.now.hands === 1 && met.now.counted === true && same(met.now.before, met.now.under) && same(met.now.before, met.now.field) && LIVE.includes(met.now.screen?.id),
          `${tag}: (e) the first hand's checkpoint at tick ${H - WHOLE_STEP}: it waits, the hand opens of itself at tick ${H} and is answered, one hand, the wait behind it counted, nothing sent, the readings the same before, under and behind: THE CHECKPOINT IS MET: ${JSON.stringify(met)}`);
        const prior = await handCase('the checkpoint behind a hand met in a wait', WHOLE_STEP, async () => {
          await tell('a whole move of three places, two steps before the hand', async () => { await move({ to: next() }, PLACES); await forth(WHOLE_STEP); });
          await run(() => { window.__go = false; });
          return firstHand('behind a hand met in the wait of a telling');
        });
        say(prior.made === true && prior.now.waited === false && prior.now.counted === null && prior.now.pre > 0 && prior.now.hands0 === prior.now.pre && prior.now.hands === prior.now.hands0 && prior.now.heard.events === 0 && prior.words.length === 0 && prior.said.length === 0 && same(prior.now.before, prior.now.field) && LIVE.includes(prior.now.screen?.id),
          `${tag}: (f) a hand met in the wait of the telling before it: THE CHECKPOINT IS MET with no wait, no second hand and nothing sent: ${JSON.stringify(prior)}`);
        const late = await handCase('the checkpoint with a bound of two steps, far before the hand', H - WHOLE_STEP, () => firstHand('a bound of two steps', WHOLE_STEP, go));
        say(late.made === true && late.now.waited === true && late.now.hand === null && same(late.words, ['bound']) && late.said.length === 1 && late.said[0].includes('UNKNOWN OF THE PAGE'),
          `${tag}: (g) the bound of ${WHOLE_STEP} steps run out at tick ${WHOLE_STEP + WHOLE_STEP}, no hand within it: THE HELPER REFUSED IT (bound): ${JSON.stringify(late)}`);
        const added = await handCase('the checkpoint with a move of the mouse inside its window', WHOLE_STEP, () => firstHand('a move of the mouse inside the window', null, async () => {
          const to = next();
          await page.mouse.move(to.x, to.y);
          lies = { x: to.x, y: to.y };
          await go();
        }));
        say(added.made === true && added.now.waited === true && added.now.heard.events === 1 && same(added.words, ['count']) && added.said.length === 1 && added.said[0].includes('UNKNOWN OF THE PAGE'),
          `${tag}: (h) a move of the mouse no telling sent, inside the window: an input was added: THE HELPER REFUSED IT (count): ${JSON.stringify(added)}`);
        const other = await handCase('the checkpoint with a steering key held inside its window', WHOLE_STEP, async () => {
          const told = await firstHand('a steering key held inside the window', null, async () => { await page.keyboard.down('KeyD'); await go(); });
          await page.keyboard.up('KeyD');
          return told;
        });
        say(other.made === true && other.now.waited === true && other.now.heard.events === 0 && same(other.words, ['unequal']) && other.said.length === 1 && other.said[0].includes('UNKNOWN OF THE PAGE'),
          `${tag}: (i) a steering key held inside the window, no event of a pointer: the steers are not the same through it: THE HELPER REFUSED IT (unequal): ${JSON.stringify(other)}`);
        // THE SAY OF A RULE, THE GROUP AND THE INVENTORY ASKED OF THEMSELVES (the lead's cm415: "Negative control for
        // false PASS on a rejected telling, missing or duplicated name/group"; floor reader 5's term 6). (j) the
        // telling the helper refused in (b), read by a say whose clause holds: NO PASS, by its own words; the telling
        // of (a) alone: the say as it was. (k) the group the refused telling stands in falls; the telling of (a) alone
        // is a group that stands. (l) to (o): the whole list of the plan stands; with a name missing, a name twice, a
        // group missing, a group twice the inventory falls by that word alone.
        const words = (why) => [...new Set(why.map((x) => x.split(':')[0]))];
        const part = (now) => ({ kind: 'tell', what: now?.what, unknown: now?.unknown });
        const j = {
          over: ruled(tag, [a.now, b.now], true, 'a say whose clause holds'), clean: ruled(tag, [a.now], true, 'a say whose clause holds'), fallen: ruled(tag, [a.now], false, 'a say whose clause falls'),
          group: grouped([['tell', a.what], ['tell', b.what]], [part(a.now), part(b.now)]), whole: grouped([['tell', a.what]], [part(a.now)]),
        };
        say(a.made === true && b.made === true && j.over[0] === false && j.over[1].includes('NO CREDIT') && j.clean[0] === true && j.clean[1] === 'a say whose clause holds' && j.fallen[0] === false && !j.fallen[1].includes('NO CREDIT'),
          `${tag}: (j) a say of a rule that reads the telling refused in (b): NO PASS, by words of its own (NO CREDIT); over the telling of (a) alone the say stands or falls by its clause, its words as they were: ${JSON.stringify({ over: j.over, clean: j.clean, fallen: j.fallen })}`);
        say(a.made === true && b.made === true && same(words(j.group), ['refused']) && j.group.length === 1 && j.whole.length === 0,
          `${tag}: (k) the group that holds the telling refused in (b) falls (refused), once; the group of the telling of (a) alone stands: ${JSON.stringify({ group: j.group, whole: j.whole })}`);
        const legs = Object.keys(PLAN);
        const whole = legs.flatMap((leg) => PLAN[leg].filter(([kind]) => READS.includes(kind)).map(([, what]) => ({ leg, what })));
        const shut = legs.map((leg) => ({ leg, lines: 1, gone: false }));
        const clean = inventory(PLAN, whole, legs, shut);
        const lost = inventory(PLAN, whole.filter((x, i) => i !== 0), legs, shut);
        say(whole.length === 39 && clean.length === 0 && same(words(lost), ['missing']) && lost.length === 1,
          `${tag}: (l) the inventory over the plan's own list of ${whole.length} readings stands; with the first name left out it falls (missing), once: ${JSON.stringify({ clean, lost })}`);
        const doubled = inventory(PLAN, [whole[0], ...whole], legs, shut);
        say(clean.length === 0 && same(words(doubled), ['twice']) && doubled.length === 1, `${tag}: (m) with a name ridden twice the inventory falls (twice), once: ${JSON.stringify({ doubled })}`);
        const gone = inventory(PLAN, whole, legs.slice(1), shut);
        say(clean.length === 0 && same(words(gone), ['group-missing']) && gone.length === 1, `${tag}: (n) with a group not said the inventory falls (group-missing), once: ${JSON.stringify({ gone })}`);
        const again = inventory(PLAN, whole, [...legs, legs[0]], shut);
        say(clean.length === 0 && same(words(again), ['group-twice']) && again.length === 1, `${tag}: (o) with a group said twice the inventory falls (group-twice), once: ${JSON.stringify({ again })}`);
        say(faults.length === 0, `${tag}: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
        await context.close();
        continue;
      }

      await page.goto(`${site.url}?mode=live&window=${name}`);
      await run(async () => { await window.showcase.ready; });
      await liveLays(page, tag);
      if (by === 'stick') await until(() => window.game.core.ui().attached?.controller === true || window.game.controls().length > 0, 20000);
      // The route, by clicks alone.
      const route = [];
      route.push(['settings', await click('settings')]);
      await until(() => window.game.screen().id === 'settings' && window.game.controls().some((c) => c.id === 'menu.settings.group_controls' && c.enabled), 20000);
      route.push(['menu.settings.group_controls', await click('menu.settings.group_controls')]);
      if (by === 'mouse') {
        // THE ROUTE ENDS AT FACE FROM WHICHEVER VALUE IT FINDS (the lead's cm312 of Dec 17, 2026, (2)). Where Face
        // cannot be reached the line of the settings below still falls (it reads the setting and asserts Face).
        const walker = mouseModeSteps(run, until, click);
        await walker.laid();
        const { found, walks } = await walker.fromEach(async () => ({ met: (await walker.walk('face', route)).met }));
        say(walker.allEnd('face', found, walks),
          `${tag}: the route ends at Face from the value it found (${found}) and from each choice of Mouse control as the plan holds them (${walker.CHOICES.join(', ')}), each set by steps of the control itself, back or on: ${JSON.stringify(walks)}`);
      } else {
        await until(() => window.game.controls().some((c) => c.id === 'setting:right_stick_facing' && c.enabled), 20000);
        route.push(['setting:right_stick_facing', await click('setting:right_stick_facing')]);
        await until(() => String(window.game.core.store.setting('right_stick_facing')) === 'on', 20000);
        // THE STICK'S PART WALKS MOUSE CONTROL TO OFF FROM WHICHEVER VALUE IT FINDS (the lead's cm317 of Dec 17,
        // 2026, (1)): the say of the route below asks the mouse's mode off, once the start value, taken with no
        // step. Where Off cannot be reached that say still falls (it reads the setting and asserts off).
        const walker = mouseModeSteps(run, until, click);
        await walker.laid();
        const { found, walks } = await walker.fromEach(async () => ({ met: (await walker.walk('off', route)).met }));
        say(walker.allEnd('off', found, walks),
          `${tag}: Mouse control is walked to Off from the value it found (${found}) and from each choice of the control as the plan holds them (${walker.CHOICES.join(', ')}), each set by steps of the control itself, back or on: ${JSON.stringify(walks)}`);
      }
      const set = await run(() => ({ mode: String(window.game.core.store.setting('mouse_control_mode')), stick: String(window.game.core.store.setting('right_stick_facing')) }));
      route.push(['back', await click('back')]);
      await until(() => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === 'menu.title.ride' && c.enabled), 20000);
      route.push(['menu.title.ride', await click('menu.title.ride')]);
      const riding = await until(() => window.game.state() !== null && window.game.state().clock.tick > 0, 60000);
      say(route.every(([, went]) => went) && riding && (by === 'mouse' ? set.mode === 'face' && set.stick === 'off' : set.stick === 'on' && set.mode === 'off'),
        `${tag}: the route by clicks alone: ${route.map(([id, went]) => `${id}${went ? '' : ' (NOT LAID)'}`).join(', ')}; the settings then: ${JSON.stringify(set)}; the ride begun: ${riding}`);

      r = await ride();
      if (r === null || r.fault) { say(false, `${tag}: no ride to read: ${JSON.stringify(r)}`); await context.close(); continue; }
      // ROW O4483, THE LESSON BEFORE ANY KEY, at the first read of the ride: the route above went by clicks of a real
      // mouse through Steer (each ride walks Mouse control from each of its choices) and ended at Face (the mouse's
      // rides) or at Off (the stick's, before any stick is leaned). No key was pressed, no controller used, nothing
      // steered: the lesson is the keys', in a window with no touch. THREE SAYS, each able to fall of itself: the
      // moment by equality; the device the lesson reads; what is drawn (the keys' caps and words, never the mouse)
      // with the steer inputs through the route at nought. EACH FALLS on a page that keeps the mouse's form told
      // under Steer as the lesson's device once the control has left Steer.
      const taught = await taughtNow();
      const drew = wordsOf(taught);
      const lessonAt = `O4483, the lesson before any key, at the first read of the ride behind the route by clicks alone, Mouse control ${taught.mode}`;
      say(taught.screen.id === 'teach_captions' && KEYS_MOMENTS.includes(taught.screen.moment),
        `${tag}: ${lessonAt}: THE MOMENT is the keys' own, held equal to ${KEYS_MOMENTS.join(' or ')}: ${JSON.stringify({ screen: taught.screen, tick: taught.tick })}`);
      say(taught.device === 'keys',
        `${tag}: ${lessonAt}: THE DEVICE the lesson reads is the keys (a window with no touch; no key, no stick, nothing steered): ${JSON.stringify({ device: taught.device })}`);
      say(taught.caps > 0 && drew.ride && taught.mouse === 0 && !drew.point && taught.steers === 0 && r.steers === 0,
        `${tag}: ${lessonAt}: DRAWN are the keys' caps and words (\`${WORDS.ride}\`), never the mouse's icon nor its words (\`${WORDS.point}\`), and nothing steered through the route: ${JSON.stringify({ caps: taught.caps, words: drew, mouseIcons: taught.mouse, steers: taught.steers, steersAtFirstRead: r.steers })}`);
      await walked('the route, by clicks alone');
      // 065, THE POINTER STRAIGHT OVER OR UNDER THE KNIGHT WHERE NO SIDE WAS TOLD BEFORE (the lead's cm349 of Dec 17,
      // 2026: "Once active and beyond the dead zone, where x is equal and no previous side exists, use the rider's
      // existing side for the pointer only; tell the exact vertical bearing"; src/app/inputs/face.ts). "Straight"
      // is to the last digit: `upright` seeks a place of the page whose x the page's own sums (src/app/game.ts
      // `toCanvas`, src/app/inputs/mouse.ts `groundOf`, `tellFace`) bring onto the knight's x, moves the pointer
      // there, `down` L under him (over him where `down` is less than nought), and tells whether the x the browser
      // then handed is such a place. Where none is found the pointer is not moved and the say falls.
      const GRID = 1000; // src/sim/contract/inputs.ts `STEER_GRID`: "A code constant of the file format, not a number of the game".
      const upright = async (what, down) => {
        await run(() => {
          if (window.__overHim === undefined) {
            window.__handedX = null;
            window.__handedY = null;
            window.__handedN = 0;
            window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { window.__handedX = e.clientX; window.__handedY = e.clientY; window.__handedN += 1; } }, true);
            // The pointer's place on the ground by the page's own sums, in the picture that stands, beside the knight's.
            window.__places = (cx, cy) => {
              const s = window.game.state();
              const c = document.getElementById('stage');
              const r = c.getBoundingClientRect();
              return {
                pointer: { x: s.view.x - s.view.w / 2 + ((((cx - r.left) / r.width) * c.width) / c.width) * s.view.w, y: s.view.y - s.view.h / 2 + ((((cy - r.top) / r.height) * c.height) / c.height) * s.view.h },
                knight: { x: s.rider.pos.x, y: s.rider.pos.y },
              };
            };
            // Straight is as src/app/inputs/face.ts `faceOfPointer` reads it: neither more nor less than his x.
            window.__overHim = (cx) => { const at = window.__places(cx, 0); return at.pointer.x === at.knight.x; };
            // The seeking, as it stood, now asked by the last look of the telling in that look's own task (`look`,
            // cm387): the place is read straight before the move and not a trip of the page earlier.
            window.__seek = (down) => {
              const s = window.game.state();
              const r = document.getElementById('stage').getBoundingClientRect();
              const mid = r.left + ((s.rider.pos.x - (s.view.x - s.view.w / 2)) / s.view.w) * r.width;
              const x = [Math.round(mid), Math.floor(mid), Math.ceil(mid), mid].find((cx) => window.__overHim(cx)) ?? null;
              return { x, mid, y: r.top + ((s.rider.pos.y + down - (s.view.y - s.view.h / 2)) / s.view.h) * r.height, facing: s.rider.facing, n: window.__handedN };
            };
          }
        });
        const before = await ride();
        // ONE step: the straight place is the only place the browser hands on this move, so no place between, off his x,
        // is heard past the dead zone before it (floor reader 5's finding of Dec 17, 2026). `handed.n` less `spot.n` is
        // the count of the mouse's places the browser handed the page from the seeking to the reading: it must be one.
        let spot = { x: null, mid: null, y: null, facing: null, n: null };
        const now = await tell(what, async () => { spot = (await move({ under: down }, 1)).spot ?? spot; });
        // `places`: where the pointer and the knight stand, read behind the telling by the same sums, so that a fall for a
        // place not straight over him is told apart from a fall of the rule by the print alone (floor reader 5, Dec 17, 2026).
        const handed = await run(() => ({
          x: window.__handedX, y: window.__handedY, n: window.__handedN,
          straight: window.__handedX !== null && window.__overHim(window.__handedX),
          places: window.__handedX === null ? null : window.__places(window.__handedX, window.__handedY),
        }));
        return { ...now, spot, handed, was: before.told, facesBefore: before.faces };
      };
      // A WAKE THAT LAYS A TOLD SIDE ANEW ON A FRESH RIDE (cm415), by a deed the text had: the pointer moved `ahead` L
      // to the knight's right in three places, a real mouse's, as the tellings 6, 14 and 29 move it. `from`: where the
      // pointer lay before it, and `to`: where it was sent, are a print alone (floor reader 5's term of 2:47:41 PM: the
      // place of the click that left it there stands in no stamp kept; NOT MEASURED until a ride prints it).
      const wake = async (what, ahead) => {
        const from = { ...lies };
        const stood = await ride();
        let to = null;
        const now = await tell(what, async () => { to = (await move({ ahead }, 3)).at ?? null; });
        return { ...now, from, to, facesBefore: stood?.faces ?? null };
      };
      if (by === 'mouse') {
        // 065, RULES 3 AND 4 THROUGH THE PAGE'S EARS (kit/addenda/065-on-a-computer-the-pointer-aims-the-forward-
        // weapons-from-the-first-ride.md; src/app/inputs/pointer-voice.ts): in each ride the pointer is silent at the
        // start; a move shorter than `mouse_steer_deadzone_L` is long in this window is no move; a pointer the browser
        // calls a touch or a pen is no mouse and moves nothing of it (src/app/game.ts hears the kind). The pointer lies
        // where the click of Ride left it. The move that wakes it is the one straight over him below (cm349); the old one, to his right, comes behind it.
        const deadL = await run(() => window.game.core.data.number('mouse_steer_deadzone_L'));
        const perL = await run(() => document.getElementById('stage').getBoundingClientRect().width / window.game.state().view.w);
        const SHORT = 2;
        const touch = () => make({ make: 'touch' }, { ahead: r.reach });
        // RIDE A: the tellings 1 to 5, the first hand's checkpoint where it stood, 6 to 9. The lines of each ride stand
        // at the indent they had, within the braces of their ride: no line of them is turned but the head of a say.
        if (leg === 'A') {
        const still = await tell('the pointer where the click of Ride left it', async () => {});
        rule([still], still.told === null && still.faces === 0, `${tag}: 065 rule 3: the pointer lies still at the start of the ride: nothing told: ${JSON.stringify(still)}`);
        const short = await tell('a move shorter than the dead zone', () => move({ to: { x: clicked.x + (deadL * perL) / SHORT, y: clicked.y } }, 3));
        rule([short], typeof deadL === 'number' && deadL > 0 && typeof perL === 'number' && perL > 0 && short.told === null && short.faces === 0,
          `${tag}: 065 rule 3: a move of ${deadL / SHORT} L, shorter than the dead zone (${deadL} L; ${perL} px of the page to one L): nothing told: ${JSON.stringify(short)}`);
        const alien = {};
        for (const kind of ['touch', 'pen']) {
          alien[kind] = await tell(`a move of a pointer the browser calls ${kind}`, () => make({ make: 'alien', kind }, { ahead: -r.reach }));
        }
        rule([alien.touch, alien.pen], ['touch', 'pen'].every((kind) => alien[kind].told === null && alien[kind].faces === 0),
          `${tag}: 065 rule 4: a move the browser calls a touch's or a pen's, ${r.reach} L to his left, is no mouse's: nothing told: ${JSON.stringify(alien)}`);
        // The first move of the ride past the dead zone goes straight over him (cm349): no side was told before.
        const over = await upright('the pointer moved straight over him, the first move of the ride past the dead zone', -r.reach);
        rule([over], over.handed.straight && over.handed.n === over.spot.n + 1 && over.was === null && over.told === over.spot.facing && over.last?.side === over.spot.facing && over.last?.x === 0 && over.last?.y === -GRID && over.faces === over.facesBefore + 1,
          `${tag}: 065 rule 3, the first wake straight over him (cm349): the pointer ${r.reach} L over the knight, its x his to the last digit (${over.handed.straight}), the one place the browser handed on the way (${over.handed.n - over.spot.n}), no side told before (${over.was}): it tells his own side (${over.spot.facing}) and the bearing straight up (0, ${-GRID}), sent once: ${JSON.stringify(over)}`);
        // THE FIRST HAND'S CHECKPOINT (the lead's cm402 and cm404 of Dec 17, 2026): behind the first reading straight over
        // him and before the pair of right and left, the ride's first hand is met here, of itself, with nothing sent.
        await firstHand('behind the first wake straight over him, before the pointer to his right and to his left');
        const right = await tell('the pointer to his right', () => move({ ahead: r.reach }, 3));
        const left = await tell('the pointer to his left', () => move({ ahead: -r.reach }, 3));
        rule([right, left], right.told === 1 && right.last?.side === 1 && left.told === -1 && left.last?.side === -1 && left.faces === right.faces + 1,
          `${tag}: the pointer ${r.reach} L to his right tells 1, to his left -1, each sent once: ${JSON.stringify({ right, left })}`);
        rule([left], left.steers === 0, `${tag}: the mouse steers nothing while Mouse control is Face (one mouse never has two jobs, D4): steer inputs ${left.steers}`);
        if (stills) await page.screenshot({ path: `${out}/face--${name}--mouse--left.png` });
        const gone = await tell('the pointer out of the window', () => make({ make: 'leave' }));
        // Out of the window its last place holds (kit/addenda/065, rule 3; the lead's cm312 of Dec 17, 2026, (1)):
        // the side told stands, and no input without a side is sent, so the count of face inputs does not grow.
        rule([gone, left], gone.told === -1 && gone.last?.side === -1 && gone.faces === left.faces, `${tag}: the pointer leaves the window: its last place holds: the side told stands and no input without a side is sent: ${JSON.stringify(gone)}`);
        const back = await tell('the pointer back, to his right', () => move({ ahead: r.reach }, 3));
        // On its way back it crosses him from the left, where it was: more than one telling may be logged.
        rule([back, gone], back.told === 1 && back.last?.side === 1 && back.faces > gone.faces, `${tag}: the pointer back in the window tells again: ${JSON.stringify(back)}`);
        }
        // RIDE B: a wake to his right in the place of the telling 9, by the deed of 6, asked as 9 was (it tells 1, the
        // last face of side 1, the faces more than before: from where the click of Ride left it the pointer may cross
        // him); then the key, 10, 11, 12, the first hand's checkpoint while the pointer is silent, 13, 14. The key reads
        // this wake where it read 9 (`back`); `within`, `lay`, `landed` are this ride's own.
        if (leg === 'B') {
        const back = await wake('the pointer to his right, the wake of this ride', r.reach);
        rule([back], back.told === 1 && back.last?.side === 1 && typeof back.facesBefore === 'number' && back.faces > back.facesBefore, `${tag}: 065 rule 3: the wake of this ride: the pointer moved ${r.reach} L to his right from where the click of Ride left it tells 1: ${JSON.stringify(back)}`);
        // The keys steer while the pointer aims (BALANCE-feel.md l.282): he is steered to the left, the told side stays the pointer's.
        // WHAT THE LINE BELOW SAYS OF ITSELF (the lead's sa140 (2) of Dec 12, 2026: this line fell once in three whole
        // runs with a steer of 0,0 and its log could not say whether the script lost the key or the game did): the
        // keys the page itself heard go down (a listener of this check's own), the screen and the tick before the key
        // and at the reading, whether the steps waited for were counted (a hand that opens stops the clock, and the
        // wait then ends by its time, uncounted), the steer inputs the game logged and the last of them, and whether
        // the page held the focus.
        // The listener is laid once on a page (floor reader 2's reading of Dec 12, 2026, 8:31 PM MT: laid at each run of the part, a key could print twice on a page not loaded anew).
        await run(() => { if (window.__keysDown === undefined) window.addEventListener('keydown', (e) => { window.__keysDown.push(e.code); }, true); window.__keysDown = []; });
        await handAway();
        const before = await ride();
        await page.keyboard.down('a');
        // THE STEER IS READ WHEN IT STANDS, AND THE WAIT ENDS WHERE A HAND OPENS (the cause of the fall, as measured
        // under Node and written in work/reports/screens_app_builder.md: a key held from the step this line presses
        // it at can open the ride's first Level up hand before the steps waited for are counted; the steer stood to
        // the left until the hand, and under a hand the page tells the rest, src/app/game.ts `steerFromKeys`, so the
        // line read a steer at rest that no one had lost). The clauses are the three they were: he is steered to the
        // left (read as soon as the state says so), and after the wait the told side and the count of tellings are
        // the pointer's. PICK (no line of the plan speaks of a check's wait): to undo, the steer read after the wait.
        const steered = await until(() => (window.game.state()?.rider.steer.x ?? 0) < 0, 20000);
        const first = await ride();
        const goal = first.tick + r.wait;
        const counted = await until((to) => (window.game.state()?.clock.tick ?? 0) >= to || window.game.screen().id === 'level_up', 20000, goal);
        const keyed = await ride();
        const heard = await run(() => ({ keys: window.__keysDown, focus: document.hasFocus() }));
        await page.keyboard.up('a');
        // THE BLOCK OF THE KEY IS NO TELLING: what it read is answered for here (cm415: "validity of every group
        // including walks, key, pause, checkpoint"). `keyRead`: the reading the says below read (the field before the
        // key and at the reading, the wait counted by the ride's own tick); the group's member asks the steer besides.
        const keyWhy = [
          ...(LIVE.includes(before?.screen?.id) ? [] : ['look: the ride did not stand on the field before the key']),
          ...(counted === true && typeof keyed?.tick === 'number' && keyed.tick >= goal ? [] : ['wait: the wait behind the key did not reach its step']),
          ...(LIVE.includes(keyed?.screen?.id) ? [] : ['reading: the screen at the reading behind the key is not the field']),
        ];
        member('key', 'a key held to the left while the pointer tells', [...keyWhy, ...(steered === true ? [] : ['steer: he was not steered to the left within the look'])]);
        const keyRead = { what: 'the reading behind the key held to the left', unknown: keyWhy };
        rule([back, keyRead], steered && first.steer.x < 0 && keyed.told === 1 && keyed.faces === back.faces, `${tag}: a key steers him left while the pointer, to his right, still tells 1: ${JSON.stringify({ steer: first.steer, told: keyed.told, faces: keyed.faces, before: { tick: before.tick, screen: before.screen, steers: before.steers }, steered: { tick: first.tick, screen: first.screen }, at: { tick: keyed.tick, screen: keyed.screen, steer: keyed.steer, steers: keyed.steers, lastSteer: keyed.lastSteer }, counted, heard })}`);
        // 065, RULE 5: while the pointer lies within the dead zone of the knight's place the last direction told
        // holds. It comes from his right, where it told 1, to his left and within the dead zone: 1 still, nothing sent.
        let lay = null;
        const within = await tell('the pointer within the dead zone of the knight, on his left', async () => { lay = (await move({ ahead: -deadL / SHORT }, 3)).at; });
        rule([within, keyRead], within.told === 1 && within.faces === keyed.faces, `${tag}: 065 rule 5: the pointer ${deadL / SHORT} L to his left, within the dead zone: the side told last holds, nothing sent: ${JSON.stringify(within)}`);
        // 065, RULE 4: a touch that lands in the ride silences the pointer until it moves again as rule 3 has it,
        // the move counted from the place where it lay when the touch landed (the lead's cm298 of Dec 17, 2026).
        const landed = await tell('a touch that lands on the field and lifts', touch);
        rule([landed, within], landed.told === null && landed.last !== null && !('side' in landed.last) && landed.faces === within.faces + 1,
          `${tag}: 065 rule 4: a touch lands: the pointer is silent, the told side taken away by an input with no side: ${JSON.stringify(landed)}`);
        const lying = await tell('the pointer still behind the touch', async () => {});
        // THE FIRST HAND'S CHECKPOINT OF RIDE B (cm415: "firstHand while silent"): behind the reading of the pointer
        // lying still behind the touch and before its short move. The pointer is silent and nothing is told; a hand
        // met in a wait before it is the checkpoint met, with no wait.
        await firstHand('behind the pointer lying still behind the touch, before the move shorter than the dead zone');
        const crept = await tell('a move shorter than the dead zone behind the touch', () => move({ to: { x: lay.x - (deadL * perL) / SHORT, y: lay.y } }, 3));
        rule([lying, crept, landed], lying.told === null && lying.faces === landed.faces && crept.told === null && crept.faces === landed.faces,
          `${tag}: 065 rule 4: behind the touch the pointer lying still, and moved ${deadL / SHORT} L, tells nothing: ${JSON.stringify({ lying, crept })}`);
        const again = await tell('the pointer moved again, to his left', () => move({ ahead: -r.reach }, 3));
        rule([again, landed], again.told === -1 && again.last?.side === -1 && again.faces === landed.faces + 1, `${tag}: 065 rule 4: moved again further than the dead zone, to his left, it tells -1, sent once: ${JSON.stringify(again)}`);
        }
        // RIDE C: a wake far to his left by the deed of 14 (it tells -1, the last face of side -1, the faces more than
        // before; "sent once" is not asked of it: the place the pointer comes from is in no stamp kept), then 15, the
        // Pause, 16, 17. No checkpoint: the ride ends before its first hand is looked for.
        if (leg === 'C') {
        const roused = await wake('the pointer moved again, to his left, the wake of this ride', -r.reach);
        rule([roused], roused.told === -1 && roused.last?.side === -1 && typeof roused.facesBefore === 'number' && roused.faces > roused.facesBefore, `${tag}: 065 rule 3: the wake of this ride: the pointer moved ${r.reach} L to his left from where the click of Ride left it tells -1: ${JSON.stringify(roused)}`);
        // 065, RULE 3, UNDER A SCREEN: "A move of the pointer under a screen does not count." Silenced by a second
        // touch, the Pause opened and closed by the page's own door (no move of the mouse), the pointer moved far to
        // his right under it: back on the field it tells nothing until it moves again. THIS CASE FALLS where the page
        // does not tell the voice of a step under a screen (src/app/game.ts `tellFace`): the move under the Pause
        // would then count at the first live step. The measure and the moves are both in the page's pixels.
        const hushed = await tell('a second touch that lands and lifts', touch);
        await handAway();
        const pauseId = await run(() => window.game.controls().find((c) => c.enabled && !c.unseen && /pause/.test(c.id))?.id ?? null);
        const opened = typeof pauseId === 'string' && (await run((id) => window.game.pressControl(id), pauseId)) === true && await until(() => window.game.screen().id === 'pause', 20000);
        const moved = await paused('the pointer moved far to his right under the Pause', () => move({ ahead: r.reach }, 3));
        const closing = await run(() => window.game.pressControl('run.pause.resume'));
        const closed = closing === true && await until(() => window.game.screen().id !== 'pause', 20000);
        member('door', "the Pause opened and closed by the page's own door", opened && closed ? [] : [`door: the Pause opened ${opened}, closed ${closed}`]);
        const after = await tell('the pointer where it lay under the Pause', async () => {});
        rule([hushed, moved, after], hushed.told === null && opened && closed && after.told === null && after.faces === hushed.faces,
          `${tag}: 065 rule 3: a move of ${r.reach + r.reach} L made under a Pause does not count: back on the field nothing is told: ${JSON.stringify({ pauseId, opened, closed, hushed, after })}`);
        const woken = await tell('the pointer moved again, to his left, behind the Pause', () => move({ ahead: -r.reach }, 3));
        // On its way it crosses him from the right, where it lay: more than one telling may be logged.
        rule([woken, after], woken.told === -1 && woken.last?.side === -1 && woken.faces > after.faces, `${tag}: 065 rule 3: moved again behind the Pause it tells: ${JSON.stringify(woken)}`);
        }
      } else {
        const HALF = 2;
        // RIDE D: the tellings 18 to 22, the walk over the Pause to Face, the first hand's checkpoint where it stood,
        // 23 to 25. RIDE E: the same walk with its say, 23 to 25 again with their say whole, 26, the checkpoint while
        // the pointer is silent, 27, 28, 29. RIDE F: the same walk with its say, a wake to his right by the deed of 29,
        // asked as 29 was, then 30 to 33; the say of the left stick reads this wake where it read 29 (`anew`).
        if (leg === 'D') {
        const inside = await tell('the right stick inside the dead zone', () => aim(r.dead / HALF, 0));
        rule([inside], inside.told === null && inside.faces === 0, `${tag}: the right stick at ${r.dead / HALF}, inside the dead zone (${r.dead}): nothing told: ${JSON.stringify(inside)}`);
        const right = await tell('the right stick to the right', () => aim(1, 0));
        const left = await tell('the right stick to the left', () => aim(-1, 0));
        rule([right, left], right.told === 1 && right.last?.side === 1 && left.told === -1 && left.last?.side === -1 && left.faces === right.faces + 1,
          `${tag}: the right stick leaning right tells 1, left -1, each sent once: ${JSON.stringify({ right, left })}`);
        if (stills) await page.screenshot({ path: `${out}/face--${name}--stick--left.png` });
        const up = await tell('the right stick straight up', () => aim(0, -1));
        // The bearing goes beside the side (kit/addenda/036, rule 5; src/app/inputs/face.ts `faceBearing`; src/app/core.ts
        // `face`): where the side stands and the bearing changes, one input more is sent. The lead's cm353 of Dec 17,
        // 2026: straight up "exactly left.faces + 1, last face side -1 x 0 y -STEER_GRID"; let go "exactly up.faces + 1
        // and last face with no side, x or y".
        const STEER_GRID = 1000; // src/sim/contract/inputs.ts l.13: "A code constant of the file format, not a number of the game".
        rule([up, left], up.told === -1 && up.faces === left.faces + 1 && up.last?.side === -1 && up.last?.x === 0 && up.last?.y === -STEER_GRID,
          `${tag}: the right stick straight up keeps the side that stood, and one input more tells the bearing straight up beside it (side -1, x 0, y ${-STEER_GRID}): ${JSON.stringify(up)}`);
        const gone = await tell('the right stick let go', () => aim(0, 0));
        rule([gone, up], gone.told === null && gone.last !== null && !('side' in gone.last) && !('x' in gone.last) && !('y' in gone.last) && gone.faces === up.faces + 1,
          `${tag}: the right stick let go: the told side is taken away by one input more, with no side and no bearing: ${JSON.stringify(gone)}`);
        rule([gone], gone.steers === 0, `${tag}: the right stick steers nothing: steer inputs ${gone.steers}`);
        }
        // 065, RULE 4, THE CONTROLLER'S HALF THROUGH THE PAGE (the lead's cm317 of Dec 17, 2026, (1 iii) and (3);
        // kit/addenda/065-on-a-computer-the-pointer-aims-the-forward-weapons-from-the-first-ride.md, rule 4: "Where a
        // touch lands in a ride, or a controller is used in it, the pointer is silent until it moves again as rule 3
        // has it"). THE CASE A PLAYER MEETS FROM THE FIRST RIDE UNDER 065: the stick on while Mouse control stands at
        // Face. WHICH STICK: the controller's RIGHT stick, axes 2 and 3 of the pad this part lays in (`aim` above),
        // Right-stick facing on by its click in the route. Mouse control was walked to Off for the old say of the
        // route; here it is laid to Face BY CLICKS in this very ride: the Pause by the page's own door, then its
        // Settings, Controls, the control's own steps (`mouseModeSteps`), Back and Resume. A controller is used at a
        // step where a stick of it lies past its dead zone (the lead's pick (ii) of cm317). THIS CASE FALLS where the
        // page lets the pointer tell again as soon as the stick is let go (src/app/inputs/face.ts `faceTold`: "the
        // pointer when it is let go"). It asks what rule 4 says and no more.
        await handAway();
        const padPause = await run(() => window.game.controls().find((c) => c.enabled && !c.unseen && /pause/.test(c.id))?.id ?? null);
        const padOpened = typeof padPause === 'string' && (await run((id) => window.game.pressControl(id), padPause)) === true && await until(() => window.game.screen().id === 'pause', 20000);
        const over = [];
        over.push(['run.pause.settings', await click('run.pause.settings')]);
        await until(() => window.game.controls().some((c) => c.id === 'menu.settings.group_controls' && c.enabled), 20000);
        over.push(['menu.settings.group_controls', await click('menu.settings.group_controls')]);
        const stepper = mouseModeSteps(run, until, click);
        await stepper.laid();
        const toFace = await stepper.walk('face', over);
        over.push(['back', await click('back')]);
        const padBack = await until(() => window.game.screen().id === 'pause' && window.game.controls().some((c) => c.id === 'run.pause.resume' && c.enabled), 20000);
        over.push(['run.pause.resume', await click('run.pause.resume')]);
        const padOn = await until(() => window.game.state() !== null && !window.game.controls().some((c) => c.id === 'run.pause.resume'), 20000);
        const both = await run(() => ({ mode: String(window.game.core.store.setting('mouse_control_mode')), stick: String(window.game.core.store.setting('right_stick_facing')) }));
        member('door', 'the Pause opened, each click of the walk laid, back to the Pause and on to the ride', padOpened && over.every(([, went]) => went) && padBack && padOn ? [] : [`door: the Pause opened ${padOpened}, the clicks ${over.map(([id, went]) => `${id} ${went}`).join(', ')}, back ${padBack}, on ${padOn}`]);
        const strode = await walked('the walk over the Pause to Face, by clicks');
        rule([strode], padOpened && over.every(([, went]) => went) && padBack && padOn && both.mode === 'face' && both.stick === 'on',
          `${tag}: 065 rule 4, the controller's half: Mouse control laid to Face by clicks in this ride, over the Pause (${toFace.met.join(' > ')}): ${over.map(([id, went]) => `${id}${went ? '' : ' (NOT LAID)'}`).join(', ')}; the settings then: ${JSON.stringify(both)}; the Pause (${padPause}) opened: ${padOpened}, met again behind Back: ${padBack}, the ride on: ${padOn}`);
        const padDeadL = await run(() => window.game.core.data.number('mouse_steer_deadzone_L'));
        const padPerL = await run(() => document.getElementById('stage').getBoundingClientRect().width / window.game.state().view.w);
        const PART = 2;
        let padLay = null;
        // THE FIRST HAND'S CHECKPOINT of the stick's ride (cm404): behind the whole walk over the Pause to Face and its
        // say, before the move of six places. No checkpoint stands for a later hand of either ride.
        if (leg === 'D') await firstHand('behind the walk over the Pause to Face, before the pointer moved far to his right, then far to his left');
        if (leg === 'D' || leg === 'E') {
        const awake = await tell('the pointer moved far to his right, then far to his left', async () => {
          await move({ ahead: r.reach }, 3);
          padLay = (await move({ ahead: -r.reach }, 3)).at;
        });
        const leaned = await tell('the right stick leaned to the right, the pointer not moved', () => aim(1, 0));
        const freed = await tell('the right stick let go, the pointer not moved', () => aim(0, 0));
        rule([awake, leaned, freed], awake.told === -1 && freed.told === null,
          `${tag}: 065 rule 4: the pointer on his left told -1; the right stick leaned and let go, a controller used, the pointer not moved: the pointer is silent: ${JSON.stringify({ awake, leaned, freed })}`);
        if (leg === 'E') {
        const rested = await tell('the pointer still behind the stick', async () => {});
        // THE FIRST HAND'S CHECKPOINT OF RIDE E (cm415: "firstHand while silent"): behind the reading of the pointer
        // lying still behind the stick and before its short move. The pointer is silent and nothing is told.
        await firstHand('behind the pointer lying still behind the stick, before the move shorter than the dead zone');
        const inched = await tell('a move shorter than the dead zone behind the stick', () => move({ to: { x: padLay.x - (padDeadL * padPerL) / PART, y: padLay.y } }, 3));
        rule([rested, inched, freed], rested.told === null && rested.faces === freed.faces && inched.told === null && inched.faces === freed.faces,
          `${tag}: 065 rule 4: behind the stick the pointer lying still, and moved ${padDeadL / PART} L, tells nothing: ${JSON.stringify({ rested, inched })}`);
        // Behind the handoff the pointer's first move past the dead zone goes straight under him (cm349): the stick
        // took the told side away, so no side was told before.
        const under = await upright('the pointer moved again, straight under him, behind the stick', r.reach);
        rule([under], under.handed.straight && under.handed.n === under.spot.n + 1 && under.was === null && under.told === under.spot.facing && under.last?.side === under.spot.facing && under.last?.x === 0 && under.last?.y === GRID && under.faces === under.facesBefore + 1,
          `${tag}: 065 rule 4, behind the stick straight under him (cm349): the pointer ${r.reach} L under the knight, its x his to the last digit (${under.handed.straight}), the one place the browser handed on the way (${under.handed.n - under.spot.n}), no side told before (${under.was}): it tells his own side (${under.spot.facing}) and the bearing straight down (0, ${GRID}), sent once: ${JSON.stringify(under)}`);
        const anew = await tell('the pointer moved again, to his right', () => move({ ahead: r.reach }, 3));
        rule([anew], anew.told === 1 && anew.last?.side === 1, `${tag}: 065 rule 4: moved again further than the dead zone, to his right, it tells 1: ${JSON.stringify(anew)}`);
        }
        }
        if (leg === 'F') {
        const anew = await wake('the pointer moved again, to his right, the wake of this ride', r.reach);
        rule([anew], anew.told === 1 && anew.last?.side === 1, `${tag}: 065 rule 3: the wake of this ride: the pointer moved ${r.reach} L to his right from where the walk's last click left it tells 1: ${JSON.stringify(anew)}`);
        // 065, RULE 4, THE OTHER HALF OF A CONTROLLER USED (the lead's pick (ii) of cm317, as I tell it: any button of it
        // down or a stick of it past its dead zone; floor reader 5's find of Dec 17, 2026: the page lays its flag
        // from the reader's `active` or from the right stick's aim, src/app/game.ts, and the lines above lean the right
        // stick alone, so nothing held that the page lays the flag from `active`). Here the LEFT stick is leaned past
        // its dead zone and let go: the pointer, telling 1 from the lines above, is silent until it moves again. The
        // pad of this part reads its left stick as at rest by a line of its own; in this ride that read is laid over
        // on the same pad (the page meets no new controller): the left stick as `window.__lean` has it, the right
        // stick by the old read. The left stick steers him: its own deed, printed here and asked nothing of. THIS CASE
        // FALLS where the page lays the flag from the right stick alone, or lets the pointer tell behind the stick.
        const leanable = await run(() => {
          const pad = navigator.getGamepads()[0] ?? null;
          const old = pad === null ? undefined : Object.getOwnPropertyDescriptor(pad, 'axes')?.get;
          if (typeof old !== 'function') return false;
          window.__lean = [0, 0];
          Object.defineProperty(pad, 'axes', { configurable: true, get() { const a = old.call(pad); return [window.__lean[0], window.__lean[1], a[2], a[3]]; } });
          return true;
        });
        const lean = (x, y) => make({ make: 'lean', to: [x, y] });
        const leftLeaned = await tell('the left stick leaned to the right, the pointer not moved', () => lean(1, 0));
        const leftFreed = await tell('the left stick let go, the pointer not moved', () => lean(0, 0));
        const leftRested = await tell('the pointer still behind the left stick', async () => {});
        rule([anew, leftLeaned, leftFreed, leftRested], leanable === true && anew.told === 1 && leftFreed.told === null && leftRested.told === null && leftRested.faces === leftFreed.faces,
          `${tag}: 065 rule 4: the pointer told 1; the LEFT stick leaned and let go, a controller used, the pointer not moved: the pointer is silent, and lying still tells nothing (the stick steered him: steer inputs ${anew.steers} before, ${leftLeaned.steers} with it): ${JSON.stringify({ leanable, leftLeaned, leftFreed, leftRested })}`);
        // ROW O4483, A GUARD (it stands before the correction and behind it, and is not the fail first): a controller
        // used is never replaced. Behind the left stick, which steered him, the device the lesson reads is the
        // controller; the ride's lesson is over ("fades as soon as the player steers", game-plan/SCREENS-run.md
        // l.907) or is the controller's own moment by equality; no icon of the mouse is drawn. One read, nothing
        // made for it. THIS FALLS where a stale form of the mouse, or the window's fallback, answers over a
        // controller told.
        const padTaught = await taughtNow();
        say(padTaught.device === 'controller' && (padTaught.screen.id !== 'teach_captions' || PAD_MOMENTS.includes(padTaught.screen.moment)) && padTaught.mouse === 0 && !wordsOf(padTaught).point && leftLeaned.steers > anew.steers,
          `${tag}: O4483, behind the left stick leaned and let go, Mouse control ${padTaught.mode}: THE DEVICE the lesson reads is the controller, never replaced; the ride's lesson is over or is the controller's own (${PAD_MOMENTS.join(' or ')}), and nothing of the mouse's lesson is drawn (the stick steered him: steer inputs ${anew.steers} before, ${leftLeaned.steers} with it): ${JSON.stringify({ device: padTaught.device, screen: padTaught.screen, tick: padTaught.tick, mouseIcons: padTaught.mouse, words: wordsOf(padTaught) })}`);
        const leftAnew = await tell('the pointer moved again, far to his right, then far to his left', async () => {
          await move({ ahead: r.reach }, 3);
          await move({ ahead: -r.reach }, 3);
        });
        rule([leftAnew], leftAnew.told === -1 && leftAnew.last?.side === -1, `${tag}: 065 rule 4: moved again further than the dead zone, to his left, it tells -1: ${JSON.stringify(leftAnew)}`);
        }
      }
      // THE GROUP'S SAY (cm415; floor reader 5's term 4): UNKNOWN OF THE PAGE where any member of this ride was
      // refused, is missing, stands twice or out of its place: every telling, wake and telling made again, the
      // clicks of the route and of the walk, the Pause's door, the block of the key, the deed under the Pause, the
      // checkpoint. No say of a rule is hidden by it: each stands or falls above by itself. The hands are printed.
      const held = grouped(PLAN[leg], parts);
      const answered = await run(() => window.__hands ?? 0);
      groups.push(leg);
      say(held.length === 0, `${tag}: ${held.length === 0 ? `THE GROUP ${leg} STANDS` : `UNKNOWN OF THE PAGE, no fall of a rule: THE GROUP ${leg} DOES NOT STAND`}: ${parts.length} members laid, ${PLAN[leg].length} in the plan, ${parts.filter((x) => !valid(x)).length} refused; hands answered on this page: ${JSON.stringify(answered)}: ${JSON.stringify({ why: held, members: parts.map((x) => `${x.kind}: ${x.what}${valid(x) ? '' : ' (REFUSED)'}`) })}`);
      await ownResumed(page, tag);
      say(faults.length === 0, `${tag}: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
      const lines = stallLines.length;
      await context.close();
      closes.push({ leg, lines: stallLines.length - lines, gone: stallLines.slice(lines).some((line) => line.includes('the page no longer answered')) });
      // K1's line of Dec 17, 2026, 2:42:43 PM: the seconds of each ride, a print alone; nothing is asked of it.
      console.log(`page-check: NOTE  ${tag}: this ride took ${((Date.now() - began) / 1000).toFixed(1)} s from its window opened to its page closed (a print alone)`);
    }
    // THE INVENTORY'S SAY, behind the six rides (not by `only=gap`, which rides none: its cases (k) to (o) ask the
    // same helper).
    if (only !== 'gap') {
      const lived = ridden.filter((x) => x.leg !== 'gap');
      const why = inventory(PLAN, lived, groups, closes);
      say(why.length === 0, `${name}: face: THE INVENTORY OF THE SIX RIDES: ${lived.length} readings laid by the helper, ${Object.values(PLAN).flat().filter(([kind]) => READS.includes(kind)).length} in the plan (${JSON.stringify(HELD)}), ${lived.filter((x) => x.valid).length} of them not refused; groups said: ${groups.join(', ')}; pages closed: ${JSON.stringify(closes)}; ${why.length === 0 ? 'each name once, in its ride and in its place' : `IT DOES NOT STAND: ${JSON.stringify(why)}`}: ${JSON.stringify(lived.map((x) => `${x.leg}: ${x.what}`))}`);
    }
  }
  // R119 (the lead's ruling of Dec 4, 2026, 2:58 PM MT): NO RIDE BEGINS ON STAND-INS OF A PACK THAT EXISTS.
  // "(e) The test: on a device answering 2048 with a pack of 4096 the press shows the plate and no tick runs;
  // with the pack standing at the second asking the ride begins and the player sees nothing of it; with the
  // round after's packs of at most 2048 px the same device rides painted (that last one when the sheets' packs
  // have landed; name it owed until then)." The presses are a mouse's and a key's own, through the page's
  // listeners: `pressControl` is a tool's door and is asked nothing (src/app/game.ts).
  if (only === null || only === 'refused') {
    /** The page by the clock, in its own window (the first four cases); the reference windows by their names (1b). */
    const name = 'live';
    /** The largest side a picture may have on the device of this check (WebGL's own word for it, MAX_TEXTURE_SIZE). */
    const MAX_TEXTURE_SIZE = 0x0D33;
    const sides = packs.flatMap((pack) => JSON.parse(readFileSync(`${packsAt}/${pack}/pack.json`, 'utf8')).sheets.filter((sheet) => typeof sheet.width === 'number').map((sheet) => Math.max(sheet.width, sheet.height)));
    const largest = sides.length > 0 ? Math.max(...sides) : 0;
    /** A device that takes no sheet of the built site: half the largest sheet's side. */
    const HALF = 2;
    const small = largest / HALF;
    const open = async ({ side = null, standIns = false, failFirst = false, driven = null, view = { width: 1280, height: 720 } } = {}) => {
      const context = await browser.newContext({ viewport: view, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message)));
      if (side !== null) await page.addInitScript(([word, side]) => {
        const real = WebGL2RenderingContext.prototype.getParameter;
        WebGL2RenderingContext.prototype.getParameter = function (p) { return p === word ? side : real.call(this, p); };
      }, [MAX_TEXTURE_SIZE, side]);
      // Every screen the page shows, in order, a change a line: what the player saw.
      await page.addInitScript(() => {
        window.__seen = [];
        const look = () => {
          const g = window.game;
          if (g !== undefined) { const id = g.screen().id; if (window.__seen.at(-1) !== id) window.__seen.push(id); }
          requestAnimationFrame(look);
        };
        requestAnimationFrame(look);
      });
      const asks = [];
      page.on('request', (r) => { const m = /assets\/([^/]+)\/pack\.json/.exec(r.url()); if (m) asks.push(m[1]); });
      const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
      const until = (fn, ms, arg = null) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
      const middle = (id) => run((id) => {
        const c = document.getElementById('stage');
        const r = c.getBoundingClientRect();
        const k = window.game.controls().find((b) => b.id === id && b.enabled && !b.unseen);
        return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height } : null;
      }, id);
      const click = async (id) => { const at = await middle(id); if (at === null || at.fault) return false; await page.mouse.click(at.x, at.y); return true; };
      const stands = () => run(() => {
        const g = window.game;
        const s = g.state();
        return { screen: g.screen(), tick: s?.clock.tick ?? null, runs: g.core.store.runsStarted(), asking: g.core.asking?.() ?? null, refused: g.core.refused?.() ?? null, world: g.world(), seen: [...window.__seen], controls: g.controls().filter((c) => c.enabled).map((c) => c.id) };
      });
      if (failFirst) {
        // The land's pack of the first level is lost once on the way, and comes at the second asking.
        let lost = false;
        await page.route(/assets\/[^/]+\/pack\.json/, async (route) => {
          const pack = /assets\/([^/]+)\/pack\.json/.exec(route.request().url())[1];
          if (pack !== 'common' && !lost) { lost = true; await route.abort(); return; }
          await route.continue();
        });
      }
      // The page by the clock in its own window; or, driven, a reference window by its name (drawn when asked).
      await page.goto(driven === null ? `${site.url}?mode=live${standIns ? '&standins=ride' : ''}` : `${site.url}?mode=capture&scene=game&window=${driven}`);
      await run(async () => { await window.showcase.ready; });
      if (driven !== null) await run(async () => { await window.game.draw(); });
      await until(() => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === 'menu.title.ride' && c.enabled), 20000);
      return { context, page, faults, asks, run, until, click, stands };
    };
    const RIDE = 'menu.title.ride';
    const PLATE = 'land_refused';
    const AGAIN = 'land.try_again';
    if (packs.length === 0 || largest === 0) {
      console.log(`page-check: NOTE  ${name}: refused: the built site holds no pack of the painted world, so there is nothing to refuse (OWED on this machine)`);
    } else {
      // 1. The device takes no sheet: the press shows the plate and no tick runs.
      {
        const tag = `${name}: refused, a device of ${small} px against sheets of up to ${largest} px`;
        const p = await open({ side: small });
        const before = await p.stands();
        // THE WARMING'S OWN ASK (the lead's ruling of Dec 6, 2026, 6:58 AM MT; src/app/world.ts `warm`, called when
        // the Title stands): the land's list asked before any press. What a player needs of it (the lead, Dec 6,
        // 2026, 10:58 AM MT): "the pack asked no more than once by the warming and no more than the old count by
        // the press".
        const warmed = p.asks.filter((pack) => pack !== 'common').length;
        const clicked = await p.click(RIDE);
        // The plate stands when its form has come and its controls are laid.
        const plated = await p.until((id) => window.game.screen().id === id && window.game.controls().some((c) => c.enabled), 30000, PLATE);
        const at = await p.stands();
        say(clicked && plated && at.tick === null && at.runs === before.runs && at.world.level === null && at.world.faults.length > 0,
          `${tag}: Ride by a click shows the plate, no run stands and none is counted, the land is left: ${JSON.stringify({ clicked, plated, screen: at.screen, tick: at.tick, runs: [before.runs, at.runs], level: at.world.level, faults: at.world.faults, seen: at.seen })}`);
        say(JSON.stringify(at.controls) === JSON.stringify([AGAIN, 'back']), `${tag}: the plate's controls are TRY AGAIN and the way back, no third: ${JSON.stringify(at.controls)}`);
        // The land's pack was asked for twice by the one press (the second asking with no word), the common pack as often as it did not stand.
        const land = p.asks.filter((pack) => pack !== 'common').length;
        say(warmed <= 1 && land - warmed === 2, `${tag}: the land's pack was asked for twice by the one press, and no more than once by the warming before it (${warmed}): ${JSON.stringify(p.asks)}`);
        if (stills) await p.page.screenshot({ path: `${out}/refused--${name}--plate.png` });
        // TRY AGAIN asks again, as often as pressed; the plate stays.
        const again = await p.click(AGAIN);
        await p.until((n) => window.game.core.asking() === false && window.game.screen().id === 'land_refused' && n >= 0, 30000, 0);
        const second = await p.stands();
        say(again && second.screen.id === PLATE && second.tick === null && second.runs === before.runs && p.asks.filter((pack) => pack !== 'common').length === land + 2,
          `${tag}: TRY AGAIN asks the door again (twice more) and the plate stays: ${JSON.stringify({ again, screen: second.screen, asks: p.asks })}`);
        // The back input: the Title of a fresh launch.
        await p.page.keyboard.press('Escape');
        const titled = await p.until(() => window.game.screen().id === 'title', 20000);
        const title = await p.stands();
        say(titled && JSON.stringify(title.screen) === JSON.stringify(before.screen) && title.refused === null && title.tick === null && title.runs === before.runs,
          `${tag}: Escape on the plate gives the Title as it stood before the press: ${JSON.stringify({ before: before.screen, after: title.screen, runs: title.runs })}`);
        // And by a key: the focus on Ride, Enter: the plate again.
        // The keys' focus is brought to Ride, a Tab a control, never more of them than the Title has controls.
        let focused = await p.run(() => window.game.focus());
        for (let n = 0; focused !== RIDE && n < title.controls.length; n++) { await p.page.keyboard.press('Tab'); focused = await p.run(() => window.game.focus()); }
        if (focused === 'menu.title.ride') await p.page.keyboard.press('Enter');
        const byKey = focused === 'menu.title.ride' && await p.until((id) => window.game.screen().id === id, 30000, PLATE);
        const keyed = await p.stands();
        say(byKey && keyed.tick === null && keyed.runs === before.runs, `${tag}: Ride by a key shows the plate too: ${JSON.stringify({ focused, screen: keyed.screen, tick: keyed.tick })}`);
        // One action in focus on the plate, and it is taken by the key: TRY AGAIN asks the door again.
        await p.until(() => window.game.controls().some((c) => c.enabled), 30000);
        const on = await p.run(() => window.game.focus());
        const asksBefore = p.asks.length;
        await p.page.keyboard.press('Enter');
        await p.until((n) => window.game.core.asking() === false && window.game.screen().id === 'land_refused' && n >= 0, 30000, 0);
        say(on === AGAIN && p.asks.length > asksBefore, `${tag}: the keys' focus on the plate is TRY AGAIN, and Enter asks the door again: ${JSON.stringify({ on, asks: [asksBefore, p.asks.length] })}`);
        if (stills) { await p.until(() => window.game.controls().some((c) => c.enabled), 30000); await p.run(() => window.game.draw?.()); await p.page.screenshot({ path: `${out}/refused--${name}--plate-keys.png` }); }
        say(p.faults.length === 0, `${tag}: page faults: ${p.faults.length}${p.faults.length ? ` ${p.faults.join(' | ').slice(0, 300)}` : ''}`);
        await p.context.close();
      }
      // 1b. The plate in every reference window (driven: the page draws when asked): its two controls and no third, each whole inside the window.
      for (const [other, size] of windows) {
        const tag = `${other}: refused, a device of ${small} px against sheets of up to ${largest} px`;
        // The page's window is the reference window's own size: a pixel of the still is a pixel of the window.
        const p = await open({ side: small, driven: other, view: { width: size.width, height: size.height } });
        const clicked = await p.click(RIDE);
        // Each drawing waits for what the page asked for: the door's answer, then the plate's form.
        const drawn = await p.run(async (id) => {
          const g = window.game;
          const LOOKS = 8;
          for (let n = 0; n < LOOKS; n++) { await g.draw(); if (g.screen().id === id && g.controls().some((c) => c.enabled)) return true; }
          return false;
        }, PLATE);
        const at = await p.stands();
        const boxes = await p.run(() => window.game.controls().filter((c) => c.enabled).map((c) => ({ id: c.id, x: c.x, y: c.y, width: c.width, height: c.height })));
        const inside = Array.isArray(boxes) && boxes.every((b) => b.x >= 0 && b.y >= 0 && b.x + b.width <= size.width && b.y + b.height <= size.height);
        say(clicked && drawn === true && at.tick === null && JSON.stringify(at.controls) === JSON.stringify([AGAIN, 'back']) && inside && p.faults.length === 0,
          `${tag}: the plate stands with TRY AGAIN and the way back, each whole in the window, and no run: ${JSON.stringify({ clicked, drawn, screen: at.screen, tick: at.tick, controls: at.controls, inside, boxes, faults: p.faults })}`);
        if (stills) await p.page.screenshot({ path: `${out}/refused--${other}--plate.png` });
        // The second ruling, 5: by the keys the ring stands on TRY AGAIN (a Tab a stop, never more of them than the view has controls).
        let on = null;
        for (let n = 0; on !== AGAIN && Array.isArray(boxes) && n <= boxes.length; n++) { await p.page.keyboard.press('Tab'); on = await p.run(() => window.game.focus()); }
        await p.run(() => window.game.draw());
        say(on === AGAIN, `${tag}: by the keys the focus stands on TRY AGAIN: ${JSON.stringify({ on })}`);
        if (stills) await p.page.screenshot({ path: `${out}/refused--${other}--plate-keys.png` });
        await p.context.close();
      }
      // 1c. The view opened from the Loadout (the lead's ruling of 6:56 PM MT, (3)): a profile that has ridden,
      // the map, its land, the Loadout, RIDE OUT by a click. The view, no run; BACK by the keys gives the Loadout
      // as it stood with the keys' focus on RIDE OUT (the same ruling, (2)); RIDE OUT by a key, and Escape, the same.
      {
        const tag = `${name}: refused from the Loadout, a device of ${small} px against sheets of up to ${largest} px`;
        const OUT = 'menu.loadout.ride_out';
        const WAY = ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start'];
        const p = await open({ side: small });
        await p.run(() => { window.game.core.openScreen('title', 'returning_main'); });
        let walked = true;
        for (const id of WAY) {
          walked = walked && await p.until((id) => window.game.controls().some((c) => c.id === id && c.enabled && !c.unseen), 30000, id) && await p.click(id);
        }
        const there = walked && await p.until((id) => window.game.screen().id === 'loadout' && window.game.controls().some((c) => c.id === id && c.enabled && !c.unseen), 30000, OUT);
        const before = await p.stands();
        const clicked = there && await p.click(OUT);
        const plated = clicked && await p.until((id) => window.game.screen().id === id && window.game.controls().some((c) => c.enabled), 30000, PLATE);
        const at = await p.stands();
        say(there && clicked && plated && at.tick === null && at.runs === before.runs && at.world.level === null && JSON.stringify(at.controls) === JSON.stringify([AGAIN, 'back']),
          `${tag}: RIDE OUT by a click shows the view with its two controls, no run stands and none is counted: ${JSON.stringify({ walked, there, clicked, plated, screen: at.screen, tick: at.tick, runs: [before.runs, at.runs], controls: at.controls, seen: at.seen })}`);
        if (stills) await p.page.screenshot({ path: `${out}/refused--${name}--loadout-plate.png` });
        // BACK by the keys: a Tab a stop to it, never more of them than the view has controls, and Enter.
        let on = null;
        for (let n = 0; on !== 'back' && n <= at.controls.length; n++) { await p.page.keyboard.press('Tab'); on = await p.run(() => window.game.focus()); }
        if (on === 'back') await p.page.keyboard.press('Enter');
        const backed = on === 'back' && await p.until(() => window.game.screen().id === 'loadout', 20000);
        const after = await p.stands();
        const focused = await p.run(() => window.game.focus());
        say(backed && JSON.stringify(after.screen) === JSON.stringify(before.screen) && after.refused === null && after.tick === null && after.runs === before.runs && focused === OUT,
          `${tag}: BACK by the keys gives the Loadout as it stood, the keys' focus on RIDE OUT: ${JSON.stringify({ on, backed, before: before.screen, after: after.screen, focused, runs: after.runs })}`);
        if (stills) { await p.until(() => window.game.controls().some((c) => c.enabled), 30000); await p.page.screenshot({ path: `${out}/refused--${name}--loadout-back.png` }); }
        // RIDE OUT by the key it stands on: the view again, TRY AGAIN in focus; Escape: the Loadout, the focus on RIDE OUT.
        await p.page.keyboard.press('Enter');
        const byKey = await p.until((id) => window.game.screen().id === id && window.game.controls().some((c) => c.enabled), 30000, PLATE);
        const again = await p.run(() => window.game.focus());
        await p.page.keyboard.press('Escape');
        const escaped = await p.until(() => window.game.screen().id === 'loadout', 20000);
        const last = await p.stands();
        const lastFocus = await p.run(() => window.game.focus());
        say(byKey && again === AGAIN && escaped && JSON.stringify(last.screen) === JSON.stringify(before.screen) && last.runs === before.runs && lastFocus === OUT,
          `${tag}: RIDE OUT by a key shows the view with TRY AGAIN in focus, and Escape gives the Loadout with the focus on RIDE OUT: ${JSON.stringify({ byKey, again, escaped, screen: last.screen, lastFocus, runs: last.runs })}`);
        say(p.faults.length === 0, `${tag}: page faults: ${p.faults.length}${p.faults.length ? ` ${p.faults.join(' | ').slice(0, 300)}` : ''}`);
        await p.context.close();
      }
      // 2. The pack stands at the second asking: the ride begins and the player sees nothing of it.
      {
        const tag = `${name}: refused, the land's pack lost once on the way`;
        const p = await open({ failFirst: true });
        const before = await p.stands();
        const clicked = await p.click(RIDE);
        const rides = await p.until(() => (window.game.state()?.clock.tick ?? 0) > 0, 30000);
        const at = await p.stands();
        say(clicked && rides && at.world.painted === true && !at.seen.includes(PLATE) && at.runs === before.runs + 1,
          `${tag}: the ride begins painted, one run counted, and no plate was shown: ${JSON.stringify({ clicked, rides, screen: at.screen, tick: at.tick, painted: at.world.painted, runs: [before.runs, at.runs], seen: at.seen, faults: at.world.faults })}`);
        say(p.asks.filter((pack) => pack !== 'common').length === 2, `${tag}: the land's pack was asked for twice: ${JSON.stringify(p.asks)}`);
        say(p.faults.length === 0, `${tag}: page faults: ${p.faults.length}${p.faults.length ? ` ${p.faults.join(' | ').slice(0, 300)}` : ''}`);
        await p.context.close();
      }
      // 3. A device that takes every sheet: asked once, the ride begins painted.
      {
        const tag = `${name}: refused, a device that takes every sheet`;
        const p = await open();
        const before = await p.stands();
        // The warming's own ask, before the press (above).
        const warmed = p.asks.filter((pack) => pack !== 'common').length;
        const clicked = await p.click(RIDE);
        const rides = await p.until(() => (window.game.state()?.clock.tick ?? 0) > 0, 30000);
        const at = await p.stands();
        say(clicked && rides && at.world.painted === true && !at.seen.includes(PLATE) && at.runs === before.runs + 1 && at.world.faults.length === 0 && warmed <= 1 && p.asks.filter((pack) => pack !== 'common').length - warmed === 1,
          `${tag}: the ride begins painted, the land's pack asked for once by the press and no more than once by the warming before it (${warmed}): ${JSON.stringify({ clicked, rides, screen: at.screen, painted: at.world.painted, runs: [before.runs, at.runs], seen: at.seen, asks: p.asks })}`);
        say(p.faults.length === 0, `${tag}: page faults: ${p.faults.length}${p.faults.length ? ` ${p.faults.join(' | ').slice(0, 300)}` : ''}`);
        await p.context.close();
      }
      // 4. (d) The one named switch: a page that says so rides on stand-ins on the device that takes no sheet.
      {
        const tag = `${name}: refused, the switch standins=ride on a device of ${small} px`;
        const p = await open({ side: small, standIns: true });
        const clicked = await p.click(RIDE);
        const rides = await p.until(() => (window.game.state()?.clock.tick ?? 0) > 0, 30000);
        const at = await p.stands();
        say(clicked && rides && at.world.painted === false && !at.seen.includes(PLATE) && at.world.faults.length > 0,
          `${tag}: the ride begins on its stand-ins, said by the page's own list: ${JSON.stringify({ clicked, rides, screen: at.screen, painted: at.world.painted, seen: at.seen, faults: at.world.faults })}`);
        await p.context.close();
      }
      // 5. OWED: with the round after's packs of at most the shipped side the same device rides painted. The side
      // is the data's (src/data/settings.json `shipped_picture_side_max_px`, the data builder's row of Dec 6,
      // 2026, 10:12 AM MT), read by its name: no number of the game is typed here.
      const NARROW = JSON.parse(readFileSync(at('src', 'data', 'settings.json'), 'utf8')).shipped_picture_side_max_px?.value;
      if (typeof NARROW !== 'number') throw new Error('src/data/settings.json holds no number shipped_picture_side_max_px');
      if (largest <= NARROW) {
        const tag = `${name}: refused, a device of ${NARROW} px against sheets of up to ${largest} px`;
        const p = await open({ side: NARROW });
        const clicked = await p.click(RIDE);
        const rides = await p.until(() => (window.game.state()?.clock.tick ?? 0) > 0, 30000);
        const at = await p.stands();
        say(clicked && rides && at.world.painted === true && !at.seen.includes(PLATE), `${tag}: the ride begins painted: ${JSON.stringify({ clicked, rides, painted: at.world.painted, seen: at.seen, faults: at.world.faults })}`);
        await p.context.close();
      } else console.log(`page-check: NOTE  ${name}: refused: OWED: a device of ${NARROW} px rides painted once no sheet of the built site is larger (the largest today: ${largest} px)`);
    }
  }

  // THE RIDE'S LIST OF SINGLE PICTURES (the lead's ruling of Dec 4, 2026, 6:25 PM MT; src/app/ride-list.ts,
  // src/app/world.ts `holds`): the ride is told with its list where it begins and the list is waited for with
  // the land, so the built page asks the site for no item's picture from the ride's first step to its first
  // hand, and the loader counts no late ask (src/ui/paint.ts `Kit.late`). Driven, in the iPad's window (the
  // window of the helper's played check, tests/ui/ride-list.test.ts); a step a call, no clock.
  if (only === null || only === 'list') {
    const name = 'ipad';
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    const items = [];
    page.on('request', (r) => { const m = /assets\/items\/([^/?]+)/.exec(r.url()); if (m) items.push(m[1]); });
    const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    await page.goto(`${site.url}?mode=capture&scene=game&window=${name}`);
    await run(async () => { await window.showcase.ready; await window.game.draw(); });
    const before = items.length;
    // The press asks for the land; the ride begins when it stands, and its first picture waits for the list.
    const begun = await run(async () => {
      const g = window.game;
      g.pressControl('menu.title.ride');
      const TRIES = 600;
      for (let n = 0; n < TRIES && g.state() === null; n++) await g.draw();
      await g.draw();
      return { riding: g.state() !== null, tick: g.state()?.clock.tick ?? null, world: g.world(), late: g.lateAsks() };
    });
    const told = items.length - before;
    say(begun.riding === true && begun.world.held === 'run' && begun.world.entering === false && told > 0 && begun.late.length === 0,
      `${name}: list: the ride begins told with its list: ${told} single pictures asked of the site before its first step, the kit holds the word run and the ride waits for nothing more: ${JSON.stringify({ riding: begun.riding, tick: begun.tick, held: begun.world?.held, entering: begun.world?.entering, late: begun.late, fault: begun.fault })}`);
    // To the first hand, a step a call (no steering: the first hand comes by itself, as in tests/app/helpers.ts `toHand`).
    const HAND = 'level_up';
    /** Steps a call of the page, and how long the walk may take in all: a check's patience, no number of the game. */
    const CHUNK = 240;
    const MOST_MS = 120000;
    const from = Date.now();
    let steps = 0;
    let at = begun.riding === true ? 'hud' : null;
    while (at !== null && at !== HAND && Date.now() - from < MOST_MS) {
      const went = await run(([hand, chunk]) => {
        const g = window.game;
        let n = 0;
        while (n < chunk && g.screen().id !== hand && g.state() !== null) { g.advance(1); n += 1; }
        return { n, screen: g.screen().id };
      }, [HAND, CHUNK]);
      if (went.fault !== undefined) { at = null; break; }
      steps += went.n;
      at = went.screen;
    }
    const hand = await run(async () => {
      const g = window.game;
      await g.draw();
      const cards = g.state()?.run.overlay?.cards ?? [];
      return { screen: g.screen().id, cards: cards.map((c) => c.item ?? c.kind), late: g.lateAsks(), held: g.world().held };
    });
    hand.steps = steps;
    const during = items.length - before - told;
    say(hand.screen === 'level_up' && during === 0 && Array.isArray(hand.late) && hand.late.length === 0 && faults.length === 0,
      `${name}: list: from the ride's first step to its first hand drawn (${hand.steps} steps) the page asks the site for no item's picture and the loader counts no late ask: ${JSON.stringify({ screen: hand.screen, cards: hand.cards, asked: during, late: hand.late, held: hand.held, faults, fault: hand.fault })}`);
    await context.close();
  }

  // O1168: WHAT A PLAYER SEES WHEN THE LOOP THROWS IN A RIDE (the manager's BUILD-55, point 2; the lead's order
  // of Dec 4, 2026, 9:11 PM MT: "Red first, with a throw made by a test door, in the four windows"). The page by
  // the clock, in each of the four windows. THE TEST DOOR is the core's own `onStep`: set to a function that
  // throws, the next step of the ride throws in the frame's callback. Read: the loop stops (no step after it);
  // the plate is the screen, with its one control; nothing is written from the throw on, through the page put
  // away and a focus lost; the fault's words are in the console, once, and are no fault of the page; and the
  // one action, by each input the game takes, loads the page again: a Title with no ride and nothing halted.
  if (only === null || only === 'fault') {
    const DOOR = 'page-check: the throw of the test door';
    const PLATE = 'ride_stopped';
    const ACTION = 'fault.back_title';
    /** The controller's buttons (src/app/inputs/gamepad.ts PAD): A, B and Menu. */
    const PAD = { 'controller A': 0, 'controller B': 1, 'controller Menu': 9 };
    const INPUTS = ['Enter', 'Escape', 'a click', 'a tap', ...Object.keys(PAD)];
    /** How far the ride is ridden before the door is opened, and how long the plate is watched: a check's patience, no number of the game. */
    const RIDDEN_TICKS = 90;
    const WATCH_MS = 700;
    /**
     * HOW THE PAGES OF THIS PART RIDE (the lead's ruling of Dec 9, 2026, 12:53 AM MT, on the capture agent's measure
     * of 12:35 AM and proposal of 12:47 AM). Drawn without a graphics card a picture's length goes with its count of
     * pixels (about 120 to 190 ms a million), and a reference window at its full size (2 to 3 million) stalls over
     * the plan's line: the ride pauses itself, and the door was opened under that Pause in 22 pages of 28, so that
     * at the iPad's and the upright phone's size no page proved the plate over a field that runs.
     *   - THE FIRST INPUT of each window rides as before: the reference window at its full size, the door at
     *     RIDDEN_TICKS or at the first Pause. The plate is proven there at the window's own pixels a point.
     *   - EVERY OTHER INPUT rides the same window IN POINTS, one pixel a point: the window the page itself reads
     *     for the name, its width, its height and its insets divided by its own deviceScale. The page gives it the
     *     same family and the same scale. A window that is one pixel a point already (the wide screen) rides at the
     *     page's own size instead, with that window's touch and insets, and the line says its family.
     *     There the door waits for the tick, and A PAUSE BEFORE THE TICK IS RED: said with its tick, its length
     *     and the page's own code in its picture. One ride more is allowed (RIDES_MORE), the line says each time
     *     it was used, and the second Pause is the FAIL. A Pause of the page's own making is red besides, as in
     *     every page that rides by the clock (tests/app/stall-watch.mjs).
     * `fault-pause=hand` (an argument of this check, for its own proof): in the pages that ride in points the check
     * takes the window's focus away once the ride stands, which pauses it before the tick: those pages must FAIL.
     */
    const RIDES_MORE = 1;
    const handPause = process.argv.includes('fault-pause=hand');
    /**
     * Where the plate may draw, in the window's pixels: the box of the form's panel with what its head lays
     * outside it (the crest), from the carried file of the window's family (src/ui/fault-plate.ts: the plate is
     * that panel, shorter by the rows it does not lay, about the same middle).
     */
    const plateRoom = (laid) => {
      const file = JSON.parse(readFileSync(at('src', 'ui', 'layouts', 'save_notices', `unreadable_${laid.family}.json`), 'utf8'));
      const whole = file.elements.find((el) => el.children === undefined && el.box !== undefined).box;
      const panel = file.elements.find((el) => el.children !== undefined && el.box !== undefined);
      const boxes = [panel.box, ...panel.children.filter((c) => c.box !== undefined).map((c) => [panel.box[0] + c.box[0], panel.box[1] + c.box[1], c.box[2], c.box[3]])];
      const k = laid.widthPx / whole[2];
      const x0 = Math.min(...boxes.map((b) => b[0])), y0 = Math.min(...boxes.map((b) => b[1]));
      const x1 = Math.max(...boxes.map((b) => b[0] + b[2])), y1 = Math.max(...boxes.map((b) => b[1] + b[3]));
      return { x0: Math.floor(x0 * k), y0: Math.floor(y0 * k), x1: Math.ceil(x1 * k), y1: Math.ceil(y1 * k) };
    };
    const oneWindow = process.argv.find((a) => a.startsWith('window='))?.slice('window='.length) ?? null;
    for (const [name, size] of windows) {
      if (oneWindow !== null && oneWindow !== name) continue;
      const pages = INPUTS.map((input) => ({ input, early: [] }));
      for (const ridden of pages) {
        const { input, early } = ridden;
        const full = input === INPUTS[0];
        const tag = `${name}: fault, ${input}`;
        const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, hasTouch: input === 'a tap' });
        const page = await context.newPage();
        const faults = [];
        page.on('pageerror', (e) => faults.push(String(e.message)));
        const told = [];
        page.on('console', (m) => { if (m.type() === 'error') told.push(m.text()); });
        await page.addInitScript(() => { window.__pad = null; navigator.getGamepads = () => (window.__pad ? [window.__pad] : []); });
        const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
        const until = (fn, ms, arg = null) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
        const middle = (id) => run((id) => {
          const c = document.getElementById('stage');
          const r = c.getBoundingClientRect();
          const k = window.game.controls().find((b) => b.id === id && b.enabled && !b.unseen);
          return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height } : null;
        }, id);
        const read = () => run(() => {
          const g = window.game;
          return { screen: g.screen(), controls: g.controls().map((c) => [c.id, c.enabled]), tick: g.state()?.clock.tick ?? null, door: window.__door ?? null, halted: g.core.halted(), sounds: JSON.stringify(g.core.soundCounts()), store: JSON.stringify(Object.entries(localStorage).sort()) };
        });
        await page.goto(`${site.url}?mode=live`);
        // The page by the clock, laid for the reference window by its name (the page's own window is the check's):
        // at its full size for the window's first input, in points for the others (HOW THE PAGES OF THIS PART RIDE).
        const laid = await run(async ([name, full]) => {
          await window.showcase.ready;
          const g = window.game;
          g.setWindow(name);
          const whole = g.layout();
          const told = { whole: { family: whole.family, scale: whole.scale, widthPx: whole.widthPx, heightPx: whole.heightPx } };
          if (full) return { ...whole, ...told, asked: null };
          const w = g.core.window();
          const points = w.deviceScale !== 1;
          const k = w.deviceScale;
          const asked = points
            ? { width: w.width / k, height: w.height / k, deviceScale: 1, touch: w.touch, insets: Object.fromEntries(Object.entries(w.insets).map(([side, px]) => [side, px / k])) }
            : { width: window.innerWidth, height: window.innerHeight, deviceScale: 1, touch: w.touch, insets: { ...w.insets } };
          g.setWindow(asked);
          return { ...g.layout(), ...told, asked: { width: asked.width, height: asked.height, points, pixelsAPoint: k } };
        }, [name, full]);
        await until(() => window.game.controls().some((c) => c.id === 'menu.title.ride' && c.enabled), 30000);
        const ride = await middle('menu.title.ride');
        if (ride !== null && !ride.fault) await page.mouse.click(ride.x, ride.y);
        // By the keys the ride is steered by a key first: the last device is the keys, and the plate's one
        // action is told in focus (a pointer has no ring: src/app/game.ts `focus`).
        const keys = input === 'Enter' || input === 'Escape';
        if (keys) { await until(() => window.game.state() !== null, 30000); await page.keyboard.press('KeyD'); }
        if (handPause && !full) { await until(() => (window.game.state()?.clock.tick ?? 0) > 0, 30000); await run(() => { window.dispatchEvent(new Event('blur')); }); }
        // The ride is ridden RIDDEN_TICKS, or to the Pause the game itself takes at a stalled frame (src/app/core.ts
        // `frame`: "A stalled frame is a focus lost"; a large window drawn without a graphics card stalls): a paused
        // ride is a ride, and its loop steps on. THE DOOR IS OPENED IN THE SAME TASK that reads the ride, so that
        // nothing steps between the reading and the door; the page is marked, so that a page loaded again is known
        // from this one; the door counts its own calls.
        // IN POINTS the door waits for the tick: a Pause that stands before it opens no door; it is read, with the
        // page's own record of why it paused (`core.ui().selfPause`: the frame's length and the tick, or none where
        // no stalled frame laid it), and the page is ridden once more or is red (below).
        const riding = await until(([ticks, words, full]) => {
          const g = window.game;
          const s = g.state();
          if (s === null || s.run.end !== null || (s.clock.tick < ticks && s.run.pause === null) || s.clock.tick === 0) return false;
          window.__before = { screen: g.screen(), tick: s.clock.tick, paused: s.run.pause !== null };
          if (!full && s.clock.tick < ticks) { window.__before.early = { tick: s.clock.tick, own: g.core.ui().selfPause ?? null }; return true; }
          window.__thrown = true;
          window.__door = 0;
          g.core.onStep = () => { window.__door += 1; throw new Error(words); };
          return true;
        }, 90000, [RIDDEN_TICKS, DOOR, full]);
        const before = await run(() => window.__before ?? { screen: window.game.screen(), tick: null, paused: null });
        if (before.early) {
          // The Pause's picture as the watch of the stalls measured it (its length, the page's own code in it): the
          // watch sees a Pause of the page's own at its look after, so it is given a moment.
          await until(() => window.__stalls && window.__stalls.paused.length > 0, WATCH_MS);
          const picture = await run(() => { const last = window.__stalls ? window.__stalls.paused[window.__stalls.paused.length - 1] ?? null : null; return last === null ? null : { tick: last.tick, lengthMs: Math.round(last.lengthMs ?? last.toldMs), ownMs: last.ownMs === null ? null : Math.round(last.ownMs) }; });
          early.push({ tick: before.early.tick, lengthMs: picture && !picture.fault ? picture.lengthMs : before.early.own === null ? null : Math.round(before.early.own.seconds * 1000), ownMs: picture && !picture.fault ? picture.ownMs : null, cause: before.early.own === null ? 'no stalled frame of the page: a Pause of another making' : 'a stalled frame' });
          await context.close();
          if (early.length <= RIDES_MORE) { pages.splice(pages.indexOf(ridden) + 1, 0, { input, early }); continue; }
          say(false, `${tag}: the ride paused before tick ${RIDDEN_TICKS} in ${early.length} rides of ${early.length} (one ride more is allowed): ${JSON.stringify({ family: laid.family, window: [laid.widthPx, laid.heightPx], pauses: early })}`);
          continue;
        }
        const halted = await until(() => window.game.core.halted() === true, 30000);
        const at = await read();
        // The page put away, a focus lost, the page hidden: each a road that paused and wrote before.
        await run(() => { window.dispatchEvent(new Event('pagehide')); window.dispatchEvent(new Event('blur')); document.dispatchEvent(new Event('visibilitychange')); });
        await page.waitForTimeout(WATCH_MS);
        const later = await read();
        const focus = await run(() => window.game.focus());
        if (stills && input === INPUTS[0]) await still(page, `fault--${name}--plate`);
        const drawn = await read();
        // NOTHING OF THE SCREENS STANDS UNDER THE PLATE ("no button looks live and does nothing"; BUILD-55 2 (b):
        // "It says only what is true at that moment"): the ride's top strip with its Pause button, a lesson's
        // line, a hand or the Pause that stood when the loop threw are not drawn. Read in the picture itself:
        // outside the plate's room the page with the plate is, pixel for pixel, the stilled field alone.
        const under = laid.fault ? { fault: laid.fault } : await run(async (room) => {
          const g = window.game;
          const c = document.getElementById('stage');
          const grab = async (options) => {
            await g.draw(options);
            const copy = document.createElement('canvas');
            copy.width = c.width; copy.height = c.height;
            const pen = copy.getContext('2d');
            pen.drawImage(c, 0, 0);
            return pen.getImageData(0, 0, c.width, c.height).data;
          };
          const plate = await grab({});
          const field = await grab({ interface: false });
          await g.draw();
          let outside = 0, inside = 0;
          const reach = { x0: c.width, y0: c.height, x1: -1, y1: -1 };
          for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
            const i = (y * c.width + x) * 4;
            if (plate[i] === field[i] && plate[i + 1] === field[i + 1] && plate[i + 2] === field[i + 2] && plate[i + 3] === field[i + 3]) continue;
            if (x >= room.x0 && x < room.x1 && y >= room.y0 && y < room.y1) { inside += 1; continue; }
            outside += 1;
            reach.x0 = Math.min(reach.x0, x); reach.y0 = Math.min(reach.y0, y); reach.x1 = Math.max(reach.x1, x); reach.y1 = Math.max(reach.y1, y);
          }
          return { outside, inside, room, reach: outside === 0 ? null : reach };
        }, plateRoom(laid));
        say(under.outside === 0 && under.inside > 0, `${tag}: nothing of the screens stands under the plate: outside the plate's room the picture with the plate is the stilled field's alone, pixel for pixel: ${JSON.stringify(under)}`);
        const doorTold = told.filter((line) => line.includes(DOOR)).length;
        const windowHeld = laid.whole !== undefined && laid.whole.widthPx === size.width && laid.whole.heightPx === size.height
          && (full ? laid.widthPx === size.width && laid.heightPx === size.height
            : laid.asked !== null && laid.widthPx === laid.asked.width && laid.heightPx === laid.asked.height && laid.family === laid.whole.family
              && (laid.asked.points ? laid.scale === laid.whole.scale && laid.widthPx * laid.asked.pixelsAPoint === size.width && laid.heightPx * laid.asked.pixelsAPoint === size.height : true));
        const rode = full ? `the reference window at its full size, the door at tick ${RIDDEN_TICKS} or at the first Pause`
          : laid.asked?.points ? `the reference window in points, one pixel a point of its ${laid.asked.pixelsAPoint}, the door at tick ${RIDDEN_TICKS}`
            : `the page's own size in the reference window's family (${laid.family}), the door at tick ${RIDDEN_TICKS}`;
        say(windowHeld && (full || before.tick >= RIDDEN_TICKS) && riding && halted && at.screen?.id === PLATE && JSON.stringify(at.controls) === JSON.stringify([[ACTION, true]]) && at.tick !== null && at.tick >= before.tick
          && later.tick === at.tick && drawn.tick === at.tick && at.door === 1 && later.door === 1 && drawn.door === 1 && focus === (keys ? ACTION : input === 'a click' || input === 'a tap' ? null : focus) && later.store === at.store && drawn.store === at.store && later.sounds === at.sounds && later.screen?.id === PLATE
          && faults.length === 0 && doorTold === 1,
          `${tag}: the throw of the test door in a ride is caught: the plate is the screen with its one control${keys ? ', in focus' : ''}, the loop steps no more: the door is called once and the tick stands (${WATCH_MS} ms watched, the page put away and a focus lost in them), the store and the sounds' counts stand as at the throw, the fault's words are told in the console once and are no fault of the page; ridden in ${rode}${early.length > 0 ? `, ONCE MORE after a Pause before the tick (${JSON.stringify(early)})` : ''}: ${JSON.stringify({ family: laid.family, window: [laid.widthPx, laid.heightPx], scale: laid.scale, whole: laid.whole, riding, halted, before, at: { screen: at.screen, controls: at.controls, tick: at.tick, door: at.door }, later: { tick: later.tick, door: later.door, store: later.store === at.store, sounds: later.sounds === at.sounds }, drawn: drawn.tick, focus, faults, doorTold, told: told.length, fault: at.fault ?? later.fault })}`);
        // The one action, by this input.
        let pressed = true;
        if (input === 'Enter' || input === 'Escape') await page.keyboard.press(input);
        else if (input === 'a click' || input === 'a tap') {
          const on = await middle(ACTION);
          pressed = on !== null && !on.fault;
          if (pressed && input === 'a click') await page.mouse.click(on.x, on.y);
          if (pressed && input === 'a tap') await page.touchscreen.tap(on.x, on.y);
        } else {
          // A controller attached at rest, then its button pressed: a press is a button down that was up.
          await run(() => { window.__pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) }; });
          await page.waitForTimeout(WATCH_MS);
          const stays = await run(() => window.__thrown === true && window.game.core.halted());
          pressed = stays === true;
          await run((button) => { window.__pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === button })) }; }, PAD[input]);
        }
        const launched = await until(() => window.__thrown === undefined && window.game !== undefined && window.showcase !== undefined, 60000);
        const fresh = launched ? await run(async () => {
          await window.showcase.ready;
          const g = window.game;
          return { screen: g.screen(), ride: g.state() !== null, halted: g.core.halted(), offers: g.controls().filter((c) => c.enabled).map((c) => c.id) };
        }) : { fault: 'the page was not loaded again' };
        say(pressed && launched && fresh.screen?.id === 'title' && fresh.ride === false && fresh.halted === false && faults.length === 0,
          `${tag}: the one action by ${input} loads the page again: a Title of a launch, no ride on hand, nothing halted: ${JSON.stringify({ pressed, launched, fresh, faults })}`);
        await context.close();
      }
    }
  }

  // THE REVIEW DOOR OF THE PLAY COPY (the lead's order of Dec 5, 2026, 12:07 AM MT; row O1357; src/app/review-door.ts):
  // "one word given at the BUILD of the play copy ... folded to a constant so the plain build holds none of it".
  // The site is built a second time here with the word, beside dist/ (out/work/dist-review), and both are read:
  // the plain build holds no line of the door and its fresh Title no MAIN MENU; the review copy's fresh Title
  // leads to Main, every loaded land's last level takes START and RIDE OUT rides it, a land with no pack on the
  // list takes no ENTER, and the first press of RIDE rides the level the plain page's rides.
  if (only === null || only === 'review') {
    const reviewAt = at('out', 'work', 'dist-review');
    const source = readFileSync(at('src', 'app', 'review-door.ts'), 'utf8');
    const word = /export const REVIEW_WORD = '([^']+)'/.exec(source)?.[1] ?? null;
    const mark = /export const REVIEW_NAME = '([^']+)'/.exec(source)?.[1] ?? null;
    const made = spawnSync(process.execPath, [at('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', reviewAt, '--emptyOutDir'], { cwd: at('.'), env: { ...process.env, [word ?? 'NONE']: '1' }, encoding: 'utf8' });
    say(word !== null && mark !== null && made.status === 0, `review: the review copy is built with the word ${word}=1 into out/work/dist-review (vite's exit ${made.status})`);
    /** The scripts of a built site that hold a text. */
    const holding = (dir, text) => readdirSync(`${dir}/assets`).filter((f) => f.endsWith('.js') && readFileSync(`${dir}/assets/${f}`, 'utf8').includes(text));
    const plainHolds = mark === null ? ['?'] : [...holding(at('dist'), mark), ...holding(at('dist'), 'review-door')];
    const reviewHolds = mark === null || made.status !== 0 ? [] : holding(reviewAt, mark);
    say(plainHolds.length === 0 && reviewHolds.length > 0, `review: the plain build holds no line of the door (no script of dist/ holds its line's name or names its file: ${plainHolds.length}); the review copy holds it in ${reviewHolds.join(', ') || 'none'}`);
    // THE DOOR'S ONE CHOICE, the field's view at a level's start (kit/addenda/032, rule 3: "the store build holds
    // neither the choice nor a way to send a value: the test that holds the store build free of the review door
    // holds this as well"): the caption's name and the rows' control are the door's file's, read from it.
    const zoomMark = /export const ZOOM_CAPTION_NAME = '([^']+)'/.exec(source)?.[1] ?? null;
    const zoomId = /export const zoomControl = \(row: number\): string => `([^$`]+)\$\{row\}`/.exec(source)?.[1] ?? null;
    const plainZoom = zoomMark === null || zoomId === null ? ['?'] : [...holding(at('dist'), zoomMark), ...holding(at('dist'), zoomId)];
    const reviewZoom = zoomMark === null || zoomId === null || made.status !== 0 ? [] : holding(reviewAt, zoomMark).filter((f) => holding(reviewAt, zoomId).includes(f));
    say(plainZoom.length === 0 && reviewZoom.length > 0, `review: the plain build holds neither the door's choice of the field's view nor its rows' control (no script of dist/ holds the caption's name or the control's: ${plainZoom.length}); the review copy holds both in ${reviewZoom.join(', ') || 'none'}`);
    // The rows of the list as the data holds them (src/data/settings.json `field_zoom_start_choices`): no value is typed here.
    const zoomRows = JSON.parse(readFileSync(at('src', 'data', 'settings.json'), 'utf8')).field_zoom_start_choices?.value ?? [];
    // The row the review copy opens at (kit/addenda/034, rule 1: src/data/settings.json `field_zoom_review_start`), and
    // the first row of the list that is not it: the one pressed below, so that a press chooses and does not let go.
    const zoomPick = JSON.parse(readFileSync(at('src', 'data', 'settings.json'), 'utf8')).field_zoom_review_start?.value ?? null;
    const zoomOther = zoomRows.findIndex((row) => row !== zoomPick);
    // The lands the door opens: the lands whose pack is on the list `npm run art` wrote (src/world/sheets/packs.json).
    const listed = JSON.parse(readFileSync(at('src', 'world', 'sheets', 'packs.json'), 'utf8')).packs;
    if (made.status === 0) {
      const reviewSite = await serveDist(reviewAt);
      for (const [name] of windows) {
        const open = async (base) => {
          const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
          const page = await context.newPage();
          const faults = [];
          page.on('pageerror', (e) => faults.push(String(e.message)));
          await page.goto(`${base}?mode=capture&scene=game&window=${name}`);
          const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
          await run(async () => { await window.showcase.ready; await window.game.draw(); });
          return { context, page, faults, run };
        };
        /** The Title as it stands: its live controls, and the words the screen shows. */
        const titleOf = (at) => at.run(async () => {
          const g = window.game;
          await g.draw();
          return { screen: g.screen(), live: g.controls().filter((c) => c.enabled).map((c) => c.id) };
        });
        /** RIDE pressed on the Title; the ride's level when it has begun (the page asks for the land first). */
        const rideOf = (at) => at.run(async () => {
          const g = window.game;
          g.pressControl('menu.title.ride');
          const TRIES = 600;
          for (let n = 0; n < TRIES && g.state() === null; n++) await g.draw();
          return { level: g.state() === null ? null : String(g.state().meta.start.level), screen: g.screen().id, carries: g.state() === null ? null : 'fieldZoomStart' in g.state().meta.start, start: g.state()?.meta.start.fieldZoomStart ?? null, zoom: g.state()?.view.zoom ?? null };
        });
        const plain = await open(site.url);
        const plainTitle = await titleOf(plain);
        say(plainTitle.screen?.id === 'title' && plainTitle.live.includes('menu.title.ride') && !plainTitle.live.includes('menu.title.main_menu'),
          `${name}: review: the plain build's fresh Title holds RIDE and no MAIN MENU: ${JSON.stringify(plainTitle).slice(0, 200)}`);
        const plainRide = await rideOf(plain);
        await plain.context.close();

        const first = await open(reviewSite.url);
        const reviewTitle = await titleOf(first);
        say(reviewTitle.screen?.id === 'title' && reviewTitle.screen.moment === plainTitle.screen?.moment && reviewTitle.live.includes('menu.title.ride') && reviewTitle.live.includes('menu.title.main_menu'),
          `${name}: review: the review copy's fresh Title is the same moment with RIDE and MAIN MENU: ${JSON.stringify(reviewTitle).slice(0, 200)}`);
        await still(first.page, `review--${name}--title`);
        const reviewRide = await rideOf(first);
        say(plainRide.level !== null && reviewRide.level === plainRide.level && first.faults.length === 0,
          `${name}: review: the first press of RIDE rides the level the plain page's rides: ${JSON.stringify({ plain: plainRide, review: reviewRide, faults: first.faults })}`);
        await first.context.close();

        // THE DOOR'S CHOICE, PLAYED (addendum 032, rules 4 and 8; addendum 034, rules 1 and 2). The copy opens with the
        // row `field_zoom_review_start` chosen: the ride above carried it from the first press, with no press of a row.
        // Here, on a copy opened anew, that row pressed is let go and RIDE's start carries none; then, on a third,
        // another row of the list is pressed on the fresh Title, the Title stays, and RIDE's start carries that row.
        const letGo = await open(reviewSite.url);
        const gone = await letGo.run(async ({ prefix, at }) => {
          const g = window.game;
          await g.draw();
          const pressed = at < 0 ? false : g.pressControl(`${prefix}${at}`);
          await g.draw();
          const screen = g.screen().id;
          g.pressControl('menu.title.ride');
          const TRIES = 600;
          for (let n = 0; n < TRIES && g.state() === null; n++) await g.draw();
          const state = g.state();
          return { pressed, screen, carries: state === null ? null : 'fieldZoomStart' in state.meta.start, zoom: state?.view.zoom ?? null, level: state === null ? null : String(state.meta.start.level) };
        }, { prefix: zoomId, at: zoomRows.indexOf(zoomPick) });
        say(zoomPick !== null && zoomRows.includes(zoomPick) && reviewRide.carries === true && reviewRide.start === zoomPick && reviewRide.zoom === zoomPick && plainRide.carries === false
          && gone.pressed === true && gone.screen === 'title' && gone.carries === false && gone.zoom === plainRide.zoom && gone.level === plainRide.level && letGo.faults.length === 0,
          `${name}: review: the copy opens with the row ${zoomPick} chosen (addendum 034): its first ride carries it and its field stands at it with no row pressed, the plain page's carries none; that row pressed on a copy opened anew is let go, the Title stays, and RIDE's start carries none, the field standing where the plain page's stands: ${JSON.stringify({ plain: plainRide, review: reviewRide, gone, faults: letGo.faults }).slice(0, 500)}`);
        await letGo.context.close();

        const zoomed = await open(reviewSite.url);
        const chose = await zoomed.run(async ({ prefix, at }) => {
          const g = window.game;
          await g.draw();
          const rows = g.controls().filter((c) => c.id.startsWith(prefix));
          const row = rows.find((c) => c.id === `${prefix}${at}`);
          const pressed = row === undefined ? false : g.pressControl(row.id);
          await g.draw();
          return { rows: rows.map((c) => ({ id: c.id, enabled: c.enabled })), pressed, screen: g.screen().id };
        }, { prefix: zoomId, at: zoomOther });
        await still(zoomed.page, `review--${name}--field-view`);
        const zoomRide = await zoomed.run(async () => {
          const g = window.game;
          g.pressControl('menu.title.ride');
          const TRIES = 600;
          for (let n = 0; n < TRIES && g.state() === null; n++) await g.draw();
          const state = g.state();
          return state === null ? { start: null } : { start: state.meta.start.fieldZoomStart ?? null, zoom: state.view.zoom, tick: state.clock.tick, level: String(state.meta.start.level) };
        });
        say(zoomRows.length > 1 && (chose.rows ?? []).length === zoomRows.length && (chose.rows ?? []).every((c) => c.enabled) && chose.pressed === true && chose.screen === 'title'
          && zoomOther >= 0 && zoomRide.start === zoomRows[zoomOther] && zoomRide.zoom >= zoomRows[zoomOther] && zoomRide.zoom < zoomRows[zoomRows.length - 1] && zoomRide.level === plainRide.level && zoomed.faults.length === 0,
          `${name}: review: the fresh Title shows the ${zoomRows.length} rows of the field's view, each taking a press; a row that is not the one the copy opened at pressed, the Title stays and RIDE's start carries it (${zoomRows[zoomOther]}), the field standing closer than the window: ${JSON.stringify({ chose, ride: zoomRide, faults: zoomed.faults }).slice(0, 500)}`);
        // RESTART FROM PAUSE (the door's pick 5 (c); the lead's word of Dec 5, 2026, 3:54 PM MT: "play it in your
        // whole page check"): the ride above is ridden on, paused and restarted by its own controls; the ride that
        // begins is a new one from its first tick, and its start carries the row the door still says.
        const again = await zoomed.run(async () => {
          const g = window.game;
          const SOME = 60;
          g.advance(SOME);
          await g.draw();
          const before = g.state() === null ? null : { tick: g.state().clock.tick, seed: g.state().meta.seed ?? null };
          const walk = [];
          for (const id of ['pause', 'run.pause.restart', 'run.pause.restart_btn']) {
            const took = g.pressControl(id);
            g.advance(1);
            await g.draw();
            walk.push({ id, took, screen: g.screen().id });
          }
          const TRIES = 600;
          for (let n = 0; n < TRIES && (g.state() === null || g.state().run.end !== null); n++) await g.draw();
          const state = g.state();
          return { before, walk, after: state === null ? null : { tick: state.clock.tick, seed: state.meta.seed ?? null, start: state.meta.start.fieldZoomStart ?? null, zoom: state.view.zoom, level: String(state.meta.start.level), ended: state.run.end !== null } };
        });
        say(again.before !== null && again.after !== null && (again.walk ?? []).every((w) => w.took === true) && again.after.ended === false
          && again.after.tick < again.before.tick && again.after.level === zoomRide.level && again.after.start === zoomRows[zoomOther] && again.after.zoom >= zoomRows[zoomOther] && again.after.zoom < zoomRows[zoomRows.length - 1] && zoomed.faults.length === 0,
          `${name}: review: Restart from Pause (Pause, Restart, its confirm, each taking its press) begins the level anew from its first ticks, and that start carries the row the door says (${zoomRows[zoomOther]}): ${JSON.stringify({ ...again, faults: zoomed.faults }).slice(0, 600)}`);
        await zoomed.context.close();

        // The walk of Level Select: every land of the World Map, by its plaque; ENTER where it takes a press.
        const at2 = await open(reviewSite.url);
        const lands = await at2.run(async () => {
          const g = window.game;
          g.pressControl('menu.title.main_menu');
          await g.draw();
          const main = g.screen().id;
          g.pressControl('level_select');
          await g.draw();
          return { main, map: g.screen().id, all: g.controls().map((c) => c.id) };
        });
        // Each land as a player reaches it: the arrows bring the focus to its plaque (on the phones the map is
        // moved to it), the plaque is in sight, a tap chooses it, and ENTER takes a press or does not.
        // THE ARROWS' RULE NOW (the lead's ruling fr7za of Dec 11, 2026, 6:20 AM MT, (a), as in the map's part
        // above): the focus moves over the lands, the stops clamp, no wrap. So a land is looked for where the
        // focus stands before an arrow is pressed for it (the land picked as the map opens is reached by no arrow:
        // the page's door `placed`), and each land after it by Right. Until Dec 12, 2026 an arrow was pressed
        // first, the rule withdrawn, under which the first land came round again.
        const PLAQUE = 'menu.map.land.';
        const plaques = (lands.all ?? []).filter((id) => id.startsWith(PLAQUE));
        lands.lands = [];
        const stands = (id) => at2.run(async ([plaque, land]) => {
          const g = window.game;
          await g.draw();
          const on = g.focus();
          const here = typeof on === 'string' && on.startsWith(land) ? on === plaque : g.placed(plaque)?.picked === true;
          return here && g.controls().some((c) => c.id === plaque && c.enabled);
        }, [id, PLAQUE]);
        for (const id of plaques) {
          let seen = (await stands(id)) === true;
          for (let n = 0; n < (lands.all ?? []).length && !seen; n++) {
            await at2.page.keyboard.press('ArrowRight');
            seen = (await stands(id)) === true;
          }
          const enter = await at2.run(async (plaque) => { const g = window.game; g.pressControl(plaque); await g.draw(); return g.controls().some((c) => c.id === 'menu.map.enter' && c.enabled); }, id);
          lands.lands.push({ code: id.slice(PLAQUE.length), seen, enter: enter === true });
        }
        delete lands.all;
        await still(at2.page, `review--${name}--map`);
        const opened = (lands.lands ?? []).filter((l) => l.enter).map((l) => l.code);
        const wanted = (lands.lands ?? []).filter((l) => listed.includes(l.code.toLowerCase())).map((l) => l.code);
        say(lands.main === 'main_menu' && lands.map === 'world_map' && wanted.length > 0 && JSON.stringify(opened) === JSON.stringify(wanted) && opened.length < (lands.lands ?? []).length && (lands.lands ?? []).every((l) => l.seen),
          `${name}: review: MAIN MENU leads a fresh save to Main and LEVEL SELECT to the World Map; every land's plaque comes in sight, the land picked as the map opens and each land after it by the arrows; ENTER takes a press on the lands whose pack is on the list (${wanted.join(', ')}) and on no other: ${JSON.stringify(lands).slice(0, 700)}`);
        // The last land that opens, its last level: START opens the Loadout, RIDE OUT rides that level.
        const last = opened[opened.length - 1] ?? null;
        const rode = last === null ? { fault: 'no land opens' } : await at2.run(async (code) => {
          const g = window.game;
          g.pressControl(`menu.map.land.${code}`);
          await g.draw();
          g.pressControl('menu.map.enter');
          await g.draw();
          const SEAL = 'seal_';
          const seals = g.controls().map((c) => c.id).filter((id) => id.startsWith(SEAL));
          const seal = seals[seals.length - 1];
          g.pressControl(seal);
          await g.draw();
          const land = g.screen();
          const start = g.controls().some((c) => c.id === 'menu.land.start' && c.enabled);
          g.pressControl('menu.land.start');
          await g.draw();
          const loadout = g.screen().id;
          g.pressControl('menu.loadout.ride_out');
          const TRIES = 600;
          for (let n = 0; n < TRIES && g.state() === null; n++) await g.draw();
          await g.draw();
          return { land, seal: seal.slice(SEAL.length), start, loadout, level: g.state() === null ? null : String(g.state().meta.start.level), screen: g.screen().id, world: g.world().held };
        }, last);
        say(rode.fault === undefined && rode.start === true && rode.loadout === 'loadout' && rode.level === `${last}.${rode.seal}` && at2.faults.length === 0,
          `${name}: review: ${last}'s last level takes START on a fresh save, the Loadout opens and RIDE OUT rides it: ${JSON.stringify({ ...rode, faults: at2.faults }).slice(0, 300)}`);
        await still(at2.page, `review--${name}--ride`);
        await at2.context.close();
      }
      await reviewSite.close();
    }
  }
  // A PHONE TURNED INSIDE A RIDE (found Dec 5, 2026, 3:13 AM MT; the lead's word of 3:14 AM MT): in a ride the
  // core holds a window's change through its rest (LR515 (h)) and lays it steps later; the stage and the scene
  // are fitted to the window that is laid, when it is laid. Driven, each phone turned to the other: after the
  // rest the game's window is the turned one, the canvas has its size, and the ride goes on.
  if (only === null || only === 'turn') {
    const TURNS = { phoneUpright: 'phoneSideways', phoneSideways: 'phoneUpright' };
    /** The check's own patience: the most steps the rest of a window's change is waited for. */
    const MOST_STEPS = 960;
    for (const [name, to] of Object.entries(TURNS)) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message)));
      await page.goto(`${site.url}?mode=capture&scene=game&window=${name}`);
      const turned = await page.evaluate(async ([window_, limit]) => {
        await window.showcase.ready;
        const g = window.game;
        await g.draw();
        g.pressControl('menu.title.ride');
        await g.draw();
        g.advance(30);
        await g.draw();
        const stage = document.getElementById('stage');
        const read = () => ({ family: g.layout().family, window: [g.layout().widthPx, g.layout().heightPx], canvas: [stage.width, stage.height] });
        const was = read();
        g.setWindow(window_);
        let n = 0;
        for (; n < limit && g.core.window().name !== window_; n++) { g.advance(1); if (n % 30 === 0) await g.draw(); }
        await g.draw();
        const now = read();
        if (g.screen().id === 'pause') g.pressControl('run.pause.resume');
        const from = g.state().clock.tick;
        g.advance(30);
        await g.draw();
        return { was, now, steps: n, window: g.core.window().name, ticks: [from, g.state().clock.tick], after: read() };
      }, [to, MOST_STEPS]).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
      const same = (a) => a !== undefined && a.canvas[0] === a.window[0] && a.canvas[1] === a.window[1];
      say(turned.fault === undefined && turned.window === to && same(turned.was) && turned.now.family !== turned.was.family && turned.now.window[0] === turned.was.window[1] && same(turned.now) && same(turned.after) && turned.ticks[1] > turned.ticks[0] && faults.length === 0,
        `${name}: turn: turned to ${to} inside a ride: after the rest the window laid is the turned one, the canvas has its size, and the ride goes on: ${JSON.stringify({ ...turned, faults }).slice(0, 420)}`);
      await context.close();
    }
  }
  // O1392: THE NET GONE INSIDE A RIDE (the lead's order of Dec 5, 2026, 2:05 AM MT; found by the helper's guard,
  // tests/ui/programs-page-check.mjs: "a ride's screen asks its layout of the net at its first showing; with the
  // net gone the level up hand is never laid"). Red first, by the helper's bed: a ride begun, the net cut, a
  // level earned. Driven, a step a call, in each of the four windows:
  // (1) every layout a ride can show for the window's family, and the widths' table, are asked before the ride's
  //     first step (their files and bytes are told), so with the net cut the first hand is laid with its cards,
  //     a card is picked, Pause, its Settings and the way back are laid, and the page asks nothing of the site;
  // (2) a change of family inside the ride (the phone turned) never kills it: with the net cut the ride keeps
  //     the family it has in the new window and goes on, and (3) the files that did not come are asked again on a
  //     slowing clock, never every picture; with the net back they come and the ride takes the window's family.
  //     With the net there from the first, the turn loads the other family's files and the ride waits on them.
  if (only === null || only === 'net') {
    const HAND = 'level_up';
    const RIDE = 'menu.title.ride';
    const PROBE = 'page-check-net-probe';
    /** The check's own patience, no number of the game: steps a call, the most time of a walk, the pictures drawn to read the clock of the asks. */
    const CHUNK = 240;
    const MOST_MS = 120000;
    const PICTURES = 240;
    /** The window a window turns to: the two phones turn to each other; the others are not turned. */
    const TURNS = { phoneUpright: 'phoneSideways', phoneSideways: 'phoneUpright' };
    // A layout's own chunk, by its name in the build, in both cuts of the build's chunks: `<screen>_<family>
    // [_t<size>]-<hash>.js` until T53, `layouts-<family>[_t<size>]-<screen>-<hash>.js` since (vite.config.ts, the
    // sheets builder's cut of the layouts by family, size and screen). The first group is the family.
    const layoutFile = /(?:_|\/layouts-)(computer|ipad|upright_phone|sideways_phone)(_t\d+)?-[^/]*\.js$/;
    const open = async (name) => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message)));
      const asks = [];
      let phase = 'title';
      page.on('request', (r) => { if (!r.url().includes(PROBE)) asks.push({ url: r.url().replace(site.url, ''), phase }); });
      const got = [];
      page.on('response', (res) => { const mine = phase; got.push(res.body().then((b) => ({ url: res.url().replace(site.url, ''), phase: mine, bytes: b.length }), () => null)); });
      const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
      await page.goto(`${site.url}?mode=capture&scene=game&window=${name}`);
      await run(async () => { await window.showcase.ready; await window.game.draw(); });
      const walk = async (to) => {
        const from = Date.now();
        let steps = 0;
        let at = 'hud';
        while (at !== to && Date.now() - from < MOST_MS) {
          const went = await run(([want, chunk]) => {
            const g = window.game;
            let n = 0;
            while (n < chunk && g.screen().id !== want && g.state() !== null) { g.advance(1); n += 1; }
            return { n, screen: g.screen().id };
          }, [to, CHUNK]);
          if (went.fault !== undefined) return { steps, at: null, fault: went.fault };
          steps += went.n;
          at = went.screen;
        }
        return { steps, at };
      };
      /** The net cut, and proved cut: a file of the site asked by the page itself does not come. */
      const cut = async (off) => {
        await context.setOffline(off);
        return run(async (probe) => { try { await fetch(`${location.pathname}?${probe}`, { cache: 'no-store' }); return true; } catch { return false; } }, PROBE);
      };
      /** The files that are no layouts, by the end of their names: how many and how many bytes of each. */
      const kindsOf = (list) => {
        const kinds = {};
        for (const r of list) { const kind = /\.([a-z0-9]+)(?:\?.*)?$/.exec(r.url)?.[1] ?? 'other'; const at = (kinds[kind] ??= [0, 0]); at[0] += 1; at[1] += r.bytes; }
        return kinds;
      };
      const begin = async () => {
        phase = 'start';
        const begun = await run(async (ride) => {
          const g = window.game;
          g.pressControl(ride);
          const TRIES = 600;
          for (let n = 0; n < TRIES && g.state() === null; n++) await g.draw();
          await g.draw();
          return { riding: g.state() !== null, tick: g.state()?.clock.tick ?? null, family: g.layout().family };
        }, RIDE);
        const all = (await Promise.all(got.splice(0))).filter((r) => r !== null);
        const came = all.filter((r) => r.phase === 'start');
        const forms = came.filter((r) => layoutFile.test(r.url));
        // THE WIDTHS' TABLE HAS COME BEFORE THE RIDE'S FIRST STEP, ONCE (K1's whole run on T52's second head,
        // Dec 6, 2026, 11:10 AM MT: four lines "and the widths' table (0)"). What a player needs is the table
        // on the page before the net can go, asked no more than once: since T52 the Title's own words are
        // measured by it (src/ui/compose.ts, the one-line words), so it is asked at the Title and no more at
        // the press. The count is of every answer from the page's opening to the first step, and the line says
        // where it was asked. Since T53 the build cuts the table in more files than one (the table's own chunk
        // and what it shares with the data): each file of it is to come, and none twice.
        const tables = all.filter((r) => /face-table[^/]*\.js$/.test(r.url));
        const tableFiles = new Set(tables.map((r) => r.url)).size;
        return { begun, files: came.length, bytes: came.reduce((sum, r) => sum + r.bytes, 0), forms: forms.length, formBytes: forms.reduce((sum, r) => sum + r.bytes, 0), table: tables.length, tableFiles, tableAt: tables.map((r) => r.phase), kinds: kindsOf(came.filter((r) => !layoutFile.test(r.url))) };
      };
      /** What stands, drawn: the screen, what is laid, the controls that take a press. */
      const stands = () => run(async () => {
        const g = window.game;
        await g.draw();
        const stage = document.getElementById('stage');
        return { screen: g.screen().id, moment: g.screen().moment, laid: g.laid(), family: g.layout().family, window: [g.layout().widthPx, g.layout().heightPx], canvas: [stage.width, stage.height], tick: g.state()?.clock.tick ?? null, controls: g.controls().filter((c) => c.enabled).map((c) => c.id) };
      });
      return { context, page, faults, asks, run, walk, cut, begin, stands, phase: (word) => { phase = word; } };
    };
    const inRide = (p) => p.asks.filter((a) => a.phase === 'ride');

    for (const [name] of windows) {
      // (2) With the net there: the turn loads the other family's files, the ride waits on them and takes the family.
      const to = TURNS[name];
      /** The family of the window turned to, as the page itself tells it where the net is there. */
      let other = null;
      if (to !== undefined) {
        const q = await open(name);
        const start2 = await q.begin();
        q.phase('ride');
        await q.run(() => { window.game.advance(30); });
        const was = await q.stands();
        const turned = await q.run(async ([window_, limit]) => {
          const g = window.game;
          g.setWindow(window_);
          let n = 0;
          for (; n < limit && g.core.window().name !== window_; n++) { g.advance(1); if (n % 30 === 0) await g.draw(); }
          await g.draw();
          if (g.screen().id === 'pause') g.pressControl('run.pause.resume');
          const from = g.state().clock.tick;
          g.advance(30);
          return { steps: n, window: g.core.window().name, ticks: [from, g.state().clock.tick] };
        }, [to, CHUNK * 4]);
        const now = await q.stands();
        const forms = inRide(q).filter((a) => layoutFile.test(a.url));
        say(start2.begun.riding === true && turned.window === to && now.family !== was.family && now.canvas?.[0] === now.window?.[0] && now.canvas?.[1] === now.window?.[1] && forms.length > 0 && forms.every((a) => layoutFile.exec(a.url)?.[1] === now.family) && turned.ticks?.[1] > turned.ticks?.[0] && q.faults.length === 0,
          `${name}: net: (2) turned to ${to} with the net there: ${forms.length} layouts of ${now.family} are asked at the turn, the ride waits on them, takes the family and goes on: ${JSON.stringify({ was: was.family, now: now.family, window: now.window, canvas: now.canvas, turned, faults: q.faults, fault: turned.fault ?? now.fault })}`);
        other = now.family ?? null;
        await q.context.close();
      }
      const p = await open(name);
      const start = await p.begin();
      say(start.begun.riding === true && start.forms > 0 && start.table > 0 && start.table === start.tableFiles,
        `${name}: net: (1) before the ride's first step the page asks the site for ${start.forms} layouts of ${start.begun.family}, ${start.formBytes} bytes, and the widths' table has come, each file of it once, from the page's opening on (${start.table} answers of ${start.tableFiles} files, asked at ${JSON.stringify(start.tableAt)}); in all ${start.files} files, ${start.bytes} bytes, from the press of RIDE to the first step (the files that are no layouts, [files, bytes] by kind: ${JSON.stringify(start.kinds)}): ${JSON.stringify(start.begun)}`);
      // THE RIDE'S FIRST STEP IS TAKEN WITH THE NET THERE. At it the level after is fetched ahead (row (a), the
      // lead's ruling of Dec 5, 2026, 9:10 PM MT: "ahead is called at the rides first step, not at the lands
      // answer"), so those files are asked for after the press BY DESIGN; before the ruling they were asked for
      // at the land's answer, before `begin` came back. The cut is made when they have come, and from it on the
      // page asks nothing, as before. MEASURED red on 25ac052b, where the cut came before that step: "(1) from
      // the cut on the page asks the site for nothing: 7 asks: assets/la1/la1-6.webp, [...]" in all four windows.
      // NOT HELD HERE: a net that goes between the press and the first step.
      p.phase('ahead');
      await p.run(async () => { window.game.advance(1); await window.game.draw(); });
      await p.page.waitForLoadState('networkidle');
      const NOT_A_LAND = ['ui', 'common', 'items', 'pictures'];
      const ofALand = (url) => packs.some((pack) => !NOT_A_LAND.includes(pack) && url.includes(`assets/${pack}/`));
      const ahead = p.asks.filter((a) => a.phase === 'ahead');
      say(ahead.every((a) => ofALand(a.url)) && p.faults.length === 0,
        `${name}: net: at the ride's first step, the net there, the page asks for ${ahead.length} files, each of a land's pack (the level after, fetched ahead), and no other: ${JSON.stringify(ahead.filter((a) => !ofALand(a.url)).map((a) => a.url)).slice(0, 300)}`);
      p.phase('ride');
      const reached = await p.cut(true);
      say(reached === false, `${name}: net: the net is cut inside the ride (a file of the site asked by the page comes: ${JSON.stringify(reached)})`);
      const walked = await p.walk(HAND);
      const hand = await p.stands();
      const cards = (hand.controls ?? []).filter((id) => id.startsWith('card:'));
      say(hand.screen === HAND && hand.laid?.startsWith(`${HAND}/`) === true && cards.length > 0,
        `${name}: net: (1) a level earned with the net cut (${walked.steps} steps): the hand is laid with its cards: ${JSON.stringify({ screen: hand.screen, moment: hand.moment, laid: hand.laid, cards, fault: hand.fault ?? walked.fault })}`);
      // A card picked, Pause, its Settings, the way back, and on: each laid with something to press.
      // The hand takes no press before its cards have stood their moment (card_input_delay_s, the game's own number).
      const picked = await p.run(() => { const g = window.game; const deaf = Math.ceil(g.core.data.number('card_input_delay_s') * g.core.data.stepHz); g.advance(deaf + 1); const took = g.pressControl('card:0'); g.advance(2); return { took, deaf, screen: g.screen().id }; });
      const paused = await p.run(() => { const g = window.game; if (g.screen().id === 'level_up') return { fault: 'the hand still stands' }; g.core.press({ type: 'pause' }); g.advance(1); return {}; });
      const pause = await p.stands();
      const toSettings = await p.run(() => window.game.pressControl('run.pause.settings'));
      const settings = await p.stands();
      const back = await p.run(() => window.game.pressControl('back'));
      const again = await p.stands();
      const resumed = await p.run(() => { const g = window.game; const took = g.pressControl('run.pause.resume'); g.advance(2); return { took, screen: g.screen().id }; });
      const on = await p.stands();
      say(picked.took === true && paused.fault === undefined && pause.screen === 'pause' && pause.laid?.startsWith('pause/') === true && pause.controls.includes('run.pause.settings')
        && toSettings === true && settings.screen === 'settings' && settings.laid?.startsWith('settings/') === true && settings.controls.length > 0
        && back === true && again.screen === 'pause' && again.controls.includes('run.pause.resume') && resumed.took === true && on.tick > hand.tick,
        `${name}: net: (1) with the net cut a card is picked, Pause, its Settings and the way back are laid and take their presses, and the ride goes on: ${JSON.stringify({ picked, pause: [pause.laid, pause.controls?.length], settings: [settings.laid, settings.controls?.length], again: again.laid, resumed, ticks: [hand.tick, on.tick], fault: paused.fault ?? pause.fault ?? settings.fault ?? again.fault ?? on.fault })}`);
      say(inRide(p).length === 0, `${name}: net: (1) from the cut on the page asks the site for nothing: ${inRide(p).length} asks${inRide(p).length ? `: ${[...new Set(inRide(p).map((a) => a.url))].slice(0, 6).join(', ')}` : ''}`);

      // (2), (3): the phone turned with the net cut.
      if (to !== undefined) {
        const was = on;
        const turned = await p.run(async ([window_, limit]) => {
          const g = window.game;
          g.setWindow(window_);
          // The rest of a window's change, and a picture after each step: what was asked for is waited for as a page's drawing waits.
          for (let n = 0; n < limit && (g.core.window().name !== window_ || g.state().run.frozen === true); n++) { g.advance(1); if (n % 30 === 0) await g.draw(); }
          await g.draw();
          return { window: g.core.window().name };
        }, [to, CHUNK * 4]);
        const kept = await p.stands();
        const wide = kept.window?.[0] > kept.window?.[1];
        say(turned.window === to && kept.family === was.family && wide !== (was.window[0] > was.window[1]) && kept.canvas?.[0] === kept.window?.[0] && kept.canvas?.[1] === kept.window?.[1] && kept.laid !== null && kept.controls?.length > 0,
          `${name}: net: (2) turned to ${to} with the net cut: the ride keeps the family ${was.family} in the window turned, laid, with something to press: ${JSON.stringify({ turned, family: kept.family, window: kept.window, canvas: kept.canvas, laid: kept.laid, controls: kept.controls?.length, fault: turned.fault ?? kept.fault })}`);
        const goes = await p.run(() => { const g = window.game; if (g.screen().id === 'pause') g.pressControl('run.pause.resume'); const from = g.state().clock.tick; g.advance(30); return { from, to: g.state().clock.tick, screen: g.screen().id }; });
        say(goes.to > goes.from, `${name}: net: (2) and it goes on: ${JSON.stringify(goes)}`);
        // (3) The files that did not come are asked again on a slowing clock: over the pictures drawn, each a few times.
        const before = inRide(p).length;
        await p.run(async (pictures) => { const g = window.game; for (let n = 0; n < pictures; n++) { g.advance(1); await g.draw(); } }, PICTURES);
        const late = inRide(p).slice(before);
        const most = Math.max(0, ...Object.values(late.reduce((by, a) => ({ ...by, [a.url]: (by[a.url] ?? 0) + 1 }), {})));
        const MOST_ASKS = Math.ceil(Math.log2(PICTURES)) + 1;
        say(inRide(p).length > 0 && most <= MOST_ASKS,
          `${name}: net: (3) the other family's files were asked at the turn (${before} asks) and are asked again on a slowing clock: over ${PICTURES} more pictures no file is asked more than ${most} times (a doubling clock asks at most ${MOST_ASKS} times)`);
        // The net back: the files come at the clock's next asking, and the ride takes the window's family.
        const reachedAgain = await p.cut(false);
        /** The hands answered at most before the 30 steps: a check's patience, no number of the game. */
        const HANDS_MOST = 8;
        const took = await p.run(async ([family, limit, most]) => {
          const g = window.game;
          let n = 0;
          for (; n < limit && g.layout().family !== family; n++) { g.advance(1); await g.draw(); }
          if (g.screen().id === 'pause') g.pressControl('run.pause.resume');
          // A hand of Level Up that stands at the turn is answered first (no step of the world runs under a hand:
          // the trial head b3531f06 earned its level at step 935 here, and the 30 steps then moved no tick; the
          // lead's order of Dec 6, 2026, 2:05 AM MT: "a hand that stands is answered, then the 30 steps"). The hand
          // takes no press before its cards have stood their moment (card_input_delay_s, the game's own number).
          const deaf = Math.ceil(g.core.data.number('card_input_delay_s') * g.core.data.stepHz);
          // THE HAND MAY OPEN INSIDE THE 30 STEPS (MEASURED on the landed main 06f459f6, `only=net`: "hands":0,
          // ticks [935, 935]: no hand stood before the steps, the level came at the first of them): a hand is
          // answered wherever it stands, before the steps and between them.
          let hands = 0;
          const answer = async () => { for (; hands < most && g.screen().id === 'level_up'; hands++) { g.advance(deaf + 1); g.pressControl('card:0'); g.advance(2); await g.draw(); } };
          await answer();
          const from = g.state().clock.tick;
          for (let i = 0; i < 30; i++) { g.advance(1); await answer(); }
          await g.draw();
          return { pictures: n, family: g.layout().family, hands, ticks: [from, g.state().clock.tick], laid: g.laid() };
        }, [other, CHUNK * 8, HANDS_MOST]);
        say(reachedAgain === true && took.family === other && took.ticks?.[1] > took.ticks?.[0] && took.laid !== null,
          `${name}: net: (2) with the net back the files come at the clock's next asking, the ride takes the family ${other} and goes on: ${JSON.stringify(took)}`);
      } else {
        // THE TEXT SIZE CHANGED INSIDE THE RIDE WITH THE NET CUT (src/app/forms.ts, PICK 2): the size's layouts
        // are asked for and do not come; the ride's screens stay laid at the size they have, take their
        // presses, and the ride goes on. Before the cure the Settings stood with nothing to press.
        // The Text sizes are the layouts' own (src/data/ui/rules.json `text_scales`), as whole hundredths.
        const PCT = 100;
        const sizes = JSON.parse(readFileSync(at('src/data/ui/rules.json'), 'utf8')).text_scales.map((scale) => Math.round(scale * PCT));
        const sized = await p.run(async (sizes) => {
          const g = window.game;
          const was = g.core.store.textSizePct();
          const size = sizes.find((pct) => pct !== was) ?? null;
          if (size === null) return { fault: 'no other Text size' };
          g.core.press({ type: 'pause' }); g.advance(1); await g.draw();
          const opened = g.pressControl('run.pause.settings'); await g.draw();
          g.setTextSize(size);
          for (let n = 0; n < 3; n++) await g.draw();
          const settings = { screen: g.screen().id, laid: g.laid(), controls: g.controls().filter((c) => c.enabled).length };
          const back = g.pressControl('back'); await g.draw();
          const resumed = g.pressControl('run.pause.resume');
          const from = g.state().clock.tick;
          g.advance(30); await g.draw();
          return { was, size, opened, settings, back, resumed, ticks: [from, g.state().clock.tick], screen: g.screen().id, laid: g.laid(), controls: g.controls().length };
        }, sizes);
        const sizeFile = new RegExp(`_t${sized.size}-[^/]*\\.js$`);
        const askedOfSize = inRide(p).filter((a) => sizeFile.test(a.url));
        say(sized.fault === undefined && sized.opened === true && sized.settings.screen === 'settings' && sized.settings.laid?.startsWith('settings/') === true && sized.settings.controls > 0
          && sized.back === true && sized.resumed === true && sized.ticks[1] > sized.ticks[0] && sized.laid?.startsWith(`${sized.screen}/`) === true
          && askedOfSize.length > 0 && inRide(p).length === askedOfSize.length,
          `${name}: net: the Text size changed to ${sized.size} in the Settings over Pause with the net cut: ${askedOfSize.length} files of that size are asked for and none other, the Settings stay laid with something to press, the way back and Resume take their presses and the ride goes on: ${JSON.stringify(sized)}`);
      }
      say(p.faults.length === 0, `${name}: net: page faults: ${p.faults.length}${p.faults.length ? ` ${p.faults.join(' | ').slice(0, 300)}` : ''}`);
      await p.context.close();

    }
  }
  // THE RIDE'S OWN PICTURES ARE ASKED AT THE PRESS, BESIDE THE LAND (the lead's ruling of Dec 5, 2026, 9:10 PM
  // MT, row (c), on the sheets builder's measure: the item pictures the first step waits for "are asked only
  // after the land stands"; "RULED: [...] (c) the icons are asked at the press beside the land"). The page by
  // the clock, a fresh profile: every file of a land's pack is held on its way after the press, and while not
  // one of them has answered the page has asked for the ride's single pictures; when the land is let through
  // the ride takes its first step and no single picture more was asked for after the land.
  if (only === null || only === 'press') {
    const name = 'live';
    const RIDE = 'menu.title.ride';
    /** The check's own patience, in ms: the Title, the asking, the first step. No number of the game. */
    const [TITLE_MS, ASK_MS, STEP_MS] = [20000, 30000, 60000];
    /** The folders of the built site that hold a pack.json and are no land's: the kit, the shared pack, the single pictures. */
    const NOT_LANDS = ['ui', 'common', 'items', 'pictures'];
    const lands = packs.filter((pack) => !NOT_LANDS.includes(pack));
    if (lands.length === 0) {
      console.log(`page-check: NOTE  ${name}: press: the built site holds no land's pack, so no land is waited for (OWED on this machine)`);
    } else {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const faults = [];
      page.on('pageerror', (e) => faults.push(String(e.message)));
      const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
      const until = (fn, ms, arg = null) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
      const landFile = new RegExp(`assets/(${lands.join('|')})/`);
      /** The packs' files held on their way from the press on, and whether they are still held. */
      const held = [];
      let holding = false;
      /** Every single picture the page asks for, and whether the land was still held then. */
      const singles = [];
      page.on('request', (r) => { const m = /assets\/items\/([^/?]+)/.exec(r.url()); if (m) singles.push({ file: m[1], beside: holding }); });
      await page.route(landFile, (route) => { if (holding) held.push(route); else void route.continue(); });
      // Every file the page fetches, with the page's own time of its asking (for row (a), below).
      await page.addInitScript(() => {
        window.__fetched = [];
        new PerformanceObserver((list) => { for (const e of list.getEntries()) window.__fetched.push({ name: e.name, at: e.startTime }); }).observe({ type: 'resource', buffered: true });
      });
      await page.goto(`${site.url}?mode=live`);
      await run(async () => { await window.showcase.ready; });
      const titled = await until((id) => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === id && c.enabled), TITLE_MS, RIDE);
      const atTitle = singles.length;
      // The page's time of the ride's first step, written as the step is told and before anything it tells is done.
      await run(() => {
        const core = window.game.core;
        const told = core.onStep;
        core.onStep = (state, events) => { window.__firstStep ??= performance.now(); told?.(state, events); };
      });
      const middle = await run((id) => {
        const c = document.getElementById('stage');
        const r = c.getBoundingClientRect();
        const k = window.game.controls().find((b) => b.id === id && b.enabled);
        return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height } : null;
      }, RIDE);
      holding = true;
      if (middle && !middle.fault) await page.mouse.click(middle.x, middle.y);
      // The land is asked for and its first file is held; two pictures of the page later the asks of the press are out.
      const askedLand = await until(() => window.game.core.asking() === true, ASK_MS);
      for (const end = Date.now() + ASK_MS; held.length === 0 && Date.now() < end;) await page.waitForTimeout(50);
      await run(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true)))));
      const beside = singles.length - atTitle;
      const stood = await run(() => ({ asking: window.game.core.asking(), tick: window.game.state()?.clock.tick ?? null, runs: window.game.core.store.runsStarted() }));
      say(titled && askedLand && held.length > 0 && stood.asking === true && stood.tick === null && beside > 0,
        `${name}: press: while the land's files are held on their way (${held.length} held, none answered, no ride begun) the page has asked for the ride's single pictures: ${beside} asked beside the land ${JSON.stringify({ titled, askedLand, stood, atTitle })}`);
      // The land is let through: the ride takes its first step, and no single picture was asked for after the land.
      holding = false;
      for (const route of held.splice(0)) await route.continue().catch(() => undefined);
      const stepped = await until(() => (window.game.state()?.clock.tick ?? 0) > 0, STEP_MS);
      const after = singles.filter((s) => !s.beside);
      const late = await run(() => window.game.lateAsks());
      say(stepped && after.length === 0 && Array.isArray(late) && late.length === 0,
        `${name}: press: the land let through, the ride takes its first step, and no single picture is asked for after the land: ${JSON.stringify({ stepped, beside, after: after.map((s) => s.file).slice(0, 8), afterCount: after.length, late })}`);
      // THE LEVEL AFTER IS FETCHED AHEAD AT THE RIDE'S FIRST STEP, NOT AT THE LAND'S ANSWER (the same ruling, row
      // (a): "ahead is called at the rides first step, not at the lands answer"; the sheets builder's measure:
      // "of 17 sheets fetched after RIDE on level 1, 7 [...] are LEVEL 2's, fired [...] when level 1's land
      // answers"). Read from the page's own record of its fetches: files of the land's pack are asked for at or
      // after the first step (the level after's), where before every one of them was asked for before it.
      const QUIET_MS = 3000; // the check's own patience for the fetches ahead to be written down
      await page.waitForTimeout(QUIET_MS);
      const ahead = await run((land) => {
        const first = window.__firstStep ?? null;
        const mine = window.__fetched.filter((f) => new RegExp(land).test(f.name));
        return { first, before: mine.filter((f) => first !== null && f.at < first).length, after: mine.filter((f) => first !== null && f.at >= first).length };
      }, landFile.source);
      say(!ahead.fault && ahead.first !== null && ahead.before > 0 && ahead.after > 0,
        `${name}: press: files of the land's pack are asked for at or after the ride's first step (the level after, fetched ahead), and the land's own before it: ${JSON.stringify(ahead)}`);
      say(faults.length === 0, `${name}: press: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
      await context.close();
    }
  }
  // THE PRESS WAS TAKEN (the lead's rulings of Dec 5, 2026, 8:37 and 8:39 PM MT, ROW A: "a mark that the press
  // was taken, in the kits language, from the first frame after the press until the field stands (the pressed
  // RIDE held down and a quiet line that fills as the files come, no new screen)"; "Add to its test: the mark
  // stands on the first frame after the press and never goes backward"). The built page in the four windows,
  // driven (it draws when asked), the press a mouse's own through the page's listeners: every file of a land's
  // pack is held on its way from the press on, the picture is drawn as it stands, and the mark is read from
  // the page (`window.game.taken()`) and from the picture's own pixels; then the files are let through one by
  // one. And once by the clock in the page's own window: the mark is on the picture two pictures after the press.
  if (only === null || only === 'taken') {
    const RIDE = 'menu.title.ride';
    /** The check's own patience, in ms: the Title, the asking, the ride. No number of the game. */
    const [TITLE_MS, ASK_MS, RIDE_MS] = [20000, 30000, 60000];
    /** The folders of the built site that hold a pack.json and are no land's: the kit, the shared pack, the single pictures. */
    const NOT_LANDS = ['ui', 'common', 'items', 'pictures'];
    const lands = packs.filter((pack) => !NOT_LANDS.includes(pack));
    const landFile = new RegExp(`assets/(${lands.join('|')})/`);
    /** How many px of a box differ between two pictures of one size. */
    const differ = (a, b, box) => {
      let n = 0;
      const [x0, y0] = [Math.max(0, Math.floor(box.x)), Math.max(0, Math.floor(box.y))];
      const [x1, y1] = [Math.min(a.width, Math.ceil(box.x + box.width)), Math.min(a.height, Math.ceil(box.y + box.height))];
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const i = (y * a.width + x) * 4;
        if (a.data[i] !== b.data[i] || a.data[i + 1] !== b.data[i + 1] || a.data[i + 2] !== b.data[i + 2]) n += 1;
      }
      return n;
    };
    const shot = async (page, file) => { const bytes = await page.screenshot(file === null ? {} : { path: file }); return decodePng(new Uint8Array(bytes)); };
    const hits = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    if (lands.length === 0) {
      console.log('page-check: NOTE  taken: the built site holds no land\'s pack, so no press waits for a land (OWED on this machine)');
    } else {
      for (const [name, size] of [...windows, ['live', null]]) {
        const driven = size !== null;
        const view = driven ? { width: size.width, height: size.height } : { width: 1280, height: 720 };
        const context = await browser.newContext({ viewport: view, deviceScaleFactor: 1 });
        const page = await context.newPage();
        const faults = [];
        page.on('pageerror', (e) => faults.push(String(e.message)));
        const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
        const until = (fn, ms, arg = null) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
        const held = [];
        let holding = false;
        await page.route(landFile, (route) => { if (holding) held.push(route); else void route.continue(); });
        // By the clock: what the mark showed at every picture of the page, a change a line.
        if (!driven) await page.addInitScript(() => {
          window.__taken = [];
          const look = () => {
            const g = window.game;
            if (g !== undefined && typeof g.taken === 'function') {
              const t = g.taken();
              const line = t === null ? null : t.share;
              if (window.__taken.length === 0 || window.__taken.at(-1) !== line) window.__taken.push(line);
            }
            requestAnimationFrame(look);
          };
          requestAnimationFrame(look);
        });
        await page.goto(driven ? `${site.url}?mode=capture&scene=game&window=${name}` : `${site.url}?mode=live`);
        await run(async () => { await window.showcase.ready; });
        if (driven) await run(async () => { await window.game.draw(); });
        const titled = await until((id) => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === id && c.enabled), TITLE_MS, RIDE);
        // The Title as it stands before the press: its controls in the page's own px, and its picture.
        const title = await run(() => {
          const c = document.getElementById('stage');
          const r = c.getBoundingClientRect();
          const [kx, ky] = [r.width / c.width, r.height / c.height];
          return { kx, ky, left: r.left, top: r.top, controls: window.game.controls().filter((k) => k.enabled).map((k) => ({ id: k.id, x: r.left + k.x * kx, y: r.top + k.y * ky, width: k.width * kx, height: k.height * ky })) };
        });
        const ride = title.fault ? undefined : title.controls.find((k) => k.id === RIDE);
        if (!titled || ride === undefined) { say(false, `${name}: taken: the Title stands with RIDE: ${JSON.stringify({ titled, title }).slice(0, 300)}`); await context.close(); continue; }
        const before = await shot(page, stills ? `${out}/taken--${name}--before.png` : null);
        holding = true;
        await page.mouse.click(ride.x + ride.width / 2, ride.y + ride.height / 2);
        const asking = await until(() => window.game.core.asking() === true, ASK_MS);
        // THE FIRST PICTURE AFTER THE PRESS: driven, it is drawn here and now; by the clock, the page's own second picture.
        const first = driven
          ? await run(() => { window.game.drawNow(); return { taken: window.game.taken(), screen: window.game.screen().id, live: window.game.controls().filter((k) => k.enabled).length, tick: window.game.state()?.clock.tick ?? null }; })
          : await run(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done({ taken: window.game.taken(), screen: window.game.screen().id, live: window.game.controls().filter((k) => k.enabled).length, tick: window.game.state()?.clock.tick ?? null })))));
        const after = await shot(page, stills ? `${out}/taken--${name}--first.png` : null);
        const t = first.fault ? null : first.taken;
        const bar = t === null || t.bar === null ? null : { x: title.left + t.bar.x * title.kx, y: title.top + t.bar.y * title.ky, width: t.bar.width * title.kx, height: t.bar.height * title.ky };
        say(asking && t !== null && t.control === RIDE && t.pressed === true && bar !== null && first.screen === 'title' && first.live === 0 && first.tick === null,
          `${name}: taken: on the first picture after the press the mark stands: RIDE in the kit's pressed state and the bar under it, the Title still the screen, nothing of it to be pressed, no ride begun: ${JSON.stringify({ asking, first }).slice(0, 420)}`);
        if (bar !== null) {
          const inside = bar.x >= 0 && bar.y >= 0 && bar.x + bar.width <= view.width && bar.y + bar.height <= view.height;
          const under = bar.y >= ride.y + ride.height && bar.x >= ride.x && bar.x + bar.width <= ride.x + ride.width;
          const on = title.controls.filter((k) => hits(bar, k)).map((k) => k.id);
          say(inside && under && on.length === 0,
            `${name}: taken: the bar stands whole in the window, under RIDE's foot inside RIDE's width, and on no control of the Title: ${JSON.stringify({ bar, ride, inside, under, on })}`);
          const [inBar, inRide] = [differ(before, after, bar), differ(before, after, ride)];
          say(inBar > 0 && inRide > 0,
            `${name}: taken: the picture itself shows it: px that differ from the Title before the press, in the bar's box ${inBar}, in RIDE's box ${inRide}, on the whole picture ${differ(before, after, { x: 0, y: 0, width: before.width, height: before.height })}`);
        }
        // THE WAIT HAS A WAY BACK (the lead's ruling of Dec 6, 2026, 7:23 AM MT, on the floor reader's finding
        // "NO press does anything (the cog, RIDE again, Escape, Enter) ... RULED: the wait carries a word and a
        // way back ... Escape or the back control returning to the Title with the load going on behind"). With
        // the land's files still held: Enter and RIDE again take nothing; Escape returns to the Title, which
        // takes presses again; RIDE asks again; the arrow where the cog stood returns by the pointer, and RIDE
        // and the bar's place are drawn as before the first press; RIDE asks a third time and the check goes on.
        const stand = () => run((driven) => { if (driven) window.game.drawNow(); return { asking: window.game.core.asking(), taken: window.game.taken() !== null, screen: window.game.screen().id, live: window.game.controls().filter((k) => k.enabled).length, tick: window.game.state()?.clock.tick ?? null }; }, driven);
        const settle = async (want) => { await until((want) => window.game.core.asking() === want, ASK_MS, want); if (!driven) await run(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(null))))); return stand(); };
        const cog = title.controls.find((k) => k.id === 'settings');
        if (asking && bar !== null && cog !== undefined) {
          await page.keyboard.press('Enter');
          await page.mouse.click(ride.x + ride.width / 2, ride.y + ride.height / 2);
          const still = await stand();
          await page.keyboard.press('Escape');
          const byKey = await settle(false);
          await page.mouse.click(ride.x + ride.width / 2, ride.y + ride.height / 2);
          const again = await settle(true);
          const marked = await shot(page, stills ? `${out}/taken--${name}--way-back.png` : null);
          const arrow = differ(before, marked, cog);
          await page.mouse.click(cog.x + cog.width / 2, cog.y + cog.height / 2);
          const byArrow = await settle(false);
          const backed = await shot(page, null);
          const [rideNow, barNow] = [differ(before, backed, ride), differ(before, backed, bar)];
          await page.mouse.click(ride.x + ride.width / 2, ride.y + ride.height / 2);
          const third = await settle(true);
          const waits = (s) => !s.fault && s.asking === true && s.taken === true && s.screen === 'title' && s.live === 0 && s.tick === null;
          const stands = (s) => !s.fault && s.asking === false && s.taken === false && s.screen === 'title' && s.live === title.controls.length && s.tick === null;
          say(waits(still) && stands(byKey) && waits(again) && arrow > 0 && stands(byArrow) && rideNow === 0 && barNow === 0 && waits(third),
            `${name}: taken: the wait has a way back: Enter and RIDE again take nothing, Escape returns to the Title with its controls live and no ride begun, RIDE asks again and the arrow is drawn where the cog stood (${arrow} px differ), a press on it returns the same way and RIDE and the bar's place are drawn as before the press (${rideNow} and ${barNow} px differ), RIDE asks a third time: ${JSON.stringify({ still, byKey, again, byArrow, third }).slice(0, 700)}`);
        }
        // THE FILES COME, one let through at a time: the share the bar shows and the width of its fill never go backward.
        const shares = t === null ? [] : [{ share: t.share, fill: t.fill }];
        holding = false;
        let ended = false;
        for (const end = Date.now() + RIDE_MS; !ended && Date.now() < end;) {
          const route = held.shift();
          if (route !== undefined) await route.continue().catch(() => undefined);
          await page.waitForTimeout(route === undefined ? 100 : 20);
          const now = await run((driven) => { if (driven) window.game.drawNow(); const t = window.game.taken(); return t === null ? null : { share: t.share, fill: t.fill }; }, driven);
          if (now === null) ended = true;
          else if (!now.fault && (shares.length === 0 || shares.at(-1).share !== now.share)) shares.push(now);
        }
        if (stills && shares.length > 1) await page.screenshot({ path: `${out}/taken--${name}--come.png` }).catch(() => undefined);
        const forward = shares.every((s, i) => i === 0 || (s.share >= shares[i - 1].share && s.fill >= shares[i - 1].fill));
        const within = shares.every((s) => s.share >= 0 && s.share <= 1 && (bar === null || s.fill <= t.bar.width));
        say(shares.length > 0 && forward && within,
          `${name}: taken: as the land's files are let through the share shown never goes backward, nor the fill's width, and neither passes the whole: ${JSON.stringify(shares.map((s) => [Number(s.share.toFixed(4)), Number(s.fill.toFixed(2))]))}`);
        // THE FIELD STANDS: the mark is gone and the ride has begun.
        if (driven) await run(async () => { await window.game.draw(); });
        const begun = await until(() => window.game.state() !== null && window.game.taken() === null, RIDE_MS);
        const seen = driven ? null : await run(() => window.__taken);
        const live = driven || (Array.isArray(seen) && seen.every((line, i) => i === 0 || line === null || seen[i - 1] === null || line >= seen[i - 1]) && seen.some((line) => line !== null) && seen.at(-1) === null);
        say(ended && begun && live,
          `${name}: taken: the mark is gone when the field stands${driven ? '' : `, and by the page's own pictures it went forward only and ended: ${JSON.stringify(seen).slice(0, 200)}`}: ${JSON.stringify({ ended, begun, screen: await run(() => window.game.screen().id) })}`);
        say(faults.length === 0, `${name}: taken: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
  await site.close();
}
for (const line of stallLines) console.log(line);
console.log(`page-check: ${bad === 0 ? 'all passed' : `${bad} failed`}`);
process.exit(bad === 0 ? 0 : 1);
