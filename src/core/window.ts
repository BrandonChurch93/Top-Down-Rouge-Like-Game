// The window in use: its size in device pixels, its insets, and what the plan reads from it.
// Phase 0 holds two things of the window rule: the on-screen cap row (LR515, point (i)) and the
// visible area (game-plan/BALANCE-feel.md, section 1). The layout family and the scale s of LR515
// (c) and (d) are built with the screens, not here.

export interface Insets { top: number; right: number; bottom: number; left: number }

export interface WindowSpec {
  /** The name in `windows` of config/showcase.json, or null for a window that is none of them. */
  name: string | null;
  /** Device pixels. */
  width: number;
  height: number;
  /** Device pixels per point. */
  deviceScale: number;
  /** Whether the window is a touch window (LR515, point (d)). */
  touch: boolean;
  /** The system's insets, in points. */
  insets: Insets;
}

export type CapRow = 'phone' | 'ipad' | 'computer';

export interface CapRule {
  /** The shorter side, in points, from which a touch window takes the iPad row. */
  ipadMinShortSidePt: number;
}

/** LR515, point (i): no touch, Computer; a touch window whose shorter side is the line or more, iPad; any other, Phone. */
export function capRow(win: WindowSpec, rule: CapRule): CapRow {
  if (!win.touch) return 'computer';
  const shorterPt = Math.min(win.width, win.height) / win.deviceScale;
  return shorterPt >= rule.ipadMinShortSidePt ? 'ipad' : 'phone';
}

export interface ViewRule { areaL2: number; minAspect: number; maxAspect: number }
export interface View { widthL: number; heightL: number; pxPerL: number }

/**
 * The equal visible area rule (game-plan/BALANCE-feel.md, section 1): width = sqrt(area * ar),
 * height = sqrt(area / ar), with the aspect clamped. Beyond the clamp the short axis holds and
 * the long one opens, with no bars.
 */
export function visibleArea(width: number, height: number, rule: ViewRule): View {
  if (!(width > 0) || !(height > 0)) throw new Error(`A window has a size above 0, got ${width} by ${height}`);
  const ar = width / height;
  const clamped = Math.min(rule.maxAspect, Math.max(rule.minAspect, ar));
  let widthL = Math.sqrt(rule.areaL2 * clamped);
  let heightL = Math.sqrt(rule.areaL2 / clamped);
  if (ar > rule.maxAspect) widthL = heightL * ar;
  if (ar < rule.minAspect) heightL = widthL / ar;
  return { widthL, heightL, pxPerL: width / widthL };
}

export function noInsets(): Insets {
  return { top: 0, right: 0, bottom: 0, left: 0 };
}
