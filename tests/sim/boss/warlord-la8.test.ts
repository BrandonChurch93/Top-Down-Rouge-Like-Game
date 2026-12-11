// Break the Square, the signature of the Hierarch of the Host (game-plan/boss-cards/LA8-dawnreach-terrace.md
// l.169 to l.175): one describe a line of its card, Sees, Happens, Can do, Never, Stronger. Every expected
// number is read from the data by its name, never from the role's kit or the signature's file.
//
// The role asks at every seam of the signature (`begin`, `tick`, `called`, `staggers`), and the tests ride
// the role's own loop: the guards are the helpers its own Call to Arms called, and the stand is its own. The
// stub of the rider moves nobody, so a test puts the knight where a stride would have brought him; the
// Hierarch is stood in the ring's middle first, so that every side of its square lies inside the ring wall.
//
// Three numbers of l.170 had no name in the data until its DV16 (main 4d7e88cd). On a data set that names
// one, the test of its own value runs; on one that does not, the fixture stands another number of the data
// in for it (signs-b-helpers.ts), so the rule is proved, not the value.
import { describe, expect, it, vi } from 'vitest';
import { addHazard, buildData, postStrays, shapeBox, shapeHoled, solidCapsule, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { BossRing, Bounds, Enemy, EnemyPost, Hazard, Shape, SimData, Solid, SolidShape } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { BREAK_THE_SQUARE_KEY, breakTheSquare, squareOwn, standardFits, standardPlace, standardStep } from '../../../src/sim/boss/warlord-la8';
import { NEAR, rideTo, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { cueAsks, landFixture, named, saidAt, turns, unnamed, withStandIns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two cores under load
// has made such files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<WarlordKit>;
type P = { x: number; y: number };

const LAND = 8;
const real = buildData();
/** The stand-ins (a stage of the test): the open stand's seconds for the swing, a post's offset for the re-form, the breaking length for the post's clear ground. */
const DATA = withStandIns({
  'hierarch.align_s': real.number('hierarch.broken_open_s'),
  'hierarch.reform_s': real.number('hierarch.post_offset_L'),
  'hierarch.post_clear_L': real.number('hierarch.inside_L'),
});
const S = breakTheSquare().seams;

/** The sides as the player sees them, the screen's y growing downward: north, east, south, west. */
const OUT: readonly P[] = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
const [N, E, SOUTH, W] = [0, 1, 2, 3] as const;
const across = (side: number) => (side + 2) % 4;
/** How many ticks the knight keeps to a side when a test rides him round the square: a pace of the test. */
const ROUND = 7;
const next = (side: number) => (side + 1) % 4;

const own = (f: F) => warlordOwn(f.fight);
const sq = (f: F) => squareOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const half = (f: F) => n(f, 'hierarch.square_L') / 2;
const every = (f: F) => f.ctx.ticks(n(f, 'hierarch.align_every_s'));
const swing = (f: F) => f.ctx.ticks(n(f, 'hierarch.align_s'));
const openTicks = (f: F) => f.ctx.ticks(n(f, 'hierarch.broken_open_s'));

/** The Hierarch stood in the ring's middle (a stage of the test): its square lies whole inside the ring wall. */
function centred<T extends F>(f: T): T {
  f.body.pos = { x: f.fight.ring!.x, y: f.fight.ring!.y };
  f.body.prev = { ...f.body.pos };
  return f;
}

/** The Hierarch: the Warlord's role with the Terrace's signature, stood in the ring's middle. */
const hierarch = (strong = false, data = DATA): F => centred(landFixture((frame) => warlord(frame, [breakTheSquare()]), LAND, 'Warlord', strong, data));
/** The role with no signature handed in, stood there as well. */
const plain = (strong = false): F => centred(landFixture(warlord, LAND, 'Warlord', strong, DATA));

/**
 * The square's middle (addendum 014, rule 8): the standard's place, wherever the Hierarch stands. For the
 * role with no signature, which keeps no square, the place its body stands on.
 */
const middle = (f: F): P => (f.fight.own[BREAK_THE_SQUARE_KEY] === undefined ? f.body.pos : sq(f).place!);

/** A place by a side of the square: so far out of its line (inward below nought), so far along it with the clock. */
function by(f: F, side: number, out: number, along = 0): P {
  const o = OUT[side]!;
  const t = OUT[next(side)]!;
  const c = middle(f);
  return { x: c.x + o.x * (half(f) + out) + t.x * along, y: c.y + o.y * (half(f) + out) + t.y * along };
}

/** The knight stands at a place and stood there the tick before. */
function stand(f: F, pos: P): void {
  rideTo(f, pos);
  rideTo(f, pos);
}

/** A stride of the knight's, as long as his speed gives in a tick. */
const stride = (f: F) => n(f, 'knight_ride_speed_L_s') / f.ctx.ticks(1);

/** The length the Warlord keeps from the knight in its rest (ENEMIES-bosses.md l.477), from the data set that names it on. */
const keep = (f: F) => (unnamed('warlord.keep_L') ? half(f) + half(f) : n(f, 'warlord.keep_L'));

/**
 * The knight well outside a side of the square, on the line through its middle: as far from the Hierarch as
 * it keeps him, so that it stands where it is and its square with it.
 */
const outside = (f: F, side: number): P => by(f, side, Math.max(half(f), keep(f) - half(f)));

/** The guards this Hierarch called whose bodies live, in the order they were called. */
function guards(f: F): Enemy[] {
  return own(f).guards.map((g) => f.state.enemies.find((e) => e.id === g.id)!).filter((e) => e && !e.gone);
}

/** The guards are slain (a stage of the test). */
function slay(f: F, some: Enemy[] = guards(f)): void {
  for (const g of some) {
    g.hp = 0;
    g.gone = true;
  }
}

/** Run to the tick the square forms, the knight outside a side of it. */
function formed(f: F, knight: number = W): F {
  stand(f, outside(f, knight));
  until(f, () => sq(f).formed, 'the square forms');
  return f;
}

/** One stride of the knight's from outside a side over its line, so far along it, and the tick that sees it. */
function comeIn(f: F, side: number, along = 0): void {
  stand(f, by(f, side, stride(f) / 2, along));
  tick(f);
  rideTo(f, by(f, side, -stride(f) / 2, along));
  tick(f);
}

/** Ride on inward, a stride a tick, to a length from the Hierarch's middle; the last stride is the one that reaches it. */
function rideIn(f: F, to: number): void {
  for (const go = turns(f); go(); ) {
    const p = f.state.rider.pos;
    const d = far(p, f.body.pos);
    if (d <= to) return;
    const step = Math.min(stride(f), d - to);
    rideTo(f, { x: p.x + ((f.body.pos.x - p.x) / d) * step, y: p.y + ((f.body.pos.y - p.y) / d) * step });
    tick(f);
  }
}

/** The time limit of a test of the mark with a hole, in ms: a fixture's short ride, its own number (the lead's rule 1 of Dec 4). */
const HOLED_MS = 60_000;

/** A live mark of the test's own over a place. */
function liveMark(f: F, at: P, phase: Hazard['phase'] = 'live'): Hazard {
  const shape: Shape = { kind: 'circle', x: at.x, y: at.y, r: NEAR };
  return addHazard(f.state, {
    ownerId: -1, owner: 'enemies', attack: 'a mark of the test', class: 'Graze', phase, shape,
    liveAt: f.state.clock.tick, endAt: f.state.clock.tick + f.ctx.ticks(n(f, 'level_length_s')), once: false, own: {},
  });
}

/** Run to the tick the rings have stood in line: the swing that was under way, or the next, is over. */
function chime(f: F): void {
  until(f, () => sq(f).align !== null, 'the rings begin to swing');
  until(f, () => sq(f).align === null, 'the rings stand in line');
}

describe('Break the Square, the signature of land 8', () => {
  it('is the Warlord\'s, of land 8, and keeps its state under its own key', () => {
    const sign = breakTheSquare();
    expect(sign.land).toBe(LAND);
    expect(sign.role).toBe('Warlord');
    expect(sign.key).toBe(BREAK_THE_SQUARE_KEY);
    const f = hierarch();
    expect(f.fight.own[BREAK_THE_SQUARE_KEY]).toBe(sq(f));
  });

  it('its state is plain data at every tick of two loops: nothing a save cannot hold', () => {
    const f = formed(hierarch());
    until(f, () => {
      expect(JSON.parse(JSON.stringify(sq(f)))).toStrictEqual(sq(f));
      return own(f).loop >= 2;
    }, 'two loops');
  });

  it('the role with no signature keeps no square', () => {
    const f = plain();
    until(f, () => own(f).phase === 'recovery' && own(f).attack === 'call', 'the guards step out');
    expect(f.fight.own[BREAK_THE_SQUARE_KEY]).toBeUndefined();
  });
});

describe('Break the Square, Sees (LA8 l.170): the square', () => {
  it('no square stands until the guards of a Call to Arms step out; it forms on that tick', () => {
    const f = hierarch();
    stand(f, outside(f, W));
    until(f, () => {
      if (own(f).guards.length === 0) {
        expect(sq(f).formed).toBe(false);
        expect(sq(f).posts).toHaveLength(0);
      }
      return own(f).guards.length > 0;
    }, 'the guards step out');
    expect(own(f).phase).toBe('recovery');
    expect(own(f).attack).toBe('call');
    expect(sq(f).formed).toBe(true);
  });

  it.each([[N, 'north'], [E, 'east'], [SOUTH, 'south'], [W, 'west']] as const)('the knight to the %s (%s): the side away from him is left open', (side, _name) => {
    const f = formed(hierarch(), side);
    expect(sq(f).open).toBe(across(side));
  });

  it('the knight off a side\'s middle line: still the side that faces most away from him', () => {
    const f = hierarch();
    stand(f, by(f, W, half(f), half(f)));
    until(f, () => sq(f).formed, 'the square forms');
    expect(sq(f).open).toBe(E);
    const g = hierarch();
    stand(g, by(g, N, half(g), -half(g)));
    until(g, () => sq(g).formed, 'the square forms');
    expect(sq(g).open).toBe(SOUTH);
  });

  it('two posts on each of the three other sides, hierarch.post_offset_L to either side of its middle, hierarch.square_L across, none on the open side', () => {
    for (const side of [N, E, SOUTH, W]) {
      const f = formed(hierarch(), side);
      const s = sq(f);
      const off = n(f, 'hierarch.post_offset_L');
      expect(s.posts).toHaveLength(6);
      const order = [across(s.open), next(across(s.open)), next(s.open)];
      s.posts.forEach((p, k) => {
        const at = by(f, order[Math.floor(k / 2)]!, 0, k % 2 === 0 ? -off : off);
        expect(p.x).toBeCloseTo(at.x, 9);
        expect(p.y).toBeCloseTo(at.y, 9);
      });
      // Its sides are hierarch.square_L apart, and no post stands on the open one.
      const o = OUT[s.open]!;
      for (const p of s.posts) expect((p.x - f.body.pos.x) * o.x + (p.y - f.body.pos.y) * o.y).toBeLessThan(half(f) - NEAR);
      expect(far(s.posts[0]!, s.posts[1]!)).toBeCloseTo(off + off, 9);
      expect(far(by(f, N, 0), by(f, SOUTH, 0))).toBeCloseTo(n(f, 'hierarch.square_L'), 9);
    }
  });

  it('front side first: the first two posts stand on the side that faces the knight', () => {
    const f = formed(hierarch(), W);
    const o = OUT[W]!;
    for (const p of sq(f).posts.slice(0, 2)) expect((p.x - f.body.pos.x) * o.x + (p.y - f.body.pos.y) * o.y).toBeCloseTo(half(f), 9);
    for (const p of sq(f).posts.slice(2)) expect((p.x - f.body.pos.x) * o.x + (p.y - f.body.pos.y) * o.y).toBeLessThan(half(f) - NEAR);
  });

  it('a guard on a post faces outward', () => {
    const f = formed(hierarch(), N);
    for (const p of sq(f).posts) {
      const out = { x: p.x + Math.cos(p.face), y: p.y + Math.sin(p.face) };
      expect(far(out, f.body.pos) - far(p, f.body.pos)).toBeGreaterThan(1 / 2);
      // Straight out of its side: the facing has no part along the side.
      const side = OUT.findIndex((o) => Math.abs(o.x * Math.cos(p.face) + o.y * Math.sin(p.face) - 1) < NEAR);
      expect(side).toBeGreaterThanOrEqual(0);
      expect((p.x - f.body.pos.x) * OUT[side]!.x + (p.y - f.body.pos.y) * OUT[side]!.y).toBeCloseTo(half(f), 9);
    }
  });

  it('the guards take the posts in the order they were called, front first; a post no guard has names none', () => {
    const f = formed(hierarch());
    const ids = guards(f).map((g) => g.id);
    expect(ids.length).toBeGreaterThan(1);
    expect(sq(f).posts.map((p) => p.guard)).toEqual([...ids, -1, -1, -1, -1, -1, -1].slice(0, 6));
    slay(f, [guards(f)[0]!]);
    tick(f);
    expect(sq(f).posts.map((p) => p.guard)).toEqual([...ids.slice(1), -1, -1, -1, -1, -1, -1].slice(0, 6));
  });

  it('addendum 014, rule 8 (it was "centred on the Hierarch: the square goes with it"): the square stays where the standard stands; the Hierarch moved off it, every post stands as it stood', () => {
    const f = formed(hierarch(), W);
    const before = structuredClone(sq(f));
    const by = { x: n(f, 'hierarch.post_offset_L'), y: -n(f, 'hierarch.post_offset_L') };
    f.body.pos = { x: f.body.pos.x + by.x, y: f.body.pos.y + by.y };
    tick(f);
    expect(sq(f).open).toBe(before.open);
    expect(sq(f).place).toEqual(before.place);
    expect(sq(f).posts).toEqual(before.posts);
  });

  it('a post within hierarch.post_clear_L of the knight is not clear, and a post beyond it is', () => {
    const f = formed(hierarch(), W);
    const clearL = n(f, 'hierarch.post_clear_L');
    const post = sq(f).posts[2]!;
    const away = OUT.find((o) => Math.abs(o.x * Math.cos(post.face) + o.y * Math.sin(post.face) - 1) < NEAR)!;
    stand(f, { x: post.x + away.x * (clearL - NEAR), y: post.y + away.y * (clearL - NEAR) });
    tick(f);
    expect(sq(f).posts[2]!.clear).toBe(false);
    stand(f, { x: post.x + away.x * (clearL + NEAR), y: post.y + away.y * (clearL + NEAR) });
    tick(f);
    expect(sq(f).posts[2]!.clear).toBe(true);
    for (const p of sq(f).posts) expect(p.clear).toBe(far(p, f.state.rider.pos) > clearL);
  });

  it('a call that brings no guard forms no square, and a square whose last guard is dead stands no longer', () => {
    const f = formed(hierarch());
    expect(sq(f).formed).toBe(true);
    slay(f);
    tick(f);
    expect(sq(f).formed).toBe(false);
    expect(sq(f).posts).toHaveLength(0);
    // The seam itself, with no guard in the role's bag.
    expect(own(f).guards).toHaveLength(0);
    expect(S.called!(f.state, f.ctx, f.fight, f.body, [])).toBeNull();
    expect(sq(f).formed).toBe(false);
  });

  it('the square forms again at the next call that brings guards', () => {
    const f = formed(hierarch());
    slay(f);
    tick(f);
    expect(sq(f).formed).toBe(false);
    stand(f, outside(f, N));
    until(f, () => own(f).guards.length > 0, 'the next call\'s guards step out');
    expect(sq(f).formed).toBe(true);
    expect(sq(f).open).toBe(SOUTH);
    expect(sq(f).posts.map((p) => p.guard).filter((id) => id >= 0)).toEqual(guards(f).map((g) => g.id));
  });

  it('a call does not turn a square that stands', () => {
    const f = formed(hierarch(), W);
    stand(f, outside(f, N));
    expect(S.called!(f.state, f.ctx, f.fight, f.body, [])).toBeNull();
    expect(sq(f).open).toBe(E);
  });
});

describe('Break the Square, Sees (LA8 l.170): the astrolabe', () => {
  it.each([[false, 'plain'], [true, 'stronger']] as const)('the rings begin to swing hierarch.align_every_s after the fight began, swing for hierarch.align_s, and begin again that long after each swing began (%s: %s form, l.175)', (strong, _name) => {
    const f = hierarch(strong);
    const began = f.state.clock.tick;
    stand(f, outside(f, W));
    for (let k = 1; k <= 3; k++) {
      until(f, () => sq(f).align !== null, 'the rings begin to swing');
      expect(f.state.clock.tick).toBe(began + every(f) * k);
      expect(sq(f).align).toEqual({ from: f.state.clock.tick, until: f.state.clock.tick + swing(f) });
      expect(sq(f).next).toBe(f.state.clock.tick + every(f));
      const from = f.state.clock.tick;
      until(f, () => sq(f).align === null, 'the rings stand in line');
      expect(f.state.clock.tick).toBe(from + swing(f));
    }
  });

  it('the rings swing before any square stands, and turn nothing then', () => {
    const f = hierarch();
    stand(f, outside(f, W));
    S.begin!(f.state, f.ctx, f.fight, f.body);
    for (let i = 0; i < every(f) + swing(f) + 1; i++) {
      f.state.clock.tick += 1;
      S.tick!(f.state, f.ctx, f.fight, f.body);
    }
    expect(sq(f).formed).toBe(false);
    expect(sq(f).turns).toBe(0);
    expect(sq(f).reform).toBe(0);
    expect(sq(f).align).toBeNull();
  });

  it('when the rings stand in line the square turns a quarter turn, its open side away from the knight again, and re-forms in hierarch.reform_s', () => {
    const f = formed(hierarch(), W);
    expect(sq(f).open).toBe(E);
    stand(f, outside(f, N));
    chime(f);
    expect(sq(f).open).toBe(SOUTH);
    expect(sq(f).turns).toBe(1);
    expect(sq(f).reform).toBe(f.state.clock.tick + f.ctx.ticks(n(f, 'hierarch.reform_s')));
    // The posts are the turned square's on that tick: none on the new open side.
    for (const p of sq(f).posts) expect(p.y - f.body.pos.y).toBeLessThan(half(f) - NEAR);
  });

  it('a half turn when the knight has ridden right round', () => {
    const f = formed(hierarch(), W);
    stand(f, outside(f, E));
    chime(f);
    expect(sq(f).open).toBe(W);
    expect(sq(f).turns).toBe(1);
  });

  it('no turn when its open side is away from the knight still', () => {
    const f = formed(hierarch(), W);
    chime(f);
    expect(sq(f).open).toBe(E);
    expect(sq(f).turns).toBe(0);
    expect(sq(f).reform).toBe(0);
  });

  it('the open side is chosen against where the knight is when the rings stand in line, not where he was when they began', () => {
    const f = formed(hierarch(), W);
    stand(f, outside(f, N));
    until(f, () => sq(f).align !== null, 'the rings begin to swing');
    stand(f, outside(f, SOUTH));
    until(f, () => sq(f).align === null, 'the rings stand in line');
    expect(sq(f).open).toBe(N);
  });

  it('a knight on the square\'s diagonal: the side open now before another, then the first round the compass from north', () => {
    // Away from a knight to the north-west lie the east side and the south side alike.
    const f = formed(hierarch(), W);
    stand(f, by(f, N, half(f), -half(f) - half(f)));
    chime(f);
    expect(sq(f).open).toBe(E);
    expect(sq(f).turns).toBe(0);
    const g = formed(hierarch(), SOUTH);
    expect(sq(g).open).toBe(N);
    stand(g, by(g, N, half(g), -half(g) - half(g)));
    chime(g);
    expect(sq(g).open).toBe(E);
    // Its south side open: it stays, though the east side comes before it round the compass.
    const h = formed(hierarch(), N);
    expect(sq(h).open).toBe(SOUTH);
    stand(h, by(h, N, half(h), -half(h) - half(h)));
    chime(h);
    expect(sq(h).open).toBe(SOUTH);
    expect(sq(h).turns).toBe(0);
  });

  named('hierarch.align_s', 'the plan\'s own number stands by its name: the rings swing for hierarch.align_s', () => {
    const f = hierarch(false, real);
    until(f, () => sq(f).align !== null, 'the rings begin to swing');
    expect(sq(f).align!.until - sq(f).align!.from).toBe(f.ctx.ticks(real.number('hierarch.align_s' as never)));
  });

  named('hierarch.reform_s', 'the plan\'s own number stands by its name: the square re-forms in hierarch.reform_s', () => {
    const f = formed(hierarch(false, real), W);
    stand(f, outside(f, N));
    chime(f);
    expect(sq(f).reform).toBe(f.state.clock.tick + f.ctx.ticks(real.number('hierarch.reform_s' as never)));
  });

  named('hierarch.post_clear_L', 'the plan\'s own number stands by its name: a post within hierarch.post_clear_L of the knight is not clear', () => {
    const f = formed(hierarch(false, real), W);
    const clearL = real.number('hierarch.post_clear_L' as never);
    for (const p of sq(f).posts) expect(p.clear).toBe(far(p, f.state.rider.pos) > clearL);
    stand(f, sq(f).posts[0]!);
    tick(f);
    expect(sq(f).posts[0]!.clear).toBe(false);
  });

  if (unnamed('hierarch.align_s') || unnamed('hierarch.reform_s')) {
    it('while the data holds no hierarch.align_s or no hierarch.reform_s the rings never swing and the square never turns', () => {
      const f = formed(hierarch(false, real), W);
      stand(f, outside(f, E));
      until(f, () => {
        expect(sq(f).align).toBeNull();
        expect(sq(f).open).toBe(E);
        return f.state.clock.tick > every(f) * 3;
      }, 'three times the rings\' clock');
      expect(sq(f).turns).toBe(0);
    });
  }
  if (unnamed('hierarch.post_clear_L')) {
    it('while the data holds no hierarch.post_clear_L every post is clear, the knight on it or not', () => {
      const f = formed(hierarch(false, real), W);
      stand(f, sq(f).posts[0]!);
      tick(f);
      for (const p of sq(f).posts) expect(p.clear).toBe(true);
    });
  }
});

describe('Break the Square, Happens (LA8 l.171): the square is broken', () => {
  it('the knight comes in through the open side to within hierarch.inside_L: the Hierarch stands open for hierarch.broken_open_s and the posts are given up', () => {
    const f = formed(hierarch(), W);
    const p = plain();
    stand(p, outside(p, W));
    until(p, () => own(p).guards.length > 0, 'the guards step out');
    comeIn(f, E, half(f) - NEAR);
    comeIn(p, E, half(p) - NEAR);
    // In, by the open side's end: farther than hierarch.inside_L yet.
    expect(far(f.state.rider.pos, f.body.pos)).toBeGreaterThan(n(f, 'hierarch.inside_L'));
    expect(sq(f)).toMatchObject({ formed: true, within: true, through: true });
    expect(f.fight.open).toBe(false);
    rideIn(f, n(f, 'hierarch.inside_L') + NEAR);
    expect(sq(f).formed).toBe(true);
    expect(f.fight.open).toBe(false);
    rideIn(f, n(f, 'hierarch.inside_L'));
    expect(sq(f)).toMatchObject({ formed: false, posts: [], within: false, through: false, owed: false, broke: own(f).loop });
    expect(own(f).phase).toBe('beat');
    expect(f.fight.open).toBe(true);
    expect(until(f, () => !f.fight.open, 'the stand ends')).toBe(openTicks(f));
    // The role with no signature stands open at no such ride.
    rideIn(p, n(p, 'hierarch.inside_L'));
    expect(p.fight.open).toBe(false);
    expect(own(p).phase).not.toBe('beat');
  });

  it('through the open side\'s middle he is within hierarch.inside_L when the two lengths are one: broken on the stride that crosses the line', () => {
    const f = formed(hierarch(), W);
    comeIn(f, E);
    expect(far(f.state.rider.pos, f.body.pos) <= n(f, 'hierarch.inside_L')).toBe(half(f) - stride(f) / 2 <= n(f, 'hierarch.inside_L'));
    rideIn(f, n(f, 'hierarch.inside_L'));
    expect(sq(f).formed).toBe(false);
    expect(f.fight.open).toBe(true);
  });

  it.each([[N, 'north'], [SOUTH, 'south'], [W, 'the front']] as const)('in by another side (%s: %s) breaks nothing, however near he comes', (side, _name) => {
    const f = formed(hierarch(), W);
    comeIn(f, side);
    expect(sq(f)).toMatchObject({ formed: true, within: true, through: false });
    rideIn(f, n(f, 'hierarch.inside_L') / 2);
    tick(f);
    expect(sq(f).formed).toBe(true);
    expect(sq(f).broke).toBe(-1);
    expect(f.fight.open).toBe(false);
  });

  it('past the end of the open side\'s line is not through it: a stride over that line beyond the corner breaks nothing', () => {
    const f = formed(hierarch(), W);
    // Over the east side's line, north of its north end: he is not in the square.
    stand(f, by(f, E, stride(f) / 2, -half(f) - stride(f)));
    tick(f);
    rideTo(f, by(f, E, -stride(f) / 2, -half(f) - stride(f)));
    tick(f);
    expect(sq(f).within).toBe(false);
    // Then south over the north side's line, into the square.
    rideTo(f, by(f, E, -stride(f) / 2, -half(f) + stride(f)));
    tick(f);
    expect(sq(f)).toMatchObject({ within: true, through: false });
    rideIn(f, n(f, 'hierarch.inside_L') / 2);
    expect(sq(f).formed).toBe(true);
    expect(f.fight.open).toBe(false);
  });

  it('one stride over the open side\'s line beyond its end and on into the square by the corner is in by the other side', () => {
    const f = formed(hierarch(), W);
    const s = stride(f) / 5;
    stand(f, by(f, E, s, -half(f) - s - s));
    tick(f);
    rideTo(f, by(f, E, -s - s, -half(f) + s));
    tick(f);
    expect(sq(f)).toMatchObject({ within: true, through: false });
    rideIn(f, n(f, 'hierarch.inside_L') / 2);
    expect(sq(f).formed).toBe(true);
    // The same stride mirrored, over the line between its ends, is through it.
    const g = formed(hierarch(), W);
    stand(g, by(g, E, s, -half(g) + s + s));
    tick(g);
    rideTo(g, by(g, E, -s - s, -half(g) + s + s + s));
    tick(g);
    expect(sq(g)).toMatchObject({ within: true, through: true });
  });

  it('exactly hierarch.inside_L from the Hierarch\'s middle is within it', () => {
    const f = formed(hierarch(), W);
    stand(f, by(f, E, stride(f) / 2));
    tick(f);
    const edge = by(f, E, n(f, 'hierarch.inside_L') - half(f));
    for (const go = turns(f); go() && far(f.state.rider.pos, edge) > stride(f); ) {
      const p = f.state.rider.pos;
      rideTo(f, { x: p.x - OUT[E]!.x * stride(f), y: p.y - OUT[E]!.y * stride(f) });
      tick(f);
      expect(sq(f).formed).toBe(true);
    }
    rideTo(f, edge);
    tick(f);
    expect(far(edge, f.body.pos)).toBe(n(f, 'hierarch.inside_L'));
    expect(sq(f).formed).toBe(false);
    expect(f.fight.open).toBe(true);
  });

  it('a knight the square forms round has not come in through it; out and in again by the open side, he has', () => {
    const f = hierarch();
    stand(f, by(f, E, -half(f) / 2));
    until(f, () => sq(f).formed, 'the square forms');
    expect(sq(f)).toMatchObject({ within: true, through: false });
    tick(f);
    expect(sq(f).formed).toBe(true);
    expect(f.fight.open).toBe(false);
    const open = sq(f).open;
    stand(f, by(f, open, stride(f)));
    tick(f);
    expect(sq(f).within).toBe(false);
    comeIn(f, open);
    rideIn(f, n(f, 'hierarch.inside_L'));
    expect(sq(f).formed).toBe(false);
    expect(f.fight.open).toBe(true);
  });

  it('he who came in through the open side and rode out again has to come in again', () => {
    const f = formed(hierarch(), W);
    comeIn(f, E, half(f) - NEAR);
    expect(sq(f).through).toBe(true);
    rideTo(f, by(f, E, stride(f) / 2, half(f) - NEAR));
    tick(f);
    expect(sq(f)).toMatchObject({ within: false, through: false });
    comeIn(f, N);
    rideIn(f, n(f, 'hierarch.inside_L') / 2);
    expect(sq(f).formed).toBe(true);
  });

  it('once per loop: a square formed again in the same loop is not broken a second time; in the next loop it is', () => {
    const f = formed(hierarch(), W);
    comeIn(f, E);
    rideIn(f, n(f, 'hierarch.inside_L'));
    expect(sq(f).broke).toBe(0);
    const loop = own(f).loop;
    until(f, () => !f.fight.open, 'the stand ends');
    // The guards fall, the knight rides far off, and the loop's next call forms the square again.
    slay(f);
    stand(f, outside(f, W));
    until(f, () => sq(f).formed, 'the square forms again');
    expect(own(f).loop).toBe(loop);
    comeIn(f, sq(f).open);
    rideIn(f, n(f, 'hierarch.inside_L') / 2);
    tick(f);
    expect(sq(f)).toMatchObject({ formed: true, through: true, owed: false, broke: loop });
    expect(f.fight.open).toBe(false);
    // He stays inside: on the first tick of the next loop that the role can be staggered in, it is broken.
    stand(f, f.state.rider.pos);
    until(f, () => own(f).loop > loop, 'the next loop');
    until(f, () => !sq(f).formed, 'the square is broken in the next loop');
    expect(sq(f).broke).toBe(own(f).loop);
  });

  it('a Mace Reave whose tell is already running finishes as marked: the square is broken at once, the Reave strikes, and the stand comes after its strike', () => {
    const f = formed(hierarch(), W);
    // Near the Hierarch by its open side, outside the square, when the Reave is chosen: he keeps by that
    // side as the Hierarch backs away from him in its rest (ENEMIES-bosses.md l.477).
    until(f, () => {
      stand(f, by(f, E, stride(f)));
      return own(f).phase === 'tell' && own(f).attack === 'reave';
    }, 'a Mace Reave is told');
    tick(f);
    const marks = structuredClone(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase === 'tell'));
    expect(marks.length).toBeGreaterThan(0);
    comeIn(f, E);
    rideIn(f, n(f, 'hierarch.inside_L'));
    expect(own(f).phase).toBe('tell');
    expect(sq(f)).toMatchObject({ formed: false, owed: true });
    expect(f.fight.open).toBe(false);
    until(f, () => {
      if (own(f).phase === 'tell') {
        expect(f.fight.open).toBe(false);
        expect(sq(f).owed).toBe(true);
      }
      return own(f).phase !== 'tell';
    }, 'the Reave\'s tell ends');
    // It strikes as it was marked.
    expect(own(f).phase).toBe('strike');
    for (const m of marks) expect(f.state.hazards.find((h) => h.id === m.id)).toMatchObject({ phase: 'live', shape: m.shape });
    until(f, () => own(f).phase !== 'strike', 'the Reave\'s strike ends');
    tick(f);
    expect(own(f).phase).toBe('beat');
    expect(sq(f).owed).toBe(false);
    expect(f.fight.open).toBe(true);
  });

  it('broken in a Rallying Roar\'s tell: the stand comes at once and the roar\'s wind-up is cut', () => {
    const f = formed(hierarch(), W);
    stand(f, by(f, E, stride(f), half(f)));
    until(f, () => own(f).phase === 'tell' && own(f).attack === 'roar', 'a Rallying Roar is told');
    tick(f);
    comeIn(f, E);
    rideIn(f, n(f, 'hierarch.inside_L'));
    expect(sq(f)).toMatchObject({ formed: false, owed: false });
    expect(own(f).phase).toBe('beat');
    expect(f.fight.open).toBe(true);
  });

  it('broken in the loop\'s own opening, where the role is staggered by nothing: the stand is owed and comes when the opening is over', () => {
    const f = formed(hierarch(), W);
    stand(f, by(f, E, stride(f), half(f)));
    until(f, () => own(f).phase === 'opening', 'the loop\'s opening');
    tick(f);
    const loop = own(f).loop;
    comeIn(f, sq(f).open);
    rideIn(f, n(f, 'hierarch.inside_L'));
    expect(own(f).phase).toBe('opening');
    expect(sq(f)).toMatchObject({ formed: false, owed: true, broke: loop });
    until(f, () => own(f).phase !== 'opening', 'the opening ends');
    until(f, () => !sq(f).owed, 'the stand comes');
    expect(own(f).phase).toBe('beat');
    expect(f.fight.open).toBe(true);
  });

  it('the breaking is the role\'s to act on: the seam answers once with hierarch.broken_open_s and nothing else', () => {
    const f = formed(hierarch(), W);
    expect(S.staggers!(f.state, f.ctx, f.fight, f.body)).toBeNull();
    sq(f).owed = true;
    expect(S.staggers!(f.state, f.ctx, f.fight, f.body)).toEqual({ openS: n(f, 'hierarch.broken_open_s') });
    expect(S.staggers!(f.state, f.ctx, f.fight, f.body)).toBeNull();
  });
});

describe('Break the Square, Can do (LA8 l.172): a door that only moves on the chime', () => {
  it('right after an alignment he rides round to the open side and gets in before the next one: the Hierarch stands open', () => {
    const f = formed(hierarch(), W);
    stand(f, outside(f, N));
    chime(f);
    const open = sq(f).open;
    expect(open).toBe(SOUTH);
    const at = f.state.clock.tick;
    // Round to the open side, out of the square.
    stand(f, outside(f, open));
    until(f, () => own(f).phase === 'rest' || own(f).phase === 'recovery', 'a tick the role can be staggered in');
    comeIn(f, open);
    rideIn(f, n(f, 'hierarch.inside_L'));
    expect(f.state.clock.tick).toBeLessThan(at + every(f) - swing(f));
    expect(sq(f).formed).toBe(false);
    until(f, () => f.fight.open, 'the Hierarch stands open');
    expect(sq(f).turns).toBe(1);
  });

  it('he who waits by the open side until the next chime finds the door turned away from him', () => {
    const f = formed(hierarch(), W);
    stand(f, outside(f, E));
    chime(f);
    expect(sq(f).open).toBe(W);
    stand(f, outside(f, W));
    chime(f);
    expect(sq(f).open).toBe(E);
    expect(sq(f).turns).toBe(2);
  });
});

describe('Break the Square, Never (LA8 l.173)', () => {
  it('the square never turns between alignments, wherever the knight rides', () => {
    const f = formed(hierarch(), W);
    let open = sq(f).open;
    let turns = 0;
    let seen = 0;
    until(f, () => {
      // Round the square, by one of the three sides that are not its open one: another every few ticks.
      stand(f, outside(f, (sq(f).open + 1 + (Math.floor(f.state.clock.tick / ROUND) % 3)) % 4));
      const was = sq(f).align;
      const tickNow = f.state.clock.tick;
      if (sq(f).open !== open) {
        // The tick before, the rings were swinging and stood in line on this one.
        expect(seen).toBe(tickNow);
        open = sq(f).open;
        turns += 1;
      }
      if (was !== null) seen = was.until;
      return sq(f).turns >= 3;
    }, 'three turns');
    expect(turns).toBe(3);
  });

  it('the open side is never inside a live mark when the square re-forms: it keeps the side it has at that chime', () => {
    const f = formed(hierarch(), W);
    stand(f, outside(f, N));
    const mark = liveMark(f, by(f, SOUTH, 0));
    chime(f);
    expect(sq(f).open).toBe(E);
    expect(sq(f).turns).toBe(0);
    expect(sq(f).reform).toBe(0);
    // The mark is over: at the next chime it turns.
    mark.phase = 'spent';
    chime(f);
    expect(sq(f).open).toBe(SOUTH);
  });

  it.each([[-1, 'one end'], [1, 'the other end']] as const)('a live mark on %s of the side (%s) holds the square as well', (end, _name) => {
    const f = formed(hierarch(), W);
    stand(f, outside(f, N));
    liveMark(f, by(f, SOUTH, 0, end * half(f)));
    chime(f);
    expect(sq(f).open).toBe(E);
  });

  it('a mark still in its tell, and a live mark that lies on no part of the side, hold nothing', () => {
    const f = formed(hierarch(), W);
    stand(f, outside(f, N));
    liveMark(f, by(f, SOUTH, 0), 'tell');
    liveMark(f, by(f, SOUTH, half(f)));
    liveMark(f, by(f, W, 0));
    chime(f);
    expect(sq(f).open).toBe(SOUTH);
  });

  it('a square that forms takes the side most away from the knight that lies in no live mark', () => {
    const f = hierarch();
    stand(f, outside(f, W));
    liveMark(f, by(f, E, 0));
    until(f, () => sq(f).formed, 'the square forms');
    expect(sq(f).open).not.toBe(E);
    expect(sq(f).open).not.toBe(W);
  });

  // The box (contract 3, H1): a hazard's shape takes it in the contract's next cut. Until then it is put
  // on the test's mark through the wider type, which is the type the square's reader takes. The multiples
  // of NEAR are the test's own places about the side's middle: a place just past a half length or a half
  // width, and well inside the whole of it. No number of the game.
  const asMark = (box: ReturnType<typeof shapeBox>): Hazard['shape'] => box as unknown as Hazard['shape'];
  it.each([
    ['along the side', (m: P) => shapeBox(m.x - NEAR, m.y, m.x + NEAR, m.y, NEAR), true],
    ['across the side', (m: P) => shapeBox(m.x, m.y - NEAR - NEAR, m.x, m.y + NEAR + NEAR, NEAR), true],
    ['turned an eighth, its near half over the place', (m: P) => shapeBox(m.x - NEAR / 2, m.y - NEAR / 2, m.x + NEAR + NEAR, m.y + NEAR + NEAR, NEAR), true],
    ['turned an eighth, the place past its width', (m: P) => shapeBox(m.x - 4 * NEAR, m.y, m.x, m.y + 4 * NEAR, NEAR), false],
    ['long beside the side, the place past its width', (m: P) => shapeBox(m.x - 4 * NEAR, m.y + 1.5 * NEAR, m.x + 4 * NEAR, m.y + 1.5 * NEAR, NEAR), false],
    ['long across beside the place, the place past its width', (m: P) => shapeBox(m.x + 3 * NEAR, m.y - 4 * NEAR, m.x + 3 * NEAR, m.y + 4 * NEAR, NEAR), false],
    ['wide and short, the place past its length', (m: P) => shapeBox(m.x + NEAR / 2, m.y, m.x + 2.5 * NEAR, m.y, 4 * NEAR), false],
    ['of no length, on the place', (m: P) => shapeBox(m.x, m.y, m.x, m.y, NEAR), true],
    ['of no length, beside the place within its width', (m: P) => shapeBox(m.x + NEAR / 2, m.y, m.x + NEAR / 2, m.y, NEAR), false],
  ] as const)('a live box %s is a live mark where it holds a place of the side, and nowhere else', (_name, box, holds) => {
    const f = formed(hierarch(), W);
    stand(f, outside(f, N));
    const mid = by(f, SOUTH, 0);
    expect(half(f)).toBeGreaterThan(8 * NEAR);
    liveMark(f, mid).shape = asMark(box(mid));
    chime(f);
    expect(sq(f).open).toBe(holds ? E : SOUTH);
  });

  it.each([['capsule'], ['sector'], ['ring']] as const)('a live %s over the side is a live mark too', (kind) => {
    const f = formed(hierarch(), W);
    stand(f, outside(f, N));
    const mid = by(f, SOUTH, 0);
    const c = f.body.pos;
    const h = liveMark(f, mid);
    if (kind === 'capsule') h.shape = { kind, x0: mid.x, y0: mid.y + half(f), x1: mid.x, y1: mid.y + NEAR + NEAR, r: NEAR + NEAR + NEAR };
    if (kind === 'sector') h.shape = { kind, x: c.x, y: c.y, rInner: half(f) - NEAR, rOuter: half(f) + NEAR, dir: Math.atan2(mid.y - c.y, mid.x - c.x), halfAngle: NEAR };
    if (kind === 'ring') h.shape = { kind, x: c.x, y: c.y, rInner: half(f) - NEAR, rOuter: half(f) + NEAR };
    chime(f);
    expect(sq(f).open).toBe(E);
    // The same shape turned or drawn off the side holds nothing.
    const g = formed(hierarch(), W);
    stand(g, outside(g, N));
    const k = liveMark(g, mid);
    if (kind === 'capsule') k.shape = { kind, x0: mid.x, y0: mid.y + half(g), x1: mid.x, y1: mid.y + half(g) / 2, r: NEAR };
    if (kind === 'sector') k.shape = { kind, x: c.x, y: c.y, rInner: half(g) - NEAR, rOuter: half(g) + NEAR, dir: Math.atan2(mid.x - c.x, mid.y - c.y) + Math.PI / 4, halfAngle: NEAR };
    if (kind === 'ring') k.shape = { kind, x: c.x, y: c.y, rInner: half(g) / 2, rOuter: half(g) - NEAR };
    chime(g);
    expect(sq(g).open).toBe(SOUTH);
  });

  // Contract 3C (src/sim/contract/types.ts, HoledShape: "a place wholly inside the hole is not touched"): a
  // hazard may come to carry a shape with a hole, and "does this place hurt" tests the hole. The side is read
  // at three places, points with no radius. Laid by a cast until Hazard.shape is a HazardShape. The widths
  // and lengths are the test's own hair (NEAR), as the boxes above: no number of the game.
  it.each([
    ['its hole beside the place', (m: P) => shapeBox(m.x + NEAR + NEAR, m.y, m.x + 3 * NEAR, m.y, NEAR / 2), true],
    ['its hole a hair short of the place', (m: P) => shapeBox(m.x + NEAR / 2, m.y, m.x + 3 * NEAR, m.y, NEAR), true],
    ['its hole long beside the place, the place past its width', (m: P) => shapeBox(m.x - 3 * NEAR, m.y + NEAR, m.x + 3 * NEAR, m.y + NEAR, NEAR / 2), true],
    ['its hole over the place', (m: P) => shapeBox(m.x - NEAR, m.y, m.x + NEAR, m.y, NEAR), false],
    ['its hole turned an eighth over the place', (m: P) => shapeBox(m.x - NEAR, m.y - NEAR, m.x + NEAR, m.y + NEAR, NEAR), false],
  ] as const)('a live mark with a hole, %s, is a live mark where a place of the side lies in it and not in its hole', (_name, hole, holds) => {
    const f = formed(hierarch(), W);
    stand(f, outside(f, N));
    const mid = by(f, SOUTH, 0);
    expect(half(f)).toBeGreaterThan(8 * NEAR);
    // The whole of it: a circle about the middle of the side, well short of the side's ends.
    const whole = { kind: 'circle', x: mid.x, y: mid.y, r: 4 * NEAR } as const;
    liveMark(f, mid).shape = shapeHoled(whole, hole(mid)) as unknown as Hazard['shape'];
    chime(f);
    expect(sq(f).open).toBe(holds ? E : SOUTH);
  }, HOLED_MS);

  it('a live ring whose inner edge lies beyond the whole side holds nothing', () => {
    const f = formed(hierarch(), W);
    stand(f, outside(f, N));
    const c = f.body.pos;
    // The side's ends are the farthest of it from the middle: the square's half diagonal.
    liveMark(f, c).shape = { kind: 'ring', x: c.x, y: c.y, rInner: half(f) * Math.SQRT2 + NEAR, rOuter: n(f, 'hierarch.square_L') };
    chime(f);
    expect(sq(f).open).toBe(SOUTH);
  });

  it('the square, its door and its clock are neutral: until it is broken the fight\'s marks, its open time and the role\'s whole bag are those of the same Warlord on the same place with no square, tick for tick (addendum 014, rules 5 and 7: the kit\'s Warlord hangs back and is its like no more)', () => {
    // The same signature with its square, its door and its clock left out: it finds the place and hands it to the role, and no more.
    const sign = breakTheSquare();
    const noSquare = (strong: boolean): F => centred(landFixture((frame) => warlord(frame, [{ ...sign, seams: { begin: S.begin!, place: S.place! } }]), LAND, 'Warlord', strong, DATA));
    for (const strong of [false, true]) {
      const f = hierarch(strong);
      const p = noSquare(strong);
      expect(sq(p).place).toEqual(sq(f).place);
      for (const go = turns(f); go() && own(f).loop < 2; ) {
        const at = outside(f, Math.floor(f.state.clock.tick / ROUND) % 4);
        stand(f, at);
        stand(p, at);
        tick(f);
        tick(p);
        expect(f.state.hazards).toEqual(p.state.hazards);
        expect(f.fight.open).toBe(p.fight.open);
        expect(own(f)).toEqual(own(p));
      }
      expect(sq(f).turns).toBeGreaterThan(0);
    }
  });

  it('nothing of it moves, slows or holds the knight (ENEMIES-bosses.md l.674; addenda 007, 008)', () => {
    const f = formed(hierarch(), W);
    const rider = structuredClone(f.state.rider);
    comeIn(f, E, half(f) - NEAR);
    const inside = structuredClone(f.state.rider);
    tick(f);
    expect(f.state.rider).toEqual(inside);
    expect(Object.keys(inside)).toEqual(Object.keys(rider));
    for (const [k, v] of Object.entries(inside)) if (k !== 'pos' && k !== 'prev') expect(v).toEqual((rider as unknown as Record<string, unknown>)[k]);
  });
});

// Addendum 014 (kit/addenda/014-the-hierarchs-standard.md), the rules of the signature's seat: 1 to 4, 8
// and 10. The fields of these tests are stages of the tests: solids and walls laid by hand about a ring, a
// length of the data standing in for a prop's size. The rule is proved, never a level's own field.

/** The square's half, the width rule 2 keeps, and a round prop's radius of the test (the knight's own: a stand-in). */
const clearL = (f: F) => n(f, 'way_out_clear_L');
const propR = (f: F) => n(f, 'rider_body_radius_L');
const ringOf = (f: F): BossRing => f.fight.ring!;
const solidsOfTest = (shapes: SolidShape[]): Solid[] => shapes.map((shape, id) => ({ id, class: 'small', shape }));
const fits = (f: F, c: P, shapes: SolidShape[] = [], bounds: Bounds | null = null, ring = ringOf(f)) => standardFits(f.ctx, ring, solidsOfTest(shapes), bounds, c);
const placeOn = (f: F, shapes: SolidShape[] = [], bounds: Bounds | null = null, ring = ringOf(f)) => standardPlace(f.ctx, ring, solidsOfTest(shapes), bounds);

/** The ring locks on a field (a stage of the test): its solids and its walls laid, and the fight begun on them. */
function lockedOn<T extends F>(f: T, shapes: SolidShape[], bounds: Bounds | null = null): T {
  f.state.field.solids = solidsOfTest(shapes);
  if (bounds !== null) f.state.field.bounds = bounds;
  f.fight.own = {};
  f.role.begin(f.state, f.ctx, f.fight, f.body);
  return f;
}

/** How many places a side of the looking net has: a count of the test, no number of the game. */
const LOOKS = 60;

/**
 * Rule 2 by looking, with no line of the signature's file: the square's ground is laid with a net of
 * places, its outline among them, and the least room is kept: of an outline place inside the ring's wall,
 * of any place from a solid's edge, of a side from a wall of the map, each less `way_out_clear_L`. Nought
 * or more passes. The net is coarse, so the least it finds is at most one mesh more than the true one.
 */
function roomByLooking(f: F, c: P, shapes: SolidShape[], bounds: Bounds | null, ring: BossRing): { room: number; mesh: number } {
  const h = half(f);
  const w = clearL(f);
  const mesh = (h + h) / LOOKS;
  let room = Infinity;
  for (let a = 0; a <= LOOKS; a++) {
    for (let b = 0; b <= LOOKS; b++) {
      const p = { x: c.x - h + a * mesh, y: c.y - h + b * mesh };
      if (a === 0 || b === 0 || a === LOOKS || b === LOOKS) room = Math.min(room, ring.r - far(p, ring) - w);
      for (const shape of shapes) room = Math.min(room, solidGap(shape, p.x, p.y) - w);
    }
  }
  if (bounds !== null) {
    if (bounds.x0 !== null) room = Math.min(room, c.x - h - bounds.x0 - w);
    if (bounds.x1 !== null) room = Math.min(room, bounds.x1 - (c.x + h) - w);
    if (bounds.y0 !== null) room = Math.min(room, c.y - h - bounds.y0 - w);
    if (bounds.y1 !== null) room = Math.min(room, bounds.y1 - (c.y + h) - w);
  }
  return { room, mesh };
}

describe('addendum 014, rule 2: the test of a place for the standard', () => {
  it('a bare ring: its middle passes', () => {
    const f = hierarch();
    expect(fits(f, ringOf(f))).toBe(true);
  });

  it('every point of the outline lies way_out_clear_L or more inside the ring\'s wall: a place whose corners keep that passes, one a hair farther out does not (along an axis and along a diagonal)', () => {
    const f = hierarch();
    const o = ringOf(f);
    const inner = o.r - clearL(f);
    // Along an axis the two corners toward the wall are the farthest; along a diagonal the one corner.
    const axis = Math.sqrt(inner * inner - half(f) * half(f)) - half(f);
    const diagonal = (inner - half(f) * Math.SQRT2) / Math.SQRT2;
    for (const out of OUT) {
      expect(fits(f, { x: o.x + out.x * (axis - NEAR), y: o.y + out.y * (axis - NEAR) })).toBe(true);
      expect(fits(f, { x: o.x + out.x * (axis + NEAR), y: o.y + out.y * (axis + NEAR) })).toBe(false);
    }
    for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
      expect(fits(f, { x: o.x + sx * (diagonal - NEAR), y: o.y + sy * (diagonal - NEAR) })).toBe(true);
      expect(fits(f, { x: o.x + sx * (diagonal + NEAR), y: o.y + sy * (diagonal + NEAR) })).toBe(false);
    }
    // The middle of a side alone inside the wall is not enough: here the side's middle keeps the width and its ends do not.
    const sideOnly = inner - half(f) - NEAR;
    expect(axis).toBeLessThan(sideOnly);
    expect(fits(f, { x: o.x + sideOnly, y: o.y })).toBe(false);
  });

  it('a ring too small for the square has no place at all, and the least ring that holds it has one: its middle', () => {
    const f = hierarch();
    const least = half(f) * Math.SQRT2 + clearL(f);
    expect(placeOn(f, [], null, { ...ringOf(f), r: least - NEAR })).toBeNull();
    expect(placeOn(f, [], null, { ...ringOf(f), r: least + NEAR })).toEqual({ x: ringOf(f).x, y: ringOf(f).y });
  });

  it('no solid has any part inside the square: a round prop at its middle, far from every side, fails it; a prop that only dips over a side fails it', () => {
    const f = hierarch();
    const o = ringOf(f);
    // Small enough that its edge is way_out_clear_L and more from the whole outline: it fails for being inside alone.
    const small = half(f) - clearL(f) - NEAR;
    expect(small).toBeGreaterThan(0);
    expect(fits(f, o, [solidCircle(o.x, o.y, small)])).toBe(false);
    expect(fits(f, o, [solidCircle(o.x + half(f) + propR(f) - NEAR, o.y, propR(f))])).toBe(false);
  });

  it('no solid stands nearer the outline than way_out_clear_L: a round prop by a side\'s middle, by a side\'s end and off a corner, each a hair too near and a hair clear', () => {
    const f = hierarch();
    const o = ringOf(f);
    const h = half(f);
    const gap = (hair: number) => clearL(f) + propR(f) + hair;
    for (const out of OUT) {
      const along = OUT[(OUT.indexOf(out) + 1) % 4]!;
      for (const k of [0, h - NEAR, NEAR - h]) {
        const at = (hair: number) => solidCircle(o.x + out.x * (h + gap(hair)) + along.x * k, o.y + out.y * (h + gap(hair)) + along.y * k, propR(f));
        expect(fits(f, o, [at(-NEAR)])).toBe(false);
        expect(fits(f, o, [at(NEAR)])).toBe(true);
      }
    }
    for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
      // Off a corner the width is measured from the corner itself, round it: nearer along each axis than by a side.
      const at = (hair: number) => solidCircle(o.x + sx * (h + gap(hair) / Math.SQRT2), o.y + sy * (h + gap(hair) / Math.SQRT2), propR(f));
      expect(fits(f, o, [at(-NEAR)])).toBe(false);
      expect(fits(f, o, [at(NEAR)])).toBe(true);
    }
  });

  it('a long solid: its spine through the square with both ends far outside fails it; alongside a side, end on to a side, and square to a corner\'s diagonal, each a hair too near and a hair clear', () => {
    const f = hierarch();
    const o = ringOf(f);
    const h = half(f);
    const side = n(f, 'hierarch.square_L');
    const deep = propR(f) + propR(f);
    const long = side + side + side;
    const spine = (long - deep) / 2;
    const gap = (hair: number) => clearL(f) + deep / 2 + hair;
    // Through the square, either way and aslant: no end of it is near, the spine itself lies in it.
    for (const angle of [0, Math.PI / 2, Math.PI / 4, Math.PI / 8]) {
      expect(spine).toBeGreaterThan(h * Math.SQRT2 + clearL(f) + deep);
      expect(fits(f, o, [solidCapsule(o.x, o.y, long, deep, angle)])).toBe(false);
      expect(fits(f, o, [solidCapsule(o.x + h - NEAR, o.y - h + NEAR, long, deep, angle)])).toBe(false);
    }
    // A thin one through the middle along an axis: every corner of the square is clear of it by more than the
    // width and both its ends are far outside, so it fails for lying in the square alone.
    const thin = (h - clearL(f)) / 2;
    expect(h - thin).toBeGreaterThan(clearL(f));
    for (const angle of [0, Math.PI / 2]) expect(fits(f, o, [solidCapsule(o.x, o.y, long, thin + thin, angle)])).toBe(false);
    // Alongside the east side: its whole length runs by the side.
    expect(fits(f, o, [solidCapsule(o.x + h + gap(-NEAR), o.y, long, deep, Math.PI / 2)])).toBe(false);
    expect(fits(f, o, [solidCapsule(o.x + h + gap(NEAR), o.y, long, deep, Math.PI / 2)])).toBe(true);
    // End on to the east side's middle: its near end is the nearest of it, and no corner of the square is.
    expect(fits(f, o, [solidCapsule(o.x + h + gap(-NEAR) + spine, o.y, long, deep, 0)])).toBe(false);
    expect(fits(f, o, [solidCapsule(o.x + h + gap(NEAR) + spine, o.y, long, deep, 0)])).toBe(true);
    // Square to the diagonal off the south-east corner: the corner is the nearest of the square, the spine's middle of the solid.
    const off = (hair: number) => gap(hair) / Math.SQRT2;
    expect(fits(f, o, [solidCapsule(o.x + h + off(-NEAR), o.y + h + off(-NEAR), long, deep, -Math.PI / 4)])).toBe(false);
    expect(fits(f, o, [solidCapsule(o.x + h + off(NEAR), o.y + h + off(NEAR), long, deep, -Math.PI / 4)])).toBe(true);
  });

  it('a wall of the map is a solid: each of the four a hair too near a side fails the place, and a hair clear passes it', () => {
    const f = hierarch();
    const o = ringOf(f);
    const none: Bounds = { x0: null, y0: null, x1: null, y1: null };
    const at = (hair: number) => half(f) + clearL(f) + hair;
    expect(fits(f, o, [], none)).toBe(true);
    for (const hair of [-NEAR, NEAR]) {
      expect(fits(f, o, [], { ...none, x0: o.x - at(hair) })).toBe(hair > 0);
      expect(fits(f, o, [], { ...none, x1: o.x + at(hair) })).toBe(hair > 0);
      expect(fits(f, o, [], { ...none, y0: o.y - at(hair) })).toBe(hair > 0);
      expect(fits(f, o, [], { ...none, y1: o.y + at(hair) })).toBe(hair > 0);
    }
  });

  it('the guards\' bodies are not counted: a ring locked with a body standing on its middle has its place there', () => {
    const f = hierarch();
    const o = ringOf(f);
    expect(far(f.body.pos, o)).toBe(0);
    lockedOn(f, []);
    expect(sq(f).place).toEqual({ x: o.x, y: o.y });
    formed(f, W);
    expect(guards(f).length).toBeGreaterThan(0);
    for (const g of guards(f)) g.pos = { x: o.x, y: o.y };
    expect(fits(f, o, f.state.field.solids!.map((s) => s.shape))).toBe(true);
  });

  it('the same answer as looking at the ground: round props and long solids at every turn, stood on a net of places about a square off the ring\'s middle, each judged by a net of looks', () => {
    const f = hierarch();
    const o = ringOf(f);
    const h = half(f);
    const c = { x: o.x + propR(f), y: o.y - propR(f) / 2 };
    const deep = propR(f) + propR(f);
    const long = n(f, 'hierarch.square_L');
    const seen = { pass: 0, fail: 0, near: 0 };
    const reach = h + clearL(f) + long;
    const mesh = reach / 8;
    const kinds: ((x: number, y: number) => SolidShape)[] = [(x, y) => solidCircle(x, y, propR(f))];
    for (let turn = 0; turn < 8; turn++) kinds.push((x, y) => solidCapsule(x, y, long, deep, (turn * Math.PI) / 8));
    for (const kind of kinds) {
      for (let a = -8; a <= 8; a++) {
        for (let b = -8; b <= 8; b++) {
          const shape = kind(c.x + a * mesh + NEAR, c.y + b * mesh - NEAR);
          const looked = roomByLooking(f, c, [shape], null, o);
          if (looked.room < 0) {
            expect(fits(f, c, [shape])).toBe(false);
            seen.fail += 1;
          } else if (looked.room > looked.mesh) {
            expect(fits(f, c, [shape])).toBe(true);
            seen.pass += 1;
          } else seen.near += 1;
        }
      }
    }
    // The sweep judged both ways many times over, and left only the few within a mesh of the limit unjudged.
    expect(seen.fail).toBeGreaterThan(kinds.length * 8);
    expect(seen.pass).toBeGreaterThan(kinds.length * 8);
    expect(seen.near).toBeLessThan((seen.fail + seen.pass) / 8);
  });
});

