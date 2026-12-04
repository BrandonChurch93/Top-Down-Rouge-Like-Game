// Thorn Stakes, the signature of the Briar Huntmistress (game-plan/boss-cards/LA2-blackwood-weald.md l.58 to
// l.64): one describe a line of its card, Sees, Happens, Can do, Never and the stronger form. Every expected
// number is read from the data by its name, never from the signature's file; the one word read from the file
// is its pick of the stakes' place (STAKE_CENTRE_IN), which the test of the centre names.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Huntmistress's
// loop run through the role's maker itself (`marksman(frame, [thornStakes()])`: roles.ts does not hand it
// yet), to prove the sprouts, the stakes, the cut and the opening are played.
import { describe, expect, it, vi } from 'vitest';
import { kitCard, kitCardDurationS } from '../../../src/data/index';
import type { Barrier, Shape, Vec } from '../../../src/sim/contract/index';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { Bolt, MarksmanKit } from '../../../src/sim/boss/marksman';
import { STAKE_CENTRE_IN, THORN_STAKES, THORN_STAKES_KEY, thornOwn, thornStakes } from '../../../src/sim/boss/marksman-la2';
import { at, events, hazardById, rideTo, roleFixture, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { fieldStep, momentOf, moments } from './helpers';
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
type Circle = Shape & { kind: 'circle' };
type Capsule = Shape & { kind: 'capsule' };
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
/** The Weald. */
const LAND = thornStakes().land;
/** The pick's own word for "the edge at the line's end": the centre one radius in. */
const ONE_RADIUS_IN = 1;

/** The Huntmistress: the Marksman's role with the Weald's signature; `plain` is the role with none, on the same ground. */
function huntmistress(strong = false) {
  const sign = thornStakes();
  const f: F = roleFixture((frame) => marksman(frame, [sign]), 'Marksman', strong, LAND);
  const seams = sign.seams;
  return {
    f,
    sign,
    lines: (attack: 'fan' | 'burst' | 'wall', nth: number, lines: Bolt[]) => seams.lines!(f.state, f.ctx, f.fight, f.body, attack, nth, lines),
    locked: (attack: 'fan' | 'burst' | 'wall', lines: Bolt[]) => seams.locked!(f.state, f.ctx, f.fight, f.body, attack, 0, lines),
    flown: (attack: 'fan' | 'burst' | 'wall', nth: number, line: Bolt, hit: boolean) => seams.flown!(f.state, f.ctx, f.fight, f.body, { ...line, attack, nth, hit }),
    recovers: (attack: 'fan' | 'burst' | 'wall' | 'fallback') => seams.recovers!(f.state, f.ctx, f.fight, f.body, attack),
  };
}
type Huntmistress = ReturnType<typeof huntmistress>;
const plain = (strong = false): F => roleFixture((frame) => marksman(frame, []), 'Marksman', strong, LAND);

const own = (f: F) => marksmanOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const radius = (f: F) => n(f, 'huntmistress.stake_diameter_L') / 2;
const extra = (f: F) => n(f, 'boss_first_loop_extra_tell_s');
const barriers = (f: F): Barrier[] => f.state.field.barriers ?? [];
// A shot's line is the role's own (bow to wall, what the seam `lines` is handed). The hazard's told shape is
// the lane as told (role.ts, laneTold: past neither end of the card), so it is not where the line ends.
const linesOf = (f: F, attack: string) => own(f).shots.filter((s) => s.attack === attack).map((s) => ({ shot: s, hazard: hazardById(f, s.id), shape: { ...(hazardById(f, s.id).shape as Capsule), x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1 } }));
/** The moment the data keys to the Huntmistress whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
const SNAP = /signature or counter moment: Thorn Stakes/;
const cue = (f: F) => momentOf(f as unknown as BossFixture, SNAP);
const snaps = (f: F) => moments(f as unknown as BossFixture, cue(f)).map((e) => e.tick);
/** The signature's own tells, as it said them. */
const creaks = (f: F) => events(f, 'attackBeat').filter((e) => e.type === 'attackBeat' && e.attack === THORN_STAKES);

/** The rider keeps the Marksman's own length from it, on its side of the ring's middle: beyond the Fall Back's range. */
function park(f: F): void {
  rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), n(f, 'marksman.keep_L')));
}
/** Set the scene: the Huntmistress stands at a place and the rider at another. */
function stage(f: F, body: Vec, rider: Vec): void {
  f.body.pos = { ...body };
  f.body.prev = { ...body };
  rideTo(f, rider);
}
/** A scene off every axis: the Huntmistress a way from the middle, the rider across it, farther than every card's When. */
function apart(f: F): { body: Vec; rider: Vec } {
  const ring = f.fight.ring!;
  return { body: at(ring, 2 / 3, ring.r / 2), rider: at(ring, 5 / 2, ring.r / 3) };
}
/** The fight's first fan, locked on the scene: its lines as they stand. */
function fan(f: F) {
  const scene = apart(f);
  stage(f, scene.body, scene.rider);
  tick(f);
  expect(own(f)).toMatchObject({ phase: 'tell', attack: 'fan' });
  return linesOf(f, 'fan');
}
/** Where the pick puts a stake on a line: so many of its radii in from the line's end, along the line. */
function placeOn(f: F, line: Bolt): Vec {
  const long = far({ x: line.x0, y: line.y0 }, { x: line.x1, y: line.y1 });
  const back = (STAKE_CENTRE_IN * radius(f)) / long;
  return { x: line.x1 - (line.x1 - line.x0) * back, y: line.y1 - (line.y1 - line.y0) * back };
}
/** The fan flown, both reserved darts a miss: the stakes stand; the tick they rose. */
function staked(h: Huntmistress): { rose: number; a: Vec; b: Vec } {
  const f = h.f;
  fan(f);
  untilPhase(f, 'recovery', 'fan');
  const stakes = thornOwn(f.fight).stakes;
  expect(thornOwn(f.fight).tether).toBe(true);
  return { rose: f.state.clock.tick, a: stakes[0]!, b: stakes[1]! };
}
/** A place on the far side of the tether from her: between the vine's middle and the wall, on her line through that middle. */
function farSide(f: F, a: Vec, b: Vec): Vec {
  const ring = f.fight.ring!;
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const way = bearing(f.body.pos, mid);
  // Half way from the vine to the wall along that line: the test's own reckoning of the wall.
  const ox = mid.x - ring.x;
  const oy = mid.y - ring.y;
  const along = ox * Math.cos(way) + oy * Math.sin(way);
  const toWall = -along + Math.sqrt(Math.max(0, along * along - (ox * ox + oy * oy - ring.r * ring.r)));
  expect(toWall).toBeGreaterThan(0);
  return at(mid, way, toWall / 2);
}
/** A place on her side of the tether, off to a side: her line to it crosses no vine. */
function nearSide(f: F): Vec {
  return at(f.body.pos, bearing(f.body.pos, middle(f)) + Math.PI / 2, n(f, 'marksman.keep_L'));
}

