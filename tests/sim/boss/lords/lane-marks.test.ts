// BUILD-36: "nothing of a lane hurts beyond its card's rectangle", and "the paint at no time shows less than
// what hurts". Every lane of the lords of lands 1 to 4, at every tick of rides through every phase: its mark
// is the contract's box of the family its card's Tell names, what is told and what hurts is a box too, the
// told lane is the very rectangle that is painted, and what hurts lies wholly inside it.
// Until Dec 10, 2026 this file held the lead's rule of Dec 3, 2026, 5:27 PM MT ("what hurts, what is told and
// what the way-out asks is a capsule as wide as the lane, drawn in at both ends ... (the four corners short)
// ... the card's rectangle is carried in the hazard's mark as a box for the paint"), which stood "until every
// reader of a box reads it rightly"; it ended with the box (the lead's ruling on the keeper's row O823; the
// lords' geometry.ts, laneBox and head; lane-box.test.ts). What a test expects is the plan's own line
// (plan-lords.ts); the rides' counts and places are the test's, none of the game.
import { describe, expect, it, vi } from 'vitest';
import type { BoxShape, DangerMarkKind, Hazard } from '../../../../src/sim/contract/index';
import { enter, kit, lordFixture, rideRound, tick, toPhase } from './helpers';
import { planCard, takeWords } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The cards of lands 1 to 4 whose Tell is a lane or a line with a length and a width (ENEMIES-lords.md), by land. */
const LANES: readonly (readonly [number, string])[] = [
  [1, 'V2. Gate Thrust, Castellan Vane'],
  [1, 'V3. Pike Wall, Castellan Vane'],
  [1, 'V4. Last Gate, Castellan Vane'],
  [2, 'W1. Antler Rush, The Horned Warden'],
  [2, 'W5. Cut Down the Trail, The Horned Warden'],
  [2, 'W6. Crown in the Oak, The Horned Warden'],
  [3, 'B4. Undertow Mooring, The Drowned Baron'],
  [3, 'B6. Empty Basin, The Drowned Baron'],
  [4, 'D1. Twin Pillar Sight, Pharaoh of Dust'],
  [4, 'D2. Sandstorm Wall, Pharaoh of Dust'],
  [4, 'D5. Crossed Horizons, Pharaoh of Dust'],
  [4, 'D7. Pillars of the Last Door, Pharaoh of Dust'],
];
/** The plan's word for a lane's family in a Tell, and the contract's word for it (types.ts, DANGER_MARK_KINDS). */
const WORDS: Record<string, DangerMarkKind> = { 'Charge lane': 'lane', Stampede: 'stampede', Bolt: 'boltLine', Fissure: 'fissure' };
/**
 * T52 (the lead's row of Dec 6, 2026, 5:23 AM MT; types.ts, DANGER_MARK_KINDS): a lane in whose Tell the plan
 * names teeth says 'teeth' in place of its own word. Of these lanes the plan names them in the Pike Wall's
 * alone (l.86), which a test below holds.
 */
const TEETH: DangerMarkKind = 'teeth';
const namesTeeth = (heading: string): boolean => /\bteeth\b/.test(planCard(heading)['Tell']!.text);
/**
 * T50 and the lead's ruling on the keeper's rows O2260 and O2439 (types.ts, DANGER_MARK_KINDS: "'chevrons': a
 * lane whose tell is the plan's way A, travelling chevrons ... Its maker writes it in place of 'lane'"; the
 * ruling of Dec 9, 2026, 5:46 AM MT, STATED by the row O2260: "the list of lanes that carry the word chevrons
 * grows by a lane whose own card words chevrons: ENEMIES-lords.md l.142 (W1 Antler Rush) and l.420 (F4 Low
 * Diamonds) YES"): of the lanes of lands 1 to 4 the ruling names the Antler Rush alone, whose Tell words them
 * (l.142, "Paired fork-shaped chevrons run inside a 1.8 L strip"), which a test below holds. The Last Gate's
 * Tell words chevrons too (l.97, "Two chevrons accelerate through the fill"); the ruling does not name it,
 * so it keeps 'lane' here (a row for the keeper of the list, with Land 1's team). (The W1 word of this file
 * is lent to the Land 2 team by the lords' builder, Dec 9, 2026, 6:04 PM MT, for the cure of O2439.)
 */
const CHEVRONS: DangerMarkKind = 'chevrons';
const RULED_CHEVRONS: readonly string[] = ['W1. Antler Rush, The Horned Warden'];
const namesChevrons = (heading: string): boolean => /\bchevrons\b/.test(planCard(heading)['Tell']!.text);
const familyOf = (heading: string): DangerMarkKind => {
  if (namesTeeth(heading)) return TEETH;
  const family = WORDS[takeWords(heading, 'Tell', `(${Object.keys(WORDS).join('|')})`)[0]!]!;
  return family === 'lane' && RULED_CHEVRONS.includes(heading) ? CHEVRONS : family;
};
const nameOf = (heading: string): string => heading.slice(heading.indexOf('. ') + 2, heading.indexOf(','));

/** The rides: how far from the lord the rider circles, in parts of the ring, and his turn a tick, in parts of a turn. */
const RIDES: readonly (readonly [number, number])[] = [[3 / 8, 1 / 480], [3 / 4, -1 / 300], [3 / 16, 1 / 125]];
const TICKS = 2500;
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

describe('the lanes in whose Tell the plan names teeth', () => {
  it('of the lanes of lands 1 to 4: the Pike Wall alone', () => {
    expect(LANES.filter(([, heading]) => namesTeeth(heading)).map(([, heading]) => nameOf(heading))).toEqual(['Pike Wall']);
  });
});

describe('the lanes that carry the word chevrons by the lead\'s ruling (O2260, O2439)', () => {
  it('of the lanes of lands 1 to 4: the Antler Rush alone, a Charge lane whose own Tell words chevrons (l.142)', () => {
    const ruled = LANES.filter(([, heading]) => RULED_CHEVRONS.includes(heading)).map(([, heading]) => heading);
    expect(ruled.map(nameOf)).toEqual(['Antler Rush']);
    for (const heading of ruled) {
      expect(namesChevrons(heading), heading).toBe(true);
      expect(familyOf(heading), heading).toBe(CHEVRONS);
    }
    expect(LANES.filter(([, heading]) => familyOf(heading) === CHEVRONS).map(([, heading]) => heading)).toEqual(ruled);
  });
});

describe('a lord\'s lane carries its card\'s rectangle in its mark, and what is told or hurts lies inside it (BUILD-36)', () => {
  for (const land of [1, 2, 3, 4]) {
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
    });
  }
});
