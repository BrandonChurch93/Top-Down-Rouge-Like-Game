// THE FIRST TEN MINUTES, the field's part: clauses of the plan that a first ride of level 1 of land 1 meets and
// that no test of the folder held (the lead's order of Dec 9, 2026, 12:32 AM MT: a sweep of exact changes
// laid over src/sim/field/index.ts, each survivor read beside the plan's line, then one test for each clause
// of the plan that no test holds, each seen red on its throwaway change). The sweep, its survivors and the
// change each test here was seen red on stand in work/reports/rider_field_builder.md.
// The plan's lines:
//  - game-plan/BALANCE-build.md l.118: "Drops stay until taken."
//  - game-plan/ENEMIES-bosses.md l.70: "Gems never time out, so nothing is lost."
//  - game-plan/GAME-PLAN-systems.md l.281: "A chest opens when touched. Left on the ground it waits, so a
//    player can ride round it until an evolution is ready."
//  - game-plan/BALANCE-feel.md l.193: the touch is the radius of the "direct floor pickups (food, chests,
//    magnet orb, bomb)"; l.194: the pull's speed is "accelerating to `16.0 L/s` after `0.25 s` of flight".
//  - game-plan/BALANCE-build.md l.123: the Horn pulls "every visible floor XP gem to the rider".
//  - game-plan/GAME-PLAN-exact-rules.md l.87 (F5): "The fly-in is presentation, not a second payout step";
//    l.85 (F4): "no other unopened drop converts"; BALANCE-build.md l.134: "The ring break and clear magnet
//    visuals do not create duplicate payable objects."
//  - game-plan/GAME-PLAN-exact-rules.md l.97 (G3): "A non-Victory exit does not pull in loose gold or
//    unopened chests."
//  - game-plan/BALANCE-feel.md l.191: `rider_body_radius_L` is "used for solid wall, prop, Sand Ridge, and
//    soft crowd push-through collision".
//  - game-plan/BALANCE-build.md l.118: "A visible target or floor item is one whose gameplay collision shape
//    intersects that rectangle; offscreen chests, gems and enemies do not get a screen-effect hit from the
//    item"; game-plan/GAME-PLAN-exact-rules.md l.81 (F2): "Clear ordinary on-screen enemies ... leave their
//    gems and carried coins where they fell ... Remove off-screen ordinary enemies without loot."
//  - game-plan/BALANCE-build.md l.134: "merge new raw XP into the nearest large gem (tie: older, then ID)".
//  - game-plan/BALANCE-build.md l.126, l.127: a gem for each "elite death", "one elite pouch"
//    (src/sim/contract/types.ts, EnemyForm: a named elite is an elite).
//  - game-plan/BALANCE-build.md l.122: food, "One opportunity every `food_every_s` ... `food_field_cap` = 3
//    reserved+loose"; l.132: "Food due while its limit is full skips that scheduled opportunity"; "An
//    on-screen ordinary killed by the warning only emits its F2 gem and carried coin, not a reserved
//    tactical; lifts the reservation".
//  - game-plan/BALANCE-feel.md l.132: the ring's wall is "a `0.40 L` outer stake/wall band"; the lead's
//    ruling of Dec 6, 2026, 12:49 AM MT: "a pickup or a chest in the band is moved to the nearest free place
//    inside".
// No expected number is typed: every size and time is a setting, a prose number of the plan or a sum of
// them, and every count is the length of a list of this file.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { PICKUP_KINDS, stepSeconds, stubModules, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, EndRoute, Enemy, Vec } from '../../../src/sim/contract/index';
import { LINE, PICKUP, PROP, field, gemTier, pullSpeed } from '../../../src/sim/field/index';
import { body } from '../rider/helpers';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { RIDE_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts): the
// two long waits of this file take every tick of a whole level of the field's two steps.
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const TWO = 1 + 1;
const TOUCH = settingNumber('pickup_collect_radius_L');
const REACH = settingNumber('pickup_reach_L');
const BODY = settingNumber('rider_body_radius_L');
const PROP_R = settingNumber('prop_small_radius_L');
/** A hair of a length: the root of the machine's own step of a number, of that length. */
const hair = (size: number): number => size * Math.sqrt(Number.EPSILON);
/** The ticks of the pull's ramp (BALANCE-feel.md l.194). */
const AFTER = ticksOf(proseNumber('pickup_pull_ramp_after_s'));
/** The first ride: level 1 of land 1, the fixture's own start; its whole length on the wave clock, in ticks. */
const levelTicks = (f: FieldFixture): number => ticksOf(f.ctx.data.level(f.state.meta.start.level).lengthS);
const farFrom = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
/** A chest laid by hand where the test says, as one an elite left there. */
function chestAt(f: FieldFixture, pos: Vec): void {
  f.state.field.chests.push({ id: f.state.field.chests.length, pos: { ...pos }, source: 'elite', baseGold: f.ctx.data.numbers('chest_gold')[0]!, opened: false, touched: false });
}
/** One of each loose thing of the field at a place: a gem, a coin and a pickup of every kind of the plan. */
function layAll(f: FieldFixture, at: (i: number) => Vec): void {
  let i = 0;
  field.place(f.state, f.ctx, { kind: 'gem', pos: at(i++), xp: settingNumber('xp_fodder') });
  field.place(f.state, f.ctx, { kind: 'coin', pos: at(i++), gold: settingNumber('coin'), line: LINE.coin });
  for (const kind of PICKUP_KINDS) field.place(f.state, f.ctx, { kind: 'pickup', pos: at(i++), pickup: kind, amount: kind === PICKUP.food ? settingNumber('food_heal') : 0 });
}
/** The loose things and the chests as plain data: what a wait must leave as it was. */
const ground = (f: FieldFixture): string => JSON.stringify([f.state.field.gems, f.state.field.coins, f.state.field.pickups, f.state.field.chests, f.state.field.touchedChests]);

