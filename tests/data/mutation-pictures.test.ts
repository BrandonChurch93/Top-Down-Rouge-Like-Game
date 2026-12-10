// The pictures of the mutation stages (the lead's order of Dec 6, 2026, 7:19 PM MT; his yes of 7:27 PM MT; the
// sizes agreed with the third screens' helper at 7:31 PM MT): two files a stage under public/assets/mutations/,
// `<id>.webp` for the Stable's stall and `<id>_cue.webp` for the mount's cue of the evolution, the fusion and
// the choice. No picture was generated: each is a cut of a tile of the planning's reference round 4, by the
// planning's own index. Every expected value here is read from the made data, the planning's index, the
// carried layouts or the recipe; none is typed.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ASKED, HOLD_FIELD, MENUS, pictureSize } from '../../src/app/doorways/picture-memory.mjs';
import { MUTATIONS, REGISTER, ROWS, buildMutations, checkMutations, drawnOf, makeRecipe, planningFile, readRecipe, rowsOf, sizesOf, stagesOfData } from '../../pipeline/mutation-pictures.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. The first reads carried files and the heads of pictures; the second decodes the 18 originals and
// cuts the 36 files again.
const READS_CARRIED_FILES_MS = 60_000;
const CUTS_THE_PICTURES_MS = 240_000;
/** The most bytes read of the planning's index from the commit: a limit of the machine's memory, not a number of the game. */
const INDEX_MAX_BYTES = 64 * 1024 * 1024;
/** A half pixel: what the rounding of a file's side to whole pixels can take from it. */
const ROUNDING_PX = 0.5;
/** One pixel: what the rounding of a carried crop to whole pixels of its cut can move a side. */
const CROP_PX = 1;

type Box = [number, number, number, number];
type Stage = { id: string; line: string; stage: number; name: string; plan: { file: string; line: number }; original: string; from: string; sha256: string; size: [number, number]; content_box: Box; tile: string; status: string };
type Cut = { suffix: string; hold: string; of: string; long_px?: number; fit_px?: [number, number] };
type Recipe = { status: string; index: { path: string; sha256: string }; composed: { path: string; line: number; first_cut_px: number }; quality: { path: string; webp: number; method: number }; cuts: { stall: Cut; cue: Cut }; stages: Stage[] };
type Place = { file: string; id: string; px: [number, number]; crop: Box | null; cut_px: number };
type Drawn = { faults: string[]; stall: { long_px: number; places: Place[] }; cue: { fit_px: [number, number]; places: Place[] } };
type Row = { file: string; width: number; height: number; bytes: number; sha256: string; hold?: string };
type Pack = { packer: string; status: string; sources: Record<string, string>; originals: Record<string, string>; sheets: Row[]; frames: Record<string, { sheet: number; from: string[] }>; memoryBytes: number };

/** The folder of the made data, which the script reads the stages and the windows' rules from. */
const DATA = 'src/data';
const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');
const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT }).toString().trim();
const read = readRecipe(ROOT) as { recipe: Recipe; faults: string[] };
const recipe = read.recipe;
const data = stagesOfData(ROOT) as { faults: string[]; stages: { id: string; line: string; stage: number; name: string; plan: { file: string; line: number } }[] };
const drawn = drawnOf(ROOT, data.stages.map((s) => s.id), recipe.composed.first_cut_px, recipe.stages) as Drawn;
const pack = JSON.parse(readFileSync(join(ROOT, MUTATIONS.out, MUTATIONS.json), 'utf8')) as Pack;
/** The planning's index: read from the tree where it is written out, else from the commit. */
const indexBytes = (): Buffer => {
  const at = join(ROOT, recipe.index.path);
  return existsSync(at) ? readFileSync(at) : execFileSync('git', ['show', `HEAD:${recipe.index.path}`], { cwd: ROOT, maxBuffer: INDEX_MAX_BYTES });
};
const fileOf = (id: string, cut: Cut) => `${id}${cut.suffix}.webp`;
/** The size a picture of w by h is drawn at in a box, its whole shown (fit contain). */
const contained = (w: number, h: number, box: [number, number]): [number, number] => { const k = Math.min(box[0] / w, box[1] / h); return [w * k, h * k]; };

