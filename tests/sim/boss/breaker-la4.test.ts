// Venom Spray, the signature of the Giant Dune Scorpion, the Breaker of Scorched Wastes (land 4):
// game-plan/boss-cards/LA4-scorched-wastes.md l.40 to l.44. The eight Bolt lines from the stinger's tip as
// the Smash's strike is over, their fill and their fire, the wedges between them, and the longer open
// recovery a rider earns who stands close by in a wedge. Every expected number is read from the settings or
// off the kit's cards.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { VENOM_SPRAY_KEY, sprayLines, sprayOwn, threatens, venomSpray } from '../../../src/sim/boss/breaker-la4';
import type { Hazard, LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, hit, inside, momentOf, moments, own, phaseLog, planNumber, radians, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const SIGN = venomSpray();
const LAND = SIGN.land;

type Line = { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number };

/** The Giant Dune Scorpion in its ring, plain or stronger: the first such fight of the land. */
function scorpion(strong = false): BossFixture {
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && (x.strongerForm === true) === strong);
    if (fight < 0) continue;
    const level: LevelId = `LA${LAND}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${LAND} has no ${strong ? 'stronger' : 'plain'} Breaker`);
}

function s(f: BossFixture) {
  return sprayOwn(f.state.boss!);
}

/** From the Scorpion's middle to the middle of the Smash's ring, the stinger's tip (card B2). */
function reach(f: BossFixture): number {
  return f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
}

/**
 * The Smash locked with the Scorpion on the middle of the fight's ring, facing east at a rider on its ring's
 * middle, which is the stinger's tip. Gives the tip.
 */
function smashed(f: BossFixture): Vec {
  const ring = f.state.boss!.ring!;
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest before the Smash');
  const b = bossBody(f);
  b.pos = { x: ring.x, y: ring.y };
  b.prev = { ...b.pos };
  const tip = { x: ring.x + reach(f), y: ring.y };
  rideTo(f, tip);
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('smash');
  return tip;
}

/**
 * The Smash ridden to the first tick of its recovery, the knight stepped off the tip for the tick the lines
 * lock, where the card sends him (l.43 "ride inward into one of the eight safe wedges, at least 3.1 L from
 * the stinger tip"): on the middle line of a wedge square to the line from the tip to the body,
 * scorpion.spray_clear_from_L out. On the tip itself a later loop's fill leaves him no wedge in reach, and no
 * line is told (the way-out check, below). Gives the tip.
 */
function sprayedAt(f: BossFixture): Vec {
  const tip = smashed(f);
  untilPhase(f, 'strike', 'smash');
  until(f, () => own(f).until - f.state.clock.tick <= 1, 'the last tick of the Smash\'s strike');
  const b = bossBody(f);
  rideTo(f, at(tip, Math.atan2(b.pos.y - tip.y, b.pos.x - tip.x) + Math.PI / 2, f.data.number('scorpion.spray_clear_from_L')));
  tick(f);
  expect(own(f).phase).toBe('recovery');
  expect(own(f).attack).toBe('smash');
  return tip;
}

/** The lines on the field: the hazards this signature laid, spent or not. */
function lines(f: BossFixture): Hazard[] {
  return f.state.hazards.filter((h) => h.attack === SIGN.name);
}

/** The bearing of a line from its tip. */
function bearing(l: Line): number {
  return Math.atan2(l.y1 - l.y0, l.x1 - l.x0);
}

/** The least turn between two bearings. */
function turn(a: number, b: number): number {
  return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
}

/**
 * The place the card names (l.43): behind the Scorpion as seen from the tip, in the middle of the wedge its
 * body lies in, half `scorpion.spray_flank_within_L` off its edge.
 */
function closeBy(f: BossFixture, tip: Vec): Vec {
  const b = bossBody(f);
  return at(b.pos, Math.atan2(b.pos.y - tip.y, b.pos.x - tip.x), b.radius + f.data.number('scorpion.spray_flank_within_L') / 2);
}

