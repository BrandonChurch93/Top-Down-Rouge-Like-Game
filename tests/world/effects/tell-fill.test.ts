// THE TELL BEFORE THE HIT (the lead's row of Dec 6, 2026, 5:41 PM MT): "The weapons builder builds a tell (one
// show each, no hit moved by a tick) for the weapons that hand nothing before the hit today ... Their look is
// yours, the reach fill as ruled for the Greatsword (fill 0.5, no line) as the start. When his sha is named:
// ONE sheet of each shape on the palest and the darkest floor ... before any is switched on in the game."
// So: ONE painter of a tell's shape, of the reach's own picks (src/world/effects/reach.ts, REACH), laid for
// the shape the rules list; it is named on NO line of the register until the weapons builder's sha is named
// and the lead has looked at the sheet.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { REACH, ROUND_ABOUT_HIM, greatswordReach, tellFill } from '../../../src/world/effects/reach';
import { fusions, weapons } from '../../../src/data/index';
import { installEffects } from '../../../src/world/effects/index';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'shape', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: 'base', t: 0, value: 0, flags: 0, state: 'tell', ...over } as WorldItem);
type Shape = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; p0: number | undefined; p1: number | undefined };
type Laid = { shapes: Shape[]; pictures: string[] };
function run(painter: WorldPainter, it0: WorldItem, word: Partial<WorldSink> = {}): Laid {
  const laid: Laid = { shapes: [], pictures: [] };
  const sink = {
    now: 100,
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number) => { laid.shapes.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); },
    picture: (frame: string) => { laid.pictures.push(frame); },
    ...word,
  } as unknown as WorldSink;
  painter(it0, sink);
  return laid;
}
/** The strength where every layer lies over the others: one less the product of what each lets through. */
const stacked = (l: Shape[]): number => 1 - l.reduce((through, s) => through * (1 - s.alpha), 1);
const near = (a: number, b: number, by = 1e-9): boolean => Math.abs(a - b) <= by;

const WEDGE = { shape: 'sector', x: 3, y: -2, size: 2.5, angle: 0.7, arc: 0.9 } as const;
const ROUND = { shape: 'circle', x: -1, y: 4, size: 1.8 } as const;
const LANE = { shape: 'capsule', x: 2, y: 1, x2: 2 + 6 * Math.cos(0.4), y2: 1 + 6 * Math.sin(0.4), size: 0.45 } as const;
const laneLong = Math.hypot(LANE.x2 - LANE.x, LANE.y2 - LANE.y);

describe('the tell of a wedge (the Greatsword, the Crimson Oath, the Frost Horn)', () => {
  it('is the Greatsword\'s own fill, whole: layer for layer what greatswordReach lays for the same wedge with all its light left', () => {
    const tell = run(tellFill(), item(WEDGE));
    const cut = run(greatswordReach(() => 1), item(WEDGE));
    expect(tell.shapes.length).toBe(REACH.layers);
    expect(tell).toEqual(cut);
  });
  it('stands at the ruled strength where its layers all lie, in the cut\'s pale steel, and lays no picture', () => {
    const tell = run(tellFill(), item(WEDGE));
    expect(near(stacked(tell.shapes), REACH.alpha)).toBe(true);
    expect(new Set(tell.shapes.map((s) => s.colour))).toEqual(new Set([REACH.colour]));
    expect(new Set(tell.shapes.map((s) => s.shape))).toEqual(new Set(['sector']));
    expect(tell.pictures).toEqual([]);
  });
});

describe('the tell of a round (the Pyre Nova, the Frostfire Maelstrom, a dive at a foe)', () => {
  it('is the same fill all the way round: every layer on the round\'s own middle, none wider than the rules\' round, the widest reaching its rim', () => {
    const tell = run(tellFill(), item(ROUND));
    expect(tell.shapes.length).toBe(REACH.layers);
    for (const s of tell.shapes) {
      expect(s.shape).toBe('sector');
      expect([s.x, s.y]).toEqual([ROUND.x, ROUND.y]);
      expect(s.p0).toBeGreaterThanOrEqual(Math.PI);
      expect(s.sx).toBeLessThanOrEqual(ROUND.size + 1e-9);
      expect(s.sx).toBeGreaterThanOrEqual(ROUND.size * (1 - REACH.softR) - 1e-9);
      expect(s.colour).toBe(REACH.colour);
    }
    expect(near(Math.max(...tell.shapes.map((s) => s.sx)), ROUND.size)).toBe(true);
    expect(near(stacked(tell.shapes), REACH.alpha)).toBe(true);
  });
  it('is what the fill lays for a cut all the way round of that radius', () => {
    expect(run(tellFill(), item(ROUND))).toEqual(run(greatswordReach(() => 1), item({ ...ROUND, shape: 'sector', arc: Math.PI })));
  });
});

