// The Marksman (game-plan/ENEMIES-bosses.md, section 2.2, l.300 to l.354): one test a kit card and more, M1
// Fan Volley, M2 Tracking Burst, M3 Fall Back, M4 Bolt Wall, and the loop, the ride, the Freeze, the Rise
// again and the seams of a land's signature that hold them. Every expected number is read from the data (the
// settings `marksman.*`, the kit cards' named measures and words), never from the role's own kit. A
// signature here is the test's own (no land's card): its seconds and lengths are stand-ins of the test.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { bossHelperCap, kitCard, kitCardDurationS, kitCardNumber, levels } from '../../../src/data/index';
import type { KitCardCode } from '../../../src/data/index';
import { CLOCKWISE, DANGER_MARK_KINDS } from '../../../src/sim/contract/index';
import type { AnyShape, Shape, Vec } from '../../../src/sim/contract/index';
import type { Ground } from '../../../src/sim/boss/beat';
import { dist, spend, tellSeconds } from '../../../src/sim/boss/role';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { Bolt, Flown, Leap, MarksmanKit, MarksmanSeams } from '../../../src/sim/boss/marksman';
import { at, events, fightOf, hazardById, inside, momentsNamed, momentsSince, NEAR, phaseLog, rawOfClass, reachAlong, rideTo, roleFixture, sameCapsule, sharedClock, standing, tick, tickSaid, ticks, timesSaid, toldOfLane, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { radians } from './helpers';

type F = RoleFixture<MarksmanKit>;
type Capsule = Shape & { kind: 'capsule' };
type Circle = Shape & { kind: 'circle' };

/** The test's own seconds and lengths: stand-ins, no number of the game. */
const T = { tell: 1 / 2, life: 1 / 4, open: 1, delay: 1 / 4 };

const fixture = (strong = false, seams?: MarksmanSeams): F =>
  roleFixture((frame) => marksman(frame, seams ? [{ land: fightOf('Marksman', strong).land, role: 'Marksman', name: 'a test', key: 'test', seams }] : []), 'Marksman', strong);
const own = (f: F) => marksmanOwn(f.fight);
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
/** A number a card writes in its words, as this test reads them (the data names it not yet). */
const wordsOf = (code: KitCardCode, field: string, words: RegExp): number[] => {
  const found = words.exec(kitCard(code).fields[field]!.raw);
  expect(found).not.toBeNull();
  return found!.slice(1).map(Number);
};
/** The words the plan counts with, as this test reads them: no number of the game. */
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** A count a card's Tell writes as a word before some words ("five Bolt lines"). */
const countOf = (code: KitCardCode, words: RegExp): number => {
  const found = words.exec(kitCard(code).fields['Tell']!.raw);
  expect(found).not.toBeNull();
  const count = WORDS.indexOf(found![1]!.toLowerCase());
  expect(count).toBeGreaterThan(0);
  return count;
};
const walk = (f: F) => n(f, 'speed_walk') * n(f, 'knight_ride_speed_L_s');
const run = (f: F) => n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s');
const restTicks = (f: F) => f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const fromMiddle = (f: F, p: Vec) => far(p, middle(f));
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
const wayOf = (s: { x0: number; y0: number; x1: number; y1: number }) => Math.atan2(s.y1 - s.y0, s.x1 - s.x0);
/** The same direction, whatever the turns counted. */
const sameWay = (a: number, b: number) => {
  expect(Math.cos(a)).toBeCloseTo(Math.cos(b), 9);
  expect(Math.sin(a)).toBeCloseTo(Math.sin(b), 9);
};
/** The lines of an attack that have locked, in their order, as their hazards stand. */
const linesOf = (f: F, attack: string) => own(f).shots.filter((s) => s.attack === attack).map((s) => {
  const hazard = hazardById(f, s.id);
  // `shape` is the card's line, end to end, as wide as its card (a Bolt's track carries no box:
  // rulings/LR490.md l.45). What the hazard tells of it is a capsule (role.ts, boltTold), drawn in at both ends by half the
  // line's width so nothing of it reaches past the bow's point or the wall (the lead's ruling of BUILD-36, 2).
  const shape: Capsule = { kind: 'capsule', x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, r: s.wideL / 2 };
  if (hazard.phase === 'tell') expect(sameCapsule(hazard.shape, toldOfLane(shape))).toBe(true);
  return { shot: s, hazard, shape };
});

/**
 * The rider keeps the Marksman's own length from it (marksman.keep_L, "keeps 4 to 5 L from the rider"), on
 * its side of the ring's middle: beyond the Fall Back's range and the Fan Volley's When, and near enough for
 * the fan to leave him a way out.
 */
function park(f: F): void {
  rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), n(f, 'marksman.keep_L')));
}

/** Set the scene: the Marksman stands at a place and the rider at another. */
function stage(f: F, body: Vec, rider: Vec): void {
  f.body.pos = { ...body };
  f.body.prev = { ...body };
  rideTo(f, rider);
}

/** Play on, the rider far off, to the last tick before the loop's place `step` begins (its tell would start on the next). */
function before(f: F, step: number, loop = 0): void {
  until(f, () => {
    const o = own(f);
    if (o.loop === loop) {
      if (step === 0 && o.phase === 'start') return true;
      if (o.phase === 'rest' && o.step === step - 1 && f.state.clock.tick + 1 >= o.until) return true;
    }
    if (step === 0 && o.loop === loop - 1 && o.phase === 'opening' && f.state.clock.tick + 1 >= o.until) return true;
    park(f);
    return false;
  }, `the place ${step} of the loop ${loop}`);
}

/** Play on, the rider far off, to the last tick of a phase (what follows it begins on the next). */
function lastTickOf(f: F, phase: string, attack: string): void {
  until(f, () => {
    const o = own(f);
    if (o.phase === phase && o.attack === attack && f.state.clock.tick + 1 >= o.until) return true;
    park(f);
    return false;
  }, `the end of ${attack} ${phase}`);
}

/** A scene off every axis: the Marksman a way from the middle, the rider across it, farther than every card's When. */
function apart(f: F): { body: Vec; rider: Vec; aim: number } {
  const ring = f.fight.ring!;
  const body = at(ring, 2 / 3, ring.r / 2);
  const rider = at(ring, 5 / 2, ring.r / 3);
  return { body, rider, aim: bearing(body, rider) };
}

describe('the Marksman\'s kit', () => {
  it('reads every measure by its name from the data: the settings marksman.*, the cards M1 to M4, the land\'s rest', () => {
    const f = fixture(true);
    const k = f.kit;
    expect(k.keepL).toBe(n(f, 'marksman.keep_L'));
    expect(k.walkLs).toBe(walk(f));
    expect(k.runLs).toBe(run(f));
    expect(k.ringR).toBe(n(f, 'boss_arena_radius_L'));
    expect(k.openingS).toBe(n(f, 'boss_opening_s'));
    expect(f.ctx.ticks(k.restS)).toBe(restTicks(f));
    expect(k.helperCap).toBe(bossHelperCap('Marksman'));
    expect(k.fan).toMatchObject({
      name: kitCard('M1').name, class: 'Hit', whenL: measureOf('M1', 'When', 'L'), count: countOf('M1', /^(\w+) Bolt lines/),
      wideL: kitCardNumber('M1', 'Tell', 'wide_L'), tellS: n(f, 'marksman.fan.tell_s'),
      strikeS: kitCardDurationS('M1', 'Strike'), recoveryS: kitCardDurationS('M1', 'Recovery'),
    });
    expect(k.fan.fan).toBeCloseTo(radians(measureOf('M1', 'Tell', 'degree')), 12);
    expect(k.burst).toMatchObject({
      name: kitCard('M2').name, class: 'Hit', count: countOf('M2', /^(\w+) single Bolt lines/), gapS: n(f, 'marksman.burst.gap_s'),
      wideL: kitCardNumber('M2', 'Strike', 'wide_L'), tellS: n(f, 'marksman.burst.tell_s'),
      strikeS: kitCardNumber('M2', 'Strike', 'time_s'), recoveryS: kitCardDurationS('M2', 'Recovery'),
    });
    expect(k.fallback).toMatchObject({
      name: kitCard('M3').name, class: 'Graze', withinL: kitCardNumber('M3', 'When', 'within_L'), count: countOf('M3', /^(\w+) Landing rings/),
      radiusL: kitCardNumber('M3', 'Tell', 'radius_L'), spacingL: wordsOf('M3', 'Tell', /([\d.]+) L apart/)[0],
      leapL: wordsOf('M3', 'Tell', /landing spot is ([\d.]+) L/)[0], insideL: wordsOf('M3', 'Tell', /stay ([\d.]+) L inside/)[0],
      leapS: kitCardNumber('M3', 'Strike', 'in_s'), lifeS: kitCardNumber('M3', 'Strike', 'for_s'),
      tellS: n(f, 'marksman.fallback.tell_s'), recoveryS: kitCardDurationS('M3', 'Recovery'),
    });
    expect(k.wall).toMatchObject({
      name: kitCard('M4').name, class: 'Hit', slots: n(f, 'marksman.wall.slots'), gapSlots: countOf('M4', /(\w+) neighbouring slots/),
      riderSlot: wordsOf('M4', 'Tell', /line in slot (\d+) is aimed at the rider/)[0], over: n(f, 'marksman.wall.gap_lines_over'),
      gapL: n(f, 'marksman.wall.gap_L'), fitL: n(f, 'marksman.wall.gap_fit_min_range_L'), wideL: kitCardNumber('M4', 'Tell', 'wide_L'),
      tellS: n(f, 'marksman.wall.tell_s'), strikeS: kitCardDurationS('M4', 'Strike'), recoveryS: kitCardDurationS('M4', 'Recovery'),
    });
    expect(k.wall.fan).toBeCloseTo(radians(n(f, 'marksman.wall.fan_deg')), 12);
    // The leap's pace the card writes is its length in its time (l.338 "pace 7.5 L/s").
    const [pace] = wordsOf('M3', 'Strike', /pace ([\d.]+) L\/s/);
    expect(k.fallback.leapL / k.fallback.leapS).toBeCloseTo(pace!, 9);
  });
});

describe('the Marksman\'s loop (l.308)', () => {
  it('plays Fan Volley, rest, Tracking Burst, rest, Fan Volley, opening, each for its time; the first loop\'s tells are longer by the extra', () => {
    const f = fixture();
    const log = phaseLog(f, () => {
      park(f);
      return own(f).loop >= 2;
    });
    const T1 = (code: 'fan' | 'burst', loop: number) => f.ctx.ticks(n(f, `marksman.${code}.tell_s`) + (loop === 0 ? extra(f) : 0));
    const burstStrike = f.ctx.ticks((countOf('M2', /^(\w+) single Bolt lines/) - 1) * n(f, 'marksman.burst.gap_s')) + f.ctx.ticks(kitCardNumber('M2', 'Strike', 'time_s'));
    const fan = (loop: number) => [
      { phase: 'tell', attack: 'fan', loop, ticks: T1('fan', loop) },
      { phase: 'strike', attack: 'fan', loop, ticks: f.ctx.ticks(kitCardDurationS('M1', 'Strike')) },
      { phase: 'recovery', attack: 'fan', loop, ticks: f.ctx.ticks(kitCardDurationS('M1', 'Recovery')) },
    ];
    const rest = (loop: number) => ({ phase: 'rest', attack: '', loop, ticks: restTicks(f) });
    const burst = (loop: number) => [
      { phase: 'tell', attack: 'burst', loop, ticks: T1('burst', loop) },
      { phase: 'strike', attack: 'burst', loop, ticks: burstStrike },
      { phase: 'recovery', attack: 'burst', loop, ticks: f.ctx.ticks(kitCardDurationS('M2', 'Recovery')) },
    ];
    const opening = (loop: number) => ({ phase: 'opening', attack: '', loop, ticks: f.ctx.ticks(n(f, 'boss_opening_s')) });
    const loopOf = (loop: number) => [...fan(loop), rest(loop), ...burst(loop), rest(loop), ...fan(loop), opening(loop)];
    expect(log).toEqual([{ phase: 'start', attack: '', loop: 0, ticks: 1 }, ...loopOf(0), ...loopOf(1)]);
  });

  it('the stronger form plays the Bolt Wall between the Tracking Burst and the second Fan Volley (l.346)', () => {
    const f = fixture(true);
    const log = phaseLog(f, () => {
      park(f);
      return own(f).loop >= 1;
    });
    expect(log.filter((l) => l.phase === 'tell').map((l) => l.attack)).toEqual(['fan', 'burst', 'wall', 'fan']);
    const wall = log.filter((l) => l.attack === 'wall');
    expect(wall.map((l) => l.ticks)).toEqual([
      f.ctx.ticks(n(f, 'marksman.wall.tell_s') + extra(f)), f.ctx.ticks(kitCardDurationS('M4', 'Strike')), f.ctx.ticks(kitCardDurationS('M4', 'Recovery')),
    ]);
    // A rest between any two attacks, the opening after the last (l.308).
    expect(log.filter((l) => l.phase === 'rest')).toHaveLength(3);
    expect(log[log.length - 1]).toMatchObject({ phase: 'opening' });
  });

  it('the opening (the Reload, l.310): open for the land\'s opening and no longer, standing; then the loop begins again', () => {
    const f = fixture();
    lastTickOf(f, 'recovery', 'fan');
    lastTickOf(f, 'recovery', 'burst');
    lastTickOf(f, 'recovery', 'fan');
    expect(f.fight.open).toBe(false);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'opening', attack: '' });
    expect(f.fight.open).toBe(true);
    const length = f.ctx.ticks(n(f, 'boss_opening_s'));
    expect(f.fight.openUntil - f.state.clock.tick).toBe(length);
    expect(events(f, 'bossOpen')).toMatchObject([{ type: 'bossOpen', fight: f.fight.fight, open: true }]);
    const stood = { ...f.body.pos };
    // The rider rides up to it: it does not stir on its knee.
    rideTo(f, at(f.body.pos, 1, kitCardNumber('M3', 'When', 'within_L') / 2));
    ticks(f, length - 1);
    expect(f.body.pos).toEqual(stood);
    expect(f.fight.open).toBe(true);
    park(f);
    tick(f);
    expect(f.fight.open).toBe(false);
    expect(events(f, 'bossOpen').map((e) => (e as { open: boolean }).open)).toEqual([true, false]);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fan', loop: 1, step: 0 });
  });

  it('helpers: none (l.304): it calls no helper in its loop', () => {
    const f = fixture(true);
    until(f, () => {
      park(f);
      return own(f).loop >= 2;
    }, 'two loops');
    expect(f.calls.helpers).toEqual([]);
    expect(f.calls.spawned).toEqual([]);
  });
});

