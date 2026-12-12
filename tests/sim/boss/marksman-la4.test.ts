// Sun-Mirror Flank, the signature of the Jackal Sun-Archer (game-plan/boss-cards/LA4-scorched-wastes.md
// l.69 to l.75): one describe a line of its card, Sees, Happens, Can do, Never and the stronger form. Every
// expected number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Archer's loop
// run through the role's maker itself (`marksman(frame, [sunMirrorFlank()])`: alone, not the list of
// roles.ts), to prove the third shot is bent, flies, and is broken by a rider on his shaded side.
import { describe, expect, it, vi } from 'vitest';
import { solidsOf } from '../../../src/sim/contract/index';
import type { Hazard, Vec } from '../../../src/sim/contract/index';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { Bolt, MarksmanKit, MarksmanVolley } from '../../../src/sim/boss/marksman';
import { SUN_MIRROR_FLANK, SUN_MIRROR_FLANK_KEY, mirrorOwn, sunMirrorFlank } from '../../../src/sim/boss/marksman-la4';
import type { Mirror } from '../../../src/sim/boss/marksman-la4';
import { tellSeconds } from '../../../src/sim/boss/role';
import { NEAR, at, events, hazardById, phaseLog, rideTo, roleFixture, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { momentOf, moments, radians } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT, by J2's mail of 4:35 AM MT: no test
 * file stands on vitest's own 5,000). These tests ride the role's fixture, not the real loop, and read no
 * carried file; a loaded whole run has made such files many times slower. No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });

type F = RoleFixture<MarksmanKit>;
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
/** The Wastes. */
const LAND = sunMirrorFlank().land;

/** The Archer: the Marksman's role with the Wastes' signature; `plain` is the role with none, on the same ground. */
function archer(strong = false) {
  const sign = sunMirrorFlank();
  const f: F = roleFixture((frame) => marksman(frame, [sign]), 'Marksman', strong, LAND);
  const seams = sign.seams;
  return {
    f,
    sign,
    lines: (attack: MarksmanVolley, nth: number, kit: Bolt[]) => seams.lines!(f.state, f.ctx, f.fight, f.body, attack, nth, kit),
    staggers: () => seams.staggers!(f.state, f.ctx, f.fight, f.body),
    begin: () => seams.begin!(f.state, f.ctx, f.fight, f.body),
    tick: () => seams.tick!(f.state, f.ctx, f.fight, f.body),
  };
}
const plain = (strong = false): F => roleFixture((frame) => marksman(frame, []), 'Marksman', strong, LAND);

const own = (f: F) => marksmanOwn(f.fight);
const mine = (f: F) => mirrorOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const width = (f: F) => n(f, 'sunarcher.mirror_width_L');
const thick = (f: F) => n(f, 'sunarcher.mirror_thick_L');
/** The Burst's last line: the card's third shot. */
const third = (f: F) => f.kit.burst.count - 1;
/** How far to either side of the ring's middle a mirror stands: the card's, or as far as the wall's clear lets it. */
const offset = (f: F) => Math.min(n(f, 'sunarcher.mirror_offset_L'), f.fight.ring!.r - n(f, 'sunarcher.mirror_wall_clear_L') - width(f) / 2);
/** The way a mirror's gold face looks, by the card: straight at the middle, turned the card's angle toward the greater y. */
const looks = (f: F, side: number): Vec => {
  const a = radians(n(f, 'sunarcher.mirror_angle_deg'));
  return { x: -side * Math.cos(a), y: Math.sin(a) };
};
/** The middle of a mirror's gold face, by the card. */
const faceOf = (f: F, side: number): Vec => {
  const l = looks(f, side);
  return { x: middle(f).x + side * offset(f) + (l.x * thick(f)) / 2, y: middle(f).y + (l.y * thick(f)) / 2 };
};
/** The barriers that stand for a mirror on this tick. */
const standingFor = (f: F, m: Mirror) =>
  solidsOf(f.state).filter((s) => s.class === 'barrier' && 'until' in s && (s as { until: number }).until > f.state.clock.tick && s.shape.kind === 'capsule' && s.shape.x === m.x && s.shape.y === m.y);
