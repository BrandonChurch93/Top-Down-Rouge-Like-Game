// node tests/tools/approved-memory-starts/start.mjs '<one start, as JSON>'
// ONE START, PLAYED IN A NODE OF ITS OWN, for tests/tools/approved-memory-starts.test.ts (the lead's tl23 of
// Dec 12, 2026, 12:29 AM MT, (1): "The memory is asked ONLY where the start is a test run; a build, the page
// server, the old-build-check and check-config read every picture whole as now, and a test holds that").
// It makes this process look like the start it is told (the file Node was started with and its words, the
// runner's word in VITEST or none), loads vite.config.ts as Vite itself does for that command and mode
// (Vite's own loadConfigFromFile), or calls loadConfig() bare, and says in one line of JSON what was read:
// how many pictures of the approved folder, whether the memory's file was read, whether it was written.
// It counts by standing in front of node:fs's readFileSync and renameSync; every read and every rename is
// done as asked. Nothing of the repo is written by it but what the start it plays writes itself (the
// memory's file under node_modules/, where the start is a test run's own).
// The start: { file, words, vitest, how: 'vite' | 'bare', command, mode, preview, approved, memory }.
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { resolve, sep } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const start = JSON.parse(process.argv[2]);
const approved = resolve(ROOT, start.approved) + sep;
const memory = resolve(ROOT, start.memory);

const pictures = new Set();
let memoryRead = false;
let memoryWritten = false;
const readFileSync = fs.readFileSync;
const renameSync = fs.renameSync;
fs.readFileSync = function counted(path, ...rest) {
  if (typeof path === 'string') {
    const full = resolve(path);
    if (full === memory) memoryRead = true;
    else if (full.startsWith(approved) && rest.length === 0) pictures.add(full);
  }
  return readFileSync.call(this, path, ...rest);
};
fs.renameSync = function counted(from, to) {
  if (typeof to === 'string' && resolve(to) === memory) memoryWritten = true;
  return renameSync.call(this, from, to);
};
syncBuiltinESMExports();

// The start it plays: what Node was started with, and the runner's word.
process.argv = [process.execPath, ...(start.file === null ? [] : [resolve(ROOT, start.file), ...start.words])];
if (start.vitest === null) delete process.env.VITEST;
else process.env.VITEST = start.vitest;

if (start.how === 'vite') {
  const { loadConfigFromFile } = await import('vite');
  const loaded = await loadConfigFromFile({ command: start.command, mode: start.mode, isPreview: start.preview }, resolve(ROOT, 'vite.config.ts'), ROOT);
  if (!loaded) throw new Error('vite.config.ts was not loaded');
} else {
  const { loadConfig } = await import(resolve(ROOT, 'tools', 'config-env.mjs'));
  loadConfig();
}
console.log(JSON.stringify({ pictures: pictures.size, memoryRead, memoryWritten }));