describe('drops stay until taken (BALANCE-build.md l.118; ENEMIES-bosses.md l.70)', () => {
  it('(1) a gem, a coin and a pickup of every kind that he does not come to lie where they fell for the whole length of the level, each the same thing, and are his when he comes', () => {
    const f = fieldFixture();
    // Past his reach and past the window itself, a row along x: no pull, no screen effect, no touch.
    const row = (i: number): Vec => ({ x: f.state.view.base.w + REACH * (i + 1), y: 0 });
    layAll(f, row);
    expect(f.state.field.gems.length).toBe(1);
    expect(f.state.field.coins.length).toBe(1);
    expect(f.state.field.pickups.map((p) => p.kind)).toEqual([...PICKUP_KINDS]);
    const before = ground(f);
    const n = levelTicks(f);
    expect(n).toBeGreaterThan(ticksOf(settingNumber('food_every_s')));
    tick(f, n);
    expect(f.state.clock.wave).toBe(n);
    expect(ground(f)).toBe(before);
    expect(f.xp).toEqual([]);
    expect(f.state.gold.collected).toBe(0);
    // He comes at last: each is taken as on its first tick.
    f.state.rider.pos = { ...f.state.field.gems[0]!.pos };
    tick(f);
    expect(f.xp).toEqual([{ amount: settingNumber('xp_fodder'), source: 'gem' }]);
    f.state.rider.pos = { ...f.state.field.coins[0]!.pos };
    tick(f);
    expect(f.state.gold.lines[LINE.coin]).toBe(settingNumber('coin'));
    // TURNED Dec 11, 2026 (row O1949, the lead's ruling of 8:00 AM MT: "a knight who misses nothing leaves the
    // Roast Haunch lying"): he comes missing food_heal, as a hit would leave him, so the haunch is his too and
    // makes him whole; the whole knight's haunch is held in tests/sim/field/food-whole.test.ts.
    f.state.rider.hp = f.state.rider.maxHp - settingNumber('food_heal');
    for (const kind of PICKUP_KINDS) {
      const p = f.state.field.pickups.find((x) => x.kind === kind)!;
      f.state.rider.pos = { ...p.pos };
      tick(f);
      expect(f.state.field.pickups.some((x) => x.kind === kind)).toBe(false);
    }
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp);
    expect(f.state.field.gems).toEqual([]);
    expect(f.state.field.coins).toEqual([]);
    expect(f.state.field.pickups).toEqual([]);
  });
});

