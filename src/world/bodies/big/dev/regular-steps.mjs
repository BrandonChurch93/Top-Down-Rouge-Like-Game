// A REGULAR'S CARD AT PLAY, STEP BY STEP: the game's own pixels of one enemy of a look through one play of its card
// (its tell, its strike, its recovery), cut from the dev page (dev/index.html: the game itself playing a ride, the
// packs entered), a picture every so many steps, with what the rules say of that enemy at each.
//   node src/world/bodies/big/dev/regular-steps.mjs --replay <ride file .json> --window wide --look enemy_la1_battering_rammer
//                                   no picture: every play of a card by an enemy of that look in the ride, by the rules
//                                   alone: its steps, whether its body came in its tougher form, where it stands in the window at its first and last step,
//                                   at which of its steps the rules show the body held in ice (Enemy.shown, `frozen`), and
//                                   whether the whole of it stands inside the window; and of a body's last play,
//                                   where the body does not live to the ride's end, its last living step
//   --nth 3                         the pictures of that play (its place in the list above, from 0)
//   --every 2                       a picture every second step (1 where none is given)
//   --lead 12 --tail 12             so many steps before its tell and after its recovery too (the walk in and out)
//   --after 70                      A BODY FELLED IN THE PLAY: so many steps after its last living step too (to the
//                                   ride's end at most). The rules hold no such enemy any more; what the game draws
//                                   there is the dead item the scene keeps of it, and the box stays round the place
//                                   of the floor where its feet last stood (the camera may move on). Such a picture's
//                                   record says `gone`. Refused where the body lives on after the last step shown.
//   --follow 300x260:150:200        each picture cut to a box of that size round the enemy's feet (its feet that far
//                                   from the box's left and top). Where none is given the box is ONE for the whole
//                                   play: the window's part that holds the enemy's whole path and --margin px round it
//                                   (160 where none is given), so the travel across the window is seen as a player sees it
//   --pack <folder>                 the folder of packs the page enters (out/work/giants/la6/pack where none is given);
//                                   none is made here
//   --out <folder>                  where the pictures and STEPS.json go (under out/; git ignores it)
// WHY (Dec 11, 2026): dev/still.mjs speaks of a fight's body or a named elite; the regular Battering Rammer, painted
// in this seat's folder and laid by the bodies builder's painter, had been read and tested and never SEEN at play
// (the report, Dec 9: "HOW HE IS DRAWN (READ, not measured in a ride)"). The lead's guard (Dec 10): no look that
// moves is listed on stills alone; a step by step sheet of the game's own motion goes with the head.
// What it is NOT: a claim about the built page (this is the dev page, served from the source); a reading of which
// key the painter laid (the page keeps no record of a regular's key: the pictures show it).
// A RIDE THAT DOES NOT PLAY AGAIN EQUAL IS REFUSED, as dev/window-edge.mjs refuses it (refuseReplay, comparePlay).
// Reads no clock and no random number; no number of the game is typed.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { at, ROOT } from '../../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../../tools/browser.mjs';
import { comparePlay, differenceWords, openRules } from '../../../../../tools/lib/replay-run.mjs';
import { standingPacks } from './standing.mjs';

const a = {};
for (let i = 2; i < process.argv.length; i++) if (process.argv[i].startsWith('--')) { a[process.argv[i].slice(2)] = process.argv[i + 1]; i++; }
const say = (m) => console.log(`regular steps: ${m}`);
const stop = (m) => { console.error(`regular steps: ${m}`); process.exit(1); };
if (typeof a.replay !== 'string' || !a.replay.endsWith('.json') || typeof a.window !== 'string' || typeof a.look !== 'string') stop('--replay <file .json> --window <name> --look <look id> are needed');
const windows = JSON.parse(readFileSync(at('config/showcase.json'), 'utf8')).windows;
const WIN = windows[a.window];
if (!WIN || typeof WIN !== 'object') stop(`config/showcase.json names no window \`${a.window}\``);
const NTH = a.nth === undefined ? null : Number(a.nth);
const EVERY = a.every === undefined ? 1 : Number(a.every);
const LEAD = a.lead === undefined ? 0 : Number(a.lead), TAIL = a.tail === undefined ? 0 : Number(a.tail);
const MARGIN = a.margin === undefined ? 160 : Number(a.margin);
const AFTER = a.after === undefined ? 0 : Number(a.after);
const FOLLOW = typeof a.follow === 'string' ? (([size, left, above]) => { const [w, h] = size.split('x').map(Number); return { w, h, left: Number(left), above: Number(above) }; })(a.follow.split(':')) : null;
if (!(EVERY >= 1) || !(LEAD >= 0) || !(TAIL >= 0) || !(AFTER >= 0) || (FOLLOW && !(FOLLOW.w > 0 && FOLLOW.h > 0))) stop('--every, --lead, --tail, --after take whole numbers; --follow takes WxH:left:above in px');
const PACK_DIR = typeof a.pack === 'string' ? a.pack : 'out/work/giants/la6/pack';
const OUT = typeof a.out === 'string' ? a.out : 'out/work/giants/regular-steps';
if (!OUT.startsWith('out/')) stop('--out is a folder under out/');
/** How far the view's shape may be off the window's and still be called that window's (a share; the tool's, not the game's). */
const SHAPE_SLACK = 1 / 1000;
/** The states of a card the rules say of an enemy, in their order (src/contracts/world.ts, `state`). */
const ORDER = ['tell', 'strike', 'recover'];

