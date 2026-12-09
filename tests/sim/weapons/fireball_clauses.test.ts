// THE CLAUSES OF THE FIREBALL'S PLAN LINES, EACH HELD HERE BY A TEST OF ITS OWN. Tests alone: no line of the
// rules is changed. Found by changing fireball.ts a line at a time and running the tests that name the Fireball
// or ride every weapon (but the five slowest files of them): where a wrong line stayed green, the clause it
// breaks had no test seen, and has one here. The other clauses of the same lines stand beside them, so that
// the lines are whole in one file.
// The plan, game-plan/BALANCE-weapons.md:
//   l.128 (the timing table, the Fireball's row): "Cast 0.20 s, then a lob that always takes 0.50 s to land on
//     the chosen spot (speed is distance over 0.50 s), then the blast is live for 0.20 s." Follows the knight:
//     "No, the blast stays where it lands".
//   l.333: "A lobbed ball that bursts at the densest group and pushes. Hellfire Barrage lands five blasts at
//     once: one on the spot and four 0.9 L from it."
//   l.337 to l.342 (the rows): damage a blast, cooldown, blast radius, push, Burn, blasts a cast.
//   l.344: "`w_fireball_lob_s` = 0.50 (s): the lob always takes this long; Projectile speed shortens it (fixed
//     endpoint)."
//   l.345: "`w_fireball_child_offset_L` = 0.9 (L): Hellfire Barrage's four outer blasts sit this far from the
//     spot, in a plus turned to the facing."
//   l.346: "`w_fireball_quiver_rule` = one child blast per extra (rule): before evolving, each Quiver extra
//     throws one more ball at the next densest spot at `quiver_extra_hit_share`; after evolving, each extra adds
//     one child blast on a diagonal".
//   l.347: "Burn from rank 3: one stack renewed by each hit (`status_burn_s`)."
//   l.348: "Most bodies alive: 1 ball in flight and 1 blast (5 blasts evolved, 8 with Quiver +3)."
//   l.356: "five blasts of 1.3 L, damage 7 each, cooldown 1.35 s; a foe on the spot is inside all five."
//   l.358: "Aim: Densest group within 6.0 L, using the blast radius; holds when empty. Stats: Damage; Attack
//     speed; Area scales blast radius and child offset; Projectile count as above; Projectile speed shortens the
//     lob; pierce and Duration do nothing; Critical hits per blast per foe. Big targets: no push on giants,
//     bosses, lords".
//   l.67: "`aim_reach_densest_L` = 6.0 (L): the densest-group search reaches spots whose centre is within this
//     distance."
//   l.70: "`aim_densest_grid_L` = 0.5 (L): the densest-group search tests spots on this grid round the knight
//     and picks the spot whose attack radius holds the most foe centres; ties go to the nearer spot".
//   l.71: "`aim_hold_when_empty` = yes ... keeps its cooldown full and fires on the first frame a foe enters
//     reach."
// game-plan/BALANCE-build.md l.35 ("period = max(cooldown_min_s, row_period / (1 + p_attack_speed + Hourglass))"),
//   l.81 ("A source's status basis is its local hit after rider/rank bonuses, including an added shot's
//   coefficient, but before crit"), l.86 (Burn: "One stack ... Preserve the strongest unexpired snapshot").
//
// TWO READINGS OF THE PLAN'S OWN LINES, each named where it is held and each undone by its one test:
//   l.358 says "Densest group within 6.0 L" and l.67 says the search "reaches spots whose centre is within this
//     distance": read by l.67, the line that gives the setting its meaning. A foe past the reach that a spot at
//     the reach's edge holds is cast at.
//   l.348 names the bodies alive of a row before evolving with no Quiver ("1 ball in flight and 1 blast") and of
//     the evolved row with it ("8 with Quiver +3"), and no count for a row before evolving with the Quiver:
//     taken as l.346 gives it, one more ball for each extra. The count is written down once, in the test of the
//     blasts that stand at once, as following from the rows.
//
// AS BUILT, held as built and named where it is held (each a reading or a PICK of fireball.ts, none of the
// plan's own words): the spot is chosen on the tick the cast starts (the PICK of fireball.ts on l.128); the
// blast's circle is shown as a tell from the cast to the landing and live while it hits; the beat `land` is
// said once a landing, at the spot (the PICK on SOUND.md l.287, l.288); of the Quiver's diagonals the first
// sits an eighth of a turn on from the facing and the next ones a quarter turn on from it (the PICK on l.346);
// a prop in a live blast is given to the field; a body of the form giant or boss is the plan's big target (the
// contract has no form lord).
//
// WHERE A BLAST IS, the tests read from the circle the weapon shows (the tell of the cast), and never reckon
// the densest search again: a test of the blast's size, of the push or of the plus lays its bodies from the
// shown centre. That the shown circle is the blast that hits is held by a test of its own.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost); no
// test of this file reads the view. Every loop is a count of ticks. No number of the game is typed: every
// time, length and count is read from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stubField } from '../../../src/sim/contract/index';
import type { Enemy, FieldModule, Vec } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, ridden, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import { builtMost } from './most_build';
import type { Most } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'fireball';
const rows = checkRows(ID);
const reach = settingNumber('aim_reach_densest_L');
const grid = settingNumber('aim_densest_grid_L');

