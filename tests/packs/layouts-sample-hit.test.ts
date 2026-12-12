// OWED O1733 (the keeper's page, rev 304), THE CLAUSE THAT WAS LEFT: THE SAMPLE HIT NUMBERS OF A MADE-UP FIELD IN
// THE PACKS' OWN LAYOUTS. This file is floor reader 10's, in the prober's folder by his yes of Dec 11, 2026,
// 5:30 PM MT (the owner of src/packs and tests/packs), tests alone.
//
// THE RULING (the lead's, Dec 6, 2026, 3:02 AM MT, as tests/ui/sample-hit.test.ts carries it): the children named
// "damage number ..." of a layout's stand-in field are hidden on EVERY screen, by one rule in one place. The rule
// stands in the composer (src/ui/compose.ts, `SAMPLE_HIT`), and tests/ui/sample-hit.test.ts holds it for the
// layouts of src/ui/layouts alone: its walk (tests/ui/fit/walk.ts) reads no other folder. Floor readers 3 and 8
// left this clause on the row: layouts of src/packs/layouts hold such pieces too, and no test walked them.
//
// WHAT IS HELD HERE: every layout of src/packs/layouts that holds such a piece composes, by the game's own
// composer, to the picture of the same file with those pieces taken out, with no ride under it (as
// tests/packs/helpers.ts `composedFor` lays a page) and over a ride; every piece of that name there is a child of
// a stand-in field, so the one rule reaches them all; and the rule is what hides them (the red control).
// No count is typed: the files are found by being there.
//
// It reads layouts and src/ui/compose.ts only: no original, no built page, nothing written. The helpers of this
// file that tests/packs/helpers.ts lacks (the walk of the folder, `hitsOf`, `without`, `overRide`) are written
// here and are the prober's to take into helpers.ts.
import '../ui/fit/limit-files';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { nameOf, words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composedFor, SHAPES } from './helpers';

vi.setConfig({ testTimeout: READS_FILES_MS });

const ROOT = new URL('../../src/packs/layouts/', import.meta.url);
interface Held { screen: string; name: string; file: LayoutFile }
/** Every layout of the packs: every file of every folder of src/packs/layouts, in the order of their names. */
const HELD: Held[] = readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort().flatMap((screen) => {
  const dir = new URL(`${screen}/`, ROOT);
  return readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((name) => ({ screen, name, file: JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile }));
});

/** What the name of a sample hit's pieces begins with (the number and its shade), in the layouts' own words (tests/ui/sample-hit.test.ts). */
const HIT = 'damage number';
const isHit = (el: LayoutElement): boolean => el.name.startsWith(HIT);
/** A layout's stand-in of the field, as the composer knows it: a top piece that fills the window, with children and no dim. */
const isField = (el: LayoutElement): boolean => el.bleed === true && el.dim === undefined && el.children !== undefined;
const hitsOf = (file: LayoutFile): LayoutElement[] => file.elements.filter(isField).flatMap((el) => el.children!.filter(isHit));
/** The file with the sample hits of its stand-in fields taken out. */
const without = (file: LayoutFile): LayoutFile => ({ ...file, elements: file.elements.map((el) => (isField(el) ? { ...el, children: el.children!.filter((child) => !isHit(child)) } : el)) });
/** The same pieces under a name the rule does not know. */
const renamed = (file: LayoutFile): LayoutFile => ({ ...file, elements: file.elements.map((el) => (isField(el) ? { ...el, children: el.children!.map((child) => (isHit(child) ? { ...child, name: `sample ${child.name}` } : child)) } : el)) });

/** The shape of a file: the reference window of its own family. */
const shapeOf = (file: LayoutFile): (typeof SHAPES)[number] => {
  const shape = SHAPES.find((s) => s.family === file.shape);
  if (shape === undefined) throw new Error(`No reference window has the family "${String(file.shape)}".`);
  return shape;
};
/** The picture of a file with no ride under it, as the pack pages are composed (tests/packs/helpers.ts). */
const plain = (file: LayoutFile): string => JSON.stringify(composedFor(file, shapeOf(file)).items);
/** The picture of a file laid over a ride: the composer leaves the stand-in field out. */
const overRide = (file: LayoutFile): string => JSON.stringify(compose(file, shapeOf(file).lay, { overScene: true, words, nameOf, deviceScale: 1 }).items);

const WITH_HITS = HELD.filter(({ file }) => hitsOf(file).length > 0);

describe('OWED O1733: the sample hit numbers of a made-up field in the layouts of src/packs/layouts', () => {
  it('the folder is read: it holds layouts, and some of them hold pieces of a sample hit (the control of this file)', () => {
    const perScreen: Record<string, number> = {};
    for (const { screen, file } of WITH_HITS) perScreen[screen] = (perScreen[screen] ?? 0) + hitsOf(file).length;
    console.log(`packs' sample hits: ${WITH_HITS.length} of ${HELD.length} layouts of src/packs/layouts hold ${Object.values(perScreen).reduce((a, b) => a + b, 0)} pieces of a sample hit in their made-up field: ${JSON.stringify(perScreen)}`);
    expect(HELD.length).toBeGreaterThan(0);
    expect(WITH_HITS.length).toBeGreaterThan(0);
  });

  it('are drawn on no layout of the packs laid with no ride under it: each such file composes to the picture of the file without them', () => {
    const drawn = WITH_HITS.filter(({ file }) => plain(file) !== plain(without(file))).map(({ screen, name }) => `${screen}/${name}`);
    expect(drawn, `${drawn.length} of ${WITH_HITS.length} files draw the sample hits of their made-up field`).toEqual([]);
  });

  it('are drawn on no layout of the packs laid over a ride: each such file composes to the picture of the file without them', () => {
    const drawn = WITH_HITS.filter(({ file }) => overRide(file) !== overRide(without(file))).map(({ screen, name }) => `${screen}/${name}`);
    expect(drawn, `${drawn.length} of ${WITH_HITS.length} files draw the sample hits of their made-up field over a ride`).toEqual([]);
  });

  it('every piece of that name in the layouts of the packs is a child of a stand-in field: the one rule reaches them all', () => {
    const count = (el: LayoutElement): number => (isHit(el) ? 1 : 0) + (el.children ?? []).reduce((sum, child) => sum + count(child), 0);
    const strays = HELD.map(({ screen, name, file }) => ({ who: `${screen}/${name}`, stray: file.elements.reduce((sum, el) => sum + count(el), 0) - hitsOf(file).length }))
      .filter(({ stray }) => stray !== 0).map(({ who, stray }) => `${who}: ${stray}`);
    expect(strays).toEqual([]);
  });

  it('RED CONTROL: the rule is what hides them: the same pieces under a name the rule does not know are drawn, in every such file', () => {
    const hidden = WITH_HITS.filter(({ file }) => plain(renamed(file)) === plain(without(file))).map(({ screen, name }) => `${screen}/${name}`);
    expect(hidden, 'files whose picture does not change when the pieces are drawn under another name').toEqual([]);
  });
});
