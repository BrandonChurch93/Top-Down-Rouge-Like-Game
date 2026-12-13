// THE THUNDER BELL'S BOLT READS AS A BOLT FROM ABOVE (the keeper's row O2743: "the Thunder Bell's strike reads
// as a hit spark, not a bolt from above"; seen on the leaf of the arsenal as the game draws it in the first
// minutes, the Bell as the starter, at the middle step of a strike's six: a small blue-white spark on the foe
// and no bolt over it).
// WHY IT READ SO: the plan's bolt is live for `w_bell_hit_s` (game-plan/BALANCE-weapons.md l.1197, "bolts ...
// live"), and the scene says the share of that span gone on every tick. The painter let the bolt stand whole
// for under a third of the span and took it away by a little over the half: for the later half of the time
// the bolt can hit, only the strike on the ground was left. Held here:
//   - the bolt is laid on every tick the rules list its strike live but the LAST, on which the scene says 1;
//   - through the first half of that span it stands whole;
//   - it goes out with the strike at the span's end, never after it (the scene lists a strike let go at 1).
// THE SHARES, SAID ANEW (Dec 10, 2026, 3:13 PM MT; this file's first commit, 3c605810, had them as i of n, "under 1
// on the last", which the scene does not say): the rules list a strike from the tick it lands to the tick
// before its `until` (src/sim/weapons/thunder_bell.ts l.105: `from` the tick it lands, `until` one less than
// its own), n ticks in all for a span of n, and the scene says (now - from) / (until - from) on each
// (src/scenes/level/model.ts l.5079): 0 on the first and ONE on the last. SEEN on the dev page's stills of the
// first ride with the Bell as the starter: listed live at the ticks 327 to 332, let go at 333; on 332 nothing
// of the Bell is drawn. That last tick is the strike's own thinning to nothing at the life's end (open.ts, BELL,
// the pick of Dec 3; tests/world/effects/open.test.ts holds it) and is NOT cured here: one tick of the six.
// Nothing of the rules is read but the span's length by name, and nothing is changed: a painter is a function
// of its item.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { BELL_PART, BELL_PART_SETTING, bellBolt, bellStands } from '../../../src/world/effects/open';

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
function laid(t: number, flashing?: WorldSink['flashing']): Laid[] {
  const out: Laid[] = [];
  const item = { kind: 'shape', id: 1, x: 7, y: 8, x2: 0, y2: 0, size: R_BELL, size2: 0, angle: 0, arc: 0, facing: 1, look: 'thunder_bell', form: 'base', t, value: 0, flags: 0 } as WorldItem;
  const sink: WorldSink = {
    now: 0,
    ...(flashing === undefined ? {} : { flashing }),
    add: () => { throw new Error("the Bell's look lays no stand-in shape"); },
    picture: (frame, _x, _y, _sx, _sy, _rot, _tint, alpha, _ax, _ay, add) => { out.push({ frame, alpha, add: add === true }); },
  };
  paint(item, sink);
  return out;
}
/** The bolt's paint (not its light) at a share of the strike's life: its strength, 0 where it is not laid. */
const bolt = (t: number): number => laid(t).find((p) => p.frame === `${BELL_PART}/bolt` && !p.add)?.alpha ?? 0;
/** The ticks the rules list a strike live, and the share the scene says on each: 0 on the first, 1 on the last. */
const TICKS = ticksOf(settingNumber('w_bell_hit_s'));
/** The painter as index.ts makes it: handed the span's ticks by name (since the cure of O2879, Dec 12, 2026). */
const paint = bellBolt(book, bright, R_BELL, TICKS);
const SHARES = Array.from({ length: TICKS }, (_, i) => i / (TICKS - 1));
/** All of them but the last, on which the scene says 1. */
const BEFORE_THE_LAST = SHARES.slice(0, -1);

