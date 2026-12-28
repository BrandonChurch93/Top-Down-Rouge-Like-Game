import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { blankItem, bodyLook } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { sharedStatus } from '../../../src/sim/contract/index';
import { eventBody, taughtBodies } from '../../../src/sim/director/index';
import { bodyDef, bodyId, enemies } from '../../../src/sim/enemies/index';
import { meleeBendLA5 } from '../../../src/world/bodies/melee-la5';
import { FLAG } from '../../../src/world/sheets/words';
import { cardOf, makeBed, nearOf, toItsSide } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

for (const [kind, attack, h] of [['ring', 'Hook', 157], ['ambush', 'Cut-in', 95]] as const) {
  it('paints the Frostpeak ' + kind + ' ' + attack + ' but not the same body crossing in a stampede', () => {
    const bed = makeBed(1, undefined, 'LA5.6'), { state, data } = bed;
    const roster = taughtBodies(data, data.level(state.meta.start.level));
    const body = eventBody(kind, roster, () => 0);
    const card = cardOf(attack);
    const { x, y } = state.rider.pos;
    const foe = toItsSide(bed, bed.put(body.id, 'event', { x: x + nearOf(card), y }));
    const scene = new SceneModel();
    const draw = (id: number, suffix: string) => {
      const row = scene.list(state, 0).find(r => r.kind === 'enemy' && r.id === id)!;
      return meleeBendLA5(row, recorder(0, state.clock.tick).sink,
        'field-la5-tough/' + row.look + suffix, 0, 0, -192, h, 0);
    };
    for (let i = 0; i < 500 && foe.act?.state !== 'tell'; i++) bed.step();
    expect(foe.act?.card).toBe(card.heading);
    bed.step(foe.act!.until - state.clock.tick - 1);
    const loaded = draw(foe.id, '_tell')!;
    expect(attack === 'Hook' ? -loaded.dy : loaded.dy).toBeGreaterThan(0);
    bed.step();
    expect(foe.act?.state).toBe('strike');
    const drive = draw(foe.id, '_strike')!;
    const dir = foe.act!.dir;
    expect((drive.dx - loaded.dx) * dir.x + (drive.dy - loaded.dy) * dir.y).toBeGreaterThan(0);
    expect(bendWeight(drive, -12)).toBe(0);
    bed.step(foe.act!.until - state.clock.tick);
    expect(draw(foe.id, '')!.dy).toBeGreaterThan(0);
    const crossing = bed.put(body.id, 'event', { x: x - 3, y }, 1, { x: 1, y: 0 });
    bed.step();
    expect(draw(crossing.id, '')).toBeUndefined();
  });
}

it('the Sled-Robber’s freed Snow Stalker coils before its helper Cut-in and drives from planted paws', () => {
  const bed = makeBed(1, undefined, 'LA5.7'), { state, data } = bed;
  const id = bodyId(data, 'LA5', 'Snow Stalker');
  const move = bodyDef(data, id, 'helper').cards.find(c => c.name === 'Cut-in')!;
  const wolf = bed.put(id, 'helper', { x: state.rider.pos.x + (move.minL + move.rangeL)/2, y: state.rider.pos.y });
  const scene = new SceneModel();
  const step = () => bed.step(1, () => scene.tick(state, bed.events.splice(0)));
  for (let i = 0; i < 500 && wolf.act?.state !== 'tell'; i++) step();
  expect(wolf.act?.card).toBe('Cut-in, Pack Flanker');
  const draw = (suffix: string) => {
    const row = scene.list(state, 0).find(i => i.kind === 'enemy' && i.id === wolf.id)!;
    expect(row.form).toBe('helper');
    return meleeBendLA5(row, recorder(0, state.clock.tick).sink,
      'field-la5/' + row.look + suffix, 0, 0, -192, 95, 0);
  };
  const release = wolf.act!.until;
  while (state.clock.tick < release - 1) step();
  const crouch = draw('');
  expect(crouch).toBeDefined();
  expect(crouch!.dy).toBeGreaterThan(0);
  expect(draw('_tell')).toEqual(crouch);
  step();
  expect(wolf.act?.state).toBe('strike');
  const drive = draw('_strike')!;
  expect(drive.dx).toBeLessThan(crouch!.dx);
  expect(bendWeight(drive, -12)).toBe(0);
});

