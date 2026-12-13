// THE CLAUSES OF THE PLAN'S LINES OF WEAPON 12 (src/sim/weapons/thunder_bell.ts), EACH HELD HERE BY A TEST OF
// ITS OWN WHERE NO TEST OF tests/sim/weapons HELD IT. Tests alone: no line of src is changed. Found by changing
// thunder_bell.ts a line at a time (119 changes of l.35 to l.135) and running 29 light files that name the
// weapon or ride every weapon: where a changed line stayed green, its clause had no test seen, and has one
// here. tests/sim/weapons/thunder_bell.test.ts holds the rest (the check's columns, the spare bolts, the hold,
// the strike circle's hits, the chain at its own range, the return on a lone body) and is not said again. The
// plan by file and line (the words stand in the plan):
//   game-plan/BALANCE-weapons.md l.135 (the timing table, the row `bell`: `w_bell_windup_s`, `w_bell_hit_s`,
//     `w_bell_anim_s`, the column of the notes).
//   l.658 (the peal); l.660 to l.667 (the rows); l.669 `w_bell_strike_radius_L`; l.670
//     `w_bell_chain_range_L_evolved`; l.671; l.682.
//   l.68 `aim_reach_nearest_L`; l.71 `aim_view_margin_L`; l.79 `weapon_anim_scale_rule`.
//   l.100 to l.105 (LR78: the unit, the jump, the return, what a return carries, a body dead or gone).
//   game-plan/BALANCE-build.md l.24 (Quiver), l.30, l.35 (the period), l.36 (Area).
//   game-plan/SOUND.md l.309 (W035).
//
// AS BUILT, held as built and named where it is held (each a reading or a PICK of thunder_bell.ts, none of them
// the plan's own words): the order of the hits inside one strike circle (thunder_bell.ts l.107 to l.110); a
// jump is a direct hit from the place of the bolt's target as it stands (l.64, l.65, l.71 to l.73) and lays
// the row's Shock (l.74 to l.76); a jump reads every body of the field, in the view or not (l.66); the jump's
// gap is not scaled with the attack's timings (l.45, l.55); the slot's own words `bolts`, `quiver`,
// `attackNo` (l.90, l.98, l.129, l.130).
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost). On
// that bed the view holds the whole of `aim_reach_nearest_L` round the knight, so two blocks lay the view off
// the knight by hand and say so: they are about l.71. One block lays a rate by hand past every build (the
// period at `cooldown_min_s`) and says so: it is about l.79, which no build of the data reaches on this
// weapon. Every loop is a count of ticks, rows, bolts or peals. No number of the game is typed: every time,
// length and count is read from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { stubField } from '../../../src/sim/contract/index';
import type { Enemy, FieldModule, Vec } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, Landed, WeaponFixture } from './helper';
import { builtMost } from './most_build';
import type { Most } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'thunder_bell';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;

/** The test's own nudge past a limit, a share of a length. No number of the game. */
const HAIR = 1 / 16;
/** Where bodies stand, shares of a reach, a range or a radius. The test's own. */
const NEAR = 1 / 4;
const HALF = 1 / 2;
const MID = 3 / 4;
/** The peals a ride is watched for. The test's own count. */
const WATCH = 3;
/** The decimal places two lengths or two amounts are held equal to. The test's own. */
const DIGITS = 9;
/** The ticks a ride is watched past a thing's reckoned end. The test's own. */
const SPARE = 2;
/** A prop that is a point. The test's own. */
const POINT = 0;

const reach = settingNumber('aim_reach_nearest_L');
const margin = settingNumber('aim_view_margin_L');
const range = settingNumber('w_bell_chain_range_L_evolved');
const chainShare = settingNumber('w_bell_chain_share_evolved');
const loneShare = settingNumber('w_bell_lone_return_total_share');
const shock = 1 + settingNumber('status_shock_bonus');
const cap = settingNumber('quiver_extra_same_target_cap');

