import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../src/contracts/world';
import { SceneModel } from '../../src/scenes/level/model';
import { asWorldItem } from '../../src/scenes/level/kinds';
import { strikesNow } from '../../src/world/marks/paint';
import { paintPharaohSeam } from '../../src/world/bodies/pharaoh-seam';
import { FLAG } from '../../src/world/sheets/words';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { enter, lordFixture, tick, toPhase } from '../sim/boss/lords/helpers';
import { inRange, toTell } from '../sim/boss/lords/lord-suite';

it('keeps the D3 crown on the moving seam until the first live column, not the strike cut', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const tell = 'field-la4/enemy_la4_pharaoh_of_dust_phase2_tell';
  hold(pack);
  onTestFinished(() => drop(pack));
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
    const mouth = list.find(x => x.kind === 'hazard' && x.id === ring.id && !x.edges && !x.line);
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
      if (!live) {
        expect(mouth!.liveAt).toBe(now);
        expect(strikesNow(asWorldItem(mouth!), sink)).toBe(true);
      }
      expect(paint(row)).toBe(false);
      expect(pictures).toHaveLength(0);
      expect(row.x).toBeCloseTo(ring.shape.x);
      expect(row.y).toBeCloseTo(ring.shape.y);
      live = true;
    } else {
      expect(live).toBe(false);
      expect(paint(row)).toBe(true);
      const [frame, x, y, width, , , , , , anchor, , cut] = pictures[0]!;
      expect(frame).toBe(tell);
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
        expect(mouth!.t).toBeLessThan(1);
        expect(cut).toBeGreaterThan(.6);
        if (!buried) {
          const lip = pictures.find(p => p[0] === 'floor-la4/wind_0')!;
          expect(lip.slice(1, 3)).toEqual([x, y]);
          expect(lip[3]).toBeGreaterThan(.33 * Math.abs(width));
          expect(lip[4]).toBeLessThan(anchor!);
          pictures.length = 0;
          paintPharaohSeam(row, { ...sink, riderBox: () => ({
            x0: x + lip[3]*.45, x1: x + 1, y0: y - .1, y1: y + .1,
          }) }, key, x, y, width, 1, .12, 0xffffff, 1);
          expect(pictures.some(p => p[0] === lip[0])).toBe(false);
          expect(pictures[0]![11]).toBe(cut);
          pictures.length = 0;
          paint({ ...row, flags: row.flags | FLAG.hitTint, hitAt: now });
          expect(pictures[1]![0]).toBe(tell);
          expect(pictures[1]![11]).toBe(cut);
        }
        buried = true;
      }
    }
    tick(f);
  }
  expect([trail, buried, live]).toEqual([true, true, true]);
});