const TURN = 2 * Math.PI;
/** The test's own nudge either side of a limit, a share of the limit. No number of the game. */
const HAIR = 1 / 16;
/** The casts a ride is watched for. The test's own count. */
const WATCH = 4;
/** The decimal places two lengths or two ways are held equal to. The test's own. */
const DIGITS = 9;
/** Where a group stands along the way, a share of the reach. The test's own. */
const NEAR = 1 / 2;
/** How far apart the two of a pair stand, in blast radii: one blast holds both, a blast of half the size does not. The test's own. */
const PAIR = 3 / 2;
/** How far a body the test moves goes in a tick, a share of the blast's radius. The test's own. */
const DRIFT = 1 / 2;

type Relic = 'relic_quiver' | 'relic_fletching' | 'relic_reliquary';
interface Build { name: string; most: Most[]; relics: Relic[] }
const NONE: Build = { name: 'no gain of the build', most: [], relics: [] };
const SPEED: Build = { name: 'the most Attack speed a build holds', most: ['speed'], relics: [] };
const AREA: Build = { name: 'the most Area a build holds', most: ['area'], relics: [] };
const QUIVER: Build = { name: 'the Quiver at its last rank', most: [], relics: ['relic_quiver'] };
const FLETCHING: Build = { name: 'Fletching at its last rank', most: [], relics: ['relic_fletching'] };
const RELIQUARY: Build = { name: 'the Reliquary at its last rank', most: [], relics: ['relic_reliquary'] };
const DAMAGE: Build = { name: 'the most Damage a build holds', most: ['damage'], relics: [] };
const SPEED_QUIVER: Build = { name: 'the most Attack speed a build holds and the Quiver at its last rank', most: ['speed'], relics: ['relic_quiver'] };

interface Bed {
  fx: WeaponFixture;
  /** The way forward of the knight's weapons, and the way square to it. */
  way: Vec;
  side: Vec;
  /** The ticks from one cast's start to the next, as the plan scales the cooldown (BALANCE-build.md l.35). */
  gap: number;
  /** The ticks of the cast, of the lob and of the live blast; `lands` is the tick of a cast the blast lands on. */
  cast: number;
  lob: number;
  live: number;
  lands: number;
  /** The blast's radius and the plus's arm under the build's Area; the row's push. */
  radius: number;
  offset: number;
  push: number;
  /** The row's own blasts a cast, the Quiver's extras, and the share of the hit an extra deals. */
  own: number;
  extras: number;
  share: number;
}

/** What the plan gives a build of a row: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture, r: CheckRow): Bed {
  const d = fx.state.build.derived;
  const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_fireball_cooldown_s', r) / d.attackRateMult);
  const anim = settingNumber('w_fireball_anim_s');
  const way = forward(fx);
  const cast = fx.ctx.ticks(settingNumber('w_fireball_windup_s') * (period < anim ? period / anim : 1));
  const lob = fx.ctx.ticks(settingNumber('w_fireball_lob_s') / d.flightSpeedMult);
  return {
    fx, way, side: { x: -way.y, y: way.x },
    gap: fx.ctx.ticks(period),
    cast, lob, live: fx.ctx.ticks(settingNumber('w_fireball_hit_s')), lands: cast + lob,
    radius: rowSetting('w_fireball_radius_L', r) * d.areaMult,
    offset: settingNumber('w_fireball_child_offset_L') * d.areaMult,
    push: rowSetting('w_fireball_push_L', r),
    own: r.form === 'evolved' ? settingNumber('w_fireball_blasts_evolved') : 1,
    extras: d.extraCount,
    share: d.more['quiverHitShare'] ?? 1,
  };
}

/**
 * The bed of a row under a build: the forge's ranks and the relics of most_build.ts, and the relics named here
 * laid the same way. `dir`: the knight has last ridden that way (helper.ts, ridden), for a test of the facing.
 */
function bed(r: CheckRow, build: Build = NONE, dir?: Vec): Bed {
  const fx = builtMost(ID, r, ...build.most);
  if (build.relics.length > 0) {
    // As most_build.ts lays a relic: at the last rank (rank_cap), the build made again by the game's own rebuild.
    for (const item of build.relics) fx.state.build.relics.push({ item, rank: settingNumber('rank_cap'), form: 'base', since: fx.state.clock.tick, own: {} });
    weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = 0;
    fx.state.build.mutation = {};
  }
  if (dir) ridden(fx, dir.x, dir.y);
  return laid(fx, r);
}

/** A place `along` the way and `across` it from a place. */
const from = (b: Bed, p: Vec, along: number, across = 0): Vec => ({ x: p.x + b.way.x * along + b.side.x * across, y: p.y + b.way.y * along + b.side.y * across });

/** A still body at a place of the field. */
function foeAt(b: Bed, p: Vec, form: Enemy['form'] = 'regular'): Enemy {
  const at = b.fx.state.rider.pos;
  return still(b.fx, p.x - at.x, p.y - at.y, form);
}

/** A still body `along` the way and `across` it from the knight. */
const foe = (b: Bed, along: number, across = 0, form: Enemy['form'] = 'regular'): Enemy => foeAt(b, from(b, b.fx.state.rider.pos, along, across), form);

/** The test moves a body to a place before the next tick is run. */
function move(e: Enemy, p: Vec): void {
  e.prev = { ...e.pos };
  e.pos = { x: p.x, y: p.y };
}

interface Ring { x: number; y: number; r: number; phase: string; from: number; until: number }

/** The circles the weapon shows on the tick just run: its blasts, in the air (a tell) or live. */
function rings(b: Bed): Ring[] {
  const out: Ring[] = [];
  for (const s of b.fx.state.shapes) {
    if (s.weapon === ID && s.shape.kind === 'circle') out.push({ x: s.shape.x, y: s.shape.y, r: s.shape.r, phase: s.phase, from: s.from, until: s.until });
  }
  return out;
}

