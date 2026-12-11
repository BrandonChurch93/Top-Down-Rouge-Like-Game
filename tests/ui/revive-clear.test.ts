// THE BLOCK OF THE FALLEN PROMPT, MOVED OFF THE RING ROUND THE RIDER (src/ui/revive-patch.ts `reviveClear`; the
// keeper's row O2775: "at rest on the sideways phone the Revive prompt's panel covers a part of the ring round
// the fallen rider"). The function alone, on the real composer; that the page lays it is held by
// tests/app/revive-panel-clear.test.ts.
//
// WHAT IS HELD, in each window of the showcase at each Text size, on the view of a ride of the app's own (the
// first level at its start), with the rider where the ride has him and at made places of the view:
//   1. PURE: what is given is not written on; a list it moves nothing of comes back the same list;
//   2. ONE BLOCK, ONE STEP: the pieces it writes again are the top pieces pinned `centre`, all of them or none;
//      each differs from the carried one in its box alone, by one same step along one axis, its size kept;
//   3. AWAY, THE LEAST: the step is away from the ring on the side the file has the panel; after it the composed
//      panel's inner edge is on the edge of the ring's box as the ride shows it, or the room ran out first;
//   4. THE ROOM: after it every word and every control of the block, as composed, lies in the real safe box
//      where it did before; and where the room ran out, one of them lies on the safe box's edge;
//   5. WHERE THE RIDE HAS HIM the panel is clear of the ring's box in every window (the row);
//   6. a list with no ring, and a list with no panel, comes back the same list.
// The ring's box as the ride shows it is measured as tests/app/revive-panel-clear.test.ts measures it: the
// carried stand-in ring's group, by the yardstick of the fixed look's own ring line, grown by the view's measure
// about the place. No pixel and no length of the game is typed: the places are shares of the view, the test's own.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { State } from '../../src/sim/index';
import { each } from '../../src/ui/bind';
import { MOMENT, screens } from '../../src/ui/binders/revive_prompt';
import { compose } from '../../src/ui/compose';
import type { Composed } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { reviveClear } from '../../src/ui/revive-patch';
import { textScales } from '../../src/ui/window-rule';
import type { Rect, WindowLayout } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { SEED, WINDOW_NAMES, layoutFile, makeCore, quietField } from '../app/helpers';

/** The limit of a test of this file, in milliseconds: it reads carried files and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const SCREEN = screens[0];
const HALF = 2;
const X = 0, Y = 1, W = 2, H = 3;
const RING = 'ring';
const CENTRE = 'centre';
/** The made places across the view, as shares of its side: near one edge, the middle, near the other (tests/ui/revive-patch.test.ts has the same). The test's own. */
const EIGHTHS = 8;
const ACROSS: readonly number[] = [1, EIGHTHS / HALF, EIGHTHS - 1].map((n) => n / EIGHTHS);
/** The digits a place in the window is held to: the arithmetic's, not the game's. */
const NEAR = 6;
const SLACK = 1 / 10 ** NEAR;

interface Ride { state: State; lay: WindowLayout; deviceScale: number }
function ride(window: string): Ride {
  const core = makeCore(window, SEED, quietField);
  core.act(RIDE);
  core.step();
  return { state: core.state()!, lay: core.layout(), deviceScale: core.window().deviceScale };
}
const placeAt = (v: State['view'], sx: number, sy: number): { x: number; y: number } => ({ x: v.x - v.w / HALF + sx * v.w, y: v.y - v.h / HALF + sy * v.h });
const composedOf = (file: LayoutFile, elements: readonly LayoutElement[], r: Ride, overScene: boolean): Composed => compose({ ...file, elements: [...elements] }, r.lay, { overScene, words, nameOf, deviceScale: r.deviceScale });

