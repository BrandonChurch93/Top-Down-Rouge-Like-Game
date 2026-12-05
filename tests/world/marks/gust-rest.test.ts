// THE GUST'S SETTLE, RULED (the lead, Dec 5, 2026, 12:11 PM MT, on the settle's sheet and its two clips, fault
// S1: "the brightest pixel falls from 148 levels to 52 in two frames: that is the pop you name in S1"):
//   "(1) YES: the carried front goes on by a third of its last step. The share is ONE named number in the rules
//    or the painters own table, not typed twice, a PICK ..., Brandons lever.
//    (2) YES: the bands own dashes rest where they stood at the strikes last tick and thin by the hangs own
//    rule; a child of its own, red first (the test fails on todays painter and passes on the child). Its
//    bounds, each held by the test: no dash lies beyond the reach; no dash is stronger at any tick after the
//    last than it was at the last; no dash is born after the last tick; nothing of the settle is left 30 ticks
//    after the last; no paint of the strikes own ticks moves by one pixel (the test you have). This bends my
//    cut at the reach of 11:29 AM for the band alone; every other word of that ruling stands."
//
// "The test you have" is gust-settle.test.ts, `no paint of the strike moves` (the sum of every part of every
// tick of the strike): it is not written again here.
//
// HOW THE THIRTY TICKS AND "THE HANG'S OWN RULE" MEET (said to the lead with the hand-in). The hang's rule:
// dust thins evenly with its distance behind the band's back and is nothing 1.0 L behind it (`hangL`). A dash
// that rests at the band's FRONT lies up to 0.2 L ahead of the band's back at the strike's last tick, so by
// that rule read from the band's back it would be left for 1.2 L of the carried front's way: 36 ticks at a
// third of the step, over the ruling's 30. So the rule is read from the strike's last tick: every part that
// rests thins evenly with the carried front's way and is nothing when that front has gone `hangL` past the
// card's reach (never later than the rule's "by 1.0 L behind the bands back"). At the named share that is
// 30 ticks, and the settle's reach the scene reads is the card's reach and `hangL`.
//
// Written BEFORE the child (red first). The item is made by hand: no builder of the scene lists a gust yet.
// No picture is read.
//
// THE RED: Dec 5, 2026, 12:46 PM MT, the painter of 15bdf057 (the settle's first child): 5 failed, 2 passed of
// 7 (red: the share is not named; no part of the band lies where it lay a tick after, 0 in 10; a part of the
// tick after was not there at the last tick; nothing is left half way to thirty ticks; a part loses 0.050 of
// 1 in a tick where 0.035 was asked. Green as they must be: no two parts at one place; nothing beyond the
// reach). ONE EDIT AFTER THE RED, marked where it stands (the step's bound). With the child, 12:48 PM MT:
// 57 passed of 57 in the gust's five files, after the restatings said in gust-settle.test.ts, gust-hang.test.ts
// and gust.test.ts.
// The file as edited, on the painter of 15bdf057 again (12:49 PM MT): 5 failed, 2 passed of 7; gust-settle.test.ts
// as restated passes on that painter too, 9 of 9 (it asks nothing the first child did not hold).
// AN EIGHTH TEST, NO LAST WINK, was added from the child's own stills and is red first on the child (it says
// where it stands); gust.test.ts restates one line for it.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { kitCardDurationS, kitCardNumber, settingNumber } from '../../../src/data/index';
import { GUST } from '../../../src/world/marks/numbers';
import * as painter from '../../../src/world/marks/gust';
import { item, recorder, type Part } from './raster';
import { hanging } from './gust-read';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const { gust, gustSettleReachL } = painter;

// The test's own: the length of a point in L, where the banner stands, a hair for sums of lengths.
const POINT_L = 1 / 80;
const AT = { x: 1.3, y: -0.7 };
const HAIR = 1e-6;
/** THE RULING'S THIRTY: nothing of the settle is left so many ticks after the strike's last. */
const LEFT_MOST_TICKS = 30;
/** The share is a share: more than nothing, less than the whole step. */
const SHARE_LEAST = 0.1;
/** A tick after the strike's last so much of the band's parts still lie where they lay, at the least. */
const KEEP_LEAST = 0.9;
/** NO STEP: from one tick to the next a part loses at most so much of the STRONGEST part's strength at the strike's last tick. */
const STEP_MOST = 1 / 10;
/** And the whole picture at most so much of what it was at the strike's last tick. */
const WHOLE_STEP_MOST = 1 / 10;
/** NO LAST WINK: a part that is laid at one tick and gone at the next was, when last laid, at most so much of the strongest part's strength at the strike's last tick. */
const OUT_MOST = 1 / 20;
/** The settle is seen: half way through it so much of the last tick's dust is left, at the least. */
const HALF_LEAST = 0.2;

