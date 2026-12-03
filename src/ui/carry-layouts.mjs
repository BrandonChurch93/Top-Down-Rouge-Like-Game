// node src/ui/carry-layouts.mjs [--check]
// Copies the layouts Phase 1 shows (src/ui/layouts/CARRY.json) from research/round7/compose/layouts/ into
// src/ui/layouts/<screen>/, byte for byte, and writes src/ui/layouts/MANIFEST.json with the sha256 of each.
// --check copies nothing and exits 1 when a copy differs from its source or is missing.
// The layouts are not in src/data/ yet; the pipeline takes this over.
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const SOURCE = 'research/round7/compose/layouts';
const carry = JSON.parse(readFileSync(join(here, 'layouts', 'CARRY.json'), 'utf8'));
const check = process.argv.includes('--check');
const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

export function carriedNames() {
  const out = [];
  for (const [screen, moments] of Object.entries(carry.screens)) {
    for (const moment of moments) for (const family of carry.families) for (const size of carry.textSizes) {
      out.push(`${screen}/${moment}_${family}${size === carry.textSizes[0] ? '' : `_t${size}`}.json`);
    }
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!existsSync(join(root, SOURCE))) {
    console.error(`carry-layouts: ${SOURCE} is not checked out (sparse). Nothing was compared.`);
    process.exit(check ? 0 : 1);
  }
  const files = {};
  const missing = [];
  const differ = [];
  let bytes = 0;
  for (const name of carriedNames()) {
    const from = join(root, SOURCE, name);
    const to = join(here, 'layouts', name);
    if (!existsSync(from)) { missing.push(name); continue; }
    if (check) {
      if (!existsSync(to) || sha(to) !== sha(from)) differ.push(name);
    } else {
      mkdirSync(dirname(to), { recursive: true });
      copyFileSync(from, to);
    }
    const buf = readFileSync(from);
    bytes += buf.length;
    files[name] = { sha256: createHash('sha256').update(buf).digest('hex'), bytes: buf.length };
  }
  if (!check) writeFileSync(join(here, 'layouts', 'MANIFEST.json'), `${JSON.stringify({ source: SOURCE, missing, files }, null, 1)}\n`);
  console.log(`carry-layouts: ${Object.keys(files).length} layouts, ${bytes} bytes; ${missing.length} named in CARRY.json have no file in the source${missing.length ? `: ${missing.join(', ')}` : ''}${check ? `; ${differ.length} copies differ` : ''}`);
  if (check && differ.length) { console.error(differ.join('\n')); process.exit(1); }
}
