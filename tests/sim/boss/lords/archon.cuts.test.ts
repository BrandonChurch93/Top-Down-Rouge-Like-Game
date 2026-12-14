// The Dawn Archon's cards (game-plan/ENEMIES-lords.md l.662 to l.748; src/sim/boss/lords/archon.ts): the line a
// probe of cuts of Dec 11, 2026, 4:25 to 5:47 AM MT found held by no test it ran. Each cut was laid in the
// working tree, the files run, the file put back; nothing of src was committed. Every cut ran against ten
// files of tests/sim/boss/lords (archon-cards, archon-edges, archon-fight, the six files of the late lords
// together and late.cuts); the cuts those left green ran against this file; the cuts this file left green
// ran against 37 more files of that folder that name land 8 or go through every land. The other files of the
// folder were not run against the cuts, so a test of theirs may hold a line too. No fault of the module was
// found: the test holds what is. It holds:
//  1. R8: the dotted sector for a rider exactly on the line square to the pair's axis, where neither sector
//     is "on the rider's side" (l.741): the file's own order, which is the plan's word for that axis in the
//     hollow, "the one first met going clockwise from the gate" (l.741).
// MEASURED: 257 cuts; the ten files left 33 green, and 1 more (l.39, the sign of an axis's place) did not
// end, in 90 s with the lot and in 400 s alone: neither green nor counted red. This file turns 1 of the 33
// red (l.555); of the 32 it leaves, the 37 more files turned 3 red (l.283, l.415, l.431: the beat of each
// slab and sector). Left unheld, 29, and why (STATED, by reading): l.64 (its `<=`), l.242 (its `>`), l.490,
// l.500, l.561 (twice) and l.562 are a place exactly on an edge that no reckoning of an angle or of a length
// lands on, or one the line before has already taken; l.64 (its sign) changes the order of two axes as near
// as each other, which a stable sort keeps either way; l.106 holds a body in the ring that the step's own
// reckoning has already stopped at the wall; l.137 and l.140 lay the same four rays, l.224 and l.239 the
// same four slabs and corners, turned the other way round; l.170, l.375, l.409, l.549 and l.550 turn an
// angle by half a turn the other way round, the same angle; l.234 (twice) is a rider on the arena's middle,
// where the step is nothing either way; l.237 counts one corner twice; l.240 and l.242 (its sign) reckon
// the same least room, the corners standing alike on both sides of the rider's bearing; l.276 and l.279
// (twice) name the same pair of opposite slabs; l.317 refuses data whose beats are not its sides, and the
// data's are; l.457's `if` differs only for a later pair that bears no mark, and each bears one; l.488
// tries the first hinge a second time.
// What the test expects is the plan's own line (plan-lords.ts) or a setting; where the plan is silent it
// holds the order archon.ts tries things in, and says so. The shares of a turn named below are the test's own
// places: no numbers of the game.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, Shape, Vec } from '../../../../src/sim/contract/index';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { gateAngle } from '../../../../src/sim/boss/lords/geometry';
import { lordOf, lordOwn } from '../../../../src/sim/boss/lords/index';
import { NEAR, enter, hazards, kit, lordFixture, rideTo, toPhase } from './helpers';
import type { LordFixture } from './helpers';
import { take } from './plan-lords';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none
 * stands on vitest's own 5,000"). The test rides the lord's fixture to a phase and asks a card by hand, as
 * archon-edges.test.ts does under the same limit. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const R8 = 'R8. A Terrace Apart, The Dawn Archon';
const LAND = 8;
const TURN = 2 * Math.PI;
const QUARTER = Math.PI / 2;
const HALF = Math.PI;
/** The phases as the plan writes them. */
const ROMAN = ['', 'I', 'II', 'III'];

type Sector = Shape & { kind: 'sector' };