/** The barriers that stand, in the field's order. */
const barriers = (f: F) => f.state.field.barriers ?? [];
/** The signature's own tells, as it said them. */
const charges = (f: F) => events(f, 'attackBeat').filter((e) => e.type === 'attackBeat' && e.attack === SUN_MIRROR_FLANK);
/** The moment the data keys to the Archer whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
const MISFIRE = /the rider reaches the shaded flank before the 0\.9 s tell ends/;
const misfires = (f: F) => moments(f as unknown as BossFixture, momentOf(f as unknown as BossFixture, MISFIRE)).map((e) => e.tick);

/** Set the scene: the Archer stands at a place and the rider at another. */
function stage(f: F, body: Vec, rider: Vec): void {
  f.body.pos = { ...body };
  f.body.prev = { ...body };
  rideTo(f, rider);
}
/** A line from a place inside the ring along an aim to the ring's wall. */
function toWall(f: F, from: Vec, aim: number): Bolt {
  const ring = f.fight.ring!;
  const ox = from.x - ring.x;
  const oy = from.y - ring.y;
  const b = ox * Math.cos(aim) + oy * Math.sin(aim);
  const reach = -b + Math.sqrt(b * b - (ox * ox + oy * oy - ring.r * ring.r));
  const end = at(from, aim, reach);
  return { x0: from.x, y0: from.y, x1: end.x, y1: end.y };
}
/** The kit's own line of a shot: from the edge of his body toward a place, to the wall. */
const kitLine = (f: F, toward: Vec): Bolt => {
  const aim = bearing(f.body.pos, toward);
  return toWall(f, at(f.body.pos, aim, f.body.hurtRadius), aim);
};
/** The bent shot by the card, the test's own sum: bow to the face's middle, and the face to the wall on the mirrored way. */
function bentBy(f: F, from: Vec, side: number): Bolt[] {
  const face = faceOf(f, side);
  const l = looks(f, side);
  const aim = bearing(from, face);
  const start = at(from, aim, f.body.hurtRadius);
  const u = { x: Math.cos(aim), y: Math.sin(aim) };
  const into = u.x * l.x + u.y * l.y;
  const out = Math.atan2(u.y - 2 * into * l.y, u.x - 2 * into * l.x);
  return [{ x0: start.x, y0: start.y, x1: face.x, y1: face.y }, toWall(f, face, out)];
}
function expectLines(got: Bolt[], want: Bolt[]): void {
  expect(got).toHaveLength(want.length);
  got.forEach((g, k) => {
    for (const key of ['x0', 'y0', 'x1', 'y1'] as const) expect(g[key], `line ${k} ${key}`).toBeCloseTo(want[k]![key], 9);
  });
}
/** A place below the middle (the greater y), toward a side: the face of that side's mirror looks at it, and is the nearer. */
const below = (f: F, side: number): Vec => ({ x: middle(f).x + (side * offset(f)) / 2, y: middle(f).y + offset(f) });
/** A place above the middle on its own line, a mirror's thickness beyond the line of both mirrors' backs. */
const above = (f: F): Vec => ({ x: middle(f).x, y: middle(f).y - offset(f) / Math.tan(radians(n(f, 'sunarcher.mirror_angle_deg'))) - thick(f) });
/** The rider far from the Archer, beyond the flank's range and on the side of the face he sights. */
const parked = (f: F, body: Vec): Vec => at(body, bearing(body, middle(f)), n(f, 'marksman.keep_L'));

/**
 * The Archer staged below the middle, run to the tick his Burst's third shot has locked: where he stood at
 * that lock, the tick, and the two halves as the role holds them.
 */
function sighted(side = -1, strong = false) {
  const a = archer(strong);
  const f = a.f;
  const where = below(f, side);
  stage(f, where, parked(f, where));
  let stood = { ...f.body.pos };
  until(f, () => {
    if (own(f).attack === 'burst' && own(f).burst.shown >= f.kit.burst.count) return true;
    stood = { ...f.body.pos };
    rideTo(f, parked(f, f.body.pos));
    return false;
  }, 'the Burst\'s third shot');
  const halves = own(f).shots.filter((s) => s.attack === 'burst' && s.nth >= third(f));
  return { a, f, stood, locked: f.state.clock.tick, halves, side };
}
/** A place on his shaded side: behind him as he looks at the face, so far from his middle. */
const shaded = (f: F, away: number, turn = 0): Vec => at(f.body.pos, bearing(f.body.pos, { x: mine(f).sight!.fx, y: mine(f).sight!.fy }) + Math.PI + turn, away);

