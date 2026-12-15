// The Runner (game-plan/ENEMIES-bosses.md, section 2.6): one test a kit card and more, R1 Caltrop Spill, R2
// Knife Flick, R3 Wheel and Gore, R4 Cart Fishtail, and the run, the escape and the gold that hold them. Every
// expected number is read from the data (the settings `runner.*` and `fox.*`, the kit cards' named measures
// and words), never from the role's own kit.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { bossHelperCap, kitCard, kitCardDurationS, kitCardNumber, levels, runnerLand, runnerStrongerSpill } from '../../../src/data/index';
import type { KitCardCode } from '../../../src/data/index';
import { DANGER_MARK_KINDS, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Shape, Solid, Vec } from '../../../src/sim/contract/index';
import { runner, runnerGates, runnerOwn } from '../../../src/sim/boss/runner';
import type { GoreLane, LandingMark, RunnerKit, RunnerSeams } from '../../../src/sim/boss/runner';
import { HEALTH, NEAR, at, cardLane, cuesNamed, fightOf, hazardById, inside, momentNamed, momentsSince, phaseLog, rawOfClass, reachAlong, rideTo, roleFixture, sharedClock, standing, tick, tickSaid, ticks, timesSaid, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { radians } from './helpers';

type F = RoleFixture<RunnerKit>;

const fixture = (strong = false): F => roleFixture(runner, 'Runner', strong);
/** A Runner with a signature of this test's own for its land. */
const signed = (seams: RunnerSeams): F =>
  roleFixture((frame) => runner(frame, [{ land: fightOf('Runner', false).land, role: 'Runner', name: 'a test', key: 'test', seams }]), 'Runner');
/** A time of this test's own for what a signature answers, in seconds: no number of the game. */
const LIFE = 1 / 4;
const own = (f: F) => runnerOwn(f.fight);
/** The word a patch of lingering ground prints (src/sim/contract/types.ts, DANGER_MARK_KINDS): the keeper's row O1467. */
const PATCH = 'patch';
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
/** The extra of a first loop's tell (l.146). */
const extra = (f: F) => n(f, 'boss_first_loop_extra_tell_s');
/** The one measure of a unit a field of a card holds (the data names it not yet). */
const measureOf = (code: KitCardCode, field: string, unit: string): number => {
  const found = kitCard(code).fields[field]!.measures.filter((m) => m.unit === unit);
  expect(found).toHaveLength(1);
  return found[0]!.value;
};
/** The words the plan counts with, as this test reads them: no number of the game. */
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];
/** A count a card's Tell opens with as a word ("five Landing rings"). */
const countOf = (code: KitCardCode, after: string): number => {
  const raw = kitCard(code).fields['Tell']!.raw;
  const count = WORDS.indexOf(raw.slice(0, raw.indexOf(after)).trim().toLowerCase());
  expect(count).toBeGreaterThan(0);
  return count;
};
const run = (f: F) => n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s');
const sprint = (f: F) => n(f, 'speed_sprint') * n(f, 'knight_ride_speed_L_s');
const restTicks = (f: F) => f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const fromMiddle = (f: F, p: Vec) => Math.hypot(p.x - f.fight.ring!.x, p.y - f.fight.ring!.y);
/** The same direction, whatever the turns counted. */
const sameWay = (a: number, b: number) => {
  expect(Math.cos(a)).toBeCloseTo(Math.cos(b), 9);
  expect(Math.sin(a)).toBeCloseTo(Math.sin(b), 9);
};

/** The places of the loop, by the attack played there. */
const placeOf = (f: F, attack: string) => (own(f).strong ? ['caltrop', 'flick', 'cart', 'gore'] : ['caltrop', 'flick', 'gore']).indexOf(attack);

/** The rider stands as far from the Runner as the ring lets him: beyond every card's range. */
function park(f: F): void {
  const ring = f.fight.ring!;
  const out = Math.atan2(f.body.pos.y - ring.y, f.body.pos.x - ring.x);
  rideTo(f, at(ring, out + Math.PI, ring.r / 2));
}

/**
 * The rider chases: he rides where the Runner rode a few ticks ago, nearer than every card's range (half
 * the least of them behind it).
 */
function chaser(f: F): () => void {
  const trail: Vec[] = [];
  const nearest = Math.min(...(['R1', 'R2', 'R3', 'R4'] as const).map((c) => kitCardNumber(c, 'When', 'within_L')));
  const lag = Math.max(1, Math.round((nearest / 2 / run(f)) * f.data.stepHz));
  return () => {
    trail.push({ ...f.body.pos });
    if (trail.length > lag) rideTo(f, trail[trail.length - 1 - lag]!);
  };
}

/** Play the loop, the rider chasing, until the Runner flees at the place of an attack with the rider far off. */
function reach(f: F, attack: string): void {
  const place = placeOf(f, attack);
  const chase = chaser(f);
  until(f, () => {
    const o = own(f);
    if (o.step === place && o.phase === 'run') return true;
    if ((o.step === place - 1 && o.phase === 'rest') || o.phase === 'start') park(f);
    else chase();
    return false;
  }, `the place of ${attack}`);
}

/** Set the scene: the Runner stands at a place and the rider at another. */
function stage(f: F, body: Vec, rider: Vec): void {
  f.body.pos = { ...body };
  f.body.prev = { ...body };
  rideTo(f, rider);
}

/** The scene of most cards: the Runner in the middle of the ring, the rider behind it at a distance. */
function behindIt(f: F, away: number): { lock: Vec; rider: Vec; head: number } {
  const lock = middle(f);
  const head = own(f).head;
  const rider = at(lock, head + Math.PI, away);
  stage(f, lock, rider);
  return { lock, rider, head };
}

describe('card R1, Caltrop Spill (l.553 to l.562)', () => {
  function toCaltrop(f: F) {
    reach(f, 'caltrop');
    const scene = behindIt(f, kitCardNumber('R1', 'When', 'within_L') / 2);
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('caltrop');
    return scene;
  }

  it('is the first of the loop, played when the rider is behind it within the card\'s range: the card\'s count of Landing rings of its radius in a line behind it, rim to rim, for the card\'s time, locked while the run goes on', () => {
    const f = fixture();
    const { lock, head } = toCaltrop(f);
    const count = countOf('R1', 'Landing rings');
    const radius = kitCardNumber('R1', 'Tell', 'radius_L');
    const spacing = n(f, 'runner.caltrop.spacing_L');
    // The plan's own sum: the rings touch rim to rim and make a line of the card's length (l.556).
    expect(spacing).toBeCloseTo(radius + radius, 9);
    expect(count * spacing).toBeCloseTo(kitCardNumber('R1', 'Tell', 'long_L'), 9);
    expect(own(f).hazards).toHaveLength(count);
    const back = at(lock, head + Math.PI, f.body.hurtRadius);
    own(f).hazards.forEach((id, k) => {
      const h = hazardById(f, id);
      expect(h.attack).toBe('Caltrop Spill');
      expect(h.owner).toBe('boss');
      expect(h.ownerId).toBe(f.body.id);
      expect(h.phase).toBe('tell');
      expect(h.class).toBe('Graze');
      expect(h.raw).toBe(rawOfClass(f, 'Graze'));
      const where = at(back, head + Math.PI, radius + k * spacing);
      const shape = h.shape as Shape & { kind: 'circle' };
      expect(shape.kind).toBe('circle');
      expect(shape.x).toBeCloseTo(where.x, 9);
      expect(shape.y).toBeCloseTo(where.y, 9);
      expect(shape.r).toBe(radius);
      // The tick the tell began is the tick before this one's end: its clock is whole.
      expect(h.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(kitCardNumber('R1', 'Tell', 'time_s') + extra(f)));
    });
    // The rings lock together and are checked as one mark.
    expect(f.calls.wayOut[f.calls.wayOut.length - 1]!.marks).toHaveLength(count);
    // Locked (l.152), and "0.9 s inside the run" (l.557): the marks stay and the Runner rides on at Run.
    const before = own(f).hazards.map((id) => structuredClone(hazardById(f, id).shape));
    const from = { ...f.body.pos };
    const tellTicks = 7;
    ticks(f, tellTicks);
    expect(own(f).phase).toBe('tell');
    expect(own(f).hazards.map((id) => hazardById(f, id).shape)).toEqual(before);
    expect(Math.hypot(f.body.pos.x - from.x, f.body.pos.y - from.y)).toBeCloseTo((run(f) * tellTicks) / f.data.stepHz, 6);
  });

  it('strikes when the tell ends: the caltrops lie for the card\'s time and hurt, Graze, for as long; no recovery, the rest follows at once', () => {
    const f = fixture();
    toCaltrop(f);
    const ids = [...own(f).hazards];
    const liveAt = hazardById(f, ids[0]!).liveAt;
    until(f, () => f.state.clock.tick === liveAt, 'the strike');
    for (const id of ids) {
      const h = hazardById(f, id);
      expect(h.phase).toBe('live');
      expect(h.once).toBe(false);
      expect(h.endAt - liveAt).toBe(f.ctx.ticks(kitCardNumber('R1', 'Strike', 'for_s')));
    }
    // "Recovery: none; the run goes on" (l.559).
    expect(own(f).phase).toBe('rest');
    expect(own(f).attack).toBe('');
    expect(own(f).until - f.state.clock.tick).toBe(restTicks(f));
    expect(own(f).patches.map((p) => p.id)).toEqual(ids);
    // They lie for their time and are taken up.
    park(f);
    const endAt = hazardById(f, ids[0]!).endAt;
    until(f, () => f.state.clock.tick === endAt - 1, 'the last tick of the patches');
    for (const id of ids) expect(hazardById(f, id).phase).toBe('live');
    tick(f);
    for (const id of ids) expect(hazardById(f, id).phase).toBe('spent');
    expect(own(f).patches).toHaveLength(0);
  });

  // The keeper's row O1467 (the lead's br211 of Dec 12, 2026: "the mark of kind patch on the two caltrop
  // patches"): the marks' painter paints a patch "only where a live round item's `mark` says `patch`", and
  // the caltrops said no word, so they were drawn "as the SAME generic live circle". The word is its maker's
  // to write (src/sim/contract/types.ts, DANGER_MARK_KINDS, 'patch': "lingering ground, printed as a disc";
  // "Patches that are ONE hit share Hazard.group, and the scene hands a painter those discs together").
  it('O1467: each caltrop of a spill prints the word of lingering ground, its own ring from the tick its tell begins to its end, and the rings of one spill are one cast', () => {
    for (const strong of [false, true]) {
      const f = fixture(strong);
      toCaltrop(f);
      const told = f.state.clock.tick;
      const ids = [...own(f).hazards];
      expect(ids.length).toBeGreaterThan(1);
      const printed = ids.map((id) => {
        const h = hazardById(f, id);
        expect(DANGER_MARK_KINDS).toContain(PATCH);
        expect(h.mark?.kind, `the word of the caltrop ${id}`).toBe(PATCH);
        // The print is the ring that hurts, a thing of the mark's own (no shape shared with what hurts).
        expect(h.mark?.shape).toEqual(h.shape);
        expect(h.mark?.shape).not.toBe(h.shape);
        expect(h.mark?.from).toBe(told);
        expect(h.mark?.preview).toBeUndefined();
        // One spill is one cast: "one Graze at most once a second, on one shared clock" (l.158).
        expect(h.group).toBe(ids[0]);
        return structuredClone(h.mark);
      });
      // The word stands while they lie, as it was written.
      const endAt = hazardById(f, ids[0]!).endAt;
      park(f);
      until(f, () => f.state.clock.tick === endAt - 1, 'the last tick of the patches');
      ids.forEach((id, k) => {
        expect(hazardById(f, id).phase).toBe('live');
        expect(hazardById(f, id).mark).toEqual(printed[k]);
      });
    }
  });

  it('is not played while the rider is beyond its range: the Runner flees on at the loop\'s place', () => {
    const f = fixture();
    reach(f, 'caltrop');
    behindIt(f, kitCardNumber('R1', 'When', 'within_L') + f.body.hurtRadius);
    tick(f);
    expect(own(f).phase).toBe('run');
    expect(standing(f)).toHaveLength(0);
    // One stride of the Runner's is shorter than the knight's: he rides into its range and it plays the card.
    behindIt(f, kitCardNumber('R1', 'When', 'within_L') - NEAR);
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('caltrop');
  });

  it('lays a ring that lies across the ring wall and none that lies wholly beyond it (l.154; the manager\'s mail BUILD-22)', () => {
    const f = fixture();
    reach(f, 'caltrop');
    const ring = f.fight.ring!;
    const radius = kitCardNumber('R1', 'Tell', 'radius_L');
    // It heads for the ring's middle, the back edge of its body half a ring's radius inside the wall: the
    // row behind it runs straight out through the wall. The first ring's middle lies beyond the wall and
    // its rim reaches in; the rings after it lie wholly beyond.
    const body = { x: ring.x + ring.r - radius / 2 - f.body.hurtRadius, y: ring.y };
    own(f).head = Math.PI;
    stage(f, body, { x: body.x + NEAR, y: body.y + kitCardNumber('R1', 'When', 'within_L') / 2 });
    tick(f);
    expect(own(f).attack).toBe('caltrop');
    expect(countOf('R1', 'Landing rings')).toBeGreaterThan(1);
    expect(own(f).hazards).toHaveLength(1);
    const shape = hazardById(f, own(f).hazards[0]!).shape as Shape & { kind: 'circle' };
    expect(shape.r).toBe(radius);
    expect(fromMiddle(f, shape)).toBeGreaterThan(ring.r);
    expect(fromMiddle(f, shape)).toBeLessThan(ring.r + radius);
    // The check for a way out was asked with that one ring.
    expect(f.calls.wayOut[f.calls.wayOut.length - 1]!.marks).toHaveLength(1);
  });

  it('hands its signature a ring that lies across the ring wall too: it stands among the solids (the manager\'s mail BUILD-22)', () => {
    const given: { x: number; y: number; r: number }[][] = [];
    const f = signed({
      spill: (_s, _c, _f, _b, rings) => {
        given.push(rings.map((r) => ({ ...r })));
        return { neutral: true, solidS: LIFE };
      },
    });
    reach(f, 'caltrop');
    const ring = f.fight.ring!;
    const radius = kitCardNumber('R1', 'Tell', 'radius_L');
    const body = { x: ring.x + ring.r - radius / 2 - f.body.hurtRadius, y: ring.y };
    own(f).head = Math.PI;
    stage(f, body, { x: body.x + NEAR, y: body.y + kitCardNumber('R1', 'When', 'within_L') / 2 });
    tick(f);
    expect(given).toHaveLength(1);
    expect(given[0]!).toHaveLength(1);
    expect(fromMiddle(f, given[0]![0]!)).toBeGreaterThan(ring.r);
    expect(fromMiddle(f, given[0]![0]!)).toBeLessThan(ring.r + radius);
    expect(own(f).solids.map((r) => ({ x: r.x, y: r.y, r: r.r }))).toEqual(given[0]!);
  });
});

