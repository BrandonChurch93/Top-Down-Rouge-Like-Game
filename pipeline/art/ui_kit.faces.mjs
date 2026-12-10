// THE PICTURES A PAINTED FACE IS MEASURED ON, BEFORE THE KIT SHIPS THEM (T52, Dec 6, 2026: the cure of a lock).
//
//   node pipeline/art/ui_kit.faces.mjs --out <folder>    writes the asked rows' pictures to <folder>/<file> and
//                                                         their rows of the register to <folder>/kit/register.json
//   node pipeline/art/ui_kit.faces.mjs --insets --out <folder>   the same for the asked rows of faces/insets.json
//                                                         (KIT 65: the flat face up and down, faces/inset.py)
//
// THE LOCK. pipeline/art/ui_kit.mjs refuses to ship a picture while assets-src/ui-kit/faces/faces.json names
// another size of it than it has (rightly: the face of one cut laid on another is a wrong face), and writes
// nothing of public/assets/ui while a fault stands. assets-src/ui-kit/faces/make.py measured the faces on the
// pictures of public/assets/ui. So a picture with a face that is cut again at another size (a trim's plan that
// grows, pipeline/art/ui_kit.trim.mjs) could not ship before its face was measured, and its face could not be
// measured before it shipped.
//
// THE CURE. The faces are measured on the pictures of the build GIVEN NO FACES (`build(root, { faces: {} })`):
// the very bytes the kit ships (a face is four words of a row and changes no picture), made from the sources
// whether or not faces.json holds. faces/make.py asks them of this script and reads no file of the shipped pack.
// The refusal of ui_kit.mjs stands as it stood. tests/world/kit/ui_kit.faces.test.ts holds both.
//
// THE ORDER OF A PICTURE WITH A FACE CUT AGAIN: `node pipeline/art/ui_kit.trim.mjs` (the plan),
// `python3 assets-src/ui-kit/trim/make.py` (the picture), `python3 assets-src/ui-kit/faces/make.py` (its face),
// `node pipeline/art/ui_kit.mjs` (the pack), `node pipeline/art/ui_kit.base_table.mjs` (the table).
// Reads no clock and no random number.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { FACES, INSETS, ROOT, SRC, build } from './ui_kit.mjs';

/** The words of a row the measure reads. */
const READ = ['file', 'size', 'caps'];

/**
 * The asked rows of faces.json as the kit builds them with no face laid: their rows of the register (`READ`),
 * their pictures by the file each ships as, and the faults of that build.
 */
export function beforeFaces(root = ROOT) {
  return before(root, FACES, Object.keys(JSON.parse(readFileSync(join(root, SRC, FACES), 'utf8')).asked ?? {}));
}

/**
 * The same for the asked rows of insets.json (KIT 65: the flat face up and down, assets-src/ui-kit/faces/inset.py),
 * whose table locks a picture cut again in the same way.
 */
export function beforeInsets(root = ROOT) {
  return before(root, INSETS, JSON.parse(readFileSync(join(root, SRC, INSETS), 'utf8')).asked ?? []);
}

/** The build given neither table: no face and no inset laid, so neither table's stale size stops the other's measure. */
function before(root, table, asked) {
  // (`lossless: false`: the picture as it is cut, by the name and the sha256 the two tables hold; a picture let go ships as the lossless WebP of it, the same pixels, pipeline/art/ui_kit.mjs LOSSLESS.)
  const made = build(root, { faces: {}, insets: {}, lossless: false });
  const faults = [...made.faults];
  const parts = {};
  const files = new Map();
  for (const name of asked) {
    const row = made.register.parts[name];
    if (!row) { faults.push(`${name}: ${SRC}/${table} asks its face, and the register holds no row of it`); continue; }
    if (!Array.isArray(row.caps)) { faults.push(`${name}: ${SRC}/${table} asks its face, and its row is no plate with two caps`); continue; }
    const bytes = made.files.get(row.file);
    if (!bytes) { faults.push(`${name}: the build makes no picture ${row.file}`); continue; }
    parts[name] = Object.fromEntries(READ.map((word) => [word, row[word]]));
    files.set(row.file, bytes);
  }
  return { faults, parts, files };
}

function main(argv) {
  const out = argv.includes('--out') ? argv[argv.indexOf('--out') + 1] : undefined;
  if (!out) { console.error('ui kit faces: say --out <folder>'); process.exitCode = 1; return; }
  const got = argv.includes('--insets') ? beforeInsets(ROOT) : beforeFaces(ROOT);
  for (const f of got.faults) console.error(`ui kit faces: FAULT: ${f}`);
  if (got.faults.length) { process.exitCode = 1; return; }
  for (const [path, bytes] of got.files) { mkdirSync(dirname(join(out, path)), { recursive: true }); writeFileSync(join(out, path), bytes); }
  mkdirSync(join(out, 'kit'), { recursive: true });
  writeFileSync(join(out, 'kit', 'register.json'), `${JSON.stringify({ parts: got.parts })}\n`);
  console.log(`ui kit faces: ${Object.keys(got.parts).length} rows on ${got.files.size} pictures, as the kit builds them with no face laid`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
