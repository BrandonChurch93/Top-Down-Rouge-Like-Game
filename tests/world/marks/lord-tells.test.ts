import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { cardOf, hazard, strikesNow } from '../../../src/world/marks/paint';
import { at, enter, lordFixture, rideTo, ticks, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { recorder } from './raster';

function locked(land: number, phase: number, card: string) {
  const f = lordFixture({ land });
  enter(f);
  rideTo(f, at(f.state.boss!.ring!, 0, 3.3));
  toPhase(f, phase);
  untilStep(f, 'tell', card);
  const model = new SceneModel();
  model.tick(f.state, []);
  const rows = model.list(f.state, 0.5).filter(i => i.kind === 'hazard' && i.card === card && !i.edges && !i.line);
  const paint = (row: WorldItem) => {
    const { parts, sink } = recorder(0.02, f.state.clock.tick + 0.5);
    hazard(row, sink);
    return parts;
  };
  return { f, rows, paint, model };
}

it.each([
  [4, 3, 'D5', [1, 2]],
  [4, 3, 'D7', [1, 1, 2, 2]],
  [5, 3, 'F7', [1, 2]],
  [6, 2, 'A3', [1, 2]],
  [6, 3, 'A7', [1, 2]],
  [7, 3, 'G8', [1, 2]],
  [8, 2, 'R4', [1, 1, 2, 2]],
  [8, 2, 'R5', [1, 2, 3]],
] as const)('paints the strike order of land %i phase %i %s at lock', (land, phase, card, beats) => {
  const { f, rows, paint } = locked(land, phase, card);
  expect(rows.map(row => row.strikeBeat).sort()).toEqual(beats);
  for (const row of rows) {
    expect(row.lordMark).toBe(true);
    if (row.mark === 'boltLine') expect(cardOf(row)).toMatchObject({ kind: 'lane', square: true });
    const original = f.state.hazards.find(h => h.id === row.id)!;
    if (card === 'R5') {
      expect(original.strikeBeat).toBeUndefined();
      expect(row.strikeBeat).toBe(Number(original.own['side']) + 1);
    }
    // Keep the same footprint, t and clipping while removing only the count.
    expect(paint(row)).not.toEqual(paint({ ...row, strikeBeat: undefined }));
  }
});

it('hands all three locked Basin arms to their painter, not to ordinary capsule bolts', () => {
  const { rows, paint } = locked(3, 3, 'B6');
  expect(rows.map(r => r.basinArm).sort()).toEqual(['back', 'forth', 'stem']);
  for (const row of rows) {
    expect(paint(row)).not.toEqual(paint({ ...row, basinArm: undefined }));
    expect(cardOf({ ...row, size2: 0 })).toMatchObject({ square: false });
    expect(cardOf({ ...row, lordMark: undefined })).toMatchObject({ square: false });
  }
});

it('puts the root knot on the Crown in the Oak disk only', () => {
  const { rows, paint } = locked(2, 3, 'W6');
  expect(rows).toHaveLength(3);
  for (const row of rows) {
    const ordinary = paint({ ...row, lordMark: undefined });
    if (cardOf(row).kind === 'round') expect(paint(row)).not.toEqual(ordinary);
    else expect(paint(row)).toEqual(ordinary);
  }
});

it('carries the actual landing and delayed sweep of Hung Chain to the painter in order', () => {
  const { f, rows, paint, model } = locked(6, 2, 'A6');
  expect(rows.map(r => [cardOf(r).kind, r.strikeBeat])).toEqual([['round', 1], ['wedge', 2]]);
  for (const row of rows) expect(paint(row)).not.toEqual(paint({ ...row, strikeBeat: undefined }));

  const drop = rows[0]!.liveAt!;
  function beat(offset: number) {
    ticks(f, drop + offset - f.state.clock.tick);
    model.tick(f.state, []);
    const marks = model.list(f.state, .5).filter(i => i.kind === 'hazard' && i.card === 'A6' && !i.edges && !i.line);
    const fan = marks.find(i => i.strikeBeat === 2)!;
    return {
      live: marks.filter(i => i.form === 'live').map(i => i.strikeBeat),
      wash: paint(fan).find(p => p.shape === 'sector' && p.p1 === 0 && p.sx === 3.1)!.alpha,
      accent: strikesNow(fan, recorder(.02, f.state.clock.tick + .5).sink),
    };
  }
  const landing = beat(0);
  expect(landing.live).toEqual([1]);
  const rebound = beat(24);
  expect(rebound.live).toEqual([]);
  expect(rebound.wash).toBeGreaterThan(landing.wash);
  const before = beat(50);
  expect(before.live).toEqual([]);
  expect(before.wash).toBeGreaterThan(rebound.wash);
  const lance = beat(51);
  expect(lance.live).toEqual([2]);
  expect(lance.wash).toBeGreaterThan(before.wash);
  expect(lance.accent).toBe(true);
  expect(beat(52).accent).toBe(false);
});

it('keeps both eight-piece wakes and the two inward sides of the ice elbow distinct', () => {
  const wakes = locked(3, 2, 'B4');
  expect(wakes.rows.map(r => r.undertowPiece).sort()).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7]);
  const faults = locked(5, 3, 'F5');
  expect(faults.rows.map(r => r.faultSide).sort()).toEqual([-1, 1]);
  for (const row of faults.rows) expect(faults.paint(row)).not.toEqual(faults.paint({ ...row, faultSide: undefined }));
});
