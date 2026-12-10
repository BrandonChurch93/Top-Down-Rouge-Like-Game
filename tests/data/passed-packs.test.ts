// A PART WHOSE PACK THE GAME DOES NOT HOLD IS PASSED BY WHOLE, BY A ROW THAT SAYS WHY.
//
// THE ORDER: the lead's mail of Dec 9, 2026, 7:35 PM MT (asked by the giants' painter, ruled yes): the three
// giants of land 6 are working looks that no code names, and nothing a player cannot see is packed, as the
// giants of lands 2 and 3 stand in pipeline/art/held.json under "passed". With their rows the check of the
// pack names no line of land 6, and no pack of land 6 is made.
//
// WHAT IS ASKED:
//   1. each folder of assets-src that holds a part.json whose pack does not lie in public/assets is a row of
//      "passed" of pipeline/art/held.json, with words of why;
//   2. no pack lies in public/assets of which every part is passed by.
// What this file does not ask: that a row's folder holds a part.json, and that no frame of a passed part lies
// in a pack (the sheets' builder's tests/world/sheets/passed.test.ts asks both, over the whole check of the
// packs). No name of a part, of a pack or of a land is typed here: each is read from the folders.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';

/** The time limit of each test of this file, its own named number: it reads the manifests of the parts, small files that are carried, and no pack. */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const SRC = join(ROOT, 'assets-src');
const OUT = join(ROOT, 'public/assets');
const HELD = 'pipeline/art/held.json';

/** The rows of "passed" as the file holds them. */
const passed = (JSON.parse(readFileSync(join(ROOT, HELD), 'utf8')) as { passed?: { part: string; why: string }[] }).passed ?? [];

/** Each part of assets-src (a folder with a part.json) with the pack its manifest names. */
const parts = readdirSync(SRC)
  .sort()
  .filter((name) => statSync(join(SRC, name)).isDirectory() && existsSync(join(SRC, name, 'part.json')))
  .map((name) => ({ name, pack: (JSON.parse(readFileSync(join(SRC, name, 'part.json'), 'utf8')) as { pack?: unknown }).pack }));

/** Whether the game holds the pack: its manifest lies in public/assets. */
const onDisk = (pack: unknown): boolean => typeof pack === 'string' && existsSync(join(OUT, pack, 'pack.json'));

describe('a part whose pack the game does not hold', () => {
  it('is passed by whole: a row of "passed" of pipeline/art/held.json names it and says why', () => {
    expect(parts.length).toBeGreaterThan(0);
    const unpassed: string[] = [];
    for (const part of parts) {
      expect(typeof part.pack, `assets-src/${part.name}/part.json names no pack`).toBe('string');
      if (onDisk(part.pack)) continue;
      const row = passed.find((r) => r.part === part.name);
      if (!row || typeof row.why !== 'string' || !row.why.trim()) unpassed.push(`assets-src/${part.name} (pack ${String(part.pack)})`);
    }
    expect(unpassed, `${HELD}: no row of "passed" with its why for a part whose pack is not in public/assets`).toEqual([]);
  });

  it('has no pack made of it: no pack lies in public/assets of which every part is passed by', () => {
    const by = new Set(passed.map((r) => r.part));
    const packs = [...new Set(parts.map((p) => p.pack).filter((p): p is string => typeof p === 'string'))];
    const made = packs.filter((pack) => parts.filter((p) => p.pack === pack).every((p) => by.has(p.name)) && existsSync(join(OUT, pack)));
    expect(made, 'a pack lies in public/assets though each of its parts is passed by whole').toEqual([]);
  });
});