describe('addendum 014, rule 1: the standard\'s one place, found when the ring locks', () => {
  it('the ring\'s middle where it passes: a bare ring, and a ring whose props all stand clear of the square there', () => {
    const f = hierarch();
    const o = ringOf(f);
    expect(sq(f).place).toEqual({ x: o.x, y: o.y });
    const clear = half(f) + clearL(f) + propR(f) + NEAR;
    lockedOn(f, OUT.map((out) => solidCircle(o.x + out.x * clear, o.y + out.y * clear, propR(f))));
    expect(sq(f).place).toEqual({ x: o.x, y: o.y });
  });

  it('the step of the search is the Hierarch\'s own stride of a tick at Slow, read from the data', () => {
    const f = hierarch();
    expect(standardStep(f.ctx)).toBe((n(f, 'speed_slow') * n(f, 'knight_ride_speed_L_s')) / f.ctx.ticks(1));
    expect(standardStep(f.ctx)).toBeCloseTo(f.kit.walkLs / f.ctx.ticks(1), 12);
  });

  it('where the middle fails, the place nearest it that passes: a prop on the middle, the place lies the least whole steps off that clear it, and no place of the net nearer passes', () => {
    const f = hierarch();
    const o = ringOf(f);
    const step = standardStep(f.ctx);
    const prop = [solidCircle(o.x, o.y, propR(f))];
    expect(fits(f, o, prop)).toBe(false);
    lockedOn(f, prop);
    const place = sq(f).place!;
    expect(fits(f, place, prop)).toBe(true);
    // The least way off along an axis that clears it, in whole steps; a place off the axes must go farther.
    const steps = Math.ceil((half(f) + propR(f) + clearL(f)) / step);
    expect(far(place, o)).toBeCloseTo(steps * step, 9);
    // On the net: whole steps off the middle each way.
    const i = Math.round((place.x - o.x) / step);
    const j = Math.round((place.y - o.y) / step);
    expect(place.x).toBeCloseTo(o.x + i * step, 12);
    expect(place.y).toBeCloseTo(o.y + j * step, 12);
    for (let a = -steps; a <= steps; a++) {
      for (let b = -steps; b <= steps; b++) {
        if (a * a + b * b < i * i + j * j) expect(fits(f, { x: o.x + a * step, y: o.y + b * step }, prop)).toBe(false);
      }
    }
  });

  it('of places as far: the more northern; and with the north and the south shut by the map\'s walls, the more western', () => {
    const f = hierarch();
    const o = ringOf(f);
    const step = standardStep(f.ctx);
    const prop = [solidCircle(o.x, o.y, propR(f))];
    const steps = Math.ceil((half(f) + propR(f) + clearL(f)) / step);
    // All four ways along the axes pass and are as far.
    for (const out of OUT) expect(fits(f, { x: o.x + out.x * steps * step, y: o.y + out.y * steps * step }, prop)).toBe(true);
    const north = placeOn(f, prop)!;
    expect(north.x).toBe(o.x);
    expect(north.y).toBeCloseTo(o.y - steps * step, 12);
    // Walls of the map to the north and the south, a hair clear of the middle's own square: only the row through the middle is left.
    const walls: Bounds = { x0: null, x1: null, y0: o.y - half(f) - clearL(f) - NEAR, y1: o.y + half(f) + clearL(f) + NEAR };
    expect(NEAR).toBeLessThan(step);
    const west = placeOn(f, prop, walls)!;
    expect(west.y).toBe(o.y);
    expect(west.x).toBeCloseTo(o.x - steps * step, 12);
  });

  it('nearest first, whatever the order the net is laid in: on fields of walls and of props the place is the one a look at every place of the net gives (the nearest that passes; of two as far the more northern, of those the more western)', () => {
    const f = hierarch();
    const o = ringOf(f);
    const step = standardStep(f.ctx);
    const most = Math.floor(o.r / step);
    /** The whole net looked at, row by row: the place the PICK names, by whole steps. */
    const look = (shapes: SolidShape[], walls: Bounds | null): { i: number; j: number } | null => {
      let best: { i: number; j: number; far: number } | null = null;
      for (let j = -most; j <= most; j++) {
        for (let i = -most; i <= most; i++) {
          const far2 = i * i + j * j;
          // Rows run north to south and a row west to east: of two as far the first met is the PICK's.
          if (best !== null && far2 >= best.far) continue;
          if (fits(f, { x: o.x + i * step, y: o.y + j * step }, shapes, walls)) best = { i, j, far: far2 };
        }
      }
      return best;
    };
    const none: Bounds = { x0: null, y0: null, x1: null, y1: null };
    const side = half(f) + clearL(f);
    // How many steps a wall shuts: counts of the test, chosen so that a farther place lies north of the nearest in the same ring of the net.
    const [east, north] = [4, 1];
    const fields: { shapes: SolidShape[]; walls: Bounds | null }[] = [
      // A wall to the west and one to the south: the place must lie `east` steps east or more and `north` steps north or more.
      { shapes: [], walls: { ...none, x0: o.x + (east - 1 / 2) * step - side, y1: o.y - (north - 1 / 2) * step + side } },
      // The same turned: a wall to the east and one to the north.
      { shapes: [], walls: { ...none, x1: o.x - (east - 1 / 2) * step + side, y0: o.y + (north - 1 / 2) * step - side } },
      // A wall to the north and one to the west, the long way south.
      { shapes: [], walls: { ...none, y0: o.y + (east - 1 / 2) * step - side, x0: o.x + (north - 1 / 2) * step - side } },
      // Props off the middle, none on it: the ground that passes is no simple shape.
      { shapes: [solidCircle(o.x + step, o.y - half(f), propR(f)), solidCircle(o.x - half(f), o.y + half(f) + step, propR(f) + propR(f))], walls: null },
      { shapes: [solidCircle(o.x - step - step, o.y + step, propR(f)), { kind: 'capsule', x: o.x + half(f), y: o.y - half(f), hx: half(f), hy: step, r: propR(f) }], walls: null },
    ];
    for (const { shapes, walls } of fields) {
      expect(fits(f, o, shapes, walls)).toBe(false);
      const seen = look(shapes, walls)!;
      expect(seen).not.toBeNull();
      const place = placeOn(f, shapes, walls)!;
      expect(place.x).toBeCloseTo(o.x + seen.i * step, 9);
      expect(place.y).toBeCloseTo(o.y + seen.j * step, 9);
    }
    // The first field is the one that tells the order within a ring of the net: its nearest place, and a farther one north of it no farther than the next whole step.
    const first = look([], fields[0]!.walls)!;
    expect(first).toMatchObject({ i: east, j: -north });
    expect(fits(f, { x: o.x + east * step, y: o.y - (north + 1) * step }, [], fields[0]!.walls)).toBe(true);
    expect(east * east + (north + 1) * (north + 1)).toBeLessThanOrEqual(Math.ceil(Math.hypot(east, north)) ** 2);
  });

  it('the search reaches as far as a square can stand: a wall of the map that leaves only the last place of the net along an axis, and that place is found; a step less ground, and none is', () => {
    const f = hierarch();
    const o = ringOf(f);
    const step = standardStep(f.ctx);
    const inner = o.r - clearL(f);
    // The farthest a square can stand from the ring's middle: straight out along an axis, its two outer corners at the width from the wall.
    const axis = Math.sqrt(inner * inner - half(f) * half(f)) - half(f);
    const last = Math.floor(axis / step);
    expect(last).toBeGreaterThan(1);
    for (const out of OUT) {
      // A wall behind the square, the width and a hair less than a step short of the last place: only the last column of the net is left.
      const back = last * step - half(f) - clearL(f) - NEAR;
      const none: Bounds = { x0: null, y0: null, x1: null, y1: null };
      const wall = (at: number): Bounds => (out.x > 0 ? { ...none, x0: o.x + at } : out.x < 0 ? { ...none, x1: o.x - at } : out.y > 0 ? { ...none, y0: o.y + at } : { ...none, y1: o.y - at });
      const place = placeOn(f, [], wall(back))!;
      expect(place).not.toBeNull();
      expect(place.x).toBeCloseTo(o.x + out.x * last * step, 9);
      expect(place.y).toBeCloseTo(o.y + out.y * last * step, 9);
      expect(placeOn(f, [], wall(back + step))).toBeNull();
    }
  });

  it('the walls of the map are the field\'s own at the lock: a ring locked on a field with a wall too near the middle\'s square takes the place the walls leave, not the middle and not the bare field\'s', () => {
    const f = hierarch();
    const o = ringOf(f);
    const step = standardStep(f.ctx);
    // A wall of the map to the east, a hair too near the middle's own square: the middle fails by the wall alone.
    const wall: Bounds = { x0: null, y0: null, x1: o.x + half(f) + clearL(f) - NEAR, y1: null };
    expect(fits(f, o, [], wall)).toBe(false);
    expect(placeOn(f, [])).toEqual({ x: o.x, y: o.y });
    lockedOn(f, [], wall);
    const place = sq(f).place!;
    expect(place).toEqual(placeOn(f, [], wall));
    expect(place.y).toBe(o.y);
    expect(place.x).toBeCloseTo(o.x - step, 12);
    // And walls north and south with a prop on the middle: the bag holds the western place, as the search says.
    const prop = [solidCircle(o.x, o.y, propR(f))];
    const walls: Bounds = { x0: null, x1: null, y0: o.y - half(f) - clearL(f) - NEAR, y1: o.y + half(f) + clearL(f) + NEAR };
    lockedOn(f, prop, walls);
    expect(sq(f).place).toEqual(placeOn(f, prop, walls));
    expect(sq(f).place).not.toEqual(placeOn(f, prop));
  });

  it('the same ring on the same field gives the same place every time: asked twice, on a second fight, and with the knight and the Hierarch stood elsewhere', () => {
    const o = ringOf(hierarch());
    const field = (f: F) => [solidCircle(o.x + propR(f), o.y - propR(f) / 2, propR(f)), solidCapsule(o.x, o.y + o.r - clearL(f), n(f, 'hierarch.square_L'), propR(f), Math.PI / 8)];
    const f = lockedOn(hierarch(), field(hierarch()));
    const g = hierarch();
    stand(g, { x: o.x - half(g), y: o.y + clearL(g) });
    g.body.pos = { x: o.x + clearL(g), y: o.y - half(g) };
    lockedOn(g, field(g));
    expect(sq(f).place).not.toBeNull();
    expect(sq(f).place).not.toEqual({ x: o.x, y: o.y });
    expect(sq(g).place).toEqual(sq(f).place);
    expect(placeOn(f, field(f))).toEqual(sq(f).place);
    expect(placeOn(f, field(f))).toEqual(placeOn(f, field(f)));
  });

  it('the solids are the field\'s own, asked through its reader of a place where it has one: about the ring\'s middle, as far as the ring\'s wall, once; its answer decides, not the state\'s list', () => {
    const f = hierarch();
    const o = ringOf(f);
    const asked: { pos: P; reach: number }[] = [];
    const field = f.ctx.modules.field;
    const prop = solidsOfTest([solidCircle(o.x, o.y, propR(f))]);
    field.solidsNear = (_state, _ctx, pos, reach) => {
      asked.push({ pos: { ...pos }, reach });
      return prop;
    };
    lockedOn(f, []);
    expect(asked).toEqual([{ pos: { x: o.x, y: o.y }, reach: o.r }]);
    expect(sq(f).place).toEqual(placeOn(f, [prop[0]!.shape]));
    expect(sq(f).place).not.toEqual({ x: o.x, y: o.y });
    // And the other way: the state's list holds the prop, the field's reader says the ground is bare.
    field.solidsNear = () => [];
    lockedOn(f, [prop[0]!.shape]);
    expect(sq(f).place).toEqual({ x: o.x, y: o.y });
    // With no such reader, the state's list.
    delete field.solidsNear;
    lockedOn(f, [prop[0]!.shape]);
    expect(sq(f).place).toEqual(placeOn(f, [prop[0]!.shape]));
  });

  it('found once and held to the fight\'s end: a field that changes after the lock moves it nowhere, through two loops and a square formed about it', () => {
    const f = hierarch();
    const o = ringOf(f);
    const place = structuredClone(sq(f).place);
    f.state.field.solids = solidsOfTest([solidCircle(o.x, o.y, propR(f))]);
    stand(f, outside(f, W));
    let formedOnce = false;
    for (const go = turns(f); go() && own(f).loop < 2; ) {
      tick(f);
      formedOnce ||= sq(f).formed;
      expect(sq(f).place).toEqual(place);
    }
    expect(formedOnce).toBe(true);
  });
});