describe('card R2, Knife Flick (l.565 to l.573)', () => {
  function toFlick(f: F) {
    reach(f, 'flick');
    const scene = behindIt(f, kitCardNumber('R2', 'When', 'within_L') / 2);
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('flick');
    return scene;
  }

  it('follows the Caltrop Spill and the rest: the card\'s count of Bolt lines of its width in a fan of its angle, backward at the rider, from its body\'s edge to the ring wall, for the card\'s time, checked as one mark', () => {
    const f = fixture();
    const { lock, rider } = toFlick(f);
    const count = countOf('R2', 'Bolt lines');
    const fan = radians(measureOf('R2', 'Tell', 'degree'));
    const ring = f.fight.ring!;
    const aim = Math.atan2(rider.y - lock.y, rider.x - lock.x);
    const origin = at(lock, aim, f.body.hurtRadius);
    expect(own(f).hazards).toHaveLength(count);
    own(f).hazards.forEach((id, k) => {
      const h = hazardById(f, id);
      expect(h.attack).toBe('Knife Flick');
      expect(h.phase).toBe('tell');
      expect(h.class).toBe('Hit');
      expect(h.raw).toBe(rawOfClass(f, 'Hit'));
      // A shot is spent by its first landed hit.
      expect(h.once).toBe(true);
      // The card's line, end to end: what is told of a Bolt line is a capsule, drawn in at both ends by half
      // the line's width (role.ts, boltTold; the lead's ruling of BUILD-36, 2), so its two rims are the
      // line's two ends (cardLane).
      expect(h.shape.kind).toBe('capsule');
      const shape = cardLane(h);
      expect(shape.r).toBe(kitCardNumber('R2', 'Tell', 'wide_L') / 2);
      expect(shape.x0).toBeCloseTo(origin.x, 9);
      expect(shape.y0).toBeCloseTo(origin.y, 9);
      // The first and the last line stand the card's angle apart, the middle one on the rider.
      sameWay(Math.atan2(shape.y1 - shape.y0, shape.x1 - shape.x0), aim + (k / (count - 1) - 1 / 2) * fan);
      // Drawn up to the ring wall (l.154).
      expect(fromMiddle(f, { x: shape.x1, y: shape.y1 })).toBeCloseTo(ring.r, 9);
      expect(h.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(kitCardNumber('R2', 'Tell', 'time_s') + extra(f)));
    });
    expect(f.calls.wayOut[f.calls.wayOut.length - 1]!.marks).toHaveLength(count);
    // "while keeping up the chase" (l.572): it rides on through the tell, and the lines stay.
    const before = own(f).hazards.map((id) => structuredClone(hazardById(f, id).shape));
    const from = { ...f.body.pos };
    ticks(f, 5);
    expect(own(f).hazards.map((id) => hazardById(f, id).shape)).toEqual(before);
    expect(Math.hypot(f.body.pos.x - from.x, f.body.pos.y - from.y)).toBeGreaterThan(0);
  });

  it('strikes for the card\'s time: each knife flies its whole line and hurts only where it is; then the card\'s recovery and the rest', () => {
    const f = fixture();
    toFlick(f);
    const ids = [...own(f).hazards];
    const lines = ids.map((id) => cardLane(hazardById(f, id)));
    untilPhase(f, 'strike', 'flick');
    const strike = f.ctx.ticks(kitCardDurationS('R2', 'Strike'));
    expect(own(f).until - own(f).from).toBe(strike);
    for (let t = 1; t <= strike; t++) {
      ids.forEach((id, k) => {
        const h = hazardById(f, id);
        const line = lines[k]!;
        expect(h.phase).toBe('live');
        const piece = h.shape as Shape & { kind: 'capsule' };
        const length = Math.hypot(line.x1 - line.x0, line.y1 - line.y0);
        // The piece of the line the knife flew through on this tick, with half its width before and behind
        // it as its body, and nothing of it behind the line's start or beyond its end (the lead's ruling of
        // BUILD-36, 2: the round ends drawn in).
        const reach = reachAlong(line, piece);
        expect(reach.back).toBeCloseTo(Math.max(0, (length * (t - 1)) / strike - line.r), 6);
        expect(reach.front).toBeCloseTo(Math.min(length, (length * t) / strike + line.r), 6);
        expect(reach.aside).toBeCloseTo(line.r, 9);
        // Where the knife has been, and where it is not yet, nothing hurts.
        if (t === strike) expect(inside(piece, { x: line.x0, y: line.y0 })).toBe(false);
        if (t === 1) expect(inside(piece, { x: line.x1, y: line.y1 })).toBe(false);
      });
      tick(f);
    }
    expect(own(f).phase).toBe('recovery');
    for (const id of ids) expect(hazardById(f, id).phase).toBe('spent');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(kitCardDurationS('R2', 'Recovery')));
    park(f);
    untilPhase(f, 'rest');
    expect(own(f).until - f.state.clock.tick).toBe(restTicks(f));
  });

  it('is the plain attack: played in the place of a card with no way out (l.144), and with none of its own the Runner rests (l.145)', () => {
    const f = fixture();
    reach(f, 'caltrop');
    // No place is clear of the caltrops' rings.
    f.answer = (marks) => (marks[0]!.kind === 'circle' ? false : undefined);
    behindIt(f, kitCardNumber('R1', 'When', 'within_L') / 2);
    tick(f);
    expect(own(f).attack).toBe('flick');
    expect(own(f).phase).toBe('tell');
    expect(own(f).step).toBe(placeOf(f, 'caltrop'));
    // Played with its own full tell (l.144).
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(kitCardNumber('R2', 'Tell', 'time_s') + extra(f)));
    // The loop goes on as written: after it the rest, then the place of the Knife Flick.
    park(f);
    untilPhase(f, 'rest');
    untilPhase(f, 'run');
    expect(own(f).step).toBe(placeOf(f, 'flick'));

    const g = fixture();
    reach(g, 'caltrop');
    g.answer = () => false;
    behindIt(g, kitCardNumber('R1', 'When', 'within_L') / 2);
    tick(g);
    expect(own(g).phase).toBe('rest');
    expect(own(g).attack).toBe('');
    expect(standing(g)).toHaveLength(0);
    expect(own(g).until - g.state.clock.tick).toBe(restTicks(g));
  });
});

