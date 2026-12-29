import type { PictureBend } from '../../contracts/world';

/** Local world-L offsets from picture position; UVs refer to the entire original frame. */
export interface RecoilChart {
  positions: Float32Array;
  uvs: Float32Array;
  indices: Uint32Array;
}

// The seated knight's untrimmed key. Offsets in L are the collar and lance marks of
// world/rider/rig.json, measured from the seat. Keep the same shares as the painter.
const WIDTH = 1245, HEIGHT = 915, PX = 924.75;
const SEAT_X = 276, SEAT_Y = 579;
const HELM_Y = (-432 / 732) * (338 / 427);
const HEAD_Y = SEAT_Y + PX * HELM_Y;
const TIP_X = SEAT_X + PX * 1.0316, TIP_Y = SEAT_Y - PX * 0.2368;
const TIP_SHARE = -0.2368 / HELM_Y, COLLAR_SHARE = -0.3082 / HELM_Y;

type Part = 'helm' | 'collar' | 'lance' | 'seat' | 'waist';
interface Pin { x: number; y: number; part: Part }
interface Vertex { x: number; y: number; dx: number; dy: number }

// One indexed triangulation for all passes, including the transparent space between
// the butt of the lance and the seat. The rigid infills use the very same seam indices.
function restChart() {
  const pins: Pin[] = [];
  const faces: number[][] = [];
  const pin = (part: Part, x: number, y: number) => pins.push({ x, y, part }) - 1;
  const row = (part: Part, points: [number, number][]) => points.map(([x, y]) => pin(part, x, y));
  const u = row('helm', [
    [0, 232], [140, 232], [180, 224], [205, 207], [240, 190], [285, 207], [337, 245],
    [353, 272], [385, 318], [399, 324], [451, 341.125], [457, 337], [475, 301], [740, 230], [WIDTH, 100],
  ]);
  const r = row('collar', [[0, 375], [145, 340], [205, 315], [SEAT_X - PX * 0.04, SEAT_Y - PX * 0.3082]]);
  const v = row('lance', [
    [0, 442], [245, 420], [355, 420], [385, 409], [448, 404], [495, 415],
    [535, 399], [580, 381], [850, 350], [930, 338], [WIDTH, 338],
  ]);
  const w = row('lance', [
    [0, 526], [164, 525.75], [211.5, 509.55], [218.5, 508.55], [224.5, 507.55], [231.5, 506.55],
    [243, 505], [285, 487], [385, 484.6], [455, 488], [560, 478], [WIDTH, 475],
  ]);
  const z = row('seat', [
    [0, 610], [164, 596], [211, 579], [285, 579], [385, 579], [455, 579], [560, 579], [WIDTH, 579],
  ]);
  const q = pin('waist', 224, 535);
  const tl = pin('helm', 0, 0), tr = pin('helm', WIDTH, 0);
  const bl = pin('seat', 0, HEIGHT), br = pin('seat', WIDTH, HEIGHT);

  // Advance the upper (+) or lower (-) seam. All faces wind positively in source coordinates.
  function strip(a: number[], i: number, b: number[], j: number, path: string) {
    for (const step of path) {
      if (step === '+') {
        faces.push([a[i]!, a[i + 1]!, b[j]!]);
        i++;
      } else {
        faces.push([b[j + 1]!, b[j]!, a[i]!]);
        j++;
      }
    }
  }
  // The chin makes the cap concave. Bridge that turn from u[12], not a top corner.
  faces.push([tl, tr, u[5]!], [u[5]!, tr, u[12]!]);
  for (let i = 0; i < 5; i++) faces.push([tl, u[i + 1]!, u[i]!]);
  for (let i = 5; i < 11; i++) faces.push([u[12]!, u[i + 1]!, u[i]!]);
  for (let i = 12; i + 1 < u.length; i++) faces.push([tr, u[i + 1]!, u[i]!]);
  strip(u, 0, r, 0, '-+-+-++++++');
  strip(r, 0, v, 0, '-++-+-');
  strip(u, 8, v, 3, '++----+++--+-');
  faces.push([u[8]!, v[3]!, r[3]!]);

  // Rigid weapon: merge the two seams in increasing x, taking v first on ties.
  let path = '';
  for (let i = 1, j = 1; i < v.length || j < w.length;) {
    if (j === w.length || (i < v.length && pins[v[i]!]!.x <= pins[w[j]!]!.x)) {
      path += '+';
      i++;
    } else {
      path += '-';
      j++;
    }
  }
  strip(v, 0, w, 0, path);
  strip(w, 0, z, 0, '-+-+');
  const fan = [z[3]!, z[2]!, w[2]!, w[3]!, w[4]!, w[5]!, w[6]!, z[3]!];
  for (let i = 1; i < fan.length; i++) faces.push([fan[i - 1]!, fan[i]!, q]);
  strip(w, 6, z, 3, '++-+-+--+');
  for (let i = 0; i + 1 < z.length; i++) faces.push([z[i]!, z[i + 1]!, i < 3 ? bl : br]);
  faces.push([z[3]!, br, bl]);
  return { pins, faces };
}
const rest = restChart();

