// CLAUSES OF THE KNIGHT'S LANCE THAT NO TEST OF THE FOLDER HELD. Tests alone: no line of the rules is changed.
// Found by changing knight_lance.ts a line at a time and running every test that names the Lance: each clause
// below stayed green on a wrong line. The plan: game-plan/BALANCE-weapons.md l.193 ("Riding straight means
// moving at 50 percent of riding speed or more with the heading inside 25 deg of the heading when the couch
// began. When a couched thrust fires, the couch clock starts again."), l.203 (`w_lance_lane_width_L`), l.207
// (`w_lance_couch_turn_deg`: "heading change that breaks the couch"), l.208 (`w_lance_couch_min_speed_share`:
// "slower than this breaks the couch"), l.221 ("Attack speed shortens the cooldown, not the couch time; Area
// scales jab and couched lane length and width, not Sunderlance's 12.0 L line"), l.125 ("Jab: a straight lane
// on the facing, hit from 0.10 to 0.22 s"); game-plan/SOUND.md l.278 (the beat `couched`: "The knight has ridden
// straight long enough: the next thrust will be a Couched Thrust").
// l.204 ("a jab hits the first foe in its lane and one more behind it"), l.209 ("Sunderlance's line past 4.5 L
// from the knight deals this share of couched damage"), l.210 ("where the line leaves the view, or 12.0 L").
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost). The
// tests of Sunderlance's line read the edge from the view the bed shows and say their premise (the edge is past
// the line on the view's diagonal); no other test reads the view. Every loop is a count of ticks.
// No number of the game is typed: every time, share and length is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Enemy, Fixture } from '../../../src/sim/contract/index';
import { checkRows, forward, ridden, rideStraight, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import { builtMost } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'knight_lance';
const rows = checkRows(ID);

const HALF_TURN = Math.PI;
/** Degrees in a half turn: a change of unit, no number of the game. */
const DEG_IN_HALF_TURN = 180;
/** The couch's turn limit in the unit of a heading. */
const limit = (settingNumber('w_lance_couch_turn_deg') * HALF_TURN) / DEG_IN_HALF_TURN;
const minShare = settingNumber('w_lance_couch_min_speed_share');

/** The test's own nudge either side of a limit, a share of the limit. No number of the game. */
const HAIR = 1 / 16;
/** A swing of the heading as a share of the turn limit: one is inside the limit, two of them are past it. The test's own. */
const SWING = 2 / 3;
/** The ticks ridden before a ride changes. The test's own count. */
const LEG = 2;
/** The cooldowns a ride is watched for. The test's own count. */
const WATCH = 4;

/** The headings a couch begins on, each a share of a full turn in the state's own axes: one far from the seam of a heading (the half turn, where it leaps from one sign to the other) and one on it. */
const BASES: { name: string; turn: number }[] = [
  { name: 'far from the seam of the heading', turn: 1 / 8 },
  { name: 'on the seam of the heading (the half turn)', turn: 1 / 2 },
];
const SIDES: { name: string; sign: 1 | -1 }[] = [
  { name: 'to one side', sign: 1 },
  { name: 'to the other side', sign: -1 },
];

interface Told { beat: string; at: number }
interface Step { speed: number; heading: number }

/** One tick of the knight's ride: `speed` of his riding speed (the build's mount speed) along `heading`, the view with him. */
function rode(fx: Fixture, step: Step): void {
  const r = fx.state.rider;
  const far = fx.state.build.derived.mountSpeed * stepSeconds() * step.speed;
  const way = { x: Math.cos(step.heading), y: Math.sin(step.heading) };
  r.prev = { ...r.pos };
  if (far > 0) ridden(fx, way.x, way.y);
  r.pos.x += far * way.x;
  r.pos.y += far * way.y;
  fx.state.view.x += far * way.x;
  fx.state.view.y += far * way.y;
}

/** Rides `ticks` ticks, tick `i` (from 0) as `each(i)` says: every beat of the Lance, with the ticks since the ride began. */
function watch(fx: WeaponFixture, ticks: number, each: (i: number) => Step): Told[] {
  const told: Told[] = [];
  fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) {
    const step = each(i);
    run(fx, 1, () => rode(fx, step));
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired') told.push({ beat: e.beat, at: i });
  }
  return told;
}

