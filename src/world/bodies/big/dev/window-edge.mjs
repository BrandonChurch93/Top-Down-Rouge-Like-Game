// WHERE A BIG BODY'S FEET STAND AGAINST THE WINDOW'S EDGES THROUGH ITS WHOLE FIGHT, read from the rules alone: no
// browser, no picture, nothing of the scene.
//   node src/world/bodies/big/dev/window-edge.mjs --replay <a replay under replays/ or a ride's file> --window <name>
//        [--fight <n>] [--parts <n>:<a part folder of assets-src>[,<n>:<folder>...]] [--steps <step>[,<step>...]]
//   node src/world/bodies/big/dev/window-edge.mjs --stale
//        no ride is played: of every reading kept beside a body that is of a ride under replays/, whether the stored
//        file is still that ride (`same`), was stored anew on another data set (`moved`: the reading is to be made
//        anew by its own line, on a tree that holds the new ride), or is `wrong` (./stored-ride.mjs). Exit 1 where
//        one is not `same`. Run before a hand-in of this folder's owner.
//
// WHY (Dec 10, 2026): on an own ride of the upright phone's shape the Skull-Banner Warchief came in at the window's
// very edge, and the Siege-Breaker Ogre walked out of the window through most of his entry and the first part of
// his first tell (stills of still.mjs, FIRST-LEVEL-PLAY r2). A still says one step; this says every step.
//
// WHAT IS READ: the ride is played again through the rules (tools/lib/replay-run.mjs, openRules; the sim's own
// createSim and step), and at every step a fight stands with a living body: the rules' view (its middle and its
// width and height in L: src/sim, state.view) and the body's place (its feet, state.enemies). The window named
// (config/showcase.json, windows) gives the pixels: px a L is the window's width over the view's width, step by step
// (the camera's own zoom is in the view). A ride is of ONE window's shape: where the view's shape is not the
// window's the tool says so and ends 1 (a ride of the wide window read against the phone would be the lead's
// forbidden cut, Dec 3, 2026, 5:21 PM MT).
//
// WHAT IS SAID, for each fight (or the one of --fight): its stretches (the fight's word of the rules and its card,
// as the dev page says them: dev.ts, own), each with its steps, the steps the FEET ARE OUTSIDE the window, and the
// least distance of the feet from the nearest edge, in px and in L, with the edge and the step. A negative distance
// is outside. STEPS are steps of the ride: a step the rules' clock is held (a hand is open) counts, as it is drawn.
// THE FEET, NOT THE BODY: a body is painted wider and taller than its feet; one with its feet a little inside is
// partly outside. This tool types no size of a painting. Where the fight keeps a ring, each least distance says
// also how far the feet stood from the ring's middle and how far the window's middle (the camera) stood from it.
//
// --parts: the reading of each fight named is also written into its part folder's proof/window-edge.json under the
// window's name (the other windows' readings there are kept), with the ride's sha256, the data set the ride was
// made on (its own `dataHash`: `replayDataHash`) and the line that makes it again. One ride is played once for all its fights.
// --steps: the feet's distance from the nearest edge is also said at each step named (a still's own step, to hold
// a still against the rules).
// A RIDE THAT DOES NOT PLAY AGAIN EQUAL IS REFUSED (exit 1, nothing written): the rules' own refusal first (a ride
// of another format or of other data: sim.refuseReplay), then every checkpoint of the ride and its end against the
// play (tools/lib/replay-run.mjs, comparePlay). WHY: Dec 11, 2026: two own rides of Dec 9, recorded under an older
// data hash, were read by this tool as it first stood; played on this tree they stopped far short of their own end,
// and what the tool said of them (one held a single fight, one lacked its last) was of no ride anyone rode. I had
// mailed it as measured. A reading is of a ride only where the ride is played whole and equal.
// Reads no clock and no random number; no number of the game is typed.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { at } from '../../../../../tools/lib.mjs';
import { comparePlay, differenceWords, openRules } from '../../../../../tools/lib/replay-run.mjs';
import { storedRideSays } from './stored-ride.mjs';

