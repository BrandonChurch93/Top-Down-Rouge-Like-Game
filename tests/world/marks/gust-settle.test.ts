// THE GUST'S DUST SETTLES AFTER THE STRIKE (PICK 58, the marks painter's, mailed to the lead Dec 5, 2026,
// 11:27 AM MT with the fault G3 of the gust's third sheet and H4 of its second: "at the strike's last tick
// about 41 in 100 of the litter is dust that hangs and all of it is gone on the next tick": a pop).
//
// The lead's bounds of 8:54 AM MT (gust-hang.test.ts) say "(2) at every tick the strongest puff lies inside
// the cards 0.4 L" and "(3) behind that band a puff is at most half the bands strength": once the band is
// past the card's reach there is no band, so by those words nothing may be drawn, which IS the pop. THE PICK:
// (2) and (3) stand word for word for every tick OF THE STRIKE (fronts within the card's reach; gust-hang.test.ts
// asks them there, and the last test here holds that no paint of the strike moved). For a front CARRIED ON
// past the reach (the scene builder's yes of 11:23 AM MT: after the strike's last tick he keeps listing the
// item, form 'live', its size carried on by the size's own last step a tick, up to the reach named here):
//   - nothing is lifted anew, and nothing lies beyond the card's reach or ahead of the carried front;
//   - what hung at the strike's last tick thins by the hang's own rule (nothing by `hangL` behind the band's
//     back), never stronger than it was; the painter's way: the gust is spent at its reach, the dust rests
//     where it is and the carried front leaves it behind;
//   - each puff is at most `hangMost` of the band's strongest AT THE STRIKE'S LAST TICK;
//   - no paler heart and no straw once the band has emptied;
//   - it ends at `gustSettleReachL()`, the one word the scene reads: it types no number.
// A LOOK ALONE: no rule reads it. If the lead says no, this file and its painter's lines are dropped.
//
// Written BEFORE the painter's settle (red first). The item is made by hand: no builder of the scene lists a
// gust yet. No picture is read.
//
// THE RED: Dec 5, 2026, 11:29 AM MT, the painter as the hang's rev left it: 4 failed, 5 passed of 9 (red: the
// reach is not named; a tick after the strike's last 0.059 of the hang's weight is left where 0.081 is asked;
// nothing hangs once the band has emptied, twice. Green as they must be: nothing beyond the reach, the half,
// a puff followed, the end, and the strike's sum, read at that run: 22,715 parts). With the two restated
// lines of gust-hang.test.ts and gust.test.ts ("nothing is left once the front is past the settle's reach"):
// 11:30 AM MT, 6 failed, 44 passed of 50 in the gust's four files. ONE EDIT AFTER THE RED, marked where it
// stands (the twenty parts are asked through the half of the whole settle).
//
// RESTATED Dec 5, 2026, 12:48 PM MT, WITH THE SETTLE'S SECOND CHILD (gust-rest.test.ts; the lead's ruling of
// 12:11 PM MT: "(1) the carried front goes on by a third of its last step ... (2) the bands own dashes rest
// where they stood at the strikes last tick and thin by the hangs own rule ... This bends my cut at the reach
// of 11:29 AM for the band alone; every other word of that ruling stands"). Five restatings, each marked
// where it stands: the carried fronts are a NAMED SHARE of the strike's step apart (they were the whole
// step); the reach is the card's reach and the hang's length (it was the band's depth more); "only dust that
// hangs is left once the band has emptied" asks no more that it is dust alone (the band's hearts and straws
// rest and thin, and "nothing is lifted anew" is held part for part in gust-rest.test.ts); "at most half" is
// asked of what HUNG at the strike's last tick (the band's own dashes are held to what they were then, in
// gust-rest.test.ts). The sum of the strike's own ticks is the same, to the figure.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { kitCardDurationS, kitCardNumber, settingNumber } from '../../../src/data/index';
import { GUST, landDust } from '../../../src/world/marks/numbers';
import { gust, gustSettleReachL, gustSettleStepOf } from '../../../src/world/marks/gust';
import { item, recorder, type Part } from './raster';
import { hanging } from './gust-read';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const DUST = landDust('LA1');

