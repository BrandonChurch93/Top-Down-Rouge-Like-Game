// O824 (the lead's word of Dec 3, 2026, 7:56 PM and 8:26 PM MT, on the plan's own line read to its end,
// ENEMIES-lords.md V4 l.99: "A rim-shortened lane takes proportionally less time and the warning ends at that
// stop"): a stretch whose proportional strike time comes to no tick lays no hazard and plays no tell for it.
// A lord held against the wall, the rider at the wall beside him, locks such a stretch for a run of his own
// body (V4, W1): a run of float dust. A card left with no stretch at all has no placement (l.30): the phase's
// plain fallback takes the slot, and where the card is the plain fallback itself, the harmless plain recovery.
// What a test expects is the plan's own line (plan-lords.ts); the bearings are the test's, none of the game.
import { describe, expect, it, vi } from 'vitest';
import { NEAR, at, enter, hazards, lordBody, lordFixture, own, rideTo, tick, toGate, toPhase, until } from './helpers';
import type { LordFixture } from './helpers';
import { inRange } from './lord-suite';
import { take } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const V4 = 'V4. Last Gate, Castellan Vane';
const W1 = 'W1. Antler Rush, The Horned Warden';
const W5 = 'W5. Cut Down the Trail, The Horned Warden';
const W6 = 'W6. Crown in the Oak, The Horned Warden';
const B4 = 'B4. Undertow Mooring, The Drowned Baron';
const TURN = 2 * Math.PI;
/** Where the tests at the wall stand: a bearing off every axis, and how far round the wall a rider beside him waits. */
const BEARING = TURN / 16;
const ROUND = TURN / 32;
/**
 * How far round the wall the rider waits in the sweep of W6 and B4: straight beyond the lord, then in the
 * corner between his front edge and the wall, then beside him, clear of it, in even steps. The test's own
 * bearings and its own count of them.
 */
const SWEEP_STEPS = 48;
const SWEEP = Array.from({ length: SWEEP_STEPS + 1 }, (_, i) => (TURN / 16) * (i / SWEEP_STEPS));
/** A part of a length so small that its time at any pace of a card comes to no tick, and still more than float dust. */
const HAIR = 1e-6;

/** The name on a card, which its hazards carry (Hazard.attack): the heading's words between its code and its lord. */
const nameOf = (heading: string): string => /^\w+\. (.+), /.exec(heading)![1]!;
/** The seconds a run of `length` takes at a pace of `paceL` L in `paceS` s, in ticks as the game counts them. */
const ticksOf = (f: LordFixture, length: number, paceL: number, paceS: number): number => f.ctx.ticks((length * paceS) / paceL);

/**
 * The lord held on a bearing, `inward` short of where his body meets the wall, and the rider at the wall
 * `round` of a turn on from him (none: straight beyond him, under his front edge).
 */
function nearTheWall(f: LordFixture, bearing: number, inward: number, round: number): void {
  const ring = f.state.boss!.ring!;
  const body = lordBody(f);
  body.pos = at(ring, bearing, ring.r - body.radius - inward);
  body.prev = { ...body.pos };
  rideTo(f, at(ring, bearing + round, ring.r - NEAR));
}

/** How far his body may run on his aim before it meets the wall (the cards' own reckoning of a run's stop). */
function room(f: LordFixture): number {
  const ring = f.state.boss!.ring!;
  const body = lordBody(f);
  const aim = own(f).aim;
  const ox = body.pos.x - ring.x;
  const oy = body.pos.y - ring.y;
  const b = ox * Math.cos(aim) + oy * Math.sin(aim);
  const disc = b * b - (ox * ox + oy * oy - (ring.r - body.radius) ** 2);
  return disc <= 0 ? 0 : Math.max(0, Math.sqrt(disc) - b);
}