describe('card M1, Fan Volley (l.312 to l.321)', () => {
  it('the tell: the card\'s count of Bolt lines of its width in a fan of its angle aimed at the rider, from the bow to the ring wall, locked together and checked as one mark, for the setting\'s time', () => {
    const f = fixture();
    const scene = apart(f);
    stage(f, scene.body, scene.rider);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fan' });
    const count = countOf('M1', /^(\w+) Bolt lines/);
    const fan = radians(measureOf('M1', 'Tell', 'degree'));
    const tell = f.ctx.ticks(n(f, 'marksman.fan.tell_s') + extra(f));
    expect(own(f).until - own(f).from).toBe(tell);
    // The role's pick (l.153; the body card's weapon point waits): the bolts leave its body's edge on its aim.
    expect(f.body.hurtRadius).toBe(n(f, 'enemy_boss_hurt_radius_L'));
    const origin = at(scene.body, scene.aim, f.body.hurtRadius);
    const lines = linesOf(f, 'fan');
    expect(lines).toHaveLength(count);
    expect(standing(f)).toHaveLength(count);
    lines.forEach(({ hazard: h, shape }, k) => {
      expect(h.attack).toBe(kitCard('M1').name);
      expect(h.phase).toBe('tell');
      // "Each bolt that touches the knight is a Hit" (l.317).
      expect(h.class).toBe('Hit');
      expect(h.raw).toBe(rawOfClass(f, 'Hit'));
      // A shot is spent by its first landed hit (l.156).
      expect(h.once).toBe(true);
      expect(h.ownerId).toBe(f.body.id);
      expect(shape.kind).toBe('capsule');
      expect(shape.r).toBe(kitCardNumber('M1', 'Tell', 'wide_L') / 2);
      // All leave the one point (l.153 "fans them from that point").
      expect(shape.x0).toBeCloseTo(origin.x, 9);
      expect(shape.y0).toBeCloseTo(origin.y, 9);
      // The first and the last line stand the card's angle apart, the middle of the fan on the rider.
      sameWay(wayOf(shape), scene.aim + (k / (count - 1) - 1 / 2) * fan);
      // "reaching the ring wall" (l.315).
      expect(fromMiddle(f, { x: shape.x1, y: shape.y1 })).toBeCloseTo(f.fight.ring!.r, 9);
      expect(h.liveAt - f.state.clock.tick).toBe(tell);
      expect(h.endAt - h.liveAt).toBe(f.ctx.ticks(kitCardDurationS('M1', 'Strike')));
    });
    // One check on all five (l.320 "The gaps between the lines are too tight to count as a way out").
    expect(f.calls.wayOut).toHaveLength(1);
    expect(f.calls.wayOut[0]!.marks).toHaveLength(count);
    expect(f.calls.wayOut[0]!.tellS).toBeCloseTo(n(f, 'marksman.fan.tell_s') + extra(f), 12);
    // The lines are locked (l.152): the rider rides off, the Marksman stands, nothing moves.
    const locked = lines.map((l) => structuredClone({ line: l.shape, told: l.hazard.shape }));
    rideTo(f, at(scene.rider, 1, 1));
    ticks(f, tell - 1);
    expect(own(f).phase).toBe('tell');
    expect(linesOf(f, 'fan').map((l) => ({ line: l.shape, told: l.hazard.shape }))).toEqual(locked);
    expect(linesOf(f, 'fan').every((l) => l.hazard.phase === 'tell')).toBe(true);
    expect(f.body.pos).toEqual(scene.body);
  });

  it('the strike: for the card\'s time each bolt flies its whole line and hurts only where it is; then the card\'s recovery, standing, and the land\'s rest', () => {
    const f = fixture();
    const scene = apart(f);
    stage(f, scene.body, scene.rider);
    tick(f);
    const shots = linesOf(f, 'fan');
    const lines = shots.map((l) => structuredClone(l.shape));
    untilPhase(f, 'strike', 'fan');
    const strike = f.ctx.ticks(kitCardDurationS('M1', 'Strike'));
    expect(own(f).until - own(f).from).toBe(strike);
    for (let t = 1; t <= strike; t++) {
      shots.forEach(({ hazard: h }, k) => {
        const line = lines[k]!;
        expect(h.phase).toBe('live');
        const piece = h.shape as Capsule;
        const length = Math.hypot(line.x1 - line.x0, line.y1 - line.y0);
        // The piece of the line the bolt flew through on this tick (l.156 "a shot covers its whole line in the
        // card's strike time"), with half its width before and behind it as its body, and nothing of it
        // behind the line's start or beyond its end (the lead's ruling of BUILD-36, 2: the round ends drawn in).
        const reach = reachAlong(line, piece);
        expect(reach.back).toBeCloseTo(Math.max(0, (length * (t - 1)) / strike - line.r), 6);
        expect(reach.front).toBeCloseTo(Math.min(length, (length * t) / strike + line.r), 6);
        expect(reach.aside).toBeCloseTo(line.r, 9);
        // Where the bolt has been, and where it is not yet, nothing hurts.
        if (t === strike) expect(inside(piece, { x: line.x0, y: line.y0 })).toBe(false);
        if (t === 1) expect(inside(piece, { x: line.x1, y: line.y1 })).toBe(false);
      });
      tick(f);
    }
    expect(own(f)).toMatchObject({ phase: 'recovery', attack: 'fan' });
    for (const s of shots) expect(s.hazard.phase).toBe('spent');
    expect(own(f).shots).toEqual([]);
    expect(standing(f)).toHaveLength(0);
    const recovery = f.ctx.ticks(kitCardDurationS('M1', 'Recovery'));
    expect(own(f).until - f.state.clock.tick).toBe(recovery);
    expect(f.fight.open).toBe(false);
    ticks(f, recovery - 1);
    expect(f.body.pos).toEqual(scene.body);
    park(f);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'rest', attack: '' });
    expect(own(f).until - f.state.clock.tick).toBe(restTicks(f));
  });

  it('with the rider nearer than its When, or with no way out of the fan (l.144), the Tracking Burst is played in its place; with no way out of that either, the rest (l.145)', () => {
    const f = fixture();
    const body = middle(f);
    // The role's pick (the card names no fate of a Fan Volley whose When does not hold): the plain attack.
    stage(f, body, at(body, 1, measureOf('M1', 'When', 'L') / 2));
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'burst', step: 0 });
    expect(own(f).shots).toHaveLength(1);

    const g = fixture();
    const scene = apart(g);
    stage(g, scene.body, scene.rider);
    // No place is clear of the fan; a single line leaves a way.
    g.answer = (marks) => (marks.length > 1 ? false : undefined);
    tick(g);
    expect(own(g)).toMatchObject({ phase: 'tell', attack: 'burst', step: 0 });
    expect(g.calls.wayOut.map((c) => c.marks.length)).toEqual([countOf('M1', /^(\w+) Bolt lines/), 1]);
    // Nothing of the fan was laid.
    expect(standing(g)).toHaveLength(1);
    expect(standing(g)[0]!.attack).toBe(kitCard('M2').name);

    const h = fixture();
    stage(h, scene.body, scene.rider);
    h.answer = () => false;
    tick(h);
    expect(own(h)).toMatchObject({ phase: 'rest', attack: '', step: 0 });
    expect(own(h).until - h.state.clock.tick).toBe(restTicks(h));
    expect(standing(h)).toHaveLength(0);
    expect(h.state.hazards).toHaveLength(0);
    // The loop goes on at its next place.
    h.answer = () => undefined;
    lastTickOf(h, 'rest', '');
    tick(h);
    expect(own(h)).toMatchObject({ phase: 'tell', attack: 'burst', step: 1 });
  });
});

describe('card M2, Tracking Burst (l.323 to l.330)', () => {
  /** The burst begins on the next tick, the Marksman and the rider on the scene. */
  function toBurst(f: F) {
    before(f, 1);
    const scene = apart(f);
    stage(f, scene.body, scene.rider);
    return scene;
  }

  it('the tell: the card\'s count of single lines, one after another the setting\'s gap apart, each aimed where the rider is when it shows, each with its own check, each fired the setting\'s time after it shows', () => {
    const f = fixture();
    const scene = toBurst(f);
    const count = countOf('M2', /^(\w+) single Bolt lines/);
    const gap = f.ctx.ticks(n(f, 'marksman.burst.gap_s'));
    const tell = f.ctx.ticks(n(f, 'marksman.burst.tell_s') + extra(f));
    const strike = f.ctx.ticks(kitCardNumber('M2', 'Strike', 'time_s'));
    const checks = f.calls.wayOut.length;
    // The rider keeps riding in one direction (l.329).
    const stride = (n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s')) / f.data.stepHz;
    const shown: { tick: number; rider: Vec }[] = [];
    let began = 0;
    for (let t = 0; own(f).shots.length + shown.length < count * 2 && t <= gap * count; t++) {
      const rider = at(scene.rider, scene.aim + Math.PI / 2, stride * t);
      rideTo(f, rider);
      tick(f);
      if (t === 0) began = f.state.clock.tick;
      if (own(f).burst.shown > shown.length) shown.push({ tick: f.state.clock.tick, rider });
      if (shown.length === count) break;
    }
    expect(own(f)).toMatchObject({ attack: 'burst' });
    expect(shown.map((s) => s.tick - began)).toEqual(Array.from({ length: count }, (_, k) => k * gap));
    // "the second and third lines showing while the first is still filling" (l.326).
    expect(own(f).phase).toBe('tell');
    const lines = linesOf(f, 'burst');
    expect(lines).toHaveLength(count);
    lines.forEach(({ hazard: h, shape, shot }, k) => {
      expect(shot.nth).toBe(k);
      expect(h.attack).toBe(kitCard('M2').name);
      // "Hit each" (l.327).
      expect(h.class).toBe('Hit');
      expect(h.raw).toBe(rawOfClass(f, 'Hit'));
      expect(h.once).toBe(true);
      expect(shape.r).toBe(kitCardNumber('M2', 'Strike', 'wide_L') / 2);
      // "each aimed where the rider is at the moment it appears", from where the bow was then (l.325, l.327).
      const aim = bearing(scene.body, shown[k]!.rider);
      sameWay(wayOf(shape), aim);
      const origin = at(scene.body, aim, f.body.hurtRadius);
      expect(shape.x0).toBeCloseTo(origin.x, 9);
      expect(shape.y0).toBeCloseTo(origin.y, 9);
      expect(fromMiddle(f, { x: shape.x1, y: shape.y1 })).toBeCloseTo(f.fight.ring!.r, 9);
      // "fired 0.9 s after it appears" (l.325), "each bolt 0.25 s" (l.327).
      expect(h.liveAt).toBe(shown[k]!.tick + tell);
      expect(h.endAt - h.liveAt).toBe(strike);
    });
    // "the bow turns to each new aim" (l.326).
    sameWay(own(f).aim, bearing(scene.body, shown[count - 1]!.rider));
    // Each line had its own way-out check when it showed (l.158).
    expect(f.calls.wayOut.slice(checks).map((c) => c.marks.length)).toEqual(Array.from({ length: count }, () => 1));
    // The Marksman stood.
    expect(f.body.pos).toEqual(scene.body);
  });

  it('the strike: each bolt flies one at a time along its own locked line; the recovery starts when the last has flown; then the rest', () => {
    const f = fixture();
    toBurst(f);
    const count = countOf('M2', /^(\w+) single Bolt lines/);
    const gap = f.ctx.ticks(n(f, 'marksman.burst.gap_s'));
    const tell = f.ctx.ticks(n(f, 'marksman.burst.tell_s') + extra(f));
    const strike = f.ctx.ticks(kitCardNumber('M2', 'Strike', 'time_s'));
    tick(f);
    const began = f.state.clock.tick;
    untilPhase(f, 'strike', 'burst');
    expect(f.state.clock.tick).toBe(began + tell);
    expect(own(f).until).toBe(began + (count - 1) * gap + tell + strike);
    const ids: number[] = [];
    const live: number[][] = [];
    until(f, () => {
      for (const s of own(f).shots) if (!ids.includes(s.id)) ids.push(s.id);
      if (own(f).phase !== 'strike') return true;
      live.push(ids.filter((id) => hazardById(f, id).phase === 'live'));
      return false;
    }, 'the burst\'s recovery');
    expect(ids).toHaveLength(count);
    // One at a time: never two bolts in flight on a tick, and each flew for the card's time.
    expect(live.every((l) => l.length <= 1)).toBe(true);
    for (const id of ids) expect(live.filter((l) => l.includes(id))).toHaveLength(strike);
    expect(f.state.clock.tick).toBe(began + (count - 1) * gap + tell + strike);
    expect(own(f)).toMatchObject({ phase: 'recovery', attack: 'burst' });
    for (const id of ids) expect(hazardById(f, id).phase).toBe('spent');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(kitCardDurationS('M2', 'Recovery')));
    lastTickOf(f, 'recovery', 'burst');
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'rest', attack: '' });
    expect(own(f).until - f.state.clock.tick).toBe(restTicks(f));
  });

  it('a later line with no way out is cancelled with those after it, and the recovery starts when the lines that locked have flown (l.158)', () => {
    const f = fixture();
    toBurst(f);
    const tell = f.ctx.ticks(n(f, 'marksman.burst.tell_s') + extra(f));
    const strike = f.ctx.ticks(kitCardNumber('M2', 'Strike', 'time_s'));
    const checks = f.calls.wayOut.length;
    // The second line finds no way out.
    f.answer = () => (own(f).attack === 'burst' && own(f).burst.shown >= 1 ? false : undefined);
    tick(f);
    const began = f.state.clock.tick;
    untilPhase(f, 'recovery', 'burst');
    expect(f.state.clock.tick).toBe(began + tell + strike);
    expect(own(f).burst).toMatchObject({ shown: 1, cancelled: true });
    // The first was asked, the second was asked and failed, the third was never asked.
    expect(f.calls.wayOut.slice(checks).map((c) => c.answer)).toEqual([true, false]);
    expect(f.state.hazards.filter((h) => h.attack === kitCard('M2').name)).toHaveLength(1);
  });

  it('drops (DOOR Q2): asked on every tick of a line not yet live, never of one in flight; the line it drops is cleared alone, no `flown` is told of it, the others fly, and the recovery starts when the lines that are left have flown', () => {
    const seams: MarksmanSeams = {};
    const f = fixture(false, seams);
    const asked: { attack: string; nth: number; on: number; liveAt: number }[] = [];
    const flown: number[] = [];
    let drop = -1;
    seams.drops = (state, _c, _f, _b, shot) => {
      // The fan before the burst is asked of its own lines.
      if (shot.attack !== 'burst') return false;
      asked.push({ attack: shot.attack, nth: shot.nth, on: state.clock.tick, liveAt: shot.liveAt });
      return shot.nth === drop;
    };
    seams.flown = (_s, _c, _f, _b, bolt) => {
      // The fan before the burst tells its own.
      if (bolt.attack === 'burst') flown.push(bolt.nth);
      return null;
    };
    toBurst(f);
    const count = countOf('M2', /^(\w+) single Bolt lines/);
    const gap = f.ctx.ticks(n(f, 'marksman.burst.gap_s'));
    const tell = f.ctx.ticks(n(f, 'marksman.burst.tell_s') + extra(f));
    const strike = f.ctx.ticks(kitCardNumber('M2', 'Strike', 'time_s'));
    tick(f);
    const began = f.state.clock.tick;
    until(f, () => own(f).burst.shown === count, 'the burst\'s last line');
    const lines = linesOf(f, 'burst');
    expect(lines).toHaveLength(count);
    expect(lines.every((l) => l.hazard.phase === 'tell')).toBe(true);
    // The last line is dropped on the next tick: it alone is cleared.
    drop = count - 1;
    tick(f);
    const on = f.state.clock.tick;
    expect(lines.map((l) => l.hazard.phase)).toEqual(lines.map((_, k) => (k === drop ? 'spent' : 'tell')));
    expect(own(f).shots.map((s) => s.nth)).toEqual(lines.slice(0, drop).map((_, k) => k));
    expect(own(f).burst).toMatchObject({ shown: count, cancelled: false });
    untilPhase(f, 'recovery', 'burst');
    // The recovery starts when the line before the dropped one has flown.
    expect(f.state.clock.tick).toBe(began + (drop - 1) * gap + tell + strike);
    expect(flown).toEqual(lines.slice(0, drop).map((_, k) => k));
    // Asked of each line by its own name and clock, on every tick before it is live and on none after;
    // of the dropped line never again.
    lines.forEach((l, k) => {
      const mine = asked.filter((a) => a.nth === k);
      expect(mine.every((a) => a.liveAt === l.shot.liveAt && a.on < l.shot.liveAt)).toBe(true);
      const last = k === drop ? on : l.shot.liveAt - 1;
      expect(mine.at(-1)!.on).toBe(last);
      expect(mine.map((a) => a.on)).toEqual(Array.from({ length: mine.length }, (_, i) => last - mine.length + 1 + i));
      expect(mine.length).toBeGreaterThanOrEqual(k === drop ? 1 : tell - 1);
    });
  });

  it('is the plain attack (l.145): with no way out of its first line the Marksman rests, and the loop goes on', () => {
    const f = fixture();
    toBurst(f);
    f.answer = () => false;
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'rest', attack: '', step: 1 });
    expect(own(f).until - f.state.clock.tick).toBe(restTicks(f));
    expect(standing(f)).toHaveLength(0);
    f.answer = () => undefined;
    lastTickOf(f, 'rest', '');
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fan', step: 2 });
  });
});