type Relic = 'relic_quiver';
interface Build { name: string; most: Most[]; relics: Relic[] }
const NONE: Build = { name: 'no gain of the build', most: [], relics: [] };
const SPEED: Build = { name: 'the most Attack speed a build holds', most: ['speed'], relics: [] };
const AREA: Build = { name: 'the most Area a build holds', most: ['area'], relics: [] };
const DAMAGE: Build = { name: 'the most Damage a build holds', most: ['damage'], relics: [] };
const QUIVER: Build = { name: 'the Quiver at its last rank', most: [], relics: ['relic_quiver'] };

interface Bed {
  fx: WeaponFixture;
  /** The ticks from one peal's start to the next (BALANCE-build.md l.35). */
  period: number;
  /** The ticks of the toll and of a bolt's strike circle (BALANCE-weapons.md l.135, l.79), and of the jump's gap (l.102). */
  toll: number;
  live: number;
  gap: number;
  /** The row's bolts and those the build adds (l.660 to l.667; BALANCE-build.md l.24). */
  own: number;
  extra: number;
  /** A bolt's hit under the build, and its strike circle's radius (l.669; BALANCE-build.md l.36). */
  damage: number;
  radius: number;
  /** True on the row whose bolts chain (l.667). */
  chains: boolean;
}

/** What the plan gives a build of a row: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture, r: CheckRow): Bed {
  const d = fx.state.build.derived;
  const seconds = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_bell_cooldown_s', r) / d.attackRateMult);
  const anim = settingNumber('w_bell_anim_s');
  const scale = seconds < anim ? seconds / anim : 1;
  return {
    fx,
    period: fx.ctx.ticks(seconds),
    toll: fx.ctx.ticks(settingNumber('w_bell_windup_s') * scale),
    live: fx.ctx.ticks(settingNumber('w_bell_hit_s') * scale),
    gap: fx.ctx.ticks(proseNumber('bell_chain_jump_gap_s')),
    own: rowSetting('w_bell_count', r),
    extra: d.extraCount,
    damage: rowSetting('w_bell_damage', r) * d.damageMult,
    radius: settingNumber('w_bell_strike_radius_L') * d.areaMult,
    chains: r.form === 'evolved',
  };
}

/** A fixture under a build: the forge's ranks and the relics of most_build.ts, and the relics named here laid the same way. */
function built(r: CheckRow, build: Build): WeaponFixture {
  const fx = builtMost(ID, r, ...build.most);
  if (build.relics.length > 0) {
    // As most_build.ts lays a relic: at the last rank (rank_cap), the build made again by the game's own rebuild.
    for (const item of build.relics) fx.state.build.relics.push({ item, rank: settingNumber('rank_cap'), form: 'base', since: fx.state.clock.tick, own: {} });
    weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = 0;
    fx.state.build.mutation = {};
  }
  return fx;
}

const bed = (r: CheckRow, build: Build = NONE): Bed => laid(built(r, build), r);
/** The bed of a row with a rate laid by hand: the row's cooldown over `cooldown_min_s`. No build of the game holds it. */
function fast(r: CheckRow): Bed {
  const fx = weaponFixture(ID, r.rank, r.form);
  fx.state.build.derived.attackRateMult = rowSetting('w_bell_cooldown_s', r) / settingNumber('cooldown_min_s');
  return laid(fx, r);
}

interface Round { id: number; x: number; y: number; r: number; from: number; until: number; phase: string }
interface Said { beat: string; pos: Vec }
interface Tick {
  n: number;
  circles: Round[];
  said: Said[];
  /** After the tick: the bolts the slot carries, its pairs of a peal and a body, and the peal's number (the slot's own words). */
  carried: number;
  pairs: number[][];
  peal: number;
}

