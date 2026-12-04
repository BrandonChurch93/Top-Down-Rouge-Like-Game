// A MEASURE, no test (the lead's mails of Dec 4, 2026, 12:34 AM and 1:22 AM MT; the mapper's row O942): on a
// judged ride, how many elite bodies of a name come (the Boar Raider by default), how long each lives, how
// near the rider each gets, and what its card waits on before it tells; beside it the regular bodies of the
// same name on the same ride (how many came in range, how many told) and the tells of every elite by name.
//
//   node tests/sim/enemies/elites/measure/elite-boar.mjs judged/<file>.json [--name "Boar Raider"] [--out <file>]
//
// It plays the file again step by step (tools/lib/replay-run.mjs, the capture agent's; nothing is written
// in it) and reads the state after each step. No number of the game is typed: the card's range and least
// distance are the body's own (src/sim/enemies/bodies.ts bodyDef), the grace `arrival_grace_s`, the knight's
// body `rider_body_radius_L`. `wait` names, for each tick the body is in pursuit, the first thing that keeps
// its card from beginning, in the order of src/sim/enemies/index.ts (the block "A new attack"): off screen,
// the grace, held back by a lord, the cooldown, the range; `ready` is a tick on which none of these held (the
// cap, the bearing or the land's place then refused it). `near`: the ticks the body's centre was no farther
// from the knight's than their two radii (`touch`) and than three round distances in L, which are the
// measure's own marks on its ruler and no value of the game.
import { writeFileSync } from 'node:fs';
import { openRules, readReplay } from '../../../../../tools/lib/replay-run.mjs';

