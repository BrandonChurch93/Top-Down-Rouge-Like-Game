import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { forgePose } from '../../../src/scenes/level/forge-roles';
import { blankItem, FLAG } from '../../../src/scenes/level/kinds';
import { bombardierOwn } from '../../../src/sim/boss/bombardier';
import { crossfireOwn, hammerOf } from '../../../src/sim/boss/bombardier-la6';
import type { BossFight, Enemy } from '../../../src/sim/contract/index';
import { bossFixture, enter, until, hit, tick } from './helpers';
import { SceneModel } from '../../../src/scenes/level/model';
import { register, unregister } from '../../../src/world/index';
import { hold, drop } from '../../../src/world/sheets/pack';
import { recorder } from '../../world/marks/raster';
import { layItem } from '../../../src/scenes/level/table';
import { fightOf } from './role-helpers';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';

function pair(strong = false) {
  const where = fightOf('Bombardier', strong, 6);
  const f = bossFixture({ level: where.level });
  const cannon = enter(f, where.fight);
  const fight = f.state.boss!;
  until(f, () => !!hammerOf(f.state, fight), 'Hammer arrives');
  return { f, cannon, hammer: hammerOf(f.state, fight)!, fight, loop: bombardierOwn(fight) };
}

function pose(fight: BossFight, e: Enemy) {
  const item = blankItem();
  item.state = fight.pose;
  item.stateSince = e.act?.since;
  item.until = e.act?.until;
  if (fight.enemyId === e.id ? fight.open : fight.openIds?.includes(e.id)) item.flags |= FLAG.open;
  forgePose(item, fight, e);
  return [item.state, item.stateSince, item.until];
}

it('fires from the Cannon muzzle and clears the remaining volley on shared death', () => {
  const { f, cannon, hammer, fight, loop } = pair();
  const ring = fight.ring!;
  f.state.rider.pos = { x: ring.x + 1, y: ring.y };
  const scene = new SceneModel();
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  hold(pack);
  register('burst', 'keg_lob', '', () => { throw new Error('unexpected generic keg'); });
  try {
    let seen = -1;
    for (const shot of [1, 2, 3]) {
      until(f, () => {
        if (seen !== f.state.clock.tick) scene.tick(f.state, []);
        seen = f.state.clock.tick;
        return loop.phase === 'tell' && loop.lob.thrown === shot;
      }, 'shell ' + shot);
      const now = f.state.clock.tick;
      const rows = scene.list(f.state, 0);
      const actor = rows.find(it => it.kind === 'enemy' && it.id === cannon.id)!;
      const lob = rows.find(it => it.look === 'keg_lob' && it.form !== 'shadow' && it.t === 0)!;
      expect(lob).toMatchObject(f.state.rider.pos);
      const { sink } = recorder(0, now);
      const poses: Parameters<typeof sink.picture>[] = [];
      sink.picture = (...args) => { poses.push(args); };
      layItem(actor, sink);
      const [key, x, y, w, h, angle, , , , , , , bend] = poses.at(-1)!;
      expect(key).toMatch(/_cannon_tell$/);
      expect(Math.sign(w)).toBe(Math.sign(lob.x - x));
      // The four bore centres straddle (241,74) on the packed 320×247 tell.
      const u = w * (241 / 320 - .5), v = h * (74 / 247 - 1);
      const shell = recorder(0, now);
      layItem(lob, shell.sink, undefined, false, f.state);
      expect(shell.parts[0]!.x).toBeCloseTo(x + u*Math.cos(angle) - v*Math.sin(angle) + bend!.dx, 2);
      expect(shell.parts[0]!.y).toBeCloseTo(y + u*Math.sin(angle) + v*Math.cos(angle) + bend!.dy, 2);
      f.state.rider.pos.x = shot === 1 ? cannon.pos.x + 2.2 : ring.x + 1;
    }
    until(f, () => !!fight.openIds?.includes(hammer.id), 'Hammer stagger');
    expect(crossfireOwn(fight).struck).toBe(hammer.id);
    const pending = f.state.hazards.filter(h => h.phase === 'tell');
    expect(pending).toHaveLength(2);
    const last = Math.max(...pending.map(h => h.liveAt));
    expect(hit(f, cannon.maxHp * 2).killed).toBe(true);
    expect(f.state.hazards.every(h => h.phase === 'spent')).toBe(true);
    while (f.state.clock.tick <= last) {
      tick(f);
      expect(f.state.hazards.some(h => h.phase === 'live')).toBe(false);
    }
  } finally { drop(pack); unregister('burst', 'keg_lob', ''); }
});

