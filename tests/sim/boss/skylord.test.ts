// The Skylord (game-plan/ENEMIES-bosses.md, section 2.4): one test a kit card and more, S1 Swoop, S2 Block
// Drop, S3 Rookery Call, S4 Cross Swoop, and the loop that holds them. Every expected number is read from the
// data (the settings `skylord.*`, the kit cards' named measures, the plan's words by the data's views), never
// from the role's own kit.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { bossHelperCap, kitCard, kitCardDurationS, kitCardNumber, kitNumber, levels, proseNumber } from '../../../src/data/index';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import { interruptibleFrostBreath } from '../../../src/sim/boss/skylord-la5';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { NEAR, at, boxOfLane, cardLane, cuesNamed, events, hazardById, inside, momentNamed, momentsNamed, momentsSince, phaseLog, rawOfClass, rideTo, reachAlong, roleFixture, sameLaneBox, standing, tick, tickSaid, ticks, timesSaid, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { radians } from './helpers';

type F = RoleFixture<SkylordKit>;

const fixture = (strong = false): F => roleFixture(skylord, 'Skylord', strong);
const own = (f: F) => skylordOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
/** The extra of a first loop's tell (l.146). */
const extra = (f: F) => n(f, 'boss_first_loop_extra_tell_s');
/** The one length a field of a card holds (the data names it not yet). */
const lengthOf = (code: 'S1' | 'S2', field: string): number => {
  const found = kitCard(code).fields[field]!.measures.filter((m) => m.unit === 'L');
  expect(found).toHaveLength(1);
  return found[0]!.value;
};

/** Run to the tell of an attack and give its hazard. */
function toTell(f: F, attack: string) {
  untilPhase(f, 'tell', attack);
  return hazardById(f, own(f).hazard);
}

describe('card S2, Block Drop (l.439 to l.447)', () => {
  it('is the first of the loop: a Landing ring of the card\'s radius at the rider\'s place, for skylord.drop.tell_s', () => {
    const f = fixture();
    const rider = { ...f.state.rider.pos };
    tick(f);
    const o = own(f);
    expect(o.phase).toBe('tell');
    expect(o.attack).toBe('drop');
    const h = hazardById(f, o.hazard);
    expect(h.attack).toBe('Block Drop');
    expect(h.owner).toBe('boss');
    expect(h.ownerId).toBe(f.body.id);
    expect(h.phase).toBe('tell');
    expect(h.class).toBe('Heavy');
    expect(h.raw).toBe(rawOfClass(f, 'Heavy'));
    expect(h.shape).toEqual({ kind: 'circle', x: rider.x, y: rider.y, r: kitCardNumber('S2', 'Tell', 'radius_L') });
    // The first loop of its first fight tells longer (l.146).
    expect(h.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'skylord.drop.tell_s') + extra(f)));
    // The mark is locked: it does not follow the rider (l.143, l.152).
    const before = structuredClone(h.shape);
    rideTo(f, at(rider, 0, kitCardNumber('S2', 'Tell', 'radius_L')));
    ticks(f, 3);
    expect(h.shape).toEqual(before);
    expect(h.phase).toBe('tell');
  });

  it('flies to above the mark in the wind-up, at Run, and can be hit there', () => {
    const f = fixture();
    const mark = { ...f.state.rider.pos };
    tick(f);
    const from = { ...f.body.pos };
    tick(f);
    const moved = Math.hypot(f.body.pos.x - from.x, f.body.pos.y - from.y);
    expect(moved).toBeCloseTo((n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s')) / f.data.stepHz, 9);
    expect(Math.hypot(f.body.pos.x - mark.x, f.body.pos.y - mark.y)).toBeLessThan(Math.hypot(from.x - mark.x, from.y - mark.y));
    expect(f.body.targetable).toBe(true);
    expect(own(f).air).toBe('air');
  });

  it('strikes for the card\'s strike time, Heavy, and leaves the block where it fell for skylord.block_life_s', () => {
    const f = fixture();
    const mark = { ...f.state.rider.pos };
    const h = toTell(f, 'drop');
    untilPhase(f, 'strike', 'drop');
    expect(f.state.clock.tick).toBe(h.liveAt);
    expect(h.phase).toBe('live');
    expect(h.endAt - h.liveAt).toBe(Math.max(1, f.ctx.ticks(kitCardDurationS('S2', 'Strike'))));
    // It hurts inside the ring it showed and nowhere else.
    expect(inside(h.shape, mark)).toBe(true);
    expect(inside(h.shape, at(mark, 1, kitCardNumber('S2', 'Tell', 'radius_L') - NEAR))).toBe(true);
    expect(inside(h.shape, at(mark, 1, kitCardNumber('S2', 'Tell', 'radius_L') + NEAR))).toBe(false);
    until(f, () => own(f).phase !== 'strike', 'the strike ends');
    expect(f.state.clock.tick).toBe(h.endAt);
    expect(h.phase).toBe('spent');
    // The block: where the mark stood, the card's width across, for the setting's time.
    const block = own(f).blocks[0]!;
    expect(own(f).blocks).toHaveLength(1);
    expect({ x: block.x, y: block.y }).toEqual(mark);
    expect(block.r * 2).toBe(lengthOf('S2', 'Strike'));
    expect(block.until - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'skylord.block_life_s')));
    until(f, () => f.state.clock.tick === block.until - 1, 'the tick before the block crumbles');
    expect(own(f).blocks).toHaveLength(1);
    tick(f);
    expect(own(f).blocks).toHaveLength(0);
  });

  it('has no recovery of its own: the flight to the ring wall for a new block stands for the rest, the card\'s time long', () => {
    const f = fixture();
    untilPhase(f, 'flight');
    const log = phaseLog(f, () => own(f).phase !== 'flight');
    expect(log).toHaveLength(1);
    expect(log[0]!.ticks).toBe(f.ctx.ticks(kitCardNumber('S2', 'Recovery', 'time_s')));
    // The Swoop follows at once: no land's rest between (l.425).
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('swoop');
  });

  it('is the plain attack: with no way out of its own ring the Skylord rests instead (l.145)', () => {
    const f = fixture();
    f.answer = () => false;
    tick(f);
    expect(own(f).phase).toBe('rest');
    expect(standing(f)).toHaveLength(0);
    const log = phaseLog(f, () => own(f).phase !== 'rest');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!));
  });
});

