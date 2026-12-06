// The parts passed by whole (pipeline/art/held.json, "passed"): a painted part whose folder holds a part.json
// and which no pack takes yet, by a word that is named in its row. The pack says so in a note, never in silence.
import { describe, expect, it, vi } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, buildAll, checkAll, passedOf } from '../../../pipeline/art/pack.mjs';
import { CHECK_ALL_BYTES, CHECK_ALL_MS } from './check-limit';

/** The time limit of every test of this file, a named number of its own (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). This one runs the whole check over assets-src/, as held.test.ts does, so it has that check's time: CHECK_ALL_MS of ./check-limit.ts, where the figure is defended (120,000 ms before Dec 5, 2026, 2:36 PM MT). A limit of the machine's time, not an expect of the game. */
const FILE_LIMIT_MS = CHECK_ALL_MS;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

describe('a part passed by whole', () => {
  const rows = passedOf(ROOT) as { part: string; why: string }[];

  it('is a folder of assets-src with a manifest, named once, with the word that passes it by', () => {
    expect(new Set(rows.map((r) => r.part)).size).toBe(rows.length);
    for (const row of rows) {
      expect(existsSync(join(ROOT, 'assets-src', row.part, 'part.json')), row.part).toBe(true);
      expect(row.why.trim().length, row.part).toBeGreaterThan(0);
    }
  });

  it('has no frame, no look, no source and no original in any pack of the game, and the check says that it is passed by', () => {
    const out = join(ROOT, 'public/assets');
    for (const pack of readdirSync(out)) {
      const file = join(out, pack, 'pack.json');
      if (!existsSync(file)) continue;
      const json = JSON.parse(readFileSync(file, 'utf8')) as { frames?: Record<string, unknown>; parts?: Record<string, unknown>; sources?: Record<string, string>; originals?: Record<string, string> };
      for (const row of rows) {
        expect(Object.keys(json.frames ?? {}).filter((k) => k.startsWith(`${row.part}/`)), `${pack}: ${row.part}`).toEqual([]);
        expect(Object.keys(json.parts ?? {}), `${pack}: ${row.part}`).not.toContain(row.part);
        for (const kind of ['sources', 'originals'] as const) expect(Object.keys(json[kind] ?? {}).filter((k) => k.startsWith(`assets-src/${row.part}/`)), `${pack} ${kind}: ${row.part}`).toEqual([]);
      }
    }
    const check = checkAll({ src: join(ROOT, 'assets-src'), out, root: ROOT }) as { faults: string[]; notes: string[]; read: { files: number; bytes: number } };
    expect(check.faults).toEqual([]);
    // The check reads each source and each original ONCE, however many frames name it (the lead's order of
    // Dec 5, 2026, 2:36 PM MT: this file and held.test.ts ran into their time limit in a whole run). With no
    // fault, what it read is what the packs name: every key of "sources" and of "originals", each once.
    const named = new Set<string>();
    for (const pack of readdirSync(out)) {
      const file = join(out, pack, 'pack.json');
      if (!existsSync(file)) continue;
      const json = JSON.parse(readFileSync(file, 'utf8')) as { packer?: unknown; sources?: Record<string, string>; originals?: Record<string, string> };
      if (typeof json.packer !== 'number') continue;
      for (const kind of ['sources', 'originals'] as const) for (const k of Object.keys(json[kind] ?? {})) named.add(k);
    }
    expect(named.size).toBeGreaterThan(0);
    expect(check.read.files).toBe(named.size);
    // the time limit is defended for so many bytes and no more (./check-limit.ts)
    expect(check.read.bytes, 'the check reads more than its time limit is defended for: measure it anew and set CHECK_ALL_MS and CHECK_ALL_BYTES of tests/world/sheets/check-limit.ts').toBeLessThanOrEqual(CHECK_ALL_BYTES);
    for (const row of rows) expect(check.notes.some((n) => n.includes(`assets-src/${row.part}`) && n.includes('passed by') && n.includes(row.why)), row.part).toBe(true);
  });

  it('is left out by the packer by its name alone: the same folder with one part passed by makes the pack of the others', () => {
    const src = join(ROOT, 'pipeline/art/test-part');
    const all = buildAll({ src, format: 'png', root: ROOT }) as { parts: { name: string }[]; faults: string[] };
    expect(all.faults).toEqual([]);
    expect(all.parts.length).toBeGreaterThan(0);
    const one = all.parts[0].name;
    const less = buildAll({ src, format: 'png', root: ROOT, passed: [{ part: one, why: 'a test' }] }) as { parts: { name: string }[]; faults: string[] };
    expect(less.faults).toEqual([]);
    expect(less.parts.map((p) => p.name)).toEqual(all.parts.map((p) => p.name).filter((n) => n !== one));
  });
});
