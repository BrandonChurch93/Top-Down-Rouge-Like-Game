// THE SCRIPT THAT LAYS THE PART OF THE STATUS MARKS (pipeline/art/dev/status-mark.mjs), held on a tree THE
// TEST MAKES: a list in the marks painter's form, two cuts and two references of the test's own bytes.
// tests/world/sheets/status-marks.test.ts holds the folder of the game to his files as they are, where every
// file agrees with his list; here every word of refusal is brought about, the check's faults, the laying
// itself, and the command as it is typed (the script's own bytes, copied into the test's tree beside a
// `pack.mjs` of two names, so that it lays THERE and never in the game's folder).
// No number of the game is typed: the sizes and the px a L here are the test's own.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { STATUS_MARK, laid, plan, write } from '../../../pipeline/art/dev/status-mark.mjs';
import { ROOT, SHARED_PACK } from '../../../pipeline/art/pack.mjs';

const sha256 = (bytes: Uint8Array | string): string => createHash('sha256').update(bytes).digest('hex');
const LIST = STATUS_MARK.list as string;
const PART = STATUS_MARK.part as string;
const HIS = dirname(LIST);
const SCRIPT = 'pipeline/art/dev/status-mark.mjs';

/** The test's files: two cuts and two references. No picture is read by the script, only bytes. */
const CUT_A = Buffer.from('the cut of a');
const CUT_B = Buffer.from('the cut of b, longer');
const REF_1 = Buffer.from('the first reference');
const REF_2 = Buffer.from('the second reference');
const [SUM_1, SUM_2] = [sha256(REF_1), sha256(REF_2)];
const PX = 7;

type Frame = { sheet: number; x: number; y: number; w: number; h: number; from?: unknown };
type His = { pxPerL?: unknown; sheets?: unknown; frames?: unknown; originals?: unknown };
/** The list as his script would write it for the test's files: `a` cut from one reference, `b` from both. */
const list = (): { pxPerL: number; sheets: { file: string; width: number; height: number; sha256: string }[]; frames: Record<string, Frame>; originals: Record<string, string> } => ({
  pxPerL: PX,
  sheets: [{ file: 'a.png', width: 3, height: 4, sha256: sha256(CUT_A) }, { file: 'b.png', width: 5, height: 6, sha256: sha256(CUT_B) }],
  frames: {
    'status-mark/a': { sheet: 0, x: 0, y: 0, w: 3, h: 4, from: [SUM_1] },
    'status-mark/b': { sheet: 1, x: 0, y: 0, w: 5, h: 6, from: [SUM_1, SUM_2] },
  },
  originals: { [SUM_1]: 'refs/one/r1.png', [SUM_2]: 'refs/two/r2.png' },
});
const FILES = (): Record<string, Buffer> => ({ [`${HIS}/a.png`]: CUT_A, [`${HIS}/b.png`]: CUT_B, 'refs/one/r1.png': REF_1, 'refs/two/r2.png': REF_2 });

const made: string[] = [];
afterAll(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });
const put = (root: string, rel: string, bytes: Buffer | string): void => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), bytes); };
/** A tree of the test's: his list (as text, or as a thing written the way his script writes it) and the files. */
const tree = (his: His | string = list(), files: Record<string, Buffer> = FILES()): string => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'status-mark-words-')));
  made.push(root);
  put(root, LIST, typeof his === 'string' ? his : `${JSON.stringify(his, null, 2)}\n`);
  for (const [rel, bytes] of Object.entries(files)) put(root, rel, bytes);
  return root;
};
/** Every file under a folder, by its path in it, in order. */
const under = (dir: string, at = ''): string[] => readdirSync(join(dir, at)).sort().flatMap((n) => (statSync(join(dir, at, n)).isDirectory() ? under(dir, at ? `${at}/${n}` : n) : [at ? `${at}/${n}` : n]));
/** What a folder holds: every file with its bytes. */
const holds = (dir: string): Record<string, string> => Object.fromEntries(under(dir).map((rel) => [rel, readFileSync(join(dir, rel)).toString('latin1')]));
/** The word the script refuses with, whole. */
const refusal = (his: His | string, files: Record<string, Buffer> = FILES()): string => {
  try { plan(tree(his, files)); } catch (e) { return (e as Error).message; }
  return 'NOT REFUSED';
};
const changed = (change: (l: ReturnType<typeof list>) => void): His => { const l = list(); change(l); return l; };

