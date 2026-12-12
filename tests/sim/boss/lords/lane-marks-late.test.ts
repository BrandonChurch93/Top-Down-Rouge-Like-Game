// The lanes of the lords of lands 5 to 8 (O822; BUILD-36, as lane-marks.test.ts asks it of lands 1 to 4,
// whose measure this file repeats): "nothing of a lane hurts beyond its card's rectangle", and "the paint at
// no time shows less than what hurts". Every card of these four lords whose Tell names a Charge lane, a
// Stampede lane or a Bolt line that the build lays as a lane, at every tick of rides through every phase:
// its mark is the contract's box of the family its Tell names, what is told and what hurts is a box too (the
// lead's ruling on the keeper's row O823: the capsule that stood in until Dec 10, 2026 "ends with the box"),
// the told lane is the very rectangle that is painted, and what hurts lies wholly inside it. What a test
// expects is the plan's own line (plan-lords.ts); the rides' counts and places are the test's.
// F5 Glass Faults' two Bolt lines join at a corner that "never becomes a gap" (l.436): an arm begins half a
// width behind the corner, where the other arm's rectangle lies too (sovereign.ts, arm).
// NOT HERE: F1 Boreal Sweep (its Tell is a Cone; its beam is a capsule in the strike alone, by the contract's
// rule of its word: marks.ts, frontStrays).
import { describe, expect, it } from 'vitest';
import type { BoxShape, DangerMarkKind, Hazard } from '../../../../src/sim/contract/index';
import { enter, kit, lordFixture, rideRound, tick, toPhase } from './helpers';
import { planCard, takeWords } from './plan-lords';

/** The cards of lands 5 to 8 whose Tell is a lane or a line with a length and a width (ENEMIES-lords.md), by land. */
const LANES: readonly (readonly [number, string])[] = [
  [5, 'F4. Low Diamonds, The Winter Sovereign'],
  [5, 'F5. Glass Faults, The Winter Sovereign'],
  [6, 'A1. Furnace Lance, The Ashen Monarch'],
  [6, 'A4. Rake the Furnace, The Ashen Monarch'],
  [7, 'G2. Mirror Court, The Gloaming Queen'],
  [7, 'G6. Thorn Through Glass, The Gloaming Queen'],
  [8, 'R1. Justiciar Point, The Dawn Archon'],
  [8, 'R2. Divide the Terrace, The Dawn Archon'],
  [8, 'R3. Procession of Blades, The Dawn Archon'],
  [8, 'R5. The Three Edicts, The Dawn Archon'],
  [8, 'R7. Hinge Line, The Dawn Archon'],
];
/** The plan's word for a lane's family in a Tell, and the contract's word for it (types.ts, DANGER_MARK_KINDS). */
const WORDS: Record<string, DangerMarkKind> = { 'Charge lane': 'lane', Stampede: 'stampede', Bolt: 'boltLine', Fissure: 'fissure' };
/**
 * T50 and the lead's ruling on the keeper's row O2260 (types.ts, DANGER_MARK_KINDS: "'chevrons': a lane whose
 * tell is the plan's way A, travelling chevrons ... Its maker writes it in place of 'lane'"; "chevrons grows
 * by a lane whose own card words chevrons"): a Charge lane in whose Tell the plan names chevrons says
 * 'chevrons' in place of 'lane'. Of these lanes the plan names them in the Low Diamonds' alone (l.420, "FX6-2
 * chevrons chase along the snow cuts"), which a test below holds.
 */
const CHEVRONS: DangerMarkKind = 'chevrons';
const namesChevrons = (heading: string): boolean => /\bchevrons\b/.test(planCard(heading)['Tell']!.text);
const familyOf = (heading: string): DangerMarkKind => {
  const family = WORDS[takeWords(heading, 'Tell', `(${Object.keys(WORDS).join('|')})`)[0]!]!;
  return family === 'lane' && namesChevrons(heading) ? CHEVRONS : family;
};
const nameOf = (heading: string): string => heading.slice(heading.indexOf('. ') + 2, heading.indexOf(','));

/** The rides: how far from the lord the rider circles, in parts of the ring, and his turn a tick, in parts of a turn. */
const RIDES: readonly (readonly [number, number])[] = [[3 / 8, 1 / 480], [3 / 4, -1 / 300], [3 / 16, 1 / 125]];
const TICKS = 2500;
/**
 * The test's own time limit, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that rides
 * the loop names its own, at least this much). PICK: the rule's least; the ride's seconds are in the report.
 */
const LIMIT_MS = 240_000;
const TURN = 2 * Math.PI;
/** The slack of a sum of floats, far under any measure of the game. */
const EPS = 1e-9;

/**
 * Where a box lies in another box's own frame: the farthest of its four corners along that length either
 * way, and across (a box of no length is its middle alone: types.ts, BoxShape, as every reader reads it).
 */