/** The next loop begun with the Scorpion against the west of the ring's wall: its Charge ends short of the wall. */
function nextLoop(f: BossFixture): void {
  const ring = f.state.boss!.ring!;
  until(f, () => own(f).phase === 'opening' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the opening');
  const loop = own(f).loop;
  const b = bossBody(f);
  b.pos = { x: ring.x - (ring.r - b.radius), y: ring.y };
  b.prev = { ...b.pos };
  rideTo(f, { x: ring.x, y: ring.y });
  tick(f);
  expect(own(f).loop).toBe(loop + 1);
  expect(own(f).toWall).toBe(false);
}

describe('Venom Spray: the eight lines (LA4-scorched-wastes.md l.41, l.42)', () => {
  it('scorpion.spray_lines lines from the tip, scorpion.spray_line_len_L long and scorpion.spray_line_wide_L wide, a step of scorpion.spray_line_apart_deg apart, the body in the middle of a wedge', () => {
    const f = scorpion();
    const n = f.data.number;
    const step = radians(n('scorpion.spray_line_apart_deg'));
    // The lines go once round, evenly.
    expect(n('scorpion.spray_lines') * n('scorpion.spray_line_apart_deg')).toBe(360);
    for (const [tip, body] of [[{ x: 0, y: 0 }, { x: -reach(f), y: 0 }], [{ x: 3, y: -2 }, { x: 4, y: 0 }], [{ x: 1, y: 1 }, { x: 1, y: 1 }]] as [Vec, Vec][]) {
      const got = sprayLines(f.ctx, tip, body) as Line[];
      expect(got.length).toBe(n('scorpion.spray_lines'));
      const toBody = Math.atan2(body.y - tip.y, body.x - tip.x);
      got.forEach((l, i) => {
        expect(l.kind).toBe('capsule');
        expect({ x: l.x0, y: l.y0 }).toEqual(tip);
        expect(Math.hypot(l.x1 - l.x0, l.y1 - l.y0)).toBeCloseTo(n('scorpion.spray_line_len_L'));
        expect(2 * l.r).toBe(n('scorpion.spray_line_wide_L'));
        expect(turn(bearing(l), bearing(got[(i + 1) % got.length]!))).toBeCloseTo(step);
      });
      // "the two nearest lines 22.5 degrees to each side of the line from the tip to the body's centre".
      const nearest = got.map((l) => turn(bearing(l), toBody)).sort((a, b) => a - b);
      expect(nearest[0]).toBeCloseTo(step / 2);
      expect(nearest[1]).toBeCloseTo(step / 2);
      expect(nearest[2]).toBeGreaterThan(step);
    }
  });

  it('from scorpion.spray_clear_from_L out of the tip each wedge between two lines is boss_safe_gap_L clear and more (l.42)', () => {
    const f = scorpion();
    const n = f.data.number;
    const [a, b] = sprayLines(f.ctx, { x: 0, y: 0 }, { x: -reach(f), y: 0 }) as Line[];
    const out = n('scorpion.spray_clear_from_L');
    // Across the wedge at that distance, from the one line's edge to the other's.
    const pa = at({ x: 0, y: 0 }, bearing(a!), out);
    const pb = at({ x: 0, y: 0 }, bearing(b!), out);
    const clear = Math.hypot(pa.x - pb.x, pa.y - pb.y) - a!.r - b!.r;
    expect(clear).toBeGreaterThanOrEqual(n('boss_safe_gap_L'));
    // A hair nearer the tip it is tighter than the gap that counts: the card's distance is the least.
    const near = out - n('scorpion.spray_line_wide_L');
    const qa = at({ x: 0, y: 0 }, bearing(a!), near);
    const qb = at({ x: 0, y: 0 }, bearing(b!), near);
    expect(Math.hypot(qa.x - qb.x, qa.y - qb.y) - a!.r - b!.r).toBeLessThan(n('boss_safe_gap_L'));
  });

  it('they are told on the tick the Smash\'s strike is over, none before: of the card\'s class, one cast with one hit, each with its printed Bolt line', () => {
    const f = scorpion();
    const n = f.data.number;
    expect(f.state.boss!.own[VENOM_SPRAY_KEY]).toBeDefined();
    const tip = smashed(f);
    expect(s(f).pinned).toBe(true);
    expect({ x: s(f).x, y: s(f).y }).toEqual(tip);
    untilPhase(f, 'strike', 'smash');
    until(f, () => own(f).until - f.state.clock.tick <= 1, 'the last tick of the Smash\'s strike');
    expect(lines(f)).toEqual([]);
    tick(f);
    expect(own(f).phase).toBe('recovery');
    const laid = lines(f);
    const b = bossBody(f);
    expect(laid.map((h) => h.shape)).toEqual(sprayLines(f.ctx, tip, b.pos));
    expect(s(f).lines).toEqual(laid.map((h) => h.id));
    const fire = f.ctx.ticks(n('scorpion.spray_strike_s'));
    for (const h of laid) {
      expect(h.phase).toBe('tell');
      expect(h.class).toBe(f.data.word('scorpion.spray_class'));
      expect(h.owner).toBe('boss');
      expect(h.ownerId).toBe(b.id);
      expect(h.once).toBe(false);
      expect(h.group).toBe(laid[0]!.id);
      expect(h.again).toEqual({ every: fire });
      expect(h.tellAt).toBe(f.state.clock.tick);
      expect(h.mark).toEqual({ kind: 'boltLine', shape: h.shape, from: f.state.clock.tick });
      expect(h.raw).toBeGreaterThan(0);
    }
    // The Smash's own ring is spent: the lines are the only mark of the fight.
    expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent')).toEqual(laid);
  });

  it('they fill for scorpion.spray_tell_s, and the first loop\'s longer, fire together for scorpion.spray_strike_s and are spent; they never turn (l.44)', () => {
    const f = scorpion();
    const n = f.data.number;
    const sprayed = (extra: number): void => {
      sprayedAt(f);
      const laid = lines(f).filter((h) => h.phase === 'tell');
      expect(laid.length).toBe(n('scorpion.spray_lines'));
      const shapes = laid.map((h) => ({ ...h.shape }));
      const fill = f.ctx.ticks(n('scorpion.spray_tell_s') + extra);
      const fire = f.ctx.ticks(n('scorpion.spray_strike_s'));
      for (const h of laid) {
        expect(h.liveAt - f.state.clock.tick).toBe(fill);
        expect(h.endAt - h.liveAt).toBe(fire);
      }
      for (let i = 1; i < fill; i++) {
        tick(f);
        expect(laid.every((h) => h.phase === 'tell')).toBe(true);
      }
      for (let i = 0; i < fire; i++) {
        tick(f);
        expect(laid.every((h) => h.phase === 'live')).toBe(true);
      }
      tick(f);
      expect(laid.every((h) => h.phase === 'spent')).toBe(true);
      expect(laid.map((h) => h.shape)).toEqual(shapes);
      expect(s(f).lines).toEqual([]);
    };
    expect(own(f).loop).toBe(0);
    sprayed(n('boss_first_loop_extra_tell_s'));
    nextLoop(f);
    sprayed(0);
  });

  it('the Charge and the Quake Stomp spray nothing; the lines leave with a Rise again and with the Scorpion\'s death', () => {
    const f = scorpion();
    untilPhase(f, 'recovery', 'charge');
    expect(lines(f)).toEqual([]);
    smashed(f);
    untilPhase(f, 'recovery', 'smash');
    const laid = lines(f).length;
    untilPhase(f, 'opening');
    expect(lines(f).length).toBe(laid);
    const g = scorpion();
    for (const x of [f, g]) {
      if (x === f) nextLoop(x);
      sprayedAt(x);
      expect(lines(x).some((h) => h.phase === 'tell')).toBe(true);
    }
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(lines(f).every((h) => h.phase === 'spent')).toBe(true);
    expect(s(f).lines).toEqual([]);
    expect(s(f).pinned).toBe(false);
    expect(hit(g, bossBody(g).hp * 2).killed).toBe(true);
    expect(lines(g).every((h) => h.phase === 'spent')).toBe(true);
    expect(s(g).lines).toEqual([]);
  });
});

describe('Venom Spray: the Stinger-Wrench opening (l.43)', () => {
  it('who threatens it: in a wedge, scorpion.spray_clear_from_L and more from the tip, within scorpion.spray_flank_within_L of the body\'s edge', () => {
    const f = scorpion();
    const n = f.data.number;
    const tip = smashed(f);
    const b = bossBody(f);
    const ls = sprayLines(f.ctx, tip, b.pos);
    const back = Math.atan2(b.pos.y - tip.y, b.pos.x - tip.x);
    expect(threatens(f.ctx, tip, b, ls, closeBy(f, tip))).toBe(true);
    // The flank's far edge, a hair inside and a hair outside.
    expect(threatens(f.ctx, tip, b, ls, at(b.pos, back, b.radius + n('scorpion.spray_flank_within_L') - NEAR))).toBe(true);
    expect(threatens(f.ctx, tip, b, ls, at(b.pos, back, b.radius + n('scorpion.spray_flank_within_L') + NEAR))).toBe(false);
    // Nearer the tip than the wedges count from: none, though close by the body.
    const tight = at(tip, back, n('scorpion.spray_clear_from_L') - NEAR);
    expect(Math.hypot(tight.x - b.pos.x, tight.y - b.pos.y) - b.radius).toBeLessThan(n('scorpion.spray_flank_within_L'));
    expect(threatens(f.ctx, tip, b, ls, tight)).toBe(false);
    expect(threatens(f.ctx, tip, b, ls, at(tip, back, n('scorpion.spray_clear_from_L') + NEAR))).toBe(true);
    // On a line, or with his body against it: none; a hair clear of it: he stands in the wedge.
    const line = ls[0]! as Line;
    const out = n('scorpion.spray_clear_from_L') + NEAR;
    const on = at(tip, bearing(line), out);
    expect(Math.hypot(on.x - b.pos.x, on.y - b.pos.y) - b.radius).toBeLessThan(n('scorpion.spray_flank_within_L'));
    expect(threatens(f.ctx, tip, b, ls, on)).toBe(false);
    const side = bearing(line) + Math.sign(Math.sin(back - bearing(line))) * Math.PI / 2;
    const touch = line.r + n('rider_body_radius_L');
    expect(threatens(f.ctx, tip, b, ls, at(on, side, touch - NEAR))).toBe(false);
    expect(threatens(f.ctx, tip, b, ls, at(on, side, touch + NEAR))).toBe(true);
  });

  it('with the rider far from its flank the recovery is card B2\'s, open, with no longer opening', () => {
    const f = scorpion();
    const tip = smashed(f);
    untilPhase(f, 'recovery', 'smash');
    const b = bossBody(f);
    rideTo(f, at(b.pos, Math.atan2(b.pos.y - tip.y, b.pos.x - tip.x), b.radius + f.data.number('scorpion.spray_flank_within_L') + NEAR));
    const plain = f.ctx.ticks(planNumber('breaker.smash.recovery_s'));
    expect(own(f).until - f.state.clock.tick).toBe(plain);
    expect(f.state.boss!.open).toBe(true);
    const log = phaseLog(f, () => own(f).phase !== 'recovery');
    expect(log.map((p) => p.ticks)).toEqual([plain]);
    expect(s(f).wrench).toBe(false);
    expect(f.state.boss!.open).toBe(false);
    expect(own(f).phase).toBe('rest');
  });

  it('a rider close by in a wedge while it fills makes the recovery scorpion.spray_open_s long from its first tick, open to its end, once; the lines fire all the same', () => {
    const f = scorpion();
    const tip = smashed(f);
    untilPhase(f, 'recovery', 'smash');
    const from = f.state.clock.tick;
    const plain = from + f.ctx.ticks(planNumber('breaker.smash.recovery_s'));
    const long = from + f.ctx.ticks(f.data.number('scorpion.spray_open_s'));
    expect(long).toBeGreaterThan(plain);
    tick(f);
    expect(s(f).wrench).toBe(false);
    const place = closeBy(f, tip);
    rideTo(f, place);
    tick(f);
    expect(s(f).wrench).toBe(true);
    expect(own(f).until).toBe(long);
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.boss!.openUntil).toBe(long);
    // He stands clear of every line through the fire.
    const laid = lines(f);
    until(f, () => laid.every((h) => h.phase === 'live'), 'the lines fire');
    expect(laid.some((h) => inside(h.shape, place))).toBe(false);
    until(f, () => own(f).phase !== 'recovery', 'the end of the recovery');
    expect(f.state.clock.tick).toBe(long);
    expect(laid.every((h) => h.phase === 'spent')).toBe(true);
    expect(f.state.boss!.open).toBe(false);
    expect(own(f).phase).toBe('rest');
    expect(s(f).wrench).toBe(false);
  });

  it('what it says (beats.ts, sayMoment): the spit on the tick the lines fire, once a spray, and the wrench on the tick the rider earns it, once; with the rider far from its flank no wrench is said', () => {
    const f = scorpion();
    const spit = momentOf(f, /la4_scorpion_venom_spit/);
    const wrench = momentOf(f, /the earned opening of Venom Spray/);
    const tip = smashed(f);
    untilPhase(f, 'recovery', 'smash');
    const laid = lines(f).filter((h) => h.phase === 'tell');
    const fires = laid[0]!.liveAt;
    tick(f);
    expect(moments(f, spit, wrench)).toEqual([]);
    rideTo(f, closeBy(f, tip));
    tick(f);
    expect(s(f).wrench).toBe(true);
    const earned = f.state.clock.tick;
    expect(earned).toBeLessThan(fires);
    expect(moments(f, spit, wrench)).toEqual([{ moment: wrench, tick: earned }]);
    until(f, () => own(f).phase !== 'recovery', 'the end of the recovery');
    expect(moments(f, spit, wrench)).toEqual([{ moment: wrench, tick: earned }, { moment: spit, tick: fires }]);
    // The second loop's spray, the rider far from the flank: its spit on its own tick, and no wrench.
    nextLoop(f);
    const again = sprayedAt(f);
    const b = bossBody(f);
    rideTo(f, at(b.pos, Math.atan2(b.pos.y - again.y, b.pos.x - again.x), b.radius + f.data.number('scorpion.spray_flank_within_L') + NEAR));
    const next = lines(f).filter((h) => h.phase === 'tell')[0]!.liveAt;
    expect(next).toBeGreaterThan(fires);
    until(f, () => own(f).phase !== 'recovery', 'the end of the recovery');
    expect(s(f).wrench).toBe(false);
    expect(moments(f, spit, wrench)).toEqual([{ moment: wrench, tick: earned }, { moment: spit, tick: fires }, { moment: spit, tick: next }]);
  });

  it('while it fires counts as while it fills: a rider who comes close in the fire earns it too; one who comes when the lines are spent does not', () => {
    const f = scorpion();
    // The second loop: the plain fill and the fire end inside card B2's recovery.
    nextLoop(f);
    const tip = sprayedAt(f);
    const from = f.state.clock.tick;
    const laid = lines(f).filter((h) => h.phase === 'tell');
    expect(laid).toHaveLength(f.data.number('scorpion.spray_lines'));
    until(f, () => laid.every((h) => h.phase === 'live'), 'the lines fire');
    expect(own(f).phase).toBe('recovery');
    rideTo(f, closeBy(f, tip));
    tick(f);
    expect(s(f).wrench).toBe(true);
    expect(own(f).until).toBe(from + f.ctx.ticks(f.data.number('scorpion.spray_open_s')));

    const g = scorpion();
    nextLoop(g);
    const tipG = sprayedAt(g);
    const plain = g.state.clock.tick + g.ctx.ticks(planNumber('breaker.smash.recovery_s'));
    const laidG = lines(g).filter((h) => h.phase === 'tell');
    expect(laidG).toHaveLength(g.data.number('scorpion.spray_lines'));
    until(g, () => laidG.every((h) => h.phase === 'spent'), 'the lines are spent');
    if (own(g).phase === 'recovery') {
      rideTo(g, closeBy(g, tipG));
      tick(g);
      expect(s(g).wrench).toBe(false);
      expect(own(g).until).toBe(plain);
    }
  });
});