describe('addendum 014, rule 4: no place', () => {
  /** A field with a round prop in every square of ground: props a square's side apart each way, none on the ring's middle. */
  function crowded(f: F): SolidShape[] {
    const o = ringOf(f);
    const side = n(f, 'hierarch.square_L');
    const most = Math.ceil(o.r / side);
    const shapes: SolidShape[] = [];
    for (let a = -most; a < most; a++) for (let b = -most; b < most; b++) shapes.push(solidCircle(o.x + (a + 1 / 2) * side, o.y + (b + 1 / 2) * side, NEAR));
    return shapes;
  }

  it('where no place in the ring passes, the fight has none', () => {
    const f = hierarch();
    expect(placeOn(f, crowded(f))).toBeNull();
    expect(sq(lockedOn(f, crowded(f))).place).toBeNull();
  });

  it('no square is laid in that fight: its calls bring guards and form nothing, no post is named, nothing is owed, through two loops', () => {
    const f = lockedOn(hierarch(), crowded(hierarch()));
    stand(f, { x: ringOf(f).x - half(f) - clearL(f), y: ringOf(f).y });
    let called = 0;
    for (const go = turns(f); go() && own(f).loop < 2; ) {
      tick(f);
      called = Math.max(called, guards(f).length);
      expect(sq(f)).toMatchObject({ place: null, formed: false, posts: [], within: false, through: false, owed: false, broke: -1 });
    }
    expect(called).toBeGreaterThan(0);
  });

  it('the Hierarch then moves and fights as the kit\'s Warlord: its body\'s place, the fight\'s marks, its open time and the role\'s whole bag are those of the role with no signature on the same field, tick for tick, through two loops', () => {
    for (const strong of [false, true]) {
      const f = lockedOn(hierarch(strong), crowded(hierarch()));
      const p = lockedOn(plain(strong), crowded(hierarch()));
      expect(own(f).loop).toBe(0);
      for (const go = turns(f); go() && own(f).loop < 2; ) {
        const at = { x: ringOf(f).x + OUT[Math.floor(f.state.clock.tick / ROUND) % 4]!.x * clearL(f), y: ringOf(f).y + OUT[Math.floor(f.state.clock.tick / ROUND) % 4]!.y * clearL(f) };
        stand(f, at);
        stand(p, at);
        tick(f);
        tick(p);
        expect(f.body.pos).toEqual(p.body.pos);
        expect(f.state.hazards).toEqual(p.state.hazards);
        expect(f.fight.open).toBe(p.fight.open);
        expect(own(f)).toEqual(own(p));
      }
      expect(own(f).loop).toBe(2);
    }
  });

  it('the same field with the props taken from about the middle: the place is found and the square forms (the control of the two above)', () => {
    const f = hierarch();
    const o = ringOf(f);
    const open = crowded(f).filter((s) => far(s, o) > half(f) * Math.SQRT2 + clearL(f) + NEAR + NEAR);
    expect(open.length).toBeLessThan(crowded(f).length);
    lockedOn(f, open);
    expect(sq(f).place).toEqual({ x: o.x, y: o.y });
    formed(f, W);
    expect(sq(f).posts.length).toBeGreaterThan(0);
  });
});