describe('a chest left on the ground waits (GAME-PLAN-systems.md l.281; BALANCE-feel.md l.193)', () => {
  it('(2) for the whole length of the level, with the knight far off, it lies where it fell, not noted and not opened', () => {
    const f = fieldFixture();
    chestAt(f, { x: f.state.view.base.w + REACH, y: 0 });
    const before = ground(f);
    tick(f, levelTicks(f));
    expect(ground(f)).toBe(before);
    expect(f.state.field.touchedChests).toEqual([]);
  });

  it('(3) he rides round it, inside his pickup reach and a hair past his touch, as long as the pull\'s ramp and a round more: it is not noted, not moved and not opened; the tick his touch reaches it, it is noted', () => {
    const f = fieldFixture();
    const at = { x: f.state.rider.pos.x + REACH + REACH, y: f.state.rider.pos.y };
    chestAt(f, at);
    const before = ground(f);
    // A hair past the touch: the root of the machine's own step of a number, of the touch.
    const round = TOUCH * (1 + Math.sqrt(Number.EPSILON));
    expect(round).toBeGreaterThan(TOUCH);
    expect(round).toBeLessThan(REACH);
    const steps = AFTER + AFTER;
    for (let i = 0; i <= steps + steps; i++) {
      const turn = (TWO * Math.PI * i) / steps;
      f.state.rider.pos = { x: at.x + Math.cos(turn) * round, y: at.y + Math.sin(turn) * round };
      expect(farFrom(f.state.rider.pos, at)).toBeGreaterThan(TOUCH);
      tick(f);
      expect(ground(f)).toBe(before);
    }
    // One step in, onto his touch exactly.
    f.state.rider.pos = { x: at.x + TOUCH, y: at.y };
    tick(f);
    expect(f.state.field.touchedChests).toEqual([0]);
    expect(f.state.field.chests[0]!.touched).toBe(true);
    expect(f.state.field.chests[0]!.opened).toBe(false);
    expect(f.state.field.chests[0]!.pos).toEqual(at);
  });
});

describe('the Horn and a gem already in flight (BALANCE-feel.md l.194; BALANCE-build.md l.123)', () => {
  it('(4) a gem that flies to him when the Horn is taken keeps the speed of its own flight: the Horn starts no flight anew', () => {
    const horned = fieldFixture();
    const plain = fieldFixture();
    // A gem on screen from the first tick, past the plan's reach: he has the reach for it in both beds.
    const far = plain.state.view.x + plain.state.view.w / TWO - TOUCH - plain.state.rider.pos.x;
    expect(far).toBeGreaterThan(REACH);
    expect(Math.abs(plain.state.rider.pos.y - plain.state.view.y)).toBeLessThan(plain.state.view.h / TWO);
    for (const f of [horned, plain]) {
      f.state.build.derived.pickupRadius = far;
      field.place(f.state, f.ctx, { kind: 'gem', pos: { x: f.state.rider.pos.x + far, y: f.state.rider.pos.y }, xp: settingNumber('xp_fodder') });
      // It flies the whole ramp: from here on its speed is the ramp's, a flight begun anew would have the first.
      tick(f, AFTER);
      expect(f.state.field.gems.length).toBe(1);
      expect(f.state.field.gems[0]!.pos.x).toBeLessThan(f.state.rider.pos.x + far - pullSpeed(f.ctx, 0) * stepSeconds() * AFTER);
      expect(f.xp).toEqual([]);
    }
    expect(pullSpeed(plain.ctx, AFTER)).toBeGreaterThan(pullSpeed(plain.ctx, 0));
    // The Horn at his feet in one bed, nothing in the other: the gem is on screen, so the Horn's pull is laid on it.
    field.place(horned.state, horned.ctx, { kind: 'pickup', pos: { ...horned.state.rider.pos }, pickup: PICKUP.horn, amount: 0 });
    let flown = 0;
    while (plain.state.field.gems.length > 0) {
      tick(horned);
      tick(plain);
      flown += 1;
      expect(horned.state.field.pickups).toEqual([]);
      expect(horned.state.field.gems.map((g) => g.pos)).toEqual(plain.state.field.gems.map((g) => g.pos));
      expect(horned.xp).toEqual(plain.xp);
      expect(flown).toBeLessThanOrEqual(AFTER + AFTER);
    }
    // The flight went on for more ticks than the one the Horn was taken on, and ended in both beds alike.
    expect(flown).toBeGreaterThan(TWO);
    expect(plain.xp).toEqual([{ amount: settingNumber('xp_fodder'), source: 'gem' }]);
  });
});

