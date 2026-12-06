// THE MOUNT CUE'S PICTURES (the lead's rulings of Dec 6, 2026, 2:46 and 2:52 AM MT; OWED O1717, O1718): the 18
// stages of the six mutation lines, each a single picture cut at the cue's own size, held as the items are.
// The cue is the square before "Your mount gains ..." on the screens that stand over a ride (the mapper's
// measure by the layouts' lines); the layouts ask `art/cache/mutation_<element>_<stage>.webp`.
//
// RED FIRST, written before any cut: no row of the recipe, no file and no line of the ledger stands yet. Held
// here: the recipe names the 18 by the data's own ids, each from its approved copy (the same blob as the
// planning index's piece), each with its size (whole in the cue's largest box, shape kept, never up); the
// files are those sizes and carry the word `asked`; no window's cue asks a stage larger than its file, and the
// largest fills it; the Stable alone asks one larger, where it stands at its file's size in the middle of its
// box (the lead's cap: a picture is never drawn larger than its file); the ledger counts the 18 in its group.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ITEMS, ROOT, webpSize } from '../../../pipeline/art/items.mjs';
import { ASKED, HOLD_FIELD } from '../../../src/app/doorways/picture-memory.mjs';

/** The time limit of every test of this file: a limit of the machine's time, not an expect of the game. */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The most bytes read of the planning's index from the commit: a limit of the machine's memory. */
const INDEX_MAX_BYTES = 64 * 1024 * 1024;
/** Half a pixel: what rounding a size to whole pixels can move it by. A limit of the sum, not of the game. */
const ROUND_PX = 0.5;
/** The bytes of a loaded pixel (red, green, blue, alpha), as the ledger counts one. */
const PIXEL_BYTES = 4;
const MEGABYTE = 1_000_000;
/** The screens whose square before "Your mount gains ..." is the cue: they stand over a ride. */
const CUE_SCREENS = ['evolution', 'evolve_fuse_choice', 'fusion'];
/** The screens that ask the same pictures in a larger box and are no cue: a new one is the lead's to rule. */
const ELSEWHERE = ['stable'];
const ADDRESS = /^art\/cache\/(mutation_[a-z0-9_]+?)(_\d+)?\.webp$/;

type Row = { id: string; kind: string; original: string; from: string; sha256: string; box: number[] | null; join: number | null; status: string; size?: [number, number] };
type Sheet = { file: string; width: number; height: number; bytes: number; hold?: string };
type Piece = { id: string; kind: string; path: string; box: number[] | null; size: [number, number]; status: string };
type Ask = { id: string; screen: string; file: string; shape: string; width: number; height: number };
type Size = { width: number; height: number };

const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, maxBuffer: INDEX_MAX_BYTES }).toString();
const recipe = JSON.parse(readFileSync(join(ROOT, ITEMS.recipe), 'utf8')) as { index: { path: string }; items: Row[] };
const pack = JSON.parse(readFileSync(join(ROOT, ITEMS.out, ITEMS.json), 'utf8')) as { sheets: Sheet[] };
const rules = JSON.parse(readFileSync(join(ROOT, 'src/data/ui/rules.json'), 'utf8')) as { shapes: Record<string, { px_per_pt: number }> };
const tables = JSON.parse(readFileSync(join(ROOT, 'src/data/tables.json'), 'utf8')) as { tables: { mutations: { order: string[]; rows: Record<string, { stages: { stage: number; id: string }[] }> } } };

/** The 18 stages by the data: its id, its line, its number. */
const STAGES = tables.tables.mutations.order.flatMap((line) => tables.tables.mutations.rows[line].stages.map((s) => ({ id: s.id, line, stage: s.stage })));
const IDS = STAGES.map((s) => s.id).sort();

/** The planning's index: from the tree where it is written out, else from the commit (as the items' test reads it). */
const index = (() => {
  const at = join(ROOT, recipe.index.path);
  const bytes = existsSync(at) ? readFileSync(at) : execFileSync('git', ['show', `HEAD:${recipe.index.path}`], { cwd: ROOT, maxBuffer: INDEX_MAX_BYTES });
  return JSON.parse(bytes.toString('utf8')) as { pieces: Piece[] };
})();
const pieceOf = (id: string) => index.pieces.find((p) => p.id === id);
const rowOf = (id: string) => recipe.items.find((i) => i.id === id);
const sheetOf = (id: string) => pack.sheets.find((s) => s.file === `${id}.webp`);