// THE ROUND ABOUT HIM, THE RIM (the lead's ruling of Dec 6, 2026, 6:38 PM MT on the sheet of the round three ways,
// assets-src/fx-tell/proof/: "RULED, a working value until Brandon has seen it move: YOUR PICK, RIM, for a round
// about him (Pyre Nova, Pyre of Kings, the Maelstroms); the small round of the dive stays whole. ... Build RIM in
// the games painter, red first, ... still switched OFF in the game."): the same layers as the whole round, each
// a ring of its own outer radius whose inner share is dealt evenly from REACH.rimFrom to REACH.rimTo, so the
// middle is clear and the fill stands whole from rimTo of the radius out to the soft rim.
describe('the tell of a round about him (the Pyre Nova, the Pyre of Kings, the Maelstroms): the rim', () => {
  /** The strength at `share` of the round's radius from its middle: one less the product of what each layer lying there lets through. */
  const at = (l: Shape[], share: number): number => stacked(l.filter((s) => (s.p0 ?? 0) * s.sx <= share * ROUND.size && share * ROUND.size <= s.sx));
  it('is the whole round\'s own layers, each a ring: as many, on the round\'s own middle, each of the radius and the strength the whole round\'s layer has, in the pale steel, no picture', () => {
    const rim = run(tellFill('rim'), item(ROUND));
    const whole = run(tellFill(), item(ROUND));
    expect(rim.shapes.length).toBe(REACH.layers);
    expect(new Set(rim.shapes.map((s) => s.shape))).toEqual(new Set(['annulus']));
    rim.shapes.forEach((s, i) => {
      const w = whole.shapes[i]!;
      expect([s.x, s.y, s.sx, s.sy, s.colour, s.alpha]).toEqual([w.x, w.y, w.sx, w.sy, w.colour, w.alpha]);
      expect(s.sx).toBeLessThanOrEqual(ROUND.size + 1e-9);
    });
    expect(near(Math.max(...rim.shapes.map((s) => s.sx)), ROUND.size)).toBe(true);
    expect(rim.pictures).toEqual([]);
  });
  it('leaves the middle clear: no layer reaches further in than rimFrom of its own radius, so nothing is laid inside rimFrom of the soft rim\'s inner edge', () => {
    const rim = run(tellFill('rim'), item(ROUND));
    for (const s of rim.shapes) expect(s.p0).toBeGreaterThanOrEqual(REACH.rimFrom - 1e-9);
    expect(Math.min(...rim.shapes.map((s) => s.p0! * s.sx))).toBeGreaterThanOrEqual(REACH.rimFrom * (1 - REACH.softR) * ROUND.size - 1e-9);
    for (const share of [0, 0.1, 0.25, REACH.rimFrom * (1 - REACH.softR) - 1e-6]) expect(at(rim.shapes, share), `at ${share}`).toBe(0);
  });
  it('stands whole, at the ruled strength, from rimTo of the radius out to where the soft rim begins, and nowhere stronger', () => {
    const rim = run(tellFill('rim'), item(ROUND));
    for (const s of rim.shapes) expect(s.p0).toBeLessThanOrEqual(REACH.rimTo + 1e-9);
    for (const share of [REACH.rimTo, (REACH.rimTo + 1 - REACH.softR) / 2, 1 - REACH.softR]) expect(near(at(rim.shapes, share), REACH.alpha), `at ${share}`).toBe(true);
    for (let k = 0; k <= 200; k++) expect(at(rim.shapes, k / 200)).toBeLessThanOrEqual(REACH.alpha + 1e-9);
    expect(at(rim.shapes, 1 + 1e-6)).toBe(0);
  });
  it('rises evenly from the clear middle to the whole band and shows no ruled line inside: never weaker further out, every layer begins at a radius of its own, no two further apart than two even steps', () => {
    const rim = run(tellFill('rim'), item(ROUND));
    let last = 0;
    for (let k = 0; k <= 400; k++) { const v = at(rim.shapes, (k / 400) * REACH.rimTo); expect(v).toBeGreaterThanOrEqual(last - 1e-9); last = v; }
    const inner = rim.shapes.map((s) => s.p0! * s.sx).sort((a, b) => a - b);
    const step = ((REACH.rimTo - REACH.rimFrom) * ROUND.size) / (REACH.layers - 1);
    for (let i = 1; i < inner.length; i++) {
      expect(inner[i]! - inner[i - 1]!).toBeGreaterThan(0);
      expect(inner[i]! - inner[i - 1]!).toBeLessThanOrEqual(2 * step);
    }
    for (const s of rim.shapes) expect(s.alpha).toBeLessThanOrEqual(1 / 30 + 1e-9);
  });
  it('is the rim for a round alone: a wedge, a lane and a beam are laid as without the word, and the small round of a dive (no word, or `whole`) stays whole', () => {
    const BEAM = { shape: 'box', x: 1, y: 1, x2: 3, y2: 0.4, size: 5, angle: 0.3 } as const;
    for (const shape of [WEDGE, LANE, BEAM]) expect(run(tellFill('rim'), item(shape))).toEqual(run(tellFill(), item(shape)));
    expect(run(tellFill('whole'), item(ROUND))).toEqual(run(tellFill(), item(ROUND)));
    expect(new Set(run(tellFill(), item(ROUND)).shapes.map((s) => s.shape))).toEqual(new Set(['sector']));
  });
  it('is no danger mark and reads no word of the player and no tick: the pale steel alone, never over the ruled strength, the same under every Flashing word, with Reduce Motion and at any tick; nothing for a round of no size', () => {
    const plain = run(tellFill('rim'), item(ROUND));
    expect(new Set(plain.shapes.map((s) => s.colour))).toEqual(new Set([REACH.colour]));
    expect(stacked(plain.shapes)).toBeLessThanOrEqual(REACH.alpha + 1e-9);
    for (const word of [{ flashing: 'reduced' }, { flashing: 'off' }, { now: 9_999 }, { now: undefined }] as Partial<WorldSink>[]) expect(run(tellFill('rim'), item(ROUND), word)).toEqual(plain);
    expect(run(tellFill('rim'), item({ ...ROUND, flags: 4096, t: 0.9, stateSince: 3, until: 5 }))).toEqual(plain);
    expect(run(tellFill('rim'), item({ ...ROUND, size: 0 })).shapes).toEqual([]);
  });
  it('names the rounds about him by their ids of the data (the lead\'s ruling: the Pyre Nova with its evolved Pyre of Kings, the Maelstrom), and a dive is not among them', () => {
    const ids = new Set([...Object.keys(weapons), ...Object.keys(fusions)]);
    expect([...ROUND_ABOUT_HIM]).toEqual(['pyre_nova', 'frostfire_maelstrom']);
    for (const id of ROUND_ABOUT_HIM) expect(ids.has(id), id).toBe(true);
    for (const dive of ['storm_falcons', 'the_wild_hunt']) { expect(ids.has(dive), dive).toBe(true); expect(ROUND_ABOUT_HIM).not.toContain(dive); }
  });
});

