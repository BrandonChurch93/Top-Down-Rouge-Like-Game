// What stands and what lies flat: a frame's `lies` and `top` as its part's manifest wrote them (the floors'
// builder's asking of Dec 4, 2026, 3:59 and 4:24 PM MT; the type FrameStand of src/contracts/world.ts). The
// packer carries both untouched into the pack's frame record, and `frameInfo(name)` gives them on.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FrameStand } from '../../../src/contracts/world';
import { drop, frameInfo, hold, type FrameInfo, type PackJson } from '../../../src/world/sheets/pack';
import { ROOT } from '../../../pipeline/art/pack.mjs';
import packs from '../../../src/world/sheets/packs.json';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of
 * Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). A limit of the machine's
 * time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

interface Said { pack: string; key: string; lies?: unknown; top?: unknown }
/** Every frame of every manifest under assets-src/ that says `lies` or `top`, with the pack its part goes to. */
function said(): Said[] {
  const out: Said[] = [];
  const src = join(ROOT, 'assets-src');
  for (const part of readdirSync(src).sort()) {
    const file = join(src, part, 'part.json');
    if (!existsSync(file)) continue;
    const m = JSON.parse(readFileSync(file, 'utf8')) as { pack: string; frames?: { name: string; lies?: unknown; top?: unknown }[] };
    for (const f of m.frames ?? []) if (f.lies !== undefined || f.top !== undefined) out.push({ pack: m.pack, key: `${part}/${f.name}`, lies: f.lies, top: f.top });
  }
  return out;
}
const packOf = (name: string): PackJson | null => {
  const file = join(ROOT, 'public/assets', name, 'pack.json');
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as PackJson) : null;
};

const held: PackJson[] = [];
afterEach(() => { for (const j of held.splice(0)) drop(j); });

describe('what stands and what lies flat', () => {
  const rows = said();

  it('is said by the floors\' parts of land 1, a word a frame and the tops where it stands', () => {
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(['flat', 'stands'], r.key).toContain(r.lies);
      if (r.top !== undefined) {
        expect(r.lies, r.key).toBe('stands');
        expect(Array.isArray(r.top) && (r.top as unknown[]).length > 0 && (r.top as unknown[]).every((n) => typeof n === 'number' && n >= 0 && n <= 1), r.key).toBe(true);
      }
    }
  });

  it('is carried untouched into the pack\'s frame record, and no other frame of the pack says it', () => {
    const byPack = new Map<string, Said[]>();
    for (const r of rows) byPack.set(r.pack, [...(byPack.get(r.pack) ?? []), r]);
    let read = 0;
    for (const [name, list] of byPack) {
      const json = packOf(name);
      // a pack passed by whole (pipeline/art/held.json): nothing of it lies in public/assets/, and the list of
      // the packs (src/world/sheets/packs.json) does not name it; a pack the list names and the folder lacks is a fault
      if (json === null) { expect(packs.packs, name).not.toContain(name); continue; }
      read += 1;
      const keys = new Set(list.map((r) => r.key));
      for (const r of list) {
        const f = json.frames[r.key] as (FrameInfo & { lies?: unknown; top?: unknown }) | undefined;
        expect(f, r.key).toBeDefined();
        expect(f!.lies, r.key).toBe(r.lies);
        expect(f!.top, r.key).toEqual(r.top);
      }
      for (const [key, f] of Object.entries(json.frames)) if (!keys.has(key)) {
        expect((f as { lies?: unknown }).lies, key).toBeUndefined();
        expect((f as { top?: unknown }).top, key).toBeUndefined();
      }
    }
    // the clause asks something: with every pack passed by it would hold nothing
    expect(read).toBeGreaterThan(0);
  });

  it('is given on by frameInfo, in the contract\'s own words', () => {
    const json = packOf('la1');
    // the land not packed: nothing to ask, and then the list of the packs does not name it
    if (json === null) { expect(packs.packs).not.toContain('la1'); return; }
    hold(json); held.push(json);
    const mine = rows.filter((r) => r.pack === 'la1');
    expect(mine.length).toBeGreaterThan(0);
    for (const r of mine) {
      const stand: Partial<FrameStand> | null = frameInfo(r.key);
      expect(stand?.lies, r.key).toBe(r.lies);
      expect(stand?.top, r.key).toEqual(r.top);
    }
  });
});
