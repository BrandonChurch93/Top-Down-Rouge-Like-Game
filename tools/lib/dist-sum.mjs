// The one sum of a built site (dist/), shared by the capture (tools/playproof.mjs --gate 1, which writes it
// into out/work/playproof/phase-1.json as `dist`) and by the gate (tools/gate.mjs --phase 1, which takes it
// again of a fresh build and compares): one sum, one file, so the two can never differ by how they count.
//
// The sum, exactly:
//   - every file under the folder, at any depth (a link or a folder is not a file);
//   - one line a file: its path from the folder, with "/" between its parts, one space, the sha256 of its
//     bytes in small hex letters;
//   - the lines sorted by plain text order (JavaScript's own sort of strings, by UTF-16 code unit);
//   - joined with "\n", with one "\n" after the last line (no file: the empty text);
//   - `sha256` is the sha256, in small hex letters, of that text as UTF-8.
// `files` is the count of the lines and `bytes` the sum of the files' sizes.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { at } from '../lib.mjs';

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** The lines of the sum of a list of files: [{ path, bytes: Buffer }] gives "path sha256" lines, sorted. */
export function sumLines(files) {
  return files.map((f) => `${f.path} ${sha256(f.bytes)}`).sort();
}

/** The sum of a list of "path sha256" lines, already sorted. */
export function sumOfLines(lines) {
  return sha256(Buffer.from(lines.map((l) => `${l}\n`).join(''), 'utf8'));
}

/**
 * The sum of a built site.
 * @param {string} [dir] the folder (default: dist/ of the repo)
 * @returns {{ files: number, bytes: number, sha256: string, lines: string[] }}
 */
export function distSum(dir = at('dist')) {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) throw new Error(`There is no built site at ${dir}: run npm run build first.`);
  const found = [];
  const walk = (folder) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const full = join(folder, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) found.push({ path: relative(dir, full).split(sep).join('/'), bytes: readFileSync(full) });
    }
  };
  walk(dir);
  const lines = sumLines(found);
  return { files: lines.length, bytes: found.reduce((n, f) => n + f.bytes.length, 0), sha256: sumOfLines(lines), lines };
}

/** Whether a record's `dist` is the sum of this built site: the three fields equal. */
export function sameDist(recorded, fresh) {
  return Boolean(recorded) && recorded.sha256 === fresh.sha256 && recorded.files === fresh.files && recorded.bytes === fresh.bytes;
}
