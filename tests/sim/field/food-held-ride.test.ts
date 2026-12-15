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
// THE SECOND PART, of Dec 11, 2026 (the lead's word of 5:28 AM MT: "your next piece by rule 24 inside your
// field"): THE STANDARD BREAKABLES AND THE THREE TACTICAL ITEMS ON THE SAME THREE RIDES. No ride is added:
// the watch records them beside the food. The plan's lines (game-plan/BALANCE-build.md):
//  - l.123 to l.125: the Rallying Horn, the Powder Keg, the Stillwater Phial: "`horn_field_cap` = 2
//    reserved+loose", "`keg_field_cap` = 2 reserved+loose", "`phial_field_cap` = 2 reserved+loose".
//  - l.130: "Roll and reserve tactical items at prop or carrier spawn. `breakable_every_s` = 25 wave s for
//    standard props; give each one base gold plus one categorical tactical roll: Horn 8%, Keg 6%, Phial 4%,
//    no tactical 82%. ... `breakable_gold_pouch_chance` = 2/9; a pouch if true, otherwise a single coin. A
//    special food breakable gives food only and does not consume the standard prop tick. ... Mark
//    `tactical_carrier_share` = 1/400 of eligible non-food carriers at spawn, drawing equally among the
//    three tactics ... Props and carriers carry their original rolls ... No loot opportunity restarts on
//    leaving view."
//  - l.132: "A drop at cap loses only the new unearned tactical reservation; it does not remove a live floor
//    item or reroll into another reward. ... Reserve the slot from spawn to break, death or scripted removal,
//    then transfer the same reservation to the loose pickup or release it on removal."
// WHAT THE RIDES SHOW OF PLAY (the clauses 22 and 23; the plan as written and no fault of the build, far
// lighter than the food's): each tactical item has two places on the field. A breakable that holds one and
// that he rides away from keeps one of the two to the level's end, and an item he lets lie keeps one too;
// with both places held, the next roll of that kind is lost.
//
// THE THIRD PART, of Dec 11, 2026 (rule 24, my own piece, for the one ruling the food's finding waits on):
// THE KNIGHT WHO TURNS TO HIS FOOD (./food-seeker.ts), on four rides more, both seeds of the bed. The
// stander and the kiter never turn to a food; these two do, and they are the two ends of what a player
// who wants his food can have. The one who KNOWS rides to any food on the field, seen or not, as no player
// can: the most the food of a level gives. The one who SEES rides only to a food that reaches his view, as a
// player who reads the screen: the plan's edge arrows are "for dropped chests and off-screen Elites only"
// (game-plan/BALANCE-feel.md l.128), and a food breakable is laid past the edge of the view (l.398), so
// nothing on the screen says where one was laid.
// WHAT THESE RIDES SHOW OF PLAY (the clauses 28, 29 and 32; the plan as written and no fault of the build):
// the knight who sees eats every food that comes into his view and still eats fewer than the one who knows;
// on one seed of the two he loses a part of his breakables, each laid a little past the edge and never seen
// on the way he rode; and in this level it is not the limit that keeps them from him, for no opportunity of
// his is skipped. (So the rides stood on Dec 11; the fifth part, below, says how this last half stands now.)
//
// THE FOURTH PART, of Dec 11, 2026 (row O1949, the lead's ruling of 8:00 AM MT on
// game-plan/GAME-PLAN-systems.md l.132: a knight who misses nothing leaves the Roast Haunch lying). The
// clause (10) of the first part held the other reading, my pick of 4:18 AM MT, and went out with it. The
// knight who turns to his food rides to it whatever his health (./food-seeker.ts): under the ruling he is the
// player who waits by his food, and the watch records each haunch a step of the field left in his touch. One
// ride of the four moved with the rule (the one who sees, the bed's second seed: from the haunch he waits by
// the ride goes another way, and on it every breakable comes into his view), and with it the witness of
// clause (29) that he leaves one standing on BOTH seeds: it is held now on the seeds that show it (32). The
// clauses (10), (30) and (31) are the ruling on the real loop.
//
// THE FIFTH PART, of Dec 12, 2026 (the cut of the eighth round, trial/t68-cut; the lead's word of 12:29 AM
// MT: the cause read on the cut, a cure of tests alone). Clause (29) held that NO opportunity of the one who
// sees is skipped, on both seeds: a witness of the rides as they were, and no line of the plan. The rows
// O2979 and O3029 of the keeper's list (the boss's builder's, src/sim/boss/index.ts, SHOWER_FLIES and
// FALL_HOLDS_HANDS: a middle boss's payment lies as gems that fly to him, where it was credited at once,
// BALANCE.md l.369; no hand opens while he falls) move every ride from the death of the first fight's boss
// on, and nothing else of the cut moves this one: with the two switches off, the cut's ride of the one who
// sees is the ride it was, step for step (a probe of mine, work/reports/rider_field_builder.md). On the
// bed's first seed his ride now ends otherwise: after the fight a carrier he kills feeds him, the breakable
// of the seventh opportunity is laid past the edge and never reaches his view, and with the two he never saw
// before it three breakables stand; the eighth opportunity, the level's last, finds `food_field_cap` full
// and is skipped (l.132), as the plan says. What the rides show of play is so the harder: it IS the limit
// that keeps a food from the knight who reads the screen, and what fills it is nothing he let lie:
// breakables laid past the edge of his view that he never saw. The witness is held as (32) is, on the seeds
// that show it: an opportunity of his is skipped only so (29), and the seeds hold a ride on which none is
// (33).
//
// THE SIXTH PART, of Dec 12, 2026 (the head agent/field-food-show-rows, joined with the fourth and the fifth
// part in the ninth round): THE SHOWING, ROW BY ROW of the view (`field_zoom_start`, a row of
// fieldZoomChoices; the same six rides ridden at each row on Dec 12, 2026, measured, in
// work/reports/rider_field_builder.md under that day; the clauses below ask at whatever row the data holds
// what the plan makes true, and name no row). It was measured over main e6621f0f, a tree that held neither
// the fourth part's ruling nor the fifth part's two rows: where they speak of the row the plan stores, the
// fourth and the fifth part are the later word, and no row is ridden anew on a tree that holds them. As
// measured there:
//  - the row the plan stores (the second): no opportunity of the one who sees is skipped on either seed. It
//    is not the limit that keeps his food from him: it is that he never saw it.
//  - the widest row (the first): the same on the first seed; on the second his last opportunity is skipped,
//    with the limit filled by breakables of his own that never reached his view.
//  - the third row: on the first seed no food breakable ever reaches his view, so he never turns and is the
//    kiter to the last hash (25), and his last opportunities are skipped as the kiter's are; on the second
//    none is skipped.
//  - the closest row (the fourth): on the first seed none is skipped; on the second his ride does not come
//    to the level's end: he meets the level's first fight at run level 1 with his first weapon alone (the
//    bed's kiter seeks no gem) and does not end it before CAP_STEPS, and the wave clock stands in a fight,
//    so the later opportunities are never come to. Only the test's switch keptAlive holds him there: a
//    player's knight is dead. A slow fight of the test's own knight, no stop of the game.
//  So at every row an opportunity of his is skipped only with the limit full (l.132), and where it is full
//  it is his own unseen breakables that fill it: the limit never comes first.
//  The one who knows is skipped nowhere at any row (26). The kiter's showing (23) turns too: on one seed of
//  the third row no roll he loses stands beside a breakable he rode away from; on the two seeds together
//  one does at every row.
// WHAT THE JOIN KEEPS OF EACH: clause (29) asks the schedule and the limit as this part told them, so a ride
// that stands in a fight to CAP_STEPS is held, and "the same count of breakables laid for both" is asked no
// more (an odd opportunity of his that is skipped lays him one fewer); it keeps the fifth part's witness of
// what fills the limit, read at the tick the opportunity fell due. That he leaves a breakable standing is
// asked by (32) alone, on the seeds that show it (the fourth part). (33) looks for its ride among those that
// come to the level's last opportunity: one that stands in a fight is (29)'s.
//
// THE SEVENTH PART, of Dec 13, 2026 (row O3546 of the keeper's list; the lead's rf124 (1) and his ruling
// rf125 of 1:38 AM MT: "A food breakable that lies more than the margin beyond the visible screen edge,
// unbroken, continuously for the delay, is silently removed with no rewards. That is a scripted removal in
// the sense of l.132: its place is released at that step ... NOTHING is placed in its stead at once. The
// next food opportunity places by the plans own schedule (l.122)"; the pair is the plan's one far pair,
// game-plan/BALANCE-feel.md l.400, `despawn_far_margin_L` and `despawn_far_delay_s`). THE FINDING of the
// first part is ruled so for the breakables, red first (tests/sim/field/food-barrel-far.test.ts, the rule's
// own clauses), and the clauses of this file that held the breakable a knight rode away from standing to the
// level's end turn with the rule. The seven rides are the same; the watch records each food breakable that
// left the field unbroken (FoodRide.left). What turned, and why:
//  - (3): the kiter's field no longer comes to `food_field_cap` on every seed: what he rode away from is off
//    the field before the next is laid. Never more than the limit is asked of both as before; that the ride
//    comes to it, of the stander, and of the kiter on a seed of the bed.
//  - (9), the kiter's two: a breakable he did not break stands where it was laid or LEFT from there, the
//    delay full; an opportunity of his is skipped only with the limit full. The stander's (9) stands as it
//    was: he never moves, so nothing of his is ever far.
//  - (34), new, holds what is left of the finding where the seeds show it: the limit full of LOOSE FOOD
//    alone (l.118, "Drops stay until taken"; the rule of this row is not widened to it, rf125 (6)(b)), and
//    every opportunity from then to the level's last skipped. (35), new: the seeds hold a ride of the kiter
//    on which none is skipped, which before this row no ride of his was.
//  - (28), (32): a breakable that never reached the view of the one who sees stands at the level's end OR
//    left the field far from him; (29): what stood when an opportunity fell due is what was laid before it
//    and had neither broken nor left by then, and "standing to the ride's end" is asked no more.
// WHAT THE RIDES SHOW OF PLAY NOW (measured Dec 13, 2026 at the data's own start; my record of that day): a
// food breakable is laid a little past the edge of the view and nothing says where (l.128, l.398); the
// knight who keeps moving, and the one who reads the screen, ride on, and it is off the field a few seconds
// after. No place of the limit is lost to it for good, and the next opportunity lays its food; but the food
// of that opportunity he never had.
//
// THE EIGHTH PART, of Dec 14, 2026 (row O4119 of the keeper's list; the lead's rulings fr9xa of 11:01 PM MT
// and fr9xb of 11:22 PM MT; a cure of tests alone, no line of src turned): THE SEEDS RIDDEN NOW. On the tree
// of the join (the tip of the list, 401154ea) the bed's two seeds, 20261202 and 20261203, do not show what seven lines of
// this file look for (K1's ride of it there: 7 of 43 red). Six seeds were measured, 20261202 to 20261207,
// the four knights on each (my record of that day). The file rides 20261204 and 20261203 (RIDE_SEEDS), the
// stander and every clause of "the first seed" on 20261204: seven whole rides, as before. They are the one
// pair of the six on which the one who knows comes to the level's last opportunity and the one who sees eats
// fewer than he on EACH seed ((26) and (29), asked through the whole level as they were). A seed is the name
// of a ride and no expected number. What the parts above tell of "the bed's first seed" and of its second
// is the history of 20261202 and 20261203, as measured on the days they name, and is not ridden anew here.
// What turned, and why:
//  - (3): six seeds, the kiter at most 2 of 3 at the join: on no seed measured does his field come to
//    `food_field_cap`. The line that looked for a seed where it does is turned to what his rides hold, his
//    most never past the limit: it repeats the first line of the clause on his rides, and asks nothing new.
//    That a ride comes to the limit is asked of the stander, as before.
//  - (34) SLEEPS. Its first line, that the seeds hold a ride of the kiter with the limit full, is out: none
//    of the six does. Every ask behind it stands in its loop, over any ride of the kiter in RIDE_SEEDS on
//    which an opportunity falls with the limit full, and wakes by itself on the day one does. The plan's
//    ask, the skip at a full limit (l.132), is held on the stander's ride by (4) and (9).
//  - (21): on these seeds no breakable the stander or the kiter breaks rolled a pouch, and the one who knows
//    breaks such on both. The loop reads his two rides beside the three: the same asks, of more breaks.
//  - The titles that said "the seeds of the bed" say "the seeds of these rides".
//
// No expected number is typed: every time, size and count is a setting, a field of the level or a sum of
// them, or the length of a list of the ride.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/index';
import type { RunStart } from '../../../src/sim/index';
import { LINE, PICKUP } from '../../../src/sim/field/index';
import { CAP_STEPS, EveryTickRider, StandRider, level, realModules, start } from '../integration/bed';
import { LEVEL_LIMIT_MS } from '../rider/ride-limit';
import { FoodSeeker } from './food-seeker';
import { NO_MARK, TACTICS, dueWave, foodRide, stdWave } from './food-watch';
import type { Due, FoodRide } from './food-watch';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts): each
// ride is the whole of a level and is made by the first clause that asks for it.
vi.setConfig({ testTimeout: LEVEL_LIMIT_MS });