// THE RULES ALONE: the ride played whole, and of every enemy of the look, step by step, its state and its place
const text = readFileSync(at(a.replay), 'utf8');
const replay = JSON.parse(text);
const rules = await openRules();
/** id -> the steps it lives: { step, state, card, x, y } (x, y: px of the window from its left and top). */
const lives = new Map();
/** step -> the view of that step (L of the floor: its middle, its width and height), for a place of the floor after its body is gone (--after). */
const views = new Map();
let unequal = null, wrongShape = null;
try {
  const { sim, data } = rules;
  sim.refuseReplay(replay, data);
  const by = new Map();
  for (const i of replay.inputs) { if (!by.has(i.tick)) by.set(i.tick, []); by.get(i.tick).push(i); }
  const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit });
  for (let s = 1; s <= replay.steps; s++) {
    run.step(by.get(s - 1) ?? []);
    const st = run.state, v = st.view;
    if (AFTER > 0) views.set(s, { x: v.x, y: v.y, w: v.w, h: v.h });
    for (const e of st.enemies) {
      if (e.body !== a.look) continue;
      if (Math.abs((v.w / v.h) / (WIN.width / WIN.height) - 1) > SHAPE_SLACK) { wrongShape = `step ${s}: the view is ${v.w} L by ${v.h} L, the window ${WIN.width} px by ${WIN.height} px`; break; }
      const pxL = WIN.width / v.w;
      if (!lives.has(e.id)) lives.set(e.id, []);
      lives.get(e.id).push({ step: s, form: e.form ?? null, tougher: e.tougher === true, state: e.act?.state ?? null, card: e.act?.card ?? null, shown: Array.isArray(e.shown) ? [...e.shown] : [], at: { x: e.pos.x, y: e.pos.y }, x: (e.pos.x - (v.x - v.w / 2)) * pxL, y: (e.pos.y - (v.y - v.h / 2)) * pxL });
    }
    if (wrongShape !== null) break;
  }
  if (wrongShape === null) {
    const check = comparePlay({ checkpoints: run.state.log.checkpoints.map((c) => ({ ...c })), end: run.state.run.end === null ? null : { ...run.state.run.end } }, replay);
    if (!check.equal) unequal = differenceWords({ ...check, play: { end: run.state.run.end } }) || 'the play differs from the ride';
  }
} catch (e) {
  await rules.close?.();
  stop(`${a.replay} is not played: ${e instanceof Error ? e.message : e}`);
} finally { await rules.close?.(); }
if (wrongShape !== null) stop(`${a.replay} is not a ride of the window \`${a.window}\`'s shape: ${wrongShape}`);
if (unequal !== null) stop(`${a.replay} does not play again equal on this tree, and is not read: ${unequal}`);
say(`${a.replay} played again equal: ${replay.steps} steps, its ${replay.checkpoints.length} checkpoints and its end; ${lives.size} enemies of the look ${a.look} live in it`);

// THE PLAYS OF A CARD: of one enemy, steps one after another in which the rules say a state of a card, from a tell on
const plays = [];
for (const [id, steps] of lives) {
  let cur = null;
  for (let i = 0; i < steps.length; i++) {
    const p = steps[i], before = steps[i - 1];
    const goesOn = cur !== null && before && before.step === p.step - 1 && p.state !== null && ORDER.indexOf(p.state) >= ORDER.indexOf(before.state);
    if (!goesOn) cur = null;
    if (cur === null && p.state === ORDER[0]) { cur = { id, form: p.form, tougher: p.tougher, card: p.card, at: i, steps: [] }; plays.push(cur); }
    if (cur !== null) cur.steps.push(p);
  }
}
plays.sort((x, y) => x.steps[0].step - y.steps[0].step || x.id - y.id);
const inside = (p) => p.x >= 0 && p.y >= 0 && p.x <= WIN.width && p.y <= WIN.height;
const spans = (pl) => ORDER.map((w) => { const of = pl.steps.filter((p) => p.state === w); return of.length ? `${w} ${of[0].step} to ${of[of.length - 1].step} (${of.length})` : `${w} none`; }).join(', ');
const R = Math.round;
/** The steps of a play at which the rules show the body held in ice (src/sim/contract/types.ts, Enemy.shown, E14: `frozen`). */
const iced = (pl) => pl.steps.filter((p) => p.shown.includes('frozen'));
/** ... in words, where there is one: how many, the first and the last, and the states of the card they fall in. */
const icedWords = (pl) => { const of = iced(pl); return of.length ? `; SHOWN FROZEN at ${of.length} of its steps, ${of[0].step} to ${of[of.length - 1].step} (${ORDER.filter((w) => of.some((p) => p.state === w)).join(', ')})` : ''; };
/** The form in words: a regular that came in its tougher form says so (src/sim/contract/types.ts, Enemy.tougher). */
/**
 * A BODY FELLED: the last play of a body whose last living step lies before the ride's end says that step and how
 * many steps after the play it is, so that --tail and --after can reach its fall (the rules hold no word of a death
 * here: a body that leaves the ride's list otherwise would be said so too).
 */
