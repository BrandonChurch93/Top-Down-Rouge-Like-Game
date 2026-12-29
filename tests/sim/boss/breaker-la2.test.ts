// Crossed Graft, the signature of the Hollow Sentinel, the Breaker of Blackwood Weald (land 2):
// game-plan/boss-cards/LA2-blackwood-weald.md l.31 to l.37. The seam after the Quake Stomp's recovery, the two
// crossings, the open hold in place of the next plain rest, and the seam that is not offered.
// Every expected number is read from the settings.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { CROSSED_GRAFT_KEY, SEAM_ID, SEAM_KIND, SEAM_STATES, crossedGraft, graftOwn } from '../../../src/sim/boss/breaker-la2';
import { groundStrays, groundsOf, solidCircle } from '../../../src/sim/contract/index';
import type { FightGround, LevelId, Solid, Vec } from '../../../src/sim/contract/index';
import { NEAR, bossBody, bossFixture, enter, hit, momentOf, moments, own, phaseLog, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** A hit a test builds: any amount under the boss's health; no number of the game. */
const HIT = 10;
const LAND = crossedGraft().land;

/** The Hollow Sentinel in its ring, plain or stronger: the first such fight of the land. */
function sentinel(strong = false): BossFixture {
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

function ringOf(f: BossFixture): { x: number; y: number; r: number } {
  return f.state.boss!.ring!;
}

/** The fill of the graft in seconds, in the fight's first loop and after it. */
function fillS(f: BossFixture, first: boolean): number {
  return f.data.number('sentinel.graft.tell_s') + (first ? f.data.number('boss_first_loop_extra_tell_s') : 0);
}

/**
 * The tick the Quake Stomp's recovery ends, with the Sentinel and the rider where the test puts them: the
 * graft locks on it, or does not.
 */
function endQuake(f: BossFixture, sentinelAt: Vec, riderAt: Vec): void {
  until(f, () => own(f).phase === 'recovery' && own(f).attack === 'quake' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the Quake Stomp\'s recovery');
  const b = bossBody(f);
  b.pos = { ...sentinelAt };
  b.prev = { ...sentinelAt };
  rideTo(f, riderAt);
  tick(f);
}

/** The Sentinel two body widths west of the ring's middle and the rider on the middle: the seam is offered east of him. */
function offered(f: BossFixture): { rider: Vec; mid: Vec } {
  const ring = ringOf(f);
  const rider = { x: ring.x, y: ring.y };
  endQuake(f, { x: ring.x - 4 * bossBody(f).radius, y: ring.y }, rider);
  expect(own(f).phase).toBe('sign');
  return { rider, mid: { x: rider.x + f.data.number('sentinel.graft.reach_L'), y: rider.y } };
}

/** How near a place comes to the straight line between two others. */
function offLine(p: Vec, a: Vec, b: Vec): number {
  const ex = b.x - a.x;
  const ey = b.y - a.y;
  const len2 = ex * ex + ey * ey;
  const t = len2 > 0 ? Math.min(1, Math.max(0, ((p.x - a.x) * ex + (p.y - a.y) * ey) / len2)) : 0;
  return Math.hypot(p.x - (a.x + ex * t), p.y - (a.y + ey * t));
}

/** Ride straight from where the rider is toward a place, a tick's stride at the base speed a tick, until he is there. Gives the ticks it took. */
function ride(f: BossFixture, to: Vec): number {
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  let n = 0;
  for (;;) {
    const p = f.state.rider.pos;
    const d = Math.hypot(to.x - p.x, to.y - p.y);
    if (d <= NEAR) return n;
    const step = Math.min(stride, d);
    rideTo(f, { x: p.x + ((to.x - p.x) / d) * step, y: p.y + ((to.y - p.y) / d) * step });
    tick(f);
    n += 1;
    if (own(f).phase !== 'sign') return n;
  }
}

describe('Crossed Graft: the seam (LA2-blackwood-weald.md l.32)', () => {
  it('is locked as the Quake Stomp\'s recovery ends: sentinel.graft.seam_L long, its middle sentinel.graft.reach_L from the rider, square across the line from the Sentinel to him, and filled for sentinel.graft.tell_s with the first loop\'s extension', () => {
    const f = sentinel();
    const n = f.data.number;
    const { rider, mid } = offered(f);
    const g = graftOwn(f.state.boss!);
    expect(own(f).sign).toBe(crossedGraft().name);
    expect(g.shown).toBe(true);
    expect(g.crossings).toBe(0);
    const half = n('sentinel.graft.seam_L') / 2;
    const ends = [{ x: g.seam.x0, y: g.seam.y0 }, { x: g.seam.x1, y: g.seam.y1 }].sort((a, b) => a.y - b.y);
    expect(ends[0]!.x).toBeCloseTo(mid.x);
    expect(ends[0]!.y).toBeCloseTo(mid.y - half);
    expect(ends[1]!.x).toBeCloseTo(mid.x);
    expect(ends[1]!.y).toBeCloseTo(mid.y + half);
    expect(Math.hypot(mid.x - rider.x, mid.y - rider.y)).toBeCloseTo(n('sentinel.graft.reach_L'));
    expect(g.until - g.from).toBe(f.ctx.ticks(fillS(f, true)));
    expect(g.from).toBe(f.state.clock.tick);
    expect(own(f).until).toBe(g.until);
    // What it shows (the contract's B11, E15): the signature's own word for its beat, over the fill.
    expect(f.state.boss!.pose).toBe('graft');
    expect(bossBody(f).act).toMatchObject({ state: 'move', since: g.from, until: g.until, card: '' });
  });

  it('is no danger and no wall: no mark of the fight is made, the Sentinel stands closed, and with no crossing the loop goes on to its opening as the fill ends', () => {
    const f = sentinel();
    offered(f);
    const stood = { ...bossBody(f).pos };
    const log = phaseLog(f, () => {
      if (own(f).phase !== 'sign') return true;
      expect(f.state.hazards.filter((h) => h.phase !== 'spent')).toEqual([]);
      expect(f.state.boss!.open).toBe(false);
      expect(bossBody(f).pos).toEqual(stood);
      return false;
    });
    expect(log.map((p) => [p.phase, p.attack, p.ticks])).toEqual([['sign', 'quake', f.ctx.ticks(fillS(f, true))]]);
    expect(own(f).phase).toBe('opening');
    expect(own(f).sign).toBe('');
    expect(graftOwn(f.state.boss!).shown).toBe(false);
    // No solid is stood on the floor for it.
    expect(f.state.field.solids ?? []).toEqual([]);
  });

  it('the second loop\'s fill is the plain sentinel.graft.tell_s', () => {
    const f = sentinel();
    offered(f);
    until(f, () => own(f).loop === 1, 'the second loop');
    offered(f);
    const g = graftOwn(f.state.boss!);
    expect(g.until - g.from).toBe(f.ctx.ticks(fillS(f, false)));
  });

  it('lies between the two where the floor beyond the rider is not clear, and is not offered where the Sentinel stands a body of his from him by the wall, no way round him clear of both: the plain loop plays', () => {
    const f = sentinel();
    const ring = ringOf(f);
    const n = f.data.number;
    const body = n('rider_body_radius_L');
    // The rider by the east wall, the Sentinel on the ring's middle: beyond him lies the wall.
    const rider = { x: ring.x + ring.r - body, y: ring.y };
    endQuake(f, { x: ring.x, y: ring.y }, rider);
    expect(own(f).phase).toBe('sign');
    const g = graftOwn(f.state.boss!);
    expect((g.seam.x0 + g.seam.x1) / 2).toBeCloseTo(rider.x - n('sentinel.graft.reach_L'));
    expect((g.seam.y0 + g.seam.y1) / 2).toBeCloseTo(rider.y);
    // The next loop: the Sentinel stands a rider's body from him as well, so no floor between them is clear of
    // it; and no seam to a side of him lies inside the wall and clear of the Sentinel's body both.
    until(f, () => own(f).loop === 1, 'the second loop');
    endQuake(f, { x: rider.x - bossBody(f).radius - 2 * body, y: ring.y }, rider);
    expect(own(f).phase).toBe('opening');
    expect(graftOwn(f.state.boss!).shown).toBe(false);
  });

  // The keeper's row O2623 (the lead's bb25 of Dec 10, 2026, 3:22 AM MT: "the seam is tried at two places only
  // ... a rider at the wall seldom sees it ... CURE: more places tried round the rider"). Until it no seam was
  // offered here and the plain loop played.
  it('lies to a side of him where neither the floor beyond the rider nor the ride between the two is clear: the rider by the wall, the Sentinel\'s rim on the place the ride between them would turn at', () => {
    const f = sentinel();
    const ring = ringOf(f);
    const n = f.data.number;
    const body = n('rider_body_radius_L');
    const reach = n('sentinel.graft.reach_L');
    // The rider by the east wall: beyond him lies the wall. The Sentinel west of him, its rim on the turn of
    // the ride between the two (sentinel.graft.reach_L and one body of his from him): that ride is not clear of it.
    const rider = { x: ring.x + ring.r - body, y: ring.y };
    const at = { x: rider.x - (reach + body) - bossBody(f).radius, y: ring.y };
    endQuake(f, at, rider);
    expect(own(f).phase).toBe('sign');
    const g = graftOwn(f.state.boss!);
    expect(g.shown).toBe(true);
    const a = { x: g.seam.x0, y: g.seam.y0 };
    const b = { x: g.seam.x1, y: g.seam.y1 };
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    // l.32: the card's length, its middle sentinel.graft.reach_L from him, square across his way to it.
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeCloseTo(n('sentinel.graft.seam_L'));
    expect(Math.hypot(mid.x - rider.x, mid.y - rider.y)).toBeCloseTo(reach);
    expect((mid.x - rider.x) * (b.x - a.x) + (mid.y - rider.y) * (b.y - a.y)).toBeCloseTo(0);
    // To a side: off the line from the Sentinel to him, which runs east here.
    expect(Math.abs(mid.y - rider.y)).toBeGreaterThan(body);
    // l.32 "on clear floor", l.35 "one clear out-and-back path": the seam's ends and the turn one body of his
    // beyond its middle lie inside the wall by his body, and the seam and the ride out keep clear of the
    // Sentinel's body by his own.
    const turn = { x: rider.x + ((mid.x - rider.x) / reach) * (reach + body), y: rider.y + ((mid.y - rider.y) / reach) * (reach + body) };
    for (const q of [a, b, turn]) expect(Math.hypot(q.x - ring.x, q.y - ring.y)).toBeLessThanOrEqual(ring.r - body + NEAR);
    const keep = bossBody(f).radius + body;
    expect(offLine(at, a, b)).toBeGreaterThanOrEqual(keep - NEAR);
    expect(offLine(at, rider, turn)).toBeGreaterThanOrEqual(keep - NEAR);
  });

  it('is not offered where no way round him is clear, and the plain loop plays: solids of the test\'s own stand round him, a body of his apart, at the seam\'s distance', () => {
    const f = sentinel();
    const ring = ringOf(f);
    const n = f.data.number;
    const body = n('rider_body_radius_L');
    const reach = n('sentinel.graft.reach_L');
    const rider = { x: ring.x, y: ring.y };
    // As many as stand a body of his apart on the round of the seam's distance about him: a count of the test's own.
    const count = Math.ceil((2 * Math.PI * reach) / body);
    f.state.field.solids = Array.from({ length: count }, (_, i): Solid => ({
      id: i + 1, class: 'small',
      shape: solidCircle(rider.x + Math.cos((2 * Math.PI * i) / count) * reach, rider.y + Math.sin((2 * Math.PI * i) / count) * reach, body),
    }));
    endQuake(f, { x: ring.x - (ring.r - bossBody(f).radius), y: ring.y }, rider);
    expect(own(f).phase).toBe('opening');
    expect(graftOwn(f.state.boss!).shown).toBe(false);
  });

  it('a solid on the ride out takes the seam to the other side', () => {
    const f = sentinel();
    const ring = ringOf(f);
    const n = f.data.number;
    const rider = { x: ring.x, y: ring.y };
    // A solid of the test's own on the seam's place beyond the rider.
    const prop: Solid = { id: 1, class: 'small', shape: solidCircle(ring.x + n('sentinel.graft.reach_L'), ring.y, n('rider_body_radius_L')) };
    f.state.field.solids = [prop];
    const west = { x: ring.x - (ring.r - bossBody(f).radius), y: ring.y };
    endQuake(f, west, rider);
    expect(own(f).phase).toBe('sign');
    const g = graftOwn(f.state.boss!);
    expect((g.seam.x0 + g.seam.x1) / 2).toBeCloseTo(rider.x - n('sentinel.graft.reach_L'));
  });
});

describe('Crossed Graft: the crossings (l.33, l.34)', () => {
  it('a ride across the seam and back before the fill ends opens the Sentinel for sentinel.graft.open_s as the fill ends; the kit\'s opening follows on the plain body', () => {
    const f = sentinel();
    const n = f.data.number;
    const { rider, mid } = offered(f);
    const g = graftOwn(f.state.boss!);
    const fill = g.until - g.from;
    // Out past the seam by a rider's body, and back to where he stood.
    let rode = ride(f, { x: mid.x + n('rider_body_radius_L'), y: mid.y });
    expect(g.crossings).toBe(1);
    rode += ride(f, rider);
    expect(g.crossings).toBe(2);
    // One clear out-and-back ride at the base speed, inside the fill.
    expect(rode).toBeLessThan(fill);
    expect(own(f).phase).toBe('sign');
    expect(f.state.boss!.open).toBe(false);
    const log = phaseLog(f, () => own(f).loop === 1);
    expect(log.map((p) => [p.phase, p.attack, p.ticks])).toEqual([
      ['sign', 'quake', fill - rode],
      ['earned', 'quake', f.ctx.ticks(n('sentinel.graft.open_s'))],
      ['opening', 'quake', f.ctx.ticks(n('boss_opening_s'))],
    ]);
  });

  it('it takes the opening bonus in the hold, and the hold is named by its signature', () => {
    const f = sentinel();
    const n = f.data.number;
    const { rider, mid } = offered(f);
    ride(f, { x: mid.x + n('rider_body_radius_L'), y: mid.y });
    ride(f, rider);
    until(f, () => own(f).phase === 'earned', 'the hold');
    expect(own(f).sign).toBe(crossedGraft().name);
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.boss!.pose).toBe('graftSplit');
    expect(f.state.boss!.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(n('sentinel.graft.open_s')));
    expect(hit(f, HIT).dealt).toBeCloseTo(HIT * (1 + n('open_bonus_boss')));
    expect(graftOwn(f.state.boss!).shown).toBe(false);
  });

  it('a ride across with no return earns nothing', () => {
    const f = sentinel();
    const { mid } = offered(f);
    ride(f, { x: mid.x + f.data.number('rider_body_radius_L'), y: mid.y });
    expect(graftOwn(f.state.boss!).crossings).toBe(1);
    until(f, () => own(f).phase !== 'sign', 'the end of the fill');
    expect(own(f).phase).toBe('opening');
  });

  // The lead's ruling of Dec 10, 2026, 3:22 AM MT (bb25), on l.34 "Ride across the marked seam, turn on clear
  // ground, and cross it back" and l.33 "thin pale roots follow under the horse": "a crossing counts only
  // once his whole body is beyond the line (his place one rider body radius past it)".
  it('a crossing counts only once his whole body is beyond the line: a ride that takes his place over the seam by half his body, and back, crosses nothing and earns nothing', () => {
    const f = sentinel();
    const { rider, mid } = offered(f);
    const g = graftOwn(f.state.boss!);
    const first = { ...groundsOf(f.state.boss!)[0]! };
    ride(f, { x: mid.x + f.data.number('rider_body_radius_L') / 2, y: mid.y });
    expect(g.crossings).toBe(0);
    ride(f, rider);
    expect(g.crossings).toBe(0);
    expect(groundsOf(f.state.boss!)).toEqual([first]);
    until(f, () => own(f).phase !== 'sign', 'the end of the fill');
    expect(own(f).phase).toBe('opening');
  });

  it('each crossing is counted on the tick his place is one rider_body_radius_L past the line, out and back, and on no tick before', () => {
    const f = sentinel();
    const body = f.data.number('rider_body_radius_L');
    const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
    const { rider, mid } = offered(f);
    const g = graftOwn(f.state.boss!);
    // Out to two bodies past the seam, and back to where he stood: a tick's stride a tick.
    for (const [to, before, sign] of [[{ x: mid.x + 2 * body, y: mid.y }, 0, 1], [rider, 1, -1]] as const) {
      let counted = 0;
      for (;;) {
        const p = f.state.rider.pos;
        const d = Math.hypot(to.x - p.x, to.y - p.y);
        if (d <= NEAR) break;
        const step = Math.min(stride, d);
        rideTo(f, { x: p.x + ((to.x - p.x) / d) * step, y: p.y + ((to.y - p.y) / d) * step });
        tick(f);
        // How far his place lies past the line, on the side he rides to.
        const past = (f.state.rider.pos.x - mid.x) * sign;
        if (past < body - NEAR) expect(g.crossings).toBe(before);
        if (past > body + NEAR) {
          expect(g.crossings).toBe(before + 1);
          counted += 1;
        }
      }
      expect(counted).toBeGreaterThan(0);
    }
    expect(g.crossings).toBe(SEAM_STATES.length);
  });

  it('a return that stops with his body still on the line is no return: out whole, back over the line by half his body, out whole again and back whole is the first crossing and then the one return', () => {
    const f = sentinel();
    const body = f.data.number('rider_body_radius_L');
    const { rider, mid } = offered(f);
    const g = graftOwn(f.state.boss!);
    ride(f, { x: mid.x + body, y: mid.y });
    expect(g.crossings).toBe(1);
    ride(f, { x: mid.x - body / 2, y: mid.y });
    expect(g.crossings).toBe(1);
    ride(f, { x: mid.x + body, y: mid.y });
    expect(g.crossings).toBe(1);
    ride(f, rider);
    expect(g.crossings).toBe(2);
  });

  it('what it says (beats.ts, sayMoment): the end of the hold, once, on the tick the Sentinel closes, on the plain body and on the stronger; a fill with no return says nothing', () => {
    for (const strong of [false, true]) {
      const f = sentinel(strong);
      const n = f.data.number;
      const give = momentOf(f, /end of the Crossed Graft opening/);
      const { rider, mid } = offered(f);
      ride(f, { x: mid.x + n('rider_body_radius_L'), y: mid.y });
      ride(f, rider);
      until(f, () => own(f).phase === 'earned', 'the hold');
      const from = f.state.clock.tick;
      until(f, () => {
        if (own(f).phase === 'earned') expect(moments(f, give)).toEqual([]);
        return own(f).phase !== 'earned';
      }, 'the end of the hold');
      expect(f.state.clock.tick).toBe(from + f.ctx.ticks(n('sentinel.graft.open_s')));
      expect(moments(f, give)).toEqual([{ moment: give, tick: f.state.clock.tick }]);
      // The kit's own opening, which follows on the plain body, says none of it as it ends.
      until(f, () => own(f).loop === 1, 'the second loop');
      expect(moments(f, give)).toHaveLength(1);
      const g = sentinel(strong);
      const out = offered(g);
      ride(g, { x: out.mid.x + n('rider_body_radius_L'), y: out.mid.y });
      until(g, () => own(g).loop === 1, 'the second loop');
      expect(moments(g, give)).toEqual([]);
    }
  });

  it('what it says as the seam is locked (beats.ts, sayBeat; the sound\'s B632, game-plan/sound/cues.tsv l.934, "tell of the signature Crossed Graft"): one tell of no hazard under the signature\'s name, at the Sentinel, going live as the fill ends; once a loop; nothing where no seam is offered', () => {
    const name = crossedGraft().name;
    const tells = (f: BossFixture): unknown[] => f.ctx.events.filter((e) => e.type === 'attackBeat' && e.attack === name);
    for (const strong of [false, true]) {
      const f = sentinel(strong);
      expect(tells(f)).toEqual([]);
      offered(f);
      const body = bossBody(f);
      const g = graftOwn(f.state.boss!);
      const first = { type: 'attackBeat', id: body.id, hazard: -1, body: body.body, attack: name, class: 'none', beat: 'tell', pos: { ...body.pos }, liveAt: g.until, tick: g.from };
      expect(tells(f)).toEqual([first]);
      // Nothing more of it through the fill and the rest of the loop; the next loop's seam says its own.
      until(f, () => own(f).loop === 1, 'the second loop');
      expect(tells(f)).toEqual([first]);
      offered(f);
      const again = graftOwn(f.state.boss!);
      expect(tells(f)).toEqual([first, { ...first, pos: { ...body.pos }, liveAt: again.until, tick: again.from }]);
      expect(again.until - again.from).toBe(f.ctx.ticks(fillS(f, false)));
    }
    // No seam offered (the Sentinel a rider's body from a rider by the wall): no tell is said.
    const f = sentinel();
    const ring = ringOf(f);
    const body = f.data.number('rider_body_radius_L');
    const rider = { x: ring.x + ring.r - body, y: ring.y };
    endQuake(f, { x: rider.x - bossBody(f).radius - 2 * body, y: ring.y }, rider);
    expect(own(f).phase).toBe('opening');
    expect(tells(f)).toEqual([]);
  });

  it('a ride round the seam\'s end is no crossing: out through the seam and back round its end earns nothing, and so does a ride round it both ways', () => {
    const f = sentinel();
    const n = f.data.number;
    const { rider, mid } = offered(f);
    const body = n('rider_body_radius_L');
    const past = n('sentinel.graft.seam_L') / 2 + body;
    ride(f, { x: mid.x + body, y: mid.y });
    expect(graftOwn(f.state.boss!).crossings).toBe(1);
    // Along the far side past the seam's end, and back over its line there.
    ride(f, { x: mid.x + body, y: mid.y + past });
    ride(f, { x: mid.x - body, y: mid.y + past });
    expect(graftOwn(f.state.boss!).crossings).toBe(1);
    until(f, () => own(f).phase !== 'sign', 'the end of the fill');
    expect(own(f).phase).toBe('opening');
    // The next loop: round the end out, and round it back.
    until(f, () => own(f).loop === 1, 'the second loop');
    rideTo(f, rider);
    const again = offered(f);
    ride(f, { x: again.mid.x - body, y: again.mid.y + past });
    ride(f, { x: again.mid.x + body, y: again.mid.y + past });
    ride(f, { x: again.mid.x - body, y: again.mid.y + past });
    expect(graftOwn(f.state.boss!).crossings).toBe(0);
  });

  it('on the stronger body the hold stands in place of the rest before the Twin Charge; with no return the rest plays', () => {
    const n0 = (f: BossFixture) => f.data.number;
    const rest = (f: BossFixture) => f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[LAND - 1]!);
    {
      const f = sentinel(true);
      const n = n0(f);
      const { rider, mid } = offered(f);
      const fill = graftOwn(f.state.boss!).until - graftOwn(f.state.boss!).from;
      const rode = ride(f, { x: mid.x + n('rider_body_radius_L'), y: mid.y }) + ride(f, rider);
      const log = phaseLog(f, () => own(f).attack === 'twin');
      expect(log.map((p) => [p.phase, p.attack, p.ticks])).toEqual([
        ['sign', 'quake', fill - rode],
        ['earned', 'quake', f.ctx.ticks(n('sentinel.graft.open_s'))],
      ]);
      expect(own(f).phase).toBe('tell');
    }
    {
      const f = sentinel(true);
      offered(f);
      const fill = graftOwn(f.state.boss!).until - graftOwn(f.state.boss!).from;
      const log = phaseLog(f, () => own(f).attack === 'twin');
      expect(log.map((p) => [p.phase, p.attack, p.ticks])).toEqual([
        ['sign', 'quake', fill],
        ['rest', 'quake', rest(f)],
      ]);
      expect(own(f).phase).toBe('tell');
    }
  });

  it('a Rise again in the fill takes the seam off the floor, and the loop starts again', () => {
    const f = sentinel();
    offered(f);
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(graftOwn(f.state.boss!).shown).toBe(false);
    expect(own(f).sign).toBe('');
    until(f, () => own(f).phase === 'tell', 'the next tell');
    expect(own(f).attack).toBe('charge');
    expect(own(f).step).toBe(0);
  });

  it('the Breaker of another land lays no graft', () => {
    const f = bossFixture();
    enter(f, 1);
    expect(f.state.boss!.own[CROSSED_GRAFT_KEY]).toBeUndefined();
    const log = phaseLog(f, () => own(f).loop === 1);
    expect(log.some((p) => p.phase === 'sign')).toBe(false);
  });
});