describe('Thorn Stakes: the signature of the Briar Huntmistress (LA2-blackwood-weald.md l.58)', () => {
  it('is the Marksman\'s signature of the Weald, under its own key and the card\'s name', () => {
    const sign = thornStakes();
    expect(sign.role).toBe('Marksman');
    expect(sign.name).toBe('Thorn Stakes');
    expect(sign.key).toBe(THORN_STAKES_KEY);
    expect(THORN_STAKES).toBe(sign.name);
    const h = huntmistress();
    expect(h.f.state.meta.level.land).toBe(LAND);
    expect(thornOwn(h.f.fight)).toEqual({ offered: false, reserved: false, flew: 0, missed: 0, lines: [], stakes: [], tether: false, until: 0, earned: false });
  });
});

describe('Sees (l.59): at lock a sprout at each of two M1 end points and a vine between them; the string creaks', () => {
  it('at the fan\'s lock: huntmistress.stake_count neutral circles of the stake\'s size at the ends of the fan\'s first and last lines, and one line between their middles; no hazard, no solid; kept to the fan\'s recovery', () => {
    const h = huntmistress();
    const f = h.f;
    const lines = fan(f);
    const count = n(f, 'huntmistress.stake_count');
    const ends = [placeOn(f, lines[0]!.shape), placeOn(f, lines[lines.length - 1]!.shape)];
    expect(ends).toHaveLength(count);
    const neutral = own(f).neutral;
    expect(neutral).toHaveLength(count + count - 1);
    const sprouts = neutral.filter((s): s is Circle => s.kind === 'circle');
    expect(sprouts).toHaveLength(count);
    sprouts.forEach((s, k) => {
      expect(s.r).toBe(radius(f));
      expect(s.x).toBeCloseTo(ends[k]!.x, 9);
      expect(s.y).toBeCloseTo(ends[k]!.y, 9);
    });
    const vine = neutral.filter((s): s is Capsule => s.kind === 'capsule');
    expect(vine).toHaveLength(count - 1);
    expect(vine[0]).toEqual({ kind: 'capsule', x0: sprouts[0]!.x, y0: sprouts[0]!.y, x1: sprouts[1]!.x, y1: sprouts[1]!.y, r: 0 });
    // Nothing that hurts and nothing solid: the kit's lines alone.
    expect(f.state.hazards.every((x) => x.attack === kitCard('M1').name)).toBe(true);
    expect(barriers(f)).toEqual([]);
    expect(thornOwn(f.fight)).toMatchObject({ offered: false, reserved: true, lines: [0, lines.length - 1], tether: false });
    untilPhase(f, 'strike', 'fan');
    expect(own(f).neutral).toHaveLength(count + count - 1);
    untilPhase(f, 'recovery', 'fan');
    expect(own(f).neutral).toEqual([]);
  });

  it('a stake\'s centre lies one radius of its own in from its line\'s end on the wall, along the line: its edge at the wall (PICK, the lead\'s; the other reading, the centre on the wall, is this one number\'s change)', () => {
    const h = huntmistress();
    const f = h.f;
    const lines = fan(f);
    const wall = f.fight.ring!;
    expect(STAKE_CENTRE_IN).toBe(ONE_RADIUS_IN);
    const sprouts = own(f).neutral.filter((s): s is Circle => s.kind === 'circle');
    [lines[0]!.shape, lines[lines.length - 1]!.shape].forEach((line, k) => {
      const end = { x: line.x1, y: line.y1 };
      // Card M1: the line ends on the ring's wall.
      expect(far(end, wall)).toBeCloseTo(wall.r, 9);
      expect(far(sprouts[k]!, end)).toBeCloseTo(STAKE_CENTRE_IN * radius(f), 9);
      const long = far({ x: line.x0, y: line.y0 }, end);
      expect(far(sprouts[k]!, { x: line.x0, y: line.y0 })).toBeCloseTo(long - STAKE_CENTRE_IN * radius(f), 9);
      expect(far(sprouts[k]!, wall)).toBeLessThan(wall.r);
    });
  });

  it('the string\'s creak: the signature\'s own tell said once, on the tick of the lock, to the tick the fan\'s tell ends (the first loop\'s extra with it)', () => {
    const h = huntmistress();
    const f = h.f;
    fan(f);
    const said = creaks(f);
    expect(said).toHaveLength(1);
    expect(said[0]).toMatchObject({ type: 'attackBeat', id: f.body.id, attack: THORN_STAKES, class: 'none', beat: 'tell', hazard: -1, liveAt: own(f).until });
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(n(f, 'marksman.fan.tell_s') + extra(f)));
    untilPhase(f, 'recovery', 'fan');
    expect(creaks(f)).toHaveLength(1);
  });

  it('the fan\'s lines are the kit\'s own, each one: the sprouts change no line', () => {
    const h = huntmistress();
    const p = plain();
    const mine = fan(h.f).map((l) => structuredClone({ line: l.shape, told: l.hazard.shape }));
    const kit = fan(p).map((l) => structuredClone({ line: l.shape, told: l.hazard.shape }));
    expect(mine).toEqual(kit);
    expect(mine).toHaveLength(h.f.kit.fan.count);
  });

  it('a fan the role swaps for want of a way out reserves nothing and creaks nothing: the sprouts are kept only by the lock', () => {
    const h = huntmistress();
    const f = h.f;
    const lines = fan(plain()).map((l) => structuredClone(l.shape) as Bolt);
    expect(h.lines('fan', 0, lines)).not.toBeNull();
    expect(thornOwn(f.fight)).toMatchObject({ offered: true, reserved: false });
    expect(creaks(f)).toEqual([]);
    // No lock: the darts of a later volley are no reserved darts.
    expect(h.flown('fan', 0, lines[0]!, false)).toBeNull();
    expect(h.flown('fan', lines.length - 1, lines[lines.length - 1]!, false)).toBeNull();
    expect(barriers(f)).toEqual([]);
    expect(thornOwn(f.fight).tether).toBe(false);
  });
});

