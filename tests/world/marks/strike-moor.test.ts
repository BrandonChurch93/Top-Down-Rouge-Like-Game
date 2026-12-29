import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { moorStrike } from '../../../src/world/marks/strike-moor';
import { at, enter, lordFixture, rideRound, rideTo, tick, untilStep } from '../../sim/boss/lords/helpers';
import { recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 3 / 96.4, true, 1 / 96.4);

function paint(item: WorldItem, now: number) {
  const { sink, parts } = recorder(0, now);
  const card = cardOf(item);
  moorStrike(item, card, sink, n, w);
  for (const p of parts) {
    const reach = p.shape === 'disc' ? Math.max(p.sx, p.sy) : Math.hypot(p.sx, p.sy) / 2;
    expect(Math.hypot(p.x - card.x, p.y - card.y) + reach).toBeLessThan(card.r - w.dark);
  }
  return parts;
}

function attack(code: 'B1' | 'B3') {
  const f = lordFixture({ land: 3 });
  enter(f);
  if (code === 'B1') rideRound(f, 2, 0);
  else rideTo(f, at(f.state.boss!.ring!, 0, 1));
  untilStep(f, 'tell', code);
  const scene = new SceneModel();
  const marks = () => {
    scene.tick(f.state, []);
    return scene.list(f.state, 0).filter(i => i.card === code && i.kind === 'hazard' && !i.line && !i.edges);
  };
  const lock = marks();
  expect(lock).toHaveLength(code === 'B1' ? 1 : 2);
  for (const mark of lock) expect(paint(mark, f.state.clock.tick)).toEqual([]);
  const end = Math.max(...lock.map(mark => mark.endAt!));
  const frames: { now: number; item: WorldItem }[] = [];
  while (f.state.clock.tick < end) {
    tick(f);
    const now = f.state.clock.tick;
    for (const mark of marks()) {
      if (mark.form !== 'live' || mark.seen === 'spent') {
        expect(paint(mark, now)).toEqual([]);
      } else frames.push({ now, item: { ...mark } });
    }
  }
  return frames;
}

it('shows both anchor flukes and spray on the single live stamp, never on a spent strike', () => {
  const frames = attack('B1');
  expect(frames).toHaveLength(1);
  const { item, now } = frames[0]!;
  const parts = paint(item, now);
  for (const sign of [-1, 1]) {
    const side = parts.filter(p => (p.x - item.x) * sign > 0);
    expect(side.some(p => p.shape === 'tri')).toBe(true);
    expect(side.some(p => p.shape === 'disc')).toBe(true);
  }
  expect(paint({ ...item, seen: 'spent' }, now)).toEqual([]);
  expect(paint({ ...item, lordMark: undefined }, now)).toEqual([]);
});

it('restarts the mud jets at the far strike after the dry interval, never over the bubble tells', () => {
  const frames = attack('B3');
  const jets = [1, 2].map(beat => frames.filter(f => f.item.strikeBeat === beat));
  expect(jets[1]![0]!.now).toBeGreaterThan(jets[0]!.at(-1)!.now + 1);
  const profiles = jets.map(jet => {
    const first = jet[0]!, middle = jet[Math.floor(jet.length / 2)]!, last = jet.at(-1)!;
    const top = ({ item, now }: typeof first, flags = 0) => {
      const parts = paint({ ...item, flags }, now);
      expect(parts.some(p => p.shape === 'tri')).toBe(true);
      return Math.min(...parts.map(p => p.y - item.y));
    };
    expect(top(middle)).toBeLessThan(top(first));
    expect(top(middle)).toBeLessThan(top(last));
    expect(top(first, REDUCE_MOTION_BIT)).toBeCloseTo(top(middle, REDUCE_MOTION_BIT));
    return top(first);
  });
  expect(profiles[0]).toBeCloseTo(profiles[1]!);
});
