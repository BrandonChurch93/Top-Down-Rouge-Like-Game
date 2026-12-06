// The rows of slots thinned over a big body (src/ui/hud-top.ts `partsUnderBody`, `UNDER_BODY_SHARE`; the lead's
// ruling of Dec 5, 2026, 12:51 PM MT). In a file of its own: it reads the screens of live play of src/ui/flow.ts,
// which reads src/ui/hud-top.ts.
import { LIVE_SCREENS } from './flow';
import { HUD_OVER_PARTS } from './hud-top';
import type { HudOverPart } from './hud-top';
import type { LayoutElement } from './layouts';

const FULL = 1; // the whole of a share: a unit

/**
 * The laid pieces with the rows under a body thinned: each piece of a part whose strength is less than the
 * whole stands at that share of its own strength (its children with it, src/ui/compose.ts), every other piece
 * the very one. Only on a screen of live play: "never under a panel" (the ruling). The boss's own marker, the
 * boss's block, the clock and Pause are no pieces of a part and keep their strength. With every part whole,
 * the very list, so that nothing is composed again for it.
 */
export function thinUnder(elements: LayoutElement[], strengths: Readonly<Record<string, number>>, screenId: string): LayoutElement[] {
  if (!LIVE_SCREENS.includes(screenId)) return elements;
  const parts = (Object.keys(HUD_OVER_PARTS) as HudOverPart[]).filter((part) => (strengths[part] ?? FULL) < FULL);
  if (parts.length === 0) return elements;
  return elements.map((el) => {
    const part = parts.find((p) => HUD_OVER_PARTS[p].test(el.name));
    return part === undefined ? el : { ...el, opacity: (el.opacity ?? FULL) * strengths[part]! };
  });
}
