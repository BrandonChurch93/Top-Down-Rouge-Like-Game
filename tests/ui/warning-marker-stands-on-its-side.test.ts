// THE WARNING'S ENTRY-EDGE MARKER STANDS ON THE SIDE IT NAMES, ITS ARROW TURNED TO IT (row O3030; floor reader 7,
// Dec 12, 2026, MT). Beside tests/ui/warning-entry-marker.test.ts (floor reader 1, row O3025), which holds that a
// marker is shown through the warning and that its NAME tells the side the boss then enters by, and says of
// itself: "Nothing more is held here: not where on that side it is pinned, not its form".
// The plan: game-plan/SCREENS-run.md l.943, "an always-on entry-edge directional marker showing where the boss
// will ride in"; game-plan/ENEMIES-bosses.md l.79, "The boss enters at the locked ring's wall on the side its
// edge marker showed". A marker named for the left that stood at the right, its arrow to the right, would show
// the player the wrong side. The composed files of the warning hold the marker of the right side alone
// (`boss edge marker, right`), so a binder that shows it for another side must move and turn it.
// WHAT IS HELD, for each side the contract can tell (src/sim/contract/types.ts, BossRing.gate, an angle from the
// ring's centre): one marker is shown and named for the side; laid in the real window by its pin
// (src/ui/window-rule.ts, pinnedRect) it lies whole in the window's safe box and nearer its own side than the
// side across; its guide arrow (the part drawn from an icon) is turned from the composed one by the quarter
// turns between the two sides, and stands on the marker's half toward that side. On the side across the
// composed one, and on the composed one, it stands as far from its edge as the composed marker from its own.
// NOT HELD: where along a side it stands; what it lies over; its place on the top and the bottom past the above.
// HOW THE SIDE IS TOLD: the last fight's warning is made due as tests/ui/warning-entry-marker.test.ts makes it,
// and the ring's `gate` is then written by hand to the angle of each side (a boss's own frame tells the left
// and the right alone; a lord's gate may stand anywhere). No word and no number of the game is typed.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { atan2 } from '../../src/core/math';
import { buildData, stepHz } from '../../src/sim/index';
import type { State } from '../../src/sim/index';
import { bound } from '../../src/ui/bound';
import type { LayoutElement } from '../../src/ui/layouts';
import { pinnedRect } from '../../src/ui/window-rule';
import type { Pin, Rect, WindowLayout } from '../../src/ui/window-rule';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const DATA = buildData();
const WARNING = 'boss_warning';
const momentOf = (state: State): string => (state.boss!.last ? 'warning_boss' : 'warning_giant');
/** The name every boss's edge marker begins with (src/ui/edge-marker.ts, FORM). */
const MARKER = 'boss edge marker';
/** The four sides in the order of the arrow's quarter turns (src/ui/edge-marker.ts, TURNS), each with the unit step that points to it: down the screen is the bottom. Units of a direction, no numbers of the game. */
const SIDES = ['top', 'right', 'bottom', 'left'] as const;
type Side = (typeof SIDES)[number];
const STEP: Record<Side, { x: number; y: number }> = { top: { x: 0, y: -1 }, right: { x: 1, y: 0 }, bottom: { x: 0, y: 1 }, left: { x: -1, y: 0 } };
const ACROSS: Record<Side, Side> = { top: 'bottom', right: 'left', bottom: 'top', left: 'right' };
const QUARTER = 90; // degrees: a unit of the turn
const HALF = 2;
/** The most steps a warning is waited for: the warning's own length twice over. A bound of the test, no number of the game. */
const TWICE = 2;
const limit = (): number => TWICE * DATA.number('boss_warning_s') * stepHz();

