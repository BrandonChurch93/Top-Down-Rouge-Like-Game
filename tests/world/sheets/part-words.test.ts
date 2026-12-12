// THE WORDS A PAINTER MEETS WHEN A part.json IS NOT AS THE PACK READS IT (pipeline/art/pack.mjs, readPart; and
// the three lists of pipeline/art/held.json: heldOf, passedOf, closerWaitsOf). The game's own parts are all
// well written, so no test of the packs ever heard one of these words; here each is brought about, on a tree
// THE TEST MAKES (a folder of one part, its own settings, windows and held.json), and what a well written
// part reads to is held field by field.
// No number of the game is typed: every size, setting and window here is the test's own.
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { buildAll, closeView, closerWaitsOf, heldOf, passedOf, readPart, sharpest } from '../../../pipeline/art/pack.mjs';

type Json = Record<string, unknown>;
type FrameRead = { from: string[]; name: string; src: string; cols: number; rows: number; isSheet: boolean; names: string[]; alone: boolean; opaque: boolean; anchor: unknown; lossy: number; repeat: unknown; lies?: string; top?: number[] };
type LookRead = { kind: string; look: string; form: string; part: string; sets: Record<string, string[]>; ticksPerFrame?: number; faces?: string; picture?: number };
type PartRead = { name: string; dir: string; folder: string; pack: string; px: number; sizeL: number | null; unitL: number | null; setting: string | null; upTo: number; closer: number; closerBy: string | null; alpha: string; edge?: string; frames: FrameRead[]; looks: LookRead[]; held: Json[]; manifest: string };
type Read = { part: PartRead | null; faults: string[] };

/** The test's settings: lengths in L, a time, starts of the view (a plain number, a list), and what the windows' sum reads. */
const BODY_L = 0.5;
const BIG_L = 2;
const SMALL_L = 0.25;
const START = 0.5;
const STARTS = [0.8, 0.25];
const SETTINGS = {
  view_area_L2: { kind: 'number', value: 100 }, view_min_aspect: { kind: 'number', value: 1 }, view_max_aspect: { kind: 'number', value: 2 },
  body_L: { kind: 'number', unit: 'L', value: BODY_L }, big_L: { kind: 'number', unit: 'L', value: BIG_L }, small_L: { kind: 'number', unit: 'L', value: SMALL_L },
  wait_s: { kind: 'number', unit: 's', value: 3 }, lengths: { kind: 'list', of: 'number', unit: 'L', value: [1, 2] },
  start: { kind: 'number', value: START }, starts: { kind: 'list', of: 'number', value: STARTS }, over_one: { kind: 'number', value: 2 }, start_L: { kind: 'number', unit: 'L', value: START },
};
const WINDOWS = { windows: { wide: { width: 200, height: 100 } } };
const PX = 40;

/** A part well written: one file, one sheet of four cells, one reference for the part, one look of two sets. */
const good = (): Json => ({
  part: 'thing', pack: 'la1', size: { px: PX, setting: 'body_L' }, from: 'original/take.png',
  frames: [{ name: 'a', file: 'a.png' }, { name: 'walk', sheet: 'walk.png', grid: '2x2' }],
  looks: [{ kind: 'enemy', look: 'thing', form: '*', sets: { still: ['a'], walk: ['walk_0', 'walk_1', 'walk_2', 'walk_3'] } }],
});
const FILES = ['a.png', 'walk.png', 'b.png', 'A.PNG', 'original/take.png', 'original/other.png'];

const made: string[] = [];
afterAll(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });
const put = (root: string, rel: string, text: string): void => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), text); };
type Tree = { held?: unknown; folder?: string; text?: string; windows?: unknown };
/** A tree of the test's with one part's folder; `held`: what pipeline/art/held.json holds (none: no file). */
const tree = (manifest: unknown, { held, folder = 'thing', text, windows = WINDOWS }: Tree = {}): { root: string; dir: string } => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'part-words-')));
  made.push(root);
  put(root, 'src/data/settings.json', JSON.stringify(SETTINGS));
  put(root, 'config/showcase.json', JSON.stringify(windows));
  if (held !== undefined) put(root, 'pipeline/art/held.json', typeof held === 'string' ? held : JSON.stringify(held));
  const dir = join(root, 'assets-src', folder);
  put(root, `assets-src/${folder}/part.json`, text ?? JSON.stringify(manifest));
  for (const f of FILES) put(root, `assets-src/${folder}/${f}`, 'a picture');
  return { root, dir };
};
const read = (manifest: unknown, opts: Tree = {}): Read => { const { root, dir } = tree(manifest, opts); return readPart(dir, root) as Read; };
const changed = (change: (m: Json) => void): Json => { const m = good(); change(m); return m; };
const frame = (m: Json, i: number): Json => (m.frames as Json[])[i]!;
const look = (m: Json): Json => (m.looks as Json[])[0]!;
const size = (m: Json): Json => m.size as Json;
/** The faults of a part, each without the manifest's path before it (a fault of another file keeps its own). */
const words = (manifest: unknown, opts: Tree = {}): string[] => {
  const at = `assets-src/${opts.folder ?? 'thing'}/part.json: `;
  return read(manifest, opts).faults.map((f) => { expect(f.startsWith(at) || f.startsWith('pipeline/art/held.json'), f).toBe(true); return f.startsWith(at) ? f.slice(at.length) : f; });
};
const wordsOf = (change: (m: Json) => void, opts: Tree = {}): string[] => words(changed(change), opts);
const round = (v: number): number => Math.round(v * 1e6) / 1e6;

