import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { settingNumber } from '../../../src/data/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { sharedStatus, STEER_GRID, ticksOf, type Enemy } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { weaponLines } from '../../../src/world/effects/index';
import { SNARE_FRAME, SNARE_LOOK, SNARES } from '../../../src/world/effects/snares';
import { BED_SEEDS, data, level, start } from '../../sim/integration/bed';

it('keeps the sprung iron at the trap through the captured runner’s root, without extending the snap', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(name => pack.frames[name]).find(l => l.look === SNARE_LOOK)!.painter;
  const model = new SceneModel();
  const base = buildModules();
  let runner: Enemy | undefined;
  // Stage only the weapon and a survivor outside its trigger. Let the enemy walk into the armed trap.
  const sim = createSim(start, BED_SEEDS[0], 'computer', {
    ...base,
    weapons: { ...base.weapons, init(s, c) {
      base.weapons.init(s, c);
      s.build.weapons[0]!.item = SNARE_LOOK;
      base.weapons.rebuild(s, c);
    } },
    enemies: { ...base.enemies, move(s, c) {
      const trap = s.shapes?.find(sh => sh.weapon === SNARE_LOOK && sh.phase === 'armed')?.shape;
      if (!runner && trap?.kind === 'circle') {
        const body = taughtBodies(data, level)[0]!.id;
        runner = base.enemies.spawn(s, c, {
          body, form: 'regular', pos: { x: trap.x - 1.2, y: trap.y + .45 }, hpMult: 1, hp: 100, slot: -1,
        });
      }
      base.enemies.move(s, c);
    } },
  });
  const state = sim.state;
  const until = (check: () => boolean) => {
    for (let i = 0; i < ticksOf(6) && !check(); i++) step();
    expect(check()).toBe(true);
  };
  let snaps = 0, hits = 0;
  function step() {
    const { events } = sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
    for (const e of events) {
      if (e.type === 'weaponFired' && e.weapon === SNARE_LOOK && e.beat === 'snap') snaps++;
      if (e.type === 'enemyHit' && e.id === runner?.id && e.weapon === SNARE_LOOK && e.kind !== 'status') hits++;
    }
    model.tick(state, events);
  }
  until(() => !!runner);
  const foe = runner!;
  const before = { ...foe.pos };
  const riderX = state.rider.pos.x;
  const trap = state.shapes!.find(sh => sh.weapon === SNARE_LOOK && sh.phase === 'armed')!;
  if (trap.shape.kind !== 'circle') throw Error('expected an armed circle');
  const picture = () => {
    const pictures: number[][] = [];
    let strokes = 0;
    for (const item of model.list(state, 1)) {
      if (item.kind !== 'shape' || item.id !== trap.id) continue;
      paint(item, {
        now: state.clock.tick,
        add() { strokes++; },
        picture(name, x, y, _w, h, _r, _t, alpha) {
          if (name === SNARE_FRAME && alpha > 0) pictures.push([x, y, h]);
        },
      });
    }
    return { pictures, strokes };
  };
  const height = pack.frames[SNARE_FRAME].hL;
  expect(picture().pictures).toEqual([[trap.shape.x, trap.shape.y, height]]);
  expect(hits).toBe(0);
  const hp = foe.hp;
  until(() => !!foe.shown?.includes('root'));
  const caught = { ...foe.pos };
  expect(state.rider.pos.x).toBeGreaterThan(riderX);
  expect(foe.hp).toBeLessThan(hp);
  expect(foe.shown).toContain('bleed');
  expect(Math.hypot(caught.x - trap.shape.x, caught.y - trap.shape.y)).toBeLessThanOrEqual(trap.shape.r + foe.hurtRadius);
  const spark = model.list(state, 1).find(i => i.kind === 'spark' && i.x === caught.x && i.y === caught.y);
  expect(spark?.angle).toBeCloseTo(Math.atan2(caught.y - trap.shape.y, caught.x - trap.shape.x));
  expect(caught).not.toEqual(before);
  const release = sharedStatus(foe).rootUntil!;
  const sprung = state.clock.tick;
  expect(release - sprung).toBe(ticksOf(settingNumber('snare_root_s')));
  const snapped = picture();
  expect(snapped.strokes).toBeGreaterThan(0);
  expect(snapped.pictures).toEqual([[trap.shape.x, trap.shape.y, height * SNARES.shut]]);
  const hitEnds = sprung + ticksOf(settingNumber('w_snares_hit_s'));
  while (state.clock.tick < release) {
    expect(foe.pos).toEqual(caught);
    const held = picture();
    expect(held.pictures, 'tick ' + state.clock.tick).toEqual(snapped.pictures);
    if (state.clock.tick >= hitEnds) {
      expect(state.shapes?.some(sh => sh.id === trap.id)).toBe(false);
      expect(held.strokes).toBe(0);
    }
    step();
  }
  expect(foe.shown).not.toContain('root');
  expect([snaps, hits]).toEqual([1, 1]);
  expect(picture().pictures).toHaveLength(0);
  expect(foe.pos).not.toEqual(caught);
});