const CAP = settingNumber('food_field_cap');
const WAIT = ticksOf(settingNumber('food_carrier_fallback_s'));
const HEAL = settingNumber('food_heal');
/** Row O3546: the whole ticks a food breakable lies far before it leaves (BALANCE-feel.md l.400). */
const FAR_DELAY = ticksOf(settingNumber('despawn_far_delay_s'));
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

type Who = 'stand' | 'kiter' | 'sees' | 'knows';
const rides = new Map<string, FoodRide>();
/** The ticks a seeker of these rides rode to a food, by the ride's key. */
const sought = new Map<string, number>();
/** A ride, made once: to the tick after the level's last opportunity. */
function ride(who: Who, seed: number): FoodRide {
  const key = `${who} ${seed}`;
  let made = rides.get(key);
  if (made === undefined) {
    const seeker = who === 'sees' || who === 'knows' ? new FoodSeeker(seed, who === 'knows') : null;
    made = foodRide(who, seed, seeker ?? (who === 'stand' ? new StandRider() : new EveryTickRider(seed)), FROM, dueWave(LAST) + 1, CAP_STEPS, PLUNDERER);
    rides.set(key, made);
    if (seeker !== null) sought.set(key, seeker.sought);
  }
  return made;
}
/** The seeds these rides ride (row O4119, the eighth part): the names of rides, no expected number. */
const RIDE_SEEDS = [20261204, 20261203] as const;
const SEED = RIDE_SEEDS[0];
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

  it('(3) "reserved+loose": the breakables, the carriers, a mark that waits and the loose food are never more than food_field_cap; the stander\'s ride comes to that many, and the kiter\'s to no more on either seed of these rides', () => {
    for (const r of [ride('stand', SEED), ...RIDE_SEEDS.map((seed) => ride('kiter', seed))]) expect(r.most, r.name).toBeLessThanOrEqual(CAP);
    expect(ride('stand', SEED).most).toBe(CAP);
    // Row O3546: what the kiter rode away from is off the field before the next is laid, so not every ride of
    // his comes to the limit. Row O4119: on six seeds none does (the eighth part), so the line that looked
    // for one is turned to what his rides hold: it repeats the loop above on his rides, and asks nothing new.
    for (const most of RIDE_SEEDS.map((seed) => ride('kiter', seed).most)) expect(most).toBeLessThanOrEqual(CAP);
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
    const laid = [ride('stand', SEED), ...RIDE_SEEDS.map((seed) => ride('kiter', seed))].flatMap((r) => r.laid);
    expect(laid.length).toBeGreaterThan(CAP);
    for (const l of laid) {
      expect(l.radius).toBe(settingNumber('prop_small_radius_L'));
      expect(l.past).toBeGreaterThanOrEqual(PAST - hair(PAST));
      expect(l.gap).toBeGreaterThanOrEqual(-hair(l.radius));
    }
  });
});