describe('the fly-in of a clear pays nothing again (GAME-PLAN-exact-rules.md l.85, l.87; BALANCE-build.md l.134)', () => {
  it('(5) after the clear a gem and a coin in his touch, food at his feet and a chest in his touch are left to the settling: step 9 takes none of them, on any tick of the fly-in', () => {
    const f = fieldFixture();
    const here = f.state.rider.pos;
    f.state.rider.hp = f.state.rider.maxHp / TWO;
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: here.x + TOUCH, y: here.y }, xp: settingNumber('xp_fodder') });
    field.place(f.state, f.ctx, { kind: 'coin', pos: { x: here.x - TOUCH, y: here.y }, gold: settingNumber('coin'), line: LINE.coin });
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: here.x, y: here.y }, pickup: PICKUP.food, amount: settingNumber('food_heal') });
    f.state.field.chests.push({ id: 0, pos: { x: here.x, y: here.y + TOUCH }, source: 'elite', baseGold: f.ctx.data.numbers('chest_gold')[0]!, opened: true, touched: false });
    f.state.field.chests.push({ id: 1, pos: { x: here.x, y: here.y - TOUCH }, source: 'elite', baseGold: f.ctx.data.numbers('chest_gold')[0]!, opened: false, touched: false });
    field.beginClear(f.state, f.ctx);
    expect(f.state.run.phase).toBe('settling');
    // Paid once, at the clear itself.
    const paid = { xp: [...f.xp], gold: f.state.gold.collected, hp: f.state.rider.hp, events: f.ctx.events.filter((e) => e.type === 'pickupCollected').length };
    expect(paid.xp).toEqual([{ amount: settingNumber('xp_fodder'), source: 'gem' }]);
    expect(paid.gold).toBeGreaterThan(0);
    // LAID BY HAND (row O4367): at the clear the bed's payUnopened opened the chest of id 1, and step 9 passes
    // an opened chest by, so the two lines on the chests below could not fall whatever step 9 did. The test's
    // own hand shuts it again and draws it to half his touch, off the exact length whose side no test holds:
    // now only step 9's standing still in the settling keeps it unnoted.
    f.state.field.chests[1]!.opened = false;
    f.state.field.chests[1]!.pos = { x: here.x, y: here.y - TOUCH / TWO };
    const settle = ticksOf(settingNumber('victory_settle_s'));
    expect(settle).toBeGreaterThan(1);
    for (let i = 1; i < settle; i++) {
      f.state.clock.tick += 1;
      field.collect(f.state, f.ctx);
      field.settle(f.state, f.ctx);
      expect(f.state.run.phase).toBe('settling');
      expect(f.xp).toEqual(paid.xp);
      expect(f.state.gold.collected).toBe(paid.gold);
      expect(f.state.rider.hp).toBe(paid.hp);
      expect(f.state.field.pickups.map((p) => p.kind)).toEqual([PICKUP.food]);
      expect(f.state.field.touchedChests).toEqual([]);
      expect(f.state.field.chests.map((c) => c.touched)).toEqual([false, false]);
      expect(f.ctx.events.filter((e) => e.type === 'pickupCollected').length).toBe(paid.events);
    }
  });

  it('(5b) after the clear a chest never opened that lies inside his touch, with nothing else in his reach, is not noted on any tick of the fly-in', () => {
    const f = fieldFixture();
    const here = f.state.rider.pos;
    field.beginClear(f.state, f.ctx);
    expect(f.state.run.phase).toBe('settling');
    // LAID BY HAND, after the clear (row O4367): the bed's payUnopened opens every chest that lies at the
    // clear, and step 9 passes an opened chest by. So the test's own hand lays one never opened inside his
    // touch once the clear is done, and nothing else lies in his reach: only step 9's standing still in the
    // settling keeps it from being noted, and no other line of this case can fall before the one on it.
    chestAt(f, { x: here.x, y: here.y - TOUCH / TWO });
    const settle = ticksOf(settingNumber('victory_settle_s'));
    expect(settle).toBeGreaterThan(1);
    for (let i = 1; i < settle; i++) {
      f.state.clock.tick += 1;
      field.collect(f.state, f.ctx);
      field.settle(f.state, f.ctx);
      expect({ noted: f.state.field.touchedChests, touched: f.state.field.chests.map((c) => c.touched) }).toEqual({ noted: [], touched: [false] });
    }
  });
});

