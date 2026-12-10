// Keep the Head, the signature of the Seraph of the Long Watch (game-plan/boss-cards/LA8-dawnreach-terrace.md
// l.140 to l.147, its table's Overrides l.135 and l.138): one describe a line of its card, Sees, Happens,
// Never, the stronger form. Every expected number is read from the data by its name, never from the role's
// kit or the signature's file; a place on the ring wall is reckoned here from the ring and the card's
// compass, not through the signature's own `diameter`.
//
// The role asks at every seam of the signature (`begin`, `tick`, `laneOf`, `before`), and the tests ride the
// role's own Head Drop and its dives.
//
// Every number of this signature has its name in the data: no stand-in is used.
import { describe, expect, it, vi } from 'vitest';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { Block, Lane, SkylordKit } from '../../../src/sim/boss/skylord';
import { KEEP_THE_HEAD_KEY, diameter, headOwn, keepTheHead } from '../../../src/sim/boss/skylord-la8';
import { inside, rideTo, standing, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { cueAsks, landFixture, saidAt, turns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two cores under load
// has made such files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<SkylordKit>;
type P = { x: number; y: number };

const LAND = 8;

/** The Seraph: the Skylord's role with the Terrace's signature. */
const seraph = (strong = false): F => landFixture((frame) => skylord(frame, [keepTheHead()]), LAND, 'Skylord', strong);
/** The role with no signature handed in. */
const plain = (strong = false): F => landFixture(skylord, LAND, 'Skylord', strong);
const own = (f: F) => skylordOwn(f.fight);
const keep = (f: F) => headOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const mid = (f: F): P => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });

/**
 * The place of the ring wall so many steps of seraph.dive_step_deg clockwise of north, as the player sees
 * it: north is up the screen, where the state's y is least, and a clockwise turn from north goes east.
 */
function onWall(f: F, steps: number): P {
  const ring = f.fight.ring!;
  const turn = (steps * n(f, 'seraph.dive_step_deg') * Math.PI) / 180;
  return { x: ring.x + ring.r * Math.sin(turn), y: ring.y - ring.r * Math.cos(turn) };
}

/** The steps of half a turn: from a place of the wall to the place across the ring. */
const across = (f: F) => 180 / n(f, 'seraph.dive_step_deg');

/** A lane runs from the wall's place of so many steps to the place across the ring from it. */
function expectDiameter(f: F, lane: Lane, steps: number): void {
  const from = onWall(f, steps);
  const to = onWall(f, steps + across(f));
  expect(lane.x0).toBeCloseTo(from.x, 9);
  expect(lane.y0).toBeCloseTo(from.y, 9);
  expect(lane.x1).toBeCloseTo(to.x, 9);
  expect(lane.y1).toBeCloseTo(to.y, 9);
  expect(lane.length).toBeCloseTo(f.fight.ring!.r + f.fight.ring!.r, 9);
}

/** A place off every diameter of the dives: between two of them, half the ring's radius out. */
function offLanes(f: F): P {
  const a = onWall(f, 1 / 2);
  const m = mid(f);
  return { x: (a.x + m.x) / 2, y: (a.y + m.y) / 2 };
}

/** Runs to the next dive's tell (a Swoop's, or a Cross Dive's first): the lane it is told on. */
function nextDive(f: F): Lane {
  until(f, () => own(f).phase !== 'tell' && own(f).phase !== 'strike', 'the dive under way is over');
  until(f, () => own(f).phase === 'tell' && (own(f).attack === 'swoop' || own(f).attack === 'cross'), 'a dive\'s tell');
  return { ...own(f).lane };
}

/**
 * The role's own Head Drop lands: the head, on the tick it fell. The knight has dodged its ring (l.144): he
 * stands across the ring's middle from where the head was thrown at him.
 */
function dropped(f: F, from: P = offLanes(f)): Block {
  rideTo(f, from);
  untilPhase(f, 'tell', 'drop');
  const m = mid(f);
  rideTo(f, { x: m.x + (m.x - from.x), y: m.y + (m.y - from.y) });
  untilPhase(f, 'flight');
  const head = own(f).blocks[own(f).blocks.length - 1];
  if (!head) throw new Error('no head fell');
  return head;
}

/** A place so far from the head, toward the ring's middle (or away from the wall's nearest place). */
function beside(f: F, head: Block, away: number): P {
  const m = mid(f);
  const d = far(m, head);
  const u = d > 0 ? { x: (m.x - head.x) / d, y: (m.y - head.y) / d } : { x: 1, y: 0 };
  return { x: head.x + u.x * away, y: head.y + u.y * away };
}