describe('the part the script lays from his list: the cuts by their looks, the references under original/, and part.json', () => {
  it('lays each cut as <look>.png and each reference once, in the list\'s order, byte for byte, with part.json last', () => {
    const files = plan(tree()) as Map<string, Buffer>;
    expect([...files.keys()]).toEqual(['a.png', 'original/r1.png', 'b.png', 'original/r2.png', 'part.json']);
    expect(files.get('a.png')!.equals(CUT_A)).toBe(true);
    expect(files.get('b.png')!.equals(CUT_B)).toBe(true);
    expect(files.get('original/r1.png')!.equals(REF_1)).toBe(true);
    expect(files.get('original/r2.png')!.equals(REF_2)).toBe(true);
  });

  it('writes part.json in the packer\'s form: the part by its folder\'s name, the shared pack, his px to one L by the word of the closer cut, the frames by their looks', () => {
    const text = (plan(tree()) as Map<string, Buffer>).get('part.json')!.toString('utf8');
    const part = JSON.parse(text) as { part: string; pack: string; size: { px: number; L: number; closer: string; pick: string }; anchor: string; alpha: string; frames: unknown[] };
    expect(text).toBe(`${JSON.stringify(part, null, 2)}\n`);
    expect(Object.keys(part)).toEqual(['part', 'pack', 'size', 'anchor', 'alpha', 'frames']);
    expect(part.part).toBe('status-mark');
    expect(PART.endsWith(`/${part.part}`)).toBe(true);
    expect(part.pack).toBe(SHARED_PACK);
    expect(Object.keys(part.size)).toEqual(['px', 'L', 'closer', 'pick']);
    expect(part.size.px).toBe(PX);
    // his px are the px of ONE L
    expect(part.size.L).toBe(1);
    expect(part.size.closer).toBe(STATUS_MARK.closer);
    expect(part.anchor).toBe('centre');
    expect(part.alpha).toBe('asis');
    // one reference: its path alone; more than one: the list of them, in his order
    expect(part.frames).toEqual([
      { name: 'a', file: 'a.png', from: 'original/r1.png' },
      { name: 'b', file: 'b.png', from: ['original/r1.png', 'original/r2.png'] },
    ]);
  });

  it('marks the pick of the size with his list and the line that holds the word, counted from one', () => {
    const root = tree();
    const at = readFileSync(join(root, LIST), 'utf8').split('\n').findIndex((l) => l.includes('"pxPerL"'));
    expect(at).toBeGreaterThan(0);
    const pick = (JSON.parse((plan(root) as Map<string, Buffer>).get('part.json')!.toString('utf8')) as { size: { pick: string } }).size.pick;
    expect(pick.startsWith(`${LIST} l.${at + 1}: `)).toBe(true);
    // the word moved down the list: the line follows it
    const lower = tree(`\n\n\n${JSON.stringify(list(), null, 2)}\n`);
    const lowerPick = (JSON.parse((plan(lower) as Map<string, Buffer>).get('part.json')!.toString('utf8')) as { size: { pick: string } }).size.pick;
    expect(lowerPick.startsWith(`${LIST} l.${at + 4}: `)).toBe(true);
  });

  it('says the same bytes on every reading, and reads no file but his list\'s', () => {
    const root = tree();
    const [one, two] = [plan(root) as Map<string, Buffer>, plan(root) as Map<string, Buffer>];
    expect([...two.entries()].map(([k, v]) => [k, sha256(v)])).toEqual([...one.entries()].map(([k, v]) => [k, sha256(v)]));
    expect(existsSync(join(root, PART))).toBe(false);
  });

  it('takes a reference two frames name as one file, and a frame of no listed size as no part of the game\'s', () => {
    // both frames cut from the one reference: it is laid once
    const files = plan(tree(changed((l) => { l.frames['status-mark/b']!.from = [SUM_1]; }))) as Map<string, Buffer>;
    expect([...files.keys()]).toEqual(['a.png', 'original/r1.png', 'b.png', 'part.json']);
  });
});

