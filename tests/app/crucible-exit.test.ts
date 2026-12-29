import { expect, it, onTestFinished } from 'vitest';
import { makeCore, SEED } from './helpers';
import { buildModules, ticksOf } from '../../src/sim/index';
import { STEER_GRID, type Hazard } from '../../src/sim/contract/index';
import { hammerOf } from '../../src/sim/boss/bombardier-la6';
import { SceneModel } from '../../src/scenes/level/model';
import { GREAT_BARREL, GREAT_BURST, burstLifeTicks } from '../../src/scenes/level/kegs';
import { ANY, frameInfo, register, unregister } from '../../src/world/index';
import { greatPainter } from '../../src/world/effects/great';
import { effects, greatFacts } from '../../src/world/effects/index';

it('clears the Crucible on a shared-bar kill at fuse expiry and lets the rider collect one chest', () => {
  for (const look of [GREAT_BARREL, GREAT_BURST] as const) {
    register('burst', look, ANY, greatPainter(look, frameInfo, greatFacts, effects));
    onTestFinished(() => unregister('burst', look, ANY));
  }
  const scene = new SceneModel();
  let pot: Hazard | undefined;
  let drops = 0, rings = 0, collected = 0, warned = false;
  const core = makeCore('wide', SEED, () => {
    const m = buildModules();
    return { ...m, weapons: { ...m.weapons, fire(s, ctx) {
      const f = s.boss;
      if (f?.stage !== 'fight') return;
      pot ??= s.hazards.find(h => h.mark?.kind === 'fuse' && h.phase === 'tell');
      if (!pot) s.rider.hp = s.rider.maxHp;
      if (!pot || pot.shape.kind !== 'circle') return;
      if (s.clock.tick === pot.liveAt - 2) {
        Object.assign(s.rider.pos, { x: pot.shape.x, y: pot.shape.y });
        s.rider.hp = 1;
      }
      if (s.clock.tick !== pot.liveAt) return;
      const hammer = hammerOf(s, f)!;
      const cannon = s.enemies.find(e => e.id === f.enemyId)!;
      expect(m.enemies.damage(s, ctx, { enemyId: hammer.id, amount: hammer.maxHp * 2,
        weapon: s.meta.start.loadout.starter, crit: false }).killed).toBe(true);
      expect([hammer.hp, cannon.hp]).toEqual([0, 0]);
    } } };
  });
  core.rideAt('LA6.7');
  const s = core.state()!;
  s.clock.wave = ticksOf(core.data.level('LA6.7').fights[0]!.atS) - 1;
  core.onStep = (state, events) => {
    scene.tick(state, events);
    for (const e of events) {
      if (e.type === 'chestCollected') collected++;
      if (e.type === 'chestDropped' && e.source === 'boss') drops++;
      if (e.type === 'ringFell') rings++;
    }
    const h = pot;
    if (!h || state.clock.tick < h.liveAt - 1 || state.clock.tick > h.liveAt + burstLifeTicks(GREAT_BURST)) return;
    const rows = scene.list(state, 0).filter(i => i.id === h.id &&
      (i.kind === 'hazard' || i.look === GREAT_BARREL || i.look === GREAT_BURST));
    if (state.clock.tick < h.liveAt) {
      warned = rows.some(i => i.look === GREAT_BARREL) && rows.some(i => i.mark === 'fuse');
      return;
    }
    expect(state.hazards.some(z => z.id === h.id && z.phase !== 'spent')).toBe(false);
    expect(events.some(e => e.type === 'riderHit')).toBe(false);
    expect(rows.map(i => i.look)).toEqual([]);
  };
  for (let i = 0; i < ticksOf(45) && !drops; i++) if (!core.step()) break;
  expect(warned).toBe(true);
  expect(s.boss).toBeNull();
  const wave = s.clock.wave;
  const chest = s.field.chests.find(c => c.source === 'boss')!;
  for (let i = 0; i < ticksOf(12) && (!collected || s.clock.tick <= pot!.liveAt + burstLifeTicks(GREAT_BURST)); i++) {
    const o = s.run.overlay;
    if (!o) {
      const a = Math.atan2(chest.pos.y - s.rider.pos.y, chest.pos.x - s.rider.pos.x);
      core.press({ type: 'steer', x: Math.round(STEER_GRID*Math.cos(a)), y: Math.round(STEER_GRID*Math.sin(a)) });
    } else if (o.kind === 'hand') core.press({ type: 'pick', position: 1 });
    else if (o.kind === 'chest' && s.run.gateTick >= o.inputFrom) {
      if (o.stage === 'reveal') core.press({ type: 'skip' });
      else core.act('run.chest.collect');
    }
    core.step();
  }
  expect({ rings, drops, collected }).toEqual({ rings: 1, drops: 1, collected: 1 });
  expect(s.clock.wave).toBeGreaterThan(wave);
  expect(s.clock.tick).toBeGreaterThan(pot!.liveAt + burstLifeTicks(GREAT_BURST));
});