describe('card R3, Wheel and Gore (l.575 to l.583)', () => {
  /** The Runner in the middle of the ring and the rider beside it, within the card's range. */
  function toGore(f: F, body = middle(f), angle = 2) {
    reach(f, 'gore');
    const rider = at(body, angle, kitCardNumber('R3', 'When', 'within_L') / 2);
    stage(f, body, rider);
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('gore');
    return { lock: body, rider, aim: angle, hazard: hazardById(f, own(f).hazards[0]!) };
  }

  it('is the loop\'s last, played when the rider is within the card\'s range: a Charge lane of the card\'s width and length from its front edge toward the rider, for runner.gore.tell_s, and it stands through the tell', () => {
    const f = fixture();
    const { lock, aim, hazard } = toGore(f);
    expect(own(f).hazards).toHaveLength(1);
    expect(hazard.attack).toBe('Wheel and Gore');
    expect(hazard.phase).toBe('tell');
    expect(hazard.class).toBe('Heavy');
    expect(hazard.raw).toBe(rawOfClass(f, 'Heavy'));
    const wide = kitCardNumber('R3', 'Tell', 'wide_L');
    const long = kitCardNumber('R3', 'Tell', 'long_L');
    // The card's rectangle, the contract's box (role.ts, laneTold; the keeper's row O783).
    const shape = hazard.shape as Extract<typeof hazard.shape, { kind: 'box' }>;
    expect(shape.kind).toBe('box');
    expect(shape.w).toBe(wide / 2);
    // The box's two ends are the lane's ends: it starts at the front edge and is the card's length long.
    const start = at(lock, aim, f.body.hurtRadius);
    const end = at(start, aim, long);
    // Its four corners are in it, each a hair inside: a lane hurts to its corners.
    for (const [from, along] of [[start, NEAR], [end, -NEAR]] as const) for (const side of [-1, 1]) {
      expect(inside(shape, at(at(from, aim, along), aim + (side * Math.PI) / 2, wide / 2 - NEAR))).toBe(true);
    }
    expect(inside(shape, at(start, aim, NEAR))).toBe(true);
    expect(inside(shape, at(start, aim, -NEAR))).toBe(false);
    expect(inside(shape, at(end, aim, -NEAR))).toBe(true);
    expect(inside(shape, at(end, aim, NEAR))).toBe(false);
    expect(inside(shape, at(at(start, aim, long / 2), aim + Math.PI / 2, wide / 2 - NEAR))).toBe(true);
    expect(inside(shape, at(at(start, aim, long / 2), aim + Math.PI / 2, wide / 2 + NEAR))).toBe(false);
    expect(hazard.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'runner.gore.tell_s') + extra(f)));
    // "the boar plants its forefeet and wheels round" (l.579): it stands, turned to the rider, and the lane stays.
    sameWay(own(f).head, aim);
    const before = structuredClone(hazard.shape);
    rideTo(f, at(lock, aim + 1, 1));
    until(f, () => f.state.clock.tick === hazard.liveAt - 1, 'the last tick of the tell');
    expect(f.body.pos).toEqual(lock);
    expect(f.body.vel).toEqual({ x: 0, y: 0 });
    expect(hazard.shape).toEqual(before);
  });

  it('charges the lane in runner.gore.travel_s, only its leading edge hurting (boss_leading_edge_L deep), then stands open for runner.opening_s and runs again', () => {
    const f = fixture();
    const { lock, aim, hazard } = toGore(f);
    const long = kitCardNumber('R3', 'Tell', 'long_L');
    const wide = kitCardNumber('R3', 'Tell', 'wide_L');
    const deep = n(f, 'boss_leading_edge_L');
    untilPhase(f, 'strike', 'gore');
    const travel = f.ctx.ticks(n(f, 'runner.gore.travel_s'));
    expect(own(f).until - own(f).from).toBe(travel);
    const start = at(lock, aim, f.body.hurtRadius);
    for (let t = 1; t <= travel; t++) {
      expect(hazard.phase).toBe('live');
      const front = (long * t) / travel;
      // Its body has come as far as its front edge has.
      expect(f.body.pos.x).toBeCloseTo(at(lock, aim, front).x, 9);
      expect(f.body.pos.y).toBeCloseTo(at(lock, aim, front).y, 9);
      // The band: as wide as the lane, the setting's depth behind the front edge, and nothing behind that.
      // On the charge's first ticks, while the front has gone less than that depth, the band is cut at the
      // lane's start: nothing of it hurts behind the card's near end (the lead's ruling of BUILD-36, 1).
      const back = Math.max(0, front - deep);
      expect(inside(hazard.shape, at(start, aim, front - NEAR))).toBe(true);
      expect(inside(hazard.shape, at(start, aim, front + NEAR))).toBe(false);
      expect(inside(hazard.shape, at(start, aim, back + NEAR))).toBe(true);
      expect(inside(hazard.shape, at(start, aim, back - NEAR))).toBe(false);
      expect(inside(hazard.shape, at(start, aim, -NEAR))).toBe(false);
      expect(inside(hazard.shape, at(at(start, aim, (front + back) / 2), aim + Math.PI / 2, wide / 2 - NEAR))).toBe(true);
      expect(inside(hazard.shape, at(at(start, aim, (front + back) / 2), aim + Math.PI / 2, wide / 2 + NEAR))).toBe(false);
      tick(f);
    }
    // "Recovery: the opening (1.5 s), then it turns and runs" (l.581).
    expect(hazard.phase).toBe('spent');
    expect(own(f).phase).toBe('opening');
    expect(f.fight.open).toBe(true);
    const stood = { ...f.body.pos };
    const log = phaseLog(f, () => own(f).phase !== 'opening');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(n(f, 'runner.opening_s')));
    expect(f.body.prev).toEqual(stood);
    expect(f.fight.open).toBe(false);
    expect(own(f).loop).toBe(1);
    expect(own(f).step).toBe(0);
  });

  it('a lane that meets the ring wall is drawn up to it, and its travel is the shorter by as much (l.154)', () => {
    const f = fixture();
    const ring = f.fight.ring!;
    const long = kitCardNumber('R3', 'Tell', 'long_L');
    // It stands half a lane from the wall, the rider between it and the wall.
    const { lock, hazard } = toGore(f, { x: ring.x + ring.r - f.body.hurtRadius - long / 2, y: ring.y }, 0);
    const shape = hazard.shape as Extract<typeof hazard.shape, { kind: 'box' }>;
    expect(shape.kind).toBe('box');
    // The lane runs along x: the box's far end is its middle and its half length on.
    expect(shape.x + shape.hx).toBeCloseTo(ring.x + ring.r, 9);
    untilPhase(f, 'strike', 'gore');
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(n(f, 'runner.gore.travel_s') / 2));
    untilPhase(f, 'opening');
    // Its front edge stops at the wall.
    expect(f.body.pos.x - lock.x).toBeLessThanOrEqual(long / 2 + NEAR);
    expect(fromMiddle(f, f.body.pos)).toBeLessThanOrEqual(ring.r - f.body.radius + NEAR);
  });

  it('with no way out of its lane, the Knife Flick is played in its place and the opening follows it', () => {
    const f = fixture();
    reach(f, 'gore');
    f.answer = (marks) => (marks.length === 1 ? false : undefined);
    stage(f, middle(f), at(middle(f), 2, kitCardNumber('R3', 'When', 'within_L') / 2));
    tick(f);
    expect(own(f).attack).toBe('flick');
    expect(own(f).step).toBe(placeOf(f, 'gore'));
    untilPhase(f, 'opening');
    expect(f.fight.open).toBe(true);
  });
});

describe('card R4, Cart Fishtail (the stronger form; l.587 to l.595)', () => {
  function toCart(f: F) {
    reach(f, 'cart');
    // The rider rides behind the cart, within the card's range of it.
    const scene = behindIt(f, f.body.hurtRadius + kitCardNumber('R4', 'When', 'within_L') / 2);
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('cart');
    return { ...scene, hazard: hazardById(f, own(f).hazards[0]!) };
  }

  it('is not in the plain form\'s loop', () => {
    const f = fixture();
    expect(own(f).strong).toBe(false);
    expect(placeOf(f, 'cart')).toBe(-1);
    const chase = chaser(f);
    const log = phaseLog(f, () => {
      chase();
      return own(f).loop === 1;
    });
    expect(log.some((l) => l.attack === 'cart')).toBe(false);
  });

  it('follows the Knife Flick and its rest: a cone of the card\'s angle and reach behind the cart, for the card\'s time, locked while the run goes on', () => {
    const f = fixture(true);
    expect(own(f).strong).toBe(true);
    const { lock, head, hazard } = toCart(f);
    expect(own(f).step).toBe(placeOf(f, 'flick') + 1);
    expect(hazard.attack).toBe('Cart Fishtail');
    expect(hazard.phase).toBe('tell');
    expect(hazard.class).toBe('Heavy');
    expect(hazard.raw).toBe(rawOfClass(f, 'Heavy'));
    const back = at(lock, head + Math.PI, f.body.hurtRadius);
    const shape = hazard.shape as Shape & { kind: 'sector' };
    expect(shape.kind).toBe('sector');
    expect(shape.x).toBeCloseTo(back.x, 9);
    expect(shape.y).toBeCloseTo(back.y, 9);
    expect(shape.rInner).toBe(0);
    expect(shape.rOuter).toBe(kitCardNumber('R4', 'Tell', 'reach_L'));
    sameWay(shape.dir, head + Math.PI);
    expect(shape.halfAngle).toBeCloseTo(radians(measureOf('R4', 'Tell', 'degree')) / 2, 9);
    expect(hazard.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(kitCardNumber('R4', 'Tell', 'time_s') + extra(f)));
    const before = structuredClone(hazard.shape);
    const from = { ...f.body.pos };
    ticks(f, 5);
    expect(hazard.shape).toEqual(before);
    expect(Math.hypot(f.body.pos.x - from.x, f.body.pos.y - from.y)).toBeGreaterThan(0);
  });

  it('strikes for the card\'s time, Heavy, in the cone and not ahead of the cart; in its recovery the cart thumps down and spills the land\'s extra coins, counted in the fight\'s gold', () => {
    const f = fixture(true);
    const { lock, head, hazard } = toCart(f);
    untilPhase(f, 'strike', 'cart');
    expect(hazard.phase).toBe('live');
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(kitCardDurationS('R4', 'Strike')));
    const back = at(lock, head + Math.PI, f.body.hurtRadius);
    const reach_ = kitCardNumber('R4', 'Tell', 'reach_L');
    expect(inside(hazard.shape, at(back, head + Math.PI, reach_ - NEAR))).toBe(true);
    expect(inside(hazard.shape, at(back, head + Math.PI, reach_ + NEAR))).toBe(false);
    expect(inside(hazard.shape, at(back, head, NEAR))).toBe(false);
    expect(f.calls.placed).toHaveLength(0);
    untilPhase(f, 'recovery', 'cart');
    expect(hazard.phase).toBe('spent');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(kitCardDurationS('R4', 'Recovery')));
    // The Keep's card names them: fox.cart_thump.coins coins (LA1-borderland-keep.md l.181).
    const coins = n(f, 'fox.cart_thump.coins');
    expect(f.calls.placed).toHaveLength(coins);
    for (const thing of f.calls.placed) expect(thing).toMatchObject({ kind: 'coin', gold: n(f, 'coin'), line: 'coin' });
    expect(own(f).spilt).toBe(coins * n(f, 'coin'));
    park(f);
    untilPhase(f, 'rest');
    expect(own(f).until - f.state.clock.tick).toBe(restTicks(f));
  });

  // Card R4, Recovery (l.593 "then thumps down, spilling extra coins"), land by land: the data's view
  // runnerStrongerSpill names what each land's own card spills there, by the settings' names. A land whose
  // card says the recovery "uses the same spill" (boss-cards/LA2-blackwood-weald.md l.172, the Hart's Shrine
  // Swing) spills its kit health spill, pouches and coins both.
  it.each(levels.map((l) => l.number))('in land %i the cart\'s recovery spills what the land\'s own card names for it (the data\'s view runnerStrongerSpill)', (land) => {
    const f = roleFixture(runner, 'Runner', true, land);
    const named = runnerStrongerSpill(`LA${land}`);
    const pouches = named.settings.pouches === undefined ? 0 : n(f, named.settings.pouches);
    const coins = named.settings.coins === undefined ? 0 : n(f, named.settings.coins);
    // Every land's card names a thing spilt there: a view that named none would make this test say nothing.
    expect(pouches + coins).toBeGreaterThan(0);
    if (named.same) {
      const of = runnerLand(`LA${land}`).runner;
      expect(named.settings).toEqual({ pouches: `${of}.spill.pouches`, coins: `${of}.spill.coins` });
    }
    toCart(f);
    untilPhase(f, 'strike', 'cart');
    expect(f.calls.placed).toHaveLength(0);
    untilPhase(f, 'recovery', 'cart');
    const placed = f.calls.placed as { kind: string; gold: number; line: string }[];
    expect(placed.filter((thing) => thing.line === 'pouch')).toHaveLength(pouches);
    expect(placed.filter((thing) => thing.line === 'coin')).toHaveLength(coins);
    for (const thing of placed) expect(thing).toMatchObject({ kind: 'coin', gold: n(f, thing.line === 'pouch' ? 'pouch' : 'coin') });
    expect(own(f).spilt).toBe(pouches * n(f, 'pouch') + coins * n(f, 'coin'));
  });

  it('with no way out of its cone, the Knife Flick is played in its place', () => {
    const f = fixture(true);
    reach(f, 'cart');
    f.answer = (marks) => (marks[0]!.kind === 'sector' ? false : undefined);
    behindIt(f, f.body.hurtRadius + kitCardNumber('R4', 'When', 'within_L') / 2);
    tick(f);
    expect(own(f).attack).toBe('flick');
    expect(own(f).step).toBe(placeOf(f, 'cart'));
  });
});

