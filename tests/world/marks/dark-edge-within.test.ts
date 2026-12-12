// THE DARK EDGE WITHIN A LOZENGE AND A FANG OF A CUE (MARKS, Dec 12, 2026; the keeper's rows O2686, O2699:
// the changed copies of src/world/marks/paint.ts, cueLozenge and cueFang, that stood every test reaching them).
// Laws only, the file's own words (paint.ts): a lozenge is "the graphite one, and the inner one a dark edge
// within it on every side"; a fang "the graphite one, and the inner one a dark edge within it on each of its
// three sides (none where the tooth is too small to hold it)"; numbers.ts, SPARK and AURA_SUN: a lozenge is
// "`broad` of the cue's line across at its middle"; and a harmless cue is not grown (GAME-PLAN-settings.md
// l.138): no line lies outside its footprint. tests/world/marks/aura-words.test.ts asks that the pale lies
// in the dark; HERE how far within, on every side. The circles are the test's own, each large enough for the
// cue's whole line; they reach no picture of the game. The sink says no device pixel, so the two triangles of
// a lozenge meet base to base with no lap. No picture is read and no look is judged (the GUARD).
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { AURA, AURA_SUN, CUE, NEUTRAL, SPARK, paintNumbers } from '../../../src/world/marks/numbers';
import { NEUTRAL_LOOK, warning, widths } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const POINT = 1 / 96;
// The cue's dark edge and its whole line at this picture (paint.ts, widths; numbers.ts, CUE).
const DARK = widths(paintNumbers(), POINT, false).dark;
const WIDE = DARK * CUE.widthInDarks;
// The test's own: the circles' middle, their radii, how many dark edges long the short rays are, how far past the rim the far clear radius lies.
const AT = { x: 1, y: -1 } as const;
const SPARK_R = 4;
const SUN_R = 3;
const HOWL_R = 3.2;
const HOWL_SMALL_R = 1.2;
const SHORT_IN_DARKS = 2.2;
const PAST_RIM = 1.2;
const MOMENTS: readonly Partial<WorldItem>[] = [{ t: 0 }, { t: 0.5 }, { t: 1 }, { form: 'live', t: 1, liveAt: 3 }];

const of = (word: string, size: number, over: Partial<WorldItem> = {}): WorldItem => item('warning', { look: NEUTRAL_LOOK, form: 'tell', t: 0.4, shape: 'circle', ...AT, size, mark: word, ...over });
const paint = (it0: WorldItem): Part[] => {
  const rec = recorder(POINT, 0);
  warning(it0, rec.sink);
  return rec.parts;
};
const tris = (parts: readonly Part[], graphite: boolean): Part[] => parts.filter((p) => p.shape === 'tri' && (p.colour === NEUTRAL.outer) === graphite);

type At = readonly [number, number];
/** The corners of a laid part: a triangle's point and the two ends of its base, a box's four. */
function corners(p: Part): At[] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const at = (u: number, v: number): At => [p.x + u * p.sx * c - v * p.sy * s, p.y + u * p.sx * s + v * p.sy * c];
  if (p.shape === 'tri') return [at(0.5, 0), at(-0.5, 0.5), at(-0.5, -0.5)];
  if (p.shape === 'box') return [at(0.5, 0.5), at(0.5, -0.5), at(-0.5, -0.5), at(-0.5, 0.5)];
  throw new Error(`the test reads no corners of "${p.shape}"`);
}
/** How far within each side of a shape of straight sides a place lies (under 0: beyond that side's line), the least first. */
function within(shape: readonly At[], [x, y]: At): number[] {
  const sides = shape.map((a, i) => [a, shape[(i + 1) % shape.length]!] as const);
  let twice = 0;
  for (const [[ax, ay], [bx, by]] of sides) twice += ax * by - bx * ay;
  const turn = twice > 0 ? 1 : -1;
  return sides.map(([[ax, ay], [bx, by]]) => (turn * ((bx - ax) * (y - ay) - (by - ay) * (x - ax))) / Math.hypot(bx - ax, by - ay)).sort((a, b) => a - b);
}
/** A lozenge of two graphite triangles base to base: its four corners (the two points, the two ends across at its middle), its middle, how broad it is there. */
function lozenge(out: Part, back: Part): { shape: At[]; middle: At; across: number } {
  const a = corners(out)[0]!;
  const b = corners(back)[0]!;
  const middle: At = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const half = (Math.abs(out.sy) / 2) * (Math.hypot(a[0] - b[0], a[1] - b[1]) / 2 / Math.abs(out.sx));
  const nx = -Math.sin(out.rot);
  const ny = Math.cos(out.rot);
  return { shape: [a, [middle[0] + nx * half, middle[1] + ny * half], b, [middle[0] - nx * half, middle[1] - ny * half]], middle, across: half * 2 };
}
/** The lozenges of a picture: its graphite triangles two by two, as they are laid. */
function lozenges(parts: readonly Part[]): { shape: At[]; middle: At; across: number }[] {
  const dark = tris(parts, true);
  expect(dark.length % 2).toBe(0);
  const out: { shape: At[]; middle: At; across: number }[] = [];
  for (let i = 0; i + 1 < dark.length; i += 2) out.push(lozenge(dark[i]!, dark[i + 1]!));
  return out;
}
/** THE LAW: every pale triangle lies in one of the graphite shapes, each of its corners a dark edge within the two sides nearest it. */
function edged(shapes: readonly (readonly At[])[], pale: readonly Part[], say: string): void {
  for (const p of pale) {
    const home = shapes.find((s) => within(s, [p.x, p.y])[0]! > 0);
    expect(home, `${say}: a pale triangle whose middle lies in no graphite shape`).toBeDefined();
    if (!home) continue;
    for (const c of corners(p)) {
      const [least, next] = within(home, c);
      expect(least, say).toBeCloseTo(DARK, 9);
      expect(next, say).toBeCloseTo(DARK, 9);
    }
  }
}

