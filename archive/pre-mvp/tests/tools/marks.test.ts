// npm run marks (tools/marks.mjs, tools/lib/c2pa.mjs): what a generated picture's own file says of its making,
// beside its row of ASSETS.md (the lead's order of Dec 3, 2026, 1:15 AM MT; Partner's ruling of 1:11 AM MT).
// Every file here is built in the test, byte by byte: a PNG with a content credentials block as the picture
// tool writes it (one chunk caBX, JUMBF boxes, CBOR inside), with made-up names for the models and makers.
// No picture of the repo is opened and none is written. Where a block must hold together (the mapper's row
// O150: the signature is checked), it is signed here by a key pair made as the test starts, under certificates
// laid here byte by byte: no key is kept in the repo, and none of the names is anybody's.
import { constants, createHash, generateKeyPairSync, sign as signBytes, type KeyObject } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { BLOCK_CHUNK, BLOCK_PLACE, blocksOf, cborItem, jpegBlocks, jumbfBoxes, kindOf, markOf, pngChunks, readBlock, webpChunks } from '../../tools/lib/c2pa.mjs';
import { hashLeavingOut, proofOf, SIGNATURES, toBeSigned } from '../../tools/lib/c2pa-proof.mjs';
import { ENDINGS, LICENCE_NAME } from '../../src/app/doorways/rights.mjs';
import { askOf, cells, check, coded, isPlainText, isTypeface, judge, makerNames, makersNamed, MARKS, norm, recipeFor, refusedOf, refusedWord, rightsOf, rowModels, rowsOf, saysWhy, secondOf, tableOf, termsOf, tracesOf } from '../../tools/marks.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack, a carried file or
 * decodes pictures; no test of this file rides the real loop). A test that names a limit of its own keeps it.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const enc = new TextEncoder();
const cat = (...parts: (Uint8Array | number[])[]) => Uint8Array.from(parts.flatMap((p) => [...p]));
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];