describe('the mutation pictures: the recipe', () => {
  it('reads whole, and is the one the script makes now from the data, the planning\'s index and the carried layouts', () => {
    expect(read.faults).toEqual([]);
    expect(data.faults).toEqual([]);
    expect(drawn.faults).toEqual([]);
    const made = makeRecipe(ROOT, indexBytes()) as { faults: string[]; recipe: Recipe };
    expect(made.faults).toEqual([]);
    expect(made.recipe).toEqual(recipe);
  }, READS_CARRIED_FILES_MS);

  it('names every stage of the data once, in the data\'s order, each with its line of the plan', () => {
    expect(data.stages.length).toBeGreaterThan(0);
    expect(recipe.stages.map((s) => s.id)).toEqual(data.stages.map((s) => s.id));
    expect(new Set(recipe.stages.map((s) => s.id)).size).toBe(recipe.stages.length);
    for (const s of recipe.stages) {
      const of = data.stages.find((d) => d.id === s.id)!;
      expect({ line: s.line, stage: s.stage, name: s.name, plan: s.plan }, s.id).toEqual({ line: of.line, stage: of.stage, name: of.name, plan: of.plan });
      // the plan's own row names the line's stage by its name
      const row = readFileSync(join(ROOT, s.plan.file), 'utf8').split('\n')[s.plan.line - 1]!;
      expect(row.toLowerCase(), s.id).toContain(s.name.toLowerCase());
    }
  }, READS_CARRIED_FILES_MS);

  it('holds each stage as the planning\'s index does: its picture, its size, its content box, its tile, its status', () => {
    const bytes = indexBytes();
    expect(sha(bytes)).toBe(recipe.index.sha256);
    const index = JSON.parse(bytes.toString('utf8')) as { pieces: { id: string; path: string; box: Box | null; size: [number, number]; content_box?: Box; status: string; tile?: string }[] };
    for (const s of recipe.stages) {
      const of = index.pieces.filter((p) => p.id === s.id);
      expect(of, s.id).toHaveLength(1);
      expect(of[0]!.box, s.id).toBeNull(); // the whole tile is the piece
      expect({ from: s.from, size: s.size, content_box: s.content_box, tile: s.tile, status: s.status }, s.id).toEqual({ from: of[0]!.path, size: of[0]!.size, content_box: of[0]!.content_box, tile: of[0]!.tile, status: of[0]!.status });
    }
    // every stage is one the planning's index calls passed, and the whole says that a pick is no final approval
    expect([...new Set(recipe.stages.map((s) => s.status))]).toHaveLength(1);
    expect(recipe.status).toContain(recipe.stages[0]!.status);
    expect(recipe.status).toMatch(/not approved/);
    expect(pack.status).toBe(recipe.status);
  }, READS_CARRIED_FILES_MS);

  it('holds every original as the planning record\'s own file, byte for byte (git\'s own sum of each), and no other', () => {
    const pairs = recipe.stages.map((s) => [s.original, s.from] as const);
    expect(new Set(pairs.map(([o]) => o)).size).toBe(pairs.length);
    const copies = git('hash-object', '--', ...pairs.map(([original]) => join(MUTATIONS.part, original))).split('\n');
    const record = new Map(git('ls-tree', '-r', '-z', 'HEAD', '--', ...new Set(pairs.map(([, from]) => from.slice(0, from.lastIndexOf('/'))))).split('\0').filter((l) => l !== '').map((l) => { const [head, path] = l.split('\t'); return [path!, head!.split(' ')[2]!] as [string, string]; }));
    expect(copies).toHaveLength(pairs.length);
    expect(pairs.filter(([, from], n) => copies[n] !== record.get(from) || !/^[0-9a-f]{40,}$/.test(copies[n]!)).map(([original]) => original)).toEqual([]);
    expect(readdirSync(join(ROOT, MUTATIONS.part, 'original')).sort()).toEqual(pairs.map(([o]) => o.slice('original/'.length)).sort());
    for (const s of recipe.stages) expect(sha(readFileSync(join(ROOT, MUTATIONS.part, s.original))), s.id).toBe(s.sha256);
  }, READS_CARRIED_FILES_MS);
});