// The test's own: the length of a point in L, where the banner stands, a hair for sums of lengths.
const POINT_L = 1 / 80;
const AT = { x: 1.3, y: -0.7 };
const HAIR = 1e-6;
const TURN = Math.PI * 2;
/** How near its old bearing a followed part is looked for (a turn's share in radians). */
const FOLLOW_TURN = 0.05;
/** The fewest parts of dust that hang at a tick of the settle's first half, and the fewest followed. */
const HANG_LEAST = 20;
/** THE POP: at the tick after the strike's last so much of the hang's weight still hangs, at the least. */
const KEEP_LEAST = 0.6;
/** And from one tick to the next the hang never loses more than so much of what hung at the strike's last tick. */
const POP_MOST = 1 / 4;
/** A settle is short: so many ticks at the most, or it is an event of its own (half a second of the rules). */
const SETTLE_MOST_S = 0.5;

// The kit's, by the names the role reads them by.
const FROM = kitCardNumber('W2', 'Tell', 'from_L');
const TO = kitCardNumber('W2', 'Tell', 'to_L');
const DEEP = kitCardNumber('W2', 'Strike', 'deep_L');
const HZ = settingNumber('sim_step_hz');
/** The front's step a tick of the strike (src/sim/boss/warlord.ts: from `fromL` to `toL` over the strike). */
const TICK_L = (TO - FROM) / Math.max(1, Math.round(kitCardDurationS('W2', 'Strike') * HZ));

const strike = (front: number, more: Partial<WorldItem> = {}): WorldItem => item('warning', { look: GUST.look, form: 'live', ...AT, size: front, t: 1, ...more });
function paint(it2: WorldItem): Part[] {
  const rec = recorder(POINT_L, 0);
  gust(it2, rec.sink);
  return rec.parts;
}
const away = (p: Part): number => Math.hypot(p.x - AT.x, p.y - AT.y);
const reach = (p: Part): number => (p.shape === 'box' ? Math.hypot(p.sx, p.sy) / 2 : Math.max(p.sx, p.sy));
const bearing = (p: Part): number => (Math.atan2(p.y - AT.y, p.x - AT.x) + TURN) % TURN;
const isDust = (p: Part): boolean => p.colour === DUST.dust;
const behind = (p: Part, f: number): boolean => away(p) - reach(p) < f - DEEP - HAIR;
const inBand = (p: Part, f: number): boolean => !behind(p, f) && away(p) + reach(p) <= f + HAIR;
const fallen = (p: Part, f: number): number => f - DEEP - (away(p) - reach(p));
/** How much dust a set of parts is: each part's strength by its two half sizes. */
const weight = (parts: Iterable<Part>): number => { let s = 0; for (const p of parts) s += p.alpha * p.sx * p.sy; return s; };
/** The ring of gust.test.ts: the banner stands off its middle, so the gust goes past the wall on one side. */
const RING = { x2: AT.x - 2, y2: AT.y + 1, size2: 5 };

/** The settle's reach as the painter names it; the card's own end where it names none (so a test fails by what is drawn). */
const END = (): number => (typeof gustSettleReachL === 'function' ? gustSettleReachL() : null) ?? TO + DEEP;
/** RESTATED (the second child): the step a tick of the carried front: the named share of the strike's step (it was the whole step). */
const STEP_L = (): number => TICK_L * (typeof gustSettleStepOf === 'function' ? gustSettleStepOf() : 1);
/** The carried fronts: a tick's step each from the strike's last tick to past the settle's end. */
const carried = (): number[] => {
  const out: number[] = [];
  for (let k = 1; TO + (k - 1) * STEP_L() <= END() + STEP_L(); k++) out.push(TO + k * STEP_L());
  return out;
};
/** The carried fronts at which the band has emptied: its back is at the card's reach or past it. */
const emptied = (): number[] => carried().filter((f) => f >= TO + DEEP - HAIR);