describe('addendum 014, rule 8: the square is laid about the standard\'s place, not about the body', () => {
  /** A square called for with the Hierarch stood off its standard's place, east of it, and the knight between the two (a stage of the test). */
  function calledOff(f: F): { place: P; off: number } {
    formed(f, W);
    const place = { ...sq(f).place! };
    const off = n(f, 'hierarch.square_L') + half(f);
    Object.assign(sq(f), { formed: false, posts: [], within: false, through: false });
    f.body.pos = { x: place.x + off, y: place.y };
    f.body.prev = { ...f.body.pos };
    // East of the place and west of the Hierarch: the side away from him is the west one about the place, the east one about the body.
    stand(f, { x: place.x + half(f) + (off - half(f)) / 2, y: place.y });
    S.called!(f.state, f.ctx, f.fight, f.body, []);
    return { place, off };
  }

  it('a call forms it about the place: its posts lie on the square about the place, none about the body, and its open side is the one away from the knight as seen from the place', () => {
    const f = hierarch();
    const { place } = calledOff(f);
    expect(sq(f).formed).toBe(true);
    expect(sq(f).open).toBe(W);
    expect(sq(f).posts.length).toBeGreaterThan(0);
    for (const p of sq(f).posts) {
      expect(Math.max(Math.abs(p.x - place.x), Math.abs(p.y - place.y))).toBeCloseTo(half(f), 9);
      expect(Math.max(Math.abs(p.x - f.body.pos.x), Math.abs(p.y - f.body.pos.y))).toBeGreaterThan(half(f) + NEAR);
    }
  });

  it('whether the knight is inside is measured about the place: on the place he is inside, on the Hierarch\'s own ground off it he is not', () => {
    const f = hierarch();
    const { place } = calledOff(f);
    stand(f, place);
    tick(f);
    expect(sq(f).within).toBe(true);
    stand(f, { ...f.body.pos });
    tick(f);
    expect(sq(f).within).toBe(false);
  });

  it('a square formed round the knight is formed about the place: inside from its first tick, and not through its open side', () => {
    const f = hierarch();
    formed(f, W);
    const place = { ...sq(f).place! };
    Object.assign(sq(f), { formed: false, posts: [], within: false, through: false });
    f.body.pos = { x: place.x + n(f, 'hierarch.square_L') + half(f), y: place.y };
    stand(f, { x: place.x + NEAR, y: place.y });
    S.called!(f.state, f.ctx, f.fight, f.body, []);
    expect(sq(f)).toMatchObject({ formed: true, within: true, through: false });
  });

  it('the way in is the open side of the square about the place, and hierarch.inside_L is measured from the Hierarch\'s middle, as built: through the door and on the place itself breaks nothing while the Hierarch stands off it; the Hierarch back on its place, it is broken', () => {
    const f = hierarch();
    const { place, off } = calledOff(f);
    comeIn(f, W);
    expect(sq(f)).toMatchObject({ formed: true, within: true, through: true });
    stand(f, place);
    tick(f);
    expect(far(f.state.rider.pos, f.body.pos)).toBeGreaterThan(n(f, 'hierarch.inside_L'));
    expect(off).toBeGreaterThan(n(f, 'hierarch.inside_L') + half(f));
    expect(sq(f)).toMatchObject({ formed: true, through: true, owed: false, broke: -1 });
    f.body.pos = { ...place };
    tick(f);
    expect(sq(f).formed).toBe(false);
    expect(sq(f).broke).toBe(own(f).loop);
  });

  it('the side a call takes lies in no live mark, read about the place: a mark on the west side of the square about the place sends the door to the next side; the same mark on the west side of a square about the body changes nothing', () => {
    const marked = (about: 'place' | 'body'): number => {
      const f = hierarch();
      formed(f, W);
      const place = { ...sq(f).place! };
      const off = n(f, 'hierarch.square_L') + half(f);
      const c = about === 'place' ? place : { x: place.x + off, y: place.y };
      liveMark(f, { x: c.x - half(f), y: c.y });
      return (calledOff(f), sq(f).open);
    };
    expect(marked('body')).toBe(W);
    expect(marked('place')).not.toBe(W);
  });

  it('the side a chime turns to lies in no live mark, read about the place: a mark on the south side of the square about the place and the square does not turn; the same mark south of the body and it turns', () => {
    const turned = (about: 'place' | 'body'): number => {
      const f = hierarch();
      const { place } = calledOff(f);
      const north = { x: place.x, y: place.y - n(f, 'hierarch.square_L') - half(f) };
      const c = about === 'place' ? place : north;
      liveMark(f, { x: c.x, y: c.y + half(f) });
      stand(f, { x: place.x, y: place.y - n(f, 'hierarch.square_L') });
      until(f, () => sq(f).align !== null, 'the rings begin to swing');
      for (const go = turns(f); go() && sq(f).align !== null; ) {
        f.body.pos = { ...north };
        tick(f);
      }
      return sq(f).turns;
    };
    expect(turned('body')).toBe(1);
    expect(turned('place')).toBe(0);
  });

  it('the chime turns it about the place: the knight ridden round to the north of the place, south of the Hierarch\'s own line, the open side is the south one', () => {
    const f = hierarch();
    const { place } = calledOff(f);
    // North of the place; the Hierarch is put north of him again before the rings stand in line, so that about the body the side away from him would be the north one.
    stand(f, { x: place.x, y: place.y - n(f, 'hierarch.square_L') });
    until(f, () => sq(f).align !== null, 'the rings begin to swing');
    for (const go = turns(f); go() && sq(f).align !== null; ) {
      f.body.pos = { x: place.x, y: place.y - n(f, 'hierarch.square_L') - half(f) };
      tick(f);
    }
    expect(sq(f).open).toBe(SOUTH);
    expect(sq(f).turns).toBe(1);
  });
});

