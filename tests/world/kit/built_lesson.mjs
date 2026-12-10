// THE FIRST LESSON OF A RIDE FOR A CONTROLLER, BY THE BUILT PAGE (the lead's order of Dec 6, 2026, 8:46 PM MT:
// "one still of the built page of the T55 head with a controller, the computer at true size").
//
//   npm run build
//   node tests/world/kit/built_lesson.mjs --out <dir> [--windows wide,ipad,phoneUpright,phoneSideways]
//
// The page is the game's own (dist/, served by tools/browser.mjs, opened as tests/app/page-check.mjs opens it:
// ?mode=capture&window=<name>&scene=game). A controller is told to the page before its code runs (a trigger
// pressed and let go on the Title: a button that is no press of a menu and steers nothing), Ride is pressed on the
// Title of a first ride, and the still is the page's picture at the lesson's first step, at the window's own
// size, one px of the still for one px of the window. Nothing is drawn by this file; it reads no clock and no
// random number. The window's size is read from the game's config, never typed. Prints, for each window: the
// screen and the moment that stood, what was laid, the still's size and its sha256. Exit 0 only when every
// window asked for stood on the lesson for a controller.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, serveDist } from '../../../tools/browser.mjs';
import { config } from '../../../tools/lib.mjs';
import { decodePng } from '../../../tools/lib/png.mjs';

const arg = (name) => { const i = process.argv.indexOf(name); return i < 0 ? undefined : process.argv[i + 1]; };
const out = arg('--out');
if (!out) { console.error('built_lesson: --out <dir> is asked'); process.exit(2); }
const asked = (arg('--windows') ?? 'wide').split(',');
/** The controller's trigger: no press of a menu, steers nothing (tests/app/page-check.mjs, TRIGGER). */
const TRIGGER = 7;
const BUTTONS = 17;
const SCREEN = 'teach_captions';
const windows = config().windows ?? config().capture?.windows;
mkdirSync(out, { recursive: true });
const site = await serveDist();
const { browser } = await launch({});
let faults = 0;
for (const name of asked) {
  const w = Array.isArray(windows) ? windows.find((x) => x.name === name) : windows?.[name];
  if (!w) { console.log(`${name}: the game's config names no such window`); faults++; continue; }
  const context = await browser.newContext({ viewport: { width: w.width, height: w.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message)));
  await page.addInitScript(() => { window.__pad = null; navigator.getGamepads = () => (window.__pad ? [window.__pad] : []); });
  await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
  const run = (fn, a) => page.evaluate(fn, a).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
  await run(async () => { await window.showcase.ready; window.game.openScreen('title', 'first_ride'); await window.game.draw(); });
  await run(([trigger, count]) => { window.__pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: count }, (_, i) => ({ pressed: i === trigger })) }; window.game.advance(1); }, [TRIGGER, BUTTONS]);
  await run((count) => { window.__pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: count }, () => ({ pressed: false })) }; window.game.advance(1); }, BUTTONS);
  const stood = await run(async () => {
    const g = window.game;
    g.pressControl('menu.title.ride');
    if (g.state() === null) return { fault: 'Ride started no run.' };
    await g.draw();
    return { screen: g.screen(), laid: g.laid() };
  });
  const bytes = await page.screenshot({ type: 'png' });
  const file = join(out, `built_lesson_controller_${name}.png`);
  writeFileSync(file, bytes);
  const png = decodePng(bytes, file);
  const ok = !stood.fault && stood.screen?.id === SCREEN && String(stood.laid).includes('controller') && errors.length === 0 && png.width === w.width && png.height === w.height;
  if (!ok) faults++;
  console.log(`${ok ? 'stands' : 'FAULT'} ${name}: ${JSON.stringify(stood).slice(0, 240)}; ${png.width} x ${png.height}, ${bytes.length} B, sha256 ${createHash('sha256').update(bytes).digest('hex').slice(0, 16)}; page faults ${errors.length}${errors.length ? ` ${errors.join(' | ').slice(0, 200)}` : ''}; ${file}`);
  await context.close();
}
await browser.close();
site.close?.();
process.exit(faults === 0 ? 0 : 1);
