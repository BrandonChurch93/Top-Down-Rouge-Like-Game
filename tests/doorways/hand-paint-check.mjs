// THE COUNTED WORK OF THE FIRST HAND'S FIRST PAINT, on the built page (tests/doorways/hand-paint.mjs has the
// why, the lines and the judging). `node tests/doorways/hand-paint-check.mjs [--write] [--window <name>]`.
//
// HOW: the built page in its driven drive (`?mode=capture&window=<name>&scene=game`), a fresh save, a window
// of the window rule at a time; Ride pressed at the title's own control; the knight stands. A first page
// steps the rules, drawing nothing, to the step the first hand opens at. A second, fresh page (nothing of the
// hand made in it yet) rides to the step before it with a picture drawn each second of the run and one at
// that step, as a ride draws; then one step is made, and the work of the next picture, the hand's first, is
// read at the count laid under the page; and of the picture after it, the hand standing.
// PICKS: the driven drive and not the page's own loop, since a count must be the same in every ride (the
// picture is painted by the same `paint` of src/app/game.ts in both; in the loop the software card of this
// machine pauses a ride by itself); the knight stands, so no steer of the check's own stands between two
// rides. NOT COUNTED HERE: the second hand's first picture (a card is not pressed in the driven drive by the
// control's own door before its hand's guard has passed); a real card; the time.
// THE WINDOW: the driven drive lays the window by its NAME (its family, its px a point and its touch are the
// reference window's, whatever the browser's window is: src/capture/frame-interface.ts `namedWindow`), so the
// browser's window is opened at the window's px and the page's canvas is the window's px. That the page lays
// the window's own family is SAID, a line a window (row O2087; tests/doorways/window-opened.mjs has the measure).
// Exit 1 where a window is over a line, where a hand is not reached, or where two rides of one window do not
// open their hand at one step. With --write the row is written before the judging is told, whatever it says.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { COUNTS, DOOR, HAND, LINES, ROW_FILE, WORK_SCRIPT, judgeWindow, rowFaults, rowText, workBetween } from './hand-paint.mjs';
import { familyLine } from './window-opened.mjs';

