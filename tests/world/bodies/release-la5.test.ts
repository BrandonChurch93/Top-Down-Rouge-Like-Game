import { readFileSync } from 'node:fs';
import { settingNumber } from '../../../src/data/settings';
import { expect, it } from 'vitest';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { bendWeight } from '../../../src/scenes/level/bend';
import { blankItem, bodyLook } from '../../../src/scenes/level/kinds';
import { bombardierOwn } from '../../../src/sim/boss/bombardier';
import { runnerOwn } from '../../../src/sim/boss/runner';
import { releaseBendLA5 } from '../../../src/world/bodies/release-la5';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, rideTo, ticks, until } from '../../sim/boss/helpers';
import { fightOf } from '../../sim/boss/role-helpers';

function fight(role: 'Bombardier' | 'Runner' | 'Skylord', dread = false) {
  const where = fightOf(role, dread, 5);
  const f = bossFixture({ level: where.level });
  const e = enter(f, where.fight);
  const look = bodyLook(e.body).id;
  const base = (dread ? 'field-la5-dread/' : 'field-la5/') + look;
  const draw = (flags = 0) => {
    const a = e.act!, state = f.state.boss!.pose;
    const key = base + (state === 'tell' ? '_tell' : state === 'strike' ? '_strike' : '');
    const item = { ...blankItem(), look, form: e.form, picture: dread ? 2 : 1, state, pose: e.pose,
      card: a.card, stateSince: a.since, until: a.until, angle: Math.atan2(a.dir.y, a.dir.x),
      flags: flags | (f.state.boss!.open ? FLAG.open : 0) };
    const fail = () => { throw Error('no extra paint'); };
    return releaseBendLA5(item, { now: f.state.clock.tick, add: fail, picture: fail }, key, 0, 0, 320, 179, 0);
  };
  const seek = (card: string, pose: string) =>
    until(f, () => e.act?.card === card && f.state.boss!.pose === pose, card + ' ' + pose);
  return { f, e, draw, seek, left: () => e.act!.until-f.state.clock.tick };
}

it('bucks on each Frost Shell throw, not at the later explosions', () => {
  const { f, draw, seek, left } = fight('Bombardier');
  seek('Bo1', 'tell');
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  for (let i = 1; i <= 3; i++) {
    until(f, () => bombardierOwn(f.state.boss!).lob.thrown === i, 'shell');
    expect(bombardierOwn(f.state.boss!).blasts.some(b => b.attack === 'lob' && b.from === f.state.clock.tick)).toBe(true);
    expect(draw()!.dy).toBeLessThan(0);
    ticks(f, 1);
  }
  ticks(f, left());
  expect(f.state.boss!.pose).toBe('strike');
  expect(draw()).toBeUndefined();
});

it('skims only during the live swoop, landing into the open perch', () => {
  const { f, e, draw, seek, left } = fight('Skylord', true);
  const ring = f.state.boss!.ring!;
  until(f, () => f.state.boss!.pose === 'flight', 'return from boulder drop');
  rideTo(f, { x: ring.x + ring.r - settingNumber('rider_body_radius_L'), y: ring.y });
  seek('S1', 'tell');
  expect(draw()).toBeUndefined();
  ticks(f, left());
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  hold(pack);
  try {
    const look = bodyLook(e.body).id;
    const paint = fieldPainter(look)!;
    const feet = (suffix: string) => {
      const act = e.act!;
      let foot = NaN;
      paint({ ...blankItem(), kind: 'enemy', form: e.form, look, picture: 2, size: e.radius,
        x: e.pos.x, y: e.pos.y, facing: 1, state: f.state.boss!.pose, pose: e.pose,
        card: act.card, stateSince: act.since, until: act.until, flags: f.state.boss!.open ? FLAG.open : 0 },
      { now: f.state.clock.tick, add() {}, picture(key, _x, y, _w, _h, _a, _t, _alpha, _ax, _ay, _add, _cut, bend) {
        if (key.endsWith(suffix)) foot = y + (bend ? bend.dy * bendWeight(bend, 0) : 0);
      } });
      expect(foot).toBeCloseTo(e.pos.y, 5);
    };
    ticks(f, Math.floor(left()/2));
    expect(f.state.hazards.some(h => h.card === 'S1' && h.phase === 'live')).toBe(true);
    feet('_strike');
    ticks(f, left()-1);
    feet('_strike');
    ticks(f, 1);
    feet('_open');
  } finally { drop(pack); }
  expect(f.state.boss!.open).toBe(true);
  expect(draw()).toBeUndefined();
});

function chase(card: string) {
  const sled = fight('Runner');
  const { f, e } = sled;
  until(f, () => {
    const head = runnerOwn(f.state.boss!).head;
    f.state.rider.pos.x = e.pos.x-2*Math.cos(head);
    f.state.rider.pos.y = e.pos.y-2*Math.sin(head);
    return e.act?.card === card && e.act.state === 'tell';
  }, card);
  return sled;
}

it('snaps the throwing arm on the first live knife tick', () => {
  const { f, draw, left } = chase('R2');
  ticks(f, left()-1);
  const arm = draw()!;
  ticks(f, 1);
  expect(f.state.hazards.some(h => h.card === 'R2' && h.liveAt === f.state.clock.tick)).toBe(true);
  expect(draw()!.dx*arm.dx).toBeLessThan(0);
});

it('turns into the locked ram before the sled travels and stops at the opening', () => {
  const { f, e, draw, left } = chase('R3');
  const forward = () => draw()!.dx*e.act!.dir.x + draw()!.dy*e.act!.dir.y;
  ticks(f, Math.floor(left()/3));
  expect(forward()).toBeLessThan(0);
  ticks(f, left()-1);
  expect(forward()).toBeGreaterThan(0);
  ticks(f, 1);
  expect(f.state.boss!.pose).toBe('strike');
  expect(draw()).toBeDefined();
  ticks(f, left());
  expect(draw()).toBeUndefined();
});
