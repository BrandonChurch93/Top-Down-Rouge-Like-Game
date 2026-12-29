import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { asWorldItem } from '../../src/scenes/level/kinds';
import { solidGap, solidsOf, ticksOf } from '../../src/sim/contract/index';
import { frameInfo } from '../../src/world/index';
import { bigPainter } from '../../src/world/bodies/big/painter';
import { ogreBody } from '../../src/world/bodies/big/ogre';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { makeCore } from './helpers';

it('shows the Ogre hitting the side of the courtyard pillar after the rider dodges', () => {
  const core = makeCore();
  core.rideAt('LA1.3');
  const state = core.state()!;
  // Bait a glancing hit on the inner southwest pillar, then cross the locked lane.
  core.steer(-683, 730);
  for (let i = 0; i < 132; i++) core.step();
  core.steer(0, 0);
  state.clock.wave = ticksOf(core.data.level('LA1.3').fights[0]!.atS) - 1;
  const scene = new SceneModel();
  core.onStep = (s, events) => scene.tick(s, events);
  const hp = state.rider.hp;
  for (let i = 0; i < ticksOf(10); i++) {
    core.step();
    const fight = state.boss;
    if (!fight) continue;
    const body = state.enemies.find(e => e.id === fight.enemyId);
    if (body?.act?.state === 'tell') core.steer(0, -1000);
    if (!body || !fight.open) continue;
    const item = asWorldItem(scene.list(state, 1).find(i => i.kind === 'enemy' && i.id === body.id)!);
    expect(item.state).toBe('wallStun');
    expect(state.rider.pos.y).toBeLessThan(body.pos.y - body.hurtRadius);
    expect(state.rider.hp).toBe(hp);
    expect(fight.openUntil - state.clock.tick).toBe(ticksOf(core.data.number('breaker.wall_stun_s')));
    const pillar = solidsOf(state).find(p => p.class === 'pillar' &&
      Math.abs(solidGap(p.shape, body.pos.x, body.pos.y, body.radius)) < 1e-7)!;
    const packs: PackJson[] = ['common', 'la1'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')));
    try {
      for (const pack of packs) hold(pack);
      const chips: number[] = [];
      bigPainter(ogreBody(), frameInfo)(item, { now: state.clock.tick, add() {}, picture(key, x) {
        if (key.startsWith('fx-keg/splinter-')) chips.push(x);
      } });
      expect(chips.length).toBeGreaterThan(0);
      if (pillar.shape.kind !== 'circle') throw Error('Expected a round pillar');
      const contactX = body.pos.x + (pillar.shape.x - body.pos.x) * body.radius / (body.radius + pillar.shape.r);
      expect(chips.reduce((sum, x) => sum + x, 0) / chips.length).toBeCloseTo(contactX);
    } finally {
      for (const pack of packs) drop(pack);
    }
    return;
  }
  throw Error('No pillar stun after the sidestep');
});