/** Rides `ticks` ticks: of every tick the circles the weapon shows, the beats it said and what its slot carries after it. */
function ride(b: Bed, ticks: number): Tick[] {
  const out: Tick[] = [];
  b.fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) {
    const n = b.fx.state.clock.tick;
    run(b.fx, 1);
    const own = b.fx.slot.own;
    const tick: Tick = { n, circles: [], said: [], carried: ((own['bolts'] ?? []) as unknown[]).length, pairs: (own['quiver'] ?? []) as number[][], peal: (own['attackNo'] ?? 0) as number };
    for (const s of b.fx.state.shapes) {
      if (s.weapon !== ID || s.shape.kind !== 'circle') continue;
      tick.circles.push({ id: s.id, x: s.shape.x, y: s.shape.y, r: s.shape.r, from: s.from, until: s.until, phase: s.phase });
    }
    for (const e of b.fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID) tick.said.push({ beat: e.beat, pos: e.pos });
    out.push(tick);
  }
  return out;
}

const life = (s: { from: number; until: number }): string => `${s.from} to ${s.until}`;
const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const place = (e: Enemy): Vec => ({ x: e.pos.x, y: e.pos.y });
/** The hits sent on a tick, in the order sent; and those of a list that a body took. */
const at = (b: Bed, tick: number): Landed[] => b.fx.hits.filter((h) => h.tick === tick);
const on = (list: Landed[], e: Enemy): Landed[] => list.filter((h) => h.enemyId === e.id);
/** A still body along the first axis from the knight, `dx` L from him. */
const foe = (b: Bed, dx: number): Enemy => still(b.fx, dx, 0);

/** BALANCE-weapons.md l.71 by the test's own reckoning: a body's centre inside the view plus `aim_view_margin_L`. */
function inAim(b: Bed, e: Enemy): boolean {
  const v = b.fx.state.view;
  return Math.abs(e.pos.x - v.x) <= v.w / 2 + margin && Math.abs(e.pos.y - v.y) <= v.h / 2 + margin;
}
/**
 * The view laid off the knight BY THE TEST'S HAND along the first axis, so that a body stands a hair past the
 * view plus the margin: `side` 1 lays the view's centre past the body, -1 before it. The weapons' step alone is
 * run on these beds (helper.ts, run), so the view stays where it is laid.
 */
function viewOff(b: Bed, e: Enemy, side: 1 | -1): void {
  const v = b.fx.state.view;
  v.x = e.pos.x + side * (v.w / 2 + margin + margin * HAIR);
}

/** A prop given to the field: its id, the weapon it is given under, the tick. */
interface Given { id: number; by: string; tick: number }
/** The field, with its hitProp noted: the prop stays (the stub's field breaks nothing). */
function fieldOf(given: Given[]): FieldModule {
  return {
    ...stubField,
    hitProp(state, _ctx, id, by) {
      given.push({ id, by, tick: state.clock.tick });
      return true;
    },
  };
}