describe('a ride ended by no victory pulls nothing in (GAME-PLAN-exact-rules.md l.97, G3)', () => {
  const ROUTES: Exclude<EndRoute, 'clear'>[] = ['endRun', 'restart', 'leave'];
  it.each(ROUTES)('(6) after the end by %s a gem and a coin in his reach lie still and unpaid, food at his feet is not eaten and a chest in his touch is not noted', (route) => {
    const f = fieldFixture();
    const here = f.state.rider.pos;
    f.state.rider.hp = f.state.rider.maxHp / TWO;
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: here.x + REACH, y: here.y }, xp: settingNumber('xp_fodder') });
    field.place(f.state, f.ctx, { kind: 'coin', pos: { x: here.x - REACH, y: here.y }, gold: settingNumber('coin'), line: LINE.coin });
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: here.x, y: here.y }, pickup: PICKUP.food, amount: settingNumber('food_heal') });
    chestAt(f, { x: here.x, y: here.y + TOUCH });
    field.endRun(f.state, f.ctx, route);
    expect(f.state.run.phase).toBe('ended');
    expect(f.state.rider.hp).toBeGreaterThan(0);
    const before = ground(f);
    const banked = f.state.gold.banked;
    const flight = Math.ceil(REACH / (settingNumber('pickup_pull_speed_L_s') * stepSeconds()));
    expect(flight).toBeGreaterThan(1);
    for (let i = 0; i < flight; i++) {
      f.state.clock.tick += 1;
      field.collect(f.state, f.ctx);
      expect(ground(f)).toBe(before);
    }
    expect(f.xp).toEqual([]);
    expect(f.state.gold.collected).toBe(0);
    expect(f.state.gold.banked).toBe(banked);
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp / TWO);
  });
});

describe('a breakable is met by his body, not by his middle (BALANCE-feel.md l.191)', () => {
  /** A standard prop laid by hand at a distance along x from the knight, and one tick of the field. */
  function propAt(d: number): FieldFixture {
    const f = fieldFixture();
    f.state.field.props.push({ id: 0, pos: { x: f.state.rider.pos.x + d, y: f.state.rider.pos.y }, kind: PROP.standard, hp: 0, radius: PROP_R });
    tick(f);
    return f;
  }
  const broken = (f: FieldFixture): number => f.ctx.events.filter((e) => e.type === 'propBroken').length;

  it('(7) a prop his body circle reaches breaks though his middle is clear of it; one a hair past his body stands', () => {
    // His middle is outside the prop's circle in all three; his body reaches it in the first two.
    const half = propAt(PROP_R + BODY / TWO);
    expect(half.state.field.props).toEqual([]);
    expect(broken(half)).toBe(1);
    const edge = propAt(PROP_R + BODY - hair(PROP_R + BODY));
    expect(edge.state.field.props).toEqual([]);
    expect(broken(edge)).toBe(1);
    const clear = propAt(PROP_R + BODY + hair(PROP_R + BODY));
    expect(clear.state.field.props.length).toBe(1);
    expect(broken(clear)).toBe(0);
  });
});

