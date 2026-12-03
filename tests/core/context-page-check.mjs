// node tests/core/context-page-check.mjs
// The stage's watch of its graphics context (src/core/context.ts, src/core/renderer.ts) in a real browser,
// on the built site's Phase 0 test scene, which draws through nothing but the stage:
// game-plan/STORES.md l.174, "A lost graphics context is noticed and survived: the pictures load again".
// The game's own run through a loss is `node tests/doorways/lost-context-check.mjs`; the watch on a
// stand-in canvas is tests/core/context.test.ts. Here: (1) driven, a frame drawn before the loss and the
// same frame drawn after the return are one picture, byte for byte, and a frame asked for while the context
// is gone throws nothing; (2) played, the pictures stop while the context is gone and go on when it is back.
// Last line: `context page-check: ALL PASS` or `context page-check: FAIL`; exit code 0 only on ALL PASS.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';

ensureBuilt();
const site = await serveDist();
const { browser, version } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`context page-check: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const name = Object.entries(config().windows).find(([, w]) => typeof w === 'object')[0];
// Two frames of the check: no number of the game. Any two that differ would do.
const FRAME = 12;
const OTHER = 40;
// How many pictures of the browser the check lets pass to see whether the page draws.
const PICTURES = 8;

async function open(mode) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  await page.goto(`${site.url}?mode=${mode}&window=${name}`);
  await page.evaluate(() => window.showcase.ready);
  return { context, page, faults };
}

/** Takes the context away by the browser's own extension and says whether the page answered the loss. */
const lose = (page) => page.evaluate(async () => {
  const canvas = document.querySelector('canvas');
  const gl = canvas.getContext('webgl2');
  const ext = gl.getExtension('WEBGL_lose_context');
  if (!ext) return { fault: 'The browser gives no WEBGL_lose_context.' };
  window.__contextProof = { ext };
  const told = new Promise((done) => canvas.addEventListener('webglcontextlost', (e) => setTimeout(() => done(e.defaultPrevented), 0), { once: true }));
  ext.loseContext();
  return { answered: await told, lost: gl.isContextLost() };
});

const giveBack = (page) => page.evaluate(async () => {
  const canvas = document.querySelector('canvas');
  const told = new Promise((done) => { canvas.addEventListener('webglcontextrestored', () => setTimeout(() => done(true), 0), { once: true }); setTimeout(() => done(false), 5000); });
  try { window.__contextProof.ext.restoreContext(); } catch (e) { return { fault: String(e.message ?? e) }; }
  return { restored: await told, lost: canvas.getContext('webgl2').isContextLost() };
});

/** Lets `n` pictures of the browser pass and answers how many the page drew in them. */
const drawnIn = (page, n) => page.evaluate(async (count) => {
  const before = window.showcase.probe().pictures;
  for (let i = 0; i < count; i += 1) await new Promise((done) => requestAnimationFrame(done));
  return window.showcase.probe().pictures - before;
}, n);

try {
  console.log(`context page-check: ${version}; the built site's test scene, window ${name}`);

  // 1. Driven: the same frame before the loss and after the return.
  {
    const { context, page, faults } = await open('capture');
    const before = await page.evaluate(async ([f, g]) => ({ a: await window.showcase.framePng(f), b: await window.showcase.framePng(g), lost: window.showcase.info().contextLost }), [FRAME, OTHER]);
    say(before.a.length > 0 && before.a !== before.b && before.lost === false, `driven: two frames of the scene are two pictures, and the page says its context was never lost`);
    const gone = await lose(page);
    say(!gone.fault && gone.lost === true && gone.answered === true, `driven: the context is lost and the page answers the loss (${JSON.stringify(gone)})`);
    const during = await page.evaluate(async (f) => {
      try { const r = await window.showcase.renderFrame(f); return { fault: null, frame: r.frame, said: window.showcase.info().contextLost }; } catch (e) { return { fault: String(e.message ?? e) }; }
    }, OTHER);
    say(during.fault === null && during.frame === OTHER && faults.length === 0, `driven: a frame asked for with the context gone throws nothing${during.fault ? ': ' + during.fault : ''}${faults.length ? ': ' + faults.join(' | ').slice(0, 300) : ''}`);
    say(during.said === true, `driven: the page says its context was lost`);
    const back = await giveBack(page);
    say(!back.fault && back.restored === true && back.lost === false, `driven: the context comes back (${JSON.stringify(back)})`);
    const after = await page.evaluate(async ([f, g]) => ({ a: await window.showcase.framePng(f), b: await window.showcase.framePng(g) }), [FRAME, OTHER]);
    say(after.a === before.a && after.b === before.b, `driven: the pictures load again: each of the two frames after the return is its picture of before the loss, byte for byte`);
    say(faults.length === 0, `driven: no fault of the page${faults.length ? ': ' + faults.join(' | ').slice(0, 300) : ''}`);
    await context.close();
  }

  // 2. Played: the pictures stop while the context is gone and go on when it is back.
  {
    const { context, page, faults } = await open('probe');
    const first = await drawnIn(page, PICTURES);
    say(first > 0, `played: the scene draws by itself (${first} pictures in ${PICTURES} of the browser's)`);
    const gone = await lose(page);
    say(!gone.fault && gone.lost === true && gone.answered === true, `played: the context is lost and the page answers the loss (${JSON.stringify(gone)})`);
    const during = await drawnIn(page, PICTURES);
    say(during === 0, `played: nothing is drawn while the context is gone (${during} pictures in ${PICTURES})`);
    const back = await giveBack(page);
    say(!back.fault && back.restored === true && back.lost === false, `played: the context comes back (${JSON.stringify(back)})`);
    const after = await drawnIn(page, PICTURES);
    say(after > 0, `played: the pictures go on after the return (${after} pictures in ${PICTURES})`);
    const said = await page.evaluate(() => window.showcase.probe().contextLost);
    say(said === true, `played: the page still says its context was lost once, for the probe`);
    const again = await lose(page);
    const second = await drawnIn(page, PICTURES);
    const backAgain = await giveBack(page);
    const last = await drawnIn(page, PICTURES);
    say(again.answered === true && second === 0 && backAgain.restored === true && last > 0, `played: a second loss is answered and survived like the first (${second} pictures while gone, ${last} after)`);
    say(faults.length === 0, `played: no fault of the page${faults.length ? ': ' + faults.join(' | ').slice(0, 300) : ''}`);
    await context.close();
  }
} catch (e) {
  say(false, `the check itself failed: ${String(e.stack ?? e).slice(0, 600)}`);
} finally {
  await browser.close();
  await site.close();
}
console.log(`context page-check: ${bad === 0 ? 'ALL PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