describe('the Runner\'s run (l.540, l.541)', () => {
  it('fights in the larger ring, boss_arena_radius_runner_L', () => {
    const f = fixture();
    expect(f.fight.ring!.r).toBe(n(f, 'boss_arena_radius_runner_L'));
    expect(f.role.ringR(f.data)).toBe(n(f, 'boss_arena_radius_runner_L'));
  });

  it('runs at Run, straight away from the rider', () => {
    const f = fixture();
    reach(f, 'caltrop');
    const from = middle(f);
    const rider = at(from, 1, kitCardNumber('R1', 'When', 'within_L') + f.body.hurtRadius + 1);
    stage(f, from, rider);
    const some = 20;
    ticks(f, some);
    expect(own(f).phase).toBe('run');
    const to = at(from, 1 + Math.PI, (run(f) * some) / f.data.stepHz);
    expect(f.body.pos.x).toBeCloseTo(to.x, 6);
    expect(f.body.pos.y).toBeCloseTo(to.y, 6);
    expect(Math.hypot(f.body.vel.x, f.body.vel.y)).toBeCloseTo(run(f), 6);
    sameWay(own(f).head, 1 + Math.PI);
  });

  it('curves along the inside of the ring wall and never corners itself: a rider who rides straight at it never stops it', () => {
    const f = fixture();
    reach(f, 'caltrop');
    const ring = f.fight.ring!;
    const stride = run(f) / f.data.stepHz;
    // Beyond every card's range of it, on the line from the ring's middle through it: he drives it at the wall.
    const off = Math.max(...(['R1', 'R2', 'R3'] as const).map((c) => kitCardNumber(c, 'When', 'within_L'))) + f.body.hurtRadius + 1;
    let turned = 0;
    for (let i = 0; i < f.ctx.ticks(n(f, 'runner.escape_s') / 2); i++) {
      const out = Math.atan2(f.body.pos.y - ring.y, f.body.pos.x - ring.x);
      rideTo(f, at(f.body.pos, out + Math.PI, Math.min(off, fromMiddle(f, f.body.pos))));
      const before = { ...f.body.pos };
      tick(f);
      expect(own(f).phase).toBe('run');
      // It keeps its pace along the wall, but for what the wall's curve takes of a straight stride.
      expect(Math.hypot(f.body.pos.x - before.x, f.body.pos.y - before.y)).toBeGreaterThan(stride * (1 - stride / ring.r));
      expect(fromMiddle(f, f.body.pos)).toBeLessThanOrEqual(ring.r - f.body.radius + NEAR);
      turned += Math.atan2(Math.sin(Math.atan2(f.body.pos.y - ring.y, f.body.pos.x - ring.x) - out), Math.cos(Math.atan2(f.body.pos.y - ring.y, f.body.pos.x - ring.x) - out));
    }
    // It went round the wall one way and did not dither at one place.
    expect(Math.abs(turned)).toBeGreaterThan(Math.PI);
  });

  it('turns back along the wall when the rider cuts it off', () => {
    const f = fixture();
    reach(f, 'caltrop');
    const ring = f.fight.ring!;
    const out = Math.atan2(f.body.pos.y - ring.y, f.body.pos.x - ring.x);
    const far = kitCardNumber('R1', 'When', 'within_L') + f.body.hurtRadius + 1;
    // The rider stands on the wall ahead of it, the way the angle grows, then the other way: it rides from him.
    for (const side of [1, -1]) {
      const rider = at(ring, out + (side * far) / ring.r, ring.r - f.body.radius);
      stage(f, at(ring, out, ring.r - f.body.radius), rider);
      const gap = Math.hypot(f.body.pos.x - rider.x, f.body.pos.y - rider.y);
      ticks(f, 10);
      expect(own(f).turn).toBe(-side);
      expect(Math.hypot(f.body.pos.x - rider.x, f.body.pos.y - rider.y)).toBeGreaterThan(gap);
    }
  });

  it('every runner.burst_every_s it bursts to Sprint for runner.burst_s, and rides at Run between (l.541)', () => {
    const f = fixture();
    const every = f.ctx.ticks(n(f, 'runner.burst_every_s'));
    const lasts = f.ctx.ticks(n(f, 'runner.burst_s'));
    const atRun = run(f) / f.data.stepHz;
    const atSprint = sprint(f) / f.data.stepHz;
    expect(atSprint).toBeGreaterThan(atRun);
    // The rider keeps as far off as the ring lets him: no card is played, it flees on.
    park(f);
    tick(f);
    const began: number[] = [];
    let fast = 0;
    // Long enough for two whole bursts.
    for (let i = 0; i < 2 * every + lasts; i++) {
      park(f);
      const before = { ...f.body.pos };
      const was = own(f).burstLeft;
      tick(f);
      expect(own(f).phase).toBe('run');
      const moved = Math.hypot(f.body.pos.x - before.x, f.body.pos.y - before.y);
      if (own(f).burstLeft > 0) {
        fast += 1;
        if (was === 0) began.push(i);
        // At Sprint, but for what the wall's curve takes of a straight stride.
        expect(moved).toBeGreaterThan(atRun);
        expect(moved).toBeLessThanOrEqual(atSprint + NEAR * atSprint);
      } else {
        expect(moved).toBeLessThanOrEqual(atRun + NEAR * atRun);
      }
    }
    expect(began).toHaveLength(2);
    expect(began[1]! - began[0]!).toBe(every);
    expect(fast).toBe(2 * lasts);
  });

  it('at runner.helpers_at_s of live fight the land\'s Pack Flankers are let loose, up to the cap, through the ring wall on the rider\'s two flanks, once (l.546)', () => {
    const f = fixture();
    const ring = f.fight.ring!;
    const cap = bossHelperCap('Runner');
    const last = f.ctx.ticks(n(f, 'runner.helpers_at_s')) - 1;
    until(f, () => {
      park(f);
      return own(f).lived === last;
    }, 'the tick before the helpers');
    expect(f.calls.helpers).toHaveLength(0);
    const rider = { ...f.state.rider.pos };
    const from = { ...f.body.pos };
    tick(f);
    expect(f.calls.helpers).toHaveLength(cap);
    const along = { x: rider.x - from.x, y: rider.y - from.y };
    const sides = f.calls.helpers.map((h) => {
      expect(h.behaviour).toBe('Pack Flanker');
      // On the ring wall, on the line through the rider at right angles to the line from the Runner to him.
      expect(fromMiddle(f, h.mark)).toBeCloseTo(ring.r, 6);
      expect((h.mark.x - rider.x) * along.x + (h.mark.y - rider.y) * along.y).toBeCloseTo(0, 6);
      return Math.sign((h.mark.x - rider.x) * -along.y + (h.mark.y - rider.y) * along.x);
    });
    // One on each of his flanks.
    expect([...sides].sort()).toEqual([-1, 1]);
    expect(f.state.enemies.filter((e) => e.form === 'helper')).toHaveLength(cap);
    // Once: no more come while the fight goes on.
    for (let i = 0; i < f.ctx.ticks(n(f, 'runner.burst_every_s')); i++) {
      park(f);
      tick(f);
    }
    expect(f.calls.helpers).toHaveLength(cap);
  });
});

