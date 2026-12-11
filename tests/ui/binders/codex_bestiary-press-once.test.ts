// A PRESS ON THE BESTIARY FINDS ITS TILE AND ITS LAND'S CHIP WITHOUT GOING THROUGH EVERY NAME AGAIN (G3, Dec
// 11, 2026; the Armoury's twin, tests/ui/binders/codex_armoury-press-once.test.ts).
// THE FAULT, MEASURED on 599f56c5 (piece 22 over main 567ee9a4) by a scratch probe: `shut` of
// src/app/core.ts asks the road's press for every control of a composing where the core has no save; the
// Bestiary's grid holds 189 controls, and this binder's `press` made a control's id of every land's name and
// of every body's name at each asking: 13 to 15 ms of a composing of 23 to 31 ms, on the upright phone and
// the computer.
// WHAT IS HELD HERE, no clock in it: asked a second time, `press` turns no name into a control's id, for a
// body met, for a body not met, for a land's chip and for what is no control of the tab. What a press ANSWERS
// is held where it was (tests/ui/binders/codex_bestiary.test.ts).
import '../fit/limit-files';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { controlOf } from '../../../src/ui/binders/codex_armoury';
import { bodyIds, landOf, press, shownView } from '../../../src/ui/binders/codex_bestiary';
import { nameOf } from '../../../src/ui/words';

/** The names of the carried files before a body's and a land's own (src/ui/binders/codex_bestiary.ts `TILE`, `UNMET`, `CHIP`). */
const TILE = 'tile ';
const UNMET = 'unmet ';
const CHIP = 'chip ';

/** How many names are turned into a control's id while `ask` runs: `controlOf` is one replacing of a string. */
function turned(ask: () => void): number {
  const spy = vi.spyOn(String.prototype, 'replace');
  try { ask(); return spy.mock.calls.length; } finally { spy.mockRestore(); }
}
/** The controls whose second press went through names again, each with how many. */
const again = (view: ReturnType<typeof shownView>, controls: readonly string[]): string[] =>
  controls.map((control) => [control, turned(() => { press(view, control); })] as const).filter(([, n]) => n > 0).map(([control, n]) => `${control}: ${n}`);

afterEach(() => { vi.restoreAllMocks(); });

describe('a press on the Bestiary, asked again', () => {
  const view = shownView();
  const met = bodyIds().filter((id) => view.met.includes(id)).map((id) => controlOf(`${TILE}${nameOf(id)}`));
  const unmet = bodyIds().filter((id) => !view.met.includes(id)).map((id) => controlOf(`${TILE}${UNMET}${id}`));
  const chips = [...new Set(bodyIds().map(landOf))].filter((land): land is string => land !== null).map((land) => controlOf(`${CHIP}${nameOf(land)}`));

  it('the watch sees a name turned into a control\'s id', () => {
    expect(turned(() => { controlOf(`${TILE}${TILE}`); })).toBeGreaterThan(0);
  });

  it('the tile of a body met: no name is turned into a control\'s id the second time', () => {
    expect(met.length).toBeGreaterThan(0);
    for (const tile of met) expect(press(view, tile), tile).not.toBeNull();
    expect(again(view, met), 'tiles whose second press went through names again').toEqual([]);
  });

  it('the tile of a body not met: no name is turned the second time', () => {
    expect(unmet.length).toBeGreaterThan(0);
    for (const tile of unmet) press(view, tile);
    expect(again(view, unmet), 'tiles whose second press went through names again').toEqual([]);
  });

  it('a land\'s chip: no name is turned the second time', () => {
    expect(chips.length).toBeGreaterThan(0);
    for (const chip of chips) expect(press(view, chip), chip).not.toBeNull();
    expect(again(view, chips), 'chips whose second press went through names again').toEqual([]);
  });

  it('what is no control of the tab: no name is turned the second time either', () => {
    const none = controlOf(`${TILE}${TILE}`);
    expect(press(view, none)).toBeNull();
    expect(turned(() => { press(view, none); })).toBe(0);
  });
});