// ---------------------------------------------------------------------------------------------------------
// The guards' seam (addendum 014, rule 10; LA8 l.170, l.171): the post each guard carries on its own body
// for the enemies' module. What a guard does with it is that module's and is proved there.
// ---------------------------------------------------------------------------------------------------------

/** The post a body carries, or none. */
const postOf = (e: Enemy): EnemyPost | undefined => e.post;
/** The posts every body of the field carries, by the body's id. */
const carried = (f: F): Map<number, EnemyPost> => new Map(f.state.enemies.filter((e) => postOf(e) !== undefined).map((e) => [e.id, postOf(e)!]));
/** What the square's own list says each living guard should carry: the list is proved by the tests above. */
function owedPosts(f: F): Map<number, EnemyPost> {
  const owed = new Map<number, EnemyPost>();
  for (const p of sq(f).posts) {
    if (p.guard < 0) continue;
    const out = OUT.find((o) => Math.abs((p.x - sq(f).place!.x) * o.x + (p.y - sq(f).place!.y) * o.y - half(f)) < NEAR)!;
    owed.set(p.guard, { x: p.x, y: p.y, face: { x: out.x, y: out.y }, clear: p.clear });
  }
  return owed;
}
/** One more guard of the test's own: a living guard's like under a new id, in the role's list after the others. */
function oneMore(f: F): Enemy {
  const like = guards(f)[0]!;
  const more = structuredClone(like);
  more.id = Math.max(...f.state.enemies.map((e) => e.id)) + 1;
  delete more.post;
  f.state.enemies.push(more);
  own(f).guards.push({ id: more.id, kind: own(f).guards[0]!.kind });
  return more;
}

