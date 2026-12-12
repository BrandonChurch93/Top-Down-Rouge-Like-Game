// THE GAP OF AN UNBARRED GATE ON A RING JUST WIDER THAN THE GATE (MARKS, Dec 12, 2026; the keeper's rows
// O2686, O2699: the changed copies of src/world/marks/paint.ts, gapsOf, that stood every test reaching them).
// The file's own words (paint.ts, gapsOf): "The gap is a straight slot of that width along the gate's own
// line from the ring's middle, through the band and one band's width past each of its faces ..., on the
// gate's side of the ring alone", the slot begun "a band's width inside" where the jambs meet the wall's
// inner face. tests/world/marks/arena-gates.test.ts asks it of a ring of 6 L, where the slot's two ends
// lie far from the band's corners and from the ring's far side; HERE the ring is the test's own, a hundredth
// wider than a gate (no ring of the game), where both are near: the floor shows between the jambs through
// the whole depth of the band, down to the corners at the jambs, and the band across the ring from the gate
// stands as with no gate. No picture is read and no look is judged (the GUARD).
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { RING_GATE } from '../../../src/world/floors/look';
import { paintNumbers } from '../../../src/world/marks/index';
import { STRIP } from '../../../src/world/marks/numbers';
import { arena, widths } from '../../../src/world/marks/paint';
import { inPart, item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const n = paintNumbers();
const HALF = RING_GATE.widthL / 2;
const BAND = n.arenaBandL;
// The test's own: the length of a point in L, the ring (its wall a hundredth more than half a gate from its middle), the gates' ways, the steps it walks by.
const POINT_L = 1 / 80;
const RING = { x: 0.7, y: -0.4, r: HALF * 1.01 };
const DIRS = [-Math.PI / 2, 0.7];
const STEPS_ACROSS = 40;
const STEPS_DEEP = 12;
const STEP_DEG = 0.5;
// How far inside each face of the band the far half is read (L): on a face itself a float's last digit says in or out, of a whole ring and of its pieces alike.
const OFF_FACE = 1e-6;
/** The bit of an item's flags that says the ring is locked (src/contracts/world.ts, the row arena). */
const LOCKED = 128;
const RAD = Math.PI / 180;

/** The band as the game's row lays it, the gates laid on the item by hand (`undefined`: the item of today). */
function band(gates?: unknown): { parts: Part[]; hair: number } {
  const got = recorder(POINT_L, 0);
  const it2 = item('arena', { x: RING.x, y: RING.y, size: RING.r, form: 'fight', flags: LOCKED, t: 1 });
  arena((gates === undefined ? it2 : { ...it2, gates }) as WorldItem, got.sink);
  // How far a cut may leave paint beyond its line (as arena-gates.test.ts: the round cut's own hair and the lap of two pieces).
  const w = widths(n, got.sink.pointL, false, got.sink.pixelL);
  return { parts: got.parts, hair: w.pale * STRIP.rimOff + POINT_L * STRIP.lap * STRIP.lapMost };
}
/** A place in a gate's own frame: `across` to the side of the gate's line, `out` from the ring's middle along it. */
const place = (dir: number, across: number, out: number): { x: number; y: number } => ({ x: RING.x + Math.cos(dir) * out - Math.sin(dir) * across, y: RING.y + Math.sin(dir) * out + Math.cos(dir) * across });
/** The colour on top at a place: the last part laid there; -1 where the floor shows. */
function top(parts: readonly Part[], at: { x: number; y: number }): number {
  let colour = -1;
  for (const p of parts) if (inPart(p, at.x, at.y)) colour = p.colour;
  return colour;
}

describe('the gap of an unbarred gate on a ring just wider than the gate', () => {
  it('the test\'s own ring reads true: wider than a gate, and its band whole with no gate', () => {
    expect(RING.r).toBeGreaterThan(HALF);
    expect(BAND).toBeGreaterThan(0);
    const { parts } = band();
    for (let deg = 0; deg < 360; deg += STEP_DEG) expect(top(parts, place(deg * RAD, 0, RING.r + BAND / 2)), `${deg} deg`).not.toBe(-1);
  });

  it('BETWEEN THE JAMBS the floor shows through the whole depth of the band, down to its corners at the jambs', () => {
    for (const dir of DIRS) {
      const { parts, hair } = band([{ dir, open: true }]);
      expect(parts.length).toBeGreaterThan(0);
      for (let i = 0; i <= STEPS_ACROSS; i++) {
        const across = (-HALF + hair) + ((HALF - hair) * 2 * i) / STEPS_ACROSS;
        for (let k = 0; k <= STEPS_DEEP; k++) {
          const rho = RING.r + (BAND * k) / STEPS_DEEP;
          const at = place(dir, across, Math.sqrt(rho * rho - across * across));
          expect(top(parts, at), `gate at ${dir.toFixed(2)}: ${across.toFixed(3)} across, ${(rho - RING.r).toFixed(3)} deep`).toBe(-1);
        }
      }
    }
  });

  it('ON THE GATE\'S SIDE ALONE: on the half of the ring away from the gate the band stands as with no gate, the same colour on top at every place', () => {
    const whole = band().parts;
    for (const dir of DIRS) {
      const { parts } = band([{ dir, open: true }]);
      for (let deg = 90; deg <= 270; deg += STEP_DEG) for (let k = 0; k <= STEPS_DEEP; k++) {
        const rho = RING.r + OFF_FACE + ((BAND - OFF_FACE * 2) * k) / STEPS_DEEP;
        const at = place(dir + deg * RAD, 0, rho);
        expect(top(parts, at), `gate at ${dir.toFixed(2)}: ${deg} deg from it, ${(rho - RING.r).toFixed(3)} deep`).toBe(top(whole, at));
      }
    }
  });
});