describe('the tell of a lane (a capsule of the rules: a thrust, a lane that ends round)', () => {
  it('is a pale band along the whole lane: boxes on the lane\'s line, turned its way, none wider than the lane, the widest its whole width', () => {
    const tell = run(tellFill(), item(LANE));
    expect(tell.shapes.length).toBe(REACH.bandLayers);
    const ux = (LANE.x2 - LANE.x) / laneLong, uy = (LANE.y2 - LANE.y) / laneLong;
    for (const s of tell.shapes) {
      expect(s.shape).toBe('box');
      expect(near(s.rot, 0.4)).toBe(true);
      expect(s.colour).toBe(REACH.colour);
      expect(s.sy).toBeLessThanOrEqual(2 * LANE.size + 1e-9);
      // its middle on the lane's line; it begins after the lane's near end by the share of the half width it is narrower by on a side, as the Lance's
      // band does (reach.test.ts, NO RULED LINE AT HIS HOOVES): the widest on the near end itself, no two on one line
      const dx = s.x - LANE.x, dy = s.y - LANE.y;
      expect(Math.abs(dx * uy - dy * ux)).toBeLessThan(1e-9);
      expect(near(dx * ux + dy * uy - s.sx / 2, LANE.size - s.sy / 2)).toBe(true);
    }
    expect(new Set(tell.shapes.map((s) => ((s.x - LANE.x) * ux + (s.y - LANE.y) * uy - s.sx / 2).toFixed(9))).size).toBe(REACH.bandLayers);
    expect(near(Math.max(...tell.shapes.map((s) => s.sy)), 2 * LANE.size)).toBe(true);
    expect(near(stacked(tell.shapes), REACH.alpha * REACH.band)).toBe(true);
  });
  it('lays no paint outside the rules\' lane: each box\'s far corners stand on the lane\'s round end or before it, and the longest reaches past the lane\'s far point', () => {
    const tell = run(tellFill(), item(LANE));
    const ux = (LANE.x2 - LANE.x) / laneLong, uy = (LANE.y2 - LANE.y) / laneLong;
    const far = (s: { x: number; y: number; sx: number }): number => (s.x - LANE.x) * ux + (s.y - LANE.y) * uy + s.sx / 2;   // where the box ends along the lane, from its near end
    for (const s of tell.shapes) {
      const beyond = far(s) - laneLong;         // how far the box's far end lies past the lane's far point
      expect(Math.hypot(Math.max(beyond, 0), s.sy / 2)).toBeLessThanOrEqual(LANE.size + 1e-9);
    }
    expect(Math.max(...tell.shapes.map(far))).toBeGreaterThan(laneLong);
  });
});

