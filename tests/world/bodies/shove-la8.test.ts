import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { bodyId } from '../../../src/sim/enemies/index';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { shoveBendLA8 } from '../../../src/world/bodies/shove-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { cardOf, makeBed, nearOf } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

function praetor(side: 1 | -1) {
  const bed = makeBed(undefined, undefined, side === 1 ? 'LA8.2' : 'LA8.6');
  const rider = bed.state.rider.pos;
  const body = bodyId(bed.data, 'LA8', 'Marble Praetor');
  const e = bed.put(body, 'regular', { x: rider.x-nearOf(cardOf('Shield Shove'))*side, y: rider.y });
  e.slowMult = 0;
  for (let i = 0; i < bed.ctx.ticks(3) && !e.act; i++) bed.step();
  expect(e.act).toMatchObject({ state: 'tell', card: 'Shield Shove, Heavy Shieldbearer' });
  const draw = (flags = 0, deadAt?: number) => {
    const act = e.act!;
    const tell = act.state === 'tell';
    const body = item('enemy', { state: act.state, card: act.card, stateSince: act.since, until: act.until,
      angle: Math.atan2(act.dir.y, act.dir.x), flags, deadAt });
    const key = (side === 1 ? 'field-la8/' : 'field-la8-tough/') + 'enemy_la8_marble_praetor_' +
      (tell ? 'tell' : 'strike');
    const { sink } = recorder(0, bed.state.clock.tick);
    const w = side*141/192, rot = side*(tell ? -.16 : .24);
    const bend = shoveBendLA8(body, sink, key, 0, 0, w, 1, rot);
    if (!bend) return;
    const row = tell ? .43 : .49;
    const star = w*(tell ? .06 : .33);
    return { boot: bendWeight(bend, -.09), advance: side*(star*(Math.cos(rot)-1) +
      row*Math.sin(rot) + bend.dx*bendWeight(bend, -row)) };
  };
  return { bed, e, draw };
}

it('holds a static loaded star plate for the entire unmarked quiet standing tell', ({ onTestFinished }) => {
  const { bed, e } = praetor(1);
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  const key = 'field-la8/' + e.body;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const scene = new SceneModel();
  const until = e.act!.until;
  let first: Float32Array | undefined;
  while (bed.state.clock.tick < until) {
    scene.tick(bed.state, []);
    const row = scene.list(bed.state, 1).find(o => o.kind === 'enemy' && o.id === e.id)!;
    const { sink } = recorder(0, bed.state.clock.tick);
    let painted = false;
    sink.picture = (frame, _x, _y, w, h, rot, _t, _a, ax, ay, _add, _clip, bend) => {
      if (frame !== key) return;
      expect(bend?.pins).toBeDefined();
      const { positions, uvs } = recoilChart(bend!, w, h, rot, ax!, ay!);
      const shift = (x: number, y: number) => {
        const i = uvs.findIndex((u, j) => !(j%2) && u === Math.fround(x/141) && uvs[j+1] === Math.fround(y/192));
        expect(i).toBeGreaterThanOrEqual(0);
        return positions[i]! * 141/w - (x-70.5);
      };
      expect(shift(109, 112)).toBeLessThan(-18);
      expect(shift(46, 151)).toBeCloseTo(0);
      expect(shift(96, 180)).toBeCloseTo(0);
      first ??= positions;
      expect(Array.from(positions)).toEqual(Array.from(first, p => expect.closeTo(p, 5)));
      painted = true;
    };
    fieldPainter(row.look)!({ ...row, flags: row.flags | FLAG.reduceMotion }, sink);
    expect(painted).toBe(true);
    bed.step();
  }
  expect(e.act?.state).toBe('strike');
});

it.each([1, -1] as const)('holds the boot and shoves on the locked bearing (%i) until guard drops', side => {
  const { bed, e, draw } = praetor(side);
  bed.step(e.act!.until-bed.state.clock.tick-1);
  expect(draw()!.boot).toBe(0);
  expect(draw()!.advance).toBeLessThan(0);
  bed.step();
  expect(e.act!.state).toBe('strike');
  expect(draw()!.boot).toBe(0);
  expect(draw()!.advance).toBeGreaterThan(0);
  bed.step(e.act!.until-bed.state.clock.tick);
  expect(e.act!.state).toBe('recover');
  expect(draw()).toBeUndefined();
});

it('does not keep driving a quiet, held or cancelled Praetor', () => {
  const { bed, e, draw } = praetor(1);
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  expect(draw(0, bed.state.clock.tick)).toBeUndefined();
  e.stunUntil = bed.state.clock.tick+3;
  bed.step();
  expect(draw(FLAG.stunned)).toBeUndefined();
});
