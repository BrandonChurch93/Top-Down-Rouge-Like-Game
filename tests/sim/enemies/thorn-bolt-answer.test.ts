import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildModules, createSim, firstRideStart, STEER_GRID, stubModules } from '../../../src/sim/index';
import { bodyId } from '../../../src/sim/enemies/bodies';

it('LA2.2: a Thorn Archer hits once on the locked line but misses a rider crossing it after the draw', () => {
  for (const dodge of [false, true]) {
    // Keep the field, weapons, rider and enemies; isolate the archer from other spawns.
    const sim = createSim({ ...firstRideStart(), level: 'LA2.2', firstRun: false }, 20261202, 'computer',
      { ...buildModules(), director: stubModules().director });
    const { state, ctx } = sim;
    for (let i = ctx.ticks(settingNumber('teach_ride_caption_s')); i > 0; i--) sim.step();
    const { x, y } = state.rider.pos;
    const archer = ctx.modules.enemies.spawn(state, ctx, {
      body: bodyId(sim.data, 'LA2', 'Thorn Archer'), form: 'regular',
      pos: { x: x + 3.2, y: y - 2.55 }, hpMult: 1, hp: null, slot: -1,
    });
    for (let i = 0; i < ctx.ticks(2) && !archer.act; i++) sim.step();
    expect(archer.act).toMatchObject({ state: 'tell', card: 'Single Bolt, Skirmisher' });
    const { since, until, dir } = archer.act!;
    const origin = { ...archer.pos }, aim = { ...dir };
    const along = (px: number, py: number) => (px - origin.x)*aim.x + (py - origin.y)*aim.y;
    const across = (px: number, py: number) => (px - origin.x)*aim.y - (py - origin.y)*aim.x;
    expect(across(x, y)).toBeCloseTo(0);
    const hp = state.rider.hp, hits: number[] = [];
    let reach = 0, ended: boolean | undefined;
    for (let i = 0; i < ctx.ticks(2) && ended === undefined; i++) {
      const turn = dodge && state.clock.tick === Math.floor((since + until)/2);
      const { events } = sim.step(turn ? [{ type: 'steer', x: 0, y: STEER_GRID }] : []);
      for (const event of events) {
        if (event.type === 'riderHit' && event.from === archer.id) hits.push(event.taken);
        if (event.type === 'hazardEnded' && event.id === archer.id && event.attack === 'Single Bolt') ended = event.hit;
      }
      const bolt = state.hazards.find(h => h.ownerId === archer.id && h.attack === 'Single Bolt' && h.phase === 'live');
      if (!bolt) continue;
      if (!reach) expect(state.clock.tick).toBe(until);
      const s = bolt.shape;
      if (s.kind !== 'capsule') throw Error('Expected the swept bolt');
      expect(across(s.x1, s.y1)).toBeCloseTo(0);
      expect(along(s.x1, s.y1)).toBeGreaterThan(reach);
      reach = along(s.x1, s.y1);
    }
    expect(reach).toBeGreaterThan(0);
    expect(ended).toBe(!dodge);
    expect(hits).toHaveLength(dodge ? 0 : 1);
    if (dodge) expect(reach).toBeGreaterThan(along(x, y));
    else expect(hits[0]).toBeGreaterThan(0);
    expect(hp - state.rider.hp).toBeCloseTo(hits[0] ?? 0);
  }
});
