// npm run marks (tools/marks.mjs, tools/lib/c2pa.mjs): what a generated picture's own file says of its making,
// beside its row of ASSETS.md (the lead's order of Dec 3, 2026, 1:15 AM MT; Partner's ruling of 1:11 AM MT).
// Every file here is built in the test, byte by byte: a PNG with a content credentials block as the picture
// tool writes it (one chunk caBX, JUMBF boxes, CBOR inside), with made-up names for the models and makers.
// No picture of the repo is opened and none is written.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BLOCK_CHUNK, cborItem, jumbfBoxes, markOf, pngChunks, readBlock } from '../../tools/lib/c2pa.mjs';
import { cells, check, coded, MARKS, norm, recipeFor, refusedOf, refusedWord, rightsOf, rowsOf, saysWhy, secondOf, tableOf, termsOf, tracesOf } from '../../tools/marks.mjs';

const ROOT = join(import.meta.dirname, '..', '..');
const enc = new TextEncoder();
const cat = (...parts: (Uint8Array | number[])[]) => Uint8Array.from(parts.flatMap((p) => [...p]));
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];

// ---- CBOR, as much as a block needs: words, lists, maps.
const head = (major: number, n: number) => (n < 24 ? [(major << 5) | n] : n < 256 ? [(major << 5) | 24, n] : [(major << 5) | 25, n >> 8, n & 255]);
function cbor(x: unknown): Uint8Array {
  if (typeof x === 'string') { const b = enc.encode(x); return cat(head(3, b.length), b); }
  if (Array.isArray(x)) return cat(head(4, x.length), ...x.map(cbor));
  const entries = Object.entries(x as Record<string, unknown>);
  return cat(head(5, entries.length), ...entries.flatMap(([k, v]) => [cbor(k), cbor(v)]));
}

// ---- JUMBF: a box, and a superbox with its description box and its label.
const box = (type: string, data: Uint8Array) => cat(u32(8 + data.length), enc.encode(type), data);
const superbox = (label: string, ...inside: Uint8Array[]) => box('jumb', cat(box('jumd', cat(new Array(16).fill(0), [3], enc.encode(label), [0])), ...inside));

// ---- PNG: the sign and three or two chunks. The reader checks no sum, so the sums here are four zeros.
const chunk = (type: string, data: Uint8Array) => cat(u32(data.length), enc.encode(type), data, [0, 0, 0, 0]);
const SIGN = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const png = (block: Uint8Array | null) => cat(SIGN, chunk('IHDR', new Uint8Array(13)), ...(block ? [chunk(BLOCK_CHUNK, block)] : []), chunk('IEND', new Uint8Array(0)));

const WHEN = '2026-12-03T08:02:06.984699185Z';
const SOURCE = 'http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia';
/** A block as the picture tool writes it: the model as the version of the agent of the action `c2pa.created`. */
function blockOf(model: string, service = 'Good Media Service API') {
  const actions = { actions: [{ action: 'c2pa.created', when: WHEN, softwareAgent: { name: 'API', version: model }, digitalSourceType: SOURCE }, { action: 'c2pa.converted', when: WHEN }] };
  const claim = { instanceID: 'xmp:iid:0', claim_generator_info: { name: service } };
  return superbox('c2pa', superbox('urn:c2pa:0', superbox('c2pa.assertions', superbox('c2pa.actions.v2', box('cbor', cbor(actions)))), superbox('c2pa.claim.v2', box('cbor', cbor(claim)))));
}

