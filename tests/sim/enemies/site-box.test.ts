// A rule's site asked with a box (ENEMIES-behaviours.md l.519; the box readers' table of Dec 3, 2026,
// work/INTEGRATION.md, "the land rules' disksOf ... a chain of discs: the corners and the rim between discs
// are not read"): the whole rectangle is read, corners and all. The sizes are a card's own measures.
import { describe, expect, it, vi } from 'vitest';
import { shapeBox } from '../../../src/sim/contract/index';
import type { AnyShape, State } from '../../../src/sim/contract/index';
import { shapeTouches } from '../../../src/sim/enemies/hand';
import { siteFree } from '../../../src/sim/enemies/landrule';
import { num } from '../../../src/sim/enemies/reads';

/**
 * The time limit of one test of this file, in milliseconds: a limit of the test's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: "none stands on vitest's own 5,000"). It rides no loop.
 */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const RAM = 'Ram, Telegraphed Charger';
const SNAP = 'Shell Snap, Splitter';
/** A mark in its tell that hurts, of this shape: what a new site may not obscure. */
const told = (shape: AnyShape): State => ({ hazards: [{ owner: 'enemies', phase: 'tell', own: {}, shape }] }) as unknown as State;
const point = (x: number, y: number): AnyShape => ({ kind: 'circle', x, y, r: 0 });

/** The boxes asked: longer than wide (the Ram's lane), and nearly square (the Shell Snap's box), each also turned a quarter and laid on a slant. */
const sizes: [string, number, number][] = [['the Ram\'s lane', num(RAM, 'laneLength_L'), num(RAM, 'laneWidth_L') / 2], ['the Shell Snap\'s box', num(SNAP, 'boxLength_L'), num(SNAP, 'boxWidth_L') / 2]];
const ways: [string, number, number][] = [['along x', 1, 0], ['along y', 0, 1], ['on a slant', Math.SQRT1_2, Math.SQRT1_2]];

describe('a site asked with a box is read whole (siteFree)', () => {
  for (const [name, len, w] of sizes) for (const [way, ux, uy] of ways) {
    const box = shapeBox(0, 0, ux * len, uy * len, w);
    /** A place by its reach along the box from its start and across it. */
    const at = (along: number, across: number): [number, number] => [ux * along - uy * across, uy * along + ux * across];

    it(`${name} ${way}: a mark a quarter of the half width inside each corner bars the site; one as far outside the corner does not`, () => {
      const q = w / 4;
      for (const a of [q, len - q]) for (const c of [w - q, q - w]) {
        const [x, y] = at(a, c);
        expect(shapeTouches(box, { x, y }, 0), 'the place is in the box').toBe(true);
        expect(siteFree(told(point(x, y)), box), `inside, along ${a}, across ${c}`).toBe(false);
      }
      for (const a of [0 - q, len + q]) for (const c of [w + q, 0 - w - q]) {
        const [x, y] = at(a, c);
        expect(siteFree(told(point(x, y)), box), `outside, along ${a}, across ${c}`).toBe(true);
      }
    });

    it(`${name} ${way}: a disk that reaches over the corner from outside bars the site; a smaller one there does not`, () => {
      const q = w / 4;
      const [x, y] = at(len + q, w + q);
      // The corner lies the diagonal of a quarter away.
      const reach = Math.sqrt(q * q + q * q);
      expect(siteFree(told({ kind: 'circle', x, y, r: reach + q / 4 }), box)).toBe(false);
      expect(siteFree(told({ kind: 'circle', x, y, r: reach - q / 4 }), box)).toBe(true);
    });
  }
});
