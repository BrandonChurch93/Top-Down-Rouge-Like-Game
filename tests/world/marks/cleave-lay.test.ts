// A LARGER CONE ON THE DEV PAGE OF A PACK: THE LAY `cleave` (the keeper's row O2649, cell 1 of his sheet:
// "the growing fill of a cone, brightening toward its head"; the sheet names "Heavy Cleave, Ironclad Captain"
// among the first level's cones). The page's only cone was the land's smallest (the Raking Pair's, the lays
// `dense` and `every`), and on its picture of Dec 13, 2026, 2:28 AM MT the row's stop was NOT SEEN.
//
// The page runs no rules (src/world/marks/dev/pack-state.ts). THE LAW ASKED of the lay:
//   - it lays ONE hazard, a sector as long and as broad as THE RULES' OWN Heavy Cleave, of the rules' class:
//     the rules' cone is ridden here on the elites' bed (tests/sim/enemies/elites/ironclad-captain.test.ts,
//     "Heavy Cleave: a cone at his feet": the rider half the card's range before the Captain);
//   - in its tell at the page's moment (the fill is growing: the strike is not yet), or live where the marks
//     are asked live;
//   - the cone lies whole in the window the page shows (the picture is cut from it).
// NOT ASKED: no mark where none is asked (the page's own `lay` leaves it out for every plain mark:
// pack-every.test.ts; a clause of it here was green before the lay stood and is taken out); where in the
// window it lies and which way it points (the page's own, as the dense cone's); the
// ticks of the card (the page's moment is its own for every plain mark); the look: NO PICTURE IS READ HERE,
// the still is the prober's line, and no look is called finished.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard } from '../../../src/sim/contract/index';
import { eliteNumber } from '../../../src/sim/enemies/elites/index';
import { packState } from '../../../src/world/marks/dev/pack-state';
import { half, makeEliteBed, start } from '../../sim/enemies/elites/bed';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const HEADING = 'Heavy Cleave, Ironclad Captain';
// The test's own: the wide window's shape.
const WIDE = 16 / 9;

/** The rules' own cone: the Captain's Heavy Cleave on the tick its tell begins. */
function ruled(): Hazard {
  const bed = makeEliteBed('Ironclad Captain');
  bed.rider(half(eliteNumber(HEADING, 'range_L')), 0);
  start(bed, HEADING);
  const laid = bed.hazards().filter((h) => h.card === HEADING);
  expect(laid, 'the card lays one mark').toHaveLength(1);
  return laid[0]!;
}

/** A sector's length and breadth: what a turn and a move leave as they are. */
function sizeOf(h: Hazard): [number, number, number] {
  if (h.shape.kind !== 'sector') throw new Error(`the mark is no cone: ${h.shape.kind}`);
  return [h.shape.rInner, h.shape.rOuter, h.shape.halfAngle];
}

describe('the dev page\'s larger cone: the lay `cleave` (row O2649, cell 1: the picture\'s lay)', () => {
  it.each(['tell', 'live'] as const)('with the marks at %s it lays one cone as long and as broad as the rules\' own Heavy Cleave, of the rules\' class, whole in the window', (marks) => {
    const rule = ruled();
    const { state, tick: now } = packState({ land: 'LA1', pack: 'none', marks, lay: 'cleave' }, WIDE);
    expect(state.hazards).toHaveLength(1);
    const h = state.hazards[0]!;
    expect(sizeOf(h)).toEqual(sizeOf(rule));
    expect(h.class).toBe(rule.class);
    expect(h.phase).toBe(marks);
    if (marks === 'tell') expect(h.liveAt, 'the strike is not yet: the fill is growing').toBeGreaterThan(now);
    // Whole in the window: the point, the two ends of the head and the head's middle (a cone no broader than
    // half a turn lies within those four).
    if (h.shape.kind !== 'sector') throw new Error('no cone');
    const s = h.shape;
    if (s.halfAngle > Math.PI / 2) throw new Error('a cone broader than half a turn: those four do not bound it');
    const v = state.view;
    for (const a of [null, -s.halfAngle, 0, s.halfAngle]) {
      const x = a === null ? s.x : s.x + Math.cos(s.dir + a) * s.rOuter;
      const y = a === null ? s.y : s.y + Math.sin(s.dir + a) * s.rOuter;
      expect(Math.abs(x - v.x), `across, at ${a}`).toBeLessThan(v.w / 2);
      expect(Math.abs(y - v.y), `down, at ${a}`).toBeLessThan(v.h / 2);
    }
  });
});
