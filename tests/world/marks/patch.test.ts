// THE STRIPED LINGERING PATCH (the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3: "the caltrop patch's
// stripes (the Quarrelmaster, level 2)"; game-plan/ENEMIES-bosses.md l.338: "the caltrops land in the four
// rings and stay as sharp ground for 3.0 s, drawn as a striped mark"; ENEMIES-behaviours.md l.55, FX8-4:
// "the separate pale rim arc drains; the outline and stripes hold ... The draining arc is not a shrinking
// hit area"; GAME-PLAN-settings.md l.136, l.137, l.144: the fixture of research/round6/tools/mark_paint.py,
// function `fixture`, l.325 to l.329; "a patch's stripes are `Core stroke` at 0.82 strength").
// Written BEFORE the painter (red first): `PATCH` and `paintPatch` did not stand when it was first run.
//
// The word that says a live round mark is lingering ground reaches the painter as the item's `mark`
// (numbers.ts, PATCH.word): no builder of the scene writes it yet, so every item here carries it by hand.
// No picture is read; the sizes of the paint are the data's by name, the item's own are the test's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { proseNumber } from '../../../src/data/index';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { hazard } from '../../../src/world/marks/paint';
import { PATCH } from '../../../src/world/marks/numbers';
import { item, reader, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L, the step of the places asked and their offset from a round
// place (so that no place asked lies on a seam of two pieces), the item's place, its radius and its two ticks.
const POINT_L = 1 / 80;
const STEP = 0.02;
const OFF_X = 0.0031;
const OFF_Y = 0.0077;
const AT = { x: 3.1, y: -1.7 };
const R = 0.7;
const LIVE_AT = 100;
const END_AT = 280;
// How far from a stripe's side or the patch's rim a place is not asked, in L.
const SEAM = 0.006;
// The most the share of the ground under stripes may lie off the stripe's width over the pitch.
const SHARE_OFF = 0.03;
// The most pieces the stripes of one patch of this size may be (a bound of the cost, the test's own).
const PIECES_MOST = 120;
const TURN = Math.PI * 2;

const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const painted = R + n.outsetL;
const under = n.outsetL - w.dark - w.pale / 2;
const strength = proseNumber('core_stroke_strength');

// The stripes' lattice by the painter's own words (numbers.ts, PATCH): the way they run, the way across them,
// the pitch across and a stripe's width.
const runLen = Math.hypot(PATCH.runX, PATCH.runY);
const ux = PATCH.runX / runLen;
const uy = PATCH.runY / runLen;
const pitch = (PATCH.stepL * Math.abs(PATCH.runY)) / runLen;
const wide = Math.min(Math.max(n.darkL, n.darkPt * POINT_L) * PATCH.lineOfDark, pitch / 2);
// How far a place lies from the middle of the nearest stripe, across the stripes.
const across = (x: number, y: number): number => {
  const q = (x * -uy + y * ux) / pitch - 0.5;
  return Math.abs(q - Math.round(q)) * pitch;
};

const patch = (more: Partial<WorldItem> = {}): WorldItem => item('hazard', { look: 'circle.Graze', form: 'live', ...AT, size: R, t: 1, liveAt: LIVE_AT, endAt: END_AT, mark: PATCH.word, ...more });
/** What the painter lays for an item at the share `spent` of its live time. */
function paint(it: WorldItem, spent = 0.25): Part[] {
  const got = recorder(POINT_L, LIVE_AT + (END_AT - LIVE_AT) * spent);
  hazard(it, got.sink);
  return got.parts;
}
const cores = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.core);
const pales = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.bright && p.alpha === 1);
const darks = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.edge && p.alpha === 1);

/** The places of a lattice within `r` of a middle. */
function* places(x: number, y: number, r: number): Generator<[number, number]> {
  for (let py = y - r + OFF_Y; py <= y + r; py += STEP) {
    for (let px = x - r + OFF_X; px <= x + r; px += STEP) if (Math.hypot(px - x, py - y) <= r) yield [px, py];
  }
}

