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
// THE LAND COMES BACK (a third page, the played game paused by the player before the loss; the lead's ruling of
// Dec 6, 2026, 9:00 PM MT on the sheets' bitmaps: "each sheet closed once it is on the card and at part, and the
// forced-loss test must still pass with the pictures loaded again from their files"). "Not one flat colour"
// holds with the floor alone or with the kit alone; it does not hold that the land's sheets came back. There
// the proof holds when: after the return and before any press every sheet the card held at the pause is sent
// to the card again at its own size (PICK, l.195 "the pictures load again" and src/app/game.ts `world.card`,
// "each sheet of a land on the card before its first step": the step after the fresh press is a first step
// too, so a sheet is not left to the picture that first draws it); nothing stepped and the ride's clock stood;
// the picture the player sees is the picture of the same pause before the loss, byte for byte; and after one
// fresh press the run rides on and no sheet's bitmap that was sent to the card is alive and not closed (a sheet
// sent a second time is closed a second time), nor one more of the page's own making of a sheet's size.
//
// THE RIDE GOES BEFORE THE CHECK ACTS ON IT (the lead's finding of Dec 7, 2026, 4:47 AM MT: in a trial the
// page had paused the ride itself at its first tick, by its rule of the stalled picture, before this check
// pressed `pause`; the press was not taken and the line read as a failed pause of the player). On the two
// played pages the check waits until the ride goes, some pictures of rising ticks and a second of the rules
// past the first tick (tests/doorways/ride-goes.mjs), and makes the loss, or the player's press on `pause`, in
// the same call of the page, with no picture between. A Pause the page laid by itself in that wait is told in
// a line of its own (`lost-context: NOTE`, which judges nothing), taken down by the Pause's own row, and the
// ride waited for again; where the ride goes on no try, one FAIL line says that by name (no failed pause, no
// fault of the lost context: the machine's pictures are too long now) and the part's other lines are not judged.
//
// It reads the game through window.game (src/contracts/game.ts) and the canvas, nothing inner. Last line:
// `lost-context: PASS` or `lost-context: FAIL`; exit code 0 only on PASS. With `stills` the pictures are kept
// under out/work/lost-context/.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { checkFile, differenceWords, openRules } from '../../tools/lib/replay-run.mjs';
import { LEDGER, MENUS, TALLY_SCRIPT } from '../../src/app/doorways/picture-memory.mjs';
import { liveScreens } from './live-screens.mjs';
import { rideGoesScript, selfPauseWords, stallSeconds } from './ride-goes.mjs';

