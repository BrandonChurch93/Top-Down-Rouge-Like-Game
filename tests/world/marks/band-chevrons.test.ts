// TWO CHEVRONS AT THE FRONT OF WAY B'S BAND (the lead's row of Dec 5, 2026, 8:05 PM MT: "the Siege-Breaker
// Ogres charge lane. The plan (game-plan/ENEMIES-bosses.md l.260) asks the lighter fill sweeping from his feet
// to the far end in 1.1 s WITH two chevrons running along it; today it is way Bs band alone ... Show the band
// as built beside the band with two chevrons at its front"; l.260: "Charge lane (FX6-2, FX6-3), as wide as the
// body, 1.6 L, and 8 L long or to the ring wall if that is nearer").
//
// THE LAW ASKED of chevrons.ts, `bandChevrons` (a child no word of the painter asks: the sheet's dev lay alone
// calls it; in a lane's own frame, `a` along its way from the card's first end):
//   1. A chevron of it is way A's sharp filled chevron (chevron-sharp.test.ts), part for part, moved along
//      the lane: the fills, then the surrounds, then the pale lines (GAME-PLAN-settings.md l.137).
//   2. The lead one's surround's point TOUCHES the back of the head's line: the band's head stands at `head`
//      (the leading side of its pale line, paint.ts, laneFront), its pale line reaches a pale line's breadth
//      behind that and its surround one surround more; there the point stands, and never beyond where way
//      A's lead one stands at release.
//   3. The second stands behind the lead as near as their surrounds let (numbers.ts, PICK 65): its
//      surround's point on the back of the lead one's surround, on the middle line.
//   4. A chevron is laid only where it stands whole inside the two edge lines at the attacker's end (where
//      way A's first stands at the tell's first frame): with the head nearer, the second is left out, then
//      both. It says how many it laid.
// The lane's sizes are the data's, by name. Written BEFORE the painter (red first). No picture is read.
// THE RED (Dec 5, 2026, 9:58 PM MT, on a2efc515 with no `bandChevrons`): 6 failed of 6.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { paintNumbers, widths, type Lay } from '../../../src/world/marks/index';
import * as chevrons from '../../../src/world/marks/chevrons';
import { CHEVRON } from '../../../src/world/marks/numbers';
import { cardOf } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import type { Part } from './raster';
import { EPS, POINT_L, cornersOf, inside, rowOf, type Rect } from './chevron-read';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

type Lane = Extract<Card, { kind: 'lane' }>;
type Band = (card: Lane, head: number, dark: Lay, pale: Lay, outsetL: number, w: { dark: number; pale: number; surround: number }, fill?: Lay) => number;
const bandChevrons = (chevrons as unknown as { bandChevrons?: Band }).bandChevrons;

const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const o = n.outsetL;
/** The Breaker's lane (ENEMIES-bosses.md l.260), by the names the fight reads it by (src/sim/boss/kit.ts, index.ts runLane), aslant. */
const HALF_WIDE = settingNumber('enemy_boss_hurt_radius_L');
const LONG = settingNumber('breaker.charge.length_L');
const BREAKER: Rect = { x: 1.5, y: -0.5, half: LONG / 2, w: HALF_WIDE, way: 0.35 };
const card = cardOf(rowOf(BREAKER, { mark: 'lane' } as Partial<WorldItem>)) as Lane;

/** Along the lane from the card's first end, and across it. */
const ux = Math.cos(BREAKER.way);
const uy = Math.sin(BREAKER.way);
const along = (x: number, y: number): number => (x - card.x) * ux + (y - card.y) * uy;

/** Three layers that keep what is laid on them. */
function layers(): { fill: Part[]; dark: Part[]; pale: Part[]; lays: [Lay, Lay, Lay] } {
  const keep = (list: Part[], colour: number): Lay => (shape, x, y, sx, sy, rot, p0, p1) => { list.push({ shape, x, y, sx, sy, rot, colour, alpha: 1, p0: p0 ?? 0, p1: p1 ?? 0 }); };
  const fill: Part[] = [];
  const dark: Part[] = [];
  const pale: Part[] = [];
  return { fill, dark, pale, lays: [keep(dark, 1), keep(pale, 2), keep(fill, 3)] };
}

