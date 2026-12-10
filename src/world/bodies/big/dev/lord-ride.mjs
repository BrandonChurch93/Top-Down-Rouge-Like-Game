// A LORD'S DEATH AT PLAY, the ride and its steps (a dev tool of the giants' painter; no code of the game).
//
//   node src/world/bodies/big/dev/lord-ride.mjs [--level LA1.10] [--rider all] [--seed 20261202]
//
// It records a TEST RIDE of a lord's level in the wide window with the capture agent's own library, unedited
// (tools/lib/judged-ride.mjs, recordRide), with the knight KEPT ALIVE (RunStart.keptAlive, the contract's switch
// of a test: no player's ride holds it, and tools/lib/judged-ride.mjs refuses such a ride as a judged one), plays
// it again from its file and stops unless the two are equal. A ride already kept under out/ that plays again
// equal on this tree is taken as it lies. Then it reads, in the rules alone, step by step: what the fight says
// (stage, the lord's own step, his pose), where the lord and the knight stand, and the step the rules end him
// (`enemyKilled` of the fight's body).
//
// Written under out/work/giants/lord/ (not committed): the ride, and FACTS-ride.json (the tree, the ride's end,
// the first step of `dying`, the kill's step, and a row a step from LEAD steps before `dying` to the ride's end).
// The game's own frames of it are made by the capture agent's tool, unedited:
//   node tools/view.mjs --replay <the ride> --tick <FACTS.from> --window wide --interface off --clip <s> --fps <n> --keep-frames --out <dir>
// and lord-death-sheet.py lays the sheet. Reads no clock and no random number; no number of the game is typed.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { args, at, config } from '../../../../../tools/lib.mjs';
import { checkFile, differenceWords, openRules } from '../../../../../tools/lib/replay-run.mjs';
import { recordRide, replayName, windowStart } from '../../../../../tools/lib/judged-ride.mjs';

const a = args();
const OUT = 'out/work/giants/lord';
const SEED = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const LEVEL = typeof a.level === 'string' ? a.level : 'LA1.10';
const RIDER = typeof a.rider === 'string' ? a.rider : 'all';
const WINDOW = 'wide';
const LEAD = 13;   // steps shown before the death begins: a measure of this tool
const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: at('.'), encoding: 'utf8' }).trim();
const r3 = (n) => Math.round(n * 1000) / 1000;

mkdirSync(at(OUT), { recursive: true });
const rules = await openRules();
try {
  const { sim, data } = rules;
  const io = { read: (file) => readFileSync(at(file), 'utf8'), has: (file) => existsSync(at(file)) };
  const start = await windowStart(rules, config(), WINDOW);
  const path = `${OUT}/kept-alive-${replayName(LEVEL, RIDER, SEED, WINDOW)}`;
  const kept = existsSync(at(path)) ? JSON.parse(readFileSync(at(path), 'utf8')) : null;
  let replay, how;
  if (kept && kept.dataHash === data.hash && checkFile(rules, kept).equal) { replay = kept; how = 'the ride kept under out/, played again equal on this tree'; }
  else {
    replay = await recordRide(rules, io, { level: LEVEL, rider: RIDER, seed: SEED, start, buildCommit: head, keptAlive: true });
    const again = checkFile(rules, replay);
    if (!again.equal) throw new Error(`The ride does not play again from its file: ${differenceWords(again)}`);
    writeFileSync(at(path), JSON.stringify(replay));
    how = 'recorded now and played again equal';
  }
  if (replay.start.keptAlive !== true) throw new Error('The ride kept under out/ is not a test ride with the knight kept alive.');
  console.log(`ride: ${path}: ${how}; ${replay.steps} steps, end ${JSON.stringify(replay.end)}, the knight KEPT ALIVE (a test's switch)`);

  // the rules alone, step by step
  const by = new Map();
  for (const i of replay.inputs) { if (!by.has(i.tick)) by.set(i.tick, []); by.get(i.tick).push(i); }
  const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit });
  const all = [];
  let dying = null, kill = null, lord = null;
  for (let s = 1; s <= replay.steps; s++) {
    const sent = run.step(by.get(s - 1) ?? []).events;
    const st = run.state, f = st.boss ?? null;
    const own = f && typeof f.own?.step === 'string' ? f.own.step : null;
    if (own !== null) lord = f.enemyId;
    const body = lord === null ? null : st.enemies.find((e) => e.id === lord) ?? null;
    if (dying === null && own === 'dying') dying = { step: s, tick: st.clock.tick, card: f.card ?? null, body: body?.body ?? null };
    for (const ev of sent) if (ev.type === 'enemyKilled' && ev.id === lord && kill === null) kill = { step: s, tick: st.clock.tick };
    all.push({ step: s, tick: st.clock.tick, stage: f?.stage ?? null, own, pose: f?.pose ?? null,
      lord: body ? { x: r3(body.pos.x), y: r3(body.pos.y), hp: r3(body.hp) } : null, knight: { x: r3(st.rider.pos.x), y: r3(st.rider.pos.y) } });
    if (all.length > LEAD + 1 && dying === null) all.shift();
  }
  if (dying === null || kill === null) throw new Error(`The ride holds no lord's death: dying ${JSON.stringify(dying)}, kill ${JSON.stringify(kill)}.`);
  const facts = { tree: head, level: LEVEL, rider: RIDER, seed: SEED, window: WINDOW, keptAlive: true, replay: path, how, steps: replay.steps, end: replay.end, dying, kill, from: all[0].step, rows: all };
  writeFileSync(at(`${OUT}/FACTS-ride.json`), JSON.stringify(facts) + '\n');
  console.log(`ride: ${dying.card} (${dying.body}): dying from step ${dying.step}, ended by the rules at step ${kill.step}, the ride ends at step ${replay.steps}; rows from step ${facts.from}: ${OUT}/FACTS-ride.json`);
} finally {
  rules.close?.();
}