describe('a part well written reads to what the pack cuts by', () => {
  it('no fault; the part by its folder, its pack, its size in L by the setting, and each frame and look as the pack takes them', () => {
    const { root, dir } = tree(good());
    const r = readPart(dir, root) as Read;
    expect(r.faults).toEqual([]);
    const from = ['original/take.png'];
    expect(r.part).toEqual({
      name: 'thing', dir, folder: 'assets-src/thing', pack: 'la1', px: PX, sizeL: BODY_L, unitL: BODY_L, setting: 'body_L', upTo: 1, closer: 1, closerBy: null, alpha: 'clean',
      frames: [
        { from, name: 'a', src: 'a.png', cols: 1, rows: 1, isSheet: false, names: ['a'], alone: false, opaque: false, anchor: 'centre', lossy: 0, repeat: false, lies: undefined, top: undefined },
        { from, name: 'walk', src: 'walk.png', cols: 2, rows: 2, isSheet: true, names: ['walk_0', 'walk_1', 'walk_2', 'walk_3'], alone: false, opaque: false, anchor: 'centre', lossy: 0, repeat: false, lies: undefined, top: undefined },
      ],
      looks: [{ kind: 'enemy', look: 'thing', form: '*', part: 'thing', sets: { still: ['thing/a'], walk: ['thing/walk_0', 'thing/walk_1', 'thing/walk_2', 'thing/walk_3'] } }],
      held: [], manifest: join(dir, 'part.json'),
    });
  });

  it('the size: a setting times `times`; or `L` typed by hand with its pick, and then no setting', () => {
    const TIMES = 3;
    const timed = read(changed((m) => { size(m).times = TIMES; }));
    expect(timed.faults).toEqual([]);
    expect([timed.part!.sizeL, timed.part!.unitL, timed.part!.setting]).toEqual([BODY_L * TIMES, BODY_L, 'body_L']);
    const HAND = 1.5;
    const hand = read(changed((m) => { m.size = { px: PX, L: HAND, pick: 'the plan, its file and line' }; }));
    expect(hand.faults).toEqual([]);
    expect([hand.part!.sizeL, hand.part!.unitL, hand.part!.setting]).toEqual([HAND, null, null]);
    // above 0 is all that is asked of the px and of the times: one source pixel is a size, and a part of the setting is a times
    const ONE_PX = 1;
    const PART_OF = 0.5;
    const least = read(changed((m) => { Object.assign(size(m), { px: ONE_PX, times: PART_OF }); }));
    expect(least.faults).toEqual([]);
    expect([least.part!.px, least.part!.sizeL, least.part!.unitL]).toEqual([ONE_PX, BODY_L * PART_OF, BODY_L]);
  });

  it('the words a part may say: the anchor (the frame\'s before the part\'s), the alpha, and a part made by code that names no reference', () => {
    const r = read(changed((m) => { m.anchor = 'feet'; m.alpha = 'asis'; frame(m, 1).anchor = [3, 4]; }));
    expect(r.faults).toEqual([]);
    expect(r.part!.alpha).toBe('asis');
    expect(r.part!.frames.map((f) => f.anchor)).toEqual(['feet', [3, 4]]);
    for (const anchor of ['feet', 'centre', [0, 0]]) expect(wordsOf((m) => { m.anchor = anchor; })).toEqual([]);
    for (const alpha of ['clean', 'asis']) expect(wordsOf((m) => { m.alpha = alpha; })).toEqual([]);
    const code = read(changed((m) => { m.made = 'code'; delete m.from; }));
    expect(code.faults).toEqual([]);
    expect(code.part!.frames.map((f) => f.from)).toEqual([[], []]);
  });

  it('the references: the part\'s for every frame that names none, a frame\'s own before it, one or a list', () => {
    const r = read(changed((m) => { m.from = ['original/take.png', 'original/other.png']; frame(m, 1).from = 'original/other.png'; }));
    expect(r.faults).toEqual([]);
    expect(r.part!.frames.map((f) => f.from)).toEqual([['original/take.png', 'original/other.png'], ['original/other.png']]);
    // none on the part and one on each frame
    expect(wordsOf((m) => { delete m.from; frame(m, 0).from = 'original/take.png'; frame(m, 1).from = ['original/other.png']; })).toEqual([]);
  });

  it('a frame\'s own words: alone, opaque, lossy, repeat, lies and top are carried as written; a PNG by any case of its ending', () => {
    const r = read(changed((m) => {
      m.alpha = 'asis';
      m.frames = [
        { name: 'tile', file: 'a.png', alone: true, opaque: true, lossy: 80, repeat: true },
        { name: 'run', file: 'b.png', alone: true, opaque: true, repeat: 'x' },
        { name: 'gap', file: 'A.PNG', alone: true, repeat: 'y' },
        { name: 'post', file: 'walk.png', lies: 'stands', top: [0, 0.5, 1] },
        { name: 'slab', file: 'walk.png', lies: 'flat' },
      ];
      m.looks = [];
    }));
    expect(r.faults).toEqual([]);
    expect(r.part!.frames.map((f) => [f.name, f.src, f.alone, f.opaque, f.lossy, f.repeat, f.lies, f.top])).toEqual([
      ['tile', 'a.png', true, true, 80, true, undefined, undefined],
      ['run', 'b.png', true, true, 0, 'x', undefined, undefined],
      ['gap', 'A.PNG', true, false, 0, 'y', undefined, undefined],
      ['post', 'walk.png', false, false, 0, false, 'stands', [0, 0.5, 1]],
      ['slab', 'walk.png', false, false, 0, false, 'flat', undefined],
    ]);
    for (const lossy of [1, 100]) expect(wordsOf((m) => { Object.assign(frame(m, 0), { alone: true, opaque: true, lossy }); })).toEqual([]);
  });

  it('a look\'s own words: ticks a frame above 0, faces left, a further picture from the second on; any other is not carried', () => {
    const r = read(changed((m) => { m.looks = [{ ...look(m), ticksPerFrame: 6, faces: 'left', picture: 2 }, { ...look(m), look: 'other', ticksPerFrame: 0, faces: 'right', picture: 1 }, { ...look(m), look: 'third', picture: 2.5 }, { ...look(m), look: 'fourth', ticksPerFrame: 1 }]; }));
    expect(r.faults).toEqual([]);
    const sets = { still: ['thing/a'], walk: ['thing/walk_0', 'thing/walk_1', 'thing/walk_2', 'thing/walk_3'] };
    expect(r.part!.looks).toEqual([
      { kind: 'enemy', look: 'thing', form: '*', part: 'thing', sets, ticksPerFrame: 6, faces: 'left', picture: 2 },
      { kind: 'enemy', look: 'other', form: '*', part: 'thing', sets },
      { kind: 'enemy', look: 'third', form: '*', part: 'thing', sets },
      // one tick a frame is above 0: carried
      { kind: 'enemy', look: 'fourth', form: '*', part: 'thing', sets, ticksPerFrame: 1 },
    ]);
    // a part of no look is a part
    expect(wordsOf((m) => { delete m.looks; })).toEqual([]);
  });

  it('the baked edge: said, it is carried; not said, it is not there', () => {
    expect(read(changed((m) => { m.edge = 'baked'; })).part!.edge).toBe('baked');
    expect('edge' in read(good()).part!).toBe(false);
  });
});