const at = (told: Told[], beat: string): number[] => told.filter((b) => b.beat === beat).map((b) => b.at);
const cooldownOf = (r: CheckRow): number => rowSetting('w_lance_cooldown_s', r);
const couchOf = (r: CheckRow): number => rowSetting('w_lance_couch_s', r);
const headingOf = (turn: number): number => turn * 2 * HALF_TURN;

describe('the premise of these tests: the data and the test\'s own counts agree', () => {
  it('the turn limit is under a quarter turn, so a swing and two swings of these tests are each one heading', () => {
    expect(limit).toBeGreaterThan(0);
    expect(2 * SWING * limit).toBeLessThan(HALF_TURN / 2);
    expect(SWING).toBeLessThan(1 - HAIR);
    expect(2 * SWING).toBeGreaterThan(1 + HAIR);
  });
  it('the speed share is a share: a hair over it is still no more than riding speed', () => {
    expect(minShare).toBeGreaterThan(0);
    expect(minShare * (1 + HAIR)).toBeLessThanOrEqual(1);
  });
  for (const r of rows) {
    it(`${r.label}: the couch time is longer than the legs of these rides and no longer than the cooldown, so the second attack of a straight ride is couched`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      expect(fx.ctx.ticks(couchOf(r))).toBeGreaterThan(2 * LEG + 1);
      expect(fx.ctx.ticks(couchOf(r))).toBeLessThanOrEqual(fx.ctx.ticks(cooldownOf(r)));
    });
  }
});

