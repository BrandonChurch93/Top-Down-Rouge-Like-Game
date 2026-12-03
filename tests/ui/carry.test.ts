// The carried layouts (src/ui/layouts/) are copies, byte for byte, of the composed layouts of
// research/round7/compose/layouts/. Where the source is checked out, a copy that differs fails here; where
// it is not (a sparse clone without research/), the comparison is skipped by name and the copies are still
// held against their own manifest.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import carry from '../../src/ui/layouts/CARRY.json';
import manifest from '../../src/ui/layouts/MANIFEST.json';
import { carriedNames } from '../../src/ui/carry-layouts.mjs';
import { hasLayout, layoutMoments } from '../../src/ui/layouts';
import type { Family } from '../../src/ui/window-rule';

const here = (path: string): URL => new URL(`../../${path}`, import.meta.url);
const SOURCE = 'research/round7/compose/layouts';
const COPIES = 'src/ui/layouts';
const sha = (path: string): string => createHash('sha256').update(readFileSync(here(path))).digest('hex');
const names: string[] = carriedNames();
const sums = (manifest as unknown as { files: Record<string, { sha256: string; bytes: number }> }).files;

describe('the carried layouts', () => {
  it('every name of CARRY.json has its copy, and no copy is there that the list does not name', () => {
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(existsSync(here(`${COPIES}/${name}`)), name).toBe(true);
    const there = readdirSync(here(COPIES), { withFileTypes: true }).filter((d) => d.isDirectory())
      .flatMap((d) => readdirSync(here(`${COPIES}/${d.name}`)).map((f) => `${d.name}/${f}`));
    expect(there.sort()).toEqual([...names].sort());
  });
  it('every copy is the bytes its manifest names', () => {
    expect(Object.keys(sums).sort()).toEqual([...names].sort());
    for (const name of names) expect(sha(`${COPIES}/${name}`), name).toBe(sums[name]!.sha256);
  });
  const source = existsSync(here(SOURCE));
  (source ? it : it.skip)('every copy equals its source in research/round7/compose/layouts (skipped where research/ is not checked out)', () => {
    for (const name of names) {
      expect(existsSync(here(`${SOURCE}/${name}`)), `${name} is in the source`).toBe(true);
      expect(sha(`${COPIES}/${name}`), name).toBe(sha(`${SOURCE}/${name}`));
    }
  });
  it('every screen and moment of the list has a layout for each family and each text size', () => {
    const list = carry as unknown as { families: Family[]; textSizes: number[]; screens: Record<string, string[]> };
    const named = Object.entries(list.screens).flatMap(([id, moments]) => moments.map((m) => `${id}/${m}`)).sort();
    for (const family of list.families) expect(layoutMoments(family)).toEqual(named);
    for (const [id, moments] of Object.entries(list.screens)) {
      for (const moment of moments) for (const family of list.families) for (const pct of list.textSizes) expect(hasLayout(id, moment, family, pct), `${id}/${moment} ${family} ${pct}`).toBe(true);
    }
  });
});