describe('the manifest is refused by its path and the fault', () => {
  it('a file that is no JSON: the parser\'s word after the path, and no part', () => {
    const r = read(null, { text: '{ "part": "thing", ' });
    expect(r.part).toBeNull();
    expect(r.faults).toHaveLength(1);
    expect(r.faults[0]).toMatch(/^assets-src\/thing\/part\.json: .+/);
  });

  it('a file that holds no { } of its own: one word, and no part', () => {
    for (const text of ['null', '[]', '5', '"a part"']) {
      const r = read(null, { text });
      expect(r, text).toEqual({ part: null, faults: ['assets-src/thing/part.json: holds no manifest (a { } with "part", "pack", "size" and "frames")'] });
    }
  });

  it('the part\'s name is the folder\'s, and the folder\'s is small letters, digits, - and _', () => {
    expect(wordsOf((m) => { m.part = 'other'; })).toEqual(['"part" is "other"; it must be the folder\'s name, "thing"']);
    expect(wordsOf((m) => { delete m.part; })).toEqual(['"part" is undefined; it must be the folder\'s name, "thing"']);
    for (const folder of ['Thing', 'a thing', '-thing', '_thing']) {
      expect(words(changed((m) => { m.part = folder; m.looks = []; }), { folder }), folder).toEqual([`the folder's name "${folder}" must be small letters, digits, - and _`]);
    }
    for (const folder of ['thing-2', '2_thing']) expect(words(changed((m) => { m.part = folder; }), { folder }), folder).toEqual([]);
  });

  it('the pack: a name of small letters', () => {
    const word = '"pack" must name the sheets it goes to, e.g. "la1" or "common"';
    for (const pack of [undefined, 5, '', 'LA1', 'la 1']) expect(wordsOf((m) => { m.pack = pack; }), String(pack)).toEqual([word]);
  });

  it('the size: its px, then a setting that is a length in L or an L with its pick', () => {
    const px = '"size" must hold "px", the count of source pixels that stands for the size';
    for (const s of [undefined, null, 'big', {}, { px: 0, setting: 'body_L' }, { px: -PX, setting: 'body_L' }, { px: 'forty', setting: 'body_L' }, { px: String(PX), setting: 'body_L' }]) expect(wordsOf((m) => { m.size = s; }), JSON.stringify(s)).toEqual([px]);
    for (const setting of ['no_such', 'wait_s', 'lengths', 'start']) expect(wordsOf((m) => { size(m).setting = setting; }), setting).toEqual([`"size.setting" ${setting} is no length in L of src/data/settings.json`]);
    for (const times of [0, -1, 'twice', '2']) expect(wordsOf((m) => { size(m).times = times; }), String(times)).toEqual(['"size.times" must be above 0']);
    const pick = '"size.L" is a value typed by hand: "size.pick" must say why, with the file and the line';
    for (const p of [undefined, '', '   ', 5]) expect(wordsOf((m) => { m.size = { px: PX, L: 1, pick: p }; }), String(p)).toEqual([pick]);
    const either = '"size" must hold "setting" (a name of src/data/settings.json, unit L) or "L" with "pick"';
    for (const s of [{ px: PX }, { px: PX, L: 0, pick: 'why' }, { px: PX, L: -1, pick: 'why' }, { px: PX, L: '1', pick: 'why' }, { px: PX, setting: 5 }]) expect(wordsOf((m) => { m.size = s; }), JSON.stringify(s)).toEqual([either]);
  });

  it('the anchor, the alpha and the word of a part made by code', () => {
    for (const anchor of ['left', 5, [1], [1, '2'], [1, 2, 3], null]) expect(wordsOf((m) => { m.anchor = anchor; }), JSON.stringify(anchor)).toEqual(['"anchor" must be "feet", "centre" or [x, y] in pixels of the source']);
    for (const alpha of ['dirty', true, null]) expect(wordsOf((m) => { m.alpha = alpha; }), String(alpha)).toEqual(['"alpha" must be "clean" or "asis"']);
    expect(wordsOf((m) => { m.made = 'hand'; })).toEqual(['"made" may only be "code": a part no generated picture stands behind']);
    expect(wordsOf((m) => { m.made = 'code'; })).toEqual(['a part "made" by "code" names no "from"']);
  });

  it('a reference of the part: a file inside the folder, and there', () => {
    const none = (name: string): string => `the frame ${name} names no "from": the tool's untouched file it was made from (e.g. "original/take.png"), on the frame or on the part; a part made by code says "made": "code"`;
    for (const from of [5, '../take.png', 'original/../../take.png', '/original/take.png', null]) {
      expect(wordsOf((m) => { m.from = from; }), String(from)).toEqual([`the part: "from" ${JSON.stringify(from)} must be a file inside the part's folder`, none('a'), none('walk')]);
    }
    expect(wordsOf((m) => { m.from = 'original/none.png'; })).toEqual(['the part: "from" names assets-src/thing/original/none.png, which is not there', none('a'), none('walk')]);
    // one of two is not there: the other stands for the frames
    expect(wordsOf((m) => { m.from = ['original/none.png', 'original/take.png']; })).toEqual(['the part: "from" names assets-src/thing/original/none.png, which is not there']);
    // no reference anywhere
    expect(wordsOf((m) => { delete m.from; })).toEqual([none('a'), none('walk')]);
    // a frame's own, refused: by the frame's name, and the part's does not stand in for it
    expect(wordsOf((m) => { frame(m, 0).from = 'original/none.png'; })).toEqual(['the frame a: "from" names assets-src/thing/original/none.png, which is not there', none('a')]);
    expect(wordsOf((m) => { frame(m, 1).from = ['/x.png']; })).toEqual(['the frame walk: "from" "/x.png" must be a file inside the part\'s folder', none('walk')]);
  });

  it('the frames: one at least', () => {
    for (const frames of [undefined, [], {}, 'a.png']) expect(wordsOf((m) => { m.frames = frames; m.looks = []; }), JSON.stringify(frames)).toEqual(['"frames" must name at least one frame']);
  });

  it('a frame: a { } of its own, with a name, one file or one sheet, a PNG inside the folder that is there', () => {
    const others = (m: Json): void => { m.looks = []; };
    for (const f of [null, 5, 'a.png', ['a']]) expect(wordsOf((m) => { (m.frames as unknown[])[0] = f; others(m); }), JSON.stringify(f)).toEqual(['a frame is no { } of its own (with its "name" and its "file" or "sheet")']);
    for (const name of [undefined, 5, '', 'A', 'a b', '-a']) expect(wordsOf((m) => { frame(m, 0).name = name; others(m); }), String(name)).toEqual([`a frame's "name" ${JSON.stringify(name)} must be small letters, digits, - and _`]);
    // a frame of a refused name is no frame of the part
    expect(read(changed((m) => { frame(m, 0).name = 'A'; others(m); })).part!.frames.map((f) => f.name)).toEqual(['walk']);
    const one = 'the frame a must name one "file" or one "sheet"';
    expect(wordsOf((m) => { delete frame(m, 0).file; others(m); })).toEqual([one]);
    expect(wordsOf((m) => { frame(m, 0).file = 5; others(m); })).toEqual([one]);
    expect(wordsOf((m) => { frame(m, 0).sheet = 'walk.png'; others(m); })).toEqual([one]);
    for (const file of ['a.jpg', 'a', 'a.png.txt', '../a.png', 'x/../../a.png', '/a.png']) expect(wordsOf((m) => { frame(m, 0).file = file; others(m); }), file).toEqual([`the frame a: "${file}" must be a PNG inside the part's folder`]);
    expect(wordsOf((m) => { frame(m, 0).file = 'none.png'; others(m); })).toEqual(['the frame a: there is no file assets-src/thing/none.png']);
    // the file is read before the sheet: an empty one beside a sheet is refused as the file it is
    expect(wordsOf((m) => { Object.assign(frame(m, 0), { file: '', sheet: 'walk.png', grid: '2x2' }); others(m); })).toEqual(['the frame a: "" must be a PNG inside the part\'s folder']);
    for (const anchor of ['left', [1], 5]) expect(wordsOf((m) => { frame(m, 0).anchor = anchor; }), JSON.stringify(anchor)).toEqual(['the frame a: "anchor" must be "feet", "centre" or [x, y]']);
    // a frame that is refused is no frame: a look that names it says so too
    expect(wordsOf((m) => { frame(m, 0).file = 'none.png'; })).toEqual(['the frame a: there is no file assets-src/thing/none.png', 'the look thing: the set still names the frame a, which "frames" does not make']);
  });

  it('a sheet of cells: its grid, columns by rows, and no `alone`', () => {
    const others = (m: Json): void => { m.looks = []; };
    for (const grid of [undefined, '4', 'x2', '0x2', '2x0', 'axb', '2x2x2', ' 2x2', 22]) expect(wordsOf((m) => { frame(m, 1).grid = grid; others(m); }), String(grid)).toEqual(['the frame walk: a "sheet" needs "grid", columns by rows, e.g. "4x2"']);
    expect(wordsOf((m) => { frame(m, 1).alone = true; })).toEqual(['the frame walk: "alone" is for one "file", not for a "sheet"']);
    const r = read(changed((m) => { frame(m, 1).grid = '3x1'; (look(m).sets as Json).walk = ['walk_0', 'walk_2']; }));
    expect(r.faults).toEqual([]);
    expect([r.part!.frames[1]!.cols, r.part!.frames[1]!.rows, r.part!.frames[1]!.names]).toEqual([3, 1, ['walk_0', 'walk_1', 'walk_2']]);
  });

  it('lossy: a quality from 1 to 100, for an alone, opaque file only', () => {
    const word = 'the frame a: "lossy" is a quality from 1 to 100, for an "alone", "opaque" file only';
    for (const f of [{ lossy: 80 }, { alone: true, lossy: 80 }, { opaque: true, lossy: 80 }, { alone: true, opaque: true, lossy: 0 }, { alone: true, opaque: true, lossy: 101 }, { alone: true, opaque: true, lossy: 80.5 }, { alone: true, opaque: true, lossy: '80' }]) {
      expect(wordsOf((m) => { Object.assign(frame(m, 0), f); }), JSON.stringify(f)).toEqual([word]);
    }
  });

  it('repeat: true or an axis on an alone, opaque file; an axis alone on an alone file that is not opaque, where the part says its alpha is as it is', () => {
    const begins = 'the frame a: "repeat" is true, for an "alone", "opaque" file only';
    const refused: [Json, string | undefined][] = [
      [{ repeat: true }, undefined], [{ alone: true, repeat: true }, undefined], [{ opaque: true, repeat: true }, undefined],
      [{ alone: true, opaque: true, repeat: 'z' }, undefined], [{ alone: true, opaque: true, repeat: false }, undefined],
      [{ alone: true, repeat: 'x' }, undefined], [{ alone: true, repeat: 'x' }, 'clean'], [{ alone: true, repeat: true }, 'asis'], [{ repeat: 'y' }, 'asis'],
    ];
    for (const [f, alpha] of refused) {
      const got = wordsOf((m) => { Object.assign(frame(m, 0), f); if (alpha) m.alpha = alpha; });
      expect(got, JSON.stringify([f, alpha])).toHaveLength(1);
      expect(got[0]!.startsWith(begins), JSON.stringify([f, alpha])).toBe(true);
    }
    // what is refused is not carried as a repeat
    expect(read(changed((m) => { Object.assign(frame(m, 0), { alone: true, opaque: true, repeat: 'z' }); })).part!.frames[0]!.repeat).toBe(false);
  });

  it('a frame\'s name stands once: a file\'s, and each cell\'s of a sheet', () => {
    expect(wordsOf((m) => { (m.frames as Json[]).push({ name: 'a', file: 'b.png' }); })).toEqual(['the frame name a stands twice']);
    expect(wordsOf((m) => { (m.frames as Json[]).push({ name: 'walk_2', file: 'b.png' }); })).toEqual(['the frame name walk_2 stands twice']);
    expect(wordsOf((m) => { (m.frames as Json[]).unshift({ name: 'walk_0', file: 'b.png' }, { name: 'walk_3', file: 'b.png' }); })).toEqual(['the frame name walk_0 stands twice', 'the frame name walk_3 stands twice']);
  });

  it('what stands and what lies flat: the word, the tops of a frame that stands, and neither on a sheet of cells', () => {
    for (const lies of ['up', true, null]) expect(wordsOf((m) => { frame(m, 0).lies = lies; }), String(lies)).toEqual(['the frame a: "lies" is "flat" or "stands"']);
    const top = 'the frame a: "top" is a list of shares from 0 to 1, on a frame that says "lies": "stands"';
    for (const f of [{ top: [0.5] }, { lies: 'flat', top: [0.5] }, { lies: 'stands', top: [] }, { lies: 'stands', top: 0.5 }, { lies: 'stands', top: [1.5] }, { lies: 'stands', top: [-0.1] }, { lies: 'stands', top: [0.5, '1'] }]) {
      expect(wordsOf((m) => { Object.assign(frame(m, 0), f); }), JSON.stringify(f)).toEqual([top]);
    }
    const cells = 'the frame walk: a sheet of cells says no "lies" and no "top" (one picture a frame)';
    expect(wordsOf((m) => { frame(m, 1).lies = 'flat'; })).toEqual([cells]);
    expect(wordsOf((m) => { Object.assign(frame(m, 1), { lies: 'stands', top: [1] }); })).toEqual([cells]);
    expect(wordsOf((m) => { frame(m, 1).top = [1]; })).toEqual([top.replace('the frame a:', 'the frame walk:'), cells]);
  });

  it('the looks: a list where they are said; a look a { } of its own, of a kind of the world\'s, with its look and form, and sets of frames the part makes', () => {
    for (const looks of [{}, 'thing', 5, null]) expect(wordsOf((m) => { m.looks = looks; }), JSON.stringify(looks)).toEqual(['"looks" is a list of looks, or is not said']);
    for (const l of [null, 5, 'thing', []]) expect(wordsOf((m) => { m.looks = [l]; }), JSON.stringify(l)).toEqual(['a look is no { } of its own (with its "kind", "look", "form" and "sets")']);
    for (const kind of [undefined, 'monster', 'Enemy', 5]) expect(wordsOf((m) => { look(m).kind = kind; }), String(kind)).toEqual([`a look's "kind" ${JSON.stringify(kind)} is no kind of src/contracts/world.ts`]);
    const both = 'a look needs "look" and "form" ("*" for every one)';
    expect(wordsOf((m) => { delete look(m).look; })).toEqual([both]);
    expect(wordsOf((m) => { delete look(m).form; })).toEqual([both]);
    expect(wordsOf((m) => { look(m).form = 5; })).toEqual([both]);
    for (const list of [[], 'a', null, 5]) expect(wordsOf((m) => { (look(m).sets as Json).still = list; }), JSON.stringify(list)).toEqual(['the look thing: the set still is empty']);
    expect(wordsOf((m) => { (look(m).sets as Json).still = ['a', 'none', 'walk']; })).toEqual([
      'the look thing: the set still names the frame none, which "frames" does not make',
      // a sheet's own name is no frame: its cells are
      'the look thing: the set still names the frame walk, which "frames" does not make',
    ]);
    for (const sets of [undefined, {}, null]) expect(wordsOf((m) => { look(m).sets = sets; }), JSON.stringify(sets)).toEqual(['the look thing names no set of frames']);
    expect(wordsOf((m) => { look(m).sets = { still: [] }; })).toEqual(['the look thing: the set still is empty', 'the look thing names no set of frames']);
  });

  it('the word of the baked edge: that word or none, and then no frame that is an edge of its own', () => {
    for (const edge of ['drawn', true, null]) expect(wordsOf((m) => { m.edge = edge; }), String(edge)).toEqual([`"edge" is "baked", or is not said (it reads ${JSON.stringify(edge)})`]);
    expect(wordsOf((m) => { m.edge = 'baked'; (m.frames as Json[]).push({ name: 'edge-a', file: 'b.png' }); })).toEqual(['the frame edge-a: a part whose "edge" is "baked" lists no frame named edge-... (its edge is in the key)']);
    // a part that does not say the word may list its edges
    expect(wordsOf((m) => { (m.frames as Json[]).push({ name: 'edge-a', file: 'b.png' }); })).toEqual([]);
  });

  it('says every fault of a manifest, in the manifest\'s order', () => {
    expect(wordsOf((m) => { m.part = 'other'; m.pack = 'LA1'; m.alpha = 'dirty'; frame(m, 0).lies = 'up'; frame(m, 1).grid = '2'; look(m).kind = 'monster'; m.edge = 'drawn'; })).toEqual([
      '"part" is "other"; it must be the folder\'s name, "thing"',
      '"pack" must name the sheets it goes to, e.g. "la1" or "common"',
      '"alpha" must be "clean" or "asis"',
      'the frame a: "lies" is "flat" or "stands"',
      'the frame walk: a "sheet" needs "grid", columns by rows, e.g. "4x2"',
      'a look\'s "kind" "monster" is no kind of src/contracts/world.ts',
      '"edge" is "drawn", or is not said (it reads "drawn")'.replace('"edge" is "drawn"', '"edge" is "baked"'),
    ]);
  });

  it('a part with a fault is still handed back, so that the check can name it', () => {
    const r = read(changed((m) => { m.pack = 'LA1'; }));
    expect(r.faults).toHaveLength(1);
    expect(r.part!.name).toBe('thing');
  });
});