function play(wolf: boolean, tough: boolean) {
  const bed = makeBed(), { data, state } = bed;
  state.meta.level = { ...state.meta.level, level: tough ? 6 : 1 };
  const id = bodyId(data, 'LA5', wolf ? 'Snow Stalker' : 'Frost Draugr');
  const card = bodyDef(data, id, 'regular').cards.find(c => c.name === (wolf ? 'Cut-in' : 'Hook'))!;
  const rider = state.rider.pos;
  const e = bed.put(id, 'regular', { x: rider.x + (card.minL + card.rangeL)/2, y: rider.y });
  const look = bodyLook(e.body).id;
  const base = (tough ? 'field-la5-tough/' : 'field-la5/') + look;
  const h = wolf ? 95 : 157;
  function draw(flags = 0) {
    const a = e.act;
    const key = base + (a?.state === 'tell' ? '_tell' : a?.state === 'strike' ? '_strike' : '');
    const item = { ...blankItem(), look, form: e.form, state: a?.state, stateSince: a?.since,
      until: a?.until, card: a?.card, flags, angle: a ? Math.atan2(a.dir.y, a.dir.x) : 0 };
    const fail = () => { throw Error('no second paint'); };
    return meleeBendLA5(item, { now: state.clock.tick, add: fail, picture: fail }, key, 0, 0, -192, h, 0);
  }
  for (let i = 0; i < 500 && e.act?.state !== 'tell'; i++) bed.step();
  expect(e.act?.card).toBe(card.heading);
  return { bed, e, draw, remaining: () => e.act!.until - state.clock.tick };
}

for (const wolf of [true, false]) for (const tough of [false, true]) {
  it((tough ? 'tough ' : 'normal ') + (wolf ? 'Cut-in coils low and reaches' : 'Hook lifts and chops above the fist'), () => {
    const { bed, e, draw, remaining } = play(wolf, tough);
    expect(draw(FLAG.reduceMotion)).toBeUndefined();
    expect(draw(FLAG.stunned)).toBeUndefined();
    const lock = { ...e.act!.dir };
    bed.state.rider.pos.y += 1;
    bed.step(remaining()-1);
    const set = draw()!;
    expect(set.dx).toBeGreaterThan(0);
    expect(wolf ? set.dy : -set.dy).toBeGreaterThan(0);
    expect(bendWeight(set, -12)).toBe(0);
    bed.step();
    expect(e.act?.state).toBe('strike');
    expect(e.act?.dir).toEqual(lock);
    const start = draw()!;
    bed.step(Math.floor(remaining()/2));
    const drive = draw()!;
    expect(drive.dx).toBeLessThan(start.dx);
    expect(bendWeight(drive, wolf ? -12 : -95)).toBe(0);
    bed.step(remaining());
    expect(e.act?.state).toBe('recover');
    expect(draw()!.dy).toBeGreaterThan(0);
    bed.step(remaining());
    expect(draw()).toBeUndefined();
  });
}

it('drops the travelling stretch on root and clears the raised sword on take-up', () => {
  const wolf = play(true, false);
  wolf.bed.step(wolf.remaining());
  sharedStatus(wolf.e).rootUntil = wolf.bed.state.clock.tick + 3;
  wolf.e.slowMult = 0;
  wolf.bed.step();
  expect(wolf.e.act?.state).toBe('recover');
  expect(wolf.draw()!.dy).toBeGreaterThan(0);
  const corpse = play(false, false);
  enemies.resumed(corpse.bed.state, corpse.bed.ctx);
  expect(corpse.draw()).toBeUndefined();
});
