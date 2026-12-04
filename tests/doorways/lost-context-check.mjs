// node tests/doorways/lost-context-check.mjs
// The proof of game-plan/STORES.md section 4, the seventh line: "WebGL 2 is the base. A lost graphics context
// is noticed and survived: the pictures load again and the run goes on. ... Proved by: a test that forces the
// loss in the middle of a run."
//
// Two pages of the built site ride the same run by the same steps (the driven drive, the config's seed). On
// one the graphics context is taken away in the middle of the run by the browser's own extension
// WEBGL_lose_context, the run is stepped on while it is gone, and the context is given back. The proof holds
// when: the page is on WebGL 2; the loss is noticed (the page asks for the context back, which a browser does
// only for a page that answered the loss); no fault is thrown while the context is gone or after; the run
// stands at the same state as the twin's; and the picture drawn after the return is the twin's picture, byte
// for byte, and is not one flat colour.
//
// The played game (the clock's drive) has no page beside it: after the return its steps must have advanced
// and its record (`window.game.replay()`), played again headless, must meet every checkpoint and end at the
// page's state, whatever screen the run stands on.
//
// It reads the game through window.game (src/contracts/game.ts) and the canvas, nothing inner. Last line:
// `lost-context: PASS` or `lost-context: FAIL`; exit code 0 only on PASS. With `stills` the two pictures are
// kept under out/work/lost-context/.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { checkFile, differenceWords, openRules } from '../../tools/lib/replay-run.mjs';