for (const r of rows) {
  describe(`the couch clock of the Knight's Lance, ${r.label} (BALANCE-weapons.md l.193)`, () => {
    const bed = () => weaponFixture(ID, r.rank, r.form);
    const couch = (fx: WeaponFixture) => fx.ctx.ticks(couchOf(r));
    const whole = (fx: WeaponFixture) => fx.ctx.ticks(cooldownOf(r)) * WATCH;
    const straight: Step = { speed: 1, heading: headingOf(BASES[0]!.turn) };

    it('the beat `couched` is said once, on the tick the straight ride is the row\'s couch time old, not a tick sooner or later', () => {
      const fx = bed();
      const told = watch(fx, whole(fx), () => straight);
      const thrusts = at(told, 'couchedThrust');
      expect(thrusts.length).toBeGreaterThan(0);
      expect(at(told, 'couched').filter((t) => t <= thrusts[0]!)).toEqual([couch(fx)]);
    });

    it('when a couched thrust fires the couch clock starts again: `couched` is said anew the couch time after each couched thrust, and at no other tick', () => {
      const fx = bed();
      const ticks = whole(fx);
      const told = watch(fx, ticks, () => straight);
      const thrusts = at(told, 'couchedThrust');
      expect(thrusts.length).toBeGreaterThan(1);
      expect(at(told, 'couched')).toEqual([couch(fx), ...thrusts.map((t) => t + couch(fx)).filter((t) => t < ticks)]);
    });

    it('Attack speed shortens the cooldown, not the couch time (l.221): with the most Attack speed a build holds the attacks come sooner and `couched` on the same tick', () => {
      const fx = builtMost(ID, r, 'speed');
      const rate = fx.state.build.derived.attackRateMult;
      expect(rate).toBeGreaterThan(1);
      const period = fx.ctx.ticks(Math.max(settingNumber('cooldown_min_s'), cooldownOf(r) / rate));
      expect(period).toBeLessThan(fx.ctx.ticks(cooldownOf(r)));
      const told = watch(fx, whole(fx), () => straight);
      const starts = told.filter((b) => b.beat === 'fire' || b.beat === 'couchedThrust').map((b) => b.at);
      expect(starts.length).toBeGreaterThan(1);
      expect(starts[1]! - starts[0]!).toBe(period);
      expect(at(told, 'couched')[0]).toBe(couch(fx));
    });

    for (const base of BASES) {
      for (const side of SIDES) {
        const a = headingOf(base.turn);
        const swung = (swings: number): Step => ({ speed: 1, heading: a + side.sign * swings * limit });

        it(`a couch begun ${base.name}, the heading swung ${side.name} to a hair inside the turn limit: the couch stands, \`couched\` comes the couch time after the ride began`, () => {
          const fx = bed();
          const told = watch(fx, whole(fx), (i) => (i < LEG ? swung(0) : swung(1 - HAIR)));
          expect(at(told, 'couched')[0]).toBe(couch(fx));
        });

        it(`a couch begun ${base.name}, the heading swung ${side.name} to a hair past the turn limit: the couch breaks and begins anew on that tick`, () => {
          const fx = bed();
          const told = watch(fx, whole(fx), (i) => (i < LEG ? swung(0) : swung(1 + HAIR)));
          expect(at(told, 'couched')[0]).toBe(LEG + couch(fx));
        });

        it(`a couch begun ${base.name}, the heading swung ${side.name} twice, each swing inside the limit and the two past it: the limit is from the heading when the couch began, not from the last tick's`, () => {
          const fx = bed();
          const told = watch(fx, whole(fx), (i) => (i < LEG ? swung(0) : i < 2 * LEG ? swung(SWING) : swung(2 * SWING)));
          expect(at(told, 'couched')[0]).toBe(2 * LEG + couch(fx));
        });

        it(`a couch begun ${base.name}, swung ${side.name} inside the limit before a couched thrust and as far again after it: the clock that starts again takes the heading of its own start`, () => {
          const fx = bed();
          const first = fx.ctx.ticks(cooldownOf(r));
          const ticks = whole(fx);
          const told = watch(fx, ticks, (i) => (i < LEG ? swung(0) : i < first + LEG ? swung(SWING) : swung(2 * SWING)));
          expect(at(told, 'couchedThrust')[0]).toBe(first);
          expect(at(told, 'couched').slice(0, 2)).toEqual([couch(fx), first + couch(fx)]);
        });
      }
    }

    it('riding a hair over the speed share of riding speed is riding straight: `couched` comes the couch time after the ride began', () => {
      const fx = bed();
      const told = watch(fx, whole(fx), () => ({ ...straight, speed: minShare * (1 + HAIR) }));
      expect(at(told, 'couched')[0]).toBe(couch(fx));
    });

    it('riding a hair under the speed share never couches: every attack is a jab, said `fire`', () => {
      const fx = bed();
      const told = watch(fx, whole(fx), () => ({ ...straight, speed: minShare * (1 - HAIR) }));
      expect(at(told, 'couched')).toEqual([]);
      expect(at(told, 'couchedThrust')).toEqual([]);
      expect(at(told, 'fire').length).toBe(WATCH);
    });

    it('one tick slower than the speed share breaks the couch: it begins anew on the next tick ridden at speed', () => {
      const fx = bed();
      const told = watch(fx, whole(fx), (i) => (i === LEG ? { ...straight, speed: minShare * (1 - HAIR) } : straight));
      expect(at(told, 'couched')[0]).toBe(LEG + 1 + couch(fx));
    });
  });
}

describe('the times of a jab (BALANCE-weapons.md l.125: "hit from 0.10 to 0.22 s")', () => {
  for (const r of rows) {
    /** A standing knight's first jab starts on the bed's first tick; a body is laid in its lane after `after` ticks. The ticks of its hits, counted from the jab's start. */
    const hitsOn = (after: number): { ticks: number[]; next: number } => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const next = fx.ctx.ticks(cooldownOf(r));
      const from = fx.state.clock.tick;
      run(fx, after);
      const way = forward(fx);
      const reach = rowSetting('w_lance_jab_length_L', r) / 2;
      still(fx, way.x * reach, way.y * reach);
      run(fx, next - after);
      return { ticks: fx.hits.map((h) => h.tick - from), next };
    };
    const ticksOf = (seconds: number): number => weaponFixture(ID, r.rank, r.form).ctx.ticks(seconds);

    it(`${r.label}: a body that comes into the lane on the last tick of the hit span is hit on that tick`, () => {
      const last = ticksOf(proseNumber('w_lance_jab_hit_to_s')) - 1;
      expect(last).toBeGreaterThanOrEqual(ticksOf(proseNumber('w_lance_jab_hit_from_s')));
      expect(hitsOn(last).ticks).toEqual([last]);
    });

    it(`${r.label}: a body that comes into the lane on the tick after the hit span is not hit by that jab`, () => {
      const after = ticksOf(proseNumber('w_lance_jab_hit_to_s'));
      const seen = hitsOn(after);
      expect(after).toBeLessThan(seen.next);
      expect(seen.ticks).toEqual([]);
    });
  }
});

