// The judging of "loaded per land and released" in the played check (tests/doorways/picture-memory-check.mjs):
// what the page holds of a group's own files, told by the sizes of its textures. The page's whole held bytes
// do not tell a land: the page makes textures of its own (the words) and lets them go in its own time.
// tests/doorways/land-held.test.ts holds this function on made counts.

/**
 * The textures the page holds of `files`. `snap` is the page's own count (window.__pictureMemory: `held`, the
 * sizes "width x height" of the textures held, each to its count); `files` are the group's rows of the ledger
 * (`file`, `size`, `bytes`) and `rows` all the ledger's rows. A file is TOLD when no picture outside `files`
 * has its size; only the told sizes are counted, every texture held in one (a second copy is counted, not
 * capped), each at its file's bytes. `told` beside `files` says whether the count sees the whole group: a
 * caller that needs the whole group judges `told === files`.
 * `asked` (optional) are the names of the files that very page asked for, as the ledger's rows name them: a
 * picture the page never asked for is no texture of it, so its size hides no file of `files`. Without the
 * list every other row's size hides, as before. (Dec 6, 2026, the trial of T50: a sheet of LA1.10's list and a
 * sheet of its land that is not of the list are of one size since the packs were made anew.)
 * A count without its sizes, a row without its bytes and a file that is no row are a throw: what was not
 * counted is not what is not held.
 */
/** The told files of `files` among `rows` (see `heldOfFiles`): their sizes, each to its file's bytes, and how many files are told. */
function toldOf(files, rows, asked) {
  const names = new Set(rows.map((r) => r.file));
  const mine = new Set(files.map((r) => r.file));
  const fetched = asked === null ? null : new Set(asked);
  const others = new Set(rows.filter((r) => !mine.has(r.file) && (fetched === null || fetched.has(r.file))).map((r) => r.size));
  const own = new Map();
  let told = 0;
  for (const r of files) {
    if (!names.has(r.file)) throw new Error(`The file ${r.file} is no row of the ledger.`);
    if (!Number.isFinite(r.bytes)) throw new Error(`The ledger's row of ${r.file} names no bytes.`);
    if (others.has(r.size)) continue;
    told += 1;
    own.set(r.size, r.bytes);
  }
  return { own, told };
}
/**
 * THE SIZES `heldOfFiles` COUNTS, each to the bytes of its file: what a reader hands a page that is to weigh
 * the group's own textures itself, at every texture it makes (tests/doorways/level-change.mjs, `watch`; the
 * trial of T64, Dec 10, 2026). The same rows, the same told files, the same throws: a page that weighs by
 * these sizes and a picture's count weighed by `heldOfFiles` say the same bytes of the same textures.
 */
export function toldSizes(files, rows, asked = null) {
  return toldOf(files, rows, asked).own;
}
export function heldOfFiles(snap, files, rows, asked = null) {
  if (snap?.held === null || typeof snap?.held !== 'object') throw new Error('The page\'s count holds no sizes of the textures held (`held`).');
  const { own, told } = toldOf(files, rows, asked);
  let textures = 0, bytes = 0;
  for (const [size, each] of own) {
    const count = snap.held[size] ?? 0;
    textures += count;
    bytes += count * each;
  }
  return { files: files.length, told, textures, bytes };
}
