// THE FISSURE ON A LANE WITH NO ROOM ACROSS, LAID ASKEW (row O2830 of the keeper's list, by its owner, the
// marks' painter, Dec 10, 2026, 2:27 PM MT: "the Fissure lays triangles of no breadth on a lane askew with no
// room across; they show nothing; not cured").
//
// THE FILE'S OWN WORDS (src/world/marks/fissure.ts, its head): the crack's places are spread "across by the
// same ratio as along, or as far across as the two edge lines leave where that is less"; "At each bend the
// outer corner is filled flat by one triangle whose tip is the bend and whose two other corners are the two
// stretches' outer corners". Where the two edge lines leave nothing across, every place of the crack stands
// on the lane's middle line: the crack is one straight line, it has no bend, and no outer corner is there to
// fill.
//
// WHAT STANDS ON MAIN (READ, fissure.ts, the loop of the stretches): a bend is passed over where the cross
// of the two stretches' ways is nothing to the last bit. On a lane that lies level the places are in one line
// to the last bit and no triangle is laid. On a lane that lies askew the same places differ by the rounding
// of a sum, the cross is a hair that is not nothing, and a triangle with no breadth is laid at the bend: a
// piece of the mark that shows nothing, laid or not by the lane's lean alone.
//
// HELD HERE: with no room across, a lane lays the same pieces whatever its lean: the stretches, the head's
// dark and its pale, and no triangle. RED ON MAIN BY ITS MAKING (the leans below that lay a triangle are
// named by the run); the cure is the owner's (src/world/marks/fissure.ts), and no file of src is moved here.
// CONTROLS, which stand before a cure and after it: a lane with room wears a triangle at a bend, at every
// lean of the test; a level lane with no room lays the stretches on its middle line and no triangle; the
// askew lanes with no room say yes, lay every stretch on the middle line and lay the head.
//
// Every breadth, length and lean below is the test's own; the crack's places are the data's (FISSURE).
import { describe, expect, it, vi } from 'vitest';
import type { WorldShape } from '../../../src/contracts/world';
import { laneFissure } from '../../../src/world/marks/fissure';
import { FISSURE } from '../../../src/world/marks/numbers';
import type { Card, Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

type Lane = Extract<Card, { kind: 'lane' }>;
interface Piece { readonly on: 'core' | 'dark' | 'pale'; readonly shape: WorldShape; readonly x: number; readonly y: number; readonly sx: number; readonly sy: number; readonly rot: number }
interface Widths { readonly outset: number; readonly lines: number; readonly line: number; readonly surround: number }

const CLOSE = 9;
/** Breadths that leave the crack room across: what the paint grows a card by, its two edge lines, the pale line, the dark about the head (L). */
const ROOMY: Widths = { outset: 0.2, lines: 0.06, line: 0.03, surround: 0.03 };
/** Breadths that leave it none: the paint inside the two edge lines is no broader than the crack's own line. */
const NARROW: Widths = { outset: 0.1, lines: 0.1, line: 0.62, surround: 0 };
/** The test's own lane: its length, its half breadth, its first place. */
const LONG = 6;
const HALF = 0.3;
const FIRST = [3, -2] as const;
/** The lean of a lane that lies level, and the test's own leans that are neither along nor across the picture. */
const LEVEL = 0;
const ASKEW = [0.4, 0.7, 1.1, 2.3, -0.9, -2.6];

const lane = (way: number): Lane => ({ kind: 'lane', x: FIRST[0], y: FIRST[1], x2: FIRST[0] + Math.cos(way) * LONG, y2: FIRST[1] + Math.sin(way) * LONG, r: HALF });

/** What laneFissure says of a lane, and every piece it lays, in the order laid. */
function asked(card: Lane, w: Widths, p = 0.5): { said: boolean; pieces: Piece[] } {
  const pieces: Piece[] = [];
  const lay = (on: Piece['on']): Lay => (shape, x, y, sx, sy, rot) => { pieces.push({ on, shape, x, y, sx, sy, rot }); };
  const said = laneFissure(card, p, lay('core'), lay('dark'), lay('pale'), w.outset, w.lines, w.line, w.surround, { stepped: false });
  return { said, pieces };
}
/** How far across its lane a place of the picture lies from the lane's middle line. */
function across(card: Lane, x: number, y: number): number {
  const way = Math.atan2(card.y2 - card.y, card.x2 - card.x);
  return -(x - card.x) * Math.sin(way) + (y - card.y) * Math.cos(way);
}
/** The pieces of a laying by what they are: the crack's stretches, the triangles at its bends, the head's dark and pale. */
function sorted(pieces: Piece[]): { stretches: Piece[]; triangles: Piece[]; dark: Piece[]; pale: Piece[] } {
  const core = pieces.filter((x) => x.on === 'core');
  return { stretches: core.filter((x) => x.shape === 'box'), triangles: core.filter((x) => x.shape !== 'box'), dark: pieces.filter((x) => x.on === 'dark'), pale: pieces.filter((x) => x.on === 'pale') };
}
/** The count of each kind of piece of a laying. */
const counts = (pieces: Piece[]): Record<string, number> => Object.fromEntries(Object.entries(sorted(pieces)).map(([name, list]) => [name, list.length]));

const STRETCHES = FISSURE.crack.length - 1;

describe('row O2830: the Fissure on a lane with no room across lays no triangle, level or askew (fissure.ts, laneFissure)', () => {
  it('THE CONTROL: the narrow breadths leave the crack no room across, the roomy ones leave it some, and the crack has a bend', () => {
    expect(HALF + NARROW.outset - NARROW.lines - NARROW.line / 2).toBeLessThanOrEqual(0);
    expect(HALF + ROOMY.outset - ROOMY.lines - ROOMY.line / 2).toBeGreaterThan(0);
    expect(STRETCHES).toBeGreaterThan(1);
    expect(ASKEW.length).toBeGreaterThan(0);
  });

  it('THE CONTROL: with room across, a lane wears a triangle at a bend, level and at every lean of the test', () => {
    for (const way of [LEVEL, ...ASKEW]) {
      const { said, pieces } = asked(lane(way), ROOMY);
      expect(said, `lean ${way}`).toBe(true);
      const { stretches, triangles } = sorted(pieces);
      expect(stretches.length, `lean ${way}: the stretches`).toBe(STRETCHES);
      expect(triangles.length, `lean ${way}: the triangles`).toBeGreaterThan(0);
      expect(triangles.length, `lean ${way}: no more triangles than bends`).toBeLessThan(STRETCHES);
      for (const tri of triangles) expect(tri.shape, `lean ${way}`).toBe('tri');
    }
  });

  it('THE CONTROL: with room across, a lane lays as many pieces of each kind at every lean as it lays level', () => {
    const level = counts(asked(lane(LEVEL), ROOMY).pieces);
    for (const way of ASKEW) expect(counts(asked(lane(way), ROOMY).pieces), `lean ${way}`).toEqual(level);
  });

  it('THE CONTROL: with no room across, a level lane says yes, lays every stretch on its middle line, the head, and no triangle', () => {
    const card = lane(LEVEL);
    const { said, pieces } = asked(card, NARROW);
    expect(said).toBe(true);
    const { stretches, triangles, dark, pale } = sorted(pieces);
    expect(stretches.length).toBe(STRETCHES);
    for (const box of stretches) expect(across(card, box.x, box.y)).toBeCloseTo(0, CLOSE);
    expect(triangles).toEqual([]);
    expect(dark.length).toBe(1);
    expect(pale.length).toBe(1);
  });

  it('THE CONTROL: with no room across, a lane askew says yes, lays every stretch on its middle line, and the head', () => {
    for (const way of ASKEW) {
      const card = lane(way);
      const { said, pieces } = asked(card, NARROW);
      expect(said, `lean ${way}`).toBe(true);
      const { stretches, dark, pale } = sorted(pieces);
      expect(stretches.length, `lean ${way}: the stretches`).toBe(STRETCHES);
      for (const box of stretches) expect(across(card, box.x, box.y), `lean ${way}`).toBeCloseTo(0, CLOSE);
      expect(dark.length, `lean ${way}: the head's dark`).toBe(1);
      expect(pale.length, `lean ${way}: the head's pale`).toBe(1);
    }
  });

  it('with no room across, a lane askew lays no triangle: the crack is one straight line and has no bend to fill', () => {
    const laid = ASKEW.map((way) => ({ lean: way, triangles: sorted(asked(lane(way), NARROW).pieces).triangles.map((tri) => ({ high: tri.sx, broad: tri.sy })) }));
    expect(laid.filter((it) => it.triangles.length > 0), 'the leans that lay a triangle, each with its height and its breadth').toEqual([]);
  });

  it('with no room across, a lane lays as many pieces of each kind at every lean as it lays level, at the tell\'s first frame, its middle and its release', () => {
    for (const p of [0, 0.5, 1]) {
      const level = counts(asked(lane(LEVEL), NARROW, p).pieces);
      const odd = ASKEW.map((way) => ({ lean: way, laid: counts(asked(lane(way), NARROW, p).pieces) })).filter((it) => JSON.stringify(it.laid) !== JSON.stringify(level));
      expect(odd, `share ${p}: the leans that lay another count than the level lane's ${JSON.stringify(level)}`).toEqual([]);
    }
  });
});