describe('card M3, Fall Back (l.333 to l.342)', () => {
  const within = () => kitCardNumber('M3', 'When', 'within_L');
  const leapL = () => wordsOf('M3', 'Tell', /landing spot is ([\d.]+) L/)[0]!;

  /** The first Fan Volley's recovery ends on the next tick: the Marksman at a place, the rider within the card's range of it. */
  function toFallBack(f: F, body: Vec, toward: number) {
    lastTickOf(f, 'recovery', 'fan');
    const rider = at(body, toward, within() / 2);
    stage(f, body, rider);
    return { body, rider, toward };
  }

  it('the trigger and its tell: in place of the next rest with the rider within the card\'s range, the card\'s count of Landing rings of its radius in a row, the first on its feet, the others its spacing apart toward the rider, for the setting\'s time', () => {
    const f = fixture();
    const scene = toFallBack(f, middle(f), 2 / 3);
    const checks = f.calls.wayOut.length;
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback', fellBack: true });
    const count = countOf('M3', /^(\w+) Landing rings/);
    const [spacing] = wordsOf('M3', 'Tell', /([\d.]+) L apart/);
    const tell = f.ctx.ticks(n(f, 'marksman.fallback.tell_s') + extra(f));
    expect(own(f).until - own(f).from).toBe(tell);
    expect(own(f).patches).toHaveLength(count);
    expect(standing(f)).toHaveLength(count);
    own(f).patches.forEach((p, k) => {
      const h = hazardById(f, p.id);
      expect(h.attack).toBe(kitCard('M3').name);
      expect(h.phase).toBe('tell');
      // "Each ring touched is a Graze" (l.338); the ground stays, it is not spent by a touch.
      expect(h.class).toBe('Graze');
      expect(h.raw).toBe(rawOfClass(f, 'Graze'));
      expect(h.once).toBe(false);
      const ring = h.shape as Circle;
      expect(ring.kind).toBe('circle');
      expect(ring.r).toBe(kitCardNumber('M3', 'Tell', 'radius_L'));
      const centre = at(scene.body, scene.toward, k * spacing!);
      expect(ring.x).toBeCloseTo(centre.x, 9);
      expect(ring.y).toBeCloseTo(centre.y, 9);
      expect(h.liveAt - f.state.clock.tick).toBe(tell);
      // "stay as sharp ground for 3.0 s" (l.338).
      expect(h.endAt - h.liveAt).toBe(f.ctx.ticks(kitCardNumber('M3', 'Strike', 'for_s')));
    });
    // One check on the four rings.
    expect(f.calls.wayOut.slice(checks).map((c) => c.marks.length)).toEqual([count]);
    // "Its landing spot is 3 L straight away from the rider" (l.336).
    const spot = at(scene.body, scene.toward + Math.PI, leapL());
    expect(own(f).leap.x1).toBeCloseTo(spot.x, 9);
    expect(own(f).leap.y1).toBeCloseTo(spot.y, 9);
    // It stands through the tell: a trigger's tell is a tell.
    ticks(f, tell - 1);
    expect(own(f).phase).toBe('tell');
    expect(f.body.pos).toEqual(scene.body);
  });

  // The keeper's row O1467 (the lead's br211 of Dec 12, 2026: "the mark of kind patch on the two caltrop
  // patches"): the marks' painter paints a patch "only where a live round item's `mark` says `patch`", and
  // the caltrops said no word, so they were drawn "as the SAME generic live circle". The word is its maker's
  // to write (src/sim/contract/types.ts, DANGER_MARK_KINDS, 'patch': "lingering ground, printed as a disc";
  // "Patches that are ONE hit share Hazard.group, and the scene hands a painter those discs together").
  it('O1467: each caltrop of a Fall Back prints the word of lingering ground, its own ring from the tick its tell begins to its end, and the rings of one Fall Back are one cast', () => {
    for (const strong of [false, true]) {
      const f = fixture(strong);
      toFallBack(f, middle(f), 2 / 3);
      tick(f);
      expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback' });
      const told = f.state.clock.tick;
      const ids = own(f).patches.map((p) => p.id);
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
        // One Fall Back is one cast: "one Graze at most once a second, on one shared clock" (l.158, l.338).
        expect(h.group).toBe(ids[0]);
        return structuredClone(h.mark);
      });
      // The word stands while they lie, as it was written.
      const endAt = hazardById(f, ids[0]!).endAt;
      until(f, () => {
        park(f);
        return f.state.clock.tick === endAt - 1;
      }, 'the last tick of the patches');
      ids.forEach((id, k) => {
        expect(hazardById(f, id).phase).toBe('live');
        expect(hazardById(f, id).mark).toEqual(printed[k]);
      });
    }
  });

  it('the strike: it leaps the card\'s length straight away from the rider in the card\'s time and does not hurt; the caltrops lie for the card\'s time; after the card\'s recovery the loop continues with no rest', () => {
    const f = fixture();
    const scene = toFallBack(f, middle(f), 2 / 3);
    tick(f);
    const patches = own(f).patches.map((p) => hazardById(f, p.id));
    const rings = patches.map((h) => structuredClone(h.shape));
    untilPhase(f, 'strike', 'fallback');
    const leap = f.ctx.ticks(kitCardNumber('M3', 'Strike', 'in_s'));
    expect(own(f).until - own(f).from).toBe(leap);
    const spot = at(scene.body, scene.toward + Math.PI, leapL());
    for (let t = 1; t <= leap; t++) {
      // A travel move at one pace (l.338): the same share of the way on every tick, the first on the tick the tell ends.
      expect(far(f.body.pos, scene.body)).toBeCloseTo((leapL() * t) / leap, 9);
      sameWay(bearing(scene.body, f.body.pos), scene.toward + Math.PI);
      // "it does not hurt": nothing of its is live but the caltrops.
      expect(standing(f).map((h) => h.id)).toEqual(patches.map((h) => h.id));
      for (const h of patches) expect(h.phase).toBe('live');
      expect(own(f)).toMatchObject({ phase: 'strike', attack: 'fallback' });
      tick(f);
    }
    expect(f.body.pos.x).toBeCloseTo(spot.x, 9);
    expect(f.body.pos.y).toBeCloseTo(spot.y, 9);
    expect(own(f)).toMatchObject({ phase: 'recovery', attack: 'fallback' });
    const recovery = f.ctx.ticks(kitCardDurationS('M3', 'Recovery'));
    expect(own(f).until - f.state.clock.tick).toBe(recovery);
    const landed = { ...f.body.pos };
    ticks(f, recovery - 1);
    expect(f.body.pos).toEqual(landed);
    // "then the loop continues" (l.339): the Fall Back took the rest's place.
    park(f);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'burst', step: 1 });
    // The caltrops lie where they locked, for the card's time from the tell's end, whatever it does.
    expect(patches.map((h) => h.shape)).toEqual(rings);
    const end = patches[0]!.endAt;
    ticks(f, end - f.state.clock.tick - 1);
    for (const h of patches) expect(h.phase).toBe('live');
    tick(f);
    for (const h of patches) expect(h.phase).toBe('spent');
    expect(own(f).patches).toEqual([]);
  });

  it('at most once a loop (l.335): with the rider on its heels it falls back once in each loop, and in its other rests it backs off', () => {
    const f = fixture();
    const tells: number[] = [];
    let last = '';
    until(f, () => {
      const o = own(f);
      const now = `${o.loop}/${o.step}/${o.attack}/${o.phase}`;
      if (now !== last && o.attack === 'fallback' && o.phase === 'tell') tells.push(o.loop);
      last = now;
      if (o.loop >= 2) return true;
      // The rider keeps within the card's range of it.
      rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), within() / 2));
      return false;
    }, 'two loops with the rider near');
    expect(tells).toEqual([0, 1]);
  });

  it('near the wall the landing spot is moved along the wall to stay the card\'s length inside it, on the side of the spot straight away; the leap keeps its length and its time', () => {
    const f = fixture();
    const ring = f.fight.ring!;
    const [inside_] = wordsOf('M3', 'Tell', /stay ([\d.]+) L inside/);
    const body = at(ring, 0, ring.r - f.body.radius);
    // The rider stands inward of it and a little to a side: straight away lies beyond the wall.
    const scene = toFallBack(f, body, Math.PI + 1 / 3);
    const straight = at(body, scene.toward + Math.PI, leapL());
    expect(fromMiddle(f, straight)).toBeGreaterThan(ring.r);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback' });
    const to = { x: own(f).leap.x1, y: own(f).leap.y1 };
    expect(fromMiddle(f, to)).toBeCloseTo(ring.r - inside_!, 9);
    expect(far(to, body)).toBeCloseTo(leapL(), 9);
    // Of the two such places, the one nearer the spot straight away.
    const mirror = { x: to.x, y: ring.y - (to.y - ring.y) };
    expect(far(to, straight)).toBeLessThan(far(mirror, straight));
    untilPhase(f, 'recovery', 'fallback');
    expect(own(f).from - hazardById(f, own(f).patches[0]!.id).liveAt).toBe(f.ctx.ticks(kitCardNumber('M3', 'Strike', 'in_s')));
    expect(f.body.pos.x).toBeCloseTo(to.x, 9);
    expect(f.body.pos.y).toBeCloseTo(to.y, 9);
  });

  it('comes before a rest and in it, and never cuts a tell short (l.162): the rider coming within range in a rest begins it there; in a tell, a strike or a recovery he begins nothing', () => {
    const f = fixture();
    const body = middle(f);
    stage(f, body, at(body, 1, within() / 2));
    // The Tracking Burst in the Fan Volley's place: the rider stands within range through its tell, its strike and its recovery.
    tick(f);
    until(f, () => own(f).phase === 'recovery' && f.state.clock.tick + 1 >= own(f).until, 'the recovery\'s end');
    expect(f.state.hazards.every((h) => h.attack !== kitCard('M3').name)).toBe(true);
    // He rides off before the rest begins: a rest.
    park(f);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'rest', attack: '', fellBack: false });
    ticks(f, 2);
    // In the rest he comes within range.
    const toward = 2;
    rideTo(f, at(f.body.pos, toward, within() / 2));
    const stood = { ...f.body.pos };
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback', step: 0 });
    expect(f.body.pos).toEqual(stood);
    const first = hazardById(f, own(f).patches[0]!.id).shape as Circle;
    expect(first.x).toBeCloseTo(stood.x, 9);
    expect(first.y).toBeCloseTo(stood.y, 9);
    // It takes the place of what was left of the rest: after it the next attack.
    untilPhase(f, 'recovery', 'fallback');
    lastTickOf(f, 'recovery', 'fallback');
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'burst', step: 1 });
  });

  it('with no way out of its rings it is not played: the rest is, and it is not tried again in that rest; the next rest asks again', () => {
    const f = fixture();
    toFallBack(f, middle(f), 2 / 3);
    const asked = () => f.calls.wayOut.filter((c) => c.marks[0]!.kind === 'circle').length;
    f.answer = (marks) => (marks[0]!.kind === 'circle' ? false : undefined);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'rest', attack: '', fellBack: false, noFall: true });
    expect(own(f).until - f.state.clock.tick).toBe(restTicks(f));
    expect(asked()).toBe(1);
    expect(standing(f)).toHaveLength(0);
    // The rider stays on it through the rest: it is not asked again.
    until(f, () => {
      if (own(f).phase !== 'rest') return true;
      rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)) + 1 / 2, within() / 2));
      return false;
    }, 'the rest\'s end');
    expect(asked()).toBe(1);
    expect(own(f).attack).toBe('burst');
    // The next rest: the rings have a way out now.
    f.answer = () => undefined;
    until(f, () => {
      if (own(f).attack === 'fallback') return true;
      rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)) + 1 / 2, within() / 2));
      return false;
    }, 'the Fall Back');
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback', step: 1 });
    expect(asked()).toBe(2);
  });

  it('touching any number of the caltrop patches of a Fall Back is one Graze at most once in lingering_ground_every_s, on one shared clock (l.158, l.338)', () => {
    const f = fixture();
    toFallBack(f, middle(f), 2 / 3);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback' });
    const patches = own(f).patches.map((p) => hazardById(f, p.id));
    expect(patches).toHaveLength(countOf('M3', /^(\w+) Landing rings/));
    // The rider's own reading of them: a hit when they go live, then one a clock's length, whatever he touches.
    const hits = sharedClock(f, patches);
    const life = patches[0]!.endAt - patches[0]!.liveAt;
    expect(hits).toBe(Math.ceil(life / f.ctx.ticks(n(f, 'lingering_ground_every_s'))));
  });
});

