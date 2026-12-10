// ROW O572 OF work/OWED.md, HELD ("A bar's fill on the HUD is still the stand-in, over its track's rims, and the
// experience bar is gold where the kit's row says cyan ...: `wellOf` of `src/ui/kit-register.ts` has no caller
// in `src/ui/compose.ts` or `src/ui/paint.ts`").
//
// tests/ui/compose-well.test.ts holds that a fill lies in the well of its track's picture, in every carried
// file; tests/ui/paint-well.test.ts and tests/ui/paint-rims.test.ts that the painter shows it inside the well
// and under the rim; tests/ui/paint-code.test.ts that a row of `by_code` is drawn in the row's own colours.
// Held here, the link between them: in every carried file, every bar's fill (an element that lies in its
// track's well) names a part the kit's register draws by code (the reader tests/ui/fit/drawn.ts, itself held
// to the painter by tests/ui/kit_lacking.test.ts): none is a stand-in; the experience bar's fill is one part of
// the kit in every file, and not the health bar's. And
// on every file the composer, asked as the game asks it (the register's wells), tells such a fill of some
// amount with its track's well, so the painter cuts it to the well. No number of the game is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { COMMITTED, codeOf, wellOf } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { boxOf, drawnOf } from './fit/drawn';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

/** A walk that composes every carried file once: twice the least of a test that reads the carried files (tests/ui/compose-stand-in-piece.test.ts sizes its walk so). */
const WALK_MS = READS_FILES_MS + READS_FILES_MS;
/** How the reader says a part is drawn by a row of the register's `by_code` (tests/ui/fit/drawn.ts `Verdict.how`). */
const BY_CODE = 'code';
const NONE = 0, ONE = 1;
/** The two bars of the HUD's top, by the names the carried files give their fills. */
const XP = /^experience bar fill/, HEALTH = /^health bar fill/;

/** A file composed as the game composes it: the kit's parts cut, a fill in its track's well (src/app/game.ts `cut`, `well`). */
function made(file: LayoutFile): Item[] {
  const family = file.shape as Family, ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, cut: (part) => COMMITTED.parts[part] !== undefined, well: (piece, rect) => wellOf(COMMITTED, piece, rect) }).items;
}
const isFill = (el: LayoutElement): boolean => el.well === true && el.part !== undefined;
const covers = (el: LayoutElement): boolean => (el.clip !== undefined && el.clip !== false) || el.dim !== undefined || el.hidden === true;

describe('row O572: a bar\'s fill is the kit\'s, drawn by code in its track\'s well', () => {
  it('in every carried file: each fill names a part of the register\'s `by_code`, drawn by it; where nothing is cut, covered or hidden each fill of some amount is told with its track\'s well', () => {
    const named: Record<string, number> = {};
    const lost: string[] = [];
    const xp = new Set<string>(), health = new Set<string>();
    let files = NONE, whole = NONE, told = NONE;
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      const elements = everyElement(file);
      const fills = elements.filter(({ el }) => isFill(el));
      if (fills.length === NONE) continue;
      files += 1;
      for (const { el, who } of fills) {
        named[el.part!] = (named[el.part!] ?? NONE) + 1;
        if (XP.test(el.name)) xp.add(el.part!);
        if (HEALTH.test(el.name)) health.add(el.part!);
        const verdict = drawnOf(COMMITTED, { part: el.part!, pt: 1 }, boxOf(el)).part;
        if (codeOf(COMMITTED, { part: el.part!, pt: 1 }) === null || !verdict.drawn || verdict.how !== BY_CODE) lost.push(`${screen}/${name}: ${who} names ${el.part} (${verdict.how})`);
      }
      if (elements.some(({ el }) => covers(el))) continue;
      whole += 1;
      const some = fills.filter(({ el }) => !(el.amount !== undefined && el.amount <= NONE));
      const wells = made(file).filter((item) => item.kind !== 'text' && item.well !== undefined && item.piece !== undefined);
      expect([screen, name, wells.length]).toEqual([screen, name, some.length]);
      told += wells.length;
    }
    expect(lost).toEqual([]);
    // The experience bar's colour is one row of the kit wherever a file lays the bar, and not the health bar's.
    expect([...xp].length).toBe(ONE);
    expect([...health].some((part) => xp.has(part))).toBe(false);
    for (const n of [files, whole, told]) expect(n).toBeGreaterThan(NONE);
    console.log(`O572-held: ${files} carried files lay a bar's fill: ${Object.entries(named).map(([part, n]) => `${part} ${n}`).join(', ')}, each drawn by its row of by_code; the experience bar's is ${[...xp].join(', ')}, the health bar's ${[...health].join(', ')}; in the ${whole} with nothing cut, covered or hidden, ${told} fills of some amount told with their track's well`);
  }, WALK_MS);
});
