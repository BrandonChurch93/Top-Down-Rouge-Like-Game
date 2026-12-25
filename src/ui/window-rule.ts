// The window rule, LR515 (game-plan/rulings/LR515.md, points (c) to (f), (h) and (i)), as pure functions.
// Every number is read from `window_rule` and `shapes` of src/data/ui/rules.json; none is typed here.
import rules from '../data/ui/rules.json';
import type { Insets, WindowSpec } from '../core/window';

export type Family = 'computer' | 'ipad' | 'upright_phone' | 'sideways_phone';
/** The order of an exact tie, LR515 (d): iPad, then upright, then sideways. */
export const TOUCH_FAMILIES = ['ipad', 'upright_phone', 'sideways_phone'] as const satisfies readonly Family[];
export const FAMILIES = ['computer', ...TOUCH_FAMILIES] as const satisfies readonly Family[];
export type TouchFamily = (typeof TOUCH_FAMILIES)[number];

export interface Rect { x: number; y: number; width: number; height: number }

interface ShapeRow { design_box: number[]; pt: number[]; px_per_pt: number; scale: number; touch: boolean; touch_min: number[] }
const shapes = rules.shapes as unknown as Record<Family, ShapeRow>;
const rule = rules.window_rule as unknown as {
  ipad_from: number;
  s_max_touch: number;
  own_margin: Record<TouchFamily, number[]>;
  reference_insets: Record<Family, number[]>;
  top_inset_more: Partial<Record<Family, number>>;
};

/** The order of the four sides in `own_margin` and `reference_insets` of rules.json. */
function sides(row: readonly number[]): Insets {
  const [top, bottom, left, right] = row as [number, number, number, number];
  return { top, right, bottom, left };
}

/** The design box of a family, in its own units (pt; px on the computer), and the reference window it is laid in. */
export function designBox(family: Family): Rect {
  const [x0, y0, x1, y1] = shapes[family].design_box as [number, number, number, number];
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}
export function referenceSize(family: Family): { width: number; height: number; pxPerPt: number } {
  const s = shapes[family];
  return { width: s.pt[0]!, height: s.pt[1]!, pxPerPt: s.px_per_pt };
}
/** How many of a family's layout units one pt of the kit is (LR-K4 (1): the computer's numbers are the kit's times its scale; the touch families' unit is the pt). */
export const unitsPerPt = (family: Family): number => shapes[family].scale;
export const referenceInsets = (family: Family): Insets => sides(rule.reference_insets[family]);
export const ownMargin = (family: TouchFamily): Insets => sides(rule.own_margin[family]);
export const textScales = (): readonly number[] => rules.text_scales;
/** The side a touch thing's hit rectangle is grown to, in real pt, per axis (LR515 (f)). */
export const touchMin = (family: Family): { width: number; height: number } => ({ width: shapes[family].touch_min[0]!, height: shapes[family].touch_min[1]! });

/** A window of `windows` in config/showcase.json as the reference shape it is: the family whose reference window has its size. */
export function referenceWindow(name: string, size: { width: number; height: number }): WindowSpec {
  for (const family of FAMILIES) {
    const ref = referenceSize(family);
    if (ref.width * ref.pxPerPt === size.width && ref.height * ref.pxPerPt === size.height) {
      return { name, width: size.width, height: size.height, deviceScale: ref.pxPerPt, touch: shapes[family].touch, insets: referenceInsets(family) };
    }
  }
  throw new Error(`The window "${name}" (${size.width} by ${size.height}) is none of the reference shapes of rules.json.`);
}

/** The system's insets as the rule counts them for a family: the upright phone's top counts more (LR515 (c)). */
function countedInsets(family: Family, insets: Insets): Insets {
  return { ...insets, top: insets.top + (rule.top_inset_more[family] ?? 0) };
}

/** LR515 (c), per axis: window length L, box length B, own margins a and b, insets p and q. */
export function axisScale(L: number, B: number, a: number, b: number, p: number, q: number): number {
  return Math.min(L / (a + b + B), (L - p - q) / B, (L - p) / (b + B), (L - q) / (a + B));
}

/** The scale of one touch family in a window of widthPt by heightPt, with the cap of the touch families. */
export function touchScale(family: TouchFamily, widthPt: number, heightPt: number, insets: Insets): number {
  const box = designBox(family);
  const m = ownMargin(family);
  const i = countedInsets(family, insets);
  const s = Math.min(
    axisScale(widthPt, box.width, m.left, m.right, i.left, i.right),
    axisScale(heightPt, box.height, m.top, m.bottom, i.top, i.bottom),
  );
  return Math.min(s, rule.s_max_touch);
}

