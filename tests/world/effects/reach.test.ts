// WHERE THE KNIGHT'S OWN WEAPONS STRIKE (the lead's ruling of Dec 6, 2026, 10:35 AM MT, on the sheet of
// assets-src/fx-greatsword/proof/): "(a) GREATSWORD: YES, the stronger fill 0.32, under the bodies and under
// every danger mark, its two sides softened until no ruled line shows at 300 percent, whole from the first
// live step and gone with the cut's light, never after it. BOUND: it must not read as a danger mark: no rim,
// no red, the cut's own pale steel. ... (b) LANCE: YES, the held light as a pale band of the lane's own width,
// with this BOUND ...: the band lies in the world where the thrust was live at its last live step and does
// NOT turn or travel with him afterwards; it fades over the kept steps; no stronger than the Greatsword's
// fill." The scene lists the wedge a second time, on the ground under the marks, with the word `reach` for
// its state (the scene builder's mail of 10:37 AM MT); the fill is laid for that item and for no other.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { REACH, REACH_STATE, greatswordReach, keptLeft, lanceBand } from '../../../src/world/effects/reach';
import { LANCE, LANCE_PART, lanceOutL } from '../../../src/world/effects/starters';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { AFTER, lightLeft, shapeLines } from '../../../src/world/effects/weapons';
import type { ShapePainters } from '../../../src/world/effects/weapons';
import { weaponLines } from '../../../src/world/effects/index';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'shape', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: 'base', t: 0, value: 0, flags: 0, ...over } as WorldItem);
type Shape = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; p0: number | undefined; p1: number | undefined };
type Laid = { shapes: Shape[]; pictures: string[] };
function run(painter: WorldPainter, it0: WorldItem, now: number): Laid {
  const laid: Laid = { shapes: [], pictures: [] };
  const sink: WorldSink = {
    now,
    add: (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => { laid.shapes.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); },
    picture: (frame) => { laid.pictures.push(frame); },
  };
  painter(it0, sink);
  return laid;
}
/** The strength where every layer lies over the others: one less the product of what each lets through. */
const stacked = (l: Shape[]): number => 1 - l.reduce((through, s) => through * (1 - s.alpha), 1);
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const dim = (): EffectSettings => ({ blood: true, brightness: 0.5 });
const FACTS = { fireballHitTicks: 12, fireballLobShare: 0.5, sunderLifeTicks: 8, curseLifeTicks: 6 };
type Seen = { who: string; state: string | undefined };
/** The register's lines over painters that only say they were called; the fill and the band are the real ones. */
function lines(seen: Seen[], settings: () => EffectSettings = bright) {
  const spy = (who: string) => (): WorldPainter => (it0) => { seen.push({ who, state: it0.state }); };
  const of: ShapePainters = {
    greatsword: spy('greatsword'), lance: spy('lance'), sunder: spy('sunder'), flail: spy('flail'), arrow: spy('arrow'), fireballBlast: spy('blast'),
    fireballFlight: spy('flight'), horn: spy('horn'), bulwark: spy('bulwark'), bell: spy('bell'), censer: spy('censer'), curse: spy('curse'), unbrokenWave: spy('unbrokenWave'), unbrokenBlock: spy('unbrokenBlock'),
    pyre: spy('pyre'), stone: spy('stone'), hatchet: spy('hatchet'), hatchetBurst: spy('hatchetBurst'), glaive: spy('glaive'), falcon: spy('falcon'), ray: spy('ray'), snare: spy('snare'), mire: spy('mire'), comet: spy('comet'), cathedralSmoke: spy('cathedralSmoke'), huntArrow: spy('huntArrow'), ice: spy('ice'), shatter: spy('shatter'), huntMark: spy('huntMark'), cathedralStar: spy('cathedralStar'),
    greatswordReach: () => greatswordReach(lightLeft), lanceBand: () => lanceBand(() => true),
  } as unknown as ShapePainters;
  return shapeLines(of, settings, FACTS);
}
const lineOf = (look: string, seen: Seen[] = [], settings: () => EffectSettings = bright): WorldPainter => lines(seen, settings).find((l) => l.look === look)!.painter;

// a wedge of the Greatsword as the scene lists it: at the knight, its way, its half angle, its ticks
const WEDGE = { look: 'greatsword', shape: 'sector', x: 3, y: -2, size: 2.5, angle: 0.7, arc: 0.9, stateSince: 100, until: 107 } as const;
/** How far a layer's point is set forward of the rules' point, along the wedge's middle line (and how far off that line: 0 wanted). */
const forward = (s: Shape, w: { x: number; y: number; angle: number } = WEDGE): { along: number; off: number } => {
  const dx = s.x - w.x, dy = s.y - w.y, ax = Math.cos(w.angle), ay = Math.sin(w.angle);
  return { along: dx * ax + dy * ay, off: Math.abs(dx * ay - dy * ax) };
};
/** A layer's rim on the wedge's middle line, from the rules' point: its point set forward and its own radius. */
const rim = (s: Shape): number => forward(s).along + s.sx;
/** Whether a place lies in a layer (a sector: its point, its radius, its way, its half angle). */
const inLayer = (s: Shape, x: number, y: number): boolean => {
  const dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy);
  if (d > s.sx) return false;
  if (d === 0 || s.p0! >= Math.PI) return true;
  let a = Math.atan2(dy, dx) - s.rot;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  return Math.abs(a) <= s.p0!;
};