describe('the Lance\'s times are never scaled by the data as it stands (weapon_anim_scale_rule, BALANCE-weapons.md l.76)', () => {
  for (const r of rows) {
    it(`${r.label}: with the most Attack speed a build holds, the period is no shorter than the end of a jab or of a couched thrust; if this goes red a test of the scale is owed`, () => {
      const fx = builtMost(ID, r, 'speed');
      const period = Math.max(settingNumber('cooldown_min_s'), cooldownOf(r) / fx.state.build.derived.attackRateMult);
      expect(period).toBeGreaterThanOrEqual(settingNumber('w_lance_anim_s'));
      expect(period).toBeGreaterThanOrEqual(proseNumber('w_lance_couched_end_s'));
    });
  }
});

// ---------------------------------------------------------------------------------------------------
// The lanes: what Area scales and what it does not, the far share, the order of a jab's foes.

const halfWidth = settingNumber('w_lance_lane_width_L') / 2;

/** A still body of no size at a place round the knight: `ahead` along his way and `beside` to its side, in L. */
function body(fx: WeaponFixture, ahead: number, beside: number, form: Enemy['form'] = 'regular'): Enemy {
  const way = forward(fx);
  return still(fx, way.x * ahead - way.y * beside, way.y * ahead + way.x * beside, form);
}

/** An attack of the Lance that is a lane: its length and damage by the row, and the ride that makes it. */
interface Kind {
  name: string;
  length: (r: CheckRow) => number;
  damage: (r: CheckRow) => number;
  /** The ride: none (he stands: every attack is a jab) or straight (the second attack is couched). */
  each?: (fx: Fixture) => void;
  /** The attacks watched: the test's own count. */
  attacks: number;
}
const JAB: Kind = { name: 'the jab', length: (r) => rowSetting('w_lance_jab_length_L', r), damage: (r) => rowSetting('w_lance_jab_damage', r), attacks: 1 };
const COUCHED: Kind = { name: 'the couched thrust', length: (r) => rowSetting('w_lance_couch_length_L', r), damage: (r) => rowSetting('w_lance_couch_damage', r), each: rideStraight, attacks: 2 };
/** The lanes of a row that Area scales (l.221): the jab of every row; the couched lane of every row but Sunderlance's, whose line it does not. */
const scaledKinds = (r: CheckRow): Kind[] => (r.form === 'evolved' ? [JAB] : [JAB, COUCHED]);

/** The amounts of the hits a body at that place takes in the kind's attacks. */
function amounts(fx: WeaponFixture, r: CheckRow, kind: Kind, ahead: number, beside: number, form: Enemy['form'] = 'regular'): number[] {
  const foe = body(fx, ahead, beside, form);
  run(fx, fx.ctx.ticks(cooldownOf(r)) * kind.attacks, kind.each);
  return fx.hits.filter((h) => h.enemyId === foe.id).map((h) => h.amount);
}
/** How often such a body takes the kind's own damage, whole. */
const taken = (fx: WeaponFixture, r: CheckRow, kind: Kind, ahead: number, beside: number): number =>
  amounts(fx, r, kind, ahead, beside).filter((a) => a === kind.damage(r)).length;

const plain = (r: CheckRow): WeaponFixture => weaponFixture(ID, r.rank, r.form);
const wide = (r: CheckRow): WeaponFixture => builtMost(ID, r, 'area');
const areaOf = (r: CheckRow): number => wide(r).state.build.derived.areaMult;

