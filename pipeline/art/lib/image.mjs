// What the pack does to pixels: clean the alpha, find the painted box, cut a sheet by alpha into frames,
// scale down, lay a frame into a sheet. An image is `{ width, height, data }`, RGBA 8 bit, not premultiplied.
// Lifted from research/motion-test/tools/slice.py (clean_alpha, components, crop) and pack_atlas.py
// (alpha_bbox, resize in premultiplied colour, extrude, shelf_pack), which stay as they are.

export function blank(width, height) {
  return { width, height, data: new Uint8Array(width * height * 4) };
}

/**
 * The picture tool's alpha does not reach 255 on a solid body and leaves a faint haze on the empty ground
 * (MEASURED on a test take of Dec 3, 2026: 241 pixels at 255 of 224,683 that are not 0; slice.py says the same).
 * Stretch [lo, hi] to [0, 255]. `lo` and `hi` are slice.py's.
 */
export function cleanAlpha(img, lo = 12, hi = 236) {
  const out = { width: img.width, height: img.height, data: new Uint8Array(img.data) };
  const d = out.data;
  for (let i = 3; i < d.length; i += 4) {
    const a = (d[i] - lo) / (hi - lo);
    d[i] = a <= 0 ? 0 : a >= 1 ? 255 : Math.floor(a * 255 + 0.5);
  }
  return out;
}

/** The box of every pixel whose alpha is above `thresh`: [x0, y0, x1, y1), or null for an empty picture. */
export function alphaBox(img, thresh = 0) {
  const { width, height, data } = img;
  let x0 = width, y0 = height, x1 = -1, y1 = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > thresh) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  return x1 < 0 ? null : [x0, y0, x1 + 1, y1 + 1];
}

export function crop(img, x0, y0, x1, y1) {
  const w = x1 - x0, h = y1 - y0;
  const out = blank(w, h);
  for (let y = 0; y < h; y++) {
    const sy = y + y0;
    if (sy < 0 || sy >= img.height) continue;
    const sx0 = Math.max(0, x0), sx1 = Math.min(img.width, x1);
    if (sx1 <= sx0) continue;
    out.data.set(img.data.subarray((sy * img.width + sx0) * 4, (sy * img.width + sx1) * 4), (y * w + (sx0 - x0)) * 4);
  }
  return out;
}

/** The alpha's centre of mass, in pixels from the picture's top left (the middle of a pixel is at .5). */
export function alphaCentre(img) {
  const { width, height, data } = img;
  let sx = 0, sy = 0, s = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * 4 + 3];
      if (!a) continue;
      sx += a * (x + 0.5); sy += a * (y + 0.5); s += a;
    }
  }
  return s ? [sx / s, sy / s] : [width / 2, height / 2];
}

/**
 * Cut a sheet with an empty ground into the frames of a grid of `cols` by `rows` (slice.py, components):
 * the joined painted parts (alpha above 40, joined on eight sides) each go to the cell their centre of mass
 * lies in; a frame is every part of its cell, with the soft edge three pixels around them. Gives one entry a
 * cell in reading order: `{ img, x, y }` (the frame and where its top left stood on the sheet), or null for
 * an empty cell. `warnings` gets a line for artwork that touches the sheet's edge.
 */