describe('card S1, Swoop (l.429 to l.437)', () => {
  /** The rider off the ring's middle, the Skylord where its flight left it: the lane is a chord of the ring. */
  function swoop(f: F) {
    untilPhase(f, 'flight');
    const ring = f.fight.ring!;
    rideTo(f, { x: ring.x - ring.r / 3, y: ring.y + ring.r / 4 });
    until(f, () => own(f).phase !== 'flight', 'the flight ends');
    const rider = { ...f.state.rider.pos };
    // The move that began the tell also made the first step of the slide: where it stood before is `prev`.
    const from = { ...f.body.prev };
    return { h: hazardById(f, own(f).hazard), rider, from, ring };
  }

  it('shows a Stampede lane of the card\'s width from ring wall to ring wall through the rider, on the line from the Skylord through him, for skylord.swoop.tell_s', () => {
    const f = fixture();
    const { h, rider, from, ring } = swoop(f);
    expect(own(f).attack).toBe('swoop');
    expect(h.attack).toBe('Swoop');
    expect(h.phase).toBe('tell');
    expect(h.class).toBe('Heavy');
    expect(h.raw).toBe(rawOfClass(f, 'Heavy'));
    expect(h.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'skylord.swoop.tell_s') + extra(f)));
    // The card's lane, end to end (the box in the mark); what is told is the same rectangle, a box (role.ts, laneTold).
    const s = cardLane(h);
    expect(h.mark!.shape.kind).toBe('box');
    expect(sameLaneBox(h.shape, s)).toBe(true);
    expect(s.r * 2).toBe(kitCardNumber('S1', 'Tell', 'wide_L'));
    // Both ends stand on the ring wall.
    expect(Math.hypot(s.x0 - ring.x, s.y0 - ring.y)).toBeCloseTo(ring.r, 9);
    expect(Math.hypot(s.x1 - ring.x, s.y1 - ring.y)).toBeCloseTo(ring.r, 9);
    // It runs along the line from the Skylord through the rider, in the direction of flight.
    const aim = Math.atan2(rider.y - from.y, rider.x - from.x);
    expect(Math.atan2(s.y1 - s.y0, s.x1 - s.x0)).toBeCloseTo(aim, 9);
    // It passes through the rider's place, and it starts at the wall behind the Skylord.
    const along = (p: { x: number; y: number }) => (p.x - s.x0) * Math.cos(aim) + (p.y - s.y0) * Math.sin(aim);
    const off = (p: { x: number; y: number }) => -(p.x - s.x0) * Math.sin(aim) + (p.y - s.y0) * Math.cos(aim);
    expect(off(rider)).toBeCloseTo(0, 9);
    expect(off(from)).toBeCloseTo(0, 9);
    expect(along(from)).toBeGreaterThanOrEqual(0);
    expect(along(from)).toBeLessThan(along(rider));
  });

  it('climbs out of the view in the wind-up: no weapon reaches it, and its shadow slides to the start of the lane', () => {
    const f = fixture();
    const { h } = swoop(f);
    expect(f.body.targetable).toBe(false);
    expect(own(f).air).toBe('out');
    until(f, () => f.state.clock.tick === h.liveAt - 1, 'the last tick of the tell');
    expect(f.body.targetable).toBe(false);
    const s = cardLane(h);
    const length = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
    const inside_ = lengthOf('S1', 'Recovery');
    expect(f.body.pos.x).toBeCloseTo(s.x0 + ((s.x1 - s.x0) / length) * inside_, 9);
    expect(f.body.pos.y).toBeCloseTo(s.y0 + ((s.y1 - s.y0) / length) * inside_, 9);
  });

  it('died out of the view (BUILD-57 point 3 (d), \"A BOSS\'S DEATH IS SEEN WHOLE\": a tick of a status kills it in the wind-up): the role sets it where it is next seen, in the air over its shadow\'s place inside the ring, a target again, before the frame lays the pile; in the view it dies where it is', () => {
    const f = fixture();
    swoop(f);
    // Some ticks into the wind-up: the shadow is on its way to the lane's start.
    ticks(f, 3);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'swoop', air: 'out' });
    expect(f.body.targetable).toBe(false);
    const shadow = { ...f.body.pos };
    const ring = f.fight.ring!;
    expect(Math.hypot(shadow.x - ring.x, shadow.y - ring.y)).toBeLessThanOrEqual(ring.r - f.body.radius + NEAR);
    f.role.died!(f.state, f.ctx, f.fight, f.body);
    // Its shadow's place: no step. Seen there, in the air, a target again.
    expect(f.body.pos).toEqual(shadow);
    expect(own(f).air).toBe('air');
    expect(f.body.targetable).toBe(true);
    expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);

    // In the view (the dive): nothing of where or how it is seen moves.
    const g = fixture();
    swoop(g);
    untilPhase(g, 'strike', 'swoop');
    tick(g);
    const there = { ...g.body.pos };
    const air = own(g).air;
    expect(g.body.targetable).toBe(true);
    g.role.died!(g.state, g.ctx, g.fight, g.body);
    expect(g.body.pos).toEqual(there);
    expect(own(g).air).toBe(air);
    expect(g.body.targetable).toBe(true);
  });

  it('dives the lane at skylord.swoop.pace_L_per_s: the lane\'s leading part hurts, Heavy, and nothing behind or beside it', () => {
    const f = fixture();
    const { h } = swoop(f);
    const lane = cardLane(h);
    const length = Math.hypot(lane.x1 - lane.x0, lane.y1 - lane.y0);
    const aim = Math.atan2(lane.y1 - lane.y0, lane.x1 - lane.x0);
    const wide = kitCardNumber('S1', 'Tell', 'wide_L');
    untilPhase(f, 'strike', 'swoop');
    expect(f.state.clock.tick).toBe(h.liveAt);
    expect(h.phase).toBe('live');
    // "a lane of 12 L ... takes 1.2 s and a shorter lane less": the lane's length at the fixed pace.
    const dive = Math.max(1, f.ctx.ticks(length / n(f, 'skylord.swoop.pace_L_per_s')));
    expect(h.endAt - h.liveAt).toBe(dive);
    // It is in the view again and can be hit.
    expect(f.body.targetable).toBe(true);
    expect(own(f).air).toBe('air');
    const start = { x: lane.x0, y: lane.y0 };
    for (let k = 1; k <= dive; k++) {
      const front = (length * k) / dive;
      // Just behind the front, on the lane's middle and near its two sides: hurt.
      expect(inside(h.shape, at(start, aim, front - NEAR))).toBe(true);
      // The leading part's piece on the card: cut at the lane's start while the front has gone less than
      // its depth (the lead's ruling of BUILD-36, 1), so nothing hurts behind the card's near end.
      const part = Math.min(front, kitNumber('S1', 'Strike', 'leading_L'));
      // Its two sides hurt the piece's whole depth, its corners with them (role.ts, leadingBand: the card's
      // rectangle, the keeper's row O783): at the piece's middle, just behind its front and just ahead of its back.
      const nearFront = at(start, aim, front - (part >= wide ? wide / 2 : part / 2));
      for (const along of [front - (part >= wide ? wide / 2 : part / 2), front - NEAR, front - part + NEAR]) {
        const here = at(start, aim, along);
        expect(inside(h.shape, at(here, aim + Math.PI / 2, wide / 2 - NEAR))).toBe(true);
        expect(inside(h.shape, at(here, aim - Math.PI / 2, wide / 2 - NEAR))).toBe(true);
      }
      expect(inside(h.shape, at(start, aim, -NEAR))).toBe(false);
      // Ahead of the front, behind the leading part, and beside the lane: not hurt.
      expect(inside(h.shape, at(start, aim, front + NEAR))).toBe(false);
      expect(inside(h.shape, at(start, aim, front - wide - NEAR))).toBe(false);
      expect(inside(h.shape, at(nearFront, aim + Math.PI / 2, wide / 2 + NEAR))).toBe(false);
      if (k < dive) tick(f);
    }
    expect(h.phase).toBe('live');
    tick(f);
    expect(f.state.clock.tick).toBe(h.endAt);
    expect(h.phase).toBe('spent');
  });

  it('its printed footprint (contract 3, H7) is the whole lane from the tick its tell began and stands whole through the dive, while what hurts travels: the herd\'s back moves down the lane (ENEMIES-animation.md l.113 "the lane behind it is cleared")', () => {
    const f = fixture();
    const { h } = swoop(f);
    const lane = cardLane(h);
    const told = structuredClone(h.shape);
    const began = f.state.clock.tick;
    // On the tell the hazard's shape is the lane's whole rectangle, a box (role.ts, laneTold); the footprint
    // is the same rectangle, a box of its own for the paint (BUILD-36 1 (e)).
    expect(sameLaneBox(told, lane)).toBe(true);
    expect(h.mark).toEqual({ kind: 'stampede', shape: boxOfLane(lane), from: began });
    expect(h.mark!.shape).not.toBe(h.shape);
    untilPhase(f, 'strike', 'swoop');
    const length = Math.hypot(lane.x1 - lane.x0, lane.y1 - lane.y0);
    const way = { x: (lane.x1 - lane.x0) / length, y: (lane.y1 - lane.y0) / length };
    const dive = h.endAt - h.liveAt;
    const leading = kitNumber('S1', 'Strike', 'leading_L');
    let last = -Infinity;
    for (let k = 1; k <= dive; k++) {
      // The footprint is the whole lane on every tick of the strike; the hazard's shape is no longer it.
      expect(h.mark).toEqual({ kind: 'stampede', shape: boxOfLane(lane), from: began });
      expect(h.shape).not.toEqual(told);
      // What the scene reads: the lane and its way off the footprint, what hurts off the hazard's shape, and
      // the herd's back as that shape's middle along the way less its half length.
      const hurt = h.shape as Extract<typeof h.shape, { kind: 'box' }>;
      expect(hurt.kind).toBe('box');
      const mid = { x: hurt.x, y: hurt.y };
      // It is on the lane's middle line.
      expect(-(mid.x - lane.x0) * way.y + (mid.y - lane.y0) * way.x).toBeCloseTo(0, 9);
      // The herd's back: the least reach of what hurts along the way (the box's back corners).
      const reach = reachAlong(lane, hurt);
      const back = reach.back;
      // The back is the front less the card's leading part, never behind the lane's start (the lead's ruling
      // of BUILD-36, 1: the band is cut at the lane's start), and past the start it moves on with every tick.
      const wanted = Math.max(0, (length * k) / dive - leading);
      expect(back).toBeCloseTo(wanted, 9);
      expect(reach.front).toBeCloseTo((length * k) / dive, 9);
      if (wanted > 0) expect(back).toBeGreaterThan(last);
      last = back;
      // Behind the back nothing hurts; just ahead of it the lane's middle does.
      expect(inside(h.shape, { x: lane.x0 + way.x * (back - NEAR), y: lane.y0 + way.y * (back - NEAR) })).toBe(false);
      expect(inside(h.shape, { x: lane.x0 + way.x * (back + NEAR), y: lane.y0 + way.y * (back + NEAR) })).toBe(true);
      if (k < dive) tick(f);
    }
    // At the dive's last tick the back stands the leading part short of the lane's far end.
    expect(last).toBeCloseTo(length - leading, 9);
  });

  it('perches at the lane\'s far end, inside the wall, open for the card\'s time; then the Rookery Call', () => {
    const f = fixture();
    const { h } = swoop(f);
    const lane = cardLane(h);
    const length = Math.hypot(lane.x1 - lane.x0, lane.y1 - lane.y0);
    untilPhase(f, 'perch');
    expect(f.state.clock.tick).toBe(h.endAt);
    expect(f.fight.open).toBe(true);
    expect(events(f, 'bossOpen')).toMatchObject([{ type: 'bossOpen', fight: f.fight.fight, open: true }]);
    expect(own(f).air).toBe('ground');
    expect(f.body.targetable).toBe(true);
    const inside_ = lengthOf('S1', 'Recovery');
    expect(f.body.pos.x).toBeCloseTo(lane.x1 - ((lane.x1 - lane.x0) / length) * inside_, 9);
    expect(f.body.pos.y).toBeCloseTo(lane.y1 - ((lane.y1 - lane.y0) / length) * inside_, 9);
    const log = phaseLog(f, () => own(f).phase !== 'perch');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(kitCardNumber('S1', 'Recovery', 'time_s')));
    expect(f.fight.open).toBe(false);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('call');
  });

  it('with no way out of its lane, the plain attack is played in its place, with its own full tell (l.144)', () => {
    const f = fixture();
    untilPhase(f, 'flight');
    f.answer = (marks) => marks[0]!.kind !== 'box';
    until(f, () => own(f).phase !== 'flight', 'the flight ends');
    expect(own(f).attack).toBe('drop');
    const h = hazardById(f, own(f).hazard);
    expect(h.attack).toBe('Block Drop');
    expect(h.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'skylord.drop.tell_s') + extra(f)));
    expect(standing(f)).toHaveLength(1);
  });
});