const apart = (p: Vec, q: Vec): number => Math.hypot(p.x - q.x, p.y - q.y);
/** How many of the circles hold a place. */
const holding = (list: Ring[], p: Vec): number => list.filter((g) => apart(g, p) <= g.r).length;

/** Runs the first tick, on which the cast starts (a foe stands in reach), and gives the circles of that cast. */
function cast(b: Bed): Ring[] {
  run(b.fx, 1);
  return rings(b);
}

/** The spot of a cast: its one circle, or of the evolved row's the one every other lies the plus's arm from. */
function spotOf(b: Bed, list: Ring[]): Ring {
  const found = list.filter((c) => list.every((g) => g === c || Math.abs(apart(g, c) - b.offset) < b.offset * HAIR * HAIR));
  expect(found.length).toBe(1);
  return found[0]!;
}

/** Of a cast's circles the one furthest along the way: past its far edge along the way no other circle of the cast reaches. */
function foremost(b: Bed, list: Ring[]): Ring {
  let best = list[0]!;
  for (const g of list) if (g.x * b.way.x + g.y * b.way.y > best.x * b.way.x + best.y * b.way.y) best = g;
  return best;
}

/** The four places of the plus round a spot: the plus's arm ahead of it, behind it and to either side, by the bed's way. */
const arms = (b: Bed, spot: Vec): Vec[] => [from(b, spot, b.offset), from(b, spot, -b.offset), from(b, spot, 0, b.offset), from(b, spot, 0, -b.offset)];

/** As many lone foes as a cast of the bed has balls, far apart round the knight. */
function loneRound(b: Bed): Enemy[] {
  const count = b.own + b.extras;
  return Array.from({ length: count }, (_, i) => foe(b, Math.cos((i * TURN) / count) * reach * NEAR, Math.sin((i * TURN) / count) * reach * NEAR));
}

/**
 * With the Quiver, runs the first tick of a cast and gives bodies of which the Quiver's balls or blasts alone
 * hold as many as the Quiver has extras. Before evolving: lone foes far apart round the knight, one for each ball
 * (the first ball's is among them). Evolved: a foe on the spot, and past each of the Quiver's blasts a body a
 * hair inside its far edge, which no other blast of the cast holds.
 */
function quiverBodies(b: Bed, r: CheckRow): Enemy[] {
  if (r.form !== 'evolved') {
    const lone = loneRound(b);
    cast(b);
    return lone;
  }
  foe(b, 0);
  const tells = cast(b);
  const spot = spotOf(b, tells);
  const plus = arms(b, spot);
  const out: Enemy[] = [];
  for (const g of tells.filter((c) => c !== spot && plus.every((p) => apart(c, p) > b.offset * HAIR))) {
    const p = { x: g.x + ((g.x - spot.x) / b.offset) * b.radius * (1 - HAIR), y: g.y + ((g.y - spot.y) / b.offset) * b.radius * (1 - HAIR) };
    expect(holding(tells, p)).toBe(1);
    out.push(foeAt(b, p));
  }
  return out;
}

interface Said { n: number; beat: string; pos: Vec }

/** Rides `ticks` ticks, `each(n)` after tick n's fire: every beat the weapon said, with its tick. */
function beats(b: Bed, ticks: number, each?: (n: number) => void): Said[] {
  const out: Said[] = [];
  b.fx.ctx.takeEvents();
  for (let n = 0; n < ticks; n++) {
    run(b.fx, 1);
    for (const e of b.fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID) out.push({ n, beat: e.beat, pos: e.pos });
    each?.(n);
  }
  return out;
}

/** The hits a body took. */
const taken = (b: Bed, e: Enemy): number => b.fx.hits.filter((h) => h.enemyId === e.id).length;

/** The casts whose blasts stand at once, AS THE ROWS GIVE IT: a cast starts every scaled cooldown and its blast stands from the cast to the end of its live time. */
const castsAtOnce = (b: Bed): number => Math.ceil((b.lands + b.live) / b.gap);

describe('the premise of these tests: the data and the test\'s own counts agree', () => {
  for (const r of rows) {
    it(`${r.label}: a cast is over before the next begins, a group at the test's place is in reach, and the pair's two are held by one blast and by no blast of half the size`, () => {
      const b = bed(r);
      expect(b.cast).toBeGreaterThan(0);
      expect(b.lob).toBeGreaterThan(0);
      expect(b.live).toBeGreaterThan(1);
      expect(b.gap).toBeGreaterThan(b.lands + b.live);
      expect(reach * NEAR + b.radius).toBeLessThan(reach);
      // A blast holds two bodies PAIR radii apart with a grid's step to spare; a blast of half the radius cannot.
      expect(PAIR * b.radius + grid).toBeLessThan(2 * b.radius);
      expect(PAIR * b.radius).toBeGreaterThan(b.radius);
    });
  }
  it('the most Attack speed, the most Area, the Quiver, Fletching and the Reliquary each give a build more than none', () => {
    const r = rows[0]!;
    const none = bed(r).fx.state.build.derived;
    expect(bed(r, SPEED).fx.state.build.derived.attackRateMult).toBeGreaterThan(none.attackRateMult);
    // The most Area sets the scaled radius clear of the row's own by more than the two hairs the tests stand off it.
    expect(bed(r, AREA).fx.state.build.derived.areaMult * (1 - HAIR)).toBeGreaterThan(none.areaMult * (1 + HAIR));
    expect(bed(r, QUIVER).fx.state.build.derived.extraCount).toBeGreaterThan(none.extraCount);
    expect(bed(r, QUIVER).share).toBeLessThan(1);
    expect(bed(r, FLETCHING).lob).toBeLessThan(bed(r).lob);
    expect(bed(r, RELIQUARY).fx.state.build.derived.durationMult).toBeGreaterThan(none.durationMult);
  });
});

