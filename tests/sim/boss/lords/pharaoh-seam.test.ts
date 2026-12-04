// O126: D3 Beneath the Crown's thin neutral trail (game-plan/ENEMIES-lords.md l.318 to l.326: Tell "a thin
// neutral trail runs from the old position"; Wind-up "pillars trail the neutral sand seam"; Strike "The travel
// seam never hurts"). The seam stands in the fight's view as a prop that is no hazard and no solid, from the
// tick the tell stands to the strike's end. What a test expects is the plan's own line (plan-lords.ts), a
// setting, or the fight's own state. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import type { Enemy, Shape, Vec } from '../../../../src/sim/contract/index';
import { solidsOf } from '../../../../src/sim/contract/index';
import { SEAM } from '../../../../src/sim/boss/lords/pharaoh';
import { at, enter, events, hazards, lordFixture, own, rideTo, tick, toGate, toPhase, until, view } from './helpers';
import type { LordFixture } from './helpers';
import { inRange } from './lord-suite';
import { pharaohAnswer } from './pharaoh-answers';
import { take, takeWords } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const D3 = 'D3. Beneath the Crown, Pharaoh of Dust';
const LAND = 4;
const QUARTER = Math.PI / 2;
/** Lengths of the tests, to stand a rider near a thing or well away from it: no numbers of the game. */
const STEP = 2;
const FAR = 6;
const HAIR = 1e-9;

const [, most] = take(D3, 'When', 'Take a point NUM L ahead of the locked rider heading, or at the rider if still\\. Clamp the endpoint to the nearest legal point no more than NUM L from the Pharaoh');
const [r] = take(D3, 'Tell', '^NUM L radius Landing ring, NUM s\\.');
const [strikeS] = take(D3, 'Strike', '^NUM s, Heavy\\.');

type Capsule = Extract<Shape, { kind: 'capsule' }>;
const seams = (f: LordFixture) => view(f).props.filter((p) => p.kind === SEAM);
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const ringOf = (f: LordFixture): Vec => {
  const s = hazards(f)[0]!.shape;
  if (s.kind !== 'circle') throw new Error(`the Landing ring is a ${s.kind}`);
  return { x: s.x, y: s.y };
};
/** How far a point lies from the straight line between two points, and where along it (0 at `a`, 1 at `b`). */
function onLine(p: Vec, a: Vec, b: Vec): { off: number; share: number } {
  const len = far(a, b);
  const ux = (b.x - a.x) / len;
  const uy = (b.y - a.y) / len;
  const along = (p.x - a.x) * ux + (p.y - a.y) * uy;
  return { off: Math.abs((p.x - a.x) * uy - (p.y - a.y) * ux), share: along / len };
}

/** The fight at D3's lock (the first tell of Phase II), the rider put where `place` says before it. */
function locked(place: (f: LordFixture, body: Enemy) => void, rider = false): { f: LordFixture; body: Enemy; from: Vec } {
  const f = lordFixture({ land: LAND, rider });
  const body = enter(f);
  place(f, body);
  const from = { ...body.pos };
  toPhase(f, 2);
  return { f, body, from };
}
/** The rider well off to one side: the seam is as long as the card lets it be. */
const offAside = (g: LordFixture, b: Enemy): void => rideTo(g, at(b.pos, QUARTER, FAR));