describe('a picture drawn larger than its size, and the word of the closer cut', () => {
  const pxPerL = (): number => (sharpest(tree(good()).root) as { pxPerL: number }).pxPerL;

  it('upTo: a length in L beside the setting; the part keeps pixels for as many times its size, never under once', () => {
    const big = read(changed((m) => { size(m).upTo = 'big_L'; }));
    expect(big.faults).toEqual([]);
    expect(big.part!.upTo).toBe(BIG_L / BODY_L);
    expect(read(changed((m) => { size(m).upTo = 'small_L'; })).part!.upTo).toBe(1);
    const word = '"size.upTo" must be a length in L of src/data/settings.json, beside "size.setting"';
    for (const upTo of ['no_such', 'wait_s', 'start', 'lengths', 5]) expect(wordsOf((m) => { size(m).upTo = upTo; }), String(upTo)).toEqual([word]);
    // beside an L typed by hand there is no unit to measure it by
    expect(wordsOf((m) => { m.size = { px: PX, L: 1, pick: 'why', upTo: 'big_L' }; })).toEqual([word]);
  });

  it('closer: a start of the view by its name, a plain number or the least of a list; the part is cut at the pack\'s size over it', () => {
    const one = read(changed((m) => { size(m).closer = 'start'; }));
    expect(one.faults).toEqual([]);
    expect([one.part!.closer, one.part!.closerBy]).toEqual([1 / START, 'start']);
    const least = read(changed((m) => { size(m).closer = 'starts'; }));
    expect(least.faults).toEqual([]);
    expect([least.part!.closer, least.part!.closerBy]).toEqual([1 / Math.min(...STARTS), 'starts']);
    for (const closer of ['no_such', 'over_one', 'start_L', 'lengths', 'body_L', START, null]) {
      expect(wordsOf((m) => { size(m).closer = closer; }), String(closer)).toEqual([`"size.closer" ${JSON.stringify(closer)} must name a start of the view: a plain number of src/data/settings.json above 0 and not over 1 (field_zoom_start), or a list of such numbers, whose least row is taken (field_zoom_start_choices)`]);
    }
  });

  it('closer: a source that holds fewer pixels than the asked cut is refused with both figures; a picture is never scaled up', () => {
    const has = PX / BODY_L;
    const times = BIG_L / BODY_L;
    // the test's own tree: the plain cut fits, the cut of a part drawn larger does not
    const asked = pxPerL() * times / START;
    expect(pxPerL() / START).toBeLessThan(has);
    expect(asked).toBeGreaterThan(has);
    expect(wordsOf((m) => { Object.assign(size(m), { closer: 'start', upTo: 'big_L' }); })).toEqual([`"size.closer" start (${START}) asks a cut of ${round(asked)} px a L, and the source holds ${round(has)}: a picture is never scaled up; paint it larger or take the word out`]);
    // one source pixel for the size is a source as any other, and holds far fewer: refused with both figures too
    const ONE_PX = 1;
    expect(wordsOf((m) => { Object.assign(size(m), { closer: 'start', px: ONE_PX }); })).toEqual([`"size.closer" start (${START}) asks a cut of ${round(pxPerL() / START)} px a L, and the source holds ${round(ONE_PX / BODY_L)}: a picture is never scaled up; paint it larger or take the word out`]);
    // a part that names no source pixel is refused for that alone: the closer cut adds no line of a size the part does not hold
    const NO_PX = 0;
    const none = wordsOf((m) => { Object.assign(size(m), { closer: 'start', px: NO_PX }); });
    expect(none).toHaveLength(1);
    expect(none[0]).toContain('"px"');
    // a source that holds the asked cut to the pixel is taken
    const exact = read(changed((m) => { Object.assign(size(m), { closer: 'start', px: pxPerL() / START * BODY_L }); }));
    expect(exact.faults).toEqual([]);
  });
});