describe('Keep the Head, Sees: the dives (LA8 l.141, l.135)', () => {
  it('the first dive of a fight runs north to south through the ring\'s middle, not through the knight', () => {
    const f = seraph();
    expect(f.fight.own[KEEP_THE_HEAD_KEY]).toEqual({ turn: 0, told: [0, 0], dived: false, hand: null, reached: -1, stepped: -1, formed: -1 });
    rideTo(f, offLanes(f));
    const lane = nextDive(f);
    expect(own(f).attack).toBe('swoop');
    expectDiameter(f, lane, 0);
    expect(lane.x0).toBeCloseTo(f.fight.ring!.x, 9);
    expect(lane.y0).toBeLessThan(lane.y1);
    const mark = standing(f).find((h) => h.id === own(f).hazard)!.shape;
    expect(inside(mark, mid(f))).toBe(true);
    expect(inside(mark, f.state.rider.pos)).toBe(false);
  });

  it('the role with no signature dives through the knight', () => {
    const f = plain();
    rideTo(f, offLanes(f));
    untilPhase(f, 'tell', 'swoop');
    const mark = standing(f).find((h) => h.id === own(f).hazard)!.shape;
    expect(inside(mark, f.state.rider.pos)).toBe(true);
    expect(f.fight.own[KEEP_THE_HEAD_KEY]).toBeUndefined();
  });

  it('each dive runs seraph.dive_step_deg clockwise of the last, round the whole clock and on', () => {
    const f = seraph();
    rideTo(f, offLanes(f));
    const round = across(f) + across(f);
    for (let k = 0; k <= round + 1; k++) {
      const lane = nextDive(f);
      expectDiameter(f, lane, k);
      // Clockwise as the player sees it: the second dive starts east of north.
      if (k === 1) expect(lane.x0).toBeGreaterThan(f.fight.ring!.x);
    }
    expect(own(f).loop).toBeGreaterThan(0);
  });

  it('a dive is flown from wall to wall wherever the knight rides, and the head never cuts it (DT4, l.275)', () => {
    const f = seraph();
    // The knight is hit by nothing in this fixture: he stands in the ring's middle, the head falls there,
    // and he stays beside it, so the head lies on every diameter when the dive comes.
    rideTo(f, mid(f));
    untilPhase(f, 'flight');
    const head = own(f).blocks[0]!;
    expect(far(head, mid(f))).toBeCloseTo(0, 9);
    const lane = nextDive(f);
    expect(own(f).blocks.map((b) => b.id)).toEqual([head.id]);
    expect(own(f).stop).toBe(-1);
    expectDiameter(f, lane, 0);
  });
});

describe('Keep the Head, Sees: the watch hand (LA8 l.141)', () => {
  it('no hand lies before the first dive of a fight', () => {
    const f = seraph();
    rideTo(f, offLanes(f));
    until(f, () => {
      expect(keep(f).hand).toBeNull();
      return own(f).phase === 'tell' && own(f).attack === 'swoop';
    }, 'the first dive\'s tell');
  });

  it('from the end of each dive the hand lies along the next diameter, until that dive is told', () => {
    const f = seraph();
    rideTo(f, offLanes(f));
    nextDive(f);
    until(f, () => {
      if (own(f).phase === 'tell' || own(f).phase === 'strike') expect(keep(f).hand).toBeNull();
      return own(f).phase === 'perch';
    }, 'the first dive\'s end');
    // The role turns to the perch within its tick; the signature has seen it by the next.
    tick(f);
    expect(keep(f).hand).toBe(1);
    expectDiameter(f, diameter(f.ctx, f.fight, keep(f).hand!)!, 1);
    until(f, () => {
      if (own(f).phase === 'tell' && own(f).attack === 'swoop') return true;
      expect(keep(f).hand).toBe(1);
      return false;
    }, 'the second dive\'s tell');
    expectDiameter(f, own(f).lane, 1);
    tick(f);
    expect(keep(f).hand).toBeNull();
  });

  it('the hand never lies: every dive of three loops is told on the diameter the hand lay along', () => {
    for (const strong of [false, true]) {
      const f = seraph(strong);
      rideTo(f, offLanes(f));
      nextDive(f);
      let dives = 0;
      for (const go = turns(f); go() && own(f).loop < 3; ) {
        until(f, () => own(f).phase !== 'tell' && own(f).phase !== 'strike', 'the dive is over');
        tick(f);
        let hand: number | null = keep(f).hand;
        until(f, () => {
          if (own(f).phase === 'tell' && (own(f).attack === 'swoop' || own(f).attack === 'cross')) return true;
          hand = keep(f).hand;
          return false;
        }, 'the next dive\'s tell');
        expect(hand).not.toBeNull();
        const lies = diameter(f.ctx, f.fight, hand!)!;
        expect(own(f).lane.x0).toBeCloseTo(lies.x0, 9);
        expect(own(f).lane.y0).toBeCloseTo(lies.y0, 9);
        expect(own(f).lane.x1).toBeCloseTo(lies.x1, 9);
        expect(own(f).lane.y1).toBeCloseTo(lies.y1, 9);
        dives += 1;
      }
      expect(dives).toBeGreaterThan(3);
    }
  });

  it('a dive told and broken off by a Rise again is told again on the same diameter', () => {
    const f = seraph();
    rideTo(f, offLanes(f));
    nextDive(f);
    const second = nextDive(f);
    expectDiameter(f, second, 1);
    // The signature has seen the tell, and the dive is not flown.
    tick(f);
    expect(own(f).phase).toBe('tell');
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'boss_opening_s'));
    tick(f);
    expect(keep(f).turn).toBe(1);
    expect(keep(f).hand).toBe(1);
    const again = nextDive(f);
    expectDiameter(f, again, 1);
  });

  it('a dive whose way out fails is not flown (the kit\'s rule), and the next dive takes its diameter', () => {
    const f = seraph();
    rideTo(f, offLanes(f));
    untilPhase(f, 'flight');
    // The kit plays its plain attack, the drop, in the place of a dive with no way out.
    f.answer = (marks) => (marks.some((m) => m.kind === 'capsule') ? false : undefined);
    until(f, () => own(f).step === 1 && own(f).phase === 'tell', 'the attack at the first dive\'s place');
    expect(own(f).attack).toBe('drop');
    expect(keep(f).turn).toBe(0);
    expect(keep(f).dived).toBe(false);
    f.answer = () => undefined;
    const lane = nextDive(f);
    expectDiameter(f, lane, 0);
  });
});

