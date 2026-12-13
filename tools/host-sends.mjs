// What a host sends about keeping each file of the built site, asked of the host and written as a record
// that tools/browser.mjs `serveDist` can send again (row O3018; the lead's tb199 (3), Dec 11, 2026).
//
//   node tools/host-sends.mjs <address> [--dist=<folder>] [--out=<file>]
//
//   <address>   where the host serves the site, as a visitor types it (the page itself is asked for there,
//               every other file under it). It is asked by a HEAD of each file of the built site: no file is
//               taken, nothing is sent but the asking. The address is written nowhere: not in the record, not in what is printed.
//   --dist      the built site whose files are asked for (default: dist/ of this tree).
//   --out       the record (default: out/work/host-sends/host-sends.json, a folder git does not keep).
//
// The record holds, a file a row, the host's `cache-control` word for word (null where it sent none) and
// whether it sent a validator (`etag` or `last-modified`). TO USE IT, name it to any command that serves the
// built site through `serveDist`, by the environment:
//
//   SHOWCASE_HOST_SENDS=<the record> node <a check or a tool that opens the built page>
//
// With the variable not set every command serves as it always did (`cache-control: no-store` with every
// file). A file the record does not hold is served so too, and `serveDist` names it (`unheld()`).
//
// Exit code 0: every file read and the record written; 1: the record written, some file not read; 2: refused
// (no address, or no built site), nothing written.
//
// WHAT IT DOES NOT TELL: what a host sends to another asker (a browser's own headers, a phone's network), a
// host that answers a HEAD otherwise than a GET, how long a store between the host and the visitor keeps a
// file, and how fast the host is. It reads the words about keeping, nothing else.
import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { at, mt } from './lib.mjs';
import { PAGE, SENDS_ENV, measureHost, summary } from './lib/host-sends.mjs';

const say = (text) => console.log(`host-sends: ${text}`);
const HELP = [
  'node tools/host-sends.mjs <address> [--dist=<folder>] [--out=<file>]',
  '  asks the host at <address>, by a HEAD of each file of the built site, what it sends about keeping it,',
  '  and writes the record. The address is written nowhere: not in the record, not in what is printed. Then:',
  `  ${SENDS_ENV}=<the record> node <a check or a tool that opens the built page>`,
  '  serves the built site on this machine with the host\'s words. Without the variable nothing changes.',
];
const arg = (name, none = null) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? none;
const ADDRESS = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? null;
const DIST = resolve(arg('dist', at('dist')));
const OUT = resolve(arg('out', at('out', 'work', 'host-sends', 'host-sends.json')));

/** Every file under a folder, by its path under it, `/` between folders. */
const filesOf = (dir, under = '') => readdirSync(dir).sort().flatMap((name) => (statSync(join(dir, name)).isDirectory() ? filesOf(join(dir, name), `${under}${name}/`) : [`${under}${name}`]));

if (ADDRESS === null || !/^https?:\/\//.test(ADDRESS)) {
  for (const line of HELP) console.log(line);
  say(`REFUSED: ${ADDRESS === null ? 'no address given' : 'the word given is no address of a host (it begins with neither http:// nor https://)'}; nothing asked, nothing written`);
  process.exit(2);
}
let paths = null;
try { paths = filesOf(DIST); } catch { paths = null; }
if (paths === null || !paths.includes(PAGE)) {
  say(`REFUSED: ${DIST} is no built site (no ${PAGE}). Run: npm run build; nothing asked, nothing written`);
  process.exit(2);
}
say(`asking the host for ${paths.length} files of ${DIST}, each by a HEAD (its address is printed nowhere and is not in the record)`);
const record = await measureHost(ADDRESS, paths, { at: mt() });
for (const line of summary(record)) say(line);
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, `${JSON.stringify(record, null, 2)}\n`);
say(`the record: ${OUT}`);
say(`to serve as the host does: ${SENDS_ENV}=${OUT} node <a check or a tool that opens the built page>`);
say(`WRITTEN: ${Object.keys(record.files).length} files read, ${record.unread.length} not read`);
process.exit(record.unread.length === 0 ? 0 : 1);
