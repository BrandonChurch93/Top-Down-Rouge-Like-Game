// THE JUDGE OF THE FIT TEST COUNTS A WORD'S LINES AS THE RECORD'S BREAKER COUNTS THEM (the keeper's row O3322).
// The record's breaker glues the last two words of a text by a no-break space where the two hold one line
// (dk/measure.py `_glue`; src/data/ui/rules.json `pair_last_word`) and MEASURES the glued words; the composer's
// port (src/ui/line-break.ts `linesTold`) tells its lines so. The judge (tests/ui/fit/measure.ts `judge`, the
// screens app builder's, lent for this row on Dec 12, 2026, 2:28 PM MT) measured the words as given, with the
// plain space: where the face kerns the letter before the last space and the space apart (the display face,
// an f and a space), the plain words are wider than the glued ones, and a name that the record sets on one
// line of its room was judged on two ("takes 2 lines ... too high": the cards' builder's guard of the choice,
// tests/lands/la8/change-choice-words-tap.test.ts, on the name of the case below).
// No width and no word of the game is typed: the room is the carried file's own, the names are the data's.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { catalogueNames, linesTold } from '../../src/ui/line-break';
import { saidBy, widths } from '../../src/ui/own-words';
import { nameOf } from '../../src/ui/words';
import { judge } from './fit/measure';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

/** The screen of the case: the choice of a chest's changes. */
const SCREEN = 'evolve_fuse_choice';
/** Its moment of three changes, on the computer (the wide window). */
const MOMENT = 'choice_many_scrolling';
const SHAPE = 'computer';
/** The item whose name the guard named. */
const CASE = 'evolved_morning_star_of_ruin';
/** The first Text size of the rules: Text 100. */
const FIRST = (rules as unknown as { text_scales: number[] }).text_scales[0]!;
/** A word that may stand on more lines than one. */
const ONE = [SCREEN].length;
/** The limit of the walk of every carried file under both counts: this test's own, never under the least of a test that reads the carried files. */
const WALK_LIMIT_MS = 240_000;

interface Room { el: LayoutElement; file: LayoutFile }

/** The room of a change's name as the carried file lays it: the first word of the file that shows an item's name on more lines than one. */
function nameRoom(): Room {
  const held = layoutsOf(SCREEN).find((h) => h.name === `${MOMENT}_${SHAPE}.json`);
  if (held === undefined || held.file.text_scale !== FIRST) throw new Error(`No carried file of ${SCREEN}/${MOMENT} for the ${SHAPE} at the first Text size.`);
  const found = everyElement(held.file).find(({ el }) => el.name_id !== undefined && el.box !== undefined && el.size !== undefined && (el.lines ?? ONE) > ONE);
  if (found === undefined) throw new Error(`${held.name} lays no item's name on more lines than one.`);
  return { el: found.el, file: held.file };
}

describe('the judge of the fit test and the lines the composer tells (row O3322)', () => {
  beforeAll(async () => { await widths(); });

  it('counts the lines of the name the guard named, in the room of a change\'s name, as the composer tells them', () => {
    const { el, file } = nameRoom();
    const said = nameOf(CASE);
    const told = linesTold(el, file, said);
    // A GUARD (row O4209): the word said is a name of the catalogue. An id the data does not know is said as a made word, and the lines below would pass on that.
    expect(catalogueNames(), 'the word said for the id of the case').toContain(said);
    expect(told, `the composer tells no lines for "${said}"`).not.toBeNull();
    expect(judge(el, file, said).used, `"${said}" in the room of "${el.name}" (${el.box!.join(', ')}): the composer tells ${told!.join(' / ')}`).toBe(told!.length);
  });

  it('counts the lines of every name of the catalogue, in that room, as the composer tells them', () => {
    const { el, file } = nameRoom();
    const off: string[] = [];
    let judged = 0;
    for (const said of catalogueNames()) {
      const told = linesTold(el, file, said);
      if (told === null) continue;
      judged += 1;
      const used = judge(el, file, said).used;
      if (used !== told.length) off.push(`"${said}": the judge ${used}, the composer ${told.length} (${told.join(' / ')})`);
    }
    expect(judged).toBeGreaterThan(0);
    expect(off).toEqual([]);
  });

  it('counts no more lines than the composer tells, for every word of every carried file (the judge breaks as a browser breaks the record\'s words: the fewest lines)', () => {
    const off: string[] = [];
    let judged = 0;
    for (const screen of screenFolders()) for (const held of layoutsOf(screen)) for (const { el, who } of everyElement(held.file)) {
      if (el.style === undefined || el.box === undefined || el.size === undefined) continue;
      const said = saidBy(el);
      if (said === '') continue;
      const told = linesTold(el, held.file, said);
      if (told === null) continue;
      judged += 1;
      const used = judge(el, held.file, said).used;
      if (used > told.length) off.push(`${screen}/${held.name} ${who}: "${said}": the judge ${used}, the composer ${told.length}`);
    }
    console.log(`fit-judge-glued: ${judged} words of the carried files are told their lines; the judge counts more lines than the composer for ${off.length}`);
    expect(judged).toBeGreaterThan(0);
    expect(off).toEqual([]);
  }, WALK_LIMIT_MS);
});