describe('thunder_bell.ts: the premise of these tests, the data and the test\'s own counts agree', () => {
  it('the data holds six rows, the last alone chains, and the bodies of these beds stand apart by more than a strike circle under every build', () => {
    expect(rows.map((r) => r.form)).toEqual([...Array.from({ length: settingNumber('rank_cap') }, () => 'base'), 'evolved']);
    for (const r of rows) {
      const widest = bed(r, AREA);
      expect(widest.radius, r.label).toBeGreaterThan(bed(r).radius);
      expect(reach * NEAR, r.label).toBeGreaterThan(widest.radius);
      expect(range * HALF, r.label).toBeGreaterThan(widest.radius);
    }
  });

  it('on the bed\'s view the whole of `aim_reach_nearest_L` round the knight is inside the view plus `aim_view_margin_L`: a body in reach is out of aim only where the view is laid off the knight', () => {
    const b = bed(rows[0]!);
    const v = b.fx.state.view;
    expect({ x: b.fx.state.rider.pos.x, y: b.fx.state.rider.pos.y }).toEqual({ x: v.x, y: v.y });
    expect(Math.min(v.w, v.h) / 2 + margin).toBeGreaterThanOrEqual(reach);
  });

  it('the rate laid by hand gives the period `cooldown_min_s`, under `w_bell_anim_s`: the toll and the strike circle are shorter than the row\'s, the circle ends before the jump, and the jump comes before the next peal; no build of the data reaches it', () => {
    for (const r of rows) {
      const quick = fast(r);
      const own = bed(r);
      const most = bed(r, SPEED);
      expect(quick.period, r.label).toBe(quick.fx.ctx.ticks(settingNumber('cooldown_min_s')));
      expect(settingNumber('cooldown_min_s'), r.label).toBeLessThan(settingNumber('w_bell_anim_s'));
      expect(quick.toll, r.label).toBeLessThan(own.toll);
      expect(quick.live, r.label).toBeLessThan(own.live);
      expect(quick.live, r.label).toBeLessThan(quick.gap);
      expect(quick.gap, r.label).toBeLessThan(quick.period);
      expect(most.period, r.label).toBeLessThan(own.period);
      expect([most.toll, most.live], r.label).toEqual([own.toll, own.live]);
    }
  });

  it('the Quiver at its last rank adds more bolts than `quiver_extra_same_target_cap` lets land on one body, so the cap bites on a lone body', () => {
    for (const r of rows) expect(bed(r, QUIVER).extra, r.label).toBeGreaterThan(cap);
  });
});