export interface WindowLayout {
  family: Family;
  /** s: one number for the whole interface. */
  scale: number;
  /** Device pixels of the canvas per unit of the layout (pt; px on the computer). */
  pxPerUnit: number;
  widthPx: number;
  heightPx: number;
  /** The real safe box, in device pixels. */
  safe: Rect;
  /** The design box times s, centred in the safe box, in device pixels. */
  block: Rect;
  /** The system's insets, in device pixels. */
  insetsPx: Insets;
}

function place(win: WindowSpec, family: Family, scale: number, margin: Insets): WindowLayout {
  const d = win.deviceScale;
  const i = family === 'computer' ? win.insets : countedInsets(family, win.insets);
  const edge = {
    top: Math.max(i.top, margin.top * scale) * d,
    bottom: Math.max(i.bottom, margin.bottom * scale) * d,
    left: Math.max(i.left, margin.left * scale) * d,
    right: Math.max(i.right, margin.right * scale) * d,
  };
  const safe = { x: edge.left, y: edge.top, width: win.width - edge.left - edge.right, height: win.height - edge.top - edge.bottom };
  const box = designBox(family);
  const pxPerUnit = scale * d;
  const width = box.width * pxPerUnit;
  const height = box.height * pxPerUnit;
  // Edges are rounded to device pixels (LR515 (c)).
  const block = { x: Math.round(safe.x + (safe.width - width) / 2), y: Math.round(safe.y + (safe.height - height) / 2), width, height };
  const insetsPx = { top: win.insets.top * d, right: win.insets.right * d, bottom: win.insets.bottom * d, left: win.insets.left * d };
  return { family, scale, pxPerUnit, widthPx: win.width, heightPx: win.height, safe, block, insetsPx };
}

/**
 * A window laid as a family that is given, not chosen: the family's design box at the scale that holds it whole
 * in the window (the computer's by its reference window, a touch family's by `touchScale`, the rule's own
 * arithmetic for each). For a ride that keeps the family it has in a window turned, while the other family's
 * layouts have not come (src/app/core.ts, O1392: "if they do not come the ride keeps the family it has").
 */
export function layoutWindowAs(win: WindowSpec, family: Family): WindowLayout {
  const widthPt = win.width / win.deviceScale;
  const heightPt = win.height / win.deviceScale;
  if (family === 'computer') {
    const ref = referenceSize('computer');
    return place(win, 'computer', Math.min(widthPt / ref.width, heightPt / ref.height), { top: 0, right: 0, bottom: 0, left: 0 });
  }
  return place(win, family, touchScale(family, widthPt, heightPt, win.insets), ownMargin(family));
}

/** LR515 (c) and (d): the family a window gets, its scale, its safe box and its block. */
export function layoutWindow(win: WindowSpec): WindowLayout {
  const widthPt = win.width / win.deviceScale;
  const heightPt = win.height / win.deviceScale;
  if (!win.touch) {
    const ref = referenceSize('computer');
    const none = { top: 0, right: 0, bottom: 0, left: 0 };
    return place(win, 'computer', Math.min(widthPt / ref.width, heightPt / ref.height), none);
  }
  let best: { family: TouchFamily; scale: number; area: number } | null = null;
  for (const family of TOUCH_FAMILIES) {
    const scale = touchScale(family, widthPt, heightPt, win.insets);
    if (family === 'ipad' && scale < rule.ipad_from) continue;
    const box = designBox(family);
    const area = box.width * box.height * scale * scale;
    // The order of TOUCH_FAMILIES is the order of an exact tie.
    if (best === null || area > best.area) best = { family, scale, area };
  }
  return place(win, best!.family, best!.scale, ownMargin(best!.family));
}

/** A point or a box of a layout (its own units, from the upper left of its reference window) in device pixels: a page's block. */
export function blockRect(layout: WindowLayout, box: Rect): Rect {
  const design = designBox(layout.family);
  const k = layout.pxPerUnit;
  return { x: layout.block.x + (box.x - design.x) * k, y: layout.block.y + (box.y - design.y) * k, width: box.width * k, height: box.height * k };
}

/** LR515 (g), half to full reference at DPR 1. Only here do the pinned
 * HUD and the centred hand share the same projection without extra air. */
export function fullComputerBlock(layout: WindowLayout): boolean {
  const { scale, widthPx, heightPx, insetsPx } = layout;
  const ref = referenceSize('computer');
  return layout.family === 'computer' && layout.pxPerUnit === scale && scale <= 1
    && widthPx >= ref.width / 2 && widthPx === ref.width * scale && heightPx === ref.height * scale
    && insetsPx.left === 0 && insetsPx.right === 0 && insetsPx.top === 0 && insetsPx.bottom === 0
    && [layout.block, layout.safe].every(r => r.x === 0 && r.y === 0 && r.width === widthPx && r.height === heightPx);
}

export const PINS = ['top_left', 'top', 'top_right', 'left', 'centre', 'right', 'bottom_left', 'bottom', 'bottom_right', 'span_top', 'span_bottom'] as const;
export type Pin = (typeof PINS)[number];