describe('the Runner\'s escape (l.542, l.543)', () => {
  /** The escape clock stands a tick before its end. */
  function lastTick(f: F): void {
    own(f).lived = f.ctx.ticks(n(f, 'runner.escape_s')) - 1;
  }

  it('after runner.escape_s of live fight it rides at Run for the gate farthest from the knight, top or bottom, and is away when it stands at it', () => {
    const f = fixture();
    const ring = f.fight.ring!;
    // The rider keeps as far off as the ring lets him: no card is played.
    const last = f.ctx.ticks(n(f, 'runner.escape_s')) - 1;
    const ran = until(f, () => {
      park(f);
      return own(f).lived === last;
    }, 'the last tick of the escape clock');
    // The first tick is the entry's end, before the fight's clock runs.
    expect(ran - 1).toBe(last);
    expect(own(f).phase).toBe('run');
    expect(own(f).leaving).toBe(false);
    expect(own(f).gate).toBe(null);
    // The Runner in the middle and the rider nearer the top of the ring: the bottom gate is the farther.
    stage(f, middle(f), { x: ring.x, y: ring.y - ring.r / 2 });
    tick(f);
    expect(own(f).leaving).toBe(true);
    expect(own(f).phase).toBe('gate');
    // y grows down the screen: the bottom gate is where y is most.
    const gate = own(f).gate!;
    expect(gate.x).toBeCloseTo(ring.x, 9);
    expect(gate.y).toBeCloseTo(ring.y + ring.r, 9);
    const under = { x: ring.x, y: ring.y + ring.r - f.body.radius };
    let away = Math.hypot(f.body.pos.x - under.x, f.body.pos.y - under.y);
    while (own(f).phase === 'gate') {
      tick(f);
      const now = Math.hypot(f.body.pos.x - under.x, f.body.pos.y - under.y);
      // Straight for the gate at Run, "with its usual Sprint bursts" (l.542).
      const stride = (own(f).burstLeft > 0 ? sprint(f) : run(f)) / f.data.stepHz;
      expect(away - now).toBeCloseTo(Math.min(stride, away), 6);
      away = now;
      expect(standing(f)).toHaveLength(0);
    }
    expect(own(f).phase).toBe('gone');
    expect(own(f).escaped).toBe(true);
    expect(f.body.pos.x).toBeCloseTo(under.x, 9);
    expect(f.body.pos.y).toBeCloseTo(under.y, 9);
    // It stands there for the frame to take out, and its bag can be saved.
    ticks(f, 3);
    expect(f.body.vel).toEqual({ x: 0, y: 0 });
    expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
  });

  it('picks the top gate when the knight is nearer the bottom', () => {
    const f = fixture();
    const ring = f.fight.ring!;
    reach(f, 'caltrop');
    lastTick(f);
    rideTo(f, { x: ring.x, y: ring.y + ring.r / 2 });
    ticks(f, 2);
    expect(own(f).phase).toBe('gate');
    expect(own(f).gate!.y).toBeCloseTo(ring.y - ring.r, 9);
  });

  it('finishes the attack under way and starts no other: no rest follows the Knife Flick, and no card is played on the way to the gate', () => {
    const f = fixture();
    reach(f, 'flick');
    behindIt(f, kitCardNumber('R2', 'When', 'within_L') / 2);
    tick(f);
    expect(own(f).attack).toBe('flick');
    lastTick(f);
    const chase = chaser(f);
    const log = phaseLog(f, () => {
      chase();
      return own(f).phase === 'gone';
    });
    expect(log.map((l) => `${l.phase} ${l.attack}`.trim())).toEqual(['tell flick', 'strike flick', 'recovery flick', 'gate']);
  });

  it('has no opening while it is running for the gate (l.550): after the Wheel and Gore it rides at once, and an opening under way closes', () => {
    const f = fixture();
    reach(f, 'gore');
    stage(f, middle(f), at(middle(f), 2, kitCardNumber('R3', 'When', 'within_L') / 2));
    tick(f);
    expect(own(f).attack).toBe('gore');
    lastTick(f);
    const log = phaseLog(f, () => own(f).phase === 'gone');
    expect(log.map((l) => `${l.phase} ${l.attack}`.trim())).toEqual(['tell gore', 'strike gore', 'gate']);
    expect(f.ctx.events.some((e) => e.type === 'bossOpen')).toBe(false);

    const g = fixture();
    reach(g, 'gore');
    stage(g, middle(g), at(middle(g), 2, kitCardNumber('R3', 'When', 'within_L') / 2));
    tick(g);
    untilPhase(g, 'opening');
    expect(g.fight.open).toBe(true);
    lastTick(g);
    ticks(g, 2);
    expect(own(g).phase).toBe('gate');
    expect(g.fight.open).toBe(false);
  });

  it('its clock stands while the Runner cannot be hit (LR63)', () => {
    const f = fixture();
    reach(f, 'caltrop');
    const lived = own(f).lived;
    f.body.targetable = false;
    ticks(f, 9);
    expect(own(f).lived).toBe(lived);
    f.body.targetable = true;
    ticks(f, 9);
    expect(own(f).lived).toBe(lived + 9);
  });

  it('the ring holds its two gates, up and down the screen, both barred (l.540); when the time runs out the one farthest from the knight unbars (l.542), and it is the one the Runner rides for', () => {
    const f = fixture();
    const ring = f.fight.ring!;
    tick(f);
    expect(ring.gates).toEqual(runnerGates());
    expect(ring.gates!.map((g) => g.open)).toEqual([false, false]);
    // Each stands on the wall straight up and straight down from the ring's middle; up is where y is least.
    const places = ring.gates!.map((g) => ({ x: ring.x + Math.cos(g.dir) * ring.r, y: ring.y + Math.sin(g.dir) * ring.r }));
    expect(places[0]!.x).toBeCloseTo(ring.x, 9);
    expect(places[0]!.y).toBeCloseTo(ring.y - ring.r, 9);
    expect(places[1]!.x).toBeCloseTo(ring.x, 9);
    expect(places[1]!.y).toBeCloseTo(ring.y + ring.r, 9);
    reach(f, 'caltrop');
    expect(ring.gates!.map((g) => g.open)).toEqual([false, false]);
    // The knight in the lower half: the gate at the top is the farthest.
    rideTo(f, { x: ring.x, y: ring.y + ring.r / 2 });
    lastTick(f);
    until(f, () => own(f).phase === 'gate', 'the ride for the gate');
    expect(ring.gates!.map((g) => g.open)).toEqual([true, false]);
    expect(own(f).gate!.x).toBeCloseTo(places[0]!.x, 9);
    expect(own(f).gate!.y).toBeCloseTo(places[0]!.y, 9);
    expect(JSON.parse(JSON.stringify(ring.gates))).toEqual(ring.gates);

    const g = fixture();
    reach(g, 'caltrop');
    rideTo(g, { x: g.fight.ring!.x, y: g.fight.ring!.y - g.fight.ring!.r / 2 });
    lastTick(g);
    until(g, () => own(g).phase === 'gate', 'the ride for the gate');
    expect(g.fight.ring!.gates!.map((x) => x.open)).toEqual([false, true]);
  });

  it('the fight says the ticks left before it leaves (the escape bar, l.542): runner.escape_s less the ticks its clock has run; it stands while the Runner cannot be hit (LR63) and is nothing once the time is out', () => {
    const f = fixture();
    const whole = f.ctx.ticks(n(f, 'runner.escape_s'));
    tick(f);
    expect(f.fight.escapeLeft).toBe(whole - own(f).lived);
    reach(f, 'caltrop');
    const left = f.fight.escapeLeft!;
    expect(left).toBe(whole - own(f).lived);
    ticks(f, 9);
    expect(f.fight.escapeLeft).toBe(left - 9);
    f.body.targetable = false;
    ticks(f, 9);
    expect(f.fight.escapeLeft).toBe(left - 9);
    f.body.targetable = true;
    lastTick(f);
    until(f, () => own(f).phase === 'gate', 'the ride for the gate');
    expect(f.fight.escapeLeft).toBe(0);
    until(f, () => own(f).phase === 'gone', 'the gate');
    expect(f.fight.escapeLeft).toBe(0);
    expect(own(f).escaped).toBe(true);
  });

  it('it steers round a solid block in its way to the gate, along the block\'s edge (l.542), and is away at the gate: the block is the test\'s own, laid on its straight way (a ring locks clear of solid props, kit/addenda/007, so no field lays one there)', () => {
    const ride = (block: boolean) => {
      const f = fixture();
      const ring = f.fight.ring!;
      reach(f, 'caltrop');
      rideTo(f, { x: ring.x, y: ring.y + ring.r / 2 });
      lastTick(f);
      until(f, () => own(f).phase === 'gate', 'the ride for the gate');
      // Where it is through the gate: its body at the wall there.
      const out = (ring.r - f.body.radius) / ring.r;
      const gate = { x: ring.x + (own(f).gate!.x - ring.x) * out, y: ring.y + (own(f).gate!.y - ring.y) * out };
      const from = { x: f.body.pos.x, y: f.body.pos.y };
      const whole = Math.hypot(gate.x - from.x, gate.y - from.y);
      const ux = (gate.x - from.x) / whole;
      const uy = (gate.y - from.y) / whole;
      const r = n(f, 'prop_medium_radius_L');
      // The block: a round prop of the data's medium size, its middle on the straight way, half the way along.
      const solid: Solid = { id: 1, class: 'medium', shape: solidCircle(from.x + (ux * whole) / 2, from.y + (uy * whole) / 2, r) };
      // The condition this test asks about: the block stands whole between the boar and the gate, touching neither.
      expect(whole / 2).toBeGreaterThan(r + f.body.radius + f.body.radius);
      if (block) f.state.field.solids = [solid];
      let ticksRidden = 0;
      let aside = 0;
      let least = Infinity;
      while (own(f).phase === 'gate') {
        tick(f);
        ticksRidden += 1;
        expect(ticksRidden).toBeLessThan(f.ctx.ticks(n(f, 'runner.escape_s')));
        least = Math.min(least, solidGap(solid.shape, f.body.pos.x, f.body.pos.y, f.body.radius));
        aside = Math.max(aside, Math.abs((f.body.pos.x - from.x) * -uy + (f.body.pos.y - from.y) * ux));
      }
      return { f, ticksRidden, aside, least, reach: r + f.body.radius };
    };
    const open = ride(false);
    const round = ride(true);
    // With no block it rides straight through where the block would stand.
    expect(open.aside).toBeLessThan(NEAR);
    expect(open.least).toBeLessThan(0);
    // With the block: over it on no tick, aside of its straight way by the block's reach at the least, later at the gate, and away.
    expect(round.least).toBeGreaterThanOrEqual(-NEAR);
    expect(round.aside).toBeGreaterThanOrEqual(round.reach - NEAR);
    expect(round.ticksRidden).toBeGreaterThan(open.ticksRidden);
    for (const x of [open, round]) {
      expect(own(x.f).phase).toBe('gone');
      expect(own(x.f).escaped).toBe(true);
    }
  });
});

describe('the Runner\'s gold (l.544, l.545)', () => {
  /** It loses so many fifths of its health in one hit. */
  function lose(f: F, parts: number): void {
    f.body.hp = HEALTH - (HEALTH * parts * n(f, 'runner.spill_every_share'));
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 0);
  }

  it('each fifth of its health lost spills the land\'s pouches and coins behind it, once', () => {
    const f = fixture();
    reach(f, 'caltrop');
    const pouches = n(f, 'fox.spill.pouches');
    const coins = n(f, 'fox.spill.coins');
    // A hit short of the first fifth spills nothing.
    f.body.hp = HEALTH - (HEALTH * n(f, 'runner.spill_every_share')) / 2;
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 0);
    expect(f.calls.placed).toHaveLength(0);
    lose(f, 1);
    const placed = f.calls.placed as { kind: string; pos: Vec; gold: number; line: string }[];
    expect(placed).toHaveLength(pouches + coins);
    expect(placed.filter((t) => t.line === 'pouch' && t.gold === n(f, 'pouch') && t.kind === 'coin')).toHaveLength(pouches);
    expect(placed.filter((t) => t.line === 'coin' && t.gold === n(f, 'coin') && t.kind === 'coin')).toHaveLength(coins);
    // "a spray of coins behind it": none ahead of its middle, each at its own place.
    const head = { x: Math.cos(own(f).head), y: Math.sin(own(f).head) };
    for (const t of placed) expect((t.pos.x - f.body.pos.x) * head.x + (t.pos.y - f.body.pos.y) * head.y).toBeLessThanOrEqual(NEAR);
    expect(new Set(placed.map((t) => `${t.pos.x},${t.pos.y}`)).size).toBe(placed.length);
    expect(own(f).spilt).toBe(pouches * n(f, 'pouch') + coins * n(f, 'coin'));
    // The same fifth pays once; a hit that takes two more fifths pays two spills.
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 0);
    expect(placed).toHaveLength(pouches + coins);
    lose(f, 3);
    expect(placed).toHaveLength(3 * (pouches + coins));
    expect(own(f).spills).toBe(3);
  });

  it('a coin event past runner.trail_gold_cap spills nothing', () => {
    const f = fixture();
    reach(f, 'caltrop');
    const one = n(f, 'fox.spill.pouches') * n(f, 'pouch') + n(f, 'fox.spill.coins') * n(f, 'coin');
    // The fight has spilled so much that one more spill would pass the cap by one coin.
    own(f).spilt = n(f, 'runner.trail_gold_cap') - one + n(f, 'coin');
    lose(f, 1);
    expect(f.calls.placed).toHaveLength(0);
    // And one that just fits is spilled.
    own(f).spilt = n(f, 'runner.trail_gold_cap') - one;
    lose(f, 2);
    expect(f.calls.placed).toHaveLength(n(f, 'fox.spill.pouches') + n(f, 'fox.spill.coins'));
    expect(own(f).spilt).toBe(n(f, 'runner.trail_gold_cap'));
  });
});