describe('the content credentials block of a PNG file', () => {
  it('walks the chunks of a PNG and refuses a file that is none or that ends in a chunk', () => {
    expect(pngChunks(png(null)).map((c) => c.type)).toEqual(['IHDR', 'IEND']);
    expect(pngChunks(png(blockOf('model-a-1'))).map((c) => c.type)).toEqual(['IHDR', BLOCK_CHUNK, 'IEND']);
    expect(() => pngChunks(enc.encode('not a picture'))).toThrow('not a PNG file');
    expect(() => pngChunks(png(null).subarray(0, 30))).toThrow('runs past');
  });

  it('reads CBOR: counts, words, bytes, lists, maps, a tag, open lengths', () => {
    expect(cborItem(Uint8Array.from([0x18, 0x64])).value).toBe(100);
    expect(cborItem(Uint8Array.from([0x20])).value).toBe(-1);
    expect(cborItem(cbor({ a: ['b', { c: 'd' }] })).value).toEqual({ a: ['b', { c: 'd' }] });
    expect(cborItem(Uint8Array.from([0xc0, 0x61, 0x78])).value).toBe('x');
    expect(cborItem(Uint8Array.from([0x9f, 0x61, 0x78, 0x61, 0x79, 0xff])).value).toEqual(['x', 'y']);
    expect([...cborItem(Uint8Array.from([0x42, 1, 2])).value]).toEqual([1, 2]);
    expect(cborItem(Uint8Array.from([0xf5])).value).toBe(true);
    expect(() => cborItem(Uint8Array.from([0x63, 0x61]))).toThrow('ends in the middle');
  });

  it('walks the boxes and gives a superbox its label', () => {
    const boxes = jumbfBoxes(blockOf('model-a-1'));
    expect(boxes.map((b) => [b.type, b.label])).toEqual([['jumb', 'c2pa']]);
    expect(boxes[0].boxes.filter((b: { type: string }) => b.type === 'jumb').map((b: { label: string }) => b.label)).toEqual(['urn:c2pa:0']);
    expect(() => jumbfBoxes(blockOf('model-a-1').subarray(0, 40))).toThrow('runs past');
  });

  it('gives the model, the agent, the service, the second and the source type a block names', () => {
    expect(readBlock(blockOf('model-a-1'))).toEqual({ model: 'model-a-1', agent: 'API', service: 'Good Media Service API', when: WHEN, sourceType: SOURCE, words: ['model-a-1', 'API', 'Good Media Service API'] });
    // An agent given as one word is the model; a block with no action that made the picture names none.
    const plain = superbox('c2pa', superbox('c2pa.actions', box('cbor', cbor({ actions: [{ action: 'c2pa.created', softwareAgent: 'Model B' }] }))));
    expect(readBlock(plain).model).toBe('Model B');
    expect(readBlock(superbox('c2pa', superbox('c2pa.actions', box('cbor', cbor({ actions: [] }))))).model).toBeNull();
  });

  it('tells a file with no block from a file it cannot read and from a block it cannot read', () => {
    expect(markOf(png(null))).toEqual({ block: false, bytes: 0, fault: null, made: null });
    expect(markOf(enc.encode('JFIF, not a PNG')).block).toBeNull();
    expect(markOf(enc.encode('JFIF, not a PNG')).fault).toBe('not a PNG file');
    const broken = markOf(png(blockOf('model-a-1').subarray(0, 60)));
    expect(broken.block).toBe(true);
    expect(broken.made).toBeNull();
    expect(broken.fault).toContain('runs past');
    const whole = markOf(png(blockOf('model-a-1')));
    expect(whole.block).toBe(true);
    expect(whole.bytes).toBe(blockOf('model-a-1').length);
    expect(whole.made?.model).toBe('model-a-1');
  });
});