describe('the script refuses his list by name, and says what it found', () => {
  it('a list that is no JSON, or no { } of its own', () => {
    expect(refusal('{ "pxPerL": 7,')).toMatch(new RegExp(`^${LIST}: is not JSON \\(.+\\)$`));
    for (const text of ['null', '[]', '7', '"a list"']) expect(refusal(text), text).toBe(`${LIST}: holds no list (a { } with its "frames")`);
  });

  it('a list of no px a L', () => {
    for (const px of [undefined, 0, -PX, 'seven', null]) expect(refusal(changed((l) => { (l as His).pxPerL = px; })), String(px)).toBe(`${LIST}: no "pxPerL"`);
  });

  it('a list of no frame', () => {
    expect(refusal(changed((l) => { (l as His).frames = undefined; }))).toBe(`${LIST}: no frame`);
    expect(refusal(changed((l) => { (l as His).frames = {}; }))).toBe(`${LIST}: no frame`);
  });

  it('a frame that is not one of the part: another part\'s, one of no look, one of a name too long', () => {
    for (const name of ['fx-status/a', 'status-mark', 'status-mark/', 'status-mark/a/more']) {
      expect(refusal(changed((l) => { l.frames = { [name]: l.frames['status-mark/a']! }; })), name).toBe(`${LIST}: the frame ${name} is not one of the part status-mark`);
    }
  });

  it('a frame that is no { } of its own', () => {
    for (const f of [null, 5, 'a frame', [0]]) expect(refusal(changed((l) => { (l.frames as Record<string, unknown>)['status-mark/a'] = f; })), JSON.stringify(f)).toBe(`${LIST}: the frame status-mark/a is no { } of its own`);
  });

  it('a frame that names no sheet: the list has none, the number is past the last, the sheet is no { }', () => {
    expect(refusal(changed((l) => { (l as His).sheets = undefined; }))).toBe(`${LIST}: the frame status-mark/a names no sheet`);
    expect(refusal(changed((l) => { l.frames['status-mark/b']!.sheet = l.sheets.length; }))).toBe(`${LIST}: the frame status-mark/b names no sheet`);
    expect(refusal(changed((l) => { (l.sheets as unknown[])[1] = null; }))).toBe(`${LIST}: the frame status-mark/b names no sheet`);
    expect(refusal(changed((l) => { (l.sheets as unknown[])[1] = 5; }))).toBe(`${LIST}: the frame status-mark/b names no sheet`);
  });

  it('a sheet that names no file', () => {
    expect(refusal(changed((l) => { (l.sheets[0] as { file?: unknown }).file = undefined; }))).toBe(`${LIST}: the frame status-mark/a names a sheet of no file`);
    expect(refusal(changed((l) => { (l.sheets[0] as { file?: unknown }).file = 5; }))).toBe(`${LIST}: the frame status-mark/a names a sheet of no file`);
    expect(refusal(changed((l) => { (l.sheets[0] as { file?: unknown }).file = ''; }))).toBe(`${LIST}: the frame status-mark/a names a sheet of no file`);
  });

  it('a frame that is not its file whole: begun off the corner, or narrower, or shorter', () => {
    for (const key of ['x', 'y'] as const) expect(refusal(changed((l) => { l.frames['status-mark/a']![key] = 1; })), key).toBe(`${LIST}: the frame status-mark/a is not the whole of a.png`);
    for (const key of ['w', 'h'] as const) expect(refusal(changed((l) => { l.frames['status-mark/b']![key] -= 1; })), key).toBe(`${LIST}: the frame status-mark/b is not the whole of b.png`);
  });

  it('a cut that moved beside his list, by its path and both sums; a cut that is not there, by its path', () => {
    const moved = Buffer.from('a cut made anew');
    expect(refusal(list(), { ...FILES(), [`${HIS}/b.png`]: moved })).toBe(`${LIST}: ${HIS}/b.png is not the file the list names (sha256 ${sha256(moved)}, listed ${sha256(CUT_B)})`);
    const { [`${HIS}/a.png`]: gone, ...rest } = FILES();
    expect(gone).toBe(CUT_A);
    expect(refusal(list(), rest)).toMatch(/ENOENT.*assets-src\/marks\/status\/a\.png/);
  });

  it('a frame cut from a reference his list does not name: no "originals", none by that sum, or one of no path', () => {
    const word = `${LIST}: the frame status-mark/a is cut from ${SUM_1}, which the list's "originals" does not name`;
    expect(refusal(changed((l) => { (l as His).originals = undefined; }))).toBe(word);
    expect(refusal(changed((l) => { delete l.originals[SUM_1]; }))).toBe(word);
    expect(refusal(changed((l) => { (l.originals as Record<string, unknown>)[SUM_1] = 5; }))).toBe(word);
  });

  it('a reference that moved beside his list, by its path and both sums', () => {
    const moved = Buffer.from('a reference made anew');
    expect(refusal(list(), { ...FILES(), 'refs/two/r2.png': moved })).toBe(`${LIST}: refs/two/r2.png is not the reference the list names (sha256 ${sha256(moved)}, listed ${SUM_2})`);
  });

  it('two references of one name and other bytes: they would lie on one file of the folder', () => {
    const his = changed((l) => { l.originals[SUM_2] = 'refs/two/r1.png'; });
    expect(refusal(his, { ...FILES(), 'refs/two/r1.png': REF_2 })).toBe(`${LIST}: two references are named r1.png`);
  });

  it('a frame that names no reference it was cut from: no `from`, an empty one, or one that is no list', () => {
    for (const from of [undefined, [], 5, { 0: SUM_1 }, SUM_1]) {
      expect(refusal(changed((l) => { l.frames['status-mark/b']!.from = from; })), JSON.stringify(from)).toBe(`${LIST}: the frame status-mark/b names no reference it was cut from`);
    }
  });

  it('says the FIRST fault of the list, in the list\'s order, and lays nothing', () => {
    const root = tree(changed((l) => { l.frames['status-mark/a']!.x = 1; l.frames['status-mark/b']!.from = []; }));
    expect(() => plan(root)).toThrow(`${LIST}: the frame status-mark/a is not the whole of a.png`);
    expect(() => write(root)).toThrow(`${LIST}: the frame status-mark/a is not the whole of a.png`);
    expect(existsSync(join(root, PART))).toBe(false);
  });
});

