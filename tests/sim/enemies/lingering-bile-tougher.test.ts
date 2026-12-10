// Lingering Bile on a tougher body (game-plan/ENEMIES-behaviours.md l.557, Changes: "Same pool on tougher and
// elite versions"). Lent by the enemies' builder by name (his mail of Dec 10, 2026, 11:56 AM MT: "for each
// carrier of Lingering Bile on its land ..., one sent plain and one sent tougher, the pool each leaves equal
// in every measure the card names (radius, time, tick, damage class). Keep it clear of health, damage numbers
// and experience"). A test file alone: nothing of src/ is touched.
//
// THE PLAN'S LINES, the card "Lingering Bile, LA3 Flanker, Skirmisher and Sapper":
//   l.550, When: "Marsh Leech can seed at the Cut-in landing point; Venom Toad at its glob's first legal
//     impact/termination; Bloat Corpse at the centre of an actual Lit Fuse."
//   l.551, Tell: "0.60 s separate inward fill after parent damage ends or glob stops, fixed Landing ring
//     1.00 L across and clipped by solids."
//   l.553, Strike: "Live for 2.50 s, marked disk, Graze once on the first eligible overlap. ... no ticking
//     damage."
//   l.557, Changes: "Same pool on tougher and elite versions".
// A tougher body is the director's word of the body (SpawnRequest.tougher, copied by the enemies to
// Enemy.tougher at the spawn; src/sim/enemies/reads.ts, `tougher`).
//
// WHAT IS RIDDEN: the enemies' bed (./driver, the real module), a knight who stands. For each of the three
// carriers l.550 names, two beds of one seed: the body asked for plain, and the same body asked for tougher,
// each set where its own parent card starts. Each bed is stepped to the first pool its body leaves and on to
// the pool's end.
//
// WHAT IS HELD of the pool, the plain one's against the tougher one's and both against the card's own
// measures: its shape (a disc) and radius, the ticks of its tell and of its live window, its damage class,
// that it hurts once and names no clock of a second hit, the mark it shows (kind, disc, radius, the tick it is
// shown from, counted from the pool's tell), the solids that clip it, the phase it stands in on its first and
// last live tick, and that the sequence leaves one pool and no more.
// WHAT IS NOT HELD, by the lend's word: the pool's raw damage (Hazard.raw), and anything of the body's
// health, class or experience: the tougher tier's are in the enemies' builder's hand and may move.
// Nor where or when the pool is laid: a tougher body's own card may land it elsewhere or later (l.137,
// "lead time 0.52 s"), which is the parent card's and no measure of the pool.
//
// No number of the game is typed: every measure is read from the data by its card and its name.
import { describe, expect, it } from 'vitest';
import { enemyCardNumber, enemyCards } from '../../../src/data/index';
import type { DataId, Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/index';
import { BILE_RULE } from '../../../src/sim/enemies/landrule';
import { classOf, num, tougher } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, enemies, makeBed } from './driver';
import type { Bed } from './driver';

const CARD = 'Lingering Bile, LA3 Flanker, Skirmisher and Sapper';
const LAND = 'LA3';
const FUSE = 'Lit Fuse, Sapper';
const BOLT = 'Single Bolt, Skirmisher';

/** How far from the knight a carrier is set down, on his line: where its own parent card starts. */
const CARRIERS: readonly { name: string; off: (bed: Bed, body: DataId) => number }[] = [
  // The Flanker: the middle of its first card's range (as tests/sim/enemies/lingering-bile.test.ts sets it).
  { name: 'Marsh Leech', off: (bed, body) => { const card = bodyDef(bed.data, body, 'regular').cards[0]!; return (card.minL + card.rangeL) / 2; } },
  // The Skirmisher: the middle of the Bolt's band (as tests/sim/enemies/toad.test.ts sets it).
  { name: 'Venom Toad', off: () => (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2 },
  // The Sapper: half its fuse's range (lingering-bile.test.ts).
  { name: 'Bloat Corpse', off: () => num(FUSE, 'range_L') / 2 },
];

/** The pools of the rule a rider could see: a disc of some size that is no site at rest. */
const poolsOf = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['rule'] === BILE_RULE && h.own['rest'] !== true && h.shape.kind === 'circle' && h.shape.r > 0);

/** The card's own measures of the pool, in the bed's ticks. */
function cardMeasures(bed: Bed): { radius: number; tell: number; live: number; class: string } {
  const across = enemyCards.find((c) => c.heading === CARD)!.fields['Tell']!.measures.find((x) => x.unit === 'L')!.value;
  return { radius: across / 2, tell: bed.ctx.ticks(enemyCardNumber(CARD, 'Tell', 'time_s')), live: bed.ctx.ticks(enemyCardNumber(CARD, 'Strike', 'time_s')), class: classOf(CARD) };
}

