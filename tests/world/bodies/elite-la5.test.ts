import { expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import { stepHz, ticksOf } from '../../../src/sim/contract/ticks';
import { cardsOfElite } from '../../../src/sim/enemies/elites/cards';
import { eliteLA5 } from '../../../src/world/bodies/elite-la5';
import { FLAG } from '../../../src/world/sheets/words';

function draw(name: string, attack: number, veteran = false, wave = 0, state = 'tell',
  phase = 0.5, flags = 0, face = 1, angle = 0) {
  const card = cardsOfElite(ticksOf, stepHz(), name, veteran)[attack]!;
  const act = card.acts[wave]!;
  const duration = state === 'tell' ? act.tell : act.strike;
  const key = 'field-la5' + (veteran ? '-veteran' : '') + '/enemy_la5_' +
    name.toLowerCase().replaceAll(' ', '_') + (state === 'tell' ? '_tell' : '_strike');
  const item: WorldItem = { ...blankItem(), form: veteran ? 'veteran' : 'namedElite',
    state, card: card.heading, flags, angle, stateSince: 10, until: 10 + duration };
  const out: Parameters<WorldSink['add']>[] = [];
  const jarl = name === 'Frost Giant Jarl';
  eliteLA5(item, { now: 10 + phase * duration, add(...args) { out.push(args); },
    picture() { throw Error('No extra body'); } }, key, 0, 0, face * (jarl ? 430 : 350), jarl ? 460 : 418, 0);
  return out;
}

it('anchors the Cleave glints to both blades, Drag chips to one, and follows the locked strike', () => {
  const jarl = 'Frost Giant Jarl';
  const high = draw(jarl, 0), low = draw(jarl, 1);
  expect(high.some(p => p[2] < -400)).toBe(true);
  expect(high.some(p => p[2] > -350)).toBe(true);
  expect(low.length).toBeGreaterThan(0);
  expect(low.every(p => p[2] > -350)).toBe(true);
  const swing = draw(jarl, 1, true, 0, 'strike');
  expect(swing).not.toEqual(draw(jarl, 1, true, 0, 'strike', 0.5, 0, 1, Math.PI));
  expect(draw(jarl, 0, true, 0, 'recover')).toEqual([]);
  expect(draw(jarl, 0, false, 0, 'tell', 1)).toEqual([]);
});

it('matches painted red cores to actual Hail acts and reserves the staff gust for Drift', () => {
  const caller = 'Blizzard Caller';
  for (const [veteran, wave] of [[false, 0], [true, 0], [true, 1]] as const) {
    const act = cardsOfElite(ticksOf, stepHz(), caller, veteran)[0]!.acts[wave]!;
    const marks = draw(caller, 0, veteran, wave);
    expect(marks.filter(p => p[6] === 0xffedf0)).toHaveLength(act.marks.length);
    expect(marks.every(p => p[1] > 0 && p[0] === 'diamond')).toBe(true);
  }
  const drift = draw(caller, 1);
  expect(drift.some(p => p[1] < 0)).toBe(true);
  expect(drift.some(p => p[6] === 0xffedf0)).toBe(false);
  const quiet = (phase: number, face = 1) => draw(caller, 1, true, 0, 'tell', phase, FLAG.reduceMotion, face);
  expect(quiet(0)).toEqual(quiet(0.95));
  expect(quiet(0, -1).map(p => p[1])).toEqual(quiet(0).map(p => -p[1]));
  expect(draw(caller, 1, true, 0, 'strike').length).toBeGreaterThan(0);
  expect(draw(caller, 1, true, 0, 'tell', 0.5, FLAG.stunned)).toEqual([]);
});
