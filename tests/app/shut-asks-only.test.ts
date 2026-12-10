// THE CORE'S `shut` ASKS AND CHANGES NOTHING, THE REVIEW DOOR'S CHOICE TOO.
//
// THE RULE HELD (src/app/core.ts, `Core.shut`: "Nothing is changed by the asking: a reducer's answer is a step,
// and no step is taken here"): the page asks `shut` of every control each time it composes a screen
// (src/app/game.ts; tests/app/helpers.ts `composed`). A page with no save asks the screen's reducer too since
// the Import went through the save (O355; exact-rules l.129, H6: a page with no save reads no code). The review
// door of the play copy (src/app/review-door.ts) answers a press on a row of its choice by CHOOSING the row, in
// its own memory: asked through the door's road, every compose of the Title walked the choice to its last row,
// and the caption no longer said what the door held (tests/app/review-plate.test.ts, 4 failed of 18).
//
// HELD HERE: on the Title and on Main of the play copy with no save, `shut` of every row of the door's choice
// says the row is not shut, the door's choice after the asking is the choice before it, and a second compose
// draws the caption the first drew. A press on a row still chooses it (the asking alone is still).
// No number of the game is typed: the rows are the data's list.
import '../ui/fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { reviewDoor, zoomCaption, zoomControl } from '../../src/app/review-door';
import { buildData, fieldZoomChoices } from '../../src/sim/contract/index';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { widths } from '../../src/ui/own-words';
import { WINDOWS } from './hand-head';
import { composed, SEED, windowOf } from './helpers';

beforeAll(async () => { await widths(); });

const ROWS = fieldZoomChoices(buildData()).map((_, i) => zoomControl(i));
const captions = (core: ReturnType<typeof createCore>, said: string): number =>
  composed(core).items.filter((item) => item.kind === 'text' && item.text === said).length;

describe('the asking of `shut` leaves the review door\'s choice as it was (the play copy with no save)', () => {
  for (const window of WINDOWS) {
    for (const onMain of [false, true]) {
      it(`${window}, ${onMain ? 'Main' : 'the Title'}: every row asked, the choice and the caption are the same`, () => {
        const door = reviewDoor();
        const core = createCore({ window: windowOf(window), seed: SEED, review: door as never });
        if (onMain) expect(core.act(MAIN_MENU), 'the fresh Title opens Main').toBe('screen');
        expect(core.screen().id).toBe(onMain ? 'main_menu' : 'title');
        expect(ROWS.length, 'the data names rows').toBeGreaterThan([].length);
        const before = door.fieldZoom();
        for (const row of ROWS) expect(core.shut(row), `${row} is not shut`).toBe(false);
        expect(door.fieldZoom(), 'the choice after every row was asked').toBe(before);
        const said = zoomCaption(before);
        expect(captions(core, said), 'the caption of the choice, composed once').toBe([said].length);
        expect(captions(core, said), 'and composed again, the same').toBe([said].length);
        expect(door.fieldZoom(), 'the choice after two composes').toBe(before);
      });
    }
  }

  it('a press still chooses: the asking alone is still', () => {
    const door = reviewDoor();
    const core = createCore({ window: windowOf(WINDOWS[[].length]!), seed: SEED, review: door as never });
    const before = door.fieldZoom();
    const pressed = ROWS.map((row) => { const was = door.fieldZoom(); core.act(row); return door.fieldZoom() !== was; });
    expect(pressed.some((moved) => moved), 'a row pressed moves the choice').toBe(true);
    expect(before === null || typeof before === 'number').toBe(true);
  });
});