describe('Sun-Mirror Flank: its place', () => {
  it('is the Marksman\'s signature of land 4, under its own key and the card\'s name, and lays its state at the fight\'s start', () => {
    const a = archer();
    expect(a.sign).toMatchObject({ role: 'Marksman', name: 'Sun-Mirror Flank', key: SUN_MIRROR_FLANK_KEY });
    expect(SUN_MIRROR_FLANK).toBe(a.sign.name);
    expect(mine(a.f)).toMatchObject({ offered: -1, sight: null, broken: 0 });
    expect(JSON.parse(JSON.stringify(a.f.fight.own[SUN_MIRROR_FLANK_KEY]))).toEqual(a.f.fight.own[SUN_MIRROR_FLANK_KEY]);
  });
});

describe('Sun-Mirror Flank, Sees (l.70): the two mirrors', () => {
  it('two mirrors stand sunarcher.mirror_offset_L left and right of the ring\'s middle, each a solid sunarcher.mirror_width_L wide and sunarcher.mirror_thick_L thick, its gold face turned sunarcher.mirror_angle_deg inward', () => {
    const a = archer();
    const f = a.f;
    const mirrors = mine(f).mirrors;
    expect(mirrors).toHaveLength(2);
    [-1, 1].forEach((side, k) => {
      const m = mirrors[k]!;
      expect(m.x).toBeCloseTo(middle(f).x + side * n(f, 'sunarcher.mirror_offset_L'), 9);
      expect(m.y).toBeCloseTo(middle(f).y, 9);
      expect(m.nx).toBeCloseTo(looks(f, side).x, 9);
      expect(m.ny).toBeCloseTo(looks(f, side).y, 9);
      // Inward: the face looks toward the middle's side.
      expect(m.nx * side).toBeLessThan(0);
      const solids = standingFor(f, m);
      expect(solids).toHaveLength(1);
      const solid = solids[0]!;
      expect(solid).toMatchObject({ id: m.solid, class: 'barrier', owner: 'boss', ownerId: f.body.id, passUntilClear: true });
      const shape = solid.shape as { kind: 'capsule'; x: number; y: number; hx: number; hy: number; r: number };
      // Its whole length is its width, its depth its thickness, and its length lies across the way its face looks.
      expect(2 * shape.r).toBeCloseTo(thick(f), 9);
      expect(2 * Math.hypot(shape.hx, shape.hy) + 2 * shape.r).toBeCloseTo(width(f), 9);
      expect(shape.hx * m.nx + shape.hy * m.ny).toBeCloseTo(0, 9);
      // A mirror stops no shot of its own word and hurts nothing.
      expect('stopsShots' in solid).toBe(false);
    });
    expect(f.state.hazards).toEqual([]);
  });

  it('"so each keeps at least 2.0 L clear of the ring wall": in a ring too small for the card\'s offset each stands as far out as leaves sunarcher.mirror_wall_clear_L beyond its half width, and no farther', () => {
    const a = archer();
    const f = a.f;
    const clear = n(f, 'sunarcher.mirror_wall_clear_L');
    // A ring a hair too small for the card's offset, and one a hair large enough.
    for (const [share, moved] of [[1 - NEAR, true], [1 + NEAR, false]] as const) {
      f.fight.ring!.r = (n(f, 'sunarcher.mirror_offset_L') + width(f) / 2 + clear) * share;
      a.begin();
      mine(f).mirrors.forEach((m) => {
        const out = far(m, middle(f));
        expect(f.fight.ring!.r - out - width(f) / 2, `ring at ${share}`).toBeGreaterThanOrEqual(clear - NEAR * NEAR);
        expect(out < n(f, 'sunarcher.mirror_offset_L'), `ring at ${share}`).toBe(moved);
        expect(out).toBeCloseTo(offset(f), 9);
      });
    }
  });

  it('the mirrors stand through the whole loop, raised once: on every tick each has the one solid it was given at the fight\'s start, at its place, and no other is raised', () => {
    const a = archer();
    const f = a.f;
    const first = mine(f).mirrors.map((m) => m.solid);
    expect(new Set(first).size).toBe(2);
    expect(first.every((id) => id !== undefined)).toBe(true);
    let ticksRun = 0;
    phaseLog(f, () => {
      mine(f).mirrors.forEach((m, k) => {
        expect(standingFor(f, m).map((s) => (s as unknown as { id: number }).id), `tick ${f.state.clock.tick}`).toEqual([first[k]]);
      });
      // Nothing but the two mirrors stands of his making.
      expect(barriers(f).map((b) => b.id), `tick ${f.state.clock.tick}`).toEqual(first);
      ticksRun += 1;
      rideTo(f, parked(f, f.body.pos));
      return own(f).loop > 0;
    });
    // Longer than the land's rest: no span of the kit's ends them.
    expect(ticksRun).toBeGreaterThan(f.ctx.ticks(f.kit.restS));
  });
});

