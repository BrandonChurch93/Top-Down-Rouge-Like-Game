// The numbers of the named elites' veteran trims, in a view of their own (views.eliteTrimNumbers), by the
// elite's name: what the one added thing of a trim measures (its tell, its reach, its recovery ...). They stand
// in game-plan/ENEMIES-elites.md, in the Changes field of the one card of each elite that bears its trim
// (views.eliteTrims names that card). pipeline/elite-trims.where.tsv holds no value of the game: a row is the
// card (the plan's heading), a key and the plan's own words before or round the number, as a pattern with one
// group (Changes/pattern/), read by the reader of the elites' numbers (pipeline/lib/elitenumbers.mjs): what the
// group holds, figures or a count in a word. A pattern that holds a figure, words the Changes no longer hold, a
// card that bears no trim, a field that is not Changes: each stops the build by name. No number is typed and
// none is fallen back to.
// They do not join views.eliteAttacks or views.enemyAttacks: the Ironclad Captain's cards stand in the view of
// the enemy attacks, whose cards the enemies' machine reads today, and a card that grows is a card that changed.
// The class of a trim (what its added thing deals): the one damage class its Changes write as "<Class> once"
// (views.eliteTrims.strikeClasses); where they write none so, a row of the key `class` reads the class word at
// the group of its pattern, and the word must be a damage class of the plan; where neither stands, null.
//
// PICK (game-plan/ENEMIES-elites.md, the Changes of the sixteen cards that bear a trim; the elites' owner's rows
// of Dec 3, 2026, 4:58 AM MT): the keys are the names the elites' owner asked for (trimTell_s, trimReach_L ...);
// the plan gives the measures of a trim no names.
import { parseTsv, cmp } from './util.mjs';
import { readEliteNumbers, EliteNumberError } from './elitenumbers.mjs';

export class EliteTrimNumberError extends Error {}

const HEADER = ['card', 'key', 'read'];
const CLASS_KEY = 'class';

/**
 * @param {{cards: any[]}} enemyCards the enemy cards (heading, file, fields{raw, measures})
 * @param {{cards: any[]}} enemyProv their provenance
 * @param {Record<string, any>} cardMeasures the named measures of the cards, by heading
 * @param {string} file the elites' file
 * @param {{order: string[], elites: Record<string, {card: string, trim: string}>, strikeClasses: Record<string, string[]>}} trims views.eliteTrims
 * @param {string[]} classWords the damage classes of the plan, with a capital
 * @param {{path: string, text: string}} where
 */
export function readEliteTrimNumbers(enemyCards, enemyProv, cardMeasures, file, trims, classWords, where) {
  const tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== HEADER.join('\t')) throw new EliteTrimNumberError(`${where.path}: the header must be ${HEADER.join(', ')}`);
  const eliteOf = new Map(trims.order.map((n) => [trims.elites[n].card, n]));
  const classRows = new Map(), lines = where.text.split('\n');
  for (const r of tsv.rows) {
    const [heading, key, read] = r.cells, rowAt = `${where.path} line ${r.line}`;
    if (!heading || !key || !read) throw new EliteTrimNumberError(`${rowAt}: three columns are needed`);
    if (!eliteOf.has(heading)) throw new EliteTrimNumberError(`${rowAt}: the card "${heading}" bears no veteran trim (views.eliteTrims names the one card of each elite that does)`);
    if (!/^Changes\/.+\/$/.test(read)) throw new EliteTrimNumberError(`${rowAt}: the read "${read}" is not of the Changes of the card by a pattern (Changes/pattern/); a trim's numbers stand there`);
    if (key !== CLASS_KEY) continue;
    if (classRows.has(heading)) throw new EliteTrimNumberError(`${rowAt}: ${heading} has the key ${CLASS_KEY} twice`);
    classRows.set(heading, { read, line: r.line, rowAt });
    lines[r.line - 1] = '';
  }
  let r;
  try { r = readEliteNumbers(enemyCards, enemyProv, cardMeasures, file, () => null, { path: where.path, text: lines.join('\n') }); }
  catch (e) { if (e instanceof EliteNumberError) throw new EliteTrimNumberError(e.message); throw e; }

  const at = new Map(enemyCards.cards.map((c, i) => [c.file === file ? c.heading : null, i]));
  const elites = {}, provenance = {}, order = [];
  let classesByOnce = 0, classesByRow = 0, numbers = 0;
  for (const name of trims.order) {
    const { card, trim } = trims.elites[name], got = r.cards[card], row = classRows.get(card);
    if (!got && !row) continue;
    const once = trims.strikeClasses[name] ?? [];
    let cls = null, classBy = null;
    if (row) {
      const i = at.get(card), field = enemyCards.cards[i].fields.Changes, source = row.read.slice('Changes/'.length, -1);
      let re;
      try { re = new RegExp(source); } catch (e) { throw new EliteTrimNumberError(`${row.rowAt}: the pattern of the read "${row.read}" does not compile: ${e.message}`); }
      const found = re.exec(field.raw)?.[1];
      if (found === undefined) throw new EliteTrimNumberError(`${row.rowAt}: the Changes of "${card}" no longer hold the words of the pattern /${source}/ (the class of the trim of ${name})`);
      if (!classWords.includes(found)) throw new EliteTrimNumberError(`${row.rowAt}: "${found}" in the Changes of "${card}" is no damage class of the plan (${classWords.join(', ')})`);
      if (once.length && !(once.length === 1 && once[0] === found)) throw new EliteTrimNumberError(`${row.rowAt}: the Changes of "${card}" write the class "${once.join(', ')} once" and the row reads "${found}"; one of the two must go`);
      cls = found;
      classBy = { field: 'Changes', file, line: enemyProv.cards[i].fields.Changes, how: `the plan's class word at the group of the pattern /${source}/`, read: row.read, where: { file: where.path, line: row.line } };
      classesByRow++;
    } else if (once.length === 1) {
      cls = once[0];
      classBy = { field: 'Changes', file, line: r.provenance[card].names[Object.keys(got.numbers)[0]].line, how: 'the one damage class the Changes write as "<Class> once" (views.eliteTrims.strikeClasses)' };
      classesByOnce++;
    } else if (once.length > 1) {
      throw new EliteTrimNumberError(`${where.path}: the Changes of "${card}" write ${once.length} classes "once" (${once.join(', ')}); a row of the key ${CLASS_KEY} must say which is the trim's`);
    }
    elites[name] = { name, card, trim, class: cls, numbers: got ? got.numbers : {} };
    provenance[name] = { file, line: got ? r.provenance[card].names[Object.keys(got.numbers)[0]].line : classBy.line, card, class: classBy, names: got ? r.provenance[card].names : {} };
    numbers += Object.keys(elites[name].numbers).length;
    order.push(name);
  }
  if (order.length === 0) throw new EliteTrimNumberError(`${where.path}: no row`);
  return {
    value: { order, names: [...r.names].sort(cmp), elites },
    provenance: { file, line: provenance[order[0]].line, where: where.path, how: 'the Changes of the one card of each elite that bears its veteran trim: each key by the plan\'s own words as a pattern with one group, figures or a count in a word; the class by the words "<Class> once" or by a row of the key class', elites: provenance },
    counts: { elites: order.length, numbers, names: r.names.length, classes: classesByOnce + classesByRow, classesByOnce, classesByRow },
  };
}
