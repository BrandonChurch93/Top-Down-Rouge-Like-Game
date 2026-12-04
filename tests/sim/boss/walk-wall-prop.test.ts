// A walk that has no clock of its own, and a prop by the ring's wall (GAME-PLAN-systems.md l.449 "Pillars
// stay when a ring forms. They stop bodies"; ENEMIES-bosses.md l.84 "it stays inside"). Three walks of the
// roles hold the fight until the body stands on its place: the Warlord's step back toward the banner after
// a Reave (ENEMIES-bosses.md l.513), its run to the toppled standard (LA1-borderland-keep.md l.149) and the
// coming body of a beat's stand (beat.ts, stand). A long prop aslant by the ring's wall leaves a pocket
// between it and the wall that is narrower than the body is wide: a body that rides round the prop by the
// wall's side comes into the pocket and, with no hug of the prop's edge, stands in it for ever, and the
// fight with it. The Runner's ride for its gate was mended of this (runner-gate-prop.test.ts, THE FINE
// SWEEP); these three ride by the same function (role.ts, rideToward).
// THE MENDS: the run to the standard and the coming body hug the prop's edge, as the Runner does (their
// place is one a body stands on: the standard's, a stand's). The step back does not: its end is a length
// along a line and may lie in the prop or in the pocket, where a hug rides round the prop for ever (MEASURED
// with the hug: 29 of 4,377 never end, 17 without); it ends with the card's step instead (warlord.ts, the
// phase `back`, the PICK of `walked`).
//
// Each case is made by the role's own hand: the standard is toppled by a part's hit as the frame deals it,
// the step back follows a Reave's recovery, the stand is a seam's answer. A STAGE of the test, said where it
// is set: where the body stands when the walk begins, where the banner stands, and the one prop.
// THE BOUND of a walk: the ticks of the ring's whole round at the walk's own pace. No number of the game is
// typed here: every length is read from the data by name or is a share of the ring's and the body's sizes.
import { describe, expect, it } from 'vitest';

/** A fixture file's own limit, in milliseconds (the lead's rule: none stands on vitest's own). */
const FILE_MS = 240_000;