describe('the mutation pictures: the files', () => {
  const cuts = [recipe.cuts.stall, recipe.cuts.cue];

  it('are two a stage and nothing else: the stall\'s and the cue\'s, by the names agreed', () => {
    const names = recipe.stages.flatMap((s) => cuts.map((c) => fileOf(s.id, c)));
    expect(new Set(names).size).toBe(recipe.stages.length * cuts.length);
    expect(readdirSync(join(ROOT, MUTATIONS.out)).sort()).toEqual([...names, MUTATIONS.json].sort());
    expect(pack.sheets.map((r) => r.file).sort()).toEqual([...names].sort());
    expect(pack.packer).toBe(MUTATIONS.packer);
  }, READS_CARRIED_FILES_MS);

  it('have each the exact pixels of its rule: the whole tile at the stall\'s long side, the content box fitted into the cue\'s box, never scaled up', () => {
    for (const s of recipe.stages) {
      const want = sizesOf(s, recipe) as { stall: [number, number]; cue: [number, number] };
      // the stall: the long side is the recipe's, the other side keeps the tile's shape
      expect(Math.max(...want.stall), s.id).toBe(recipe.cuts.stall.long_px);
      const k = recipe.cuts.stall.long_px! / Math.max(...s.size);
      for (const side of [0, 1]) expect(Math.abs(want.stall[side]! - s.size[side]! * k), s.id).toBeLessThanOrEqual(ROUNDING_PX);
      expect(want.stall[0], s.id).toBeLessThanOrEqual(s.size[0]);
      // the cue: the content box, whole, inside the fit box, touching it on one side
      const [fw, fh] = recipe.cuts.cue.fit_px!;
      expect(want.cue[0] <= fw && want.cue[1] <= fh && (want.cue[0] === fw || want.cue[1] === fh), `${s.id}: ${want.cue.join(' by ')}`).toBe(true);
      expect(Math.abs(want.cue[0] - want.cue[1] * s.content_box[2] / s.content_box[3]), s.id).toBeLessThanOrEqual(CROP_PX);
      for (const [cut, size] of [[recipe.cuts.stall, want.stall], [recipe.cuts.cue, want.cue]] as const) {
        const file = fileOf(s.id, cut);
        const bytes = readFileSync(join(ROOT, MUTATIONS.out, file));
        const row = pack.sheets.find((r) => r.file === file)!;
        const got = pictureSize(bytes) as { width: number; height: number };
        expect([got.width, got.height], file).toEqual(size);
        expect({ width: row.width, height: row.height, bytes: row.bytes, sha256: row.sha256 }, file).toEqual({ width: size[0], height: size[1], bytes: bytes.length, sha256: sha(bytes) });
      }
    }
  }, READS_CARRIED_FILES_MS);

  it('carry the ledger\'s words: the stall\'s is held with the menus, the cue\'s only while asked, and the pack says what they cost loaded', () => {
    expect(recipe.cuts.stall.hold).toBe(MENUS);
    expect(recipe.cuts.cue.hold).toBe(ASKED);
    for (const s of recipe.stages) for (const cut of cuts) {
      const row = pack.sheets.find((r) => r.file === fileOf(s.id, cut))! as Row & Record<string, unknown>;
      expect(row[HOLD_FIELD as string], row.file).toBe(cut.hold);
    }
    expect(pack.memoryBytes).toBe(pack.sheets.reduce((n, r) => n + r.width * r.height * 4, 0));
  }, READS_CARRIED_FILES_MS);

  it('are traced each to its one original, with the original\'s sum, and to the recipe they were made from', () => {
    for (const s of recipe.stages) for (const cut of cuts) {
      const at = pack.sheets.findIndex((r) => r.file === fileOf(s.id, cut));
      const frames = Object.values(pack.frames).filter((f) => f.sheet === at);
      expect(frames, fileOf(s.id, cut)).toHaveLength(1);
      expect(frames[0]!.from).toEqual([`${MUTATIONS.part}/${s.original}`]);
      expect(pack.originals[`${MUTATIONS.part}/${s.original}`], s.id).toBe(s.sha256);
    }
    expect(Object.keys(pack.originals)).toHaveLength(recipe.stages.length);
    expect(pack.sources).toEqual({ [MUTATIONS.recipe]: sha(readFileSync(join(ROOT, MUTATIONS.recipe))) });
  }, READS_CARRIED_FILES_MS);

  it('are the ones the script cuts now from the recipe and the originals, byte for byte', () => {
    const built = buildMutations(ROOT) as { faults: string[]; files: Map<string, Buffer> };
    expect(built.faults).toEqual([]);
    expect([...built.files.keys()].sort()).toEqual(readdirSync(join(ROOT, MUTATIONS.out)).sort());
    const moved = [...built.files].filter(([name, bytes]) => !readFileSync(join(ROOT, MUTATIONS.out, name)).equals(bytes)).map(([name]) => name);
    expect(moved).toEqual([]);
  }, CUTS_THE_PICTURES_MS);
});