// Clip convex faces, not their bounding boxes. A cut edge has one canonical crossing
// even when two faces traverse it oppositely. Keep the polygon intact until the last
// cut, so no temporary fan diagonal can create a T-junction.
function clip(vertices: Vertex[], faces: number[][], axis: 'x' | 'y', bound: number, side: 1 | -1): number[][] {
  const result: number[][] = [];
  const crossings = new Map<number, number>();
  const stride = vertices.length;
  function crossing(i: number, j: number): number {
    const lo = Math.min(i, j), hi = Math.max(i, j);
    const key = lo * stride + hi;
    const found = crossings.get(key);
    if (found !== undefined) return found;
    const a = vertices[lo]!, b = vertices[hi]!;
    const t = (bound - a[axis]) / (b[axis] - a[axis]);
    const index = vertices.push({
      x: axis === 'x' ? bound : a.x + (b.x - a.x) * t,
      y: axis === 'y' ? bound : a.y + (b.y - a.y) * t,
      dx: a.dx + (b.dx - a.dx) * t, dy: a.dy + (b.dy - a.dy) * t,
    }) - 1;
    crossings.set(key, index);
    return index;
  }
  // A corner exactly on an earlier cut can differ by a few ulps after interpolation.
  for (const p of vertices) if (Math.abs(p[axis] - bound) < 1e-9) p[axis] = bound;
  for (const face of faces) {
    const kept: number[] = [];
    let a = face[face.length - 1]!;
    let da = (vertices[a]![axis] - bound) * side;
    for (const b of face) {
      const db = (vertices[b]![axis] - bound) * side;
      if (da * db < 0) kept.push(crossing(a, b));
      if (db >= 0) kept.push(b);
      a = b;
      da = db;
    }
    if (kept.length >= 3) result.push(kept);
  }
  return result;
}

// Preserve integral trim edges on the way back from normalized original-frame UVs.
function edge(value: number, size: number): number {
  const p = Math.max(0, Math.min(1, value)) * size;
  return Math.abs(p - Math.round(p)) < 1e-9 ? Math.round(p) : p;
}

// Mounted Longbow landmarks in L from the saddle. Pull the nock and glove together,
// leaving the bow tips, grip and helmet free of the string's displacement. Seat-relative
// positions keep the padded black edge aligned with the smaller colour key.
function bowChart(pull: number, sx: number, sy: number, ax: number, ay: number, dx: number, dy: number) {
  const width = Math.abs(sx);
  const xs = [-ax * width, -0.09, 0.10, 0.17, 0.31, (1 - ax) * width];
  const ys = [-ay * sy, -0.33, -0.21, -0.145, -0.09, 0.04, (1 - ay) * sy];
  const vertices: Vertex[] = [], faces: number[][] = [];
  for (const y of ys) for (const x of xs) {
    const share = Math.max(0, Math.min(1, y / HELM_Y));
    const glove = Math.max(0, Math.min(1, (x + 0.09) / 0.19, (0.31 - x) / 0.14));
    const tension = Math.max(0, 1 - Math.abs(y + 0.145) / 0.185);
    const i = vertices.length, n = xs.length;
    vertices.push({ x: (ax + x / width) * WIDTH, y: (ay + y / sy) * HEIGHT,
      dx: dx * share - pull * glove * tension * 0.095 * WIDTH / width, dy: dy * share });
    if (i >= n && i % n) faces.push([i - n - 1, i - n, i], [i - n - 1, i, i - 1]);
  }
  return { vertices, faces };
}

