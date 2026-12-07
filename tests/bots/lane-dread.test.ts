// The other reading of the clock in the rider's cost of a mark he has read (the lead's word of Dec 6, 2026,
// 9:47 PM MT: "the other reading (a mark about to hurt charged more, none less) is your next row after the
// campaign, red first, with the same three rows of the probe"). The switch is MindOptions.laneDread
// (bots/policy.ts), off when absent: on, a place he would be at while a read mark hurts costs MORE than it
// costs today, and every other place costs what it costs today. It stands beside the first reading
// (MindOptions.laneClock, tests/bots/lane-clock.test.ts: a place out of a mark before it hurts costs LESS),
// whose probe mended the read bolts and doubled the hits of the unread ones (work/reports/riders_builder.md,
// RIDERS-AV). Places and sizes laid here are the test's own scene, in multiples of lengths the data holds;
// they are not numbers of the game.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { addHazard, makeFixture } from '../../src/sim/contract/index';
import type { Hazard, State } from '../../src/sim/contract/index';
import { makeMind, steerOf } from '../../bots/policy';
import type { Mind } from '../../bots/policy';
import { readCardScore, readRecipes } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { buildText, data, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
/** A rider who reacts to all he sees (the model's way: no draw of his own), the switch as asked; absent: not named at all. */
const mindOf = (laneDread?: boolean): Mind => makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false, ...(laneDread === undefined ? {} : { laneDread }) });

/** The rider's own width about a mark (bots/policy.ts, see and placeCost). */
const margin = data.number('rider_hurt_radius_L') + data.number('rider_body_radius_L');

/**
 * Two read lanes with the rider between them, inside his width of both: one to his west and one to his east,
 * each running north to south far past his look ahead. `west` and `east` say when each flies, in ticks from now.
 */
function between(west: number, east: number): State {
  const state = makeFixture({}).state;
  const p = state.rider.pos;
  const r = data.number('rider_hurt_radius_L') / 2;
  const off = r + margin / 2;
  const long = state.build.derived.mountSpeed * data.number('safety_after_hit_s') * 4;
  const lay = (x: number, liveAt: number): Hazard =>
    addHazard(state, { ownerId: 0, owner: 'enemies', attack: 'test_lane', class: 'Hit', phase: 'tell', shape: { kind: 'capsule', x0: x, y0: p.y - long, x1: x, y1: p.y + long, r }, liveAt, endAt: liveAt + data.stepHz, once: false, own: {} });
  lay(p.x - off, state.clock.tick + west);
  lay(p.x + off, state.clock.tick + east);
  return state;
}
/** A lane that flies within a tick or two; and one that flies long after his look ahead is over. */
const SOON = 2;
const LATE = 4 * data.stepHz;

describe('the other reading of the clock: a read mark about to hurt costs more (the switch laneDread)', () => {
  it('is off when it is not named, and no file of bots/ but the policy names it', () => {
    expect(mindOf().laneDread).toBe(false);
    const dir = resolve(__dirname, '../../bots');
    const naming = readdirSync(dir).filter((f) => /\.(ts|mjs)$/.test(f) && readFileSync(resolve(dir, f), 'utf8').includes('laneDread'));
    expect(naming).toEqual(['policy.ts']);
  }, LOOP_MS);

  it('off: he steers by where the lanes lie alone, whichever of the two is about to fly', () => {
    for (const named of [undefined, false]) {
      expect(steerOf(between(LATE, SOON), mindOf(named))).toEqual(steerOf(between(SOON, LATE), mindOf(named)));
    }
  }, LOOP_MS);

  it('on: between two read lanes he rides off across the one that flies later, away from the one about to fly', () => {
    expect(steerOf(between(SOON, LATE), mindOf(true)).x).toBeGreaterThan(0);
    expect(steerOf(between(LATE, SOON), mindOf(true)).x).toBeLessThan(0);
  }, LOOP_MS);

  it('on: where neither lane hurts within his look ahead, or both do, he steers as he does with the switch off', () => {
    expect(steerOf(between(LATE, LATE), mindOf(true))).toEqual(steerOf(between(LATE, LATE), mindOf(false)));
    expect(steerOf(between(SOON, SOON), mindOf(true))).toEqual(steerOf(between(SOON, SOON), mindOf(false)));
  }, LOOP_MS);
});