const stills = process.argv.includes('stills');
ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`lost-context: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
// A line that judges nothing: what the check met on the way and names.
const note = (text) => console.log(`lost-context: NOTE  ${text}`);
const name = Object.entries(config().windows).find(([, w]) => typeof w === 'object')[0];
// The check's own patience (no number of the game): the far limit of the wait for the browser's word that the
// context is back. The wait ends at that word; the limit is reached only where the word never comes.
const PATIENCE_MS = 120000;
// The check's own patience for a run to stand after the press that begins it (no number of the game): a press
// that begins a ride while the rest of a kit in two parts comes begins the ride when the kit is whole, not in
// the press's own call (src/app/game.ts, the door into a ride; the lead's order of Dec 6, 2026, 6:40 AM MT).
const RUN_STANDS_MS = 120000;
// THE RIDE GOES (tests/doorways/ride-goes.mjs; the check's own, no number of the game): the pictures of the
// browser that must each show a higher tick than the one before, the Pauses of the page's own laying that are
// taken down and waited past before the check gives up, and the far limit of that whole wait. The ticks past
// the first are a second of the rules, read by name below (STEPS); the page's stall is read by name too.
const GOES_PICTURES = 5;
const GOES_TRIES = 12;
const RIDE_GOES_MS = 120000;
const STALL_S = stallSeconds();
// The screens' own names (none of the game's numbers): the screens of the live ride (the game's own list,
// read by name: the HUD and each screen that is the HUD with a thing of its own over it), and the row of Pause
// a player presses to ride on.
const RIDE = liveScreens();
const RESUME = 'run.pause.resume';
// The row of the HUD a player presses to pause, and the folder of the common sheets under public/.
const PAUSE = 'pause';
const COMMON_SHEETS = 'assets/common/';
// THE SHEETS (the third page below): the ledger's rows a sheets' loader loads, every land's group and the common
// sheet (the kit's groups are not sheets), by their sizes; a size is named by its files.
const KIT_GROUPS = ['base', 'over', 'asked', MENUS];
const SHEET_ROWS = readFileSync(at(LEDGER), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).slice(1).map((l) => l.split('\t')).map(([group, file, width, height]) => ({ group, file, size: `${width}x${height}` })).filter((r) => r.file.startsWith(COMMON_SHEETS) || !KIT_GROUPS.includes(r.group));
const SHEET_SIZES = [...new Set(SHEET_ROWS.map((r) => r.size))];
const SHEET_NAMES = Object.fromEntries(SHEET_SIZES.map((k) => [k, SHEET_ROWS.filter((r) => r.size === k).map((r) => r.file.split('/').pop()).join(' | ')]));
// The count of the bitmaps (the third page): every ImageBitmap handed to the card, kept by a weak word that
// holds nothing alive, told apart by who made it: the page's own call (the kit's pictures, src/ui/paint.ts
// `keptIo`) or not (the canvas library's worker: the sheets of src/world/sheets/load.ts). Counted alive and not
// closed after the browser's own collecting (COLLECTINGS rounds over the DevTools line). And every picture
// sent to the card is counted by its size (`sends`), whoever made it: a sheet sent anew is one more of its size.
const SENT_SCRIPT = `(() => {
  const mine = new WeakSet();
  if (typeof createImageBitmap === 'function') { const real = window.createImageBitmap; window.createImageBitmap = function (...a) { return real.apply(this, a).then((bitmap) => { try { mine.add(bitmap); } catch (e) { /* the count never breaks the page */ } return bitmap; }); }; }
  const seen = new WeakSet(); const refs = [];
  const sends = {};
  window.__sent = { sends, count: () => { const by = {}; for (const r of refs) { const b = r.ref.deref(); if (b === undefined) continue; let w = 0; try { w = b.width; } catch (e) { w = 0; } if (w === 0) continue; const k = r.kind + ' ' + r.key; by[k] = (by[k] ?? 0) + 1; } return { by, ever: refs.length }; } };
  const hook = (proto) => { if (!proto) return; for (const word of ['texImage2D', 'texSubImage2D']) { const real = proto[word]; if (!real) continue; proto[word] = function (...a) { try { for (const x of a) { if (x !== null && typeof x === 'object' && x.width > 0 && x.height > 0) { const k = x.width + 'x' + x.height; sends[k] = (sends[k] ?? 0) + 1; } if (typeof ImageBitmap !== 'undefined' && x instanceof ImageBitmap && !seen.has(x)) { seen.add(x); refs.push({ ref: new WeakRef(x), key: x.width + 'x' + x.height, kind: mine.has(x) ? 'page' : 'worker' }); } } } catch (e) { /* the count never breaks the page */ } return real.apply(this, a); }; } };
  hook(typeof WebGL2RenderingContext !== 'undefined' ? WebGL2RenderingContext.prototype : null);
  hook(typeof WebGLRenderingContext !== 'undefined' ? WebGLRenderingContext.prototype : null);
})();`;
// The check's own (no number of the game): the bytes of a pixel, the rounds of the browser's collecting, and how
// often and how many pictures apart the player's picture is looked at until it stands still.
const PIXEL_BYTES = 4;
const COLLECTINGS = 3;
// How long the third page waits for the land's sheets to be on the card again after the return: they may be
// loaded again from their files and decoded, which is no work of one picture (a number of the check's own).
const LAND_AGAIN_MS = 60000;
const SETTLE_TRIES = 20;
const SETTLE_FRAMES = 10;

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

/**
 * The lines of the wait for a ride that goes (tests/doorways/ride-goes.mjs), for one part: a NOTE of each Pause
 * the page laid by itself, then the judged line: the ride goes, or by name why not. True where it went.
 */
const wentWords = (part, went, then) => {
  if (went.pauses.length > 0) note(`${part}: ${selfPauseWords(went.pauses, STALL_S)}${went.goes ? `. Each was taken down by ${RESUME} and the ride waited for again` : ''}`);
  const asked = `${GOES_PICTURES} pictures of the browser each with a higher tick than the one before and ${went.goes ? went.tick - went.from : 'a second of the rules,'} ticks past the first seen`;
  if (went.goes) say(true, `${part}: the ride goes before ${then}: ${asked} (tick ${went.from} to ${went.tick} over ${went.pictures} pictures, ${went.rises} of them risen; ${went.pauses.length} Pauses of the page's own laying on the way), and ${then} is made in the same call of the page, no picture between`);
  else if (went.why === 'paused') say(false, `${part}: NO RIDE GOES ON THIS MACHINE NOW, so ${then} is not made and the part's other lines are not judged: the page paused the ride itself ${went.pauses.length} times, more than the ${GOES_TRIES} the check takes down and waits past (the NOTE above names each). No failed pause of the player and no fault of the lost context: run the check again alone`);
  else say(false, `${part}: NO RIDE GOES, so ${then} is not made and the part's other lines are not judged: ${went.why === 'no run' ? 'the page holds no run' : `under the check's own patience of ${RIDE_GOES_MS} ms the ride did not show ${asked}`} (${went.pictures} pictures waited, the tick at ${went.tick}, ${went.rises} risen, ${went.pauses.length} Pauses of the page's own laying)`);
  return went.goes === true;
};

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
  const p0 = begun.fault ? null : await told();
  const stood = begun.fault ? '' : begun.run
    ? `the run stood ${begun.atOnce ? 'in the press\'s own call' : `${begun.waited} pictures of the browser after the press`}, waited for under the check's own patience of ${RUN_STANDS_MS} ms`
    : `THE RUN NEVER STOOD: ${begun.waited} pictures of the browser and ${RUN_STANDS_MS} ms after the press on menu.title.ride the page holds no run`;
  say(!begun.fault && begun.run === true && p0.drive === 'clock', `played: a run rides by the clock; ${stood} (${JSON.stringify(begun.fault ?? p0)})`);
  // THE RIDE GOES, and the loss is made in the same call of the page, with no picture between: what stands
  // before the loss is a live ride, read there (`before`). The page's own listeners have run when `held` is
  // read: from here on nothing may step.
  const goes = rideGoesScript({ resume: RESUME, need: GOES_PICTURES, past: STEPS, tries: GOES_TRIES, patienceMs: RIDE_GOES_MS });
  const lose = async () => {
    const canvas = document.getElementById('stage');
    const gl = canvas.getContext('webgl2');
    const ext = gl?.getExtension('WEBGL_lose_context');
    if (!ext) return { fault: 'The browser gives no WEBGL_lose_context.' };
    const before = { screen: window.game.screen().id, paused: window.game.state()?.run.pause !== null };
    window.__lostProof = { ext, answered: null };
    const told = new Promise((done) => canvas.addEventListener('webglcontextlost', (e) => setTimeout(() => { window.__lostProof.answered = e.defaultPrevented; done(); }, 0), { once: true }));
    ext.loseContext();
    await told;
    const g = window.game;
    const r = g.replay();
    return { before, lost: gl.isContextLost(), answered: window.__lostProof.answered, held: { hash: g.stateHash(), screen: g.screen().id, steps: r ? r.steps : null, inputs: r ? r.inputs.length : null, last: r && r.inputs.length ? r.inputs[r.inputs.length - 1].type : null } };
  };
  const goneLive = begun.fault || !begun.run ? { went: { goes: false, why: 'no run', pauses: [], pictures: 0, rises: 0, tick: null } } : await page.evaluate(`(async () => { const went = await ${goes}; if (!went.goes) return { went }; return { went, ...(await (${lose.toString()})()) }; })()`);
  // The part's other lines are judged only where a ride went (the block's name is the part's).
  played: {
  if (!wentWords('played', goneLive.went, 'the loss')) break played;
  const held = goneLive.held ?? { steps: null, inputs: null, hash: null, screen: null, last: null };
  const before = goneLive.before ?? { screen: null, paused: null };
  say(!goneLive.fault && goneLive.lost === true && goneLive.answered === true, `played: the context is lost in the middle of the run and the page answers it (${JSON.stringify({ lost: goneLive.lost, answered: goneLive.answered, fault: goneLive.fault })})`);
  say(held.screen !== null && !RIDE.includes(held.screen) && RIDE.includes(before.screen) && before.paused === false, `played: at the loss the game pauses: before it, in the same call, the screen was ${before.screen}, the live ride's, with ${before.paused === false ? 'no Pause standing' : 'A PAUSE STANDING'}; at the loss the screen is ${held.screen}, none of the live ride's (${RIDE.join(', ')}); the rules' last input is \`${held.last}\`, at step ${held.steps}`);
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
  }
  await context.close();

  // THE LAND COMES BACK (the lead's ruling of Dec 6, 2026, 9:00 PM MT on the bitmaps beside the card: "each
  // sheet closed once it is on the card and at part, and the forced-loss test must still pass with the pictures
  // loaded again from their files"; the sheets builder's ask of 9:52 PM MT: "not one flat colour passes with the
  // floor alone or with the kit alone, so it does not hold that the land's sheets came back"). A third page, the
  // played game again, PAUSED BY THE PLAYER BEFORE THE LOSS, so that the same pause stands before the loss and
  // after the return and its two pictures can be held against each other. The proof holds when: after the
  // return and before any press every sheet the card held at the pause is on the card again, sent anew at its
  // own size (a picture standing in for a closed one is not its size); the picture the player sees is the
  // picture of the pause before the loss, byte for byte; and after the fresh press no sheet's bitmap that was
  // sent to the card is alive and not closed (a sheet sent a second time is closed a second time).
  // The sheets are told by the ledger's rows (every land's group and the common sheet: SHEETS above); the card's
  // textures by the ledger's own count (TALLY_SCRIPT); the bitmaps by SENT_SCRIPT, after the browser's own
  // collecting. The waits are pictures of the browser under the check's own patience, no time of the game.
  pausedPart: {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    await context.addInitScript(TALLY_SCRIPT);
    await context.addInitScript(SENT_SCRIPT);
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    await page.goto(site.url);
    const cdp = await context.newCDPSession(page);
    await cdp.send('HeapProfiler.enable').catch(() => undefined);
    const frames = (n) => page.evaluate((count) => new Promise((done) => {
      let left = count;
      const next = () => { left -= 1; if (left <= 0) done(); else requestAnimationFrame(next); };
      requestAnimationFrame(next);
    }), n);
    const told = () => page.evaluate(() => { const g = window.game; const r = g.replay(); return { hash: g.stateHash(), screen: g.screen().id, steps: r ? r.steps : null, inputs: r ? r.inputs.length : null, last: r && r.inputs.length ? r.inputs[r.inputs.length - 1].type : null, tick: g.state()?.clock.tick ?? null }; });
    // The sheets on the card: of each size a sheet of the ledger has, how many textures the card holds; the count of all it has made; and the pictures sent to it so far, by size.
    const card = () => page.evaluate((sizes) => { const m = window.__pictureMemory; return { made: m.made, held: Object.fromEntries(sizes.map((k) => [k, m.held[k] ?? 0]).filter(([, n]) => n > 0)), sends: { ...window.__sent.sends } }; }, SHEET_SIZES);
    // The picture the player sees, taken until two in a row are the same picture (a screen that rises has risen).
    const settled = async () => {
      let last = await page.screenshot({ type: 'png' });
      for (let i = 0; i < SETTLE_TRIES; i += 1) {
        await frames(SETTLE_FRAMES);
        const next = await page.screenshot({ type: 'png' });
        if (sha(next) === sha(last)) return { picture: next, tries: i + 1, still: true };
        last = next;
      }
      return { picture: last, tries: SETTLE_TRIES, still: false };
    };
    // The bitmaps sent to the card that are alive and not closed, after the browser's own collecting: the sheets'
    // (not of the page's own making), by size and bytes; and those of the page's own making that have a sheet's size.
    const bitmaps = async () => {
      for (let i = 0; i < COLLECTINGS; i += 1) await cdp.send('HeapProfiler.collectGarbage').catch(() => undefined);
      const open = await page.evaluate(() => window.__sent.count());
      const of = (kind) => Object.entries(open.by).filter(([k]) => k.startsWith(kind + ' ')).map(([k, n]) => { const key = k.split(' ')[1]; const [w, h] = key.split('x').map(Number); return { key, n, bytes: w * h * PIXEL_BYTES * n }; }).sort((x, y) => y.bytes - x.bytes);
      const sum = (list) => list.reduce((t, e) => ({ n: t.n + e.n, bytes: t.bytes + e.bytes }), { n: 0, bytes: 0 });
      const sheets = of('worker');
      const pages = of('page').filter((e) => SHEET_SIZES.includes(e.key));
      return { ever: open.ever, sheets, sheetsSum: sum(sheets), pages, pagesSum: sum(pages) };
    };
    const begun = await page.evaluate(async (patienceMs) => {
      try { await window.showcase.ready; } catch (e) { return { fault: String(e.message ?? e) }; }
      const g = window.game;
      g.openScreen('title', 'first_ride');
      g.pressControl('menu.title.ride');
      let late = false;
      const limit = setTimeout(() => { late = true; }, patienceMs);
      while (g.state() === null && !late) await new Promise((done) => requestAnimationFrame(done));
      clearTimeout(limit);
      return { run: g.state() !== null };
    }, RUN_STANDS_MS);
    // THE RIDE GOES, and the player's press on `pause` is made in the same call of the page, with no picture
    // between: a Pause that stands after it is the player's, not one the page laid by itself before the press.
    const goes = rideGoesScript({ resume: RESUME, need: GOES_PICTURES, past: STEPS, tries: GOES_TRIES, patienceMs: RIDE_GOES_MS });
    const paused = begun.fault || !begun.run ? { went: { goes: false, why: 'no run', pauses: [], pictures: 0, rises: 0, tick: null }, taken: false, fault: begun.fault } : await page.evaluate(`(async () => { const went = await ${goes}; if (!went.goes) return { went, taken: false }; try { return { went, taken: window.game.pressControl(${JSON.stringify(PAUSE)}) }; } catch (e) { return { went, taken: false, fault: String(e.message ?? e) }; } })()`);
    // The part's other lines are judged only where a ride went.
    if (!wentWords('paused', paused.went, `the player's press on ${PAUSE}`)) { await context.close(); break pausedPart; }
    const before = await settled();
    const heldBefore = await told();
    const cardBefore = await card();
    const sheetsBefore = Object.values(cardBefore.held).reduce((n, k) => n + k, 0);
    const openBefore = await bitmaps();
    say(!begun.fault && begun.run === true && paused.taken === true && !RIDE.includes(heldBefore.screen) && before.still && sheetsBefore > 0, `paused: a run rides by the clock and the player pauses it (${PAUSE}, ${paused.taken ? 'taken' : 'not taken'}${paused.fault ? ', ' + paused.fault : ''}): the screen is ${heldBefore.screen} at step ${heldBefore.steps}, its picture stands still (${before.tries} looks), and the card holds ${sheetsBefore} textures of the sizes of the ledger's sheets (${JSON.stringify(cardBefore.held)})${begun.fault ? ': ' + begun.fault : ''}`);
    if (stills) { mkdirSync(at('out', 'work', 'lost-context'), { recursive: true }); writeFileSync(at('out', 'work', 'lost-context', 'paused-before-the-loss.png'), before.picture); }
    const gone = await page.evaluate(async () => {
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
    // The page's own listeners have run: what the rules hold at the loss (the page keeps the ride as for a page out of sight, one input of the rules).
    const heldGone = await told();
    await frames(STEPS);
    const cardGone = await card();
    const back = await page.evaluate(async (patienceMs) => {
      const canvas = document.getElementById('stage');
      const told = new Promise((done) => { canvas.addEventListener('webglcontextrestored', () => done(true), { once: true }); setTimeout(() => done(false), patienceMs); });
      try { window.__lostProof.ext.restoreContext(); } catch (e) { return { fault: String(e.message ?? e) }; }
      return { restored: await told, lost: canvas.getContext('webgl2')?.isContextLost() ?? null };
    }, PATIENCE_MS);
    say(!gone.fault && gone.lost === true && gone.answered === true && !back.fault && back.restored === true && back.lost === false, `paused: the context is lost under the pause, the page answers it, and the context comes back (${JSON.stringify({ gone, back })})`);
    // THE CARD HOLDS THE LAND AGAIN: waited for by the browser's pictures (the sheets may be loaded again from
    // their files, which is no work of one picture), under the check's own patience; then held.
    const again = await page.evaluate(async ({ was, patienceMs }) => {
      const sends = window.__sent.sends;
      // Sent anew: the pictures of a size sent to the card since the context went (the lost card's textures are never given back by a call, so the card's own count of a size cannot tell an old one from a new one).
      const anew = () => Object.fromEntries(Object.keys(was.held).map((k) => [k, (sends[k] ?? 0) - (was.sends[k] ?? 0)]));
      const whole = () => { const now = anew(); return Object.entries(was.held).every(([k, n]) => now[k] >= n); };
      let late = false; let waited = 0;
      const limit = setTimeout(() => { late = true; }, patienceMs);
      while (!whole() && !late) { await new Promise((done) => requestAnimationFrame(done)); waited += 1; }
      clearTimeout(limit);
      return { whole: whole(), waited, anew: anew(), made: window.__pictureMemory.made };
    }, { was: { held: cardBefore.held, sends: cardGone.sends }, patienceMs: LAND_AGAIN_MS });
    const lacking = Object.entries(cardBefore.held).filter(([k, n]) => again.anew[k] < n).map(([k, n]) => `${SHEET_NAMES[k]} (${k}): ${again.anew[k]} of ${n}`);
    say(again.whole === true, `paused: THE CARD HOLDS THE LAND AGAIN after the return, before any press: of the ${sheetsBefore} textures of the sheets' sizes the card held at the pause, ${sheetsBefore - lacking.length} are sent anew at their own size (${again.waited} pictures of the browser waited under the check's own patience of ${LAND_AGAIN_MS} ms, ${again.made - cardGone.made} textures made since the loss)${lacking.length ? '; NOT SENT AGAIN: ' + lacking.join('; ') : ''}`);
    const after = await settled();
    const heldAfter = await told();
    if (stills) writeFileSync(at('out', 'work', 'lost-context', 'paused-after-the-return.png'), after.picture);
    say(faults.length === 0 && heldAfter.steps === heldGone.steps && heldAfter.inputs === heldGone.inputs && heldAfter.hash === heldGone.hash && heldAfter.screen === heldBefore.screen && heldAfter.tick === heldBefore.tick, `paused: nothing stepped and the ride's clock stood: since the loss the steps stand at ${heldGone.steps} (${heldAfter.steps}), the inputs at ${heldGone.inputs} (${heldAfter.inputs}, the last \`${heldGone.last}\`), the hash at ${heldGone.hash} (${heldAfter.hash}); the screen is ${heldAfter.screen} as at the pause, and the ride's clock stands where the player paused it (tick ${heldBefore.tick}, ${heldAfter.tick}; the rules' steps at the pause ${heldBefore.steps})${faults.length ? ': ' + faults.join(' | ').slice(0, 300) : ''}`);
    const apart = sha(after.picture) === sha(before.picture) ? 0 : await page.evaluate(async ([a, b]) => {
      const read = async (url) => { const img = new Image(); img.src = url; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
      const [p, q] = [await read(a), await read(b)];
      if (p.length !== q.length) return -1;
      let n = 0;
      for (let i = 0; i < p.length; i += 4) if (p[i] !== q[i] || p[i + 1] !== q[i + 1] || p[i + 2] !== q[i + 2] || p[i + 3] !== q[i + 3]) n += 1;
      return n;
    }, [before.picture, after.picture].map((b) => `data:image/png;base64,${b.toString('base64')}`));
    say(after.still && apart === 0, `paused: the pictures load again: what the player sees after the return, before any press, is the picture of the same pause before the loss, byte for byte (sha256 ${sha(before.picture).slice(0, 12)} and ${sha(after.picture).slice(0, 12)}; ${apart} pixels apart; the picture stood still after ${after.tries} looks)`);
    // One fresh press, the run rides on, and the sheets sent a second time are closed a second time.
    const fresh = await page.evaluate((resume) => { try { return { taken: window.game.pressControl(resume) }; } catch (e) { return { taken: false, fault: String(e.message ?? e) }; } }, RESUME);
    await frames(STEPS);
    const rides = await told();
    const openAfter = await bitmaps();
    const named = (list) => list.map((e) => `${SHEET_NAMES[e.key] ?? e.key} x${e.n} ${e.bytes} B`).join(', ');
    say(fresh.taken === true && rides.steps !== null && rides.steps > heldGone.steps + 1 && rides.tick > heldBefore.tick && openAfter.sheetsSum.n === 0 && openAfter.pagesSum.n <= openBefore.pagesSum.n, `paused: after one fresh press (${RESUME}, ${fresh.taken ? 'taken' : 'not taken'}) the run rides on (tick ${heldBefore.tick} to ${rides.tick}) and no sheet's bitmap that was sent to the card is alive and not closed: ${openAfter.sheetsSum.n} are, ${openAfter.sheetsSum.bytes} B (at the pause before the loss ${openBefore.sheetsSum.n}, ${openBefore.sheetsSum.bytes} B; ${openAfter.ever} bitmaps ever sent); and of the page's own making, of a sheet's size, no more are than at the pause (${openAfter.pagesSum.n}, ${openAfter.pagesSum.bytes} B; at the pause ${openBefore.pagesSum.n}, ${openBefore.pagesSum.bytes} B)${openAfter.sheetsSum.n ? ': ' + named(openAfter.sheets) : ''}${fresh.taken === true && !RIDE.includes(rides.screen) ? `; AFTER THE FRESH PRESS A PAUSE STANDS AGAIN (screen ${rides.screen}, the rules' last input \`${rides.last}\`): where that input is the page's own \`focusLost\` the page paused the ride itself by its rule of the stalled picture (${STALL_S} s), which is no fault of the land's return: run the check again alone` : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(`lost-context: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