describe('the Runner\'s gold on a share the plan does not hold (the lead\'s order of Dec 4, 2026, 2:02 PM MT)', () => {
  /**
   * The most turns the spill's count may take in one hit before the test calls it endless: a limit of the
   * test, far above the turns of any spill the cap leaves room for. No number of the game.
   */
  const TURNS = 100_000;
  /** The fixture's data with the test's own share under the spill's name: the condition the test sets. */
  function shared(f: F, value: number): void {
    const real = f.ctx.data;
    (f.ctx as { data: typeof real }).data = { ...real, number: (asked) => (asked === 'runner.spill_every_share' ? value : real.number(asked)) };
  }
  /** The bag's count of spills behind a counter of its writes: the test's own bound on a loop that would not end. */
  function counted(f: F): { turns: number } {
    const seen = { turns: 0 };
    const bag = own(f) as unknown as Record<string, unknown>;
    let spills = own(f).spills;
    Object.defineProperty(bag, 'spills', {
      enumerable: true, configurable: true,
      get: () => spills,
      set: (v: number) => {
        seen.turns += 1;
        if (seen.turns > TURNS) throw new Error(`the spill's count took more than ${TURNS} turns in one hit`);
        spills = v;
      },
    });
    return seen;
  }

  it.each([['0', 0], ['1e-9', 1e-9], ['no number (NaN)', Number.NaN]])('a share of %s: the count of one hit ends by its own bound, the gold stays in runner.trail_gold_cap, and the bag can be saved', (_name, share) => {
    const f = fixture();
    reach(f, 'caltrop');
    shared(f, share);
    const seen = counted(f);
    // One hit that takes all but a part of its health.
    f.body.hp = HEALTH / TURNS;
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 0);
    const placed = f.calls.placed as { gold: number }[];
    const cap = n(f, 'runner.trail_gold_cap');
    const one = n(f, 'fox.spill.pouches') * n(f, 'pouch') + n(f, 'fox.spill.coins') * n(f, 'coin');
    expect(one).toBeGreaterThan(0);
    expect(placed.reduce((sum, t) => sum + t.gold, 0)).toBeLessThanOrEqual(cap);
    expect(own(f).spilt).toBeLessThanOrEqual(cap);
    // A share that names a whole count of parts pays every spill the cap has room for and no more turns
    // than that and one; a share that names none (0, no number) spills nothing.
    if (Number.isFinite(Math.round(1 / share))) {
      expect(placed).toHaveLength(Math.floor(cap / one) * (n(f, 'fox.spill.pouches') + n(f, 'fox.spill.coins')));
      expect(seen.turns).toBeLessThanOrEqual(Math.floor(cap / one) + 1);
    } else {
      expect(placed).toHaveLength(0);
      expect(seen.turns).toBe(0);
    }
    expect(Number.isFinite(own(f).spills)).toBe(true);
    expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
    // A second hit on the same health takes no turn that pays.
    const before = placed.length;
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 0);
    expect(placed).toHaveLength(before);
  });

  it('at the plan\'s own share nothing moves: a hit past the cap counts its parts as it did, one by one or at once', () => {
    const f = fixture();
    reach(f, 'caltrop');
    const one = n(f, 'fox.spill.pouches') * n(f, 'pouch') + n(f, 'fox.spill.coins') * n(f, 'coin');
    const parts = Math.round(1 / n(f, 'runner.spill_every_share'));
    own(f).spilt = n(f, 'runner.trail_gold_cap') - one + n(f, 'coin');
    for (let k = 1; k <= parts; k++) {
      f.body.hp = HEALTH - (HEALTH * k * n(f, 'runner.spill_every_share'));
      f.role.hit!(f.state, f.ctx, f.fight, f.body, 0);
      expect(own(f).spills).toBe(k);
    }
    expect(f.calls.placed).toHaveLength(0);
    const g = fixture();
    reach(g, 'caltrop');
    own(g).spilt = n(g, 'runner.trail_gold_cap') - one + n(g, 'coin');
    g.body.hp = HEALTH / TURNS;
    g.role.hit!(g.state, g.ctx, g.fight, g.body, 0);
    expect(own(g).spills).toBe(parts - 1);
    expect(g.calls.placed).toHaveLength(0);
  });
});

describe('the Runner\'s loop (l.550, l.552)', () => {
  it('plays Caltrop Spill, rest, Knife Flick, rest, Wheel and Gore, opening with the rider at its heels', () => {
    const f = fixture();
    const chase = chaser(f);
    const log = phaseLog(f, () => {
      chase();
      return own(f).loop === 1;
    });
    expect(log.map((l) => `${l.phase} ${l.attack}`.trim()).filter((p) => p !== 'start' && p !== 'run')).toEqual([
      'tell caltrop', 'rest',
      'tell flick', 'strike flick', 'recovery flick', 'rest',
      'tell gore', 'strike gore',
      'opening',
    ]);
  });

  it('the stronger form plays the Cart Fishtail and a rest after the Knife Flick\'s rest', () => {
    const f = fixture(true);
    const chase = chaser(f);
    const log = phaseLog(f, () => {
      chase();
      return own(f).loop === 1;
    });
    expect(log.map((l) => `${l.phase} ${l.attack}`.trim()).filter((p) => p !== 'start' && p !== 'run')).toEqual([
      'tell caltrop', 'rest',
      'tell flick', 'strike flick', 'recovery flick', 'rest',
      'tell cart', 'strike cart', 'recovery cart', 'rest',
      'tell gore', 'strike gore',
      'opening',
    ]);
  });

  it('the second loop tells plain', () => {
    const f = fixture();
    const chase = chaser(f);
    until(f, () => {
      chase();
      return own(f).loop === 1 && own(f).phase === 'tell';
    }, 'the second loop\'s first tell');
    expect(own(f).attack).toBe('caltrop');
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(kitCardNumber('R1', 'Tell', 'time_s')));
  });

  it('stays inside the ring wall through two loops, and writes a bag that can be saved', () => {
    const f = fixture(true);
    const chase = chaser(f);
    const ring = f.fight.ring!;
    for (let i = 0; own(f).loop < 2; i++) {
      chase();
      tick(f);
      expect(fromMiddle(f, f.body.pos)).toBeLessThanOrEqual(ring.r - f.body.radius + NEAR);
      if (i % 7 === 0) expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
    }
  });

  it('at a Rise again spends its marks and leaves its caltrops that landed lying (l.196 "caltrop patches stay"; row O3173), closes its opening, rests the seconds given and starts the loop again with plain tells; its clock keeps its count', () => {
    const f = fixture();
    reach(f, 'flick');
    // The caltrops of the first place still lie, and nothing else of it stands.
    const lay = standing(f);
    expect(lay.length).toBeGreaterThan(0);
    expect(lay.every((h) => h.phase === 'live' && !h.once)).toBe(true);
    expect(own(f).patches.map((p) => p.id)).toEqual(lay.map((h) => h.id));
    const ends = lay.map((h) => h.endAt);
    const seconds = n(f, 'revive_boss_rest_s');
    const lived = own(f).lived;
    f.role.rest(f.state, f.ctx, f.fight, f.body, seconds);
    // They lie on, live, with the end they had, and the bag keeps them (tests/sim/boss/rise-lying-ground.test.ts
    // holds their end, and a spill still in its tell).
    expect(standing(f)).toEqual(lay);
    expect(lay.map((h) => h.phase)).toEqual(lay.map(() => 'live'));
    expect(lay.map((h) => h.endAt)).toEqual(ends);
    expect(own(f).patches.map((p) => p.id)).toEqual(lay.map((h) => h.id));
    park(f);
    const log = phaseLog(f, () => own(f).phase !== 'rest');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(seconds));
    expect(own(f).phase).toBe('run');
    expect(own(f).step).toBe(0);
    expect(own(f).lived).toBe(lived + f.ctx.ticks(seconds));
    behindIt(f, kitCardNumber('R1', 'When', 'within_L') / 2);
    tick(f);
    expect(own(f).attack).toBe('caltrop');
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(kitCardNumber('R1', 'Tell', 'time_s')));

    const g = fixture();
    reach(g, 'gore');
    stage(g, middle(g), at(middle(g), 2, kitCardNumber('R3', 'When', 'within_L') / 2));
    untilPhase(g, 'opening');
    g.role.rest(g.state, g.ctx, g.fight, g.body, seconds);
    expect(g.fight.open).toBe(false);
  });

  it('a Freeze holds its run and its opening, which is longer by the hold, and holds no tell (LR67)', () => {
    const f = fixture();
    reach(f, 'gore');
    // Its run is held: it stands for the freeze.
    const stood = { ...f.body.pos };
    const hold = 9;
    f.body.stunUntil = f.state.clock.tick + 1 + hold;
    ticks(f, hold);
    expect(f.body.pos).toEqual(stood);
    tick(f);
    expect(f.body.pos).not.toEqual(stood);
    // A tell is not held.
    stage(f, middle(f), at(middle(f), 2, kitCardNumber('R3', 'When', 'within_L') / 2));
    tick(f);
    const h = hazardById(f, own(f).hazards[0]!);
    f.body.stunUntil = f.state.clock.tick + 5;
    untilPhase(f, 'strike', 'gore');
    expect(f.state.clock.tick).toBe(h.liveAt);
    untilPhase(f, 'opening');
    // The ticks after this one and before the freeze's end are held.
    f.body.stunUntil = f.state.clock.tick + 1 + hold;
    const log = phaseLog(f, () => own(f).phase !== 'opening');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(n(f, 'runner.opening_s')) + hold);
  });

  it('touching any number of the caltrop patches of one spill is one Graze at most once in lingering_ground_every_s, on one shared clock (l.158); another spill has a clock of its own', () => {
    const f = fixture();
    reach(f, 'caltrop');
    behindIt(f, kitCardNumber('R1', 'When', 'within_L') / 2);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'caltrop' });
    const first = own(f).hazards.map((id) => hazardById(f, id));
    expect(first.length).toBeGreaterThan(1);
    // The rider's own reading of them: a hit when they go live, then one a clock's length, whatever he touches.
    const hits = sharedClock(f, first);
    const life = first[0]!.endAt - first[0]!.liveAt;
    expect(hits).toBe(Math.ceil(life / f.ctx.ticks(n(f, 'lingering_ground_every_s'))));
    // Another spill of the fight is another cast: its patches share a clock of their own.
    const chase = chaser(f);
    until(f, () => {
      const o = own(f);
      if (o.phase === 'tell' && o.attack === 'caltrop' && !o.hazards.includes(first[0]!.id)) return true;
      if (o.phase === 'run' && o.step === placeOf(f, 'caltrop')) behindIt(f, kitCardNumber('R1', 'When', 'within_L') / 2);
      else if (o.phase === 'rest' || o.phase === 'start') park(f);
      else chase();
      return false;
    }, 'a second spill');
    const second = own(f).hazards.map((id) => hazardById(f, id));
    sharedClock(f, second);
    expect(second[0]!.group).not.toBe(first[0]!.group);
  });
});

// ---------------------------------------------------------------------------------------------------
// A ring at the end of the Wheel and Gore's lane (RunnerSeams.landing; LA3-blighted-mire.md l.168 to l.171)