export function cutByAlpha(img, cols, rows, warnings = []) {
  const { width: W, height: H, data } = img;
  const n = W * H;
  const label = new Int32Array(n);
  const stack = new Int32Array(n);
  const comps = [];
  for (let start = 0; start < n; start++) {
    if (label[start] || data[start * 4 + 3] <= 40) continue;
    const id = comps.length + 1;
    let top = 0, size = 0, sx = 0, sy = 0;
    stack[top++] = start; label[start] = id;
    while (top) {
      const p = stack[--top];
      const x = p % W, y = (p - x) / W;
      size++; sx += x; sy += y;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= H) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= W) continue;
          const q = yy * W + xx;
          if (!label[q] && data[q * 4 + 3] > 40) { label[q] = id; stack[top++] = q; }
        }
      }
    }
    comps.push({ id, size, cx: sx / size, cy: sy / size });
  }
  const cellOf = new Int32Array(comps.length + 1).fill(-1);
  for (const c of comps) {
    if (c.size < 6) continue;
    const col = Math.min(cols - 1, Math.floor(c.cx / (W / cols)));
    const row = Math.min(rows - 1, Math.floor(c.cy / (H / rows)));
    cellOf[c.id] = row * cols + col;
  }
  // the mask of each cell, grown three pixels (four sides) and held to pixels that are painted at all
  const owner = new Int32Array(n).fill(-1);
  for (let p = 0; p < n; p++) if (label[p]) owner[p] = cellOf[label[p]];
  let cur = owner;
  for (let it = 0; it < 3; it++) {
    const next = new Int32Array(cur);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const p = y * W + x;
        if (cur[p] >= 0 || data[p * 4 + 3] === 0) continue;
        let o = -1;
        if (x > 0 && cur[p - 1] >= 0) o = cur[p - 1];
        if (x < W - 1 && cur[p + 1] >= 0 && (o < 0 || cur[p + 1] < o)) o = cur[p + 1];
        if (y > 0 && cur[p - W] >= 0 && (o < 0 || cur[p - W] < o)) o = cur[p - W];
        if (y < H - 1 && cur[p + W] >= 0 && (o < 0 || cur[p + W] < o)) o = cur[p + W];
        if (o >= 0) next[p] = o;
      }
    }
    cur = next;
  }
  const boxes = Array.from({ length: cols * rows }, () => [W, H, -1, -1]);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const c = cur[y * W + x];
      if (c < 0) continue;
      const b = boxes[c];
      if (x < b[0]) b[0] = x;
      if (y < b[1]) b[1] = y;
      if (x > b[2]) b[2] = x;
      if (y > b[3]) b[3] = y;
    }
  }
  const edge = (test) => { for (let i = 0; i < n; i++) if (test(i % W, (i - (i % W)) / W) && data[i * 4 + 3] > 40) return true; return false; };
  if (edge((x) => x < 2)) warnings.push('artwork touches the left edge of the sheet (something may be cut off)');
  if (edge((x) => x >= W - 2)) warnings.push('artwork touches the right edge of the sheet (something may be cut off)');
  if (edge((x, y) => y < 2)) warnings.push('artwork touches the top edge of the sheet (something may be cut off)');
  if (edge((x, y) => y >= H - 2)) warnings.push('artwork touches the bottom edge of the sheet (something may be cut off)');
  return boxes.map((b, cell) => {
    if (b[2] < 0) return null;
    const w = b[2] - b[0] + 1, h = b[3] - b[1] + 1;
    const out = blank(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = (y + b[1]) * W + x + b[0];
        if (cur[p] !== cell) continue;
        const o = (y * w + x) * 4;
        out.data[o] = data[p * 4]; out.data[o + 1] = data[p * 4 + 1]; out.data[o + 2] = data[p * 4 + 2]; out.data[o + 3] = data[p * 4 + 3];
      }
    }
    return { img: out, x: b[0], y: b[1] };
  });
}

function lanczos(x) {
  if (x === 0) return 1;
  if (x <= -3 || x >= 3) return 0;
  const px = Math.PI * x;
  return (3 * Math.sin(px) * Math.sin(px / 3)) / (px * px);
}

function weights(srcN, dstN) {
  const scale = srcN / dstN;
  const support = 3 * Math.max(1, scale);
  const out = [];
  for (let i = 0; i < dstN; i++) {
    const centre = (i + 0.5) * scale;
    const lo = Math.max(0, Math.floor(centre - support));
    const hi = Math.min(srcN - 1, Math.ceil(centre + support));
    const w = new Float64Array(hi - lo + 1);
    let sum = 0;
    for (let j = lo; j <= hi; j++) { const v = lanczos((j + 0.5 - centre) / Math.max(1, scale)); w[j - lo] = v; sum += v; }
    for (let j = 0; j < w.length; j++) w[j] /= sum;
    out.push({ lo, w });
  }
  return out;
}