describe('on screen is the body\'s circle, not its middle (BALANCE-build.md l.118; GAME-PLAN-exact-rules.md l.81)', () => {
  /** The size of the bodies of this bed: the knight's own body radius, a size of the plan. */
  const R = BODY;
  /** Past the right edge of the rectangle shown by a part of its radius: `part` under one reaches in, over one is whole outside. */
  const pastEdge = (f: FieldFixture, part: number, over: Partial<Enemy> = {}): Enemy =>
    body(f, f.state.view.x + f.state.view.w / TWO + R * part, f.state.view.y, { radius: R, ...over });
  const IN = 1 / TWO;
  const OUT = 1 + 1 / TWO;

  it('(8) the Keg kills an ordinary body whose circle reaches the screen though its middle is off it, and not one whole off it', () => {
    const killed: number[] = [];
    const f = fieldFixture({}, {
      enemies: {
        init() {}, move() {}, cleanUp() {},
        spawn: () => { throw new Error('not used'); },
        damage(_s, _c, hit) { return { dealt: hit.amount, killed: false }; },
        kill(_s, _c, id) { killed.push(id); },
        remove() {},
      },
    });
    const reaches = pastEdge(f, IN);
    const off = pastEdge(f, OUT);
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { ...f.state.rider.pos }, pickup: PICKUP.keg, amount: 0 });
    tick(f);
    expect(f.state.field.pickups).toEqual([]);
    expect(killed).toEqual([reaches.id]);
    expect(killed).not.toContain(off.id);
  });

  it('(9) the Phial asks the Freeze of a body whose circle reaches the screen though its middle is off it, and not of one whole off it', () => {
    const asked: number[] = [];
    const f = fieldFixture({}, { weapons: { ...stubModules().weapons, freeze: (_s, _c, id) => { asked.push(id); } } });
    const reaches = pastEdge(f, IN);
    const off = pastEdge(f, OUT);
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { ...f.state.rider.pos }, pickup: PICKUP.phial, amount: 0 });
    tick(f);
    expect(f.state.field.pickups).toEqual([]);
    expect(asked).toEqual([reaches.id]);
    expect(asked).not.toContain(off.id);
  });

  it('(10) at a warning\'s clearing a body whose circle reaches the screen leaves its gem and its coin where it stood; one whole off it leaves nothing', () => {
    const f = fieldFixture();
    const reaches = pastEdge(f, IN, { carriesGold: true });
    field.drop(f.state, f.ctx, reaches, false);
    expect(f.state.field.gems.map((g) => g.xp)).toEqual([settingNumber('xp_fodder')]);
    expect(f.state.field.coins.map((c) => c.gold)).toEqual([settingNumber('coin')]);
    const off = pastEdge(f, OUT, { carriesGold: true });
    field.drop(f.state, f.ctx, off, false);
    expect(f.state.field.gems.length).toBe(1);
    expect(f.state.field.coins.length).toBe(1);
  });
});

describe('the merge at the cap: a tie goes to the older gem (BALANCE-build.md l.134)', () => {
  it.each([{ side: 1, name: 'the older on his right' }, { side: -1, name: 'the older on his left' }])('(11) of two large gems as far from the source one as the other, the new experience joins the older: $name', ({ side }) => {
    const f = fieldFixture();
    const cap = settingNumber('gem_merge_over');
    const breaks = f.ctx.data.numbers('gem_tier_breaks');
    const large = breaks[breaks.length - 1]! + settingNumber('xp_fodder');
    expect(gemTier(f.ctx, large)).toBe(breaks.length);
    const from = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
    // The two large gems first, the older on the side named, each the reach from the source; then small ones, far off, up to the cap.
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: from.x + side * REACH, y: from.y }, xp: large });
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: from.x - side * REACH, y: from.y }, xp: large });
    for (let i = TWO; i < cap; i++) field.place(f.state, f.ctx, { kind: 'gem', pos: { x: f.state.view.base.w + i, y: f.state.view.base.h }, xp: settingNumber('xp_fodder') });
    const [older, younger] = [f.state.field.gems[0]!, f.state.field.gems[1]!];
    expect(f.state.field.gems.length).toBe(cap);
    expect(older.id).toBeLessThan(younger.id);
    // The bed holds: neither was moved off its place by a solid, so the two are as far from the source.
    expect(older.pos).toEqual({ x: from.x + side * REACH, y: from.y });
    expect(younger.pos).toEqual({ x: from.x - side * REACH, y: from.y });
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...from }, xp: settingNumber('xp_medium') });
    expect(f.state.field.gems.length).toBe(cap);
    expect(older.xp).toBe(large + settingNumber('xp_medium'));
    expect(younger.xp).toBe(large);
  });
});