describe('card M4, Bolt Wall (l.346 to l.353), the stronger form\'s', () => {
  const slots = (f: F) => n(f, 'marksman.wall.slots');
  const spacing = (f: F) => radians(n(f, 'marksman.wall.fan_deg')) / (slots(f) - 1);
  /** "the line in slot 6 is aimed at the rider", "slots 9 and 10 are the gap" (l.349): as the card writes them. */
  const riderSlot = () => wordsOf('M4', 'Tell', /line in slot (\d+) is aimed at the rider/)[0]!;
  const gapSlots = () => wordsOf('M4', 'Tell', /slots (\d+) and (\d+) are the gap/);
  const wide = () => kitCardNumber('M4', 'Tell', 'wide_L');

  /** The Bolt Wall begins on the next tick: the Marksman a way from the middle, the rider a length from its bow across the ring. */
  function toWall(f: F, away: number, loop = 0) {
    before(f, 2, loop);
    const ring = f.fight.ring!;
    const body = at(ring, 2 / 3, ring.r / 2);
    const aim = 2 / 3 + Math.PI + 1 / 4;
    const rider = at(body, aim, f.body.hurtRadius + away);
    stage(f, body, rider);
    return { body, rider, aim, mouth: at(body, aim, f.body.hurtRadius) };
  }

  /** The slot of each line that shows, by the card's words: every slot but the gap's. */
  function shown(f: F): number[] {
    const out: number[] = [];
    for (let s = 1; s <= slots(f); s++) if (!gapSlots().includes(s)) out.push(s);
    return out;
  }

  it('the tell: ten lines from the one weapon point on the fan\'s evenly spaced slots, the rider\'s slot on the rider, the two slots of the gap empty two lines over on his left as the bow sees him in the first loop, for the setting\'s time', () => {
    const f = fixture(true);
    // The rider stands beyond the card's length of the fit ("two slots give that from 4.17 L").
    const scene = toWall(f, kitCardNumber('M4', 'Tell', 'from_L') * (9 / 8));
    const checks = f.calls.wayOut.length;
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'wall', step: 2 });
    const tell = f.ctx.ticks(n(f, 'marksman.wall.tell_s') + extra(f));
    expect(own(f).until - own(f).from).toBe(tell);
    const lines = linesOf(f, 'wall');
    expect(lines).toHaveLength(countOf('M4', /^(\w+) Bolt lines/));
    expect(lines).toHaveLength(slots(f) - countOf('M4', /(\w+) neighbouring slots/));
    // The gap lies the setting's count of lines over from the rider (l.349).
    expect(gapSlots()).toEqual([riderSlot() + n(f, 'marksman.wall.gap_lines_over') + 1, riderSlot() + n(f, 'marksman.wall.gap_lines_over') + 2]);
    // The first loop is an odd one: the gap is to the rider's left as the bow sees him, a turn against the clock.
    const side = -CLOCKWISE;
    expect(own(f).gap).toEqual({ side, over: n(f, 'marksman.wall.gap_lines_over'), swing: 0 });
    lines.forEach(({ hazard: h, shape }, k) => {
      expect(h.attack).toBe(kitCard('M4').name);
      expect(h.phase).toBe('tell');
      // "ten bolts fly together. Hit." (l.350)
      expect(h.class).toBe('Hit');
      expect(h.raw).toBe(rawOfClass(f, 'Hit'));
      expect(h.once).toBe(true);
      expect(shape.r).toBe(wide() / 2);
      // "all leaving the one weapon point".
      expect(shape.x0).toBeCloseTo(scene.mouth.x, 9);
      expect(shape.y0).toBeCloseTo(scene.mouth.y, 9);
      sameWay(wayOf(shape), scene.aim + side * (shown(f)[k]! - riderSlot()) * spacing(f));
      expect(fromMiddle(f, { x: shape.x1, y: shape.y1 })).toBeCloseTo(f.fight.ring!.r, 9);
      expect(h.liveAt - f.state.clock.tick).toBe(tell);
      expect(h.endAt - h.liveAt).toBe(f.ctx.ticks(kitCardDurationS('M4', 'Strike')));
    });
    // The line of the rider's slot runs through him.
    const through = lines[shown(f).indexOf(riderSlot())]!.shape;
    expect(inside(through, scene.rider)).toBe(true);
    // The whole fan spans the setting's angle.
    expect((slots(f) - 1) * spacing(f)).toBeCloseTo(radians(n(f, 'marksman.wall.fan_deg')), 12);
    // One check on the ten.
    expect(f.calls.wayOut.slice(checks).map((c) => c.marks.length)).toEqual([lines.length]);
    // The gap is clear by the setting's width at the rider's distance: the chord between the two lines that
    // bound it, less a line's width. Two slots give the card's width from the card's 4.17 L (l.349).
    const gapOf = (range: number) => 2 * range * Math.sin(((gapSlots().length + 1) * spacing(f)) / 2) - wide();
    expect(gapOf(far(scene.mouth, scene.rider))).toBeGreaterThanOrEqual(n(f, 'marksman.wall.gap_L'));
    expect(gapOf(kitCardNumber('M4', 'Tell', 'from_L'))).toBeCloseTo(n(f, 'marksman.wall.gap_L'), 2);
  });

  it('in an even loop the gap is to the rider\'s right as the bow sees him', () => {
    const f = fixture(true);
    const scene = toWall(f, kitCardNumber('M4', 'Tell', 'from_L') * (9 / 8), 1);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'wall', loop: 1 });
    expect(own(f).gap.side).toBe(CLOCKWISE);
    linesOf(f, 'wall').forEach(({ shape }, k) => sameWay(wayOf(shape), scene.aim + CLOCKWISE * (shown(f)[k]! - riderSlot()) * spacing(f)));
  });

  it('with the rider nearer, the lines beyond the gap swing outward until the gap is the setting\'s width at his distance, and no farther than the fit for a rider at the setting\'s least range', () => {
    const fit = (f: F) => n(f, 'marksman.wall.gap_fit_min_range_L');
    const cases = [
      // Between the least range and the card's 4.17 L: the fit is for his own distance.
      { away: (f: F) => (fit(f) + kitCardNumber('M4', 'Tell', 'from_L')) / 2, range: (f: F) => (fit(f) + kitCardNumber('M4', 'Tell', 'from_L')) / 2 },
      // Nearer than the least range: the fit is for a rider at the least range.
      { away: (f: F) => fit(f) / 2, range: (f: F) => fit(f) },
    ];
    for (const c of cases) {
      const f = fixture(true);
      const scene = toWall(f, c.away(f));
      tick(f);
      expect(own(f)).toMatchObject({ phase: 'tell', attack: 'wall' });
      const lines = linesOf(f, 'wall');
      const slotOf = (s: number) => lines[shown(f).indexOf(s)]!.shape;
      const [g0, g1] = gapSlots();
      const turnOf = (s: number) => {
        // How far a line stands from the aim on the gap's side, in radians.
        const d = wayOf(slotOf(s)) - scene.aim;
        return Math.atan2(Math.sin(d), Math.cos(d)) * own(f).gap.side;
      };
      // The lines up to the gap stand on their slots.
      for (const s of shown(f).filter((x) => x < g0!)) expect(turnOf(s)).toBeCloseTo((s - riderSlot()) * spacing(f), 9);
      // The clear width between the two lines that bound the gap, at the range of the fit.
      const between = turnOf(g1! + 1) - turnOf(g0! - 1);
      expect(2 * c.range(f) * Math.sin(between / 2) - wide()).toBeCloseTo(n(f, 'marksman.wall.gap_L'), 9);
      expect(own(f).gap.swing).toBeCloseTo(between - (gapSlots().length + 1) * spacing(f), 9);
      expect(own(f).gap.swing).toBeGreaterThan(0);
      // The lines beyond the gap swing as one: they keep their spacing.
      const beyond = shown(f).filter((x) => x > g1!);
      expect(beyond.length).toBeGreaterThan(1);
      for (let k = 1; k < beyond.length; k++) expect(turnOf(beyond[k]!) - turnOf(beyond[k - 1]!)).toBeCloseTo(spacing(f), 9);
    }
  });

  it('with no way out by the gap it is tried on the other side, then one line over on each side, and if none passes the Tracking Burst is played (l.349; LR471 (4))', () => {
    const over = (f: F) => n(f, 'marksman.wall.gap_lines_over');
    const tries = (f: F) => [
      { side: -CLOCKWISE, over: over(f) }, { side: CLOCKWISE, over: over(f) }, { side: -CLOCKWISE, over: over(f) - 1 }, { side: CLOCKWISE, over: over(f) - 1 },
    ];
    for (let fails = 1; fails <= 4; fails++) {
      const f = fixture(true);
      const scene = toWall(f, kitCardNumber('M4', 'Tell', 'from_L') * (9 / 8));
      const checks = f.calls.wayOut.length;
      let left = fails;
      f.answer = (marks) => (marks.length > 1 && left-- > 0 ? false : undefined);
      tick(f);
      const asked = f.calls.wayOut.slice(checks);
      if (fails < tries(f).length) {
        expect(own(f)).toMatchObject({ phase: 'tell', attack: 'wall' });
        const now = tries(f)[fails]!;
        expect(own(f).gap).toMatchObject(now);
        expect(asked).toHaveLength(fails + 1);
        // Nothing of a try that failed was laid.
        const lines = linesOf(f, 'wall');
        expect(standing(f)).toHaveLength(lines.length);
        // The gap's slots, the lines over from the rider it lies now.
        const empty = [riderSlot() + now.over + 1, riderSlot() + now.over + 2];
        const filled: number[] = [];
        for (let s = 1; s <= slots(f); s++) if (!empty.includes(s)) filled.push(s);
        lines.forEach(({ shape }, k) => {
          const d = wayOf(shape) - scene.aim;
          const turn = Math.atan2(Math.sin(d), Math.cos(d)) * now.side;
          const slot = filled[k]!;
          if (slot < empty[0]!) expect(turn).toBeCloseTo((slot - riderSlot()) * spacing(f), 9);
          else expect(turn).toBeCloseTo((slot - riderSlot()) * spacing(f) + own(f).gap.swing, 9);
        });
      } else {
        // The attack is swapped for the plain one (l.144).
        expect(own(f)).toMatchObject({ phase: 'tell', attack: 'burst', step: 2 });
        expect(asked.map((c) => c.marks.length > 1)).toEqual([true, true, true, true, false]);
        expect(standing(f)).toHaveLength(1);
      }
    }
  });

  it('the strike and the recovery: the ten bolts fly together for the card\'s time; it is open for the card\'s recovery; then the rest', () => {
    const f = fixture(true);
    toWall(f, kitCardNumber('M4', 'Tell', 'from_L') * (9 / 8));
    tick(f);
    const lines = linesOf(f, 'wall');
    untilPhase(f, 'strike', 'wall');
    const strike = f.ctx.ticks(kitCardDurationS('M4', 'Strike'));
    expect(own(f).until - own(f).from).toBe(strike);
    expect(lines.every((l) => l.hazard.phase === 'live')).toBe(true);
    ticks(f, strike - 1);
    expect(lines.every((l) => l.hazard.phase === 'live')).toBe(true);
    expect(f.fight.open).toBe(false);
    const opened = events(f, 'bossOpen').length;
    tick(f);
    expect(lines.every((l) => l.hazard.phase === 'spent')).toBe(true);
    expect(own(f)).toMatchObject({ phase: 'recovery', attack: 'wall' });
    // "Open for this recovery" (l.351).
    const recovery = f.ctx.ticks(kitCardDurationS('M4', 'Recovery'));
    expect(own(f).until - f.state.clock.tick).toBe(recovery);
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil).toBe(own(f).until);
    ticks(f, recovery - 1);
    expect(f.fight.open).toBe(true);
    park(f);
    tick(f);
    expect(f.fight.open).toBe(false);
    expect(events(f, 'bossOpen').slice(opened).map((e) => (e as { open: boolean }).open)).toEqual([true, false]);
    expect(own(f)).toMatchObject({ phase: 'rest', attack: '', step: 2 });
    expect(own(f).until - f.state.clock.tick).toBe(restTicks(f));
  });

  it('the plain form never plays it', () => {
    const f = fixture();
    until(f, () => {
      park(f);
      return own(f).loop >= 2;
    }, 'two loops');
    expect(f.state.hazards.some((h) => h.attack === kitCard('M4').name)).toBe(false);
  });
});

