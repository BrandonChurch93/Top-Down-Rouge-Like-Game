// npm run build: the whole static site into dist/, from the repo's own packages alone.
// Relative paths, no server code, nothing from another site.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { at } from './lib.mjs';
import { siteEnv } from './lib/build-env.mjs';
import { outsideAddresses, walk } from './lib/outside.mjs';

export { outsideAddresses, walk };

function run(label, cmd, a, env = process.env) {
  const r = spawnSync(cmd, a, { cwd: at('.'), stdio: 'inherit', env });
  if (r.status !== 0) {
    console.error(`build: FAIL at ${label}`);
    process.exit(r.status ?? 1);
  }
}

// 1. The plan's values the scaffold reads, made new from game-plan/ (never typed).
run('plan values', process.execPath, [at('tools', 'plan-values.mjs')]);
// 2. Types.
run('tsc', process.execPath, [at('node_modules', 'typescript', 'bin', 'tsc'), '--noEmit', '--singleThreaded']);
// 3. The site. Vite validates config/showcase.json when it starts and stops on a fault. It is built with no
// NODE_ENV of the caller: a tool that loaded the rules before it found dist/ stale carried `development`
// here, and Vite then built with import.meta.env.DEV true (tools/lib/build-env.mjs).
run('vite build', process.execPath, [at('node_modules', 'vite', 'bin', 'vite.js'), 'build'], siteEnv(process.env));

// 4. The committed replays, so the frame interface can load one by its name (replays/<name>.json, a relative
// path). Only replays/*.json: the folder holds what a proof or a film needs and nothing else.
const replayNames = existsSync(at('replays')) ? readdirSync(at('replays')).filter((n) => n.endsWith('.json')).sort() : [];
let replayBytes = 0;
if (replayNames.length) {
  mkdirSync(at('dist', 'replays'), { recursive: true });
  for (const name of replayNames) {
    copyFileSync(at('replays', name), at('dist', 'replays', name));
    replayBytes += statSync(at('replays', name)).size;
  }
}
console.log(`build: dist/replays/ holds ${replayNames.length} replays, ${replayBytes} bytes${replayNames.length ? '' : ' (replays/ holds none yet)'}`);

// 5. What was made: its size, and every outside address found in it.
// The search itself, and the one kind of file that may hold an address (a licence beside a font), are in
// tools/lib/outside.mjs, where a test can read them without making a build.
const files = walk(at('dist'));
const bytes = files.reduce((n, f) => n + statSync(f).size, 0);
const html = readFileSync(at('dist', 'index.html'), 'utf8');
const absolute = [...html.matchAll(/(?:src|href)="(\/[^"]*)"/g)].map((m) => m[1]);
const { names, faults, licences } = outsideAddresses(at('dist'));
console.log(`build: dist/ holds ${files.length} files, ${bytes} bytes (${(bytes / 2 ** 20).toFixed(2)} MiB)`);
console.log(`build: paths in dist/index.html that are not relative: ${absolute.length}${absolute.length ? ` (${absolute.join(', ')})` : ''}`);
console.log(`build: outside addresses in dist/: ${faults.length} that could be loaded; ${names.length} XML namespace names (never fetched: ${names.map((n) => n.url).join(', ') || 'none'})`);
console.log(`build: addresses in a licence file beside a font (the licence's own text, game-plan/STORES.md l.180; never loaded): ${licences.length}${licences.length ? ` in ${[...new Set(licences.flatMap((l) => l.files))].join(', ')}` : ''}`);
for (const f of faults) console.log(`build:   ${f.url}  in ${f.files.join(', ')}`);
if (absolute.length || faults.length) {
  console.error('build: FAIL. The built site must use relative paths and name no outside address.');
  process.exit(1);
}