// O110's rest (J GIANTS 2, NOT DONE: "the Venom Spray is put to no way-out check"). "Every tell leaves a way
// out the player can see ... The way-out check (lead ruling LR29), run once at the moment the tell locks"
// (ENEMIES-bosses.md l.144); the card: "never places a bolt through the body's flank without a 2.1 L
// reachable wedge (LR29, LR471 (8) point 1)" (LA4-scorched-wastes.md l.44). The eight lines lock as the
// Smash's strike is over; the check is the frame's own, of the eight as one mark, from the knight's place of
// that tick, over the fill less boss_reach_margin_s.
describe('Venom Spray: the way-out check (ENEMIES-bosses.md l.144; LA4-scorched-wastes.md l.44)', () => {
  /** How far from the tip, on a wedge's middle line, the nearest place lies that counts: a clear disk's centre boss_safe_gap_L / 2 off both lines' edges. */
  function apexL(f: BossFixture): number {
    const n = f.data.number;
    return (n('boss_safe_gap_L') / 2 + n('scorpion.spray_line_wide_L') / 2) / Math.sin(radians(n('scorpion.spray_line_apart_deg')) / 2);
  }

  /** How far his pivot rides in a fill so much longer, less the margin (LR29). */
  function reachL(f: BossFixture, extraS: number): number {
    const n = f.data.number;
    return (n('scorpion.spray_tell_s') + extraS - n('boss_reach_margin_s')) * n('knight_ride_speed_L_s');
  }

  /** How far from the tip, on the middle line of a wedge, a knight may stand at the most and not reach that place: his pivot gets to any point of the disk (LR471 (1) point 2). */
  function shortL(f: BossFixture, extraS: number): number {
    return apexL(f) - f.data.number('way_out_clear_L') / 2 - reachL(f, extraS);
  }

  /**
   * The Smash ridden to the tick its strike is over, the knight put for that tick on the middle line of a
   * wedge square to the line from the tip to the Scorpion's body, `outL` from the tip. Gives the tip.
   */
  function struckAt(f: BossFixture, outL: number): Vec {
    const tip = smashed(f);
    const ring = f.state.boss!.ring!;
    // The place that counts on that line stands on the floor and under the lines' length: the open case.
    expect(Math.hypot(reach(f), apexL(f))).toBeLessThan(ring.r - f.data.number('way_out_clear_L') / 2);
    expect(f.data.number('scorpion.spray_lines') * radians(f.data.number('scorpion.spray_line_apart_deg'))).toBeCloseTo(2 * Math.PI, 9);
    expect(f.data.number('scorpion.spray_lines') % 4).toBe(0);
    expect(apexL(f)).toBeLessThan(f.data.number('scorpion.spray_line_len_L'));
    untilPhase(f, 'strike', 'smash');
    until(f, () => own(f).until - f.state.clock.tick <= 1, 'the last tick of the Smash\'s strike');
    const b = bossBody(f);
    // The body lies on a wedge's middle line (l.41), so with a count of lines that fours go into the line square to it is one too.
    rideTo(f, at(tip, Math.atan2(b.pos.y - tip.y, b.pos.x - tip.x) + Math.PI / 2, outL));
    tick(f);
    expect(own(f).phase).toBe('recovery');
    expect(own(f).attack).toBe('smash');
    return tip;
  }

  const told = (f: BossFixture): Hazard[] => lines(f).filter((h) => h.phase !== 'spent');

  it('the first loop\'s longer fill: a knight on the tip reaches a wedge that counts, and the eight lines are told', () => {
    const f = scorpion();
    expect(own(f).loop).toBe(0);
    expect(shortL(f, f.data.number('boss_first_loop_extra_tell_s'))).toBeLessThan(0);
    struckAt(f, 0);
    expect(told(f)).toHaveLength(f.data.number('scorpion.spray_lines'));
  });

  it('a later loop, the knight on the tip: no wedge that counts is in his reach, so no line is told; the Scorpion unpins in card B2\'s own recovery, open, and nothing is spat', () => {
    const f = scorpion();
    const spit = momentOf(f, /la4_scorpion_venom_spit/);
    nextLoop(f);
    expect(own(f).loop).toBeGreaterThan(0);
    expect(shortL(f, 0)).toBeGreaterThan(0);
    const before = lines(f).length;
    struckAt(f, 0);
    expect(lines(f)).toHaveLength(before);
    expect(told(f)).toEqual([]);
    expect(s(f).lines).toEqual([]);
    expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent')).toEqual([]);
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(planNumber('breaker.smash.recovery_s')));
    expect(f.state.boss!.open).toBe(true);
    const said = moments(f, spit).length;
    untilPhase(f, 'rest', 'smash');
    expect(lines(f)).toHaveLength(before);
    expect(moments(f, spit)).toHaveLength(said);
    expect(s(f).wrench).toBe(false);
  });

  it('to the hair: on a wedge\'s middle line he is told the lines from where his reach gets his pivot onto the disk that counts, and not a hair nearer the tip', () => {
    for (const [off, laid] of [[NEAR, true], [-NEAR, false]] as const) {
      const f = scorpion();
      nextLoop(f);
      const before = lines(f).length;
      struckAt(f, shortL(f, 0) + off);
      expect(lines(f).length - before, laid ? 'a hair farther' : 'a hair nearer').toBe(laid ? f.data.number('scorpion.spray_lines') : 0);
    }
  });

  it('a later loop, the knight where the card sends him (outside the Smash\'s ring, in a wedge): the lines are told as before', () => {
    const f = scorpion();
    nextLoop(f);
    struckAt(f, f.data.number('scorpion.spray_clear_from_L'));
    expect(told(f)).toHaveLength(f.data.number('scorpion.spray_lines'));
  });
});
