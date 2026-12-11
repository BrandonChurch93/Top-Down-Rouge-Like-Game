// node tests/app/reason-tip-list-page-check.mjs
// ON THE BUILT PAGE A REASON'S TIP LEAVES WHEN ITS LIST IS MOVED (the keeper's row O2852; found on the built page by
// floor reader 6, Dec 10, 2026; the app's builder's yes of 5:57 PM MT: "before a wheel, a drag or the bar moves a
// list while a tip's form shows, the form is put away and then the list moves").
//
// WHAT A PLAYER SEES WHERE THIS CHECK FAILS. On a phone held sideways, at a larger Text size, he pauses a ride,
// opens the Settings' Save group and taps the dim `IMPORT SAVE CODE`: the tip with its reason stands over the
// row. He moves the list. The rows move and the tip stays where its file lays it: it lies on another row and
// points at a third.
//
// THE PLAN: game-plan/rulings/LR508.md l.23, (h): "a tip never lies on a control other than the one it speaks of".
//
// WHY A CHECK OF THE PAGE: the core's door and the page's word are held under Node (tests/app/
// reason-tip-leaves.test.ts); that the page asks them when a wheel or a finger moves the list, and that the list
// keeps its place through the form's leaving, is the page's own (src/app/game.ts `scrollBy`, `scrollTo`).
//
// THE ROAD: the built page driven by its doors (mode=capture, a save of the page), on the sideways phone as its
// device opens it, with touch (tests/app/true-window.mjs), once at each Text size the form of Import's reason is
// carried at (the files read: src/ui/layouts/settings/<the form>_<the family>*.json, their `text_scale`). A ride
// is begun and paused, the Settings opened from Pause, their Save group shown: by the doors. Then:
//   a finger on the dim Import (the tip shows); A WHEEL over the list, down by the list's own height;
//   the wheel back up; a finger on the dim Import again; A FINGER DRAGGED up the list by half its height;
//   a finger on the dim Delete where it stands (its reason is a row of the list); a wheel up the list.
//
// THE PROOF HOLDS WHEN, at each size:
//   1. where the list under the tip has rows out of sight: after the wheel the list stands lower than it stood,
//      the reason is said nowhere, and the paused group stands as before the finger; the same after the drag;
//   2. where the list has no row out of sight: the wheel moves nothing and the tip stands;
//   3. Delete's reason, a row of the list, stays through a wheel: the screen's moment is the one the finger made;
//   4. the ride's clock stood, and the page threw nothing;
// and at one size at least the list has rows out of sight (or nothing of 1 was asked).
// NOT HELD: a drag of the list's bar (this phone's list carries none: READ in the carried files, not asked of the
// page); the mouse's drag; the other windows (their families carry no form of a press).
// No number of the game is typed: the boxes, the sizes and the words are read from the page and the carried files.
import { readdirSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { readJson } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

/** The check's own patience and shares (no number of the game). */
const SETTLE_MS = 400;
const TRIES = 60;
const HALF = 2;
const DRAG_STEPS = 6;
const PER_CENT = 100;
const WINDOW = 'phoneSideways';
const IMPORT = 'menu.settings.import', DELETE = 'menu.settings.delete', EXPORT = 'menu.settings.export';
const TAB = 'menu.settings.group_';
const TEXT_SIZE = 'text_size_pct';
const REASON_KEY = 'menu.settings.not_in_run';
const FORMS = 'src/ui/layouts/settings';

const REASON = readJson('src/data/text.json').strings?.[REASON_KEY];
if (typeof REASON !== 'string' || REASON.length === 0) throw new Error(`The text file holds no words for ${REASON_KEY}.`);

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
let moved = 0;
const say = (ok, line) => { if (!ok) bad += 1; console.log(`reason-tip-list: ${ok ? 'PASS' : 'FAIL'}  ${line}`); };
console.log(`reason-tip-list: drawing with ${drawing}`);

/** One visit of the page at a Text size (null: the size the page opens with). What it found is returned for the next. */
async function visit(size) {
  const context = await browser.newContext(trueWindow(WINDOW).context);
  const page = await context.newPage();
  const thrown = [];
  page.on('pageerror', (e) => thrown.push(String(e.message ?? e)));
  await page.goto(`${site.url}?mode=capture&window=${WINDOW}&scene=game&save=page`);
  await page.evaluate(async () => { await window.showcase.ready; });
  const opened = await page.evaluate(async ({ tries, settle, tab, exp, name, size }) => {
    const g = window.game;
    const wait = () => new Promise((next) => setTimeout(next, settle));
    if (size !== null) g.core.store.setSetting(name, size);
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
    return { family: g.layout().family, exp: g.controls().some((c) => c.id === exp) };
  }, { tries: TRIES, settle: SETTLE_MS, tab: TAB, exp: EXPORT, name: TEXT_SIZE, size });
  const read = () => page.evaluate(async ({ settle, reason, rows }) => {
    const g = window.game;
    await new Promise((next) => setTimeout(next, settle));
    await g.draw();
    const c = document.querySelector('canvas'); const r = c.getBoundingClientRect();
    const found = rows.map((id) => g.controls().find((k) => k.id === id) ?? null);
    const lists = g.lists().map((l) => ({ name: l.name, x: l.x, y: l.y, width: l.width, height: l.height, over: l.over, at: l.at }));
    return {
      moment: g.screen().moment, id: g.screen().id, tick: g.state()?.clock.tick ?? null,
      said: g.shownTexts().filter((t) => t === reason).length, rows: found,
      list: lists.find((l) => found[0] !== null && found[0].x >= l.x && found[0].x + found[0].width <= l.x + l.width) ?? lists[0] ?? null,
      canvas: { x: r.x, y: r.y, width: r.width, height: r.height, dotsWide: c.width, dotsHigh: c.height },
    };
  }, { settle: SETTLE_MS, reason: REASON, rows: [IMPORT, DELETE] });
  /** A place of the canvas's own dots, in the page's. */
  const onPage = (x, y, canvas) => ({ x: canvas.x + (x * canvas.width) / canvas.dotsWide, y: canvas.y + (y * canvas.height) / canvas.dotsHigh });
  const finger = async (box, canvas) => { const p = onPage(box.x + box.width / HALF, box.y + box.height / HALF, canvas); await page.touchscreen.tap(p.x, p.y); };
  /** The wheel over the middle of the list, by the list's own height (down the list is positive); where the page tells no list, over the middle of Import's row by the row's height. */
  const wheel = async (at, way) => {
    const box = at.list ?? at.rows[0];
    const p = onPage(box.x + box.width / HALF, box.y + box.height / HALF, at.canvas);
    await page.mouse.move(p.x, p.y);
    await page.mouse.wheel(0, way * ((box.height * at.canvas.height) / at.canvas.dotsHigh));
  };
  /** A finger laid on the list's middle and carried up by half the list's height, then lifted (the browser's own touch). */
  const dragUp = async (at) => {
    const from = onPage(at.list.x + at.list.width / HALF, at.list.y + (at.list.height * (HALF + 1)) / (HALF * HALF), at.canvas);
    const by = ((at.list.height / HALF) * at.canvas.height) / at.canvas.dotsHigh;
    const touch = await context.newCDPSession(page);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from.x, y: from.y }] });
    for (let i = 1; i <= DRAG_STEPS; i += 1) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x, y: from.y - (by * i) / DRAG_STEPS }] });
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await touch.detach();
  };

  const before = await read();
  const tag = `Text ${size ?? 'as opened'}`;
  if (!opened.exp || before.rows.some((row) => row === null)) {
    say(false, `${tag}: the paused Save group did not open with its rows (${before.id}/${before.moment})`);
    await context.close();
    return { family: opened.family, paused: before.moment, form: null };
  }
  await finger(before.rows[0], before.canvas);
  const tipped = await read();
  say(tipped.said === 1 && tipped.moment !== before.moment, `${tag}: after the finger on the dim Import the reason is said ${tipped.said} time(s) on ${tipped.id}/${tipped.moment}`);
  const out = tipped.list !== null && tipped.list.over > 0;
  await wheel(tipped, 1);
  const wheeled = await read();
  if (out) {
    moved += 1;
    say(wheeled.list.at > tipped.list.at && wheeled.said === 0 && wheeled.moment === before.moment,
      `${tag}: A WHEEL down the list (${tipped.list.name}, ${tipped.list.over} out of sight): the list stands at ${wheeled.list.at} (was ${tipped.list.at}), the reason is said ${wheeled.said} time(s), the screen is ${wheeled.id}/${wheeled.moment} (the paused group: ${before.moment})`);
    await wheel(wheeled, -1);
    const back = await read();
    await finger(back.rows[0], back.canvas);
    const again = await read();
    await dragUp(again);
    const dragged = await read();
    say(again.said === 1 && dragged.list.at > again.list.at && dragged.said === 0 && dragged.moment === before.moment,
      `${tag}: A FINGER DRAGGED up the list: the tip stood before it (said ${again.said} on ${again.moment}); after it the list stands at ${dragged.list.at} (was ${again.list.at}), the reason is said ${dragged.said} time(s), the screen is ${dragged.id}/${dragged.moment}`);
  } else {
    say(wheeled.moment === tipped.moment && wheeled.said === 1 && (wheeled.list?.at ?? 0) === (tipped.list?.at ?? 0), `${tag}: the list has no row out of sight: the wheel moves nothing and the tip stands (${wheeled.id}/${wheeled.moment}, said ${wheeled.said})`);
  }
  // Delete's reason is a row of the list: it moves with the list and stays.
  const here = await read();
  await finger(here.rows[1], here.canvas);
  const lined = await read();
  await wheel(lined, -1);
  const after = await read();
  say(lined.moment !== before.moment && lined.moment !== tipped.moment && after.moment === lined.moment,
    `${tag}: Delete's reason, a row of the list, stays through a wheel up the list: ${lined.id}/${lined.moment} before it (list at ${lined.list?.at}), ${after.id}/${after.moment} after it (list at ${after.list?.at})`);
  say(after.tick === before.tick && before.tick !== null && after.id === 'settings', `${tag}: the ride's clock stood (tick ${before.tick} to ${after.tick})`);
  say(thrown.length === 0, `${tag}: the page threw nothing${thrown.length ? `: ${thrown.slice(0, HALF).join(' | ')}` : ''}`);
  await context.close();
  return { family: opened.family, paused: before.moment, form: tipped.moment };
}

try {
  // The first visit, at the size the page opens with, names the family and the form; the carried files of that form name the other sizes.
  const first = await visit(null);
  const sizes = first.form === null ? [] : readdirSync(FORMS).filter((file) => file.startsWith(`${first.form}_${first.family}`) && file.endsWith('.json'))
    .map((file) => Math.round(readJson(`${FORMS}/${file}`).text_scale * PER_CENT)).sort((a, b) => a - b);
  console.log(`reason-tip-list: the form ${first.form} of ${first.family} is carried at Text ${sizes.join(', ')}`);
  for (const size of sizes.slice(1)) await visit(size);
  say(sizes.length > 1 && moved > 0, `the list under the tip had rows out of sight at ${moved} size(s) of ${sizes.length}`);
} finally {
  await browser.close();
  await site.close();
}
console.log(bad === 0 ? 'reason-tip-list: PASS' : `reason-tip-list: FAIL (${bad})`);
process.exit(bad === 0 ? 0 : 1);