describe('addendum 014, rule 10: the guards\' seam, the post each guard carries', () => {
  it('on the tick a call forms the square each living guard carries its post: the place, the outward step of its side, and whether it is clear; no other body carries one', () => {
    const f = hierarch();
    stand(f, outside(f, W));
    for (const go = turns(f); go() && !sq(f).formed; ) {
      tick(f);
      if (!sq(f).formed) expect(carried(f).size).toBe(0);
    }
    expect(sq(f).formed).toBe(true);
    expect(guards(f).length).toBeGreaterThan(1);
    expect([...carried(f).keys()].sort()).toEqual(guards(f).map((g) => g.id).sort());
    expect(carried(f)).toEqual(owedPosts(f));
    for (const g of guards(f)) {
      const post = postOf(g)!;
      // Whole by the contract's own reading of a post (R73): its place, its face one of the four, its clear.
      expect(postStrays(post)).toEqual([]);
      // On the square's outline about the standard's place, facing straight out of its side.
      expect((post.x - sq(f).place!.x) * post.face.x + (post.y - sq(f).place!.y) * post.face.y).toBeCloseTo(half(f), 9);
      expect(far(post, sq(f).place!)).toBeCloseTo(Math.hypot(half(f), n(f, 'hierarch.post_offset_L')), 9);
      // The post is its own: nothing of the square's list is handed out to be written through.
      expect(sq(f).posts.some((p) => (p as unknown) === post || (p as { out?: unknown }).out === post.face)).toBe(false);
    }
  });

  it('the outward step is one of the four compass steps, each part a whole nought or one, to or fro, and no nought carries a sign: on every side a square can open to', () => {
    const seen = new Set<string>();
    for (const side of [N, E, SOUTH, W]) {
      const f = formed(hierarch(), side);
      for (const g of guards(f)) {
        const face = postOf(g)!.face;
        expect(OUT.some((o) => Object.is(o.x, face.x) && Object.is(o.y, face.y))).toBe(true);
        expect(Object.is(face.x, -0) || Object.is(face.y, -0)).toBe(false);
        seen.add(`${face.x},${face.y}`);
      }
      // No post on the open side: no guard faces the way the door does.
      const door = OUT[sq(f).open]!;
      for (const g of guards(f)) expect(postOf(g)!.face).not.toEqual({ x: door.x, y: door.y });
    }
    expect(seen.size).toBe(4);
  });

  it('written on every tick of a standing square: the post follows the knight\'s nearness (clear) and is put back where another hand took it off or changed it', () => {
    const f = formed(hierarch(), W);
    const clearL = n(f, 'hierarch.post_clear_L');
    const first = guards(f)[0]!;
    const post = sq(f).posts.find((p) => p.guard === first.id)!;
    const away = postOf(first)!.face;
    stand(f, { x: post.x + away.x * (clearL - NEAR), y: post.y + away.y * (clearL - NEAR) });
    tick(f);
    expect(postOf(first)!.clear).toBe(false);
    expect(carried(f)).toEqual(owedPosts(f));
    stand(f, { x: post.x + away.x * (clearL + NEAR), y: post.y + away.y * (clearL + NEAR) });
    tick(f);
    expect(postOf(first)!.clear).toBe(true);
    expect(carried(f)).toEqual(owedPosts(f));
    delete first.post;
    postOf(guards(f)[1]!)!.x += clearL;
    tick(f);
    expect(carried(f)).toEqual(owedPosts(f));
  });

  it('a chime turns the square: on that tick each guard carries its post of the turned square, with its new place and its new outward step', () => {
    const f = formed(hierarch(), W);
    const before = structuredClone([...carried(f)]);
    stand(f, outside(f, N));
    chime(f);
    expect(sq(f).open).toBe(SOUTH);
    expect(carried(f)).toEqual(owedPosts(f));
    expect([...carried(f)]).not.toEqual(before);
    for (const g of guards(f)) expect(postOf(g)!.face).not.toEqual({ x: OUT[SOUTH]!.x, y: OUT[SOUTH]!.y });
  });

  it('the square is broken: on that very tick no body carries a post, and none until the next call forms a square again', () => {
    const f = formed(hierarch(), W);
    // In by the open side's end: farther than hierarch.inside_L yet, the square stands.
    comeIn(f, E, half(f) - NEAR);
    expect(carried(f).size).toBe(guards(f).length);
    rideIn(f, n(f, 'hierarch.inside_L') + NEAR);
    expect(sq(f).formed).toBe(true);
    expect(carried(f).size).toBe(guards(f).length);
    rideIn(f, n(f, 'hierarch.inside_L'));
    expect(sq(f).formed).toBe(false);
    expect(guards(f).length).toBeGreaterThan(0);
    expect(carried(f).size).toBe(0);
    stand(f, outside(f, W));
    for (const go = turns(f); go() && !sq(f).formed; ) {
      expect(carried(f).size).toBe(0);
      tick(f);
    }
    expect(sq(f).formed).toBe(true);
    expect(carried(f)).toEqual(owedPosts(f));
    expect(carried(f).size).toBe(guards(f).length);
  });

  it('a guard that falls carries none from that tick and the others take the posts that are theirs then; the last guard dead, no body carries one', () => {
    const f = formed(hierarch(), W);
    const all = guards(f);
    slay(f, [all[0]!]);
    tick(f);
    expect(postOf(all[0]!)).toBeUndefined();
    expect(carried(f)).toEqual(owedPosts(f));
    expect([...carried(f).keys()]).toEqual(all.slice(1).map((g) => g.id));
    slay(f);
    tick(f);
    expect(sq(f).formed).toBe(false);
    for (const g of all) expect(postOf(g)).toBeUndefined();
    expect(carried(f).size).toBe(0);
  });

  it('a square has six posts: a seventh guard carries none and chases as the kit\'s; a body that is no guard of the square has a post of another hand taken off', () => {
    const f = formed(hierarch(), W);
    while (guards(f).length < sq(f).posts.length + 1) oneMore(f);
    const stranger = structuredClone(guards(f)[0]!);
    stranger.id = Math.max(...f.state.enemies.map((e) => e.id)) + 1;
    (stranger as Enemy & { post?: EnemyPost }).post = { x: 0, y: 0, face: { x: 1, y: 0 }, clear: true };
    f.state.enemies.push(stranger);
    tick(f);
    const posted = guards(f).filter((g) => postOf(g) !== undefined);
    expect(posted.map((g) => g.id)).toEqual(guards(f).slice(0, sq(f).posts.length).map((g) => g.id));
    expect(sq(f).posts.every((p) => p.guard >= 0)).toBe(true);
    expect(postOf(guards(f)[sq(f).posts.length]!)).toBeUndefined();
    expect(postOf(stranger)).toBeUndefined();
    expect(carried(f)).toEqual(owedPosts(f));
  });

  it('this file moves no guard and writes no other word of one: a tick and a call of the signature\'s own leave every body as it was but for its post', () => {
    const f = formed(hierarch(), W);
    const bare = () => f.state.enemies.map((e) => {
      const copy = structuredClone(e) as Enemy & { post?: EnemyPost };
      delete copy.post;
      return copy;
    });
    const before = bare();
    stand(f, outside(f, N));
    S.tick!(f.state, f.ctx, f.fight, f.body);
    expect(bare()).toEqual(before);
    Object.assign(sq(f), { formed: false, posts: [], within: false, through: false });
    S.called!(f.state, f.ctx, f.fight, f.body, []);
    expect(sq(f).formed).toBe(true);
    expect(bare()).toEqual(before);
    expect(carried(f)).toEqual(owedPosts(f));
  });

  it('a fight with no place (rule 4): no body ever carries a post, through two loops', () => {
    const o = ringOf(hierarch());
    const side = n(hierarch(), 'hierarch.square_L');
    const most = Math.ceil(o.r / side);
    const shapes: SolidShape[] = [];
    for (let a = -most; a < most; a++) for (let b = -most; b < most; b++) shapes.push(solidCircle(o.x + (a + 1 / 2) * side, o.y + (b + 1 / 2) * side, NEAR));
    const f = lockedOn(hierarch(), shapes);
    expect(sq(f).place).toBeNull();
    stand(f, { x: o.x - half(f) - clearL(f), y: o.y });
    let called = 0;
    for (const go = turns(f); go() && own(f).loop < 2; ) {
      tick(f);
      called = Math.max(called, guards(f).length);
      expect(carried(f).size).toBe(0);
    }
    expect(called).toBeGreaterThan(0);
  });
});

