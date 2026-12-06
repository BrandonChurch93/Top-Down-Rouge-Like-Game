// A BOSS'S PART AT PLAY, the ride and its steps (a dev tool of the giants' painter; no code of the game).
//
//   node src/world/bodies/big/dev/part-ride.mjs [--level LA1.6] [--rider all] [--seed 20261202] [--window wide]
//
// The Skull-Banner Warchief's standard is a body of its own in the rules (src/sim/boss/role.ts, addPart;
// src/sim/boss/warlord.ts): this tool says, from the rules alone, what the rules hold of it step by step, so that
// a sheet of the game's frames can say beside each frame what the rules held there.
//
// It records a ride of the level in the window named (the wide one where none is; a window of config/showcase.json,
// each a ride of its own, since the rules' view has the window's shape) with the capture agent's own library, unedited
// (tools/lib/judged-ride.mjs, recordRide: a rider of bots/, no switch of a test), plays it again from its file and
// stops unless the two are equal. A ride already kept under out/ that plays again equal on this tree is taken as
// it lies. Then it reads, step by step, in the fight whose role keeps a standard (the role's own bag, `warlord`:
// `standard`, `planted`, `toppled`): the fight's pose and its body's card (what the scene is handed), whether the
// standard is planted and whether it lies (what the scene is NOT handed), whether the part and the boss are in
// the state, the `enemyKilled` events of the two, their places and the view (State.view: its middle and size).
//
// Written under out/work/giants/part/ (not committed): the ride, and FACTS-part.json (FACTS-part-<window>.json for
// a window other than the wide one) (the tree, the ride's end,
// the stretches of one reading with their first and last step, the kills, and a row a step from the fight's
// first step to the ride's end). The game's own frames of it are made by the capture agent's tool, unedited:
//   node tools/view.mjs --replay <the ride> --tick <step> --window wide --interface off --clip <s> --fps <n> --keep-frames --no-still --out <dir>
// and part-sheet.py lays the sheet. Reads no clock and no random number; no number of the game is typed.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { args, at, config } from '../../../../../tools/lib.mjs';
import { checkFile, differenceWords, openRules } from '../../../../../tools/lib/replay-run.mjs';
import { recordRide, replayName, windowStart } from '../../../../../tools/lib/judged-ride.mjs';

const a = args();
const OUT = 'out/work/giants/part';
const SEED = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const LEVEL = typeof a.level === 'string' ? a.level : 'LA1.6';
const RIDER = typeof a.rider === 'string' ? a.rider : 'all';
const WINDOW = typeof a.window === 'string' ? a.window : 'wide';
const FACTS = WINDOW === 'wide' ? 'FACTS-part.json' : `FACTS-part-${WINDOW}.json`;
const BAG = 'warlord';   // the bag of the role that keeps a standard (src/sim/boss/warlord.ts)
const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: at('.'), encoding: 'utf8' }).trim();
const r3 = (n) => Math.round(n * 1000) / 1000;

mkdirSync(at(OUT), { recursive: true });
const rules = await openRules();
try {
  const { sim, data } = rules;
  const io = { read: (file) => readFileSync(at(file), 'utf8'), has: (file) => existsSync(at(file)) };
  const start = await windowStart(rules, config(), WINDOW);
  const path = `${OUT}/${replayName(LEVEL, RIDER, SEED, WINDOW)}`;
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
  if (replay.start.keptAlive === true) throw new Error('The ride kept under out/ is a test ride with the knight kept alive; this tool takes a rider\'s own ride.');
  console.log(`ride: ${path}: ${how}; ${replay.steps} steps, end ${JSON.stringify(replay.end)}`);

  // the rules alone, step by step
  const by = new Map();
  for (const i of replay.inputs) { if (!by.has(i.tick)) by.set(i.tick, []); by.get(i.tick).push(i); }
  const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit });
  const rows = [], runs = [], kills = [];
  let boss = null, part = null, look = null, cur = null, bossAt = null, partAt = null;
  for (let s = 1; s <= replay.steps; s++) {
    const sent = run.step(by.get(s - 1) ?? []).events;
    const st = run.state, f = st.boss ?? null, bag = f?.own?.[BAG] ?? null;
    if (bag === null || typeof bag !== 'object') { if (boss === null) continue; }
    else { boss = f.enemyId; if (typeof bag.standard === 'number' && bag.standard >= 0) part = bag.standard; }
    const b = st.enemies.find((e) => e.id === boss) ?? null, p = st.enemies.find((e) => e.id === part) ?? null;
    if (b) { bossAt = { x: r3(b.pos.x), y: r3(b.pos.y) }; look = b.body; }
    if (p) partAt = { x: r3(p.pos.x), y: r3(p.pos.y) };
    for (const ev of sent) if (ev.type === 'enemyKilled' && (ev.id === boss || ev.id === part)) kills.push({ step: s, tick: st.clock.tick, of: ev.id === boss ? 'boss' : 'part' });
    const words = { stage: f?.stage ?? null, pose: f?.pose ?? null, card: b?.act?.card ?? null, boss: b !== null && !b.gone, part: p !== null && !p.gone,
      planted: bag?.planted ?? null, toppled: bag?.toppled ?? null, target: p ? p.targetable !== false : null,
      inIds: p && Array.isArray(f?.enemyIds) ? f.enemyIds.includes(p.id) : false, act: p?.act ? p.act.state : null };
    const w = JSON.stringify(words);
    if (cur && cur.w === w) cur.to = s; else { cur = { w, from: s, to: s }; runs.push(cur); }
    const v = st.view;
    rows.push({ step: s, tick: st.clock.tick, view: { x: v.x, y: v.y, w: v.w, h: v.h }, boss: bossAt, part: partAt, knight: { x: r3(st.rider.pos.x), y: r3(st.rider.pos.y) } });
  }
  if (boss === null) throw new Error(`The ride holds no fight whose role keeps a standard (the bag \`${BAG}\`).`);
  const stretches = runs.map((r) => ({ from: r.from, to: r.to, ...JSON.parse(r.w) }));
  const facts = { tree: head, level: LEVEL, rider: RIDER, seed: SEED, window: WINDOW, replay: path, how, steps: replay.steps, end: replay.end, look, kills, stretches, from: rows[0].step, rows };
  writeFileSync(at(`${OUT}/${FACTS}`), JSON.stringify(facts) + '\n');
  console.log(`part: ${look}: rows from step ${facts.from}; kills ${JSON.stringify(kills)}; ${OUT}/${FACTS}`);
  for (const r of stretches) console.log(`part: steps ${r.from} to ${r.to}: stage ${r.stage}, pose "${r.pose}", card "${r.card}", boss ${r.boss ? 'in' : 'out'}, part ${r.part ? 'in' : 'out'}, planted ${r.planted}, toppled ${r.toppled}, a target ${r.target}, in the fight's ids ${r.inIds}, act ${r.act}`);
} finally {
  rules.close?.();
}
