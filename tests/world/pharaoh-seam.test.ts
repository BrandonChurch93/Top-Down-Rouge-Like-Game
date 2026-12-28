import { expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../src/contracts/world';
import { SceneModel } from '../../src/scenes/level/model';
import { paintPharaohSeam } from '../../src/world/bodies/pharaoh-seam';
import { FLAG } from '../../src/world/sheets/words';
import { enter, lordFixture, tick, toPhase } from '../sim/boss/lords/helpers';
import { inRange, toTell } from '../sim/boss/lords/lord-suite';

it('keeps the D3 crown on the moving seam until the first live column, not the strike cut', () => {
  const f = lordFixture({ land: 4 });
  const body = enter(f);
  toPhase(f, 2);
  toTell(f, 'D3', () => inRange(f));
  const { state, ctx } = f;
  const scene = new SceneModel();
  const ring = state.hazards.find(h => h.ownerId === body.id && h.own['card'] === 'D3')!;
  if (ring.shape.kind !== 'circle') throw Error('missing D3 mouth');
  const start = state.clock.tick;
  let trail = false, buried = false, live = false;
  for (let i = 0; i < ctx.ticks(5); i++) {
    const now = state.clock.tick;
    state.run.gateTick = now;
    scene.tick(state, ctx.takeEvents());
    const list = scene.list(state, .5);
    const row = list.find(x => x.kind === 'enemy' && x.id === body.id)!;
    const key = 'field-la4/' + row.look + '_phase2_' + row.state;
    const pictures: Parameters<WorldSink['picture']>[] = [];
    const sink: WorldSink = {
      now: now + .5, add() { throw Error('no extra danger marks'); },
      picture(...args) { pictures.push(args); },
    };
    const paint = (item: WorldItem) =>
      paintPharaohSeam(item, sink, key, item.x, item.y, -285/320, 1, .12, 0xffffff, 1);
    if (row.state === 'recovery') {
      expect(paint(row)).toBe(false);
      break;
    }
    if (ring.phase === 'live') {
      expect(paint(row)).toBe(false);
      expect(pictures).toHaveLength(0);
      expect(row.x).toBeCloseTo(ring.shape.x);
      expect(row.y).toBeCloseTo(ring.shape.y);
      live = true;
    } else {
      expect(live).toBe(false);
      expect(paint(row)).toBe(true);
      const [frame, x, y, width, , , , , , anchor, , cut] = pictures[0]!;
      expect(frame).toBe(key);
      expect(width).toBeLessThan(0);
      expect(anchor! + cut!).toBeCloseTo(1);
      expect(anchor).toBeGreaterThan(.3);
      if (row.state === 'tell' && now > start + 2) {
        const seam = list.find(v => v.kind === 'warning' && v.shape === 'capsule' && v.liveAt === start)!;
        expect(x).toBeCloseTo(seam.x2!);
        expect(y).toBeCloseTo(seam.y2!);
        trail = true;
      }
      if (row.state === 'strike') {
        expect(cut).toBeGreaterThan(.6);
        if (!buried) {
          pictures.length = 0;
          paint({ ...row, flags: row.flags | FLAG.hitTint, hitAt: now });
          expect(pictures[1]![0]).toBe(key);
          expect(pictures[1]![11]).toBe(cut);
        }
        buried = true;
      }
    }
    tick(f);
  }
  expect([trail, buried, live]).toEqual([true, true, true]);
});