describe('Sun-Mirror Flank: the fight\'s end and a Rise again (marksman.ts, `ended`)', () => {
  it('"When a boss dies, everything it made is cleared at once" (ENEMIES-bosses.md l.161): told of his death the two mirrors are lowered on that tick, no sighting is kept, and nothing of his stands', () => {
    const { f } = sighted();
    expect(barriers(f)).toHaveLength(2);
    expect(mine(f).sight).not.toBeNull();
    f.role.died!(f.state, f.ctx, f.fight, f.body);
    expect(barriers(f)).toEqual([]);
    expect(mine(f).mirrors.map((m) => m.solid)).toEqual([undefined, undefined]);
    expect(mine(f).mirrors.some((m) => 'solid' in m)).toBe(false);
    expect(mine(f).sight).toBeNull();
    for (const m of mine(f).mirrors) expect(standingFor(f, m)).toEqual([]);
  });

  it('a Rise again is not his end: the mirrors stand as they stood, the same two solids, and the sighting is forgotten with the marks the role spent; the flank then earns nothing', () => {
    const { a, f } = sighted();
    const first = mine(f).mirrors.map((m) => m.solid);
    f.role.rest(f.state, f.ctx, f.fight, f.body, f.kit.restS);
    expect(barriers(f).map((b) => b.id)).toEqual(first);
    expect(mine(f).mirrors.map((m) => m.solid)).toEqual(first);
    expect(mine(f).sight).toBeNull();
    rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)) + Math.PI, n(f, 'sunarcher.flank_range_L') / 2));
    expect(a.staggers()).toBeNull();
    expect(misfires(f)).toEqual([]);
    // And they stand on through the loop that follows.
    tick(f);
    mine(f).mirrors.forEach((m, k) => expect(standingFor(f, m).map((s) => (s as unknown as { id: number }).id)).toEqual([first[k]]));
  });

  it('no mirror is raised again after his death, whatever is asked of the signature then', () => {
    const a = archer();
    const f = a.f;
    f.role.died!(f.state, f.ctx, f.fight, f.body);
    a.tick();
    expect(barriers(f)).toEqual([]);
    expect(a.lines('burst', third(f), [kitLine(f, middle(f))])).toBeNull();
  });
});

