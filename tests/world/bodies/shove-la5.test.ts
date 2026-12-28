import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { blankItem, bodyLook } from '../../../src/scenes/level/kinds';
import { bodyDef, bodyId, enemies } from '../../../src/sim/enemies/index';
import { shoveBendLA5 } from '../../../src/world/bodies/shove-la5';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';

function huskarl(face: number) {
  const bed = makeBed(), { state, data } = bed;
  const id = bodyId(data, 'LA5', 'Icebound Huskarl');
  const def = bodyDef(data, id, 'regular');
  const card = def.cards.find(c => c.heading === 'Shield Shove, Heavy Shieldbearer')!;
  const d = (def.radius + data.number('rider_hurt_radius_L') + card.rangeL)/2;
  const rider = state.rider.pos;
  const e = bed.put(id, 'regular', { x: rider.x - face*d, y: rider.y });
  e.slowMult = 0;
  const look = bodyLook(e.body).id;
  const base = (face < 0 ? 'field-la5-tough/' : 'field-la5/') + look;
  function draw(flags = 0, rot = 0) {
    const a = e.act;
    const key = base + (a?.state === 'tell' ? '_tell' : a?.state === 'strike' ? '_strike' : '');
    const item = { ...blankItem(), look, form: e.form, state: a?.state, stateSince: a?.since,
      until: a?.until, card: a?.card, flags, angle: a ? Math.atan2(a.dir.y, a.dir.x) : 0 };
    const fail = () => { throw Error('no additional paint'); };
    return shoveBendLA5(item, { now: state.clock.tick, add: fail, picture: fail }, key, 0, 0, face*189, 192, rot);
  }
  for (let i = 0; i < 500 && e.act?.state !== 'tell'; i++) bed.step();
  expect(e.act?.card).toBe(card.heading);
  return { bed, e, draw };
}

for (const face of [1, -1]) {
  it('plants both boots and drives the shield along the original lock, facing ' + face, () => {
    const { bed, e, draw } = huskarl(face);
    const remaining = () => e.act!.until - bed.state.clock.tick;
    expect(draw(FLAG.reduceMotion)).toBeUndefined();
    bed.step(Math.floor(remaining()/3));
    expect(draw()!.dy).toBeGreaterThan(0);
    bed.state.rider.pos.y += 1;
    bed.step(remaining()-1);
    expect(face*draw()!.dx).toBeLessThan(0);
    bed.step();
    expect(e.act?.state).toBe('strike');
    const start = draw()!;
    bed.step(Math.floor(remaining()/2));
    const rot = face*.18, drive = draw(0, rot)!;
    expect(bendWeight(drive, -34)).toBe(0);
    const dx = face*69.5*(Math.cos(rot)-1) + 103*Math.sin(rot) + drive.dx;
    expect(face*dx).toBeGreaterThan(face*start.dx);
    expect(face*dx).toBeGreaterThan(30);
    bed.step(remaining());
    expect(e.act?.state).toBe('recover');
    expect(draw()!.dy).toBeGreaterThan(0);
    bed.step(remaining());
    expect(draw()).toBeUndefined();
  });
}

it('pauses the brace during stun and drops it on take-up', () => {
  const { bed, e, draw } = huskarl(1);
  bed.step(9);
  const before = draw();
  e.stunUntil = bed.state.clock.tick + 6;
  bed.step(4);
  expect(draw(FLAG.stunned)).toBeUndefined();
  expect(draw()).toEqual(before);
  enemies.resumed(bed.state, bed.ctx);
  expect(draw()).toBeUndefined();
});