const sideOfName = (name: string): string => name.slice(name.indexOf(',') + 1).trim();
const markersOf = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => el.name.startsWith(MARKER) && el.hidden !== true);
const arrowOf = (marker: LayoutElement): LayoutElement | undefined => (marker.children ?? []).find((child) => child.icon !== undefined);
const rectOf = (box: number[]): Rect => ({ x: box[0]!, y: box[1]!, width: box[2]!, height: box[3]! });
/** The marker as the window lays it, by its own pin. */
const laid = (lay: WindowLayout, marker: LayoutElement): Rect => pinnedRect(lay, rectOf(marker.box!), marker.pin as Pin);
/** How far a rectangle's side stands inside the same side of another. */
function gap(inner: Rect, outer: Rect, side: Side): number {
  if (side === 'left') return inner.x - outer.x;
  if (side === 'right') return outer.x + outer.width - (inner.x + inner.width);
  if (side === 'top') return inner.y - outer.y;
  return outer.y + outer.height - (inner.y + inner.height);
}
/** How far the arrow's middle stands from the marker's middle toward a side, in the marker's own units. */
function toward(marker: LayoutElement, arrow: LayoutElement, side: Side): number {
  const [, , w, h] = marker.box as [number, number, number, number];
  const [ax, ay, aw, ah] = arrow.box as [number, number, number, number];
  return (ax + aw / HALF - w / HALF) * STEP[side].x + (ay + ah / HALF - h / HALF) * STEP[side].y;
}

/** The last fight's warning of a window, standing: the core at its first step that holds a ring. */
function warningOf(window: string) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const first = core.state()!;
  first.due.bossWarning = DATA.level(first.meta.start.level).fights.length - 1;
  for (let i = 0; i < limit(); i++) {
    core.step();
    const state = core.state()!;
    if (state.boss !== null && state.boss.stage === 'warning' && state.boss.ring !== null) return core;
  }
  return null;
}

describe("the warning's entry-edge marker stands on the side it names, its arrow turned to it (SCREENS-run.md l.943; ENEMIES-bosses.md l.79)", () => {
  for (const window of WINDOWS) {
    for (const side of SIDES) {
      it(`${window}, the entry side told as the ${side}`, () => {
        const core = warningOf(window);
        expect(core, 'a warning that stands with its ring').not.toBeNull();
        const state = core!.state()!;
        state.boss!.ring!.gate = atan2(STEP[side].y, STEP[side].x);
        const lay = core!.layout();
        const composed = layoutFile(WARNING, momentOf(state), lay.family);
        const file = bound(WARNING, composed, state, core!.ui(), true, () => null, core!.view());
        // What the composed file holds: one marker, of one side, with its arrow.
        const sample = composed.elements.find((el) => el.name.startsWith(MARKER));
        expect(sample, 'the composed marker').toBeDefined();
        const from = sideOfName(sample!.name) as Side;
        expect(SIDES, 'the side of the composed marker').toContain(from);
        const sampleArrow = arrowOf(sample!);
        expect(sampleArrow, "the composed marker's arrow").toBeDefined();
        // One marker is shown, named for the side told.
        const shown = markersOf(file.elements);
        expect(shown.map((el) => sideOfName(el.name)), 'the sides of the markers shown').toEqual([side]);
        const marker = shown[0]!;
        // It lies whole in the window's safe box, nearer its own side than the side across.
        const rect = laid(lay, marker);
        for (const each of SIDES) expect(gap(rect, lay.safe, each), `the marker's room inside the ${each} of the safe box`).toBeGreaterThanOrEqual(0);
        expect(gap(rect, lay.safe, side), `its distance from the ${side} against its distance from the ${ACROSS[side]}`).toBeLessThan(gap(rect, lay.safe, ACROSS[side]));
        // On the composed side and the side across it stands as far from its edge as the composed marker from its own.
        if (side === from || side === ACROSS[from]) {
          expect(gap(rect, lay.safe, side), `its distance from the ${side}, against the composed marker's from the ${from}`).toBeCloseTo(gap(laid(lay, sample!), lay.safe, from));
        }
        // The arrow is turned by the quarter turns between the two sides, and stands toward the side.
        const arrow = arrowOf(marker);
        expect(arrow, "the shown marker's arrow").toBeDefined();
        const turns = (SIDES.indexOf(side) - SIDES.indexOf(from) + SIDES.length) % SIDES.length;
        const whole = SIDES.length * QUARTER;
        expect((arrow!.rotate ?? 0) % whole, "the arrow's turn").toBe(((sampleArrow!.rotate ?? 0) + turns * QUARTER) % whole);
        expect(toward(marker, arrow!, side), `how far the arrow stands toward the ${side} of its marker`).toBeGreaterThan(0);
        expect(toward(sample!, sampleArrow!, from), `how far the composed arrow stands toward the ${from} of its marker`).toBeGreaterThan(0);
      });
    }
  }
});