describe('the dark edge within a lozenge and a fang of a cue', () => {
  it('spark and aura.sun: each lozenge is `broad` of the cue\'s line across at its middle, and its pale one lies a dark edge within it on every side', () => {
    for (const [word, size, rays, broad] of [['spark', SPARK_R, SPARK.rays, SPARK.broad], ['aura.sun', SUN_R, AURA_SUN.rays, AURA_SUN.broad]] as const) {
      for (const m of MOMENTS) {
        const say = `${word} at ${JSON.stringify(m)}`;
        const parts = paint(of(word, size, m));
        const all = lozenges(parts);
        const pale = tris(parts, false);
        expect(all.length, say).toBe(rays);
        expect(pale.length, say).toBe(rays * 2);
        for (const l of all) expect(l.across, say).toBeCloseTo(WIDE * broad, 9);
        edged(all.map((l) => l.shape), pale, say);
      }
    }
  });

  it('aura.sun, its rays too short to hold a dark edge within: the graphite alone', () => {
    // The clear radius told leaves every ray this many dark edges long (the test's own; no aura of the game).
    for (const m of MOMENTS) {
      const say = `aura.sun at ${JSON.stringify(m)}`;
      const parts = paint(of('aura.sun', SUN_R, { ...m, size2: SUN_R - DARK * SHORT_IN_DARKS }));
      const all = lozenges(parts);
      expect(all.length, say).toBe(AURA_SUN.rays);
      // No place in such a lozenge is a dark edge within every side: its very middle is not.
      for (const l of all) expect(within(l.shape, l.middle)[0], say).toBeLessThan(DARK);
      const pale = tris(parts, false);
      edged(all.map((l) => l.shape), pale, say);
      expect(pale.length, say).toBe(0);
    }
  });

  it('aura.howl: the pale tooth lies a dark edge within its fang on each of its three sides; none where the tooth is too small to hold it', () => {
    for (const size of [HOWL_R, HOWL_SMALL_R]) {
      for (const m of MOMENTS) {
        const say = `a howl of ${size} L at ${JSON.stringify(m)}`;
        const parts = paint(of('aura.howl', size, m));
        const fangs = tris(parts, true).map(corners);
        const pale = tris(parts, false);
        expect(fangs.length, say).toBe(AURA.segments);
        edged(fangs, pale, say);
        for (const f of fangs) {
          // Too small to hold it: the circle that touches its three sides is no larger than the dark edge.
          let twice = 0;
          let round = 0;
          f.forEach(([ax, ay], i) => {
            const [bx, by] = f[(i + 1) % f.length]!;
            twice += ax * by - bx * ay;
            round += Math.hypot(bx - ax, by - ay);
          });
          const touches = Math.abs(twice) / round;
          const held = pale.filter((p) => within(f, [p.x, p.y])[0]! > 0).length;
          expect(held, `${say}: a tooth whose inner circle is ${touches.toFixed(4)} L`).toBe(touches > DARK ? 1 : 0);
        }
      }
    }
  });

  it('aura.howl whose clear radius lies past its rim: it is laid, and nothing of it outside its footprint', () => {
    // Not grown (GAME-PLAN-settings.md l.138): a chord's corners stand off the rim by less than a hair of the line (as aura-words.test.ts).
    const hair = WIDE / 4;
    for (const m of MOMENTS) {
      const say = `aura.howl at ${JSON.stringify(m)}`;
      const parts = paint(of('aura.howl', HOWL_R, { ...m, size2: HOWL_R * PAST_RIM }));
      expect(parts.length, say).toBeGreaterThan(0);
      for (const p of parts) for (const [x, y] of corners(p)) expect(Math.hypot(x - AT.x, y - AT.y), say).toBeLessThanOrEqual(HOWL_R + hair);
    }
  });
});
