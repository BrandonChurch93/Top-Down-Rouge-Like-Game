// Is the reader of comments right? (pipeline/lib/nocomment.mjs)
//   node pipeline/nocomment-check.mjs [folder ...]     the folders read; `src` where none is named
//
// The two lists of what the game does not read (pipeline/settings-unread.mjs, pipeline/words-unread.mjs) read
// the code without its comments by a reader of letters of their own. This script holds that reader against the
// build's own parser (rolldown's, the one that reads the same files when the game is built): for every file of
// code under the folders it says whether the two find the same comments, letter for letter, and names each
// file where they do not. It is a measure and no gate: it reads the lines of every owner, so no test stands on
// it. It ends with 1 where a file differs, so a caller may stop on it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSync } from 'rolldown/experimental';
import { HAS_COMMENTS, withoutComments } from './lib/nocomment.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const roots = process.argv.slice(2).length ? process.argv.slice(2) : ['src'];
const walk = (rel, out = []) => {
  for (const e of fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true })) {
    const p = `${rel}/${e.name}`;
    if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p, out); } else if (HAS_COMMENTS.test(p)) out.push(p);
  }
  return out;
};
/** The text with the parser's comments as spaces; null where the parser reads the file with a fault. */
const byParser = (p, text) => {
  const r = parseSync(p, text, {});
  if (r.errors.length) return null;
  const out = text.split('');
  for (const c of r.comments) for (let k = c.start; k < c.end; k += 1) if (out[k] !== '\n' && out[k] !== '\r') out[k] = ' ';
  return out.join('');
};
let files = 0, same = 0, comments = 0;
const differ = [], notParsed = [], notTold = [];
for (const root of roots) {
  for (const p of walk(root)) {
    const text = fs.readFileSync(path.join(ROOT, p), 'utf8');
    files += 1;
    const mine = withoutComments(text), theirs = byParser(p, text);
    if (!mine.told) notTold.push(p);
    if (theirs === null) { notParsed.push(p); continue; }
    if (!mine.told) continue; // read whole by the lists: the careful side, told above
    if (mine.text === theirs) { same += 1; comments += text.length - [...theirs].filter((c, k) => c === text[k]).length; continue; }
    let at = 0;
    while (at < text.length && mine.text[at] === theirs[at]) at += 1;
    differ.push(`${p} l.${text.slice(0, at).split('\n').length}: ${JSON.stringify(text.slice(Math.max(0, at - 30), at + 50))}`);
  }
}
console.log(`nocomment-check: ${files} files of code under ${roots.join(', ')}; the same comments as the build's parser in ${same}; ${differ.length} differ; ${notTold.length} whose marks do not close for this reader (read whole by the lists); ${notParsed.length} the parser reads with a fault (not compared).`);
for (const d of differ) console.log(`  DIFFERS ${d}`);
for (const p of notTold) console.log(`  NOT TOLD ${p}`);
for (const p of notParsed) console.log(`  NOT PARSED ${p}`);
process.exit(differ.length ? 1 : 0);
