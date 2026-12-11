// THE FOOD ON THE REAL LOOP: what the contract's ride of the food left thin or not held (the row O1940 of
// the keeper's list, the Food pickup; the contract builder's word of Dec 11, 2026, 3:59 AM MT: "YES, and
// welcome, to what my file left THIN or NOT HELD, in a file of your own under tests/sim/field/, since each
// needs your field's inside which I do not read: ... none SKIPPED at the cap ... NOT HELD: the carrier's
// MARK and its ten seconds; "in stable order"; the breakable's place"). His file is
// tests/sim/integration/food-ride.test.ts; this one leans on nothing of it and on the bed's riders alone.
//
// Three rides of level 1 of land 1 on the modules the game holds (./food-watch.ts), each from the bed's own
// start and kept alive (RunStart.keptAlive: a test's switch, so that a ride is the level's whole length),
// each to the level's last food opportunity: the knight who stands (StandRider) and the knight who keeps
// moving (EveryTickRider, the bed's kiter), the kiter on both seeds of the bed.
//
// The plan's lines (game-plan/BALANCE-build.md):
//  - l.118: "Drops stay until taken."
//  - l.122: Roast Haunch, "`food_heal` = 30 HP of missing health, not a percent"; "One opportunity every
//    `food_every_s` = 70 wave s. Odd opportunities place a food breakable; even opportunities mark the next
//    eligible regular in stable order. If no eligible mark appears within `food_carrier_fallback_s` = 10
//    wave s, place a food breakable at the first legal location instead."; "`food_field_cap` = 3
//    reserved+loose."
//  - l.130: "Eligible carrier means a natural, payout-eligible ordinary regular, not a scripted helper,
//    summoned no-loot body, elite, boss or Plunderer"; "No loot opportunity restarts on leaving view."
//  - l.132: "Food due while its limit is full skips that scheduled opportunity. Reserve the slot from spawn
//    to break, death or scripted removal, then transfer the same reservation to the loose pickup or release
//    it on removal."; "Breakables exist only while legal on playable floor; placements and fallback use the
//    feel sheet."
//  - game-plan/BALANCE-feel.md l.398: a spawn lies "past the visible screen edge at `spawn_ring_margin_L`";
//    l.404, logical off screen: "an entity's full bounding box lies outside the current logical camera
//    rectangle"; l.193: `pickup_collect_radius_L`, the touch of the "direct floor pickups (food, chests,
//    magnet orb, bomb)".
//
// THE FINDING OF PLAY these rides show (mailed to the lead as rf69, Dec 11, 2026, 4:18 AM MT; his word of
// 4:18 AM MT: "your pick stands, as built by the words of the plan; you build no cure, only the test that
// holds what the plan says and that shows the finding"): a knight who does not go to the food laid for him
// gets no more. A breakable is laid past the edge of the view; one he does not ride to stands for the
// rest of the level (l.118, l.130), a carrier he does not kill takes its food away, and when the
// breakables and the loose food he left fill `food_field_cap`, every opportunity from then to the level's
// end is skipped (l.132). It is the plan as written and no fault of the build; whether a moving knight is
// to be fed is Brandon's rule. The clauses (9) hold what the plan says; the day it is ruled otherwise they
// turn with the rule, red first.
//
// No expected number is typed: every time, size and count is a setting, a field of the level or a sum of
// them, or the length of a list of the ride.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/index';
import type { RunStart } from '../../../src/sim/index';
import { PICKUP, field } from '../../../src/sim/field/index';
import { BED_SEEDS, CAP_STEPS, EveryTickRider, StandRider, level, realModules, start } from '../integration/bed';
import { LEVEL_LIMIT_MS } from '../rider/ride-limit';
import { fieldFixture, tick } from './helpers';
import { NO_MARK, dueWave, foodRide } from './food-watch';
import type { Due, FoodRide } from './food-watch';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts): each
// ride is the whole of a level and is made by the first clause that asks for it.
vi.setConfig({ testTimeout: LEVEL_LIMIT_MS });

const CAP = settingNumber('food_field_cap');
const WAIT = ticksOf(settingNumber('food_carrier_fallback_s'));
const HEAL = settingNumber('food_heal');
const TOUCH = settingNumber('pickup_collect_radius_L');
/** A breakable's centre past the view's edge: the spawn band's margin and its own radius (src/sim/field/index.ts, placeProp). */
const PAST = settingNumber('spawn_ring_margin_L') + settingNumber('prop_small_radius_L');
/** A hair of a length: the root of the machine's own step of a number, of that length. */
const hair = (size: number): number => size * Math.sqrt(Number.EPSILON);
/** The body that never carries (BALANCE-build.md l.130), by its role word in the plan. */
const PLUNDERER = 'Plunderer';
/** The number of the level's last food opportunity: the whole `food_every_s` in its length. */
const LAST = Math.floor(level.lengthS / settingNumber('food_every_s'));
/** The first ride, kept alive. */
const FROM: RunStart = { ...start, keptAlive: true };
const odd = (n: number): boolean => n % (1 + 1) === 1;

