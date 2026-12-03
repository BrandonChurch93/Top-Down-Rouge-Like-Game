// The bytes src/world/ adds to the page's script: the door (src/world/index.ts) bundled and minified by
// esbuild (fetched by npx, not a dependency of the game), and of that bundle only what comes of files under
// src/world/ (the data, the sim and pixi are in the page with or without the painted world).
//   node src/world/sheets/dev/bytes.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'world-bytes-'));
const meta = join(dir, 'meta.json');
execFileSync('npx', ['--yes', 'esbuild', 'src/world/index.ts', '--bundle', '--minify', '--format=esm', '--external:pixi.js', `--metafile=${meta}`, `--outfile=${join(dir, 'world.js')}`, '--log-level=error'], { stdio: ['ignore', 'ignore', 'inherit'] });
const inputs = Object.values(JSON.parse(readFileSync(meta, 'utf8')).outputs)[0].inputs;
rmSync(dir, { recursive: true, force: true });
const groups = new Map();
let world = 0;
for (const [file, { bytesInOutput }] of Object.entries(inputs)) {
  if (!file.startsWith('src/world/')) continue;
  world += bytesInOutput;
  const group = file.split('/').slice(0, 3).join('/');
  groups.set(group, (groups.get(group) ?? 0) + bytesInOutput);
}
for (const [group, bytes] of [...groups].sort((a, b) => b[1] - a[1])) console.log(`bytes: ${String(bytes).padStart(7)}  ${group}`);
console.log(`bytes: ${world} bytes of src/world/ in the minified script`);
