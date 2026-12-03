// The Venom Toad's card (ENEMIES-behaviours.md l.263 to l.272): Acid Glob and Puddle, played by the
// Skirmisher's hand. Every expected number is the card's own measure by its name (src/sim/enemies/reads.ts),
// the land rule's card beside it (l.548 to l.550) or a setting of the data.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { addHazard } from '../../../src/sim/contract/index';
import type { Enemy, EnemyForm, Hazard } from '../../../src/sim/contract/index';
import { eliteAttackNumber } from '../../../src/data/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { ruleCap, siteFree } from '../../../src/sim/enemies/landrule';
import { cardOf, classOf, classesOf, num } from '../../../src/sim/enemies/reads';
import { skirmisher } from '../../../src/sim/enemies/skirmisher';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

const BOLT = 'Single Bolt, Skirmisher';
const FAN = 'Fan Shot, elite Skirmisher';
const ACID = 'Acid Glob and Puddle, LA3 Venom Toad';
const BILE = 'Lingering Bile, LA3 Flanker, Skirmisher and Sapper';
const GLOB = ACID.split(',')[0]!;
/** The land rule's name on a deposit (Hazard.own.rule), whichever carrier laid it. */
const DEPOSIT = BILE.split(',')[0]!;

/** The level the rule's own cap holds from (l.524: before it the cap is one across the land), read where landrule.ts reads it. */
const laterLevel = (): number => eliteAttackNumber('Triple Briar Lunge, Alpha Dire Wolf', 'snagCapLaterFromLevel');
const atLevel = (bed: HandBed, level: number): void => {
  bed.state.meta.level = { ...bed.state.meta.level, level };
};