describe('card S3, Rookery Call (l.450 to l.458)', () => {
  it('shows a Shockwave ring from the Skylord out to the card\'s radius for skylord.call.tell_s, and the Fliers\' entry marks on the ring wall', () => {
    const f = fixture();
    const h = toTell(f, 'call');
    expect(h.attack).toBe('Rookery Call');
    expect(h.class).toBe('Graze');
    expect(h.raw).toBe(rawOfClass(f, 'Graze'));
    expect(h.phase).toBe('tell');
    expect(h.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'skylord.call.tell_s') + extra(f)));
    expect(h.shape).toEqual({ kind: 'ring', x: f.body.pos.x, y: f.body.pos.y, rInner: kitCardNumber('S3', 'Tell', 'from_L'), rOuter: kitCardNumber('S3', 'Tell', 'to_L') });
    // It is on the ground, where it perched.
    expect(own(f).air).toBe('ground');
    const ring = f.fight.ring!;
    expect(own(f).marks.length).toBeGreaterThan(0);
    expect(own(f).marks.length).toBeLessThan(bossHelperCap('Skylord'));
    for (const m of own(f).marks) expect(Math.hypot(m.x - ring.x, m.y - ring.y)).toBeCloseTo(ring.r, 9);
  });

  it('strikes for the card\'s time: the band grows to the card\'s radius, a Graze where it is at that moment', () => {
    const f = fixture();
    const h = toTell(f, 'call');
    const centre = { ...f.body.pos };
    untilPhase(f, 'strike', 'call');
    expect(h.phase).toBe('live');
    const strike = f.ctx.ticks(kitCardDurationS('S3', 'Strike'));
    expect(h.endAt - h.liveAt).toBe(strike);
    const to = kitCardNumber('S3', 'Strike', 'to_L');
    const band = proseNumber('travelling_band_thick_L');
    for (let k = 1; k <= strike; k++) {
      const outer = (to * k) / strike;
      expect(inside(h.shape, at(centre, 2, outer - NEAR))).toBe(true);
      expect(inside(h.shape, at(centre, 2, outer + NEAR))).toBe(false);
      if (outer > band + NEAR) expect(inside(h.shape, at(centre, 2, outer - band - NEAR))).toBe(false);
      if (k < strike) tick(f);
    }
    // The band's last place is the card's radius.
    expect((h.shape as { rOuter: number }).rOuter).toBeCloseTo(to, 9);
    tick(f);
    expect(h.phase).toBe('spent');
  });

  it('brings the land\'s Fliers in at the marks as it strikes, no more than the cap leaves room for', () => {
    const f = fixture();
    toTell(f, 'call');
    const marks = structuredClone(own(f).marks);
    expect(f.calls.helpers).toHaveLength(0);
    untilPhase(f, 'strike', 'call');
    expect(f.calls.helpers.map((c) => c.behaviour)).toEqual(marks.map(() => 'Flier'));
    expect(f.calls.helpers.map((c) => c.mark)).toEqual(marks);
    const first = f.state.enemies.filter((e) => e.form === 'helper').length;
    expect(first).toBe(marks.length);
    // The second loop's call: the cap of the role (boss_helper_cap, Skylord) is not passed.
    until(f, () => own(f).loop === 1 && own(f).attack === 'call' && own(f).phase === 'strike', 'the second call strikes');
    const cap = bossHelperCap('Skylord');
    expect(f.state.enemies.filter((e) => e.form === 'helper' && !e.gone)).toHaveLength(Math.min(cap, 2 * marks.length));
    expect(f.calls.helpers).toHaveLength(Math.min(cap, 2 * marks.length));
  });

  it('recovers for the card\'s time, takes off, and rests the land\'s rest before the second Swoop', () => {
    const f = fixture();
    untilPhase(f, 'recovery');
    const log = phaseLog(f, () => own(f).attack === 'swoop');
    expect(log.map((l) => l.phase)).toEqual(['recovery', 'rest']);
    expect(log[0]!.ticks).toBe(f.ctx.ticks(kitCardDurationS('S3', 'Recovery')));
    expect(log[1]!.ticks).toBe(f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!));
    expect(own(f).air).toBe('out');
    expect(own(f).phase).toBe('tell');
  });
});

