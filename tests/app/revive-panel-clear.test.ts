// AT REST THE PANEL OF THE FALLEN PROMPT STANDS CLEAR OF THE RING ROUND THE FALLEN RIDER (the keeper's row O2775:
// "at rest on the sideways phone the Revive prompt's panel covers a part of the ring round the fallen rider,
// about 14 percent by floor reader 6's own figure"; and the second part of row O2787, by floor reader 3's
// reading: "that the panel covers the rider's bar is not meant"). Lent by the screens app builder, Dec 10, 2026,
// 5:18 PM MT, and his word of 5:29 PM MT: "measure against the carried prompt's own stand-in ring box at the
// view's zoom, no number typed".
//
// THE PLAN: game-plan/LEAD-RULINGS.md l.210 (LR153), "leave the frozen rider and nearby world marks uncovered"
// and "its inner edge 1 L clear of the rider's ring; the ring is drawn on every shape, 3 L across";
// game-plan/SCREENS-run.md l.1144, "verify the prompt does not intersect the rider or its nearest existing tell";
// research/round7/compose/look/revive_prompt/RULES.md (the arrangement of each shape): the panel as laid stands
// clear of the ring on every shape at the three Text sizes.
//
// WHY IT CAN FAIL ON A RIDE THOUGH THE FILE IS CLEAR: the carried file draws its stand-in field, with the ring in
// it, for the view that shows the window itself (the state's `view.base`). A ride stands closer (the field zoom),
// so the same ring of ground is more pixels of the window, and the panel keeps the file's place.
//
// HOW IT IS HELD, in each window of the showcase at each Text size, on a ride of the app's own at its start (he
// has not moved: at rest), the lethal hit by this test's hand (as tests/app/death-moment.test.ts `struck` has it):
//   - THE RING AS THE RIDE SHOWS IT: the box of the carried file's own stand-in ring (the group of the stand-in
//     field that holds the shapes `ring`), laid as the composer lays it in the fixed look (the yardstick is the
//     composed ring line against its own carried box: nothing of the composer's rule is written again here), then
//     grown by the view's own measure (the base's side over the side shown) about the rider's ground pivot as the
//     view shows it in the window (src/ui/edge-marker.ts `place`: "the view's rectangle fills the window");
//   - THE RIDER'S BAR likewise: the carried stand-in bar under the mount, about the same pivot;
//   - THE PANEL: the composed plate of the prompt's panel (the one piece pinned `centre` that holds parts of its
//     own), as the page composes it over the ride.
// THE RED: the panel's box meets the ring's box. The measure is printed: how deep, in pixels and as a share of
// the ring's side, and the view's measure.
// No number of the game is typed: every place is read from the state, the layout, the carried file and the
// composed screen.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { each } from '../../src/ui/bind';
import { MOMENT as PROMPT, screens } from '../../src/ui/binders/revive_prompt';
import { pctOf } from '../../src/ui/chest-extras';
import { compose } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, handLimit, layoutFile, makeCore, quietField, SEED } from './helpers';

/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const SCREEN = screens[0];
/** The middle of a length: half of it. */
const HALF = 2;
const X = 0, Y = 1, W = 2, H = 3;
const RING = 'ring';
const CENTRE = 'centre';

/** A ride of the first level at its start with the prompt standing: he has not moved. */
function fallenAtRest(window: string, scale: number): Core {
  const core = makeCore(window, SEED, quietField);
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  core.step();
  const struck = core.state()!;
  struck.rider.reviveLeft = settingNumber('revive_charges');
  struck.rider.hp = 0;
  for (let n = 0; core.state()!.run.overlay === null && core.state()!.run.end === null && n < handLimit(); n++) core.step();
  expect(core.state()!.run.overlay?.kind).toBe('revive');
  expect(core.screen()).toEqual({ id: SCREEN, moment: PROMPT });
  return core;
}

/** The carried stand-in ring: the group that holds the shapes `ring`, and the first of them. */
function ringOf(file: LayoutFile): { group: LayoutElement; line: LayoutElement } {
  const groups = [...each(file.elements)].filter((el) => (el.children ?? []).some((c) => c.shape === RING));
  expect(groups.length, 'the groups of the carried file that hold a ring').toBe(1);
  return { group: groups[0]!, line: groups[0]!.children!.find((c) => c.shape === RING)! };
}
/** The carried stand-in bar of the rider: the plain box of the ring's own field that stands last before the ring and is not a picture (the track under the mount). */
function barOf(file: LayoutFile, group: LayoutElement): LayoutElement {
  const field = file.elements.find((el) => (el.children ?? []).includes(group))!;
  const before = field.children!.slice(0, field.children!.indexOf(group)).filter((el) => el.picture === undefined && el.shape === undefined && el.box !== undefined);
  expect(before.length, 'the plain boxes of the stand-in field before the ring: the bar\'s track and its fill').toBeGreaterThan(0);
  return before[0]!;
}