const mid = (): number => (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2;

function bedWith(form: EnemyForm, name = 'Venom Toad', land = 'LA3'): { bed: HandBed; e: Enemy } {
  const bed = makeHandBed([skirmisher]);
  bed.rider({ x: 0, y: 0 });
  const e = bed.put(land, name, form, { x: mid(), y: 0 });
  return { bed, e };
}

/** The pools of the list that a rider could see: a ring of some size. */
const pools = (bed: HandBed): Hazard[] => bed.state.hazards.filter((h) => h.own['rule'] === DEPOSIT && h.shape.kind === 'circle' && h.shape.r > 0);
const globs = (bed: HandBed): Hazard[] => bed.state.hazards.filter((h) => h.attack === GLOB && h.shape.kind === 'capsule' && h.phase === 'live');
/** Step the rider off the Toad's line once its aim is locked, so that the glob flies its whole reach. */
const rideOff = (bed: HandBed): void => bed.rider({ x: 0, y: num(BOLT, 'shotReach_L') });

describe('Acid Glob and Puddle, LA3 Venom Toad', () => {
  it('reads the pool\'s measures by name, each one the land rule\'s own', () => {
    const bile = cardOf(BILE).fields;
    const of = (field: string, unit: string): number[] => bile[field]!.measures.filter((m) => m.unit === unit).map((m) => m.value);
    expect([num(ACID, 'poolTell_s')]).toEqual(of('Tell', 's'));
    expect([num(ACID, 'poolDiameter_L')]).toEqual(of('Tell', 'L'));
    expect([num(ACID, 'poolLive_s')]).toEqual(of('Strike', 's'));
    // The glob is the Bolt's class, the pool the weaker one the card names after it.
    expect(classesOf(ACID)[0]).toBe(classOf(BOLT));
    expect(classesOf(ACID).length).toBeGreaterThan(1);
    expect(classesOf(ACID)[1]).not.toBe(classOf(BOLT));
  });

  it('winds up with nothing on the ground, hits with its glob, then fills a ring where the glob stopped and grazes once', () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx } = bed;
    const k = keysOf(e);
    bed.step();
    expect(k.st).toBe('tell');
    // The whole tell: nothing of any size and nothing live (l.266, "No ground mark for a regular before release").
    bed.step(ctx.ticks(num(BOLT, 'tell_s')) - 1, () => {
      for (const h of state.hazards) expect(h.phase === 'tell' && h.own['effect'] === 'none' && h.shape.kind === 'circle' && h.shape.r === 0, 'no size').toBe(true);
    });
    bed.step();
    expect(k.st).toBe('strike');
    expect(globs(bed).length).toBe(1);
    expect(pools(bed)).toEqual([]);
    // The rider stands: the glob lands a Hit.
    expect(bed.until(() => bed.touches.length > 0)).toBe(true);
    const hit = bed.touches[0]!;
    expect([hit.attack, hit.class, hit.ownerId]).toEqual([GLOB, classOf(BOLT), e.id]);
    expect(pools(bed)).toEqual([]);
    // The tick after, the ring is locked where the glob was last: on the rider, a step of the glob at most.
    bed.step();
    const [pool] = pools(bed);
    expect(pool).toBeDefined();
    const lockedAt = state.clock.tick;
    expect(lockedAt).toBe(hit.tick + 1);
    expect(pool!.shape).toMatchObject({ kind: 'circle', r: num(ACID, 'poolDiameter_L') / 2 });
    const step = num(BOLT, 'shotReach_L') / ctx.ticks(num(BOLT, 'shotTravel_s'));
    if (pool!.shape.kind === 'circle') expect(hypot(pool!.shape.x - state.rider.pos.x, pool!.shape.y - state.rider.pos.y)).toBeLessThanOrEqual(bed.data.number('rider_hurt_radius_L') + num(BOLT, 'shotDiameter_L') / 2 + step);
    expect([pool!.phase, pool!.class, pool!.once]).toEqual(['tell', classesOf(ACID)[1], true]);
    expect(pool!.liveAt).toBe(lockedAt + ctx.ticks(num(ACID, 'poolTell_s')));
    expect(pool!.endAt).toBe(pool!.liveAt + ctx.ticks(num(ACID, 'poolLive_s')));
    expect(pool!.raw).toBe(bed.host.raw(classesOf(ACID)[1]!));
    // "No rider damage during the puddle tell" (l.266): the rider stands in the ring for the whole fill.
    bed.step(pool!.liveAt - lockedAt - 1);
    expect(bed.touches.length).toBe(1);
    // "Graze once to the first eligible rider overlap" (l.267), on the tick it goes live, and never again.
    bed.step();
    expect(bed.touches.length).toBe(1 + 1);
    const graze = bed.touches[1]!;
    expect([graze.tick, graze.id, graze.attack, graze.class]).toEqual([pool!.liveAt, pool!.id, GLOB, classesOf(ACID)[1]]);
    expect(pool!.own['effect']).toBeUndefined();
    bed.step(ctx.ticks(num(ACID, 'poolLive_s')));
    expect(bed.touches.length).toBe(1 + 1);
    expect(pools(bed)).toEqual([]);
  });

  it('lays the pool at the glob\'s farthest point when the rider rides off its line, live for its whole window', () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx } = bed;
    const k = keysOf(e);
    bed.step();
    rideOff(bed);
    expect(bed.until(() => k.st === 'strike')).toBe(true);
    const releaseAt = state.clock.tick;
    expect(bed.until(() => pools(bed).length > 0)).toBe(true);
    const [pool] = pools(bed);
    // Maximum range: the tick the glob's travel is over, at the shot's reach along the locked aim.
    expect(state.clock.tick).toBe(releaseAt + ctx.ticks(num(BOLT, 'shotTravel_s')));
    expect(globs(bed)).toEqual([]);
    if (pool!.shape.kind === 'circle') {
      expect(pool!.shape.x).toBeCloseTo(e.pos.x - num(BOLT, 'shotReach_L'));
      expect(pool!.shape.y).toBeCloseTo(e.pos.y);
    }
    const liveAt = pool!.liveAt;
    expect(bed.until(() => pools(bed).length === 0)).toBe(true);
    expect(state.clock.tick).toBe(liveAt + ctx.ticks(num(ACID, 'poolLive_s')));
    expect(bed.touches).toEqual([]);
  });

  it('rests the pool\'s site from its live window\'s end, as every land rule\'s (l.524)', () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx } = bed;
    bed.step();
    rideOff(bed);
    expect(bed.until(() => pools(bed).length > 0)).toBe(true);
    const [pool] = pools(bed);
    const rests = state.hazards.filter((h) => h.own['rest'] === true);
    expect(rests.length).toBe(1);
    expect(rests[0]).toMatchObject({ ownerId: e.id, effect: 'none', raw: 0, endAt: pool!.endAt + ctx.ticks(eliteAttackNumber('Triple Briar Lunge, Alpha Dire Wolf', 'snagSiteRest_s')) });
    expect(rests[0]!.own).toMatchObject({ rule: DEPOSIT, of: pool!.id });
    expect(rests[0]!.own['site']).toEqual(pool!.shape);
    // The site is taken while the pool stands and while it rests.
    expect(siteFree(state, pool!.shape)).toBe(false);
    expect(bed.until(() => pools(bed).length === 0)).toBe(true);
    expect(siteFree(state, pool!.shape)).toBe(false);
  });

  it('lays no pool over another land rule\'s footprint: the reservation goes and the glob was plain', () => {
    const { bed, e } = bedWith('regular');
    const { state } = bed;
    atLevel(bed, laterLevel());
    bed.step();
    rideOff(bed);
    // Another rule's effect lies where the glob will stop: at the shot's reach along the locked aim.
    addHazard(state, {
      ownerId: -1, owner: 'enemies', attack: 'Another rule', class: classesOf(ACID)[1]!, phase: 'live', shape: { kind: 'circle', x: e.pos.x - num(BOLT, 'shotReach_L'), y: e.pos.y, r: num(ACID, 'poolDiameter_L') / 2 },
      liveAt: 0, endAt: Number.MAX_SAFE_INTEGER, once: true, raw: 0, own: { hand: 'another.rule', rule: 'Another rule' },
    });
    expect(bed.until(() => globs(bed).length === 1)).toBe(true);
    expect(state.hazards.filter((h) => h.own['claim'] === true && h.phase !== 'spent').length).toBe(1);
    expect(bed.until(() => globs(bed).length === 0)).toBe(true);
    bed.step(2);
    expect(pools(bed)).toEqual([]);
    expect(state.hazards.filter((h) => h.own['rule'] === DEPOSIT)).toEqual([]);
  });

  // The cap of the level (l.524: one across the land through the early levels, the rule's own setting from
  // the level the data names), read as the module reads it.
  for (const later of [false, true]) {
    it(`fires a plain glob and lays no pool when the land rule's cap is full (${later ? 'the rule\'s own cap' : 'an early level\'s cap of one'})`, () => {
      const { bed, e } = bedWith('regular');
      const { state } = bed;
      if (later) atLevel(bed, laterLevel());
      const cap = ruleCap(state, bed.ctx, 'LandRule.LingeringBileCap');
      expect(cap).toBe(later ? bed.data.number('LandRule.LingeringBileCap') : eliteAttackNumber('Triple Briar Lunge, Alpha Dire Wolf', 'snagCap'));
      const far = num(BOLT, 'shotReach_L') * 2;
      // The deposits of the land rule's other carriers (l.550), far from everything.
      for (let i = 0; i < cap; i++) {
        addHazard(state, {
          ownerId: -1, owner: 'enemies', attack: DEPOSIT, class: classesOf(ACID)[1]!, phase: 'live', shape: { kind: 'circle', x: far, y: far + i, r: num(ACID, 'poolDiameter_L') / 2 },
          liveAt: 0, endAt: Number.MAX_SAFE_INTEGER, once: true, raw: 0, own: { hand: 'another.carrier', rule: DEPOSIT },
        });
      }
      const k = keysOf(e);
      bed.step();
      expect(k.st).toBe('tell');
      rideOff(bed);
      expect(bed.until(() => k.st === 'strike')).toBe(true);
      expect(globs(bed).length).toBe(1);
      expect(bed.until(() => globs(bed).length === 0)).toBe(true);
      bed.step(2);
      expect(pools(bed).length).toBe(cap);
      expect(state.hazards.length).toBe(cap);

      // One under the cap: the Toad's own pool is the last place.
      const again = bedWith('regular');
      if (later) atLevel(again.bed, laterLevel());
      const before = again.bed.state.hazards.length;
      expect(before).toBe(0);
      for (let i = 0; i < cap - 1; i++) {
        addHazard(again.bed.state, {
          ownerId: -1, owner: 'enemies', attack: DEPOSIT, class: classesOf(ACID)[1]!, phase: 'live', shape: { kind: 'circle', x: far, y: far + i, r: num(ACID, 'poolDiameter_L') / 2 },
          liveAt: 0, endAt: Number.MAX_SAFE_INTEGER, once: true, raw: 0, own: { hand: 'another.carrier', rule: DEPOSIT },
        });
      }
      // Two Toads wind up on the same tick: the first to think takes the last place while it is still pending
      // (l.265, "covers pending and live deposits"), and the second fires a plain glob.
      const twin = again.bed.put('LA3', 'Venom Toad', 'regular', { x: 0 - mid(), y: 0 });
      again.bed.step();
      expect([keysOf(again.e).st, keysOf(twin).st]).toEqual(['tell', 'tell']);
      rideOff(again.bed);
      expect(again.bed.until(() => pools(again.bed).length === cap)).toBe(true);
      const mine = pools(again.bed).filter((h) => h.ownerId >= 0);
      expect(mine.map((h) => h.ownerId)).toEqual([again.e.id]);
      again.bed.step(again.bed.ctx.ticks(num(ACID, 'poolTell_s')), () => expect(pools(again.bed).length).toBe(cap));
    });
  }

  it('keeps a loosed glob and its pool when the Toad falls, and drops a reservation whose glob was never loosed', () => {
    // Fallen in its tell: nothing is left, and no pool comes.
    const early = bedWith('regular');
    early.bed.step();
    rideOff(early.bed);
    expect(early.bed.state.hazards.length).toBe(1);
    early.bed.kill(early.e);
    early.bed.step();
    expect(early.bed.state.hazards).toEqual([]);
    early.bed.step(early.bed.ctx.ticks(num(BOLT, 'tell_s') + num(BOLT, 'shotTravel_s') + num(ACID, 'poolTell_s')), () => expect(early.bed.state.hazards).toEqual([]));

    // Fallen after the release: "Shooter death does not cancel a warned released glob or a warned pool" (l.268).
    const late = bedWith('regular');
    const k = keysOf(late.e);
    late.bed.step();
    rideOff(late.bed);
    expect(late.bed.until(() => k.st === 'strike')).toBe(true);
    late.bed.kill(late.e);
    late.bed.step();
    expect(globs(late.bed).length).toBe(1);
    expect(late.bed.until(() => pools(late.bed).length > 0)).toBe(true);
    const [pool] = pools(late.bed);
    // The rider rides into the live pool: it is grazed though the Toad is long gone.
    late.bed.step(pool!.liveAt - late.bed.state.clock.tick);
    if (pool!.shape.kind === 'circle') late.bed.rider({ x: pool!.shape.x, y: pool!.shape.y });
    late.bed.step();
    expect(late.bed.touches.map((t) => [t.attack, t.class])).toEqual([[GLOB, classesOf(ACID)[1]]]);

    // Fallen while its ring fills: the warned pool stays and goes live.
    const last = bedWith('regular');
    last.bed.step();
    rideOff(last.bed);
    expect(last.bed.until(() => pools(last.bed).length > 0)).toBe(true);
    const [ring] = pools(last.bed);
    last.bed.kill(last.e);
    last.bed.step(ring!.liveAt - last.bed.state.clock.tick);
    expect(pools(last.bed).map((h) => [h.id, h.phase])).toEqual([[ring!.id, 'live']]);
  });

  it('holds the Toad\'s place of the Skirmisher cap through the pool\'s last live tick, and the Toad\'s own next tell with it', () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx } = bed;
    // A lesson: the cap of one (l.242).
    state.director.own['lessonUntil'] = Number.MAX_SAFE_INTEGER;
    const k = keysOf(e);
    bed.step();
    expect(k.st).toBe('tell');
    rideOff(bed);
    // A second Skirmisher in its band beside the rider, well off the Toad's line.
    const other = bed.put('LA1', 'Brigand Crossbowman', 'regular', { x: mid(), y: state.rider.pos.y });
    const ko = keysOf(other);
    expect(bed.until(() => pools(bed).length > 0)).toBe(true);
    const [pool] = pools(bed);
    // The Toad is back on its feet, its cooldown struck out by hand, and the pool alone holds both.
    k.cds[0] = 0;
    let busy = 0;
    bed.step(pool!.endAt - state.clock.tick - 1, () => {
      k.cds[0] = 0;
      if (k.st === 'move' && ko.st !== 'move') busy += 1;
      if (k.st === 'tell') busy += 1;
    });
    expect(k.st).toBe('move');
    expect(busy).toBe(0);
    expect(pools(bed).length).toBe(1);
    // The pool's window is over: one of the two takes the place on that tick.
    bed.step();
    expect(pools(bed)).toEqual([]);
    expect([k.st, ko.st].filter((st) => st === 'tell').length).toBe(1);
    void ctx;
  });

  it('holds the place of a fallen Toad\'s pool too, and a lone Toad\'s own next tell where the cap is wider', () => {
    // A lesson's cap of one: the Toad falls after its release, and its pool still holds the one place.
    const { bed, e } = bedWith('regular');
    const { state } = bed;
    state.director.own['lessonUntil'] = Number.MAX_SAFE_INTEGER;
    const k = keysOf(e);
    bed.step();
    rideOff(bed);
    expect(bed.until(() => k.st === 'strike')).toBe(true);
    bed.kill(e);
    const other = bed.put('LA1', 'Brigand Crossbowman', 'regular', { x: mid(), y: state.rider.pos.y });
    const ko = keysOf(other);
    expect(bed.until(() => pools(bed).length > 0)).toBe(true);
    const [pool] = pools(bed);
    bed.step(pool!.endAt - state.clock.tick - 1, () => expect(ko.st).toBe('move'));
    bed.step();
    expect(ko.st).toBe('tell');

    // No lesson: the cap leaves a place free, and the Toad alone still waits for its own pool's end.
    const wide = bedWith('regular');
    const kw = keysOf(wide.e);
    wide.bed.step();
    rideOff(wide.bed);
    expect(wide.bed.until(() => pools(wide.bed).length > 0)).toBe(true);
    const [own] = pools(wide.bed);
    // The Toad is set back in its band of the rider's new place: only its pool keeps it from a tell.
    wide.e.pos = { x: mid(), y: wide.bed.state.rider.pos.y };
    wide.bed.step(own!.endAt - wide.bed.state.clock.tick - 1, () => {
      kw.cds[0] = 0;
      expect(kw.st === 'tell').toBe(false);
    });
    expect(kw.st).toBe('move');
    wide.bed.step();
    expect(kw.st).toBe('tell');
  });

  it('gives each Toad its own pool, though the one that reserved first is held and looses last', () => {
    const bed = makeHandBed([skirmisher]);
    const { state, ctx } = bed;
    bed.rider({ x: 0, y: 0 });
    // Where the rule's own cap holds (l.524): at an early level the land has one pool.
    atLevel(bed, laterLevel());
    expect(ruleCap(state, ctx, 'LandRule.LingeringBileCap')).toBeGreaterThan(1);
    const first = bed.put('LA3', 'Venom Toad', 'regular', { x: mid(), y: 0 });
    const second = bed.put('LA3', 'Venom Toad', 'regular', { x: 0 - mid(), y: 0 });
    bed.step();
    expect([keysOf(first).st, keysOf(second).st]).toEqual(['tell', 'tell']);
    rideOff(bed);
    // The first is held over the tick its tell ends: the second looses its glob before it.
    first.stunUntil = keysOf(first).until + ctx.ticks(num(BOLT, 'strike_s'));
    expect(bed.until(() => keysOf(second).st === 'strike')).toBe(true);
    expect(keysOf(first).st).toBe('tell');
    const [glob] = globs(bed);
    expect(glob!.ownerId).toBe(second.id);
    const tied = state.hazards.filter((h) => h.own['glob'] === glob!.id);
    expect(tied.length).toBe(1);
    expect(tied.map((h) => h.ownerId)).toEqual([second.id]);
    expect(bed.until(() => keysOf(first).st === 'strike')).toBe(true);
    expect(bed.until(() => pools(bed).length === 2)).toBe(true);
    const xs = pools(bed).map((h) => [h.ownerId, h.shape.kind === 'circle' ? Math.sign(h.shape.x) : 0]);
    // Each ring lies on its own Toad's line: across the rider's old place from its Toad.
    expect(xs).toContainEqual([first.id, 0 - Math.sign(first.pos.x)]);
    expect(xs).toContainEqual([second.id, 0 - Math.sign(second.pos.x)]);
  });

  it('gives an elite Toad three lines and three globs, and a pool at the centre glob\'s end alone', () => {
    const { bed, e } = bedWith('elite');
    const { state, ctx } = bed;
    const k = keysOf(e);
    bed.step();
    expect(k.st).toBe('tell');
    // "taking the reservation on the fan tell" (l.261): the lines of the fan, a line a ray.
    const lines = state.hazards.filter((h) => h.shape.kind === 'capsule');
    expect(lines.length).toBe(num(FAN, 'rays'));
    for (const h of lines) expect([h.phase, h.attack]).toEqual(['tell', GLOB]);
    rideOff(bed);
    expect(bed.until(() => k.st === 'strike')).toBe(true);
    expect(globs(bed).length).toBe(num(FAN, 'rays'));
    expect(bed.until(() => globs(bed).length === 0)).toBe(true);
    // "only the centre glob can reserve and make a puddle" (l.270): one ring, on the locked centre line.
    const made = pools(bed);
    expect(made.length).toBe(1);
    if (made[0]!.shape.kind === 'circle') {
      expect(made[0]!.shape.x).toBeCloseTo(e.pos.x - num(FAN, 'shotReach_L'));
      expect(made[0]!.shape.y).toBeCloseTo(e.pos.y);
    }
    bed.step(ctx.ticks(num(ACID, 'poolTell_s')));
    expect(pools(bed).length).toBe(1);
  });

  it('leaves the plain Skirmisher without a pool', () => {
    const { bed, e } = bedWith('regular', 'Brigand Crossbowman', 'LA1');
    const k = keysOf(e);
    bed.step();
    rideOff(bed);
    expect(bed.until(() => k.st === 'recover')).toBe(true);
    bed.step(bed.ctx.ticks(num(BOLT, 'shotTravel_s') + num(ACID, 'poolTell_s')), () => expect(bed.state.hazards.filter((h) => h.attack !== BOLT.split(',')[0])).toEqual([]));
    expect([...bed.seen.values()].every((s) => s.hazard.attack === BOLT.split(',')[0])).toBe(true);
  });
});