describe('how the Marksman moves (l.304)', () => {
  /** A rest begins on the next tick. */
  function toRest(f: F): void {
    lastTickOf(f, 'recovery', 'fan');
  }

  it('in a rest, nearer than the kept length it backs off straight away from the rider at Run, no farther than the kept length', () => {
    const f = fixture();
    toRest(f);
    const keep = n(f, 'marksman.keep_L');
    const within = kitCardNumber('M3', 'When', 'within_L');
    // Nearer than the kept length, beyond the Fall Back's range.
    const away = (keep + within) / 2;
    const body = at(middle(f), 1, 1 / 2);
    const rider = at(body, 1 + Math.PI, away);
    stage(f, body, rider);
    tick(f);
    expect(own(f).phase).toBe('rest');
    const stride = run(f) / f.data.stepHz;
    // Its first tick of the rest is a stride too.
    expect(far(f.body.pos, rider)).toBeCloseTo(away + stride, 9);
    sameWay(bearing(rider, f.body.pos), 1);
    let last = far(f.body.pos, rider);
    const rest = own(f).until - f.state.clock.tick;
    for (let t = 1; t < rest; t++) {
      tick(f);
      const now = far(f.body.pos, rider);
      // A stride of Run, or what is left to the kept length.
      expect(now - last).toBeCloseTo(Math.min(stride, Math.max(0, keep - last)), 9);
      expect(now).toBeLessThanOrEqual(keep + 1e-9);
      last = now;
      if (keep - now < 1e-9) break;
    }
    // It came to the kept length within the rest.
    expect(last).toBeCloseTo(keep, 9);
  });

  it('in a rest, at the kept length or beyond it circles sideways at Walk and never closes in', () => {
    const f = fixture();
    toRest(f);
    const keep = n(f, 'marksman.keep_L');
    const body = at(middle(f), 1, 1 / 2);
    const rider = at(body, 1 + Math.PI, keep);
    stage(f, body, rider);
    const stride = walk(f) / f.data.stepHz;
    tick(f);
    expect(own(f).phase).toBe('rest');
    let last = { ...body };
    const rest = own(f).until - f.state.clock.tick;
    for (let t = 0; t < rest; t++) {
      if (t > 0) tick(f);
      // A stride of Walk at right angles to the line to the rider.
      expect(far(f.body.pos, last)).toBeCloseTo(stride, 9);
      const across = (f.body.pos.x - last.x) * (last.x - rider.x) + (f.body.pos.y - last.y) * (last.y - rider.y);
      expect(across).toBeCloseTo(0, 9);
      expect(far(f.body.pos, rider)).toBeGreaterThanOrEqual(far(last, rider));
      // Its speed is its stride (the picture reads it).
      expect(Math.hypot(f.body.vel.x, f.body.vel.y)).toBeCloseTo(walk(f), 6);
      last = { ...f.body.pos };
    }
    // With the rider farther off than the kept length it circles all the same: he has to chase it.
    const g = fixture();
    toRest(g);
    const off = at(body, 1 + Math.PI, keep + 1);
    stage(g, body, off);
    tick(g);
    expect(far(g.body.pos, off)).toBeGreaterThanOrEqual(keep + 1);
    expect(far(g.body.pos, body)).toBeCloseTo(stride, 9);
  });

  it('at the ring wall it circles along the wall, and turns about when the wall stops its stride', () => {
    const f = fixture();
    toRest(f);
    const ring = f.fight.ring!;
    const most = ring.r - f.body.radius;
    // At the wall, the rider in the middle: sideways is along the wall.
    stage(f, at(ring, 1, most), middle(f));
    const stride = walk(f) / f.data.stepHz;
    const turn = own(f).turn;
    let last = { ...f.body.pos };
    const rest = restTicks(f);
    for (let t = 0; t < rest - 1; t++) {
      tick(f);
      expect(fromMiddle(f, f.body.pos)).toBeLessThanOrEqual(most + 1e-9);
      expect(far(f.body.pos, last)).toBeGreaterThan(stride / 2);
      last = { ...f.body.pos };
    }
    expect(own(f).turn).toBe(turn);

    // The rider beside it at the wall: one side is the wall itself, and it turns to the other.
    const g = fixture();
    toRest(g);
    const at0 = at(ring, 1, most);
    const keep = n(g, 'marksman.keep_L');
    // He stands at the wall too, the kept length along it, on the hand from which its side leads outward.
    const side = own(g).turn;
    const round = 2 * Math.asin(keep / (2 * most));
    const rider = [1, -1].map((hand) => at(ring, 1 + hand * round, most)).find((r) => {
      const sx = -(at0.y - r.y) * side;
      const sy = (at0.x - r.x) * side;
      return sx * (at0.x - ring.x) + sy * (at0.y - ring.y) > 0;
    })!;
    expect(far(rider, at0)).toBeCloseTo(keep, 9);
    stage(g, at0, rider);
    tick(g);
    expect(own(g).phase).toBe('rest');
    expect(own(g).turn).toBe(-side);
    expect(far(g.body.pos, at0)).toBeCloseTo(stride, 9);
    expect(fromMiddle(g, g.body.pos)).toBeLessThanOrEqual(most + 1e-9);
  });

  it('it stands through every tell, strike, recovery and opening, with the rider on it', () => {
    const f = fixture(true);
    let stood = { ...f.body.pos };
    let last = '';
    until(f, () => {
      const o = own(f);
      const now = `${o.loop}/${o.step}/${o.attack}/${o.phase}`;
      const moving = o.phase === 'rest' || (o.attack === 'fallback' && o.phase === 'strike') || (o.attack === 'fallback' && o.phase === 'recovery' && now !== last);
      if (now === last && !moving) expect(f.body.pos).toEqual(stood);
      stood = { ...f.body.pos };
      last = now;
      if (o.loop >= 1) return true;
      rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), kitCardNumber('M3', 'When', 'within_L') / 2));
      return false;
    }, 'a loop with the rider near');
  });
});

describe('a Freeze and a Rise again', () => {
  it('a Freeze holds its rest, its recovery and its opening, each longer by the hold, and holds no tell and no strike (LR67)', () => {
    const f = fixture();
    const hold = 9;
    // A tell is not held.
    tick(f);
    expect(own(f).phase).toBe('tell');
    const live = linesOf(f, 'fan')[0]!.hazard.liveAt;
    f.body.stunUntil = f.state.clock.tick + 5;
    untilPhase(f, 'strike', 'fan');
    expect(f.state.clock.tick).toBe(live);
    untilPhase(f, 'recovery', 'fan');
    // The ticks after this one and before the freeze's end are held.
    f.body.stunUntil = f.state.clock.tick + 1 + hold;
    let log = phaseLog(f, () => {
      park(f);
      return own(f).phase !== 'recovery';
    });
    expect(log[0]!.ticks).toBe(f.ctx.ticks(kitCardDurationS('M1', 'Recovery')) + hold);
    // Its rest is held: it stands for the freeze, then it walks.
    expect(own(f).phase).toBe('rest');
    const stood = { ...f.body.pos };
    f.body.stunUntil = f.state.clock.tick + 1 + hold;
    const until_ = own(f).until;
    ticks(f, hold);
    expect(f.body.pos).toEqual(stood);
    expect(own(f).until).toBe(until_ + hold);
    tick(f);
    expect(f.body.pos).not.toEqual(stood);
    // Its opening is longer by the hold.
    lastTickOf(f, 'recovery', 'burst');
    lastTickOf(f, 'recovery', 'fan');
    tick(f);
    expect(own(f).phase).toBe('opening');
    f.body.stunUntil = f.state.clock.tick + 1 + hold;
    log = phaseLog(f, () => own(f).phase !== 'opening');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(n(f, 'boss_opening_s')) + hold);
    expect(f.fight.open).toBe(false);
  });

  it('at a Rise again its lines are spent and its caltrops that lie stay (l.196 "caltrop patches stay"; row O3173), an opening closes, it rests the seconds given and starts the loop again from the first attack with plain tells (LR34)', () => {
    const f = fixture();
    // A Fall Back's caltrops lie, and the first line of a Tracking Burst shows.
    lastTickOf(f, 'recovery', 'fan');
    stage(f, middle(f), at(middle(f), 1, kitCardNumber('M3', 'When', 'within_L') / 2));
    tick(f);
    lastTickOf(f, 'recovery', 'fallback');
    ticks(f, 2);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'burst' });
    expect(own(f).patches.length).toBeGreaterThan(0);
    expect(own(f).shots.length).toBeGreaterThan(0);
    // The caltrops lie live; the lines stand beside them.
    const lay = standing(f).filter((h) => own(f).patches.some((p) => p.id === h.id));
    expect(lay.length).toBe(own(f).patches.length);
    expect(lay.every((h) => h.phase === 'live' && !h.once)).toBe(true);
    expect(standing(f).length).toBeGreaterThan(lay.length);
    const ends = lay.map((h) => h.endAt);
    const seconds = n(f, 'revive_boss_rest_s');
    f.role.rest(f.state, f.ctx, f.fight, f.body, seconds);
    // The caltrops lie on, live, with the end they had, and the bag keeps them; nothing else of it stands
    // (tests/sim/boss/rise-lying-ground.test.ts holds their end, and caltrops still in their tell).
    expect(standing(f)).toEqual(lay);
    expect(lay.map((h) => h.phase)).toEqual(lay.map(() => 'live'));
    expect(lay.map((h) => h.endAt)).toEqual(ends);
    expect(own(f).patches.map((p) => p.id)).toEqual(lay.map((h) => h.id));
    expect(own(f)).toMatchObject({ phase: 'rest', attack: '', shots: [], fellBack: false, rose: true });
    const log = phaseLog(f, () => {
      park(f);
      return own(f).phase !== 'rest';
    });
    expect(log[0]!.ticks).toBe(f.ctx.ticks(seconds));
    // No line of the burst that was broken off shows after it.
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fan', step: 0 });
    expect(own(f).shots.every((s) => s.attack === 'fan')).toBe(true);
    // Plain tells: the first loop's extra is gone.
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(n(f, 'marksman.fan.tell_s')));

    const g = fixture();
    lastTickOf(g, 'recovery', 'burst');
    lastTickOf(g, 'recovery', 'fan');
    tick(g);
    expect(g.fight.open).toBe(true);
    g.role.rest(g.state, g.ctx, g.fight, g.body, seconds);
    expect(g.fight.open).toBe(false);
    expect(own(g).phase).toBe('rest');
  });

  it('its bag is plain data: it survives a save as it stands, in every phase of a loop', () => {
    const f = fixture(true);
    let last = '';
    until(f, () => {
      const o = own(f);
      const now = `${o.step}/${o.attack}/${o.phase}`;
      if (now !== last) expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
      last = now;
      if (o.loop >= 1) return true;
      // The rider near it in the second half of the loop: a Fall Back is in the bag too.
      if (o.step >= 2) rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), kitCardNumber('M3', 'When', 'within_L') / 2));
      else park(f);
      return false;
    }, 'a loop');
  });
});

