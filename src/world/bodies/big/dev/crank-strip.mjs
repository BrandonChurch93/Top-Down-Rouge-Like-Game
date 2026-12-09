// THE QUARRELMASTER'S CRANK WIND IN A RIDE, TICK BY TICK (the lead's order of Dec 7, 2026, 6:53 AM MT: "A strip of
// one window at its ticks 0, 9, 16, 29, 36, 49 and 57, computer at true size, the game as it is beside the cure").
//   node src/world/bodies/big/dev/crank-strip.mjs --record LA1.4:none:20261202
//        a ride of this tree, recorded as dev/stun-strip.mjs records its own (recordRide and windowStart of
//        tools/lib/judged-ride.mjs: the level, the rider, the seed; the wide window's shape), played again equal from
//        its file and kept under --out (out/, never committed)
//   --replay <ride .json>    a ride made before, played again equal first; of another data set: NOT PLAYED
//   --ticks 0,9,16,29,36,49,57   the ticks of a window the table names a row for (these where none is given: the order's)
//   --window phoneUpright    the ride is recorded in that window of config/showcase.json, with that window's start
//                            (the wide window where none is named); the table says which
//   --out <dir>              where CRANK-STRIP.json is written
// The ride is played in the rules alone. On every step the rules' own word is read (src/sim/boss/marksman-la1.ts,
// `crankSpins(fight)`, `crankWindOwn(fight).left`): a window is a run of steps on which the crank spins. Of each
// window the table says its first step and tick, how many ticks it ran and whether whole (as many as the count it
// began with), the word of the fight on each tick, and what the body's own code shows at each tick with the count
// handed (`spin`) and without it (the game of today, whose scene says no count): the body's key, the handle's
// picture and whether the bow is the steep aim-down layer. The aim is the rules' (Enemy.act.dir) in the picture's
// own space for a body that looks the aim's way (../layered.ts, aimOf: the scene's facing with its dead zone is the
// scene's, so on a tick the aim is near straight up or down the picture may show the other layer: said, not hidden).
// THE MOMENT IS BUILT OF THE RULES' STATE, NO SCENE (as tests/world/bodies/big/crank-wind.test.ts builds it): the
// handle's picture and the count are what this table is for. THE BODY'S KEY IN IT IS NOT THE GAME'S WORD: MEASURED
// Dec 7, 2026 on the merge 955c5033 (level LA1.4, the rider with every upgrade, seed 20261202, the first window):
// in the rest this table names the walk's keys of the body where the dev page, told by the scene's own item
// (dev/still.mjs --after), names the rest's; and in the recovery the scene's clock stands one tick ahead of the
// count's, so the handle of the count is one tick behind the item's own there. The pictures of the game are the
// stills' (dev/crank-sheet.py), never this table's.
// No number of the game is typed here.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { at, config } from '../../../../../tools/lib.mjs';
import { checkFile, differenceWords, openRules } from '../../../../../tools/lib/replay-run.mjs';
import { recordRide, replayName, windowStart } from '../../../../../tools/lib/judged-ride.mjs';

const argv = process.argv.slice(2);
const all = (flag) => argv.flatMap((w, i) => (w === flag && argv[i + 1] !== undefined ? [argv[i + 1]] : []));
const REPLAYS = all('--replay');
const RECORD = all('--record');
const WINDOW = all('--window')[0] ?? 'wide';
const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: at('.'), encoding: 'utf8' }).stdout.trim();
const TICKS = (all('--ticks')[0] ?? '0,9,16,29,36,49,57').split(',').map(Number);
const OUT = all('--out')[0] ?? 'out/work/giants/crank';
if (REPLAYS.length + RECORD.length === 0 || !TICKS.every((t) => Number.isInteger(t) && t >= 0)) { console.error('crank strip: --record <level>:<rider>:<seed> | --replay <ride .json> [--ticks 0,9,...] [--window <name>] [--out <dir>]'); process.exit(1); }