describe("the Thunder Bell's bolt, for as long as it can hit", () => {
  it('the span is more than two ticks: there is a later half to speak of, and the scene says 0 on its first tick and 1 on its last', () => {
    expect(TICKS).toBeGreaterThan(2);
    expect([SHARES[0], SHARES[SHARES.length - 1]]).toEqual([0, 1]);
  });
  it('is laid on every tick the rules list its strike live but the last', () => {
    for (const t of BEFORE_THE_LAST) expect(bolt(t), `the share ${t}`).toBeGreaterThan(0);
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
  it('goes out with its strike at the end of the span and not after it: on the last tick and on a strike let go (the scene says 1 on both) nothing is laid', () => {
    expect(laid(1)).toEqual([]);
  });
});

// THE BOLT DOES NOT GO FROM A PART OF ITS WEIGHT TO NOTHING IN ONE TICK MORE THAN IT MUST (the keeper's row O2879, Dec 12,
// 2026: "the Thunder Bell's bolt that goes from a part of its weight to nothing in one tick: no test of main holds it",
// floor reader 8; kit/FAULTS.md, "flicker or pop"). AS IT WAS: whole on the first four ticks of the six, 0.43 of its
// weight on the fifth, nothing on the sixth: over a half lost on one tick and the rest on the next. HELD HERE: after the
// first half of the span (through which it stands whole, above) the bolt leaves in EVEN steps, one a tick, the last tick
// (on which nothing is laid) one of them: no tick takes more of it than another, so what goes to nothing on the last
// tick is the least a span of this many ticks allows. Nothing typed: the ticks are the data's span, by name.
describe("the Thunder Bell's bolt, as it leaves", () => {
  /** The last tick of the first half of the span: through it the bolt stands whole. */
  const HALF = SHARES.filter((s) => s <= 0.5).length - 1;
  /** What the bolt loses from each tick to the next, from that tick to the last of the span. */
  const leaving = (): number[] => SHARES.slice(HALF + 1).map((t, k) => bolt(SHARES[HALF + k]!) - bolt(t));

  it('has more than one tick to leave in', () => {
    expect(leaving().length).toBeGreaterThan(1);
  });
  it('leaves in even steps, one a tick: no tick takes more of it than another', () => {
    const steps = leaving(), even = bolt(0) / steps.length;
    steps.forEach((step, k) => expect(step, `the step to the share ${SHARES[HALF + 1 + k]}`).toBeCloseTo(even, 9));
  });
  it('on the tick before its last it holds one such step of its weight and no more', () => {
    expect(bolt(SHARES[SHARES.length - 2]!)).toBeCloseTo(bolt(0) / leaving().length, 9);
  });
  // THE SAME UNDER EVERY WORD OF FLASHING, AND OF THE LIGHT (the sheets' builder's join of Dec 12, 2026, 2:07 AM MT; the lead's
  // order fx147 of 2:11 AM MT: "the steps even under the raised paint"). With Flashing on the paint under the light is raised
  // and held at 1 (flare.ts, paintUnder): a leaving weight laid BEFORE that hold was cut off at its top (MEASURED on the two
  // cures joined: steps of 0.232, 0.384 and 0.384 of the paint). The weight is laid after the hold (open.ts, `twice`, `stands`).
  it('leaves in even steps under every word of Flashing the player can set, the paint and the light alike', () => {
    for (const word of [undefined, 'on', 'reduced', 'off'] as const) {
      for (const add of [false, true]) {
        const at = (t: number): number => laid(t, word).find((p) => p.frame === `${BELL_PART}/bolt` && p.add === add)?.alpha ?? 0;
        const whole = at(0);
        if (add && (word === 'reduced' || word === 'off')) { expect(whole, `${word}: the light is not laid`).toBe(0); continue; }
        expect(whole, `${word}, ${add ? 'light' : 'paint'}`).toBeGreaterThan(0);
        const n = leaving().length;
        SHARES.slice(HALF + 1).forEach((t, k) => expect(at(SHARES[HALF + k]!) - at(t), `${word}, ${add ? 'light' : 'paint'}, the step to the share ${t}`).toBeCloseTo(whole / n, 9));
      }
    }
  });
  it('holds one weight through a tick: a picture drawn between two ticks of the rules (the scene says a share between the two) shows the earlier tick\'s', () => {
    SHARES.slice(0, -1).forEach((t, i) => {
      for (const part of [0.25, 0.5, 0.9]) expect(bolt((i + part) / (TICKS - 1)), `the tick ${i} and ${part} of a tick`).toBe(bolt(t));
    });
  });
  it('and so for a span of any ticks, should the plan\'s span change: whole through the first half, even steps after it, nothing on the last', () => {
    // counts of ticks, not the game's: every span from the shortest that has a last tick to twice the data's
    for (let n = 2; n <= TICKS * 2; n++) {
      const at = Array.from({ length: n }, (_, i) => bellStands(i / (n - 1), n));
      const half = at.filter((_, i) => i / (n - 1) <= 0.5).length - 1;
      expect(at[0], `${n} ticks`).toBe(1);
      expect(at[n - 1], `${n} ticks`).toBe(0);
      at.forEach((v, i) => { if (n > 2 && i <= half) expect(v, `${n} ticks, tick ${i}`).toBe(1); });
      const steps = at.slice(Math.min(half, n - 2) + 1).map((v, k) => at[Math.min(half, n - 2) + k]! - v);
      for (const step of steps) expect(step, `${n} ticks`).toBeCloseTo(1 / steps.length, 9);
    }
  });
});
