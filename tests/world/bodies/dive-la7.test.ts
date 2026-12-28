import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { diveBendLA7 } from '../../../src/world/bodies/dive-la7';
import { wingBeat } from '../../../src/world/bodies/wing-clock';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it('flutters above the hooks on both free-orbit cuts until the dive commits', () => {
  for (const level of [4, 6]) {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    bed.state.meta.level = { ...bed.state.meta.level, land: 7, level };
    const { x, y } = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA7', 'Gorget Moth'), 'regular', { x: x - 6, y });
    const scene = new SceneModel();
    const base = (level === 6 ? 'field-la7-tough/' : 'field-la7/') + e.body;
    const signs = new Set<number>();
    for (let i = 0; i < bed.ctx.ticks(8); i++) {
      bed.step();
      scene.tick(bed.state, []);
      const q = scene.list(bed.state, 1).find(v => v.kind === 'enemy' && v.id === e.id);
      if (!q) continue;
      const sink = recorder(0, bed.state.clock.tick).sink;
      const draw = (patch: Partial<typeof q> = {}, key = base) =>
        diveBendLA7({ ...q, ...patch }, sink, key, q.x, q.y, 1.58, 1, 0);
      if (e.act) {
        expect(draw()).toBeUndefined();
        break;
      }
      const raised = wingBeat(q, bed.state.clock.tick).cycle < .5;
      const bend = draw({}, raised ? base + '_stride' : base)!;
      expect(bend.from).toBeCloseTo((raised ? 66 : 77) / 121 - 1);
      expect(bend.to).toBeLessThan(bend.from);
      expect(draw({ heldSince: bed.state.clock.tick })).toBeUndefined();
      expect(draw({ flags: FLAG.reduceMotion })).toBeUndefined();
      expect(draw({ state: 'tell' })).toBeUndefined();
      signs.add(Math.sign(bend.dy));
    }
    expect(signs).toContain(-1);
    expect(signs).toContain(1);
    expect(e.act?.card).toBe('Dive, Flier');
  }
});

it('sweeps through arrival then beats at rest and in pursuit without pulling the hooks', () => {
  const look = 'enemy_la7_gorget_moth';
  for (const speed of [0, 2]) {
    const q = item('enemy', { look, form: 'regular', since: 0, speed });
    const cuts = new Set<string>();
    let low = 0, high = 0;
    for (let now = 0; now < 24 + (speed ? 30 : 45); now++) {
      const { cycle, arrival } = wingBeat(q, now);
      const key = 'field-la7/' + look + (cycle < .5 ? '_stride' : '');
      const draw = (face: number) => diveBendLA7(q, recorder(0, now).sink, key, 0, 0, face * 1.58, 1, 0)!;
      const bend = draw(1);
      expect(bend.from).toBeLessThan(80 / 121 - 1);
      expect(draw(-1).dx).toBeCloseTo(-bend.dx);
      if (now === 0) expect(bend.dx).toBeLessThan(-.09);
      if (now === 12) expect(bend.dx).toBeGreaterThan(0);
      if (arrival < 1) continue;
      cuts.add(key);
      low = Math.max(low, bend.dy);
      high = Math.min(high, bend.dy);
    }
    expect(cuts.size).toBe(2);
    expect(high).toBeLessThan(-.08);
    expect(low).toBeGreaterThan(.08);
  }
});

function moth(level: number) {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.meta.level = { ...bed.state.meta.level, land: 7, level };
  const { x, y } = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA7', 'Gorget Moth'), 'regular', { x: x - 2, y });
  for (let i = 0; !e.act && i < bed.ctx.ticks(5); i++) bed.step();
  const ring = bed.state.hazards.find(h => h.ownerId === e.id && h.mark?.kind === 'dive')!;
  function bend(face = 1, flags = 0) {
    const a = e.act!, now = bed.state.clock.tick;
    const cut = a.state === 'tell' ? '_tell' : a.state === 'strike' || now - a.since < 6 ? '_strike' : '';
    const key = (level === 6 ? 'field-la7-tough/' : 'field-la7/') + e.body + cut;
    const body = item('enemy', { form: e.form, card: a.card, state: a.state, stateSince: a.since,
      until: a.until, flags });
    return diveBendLA7(body, recorder(0, now).sink, key, 0, 0, face * 1.3, .82, face * .12);
  }
  return { bed, e, ring, bend };
}

it.each([4, 6])('banks and drops the painted Moth onto the live ring at level %i', level => {
  const { bed, e, ring, bend } = moth(level);
  const tell = e.act!;
  bed.step(Math.floor((tell.until - tell.since) / 2));
  const bank = bend()!;
  expect(bank.dy).toBeLessThan(0);
  expect(bend(-1)!.dx).toBeCloseTo(-bank.dx);
  expect(bend(1, FLAG.reduceMotion)).toBeUndefined();
  bed.step(tell.until - bed.state.clock.tick);
  const high = bend()!;
  expect(high.dx).toBeLessThan(bank.dx);
  bed.step(ring.liveAt - bed.state.clock.tick - 1);
  expect(bend()!.dy).toBeGreaterThan(high.dy);
  expect(bend()!.dy).toBeLessThan(0);
  bed.step();
  expect(bend()!.dy).toBeGreaterThan(0);
  expect(bend()!.dx).toBeGreaterThan(0);
  expect(bend(1, FLAG.reduceMotion)).toBeUndefined();
});

it('a root in descent skips the rake even during the held strike cut', () => {
  const { bed, e, ring, bend } = moth(6);
  bed.step(ring.liveAt - bed.state.clock.tick - 2);
  sharedStatus(e).rootUntil = ring.liveAt + 1;
  e.slowMult = 0;
  bed.step();
  expect(e.act!.state).toBe('recover');
  expect(bend()!.dx).toBeLessThan(0);
  bed.step();
  expect(bend()!.dx).toBeLessThan(0);
  bed.step(Math.floor((e.act!.until - bed.state.clock.tick) / 2));
  expect(bend()!.dy).toBeLessThan(0);
});
