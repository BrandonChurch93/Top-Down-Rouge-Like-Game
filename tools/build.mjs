// npm run build: the whole static site into dist/, from the repo's own packages alone.
// Relative paths, no server code, nothing from another site.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { at } from './lib.mjs';

function run(label, cmd, a) {
  const r = spawnSync(cmd, a, { cwd: at('.'), stdio: 'inherit' });
  if (r.status !== 0) {
    console.error(`build: FAIL at ${label}`);
    process.exit(r.status ?? 1);
  }
}

// 1. The plan's values the scaffold reads, made new from game-plan/ (never typed).
run('plan values', process.execPath, [at('tools', 'plan-values.mjs')]);
// 2. Types.
run('tsc', process.execPath, [at('node_modules', 'typescript', 'bin', 'tsc'), '--noEmit']);
// 3. The site. Vite validates config/showcase.json when it starts and stops on a fault.
run('vite build', process.execPath, [at('node_modules', 'vite', 'bin', 'vite.js'), 'build']);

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
export function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}
/** Addresses in the built site. An XML namespace is a name, never fetched; anything else is a fault. */
export function outsideAddresses(dir) {
  const found = new Map();
  for (const file of walk(dir)) {
    if (!/\.(html|js|css|json|svg|txt|map)$/.test(file)) continue;
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'`)<>\\]*/gi)) {
      if (!/^https?:/i.test(m[0])) continue;
      const list = found.get(m[0]) ?? [];
      list.push(relative(dir, file));
      found.set(m[0], list);
    }
  }
  const names = [];
  const faults = [];
  for (const [url, files] of found) {
    (/^http:\/\/www\.w3\.org\/(1999|2000)\//.test(url) ? names : faults).push({ url, files: [...new Set(files)] });
  }
  return { names, faults };
}

const files = walk(at('dist'));
const bytes = files.reduce((n, f) => n + statSync(f).size, 0);
const html = readFileSync(at('dist', 'index.html'), 'utf8');
const absolute = [...html.matchAll(/(?:src|href)="(\/[^"]*)"/g)].map((m) => m[1]);
const { names, faults } = outsideAddresses(at('dist'));
console.log(`build: dist/ holds ${files.length} files, ${bytes} bytes (${(bytes / 2 ** 20).toFixed(2)} MiB)`);
console.log(`build: paths in dist/index.html that are not relative: ${absolute.length}${absolute.length ? ` (${absolute.join(', ')})` : ''}`);
console.log(`build: outside addresses in dist/: ${faults.length} that could be loaded; ${names.length} XML namespace names (never fetched: ${names.map((n) => n.url).join(', ') || 'none'})`);
for (const f of faults) console.log(`build:   ${f.url}  in ${f.files.join(', ')}`);
if (absolute.length || faults.length) {
  console.error('build: FAIL. The built site must use relative paths and name no outside address.');
  process.exit(1);
}
