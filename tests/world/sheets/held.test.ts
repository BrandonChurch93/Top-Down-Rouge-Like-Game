// The frames held back from the packs (pipeline/art/held.json) and the feed of the drawn props that sound.
// The door is tried here with a pack that "stands" without a picture: the loader alone is replaced.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { WorldPainter } from '../../../src/contracts/world';
import type { State } from '../../../src/sim/contract/index';
import type { PackJson } from '../../../src/world/sheets/pack';

const fake = vi.hoisted(() => ({ json: null as unknown }));
vi.mock('../../../src/world/sheets/load', async (real) => ({
  ...(await real<typeof import('../../../src/world/sheets/load')>()),
  canLoad: () => true,
  loadPack: () => Promise.resolve({ json: fake.json, textures: new Map(), release: () => undefined }),
}));

import { enter, entered, feedProps, leave, lookFor, paint, propsInView, type PropPlace } from '../../../src/world/index';
import { heldBy } from '../../../src/world/sheets/pack';
import { ROOT, checkAll, heldOf, readPart } from '../../../pipeline/art/pack.mjs';
import { CHECK_ALL_MS } from './check-limit';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of
 * Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000). This file hashes every source under
 * assets-src/, so it has twice that (see CHECK_MS). It is a limit of the machine's time,
 * not an expect of the game.
 */
const FILE_LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });


const PACK = 'held-test';
/**
 * The time the whole check may take, in ms. It reads every source and every original under assets-src/ and takes
 * the sha256 of each (MEASURED Dec 3, 2026, on 25 parts: 2.1 s here, of them 1.2 s the hashing and 0.7 s the
 * reading; 4.4 to 5.6 s on a trial's machine beside other folders, over vitest's 5 s). It grows with every
 * painted part, so it has a time of its own (the lead's order of Dec 3, 2026, 6:59 AM MT: 30 s, named in the test);
 * what it checks is not changed. Dec 4, 2026: 60 s by the lead's rule of 1:22 AM MT (in WORLD 18), then 120 s
 * with room for a loaded machine (the lead's mail of 2:03 AM MT: one test of this file took 35,987 ms in
 * another agent's whole run and 16,206 ms alone, under the 30 s of before). Dec 5, 2026: CHECK_ALL_MS of
 * ./check-limit.ts, where the figure is defended (the lead's order of 2:36 PM MT: 127.4 s in a whole run on 52
 * parts, over the 120 s; the check now reads each file once, and the limit is raised). The other tests of this
 * file keep FILE_LIMIT_MS.
 */
const CHECK_MS = CHECK_ALL_MS;
const packOf = (held: PackJson['held']): PackJson => ({ pack: PACK, packer: 1, format: 'webp', pxPerL: 1, sheets: [], parts: {}, frames: {}, looks: [], sources: {}, originals: {}, memoryBytes: 0, ...(held ? { held } : {}) });
const painter: WorldPainter = () => undefined;
const view = {} as State['view'];

afterEach(() => { leave(PACK); feedProps(PACK, null); });

describe('a look the pack holds back', () => {
  it('gets no painter while the pack stands, for one form or for every form; the others stand', async () => {
    fake.json = packOf([{ kind: 'gem', look: 'held-look', form: '*', part: 'p', why: 'a test' }]);
    paint(PACK, 'gem', 'held-look', '*', painter);
    paint(PACK, 'gem', 'free-look', '*', painter);
    await expect(enter(PACK)).resolves.toBe(true);
    expect(lookFor('gem', 'held-look', '')).toBeNull();
    expect(lookFor('gem', 'free-look', '')).toBe(painter);
    paint(PACK, 'gem', 'held-look', 'elite', painter);
    expect(lookFor('gem', 'held-look', 'elite')).toBeNull();
    leave(PACK);
    expect(lookFor('gem', 'free-look', '')).toBeNull();
    expect(heldBy(packOf(undefined), 'gem', 'held-look', '*')).toBe(false);
  });

  it('is named by the packer with its reason, and its frames are in no pack of the game', () => {
    const rows = heldOf(ROOT) as { part: string; frames: string[]; why: string }[];
    for (const row of rows) {
      const read = readPart(join(ROOT, 'assets-src', row.part), ROOT) as { part: { pack: string; frames: { name: string }[]; held: { kind: string; look: string; why: string }[] }; faults: string[] };
      expect(read.faults).toEqual([]);
      expect(read.part.frames.map((f) => f.name)).not.toEqual(expect.arrayContaining(row.frames));
      expect(read.part.held.length).toBeGreaterThan(0);
      const json = JSON.parse(readFileSync(join(ROOT, 'public/assets', read.part.pack, 'pack.json'), 'utf8')) as PackJson;
      for (const name of row.frames) expect(json.frames[`${row.part}/${name}`], name).toBeUndefined();
      for (const h of read.part.held) {
        expect(heldBy(json, h.kind as 'gem', h.look, '*'), h.look).toBe(true);
        expect(json.looks.some((l) => l.kind === h.kind && l.look === h.look), h.look).toBe(false);
        expect(h.why).toBe(row.why);
      }
    }
    expect(checkAll({ src: join(ROOT, 'assets-src'), out: join(ROOT, 'public/assets'), root: ROOT }).faults).toEqual([]);
  }, CHECK_MS);
});

describe('the feed of the drawn props that sound', () => {
  it('is asked only while its pack stands, with the view it was given', async () => {
    const places: PropPlace[] = [{ key: 'a-cue', x: 1, y: 2, r: 0.5 }];
    const feed = vi.fn(() => places);
    feedProps(PACK, feed);
    expect(propsInView(view)).toEqual([]);
    expect(feed).not.toHaveBeenCalled();
    fake.json = packOf(undefined);
    await enter(PACK);
    expect(entered(PACK)).toBe(true);
    expect(propsInView(view)).toBe(places);
    expect(feed).toHaveBeenCalledWith(view);
    leave(PACK);
    expect(propsInView(view)).toEqual([]);
    feedProps(PACK, null);
    await enter(PACK);
    expect(propsInView(view)).toEqual([]);
  });
});
