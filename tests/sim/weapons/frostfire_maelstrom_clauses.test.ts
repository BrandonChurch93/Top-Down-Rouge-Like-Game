// The clauses of src/sim/weapons/frostfire_maelstrom.ts that no test seen held, found by a probe of hand-made
// changes of that file, one at a time (work/reports/weapons_builder.md): the place of the shown rings
// (frostfire_maelstrom.ts l.35, l.61), the place a ring's hit is from (l.68, l.79), the props a ring's band
// gives to the field (l.62) and the cap of the rings' last radius (l.36). The plan: game-plan/
// BALANCE-weapons.md l.1025 to l.1036 (the row), l.1112 to l.1116, l.438 and l.1239; BALANCE-build.md l.36.
// Tests alone: frostfire_maelstrom.ts is not touched.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW). One test lays the Area by hand
// and says so: no build of the data reaches `w_pyre_radius_cap_L` (the premise holds that). Every loop is a
// count of ticks. No number of the game is typed: every time and length is read from the data or from the
// build the game made.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stubField } from '../../../src/sim/contract/index';
import type { Enemy, FieldModule, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { fusionRow, run, still, weaponFixture } from './helper';
import type { Landed, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'frostfire_maelstrom';
const r = fusionRow(ID);

/** The test's own nudge over a limit, a share of a length. No number of the game. */
const HAIR = 1 / 16;
/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** A few ticks past a thing's reckoned tick. The test's own. */
const SPARE = 2;
const HALF = 1 / 2;
/** How far from the place he starts at the knight is laid, in the rings' last radius. The test's own. */
const FAR = 4;
/** A prop of no size: the test's own, so that the band's two edges are the edges it is met by. */
const POINT = 0;

interface Bed {
  fx: WeaponFixture;
  /** The ticks from an ice ring to the next (l.1032), to its fire ring (l.1034) and of a ring's growth (l.1033). */
  period: number;
  delay: number;
  span: number;
  /** The rings' last radius under the build, the hold and the cap (BALANCE-build.md l.36; BALANCE-weapons.md l.438). */
  last: number;
  hold: number;
  cap: number;
  /** The props given to the field (frostfire_maelstrom.ts l.62). */
  given: Given[];
}

/** A prop given to the field: its id, the weapon it is given under. */
interface Given { id: number; by: string }
/** The field, with its hitProp noted: the prop stays (the stub's field breaks nothing). */
function fieldOf(given: Given[]): FieldModule {
  return {
    ...stubField,
    hitProp(_state, _ctx, id, by) {
      given.push({ id, by });
      return true;
    },
  };
}

/** What the plan gives a build: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture, given: Given[]): Bed {
  const d = fx.state.build.derived;
  const period = Math.max(settingNumber('cooldown_min_s'), settingNumber('f_frostfire_cooldown_s') / d.attackRateMult);
  const authored = settingNumber('f_frostfire_radius_L');
  const window = fx.state.view.base;
  // BALANCE-build.md l.36: the Area's length, held to the larger of the row's radius and the window's share.
  const hold = Math.max(authored, settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
  const cap = settingNumber('w_pyre_radius_cap_L');
  return {
    fx,
    period: fx.ctx.ticks(period),
    delay: fx.ctx.ticks(settingNumber('f_frostfire_fire_delay_s')),
    span: fx.ctx.ticks(settingNumber('w_pyre_hit_s')),
    last: Math.min(authored * d.areaMult, hold, cap),
    hold,
    cap,
    given,
  };
}

function bed(): Bed {
  const given: Given[] = [];
  return laid(weaponFixture(ID, r.rank, r.form, { modules: { field: fieldOf(given) } }), given);
}

interface Ring { x: number; y: number; rInner: number; rOuter: number; what: WeaponShape['what'] }
interface Circle { x: number; y: number; r: number; phase: WeaponShape['phase'] }
interface Seen { n: number; at: Vec; rings: Ring[]; circles: Circle[]; hits: Landed[]; given: Given[] }

/** One tick: the knight's place when the weapons fired, the shapes the weapon shows, the hits that landed, the props given. */
function step(b: Bed): Seen {
  const n = b.fx.state.clock.tick;
  const at = { x: b.fx.state.rider.pos.x, y: b.fx.state.rider.pos.y };
  const hitsBefore = b.fx.hits.length;
  const givenBefore = b.given.length;
  run(b.fx, 1);
  const shapes = b.fx.state.shapes.filter((s) => s.weapon === ID);
  return {
    n,
    at,
    rings: shapes.flatMap((s) => (s.shape.kind === 'ring' ? [{ x: s.shape.x, y: s.shape.y, rInner: s.shape.rInner, rOuter: s.shape.rOuter, what: s.what }] : [])),
    circles: shapes.flatMap((s) => (s.shape.kind === 'circle' ? [{ x: s.shape.x, y: s.shape.y, r: s.shape.r, phase: s.phase }] : [])),
    hits: b.fx.hits.slice(hitsBefore),
    given: b.given.slice(givenBefore),
  };
}

/** Rides `ticks` ticks, the knight standing. */
function ride(b: Bed, ticks: number): Seen[] {
  const out: Seen[] = [];
  for (let i = 0; i < ticks; i++) out.push(step(b));
  return out;
}

/** The knight and his view laid off the place he stands at, by the test's hand, standing. */
function away(b: Bed): Vec {
  const rider = b.fx.state.rider;
  const dx = b.last * HALF;
  const dy = -b.last * FAR;
  rider.pos.x += dx;
  rider.pos.y += dy;
  rider.prev = { ...rider.pos };
  b.fx.state.view.x += dx;
  b.fx.state.view.y += dy;
  return { ...rider.pos };
}

/** A point prop laid at an offset from the knight. */
function prop(b: Bed, dx: number, dy: number): number {
  const id = b.fx.state.nextId.prop++;
  const at = b.fx.state.rider.pos;
  b.fx.state.field.props.push({ id, pos: { x: at.x + dx, y: at.y + dy }, kind: 'standard', hp: 1, radius: POINT });
  return id;
}

const area = (b: Bed, e: Enemy): Landed[] => b.fx.hits.filter((h) => h.enemyId === e.id && h.kind === 'area');

describe('frostfire_maelstrom.ts: the premise of these tests, the data and the test\'s own counts agree', () => {
  it('at the row\'s own rate an attack ends inside its period, so no time of it is scaled; the delay and the growth are more ticks than the test\'s spare; on the bed the hold of BALANCE-build.md l.36 is over `w_pyre_radius_cap_L`; `area_mult_cap` of the row\'s radius is under that cap, so no build of the data reaches it', () => {
    const b = bed();
    expect(b.delay + b.span).toBeLessThanOrEqual(b.period);
    expect(b.delay).toBeGreaterThan(SPARE);
    expect(b.span).toBeGreaterThan(SPARE);
    expect(b.hold).toBeGreaterThan(b.cap * (1 + HAIR));
    expect(settingNumber('f_frostfire_radius_L') * settingNumber('area_mult_cap')).toBeLessThan(b.cap);
    expect(b.last).toBeCloseTo(settingNumber('f_frostfire_radius_L') * b.fx.state.build.derived.areaMult, DIGITS);
    expect(b.given).toEqual([]);
  });
});

describe('frostfire_maelstrom.ts: the rings round the knight (BALANCE-weapons.md l.1114, l.1115)', () => {
  it('l.1114 ("the ring round the knight") and frostfire_maelstrom.ts l.35, l.61, the knight and his view laid off the place he starts at before the attack and again after the ice ring\'s first tick: on every tick of one period each ring shown is round the knight\'s place of that tick; an ice ring is shown on the ticks of its growth and a fire ring on as many', () => {
    const b = bed();
    const first = away(b);
    const seen = [step(b)];
    const second = away(b);
    seen.push(...ride(b, b.period - 1));
    expect(first).not.toEqual(second);
    expect(seen[0]!.at).toEqual(first);
    expect(seen[1]!.at).toEqual(second);
    for (const t of seen) {
      for (const ring of t.rings) {
        expect(ring.x, `tick ${t.n}`).toBe(t.at.x);
        expect(ring.y, `tick ${t.n}`).toBe(t.at.y);
      }
    }
    expect(seen.filter((t) => t.rings.some((ring) => ring.what === 'ice')).length).toBe(b.span);
    expect(seen.filter((t) => t.rings.some((ring) => ring.what === 'fire')).length).toBe(b.span);
    expect(seen[0]!.rings.map((ring) => ring.what)).toEqual(['ice']);
  });

  it('l.1115 and frostfire_maelstrom.ts l.68, l.79, the knight and his view laid off the place he starts at: a body half the rings\' last radius from him takes two area hits in one period, the ice ring\'s and the fire ring\'s, each from the knight\'s place and not from its own', () => {
    const b = bed();
    const at = away(b);
    const e = still(b.fx, b.last * HALF, 0);
    expect({ x: e.pos.x, y: e.pos.y }).not.toEqual(at);
    ride(b, b.period);
    const took = area(b, e);
    expect(took.length).toBe(1 + 1);
    expect(took[1]!.tick - took[0]!.tick).toBe(b.delay);
    for (const h of took) expect(h.from, `the hit of tick ${h.tick}`).toEqual(at);
    expect(b.fx.hits.filter((h) => h.enemyId === e.id && h.kind === 'direct')).toEqual([]);
  });
});

describe('frostfire_maelstrom.ts l.62: a prop in a ring\'s band is given to the field (as built; the plan has no line)', () => {
  it('the knight and his view laid off the place he starts at, a prop of no size half the rings\' last radius from him, on a field that keeps it: on each tick of one period the prop is given once, under the fusion\'s name, for each ring shown whose band holds the prop\'s place, and for no other; each of the two rings gives it on a tick, has not reached it on a tick before, and has passed it on a tick after', () => {
    const b = bed();
    const at = away(b);
    const id = prop(b, b.last * HALF, 0);
    const d = Math.hypot(b.fx.state.field.props[0]!.pos.x - at.x, b.fx.state.field.props[0]!.pos.y - at.y);
    const seen = ride(b, b.period);
    for (const what of ['ice', 'fire'] as const) {
      const bands = seen.flatMap((t) => t.rings.filter((ring) => ring.what === what));
      expect(bands.length, what).toBe(b.span);
      const holds = bands.map((ring) => d >= ring.rInner - POINT && d <= ring.rOuter + POINT);
      const firstIn = holds.indexOf(true);
      const lastIn = holds.lastIndexOf(true);
      expect(firstIn, `${what}: a tick before the band reaches the prop`).toBeGreaterThan(0);
      expect(lastIn, `${what}: a tick after the band has passed the prop`).toBeLessThan(bands.length - 1);
      expect(bands[0]!.rOuter, what).toBeLessThan(d);
      expect(bands.at(-1)!.rInner, what).toBeGreaterThan(d);
    }
    let all = 0;
    for (const t of seen) {
      const holding = t.rings.filter((ring) => d >= ring.rInner - POINT && d <= ring.rOuter + POINT);
      expect(t.given, `tick ${t.n}`).toEqual(holding.map(() => ({ id, by: ID })));
      all += t.given.length;
    }
    expect(all).toBeGreaterThanOrEqual(1 + 1);
    expect(b.given.length).toBe(all);
  });
});

describe('frostfire_maelstrom.ts l.36: the cap of the rings\' last radius (BALANCE-weapons.md l.438, l.1239)', () => {
  it('with the Area laid by hand so that the row\'s radius times it is the test\'s nudge over `w_pyre_radius_cap_L`: over one period and the tell before the next, the outer edge of each ring ends at the cap and passes it on no tick, and the tell\'s circle has the cap\'s radius', () => {
    const b = bed();
    b.fx.state.build.derived.areaMult = (b.cap * (1 + HAIR)) / settingNumber('f_frostfire_radius_L');
    expect(settingNumber('f_frostfire_radius_L') * b.fx.state.build.derived.areaMult).toBeGreaterThan(b.cap);
    const seen = ride(b, b.period);
    for (const what of ['ice', 'fire'] as const) {
      const bands = seen.flatMap((t) => t.rings.filter((ring) => ring.what === what));
      expect(bands.length, what).toBe(b.span);
      expect(bands.at(-1)!.rOuter, what).toBeCloseTo(b.cap, DIGITS);
      for (const ring of bands) expect(ring.rOuter, what).toBeLessThan(b.cap * (1 + HAIR * HALF));
    }
    const tells = seen.flatMap((t) => t.circles.filter((c) => c.phase === 'tell'));
    expect(tells.length).toBeGreaterThan(0);
    for (const c of tells) expect(c.r).toBeCloseTo(b.cap, DIGITS);
  });
});
