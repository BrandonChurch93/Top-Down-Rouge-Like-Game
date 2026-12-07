// A ground of the styles that an addendum of the kit asks for and the composed styles do not hold.
// The composed styles (research/round7/compose/styles.json, carried whole into ui/styles.json) hold the grounds
// a layout lays between a screen and what is under it, each under a name that ends with the word a layout
// writes after "dim" (their own note: "a new layer needs a new key here"). No file under research/ is edited by
// hand, so a ground an addendum lays is ADDED to the carried styles here, under a name of its own, with a note of
// its own. Nothing that was there is changed.
// A row of pipeline/styles-added.where.tsv names the style, the setting its black is read from, the carried
// ground it is written as, and the words of its note. Nothing of the game is typed here: the black is the
// setting's value (an entry of settings.json with its own file and line), the blur is the carried ground's own,
// and the colour is the carried ground's colour with its last figure written anew, as that file writes a figure.
// Stops, each by name: the header is another; a row lacks a cell; a style stands in two rows or in the carried
// styles already; its name is not of the carried ground's family (that ground's name with another last word);
// the carried ground is not there or is no plain black with a blur; the setting is no setting, is no number, is
// written with a unit, or is no share of 1 (above 0, under 1); the written figure does not read as the value.
//
// PICK (kit/addenda/045-the-chests-show-on-a-darker-ground.md, rule 4: "How the page comes to it is the builders'
// pick: a row of the styles beside `victory_dim`, or the page answering the layouts' `"dim": "play"` with the
// chest's value on a chest moment"): the addendum gives the style no name in code marks. The name of the row is
// of the family of the carried grounds with a last word of its own, so a layout's word after "dim" reaches it by
// the readers as they are built, and the page may answer a moment with it where the layout names another ground.
import { parseTsv } from './util.mjs';

export class StyleAddedError extends Error {}

const HEADER = ['style', 'setting', 'like', 'note', 'why'];
const BLACK = /^(rgba\(0,0,0,)(\d*\.\d+|\d+)(\))$/;

/**
 * @param {{path: string, text: string}} where pipeline/styles-added.where.tsv
 * @param {Record<string, any>} styles the composed styles as carried; each row's style is added to it
 * @param {Record<string, any>} settings the settings of the data (the plan's and the addenda's)
 * @param {Record<string, any>} settingsProv their provenance
 * @param {string} by this reader's path, for the note
 */
export function readStylesAdded(where, styles, settings, settingsProv, by = 'pipeline/lib/stylesadded.mjs') {
  const tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== HEADER.join('\t')) throw new StyleAddedError(`${where.path}: the header must be ${HEADER.join(', ')}`);
  const carried = new Set(Object.keys(styles)), provenance = {}, names = [];
  for (const r of tsv.rows) {
    const [style, setting, like, note, why] = r.cells;
    const at = `${where.path} line ${r.line}`;
    if (!style || !setting || !like || !note || !why || r.cells.length !== HEADER.length) throw new StyleAddedError(`${at}: ${HEADER.length} columns are needed (${HEADER.join(', ')})`);
    if (names.includes(style)) throw new StyleAddedError(`${at}: the style ${style} has a row already`);
    if (carried.has(style)) throw new StyleAddedError(`${at}: the composed styles hold ${style} already; their own stands and no second one is made`);
    const ground = carried.has(like) ? styles[like] : undefined;
    if (!ground || typeof ground !== 'object') throw new StyleAddedError(`${at}: the composed styles hold no ground ${like} to write ${style} as`);
    const m = BLACK.exec(String(ground.color));
    if (!m || typeof ground.blur !== 'number') throw new StyleAddedError(`${at}: ${like} of the composed styles is no plain black with a blur (${JSON.stringify(ground)}), so ${style} cannot be written as it is`);
    const family = like.slice(0, like.lastIndexOf('_') + 1);
    if (!family || !style.startsWith(family) || !/^[a-z0-9]+$/.test(style.slice(family.length))) throw new StyleAddedError(`${at}: ${style} is not of the family of ${like} (${family}<one word>), so no layout's word reaches it`);
    const entry = Object.hasOwn(settings, setting) ? settings[setting] : undefined, from = settingsProv[setting];
    if (!entry || !from) throw new StyleAddedError(`${at}: ${setting} is no setting of the data, so ${style} has no black to take`);
    if (entry.kind !== 'number' || typeof entry.value !== 'number') throw new StyleAddedError(`${at}: ${setting} is no number ("${entry.raw}"), so ${style} has no black to take`);
    if (entry.unitInValue !== undefined || entry.unit !== undefined) throw new StyleAddedError(`${at}: ${setting} is written with a unit ("${entry.raw}"); a ground's black is a share of 1`);
    if (!(entry.value > 0 && entry.value < 1)) throw new StyleAddedError(`${at}: ${setting} = ${entry.raw} is no share of 1 (above 0 and under 1), so ${style} cannot take it as its black`);
    // as the carried file writes a figure: with no nought before the point where the carried ground has none
    const written = m[2].startsWith('.') ? String(entry.raw).trim().replace(/^0(?=\.)/, '') : String(entry.raw).trim();
    if (!/^(\d*\.\d+|\d+)$/.test(written) || Number(written) !== entry.value) throw new StyleAddedError(`${at}: "${entry.raw}" of ${setting} does not read as the one plain number ${entry.value}, so ${style} cannot be written of it`);
    styles[style] = {
      _note: `${note} (\`${setting}\` = ${String(entry.raw).trim()}, ${from.file} line ${from.line}). Written as ${like} is, with the setting's black. ` +
        `Added by ${by} (${at}) beside the grounds of the composed styles, which are carried as they stand.`,
      blur: ground.blur,
      color: `${m[1]}${written}${m[3]}`,
    };
    names.push(style);
    provenance[style] = { setting, file: from.file, line: from.line, raw: String(entry.raw).trim(), like, how: `the black of ${like}'s colour written anew with the setting's value; the blur is ${like}'s own`, where: { file: where.path, line: r.line }, why };
  }
  if (names.length === 0) throw new StyleAddedError(`${where.path}: no row names a style`);
  return { names, provenance, count: names.length };
}
