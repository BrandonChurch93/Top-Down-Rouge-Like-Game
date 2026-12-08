// The clock in the rider's cost of a mark he has read (row RIDERS-P3-2; the lead's ruling of Dec 6, 2026,
// 5:29 PM MT: "YES TO BUILD, red first, BEHIND A SWITCH of the rider that is OFF (off = the rider of today, so
// no stored, judged or table ride moves)"). The switch is MindOptions.laneClock (bots/policy.ts): on, a place
// he would be at while a read mark hurts costs what it costs today, and a place he would be at and out of
// before it hurts keeps a share of that; off, a mark costs by where it lies alone.
// The fault it answers (work/reports/riders_builder.md, RIDERS-AT): between two read lanes he rode back over
// the one about to fly. Places and sizes laid here are the test's own scene, in multiples of lengths the data
// holds; they are not numbers of the game.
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
const mindOf = (laneClock?: boolean): Mind => makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false, ...(laneClock === undefined ? {} : { laneClock }) });

/** The rider's own width about a mark (bots/policy.ts, see and placeCost). */
const margin = data.number('rider_hurt_radius_L') + data.number('rider_body_radius_L');

/**
 * Two read lanes with the rider between them, inside his width of both: one to his west and one to his east,
 * each running north to south far past his look ahead. One flies within a tick or two, the other long after
 * his look ahead is over. `soon` says which.
 */
function between(soon: 'west' | 'east'): State {
  const state = makeFixture({}).state;
  const p = state.rider.pos;
  const r = data.number('rider_hurt_radius_L') / 2;
  const off = r + margin / 2;
  const long = state.build.derived.mountSpeed * data.number('safety_after_hit_s') * 4;
  const hz = data.stepHz;
  const lay = (x: number, liveAt: number): Hazard =>
    addHazard(state, { ownerId: 0, owner: 'enemies', attack: 'test_lane', class: 'Hit', phase: 'tell', shape: { kind: 'capsule', x0: x, y0: p.y - long, x1: x, y1: p.y + long, r }, liveAt, endAt: liveAt + hz, once: false, own: {} });
  const now = state.clock.tick;
  const near = now + 2;
  const late = now + 4 * hz;
  lay(p.x - off, soon === 'west' ? near : late);
  lay(p.x + off, soon === 'east' ? near : late);
  return state;
}

describe('the clock in his cost of a read mark (the switch laneClock; row RIDERS-P3-2)', () => {
  it('is off when it is not named, and no file of bots/ but the policy names it', () => {
    expect(mindOf().laneClock).toBe(false);
    const dir = resolve(__dirname, '../../bots');
    const naming = readdirSync(dir).filter((f) => /\.(ts|mjs)$/.test(f) && readFileSync(resolve(dir, f), 'utf8').includes('laneClock'));
    expect(naming).toEqual(['policy.ts']);
  }, LOOP_MS);

  it('off: he steers by where the lanes lie alone, whichever of the two is about to fly', () => {
    for (const named of [undefined, false]) {
      const west = steerOf(between('west'), mindOf(named));
      const east = steerOf(between('east'), mindOf(named));
      expect(east).toEqual(west);
    }
  }, LOOP_MS);

  it('on: between two read lanes he rides off across the one that flies later, away from the one about to fly', () => {
    const west = steerOf(between('west'), mindOf(true));
    const east = steerOf(between('east'), mindOf(true));
    expect(west.x).toBeGreaterThan(0);
    expect(east.x).toBeLessThan(0);
  }, LOOP_MS);

  it('on: with one clock for both lanes he steers as he does with the switch off', () => {
    // Both about to fly: every place in either is charged whole, as it is with the switch off.
    const lay = (laneClock: boolean) => {
      const state = between('west');
      for (const h of state.hazards) {
        h.liveAt = state.clock.tick + 2;
        h.endAt = h.liveAt + 4 * data.stepHz;
      }
      return steerOf(state, mindOf(laneClock));
    };
    expect(lay(true)).toEqual(lay(false));
  }, LOOP_MS);
});
