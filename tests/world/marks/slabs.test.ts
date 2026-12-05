// The Dawn Archon's slabs on the marks' dev page of a pack (dev/pack-state.ts, `lay: 'slabs'`; dev/slabs.ts):
// the mapper's row O1313 (work/PHASE-2-MAP rev 110, by the mapper's mail of Dec 4, 2026, 10:33 PM MT: "the
// Dawn Archon's slabs of the Marble Sentence are laid as boxes with no mark of their own; the scene lists such
// a box as a hazard and paints it: one still of a square-ended lane as the scene lists a slab, so that its
// look is seen"). The page lays the slabs as the rules lay them (src/sim/boss/lords/archon.ts, marbleSentence:
// four adjacent squares of the card's side about one point, gate-aligned or diagonal, opposite corners a pair);
// this holds the lay against the card's own words (game-plan/ENEMIES-lords.md l.697 to l.700, read from the
// data), and each slab's row of the scene against the painter: one square, its corners square.
// Every tolerance here is the test's own and reaches no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import { enemyCards, levels } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { planPoint } from '../../../src/sim/contract/index';
import type { BoxShape, Hazard } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import { cardOf, fill } from '../../../src/world/marks/index';
import { packState } from '../../../src/world/marks/dev/pack-state';
import { count, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const NAME = 'Marble Sentence';
const WIDE = 16 / 9;
const EPS = 1e-9;
const NEAR = 0.02;
const TURN = Math.PI * 2;

// The card, from the data and not from the page: its land, its side, its class.
const row = levels.find((l) => l.lord?.attacks.some((a) => a.heading.startsWith(NAME)))!;
const card = enemyCards.find((c) => c.heading.includes(NAME))!;
const side = card.fields['When']!.measures.find((m) => m.unit === 'L')!.value;

const boxOf = (h: Hazard): BoxShape => h.shape as BoxShape;
const wayOf = (b: BoxShape): number => Math.atan2(b.hy, b.hx);
const apart = (a: BoxShape, b: BoxShape): number => Math.hypot(a.x - b.x, a.y - b.y);
/** A place of a box by its shares of the half length and the half width, either way from its middle. */
function placeIn(b: BoxShape, along: number, across: number): [number, number] {
  const half = Math.hypot(b.hx, b.hy);
  const ux = b.hx / half;
  const uy = b.hy / half;
  return [b.x + ux * half * along - uy * b.w * across, b.y + uy * half * along + ux * b.w * across];
}

function laid(item: WorldItem): Part[] {
  const { sink, parts } = recorder();
  fill((shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1), cardOf(item), 0);
  return parts;
}

describe('the dev page lays the Dawn Archon\'s slabs as the card states them (O1313)', () => {
  const tell = packState({ land: row.code!, pack: 'none', marks: 'tell', lay: 'slabs' }, WIDE);
  const boards = tell.at.map((c, k) => ({ c, slabs: tell.state.hazards.slice(k * 4, k * 4 + 4) }));

  it('two boards of four slabs, each a box of the contract as long and as wide as the card\'s side, a lord\'s, the card\'s class, once, in its tell', () => {
    expect(tell.at.length).toBe(2);
    expect(tell.state.hazards.length).toBe(8);
    expect(tell.state.enemies.length).toBe(0);
    for (const h of tell.state.hazards) {
      expect(h.shape.kind).toBe('box');
      expect(2 * Math.hypot(boxOf(h).hx, boxOf(h).hy)).toBeCloseTo(side, 9);
      expect(2 * boxOf(h).w).toBeCloseTo(side, 9);
      expect(h.owner).toBe('boss');
      expect(h.attack).toBe(NAME);
      expect(card.fields['Strike']!.raw).toContain(`${h.class} once`);
      expect(h.once).toBe(true);
      expect(h.phase).toBe('tell');
      expect(h.mark).toBeUndefined();
    }
  });

  it('the four of a board are adjacent about its middle: each holds it as a corner, neighbours a side apart, opposites a diagonal', () => {
    for (const { c, slabs } of boards) {
      const boxes = slabs.map(boxOf);
      for (const b of boxes) expect(Math.hypot(b.x - c.x, b.y - c.y)).toBeCloseTo(side / Math.SQRT2, 9);
      for (let i = 0; i < 4; i++) {
        expect(apart(boxes[i]!, boxes[(i + 1) % 4]!)).toBeCloseTo(side, 9);
        expect(apart(boxes[i]!, boxes[(i + 2) % 4]!)).toBeCloseTo(side * Math.SQRT2, 9);
      }
    }
  });

  it('the first board is gate-aligned, the second diagonal: an eighth of a turn on', () => {
    const north = planPoint(0, 1);
    const gate = Math.atan2(north.y, north.x);
    const off = (b: BoxShape): number => {
      const quarter = TURN / 4;
      const d = (((wayOf(b) - gate) % quarter) + quarter) % quarter;
      return Math.min(d, quarter - d);
    };
    for (const h of boards[0]!.slabs) expect(off(boxOf(h))).toBeLessThan(EPS);
    for (const h of boards[1]!.slabs) expect(Math.abs(off(boxOf(h)) - TURN / 8)).toBeLessThan(EPS);
  });

  it('opposite corners pair by beat: two slabs of the first beat, two of the second, each pair a diagonal apart', () => {
    for (const { slabs } of boards) {
      for (const part of ['first', 'second']) {
        const pair = slabs.filter((h) => h.own['part'] === part);
        expect(pair.length).toBe(2);
        expect(apart(boxOf(pair[0]!), boxOf(pair[1]!))).toBeCloseTo(side * Math.SQRT2, 9);
      }
    }
  });

  it('in the strike\'s first beat the first pair is live and the second still told', () => {
    const live = packState({ land: row.code!, pack: 'none', marks: 'live', lay: 'slabs' }, WIDE);
    expect(live.state.hazards.length).toBe(8);
    for (const h of live.state.hazards) expect(h.phase).toBe(h.own['part'] === 'first' ? 'live' : 'tell');
    expect(packState({ land: row.code!, pack: 'none', marks: 'none', lay: 'slabs' }, WIDE).state.hazards.length).toBe(0);
  });

  it('the scene lists each slab as one row, and the painter lays that row as the slab itself: one square, its four corners square', () => {
    const model = new SceneModel();
    tell.state.clock.tick = tell.tick;
    model.tick(tell.state, []);
    const rows = model.list(tell.state, 0).filter((it) => it.kind === 'hazard');
    for (const h of tell.state.hazards) {
      const mine = rows.filter((it) => it.id === h.id && (it as { line?: boolean }).line !== true);
      expect(mine.length).toBe(1);
      const parts = laid({ ...mine[0]! } as unknown as WorldItem);
      expect(parts.map((p) => p.shape)).toEqual(['box']);
      const b = boxOf(h);
      expect(count(parts, b.x, b.y)).toBe(1);
      for (const along of [-1, 1]) for (const across of [-1, 1]) {
        // Just inside a corner the paint lies (a round end would leave it bare), just outside it none.
        expect(count(parts, ...placeIn(b, along * (1 - NEAR), across * (1 - NEAR))), 'inside a corner').toBe(1);
        expect(count(parts, ...placeIn(b, along * (1 + NEAR), across * (1 - NEAR))), 'past an end').toBe(0);
        expect(count(parts, ...placeIn(b, along * (1 - NEAR), across * (1 + NEAR))), 'past a side').toBe(0);
      }
    }
  });
});