describe('Keep the Head, Happens (LA8 l.142)', () => {
  it('the knight within seraph.guard_range_L of the head: it comes down over the head and hovers open seraph.reach_open_s', () => {
    const f = seraph();
    const head = dropped(f);
    const where = { x: head.x, y: head.y };
    rideTo(f, beside(f, head, n(f, 'seraph.guard_range_L') / 2));
    rideTo(f, beside(f, head, n(f, 'seraph.guard_range_L') / 2));
    until(f, () => own(f).phase !== 'flight', 'the rest after the Head Drop ends');
    expect(own(f).phase).toBe('beat');
    expect(f.fight.open).toBe(false);
    until(f, () => f.fight.open, 'it has come down to the head');
    expect(far(f.body.pos, where)).toBeCloseTo(0, 9);
    expect(own(f).air).toBe('ground');
    expect(f.body.targetable).toBe(true);
    const open = until(f, () => !f.fight.open, 'the reach is over');
    expect(open).toBe(f.ctx.ticks(n(f, 'seraph.reach_open_s')));
    expect(keep(f).reached).toBe(head.id);
  });

  // Found by the roles' M9 (tests/sim/boss/m9-roles.test.ts) on Dec 3, 2026: the head falls where the knight
  // stood, and he stands nearer the ring wall than the Seraph's body can. Told to come to the head's own
  // place, the role never arrived there (the ring holds its body) and the fight hung in the reach.
  it('a head that fell by the ring wall, nearer it than the Seraph\'s body can stand: it comes down at the nearest place the ring lets it stand, hovers open seraph.reach_open_s and fights on', () => {
    const f = seraph();
    const ring = f.fight.ring!;
    const m = mid(f);
    // The knight against the wall, off every diameter: his own body's radius inside it.
    const w = onWall(f, 1 / 2);
    const share = (ring.r - n(f, 'rider_body_radius_L')) / ring.r;
    const head = dropped(f, { x: m.x + (w.x - m.x) * share, y: m.y + (w.y - m.y) * share });
    const most = ring.r - f.body.radius;
    // The premise: the head lies where the Seraph's body cannot stand.
    expect(far(head, m)).toBeGreaterThan(most);
    rideTo(f, beside(f, head, n(f, 'seraph.guard_range_L') / 2));
    until(f, () => own(f).phase !== 'flight', 'the rest after the Head Drop ends');
    expect(own(f).phase).toBe('beat');
    until(f, () => f.fight.open, 'it has come down to the head');
    // Its place: its own radius inside the wall, on the line from the ring's middle to the head.
    expect(far(f.body.pos, m)).toBeCloseTo(most, 9);
    expect(far(f.body.pos, head)).toBeCloseTo(far(head, m) - most, 9);
    expect(own(f).air).toBe('ground');
    const open = until(f, () => !f.fight.open, 'the reach is over');
    expect(open).toBe(f.ctx.ticks(n(f, 'seraph.reach_open_s')));
    expect(keep(f).reached).toBe(head.id);
    // It fights on: the Swoop is told, and the head lies where it fell.
    untilPhase(f, 'tell', 'swoop');
    expect(own(f).blocks.map((b) => ({ id: b.id, x: b.x, y: b.y }))).toEqual([{ id: head.id, x: head.x, y: head.y }]);
  });

  // The role's own stand brings a place beyond the wall inside it too (beat.ts, standAt: the seam's law for
  // every signature), so the test above is green on either cure. This one asks the signature itself, with
  // no role between: it is red when this file gives the head's own place there, whatever the seam does.
  it('the place the signature gives the role for that reach is one the Seraph\'s body can stand on: asked at its own seam, it is the nearest such place to the head', () => {
    const f = seraph();
    const ring = f.fight.ring!;
    const m = mid(f);
    const w = onWall(f, 1 / 2);
    const share = (ring.r - n(f, 'rider_body_radius_L')) / ring.r;
    const head = dropped(f, { x: m.x + (w.x - m.x) * share, y: m.y + (w.y - m.y) * share });
    const most = ring.r - f.body.radius;
    expect(far(head, m)).toBeGreaterThan(most);
    rideTo(f, beside(f, head, n(f, 'seraph.guard_range_L') / 2));
    const given = keepTheHead().seams.before!(f.state, f.ctx, f.fight, f.body, 'swoop');
    if (!given || !('at' in given) || !given.at) throw new Error('the signature gave no stand with a place');
    expect(given.openS).toBe(n(f, 'seraph.reach_open_s'));
    // Its own radius inside the wall, on the line from the ring's middle to the head: no nearer place holds it.
    expect(far(given.at, m)).toBeCloseTo(most, 9);
    expect(far(given.at, head)).toBeCloseTo(far(head, m) - most, 9);
    // A head the body can stand on is reached at its own place, as before.
    const g = seraph();
    const inner = dropped(g);
    expect(far(inner, mid(g))).toBeLessThanOrEqual(g.fight.ring!.r - g.body.radius);
    rideTo(g, beside(g, inner, n(g, 'seraph.guard_range_L') / 2));
    const plainly = keepTheHead().seams.before!(g.state, g.ctx, g.fight, g.body, 'swoop');
    if (!plainly || !('at' in plainly) || !plainly.at) throw new Error('the signature gave no stand with a place');
    expect(plainly.at).toEqual({ x: inner.x, y: inner.y });
  });

  // The sweep by changed lines (work/reports/land-8.md, the sweep's piece 3): the ring of every fixture
  // stands on the floor's origin, so a place reckoned from the floor's origin in the ring's stead passed
  // the two tests above. Here the ring, the Seraph and the knight are moved off it together.
  it('with the ring off the floor\'s origin that place is reckoned from the ring\'s middle: its own radius inside the wall, on the line from the middle to the head', () => {
    const f = seraph();
    const ring = f.fight.ring!;
    const by = { x: ring.r + ring.r, y: 0 - ring.r };
    ring.x += by.x;
    ring.y += by.y;
    for (const p of new Set([f.body.pos, f.body.prev, f.state.rider.pos])) {
      p.x += by.x;
      p.y += by.y;
    }
    const m = mid(f);
    expect(m.x).not.toBe(0);
    expect(m.y).not.toBe(0);
    const w = onWall(f, 1 / 2);
    const share = (ring.r - n(f, 'rider_body_radius_L')) / ring.r;
    const head = dropped(f, { x: m.x + (w.x - m.x) * share, y: m.y + (w.y - m.y) * share });
    const most = ring.r - f.body.radius;
    expect(far(head, m)).toBeGreaterThan(most);
    rideTo(f, beside(f, head, n(f, 'seraph.guard_range_L') / 2));
    const given = keepTheHead().seams.before!(f.state, f.ctx, f.fight, f.body, 'swoop');
    if (!given || !('at' in given) || !given.at) throw new Error('the signature gave no stand with a place');
    expect(far(given.at, m)).toBeCloseTo(most, 9);
    expect(far(given.at, head)).toBeCloseTo(far(head, m) - most, 9);
  });

  it('the place given is never a negative nought: a head whose place holds one is reached at the plain nought (a place is hashed as it is written)', () => {
    for (const part of ['x', 'y'] as const) {
      const g = seraph();
      const inner = dropped(g);
      inner[part] = -0;
      expect(far(inner, mid(g)), part).toBeLessThanOrEqual(g.fight.ring!.r - g.body.radius);
      rideTo(g, beside(g, inner, n(g, 'seraph.guard_range_L') / 2));
      const plainly = keepTheHead().seams.before!(g.state, g.ctx, g.fight, g.body, 'swoop');
      if (!plainly || !('at' in plainly) || !plainly.at) throw new Error('the signature gave no stand with a place');
      expect(Object.is(plainly.at[part], 0), part).toBe(true);
    }
  });

  it('after the reach it fights on: the Swoop is told with its full tell, on its diameter, and the head lies on', () => {
    const p = plain();
    rideTo(p, offLanes(p));
    untilPhase(p, 'tell', 'swoop');
    const fullTell = own(p).until - own(p).from;
    const f = seraph();
    const head = dropped(f);
    rideTo(f, beside(f, head, n(f, 'seraph.guard_range_L') / 2));
    until(f, () => f.fight.open, 'the reach');
    until(f, () => !f.fight.open, 'the reach is over');
    untilPhase(f, 'tell', 'swoop');
    expect(own(f).step).toBe(1);
    expect(own(f).until - own(f).from).toBe(fullTell);
    expectDiameter(f, own(f).lane, 0);
    expect(own(f).blocks.map((b) => b.id)).toEqual([head.id]);
  });

  it('the head it could not take lies to the end of its life (skylord.block_life_s) where it fell, then is gone', () => {
    const f = seraph();
    const head = dropped(f);
    const fell = f.state.clock.tick;
    const where = { x: head.x, y: head.y };
    expect(head.until - fell).toBe(f.ctx.ticks(n(f, 'skylord.block_life_s')));
    rideTo(f, beside(f, head, n(f, 'seraph.guard_range_L') / 2));
    until(f, () => {
      if (f.state.clock.tick >= head.until) return true;
      expect(own(f).blocks.map((b) => ({ id: b.id, x: b.x, y: b.y }))).toEqual([{ id: head.id, ...where }]);
      return false;
    }, 'the head\'s life ends');
    tick(f);
    expect(own(f).blocks).toEqual([]);
  });

  it('it reaches once for a head: no second reach while that head lies, the knight still beside it', () => {
    const f = seraph();
    const head = dropped(f);
    rideTo(f, beside(f, head, n(f, 'seraph.guard_range_L') / 2));
    let reaches = 0;
    let was = '';
    until(f, () => {
      if (own(f).phase === 'beat' && was !== 'beat') reaches += 1;
      was = own(f).phase;
      return own(f).blocks.length === 0;
    }, 'the head\'s life ends');
    expect(reaches).toBe(1);
    // By the plan's numbers the head's life ends before the loop's next attack is due. A head that lay
    // longer (its life handed in here) is still reached for once: through the call and the second dive.
    const g = seraph();
    const long = dropped(g);
    long.until = g.state.clock.tick + g.ctx.ticks(n(g, 'level_length_s'));
    rideTo(g, beside(g, long, n(g, 'seraph.guard_range_L') / 2));
    reaches = 0;
    was = '';
    let perches = 0;
    until(g, () => {
      if (own(g).phase === 'beat' && was !== 'beat') reaches += 1;
      if (own(g).phase === 'perch' && was !== 'perch') perches += 1;
      was = own(g).phase;
      return perches > 1;
    }, 'the loop\'s second dive is flown');
    expect(own(g).loop).toBe(0);
    expect(own(g).blocks.map((b) => b.id)).toEqual([long.id]);
    expect(reaches).toBe(1);
  });

  it('the knight exactly seraph.guard_range_L from the head keeps it; a hair farther and it is lifted', () => {
    const range = (f: F) => n(f, 'seraph.guard_range_L');
    // A place along an axis from the head whose distance from it is the range to the last bit.
    const exactly = (f: F, head: Block): P => {
      const tries = [{ x: head.x + range(f), y: head.y }, { x: head.x - range(f), y: head.y }, { x: head.x, y: head.y + range(f) }, { x: head.x, y: head.y - range(f) }];
      const found = tries.find((p) => far(p, head) === range(f));
      if (!found) throw new Error('no place lies the range from the head to the last bit');
      return found;
    };
    const f = seraph();
    const head = dropped(f, mid(f));
    const edge = exactly(f, head);
    rideTo(f, edge);
    expect(far(f.state.rider.pos, head)).toBe(range(f));
    until(f, () => own(f).phase !== 'flight', 'the rest ends');
    expect(own(f).phase).toBe('beat');
    expect(own(f).blocks).toHaveLength(1);
    const g = seraph();
    const lifted = dropped(g, mid(g));
    const hair = range(g) / g.ctx.ticks(n(g, 'level_length_s'));
    rideTo(g, { x: lifted.x + (edge.x - head.x) * (1 + hair), y: lifted.y + (edge.y - head.y) * (1 + hair) });
    expect(far(g.state.rider.pos, lifted)).toBeGreaterThan(range(g));
    until(g, () => own(g).phase !== 'flight', 'the rest ends');
    expect(own(g).phase).toBe('tell');
    expect(own(g).blocks).toEqual([]);
  });

  it('the knight farther away: it lifts the head and flies on, with no opening before its dive', () => {
    const f = seraph();
    const head = dropped(f);
    expect(far(f.state.rider.pos, head)).toBeGreaterThan(n(f, 'seraph.guard_range_L'));
    until(f, () => {
      expect(f.fight.open).toBe(false);
      return own(f).phase !== 'flight';
    }, 'the rest ends');
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('swoop');
    expect(own(f).blocks).toEqual([]);
    expect(keep(f).reached).toBe(-1);
  });

  it('the role with no signature lets the block lie and never comes for it', () => {
    const f = plain();
    const head = dropped(f);
    rideTo(f, beside(f, head, n(f, 'seraph.guard_range_L') / 2));
    until(f, () => own(f).phase !== 'flight', 'the rest ends');
    expect(own(f).phase).toBe('tell');
    expect(own(f).blocks).toHaveLength(1);
  });

  it('a new head falls in the next loop, and it is reached for or lifted as the first', () => {
    const f = seraph();
    const first = dropped(f);
    rideTo(f, beside(f, first, n(f, 'seraph.guard_range_L') / 2));
    until(f, () => own(f).loop === 1 && own(f).phase === 'flight', 'the second Head Drop');
    const second = own(f).blocks[own(f).blocks.length - 1]!;
    expect(second.id).toBeGreaterThan(first.id);
    expect(own(f).blocks).toHaveLength(1);
    rideTo(f, beside(f, second, n(f, 'seraph.guard_range_L') / 2));
    until(f, () => own(f).phase !== 'flight', 'the rest ends');
    expect(own(f).phase).toBe('beat');
    until(f, () => f.fight.open, 'the second reach');
    expect(keep(f).reached).toBe(second.id);
  });
});

