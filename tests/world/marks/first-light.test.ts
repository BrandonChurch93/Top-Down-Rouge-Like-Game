import { expect, it } from 'vitest';
import { hazardLook } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazard } from '../../../src/world/marks/paint';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { at, enter, hazards, lordFixture, rideTo, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inPart, item, recorder } from './raster';

it('leaves First Light’s second pair open until the handover, including the over-body passes', () => {
  const n = paintNumbers();
  function draw(strikeBeat: number, t: number, form = 'tell') {
    const ring = item('hazard', { card: 'R6', look: hazardLook('sector', 'Crushing'), form,
      strikeBeat, mark: strikeBeat === 2 ? 'cone' : undefined, size: 9, size2: 1.5, arc: Math.PI / 4, t,
      paintCut: { ring: { x: 0, y: 0, r: 9 } } });
    const { sink, parts } = recorder();
    hazard(ring, sink);
    hazard({ ...ring, line: true }, sink);
    hazard({ ...ring, edges: true }, { ...sink, riderBox: () => null, coverBox: () => null });
    return parts;
  }
  const preview = draw(2, 0);
  expect(preview.some(p => p.colour === n.palette.fill)).toBe(false);
  expect(preview.some(p => inPart(p, 4, 0))).toBe(false);
  for (const colour of [n.edge, n.palette.bright]) {
    const dashes = preview.filter(p => p.shape === 'box' && p.colour === colour && p.rot > 0);
    expect(dashes.length).toBeGreaterThan(1);
    const [a, b] = dashes;
    expect(preview.some(p => inPart(p, (a!.x + b!.x) / 2, (a!.y + b!.y) / 2))).toBe(false);
  }
  for (const parts of [draw(1, 0), draw(2, 0.01), draw(2, 1, 'live')]) {
    expect(parts.some(p => inPart(p, 4, 0))).toBe(true);
    expect(parts.some(p => inPart(p, 0, 0))).toBe(false);
  }
});

it('draws both First Light sweeps only as far as their live front, with a safe handover and centre', () => {
  const f = lordFixture({ land: 8 });
  enter(f);
  const ring = f.state.boss!.ring!;
  rideTo(f, at(ring, 0, 3.3));
  toPhase(f, 3);
  untilStep(f, 'tell', 'R6');
  const pair = hazards(f).filter(h => h.card === 'R6');
  const first = pair.find(h => h.strikeBeat === 1)!;
  const second = pair.find(h => h.strikeBeat === 2)!;
  const model = new SceneModel();
  const n = paintNumbers();
  function ground() {
    model.tick(f.state, []);
    return model.list(f.state, 0).filter(row =>
      row.kind === 'hazard' && row.card === 'R6' && !row.line && !row.edges);
  }
  const preview = ground().filter(row => row.strikeBeat === 2);
  expect(preview).toHaveLength(2);
  for (const row of preview) {
    expect(row).toMatchObject({ mark: 'cone', form: 'tell', t: 0, size: ring.r });
    const { parts, sink } = recorder(.02, f.state.clock.tick);
    hazard(row, sink);
    expect(parts.some(p => p.colour === n.palette.fill)).toBe(false);
    const notches = parts.filter(p => p.shape === 'annulus' && p.colour === n.palette.bright);
    expect(new Set(notches.map(p => Math.round(1000 * Math.hypot(p.x - ring.x, p.y - ring.y)))).size).toBe(2);
    for (const p of notches) {
      expect(p.p0).toBeGreaterThan(0);
      expect(parts.some(q => inPart(q, p.x, p.y))).toBe(false);
    }
  }
  untilStep(f, 'strike', 'R6');
  const front = [0, 0];
  let safe = 0;
  while (f.state.clock.tick < second.endAt) {
    const now = f.state.clock.tick;
    const rows = ground();
    const live = rows.filter(row => row.form === 'live' && row.seen !== 'spent');
    if (now >= first.endAt && now < second.liveAt) {
      expect(live).toHaveLength(0);
      expect(rows.filter(row => row.strikeBeat === 2 && row.form === 'tell')).toHaveLength(2);
      safe++;
    } else {
      expect(live).toHaveLength(2);
      const beat = now < second.liveAt ? 1 : 2;
      for (const row of live) {
        const shape = pair.find(h => h.id === row.id)!.shape;
        if (shape.kind !== 'sector') throw new Error('First Light needs a sector');
        expect(row.strikeBeat).toBe(beat);
        expect(row.size).toBeCloseTo(shape.rOuter);
        expect(row.size2).toBeCloseTo(shape.rInner);
        expect(row.mark).toBeUndefined();
        const { parts, sink } = recorder(.02, now);
        hazard(row, sink);
        expect(parts.some(p => inPart(p, ring.x, ring.y))).toBe(false);
        const gold = parts.filter(p => p.colour === 0xffdb73);
        if (row.size > 3) expect(gold.length).toBeGreaterThan(0);
        for (const p of gold) {
          const r = Math.hypot(p.x - ring.x, p.y - ring.y);
          expect(r).toBeGreaterThan(shape.rInner);
          expect(r).toBeLessThan(shape.rOuter);
          front[beat - 1] = Math.max(front[beat - 1]!, r);
        }
      }
    }
    tick(f);
  }
  expect(safe).toBeGreaterThanOrEqual(f.ctx.ticks(2));
  expect(front[0]).toBeGreaterThan(ring.r - 1);
  expect(front[1]).toBeCloseTo(front[0]!);
});