// The carried sword, guard and hands share the knight texture. Swing the
// steel as one rigid piece; only the short span of sleeve behind the glove
// takes the reach. All landmarks are relative to the saddle, including on
// the separately trimmed edge and safety light.
function swordChart(turn: number, sx: number, sy: number, ax: number, ay: number, dx: number, dy: number, reach: number) {
  const w = Math.abs(sx), gripX = .28, gripY = -.17;
  // Reach belongs only to the arm. A simultaneous hit bends the whole
  // torso, carrying the glove and rigid blade together at grip height.
  const extension = reach * WIDTH / w;
  const recoil = dx - extension;
  const c = Math.cos(turn), s = Math.sin(turn);
  const xs = [-ax * w, .07, .15, gripX, .31, (1 - ax) * w];
  const ys = [-ay * sy, -.245, -.205, gripY, -.11, -.07, (1 - ay) * sy];
  const vertices: Vertex[] = [], faces: number[][] = [];
  for (const y of ys) for (const x of xs) {
    const i = vertices.length, n = xs.length;
    const u = x - gripX, v = y - gripY;
    const steel = x > gripX || (x === gripX && y >= -.205 && y <= -.11);
    const glove = x === .15 && y >= -.205 && y <= -.11;
    const share = steel || glove ? gripY / HELM_Y : Math.max(0, Math.min(1, y / HELM_Y));
    vertices.push({ x: (ax + x / w) * WIDTH, y: (ay + y / sy) * HEIGHT,
      dx: recoil * share + (steel || glove ? extension : 0) + (steel ? ((c - 1) * u - s * v) * WIDTH / w : 0),
      dy: dy * share + (steel ? (s * u + (c - 1) * v) * HEIGHT / sy : 0) });
    if (i >= n && i % n) faces.push([i - n - 1, i - n, i], [i - n - 1, i, i - 1]);
  }
  return { vertices, faces };
}

// Keep face motion on the same clipped mesh as the underlying shoulder or hit bend.
function pinChart(bend: PictureBend, sy: number, ay: number, dx: number, dy: number) {
  const { columns: n, points } = bend.pins!;
  const faces: number[][] = [];
  const vertices = points.map(({ u, v, du, dv }, i) => {
    if (i >= n && i % n) faces.push([i-n-1, i-n, i], [i-n-1, i, i-1]);
    const t = bend.from === bend.to ? 0 : Math.max(0, Math.min(1, ((v-ay)*sy-bend.from)/(bend.to-bend.from)));
    return { x: u*WIDTH, y: v*HEIGHT, dx: du*WIDTH + dx*t, dy: dv*HEIGHT + dy*t };
  });
  return { vertices, faces };
}

/** Indexed strokes. Rotation already includes facing. The caller handles
 * the atlas and places the result at the picture anchor, with no further lean or scale. */
