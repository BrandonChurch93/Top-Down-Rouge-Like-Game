// ROW O573 OF work/OWED.md, HELD ("A part in a dim state (dimmed, locked, disabled, not painted dead) is still
// laid at half alpha by the composer, so with the state's filter ... it is dimmed twice").
//
// tests/ui/compose-icon.test.ts holds the composer's half on every carried file (a part in a dim state is told
// whole where the kit has its picture, and dim where it has not); tests/ui/paint-states.test.ts the painter's
// (a state that is a filter is laid on the part's own picture, and on nothing else). Held here, the join, by
// the register the game is built with: every element of every carried file that names a part in a dim state
// is composed alone four ways, with no part cut (the composer's own dim, where it has one), with every part
// cut (none), as the game cuts (src/app/game.ts `cut`: the register holds a row of the part), and as the game
// cuts in no state at all (live: what it is fainter than, if the composer dims it). Where the
// composer dims it as the game cuts, the painter lays no look of the state on it (the reader
// tests/ui/fit/drawn.ts, held to the painter by tests/ui/kit_lacking.test.ts) and the register names no picture of the state for it: no part is dimmed twice. And
// where the composer tells it whole, something else says the state: the painter's look, a picture the register
// names for the state, or a plate painted dead. How many of each is printed. No number of the game is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose, DIM_STATES } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { drawnOf } from './fit/drawn';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf, screenFolders, tally } from './fit/walk';

/** A walk that composes every such element four times: four times the least of a test that reads the carried files. */
const WALK_MS = READS_FILES_MS + READS_FILES_MS + READS_FILES_MS + READS_FILES_MS;
/** How the reader says a state is drawn by the styles' own look (tests/ui/fit/drawn.ts). */
const BY_LOOK = 'look';
const NONE = 0;

type Shape = Item & { kind: 'rect' | 'ellipse' | 'ring' };
const CUTS = { none: (): boolean => false, all: (): boolean => true, game: (part: string): boolean => COMMITTED.parts[part] !== undefined };

/** One element of a file composed alone, shown, without its children: the shape that stands for its part. */
function alone(file: LayoutFile, el: LayoutElement, cut: (part: string) => boolean): Shape | undefined {
  const family = file.shape as Family, ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const one: LayoutElement = { ...el };
  delete one.children;
  delete one.hidden;
  const items = compose({ ...file, elements: [one] }, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, cut }).items;
  return items.find((item): item is Shape => item.kind !== 'text' && item.piece !== undefined && item.ink === undefined);
}

describe('row O573: a part in a dim state is dimmed by one hand, never by two and never by none', () => {
  it('in every carried file: where the composer dims a part as the game cuts, the painter lays no look of the state on it; where it does not, the painter\'s look, the state\'s own picture or a plate painted dead says the state', () => {
    const by: Record<string, number> = {};
    const twice: string[] = [], never: string[] = [];
    let files = NONE;
    const count = (key: string): void => { by[key] = (by[key] ?? NONE) + 1; };
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      const asked = everyElement(file).filter(({ el }) => el.part !== undefined && el.state !== undefined && DIM_STATES.includes(el.state));
      if (asked.length === NONE) continue;
      files += 1;
      for (const { el, who } of asked) {
        const bare = alone(file, el, CUTS.none), whole = alone(file, el, CUTS.all), game = alone(file, el, CUTS.game);
        // THE MEASURE OF "LIVE" (the keeper's row O2897, the mutation run of Dec 10, 2026): the same element in no
        // state, as the game cuts. The composer's dim was read before as "fainter with no part cut than with every
        // part cut", which a composer that dims under every cut (the row's own fault) passes: both are faint alike.
        const awake: LayoutElement = { ...el };
        delete awake.state;
        const live = alone(file, awake, CUTS.game);
        if (bare === undefined || whole === undefined || game === undefined || live === undefined) { count('no shape'); continue; }
        expect([screen, name, who, game.piece]).toEqual([screen, name, who, bare.piece]);
        const composer = game.alpha < live.alpha;
        const state = drawnOf(COMMITTED, game.piece!, game.rect).state;
        const painter = state?.how === BY_LOOK;
        const said = `${screen}/${name}: ${who}: ${game.piece!.part} ${game.piece!.state}`;
        if (composer && (painter || state?.drawn === true)) twice.push(said);
        // A plate painted dead is whole with every cut (src/ui/compose.ts PAINTED_DEAD); a state the register
        // draws by a picture of its own is that picture. Any other part neither hand dims would look live.
        const kind = composer ? 'by the composer' : painter ? 'by the painter\'s look' : bare.alpha === live.alpha && whole.alpha === live.alpha ? 'painted in the state' : state?.drawn === true ? `by the state's own ${state.how}` : 'by nothing';
        if (kind === 'by nothing') never.push(`${said} (${state?.how ?? 'no state'})`);
        count(kind);
      }
    }
    expect(twice).toEqual([]);
    expect(never).toEqual([]);
    for (const n of [files, by['by the painter\'s look'] ?? NONE]) expect(n).toBeGreaterThan(NONE);
    console.log(`O573-held: ${files} carried files name a part in a dim state (${DIM_STATES.join(', ')}); dimmed twice: ${twice.length}; ${tally(by)}`);
  }, WALK_MS);
});