const a = {};
for (let i = 2; i < process.argv.length; i++) if (process.argv[i].startsWith('--')) { a[process.argv[i].slice(2)] = process.argv[i + 1]; i++; }
if (process.argv.includes('--stale')) {
  // every reading kept beside a body that names a ride under replays/, against the stored file as it stands
  let told = 0, off = 0;
  for (const part of readdirSync(at('assets-src')).sort()) {
    const path = `assets-src/${part}/proof/window-edge.json`;
    if (!existsSync(at(path))) continue;
    for (const [name, r] of Object.entries(JSON.parse(readFileSync(at(path), 'utf8')).windows ?? {})) {
      if (typeof r.replay !== 'string' || !r.replay.startsWith('replays/')) continue;
      const says = existsSync(at(r.replay)) ? storedRideSays(r, readFileSync(at(r.replay), 'utf8')) : { how: 'wrong', why: 'no such file is stored' };
      told += 1;
      if (says.how !== 'same') off += 1;
      console.log(`window edge: ${part} ${name}, ${r.replay}: ${says.how.toUpperCase()}: ${says.why}${says.how === 'moved' ? `. Make it anew: ${r.again}` : ''}`);
    }
  }
  console.log(`window edge: ${told} readings of a stored ride, ${off} not of the ride as it stands`);
  process.exit(off > 0 ? 1 : 0);
}
if (typeof a.replay !== 'string' || typeof a.window !== 'string') { console.error('window edge: --replay <file> --window <name> are needed'); process.exit(1); }
const FILE = a.replay.endsWith('.json') ? a.replay : `replays/${a.replay}.json`;
const windows = JSON.parse(readFileSync(at('config/showcase.json'), 'utf8')).windows;
const WIN = windows[a.window];
if (!WIN) { console.error(`window edge: config/showcase.json names no window \`${a.window}\` (it names ${Object.keys(windows).join(', ')})`); process.exit(1); }
const ONLY = a.fight === undefined ? null : Number(a.fight);
const PARTS = new Map(typeof a.parts === 'string' ? a.parts.split(',').map((x) => [Number(x.slice(0, x.indexOf(':'))), x.slice(x.indexOf(':') + 1)]) : []);
for (const [n, part] of PARTS) if (!Number.isInteger(n) || !existsSync(at(`assets-src/${part}`))) { console.error(`window edge: --parts: \`${n}:${part}\` names no fight's number with a part folder of assets-src`); process.exit(1); }
const STEPS = new Set(typeof a.steps === 'string' ? a.steps.split(',').map(Number) : []);
const atSteps = [];
/** How far the view's shape may be off the window's and still be called that window's (a share; the tool's, not the game's). */
const SHAPE_SLACK = 1 / 1000;
/** A length said to the hundredth. */
const R2 = (n) => Math.round(n * 100) / 100;