/** The carried stand-in ring: the group that holds the shapes `ring`, and the first of them. */
function ringOf(file: LayoutFile): { group: LayoutElement; line: LayoutElement } {
  const groups = [...each(file.elements)].filter((el) => (el.children ?? []).some((c) => c.shape === RING));
  expect(groups.length, 'the groups of the carried file that hold a ring').toBe(1);
  return { group: groups[0]!, line: groups[0]!.children!.find((c) => c.shape === RING)! };
}
/** The ring's box as the ride shows it about a place: the carried group's, by the yardstick of the fixed look's ring line, grown by the view's measure. */
function ringAt(file: LayoutFile, r: Ride, at: { x: number; y: number }): Rect {
  const { group, line } = ringOf(file);
  const first = composedOf(file, file.elements, r, false).items.filter((item) => item.kind === RING)[0]!.rect;
  const k = first.width / line.box![W]!;
  const { view } = r.state;
  const width = group.box![W]! * k * (view.base.w / view.w);
  const height = group.box![H]! * k * (view.base.h / view.h);
  const px = ((at.x - (view.x - view.w / HALF)) / view.w) * r.lay.widthPx;
  const py = ((at.y - (view.y - view.h / HALF)) / view.h) * r.lay.heightPx;
  return { x: px - width / HALF, y: py - height / HALF, width, height };
}
/** The panel of a list: the top piece pinned `centre` with a part and pieces of its own. */
const panelIn = (elements: readonly LayoutElement[]): LayoutElement => elements.find((el) => el.pin === CENTRE && el.part !== undefined && el.children !== undefined)!;
/** The composed plate of the panel. */
function plateOf(composed: Composed, panel: LayoutElement): Rect {
  const plates = composed.items.filter((item) => item.kind !== 'text' && item.piece?.part === panel.part);
  expect(plates.length, 'the composed plates of the panel').toBe(1);
  return plates[0]!.rect;
}
/** The words and the controls of a composed prompt that are of its block: the controls that are live or dim under the prompt's own roles, and the words inside the panel's plate or a control. The HUD's are not of it. */
function blockPieces(composed: Composed, file: LayoutFile, moved: readonly LayoutElement[]): Rect[] {
  const keys = new Set(moved.filter((el) => el.pin === CENTRE).flatMap((el) => [...each([el])]).map((el) => el.text_key).filter((k): k is string => k !== undefined));
  const controls = composed.controls.filter((k) => keys.has(k.id)).map((k) => k.drawn);
  expect(controls.length, 'the controls of the block').toBeGreaterThan(0);
  const plate = plateOf(composed, panelIn(file.elements));
  const inside = (r: Rect, of: Rect): boolean => r.x >= of.x - SLACK && r.y >= of.y - SLACK && r.x + r.width <= of.x + of.width + SLACK && r.y + r.height <= of.y + of.height + SLACK;
  const texts = composed.items.filter((item) => item.kind === 'text' && (inside(item.rect, plate) || controls.some((c) => inside(item.rect, c)))).map((item) => item.rect);
  return [...controls, ...texts];
}
const within = (r: Rect, safe: Rect): boolean => r.x >= safe.x - SLACK && r.y >= safe.y - SLACK && r.x + r.width <= safe.x + safe.width + SLACK && r.y + r.height <= safe.y + safe.height + SLACK;