describe('Happens (l.60): both darts miss and the stakes stand, solid, with the tether between them', () => {
  it('both miss: huntmistress.stake_count solids of huntmistress.stake_diameter_L where the sprouts stood, on the darts\' arrival, for huntmistress.stake_life_s; the tether stands; nothing that hurts or slows is laid', () => {
    const h = huntmistress();
    const f = h.f;
    fan(f);
    const sprouts = structuredClone(own(f).neutral.filter((s): s is Circle => s.kind === 'circle'));
    untilPhase(f, 'strike', 'fan');
    expect(barriers(f)).toEqual([]);
    untilPhase(f, 'recovery', 'fan');
    const rose = f.state.clock.tick;
    const laid = barriers(f);
    expect(laid).toHaveLength(n(f, 'huntmistress.stake_count'));
    laid.forEach((b, k) => {
      expect(b.shape).toEqual({ kind: 'circle', x: sprouts[k]!.x, y: sprouts[k]!.y, r: n(f, 'huntmistress.stake_diameter_L') / 2 });
      // A solid that blocks and never hurts; a body it rises under passes until it is clear (no body pinned).
      expect(b).toMatchObject({ class: 'barrier', owner: 'boss', ownerId: f.body.id, passUntilClear: true });
      expect(b.until - rose).toBe(f.ctx.ticks(n(f, 'huntmistress.stake_life_s')));
    });
    expect(thornOwn(f.fight)).toMatchObject({ reserved: false, tether: true, until: laid[0]!.until });
    expect(thornOwn(f.fight).stakes.map((s) => s.solid)).toEqual(laid.map((b) => b.id));
    // "No damage or slow from either": no hazard of the signature's, ever.
    expect(f.state.hazards.filter((x) => x.attack === THORN_STAKES)).toEqual([]);
  });

  it('one dart lands on the rider, either of the two: no stake and no tether', () => {
    for (const which of [0, -1]) {
      const h = huntmistress();
      const f = h.f;
      const lines = fan(f);
      untilPhase(f, 'strike', 'fan');
      // The dart lands: the rider's hand spends it.
      lines.at(which)!.hazard.phase = 'spent';
      untilPhase(f, 'recovery', 'fan');
      expect(barriers(f)).toEqual([]);
      expect(thornOwn(f.fight)).toMatchObject({ reserved: false, tether: false });
    }
  });

  it('a dart of the fan that is not reserved changes nothing, hit or miss: the stakes rise all the same', () => {
    const h = huntmistress();
    const f = h.f;
    const lines = fan(f);
    untilPhase(f, 'strike', 'fan');
    lines[1]!.hazard.phase = 'spent';
    untilPhase(f, 'recovery', 'fan');
    expect(barriers(f)).toHaveLength(n(f, 'huntmistress.stake_count'));
  });

  it('only one tether can exist: while the stakes stand a fan shows no sprout; at their life\'s end the tether falls with them, and the loop\'s first fan shows them again', () => {
    const h = huntmistress();
    const f = h.f;
    const { rose } = staked(h);
    const lines = fan(plain()).map((l) => structuredClone(l.shape) as Bolt);
    const step = own(f).step;
    expect(step).toBe(0);
    expect(h.lines('fan', 0, lines)).toBeNull();
    expect(thornOwn(f.fight)).toMatchObject({ offered: false, reserved: false, tether: true });
    // That fan, locked with no sprout shown, reserves no dart: both miss and nothing more rises, nothing is said.
    const stood = structuredClone(barriers(f));
    const said = creaks(f).length;
    h.locked('fan', lines);
    expect(thornOwn(f.fight).reserved).toBe(false);
    expect(h.flown('fan', 0, lines[0]!, false)).toBeNull();
    expect(h.flown('fan', lines.length - 1, lines[lines.length - 1]!, false)).toBeNull();
    expect(barriers(f)).toEqual(stood);
    expect(creaks(f)).toHaveLength(said);
    const ends = rose + f.ctx.ticks(n(f, 'huntmistress.stake_life_s'));
    until(f, () => {
      if (f.state.clock.tick >= ends) return true;
      expect(thornOwn(f.fight).tether).toBe(true);
      rideTo(f, nearSide(f));
      return false;
    }, 'the stakes\' life\'s end');
    tick(f);
    expect(thornOwn(f.fight).tether).toBe(false);
    // The field takes its barriers off at their end (the fixture's stand-in of the field's own step).
    fieldStep(f as unknown as BossFixture);
    expect(barriers(f)).toEqual([]);
    own(f).step = 0;
    expect(h.lines('fan', 0, lines)!.also).toHaveLength(3);
  });
});