/** Scale to `w` by `h` with a Lanczos 3 window, in premultiplied colour (pack_atlas.py, resize_rgba), so no dark or light rim grows at an edge. */
export function resize(img, w, h) {
  if (img.width === w && img.height === h) return img;
  const { width: W, height: H, data } = img;
  const pm = new Float64Array(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const a = data[i * 4 + 3] / 255;
    pm[i * 4] = data[i * 4] * a; pm[i * 4 + 1] = data[i * 4 + 1] * a; pm[i * 4 + 2] = data[i * 4 + 2] * a; pm[i * 4 + 3] = data[i * 4 + 3];
  }
  const wx = weights(W, w);
  const mid = new Float64Array(w * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < w; x++) {
      const { lo, w: ws } = wx[x];
      let r = 0, g = 0, b = 0, a = 0;
      for (let j = 0; j < ws.length; j++) {
        const p = (y * W + lo + j) * 4, k = ws[j];
        r += pm[p] * k; g += pm[p + 1] * k; b += pm[p + 2] * k; a += pm[p + 3] * k;
      }
      const o = (y * w + x) * 4;
      mid[o] = r; mid[o + 1] = g; mid[o + 2] = b; mid[o + 3] = a;
    }
  }
  const wy = weights(H, h);
  const out = blank(w, h);
  for (let y = 0; y < h; y++) {
    const { lo, w: ws } = wy[y];
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let j = 0; j < ws.length; j++) {
        const p = ((lo + j) * w + x) * 4, k = ws[j];
        r += mid[p] * k; g += mid[p + 1] * k; b += mid[p + 2] * k; a += mid[p + 3] * k;
      }
      const o = (y * w + x) * 4;
      const al = Math.min(255, Math.max(0, a));
      const A = Math.floor(al + 0.5);
      out.data[o + 3] = A;
      if (A > 0) {
        const f = 255 / al;
        out.data[o] = Math.min(255, Math.max(0, Math.floor(r * f + 0.5)));
        out.data[o + 1] = Math.min(255, Math.max(0, Math.floor(g * f + 0.5)));
        out.data[o + 2] = Math.min(255, Math.max(0, Math.floor(b * f + 0.5)));
      }
    }
  }
  return out;
}

/** Colour under a fully clear pixel is set to 0, so two sources that look the same pack to the same bytes. */
export function clearHidden(img) {
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] === 0) { d[i] = 0; d[i + 1] = 0; d[i + 2] = 0; }
  return img;
}

/** Lay `src` into `dst` at (x, y) and repeat its border `pad` pixels outward (pack_atlas.py, extrude), so a neighbour never bleeds in under a filter. */
export function place(dst, src, x, y, pad) {
  const { width: w, height: h } = src;
  for (let yy = -pad; yy < h + pad; yy++) {
    const sy = Math.min(h - 1, Math.max(0, yy));
    for (let xx = -pad; xx < w + pad; xx++) {
      const sx = Math.min(w - 1, Math.max(0, xx));
      const dx = x + xx, dy = y + yy;
      if (dx < 0 || dy < 0 || dx >= dst.width || dy >= dst.height) continue;
      const s = (sy * w + sx) * 4, d = (dy * dst.width + dx) * 4;
      dst.data[d] = src.data[s]; dst.data[d + 1] = src.data[s + 1]; dst.data[d + 2] = src.data[s + 2]; dst.data[d + 3] = src.data[s + 3];
    }
  }
}

/**
 * Shelves, tallest first (pack_atlas.py, shelf_pack), into as many sheets of at most `max` a side as it takes.
 * `items` are `{ key, w, h }`; gives `[{ width, height, at: Map(key -> [x, y]) }]`. The order is fixed by size
 * and then by key, so the same frames always land in the same places.
 */