describe('a signature\'s ring at the end of the Wheel and Gore\'s lane (RunnerSeams.landing, laid)', () => {
  type Asked = { lanes: GoreLane[]; laid: boolean[] };
  /** A signature that answers a ring of the lane's width about the lane's end, and a neutral mark beside it. */
  function withRing(asked: Asked, answers = true): F {
    return signed({
      landing: (_s, _c, _f, _b, lane): LandingMark | null => {
        asked.lanes.push({ ...lane });
        if (!answers) return null;
        const r = kitCardNumber('R3', 'Tell', 'wide_L');
        return {
          name: 'A Landing', class: 'Hit', ring: { kind: 'circle', x: lane.x1, y: lane.y1, r }, lifeS: LIFE,
          neutral: [{ kind: 'circle', x: lane.x1, y: lane.y1 + r, r: r / 2 }],
        };
      },
      laid: (_s, _c, _f, _b, ring) => {
        asked.laid.push(ring);
      },
    });
  }
  function toGore(f: F, angle = 2) {
    reach(f, 'gore');
    const body = middle(f);
    stage(f, body, at(body, angle, kitCardNumber('R3', 'When', 'within_L') / 2));
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('gore');
    return hazardById(f, own(f).hazards[0]!);
  }

  it('at the lock the ring is laid beside the lane, one way-out check for both; told through the tell and the travel, live from the charge\'s arrival for the seconds given, on its own clock', () => {
    const asked: Asked = { lanes: [], laid: [] };
    const f = withRing(asked);
    const lane = toGore(f);
    expect(asked.lanes).toHaveLength(1);
    expect(asked.lanes[0]).toEqual({ x0: own(f).lane.x0, y0: own(f).lane.y0, x1: own(f).lane.x1, y1: own(f).lane.y1 });
    expect(asked.laid).toEqual([true]);
    // The lane's own check, then lane and ring as one mark.
    const checks = f.calls.wayOut.slice(-2);
    expect(checks.map((c) => c.marks.length)).toEqual([1, 2]);
    expect(checks[1]!.marks[0]).toEqual(lane.shape);
    const landing = own(f).landing!;
    expect(landing).not.toBeNull();
    const ring = hazardById(f, landing.id);
    expect(checks[1]!.marks[1]).toEqual(ring.shape);
    expect(own(f).hazards).toEqual([lane.id]);
    expect(ring.attack).toBe('A Landing');
    expect(ring.class).toBe('Hit');
    expect(ring.raw).toBe(rawOfClass(f, 'Hit'));
    expect(ring.phase).toBe('tell');
    expect(ring.once).toBe(true);
    expect(ring.shape).toEqual({ kind: 'circle', x: own(f).lane.x1, y: own(f).lane.y1, r: kitCardNumber('R3', 'Tell', 'wide_L') });
    // Told from the lock; live from the tick the charge arrives (the lane's end).
    expect(ring.liveAt).toBe(lane.endAt);
    expect(ring.endAt).toBe(lane.endAt + f.ctx.ticks(LIFE));
    expect(landing).toEqual({ id: ring.id, liveAt: ring.liveAt, endAt: ring.endAt, neutral: [{ kind: 'circle', x: own(f).lane.x1, y: own(f).lane.y1 + kitCardNumber('R3', 'Tell', 'wide_L'), r: kitCardNumber('R3', 'Tell', 'wide_L') / 2 }] });
    expect(JSON.parse(JSON.stringify(own(f)))).toEqual(own(f));
    // Through the tell and the travel it is told.
    untilPhase(f, 'strike', 'gore');
    expect(lane.phase).toBe('live');
    expect(ring.phase).toBe('tell');
    until(f, () => f.state.clock.tick === lane.endAt - 1, 'the charge\'s last tick');
    expect(ring.phase).toBe('tell');
    // The charge arrives: the lane is spent, the opening begins, the ring is live.
    tick(f);
    expect(own(f).phase).toBe('opening');
    expect(lane.phase).toBe('spent');
    expect(ring.phase).toBe('live');
    ticks(f, f.ctx.ticks(LIFE) - 1);
    expect(ring.phase).toBe('live');
    tick(f);
    expect(ring.phase).toBe('spent');
    // The neutral marks stand in the bag through the opening and go with it.
    expect(own(f).phase).toBe('opening');
    expect(own(f).landing).not.toBeNull();
    until(f, () => own(f).phase !== 'opening', 'the opening\'s end');
    expect(own(f).landing).toBeNull();
  });

  it('with no way out of lane and ring together the lane is laid alone, as the plain charge\'s, and the signature is told so', () => {
    const asked: Asked = { lanes: [], laid: [] };
    const f = withRing(asked);
    f.answer = (marks) => (marks.length === 2 ? false : undefined);
    const lane = toGore(f);
    expect(asked.lanes).toHaveLength(1);
    expect(asked.laid).toEqual([false]);
    expect(own(f).landing).toBeNull();
    expect(lane.once).toBe(false);
    expect(f.state.hazards.filter((h) => h.attack === 'A Landing')).toEqual([]);
  });

  it('is not asked where the lane itself has no way out: the Knife Flick is played in its place', () => {
    const asked: Asked = { lanes: [], laid: [] };
    const f = withRing(asked);
    reach(f, 'gore');
    f.answer = (marks) => (marks.length === 1 ? false : undefined);
    stage(f, middle(f), at(middle(f), 2, kitCardNumber('R3', 'When', 'within_L') / 2));
    tick(f);
    expect(own(f).attack).toBe('flick');
    expect(asked).toEqual({ lanes: [], laid: [] });
    expect(own(f).landing).toBeNull();
  });

  it('with no answer the charge is the plain one, and nothing is told', () => {
    const asked: Asked = { lanes: [], laid: [] };
    const f = withRing(asked, false);
    const lane = toGore(f);
    expect(asked.lanes).toHaveLength(1);
    expect(asked.laid).toEqual([]);
    expect(own(f).landing).toBeNull();
    expect(lane.once).toBe(false);
    expect(f.calls.wayOut.slice(-1)[0]!.marks).toHaveLength(1);
  });

  it('a rider the lane hit in this charge is not hit by the ring: the lane is spent by its first landed hit, and the ring is spent with no live tick (LA3 l.169)', () => {
    const asked: Asked = { lanes: [], laid: [] };
    const f = withRing(asked);
    const lane = toGore(f);
    const ring = hazardById(f, own(f).landing!.id);
    expect(lane.once).toBe(true);
    untilPhase(f, 'strike', 'gore');
    tick(f);
    // The rider's step spends a hazard that hits once when its hit lands (src/sim/rider, takeHits).
    lane.phase = 'spent';
    const seen: string[] = [];
    until(f, () => {
      seen.push(ring.phase);
      return f.state.clock.tick >= ring.endAt;
    }, 'the ring\'s end');
    expect(seen).not.toContain('live');
    expect(ring.phase).toBe('spent');
    expect(own(f).phase).toBe('opening');
  });

  it('a ring whose charge arrives with the escape begun is spent with no live tick, and it rides for the gate (LA3 l.171)', () => {
    const asked: Asked = { lanes: [], laid: [] };
    const f = withRing(asked);
    const lane = toGore(f);
    const ring = hazardById(f, own(f).landing!.id);
    untilPhase(f, 'strike', 'gore');
    own(f).lived = f.ctx.ticks(n(f, 'runner.escape_s'));
    const seen: string[] = [];
    until(f, () => {
      seen.push(ring.phase);
      return f.state.clock.tick >= ring.endAt;
    }, 'the ring\'s end');
    expect(own(f).leaving).toBe(true);
    expect(own(f).phase).toBe('gate');
    expect(lane.phase).toBe('spent');
    expect(seen).not.toContain('live');
    expect(ring.phase).toBe('spent');
  });

  it('a Rise again spends the ring with the lane and forgets it', () => {
    const asked: Asked = { lanes: [], laid: [] };
    const f = withRing(asked);
    const lane = toGore(f);
    const ring = hazardById(f, own(f).landing!.id);
    f.role.rest(f.state, f.ctx, f.fight, f.body, LIFE);
    expect(lane.phase).toBe('spent');
    expect(ring.phase).toBe('spent');
    expect(own(f).landing).toBeNull();
    ticks(f, f.ctx.ticks(LIFE) + f.ctx.ticks(n(f, 'runner.gore.travel_s')));
    expect(ring.phase).toBe('spent');
  });
});