describe("the Greatsword's reach: the rules' own wedge, filled, for the item the scene lists on the ground", () => {
  it('the word of the scene is `reach`', () => {
    expect(REACH_STATE).toBe('reach');
  });
  it('is laid for the item of the state `reach` and for no other; the cut is laid for every other state and never for `reach`', () => {
    const seen: Seen[] = [];
    const paint = lineOf('greatsword', seen);
    const fill = run(paint, item({ ...WEDGE, state: REACH_STATE }), 100);
    expect(fill.shapes.length).toBeGreaterThan(0);
    expect(fill.pictures).toEqual([]);
    expect(seen).toEqual([]);
    // RESTATED Dec 6, 2026, 6:02 PM MT (the tell before the hit, the lead's row of 5:41 PM MT): this clause named `tell` among the states the cut is laid
    // for, when no shape of the Greatsword was ever in that phase; the weapons builder now lists one, and it is not the cut (weapons.test.ts holds that).
    for (const state of ['live', undefined]) {
      const cut = run(paint, item({ ...WEDGE, state } as Partial<WorldItem>), 100);
      expect(cut.shapes).toEqual([]);
    }
    expect(seen.map((s) => s.who)).toEqual(['greatsword', 'greatsword']);
    expect(run(paint, item({ ...WEDGE, state: 'tell' }), 100).shapes).toEqual([]);
    expect(seen.length).toBe(2);
    // another geometry under the same look and word: nothing
    expect(run(paint, item({ ...WEDGE, shape: 'circle', state: REACH_STATE }), 100).shapes).toEqual([]);
  });
  // RESTATED Dec 6, 2026 for the lead's ruling of 2:14 PM MT (the sides softened near him): before, every layer stood AT the rules' point; now a layer's
  // point may stand forward of it on the wedge's middle line, and what is asked is what was meant: nothing of any layer outside the rules' wedge.
  it('lies inside the wedge of the rules, every layer: its point on the middle line at or before the rules\' point, no further than the rules\' radius, no wider than its half angle', () => {
    const l = run(greatswordReach(lightLeft), item({ ...WEDGE, state: REACH_STATE }), 103).shapes;
    for (const s of l) {
      expect(s.shape).toBe('sector');
      expect(s.sx).toBe(s.sy);
      expect(s.p1 ?? 0).toBe(0);
      const f = forward(s);
      expect(f.off).toBeLessThanOrEqual(1e-12);
      expect(f.along).toBeGreaterThanOrEqual(-1e-12);
      // a round about a point set forward by `along` lies in the rules' round when its radius is no more than the rest
      expect(f.along + s.sx).toBeLessThanOrEqual(WEDGE.size + 1e-12);
      // the layer's own two sides, both inside the rules' two sides (a wedge whose point lies on the middle line and whose sides turn no wider lies in the rules' wedge)
      expect(s.rot + s.p0!).toBeLessThanOrEqual(WEDGE.angle + WEDGE.arc + 1e-12);
      expect(s.rot - s.p0!).toBeGreaterThanOrEqual(WEDGE.angle - WEDGE.arc - 1e-12);
    }
    // and by places: a place just outside the rules' wedge (beyond a side, beyond the rim, behind the point) lies in no layer
    const out = WEDGE.size / 500;
    for (let k = 1; k <= 40; k++) {
      const far = (WEDGE.size * k) / 40;
      for (const sign of [-1, 1]) {
        const a = WEDGE.angle + sign * WEDGE.arc;
        const x = WEDGE.x + Math.cos(a) * far - sign * Math.sin(a) * out, y = WEDGE.y + Math.sin(a) * far + sign * Math.cos(a) * out;
        // (x, y) is `out` beyond the side, on the far side of it from the middle
        expect(l.filter((s) => inLayer(s, x, y)).length).toBe(0);
      }
      const b = WEDGE.angle + WEDGE.arc * ((2 * k) / 40 - 1);
      expect(l.filter((s) => inLayer(s, WEDGE.x + Math.cos(b) * (WEDGE.size + out), WEDGE.y + Math.sin(b) * (WEDGE.size + out))).length).toBe(0);
    }
    expect(l.filter((s) => inLayer(s, WEDGE.x - Math.cos(WEDGE.angle) * out, WEDGE.y - Math.sin(WEDGE.angle) * out)).length).toBe(0);
    // and it reaches the rules' rim, the rules' point and both of the rules' sides: the fill is the whole wedge, not a smaller one
    expect(Math.max(...l.map(rim))).toBeCloseTo(WEDGE.size, 12);
    expect(Math.min(...l.map((s) => forward(s).along))).toBeCloseTo(0, 12);
    expect(Math.max(...l.map((s) => s.rot + s.p0!))).toBeCloseTo(WEDGE.angle + WEDGE.arc, 12);
    expect(Math.min(...l.map((s) => s.rot - s.p0!))).toBeCloseTo(WEDGE.angle - WEDGE.arc, 12);
  });
  // The lead's ruling of Dec 6, 2026, 2:14 PM MT on the sheet of the palest paving: "YOUR PICK YES: the fill at 0.5, one setting, no line." Before: 0.32 (10:35 AM).
  it('its strength where the layers lie over each other is the ruled 0.5, from the first live step to the last', () => {
    expect(REACH.alpha).toBe(0.5);
    for (const now of [100, 103, 107]) expect(stacked(run(greatswordReach(lightLeft), item({ ...WEDGE, state: REACH_STATE, t: (now - 100) / 7 }), now).shapes)).toBeCloseTo(REACH.alpha, 12);
  });
  it("goes out with the cut's light and is never laid after it", () => {
    const gone = item({ ...WEDGE, state: REACH_STATE, t: 1, endAt: 107, keptUntil: 113 });
    const span = (107 - 100 + 1) * AFTER.share;
    expect(stacked(run(greatswordReach(lightLeft), gone, 107).shapes)).toBeCloseTo(REACH.alpha, 12);
    const half = stacked(run(greatswordReach(lightLeft), gone, 107 + span / 2).shapes);
    expect(half).toBeCloseTo(REACH.alpha * lightLeft(gone, { now: 107 + span / 2 }), 12);
    expect(half).toBeLessThan(REACH.alpha);
    expect(run(greatswordReach(lightLeft), gone, 107 + span).shapes).toEqual([]);
    expect(run(greatswordReach(lightLeft), gone, 113).shapes).toEqual([]);
  });
  it('no ruled line: many thin layers, none stronger than a thirtieth, their sides and their rims spread evenly over the soft band', () => {
    const l = run(greatswordReach(lightLeft), item({ ...WEDGE, state: REACH_STATE }), 103).shapes;
    expect(l.length).toBe(REACH.layers);
    expect(REACH.layers).toBeGreaterThanOrEqual(12);
    for (const s of l) expect(s.alpha).toBeLessThanOrEqual(1 / 30);
    // every layer wears ONE made shape (one half angle): the scene makes a sector's shape for each half angle asked
    expect(new Set(l.map((s) => s.p0)).size).toBe(1);
    // the sides: the layers' own sides step evenly from the rules' side inward, over twice `softRad`
    const sides = l.map((s) => WEDGE.angle + WEDGE.arc - (s.rot + s.p0!)).sort((a, b) => a - b);
    const step = (2 * REACH.softRad) / (REACH.layers - 1);
    sides.forEach((v, i) => expect(v).toBeCloseTo(i * step, 9));
    // the rim: the layers' rims on the middle line step evenly from the rules' radius inward, over `softR` of it
    const rims = l.map((s) => (WEDGE.size - rim(s)) / WEDGE.size).sort((a, b) => a - b);
    rims.forEach((v, i) => expect(v).toBeCloseTo((i * REACH.softR) / (REACH.layers - 1), 9));
  });
  // The lead's ruling of Dec 6, 2026, 2:14 PM MT: "REACH.softRad is widened until no ruled line shows at 300 percent near him (10:35 AM (a) stands)".
  // MEASURED on stills of that afternoon (the fill at 0.5, the computer): with the softening by an angle alone, at 0.06, 0.12, 0.2 and 0.3, a ruled corner
  // stood beside the horse each time: a band as wide as an angle by the distance from him is nothing at his feet. So the layers' points are set FORWARD.
  it('no ruled line NEAR HIM: the layers\' points are set forward along the middle line, evenly from the rules\' point over `softNear` of the radius; the two layers turned as far one way as the other stand next to each other', () => {
    expect(REACH.softNear).toBeGreaterThan(0);
    const l = run(greatswordReach(lightLeft), item({ ...WEDGE, state: REACH_STATE }), 103).shapes;
    const along = l.map((s) => forward(s).along / WEDGE.size);
    [...along].sort((a, b) => a - b).forEach((v, i) => expect(v).toBeCloseTo((i * REACH.softNear) / (REACH.layers - 1), 9));
    // neither side is set further in than the other by more than one place
    for (let i = 0; i < l.length / 2; i++) {
      const a = l[i]!, b = l[l.length - 1 - i]!;
      expect(a.rot - WEDGE.angle).toBeCloseTo(-(b.rot - WEDGE.angle), 12);
      expect(Math.abs(forward(a).along - forward(b).along)).toBeCloseTo((WEDGE.size * REACH.softNear) / (REACH.layers - 1), 9);
    }
  });
  // RESTATED Dec 6, 2026, 2:59 PM MT, and said so in the report: this test first held "a tenth of the radius from his point, no step gathers more than
  // an eighth of the layers". With `softRad` widened to 0.15 one step there gathers four of the twenty-four, and a count of my own (the layers' own
  // geometry, every stride of dealing the points and a golden one) finds five or six in one step somewhere along a side under EVERY order: two
  // softenings of 24 layers cross somewhere. The stills show no line there at 300 percent. So the count by places is a guard against the two
  // softenings falling onto ONE line (the points dealt in the layers' own order gather 18 in a step), not a measure of what the eye sees.
  it('no ruled line NEAR HIM, by places: from a twentieth of the radius to seven tenths of it from his point, walking in across either side in steps of a two hundredth of the radius, no step gathers more than a quarter of the layers; nor more than an eighth walking out from his point along the middle', () => {
    const l = run(greatswordReach(lightLeft), item({ ...WEDGE, state: REACH_STATE }), 103).shapes;
    const most = REACH.layers / 8, pace = WEDGE.size / 200;
    for (const far of [0.05, 0.1, 0.2, 0.3, 0.5, 0.7]) for (const sign of [-1, 1]) {
      const a = WEDGE.angle + sign * WEDGE.arc;
      // the place on the rules' side this share of the radius out, and the way in from it (square to the side, towards the middle)
      const sx = WEDGE.x + Math.cos(a) * WEDGE.size * far, sy = WEDGE.y + Math.sin(a) * WEDGE.size * far;
      const ix = sign * Math.sin(a), iy = -sign * Math.cos(a);
      let before = 0;
      for (let k = 1; k <= 80; k++) {
        const count = l.filter((s) => inLayer(s, sx + ix * pace * (k - 0.5), sy + iy * pace * (k - 0.5))).length;
        expect(count - before).toBeLessThanOrEqual(REACH.layers / 4);
        before = count;
      }
    }
    let before = 0;
    for (let k = 1; k <= 40; k++) {
      const count = l.filter((s) => inLayer(s, WEDGE.x + Math.cos(WEDGE.angle) * pace * (k - 0.5), WEDGE.y + Math.sin(WEDGE.angle) * pace * (k - 0.5))).length;
      expect(count - before).toBeLessThanOrEqual(most);
      before = count;
    }
    expect(before).toBe(REACH.layers);
  });
  // The same ruling, the second half: MEASURED on stills of Dec 6, 2026, 2:50 to 2:54 PM MT (the computer, the palest paving, the fill at 0.5, the
  // layers' points set forward as above, looked at at 300 and 400 percent): with `softRad` at 0.06 the upright side behind his plume still read as a
  // ruled line, at 0.12 as a faint one, at 0.15 and 0.2 as none. So `softRad` is widened as ruled, to the least of those.
  it('no ruled line FURTHER OUT: `softRad` is widened; at half the radius, walking in across either side, the layers are not all gathered before a sixth of the radius', () => {
    const l = run(greatswordReach(lightLeft), item({ ...WEDGE, state: REACH_STATE }), 103).shapes;
    const pace = WEDGE.size / 200;
    for (const sign of [-1, 1]) {
      const a = WEDGE.angle + sign * WEDGE.arc;
      const sx = WEDGE.x + Math.cos(a) * WEDGE.size * 0.5, sy = WEDGE.y + Math.sin(a) * WEDGE.size * 0.5;
      const ix = sign * Math.sin(a), iy = -sign * Math.cos(a);
      let all = 0;
      for (let k = 1; k <= 120 && all === 0; k++) if (l.filter((s) => inLayer(s, sx + ix * pace * k, sy + iy * pace * k)).length === l.length) all = k;
      expect(all).toBeGreaterThan(0);
      expect(all * pace).toBeGreaterThanOrEqual(WEDGE.size / 6);
    }
    expect(REACH.softRad).toBeGreaterThanOrEqual(0.15);
    // the wedge is still a wedge: the sides' soft bands leave over a third of the half angle whole in the middle
    expect(2 * REACH.softRad).toBeLessThan((2 * WEDGE.arc) / 3);
  });
  // MEASURED on the stills of Dec 6, 2026 (out/work/build_*, step 10 of the cut): sixteen layers of a fading fill were each so weak that the glass's
  // 256 levels rounded their red and green away and kept their blue: the fill went out BLUE. So a fading fill wears fewer layers, none weaker than `least`.
  it('fading, no layer is weaker than `least` (a weaker one is lost in the rounding of the glass and the steel turns blue): fewer layers, the same strength, the same soft band', () => {
    expect(REACH.least).toBeGreaterThan(0);
    expect(1 - Math.pow(1 - REACH.least, REACH.layers)).toBeLessThanOrEqual(REACH.alpha);
    const gone = item({ ...WEDGE, state: REACH_STATE, t: 1, endAt: 107, keptUntil: 113 });
    const span = (107 - 100 + 1) * AFTER.share;
    let before = REACH.layers + 1;
    for (const share of [0, 0.2, 0.4, 0.6, 0.8, 0.9, 0.97]) {
      const now = 107 + span * share;
      const l = run(greatswordReach(lightLeft), gone, now).shapes;
      const whole = REACH.alpha * lightLeft(gone, { now });
      expect(stacked(l)).toBeCloseTo(whole, 12);
      expect(l.length).toBeGreaterThanOrEqual(1);
      expect(l.length).toBeLessThanOrEqual(before);
      before = l.length;
      if (l.length > 1) for (const sh of l) expect(sh.alpha).toBeGreaterThanOrEqual(REACH.least);
      else expect(l[0]!.alpha).toBeCloseTo(whole, 12);
      // the soft band is the same: the outermost sides reach the rules' sides, the longest layer the rules' rim; one layer stands on the middle
      const sides = l.map((sh) => WEDGE.angle + WEDGE.arc - (sh.rot + sh.p0!));
      if (l.length > 1) { expect(Math.min(...sides)).toBeCloseTo(0, 9); expect(Math.max(...sides)).toBeCloseTo(2 * REACH.softRad, 9); }
      else expect(sides[0]).toBeCloseTo(REACH.softRad, 9);
      expect(Math.max(...l.map(rim))).toBeCloseTo(WEDGE.size, 9);
      for (const sh of l) { expect(rim(sh)).toBeLessThanOrEqual(WEDGE.size + 1e-9); expect(rim(sh)).toBeGreaterThanOrEqual(WEDGE.size * (1 - REACH.softR) - 1e-9); }
      // and the points: none behind the rules' point, none further forward than `softNear` of the radius; one layer alone stands on the rules' point
      for (const sh of l) { expect(forward(sh).along).toBeGreaterThanOrEqual(-1e-12); expect(forward(sh).along).toBeLessThanOrEqual(WEDGE.size * REACH.softNear + 1e-9); }
      if (l.length === 1) expect(forward(l[0]!).along).toBeCloseTo(0, 12);
    }
    expect(before).toBe(1);
  });
  it('a wedge narrower than its soft band is still inside the rules: the layers stand on its middle line', () => {
    const thin = item({ ...WEDGE, arc: REACH.softRad / 2, state: REACH_STATE });
    for (const s of run(greatswordReach(lightLeft), thin, 103).shapes) {
      expect(s.rot + s.p0!).toBeLessThanOrEqual(WEDGE.angle + thin.arc + 1e-12);
      expect(s.rot - s.p0!).toBeGreaterThanOrEqual(WEDGE.angle - thin.arc - 1e-12);
    }
  });
  it('the evolved cut all the way round is a whole round: no side to soften, the rim alone', () => {
    const l = run(greatswordReach(lightLeft), item({ ...WEDGE, arc: Math.PI, state: REACH_STATE }), 103).shapes;
    expect(l.length).toBe(REACH.layers);
    for (const s of l) expect(s.p0).toBe(Math.PI);
    // a round has no side and no way: every layer stands on the rules' point
    for (const s of l) expect([s.x, s.y]).toEqual([WEDGE.x, WEDGE.y]);
    expect(stacked(l)).toBeCloseTo(REACH.alpha, 12);
  });
  it('the round AS THE RULES GIVE IT, a rounding short of the half turn, is the whole round too: no soft side, no wedge of ground left bare (row O2983)', () => {
    // src/sim/weapons/greatsword.ts l.89 to l.92: lo = facing, hi = facing + TURN, dir = (lo + hi) / 2, halfAngle = (hi - lo) / 2
    const facing = (3 * Math.PI) / 4;
    const hi = facing + Math.PI * 2;
    const half = (hi - facing) / 2;
    // the premise, or this test proves nothing: at this facing the rules' half angle falls short of the half turn
    expect(half).toBeLessThan(Math.PI);
    const l = run(greatswordReach(lightLeft), item({ ...WEDGE, angle: (facing + hi) / 2, arc: half, state: REACH_STATE }), 103).shapes;
    expect(l.length).toBe(REACH.layers);
    for (const s of l) expect(s.p0).toBe(Math.PI);
    for (const s of l) expect([s.x, s.y]).toEqual([WEDGE.x, WEDGE.y]);
    expect(new Set(l.map((s) => s.rot)).size).toBe(1);
    expect(stacked(l)).toBeCloseTo(REACH.alpha, 12);
    // and a wedge that IS short of the round, by more than a rounding, keeps its two soft sides
    const wide = run(greatswordReach(lightLeft), item({ ...WEDGE, arc: Math.PI - REACH.softRad, state: REACH_STATE }), 103).shapes;
    for (const s of wide) expect(s.p0).toBeLessThan(Math.PI);
    expect(new Set(wide.map((s) => s.rot)).size).toBe(REACH.layers);
  });
  it("is the cut's own pale steel: no red in it (blue over green over red), one colour, no rim", () => {
    const l = run(greatswordReach(lightLeft), item({ ...WEDGE, state: REACH_STATE }), 103).shapes;
    expect(new Set(l.map((s) => s.colour))).toEqual(new Set([REACH.colour]));
    const r = (REACH.colour >> 16) & 255, g = (REACH.colour >> 8) & 255, b = REACH.colour & 255;
    expect(b).toBeGreaterThanOrEqual(g);
    expect(g).toBeGreaterThan(r);
    expect(r).toBeGreaterThan(200);
    // no rim: no ring is laid, and no layer is stronger than another
    expect(l.filter((s) => s.shape !== 'sector')).toEqual([]);
    expect(new Set(l.map((s) => s.alpha)).size).toBe(1);
  });
  it('is the same under every Effect brightness (my PICK: it says where the blow lands; the light of the cut is what the player dims)', () => {
    const a = run(lineOf('greatsword', [], bright), item({ ...WEDGE, state: REACH_STATE }), 103).shapes;
    const b = run(lineOf('greatsword', [], dim), item({ ...WEDGE, state: REACH_STATE }), 103).shapes;
    expect(b).toEqual(a);
  });
  it('lays nothing for a wedge with no radius or no angle', () => {
    expect(run(greatswordReach(lightLeft), item({ ...WEDGE, size: 0, state: REACH_STATE }), 103).shapes).toEqual([]);
    expect(run(greatswordReach(lightLeft), item({ ...WEDGE, arc: 0, state: REACH_STATE }), 103).shapes).toEqual([]);
  });
});