describe('the premise of the lanes\' tests', () => {
  for (const r of rows) {
    it(`${r.label}: a jab and a couched thrust are told apart by their damage, and the most Area a build holds is more than a hair over none`, () => {
      expect(JAB.damage(r)).not.toBe(COUCHED.damage(r));
      expect(areaOf(r) * (1 - HAIR)).toBeGreaterThan(1);
      expect(plain(r).state.build.derived.areaMult).toBe(1);
    });
    for (const kind of scaledKinds(r)) {
      it(`${r.label}, ${kind.name}: a body in the middle of the lane takes its damage (the bed is not empty)`, () => {
        expect(taken(plain(r), r, kind, kind.length(r) / 2, 0)).toBeGreaterThan(0);
      });
    }
  }
});

describe('Area scales the jab lane and the couched lane, length and width (BALANCE-weapons.md l.221)', () => {
  for (const r of rows) {
    for (const kind of scaledKinds(r)) {
      for (const side of SIDES) {
        it(`${r.label}, ${kind.name}, the width, ${side.name}: with the most Area a body a hair inside the scaled half width is hit, a hair outside it is not, and with no Area the first is not`, () => {
          const half = halfWidth * areaOf(r);
          const ahead = kind.length(r) / 2;
          expect(taken(wide(r), r, kind, ahead, side.sign * half * (1 - HAIR))).toBeGreaterThan(0);
          expect(taken(wide(r), r, kind, ahead, side.sign * half * (1 + HAIR))).toBe(0);
          expect(taken(plain(r), r, kind, ahead, side.sign * half * (1 - HAIR))).toBe(0);
        });
      }

      it(`${r.label}, ${kind.name}, the length: with the most Area a body a hair inside the scaled length is hit, one past it by more than the lane's half width is not, and with no Area the first is not`, () => {
        const long = kind.length(r) * areaOf(r);
        // The first body lies past the unscaled lane's end by more than its half width: no shape of that end reaches it.
        expect(long * (1 - HAIR)).toBeGreaterThan(kind.length(r) + halfWidth);
        expect(taken(wide(r), r, kind, long * (1 - HAIR), 0)).toBeGreaterThan(0);
        expect(taken(wide(r), r, kind, long + halfWidth * areaOf(r) * (1 + HAIR), 0)).toBe(0);
        expect(taken(plain(r), r, kind, long * (1 - HAIR), 0)).toBe(0);
      });
    }
  }
});

describe('a jab takes the nearest foes of its lane (BALANCE-weapons.md l.204: "the first foe in its lane and one more behind it")', () => {
  for (const r of rows) {
    it(`${r.label}: with the foes laid farthest first, the jab hits the nearest and w_lance_jab_pierce more, nearest first, and not the farthest`, () => {
      const fx = plain(r);
      const most = 1 + settingNumber('w_lance_jab_pierce');
      const count = most + 1;
      const laid: Enemy[] = [];
      for (let i = count; i >= 1; i--) laid.push(body(fx, (i * JAB.length(r)) / (count + 1), 0));
      run(fx, fx.ctx.ticks(cooldownOf(r)));
      const nearestFirst = [...laid].reverse().map((e) => e.id);
      expect(fx.hits.map((h) => h.enemyId)).toEqual(nearestFirst.slice(0, most));
    });
  }
});