/** Way A's one sharp filled chevron: a train at the tell's first frame is its lead one alone, whole at the attacker's end. */
function wayA(p: number): ReturnType<typeof layers> {
  const l = layers();
  const ok = chevrons.laneChevrons(card, p, l.lays[0], l.lays[1], o, w, { train: true, filled: true, groups: 'lead' }, l.lays[2]);
  if (!ok) throw new Error('way A lays no chevron on the Breaker\'s lane');
  return l;
}
/** The foremost place of a list of straight-sided parts along the lane. */
const tipOf = (parts: readonly Part[]): number => Math.max(...parts.flatMap((p) => cornersOf(p).map((c) => along(c.x, c.y))));

const first = wayA(0);
/** How many parts one chevron is, a layer. */
const EACH = { fill: first.fill.length, dark: first.dark.length, pale: first.pale.length };
/** Way A's first surround's point, and its lead surround's point at release. */
const TIP_FIRST = tipOf(first.dark);
const TIP_LAST = tipOf(wayA(1).dark.slice(0, EACH.dark));
/** The law's own lengths: half a chevron's breadth, an arm along the lane, the surround's point ahead of the pale one. */
const SIN = Math.sin(Math.atan2(1, CHEVRON.back + CHEVRON.tip));
const A = Math.min(CHEVRON.fillBroadOf * (HALF_WIDE + o), HALF_WIDE + o - w.dark - w.pale - w.surround);
const T = (CHEVRON.fillLineOf * A * 2) / SIN;
const NOSE = w.surround / SIN;
const GAP = T + NOSE * 2;
/** Where the lead surround's point stands with the band's head at `head`. */
const leadTip = (head: number): number => Math.min(TIP_LAST, head - w.pale - w.surround);
/** How many stand whole with the head there. */
const wholeAt = (head: number): number => [0, 1].filter((j) => leadTip(head) - GAP * j >= TIP_FIRST - EPS).length;

function band(head: number): { count: number } & ReturnType<typeof layers> {
  if (!bandChevrons) throw new Error('chevrons.ts has no bandChevrons');
  const l = layers();
  return { count: bandChevrons(card, head, l.lays[0], l.lays[1], o, w, l.lays[2]), ...l };
}

/** The same part moved so far along the lane. */
const moved = (p: Part, by: number): Part => ({ ...p, x: p.x + ux * by, y: p.y + uy * by });
const near = (a: Part, b: Part): boolean => a.shape === b.shape && Math.abs(a.x - b.x) < EPS && Math.abs(a.y - b.y) < EPS && Math.abs(a.sx - b.sx) < EPS && Math.abs(a.sy - b.sy) < EPS && Math.abs(a.rot - b.rot) < EPS;

/** The band's head at shares of its travel from the lane's back flat end to its far one (the test's own places). */
const HEADS = [0.25, 0.4, 0.5, 0.75, 0.9, 1].map((p) => -HALF_WIDE - o + p * (LONG - HALF_WIDE * 2 + (HALF_WIDE + o) * 2));