describe('a named elite leaves what an elite leaves (BALANCE-build.md l.126, l.127)', () => {
  it('(12) its death lays one gem of xp_elite and one pouch on the pouch\'s line, where it fell', () => {
    const f = fieldFixture();
    const at = { x: f.state.rider.pos.x + REACH + REACH, y: f.state.rider.pos.y };
    field.drop(f.state, f.ctx, body(f, at.x, at.y, { form: 'namedElite', hpClass: 'Elite' }), true);
    expect(f.state.field.gems.map((g) => ({ xp: g.xp, pos: g.pos }))).toEqual([{ xp: settingNumber('xp_elite'), pos: at }]);
    expect(f.state.field.coins.map((c) => ({ gold: c.gold, line: c.line, pos: c.pos }))).toEqual([{ gold: settingNumber('pouch'), line: LINE.pouch, pos: at }]);
  });
});

describe('the band of a locked ring is as wide as the plan says and no wider (BALANCE-feel.md l.132)', () => {
  const BAND = proseNumber('boss_arena_band_L');
  const RING = settingNumber('boss_arena_radius_L');
  const WAYS: Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];
  /** A field with a boss's ring locked about the knight. */
  function ringed(): FieldFixture {
    const f = fieldFixture();
    const { x, y } = f.state.rider.pos;
    const fight: BossFight = {
      fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: f.state.clock.tick,
      ring: { x, y, r: RING, locked: true }, open: false, openUntil: 0, own: {},
    };
    f.state.boss = fight;
    return f;
  }
  const fromMiddle = (f: FieldFixture, p: Vec): number => farFrom(p, f.state.boss!.ring!);

  it.each(WAYS)('(13) on the way (%o): a pickup and a chest a hair inside the band\'s outer reach are moved inside the wall; a hair past it they lie where they fell', (way) => {
    const f = ringed();
    const ring = f.state.boss!.ring!;
    const place = (d: number): Vec => ({ x: ring.x + way.x * d, y: ring.y + way.y * d });
    const inBand = place(RING + BAND - hair(RING));
    const past = place(RING + BAND + hair(RING));
    field.place(f.state, f.ctx, { kind: 'pickup', pos: inBand, pickup: PICKUP.horn, amount: 0 });
    field.place(f.state, f.ctx, { kind: 'pickup', pos: past, pickup: PICKUP.keg, amount: 0 });
    f.state.field.chests.push({ id: 0, pos: { ...inBand }, source: 'elite', baseGold: f.ctx.data.numbers('chest_gold')[0]!, opened: false, touched: false });
    f.state.field.chests.push({ id: 1, pos: { ...past }, source: 'elite', baseGold: f.ctx.data.numbers('chest_gold')[0]!, opened: false, touched: false });
    // The bed holds: no solid of the level moved the two pickups at their laying.
    const laid = f.state.field.pickups.map((p) => ({ ...p.pos }));
    expect(laid).toEqual([inBand, past]);
    tick(f);
    const [horn, keg] = [f.state.field.pickups[0]!, f.state.field.pickups[1]!];
    expect(fromMiddle(f, horn.pos)).toBeLessThanOrEqual(RING - BODY + hair(RING));
    expect(fromMiddle(f, f.state.field.chests[0]!.pos)).toBeLessThanOrEqual(RING - BODY + hair(RING));
    expect(keg.pos).toEqual(past);
    expect(f.state.field.chests[1]!.pos).toEqual(past);
  });
});