const ringOf = (f: LordFixture) => f.state.boss!.ring!;
const bearingOf = (from: Vec, to: Vec): number => Math.atan2(to.y - from.y, to.x - from.x);
/** The difference of two angles, from 0 to half a turn. */
const turnBetween = (a: number, b: number): number => Math.abs(((((a - b) % TURN) + 3 * HALF) % TURN) - HALF);
const wayOf = (h: Hazard): number => (h.shape as Sector).dir;

/**
 * A card asked by hand in a phase of the stub rider's fight: the marks before it taken away, the rider put at a
 * place, the card's tell laid with `ticks` to its strike; his locked aim is the way from his body to the
 * rider. THE TEST'S HAND, as archon-edges.test.ts has it.
 */
function hand(phase: number): { f: LordFixture; c: CardCtx; ask: (card: LordCard, p: Vec, ticks: number) => number } {
  const f = lordFixture({ land: LAND });
  const body = enter(f);
  toPhase(f, phase);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: kit(f), lord: lordOf(f.ctx, LAND) };
  return {
    f,
    c,
    ask(card, p, ticks) {
      for (const h of hazards(f)) h.phase = 'spent';
      f.state.hazards.length = 0;
      c.own.hazards = [];
      c.own.held = [];
      c.own.mem = {};
      rideTo(f, p);
      c.own.aim = bearingOf(body.pos, p);
      return card.tell(c, f.state.clock.tick + ticks);
    },
  };
}

describe('R8 A Terrace Apart: a rider on the line square to the pair\'s axis', () => {
  const [, inner] = take(R8, 'When', 'lock two opposing NUM-degree sectors from radius NUM to NUM L');

  it('where the pair lies on the axis across the gate line and the rider stands exactly on the gate line, on neither sector\'s side, the dotted sector is the one first met going clockwise from the gate (the file\'s own order; the plan\'s word for that axis in the hollow, l.741), before the gate and behind it', () => {
    const { f, c, ask } = hand(ROMAN.indexOf('III'));
    const card = c.lord.cards['R8']!;
    const ring = ringOf(f);
    const gate = gateAngle();
    // A tell that leaves no ride (the read margin alone): a rider a body outside the hollow, on the gate line,
    // has no room against the pair on that line, which lies over him, nor against either diagonal's, whose
    // edge is nearer him than the gap a place must keep; the pair across the gate line is the one with room.
    const none = f.ctx.ticks(c.kit.reachMarginS);
    const out = inner! + c.kit.riderBodyR;
    for (const [what, way] of [['before the gate', gate], ['behind the gate', gate + HALF]] as [string, number][]) {
      // On a line of the floor, so that the place is on the gate line to the last bit.
      const u = { x: Math.round(Math.cos(way)), y: Math.round(Math.sin(way)) };
      expect(Math.hypot(u.x - Math.cos(way), u.y - Math.sin(way)), what).toBeLessThan(NEAR);
      const p = { x: ring.x + u.x * out, y: ring.y + u.y * out };
      ask(card, p, none);
      // The case is the one named: a placement had room, and it is the pair across the gate line.
      expect(c.own.way, what).not.toBeNull();
      const marks = hazards(f);
      expect(marks, what).toHaveLength(['the sector one way', 'the sector the other way'].length);
      for (const h of marks) expect(turnBetween(wayOf(h), gate), what).toBeGreaterThan(QUARTER - NEAR);
      for (const h of marks) expect(turnBetween(wayOf(h), gate), what).toBeLessThan(QUARTER + NEAR);
      // The rider is as far from the one as from the other.
      const toward = bearingOf(ring, p);
      const [one, other] = marks.map((h) => turnBetween(wayOf(h), toward));
      expect(Math.abs(one! - other!), what).toBeLessThan(NEAR);
      // One is dotted: the one a quarter turn clockwise of the gate (the state's growing angle).
      const dotted = marks.filter((h) => h.own['dotted'] === true);
      expect(dotted, what).toHaveLength(['the dotted sector'].length);
      expect(turnBetween(wayOf(dotted[0]!), gate + QUARTER), what).toBeLessThan(NEAR);
    }
  });
});