const felledWords = (pl) => {
  const life = lives.get(pl.id), end = life[life.length - 1].step, last = pl.steps[pl.steps.length - 1].step;
  if (end >= replay.steps || life.some((p, i) => i > pl.at && p.state === ORDER[0] && p.step > last)) return '';
  return `; ITS LAST LIVING STEP IS ${end}${end === last ? ', the last of this play' : `, ${end - last} steps after this play`}`;
};
const formOf = (pl) => `${pl.form}${pl.tougher ? ', TOUGHER' : ''}`;
if (NTH === null) {
  say(`${plays.length} plays of a card by the look, ${plays.filter((pl) => pl.tougher).length} of them by a body that came in its tougher form, ${plays.filter((pl) => iced(pl).length > 0).length} with a step at which the rules show the body frozen; the feet inside the window at every step of ${plays.filter((pl) => pl.steps.every(inside)).length}`);
  plays.forEach((pl, n) => { const f = pl.steps[0], l = pl.steps[pl.steps.length - 1]; console.log(`  ${n}: enemy ${pl.id} (${formOf(pl)}) \`${pl.card}\`: ${spans(pl)}; from ${R(f.x)}, ${R(f.y)} to ${R(l.x)}, ${R(l.y)} px; ${pl.steps.every(inside) ? 'inside the window throughout' : `outside the window at ${pl.steps.filter((p) => !inside(p)).length} of its steps`}${icedWords(pl)}${felledWords(pl)}`); });
  process.exit(0);
}
const play = plays[NTH];
if (!play) stop(`the ride holds ${plays.length} plays of a card by the look, none numbered ${NTH}`);
if (!existsSync(at(`${PACK_DIR}/la1/pack.json`))) stop(`no pack stands in ${PACK_DIR}`);
const life = lives.get(play.id);
const living = [...life.slice(Math.max(0, play.at - LEAD), play.at), ...play.steps, ...life.slice(play.at + play.steps.length, play.at + play.steps.length + TAIL)];
// AFTER ITS LAST LIVING STEP (--after): the rules hold no such enemy; the place of the floor where it last stood, in each later step's view
const fell = life[life.length - 1];
if (AFTER > 0 && living[living.length - 1].step !== fell.step) stop(`--after: enemy ${play.id} lives on to step ${fell.step}, after the last step shown (${living[living.length - 1].step}); it is for a body felled in the play`);
const gone = [];
for (let s = fell.step + 1; AFTER > 0 && s <= Math.min(replay.steps, fell.step + AFTER); s++) {
  const v = views.get(s), pxL = WIN.width / v.w;
  gone.push({ step: s, form: fell.form, tougher: fell.tougher, state: null, card: null, shown: [], gone: true, x: (fell.at.x - (v.x - v.w / 2)) * pxL, y: (fell.at.y - (v.y - v.h / 2)) * pxL });
}
const shown = [...living, ...gone];
const taken = shown.filter((p, i) => i % EVERY === 0);
// the one box of the whole play: the window's part that holds the path and the margin round it, kept inside the window
const xs = shown.map((p) => p.x), ys = shown.map((p) => p.y);
const whole = FOLLOW ? null : (() => {
  const x0 = Math.max(0, R(Math.min(...xs) - MARGIN)), y0 = Math.max(0, R(Math.min(...ys) - MARGIN)), x1 = Math.min(WIN.width, R(Math.max(...xs) + MARGIN)), y1 = Math.min(WIN.height, R(Math.max(...ys) + MARGIN));
  return { x0, y0, w: x1 - x0, h: y1 - y0 };
})();
say(`play ${NTH}: enemy ${play.id} (${formOf(play)}) \`${play.card}\`: ${spans(play)}; ${taken.length} pictures of ${shown.length} steps, ${shown[0].step} to ${shown[shown.length - 1].step}${whole ? `; one box of ${whole.w} by ${whole.h} px, its corner at ${whole.x0}, ${whole.y0} of the window` : `; each cut ${FOLLOW.w} by ${FOLLOW.h} px round the feet`}`);

