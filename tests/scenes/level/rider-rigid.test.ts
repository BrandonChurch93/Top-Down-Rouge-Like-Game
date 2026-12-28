import { expect, it } from 'vitest';
import type { PictureBend } from '../../../src/contracts/world';
import { recoilChart, type RecoilChart } from '../../../src/scenes/level/recoil';
import { mountedBowShot } from '../../../src/scenes/level/model';
import { run, runWhile, still, weaponFixture } from '../../sim/weapons/helper';

// Original knight key, in pixel-edge coordinates (not the trimmed common atlas).
// part.json: anchor and px/L; rig.json: collar, lance and gallop-4 lean.
type Point = readonly [number, number];
type Rect = readonly [number, number, number, number];
const W = 1245, H = 915, L = 924.75;
const seat: Point = [276, 579];
const helmY = -432 / 732 * (338 / 427);
const crown: Point = [276, 579 + helmY * L];
const collar: Point = [276 - 0.04 * L, 579 - 0.3082 * L];
const tip: Point = [276 + 1.0316 * L, 579 - 0.2368 * L];
// Opaque pixel centres, deliberately not the chart's control vertices.
const steel: Point[] = [[399.5, 209.5], [437.5, 215.5], [387.5, 251.5]];
const lance: Point[] = [[205.5, 480.5], [400.5, 450.5], [800.5, 421.5], [1100.5, 378.5]];
const full: Rect = [0, 0, 1, 1];
const eps = 0.003; // source px, including Float32 UV and position round trips
const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
const distance = (a: Point, b: Point) => Math.hypot(...sub(a, b));
const cross = (a: Point, b: Point) => a[0] * b[1] - a[1] * b[0];

// Read the indexed surface as a consumer would. Neither vertex order nor the
// choice of diagonal in a rigid region is part of this regression.
function read(chart: RecoilChart, side: number, rect: Rect) {
  const { uvs, positions, indices } = chart;
  expect(positions.length).toBe(uvs.length);
  expect(uvs.length % 2).toBe(0);
  expect(indices.length % 3).toBe(0);
  const [u0, v0, u1, v1] = rect;
  const src: Point[] = [], dst: Point[] = [];
  for (let i = 0; i < uvs.length; i += 2) {
    const u = uvs[i]!, v = uvs[i + 1]!;
    if (!(u >= u0 - eps / W && u <= u1 + eps / W && v >= v0 - eps / H && v <= v1 + eps / H))
      throw new Error('UV outside the requested source rectangle');
    src.push([u * W, v * H]);
    dst.push([positions[i]! * L, positions[i + 1]! * L]);
  }
  let area = 0, projected = 0;
  const faces: number[][] = [];
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i]!, b = indices[i + 1]!, c = indices[i + 2]!;
    if (Math.max(a, b, c) >= src.length) throw new Error('Missing chart vertex');
    const uv = cross(sub(src[b]!, src[a]!), sub(src[c]!, src[a]!));
    const xy = cross(sub(dst[b]!, dst[a]!), sub(dst[c]!, dst[a]!));
    // Mirroring reverses winding, not the intrinsic orientation of the map.
    if (!(side * uv * xy > 0)) throw new Error(`Fold or collapse at triangle ${i / 3}`);
    area += Math.abs(uv) / 2;
    projected += Math.abs(xy) / 2;
    faces.push([a, b, c]);
  }
  expect(Math.abs(area - W * H * (u1 - u0) * (v1 - v0))).toBeLessThan(0.5);

  function at(p: Point): Point {
    let hit: Point | undefined;
    for (const face of faces) {
      const a = face[0]!, b = face[1]!, c = face[2]!;
      const e = sub(src[b]!, src[a]!), f = sub(src[c]!, src[a]!), q = sub(p, src[a]!);
      const det = cross(e, f);
      const s = cross(q, f) / det, t = cross(e, q) / det;
      if (Math.min(1 - s - t, s, t) < -1e-8) continue;
      const x = dst[a]!, y = sub(dst[b]!, x), z = sub(dst[c]!, x);
      const mapped: Point = [x[0] + s * y[0] + t * z[0], x[1] + s * y[1] + t * z[1]];
      if (hit && distance(hit, mapped) > eps) throw new Error(`Split seam at ${p}`);
      hit = mapped;
    }
    if (!hit) throw new Error(`No triangle at ${p}`);
    return hit;
  }
  return { at, projected, src, dst };
}

function surface(side: number, lean: number, dx: number, dy: number, rect: Rect = full) {
  const bend: PictureBend = { seated: true, from: 0, to: helmY, dx, dy };
  return read(recoilChart(bend, side * W / L, H / L, side * lean, seat[0] / W, seat[1] / H, ...rect), side, rect);
}

it('drops a cancelled draw without a release cue', () => {
  const fx = weaponFixture('longbow', 1);
  const foe = still(fx, 3, 0);
  run(fx, 1);
  expect(mountedBowShot(fx.state, 0)?.pull).toBeGreaterThan(0);
  foe.targetable = false;
  runWhile(fx, () => fx.state.build.weapons[0]!.own['loosed'] === false);
  expect(mountedBowShot(fx.state, 0)).toBeUndefined();
});

