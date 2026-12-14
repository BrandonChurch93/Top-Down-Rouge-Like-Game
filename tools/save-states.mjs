// The five ruled faults of the save, read on a built page by the browser's own means (row O2898; the lead's
// tb180, tb182, tb194 (3)).
//
//   node tools/save-states.mjs [--dist=<folder>] [--text=<file>] [--head=<full sha>] [--json=<file>] [--window=<name>] [--stills=<folder>]
//
// It opens the built page (dist/ of this tree, or the folder named) at ?mode=live in a judged window, three
// times, each in a browser of its own:
//   tab      a first tab wins a ride and rides again; a second tab opens, reads its Settings, takes over
//   refused  the browser's own setting "block all cookies and site data": every screen from Title to Settings
//   changed  the origin's storage filled to its last letter before the game opens; two rides won in memory;
//            the store freed; a second tab wins a ride and writes; the first tab presses Retry save
// and hands what each screen showed to the judge of tools/lib/save-states.mjs, which says MET, FAULT or NOT
// READ for each of the five (1a, 1b, 2a, 2b, 3a). Exit code 0: all five met; 1: a fault, or a page threw;
// 2: a screen was not reached. `--json` writes the reading with its cells: carried into
// tests/tools/save-states/<head>.json, tests/tools/save-states.test.ts judges it again.
//
// Every press is the mouse's click on the middle of the control's box (and Esc for the Pause), but the end of
// a ride: Victory is reached through the state (`run.phase = 'settling'`), as tests/app/way-back-check.mjs
// does; the settlement after it is the game's own. The words looked for are read from the text table of the
// head that built the page (`--text`, else src/data/text.json of this tree). It calls no git: `--head` is the
// name the caller gives the page, printed and written, never checked here.
//
// `--stills` keeps a picture of every screen read, for a seat to look at. A picture stalls the page on a slow
// seat and the game may pause itself for it (the rider resumes such a pause): a reading to carry is made
// without stills.
//
// WHAT IT DOES NOT READ: one browser (Chromium, headless, software drawing), one window, the mouse and Esc
// alone; no touch, no pad, no screen reader; a frozen or crashed old tab; Import and Delete on a page that
// cannot save; a store that fails in the middle of a ride.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { launch, launchProfile, serveDist } from './browser.mjs';
import { at } from './lib.mjs';
import { CONTROLS, judge, report, wordsOf } from './lib/save-states.mjs';
import { trueWindow } from '../tests/app/true-window.mjs';

const arg = (name, none = null) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? none;
const DIST = resolve(arg('dist', at('dist')));
const TEXT = resolve(arg('text', at('src/data/text.json')));
const HEAD = arg('head');
const JSON_OUT = arg('json');
const WINDOW = arg('window', 'wide');
const STILLS = arg('stills');
/** The waits of this tool, in milliseconds: none is a number of the game. */
const WAIT = Object.freeze({ afterOpen: 400, afterPress: 350, afterKey: 400, control: 20000, road: 8000, offer: 4000, moved: 4000, tries: 3, ride: 120000, screen: 60000, live: 1200, lost: 800, resume: 1500, retry: 2500, still: 250 });

const say = (text) => console.log(`save-states: ${text}`);
const rest = (ms) => new Promise((next) => setTimeout(next, ms));
if (JSON_OUT !== null && !/^[0-9a-f]{40}$/.test(HEAD ?? '')) { say('REFUSED: --json asks --head=<the full sha of the head that built the page>; nothing opened'); process.exit(2); }
if (STILLS !== null) mkdirSync(STILLS, { recursive: true });
const words = wordsOf(JSON.parse(readFileSync(TEXT, 'utf8')));

/** Pressed on every page before its scripts: a pause the game laid on itself for a stall of this slow seat is resumed, a player's pause is not. */
const WATCH = `(() => { const look = () => { try { const g = window.game; const s = g && g.state ? g.state() : null;
  if (s && s.run.pause !== null && (g.core.ui().selfPause ?? null) !== null) g.pressControl('${CONTROLS.resume}'); } catch (e) {}
  requestAnimationFrame(look); }; requestAnimationFrame(look); })()`;