export function recoilChart(bend: PictureBend, sx: number, sy: number, rot: number, ax: number, ay: number,
  u0 = 0, v0 = 0, u1 = 1, v1 = 1): RecoilChart {
  const left = edge(u0, WIDTH), right = edge(u1, WIDTH);
  const top = edge(v0, HEIGHT), bottom = edge(v1, HEIGHT);
  if (!sx || !sy || !(right > left && bottom > top)) {
    return { positions: new Float32Array(0), uvs: new Float32Array(0), indices: new Uint32Array(0) };
  }
  const c = Math.cos(rot), s = Math.sin(rot);
  const kx = sx / WIDTH, ky = sy / HEIGHT;
  // Invert R(rot) * diag(kx,ky) once: the stroke is in world axes, the nod is local.
  const dx = (bend.dx * c + bend.dy * s) / kx;
  const dy = (bend.dy * c - bend.dx * s) / ky;
  const down = Math.max(0, dy / (0.18 * PX));
  const head = -14.32 * Math.PI / 180 * down * down, lance = 0.023 * down * down;
  const hc = Math.cos(head) - 1, hs = Math.sin(head);
  const tc = Math.cos(lance) - 1, ts = Math.sin(lance);
  const weapon = bend.pins ? pinChart(bend, sy, ay, dx, dy)
    : bend.swordTurn !== undefined ? swordChart(bend.swordTurn, sx, sy, ax, ay, dx, dy, bend.swordReach ?? 0)
    : bend.bowPull ? bowChart(bend.bowPull, sx, sy, ax, ay, dx, dy) : undefined;
  const vertices: Vertex[] = weapon?.vertices ?? rest.pins.map(({ x, y, part }) => {
    if (part === 'seat') return { x, y, dx: 0, dy: 0 };
    if (part === 'collar') return { x, y, dx: COLLAR_SHARE * dx, dy: COLLAR_SHARE * dy };
    if (part === 'helm') {
      const a = x - SEAT_X, b = y - HEAD_Y;
      return { x, y, dx: dx + hc * a - hs * b, dy: dy + hs * a + hc * b };
    }
    // Q follows a share of the displacement at a virtual lance sample, not its own position.
    const waist = part === 'waist';
    const a = (waist ? 224 : x) - TIP_X, b = (waist ? 507 : y) - TIP_Y;
    const share = waist ? 0.599 : 1;
    return { x, y, dx: share * (TIP_SHARE * dx + tc * a - ts * b),
      dy: share * (TIP_SHARE * dy + ts * a + tc * b) };
  });
  let faces = weapon?.faces ?? rest.faces;
  if (left > 0) faces = clip(vertices, faces, 'x', left, 1);
  if (right < WIDTH) faces = clip(vertices, faces, 'x', right, -1);
  if (top > 0) faces = clip(vertices, faces, 'y', top, 1);
  if (bottom < HEIGHT) faces = clip(vertices, faces, 'y', bottom, -1);

  // Compact only referenced pins. Round before the area test, as submitted to the batch.
  const positions: number[] = [], uvs: number[] = [], indices: number[] = [];
  const ids = new Int32Array(vertices.length).fill(-1);
  function emit(i: number): number {
    if (ids[i]! >= 0) return ids[i]!;
    const p = vertices[i]!;
    ids[i] = positions.length / 2;
    positions.push(p.dx, p.dy);
    uvs.push(p.x, p.y);
    return ids[i]!;
  }
  for (const p of vertices) {
    const x = (p.x - ax * WIDTH + p.dx) * kx, y = (p.y - ay * HEIGHT + p.dy) * ky;
    p.dx = Math.fround(x * c - y * s);
    p.dy = Math.fround(x * s + y * c);
    p.x = Math.fround(p.x / WIDTH);
    p.y = Math.fround(p.y / HEIGHT);
  }
  for (const face of faces) {
    const i = face[0]!, a = vertices[i]!;
    for (let n = 2; n < face.length; n++) {
      const j = face[n - 1]!, k = face[n]!;
      const b = vertices[j]!, d = vertices[k]!;
      const uv = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x);
      const area = (b.dx - a.dx) * (d.dy - a.dy) - (b.dy - a.dy) * (d.dx - a.dx);
      if (uv > 0 && area * kx * ky > 0) indices.push(emit(i), emit(j), emit(k));
    }
  }
  return { positions: new Float32Array(positions), uvs: new Float32Array(uvs), indices: new Uint32Array(indices) };
}