for (const r of rows) {
  describe(`thunder_bell.ts, ${r.label}: the peal (BALANCE-weapons.md l.658, l.68, l.135, l.669, l.682; SOUND.md l.309)`, () => {
    it('l.658, l.68 and thunder_bell.ts l.35, l.48, with the knight laid off the field\'s start: the bolts take the nearest bodies of the KNIGHT\'s place in turn, a spare bolt the nearest again; a body in reach of the field\'s start and past the knight\'s takes none, a body in the knight\'s reach and past the reach of the field\'s start takes its own; the beat `land` is said once, on the tick they land, at the first bolt\'s place', () => {
      const b = bed(r);
      const start = { ...b.fx.state.rider.pos };
      b.fx.state.rider.pos.x += reach * HALF;
      const knight = { ...b.fx.state.rider.pos };
      // Laid in an order that is not the order of their nearness: an id is of no weight.
      const second = foe(b, -reach * HALF);
      const near = foe(b, reach * NEAR);
      const past = foe(b, -reach * (1 + HAIR));
      const far = foe(b, reach * MID);
      expect(dist(past.pos, start)).toBeLessThan(reach);
      expect(dist(past.pos, knight)).toBeGreaterThan(reach);
      expect(dist(far.pos, start)).toBeGreaterThan(reach);
      expect(dist(far.pos, knight)).toBeLessThan(reach);
      expect([second, near, past, far].map((e) => inAim(b, e))).toEqual([true, true, true, true]);
      const log = ride(b, b.toll + 1);
      const order = [near, second, far];
      expect(at(b, b.toll).map((h) => h.enemyId)).toEqual(Array.from({ length: b.own }, (_, i) => (order[i] ?? order[0]!).id));
      expect(on(b.fx.hits, past)).toEqual([]);
      expect(b.fx.hits.every((h) => h.tick === b.toll)).toBe(true);
      expect(log.flatMap((t) => t.said.filter((s) => s.beat === 'land').map((s) => ({ tick: t.n, pos: s.pos })))).toEqual([{ tick: b.toll, pos: place(near) }]);
    });

    for (const build of [NONE, AREA]) {
      it(`l.135, l.669 and thunder_bell.ts l.105, ${build.name}: each bolt shows one circle of its own at its body's place, of the strike circle's radius under the build, from the tick it lands for the ticks of \`w_bell_hit_s\`, and none on a tick before or after`, () => {
        const b = bed(r, build);
        const e = foe(b, reach * HALF);
        const log = ride(b, b.toll + b.live + SPARE);
        for (const t of log) {
          const note = `tick ${t.n}`;
          expect(t.circles.length, note).toBe(t.n >= b.toll && t.n < b.toll + b.live ? b.own : 0);
          expect(new Set(t.circles.map((c) => c.id)).size, note).toBe(t.circles.length);
          for (const c of t.circles) {
            expect(c.r, note).toBeCloseTo(b.radius, DIGITS);
            expect(c.x, note).toBeCloseTo(e.pos.x, DIGITS);
            expect(c.y, note).toBeCloseTo(e.pos.y, DIGITS);
            expect(life(c), note).toBe(`${b.toll} to ${b.toll + b.live - 1}`);
            expect(c.phase, note).toBe('live');
          }
        }
      });
    }

    it(`thunder_bell.ts l.129, the slot's own word \`bolts\`: a bolt is carried through the tick before its last live tick${r.form === 'evolved' ? ' and before its jump' : ''}, and no longer`, () => {
      const b = bed(r);
      foe(b, reach * HALF);
      const last = b.chains ? Math.max(b.toll + b.live - 1, b.toll + b.gap) : b.toll + b.live - 1;
      const log = ride(b, last + SPARE);
      for (const t of log) expect(t.carried, `after tick ${t.n}`).toBe(t.n >= b.toll && t.n < last ? b.own : 0);
    });

    it('l.669 and thunder_bell.ts l.106: a prop inside a bolt\'s strike circle is given to the field under the weapon\'s name, first on the tick the bolt lands and on no tick past its live ticks; a prop past the circle on no tick', () => {
      const given: Given[] = [];
      const b = laid(weaponFixture(ID, r.rank, r.form, { modules: { field: fieldOf(given) } }), r);
      const e = foe(b, reach * HALF);
      const prop = (dx: number): number => {
        const id = b.fx.state.nextId.prop++;
        b.fx.state.field.props.push({ id, pos: { x: e.pos.x + dx, y: e.pos.y }, kind: 'standard', hp: 1, radius: POINT });
        return id;
      };
      const inside = prop(b.radius * MID);
      const outside = prop(b.radius * (1 + HALF));
      ride(b, b.toll + b.live + SPARE);
      const ofInside = given.filter((g) => g.id === inside);
      expect(ofInside[0]).toEqual({ id: inside, by: ID, tick: b.toll });
      expect(ofInside.every((g) => g.tick >= b.toll && g.tick < b.toll + b.live)).toBe(true);
      expect(given.filter((g) => g.id === outside)).toEqual([]);
    });

    it('l.669 and thunder_bell.ts l.107 to l.110, as built: inside one bolt\'s strike circle its own body is hit first, then the others, the nearer to the circle\'s centre first; the bolts in the order of their bodies\' nearness to the knight; the order of the ids is of no weight', () => {
      const b = bed(r);
      const knight = { ...b.fx.state.rider.pos };
      // Three bodies in a row away from the knight, each inside the others' circles, laid the farthest first.
      const bodies = [foe(b, reach * NEAR + b.radius * MID), foe(b, reach * NEAR + b.radius * HALF), foe(b, reach * NEAR)];
      const nearerTo = (p: Vec) => (a: Enemy, c: Enemy) => dist(a.pos, p) - dist(c.pos, p);
      const targets = [...bodies].sort(nearerTo(knight));
      const expected = Array.from({ length: b.own }, (_, i) => targets[i] ?? targets[0]!)
        .flatMap((target) => [target, ...bodies.filter((e) => e !== target).sort(nearerTo(target.pos))])
        .map((e) => e.id);
      expect(expected.slice(0, bodies.length)).not.toEqual(bodies.map((e) => e.id));
      run(b.fx, b.toll + 1);
      expect(at(b, b.toll).map((h) => h.enemyId)).toEqual(expected);
    });

    it(`BALANCE-build.md l.24 and thunder_bell.ts l.54, l.98, l.113, ${QUIVER.name}: in each of ${WATCH} peals a lone body takes the row's bolts and \`quiver_extra_same_target_cap\` of Quiver's on the tick they land, and no bolt on a later tick before the jump's; the slot's \`quiver\` holds no pair of a peal before the last one`, () => {
      const b = bed(r, QUIVER);
      foe(b, reach * HALF);
      const log = ride(b, WATCH * b.period);
      for (let p = 0; p < WATCH; p++) {
        const land = p * b.period + b.toll;
        expect(at(b, land).length, `peal ${p + 1}, the tick the bolts land`).toBe(b.own + cap);
        for (let k = 1; k < b.gap; k++) expect(at(b, land + k), `peal ${p + 1}, ${k} ticks after`).toEqual([]);
      }
      for (const t of log) expect(t.pairs.every((q) => q[0]! >= t.peal - 1), `after tick ${t.n}`).toBe(true);
      expect(log.at(-1)!.peal).toBe(WATCH);
    });
  });

  describe(`thunder_bell.ts, ${r.label}: BALANCE-weapons.md l.71 \`aim_view_margin_L\`, with the view laid off the knight by hand (thunder_bell.ts l.35, l.88)`, () => {
    it('a lone body in reach whose centre is past the view plus the margin starts no peal: no beat, no circle, no hit over a period and a toll', () => {
      const b = bed(r);
      const hidden = foe(b, -reach * NEAR);
      viewOff(b, hidden, 1);
      expect(inAim(b, hidden)).toBe(false);
      expect(dist(hidden.pos, b.fx.state.rider.pos)).toBeLessThan(reach);
      const log = ride(b, b.period + b.toll + b.live);
      expect(log.flatMap((t) => t.said)).toEqual([]);
      expect(log.flatMap((t) => t.circles)).toEqual([]);
      expect(b.fx.hits).toEqual([]);
    });

    it('with a second body in aim farther from the knight: every bolt of the peal lands on the body in aim, the nearer body past the view takes nothing', () => {
      const b = bed(r);
      const hidden = foe(b, -reach * NEAR);
      const seen = foe(b, reach * HALF);
      viewOff(b, hidden, 1);
      expect([inAim(b, hidden), inAim(b, seen)]).toEqual([false, true]);
      expect(dist(hidden.pos, seen.pos)).toBeGreaterThan(range);
      ride(b, b.period);
      expect(on(at(b, b.toll), seen).length).toBe(b.own);
      expect(on(b.fx.hits, hidden)).toEqual([]);
    });
  });

  describe(`thunder_bell.ts, ${r.label}: BALANCE-weapons.md l.79 \`weapon_anim_scale_rule\`, with a rate laid on the bed by hand past every build, so that the period is \`cooldown_min_s\` (BALANCE-build.md l.35) and under \`w_bell_anim_s\``, () => {
    it('thunder_bell.ts l.93, l.95: the bolts land after the scaled toll and each circle is shown for the scaled ticks of `w_bell_hit_s`, on those ticks and no other before the next peal lands', () => {
      const b = fast(r);
      const e = foe(b, reach * HALF);
      const log = ride(b, b.period + b.toll);
      for (const t of log) {
        const note = `tick ${t.n}`;
        expect(t.circles.length, note).toBe(t.n >= b.toll && t.n < b.toll + b.live ? b.own : 0);
        for (const c of t.circles) {
          expect(life(c), note).toBe(`${b.toll} to ${b.toll + b.live - 1}`);
          expect(c.x, note).toBeCloseTo(e.pos.x, DIGITS);
        }
      }
      expect(at(b, b.toll).length).toBe(b.own);
    });
  });
}

