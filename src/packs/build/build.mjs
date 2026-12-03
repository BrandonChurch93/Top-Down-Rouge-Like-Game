// The build with the setting `packs` named on the command line (game-plan/PACKS.md section 2):
//
//   node src/packs/build/build.mjs --packs on|off --out <folder>
//
// `off` is the build every other tool makes: the purchases' doorway holds its `none` adapter and no pack
// page is in it. `on` is the proof build: the bundler is given src/packs/proof-entry.ts in the place of
// src/app/doorways/pack-pages.ts (the test adapter and the sample list; it goes to no store), and the proof
// page beside the game's own. The pack list and the sample list are checked first: a fault stops the build
// (game-plan/PACKS.md section 10). Beside the site it writes <folder>/modules.json: every module the bundler
// read and the ones whose code is in the output, so a test can say what a build holds.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkPackList } from '../list-check.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..', '..');
const at = (...parts) => join(ROOT, ...parts);

export const SEAM = at('src', 'app', 'doorways', 'pack-pages.ts');
export const PROOF_ENTRY = at('src', 'packs', 'proof-entry.ts');
export const PROOF_PAGE = at('src', 'packs', 'proof', 'packs.html');
/** The proof page's place in a proof build, from the build's folder. */
export const PROOF_PAGE_OUT = relative(ROOT, PROOF_PAGE).split('\\').join('/');
export const MODULES_FILE = 'modules.json';

const read = (rel) => JSON.parse(readFileSync(at(rel), 'utf8'));
/** The lists a build is made with: the pack list of the store builds, and the sample list of the proof build. */
export const LISTS = [
  { name: 'src/packs/pack-list.json', rel: 'src/packs/pack-list.json' },
  { name: 'src/packs/sample-list.json', rel: 'src/packs/sample-list.json' },
];

/** Check the lists; throw with every fault named. Without an argument: the repo's own two lists. */
export function checkedLists(lists = LISTS.map((l) => ({ name: l.name, list: read(l.rel) }))) {
  const faults = lists.flatMap((l) => checkPackList(l.list).map((f) => `${l.name}: ${f}`));
  if (faults.length) throw new Error(`packs build: the pack list does not hold its limits (game-plan/PACKS.md section 10):\n  ${faults.join('\n  ')}`);
  return lists.length;
}

/** Give the bundler the proof build's entry in the seam's place. */
function packsOn() {
  return {
    name: 'packs-on',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      if (importer === undefined || importer === PROOF_ENTRY) return null;
      const found = await this.resolve(source, importer, { ...options, skipSelf: true });
      return found !== null && resolve(found.id.split('?')[0]) === SEAM ? PROOF_ENTRY : null;
    },
  };
}

/** Write what the build holds beside it. */
function moduleList(out, packs) {
  const rel = (id) => (id.startsWith(ROOT) ? relative(ROOT, id.split('?')[0]).split('\\').join('/') : id.replace(/^\0/, ''));
  const record = { packs, read: new Set(), inOutput: new Set(), files: [] };
  return {
    name: 'packs-module-list',
    generateBundle(_options, bundle) {
      for (const [name, chunk] of Object.entries(bundle)) {
        record.files.push(name);
        if (chunk.type !== 'chunk') continue;
        for (const id of chunk.moduleIds ?? Object.keys(chunk.modules)) record.read.add(rel(id));
        for (const [id, m] of Object.entries(chunk.modules)) if (m.renderedLength > 0) record.inOutput.add(rel(id));
      }
    },
    closeBundle() {
      mkdirSync(out, { recursive: true });
      writeFileSync(join(out, MODULES_FILE), `${JSON.stringify({ packs: record.packs, files: record.files.sort(), read: [...record.read].sort(), inOutput: [...record.inOutput].sort() }, null, 1)}\n`);
    },
  };
}

export async function buildPacks({ packs, out, quiet = false }) {
  if (packs !== 'on' && packs !== 'off') throw new Error('packs build: --packs takes on or off.');
  if (!out) throw new Error('packs build: --out <folder> is missing.');
  const outDir = resolve(ROOT, out);
  if (outDir === at('dist')) throw new Error('packs build: dist/ is `npm run build`\'s; name another folder.');
  checkedLists();
  const { build } = await import('vite');
  await build({
    root: ROOT,
    configFile: at('vite.config.ts'),
    logLevel: quiet ? 'error' : 'info',
    plugins: [...(packs === 'on' ? [packsOn()] : []), moduleList(outDir, packs)],
    build: {
      outDir,
      emptyOutDir: true,
      rollupOptions: { input: packs === 'on' ? { index: at('index.html'), packs: PROOF_PAGE } : { index: at('index.html') } },
    },
  });
  return { out: outDir, modules: JSON.parse(readFileSync(join(outDir, MODULES_FILE), 'utf8')) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (name) => { const i = process.argv.indexOf(name); return i < 0 ? undefined : process.argv[i + 1]; };
  try {
    const made = await buildPacks({ packs: arg('--packs'), out: arg('--out') });
    console.log(`packs build: packs ${made.modules.packs}; ${made.modules.files.length} files in ${relative(ROOT, made.out)}/; ${made.modules.read.length} modules read, ${made.modules.inOutput.length} in the output; ${MODULES_FILE} written`);
  } catch (e) {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  }
}