const stills = process.argv.includes('stills');
ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`lost-context: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const name = Object.entries(config().windows).find(([, w]) => typeof w === 'object')[0];
// The check's own patience (no number of the game): the far limit of the wait for the browser's word that the
// context is back. The wait ends at that word; the limit is reached only where the word never comes.
const PATIENCE_MS = 120000;

/** A page in a run, stepped `before` steps of the rules. */
async function ride(before) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
  const start = await page.evaluate(async (steps) => {
    try { await window.showcase.ready; } catch (e) { return { fault: String(e.message ?? e) }; }
    const g = window.game;
    g.openScreen('title', 'first_ride');
    await g.draw();
    g.pressControl('menu.title.ride');
    if (g.state() === null) return { fault: 'Ride started no run.' };
    g.advance(steps);
    await g.draw();
    const canvas = document.getElementById('stage');
    const gl = canvas.getContext('webgl2');
    return { webgl2: typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext, lost: gl ? gl.isContextLost() : null, hash: g.stateHash(), screen: g.screen().id };
  }, before);
  return { context, page, faults, start };
}

/** Step on and draw; the picture on the canvas and the state. */
const after = (page, steps) => page.evaluate(async (n) => {
  const g = window.game;
  let fault = null;
  try { g.advance(n); await g.draw(); } catch (e) { fault = String(e.message ?? e); }
  const canvas = document.getElementById('stage');
  return { fault, hash: g.stateHash(), screen: g.screen().id, picture: canvas.toDataURL('image/png'), lost: canvas.getContext('webgl2')?.isContextLost() ?? null };
}, steps);

/** How many colours a picture holds (counted in the page, which can read a PNG). */
const colours = (page, dataUrl) => page.evaluate(async (url) => {
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    const seen = new Set();
    for (let i = 0; i < d.length; i += 4) seen.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
    return seen.size;
}, dataUrl);

const png = (dataUrl) => Buffer.from(dataUrl.split(',')[1], 'base64');
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

try {
  // A second of the run before the loss, one while it is gone, one after: the rate is the plan's, read by its name.
  const STEPS = JSON.parse(readFileSync(at('src', 'data', 'settings.json'), 'utf8'))[config().simulation?.simStepSetting ?? 'sim_step_hz'].value;
  const twin = await ride(STEPS);
  const lost = await ride(STEPS);
  say(!twin.start.fault && !lost.start.fault && lost.start.webgl2 === true, `${name}: both pages ride on WebGL 2 (${JSON.stringify(lost.start).slice(0, 200)})`);
  say(twin.start.hash !== null && twin.start.hash === lost.start.hash, `${name}: the two runs stand at the same state before the loss (${lost.start.hash})`);

  // The loss, in the middle of the run.
  const gone = await lost.page.evaluate(async () => {
    const canvas = document.getElementById('stage');
    const gl = canvas.getContext('webgl2');
    const ext = gl.getExtension('WEBGL_lose_context');
    if (!ext) return { fault: 'The browser gives no WEBGL_lose_context.' };
    window.__lostProof = { ext, events: [], answered: null };
    canvas.addEventListener('webglcontextrestored', () => window.__lostProof.events.push('restored'));
    const told = new Promise((done) => canvas.addEventListener('webglcontextlost', (e) => {
      window.__lostProof.events.push('lost');
      // Read after every listener of the page has run: whether the page answered the loss.
      setTimeout(() => { window.__lostProof.answered = e.defaultPrevented; done(); }, 0);
    }, { once: true }));
    ext.loseContext();
    await told;
    return { lost: gl.isContextLost(), answered: window.__lostProof.answered };
  });
  say(!gone.fault && gone.lost === true, `${name}: the graphics context is lost in the middle of the run (${JSON.stringify(gone)})`);
  say(gone.answered === true, `${name}: the loss is noticed: the page answers it and asks for the context back`);

  // The run goes on while the context is gone.
  const during = await after(lost.page, STEPS);
  const twinDuring = await after(twin.page, STEPS);
  say(during.fault === null && lost.faults.length === 0, `${name}: stepping and drawing with the context gone throws nothing${during.fault ? ': ' + during.fault : ''}${lost.faults.length ? ': ' + lost.faults.join(' | ').slice(0, 300) : ''}`);
  say(during.hash === twinDuring.hash, `${name}: the run goes on while the context is gone, at the twin's state (${during.hash} and ${twinDuring.hash})`);

  // The context comes back.
  const back = await lost.page.evaluate(async (patienceMs) => {
    const canvas = document.getElementById('stage');
    const p = window.__lostProof;
    const told = new Promise((done) => { canvas.addEventListener('webglcontextrestored', () => done(true), { once: true }); setTimeout(() => done(false), patienceMs); });
    try { p.ext.restoreContext(); } catch (e) { return { fault: String(e.message ?? e), events: p.events }; }
    const restored = await told;
    await new Promise((done) => setTimeout(done, 100));
    return { restored, events: p.events, lost: canvas.getContext('webgl2')?.isContextLost() ?? null };
  }, PATIENCE_MS);
  say(!back.fault && back.restored === true && back.lost === false, `${name}: the context comes back (${JSON.stringify(back).slice(0, 200)})`);

  // The pictures load again and the run goes on.
  const end = await after(lost.page, STEPS);
  const twinEnd = await after(twin.page, STEPS);
  say(end.fault === null && lost.faults.length === 0, `${name}: stepping and drawing after the return throws nothing${end.fault ? ': ' + end.fault : ''}${lost.faults.length ? ': ' + lost.faults.join(' | ').slice(0, 300) : ''}`);
  say(end.hash !== null && end.hash === twinEnd.hash && end.screen === twinEnd.screen, `${name}: the run goes on, at the twin's state (${end.hash} and ${twinEnd.hash}, screen ${end.screen})`);
  const [a, b] = [png(end.picture), png(twinEnd.picture)];
  if (stills) {
    mkdirSync(at('out', 'work', 'lost-context'), { recursive: true });
    writeFileSync(at('out', 'work', 'lost-context', 'after-the-loss.png'), a);
    writeFileSync(at('out', 'work', 'lost-context', 'twin.png'), b);
  }
  const flat = await colours(lost.page, end.picture);
  say(flat > 1, `${name}: the picture after the return is not one flat colour (${flat} colours)`);
  say(sha(a) === sha(b), `${name}: the pictures load again: the picture after the return is the twin's, byte for byte (sha256 ${sha(a).slice(0, 12)} and ${sha(b).slice(0, 12)})`);
  await twin.context.close();
  await lost.context.close();

  // The played game (the clock's drive, the address a player opens): no twin can stand beside it, so the proof
  // is that the run and the pictures go on. The waits are pictures of the browser, no time of the game.
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  await page.goto(site.url);
  const pictures = (n) => page.evaluate((count) => new Promise((done) => {
    let left = count;
    const next = () => { left -= 1; if (left <= 0) done(); else requestAnimationFrame(next); };
    requestAnimationFrame(next);
  }).then(() => ({ hash: window.game.stateHash(), screen: window.game.screen().id, drawn: window.showcase.info().drawn, drive: window.showcase.info().drive, replay: window.game.replay() })), n);
  const begun = await page.evaluate(async () => {
    try { await window.showcase.ready; } catch (e) { return { fault: String(e.message ?? e) }; }
    const g = window.game;
    g.openScreen('title', 'first_ride');
    g.pressControl('menu.title.ride');
    return { run: g.state() !== null };
  });
  const p0 = begun.fault ? null : await pictures(STEPS);
  say(!begun.fault && begun.run === true && p0.drive === 'clock', `played: a run rides by the clock (${JSON.stringify(begun.fault ?? { ...p0, replay: undefined })})`);
  const goneLive = await page.evaluate(async () => {
    const canvas = document.getElementById('stage');
    const gl = canvas.getContext('webgl2');
    const ext = gl?.getExtension('WEBGL_lose_context');
    if (!ext) return { fault: 'The browser gives no WEBGL_lose_context.' };
    window.__lostProof = { ext, answered: null };
    const told = new Promise((done) => canvas.addEventListener('webglcontextlost', (e) => setTimeout(() => { window.__lostProof.answered = e.defaultPrevented; done(); }, 0), { once: true }));
    ext.loseContext();
    await told;
    return { lost: gl.isContextLost(), answered: window.__lostProof.answered };
  });
  say(!goneLive.fault && goneLive.lost === true && goneLive.answered === true, `played: the context is lost in the middle of the run and the page answers it (${JSON.stringify(goneLive)})`);
  const p1 = await pictures(STEPS);
  say(faults.length === 0 && p1.hash !== p0.hash && p1.drawn > p0.drawn, `played: the run goes on while the context is gone (${p0.hash} to ${p1.hash}, ${p1.drawn - p0.drawn} pictures asked)${faults.length ? ': ' + faults.join(' | ').slice(0, 300) : ''}`);
  const backLive = await page.evaluate(async (patienceMs) => {
    const canvas = document.getElementById('stage');
    const told = new Promise((done) => { canvas.addEventListener('webglcontextrestored', () => done(true), { once: true }); setTimeout(() => done(false), patienceMs); });
    try { window.__lostProof.ext.restoreContext(); } catch (e) { return { fault: String(e.message ?? e) }; }
    return { restored: await told, lost: canvas.getContext('webgl2')?.isContextLost() ?? null };
  }, PATIENCE_MS);
  say(!backLive.fault && backLive.restored === true && backLive.lost === false, `played: the context comes back (${JSON.stringify(backLive)})`);
  const p2 = await pictures(STEPS);
  // The run goes on, whatever screen it stands on (a hand the run itself opens is the run going on): the steps
  // advance, and the run's own record, played again headless under Node from its start (tools/lib/replay-run.mjs,
  // the twin of `npm run replay`), meets every checkpoint of the page and ends at the page's state.
  const [steps1, steps2] = [p1.replay?.steps ?? null, p2.replay?.steps ?? null];
  let twinPlay = { equal: false, words: 'the page gave no record of the run' };
  if (p2.replay) {
    const rules = await openRules();
    try {
      const check = checkFile(rules, p2.replay);
      twinPlay = { equal: check.equal && check.play.steps === steps2 && check.play.hash === p2.hash, words: `${check.matched} of ${check.checkpoints} checkpoints equal, ${check.play.steps} steps, hash ${check.play.hash} and the page's ${p2.hash}${check.equal ? '' : '; ' + differenceWords(check)}` };
    } catch (e) {
      twinPlay = { equal: false, words: String(e.message ?? e).slice(0, 300) };
    } finally {
      await rules.close();
    }
  }
  say(faults.length === 0 && p2.hash !== p1.hash && p2.drawn > p1.drawn && steps1 !== null && steps2 > steps1 && twinPlay.equal, `played: the run goes on after the return: the steps advance (${steps1} to ${steps2}; ${p1.hash} to ${p2.hash}) and the state's hash chain is the headless twin's (${twinPlay.words}), on screen ${p2.screen} (${p1.screen} before)${faults.length ? ': ' + faults.join(' | ').slice(0, 300) : ''}`);
  const shot = await page.screenshot({ type: 'png' });
  if (stills) writeFileSync(at('out', 'work', 'lost-context', 'played-after-the-loss.png'), shot);
  const seen = await colours(page, `data:image/png;base64,${shot.toString('base64')}`);
  say(seen > 1, `played: the picture the player sees after the return is not one flat colour (${seen} colours)`);
  await context.close();
} finally {
  await browser.close();
  await site.close();
}
console.log(`lost-context: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