/**
 * LR515 (e): a piece over the live field keeps its design offset times s from its anchor on the real safe box.
 * A span keeps its left offset from the left edge and its right offset from the right edge, and lengthens.
 */
export function pinnedRect(layout: WindowLayout, box: Rect, pin: Pin): Rect {
  const design = designBox(layout.family);
  const k = layout.pxPerUnit;
  const safe = layout.safe;
  const width = box.width * k;
  const height = box.height * k;
  const fromLeft = safe.x + (box.x - design.x) * k;
  const fromRight = safe.x + safe.width - (design.x + design.width - box.x - box.width) * k - width;
  const midX = safe.x + safe.width / 2 + (box.x + box.width / 2 - design.x - design.width / 2) * k - width / 2;
  const fromTop = safe.y + (box.y - design.y) * k;
  const fromBottom = safe.y + safe.height - (design.y + design.height - box.y - box.height) * k - height;
  const midY = safe.y + safe.height / 2 + (box.y + box.height / 2 - design.y - design.height / 2) * k - height / 2;
  if (pin === 'span_top' || pin === 'span_bottom') {
    return { x: fromLeft, y: pin === 'span_top' ? fromTop : fromBottom, width: fromRight + width - fromLeft, height };
  }
  const x = pin.endsWith('left') ? fromLeft : pin.endsWith('right') ? fromRight : midX;
  const y = pin.startsWith('top') ? fromTop : pin.startsWith('bottom') ? fromBottom : midY;
  return { x, y, width, height };
}

function contains(a: Rect, b: Rect): boolean {
  return b.x >= a.x && b.y >= a.y && b.x + b.width <= a.x + a.width && b.y + b.height <= a.y + a.height;
}

/**
 * LR515 (f): the hit rectangles of the touch things of a screen, from their drawn boxes (device pixels).
 * Each is grown to the family's touch side in real pt on each axis where it is less: evenly to both sides; a side
 * stops at the midline to the nearest other touch thing on that side and at the window's edge less the system's
 * inset; what a stopped side cannot give, the other side gives as far as its own stop lets it. A control inside a
 * control does not stop it. The computer has no touch rectangle: the drawn box.
 */
export function hitRects(layout: WindowLayout, drawn: readonly Rect[], deviceScale: number): Rect[] {
  if (layout.family === 'computer') return drawn.map((r) => ({ ...r }));
  const min = touchMin(layout.family);
  const grow = (lo: number, size: number, want: number, stopLo: number, stopHi: number): [number, number] => {
    if (size >= want) return [lo, size];
    const need = want - size;
    const roomLo = Math.max(0, lo - stopLo);
    const roomHi = Math.max(0, stopHi - (lo + size));
    let giveLo = Math.min(need / 2, roomLo);
    let giveHi = Math.min(need / 2, roomHi);
    giveLo = Math.min(roomLo, giveLo + (need / 2 - giveHi));
    giveHi = Math.min(roomHi, giveHi + (need - giveLo - giveHi));
    return [lo - giveLo, size + giveLo + giveHi];
  };
  return drawn.map((r, at) => {
    let left = layout.insetsPx.left;
    let right = layout.widthPx - layout.insetsPx.right;
    let top = layout.insetsPx.top;
    let bottom = layout.heightPx - layout.insetsPx.bottom;
    drawn.forEach((o, other) => {
      if (other === at || contains(r, o) || contains(o, r)) return;
      const overY = o.y < r.y + r.height && o.y + o.height > r.y;
      const overX = o.x < r.x + r.width && o.x + o.width > r.x;
      if (overY && o.x + o.width <= r.x) left = Math.max(left, (o.x + o.width + r.x) / 2);
      if (overY && o.x >= r.x + r.width) right = Math.min(right, (r.x + r.width + o.x) / 2);
      if (overX && o.y + o.height <= r.y) top = Math.max(top, (o.y + o.height + r.y) / 2);
      if (overX && o.y >= r.y + r.height) bottom = Math.min(bottom, (r.y + r.height + o.y) / 2);
    });
    const [x, width] = grow(r.x, r.width, min.width * deviceScale, left, right);
    const [y, height] = grow(r.y, r.height, min.height * deviceScale, top, bottom);
    return { x, y, width, height };
  });
}

/**
 * LR515 (h): after a change of the window has rested and the screen is laid again, Pause shows if the family
 * changed or either side changed by more than `sideShare` (a share of the side) since the last layout.
 */
export function changeAsksPause(before: WindowLayout, after: WindowLayout, sideShare: number): boolean {
  if (before.family !== after.family) return true;
  const moved = (a: number, b: number): boolean => Math.abs(b - a) / a > sideShare;
  return moved(before.widthPx, after.widthPx) || moved(before.heightPx, after.heightPx);
}
