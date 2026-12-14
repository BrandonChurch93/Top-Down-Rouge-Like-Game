// node tests/app/dead-press-page-check.mjs [--window=<name>]
// ON THE BUILT PAGE A FINGER ON A DEAD ROW OF THE PAUSED SAVE GROUP SHOWS ITS REASON (the keeper's row O2852).
//
// THE PLAN: game-plan/rulings/LR508.md l.23, (h): "From Pause Import and Delete are dim. Their reason
// (`menu.settings.not_in_run`) stands once under Delete on the upright phone, the iPad and the computer. On the
// sideways phone it is not drawn: a tap on a dead button, or the focus on it, shows it: for `IMPORT SAVE CODE` in
// the `tooltip` part over it, where it lies on the status lines, and for a button of the second pair on a row of
// its own over that pair, over the button".
//
// WHY A CHECK OF THE PAGE: the core's door and the page's word are held under Node (tests/app/
// paused-reason-press.test.ts, tests/app/dead-press.test.ts); that the page ASKS the word under a finger and
// hands the press on is the page's own (src/app/game.ts `reasonRowAt`), and no test under Node holds it.
//
// THE ROAD: the built page driven by its doors (mode=capture, a save of the page), in the window as its device
// opens it, with touch (tests/app/true-window.mjs). A ride is begun and paused, the Settings opened from Pause,
// their Save group shown: by the doors. Then A FINGER alone (the browser's own touch): on the middle of the dim
// IMPORT SAVE CODE, and then on the middle of the dim DELETE SAVE where it then stands.
//
// THE PROOF HOLDS WHEN, on the sideways phone:
//   1. the paused Save group stands, Import and Delete dim, the reason not among the words shown;
//   2. after the finger on Import the reason is among the words shown, and Import and Delete are still dim;
//   3. after the finger on Delete the reason is among the words shown, the screen's moment is another than
//      after Import, and DELETE SAVE stands whole inside its list's window;
//   4. the ride's clock stood through both, and the page threw nothing;
// and on the upright phone (the reason is drawn in the group): the reason is shown before the finger, and the
// finger on each dim row leaves the screen's moment and the words shown as they were.
// NOT HELD: the mouse on those rows; the keys' and the pad's focus (the plan's "or the focus on it"); the iPad
// and the computer; the other two Text sizes; when the reason leaves.
// No number of the game is typed: the boxes and the words are read from the page's doors and the text file.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { readJson } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

/** The check's own patience (no number of the game): the pause after a press, in ms, and how often the screen is read for a ride. */
const SETTLE_MS = 400;
const TRIES = 60;
const HALF = 2;
const WINDOWS = ['phoneSideways', 'phoneUpright'];
/** The windows where the plan gives the reason on a press alone (LR508 l.23 (h)). */
const ON_PRESS = ['phoneSideways'];
const IMPORT = 'menu.settings.import', DELETE = 'menu.settings.delete', EXPORT = 'menu.settings.export';
const TAB = 'menu.settings.group_';
const REASON_KEY = 'menu.settings.not_in_run';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const windows = arg('window') === null ? WINDOWS : [arg('window')];
/** The reason's words, from the text file. */
const REASON = readJson('src/data/text.json').strings?.[REASON_KEY];
if (typeof REASON !== 'string' || REASON.length === 0) throw new Error(`The text file holds no words for ${REASON_KEY}.`);

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, line) => { if (!ok) bad += 1; console.log(`dead-press: ${ok ? 'PASS' : 'FAIL'}  ${line}`); };
console.log(`dead-press: drawing with ${drawing}`);

