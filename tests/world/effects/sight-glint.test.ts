// THE SIGHT'S GLINT LEAVES THE HEAD OF THE NOCKED QUARREL IN VIEW (the knight painter's finding of Dec 11, 2026,
// 5:56 AM MT, on the Brigand Crossbowman in the game: "THE WHITE STAR LIES OVER THE CRIMSON HEAD OF HIS QUARREL (the
// body's danger cue) ... so the red is not seen while he aims, and white on a field of white hit flashes the star reads
// as a hit's spark as much as a glint. ... the size and colour of the star are yours, where it is laid the bodies'
// builder's"). The plan: game-plan/ENEMIES-behaviours.md l.246, "W3 holds the straight aiming silhouette, sight glint
// at the origin"; game-plan/ENEMIES-rosters.md l.67 to l.69, "nocked with a bright magenta-crimson quarrel", first met
// in Level 2.
// What is held, on the shapes the glint lays (src/world/effects/shots.ts, sightGlint), a step at a time: none of its
// paint, light or dark, lies within the head's own reach of the sight (the head from its middle to its tip, as the
// part's painter measured both on the key: assets-src/body-la1-brigand-crossbowman/release.json, never typed); it
// stands straight up the picture from the sight; it is still a glint that reaches as far as his shot's disk; it opens
// and then stands; every light shape has its dark one under it.
// The outlines of the two shapes are the scene's (src/scenes/level/shapes.ts, BUILD: `diamond`, `disc`), written
// again here because that file draws with the card; no number of the game is typed.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { behaviourAttackNumber } from '../../../src/data/index';
import { edgeAndShadow } from '../../../src/world/bodies/plan';
import { GLINT, sightGlint } from '../../../src/world/effects/shots';

interface Release { sight_key: string; sight_forward_L: number; sight_up_L: number; tip_forward_L: number; tip_up_L: number; keys: Record<string, { tip?: { forward_L: number; up_L: number }; head?: { forward_L: number; up_L: number } }> }
const RELEASE = JSON.parse(readFileSync('assets-src/body-la1-brigand-crossbowman/release.json', 'utf8')) as Release;
/** The head of the nocked quarrel from its middle (the sight) to its tip, in L at his keys' own size. */
const HEAD = Math.hypot(RELEASE.tip_forward_L - RELEASE.sight_forward_L, RELEASE.tip_up_L - RELEASE.sight_up_L);
/** The radius of the disk of his shot, by the card the bodies' painter sizes the glint by (src/world/bodies/sight.ts). */
const R = behaviourAttackNumber('Single Bolt, Skirmisher', 'shotDiameter_L') / 2;

type Shape = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
function laid(share: number, r: number, x = 0, y = 0): Shape[] {
  const out: Shape[] = [];
  const sink = { now: 0, add: (shape: string, px: number, py: number, sx: number, sy: number, rot: number, colour: number, alpha: number) => { out.push({ shape, x: px, y: py, sx, sy, rot, colour, alpha }); }, picture: () => { throw new Error('the glint lays shapes alone'); } };
  sightGlint(sink as unknown as WorldSink, x, y, share, r);
  return out;
}

/** The scene's outlines, each about its own middle at the scale one (shapes.ts): the diamond's four corners, the disc as its twenty-four. */
const ROUND = 24;
const OUTLINE: Record<string, readonly (readonly [number, number])[]> = {
  diamond: [[0, -1 / 2], [0.36, 0], [0, 1 / 2], [-0.36, 0]],
  disc: Array.from({ length: ROUND }, (_, i) => [Math.cos((i / ROUND) * 2 * Math.PI), Math.sin((i / ROUND) * 2 * Math.PI)] as const),
};
/** A shape's corners in the picture: scaled, turned (the card's turn: x toward y), set at its place. */
function corners(s: Shape): [number, number][] {
  const o = OUTLINE[s.shape];
  if (!o) throw new Error(`the glint lays a ${s.shape}: this test knows no outline for it`);
  const c = Math.cos(s.rot), n = Math.sin(s.rot);
  return o.map(([u, v]) => [s.x + u * s.sx * c - v * s.sy * n, s.y + u * s.sx * n + v * s.sy * c]);
}
/** The least way from a point to a shape's paint: nought inside it. */
function nearest(s: Shape, px: number, py: number): number {
  const p = corners(s);
  let inside = false, least = Infinity;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, ay] = p[j]!, [bx, by] = p[i]!;
    if ((ay > py) !== (by > py) && px < ((bx - ax) * (py - ay)) / (by - ay) + ax) inside = !inside;
    const dx = bx - ax, dy = by - ay, t = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    least = Math.min(least, Math.hypot(px - ax - t * dx, py - ay - t * dy));
  }
  return inside ? 0 : least;
}
/** The farthest corner of a shape from a point. */
const farthest = (s: Shape, px: number, py: number): number => Math.max(...corners(s).map(([x, y]) => Math.hypot(x - px, y - py)));

