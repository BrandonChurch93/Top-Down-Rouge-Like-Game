import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, resumeRide } from '../../../src/sim';
import { weaponLines } from '../../../src/world/effects';
import { FALCON_FRAME, FALCON_STRIKE } from '../../../src/world/effects/falcons';
import { HUNT_ARROW, HUNT_LOOK } from '../../../src/world/effects/hunt';
import { recorder } from './run';

it('shows the resumed LA7.3 Hunt dive, marked prey and volley while the sheets return', () => {
  const start = firstRideStart();
  const ride = createSim({ ...start, level: 'LA7.3', firstRun: false, poolUnlocks: ['storm_falcons'],
    loadout: { ...start.loadout, starter: 'longbow' } }, 20261204, 'computer', buildModules());
  const { cards, weapons } = ride.modules;
  for (const id of ['longbow', 'storm_falcons']) {
    for (let n = Number(id === 'longbow'); n < ride.data.number('rank_cap'); n++) cards.grant(ride.state, ride.ctx, id);
  }
  weapons.applyRecipe(ride.state, ride.ctx, weapons.readyRecipes(ride.state, ride.ctx).find(r => r.into === HUNT_LOOK)!);
  ride.step([{ type: 'pause' }]);
  const sim = resumeRide(ride.saved(), buildModules());
  const { state, ctx, modules } = sim;
  sim.step([{ type: 'resume' }]);
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la7_redcap_cutthroat', form: 'regular',
    pos: { x: 5, y: 1 }, hpMult: 1, hp: 1000, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  const scene = new SceneModel();
  const { frames, sheets } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  let ready = false;
  const paint = weaponLines(key => {
    const f = frames[key];
    return f && (ready || !sheets[f.sheet].group) ? f : null;
  }).find(l => l.look === HUNT_LOOK)!.painter;
  let dive = false, landed = false, volley = false;
  for (let i = 0; i < ctx.ticks(4); i++) {
    const { events } = sim.step([]);
    scene.tick(state, events);
    const rows = scene.list(state, 1).filter(r => r.kind === 'shape' && r.look === HUNT_LOOK && r.endAt === undefined);
    for (const row of rows) {
      const draw = (full: boolean) => {
        ready = full;
        const rec = recorder();
        paint(row, { ...rec.sink, now: state.clock.tick, flashing: 'off' });
        return rec;
      };
      if (row.shape === 'capsule' && !volley) {
        const shaft = draw(false).pictures.find(p => p.frame === 'fx-quarrel/quarrel')!;
        const restored = draw(true).pictures.find(p => p.frame === HUNT_ARROW)!;
        expect(shaft.rot).toBeCloseTo(restored.rot);
        volley = true;
      }
      if (row.shape !== 'circle' || row.what || row.state !== 'live') continue;
      const shot = draw(false);
      if (row.size2 > 0) {
        expect(shot.pictures.some(p => p.frame === 'mount-destrier/raised-wing')).toBe(true);
        expect(draw(true).pictures.some(p => p.frame === FALCON_FRAME)).toBe(true);
        dive = true;
      } else if (events.some(e => e.type === 'weaponFired' && e.weapon === HUNT_LOOK && e.beat === 'land')) {
        expect(events.some(e => e.type === 'enemyHit' && e.weapon === HUNT_LOOK && e.id === foe.id)).toBe(true);
        expect(shot.pictures.filter(p => p.frame === FALCON_STRIKE && p.x === foe.pos.x && p.y === foe.pos.y)).toHaveLength(1);
        const mark = rows.find(r => r.what === 'mark')!;
        const rec = recorder();
        paint(mark, { ...rec.sink, now: state.clock.tick });
        expect(rec.pictures).toHaveLength(0);
        expect(rec.parts.some(p => p.x === foe.pos.x && p.y === foe.pos.y && p.alpha > 0)).toBe(true);
        landed = true;
      }
    }
    if (dive && landed && volley) return;
  }
  throw Error(JSON.stringify({dive,landed,volley,tick:state.clock.tick,phase:state.run.phase,owned:state.build.weapons.map(w=>w.item)}));
});