describe('Sunderlance (BALANCE-weapons.md l.209, l.210, l.221): the line, and the far share', () => {
  const r = rows.find((x) => x.form === 'evolved')!;
  const line = COUCHED.length(r);
  const near = proseNumber('w_lance_far_past_L_evolved');
  const farShare = settingNumber('w_lance_far_share_evolved');
  const BUILDS: { name: string; bed: () => WeaponFixture }[] = [
    { name: 'a build with no Area', bed: () => plain(r) },
    { name: 'the most Area a build holds', bed: () => wide(r) },
  ];

  /** How far from the knight the view's edge lies along his way, on the view the bed shows. */
  function edgeAhead(fx: WeaponFixture): number {
    const v = fx.state.view;
    const p = fx.state.rider.pos;
    const way = forward(fx);
    const along = (d: number, mid: number, size: number, from: number) => (d > 0 ? (mid + size / 2 - from) / d : d < 0 ? (mid - size / 2 - from) / d : Infinity);
    return Math.min(along(way.x, v.x, v.w, p.x), along(way.y, v.y, v.h, p.y));
  }

  /** The knight rides straight along the view's diagonal for two attacks: the longest lane seen, and how far from him each burst's middle lay on its tick. */
  function diagonal(fx: WeaponFixture): { edge: number; longest: number; bursts: number[] } {
    const v = fx.state.view;
    const across = Math.hypot(v.w, v.h);
    ridden(fx, v.w / across, v.h / across);
    const edge = edgeAhead(fx);
    let longest = 0;
    const bursts: number[] = [];
    const ticks = fx.ctx.ticks(cooldownOf(r)) * COUCHED.attacks;
    for (let i = 0; i < ticks; i++) {
      run(fx, 1, rideStraight);
      const p = fx.state.rider.pos;
      for (const s of fx.state.shapes) {
        if (s.shape.kind === 'capsule') longest = Math.max(longest, Math.hypot(s.shape.x1 - s.shape.x0, s.shape.y1 - s.shape.y0));
        if (s.shape.kind === 'circle') bursts.push(Math.hypot(s.shape.x - p.x, s.shape.y - p.y));
      }
    }
    return { edge, longest, bursts };
  }

  for (const build of BUILDS) {
    it(`${build.name}: ridden along the view's diagonal, where the edge is past the line's length, the line is its own length long and no longer`, () => {
      const seen = diagonal(build.bed());
      expect(seen.edge).toBeGreaterThan(line);
      expect(seen.longest).toBeCloseTo(line);
    });

    it(`${build.name}: ridden along the view's diagonal, the burst sits at the line's own length from the knight`, () => {
      const seen = diagonal(build.bed());
      expect(seen.edge).toBeGreaterThan(line);
      expect(seen.bursts.length).toBeGreaterThan(0);
      for (const far of seen.bursts) expect(far).toBeCloseTo(line);
    });
  }

  it('the most Area a build holds: the far share still counts from the row\'s own length from the knight, so a body a hair past it takes the far share', () => {
    const fx = wide(r);
    const mult = fx.state.build.derived.areaMult;
    const ahead = near * (1 + HAIR);
    // The body lies inside what Area would make of that length, and clear of the burst at the line's end.
    expect(ahead).toBeLessThan(near * mult);
    expect(Math.min(line, edgeAhead(fx)) - ahead).toBeGreaterThan(rowSetting('w_lance_burst_radius_L', r) * mult);
    expect(farShare).toBeLessThan(1);
    const got = amounts(fx, r, COUCHED, ahead, 0);
    expect(got).toContain(COUCHED.damage(r) * farShare);
    expect(got).not.toContain(COUCHED.damage(r));
  });

  for (const row of rows.filter((x) => x.form !== 'evolved')) {
    it(`${row.label}, the most Area a build holds: the far share is Sunderlance's alone, a body past that length in the scaled couched lane takes the whole couched damage`, () => {
      const fx = wide(row);
      const ahead = near * (1 + HAIR);
      expect(ahead).toBeLessThan(COUCHED.length(row) * fx.state.build.derived.areaMult);
      const got = amounts(fx, row, COUCHED, ahead, 0);
      expect(got).toContain(COUCHED.damage(row));
      expect(got).not.toContain(COUCHED.damage(row) * farShare);
    });
  }
});

