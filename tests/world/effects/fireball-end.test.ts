// THE FIREBALL'S BLAST AFTER ITS LAST TICK OF THE RULES (src/world/effects/open.ts, fireballBlast, by the fit
// fireballOf of weapons.ts). The scene lists a shape on for a short time of its own after the rules let it go
// (kit/REQUESTS.md R94: `endAt`, `keptUntil`). MEASURED Dec 11, 2026 on a strip of the game's own stills, tick
// by tick (the dev page's ride with the Fireball, the computer's window): on every kept tick the ring of embers
// stood as it was on the blast's last tick, at one strength, and on the next tick it was gone in one step. A
// fresh eye names that a pop (kit/FAULTS.md: flicker or pop); the lead's word on the same end of Wildfire
// Volley's burst (Dec 10, 2026, 10:17 PM MT, fx92): "the first to cure is the end that is gone in one step".
// No take, no frame more: the same two pictures, the ring thinned over the kept ticks.
import { describe, expect, it, vi } from 'vitest';

import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { weaponLines } from '../../../src/world/effects/index';
import { FIREBALL_PART } from '../../../src/world/effects/open';
import type { FrameBook } from '../../../src/world/effects/steel';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; sx: number; sy: number; alpha: number; add: boolean };
function laidBy(look: string, item: WorldItem, now: number): Pic[] {
  const pics: Pic[] = [];
  const sink = { now, add: () => undefined, picture: (frame: string, _x: number, _y: number, sx: number, sy: number, _rot: number, _tint: number, alpha: number, _ax: unknown, _ay: unknown, add: unknown) => { pics.push({ frame, sx, sy, alpha, add: add === true }); } } as unknown as WorldSink;
  const line = weaponLines(book).find((x) => x.look === look);
  if (!line) throw new Error(`no line for ${look}`);
  line.painter(item, sink);
  return pics;
}
/** A book of a test's own: every frame one size, anchored at its middle. The clauses read strengths and sizes against each other, never a length. */
const book: FrameBook = () => ({ wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const RING = `${FIREBALL_PART}/embers`, FLAME = `${FIREBALL_PART}/blast`;

const HZ = settingNumber('sim_step_hz');
const HIT = Math.round(settingNumber('w_fireball_hit_s') * HZ);
/** The cast's tick and the tell's ticks: a test's own, any whole numbers do. */
const CAST = 1000, TELL = 40;
const LAST = CAST + TELL + HIT - 1;
/** The blast's circle as the scene hands it: live to its last tick of the rules, then kept `kept` ticks with `endAt` and `keptUntil`. */
const circle = (now: number, kept: number): WorldItem => ({
  kind: 'shape', id: 7, x: 4, y: 3, x2: 1, y2: 2, size: settingNumber('w_fireball_radius_L_evolved'), size2: 0, angle: 0, arc: 0, facing: 1, look: 'fireball', form: 'base',
  t: now > LAST ? 1 : (now - CAST) / (LAST - CAST), value: 0, shape: 'circle', stateSince: CAST, until: LAST, state: 'live', ...(now > LAST ? { endAt: LAST, keptUntil: LAST + kept } : {}),
} as WorldItem);
/** The ring's strength on a tick: the opacity its paint is laid at (the picture not added), 0 where it is not laid. */
const ring = (look: string, now: number, kept: number): number => laidBy(look, circle(now, kept), now).find((p) => p.frame === RING && !p.add)?.alpha ?? 0;

describe('the Fireball\'s blast after its last tick of the rules', () => {
  for (const look of ['fireball']) {
    for (const kept of [6, 1, 3, 12]) {
      it(`${look}, kept ${kept} ticks by the scene: THE RING DOES NOT STAND AND POP: on every kept tick it is laid weaker than on the tick before and still laid, each step no larger than the one before it, and the step from its last kept tick to nothing is the smallest of them all`, () => {
        const strengths = Array.from({ length: kept + 1 }, (_, age) => ring(look, LAST + age, kept));
        expect(strengths[0]).toBeGreaterThan(0);
        const steps = strengths.map((v, i) => v - (strengths[i + 1] ?? 0));
        for (const [age, v] of strengths.entries()) {
          if (age === 0) continue;
          expect(v, `kept tick ${age}`).toBeGreaterThan(0);
          expect(v, `kept tick ${age}`).toBeLessThan(strengths[age - 1]!);
          expect(steps[age]!, `the step after kept tick ${age}`).toBeLessThanOrEqual(steps[age - 1]! + 1e-12);
        }
        expect(steps[kept]).toBe(Math.min(...steps));
        expect(steps[kept]!).toBeLessThan(steps[0]!);
      });
    }
    it(`${look}: on the kept ticks the ring stands at one size, that of its whole life (the fit hands the blast's painter the share 1), so it is never laid past the circle that hurts, and no flame is laid`, () => {
      const first = laidBy(look, circle(LAST + 1, 6), LAST + 1).find((p) => p.frame === RING && !p.add)!;
      const last = laidBy(look, circle(LAST, 6), LAST).find((p) => p.frame === RING && !p.add)!;
      expect(first.sx).toBeGreaterThanOrEqual(last.sx);
      for (let age = 1; age <= 6; age++) {
        const pics = laidBy(look, circle(LAST + age, 6), LAST + age);
        const r = pics.find((p) => p.frame === RING && !p.add)!;
        expect(r.sx, `kept tick ${age}`).toBeCloseTo(first.sx, 12);
        expect(r.sy, `kept tick ${age}`).toBeCloseTo(first.sy, 12);
        expect(pics.filter((p) => p.frame === FLAME), `kept tick ${age}`).toEqual([]);
      }
    });
  }
});