import { TAU } from '../../../src/core/math';
import { solidCapsule, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Bounds, Enemy, Solid, SolidShape, Vec } from '../../../src/sim/contract/index';
import { longSize } from '../../../src/sim/field/solids';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { MarksmanSeams } from '../../../src/sim/boss/marksman';
import { noRound } from '../../../src/sim/boss/role';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import { strikeTheStandard } from '../../../src/sim/boss/warlord-la1';
import { at, fightOf, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/** Rounding of the arithmetic, no measure of the game. */
const TOUCH = 1e-9;
/** No measures of the game: how finely the sweep lays its props, its starts and its places. */
const ANGLES = 8;
const ALONG = 1;
const STARTS = [2, 3, 5];
const PLACES = 1;

const n = (f: RoleFixture, name: Parameters<RoleFixture['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const pace = (f: RoleFixture, speed: 'speed_slow' | 'speed_walk' | 'speed_run') => n(f, speed) * n(f, 'knight_ride_speed_L_s');
/** THE BOUND: the ticks of the ring's whole round at a pace. */
const bound = (f: RoleFixture, ls: number) => f.ctx.ticks((TAU * f.fight.ring!.r) / ls);

function wallGap(b: Bounds | null, r: number, p: Vec): number {
  if (b === null) return Infinity;
  return Math.min(
    b.x0 === null ? Infinity : p.x - r - b.x0,
    b.x1 === null ? Infinity : b.x1 - r - p.x,
    b.y0 === null ? Infinity : p.y - r - b.y0,
    b.y1 === null ? Infinity : b.y1 - r - p.y,
  );
}

/** Is this a place the body can stand on: inside the ring's wall and the map's, clear of the prop. */
function free(f: RoleFixture, prop: Solid, p: Vec, slack = TOUCH): boolean {
  const ring = f.fight.ring!;
  return far(p, ring) <= ring.r - f.body.radius + slack
    && wallGap(f.state.field.bounds ?? null, f.body.radius, p) >= -slack
    && solidGap(prop.shape, p.x, p.y, f.body.radius) >= -slack;
}

/** The least room between a prop's edge and the ring's wall, by the test's own walk of the wall. */
function roomOf(ring: { x: number; y: number; r: number }, shape: SolidShape): number {
  let least = Infinity;
  const steps = 1440;
  for (let i = 0; i < steps; i += 1) {
    const a = (i / steps) * TAU;
    least = Math.min(least, solidGap(shape, ring.x + Math.cos(a) * ring.r, ring.y + Math.sin(a) * ring.r));
  }
  return least;
}

/** A round prop of the medium class, `alongL` along the wall from the ring's lowest place, its edge `roomL` from the wall. */
function roundAt(f: RoleFixture, roomL: number, alongL: number): Solid {
  const ring = f.fight.ring!;
  const r = n(f, 'prop_medium_radius_L');
  const d = ring.r - roomL - r;
  const turn = alongL / ring.r;
  return { id: 1, class: 'medium', shape: solidCircle(ring.x + Math.sin(turn) * d, ring.y + Math.cos(turn) * d, r) };
}

/** A long prop at `angle` to the wall's line at its place, `alongL` along the wall, its nearest edge `roomL` from the wall. */
function longAt(f: RoleFixture, angle: number, roomL: number, alongL: number): Solid {
  const ring = f.fight.ring!;
  const long = longSize();
  const turn = alongL / ring.r;
  const lean = angle - turn;
  let mid: Vec = { x: ring.x + Math.sin(turn) * (ring.r - roomL - long.length / 2), y: ring.y + Math.cos(turn) * (ring.r - roomL - long.length / 2) };
  let shape: SolidShape = solidCapsule(mid.x, mid.y, long.length, long.depth, lean);
  for (let i = 0; i < 40; i += 1) {
    const room = roomOf(ring, shape);
    const d = far(mid, ring);
    if (Math.abs(room - roomL) < TOUCH || d === 0) break;
    const k = (d + room - roomL) / d;
    mid = { x: ring.x + (mid.x - ring.x) * k, y: ring.y + (mid.y - ring.y) * k };
    shape = solidCapsule(mid.x, mid.y, long.length, long.depth, lean);
  }
  return { id: 1, class: 'long', shape };
}

interface Case { name: string; prop: Solid; start: Vec; place: Vec }

/**
 * THE SWEEP of a walk: a prop by the ring's wall (a round one, and a long one at each of ANGLES angles over
 * half a turn), its edge from the wall by the least room a way out counts, by a room under the body's width,
 * by the body's width to the rounding on either side; the body where the walk begins at the wall on either
 * side of the prop and at the ring's middle; the place it walks to over the ring's half the prop stands in.
 * Every start and every place is free of the prop and inside the ring.
 */
function sweep(f: RoleFixture): Case[] {
  const ring = f.fight.ring!;
  const r = f.body.radius;
  const two = r + r;
  const clear = n(f, 'way_out_clear_L');
  const rooms = [clear, (clear + two) / 2, two - TOUCH, two + TOUCH];
  const span = n(f, 'prop_medium_radius_L') + longSize().length / 2 + two;
  const alongs: number[] = [];
  for (let k = -ALONG; k <= ALONG; k += 1) alongs.push((span * k) / ALONG + r / 40);
  const starts: Vec[] = [{ x: ring.x, y: ring.y }];
  for (const k of STARTS) for (const side of [-1, 1]) for (const inL of [r / 60, (r * 2) / 3]) {
    const turn = (side * k * r) / ring.r;
    starts.push({ x: ring.x + Math.sin(turn) * (ring.r - r - inL), y: ring.y + Math.cos(turn) * (ring.r - r - inL) });
  }
  const places: Vec[] = [];
  for (let i = -PLACES; i <= PLACES; i += 1) for (let j = 1; j <= PLACES + PLACES; j += 1) places.push({ x: ring.x + (i * ring.r * 3) / (4 * PLACES) + r / 9, y: ring.y + (j * ring.r) / (PLACES + PLACES + 1) });
  const out: Case[] = [];
  for (const roomL of rooms) {
    for (const alongL of alongs) {
      const laid: [string, Solid][] = [['a round prop', roundAt(f, roomL, alongL)]];
      for (let a = 0; a < ANGLES; a += 1) laid.push([`a long prop at ${a} of ${ANGLES} of half a turn`, longAt(f, (a * TAU) / (ANGLES + ANGLES) + r / 12, roomL, alongL)]);
      for (const [name, prop] of laid) {
        for (const place of places) {
          if (!free(f, prop, place)) continue;
          for (const start of starts) {
            if (!free(f, prop, start) || far(start, place) <= two) continue;
            out.push({ name: `${name}, ${roomL.toFixed(3)} L from the wall, ${alongL.toFixed(3)} L along it; from (${start.x.toFixed(3)}, ${start.y.toFixed(3)}) to (${place.x.toFixed(3)}, ${place.y.toFixed(3)})`, prop, start, place });
          }
        }
      }
    }
  }
  return out;
}

/** The body put where a case starts it (A STAGE of the test), with the one prop on the field. */
function stage(f: RoleFixture, c: Case): void {
  f.state.field.solids = [c.prop];
  f.body.pos = { ...c.start };
  f.body.prev = { ...c.start };
}

/** The walk rides on while `walking` holds: over the prop and through a wall on no tick, and done within `most` ticks. */
function walk(f: RoleFixture, c: Case, walking: () => boolean, most: number, stood: string[]): number {
  let t = 0;
  while (walking() && t <= most) {
    t += 1;
    tick(f);
    if (!free(f, c.prop, f.body.pos)) expect.fail(`${c.name}: tick ${t}: the body lies over the prop or through a wall at (${f.body.pos.x}, ${f.body.pos.y})`);
  }
  if (walking()) stood.push(`${c.name}: it stands at (${f.body.pos.x.toFixed(3)}, ${f.body.pos.y.toFixed(3)}) after ${most} ticks`);
  return t;
}

function report(what: string, cases: number, longest: number, most: number, stood: string[]): void {
  console.log(`${what}: ${cases} walks, the longest ${longest} ticks of THE BOUND's ${most}; ${stood.length} stand`);
  expect(cases).toBeGreaterThan(0);
  expect(stood.length, `${stood.length} of ${cases} walks never end; the first:\n${stood.slice(0, 5).join('\n')}`).toBe(0);
}

describe('the Warlord\'s run to its toppled standard past a prop by the ring\'s wall (LA1-borderland-keep.md l.149; GAME-PLAN-systems.md l.449): it raises the standard within THE BOUND, over the prop on no tick', () => {
  const chief = () => roleFixture((frame) => warlord(frame, [strikeTheStandard()]), 'Warlord', false);
  /** A hit on the standard that fills its bar, as the frame deals a part's hit (warlord-la1.test.ts). */
  function topple(f: RoleFixture): void {
    const part: Enemy | undefined = f.state.enemies.find((e) => e.id === warlordOwn(f.fight).standard);
    if (!part) throw new Error('the standard has no body');
    const dealt = Math.min(part.hp, n(f, 'warchief.standard_topple_share') * f.body.maxHp);
    part.hp -= dealt;
    f.role.hit!(f.state, f.ctx, f.fight, part, dealt);
  }

  it('THE SWEEP', () => {
    const probe = chief();
    const most = bound(probe, pace(probe, 'speed_run'));
    const cases = sweep(probe);
    const stood: string[] = [];
    let longest = 0;
    for (const c of cases) {
      const f = chief();
      const own = warlordOwn(f.fight);
      until(f, () => own.planted && own.standard >= 0, 'the standard is planted');
      // A STAGE of the test: the standard stands on the case's place, the Warlord at its start.
      own.banner = { ...c.place };
      const part = f.state.enemies.find((e) => e.id === own.standard)!;
      part.pos = { ...c.place };
      part.prev = { ...c.place };
      stage(f, c);
      topple(f);
      expect(own.phase).toBe('toBanner');
      const t = walk(f, c, () => (own.phase as string) === 'toBanner', most, stood);
      if ((own.phase as string) !== 'toBanner') {
        longest = Math.max(longest, t);
        expect(own.phase, c.name).toBe('raise');
        expect(far(f.body.pos, c.place), c.name).toBeLessThanOrEqual(TOUCH);
      }
    }
    report('the run to the standard', cases.length, longest, most, stood);
  }, FILE_MS);
});

describe('the Warlord\'s step back toward the banner after a Reave past a prop by the ring\'s wall (ENEMIES-bosses.md l.513; GAME-PLAN-systems.md l.449): what follows comes within THE BOUND, over the prop on no tick', () => {
  const lord = () => roleFixture(warlord, 'Warlord', false);

  it('THE SWEEP', () => {
    const probe = lord();
    const most = bound(probe, pace(probe, 'speed_slow'));
    const cases = sweep(probe);
    const stood: string[] = [];
    let longest = 0;
    // The Reave is played once, by the role's own loop: the rider keeps within the Reave's reach of it, tick by
    // tick, so that the card's When holds at its place of the loop.
    const f = lord();
    const own = warlordOwn(f.fight);
    until(f, () => {
      rideTo(f, at(f.body.pos, Math.PI, f.kit.reave.withinL / 2));
      return own.phase === 'recovery' && own.attack === 'reave';
    }, 'the Reave\'s recovery');
    for (const c of cases) {
      // A STAGE of the test: the banner stands on the case's place, the Warlord at its start, no turn kept
      // of an earlier walk, and its Reave's recovery ends on this tick (the one Reave played above stands for
      // each case's: a Reave a case would take the fixture some hundred ticks). The step back is then the
      // role's own: its goal, its walk and what follows.
      own.banner = { ...c.place };
      own.round = noRound();
      own.attack = 'reave';
      own.phase = 'recovery';
      own.from = f.state.clock.tick;
      own.until = f.state.clock.tick;
      stage(f, c);
      tick(f);
      expect(own.phase, c.name).toBe('back');
      const t = walk(f, c, () => (own.phase as string) === 'back', most, stood);
      if ((own.phase as string) !== 'back') longest = Math.max(longest, t);
    }
    // The step ends with the card's step: the ticks of its length at Slow, and the one of its arrival.
    expect(longest).toBeLessThanOrEqual(Math.ceil(f.kit.reave.backL / (pace(f, 'speed_slow') / f.data.stepHz)) + 1);
    report('the step back', cases.length, longest, most, stood);
  }, FILE_MS);
});

describe('the coming body of a beat\'s stand past a prop by the ring\'s wall (beat.ts, stand; GAME-PLAN-systems.md l.449): it stands on its place within THE BOUND, over the prop on no tick', () => {
  /** The test's own seconds of a stand: a stand-in, no number of the game. */
  const OPEN_S = 1;
  function standing(place: Vec): RoleFixture {
    let answered = false;
    const seams: MarksmanSeams = {
      before: () => {
        if (answered) return null;
        answered = true;
        return { at: { ...place }, openS: OPEN_S };
      },
    };
    return roleFixture((frame) => marksman(frame, [{ land: fightOf('Marksman', false).land, role: 'Marksman', name: 'a test', key: 'test', seams }]), 'Marksman', false);
  }

  it('THE SWEEP, by the Marksman\'s stand before an attack (the seam `before` with a place)', () => {
    const probe = standing({ x: 0, y: 0 });
    const most = bound(probe, pace(probe, 'speed_walk'));
    const cases = sweep(probe);
    const stood: string[] = [];
    let longest = 0;
    for (const c of cases) {
      const f = standing(c.place);
      const own = marksmanOwn(f.fight);
      until(f, () => {
        // The rider keeps the Marksman's own length from it, on its side of the ring's middle (marksman.test.ts, park).
        rideTo(f, at(f.body.pos, Math.atan2(f.fight.ring!.y - f.body.pos.y, f.fight.ring!.x - f.body.pos.x), n(f, 'marksman.keep_L')));
        return own.phase === 'beat';
      }, 'the stand before an attack');
      expect(own.inter, c.name).toMatchObject({ part: 'come', to: c.place });
      // A STAGE of the test: the Marksman at the case's start as it sets out for the stand's place.
      stage(f, c);
      const t = walk(f, c, () => own.inter?.part === 'come', most, stood);
      if (own.inter?.part !== 'come') {
        longest = Math.max(longest, t);
        expect(far(f.body.pos, c.place), c.name).toBeLessThanOrEqual(TOUCH);
      }
    }
    report('the stand\'s coming body', cases.length, longest, most, stood);
  }, FILE_MS);
});
