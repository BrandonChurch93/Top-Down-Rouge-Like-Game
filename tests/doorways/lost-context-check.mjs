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
// The two pages above are driven (the capture's drive): they have no player and no press, their caller steps
// them, and a recording must be the same whether or not its card lost the context; the build does not tell the
// driven drive of the loss (the screens' PICK in src/app/game.ts), so there the check's own steps go on.
//
// The played game (the clock's drive, the address a player opens) has no page beside it. There the plan rules
// (game-plan/GAME-PLAN-exact-rules.md l.195, I6: "A lost graphics context is handled the same way: it is
// noticed, the game pauses, the pictures load again and the run goes on from the pause", the way of a page gone
// to the background: "do not auto-ride: require Resume ... with a fresh press"; the lead's order of Dec 3,
// 2026, 6:03 PM MT; BUILD-32B 2 (b)). The proof holds when: at the loss the game pauses (the screen is no more
// the live ride's); from the page's answer to the loss on, the rules take no step and no input and the state's
// hash stands still, while the context is gone, under a press made while it is gone, and after the return for
// as long as nothing is pressed; the pictures load again (what the player sees after the return is not one
// flat colour); after one fresh press the steps advance, and the run's record (`window.game.replay()`),
// played again headless, meets every checkpoint and ends at the page's state.
//
// It reads the game through window.game (src/contracts/game.ts) and the canvas, nothing inner. Last line:
// `lost-context: PASS` or `lost-context: FAIL`; exit code 0 only on PASS. With `stills` the two pictures are
// kept under out/work/lost-context/.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { checkFile, differenceWords, openRules } from '../../tools/lib/replay-run.mjs';
import { liveScreens } from './live-screens.mjs';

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
// The check's own patience for a run to stand after the press that begins it (no number of the game): a press
// that begins a ride while the rest of a kit in two parts comes begins the ride when the kit is whole, not in
// the press's own call (src/app/game.ts, the door into a ride; the lead's order of Dec 6, 2026, 6:40 AM MT).
const RUN_STANDS_MS = 120000;
// The screens' own names (none of the game's numbers): the screens of the live ride (the game's own list,
// read by name: the HUD and each screen that is the HUD with a thing of its own over it), and the row of Pause
// a player presses to ride on.
const RIDE = liveScreens();
const RESUME = 'run.pause.resume';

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
  // What the page tells of the run: the state's hash, the screen, the rules' steps and inputs so far.
  const told = () => page.evaluate(() => { const g = window.game; const r = g.replay(); return { hash: g.stateHash(), screen: g.screen().id, steps: r ? r.steps : null, inputs: r ? r.inputs.length : null, last: r && r.inputs.length ? r.inputs[r.inputs.length - 1].type : null, drawn: window.showcase.info().drawn, drive: window.showcase.info().drive }; });
  const pictures = async (n) => {
    await page.evaluate((count) => new Promise((done) => {
      let left = count;
      const next = () => { left -= 1; if (left <= 0) done(); else requestAnimationFrame(next); };
      requestAnimationFrame(next);
    }), n);
    return told();
  };
  const still = (a, b) => a.steps !== null && a.steps === b.steps && a.inputs === b.inputs && a.hash === b.hash;
  // THE RUN IS WAITED FOR AFTER THE PRESS, by the browser's pictures and under the check's own patience
  // (`RUN_STANDS_MS`): the page may begin the ride some pictures after the press (the rest of the kit comes
  // first), so the run is not read in the press's own call. If it never stands the clause is red and says so.
  const begun = await page.evaluate(async (patienceMs) => {
    try { await window.showcase.ready; } catch (e) { return { fault: String(e.message ?? e) }; }
    const g = window.game;
    g.openScreen('title', 'first_ride');
    g.pressControl('menu.title.ride');
    const atOnce = g.state() !== null;
    let late = false;
    const limit = setTimeout(() => { late = true; }, patienceMs);
    let waited = 0;
    while (g.state() === null && !late) { await new Promise((done) => requestAnimationFrame(done)); waited += 1; }
    clearTimeout(limit);
    return { run: g.state() !== null, atOnce, waited };
  }, RUN_STANDS_MS);
  const p0 = begun.fault ? null : await pictures(STEPS);
  const stood = begun.fault ? '' : begun.run
    ? `the run stood ${begun.atOnce ? 'in the press\'s own call' : `${begun.waited} pictures of the browser after the press`}, waited for under the check's own patience of ${RUN_STANDS_MS} ms`
    : `THE RUN NEVER STOOD: ${begun.waited} pictures of the browser and ${RUN_STANDS_MS} ms after the press on menu.title.ride the page holds no run`;
  say(!begun.fault && begun.run === true && p0.drive === 'clock', `played: a run rides by the clock; ${stood} (${JSON.stringify(begun.fault ?? p0)})`);
  // The loss. The page's own listeners have run when `held` is read: from here on nothing may step.
  const goneLive = await page.evaluate(async () => {
    const canvas = document.getElementById('stage');
    const gl = canvas.getContext('webgl2');
    const ext = gl?.getExtension('WEBGL_lose_context');
    if (!ext) return { fault: 'The browser gives no WEBGL_lose_context.' };
    window.__lostProof = { ext, answered: null };
    const told = new Promise((done) => canvas.addEventListener('webglcontextlost', (e) => setTimeout(() => { window.__lostProof.answered = e.defaultPrevented; done(); }, 0), { once: true }));
    ext.loseContext();
    await told;
    const g = window.game;
    const r = g.replay();
    return { lost: gl.isContextLost(), answered: window.__lostProof.answered, held: { hash: g.stateHash(), screen: g.screen().id, steps: r ? r.steps : null, inputs: r ? r.inputs.length : null, last: r && r.inputs.length ? r.inputs[r.inputs.length - 1].type : null } };
  });
  const held = goneLive.held ?? { steps: null, inputs: null, hash: null, screen: null, last: null };
  say(!goneLive.fault && goneLive.lost === true && goneLive.answered === true, `played: the context is lost in the middle of the run and the page answers it (${JSON.stringify({ lost: goneLive.lost, answered: goneLive.answered, fault: goneLive.fault })})`);
  say(held.screen !== null && !RIDE.includes(held.screen), `played: at the loss the game pauses: the screen is ${held.screen}, none of the live ride's (${RIDE.join(', ')}); the rules' last input is \`${held.last}\`, at step ${held.steps}`);
  const p1 = await pictures(STEPS);
  say(faults.length === 0 && still(held, p1) && p1.drawn > p0.drawn, `played: no step while the context is gone: over ${p1.drawn - p0.drawn} pictures asked the steps stand at ${held.steps} (${p1.steps}), the inputs at ${held.inputs} (${p1.inputs}) and the hash at ${held.hash} (${p1.hash})${faults.length ? ': ' + faults.join(' | ').slice(0, 300) : ''}`);
  // A press made while the context is gone is no fresh press after the pictures have loaded again.
  const press = () => page.evaluate((resume) => {
    const g = window.game;
    const rows = g.controls().filter((c) => c.enabled);
    const id = rows.some((c) => c.id === resume) || rows.length === 0 ? resume : rows[0].id;
    try { return { id, taken: g.pressControl(id) }; } catch (e) { return { id, taken: false, fault: String(e.message ?? e) }; }
  }, RESUME);
  const early = await press();
  const p1b = await pictures(STEPS);
  say(still(held, p1b), `played: a press while the context is gone starts nothing (${early.id}, ${early.taken ? 'taken' : 'not taken'}${early.fault ? ', ' + early.fault : ''}): the steps stand at ${held.steps} (${p1b.steps}) and the hash at ${held.hash} (${p1b.hash})`);
  const backLive = await page.evaluate(async (patienceMs) => {
    const canvas = document.getElementById('stage');
    const told = new Promise((done) => { canvas.addEventListener('webglcontextrestored', () => done(true), { once: true }); setTimeout(() => done(false), patienceMs); });
    try { window.__lostProof.ext.restoreContext(); } catch (e) { return { fault: String(e.message ?? e) }; }
    return { restored: await told, lost: canvas.getContext('webgl2')?.isContextLost() ?? null };
  }, PATIENCE_MS);
  say(!backLive.fault && backLive.restored === true && backLive.lost === false, `played: the context comes back (${JSON.stringify(backLive)})`);
  const p2 = await pictures(STEPS);
  say(faults.length === 0 && still(held, p2) && p2.drawn > p1b.drawn, `played: no step after the return until a press: over ${p2.drawn - p1b.drawn} pictures asked the steps stand at ${held.steps} (${p2.steps}), the inputs at ${held.inputs} (${p2.inputs}) and the hash at ${held.hash} (${p2.hash}), on screen ${p2.screen}${faults.length ? ': ' + faults.join(' | ').slice(0, 300) : ''}`);
  const shotHeld = await page.screenshot({ type: 'png' });
  if (stills) writeFileSync(at('out', 'work', 'lost-context', 'played-held-after-the-return.png'), shotHeld);
  const seenHeld = await colours(page, `data:image/png;base64,${shotHeld.toString('base64')}`);
  say(seenHeld > 1, `played: the pictures load again: what the player sees after the return, before any press, is not one flat colour (${seenHeld} colours)`);
  // One fresh press, and the run goes on from the pause: the steps advance by more than the press's own step,
  // and the run's own record, played again headless under Node from its start (tools/lib/replay-run.mjs, the
  // twin of `npm run replay`), meets every checkpoint of the page and ends at the page's state.
  const fresh = await press();
  const p3 = await pictures(STEPS);
  const end3 = await page.evaluate(() => ({ hash: window.game.stateHash(), replay: window.game.replay() }));
  const steps3 = end3.replay?.steps ?? null;
  let twinPlay = { equal: false, words: 'the page gave no record of the run' };
  if (end3.replay) {
    const rules = await openRules();
    try {
      const check = checkFile(rules, end3.replay);
      twinPlay = { equal: check.equal && check.play.steps === steps3 && check.play.hash === end3.hash, words: `${check.matched} of ${check.checkpoints} checkpoints equal, ${check.play.steps} steps, hash ${check.play.hash} and the page's ${end3.hash}${check.equal ? '' : '; ' + differenceWords(check)}` };
    } catch (e) {
      twinPlay = { equal: false, words: String(e.message ?? e).slice(0, 300) };
    } finally {
      await rules.close();
    }
  }
  say(faults.length === 0 && fresh.taken === true && held.steps !== null && steps3 !== null && steps3 > held.steps + 1 && end3.hash !== held.hash && twinPlay.equal, `played: after one fresh press (${fresh.id}, ${fresh.taken ? 'taken' : 'not taken'}) the run goes on from the pause: the steps advance (${held.steps} to ${steps3}; ${held.hash} to ${end3.hash}) and the state's hash chain is the headless twin's (${twinPlay.words}), on screen ${p3.screen}${faults.length ? ': ' + faults.join(' | ').slice(0, 300) : ''}`);
  const shot = await page.screenshot({ type: 'png' });
  if (stills) writeFileSync(at('out', 'work', 'lost-context', 'played-after-the-loss.png'), shot);
  const seen = await colours(page, `data:image/png;base64,${shot.toString('base64')}`);
  say(seen > 1, `played: the picture the player sees after the press is not one flat colour (${seen} colours)`);
  await context.close();
} finally {
  await browser.close();
  await site.close();
}
console.log(`lost-context: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
