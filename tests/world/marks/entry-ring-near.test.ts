// AN ENTRY MARK WHOSE RING'S MIDDLE LIES NEAR (the keeper's row O2686, the sweep judged by groups: paint.ts,
// l.2131, `ringNamed`).
//
// entry-inward.test.ts holds where an entry mark is drawn on a ring of the game's size, and that a ring
// whose middle lies ON the rules' point moves nothing. NOT HELD before this file: a ring whose middle lies
// less than one L from the point. The slow pass (ride B part 3, Dec 12, 2026, on af567f9c) left standing the
// changed copy that names no ring nearer than one L (n 3588: "far > 0" read as "far > 1").
//
// THE LAW ASKED (paint.ts, ringNamed: "its wall more than nought, its middle a place other than the
// item's"; entryDrawn: "the DRAWING's middle lies one of its own drawn radii from that point toward the
// ring's middle ... and it is turned so that its first arc's middle faces the ring's middle ..., the item's
// `angle` on from there"; "Never past the ring's middle"): at every length of more than nought between the
// rules' point and the ring's middle the ring is named: the drawing's middle lies toward the ring's middle
// by its drawn radius, or on the ring's middle where that is nearer, and the mark is turned in.
// No picture is read. The places are the test's own.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { CUE, paintNumbers } from '../../../src/world/marks/numbers';
import { ENTRY_LOOK, entryDrawn, widths } from '../../../src/world/marks/paint';
import { item, recorder } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, the rules' point, the mark's size and its own turn, the lengths and bearings asked. */
const POINT_L = 1 / 96;
const P = { x: 4.2, y: -3.3 } as const;
const SIZE = 0.5;
const TURNED = 0.2;
const FAR = [0.001, 0.05, 0.3, 0.75, 0.999, 1, 1.4, 6] as const;
const BEARINGS = [0, 115, 250] as const;
const RAD = Math.PI / 180;
const TURN = Math.PI * 2;

const n = paintNumbers();
const w = widths(n, POINT_L, false);
/** The drawn radius: the item's size and the line's breadth. */
const DRAWN = SIZE + w.dark * CUE.widthInDarks;
/** The bearing of the first arc's middle on a mark that is not turned. */
const FIRST = CUE.firstDeg * RAD + (CUE.arcDeg * RAD) / 2;
/** An angle held to (-pi, pi]. */
const near = (a: number): number => { const v = ((a + Math.PI) % TURN + TURN) % TURN - Math.PI; return v === -Math.PI ? Math.PI : v; };

function drawn(far: number, deg: number): { x: number; y: number; r: number; angle: number } {
  const it: WorldItem = item('warning', { x: P.x, y: P.y, x2: P.x + Math.cos(deg * RAD) * far, y2: P.y + Math.sin(deg * RAD) * far, size2: far, size: SIZE, angle: TURNED, look: ENTRY_LOOK, form: 'tell', t: 0.3 });
  return entryDrawn(it, recorder(POINT_L, 0).sink);
}

describe('an entry mark whose ring\'s middle lies near (paint.ts, ringNamed and entryDrawn)', () => {
  it('the test\'s own ground: lengths of less than one L are asked, some less than the drawn radius and some more', () => {
    expect(FAR.filter((far) => far < 1 && far < DRAWN).length).toBeGreaterThan(1);
    expect(FAR.filter((far) => far < 1 && far > DRAWN).length).toBeGreaterThan(0);
    expect(FAR.filter((far) => far >= 1).length).toBeGreaterThan(1);
  });

  describe.each(BEARINGS)('the ring\'s middle on the bearing %i', (deg) => {
    it.each(FAR)('%f L away: the drawing\'s middle lies toward it by the drawn radius and never past it, the mark turned in', (far) => {
      const at = drawn(far, deg);
      const by = Math.min(DRAWN, far);
      expect(at.r).toBeCloseTo(DRAWN, 12);
      expect(at.x).toBeCloseTo(P.x + Math.cos(deg * RAD) * by, 9);
      expect(at.y).toBeCloseTo(P.y + Math.sin(deg * RAD) * by, 9);
      // far is a length on a bearing: the bearing read back from the two places is true to a hair at the least length.
      expect(Math.abs(near(at.angle - (deg * RAD - FIRST + TURNED)))).toBeLessThan(1e-6);
    });
  });
});
