// node src/packs/carry.mjs [--check]
// Carries the composed layouts of the pack pages into src/packs/layouts/<screen>/, byte for byte, and writes
// src/packs/layouts/MANIFEST.json with the sha256 of each: the list (`packs`), a pack's page (`pack_page`)
// Main with its fourth door (the `packs_` moments of `main_menu`) and Settings with its row RESTORE PURCHASES
// (the `packs_` moments of `settings`), game-plan/PACKS.md section 2 (the layouts, rows LR517, LR500, LR508). They stand here and not under src/ui/layouts/, whose files every build takes:
// a build with `packs` off holds none of them (PACKS.md section 2).
// The source is research/round7/compose/layouts/. Where that folder is not checked out (a sparse clone),
// each file is read from the commit by `git show <rev>:<path>`; the rev is HEAD, the head under test, unless --rev names one.
// --check carries nothing and exits 1 when a copy differs from its source or is missing.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const SOURCE = 'research/round7/compose/layouts';
/** The folders of the source carried whole, and the one carried by the head of its files' names. */
const WHOLE = ['packs', 'pack_page'];
const BY_HEAD = { main_menu: 'packs_', settings: 'packs_' };
const check = process.argv.includes('--check');
const revAt = process.argv.indexOf('--rev');
const rev = revAt > 0 ? process.argv[revAt + 1] : 'HEAD';
const git = (args) => execFileSync('git', args, { cwd: root, maxBuffer: 2 ** 28 });
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const onDisk = existsSync(join(root, SOURCE));

function names() {
  const all = onDisk
    ? null
    : git(['ls-tree', '-r', '--name-only', rev, `${SOURCE}/`]).toString('utf8').split('\n').filter(Boolean).map((p) => p.slice(SOURCE.length + 1));
  const list = (folder) => (all ?? git(['ls-files', `${SOURCE}/${folder}/`]).toString('utf8').split('\n').filter(Boolean).map((p) => p.slice(SOURCE.length + 1)))
    .filter((p) => p.startsWith(`${folder}/`) && p.endsWith('.json'));
  const out = [];
  for (const folder of WHOLE) out.push(...list(folder));
  for (const [folder, head] of Object.entries(BY_HEAD)) out.push(...list(folder).filter((p) => p.slice(folder.length + 1).startsWith(head)));
  return out.sort();
}
const read = (name) => (onDisk ? readFileSync(join(root, SOURCE, name)) : git(['show', `${rev}:${SOURCE}/${name}`]));

const files = {};
const differ = [];
let bytes = 0;
for (const name of names()) {
  const buf = read(name);
  const to = join(here, 'layouts', name);
  if (check) {
    if (!existsSync(to) || sha(readFileSync(to)) !== sha(buf)) differ.push(name);
  } else {
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, buf);
  }
  bytes += buf.length;
  files[name] = { sha256: sha(buf), bytes: buf.length };
}
if (!check) writeFileSync(join(here, 'layouts', 'MANIFEST.json'), `${JSON.stringify({ source: SOURCE, files }, null, 1)}\n`);
console.log(`packs carry: ${Object.keys(files).length} layouts, ${bytes} bytes, read from ${onDisk ? 'the folder' : `${rev} by git show`}${check ? `; ${differ.length} copies differ` : ''}`);
if (check && differ.length) { console.error(differ.join('\n')); process.exit(1); }