/** The steps of the sight's key as shares of its time, finer than any clip holds it: the first lit to the last. */
const STEPS = 60;
const SHARES = Array.from({ length: STEPS }, (_, i) => (i + 1) / STEPS);
const near = (n: number): number => Math.round(n * 1e9) / 1e9;

describe('THE SIGHT\'S GLINT AND THE HEAD OF THE NOCKED QUARREL (game-plan/ENEMIES-behaviours.md l.246; ENEMIES-rosters.md l.67)', () => {
  it('reads the head\'s reach from the part\'s own measure: the sight is the head\'s middle on the sight\'s key, the tip lies before it', () => {
    const key = RELEASE.keys[RELEASE.sight_key]!;
    expect([key.head!.forward_L, key.head!.up_L]).toEqual([RELEASE.sight_forward_L, RELEASE.sight_up_L]);
    expect([key.tip!.forward_L, key.tip!.up_L]).toEqual([RELEASE.tip_forward_L, RELEASE.tip_up_L]);
    expect(HEAD).toBeGreaterThan(0);
    expect(HEAD).toBeLessThan(R);
  });

  for (const [name, scale, x, y] of [['at his keys\' own size', 1, 0, 0], ['drawn at twice his keys\' size, at another place', 2, 3, -5]] as const) {
    it(`on no step of the key does any paint of the glint, light or dark, lie within the head's reach of the sight (${name})`, () => {
      const over: string[] = [];
      for (const share of SHARES) {
        const shapes = laid(share, R * scale, x, y);
        expect(shapes.length).toBeGreaterThan(0);
        const least = Math.min(...shapes.map((s) => nearest(s, x, y)));
        if (!(least >= HEAD * scale)) over.push(`share ${near(share)}: paint ${near(least)} L from the sight, the head reaches ${near(HEAD * scale)}`);
      }
      expect(over).toEqual([]);
    });
  }

  it('stands straight up the picture from the sight on every step, whichever way he faces: no paint of it at or under the sight\'s row, as much of it left of the sight as right', () => {
    for (const share of SHARES) {
      const all = laid(share, R, 3, -5).flatMap((s) => corners(s));
      expect(Math.max(...all.map(([, y]) => y))).toBeLessThan(-5 - HEAD);
      expect(near(Math.min(...all.map(([x]) => x)) + Math.max(...all.map(([x]) => x)))).toBe(near(2 * 3));
    }
  });

  it('is still a glint: whole, its light as wide as his shot\'s disk and no wider nor taller than twice its arm; its dark edge the bodies\' whole dark edge farther on every side', () => {
    const es = edgeAndShadow(), g = es.darkInsideL + es.darkOutsideL;
    const shapes = laid(1, R);
    const light = shapes.filter((s) => s.colour === GLINT.colour), dark = shapes.filter((s) => s.colour === es.darkRgb);
    expect(light.length + dark.length).toBe(shapes.length);
    expect(light.length).toBeGreaterThan(0);
    expect(dark.length).toBe(light.length);
    // the dark shapes are laid first: every light one lies over them
    expect(shapes.slice(0, dark.length).every((s) => s.colour === es.darkRgb)).toBe(true);
    for (const s of light) expect(s.alpha).toBe(1);
    for (const s of dark) expect(s.alpha).toBe(GLINT.edgeAlpha);
    const span = (of: Shape[], axis: 0 | 1): number => { const v = of.flatMap((s) => corners(s)).map((c) => c[axis]); return Math.max(...v) - Math.min(...v); };
    expect(span(light, 0)).toBeGreaterThanOrEqual(2 * R);
    for (const axis of [0, 1] as const) {
      expect(span(light, axis)).toBeLessThanOrEqual(2 * R * GLINT.arm + 1e-9);
      expect(span(dark, axis)).toBeLessThanOrEqual(span(light, axis) + 2 * g + 1e-9);
      expect(span(dark, axis)).toBeGreaterThan(span(light, axis));
    }
  });

  it('opens from nothing over the first share of the key and then stands to the release: it never blinks, turns or breathes (G3)', () => {
    expect(laid(0, R)).toEqual([]);
    expect(laid(-1 / STEPS, R)).toEqual([]);
    expect(laid(1 + 1 / STEPS, R)).toEqual([]);
    expect(laid(1, 0)).toEqual([]);
    const reachAt = (share: number): number => Math.max(...laid(share, R).filter((s) => s.colour === GLINT.colour).map((s) => farthest(s, 0, 0)));
    let last = 0;
    for (const share of SHARES.filter((s) => s < GLINT.openOver)) { const now = reachAt(share); expect(now).toBeGreaterThan(last); last = now; }
    const whole = JSON.stringify(laid(1, R));
    for (const share of SHARES.filter((s) => s >= GLINT.openOver)) expect(JSON.stringify(laid(share, R))).toBe(whole);
    // no step turns it: every shape keeps its turn from the first lit step to the last
    const turns = (share: number): number[] => laid(share, R).map((s) => near(s.rot));
    for (const share of SHARES) expect(turns(share)).toEqual(turns(1));
  });
});