it('flashes Dread Hammer on impact without losing the next shell warning between blasts', ({ onTestFinished }) => {
  const data = buildData(), level = 'LA6.9';
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  state.build.weapons = [];
  state.clock.wave = ctx.ticks(420) - 1;
  const scene = new SceneModel();
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  let impact = false;
  let first: { liveAt: number; endAt: number } | undefined;
  for (let i = 0; i < ctx.ticks(10); i++) {
    scene.tick(state, sim.step([]).events);
    const fight = state.boss;
    if (!fight?.own['bombardier.la6']) continue;
    const hammer = hammerOf(state, fight);
    const shells = state.hazards.filter(h => h.card === 'Bo1');
    // Rider contact can consume a once-only hazard on the impact tick.
    first ??= shells[0];
    if (!hammer || !first || state.clock.tick < first.liveAt) continue;
    expect(fight.stronger).toBe(true);
    expect(fight.openIds).toContain(hammer.id);
    expect(shells.some(h => h.phase === 'tell')).toBe(true);
    const live = state.clock.tick < first.endAt;
    const body = scene.list(state, 0).find(it => it.kind === 'enemy' && it.id === hammer.id)!;
    expect(body.state).toBe('opening');
    const { sink, parts } = recorder(0, state.clock.tick);
    let glow = 0;
    sink.shapeOf = (key, x, y, w, h, rot, colour, alpha) => {
      if (key.startsWith('field-la6-dread/') && colour === 0xffe7a0) glow = alpha;
    };
    sink.picture = () => {};
    layItem(body, sink);
    expect(parts.filter(p => p.colour === 0xffe7a0)).toHaveLength(8);
    expect(glow).toBe(live ? 1 : .7);
    if (live) impact = true;
    else if (impact) return;
  }
  throw new Error('No gap after Dread Crossfire');
});

it('does not give the resting Hammer a false attack tell when the Cannon volley dies', ({ onTestFinished }) => {
  const data = buildData(), level = 'LA6.7';
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  state.build.weapons = [];
  state.clock.wave = ctx.ticks(data.level(level).fights[0]!.atS) - 1;
  const scene = new SceneModel();
  const step = () => scene.tick(state, sim.step([]).events);
  while (!scene.list(state, 0).some(it => it.forgeRim === 'tell') && state.clock.tick < ctx.ticks(10)) step();
  const hammer = hammerOf(state, state.boss!)!;
  const body = (form: string) => scene.list(state, 0).find(it => it.kind === 'enemy' && it.form === form)!;
  expect(body('part').state).toBe('rest');
  expect(sim.modules.enemies.damage(state, ctx, { enemyId: hammer.id, amount: hammer.maxHp * 2, weapon: null, crit: false }).killed).toBe(true);
  step();
  expect(body('boss').diedIn).toBe('tell');
  expect(body('part').diedIn).toBe('rest');
});

it('gives only the attacking Warden the live tell, strike and recovery clock', () => {
  const { f, cannon, hammer, fight, loop } = pair();
  const ring = fight.ring!;
  f.state.rider.pos = { x: ring.x - ring.r * 2 / 3, y: ring.y };
  for (const [attack, actor, idle] of [['lob', cannon, hammer], ['roll', hammer, cannon]] as const) {
    for (const phase of ['tell', 'strike', 'recovery']) {
      until(f, () => loop.attack === attack && loop.phase === phase, attack + ' ' + phase);
      expect(pose(fight, actor)).toEqual([phase, loop.from, loop.until]);
      expect(pose(fight, idle)).toEqual(['rest', undefined, undefined]);
    }
  }
});

it('gives Hammer the Slam, both Dread Wardens the Crucible, and each its actual opening', () => {
  const { f, cannon, hammer, fight, loop } = pair(true);
  const ring = fight.ring!;
  f.state.rider.pos = { x: ring.x - ring.r * 2 / 3, y: ring.y };
  for (const attack of ['ring', 'barrel']) {
    for (const phase of ['tell', 'strike']) {
      until(f, () => loop.attack === attack && loop.phase === phase, attack + ' ' + phase);
      expect(pose(fight, hammer)).toEqual([phase, loop.from, loop.until]);
      expect(pose(fight, cannon)).toEqual(attack === 'ring' ? ['rest', undefined, undefined] : [phase, loop.from, loop.until]);
    }
  }
  until(f, () => loop.phase === 'opening' && fight.open && !!fight.openIds?.includes(hammer.id), 'both open');
  for (const body of [cannon, hammer]) expect(pose(fight, body)).toEqual(['opening', loop.from, loop.until]);
});

it('uses the struck Hammer’s Crossfire clock, not Cannon’s ongoing attack', () => {
  const { f, fight, hammer, loop } = pair();
  const ring = fight.ring!;
  f.state.rider.pos = { x: ring.x, y: ring.y };
  const cross = crossfireOwn(fight);
  until(f, () => !!fight.openIds?.includes(hammer.id) && cross.struck === hammer.id, 'Crossfire on Hammer');
  expect(pose(fight, hammer)).toEqual(['opening', cross.at, loop.twin!.openUntil]);
});