describe('the windows the pack is sized by (sharpest, closeView)', () => {
  /** The least window there can be: one pixel wide and one high. It has a width and a height, so it is a window. */
  const DOT = { width: 1, height: 1 };
  it('a window of one pixel a side is a window: it is counted, and a tree that holds it alone has a size to cut at', () => {
    const { root } = tree(good(), { windows: { windows: { dot: DOT } } });
    const answer = sharpest(root) as { name: string; pxPerL: number; windows: Record<string, number> };
    expect(Object.keys(answer.windows)).toEqual(['dot']);
    expect(answer.name).toBe('dot');
    expect(answer.pxPerL).toBeGreaterThan(0);
    // far under one pixel for 1 L, and still a size: the pack does not say the tree names no window
    expect(answer.pxPerL).toBeLessThan(1);
    const built = buildAll({ src: join(root, 'assets-src'), root }) as { faults: string[] };
    expect(built.faults.filter((f) => f.includes('config/showcase.json'))).toEqual([]);
  });
  it('a tree with no window of a width and a height: the pack says so by the file', () => {
    const { root } = tree(good(), { windows: { windows: { flat: { width: DOT.width, height: 0 } } } });
    const built = buildAll({ src: join(root, 'assets-src'), root }) as { faults: string[] };
    expect(built.faults.filter((f) => f.includes('config/showcase.json'))).toHaveLength(1);
  });
  it('two windows of one size: the closest view names the first of them', () => {
    const same = { width: WINDOWS.windows.wide.width, height: WINDOWS.windows.wide.height };
    const { root } = tree(good(), { windows: { windows: { first: same, second: same } } });
    const view = closeView(root, START) as { most: { name: string; times: number }; windows: Record<string, { times: number }> };
    expect(view.windows.first!.times).toBe(view.windows.second!.times);
    expect(view.most.name).toBe('first');
  });
});

