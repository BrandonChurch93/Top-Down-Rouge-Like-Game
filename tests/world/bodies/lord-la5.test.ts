import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { blankItem } from '../../../src/scenes/level/kinds';
import { lordBendLA5 } from '../../../src/world/bodies/lord-la5';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordFixture, own, rideTo, tick, ticks, toPhase, until, untilStep } from '../../sim/boss/lords/helpers';

it('follows the live Sovereign from the first needle drop through the gate and the held faults', () => {
  const f = lordFixture({ land: 5 });
  const body = enter(f), fight = f.state.boss!, ring = fight.ring!;
  function draw(flags = 0, face = 1, phase = fight.phase) {
    const a = body.act!;
    const item = { ...blankItem(), form: 'lord', picture: fight.phase === 1 ? undefined : fight.phase,
      state: fight.pose, card: a.card, stateSince: a.since, until: a.until,
      flags: flags | (fight.open ? FLAG.open : 0) };
    const key = 'field-la5/enemy_la5_the_winter_sovereign' +
      (phase === 1 ? '' : '_phase' + phase) + '_' + fight.pose;
    const fail = () => { throw Error('no extra paint'); };
    return lordBendLA5(item, { now: f.state.clock.tick, add: fail, picture: fail }, key, 0, 0, 320*face, 272, 0);
  }
  const left = () => body.act!.until - f.state.clock.tick;
  const seek = (card: string, dx = 0) => until(f, () => {
    rideTo(f, { x: ring.x+dx, y: ring.y });
    return own(f).step === 'tell' && own(f).card === card;
  }, card);
  function impact(card: string) {
    untilStep(f, 'strike', card);
    const before = draw()!;
    expect(hazards(f).some(h => h.phase === 'live')).toBe(false);
    until(f, () => hazards(f).some(h => h.phase === 'live'), 'first live ' + card);
    expect(own(f).card).toBe(card);
    const contact = draw()!;
    expect(contact.dy).toBeGreaterThan(before.dy);
    expect(bendWeight(contact, -28)).toBe(0);
    tick(f);
    expect(draw()!.dy).toBeLessThan(contact.dy);
  }
  untilStep(f, 'tell', 'F1');
  expect(draw()).toBeUndefined();
  seek('F2');
  ticks(f, left()-1);
  expect(draw()!.dy).toBeLessThan(0);
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  expect(draw(FLAG.open)).toBeUndefined();
  impact('F2');
  toPhase(f, 2);
  seek('F3');
  ticks(f, left()-1);
  expect(draw()!.dy).toBeGreaterThan(0);
  expect(draw(0, 1, 1)).toBeUndefined();
  tick(f);
  const brace = draw()!;
  ticks(f, Math.floor(left()/2));
  expect(draw()!.dy).toBeLessThan(brace.dy);
  seek('F4');
  ticks(f, left()-1);
  expect(draw()!.dx).toBeLessThan(0);
  tick(f);
  expect(draw()!.dx).toBeGreaterThan(0);
  expect(draw(0, -1)!.dx).toBeCloseTo(-draw()!.dx);
  seek('F6', 4.6);
  untilStep(f, 'strike', 'F6');
  expect(draw()!.dx).toBeGreaterThan(0);
  ticks(f, left()-1);
  expect(draw()!.dx).toBeLessThan(0);
  rideTo(f, { x: ring.x+2, y: ring.y+1 });
  toPhase(f, 3);
  untilStep(f, 'tell', 'F5');
  expect(draw()).toBeDefined();
  expect(draw(0, 1, 2)).toBeUndefined();
  impact('F5');
  ticks(f, left());
  expect(draw()).toBeUndefined();
}, 60_000);
