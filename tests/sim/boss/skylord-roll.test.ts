// The land's own S2 whose block rolls on after it landed (the Skylord's kit by the land's card:
// game-plan/ENEMIES-bosses.md l.750 "Great Roc S2 drum rolls 3 L after landing";
// game-plan/boss-cards/LA4-scorched-wastes.md l.123, l.128, l.131). Every expected number is read from the
// data by its name (`greatroc.roll_len_L`, `greatroc.roll_s`, `greatroc.roll_width_L`, the kit card S2).
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { bossCards, kitCard, kitCardDurationS, kitCardNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import { raiseBarrier } from '../../../src/sim/field/barriers';
import { ridgeMeasures } from '../../../src/sim/enemies/ridges';
import { skylord, skylordKit, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { boxOfLane, cardLane, hazardById, rawOfClass, reachAlong, rideTo, roleFixture, sameLaneBox, tick, ticks, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<SkylordKit>;

/** The lands whose Skylord's card names a roll, and the first of them: read from the data. */
const ROLLING = Object.keys(bossCards)
  .filter((code) => (bossCards[code] ?? []).some((c) => c.role === 'Skylord' && c.settings.some((s) => s.endsWith('.roll_len_L'))))
  .map((code) => Number(code.replace('LA', '')));
const LAND = ROLLING[0]!;

const fixture = (): F => {
  const f = roleFixture(skylord, 'Skylord', false, LAND);
  f.answer = () => true;
  return f;
};
const own = (f: F) => skylordOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const LEN = 'greatroc.roll_len_L';
const TIME = 'greatroc.roll_s';
const WIDE = 'greatroc.roll_width_L';
const S2 = kitCard('S2').name;
const marks = (f: F) => f.state.hazards.filter((h) => h.attack === S2);

it.each([true, false])('locks the Roc drum against a sand ridge only if still standing at contact (%s)', standing => {
  const f = fixture();
  const mid = f.fight.ring!, u = toward(f, mid);
  const { across, thick, solid } = ridgeMeasures();
  const half = (across - thick) / 2, distance = 2.7;
  raiseBarrier(f.state, f.ctx, {
    what: 'ridge', owner: 'enemies', stopsShots: true, until: f.state.clock.tick + f.ctx.ticks(standing ? solid : .5),
    shape: { kind: 'capsule', x: mid.x + u.x * distance, y: mid.y + u.y * distance,
      hx: -half * u.y, hy: half * u.x, r: thick / 2 },
  });
  const { o, lane } = locked(f, mid);
  const length = standing ? distance - thick / 2 - f.kit.drop.blockR : n(f, LEN);
  const end = { x: mid.x + u.x * length, y: mid.y + u.y * length };
  expect(lane!.mark?.shape).toEqual(lane!.shape);
  expect(sameLaneBox(lane!.shape, { kind: 'capsule', x0: mid.x, y0: mid.y, x1: end.x, y1: end.y, r: n(f, WIDE) / 2 })).toBe(true);
  expect(lane!.endAt - lane!.liveAt).toBe(f.ctx.ticks(n(f, TIME) * length / n(f, LEN)));
  until(f, () => o.blocks.length === 1, 'drum stops');
  expect(far(o.blocks[0]!, end)).toBeCloseTo(0);
});

/** The rider at a place, the Skylord's first Block Drop locked on him: the ring's hazard and the lane's. */
function locked(f: F, rider: Vec) {
  rideTo(f, rider);
  tick(f);
  const o = own(f);
  expect(o.phase).toBe('tell');
  expect(o.attack).toBe('drop');
  return { o, ring: hazardById(f, o.hazard), lane: o.roll ? hazardById(f, o.roll.hazard) : null };
}

/** The unit of the way from the body to a place. */
function toward(f: F, to: Vec): Vec {
  const d = far(f.body.pos, to);
  return { x: (to.x - f.body.pos.x) / d, y: (to.y - f.body.pos.y) / d };
}

describe('the Skylord\'s Block Drop in a land whose block rolls on (LA4-scorched-wastes.md l.123, l.128, l.131)', () => {
  it('the data names such a land, and the kit reads its three names; a land without them has no roll', () => {
    expect(ROLLING.length).toBeGreaterThan(0);
    const f = fixture();
    expect(f.kit.drop.roll).toEqual({ class: 'Hit', lenL: n(f, LEN), s: n(f, TIME), wideL: n(f, WIDE) });
    const plain = Object.keys(bossCards).map((code) => Number(code.replace('LA', ''))).filter((land) => !ROLLING.includes(land));
    expect(plain.length).toBeGreaterThan(0);
    expect(skylordKit(f.data, plain[0]!).drop.roll).toBeNull();
  });

  it('the tell shows the Landing ring and, with it, the whole lane the drum will roll: from the ring\'s middle along the way of its flight, the roll\'s length long and as wide as the land says; one way-out check on both', () => {
    const f = fixture();
    const ringOf = f.fight.ring!;
    const middle = { x: ringOf.x, y: ringOf.y };
    // Room for the whole roll from the ring's middle: the test's own ground.
    expect(ringOf.r - f.kit.drop.blockR).toBeGreaterThanOrEqual(n(f, LEN));
    const u = toward(f, middle);
    const { o, ring, lane } = locked(f, middle);
    expect(marks(f)).toHaveLength(2);
    expect(ring.shape).toEqual({ kind: 'circle', x: middle.x, y: middle.y, r: kitCardNumber('S2', 'Tell', 'radius_L') });
    expect(lane).not.toBeNull();
    expect(lane!).toMatchObject({ owner: 'boss', ownerId: f.body.id, class: 'Hit', phase: 'tell', once: false, raw: rawOfClass(f, 'Hit') });
    // The card's lane, end to end: the line of the roll in the role's bag, as wide as the land says. The
    // hazard carries it as a box in its mark for the paint; what is told is the same rectangle, a box
    // (role.ts, laneTold; the keeper's row O783): nothing of it reaches behind the ring's middle or beyond
    // the roll's end (the lead's ruling of BUILD-36, 2).
    const shape = { kind: 'capsule' as const, x0: o.roll!.x0, y0: o.roll!.y0, x1: o.roll!.x1, y1: o.roll!.y1, r: n(f, WIDE) / 2 };
    expect(lane!.shape.kind).toBe('box');
    expect(sameLaneBox(lane!.shape, shape)).toBe(true);
    expect(lane!.mark).toEqual({ kind: 'lane', shape: boxOfLane(shape), from: lane!.mark!.from });
    expect(lane!.mark!.from).toBeLessThanOrEqual(f.state.clock.tick);
    expect(cardLane(lane!).r).toBe(n(f, WIDE) / 2);
    expect({ x: shape.x0, y: shape.y0 }).toEqual(middle);
    expect(shape.x1).toBeCloseTo(middle.x + u.x * n(f, LEN), 9);
    expect(shape.y1).toBeCloseTo(middle.y + u.y * n(f, LEN), 9);
    // It is told from the lock, through the ring's strike, and live for the roll's time after it.
    expect(lane!.liveAt).toBe(ring.endAt);
    expect(lane!.endAt - lane!.liveAt).toBe(f.ctx.ticks(n(f, TIME)));
    expect(o.roll).toEqual({ hazard: lane!.id, x0: middle.x, y0: middle.y, x1: expect.closeTo(middle.x + u.x * n(f, LEN), 9), y1: expect.closeTo(middle.y + u.y * n(f, LEN), 9), from: -1, until: -1 });
    expect(JSON.parse(JSON.stringify(o.roll))).toEqual(o.roll);
    const check = f.calls.wayOut[f.calls.wayOut.length - 1]!;
    expect(check.marks).toEqual([ring.shape, lane!.shape]);
  });

  it('the block lands Heavy in the ring for the card\'s strike; then the drum rolls the lane in the roll\'s time, a Hit as wide as the lane where it rolled in the tick, while the Skylord flies to the wall; it halts at the lane\'s end, the kit\'s block for skylord.block_life_s', () => {
    const f = fixture();
    const middle = { x: f.fight.ring!.x, y: f.fight.ring!.y };
    const { o, ring, lane } = locked(f, middle);
    const end = { x: o.roll!.x1, y: o.roll!.y1 };
    until(f, () => o.phase === 'strike', 'the strike');
    expect(ring.phase).toBe('live');
    expect(lane!.phase).toBe('tell');
    ticks(f, Math.max(1, f.ctx.ticks(kitCardDurationS('S2', 'Strike'))));
    // The block has landed: the ring is spent, no block lies yet, the drum rolls and the flight has begun.
    expect(ring.phase).toBe('spent');
    expect(o.phase).toBe('flight');
    expect(o.blocks).toEqual([]);
    expect(lane!.phase).toBe('live');
    // The drum where it landed: its body as wide as the lane, and nothing of it behind the lane's start
    // (the lead's ruling of BUILD-36, 2): half a width ahead of the ring's middle, none behind it.
    const line = { kind: 'capsule' as const, x0: o.roll!.x0, y0: o.roll!.y0, x1: o.roll!.x1, y1: o.roll!.y1, r: n(f, WIDE) / 2 };
    const landed = reachAlong(line, lane!.shape);
    expect(landed.back).toBeCloseTo(0, 9);
    expect(landed.front).toBeCloseTo(n(f, WIDE) / 2, 9);
    expect(landed.aside).toBeCloseTo(n(f, WIDE) / 2, 9);
    const began = f.state.clock.tick;
    const flightUntil = o.until;
    expect(flightUntil - began).toBe(f.ctx.ticks(kitCardNumber('S2', 'Recovery', 'time_s')));
    expect(o.roll).toMatchObject({ from: began, until: lane!.endAt });
    const rolls = f.ctx.ticks(n(f, TIME));
    for (let k = 1; k < rolls; k++) {
      tick(f);
      const s = lane!.shape;
      expect(lane!.phase).toBe('live');
      // A part of the lane's rectangle, corners and all (role.ts, rolledPart).
      expect(s.kind).toBe('box');
      // The drum's way in this tick: from the share of the lane rolled a tick ago to the share rolled now,
      // with half its width before and behind it as its body, as wide as the lane, and nothing of it behind
      // the lane's start or beyond its end.
      const reach = reachAlong(line, s);
      expect(reach.back).toBeCloseTo(Math.max(0, (n(f, LEN) * (k - 1)) / rolls - n(f, WIDE) / 2), 9);
      expect(reach.front).toBeCloseTo(Math.min(n(f, LEN), (n(f, LEN) * k) / rolls + n(f, WIDE) / 2), 9);
      expect(reach.aside).toBeCloseTo(n(f, WIDE) / 2, 9);
      expect(o.blocks).toEqual([]);
    }
    tick(f);
    expect(lane!.phase).toBe('spent');
    expect(o.roll).toBeNull();
    expect(o.blocks).toHaveLength(1);
    expect(o.blocks[0]).toMatchObject({ r: f.kit.drop.blockR, until: f.state.clock.tick + f.ctx.ticks(n(f, 'skylord.block_life_s')) });
    expect(o.blocks[0]!.x).toBeCloseTo(end.x, 9);
    expect(o.blocks[0]!.y).toBeCloseTo(end.y, 9);
    // The flight keeps its own time: the roll adds nothing to the loop.
    expect(o.phase).toBe('flight');
    expect(o.until).toBe(flightUntil);
  });

  it('a drum the ring wall stops halts where its rim touches the wall: the lane is told that long and no longer, and rolled at the same pace', () => {
    const f = fixture();
    const ringOf = f.fight.ring!;
    // The rider between the Skylord and the wall beyond him, nearer the wall than the roll is long.
    const out = toward(f, { x: ringOf.x, y: ringOf.y });
    const room = n(f, LEN) / 2;
    const reach = ringOf.r - f.kit.drop.blockR;
    // Along the line from the body through the ring's middle, `room` short of where a drum's middle may be.
    const along = far(f.body.pos, ringOf);
    const rider = { x: f.body.pos.x + out.x * (along + reach - room), y: f.body.pos.y + out.y * (along + reach - room) };
    const { lane } = locked(f, rider);
    // The card's lane, end to end (the box in its mark).
    const shape = cardLane(lane!);
    expect(far({ x: shape.x0, y: shape.y0 }, { x: shape.x1, y: shape.y1 })).toBeCloseTo(room, 9);
    expect(far({ x: shape.x1, y: shape.y1 }, ringOf)).toBeCloseTo(reach, 9);
    expect(lane!.endAt - lane!.liveAt).toBe(Math.max(1, f.ctx.ticks((n(f, TIME) * room) / n(f, LEN))));
  });

  it('a drum a fallen block stops halts where the two touch; a drum that lands against one does not roll and lies where it fell', () => {
    const f = fixture();
    const middle = { x: f.fight.ring!.x, y: f.fight.ring!.y };
    const u = toward(f, middle);
    const r = f.kit.drop.blockR;
    const gap = n(f, LEN) / 2;
    const lies = { id: 7, x: middle.x + u.x * (gap + r + r), y: middle.y + u.y * (gap + r + r), r, until: f.state.clock.tick + f.ctx.ticks(n(f, 'skylord.block_life_s')) * 4 };
    own(f).blocks.push(lies);
    const { lane } = locked(f, middle);
    // The card's lane, end to end (the box in its mark).
    const shape = cardLane(lane!);
    expect(far({ x: shape.x0, y: shape.y0 }, { x: shape.x1, y: shape.y1 })).toBeCloseTo(gap, 9);
    expect(far({ x: shape.x1, y: shape.y1 }, lies)).toBeCloseTo(r + r, 9);

    const g = fixture();
    const mid = { x: g.fight.ring!.x, y: g.fight.ring!.y };
    const v = toward(g, mid);
    own(g).blocks.push({ id: 7, x: mid.x + v.x * r, y: mid.y + v.y * r, r, until: g.state.clock.tick + g.ctx.ticks(n(g, 'skylord.block_life_s')) * 4 });
    const none = locked(g, mid);
    expect(none.lane).toBeNull();
    expect(marks(g)).toHaveLength(1);
    until(g, () => none.o.phase === 'flight', 'the flight');
    expect(none.o.blocks).toHaveLength(2);
    expect(none.o.blocks[1]).toMatchObject({ x: mid.x, y: mid.y, r });
  });

  it('with no way out of the ring and the lane together the Block Drop is not played: it rests (l.145), and nothing is marked', () => {
    const f = fixture();
    f.answer = (shapes) => shapes.length < 2;
    rideTo(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
    tick(f);
    expect(own(f).phase).toBe('rest');
    expect(own(f).roll).toBeNull();
    expect(marks(f)).toHaveLength(0);
  });

  it('a Rise again in the tell takes the lane with the ring and no block lies; in the roll the drum halts where it is, a fallen block as the others', () => {
    const f = fixture();
    const middle = { x: f.fight.ring!.x, y: f.fight.ring!.y };
    const told = locked(f, middle);
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, TIME));
    expect(told.o.roll).toBeNull();
    expect(marks(f).every((h) => h.phase === 'spent')).toBe(true);
    expect(told.o.blocks).toEqual([]);

    const g = fixture();
    const mid = { x: g.fight.ring!.x, y: g.fight.ring!.y };
    const { o, lane } = locked(g, mid);
    until(g, () => o.phase === 'flight', 'the flight');
    const rolls = g.ctx.ticks(n(g, TIME));
    const some = Math.max(1, Math.floor(rolls / 2));
    ticks(g, some);
    g.role.rest(g.state, g.ctx, g.fight, g.body, n(g, TIME));
    expect(o.roll).toBeNull();
    expect(lane!.phase).toBe('spent');
    expect(o.blocks).toHaveLength(1);
    expect(far(o.blocks[0]!, mid)).toBeCloseTo((n(g, LEN) * some) / rolls, 9);
    // Nothing rolls on after it.
    const lay = { ...o.blocks[0]! };
    ticks(g, rolls);
    expect(o.blocks[0]).toEqual(lay);
  });
});
