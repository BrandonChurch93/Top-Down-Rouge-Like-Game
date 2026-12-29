import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { layItem } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { SceneModel } from '../../../src/scenes/level/model';
import { bendWeight } from '../../../src/scenes/level/bend';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { shellSnapBend } from '../../../src/world/bodies/shell-snap';
import { FLAG } from '../../../src/world/sheets/words';
import { recorder } from '../../scenes/level/run';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';

it('unmarked Shell Snap loads, closes on the locked side and settles without moving the roots', () => {
  const bed = makeBed(1, VIEW_OF_ONE, 'LA2.3');
  const { state, ctx } = bed;
  const pod = bed.put(bodyId(ctx.data, 'LA2', 'Bramble Pod'), 'regular', { x: state.rider.pos.x + 0.69, y: state.rider.pos.y });
  const scene = new SceneModel();
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const key = 'field-la2/' + pod.body;
  const at = () => {
    scene.tick(state, bed.events.splice(0));
    return scene.list(state, 0).find(o => o.kind === 'enemy' && o.id === pod.id)!;
  };
  const pose = (suffix: string, rot: number, flags = 0) => {
    const item = at();
    return shellSnapBend({ ...item, flags: item.flags | flags }, { ...recorder().sink, now: state.clock.tick },
      key + suffix, item.x, item.y, -1, 1, rot);
  };
  // The torso lean alone cannot open or pinch the painted seed cavity.
  const opening = () => {
    const item = at();
    const motions: number[] = [];
    const picture: WorldSink['picture'] = (frame, _x, _y, _w, _h, _rot, _tint, _alpha, _ax, _ay, _add, _cut, bend) => {
      if (!frame.endsWith(pod.body + '_' + pod.act!.state)) return;
      const pins = bend?.pins;
      if (!pins) return;
      for (const p of pins.points) {
        if (p.v === 1) expect([p.du, p.dv]).toEqual([0, 0]);
        if (Math.abs(p.u - .68) < .03 && p.dv !== 0) motions.push(p.dv);
      }
    };
    layItem(item, { ...recorder().sink, now: state.clock.tick, picture }, undefined, false, state);
    expect(motions.length).toBeGreaterThanOrEqual(2);
    expect(motions[0]! * motions[motions.length - 1]!).toBeLessThan(0);
    return motions[motions.length - 1]! - motions[0]!;
  };
  for (let i = 0; i < 300 && !pod.act; i++) bed.step();
  expect(pod.act?.state).toBe('tell');
  expect(state.hazards.some(h => h.ownerId === pod.id && h.phase === 'tell')).toBe(false);
  bed.step(Math.floor((pod.act!.until - state.clock.tick) / 3));
  const brace = opening();
  bed.step(pod.act!.until - state.clock.tick - 1);
  expect(opening()).toBeGreaterThan(brace);
  const load = pose('_tell', 0.16)!;
  expect(load.dx - load.to * Math.sin(0.16)).toBeGreaterThan(0);
  expect(bendWeight(load, 0)).toBe(0);
  expect(pose('_tell', 0, FLAG.reduceMotion)).toBeUndefined();
  state.rider.pos.x = pod.pos.x + 2;
  bed.step();
  expect(pod.act?.state).toBe('strike');
  const bite = pose('_strike', -0.24)!;
  expect(bite.dx - bite.to * Math.sin(-0.24)).toBeLessThan(0);
  expect(bendWeight(bite, 0)).toBe(0);
  const first = opening();
  bed.step(Math.floor((pod.act!.until - state.clock.tick) / 2));
  const pinch = opening();
  expect(pinch).toBeLessThan(first);
  expect(pinch).toBeLessThan(0);
  bed.step(pod.act!.until - state.clock.tick - 1);
  expect(opening()).toBeGreaterThan(pinch);
  bed.step(pod.act!.until - state.clock.tick);
  expect(pod.act?.state).toBe('recover');
  const droop = pose('_strike', 0)!;
  bed.step(pod.act!.until - state.clock.tick - 1);
  const settled = pose('', 0)!;
  expect(Math.abs(settled.dx)).toBeLessThan(Math.abs(droop.dx));
  expect(settled.dy).toBeLessThan(droop.dy);
  bed.step();
  expect(pose('', 0)).toBeUndefined();
});