describe('the seams of a land\'s signature (MarksmanSeams)', () => {
  it('before: asked when an attack of the loop would begin; with a place it walks there, stands open for the seconds, and the attack begins with its full tell; with `skip` the attack is left out', () => {
    const asked: string[] = [];
    let mode: 'stand' | 'skip' = 'stand';
    let answered = 0;
    const seams: MarksmanSeams = {};
    const f = fixture(false, seams);
    const place = () => at(middle(f), 2, 1);
    seams.before = (_s, _c, _f, _b, attack) => {
      asked.push(attack);
      if (attack !== 'burst' || answered > 0) return null;
      answered += 1;
      return mode === 'stand' ? { at: place(), openS: T.open } : { skip: true };
    };
    until(f, () => {
      park(f);
      return own(f).phase === 'beat';
    }, 'the stand before the Tracking Burst');
    expect(asked).toEqual(['fan', 'burst']);
    expect(own(f).inter).toMatchObject({ part: 'come', next: 'burst', instead: false });
    expect(standing(f)).toHaveLength(0);
    // It comes there at Walk.
    const from = { ...f.body.pos };
    tick(f);
    expect(far(from, f.body.pos)).toBeCloseTo(Math.min(walk(f) / f.data.stepHz, far(from, place())), 9);
    until(f, () => own(f).inter?.part === 'stand', 'the stand');
    expect(f.body.pos).toEqual(place());
    expect(f.fight.open).toBe(true);
    ticks(f, f.ctx.ticks(T.open));
    expect(f.fight.open).toBe(false);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'burst', step: 1 });
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(n(f, 'marksman.burst.tell_s') + extra(f)));
    // Asked again after the stand it answered, and that once.
    expect(asked).toEqual(['fan', 'burst', 'burst']);

    mode = 'skip';
    answered = 0;
    asked.length = 0;
    const g = fixture(false, seams);
    const log = phaseLog(g, () => {
      park(g);
      return own(g).loop >= 1;
    });
    // The Tracking Burst is left out: what follows it follows, the rest.
    expect(log.filter((l) => l.phase === 'tell').map((l) => l.attack)).toEqual(['fan', 'fan']);
    expect(log.filter((l) => l.phase === 'rest')).toHaveLength(2);
    // The last is the next loop's first.
    expect(asked).toEqual(['fan', 'burst', 'fan', 'fan']);
  });

  it('before with `waitS`: it comes to the place, stands there shut for the wait, then open for the seconds, and the attack begins with its full tell; a wait with no opening is never open', () => {
    for (const openS of [T.open, 0]) {
      let answered = 0;
      const seams: MarksmanSeams = {};
      const f = fixture(false, seams);
      const place = () => at(middle(f), 2, 1);
      seams.before = (_s, _c, _f, _b, attack) => {
        if (attack !== 'burst' || answered > 0) return null;
        answered += 1;
        return { at: place(), openS, waitS: T.tell };
      };
      until(f, () => {
        park(f);
        return own(f).inter?.part === 'stand';
      }, 'the stand before the attack');
      // Its own condition: it has come to the place and nothing of the attack has begun.
      expect(f.body.pos).toEqual(place());
      expect(standing(f)).toHaveLength(0);
      // The wait: every tick of it shut.
      const wait = f.ctx.ticks(T.tell);
      for (let k = 0; k < wait; k += 1) {
        expect(f.fight.open, `tick ${k} of the wait`).toBe(false);
        expect(own(f).phase).toBe('beat');
        tick(f);
      }
      // Then the opening, if it has one, its whole time.
      const open = f.ctx.ticks(openS);
      for (let k = 0; k < open; k += 1) {
        expect(f.fight.open, `tick ${k} of the opening`).toBe(true);
        expect(own(f).phase).toBe('beat');
        tick(f);
      }
      expect(f.fight.open).toBe(false);
      expect(own(f)).toMatchObject({ phase: 'tell', attack: 'burst', step: 1 });
      expect(own(f).until - own(f).from).toBe(f.ctx.ticks(n(f, 'marksman.burst.tell_s') + extra(f)));
      expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
    }
  });

  it('lines and locked: the answer\'s lines stand in the place of the kit\'s and are checked with its other marks; a neutral mark is no hazard; each line flies its delay after the tell\'s end; `locked` is told what locked', () => {
    const seams: MarksmanSeams = {};
    const f = fixture(false, seams);
    const seen: { attack: string; nth: number; lines: Bolt[] }[] = [];
    const told: { attack: string; nth: number; lines: Bolt[] }[] = [];
    const pool: Shape = { kind: 'circle', x: middle(f).x, y: middle(f).y, r: 1 / 2 };
    const sign_: Shape = { kind: 'circle', x: middle(f).x + 1, y: middle(f).y, r: 1 / 4 };
    seams.lines = (_s, _c, _f, _b, attack, nth, lines) => {
      seen.push({ attack, nth, lines: structuredClone(lines) });
      if (attack !== 'fan') return null;
      // The first two lines only, each cut to half its length, the second later than the first.
      const cut = lines.slice(0, 2).map((l) => ({ x0: l.x0, y0: l.y0, x1: (l.x0 + l.x1) / 2, y1: (l.y0 + l.y1) / 2 }));
      return { lines: cut, also: [{ shape: pool, class: 'Graze' }, { shape: sign_, class: null }], delayS: [0, T.delay] };
    };
    seams.locked = (_s, _c, _f, _b, attack, nth, lines) => {
      told.push({ attack, nth, lines: structuredClone(lines) });
    };
    const scene = apart(f);
    stage(f, scene.body, scene.rider);
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fan' });
    const count = countOf('M1', /^(\w+) Bolt lines/);
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({ attack: 'fan', nth: 0 });
    expect(seen[0]!.lines).toHaveLength(count);
    const lines = linesOf(f, 'fan');
    expect(lines).toHaveLength(2);
    lines.forEach(({ shape }, k) => {
      const kit = seen[0]!.lines[k]!;
      expect(shape).toEqual({ kind: 'capsule', x0: kit.x0, y0: kit.y0, x1: (kit.x0 + kit.x1) / 2, y1: (kit.y0 + kit.y1) / 2, r: kitCardNumber('M1', 'Tell', 'wide_L') / 2 });
    });
    // The check ran on the answer's lines and its mark of a class, not on the neutral one.
    const check = f.calls.wayOut[f.calls.wayOut.length - 1]!;
    expect(check.marks).toHaveLength(3);
    expect(check.marks[2]).toEqual(pool);
    // The mark of a class is a hazard that tells and strikes with the lines; the neutral one is kept for the picture.
    const tell = f.ctx.ticks(n(f, 'marksman.fan.tell_s') + extra(f));
    const strike = f.ctx.ticks(kitCardDurationS('M1', 'Strike'));
    expect(own(f).also).toHaveLength(1);
    const also = hazardById(f, own(f).also[0]!.id);
    expect(also).toMatchObject({ class: 'Graze', phase: 'tell', once: false, shape: pool, raw: rawOfClass(f, 'Graze'), attack: kitCard('M1').name });
    expect(also.liveAt - f.state.clock.tick).toBe(tell);
    expect(also.endAt - also.liveAt).toBe(strike);
    expect(own(f).neutral).toEqual([sign_]);
    expect(standing(f)).toHaveLength(3);
    // The delays.
    expect(lines[0]!.hazard.liveAt - f.state.clock.tick).toBe(tell);
    expect(lines[1]!.hazard.liveAt - f.state.clock.tick).toBe(tell + f.ctx.ticks(T.delay));
    expect(told).toEqual([{ attack: 'fan', nth: 0, lines: lines.map((l) => ({ x0: l.shape.x0, y0: l.shape.y0, x1: l.shape.x1, y1: l.shape.y1 })) }]);
    // The strike lasts until the last line has flown; the neutral mark goes with the recovery.
    untilPhase(f, 'strike', 'fan');
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(T.delay) + strike);
    expect(also.phase).toBe('live');
    untilPhase(f, 'recovery', 'fan');
    expect(also.phase).toBe('spent');
    expect(own(f).neutral).toEqual([]);
    expect(standing(f)).toHaveLength(0);
    // Each line of a Tracking Burst is asked with its number; a line whose check fails is not told.
    lastTickOf(f, 'rest', '');
    f.answer = () => (own(f).attack === 'burst' && own(f).burst.shown >= 1 ? false : undefined);
    tick(f);
    untilPhase(f, 'recovery', 'burst');
    expect(seen.slice(1).map((s) => `${s.attack} ${s.nth}`)).toEqual(['burst 0', 'burst 1']);
    expect(told.slice(1).map((s) => `${s.attack} ${s.nth}`)).toEqual(['burst 0']);
  });

  it('lays: asked once on every tick it is moved, after its clocks (what `flown` told on that tick is known); each ground it answers is laid beside the loop with its own check, a tell and then live; with no way out none is laid', () => {
    const seams: MarksmanSeams = {};
    const f = fixture(false, seams);
    const asked: number[] = [];
    const told: number[] = [];
    let give = 0;
    const place = () => at(middle(f), 2, 1);
    const pool = (name: string, k: number): Ground => ({ name, class: 'Graze', tellS: T.tell, lifeS: T.life, once: false, marks: [{ kind: 'circle', x: place().x + k, y: place().y, r: 1 / 2 }] });
    seams.flown = () => {
      told.push(f.state.clock.tick);
      return null;
    };
    seams.lays = () => {
      const now = f.state.clock.tick;
      asked.push(now);
      // The first strike told of on this tick is known here: the clocks ran first.
      if (give === 0 && told.includes(now)) {
        give = 1;
        return [pool('a pool', 0), pool('a pool', 1)];
      }
      if (give === 2) {
        give = 3;
        return [pool('no pool', 0)];
      }
      return null;
    };
    const first = f.state.clock.tick;
    until(f, () => {
      park(f);
      return give === 1;
    }, 'the end of a line that struck');
    const laidOn = asked[asked.length - 1]!;
    // Its own condition: a strike was told of on the tick the ground was given.
    expect(told).toContain(laidOn);
    // Asked once a tick, every tick.
    expect(asked).toEqual(Array.from({ length: laidOn - asked[0]! + 1 }, (_, k) => asked[0]! + k));
    expect(asked[0]! - first).toBeLessThanOrEqual(1);
    // Both grounds laid on that tick, each with its own tell (longer by the first loop's extra) and its life.
    const pools = f.state.hazards.filter((h) => h.attack === 'a pool');
    expect(pools).toHaveLength(2);
    for (const p of pools) {
      expect(p).toMatchObject({ class: 'Graze', once: false, raw: rawOfClass(f, 'Graze') });
      expect(p.liveAt - laidOn).toBe(f.ctx.ticks(T.tell + extra(f)));
      expect(p.endAt - p.liveAt).toBe(f.ctx.ticks(T.life));
    }
    expect(own(f).ground.map((g) => g.id)).toEqual(expect.arrayContaining(pools.map((p) => p.id)));
    // Each was checked as its own mark.
    for (const p of pools) expect(f.calls.wayOut.some((c) => c.marks.length === 1 && c.marks[0]!.kind === 'circle' && c.marks[0]!.x === (p.shape as { x: number }).x)).toBe(true);
    until(f, () => {
      park(f);
      return f.state.clock.tick >= pools[0]!.liveAt;
    }, 'the strike of the pools');
    expect(pools.map((p) => p.phase)).toEqual(['live', 'live']);
    // No way out: none is laid.
    f.answer = (marks) => (marks.some((m) => m.kind === 'circle' && m.x === place().x && m.r === 1 / 2) ? false : undefined);
    give = 2;
    tick(f);
    expect(give).toBe(3);
    expect(f.state.hazards.filter((h) => h.attack === 'no pool')).toEqual([]);
    expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
  });

  it('ground that was `told`: laid live on the tick it is answered, with no tell of its own and no second check, only where it is the place told: the same shape at the same place, a mark that locked with the attack, was counted in the way-out check of that lock (`lands`) and stood there for the whole tell the card gives it (BUILD-24: no strike with nothing drawn before it); elsewhere, of another size, untold, shown but not counted, or before the tell is over, none is laid', () => {
    for (const mode of ['told', 'elsewhere', 'wider', 'untold', 'uncounted', 'early'] as const) {
      const seams: MarksmanSeams = {};
      const f = fixture(false, seams);
      const place = () => at(middle(f), 2, 1);
      const disk = (): AnyShape => ({ kind: 'circle', x: place().x, y: place().y, r: 1 / 2 });
      const mark = (): AnyShape => {
        if (mode === 'elsewhere') return { kind: 'circle', x: place().x + 1, y: place().y, r: 1 / 2 };
        if (mode === 'wider') return { kind: 'circle', x: place().x, y: place().y, r: 1 };
        return disk();
      };
      const cloud = (): Ground => ({ name: 'a cloud', class: 'Graze', tellS: 0, lifeS: T.life, once: false, told: true, marks: [mark()] });
      let lockedOn = -1;
      let laidOn = -1;
      // The signature tells the place with the attack: a neutral mark that locks with its lines.
      seams.lines = (_s, _c, _f, _b, attack, nth, kit) => {
        if (attack !== 'fan' || nth !== 0 || lockedOn >= 0) return null;
        lockedOn = f.state.clock.tick;
        return mode === 'untold' ? null : { lines: kit, also: [{ shape: disk(), class: null, ...(mode === 'uncounted' ? {} : { lands: true }) }] };
      };
      seams.flown = () => {
        if (laidOn >= 0 || mode === 'early') return null;
        laidOn = f.state.clock.tick;
        return cloud();
      };
      // Before the tell is over: handed on the tick after the lock.
      seams.lays = () => {
        if (mode !== 'early' || laidOn >= 0 || lockedOn < 0 || f.state.clock.tick <= lockedOn) return null;
        laidOn = f.state.clock.tick;
        return [cloud()];
      };
      const ofCloud = (marks: AnyShape[]) => marks.length === 1 && JSON.stringify(marks[0]) === JSON.stringify(mark());
      // A check of the cloud alone would find no way out.
      f.answer = (marks) => (ofCloud(marks) ? false : undefined);
      const shown = () => own(f).neutral.some((m) => JSON.stringify(m) === JSON.stringify(disk()));
      let stood = 0;
      until(f, () => {
        park(f);
        if (laidOn >= 0) return true;
        // The mark told stands on every tick from its lock on.
        if (lockedOn >= 0 && shown()) stood += 1;
        return false;
      }, 'the end of a line that struck');
      // Its own conditions: a first loop, whose tells are longer by the extra; the lock was asked.
      expect(own(f).loop).toBe(0);
      expect(lockedOn).toBeGreaterThanOrEqual(0);
      const tell = f.ctx.ticks(n(f, 'marksman.fan.tell_s') + extra(f));
      expect(tell).toBeGreaterThan(1);
      const clouds = f.state.hazards.filter((h) => h.attack === 'a cloud');
      expect(f.calls.wayOut.filter((c) => ofCloud(c.marks)), `${mode}: no second check`).toEqual([]);
      // The place told to come was counted with the attack's own marks in the lock's one check, where `lands` says so.
      const counted = f.calls.wayOut.filter((c) => c.marks.length > 1 && c.marks.some((m) => JSON.stringify(m) === JSON.stringify(disk())));
      expect(counted.length > 0, `${mode}: counted at the lock`).toBe(mode !== 'untold' && mode !== 'uncounted');
      if (mode !== 'told') {
        expect(clouds, `${mode}: none is laid`).toEqual([]);
        if (mode === 'early') expect(laidOn - lockedOn).toBeLessThan(tell);
        continue;
      }
      // The place told: the mark stood there on every tick from the lock to the tick the ground is laid,
      // no less than the whole tell the card gives the attack.
      expect(stood).toBe(laidOn - lockedOn);
      expect(laidOn - lockedOn).toBeGreaterThanOrEqual(tell);
      // The ground laid is the place told: the same shape at the same place, live on that tick.
      expect(clouds).toHaveLength(1);
      const laid = clouds[0]!;
      expect(laid.shape).toEqual(disk());
      expect(laid.phase).toBe('live');
      expect(laid.liveAt).toBe(laidOn);
      expect(laid.endAt - laid.liveAt).toBe(f.ctx.ticks(T.life));
      expect(own(f).ground.map((g) => g.id)).toContain(laid.id);
      expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
      ticks(f, laid.endAt - laidOn);
      expect(laid.phase).toBe('spent');
    }
  });

  it('ground that is not `told` and has no tell of its own: in a first loop it waits the extra of a first loop and is checked', () => {
    const seams: MarksmanSeams = {};
    const f = fixture(false, seams);
    const place = () => at(middle(f), 2, 1);
    let laidOn = -1;
    seams.flown = () => {
      if (laidOn >= 0) return null;
      laidOn = f.state.clock.tick;
      const ground: Ground = { name: 'a cloud', class: 'Graze', tellS: 0, lifeS: T.life, once: false, marks: [{ kind: 'circle', x: place().x, y: place().y, r: 1 / 2 }] };
      return ground;
    };
    until(f, () => {
      park(f);
      return laidOn >= 0;
    }, 'the end of a line that struck');
    expect(own(f).loop).toBe(0);
    expect(f.ctx.ticks(extra(f))).toBeGreaterThan(0);
    const clouds = f.state.hazards.filter((h) => h.attack === 'a cloud');
    expect(clouds).toHaveLength(1);
    expect(clouds[0]!.phase).toBe('tell');
    expect(clouds[0]!.liveAt - laidOn).toBe(f.ctx.ticks(extra(f)));
    expect(f.calls.wayOut.filter((c) => c.marks.length === 1 && c.marks[0]!.kind === 'circle' && c.marks[0]!.x === place().x && c.marks[0]!.y === place().y)).toHaveLength(1);
  });

  it('groundLaid (DOOR A4, B10): the signature is told of the ground it asked for on the tick the role answers it: laid, with the ids of its hazards in the order of its marks and the ticks it goes live and ends; not laid (no way out), with null; a hazard it spends by its id before it is live never goes live', () => {
    for (const mode of ['laid', 'refused'] as const) {
      const seams: MarksmanSeams = {};
      const f = fixture(false, seams);
      const place = (k: number) => at(middle(f), 2 + k, 1);
      const marks = (): AnyShape[] => [0, 1].map((k) => ({ kind: 'circle' as const, x: place(k).x, y: place(k).y, r: 1 / 2 }));
      const cloud = (): Ground => ({ name: 'a cloud', class: 'Graze', tellS: T.life, lifeS: T.life, once: false, marks: marks() });
      const isCloud = (given: AnyShape[]) => JSON.stringify(given) === JSON.stringify(marks());
      if (mode === 'refused') f.answer = (given) => (isCloud(given) ? false : undefined);
      let askedOn = -1;
      const heard: { on: number; ground: Ground; laid: { ids: number[]; liveAt: number; endAt: number } | null }[] = [];
      seams.flown = () => {
        if (askedOn >= 0) return null;
        askedOn = f.state.clock.tick;
        return cloud();
      };
      seams.groundLaid = (_s, _c, _f, body, ground, laid) => {
        expect(body.id).toBe(f.body.id);
        heard.push({ on: f.state.clock.tick, ground: structuredClone(ground), laid: laid === null ? null : structuredClone(laid) });
      };
      until(f, () => {
        park(f);
        return askedOn >= 0;
      }, 'the end of a line that struck');
      expect(heard).toHaveLength(1);
      expect(heard[0]!.on).toBe(askedOn);
      expect(heard[0]!.ground).toEqual(cloud());
      const clouds = f.state.hazards.filter((h) => h.attack === 'a cloud');
      if (mode === 'refused') {
        expect(heard[0]!.laid).toBeNull();
        expect(clouds).toEqual([]);
        continue;
      }
      const laid = heard[0]!.laid!;
      expect(clouds).toHaveLength(2);
      // The ids, in the order of the marks; the clock the role gave them.
      expect(laid.ids).toEqual(clouds.map((h) => h.id));
      expect(clouds.map((h) => h.shape)).toEqual(marks());
      expect(laid.liveAt).toBe(clouds[0]!.liveAt);
      expect(laid.endAt).toBe(clouds[0]!.endAt);
      expect(laid.liveAt).toBe(askedOn + f.ctx.ticks(tellSeconds(f.data, own(f), T.life)));
      expect(laid.liveAt).toBeGreaterThan(askedOn + 1);
      // The right to spend one before it is live: it never goes live; its fellow does.
      spend(f.state, laid.ids[0]!);
      ticks(f, laid.liveAt - askedOn);
      expect(clouds[0]!.phase).toBe('spent');
      expect(clouds[1]!.phase).toBe('live');
    }
  });

  it('Ground.mark and Ground.shared (SIGNS B\'s one mark word; SIGNS A\'s one hit): a ground that names its footprint\'s family has it printed on each of its marks from the tick it is laid, the shape its own; one that says its marks share one hit has them in one group, the first mark\'s; a ground that says neither is laid as before', () => {
    for (const mode of ['said', 'plain'] as const) {
      const seams: MarksmanSeams = {};
      const f = fixture(false, seams);
      const place = (k: number) => at(middle(f), 2 + k, 1);
      const marks = (): AnyShape[] => [0, 1].map((k) => ({ kind: 'circle' as const, x: place(k).x, y: place(k).y, r: 1 / 2 }));
      let askedOn = -1;
      seams.flown = () => {
        if (askedOn >= 0) return null;
        askedOn = f.state.clock.tick;
        const ground: Ground = { name: 'a spark', class: 'Graze', tellS: T.life, lifeS: T.life, once: true, marks: marks() };
        return mode === 'said' ? { ...ground, mark: 'ring', shared: true } : ground;
      };
      until(f, () => {
        park(f);
        return askedOn >= 0;
      }, 'the end of a line that struck');
      const sparks = f.state.hazards.filter((h) => h.attack === 'a spark');
      expect(sparks).toHaveLength(2);
      if (mode === 'plain') {
        for (const h of sparks) {
          expect('mark' in h).toBe(false);
          expect('group' in h).toBe(false);
        }
        continue;
      }
      sparks.forEach((h, k) => {
        // The tell's first tick is the role's word on every hazard of a boss (role.ts, H6).
        expect(h.tellAt).toBe(askedOn);
        expect(h.mark).toEqual({ kind: 'ring', shape: marks()[k], from: askedOn });
        // The print is its own copy: moving the hazard's shape moves no print.
        expect(h.mark!.shape).not.toBe(h.shape);
        expect(h.group).toBe(sparks[0]!.id);
        expect(h.once).toBe(true);
        expect('again' in h).toBe(false);
      });
    }
  });

  it.each([['roll'], ['shot'], ['unsaid']] as const)('Ground.travels (DOOR B9; SIGNS A\'s mark that flies its line), as a %s (unsaid: a roll): the ground\'s last mark, the lane as it is told, is laid, told and checked as every mark is; in its life it hurts only where it is on the tick, cut at the lane\'s two ends, and is spent at its end', (word) => {
    const as = word === 'shot' ? 'shot' : 'roll';
    const seams: MarksmanSeams = {};
    const f = fixture(false, seams);
    const wide = 1;
    const from = at(middle(f), 2, 1);
    const to = at(middle(f), 2 + Math.PI, 2);
    const long = far(from, to);
    const aim = bearing(from, to);
    const lane: Capsule = { kind: 'capsule', x0: from.x, y0: from.y, x1: to.x, y1: to.y, r: wide / 2 };
    const lead = n(f, 'boss_leading_edge_L');
    let askedOn = -1;
    let laid: { ids: number[]; liveAt: number; endAt: number } | null = null;
    const checks = () => f.calls.wayOut.length;
    let before = 0;
    seams.flown = () => {
      if (askedOn >= 0) return null;
      askedOn = f.state.clock.tick;
      before = checks();
      return { name: 'a haul', class: 'Hit', tellS: T.tell, lifeS: T.life, once: false, marks: [toldOfLane(lane)], travels: { from: { ...from }, to: { ...to }, wideL: wide, ...(word === 'unsaid' ? {} : { as }) } };
    };
    seams.groundLaid = (_s, _c, _f, _b, _g, got) => {
      laid = got === null ? null : structuredClone(got);
    };
    until(f, () => {
      park(f);
      return askedOn >= 0;
    }, 'the end of a line that struck');
    const hauls = f.state.hazards.filter((h) => h.attack === 'a haul');
    expect(hauls).toHaveLength(1);
    const h = hauls[0]!;
    expect(laid).toEqual({ ids: [h.id], liveAt: h.liveAt, endAt: h.endAt });
    const span = f.ctx.ticks(T.life);
    expect(span).toBeGreaterThan(4);
    expect(h.endAt - h.liveAt).toBe(span);
    expect(h.liveAt - askedOn).toBe(f.ctx.ticks(tellSeconds(f.data, own(f), T.tell)));
    expect(h).toMatchObject({ class: 'Hit', phase: 'tell', once: false, raw: rawOfClass(f, 'Hit') });
    // No lingering clock: it is no ground that stays.
    expect('again' in h).toBe(false);
    // Told and checked as the whole lane, past neither end.
    expect(sameCapsule(h.shape, toldOfLane(lane))).toBe(true);
    expect(f.calls.wayOut).toHaveLength(before + 1);
    expect(f.calls.wayOut[before]!.marks).toHaveLength(1);
    expect(sameCapsule(f.calls.wayOut[before]!.marks[0]!, toldOfLane(lane))).toBe(true);
    // One shape for the rider and for the picture: no print of its own, no box.
    expect('mark' in h).toBe(false);
    until(f, () => f.state.clock.tick >= h.liveAt - 1, 'the last tick of the haul\'s tell');
    expect(h.phase).toBe('tell');
    expect(sameCapsule(h.shape, toldOfLane(lane))).toBe(true);
    const on = (along: number) => at(from, aim, along);
    let lives = 0;
    for (;;) {
      tick(f);
      if (h.phase !== 'live') break;
      const k = f.state.clock.tick - h.liveAt;
      expect(k).toBe(lives);
      lives += 1;
      const is = (long * (k + 1)) / span;
      const was = (long * k) / span;
      // A roll: its leading band, the data's depth. A shot: what it flew since the last tick, half its width before and behind.
      const front = as === 'roll' ? is : Math.min(long, is + wide / 2);
      const back = Math.max(0, as === 'roll' ? is - lead : was - wide / 2);
      expect(inside(h.shape, on(front - NEAR))).toBe(true);
      expect(inside(h.shape, on(front + NEAR))).toBe(false);
      expect(inside(h.shape, on(back + NEAR))).toBe(true);
      expect(inside(h.shape, on(back - NEAR))).toBe(false);
      // Nothing of it behind the lane's start or beyond its end, nor wider than the lane.
      expect(inside(h.shape, on(-NEAR))).toBe(false);
      expect(inside(h.shape, on(long + NEAR))).toBe(false);
      expect(inside(h.shape, at(on((front + back) / 2), aim + Math.PI / 2, wide / 2 + NEAR))).toBe(false);
    }
    expect(lives).toBe(span);
    expect(h.phase).toBe('spent');
    expect(f.state.clock.tick).toBe(h.endAt);
  });

  it('Ground.travels as a list (SIGNS A, 12:30 AM MT: the Ricochet\'s two shards, LA5-frostpeak-pass.md l.55): one Travel for each of the ground\'s LAST marks in their order; each goes its own lane, a mark before them stays where it is, and with `shared` they are all one hit', () => {
    const seams: MarksmanSeams = {};
    const f = fixture(false, seams);
    const wide = 1;
    const ends = [0, 1].map((k) => ({ from: at(middle(f), 2 + k, 1), to: at(middle(f), 2 + k + Math.PI, 2) }));
    const lanes: Capsule[] = ends.map((e) => ({ kind: 'capsule', x0: e.from.x, y0: e.from.y, x1: e.to.x, y1: e.to.y, r: wide / 2 }));
    const still = at(middle(f), 4, 2);
    const stays = (): AnyShape => ({ kind: 'circle', x: still.x, y: still.y, r: 1 / 2 });
    let askedOn = -1;
    let before = 0;
    seams.flown = () => {
      if (askedOn >= 0) return null;
      askedOn = f.state.clock.tick;
      before = f.calls.wayOut.length;
      return {
        name: 'a shard', class: 'Graze', tellS: T.tell, lifeS: T.life, once: true, shared: true,
        marks: [stays(), ...lanes.map((lane) => toldOfLane(lane))],
        travels: ends.map((e) => ({ from: { ...e.from }, to: { ...e.to }, wideL: wide, as: 'shot' as const })),
      };
    };
    until(f, () => {
      park(f);
      return askedOn >= 0;
    }, 'the end of a line that struck');
    const shards = f.state.hazards.filter((h) => h.attack === 'a shard');
    expect(shards).toHaveLength(3);
    // One check for the three, each as it is told.
    expect(f.calls.wayOut).toHaveLength(before + 1);
    expect(f.calls.wayOut[before]!.marks).toHaveLength(3);
    for (const h of shards) {
      expect(h.group).toBe(shards[0]!.id);
      expect(h.once).toBe(true);
      expect('mark' in h).toBe(false);
    }
    expect(shards[0]!.shape).toEqual(stays());
    lanes.forEach((lane, k) => expect(sameCapsule(shards[k + 1]!.shape, toldOfLane(lane))).toBe(true));
    const span = f.ctx.ticks(T.life);
    until(f, () => f.state.clock.tick >= shards[0]!.liveAt - 1, 'the last tick of the shards\' tell');
    let lives = 0;
    for (;;) {
      tick(f);
      if (shards[0]!.phase !== 'live') break;
      const k = f.state.clock.tick - shards[0]!.liveAt;
      lives += 1;
      // The mark before the travelling ones stays where it was told.
      expect(shards[0]!.shape).toEqual(stays());
      ends.forEach((e, nth) => {
        const h = shards[nth + 1]!;
        expect(h.phase).toBe('live');
        const long = far(e.from, e.to);
        const aim = bearing(e.from, e.to);
        const on = (along: number) => at(e.from, aim, along);
        const front = Math.min(long, (long * (k + 1)) / span + wide / 2);
        const back = Math.max(0, (long * k) / span - wide / 2);
        expect(inside(h.shape, on(front - NEAR))).toBe(true);
        expect(inside(h.shape, on(front + NEAR))).toBe(false);
        expect(inside(h.shape, on(back + NEAR))).toBe(true);
        expect(inside(h.shape, on(back - NEAR))).toBe(false);
      });
    }
    expect(lives).toBe(span);
    for (const h of shards) expect(h.phase).toBe('spent');
  });

  it('flown: told when each line\'s strike is over, with whether it hit; ground it answers is laid beside the loop, a tell and then live', () => {
    const seams: MarksmanSeams = {};
    const f = fixture(false, seams);
    const flown: Flown[] = [];
    seams.flown = (_s, _c, _f, _b, bolt) => {
      flown.push({ ...bolt });
      if (bolt.nth !== 0) return null;
      const ground: Ground = { name: 'a pool', class: 'Graze', tellS: T.tell, lifeS: T.life, once: false, marks: [{ kind: 'circle', x: bolt.x1, y: bolt.y1, r: 1 / 2 }] };
      return ground;
    };
    const scene = apart(f);
    stage(f, scene.body, scene.rider);
    tick(f);
    const lines = linesOf(f, 'fan');
    const kit = lines.map((l) => structuredClone(l.shape));
    untilPhase(f, 'strike', 'fan');
    expect(flown).toEqual([]);
    // The second bolt lands: the rider's hand spends it.
    lines[1]!.hazard.phase = 'spent';
    untilPhase(f, 'recovery', 'fan');
    expect(flown.map((b) => b.nth)).toEqual(lines.map((_, k) => k));
    expect(flown.map((b) => b.hit)).toEqual(lines.map((_, k) => k === 1));
    flown.forEach((b, k) => expect(b).toMatchObject({ attack: 'fan', x0: kit[k]!.x0, y0: kit[k]!.y0, x1: kit[k]!.x1, y1: kit[k]!.y1 }));
    // The ground: one mark, its own tell (longer by the first loop's extra) and its life.
    const pools = f.state.hazards.filter((h) => h.attack === 'a pool');
    expect(pools).toHaveLength(1);
    const pool = pools[0]!;
    expect(pool).toMatchObject({ class: 'Graze', phase: 'tell', once: false, raw: rawOfClass(f, 'Graze') });
    expect(pool.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(T.tell + extra(f)));
    expect(pool.endAt - pool.liveAt).toBe(f.ctx.ticks(T.life));
    until(f, () => {
      park(f);
      return f.state.clock.tick >= pool.liveAt;
    }, 'the pool\'s strike');
    expect(pool.phase).toBe('live');
    until(f, () => {
      park(f);
      return f.state.clock.tick >= pool.endAt;
    }, 'the pool\'s end');
    expect(pool.phase).toBe('spent');
  });

  it('staggers: in a tell its lines not yet live are cleared and lines that fly finish; it stands open for the seconds and what follows the attack follows; it is not asked in an opening, a stand or the leap of a Fall Back', () => {
    let armed = false;
    let asked = 0;
    const seams: MarksmanSeams = {};
    const f = fixture(false, seams);
    seams.staggers = () => {
      asked += 1;
      if (!armed) return null;
      armed = false;
      return { openS: T.open };
    };
    // In the Tracking Burst, when its first bolt flies and its later lines still tell.
    before(f, 1);
    const scene = apart(f);
    stage(f, scene.body, scene.rider);
    tick(f);
    untilPhase(f, 'strike', 'burst');
    const first = linesOf(f, 'burst')[0]!.hazard;
    expect(first.phase).toBe('live');
    const unlit = linesOf(f, 'burst').slice(1).map((l) => l.hazard);
    expect(unlit.length).toBeGreaterThan(0);
    armed = true;
    tick(f);
    // "its marks not yet live are cleared; marks already striking finish" (l.160).
    for (const h of unlit) expect(h.phase).toBe('spent');
    expect(first.phase).toBe('live');
    expect(own(f)).toMatchObject({ phase: 'beat', attack: '' });
    expect(own(f).inter).toMatchObject({ part: 'stand', next: 'burst', instead: true });
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(T.open));
    // The bolt in flight finishes on its own clock; no later line shows.
    ticks(f, first.endAt - f.state.clock.tick);
    expect(first.phase).toBe('spent');
    expect(own(f).shots).toEqual([]);
    expect(standing(f)).toHaveLength(0);
    // It is not asked while it stands.
    const inStand = asked;
    park(f);
    until(f, () => own(f).phase !== 'beat', 'the stand\'s end');
    expect(asked).toBe(inStand);
    expect(f.fight.open).toBe(false);
    // What follows the attack follows the stand: the rest.
    expect(own(f)).toMatchObject({ phase: 'rest', attack: '', step: 1 });
    expect(f.state.hazards.filter((h) => h.attack === kitCard('M2').name)).toHaveLength(1 + unlit.length);

    // Not asked in the opening.
    lastTickOf(f, 'recovery', 'fan');
    tick(f);
    expect(own(f).phase).toBe('opening');
    const inOpening = asked;
    ticks(f, 3);
    expect(asked).toBe(inOpening);

    // Not asked in the leap of a Fall Back: it is never broken.
    const g = fixture(false, seams);
    lastTickOf(g, 'recovery', 'fan');
    stage(g, middle(g), at(middle(g), 1, kitCardNumber('M3', 'When', 'within_L') / 2));
    tick(g);
    untilPhase(g, 'strike', 'fallback');
    const inLeap = asked;
    armed = true;
    ticks(g, 2);
    expect(asked).toBe(inLeap);
    expect(own(g)).toMatchObject({ phase: 'strike', attack: 'fallback' });
    armed = false;
  });

  it('recovers: asked when an attack\'s recovery would begin; it stands open for the seconds in the recovery\'s place, and what follows the attack follows', () => {
    const asked: string[] = [];
    const seams: MarksmanSeams = {};
    const f = fixture(false, seams);
    seams.recovers = (_s, _c, _f, _b, attack) => {
      asked.push(attack);
      return attack === 'fan' && asked.length === 1 ? { openS: T.open } : null;
    };
    untilPhase(f, 'strike', 'fan');
    until(f, () => own(f).phase !== 'strike', 'the strike\'s end');
    expect(asked).toEqual(['fan']);
    expect(own(f)).toMatchObject({ phase: 'beat', attack: '' });
    expect(own(f).inter).toMatchObject({ part: 'stand', next: 'fan', instead: true });
    expect(f.fight.open).toBe(true);
    const stood = { ...f.body.pos };
    ticks(f, f.ctx.ticks(T.open) - 1);
    expect(f.fight.open).toBe(true);
    expect(f.body.pos).toEqual(stood);
    park(f);
    tick(f);
    expect(f.fight.open).toBe(false);
    expect(own(f)).toMatchObject({ phase: 'rest', attack: '', step: 0 });
    // The next attack's recovery is asked for by its own word, and is the card's.
    untilPhase(f, 'recovery', 'burst');
    expect(asked).toEqual(['fan', 'burst']);
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(kitCardDurationS('M2', 'Recovery')));
  });

  it('retreatL and leaps: the leap is the answer\'s length in the place of the card\'s; `leaps` is told where it leaps from and to, its rings and its tell', () => {
    const leaps: Leap[] = [];
    const seams: MarksmanSeams = {};
    const f = fixture(false, seams);
    const cardL = wordsOf('M3', 'Tell', /landing spot is ([\d.]+) L/)[0]!;
    seams.retreatL = () => cardL / 2;
    seams.leaps = (_s, _c, _f, _b, leap) => {
      leaps.push(structuredClone(leap));
    };
    lastTickOf(f, 'recovery', 'fan');
    const body = middle(f);
    const toward = 2 / 3;
    stage(f, body, at(body, toward, kitCardNumber('M3', 'When', 'within_L') / 2));
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback' });
    expect(leaps).toHaveLength(1);
    const leap = leaps[0]!;
    expect(leap.from).toEqual(body);
    const spot = at(body, toward + Math.PI, cardL / 2);
    expect(leap.to.x).toBeCloseTo(spot.x, 9);
    expect(leap.to.y).toBeCloseTo(spot.y, 9);
    expect(leap.tellS).toBeCloseTo(n(f, 'marksman.fallback.tell_s') + extra(f), 12);
    expect(leap.rings).toEqual(own(f).patches.map((p) => {
      const c = hazardById(f, p.id).shape as Circle;
      return { x: c.x, y: c.y, r: c.r };
    }));
    untilPhase(f, 'recovery', 'fallback');
    expect(f.body.pos.x).toBeCloseTo(spot.x, 9);
    expect(f.body.pos.y).toBeCloseTo(spot.y, 9);
  });

  it('leaps answering `unseen` (DOOR B5; LA7-gloaming-glade.md l.77 "through the arches (unseen, same 3 L in 0.4 s)"): it is no target on every tick of that leap and a target again on the tick it is out (its recovery); through the tell it is a target; a Rise again in the leap makes it a target again; with no answer the leap is as the kit\'s and the bag holds no word of it', () => {
    for (const mode of ['unseen', 'plain', 'risen'] as const) {
      const seams: MarksmanSeams = {};
      const f = fixture(false, seams);
      let told = 0;
      seams.leaps = () => {
        told += 1;
        return mode === 'plain' ? null : { unseen: true };
      };
      lastTickOf(f, 'recovery', 'fan');
      const body = middle(f);
      stage(f, body, at(body, 2 / 3, kitCardNumber('M3', 'When', 'within_L') / 2));
      tick(f);
      expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback' });
      expect(told).toBe(1);
      // Through the tell it is a target as ever.
      until(f, () => {
        if (own(f).phase === 'tell') expect(f.body.targetable, `${mode}: the tell`).toBe(true);
        return own(f).phase === 'strike';
      }, 'the leap');
      expect(own(f).attack).toBe('fallback');
      expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
      expect('unseen' in own(f)).toBe(mode !== 'plain');
      if (mode === 'risen') {
        expect(f.body.targetable).toBe(false);
        f.role.rest(f.state, f.ctx, f.fight, f.body, T.life);
        expect(f.body.targetable).toBe(true);
        expect('unseen' in own(f)).toBe(false);
        continue;
      }
      // Every tick of the leap.
      let leapt = 0;
      until(f, () => {
        if (own(f).phase !== 'strike') return true;
        leapt += 1;
        expect(f.body.targetable, `${mode}: tick ${leapt} of the leap`).toBe(mode === 'plain');
        return false;
      }, 'she is out');
      expect(leapt).toBeGreaterThan(0);
      // Out: the recovery's first tick, at the leap's end, a target.
      expect(own(f)).toMatchObject({ phase: 'recovery', attack: 'fallback' });
      expect(f.body.pos).toEqual({ x: own(f).leap.x1, y: own(f).leap.y1 });
      expect(f.body.targetable).toBe(true);
      expect('unseen' in own(f)).toBe(false);
    }
  });

  it('died in an unseen leap (BUILD-57 point 3 (d), \"A BOSS\'S DEATH IS SEEN WHOLE\": a tick of a status kills her in the arches): the role sets her where she is next seen, at her leap\'s landing, a target again, before the frame lays the pile; a leap that is seen, and the tell of an unseen one, leave her where she is', () => {
    for (const mode of ['unseen', 'plain', 'tell'] as const) {
      const seams: MarksmanSeams = {};
      const f = fixture(false, seams);
      seams.leaps = () => (mode === 'plain' ? null : { unseen: true });
      // What the signature is told of the death: after the body is set.
      const heard: { at: Vec; targetable: boolean }[] = [];
      seams.ended = (_s, _c, _f, body, why) => {
        if (why === 'died') heard.push({ at: { ...body.pos }, targetable: body.targetable });
      };
      lastTickOf(f, 'recovery', 'fan');
      const body = middle(f);
      stage(f, body, at(body, 2 / 3, kitCardNumber('M3', 'When', 'within_L') / 2));
      tick(f);
      expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback' });
      if (mode === 'tell') {
        // Killed in the tell of an unseen leap: she is seen there, and dies where she stands.
        tick(f);
        expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback' });
        expect('unseen' in own(f)).toBe(true);
        const there = { ...f.body.pos };
        f.role.died!(f.state, f.ctx, f.fight, f.body);
        expect(f.body.pos, 'the tell of an unseen leap: she dies where she is').toEqual(there);
        expect(heard).toEqual([{ at: there, targetable: true }]);
        continue;
      }
      until(f, () => own(f).phase === 'strike', 'the leap');
      // One tick into the leap: she is between its two ends.
      tick(f);
      expect(own(f)).toMatchObject({ phase: 'strike', attack: 'fallback' });
      const landing = { x: own(f).leap.x1, y: own(f).leap.y1 };
      const stood = { ...f.body.pos };
      expect(dist(stood, landing)).toBeGreaterThan(0);
      expect(dist(stood, { x: own(f).leap.x0, y: own(f).leap.y0 })).toBeGreaterThan(0);
      expect(f.body.targetable).toBe(mode === 'plain');
      f.role.died!(f.state, f.ctx, f.fight, f.body);
      if (mode === 'plain') {
        expect(f.body.pos, 'a leap that is seen: she dies where she is').toEqual(stood);
        expect(heard).toEqual([{ at: stood, targetable: true }]);
        continue;
      }
      expect(f.body.pos, 'an unseen leap: at her leap\'s landing').toEqual(landing);
      expect(f.body.targetable).toBe(true);
      expect('unseen' in own(f)).toBe(false);
      expect(heard).toEqual([{ at: landing, targetable: true }]);
      expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
    }
  });

  it('ended (DOOR A7): the signature is told of a Rise again and of the fight\'s end, each once and apart, with the role\'s own body, after the role has cleared what is its own; nothing is told while the fight goes on', () => {
    const seams: MarksmanSeams = {};
    const f = fixture(false, seams);
    const heard: { why: string; on: number; body: number; phase: string; live: number }[] = [];
    seams.ended = (state, _c, fight, body, why) => {
      heard.push({ why, on: state.clock.tick, body: body.id, phase: own(f).phase, live: state.hazards.filter((h) => h.ownerId === fight.enemyId && h.phase !== 'spent').length });
    };
    untilPhase(f, 'tell', 'fan');
    ticks(f, 2);
    expect(heard).toEqual([]);
    expect(f.state.hazards.filter((h) => h.ownerId === f.body.id && h.phase !== 'spent').length).toBeGreaterThan(0);
    // A Rise again: told once, on that tick, the role's marks spent and its rest begun.
    f.role.rest(f.state, f.ctx, f.fight, f.body, T.life);
    expect(heard).toEqual([{ why: 'rose', on: f.state.clock.tick, body: f.body.id, phase: 'rest', live: 0 }]);
    ticks(f, 2);
    expect(heard).toHaveLength(1);
    // The fight's end: told once, apart.
    f.role.died!(f.state, f.ctx, f.fight, f.body);
    expect(heard.map((h) => h.why)).toEqual(['rose', 'died']);
    expect(heard[1]).toMatchObject({ on: f.state.clock.tick, body: f.body.id });
    // With no such seam a death is nothing to the role.
    const plain = fixture(false, {});
    untilPhase(plain, 'tell', 'fan');
    const before = JSON.stringify(plain.fight.own);
    plain.role.died?.(plain.state, plain.ctx, plain.fight, plain.body);
    expect(JSON.stringify(plain.fight.own)).toBe(before);
  });

  it('a beat that calls helpers gets none past its cap: the Marksman\'s cap is the data\'s', () => {
    const seams: MarksmanSeams = {};
    const f = fixture(false, seams);
    let played = false;
    seams.beat = (_s, _c, _f, body, joint) => {
      if (played || joint.next !== 'rest') return null;
      played = true;
      return {
        name: 'a call', marks: [], clearOf: null, tellS: T.tell, strikeS: T.life, recoveryS: T.life, openS: 0, instead: true, by: body.id, face: null,
        helpers: { behaviour: 'Swarmer', count: 2 },
      };
    };
    until(f, () => {
      park(f);
      return played && own(f).phase !== 'beat';
    }, 'the beat\'s end');
    expect(played).toBe(true);
    expect(f.calls.helpers).toHaveLength(Math.min(2, bossHelperCap('Marksman')));
  });
});

