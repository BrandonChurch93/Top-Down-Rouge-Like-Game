// LOT SG (the keeper's order of Dec 12, 2026, 1:22 AM MT), the sweep of src/sim/weapons/frame.ts, PART 4, the
// root and the push (l.1269 to l.1400): the changes of it no test caught that a rule stands on.
// No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { sharedStatus, solidCircle } from '../../../src/sim/contract/index';
import type { BossStage, Ctx, Enemy, EnemiesModule, Solid, State, Vec } from '../../../src/sim/contract/index';
import { clipShare } from '../../../src/sim/enemies/clip';
import { push, pushed, pushEnd, root } from '../../../src/sim/weapons/frame';
import type { Fire } from '../../../src/sim/weapons/frame';
import { checkRows, forward, still, testEnemies, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

/** The weapon the hand-made holds are laid under; no row of it is fired. */
const STRIKER = 'greatsword';
const strikerRow = checkRows(STRIKER)[0]!;

function fireOf(fx: WeaponFixture): Fire {
  return { state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id: STRIKER, key: STRIKER, prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false };
}

/** A bed and a body of a form on it, far from the knight on the side against his way forward. */
function bed(form: Enemy['form'] = 'regular', enemies?: EnemiesModule): { fx: WeaponFixture; foe: Enemy; f: Fire; far: number } {
  const fx = weaponFixture(STRIKER, strikerRow.rank, strikerRow.form, enemies ? { modules: { enemies } } : {});
  const far = Math.max(fx.state.view.w, fx.state.view.h);
  const foe = still(fx, -forward(fx).x * far, 0, form);
  return { fx, foe, f: fireOf(fx), far };
}

/** The whole of a push and none of it: two shares of the test's own, no number of the game. */
const WHOLE = 1;
const NONE = 0;
/** One tick on: a step of the test's own. */
const NEXT = 1;
/** The plan's word of the health class of a Heavy regular (types.ts, Enemy.hpClass). */
const HEAVY = 'Heavy';

/** The enemies of a test with the contract's pushShare: `share` answers for every body, the places asked from are kept. */
function asking(share: number, places: Vec[]): EnemiesModule {
  return {
    ...testEnemies([]),
    pushShare(_state: State, _ctx: Ctx, _enemy: Enemy, from?: Vec): number {
      if (from) places.push({ x: from.x, y: from.y });
      return share;
    },
  };
}

/** Where the root of a body ends, as the weapons write it (SharedStatus.rootUntil). */
const rootEnd = (e: Enemy): number | undefined => (e.status as unknown as { rootUntil?: number }).rootUntil;
/** How long the push is that stands on a body on this tick; none stands: NONE. */
const pushOn = (f: Fire, e: Enemy): number => {
  const asked = pushed(f, e);
  return asked ? Math.hypot(asked.x, asked.y) : NONE;
};
/** Along the line from a place to the body: above NONE a push away from the place, under it a pull toward it. */
const awayFrom = (f: Fire, e: Enemy, from: Vec): number => {
  const asked = pushed(f, e);
  return asked ? asked.x * (e.pos.x - from.x) + asked.y * (e.pos.y - from.y) : NONE;
};

const rootS = (): number => settingNumber('snare_root_s');
const bigShare = (): number => settingNumber('elite_push_root_share');
/** The longest one push may be. */
const reach = (): number => settingNumber('control_push_cap_L');

describe('frame.ts l.1275: a root is the full time on a regular, elite_push_root_share of it on an elite (l.1263)', () => {
  it('the elite is held the lesser time, the regular the whole of it', () => {
    const plain = bed();
    const whole = plain.f.ctx.ticks(rootS());
    const part = plain.f.ctx.ticks(rootS() * bigShare());
    // The premise: the share cuts the time by a tick at the least.
    expect(part).toBeLessThan(whole);
    root(plain.f, plain.foe, rootS());
    expect(rootEnd(plain.foe)).toBe(plain.f.now + whole);

    const big = bed('elite');
    root(big.f, big.foe, rootS());
    expect(rootEnd(big.foe)).toBe(big.f.now + part);
  });

  it('a second, shorter root does not cut the one that stands (l.1278)', () => {
    const { f, foe } = bed();
    // The premise: the second root would end before the first.
    expect(f.ctx.ticks(rootS() * bigShare())).toBeLessThan(f.ctx.ticks(rootS()));
    root(f, foe, rootS());
    const first = rootEnd(foe);
    expect(first).toBe(f.now + f.ctx.ticks(rootS()));
    root(f, foe, rootS() * bigShare());
    expect(rootEnd(foe)).toBe(first);
  });
});

describe('frame.ts l.1300: a push asks the enemies for the share, and falls to the class share where they have no answer (l.1301)', () => {
  it('the place the push comes from goes with the ask as it is, x for x and y for y (contract 2)', () => {
    const places: Vec[] = [];
    const { f, foe } = bed('regular', asking(WHOLE, places));
    const from = { x: foe.pos.x + reach(), y: foe.pos.y };
    // The premise: a place whose two halves are not one number, so that a turned place is another place.
    expect(from.x).not.toBe(from.y);
    expect(push(f, foe, from, reach())).toBe(true);
    expect(places).toEqual([from]);
  });

  it('a body whose share is none is not pushed, and the push says so', () => {
    const whole = bed('regular', asking(WHOLE, []));
    // The premise: the same push moves the body where its share is the whole.
    expect(push(whole.f, whole.foe, whole.fx.state.rider.pos, reach())).toBe(true);
    expect(pushOn(whole.f, whole.foe)).toBeGreaterThan(NONE);

    const none = bed('regular', asking(NONE, []));
    expect(push(none.f, none.foe, none.fx.state.rider.pos, reach())).toBe(false);
    expect(pushed(none.f, none.foe)).toBeUndefined();
  });

  it('a Heavy regular takes elite_push_root_share of a push, an ordinary body the whole (l.1282, l.1283, its word of the table of who is pushed)', () => {
    // The premises: the share is less than the whole; the bed's enemies have no pushShare; its body is not Heavy.
    expect(bigShare()).toBeLessThan(WHOLE);
    const plain = bed();
    expect(plain.fx.modules.enemies.pushShare).toBeUndefined();
    expect(plain.foe.hpClass).not.toBe(HEAVY);
    expect(push(plain.f, plain.foe, plain.fx.state.rider.pos, reach())).toBe(true);
    expect(pushOn(plain.f, plain.foe)).toBeCloseTo(reach());

    const heavy = bed();
    heavy.foe.hpClass = HEAVY;
    expect(push(heavy.f, heavy.foe, heavy.fx.state.rider.pos, reach())).toBe(true);
    expect(pushOn(heavy.f, heavy.foe)).toBeCloseTo(reach() * bigShare());
  });
});

describe('frame.ts l.1302: no push is longer than control_push_cap_L, away or toward (l.1283, l.1284, l.1303)', () => {
  it('a push asked longer than the cap is the cap, away from its place', () => {
    const { fx, f, foe, far } = bed();
    // The premise: the push asked is longer than the cap.
    expect(far).toBeGreaterThan(reach());
    expect(push(f, foe, fx.state.rider.pos, far)).toBe(true);
    expect(pushOn(f, foe)).toBeCloseTo(reach());
    expect(awayFrom(f, foe, fx.state.rider.pos)).toBeGreaterThan(NONE);
  });

  it('a pull asked longer than the cap is the cap, toward its place', () => {
    const { fx, f, foe, far } = bed();
    expect(far).toBeGreaterThan(reach());
    expect(push(f, foe, fx.state.rider.pos, -far)).toBe(true);
    expect(pushOn(f, foe)).toBeCloseTo(reach());
    expect(awayFrom(f, foe, fx.state.rider.pos)).toBeLessThan(NONE);
  });
});

describe('frame.ts l.1311: a body on the very point a push comes from is not pushed, and the push says so (the PICK of l.1307 to l.1310)', () => {
  it('no push stands on it; the same push from the knight\'s place moves it', () => {
    const moved = bed();
    // The premise: the push moves the body from any other place.
    expect(push(moved.f, moved.foe, moved.fx.state.rider.pos, reach())).toBe(true);

    const { f, foe } = bed();
    expect(push(f, foe, { x: foe.pos.x, y: foe.pos.y }, reach())).toBe(false);
    expect(pushed(f, foe)).toBeUndefined();
  });
});

describe('frame.ts l.1315: of two pushes of one tick the longer stands, whichever came first (l.1314)', () => {
  /** A push shorter than the cap: the cap by the share of the big, a length of the test's own making. */
  const short = (): number => reach() * bigShare();

  it('the longer first: the shorter after it is not written, and is told as a push that stands', () => {
    const { fx, f, foe } = bed();
    // The premise: the second is the shorter.
    expect(short()).toBeLessThan(reach());
    expect(push(f, foe, fx.state.rider.pos, reach())).toBe(true);
    expect(push(f, foe, fx.state.rider.pos, short())).toBe(true);
    expect(pushOn(f, foe)).toBeCloseTo(reach());
  });

  it('the shorter first: the longer after it stands', () => {
    const { fx, f, foe } = bed();
    expect(short()).toBeLessThan(reach());
    expect(push(f, foe, fx.state.rider.pos, short())).toBe(true);
    expect(pushOn(f, foe)).toBeCloseTo(short());
    expect(push(f, foe, fx.state.rider.pos, reach())).toBe(true);
    expect(pushOn(f, foe)).toBeCloseTo(reach());
  });

  it('a pull longer than the push before it stands, toward its place', () => {
    const { fx, f, foe } = bed();
    expect(short()).toBeLessThan(reach());
    expect(push(f, foe, fx.state.rider.pos, short())).toBe(true);
    expect(awayFrom(f, foe, fx.state.rider.pos)).toBeGreaterThan(NONE);
    expect(push(f, foe, fx.state.rider.pos, -reach())).toBe(true);
    expect(pushOn(f, foe)).toBeCloseTo(reach());
    expect(awayFrom(f, foe, fx.state.rider.pos)).toBeLessThan(NONE);
  });
});

describe('frame.ts l.1323: a push stands for its own tick and no longer (l.1320)', () => {
  it('on the tick it is asked it is shown; a tick on, none is', () => {
    const { fx, f, foe } = bed();
    expect(push(f, foe, fx.state.rider.pos, reach())).toBe(true);
    expect(pushed(f, foe)).toBeDefined();
    expect(pushed({ now: f.now + NEXT }, foe)).toBeUndefined();
  });
});

describe('frame.ts l.1360: the place a push ends at is none where no push stands (l.1330)', () => {
  it('a body no push stands on has no such place; the same body with a push has one', () => {
    const { fx, f, foe } = bed();
    expect(pushEnd(f, foe)).toBeUndefined();
    // The premise: the question is answered for a body that is pushed.
    expect(push(f, foe, fx.state.rider.pos, reach())).toBe(true);
    expect(pushEnd(f, foe)).toBeDefined();
  });
});

/** The bed of solids, its lengths the test's own and no number of the game: the radius of the body and of a solid, how far the body is asked to go, and the share of that way the solid ahead leaves it. */
const SIZE = 1 / 2;
const ASKED = 2 * SIZE;
const ROOM = 1 / 2;
/** The contract's word of a solid that stops every body on the ground (SolidClass). */
const WALL = 'wall';

describe('frame.ts l.1374: a solid a pushed body stands in and leaves does not stop it, and the next solid on its way does (the PICK of l.1338, l.1339; l.1375, l.1379)', () => {
  /** A body with a push straight up on it on this tick, and the solids named: one it stands in at its back, one across its way. */
  function among(behind: boolean, ahead: boolean, behindFirst = true): { end: Vec | undefined; e: Enemy; asked: Vec } {
    const { fx, f, foe: e } = bed();
    e.radius = SIZE;
    const asked: Vec = { x: 0, y: -ASKED };
    sharedStatus(e).push = { ...asked, tick: f.now };
    const back: Solid = { id: 0, class: WALL, shape: solidCircle(e.pos.x, e.pos.y + SIZE, SIZE) };
    const fore: Solid = { id: 1, class: WALL, shape: solidCircle(e.pos.x, e.pos.y - (SIZE + ASKED * ROOM + SIZE), SIZE) };
    const laid = [...(behind ? [back] : []), ...(ahead ? [fore] : [])];
    fx.state.field.solids = behindFirst ? laid : laid.reverse();
    return { end: pushEnd(f, e), e, asked };
  }
  const at = (b: { e: Enemy; asked: Vec }, share: number): Vec => ({ x: b.e.pos.x + b.asked.x * share, y: b.e.pos.y + b.asked.y * share });
  const near = (got: Vec | undefined, want: Vec): void => {
    expect(got).toBeDefined();
    expect(got!.x).toBeCloseTo(want.x);
    expect(got!.y).toBeCloseTo(want.y);
  };

  it('the premises: the solid at its back alone leaves it the whole push, the solid ahead alone the share of the bed', () => {
    const back = among(true, false);
    near(back.end, at(back, WHOLE));
    const fore = among(false, true);
    near(fore.end, at(fore, ROOM));
  });

  it('with both, the body leaves the one at its back and stops at the one ahead, in either order of the two', () => {
    const one = among(true, true);
    near(one.end, at(one, ROOM));
    const other = among(true, true, false);
    near(other.end, at(other, ROOM));
  });
});

/** The contract's words of a fight under way and of one that is dead (BossStage). */
const FIGHT: BossStage = 'fight';
const DEAD: BossStage = 'dead';

describe('frame.ts l.1387: the wall of a locked ring holds a pushed body while the fight is not dead, and no longer (l.1339, l.1340)', () => {
  /**
   * A body in a fight of the stage with a push on it, `off` from the centre of a locked ring whose wall holds a
   * body's centre ASKED * ROOM from its own: at the centre, the wall leaves a push of ASKED the share of the bed.
   */
  function ringed(stage: BossStage, asked: Vec = { x: 0, y: -ASKED }, off: Vec = { x: NONE, y: NONE }): { end: Vec | undefined; e: Enemy; asked: Vec; state: State } {
    const { fx, f, foe: e, far } = bed();
    // The body, and the ring about it, off both of the field's zero lines: a ring read as about the zero is another ring (l.1390, l.1391).
    e.pos.y -= far;
    e.radius = SIZE;
    sharedStatus(e).push = { ...asked, tick: f.now };
    fx.state.boss = {
      fight: fx.state.fightsDone.length, last: false, card: 'test-card', enemyId: -1, stage, warningUntil: f.now,
      ring: { x: e.pos.x - off.x, y: e.pos.y - off.y, r: SIZE + ASKED * ROOM, locked: true }, open: false, openUntil: f.now, own: {},
    };
    return { end: pushEnd(f, e), e, asked, state: fx.state };
  }

  it('in a fight under way the wall stops it at the share of the bed; in a dead fight it takes the whole push', () => {
    const live = ringed(FIGHT);
    // The premise: the ring's centre is on neither zero line.
    expect(live.e.pos.x).not.toBe(NONE);
    expect(live.e.pos.y).not.toBe(NONE);
    expect(live.end).toBeDefined();
    expect(live.end!.x).toBeCloseTo(live.e.pos.x);
    expect(live.end!.y).toBeCloseTo(live.e.pos.y + live.asked.y * ROOM);
    const dead = ringed(DEAD);
    expect(dead.end).toBeDefined();
    expect(dead.end!.y).toBeCloseTo(dead.e.pos.y + dead.asked.y * WHOLE);
  });

  it('a push of no length stands as one that ends where the body is (l.1394)', () => {
    const none = ringed(FIGHT, { x: NONE, y: NONE });
    expect(none.end).toEqual({ x: none.e.pos.x, y: none.e.pos.y });
  });

  it('a body outside the wall takes the whole of a push that goes inward and none of one that goes outward past the ring (l.1340, l.1397)', () => {
    // Outside: twice as far from the centre as the wall holds a centre, along the field's width.
    const out: Vec = { x: 2 * ASKED * ROOM, y: NONE };
    const inward = ringed(FIGHT, { x: -ASKED, y: NONE }, out);
    expect(inward.end).toBeDefined();
    expect(inward.end!.x).toBeCloseTo(inward.e.pos.x - ASKED);
    expect(inward.end!.y).toBeCloseTo(inward.e.pos.y);
    // Outward and aside by equal parts: its line does not meet the ring.
    const outward = ringed(FIGHT, { x: ASKED, y: ASKED }, out);
    expect(outward.end).toBeDefined();
    expect(outward.end!.x).toBeCloseTo(outward.e.pos.x);
    expect(outward.end!.y).toBeCloseTo(outward.e.pos.y);
  });

  it('a body outside the wall, pushed inward on a line that passes the ring by, goes as far as the point of the line nearest the centre and no further than the push (l.1399; src/sim/enemies/clip.ts l.14 to l.17, the PICK)', () => {
    // Inward and aside by equal parts: the line is nearest the centre at the body's way from it over twice the push's inward part.
    const asked: Vec = { x: -ASKED, y: ASKED };
    const nearOut: Vec = { x: 2 * ASKED * ROOM, y: NONE };
    const share = nearOut.x / (2 * ASKED);
    // The premise: the nearest point lies short of the push's end.
    expect(share).toBeLessThan(WHOLE);
    const near = ringed(FIGHT, asked, nearOut);
    expect(near.end).toBeDefined();
    expect(near.end!.x).toBeCloseTo(near.e.pos.x + asked.x * share);
    expect(near.end!.y).toBeCloseTo(near.e.pos.y + asked.y * share);
    // The enemies' own reading of the same push says the same share.
    expect(clipShare(near.state, near.e, asked)).toBeCloseTo(share);

    const farOut: Vec = { x: 2 * 2 * ASKED, y: NONE };
    // The premise: the nearest point lies beyond the push's end.
    expect(farOut.x / (2 * ASKED)).toBeGreaterThan(WHOLE);
    const far = ringed(FIGHT, asked, farOut);
    expect(far.end).toBeDefined();
    expect(far.end!.x).toBeCloseTo(far.e.pos.x + asked.x * WHOLE);
    expect(far.end!.y).toBeCloseTo(far.e.pos.y + asked.y * WHOLE);
    expect(clipShare(far.state, far.e, asked)).toBeCloseTo(WHOLE);
  });
});