/** Every ask of a stage's picture in the carried layouts, its box in the pixels of its window. */
const ASKS: Ask[] = (() => {
  const out: Ask[] = [];
  const dir = join(ROOT, 'src/ui/layouts');
  const walk = (v: unknown, screen: string, file: string, shape: string): void => {
    if (Array.isArray(v)) { for (const x of v) walk(x, screen, file, shape); return; }
    if (v === null || typeof v !== 'object') return;
    const o = v as Record<string, unknown>;
    const m = typeof o.picture === 'string' ? ADDRESS.exec(o.picture) : null;
    if (m !== null && Array.isArray(o.box)) {
      const px = rules.shapes[shape].px_per_pt;
      out.push({ id: m[1], screen, file, shape, width: (o.box[2] as number) * px, height: (o.box[3] as number) * px });
    }
    for (const x of Object.values(o)) walk(x, screen, file, shape);
  };
  for (const screen of readdirSync(dir)) {
    if (!statSync(join(dir, screen)).isDirectory()) continue;
    for (const f of readdirSync(join(dir, screen))) {
      if (!f.endsWith('.json')) continue;
      const text = readFileSync(join(dir, screen, f), 'utf8');
      if (!text.includes('art/cache/mutation_')) continue;
      const json = JSON.parse(text) as { shape: string };
      walk(json, screen, `${screen}/${f}`, json.shape);
    }
  }
  return out;
})();
const CUE = ASKS.filter((a) => CUE_SCREENS.includes(a.screen));
const SHAPES = Object.keys(rules.shapes).sort();

/** A picture whole in a box with its shape kept (research/round7/compose/SCHEMA.md l.95, `contain`), with no cap. */
const whole = (file: Size, box: Size): Size => { const k = Math.min(box.width / file.width, box.height / file.height); return { width: file.width * k, height: file.height * k }; };
/** The largest a picture of this size is drawn by the asks: any stage can stand in any cue's square. */
const largest = (file: Size, asks: Ask[]): Size => asks.map((a) => whole(file, a)).reduce((a, b) => (b.width * b.height > a.width * a.height ? b : a), { width: 0, height: 0 });
/** The size a source is cut at for the cue: whole in the largest square, never up, in whole pixels. */
const cutOf = (source: Size): [number, number] => {
  const need = largest(source, CUE);
  const k = Math.min(1, need.width / source.width);
  return [Math.round(source.width * k), Math.round(source.height * k)];
};

describe('the mount cue: what the layouts ask (stands today)', () => {
  it('is asked in the four windows by the cue\'s three screens, and beside them by the Stable alone', () => {
    expect(ASKS.length).toBeGreaterThan(0);
    expect([...new Set(ASKS.map((a) => a.screen))].sort()).toEqual([...CUE_SCREENS, ...ELSEWHERE].sort());
    expect(SHAPES).toHaveLength(4);
    for (const shape of SHAPES) expect(CUE.some((a) => a.shape === shape), shape).toBe(true);
    // every picture a layout names is a stage of the data
    expect([...new Set(ASKS.map((a) => a.id))].filter((id) => !IDS.includes(id))).toEqual([]);
  });

  it('is the data\'s 18 stages, three a line of six, each a piece of the planning\'s index: one picture a file', () => {
    expect(IDS).toHaveLength(new Set(IDS).size);
    expect(IDS.length).toBe(tables.tables.mutations.order.length * 3);
    for (const id of IDS) {
      const of = index.pieces.filter((p) => p.id === id);
      expect(of, id).toHaveLength(1);
      expect(of[0].box, id).toBeNull();
    }
    expect(index.pieces.filter((p) => p.id.startsWith('mutation_')).map((p) => p.id).sort()).toEqual(IDS);
  });
});

describe('the mount cue: the recipe rows of the 18 stages', () => {
  it('names the 18 by the data\'s own ids, once each, of the index\'s kind and status', () => {
    const rows = recipe.items.filter((i) => i.id.startsWith('mutation_'));
    expect(rows.map((r) => r.id).sort()).toEqual(IDS);
    for (const r of rows) {
      const p = pieceOf(r.id)!;
      expect({ kind: r.kind, status: r.status, box: r.box, join: r.join }, r.id).toEqual({ kind: p.kind, status: p.status, box: null, join: null });
    }
  });

  it('cuts each from its approved copy, the same blob as the index\'s piece, held untouched under original/', () => {
    const missing = IDS.filter((id) => rowOf(id) === undefined);
    expect(missing).toEqual([]);
    const tree = (folder: string) => new Map(git('ls-tree', '-r', '-z', 'HEAD', '--', folder).split('\0').filter((l) => l !== '').map((l) => { const [head, path] = l.split('\t'); return [path, head.split(' ')[2]] as [string, string]; }));
    const approved = tree('references/approved');
    const drafts = new Map([...new Set(IDS.map((id) => { const p = pieceOf(id)!.path; return p.slice(0, p.lastIndexOf('/')); }))].flatMap((folder) => [...tree(folder)]));
    for (const s of STAGES) {
      const r = rowOf(s.id)!;
      const p = pieceOf(s.id)!;
      const line = s.line[0].toUpperCase() + s.line.slice(1);
      expect(r.from, s.id).toMatch(new RegExp(`^references/approved/Dusk Knight - Approved - MU\\d+-\\d+ - Mutation on the horse ${line} step ${s.stage} - ${p.size[0]}x${p.size[1]}\\.png$`));
      expect(approved.get(r.from), `${s.id}: the approved copy is the index's piece`).toBe(drafts.get(p.path));
      expect(r.original, s.id).toBe(`original/${r.from.slice(r.from.lastIndexOf('/') + 1)}`);
      expect(git('hash-object', '--', join(ITEMS.part, r.original)).trim(), `${s.id}: the copy under original/`).toBe(approved.get(r.from));
    }
  });

  it('names each row\'s size: the source whole in the cue\'s largest square, its shape kept, never up', () => {
    const missing = IDS.filter((id) => rowOf(id)?.size === undefined);
    expect(missing).toEqual([]);
    for (const id of IDS) {
      const p = pieceOf(id)!;
      expect(rowOf(id)!.size, id).toEqual(cutOf({ width: p.size[0], height: p.size[1] }));
    }
  });
});

