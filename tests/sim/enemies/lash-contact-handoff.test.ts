import { expect, it, onTestFinished } from 'vitest';
import { register, unregister } from '../../../src/world/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { eliteNumber } from '../../../src/sim/enemies/elites/index';
import { makeEliteBed, start, stepWhile } from './elites/bed';
import { elitePainter, houndmasterBody } from '../../../src/world/bodies/big/index';

it('reels only the spent collar over the rider from a landed hit and drops it on interruption', () => {
  const { state, e } = makeEliteBed('Houndmaster');
  const paint = elitePainter(houndmasterBody(), () => ({ wL: 1, hL: 2, ax: .5, ay: .9 }));
  register('enemy', e.body, e.form, paint);
  onTestFinished(() => unregister('enemy', e.body, e.form));
  const model = new SceneModel();
  state.clock.tick += 60;
  e.act = { state: 'strike', since: state.clock.tick, until: state.clock.tick + 14, card: 'Chain-Collar Lash, Houndmaster', dir: { x: 1, y: 0 } };
  const parts = () => model.list(state, 0).filter(i => i.kind === 'enemy' && i.id === e.id && i.windPart && i.lashReturn);
  model.tick(state, []);
  expect(parts()).toHaveLength(0);
  const tick = ++state.clock.tick;
  const pos = { x: 1.75, y: 0 };
  model.tick(state, [{ type: 'riderHit', tick, attack: 'Chain-Collar Lash', from: e.id, pos, class: 'Hit', taken: 1, raw: 1 }]);
  expect(parts()).toHaveLength(1);
  const tips: number[][] = [];
  paint(parts()[0]!, {
    now: tick, picture: () => { throw new Error('second Houndmaster'); },
    add(shape, x, y) { if (shape === 'sector') tips.push([x, y]); },
  });
  expect(tips).toEqual([[pos.x, pos.y]]);
  delete e.act;
  state.clock.tick++;
  model.tick(state, []);
  expect(parts()).toHaveLength(0);
});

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