// The drain arc: its pale line's outer side lies so far inside the painted outline, and never on the edges.
const arcOut = painted - Math.max(PATCH.arcInsetL, w.dark + w.pale + w.surround);
const arcMid = arcOut - w.pale / 2;
/** Whether the arc's pale line, with its dark surround on both sides, lies at an angle (0 at 3 o'clock, growing clockwise on the screen). */
function arcAt(parts: readonly Part[], angle: number): { pale: boolean; darkIn: boolean; darkOut: boolean } {
  const at = (r: number, of: Part[]): boolean => reader(of)(AT.x + Math.cos(angle) * r, AT.y + Math.sin(angle) * r) > 0;
  return { pale: at(arcMid, pales(parts)), darkIn: at(arcMid - w.pale / 2 - w.surround / 2, darks(parts)), darkOut: at(arcMid + w.pale / 2 + w.surround / 2, darks(parts)) };
}
const TOP = -Math.PI / 2;

describe('a live round mark with the word of lingering ground is a striped patch', () => {
  it('its inside is stripes of `Core stroke` at the plan\'s strength with plain gaps between, never a whole fill', () => {
    const core = cores(paint(patch()));
    expect(core.length).toBeGreaterThan(0);
    expect(core.length).toBeLessThanOrEqual(PIECES_MOST);
    if (process.env['MARKS_PATCH_SAY']) console.log(`a patch of ${R} L: ${core.length} pieces of stripe`);
    for (const p of core) expect(p.alpha).toBe(strength);
    const on = reader(core);
    let asked = 0;
    let striped = 0;
    for (const [x, y] of places(AT.x, AT.y, R + under - SEAM)) {
      const d = across(x, y);
      if (Math.abs(d - wide / 2) < SEAM) continue;
      asked++;
      const got = on(x, y);
      // On a stripe: one piece and no more (a translucent piece laid twice is darker). In a gap: none.
      expect(got, `at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(4)} L from a stripe's middle`).toBe(d < wide / 2 ? 1 : 0);
      if (got > 0) striped++;
    }
    expect(asked).toBeGreaterThan(5000);
    // The places not asked lie a seam to each side of a stripe's two sides: so much less of a stripe and of a pitch is asked.
    expect(Math.abs(striped / asked - (wide - SEAM * 2) / (pitch - SEAM * 4))).toBeLessThan(SHARE_OFF);
  });

  it('no stripe lies outside the two edge lines (GAME-PLAN-settings.md l.137: "All of it lies inside the two edge lines")', () => {
    const on = reader(cores(paint(patch())));
    for (const [x, y] of places(AT.x, AT.y, painted + 0.3)) {
      // A stripe ends under the pale edge, and nothing of it lies beyond that edge's outer side.
      if (Math.hypot(x - AT.x, y - AT.y) > painted - w.dark) expect(on(x, y)).toBe(0);
    }
  });

  it('the stripes hold while the time runs: the same pieces at every share of the live time', () => {
    const first = cores(paint(patch(), 0));
    expect(cores(paint(patch(), 0.5))).toEqual(first);
    expect(cores(paint(patch(), 0.9))).toEqual(first);
  });

  it('the outline holds: the wash and the two edges are those of the same mark with no word, part for part', () => {
    const plain = paint(patch({ mark: undefined }));
    const striped = paint(patch());
    const lastCore = (parts: readonly Part[]): number => parts.reduce((at, p, i) => (p.colour === n.palette.core ? i : at), -1);
    const firstCore = (parts: readonly Part[]): number => parts.findIndex((p) => p.colour === n.palette.core);
    // The plain strike: wash, the whole fill, dark edge, pale edge. The patch: wash, stripes, arc, the same two edges.
    const edges = plain.slice(lastCore(plain) + 1);
    expect(edges.length).toBeGreaterThan(0);
    expect(striped.slice(-edges.length)).toEqual(edges);
    expect(firstCore(plain)).toBeGreaterThan(0);
    expect(striped.slice(0, firstCore(striped))).toEqual(plain.slice(0, firstCore(plain)));
  });

  it('a separate pale arc inside the rim drains with the live time, from 12 o\'clock clockwise, in its dark surround', () => {
    const whole = paint(patch(), 0);
    for (const a of [TOP + 0.1, 0, Math.PI / 2, Math.PI, TOP - 0.1]) expect(arcAt(whole, a), `whole, at ${a}`).toEqual({ pale: true, darkIn: true, darkOut: true });
    const half = paint(patch(), 0.5);
    for (const a of [TOP + 0.1, 0, Math.PI / 2 - 0.1]) expect(arcAt(half, a), `half, at ${a}`).toEqual({ pale: true, darkIn: true, darkOut: true });
    for (const a of [Math.PI / 2 + 0.2, Math.PI, TOP - 0.2]) expect(arcAt(half, a), `half, at ${a}`).toEqual({ pale: false, darkIn: false, darkOut: false });
    const late = paint(patch(), 0.9);
    expect(arcAt(late, TOP + TURN * 0.05)).toEqual({ pale: true, darkIn: true, darkOut: true });
    for (const a of [TOP + TURN * 0.1 + 0.2, 0, Math.PI, TOP - 0.2]) expect(arcAt(late, a), `late, at ${a}`).toEqual({ pale: false, darkIn: false, darkOut: false });
  });

  it('the arc is no shrinking hit area: it lies clear of the pale edge, and the edges stand where they stood at every share', () => {
    expect(arcOut + w.surround).toBeLessThanOrEqual(painted - w.dark - w.pale + 1e-9);
    const edgeAt = (parts: readonly Part[]): boolean => reader(pales(parts))(AT.x + painted - w.dark - w.pale / 2, AT.y) > 0;
    for (const spent of [0, 0.5, 0.9, 1]) expect(edgeAt(paint(patch(), spent))).toBe(true);
  });

  it('two patches of one cast wear their stripes on one lattice of the ground, so they meet where the patches overlap', () => {
    const other = { x: AT.x + R * 2, y: AT.y + 0.3 };
    const a = reader(cores(paint(patch())));
    const b = reader(cores(paint(patch({ id: 2, ...other }))));
    let asked = 0;
    for (const [x, y] of places((AT.x + other.x) / 2, (AT.y + other.y) / 2, R)) {
      if (Math.hypot(x - AT.x, y - AT.y) > R + under - SEAM || Math.hypot(x - other.x, y - other.y) > R + under - SEAM) continue;
      if (Math.abs(across(x, y) - wide / 2) < SEAM) continue;
      asked++;
      expect(a(x, y)).toBe(b(x, y));
    }
    expect(asked).toBeGreaterThan(500);
  });

  it('nothing of the stripes or the arc lies beyond a wall that cuts the mark', () => {
    // The ring wall's face through the patch (src/contracts/world.ts, WorldItem.paintCut): the paint lies inside it.
    const ring = { x: AT.x - 3, y: AT.y, r: 3.2 };
    const parts = paint(patch({ paintCut: { ring } }), 0);
    const on = reader([...cores(parts), ...pales(parts), ...darks(parts)]);
    let beyond = 0;
    let within = 0;
    for (const [x, y] of places(AT.x, AT.y, painted)) {
      const d = Math.hypot(x - ring.x, y - ring.y) - ring.r;
      if (d > SEAM) { beyond++; expect(on(x, y)).toBe(0); } else if (d < -SEAM && on(x, y) > 0) within++;
    }
    expect(beyond).toBeGreaterThan(500);
    expect(within).toBeGreaterThan(500);
  });
});

