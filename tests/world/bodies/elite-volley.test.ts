import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { eliteVolleyBend } from '../../../src/world/bodies/elite-volley';
import { FLAG } from '../../../src/world/sheets/words';
import { recorder } from '../../scenes/level/run';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';

it.each([
  [2, 'Thorn Archer', 'Fan Shot, elite Skirmisher'],
  [3, 'Venom Toad', 'Acid Glob and Puddle, LA3 Venom Toad'],
  [2, 'Spore Puff', 'Deep Fuse, elite Sapper'],
] as const)('LA%i assigned elite %s peaks on its real release, %s', (land, name, card) => {
  const bed = makeBed(1, VIEW_OF_ONE, `LA${land}.3`);
  const { state, ctx } = bed;
  const unit = bed.put(bodyId(ctx.data, 'LA' + land, name), 'elite', { x: state.rider.pos.x - 4, y: state.rider.pos.y });
  const scene = new SceneModel();
  const step = (n = 1) => bed.step(n, () => scene.tick(state, bed.events.splice(0)));
  const body = () => scene.list(state, 0).find(o => o.kind === 'enemy' && o.id === unit.id);
  const pose = () => {
    const item = body()!;
    expect(item.card).toBe(card);
    const key = 'field-la' + land + '/' + item.look + '_' + item.state;
    const sink = { ...recorder().sink, now: state.clock.tick };
    const draw = (form: string, flags = item.flags) =>
      eliteVolleyBend({ ...item, form, flags }, sink, key, item.x, item.y, 1, 1, 0);
    expect(draw('regular')).toBeUndefined();
    expect(draw('namedElite')).toBeUndefined();
    expect(draw('elite', FLAG.reduceMotion)).toBeUndefined();
    return draw(item.form)!;
  };
  for (let i = 0; i < 360 && !unit.act; i++) step();
  expect(unit.act?.state).toBe('tell');
  const deep = name === 'Spore Puff';
  const until = unit.act!.until;
  const marks = state.hazards.filter(h => h.ownerId === unit.id && h.phase === 'tell' && h.liveAt === until);
  expect(marks).toHaveLength(deep ? 2 : 3);
  step(Math.floor((until - state.clock.tick) / 4));
  const brace = pose();
  step(until - state.clock.tick - 1);
  const ready = pose();
  expect(ready.dy).toBeLessThan(brace.dy);
  step();
  if (deep) {
    expect(unit.gone).toBe(true);
    expect(marks.map(h => h.shape.kind).sort()).toEqual(['circle', 'ring']);
    expect(body()?.deadAt !== undefined || !body()).toBe(true);
  } else {
    expect(state.hazards.filter(h => h.ownerId === unit.id && h.own['hand'] === 'skirmisher.shot')).toHaveLength(3);
    expect(ready.dx).toBeLessThan(0);
    expect(pose().dx).toBeGreaterThan(0);
    step(Math.floor((unit.act!.until - state.clock.tick) / 2));
    expect(pose().dx).toBeLessThan(0);
  }
});