// ---------------------------------------------------------------------------------------------------
// The Runner's moments (the contract's `bossBeat`; the lead's order of Dec 4, 2026, 8:58 PM MT: a sender for
// every line of the data's sound triggers that stands at a tick of this role). Each moment is named by the
// plan's own words of its cue (game-plan/sound/cues.tsv); no cue's id is typed here.
describe('the Runner\'s moments (game-plan/sound/cues.tsv; SOUND.md l.169)', () => {
  /** The plan's words of the Runner's moments. */
  const CALTROPS = /the patch is thrown and lands/;
  const BURST = /bursts to Sprint/;
  const SPILL = /loses a fifth of its health/;
  const GATE = /the gate opens|turns for the far gate/;
  const BAR = /the bar's clock steps/;
  /** It loses so many fifths of its health in one hit, and the moments said by the hit. */
  function lose(f: F, parts: number): string[] {
    const from = f.ctx.events.length;
    f.body.hp = HEALTH - (HEALTH * parts * n(f, 'runner.spill_every_share'));
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 0);
    return momentsSince(f, from);
  }

  it('the caltrops (card R1, l.558 "the caltrops land in the rings"; the family\'s cue, "the patch is thrown and lands"): said once, on the tick the tell ends and they lie, and on no tick of the tell', () => {
    const f = fixture();
    const word = momentNamed(f.body.body, CALTROPS);
    reach(f, 'caltrop');
    behindIt(f, kitCardNumber('R1', 'When', 'within_L') / 2);
    const from = f.ctx.events.length;
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('caltrop');
    const liveAt = hazardById(f, own(f).hazards[0]!).liveAt;
    until(f, () => f.state.clock.tick === liveAt - 1, 'the last tick of the tell');
    expect(timesSaid(momentsSince(f, from), word)).toBe(0);
    expect(timesSaid(tickSaid(f), word)).toBe(1);
    expect(own(f).patches.length).toBeGreaterThan(0);
    // And no more of it while they lie.
    const after = f.ctx.events.length;
    park(f);
    until(f, () => own(f).patches.length === 0, 'the caltrops taken up');
    expect(timesSaid(momentsSince(f, after), word)).toBe(0);
  });

  it('the Sprint burst (l.541; "every 5.0 s it bursts to Sprint for 1.0 s, kicking up dust"): said on the tick each burst begins, and on no other', () => {
    const f = fixture();
    const word = momentNamed(f.body.body, BURST);
    const every = f.ctx.ticks(n(f, 'runner.burst_every_s'));
    const lasts = f.ctx.ticks(n(f, 'runner.burst_s'));
    park(f);
    tick(f);
    let began = 0;
    for (let i = 0; i < 2 * every + lasts; i++) {
      park(f);
      const was = own(f).burstLeft;
      const said = tickSaid(f);
      const begins = was === 0 && own(f).burstLeft > 0;
      if (begins) began += 1;
      expect(timesSaid(said, word), `tick ${i}`).toBe(begins ? 1 : 0);
    }
    expect(began).toBe(2);
  });

  it('a burst whose time passes under a gait of a land\'s signature (RunnerSeams.pace) says nothing: no dust is kicked up', () => {
    const f = signed({ pace: (_state, ctx) => ctx.data.number('speed_run') * ctx.data.number('knight_ride_speed_L_s') });
    const word = momentNamed(f.body.body, BURST);
    const every = f.ctx.ticks(n(f, 'runner.burst_every_s'));
    park(f);
    tick(f);
    const from = f.ctx.events.length;
    let began = 0;
    for (let i = 0; i < 2 * every; i++) {
      park(f);
      const was = own(f).burstLeft;
      tick(f);
      if (was === 0 && own(f).burstLeft > 0) began += 1;
    }
    expect(began).toBeGreaterThan(0);
    expect(timesSaid(momentsSince(f, from), word)).toBe(0);
  });

  it('the coin spill (l.544; the family\'s cue, "the Runner loses a fifth of its health"): said once a spill that paid, with the hit that took the fifth; none for a hit short of a fifth, for the same fifth again, or for a spill past runner.trail_gold_cap (l.545)', () => {
    const f = fixture();
    // Two words of the data stand on this cue of the Fox since the row O3532: the spill's, and the cue's own
    // id for the first tick of its entry key (runner.ts, sayEntryCoins). The spill's is the one word that is
    // no cue's id; a spill never says the entry's.
    const named = cuesNamed(f.body.body, SPILL);
    const spills = [...new Set(named.filter((c) => c.moment !== c.cue).map((c) => c.moment))];
    const entrys = [...new Set(named.filter((c) => c.moment === c.cue).map((c) => c.moment))];
    expect(spills, `the words of ${f.body.body} named ${String(SPILL)} that are no cue's id`).toHaveLength(1);
    expect(entrys.length).toBeGreaterThan(0);
    const word = spills[0]!;
    reach(f, 'caltrop');
    // A hit short of the first fifth.
    const from = f.ctx.events.length;
    f.body.hp = HEALTH - (HEALTH * n(f, 'runner.spill_every_share')) / 2;
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 0);
    expect(timesSaid(momentsSince(f, from), word)).toBe(0);
    const first = lose(f, 1);
    expect(timesSaid(first, word)).toBe(1);
    for (const entry of entrys) expect(timesSaid(first, entry), `the entry's word ${entry} at a spill`).toBe(0);
    // The same fifth pays once; a hit that takes two more fifths pays two spills.
    expect(timesSaid(lose(f, 1), word)).toBe(0);
    expect(timesSaid(lose(f, 3), word)).toBe(2);
    expect(own(f).spills).toBe(3);
    // Past the cap a fifth spills nothing, and says nothing.
    const g = fixture();
    reach(g, 'caltrop');
    const one = n(g, 'fox.spill.pouches') * n(g, 'pouch') + n(g, 'fox.spill.coins') * n(g, 'coin');
    own(g).spilt = n(g, 'runner.trail_gold_cap') - one + n(g, 'coin');
    expect(timesSaid(lose(g, 1), word)).toBe(0);
    expect(g.calls.placed).toHaveLength(0);
  });

  it('the gate (l.542 "the gate farthest from the knight unbars"; the cues "the escape bar fills and the gate opens" and "the Runner turns for the far gate", one word of the data): said once, on the tick the escape begins, and on no tick of the ride to the gate', () => {
    const f = fixture();
    const word = momentNamed(f.body.body, GATE);
    // Two cues of the plan stand on this one word.
    expect(new Set(cuesNamed(f.body.body, GATE).map((c) => c.cue)).size).toBeGreaterThan(1);
    const last = f.ctx.ticks(n(f, 'runner.escape_s')) - 1;
    const from = f.ctx.events.length;
    until(f, () => {
      park(f);
      return own(f).lived === last;
    }, 'the last tick of the escape clock');
    expect(own(f).gate).toBe(null);
    expect(timesSaid(momentsSince(f, from), word)).toBe(0);
    park(f);
    expect(timesSaid(tickSaid(f), word)).toBe(1);
    expect(own(f).leaving).toBe(true);
    expect(own(f).gate).not.toBe(null);
    const after = f.ctx.events.length;
    until(f, () => own(f).phase === 'gone', 'the Runner away');
    ticks(f, 3);
    expect(timesSaid(momentsSince(f, after), word)).toBe(0);
  });

  it('the escape bar\'s last seconds ("Runner: escape bar, last five seconds, one tick": "one tick each time the bar\'s clock steps"; SOUND.md l.169): said on the tick the bar comes to each whole second left, from the count of the cue\'s own name down to one, and at no other', () => {
    const f = fixture();
    const word = momentNamed(f.body.body, BAR);
    const cues = cuesNamed(f.body.body, BAR);
    expect(cues).toHaveLength(1);
    // "last five seconds": the count is the word of the cue's own name.
    const count = WORDS.indexOf(/last (\w+) seconds/.exec(String(cues[0]!.row['name']))?.[1] ?? '');
    expect(count).toBeGreaterThan(0);
    const whole = f.ctx.ticks(n(f, 'runner.escape_s'));
    const left: number[] = [];
    // Long enough for the whole bar: a limit of the test, no number of the game.
    for (let i = 0; i < whole + whole && !own(f).leaving; i++) {
      park(f);
      const lived = own(f).lived;
      const said = timesSaid(tickSaid(f), word);
      expect(said).toBeLessThanOrEqual(1);
      if (said > 0) {
        expect(own(f).lived).toBe(lived + 1);
        left.push(whole - own(f).lived);
      }
    }
    expect(own(f).leaving, 'the escape begun').toBe(true);
    expect(left).toEqual(Array.from({ length: count }, (_, k) => (count - k) * f.data.stepHz));
  });

  it('the escape bar says nothing on a tick its clock stands (LR63: the Runner cannot be hit)', () => {
    const f = fixture();
    const word = momentNamed(f.body.body, BAR);
    const whole = f.ctx.ticks(n(f, 'runner.escape_s'));
    // To the tick before the bar comes to a whole second of its last.
    until(f, () => {
      park(f);
      return whole - own(f).lived === f.data.stepHz + 1;
    }, 'the tick before the last whole second');
    f.body.targetable = false;
    const from = f.ctx.events.length;
    ticks(f, 9);
    expect(whole - own(f).lived).toBe(f.data.stepHz + 1);
    expect(timesSaid(momentsSince(f, from), word)).toBe(0);
    f.body.targetable = true;
    park(f);
    expect(timesSaid(tickSaid(f), word)).toBe(1);
  });

  // The cue's row: "faster as the bar empties". The plan names no rate of it: nothing is built
  // (the lead's standing order: an unnamed number stays off behind a test marked todo).
  it.todo('the escape bar ticks "faster as the bar empties" (game-plan/sound/cues.tsv, the Runner\'s escape bar): the plan names no rate');
});

// The time out of reach (ENEMIES-bosses.md l.542, LR63: "Every Runner card states the longest time it can be
// out of reach in one go (`<runner>.unreachable_max_s`, 0 when it is always hittable)"): every land's Runner
// has a setting of its own for it, and the data's view runnerLand names the Runner's word the setting opens
// with. Two cards (the Hart's, LA2 l.172, and the Smuggler's, LA3 l.173: "unreachable time is zero (LR63)")
// write no name in their own words; the data names both all the same (`hart.unreachable_max_s`,
// `smuggler.unreachable_max_s`).
// The time is the card's statement and the data's. The role reads none of it: its clock stands on every
// tick its body is no target, however long (the tests of the escape clock, above), and a cap on the
// standing bar is written by no line of the plan. So the kit carries no such number (the keeper's row
// O1553: it was read by the kit and by no line after it); that no Runner breaks its card's statement is
// asked of the fights themselves, on the real loop (runner-out-of-reach-lands-ride.test.ts, every land;
// runner-reach-gold-lands-ride.test.ts, the dive).
describe('the Runner\'s time out of reach, land by land (LR63)', () => {
  it.each(levels.map((l) => l.number))('in land %i the data names the land\'s own unreachable_max_s by the Runner\'s word of the view runnerLand, and the view holds the same', (land) => {
    const f = roleFixture(runner, 'Runner', true, land);
    const view = runnerLand(`LA${land}`);
    const name = `${view.runner}.unreachable_max_s` as Parameters<typeof f.data.number>[0];
    expect(f.data.number(name)).toBe(view.unreachable_max_s);
    expect(f.data.number(name)).toBeGreaterThanOrEqual(0);
  });

  it.each(levels.map((l) => l.number))('in land %i the kit carries no time out of reach: no number of the kit names one, since the role reads none', (land) => {
    const f = roleFixture(runner, 'Runner', true, land);
    expect(Object.keys(f.kit).filter((key) => /unreachable/i.test(key))).toEqual([]);
  });
});

describe('the pose word of three stretches of a Runner (LoopOwn.pose; the giants painter\'s line of Dec 5, 2026, 11:41 AM MT for kit/REQUESTS.md)', () => {
  /** The seconds a shy's opening lasts in these tests: a stand-in of the test, no number of the game. */
  const SHY_S = 1;
  /** The pose the role's bag says now, or null where it says none (the phase is the pose then). */
  const pose = (f: F): string | null => ('pose' in own(f) ? (own(f) as { pose?: string }).pose ?? null : null);

  it('the rest that follows a Caltrop Spill is `spilled`: no word in the tell, the word through the whole rest, no word after it', () => {
    const f = fixture();
    reach(f, 'caltrop');
    behindIt(f, kitCardNumber('R1', 'When', 'within_L') / 2);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'caltrop' });
    expect(pose(f)).toBeNull();
    untilPhase(f, 'rest');
    expect(own(f).step).toBe(placeOf(f, 'caltrop'));
    let rested = 0;
    while (own(f).phase === 'rest') {
      expect(pose(f)).toBe('spilled');
      park(f);
      tick(f);
      rested += 1;
      expect(rested).toBeLessThanOrEqual(restTicks(f) + 1);
    }
    expect(rested).toBeGreaterThan(1);
    expect(pose(f)).toBeNull();
    // The bag stays JSON: no key of the word is left behind.
    expect('pose' in own(f)).toBe(false);
  });

  it('the opening that follows a Wheel and Gore is `gored`: no word in its tell and its charge, the word through the whole opening, no word after it', () => {
    const f = fixture();
    reach(f, 'gore');
    stage(f, middle(f), at(middle(f), 2, kitCardNumber('R3', 'When', 'within_L') / 2));
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'gore' });
    expect(pose(f)).toBeNull();
    untilPhase(f, 'strike');
    expect(pose(f)).toBeNull();
    untilPhase(f, 'opening');
    expect(f.fight.open).toBe(true);
    let stood = 0;
    while (own(f).phase === 'opening') {
      expect(pose(f)).toBe('gored');
      tick(f);
      stood += 1;
      expect(stood).toBeLessThanOrEqual(f.ctx.ticks(n(f, 'runner.opening_s')) + 1);
    }
    expect(stood).toBeGreaterThan(1);
    expect(pose(f)).toBeNull();
  });

  it('the opening that follows a Knife Flick played in the Wheel and Gore\'s place says no word: it is the phase\'s own', () => {
    const f = fixture();
    reach(f, 'gore');
    f.answer = (marks) => (marks.length === 1 ? false : undefined);
    stage(f, middle(f), at(middle(f), 2, kitCardNumber('R3', 'When', 'within_L') / 2));
    tick(f);
    expect(own(f).attack).toBe('flick');
    untilPhase(f, 'opening');
    expect(pose(f)).toBeNull();
  });

  it('a rest that follows a Knife Flick says no word', () => {
    const f = fixture();
    reach(f, 'flick');
    behindIt(f, kitCardNumber('R2', 'When', 'within_L') / 2);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'flick' });
    untilPhase(f, 'rest');
    expect(pose(f)).toBeNull();
  });

  it('the opening of a shy is `shied`, through the whole of it, and no word after it; a shy in a `spilled` rest takes the word over', () => {
    let shies = false;
    const f = signed({ shies: () => (shies ? { openS: SHY_S, coins: 0 } : null) });
    reach(f, 'caltrop');
    behindIt(f, kitCardNumber('R1', 'When', 'within_L') / 2);
    tick(f);
    untilPhase(f, 'rest');
    expect(pose(f)).toBe('spilled');
    shies = true;
    tick(f);
    shies = false;
    expect(own(f)).toMatchObject({ phase: 'opening', shied: true });
    let stood = 0;
    while (own(f).phase === 'opening') {
      expect(pose(f)).toBe('shied');
      tick(f);
      stood += 1;
      expect(stood).toBeLessThanOrEqual(f.ctx.ticks(SHY_S) + 1);
    }
    expect(stood).toBeGreaterThan(1);
    expect(pose(f)).toBeNull();
  });

  it('a Runner that rides for its gate out of a `spilled` rest says the word no longer', () => {
    const f = fixture();
    reach(f, 'caltrop');
    behindIt(f, kitCardNumber('R1', 'When', 'within_L') / 2);
    tick(f);
    untilPhase(f, 'rest');
    expect(pose(f)).toBe('spilled');
    own(f).leaving = true;
    tick(f);
    expect(own(f).phase).toBe('gate');
    expect(pose(f)).toBeNull();
  });
});