// a lane of the Lance as the scene lists it: from the knight to the far end's middle, its HALF width, its ticks
const LANE = { look: 'knight_lance', shape: 'capsule', x: 1, y: 2, x2: 1 + 3.2, y2: 2 + 2.4, size: 0.3, stateSince: 200, until: 211 } as const;
const laneLength = Math.hypot(LANE.x2 - LANE.x, LANE.y2 - LANE.y);
const laneRot = Math.atan2(LANE.y2 - LANE.y, LANE.x2 - LANE.x);
/** Where a layer of the band begins and ends along the lane, from the lane's near end, and how far its middle lies off the lane's line (0 wanted). */
const ends = (s: Shape): { near: number; far: number; off: number } => {
  const ux = Math.cos(laneRot), uy = Math.sin(laneRot), dx = s.x - LANE.x, dy = s.y - LANE.y;
  const mid = dx * ux + dy * uy;
  return { near: mid - s.sx / 2, far: mid + s.sx / 2, off: Math.abs(dx * uy - dy * ux) };
};

describe("the Lance's held light: a pale band of the lane's own width", () => {
  const band = lanceBand(() => true);
  it('nothing before the blow: the shape of the wind-up lays no band', () => {
    expect(run(lineOf('knight_lance'), item({ ...LANE, state: 'tell' }), 195).shapes).toEqual([]);
  });
  it('while the thrust is live the band lies behind the point: from the near end as far as the point has gone, along the lane, as wide as the lane', () => {
    for (const t of [0, LANCE.outBy / 2, LANCE.outBy, 1]) {
      const it0 = item({ ...LANE, state: 'live', t });
      const l = run(band, it0, 200 + t * 11).shapes;
      expect(l.length).toBe(REACH.bandLayers);
      const out = lanceOutL(it0);
      for (const s of l) {
        expect(s.shape).toBe('box');
        expect(s.rot).toBeCloseTo(laneRot, 12);
        expect(s.sy).toBeLessThanOrEqual(LANE.size * 2 + 1e-12);
        expect(s.sx).toBeLessThanOrEqual(out + 1e-12);
        // its middle on the lane's middle line; its near end on the lane's near end or after it, never before
        expect(ends(s).off).toBeLessThan(1e-9);
        expect(ends(s).near).toBeGreaterThanOrEqual(-1e-9);
      }
      expect(Math.max(...l.map((s) => s.sy))).toBeCloseTo(LANE.size * 2, 12);
      // the widest layer begins on the lane's near end itself: the band is as long as the thrust
      expect(Math.min(...l.map((s) => ends(s).near))).toBeCloseTo(0, 9);
      // the longest layer goes as far as the point has gone while the point is on the lane; past the lane's far end the layers stand inside the round end (the test below)
      if (out <= laneLength) expect(Math.max(...l.map((s) => ends(s).far))).toBeCloseTo(out, 9);
      else expect(Math.max(...l.map((s) => ends(s).far))).toBeGreaterThan(laneLength);
    }
    // once the point is out, the band is as long as the hit: the lane and its round end
    expect(lanceOutL(item({ ...LANE, t: 1 }))).toBeCloseTo(laneLength + LANE.size * LANCE.cap, 12);
  });
  // MEASURED on the drawn stills of Dec 6, 2026, 2:40 PM MT (t54_sheet.py, the computer, both floors): 378 and 335 px of the band lay OUTSIDE the rules'
  // lane, at the two corners of its far end: the widest layer was a box as long as the whole hit, and the rules' lane ends round. A light where the
  // thrust does not hit is not the reach.
  it('NO PAINT OUTSIDE THE RULES\' LANE: every corner of every layer lies inside the capsule, at every share of the thrust\'s life; and no layer is shorter than it need be', () => {
    const ux = Math.cos(laneRot), uy = Math.sin(laneRot);
    for (const t of [0, LANCE.outBy / 4, LANCE.outBy / 2, (3 * LANCE.outBy) / 4, LANCE.outBy, 1]) {
      const it0 = item({ ...LANE, state: 'live', t });
      const out = lanceOutL(it0);
      const l = run(band, it0, 200 + t * 11).shapes;
      expect(l.length).toBeGreaterThan(0);
      for (const s of l) {
        for (const end of [-1, 1]) for (const side of [-1, 1]) {
          const cx = s.x + (ux * end * s.sx) / 2 - (uy * side * s.sy) / 2, cy = s.y + (uy * end * s.sx) / 2 + (ux * side * s.sy) / 2;
          const along = Math.min(laneLength, Math.max(0, (cx - LANE.x) * ux + (cy - LANE.y) * uy));
          expect(Math.hypot(cx - (LANE.x + ux * along), cy - (LANE.y + uy * along))).toBeLessThanOrEqual(LANE.size + 1e-9);
        }
        // as long as it may be: either as far as its share of the soft far end allows, or with its far corners ON the round end
        const less = 1 - s.sy / (LANE.size * 2);
        const round = laneLength + Math.sqrt(Math.max(0, LANE.size * LANE.size - (s.sy / 2) * (s.sy / 2)));
        expect(ends(s).far).toBeCloseTo(Math.min(out - LANE.size * less, round), 9);
      }
    }
  });
  // SEEN on the game's own stills of Dec 10, 2026 (assets-src/fx-curse/proof, the iPad and the sideways phone, the Knight's Lance, plain): "a pale square
  // patch with a hard upright edge lies about the start of the thrust at the hooves" (visible seam or edge). Every layer began on ONE line, the lane's
  // near end, at his place: the band's two sides and its far end were soft and its near end was a ruled line under the horse. And a kept band lies where
  // the thrust was while he rides on: its near end then stands in the open.
  it('NO RULED LINE AT HIS HOOVES: no two layers begin on one line; each begins after the lane\'s near end by its own share of the soft band of the half width, as it ends before the far end: all four sides soft alike', () => {
    for (const t of [LANCE.outBy / 2, LANCE.outBy, 1]) {
      const l = run(band, item({ ...LANE, state: 'live', t }), 200 + t * 11).shapes;
      expect(l.length).toBe(REACH.bandLayers);
      const byWide = [...l].sort((p, q) => q.sy - p.sy);
      byWide.forEach((s, i) => expect(ends(s).near).toBeCloseTo((LANE.size * REACH.bandSoft * i) / (REACH.bandLayers - 1), 9));
      const nears = byWide.map((s) => ends(s).near);
      expect(new Set(nears.map((v) => v.toFixed(9))).size).toBe(REACH.bandLayers);
      // no stretch of a twentieth of the half width holds the beginnings of more than a quarter of the layers
      for (const from of nears) expect(nears.filter((e) => e >= from && e < from + LANE.size / 20).length).toBeLessThanOrEqual(REACH.bandLayers / 4);
      // the near end is as soft as a side: the narrowest layer begins as far in from the near end as its side lies in from the lane's side
      const last = byWide[byWide.length - 1]!;
      expect(ends(last).near).toBeCloseTo(LANE.size - last.sy / 2, 9);
    }
  });
  it('the strength where every layer lies is the same as before: the near end is softened, the band is not weakened', () => {
    const l = run(band, item({ ...LANE, state: 'live', t: 1 }), 211).shapes;
    expect(stacked(l)).toBeCloseTo(REACH.alpha * REACH.band, 6);
    // and every layer still lies over the lane's middle: from the soft band's end at the near end to the soft band's start at the far end
    for (const s of l) {
      expect(ends(s).near).toBeLessThanOrEqual(LANE.size * REACH.bandSoft + 1e-9);
      expect(ends(s).far).toBeGreaterThanOrEqual(laneLength - 1e-9);
    }
  });
  it('stands at the fill\'s own strength (the lead\'s ruling of Dec 6, 2026, 12:03 PM MT: on the palest paving the band at three quarters is "NOT found by my eye ... SO ... REACH.band 1 (the fill s own strength), one setting, inside the bound")', () => {
    expect(REACH.band).toBe(1);
    expect(stacked(run(band, item({ ...LANE, state: 'live', t: 1 }), 211).shapes)).toBeCloseTo(REACH.alpha, 12);
  });
  it('is never stronger than the Greatsword\'s fill, and whole from the first live step', () => {
    expect(REACH.band).toBeLessThanOrEqual(1);
    for (const t of [0, 0.5, 1]) {
      const a = stacked(run(band, item({ ...LANE, state: 'live', t }), 200 + t * 11).shapes);
      expect(a).toBeCloseTo(REACH.alpha * REACH.band, 12);
      // To the last place of the test's own sum of the layers (a product a layer): the sum may stand a last place over the fill's own strength.
      expect(a).toBeLessThanOrEqual(REACH.alpha + 1e-12);
    }
  });
  it('held after the last live step: it fades evenly over the steps the scene keeps the lane, and is gone after the last of them', () => {
    const kept = item({ ...LANE, state: 'live', t: 1, endAt: 211, keptUntil: 219 });
    const whole = REACH.alpha * REACH.band;
    const at = (now: number): number => stacked(run(band, kept, now).shapes);
    expect(at(211)).toBeCloseTo(whole, 12);
    let before = whole;
    for (let now = 212; now <= 219; now++) {
      const a = at(now);
      expect(a).toBeLessThan(before);
      expect(a).toBeGreaterThan(0);
      expect(a).toBeCloseTo(whole * (1 - (now - 211) / (219 - 211 + 1)), 12);
      before = a;
    }
    expect(run(band, kept, 220).shapes).toEqual([]);
    expect(keptLeft(kept, { now: 215 })).toBeCloseTo(1 - 4 / 9, 12);
    // a lane the scene keeps no step: nothing after its last live step
    expect(run(band, item({ ...LANE, t: 1, endAt: 211 }), 212).shapes).toEqual([]);
    expect(keptLeft(item({ ...LANE }), { now: 205 })).toBe(1);
  });
  it('fading, no layer of the band is weaker than `least`: fewer layers, the same strength, down to one on the last kept step (MEASURED: twelve layers of the last kept step laid no paint at all)', () => {
    const kept = item({ ...LANE, state: 'live', t: 1, endAt: 211, keptUntil: 219 });
    let before = REACH.bandLayers + 1;
    for (let now = 211; now <= 219; now++) {
      const l = run(band, kept, now).shapes;
      const whole = REACH.alpha * REACH.band * keptLeft(kept, { now });
      expect(stacked(l)).toBeCloseTo(whole, 12);
      expect(l.length).toBeGreaterThanOrEqual(1);
      expect(l.length).toBeLessThanOrEqual(before);
      before = l.length;
      if (l.length > 1) for (const sh of l) expect(sh.alpha).toBeGreaterThanOrEqual(REACH.least);
      // the widest layer is the lane's own width, whatever the count
      expect(Math.max(...l.map((sh) => sh.sy))).toBeCloseTo(LANE.size * 2, 9);
      if (l.length > 1) expect(Math.min(...l.map((sh) => sh.sy))).toBeCloseTo(LANE.size * 2 * (1 - REACH.bandSoft), 9);
    }
    expect(before).toBeLessThan(REACH.bandLayers);
  });
  it('does not turn or travel after the last live step: the kept band is laid where the item lies, read from the item alone', () => {
    const kept = item({ ...LANE, state: 'live', t: 1, endAt: 211, keptUntil: 219 });
    // the band's own outline is its widest layer; a fading band wears fewer layers, and every one of them lies on the same line: the widest from the
    // same near end, the lane's own, the others after it by no more than the soft band (NO RULED LINE AT HIS HOOVES, above)
    const outline = (now: number) => { const l = run(band, kept, now).shapes; const w = l.reduce((m, s) => (s.sy > m.sy ? s : m)); return { w: [w.x, w.y, w.sx, w.sy, w.rot], rots: new Set(l.map((s) => s.rot)), wNear: ends(w).near, at: l.map((s) => ends(s)) }; };
    const first = outline(211);
    for (let now = 212; now <= 219; now++) {
      const o = outline(now);
      expect(o.w).toEqual(first.w);
      expect(o.rots).toEqual(first.rots);
      expect(o.wNear).toBeCloseTo(0, 9);
      for (const e of o.at) { expect(e.off).toBeLessThan(1e-9); expect(e.near).toBeGreaterThanOrEqual(-1e-9); expect(e.near).toBeLessThanOrEqual(LANE.size * REACH.bandSoft + 1e-9); }
    }
  });
  it('no ruled line: thin layers, each narrower and shorter than the one before, evenly; one pale steel, the Greatsword\'s', () => {
    const l = run(band, item({ ...LANE, state: 'live', t: 1 }), 211).shapes;
    expect(REACH.bandLayers).toBeGreaterThanOrEqual(10);
    for (const s of l) expect(s.alpha).toBeLessThanOrEqual(1 / 30);
    const wides = l.map((s) => s.sy).sort((a, b) => b - a);
    wides.forEach((v, i) => expect(v).toBeCloseTo(LANE.size * 2 * (1 - (REACH.bandSoft * i) / (REACH.bandLayers - 1)), 9));
    // each is shorter at the far end by its share of the half width, and none passes the lane's round end: so the far end is round and soft: no
    // stretch of a twentieth of the half width holds the ends of more than a quarter of the layers
    const out = lanceOutL(item({ ...LANE, t: 1 }));
    const byWide = [...l].sort((a, b) => b.sy - a.sy);
    byWide.forEach((s, i) => {
      const less = (REACH.bandSoft * i) / (REACH.bandLayers - 1);
      expect(ends(s).far).toBeCloseTo(Math.min(out - LANE.size * less, laneLength + LANE.size * Math.sqrt(1 - (1 - less) * (1 - less))), 9);
    });
    const fars = byWide.map((s) => ends(s).far);
    for (const from of fars) expect(fars.filter((e) => e >= from && e < from + LANE.size / 20).length).toBeLessThanOrEqual(REACH.bandLayers / 4);
    expect(new Set(l.map((s) => s.colour))).toEqual(new Set([REACH.colour]));
  });
  // The scene builder's row of Dec 6, 2026, 1:15 PM MT (agent/scene-t54 e4a4f23a, the lead's row of 12:16 PM for the short round): the Lance's
  // capsule is listed a SECOND time with the state `reach`, on the ground under the bodies and under the danger marks, "with every other word
  // the first's"; "on the item of state 'reach' the band alone; on the first item the thrust alone, no band".
  it('is laid for the item of the state `reach` and for no other; the thrust is laid for every other state and never for `reach`, live and kept', () => {
    const order: string[] = [];
    const spy = (who: string) => (): WorldPainter => () => { order.push(who); };
    const painters = {
      greatsword: spy('greatsword'), lance: spy('lance'), sunder: spy('sunder'), flail: spy('flail'), arrow: spy('arrow'), fireballBlast: spy('blast'), fireballFlight: spy('flight'),
      horn: spy('horn'), bulwark: spy('bulwark'), bell: spy('bell'), censer: spy('censer'), curse: spy('curse'), unbrokenWave: spy('unbrokenWave'), unbrokenBlock: spy('unbrokenBlock'), pyre: spy('pyre'), stone: spy('stone'),
      hatchet: spy('hatchet'), hatchetBurst: spy('hatchetBurst'), glaive: spy('glaive'), falcon: spy('falcon'), ray: spy('ray'), snare: spy('snare'), mire: spy('mire'), comet: spy('comet'), cathedralSmoke: spy('cathedralSmoke'), huntArrow: spy('huntArrow'), ice: spy('ice'), shatter: spy('shatter'), huntMark: spy('huntMark'), cathedralStar: spy('cathedralStar'), greatswordReach: spy('reach'), lanceBand: spy('band'),
    } as unknown as ShapePainters;
    const paint = shapeLines(painters, bright, FACTS).find((l) => l.look === 'knight_lance')!.painter;
    run(paint, item({ ...LANE, state: 'live', t: 0.5 }), 205);
    expect(order).toEqual(['lance']);
    order.length = 0;
    run(paint, item({ ...LANE, state: REACH_STATE, t: 0.5 }), 205);
    expect(order).toEqual(['band']);
    // kept: the thrust's light is gone before the band's (AFTER.share of its life); the band of the ground's item is still called
    order.length = 0;
    run(paint, item({ ...LANE, state: 'live', t: 1, endAt: 211, keptUntil: 219 }), 218);
    expect(order).toEqual([]);
    run(paint, item({ ...LANE, state: REACH_STATE, t: 1, endAt: 211, keptUntil: 219 }), 218);
    expect(order).toEqual(['band']);
    // the burst of the evolved line (a circle) has no band
    order.length = 0;
    run(paint, item({ ...LANE, shape: 'circle', state: 'live', stateSince: 200 }), 203);
    expect(order).toEqual(['sunder']);
  });
  it('lays nothing without a lane or a width', () => {
    expect(run(band, item({ ...LANE, x2: LANE.x, y2: LANE.y }), 205).shapes).toEqual([]);
    expect(run(band, item({ ...LANE, size: 0 }), 205).shapes).toEqual([]);
  });
});