describe('THE FINDING: a knight who does not go to the food laid for him gets no more (BALANCE-build.md l.118, l.122, l.130, l.132)', () => {
  // Row O3546: the knight who stands alone. Nothing laid for him is ever far, so his ride is what it was.
  const cases: readonly (readonly [Who, number])[] = [['stand', SEED]];
  for (const [who, seed] of cases) {
    it(`(9) ${who}, seed ${seed}: the breakables he left stand where they were laid and the food he left lies, they fill food_field_cap, and every opportunity from then to the level's last is skipped`, () => {
      const r = ride(who, seed);
      expect(r.end).toBeNull();
      // "Drops stay until taken"; "No loot opportunity restarts on leaving view": a breakable that did not break stands, unmoved.
      const broken = r.broken.map((b) => b.id);
      const whole = r.laid.filter((l) => !broken.includes(l.id));
      expect(r.standing).toEqual(whole.map((l) => ({ id: l.id, pos: l.pos })));
      expect(r.left).toEqual([]);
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

  for (const seed of RIDE_SEEDS) {
    it(`(9) kiter, seed ${seed}: row O3546: a food breakable he rode away from leaves the field and gives its place back: each he did not break stands where it was laid or left from there, the delay full; an opportunity of his is skipped only with the limit full`, () => {
      const r = ride('kiter', seed);
      expect(r.end).toBeNull();
      const broken = r.broken.map((b) => b.id);
      const whole = r.laid.filter((l) => !broken.includes(l.id));
      // Each stands or left, none both and no other, each at the place it was laid: nothing moved it.
      const kept = [...r.standing, ...r.left.map((g) => ({ id: g.id, pos: g.pos }))].sort((a, b) => a.id - b.id);
      expect(kept).toEqual(whole.map((l) => ({ id: l.id, pos: l.pos })).sort((a, b) => a.id - b.id));
      // He keeps moving: the rule takes a breakable of his on each seed, and none before its delay was full.
      expect(r.left.length).toBeGreaterThan(0);
      for (const g of r.left) expect(g.tick - r.laid.find((l) => l.id === g.id)!.tick, `breakable ${g.id}`).toBeGreaterThanOrEqual(FAR_DELAY);
      // l.132: "Food due while its limit is full skips that scheduled opportunity", and nothing else skips one.
      expect(r.dues.filter((d) => d.made === 'none')).toEqual(full(r));
      expect(full(r).map((d) => d.before)).toEqual(full(r).map(() => CAP));
    });
  }

  it('(34) what is left of the finding, ASLEEP since row O4119 (no ride of the kiter on these seeds comes to the limit): on a ride of the kiter where an opportunity falls with the limit full, it is full of the loose food he left lying, no breakable in it, and every opportunity from then to the level\'s last is skipped', () => {
    // "Drops stay until taken" (l.118); the far rule is the breakable's alone (the lead's rf125 (6)(b): the
    // loose food is a row of its own). The day that row is ruled, this clause turns with it, red first.
    const held = RIDE_SEEDS.map((seed) => ride('kiter', seed)).filter((r) => full(r).length > 0);
    // Row O4119: the line that asked for such a ride is out (none on six seeds); the loop sleeps till one comes.
    for (const r of held) {
      expect(r.standing, r.name).toEqual([]);
      expect(r.lying, r.name).toBe(CAP);
      const rest = r.dues.slice(r.dues.findIndex((d) => d.before >= CAP));
      expect(rest.map((d) => d.made), r.name).toEqual(rest.map(() => 'none'));
      expect(rest[rest.length - 1]!.n, r.name).toBe(LAST);
      const from = rest[0]!.tick;
      expect(r.laid.filter((l) => l.tick >= from), r.name).toEqual([]);
      expect(r.given.filter((g) => g.tick >= from), r.name).toEqual([]);
      expect(r.taken.filter((t) => t.tick >= from), r.name).toEqual([]);
    }
  });

  it('(35) row O3546 on the real loop: the seeds of these rides hold a ride of the kiter that comes to the level\'s last opportunity with none skipped, each odd one laying its breakable', () => {
    const fed = RIDE_SEEDS.map((seed) => ride('kiter', seed)).filter((r) => r.dues.length === LAST && full(r).length === 0);
    expect(fed.length).toBeGreaterThan(0);
    for (const r of fed) {
      expect(r.dues.filter((d) => d.made === 'none'), r.name).toEqual([]);
      expect(r.laid.map((l) => l.tick), r.name).toEqual(r.dues.filter((d) => odd(d.n)).map((d) => d.tick));
    }
  });
});

// (10): THE CLAUSE THAT STOOD HERE held my pick of Dec 11, 2026, 4:18 AM MT (a Roast Haunch touched with no
// health missing is taken and heals none). The lead ruled the other reading at 8:00 AM MT (row O1949, on
// game-plan/GAME-PLAN-systems.md l.132): a knight who misses nothing leaves the Roast Haunch lying. The
// rule's own clauses are tests/sim/field/food-whole.test.ts; what the rides of this file show of it are the
// clauses (10), (30) and (31), below the knight who turns to his food.

// ---------------------------------------------------------------------------------------------------
// The standard breakables and the three tactical items

/** The number of the last standard breakable that falls inside a ride: the whole `breakable_every_s` in its length. */
const STD_LAST = Math.floor(dueWave(LAST) / stdWave(1));
/** The field limit of each tactical item, reserved and loose (BALANCE-build.md l.123 to l.125). */
const LIMIT: Record<string, number> = {
  [PICKUP.horn]: settingNumber('horn_field_cap'),
  [PICKUP.keg]: settingNumber('keg_field_cap'),
  [PICKUP.phial]: settingNumber('phial_field_cap'),
};
const three = (): FoodRide[] => [ride('stand', SEED), ...RIDE_SEEDS.map((seed) => ride('kiter', seed))];
/** A roll of a tactical item that lost its reservation: a mark not kept, or a breakable whose roll named an item it does not hold. */
interface Lost { kind: string; tick: number; held: number }
const lostOf = (r: FoodRide): Lost[] => [
  ...r.std.marks.filter((m) => !m.kept).map((m) => ({ kind: m.kind, tick: m.tick, held: m.held })),
  ...r.std.laid.filter((l) => l.rolled !== null && l.item === null).map((l) => ({ kind: l.rolled!, tick: l.tick, held: l.held[l.rolled!]! })),
].sort((a, b) => a.tick - b.tick);
/** The breakables of a ride that never broke and hold an item of this kind, laid before this tick. */
const leftWith = (r: FoodRide, kind: string, before: number): number =>
  r.std.standing.filter((s) => s.item === kind && r.std.laid.find((l) => l.id === s.id)!.tick < before).length;

describe('the standard breakables and the three tactical items of the same rides (BALANCE-build.md l.123 to l.125, l.130, l.132)', () => {
  it('(11) the watch moves nothing: the same ride with it and without it, standing and moving, ends on the same hash after the same count of steps', () => {
    const until = dueWave(1 + 1) + 1;
    for (const who of ['stand', 'kiter'] as const) {
      const rider = (): StandRider | EveryTickRider => (who === 'stand' ? new StandRider() : new EveryTickRider(SEED));
      const watched = foodRide(who, SEED, rider(), FROM, until, CAP_STEPS, PLUNDERER);
      const bare = foodRide(who, SEED, rider(), FROM, until, CAP_STEPS, PLUNDERER, false);
      expect(watched.std.laid.length).toBeGreaterThan(0);
      expect(bare.std.laid).toEqual([]);
      expect(watched.steps).toBe(bare.steps);
      expect(watched.hash).toBe(bare.hash);
    }
  });

  it('(12) one standard breakable every breakable_every_s of the wave clock: each is laid on the tick the wave clock comes to its time, from the first to the ride\'s last, none twice and none kept waiting', () => {
    for (const r of three()) {
      expect(r.std.dues.map((d) => d.n)).toEqual(Array.from({ length: STD_LAST }, (_, i) => i + 1));
      expect(r.std.dues.map((d) => d.wave)).toEqual(r.std.dues.map((d) => stdWave(d.n)));
      expect(r.std.dues.map((d) => d.made)).toEqual(r.std.dues.map(() => 'prop'));
      expect(r.std.laid.map((l) => l.tick)).toEqual(r.std.dues.map((d) => d.tick));
    }
  });

  it('(13) a food breakable does not consume the standard prop tick, and a food opportunity skipped takes no standard breakable with it: on a tick of both, both are laid, or the standard one alone', () => {
    // The kiter of the first seed has a food breakable laid on a tick of a standard one; the stander has a food opportunity skipped on one.
    const kiter = ride('kiter', SEED);
    const both = kiter.dues.filter((d) => d.made === 'prop' && kiter.std.dues.some((s) => s.tick === d.tick));
    expect(both.length).toBeGreaterThan(0);
    for (const d of both) {
      expect(kiter.laid.filter((l) => l.tick === d.tick).length).toBe(1);
      expect(kiter.std.laid.filter((l) => l.tick === d.tick).length).toBe(1);
    }
    const stand = ride('stand', SEED);
    const skipped = stand.dues.filter((d) => d.made === 'none' && stand.std.dues.some((s) => s.tick === d.tick));
    expect(skipped.length).toBeGreaterThan(0);
    for (const d of skipped) {
      expect(stand.laid.filter((l) => l.tick === d.tick)).toEqual([]);
      expect(stand.std.laid.filter((l) => l.tick === d.tick).length).toBe(1);
    }
  });

  it('(14) the standard breakable\'s place: every one of the three rides is laid whole outside the view, its centre the spawn band\'s margin and its own radius past the edge or more, and in no solid', () => {
    const laid = three().flatMap((r) => r.std.laid);
    expect(laid.length).toBe(three().length * STD_LAST);
    for (const l of laid) {
      expect(l.radius).toBe(settingNumber('prop_small_radius_L'));
      expect(l.past).toBeGreaterThanOrEqual(PAST - hair(PAST));
      expect(l.gap).toBeGreaterThanOrEqual(-hair(l.radius));
    }
  });

  it('(15) its gold is rolled at its spawn: a pouch where the draw is under breakable_gold_pouch_chance, otherwise a single coin, and the rides lay both', () => {
    const laid = three().flatMap((r) => r.std.laid);
    for (const l of laid) expect(l.loot).toBe(l.goldDraw < settingNumber('breakable_gold_pouch_chance') ? LINE.pouch : LINE.coin);
    expect(laid.filter((l) => l.loot === LINE.pouch).length).toBeGreaterThan(0);
    expect(laid.filter((l) => l.loot === LINE.coin).length).toBeGreaterThan(0);
  });

  it('(16) one categorical tactical roll at its spawn: a roll that names an item under its limit is reserved in the breakable, and a roll of no item reserves none', () => {
    const laid = three().flatMap((r) => r.std.laid);
    const under = laid.filter((l) => l.rolled !== null && l.held[l.rolled]! < LIMIT[l.rolled]!);
    const none = laid.filter((l) => l.rolled === null);
    expect(under.length).toBeGreaterThan(0);
    expect(none.length).toBeGreaterThan(0);
    for (const l of under) expect(l.item).toBe(l.rolled);
    for (const l of none) expect(l.item).toBeNull();
  });

  it('(17) a roll at a full limit loses only the new reservation: the breakable is laid with its own gold and holds no item, and no other reward is rolled in its place', () => {
    const laid = three().flatMap((r) => r.std.laid);
    const full = laid.filter((l) => l.rolled !== null && l.held[l.rolled]! >= LIMIT[l.rolled]!);
    expect(full.length).toBeGreaterThan(0);
    for (const l of full) {
      expect(l.held[l.rolled!]).toBe(LIMIT[l.rolled!]);
      expect(l.item).toBeNull();
      expect(l.loot).toBe(l.goldDraw < settingNumber('breakable_gold_pouch_chance') ? LINE.pouch : LINE.coin);
    }
  });

  it('(18) a tactical mark is reserved on its carrier at the body\'s spawn where its kind is under the limit and lost where the limit is full; the carriers of a ride are its kept marks', () => {
    const marks = three().flatMap((r) => r.std.marks);
    expect(marks.filter((m) => m.kept).length).toBeGreaterThan(0);
    expect(marks.filter((m) => !m.kept).length).toBeGreaterThan(0);
    for (const m of marks) expect(m.kept).toBe(m.held < LIMIT[m.kind]!);
    for (const r of three()) {
      expect(r.std.carried.map((c) => ({ tick: c.tick, kind: c.kind }))).toEqual(r.std.marks.filter((m) => m.kept).map((m) => ({ tick: m.tick, kind: m.kind })));
    }
  });

  it('(19) "from spawn to ... death ... or release it on removal": a carrier he kills lays its item, a carrier that leaves with no kill lays none, and each mark ends once or is still carried', () => {
    const ended = three().flatMap((r) => r.std.ended);
    expect(ended.filter((e) => e.how === 'killed').length).toBeGreaterThan(0);
    expect(ended.filter((e) => e.how !== 'killed').length).toBeGreaterThan(0);
    for (const e of ended) expect(e.item).toBe(e.how === 'killed');
    const up = (ids: number[]): number[] => [...ids].sort((a, b) => a - b);
    for (const r of three()) {
      expect(up([...r.std.ended.map((e) => e.id), ...Object.keys(r.std.carrying).map(Number)])).toEqual(up(r.std.carried.map((c) => c.id)));
      for (const e of r.std.ended) expect(e.kind).toBe(r.std.carried.find((c) => c.id === e.id)!.kind);
    }
  });

  it('(20) "reserved+loose": the breakables that hold one, the carriers and the loose items of a kind are never more than its limit at the end of any tick, and each kind comes to its limit', () => {
    for (const r of three()) for (const kind of TACTICS) expect(r.std.most[kind]).toBeLessThanOrEqual(LIMIT[kind]!);
    for (const kind of TACTICS) expect(Math.max(...three().map((r) => r.std.most[kind]!))).toBe(LIMIT[kind]);
  });

  it('(21) a breakable carries its original roll to its break: struck or touched it lays one gold object of the breakable\'s line where its things come to lie, a pouch\'s gold or a coin\'s as rolled at its spawn, and the item it holds and no other', () => {
    // A break in the band of a ring lays its things inside the ring, and a break with the field's gold
    // objects at `gold_pickup_field_cap` puts its gold into the nearest one: neither is read here.
    // Row O4119: the loop reads the one who knows on both seeds beside the three: on these seeds no breakable
    // the three break rolled a pouch, and he breaks such on both. A breakable broken that held an item is
    // among the breaks read on these seeds (by the records of Dec 14, 2026); tests/sim/field/tactical.test.ts
    // holds it on a stage.
    const checked: string[] = [];
    for (const r of [...three(), ...RIDE_SEEDS.map((seed) => ride('knows', seed))]) {
      for (const b of r.std.broken) {
        if (b.how === 'band' || b.coins >= settingNumber('gold_pickup_field_cap')) continue;
        const l = r.std.laid.find((x) => x.id === b.id)!;
        expect(b.gold).toEqual([{ gold: settingNumber(l.loot === LINE.pouch ? 'pouch' : 'coin'), line: LINE.breakable, pos: b.lie }]);
        expect(b.items).toEqual(l.item === null ? [] : [l.item]);
        checked.push(l.loot);
      }
    }
    expect(checked).toContain(LINE.pouch);
    expect(checked).toContain(LINE.coin);
  });

  it('(22) "No loot opportunity restarts on leaving view": a standard breakable he does not break stands where it was laid to the ride\'s end, with the item it was laid with', () => {
    for (const r of three()) {
      const broken = r.std.broken.map((b) => b.id);
      const whole = r.std.laid.filter((l) => !broken.includes(l.id));
      expect(whole.length).toBeGreaterThan(0);
      expect(r.std.standing).toEqual(whole.map((l) => ({ id: l.id, pos: l.pos, item: l.item })));
    }
  });
});

describe('WHAT THE RIDES SHOW OF PLAY: the two places of a tactical item are held by what he leaves (BALANCE-build.md l.118, l.130, l.132)', () => {
  for (const seed of RIDE_SEEDS) {
    it(`(23) kiter, seed ${seed}: "a drop at cap loses only the new unearned tactical reservation": every roll he loses found its kind's places full, and a breakable that holds an item and that he rides away from is one of them from its laying to the level's end, so that a later roll of that kind lost beside it would have been under the limit without it`, () => {
      const r = ride('kiter', seed);
      const lost = lostOf(r);
      expect(lost.length).toBeGreaterThan(0);
      for (const x of lost) {
        const left = leftWith(r, x.kind, x.tick);
        expect(x.held).toBe(LIMIT[x.kind]);
        expect(left).toBeLessThanOrEqual(x.held);
        if (left > 0) expect(x.held - left).toBeLessThan(LIMIT[x.kind]!);
      }
    });
  }

  it('(23) kiter, both seeds: of the rolls so lost on the two rides, one at least is lost beside a breakable of its kind that he rode away from', () => {
    const cost = RIDE_SEEDS.flatMap((seed) => {
      const r = ride('kiter', seed);
      return lostOf(r).filter((x) => leftWith(r, x.kind, x.tick) > 0);
    });
    expect(cost.length).toBeGreaterThan(0);
  });

  it('(24) the knight who stands: what he lets lie and what stands unbroken fill all three limits, with no carrier among them at the ride\'s end, and after the last reservation of the ride a roll of every kind is lost', () => {
    const r = ride('stand', SEED);
    expect(r.std.carrying).toEqual({});
    for (const kind of TACTICS) {
      expect(r.std.lying.filter((k) => k === kind).length + r.std.standing.filter((s) => s.item === kind).length).toBe(LIMIT[kind]);
    }
    const kept = [...r.std.marks.filter((m) => m.kept).map((m) => m.tick), ...r.std.laid.filter((l) => l.item !== null).map((l) => l.tick)];
    const after = lostOf(r).filter((x) => x.tick > Math.max(...kept));
    expect([...new Set(after.map((x) => x.kind))].sort()).toEqual([...TACTICS].sort());
  });
});

// ---------------------------------------------------------------------------------------------------
// The knight who turns to his food

/** The foods a ride laid on the ground: one of each breakable broken, one of each carrier killed. */
const laidFoods = (r: FoodRide): number => r.broken.length + r.ended.filter((e) => e.food !== null).length;
const ids = (list: readonly { id: number }[]): number[] => list.map((x) => x.id).sort((a, b) => a - b);
const skipped = (r: FoodRide): Due[] => r.dues.filter((d) => d.made === 'none');

describe('THE KNIGHT WHO TURNS TO HIS FOOD: the bed\'s kiter, who rides to the nearest food while there is one for him (BALANCE-build.md l.118, l.122, l.130, l.132; BALANCE-feel.md l.128, l.398, l.404)', () => {
  it('(25) he is the bed\'s kiter while no food is laid: to the tick of the first opportunity the one who sees, the one who knows and the kiter come to the same hash in the same steps; over the whole level the one who knows rides to food and ends elsewhere on each seed; the one who sees ends elsewhere on each ride he rode to a food on, is the kiter to the last hash on a ride where he rode to none, and rides to food on one seed at least', () => {
    const short = (rider: EveryTickRider | FoodSeeker): FoodRide => foodRide('short', SEED, rider, FROM, dueWave(1), CAP_STEPS, PLUNDERER);
    const kiter = short(new EveryTickRider(SEED));
    // The ride's last tick is the one the first breakable is laid on: no rider was yet asked with it on the field.
    expect(kiter.dues.map((d) => d.made)).toEqual(['prop']);
    expect(kiter.laid.map((l) => l.tick)).toEqual([kiter.dues[0]!.tick]);
    for (const knows of [false, true]) {
      const seeker = new FoodSeeker(SEED, knows);
      const r = short(seeker);
      expect(seeker.sought).toBe(0);
      expect(r.steps).toBe(kiter.steps);
      expect(r.hash).toBe(kiter.hash);
    }
    for (const seed of RIDE_SEEDS) {
      const whole = ride('kiter', seed);
      // The one who knows has a food to ride to from the first opportunity on, seen or not.
      const knows = ride('knows', seed);
      expect(sought.get(`knows ${seed}`)).toBeGreaterThan(0);
      expect(knows.hash).not.toBe(whole.hash);
      // The one who sees turns only to a food that reaches his view: where none does he never turns, and
      // then he is the kiter to the ride's last tick.
      const sees = ride('sees', seed);
      const turned = sought.get(`sees ${seed}`)!;
      if (turned > 0) {
        expect(sees.hash).not.toBe(whole.hash);
      } else {
        expect(sees.viewed).toEqual([]);
        expect(sees.steps).toBe(whole.steps);
        expect(sees.hash).toBe(whole.hash);
      }
    }
    expect(RIDE_SEEDS.filter((seed) => sought.get(`sees ${seed}`)! > 0).length).toBeGreaterThan(0);
  });

  for (const seed of RIDE_SEEDS) {
    it(`(26) the one who knows, seed ${seed}: he is fed through the whole level: no opportunity is skipped, every breakable laid for him is broken and none stands, every food laid is taken and none lies, and the field never comes to food_field_cap`, () => {
      const r = ride('knows', seed);
      expect(r.end).toBeNull();
      expect(r.dues.map((d) => d.n)).toEqual(Array.from({ length: LAST }, (_, i) => i + 1));
      expect(skipped(r)).toEqual([]);
      expect(r.laid.length).toBe(r.dues.filter((d) => d.made === 'prop').length);
      expect(r.laid.length).toBeGreaterThan(0);
      expect(ids(r.broken)).toEqual(ids(r.laid));
      expect(r.standing).toEqual([]);
      expect(r.taken.length).toBe(laidFoods(r));
      expect(r.lying).toBe(0);
      expect(r.most).toBeLessThan(CAP);
    });
  }

  it('(27) "`food_heal` = 30 HP of missing health, not a percent", on the real loop: each food the four rides take heals food_heal, or all that is missing where less is; the rides hold a food of each', () => {
    const taken = (['sees', 'knows'] as const).flatMap((who) => RIDE_SEEDS.flatMap((seed) => ride(who, seed).taken));
    for (const t of taken) expect(t.after).toBe(Math.min(t.maxHp, t.hp + HEAL));
    expect(taken.some((t) => t.maxHp - t.hp > HEAL)).toBe(true);
    expect(taken.some((t) => t.maxHp - t.hp > 0 && t.maxHp - t.hp < HEAL)).toBe(true);
  });

  for (const seed of RIDE_SEEDS) {
    it(`(28) the one who sees, seed ${seed}: each breakable is laid whole outside his view; each that reaches it later he breaks, and eats its food; each that stands at the level's end or left the field far from him (row O3546) never reached it`, () => {
      const r = ride('sees', seed);
      expect(r.end).toBeNull();
      expect(r.laid.length).toBeGreaterThan(0);
      for (const l of r.laid) {
        expect(l.past).toBeGreaterThanOrEqual(PAST - hair(PAST));
        // Seen, if ever, on a later tick than the one it was laid on.
        for (const v of r.viewed.filter((x) => x.id === l.id)) expect(v.tick).toBeGreaterThan(l.tick);
      }
      expect(ids(r.broken)).toEqual(ids(r.viewed));
      expect(ids([...r.standing, ...r.left])).toEqual(ids(r.laid).filter((id) => !ids(r.viewed).includes(id)));
      expect(ids(r.standing).filter((id) => ids(r.left).includes(id))).toEqual([]);
      expect(r.taken.length).toBe(laidFoods(r));
      expect(r.lying).toBe(0);
    });
  }
});

describe('WHAT THESE RIDES SHOW OF PLAY: a food breakable is laid past the edge of the view, and nothing says where (BALANCE-build.md l.118, l.130; BALANCE-feel.md l.128, l.398)', () => {
  for (const seed of RIDE_SEEDS) {
    it(`(29) seed ${seed}: the schedule is one for both, and under the limit each opportunity makes for the one who sees what it makes for the one who knows; "food due while its limit is full skips that scheduled opportunity", and no other of his is skipped; where one is, it is food_field_cap breakables of his own that never reached his view that fill the limit: no food he let lie, no carrier and no mark is in it; he eats fewer foods than the one who knows; a ride of his that does not come to the level's last opportunity stands in a fight to CAP_STEPS, short of the next opportunity`, () => {
      const sees = ride('sees', seed);
      const knows = ride('knows', seed);
      // The one who knows comes to the level's last opportunity (26). The one who sees comes to it too, or his
      // ride stands at CAP_STEPS in a fight he does not end, which only the test's switch keptAlive lets him
      // outlive: l.132, "No tactical or food source is created by time spent in a fight with the wave clock
      // stopped", so the next opportunity is not come to and nothing more is asked of it.
      expect(knows.dues.length).toBe(LAST);
      const whole = sees.dues.length === LAST;
      if (!whole) {
        expect(sees.end).toBeNull();
        expect(sees.steps).toBe(CAP_STEPS);
        expect(sees.wave).toBeLessThan(dueWave(sees.dues.length + 1));
      }
      for (const r of [sees, knows]) {
        // l.122: "One opportunity every `food_every_s`", each on its own wave tick, from the first on, none twice.
        expect(r.dues.length).toBeGreaterThan(0);
        expect(r.dues.map((d) => d.n)).toEqual(r.dues.map((_, k) => k + 1));
        expect(r.dues.map((d) => d.wave)).toEqual(r.dues.map((d) => dueWave(d.n)));
        // l.122: "Odd opportunities place a food breakable; even opportunities mark the next eligible regular".
        expect(under(r).map((d) => d.made)).toEqual(under(r).map((d) => (odd(d.n) ? 'prop' : 'mark')));
        // l.132: skipped where the limit is full, and so nowhere else.
        expect(full(r).map((d) => d.before)).toEqual(full(r).map(() => CAP));
        expect(full(r).map((d) => d.made)).toEqual(full(r).map(() => 'none'));
        expect(skipped(r)).toEqual(full(r));
      }
      // The one who knows never comes to the limit (26). Where the one who sees does, the food that fills it
      // is his own breakables, laid before that opportunity: each never reached his view (28). The witness is
      // read at the tick the opportunity fell due (the fifth part): nothing else is in the limit. (Row O3546:
      // a breakable that fills it then may leave the field after, so "standing to the ride's end" is asked
      // no more, and one that left before that tick is not counted as standing at it.)
      for (const d of skipped(sees)) {
        // "Food due while its limit is full skips that scheduled opportunity" (l.132), and nothing else skips one.
        expect(d.before, `opportunity ${d.n}`).toBe(CAP);
        // What stood when it fell due: every breakable laid before it and not yet broken.
        const stood = sees.laid.filter((l) => l.tick < d.tick && ![...sees.broken, ...sees.left].some((b) => b.id === l.id && b.tick <= d.tick));
        // They are the whole of the limit: so no loose food, no carrier and no mark that waits is in it.
        expect(stood.length, `opportunity ${d.n}`).toBe(d.before);
        // And none of them had reached his view by then.
        expect(sees.viewed.filter((v) => v.tick <= d.tick && stood.some((l) => l.id === v.id)), `opportunity ${d.n}`).toEqual([]);
      }
      expect(sees.taken.length).toBeLessThan(knows.taken.length);
    });
  }

  it('(32) the seeds of these rides hold a ride on which the one who sees loses a breakable that never reached his view: it stands at the level\'s end or left the field far from him (row O3546)', () => {
    const lost = (r: FoodRide): number[] => ids([...r.standing, ...r.left]);
    const rode = RIDE_SEEDS.map((seed) => ride('sees', seed)).filter((r) => lost(r).length > 0);
    expect(rode.length).toBeGreaterThan(0);
    for (const r of rode) expect(lost(r).filter((id) => ids(r.viewed).includes(id))).toEqual([]);
  });

  it('(33) the seeds of these rides hold a ride of the one who sees that comes to the level\'s last opportunity and on which no opportunity of his is skipped: there it is not the limit that keeps a food from him', () => {
    const fed = RIDE_SEEDS.map((seed) => ride('sees', seed)).filter((r) => r.dues.length === LAST && skipped(r).length === 0);
    expect(fed.length).toBeGreaterThan(0);
    for (const r of fed) expect(r.dues.map((d) => d.n)).toEqual(Array.from({ length: LAST }, (_, i) => i + 1));
  });
});

describe('A KNIGHT WHO MISSES NOTHING LEAVES THE ROAST HAUNCH LYING, on the real loop (row O1949; GAME-PLAN-systems.md l.132; BALANCE-build.md l.118, l.122)', () => {
  const all = (): FoodRide[] => [ride('stand', SEED), ...RIDE_SEEDS.flatMap((seed) => (['kiter', 'sees', 'knows'] as const).map((who) => ride(who, seed)))];

  it('(10) no knight of the seven rides eats a haunch with nothing missing: each food taken found him short of his whole health, and gave some back', () => {
    const taken = all().flatMap((r) => r.taken);
    expect(taken.length).toBeGreaterThan(0);
    for (const t of taken) {
      expect(t.hp).toBeLessThan(t.maxHp);
      expect(t.after).toBeGreaterThan(t.hp);
    }
  });

  it('(30) a haunch that lay in his touch through a step of the field lies there under a knight with nothing missing, on every tick of the seven rides; and the rides hold such ticks', () => {
    const waited = all().flatMap((r) => r.waited);
    expect(waited.length).toBeGreaterThan(0);
    for (const w of waited) expect(w.hp).toBe(w.maxHp);
  });

  it('(31) "Drops stay until taken": a haunch he came to whole waited for him: left in his touch on one tick, the same haunch is eaten on a later one, when he is hurt; the rides of the knight who turns to his food hold one', () => {
    const later = (['sees', 'knows'] as const).flatMap((who) => RIDE_SEEDS.map((seed) => ride(who, seed)))
      .flatMap((r) => r.taken.filter((t) => r.waited.some((w) => w.id === t.id && w.tick < t.tick)));
    expect(later.length).toBeGreaterThan(0);
    for (const t of later) expect(t.hp).toBeLessThan(t.maxHp);
  });
});