describe('Keep the Head, one head (LA8 l.142)', () => {
  it('a Rise again in the flight after a Head Drop: the head on the floor is lifted for the new drop, with no reach', () => {
    const f = seraph();
    const head = dropped(f);
    rideTo(f, beside(f, head, n(f, 'seraph.guard_range_L') / 2));
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'boss_opening_s'));
    until(f, () => {
      expect(own(f).phase).not.toBe('beat');
      return own(f).phase === 'tell';
    }, 'the next attack\'s tell');
    expect(own(f).attack).toBe('drop');
    expect(own(f).blocks).toEqual([]);
    expect(keep(f).reached).toBe(-1);
    untilPhase(f, 'flight');
    expect(own(f).blocks).toHaveLength(1);
    expect(own(f).blocks[0]!.id).toBeGreaterThan(head.id);
  });

  it('a Rise again after a reach: the head it could not take is lifted for the new drop, and the new head can be kept', () => {
    const f = seraph();
    const head = dropped(f);
    rideTo(f, beside(f, head, n(f, 'seraph.guard_range_L') / 2));
    until(f, () => f.fight.open, 'the reach');
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'boss_opening_s'));
    untilPhase(f, 'tell', 'drop');
    expect(own(f).blocks).toEqual([]);
    untilPhase(f, 'flight');
    const next = own(f).blocks[0]!;
    expect(own(f).blocks).toHaveLength(1);
    rideTo(f, beside(f, next, n(f, 'seraph.guard_range_L') / 2));
    until(f, () => f.fight.open, 'the reach for the new head');
    expect(keep(f).reached).toBe(next.id);
  });

  it('a drop the kit plays in a dive\'s place while a kept head lies: the new head is come for, the old is not', () => {
    const f = seraph();
    const head = dropped(f);
    rideTo(f, beside(f, head, n(f, 'seraph.guard_range_L') / 2));
    until(f, () => f.fight.open, 'the reach');
    f.answer = (marks) => (marks.some((m) => m.kind === 'capsule') ? false : undefined);
    until(f, () => own(f).phase === 'tell', 'the attack at the dive\'s place');
    expect(own(f).attack).toBe('drop');
    f.answer = () => undefined;
    untilPhase(f, 'flight');
    expect(own(f).blocks.map((b) => b.id)).toEqual([head.id, head.id + 1]);
    const fresh = own(f).blocks[1]!;
    rideTo(f, beside(f, fresh, n(f, 'seraph.guard_range_L') / 2));
    until(f, () => f.fight.open, 'the reach for the new head');
    expect(far(f.body.pos, fresh)).toBeCloseTo(0, 9);
    expect(keep(f).reached).toBe(fresh.id);
  });
});