describe('the settle\'s reach is the painter\'s one named word', () => {
  // RESTATED (the second child): it read "past the card's reach by its depth and the hang's own length at
  // the least" (a hanging puff was still carried outward as it fell behind); now everything rests, and the
  // last of it is nothing when the carried front has gone the hang's length. "Short" is counted in the
  // carried front's own ticks.
  it('it is named, lies past the card\'s reach by the hang\'s own length at the least, and is short', () => {
    expect(typeof gustSettleReachL).toBe('function');
    const end = gustSettleReachL();
    expect(end).not.toBeNull();
    expect(end!).toBeGreaterThanOrEqual(TO + GUST.hangL);
    expect((end! - TO) / STEP_L()).toBeLessThanOrEqual(SETTLE_MOST_S * HZ + HAIR);
  });
});

describe('THE POP (G3, H4): what hangs at the strike\'s last tick is not gone on the next', () => {
  it('a tick after the strike\'s last most of the hang still hangs; from tick to tick it never loses more than a quarter of what hung at the strike\'s last tick; so with a ring', () => {
    for (const more of [{}, RING]) {
      const last = weight(hanging(paint(strike(TO, more)), AT, TO, DEEP));
      expect(last).toBeGreaterThan(0);
      let was = last;
      for (const f of carried()) {
        const now = weight(hanging(paint(strike(f, more)), AT, f, DEEP));
        if (f === TO + TICK_L) expect(now, 'the tick after the strike\'s last').toBeGreaterThanOrEqual(KEEP_LEAST * last);
        expect(was - now, `carried front ${f.toFixed(2)}`).toBeLessThanOrEqual(POP_MOST * last + HAIR);
        was = now;
      }
    }
  });

  // EDITED AFTER THE RED (Dec 5, 2026, 11:34 AM MT, with the painter): as first written it asked the twenty
  // through the first half of the ticks AFTER the band's back is at the reach (the carried front at the
  // reach and its depth). The painter rests the dust where the gust is spent, so the band is empty two ticks
  // after the strike's last and the dust is gone some ten ticks after it (8 parts at the front 6.9, the
  // painter's first run): the half is now of the whole settle, from the strike's last tick to the named reach.
  it('dust still hangs when the strike is over: twenty parts or more a tick through the settle\'s first half, and some once the band has emptied', () => {
    const ticks = carried().filter((f) => f <= END() + HAIR);
    expect(ticks.length).toBeGreaterThan(2);
    for (const f of ticks.slice(0, Math.ceil(ticks.length / 2))) expect(paint(strike(f)).filter((p) => isDust(p) && behind(p, f)).length, `carried front ${f.toFixed(2)}`).toBeGreaterThanOrEqual(HANG_LEAST);
    expect(paint(strike(emptied()[0]!)).filter(isDust).length).toBeGreaterThanOrEqual(HANG_LEAST);
  });
});

