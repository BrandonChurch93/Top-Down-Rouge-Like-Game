// The loader and the register under Node: nothing is fetched, no picture and no drawing code is loaded, and
// a painter of a pack stands in the register only while its pack does.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { ANY, enter, entered, frame, frameInfo, lay, leave, lookFor, paint, register, unregister } from '../../../src/world/index';
import { canLoad, loadPack } from '../../../src/world/sheets/load';
import { drop, hold, lookPainter, scaleFor, type PackJson } from '../../../src/world/sheets/pack';
import { ROOT, buildAll } from '../../../pipeline/art/pack.mjs';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of
 * Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000). It is a limit of the machine's
 * time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/**
 * PixiJS, stood in for in this file alone: the stand-in holds no drawing code and tells the first time
 * the module is asked for, in whatever form the import is written (on one line or on many, with no name
 * at all, as a re-export, or as an `import()` that waits for no call). vitest makes a stand-in once a
 * file and keeps it (STATED, read in vitest 5.1.2), so the telling is of the whole file up to the ask.
 * Under Node v20 the true module fails as it loads (`navigator` is not there, MEASURED Dec 13): that was
 * the machine's hold and no clause's, and under a Node that has a `navigator` it is gone without a red.
 * The telling is a plain word and no `vi.fn()`: vitest clears the calls of every mock before each test
 * (its own default, STATED, read in vitest 5.1.2), and the asking falls at the file's load, before the
 * first test (MEASURED Dec 13: told by a `vi.fn()`, the control of this clause read green).
 */
const pixi = vi.hoisted(() => ({ asked: false }));
vi.mock('pixi.js', () => { pixi.asked = true; return {}; });


const json = buildAll({ src: join(ROOT, 'pipeline/art/test-part'), format: 'png' }).packs.get('test')!.json as PackJson;
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: 'regular', t: 0, value: 1, flags: 0, ...over });
function sink(now = 0) {
  const pictures: unknown[][] = [];
  const s: WorldSink = { now, add: () => undefined, picture: (...a) => { pictures.push(a); } };
  return { s, pictures };
}

afterEach(() => { drop(json); vi.unstubAllGlobals(); });

describe('the sheets under Node (tests and bots)', () => {
  it('loads no picture: enter answers false and asks for no file', async () => {
    const asked = vi.fn(() => { throw new Error('a file was asked for'); });
    vi.stubGlobal('fetch', asked);
    expect(canLoad()).toBe(false);
    await expect(enter('la1')).resolves.toBe(false);
    expect(entered('la1')).toBe(false);
    expect(asked).not.toHaveBeenCalled();
    expect(frame('test-body/disc')).toBeNull();
    await expect(loadPack('la1')).rejects.toThrow(/needs a page/);
    leave('la1');
  });

  it('imports no PixiJS code with the register', async () => {
    for (const file of ['src/world/index.ts', 'src/world/sheets/pack.ts', 'src/world/sheets/load.ts']) {
      const text = readFileSync(join(ROOT, file), 'utf8');
      const imports = [...text.matchAll(/^import\s+(type\s+)?.*from 'pixi\.js';$/gm)];
      for (const m of imports) expect(m[1], `${file}: ${m[0]}`).toBe('type ');
    }
    // Every other form (the lead's word of Dec 13, 10:07 AM MT): the imports at this file's head have
    // loaded the three files with all they import, and the module was asked for by none of them, nor by
    // a test before this one. The wait gives an `import()` that stands outside every function its turn.
    await new Promise((turn) => { setTimeout(turn); });
    expect(pixi.asked, 'pixi.js was asked for as the register loaded').toBe(false);
  });

  it('keeps a painter of a pack out of the register until the pack stands', () => {
    paint('never-entered', 'enemy', 'enemy_test', ANY, () => undefined);
    expect(lookFor('enemy', 'enemy_test', 'regular')).toBeNull();
  });

  it('answers the most exact line first, as the scene ruled', () => {
    const a = () => undefined, b = () => undefined;
    register('gem', ANY, ANY, a);
    register('gem', 'small', ANY, b);
    expect(lookFor('gem', 'small', '')).toBe(b);
    expect(lookFor('gem', 'large', '')).toBe(a);
    unregister('gem', ANY, ANY);
    unregister('gem', 'small', ANY);
    expect(lookFor('gem', 'small', '')).toBeNull();
  });
});

describe('a frame laid by the pack\'s facts', () => {
  it('lays nothing for a frame no pack holds', () => {
    const { s, pictures } = sink();
    expect(frameInfo('test-body/disc')).toBeNull();
    expect(lay(s, 'test-body/disc', 1, 2)).toBe(false);
    expect(pictures).toEqual([]);
  });

  it('passes the frame\'s size in L and its anchor; a scale and a mirror change the size alone', () => {
    hold(json);
    const f = frameInfo('test-body/post')!;
    const { s, pictures } = sink();
    expect(lay(s, 'test-body/post', 3, 4)).toBe(true);
    expect(lay(s, 'test-body/post', 3, 4, 2, true, 0.5, 0xff0000, 0.25)).toBe(true);
    expect(pictures[0]).toEqual(['test-body/post', 3, 4, f.wL, f.hL, 0, 0xffffff, 1, f.ax, f.ay]);
    expect(pictures[1]).toEqual(['test-body/post', 3, 4, -2 * f.wL, 2 * f.hL, 0.5, 0xff0000, 0.25, f.ax, f.ay]);
    expect(f.ay).toBe(1);
  });

  it('draws a manifest\'s look by the plain painter: a frame by sink.now, scaled by the radius, mirrored by the facing', () => {
    hold(json);
    const look = json.looks.find((l) => l.look === 'test_body')!;
    const part = json.parts[look.part]!;
    const painter = lookPainter(look, part);
    const per = look.ticksPerFrame!;
    const set = look.sets.walk!;
    const first = sink(0), later = sink(per * 3 + 0.5), again = sink(per * 3 + 0.5);
    painter(item({ size: part.unitL! }), first.s);
    painter(item({ size: part.unitL! * 2, facing: -1, id: 1 }), later.s);
    painter(item({ size: part.unitL! * 2, facing: -1, id: 1 }), again.s);
    expect(first.pictures[0]![0]).toBe(set[0]);
    expect(later.pictures[0]![0]).toBe(set[4]);
    // the same moment gives the same picture: no memory, no clock
    expect(again.pictures).toEqual(later.pictures);
    const f0 = frameInfo(set[0]!)!, f4 = frameInfo(set[4]!)!;
    expect(first.pictures[0]![3]).toBeCloseTo(f0.wL, 9);
    expect(later.pictures[0]![3]).toBeCloseTo(-2 * f4.wL, 9);
    expect(scaleFor(json.parts['test-floor'], 5)).toBe(1);
  });

  it('refuses a pack of another packer', () => {
    expect(() => hold({ ...json, packer: 99 })).toThrow(/packer 99/);
  });
});