const poses = [
  ['neutral', 0.11, 0, 0], ['down', 0, 0, 0.18], ['up', 0, 0, -0.18],
  ['lateral', 0, 0.18, 0], ['gallop', 0.11, -0.108, 0.144],
] as const;

for (const side of [-1, 1]) {
  it(`pulls the painted nock away from the grip and releases on the first arrow, facing ${side}`, () => {
    const fx = weaponFixture('longbow', 1);
    still(fx, side * 3, 0);
    run(fx, 1);
    const drawing = () => fx.state.build.weapons[0]!.own['loosed'] === false;
    let pull = 0;
    runWhile(fx, drawing, () => {
      const shot = mountedBowShot(fx.state, 0)!;
      expect(Math.cos(shot.angle)).toBeCloseTo(side);
      pull = shot.pull;
    });
    expect(pull).toBeGreaterThan(0.8);
    const release = mountedBowShot(fx.state, 0)!;
    expect(release.pull).toBe(0);
    expect(Math.cos(release.angle)).toBeCloseTo(side);
    // Nock and grip of the 93 x 158 carry key, measured at the gauntlets.
    const span = (bowPull: number) => {
      const bend: PictureBend = { seated: true, from: 0, to: helmY, dx: -side * bowPull * 0.04, dy: 0, bowPull };
      const chart = recoilChart(bend, side * 0.708625, 1.20549, 0, 0.401343, 0.60899);
      const { at } = read(chart, side, full);
      return distance(at([58 / 93 * W, 77 / 158 * H]), at([81 / 93 * W, 77 / 158 * H])) / L;
    };
    expect(span(pull) - span(release.pull)).toBeGreaterThan(0.07);
  });
  for (const [name, lean, dx, dy] of poses) it(`maps the original seated key: ${name}, facing ${side}`, () => {
    const { at, src, dst } = surface(side, lean, dx, dy);
    const cos = Math.cos(side * lean), sin = Math.sin(side * lean);
    function expected(p: Point, share: number): Point {
      const [x, y] = sub(p, seat);
      return [side * x * cos - y * sin + share * dx * L, side * x * sin + y * cos + share * dy * L];
    }
    if (name === 'neutral') {
      expect(Math.max(...src.map((p, i) => distance(dst[i]!, expected(p, 0))))).toBeLessThan(eps);
    }
    for (const p of [seat, [221.5, 588.5], [333.5, 601.5]] as Point[])
      expect(distance(at(p), expected(p, 0))).toBeLessThan(eps);
    expect(distance(at(crown), expected(crown, 1))).toBeLessThan(eps);
    expect(distance(at(collar), expected(collar, -0.3082 / helmY))).toBeLessThan(eps);
    expect(distance(at(tip), expected(tip, -0.2368 / helmY))).toBeLessThan(eps);
    // The neighbouring painted cape sample may flex within its attachment patch.
    const pin: Point = [244.5, 311.5];
    expect(distance(at(pin), expected(pin, -0.3082 / helmY))).toBeLessThanOrEqual(7.62 + eps);

    for (const group of [[crown, ...steel], [tip, ...lance]]) {
      const moved = group.map(at);
      for (let i = 0; i < group.length; i++) for (let j = 0; j < i; j++) {
        const error = distance(moved[i]!, moved[j]!) - distance(group[i]!, group[j]!);
        expect(Math.abs(error), `span ${group[j]} to ${group[i]}`).toBeLessThan(eps);
      }
    }
    // Signed spans at full downward recoil (-14.32 degrees, +0.023 radians).
    // Pair distances alone would accept a frozen piece or the opposite turn.
    if (name === 'down') {
      expect(distance(sub(at(steel[1]!), at(steel[0]!)), [side * 38.303343, -3.585239])).toBeLessThan(eps);
      expect(distance(sub(at(lance[3]!), at(lance[0]!)), [side * 897.109076, -81.389837])).toBeLessThan(eps);
    }
  });

  it(`clips without moving the original surface or opening a seam, facing ${side}`, () => {
    const whole = surface(side, 0.11, 0.108, 0.144);
    const u = 9 / 32, v = 1 / 2; // exact Float32 cuts through the helm, joints and weapon
    let sum = 0;
    for (const [left, right] of [[0, u], [u, 1]] as const) {
      for (const [top, bottom] of [[0, v], [v, 1]] as const) {
        const piece = surface(side, 0.11, 0.108, 0.144, [left, top, right, bottom]);
        sum += piece.projected;
        const seam: Point[] = [[u * W, v * H]];
        for (const t of [0.1, 0.5, 0.9]) {
          seam.push([u * W, (top + t * (bottom - top)) * H], [(left + t * (right - left)) * W, v * H]);
        }
        for (const p of seam) expect(distance(piece.at(p), whole.at(p)), `cut at ${p}`).toBeLessThan(eps);
      }
    }
    // Projection may change area under recoil. Partitioning that projection may not.
    expect(Math.abs(sum - whole.projected)).toBeLessThan(0.5);
  });
}