describe('the lines of the game', () => {
  const frames: FrameBook = (name) => (name.startsWith(`${LANCE_PART}/`) ? { wL: 1, hL: 0.4, ax: 1, ay: 0.5 } : null);
  it('the Greatsword\'s line of the game fills the wedge of the state `reach` with no frame of the pack', () => {
    const paint = weaponLines(() => null).find((l) => l.look === 'greatsword')!.painter;
    const l = run(paint, item({ ...WEDGE, state: REACH_STATE }), 103);
    expect(stacked(l.shapes)).toBeCloseTo(REACH.alpha, 12);
    expect(l.pictures).toEqual([]);
  });
  it("the Lance's line of the game lays the thrust's pictures for the first item and the band alone for the ground's, and no band where the pack holds no thrust (a band with no thrust is no weapon)", () => {
    const withPack = weaponLines(frames).find((l) => l.look === 'knight_lance')!.painter;
    const live = run(withPack, item({ ...LANE, state: 'live', t: 0.5 }), 205);
    expect(live.shapes).toEqual([]);
    expect(live.pictures.length).toBeGreaterThan(0);
    const ground = run(withPack, item({ ...LANE, state: REACH_STATE, t: 0.5 }), 205);
    expect(ground.shapes.length).toBe(REACH.bandLayers);
    expect(ground.pictures).toEqual([]);
    const bare = weaponLines(() => null).find((l) => l.look === 'knight_lance')!.painter;
    expect(run(bare, item({ ...LANE, state: 'live', t: 0.5 }), 205)).toEqual({ shapes: [], pictures: [] });
    expect(run(bare, item({ ...LANE, state: REACH_STATE, t: 0.5 }), 205)).toEqual({ shapes: [], pictures: [] });
  });
});