describe("the FALLEN prompt's block, moved off the ring round the rider (reviveClear)", () => {
  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window}, Text ${scale}: one block, one step away from the ring, the least, its words and controls kept in the safe box; where the ride has him the panel is clear`, () => {
      const r = ride(window);
      const { state, lay } = r;
      const file = layoutFile(SCREEN, MOMENT, lay.family, scale);
      const ringCarried = ringOf(file).group.box!;
      const panelCarried = panelIn(file.elements).box!;
      // The side the file has the panel on: the axis and the way of a step away from the ring.
      const right = panelCarried[X]! >= ringCarried[X]! + ringCarried[W]!;
      const under = panelCarried[Y]! >= ringCarried[Y]! + ringCarried[H]!;
      expect(right || under, 'the file has the panel at his right or under him').toBe(true);
      const before = composedOf(file, file.elements, r, true);
      const places = [state.rider.pos, ...ACROSS.flatMap((sx) => ACROSS.map((sy) => placeAt(state.view, sx, sy)))];
      let movedOnce = false;
      places.forEach((at, n) => {
        const where = n === 0 ? 'where the ride has him' : `at the made place ${n}`;
        const given = structuredClone(file.elements);
        const out = reviveClear(file.elements, at, state.view, lay);
        // 1. Pure.
        expect(file.elements, `${where}: what was given is not written on`).toEqual(given);
        expect(out.length).toBe(file.elements.length);
        const changed = out.filter((el, i) => el !== file.elements[i]);
        const ring = ringAt(file, r, at);
        const plateWas = plateOf(before, panelIn(file.elements));
        const reachWas = right ? ring.x + ring.width - plateWas.x : ring.y + ring.height - plateWas.y;
        if (changed.length === 0) {
          expect(out, `${where}: a list it moves nothing of is the same list`).toBe(file.elements);
          // Nothing moved: the panel was clear, or there was no room at all.
          const roomWas = Math.min(...blockPieces(before, file, file.elements).map((p) => (right ? lay.safe.x + lay.safe.width - (p.x + p.width) : lay.safe.y + lay.safe.height - (p.y + p.height))));
          expect(reachWas <= SLACK || roomWas <= SLACK, `${where}: unmoved, though the panel reaches ${reachWas} px over the ring's box and the room is ${roomWas} px`).toBe(true);
          if (n === 0) expect(reachWas, `${where}: the panel reaches over the ring's box`).toBeLessThanOrEqual(SLACK);
          return;
        }
        movedOnce = true;
        // 2. One block, one step.
        const block = file.elements.filter((el) => el.pin === CENTRE);
        expect(changed.length, `${where}: the pieces written again are the block's, all of them`).toBe(block.length);
        const steps = changed.map((el) => {
          const from = file.elements[out.indexOf(el)]!;
          expect(from.pin, `${where}: ${el.name} is of the block`).toBe(CENTRE);
          expect({ ...el, box: from.box }, `${where}: ${el.name} differs in its box alone`).toEqual(from);
          expect([el.box![W], el.box![H]], `${where}: ${el.name} keeps its size`).toEqual([from.box![W], from.box![H]]);
          return { x: el.box![X]! - from.box![X]!, y: el.box![Y]! - from.box![Y]! };
        });
        for (const step of steps) {
          expect(Math.abs(step.x - steps[0]!.x) <= SLACK && Math.abs(step.y - steps[0]!.y) <= SLACK, `${where}: every piece by the same step`).toBe(true);
        }
        // 3. Away, along the file's own axis, the least.
        const step = steps[0]!;
        expect(right ? step.y : step.x, `${where}: no step across the file's axis`).toBe(0);
        expect(right ? step.x : step.y, `${where}: the step is away from the ring`).toBeGreaterThan(0);
        const after = composedOf(file, out, r, true);
        const plate = plateOf(after, panelIn(out));
        const reach = right ? ring.x + ring.width - plate.x : ring.y + ring.height - plate.y;
        expect(reach, `${where}: the panel is moved no further than off the ring's box`).toBeGreaterThanOrEqual(-SLACK);
        // 4. The room.
        const pieces = blockPieces(after, file, out);
        const piecesWas = blockPieces(before, file, file.elements);
        expect(pieces.length).toBe(piecesWas.length);
        pieces.forEach((p, i) => { if (within(piecesWas[i]!, lay.safe)) expect(within(p, lay.safe), `${where}: a word or a control of the block left the safe box: ${JSON.stringify(p)}`).toBe(true); });
        if (reach > SLACK) {
          const room = Math.min(...pieces.map((p) => (right ? lay.safe.x + lay.safe.width - (p.x + p.width) : lay.safe.y + lay.safe.height - (p.y + p.height))));
          expect(Math.abs(room), `${where}: the panel still reaches ${reach} px over the ring's box, so the room has run out`).toBeLessThanOrEqual(SLACK);
        }
        // 5. Where the ride has him: clear.
        if (n === 0) expect(reach, `${where}: the panel reaches over the ring's box`).toBeLessThanOrEqual(SLACK);
      });
      // The made places hold one where the panel must give way: the test is not idle.
      expect(movedOnce, 'at one place at least the block is moved').toBe(true);
    }, TEST_MS);
  }

  it('a list with no ring, and a list with no panel, comes back the same list', () => {
    const r = ride(WINDOWS[0]!);
    const file = layoutFile(SCREEN, MOMENT, r.lay.family);
    const at = placeAt(r.state.view, ACROSS[ACROSS.length - 1]!, ACROSS[1]!);
    expect(reviveClear(file.elements, at, r.state.view, r.lay), 'the carried list is moved at this place').not.toBe(file.elements);
    const { group } = ringOf(file);
    const noRing: LayoutElement[] = file.elements.map((el) => ((el.children ?? []).includes(group) ? { ...el, children: el.children!.filter((c) => c !== group) } : el));
    expect(reviveClear(noRing, at, r.state.view, r.lay)).toBe(noRing);
    const noPanel: LayoutElement[] = file.elements.filter((el) => el !== panelIn(file.elements));
    expect(reviveClear(noPanel, at, r.state.view, r.lay)).toBe(noPanel);
  }, TEST_MS);
});
