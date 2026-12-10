// THE OGRE'S WALL STUN IN THE GAME, STEP BY STEP (O1899; the lead's order of Dec 6, 2026, 11:45 PM MT: "one strip of
// the stun in the game, every sixth step from the wall to the stuns end").
//   node src/world/bodies/big/dev/stun-strip.mjs --replay <ride .json> [--replay ...]   says, for each ride, every span
//        of steps in which the rules hold the fight in the phase `wallStun` (state.boss.own), with the key the
//        body's code names at each step asked (ogre.ts; bigPoseAt of the phase and its end, as the scene's item says them)
//   --record LA1.1:none:0 [--record ...]   a ride of this tree first, recorded as window-moments.mjs records its own
//        (recordRide and windowStart of tools/lib/judged-ride.mjs: the level, the rider, the seed; the wide window's
//        shape), played again equal from its file and kept under --out; where the stored rides are of another data set
//   --every 6      the steps between two rows of the table (6 where none is given: the order's own); the stun's
//        last step is said beside them (`end`), and the steps each key holds (`keys`), counted step by step
//   --out <dir>    where STUN-STRIP.json is written (under out/, never committed): the ride, its span and the rows
// The stills are drawn of that table by tools/view.mjs, one a row (dev/stun-strip.py lays them). No number of the
// game is typed here: the phase's word is the rules' (src/sim/boss/index.ts, BossPhase), the steps are the ride's.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { at, config } from '../../../../../tools/lib.mjs';
import { checkFile, differenceWords, openRules } from '../../../../../tools/lib/replay-run.mjs';
import { recordRide, replayName, windowStart } from '../../../../../tools/lib/judged-ride.mjs';

const argv = process.argv.slice(2);
const all = (flag) => argv.flatMap((w, i) => (w === flag && argv[i + 1] !== undefined ? [argv[i + 1]] : []));
const REPLAYS = all('--replay');
const RECORD = all('--record');
const WINDOW = 'wide';
const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: at('.'), encoding: 'utf8' }).stdout.trim();
const EVERY = Number(all('--every')[0] ?? 6);
const OUT = all('--out')[0] ?? 'out/work/giants/stun';
const PHASE = 'wallStun';
if (REPLAYS.length + RECORD.length === 0 || !(Number.isInteger(EVERY) && EVERY > 0)) { console.error('stun strip: --replay <ride .json> [--every <steps>] [--out <dir>]'); process.exit(1); }

const rules = await openRules();
let failed = false;
try {
  const { sim, data } = rules;
  const big = await rules.load('src/world/bodies/big/big.ts');
  const ogre = (await rules.load('src/world/bodies/big/ogre.ts')).ogreBody();
  const found = [];
  mkdirSync(at(OUT), { recursive: true });
  const io = { read: (file) => readFileSync(at(file), 'utf8'), has: (file) => existsSync(at(file)) };
  for (const word of RECORD) {
    const [level, rider, seedWord] = word.split(':'), seed = Number(seedWord);
    if (!level || !rider || !(Number.isInteger(seed) && seed >= 0)) { console.error(`stun strip: --record takes <level>:<rider>:<seed>, not "${word}"`); failed = true; continue; }
    const path = `${OUT}/${replayName(level, rider, seed, WINDOW)}`;
    const kept = existsSync(at(path)) ? JSON.parse(readFileSync(at(path), 'utf8')) : null;
    if (!(kept && kept.dataHash === data.hash && checkFile(rules, kept).equal)) {
      const replay = await recordRide(rules, io, { level, rider, seed, start: await windowStart(rules, config(), WINDOW), buildCommit: head });
      writeFileSync(at(path), JSON.stringify(replay));
      console.log(`stun strip: ${path}: recorded on ${head.slice(0, 8)}, ${replay.steps} steps`);
    }
    REPLAYS.push(path);
  }
  for (const path of REPLAYS) {
    if (!existsSync(at(path))) { console.error(`stun strip: ${path} is not there`); failed = true; continue; }
    const replay = JSON.parse(readFileSync(at(path), 'utf8'));
    if (replay.dataHash !== data.hash) { console.log(`stun strip: ${path}: of data ${String(replay.dataHash).slice(0, 8)}, this tree's is ${data.hash.slice(0, 8)}: NOT PLAYED`); continue; }
    const again = checkFile(rules, replay);
    if (!again.equal) { console.log(`stun strip: ${path}: does not play again equal on this tree (${differenceWords(again)}): NOT PLAYED`); continue; }
    const by = new Map();
    for (const i of replay.inputs) { if (!by.has(i.tick)) by.set(i.tick, []); by.get(i.tick).push(i); }
    const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit });
    const spans = [];
    let span = null;
    for (let s = 1; s <= replay.steps; s++) {
      run.step(by.get(s - 1) ?? []);
      const st = run.state, own = st.boss?.own ?? null;
      const e = own && own.phase === PHASE ? st.enemies.find((x) => x.id === st.boss.enemyId) : undefined;
      if (e && e.body === ogre.id) {
        if (span === null) { span = { from: s, to: s, tick: st.clock.tick, until: own.until, rows: [], end: null, keys: {} }; spans.push(span); }
        span.to = s;
        const pose = big.bigPoseAt(ogre.clips, { id: e.id, open: true, state: own.phase, until: own.until }, st.clock.tick);
        const row = { step: s, tick: st.clock.tick, left: own.until - st.clock.tick, key: pose.frame, body: { x: e.pos.x, y: e.pos.y }, view: { x: st.view.x, y: st.view.y, w: st.view.w, h: st.view.h } };
        if ((s - span.from) % EVERY === 0) span.rows.push(row);
        span.end = row; // the stun's last step, whichever step of the count it falls on
        (span.keys[pose.frame] ??= []).push(s);
      } else span = null;
    }
    console.log(`stun strip: ${path}: played again equal, ${replay.steps} steps, ${spans.length} span${spans.length === 1 ? '' : 's'} of ${PHASE}${spans.map((p) => `; steps ${p.from} to ${p.to} (${p.to - p.from + 1} steps): ${p.rows.map((r) => r.key).join(' ')}; the last step ${p.end.key}; steps a key: ${Object.entries(p.keys).map(([k, v]) => `${k} ${v.length}`).join(', ')}`).join('')}`);
    for (const p of spans) p.keys = Object.fromEntries(Object.entries(p.keys).map(([k, v]) => [k, { from: v[0], to: v[v.length - 1], steps: v.length }]));
    found.push({ replay: path, steps: replay.steps, seed: replay.seed, level: replay.start.level, dataHash: replay.dataHash, spans });
  }
  writeFileSync(at(OUT, 'STUN-STRIP.json'), `${JSON.stringify({ tree: head, window: WINDOW, every: EVERY, phase: PHASE, part: ogre.part, rides: found }, null, 1)}\n`);
  console.log(`stun strip: ${OUT}/STUN-STRIP.json written`);
} finally {
  await rules.close?.();
}
process.exit(failed ? 1 : 0);