describe("D3 Beneath the Crown: the travel seam, a thin neutral trail from his old position", () => {
  it("the plan's own words of the seam stand in the card", () => {
    expect(takeWords(D3, 'Tell', '(a thin neutral trail runs from the old position)')).toHaveLength(1);
    expect(takeWords(D3, 'Wind-up', '(pillars trail the neutral sand seam)')).toHaveLength(1);
    expect(takeWords(D3, 'Strike', '(The travel seam never hurts)')).toHaveLength(1);
    expect(FAR).toBeGreaterThan(most!);
  });

  it('on the tick the tell stands: one prop of the card, a line of no width from where he stood to the middle of the Landing ring, not solid, to the strike\'s end', () => {
    const { f, body, from } = locked(offAside);
    expect(own(f)).toMatchObject({ step: 'tell', card: 'D3', fallback: false });
    expect(f.state.clock.tick).toBe(own(f).from);
    expect(view(f).props).toHaveLength(1);
    const seam = seams(f)[0]!;
    const end = ringOf(f);
    expect(seam).toEqual({
      card: 'D3', kind: SEAM, solid: false, from: own(f).from, until: own(f).until + f.ctx.ticks(strikeS!),
      shape: { kind: 'capsule', x0: from.x, y0: from.y, x1: end.x, y1: end.y, r: 0 },
    });
    // His old position is where his body stands on that tick: he has not yet moved.
    expect(far(body.pos, from)).toBeLessThan(HAIR);
    // The clamp of the card: the seam is as long as the stated reach and no longer.
    expect(far(from, end)).toBeCloseTo(most!);
  });

  it('it is no mark of danger and no solid: no hazard beside the Landing ring, no barrier, no solid of the state, through the whole tell and strike', () => {
    const { f, body } = locked(offAside);
    const first = JSON.stringify(seams(f));
    const solids = solidsOf(f.state).length;
    let seen = 0;
    while (own(f).card === 'D3' && (own(f).step === 'tell' || own(f).step === 'strike')) {
      seen += 1;
      // It stands unchanged: fixed at the lock, wherever the rider goes after.
      rideTo(f, at(body.pos, -QUARTER, STEP + seen / f.data.stepHz));
      expect(JSON.stringify(seams(f))).toBe(first);
      const mine = f.state.hazards.filter((h) => h.ownerId === body.id && h.phase !== 'spent');
      expect(mine).toHaveLength(1);
      expect(mine[0]!.shape.kind).toBe('circle');
      expect(f.state.field.barriers ?? []).toHaveLength(0);
      expect(solidsOf(f.state)).toHaveLength(solids);
      tick(f);
    }
    // Every tick from the one the tell stood on to the last of the strike.
    const laid = JSON.parse(first) as { from: number; until: number }[];
    expect(seen).toBe(laid[0]!.until - laid[0]!.from);
    expect(own(f).step).toBe('recovery');
  });

  it('"the hittable body follows the visible seam": on every tick of the tell his body stands on the seam, further along it each tick, and at its end through the strike', () => {
    const { f, body } = locked(offAside);
    const s = seams(f)[0]!.shape as Capsule;
    const a = { x: s.x0, y: s.y0 };
    const b = { x: s.x1, y: s.y1 };
    let last = -1;
    while (own(f).step === 'tell') {
      const on = onLine(body.pos, a, b);
      expect(on.off).toBeLessThan(HAIR);
      expect(on.share).toBeGreaterThan(last);
      expect(on.share).toBeLessThan(1);
      last = on.share;
      tick(f);
    }
    expect(own(f).step).toBe('strike');
    while (own(f).step === 'strike') {
      expect(far(body.pos, b)).toBeLessThan(HAIR);
      expect(seams(f)).toHaveLength(1);
      tick(f);
    }
  });

  it('the strike ended: the seam is gone on the first tick of the recovery, the tick its `until` names', () => {
    const { f } = locked(offAside);
    const seam = seams(f)[0]!;
    until(f, () => own(f).step === 'recovery', "D3's recovery");
    expect(f.state.clock.tick).toBe(seam.until);
    expect(view(f).props).toHaveLength(0);
  });

  it('"The travel seam never hurts": a rider under the real rider\'s rules who stands on the trail behind him, clear of his body and of the ring, through the rest of the tell and the whole strike takes no hit', () => {
    const { f, body } = locked(offAside, true);
    const s = seams(f)[0]!.shape as Capsule;
    const a = { x: s.x0, y: s.y0 };
    const b = { x: s.x1, y: s.y1 };
    const before = events(f, 'riderHit').length;
    // Wait until he has gone most of the way; then stand on the seam near its start.
    const tell = own(f).until - own(f).from;
    until(f, () => f.state.clock.tick - own(f).from >= tell - Math.ceil(tell / 4), 'most of the tell');
    const stand = { x: a.x + (b.x - a.x) / 8, y: a.y + (b.y - a.y) / 8 };
    // The test's own premise: the place is on the seam, outside the Landing ring and clear of his body.
    expect(onLine(stand, a, b).off).toBeLessThan(HAIR);
    expect(far(stand, b)).toBeGreaterThan(r! + f.data.number('rider_body_radius_L'));
    expect(far(stand, body.pos)).toBeGreaterThan(body.radius + f.data.number('rider_body_radius_L'));
    let stood = 0;
    while (own(f).card === 'D3' && (own(f).step === 'tell' || own(f).step === 'strike')) {
      rideTo(f, stand);
      tick(f);
      stood += 1;
    }
    expect(stood).toBeGreaterThan(f.ctx.ticks(strikeS!));
    expect(own(f).step).toBe('recovery');
    expect(events(f, 'riderHit').length).toBe(before);
    // The control of this test: the same rider in the middle of the Landing ring is hit (pharaoh-cards.test.ts).
  });

  it('"If no visible seam fits, use D4": the plain fallback takes the slot and no seam is laid', () => {
    const { f } = locked((g, b) => {
      rideTo(g, at(b.pos, QUARTER, STEP + STEP));
      const mid = at(b.pos, QUARTER, STEP);
      // The test's hand: one small solid between him and the rider.
      g.state.field.solids = [{ id: 1, class: 'small', shape: { kind: 'circle', x: mid.x, y: mid.y, r: HAIR } }];
    });
    expect(own(f)).toMatchObject({ step: 'tell', card: 'D4', fallback: true });
    while (own(f).step === 'tell' || own(f).step === 'strike') {
      expect(view(f).props).toHaveLength(0);
      tick(f);
    }
  });

  it('a gate in his tell takes the seam with every other thing of the card', () => {
    const { f } = locked(offAside);
    tick(f);
    expect(seams(f)).toHaveLength(1);
    toGate(f);
    expect(own(f).step).toBe('break');
    expect(view(f).props).toHaveLength(0);
  });

  it('a Rise again in his strike takes the seam', () => {
    const { f } = locked(offAside);
    until(f, () => own(f).step === 'strike', "D3's strike");
    expect(seams(f)).toHaveLength(1);
    f.modules.boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(view(f).props).toHaveLength(0);
  });

  it('through two loops of Phase II a seam stands on the ticks of D3\'s own tell and strike and on no other tick, one at a time, each from where he stood at that lock', () => {
    const f = lordFixture({ land: LAND });
    const body = enter(f);
    toPhase(f, 2);
    let tells = 0;
    let was = '';
    let from: Vec = { ...body.pos };
    const ticks = f.ctx.ticks(f.data.number('lord_arrival_s'));
    for (let i = 0; i < ticks && tells < 3; i++) {
      const o = own(f);
      const busy = o.card === 'D3' && !o.fallback && (o.step === 'tell' || o.step === 'strike');
      const now = `${o.card} ${o.step}`;
      if (now !== was && o.step === 'tell' && o.card === 'D3' && !o.fallback) {
        tells += 1;
        from = { ...body.pos };
      }
      was = now;
      expect(seams(f), `tick ${f.state.clock.tick}, ${now}`).toHaveLength(busy ? 1 : 0);
      if (busy) {
        const s = seams(f)[0]!.shape as Capsule;
        expect(far({ x: s.x0, y: s.y0 }, from)).toBeLessThan(HAIR);
      }
      // Hits keep the fight in Phase II: none. The rider answers each card and comes back in range.
      if (o.step === 'tell' || o.step === 'strike') {
        const to = pharaohAnswer(f, o, body);
        if (to) rideTo(f, to);
      } else inRange(f);
      tick(f);
    }
    expect(tells).toBe(3);
  });
});