// ---- A ledger as ASSETS.md is laid: the rule's line, the terms table, the table Pictures.
const ORIGINAL = 'assets-src/part-one/original';
const WORKING = 'references/working';
const HEADER = '| File | Sources passed in | Prompt | Tool and model | Date (MT) | Terms | Account and plan | Kept by |\n|---|---|---|---|---|---|---|---|';
const row = (file: string, model: string, more = 'kept') => `| \`${file}\` (the tool's file, untouched) and the keys cut from it: \`assets-src/part-one/keys/\` | \`EN1\` | the recipe | ${model} | Dec 3, 2026 | row 2 | UNKNOWN | ${more} |`;
const ledgerOf = (rows: string[], rule = true) => [
  '# Assets ledger',
  '',
  rule ? '- The model is named: every take names its model in the call; no take is made with `badmodel_5` until Brandon says.' : '- The model is named.',
  '',
  `## ${MARKS.terms}`,
  '',
  '| Tool | Model (the tool\'s name for it) | Maker | Terms read at |',
  '|---|---|---|---|',
  '| `generate_image` | `model_a_1`, `model_a_2` (the default is one of these) | GoodMaker | a page |',
  '| `generate_image` | `model_c` | ThirdMaker | a page |',
  '| `generate_image` | `badmodel_5` (the help page calls it "Badmodel 5 Pro") | BadMaker (BadPlus Pte. Ltd.) | a page |',
  '',
  'Which terms bind a picture: words that are no table.',
  '',
  '## Sounds',
  '',
  'none',
  '',
  `## ${MARKS.pictures}`,
  '',
  HEADER,
  ...rows,
  '',
].join('\n');

const sourceOf = (files: Record<string, Uint8Array | string>) => ({
  paths: Object.keys(files),
  read: (path: string) => { const f = files[path]; if (f === undefined) throw new Error(`the test's source has no ${path}`); return typeof f === 'string' ? enc.encode(f) : f; },
});

describe('the ledger\'s tables and rules', () => {
  const ledger = ledgerOf([row(`${ORIGINAL}/a.png`, '`generate_image`, `model_a_1`, `background: transparent`'), row(`${ORIGINAL}/b.png`, 'none', '`dropped` Dec 3, 2026')]);

  it('evens out the signs of a model\'s name', () => {
    expect(norm('Model-A.1')).toBe(norm('model_a_1'));
    expect(norm('model-a-1')).not.toBe(norm('model-a-2'));
  });

  it('splits a table line at its borders, never inside code marks', () => {
    expect(cells('| a | `b | c` | d |')).toEqual(['a', '`b | c`', 'd']);
    expect(cells('no table line')).toBeNull();
    expect(coded('`x`, the default (`y` not set)')).toEqual(['x', 'y']);
  });

  it('finds the table under a heading, with each row\'s line', () => {
    const t = tableOf(ledger, MARKS.pictures);
    expect(t?.header[0]).toBe('File');
    expect(t?.rows.length).toBe(2);
    expect(ledger.split('\n')[(t?.rows[0].line ?? 0) - 1]).toContain('a.png');
    expect(tableOf(ledger, 'No such heading')).toBeNull();
    expect(tableOf(ledger, 'Sounds')).toBeNull();
  });

  it('reads the models and their makers, the refused model, its maker and how its block is told', () => {
    expect(termsOf(ledger)).toEqual([{ model: 'model_a_1', maker: 'GoodMaker' }, { model: 'model_a_2', maker: 'GoodMaker' }, { model: 'model_c', maker: 'ThirdMaker' }, { model: 'badmodel_5', maker: 'BadMaker (BadPlus Pte. Ltd.)' }]);
    const refused = refusedOf(ledger);
    expect(refused?.model).toBe('badmodel_5');
    expect(refused?.maker).toBe('BadMaker (BadPlus Pte. Ltd.)');
    expect(refused?.names.sort()).toEqual(['badmaker', 'badmodel', 'badplus']);
    expect(ledger.split('\n')[(refused?.line ?? 0) - 1]).toContain('no take is made with');
    expect(refusedOf(ledgerOf([], false))).toBeNull();
    const made = (model: string, service = 's') => ({ model, agent: 'API', service, when: null, sourceType: null, words: [model, 'API', service] });
    expect(refusedWord(made('badmodel-5'), refused)).toContain('badmodel_5');
    expect(refusedWord(made('badmodel-5-pro'), refused)).toContain('badmodel_5');
    expect(refusedWord(made('some-model', 'BadPlus Image API'), refused)).toContain('BadPlus Image API');
    expect(refusedWord(made('model-a-1', 'Good Media Service API'), refused)).toBeNull();
  });

  it('reads the rows: the pictures under the kept folders alone, the model cell, a row that drops', () => {
    const rows = rowsOf(ledger);
    expect(rows?.map((r) => r.files)).toEqual([[`${ORIGINAL}/a.png`], [`${ORIGINAL}/b.png`]]);
    expect(rows?.[0].model).toContain('`model_a_1`');
    expect(rows?.map((r) => r.dropped)).toEqual([false, true]);
    expect(rowsOf('# no tables')).toBeNull();
    // A painter's row that begins with the word, with no code marks, drops its pictures too; the word deeper in a cell does not.
    const plain = rowsOf(ledgerOf([`| dropped: the sheets whose keys were taken again, \`${ORIGINAL}/a.png\` | as their rows | as their rows | GENERATED | Dec 3, 2026 | as their rows | UNKNOWN | a keeper |`, row(`${ORIGINAL}/b.png`, 'a take that was never dropped')]));
    expect(plain?.map((r) => [r.files, r.dropped])).toEqual([[[`${ORIGINAL}/a.png`], true], [[`${ORIGINAL}/b.png`], false]]);
  });

  it('finds a picture\'s recipe: the part\'s for an original, the one whose name begins the picture\'s for a reference', () => {
    const paths = ['assets-src/part-one/RECIPE.md', `${WORKING}/Floor one - RECIPE.md`, `${WORKING}/Floor one calm - RECIPE.md`];
    expect(recipeFor(`${ORIGINAL}/not-kept/a.png`, paths)).toBe('assets-src/part-one/RECIPE.md');
    expect(recipeFor('assets-src/part-two/original/a.png', paths)).toBeNull();
    expect(recipeFor(`${WORKING}/Floor one calm - take 2.png`, paths)).toBe(`${WORKING}/Floor one calm - RECIPE.md`);
    expect(recipeFor(`${WORKING}/Wall - take 1.png`, paths)).toBeNull();
  });

  it('gives the second of making as the block says it and by the Mountain clock', () => {
    const s = secondOf(WHEN) ?? '';
    expect(s.startsWith('2026-12-03T08:02:06Z (')).toBe(true);
    expect(s).toMatch(/Dec 3, 2026, 1:02:06\sAM MT\)$/);
    expect(secondOf('some day')).toBe('some day');
    expect(secondOf(null)).toBeNull();
  });

  it('finds in the repo\'s own ASSETS.md all it reads: the table Pictures, the terms\' models, the refused model and its maker', () => {
    const real = readFileSync(join(ROOT, MARKS.ledger), 'utf8');
    expect(rowsOf(real)).not.toBeNull();
    expect(termsOf(real).length).toBeGreaterThan(0);
    const refused = refusedOf(real);
    expect(refused).not.toBeNull();
    expect(refused?.maker).not.toBeNull();
    expect(termsOf(real).some((t) => t.model === refused?.model)).toBe(true);
  });
});