describe('card S4, Cross Swoop (the stronger form; l.462 to l.470)', () => {
  /** Run to the Cross Swoop's first tell with the rider off the middle. */
  function cross(f: F) {
    until(f, () => own(f).step === 3 && own(f).phase === 'perch', 'the second Swoop\'s perch');
    const ring = f.fight.ring!;
    rideTo(f, { x: ring.x + ring.r / 5, y: ring.y - ring.r / 3 });
    untilPhase(f, 'tell', 'cross');
    const first = hazardById(f, own(f).hazard);
    const second = hazardById(f, own(f).preview);
    return { first, second, rider: { ...f.state.rider.pos }, ring };
  }
  // The card's lane of a dive, end to end (the box in its mark).
  const angleOf = (h: Parameters<typeof cardLane>[0]) => {
    const s = cardLane(h);
    return Math.atan2(s.y1 - s.y0, s.x1 - s.x0);
  };
  const lengthOfLane = (h: Parameters<typeof cardLane>[0]) => {
    const s = cardLane(h);
    return Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
  };

  it('is not in the plain form\'s loop', () => {
    const f = fixture();
    const log = phaseLog(f, () => own(f).loop === 1);
    expect(log.some((l) => l.attack === 'cross')).toBe(false);
  });

  it('shows two lanes in an X through the rider, skylord.cross.angle_deg apart, both locked from the first moment; the second is a preview', () => {
    const f = fixture(true);
    const { first, second, rider, ring } = cross(f);
    expect(first.attack).toBe('Cross Swoop');
    expect(second.attack).toBe('Cross Swoop');
    expect(first.class).toBe('Heavy');
    expect(second.class).toBe('Heavy');
    const wide = kitCardNumber('S4', 'Tell', 'wide_L');
    for (const h of [first, second]) {
      const s = cardLane(h);
      expect(h.mark!.shape.kind).toBe('box');
      expect(sameLaneBox(h.shape, s)).toBe(true);
      expect(s.r * 2).toBe(wide);
      expect(Math.hypot(s.x0 - ring.x, s.y0 - ring.y)).toBeCloseTo(ring.r, 9);
      expect(Math.hypot(s.x1 - ring.x, s.y1 - ring.y)).toBeCloseTo(ring.r, 9);
      // Through the rider's place.
      const a = angleOf(h);
      expect(-(rider.x - s.x0) * Math.sin(a) + (rider.y - s.y0) * Math.cos(a)).toBeCloseTo(0, 9);
    }
    const turn = angleOf(second) - angleOf(first);
    expect(Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)))).toBeCloseTo(radians(n(f, 'skylord.cross.angle_deg')), 9);
    // The first is a tell; the second a preview that cannot hurt (l.465).
    expect(first.phase).toBe('tell');
    expect(first.own).toEqual({});
    expect(second.phase).toBe('tell');
    expect(second.own).toEqual({ mark_state: 'preview' });
    // The contract's words of it: an outline of the whole lane from the lock, whose tell begins at the first dive's end.
    expect(second.mark).toEqual({ kind: 'stampede', shape: boxOfLane(cardLane(second)), from: f.state.clock.tick, preview: true });
    // The first lane's printed footprint is its whole lane too, and no preview (H7; the scene reads it).
    expect(first.mark).toEqual({ kind: 'stampede', shape: boxOfLane(cardLane(first)), from: f.state.clock.tick });
    expect(first.mark!.shape).not.toBe(first.shape);
    expect(first.tellAt).toBe(f.state.clock.tick);
    expect(second.tellAt).toBe(first.endAt);
    // The timeline (l.468). The stronger form's first loop tells longer as every first loop (l.159).
    const tell = f.ctx.ticks(n(f, 'skylord.cross.tell_s') + extra(f));
    const pace = n(f, 'skylord.swoop.pace_L_per_s');
    expect(first.liveAt - f.state.clock.tick).toBe(tell);
    expect(first.endAt - first.liveAt).toBe(Math.max(1, f.ctx.ticks(lengthOfLane(first) / pace)));
    expect(second.liveAt - first.endAt).toBe(tell);
    expect(second.endAt - second.liveAt).toBe(Math.max(1, f.ctx.ticks(lengthOfLane(second) / pace)));
  });

  it('dives twice, one after the other and never at once; the second fills only after the first dive ends; a perch follows the second', () => {
    const f = fixture(true);
    const { first, second } = cross(f);
    // Each card's lane, end to end, and what is told of it (its box) as it locked.
    const secondLane = cardLane(second);
    const firstLane = cardLane(first);
    const firstTold = structuredClone(first.shape);
    const secondTold = structuredClone(second.shape);
    untilPhase(f, 'strike', 'cross');
    expect(own(f).dive).toBe(1);
    // While the first dive runs the second lane is still its preview, and the first lane's footprint stands whole.
    const firstMark = structuredClone(first.mark);
    expect(firstMark).toEqual({ kind: 'stampede', shape: boxOfLane(firstLane), from: first.tellAt });
    until(f, () => {
      expect(first.mark).toEqual(firstMark);
      expect(first.shape).not.toEqual(firstTold);
      return f.state.clock.tick === first.endAt - 1;
    }, 'the last tick of the first dive');
    expect(first.phase).toBe('live');
    expect(second.phase).toBe('tell');
    expect(second.own).toEqual({ mark_state: 'preview' });
    tick(f);
    // The first dive ends: the second lane's fill starts.
    expect(first.phase).toBe('spent');
    expect(own(f).phase).toBe('tell');
    expect(own(f).dive).toBe(2);
    expect(second.own).toEqual({ mark_state: 'tell' });
    expect(second.mark).toEqual({ kind: 'stampede', shape: boxOfLane(secondLane), from: first.tellAt });
    expect(second.tellAt).toBe(f.state.clock.tick);
    expect(second.phase).toBe('tell');
    expect(f.body.targetable).toBe(false);
    until(f, () => own(f).phase === 'strike', 'the second dive');
    expect(f.state.clock.tick).toBe(second.liveAt);
    expect(second.phase).toBe('live');
    expect(standing(f).filter((h) => h.phase === 'live')).toHaveLength(1);
    until(f, () => {
      if (own(f).phase !== 'strike') return own(f).phase === 'perch';
      // Through its own dive the second lane's footprint stands whole, while what hurts travels.
      expect(second.mark).toEqual({ kind: 'stampede', shape: boxOfLane(secondLane), from: first.tellAt });
      expect(second.shape).not.toEqual(secondTold);
      return false;
    }, 'the perch');
    expect(f.state.clock.tick).toBe(second.endAt);
    expect(second.phase).toBe('spent');
    expect(f.fight.open).toBe(true);
    // The perch stands at the second lane's far end.
    const length = Math.hypot(secondLane.x1 - secondLane.x0, secondLane.y1 - secondLane.y0);
    const inside_ = lengthOf('S1', 'Recovery');
    expect(f.body.pos.x).toBeCloseTo(secondLane.x1 - ((secondLane.x1 - secondLane.x0) / length) * inside_, 9);
    expect(f.body.pos.y).toBeCloseTo(secondLane.y1 - ((secondLane.y1 - secondLane.y0) / length) * inside_, 9);
    const log = phaseLog(f, () => own(f).phase !== 'perch');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(kitCardNumber('S4', 'Recovery', 'time_s')));
  });

  it('cancels the second lane when it fails its own way-out check as its fill starts: the perch follows the first dive', () => {
    const f = fixture(true);
    const { first, second } = cross(f);
    untilPhase(f, 'strike', 'cross');
    const asked = f.calls.wayOut.length;
    f.answer = () => false;
    until(f, () => own(f).phase !== 'strike', 'the first dive ends');
    expect(f.state.clock.tick).toBe(first.endAt);
    // The check was asked once more, of the second lane, where the rider stood then.
    expect(f.calls.wayOut).toHaveLength(asked + 1);
    expect(f.calls.wayOut[asked]!.marks).toEqual([second.shape]);
    expect(second.phase).toBe('spent');
    expect(own(f).phase).toBe('perch');
    expect(f.fight.open).toBe(true);
    expect(standing(f)).toHaveLength(0);
  });
});