// The rules lay a beam as a BOX (src/sim/weapons/saints_ray.ts l.74, shapeBox: the Saint's Ray and the Eye of Dawn; the scene's item of it, src/scenes/level/model.ts,
// shapeInto: `x`, `y` its middle, `x2`, `y2` its far end, `size` its half width, `angle` its way): square at both ends, where a lane (capsule) ends round.
const BEAM = { shape: 'box', x: 1 + 2.5 * Math.cos(-0.6), y: -3 + 2.5 * Math.sin(-0.6), x2: 1 + 5 * Math.cos(-0.6), y2: -3 + 5 * Math.sin(-0.6), size: 0.3, angle: -0.6 } as const;
const beamLong = 2 * Math.hypot(BEAM.x2 - BEAM.x, BEAM.y2 - BEAM.y);

describe('the tell of a beam (a box of the rules: the Saint\'s Ray, the Eye of Dawn, a beam of the Cathedral)', () => {
  it('is a pale band over the whole box: boxes on the box\'s own middle, turned its way, the widest the box itself, at the band\'s strength in the pale steel', () => {
    const l = run(tellFill(), item(BEAM));
    expect(l.pictures).toEqual([]);
    expect(l.shapes.length).toBe(REACH.bandLayers);
    for (const s of l.shapes) {
      expect(s.shape).toBe('box');
      expect(near(s.x, BEAM.x)).toBe(true);
      expect(near(s.y, BEAM.y)).toBe(true);
      expect(near(s.rot, BEAM.angle)).toBe(true);
      expect(s.colour).toBe(REACH.colour);
    }
    expect(near(Math.max(...l.shapes.map((s) => s.sx)), beamLong)).toBe(true);
    expect(near(Math.max(...l.shapes.map((s) => s.sy)), BEAM.size * 2)).toBe(true);
    expect(near(stacked(l.shapes), REACH.alpha * REACH.band, 1e-6)).toBe(true);
  }, OWN_LIMIT_MS);
  it('lays no paint outside the rules\' box and shows no ruled line at any of its four sides: each layer is narrower by its share and shorter at both ends by the same length', () => {
    const l = run(tellFill(), item(BEAM));
    const wides = l.shapes.map((s) => s.sy).sort((a, b) => b - a);
    for (const s of l.shapes) {
      expect(s.sx).toBeLessThanOrEqual(beamLong + 1e-9);
      expect(s.sy).toBeLessThanOrEqual(BEAM.size * 2 + 1e-9);
      // what a layer is narrower than the box at each side, it is shorter at each end
      expect(near(beamLong - s.sx, BEAM.size * 2 - s.sy, 1e-9)).toBe(true);
    }
    // no two layers end on one line: the widths go down step by step to the band's soft share
    for (let i = 1; i < wides.length; i++) expect(wides[i - 1]! - wides[i]!).toBeGreaterThan(0);
    expect(near(wides.at(-1)!, BEAM.size * 2 * (1 - REACH.bandSoft), 1e-9)).toBe(true);
  }, OWN_LIMIT_MS);
  it('lays nothing for a box of no width and for a box of no length', () => {
    expect(run(tellFill(), item({ ...BEAM, size: 0 })).shapes).toEqual([]);
    expect(run(tellFill(), item({ ...BEAM, x2: BEAM.x, y2: BEAM.y })).shapes).toEqual([]);
  }, OWN_LIMIT_MS);
});