const args = process.argv.slice(2);
const take = (flag, d) => { const i = args.indexOf(flag); return i >= 0 ? args.splice(i, 2)[1] : d; };
const NAME = take('--name', 'Boar Raider');
const out = take('--out', null);
const [file] = args;
const rules = await openRules();
try {
  const { sim, data } = rules;
  const bodies = await rules.load('src/sim/enemies/bodies.ts');
  const enemiesMod = await rules.load('src/sim/enemies/index.ts');
  const { replay } = readReplay(file);
  const inputs = new Map();
  for (const input of replay.inputs) { const { tick, ...body } = input; (inputs.get(tick) ?? inputs.set(tick, []).get(tick)).push(body); }
  const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit ?? '' });
  const hz = data.stepHz;
  const grace = Math.round(data.number('arrival_grace_s') * hz);
  const seen = new Map();
  const allElites = new Map();
  const regs = new Map();
  const riderBody = data.number('rider_body_radius_L');

  let step = 0;
  const last = replay.steps;
  for (; step < last; step++) {
    run.step(inputs.get(step) ?? []);
    const s = run.state;
    const tick = s.clock.tick;
    const live = new Set();
    for (const e of s.enemies) {
      if (e.form === 'regular') {
        let g = regs.get(e.id);
        if (g === undefined) {
          const d0 = bodies.bodyDef(data, e.body, e.form);
          g = d0.name === NAME ? { radius: e.radius, range: d0.cards[0]?.rangeL ?? null, minD: Infinity, tells: 0, was: 'move', ticks: 0, inRange: 0 } : null;
          regs.set(e.id, g);
        }
        if (g) {
          const dr = Math.hypot(e.pos.x - s.rider.pos.x, e.pos.y - s.rider.pos.y);
          g.ticks += 1; if (dr < g.minD) g.minD = dr; if (g.range !== null && dr <= g.range) g.inRange += 1;
          if (e.ai.st === 'tell' && g.was !== 'tell') g.tells += 1;
          g.was = e.ai.st;
        }
        continue;
      }
      if (e.form !== 'elite' && e.form !== 'namedElite') continue;
      const def = bodies.bodyDef(data, e.body, e.form);
      const key = `${e.form} ${def.name}`;
      if (!allElites.has(e.id)) allElites.set(e.id, { key, tells: 0, was: 'move' });
      const all = allElites.get(e.id);
      const stNow = e.form === 'namedElite' ? (e.ai.elite?.st ?? e.ai.st) : e.ai.st;
      if (stNow === 'tell' && all.was !== 'tell') all.tells += 1;
      all.was = stNow;
      if (e.form !== 'elite' || def.name !== NAME) continue;
      live.add(e.id);
      let r = seen.get(e.id);
      if (!r) {
        r = { id: e.id, body: e.body, spawnStep: step + 1, spawnTick: tick, hp0: e.hp, radius: e.radius, cards: def.cards.map((c) => ({ name: c.name, rangeL: c.rangeL, minL: c.minL, kind: c.kind })),
          lastStep: step + 1, lastTick: tick, lastHp: e.hp, minD: Infinity, minDTick: -1, firstScreen: -1, ticks: 0, onScreen: 0, tells: 0, was: 'move', sts: {},
          near: { touch: 0, d1: 0, d15: 0, d2: 0 }, slowRider: 0, riderSpeedAtMin: 0, wait: { offScreen: 0, grace: 0, heldBack: 0, cooldown: 0, range: 0, ready: 0 }, inRange: 0, inRangeOnScreen: 0, riderSpeedSum: 0, bodySpeedSum: 0 };
        seen.set(e.id, r);
      }
      const d = Math.hypot(e.pos.x - s.rider.pos.x, e.pos.y - s.rider.pos.y);
      r.lastStep = step + 1; r.lastTick = tick; r.lastHp = e.hp; r.ticks += 1;
      const rs = Math.hypot(s.rider.vel.x, s.rider.vel.y);
      if (d < r.minD) { r.minD = d; r.minDTick = tick; r.riderSpeedAtMin = rs; }
      if (d <= e.radius + riderBody) r.near.touch += 1;
      if (d <= 1) r.near.d1 += 1; if (d <= 1.5) r.near.d15 += 1; if (d <= 2) r.near.d2 += 1;
      if (rs < Math.hypot(e.vel.x, e.vel.y)) r.slowRider += 1;
      const on = enemiesMod.onScreen(s, e);
      if (on) { r.onScreen += 1; if (r.firstScreen < 0) r.firstScreen = tick; }
      const st = e.ai.st;
      r.sts[st] = (r.sts[st] ?? 0) + 1;
      if (st === 'tell' && r.was !== 'tell') r.tells += 1;
      r.was = st;
      const card = def.cards[0];
      const inR = d <= card.rangeL && d >= card.minL;
      if (inR) { r.inRange += 1; if (on) r.inRangeOnScreen += 1; }
      r.riderSpeedSum += Math.hypot(s.rider.vel.x, s.rider.vel.y);
      r.bodySpeedSum += Math.hypot(e.vel.x, e.vel.y);
      if (st === 'move') {
        // The order of src/sim/enemies/index.ts, the block "A new attack": on screen, the grace over, not held
        // back, the card's cooldown over, then its When (the range).
        if (!on) r.wait.offScreen += 1;
        else if (!(e.onScreenTick >= 0 && tick >= e.onScreenTick + grace)) r.wait.grace += 1;
        else if (e.holdAttackUntil !== undefined && tick < e.holdAttackUntil) r.wait.heldBack += 1;
        else if (def.cards.every((c, at) => tick < (e.ai.cds?.[at] ?? 0))) r.wait.cooldown += 1;
        else if (!def.cards.some((c) => d <= c.rangeL && d >= c.minL)) r.wait.range += 1;
        else r.wait.ready += 1;
      }
    }
    for (const r of seen.values()) if (!live.has(r.id) && r.gone === undefined) r.gone = { step: step + 1, tick, phase: s.run.phase };
  }
  const s = run.state;
  const byKey = {};
  for (const a of allElites.values()) { const k = (byKey[a.key] ??= { bodies: 0, tells: 0 }); k.bodies += 1; k.tells += a.tells; }
  const rows = [...seen.values()].map((r) => ({ ...r, lifeS: r.ticks / hz, meanRiderSpeed: r.riderSpeedSum / r.ticks, meanBodySpeed: r.bodySpeedSum / r.ticks }));
  const rg = [...regs.values()].filter((g) => g);
  const regulars = { bodies: rg.length, radius: rg[0]?.radius ?? null, range: rg[0]?.range ?? null, tells: rg.reduce((a, g) => a + g.tells, 0), toldBodies: rg.filter((g) => g.tells > 0).length, cameInRange: rg.filter((g) => g.inRange > 0).length, riderRadius: riderBody };
  console.log('  regular', NAME, JSON.stringify(regulars));
  const res = { file, regulars, name: NAME, steps: step, endTick: s.clock.tick, phase: s.run.phase, hz, graceTicks: grace, elites: byKey, rows };
  if (out) writeFileSync(out, JSON.stringify(res, null, 1));
  console.log(file, 'steps', step, 'phase', s.run.phase, 'elites', JSON.stringify(byKey));
  for (const r of rows) console.log(`  id ${r.id} spawn tick ${r.spawnTick} gone ${r.gone ? r.gone.tick : 'never'} life ${r.lifeS.toFixed(2)} s hp ${r.hp0} -> ${r.lastHp} radius ${r.radius} on screen ${r.onScreen} ticks minD ${r.minD.toFixed(3)} L at tick ${r.minDTick} (range ${r.cards.map((c) => `${c.minL}..${c.rangeL}`).join(', ')}) in range ${r.inRange} ticks tells ${r.tells} sts ${JSON.stringify(r.sts)} wait ${JSON.stringify(r.wait)} mean speed body ${r.meanBodySpeed.toFixed(2)} rider ${r.meanRiderSpeed.toFixed(2)} near ${JSON.stringify(r.near)} riderSlower ${r.slowRider} riderSpeedAtMin ${r.riderSpeedAtMin.toFixed(2)}`);
} finally { await rules.close(); }