describe('Break the Square, its sounds (game-plan/sound/cues.tsv, B393, B394, B395 and B397)', () => {
  const CUES = ['B393', 'B394', 'B395', 'B397'] as const;
  /** A data set that names no time of the swing (a stage of the test): the astrolabe is off on it. */
  const noSwing: SimData = {
    ...DATA,
    number: (name) => {
      if (name === ('hierarch.align_s' as never)) throw new Error('hierarch.align_s is not named on this data set');
      return DATA.number(name);
    },
  };

  it('the data asks for the four cues by a moment of the Hierarch, and of its stronger form', () => {
    for (const strong of [false, true]) {
      const f = hierarch(strong);
      for (const cue of CUES) expect(cueAsks(f, cue, 'bossBeat', cue)).toBe(true);
    }
  });

  it.each([[false, 'plain'], [true, 'stronger']] as const)('B393, the rings turn, and B394, the chime: the first as the fight begins and on each tick the rings stand in line, the second on the first tick of each swing; nothing between (%s: %s form)', (strong, _name) => {
    const f = hierarch(strong);
    const began = f.state.clock.tick;
    expect(saidAt(f, 'B393')).toEqual([began]);
    stand(f, outside(f, W));
    const turnsAt = [began];
    const chimesAt: number[] = [];
    for (let k = 1; k <= 3; k++) {
      until(f, () => {
        if (sq(f).align === null) {
          expect(saidAt(f, 'B393')).toEqual(turnsAt);
          expect(saidAt(f, 'B394')).toEqual(chimesAt);
        }
        return sq(f).align !== null;
      }, 'the rings begin to swing');
      chimesAt.push(began + every(f) * k);
      expect(saidAt(f, 'B394')).toEqual(chimesAt);
      until(f, () => {
        if (sq(f).align !== null) expect(saidAt(f, 'B393')).toEqual(turnsAt);
        return sq(f).align === null;
      }, 'the rings stand in line');
      turnsAt.push(began + every(f) * k + swing(f));
      expect(saidAt(f, 'B393')).toEqual(turnsAt);
      expect(saidAt(f, 'B394')).toEqual(chimesAt);
    }
  });

  it('B395, the stamp: said on the tick the square turns at a chime, and at no chime that turns nothing: none before a square stands, none where the open side is away from the knight still', () => {
    // Before a square stands: the signature's own seams alone, the role calling no guard.
    const bare = hierarch();
    stand(bare, outside(bare, W));
    for (let i = 0; i < every(bare) + swing(bare) + 1; i++) {
      bare.state.clock.tick += 1;
      S.tick!(bare.state, bare.ctx, bare.fight, bare.body);
    }
    expect(sq(bare).formed).toBe(false);
    expect(saidAt(bare, 'B394')).toHaveLength(1);
    expect(saidAt(bare, 'B393')).toHaveLength(2);
    expect(saidAt(bare, 'B395')).toEqual([]);

    const f = formed(hierarch(), W);
    expect(sq(f).open).toBe(E);
    chime(f);
    expect(sq(f).turns).toBe(0);
    expect(saidAt(f, 'B395')).toEqual([]);
    stand(f, outside(f, N));
    until(f, () => {
      expect(saidAt(f, 'B395')).toEqual([]);
      return sq(f).align !== null;
    }, 'the rings begin to swing');
    until(f, () => sq(f).align === null, 'the rings stand in line');
    expect(sq(f).turns).toBe(1);
    const turned = f.state.clock.tick;
    expect(saidAt(f, 'B395')).toEqual([turned]);
    // The chime and the turning rings are said at every alignment, the stamp at this one alone.
    expect(saidAt(f, 'B393').at(-1)).toBe(turned);
    expect(saidAt(f, 'B394')).toHaveLength(saidAt(f, 'B393').length - 1);
    until(f, () => f.state.clock.tick >= sq(f).reform, 'the square has re-formed');
    expect(saidAt(f, 'B395')).toEqual([turned]);
  });

  it('B395 is not said at a chime whose turn a live mark holds; it is at the next, when the mark is over', () => {
    const f = formed(hierarch(), W);
    stand(f, outside(f, N));
    const mark = liveMark(f, by(f, SOUTH, 0));
    chime(f);
    expect(sq(f).turns).toBe(0);
    expect(saidAt(f, 'B395')).toEqual([]);
    mark.phase = 'spent';
    chime(f);
    expect(sq(f).open).toBe(SOUTH);
    expect(saidAt(f, 'B395')).toEqual([f.state.clock.tick]);
  });

  it('B397, the clatter: said once on the tick the square is broken, the Hierarch standing open on it; not before, and not while it stands', () => {
    const f = formed(hierarch(), W);
    comeIn(f, E, half(f) - NEAR);
    rideIn(f, n(f, 'hierarch.inside_L') + NEAR);
    expect(sq(f).formed).toBe(true);
    expect(saidAt(f, 'B397')).toEqual([]);
    rideIn(f, n(f, 'hierarch.inside_L'));
    expect(sq(f).formed).toBe(false);
    expect(f.fight.open).toBe(true);
    const broke = f.state.clock.tick;
    expect(saidAt(f, 'B397')).toEqual([broke]);
    until(f, () => !f.fight.open, 'the stand ends');
    expect(saidAt(f, 'B397')).toEqual([broke]);
  });

  it('B397 is said where the square breaks, not where the Hierarch stands: broken in a Mace Reave\'s tell, on that tick, and not again at the stand after the strike', () => {
    const f = formed(hierarch(), W);
    until(f, () => {
      stand(f, by(f, E, stride(f)));
      return own(f).phase === 'tell' && own(f).attack === 'reave';
    }, 'a Mace Reave is told');
    tick(f);
    comeIn(f, E);
    rideIn(f, n(f, 'hierarch.inside_L'));
    expect(own(f).phase).toBe('tell');
    expect(sq(f)).toMatchObject({ formed: false, owed: true });
    const broke = f.state.clock.tick;
    expect(saidAt(f, 'B397')).toEqual([broke]);
    until(f, () => !sq(f).owed, 'the stand comes');
    expect(f.fight.open).toBe(true);
    expect(f.state.clock.tick).toBeGreaterThan(broke);
    expect(saidAt(f, 'B397')).toEqual([broke]);
  });

  it('B397 is not said for a square that stands no longer because its last guard is dead; it is said again for the square of the next loop', () => {
    const f = formed(hierarch(), W);
    slay(f);
    tick(f);
    expect(sq(f).formed).toBe(false);
    expect(saidAt(f, 'B397')).toEqual([]);

    const g = formed(hierarch(), W);
    comeIn(g, E);
    rideIn(g, n(g, 'hierarch.inside_L'));
    const first = saidAt(g, 'B397');
    expect(first).toHaveLength(1);
    const loop = own(g).loop;
    stand(g, outside(g, W));
    until(g, () => own(g).loop > loop && sq(g).formed, 'a square of the next loop');
    expect(saidAt(g, 'B397')).toEqual(first);
    const open = sq(g).open;
    until(g, () => {
      if (sq(g).formed) {
        if (sq(g).within) stand(g, outside(g, across(sq(g).open)));
        else {
          comeIn(g, sq(g).open);
          if (sq(g).formed) rideIn(g, n(g, 'hierarch.inside_L'));
        }
      }
      return !sq(g).formed;
    }, 'the square of the next loop is broken');
    expect(open).toBeGreaterThanOrEqual(0);
    expect(sq(g).broke).toBe(own(g).loop);
    expect(saidAt(g, 'B397')).toEqual([...first, g.state.clock.tick]);
  });

  it('a data set that names no time of the swing: the astrolabe is off, and neither the turning rings nor the chime nor the stamp is said', () => {
    const f = formed(hierarch(false, noSwing), W);
    stand(f, outside(f, N));
    until(f, () => f.state.clock.tick > every(f) * 3, 'three times the rings\' clock');
    expect(sq(f).turns).toBe(0);
    for (const cue of ['B393', 'B394', 'B395']) expect(saidAt(f, cue)).toEqual([]);
  });

  it('the role with no signature says none of the four through two loops', () => {
    const f = plain();
    stand(f, outside(f, W));
    until(f, () => own(f).loop >= 2, 'two loops');
    for (const cue of CUES) expect(saidAt(f, cue)).toEqual([]);
  });
});

// HELD BY THE LEAD'S sb36 (Dec 10, 2026, 10:13 PM MT): the knight on the square's very middle stood against
// every test (a way of some side given him there, and the square turned to it).
describe('Break the Square, the side a turn takes with the knight on its very middle (LA8 l.170 "the side away from the rider")', () => {
  it.each([['north', N], ['east', E], ['south', SOUTH], ['west', W]] as const)('the rings stand in line with the knight on the square\'s very middle (a stage of the test), its %s side open: no side faces away from him more than another, and the side open now stays', (_name, open) => {
    const f = formed(hierarch(), (open + 2) % OUT.length);
    expect(sq(f).open).toBe(open);
    stand(f, { ...middle(f) });
    chime(f);
    // The stage holds: he is on the very middle as the rings come to stand, and the square stands yet.
    expect(far(f.state.rider.pos, middle(f))).toBe(0);
    expect(sq(f).formed).toBe(true);
    expect(sq(f).open).toBe(open);
    expect(sq(f).turns).toBe(0);
    expect(sq(f).reform).toBe(0);
  });
});