// ---- CBOR, as much as a block needs: words, bytes, counts, nothing, lists, maps (a Map where a key is a count).
const head = (major: number, n: number) => (n < 24 ? [(major << 5) | n] : n < 256 ? [(major << 5) | 24, n] : n < 65536 ? [(major << 5) | 25, n >> 8, n & 255] : [(major << 5) | 26, ...u32(n)]);
/** A count written four bytes wide whatever it is, so that a block's length does not turn on it. */
class Wide { constructor(readonly n: number) {} }
function cbor(x: unknown): Uint8Array {
  if (typeof x === 'string') { const b = enc.encode(x); return cat(head(3, b.length), b); }
  if (typeof x === 'number') return Uint8Array.from(x < 0 ? head(1, -1 - x) : head(0, x));
  if (x === null) return Uint8Array.of(0xf6);
  if (x instanceof Wide) return Uint8Array.from([0x1a, ...u32(x.n)]);
  if (x instanceof Uint8Array) return cat(head(2, x.length), x);
  if (Array.isArray(x)) return cat(head(4, x.length), ...x.map(cbor));
  const entries = x instanceof Map ? [...x] : Object.entries(x as Record<string, unknown>);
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

// ---- A block that holds together: its assertions hashed into the claim, the file's other bytes hashed into
// the assertion `c2pa.hash.data`, the claim signed (COSE_Sign1) under a certificate the block carries.
// DER, as much as a certificate needs.
const der = (tag: number, ...parts: (Uint8Array | number[])[]) => {
  const body = cat(...parts);
  return cat([tag], body.length < 128 ? [body.length] : body.length < 256 ? [0x81, body.length] : [0x82, body.length >> 8, body.length & 255], body);
};
// The names of X.509 by their numbers: ecdsa-with-SHA256, organisation, common name.
const OID = { ecdsaSha256: [0x2a, 0x86, 0x48, 0xce, 0x3d, 0x04, 0x03, 0x02], organisation: [0x55, 0x04, 0x0a], commonName: [0x55, 0x04, 0x03] };
type Holder = { o: string, cn: string };
const nameOf = (h: Holder) => der(0x30, der(0x31, der(0x30, der(6, OID.organisation), der(0x0c, enc.encode(h.o)))), der(0x31, der(0x30, der(6, OID.commonName), der(0x0c, enc.encode(h.cn)))));
/** A certificate of the first version: `holder`'s key, signed by `issuer`'s. */
function certOf(holder: Holder, key: KeyObject, issuer: Holder, issuerKey: KeyObject, from = '260101000000Z', to = '360101000000Z') {
  const alg = der(0x30, der(6, OID.ecdsaSha256));
  const tbs = der(0x30, der(2, [1]), alg, nameOf(issuer), der(0x30, der(0x17, enc.encode(from)), der(0x17, enc.encode(to))), nameOf(holder), new Uint8Array(key.export({ type: 'spki', format: 'der' })));
  return der(0x30, tbs, alg, der(3, [0], new Uint8Array(signBytes('sha256', tbs, issuerKey))));
}
const pair = () => generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const MAKER = { o: 'Good Maker, LLC', cn: 'Good Media Service' };
const HOUSE = { o: 'Signing House Inc.', cn: 'Signing House CA' };
const house = pair();
const maker = pair();
const stranger = pair();
const HOUSE_CERT = certOf(HOUSE, house.publicKey, HOUSE, house.privateKey);
const MAKER_CERT = certOf(MAKER, maker.publicKey, HOUSE, house.privateKey);

/** How a file of each kind is laid around its block, and the range of the file the block's hash leaves out. */
const LAY: Record<string, (block: Uint8Array, picture: number) => { file: Uint8Array, start: number, length: number }> = {
  png: (block, picture) => {
    const before = cat(SIGN, chunk('IHDR', new Uint8Array(13).fill(picture)));
    const mid = chunk(BLOCK_CHUNK, block);
    return { file: cat(before, mid, chunk('IEND', new Uint8Array(0))), start: before.length, length: mid.length };
  },
  // SOI; the block's box in two APP11 segments, each with the box's head again; a start of scan; EOI.
  jpeg: (block, picture) => {
    const half = 8 + ((block.length - 8) >> 1);
    const segment = (z: number, piece: Uint8Array) => cat([0xff, 0xeb, ((18 + piece.length) >> 8) & 255, (18 + piece.length) & 255], enc.encode('JP'), [0, 1], u32(z), block.subarray(0, 8), piece);
    const mid = cat(segment(1, block.subarray(8, half)), segment(2, block.subarray(half)));
    return { file: cat([0xff, 0xd8], mid, [0xff, 0xda, 0, 4, picture, picture, 0xff, 0xd9]), start: 2, length: mid.length };
  },
  webp: (block, picture) => {
    const riff = (type: string, data: Uint8Array) => cat(enc.encode(type), [...u32(data.length)].reverse(), data, data.length % 2 ? [0] : []);
    const first = riff('VP8 ', new Uint8Array(6).fill(picture));
    const mid = riff('C2PA', block);
    return { file: cat(enc.encode('RIFF'), [...u32(4 + first.length + mid.length)].reverse(), enc.encode('WEBP'), first, mid), start: 12 + first.length, length: mid.length };
  },
};
type Signing = { kind?: string, service?: string, picture?: number, when?: string, alg?: number, key?: KeyObject, chain?: Uint8Array[], unsigned?: boolean };
/** A whole picture file whose block holds together and is the file's, but for what `o` spoils. */
function signed(model: string | null, o: Signing = {}): Uint8Array {
  const lay = LAY[o.kind ?? 'png'];
  const picture = o.picture ?? 7;
  const when = o.when ?? WHEN;
  // A model of null lays a block that names no model and no agent: the maker's service alone says who made it.
  const created = model === null ? { action: 'c2pa.created', when, digitalSourceType: SOURCE } : { action: 'c2pa.created', when, softwareAgent: { name: 'API', version: model }, digitalSourceType: SOURCE };
  const actions = superbox('c2pa.actions.v2', box('cbor', cbor({ actions: [created, { action: 'c2pa.converted', when }] })));
  const sha = (bytes: Uint8Array) => new Uint8Array(createHash('sha256').update(bytes).digest());
  const blockWith = (start: number, length: number, fileHash: Uint8Array) => {
    const hash = superbox('c2pa.hash.data', box('cbor', cbor({ exclusions: [{ start: new Wide(start), length: new Wide(length) }], alg: 'sha256', hash: fileHash, name: 'jumbf manifest' })));
    // An assertion's hash is of its box's contents: all of it after the eight bytes of its head.
    const claim = cbor({
      instanceID: 'xmp:iid:0', claim_generator_info: { name: o.service ?? 'Good Media Service API' }, alg: 'sha256', signature: 'self#jumbf=c2pa.signature',
      created_assertions: [{ url: 'self#jumbf=c2pa.assertions/c2pa.actions.v2', hash: sha(actions.subarray(8)) }, { url: 'self#jumbf=c2pa.assertions/c2pa.hash.data', hash: sha(hash.subarray(8)) }],
    });
    const alg = o.alg ?? -7;
    const kind = (SIGNATURES as Record<string, { hash: string | null, pss?: number }>)[String(alg)];
    const protectedHead = cbor(new Map<number, unknown>([[1, alg], [33, o.chain ?? [MAKER_CERT, HOUSE_CERT]]]));
    const key = o.key ?? maker.privateKey;
    const signature = new Uint8Array(signBytes(kind.hash, toBeSigned(protectedHead, claim), kind.pss ? { key, padding: constants.RSA_PKCS1_PSS_PADDING, saltLength: kind.pss } : { key, dsaEncoding: 'ieee-p1363' }));
    // The tag 18 says COSE_Sign1; the payload is null, the claim being it.
    const cose = cat([0xd2], cbor([protectedHead, {}, null, signature]));
    return superbox('c2pa', superbox('urn:c2pa:0', superbox('c2pa.assertions', actions, hash), superbox('c2pa.claim.v2', box('cbor', claim)), ...(o.unsigned ? [] : [superbox('c2pa.signature', box('cbor', cose))])));
  };
  // The block's length does not turn on what it holds of the file, so the file is laid once to learn the range.
  const first = lay(blockWith(0, 0, new Uint8Array(32)), picture);
  const outside = cat(first.file.subarray(0, first.start), first.file.subarray(first.start + first.length));
  const whole = lay(blockWith(first.start, first.length, sha(outside)), picture);
  if (whole.file.length !== first.file.length) throw new Error('the test laid a block whose length turned on its hash');
  return whole.file;
}
/** The file with one run of bytes put for another of the same length, where it first stands. */
function swapped(file: Uint8Array, from: string, to: string): Uint8Array {
  const a = enc.encode(from);
  const at = file.findIndex((_, i) => a.every((b, j) => file[i + j] === b));
  if (at < 0 || a.length !== enc.encode(to).length) throw new Error(`the test cannot put ${to} for ${from}`);
  const out = file.slice();
  out.set(enc.encode(to), at);
  return out;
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
    expect(markOf(png(null))).toEqual({ block: false, bytes: 0, fault: null, made: null, place: BLOCK_PLACE.png, data: null });
    expect(markOf(enc.encode('JFIF, not a PNG')).block).toBeNull();
    expect(markOf(enc.encode('JFIF, not a PNG')).fault).toBe('not a PNG, a JPEG or a WebP file');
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
  const good = signed('model-a-1');
  const named = '`generate_image`, `model_a_1`, `background: transparent`';

  it('passes a kept original whose row names the model its file says, and a take not kept with no row', () => {
    const r = check(sourceOf({ 'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.png`, named)]), [`${ORIGINAL}/a.png`]: good, [`${ORIGINAL}/not-kept/b.png`]: signed('model-a-2'), [`${ORIGINAL}/prompts.json`]: '{}' }));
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
      [`${ORIGINAL}/a.png`]: signed('badmodel-5'),
      [`${ORIGINAL}/not-kept/b.png`]: signed('v9', { service: 'BadMaker Image Service' }),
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
    const wider = check(sourceOf({ 'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.png`, '`generate_image`, `model_a_1`')]), [`${ORIGINAL}/a.png`]: signed('model-a') }));
    expect(wider.faults).toEqual([]);
    expect(wider.lines[0]).toContain('the row names `model_a_1`, which the file bears out as far as it says');
    // The file's own word in the row is the model named, though the terms table does not hold it.
    expect(check(sourceOf({ 'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.png`, '`generate_image`, `model-a`')]), [`${ORIGINAL}/a.png`]: signed('model-a') })).faults).toEqual([]);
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
    expect(r.faults.some((f) => f.startsWith(`${ORIGINAL}/d.jpg: the file cannot be read for a block (not a PNG, a JPEG or a WebP file)`))).toBe(true);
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
  const good = signed('model-a-1');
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
    const changed = check(tree({ [A]: signed('model-a-2') }));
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

// ---- The mapper's row O150, first part: "no signature is checked". A block is asked whether it holds
// together and is its file's (tools/lib/c2pa-proof.mjs). Every file is signed here; the one real file the
// proof was run on is in the report, not in the repo's tests (no picture of the repo is opened here).
describe('whether a block holds together and is its file\'s', () => {
  const ask = (file: Uint8Array, at: Date | null = null) => { const m = markOf(file); return proofOf(file, m.data as Uint8Array, { at }); };

  it('passes a block whose assertions, hash of the file and signature all hold, and says what it did not ask', () => {
    const p = ask(signed('model-a-1'), new Date(WHEN));
    expect(p.faults).toEqual([]);
    expect([p.assertions, p.bound, p.signed, p.chain]).toEqual([true, true, true, true]);
    expect([p.alg, p.certificates]).toEqual(['ES256', [MAKER_CERT, HOUSE_CERT].length]);
    // A comma in the holder's name is given as it is written, not as the certificate's text guards it.
    expect([p.signer, p.issuer]).toEqual([`${MAKER.o}, ${MAKER.cn}`, `${HOUSE.o}, ${HOUSE.cn}`]);
    expect(p.said).toContain(`signed (ES256) by the key of the certificate it carries (${MAKER.o}, ${MAKER.cn})`);
    expect(p.said).toContain('no root is held here');
  });

  it('fails a picture changed after it was signed, and a block lifted into another file', () => {
    const file = signed('model-a-1');
    const changed = file.slice();
    // A byte of the picture's own head, outside the range the block leaves out.
    changed[SIGN.length + 8] ^= 1;
    const p = ask(changed);
    expect([p.assertions, p.bound, p.signed]).toEqual([true, false, true]);
    expect(p.faults).toEqual([expect.stringContaining('it is not of this file\'s bytes')]);
    const lifted = LAY.png(markOf(file).data as Uint8Array, 9).file;
    expect(readBlock(markOf(lifted).data as Uint8Array).model).toBe('model-a-1');
    expect(ask(lifted).bound).toBe(false);
    expect(ask(LAY.png(markOf(file).data as Uint8Array, 7).file).faults).toEqual([]);
  });

  it('fails a block whose words were changed after the claim was signed: the model\'s name stands in an assertion', () => {
    const forged = swapped(signed('badmodel-5'), 'badmodel-5', 'model-a-10');
    expect(markOf(forged).made?.model).toBe('model-a-10');
    const p = ask(forged);
    expect([p.assertions, p.bound, p.signed]).toEqual([false, true, true]);
    expect(p.faults).toEqual([expect.stringContaining('c2pa.actions.v2 is not the one the claim holds the hash of')]);
    // The claim's own words are under the signature.
    const claimed = ask(swapped(signed('model-a-1'), 'xmp:iid:0', 'xmp:iid:1'));
    expect([claimed.assertions, claimed.signed]).toEqual([true, false]);
    expect(claimed.faults).toEqual([expect.stringContaining('its signature (ES256) does not hold under the certificate it carries')]);
  });

  it('fails a signature made by another key than the certificate\'s, certificates that do not sign one another, and a block with no signature', () => {
    const other = ask(signed('model-a-1', { key: stranger.privateKey }));
    expect([other.assertions, other.bound, other.signed, other.chain]).toEqual([true, true, false, true]);
    const loose = ask(signed('model-a-1', { chain: [MAKER_CERT, certOf(HOUSE, stranger.publicKey, HOUSE, stranger.privateKey)] }));
    expect([loose.signed, loose.chain]).toEqual([true, false]);
    expect(loose.faults).toEqual(['the certificates it carries do not sign one another in their order']);
    const none = ask(signed('model-a-1', { unsigned: true }));
    expect([none.assertions, none.bound, none.signed]).toEqual([true, true, null]);
    expect(none.faults).toEqual(['its signature cannot be checked (it holds no signature)']);
    expect(none.said).toContain('signature not checked');
    // A block with no claim over its assertions, as the bare one above: nothing of it can be asked.
    const bare = png(blockOf('model-a-1'));
    expect(ask(bare).faults.length).toBeGreaterThan(0);
    expect(ask(bare).signed).toBeNull();
  });

  it('fails a certificate that was not good at the second of making, where the second is given', () => {
    const old = [certOf(MAKER, maker.publicKey, HOUSE, house.privateKey, '200101000000Z', '210101000000Z'), HOUSE_CERT];
    const p = ask(signed('model-a-1', { chain: old }), new Date(WHEN));
    expect([p.signed, p.chain]).toEqual([true, true]);
    expect(p.faults).toEqual([expect.stringContaining(`a certificate it carries (${MAKER.o}, ${MAKER.cn}, good from`)]);
    expect(ask(signed('model-a-1', { chain: old })).faults).toEqual([]);
  });

  it('reads a signature of the other kind the picture tool writes (PS256), and refuses a kind it does not know', () => {
    const rsa = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const chain = [certOf(MAKER, rsa.publicKey, HOUSE, house.privateKey), HOUSE_CERT];
    const p = ask(signed('model-a-1', { alg: -37, key: rsa.privateKey, chain }));
    expect(p.faults).toEqual([]);
    expect([p.alg, p.signed, p.chain]).toEqual(['PS256', true, true]);
    expect(ask(swapped(signed('model-a-1', { alg: -37, key: rsa.privateKey, chain }), 'xmp:iid:0', 'xmp:iid:1')).signed).toBe(false);
    // The count 1 of the protected head names the kind; -7 is one byte (0x26) after the key (0x01).
    const file = signed('model-a-1');
    const at = file.findIndex((b, i) => b === 0xa2 && file[i + 1] === 0x01 && file[i + 2] === 0x26);
    const odd = file.slice();
    odd[at + 2] = 0x20;
    expect(ask(odd).faults).toEqual([expect.stringContaining('a kind this reader does not know (COSE alg -1)')]);
  });

  it('hashes a file with ranges left out, and refuses a range that does not lie in the file', () => {
    const bytes = Uint8Array.from([1, 2, 3, 4, 5, 6]);
    const sha = (b: number[]) => [...createHash('sha256').update(Uint8Array.from(b)).digest()];
    expect([...hashLeavingOut(bytes, [{ start: 1, length: 2 }, { start: 4, length: 1 }], 'sha256')]).toEqual(sha([1, 4, 6]));
    expect([...hashLeavingOut(bytes, [], 'sha256')]).toEqual(sha([1, 2, 3, 4, 5, 6]));
    expect(() => hashLeavingOut(bytes, [{ start: 4, length: 3 }], 'sha256')).toThrow('does not lie in the file');
    expect(() => hashLeavingOut(bytes, [{ start: 2, length: 2 }, { start: 3, length: 1 }], 'sha256')).toThrow('does not lie in the file');
  });
});

// ---- O150, third part: "a block in a JPEG or WebP file is not read". No picture of either kind with a block
// is in the repo or on a branch (the picture tool writes PNG), so these files are laid here by the standards'
// words alone: ISO 19566-5 for the APP11 segments, the RIFF container for WebP.
describe('a block in a JPEG or a WebP file', () => {
  it('tells the three kinds of file by their first bytes', () => {
    expect(['png', 'jpeg', 'webp'].map((k) => kindOf(signed('model-a-1', { kind: k })))).toEqual(['png', 'jpeg', 'webp']);
    expect(kindOf(enc.encode('GIF89a'))).toBeNull();
    expect(() => blocksOf(enc.encode('GIF89a'))).toThrow('not a PNG, a JPEG or a WebP file');
  });

  it('puts a JPEG file\'s block together from its APP11 segments, in the order of their numbers', () => {
    const file = signed('model-a-1', { kind: 'jpeg' });
    const block = markOf(signed('model-a-1')).data as Uint8Array;
    expect(jpegBlocks(file).length).toBe(1);
    expect(jpegBlocks(file)[0].length).toBe(block.length);
    const m = markOf(file);
    expect([m.block, m.place, m.bytes, m.made?.model]).toEqual([true, BLOCK_PLACE.jpeg, block.length, 'model-a-1']);
    // The two segments in the other order give the same block: the packet's number orders them, not the place.
    const lay = LAY.jpeg(block, 7);
    const marks = [...lay.file.keys()].filter((i) => lay.file[i] === 0xff && lay.file[i + 1] === 0xeb && lay.file[i + 4] === 0x4a && lay.file[i + 5] === 0x50);
    expect(marks.length).toBe(2);
    const turned = cat(lay.file.subarray(0, marks[0]), lay.file.subarray(marks[1], lay.start + lay.length), lay.file.subarray(marks[0], marks[1]), lay.file.subarray(lay.start + lay.length));
    expect([...jpegBlocks(turned)[0]]).toEqual([...block]);
    // A file with no APP11 segment has no block; one whose APP11 box is no store has none either.
    expect(markOf(Uint8Array.from([0xff, 0xd8, 0xff, 0xda, 0, 2, 0xff, 0xd9]))).toEqual({ block: false, bytes: 0, fault: null, made: null, place: BLOCK_PLACE.jpeg, data: null });
    expect(markOf(LAY.jpeg(box('free', new Uint8Array(40)), 7).file).block).toBe(false);
    expect(markOf(file.subarray(0, 40)).fault).toContain('runs past the file\'s end');
  });

  it('finds a WebP file\'s block in its chunk C2PA', () => {
    const file = signed('model-a-1', { kind: 'webp' });
    expect(webpChunks(file).map((c) => c.type)).toEqual(['VP8 ', 'C2PA']);
    const m = markOf(file);
    expect([m.block, m.place, m.made?.model]).toEqual([true, BLOCK_PLACE.webp, 'model-a-1']);
    expect(markOf(LAY.webp(new Uint8Array(0), 7).file.subarray(0, 12 + 8 + 6)).block).toBe(false);
    expect(markOf(file.subarray(0, file.length - 9)).fault).toContain('runs past the file\'s end');
  });

  it('asks a JPEG and a WebP block the same three things as a PNG\'s', () => {
    for (const kind of ['jpeg', 'webp']) {
      const file = signed('model-a-1', { kind });
      const { mark, proof } = askOf(file);
      expect(mark.block).toBe(true);
      expect(proof?.faults).toEqual([]);
      expect([proof?.assertions, proof?.bound, proof?.signed, proof?.chain]).toEqual([true, true, true, true]);
      expect(askOf(swapped(file, 'model-a-1', 'model-a-2')).proof?.assertions).toBe(false);
      // The last bytes but two are the picture's own in the JPEG; the six after the first chunk's head in the WebP.
      const changed = file.slice();
      changed[kind === 'jpeg' ? file.length - 3 : 12 + 8] ^= 1;
      expect(askOf(changed).proof?.bound).toBe(false);
    }
  });

  it('checks a kept original of either kind against its row as it does a PNG', () => {
    const named = '`generate_image`, `model_a_1`';
    const r = check(sourceOf({
      'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.jpg`, named), row(`${ORIGINAL}/b.webp`, named), row(`${ORIGINAL}/c.jpg`, named)]),
      [`${ORIGINAL}/a.jpg`]: signed('model-a-1', { kind: 'jpeg' }),
      [`${ORIGINAL}/b.webp`]: signed('model-a-2', { kind: 'webp' }),
      [`${ORIGINAL}/c.jpg`]: Uint8Array.from([0xff, 0xd8, 0xff, 0xda, 0, 2, 0xff, 0xd9]),
    }));
    expect(r.lines.find((l) => l.startsWith(`${ORIGINAL}/a.jpg`))).toContain(`block (${BLOCK_PLACE.jpeg}, `);
    expect(r.lines.find((l) => l.startsWith(`${ORIGINAL}/c.jpg`))).toContain('none (no block in its APP11 segments)');
    expect(r.faults.length).toBe(2);
    expect(r.faults.some((f) => f.startsWith(`${ORIGINAL}/b.webp: the file says model-a-2`))).toBe(true);
    expect(r.faults.some((f) => f.startsWith(`${ORIGINAL}/c.jpg: a kept original with no block`))).toBe(true);
  });
});

describe('the check, with the block asked whether it holds', () => {
  const named = '`generate_image`, `model_a_1`';
  const A = `${ORIGINAL}/a.png`;

  it('says in each line who signed the block and what was not asked', () => {
    const r = check(sourceOf({ 'ASSETS.md': ledgerOf([row(A, named)]), [A]: signed('model-a-1') }));
    expect(r.faults).toEqual([]);
    expect(r.lines[0]).toContain(`signed (ES256) by the key of the certificate it carries (${MAKER.o}, ${MAKER.cn})`);
    expect(r.lines[0]).toContain('who holds that certificate is not checked');
    expect(r.pictures[0].proof).toEqual({ assertions: true, bound: true, signed: true, chain: true, alg: 'ES256', signer: `${MAKER.o}, ${MAKER.cn}`, issuer: `${HOUSE.o}, ${HOUSE.cn}`, certificates: [MAKER_CERT, HOUSE_CERT].length });
  });

  it('fails a refused model\'s file whose block was rewritten to name a good one: the first rule cannot be passed by changing the words', () => {
    const forged = swapped(signed('badmodel-5'), 'badmodel-5', 'model-a-10');
    // Without the proof the forged file would pass: its words name a model that is not refused, and its row agrees.
    expect(judge({ path: A, mark: markOf(forged), row: { line: 1, model: '`generate_image`, `model_a_10`', dropped: false }, recipe: null, known: ['model_a_1'], refused: refusedOf(ledgerOf([])) }).faults).toEqual([]);
    const r = check(sourceOf({ 'ASSETS.md': ledgerOf([row(A, '`generate_image`, `model_a_10`')]), [A]: forged, [`${ORIGINAL}/not-kept/b.png`]: swapped(signed('badmodel-5'), 'badmodel-5', 'model-a-20') }));
    expect(r.faults.length).toBe(2);
    expect(r.faults.every((f) => f.includes(': its block does not hold: its assertions are not the ones the claim was signed over'))).toBe(true);
    expect(r.faults.map((f) => f.split(':')[0])).toEqual([A, `${ORIGINAL}/not-kept/b.png`]);
  });

  it('fails a kept original that carries another picture\'s block, one changed after it was made, and one signed after its certificate ran out', () => {
    const lifted = LAY.png(markOf(signed('model-a-1')).data as Uint8Array, 9).file;
    expect(check(sourceOf({ 'ASSETS.md': ledgerOf([row(A, named)]), [A]: lifted })).faults).toEqual([expect.stringContaining(`${A}: its block does not hold: it is not of this file's bytes`)]);
    const old = [certOf(MAKER, maker.publicKey, HOUSE, house.privateKey, '200101000000Z', '210101000000Z'), HOUSE_CERT];
    expect(check(sourceOf({ 'ASSETS.md': ledgerOf([row(A, named)]), [A]: signed('model-a-1', { chain: old }) })).faults).toEqual([expect.stringContaining('not good at the second')]);
    expect(check(sourceOf({ 'ASSETS.md': ledgerOf([row(A, named)]), [A]: signed('model-a-1', { unsigned: true }) })).faults).toEqual([`${A}: its block does not hold: its signature cannot be checked (it holds no signature)`]);
  });

  it('judges a file as before where the proof is not given, and says it was not asked', () => {
    const file = signed('model-a-1');
    const read = judge({ path: A, mark: markOf(file), row: { line: 1, model: named, dropped: false }, recipe: null, known: ['model_a_1'], refused: refusedOf(ledgerOf([])) });
    expect(read.faults).toEqual([]);
    expect(read.text).toContain('whether the block holds together was not asked');
  });
});

// ---- O150, second part: "a shipped file outside public/assets/ is not held by rule 3".
// R133 (the lead's mail of Dec 5, 2026, 12:51 AM MT): a maker whose block names the maker and no model. The
// kit's Title pictures (agent/world-kit f6e81ca7) are such: the service "Google C2PA Core Generator Library",
// no softwareAgent, signed whole. The row's model stands for the file where the terms table gives that model
// the maker the block names.
describe('a signed block that names its maker and no model', () => {
  const A = `${ORIGINAL}/a.png`;
  const SERVICE = 'GoodMaker C2PA Core Generator Library';
  const bare = signed(null, { service: SERVICE });
  const one = (cell: string, file: Uint8Array = bare) => check(sourceOf({ 'ASSETS.md': ledgerOf([row(A, cell)]), [A]: file }));

  it('lays a block that names no model and no agent, signed whole', () => {
    const { mark, proof } = askOf(bare);
    expect(mark.made?.model).toBeNull();
    expect(mark.made?.agent).toBeNull();
    expect(mark.made?.service).toBe(SERVICE);
    expect(proof?.signed).toBe(true);
    expect(proof?.faults).toEqual([]);
  });

  it('reads the names of a maker from its cell of the terms table, and the makers a block names', () => {
    expect(makerNames('BadMaker (BadPlus Pte. Ltd.)').sort()).toEqual(['badmaker', 'badplus']);
    expect(makerNames('GoodMaker')).toEqual(['goodmaker']);
    const terms = termsOf(ledgerOf([]));
    expect(makersNamed({ words: [SERVICE] }, terms)).toEqual([{ maker: 'GoodMaker', word: SERVICE }]);
    expect(makersNamed({ words: ['A Library Of Nobody'] }, terms)).toEqual([]);
    expect(makersNamed({ words: [] }, terms)).toEqual([]);
  });

  it('reads the models a row names: the bare word, and the word as the call wrote it (`model: x`, `model: "x"`)', () => {
    const terms = termsOf(ledgerOf([]));
    expect(rowModels('`generate_image`, `model_a_2`', terms)).toEqual(['model_a_2']);
    expect(rowModels('`generate_image`, `model: model_a_2` named in the call, `background: opaque`', terms)).toEqual(['model_a_2']);
    expect(rowModels('`generate_image`, `model: "model_a_1"`', terms)).toEqual(['model_a_1']);
    expect(rowModels('`generate_image`, `Model-A.1` and `model_c`', terms)).toEqual(['model_a_1', 'model_c']);
    expect(rowModels('`generate_image`, the default model (`model` not set), `aspect_ratio: 16:9`', terms)).toEqual([]);
  });

  it('takes the row\'s model as borne out where the terms table gives that model the maker the block names', () => {
    for (const cell of ['`generate_image`, `model_a_2`', '`generate_image`, `model: model_a_2` named in the call, `background: opaque`', '`generate_image`, `model: "model_a_1"`']) {
      const r = one(cell);
      expect(r.faults).toEqual([]);
      expect(r.lines[0]).toContain('model not named');
      expect(r.lines[0]).toContain(`the block names no model and names its maker (GoodMaker: "${SERVICE}")`);
      expect(r.lines[0]).toContain('which the terms table gives that maker');
      expect(r.lines[0]).not.toContain('FAULT');
    }
    expect(one('`generate_image`, `model: model_a_2`').lines[0]).toContain('the row names `model_a_2`');
  });

  it('fails it where the row names a model of another maker, two makers\' models, or no model', () => {
    const other = one('`generate_image`, `model_c`');
    expect(other.faults.length).toBe(1);
    expect(other.faults[0]).toContain(`${A}: its block names no model`);
    expect(other.faults[0]).toContain('names `model_c`, which the terms table gives ThirdMaker');
    const two = one('`generate_image`, `model_a_1` or `model_c`');
    expect(two.faults.length).toBe(1);
    expect(two.faults[0]).toContain('names `model_c`, which the terms table gives ThirdMaker');
    const none = one('`generate_image`, the default model (`model` not set)');
    expect(none.faults.length).toBe(1);
    expect(none.faults[0]).toContain(`${A}: its block names no model`);
    expect(none.faults[0]).toContain('its row (ASSETS.md l.');
    expect(none.faults[0]).toContain('names no model of the terms table');
  });

  it('fails it where the block names no maker of the terms table', () => {
    const r = one('`generate_image`, `model_a_2`', signed(null, { service: 'A Library Of Nobody' }));
    expect(r.faults.length).toBe(1);
    expect(r.faults[0]).toContain(`${A}: its block names no model`);
    expect(r.faults[0]).toContain('names no maker of the terms table (it names: A Library Of Nobody)');
  });

  it('fails it where the block is not signed or does not hold: the row stands for no such block', () => {
    const unsigned = one('`generate_image`, `model_a_2`', signed(null, { service: SERVICE, unsigned: true }));
    expect(unsigned.faults.some((f) => f.includes('its block names no model') && f.includes('not a signed block that holds'))).toBe(true);
    // The words changed after the signing: the block names another maker's service, and no longer holds.
    const forged = one('`generate_image`, `model_c`', swapped(signed(null, { service: 'GoodMaker Media API' }), 'GoodMaker Media API', 'ThirdMaker Medi API'));
    expect(forged.faults.some((f) => f.includes('its block names no model') && f.includes('not a signed block that holds'))).toBe(true);
    // Not asked whether it holds (judge without a proof): the fault stands.
    const { mark } = askOf(bare);
    const terms = termsOf(ledgerOf([]));
    const notAsked = judge({ path: A, mark, row: { line: 9, model: '`model_a_2`', dropped: false }, recipe: null, known: terms.map((t) => t.model), refused: null, terms });
    expect(notAsked.faults).toEqual([expect.stringContaining('its block names no model') as unknown as string]);
  });

  it('fails a take with no row, a dropped one, and a judge that was given no terms table', () => {
    const noRow = check(sourceOf({ 'ASSETS.md': ledgerOf([]), [`${ORIGINAL}/not-kept/b.png`]: bare }));
    expect(noRow.faults).toEqual([`${ORIGINAL}/not-kept/b.png: its block names no model`]);
    const dropped = check(sourceOf({ 'ASSETS.md': ledgerOf([row(A, '`model_a_2`', '`dropped` Dec 3, 2026')]), [A]: bare }));
    expect(dropped.faults).toEqual([`${A}: its block names no model`]);
    const { mark, proof } = askOf(bare);
    const old = judge({ path: A, mark, row: { line: 9, model: '`model_a_2`', dropped: false }, recipe: null, known: ['model_a_1', 'model_a_2'], refused: null, proof });
    expect(old.faults.length).toBe(1);
    expect(old.faults[0]).toContain('its block names no model');
  });

  it('still fails the refused maker\'s block that names no model, though its row names the refused model', () => {
    const r = one('`generate_image`, `badmodel_5`', signed(null, { service: 'BadMaker Generator Library' }));
    expect(r.faults.length).toBe(1);
    expect(r.faults[0]).toContain('made by the refused maker (BadMaker (BadPlus Pte. Ltd.)): it names "BadMaker Generator Library"');
  });

  it('changes nothing for a block that names its model', () => {
    const r = one('`generate_image`, `model: model_a_1`', signed('model-a-1', { service: SERVICE }));
    expect(r.faults).toEqual([expect.stringContaining('the file says model-a-1, its row (ASSETS.md l.') as unknown as string]);
  });
});

describe('a picture that ships from outside the packs', () => {
  const named = '`generate_image`, `model_a_1`';

  it('reads the site\'s public folder and src/ whole, beside the kept folders', () => {
    expect(MARKS.roots).toEqual(expect.arrayContaining(['public', 'src', 'assets-src', 'references/working']));
    expect(MARKS.shipped.startsWith('public/')).toBe(true);
  });

  it('fails by name a picture under public/ outside public/assets/, and one under src/, of each kind', () => {
    const r = check(sourceOf({
      'ASSETS.md': ledgerOf([]),
      'public/logo.png': signed('model-a-1'),
      'public/ui/frame.WEBP': 'x',
      'src/ui/art/banner.jpeg': 'x',
      // What is no picture, and a picture that does not ship, owe nothing here.
      'public/fonts/face.woff2': 'x',
      'public/data/table.json': '{}',
      'src/ui/hud.ts': 'x',
      'tests/fixtures/a.png': 'x',
      'out/psnr/a.png': 'x',
    }));
    expect(r.faults.map((f) => f.split(':')[0])).toEqual(['public/logo.png', 'public/ui/frame.WEBP', 'src/ui/art/banner.jpeg']);
    expect(r.faults.every((f) => f.includes(`ships from outside ${MARKS.shipped}/`))).toBe(true);
    expect(r.shipped.map((f) => [f.file, f.pack, f.originals])).toEqual(r.faults.map((f) => [f.split(':')[0], null, null]));
    expect(r.lines.filter((l) => l.includes(': ships; no row; FAULT')).length).toBe(r.faults.length);
  });

  it('leaves a pack\'s own files to the pack\'s row, and answers the one reader for a picture outside it', () => {
    const tree = { 'ASSETS.md': ledgerOf([row(`${ORIGINAL}/a.png`, named)]), [`${ORIGINAL}/a.png`]: signed('model-a-1'), 'src/app/splash.png': 'x' };
    expect(tracesOf(sourceOf(tree)).files.map((f) => f.file)).toEqual(['src/app/splash.png']);
    expect(rightsOf({ pictures: ['src/app/splash.png'] }, sourceOf(tree)).pictures[0].originals).toBeNull();
  });
});

// ---- R13 of kit/REQUESTS.md (the lead's mail of Dec 3, 2026, 3:10 AM MT): a kept original that is a WebP, and
// a typeface, are held to the row's sha256 and the why-line, and are not faulted as "not a PNG file" or "no row".
describe('a kept original that is a WebP, and a typeface', () => {
  const named = '`generate_image`, `model_a_1`';
  const sha = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
  const FACE = 'assets-src/part-one/fonts/Face-wght.ttf';
  const PIECE = `${ORIGINAL}/panel.frame.webp`;
  // A typeface's first four bytes (TrueType) and some more; a WebP with no chunk C2PA.
  const face = Uint8Array.from([0, 1, 0, 0, 0, 12, 0, 128]);
  const piece = LAY.webp(new Uint8Array(0), 7).file.subarray(0, 12 + 8 + 6);
  const said = `none: not generated. ${MARKS.noBlockSay}: a typeface`;
  const copied = `none: a byte copy of the planning record's cut, ${MARKS.noBlockSay}`;
  const PACK = `${MARKS.shipped}/ui`;
  const tree = (over: Record<string, Uint8Array | string> = {}, rows = [row(PIECE, copied), row(FACE, said)], originals: Record<string, string> = { [PIECE]: sha(piece), [FACE]: sha(face) }) => sourceOf({
    'ASSETS.md': ledgerOf(rows),
    [PIECE]: piece,
    [FACE]: face,
    [`${PACK}/kit/panel.frame.webp`]: piece,
    [`${PACK}/fonts/Face-wght.ttf`]: face,
    [`${PACK}/${MARKS.pack}`]: JSON.stringify({
      packer: 'ui_kit', sheets: [{ file: 'fonts/Face-wght.ttf' }, { file: 'kit/panel.frame.webp' }],
      frames: { 'Face-wght.ttf/whole': { sheet: 0, from: [FACE] }, 'panel.frame/whole': { sheet: 1, from: [PIECE] } },
      sources: {}, originals,
    }),
    ...over,
  });

  it('tells a typeface by its first four bytes, and reads the typefaces a row names apart from its pictures', () => {
    expect(isTypeface(face)).toBe(true);
    expect(['OTTO', 'true', 'ttcf', 'wOFF', 'wOF2'].every((w) => isTypeface(enc.encode(`${w}....`)))).toBe(true);
    expect([isTypeface(signed('model-a-1')), isTypeface(enc.encode('abc')), isTypeface(enc.encode('GIF89a'))]).toEqual([false, false, false]);
    const rows = rowsOf(ledgerOf([row(PIECE, copied), row(FACE, said), row('src/ui/Face.ttf', said)])) ?? [];
    expect(rows.map((r) => [r.files, r.faces])).toEqual([[[PIECE], []], [[], [FACE]], [[], []]]);
    expect(recipeFor(FACE, ['assets-src/part-one/RECIPE.md'])).toBe('assets-src/part-one/RECIPE.md');
  });

  it('passes both where the row says why there is no block and the pack holds the sha256, and says so in their lines', () => {
    const r = check(tree());
    expect(r.faults).toEqual([]);
    expect(r.lines.find((l) => l.startsWith(`${PIECE}:`))).toContain(`none (no chunk ${BLOCK_PLACE.webp})`);
    expect(r.lines.find((l) => l.startsWith(`${FACE}:`))).toContain('a typeface, no picture: no block is asked of it; the row says so');
    expect(r.lines.find((l) => l.startsWith(`${PACK}/fonts/Face-wght.ttf:`))).toContain('sha256 as the row holds, a typeface, no block (the row says so), row l.');
    expect(r.faces).toEqual([{ path: FACE, there: true, row: expect.any(Number), typeface: true, why: 'the row says so', faults: [] }]);
    expect(r.pictures.map((p) => p.path)).toEqual([PIECE]);
    // The why-line may stand in the part's recipe, on a line that names the file.
    expect(check(tree({ 'assets-src/part-one/RECIPE.md': `Face-wght.ttf: a typeface, ${MARKS.noBlockSay}` }, [row(PIECE, copied), row(FACE, 'none')])).faults).toEqual([]);
  });

  it('holds each to its why-line: a WebP original and a typeface with none fail by name', () => {
    const r = check(tree({}, [row(PIECE, 'none: a byte copy'), row(FACE, 'none: not generated')]));
    expect(r.faults.length).toBe(3);
    expect(r.faults.some((f) => f.startsWith(`${PIECE}: a kept original with no block and no line that says why`))).toBe(true);
    expect(r.faults.some((f) => f.startsWith(`${PIECE}: an original of ${PACK}/kit/panel.frame.webp carries no block and no line says why`))).toBe(true);
    expect(r.faults.some((f) => f.startsWith(`${FACE}: a typeface with no line that says why it has no block`))).toBe(true);
  });

  it('holds each to the sha256 of its pack\'s row and to a row of its own', () => {
    const other = Uint8Array.from([...face, 9]);
    const changed = check(tree({ [FACE]: other, [PIECE]: LAY.webp(new Uint8Array(0), 8).file.subarray(0, 12 + 8 + 6) }));
    expect(changed.faults.length).toBe(2);
    expect(changed.faults.every((f) => f.includes('is not the file the row was written from') && f.endsWith('an original is never changed'))).toBe(true);
    const rowless = check(tree({}, [row(PIECE, copied)]));
    expect(rowless.faults).toEqual([
      `${FACE}: an original of ${PACK}/fonts/Face-wght.ttf: a typeface with no line that says why it has no block (write \`${MARKS.noBlockSay}\` and the reason in the row's cell Tool and model, or on a line of its part's ${MARKS.recipe} that names the file)`,
      `${FACE}: an original of ${PACK}/fonts/Face-wght.ttf has no row in the table ${MARKS.pictures} of ASSETS.md`,
    ]);
    const gone = check(sourceOf({ 'ASSETS.md': ledgerOf([row(FACE, said)]) }));
    expect(gone.faults).toEqual([expect.stringContaining(`${FACE}: the row at ASSETS.md l.`)]);
    expect(gone.faces).toEqual([{ path: FACE, there: false, row: expect.any(Number) }]);
  });

  it('loosens nothing for a picture: one under a typeface\'s name fails, a refused model\'s too, and a WebP with a block is judged by its block', () => {
    const bad = signed('badmodel-5');
    const hidden = check(tree({ [FACE]: bad, [`${PACK}/fonts/Face-wght.ttf`]: bad }, undefined, { [PIECE]: sha(piece), [FACE]: sha(bad) }));
    expect(hidden.faults).toEqual([expect.stringContaining(`${FACE}: it is named as a typeface and its first bytes are a picture's (png)`)]);
    expect(hidden.lines.find((l) => l.startsWith(`${PACK}/fonts/Face-wght.ttf:`))).toContain('NOT a typeface by its bytes');
    expect(check(tree({ [FACE]: enc.encode('no face at all') }, undefined, { [PIECE]: sha(piece), [FACE]: sha(enc.encode('no face at all')) })).faults).toEqual([expect.stringContaining('its first bytes are no typeface\'s')]);
    const refused = signed('badmodel-5', { kind: 'webp' });
    const r = check(tree({ [PIECE]: refused }, [row(PIECE, named), row(FACE, said)], { [PIECE]: sha(refused), [FACE]: sha(face) }));
    expect(r.faults.length).toBeGreaterThan(0);
    expect(r.faults.every((f) => f.startsWith(`${PIECE}:`))).toBe(true);
    expect(r.faults.some((f) => f.includes('badmodel'))).toBe(true);
  });
});

// ---- R49 of kit/REQUESTS.md (the lead's mail of Dec 3, 2026, 6:11 AM MT): a licence's text beside a font is a
// text original, held by its sha256; no block, no row and no why-line are asked of it.
describe('a licence\'s text that ships beside a font', () => {
  const sha = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
  const enc = new TextEncoder();
  const FACE = `assets-src/part-one/fonts/Face-wght.${ENDINGS.font[0]!}`;
  const WORDS = 'assets-src/part-one/fonts/Face-OFL.txt';
  const face = Uint8Array.from([0, 1, 0, 0, 0, 12, 0, 128]);
  const words = enc.encode('Copyright the makers of the face.\nThis Font Software is licensed under a licence.\n');
  const said = `none: not generated. ${MARKS.noBlockSay}: a typeface`;
  const PACK = `${MARKS.shipped}/ui`;
  const shippedFace = `fonts/Face-wght.${ENDINGS.font[0]!}`;
  const tree = (over: Record<string, Uint8Array | string> = {}, licence = 'fonts/OFL.txt', originals: Record<string, string> = { [FACE]: sha(face), [WORDS]: sha(words) }) => sourceOf({
    'ASSETS.md': ledgerOf([row(FACE, said)]),
    [FACE]: face,
    [WORDS]: words,
    [`${PACK}/${shippedFace}`]: face,
    [`${PACK}/${licence}`]: words,
    [`${PACK}/${MARKS.pack}`]: JSON.stringify({
      packer: 'ui_kit', sheets: [{ file: shippedFace }, { file: licence }],
      frames: { 'face/whole': { sheet: 0, from: [FACE] }, 'licence/whole': { sheet: 1, from: [WORDS] } },
      sources: {}, originals,
    }),
    ...over,
  });
  const line = (r: { lines: string[] }, file: string) => r.lines.find((l) => l.startsWith(`${file}:`)) ?? '';

  it('tells a text by its bytes: some, whole UTF-8, no picture\'s and no typeface\'s', () => {
    expect(LICENCE_NAME.test('OFL.txt')).toBe(true);
    expect(isPlainText(words)).toBe(true);
    expect(isPlainText(enc.encode('Vollkorn, Grüße'))).toBe(true);
    expect(isPlainText(new Uint8Array(0))).toBe(false);
    expect(isPlainText(face)).toBe(false);
    expect(isPlainText(signed('model-a-1'))).toBe(false);
    expect(isPlainText(Uint8Array.from([0x61, 0xff, 0x62]))).toBe(false);
  });

  it('passes with no block, no row and no why-line: the sha256 as the pack holds it, the shipped file its copy', () => {
    const r = check(tree());
    expect(r.faults).toEqual([]);
    expect(line(r, `${PACK}/fonts/OFL.txt`)).toContain(`from ${WORDS} (sha256 as the row holds, a licence's text beside a font: no block and no row are asked of it, the shipped file its copy byte for byte)`);
    expect(r.texts).toEqual([{ path: WORDS, files: [`${PACK}/fonts/OFL.txt`], text: true, sha256: true, copies: true, faults: [] }]);
  });

  it('fails a text that is not the one the pack was written from, and a shipped licence that is not its copy', () => {
    const moved = check(tree({ [WORDS]: enc.encode('other words') }));
    expect(moved.faults.some((f) => f.startsWith(`${WORDS}: an original of ${PACK}/fonts/OFL.txt is not the file the row was written from`))).toBe(true);
    const cut = check(tree({ [`${PACK}/fonts/OFL.txt`]: words.subarray(0, words.length - 1) }));
    expect(cut.faults).toEqual([`${PACK}/fonts/OFL.txt: a licence that ships beside a font is not its original ${WORDS} byte for byte: a licence's text travels unchanged`]);
    expect(cut.texts[0]!.copies).toBe(false);
    const unheld = check(tree({}, 'fonts/OFL.txt', { [FACE]: sha(face) }));
    expect(unheld.faults).toEqual([expect.stringContaining(`names the original ${WORDS} (frame licence/whole) with no sha256 under \`originals\``)]);
    const gone = tree();
    const without = { paths: gone.paths.filter((p) => p !== WORDS), read: gone.read };
    expect(check(without).faults).toEqual([`${WORDS}: an original of ${PACK}/fonts/OFL.txt is not in the repo`]);
  });

  it('loosens nothing for a picture: one that ships under a licence\'s name fails by name', () => {
    const picture = signed('model-a-1');
    const r = check(tree({ [WORDS]: picture, [`${PACK}/fonts/OFL.txt`]: picture }, 'fonts/OFL.txt', { [FACE]: sha(face), [WORDS]: sha(picture) }));
    expect(r.faults).toEqual([expect.stringContaining(`${WORDS}: an original of ${PACK}/fonts/OFL.txt: a licence's original is a text, and its bytes are a picture's (png)`)]);
    expect(line(r, `${PACK}/fonts/OFL.txt`)).toContain('NOT a text by its bytes');
  });

  it('knows a licence by the build\'s rule alone: the same text under another name, or with no font beside it, is an original like any other', () => {
    // A name that is no licence's, beside the font: held as a picture's original would be, and it fails.
    const notes = check(tree({}, 'fonts/notes.txt'));
    expect(notes.texts).toEqual([]);
    expect(notes.faults.some((f) => f.startsWith(`${WORDS}: an original of ${PACK}/fonts/notes.txt carries no block`))).toBe(true);
    expect(notes.faults.some((f) => f.includes(`has no row in the table ${MARKS.pictures}`))).toBe(true);
    // A licence's name in a folder with no font.
    const alone = check(tree({}, 'words/OFL.txt'));
    expect(alone.texts).toEqual([]);
    expect(alone.faults.some((f) => f.startsWith(`${WORDS}: an original of ${PACK}/words/OFL.txt carries no block`))).toBe(true);
  });
});
