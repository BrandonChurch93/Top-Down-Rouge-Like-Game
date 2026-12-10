// What the app lays of danger at the HUD-safe border, in the order it is drawn (rows O877 and O1372).
//
// The plan: game-plan/BALANCE-feel.md l.105 ("every off-screen attack MUST paint an always-on HUD-safe
// attack-entry chevron"), l.127 (always on, never hidden by `offscreen_arrows`: the boss's and the Runner's
// marker, "both Runner exit gate edge marks during a `9 L` Runner fight", the attack-entry chevrons), l.405
// (the HUD-safe rectangle on whose border each is pinned).
//
// Three readers, each pure and each held by its own tests: the attack-entry chevrons (src/ui/edge-marker.ts,
// entryChevrons; a boss's lane by its card, src/ui/lane-entry.ts), the marks of a ring's gates
// (src/ui/gate-marks.ts) and the boss's marker (edge-marker.ts, bossMarker). This is the ONE place that lays
// them together, so that the app's page (src/app/game.ts) asks one thing and a test can hold what it asks
// (tests/ui/border-danger.test.ts). Pure: no Pixi, no page, no clock.
import type { State } from '../sim/contract/index';
import { bossMarker, entryChevrons } from './edge-marker';
import { gateMarks } from './gate-marks';
import type { LayoutElement } from './layouts';
import type { WindowLayout } from './window-rule';

/**
 * The danger marks of the border, the last on top: the attack-entry chevrons, the gates' marks, the boss's marker.
 * `form` is the composed boss's marker (edge-marker.ts, bossMarkerForm). `barShown`: the boss's block stands on
 * the screen (the screen laid is the boss's bar): the border is then laid from the view's own strip and the
 * boss's marker stands under his block; in the field the border is laid from the top row's share of the
 * window's height (`row`: src/ui/hud-top.ts, hudRowShare) and no boss's marker is laid, as it stood.
 * PICK (BALANCE-feel.md l.127 names the marks and no order among them): a gate's mark lies under the boss's
 * marker and over a chevron where they meet; the app's `clearOfHud` moves each off the HUD as before, and
 * nothing here moves two danger marks off each other (not measured in a ridden fight). To undo: the order below.
 */
export function dangerOnBorder(form: LayoutElement, state: State, lay: WindowLayout, barShown: boolean, row: number): LayoutElement[] {
  const share = barShown ? undefined : row;
  const marker = barShown ? bossMarker(form, state, lay) : null;
  return [...entryChevrons(form, state, lay, share), ...gateMarks(form, state, lay, share), ...(marker === null ? [] : [marker])];
}