describe('the check of every picture against its row', () => {
  const good = png(blockOf('model-a-1'));
  const named = '`generate_image`, `model_a_1`, `background: transparent`';

  it('passes a kept original whose row names the model its file says, and a take not kept with no row', () => {
    const r = check(sourceOf({ 'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.png`, named)]), [`${ORIGINAL}/a.png`]: good, [`${ORIGINAL}/not-kept/b.png`]: png(blockOf('model-a-2')), [`${ORIGINAL}/prompts.json`]: '{}' }));
    expect(r.faults).toEqual([]);
    expect(r.lines.length).toBe(2);
    expect(r.lines[0]).toContain('model model-a-1; service Good Media Service API; made 2026-12-03T08:02:06Z');
    expect(r.lines[0]).toContain('the row names it (`model_a_1`)');
    expect(r.lines[1]).toContain('no row of ASSETS.md (a take not kept)');
    expect(r.pictures.map((p) => [p.path, p.block, p.row !== null])).toEqual([[`${ORIGINAL}/a.png`, true, true], [`${ORIGINAL}/not-kept/b.png`, true, false]]);
  });

  it('fails a file whose block is the refused maker\'s, kept or not, by its model or by a name it gives', () => {
    const r = check(sourceOf({
      'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.png`, '`generate_image`, `badmodel_5`')]),
      [`${ORIGINAL}/a.png`]: png(blockOf('badmodel-5')),
      [`${ORIGINAL}/not-kept/b.png`]: png(blockOf('v9', 'BadMaker Image Service')),
    }));
    expect(r.faults.length).toBe(2);
    expect(r.faults[0]).toContain(`${ORIGINAL}/a.png: made by the refused maker (BadMaker (BadPlus Pte. Ltd.)): its model badmodel-5 is \`badmodel_5\``);
    expect(r.faults[1]).toContain(`${ORIGINAL}/not-kept/b.png: made by the refused maker`);
    expect(r.faults[1]).toContain('it names "BadMaker Image Service"');
  });

  it('fails a file whose row names another model, or none; a row more exact than the file agrees as far as the file says', () => {
    const other = check(sourceOf({ 'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.png`, '`generate_image`, `model_c`')]), [`${ORIGINAL}/a.png`]: good }));
    expect(other.faults).toEqual([expect.stringContaining('the file says model-a-1, its row (ASSETS.md l.') as unknown as string]);
    expect(other.faults[0]).toContain('names `model_c`');
    const none = check(sourceOf({ 'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.png`, '`generate_image`, the default model (`model` not set)')]), [`${ORIGINAL}/a.png`]: good }));
    expect(none.faults.length).toBe(1);
    expect(none.faults[0]).toContain('names no model: write `model-a-1` in its cell Tool and model');
    const wider = check(sourceOf({ 'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.png`, '`generate_image`, `model_a_1`')]), [`${ORIGINAL}/a.png`]: png(blockOf('model-a')) }));
    expect(wider.faults).toEqual([]);
    expect(wider.lines[0]).toContain('the row names `model_a_1`, which the file bears out as far as it says');
    // The file's own word in the row is the model named, though the terms table does not hold it.
    expect(check(sourceOf({ 'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.png`, '`generate_image`, `model-a`')]), [`${ORIGINAL}/a.png`]: png(blockOf('model-a')) })).faults).toEqual([]);
  });

  it('fails a kept original with no block and no line that says why, and passes it when its row or its recipe says so', () => {
    const bare = png(null);
    const silent = check(sourceOf({ 'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.png`, '`generate_image`, `model_c`')]), [`${ORIGINAL}/a.png`]: bare, 'assets-src/part-one/RECIPE.md': '# Recipe\n\n- `a.png`: the kept take.\n- another file carries no content credentials.\n' }));
    expect(silent.faults.length).toBe(1);
    expect(silent.faults[0]).toContain(`${ORIGINAL}/a.png: a kept original with no block and no line that says why`);
    expect(silent.faults[0]).toContain('assets-src/part-one/RECIPE.md');
    const inRow = check(sourceOf({ 'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.png`, '`generate_image`, `model_c`; the file carries no content credentials (the maker writes none: UNKNOWN)')]), [`${ORIGINAL}/a.png`]: bare }));
    expect(inRow.faults).toEqual([]);
    expect(inRow.lines[0]).toContain('none (no chunk caBX)');
    expect(inRow.lines[0]).toContain('the row says so');
    const file = `${WORKING}/Floor one - take 2.png`;
    const inRecipe = check(sourceOf({ 'ASSETS.md': ledgerOf([row(file, '`generate_image`, `model_c`')]), [file]: bare, [`${WORKING}/Floor one - RECIPE.md`]: '- `Floor one - take 2.png`: no content credentials in the file as the tool gave it; why is UNKNOWN.\n' }));
    expect(inRecipe.faults).toEqual([]);
    expect(inRecipe.lines[0]).toContain(`${WORKING}/Floor one - RECIPE.md says so`);
    // A take not kept with no block is printed and not failed.
    expect(check(sourceOf({ 'ASSETS.md': ledgerOf([]), [`${ORIGINAL}/not-kept/b.png`]: bare })).faults).toEqual([]);
  });

  it('fails what it could not ask: a file that is no PNG, a block it cannot read, a file a row names that is not there', () => {
    const r = check(sourceOf({
      'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.png`, named), row(`${ORIGINAL}/c.png`, named), row(`${ORIGINAL}/d.jpg`, named), row(`${ORIGINAL}/e.png`, named, '`dropped` Dec 3, 2026: redrawn')]),
      [`${ORIGINAL}/a.png`]: png(blockOf('model-a-1').subarray(0, 60)),
      [`${ORIGINAL}/d.jpg`]: enc.encode('JFIF'),
    }));
    expect(r.faults.length).toBe(3);
    expect(r.faults.some((f) => f.startsWith(`${ORIGINAL}/a.png: its block cannot be read`))).toBe(true);
    expect(r.faults.some((f) => f.startsWith(`${ORIGINAL}/c.png: the row at ASSETS.md l.`) && f.endsWith('it is not in the tree'))).toBe(true);
    expect(r.faults.some((f) => f.startsWith(`${ORIGINAL}/d.jpg: the file cannot be read for a block (not a PNG file)`))).toBe(true);
    expect(r.lines.some((l) => l.startsWith(`${ORIGINAL}/e.png: not in the tree`) && l.endsWith('(dropped)'))).toBe(true);
  });

  it('fails with no ledger, with no table Pictures, and with no refused model; takes the rules of a newer ledger where the source\'s names none', () => {
    expect(check(sourceOf({ [`${ORIGINAL}/a.png`]: good })).faults).toEqual(['there is no ASSETS.md']);
    expect(check(sourceOf({ 'ASSETS.md': '# Assets\n' })).faults.length).toBe(1);
    const old = { 'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.png`, named)], false), [`${ORIGINAL}/a.png`]: good };
    const alone = check(sourceOf(old));
    expect(alone.faults).toEqual([expect.stringContaining('names no refused model') as unknown as string]);
    const lent = check(sourceOf(old), ledgerOf([]));
    expect(lent.faults).toEqual([]);
    expect(lent.lent).toBe(true);
    expect(lent.refused?.model).toBe('badmodel_5');
    expect(check(sourceOf({ ...old, 'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.png`, named)]) }), ledgerOf([])).lent).toBe(false);
  });

  it('reads pictures and writes none: the tool\'s one write is its record under out/work/', () => {
    const code = readFileSync(join(ROOT, 'tools/marks.mjs'), 'utf8');
    const writes = code.split('\n').filter((l) => /\b(writeFileSync|appendFileSync|renameSync|copyFileSync|rmSync|unlinkSync)\(/.test(l));
    expect(writes.length).toBe(1);
    expect(writes[0]).toContain('MARKS.record');
    expect(MARKS.record.startsWith('out/work/')).toBe(true);
    expect(/\b(writeFile|appendFile|rename|copyFile|rm|unlink)/.test(readFileSync(join(ROOT, 'tools/lib/c2pa.mjs'), 'utf8'))).toBe(false);
  });
});

// ---- Rule 3 (Partner, Dec 3, 2026, 1:16 AM MT): each shipped file is traced to its marked original by the
// packer's pack.json (pipeline/art/PACK.md). The packs here are made up, in the shape that file gives.
describe('what ships, traced to its marked originals', () => {
  const good = png(blockOf('model-a-1'));
  const named = '`generate_image`, `model_a_1`';
  const sha = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
  const PACK = `${MARKS.shipped}/la1`;
  const sheet = (file: string) => ({ file, width: 4, height: 4, bytes: 1, sha256: 'x' });
  const frame = (at: number, from?: string[]) => ({ sheet: at, x: 0, y: 0, w: 1, h: 1, ...(from ? { from } : {}) });
  const A = `${ORIGINAL}/a.png`;
  const B = `${ORIGINAL}/b.png`;
  /** A tree with one pack of two sheets: the first from two originals, the second made by code. */
  const tree = (over: Record<string, Uint8Array | string> = {}, pack: Record<string, unknown> = {}) => sourceOf({
    'ASSETS.md': ledgerOf([row(A, named), row(B, named)]),
    [A]: good,
    [B]: good,
    'assets-src/part-one/part.json': JSON.stringify({ part: 'part-one', pack: 'la1' }),
    'assets-src/drawn/part.json': JSON.stringify({ part: 'drawn', pack: 'la1', made: MARKS.madeByCode }),
    [`${PACK}/la1-0.webp`]: 'sheet',
    [`${PACK}/la1-1.webp`]: 'sheet',
    [`${PACK}/${MARKS.pack}`]: JSON.stringify({
      pack: 'la1', sheets: [sheet('la1-0.webp'), sheet('la1-1.webp')],
      frames: { 'part-one/idle': frame(0, [A]), 'part-one/walk_0': frame(0, [A, B]), 'drawn/floor': frame(1) },
      sources: { 'assets-src/part-one/part.json': 'h', 'assets-src/drawn/part.json': 'h' },
      originals: { [A]: sha(good), [B]: sha(good) },
      ...pack,
    }),
    ...over,
  });

  it('passes a sheet whose frames name originals that are there, unchanged, with a block and a row, and a sheet made by code', () => {
    const r = check(tree());
    expect(r.faults).toEqual([]);
    expect(r.shipped.map((f) => [f.file, f.sheet, f.frames, f.originals, f.code])).toEqual([[`${PACK}/la1-0.webp`, 0, 2, [A, B], []], [`${PACK}/la1-1.webp`, 1, 1, [], ['drawn']]]);
    const line = r.lines.find((l) => l.startsWith(`${PACK}/la1-0.webp: ships`));
    expect(line).toContain(`from ${A} (sha256 as the row holds, block, row l.`);
    expect(r.lines.find((l) => l.startsWith(`${PACK}/la1-1.webp: ships`))).toContain('made by code: drawn');
    // The row itself is not asked for a row.
    expect(r.lines.some((l) => l.startsWith(`${PACK}/${MARKS.pack}`))).toBe(false);
  });

  it('fails a shipped file no pack.json names, in a pack or beside one', () => {
    const r = check(tree({ [`${PACK}/stray.png`]: 'x', [`${MARKS.shipped}/loose/icon.png`]: 'x' }));
    expect(r.faults).toEqual([`${MARKS.shipped}/la1/stray.png: ${PACK}/${MARKS.pack} does not name it`, `${MARKS.shipped}/loose/icon.png: a file that ships with no ${MARKS.pack} in its folder: nothing traces it to an original`]);
    expect(tracesOf(tree({ [`${PACK}/${MARKS.pack}`]: 'not json' })).faults.length).toBe(3);
    expect(tracesOf(tree({ [`${PACK}/${MARKS.pack}`]: '{}' })).faults[0]).toContain('holds no `sheets` list');
  });

  it('fails a frame that names no original where no manifest says made by code, and a sheet no frame lies on', () => {
    const bare = check(tree({ 'assets-src/drawn/part.json': JSON.stringify({ part: 'drawn', pack: 'la1' }) }));
    expect(bare.faults).toEqual([expect.stringContaining(`${PACK}/la1-1.webp: 1 frame on it (drawn/floor) name no original`) as unknown as string]);
    const empty = check(tree({}, { frames: { 'part-one/idle': frame(0, [A]) } }));
    expect(empty.faults).toEqual([`${PACK}/la1-1.webp: ${PACK}/${MARKS.pack} names no frame on it, so nothing says what it was made from`]);
  });

  it('fails an original that is gone, changed, without its sha256 in the row, without a block, or without a row of its own', () => {
    const files = (drop: string) => { const t = tree(); return { paths: t.paths.filter((p) => p !== drop), read: t.read }; };
    // Gone: the row of ASSETS.md and the pack both name it.
    expect(check(files(A)).faults.filter((f) => f.includes('is not in the repo'))).toEqual([`${A}: an original of ${PACK}/la1-0.webp is not in the repo`]);
    // Changed: another file under the same name.
    const changed = check(tree({ [A]: png(blockOf('model-a-2')) }));
    expect(changed.faults.some((f) => f.startsWith(`${A}: an original of ${PACK}/la1-0.webp is not the file the row was written from`) && f.endsWith('an original is never changed'))).toBe(true);
    // No sha256 in the row.
    expect(check(tree({}, { originals: { [A]: sha(good) } })).faults).toEqual([expect.stringContaining(`names the original ${B} (frame part-one/walk_0) with no sha256`) as unknown as string]);
    // No block: a kept original fails by rule 2 and by rule 3; with the line that says why, by neither.
    const none = check(tree({ [B]: png(null) }, { originals: { [A]: sha(good), [B]: sha(png(null)) } }));
    expect(none.faults.length).toBe(2);
    expect(none.faults.some((f) => f === `${B}: an original of ${PACK}/la1-0.webp carries no block and no line says why`)).toBe(true);
    const said = check(tree({ [B]: png(null), 'ASSETS.md': ledgerOf([row(A, named), row(B, `\`model_c\`, ${MARKS.noBlockSay}: this maker writes none`)]) }, { originals: { [A]: sha(good), [B]: sha(png(null)) } }));
    expect(said.faults).toEqual([]);
    expect(said.lines.find((l) => l.startsWith(`${PACK}/la1-0.webp`))).toContain('no block (the row says so)');
    // No row of its own: a take not kept cannot stand behind a shipped file.
    const unrowed = check(tree({ 'ASSETS.md': ledgerOf([row(A, named)]) }));
    expect(unrowed.faults).toEqual([`${B}: an original of ${PACK}/la1-0.webp has no row in the table ${MARKS.pictures} of ${MARKS.ledger}`]);
  });

  it('says who explains a file with no block', () => {
    expect(saysWhy(A, { model: `x, ${MARKS.noBlockSay}` }, null)).toBe('the row says so');
    expect(saysWhy(A, { model: 'x' }, { path: 'r.md', text: `a.png: ${MARKS.noBlockSay}, the maker writes none` })).toBe('r.md says so');
    expect(saysWhy(A, { model: 'x' }, { path: 'r.md', text: `b.png: ${MARKS.noBlockSay}` })).toBeNull();
    expect(saysWhy(A, null, null)).toBeNull();
  });

  it('answers the one reader\'s call for what ships: a picture\'s originals with their rows, a sound\'s row', () => {
    const sounds = ['## Sounds', '', '| File | Tool | Date |', '|---|---|---|', '| `public/sound/hit.ogg` | a tool | Dec 3, 2026 |', ''].join('\n');
    const ledger = ledgerOf([row(A, named)]).replace('## Sounds\n\nnone\n', sounds);
    const got = rightsOf({ pictures: [`${PACK}/la1-0.webp`, `${PACK}/la1-1.webp`, 'public/icon.png'], sounds: ['public/sound/hit.ogg', 'public/sound/step.ogg'] }, tree({ 'ASSETS.md': ledger }));
    expect(got.pictures[0].file).toBe(`${PACK}/la1-0.webp`);
    expect(got.pictures[0].originals?.map((o: { path: string; row: number | null }) => [o.path, o.row !== null])).toEqual([[A, true], [B, false]]);
    expect(got.pictures[1]).toEqual({ file: `${PACK}/la1-1.webp`, originals: [], code: ['drawn'] });
    expect(got.pictures[2]).toEqual({ file: 'public/icon.png', originals: null, code: [] });
    expect(got.sounds[0].row).toBeGreaterThan(0);
    expect(got.sounds[1]).toEqual({ file: 'public/sound/step.ogg', row: null });
    // A row that drops a picture leaves it with none.
    const dropped = rightsOf({ pictures: [`${PACK}/la1-0.webp`] }, tree({ 'ASSETS.md': ledgerOf([row(A, named), row(B, named), row(B, named, '`dropped`')]) }));
    expect(dropped.pictures[0].originals?.map((o: { row: number | null }) => o.row !== null)).toEqual([true, false]);
    // On this tree the call stands and answers for nothing shipped.
    expect(rightsOf({})).toEqual({ pictures: [], sounds: [] });
  });
});