describe('Sun-Mirror Flank, Sees (l.70): the third shot of the Burst', () => {
  it('the Burst\'s third line is bent on the mirror whose gold face is turned toward him: bow to the middle of the face, then the mirrored way from the face to the ring wall', () => {
    for (const side of [-1, 1]) {
      const a = archer();
      const f = a.f;
      const where = below(f, side);
      stage(f, where, parked(f, where));
      const got = a.lines('burst', third(f), [kitLine(f, f.state.rider.pos)])!;
      expect(got).not.toBeNull();
      expect(got.also ?? []).toEqual([]);
      expect(got.delayS ?? []).toEqual([]);
      expectLines(got.lines, bentBy(f, where, side));
      expect(mine(f).offered).toBe(side < 0 ? 0 : 1);
      const [first, second] = got.lines;
      // The first half leaves the edge of his body and ends where the second begins; the second ends on the wall.
      expect(far({ x: first!.x0, y: first!.y0 }, where)).toBeCloseTo(f.body.hurtRadius, 9);
      expect({ x: first!.x1, y: first!.y1 }).toEqual({ x: second!.x0, y: second!.y0 });
      expect(far({ x: second!.x1, y: second!.y1 }, middle(f))).toBeCloseTo(f.fight.ring!.r, 9);
      // The way out is the way in turned about the way the face looks: as much along the face, as much against it.
      const l = looks(f, side);
      const u = { x: first!.x1 - first!.x0, y: first!.y1 - first!.y0 };
      const v = { x: second!.x1 - second!.x0, y: second!.y1 - second!.y0 };
      const lu = Math.hypot(u.x, u.y);
      const lv = Math.hypot(v.x, v.y);
      expect((v.x * l.x + v.y * l.y) / lv).toBeCloseTo(-(u.x * l.x + u.y * l.y) / lu, 9);
      expect((v.x * -l.y + v.y * l.x) / lv).toBeCloseTo((u.x * -l.y + u.y * l.x) / lu, 9);
    }
  });

  it('only the Burst\'s third line: its first two, the Fan\'s and the Wall\'s are left as the kit\'s', () => {
    const a = archer(true);
    const f = a.f;
    const where = below(f, -1);
    stage(f, where, parked(f, where));
    const line = kitLine(f, f.state.rider.pos);
    for (let nth = 0; nth < third(f); nth++) expect(a.lines('burst', nth, [line])).toBeNull();
    expect(a.lines('fan', third(f), [line])).toBeNull();
    expect(a.lines('wall', third(f), [line])).toBeNull();
    expect(a.lines('fan', 0, [line])).toBeNull();
    // With no line of the kit's to change there is none to bend.
    expect(a.lines('burst', third(f), [])).toBeNull();
    expect(mine(f).offered).toBe(-1);
    expect(a.lines('burst', third(f), [line])).not.toBeNull();
  });

  it('where both gold faces are turned toward him he sights the nearer; where neither is, the third shot is the kit\'s own', () => {
    const a = archer();
    const f = a.f;
    // A hair to either side of the middle's line, below it: both faces look at him, the nearer is that side's.
    for (const side of [-1, 1]) {
      const where = { x: middle(f).x + side * NEAR, y: middle(f).y + offset(f) };
      stage(f, where, parked(f, where));
      for (const s of [-1, 1]) expect((where.x - faceOf(f, s).x) * looks(f, s).x + (where.y - faceOf(f, s).y) * looks(f, s).y).toBeGreaterThan(0);
      expectLines(a.lines('burst', third(f), [kitLine(f, f.state.rider.pos)])!.lines, bentBy(f, where, side));
    }
    // Above the middle, behind both: no gold face is turned toward him.
    const where = above(f);
    expect(far(where, middle(f))).toBeLessThan(f.fight.ring!.r);
    stage(f, where, parked(f, where));
    for (const s of [-1, 1]) expect((where.x - faceOf(f, s).x) * looks(f, s).x + (where.y - faceOf(f, s).y) * looks(f, s).y).toBeLessThan(0);
    expect(a.lines('burst', third(f), [kitLine(f, f.state.rider.pos)])).toBeNull();
    expect(mine(f).offered).toBe(-1);
  });
});

describe('Sun-Mirror Flank, Sees (l.70): a shot that is no line is not bent', () => {
  it('a face no farther from his middle than the bow\'s mouth is not sighted: a hair nearer and he sights the other mirror, a hair farther and he sights it', () => {
    for (const [share, mirror] of [[1 - NEAR, 1], [1 + NEAR, 0]] as const) {
      const a = archer();
      const f = a.f;
      const l = looks(f, -1);
      const face = faceOf(f, -1);
      const where = { x: face.x + l.x * f.body.hurtRadius * share, y: face.y + l.y * f.body.hurtRadius * share };
      stage(f, where, parked(f, where));
      const got = a.lines('burst', third(f), [kitLine(f, f.state.rider.pos)]);
      expect(got, `at ${share} of the mouth's reach`).not.toBeNull();
      expect(mine(f).offered, `at ${share} of the mouth's reach`).toBe(mirror);
    }
  });

  it('a mirrored way that meets a wall of the map at the face is no line: that mirror is not sighted', () => {
    const a = archer();
    const f = a.f;
    const where = below(f, -1);
    stage(f, where, parked(f, where));
    expect(a.lines('burst', third(f), [kitLine(f, f.state.rider.pos)])).not.toBeNull();
    expect(mine(f).offered).toBe(0);
    // The mirrored way from the left face runs toward the greater x: a wall of the map a hair short of the face.
    const bent = bentBy(f, where, -1)[1]!;
    expect(bent.x1).toBeGreaterThan(bent.x0);
    f.state.field.bounds = { x0: null, x1: faceOf(f, -1).x - NEAR, y0: null, y1: null };
    expectLines(a.lines('burst', third(f), [kitLine(f, f.state.rider.pos)])!.lines, bentBy(f, where, 1));
    expect(mine(f).offered).toBe(1);
  });
});