describe('the settle\'s bounds', () => {
  it('nothing lies beyond the card\'s reach or ahead of the carried front; no part lies farther behind the band\'s back than the hang\'s 1.0 L; so with a ring', () => {
    let seen = 0;
    for (const more of [{}, RING]) {
      for (const f of carried()) {
        for (const p of paint(strike(f, more))) {
          seen++;
          expect(away(p) + reach(p), `carried front ${f.toFixed(2)}`).toBeLessThanOrEqual(Math.min(TO, f) + HAIR);
          expect(fallen(p, f), `carried front ${f.toFixed(2)}`).toBeLessThanOrEqual(GUST.hangL + HAIR);
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  // RESTATED (the second child): it read "only dust that hangs is left, no paler heart, no straw" and asked
  // each part's shape and tone. The band's own hearts and straws now rest and thin with its dust; that no
  // part is lifted anew is held part for part in gust-rest.test.ts ("no dash is born after the last tick").
  it('once the band has emptied every part lies behind the band\'s back, and the picture only thins', () => {
    let seen = 0;
    let was = Infinity;
    for (const f of emptied()) {
      const all = paint(strike(f));
      for (const p of all) {
        seen++;
        expect(behind(p, f), `carried front ${f.toFixed(2)}`).toBe(true);
      }
      const now = weight(all);
      expect(now, `carried front ${f.toFixed(2)}: more dust than a tick before`).toBeLessThanOrEqual(was + HAIR);
      was = now;
    }
    expect(seen).toBeGreaterThan(0);
  });

  // RESTATED (the second child): it asked every part of dust behind the carried band's back. The band's own
  // dashes rest there too now, held to what they were at the strike's last tick (gust-rest.test.ts); the
  // half is asked of what HUNG at that tick, told by its place (nothing moves after it).
  it('what hung at the strike\'s last tick is at most half as strong as the band\'s strongest at that tick; so with a ring', () => {
    let seen = 0;
    const place = (p: Part): string => `${p.x.toFixed(6)},${p.y.toFixed(6)},${p.sx.toFixed(6)},${p.sy.toFixed(6)}`;
    for (const more of [{}, RING]) {
      const last = paint(strike(TO, more));
      const band = last.filter((p) => isDust(p) && inBand(p, TO));
      expect(band.length).toBeGreaterThan(0);
      const most = Math.max(...band.map((p) => p.alpha));
      const hung = new Set([...hanging(last, AT, TO, DEEP)].map(place));
      expect(hung.size).toBeGreaterThan(0);
      for (const f of carried()) {
        for (const p of paint(strike(f, more))) {
          if (!isDust(p) || !hung.has(place(p))) continue;
          seen++;
          expect(p.alpha, `carried front ${f.toFixed(2)}: ${fallen(p, f).toFixed(3)} L behind`).toBeLessThanOrEqual(GUST.hangMost * most + HAIR);
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('a puff followed through the settle: a tick later it is never stronger, never nearer the banner, and has gone less far than the front', () => {
    let followed = 0;
    const ticks = [TO, ...carried()];
    for (let k = 0; k + 1 < ticks.length; k++) {
      const f = ticks[k]!, g = ticks[k + 1]!;
      const then = paint(strike(f)).filter(isDust), next = paint(strike(g)).filter(isDust);
      for (const p of then) {
        if (!behind(p, f)) continue;
        const turned = (o: Part): number => Math.abs(((bearing(o) - bearing(p) + TURN * 1.5) % TURN) - TURN / 2);
        const q = next.filter((o) => o.sx === p.sx && o.sy === p.sy && turned(o) < FOLLOW_TURN).sort((x, y) => turned(x) - turned(y))[0];
        if (!q) continue;
        followed++;
        expect(q.alpha, `carried front ${g.toFixed(2)}: stronger a tick later`).toBeLessThanOrEqual(p.alpha + HAIR);
        expect(away(q) - away(p), `carried front ${g.toFixed(2)}: carried outward or at rest`).toBeGreaterThanOrEqual(-HAIR);
        expect(away(q) - away(p), `carried front ${g.toFixed(2)}: slower than the front`).toBeLessThan(g - f);
      }
    }
    expect(followed).toBeGreaterThanOrEqual(HANG_LEAST);
  });

  it('it ends: nothing is drawn once the carried front is past the settle\'s reach', () => {
    const end = END();
    expect(paint(strike(end + HAIR))).toEqual([]);
    expect(paint(strike(end + TICK_L))).toEqual([]);
    expect(paint(strike(end + TICK_L, RING))).toEqual([]);
  });
});

describe('no paint of the strike moves', () => {
  // A sum of every part laid at fronts within the card's reach, written down BEFORE the painter's settle and
  // the same after it. The test's own figure, of no use to the game: a retune of the gust restates it, and
  // says so.
  const STRIKE_SUM = '22715 parts, 508653d6';
  it('the parts laid at every front of the strike, a tick apart, on the open floor and in a ring, are those of the hang\'s rev (5c004678)', () => {
    let h = 0x811c9dc5;
    let parts = 0;
    for (const more of [{}, RING]) {
      for (let f = FROM; f <= TO + HAIR; f += TICK_L) {
        for (const p of paint(strike(f, more))) {
          parts++;
          const s = `${p.shape},${p.x.toFixed(5)},${p.y.toFixed(5)},${p.sx.toFixed(5)},${p.sy.toFixed(5)},${p.rot.toFixed(5)},${p.colour},${p.alpha.toFixed(5)};`;
          for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
        }
      }
    }
    expect(`${parts} parts, ${h.toString(16)}`).toBe(STRIKE_SUM);
  });
});