// THE PAGE: the game playing the ride, a picture at each step taken, cut in the page from the game's own pixels
const server = await createServer({
  configFile: at('vite.config.ts'), root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/big/dev/index.html'] },
  cacheDir: at(`${OUT}/.vite`),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: false });
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  const context = await browser.newContext({ viewport: { width: WIN.width, height: WIN.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const outside = [], errors = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${base}/src/world/bodies/big/dev/index.html`);
  await page.waitForFunction(() => Boolean(window.bigDev), null, { timeout: 120000 }).catch(() => { throw new Error(`the big bodies page did not start: ${errors.join(' | ') || 'no error was given'}`); });
  const loaded = await page.evaluate(([b, standing]) => window.bigDev.load(b, [], standing), [`/${PACK_DIR}/`, standingPacks(at(PACK_DIR))]);
  await page.evaluate(([f]) => window.showcase.loadReplay(f), [replay]);
  // the game as it is alone: the scene's own items, every body by the painter the game gives it
  await page.evaluate(([s]) => { window.bigDev.says('item'); window.showcase.toTick(s); }, [taken[0].step - 1]);
  const frames = [];
  let at0 = taken[0].step - 1;
  for (const p of taken) {
    const box = whole ? { x0: whole.x0, y0: whole.y0, w: whole.w, h: whole.h } : { x0: Math.max(0, Math.min(WIN.width - FOLLOW.w, R(p.x - FOLLOW.left))), y0: Math.max(0, Math.min(WIN.height - FOLLOW.h, R(p.y - FOLLOW.above))), w: FOLLOW.w, h: FOLLOW.h };
    const shot = await page.evaluate(async ([n, b]) => {
      window.showcase.advance(n);
      const im = new Image();
      im.src = await window.showcase.gamePng({ alpha: 1 });
      await im.decode();
      const c = document.createElement('canvas');
      c.width = b.w;
      c.height = b.h;
      c.getContext('2d').drawImage(im, -b.x0, -b.y0);
      return { url: c.toDataURL('image/png'), step: window.showcase.run().step };
    }, [p.step - at0, box]);
    at0 = p.step;
    if (shot.step !== p.step) throw new Error(`the page stands at step ${shot.step} where the rules' step ${p.step} was asked`);
    const name = `${String(p.step).padStart(6, '0')}.png`, bytes = pngBytes(shot.url);
    writeFileSync(at(`${OUT}/${name}`), bytes);
    frames.push({ file: name, sha256: createHash('sha256').update(bytes).digest('hex'), step: p.step, state: p.state, card: p.card, shown: p.shown, ...(p.gone ? { gone: true } : {}), feet: [R(p.x - box.x0), R(p.y - box.y0)], box: [box.x0, box.y0, box.w, box.h] });
  }
  if (errors.length) { failed = true; console.error(`regular steps: errors of the page: ${errors.join(' | ')}`); }
  if (outside.length) { failed = true; console.error(`regular steps: the page asked ${outside.length} addresses outside this machine`); }
  writeFileSync(at(`${OUT}/STEPS.json`), `${JSON.stringify({
    what: 'A regular\'s card at play, step by step: the dev page\'s own pixels (the game playing the ride, served from the source: NOT THE BUILD), cut in the page; the state of each step is the rules\' word of that enemy.',
    again: `node src/world/bodies/big/dev/regular-steps.mjs --replay ${a.replay} --window ${a.window} --look ${a.look} --nth ${NTH} --every ${EVERY} --lead ${LEAD} --tail ${TAIL}${AFTER > 0 ? ` --after ${AFTER}` : ''}${FOLLOW ? ` --follow ${a.follow}` : ` --margin ${MARGIN}`} --pack ${PACK_DIR} --out ${OUT}`,
    replay: { file: a.replay, sha256: createHash('sha256').update(text).digest('hex'), steps: replay.steps, playedAgainEqual: true },
    window: { name: a.window, width: WIN.width, height: WIN.height }, look: a.look, play: { nth: NTH, of: plays.length, enemy: play.id, form: play.form, tougher: play.tougher, card: play.card, spans: spans(play), shownFrozen: iced(play).map((p) => p.step), ...(AFTER > 0 ? { lastLivingStep: fell.step, felledShown: fell.shown } : {}) },
    every: EVERY, lead: LEAD, tail: TAIL, ...(AFTER > 0 ? { after: AFTER } : {}), browser: version, drawing, packs: loaded.entered, frames,
  }, null, 1)}\n`);
  say(`${frames.length} pictures in ${OUT}, with STEPS.json; packs entered ${loaded.entered.join(', ')}; ${version}, ${drawing}`);
  await context.close();
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