describe('Sun-Mirror Flank, Never (l.73)', () => {
  it('"Never reflects an arrow off a mirror\'s dark back": from every place round the ring a bent shot comes at a gold face from its own side, and where no face is turned toward him there is none', () => {
    const a = archer();
    const f = a.f;
    const ring = f.fight.ring!;
    const steps = f.kit.wall.slots * 2;
    let bentShots = 0;
    let plainShots = 0;
    for (const share of [1 / 3, 2 / 3, 1 - NEAR]) {
      for (let k = 0; k < steps; k++) {
        const where = at(ring, (k / steps) * 2 * Math.PI, (ring.r - f.body.radius) * share);
        stage(f, where, parked(f, where));
        const got = a.lines('burst', third(f), [kitLine(f, f.state.rider.pos)]);
        const turned = [-1, 1].filter((s) => (where.x - faceOf(f, s).x) * looks(f, s).x + (where.y - faceOf(f, s).y) * looks(f, s).y > 0 && far(where, faceOf(f, s)) > f.body.hurtRadius);
        if (!got) {
          plainShots += 1;
          expect(turned, `at ${k} of ${steps}, ${share}`).toEqual([]);
          continue;
        }
        bentShots += 1;
        const side = mine(f).offered === 0 ? -1 : 1;
        expect(turned).toContain(side);
        const first = got.lines[0]!;
        const l = looks(f, side);
        // It ends on the face's middle, and comes in against the way the face looks.
        expect({ x: first.x1, y: first.y1 }).toEqual(faceOf(f, side));
        expect((first.x1 - first.x0) * l.x + (first.y1 - first.y0) * l.y).toBeLessThan(0);
        // And leaves the face on the face's own side.
        const second = got.lines[1]!;
        expect((second.x1 - second.x0) * l.x + (second.y1 - second.y0) * l.y).toBeGreaterThan(0);
      }
    }
    expect(bentShots).toBeGreaterThan(0);
    expect(plainShots).toBeGreaterThan(0);
  });

  it('"never draws the reflected Bolt line late (both halves show for the full 0.9 s)": through the role the two halves lock on one tick, are told the Burst\'s whole tell, and are asked of the way out together', () => {
    const { f, stood, locked, halves, side } = sighted();
    expect(halves).toHaveLength(2);
    expectLines(halves.map((s) => ({ x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1 })), bentBy(f, stood, side));
    const liveAt = locked + f.ctx.ticks(tellSeconds(f.data, own(f), f.kit.burst.tellS));
    for (const half of halves) {
      expect(half.liveAt).toBe(liveAt);
      expect(half.wideL).toBe(f.kit.burst.wideL);
      const hazard = hazardById(f, half.id);
      expect(hazard).toMatchObject({ phase: 'tell', class: f.kit.burst.class, once: true, liveAt, ownerId: f.body.id, attack: f.kit.burst.name });
    }
    // One check, of both halves and nothing else.
    expect(f.calls.wayOut.at(-1)!.marks).toHaveLength(2);
    expect(f.calls.wayOut.at(-1)!.answer).toBe(true);
    // The first two shots were the kit's: toward the rider, a line each.
    expect(own(f).shots.filter((s) => s.attack === 'burst')).toHaveLength(f.kit.burst.count + 1);
  });

  it('no mark of its own and no hurt: in a whole loop no hazard bears the signature\'s name, and the loop is, part for part and tick for tick, the kit\'s loop', () => {
    for (const strong of [false, true]) {
      const a = archer(strong);
      const bare = plain(strong);
      const log = (f: F) => phaseLog(f, () => {
        expect(f.state.hazards.filter((h) => h.attack === SUN_MIRROR_FLANK)).toEqual([]);
        rideTo(f, parked(f, f.body.pos));
        return own(f).loop > 0;
      }).map((l) => `${l.phase}/${l.attack}:${l.ticks}`);
      const where = below(a.f, -1);
      stage(a.f, where, parked(a.f, where));
      stage(bare, where, parked(bare, where));
      expect(log(a.f), `strong ${strong}`).toEqual(log(bare));
      expect(mine(a.f).broken).toBe(0);
    }
  });
});