describe('The fight\'s end and a Rise again (marksman.ts, `ended`): "When a boss dies, everything it made is cleared at once" (ENEMIES-bosses.md l.161)', () => {
  it('told of her death, or of a Rise again, the stakes are lowered on that tick and the tether is gone: a Burst\'s shot across where the vine was cuts nothing, no opening is kept, and the loop\'s first fan may show the sprouts again', () => {
    for (const why of ['died', 'rose'] as const) {
      for (const cut of [false, true]) {
        const h = huntmistress();
        const f = h.f;
        const { a, b } = staked(h);
        expect(barriers(f)).toHaveLength(n(f, 'huntmistress.stake_count'));
        const lines = fan(plain()).map((l) => structuredClone(l.shape) as Bolt);
        // A line across the vine: from her side of its middle to the far side.
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const across: Bolt = { x0: f.body.pos.x, y0: f.body.pos.y, x1: mid.x + (mid.x - f.body.pos.x), y1: mid.y + (mid.y - f.body.pos.y) };
        if (cut) {
          h.flown('burst', 0, across, false);
          expect(thornOwn(f.fight)).toMatchObject({ tether: false, earned: true });
        }
        const snapped = snaps(f).length;
        if (why === 'died') f.role.died!(f.state, f.ctx, f.fight, f.body);
        else f.role.rest(f.state, f.ctx, f.fight, f.body, f.kit.restS);
        expect(barriers(f), `${why}, cut ${cut}`).toEqual([]);
        expect(thornOwn(f.fight), `${why}, cut ${cut}`).toMatchObject({ reserved: false, tether: false, earned: false });
        expect(thornOwn(f.fight).stakes.map((s) => s.solid)).toEqual(thornOwn(f.fight).stakes.map(() => -1));
        expect(h.flown('burst', 0, across, false)).toBeNull();
        expect(thornOwn(f.fight)).toMatchObject({ tether: false, earned: false });
        expect(snaps(f)).toHaveLength(snapped);
        expect(h.recovers('burst')).toBeNull();
        // Nothing of the stakes' life holds the next offer back.
        own(f).step = 0;
        expect(h.lines('fan', 0, lines)!.also).toHaveLength(n(f, 'huntmistress.stake_count') + 1);
      }
    }
  });

  it('told in the fan\'s tell, its sprouts shown and its darts reserved: nothing is reserved any more, and a dart told flown after it raises no stake', () => {
    for (const why of ['died', 'rose'] as const) {
      const h = huntmistress();
      const f = h.f;
      const lines = fan(f).map((l) => structuredClone(l.shape) as Bolt);
      expect(thornOwn(f.fight).reserved).toBe(true);
      const reserved = [...thornOwn(f.fight).lines];
      if (why === 'died') f.role.died!(f.state, f.ctx, f.fight, f.body);
      else f.role.rest(f.state, f.ctx, f.fight, f.body, f.kit.restS);
      expect(thornOwn(f.fight).reserved, why).toBe(false);
      for (const nth of reserved) expect(h.flown('fan', nth, lines[nth]!, false)).toBeNull();
      expect(barriers(f), why).toEqual([]);
      expect(thornOwn(f.fight).tether, why).toBe(false);
    }
  });

  it('with no stake standing her end changes nothing of the field: a solid that is not hers stands', () => {
    const h = huntmistress();
    const f = h.f;
    fan(f);
    const other = f.ctx.modules.field.raise!(f.state, f.ctx, { shape: { kind: 'circle', x: middle(f).x, y: middle(f).y, r: radius(f) }, until: f.state.clock.tick + f.ctx.ticks(f.kit.restS), owner: 'boss', ownerId: f.body.id, passUntilClear: true });
    f.role.died!(f.state, f.ctx, f.fight, f.body);
    expect(barriers(f).map((x) => x.id)).toEqual([other]);
  });
});