// The kit's, by the names the role reads them by.
const FROM = kitCardNumber('W2', 'Tell', 'from_L');
const TO = kitCardNumber('W2', 'Tell', 'to_L');
const DEEP = kitCardNumber('W2', 'Strike', 'deep_L');
const HZ = settingNumber('sim_step_hz');
/** The front's step a tick of the strike (src/sim/boss/warlord.ts: from `fromL` to `toL` over the strike). */
const TICK_L = (TO - FROM) / Math.max(1, Math.round(kitCardDurationS('W2', 'Strike') * HZ));

/** The share as the painter names it for the scene; the whole step where it names none (so a test fails by what is drawn). */
const named = (): number | null => {
  const f = (painter as { gustSettleStepOf?: () => number | null }).gustSettleStepOf;
  return typeof f === 'function' ? f() : null;
};
const STEP = (): number => TICK_L * (named() ?? 1);
/** The carried front `n` ticks after the strike's last. */
const after = (n: number): number => TO + n * STEP();

const strike = (front: number, more: Partial<WorldItem> = {}): WorldItem => item('warning', { look: GUST.look, form: 'live', ...AT, size: front, t: 1, ...more });
function paint(it2: WorldItem): Part[] {
  const rec = recorder(POINT_L, 0);
  gust(it2, rec.sink);
  return rec.parts;
}
const away = (p: Part): number => Math.hypot(p.x - AT.x, p.y - AT.y);
const reach = (p: Part): number => (p.shape === 'box' ? Math.hypot(p.sx, p.sy) / 2 : Math.max(p.sx, p.sy));
/** A part by where it lies and what it is: at rest it is the same from tick to tick, but for its strength. */
const where = (p: Part): string => `${p.shape},${p.x.toFixed(6)},${p.y.toFixed(6)},${p.sx.toFixed(6)},${p.sy.toFixed(6)},${p.rot.toFixed(6)},${p.colour}`;
const weight = (parts: Iterable<Part>): number => { let s = 0; for (const p of parts) s += p.alpha * p.sx * p.sy; return s; };
/** The strongest of the parts at each place (two parts never lie at one place in one tick: asked below). */
const byPlace = (parts: readonly Part[]): Map<string, number> => {
  const m = new Map<string, number>();
  for (const p of parts) m.set(where(p), Math.max(m.get(where(p)) ?? 0, p.alpha));
  return m;
};
/** The ring of gust.test.ts: the banner stands off its middle, so the gust goes past the wall on one side. */
const RING = { x2: AT.x - 2, y2: AT.y + 1, size2: 5 };
const LAYS: Partial<WorldItem>[] = [{}, RING];

describe('(1) the share of its last step the carried front goes on by is one named number', () => {
  it('the painter names it for the scene, it is the table\'s own figure, a share; and the settle\'s reach is so many of those steps past the card\'s reach that nothing outlives thirty ticks', () => {
    const share = named();
    expect(share, 'gustSettleStepOf() is not named').not.toBeNull();
    expect(share).toBe((GUST as { settleStepOf?: number }).settleStepOf);
    expect(share!).toBeGreaterThanOrEqual(SHARE_LEAST);
    expect(share!).toBeLessThan(1);
    const end = gustSettleReachL();
    expect(end).not.toBeNull();
    expect(end!).toBeGreaterThan(TO);
    expect((end! - TO) / STEP()).toBeLessThanOrEqual(LEFT_MOST_TICKS + HAIR);
  });
});

