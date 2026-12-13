/**
 * THE FILES OF THE BANISH PROMPT ON A SHAPE WHOSE HAND IS LAID (the lead's cm260 of Dec 13, 2026, 5:58 AM MT: "THE
 * PROMPT ITSELF IS NOT LAID ANEW ... on a laid shape the files of the prompt hold the LAID hand of that step under
 * the prompt, and the pieces of the prompt (panel, crest, word, picture, sentence, the pair) stay as carried, not
 * moved and not drawn anew, at the three Text sizes"; kit/addenda/037-level-up-is-a-moment.md rule 3 keeps the
 * Banish confirm as it was).
 *
 * NOTHING IS RECKONED HERE AND NO FIGURE IS TYPED. A carried file of the prompt lays a hand, then the prompt's own
 * layer (`dim: "panel"`), then the prompt's pieces. This script finds WHICH moment of the hand that is by the
 * carried files themselves (the moment of the Level up whose carried file at that Text size holds the very same
 * elements), takes the hand the hand's script lays for that moment (./lay-hand.mjs `layHand`), and sets the
 * prompt's layer and pieces over it as the carried file has them. No file is laid by hand:
 *
 *   node src/ui/lay-prompt.mjs            writes src/ui/laid/banish_confirm/
 *   node src/ui/lay-prompt.mjs --check    exit 1 where a file there is not what this script lays
 *
 * STAND-INS: those of the hand under the prompt, said in every file it lays (`proposals`, after the prompt's own).
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FAMILIES, SCREEN as HAND, TEXT_SCALES, ending, layHand, moments as handMoments, nameOfFile, textOf } from './lay-hand.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (path) => JSON.parse(readFileSync(join(HERE, path), 'utf8'));

export const SCREEN = 'banish_confirm';
export const OUT = join(HERE, 'laid', SCREEN);
/** The layer a file of the prompt lays between its hand and its panel, by its word in a layout file (src/ui/binders/level_up.ts `PANEL_DIM`). */
export const PANEL = 'panel';

/** The moments of the prompt: the carried files of the screen for a window, at the first Text size. */
export function moments(family = FAMILIES[0]) {
  const tail = `_${family}.json`;
  return readdirSync(join(HERE, 'layouts', SCREEN)).filter((name) => name.endsWith(tail)).map((name) => name.slice(0, -tail.length)).sort();
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** One file of the prompt over the laid hand: { file, hand } (`hand`: the moment of the Level up found under it). */
export function layPrompt(family, moment, scale) {
  const carried = read(join('layouts', SCREEN, nameOfFile(family, moment, scale)));
  const under = carried.elements.map((el) => el.dim).lastIndexOf(PANEL);
  if (under < 0) throw new Error(`${nameOfFile(family, moment, scale)}: no layer of the prompt (dim "${PANEL}") in the carried file.`);
  const below = carried.elements.slice(0, under);
  const hands = handMoments(family).filter((m) => same(read(join('layouts', HAND, nameOfFile(family, m, scale))).elements, below));
  if (hands.length !== 1) throw new Error(`${nameOfFile(family, moment, scale)}: the hand under the prompt is the carried hand of ${hands.length} moments of ${HAND} (${hands.join(', ')}), not of one.`);
  const hand = layHand(family, hands[0], scale).file;
  const { elements, proposals, ...head } = carried;
  // The keys in the carried file's own order; the prompt's words of itself first, then the hand's (its stand-ins).
  const file = {};
  for (const key of Object.keys(carried)) {
    if (key === 'elements') file.elements = [...hand.elements, ...elements.slice(under)];
    else if (key === 'proposals') file.proposals = [...proposals, ...(hand.proposals ?? [])];
    else file[key] = head[key];
  }
  return { file, hand: hands[0] };
}

/** Every file the script lays: [name, text, the hand's moment]. */
export function laid() {
  const all = [];
  for (const family of FAMILIES) for (const moment of moments(family)) for (const scale of TEXT_SCALES) {
    const { file, hand } = layPrompt(family, moment, scale);
    all.push([nameOfFile(family, moment, scale), textOf(file), hand]);
  }
  return all;
}
export { ending };

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const mode = process.argv[2];
  const all = laid();
  if (mode === '--check') {
    const off = all.filter(([name, text]) => !existsSync(join(OUT, name)) || readFileSync(join(OUT, name), 'utf8') !== text).map(([name]) => name);
    const more = existsSync(OUT) ? readdirSync(OUT).filter((name) => !all.some(([laidName]) => laidName === name)) : [];
    for (const name of off) console.error(`not as laid: ${name}`);
    for (const name of more) console.error(`laid by no script: ${name}`);
    console.log(`${all.length} files, ${off.length} not as laid, ${more.length} laid by no script`);
    process.exit(off.length + more.length > 0 ? 1 : 0);
  } else {
    mkdirSync(OUT, { recursive: true });
    for (const [name, text] of all) writeFileSync(join(OUT, name), text);
    console.log(`${all.length} files written to ${OUT}`);
  }
}
