// The carried layouts (src/ui/layouts/) are copies, byte for byte, of the composed layouts of
// research/round7/compose/layouts/. Where the source is checked out, a copy that differs fails here; where
// it is not (a sparse clone without research/), the comparison is skipped by name and the copies are still
// held against their own manifest.
// Two lists name the copies: CARRY.json with MANIFEST.json (the screens of Phase 1, src/ui/carry-layouts.mjs)
// and a file a screen in src/ui/carry/ (src/ui/carry-screen.mjs), so that a new screen joins by its own
// files alone.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import carry from '../../src/ui/layouts/CARRY.json';
import manifest from '../../src/ui/layouts/MANIFEST.json';
import { carriedNames } from '../../src/ui/carry-layouts.mjs';
import { screenLists, screenNames, screenSums } from '../../src/ui/carry-screen.mjs';
import { hasLayout, layoutMoments } from '../../src/ui/layouts';
import type { Family } from '../../src/ui/window-rule';

const here = (path: string): URL => new URL(`../../${path}`, import.meta.url);
const SOURCE = 'research/round7/compose/layouts';
const COPIES = 'src/ui/layouts';
const sha = (path: string): string => createHash('sha256').update(readFileSync(here(path))).digest('hex');
type Sums = Record<string, { sha256: string; bytes: number }>;
const lists: { screen: string; moments: string[] }[] = screenLists();
const names: string[] = [...carriedNames(), ...screenNames()];
const sums: Sums = { ...(manifest as unknown as { files: Sums }).files, ...(screenSums() as Sums) };

describe('the carried layouts', () => {
  it('no screen is named by both lists', () => {
    const shared = Object.keys((carry as unknown as { screens: Record<string, string[]> }).screens);
    expect(lists.map((l) => l.screen).filter((s) => shared.includes(s))).toEqual([]);
  });
  it('every name of CARRY.json and of src/ui/carry/ has its copy, and no copy is there that no list names', () => {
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
    const screens: Record<string, string[]> = { ...list.screens, ...Object.fromEntries(lists.map((l) => [l.screen, l.moments])) };
    const named = Object.entries(screens).flatMap(([id, moments]) => moments.map((m) => `${id}/${m}`)).sort();
    for (const family of list.families) expect(layoutMoments(family)).toEqual(named);
    for (const [id, moments] of Object.entries(screens)) {
      for (const moment of moments) for (const family of list.families) for (const pct of list.textSizes) expect(hasLayout(id, moment, family, pct), `${id}/${moment} ${family} ${pct}`).toBe(true);
    }
  });
});