describe('what the word does not change', () => {
  it('the tell of a patch is the mark\'s own tell (card M3: "four Landing rings (FX6-7, way B)"), part for part', () => {
    const tell = { form: 'tell', t: 0.5 } as const;
    expect(paint(patch(tell))).toEqual(paint(patch({ ...tell, mark: undefined })));
  });

  it('a ring and a lane with the word are painted as they are with none (a patch is a whole round mark)', () => {
    const ring = { look: 'ring.Graze', size: 3, size2: 2 };
    expect(paint(patch(ring))).toEqual(paint(patch({ ...ring, mark: undefined })));
    const lane = { look: 'capsule.Graze', x2: AT.x + 2, y2: AT.y + 1, size: 0.3 };
    expect(paint(patch(lane))).toEqual(paint(patch({ ...lane, mark: 'lane' })));
  });

  it('an item or a sink that says no clock wears the arc whole and throws nothing (a throw must never stop the picture)', () => {
    const got = recorder(POINT_L);
    const sink = { add: got.sink.add, picture: got.sink.picture, pointL: POINT_L };
    expect(() => hazard(patch({ liveAt: undefined, endAt: undefined }), sink)).not.toThrow();
    for (const a of [TOP + 0.1, 0, Math.PI, TOP - 0.1]) expect(arcAt(got.parts, a).pale).toBe(true);
    const late = recorder(POINT_L, END_AT + 50);
    expect(() => hazard(patch(), late.sink)).not.toThrow();
    expect(cores(late.parts).length).toBeGreaterThan(0);
  });
});