describe('(2) the band\'s own dashes rest where they stood at the strike\'s last tick and thin', () => {
  it('two parts never lie at one place in one tick (so a part is told by its place)', () => {
    for (const more of LAYS) {
      for (const n of [0, 1, 2, 5]) {
        const parts = paint(strike(after(n), more));
        expect(new Set(parts.map(where)).size, `${n} ticks after`).toBe(parts.length);
      }
    }
  });

  it('THEY REST: a tick after the strike\'s last nine in ten of the band\'s parts, dust, paler hearts and straws, lie where they lay; so with a ring', () => {
    for (const more of LAYS) {
      const last = paint(strike(TO, more));
      const hung = hanging(last, AT, TO, DEEP);
      const band = last.filter((p) => !hung.has(p));
      expect(band.length).toBeGreaterThan(0);
      const next = byPlace(paint(strike(after(1), more)));
      const stay = band.filter((p) => next.has(where(p)));
      expect(stay.length / band.length).toBeGreaterThanOrEqual(KEEP_LEAST);
      // Each kind of them rests, not the dust alone: the bright part of the gust is the paler heart.
      for (const kind of new Set(band.map((p) => `${p.shape} ${p.colour}`))) {
        const of = band.filter((p) => `${p.shape} ${p.colour}` === kind);
        expect(of.filter((p) => next.has(where(p))).length / of.length, kind).toBeGreaterThanOrEqual(KEEP_LEAST);
      }
    }
  });

  it('NO DASH IS BORN AFTER THE LAST TICK AND NONE IS STRONGER THAN IT WAS: every part of every tick after lay at its place at the strike\'s last tick, as strong or stronger there, and is never stronger than a tick before; so with a ring', () => {
    let seen = 0;
    for (const more of LAYS) {
      const last = byPlace(paint(strike(TO, more)));
      let was = last;
      for (let n = 1; n <= LEFT_MOST_TICKS + 1; n++) {
        const now = byPlace(paint(strike(after(n), more)));
        for (const [place, alpha] of now) {
          seen++;
          expect(last.has(place), `${n} ticks after: a part that was not there at the strike's last tick (${place})`).toBe(true);
          expect(alpha, `${n} ticks after: stronger than at the strike's last tick`).toBeLessThanOrEqual(last.get(place)! + HAIR);
          expect(was.has(place), `${n} ticks after: a part that was gone a tick before (${place})`).toBe(true);
          expect(alpha, `${n} ticks after: stronger than a tick before`).toBeLessThanOrEqual(was.get(place)! + HAIR);
        }
        was = now;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('NO DASH LIES BEYOND THE REACH at any tick after the last; so with a ring', () => {
    let seen = 0;
    for (const more of LAYS) {
      for (let n = 1; n <= LEFT_MOST_TICKS + 1; n++) {
        for (const p of paint(strike(after(n), more))) {
          seen++;
          expect(away(p) + reach(p), `${n} ticks after`).toBeLessThanOrEqual(TO + HAIR);
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('NOTHING OF THE SETTLE IS LEFT THIRTY TICKS AFTER THE LAST, nor at any tick after that; and half way there it is still seen; so with a ring', () => {
    for (const more of LAYS) {
      const last = weight(paint(strike(TO, more)).filter((p) => p.shape === 'disc'));
      expect(weight(paint(strike(after(LEFT_MOST_TICKS / 2), more)))).toBeGreaterThanOrEqual(HALF_LEAST * last);
      for (let n = LEFT_MOST_TICKS; n <= LEFT_MOST_TICKS * 2; n++) expect(paint(strike(after(n), more)), `${n} ticks after`).toEqual([]);
    }
  });

  // EDITED AFTER THE RED (Dec 5, 2026, 12:48 PM MT, with the child): as first written a part might lose "a
  // tenth of what IT was at the strike's last tick, and the faint's measure". Dust that hung long before the
  // last tick is near nothing there (0.034 of 1) and goes out a tick after by the hang's own rule, which is
  // not this child's to change: a step no eye meets. The bound is now a tenth of the strongest part's
  // strength at the last tick, the same for every part: a step is a step by how much paint it is.
  it('NO STEP (S1, the pop): from tick to tick no part loses more than a tenth of the strongest part\'s strength at the strike\'s last tick, and the whole picture no more than a tenth of what it was then; so with a ring', () => {
    for (const more of LAYS) {
      const first = paint(strike(TO, more));
      const last = byPlace(first);
      const most = Math.max(...first.map((p) => p.alpha));
      const whole = weight(first);
      let was = last;
      let wasWhole = whole;
      for (let n = 1; n <= LEFT_MOST_TICKS; n++) {
        const parts = paint(strike(after(n), more));
        const now = byPlace(parts);
        for (const [place, alpha] of was) expect(alpha - (now.get(place) ?? 0), `${n} ticks after (${place})`).toBeLessThanOrEqual(STEP_MOST * most + HAIR);
        const nowWhole = weight(parts);
        expect(wasWhole - nowWhole, `${n} ticks after: the whole picture`).toBeLessThanOrEqual(WHOLE_STEP_MOST * whole + HAIR);
        was = now;
        wasWhole = nowWhole;
      }
    }
  });

  // ADDED Dec 5, 2026, 12:55 PM MT, BEFORE ITS MEND, from the child's own stills (dev/settle-sheet.py, a tool's
  // figures): the largest step between two neighbouring ticks was the LAST: 28 to 29 ticks after, the brightest
  // pixel fell 19 levels of 255 to nothing and 8 in 100 of the last tick's litter went at once. The table's
  // `faint` ("a part weaker than this is not laid") cut every part two ticks' worth of thinning before it was
  // nothing. RED on the child of 5efebaa5, 12:55 PM MT: 1 failed, 7 passed of 8 (a part went out 29 ticks after
  // from 0.051 of 1 where 0.045 is the most).
  it('NO LAST WINK: no part goes out from more than a twentieth of the strongest part\'s strength at the strike\'s last tick: it thins to nothing and is not cut; so with a ring', () => {
    let out = 0;
    for (const more of LAYS) {
      const first = paint(strike(TO, more));
      const most = Math.max(...first.map((p) => p.alpha));
      let was = byPlace(first);
      for (let n = 1; n <= LEFT_MOST_TICKS; n++) {
        const now = byPlace(paint(strike(after(n), more)));
        for (const [place, alpha] of was) {
          if (now.has(place)) continue;
          out++;
          expect(alpha, `gone ${n} ticks after (${place})`).toBeLessThanOrEqual(OUT_MOST * most + HAIR);
        }
        was = now;
      }
      expect(was.size, 'thirty ticks after').toBe(0);
    }
    expect(out).toBeGreaterThan(0);
  });
});
