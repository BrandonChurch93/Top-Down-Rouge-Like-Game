import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { lordOwn } from '../../src/sim/boss/lords/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { hazard, strikesNow } from '../../src/world/marks/paint';
import { steerTo } from '../sim/boss/can-do-ride';
import { StandRider } from '../sim/integration/bed';
import { inPart, recorder } from './marks/raster';

it('rounds the north crossbar, then spends all three gutters on one hit until the drain', () => {
  const level = 'LA3.10';
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const scene = new SceneModel();
  state.due.bossWarning = ctx.data.level(level).fights.length - 1;
  const hits: string[] = [];
  const ride = (x: number, y: number) => {
    const r = state.rider.pos;
    const events = sim.step(steerTo(x - r.x, y - r.y)).events;
    scene.tick(state, events);
    for (const e of events) if (e.type === 'riderHit') hits.push(e.attack);
  };
  for (let i = 0; i < 650; i++) {
    const fight = state.boss;
    if (fight?.stage === 'fight') {
      const own = lordOwn(fight);
      if (own.card === 'B6') break;
      if (own.phase === 3) { ride(2.7, -5); continue; }
      if (own.step === 'tell') modules.enemies.damage(state, ctx, {
        enemyId: fight.enemyId, amount: 1e6, weapon: 'greatsword', crit: false,
      });
    }
    ride(0, 0);
  }
  const arm = state.hazards.find(h => h.card === 'B6' && h.own['part'] === 'forth')!;
  const { liveAt, endAt } = arm;
  const rows = () => scene.list(state, 1).filter(i => i.basinArm && !i.edges && !i.line && i.kind === 'hazard');
  while (state.clock.tick < liveAt + 20) ride(4.2, -5.4);
  expect(hits).toEqual([]);
  const check = (spent: boolean) => {
    const arms = rows();
    expect(arms).toHaveLength(3);
    for (const row of arms) {
      const { sink, parts } = recorder(1 / 64, state.clock.tick);
      hazard(row, sink);
      expect(parts.length).toBeGreaterThan(0);
      const x = (row.x + row.x2) / 2, y = (row.y + row.y2) / 2;
      expect(parts.some(p => inPart(p, x, y))).toBe(!spent);
      if (spent) expect(row.seen).toBe('spent');
    }
  };
  check(false);
  while (state.clock.tick < endAt && !hits.length) ride(2, -5);
  expect(hits).toEqual(['Empty Basin']);
  check(true);
  while (state.clock.tick < endAt - 1) ride(0, -5);
  check(true);
  ride(0, -5);
  expect(rows()).toEqual([]);
  expect(hits).toEqual(['Empty Basin']);
});

it('rides off Empty Basin and through both painted Toll beats before finishing the Baron', () => {
  const level = 'LA3.10';
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const scene = new SceneModel(), rider = new StandRider();
  const fights = ctx.data.level(level).fights;
  state.fightsDone = fights.slice(0, -1).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights.at(-1)!.atS) - 1;
  let x = 0, y = 0, hp = 0, live = false, killed = false;
  const accents: boolean[] = [];
  let basin = false;
  for (let i = 0; i < 3200 && !state.run.end; i++) {
    const events = sim.step(state.run.overlay ? rider.inputs(state) : steerTo(x,y)).events;
    scene.tick(state, events);
    const f = state.boss, now = state.clock.tick;
    if (f?.stage !== 'fight' || killed) continue;
    const own = lordOwn(f), r = state.rider.pos, ring = f.ring!;
    const boss = state.enemies.find(e => e.id === f.enemyId)!;
    const hit = () => modules.enemies.damage(state, ctx, {
      enemyId: boss.id, amount: boss.maxHp * 2, weapon: 'greatsword', crit: false,
    });
    if (own.phase < 3 && own.step === 'strike') hit();
    const rows = scene.list(state, 0).filter(q => q.kind === 'hazard' && !q.edges && !q.line);
    const stem = rows.find(q => q.basinArm === 'stem');
    const tide = rows.find(q => q.card === 'B5');
    if (stem) {
      if (!hp) hp = state.rider.hp;
      if (!basin && stem.form === 'live') {
        const arms = rows.filter(q => q.basinArm);
        expect(arms).toHaveLength(3);
        for (const arm of arms) {
          const { sink, parts } = recorder(.01, now);
          hazard(arm, sink);
          expect(parts.length).toBeGreaterThan(0);
          expect(parts.some(p => inPart(p, r.x, r.y))).toBe(false);
        }
        basin = true;
      }
      // Cut to the unfilled side nearest the rider, not through the join.
      const a = Math.atan2(stem.y2-stem.y,stem.x2-stem.x) - Math.PI/2;
      x = ring.x + 3*Math.cos(a)-r.x;
      y = ring.y + 3*Math.sin(a)-r.y;
    } else if (tide) {
      const a = tide.angle + Math.PI + .24 * Math.sin(now*.04);
      x = ring.x + 2.5*Math.cos(a)-r.x;
      y = ring.y + 2.5*Math.sin(a)-r.y;
      if (tide.form === 'live' && !live) {
        const { sink, parts } = recorder(.01, now);
        hazard(tide, sink);
        expect(Math.hypot(r.x - ring.x, r.y - ring.y)).toBeGreaterThan(1.75);
        expect(parts.some(p => inPart(p, r.x, r.y))).toBe(false);
        accents.push(strikesNow(tide, sink));
      }
      live = tide.form === 'live';
    } else if (accents.length === 2 && own.step === 'recovery') {
      killed = hit().killed;
    } else {
      x = ring.x + 3*Math.cos(now*.025)-r.x;
      y = ring.y + 3*Math.sin(now*.025)-r.y;
    }
  }
  expect(basin && killed).toBe(true);
  expect(state.run.phase).toBe('victory');
  expect(state.rider.hp).toBe(hp);
  expect(accents).toEqual([true,true]);
});
