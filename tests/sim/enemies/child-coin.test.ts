// A body born of another body carries no coin (the lead's order en1 of Dec 9, 2026, 6:18 AM MT; found by the
// contract builder on LA2.4: a summoned Briar Thrall showed a coin it never paid). The plan,
// ENEMIES-behaviours.md l.369, of a Summoner's summons: "They never become elite or summon, and give no
// independent experience or loot"; ENEMIES-elites.md l.21, of an elite's: "zero experience, zero gold, zero
// chest". The coin a body shows is the field `carriesGold` (contract 3, Enemy), which the scene paints.
//
// WHAT IS HELD, in the real module (enemies.move, the module's own Host.spawnChild):
//  - a Summoner's summon, borne by its Raise, carries no coin whatever the draw of the coins' stream;
//  - an elite's summon, borne by the Houndmaster's Kennel Call, carries none either;
//  - a child the module bears with a class of the caller's naming and with no parent alive carries none;
//  - the birth of a child still takes its one draw on the coins' stream, as every body of the waves does,
//    so that a ride in which no summon was drawn a coin is told as it was (the lead's lean of the order).
// THE DRAW. The bed's stream of the coins is made to give its least number at every draw (src/core/rng.ts,
// Stream.next: "A number in [0, 1)"), which is under every share above nothing: every body of the waves then
// carries a coin, and the first test of this file shows it of a body the director would bring. No number of
// the game is typed: the times are the cards' own by their names, the share is the data's.
// What it does NOT hold: that a summon pays nothing at its death (./wiring.test.ts), a Small Child's coin
// (./wiring.test.ts), the draw of a body of the waves (./bodies.test.ts), the scene's coin.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, hostOf } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { isSummon } from '../../../src/sim/enemies/summoner';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

const LIMIT_MS = RIDE_LIMIT_MS;
const RAISE = 'Raise, Summoner';
/** The least number a stream gives (src/core/rng.ts, Stream.next: "A number in [0, 1)"). */
const LEAST_DRAW = 0;

/** A bed at a view of one whose stream of the coins gives its least number at each draw, the draw still counted. */
function coinBed(): Bed {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const coins = bed.ctx.stream('gold.carrier');
  coins.next = (): number => {
    coins.uint32();
    return LEAST_DRAW;
  };
  return bed;
}

const grace = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s'));
/** The bodies of the enemies' own that name `parent` as the body they were born of. */
const bornOf = (bed: Bed, parent: Enemy): Enemy[] => bed.state.enemies.filter((o) => o.owner === 'enemies' && o.parent === parent.id && o.form !== 'part');

/** A Summoner in the middle of its Raise's band, held where it stands, and the children its first cast bears. */
function raised(bed: Bed): { caster: Enemy; adds: Enemy[] } {
  const rider = bed.state.rider.pos;
  const caster = bed.put(bodyId(bed.data, 'LA2', 'Coven Hexer'), 'regular', { x: rider.x + (num(RAISE, 'rangeFrom_L') + num(RAISE, 'range_L')) / 2, y: rider.y });
  caster.slowMult = 0;
  let adds: Enemy[] = [];
  bed.step(grace(bed) + bed.ctx.ticks(num(RAISE, 'tell_s') + num(RAISE, 'strike_s')) + grace(bed), () => {
    if (adds.length === 0) adds = bornOf(bed, caster);
  });
  return { caster, adds };
}

describe('a body born of another body carries no coin (ENEMIES-behaviours.md l.369; ENEMIES-elites.md l.21)', () => {
  it('the bed is what the test takes it for: on it a body of the waves, and one of the events, carries a coin for certain', { timeout: LIMIT_MS }, () => {
    const bed = coinBed();
    expect(settingNumber('gold_carrier_share')).toBeGreaterThan(LEAST_DRAW);
    const rider = bed.state.rider.pos;
    const swarm = bodyId(bed.data, 'LA2', 'Briar Thrall');
    for (const form of ['regular', 'event'] as const) {
      expect(bed.put(swarm, form, { x: rider.x + bed.state.view.w, y: rider.y }).carriesGold, form).toBe(true);
    }
  });

  it('a Summoner\'s summon, borne by its Raise, carries no coin whatever the draw', { timeout: LIMIT_MS }, () => {
    const bed = coinBed();
    const { adds } = raised(bed);
    expect(adds.length).toBeGreaterThan(0);
    for (const add of adds) {
      expect(isSummon(add)).toBe(true);
      expect(add.form).toBe('regular');
      expect(add.carriesGold, `the summon ${add.id}`).toBe(false);
    }
  });

  it('the birth of a summon still takes its one draw on the coins\' stream', { timeout: LIMIT_MS }, () => {
    const bed = coinBed();
    const coins = bed.ctx.stream('gold.carrier');
    const host = hostOf(bed.state, bed.ctx);
    const rider = bed.state.rider.pos;
    const caster = bed.put(bodyId(bed.data, 'LA2', 'Coven Hexer'), 'regular', { x: rider.x + bed.state.view.w, y: rider.y });
    const before = coins.draws;
    const child = host.spawnChild(bodyId(bed.data, 'LA2', 'Briar Thrall'), { x: rider.x + bed.state.view.w, y: rider.y + bed.state.view.h }, caster);
    expect(child).not.toBeNull();
    expect(coins.draws - before).toBe([child].length);
  });

  it('an elite\'s summon, borne by the Houndmaster\'s Kennel Call, carries no coin whatever the draw', { timeout: LIMIT_MS }, () => {
    const bed = coinBed();
    const rider = bed.state.rider.pos;
    const master = bed.put(bodyId(bed.data, 'LA1', 'Houndmaster'), 'namedElite', { x: rider.x + (num(RAISE, 'rangeFrom_L') + num(RAISE, 'range_L')) / 2, y: rider.y });
    let hounds: Enemy[] = [];
    // A bound of the level's own length: the call comes long before it.
    const most = bed.ctx.ticks(bed.data.level(bed.state.meta.start.level).lengthS);
    for (let i = 0; i < most && hounds.length === 0; i++) {
      bed.step();
      hounds = bornOf(bed, master);
    }
    expect(hounds.length).toBeGreaterThan(0);
    for (const hound of hounds) {
      expect(isSummon(hound)).toBe(true);
      expect(hound.form).toBe('regular');
      expect(hound.carriesGold, `the hound ${hound.id}`).toBe(false);
    }
  });

  it('a child of a class the caller names, born with no parent alive, carries none either', { timeout: LIMIT_MS }, () => {
    const bed = coinBed();
    const host = hostOf(bed.state, bed.ctx);
    const rider = bed.state.rider.pos;
    const hound = bodyId(bed.data, 'LA1', 'Gargoyle Hound');
    const cls = bodyDef(bed.data, bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular').hpClass;
    const child = host.spawnChild(hound, { x: rider.x + bed.state.view.w, y: rider.y }, null, undefined, cls)!;
    expect(child.form).toBe('regular');
    expect(child.carriesGold).toBe(false);
  });
});