describe('Keep the Head, Never (LA8 l.145)', () => {
  it('the Seraph never hurts the knight while it reaches: no mark of its own stands from the rest\'s end to the reach\'s end', () => {
    const f = seraph();
    const head = dropped(f);
    rideTo(f, beside(f, head, n(f, 'seraph.guard_range_L') / 2));
    until(f, () => own(f).phase === 'beat', 'it comes for the head');
    until(f, () => {
      if (own(f).phase !== 'beat') return true;
      expect(standing(f)).toEqual([]);
      expect(f.body.contact).toBe(false);
      return false;
    }, 'the reach is over');
  });

  it('the head never moves while it lies on the floor, kept or lifted', () => {
    const f = seraph();
    const head = dropped(f);
    const where = { x: head.x, y: head.y, r: head.r, until: head.until };
    rideTo(f, beside(f, head, n(f, 'seraph.guard_range_L') / 2));
    until(f, () => {
      const lies = own(f).blocks.find((b) => b.id === head.id);
      if (!lies) return true;
      expect({ x: lies.x, y: lies.y, r: lies.r, until: lies.until }).toEqual(where);
      return false;
    }, 'the head is gone');
  });

  it('the knight is not moved and not slowed by the signature: nothing of it writes the rider', () => {
    const f = seraph();
    const head = dropped(f);
    const where = beside(f, head, n(f, 'seraph.guard_range_L') / 2);
    rideTo(f, where);
    rideTo(f, where);
    const before = structuredClone(f.state.rider);
    until(f, () => f.fight.open, 'the reach');
    until(f, () => !f.fight.open, 'the reach is over');
    expect(f.state.rider).toEqual(before);
  });
});