describe('a stretch whose time comes to no tick lays no hazard and plays no tell (O824)', () => {
  const [, , v4L, v4S] = take(V4, 'Strike', '^Up to NUM s, Crushing\\. He bursts down the NUM L wide lane at a fixed attack pace of NUM L per NUM s');
  const [, , forkL] = take(W1, 'Tell', '^Charge lane, NUM s\\. Paired fork-shaped chevrons run inside a NUM L strip\\. In the last NUM L the strip flares');
  const [, , w1L, w1S] = take(W1, 'Strike', '^Up to NUM s, Heavy once\\. The moving antler front \\(NUM L deep, `lord_moving_head_depth_L`\\) travels at NUM L per NUM s');
  const [recoveryS] = take(W1, 'Recovery', '^NUM s\\.');

  /** The Warden through his first loop of Phase I with the rider in range, then held by `place` to the next W1 (the loop's first slot again, l.133). */
  function toNextW1(f: LordFixture, place: () => void, stop: () => boolean): string[] {
    let pinned = false;
    const steps: string[] = [];
    until(f, () => {
      if (own(f).card === 'W2' && own(f).step === 'recovery') pinned = true;
      if (pinned) place();
      else inRange(f);
      if (pinned && own(f).card === 'W1') steps.push(own(f).step);
      return pinned && own(f).card === 'W1' && stop();
    }, 'the next W1');
    return steps;
  }

  it('V4 Last Gate, Vane against the wall and the rider at the wall beside him: his run comes to no tick, no lane of it is laid and V4 plays no tell; the plain fallback V2 has the slot at once', () => {
    const f = lordFixture();
    enter(f);
    toPhase(f, 3);
    const ring = f.state.boss!.ring!;
    // His order in Phase III is V5, V2, V4 (ENEMIES-lords.md l.54): the rider waits at the ring's middle until
    // V2 is done, then the lord is held against the wall with the rider at the wall a little round from him.
    let pinned = false;
    const played: string[] = [];
    until(f, () => {
      if (own(f).card === 'V2' && own(f).step === 'recovery' && !own(f).fallback) pinned = true;
      if (pinned) nearTheWall(f, BEARING, HAIR, ROUND);
      else rideTo(f, { x: ring.x, y: ring.y });
      if (pinned && own(f).slot === 2) played.push(`${own(f).card} ${own(f).step}`);
      return pinned && own(f).slot === 2 && own(f).step !== 'rest' && own(f).step !== 'approach';
    }, 'the slot of V4');
    expect(room(f)).toBeGreaterThan(0);
    expect(ticksOf(f, room(f), v4L!, v4S!)).toBe(0);
    expect(own(f)).toMatchObject({ card: 'V2', fallback: true, slot: 2 });
    expect(own(f).from).toBe(f.state.clock.tick);
    expect(played.filter((p) => p.startsWith('V4'))).toEqual([]);
    expect(hazards(f).filter((h) => h.attack === nameOf(V4))).toEqual([]);
  });

  it('W1 Antler Rush, the Warden\'s own plain fallback, against the wall with the rider at the wall beside him: his run comes to no tick, no lane is laid and no tell played; he takes the harmless plain recovery and the slot is spent', () => {
    const f = lordFixture({ land: 2 });
    enter(f);
    const steps = toNextW1(f, () => nearTheWall(f, BEARING, HAIR, ROUND), () => own(f).step === 'recovery' || own(f).step === 'strike');
    expect(room(f)).toBeGreaterThan(0);
    expect(ticksOf(f, room(f), w1L!, w1S!)).toBe(0);
    expect(steps).not.toContain('tell');
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'W1', fallback: true, slot: 0 });
    expect(own(f).from).toBe(f.state.clock.tick);
    expect(hazards(f)).toEqual([]);
    // The plain recovery of the card, then the rest and the loop's next slot: the slot is spent.
    const from = own(f).from;
    until(f, () => { nearTheWall(f, BEARING, HAIR, ROUND); return own(f).step !== 'recovery'; }, 'the recovery ends');
    expect(f.state.clock.tick - from).toBe(f.ctx.ticks(recoveryS!));
    expect(own(f).step).toBe('rest');
    until(f, () => { nearTheWall(f, BEARING, HAIR, ROUND); return own(f).step !== 'rest'; }, 'the rest ends');
    expect(own(f).slot).toBe(1);
  });

  it('W5 Cut Down the Trail gives its slot to the plain fallback W1 while he is against the wall with the rider straight beyond him: W1\'s run comes to no tick there too, and he takes the harmless plain recovery with no tell of either card', () => {
    const f = lordFixture({ land: 2 });
    enter(f);
    toPhase(f, 2);
    // His order in Phase II is W4, W2, W5 (l.133): the rider stays in range until W2 is done, then the lord
    // is held against the wall with the rider at the wall straight beyond him, where W5's line has no room
    // to answer (l.30) and the plain fallback W1 no run.
    let pinned = false;
    const played: string[] = [];
    until(f, () => {
      if (own(f).card === 'W2' && own(f).step === 'recovery') pinned = true;
      if (pinned) nearTheWall(f, BEARING, 0, 0);
      else inRange(f);
      if (pinned && own(f).slot === 2) played.push(`${own(f).card} ${own(f).step}`);
      return pinned && own(f).slot === 2 && own(f).step !== 'rest' && own(f).step !== 'approach';
    }, 'the slot of W5');
    expect(ticksOf(f, room(f), w1L!, w1S!)).toBe(0);
    expect(own(f)).toMatchObject({ step: 'recovery', card: 'W1', fallback: true, slot: 2 });
    expect(own(f).from).toBe(f.state.clock.tick);
    expect(played.filter((p) => p.endsWith('tell'))).toEqual([]);
    expect(hazards(f).filter((h) => h.attack === nameOf(W5) || h.attack === nameOf(W1))).toEqual([]);
  });

  it('W1 Antler Rush with a run a hair longer than its fork: the strip before the fork comes to no tick and is not laid; the two tips stand as the whole lane and hurt through the whole run', () => {
    const f = lordFixture({ land: 2 });
    enter(f);
    toNextW1(f, () => nearTheWall(f, BEARING, forkL! * (1 + HAIR), 0), () => own(f).step === 'tell');
    expect(own(f).fallback).toBe(false);
    const travel = own(f).mem['travel'] as number;
    const strip = own(f).mem['strip'] as number;
    expect(strip).toBeGreaterThan(0);
    expect(ticksOf(f, strip, w1L!, w1S!)).toBe(0);
    expect(ticksOf(f, travel, w1L!, w1S!)).toBeGreaterThan(0);
    expect(hazards(f).map((h) => h.own['part']).sort()).toEqual(['left', 'right']);
    let live = 0;
    while (own(f).card === 'W1' && own(f).step !== 'recovery') {
      tick(f);
      const now = hazards(f);
      expect(now.every((h) => h.own['part'] !== 'strip')).toBe(true);
      if (now.length > 0 && now.every((h) => h.phase === 'live')) live += 1;
    }
    expect(live).toBe(ticksOf(f, travel, w1L!, w1S!));
  });

  // W6 and B4 lay their stretches from his front edge (frame.ts, frontFoot), which lies farther out than his
  // body's stop: against the wall with the rider beyond him the edge is at or past the wall and a stretch from
  // it has no length. Rev 24 left the two cards as they are on a trace (the room to answer, l.30, takes each
  // off there); these tests hold that on a sweep of the rider round the wall: on no tick of the slot does a
  // stretch of the card stand whose time comes to no tick, whatever the card or its fallback does with the slot.
  const [, , , w6L, w6S] = take(W6, 'Strike', '^Up to NUM s, Crushing once\\. At NUM s he gouges the root knot and both NUM L deep branch fronts launch at NUM L per NUM s');
  const [, , , b4L, b4S] = take(B4, 'Strike', '^Up to NUM s, Heavy once\\. At NUM s both NUM L deep fronts break from the flukes at NUM L per NUM s');

  /**
   * The slot ridden with the lord held against the wall and the rider `round` on from him: the stretches of
   * the card seen on any tick (each hazard that names how far it runs, `own.travel`), and what was played.
   */
  function slotAtTheWall(f: LordFixture, phase: number, slot: number, pin: () => boolean, heading: string, round: number): { travels: number[]; played: string[] } {
    let pinned = false;
    let begun = false;
    const travels = new Set<number>();
    const played: string[] = [];
    until(f, () => {
      if (!pinned && pin()) pinned = true;
      if (pinned) nearTheWall(f, BEARING, 0, round);
      else inRange(f);
      const o = own(f);
      const inSlot = pinned && o.phase === phase && o.slot === slot && o.step !== 'rest' && o.step !== 'approach' && o.step !== 'break';
      if (inSlot) {
        begun = true;
        const line = `${o.card} ${o.step}${o.fallback ? ' (fallback)' : ''}`;
        if (played[played.length - 1] !== line) played.push(line);
        for (const h of hazards(f)) if (h.attack === nameOf(heading) && typeof h.own['travel'] === 'number') travels.add(h.own['travel']);
      }
      return begun && !inSlot;
    }, `slot ${slot} of phase ${phase} at the wall`);
    return { travels: [...travels], played };
  }

  it('W6 Crown in the Oak, the Warden against the wall and the rider anywhere round it from straight beyond him to beside him: on no tick does a branch stand whose run comes to no tick', () => {
    const lines: string[] = [];
    let last = '';
    for (const round of SWEEP) {
      const f = lordFixture({ land: 2 });
      enter(f);
      toPhase(f, 3);
      // His order in Phase III is W1, W5, W6 (l.133): held from the recovery of the second slot.
      const { travels, played } = slotAtTheWall(f, 3, 2, () => own(f).phase === 3 && own(f).slot === 1 && own(f).step === 'recovery', W6, round);
      const line = `${played.join(', ')}; branches ${travels.map((t) => `${t.toPrecision(3)} L (${ticksOf(f, t, w6L!, w6S!)} ticks)`).join(', ') || 'none'}`;
      // The log names the first place of each way the slot goes, not every place.
      if (line.split(';')[0] !== last) lines.push(`  from ${(round / TURN).toFixed(4)} of a turn round: ${line}`);
      last = line.split(';')[0]!;
      for (const t of travels) expect(ticksOf(f, t, w6L!, w6S!), `round ${round}, a branch of ${t} L`).toBeGreaterThan(0);
    }
    console.log(`O824, W6 at the wall, the slot by the rider's place round the wall:\n${lines.join('\n')}`);
  });

  it('B4 Undertow Mooring, the Baron against the wall and the rider anywhere round it from straight beyond him to beside him: on no tick does a wake stand whose run comes to no tick', () => {
    const lines: string[] = [];
    let last = '';
    for (const round of SWEEP) {
      const f = lordFixture({ land: 3 });
      enter(f);
      // His order in Phase II is B4, B3, B2 (l.211): B4 is the first tell after the gate, and its aim locks as
      // the break ends, so he is held from the gate on, through the break.
      toGate(f);
      const { travels, played } = slotAtTheWall(f, 2, 0, () => true, B4, round);
      const line = `${played.join(', ')}; wakes ${travels.map((t) => `${t.toPrecision(3)} L (${ticksOf(f, t, b4L!, b4S!)} ticks)`).join(', ') || 'none'}`;
      // The log names the first place of each way the slot goes, not every place.
      if (line.split(';')[0] !== last) lines.push(`  from ${(round / TURN).toFixed(4)} of a turn round: ${line}`);
      last = line.split(';')[0]!;
      for (const t of travels) expect(ticksOf(f, t, b4L!, b4S!), `round ${round}, a wake of ${t} L`).toBeGreaterThan(0);
    }
    console.log(`O824, B4 at the wall, the slot by the rider's place round the wall:\n${lines.join('\n')}`);
  });
});