describe('the bounds of a tell', () => {
  it('is no danger mark: no rim, no line, no red, nothing but the pale steel, on every shape', () => {
    for (const shape of [WEDGE, ROUND, LANE]) {
      const tell = run(tellFill(), item(shape));
      for (const s of tell.shapes) {
        expect(['sector', 'box']).toContain(s.shape);
        expect(s.colour).toBe(REACH.colour);
        expect(s.p1 ?? 0).toBe(0);              // no inner radius: a fill, not a ring
        expect(s.alpha).toBeLessThanOrEqual(1 / 30 + 1e-9);   // no layer is a step that reads as a line
      }
      expect(stacked(tell.shapes)).toBeLessThanOrEqual(REACH.alpha + 1e-9);
    }
  });
  it('reads no word of the player and no tick: the same under every Flashing word, with Reduce Motion, and at any tick', () => {
    for (const shape of [WEDGE, ROUND, LANE]) {
      const plain = run(tellFill(), item(shape));
      for (const word of [{ flashing: 'reduced' }, { flashing: 'off' }, { now: 9_999 }, { now: undefined }] as Partial<WorldSink>[]) expect(run(tellFill(), item(shape), word)).toEqual(plain);
      expect(run(tellFill(), item({ ...shape, flags: 4096, t: 0.9, stateSince: 3, until: 5 }))).toEqual(plain);
    }
  });
  it('lays nothing for a shape of no size, for a lane of no length, for a wedge of no angle, and for a shape it does not know', () => {
    expect(run(tellFill(), item({ ...WEDGE, size: 0 })).shapes).toEqual([]);
    expect(run(tellFill(), item({ ...WEDGE, arc: 0 })).shapes).toEqual([]);
    expect(run(tellFill(), item({ ...ROUND, size: 0 })).shapes).toEqual([]);
    expect(run(tellFill(), item({ ...LANE, x2: LANE.x, y2: LANE.y })).shapes).toEqual([]);
    expect(run(tellFill(), item({ ...ROUND, shape: 'ring' })).shapes).toEqual([]);
    expect(run(tellFill(), item({ ...ROUND, shape: undefined })).shapes).toEqual([]);
  });
  it('is switched on nowhere in the game: installEffects names it on no line (it waits on the weapons builder\'s sha and the lead\'s look at the sheet)', () => {
    // every line of the kind `shape` (where the rules' shapes of the weapons are painted), asked for a tell of its own look in each of the three shapes
    const named: { look: string; painter: WorldPainter }[] = [];
    const n = installEffects({ paint: (_pack: string, kind: string, look: string, _form: string, painter: WorldPainter) => { if (kind === 'shape') named.push({ look, painter }); }, frameInfo: () => null, ANY: '*' } as never);
    expect(n).toBeGreaterThan(0);
    expect(named.length).toBeGreaterThan(0);
    let fills = 0;
    for (const line of named) {
      for (const shape of [WEDGE, ROUND, LANE]) {
        let laid: Laid = { shapes: [], pictures: [] };
        try { laid = run(line.painter, item({ ...shape, look: line.look })); } catch { continue; }
        if (laid.shapes.some((s) => s.colour === REACH.colour)) fills++;
      }
    }
    expect(fills).toBe(0);
  });
});