describe('food at its limit (BALANCE-build.md l.122, l.132)', () => {
  const FOOD = ticksOf(settingNumber('food_every_s'));
  const WAIT = ticksOf(settingNumber('food_carrier_fallback_s'));
  const CAP = settingNumber('food_field_cap');
  const foodProps = (f: FieldFixture): number => f.state.field.props.filter((p) => p.kind === PROP.food).length;
  const looseFood = (f: FieldFixture): number => f.state.field.pickups.filter((p) => p.kind === PICKUP.food).length;
  /** The regulars marked to carry food, of the field's own part. */
  const carriers = (f: FieldFixture): number[] => (f.state.field.own as unknown as { foodCarriers: number[] }).foodCarriers;
  /** Food laid loose, out of his touch and each on a place of its own, until `n` lie loose. */
  function layFood(f: FieldFixture, n: number): void {
    for (let i = looseFood(f); i < n; i++) {
      field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: f.state.rider.pos.x + REACH * (i + TWO), y: f.state.rider.pos.y + REACH }, pickup: PICKUP.food, amount: settingNumber('food_heal') });
    }
    expect(looseFood(f)).toBe(n);
  }
  /** A regular that comes, far from the knight and on the screen's far side of nothing: an eligible carrier. */
  const comes = (f: FieldFixture): Enemy => body(f, f.state.rider.pos.x - REACH * CAP, f.state.rider.pos.y - REACH * CAP);

  it('(14) food due while the limit is full of loose food skips that opportunity: no food prop then, and none of it later when the food is gone', () => {
    const f = fieldFixture();
    layFood(f, CAP);
    f.state.clock.wave = FOOD - 1;
    tick(f);
    expect(foodProps(f)).toBe(0);
    // The food is gone; the opportunity that was skipped is not made up: nothing comes of it in the wait of a mark and a tick more.
    f.state.field.pickups = [];
    comes(f);
    tick(f, WAIT + 1);
    expect(foodProps(f)).toBe(0);
    expect(carriers(f)).toEqual([]);
    expect(looseFood(f)).toBe(0);
  });

  it('(15) a food prop that stands is counted to the limit with the loose food: the next opportunity, a mark, is skipped', () => {
    const f = fieldFixture();
    f.state.clock.wave = FOOD - 1;
    tick(f);
    expect(foodProps(f)).toBe(1);
    layFood(f, CAP - 1);
    f.state.clock.wave = FOOD + FOOD - 1;
    tick(f);
    // No mark waits: one who comes is not marked, and no prop falls back from it.
    comes(f);
    tick(f, WAIT + 1);
    expect(carriers(f)).toEqual([]);
    expect(foodProps(f)).toBe(1);
    expect(looseFood(f)).toBe(CAP - 1);
  });

  it('(16) a marked carrier is counted to the limit with the food prop and the loose food: the next opportunity, a prop, is skipped', () => {
    const f = fieldFixture();
    f.state.clock.wave = FOOD + FOOD - 1;
    tick(f);
    expect(foodProps(f)).toBe(1);
    const carrier = comes(f);
    tick(f);
    expect(carriers(f)).toEqual([carrier.id]);
    layFood(f, CAP - TWO);
    f.state.clock.wave = FOOD + FOOD + FOOD - 1;
    tick(f);
    expect(foodProps(f)).toBe(1);
    expect(carriers(f)).toEqual([carrier.id]);
    // The bed holds: with one place free under the limit the same opportunity is a food prop.
    const free = fieldFixture();
    free.state.clock.wave = FOOD + FOOD - 1;
    tick(free);
    const other = comes(free);
    tick(free);
    expect(carriers(free)).toEqual([other.id]);
    free.state.clock.wave = FOOD + FOOD + FOOD - 1;
    tick(free);
    expect(foodProps(free)).toBe(TWO);
  });

  it('(17) a food carrier cleared by a warning leaves its gem and no food, and its reservation is lifted', () => {
    const f = fieldFixture();
    f.state.clock.wave = FOOD + FOOD - 1;
    tick(f);
    const carrier = comes(f);
    tick(f);
    expect(carriers(f)).toEqual([carrier.id]);
    // On the screen, so that the clearing leaves its gem.
    carrier.pos = { x: f.state.view.x, y: f.state.view.y };
    field.drop(f.state, f.ctx, carrier, false);
    expect(looseFood(f)).toBe(0);
    expect(f.state.field.gems.map((g) => g.xp)).toEqual([settingNumber('xp_fodder')]);
    expect(carriers(f)).toEqual([]);
  });
});
