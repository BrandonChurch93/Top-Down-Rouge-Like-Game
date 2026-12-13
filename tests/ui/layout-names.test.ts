// THE NAMES OF THE CARRIED FILES, AND A SCREEN'S OWN MAP (the lead's order sa105, Dec 11, 2026: "THE MAP MAY NO
// LONGER GROW BY THE FILE [...] cut the map so that the first files hold little of it and a screens own map
// comes with the screen").
// THE FAULT, MEASURED on the build of 0fddf786 (Dec 11, 2026): src/ui/layouts.ts named every carried file in
// one table of the bundler's making, a line a file with the file's script in it, and the table lay in the
// script the page's first lines ask for: 770,857 B of the 1,000,000 B a script may be, for 3,723 files.
// THE CUT, held here against the tree itself (src/ui/layouts, read by its folders and files, not through the
// code): (1) the names alone are kept in a short list made by its tool (src/ui/layout-names.mjs writes
// src/ui/layout-names.json; a moment a line, not a file a line), and what the code answers of it is what the
// tree holds, no file more and none less; (2) each screen has a map of its own (src/ui/layout-maps/map_<screen>.ts)
// which names its own folder's files and no other, and there is a map for every folder and for nothing else;
// (3) the code's own file names no carried file and holds no table of them all.
// That the built page's first script holds no layout's script is the build's to say:
// tests/app/layouts-map-check.mjs on a build. No number of the game is typed here.
import './fit/limit-files';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { hasLayout, layoutMoments, layoutPath, layoutPathsOf, layoutsOf, loadLayout, loadLayoutPath } from '../../src/ui/layouts';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';

const UI = join(import.meta.dirname, '..', '..', 'src', 'ui');
const TREE = join(UI, 'layouts');
const MAPS = join(UI, 'layout-maps');
const NAMES = join(UI, 'layout-names.json');
/** Per cent: a unit, not a number of the game. */
const PCT = 100;

/** The tree as it lies: each screen's folder with its files' names, sorted. */
const screens = readdirSync(TREE, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
const filesOf = (id: string): string[] => readdirSync(join(TREE, id)).filter((f) => f.endsWith('.json')).sort();
const SIZES = textScales().map((s) => Math.round(s * PCT));

/** A file's name read as the code names one (`layoutPath`): the moment, family and Text size whose path is the file's. */
function read(id: string, file: string): { moment: string; family: Family; pct: number } | null {
  for (const family of FAMILIES) {
    for (const pct of SIZES) {
      const tail = layoutPath(id, '', family, pct).slice(`./layouts/${id}/`.length);
      if (file.endsWith(tail)) return { moment: file.slice(0, -tail.length), family, pct };
    }
  }
  return null;
}

describe('the names of the carried files', () => {
  it('the tree is read: screens, and more files than screens', () => {
    expect(screens.length).toBeGreaterThan(1);
    expect(screens.flatMap(filesOf).length).toBeGreaterThan(screens.length);
  });

  it('every file of the tree is known to the code by its moment, family and Text size', () => {
    const lost: string[] = [];
    for (const id of screens) {
      for (const file of filesOf(id)) {
        const at = read(id, file);
        if (at === null || !hasLayout(id, at.moment, at.family, at.pct)) lost.push(`${id}/${file}`);
      }
    }
    expect(lost).toEqual([]);
  });

  it('the code knows of a screen the files of its folder and no other', () => {
    for (const id of screens) expect(layoutPathsOf(id, ''), id).toEqual(filesOf(id).map((f) => `./layouts/${id}/${f}`).sort());
  });

  it('a family\'s moments, and a screen\'s at a Text size, are the tree\'s', () => {
    for (const family of FAMILIES) {
      const base = layoutPath('', '', family, SIZES[0]!).slice('./layouts//'.length);
      const want = screens.flatMap((id) => filesOf(id).filter((f) => f.endsWith(base)).map((f) => `${id}/${f.slice(0, -base.length)}`)).sort();
      expect(layoutMoments(family), family).toEqual(want);
      for (const pct of SIZES) {
        const got = layoutsOf(screens, family, pct).map(([id, moment]) => layoutPath(id, moment, family, pct)).sort();
        const there = screens.flatMap((id) => filesOf(id).map((f) => ({ id, f, at: read(id, f) })).filter((x) => x.at !== null && x.at.family === family && x.at.pct === pct).map((x) => `./layouts/${x.id}/${x.f}`)).sort();
        expect(got, `${family} at ${pct}`).toEqual(there);
      }
    }
  });

  it('a file that is not there is not known, and asking for it says so', async () => {
    const [id] = screens;
    const moment = `${filesOf(id!)[0]!}_not_a_moment`;
    expect(hasLayout(id!, moment, FAMILIES[0]!, SIZES[0]!)).toBe(false);
    await expect(loadLayout(id!, moment, FAMILIES[0]!, SIZES[0]!)).rejects.toThrow(/There is no layout/);
    await expect(loadLayoutPath(layoutPath(id!, moment, FAMILIES[0]!, SIZES[0]!))).rejects.toThrow(/There is no layout/);
  });

  it('a file asked for is the file of the tree, letter for letter', async () => {
    for (const id of [screens[0]!, screens[screens.length - 1]!]) {
      const files = filesOf(id);
      for (const file of [files[0]!, files[files.length - 1]!]) {
        const path = `./layouts/${id}/${file}`;
        expect(await loadLayoutPath(path), path).toEqual(JSON.parse(readFileSync(join(TREE, id, file), 'utf8')));
      }
    }
  });
});

describe('the short list of the names (src/ui/layout-names.json)', () => {
  it('is there, and names a moment once: it is shorter than the names of the files it stands for', () => {
    expect(existsSync(NAMES), 'src/ui/layout-names.json; make it: node src/ui/layout-names.mjs').toBe(true);
    const list = readFileSync(NAMES, 'utf8');
    const names = screens.flatMap((id) => filesOf(id).map((f) => `${id}/${f}`)).join('\n');
    expect(list.length).toBeLessThan(names.length);
  });
});

describe('a screen\'s own map (src/ui/layout-maps)', () => {
  const maps = existsSync(MAPS) ? readdirSync(MAPS).filter((f) => f.endsWith('.ts')).sort() : [];

  it('there is a map for every folder of the tree and for nothing else', () => {
    expect(maps, 'make them: node src/ui/layout-names.mjs').toEqual(screens.map((id) => `map_${id}.ts`).sort());
  });

  it('a map names its own folder\'s files, each one, and no other folder', () => {
    expect(maps.length).toBeGreaterThan(0);
    for (const map of maps) {
      const id = map.slice('map_'.length, -'.ts'.length);
      const text = readFileSync(join(MAPS, map), 'utf8');
      const named = [...text.matchAll(/layouts\/([^/'"`*]+)\//g)].map((m) => m[1]!);
      expect(named.length, map).toBeGreaterThan(0);
      expect(named.filter((n) => n !== id), map).toEqual([]);
      expect(text.includes(`'../layouts/${id}/*.json'`), `${map} takes its folder whole`).toBe(true);
    }
  });

  it('the code\'s own file holds no table of every file: it names the maps, and the layouts\' folder only in a path it makes', () => {
    const code = readFileSync(join(UI, 'layouts.ts'), 'utf8');
    const tables = [...code.matchAll(/import\.meta\.glob[^(]*\(\s*(['"`])([^'"`]+)\1/g)].map((m) => m[2]!);
    expect(tables.length).toBeGreaterThan(0);
    expect(tables.filter((t) => !t.startsWith('./layout-maps/')), 'tables of layouts.ts that are not of the maps').toEqual([]);
  });
});