describe('Can do (l.61): a shot of the next M2 across the vine cuts it and earns the opening in M2\'s recovery\'s place', () => {
  it('through the role: the rider on the far side of the tether; the Burst\'s first shot flies across the vine: the tether is cut on the tick its flight is over, the snap said once, the shot flew its whole line, the Burst plays out, and she stands open huntmistress.stake_open_s in the recovery\'s place', () => {
    const h = huntmistress();
    const f = h.f;
    const { a, b } = staked(h);
    const spot = farSide(f, a, b);
    until(f, () => {
      if (own(f).phase === 'tell' && own(f).attack === 'burst') return true;
      rideTo(f, spot);
      return false;
    }, 'the Burst\'s tell');
    const first = linesOf(f, 'burst')[0]!;
    const line = structuredClone(first.shape);
    const endAt = first.shot.endAt;
    // The tether lasts into the first shot (l.61).
    expect(endAt).toBeLessThan(thornOwn(f.fight).until);
    until(f, () => {
      if (f.state.clock.tick >= endAt - 1) return true;
      expect(thornOwn(f.fight).tether).toBe(true);
      rideTo(f, spot);
      return false;
    }, 'the tick before the first shot\'s flight is over');
    expect(snaps(f)).toEqual([]);
    tick(f);
    if (thornOwn(f.fight).tether) tick(f);
    const cut = f.state.clock.tick;
    expect(cut - endAt).toBeLessThanOrEqual(1);
    expect(thornOwn(f.fight)).toMatchObject({ tether: false, earned: true });
    expect(snaps(f)).toEqual([cut]);
    // "A shot that cut the thread still travels to its normal endpoint": its line ends on the wall, as locked.
    expect(far({ x: first.shot.x1, y: first.shot.y1 }, f.fight.ring!)).toBeCloseTo(f.fight.ring!.r, 9);
    expect({ x0: first.shot.x0, y0: first.shot.y0 }).toEqual({ x0: line.x0, y0: line.y0 });
    // The stakes stand their life out.
    expect(barriers(f)).toHaveLength(n(f, 'huntmistress.stake_count'));
    // "never cuts a warned sequence short" (l.62): every shot of the Burst shows and flies.
    until(f, () => {
      if (own(f).phase !== 'tell' && own(f).phase !== 'strike') return true;
      rideTo(f, spot);
      return false;
    }, 'the Burst\'s end');
    expect(own(f).burst.shown).toBe(f.kit.burst.count);
    const up = f.state.clock.tick;
    expect(own(f)).toMatchObject({ phase: 'beat', attack: '' });
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - up).toBe(f.ctx.ticks(n(f, 'huntmistress.stake_open_s')));
    expect(thornOwn(f.fight).earned).toBe(false);
    until(f, () => {
      if (own(f).phase !== 'beat') return true;
      rideTo(f, nearSide(f));
      return false;
    }, 'the opening\'s end');
    expect(f.state.clock.tick - up).toBe(f.ctx.ticks(n(f, 'huntmistress.stake_open_s')));
    expect(f.fight.open).toBe(false);
    expect(snaps(f)).toEqual([cut]);
    // "or adds damage" (l.62): no hazard of the signature's.
    expect(f.state.hazards.filter((x) => x.attack === THORN_STAKES)).toEqual([]);
  });

  it('through the role: the rider on her side of the tether; no shot crosses the vine: the card\'s own recovery, not open, no snap, and the tether stands', () => {
    const h = huntmistress();
    const f = h.f;
    staked(h);
    until(f, () => {
      if (own(f).phase === 'recovery' && own(f).attack === 'burst') return true;
      rideTo(f, nearSide(f));
      return false;
    }, 'the Burst\'s recovery');
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(kitCardDurationS('M2', 'Recovery')));
    expect(f.fight.open).toBe(false);
    expect(snaps(f)).toEqual([]);
    expect(thornOwn(f.fight)).toMatchObject({ earned: false });
  });

  it('a line that crosses the vine cuts it; one that passes a stake\'s far side, or stops short of the vine, does not; a dart of a fan or a wall cuts nothing', () => {
    const h = huntmistress();
    const f = h.f;
    const { a, b } = staked(h);
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const from = f.body.pos;
    const through = (to: Vec, share: number): Bolt => ({ x0: from.x, y0: from.y, x1: from.x + (to.x - from.x) * share, y1: from.y + (to.y - from.y) * share });
    // Short of the vine: half way to its middle.
    expect(h.flown('burst', 0, through(mid, 1 / 2), false)).toBeNull();
    expect(thornOwn(f.fight)).toMatchObject({ tether: true, earned: false });
    // Past a stake, on the side away from the other.
    const beyond = { x: a.x + (a.x - b.x) / 2, y: a.y + (a.y - b.y) / 2 };
    expect(h.flown('burst', 0, through(beyond, 2), false)).toBeNull();
    expect(thornOwn(f.fight)).toMatchObject({ tether: true, earned: false });
    for (const attack of ['fan', 'wall'] as const) {
      expect(h.flown(attack, 0, through(mid, 2), false)).toBeNull();
      expect(thornOwn(f.fight)).toMatchObject({ tether: true, earned: false });
    }
    expect(snaps(f)).toEqual([]);
    // Across it: a later shot of the Burst cuts as the first would (PICK), and a shot that landed cuts as well (PICK).
    expect(h.flown('burst', 1, through(mid, 2), true)).toBeNull();
    expect(thornOwn(f.fight)).toMatchObject({ tether: false, earned: true });
    expect(snaps(f)).toEqual([f.state.clock.tick]);
    // One cut a tether: a second crossing shot says nothing.
    h.flown('burst', 2, through(mid, 2), false);
    expect(snaps(f)).toEqual([f.state.clock.tick]);
  });

  it('the opening is once a cut and only in the Burst\'s recovery\'s place; a Burst that begins has cut nothing', () => {
    const h = huntmistress();
    const f = h.f;
    thornOwn(f.fight).earned = true;
    for (const attack of ['fan', 'wall', 'fallback'] as const) expect(h.recovers(attack)).toBeNull();
    expect(h.recovers('burst')).toEqual({ openS: n(f, 'huntmistress.stake_open_s') });
    expect(h.recovers('burst')).toBeNull();
    // A Burst broken off after its cut leaves nothing earned for the next.
    thornOwn(f.fight).earned = true;
    const line: Bolt = { x0: 0, y0: 0, x1: f.fight.ring!.r, y1: 0 };
    expect(h.lines('burst', 1, [line])).toBeNull();
    expect(thornOwn(f.fight).earned).toBe(true);
    expect(h.lines('burst', 0, [line])).toBeNull();
    expect(thornOwn(f.fight).earned).toBe(false);
  });

  it('only offered if it can last into M2\'s first shot: not on the loop\'s later fan, which no Burst follows; not when the fan\'s recovery, the land\'s rest and the first line\'s tell outlast the stakes\' life', () => {
    const h = huntmistress();
    const f = h.f;
    const lines = fan(plain()).map((l) => structuredClone(l.shape) as Bolt);
    expect(h.lines('fan', 0, lines)).not.toBeNull();
    own(f).step = 2;
    expect(h.lines('fan', 0, lines)).toBeNull();
    expect(thornOwn(f.fight).offered).toBe(false);
    own(f).step = 0;
    const life = n(f, 'huntmistress.stake_life_s');
    const rest = f.data.numbers('boss_rest_by_land_s')[LAND - 1]!;
    const tell = n(f, 'marksman.burst.tell_s') + extra(f);
    const was = f.kit.fan.recoveryS;
    // The fan's recovery as long as leaves the stakes' life a tick short, and one that leaves it just enough.
    f.kit.fan.recoveryS = life - rest - tell + 1 / f.ctx.ticks(1);
    expect(h.lines('fan', 0, lines)).toBeNull();
    f.kit.fan.recoveryS = life - rest - tell;
    expect(h.lines('fan', 0, lines)).not.toBeNull();
    f.kit.fan.recoveryS = was;
  });
});