type Who = 'stand' | 'kiter';
const rides = new Map<string, FoodRide>();
/** A ride, made once: to the tick after the level's last opportunity. */
function ride(who: Who, seed: number): FoodRide {
  const key = `${who} ${seed}`;
  let made = rides.get(key);
  if (made === undefined) {
    made = foodRide(who, seed, who === 'stand' ? new StandRider() : new EveryTickRider(seed), FROM, dueWave(LAST) + 1, CAP_STEPS, PLUNDERER);
    rides.set(key, made);
  }
  return made;
}
const SEED = BED_SEEDS[0];
/** The opportunities that fell with the limit full, and those that fell under it. */
const full = (r: FoodRide): Due[] => r.dues.filter((d) => d.before >= CAP);
const under = (r: FoodRide): Due[] => r.dues.filter((d) => d.before < CAP);

describe('the food of a whole level on the real loop (BALANCE-build.md l.122, l.130, l.132)', () => {
  it('the field and the rider of these rides are the real ones, and the level holds more opportunities than the limit', () => {
    expect(realModules()).toContain('field');
    expect(realModules()).toContain('rider');
    expect(LAST).toBeGreaterThan(CAP);
  });

  it('(1) one opportunity every food_every_s of the wave clock: each falls on the tick the wave clock comes to its time, from the first to the level\'s last, none twice', () => {
    const r = ride('stand', SEED);
    expect(r.end).toBeNull();
    expect(r.dues.map((d) => d.n)).toEqual(Array.from({ length: LAST }, (_, i) => i + 1));
    expect(r.dues.map((d) => d.wave)).toEqual(r.dues.map((d) => dueWave(d.n)));
  });

  it('(2) under the limit an odd opportunity lays a food breakable and an even one sets a mark that waits food_carrier_fallback_s of the wave clock', () => {
    const r = ride('stand', SEED);
    const odds = under(r).filter((d) => odd(d.n));
    const evens = under(r).filter((d) => !odd(d.n));
    expect(odds.length).toBeGreaterThan(0);
    expect(evens.length).toBeGreaterThan(0);
    expect(odds.map((d) => d.made)).toEqual(odds.map(() => 'prop'));
    expect(evens.map((d) => d.made)).toEqual(evens.map(() => 'mark'));
    expect(evens.map((d) => d.until)).toEqual(evens.map((d) => d.wave + WAIT));
    // What was laid and what was marked is what those opportunities made, and nothing else.
    expect(r.laid.map((l) => l.tick)).toEqual(odds.map((d) => d.tick));
    expect(r.given.map((g) => g.until)).toEqual(evens.map((d) => d.until));
  });

  it('(3) "reserved+loose": the breakables, the carriers, a mark that waits and the loose food are never more than food_field_cap, and the ride comes to that many', () => {
    for (const r of [ride('stand', SEED), ride('kiter', SEED)]) expect(r.most, r.name).toBe(CAP);
  });

  it('(4) food due while its limit is full skips that opportunity: nothing is laid, marked or kept to be laid, and the count of the opportunities goes on', () => {
    const r = ride('stand', SEED);
    const skipped = full(r);
    expect(skipped.length).toBeGreaterThan(0);
    expect(skipped.map((d) => d.made)).toEqual(skipped.map(() => 'none'));
    expect(skipped.map((d) => d.until)).toEqual(skipped.map(() => NO_MARK));
    // The next one fell due all the same, a food_every_s later.
    for (const d of skipped.filter((s) => s.n < LAST)) expect(r.dues.find((x) => x.n === d.n + 1)?.wave).toBe(dueWave(d.n + 1));
    // And none of them was made up for: no breakable and no mark but those of the opportunities under the limit.
    expect(r.laid.length + r.given.length).toBe(under(r).length);
  });

  it('(5) the mark goes to the next eligible regular in stable order: the least id of those that came after the opportunity, on a later tick, inside the wait; the reservation stays one', () => {
    // On these rides the bodies that may carry come one to a tick while a mark waits, so `first` is the one
    // body: that the least id wins among several of one tick is held on the fixture, not here
    // (tests/sim/field/ground.test.ts, the second opportunity; seen red there under the mark given to the
    // last that came, and green here: work/reports/rider_field_builder.md, Dec 11, 2026).
    for (const r of [ride('stand', SEED), ride('kiter', SEED)]) {
      expect(r.given.length, r.name).toBeGreaterThan(0);
      for (const g of r.given) {
        const due = r.dues.find((d) => d.until === g.until)!;
        expect(g.id).toBe(g.first);
        expect(g.tick).toBeGreaterThan(due.tick);
        expect(g.wave).toBeLessThan(due.until);
        expect([g.form, g.owner, g.child]).toEqual(['regular', 'enemies', false]);
        expect(g.role).not.toBe(PLUNDERER);
        expect(g.after).toBe(g.before);
      }
    }
  });

  it('(6) a carrier the knight kills lays its food where it fell: the reservation goes over to the loose food', () => {
    const killed = ride('stand', SEED).ended.filter((e) => e.how === 'killed');
    expect(killed.length).toBeGreaterThan(0);
    for (const e of killed) {
      expect(e.food).toEqual(e.lie);
      expect(e.after).toBe(e.before);
    }
  });

  it('(7) a carrier that leaves with no kill takes its food with it: no food is laid and its reservation is lifted', () => {
    const left = ride('kiter', SEED).ended.filter((e) => e.how === 'left');
    expect(left.length).toBeGreaterThan(0);
    for (const e of left) {
      expect(e.food).toBeNull();
      expect(e.after).toBe(e.before - 1);
    }
  });

  it('(8) the breakable\'s place: every food breakable of the three rides is laid whole outside the view, its centre the spawn band\'s margin and its own radius past the edge or more, and in no solid', () => {
    const laid = [ride('stand', SEED), ...BED_SEEDS.map((seed) => ride('kiter', seed))].flatMap((r) => r.laid);
    expect(laid.length).toBeGreaterThan(CAP);
    for (const l of laid) {
      expect(l.radius).toBe(settingNumber('prop_small_radius_L'));
      expect(l.past).toBeGreaterThanOrEqual(PAST - hair(PAST));
      expect(l.gap).toBeGreaterThanOrEqual(-hair(l.radius));
    }
  });
});