interface Left {
  /** True on a body that came in its tougher form. */
  tough: boolean;
  /** Every pool the body's first sequence left, to the end of the first. */
  pools: number;
  kind: string;
  radius: number;
  /** The ticks from the tick its tell begins to its first live tick, and from there to its end. */
  tell: number;
  live: number;
  class: string;
  once: boolean;
  /** The clock of a second hit, where the hazard names one. */
  again: unknown;
  effect: unknown;
  clip: unknown;
  /** The mark it shows: its kind, its shape's kind and radius, and the tick it is shown from, counted from the pool's tell. */
  mark: { kind: string; shape: string; radius: number; from: number } | null;
  /** Its phase on its first live tick and on its last. */
  phases: string[];
}

/** One carrier of a tier, to its first pool's end. The loops' bound: the bed's level's own length in ticks. */
function leaves(name: string, tier: 'plain' | 'tougher'): Left {
  const bed = makeBed();
  const body = bodyId(bed.data, LAND, name);
  const rider = bed.state.rider.pos;
  const pos: Vec = { x: rider.x + CARRIERS.find((c) => c.name === name)!.off(bed, body), y: rider.y };
  const e: Enemy = enemies.spawn(bed.state, bed.ctx, { body, form: 'regular', pos, hpMult: 1, hp: null, slot: -1, ...(tier === 'tougher' ? { tougher: true as const } : {}) });
  const most = bed.ctx.ticks(bed.data.level(bed.state.meta.start.level).lengthS);
  let left = most;
  while (left-- > 0 && poolsOf(bed).length === 0) bed.step();
  const [pool] = poolsOf(bed);
  expect(pool, `a ${tier} ${name} leaves a pool`).toBeDefined();
  const h = pool!;
  // A pool of the Toad's is laid on the tick its tell begins and names no tellAt; the others name theirs.
  const tellAt = h.tellAt ?? bed.state.clock.tick;
  const phases: string[] = [];
  let most2 = most;
  let seen = 1;
  while (most2-- > 0 && bed.state.clock.tick < h.endAt - 1) {
    bed.step();
    seen = Math.max(seen, poolsOf(bed).length);
    if (bed.state.clock.tick === h.liveAt) phases.push(h.phase);
  }
  phases.push(h.phase);
  return {
    tough: tougher(e), pools: seen, kind: h.shape.kind, radius: h.shape.kind === 'circle' ? h.shape.r : Number.NaN,
    tell: h.liveAt - tellAt, live: h.endAt - h.liveAt, class: h.class, once: h.once, again: h.again, effect: h.effect, clip: h.clip,
    mark: h.mark ? { kind: h.mark.kind, shape: h.mark.shape.kind, radius: h.mark.shape.kind === 'circle' ? h.mark.shape.r : Number.NaN, from: h.mark.from - tellAt } : null,
    phases,
  };
}

describe('Lingering Bile: the same pool on a tougher body (ENEMIES-behaviours.md l.557)', () => {
  it('the card names the three carriers this file rides, and each is a body of the land', () => {
    const when = enemyCards.find((c) => c.heading === CARD)!.fields['When']!.raw;
    const bed = makeBed();
    for (const { name } of CARRIERS) {
      expect(when, name).toContain(name);
      expect(() => bodyId(bed.data, LAND, name), name).not.toThrow();
    }
    expect(CARD).toContain(LAND);
  });

  it.each(CARRIERS)('$name: the pool a tougher one leaves is the plain one\'s in every measure the card names, and both are the card\'s', ({ name }) => {
    const plain = leaves(name, 'plain');
    const tough = leaves(name, 'tougher');
    // The two bodies are what they were asked for.
    expect([plain.tough, tough.tough]).toEqual([false, true]);
    // l.557: the same pool.
    expect(tough).toEqual({ ...plain, tough: true });
    // And the card's own, so that two pools equally off do not pass: l.551 the ring and its tell, l.553 its
    // live window, its class, once and no ticking.
    const card = cardMeasures(makeBed());
    for (const left of [plain, tough]) {
      expect({ kind: left.kind, radius: left.radius, tell: left.tell, live: left.live, class: left.class, once: left.once, again: left.again }).toEqual({
        kind: 'circle', radius: card.radius, tell: card.tell, live: card.live, class: card.class, once: true, again: undefined,
      });
      // It can hurt (no word of a neutral effect) and shows its own disc from the tick its tell begins.
      expect(left.effect).toBeUndefined();
      expect(left.mark).toMatchObject({ shape: 'circle', radius: card.radius, from: 0 });
      // Live on its first live tick and on its last; one pool a sequence.
      expect(left.phases).toEqual(['live', 'live']);
      expect(left.pools).toBe(1);
    }
  }, RIDE_LIMIT_MS);
});