/** A box of the stand-in field as the fixed look lays it, by the yardstick of the composed ring line against its carried box. */
function laidInField(file: LayoutFile, core: Core, group: LayoutElement, line: LayoutElement, box: readonly number[]): Rect {
  const fixed = compose(file, core.layout(), { overScene: false, words, nameOf, deviceScale: core.window().deviceScale });
  const rings = fixed.items.filter((item) => item.kind === RING);
  expect(rings.length, 'the ring lines of the fixed look').toBeGreaterThan(0);
  const first = rings[0]!.rect;
  const k = first.width / line.box![W]!;
  const fieldX = first.x - (group.box![X]! + line.box![X]!) * k;
  const fieldY = first.y - (group.box![Y]! + line.box![Y]!) * k;
  return { x: fieldX + box[X]! * k, y: fieldY + box[Y]! * k, width: box[W]! * k, height: box[H]! * k };
}

/** A laid box of the stand-in field as the ride shows it: grown by the view's measure about the stand-in's own pivot, and that pivot stood on the rider's as the view shows it. */
function onRide(core: Core, box: Rect, pivotLaid: { x: number; y: number }): Rect {
  const { view, rider } = core.state()!;
  const lay = core.layout();
  const grow = view.base.w / view.w;
  const px = ((rider.pos.x - (view.x - view.w / HALF)) / view.w) * lay.widthPx;
  const py = ((rider.pos.y - (view.y - view.h / HALF)) / view.h) * lay.heightPx;
  return { x: px + (box.x - pivotLaid.x) * grow, y: py + (box.y - pivotLaid.y) * grow, width: box.width * grow, height: box.height * grow };
}

/** How deep two boxes meet, on each axis; nought or less on an axis where they are apart. */
const depth = (a: Rect, b: Rect): { across: number; down: number } => ({
  across: Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x),
  down: Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y),
});
/** The rounding of a place on the screen, in pixels (tests/app/revive-patch-follows.test.ts has the same): two boxes that share an edge do not meet. */
const HAIR = 1 / 100;
const meets = (a: Rect, b: Rect): boolean => depth(a, b).across > HAIR && depth(a, b).down > HAIR;

/** The composed plate of the prompt's panel: the piece pinned `centre` that holds parts of its own. */
function panelOf(core: Core, file: LayoutFile): Rect {
  const panels = file.elements.filter((el) => el.pin === CENTRE && el.part !== undefined && el.children !== undefined);
  expect(panels.length, 'the panels of the carried file').toBe(1);
  const plates = composed(core).items.filter((item) => item.kind !== 'text' && item.piece?.part === panels[0]!.part);
  expect(plates.length, 'the composed plates of the panel').toBe(1);
  return plates[0]!.rect;
}

const round = (n: number): number => Math.round(n * 100) / 100;

describe('the FALLEN prompt at rest: the panel stands clear of the ring round the fallen rider and of his bar (O2775, O2787 b)', () => {
  for (const window of WINDOWS) {
    it(`${window}: at each Text size the panel's box meets neither the ring's box nor the rider's bar as the ride shows them`, () => {
      const faults: string[] = [];
      const told: string[] = [];
      for (const scale of textScales()) {
        const core = fallenAtRest(window, scale);
        const lay = core.layout();
        const file = layoutFile(SCREEN, PROMPT, lay.family, scale);
        const { group, line } = ringOf(file);
        const ringLaid = laidInField(file, core, group, line, group.box!);
        const pivotLaid = { x: ringLaid.x + ringLaid.width / HALF, y: ringLaid.y + ringLaid.height / HALF };
        const ring = onRide(core, ringLaid, pivotLaid);
        const bar = onRide(core, laidInField(file, core, group, line, barOf(file, group).box!), pivotLaid);
        const panel = panelOf(core, file);
        const { view } = core.state()!;
        // THE GROUND: in the fixed look, the file's own view, the panel is clear of the ring.
        const fixedPanel = compose(file, lay, { overScene: false, words, nameOf, deviceScale: core.window().deviceScale }).items.filter((item) => item.kind !== 'text' && item.piece?.part === file.elements.find((el) => el.pin === CENTRE && el.part !== undefined && el.children !== undefined)!.part);
        expect(fixedPanel.length, `${window} at ${scale}: the plates of the panel in the fixed look`).toBe(1);
        expect(meets(fixedPanel[0]!.rect, ringLaid), `${window} at ${scale}: in the file's own view the panel meets the ring's box`).toBe(false);
        const d = depth(panel, ring);
        const least = Math.min(d.across, d.down);
        told.push(`${window} at ${scale}: the view's measure ${round(view.base.w / view.w)}; the ring's box ${round(ring.width)} px a side; the panel ${meets(panel, ring) ? `reaches ${round(least)} px into it (${round(least / ring.width)} of its side)` : `stands ${round(-Math.max(d.across < 0 ? d.across : -Infinity, d.down < 0 ? d.down : -Infinity))} px clear of it`}`);
        if (meets(panel, ring)) faults.push(`${window} at ${scale}: the panel reaches ${round(least)} px into the ring's box (${round(least / ring.width)} of its side) at the view's measure ${round(view.base.w / view.w)}`);
        if (meets(panel, bar)) faults.push(`${window} at ${scale}: the panel meets the rider's bar`);
      }
      console.log(told.join('\n'));
      expect(faults).toEqual([]);
    }, RIDES_LOOP_MS);
  }
});
