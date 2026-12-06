// THE WORD OF THE BAKED EDGE (the lead's ruling of Dec 6, 2026, 12:49 AM MT, the bodies builder's way 5b;
// the shape agreed with him by mail, 12:52 AM): a part's manifest may say `"edge": "baked"`: the dark edge
// of its bodies is painted into the key and is no frame of its own. The packer carries the word into
// `pack.json parts[<part>].edge`, refuses any other word and refuses such a part where it lists a frame
// named `edge-...`; `frameInfo(name)` says `baked: true` on every frame of such a part. A part that says
// nothing is packed, held and drawn as before the word.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { drop, dropGroup, frameInfo, hold, holdGroup, type PackJson } from '../../../src/world/sheets/pack';
import { ROOT, buildAll, readPart } from '../../../pipeline/art/pack.mjs';
import { webpEncoder } from '../../../pipeline/art/lib/webp.mjs';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of
 * Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). A limit of the machine's
 * time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The word a manifest may say, and the start of the name of a frame that is an edge of its own (pipeline/art/pack.mjs, LAYERS). */
const BAKED = 'baked';
const EDGE_FRAME = 'edge-';

const TEST_PART = join(ROOT, 'pipeline/art/test-part');
const WORK = join(ROOT, 'out/work/baked-vitest');
const src = join(WORK, 'src');
const format: 'webp' | 'png' = webpEncoder().ok ? 'webp' : 'png';
rmSync(WORK, { recursive: true, force: true });
mkdirSync(WORK, { recursive: true });
cpSync(TEST_PART, src, { recursive: true });
afterAll(() => rmSync(WORK, { recursive: true, force: true }));

const manifest = join(src, 'test-body', 'part.json');
const asWritten = readFileSync(manifest, 'utf8');
/** Pack the test parts with the body's manifest changed by `change`; the manifest is put back after. */
function withBody<T>(change: (m: Record<string, unknown> & { frames: { name: string; file?: string }[] }) => unknown, read: () => T): T {
  const m = JSON.parse(asWritten);
  change(m);
  writeFileSync(manifest, JSON.stringify(m));
  try { return read(); } finally { writeFileSync(manifest, asWritten); }
}
const packed = (): PackJson => {
  const r = buildAll({ src, format });
  expect(r.faults).toEqual([]);
  return r.packs.get('test')!.json as PackJson;
};

const held: PackJson[] = [];
afterEach(() => { for (const j of held.splice(0)) drop(j); });

describe('the word of the baked edge', () => {
  it('is carried by the packer from the manifest to its part of pack.json, and stands on no part that says nothing', () => {
    const plain = packed();
    for (const [name, p] of Object.entries(plain.parts)) expect(p.edge, name).toBeUndefined();
    const json = withBody((m) => { m.edge = BAKED; }, packed);
    expect(json.parts['test-body']!.edge).toBe(BAKED);
    expect(json.parts['test-floor']!.edge).toBeUndefined();
    // the word is the part's: no frame record carries it, and the pictures are the same
    for (const [name, f] of Object.entries(json.frames)) expect((f as { baked?: unknown }).baked, name).toBeUndefined();
    expect(json.sheets.map((s) => s.sha256)).toEqual(plain.sheets.map((s) => s.sha256));
  });

  it('is refused where it is any other word', () => {
    for (const word of ['frame', 'Baked', true, '']) {
      const faults = withBody((m) => { m.edge = word; }, () => readPart(join(src, 'test-body')).faults.join('\n'));
      expect(faults, JSON.stringify(word)).toMatch(/"edge" is "baked", or is not said/);
    }
    expect(withBody((m) => { m.edge = BAKED; }, () => readPart(join(src, 'test-body')).faults)).toEqual([]);
  });

  it('is refused on a part that lists a frame named as an edge of its own', () => {
    const add = (m: { frames: { name: string; file?: string }[] }) => { m.frames.push({ name: `${EDGE_FRAME}disc`, file: 'disc.png' }); };
    const faults = withBody((m) => { m.edge = BAKED; add(m); }, () => readPart(join(src, 'test-body')).faults.join('\n'));
    expect(faults).toMatch(/the frame edge-disc: a part whose "edge" is "baked" lists no frame named edge-/);
    const r = withBody((m) => { m.edge = BAKED; add(m); }, () => buildAll({ src, format }));
    expect(r.faults.join('\n')).toMatch(/edge-disc/);
    expect(r.packs.size).toBe(0);
    // with no word the same frame is a layer of its key, as today
    expect(withBody((m) => { add(m); }, () => readPart(join(src, 'test-body')).faults)).toEqual([]);
  });

  it('is said by frameInfo on every frame of such a part, and on no frame of another', () => {
    const json = withBody((m) => { m.edge = BAKED; }, packed);
    hold(json); held.push(json);
    const names = Object.keys(json.frames);
    expect(names.some((n) => n.startsWith('test-body/'))).toBe(true);
    expect(names.some((n) => !n.startsWith('test-body/'))).toBe(true);
    for (const name of names) {
      const f = frameInfo(name)!;
      if (name.startsWith('test-body/')) expect(f.baked, name).toBe(true);
      else expect(f.baked, name).toBeUndefined();
      // every other fact of the frame is the pack's own
      const { baked: _word, ...rest } = f;
      expect(rest, name).toEqual(json.frames[name]);
    }
  });

  it('is said on the frames of a group that comes after its pack, and gone with them', () => {
    const json = withBody((m) => { m.edge = BAKED; }, packed);
    const group = Object.keys(json.groups ?? {})[0];
    expect(group, 'the test body is a body of the field, a group of its own').toBe('test-body');
    hold(json, []); held.push(json);
    expect(frameInfo('test-body/disc')).toBeNull();
    holdGroup(json, group!);
    expect(frameInfo('test-body/disc')?.baked).toBe(true);
    dropGroup(json, group!);
    expect(frameInfo('test-body/disc')).toBeNull();
  });

  it('gives a frame of a part with no word the pack\'s own record, untouched', () => {
    const json = packed();
    hold(json); held.push(json);
    for (const name of Object.keys(json.frames)) expect(frameInfo(name), name).toBe(json.frames[name]);
  });

  it('stands in every pack on disk as its part\'s manifest says it, and a part that says it packs no edge frame', () => {
    const dir = join(ROOT, 'assets-src');
    const jsons = new Map<string, PackJson | null>();
    const packOf = (name: string) => {
      if (!jsons.has(name)) {
        const file = join(ROOT, 'public/assets', name, 'pack.json');
        jsons.set(name, existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as PackJson) : null);
      }
      return jsons.get(name)!;
    };
    let read = 0;
    for (const part of readdirSync(dir).sort()) {
      const file = join(dir, part, 'part.json');
      if (!existsSync(file)) continue;
      const m = JSON.parse(readFileSync(file, 'utf8')) as { pack: string; edge?: unknown };
      const json = packOf(m.pack);
      const mine = json?.parts[part];
      if (!json || !mine) continue; // a part passed by whole (pipeline/art/held.json): nothing of it is packed
      read++;
      expect(mine.edge, part).toBe(m.edge);
      if (mine.edge === BAKED) expect(Object.keys(json.frames).filter((n) => n.startsWith(`${part}/${EDGE_FRAME}`)), part).toEqual([]);
    }
    expect(read).toBeGreaterThan(0);
  });
});
