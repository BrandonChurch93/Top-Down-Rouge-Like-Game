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
import { describe, expect, it } from 'vitest';
import { addHazard, buildData, shapeBox } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, Shape } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { BREAK_THE_SQUARE_KEY, breakTheSquare, squareOwn } from '../../../src/sim/boss/warlord-la8';
import { NEAR, rideTo, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { landFixture, named, turns, unnamed, withStandIns } from './signs-b-helpers';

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

/** A place by a side of the square: so far out of its line (inward below nought), so far along it with the clock. */
function by(f: F, side: number, out: number, along = 0): P {
  const o = OUT[side]!;
  const t = OUT[next(side)]!;
  const c = f.body.pos;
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

  it('centred on the Hierarch: the square goes with it and does not turn by that', () => {
    const f = formed(hierarch(), W);
    const before = structuredClone(sq(f));
    const by = { x: n(f, 'hierarch.post_offset_L'), y: -n(f, 'hierarch.post_offset_L') };
    f.body.pos = { x: f.body.pos.x + by.x, y: f.body.pos.y + by.y };
    tick(f);
    expect(sq(f).open).toBe(before.open);
    sq(f).posts.forEach((p, k) => {
      expect(p.x).toBeCloseTo(before.posts[k]!.x + by.x, 9);
      expect(p.y).toBeCloseTo(before.posts[k]!.y + by.y, 9);
      expect(p.face).toBe(before.posts[k]!.face);
    });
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

  it('a live ring whose inner edge lies beyond the whole side holds nothing', () => {
    const f = formed(hierarch(), W);
    stand(f, outside(f, N));
    const c = f.body.pos;
    // The side's ends are the farthest of it from the middle: the square's half diagonal.
    liveMark(f, c).shape = { kind: 'ring', x: c.x, y: c.y, rInner: half(f) * Math.SQRT2 + NEAR, rOuter: n(f, 'hierarch.square_L') };
    chime(f);
    expect(sq(f).open).toBe(SOUTH);
  });

  it('the square, its door and its clock are neutral: until it is broken the fight\'s marks and its open time are the kit\'s own, tick for tick', () => {
    for (const strong of [false, true]) {
      const f = hierarch(strong);
      const p = plain(strong);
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
