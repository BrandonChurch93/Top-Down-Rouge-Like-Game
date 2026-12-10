// THE THUNDER BELL'S BOLT READS AS A BOLT FROM ABOVE (the keeper's row O2743: "the Thunder Bell's strike reads
// as a hit spark, not a bolt from above"; seen on the leaf of the arsenal as the game draws it in the first
// minutes, the Bell as the starter, at the middle step of a strike's six: a small blue-white spark on the foe
// and no bolt over it).
// WHY IT READ SO: the plan's bolt is live for `w_bell_hit_s` (game-plan/BALANCE-weapons.md l.1197, "bolts ...
// live"), and the scene says the share of that span gone on every tick (0 on the first, under 1 on the last).
// The painter let the bolt stand whole for under a third of the span and took it away by a little over the
// half: for the later half of the time the bolt can hit, only the strike on the ground was left. Held here:
//   - the bolt is laid on EVERY tick the rules list its strike live;
//   - through the first half of that span it stands whole;
//   - it goes out with the strike at the span's end, never after it (the scene lists a strike let go at 1).
// Nothing of the rules is read but the span's length by name, and nothing is changed: a painter is a function
// of its item.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { BELL_PART, BELL_PART_SETTING, bellBolt } from '../../../src/world/effects/open';

/** The time limit of every test of this file, in milliseconds: it reads the data (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000). */
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

type Laid = { frame: string; alpha: number; add: boolean };
const R_BELL = settingNumber(BELL_PART_SETTING);
/** A book in the pack's manner; the shares are those of tests/world/effects/open.test.ts. */
const book: FrameBook = (name) => {
  if (name === `${BELL_PART}/bolt`) return { wL: R_BELL * 2.4, hL: R_BELL * 5.8, ax: 0.5, ay: 1 };
  if (name === `${BELL_PART}/strike`) return { wL: R_BELL * 3.2, hL: R_BELL * 2.8, ax: 0.5, ay: 0.5 };
  return null;
};
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const paint = bellBolt(book, bright, R_BELL);
function laid(t: number): Laid[] {
  const out: Laid[] = [];
  const item = { kind: 'shape', id: 1, x: 7, y: 8, x2: 0, y2: 0, size: R_BELL, size2: 0, angle: 0, arc: 0, facing: 1, look: 'thunder_bell', form: 'base', t, value: 0, flags: 0 } as WorldItem;
  const sink: WorldSink = {
    now: 0,
    add: () => { throw new Error("the Bell's look lays no stand-in shape"); },
    picture: (frame, _x, _y, _sx, _sy, _rot, _tint, alpha, _ax, _ay, add) => { out.push({ frame, alpha, add: add === true }); },
  };
  paint(item, sink);
  return out;
}
/** The bolt's paint (not its light) at a share of the strike's life: its strength, 0 where it is not laid. */
const bolt = (t: number): number => laid(t).find((p) => p.frame === `${BELL_PART}/bolt` && !p.add)?.alpha ?? 0;
/** The ticks the rules list a strike live, and the share the scene says on each: 0 on the first, under 1 on the last. */
const TICKS = ticksOf(settingNumber('w_bell_hit_s'));
const SHARES = Array.from({ length: TICKS }, (_, i) => i / TICKS);

describe("the Thunder Bell's bolt, for as long as it can hit", () => {
  it('the span is more than one tick: there is a later half to speak of', () => {
    expect(TICKS).toBeGreaterThan(1);
  });
  it('is laid on every tick the rules list its strike live', () => {
    for (const t of SHARES) expect(bolt(t), `the share ${t}`).toBeGreaterThan(0);
  });
  it('stands whole through the first half of that span', () => {
    const whole = bolt(0);
    expect(whole).toBeGreaterThan(0);
    for (const t of SHARES.filter((s) => s <= 0.5)) expect(bolt(t), `the share ${t}`).toBe(whole);
    expect(bolt(0.5)).toBe(whole);
  });
  it('never grows: each tick it is as strong as the tick before or weaker', () => {
    SHARES.forEach((t, i) => { if (i > 0) expect(bolt(t), `the share ${t}`).toBeLessThanOrEqual(bolt(SHARES[i - 1]!)); });
  });
  it('goes out with its strike at the end of the span and not after it: a strike let go (the scene says 1) lays nothing', () => {
    expect(laid(1)).toEqual([]);
  });
});
