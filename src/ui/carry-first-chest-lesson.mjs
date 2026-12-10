// node src/ui/carry-first-chest-lesson.mjs [--check]
// Carries the plate of the first chest's lesson with the show (kit/addenda/030-the-chests-show.md, rule 13:
// "`run.teach.first_chest` stands through the moving moments of the first chest, where Skip is (LR313), and its
// composed moment `teach_first_chest_reveal` is carried with the show").
// The composed moment is one still of the burst with the plate over Skip. The show's moving moments are files
// of their own (src/ui/layouts/chest/), each with Skip, and the plate stands on each of them: so what is
// carried is the plate as the planning composed it, and Skip's box beside it, for each family and Text size,
// into src/ui/binders/g2/first-chest-lesson.json, with the sha256 of the file each was read from.
// The whole still is not carried: src/ui/layouts/CARRY.json holds it back (`heldBack`), and nothing draws it.
// The source is read from the working tree where research/ is checked out, and from the commit on hand
// (git cat-file) where it is not, as src/ui/carry-screen.mjs reads its own; a file the clone does not hold is
// not fetched: the script says which and stops.
// --check writes nothing and exits 1 when the record differs from what the source gives.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
/** The planning's composed layouts of the lessons. */
export const SOURCE = 'research/round7/compose/layouts/teach_captions';
/** The composed moment of the first chest's lesson (src/ui/binders/teach_captions.ts, CHEST_MOMENTS.reveal). */
export const MOMENT = 'teach_first_chest_reveal';
/** The lesson's words and Skip's, by their text keys; a lesson's plate by its part of the kit. */
const LESSON = 'run.teach.first_chest';
const SKIP = 'run.chest.skip';
const PLATE = 'plate.lesson';
/** The record. */
export const RECORD = join(here, 'binders', 'g2', 'first-chest-lesson.json');
/** The most bytes one answer of git may hold: a tool's limit, far over any composed file. */
const MOST_BYTES = 1 << 26;
const shared = JSON.parse(readFileSync(join(here, 'layouts', 'CARRY.json'), 'utf8'));
/** The Text size a file's name carries no mark of. */
const [PLAIN] = shared.textSizes;
const names = shared.families.flatMap((family) => shared.textSizes.map((size) => `${MOMENT}_${family}${size === PLAIN ? '' : `_t${size}`}.json`));

/**
 * Git is asked for what the clone holds and for nothing more: no blob is fetched by the way (tools/lib/git-hold.mjs,
 * "the named paths alone, no lazy fetch"; the lead's order of Dec 6, 2026, 3:07 PM MT: "the same guard as the
 * test"). A partial clone that lacks a file of the source is told so by the file's name; nothing asks the remote.
 */
const NO_FETCH = { ...process.env, GIT_NO_LAZY_FETCH: '1' };

function read(name) {
  const path = `${SOURCE}/${name}`;
  if (existsSync(join(root, path))) return readFileSync(join(root, path));
  try {
    return execFileSync('git', ['cat-file', 'blob', `HEAD:${path}`], { cwd: root, maxBuffer: MOST_BYTES, env: NO_FETCH, stdio: ['ignore', 'pipe', 'pipe'] });
  } catch {
    throw new Error(`${path}: the tree does not hold it and the clone does not hold it at HEAD. Nothing is fetched here (GIT_NO_LAZY_FETCH): check the folder out, or fetch the file by its name, and run again.`);
  }
}
function* each(elements) {
  for (const el of elements) { yield el; if (el.children) yield* each(el.children); }
}

/** The record the source gives. */
export function made() {
  const plates = names.map((name) => {
    const bytes = read(name);
    const file = JSON.parse(bytes.toString('utf8'));
    const plate = file.elements.find((el) => el.part === PLATE && [...each(el.children ?? [])].some((k) => k.text_key === LESSON));
    const skip = file.elements.find((el) => el.text_key === SKIP);
    if (plate === undefined || skip === undefined) throw new Error(`${name}: the file holds no ${plate === undefined ? 'plate of the lesson' : 'Skip'} on its page`);
    return { file: name, sha256: createHash('sha256').update(bytes).digest('hex'), shape: file.shape, text_scale: file.text_scale, skip: skip.box, plate };
  });
  return {
    _note: 'The plate of the first chest\'s lesson as the planning composed it, and the box of Skip it stands over, for each family and Text size (kit/addenda/030-the-chests-show.md, rule 13). Written by src/ui/carry-first-chest-lesson.mjs from the files named, each with its sha256; read by src/ui/binders/g2/first-chest-lesson.ts. Not written by hand.',
    source: SOURCE,
    moment: MOMENT,
    plates,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = `${JSON.stringify(made(), null, 1)}\n`;
  if (process.argv.includes('--check')) {
    const same = existsSync(RECORD) && readFileSync(RECORD, 'utf8') === text;
    console.log(same ? `first-chest-lesson: the record equals its source (${names.length} files)` : 'first-chest-lesson: the record differs from its source');
    process.exit(same ? 0 : 1);
  }
  writeFileSync(RECORD, text);
  console.log(`first-chest-lesson: ${names.length} plates carried into ${RECORD.slice(root.length + 1)}`);
}
