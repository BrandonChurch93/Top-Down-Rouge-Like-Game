// A RIDE OF ANY LEVEL FOR THE BIG BODIES' DEV PAGE, and what the rules held of each fight in it (a dev tool of the
// giants' painter; no code of the game).
//
//   node src/world/bodies/big/dev/level-ride.mjs --level LA6.1 [--rider none] [--seed 20261202] [--window wide] [--out out/work/giants/rides]
//
// The dev page (still.mjs) plays a ride from a file. The stored rides (replays/) are of a few levels alone; a big
// body of another level, and a WORKING LOOK that the game's own door does not name (../working.ts), is seen at play
// on the page from a ride of its own level. This tool records that ride with the capture agent's own library,
// unedited (tools/lib/judged-ride.mjs, recordRide: a rider of bots/, no switch of a test), in the window named (a
// window of config/showcase.json: the rules' view has the window's shape), plays it again from its file and stops
// unless the two are equal. A ride already kept under the out folder that plays again equal on this tree is taken
// as it lies.
//
// Then it reads the rules alone, step by step, and says for each fight (State.boss) its body's look, its first and
// last step, and each stretch of one pose and one card with its steps: the words still.mjs's `--moment` takes.
//
// Written under out/ (git ignores it; NOT a stored ride, no file of replays/ or judged/ is written): the ride and
// FACTS-level-<name>.json. Reads no clock and no random number; no number of the game is typed.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { args, at, config } from '../../../../../tools/lib.mjs';
import { checkFile, differenceWords, openRules } from '../../../../../tools/lib/replay-run.mjs';
import { recordRide, replayName, windowStart } from '../../../../../tools/lib/judged-ride.mjs';

const a = args();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/giants/rides';
if (!OUT.startsWith('out/')) throw new Error('level-ride: --out is a folder under out/');
if (typeof a.level !== 'string') throw new Error('level-ride: --level names the level (LA6.1)');
const LEVEL = a.level;
const SEED = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const RIDER = typeof a.rider === 'string' ? a.rider : 'none';
const WINDOW = typeof a.window === 'string' ? a.window : 'wide';
const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: at('.'), encoding: 'utf8' }).trim();

mkdirSync(at(OUT), { recursive: true });
const rules = await openRules();
try {
  const { sim, data } = rules;
  const io = { read: (file) => readFileSync(at(file), 'utf8'), has: (file) => existsSync(at(file)) };
  const start = await windowStart(rules, config(), WINDOW);
  const name = replayName(LEVEL, RIDER, SEED, WINDOW);
  const path = `${OUT}/${name}`;
  const kept = existsSync(at(path)) ? JSON.parse(readFileSync(at(path), 'utf8')) : null;
  let replay, how;
  if (kept && kept.dataHash === data.hash && checkFile(rules, kept).equal) { replay = kept; how = 'the ride kept under out/, played again equal on this tree'; }
  else {
    replay = await recordRide(rules, io, { level: LEVEL, rider: RIDER, seed: SEED, start, buildCommit: head });
    const again = checkFile(rules, replay);
    if (!again.equal) throw new Error(`The ride does not play again from its file: ${differenceWords(again)}`);
    writeFileSync(at(path), JSON.stringify(replay));
    how = 'recorded now and played again equal';
  }
  console.log(`level ride: ${path}: ${how}; ${replay.steps} steps, end ${JSON.stringify(replay.end)}`);

  // the rules alone, step by step: each fight, and its stretches of one pose and one card
  const by = new Map();
  for (const i of replay.inputs) { if (!by.has(i.tick)) by.set(i.tick, []); by.get(i.tick).push(i); }
  const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit });
  const fights = [];
  let cur = null, last = null;
  for (let s = 1; s <= replay.steps; s++) {
    const sent = run.step(by.get(s - 1) ?? []).events;
    const st = run.state, f = st.boss ?? null;
    // a giant's fight may be gone from the state on the step its body is killed: the event is read against the last fight too
    for (const ev of sent) if (ev.type === 'enemyKilled' && last !== null && last.killed === null && ev.id === last.id) last.killed = { step: s, tick: st.clock.tick };
    if (f === null || f === undefined) { cur = null; continue; }
    const body = st.enemies.find((e) => e.id === f.enemyId) ?? null;
    if (cur === null || cur.id !== f.enemyId) { cur = { id: f.enemyId, look: body?.body ?? null, from: s, to: s, killed: null, stretches: [] }; fights.push(cur); }
    last = cur;
    cur.to = s;
    if (cur.look === null && body) cur.look = body.body;
    const pose = f.pose ?? null, card = body?.act?.card ?? null, before = cur.stretches[cur.stretches.length - 1];
    if (before && before.pose === pose && before.card === card) before.to = s; else cur.stretches.push({ pose, card, from: s, to: s });
  }
  const facts = { tree: head, level: LEVEL, rider: RIDER, seed: SEED, window: WINDOW, replay: path, how, steps: replay.steps, end: replay.end, fights };
  const factsPath = `${OUT}/FACTS-level-${name}`;
  writeFileSync(at(factsPath), JSON.stringify(facts) + '\n');
  if (fights.length === 0) console.log('level ride: NO FIGHT in this ride');
  fights.forEach((f, n) => {
    const words = new Map();
    for (const r of f.stretches) { const w = `${r.pose}${r.card === null ? '' : ` of "${r.card}"`}`; const o = words.get(w) ?? { times: 0, steps: 0 }; o.times += 1; o.steps += r.to - r.from + 1; words.set(w, o); }
    console.log(`level ride: fight ${n}: ${f.look ?? 'no body yet (the warning)'}, steps ${f.from} to ${f.to}, ${f.killed ? `killed at step ${f.killed.step}` : 'not killed in this ride'}`);
    for (const [w, o] of words) console.log(`level ride:   ${w}: ${o.times} times, ${o.steps} steps`);
  });
  console.log(`level ride: ${factsPath}`);
} finally {
  rules.close?.();
}