function inBox(c: BoxShape, b: BoxShape): { back: number; front: number; side: number; half: number } {
  const half = Math.hypot(b.hx, b.hy);
  const ux = half > 0 ? b.hx / half : 1;
  const uy = half > 0 ? b.hy / half : 0;
  const on = (x: number, y: number): number => (x - b.x) * ux + (y - b.y) * uy;
  const off = (x: number, y: number): number => Math.abs((y - b.y) * ux - (x - b.x) * uy);
  const long = Math.hypot(c.hx, c.hy);
  const corners: [number, number][] = [];
  if (long === 0) corners.push([c.x, c.y]);
  else for (const end of [-1, 1]) for (const side of [-1, 1]) corners.push([c.x + end * c.hx - (side * c.w * c.hy) / long, c.y + end * c.hy + (side * c.w * c.hx) / long]);
  return {
    back: Math.min(...corners.map(([x, y]) => on(x, y))),
    front: Math.max(...corners.map(([x, y]) => on(x, y))),
    side: Math.max(...corners.map(([x, y]) => off(x, y))),
    half,
  };
}

describe('a lord\'s lane of lands 5 to 8 carries its card\'s rectangle in its mark, and what is told or hurts lies inside it (O822, BUILD-36)', () => {
  it('of these lanes the plan words chevrons in the Tell of the Low Diamonds alone, a Charge lane (l.420; O2260)', () => {
    expect(LANES.filter(([, heading]) => namesChevrons(heading)).map(([, heading]) => nameOf(heading))).toEqual(['Low Diamonds']);
    expect(familyOf(LANES.find(([, heading]) => namesChevrons(heading))![1])).toBe(CHEVRONS);
  });

  for (const land of [5, 6, 7, 8]) {
    const cards = LANES.filter(([l]) => l === land).map(([, heading]) => ({ name: nameOf(heading), family: familyOf(heading) }));
    it(`land ${land}, ${RIDES.length} rides through every phase: ${cards.map((c) => `${c.name} (${c.family})`).join(', ')}`, () => {
      const seen = new Map<string, { tell: number; live: number; whole: number }>(cards.map((c) => [c.name, { tell: 0, live: 0, whole: 0 }]));
      const faults: string[] = [];
      const fault = (h: Hazard, what: string): void => {
        if (faults.length < 8) faults.push(`${h.attack}, ${h.phase}, hazard ${h.id}: ${what}`);
      };
      for (const [away, turn] of RIDES) {
        const f = lordFixture({ land });
        enter(f);
        const ring = f.state.boss!.ring!;
        let angle = 0;
        for (let phase = 1; phase <= kit(f).phases; phase++) {
          toPhase(f, phase);
          for (let i = 0; i < TICKS; i++) {
            angle += turn * TURN;
            rideRound(f, away * ring.r, angle);
            tick(f);
            for (const h of f.state.hazards) {
              const card = cards.find((c) => c.name === h.attack);
              // Of these cards' marks the lanes alone: a stretch with a length and a width (a card may lay a
              // fan or a round beside its lane).
              if (h.owner !== 'boss' || h.phase === 'spent' || !card || (h.shape.kind !== 'box' && h.shape.kind !== 'capsule')) continue;
              // A lane is the contract's box (the keeper's row O823): no capsule stands in for it.
              if (h.shape.kind !== 'box') { fault(h, `it is a ${h.shape.kind}, not the lane's rectangle`); continue; }
              const count = seen.get(card.name)!;
              count[h.phase] += 1;
              const m = h.mark;
              if (!m) { fault(h, 'no mark'); continue; }
              if (m.kind !== card.family) fault(h, `the mark's family is ${m.kind}`);
              if (m.preview === true) fault(h, 'the mark is a preview');
              if (m.from > f.state.clock.tick) fault(h, 'the mark shows from a tick to come');
              if (m.shape.kind !== 'box') { fault(h, `the mark is a ${m.shape.kind}`); continue; }
              const at = inBox(h.shape, m.shape);
              // What is told or hurts lies wholly inside the rectangle that is painted.
              if (at.back < -at.half - EPS || at.front > at.half + EPS) fault(h, `it reaches ${Math.max(-at.half - at.back, at.front - at.half)} past an end of its mark`);
              if (at.side > m.shape.w + EPS) fault(h, `it reaches ${at.side - m.shape.w} past a side of its mark`);
              // A told lane is the whole rectangle that is painted, its four corners with it, at every length.
              if (h.phase === 'tell') {
                count.whole += 1;
                if (at.half > 0 && Math.abs(at.side - m.shape.w) > EPS) fault(h, `it is told ${at.side + at.side} wide in a mark ${m.shape.w + m.shape.w} wide`);
                if (Math.abs(at.back + at.half) > EPS || Math.abs(at.front - at.half) > EPS) fault(h, 'it is told shorter than its mark');
              }
            }
          }
        }
      }
      expect(faults).toEqual([]);
      for (const c of cards) {
        expect(seen.get(c.name)!.tell, `${c.name} told`).toBeGreaterThan(0);
        expect(seen.get(c.name)!.live, `${c.name} hurting`).toBeGreaterThan(0);
        expect(seen.get(c.name)!.whole, `${c.name} told whole`).toBeGreaterThan(0);
      }
      console.log(`land ${land}: ${cards.map((c) => `${c.name} ${seen.get(c.name)!.tell} told, ${seen.get(c.name)!.live} hurting`).join('; ')}`);
    }, LIMIT_MS);
  }
});