try {
  for (const name of windows) {
    const context = await browser.newContext(trueWindow(name).context);
    const page = await context.newPage();
    const thrown = [];
    page.on('pageerror', (e) => thrown.push(String(e.message ?? e)));
    await page.goto(`${site.url}?mode=capture&window=${name}&scene=game&save=page`);
    await page.evaluate(async () => { await window.showcase.ready; });

    // A ride begun and paused, the Settings from Pause, the Save group: by the doors.
    const opened = await page.evaluate(async ({ tries, settle, tab, exp }) => {
      const g = window.game;
      const wait = () => new Promise((next) => setTimeout(next, settle));
      g.core.act('menu.title.ride');
      for (let i = 0; i < tries && g.state() === null; i += 1) await wait();
      const limit = g.handLimitSteps();
      for (let n = 0; n < limit && g.screen().id !== 'hud'; n += 1) g.advance(1);
      g.core.act('pause'); g.advance(1); await g.draw();
      g.core.act('run.pause.settings'); await wait(); await g.draw();
      for (const id of g.controls().map((c) => c.id).filter((id) => id.startsWith(tab))) {
        if (g.controls().some((c) => c.id === exp)) break;
        g.core.act(id); await wait(); await g.draw();
      }
      return { screen: g.screen(), family: g.layout().family, exp: g.controls().some((c) => c.id === exp) };
    }, { tries: TRIES, settle: SETTLE_MS, tab: TAB, exp: EXPORT });
    const read = () => page.evaluate(async ({ settle, reason, rows }) => {
      const g = window.game;
      await new Promise((next) => setTimeout(next, settle));
      await g.draw();
      const c = document.querySelector('canvas'); const r = c.getBoundingClientRect();
      return {
        moment: g.screen().moment, id: g.screen().id, tick: g.state()?.clock.tick ?? null,
        said: g.shownTexts().filter((t) => t === reason).length,
        rows: rows.map((id) => g.controls().find((k) => k.id === id) ?? null),
        lists: typeof g.lists === 'function' ? g.lists().map((l) => ({ name: l.name, x: l.x, y: l.y, width: l.width, height: l.height })) : null,
        canvas: { x: r.x, y: r.y, width: r.width, height: r.height, dotsWide: c.width, dotsHigh: c.height },
      };
    }, { settle: SETTLE_MS, reason: REASON, rows: [IMPORT, DELETE] });
    /** A finger down and up on the middle of a box of the canvas's own dots. */
    const finger = async (box, canvas) => {
      const x = canvas.x + ((box.x + box.width / HALF) * canvas.width) / canvas.dotsWide;
      const y = canvas.y + ((box.y + box.height / HALF) * canvas.height) / canvas.dotsHigh;
      await page.touchscreen.tap(x, y);
    };
    const dim = (at) => at.rows.every((row) => row !== null && row.enabled === false);

    const before = await read();
    const onPress = ON_PRESS.includes(name);
    say(opened.exp && before.id === 'settings' && dim(before) && before.tick !== null, `${name} (${opened.family}): the paused Save group stands (${before.id}/${before.moment}), Import and Delete dim, the ride held at tick ${before.tick}`);
    if (!opened.exp || !dim(before)) { await context.close(); continue; }
    say(before.said === (onPress ? 0 : 1), `${name}: before a finger the reason is said ${before.said} time(s) (${onPress ? 'not drawn on this phone' : 'drawn in the group'})`);

    await finger(before.rows[0], before.canvas);
    const afterImport = await read();
    await finger(afterImport.rows[1], afterImport.canvas);
    const afterDelete = await read();
    if (onPress) {
      say(afterImport.said === 1 && dim(afterImport) && afterImport.moment !== before.moment, `${name}: after the finger on the dim Import the reason is said ${afterImport.said} time(s) on ${afterImport.id}/${afterImport.moment}, the rows still dim`);
      const del = afterDelete.rows[1];
      const list = del === null || afterDelete.lists === null ? null : afterDelete.lists.find((l) => del.x >= l.x && del.x + del.width <= l.x + l.width && del.y + del.height / HALF >= l.y && del.y + del.height / HALF < l.y + l.height) ?? null;
      const whole = list !== null && del.y >= list.y && del.y + del.height <= list.y + list.height;
      say(afterDelete.said === 1 && dim(afterDelete) && afterDelete.moment !== afterImport.moment && afterDelete.moment !== before.moment, `${name}: after the finger on the dim Delete the reason is said ${afterDelete.said} time(s) on ${afterDelete.id}/${afterDelete.moment}, the rows still dim`);
      say(whole, `${name}: DELETE SAVE stands whole in its list's window after it (${del === null ? 'no row' : `row y ${del.y} to ${del.y + del.height}`}; ${list === null ? 'no list read' : `list ${list.name} y ${list.y} to ${list.y + list.height}`})`);
    } else {
      say(afterImport.moment === before.moment && afterImport.said === before.said && afterDelete.moment === before.moment && afterDelete.said === before.said, `${name}: the finger on each dim row moves nothing (${afterDelete.id}/${afterDelete.moment}, the reason said ${afterDelete.said} time(s))`);
    }
    say(afterDelete.tick === before.tick && afterDelete.id === 'settings', `${name}: the ride's clock stood (tick ${before.tick} to ${afterDelete.tick})`);
    say(thrown.length === 0, `${name}: the page threw nothing${thrown.length ? `: ${thrown.slice(0, HALF).join(' | ')}` : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(bad === 0 ? 'dead-press: PASS' : `dead-press: FAIL (${bad})`);
process.exit(bad === 0 ? 0 : 1);
