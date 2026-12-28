import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { eliteNumber } from '../../../src/sim/enemies/elites/index';
import { makeEliteBed, start, stepWhile } from './elites/bed';

it('hands only the moving Chain-Collar Lash head to the live ground pass', () => {
  const heading = 'Chain-Collar Lash, Houndmaster';
  const bed = makeEliteBed('Houndmaster');
  bed.rider((eliteNumber(heading, 'rangeFrom_L') + eliteNumber(heading, 'range_L')) / 2, 0);
  start(bed, heading);
  const h = bed.hazards().find(h => h.card === heading)!;
  const model = new SceneModel();
  const rows = () => model.list(bed.state, .5).filter(it => it.kind === 'hazard' && it.id === h.id);
  const check = (live: boolean) => {
    const listed = rows();
    expect(listed.filter(it => !it.line)).toHaveLength(1);
    expect(listed.some(it => it.edges)).toBe(true);
    for (const it of listed) {
      expect(it.liveCapsule).toBeUndefined();
      expect(it.rushLand).toBeUndefined();
      if (live && !it.line) {
        const { kind, ...box } = h.shape;
        expect(kind).toBe('box');
        expect(it.liveBox).toMatchObject(box);
      } else expect(it.liveBox).toBeUndefined();
    }
  };

  expect(h.phase).toBe('tell');
  expect(h.mark?.kind).toBe('chevrons');
  const warning = structuredClone(h.mark!.shape);
  check(false);
  stepWhile(bed, () => h.phase === 'tell', () => bed.step(), 'live lash');
  expect(h.phase).toBe('live');
  expect(h.shape).not.toEqual(warning);
  check(true);
  const first = structuredClone(h.shape);
  bed.step();
  expect(h.phase).toBe('live');
  expect(h.mark!.shape).toEqual(warning);
  expect(h.shape).not.toEqual(first);
  check(true);

  h.seen = 'spent';
  check(false);
  bed.step(h.endAt - bed.state.clock.tick);
  expect(rows()).toHaveLength(0);
});
