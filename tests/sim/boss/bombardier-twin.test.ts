// The Bombardier's second body (game-plan/boss-cards/LA6-ashen-citadel.md l.79 to l.85, Crossfire: "Two
// hulking ... wardens sharing one health bar"; l.81 "If any blast from one warden hits the other warden, it
// deals `bombardier.self_blast_share` damage to their shared health bar and drops the struck warden into a
// 1.5 s open stagger"). The role's half of the door (SIGNS B's B1 and B3): the seam `twin`, which lays a part
// that shares the bar and walks it, and `blasted` told which body a blast caught. The frame's half (a hit on
// such a part falls on the boss's bar, the bonus the struck body's alone) is the boss agent's and is proven
// in shared-part.test.ts; here the role stands alone on its fixture, so the bar is read off the first body.
// A signature here is the test's own (no land's card): its seconds, places and lengths are stand-ins.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000).
// Its ground: such a test rides a fixture, well under a second alone, and a whole run on two cores has made a
// file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { kitCardNumber } from '../../../src/data/index';
import type { Enemy, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit, BombardierSeams, Burst, Keg } from '../../../src/sim/boss/bombardier';
import { PART_FORM, partName } from '../../../src/sim/boss/role';
import { at, events, fightOf, hazardById, HEALTH, rideTo, roleFixture, tick, ticks, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<BombardierKit>;

/** The test's own seconds: stand-ins, no number of the game. */
const T = { open: 1, other: 1 / 2 };
/** The name the test's signature gives its second body: a word of the test. */
const NAME = 'second';

const fixture = (seams?: BombardierSeams, strong = false): F => {
  const f = roleFixture((frame) => bombardier(frame, seams ? [{ land: fightOf('Bombardier', strong).land, role: 'Bombardier', name: 'a test', key: 'test', seams }] : []), 'Bombardier', strong);
  // No ride and no stun of the kit's: the Bombardier stands where the fixture laid it, and a blast's seconds are the signature's.
  Object.assign(f.kit, { keepFromL: null, keepToL: null, fleeL: null, stunS: null });
  return f;
};
const own = (f: F) => bombardierOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const share = (f: F) => n(f, 'bombardier.self_blast_share');
/** Walk, in L a tick. */
const stride = (f: F) => (n(f, 'speed_walk') * n(f, 'knight_ride_speed_L_s')) / f.data.stepHz;
/** Run, in L a tick. */
const runStride = (f: F) => (n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s')) / f.data.stepHz;
const parts = (f: F): Enemy[] => f.state.enemies.filter((e) => e.form === PART_FORM && !e.gone);
const twinOf = (f: F): Enemy => {
  const found = parts(f).filter((e) => partName(e) === NAME);
  expect(found).toHaveLength(1);
  return found[0]!;
};
/** Across the ring from where the fixture lays the Bombardier (by the wall, on the ring's right), half way out. */
const across = (f: F): Vec => at(middle(f), Math.PI, f.fight.ring!.r / [f.body, f.body].length);

/** The second body a Keg Lob's ring from the first, toward the ring's middle; the ring between the two: it reaches both. */
const between = (f: F): { twin: Vec; ring: Vec } => {
  const reach = kitCardNumber('Bo1', 'Tell', 'radius_L');
  return { twin: at(f.body.pos, Math.PI, reach), ring: at(f.body.pos, Math.PI, reach / [f.body, f.body].length) };
};

/**
 * A signature that lays a second body the size of the first at a place of the test's and sets every ring of
 * the Keg Lob on a place of the test's (the kit's rings stand on the rider).
 */
function pair(place: (f: F) => { twin: Vec; ring: Vec }, more: BombardierSeams = {}) {
  const told: { attack: string; nth: number; caught: number }[] = [];
  const bursts: Burst[] = [];
  const asked: number[] = [];
  let spot: { twin: Vec; ring: Vec } | null = null;
  const hand = { goal: null as Vec | null, none: false, open: false, run: false };
  const seams: BombardierSeams = {
    twin: (state, _c, _f, body) => {
      asked.push(state.clock.tick);
      if (hand.none) return null;
      return { name: NAME, at: hand.goal ?? spot!.twin, radiusL: body.radius, ...(hand.open ? { open: true as const } : {}), ...(hand.run ? { run: true as const } : {}) };
    },
    rings: (_s, _c, _f, _b, attack, _nth, rings: Keg[]) => (attack === 'lob' ? { rings: rings.map((k) => ({ x: spot!.ring.x, y: spot!.ring.y, r: k.r })) } : null),
    blasted: (_s, _c, _f, _b, blast) => {
      told.push({ attack: blast.attack, nth: blast.nth, caught: blast.caught });
      return { openS: T.open };
    },
    burst: (_s, _c, _f, _b, blast) => {
      bursts.push(blast);
      return null;
    },
    ...more,
  };
  const f = fixture(seams);
  spot = place(f);
  rideTo(f, middle(f));
  return { f, told, bursts, asked, hand };
}

/** Run to the tick the first ring of the Keg Lob bursts. Gives the ring's hazard and the later rings'. */
function toFirstBurst(f: F) {
  untilPhase(f, 'tell', 'lob');
  const rings = () => own(f).blasts.filter((b) => b.attack === 'lob').map((b) => hazardById(f, b.id));
  const first = rings()[0]!;
  until(f, () => f.state.clock.tick >= first.liveAt - 1, 'the tick before the burst');
  const later = rings().slice(1);
  tick(f);
  return { first, later };
}

describe('the Bombardier\'s second body (bombardier.ts, `twin`; LA6-ashen-citadel.md l.79 to l.85)', () => {
  it('no signature, no second body: the plain kit lays no part and its bag holds no `twin`, through its first attack', () => {
    const f = fixture();
    rideTo(f, middle(f));
    untilPhase(f, 'tell', 'lob');
    expect(parts(f)).toEqual([]);
    expect('twin' in own(f)).toBe(false);
  });

  it('`twin` is asked on every tick it is moved; with the first answer a part is laid at the place, once: the boss\'s body and health, the name and the size answered, the frame\'s word `shared`, a body a weapon may aim at', () => {
    const { f, asked } = pair((x) => ({ twin: across(x), ring: across(x) }));
    const from = f.state.clock.tick;
    const count = [f.body, f.body, f.body].length;
    ticks(f, count);
    expect(asked).toEqual(Array.from({ length: count }, (_, k) => from + 1 + k));
    const twin = twinOf(f);
    expect(twin.pos).toEqual(across(f));
    expect(twin).toMatchObject({ body: f.body.body, role: f.body.role, owner: 'boss', radius: f.body.radius, hurtRadius: f.body.radius, targetable: true, contact: false, gone: false });
    expect(twin.ai['shared']).toBe(true);
    expect(twin.ai['open']).not.toBe(true);
    expect(twin.hp).toBe(f.body.hp);
    expect(twin.maxHp).toBe(f.body.maxHp);
    expect(own(f).twin).toMatchObject({ id: twin.id, laid: 1 });
    const spawned = events(f, 'enemySpawned') as Extract<SimEvent, { type: 'enemySpawned' }>[];
    expect(spawned.filter((e) => e.id === twin.id)).toHaveLength(1);
    // It is no helper: a blast kills none, the cap counts none.
    expect(twin.form).not.toBe('helper');
    // The bag is the fight's own, JSON-safe.
    expect(JSON.parse(JSON.stringify(own(f).twin))).toEqual(own(f).twin);
  });

  it('it walks to the place answered at Walk, a stride a tick and no farther than the place; with no answer it stands where it is', () => {
    const { f, hand } = pair((x) => ({ twin: across(x), ring: across(x) }));
    tick(f);
    const twin = twinOf(f);
    const start = { ...twin.pos };
    const strides = [f.body, f.body, f.body, f.body].length;
    // A place some strides and a part of one away, toward the ring's middle.
    hand.goal = at(start, 0, stride(f) * (strides + 1 / [f.body, f.body].length));
    for (let k = 1; k <= strides; k++) {
      tick(f);
      expect(far(twin.pos, start)).toBeCloseTo(stride(f) * k);
      expect(far(twin.prev, start)).toBeCloseTo(stride(f) * (k - 1));
    }
    // No answer: it stands.
    hand.none = true;
    const stood = { ...twin.pos };
    ticks(f, strides);
    expect(twin.pos).toEqual(stood);
    expect(twin.vel).toEqual({ x: 0, y: 0 });
    // An answer again: the last stride is the part that is left, and it stands on the place.
    hand.none = false;
    tick(f);
    expect(far(twin.pos, hand.goal)).toBeCloseTo(0);
    tick(f);
    expect(far(twin.pos, hand.goal)).toBeCloseTo(0);
    expect(parts(f)).toHaveLength(1);
  });

  it('a slow on the second body shortens its stride as it does the first\'s (Enemy.slowMult)', () => {
    const { f, hand } = pair((x) => ({ twin: across(x), ring: across(x) }));
    tick(f);
    const twin = twinOf(f);
    const start = { ...twin.pos };
    hand.goal = middle(f);
    twin.slowMult = 1 / [f.body, f.body].length;
    tick(f);
    expect(far(twin.pos, start)).toBeCloseTo(stride(f) * twin.slowMult);
  });
});

describe('two words more of `twin`\'s answer (SIGNS B, Dec 4, 2026, 4:44 AM MT; LA6-ashen-citadel.md l.76, l.77)', () => {
  it('`run`: on that tick it goes at Run in the place of Walk (l.77 "both wardens break into a heavy clanking jog outward at Run speed"), its slow on it, and at Walk again on a tick without the word', () => {
    const { f, hand } = pair((x) => ({ twin: across(x), ring: across(x) }));
    tick(f);
    const twin = twinOf(f);
    hand.goal = middle(f);
    expect(runStride(f)).toBeGreaterThan(stride(f));
    hand.run = true;
    let from = { ...twin.pos };
    tick(f);
    expect(far(twin.pos, from)).toBeCloseTo(runStride(f));
    twin.slowMult = 1 / [f.body, f.body].length;
    from = { ...twin.pos };
    tick(f);
    expect(far(twin.pos, from)).toBeCloseTo(runStride(f) * twin.slowMult);
    twin.slowMult = 1;
    hand.run = false;
    from = { ...twin.pos };
    tick(f);
    expect(far(twin.pos, from)).toBeCloseTo(stride(f));
    // No farther than the place, at Run too.
    hand.run = true;
    hand.goal = at(twin.pos, 0, runStride(f) / [f.body, f.body].length);
    tick(f);
    expect(far(twin.pos, hand.goal)).toBeCloseTo(0);
  });

  it('`open`: on that tick the second body stands open (the frame\'s word `ai.open`) and stands still, with no seconds of its own (l.76, l.77 "2.0 s open for both wardens"); shut and walking on the first tick without the word', () => {
    const { f, hand } = pair((x) => ({ twin: across(x), ring: across(x) }));
    tick(f);
    const twin = twinOf(f);
    hand.goal = middle(f);
    const before = own(f).twin!.openUntil;
    hand.open = true;
    const stood = { ...twin.pos };
    const count = [f.body, f.body, f.body].length;
    for (let k = 0; k < count; k++) {
      tick(f);
      expect(twin.ai['open']).toBe(true);
      expect(twin.pos).toEqual(stood);
    }
    expect(own(f).twin!.openUntil).toBe(before);
    // The fight's own word is the first body's: the second's word opens nothing of it.
    expect(f.fight.open).toBe(false);
    hand.open = false;
    tick(f);
    expect(twin.ai['open']).not.toBe(true);
    expect(far(twin.pos, stood)).toBeCloseTo(stride(f));
  });

  it('a blast that catches it while it stands open by the signature\'s word takes its share and stuns no more, as the first body\'s in an opening', () => {
    const { f, told, hand } = pair((x) => ({ twin: across(x), ring: across(x) }));
    hand.open = true;
    toFirstBurst(f);
    const twin = twinOf(f);
    expect(own(f).blasted).toBe(1);
    expect(f.body.hp).toBeCloseTo(HEALTH * (1 - share(f)));
    expect(told).toEqual([]);
    expect(own(f).twin!.openUntil).toBeLessThanOrEqual(f.state.clock.tick);
    hand.open = false;
    tick(f);
    expect(twin.ai['open']).not.toBe(true);
  });
});

describe('a blast that catches the second body (bombardier.ts, `light`; LA6-ashen-citadel.md l.81)', () => {
  it('the second body alone: the bar loses the share once, `blasted` is told its id, it alone stands open for the seconds and stands still, the first body\'s loop goes on, and `burst` says which was caught', () => {
    const { f, told, bursts, hand } = pair((x) => ({ twin: across(x), ring: across(x) }));
    const { first, later } = toFirstBurst(f);
    const twin = twinOf(f);
    const tickOf = f.state.clock.tick;
    expect(told).toEqual([{ attack: 'lob', nth: 0, caught: twin.id }]);
    expect(f.body.hp).toBeCloseTo(HEALTH * (1 - share(f)));
    expect(own(f).blasted).toBe(1);
    // The struck body's alone: the fight's own word stays the first body's.
    expect(twin.ai['open']).toBe(true);
    expect(f.fight.open).toBe(false);
    expect(own(f).twin!.openUntil).toBe(tickOf + f.ctx.ticks(T.open));
    // The loop is the first body's: nothing of it is cut.
    expect(own(f).phase).not.toBe('beat');
    expect(own(f).attack).toBe('lob');
    expect(later.length).toBeGreaterThan(0);
    for (const h of later) expect(h.phase).not.toBe('spent');
    expect(first.phase).toBe('live');
    // Open, it stands, whatever place is answered.
    hand.goal = middle(f);
    const stood = { ...twin.pos };
    // The later rings of the same attack catch it again where it stands: a share each, and its stand is no longer for them.
    until(f, () => f.state.clock.tick >= own(f).twin!.openUntil - 1, 'the last tick it stands open');
    expect(twin.ai['open']).toBe(true);
    expect(twin.pos).toEqual(stood);
    expect(own(f).twin!.openUntil).toBe(tickOf + f.ctx.ticks(T.open));
    // On the tick its stand ends it is shut and walks again.
    tick(f);
    expect(twin.ai['open']).not.toBe(true);
    expect(far(twin.pos, stood)).toBeCloseTo(stride(f));
    const burstOfFirst = bursts.find((b) => b.attack === 'lob' && b.nth === 0)!;
    expect(burstOfFirst).toMatchObject({ self: false, twin: true });
  });

  it('a blast that catches it while it stands open takes its share and opens it no longer', () => {
    const { f, told } = pair((x) => ({ twin: across(x), ring: across(x) }));
    const { first, later } = toFirstBurst(f);
    const twin = twinOf(f);
    const until0 = own(f).twin!.openUntil;
    const second = later[0]!;
    // The test's stand outlasts the gap between two throws.
    expect(second.liveAt).toBeLessThan(until0);
    until(f, () => f.state.clock.tick >= second.liveAt, 'the second ring\'s burst');
    expect(told.map((x) => x.nth)).toEqual([0]);
    expect(own(f).blasted).toBe([first, second].length);
    expect(f.body.hp).toBeCloseTo(HEALTH * (1 - share(f) * own(f).blasted));
    expect(own(f).twin!.openUntil).toBe(until0);
    expect(twin.ai['open']).toBe(true);
  });

  it('both bodies in one blast: one share (one blast, one bar), `blasted` asked of each body, each stands open on its own', () => {
    const { f, told, bursts } = pair(between);
    toFirstBurst(f);
    const twin = twinOf(f);
    expect(told).toEqual([{ attack: 'lob', nth: 0, caught: f.body.id }, { attack: 'lob', nth: 0, caught: twin.id }]);
    expect(own(f).blasted).toBe(1);
    expect(f.body.hp).toBeCloseTo(HEALTH * (1 - share(f)));
    expect(f.fight.open).toBe(true);
    expect(twin.ai['open']).toBe(true);
    // The first body's stun is the kit's own path: its loop is cut.
    expect(own(f)).toMatchObject({ phase: 'beat' });
    until(f, () => bursts.length > 0, 'the strike\'s end');
    expect(bursts[0]).toMatchObject({ self: true, twin: true });
  });

  it('the first body alone, with a second on the field: `blasted` is told the first body\'s id, and the second stands shut', () => {
    const { f, told, bursts } = pair((x) => ({ twin: across(x), ring: { ...x.body.pos } }));
    toFirstBurst(f);
    const twin = twinOf(f);
    expect(told).toEqual([{ attack: 'lob', nth: 0, caught: f.body.id }]);
    expect(f.fight.open).toBe(true);
    expect(twin.ai['open']).not.toBe(true);
    until(f, () => bursts.length > 0, 'the strike\'s end');
    expect(bursts[0]!.self).toBe(true);
    expect('twin' in bursts[0]!).toBe(false);
  });

  it('seconds a body: the signature answers by the id it is told (the other warden\'s seconds, the thrower\'s own)', () => {
    const { f } = pair(between, { blasted: (_s, _c, fight, _b, blast) => ({ openS: blast.caught === fight.enemyId ? T.other : T.open }) });
    toFirstBurst(f);
    const tickOf = f.state.clock.tick;
    expect(f.fight.openUntil).toBe(tickOf + f.ctx.ticks(T.other));
    expect(own(f).twin!.openUntil).toBe(tickOf + f.ctx.ticks(T.open));
  });

  it('no seconds named (no answer and no stun of the kit\'s): the share alone, and the second body stands shut', () => {
    const { f } = pair((x) => ({ twin: across(x), ring: across(x) }), { blasted: () => null });
    toFirstBurst(f);
    expect(own(f).blasted).toBe(1);
    expect(twinOf(f).ai['open']).not.toBe(true);
  });

  it('a Rise again closes the second body\'s opening with the first\'s (LR34): it stays on the field, shut', () => {
    const { f } = pair((x) => ({ twin: across(x), ring: across(x) }));
    toFirstBurst(f);
    const twin = twinOf(f);
    expect(twin.ai['open']).toBe(true);
    f.role.rest!(f.state, f.ctx, f.fight, f.body, T.other);
    expect(twin.ai['open']).not.toBe(true);
    expect(own(f).twin!.openUntil).toBeLessThanOrEqual(f.state.clock.tick);
    tick(f);
    expect(twin.gone).toBe(false);
    expect(twin.ai['open']).not.toBe(true);
    expect(parts(f)).toHaveLength(1);
  });

  it('a Freeze on the second body holds its walk, and its opening is longer by the hold (LR67, as the first body\'s)', () => {
    const { f, hand } = pair((x) => ({ twin: across(x), ring: across(x) }));
    tick(f);
    const twin = twinOf(f);
    hand.goal = middle(f);
    const held = [f.body, f.body, f.body].length;
    twin.stunUntil = f.state.clock.tick + 1 + held;
    const stood = { ...twin.pos };
    ticks(f, held);
    expect(twin.pos).toEqual(stood);
    tick(f);
    expect(far(twin.pos, stood)).toBeCloseTo(stride(f));
    // Open, and frozen for some ticks of it.
    hand.goal = null;
    hand.none = true;
    toFirstBurst(f);
    const end = own(f).twin!.openUntil;
    twin.stunUntil = f.state.clock.tick + 1 + held;
    ticks(f, held);
    expect(own(f).twin!.openUntil).toBe(end + held);
  });
});