describe('the mount cue: the files of public/assets/items/', () => {
  it('are one file a stage, of its row\'s size, with the word by which a picture is held only while something can show it', () => {
    const missing = IDS.filter((id) => sheetOf(id) === undefined || !existsSync(join(ROOT, ITEMS.out, `${id}.webp`)));
    expect(missing).toEqual([]);
    for (const id of IDS) {
      const s = sheetOf(id)!;
      expect(webpSize(readFileSync(join(ROOT, ITEMS.out, s.file)), s.file), `${id}: the file's own header`).toEqual(rowOf(id)!.size);
      expect([s.width, s.height], id).toEqual(rowOf(id)!.size);
      expect((s as Record<string, unknown>)[HOLD_FIELD], id).toBe(ASKED);
    }
  });

  it('are asked no larger than the file by the cue on any of the four windows, and fill the square of the largest', () => {
    const missing = IDS.filter((id) => sheetOf(id) === undefined);
    expect(missing).toEqual([]);
    const over: string[] = [];
    const under: string[] = [];
    for (const id of IDS) {
      const file = sheetOf(id)!;
      const by = SHAPES.map((shape) => largest(file, CUE.filter((a) => a.shape === shape)));
      SHAPES.forEach((shape, n) => { if (by[n].width > file.width + ROUND_PX || by[n].height > file.height + ROUND_PX) over.push(`${id} on ${shape}: asked ${by[n].width.toFixed(1)}x${by[n].height.toFixed(1)} of a file of ${file.width}x${file.height}`); });
      const most = by.reduce((a, b) => (b.width > a.width ? b : a));
      if (most.width < file.width - ROUND_PX) under.push(`${id}: a file of ${file.width} px is drawn ${most.width.toFixed(1)} px at most: pixels no window shows`);
    }
    expect(over).toEqual([]);
    expect(under).toEqual([]);
  });

  it('are asked larger than the file by the Stable alone: there a stage stands at its file\'s size in the middle of its box', () => {
    const missing = IDS.filter((id) => sheetOf(id) === undefined);
    expect(missing).toEqual([]);
    const larger = ASKS.filter((a) => { const f = sheetOf(a.id)!; return Math.min(a.width / f.width, a.height / f.height) > 1 + ROUND_PX / Math.min(f.width, f.height); });
    expect([...new Set(larger.map((a) => a.screen))].sort()).toEqual(ELSEWHERE);
  });
});

describe('the mount cue: the ledger of picture memory', () => {
  const ledger = readFileSync(join(ROOT, 'pipeline/PICTURE-MEMORY.tsv'), 'utf8').split('\n').map((l) => l.split('\t'));

  it('counts each of the 18 as a row of the group `asked`: its size, its loaded bytes, its file\'s bytes', () => {
    const rows = new Map(ledger.filter((c) => c[0] === ASKED).map((c) => [c[1], c] as [string, string[]]));
    const missing = IDS.filter((id) => !rows.has(`assets/${ITEMS.folder}/${id}.webp`) || sheetOf(id) === undefined);
    expect(missing).toEqual([]);
    for (const id of IDS) {
      const s = sheetOf(id)!;
      const [, , width, height, loaded, kept] = rows.get(`assets/${ITEMS.folder}/${id}.webp`)!;
      expect([Number(width), Number(height), Number(loaded), Number(kept)], id).toEqual([s.width, s.height, s.width * s.height * PIXEL_BYTES, statSync(join(ROOT, ITEMS.out, s.file)).size]);
    }
  });

  it('counts the group whole in its sum: every file of the items\' pack, the 18 among them', () => {
    const sum = ledger.find((c) => c[0] === '# sum' && c[1] === ASKED);
    expect(sum, 'the ledger\'s line of the group').toBeDefined();
    const stages = pack.sheets.filter((s) => IDS.includes(s.file.replace(/\.webp$/, '')));
    expect(stages).toHaveLength(IDS.length);
    expect(sum![2]).toBe(`${pack.sheets.length} files`);
    expect(sum![3]).toBe(`${(pack.sheets.reduce((n, s) => n + s.width * s.height * PIXEL_BYTES, 0) / MEGABYTE).toFixed(1)} MB`);
  });
});