export function shelves(items, pad, max) {
  const order = [...items].sort((a, b) => b.h - a.h || b.w - a.w || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  for (const it of order) if (it.w + 2 * pad > max || it.h + 2 * pad > max) throw new Error(`the frame ${it.key} is ${it.w} by ${it.h}: with its border it is over ${max} a side`);
  const tryWidth = (list, width) => {
    // lays what fits into one sheet of this width; gives the placed and the rest
    let x = pad, y = pad, shelf = 0, height = 0;
    const at = new Map();
    const rest = [];
    let full = false;
    for (const it of list) {
      if (full) { rest.push(it); continue; }
      if (x + it.w + pad > width) { x = pad; y += shelf + 2 * pad; shelf = 0; }
      if (y + it.h + pad > max) { full = true; rest.push(it); continue; }
      at.set(it.key, [x, y]);
      x += it.w + 2 * pad;
      shelf = Math.max(shelf, it.h);
      height = Math.max(height, y + it.h + pad);
    }
    return { at, rest, height };
  };
  const sheets = [];
  let left = order;
  while (left.length) {
    let pick = null;
    for (let width = 64; width <= max; width *= 2) {
      if (Math.max(...left.map((it) => it.w)) + 2 * pad > width) continue;
      const r = tryWidth(left, width);
      pick = { width, ...r };
      if (!r.rest.length && r.height <= width) break;
    }
    if (!pick || !pick.at.size) throw new Error('a frame fits no sheet');
    sheets.push({ width: pick.width, height: Math.min(max, Math.ceil(pick.height / 4) * 4), at: pick.at });
    left = pick.rest;
  }
  return sheets;
}

/** By the key, for an order that is the same whatever the list's own order. */
const byKey = (a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
/** The orders a sheet's frames are taken in: the tallest first (the old way), the largest, the widest, the longest side, the longest way round. */
const ORDERS = {
  height: (a, b) => b.h - a.h || b.w - a.w || byKey(a, b),
  area: (a, b) => b.w * b.h - a.w * a.h || byKey(a, b),
  width: (a, b) => b.w - a.w || b.h - a.h || byKey(a, b),
  side: (a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || byKey(a, b),
  round: (a, b) => b.w + b.h - a.w - a.h || byKey(a, b),
};
/**
 * The rules by which a frame takes one of the free rectangles that hold it; each gives numbers of which the
 * least wins, the first number first. `low`: the lowest, then the leftmost (the old way). `rows`: the one that
 * leaves the sheet the fewest rows, then the lowest, then the leftmost. `snug`: the fewest rows, then the one
 * the frame fits tightest (the least left over on its tighter side), then the lowest, then the leftmost.
 */
const RULES = {
  low: (f) => [f.y, f.x],
  rows: (f, w, h, height) => [Math.max(height, f.y + h), f.y, f.x],
  snug: (f, w, h, height) => [Math.max(height, f.y + h), Math.min(f.w - w, f.h - h), f.y, f.x],
};
const less = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i]; return false; };
/** The ways a sheet is laid, `<order>/<rule>`: the old way is the first, and the first tried keeps a tie. */
export const LAYS = Object.keys(ORDERS).flatMap((o) => Object.keys(RULES).map((r) => `${o}/${r}`));

/**
 * One sheet of `width` by at most `max`, laid one way of LAYS (`by`, the old way where none is named): every
 * item placed in a free rectangle, the items in the way's order and each in the rectangle its rule picks; null
 * where one does not fit. It fills a sheet tighter than shelves do when the frames of one sheet are of many
 * heights (PACK.md, The lay), which is what a kind's own frames are.
 */
export function layBy(items, pad, width, max, by = LAYS[0]) {
  const [o, r] = String(by).split('/');
  const sort = ORDERS[o], rule = RULES[r];
  if (!sort || !rule) throw new Error(`the lay ${by} is none of ${LAYS.join(', ')}`);
  const laid = layIn([...items].sort(sort), pad, width, max, rule);
  return laid && { ...laid, by };
}

/** Whether `a` lies whole in `b`. */
const inside = (a, b) => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;

/**
 * One sheet of `width` by at most `max` with the items placed IN THE ORDER GIVEN, each in the free rectangle
 * `rule` picks (a rule of RULES); null where one does not fit. `layBy` is this with a way's own order; the
 * shaken lay (`shaken`) hands it orders of its own.
 */
function layIn(order, pad, width, max, rule) {
  let free = [{ x: 0, y: 0, w: width, h: max }];
  const at = new Map();
  let height = 0;
  for (const it of order) {
    const w = it.w + 2 * pad, h = it.h + 2 * pad;
    let spot = null, least = null;
    for (const f of free) {
      if (f.w < w || f.h < h) continue;
      const score = rule(f, w, h, height);
      if (!spot || less(score, least)) { spot = f; least = score; }
    }
    if (!spot) return null;
    const x = spot.x, y = spot.y;
    at.set(it.key, [x + pad, y + pad]);
    height = Math.max(height, y + h);
    // what is left of every free rectangle the frame lies in: the strips to its four sides
    const next = [];
    const cut = [];
    for (const f of free) {
      if (x >= f.x + f.w || x + w <= f.x || y >= f.y + f.h || y + h <= f.y) { next.push(f); cut.push(false); continue; }
      if (x > f.x) { next.push({ x: f.x, y: f.y, w: x - f.x, h: f.h }); cut.push(true); }
      if (x + w < f.x + f.w) { next.push({ x: x + w, y: f.y, w: f.x + f.w - x - w, h: f.h }); cut.push(true); }
      if (y > f.y) { next.push({ x: f.x, y: f.y, w: f.w, h: y - f.y }); cut.push(true); }
      if (y + h < f.y + f.h) { next.push({ x: f.x, y: y + h, w: f.w, h: f.y + f.h - y - h }); cut.push(true); }
    }
    // a strip that lies whole in another says nothing new (of two alike the first is kept). Only a strip cut
    // now can lie in another: of the rectangles that were free before, none lay in another, and none lies in
    // a strip, which is a piece of one of them.
    free = next.filter((a, i) => !cut[i] || !next.some((b, k) => k !== i && inside(a, b) && (k < i || !inside(b, a))));
  }
  return { width, height: Math.min(max, Math.ceil(height / 4) * 4), at };
}

/**
 * The step, in pixels, by which a sheet's width is tried by `tightest`. PICK (the sheets' builder's offer in
 * work/reports/sheets_builder.md, "THE ONE OFFER", taken by the lead on Dec 8, 2026, 11:41 AM MT: "THE OFFER:
 * GO, the sheets laid tighter, both rules"): 4, the step a sheet's height already stands on (`layBy` gives a
 * height of whole fours). A number of the packer, not of the game.
 */
export const WIDTH_STEP = 4;
/** The least width `tightest` tries, as it was before the step: no sheet is laid narrower. A number of the packer. */
export const LEAST_WIDTH = 64;
/**
 * THE TIGHTER LAY (the lead's word of Dec 6, 2026, 5:09 AM MT; its widths the lead's GO of Dec 8, 2026,
 * 11:41 AM MT): the frames of ONE sheet laid by every way of LAYS at every width from `max` down in steps of
 * `step` (WIDTH_STEP; until Dec 8, 2026 the powers of two alone), and the fewest pixels kept; of two lays of the
 * same pixels the first tried stays (the widest sheet, the old way), so a sheet no other way betters lies as it
 * lay. Every frame keeps its size: only the empty pixels go. Null where no way holds the frames on one sheet.
 */
export function tightest(items, pad, max, step = WIDTH_STEP) {
  let best = null;
  const least = Math.max(LEAST_WIDTH, ...items.map((it) => it.w + 2 * pad));
  for (let width = max; width >= least; width -= step) {
    for (const by of LAYS) {
      const s = layBy(items, pad, width, max, by);
      if (s && (!best || s.width * s.height < best.width * best.height)) best = s;
    }
  }
  return best;
}

/**
 * The seed of the shaken lay's own generator: the film's seed (config/showcase.json, `seed`), typed here because
 * the packer reads no config of the film. A number of the packer: nothing of the game reads it, and no clock
 * and no Math.random is asked, so the same frames are laid the same way on every machine.
 */
export const SHAKE_SEED = 20261202;
/** From how many of the best lays of `tightest`'s field (each of another way of LAYS) the shaking starts. A number of the packer. */
export const SHAKE_STARTS = 4;
/**
 * The work of one start, in frames placed: a start is shaken `SHAKE_WORK / frames` times, so a sheet of many
 * frames, whose every lay is long, is shaken less often and the packing of a land stays a matter of minutes.
 * PICK (measured Dec 10, 2026 on four of la1's sheets, 47.4 MB loaded: 120,000 gave 1.38 MB less in 12 s,
 * 600,000 gave 1.79 MB in 48 s, 3,000,000 gave 1.91 MB in 212 s: the middle one is where more work stops paying).
 * A number of the packer.
 */
export const SHAKE_WORK = 600000;

/** A generator of numbers from 0 to under 1 by a seed (mulberry32): the same row for the same seed. */
function numbersBy(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * THE SHAKEN LAY (the sheets' builder's row of Dec 10, 2026, taken by the lead at 2:38 AM MT: "the empty room
 * of the sheets"): the frames of ONE sheet laid as `tightest` lays them, and then, from each of the
 * SHAKE_STARTS best lays of that field that are of different ways, the ORDER SHAKEN: one frame is taken out
 * of the order and put in at another place, the width is moved by up to two steps, and the lay is kept where
 * the sheet is no larger; SHAKE_WORK / frames times a start. The fewest pixels of all are kept, and where the
 * shaking finds no fewer than `tightest` its lay stays as it was. Every frame keeps its size and its pixels:
 * only where it lies changes. The numbers are a seeded row (SHAKE_SEED), begun anew for every sheet, and the
 * starts are taken in an order the frames' keys settle: the same frames always land in the same places.
 * Null where no way holds the frames on one sheet.
 */
export function shaken(items, pad, max, step = WIDTH_STEP) {
  const least = Math.max(LEAST_WIDTH, ...items.map((it) => it.w + 2 * pad));
  // the field of `tightest`, each way's best width kept (the first found of a way keeps a tie, as there)
  let best = null;
  const ofWay = new Map();
  for (let width = max; width >= least; width -= step) {
    for (const by of LAYS) {
      const s = layBy(items, pad, width, max, by);
      if (!s) continue;
      const px = s.width * s.height;
      if (!best || px < best.width * best.height) best = s;
      const mine = ofWay.get(by);
      if (!mine || px < mine.px) ofWay.set(by, { px, width, by });
    }
  }
  if (!best || items.length < 3) return best;
  const starts = [...ofWay.values()].sort((a, b) => a.px - b.px || LAYS.indexOf(a.by) - LAYS.indexOf(b.by)).slice(0, SHAKE_STARTS);
  const next = numbersBy(SHAKE_SEED);
  const times = Math.max(1, Math.floor(SHAKE_WORK / items.length));
  for (const start of starts) {
    const [o, r] = start.by.split('/');
    const rule = RULES[r];
    let order = [...items].sort(ORDERS[o]);
    let width = start.width, px = start.px;
    for (let k = 0; k < times; k++) {
      const tried = [...order];
      const [it] = tried.splice(Math.floor(next() * tried.length), 1);
      tried.splice(Math.floor(next() * (tried.length + 1)), 0, it);
      const wide = Math.max(least, Math.min(max, width + step * (Math.floor(next() * 5) - 2)));
      const s = layIn(tried, pad, wide, max, rule);
      if (!s || s.width * s.height > px) continue;
      order = tried; width = wide; px = s.width * s.height;
      if (px < best.width * best.height) best = { ...s, by: `${start.by}+shaken` };
    }
  }
  return best;
}

/**
 * Sheets of at most `max` a side on which what belongs together lies together. `items` are
 * `{ key, w, h, kind, set }`: the frames of one `set` (a key's own layers: the picture, its edge, its flash)
 * always lie on ONE sheet, and the sets of one `kind` (a part) follow each other, kind after kind by name and
 * set after set by name, so that a kind lies on one sheet or on sheets in a row. A sheet takes the sets in that
 * order for as long as they fit by the old way of the lay (`layBy`, the first of LAYS: which sets a sheet holds
 * is what it was), then the next begins; its frames are then laid the tightest way (`shaken`: every way of
 * LAYS at every width in steps of WIDTH_STEP, then the best of them with their order shaken, the fewest pixels). Gives `[{ width, height, at: Map(key -> [x, y]) }]`;
 * the same frames always land in the same places, whatever the order they were handed in.
 */
export function together(items, pad, max) {
  for (const it of items) if (it.w + 2 * pad > max || it.h + 2 * pad > max) throw new Error(`the frame ${it.key} is ${it.w} by ${it.h}: with its border it is over ${max} a side`);
  const sets = new Map();
  for (const it of items) {
    const id = `${it.kind}\n${it.set}`;
    if (!sets.has(id)) sets.set(id, { kind: it.kind, set: it.set, items: [] });
    sets.get(id).items.push(it);
  }
  const by = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  let left = [...sets.values()].sort((a, b) => by(a.kind, b.kind) || by(a.set, b.set));
  const sheets = [];
  while (left.length) {
    const one = (n) => layBy(left.slice(0, n).flatMap((s) => s.items), pad, max, max);
    let count = 1, best = one(1);
    if (!best) throw new Error(`the frames of ${left[0].set} fit no sheet of ${max} a side together`);
    const all = one(left.length);
    if (all) { best = all; count = left.length; }
    else {
      // the most sets, in their order, that one sheet holds
      let over = left.length;
      while (over - count > 1) { const mid = (count + over) >> 1; const s = one(mid); if (s) { count = mid; best = s; } else over = mid; }
    }
    sheets.push(shaken(left.slice(0, count).flatMap((s) => s.items), pad, max) ?? best);
    left = left.slice(count);
  }
  return sheets;
}