for (const r of rows) {
  describe(`the Fireball's cast, lob and live blast, ${r.label} (BALANCE-weapons.md l.128, l.344)`, () => {
    for (const build of [NONE, SPEED, FLETCHING]) {
      it(`with ${build.name}: the cast starts on the first tick a foe is in reach (the beat \`fire\`); through the cast and the lob the blast is shown as a tell and hits nothing; it lands a cast and a lob later (the beat \`land\`, once, at the spot), is live and shown live for \`w_fireball_hit_s\`, and is gone on the tick after`, () => {
        const b = bed(r, build);
        // The premise: this cast is over before the next begins, or on the very tick it begins.
        expect(b.gap).toBeGreaterThanOrEqual(b.lands + b.live);
        const target = foe(b, reach * NEAR);
        let spot: Ring | undefined;
        const said = beats(b, b.lands + b.live, (n) => {
          const mine = rings(b).filter((g) => g.from === 0);
          expect(mine.length, `tick ${n}`).toBe(b.own);
          for (const g of mine) expect(g.phase, `tick ${n}`).toBe(n < b.lands ? 'tell' : 'live');
          // Shown to its last live tick, and said so from the first.
          for (const g of mine) expect(g.until, `tick ${n}`).toBe(b.lands + b.live - 1);
          if (n < b.lands) expect(b.fx.hits.length, `tick ${n}`).toBe(0);
          spot ??= spotOf(b, mine);
        });
        expect(taken(b, target)).toBeGreaterThan(0);
        for (const h of b.fx.hits) expect(h.tick).toBe(b.lands);
        expect(said.map((s) => ({ n: s.n, beat: s.beat }))).toEqual([{ n: 0, beat: 'fire' }, { n: b.lands, beat: 'land' }]);
        expect(said[1]!.pos.x).toBeCloseTo(spot!.x, DIGITS);
        expect(said[1]!.pos.y).toBeCloseTo(spot!.y, DIGITS);
        run(b.fx, 1);
        expect(rings(b).filter((g) => g.from === 0)).toEqual([]);
      });
    }

    it('the lob always takes as long: a ball thrown at a foe beside the knight and one thrown at a foe at the far end of the reach land on the same tick of their casts', () => {
      for (const far of [grid, reach * (1 - HAIR)]) {
        const b = bed(r);
        const target = foe(b, far);
        run(b.fx, b.lands + 1);
        expect(taken(b, target), `a foe ${far} off`).toBeGreaterThan(0);
        for (const h of b.fx.hits) expect(h.tick, `a foe ${far} off`).toBe(b.lands);
      }
    });

    it('Projectile speed shortens the lob and moves no endpoint (l.344): with Fletching at its last rank the blast lands on the spot it lands on with none, sooner', () => {
      const plain = bed(r);
      const fast = bed(r, FLETCHING);
      expect(fast.lob).toBeLessThan(plain.lob);
      const spots: Ring[] = [];
      for (const b of [plain, fast]) {
        foe(b, reach * NEAR, b.radius * DRIFT);
        spots.push(spotOf(b, cast(b)));
        run(b.fx, b.lands);
        expect(b.fx.hits.length).toBeGreaterThan(0);
        for (const h of b.fx.hits) expect(h.tick).toBe(b.lands);
      }
      expect(spots[1]!.x).toBeCloseTo(spots[0]!.x, DIGITS);
      expect(spots[1]!.y).toBeCloseTo(spots[0]!.y, DIGITS);
    });

    it('the spot is chosen as the cast starts and the blast stays where it lands: the knight rides off and the foe leaves the spot, and every circle of the cast stands where it stood on the first tick, and hits nothing', () => {
      const b = bed(r);
      const target = foe(b, reach * NEAR);
      const first = cast(b).map((g) => ({ x: g.x, y: g.y }));
      expect(first.length).toBe(b.own);
      const rider = b.fx.state.rider;
      // The foe goes to the far side of the knight, out of every circle of the cast; the knight rides across the way.
      move(target, from(b, rider.pos, -reach * NEAR));
      for (let n = 1; n < b.lands + b.live; n++) {
        rider.prev = { ...rider.pos };
        rider.pos = from(b, rider.pos, 0, b.radius * DRIFT);
        run(b.fx, 1);
        expect(rings(b).filter((g) => g.from === 0).map((g) => ({ x: g.x, y: g.y })), `tick ${n}`).toEqual(first);
      }
      expect(b.fx.hits.length).toBe(0);
    });

    it('a blast hits each foe in it once, however long it stands in it; a foe that comes into it on its last live tick is hit on that tick; one that comes in on the tick after is not', () => {
      const b = bed(r);
      const stays = foe(b, reach * NEAR);
      const tells = cast(b);
      const spot = spotOf(b, tells);
      // Two bodies far outside the reach, behind the knight, until the test moves them onto the spot.
      const late = foe(b, -2 * reach);
      const after = foe(b, -2 * reach, grid);
      run(b.fx, b.lands + b.live - 2);
      move(late, spot);
      run(b.fx, 1);
      move(after, spot);
      run(b.fx, 1);
      expect(taken(b, stays)).toBe(holding(tells, stays.pos));
      expect(taken(b, stays)).toBeGreaterThan(0);
      expect(b.fx.hits.filter((h) => h.enemyId === late.id).map((h) => h.tick)).toEqual(Array.from({ length: holding(tells, spot) }, () => b.lands + b.live - 1));
      expect(taken(b, after)).toBe(0);
    });
  });

  describe(`the Fireball's aim, ${r.label} (BALANCE-weapons.md l.67, l.70, l.71, l.358)`, () => {
    for (const build of [NONE, AREA]) {
      it(`with ${build.name}, the group is counted by the blast's own radius (l.358, "using the blast radius"): a pair ${PAIR} radii apart is one group of two, and the first cast goes to it past a lone foe that is nearer`, () => {
        const b = bed(r, build);
        // The lone foe behind the knight, the pair ahead of him and further off: no blast holds the lone foe and one of the pair.
        const lone = foe(b, -reach * NEAR * (1 - HAIR));
        const pair = [foe(b, reach * NEAR, (-PAIR * b.radius) / 2), foe(b, reach * NEAR, (PAIR * b.radius) / 2)];
        // The premise: no one blast holds the lone foe and one of the pair, and the lone foe is the nearer.
        expect(apart(lone.pos, pair[0]!.pos)).toBeGreaterThan(2 * b.radius);
        expect(apart(lone.pos, b.fx.state.rider.pos)).toBeLessThan(apart(pair[0]!.pos, b.fx.state.rider.pos));
        run(b.fx, b.lands + b.live);
        expect(new Set(b.fx.hits.map((h) => h.enemyId))).toEqual(new Set(pair.map((e) => e.id)));
      });
    }

    it('the search reaches spots within the reach (l.67), not foes: a foe past the reach that a spot at the reach\'s edge holds is cast at; a foe a hair further, that no spot in reach holds, is not, and the Fireball holds', () => {
      // The furthest spot of the grid along the way that is in reach.
      const edge = Math.floor(reach / grid) * grid;
      const held = bed(r);
      const inBlast = foe(held, edge + held.radius * (1 - HAIR));
      // The premise: the foe stands past the reach.
      expect(apart(inBlast.pos, held.fx.state.rider.pos)).toBeGreaterThan(reach);
      run(held.fx, held.lands + held.live);
      expect(taken(held, inBlast)).toBeGreaterThan(0);

      const past = bed(r);
      foe(past, edge + past.radius * (1 + HAIR));
      const said = beats(past, WATCH * past.gap, (n) => expect(rings(past), `tick ${n}`).toEqual([]));
      expect(said).toEqual([]);
      expect(past.fx.hits.length).toBe(0);
    });

    it('it holds when empty, the cooldown full (l.71): after a wait of a cooldown and a half with a foe just out of every spot\'s hold, the cast starts on the tick the foe comes in, and the blast lands a cast and a lob later', () => {
      const b = bed(r);
      const edge = Math.floor(reach / grid) * grid;
      const target = foe(b, edge + b.radius * (1 + HAIR));
      const wait = b.gap + Math.floor(b.gap * DRIFT);
      expect(beats(b, wait)).toEqual([]);
      move(target, from(b, b.fx.state.rider.pos, reach * NEAR));
      const said = beats(b, b.lands + 1);
      expect(said.map((s) => ({ n: s.n, beat: s.beat }))).toEqual([{ n: 0, beat: 'fire' }, { n: b.lands, beat: 'land' }]);
      expect(b.fx.hits.map((h) => h.tick)).toEqual(Array.from({ length: b.fx.hits.length }, () => wait + b.lands));
      expect(taken(b, target)).toBeGreaterThan(0);
    });
  });

  describe(`the Fireball's blast: its size, its hit, its push, its Burn, ${r.label} (BALANCE-weapons.md l.337 to l.342, l.347, l.358)`, () => {
    for (const build of [NONE, AREA]) {
      it(`with ${build.name}: every circle of the cast is shown at the row's radius times the build's Area, and the shown circle is the blast that hits: a body a hair inside the foremost circle's far edge is hit, a body a hair past it is not`, () => {
        const b = bed(r, build);
        foe(b, reach * NEAR);
        const tells = cast(b);
        expect(tells.length).toBe(b.own);
        for (const g of tells) expect(g.r).toBeCloseTo(b.radius, DIGITS);
        const edge = foremost(b, tells);
        const inside = foeAt(b, from(b, edge, b.radius * (1 - HAIR)));
        const outside = foeAt(b, from(b, edge, b.radius * (1 + HAIR)));
        // The premise: no other circle of the cast holds the body past the edge.
        expect(holding(tells, outside.pos)).toBe(0);
        run(b.fx, b.lands + b.live);
        expect(taken(b, inside)).toBe(holding(tells, inside.pos));
        expect(taken(b, inside)).toBeGreaterThan(0);
        expect(taken(b, outside)).toBe(0);
      });
    }

    it(`a foe on the spot takes one hit of the row's damage from each of the row's blasts (${r.form === 'evolved' ? 'l.356: "a foe on the spot is inside all five"' : 'one'}), all on the tick they land`, () => {
      const b = bed(r);
      // A foe on the knight's own place: the nearest spot of the grid that holds it is that place.
      const target = foe(b, 0);
      const spot = spotOf(b, cast(b));
      expect(apart(spot, target.pos)).toBeCloseTo(0, DIGITS);
      run(b.fx, b.lands + b.live);
      expect(taken(b, target)).toBe(b.own);
      for (const h of b.fx.hits) {
        expect(h.amount).toBeCloseTo(rowSetting('w_fireball_damage', r), DIGITS);
        expect(h.tick).toBe(b.lands);
      }
    });

    for (const build of [NONE, AREA]) {
      it(`with ${build.name}: a blast pushes a foe in it the row's push (Area does not scale it), away from a blast's centre and not away from the knight`, () => {
        const b = bed(r, build);
        const target = foe(b, reach * NEAR, b.radius * DRIFT);
        const tells = cast(b);
        run(b.fx, b.lands);
        const asked = target.status['push'] as { x: number; y: number; tick: number } | undefined;
        expect(asked).toBeDefined();
        expect(asked!.tick).toBe(b.lands);
        expect(Math.hypot(asked!.x, asked!.y)).toBeCloseTo(b.push, DIGITS);
        const way = Math.atan2(asked!.y, asked!.x);
        const wayFrom = (p: Vec): number => Math.atan2(target.pos.y - p.y, target.pos.x - p.x);
        const near = (a: number, c: number): boolean => Math.abs(Math.atan2(Math.sin(a - c), Math.cos(a - c))) < HAIR * HAIR;
        // The premise: away from the knight is no way away from a blast that holds the foe.
        const blasts = tells.filter((g) => holding([g], target.pos) > 0 && apart(g, target.pos) > 0);
        expect(blasts.length).toBeGreaterThan(0);
        expect(blasts.some((g) => near(wayFrom(g), wayFrom(b.fx.state.rider.pos)))).toBe(false);
        expect(blasts.some((g) => near(wayFrom(g), way))).toBe(true);
      });
    }

    it(`Burn (l.347), the row's word ${String(rowSetting('w_fireball_burn', r))}: a row with Burn lays one stack for \`status_burn_s\` and each later hit renews that one; a row without lays none`, () => {
      const b = bed(r);
      const target = foe(b, reach * NEAR);
      const burnS = b.fx.ctx.ticks(settingNumber('status_burn_s'));
      for (let n = 0; n < WATCH; n++) {
        run(b.fx, n === 0 ? b.lands + 1 : b.gap);
        const burn = target.status['burn'] as { shots: { until: number }[] } | undefined;
        if ((rowSetting('w_fireball_burn', r) as unknown as boolean) !== true) {
          expect(burn, `cast ${n}`).toBeUndefined();
          continue;
        }
        expect(burn!.shots.length, `cast ${n}`).toBe(1);
        expect(burn!.shots[0]!.until, `cast ${n}`).toBe(n * b.gap + b.lands + burnS);
      }
      expect(taken(b, target)).toBeGreaterThan(0);
    });

    it(`the Burn a blast lays is as strong as the hit that laid it (BALANCE-build.md l.81, "its local hit after rider/rank bonuses"): with the most Damage a build holds the one stack is of the build's hit, not of the row's number; a row without Burn lays none`, () => {
      const b = bed(r, DAMAGE);
      const target = foe(b, reach * NEAR, b.radius * DRIFT);
      run(b.fx, b.lands + 1);
      const its = b.fx.hits.filter((h) => h.enemyId === target.id).map((h) => h.amount);
      expect(its.length).toBeGreaterThan(0);
      // The premise: the build's hit is more than the row's own number.
      const full = rowSetting('w_fireball_damage', r);
      for (const x of its) expect(x).toBeGreaterThan(full * (1 + HAIR * HAIR));
      const burn = target.status['burn'] as { shots: { basis: number }[] } | undefined;
      if ((rowSetting('w_fireball_burn', r) as unknown as boolean) !== true) {
        expect(burn).toBeUndefined();
        return;
      }
      expect(burn!.shots.length).toBe(1);
      expect(burn!.shots[0]!.basis).toBeCloseTo(Math.max(...its), DIGITS);
    });

    it(`the Burn of a Quiver's ball or blast is as strong as its hit (BALANCE-build.md l.81, "including an added shot's coefficient"): a foe that only the Quiver's hold burns at \`quiver_extra_hit_share\` of the row's damage; a row without Burn lays none`, () => {
      const b = bed(r, QUIVER);
      const bodies = quiverBodies(b, r);
      run(b.fx, b.lands);
      const full = rowSetting('w_fireball_damage', r);
      const near = (x: number, y: number): boolean => Math.abs(x - y) < full * HAIR * HAIR;
      // The foes the Quiver's alone hit: one hit each, at the share.
      const shared = bodies.filter((e) => {
        const its = b.fx.hits.filter((h) => h.enemyId === e.id);
        return its.length === 1 && near(its[0]!.amount, full * b.share);
      });
      expect(shared.length).toBe(b.extras);
      for (const e of shared) {
        const burn = e.status['burn'] as { shots: { basis: number }[] } | undefined;
        if ((rowSetting('w_fireball_burn', r) as unknown as boolean) !== true) {
          expect(burn).toBeUndefined();
          continue;
        }
        expect(burn!.shots.length).toBe(1);
        expect(burn!.shots[0]!.basis).toBeCloseTo(full * b.share, DIGITS);
      }
    });

    it('big targets (l.358, "no push on giants, bosses, lords"): a giant and a boss in a blast are hit and no push is asked of them; a regular foe in the same blast is pushed', () => {
      const b = bed(r);
      const regular = foe(b, reach * NEAR, b.radius * DRIFT);
      const tells = cast(b);
      const spot = spotOf(b, tells);
      const big = [foeAt(b, from(b, spot, 0, -b.radius * DRIFT), 'giant'), foeAt(b, from(b, spot, -b.radius * DRIFT), 'boss')];
      run(b.fx, b.lands);
      for (const e of big) {
        expect(taken(b, e), e.form).toBeGreaterThan(0);
        expect(e.status['push'], e.form).toBeUndefined();
      }
      expect(regular.status['push']).toBeDefined();
    });

    it('a breakable prop in a live blast is given to the field, one a hair past the blast is not (as built: fireball.ts, strikeProps)', () => {
      const given: number[] = [];
      const field: FieldModule = {
        ...stubField,
        hitProp(_state, _ctx, id) {
          given.push(id);
          return true;
        },
      };
      const b = laid(weaponFixture(ID, r.rank, r.form, { modules: { field } }), r);
      foe(b, reach * NEAR);
      const tells = cast(b);
      const edge = foremost(b, tells);
      const prop = (p: Vec): number => {
        const id = b.fx.state.nextId.prop++;
        b.fx.state.field.props.push({ id, pos: { x: p.x, y: p.y }, kind: 'standard', hp: 1, radius: 0 });
        return id;
      };
      const inside = prop(from(b, edge, b.radius * (1 - HAIR)));
      const past = prop(from(b, edge, b.radius * (1 + HAIR)));
      run(b.fx, b.lands - 1);
      // Not while the ball is in the air.
      expect(given).toEqual([]);
      run(b.fx, 1);
      expect(given).toContain(inside);
      expect(given).not.toContain(past);
    });
  });

  if (r.form === 'evolved') {
    describe(`Hellfire Barrage's five blasts, ${r.label} (BALANCE-weapons.md l.333, l.345, l.346, l.356)`, () => {
      /** The knight's last ride of a test of the facing: the bed's own, and an eighth of a turn off it (a unit, no number of the game). */
      const facings: { name: string; dir?: Vec }[] = [
        { name: 'the facing the bed starts on' },
        { name: 'a facing an eighth of a turn off the field\'s axes', dir: { x: Math.SQRT1_2, y: Math.SQRT1_2 } },
        { name: 'a facing straight down the field', dir: { x: 0, y: 1 } },
      ];
      for (const build of [NONE, AREA]) for (const facing of facings) {
        it(`with ${build.name}, on ${facing.name}: the row's blasts land at once, one on the spot and the others \`w_fireball_child_offset_L\` times the build's Area from it, in a plus turned to the facing: ahead of the spot, behind it and to either side`, () => {
          const b = bed(r, build, facing.dir);
          foe(b, reach * NEAR);
          const tells = cast(b);
          expect(tells.length).toBe(b.own);
          const spot = spotOf(b, tells);
          const due = arms(b, spot);
          for (const p of due) expect(tells.filter((g) => apart(g, p) < b.offset * HAIR * HAIR).length).toBe(1);
          expect(due.length).toBe(b.own - 1);
          // At once: one landing tick for all of them.
          expect(new Set(tells.map((g) => g.until)).size).toBe(1);
        });
      }

      it('with the Quiver at its last rank each extra adds one child blast on a diagonal of the plus (l.346), the plus\'s arm from the spot; AS BUILT (the PICK of fireball.ts on l.346) the first an eighth of a turn on from the facing, the next ones a quarter turn on from it', () => {
        for (const facing of facings) {
          const b = bed(r, QUIVER, facing.dir);
          foe(b, reach * NEAR);
          const tells = cast(b);
          expect(tells.length, facing.name).toBe(b.own + b.extras);
          const spot = spotOf(b, tells);
          const plus = arms(b, spot);
          const extra = tells.filter((g) => g !== spot && plus.every((p) => apart(g, p) > b.offset * HAIR));
          expect(extra.length, facing.name).toBe(b.extras);
          // On a diagonal: as far along the way as across it, the plus's arm from the spot.
          for (const g of extra) {
            const along = (g.x - spot.x) * b.way.x + (g.y - spot.y) * b.way.y;
            const across = (g.x - spot.x) * b.side.x + (g.y - spot.y) * b.side.y;
            expect(Math.abs(along), facing.name).toBeCloseTo(Math.abs(across), DIGITS);
            expect(apart(g, spot), facing.name).toBeCloseTo(b.offset, DIGITS);
          }
          const turn = Math.atan2(b.way.y, b.way.x);
          const quarter = TURN / (b.own - 1);
          for (let i = 0; i < b.extras; i++) {
            const a = turn + quarter / 2 + i * quarter;
            const p = { x: spot.x + Math.cos(a) * b.offset, y: spot.y + Math.sin(a) * b.offset };
            expect(extra.filter((g) => apart(g, p) < b.offset * HAIR * HAIR).length, `${facing.name}, extra ${i}`).toBe(1);
          }
        }
      });

      it('with the Quiver at its last rank a foe on the spot takes the row\'s blasts whole and, of the Quiver\'s, as many hits as `quiver_extra_same_target_cap` at `quiver_extra_hit_share`; a foe that only a Quiver\'s blast holds takes that blast at the share', () => {
        const b = bed(r, QUIVER);
        const target = foe(b, 0);
        const tells = cast(b);
        const spot = spotOf(b, tells);
        const plus = arms(b, spot);
        const extra = tells.filter((g) => g !== spot && plus.every((p) => apart(g, p) > b.offset * HAIR));
        // A body past the far edge of the plus that one of the Quiver's blasts alone holds: on its diagonal, a hair inside its far edge.
        const g = extra[0]!;
        const out = { x: g.x + ((g.x - spot.x) / b.offset) * b.radius * (1 - HAIR), y: g.y + ((g.y - spot.y) / b.offset) * b.radius * (1 - HAIR) };
        expect(holding(tells, out)).toBe(1);
        const lone = foeAt(b, out);
        run(b.fx, b.lands + b.live);
        const full = rowSetting('w_fireball_damage', r);
        const cap = settingNumber('quiver_extra_same_target_cap');
        const mine = b.fx.hits.filter((h) => h.enemyId === target.id).map((h) => h.amount).sort((p, q) => q - p);
        expect(mine.length).toBe(b.own + cap);
        for (let i = 0; i < b.own; i++) expect(mine[i]!, `the row's blast ${i}`).toBeCloseTo(full, DIGITS);
        for (let i = b.own; i < mine.length; i++) expect(mine[i]!, `the Quiver's hit ${i - b.own}`).toBeCloseTo(full * b.share, DIGITS);
        const its = b.fx.hits.filter((h) => h.enemyId === lone.id);
        expect(its.length).toBe(1);
        expect(its[0]!.amount).toBeCloseTo(full * b.share, DIGITS);
      });
    });
  } else {
    describe(`the Fireball's Quiver balls before evolving, ${r.label} (BALANCE-weapons.md l.346)`, () => {
      it('with the Quiver at its last rank each extra throws one more ball at the share (l.346): of as many lone foes as balls, far apart round the knight, each takes one ball, one of them the row\'s whole hit and the others `quiver_extra_hit_share` of it, all on the one tick the first ball lands', () => {
        const b = bed(r, QUIVER);
        const count = b.own + b.extras;
        // The premise: no blast holds two of them, with a grid's step to spare.
        expect(2 * reach * NEAR * Math.sin(TURN / count / 2)).toBeGreaterThan(2 * b.radius + grid);
        const lone = loneRound(b);
        const tells = cast(b);
        expect(tells.length).toBe(count);
        // Thrown together: one landing tick for all of them.
        expect(new Set(tells.map((g) => g.until)).size).toBe(1);
        for (const e of lone) expect(holding(tells, e.pos)).toBe(1);
        run(b.fx, b.lands + b.live);
        const full = rowSetting('w_fireball_damage', r);
        for (const e of lone) expect(b.fx.hits.filter((h) => h.enemyId === e.id).map((h) => h.tick)).toEqual([b.lands]);
        const amounts = b.fx.hits.map((h) => h.amount).sort((p, q) => q - p);
        expect(amounts.length).toBe(count);
        expect(amounts[0]!).toBeCloseTo(full, DIGITS);
        for (let i = b.own; i < count; i++) expect(amounts[i]!, `the Quiver's ball ${i - b.own}`).toBeCloseTo(full * b.share, DIGITS);
      });

      it('with the Quiver at its last rank a lone foe takes the first ball whole and, of the Quiver\'s balls, as many hits as `quiver_extra_same_target_cap` at the share', () => {
        const b = bed(r, QUIVER);
        const target = foe(b, reach * NEAR);
        run(b.fx, b.lands + b.live);
        const full = rowSetting('w_fireball_damage', r);
        const cap = settingNumber('quiver_extra_same_target_cap');
        const mine = b.fx.hits.filter((h) => h.enemyId === target.id).map((h) => h.amount).sort((p, q) => q - p);
        expect(mine.length).toBe(b.own + cap);
        expect(mine[0]!).toBeCloseTo(full, DIGITS);
        for (let i = b.own; i < mine.length; i++) expect(mine[i]!, `the Quiver's hit ${i - b.own}`).toBeCloseTo(full * b.share, DIGITS);
      });
    });
  }

  describe(`the Fireball under the build's stats, ${r.label} (BALANCE-weapons.md l.348, l.358; BALANCE-build.md l.35)`, () => {
    for (const build of [NONE, SPEED]) {
      it(`with ${build.name}: the casts start one scaled cooldown apart, ${WATCH} of them, and each lands a cast and a lob after it starts`, () => {
        const b = bed(r, build);
        foe(b, reach * NEAR);
        const said = beats(b, (WATCH - 1) * b.gap + b.lands + 1);
        const due: { n: number; beat: string }[] = [];
        for (let i = 0; i < WATCH; i++) due.push({ n: i * b.gap, beat: 'fire' }, { n: i * b.gap + b.lands, beat: 'land' });
        due.sort((p, q) => p.n - q.n);
        expect(said.map((s) => ({ n: s.n, beat: s.beat }))).toEqual(due);
      });
    }

    for (const build of [NONE, SPEED, QUIVER, SPEED_QUIVER]) {
      const at = bed(r, build);
      it(`with ${build.name}, the blasts that stand at once are the blasts of a cast (l.348; l.346 for the Quiver's), as the rows give it: ${(at.own + at.extras) * castsAtOnce(at)}, ${at.own + at.extras} a cast and ${castsAtOnce(at)} cast(s) at once (a cast every ${at.gap} ticks, a blast stands ${at.lands + at.live} ticks from its cast)`, () => {
        const b = bed(r, build);
        // A foe on the knight's place: every ball of a cast finds a spot that holds it.
        foe(b, 0);
        let most = 0;
        const ticks = (WATCH + castsAtOnce(b)) * b.gap + b.lands + b.live;
        for (let n = 0; n < ticks; n++) {
          run(b.fx, 1);
          most = Math.max(most, rings(b).length);
        }
        expect(most).toBe((b.own + b.extras) * castsAtOnce(b));
      });
    }

    it('Duration does nothing: with the Reliquary at its last rank every hit and every mark of the watched casts is the same as with none', () => {
      const plain = bed(r);
      const kept = bed(r, RELIQUARY);
      const marks: unknown[] = [];
      for (const b of [plain, kept]) {
        const group = [foe(b, reach * NEAR), foe(b, reach * NEAR, b.radius * DRIFT)];
        run(b.fx, WATCH * b.gap);
        marks.push(group.map((e) => ({ status: e.status, stunUntil: e.stunUntil, slowMult: e.slowMult })));
      }
      expect(kept.fx.hits.length).toBeGreaterThan(0);
      expect(kept.fx.hits).toEqual(plain.fx.hits);
      expect(marks[1]).toEqual(marks[0]);
    });
  });
}