describe('Sun-Mirror Flank, Happens (l.71): undisturbed, the third arrow flies both halves', () => {
  it('the two halves go live together at the tell\'s end, as one cast (one hit), and the Burst\'s recovery follows; he is not open', () => {
    const { f, halves } = sighted();
    const hazards = halves.map((s) => hazardById(f, s.id));
    // One cast: a hit of one half spends the other (contract 3, H2).
    expect(hazards.map((h) => h.group)).toEqual([halves[0]!.id, halves[0]!.id]);
    expect(mine(f).sight).toEqual({ mirror: 0, fx: faceOf(f, -1).x, fy: faceOf(f, -1).y, hazard: halves[0]!.id });
    let open = 0;
    until(f, () => {
      if (f.state.clock.tick >= halves[0]!.liveAt) return true;
      expect(hazards.map((h) => h.phase)).toEqual(['tell', 'tell']);
      open += f.fight.open ? 1 : 0;
      rideTo(f, parked(f, f.body.pos));
      return false;
    }, 'the third shot\'s tell ends');
    expect(hazards.map((h) => h.phase)).toEqual(['live', 'live']);
    expect(mine(f).sight).toBeNull();
    untilPhase(f, 'recovery', 'burst');
    expect(open).toBe(0);
    expect(f.fight.open).toBe(false);
    expect(mine(f).broken).toBe(0);
    expect(misfires(f)).toEqual([]);
  });

  it('the mirror\'s charge is said once, on the tick the bent shot locks, at the face, as a tell with the tick the shot flies', () => {
    const { f, locked, halves, side } = sighted();
    const said = charges(f);
    expect(said).toHaveLength(1);
    expect(said[0]).toMatchObject({ type: 'attackBeat', id: f.body.id, attack: SUN_MIRROR_FLANK, class: 'none', beat: 'tell', hazard: -1, liveAt: halves[0]!.liveAt, tick: locked });
    const pos = (said[0] as unknown as { pos: Vec }).pos;
    expect(pos.x).toBeCloseTo(faceOf(f, side).x, 9);
    expect(pos.y).toBeCloseTo(faceOf(f, side).y, 9);
    untilPhase(f, 'recovery', 'burst');
    expect(charges(f)).toHaveLength(1);
  });

  it('a bent shot with no way out is not locked: no sighting, no charge said, and a rider on his shaded side breaks nothing', () => {
    const a = archer();
    const f = a.f;
    const where = below(f, -1);
    stage(f, where, parked(f, where));
    f.answer = (marks) => (marks.length === 2 ? false : undefined);
    until(f, () => {
      if (own(f).attack === 'burst' && own(f).burst.cancelled) return true;
      rideTo(f, parked(f, f.body.pos));
      return false;
    }, 'the third shot is cancelled');
    expect(own(f).shots.filter((s) => s.attack === 'burst' && s.nth >= third(f))).toEqual([]);
    expect(mine(f).sight).toBeNull();
    expect(charges(f)).toEqual([]);
    rideTo(f, at(f.body.pos, bearing(f.body.pos, faceOf(f, -1)) + Math.PI, n(f, 'sunarcher.flank_range_L') / 2));
    tick(f);
    expect(f.fight.open).toBe(false);
    expect(misfires(f)).toEqual([]);
    // The offer the lock refused is forgotten by the next tick.
    expect(mine(f)).toMatchObject({ sight: null, offered: -1, broken: 0 });
    expect(charges(f)).toEqual([]);
  });
});

describe('Sun-Mirror Flank: a sighting is none once its tell is over or its line is gone (asked each tick, `tick`)', () => {
  it('the sighting stands while its line is in its tell; with the line gone, or live, the next tick forgets it, whether or not the role asks of a stagger', () => {
    for (const asked of ['tick', 'staggers'] as const) {
      for (const how of ['stands', 'gone', 'live'] as const) {
        const { a, f, halves } = sighted();
        expect(mine(f).sight).not.toBeNull();
        if (how === 'gone') f.state.hazards = f.state.hazards.filter((h) => h.id !== halves[0]!.id);
        if (how === 'live') hazardById(f, halves[0]!.id).phase = 'live';
        // The rider is far on the face's side: nothing is broken either way.
        if (asked === 'tick') a.tick();
        else expect(a.staggers(), `${asked}, ${how}`).toBeNull();
        expect(mine(f).sight === null, `${asked}, ${how}`).toBe(how !== 'stands');
        expect(mine(f).broken).toBe(0);
      }
    }
  });
});