// ---------------------------------------------------------------------------------------------------
// TWO GAPS OF THE PLAN, RULED BY THE LEAD (his mail of Dec 9, 2026, 3:31 AM MT), each held here by its clause.
// GAP 1, "AREA ON SUNDERLANCE, RULED: AS BUILT STANDS: Area scales the WIDTH of Sunderlance's line and the
// RADIUS of its burst; it never scales the 12.0 L." His reading (BALANCE-weapons.md l.204, l.210, l.219,
// l.221): "the words not Sunderlance's 12.0 L line except the figure they name, the line's length, which ends
// where the line leaves the view (l.210); the width is the one width of the jab lane and the couched lane
// (l.204), which Area scales, and a lance does not lose by evolving what its ranks had; the burst is an area of
// the weapon and the plan names no exception for it. A PICK OF THE LEAD'S on a gap of the plan; to undo, one
// line each." (The 12.0 L under Area is held above: Sunderlance's line on the view's diagonal.)
// GAP 2, "THE BURST CARRIES NO SMITE: YOUR PICK STANDS." His reading: "l.216 and l.221 name Smite on couched
// hits from rank 3; l.219 gives the burst its own damage, half the couched; no Smite is named for it."
describe('Sunderlance, the lead\'s rulings of Dec 9, 2026, 3:31 AM MT on two gaps of the plan', () => {
  const r = rows.find((x) => x.form === 'evolved')!;
  const line = COUCHED.length(r);
  const near = proseNumber('w_lance_far_past_L_evolved');
  const radius = rowSetting('w_lance_burst_radius_L', r);
  const burst = COUCHED.damage(r) * rowSetting('w_lance_burst_share', r);

  /** How far from the knight Sunderlance's line ends on this bed, ridden the way a run starts: its length, or the view's edge where that is nearer (l.210). */
  function lineEnd(fx: WeaponFixture): number {
    const v = fx.state.view;
    const p = fx.state.rider.pos;
    const way = forward(fx);
    const along = (d: number, mid: number, size: number, from: number) => (d > 0 ? (mid + size / 2 - from) / d : d < 0 ? (mid - size / 2 - from) / d : Infinity);
    return Math.min(line, along(way.x, v.x, v.w, p.x), along(way.y, v.y, v.h, p.y));
  }

  for (const side of SIDES) {
    it(`GAP 1, the width of the line, ${side.name}: with the most Area a body a hair inside the scaled half width takes the couched damage, a hair outside it none, and with no Area the first none`, () => {
      const half = halfWidth * areaOf(r);
      // Nearer than the far share's line, so a hit of the lane is the whole couched damage.
      const ahead = near / 2;
      expect(taken(wide(r), r, COUCHED, ahead, side.sign * half * (1 - HAIR))).toBeGreaterThan(0);
      expect(taken(wide(r), r, COUCHED, ahead, side.sign * half * (1 + HAIR))).toBe(0);
      expect(taken(plain(r), r, COUCHED, ahead, side.sign * half * (1 - HAIR))).toBe(0);
    });

    it(`GAP 1, the radius of the burst, ${side.name}: with the most Area a body beside the line's end a hair inside the scaled radius takes the burst, a hair outside it none, and with no Area the first none`, () => {
      const mult = areaOf(r);
      const reach = radius * mult;
      // Beside the end and clear of the lane, so the one hit it can take is the burst's.
      expect(reach * (1 - HAIR)).toBeGreaterThan(halfWidth * mult);
      expect(reach * (1 - HAIR)).toBeGreaterThan(radius);
      expect(amounts(wide(r), r, COUCHED, lineEnd(wide(r)), side.sign * reach * (1 - HAIR))).toEqual([burst]);
      expect(amounts(wide(r), r, COUCHED, lineEnd(wide(r)), side.sign * reach * (1 + HAIR))).toEqual([]);
      expect(amounts(plain(r), r, COUCHED, lineEnd(plain(r)), side.sign * reach * (1 - HAIR))).toEqual([]);
    });
  }

  it('GAP 2: a big body in the lane takes Smite on the couched hit; a big body in the burst alone takes the burst\'s share of the couched damage and no Smite', () => {
    const smite = settingNumber('status_smite_bonus');
    expect(smite).toBeGreaterThan(0);
    expect(Boolean(rowSetting('w_lance_couch_smite', r))).toBe(true);
    // In the lane, nearer than the far share's line: the couched hit with Smite (the bed's premise).
    const inLane = amounts(plain(r), r, COUCHED, near / 2, 0, 'elite');
    expect(inLane.at(-1)).toBeCloseTo(COUCHED.damage(r) * (1 + smite));
    // Beside the line's end, clear of the lane and inside the burst.
    const beside = radius * (1 - HAIR);
    expect(beside).toBeGreaterThan(halfWidth);
    expect(amounts(plain(r), r, COUCHED, lineEnd(plain(r)), beside, 'elite')).toEqual([burst]);
  });
});