describe('THE FINDING: a knight who does not go to the food laid for him gets no more (BALANCE-build.md l.118, l.122, l.130, l.132)', () => {
  const cases: readonly (readonly [Who, number])[] = [['stand', SEED], ...BED_SEEDS.map((seed) => ['kiter', seed] as const)];
  for (const [who, seed] of cases) {
    it(`(9) ${who}, seed ${seed}: the breakables he left stand where they were laid and the food he left lies, they fill food_field_cap, and every opportunity from then to the level's last is skipped`, () => {
      const r = ride(who, seed);
      expect(r.end).toBeNull();
      // "Drops stay until taken"; "No loot opportunity restarts on leaving view": a breakable that did not break stands, unmoved.
      const broken = r.broken.map((b) => b.id);
      const whole = r.laid.filter((l) => !broken.includes(l.id));
      expect(r.standing).toEqual(whole.map((l) => ({ id: l.id, pos: l.pos })));
      // The limit is full of what he left: breakables that stand and food that lies, no carrier and no mark.
      expect(r.standing.length + r.lying).toBe(CAP);
      // From the first opportunity that found it full, every one to the level's last is skipped.
      const first = r.dues.findIndex((d) => d.before >= CAP);
      expect(first).toBeGreaterThanOrEqual(0);
      const rest = r.dues.slice(first);
      expect(rest.map((d) => d.made)).toEqual(rest.map(() => 'none'));
      expect(rest[rest.length - 1]!.n).toBe(LAST);
      // And no food came to him in all that time: none laid, none marked, none taken.
      const from = rest[0]!.tick;
      expect(r.laid.filter((l) => l.tick >= from)).toEqual([]);
      expect(r.given.filter((g) => g.tick >= from)).toEqual([]);
      expect(r.taken.filter((t) => t.tick >= from)).toEqual([]);
    });
  }
});

describe('a Roast Haunch at full health (BALANCE-build.md l.122; BALANCE-feel.md l.193)', () => {
  // PICK (BALANCE-build.md l.122, "`food_heal` = 30 HP of missing health": the plan does not say whether a
  // food he touches with no health missing is taken or left lying): it is taken at the touch, as every
  // direct floor pickup is (BALANCE-feel.md l.193), and heals none. To undo: one line of the field's step 9
  // (leave a food lying while his health is whole). The lead's word of Dec 11, 2026, 4:18 AM MT: "your pick
  // stands, as built, held by a clause, written in your record".
  it('(10) is taken at the touch and heals none: off the ground, the collect told, no heal told, his health as it was', () => {
    const f = fieldFixture();
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp);
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: TOUCH, y: 0 }, pickup: PICKUP.food, amount: HEAL });
    f.ctx.takeEvents();
    tick(f);
    expect(f.state.field.pickups).toEqual([]);
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp);
    const events = f.ctx.takeEvents();
    expect(events.filter((e) => e.type === 'pickupCollected')).toMatchObject([{ kind: PICKUP.food, amount: HEAL }]);
    expect(events.filter((e) => e.type === 'riderHealed')).toEqual([]);
  });
});