describe('Sun-Mirror Flank, Can do (l.72): the shaded flank', () => {
  it('the rider on his shaded side within sunarcher.flank_range_L before the tell ends: the shot is cancelled harmlessly, he stands open sunarcher.mirror_open_s, the misfire is said once, and the loop goes on', () => {
    for (const strong of [false, true]) {
      const { f, halves } = sighted(-1, strong);
      const hazards = halves.map((s) => hazardById(f, s.id));
      rideTo(f, shaded(f, n(f, 'sunarcher.flank_range_L') * (1 - NEAR)));
      tick(f);
      const from = f.state.clock.tick;
      expect(from).toBeLessThan(halves[0]!.liveAt);
      expect(f.fight.open, `strong ${strong}`).toBe(true);
      expect(misfires(f)).toEqual([from]);
      expect(mine(f)).toMatchObject({ sight: null, broken: 1 });
      // Cancelled harmlessly: neither half was ever live, and neither stands.
      const live: Hazard[] = [];
      until(f, () => {
        live.push(...f.state.hazards.filter((h) => hazards.some((x) => x.id === h.id) && h.phase === 'live'));
        return !f.fight.open;
      }, 'the opening ends');
      expect(live).toEqual([]);
      expect(f.state.clock.tick - from).toBe(f.ctx.ticks(n(f, 'sunarcher.mirror_open_s')));
      expect(misfires(f)).toEqual([from]);
      const loop = own(f).loop;
      until(f, () => {
        rideTo(f, parked(f, f.body.pos));
        return own(f).phase === 'tell' && own(f).attack === 'fan';
      }, 'the Fan that follows the Burst');
      expect(own(f).loop).toBeLessThanOrEqual(loop + 1);
    }
  });

  it('a hair beyond the range, or within it on the side of the face, breaks nothing; a hair inside it on the shaded side does, once', () => {
    const { a, f } = sighted();
    const range = n(f, 'sunarcher.flank_range_L');
    rideTo(f, shaded(f, range * (1 + NEAR)));
    expect(a.staggers()).toBeNull();
    // Within the range on the lit side: toward the face, and a hair to the face's side of his own middle's line across it.
    rideTo(f, shaded(f, range / 2, Math.PI));
    expect(a.staggers()).toBeNull();
    rideTo(f, shaded(f, range / 2, Math.PI / 2 + NEAR));
    expect(a.staggers()).toBeNull();
    rideTo(f, shaded(f, range / 2, -Math.PI / 2 - NEAR));
    expect(a.staggers()).toBeNull();
    expect(mine(f)).toMatchObject({ broken: 0 });
    expect(mine(f).sight).not.toBeNull();
    expect(misfires(f)).toEqual([]);
    // A hair behind that line, and at the range's edge straight behind him.
    rideTo(f, shaded(f, range / 2, Math.PI / 2 - NEAR));
    const sight = { ...mine(f).sight! };
    expect(a.staggers()).toEqual({ openS: n(f, 'sunarcher.mirror_open_s') });
    expect(misfires(f)).toEqual([f.state.clock.tick]);
    expect(a.staggers()).toBeNull();
    mine(f).sight = sight;
    rideTo(f, at(f.body.pos, bearing(f.body.pos, { x: sight.fx, y: sight.fy }) + Math.PI, range * (1 - NEAR)));
    expect(a.staggers()).toEqual({ openS: n(f, 'sunarcher.mirror_open_s') });
    expect(mine(f).broken).toBe(2);
  });

  it('"before the 0.9 s tell finishes": on the tick the shot flies and after it the shaded flank earns nothing; nor does it with no sighting (the Burst\'s first two shots, the Fan)', () => {
    const { a, f, halves } = sighted();
    until(f, () => {
      if (f.state.clock.tick >= halves[0]!.liveAt) return true;
      rideTo(f, parked(f, f.body.pos));
      return false;
    }, 'the third shot flies');
    rideTo(f, at(f.body.pos, bearing(f.body.pos, faceOf(f, -1)) + Math.PI, n(f, 'sunarcher.flank_range_L') / 2));
    expect(a.staggers()).toBeNull();
    tick(f);
    expect(f.fight.open).toBe(false);
    expect(misfires(f)).toEqual([]);
    // With no sighting: a fresh Archer in his Fan's tell, and in the first two shots of his Burst.
    const b = archer();
    const where = below(b.f, -1);
    stage(b.f, where, parked(b.f, where));
    until(b.f, () => own(b.f).attack === 'burst' && own(b.f).burst.shown === 1, 'the Burst\'s first shot');
    rideTo(b.f, at(b.f.body.pos, bearing(b.f.body.pos, faceOf(b.f, -1)) + Math.PI, n(b.f, 'sunarcher.flank_range_L') / 2));
    expect(b.staggers()).toBeNull();
    expect(mine(b.f).broken).toBe(0);
  });

  it('a sighting whose line is gone is none: a Rise again spends his marks, and the flank then earns nothing', () => {
    const { a, f, halves } = sighted();
    for (const half of halves) hazardById(f, half.id).phase = 'spent';
    rideTo(f, shaded(f, n(f, 'sunarcher.flank_range_L') / 2));
    expect(a.staggers()).toBeNull();
    expect(mine(f).sight).toBeNull();
    expect(misfires(f)).toEqual([]);
  });
});
