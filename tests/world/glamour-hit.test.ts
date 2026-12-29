import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { copyOf, formed, GLAMOUR_RULE } from '../../src/sim/enemies/glamour';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { GLAMOUR_POP, glamourPop } from '../../src/world/bodies/glamour-copy';
import { ANY, register, unregister } from '../../src/world/index';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';

it.each([
  { body: 'enemy_la7_gloam_hound', lethal: false },
  { body: 'enemy_la7_gloam_hound', lethal: true },
  { body: 'enemy_la7_glamour_changeling', lethal: true },
] as const)('removes $body outline on the first Longbow impact (lethal: $lethal)', ({ body, lethal }) => {
  register('ring', GLAMOUR_POP, ANY, glamourPop);
  onTestFinished(() => unregister('ring', GLAMOUR_POP, ANY));
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const data = buildData(), modules = buildModules();
  const sim = createSim({ ...firstRideStart(data), level: 'LA7.4', firstRun: false }, 1, 'computer', modules);
  const { state, ctx } = sim;
  const model = new SceneModel();
  state.build.weapons = [];
  modules.weapons.rebuild(state, ctx);
  const e = modules.enemies.spawn(state, ctx, {
    body, form: 'regular', hpMult: 1, hp: lethal ? 1 : null, slot: -1,
    pos: { x: state.rider.pos.x + 6, y: state.rider.pos.y },
  });
  const step = () => {
    const { events } = sim.step();
    model.tick(state, events);
    return events;
  };
  const bodies = () => model.list(state, .5).filter(q => q.kind === 'enemy' && q.id === e.id);
  for (let i = 0; i < ctx.ticks(2); ++i) {
    step();
    const h = copyOf(state, e);
    if (h && formed(state, h)) break;
  }
  expect(bodies()[0]?.glamour?.stage).toBe(3);
  state.build.weapons = [{ item: 'longbow', rank: 1, form: 'base', since: state.clock.tick, own: {} }];
  modules.weapons.rebuild(state, ctx);
  for (let i = 0; i < ctx.ticks(2); ++i) {
    const copy = model.list(state, 1).find(q => q.kind === 'enemy' && q.id === e.id)?.glamour;
    expect(copy).toBeDefined();
    const events = step();
    if (!events.some(a => a.type === 'enemyHit' && a.id === e.id && a.weapon === 'longbow')) continue;
    const rows = bodies();
    expect(rows).toHaveLength(1);
    const row = rows[0]!;
    expect(row.glamour).toBeUndefined();
    expect(row.hitAt).toBe(state.clock.tick);
    expect(row.deadAt).toBe(lethal ? state.clock.tick : undefined);
    expect(copyOf(state, e)).toBeUndefined();
    const pops = events.filter(a => a.type === 'attackBeat' && a.id === e.id && a.attack === GLAMOUR_RULE);
    expect(pops).toHaveLength(lethal ? 0 : 1);
    if (body === 'enemy_la7_glamour_changeling') {
      expect(events.flatMap(a => a.type === 'enemyKilled' && a.credit ? [a.id] : [])).toEqual([e.id]);
      expect(events.flatMap(a => a.type === 'enemyBeat' && a.beat === 'split' ? [a.id] : [])).toEqual([e.id]);
      const threads = model.list(state, 1).filter(q => q.look === GLAMOUR_POP);
      expect(threads).toHaveLength(1);
      expect(threads[0]).toMatchObject({ kind: 'ring', x: copy!.x, y: copy!.y });
    }
    const pictures: string[] = [];
    fieldPainter(e.body)!(row, { now: state.clock.tick, add() {}, picture: key => pictures.push(key) });
    expect(pictures.filter(key => key.startsWith('field-la7/' + e.body))).toHaveLength(1);
    expect(step().some(a => a.type === 'attackBeat' && a.id === e.id && a.attack === GLAMOUR_RULE)).toBe(false);
    return;
  }
  throw Error('Longbow missed the real carrier');
});