describe(`thunder_bell.ts, ${evolved.label}: the chain (BALANCE-weapons.md l.100 to l.105, l.667, l.670, l.671)`, () => {
  const r = evolved;

  for (const build of [NONE, DAMAGE]) {
    it(`l.667, l.670, l.671 and thunder_bell.ts l.55, l.73, l.76, ${build.name}: a body laid on the field after the bolts landed, between half the chain's range and the range from the bolts' body, takes every bolt's jump on the jump's tick: the first for \`w_bell_chain_share_evolved\` of the bolt's hit under the build, each next one with the Shock the jump before laid; each a direct hit from the place of the bolts' body; the bolts' body takes no return`, () => {
      const b = bed(r, build);
      const target = foe(b, reach * HALF);
      run(b.fx, b.toll + 1);
      const next = foe(b, reach * HALF + range * MID);
      run(b.fx, b.gap);
      const landed = at(b, b.toll + b.gap);
      const jumps = on(landed, next);
      expect(landed).toEqual(jumps);
      expect(on(b.fx.hits, next)).toEqual(jumps);
      expect(jumps.length).toBe(b.own);
      const amount = b.damage * chainShare;
      jumps.forEach((h, i) => {
        expect(h.amount, `jump ${i + 1}`).toBeCloseTo(i === 0 ? amount : amount * shock, DIGITS);
        expect(h.from, `jump ${i + 1}`).toEqual(place(target));
        expect(h.kind, `jump ${i + 1}`).toBe('direct');
      });
      expect(next.status['shock']).toBeDefined();
      if (build !== NONE) expect(b.damage).toBeGreaterThan(bed(r).damage);
    });
  }

  it('l.101 ("measured from the body last hit") and thunder_bell.ts l.65: a bolt\'s body that has moved since the bolt landed is where the jump is measured from: a body past the range from the bolt\'s place and inside it from the moved body takes every jump, each from the moved body\'s place', () => {
    const b = bed(r);
    const target = foe(b, reach * HALF);
    run(b.fx, b.toll + 1);
    const struck = place(target);
    const next = foe(b, reach * HALF + range * (1 + HALF));
    target.pos.x += range;
    expect(dist(next.pos, struck)).toBeGreaterThan(range);
    expect(dist(next.pos, target.pos)).toBeLessThan(range);
    run(b.fx, b.gap);
    const jumps = at(b, b.toll + b.gap);
    expect(jumps.map((h) => h.enemyId)).toEqual(Array.from({ length: b.own }, () => next.id));
    for (const h of jumps) expect(h.from).toEqual(place(target));
  });

  it('thunder_bell.ts l.64, l.65: a bolt\'s body that is gone before the jump leaves the jump measured from where the bolt struck, not from the knight: a body inside the range of that place and past the range from the knight takes every jump, each from that place', () => {
    const b = bed(r);
    const target = foe(b, reach * HALF);
    run(b.fx, b.toll + 1);
    const struck = place(target);
    target.gone = true;
    const next = foe(b, reach * HALF + range * MID);
    expect(dist(next.pos, struck)).toBeLessThan(range);
    expect(dist(next.pos, b.fx.state.rider.pos)).toBeGreaterThan(range);
    run(b.fx, b.gap);
    const jumps = at(b, b.toll + b.gap);
    expect(jumps.map((h) => h.enemyId)).toEqual(Array.from({ length: b.own }, () => next.id));
    for (const h of jumps) expect(h.from).toEqual(struck);
  });

  it('l.105 ("if the body dies or is gone first, the returns left are dropped") and thunder_bell.ts l.63: a lone body whose health is at nothing before the jump, and that is not yet taken off the field, takes no return', () => {
    const b = bed(r);
    const target = foe(b, reach * HALF);
    run(b.fx, b.toll + 1);
    expect(b.fx.hits.length).toBe(b.own);
    target.hp = 0;
    expect(target.gone).toBe(false);
    run(b.fx, b.gap);
    expect(b.fx.hits.length).toBe(b.own);
  });

  it('l.101 and thunder_bell.ts l.66, as built, with the view laid off the knight by hand: a body past the view plus `aim_view_margin_L` takes no bolt, and takes every bolt\'s jump, each with the row\'s Shock', () => {
    const b = bed(r);
    const target = foe(b, reach * HALF);
    const hidden = foe(b, reach * HALF + range * MID);
    viewOff(b, hidden, -1);
    expect([inAim(b, target), inAim(b, hidden)]).toEqual([true, false]);
    run(b.fx, b.toll + b.gap + 1);
    expect(on(at(b, b.toll), target).length).toBe(b.own);
    expect(on(at(b, b.toll), hidden)).toEqual([]);
    const jumps = on(at(b, b.toll + b.gap), hidden);
    expect(jumps.length).toBe(b.own);
    expect(on(b.fx.hits, hidden)).toEqual(jumps);
    expect(hidden.status['shock']).toBeDefined();
  });

  it('l.103 ("of the damage this strike\'s first hit dealt to the body they land on") and thunder_bell.ts l.120: with two bodies inside one another\'s strike circles, the one under a Shock of the peal before and the other laid since, each bolt\'s return lands on that bolt\'s own body for `w_bell_lone_return_total_share` of what the bolt dealt to THAT body, not of what it dealt to the other', () => {
    const b = bed(r);
    const first = foe(b, reach * HALF);
    run(b.fx, b.period);
    const second = foe(b, reach * HALF + b.radius * HALF);
    run(b.fx, b.toll + b.gap + 1);
    const land = b.period + b.toll;
    const strikes = at(b, land);
    const backs = at(b, land + b.gap);
    // Each bolt strikes its own body and then the other: pairs, in the bolts' order.
    expect(strikes.length).toBe(b.own * [first, second].length);
    expect(strikes[0]!.enemyId).toBe(first.id);
    expect(strikes[0]!.amount).toBeGreaterThan(strikes[1]!.amount);
    expect(backs.length).toBe(b.own);
    backs.forEach((h, i) => {
      const own = strikes[i * [first, second].length]!;
      expect(h.enemyId, `the return of bolt ${i + 1}`).toBe(own.enemyId);
      expect(h.amount, `the return of bolt ${i + 1}`).toBeCloseTo(own.amount * loneShare, DIGITS);
    });
  });
});