describe('Keep the Head, the stronger form (LA8 l.147, l.138)', () => {
  it('a Cross Dive runs along the next diameter and the one skylord.cross.angle_deg on; the next dive follows the second', () => {
    const f = seraph(true);
    rideTo(f, offLanes(f));
    const on = n(f, 'skylord.cross.angle_deg') / n(f, 'seraph.dive_step_deg');
    expectDiameter(f, nextDive(f), 0);
    expectDiameter(f, nextDive(f), 1);
    const first = nextDive(f);
    expect(own(f).attack).toBe('cross');
    expectDiameter(f, first, 2);
    expectDiameter(f, own(f).second, 2 + on);
    until(f, () => own(f).dive === 2 && own(f).phase === 'strike', 'the second dive of the cross');
    expectDiameter(f, own(f).lane, 2 + on);
    const after = nextDive(f);
    expect(own(f).loop).toBe(1);
    expectDiameter(f, after, 2 + on + 1);
  });

  it('the watch hand moves on from the second lane of a Cross Dive, and lies nowhere while the cross is told and flown', () => {
    const f = seraph(true);
    rideTo(f, offLanes(f));
    const on = n(f, 'skylord.cross.angle_deg') / n(f, 'seraph.dive_step_deg');
    nextDive(f);
    nextDive(f);
    nextDive(f);
    expect(own(f).attack).toBe('cross');
    tick(f);
    until(f, () => {
      if (own(f).attack !== 'cross' || own(f).phase === 'perch') return true;
      expect(keep(f).hand).toBeNull();
      return false;
    }, 'the cross is over');
    tick(f);
    expect(keep(f).hand).toBe(2 + on + 1);
  });

  it('a Cross Dive whose second lane the kit cancels: the hand moves on from the first, the lane last flown', () => {
    const f = seraph(true);
    rideTo(f, offLanes(f));
    nextDive(f);
    nextDive(f);
    nextDive(f);
    expect(own(f).attack).toBe('cross');
    // The second lane's own way-out check, when its fill would start (the kit's rule).
    f.answer = () => (own(f).attack === 'cross' && own(f).phase === 'strike' ? false : undefined);
    untilPhase(f, 'perch');
    expect(own(f).dive).toBe(0);
    f.answer = () => undefined;
    tick(f);
    expect(keep(f).hand).toBe(3);
    expectDiameter(f, nextDive(f), 3);
  });
});