describe('the mutation pictures: what the carried layouts ask', () => {
  it('finds the places: a cue is a mutation\'s picture with a crop, the stall\'s has none', () => {
    expect(drawn.cue.places.length).toBeGreaterThan(0);
    expect(drawn.stall.places.length).toBeGreaterThan(0);
    expect(drawn.cue.places.every((p) => p.crop !== null)).toBe(true);
    expect(drawn.stall.places.every((p) => p.crop === null)).toBe(true);
    // the recipe's two sizes are the largest any of them draws
    expect(recipe.cuts.stall.long_px).toBe(drawn.stall.long_px);
    expect(recipe.cuts.cue.fit_px).toEqual(drawn.cue.fit_px);
  }, READS_CARRIED_FILES_MS);

  it('every carried crop of a cue is the content box its file was cut by, to the pixel of the cut it was written in, so the file is what the crop showed', () => {
    const off: string[] = [];
    for (const p of drawn.cue.places) {
      const s = recipe.stages.find((x) => x.id === p.id)!;
      const k = p.cut_px / Math.max(...s.size);
      if (p.crop!.some((v, i) => Math.abs(v - s.content_box[i]! * k) > CROP_PX)) off.push(`${p.file}: ${p.id} crop ${JSON.stringify(p.crop)}`);
      // the crop lies inside the cut it was written in
      const [w, h] = [s.size[0] * k, s.size[1] * k];
      if (p.crop![0] < 0 || p.crop![1] < 0 || p.crop![0] + p.crop![2] > w + ROUNDING_PX || p.crop![1] + p.crop![3] > h + ROUNDING_PX) off.push(`${p.file}: ${p.id} crop ${JSON.stringify(p.crop)} leaves its cut of ${w} by ${h}`);
      // and the file's shape is the crop's (the screens' helper leans on it: a cue stands as wide in its box as the carry drew it)
      const size = (sizesOf(s, recipe) as { cue: [number, number] }).cue;
      if (Math.abs(size[0] - size[1] * p.crop![2] / p.crop![3]) > CROP_PX) off.push(`${p.file}: ${p.id} the file is ${size.join(' by ')}, the crop ${p.crop![2]} by ${p.crop![3]}`);
    }
    expect(off).toEqual([]);
  }, READS_CARRIED_FILES_MS);

  it('no place draws a file above its own pixels: the stall its stage, a cue any stage that can stand in it', () => {
    const over: string[] = [];
    for (const p of drawn.stall.places) {
      const s = recipe.stages.find((x) => x.id === p.id)!;
      const size = (sizesOf(s, recipe) as { stall: [number, number] }).stall;
      const [w, h] = contained(size[0], size[1], p.px);
      if (w > size[0] + ROUNDING_PX || h > size[1] + ROUNDING_PX) over.push(`${p.file}: ${p.id} drawn ${w} by ${h}, the file ${size.join(' by ')}`);
    }
    for (const p of drawn.cue.places) for (const s of recipe.stages) {
      const size = (sizesOf(s, recipe) as { cue: [number, number] }).cue;
      const [w, h] = contained(size[0], size[1], p.px);
      if (w > size[0] + ROUNDING_PX || h > size[1] + ROUNDING_PX) over.push(`${p.file}: ${s.id} drawn ${w} by ${h}, the file ${size.join(' by ')}`);
    }
    expect(over).toEqual([]);
  }, READS_CARRIED_FILES_MS);
});

/**
 * A tree beside this one, in the machine's own folder for such: this tree's data, originals and carried layouts
 * (each a link, nothing copied), the two files of the planning the recipe's lines are read from, and ONE
 * carried layout that holds a cue a second time, in a folder of its own beside its screen's. So every cue of
 * that layout stands twice: places more, and no box that was not there. The folder's name is this test's own
 * word, no screen's.
 */
function treeWithPlacesMore(): string {
  const root = mkdtempSync(join(tmpdir(), 'mutation-pictures-'));
  const under = (path: string) => { mkdirSync(dirname(join(root, path)), { recursive: true }); return join(root, path); };
  for (const path of [DATA, MUTATIONS.part]) symlinkSync(join(ROOT, path), under(path));
  for (const path of new Set([recipe.composed.path, recipe.quality.path])) writeFileSync(under(path), planningFile(ROOT, path) as Uint8Array);
  const from = drawn.cue.places[0]!.file;
  const layouts = dirname(dirname(from));
  mkdirSync(join(root, layouts), { recursive: true });
  for (const name of readdirSync(join(ROOT, layouts))) symlinkSync(join(ROOT, layouts, name), join(root, layouts, name));
  const again = join(root, layouts, `${basename(dirname(from))}_a_second_time`);
  mkdirSync(again);
  copyFileSync(join(ROOT, from), join(again, basename(from)));
  return root;
}