// kit/REQUESTS.md R26, the mapper's row O275: the seam stood in fight.own['breaker.la2'] alone, which the
// picture does not read, so it was unseen in a run. It is said among the fight's grounds (the contract's
// BossFight.grounds, FightGround), in the form the contract's guard holds (groundStrays), on every tick.
describe('Crossed Graft: the seam among the fight\'s grounds (the contract\'s BossFight.grounds; R26)', () => {
  /** The fight's grounds as they stand, the guard asked on the way: the form holds on this tick. */
  function grounds(f: BossFixture): readonly FightGround[] {
    expect(groundStrays(f.state.boss, f.state.clock.tick)).toEqual([]);
    return groundsOf(f.state.boss);
  }

  /** The side of the seam's line a place lies on, as FightGround.side words it (types.ts). */
  function sideOf(g: FightGround, p: Vec): number {
    if (g.shape.kind !== 'capsule') throw new Error('the seam is no line');
    return Math.sign((g.shape.x1 - g.shape.x0) * (p.y - g.shape.y0) - (g.shape.y1 - g.shape.y0) * (p.x - g.shape.x0));
  }

  it('is one ground from the tick it is locked: its kind the seam\'s word, a line between the seam\'s two ends, shown from the lock to the fill\'s end, in its first state, its side the rider\'s (l.32 "light the nearer side\'s ticks first")', () => {
    const f = sentinel();
    const { rider } = offered(f);
    const g = graftOwn(f.state.boss!);
    const list = grounds(f);
    expect(list.length).toBe(1);
    const seam = list[0]!;
    expect(seam).toEqual({ id: SEAM_ID, kind: SEAM_KIND, shape: { kind: 'capsule', ...g.seam, r: 0 }, since: g.from, until: g.until, side: sideOf(seam, rider) });
    expect(Math.abs(seam.side!)).toBe(1);
    expect(seam.since).toBe(f.state.clock.tick);
    expect('state' in seam).toBe(false);
    expect('stateSince' in seam).toBe(false);
  });

  it('aims the return arrows back through the first crossing after riding around an end', () => {
    const f = sentinel();
    const { mid } = offered(f);
    const lock = { ...grounds(f)[0]! };
    const body = f.data.number('rider_body_radius_L');
    const past = mid.y + f.data.number('sentinel.graft.seam_L') / 2 + body;
    const back = { x: mid.x + body, y: mid.y };
    ride(f, { x: mid.x - body, y: past });
    ride(f, { x: back.x, y: past });
    expect(grounds(f)[0]!.state).toBeUndefined();
    ride(f, { x: mid.x - body, y: mid.y });
    const target = sideOf(lock, back);
    expect(grounds(f)[0]).toMatchObject({ shape: lock.shape, state: SEAM_STATES[0], side: target });
    ride(f, back);
    expect(grounds(f)[0]).toMatchObject({ shape: lock.shape, state: SEAM_STATES[1] });
  });

  it('changes its state at each crossing and keeps the tick of it: the first (l.33 "the far ticks turn into return arrows"), then the return; its id, its line, its ticks and its side stay', () => {
    const f = sentinel();
    const n = f.data.number;
    const { rider, mid } = offered(f);
    const g = graftOwn(f.state.boss!);
    const first = { ...grounds(f)[0]! };
    // Out past the seam: every tick of the ride the ground stands, in its first state until the crossing.
    const out = { x: mid.x + n('rider_body_radius_L'), y: mid.y };
    let crossedAt = -1;
    for (;;) {
      const p = f.state.rider.pos;
      const d = Math.hypot(out.x - p.x, out.y - p.y);
      if (d <= NEAR) break;
      const step = Math.min(n('knight_ride_speed_L_s') / f.data.stepHz, d);
      rideTo(f, { x: p.x + ((out.x - p.x) / d) * step, y: p.y + ((out.y - p.y) / d) * step });
      tick(f);
      const now = grounds(f)[0]!;
      if (g.crossings === 0) expect(now).toEqual(first);
      else if (crossedAt < 0) crossedAt = f.state.clock.tick;
    }
    expect(g.crossings).toBe(1);
    expect(crossedAt).toBeGreaterThan(first.since);
    expect(grounds(f)).toEqual([{ ...first, state: SEAM_STATES[0], stateSince: crossedAt }]);
    // Back: the return is the second state, said on the tick it is ridden.
    let returnedAt = -1;
    for (;;) {
      const p = f.state.rider.pos;
      const d = Math.hypot(rider.x - p.x, rider.y - p.y);
      if (d <= NEAR) break;
      const step = Math.min(n('knight_ride_speed_L_s') / f.data.stepHz, d);
      rideTo(f, { x: p.x + ((rider.x - p.x) / d) * step, y: p.y + ((rider.y - p.y) / d) * step });
      tick(f);
      if (g.crossings === 2 && returnedAt < 0) returnedAt = f.state.clock.tick;
      else if (g.crossings === 1) expect(grounds(f)).toEqual([{ ...first, state: SEAM_STATES[0], stateSince: crossedAt }]);
    }
    expect(g.crossings).toBe(2);
    expect(returnedAt).toBeGreaterThan(crossedAt);
    expect(grounds(f)).toEqual([{ ...first, state: SEAM_STATES[1], stateSince: returnedAt }]);
    expect(new Set<string>(SEAM_STATES).size).toBe(SEAM_STATES.length);
  });

  it('stands on every tick of the fill and is taken out on the tick the fill ends, the key with it: with the return ridden (the hold begins) and with none', () => {
    for (const back of [true, false]) {
      const f = sentinel();
      const { rider, mid } = offered(f);
      const g = graftOwn(f.state.boss!);
      const end = g.until;
      if (back) {
        ride(f, { x: mid.x + f.data.number('rider_body_radius_L'), y: mid.y });
        ride(f, rider);
      }
      while (f.state.clock.tick < end - 1) {
        tick(f);
        expect(grounds(f).length, `tick ${f.state.clock.tick} of a fill that ends at ${end}`).toBe(1);
        expect(own(f).phase).toBe('sign');
      }
      tick(f);
      expect(f.state.clock.tick).toBe(end);
      expect(own(f).phase).toBe(back ? 'earned' : 'opening');
      expect(grounds(f)).toEqual([]);
      expect('grounds' in f.state.boss!).toBe(false);
      // And nothing of it comes back in the hold or the opening that follows.
      until(f, () => {
        expect(grounds(f)).toEqual([]);
        return own(f).loop === 1;
      }, 'the second loop');
    }
  });

  it('a Rise again in the fill and the Sentinel\'s death in the fill take it out at once, the key with it', () => {
    const rose = sentinel();
    offered(rose);
    expect(grounds(rose).length).toBe(1);
    boss.rest!(rose.state, rose.ctx, rose.data.number('revive_boss_rest_s'));
    expect(grounds(rose)).toEqual([]);
    expect('grounds' in rose.state.boss!).toBe(false);

    const dead = sentinel();
    offered(dead);
    expect(grounds(dead).length).toBe(1);
    expect(hit(dead, bossBody(dead).hp * 2).killed).toBe(true);
    expect(dead.state.boss!.stage).toBe('dead');
    expect(grounds(dead)).toEqual([]);
    expect('grounds' in dead.state.boss!).toBe(false);
  });

  it('the second loop\'s seam is a ground anew, shown from its own lock; where no seam is offered and in another land\'s fight the key is never said', () => {
    const f = sentinel();
    offered(f);
    const first = { ...grounds(f)[0]! };
    until(f, () => own(f).loop === 1, 'the second loop');
    const ring = ringOf(f);
    endQuake(f, { x: ring.x - 4 * bossBody(f).radius, y: ring.y }, { x: ring.x, y: ring.y });
    expect(own(f).phase).toBe('sign');
    const second = grounds(f)[0]!;
    expect(second.since).toBe(f.state.clock.tick);
    expect(second.since).toBeGreaterThan(first.until);
    expect(second.until - second.since).toBe(f.ctx.ticks(fillS(f, false)));
    expect('state' in second).toBe(false);

    // Not offered: the rider by the east wall and the Sentinel a rider's body from him (neither side is clear).
    const none = sentinel();
    const r = ringOf(none);
    const body = none.data.number('rider_body_radius_L');
    const by = { x: r.x + r.r - body, y: r.y };
    endQuake(none, { x: by.x - bossBody(none).radius - 2 * body, y: r.y }, by);
    expect(own(none).phase).toBe('opening');
    expect('grounds' in none.state.boss!).toBe(false);

    const other = bossFixture();
    enter(other, 1);
    phaseLog(other, () => {
      expect('grounds' in other.state.boss!).toBe(false);
      return own(other).loop === 1;
    });
  });
});