describe('Keep the Head, its sounds (game-plan/sound/cues.tsv, B386, B388 and B389)', () => {
  const CUES = ['B386', 'B388', 'B389'] as const;

  it('the data asks for the three cues by a moment of the Seraph, and of its stronger form', () => {
    for (const strong of [false, true]) {
      const f = seraph(strong);
      for (const cue of CUES) expect(cueAsks(f, cue, 'bossBeat', cue)).toBe(true);
    }
  });

  it('B386, the watch hand ticks: nothing before the first dive\'s end; said on the first tick the hand lies along the next diameter, and once more at each dive\'s end', () => {
    const f = seraph();
    rideTo(f, offLanes(f));
    nextDive(f);
    until(f, () => {
      expect(saidAt(f, 'B386')).toEqual([]);
      return own(f).phase === 'perch';
    }, 'the first dive\'s end');
    tick(f);
    expect(keep(f).hand).toBe(1);
    const first = f.state.clock.tick;
    expect(saidAt(f, 'B386')).toEqual([first]);
    // The hand lies on: it ticks no more until it steps on.
    until(f, () => own(f).phase === 'tell' && own(f).attack === 'swoop', 'the second dive\'s tell');
    expect(saidAt(f, 'B386')).toEqual([first]);
    until(f, () => keep(f).hand !== null && keep(f).hand !== 1, 'the hand steps on after the second dive');
    expect(saidAt(f, 'B386')).toEqual([first, f.state.clock.tick]);
    expect(keep(f).stepped).toBe(keep(f).hand);
  });

  it('B386 is not said for a hand that comes back to the diameter it lay along: a dive told and broken off by a Rise again', () => {
    const f = seraph();
    rideTo(f, offLanes(f));
    nextDive(f);
    nextDive(f);
    tick(f);
    expect(keep(f).hand).toBeNull();
    const said = saidAt(f, 'B386');
    expect(said).toHaveLength(1);
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'boss_opening_s'));
    tick(f);
    expect(keep(f).hand).toBe(1);
    expect(saidAt(f, 'B386')).toEqual(said);
  });

  it('B388, the reach hum: said on the tick it comes for its head in the rest after a Head Drop, the knight beside the head (it hovers open) or far from it (it lifts the head); once', () => {
    const near = seraph();
    const head = dropped(near);
    rideTo(near, beside(near, head, n(near, 'seraph.guard_range_L') / 2));
    rideTo(near, beside(near, head, n(near, 'seraph.guard_range_L') / 2));
    until(near, () => {
      if (own(near).phase === 'flight') expect(saidAt(near, 'B388')).toEqual([]);
      return own(near).phase !== 'flight';
    }, 'the rest after the Head Drop ends');
    expect(own(near).phase).toBe('beat');
    const came = near.state.clock.tick;
    expect(saidAt(near, 'B388')).toEqual([came]);
    until(near, () => near.fight.open, 'it has come down to the head');
    until(near, () => !near.fight.open, 'the reach is over');
    expect(saidAt(near, 'B388')).toEqual([came]);

    const far = seraph();
    dropped(far);
    until(far, () => own(far).phase !== 'flight', 'the rest ends');
    expect(own(far).attack).toBe('swoop');
    expect(own(far).blocks).toEqual([]);
    expect(saidAt(far, 'B388')).toEqual([far.state.clock.tick]);
  });

  it('B389, the head forms again: after a reach in vain, said once when the fallen head\'s life has ended and it lies no more; not while it lies', () => {
    const f = seraph();
    const head = dropped(f);
    rideTo(f, beside(f, head, n(f, 'seraph.guard_range_L') / 2));
    until(f, () => {
      expect(saidAt(f, 'B389')).toEqual([]);
      return f.state.clock.tick >= head.until;
    }, 'the head\'s life ends');
    expect(keep(f).reached).toBe(head.id);
    // The role took the head off on this tick, inside its own step, after the signature was asked: it is
    // seen gone on the next.
    expect(own(f).blocks).toEqual([]);
    expect(saidAt(f, 'B389')).toEqual([]);
    tick(f);
    const formed = f.state.clock.tick;
    expect(formed).toBe(head.until + 1);
    expect(saidAt(f, 'B389')).toEqual([formed]);
    expect(keep(f).formed).toBe(head.id);
    until(f, () => own(f).loop >= 1, 'the next loop');
    expect(saidAt(f, 'B389')).toEqual([formed]);
  });

  it('B389 is not said for a head it lifted: the knight far from it; nor for a head reached for in vain and lifted for the new drop of a Rise again', () => {
    const f = seraph();
    dropped(f);
    until(f, () => own(f).phase !== 'flight', 'the rest ends');
    until(f, () => own(f).phase === 'perch', 'the dive\'s end');
    tick(f);
    tick(f);
    expect(saidAt(f, 'B389')).toEqual([]);

    const g = seraph();
    const head = dropped(g);
    rideTo(g, beside(g, head, n(g, 'seraph.guard_range_L') / 2));
    until(g, () => g.fight.open, 'the reach');
    g.role.rest(g.state, g.ctx, g.fight, g.body, n(g, 'boss_opening_s'));
    untilPhase(g, 'tell', 'drop');
    expect(own(g).blocks).toEqual([]);
    expect(keep(g).formed).toBe(head.id);
    untilPhase(g, 'flight');
    expect(saidAt(g, 'B389')).toEqual([]);
  });

  it('the role with no signature says none of the three through a whole loop', () => {
    const f = plain();
    until(f, () => own(f).loop >= 1, 'a whole loop');
    for (const cue of CUES) expect(saidAt(f, cue)).toEqual([]);
  });
});