describe('pipeline/art/held.json: the closer cut that waits, the frames held back, the parts passed by', () => {
  it('no file: none of the three; a file that says none of them: none', () => {
    const { root } = tree(good());
    expect([heldOf(root), passedOf(root), closerWaitsOf(root)]).toEqual([[], [], []]);
    const some = tree(good(), { held: { held: [] } }).root;
    expect([heldOf(some), passedOf(some), closerWaitsOf(some)]).toEqual([[], [], []]);
  });

  it('gives the rows as they are written', () => {
    const rows = { held: [{ part: 'thing', frames: ['a'], why: 'retaken' }], passed: [{ part: 'other', why: 'not approved' }], closer_waits: [{ part: 'thing', why: 'no room' }] };
    const { root } = tree(good(), { held: rows });
    expect([heldOf(root), passedOf(root), closerWaitsOf(root)]).toEqual([rows.held, rows.passed, rows.closer_waits]);
  });

  it('refuses a list that is no list and a row that lacks a word, each by the file and what a row needs', () => {
    const at = (held: unknown): string => tree(good(), { held }).root;
    const heldList = 'pipeline/art/held.json must hold "held", a list of { part, frames, why }';
    for (const held of [{}, { held: {} }, { held: 'thing' }]) expect(() => heldOf(at(held)), JSON.stringify(held)).toThrow(heldList);
    const heldRow = 'pipeline/art/held.json: a row needs "part", "frames" (names) and "why"';
    for (const row of [null, 5, {}, { frames: ['a'], why: 'w' }, { part: 5, frames: ['a'], why: 'w' }, { part: 'thing', why: 'w' }, { part: 'thing', frames: 'a', why: 'w' }, { part: 'thing', frames: [], why: 'w' }, { part: 'thing', frames: ['a'] }, { part: 'thing', frames: ['a'], why: '  ' }]) {
      expect(() => heldOf(at({ held: [row] })), JSON.stringify(row)).toThrow(heldRow);
    }
    for (const [name, of] of [['passed', passedOf], ['closer_waits', closerWaitsOf]] as const) {
      const list = `pipeline/art/held.json: "${name}" must be a list of { part, why }`;
      for (const v of [{}, 'thing', 5]) expect(() => of(at({ held: [], [name]: v })), `${name} ${JSON.stringify(v)}`).toThrow(list);
      const row = `pipeline/art/held.json: a row of "${name}" needs "part" (a folder of assets-src) and "why"`;
      for (const r of [null, 5, {}, { why: 'w' }, { part: '', why: 'w' }, { part: 5, why: 'w' }, { part: 'thing' }, { part: 'thing', why: ' ' }, { part: 'thing', why: 5 }]) {
        expect(() => of(at({ held: [], [name]: [r] })), `${name} ${JSON.stringify(r)}`).toThrow(row);
      }
    }
  });

  it('a closer cut that waits: the word is judged and not taken; a row for a part with no word is a fault', () => {
    const waits = { held: [], closer_waits: [{ part: 'thing', why: 'no room' }] };
    const r = read(changed((m) => { size(m).closer = 'start'; }), { held: waits });
    expect(r.faults).toEqual([]);
    expect([r.part!.closer, r.part!.closerBy]).toEqual([1, null]);
    // the word is judged all the same
    expect(wordsOf((m) => { size(m).closer = 'no_such'; }, { held: waits })).toHaveLength(1);
    expect(words(good(), { held: waits })).toEqual(['pipeline/art/held.json: "closer_waits" names thing, whose part.json carries no "size.closer" to wait']);
    // a row for another part leaves this one as it is
    const other = read(changed((m) => { size(m).closer = 'start'; }), { held: { held: [], closer_waits: [{ part: 'other', why: 'no room' }] } });
    expect([other.part!.closer, other.part!.closerBy]).toEqual([1 / START, 'start']);
  });

  it('a frame held back leaves the part, and with it every look that shows it, told with the row\'s why', () => {
    const r = read(changed((m) => { (m.looks as Json[]).push({ kind: 'prop', look: 'walker', form: 'elite', sets: { walk: ['walk_0'] } }); }), { held: { held: [{ part: 'thing', frames: ['a'], why: 'retaken' }, { part: 'other', frames: ['walk'], why: 'not this part' }] } });
    expect(r.faults).toEqual([]);
    expect(r.part!.frames.map((f) => f.name)).toEqual(['walk']);
    expect(r.part!.looks.map((l) => l.look)).toEqual(['walker']);
    expect(r.part!.held).toEqual([{ kind: 'enemy', look: 'thing', form: '*', part: 'thing', why: 'retaken' }]);
  });

  it('a held name that is no frame of its own file, and a row that holds back every frame: each a fault by the file', () => {
    const none = (n: string): string => `pipeline/art/held.json: thing has no frame ${n} of its own file to hold back`;
    // a sheet of cells is not held back by its name, nor a cell of it, nor a name the part does not make
    expect(words(good(), { held: { held: [{ part: 'thing', frames: ['walk', 'walk_0', 'none'], why: 'w' }] } })).toEqual([none('walk'), none('walk_0'), none('none')]);
    expect(words(changed((m) => { m.frames = [frame(m, 0)]; m.looks = []; }), { held: { held: [{ part: 'thing', frames: ['a'], why: 'w' }] } })).toEqual(['pipeline/art/held.json holds back every frame of thing']);
    // the same frame named twice: the second finds it gone
    expect(words(good(), { held: { held: [{ part: 'thing', frames: ['a', 'a'], why: 'w' }] } })).toEqual([none('a')]);
  });

  it('a held.json that is no JSON, or holds no { } of its own: the file by its name and why, from each of the three, and once in a part\'s reading', () => {
    const thrown = (fn: () => unknown): string => { try { fn(); } catch (e) { return (e as Error).message; } return 'nothing thrown'; };
    const noList = 'pipeline/art/held.json holds no { } of its own (with "held", a list of { part, frames, why })';
    const cases: [string, RegExp | string][] = [['{ "held": [', /^pipeline\/art\/held\.json is not JSON \(.+\)$/], ['null', noList], ['[]', noList], ['5', noList], ['"held"', noList]];
    for (const [text, word] of cases) {
      const { root, dir } = tree(good(), { held: text });
      const says = (got: string): void => { if (typeof word === 'string') expect(got, text).toBe(word); else expect(got, text).toMatch(word); };
      for (const of of [heldOf, passedOf, closerWaitsOf]) says(thrown(() => of(root)));
      const r = readPart(dir, root) as Read;
      expect(r.faults, text).toHaveLength(1);
      says(r.faults[0]!);
      // the part is read all the same, with no frame held back and no closer cut that waits
      expect(r.part!.frames.map((f) => f.name), text).toEqual(['a', 'walk']);
    }
  });

  it('a held.json that is refused is a fault of the part\'s reading, by the file\'s own word, once for each list', () => {
    expect(words(good(), { held: { held: 'thing', closer_waits: 'thing' } })).toEqual([
      'pipeline/art/held.json: "closer_waits" must be a list of { part, why }',
      'pipeline/art/held.json must hold "held", a list of { part, frames, why }',
    ]);
  });
});
