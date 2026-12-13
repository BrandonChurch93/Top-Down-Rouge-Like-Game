// THE BAND OF A BOSS'S RING, PIECE BY PIECE (the keeper's row O2686, the sweep judged by groups: paint.ts,
// the group of l.2236 to l.2268, `arena`).
//
// marks.test.ts holds of it that it lies outside the wall, is faint in the warning and wears no danger
// colour, read at three places a way and by its greatest strength; arena-gates.test.ts holds its gaps. NOT
// HELD before this file: which of its pieces lies where. The slow pass (ride B part 3, Dec 12, 2026, on
// af567f9c) left 39 changed copies of the painter standing, among them one that lays no pale edge at all.
//
// THE LAW ASKED (paint.ts, arena: "A band of the plan's width outside the wall, a solid thing and no tell:
// its dark and pale edges lie on the material alone and nothing is filled inside the ring. In the boss's
// warning it is faint, at the plan's share of its strength ...; locked, it grows to its whole strength as
// the wall rises (`t`); when the boss is dead it fades (`t`)"; numbers.ts, ARENA_TICKS):
//   - across the band, at every way asked: a dark line at each of its two faces, the dark's breadth; a pale
//     line inside each, the pale's breadth; the material between the two pale lines and nowhere else;
//     nothing inside the wall's face and nothing beyond the band;
//   - the ticks: 18 in the warning (a step of 20 degrees) and 30 once locked or dead (12 degrees), the
//     first at 3 o'clock, evenly round, no two on one way; each along its own radius, from `fromL` to `toL`
//     outside the wall's face, two thirds of the dark broad;
//   - the strength, of EVERY piece: the plan's share in the warning whatever `t` says, and in a fight whose
//     wall is not yet set; locked, from that share to the whole evenly with `t`; dead, the whole less `t`;
//     a `t` under 0 is 0 and one over 1 is 1; a dead ring at its end lays nothing;
//   - the material's colour: the warning's until the wall is set, the band's own once locked or dead;
//   - a ring of no size lays nothing; a small ring is laid.
// No picture is read. The ring's place and size are the test's own.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { ARENA_TICKS, NEUTRAL, paintNumbers } from '../../../src/world/marks/numbers';
import { arena, widths } from '../../../src/world/marks/paint';
import { inPart, item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, the ring, the bit of a wall that is set, the ways asked. */
const POINT_L = 1 / 96;
const AT = { x: 2.3, y: -1.1 } as const;
const R = 6;
/** The contract's bit of a locked arena ring (src/contracts/world.ts, WorldFlags, `set`: 128; paint.ts, FLAG_SET). */
const SET = 128;
const WAYS = 97;
const TURN = Math.PI * 2;
const RAD = Math.PI / 180;

const n = paintNumbers();
const w = widths(n, POINT_L, false);
const BAND = n.arenaBandL;
const SHARE = n.arenaWarningShare;
const OUTER = R + BAND;

/** The states of a ring: its name, its fields, the strength asked of it, whether its wall is set or it is dead. */
interface State { readonly name: string; readonly more: Partial<WorldItem>; readonly strength: number; readonly whole: boolean }
const STATES: readonly State[] = [
  { name: 'the warning', more: { form: 'warning', flags: 0, t: 0 }, strength: SHARE, whole: false },
  { name: 'the warning, whatever its share says', more: { form: 'warning', flags: 0, t: 0.6 }, strength: SHARE, whole: false },
  { name: 'a fight whose wall is not set, whatever its share says', more: { form: 'fight', flags: 0, t: 1 }, strength: SHARE, whole: false },
  { name: 'a fight whose wall is not set, with another bit', more: { form: 'fight', flags: 1, t: 1 }, strength: SHARE, whole: false },
  { name: 'locked, the wall at the ground', more: { form: 'fight', flags: SET, t: 0 }, strength: SHARE, whole: true },
  { name: 'locked, the wall a quarter up', more: { form: 'fight', flags: SET, t: 0.25 }, strength: SHARE + (1 - SHARE) * 0.25, whole: true },
  { name: 'locked, the wall up', more: { form: 'fight', flags: SET, t: 1 }, strength: 1, whole: true },
  { name: 'locked with another bit beside', more: { form: 'fight', flags: SET | 4, t: 0.5 }, strength: SHARE + (1 - SHARE) * 0.5, whole: true },
  { name: 'locked, a share under 0', more: { form: 'fight', flags: SET, t: -0.5 }, strength: SHARE, whole: true },
  { name: 'locked, a share over 1', more: { form: 'fight', flags: SET, t: 1.7 }, strength: 1, whole: true },
  { name: 'dead, at its first', more: { form: 'dead', flags: SET, t: 0 }, strength: 1, whole: true },
  { name: 'dead, a quarter gone', more: { form: 'dead', flags: SET, t: 0.25 }, strength: 0.75, whole: true },
  { name: 'dead with no bit, a quarter gone', more: { form: 'dead', flags: 0, t: 0.25 }, strength: 0.75, whole: true },
  { name: 'dead, a share under 0', more: { form: 'dead', flags: SET, t: -0.5 }, strength: 1, whole: true },
];

function laid(more: Partial<WorldItem>, size = R): Part[] {
  const rec = recorder(POINT_L, 0);
  arena(item('arena', { ...AT, size, ...more }), rec.sink);
  return rec.parts;
}

/** The ticks of a ring: its boxes. The lines and the material are rings. */
const ticksOf = (parts: readonly Part[]): Part[] => parts.filter((p) => p.shape === 'box');
const ringsOf = (parts: readonly Part[], colours: readonly number[]): Part[] => parts.filter((p) => p.shape !== 'box' && colours.includes(p.colour));
/** How many of some pieces lie over the place at the length `r` from the ring's middle on the way `a`. */
const over = (parts: readonly Part[], r: number, a: number): number => parts.filter((p) => inPart(p, AT.x + Math.cos(a) * r, AT.y + Math.sin(a) * r)).length;

describe('the band of a boss\'s ring, piece by piece (paint.ts, arena)', () => {
  it('the test\'s own ground: the band holds its two pairs of lines with material between, the ticks have a length, and the dark and the pale are two colours', () => {
    expect(BAND - 2 * (w.dark + w.pale)).toBeGreaterThan(0.1);
    expect(Math.min(ARENA_TICKS.toL, BAND - w.dark - w.pale) - Math.max(ARENA_TICKS.fromL, w.dark + w.pale)).toBeGreaterThan(0.05);
    expect(NEUTRAL.outer).not.toBe(NEUTRAL.inner);
    expect(NEUTRAL.band).not.toBe(NEUTRAL.bandWarning);
    expect(SHARE).toBeGreaterThan(0);
    expect(SHARE).toBeLessThan(1);
  });

  it.each(STATES)('$name: across the band a dark line at each face, a pale line inside each, the material between them alone, nothing inside the wall and nothing beyond the band', ({ more }) => {
    const parts = laid(more);
    const dark = ringsOf(parts, [NEUTRAL.outer]);
    const pale = ringsOf(parts, [NEUTRAL.inner]);
    const stuff = ringsOf(parts, [NEUTRAL.band, NEUTRAL.bandWarning]);
    expect(dark.length + pale.length + stuff.length + ticksOf(parts).length).toBe(parts.length);
    // The five strips across the band, from the wall's face outward, each with the pieces it must lie under.
    const strips: readonly (readonly [string, number, number, readonly [number, number, number]])[] = [
      ['the dark at the wall', R, R + w.dark, [1, 0, 0]],
      ['the pale at the wall', R + w.dark, R + w.dark + w.pale, [0, 1, 0]],
      ['the material', R + w.dark + w.pale, OUTER - w.dark - w.pale, [0, 0, 1]],
      ['the pale at the rim', OUTER - w.dark - w.pale, OUTER - w.dark, [0, 1, 0]],
      ['the dark at the rim', OUTER - w.dark, OUTER, [1, 0, 0]],
    ];
    for (let k = 0; k < WAYS; k++) {
      const a = ((k + 0.31) / WAYS) * TURN;
      for (const [name, from, to, want] of strips) {
        for (const part of [0.3, 0.5, 0.7]) {
          const r = from + (to - from) * part;
          expect([over(dark, r, a), over(pale, r, a), over(stuff, r, a)], `${name}, way ${k}, ${part}`).toEqual(want);
        }
      }
      for (const r of [R - 0.01, R - w.dark, R / 2, OUTER + 0.01, OUTER + w.dark, OUTER + BAND]) expect(over(parts, r, a), `outside the band at ${r}, way ${k}`).toBe(0);
    }
    expect(over(parts, 0, 0)).toBe(0);
  });

  it.each(STATES)('$name: its ticks stand evenly round from 3 o\'clock, each along its own radius, from the said length outside the wall\'s face to the said length, two thirds of the dark broad', ({ more, whole }) => {
    const ticks = ticksOf(laid(more));
    const step = (whole ? ARENA_TICKS.stepDeg : ARENA_TICKS.stepDegWarning) * RAD;
    expect(ticks).toHaveLength(whole ? 30 : 18);
    expect(ticks).toHaveLength(Math.round(TURN / step));
    const from = Math.max(ARENA_TICKS.fromL, w.dark + w.pale);
    const to = Math.min(ARENA_TICKS.toL, BAND - w.dark - w.pale);
    ticks.forEach((p, i) => {
      const a = i * step;
      expect(p.colour, `tick ${i}`).toBe(NEUTRAL.inner);
      expect(p.x, `tick ${i}: x`).toBeCloseTo(AT.x + Math.cos(a) * (R + (from + to) / 2), 9);
      expect(p.y, `tick ${i}: y`).toBeCloseTo(AT.y + Math.sin(a) * (R + (from + to) / 2), 9);
      expect(p.sx, `tick ${i}: its length`).toBeCloseTo(to - from, 9);
      expect(p.sy, `tick ${i}: its breadth`).toBeCloseTo((w.dark * 2) / 3, 9);
      expect(p.rot, `tick ${i}: its way`).toBeCloseTo(a, 9);
    });
    expect(ARENA_TICKS.widthInDarks).toBeCloseTo(2 / 3, 12);
    expect(ARENA_TICKS.stepDegWarning).toBe(20);
    expect(ARENA_TICKS.stepDeg).toBe(12);
  });

  it.each(STATES)('$name: every piece at the strength asked, and the material in the colour of its state', ({ more, strength, whole }) => {
    const parts = laid(more);
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) expect(p.alpha).toBeCloseTo(strength, 10);
    const stuff = ringsOf(parts, [NEUTRAL.band, NEUTRAL.bandWarning]);
    expect(stuff).toHaveLength(1);
    expect(stuff[0]!.colour).toBe(whole ? NEUTRAL.band : NEUTRAL.bandWarning);
  });

  it('a dead ring at its end, and past it, lays nothing', () => {
    for (const t of [1, 1.7, Number.POSITIVE_INFINITY]) for (const flags of [0, SET]) expect(laid({ form: 'dead', flags, t }), `${t} ${flags}`).toEqual([]);
  });

  it('a ring of no size lays nothing; a small ring is laid as a great one is, piece for piece in number', () => {
    for (const size of [0, -3, Number.NaN]) for (const { more } of STATES) expect(laid(more, size), `${size}`).toEqual([]);
    for (const size of [0.5, 1, 2.5]) for (const { more } of STATES) expect(laid(more, size), `${size}`).toHaveLength(laid(more).length);
  });
});
