import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, resumeRide } from '../../../src/sim';
import { weaponLines } from '../../../src/world/effects';
import { COMET_BALL, COMET_LOOK } from '../../../src/world/effects/comet';
import { flailHand } from '../../../src/world/rider';
import { recorder } from './run';

it('keeps the resumed Comet tethered through its blast without either weapon sheet', () => {
  const start = firstRideStart();
  const ride = createSim({ ...start, firstRun: false, poolUnlocks: ['fireball'],
    loadout: { ...start.loadout, starter: 'spiked_flail' } }, 20261204, 'computer', buildModules());
  const { cards, weapons } = ride.modules;
  for (const id of ['spiked_flail', 'fireball']) {
    for (let n = Number(id === 'spiked_flail'); n < ride.data.number('rank_cap'); n++) cards.grant(ride.state, ride.ctx, id);
  }
  weapons.applyRecipe(ride.state, ride.ctx, weapons.readyRecipes(ride.state, ride.ctx).find(r => r.into === COMET_LOOK)!);
  ride.step([{ type: 'pause' }]);
  const sim = resumeRide(ride.saved(), buildModules());
  const { state, ctx, modules } = sim;
  sim.step([{ type: 'resume' }]);
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: 4, y: 0 }, hp: 500, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  foe.stunUntil = ctx.ticks(4);
  const scene = new SceneModel();
  const { frames, sheets } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  let ready = false;
  const paint = weaponLines(key => {
    const f = frames[key];
    return f && (ready || !sheets[f.sheet].group) ? f : null;
  }).find(l => l.look === COMET_LOOK)!.painter;
  for (let i = 0; i < ctx.ticks(4); i++) {
    const { events } = sim.step([]);
    scene.tick(state, events);
    const land = events.find(e => e.type === 'weaponFired' && e.weapon === COMET_LOOK && e.beat === 'land');
    if (land?.type !== 'weaponFired') continue;
    expect(events.some(e => e.type === 'enemyHit' && e.weapon === COMET_LOOK && e.id === foe.id)).toBe(true);
    const rows = scene.list(state, 1).filter(r => r.kind === 'shape' && r.look === COMET_LOOK && r.endAt === undefined);
    const orb = rows.find(r => r.flailRider)!;
    const rec = recorder(), sink = { ...rec.sink, now: state.clock.tick, flashing: 'off' };
    for (const row of rows) paint(row, sink);
    const hand = flailHand(orb.flailRider!, sink, frames['rider/knight-spiked_flail'])!;
    const links = rec.pictures.filter(p => p.frame === 'fx-chime/chime');
    const first = links[0]!, last = links.at(-1)!;
    expect(first.x - first.sx / 2 * Math.cos(first.rot)).toBeCloseTo(hand.x);
    expect(first.y - first.sx / 2 * Math.sin(first.rot)).toBeCloseTo(hand.y);
    expect(Math.hypot(last.x + last.sx / 2 * Math.cos(last.rot) - orb.x,
      last.y + last.sx / 2 * Math.sin(last.rot) - orb.y)).toBeLessThan(orb.size);
    expect(rec.pictures.find(p => p.frame === 'fx-fireball/ball')).toMatchObject({ x: orb.x, y: orb.y });
    expect(rec.pictures.find(p => p.frame === 'fx-fireball/blast')).toMatchObject(land.pos);
    ready = true;
    const full = recorder();
    paint(orb, { ...full.sink, now: state.clock.tick });
    expect(full.pictures.find(p => p.frame === COMET_BALL)).toMatchObject({ x: orb.x, y: orb.y });
    expect(full.pictures.some(p => p.frame === 'fx-flail/chain')).toBe(true);
    expect(full.pictures.some(p => p.frame === 'fx-chime/chime')).toBe(false);
    return;
  }
  throw Error('No Comet blast landed');
});