const text = readFileSync(at(FILE), 'utf8');
const replay = JSON.parse(text);
const rules = await openRules();
const fights = [];
let wrongShape = null;
let unequal = null;
try {
  const { sim, data } = rules;
  sim.refuseReplay(replay, data);
  const by = new Map();
  for (const i of replay.inputs) { if (!by.has(i.tick)) by.set(i.tick, []); by.get(i.tick).push(i); }
  const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit });
  let cur = null;
  for (let s = 1; s <= replay.steps; s++) {
    run.step(by.get(s - 1) ?? []);
    const st = run.state, f = st.boss ?? null;
    if (!f) { cur = null; continue; }
    const e = st.enemies.find((x) => x.id === f.enemyId) ?? null;
    if (!e) continue;
    const v = st.view;
    if (Math.abs((v.w / v.h) / (WIN.width / WIN.height) - 1) > SHAPE_SLACK) { wrongShape = `step ${s}: the view is ${v.w} L by ${v.h} L, the window ${WIN.width} px by ${WIN.height} px`; break; }
    if (cur === null || cur.id !== f.enemyId) {
      cur = { id: f.enemyId, fight: f.fight ?? fights.length, look: e.body, card: f.card ?? null, ringL: f.ring ? f.ring.r : null, viewL: { w: v.w, h: v.h }, steps: 0, outside: 0, least: null, stretches: [] };
      fights.push(cur);
    }
    // the fight's word and its card, as the dev page says them (dev.ts, own)
    const o = f.own ?? {};
    const word = o.phase === 'role' ? (f.pose ?? '') : (o.phase ?? '');
    const card = o.phase === 'role' ? (e.act?.card ?? '') : (o.attack ?? '');
    const pxL = WIN.width / v.w;
    const left = (e.pos.x - (v.x - v.w / 2)) * pxL, top = (e.pos.y - (v.y - v.h / 2)) * pxL;
    const sides = [['left', left], ['right', WIN.width - left], ['top', top], ['bottom', WIN.height - top]];
    const [edge, px] = sides.reduce((m, x) => (x[1] < m[1] ? x : m));
    const here = { step: s, edge, px: Math.round(px), l: R2((px / pxL)) };
    // where the fight keeps a ring: how far the feet stand from the ring's middle, and how far the window's middle
    // (the camera) stands from it, in L: a body inside its ring and outside the window is the camera's distance
    if (f.ring) { here.feetFromRingL = R2(Math.hypot(e.pos.x - f.ring.x, e.pos.y - f.ring.y)); here.windowFromRingL = { x: R2(v.x - f.ring.x), y: R2(v.y - f.ring.y) }; }
    if (STEPS.has(s)) atSteps.push(`window edge: step ${s}: fight ${cur.fight}, ${`${word} ${card}`.trim()}: the feet ${here.px} px from the ${edge} edge${px < 0 ? ', OUTSIDE' : ''}`);
    let r = cur.stretches[cur.stretches.length - 1];
    if (!r || r.word !== word || r.card !== card) { r = { word, card, from: s, to: s, steps: 0, outside: 0, least: here }; cur.stretches.push(r); }
    r.to = s; r.steps++; cur.steps++;
    if (px < 0) { r.outside++; cur.outside++; }
    if (px < r.least.px) r.least = here;
    if (cur.least === null || px < cur.least.px) cur.least = here;
  }
  if (wrongShape === null) {
    const check = comparePlay({ checkpoints: run.state.log.checkpoints.map((c) => ({ ...c })), end: run.state.run.end === null ? null : { ...run.state.run.end } }, replay);
    if (!check.equal) unequal = differenceWords({ ...check, play: { end: run.state.run.end } }) || 'the play differs from the ride';
  }
} catch (e) {
  console.error(`window edge: ${FILE} is not played: ${e instanceof Error ? e.message : e}`);
  await rules.close?.();
  process.exit(1);
} finally { await rules.close?.(); }
if (unequal !== null) { console.error(`window edge: ${FILE} does not play again equal on this tree, and is not read: ${unequal}`); process.exit(1); }
if (wrongShape !== null) { console.error(`window edge: ${FILE} is not a ride of the window \`${a.window}\`'s shape: ${wrongShape}`); process.exit(1); }
const told = fights.filter((f) => ONLY === null || f.fight === ONLY);
if (told.length === 0) { console.error(`window edge: ${FILE} holds no fight${ONLY === null ? '' : ` ${ONLY}`} with a living body`); process.exit(1); }
const again = `node src/world/bodies/big/dev/window-edge.mjs --replay ${a.replay} --window ${a.window}${typeof a.parts === 'string' ? ` --parts ${a.parts}` : ''}`;
const sha256 = createHash('sha256').update(text).digest('hex');
console.log(`window edge: ${FILE} played again equal: ${replay.steps} steps, its ${replay.checkpoints.length} checkpoints and its end`);
for (const line of atSteps) console.log(line);
for (const f of told) {
  console.log(`window edge: ${a.window} (${WIN.width} px by ${WIN.height} px, the view ${Math.round(f.viewL.w * 100) / 100} L by ${Math.round(f.viewL.h * 100) / 100} L): fight ${f.fight}, ${f.look}: ${f.steps} steps with a living body, the feet OUTSIDE the window in ${f.outside}; least ${f.least.px} px (${f.least.l} L) from the ${f.least.edge} edge at step ${f.least.step}${f.ringL === null ? '' : `; the ring's radius ${f.ringL} L`}`);
  for (const r of f.stretches) console.log(`  ${r.from} to ${r.to}  ${`${r.word} ${r.card}`.trim().padEnd(34)} ${String(r.steps).padStart(5)} steps, outside ${String(r.outside).padStart(4)}, least ${String(r.least.px).padStart(6)} px from the ${r.least.edge} edge at step ${r.least.step}${r.least.feetFromRingL === undefined ? '' : `; feet ${r.least.feetFromRingL} L from the ring's middle, the window's middle ${r.least.windowFromRingL.x}, ${r.least.windowFromRingL.y} L from it`}`);
  if (PARTS.has(f.fight)) {
    const dir = `assets-src/${PARTS.get(f.fight)}/proof`;
    mkdirSync(at(dir), { recursive: true });
    const path = `${dir}/window-edge.json`;
    const kept = existsSync(at(path)) ? JSON.parse(readFileSync(at(path), 'utf8')) : { what: 'Where the body\'s FEET stand against the window\'s edges through its whole fight, from the rules alone (src/world/bodies/big/dev/window-edge.mjs): px and L from the nearest edge, negative is outside. The feet, not the painted body.', windows: {} };
    kept.windows[a.window] = { replay: FILE, replaySha256: sha256, replayDataHash: replay.dataHash, playedEqual: { steps: replay.steps, checkpoints: replay.checkpoints.length }, again, window: { width: WIN.width, height: WIN.height }, look: f.look, card: f.card, fight: f.fight, ringL: f.ringL, viewL: f.viewL, steps: f.steps, outside: f.outside, least: f.least, stretches: f.stretches };
    writeFileSync(at(path), `${JSON.stringify(kept, null, 1)}\n`);
    console.log(`window edge: written ${path} (${a.window})`);
  }
}