describe('the Skylord\'s loop (l.425, l.427)', () => {
  it('plays Block Drop, Swoop, Rookery Call, Swoop, then lands in the middle of the ring for the opening', () => {
    const f = fixture();
    const log = phaseLog(f, () => own(f).loop === 1);
    const attacks = log.filter((l) => l.phase === 'strike').map((l) => l.attack);
    expect(attacks).toEqual(['drop', 'swoop', 'call', 'swoop']);
    expect(log.map((l) => l.phase).filter((p) => p !== 'start')).toEqual([
      'tell', 'strike', 'flight',
      'tell', 'strike', 'perch',
      'tell', 'strike', 'recovery', 'rest',
      'tell', 'strike', 'perch',
      'toMiddle', 'opening',
    ]);
    const opening = log[log.length - 1]!;
    expect(opening.ticks).toBe(f.ctx.ticks(n(f, 'boss_opening_s')));
  });

  it('is open in the opening, on the ground in the middle of the ring, and not after it', () => {
    const f = fixture();
    untilPhase(f, 'opening');
    const ring = f.fight.ring!;
    expect(f.body.pos).toEqual({ x: ring.x, y: ring.y });
    expect(f.fight.open).toBe(true);
    expect(own(f).air).toBe('ground');
    until(f, () => own(f).phase !== 'opening', 'the opening ends');
    expect(f.fight.open).toBe(false);
    expect(own(f).loop).toBe(1);
    // The second loop tells plain (l.146).
    const h = hazardById(f, own(f).hazard);
    expect(h.attack).toBe('Block Drop');
    expect(h.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'skylord.drop.tell_s')));
  });

  it('the stronger form adds the Cross Swoop and its perch after the second Swoop\'s perch', () => {
    const f = fixture(true);
    const log = phaseLog(f, () => own(f).loop === 1);
    expect(log.filter((l) => l.phase === 'strike').map((l) => l.attack)).toEqual(['drop', 'swoop', 'call', 'swoop', 'cross', 'cross']);
    const phases = log.map((l) => l.phase);
    expect(phases.slice(phases.length - 7)).toEqual(['tell', 'strike', 'tell', 'strike', 'perch', 'toMiddle', 'opening']);
  });

  it('stays inside the ring wall through a whole loop, and writes a bag that can be saved', () => {
    const f = fixture(true);
    const ring = f.fight.ring!;
    for (let i = 0; own(f).loop < 1; i++) {
      tick(f);
      expect(Math.hypot(f.body.pos.x - ring.x, f.body.pos.y - ring.y)).toBeLessThanOrEqual(ring.r - f.body.radius + NEAR);
      if (i % 7 === 0) expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
    }
  });

  it('says where its body is (contract 3, E3, Enemy.pose; the lead\'s order of Dec 4, 2026, 2:01 PM MT): \'air\' on every tick it is in the air and on no other, \'out\' while it is out of the view, nothing on the ground; through a whole loop of both forms, at a death out of the view and at a Rise again', () => {
    /** What the body is to say for the bag's word of where it is: nothing reads as the ground (E3). */
    const said = (f: F) => (own(f).air === 'ground' ? undefined : own(f).air);
    for (const strong of [false, true]) {
      const f = fixture(strong);
      // From the fight's first moment: it comes in flying (l.417).
      expect(own(f).air).toBe('air');
      expect(f.body.pose).toBe('air');
      const seen = new Set<string>();
      while (own(f).loop < 1) {
        tick(f);
        seen.add(own(f).air);
        expect(f.body.pose, `tick ${f.state.clock.tick}, ${own(f).phase} ${own(f).attack}`).toBe(said(f));
      }
      // The loop held all three: in the air, out of the view (a dive's wind-up), on the ground (the perch, the call, the opening).
      expect([...seen].sort()).toEqual(['air', 'ground', 'out']);
      // The body can be saved with its word.
      expect(JSON.parse(JSON.stringify(f.body)).pose).toBe(f.body.pose);
    }

    // A land's beat that sets it down and lifts it again (the Pass's breath, Beat.ground): the same.
    const sign = interruptibleFrostBreath();
    const m: F = roleFixture((frame) => skylord(frame, [sign]), 'Skylord', false, sign.land);
    m.answer = () => true;
    let down = 0;
    while (own(m).loop < 1) {
      tick(m);
      if (own(m).phase === 'beat' && own(m).air === 'ground') down += 1;
      expect(m.body.pose, `tick ${m.state.clock.tick}, ${own(m).phase} ${own(m).attack}`).toBe(said(m));
    }
    expect(down).toBeGreaterThan(0);

    // Died out of the view: it is set in the air over its shadow, and says so.
    const d = fixture();
    untilPhase(d, 'tell', 'swoop');
    ticks(d, 3);
    expect(own(d).air).toBe('out');
    expect(d.body.pose).toBe('out');
    d.role.died!(d.state, d.ctx, d.fight, d.body);
    expect(own(d).air).toBe('air');
    expect(d.body.pose).toBe('air');

    // A Rise again on the ground (the perch): it takes off, and says so on every tick after.
    const r = fixture();
    untilPhase(r, 'perch');
    expect(own(r).air).toBe('ground');
    expect(r.body.pose).toBeUndefined();
    r.role.rest(r.state, r.ctx, r.fight, r.body, n(r, 'revive_boss_rest_s'));
    expect(own(r).air).toBe('air');
    expect(r.body.pose).toBe('air');
    until(r, () => {
      expect(r.body.pose).toBe(said(r));
      return own(r).phase === 'tell';
    }, 'the tell after the rest');
  });

  it('at a Rise again spends its marks, closes its opening, rests the seconds given and starts the loop again with plain tells', () => {
    const f = fixture();
    untilPhase(f, 'perch');
    expect(f.fight.open).toBe(true);
    const seconds = n(f, 'revive_boss_rest_s');
    f.role.rest(f.state, f.ctx, f.fight, f.body, seconds);
    expect(f.fight.open).toBe(false);
    expect(standing(f)).toHaveLength(0);
    const log = phaseLog(f, () => own(f).phase !== 'rest');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(seconds));
    const h = hazardById(f, own(f).hazard);
    expect(h.attack).toBe('Block Drop');
    expect(own(f).loop).toBe(0);
    expect(h.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'skylord.drop.tell_s')));
  });

  it('a Freeze holds its perch, which is longer by the hold, and holds no tell (LR67)', () => {
    const f = fixture();
    const h = toTell(f, 'drop');
    const liveAt = h.liveAt;
    f.body.stunUntil = f.state.clock.tick + 5;
    untilPhase(f, 'strike', 'drop');
    expect(f.state.clock.tick).toBe(liveAt);
    untilPhase(f, 'perch');
    const hold = 9;
    // The ticks after this one and before the freeze's end are held.
    f.body.stunUntil = f.state.clock.tick + 1 + hold;
    const log = phaseLog(f, () => own(f).phase !== 'perch');
    expect(log[0]!.ticks).toBe(f.ctx.ticks(kitCardNumber('S1', 'Recovery', 'time_s')) + hold);
  });
});