const site = await serveDist(DIST);
const URL_OF = `${site.url}?mode=live&window=${WINDOW}`;
const pagesThrew = [];
const wire = (page, tag) => { page.on('pageerror', (e) => pagesThrew.push(`${tag}: ${String(e.message).slice(0, 200)}`)); return page; };
const openGame = async (context, tag, page = null) => {
  const p = page ?? wire(await context.newPage(), tag);
  await p.goto(URL_OF);
  await p.evaluate(async () => { await window.showcase.ready; });
  await rest(WAIT.afterOpen);
  return p;
};
const run = (page, fn, given) => page.evaluate(fn, given).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
const until = (page, fn, given = null, ms = WAIT.screen) => page.waitForFunction(fn, given, { timeout: ms }).then(() => true, () => false);
/** What a page shows: where it stands, every shown line, every control (a dead one with `(off)` or `(shut)`). Null where the page could not be read. */
const look = async (page) => {
  await page.bringToFront().catch(() => undefined);
  const seen = await run(page, () => {
    const g = window.game;
    return {
      laid: g.laid ? g.laid() : `${g.screen().id}/${g.screen().moment ?? ''}`,
      texts: g.shownTexts().map((t) => String(t).slice(0, 160)),
      controls: g.controls().map((c) => `${c.id}${c.enabled === false ? '(off)' : ''}${g.core.shut && g.core.shut(c.id) ? '(shut)' : ''}`),
      tick: g.state() === null ? null : g.state().clock.tick, paused: g.state() === null ? null : g.state().run.pause !== null,
    };
  });
  return seen.fault !== undefined ? null : seen;
};
const still = async (page, name) => { if (STILLS === null) return; await rest(WAIT.still); await page.screenshot({ path: join(STILLS, `${name}.png`) }).catch(() => undefined); };
/** A look kept for the reading, said in one line. */
const note = async (page, name) => {
  const seen = await look(page);
  say(`  ${name}: ${seen === null ? 'NOT READ' : `${seen.laid}; the save's controls ${JSON.stringify(seen.controls.filter((c) => c.startsWith(CONTROLS.save)))}`}`);
  await still(page, name.replace(/[^a-zA-Z0-9]+/g, '-'));
  return seen === null ? null : { laid: seen.laid, texts: seen.texts, controls: seen.controls };
};
/** The mouse's click on the middle of a control's box; false where the page lays no such control. */
const click = async (page, id, wait = WAIT.control) => {
  await page.bringToFront().catch(() => undefined);
  if (!await until(page, (id) => window.game.controls().some((c) => c.id === id), id, wait)) return false;
  const where = await run(page, (id) => {
    const canvas = document.getElementById('stage'); const k = window.game.controls().find((b) => b.id === id);
    if (!k || !canvas) return null;
    const r = canvas.getBoundingClientRect();
    return { x: r.left + r.width * (k.x + k.width / 2) / canvas.width, y: r.top + r.height * (k.y + k.height / 2) / canvas.height };
  }, id);
  if (where === null || where.fault !== undefined) return false;
  await page.mouse.click(where.x, where.y);
  await rest(WAIT.afterPress);
  return true;
};
const esc = async (page) => { await page.bringToFront().catch(() => undefined); await page.keyboard.press('Escape'); await rest(WAIT.afterKey); };
const onMain = (page) => run(page, (id) => window.game.screen().id === 'main_menu' && window.game.controls().some((c) => c.id === id), CONTROLS.levelSelect).then((v) => v === true);
const backToMain = async (page) => { for (let i = 0; i < 6 && !await onMain(page); i++) await esc(page); return onMain(page); };
const riding = (page) => until(page, () => window.game.state() !== null && window.game.state().clock.tick > 0 && !window.game.world().entering && window.game.state().run.pause === null, null, WAIT.ride);
/** A ride ended by Victory through the state; the settlement is the game's own. */
const win = async (page) => {
  await run(page, () => { const s = window.game.state(); s.run.phase = 'settling'; s.run.settleUntil = s.clock.tick; });
  return until(page, (id) => { const g = window.game; return g.screen().id === 'victory' && (g.core.ui().resultsRise ?? null) === null && g.controls().some((c) => c.id === id && c.enabled); }, CONTROLS.resultMain);
};
const toMenu = async (page) => (await click(page, CONTROLS.resultMain)) && until(page, (id) => window.game.screen().id === 'main_menu' && window.game.controls().some((c) => c.id === id), CONTROLS.levelSelect);
const firstRideWon = async (page) => (await click(page, CONTROLS.titleRide)) && (await riding(page)) && (await win(page)) && toMenu(page);
const rideFromMain = async (page) => { for (const id of CONTROLS.road) if (!await click(page, id, WAIT.road)) return false; return riding(page); };
const laidNow = (page) => run(page, () => (window.game.laid ? window.game.laid() : `${window.game.screen().id}/${window.game.screen().moment ?? ''}`));
/** A press that must lead elsewhere: pressed again, up to three times, until the page stands on another screen or moment; false where it stays. */
const leave = async (page, id) => {
  const from = await laidNow(page);
  for (let i = 0; i < WAIT.tries; i++) {
    if (!await click(page, id, WAIT.road)) return false;
    if (await until(page, (from) => (window.game.laid ? window.game.laid() : `${window.game.screen().id}/${window.game.screen().moment ?? ''}`) !== from, from, WAIT.moved)) return true;
  }
  return false;
};
/** The Settings' Save group, open: known by its head line. Null where it did not open. */
const settingsSave = async (page, name) => {
  if (!await leave(page, CONTROLS.settings)) return null;
  for (let i = 0; i < WAIT.tries; i++) {
    if (!await click(page, CONTROLS.groupSave, WAIT.road)) return null;
    if (await until(page, (head) => window.game.shownTexts().some((t) => String(t).includes(head)), words.groupHead, WAIT.moved)) return note(page, name);
  }
  return null;
};
/** The game's keys in the browser's storage, each by its length and the head of its sha256. */
const stored = (page) => run(page, () => { const out = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k !== 'junk') out[k] = localStorage.getItem(k); } return out; })
  .then((all) => all.fault !== undefined ? all : Object.fromEntries(Object.entries(all).sort().map(([k, v]) => [k, `${v.length}:${createHash('sha256').update(v).digest('hex').slice(0, 8)}`])));