describe(`thunder_bell.ts, ${evolved.label}: the chain at the rate laid by hand (BALANCE-weapons.md l.79, l.102, l.135; thunder_bell.ts l.45, l.103, l.129)`, () => {
  const r = evolved;

  it('thunder_bell.ts l.45, l.129, as built: the jump\'s gap is not scaled: on a lone body every bolt\'s return lands the whole gap after the bolts, when their circles have ended, for `w_bell_lone_return_total_share` of that bolt\'s hit', () => {
    const b = fast(r);
    foe(b, reach * HALF);
    run(b.fx, b.toll + b.gap + 1);
    const strikes = at(b, b.toll);
    const backs = at(b, b.toll + b.gap);
    expect(b.toll + b.live - 1).toBeLessThan(b.toll + b.gap);
    expect(strikes.length).toBe(b.own);
    expect(backs.length).toBe(b.own);
    backs.forEach((h, i) => expect(h.amount, `the return of bolt ${i + 1}`).toBeCloseTo(strikes[i]!.amount * loneShare, DIGITS));
    expect(b.fx.hits.length).toBe(strikes.length + backs.length);
  });

  it('l.135 and thunder_bell.ts l.103: a body laid at the bolts\' place on the first tick after their circles ended, while the bolts still wait for their jump, takes no bolt before the jump\'s tick', () => {
    const b = fast(r);
    foe(b, reach * HALF);
    run(b.fx, b.toll + b.live);
    const late = foe(b, reach * HALF);
    run(b.fx, b.gap - b.live);
    expect(b.fx.state.clock.tick).toBe(b.toll + b.gap);
    expect(on(b.fx.hits, late)).toEqual([]);
  });
});
