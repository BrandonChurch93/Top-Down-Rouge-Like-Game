import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { bendWeight, recoilBounds } from '../../../src/scenes/level/bend';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { glamourCopies } from '../../../src/world/bodies/glamour-copy';
import { meleeBendLA7 } from '../../../src/world/bodies/melee-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

function encounter(name: string, level: number, form: 'regular' | 'event' = 'regular') {
  const dog = name === 'Gloam Hound';
  const bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.meta.level = { ...bed.state.meta.level, land: 7, level };
  const rider = bed.state.rider;
  rider.facing = -1;
  rider.dir = { x: -1, y: 0 };
  const e = bed.put(bodyId(bed.data, 'LA7', name), form,
    { x: rider.pos.x + (dog ? 1.6 + bed.state.view.w / 6 : -.65), y: rider.pos.y });
  let copy;
  for (let i = 0; !e.act && i < bed.ctx.ticks(8); i++) {
    bed.step();
    copy ??= glamourCopies(bed.state, 1)?.get(e.id);
  }
  const tell = e.act!;
  expect(tell.state).toBe('tell');
  function bend(flags = 0, glamour = glamourCopies(bed.state, 1)?.get(e.id)) {
    const a = e.act!, now = bed.state.clock.tick;
    const cut = a.state === 'tell' ? '_tell' : a.state === 'strike' || now - a.since < 6 ? '_strike' : '';
    const key = (level === 6 ? 'field-la7-tough/' : 'field-la7/') + e.body + cut;
    const body = item('enemy', { look: e.body, form: e.form, state: a.state, stateSince: a.since, until: a.until,
      card: a.card, flags, glamour, angle: Math.atan2(a.dir.y, a.dir.x), deadAt: e.gone ? now : undefined });
    return meleeBendLA7(body, recorder(0, now).sink, key, 0, 0, dog ? -1.3 : .9, 1, 0);
  }
  bed.step(tell.until - tell.since - 1);
  expect(bend(FLAG.reduceMotion)).toBeUndefined();
  expect(bend()!.dx * tell.dir.x).toBeLessThan(0);
  return { bed, e, bend, copy };
}

it('points the crouched Gloam Hound muzzle toward the locked Cut-in, not back up the lane', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const { bed, e } = encounter('Gloam Hound', 1);
  const a = e.act!;
  // Same late tell and facing, opposite slopes. No floor mark shows this lock.
  const nose = (angle: number) => {
    const { sink } = recorder(0, bed.state.clock.tick);
    let y: number | undefined;
    sink.picture = (key, _x, foot, w, h, rot, _rgb, _alpha, ax, ay, _add, _cut, bend) => {
      if (!key.endsWith('gloam_hound_tell') || !bend) return;
      // The nose in the 192 x 150 crouch sits at the right edge, above the front paw.
      const row = (.81 - ay!) * h;
      const tip = bend.pins
        ? recoilBounds(recoilChart(bend, w, h, rot, ax!, ay!, .95, .76, .99, .81)).y1
        : (.95 - ax!) * w * Math.sin(rot) + row * Math.cos(rot) + bendWeight(bend, row) * bend.dy;
      y = (foot + tip) / h;
    };
    fieldPainter(e.body)!(item('enemy', { look: e.body, form: e.form, facing: -1, size: e.radius,
      state: a.state, stateSince: a.since, until: a.until, card: a.card, angle }), sink);
    return y!;
  };
  expect(nose(2)).toBeGreaterThan(nose(-2));
});

it.each(['Redcap Cutthroat', 'Gloam Hound'])('carries the event %s from its loaded tell through impact', name => {
  const { bed, e, bend } = encounter(name, 1, 'event');
  expect(e.act!.card).toBe(name === 'Gloam Hound' ? 'Cut-in, Pack Flanker' : 'Hook, Swarmer');
  bed.step();
  const attack = e.act!;
  expect(attack.state).toBe('strike');
  bed.step(Math.floor((attack.until - attack.since) / 2));
  expect(bend()!.dx * attack.dir.x).toBeGreaterThan(0);
  expect(bend(FLAG.stunned)).toBeUndefined();
});

it('leaves a crossing Redcap without an attack alone', () => {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.meta.level = { ...bed.state.meta.level, land: 7, level: 1 };
  const { x, y } = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA7', 'Redcap Cutthroat'), 'event', { x: x - .65, y }, 1, { x: 1, y: 0 });
  bed.step();
  expect(e.act).toBeUndefined();
  const body = item('enemy', { look: e.body, form: e.form });
  expect(meleeBendLA7(body, recorder(0, bed.state.clock.tick).sink, 'field-la7/' + e.body, 0, 0, 1, 1, 0)).toBeUndefined();
});

it.each([1, 6])('keeps the Cut-in hidden through Glamour and skids immediately on root, level %i', level => {
  const { bed, e, bend, copy } = encounter('Gloam Hound', level);
  expect(copy).toBeDefined();
  expect(bend(0, copy)).toBeUndefined();
  bed.step();
  const bite = e.act!;
  expect(bite.state).toBe('strike');
  bed.step(Math.floor((bite.until - bite.since) / 2));
  expect(bend()!.dx * bite.dir.x).toBeGreaterThan(0);
  sharedStatus(e).rootUntil = bite.until;
  e.slowMult = 0;
  bed.step();
  expect(e.act!.state).toBe('recover');
  expect(bend()!.dx * bite.dir.x).toBeLessThan(0);
});

it.each([1, 6])('brings the sickle up over planted boots then pitches forward, level %i', level => {
  const { bed, e, bend } = encounter('Redcap Cutthroat', level);
  bed.step();
  const hook = e.act!;
  expect(hook.state).toBe('strike');
  const low = bend()!;
  expect(low.from).toBeLessThan(-.14);
  bed.step(hook.until - hook.since - 1);
  expect(bend()!.dy).toBeLessThan(low.dy - .1);
  bed.step();
  const recover = e.act!;
  expect(recover.state).toBe('recover');
  bed.step(Math.floor((recover.until - recover.since) / 2));
  expect(bend()!.dy).toBeGreaterThan(0);
});

it('cancels a loaded Hook on death', () => {
  const { bed, e, bend } = encounter('Redcap Cutthroat', 1);
  enemies.kill(bed.state, bed.ctx, e.id, null);
  expect(bend()).toBeUndefined();
});
