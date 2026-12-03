// What is promised on a touch window, and down to where: the three numbers of one sentence of the plan's ruling
// (game-plan/rulings/LR515.md, (g): "Promised on every touch window whose family is the iPad family or a phone
// family at ... or more: smallest text ... pt or more and every hit side ... pt or more"). The composed rules
// (research/round7/compose/rules.json, carried whole into ui/rules.json) hold the window rule of P2C-141 and
// not these, so they are added under `window_rule` beside it, with a note of their own. Nothing that was there
// is changed. The numbers are read from the sentence, which must stand once in the file; none is typed here.
//
// PICK (game-plan/rulings/LR515.md, (g), the sentence above): the plan gives the three no name in code marks.
// The names are the ones the touch test reads (the pick of the screens owner): `phone_from` (beside the
// composed rules' own `ipad_from`), `promised_text_pt`, `promised_hit_side_pt`.
export class WindowPromiseError extends Error {}

const WORDS = 'Promised on every touch window whose family is the iPad family or a phone family at <n> or more: smallest text <n> pt or more and every hit side <n> pt or more';
const NAMES = ['phone_from', 'promised_text_pt', 'promised_hit_side_pt'];
const NOTE = '_window_rule_promised';
const NUM = '\\d+(?:\\.\\d+)?';

/**
 * @param {Map<string, {lines: string[]}>} byPath the plan's Markdown files
 * @param {string} file the ruling's file
 * @param {Record<string, any>} rules the composed rules as carried; the three names and the note are added to it
 */
export function readWindowPromise(byPath, file, rules) {
  const md = byPath.get(file);
  if (!md) throw new WindowPromiseError(`the plan file ${file} is not read, so what is promised on a touch window cannot be read`);
  const places = WORDS.split('<n>');
  if (places.length !== NAMES.length + 1) throw new WindowPromiseError(`the words name ${places.length - 1} places of a number for ${NAMES.length} names`);
  const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(places.map(esc).join(`(${NUM})`), 'g');
  const hits = [];
  md.lines.forEach((l, i) => { for (const m of l.matchAll(re)) hits.push({ line: i + 1, m }); });
  if (hits.length !== 1) throw new WindowPromiseError(`the words "${WORDS}" stand ${hits.length} times in ${file}; once is needed`);
  const rule = rules.window_rule;
  if (!rule || typeof rule !== 'object') throw new WindowPromiseError('the composed rules hold no window_rule to add to');
  if (Object.hasOwn(rules, NOTE)) throw new WindowPromiseError(`the composed rules hold ${NOTE} already; their own stands and nothing is added`);
  const provenance = {};
  NAMES.forEach((name, i) => {
    if (Object.hasOwn(rule, name)) throw new WindowPromiseError(`the composed rules hold window_rule.${name} already; their own stands and no second one is made`);
    const value = Number(hits[0].m[i + 1]);
    if (!Number.isFinite(value)) throw new WindowPromiseError(`"${hits[0].m[i + 1]}" of ${file} line ${hits[0].line} does not read as one number`);
    rule[name] = value;
    provenance[`window_rule.${name}`] = { file, line: hits[0].line, words: hits[0].m[0], raw: hits[0].m[i + 1], how: `the number at place ${i + 1} of the sentence`, nameIsAPick: 'the plan gives it no name in code marks; the name is the one the touch test reads' };
  });
  const ruling = file.split('/').pop().replace(/\.md$/, '');
  rules[NOTE] = `What is promised on a touch window (${ruling} (g), ${file} line ${hits[0].line}: "${hits[0].m[0]}"). ` +
    `phone_from: a phone family's sizes are promised from this s (one number for both phone families, as the line gives one; the iPad family's own is ipad_from). ` +
    `promised_text_pt: the smallest text there, at the least. promised_hit_side_pt: every hit side there, at the least. ` +
    `Added by pipeline/lib/windowpromise.mjs beside the window rule of the composed rules, which is carried as it stands.`;
  return { names: NAMES.map((n) => `window_rule.${n}`), note: NOTE, provenance, count: NAMES.length };
}
