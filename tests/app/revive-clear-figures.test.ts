// THE FIGURES OF THE FALLEN PANEL MOVED OFF THE RING (the keeper's row O2775; the lead's O2775 word: "no cover
// of the ring by the panel at rest, in the four windows at the three text sizes. If that clear and the safe box
// cannot both hold at some size, bring the figures and I carry them to the plans owner; no builder picks which
// gives way").
//
// WHAT IS HELD, on a ride of the app's own at its start with the prompt standing, in each window of the showcase
// at each Text size, with floor reader 9's `reviveClear` laid by the page (src/app/game.ts):
//   - every piece of the composed prompt that bears a word or takes a press stands inside the window's safe box;
//   - the panel's plate, where it passes the safe box, passes it by no more than the block was moved.
// WHAT IS ONLY PRINTED, for the plans' owner: how far the block was moved, how far the plate's rim passes the
// safe box, the room left between the words and the controls and the safe box, and between the plate and the
// window's own edge.
// No number of the game is typed: every place is read from the layout, the carried file and the composed screen.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { MOMENT as PROMPT, screens } from '../../src/ui/binders/revive_prompt';
import { pctOf } from '../../src/ui/chest-extras';
import { compose } from '../../src/ui/compose';
import { textScales } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, handLimit, layoutFile, makeCore, quietField, SEED } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const SCREEN = screens[0];
const CENTRE = 'centre';
/** The middle of a length: half of it. */
const HALF = 2;
/** The rounding of a place on the screen, in pixels (tests/app/revive-panel-clear.test.ts has the same). */
const HAIR = 1 / 100;
const round = (n: number): number => Math.round(n / HAIR) * HAIR;

function fallenAtRest(window: string, scale: number): Core {
  const core = makeCore(window, SEED, quietField);
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  core.step();
  const struck = core.state()!;
  struck.rider.reviveLeft = settingNumber('revive_charges');
  struck.rider.hp = 0;
  for (let n = 0; core.state()!.run.overlay === null && core.state()!.run.end === null && n < handLimit(); n++) core.step();
  expect(core.screen()).toEqual({ id: SCREEN, moment: PROMPT });
  return core;
}

/** How far a box passes the safe box, the most of its four sides; nought or less where it is inside. */
const past = (r: Rect, safe: Rect): number => Math.max(safe.x - r.x, safe.y - r.y, r.x + r.width - (safe.x + safe.width), r.y + r.height - (safe.y + safe.height));

describe('the FALLEN prompt at rest with its block moved off the ring: the words and the controls keep the safe box (O2775)', () => {
  for (const window of WINDOWS) {
    it(`${window}: at each Text size no word and no control passes the safe box, and the plate passes it by no more than the block was moved`, () => {
      const faults: string[] = [];
      const told: string[] = [];
      for (const scale of textScales()) {
        const core = fallenAtRest(window, scale);
        const lay = core.layout();
        const file = layoutFile(SCREEN, PROMPT, lay.family, scale);
        const part = file.elements.find((el) => el.pin === CENTRE && el.part !== undefined && el.children !== undefined)!.part;
        const plateOf = (items: ReturnType<typeof composed>['items']): Rect => items.find((item) => item.kind !== 'text' && item.piece?.part === part)!.rect;
        const fixed = plateOf(compose(file, lay, { overScene: false, words, nameOf, deviceScale: core.window().deviceScale }).items);
        const page = composed(core);
        const items = page.items;
        const plate = plateOf(items);
        const moved = Math.hypot(plate.x - fixed.x, plate.y - fixed.y);
        // The block's own: the words and the controls whose middle lies on the panel's plate (the strip of the run above it is not of the prompt).
        const onPlate = (rect: Rect): boolean => Math.abs(rect.x + rect.width / HALF - (plate.x + plate.width / HALF)) <= plate.width / HALF && Math.abs(rect.y + rect.height / HALF - (plate.y + plate.height / HALF)) <= plate.height / HALF;
        const pressed = page.controls.map((control) => control.drawn).filter(onPlate);
        const held = [...items.filter((item) => item.kind === 'text').map((item) => item.rect).filter(onPlate), ...pressed];
        expect(pressed.length, `${window} at ${scale}: the controls on the panel's plate`).toBeGreaterThan(0);
        const worst = Math.max(...held.map((rect) => past(rect, lay.safe)));
        const rim = past(plate, lay.safe);
        told.push(`${window} at ${scale}: a point is ${round(lay.pxPerUnit)} px; the block moved ${round(moved)} px (${round(moved / lay.pxPerUnit)} pt); the plate's rim ${rim > HAIR ? `passes the safe box by ${round(rim)} px (${round(rim / lay.pxPerUnit)} pt)` : `is ${round(-rim)} px inside the safe box`}; the words and the controls keep ${round(-worst)} px to it; the plate stands ${round(plate.x)} px from the window's left edge, ${round(lay.widthPx - plate.x - plate.width)} from its right, ${round(plate.y)} from its top and ${round(lay.heightPx - plate.y - plate.height)} from its bottom`);
        if (worst > HAIR) faults.push(`${window} at ${scale}: a word or a control passes the safe box by ${round(worst)} px`);
        if (rim > moved + HAIR) faults.push(`${window} at ${scale}: the plate passes the safe box by ${round(rim)} px, more than the ${round(moved)} px the block was moved`);
      }
      console.log(told.join('\n'));
      expect(faults).toEqual([]);
    }, RIDES_LOOP_MS);
  }
});
