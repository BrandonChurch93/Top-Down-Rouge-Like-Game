// Fixed Angles, the signature of the Arbiter of Rays, the Marksman of the Dawnreach Terrace
// (game-plan/boss-cards/LA8-dawnreach-terrace.md l.83 to l.88, the land table's rows l.78 to l.81): one test
// a clause of its card, Sees, Happens, Can do, Never, the stronger form, its sounds and the M9 line of its
// ground marks. Every expected number is read from the data (the settings `arbiter.*`, the kit cards' named
// measures), never from the role's kit or the signature's file.
//
// The role is made here with the signature handed in (`marksman(frame, [fixedAngles()])`): the table of
// roles (roles.ts) is the roles' agent's, and hands it in its own rev (the lead's rule of Dec 3, 8:39 PM MT).
//
// The step between two bearings ("45 degrees apart", l.78; "the eight compass bearings", l.84) is in no
// file of the data yet (agreed with the data's agent for DV31 as `arbiter.bearing_step_deg`): the signature
// reads it `namedOrNull`, and every fixture here names it for the data it rides on (`named`) where the data
// names none, so these tests stand before DV31 and after it. One test holds the card off while no name is
// there.
import { describe, expect, it, vi } from 'vitest';
import { bossAttackCards, kitCard, kitCardNumber, kitNumber, soundCues } from '../../../src/data/index';
import type { Hazard, Shape, SimEvent, Vec } from '../../../src/sim/contract/index';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../src/sim/boss/marksman';
import { FIXED_ANGLES_KEY, fixedAngles, fixedAnglesOwn, haloOf } from '../../../src/sim/boss/marksman-la8';
import { NEAR, at, events, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two cores under load
// has made such files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<MarksmanKit>;

/** The land of the card, as the signature says it. */
const LAND = fixedAngles().land;
/** The name the data is asked for the step between two bearings by. */
const STEP = 'arbiter.bearing_step_deg';
/** "the eight compass bearings ... the same eight the floor's Compass shows" (l.84): the eight, by their names. */
const COMPASS = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
/** A whole turn in degrees, and so the step of eight bearings round it: units of an angle, no number of the game. */
const WHOLE_TURN_DEG = 360;
const EIGHTH_DEG = WHOLE_TURN_DEG / COMPASS.length;

/**
 * The fixture's data names the step: its own where it names one (after DV31), the eighth of a turn where it
 * names none; with null it names none, as before DV31.
 */
function named<T extends F>(f: T, step: number | null): T {
  const real = f.data.number.bind(f.data);
  const number = (name: string): number => {
    if (name !== STEP) return real(name as Parameters<typeof real>[0]);
    if (step === null) throw new Error(`no setting ${STEP}`);
    try {
      return real(name as Parameters<typeof real>[0]);
    } catch {
      return step;
    }
  };
  (f.data as { number: unknown }).number = number;
  expect(f.ctx.data).toBe(f.data);
  return f;
}

const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
/** The body is put in the ring's middle before the fight's first tick: a sidestep meets no wall there. */
function centred<T extends F>(f: T): T {
  f.body.pos = middle(f);
  f.body.prev = middle(f);
  return f;
}
/** The Arbiter: the Marksman's role with the Terrace's signature, in the ring's middle. */
const arbiter = (strong = false, step: number | null = EIGHTH_DEG): F =>
  centred(named(roleFixture((frame) => marksman(frame, [fixedAngles()]), 'Marksman', strong, LAND), step));
/** The role with no signature handed in, in the same fight (its data names the step too: the tests' rider is placed by it). */
const plain = (strong = false): F => centred(named(roleFixture((frame) => marksman(frame), 'Marksman', strong, LAND), EIGHTH_DEG));

const own = (f: F) => marksmanOwn(f.fight);
const sign = (f: F) => fixedAnglesOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
/** The step between two bearings, in radians. */
const step = (f: F) => (n(f, STEP) * Math.PI) / 180;
/** How far a turn is from the compass bearing nearest to it. */
const off = (f: F, a: number) => Math.abs(turn(a - Math.round(a / step(f)) * step(f)));
/** The number of the compass bearing nearest a turn, from 0 at the turn of none, round the whole compass. */
const pointOf = (f: F, a: number) => ((Math.round(a / step(f)) % COMPASS.length) + COMPASS.length) % COMPASS.length;
/** The Walk of a body (ENEMIES-bosses.md: Walk, a share of the knight's ride). */
const walk = (f: F) => n(f, 'speed_walk') * n(f, 'knight_ride_speed_L_s');

/** The names its lines carry: card M1's and card M2's; the stronger form's wall, card M4's. */
const FAN = kitCard('M1').name;
const BURST = kitCard('M2').name;
const WALL = kitCard('M4').name;
/** The lines of a Fan and of a Burst (ENEMIES-bosses.md l.315, l.325). */
const FAN_COUNT = kitNumber('M1', 'Tell', 'count');
const BURST_COUNT = kitNumber('M2', 'Tell', 'count');

/** A bearing of the compass the tests ride on: none of the axes' first, so a count of steps is in every turn. */
const POINT = COMPASS.indexOf('SW');
/** Shares of a step, the tests' own: between two bearings (well past the tolerance), and beside one (well inside it). */
const BETWEEN = 2 / 5;
const BESIDE = 1 / 50;

/** The rider is put a share of a step round from the tests' bearing of the body, the Marksman's own length away. */
function hold(f: F, share: number, away = n(f, 'marksman.keep_L')): Vec {
  const to = at(f.body.pos, (POINT + share) * step(f), away);
  rideTo(f, to);
  return to;
}
/**
 * Is a sidestep under way: the Arbiter on its way to the place, or standing on it until the shot is asked
 * again (beat.ts: the role's phase `beat`; the signature's state: one thing done for the shot it owes)?
 */
const steps = (f: F) => own(f).phase === 'beat' && sign(f).tries === [f].length;
/** Does it stand jammed (beat.ts: its part `stand`; the signature's state: the sidestep and the jam done)? */
const stands = (f: F) => own(f).phase === 'beat' && own(f).inter?.part === 'stand' && sign(f).tries > [f].length;
const linesOf = (f: F, attack: string): Hazard[] => f.state.hazards.filter((h) => h.ownerId === f.body.id && h.attack === attack);
const lineOf = (h: Hazard) => h.shape as Extract<Shape, { kind: 'capsule' }>;
const bearingOf = (h: Hazard) => bearing({ x: lineOf(h).x0, y: lineOf(h).y0 }, { x: lineOf(h).x1, y: lineOf(h).y1 });
/**
 * A line's two ends, from the sceptre to the wall: the two rims of the capsule it is told as (role.ts,
 * bandOn: the capsule is as wide as the card and drawn in at both ends by its own radius; BUILD-36).
 */
const startOf = (h: Hazard): Vec => at({ x: lineOf(h).x0, y: lineOf(h).y0 }, bearingOf(h), -lineOf(h).r);
const endOf = (h: Hazard): Vec => at({ x: lineOf(h).x1, y: lineOf(h).y1 }, bearingOf(h), lineOf(h).r);
const said = (f: F, cue: string) => (events(f, 'bossBeat') as Extract<SimEvent, { type: 'bossBeat' }>[]).filter((e) => e.moment === cue);
/** The one cue of the plan's sound list with a name. */
function cue(name: string): string {
  const found = Object.entries(soundCues).filter(([, c]) => String(c['name']) === name);
  expect(found).toHaveLength([name].length);
  return found[0]![0];
}

/** The fight is played, `ride` called before every tick, until `holds`. */
function play(f: F, ride: () => void, holds: () => boolean, what: string): number {
  return until(f, () => {
    if (holds()) return true;
    ride();
    return false;
  }, what);
}
/** The first tick of the fight with the rider a share from the bearing: the first Fan is owed on it. */
function first(f: F, share: number): Vec {
  const rider = hold(f, share);
  tick(f);
  return rider;
}
/** A sidestep under way is played to its end, the rider kept by `ride`; gives its ticks. */
function stepOut(f: F, ride: () => void): number {
  expect(steps(f)).toBe(true);
  return play(f, ride, () => !steps(f), 'the sidestep\'s end');
}
/** A stand under way is played to its end; gives its ticks. */
function standOut(f: F, ride: () => void, each: () => void = () => {}): number {
  expect(stands(f)).toBe(true);
  return play(f, () => {
    each();
    ride();
  }, () => !stands(f), 'the stand\'s end');
}
/** The ticks from now to the first line of an attack going live: its tell as it stands. */
const tellOf = (f: F, attack: string) => linesOf(f, attack)[0]!.liveAt - f.state.clock.tick;

describe('Fixed Angles (LA8-dawnreach-terrace.md l.83 to l.88), the Arbiter of Rays\' signature', () => {
  it('is the signature of land 8\'s Marksman, by its card\'s name, with a state of its own', () => {
    const s = fixedAngles();
    const card = bossAttackCards(`LA${s.land}`).find((b) => b.role === 'Marksman')!;
    expect(card.name).toBe('Arbiter of Rays');
    expect(s.role).toBe('Marksman');
    expect(s.name).toBe('Fixed Angles');
    expect(s.key).toBe(FIXED_ANGLES_KEY);
    const f = arbiter();
    expect(f.fight.own[FIXED_ANGLES_KEY]).toBeDefined();
    expect(sign(f)).toEqual({ shot: '', tries: 0, bearing: -1, sidesteps: 0, jams: 0, skipped: 0, cancelled: 0 });
    expect(haloOf(f.fight)).toBe('turns');
    // The step the fixtures ride on is the land table's own: "five compass bearings 45 degrees apart" (l.78).
    const row = card.attacks.find((a) => a.kitCard === 'M1')!;
    expect(JSON.stringify(row)).toContain(`${n(f, STEP)} degrees apart`);
  });

  it('WAITS (DV31): while the data names no arbiter.bearing_step_deg the card is off: the plain role\'s marks, letter for letter, and no sidestep', () => {
    const f = arbiter(false, null);
    const p = plain();
    const marks = (g: F) => g.state.hazards.map((h) => ({ attack: h.attack, shape: h.shape, liveAt: h.liveAt, endAt: h.endAt }));
    // The rider between two bearings by the plain fixture's step, in both fights.
    const between = (g: F) => rideTo(g, at(g.body.pos, (POINT + BETWEEN) * step(p), n(g, 'marksman.keep_L')));
    for (const g of [f, p]) play(g, () => between(g), () => own(g).loop > [].length, 'the loop\'s end');
    expect(marks(f).length).toBeGreaterThan([].length);
    expect(marks(f)).toEqual(marks(p));
    expect(sign(f)).toMatchObject({ sidesteps: 0, jams: 0, skipped: 0, cancelled: 0 });
  });

  it('Sees: the Fan\'s lines lie on compass bearings a step apart, centred on the bearing nearest the rider, each from the sceptre to the wall', () => {
    const f = arbiter();
    first(f, BESIDE);
    const fan = linesOf(f, FAN);
    expect(fan).toHaveLength(FAN_COUNT);
    const turns = fan.map(bearingOf);
    for (const a of turns) expect(off(f, a)).toBeLessThan(NEAR);
    // A step apart, in the order they were laid.
    for (const [k, a] of turns.entries()) if (k > 0) expect(Math.abs(turn(a - turns[k - 1]!) - step(f))).toBeLessThan(NEAR);
    // Centred on the bearing nearest the rider: as many lines to its one hand as to its other.
    const centre = turns[(FAN_COUNT - [f].length) / [f, f].length]!;
    expect(Math.abs(turn(centre - POINT * step(f)))).toBeLessThan(NEAR);
    // From the sceptre: the edge of its body on the centre bearing (marksman.ts, the role's PICK of the bow's mouth); to the ring's wall.
    const mouth = at(f.body.pos, centre, n(f, 'enemy_boss_hurt_radius_L'));
    for (const h of fan) {
      expect(far(startOf(h), mouth)).toBeLessThan(NEAR);
      expect(Math.abs(far(endOf(h), middle(f)) - f.fight.ring!.r)).toBeLessThan(NEAR);
    }
  });

  it('Sees: each Bearing Shot lies on the compass bearing nearest the rider when it appears, and stays where it locked', () => {
    const f = arbiter();
    // The rider beside the tests' bearing through the Fan; then a bearing on for each later line.
    play(f, () => hold(f, BESIDE), () => linesOf(f, BURST).length > [].length, 'the first Bearing Shot');
    const locked: Shape[] = [];
    let held = 0;
    play(f, () => {
      const shown = linesOf(f, BURST);
      if (shown.length > locked.length) locked.push(JSON.parse(JSON.stringify(shown[shown.length - [f].length]!.shape)) as Shape);
      // Locked in world space (l.79): through its tell a line is where it was when it appeared, wherever the rider goes.
      for (const [k, h] of shown.entries()) {
        if (h.phase !== 'tell') continue;
        expect(h.shape).toEqual(locked[k]);
        held += [h].length;
      }
      hold(f, shown.length + BESIDE);
    }, () => own(f).attack !== 'burst' || own(f).phase === 'recovery', 'the Bearing Shots\' end');
    const shots = linesOf(f, BURST);
    expect(shots).toHaveLength(BURST_COUNT);
    expect(held).toBeGreaterThan(BURST_COUNT);
    for (const [k, h] of locked.entries()) {
      const c = h as Extract<Shape, { kind: 'capsule' }>;
      const turnOf = bearing({ x: c.x0, y: c.y0 }, { x: c.x1, y: c.y1 });
      expect(off(f, turnOf)).toBeLessThan(NEAR);
      expect(pointOf(f, turnOf)).toBe((POINT + k) % COMPASS.length);
    }
  });

  it('Sees: a bearing counts when its line passes within arbiter.bearing_tolerance_L of the knight: just inside it the Fan is told, just outside it is not, to the left as to the right', () => {
    const keep = (f: F) => n(f, 'marksman.keep_L');
    /** The share of a step at which the bearing's line passes the rider at a share of the tolerance. */
    const share = (f: F, of: number) => Math.asin((n(f, 'arbiter.bearing_tolerance_L') * of) / keep(f)) / step(f);
    const IN = 19 / 20;
    const OUT = 21 / 20;
    for (const hand of [[f0()].length, -[f0()].length]) {
      const inside = arbiter();
      first(inside, hand * share(inside, IN));
      expect(own(inside)).toMatchObject({ phase: 'tell', attack: 'fan' });
      expect(sign(inside).sidesteps).toBe([].length);
      const outside = arbiter();
      first(outside, hand * share(outside, OUT));
      expect(steps(outside)).toBe(true);
      expect(linesOf(outside, FAN)).toEqual([]);
      expect(sign(outside).sidesteps).toBe([outside].length);
    }
    function f0(): number {
      return [].length;
    }
  });

  it('Sees: before each the halo clicks to the bearing it will use: the state names the bearing of the Fan\'s centre, then of each Bearing Shot', () => {
    const f = arbiter();
    expect(sign(f).bearing).toBe(-[f].length);
    first(f, BESIDE);
    expect(sign(f).bearing).toBe(POINT);
    const seen: number[] = [];
    play(f, () => hold(f, BESIDE), () => linesOf(f, BURST).length > [].length, 'the first Bearing Shot');
    play(f, () => {
      const shown = linesOf(f, BURST).length;
      if (shown > seen.length) seen.push(sign(f).bearing);
      hold(f, shown + BESIDE);
    }, () => own(f).attack !== 'burst' || own(f).phase === 'recovery', 'the Bearing Shots\' end');
    expect(seen).toEqual(Array.from({ length: BURST_COUNT }, (_, k) => (POINT + k) % COMPASS.length));
  });

  it('Happens: with no bearing within the tolerance when the tell would start it cannot fire: no tell, no line; it sidesteps at Walk, not open, to where the nearest bearing passes through the knight', () => {
    const f = arbiter();
    const from = { ...f.body.pos };
    const rider = first(f, BETWEEN);
    expect(own(f).attack).toBe('');
    expect(f.state.hazards).toEqual([]);
    expect(steps(f)).toBe(true);
    expect(haloOf(f.fight)).toBe('grinds');
    const stride = walk(f) / f.data.stepHz;
    let last = { ...f.body.pos };
    let ticks = 0;
    stepOut(f, () => {
      expect(f.fight.open).toBe(false);
      expect(far(f.body.pos, last)).toBeLessThanOrEqual(stride + NEAR);
      if (own(f).inter?.part === 'come') ticks += [f].length;
      last = { ...f.body.pos };
      rideTo(f, rider);
    });
    // Where it came to, the nearest bearing's line passes through where the knight stood: the foot of the
    // knight's place on the line of the bearing through him.
    const u = { x: Math.cos(POINT * step(f)), y: Math.sin(POINT * step(f)) };
    const along = (rider.x - from.x) * u.x + (rider.y - from.y) * u.y;
    const foot = { x: rider.x - u.x * along, y: rider.y - u.y * along };
    expect(far(f.body.pos, foot)).toBeLessThan(NEAR);
    expect(off(f, bearing(f.body.pos, rider))).toBeLessThan(NEAR);
    // At Walk: the way's length in strides of Walk, to the tick.
    expect(Math.abs(ticks - far(from, foot) / stride)).toBeLessThanOrEqual([f].length);
    // The Fan it owed is all that is laid by then.
    expect(f.state.hazards.filter((h) => h.attack !== FAN)).toEqual([]);
  });

  it('Happens: the sidestep takes arbiter.realign_s: its answer to the role is the place and what is left of the time after the walk there (the role\'s door B8, `waitS`); a place farther than that time\'s walk is walked toward for the whole of it', () => {
    const before = fixedAngles().seams.before!;
    const ask = (f: F) => before(f.state, f.ctx, f.fight, f.body, 'fan') as { at: Vec; openS: number; waitS: number };
    const realign = (f: F) => n(f, 'arbiter.realign_s');
    // Near: the Marksman's own length away.
    const f = arbiter();
    const rider = hold(f, BETWEEN);
    const near = ask(f);
    expect(near.openS).toBe([].length);
    expect(off(f, bearing(near.at, rider))).toBeLessThan(NEAR);
    const walked = far(f.body.pos, near.at) / walk(f);
    expect(walked).toBeLessThan(realign(f));
    expect(near.waitS).toBeGreaterThan([].length);
    expect(Math.abs(walked + near.waitS - realign(f))).toBeLessThan(NEAR);
    // Far: the Arbiter half the ring out on the tests' bearing, the rider across the ring from it and a share
    // round: the bearing's line through him is more than the time's walk away.
    const g = arbiter();
    const ring = g.fight.ring!.r;
    g.body.pos = at(middle(g), POINT * step(g), ring / [g, g].length);
    g.body.prev = { ...g.body.pos };
    const wall = hold(g, COMPASS.length / [g, g].length + BETWEEN, ring + ring / [g, g, g, g].length);
    expect(far(wall, middle(g))).toBeLessThan(ring);
    const across = (POINT + COMPASS.length / [g, g].length) * step(g);
    const u = { x: Math.cos(across), y: Math.sin(across) };
    const along = (wall.x - g.body.pos.x) * u.x + (wall.y - g.body.pos.y) * u.y;
    const foot = { x: wall.x - u.x * along, y: wall.y - u.y * along };
    expect(far(g.body.pos, foot)).toBeGreaterThan(walk(g) * realign(g));
    const long = ask(g);
    expect(Math.abs(far(g.body.pos, long.at) - walk(g) * realign(g))).toBeLessThan(NEAR);
    expect(Math.abs(turn(bearing(g.body.pos, long.at) - bearing(g.body.pos, foot)))).toBeLessThan(NEAR);
    expect(long.waitS).toBe([].length);
    expect(long.openS).toBe([].length);
  });

  it('Happens: a body slowed to no pace at all stays where it is for its sidestep, and the whole of arbiter.realign_s is left to wait', () => {
    const before = fixedAngles().seams.before!;
    const f = arbiter();
    f.body.slowMult = [].length;
    hold(f, BETWEEN);
    const a = before(f.state, f.ctx, f.fight, f.body, 'fan') as { at: Vec; openS: number; waitS: number };
    expect(a.at).toEqual(f.body.pos);
    expect(a.waitS).toBe(n(f, 'arbiter.realign_s'));
    expect(a.openS).toBe([].length);
  });

  it('Happens: at the ring\'s wall the sidestep\'s place stays inside the wall by the body\'s own radius, and its time is counted to that place', () => {
    const before = fixedAngles().seams.before!;
    const f = arbiter();
    // The body at the wall on the tests' bearing, the rider toward the middle and a share round: the foot lies beyond the wall.
    const most = f.fight.ring!.r - f.body.radius;
    f.body.pos = at(middle(f), POINT * step(f), most);
    f.body.prev = { ...f.body.pos };
    const rider = at(f.body.pos, (POINT + COMPASS.length / [f, f].length + BETWEEN) * step(f), n(f, 'marksman.keep_L'));
    rideTo(f, rider);
    const a = before(f.state, f.ctx, f.fight, f.body, 'fan') as { at: Vec; openS: number; waitS: number };
    expect(far(a.at, middle(f))).toBeLessThanOrEqual(most + NEAR);
    expect(far(a.at, f.body.pos)).toBeGreaterThan(NEAR);
    expect(Math.abs(far(f.body.pos, a.at) / walk(f) + a.waitS - n(f, 'arbiter.realign_s'))).toBeLessThan(NEAR);
  });

  it('Happens: the knight on a bearing at the sidestep\'s end: it fires the shot it owed, with the tell of a Fan it did not step for, and its halo does not jam', () => {
    const f = arbiter();
    const rider = first(f, BETWEEN);
    stepOut(f, () => rideTo(f, rider));
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fan' });
    expect(linesOf(f, FAN)).toHaveLength(FAN_COUNT);
    expect(sign(f)).toMatchObject({ sidesteps: [f].length, jams: [].length, skipped: [].length, tries: [].length });
    expect(haloOf(f.fight)).toBe('turns');
    const g = arbiter();
    first(g, BESIDE);
    expect(tellOf(f, FAN)).toBe(tellOf(g, FAN));
    expect(tellOf(f, FAN)).toBeGreaterThan([].length);
  });

  it('Happens: the knight still between bearings at the sidestep\'s end: a second sidestep in a row jams the halo: it stands where it is, open, for arbiter.jam_open_s', () => {
    const f = arbiter();
    first(f, BETWEEN);
    stepOut(f, () => hold(f, BETWEEN));
    expect(stands(f)).toBe(true);
    expect(sign(f)).toMatchObject({ sidesteps: [f].length, jams: [f].length });
    expect(haloOf(f.fight)).toBe('jammed');
    const place = { ...f.body.pos };
    const stood = standOut(f, () => hold(f, BETWEEN), () => {
      expect(f.fight.open).toBe(true);
      expect(f.body.pos).toEqual(place);
      expect(f.state.hazards).toEqual([]);
    });
    expect(stood).toBe(f.ctx.ticks(n(f, 'arbiter.jam_open_s')));
    expect(f.fight.open).toBe(false);
  });

  it('Happens: after the jam, with a bearing within the tolerance, it fires the shot it owed with its full tell', () => {
    const f = arbiter();
    first(f, BETWEEN);
    stepOut(f, () => hold(f, BETWEEN));
    // The rider comes onto a bearing while the halo is stuck.
    standOut(f, () => hold(f, BESIDE));
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fan' });
    expect(linesOf(f, FAN)).toHaveLength(FAN_COUNT);
    expect(sign(f)).toMatchObject({ sidesteps: [f].length, jams: [f].length, skipped: [].length });
    const g = arbiter();
    first(g, BESIDE);
    expect(tellOf(f, FAN)).toBe(tellOf(g, FAN));
  });

  it('Happens: after the jam, still between bearings, the shot is skipped and the loop goes on to its next step; there is never a third sidestep for one shot', () => {
    const f = arbiter();
    first(f, BETWEEN);
    const was = own(f).step;
    stepOut(f, () => hold(f, BETWEEN));
    standOut(f, () => hold(f, BETWEEN));
    expect(sign(f)).toMatchObject({ sidesteps: [f].length, jams: [f].length, skipped: [f].length });
    expect(steps(f)).toBe(false);
    expect(stands(f)).toBe(false);
    // What follows a shot follows the skip: the rest, with nothing laid.
    expect(own(f).phase).toBe('rest');
    expect(f.state.hazards).toEqual([]);
    // The next shot owed is the loop's next, the Bearing Shots: one sidestep for it, and one jam.
    play(f, () => hold(f, BETWEEN), () => steps(f), 'the next sidestep');
    expect(sign(f)).toMatchObject({ sidesteps: [f, f].length, jams: [f].length, skipped: [f].length });
    expect(own(f).step).toBe(was + [f].length);
    stepOut(f, () => hold(f, BETWEEN));
    expect(sign(f)).toMatchObject({ sidesteps: [f, f].length, jams: [f, f].length });
  });

  it('Happens: a sidestep is counted for the shot it was made for alone: asked for another step of the loop while one stands, it sidesteps anew and does not jam', () => {
    const before = fixedAngles().seams.before!;
    const f = arbiter();
    hold(f, BETWEEN);
    expect(before(f.state, f.ctx, f.fight, f.body, 'fan')).toMatchObject({ openS: [].length });
    expect(sign(f)).toMatchObject({ sidesteps: [f].length, jams: [].length, tries: [f].length });
    // The loop is taken on to its next step by another hand (a break of the role's own).
    own(f).step += [f].length;
    const again = before(f.state, f.ctx, f.fight, f.body, 'burst') as { at: Vec | null; openS: number };
    expect(again.at).not.toBeNull();
    expect(again.openS).toBe([].length);
    expect(sign(f)).toMatchObject({ sidesteps: [f, f].length, jams: [].length, tries: [f].length });
  });

  // PICK of the signature's file (the role asks `before` once an attack, never a line; the roles' agent's
  // answer Q-B4): a later Bearing Shot with no bearing within the tolerance when it would appear cannot fire
  // (l.85) and is cancelled with those after it, as a line with no way out is.
  it('Happens: a later Bearing Shot with no bearing within the tolerance when it would appear is not fired, nor those after it; the Arbiter does not sidestep within its Bearing Shots', () => {
    const f = arbiter();
    play(f, () => hold(f, BESIDE), () => linesOf(f, BURST).length > [].length, 'the first Bearing Shot');
    const steppedBefore = sign(f).sidesteps;
    play(f, () => hold(f, BETWEEN), () => own(f).attack !== 'burst', 'the Bearing Shots\' end');
    expect(linesOf(f, BURST)).toHaveLength([f].length);
    expect(sign(f).cancelled).toBe([f].length);
    expect(sign(f).sidesteps).toBe(steppedBefore);
    // With the rider on a bearing through them all, every line of the card.
    const g = arbiter();
    play(g, () => hold(g, BESIDE), () => linesOf(g, BURST).length > [].length, 'the first Bearing Shot');
    play(g, () => hold(g, BESIDE), () => own(g).attack !== 'burst', 'the Bearing Shots\' end');
    expect(linesOf(g, BURST)).toHaveLength(BURST_COUNT);
    expect(sign(g).cancelled).toBe([].length);
  });

  it('Can do: a rider who keeps between two bearings and crosses the wedge while it sidesteps is aimed at by no Fan and no Bearing Shot through a whole loop, and finds it open at every shot it owed', () => {
    const f = arbiter();
    let open = 0;
    play(f, () => {
      if (stands(f) && f.fight.open) open += 1;
      hold(f, BETWEEN);
    }, () => own(f).phase === 'opening', 'the loop\'s opening');
    expect(f.state.hazards).toEqual([]);
    const owed = sign(f).skipped;
    expect(owed).toBeGreaterThan([f].length);
    expect(sign(f)).toMatchObject({ sidesteps: owed, jams: owed });
    expect(open).toBe(owed * f.ctx.ticks(n(f, 'arbiter.jam_open_s')));
  });

  it('Never: a sidestep never hurts: from the first sidestep to the jam\'s end no hazard is laid', () => {
    const f = arbiter();
    first(f, BETWEEN);
    stepOut(f, () => {
      expect(f.state.hazards).toEqual([]);
      hold(f, BETWEEN);
    });
    standOut(f, () => hold(f, BETWEEN), () => expect(f.state.hazards).toEqual([]));
    expect(f.state.hazards).toEqual([]);
  });

  it('Never: the Fan and the Bearing Shots never fire between bearings, and the bearings never turn: round a rider who circles it through two loops every line of the two lies on a bearing of the floor\'s eight', () => {
    const f = arbiter();
    // The rider goes round the ring's middle at the Marksman's own length, slowly enough for a sidestep to
    // bring him onto a bearing: half the tolerance's arc in the time of a sidestep. (The ride of this test
    // before the role's door B8 went round the Arbiter itself, a step of the compass in a jam's time: a
    // rider who is carried with the body is on no bearing after a sidestep, and with the sidestep taking
    // its whole time no Bearing Shot was owed on a bearing in two loops. The clause is on the lines that
    // fire, so the ride is one that lets both fire.)
    const per = n(f, 'arbiter.bearing_tolerance_L') / [f, f].length / n(f, 'marksman.keep_L') / f.ctx.ticks(n(f, 'arbiter.realign_s'));
    const centre = middle(f);
    let round = 0;
    const places = new Set<string>();
    play(f, () => {
      round += per;
      places.add(JSON.stringify(f.body.pos));
      rideTo(f, at(centre, round, n(f, 'marksman.keep_L')));
    }, () => own(f).loop > [f].length, 'the second loop\'s end');
    // It sidestepped for them: the lines counted below are those of shots it had to step for.
    expect(sign(f).sidesteps).toBeGreaterThan([].length);
    const lines = [...linesOf(f, FAN), ...linesOf(f, BURST)];
    expect(linesOf(f, FAN).length).toBeGreaterThan([].length);
    expect(linesOf(f, BURST).length).toBeGreaterThan([].length);
    for (const h of lines) expect(off(f, bearingOf(h))).toBeLessThan(NEAR);
    // It stood at more places than one, and more bearings than one were used: the bearings are the world's, not its own.
    expect(places.size).toBeGreaterThan([f].length);
    expect(new Set(lines.map((h) => pointOf(f, bearingOf(h)))).size).toBeGreaterThan([f].length);
  });

  it('Never: the bearing rule covers only those two: with the rider on a bearing every mark of a loop, the Fall Back\'s too, is the plain role\'s, letter for letter', () => {
    const f = arbiter();
    const p = plain();
    // On the bearing itself, and near enough for the Fall Back (card M3's When).
    const near = kitCardNumber('M3', 'When', 'within_L') / [f, f].length;
    const marks = (g: F) => g.state.hazards.map((h) => ({ attack: h.attack, shape: h.shape, liveAt: h.liveAt, endAt: h.endAt }));
    for (const g of [f, p]) {
      play(g, () => {
        // Near until it has fallen back, then at the Marksman's own length.
        const back = g.state.hazards.some((h) => h.attack === kitCard('M3').name);
        hold(g, [].length, back ? n(g, 'marksman.keep_L') : near);
      }, () => own(g).loop > [].length, 'the loop\'s end');
    }
    expect(marks(f).filter((m) => m.attack === kitCard('M3').name).length).toBeGreaterThan([].length);
    expect(marks(f).filter((m) => m.attack === kitCard('M3').name)).toEqual(marks(p).filter((m) => m.attack === kitCard('M3').name));
    expect(sign(f)).toMatchObject({ sidesteps: [].length, jams: [].length, skipped: [].length, cancelled: [].length });
  });

  it('Stronger form: the Bolt Wall keeps the kit\'s fan and is not held to the bearings: with the rider between bearings it is told without a sidestep, its lines the plain role\'s', () => {
    const f = arbiter(true);
    const p = plain(true);
    // On a bearing to the wall's tell, so the two fights are one to that tick; then between bearings.
    for (const g of [f, p]) {
      play(g, () => hold(g, [].length), () => own(g).attack === 'burst' && own(g).phase === 'recovery', 'the Bearing Shots\' recovery');
      play(g, () => hold(g, BETWEEN), () => linesOf(g, WALL).length > [].length, 'the Bolt Wall');
    }
    expect(f.state.clock.tick).toBe(p.state.clock.tick);
    expect(sign(f)).toMatchObject({ sidesteps: [].length, jams: [].length });
    expect(linesOf(f, WALL).length).toBeGreaterThan(FAN_COUNT);
    expect(linesOf(f, WALL).map((h) => h.shape)).toEqual(linesOf(p, WALL).map((h) => h.shape));
    expect(linesOf(f, WALL).some((h) => off(f, bearingOf(h)) > NEAR)).toBe(true);
  });

  // The sounds (l.90 `arbiter_sidestep_grind`, `halo_jam_screech`; game-plan/sound/cues.tsv B369 "signature
  // Fixed Angles: the 0.9 s sidestep", B370 "signature or counter moment: Fixed Angles"): moments of the boss.
  it('Sounds: the grind is said once a sidestep, on the tick it begins, and the screech once a jam, on the tick the halo jams, by the Arbiter\'s body; a Fan it did not step for says neither', () => {
    const grind = cue('Arbiter of Rays (LA8): arbiter_sidestep_grind');
    const screech = cue('Arbiter of Rays (LA8): halo_jam_screech');
    const f = arbiter();
    first(f, BETWEEN);
    expect(said(f, grind)).toHaveLength([f].length);
    expect(said(f, grind)[0]).toMatchObject({ type: 'bossBeat', id: f.body.id, body: f.body.body, moment: grind });
    expect(said(f, screech)).toEqual([]);
    stepOut(f, () => {
      expect(said(f, screech)).toEqual([]);
      hold(f, BETWEEN);
    });
    expect(said(f, grind)).toHaveLength([f].length);
    expect(said(f, screech)).toHaveLength([f].length);
    expect(said(f, screech)[0]).toMatchObject({ type: 'bossBeat', id: f.body.id, body: f.body.body, moment: screech });
    standOut(f, () => hold(f, BETWEEN));
    expect(said(f, grind)).toHaveLength([f].length);
    expect(said(f, screech)).toHaveLength([f].length);
    const g = arbiter();
    first(g, BESIDE);
    play(g, () => hold(g, BESIDE), () => own(g).phase === 'recovery', 'the Fan\'s recovery');
    expect(said(g, grind)).toEqual([]);
    expect(said(g, screech)).toEqual([]);
  });

  // M9 (tools/GATE-2.md row M9; tests/sim/boss/m9-roles.test.ts): the ground marks of the signature, counted.
  it('M9: Fixed Angles lays no ground mark: in two loops round a circling rider every mark of the body is a kit card\'s of its land card, and none is first seen in a sidestep or a jam', () => {
    const f = arbiter();
    const card = bossAttackCards(`LA${LAND}`).find((b) => b.role === 'Marksman')!;
    const codes = card.attacks.map((a) => a.kitCard);
    const known = new Set<number>();
    const inSign: number[] = [];
    const per = step(f) / f.ctx.ticks(n(f, 'arbiter.jam_open_s'));
    let round = 0;
    play(f, () => {
      for (const h of f.state.hazards) {
        if (known.has(h.id)) continue;
        known.add(h.id);
        if (steps(f) || stands(f)) inSign.push(h.id);
      }
      round += per;
      rideTo(f, at(f.body.pos, round, n(f, 'marksman.keep_L')));
    }, () => own(f).loop > [f].length, 'the second loop\'s end');
    expect(sign(f).sidesteps).toBeGreaterThan([].length);
    expect(sign(f).jams).toBeGreaterThan([].length);
    const laid = f.state.hazards.filter((h) => h.ownerId === f.body.id);
    expect(laid.length).toBeGreaterThan([].length);
    expect(laid.filter((h) => h.card === undefined || !codes.includes(h.card) || inSign.includes(h.id))).toEqual([]);
  });

  // The role's side of the sidestep's time: the roles' agent's door B8 (`before` answering `waitS`: beat.ts,
  // a stand that first waits where it has come, shut). In play the sidestep is the walk and the wait.
  it('with the role\'s door B8: in play the sidestep takes the whole of arbiter.realign_s, not open, before the shot is asked again: a short walk and a long one end on the same tick, to the tick, and it stands still and shut for what the walk left', () => {
    const whole = (g: F) => g.ctx.ticks(n(g, 'arbiter.realign_s'));
    const walked: number[] = [];
    // Two riders between bearings, one nearer the bearing than the other: the nearer one's walk is the shorter.
    for (const share of [BETWEEN, BETWEEN - BETWEEN / [BETWEEN, BETWEEN, BETWEEN, BETWEEN].length]) {
      const f = arbiter();
      const rider = first(f, share);
      expect(sign(f).sidesteps).toBe([f].length);
      let come = 0;
      let waited = 0;
      let stood: Vec | null = null;
      const took = stepOut(f, () => {
        expect(f.fight.open).toBe(false);
        expect(f.state.hazards).toEqual([]);
        expect(haloOf(f.fight)).toBe('grinds');
        if (own(f).inter?.part === 'come') come += [f].length;
        if (own(f).inter?.part === 'stand') {
          // It waits where it has come, shut, and does not move.
          expect(own(f).inter?.shut).toBe(true);
          stood ??= { ...f.body.pos };
          expect(f.body.pos).toEqual(stood);
          waited += [f].length;
        }
        rideTo(f, rider);
      });
      // The whole of the time, to the tick (the walk and the wait are each counted in whole ticks).
      expect(Math.abs(took - whole(f))).toBeLessThanOrEqual([f].length);
      expect(come).toBeGreaterThan([].length);
      expect(waited).toBeGreaterThan([].length);
      expect(come).toBeLessThan(whole(f));
      // Then the shot is asked again: the knight is on the bearing now, and the Fan it owed is told.
      expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fan' });
      expect(sign(f)).toMatchObject({ sidesteps: [f].length, jams: [].length });
      walked.push(come);
    }
    expect(walked[[walked].length]!).toBeLessThan(walked[[].length]!);
  });

  // THE SWEEP BY CHANGED LINES (work/reports/land-8.md, the sweep's piece 3). The fixture's ring stands on the
  // floor's origin and the Arbiter in its middle, so a place or a bearing reckoned from the floor's origin
  // in the ring's or the body's stead passed every test above; so did a bound moved by its own edge, and the
  // guards of the two seams the role asks a line by. The tests below hold those.
  /** The ring is moved off the floor's origin, the Arbiter with it, before the fight's first tick. */
  function moved<T extends F>(f: T): T {
    const ring = f.fight.ring!;
    ring.x += ring.r + ring.r;
    ring.y -= ring.r;
    centred(f);
    expect(middle(f).x).not.toBe([].length);
    expect(middle(f).y).not.toBe([].length);
    return f;
  }

  it('with the ring off the floor\'s origin the halo clicks to the bearing of the Fan\'s own middle line, and a sidestep at the wall stays inside the wall of the ring where it stands', () => {
    const f = moved(arbiter());
    first(f, BESIDE);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fan' });
    expect(sign(f).bearing).toBe(POINT);
    const before = fixedAngles().seams.before!;
    const g = moved(arbiter());
    const most = g.fight.ring!.r - g.body.radius;
    g.body.pos = at(middle(g), POINT * step(g), most);
    g.body.prev = { ...g.body.pos };
    rideTo(g, at(g.body.pos, (POINT + COMPASS.length / [g, g].length + BETWEEN) * step(g), n(g, 'marksman.keep_L')));
    const a = before(g.state, g.ctx, g.fight, g.body, 'fan') as { at: Vec; openS: number; waitS: number };
    // The foot lies beyond the wall: the place is the body's own radius inside it, no nearer the middle.
    expect(Math.abs(far(a.at, middle(g)) - most)).toBeLessThan(NEAR);
    expect(far(a.at, g.body.pos)).toBeGreaterThan(NEAR);
  });

  it('Sees: a bearing whose line passes the knight at arbiter.bearing_tolerance_L itself counts ("within" holds its bound); half the tolerance farther it does not', () => {
    const before = fixedAngles().seams.before!;
    const scene = (beyond: number): F => {
      const f = arbiter();
      f.fight.ring!.x = [].length;
      f.fight.ring!.y = [].length;
      centred(f);
      // East of the Arbiter, its keeping length away, and so far to the side of the east bearing's line.
      const tolerance = n(f, 'arbiter.bearing_tolerance_L');
      const to = { x: n(f, 'marksman.keep_L'), y: tolerance + beyond * tolerance };
      rideTo(f, to);
      expect(f.state.rider.pos).toEqual(to);
      return f;
    };
    const on = scene([].length);
    expect(before(on.state, on.ctx, on.fight, on.body, 'fan')).toBeNull();
    expect(sign(on).sidesteps).toBe([].length);
    const off = scene([on].length / [on, on].length);
    expect(before(off.state, off.ctx, off.fight, off.body, 'fan')).toMatchObject({ openS: [].length });
    expect(sign(off).sidesteps).toBe([off].length);
  });

  it('the first Bearing Shot is given its line though no bearing is within the tolerance (the sidestep before it is the one answer to that, l.85); the next is not, and is counted', () => {
    const lines = fixedAngles().seams.lines!;
    const f = arbiter();
    hold(f, BETWEEN);
    const shot = lines(f.state, f.ctx, f.fight, f.body, 'burst', [].length, []);
    expect(shot?.lines.length).toBe([f].length);
    expect(sign(f).cancelled).toBe([].length);
    expect(lines(f.state, f.ctx, f.fight, f.body, 'burst', [f].length, [])).toEqual({ lines: [] });
    expect(sign(f).cancelled).toBe([f].length);
  });

  it('the halo\'s click is the Fan\'s and the Bearing Shots\' alone, and of a line that lies: told of a Bolt Wall\'s line, or of no line, the bearing it names stays', () => {
    const locked = fixedAngles().seams.locked!;
    const lines = fixedAngles().seams.lines!;
    const f = arbiter(true);
    hold(f, BESIDE);
    const line = lines(f.state, f.ctx, f.fight, f.body, 'burst', [].length, [])!.lines[[].length]!;
    const was = sign(f).bearing;
    expect(was).not.toBe(POINT);
    locked(f.state, f.ctx, f.fight, f.body, 'wall', [].length, [line]);
    expect(sign(f).bearing).toBe(was);
    for (const attack of ['fan', 'burst'] as const) {
      expect(() => locked(f.state, f.ctx, f.fight, f.body, attack, [].length, [])).not.toThrow();
      expect(sign(f).bearing).toBe(was);
    }
    // The control: the same line told of a Bearing Shot is clicked to.
    locked(f.state, f.ctx, f.fight, f.body, 'burst', [].length, [line]);
    expect(sign(f).bearing).toBe(POINT);
  });

  it('the halo grinds through the sidestep alone: once the role\'s phase is no beat of the signature\'s it turns, whatever the signature still holds of the shot (l.84, l.85)', () => {
    const f = arbiter();
    first(f, BETWEEN);
    expect(steps(f)).toBe(true);
    expect(haloOf(f.fight)).toBe('grinds');
    // The beat is broken off by another hand of the role's (a Rise again): the shot owed stays written.
    own(f).phase = 'rest';
    expect(sign(f).shot).not.toBe('');
    expect(haloOf(f.fight)).toBe('turns');
  });
});
