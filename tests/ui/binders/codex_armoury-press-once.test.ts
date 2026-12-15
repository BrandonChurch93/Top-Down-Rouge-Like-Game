// A PRESS ON THE ARMOURY FINDS ITS TILE WITHOUT GOING THROUGH EVERY ENTRY'S NAME AGAIN (G3, Dec 11, 2026).
// THE FAULT, MEASURED on aa6f7a71 (piece 22 over main 567ee9a4) by a cpu profile of 330 composings of the
// Armoury: `shut` of src/app/core.ts asks the road's press for every control of a composing where the core has
// no save, and this binder's `press` made a control's id of every entry's name (and of every link of every
// recipe's box) at each asking: 1,353 of 3,513 ms of the composings stood under it.
// WHAT IS HELD HERE, no clock in it: asked a second time, `press` turns no name into a control's id; and
// `linkOf` likewise. What a press ANSWERS is held where it was (tests/ui/binders/codex_armoury.test.ts).
import '../fit/limit-files';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { controlOf, entries, isMet, linkOf, press, shownView } from '../../../src/ui/binders/codex_armoury';
import { nameOf } from '../../../src/ui/words';

/** The tile's name in the carried files, before the entry's own (src/ui/binders/codex_armoury.ts `TILE`). */
const TILE = 'tile ';

/** How many names are turned into a control's id while `ask` runs: `controlOf` is one replacing of a string. */
function turned(ask: () => void): number {
  const spy = vi.spyOn(String.prototype, 'replace');
  try { ask(); return spy.mock.calls.length; } finally { spy.mockRestore(); }
}

afterEach(() => { vi.restoreAllMocks(); });

describe('a press on the Armoury, asked again', () => {
  const view = shownView();
  const met = entries().filter((id) => isMet(view, id));
  const tiles = met.map((id) => controlOf(`${TILE}${nameOf(id)}`));

  it('the watch sees a name turned into a control\'s id', () => {
    expect(turned(() => { controlOf(`${TILE}${nameOf(met[0]!)}`); })).toBeGreaterThan(0);
    // ROW O4179 (the keeper's; sweep sheet 049, a wanting guard): the deed above reads a name too, and the reading
    // of a name replaces in a string by itself. Here the control alone is made, of a name not read in the deed.
    expect(turned(() => { controlOf(`${TILE}${TILE}`); })).toBeGreaterThan(0);
  });

  it('the tile of an entry met: no name is turned into a control\'s id the second time', () => {
    for (const tile of tiles) expect(press(view, tile), tile).not.toBeNull();
    const again = tiles.map((tile) => [tile, turned(() => { press(view, tile); })] as const).filter(([, n]) => n > 0);
    expect(again.map(([tile, n]) => `${tile}: ${n}`), 'tiles whose second press went through names again').toEqual([]);
  });

  it('what is no control of the tab: no name is turned the second time either', () => {
    const none = controlOf(`${TILE}${TILE}`);
    expect(press(view, none)).toBeNull();
    expect(turned(() => { press(view, none); })).toBe(0);
  });

  it('a link of a recipe\'s box, asked of `linkOf` itself: no name is turned the second time', () => {
    const none = controlOf(`${TILE}${TILE}`);
    expect(linkOf(none)).toBeNull();
    expect(turned(() => { linkOf(none); })).toBe(0);
  });
});