// ---------------------------------------------------------------------------------------------------
// The Marksman's moments (the contract's `bossBeat`; the lead's order of Dec 4, 2026, 8:58 PM MT: a sender
// for every line of the data's sound triggers that stands at a tick of this role). The moment is named by
// the plan's own words of its cue (game-plan/sound/cues.tsv); no cue's id is typed here.
describe('the Marksman\'s moments (game-plan/sound/cues.tsv; card M3, l.338)', () => {
  /** The plan's words of the family's cue of the caltrops ("Marksman Fall Back, Runner Caltrop Spill"). */
  const CALTROPS = /the patch is thrown and lands/;
  /** The lands whose levels hold a fight of the plain Marksman. */
  const lands = levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === 'Marksman' && x.strongerForm === false))).map((l) => l.number);
  /** The kit alone, no signature, in a land: the body is the land's own. */
  const inLand = (land: number): F => roleFixture((frame) => marksman(frame, []), 'Marksman', false, land);

  it('the data keys the caltrops\' cue to the Marksman of one land at least', () => {
    expect(lands.filter((land) => momentsNamed(inLand(land).body.body, CALTROPS).length > 0).length).toBeGreaterThan(0);
  });

  it.each(lands)('land %i, "the caltrops land in the four rings" (l.338): a Fall Back says the body\'s cue of the caltrops once, on the tick its tell ends and they lie, and on no tick of the tell or after', (land) => {
    const f = inLand(land);
    const words = momentsNamed(f.body.body, CALTROPS);
    lastTickOf(f, 'recovery', 'fan');
    stage(f, middle(f), at(middle(f), 2 / 3, kitCardNumber('M3', 'When', 'within_L') / 2));
    const from = f.ctx.events.length;
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fallback' });
    const liveAt = hazardById(f, own(f).patches[0]!.id).liveAt;
    until(f, () => f.state.clock.tick === liveAt - 1, 'the last tick of the tell');
    for (const w of words) expect(timesSaid(momentsSince(f, from), w)).toBe(0);
    const said = tickSaid(f);
    expect(own(f)).toMatchObject({ phase: 'strike', attack: 'fallback' });
    for (const w of words) expect(timesSaid(said, w)).toBe(1);
    // A body the data keys no such cue to says none; and none says more while they lie.
    const after = f.ctx.events.length;
    untilPhase(f, 'recovery', 'fallback');
    lastTickOf(f, 'recovery', 'fallback');
    for (const w of words) expect(timesSaid(momentsSince(f, after), w)).toBe(0);
    expect(momentsSince(f, from).filter((m) => words.includes(m))).toHaveLength(words.length);
  });
});