const rules = await openRules();
let failed = false;
try {
  const { sim, data } = rules;
  const sign = await rules.load('src/sim/boss/marksman-la1.ts');
  const layered = await rules.load('src/world/bodies/big/layered.ts');
  const body = (await rules.load('src/world/bodies/big/quarrelmaster.ts')).quarrelmasterBody();
  const l = body.layers, margin = layered.aimMarginRad();
  const found = [];
  mkdirSync(at(OUT), { recursive: true });
  const io = { read: (file) => readFileSync(at(file), 'utf8'), has: (file) => existsSync(at(file)) };
  for (const word of RECORD) {
    const [level, rider, seedWord] = word.split(':'), seed = Number(seedWord);
    if (!level || !rider || !(Number.isInteger(seed) && seed >= 0)) { console.error(`crank strip: --record takes <level>:<rider>:<seed>, not "${word}"`); failed = true; continue; }
    const path = `${OUT}/${replayName(level, rider, seed, WINDOW)}`;
    const kept = existsSync(at(path)) ? JSON.parse(readFileSync(at(path), 'utf8')) : null;
    if (!(kept && kept.dataHash === data.hash && checkFile(rules, kept).equal)) {
      const replay = await recordRide(rules, io, { level, rider, seed, start: await windowStart(rules, config(), WINDOW), buildCommit: head });
      writeFileSync(at(path), JSON.stringify(replay));
      console.log(`crank strip: ${path}: recorded on ${head.slice(0, 8)}, ${replay.steps} steps`);
    }
    REPLAYS.push(path);
  }
  /** What the body's code shows for a moment: its key, the handle's picture, whether the bow is the aim-down layer. */
  const shown = (m, now, aim) => {
    const pose = layered.layeredPoseAt(body, m, now), laid = body.lay(pose, m, aim, now);
    if (!laid.bow) return { clip: pose.clip, key: laid.body, bow: null, down: false, turn: null };
    const bow = layered.bowAt(l, laid.bow.rad, laid.bow.turn, laid.bow.of);
    return { clip: pose.clip, key: laid.body, bow: bow.frame, down: bow.steep, turn: laid.bow.turn };
  };
  for (const path of REPLAYS) {
    if (!existsSync(at(path))) { console.error(`crank strip: ${path} is not there`); failed = true; continue; }
    const replay = JSON.parse(readFileSync(at(path), 'utf8'));
    if (replay.dataHash !== data.hash) { console.log(`crank strip: ${path}: of data ${String(replay.dataHash).slice(0, 8)}, this tree's is ${data.hash.slice(0, 8)}: NOT PLAYED`); continue; }
    const again = checkFile(rules, replay);
    if (!again.equal) { console.log(`crank strip: ${path}: does not play again equal on this tree (${differenceWords(again)}): NOT PLAYED`); continue; }
    const by = new Map();
    for (const i of replay.inputs) { if (!by.has(i.tick)) by.set(i.tick, []); by.get(i.tick).push(i); }
    const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit });
    const windows = [];
    let open = null, lastTick = -1;
    for (let s = 1; s <= replay.steps; s++) {
      run.step(by.get(s - 1) ?? []);
      const st = run.state, fight = st.boss ?? null;
      const e = fight ? st.enemies.find((x) => x.id === fight.enemyId) : undefined;
      const spins = !!(fight && e && e.body === body.id && fight.own?.[sign.CRANK_WIND_KEY] !== undefined && sign.crankSpins(fight));
      if (!spins) {
        if (open) { open.after = fight && e ? { step: s, tick: st.clock.tick, word: fight.pose ?? null, open: fight.open === true } : { step: s, tick: st.clock.tick, word: null }; open = null; }
        continue;
      }
      // a step on which the rules stand still (a panel is open) is no tick of the window
      if (st.clock.tick === lastTick) continue;
      lastTick = st.clock.tick;
      const left = sign.crankWindOwn(fight).left, act = e.act;
      if (open === null) { open = { from: s, tick: st.clock.tick, count: left, ran: 0, words: {}, rows: [], down: { told: 0, untold: 0 }, still: { told: 0, untold: 0 }, after: null }; windows.push(open); }
      const k = open.count - left;
      open.ran += 1;
      const word = fight.pose !== undefined && fight.pose !== '' ? fight.pose : act?.state;
      open.words[word] = (open.words[word] ?? 0) + 1;
      const dir = act?.dir ?? { x: 0, y: 0 }, angle = dir.x !== 0 || dir.y !== 0 ? Math.atan2(dir.y, dir.x) : 0;
      const facing = Math.cos(angle) < 0 ? -1 : 1, aim = layered.aimOf(angle, facing, margin);
      const m = { id: e.id, open: false, state: word, stateSince: act?.since, until: act?.until, card: act?.card, speed: Math.hypot(e.vel.x, e.vel.y) };
      const told = shown({ ...m, spin: left }, st.clock.tick, aim), untold = shown(m, st.clock.tick, aim);
      if (told.down) open.down.told += 1;
      if (untold.down) open.down.untold += 1;
      // the handle's picture is the one of the tick before (a tick it does not turn on)
      if (open.last) { if (told.bow === open.last.told) open.still.told += 1; if (untold.bow === open.last.untold) open.still.untold += 1; }
      open.last = { told: told.bow, untold: untold.bow };
      if (TICKS.includes(k)) open.rows.push({ at: k, step: s, tick: st.clock.tick, left, word, speed: m.speed, aimDeg: (aim * 180) / Math.PI, body: { x: e.pos.x, y: e.pos.y }, rider: { x: st.rider.pos.x, y: st.rider.pos.y }, view: { x: st.view.x, y: st.view.y, w: st.view.w, h: st.view.h }, told, untold });
    }
    for (const w of windows) { delete w.last; w.whole = w.ran === w.count; }
    console.log(`crank strip: ${path}: played again equal, ${replay.steps} steps, ${windows.length} window${windows.length === 1 ? '' : 's'} of the Crank Wind`);
    for (const w of windows) console.log(`  from step ${w.from} (tick ${w.tick}): ran ${w.ran} of ${w.count} ticks${w.whole ? ', WHOLE' : `, ended by ${w.after?.word ?? 'the fight\'s end'}`}; the fight's words ${Object.entries(w.words).map(([k, v]) => `${k} ${v}`).join(', ')}; aim-down layer on ${w.down.told} ticks; the handle's picture the same as the tick before on ${w.still.untold} ticks without the count, ${w.still.told} with it`);
    found.push({ replay: path, steps: replay.steps, seed: replay.seed, level: replay.start.level, dataHash: replay.dataHash, windows });
  }
  writeFileSync(at(OUT, 'CRANK-STRIP.json'), `${JSON.stringify({ tree: head, window: WINDOW, ticks: TICKS, part: body.part, rides: found }, null, 1)}\n`);
  console.log(`crank strip: ${OUT}/CRANK-STRIP.json written`);
} finally {
  await rules.close?.();
}
process.exit(failed ? 1 : 0);