describe('two chevrons at the front of way B\'s band (the Breaker\'s lane)', () => {
  it('the lane holds way A\'s chevron, and the law\'s lengths are real', () => {
    expect(bandChevrons, 'chevrons.ts names bandChevrons').toBeTypeOf('function');
    expect(EACH.fill).toBeGreaterThan(0);
    expect(EACH.dark).toBeGreaterThan(0);
    expect(EACH.pale).toBeGreaterThan(0);
    expect(TIP_LAST).toBeGreaterThan(TIP_FIRST + GAP);
    expect(HEADS.map(wholeAt)).toContain(2);
  });

  it('1: each is way A\'s sharp chevron moved along the lane: the fills, the surrounds, the pale lines', () => {
    for (const head of HEADS) {
      const got = band(head);
      const count = wholeAt(head);
      expect(got.count, `head ${head}`).toBe(count);
      for (const layer of ['fill', 'dark', 'pale'] as const) {
        expect(got[layer].length, `head ${head} ${layer}`).toBe(EACH[layer] * count);
        for (let j = 0; j < count; j++) {
          const by = leadTip(head) - GAP * j - TIP_FIRST;
          for (let k = 0; k < EACH[layer]; k++) expect(near(got[layer][j * EACH[layer] + k]!, moved(first[layer][k]!, by)), `head ${head} ${layer} chevron ${j} part ${k}`).toBe(true);
        }
      }
    }
  });

  it('2: the lead one\'s surround\'s point touches the back of the head\'s line, and never stands beyond way A\'s at release', () => {
    for (const head of HEADS) {
      const got = band(head);
      if (got.count === 0) continue;
      const tip = tipOf(got.dark.slice(0, EACH.dark));
      expect(tip, `head ${head}`).toBeLessThanOrEqual(head - w.pale - w.surround + EPS);
      expect(tip, `head ${head}`).toBeLessThanOrEqual(TIP_LAST + EPS);
      expect(Math.abs(tip - leadTip(head)), `head ${head}`).toBeLessThan(EPS);
    }
    // Mid-lane it touches: the point is on the line's back, not behind it.
    const mid = band(HEADS[2]!);
    expect(Math.abs(tipOf(mid.dark.slice(0, EACH.dark)) - (HEADS[2]! - w.pale - w.surround))).toBeLessThan(EPS);
  });

  it('3: the second stands as near behind the lead as their surrounds let', () => {
    const got = band(HEADS[3]!);
    expect(got.count).toBe(2);
    const lead = tipOf(got.dark.slice(0, EACH.dark));
    const second = tipOf(got.dark.slice(EACH.dark));
    expect(Math.abs(lead - second - GAP)).toBeLessThan(EPS);
  });

  it('4: a chevron is laid only where it stands whole inside the two edge lines at the attacker\'s end', () => {
    // Every part of every chevron inside the lines, at every head.
    const g = o - w.dark - w.pale;
    for (const head of HEADS) {
      const got = band(head);
      for (const p of [...got.fill, ...got.dark, ...got.pale]) for (const c of cornersOf(p)) expect(inside(BREAKER, g, c.x, c.y), `head ${head}`).toBeGreaterThan(-EPS);
    }
    // The head so near the attacker's end that the lead alone stands whole, then none.
    const one = TIP_FIRST + w.pale + w.surround + GAP / 2;
    expect(wholeAt(one)).toBe(1);
    const lone = band(one);
    expect(lone.count).toBe(1);
    expect(lone.dark.length).toBe(EACH.dark);
    const none = band(TIP_FIRST + w.pale + w.surround - GAP / 2);
    expect(none.count).toBe(0);
    expect(none.fill.length + none.dark.length + none.pale.length).toBe(0);
  });

  it('it never throws and lays nothing on a lane that cannot hold it or with a head that is no number', () => {
    const thin = { ...card, r: -1 } as Lane;
    for (const [c, head] of [[thin, 1], [card, Number.NaN], [card, -Infinity]] as const) {
      if (!bandChevrons) throw new Error('chevrons.ts has no bandChevrons');
      const l = layers();
      expect(bandChevrons(c, head, l.lays[0], l.lays[1], o, w, l.lays[2])).toBe(0);
      expect(l.fill.length + l.dark.length + l.pale.length).toBe(0);
    }
    const all = band(Infinity);
    expect(all.count).toBe(2);
    expect(Math.abs(tipOf(all.dark.slice(0, EACH.dark)) - TIP_LAST)).toBeLessThan(EPS);
  });
});