describe('the laying: every file written, what the script does not lay taken out, the proofs left', () => {
  it('writes the folder as the plan says it, byte for byte, and hands the plan back', () => {
    const root = tree();
    const want = plan(root) as Map<string, Buffer>;
    const got = write(root) as Map<string, Buffer>;
    expect([...got.keys()]).toEqual([...want.keys()]);
    expect(holds(join(root, PART))).toEqual(Object.fromEntries([...want.entries()].map(([rel, bytes]) => [rel, bytes.toString('latin1')])));
    expect(under(join(root, PART))).toEqual(['a.png', 'b.png', 'original/r1.png', 'original/r2.png', 'part.json']);
    expect(laid(root)).toEqual([]);
  });

  it('lays over a folder that stands: a changed file is written anew, a file it does not lay is taken out, a proof is left as it is', () => {
    const root = tree();
    write(root);
    const dir = join(root, PART);
    const before = holds(dir);
    put(root, `${PART}/a.png`, 'an old cut');
    rmSync(join(dir, 'original/r2.png'));
    put(root, `${PART}/c.png`, 'a mark that is no more');
    put(root, `${PART}/original/r0.png`, 'a reference that is no more');
    put(root, `${PART}/proof/sheet.png`, 'a proof');
    put(root, `${PART}/proof/more/sheet.png`, 'a proof deeper');
    write(root);
    expect(holds(dir)).toEqual({ ...before, 'proof/sheet.png': 'a proof', 'proof/more/sheet.png': 'a proof deeper' });
    expect(laid(root)).toEqual([]);
  });

  it('lays the same bytes a second time', () => {
    const root = tree();
    write(root);
    const once = holds(join(root, PART));
    write(root);
    expect(holds(join(root, PART))).toEqual(once);
  });

  it('where his list is refused the folder is left as it stood', () => {
    const root = tree();
    write(root);
    put(root, `${PART}/c.png`, 'a mark that is no more');
    const before = holds(join(root, PART));
    put(root, `${HIS}/a.png`, 'a cut made anew');
    expect(() => write(root)).toThrow(`${HIS}/a.png is not the file the list names`);
    expect(holds(join(root, PART))).toEqual(before);
  });
});

describe('the check: one line a fault between the folder and what the script would lay', () => {
  const RUN = `(run node ${SCRIPT})`;
  it('a folder that is not there: one line, and the command that lays it', () => {
    expect(laid(tree())).toEqual([`${PART} is not there ${RUN}`]);
  });

  it('a file that is not there, a file of other bytes, and a file the script does not lay: each by its path, the plan\'s first and then the folder\'s in order', () => {
    const root = tree();
    write(root);
    rmSync(join(root, PART, 'b.png'));
    put(root, `${PART}/a.png`, 'an old cut');
    put(root, `${PART}/part.json`, '{}\n');
    put(root, `${PART}/z.png`, 'a mark that is no more');
    put(root, `${PART}/original/r0.png`, 'a reference that is no more');
    put(root, `${PART}/proofs.txt`, 'no proof: it lies beside the folder of the proofs');
    expect(laid(root)).toEqual([
      `${PART}/a.png is not the marks painter's file byte for byte ${RUN}`,
      `${PART}/b.png is not there`,
      `${PART}/part.json is not the marks painter's file byte for byte ${RUN}`,
      `${PART}/original/r0.png is no file this script lays`,
      `${PART}/proofs.txt is no file this script lays`,
      `${PART}/z.png is no file this script lays`,
    ]);
  });

  it('a proof in the folder is no fault, and the check writes nothing', () => {
    const root = tree();
    write(root);
    put(root, `${PART}/proof/sheet.png`, 'a proof');
    put(root, `${PART}/a.png`, 'an old cut');
    const before = holds(join(root, PART));
    expect(laid(root)).toEqual([`${PART}/a.png is not the marks painter's file byte for byte ${RUN}`]);
    expect(holds(join(root, PART))).toEqual(before);
  });

  it('where his list is refused the check says his word and no line of its own', () => {
    expect(() => laid(tree(changed((l) => { (l as His).pxPerL = 0; })))).toThrow(`${LIST}: no "pxPerL"`);
  });
});