/** The origin's storage filled to its last letter under the key `junk`. */
const fill = (page) => run(page, () => {
  let size = 1 << 22, held = '';
  while (size >= 1) { try { localStorage.setItem('junk', held + 'x'.repeat(size)); held += 'x'.repeat(size); } catch (e) { size = Math.floor(size / 2); } }
  let probe = 'written'; try { localStorage.setItem('zz', '1'); localStorage.removeItem('zz'); } catch (e) { probe = e.name; }
  return { junk: held.length, aWriteOfOneLetter: probe };
});
const stamp = () => new Date().toLocaleTimeString('en-US', { timeZone: 'America/Boise' });

const CONTEXT = trueWindow(WINDOW).context;
const reading = { words: { otherTab: words.otherTab, cannotSave: words.cannotSave, savedOk: words.savedOk }, tab: { settings: null, lost: null, resume: null }, refused: { storage: null }, full: { settings: null }, changed: null };
const began = stamp();
let version = null;
const closers = [];
try {
  // TAB
  {
    say(`tab: began ${stamp()}`);
    const { browser, version: v, drawing } = await launch({});
    closers.push(() => browser.close()); version = `${v}, ${drawing}`;
    const context = await browser.newContext(CONTEXT);
    await context.addInitScript(WATCH);
    const a = await openGame(context, 'tab A');
    say(`  A, the first tab: a first ride won and left to Main: ${await firstRideWon(a)}`);
    const b = await openGame(context, 'tab B');
    const main = (await click(b, CONTROLS.titleMain)) && await until(b, (id) => window.game.controls().some((c) => c.id === id), CONTROLS.levelSelect, WAIT.control);
    say(`  B, the second tab, on Main: ${main}`);
    reading.tab.settings = await settingsSave(b, '1a the second tab, Settings Save');
    await backToMain(b);
    say(`  A rides again: ${await rideFromMain(a)}`);
    await rest(WAIT.resume);
    const taken = await click(b, CONTROLS.takeOver, WAIT.road);
    const gone = taken && await until(b, (id) => !window.game.controls().some((c) => c.id === id), CONTROLS.takeOver, WAIT.control);
    say(`  B Take over pressed: ${taken}; its notice gone: ${gone}`);
    if (taken && gone) {
      await a.bringToFront();
      await rest(WAIT.lost);
      const before = await look(a);
      reading.tab.lost = await note(a, '1b the old tab after the take over');
      const live = before !== null && before.controls.includes(CONTROLS.resume);
      const pressed = await click(a, CONTROLS.resume, WAIT.offer);
      await rest(WAIT.resume);
      const after = await look(a);
      reading.tab.resume = { live, pressed, tickBefore: before?.tick ?? null, tickAfter: after?.tick ?? null, pausedAfter: after?.paused ?? null, noticeAfter: after !== null && after.texts.some((t) => t.includes(words.otherTab)) };
      say(`  RESUME on the old tab: ${JSON.stringify(reading.tab.resume)}`);
    }
    await closers.pop()();
  }

  // REFUSED
  {
    say(`refused: began ${stamp()}`);
    const dir = mkdtempSync(join(tmpdir(), 'save-states-'));
    mkdirSync(join(dir, 'Default'), { recursive: true });
    // The browser's own "block all cookies and site data": 2 is the browser's word for Block in its Preferences.
    writeFileSync(join(dir, 'Default', 'Preferences'), JSON.stringify({ profile: { default_content_setting_values: { cookies: 2 } } }));
    const context = await launchProfile(dir, CONTEXT);
    closers.push(async () => { await context.close(); rmSync(dir, { recursive: true, force: true }); });
    await context.addInitScript(WATCH);
    const a = await openGame(context, 'refused A', wire(context.pages()[0] ?? await context.newPage(), 'refused A'));
    reading.refused.storage = await run(a, () => { try { return typeof localStorage; } catch (e) { return `${e.name}`; } });
    say(`  the browser's storage on this page: ${JSON.stringify(reading.refused.storage)}`);
    const R = reading.refused;
    R.title = await note(a, '2b title');
    if ((await click(a, CONTROLS.titleRide)) && await riding(a)) {
      await rest(WAIT.live);
      R.live = await note(a, '2b live play');
      // The Pause: by Esc, and where the page does not stand paused after it, by the mouse on the screen's own
      // pause control. An Esc that lays no Pause here is no fault read of the game: with --stills the picture
      // stalls the page, the game pauses itself, and the Esc then resumes it (MEASURED on d4b7a400, Dec 10, 2026).
      const paused = () => until(a, () => window.game.state() !== null && window.game.state().run.pause !== null && (window.game.core.ui().selfPause ?? null) === null, null, WAIT.moved);
      await esc(a);
      let by = (await paused()) ? 'Esc' : null;
      if (by === null && (await click(a, CONTROLS.pause, WAIT.offer)) && await paused()) by = 'the mouse on the pause control';
      say(`  the Pause is reached by ${by ?? 'NOTHING: neither Esc nor the pause control'}`);
      R.pausedBy = by;
      if (by !== null) { await rest(WAIT.afterOpen); R.pause = await note(a, '2b pause'); await click(a, CONTROLS.resume, WAIT.offer); }
      if ((await riding(a)) && await win(a)) {
        R.victory = await note(a, '2b victory');
        if (await toMenu(a)) {
          R.main = await note(a, '2b main');
          if (await leave(a, CONTROLS.levelSelect)) R.map = await note(a, '2b world map');
          await backToMain(a);
          if (await leave(a, CONTROLS.store)) R.store = await note(a, '2b store');
          await backToMain(a);
          R.settings = await settingsSave(a, '2a 2b settings save, the store refused');
        }
      }
    }
    await closers.pop()();
  }

  // FULL, THEN CHANGED
  {
    say(`changed: began ${stamp()}`);
    const { browser } = await launch({});
    closers.push(() => browser.close());
    const context = await browser.newContext(CONTEXT);
    await context.addInitScript(WATCH);
    const a = wire(await context.newPage(), 'changed A');
    // A page of the same origin that is not the game (the server answers `not found`): its storage is the game's.
    await a.goto(`${site.url}save-states-no-such-page`);
    say(`  the origin's storage filled before the game is opened: ${JSON.stringify(await fill(a))}`);
    await openGame(context, 'changed A', a);
    if (await firstRideWon(a)) {
      reading.full.settings = await settingsSave(a, '2a settings save, the store full');
      await backToMain(a);
      const second = (await rideFromMain(a)) && (await win(a)) && await toMenu(a);
      say(`  A, a second ride won in memory: ${second}`);
      const left = await run(a, () => { localStorage.removeItem('junk'); return localStorage.length; });
      say(`  the store freed: ${JSON.stringify(left)} keys left`);
      const b = await openGame(context, 'changed B');
      const wrote = await firstRideWon(b);
      const written = await stored(b);
      say(`  B, a second tab, a first ride won: ${wrote}; the store as it wrote it: ${JSON.stringify(written)}`);
      await b.close();
      await rest(WAIT.lost);
      if (second && wrote && written.fault === undefined && Object.keys(written).length > 0) {
        const before = await note(a, '3a main before Retry save');
        const pressed = await click(a, CONTROLS.retry, WAIT.offer);
        await rest(WAIT.retry);
        const after = await note(a, '3a main after Retry save');
        const now = await stored(a);
        say(`  Retry save pressed: ${pressed}; the store after it: ${JSON.stringify(now)}`);
        if (pressed) reading.changed = { before, after, asWritten: JSON.stringify(now) === JSON.stringify(written) };
      }
    }
    await closers.pop()();
  }
} finally {
  for (const close of closers.reverse()) await close().catch(() => undefined);
  await site.close();
}

const cells = judge(reading);
const out = report(cells);
say(`the page of ${DIST}${HEAD === null ? '' : `, built from ${HEAD}`}; the window ${WINDOW}; ${version}; began ${began}, ended ${stamp()}`);
for (const line of out.lines.slice(0, -1)) console.log(line);
if (pagesThrew.length > 0) say(`THE PAGES THREW ${pagesThrew.length}: ${JSON.stringify(pagesThrew.slice(0, 6))}`);
if (JSON_OUT !== null) {
  mkdirSync(dirname(resolve(JSON_OUT)), { recursive: true });
  writeFileSync(resolve(JSON_OUT), `${JSON.stringify({ head: HEAD, window: WINDOW, browser: version, pagesThrew, cells, reading }, null, 1)}\n`);
  say(`the reading is written to ${JSON_OUT}`);
}
console.log(out.lines.at(-1));
process.exit(Math.max(out.code, pagesThrew.length > 0 ? 1 : 0));