describe('Never (l.62): no solid stake without the full endpoint cue; plain M1 where no cross-shot can be reserved', () => {
  it('a fan of fewer lines than the stakes\' count, or two end points nearer than a stake is across, is the plain fan (PICK)', () => {
    const h = huntmistress();
    const f = h.f;
    const r = f.fight.ring!.r;
    expect(h.lines('fan', 0, [{ x0: 0, y0: 0, x1: r, y1: 0 }])).toBeNull();
    const d = n(f, 'huntmistress.stake_diameter_L');
    expect(h.lines('fan', 0, [{ x0: 0, y0: 0, x1: r, y1: 0 }, { x0: 0, y0: 0, x1: r, y1: d / 2 }])).toBeNull();
    expect(thornOwn(f.fight).offered).toBe(false);
    expect(h.lines('fan', 0, [{ x0: 0, y0: 0, x1: r, y1: 0 }, { x0: 0, y0: 0, x1: r, y1: 2 * d }])).not.toBeNull();
    // A line shorter than a stake is across holds none.
    expect(h.lines('fan', 0, [{ x0: 0, y0: 0, x1: d / 2, y1: 0 }, { x0: 0, y0: 0, x1: r, y1: 2 * d }])).toBeNull();
  });

  it('no stake where no sprout stood from the lock: the stakes are the reserved fan\'s, at the places shown at its lock, whatever the rider does after', () => {
    const h = huntmistress();
    const f = h.f;
    fan(f);
    const sprouts = structuredClone(own(f).neutral.filter((s): s is Circle => s.kind === 'circle'));
    until(f, () => {
      if (own(f).phase === 'recovery') return true;
      rideTo(f, at(middle(f), f.state.clock.tick / f.ctx.ticks(1), f.fight.ring!.r / 3));
      return false;
    }, 'the fan flown');
    expect(barriers(f).map((b) => b.shape)).toEqual(sprouts.map((s) => ({ kind: 'circle', x: s.x, y: s.y, r: s.r })));
  });
});

describe('The stronger form (l.63): M4 keeps its slot and flies together', () => {
  it('the wall is the kit\'s own: the signature answers nothing for it, and its lines fly on one tick', () => {
    const h = huntmistress(true);
    const f = h.f;
    // Lines that a fan would hold sprouts on: a wall of them, or a Burst's, holds none.
    const lines = fan(plain()).map((l) => structuredClone(l.shape) as Bolt);
    expect(h.lines('fan', 0, lines)).not.toBeNull();
    expect(h.lines('wall', 0, lines)).toBeNull();
    expect(h.lines('burst', 0, lines)).toBeNull();
    until(f, () => {
      if (own(f).phase === 'tell' && own(f).attack === 'wall') return true;
      park(f);
      return false;
    }, 'the wall\'s tell');
    const wall = linesOf(f, 'wall');
    expect(wall.length).toBeGreaterThan(0);
    expect(own(f).neutral).toEqual([]);
    for (const l of wall) expect(l.shot.liveAt).toBe(own(f).until);
  });
});
