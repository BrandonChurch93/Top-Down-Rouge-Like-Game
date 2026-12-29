import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import { behaviourAttackNumber } from '../../src/data/index';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import type { DrawItem } from '../../src/scenes/level/kinds';
import { ticksOf } from '../../src/sim/contract/index';
import { enemies } from '../../src/sim/enemies/index';
import { bodyId } from '../../src/sim/enemies/bodies';
import { ANY, register, unregister } from '../../src/world/index';
import { installMarks } from '../../src/world/marks/index';
import { broodBirth } from '../../src/world/brood-birth';
import { recorder } from '../scenes/level/run';
import { makeBed, VIEW_OF_ONE } from '../sim/enemies/driver';

it.each([
  [2, 'Bramble Pod', 3, ''],
  [3, 'Leech Broodmother', 3, 'enemy_la3_marsh_leech'],
  [4, 'Sand Wraith', 2, ''],
  [5, 'Frost Revenant', 2, ''],
  [6, 'Ember Husk', 2, 'enemy_la6_ash_thrall'],
  [7, 'Glamour Changeling', 2, ''],
  [8, 'Shattered Idol', 2, ''],
] as const)('LA%i %s leaves harmless circles, then rising children protected by ChildGrace', (land, name, count, art) => {
  const pack = JSON.parse(readFileSync('public/assets/la' + land + '/pack.json', 'utf8')) as PackJson;
  hold(pack);
  installMarks((kind, look, form, paint) => {
    if (kind === 'warning' && look === ANY) register(kind, look, form, paint);
  });
  onTestFinished(() => {
    unregister('warning', ANY, ANY);
    drop(pack);
  });
  const bed = makeBed(1, VIEW_OF_ONE, `LA${land}.${land === 7 || count === 3 ? 3 : 5}`);
  const { state, ctx } = bed;
  const pod = bed.put(bodyId(ctx.data, 'LA' + land, name), 'regular', { x: state.rider.pos.x + 3, y: state.rider.pos.y });
  const model = new SceneModel();
  const list = () => {
    model.tick(state, bed.events.splice(0));
    return model.list(state, 0.5);
  };
  const paint = (item: DrawItem) => {
    const rec = recorder();
    if (land === 2) rec.sink.part = rec.sink.picture;
    expect(layItem(item, rec.sink, undefined, false, state)).toBe(true);
    return rec;
  };
  bed.step();
  const parent = list().find(o => o.kind === 'enemy' && o.id === pod.id)!;
  expect(broodBirth(parent, recorder().sink, state)).toBe(false);
  enemies.kill(state, ctx, pod.id, null);
  if (land === 2) model.tick(state, ctx.takeEvents());
  bed.step();
  const tells = state.hazards.filter(h => h.own['hand'] === 'splitter.birth');
  expect(tells).toHaveLength(count);
  const warnings = list().filter(o => o.kind === 'warning' && tells.some(h => h.id === o.id));
  expect(warnings).toHaveLength(tells.length);
  const points = warnings.map(o => ({ x: o.x, y: o.y }));
  for (const h of tells) {
    expect(h).toMatchObject({ effect: 'none', raw: 0, phase: 'tell', endAt: h.liveAt });
    const mark = warnings.find(o => o.id === h.id)!;
    expect(paint(mark).parts.length).toBeGreaterThan(1);
  }
  const extent = (mark: DrawItem) => Math.max(...paint(mark).parts.map(p => Math.hypot(p.x - mark.x, p.y - mark.y)));
  const outer = warnings.map(extent);
  bed.step(tells[0]!.liveAt - state.clock.tick - 1);
  const last = list().filter(o => o.kind === 'warning' && tells.some(h => h.id === o.id));
  if (land === 2) {
    const shell = list().find(o => o.splitSource?.id === pod.id)!;
    const halves = paint(shell).pictures.filter(p => p.frame === 'field-la2/enemy_la2_bramble_pod_strike');
    expect(halves).toHaveLength(2);
    expect(halves[0]!.x).toBeLessThan(halves[1]!.x);
  }
  expect(last).toHaveLength(count);
  last.forEach((o, i) => expect(extent(o)).toBeLessThan(outer[i]!));
  bed.step();
  const children = state.enemies.filter(e => e.parent === pod.id);
  expect(children).toHaveLength(count);
  const seeds = () => list().filter(o => o.kind === 'enemy' && children.some(e => e.id === o.id));
  const born = seeds();
  expect(born.map(o => ({ x: o.x, y: o.y }))).toEqual(expect.arrayContaining(points));
  const height = (o: DrawItem) => {
    const { pictures, parts } = paint(o);
    if (land === 2) {
      const cuts = pictures.filter(p => p.frame === 'field-la2/enemy_la2_bramble_pod_fall');
      expect(cuts).toHaveLength(3);
      expect(parts.some(p => p.colour === 0xffcf69)).toBe(false);
      return cuts[0]!.sy;
    }
    if (art) {
      const cuts = pictures.filter(p => p.frame.startsWith('field-'));
      expect(cuts.map(p => p.frame.replace(/_stride$/, ''))).toEqual(['field-la' + land + '/' + art]);
      return cuts[0]!.sy;
    }
    expect(pictures).toHaveLength(0);
    return Math.max(...parts.map(p => p.sy));
  };
  if (land === 7) {
    const first = born[0]!;
    const copy = { stage: 3 as const, x: first.x + 2, y: first.y, body: first.look, hazard: -1, step: false };
    const marked = paint({ ...first, glamour: copy });
    expect(marked.parts.some(p => p.shape === 'box' && Math.abs(p.x - copy.x) < first.size)).toBe(true);
    expect(marked.parts.filter(p => p.shape !== 'box')).toEqual(paint({ ...first, glamour: undefined }).parts);
  }
  const low = born.map(height);
  const harmless = () => expect(children.every(e => !e.contact)).toBe(true);
  harmless();
  const rise = ticksOf(behaviourAttackNumber('Split, Splitter on death', 'rise_s'));
  const grace = ticksOf(behaviourAttackNumber('Split, Splitter on death', 'childGrace_s'));
  if (land === 2) expect(grace).toBe(ticksOf(.5));
  bed.step(rise, harmless);
  const standing = seeds();
  expect(standing).toHaveLength(count);
  standing.forEach((o, i) => expect(height(o)).toBeGreaterThan(low[i]!));
  bed.step(grace - rise - 1, harmless);
  if (land === 2) seeds().forEach(height);
  bed.step();
  expect(children.every(e => e.contact && e.contactClass === 'Graze')).toBe(true);
  if (land === 2) for (const o of seeds())
    expect(paint(o).parts.filter(p => p.colour === 0xffcf69)).toHaveLength(2);
});