describe('the command as it is typed', () => {
  /** The test's tree with the script's own bytes in it, beside a `pack.mjs` that says the tree and the shared pack's name. */
  const withScript = (): string => {
    const root = tree();
    put(root, SCRIPT, readFileSync(join(ROOT, SCRIPT)));
    put(root, 'pipeline/art/pack.mjs', `export const ROOT = ${JSON.stringify(root)};\nexport const SHARED_PACK = ${JSON.stringify(SHARED_PACK)};\n`);
    return root;
  };
  const run = (root: string, ...flags: string[]): { status: number | null; out: string; err: string } => {
    const ran = spawnSync(process.execPath, [SCRIPT, ...flags], { cwd: root, encoding: 'utf8' });
    return { status: ran.status, out: ran.stdout, err: ran.stderr };
  };

  it('with no flag lays the folder and says a line a file (its bytes, the start of its sha256) and the sum', () => {
    const root = withScript();
    const want = plan(root) as Map<string, Buffer>;
    const ran = run(root);
    expect(ran.err).toBe('');
    expect(ran.status).toBe(0);
    const lines = [...want.entries()].map(([rel, bytes]) => `status-mark: ${PART}/${rel}  ${bytes.length} bytes  ${sha256(bytes).slice(0, 12)}`);
    const sum = [...want.values()].reduce((n, b) => n + b.length, 0);
    expect(ran.out).toBe(`${lines.join('\n')}\nstatus-mark: ${want.size} files, ${sum} bytes; then: npm run art\n`);
    expect(laid(root)).toEqual([]);
  }, 60_000);

  it('with --check on a laid folder says so, exits 0 and writes nothing', () => {
    const root = withScript();
    write(root);
    const stamps = (): number[] => under(join(root, PART)).map((rel) => statSync(join(root, PART, rel)).mtimeMs);
    const before = stamps();
    const ran = run(root, '--check');
    expect(ran).toEqual({ status: 0, out: `status-mark: ${PART} is as the marks painter's cut lays it\n`, err: '' });
    expect(stamps()).toEqual(before);
  }, 60_000);

  it('with --check on a folder that is not laid says a line a fault on the error stream, exits 1 and lays nothing', () => {
    const root = withScript();
    const none = run(root, '--check');
    expect(none).toEqual({ status: 1, out: '', err: `status-mark: ${PART} is not there (run node ${SCRIPT})\n` });
    expect(existsSync(join(root, PART))).toBe(false);
    write(root);
    put(root, `${PART}/a.png`, 'an old cut');
    put(root, `${PART}/z.png`, 'a mark that is no more');
    const two = run(root, '--check');
    expect(two).toEqual({ status: 1, out: '', err: `status-mark: ${PART}/a.png is not the marks painter's file byte for byte (run node ${SCRIPT})\nstatus-mark: ${PART}/z.png is no file this script lays\n` });
    expect(readFileSync(join(root, PART, 'a.png'), 'utf8')).toBe('an old cut');
    expect(existsSync(join(root, PART, 'z.png'))).toBe(true);
  }, 60_000);

  it('with --check on the game\'s own folder: laid, and nothing written', () => {
    const dir = join(ROOT, PART);
    const stamps = (): number[] => under(dir).map((rel) => statSync(join(dir, rel)).mtimeMs);
    const before = stamps();
    const ran = run(ROOT, '--check');
    expect(ran).toEqual({ status: 0, out: `status-mark: ${PART} is as the marks painter's cut lays it\n`, err: '' });
    expect(stamps()).toEqual(before);
  }, 60_000);
});