// ---------------------------------------------------------------------------------------------------
// The Skylord's moments (the contract's `bossBeat`; the lead's order of Dec 4, 2026, 8:58 PM MT: a sender for
// every line of the data's sound triggers that stands at a tick of this role). Each moment is named by the
// plan's own words of its cue (game-plan/sound/cues.tsv); no cue's id is typed here.
describe('the Skylord\'s moments (game-plan/sound/cues.tsv; l.425, l.442)', () => {
  /** The plan's words of the moments: a thing that falls, the rest after the Block Drop, the stronger form's flight. */
  const FALLS = /between the throw or drop and the landing/;
  const NEW_BLOCK = /the rest after S2/;
  const WINGS = /Dread form, the whole fight|while the Dread form flies and rests/;
  /** The lands whose levels hold a fight of the Skylord, in a form. */
  const landsOf = (strong: boolean) => levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === 'Skylord' && x.strongerForm === strong))).map((l) => l.number);
  /** The kit alone, no signature, in a land: the body is the land's own. */
  const inLand = (land: number, strong = false): F => roleFixture((frame) => skylord(frame, []), 'Skylord', strong, land);
  /** The first loop is played, the rider where he stands: every moment said, with its tick and the phase it was said in. */
  function loop(f: F): { tick: number; phase: string; attack: string; moment: string }[] {
    const out: { tick: number; phase: string; attack: string; moment: string }[] = [];
    // Long enough for many loops: a limit of the test, no number of the game.
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < limit && own(f).loop < 1; i++) {
      for (const moment of tickSaid(f)) out.push({ tick: f.state.clock.tick, phase: own(f).phase, attack: own(f).attack, moment });
    }
    expect(own(f).loop, 'the first loop was played').toBe(1);
    return out;
  }

  it('the data keys a falling thing\'s cue, and the cue of the rest after the Block Drop, to the Skylord of two lands each, the first land\'s among them; the stronger form\'s flight to two', () => {
    const lands = landsOf(false);
    expect(lands.filter((land) => momentsNamed(inLand(land).body.body, FALLS).length > 0).length).toBeGreaterThan(1);
    expect(lands.filter((land) => momentsNamed(inLand(land).body.body, NEW_BLOCK).length > 0).length).toBeGreaterThan(1);
    expect(momentsNamed(fixture().body.body, FALLS)).toHaveLength(1);
    expect(momentsNamed(fixture().body.body, NEW_BLOCK)).toHaveLength(1);
    expect(landsOf(true).filter((land) => momentsNamed(inLand(land, true).body.body, WINGS).length > 0).length).toBeGreaterThan(1);
  });

  it.each(landsOf(false))('land %i, "then a falling whoosh" (l.442): the Block Drop says the body\'s cue of a falling thing once, on the tick the cue has its own length left before the block lands (it ends as the block lands), and no other attack of the loop says it', (land) => {
    const f = inLand(land);
    const cues = cuesNamed(f.body.body, FALLS);
    untilPhase(f, 'tell', 'drop');
    const locked = f.state.clock.tick;
    const h = hazardById(f, own(f).hazard);
    // What the lock's own tick said is in the events since the tick before it.
    const g = inLand(land);
    const said = loop(g);
    for (const c of cues) {
      const length = f.ctx.ticks(Number(c.row['length_s']));
      expect(length).toBeGreaterThan(0);
      const mine = said.filter((m) => m.moment === c.moment);
      expect(mine.map((m) => m.tick)).toEqual([Math.max(locked, h.endAt - length)]);
      expect(mine[0]!.attack).toBe('drop');
      // The fall is longer than the cue in the plan's numbers: it begins in the tell, after the lock.
      expect(h.endAt - length).toBeGreaterThan(locked);
    }
  });

  it('a Block Drop a Rise again took says nothing more (LR34)', () => {
    const f = fixture();
    const word = momentNamed(f.body.body, FALLS);
    untilPhase(f, 'tell', 'drop');
    const h = hazardById(f, own(f).hazard);
    const from = f.ctx.events.length;
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'revive_boss_rest_s'));
    until(f, () => f.state.clock.tick >= h.endAt, 'the tick the block would have landed');
    expect(timesSaid(momentsSince(f, from), word)).toBe(0);
  });

  it.each(landsOf(false))('land %i, the rest after the Block Drop (l.425 "it flies to the ring wall and tears a new block from it"): the body\'s cue of it is said once a loop, on the tick that rest begins', (land) => {
    const f = inLand(land);
    const words = momentsNamed(f.body.body, NEW_BLOCK);
    const said = loop(f);
    for (const w of words) {
      const mine = said.filter((m) => m.moment === w);
      expect(mine).toHaveLength(1);
      expect(mine[0]!.phase).toBe('flight');
    }
    // On the rest's first tick: a second play of the same fight, to that tick.
    const g = inLand(land);
    untilPhase(g, 'flight');
    for (const w of words) expect(said.filter((m) => m.moment === w).map((m) => m.tick)).toEqual([g.state.clock.tick]);
  });

  it.each(landsOf(true))('land %i, the stronger form\'s flight (a loop of the sound\'s, "the whole fight ... in place of" the plain form\'s): its cue is said once, as the fight begins, and never again; the plain form says none', (land) => {
    const f = inLand(land, true);
    const words = momentsNamed(f.body.body, WINGS);
    // The begin's own events stand before the first tick.
    for (const w of words) expect(timesSaid(momentsSince(f, 0), w)).toBe(1);
    const said = loop(f);
    for (const w of words) expect(said.filter((m) => m.moment === w)).toEqual([]);
    const plain = landsOf(false).includes(land) ? inLand(land) : null;
    if (plain) {
      loop(plain);
      for (const w of words) expect(timesSaid(momentsSince(plain, 0), w)).toBe(0);
    }
  });
});