describe('the mutation pictures: a place more in a carried layout', () => {
  // The second screens' helper's finding of Dec 10, 2026 (the lead's mail of 2:14 PM MT): his head adds places
  // of a cue to the carried layouts of the choice, none larger than the cue's cut, and two tests of this file
  // were red on it by a count of places alone. A made file moves when what it makes moves, and for no other
  // cause.
  it('that asks no larger cut than the files hold moves no word of the recipe, so no made file of the pictures', () => {
    const root = treeWithPlacesMore();
    try {
      const more = drawnOf(root, data.stages.map((s) => s.id), recipe.composed.first_cut_px, recipe.stages) as Drawn;
      expect(more.faults).toEqual([]);
      // the case: the places are more, and the two sizes they ask are the same
      expect(more.cue.places.length).toBeGreaterThan(drawn.cue.places.length);
      expect(more.stall.places.length).toBe(drawn.stall.places.length);
      expect(more.cue.fit_px).toEqual(drawn.cue.fit_px);
      expect(more.stall.long_px).toBe(drawn.stall.long_px);
      const made = makeRecipe(root, indexBytes()) as { faults: string[]; recipe: Recipe };
      expect(made.faults).toEqual([]);
      expect(made.recipe).toEqual(recipe);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }, READS_CARRIED_FILES_MS);
});

describe('the mutation pictures: the lines the ledger is owed', () => {
  it('are one an original, made now by the script, each with its file\'s sum, its prompt\'s file and the model its own block names', () => {
    const made = rowsOf(ROOT) as { faults: string[]; text: string | null; rows: { id: string; path: string; line: string[] }[] };
    expect(made.faults).toEqual([]);
    expect(readFileSync(join(ROOT, ROWS.file), 'utf8')).toBe(made.text);
    expect(made.rows.map((r) => r.id)).toEqual(recipe.stages.map((s) => s.id));
    for (const [i, r] of made.rows.entries()) {
      const s = recipe.stages[i]!;
      expect(r.line[0], s.id).toContain(`\`${MUTATIONS.part}/${s.original}\``);
      expect(r.line[0], s.id).toContain(`sha256 \`${s.sha256}\``);
      expect(r.line[1], s.id).toContain(`\`${s.from}\``);
      expect(r.line[2], s.id).toMatch(/`references\/drafts\/round-4\/prompts\/MU\d-\d_t\d\.txt`/);
      expect(r.line[3], s.id).toMatch(/MEASURED on the file's own block .*model `[a-z0-9_]+` \(the block's words: `[^`]+`\)/);
      expect(r.line.every((cell) => !cell.includes('|') && !cell.includes('\n')), s.id).toBe(true);
    }
  }, READS_CARRIED_FILES_MS);

  it('the script\'s own check passes on the tree: the recipe, the folder and the lines are the ones it makes', () => {
    expect((checkMutations(ROOT) as { faults: string[] }).faults).toEqual([]);
  }, CUTS_THE_PICTURES_MS);
});

describe('the mutation pictures: a stand-in where another mount is picked', () => {
  it('every stage is shown on one mount alone by the index\'s own note, the data names more mounts, and the register keeps each stage\'s part a stand-in', () => {
    const standIn = (recipe as unknown as { stand_in: { shown_on: string[]; mounts: { count: number }; register: { file: string; kind: string; state: string } } }).stand_in;
    expect(standIn.shown_on.length).toBe(1);
    const mounts = (JSON.parse(readFileSync(join(ROOT, 'src/data/tables.json'), 'utf8')) as { tables: { mounts: { order: string[] } } }).tables.mounts.order;
    expect(standIn.mounts.count).toBe(mounts.length);
    expect(mounts.length).toBeGreaterThan(1);
    expect(standIn.register).toEqual(REGISTER);
    const parts = (JSON.parse(readFileSync(join(ROOT, REGISTER.file), 'utf8')) as { parts: { id: string; kind: string; state: string }[] }).parts;
    for (const s of recipe.stages) {
      const of = parts.filter((p) => p.kind === REGISTER.kind && p.id === s.id);
      expect(of.length, s.id).toBe(1);
      expect(of[0]!.state, `${s.id}: its picture shows ${standIn.shown_on[0]} alone, so its part stays a stand-in until a stage can be shown on the picked mount`).toBe(REGISTER.state);
    }
  }, READS_CARRIED_FILES_MS);
});