const WRITE = process.argv.includes('--write');
const ONE = process.argv.indexOf('--window') < 0 ? null : process.argv[process.argv.indexOf('--window') + 1];
// The most steps the first page makes before it says no hand was reached. The check's own.
const STEPS_MOST = 20_000;
const cfg = config();
// A second of the run between two pictures of the second page; the rate is the plan's, read by its name.
const SECOND = JSON.parse(readFileSync(at('src', 'data', 'settings.json'), 'utf8'))[cfg.simulation?.simStepSetting ?? 'sim_step_hz'].value;
const windows = Object.entries(cfg.windows).filter(([name, w]) => typeof w === 'object' && (ONE === null || name === ONE));
if (windows.length === 0) { console.log(`hand-paint: no window ${ONE} in the window rule`); process.exit(1); }
ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`hand-paint: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

/** A fresh page of the window at the title, Ride pressed; its faults gathered. */
async function ridden(name, win) {
  const context = await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1 });
  await context.addInitScript(WORK_SCRIPT);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
  const fault = await page.evaluate(async () => {
    try { await window.showcase.ready; } catch (e) { return String(e.message ?? e); }
    const g = window.game;
    g.openScreen('title', 'first_ride');
    await g.draw();
    g.pressControl('menu.title.ride');
    return g.state() === null ? 'Ride started no run.' : null;
  });
  if (fault !== null) faults.push(fault);
  const family = fault !== null ? null : await page.evaluate(() => { try { return window.game.layout().family; } catch { return null; } });
  return { context, page, faults, family };
}

const row = { what: 'the counted work of the first hand\'s first picture, a window a row: of the picture the hand opened in, of the ride\'s picture before it, and of the picture after it (tests/doorways/hand-paint-check.mjs --write)', tree: '', windows: {} };
try { row.tree = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: at(), encoding: 'utf8', env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } }).trim(); } catch { row.tree = 'unknown'; }

for (const [name, win] of windows) {
  const first = await ridden(name, win);
  { const line = familyLine(name, first.family); say(line.ok, line.text); }
  const found = first.faults.length ? null : await first.page.evaluate(([hand, most]) => {
    const g = window.game;
    for (let i = 0; i < most; i++) {
      g.advance(1);
      const state = g.state();
      if (state === null || (state.run.end ?? null) !== null) return { step: state?.clock.tick ?? null, ended: true };
      if (g.screen().id === hand) return { step: state.clock.tick, ended: false };
    }
    return { step: g.state()?.clock.tick ?? null, ended: false, none: true };
  }, [HAND, STEPS_MOST]);
  await first.context.close();
  if (found === null || found.ended || found.none) { say(false, `${name}: no hand was reached${found === null ? `: ${first.faults.join('; ')}` : found.ended ? `: the ride ended at step ${found.step}` : ` in ${STEPS_MOST} steps`}`); continue; }

  const second = await ridden(name, win);
  const read = second.faults.length ? { fault: second.faults.join('; ') } : await second.page.evaluate(async ([door, at, second]) => {
    const g = window.game;
    const count = () => JSON.parse(JSON.stringify(window[door]));
    while (g.state().clock.tick < at - 1) { g.advance(Math.min(second, at - 1 - g.state().clock.tick)); await g.draw(); }
    // The ride's picture before the hand: drawn twice at the step before it, the second one counted.
    await g.draw();
    const a = count();
    await g.draw();
    const b = count();
    const stood = g.screen().id;
    g.advance(1);
    const screen = g.screen();
    const step = g.state().clock.tick;
    const c = count();
    await g.draw();
    const d = count();
    await g.draw();
    const e = count();
    return { stood, screen: screen.id, moment: screen.moment ?? null, step, counts: [a, b, c, d, e] };
  }, [DOOR, found.step, SECOND]);
  await second.context.close();
  if (read.fault !== undefined || second.faults.length) { say(false, `${name}: ${read.fault ?? second.faults.join('; ')}`); continue; }
  const same = read.step === found.step && read.screen === HAND && read.stood !== HAND;
  say(same, `${name}: the first hand opens at step ${found.step} in a ride that draws nothing${same ? ' and at the same step in the ride that draws' : `; the ride that draws stood on ${read.stood} before it and on ${read.screen} at step ${read.step}: not one ride, nothing is judged`}`);
  if (!same) continue;
  const [a, b, c, d, e] = read.counts;
  const window = { step: read.step, screen: read.screen, moment: read.moment, opened: workBetween(c, d), before: workBetween(a, b), after: workBetween(d, e) };
  row.windows[name] = window;
  const o = window.opened;
  console.log(`hand-paint: ${name} (${win.width} by ${win.height}): the picture the hand opens in makes ${o.textures} textures; lays on the card ${o.laid.script} worked out in script (${o.pixels.script} dots), ${o.laid.canvas} canvases of words (${o.pixels.canvas} dots), ${o.laid.picture} pictures, ${o.laid.empty} empty; measures ${o.measured} texts and writes ${o.written}; draws ${o.draws} (the ride's picture before it ${window.before.draws}, the picture after it ${window.after.draws})`);
}
await browser.close();
await site.close?.();

const names = windows.map(([name]) => name);
if (WRITE && ONE === null && Object.keys(row.windows).length === names.length) { writeFileSync(at(ROW_FILE), rowText(row)); console.log(`hand-paint: written ${ROW_FILE}`); } else if (WRITE) console.log(`hand-paint: NOT written (${ONE !== null ? 'one window alone was asked' : 'a window has no row'})`);
for (const fault of rowFaults(row, names)) say(false, fault);
const words = { script: 'pictures worked out in script and laid on the card', textures: 'textures made', written: 'texts written on a canvas', draws: 'draws', after: 'textures made, layings and texts written in the picture after it' };
for (const count of COUNTS) {
  const judged = Object.entries(row.windows).map(([name, window]) => ({ name, ...judgeWindow(window).find((j) => j.count === count) }));
  if (judged.length === 0) continue;
  say(judged.every((j) => !j.over), `${words[count]}: ${judged.map((j) => `${j.name} ${j.got} of ${j.most}`).join(', ')} (${LINES.where})`);
}
console.log(`hand-paint: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
