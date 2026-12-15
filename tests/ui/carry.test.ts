// The carried layouts (src/ui/layouts/) are copies, byte for byte, of the composed layouts of
// research/round7/compose/layouts/. Where the source is checked out, a copy that differs fails here; where
// it is not (a sparse clone without research/), the comparison is skipped by name and the copies are still
// held against their own manifest.
// One thing a copy may hold that its source does not: a value CARRY.json names under `fills`, laid by the carry
// where the planning's file leaves a blank of the data's words open (tests/ui/carried-blanks.test.ts).
// Two lists name the copies: CARRY.json with MANIFEST.json (the screens of Phase 1, src/ui/carry-layouts.mjs)
// and a file a screen in src/ui/carry/ (src/ui/carry-screen.mjs), so that a new screen joins by its own
// files alone.
// A second source, pipeline/compose/layouts/, holds the build's own composed files (the lead's BUILD-27 and
// his ruling of Dec 3, 7:12 AM MT): each copy of it is named not approved in its ledger, by file; the
// planning's file is the one carried where both sources hold a name; the carry writes nothing but its own
// copies and ledgers.
// One exception to "the planning's where both hold a name", named by CARRY.json's `inPlace` (the keeper's row
// O2659; the lead's ruling s2ao of Dec 10, 2026): a moment of the build's that stands IN PLACE of a planning's,
// in the windows the build's source holds and no other. The copy keeps the planning's name; its ledger names it
// not approved and names the build's file; the planning's file stands in its source as it was.
import './fit/limit-files';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import carry from '../../src/ui/layouts/CARRY.json';
import manifest from '../../src/ui/layouts/MANIFEST.json';
import { buildMoments, buildNames, carriedNames, filled } from '../../src/ui/carry-layouts.mjs';
import { BUILD, BUILT, NOT_APPROVED, PLANNING, SOURCE, fromOf, listMoments, partsOf, screenLists, screenNames, screenSums } from '../../src/ui/carry-screen.mjs';
import { hasLayout, layoutMoments } from '../../src/ui/layouts';
import type { Family } from '../../src/ui/window-rule';
import { patience } from './fit/patience';

const here = (path: string): URL => new URL(`../../${path}`, import.meta.url);
const COPIES = 'src/ui/layouts';
const sha = (path: string): string => createHash('sha256').update(readFileSync(here(path))).digest('hex');
type Sums = Record<string, { sha256: string; bytes: number; notApproved?: true; filled?: true; inPlaceOf?: string }>;
/** The sha256 of what the carry lays for a name from the planning's file: the file itself, or with the values CARRY.json's `fills` name laid (tests/ui/carried-blanks.test.ts holds what a fill may change). */
const laidSha = (name: string): string => createHash('sha256').update((filled as (name: string, bytes: Buffer) => Buffer)(name, readFileSync(here(`${SOURCE}/${name}`)))).digest('hex');
const lists: { screen: string; moments: string[]; build?: { source: string; moments: string[] }; files: Sums }[] = screenLists();
const root = fileURLToPath(new URL('../../', import.meta.url));
/** The folders the carry never writes in (the lead, Dec 3, 7:12 AM MT). */
const NEVER_WRITTEN = ['pipeline/compose', 'research', 'references', 'game-plan', 'prompts'];
/** The time a whole carry into a folder aside may take, in ms: every layout is read and written once. A test's patience, not a number of the game. */
const CARRY_MS = 120_000;
const names: string[] = [...carriedNames(), ...screenNames()];
const sums: Sums = { ...(manifest as unknown as { files: Sums }).files, ...(screenSums() as Sums) };

/** A string that names a place from a root: of a host or a machine (a slash or a backslash first), of a drive, or by `file:`. */
const fromRoot = (text: string): boolean => /^(?:[\\/]|[A-Za-z]:[\\/]|file:)/.test(text);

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
  }, patience('carryCopiesThere'));
  it('every copy is the bytes its manifest names', () => {
    expect(Object.keys(sums).sort()).toEqual([...names].sort());
    for (const name of names) expect(sha(`${COPIES}/${name}`), name).toBe(sums[name]!.sha256);
  }, patience('carryCopyBytes'));
  it('no string of any file under src/ui/layouts/ or src/ui/carry/ is a path from a root: the built site loads everything by a relative path (tools/hostcheck.mjs, "js path from the root")', () => {
    /** Every string of a file's JSON, its keys too. */
    const strings = (value: unknown, into: string[] = []): string[] => {
      if (typeof value === 'string') into.push(value);
      else if (Array.isArray(value)) for (const v of value) strings(v, into);
      else if (value !== null && typeof value === 'object') for (const [k, v] of Object.entries(value)) { into.push(k); strings(v, into); }
      return into;
    };
    // The control: the string the 24 files of Main held (the lead's mail of Dec 3, 2026, 8:41 AM MT) is caught, and the planning's own is not.
    expect(fromRoot('/home/user/workspace/tdr_r6/references/kit/parts/redraw/seal.seal.png')).toBe(true);
    expect(fromRoot('references/kit/parts/redraw/seal.seal.png')).toBe(false);
    const filesIn = (folder: string): string[] => readdirSync(here(folder), { withFileTypes: true })
      .flatMap((d) => (d.isDirectory() ? filesIn(`${folder}/${d.name}`) : d.name.endsWith('.json') ? [`${folder}/${d.name}`] : []));
    const files = [...filesIn(COPIES), ...filesIn('src/ui/carry')];
    expect(files.length).toBeGreaterThanOrEqual(names.length);
    const faults = files.filter((file) => strings(JSON.parse(readFileSync(here(file), 'utf8'))).some(fromRoot));
    expect(faults).toEqual([]);
  }, patience('carryNoRootPath'));
  const source = existsSync(here(SOURCE));
  (source ? it : it.skip)('every copy equals its source: the planning\'s in research/round7/compose/layouts, a copy named not approved in pipeline/compose/layouts (skipped where research/ is not checked out)', () => {
    for (const name of names) {
      const from = sums[name]!.notApproved === true ? BUILD : SOURCE;
      // A copy that stands in place of a planning's is the build's file its ledger names, under the planning's name.
      const read = sums[name]!.inPlaceOf === undefined ? name : `${name.slice(0, name.indexOf('/'))}/${sums[name]!.inPlaceOf}`;
      expect(existsSync(here(`${from}/${read}`)), `${read} is in the source ${from}`).toBe(true);
      expect(sha(`${COPIES}/${name}`), name).toBe(from === SOURCE ? laidSha(name) : sha(`${from}/${read}`));
    }
  }, CARRY_MS);
  it('a copy of the build\'s own source is named not approved by file, its moment\'s name says so, and no other copy is but one that stands in place of a planning\'s (the clause of `inPlace` below)', () => {
    const notApproved = names.filter((name) => sums[name]!.notApproved === true && sums[name]!.inPlaceOf === undefined);
    expect(notApproved.length).toBeGreaterThan(0);
    // Each is in the build's source to the byte (pipeline/ is in every clone), and the name of its moment holds the words.
    for (const name of notApproved) {
      expect(partsOf(name.slice(name.indexOf('/') + 1))!.moment, name).toContain(NOT_APPROVED);
      expect(existsSync(here(`${BUILD}/${name}`)), `${name} is in ${BUILD}`).toBe(true);
      expect(sha(`${COPIES}/${name}`), name).toBe(sha(`${BUILD}/${name}`));
    }
    // The ledgers name them: CARRY.json's `build` and each list's `build.moments`; a moment of the planning's lists is never one.
    const told = [...buildNames(), ...lists.flatMap((l) => Object.keys(l.files).filter((f) => (l.build?.moments ?? []).includes(partsOf(f)!.moment)).map((f) => `${l.screen}/${f}`))];
    expect([...notApproved].sort()).toEqual([...told].sort());
    for (const l of lists) for (const moment of l.build?.moments ?? []) expect(l.moments, `${l.screen}/${moment}`).not.toContain(moment);
    for (const l of lists) if (l.build !== undefined) expect(l.build.source, l.screen).toBe(BUILD);
    const list = carry as unknown as { screens: Record<string, string[]> };
    for (const [id, moments] of Object.entries(buildMoments() as Record<string, string[]>)) for (const moment of moments) expect(list.screens[id] ?? [], `${id}/${moment}`).not.toContain(moment);
  }, patience('carryNotApproved'));
  it('the source a name is carried from: the planning\'s where it holds the name, also where both do; the build\'s where it alone does; none where neither does', () => {
    const planned = ['a_computer.json', 'both_computer.json'], offered = ['both_computer.json', `b_${NOT_APPROVED}_computer.json`];
    expect(fromOf('a_computer.json', planned, offered)).toBe(PLANNING);
    expect(fromOf('both_computer.json', planned, offered)).toBe(PLANNING);
    expect(fromOf(`b_${NOT_APPROVED}_computer.json`, planned, offered)).toBe(BUILT);
    expect(fromOf('c_computer.json', planned, offered)).toBeNull();
    // A moment of CARRY.json's `screens` is offered nothing by the build's source.
    expect(fromOf(`b_${NOT_APPROVED}_computer.json`, planned, [])).toBeNull();
  });
  (source ? it : it.skip)('where both sources hold a file of one name the planning\'s is the copy (skipped where research/ is not checked out)', () => {
    // Any name the build's source holds that the planning's holds too: the copy, if carried, is the planning's and is not named not approved.
    const offered = readdirSync(here(BUILD), { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((d) => readdirSync(here(`${BUILD}/${d.name}`)).map((f) => `${d.name}/${f}`));
    expect(offered.length).toBeGreaterThan(0);
    for (const name of offered.filter((n) => existsSync(here(`${SOURCE}/${n}`)) && names.includes(n))) {
      expect(sums[name]!.notApproved, name).toBeUndefined();
      expect(sha(`${COPIES}/${name}`), name).toBe(laidSha(name));
    }
  }, patience('carryBothSources'));
  /** CARRY.json's `inPlace` as a list: a screen, the planning's moment, the build's moment that stands in its place. */
  const pairs = Object.entries((carry as unknown as { inPlace?: Record<string, Record<string, string>> }).inPlace ?? {})
    .flatMap(([screen, of]) => Object.entries(of).map(([moment, own]) => ({ screen, moment, own })));
  /** The copies of a screen's moment, as "screen/file". */
  const copiesOf = (screen: string, moment: string): string[] => names.filter((name) => name.startsWith(`${screen}/`) && partsOf(name.slice(screen.length + 1))?.moment === moment);
  it('a moment CARRY.json pairs under `inPlace` stands under the planning\'s name with the build\'s bytes in the windows the build\'s source holds, named not approved and by the build\'s file; in every other window the copy is not the build\'s; the build\'s moment is carried under no name of its own', () => {
    expect(pairs.length).toBeGreaterThan(0);
    let placed = 0;
    /** Over all pairs: the copies under a pair's planning's moment in a window the build composed nothing for. */
    let kept = 0;
    for (const { screen, moment, own } of pairs) {
      expect(own, `${screen}/${own}`).toContain(NOT_APPROVED);
      // pipeline/ is in every clone: the build's files of the moment are read where they stand.
      const held = existsSync(here(`${BUILD}/${screen}`)) ? readdirSync(here(`${BUILD}/${screen}`)).filter((file) => partsOf(file)?.moment === own) : [];
      expect(held.length, `${BUILD}/${screen} holds files of ${own}`).toBeGreaterThan(0);
      const stood = copiesOf(screen, moment);
      // For those windows alone. A moment the build composed in every window keeps none of the planning's, so the copies are as
      // many as the build's files at the least; the count after the walk (`kept`) says why the clause of the other windows still bites.
      expect(stood.length, `${screen}/${moment}`).toBeGreaterThanOrEqual(held.length);
      for (const from of held) expect(stood, `${screen}/${from}`).toContain(`${screen}/${moment}${from.slice(own.length)}`);
      for (const name of stood) {
        const from = `${own}${name.slice(screen.length + 1 + moment.length)}`;
        if (held.includes(from)) {
          expect(sums[name]!.notApproved, name).toBe(true);
          expect(sums[name]!.inPlaceOf, name).toBe(from);
          expect(sha(`${COPIES}/${name}`), name).toBe(sha(`${BUILD}/${screen}/${from}`));
          placed += 1;
        } else {
          expect(sums[name]!.notApproved, name).toBeUndefined();
          expect(sums[name]!.inPlaceOf, name).toBeUndefined();
          kept += 1;
        }
      }
      expect(copiesOf(screen, own), `${screen}/${own}`).toEqual([]);
      for (const l of lists.filter((l) => l.screen === screen)) expect(listMoments(l), `${screen}/${own}`).not.toContain(own);
      expect((buildMoments() as Record<string, string[]>)[screen] ?? [], `${screen}/${own}`).not.toContain(own);
    }
    // The clause of the other windows is asked of one pair at the least: it cannot go empty while every pair stands whole.
    expect(kept).toBeGreaterThan(0);
    // No copy names a file it stands in place of but those.
    expect(names.filter((name) => sums[name]!.inPlaceOf !== undefined).length).toBe(placed);
  }, patience('carryNotApproved'));
  (source ? it : it.skip)('under a copy that stands in place the planning\'s file is in its source, and its bytes are not the copy\'s: the carry lays the copy and changes no file of the planning (skipped where research/ is not checked out)', () => {
    const stood = names.filter((name) => sums[name]!.inPlaceOf !== undefined);
    expect(stood.length).toBeGreaterThan(0);
    for (const name of stood) {
      expect(existsSync(here(`${SOURCE}/${name}`)), `${name} is in ${SOURCE}`).toBe(true);
      expect(laidSha(name), name).not.toBe(sums[name]!.sha256);
    }
  }, patience('carryBothSources'));
  const git = existsSync(here('.git'));
  (git ? it : it.skip)('the carry writes nothing under pipeline/compose/, research/, references/, game-plan/ or prompts/: a whole carry into a folder aside leaves them as they were (skipped where there is no commit to compare with)', () => {
    const standing = (): string => execFileSync('git', ['status', '--porcelain', '--untracked-files=all', '--', ...NEVER_WRITTEN], { cwd: root }).toString();
    const sumsOf = (folder: string): string[] => execFileSync('git', ['ls-files', '-s', '--', folder], { cwd: root }).toString().split('\n').filter((l) => l !== '');
    const aside = `${root}out/work/carry-aside`;
    rmSync(aside, { recursive: true, force: true });
    mkdirSync(aside, { recursive: true });
    const before = standing();
    const tracked = sumsOf(BUILD).length;
    execFileSync('node', ['src/ui/carry-layouts.mjs', '--to', aside], { cwd: root });
    execFileSync('node', ['src/ui/carry-screen.mjs', ...lists.map((l) => l.screen), '--to', aside], { cwd: root });
    expect(standing()).toBe(before);
    expect(sumsOf(BUILD).length).toBe(tracked);
    // What was laid aside is what stands in src/ui/: the same names, the same bytes.
    const laid = readdirSync(`${aside}/layouts`, { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((d) => readdirSync(`${aside}/layouts/${d.name}`).map((f) => `${d.name}/${f}`));
    expect(laid.sort()).toEqual([...names].sort());
    for (const name of names) expect(createHash('sha256').update(readFileSync(`${aside}/layouts/${name}`)).digest('hex'), name).toBe(sums[name]!.sha256);
    rmSync(aside, { recursive: true, force: true });
  }, CARRY_MS);
  it('every screen and moment of CARRY.json has a layout for each family and each text size; a moment of src/ui/carry/ has one for each text size in every family that holds it at the first', () => {
    const list = carry as unknown as { families: Family[]; textSizes: number[]; screens: Record<string, string[]> };
    const screens: Record<string, string[]> = { ...list.screens };
    for (const [id, moments] of Object.entries(buildMoments() as Record<string, string[]>)) screens[id] = [...(screens[id] ?? []), ...moments];
    const named = Object.entries(screens).flatMap(([id, moments]) => moments.map((m) => `${id}/${m}`));
    // A carried screen's moment is held where its source holds it (a panel of one family only): its files tell.
    const held = lists.flatMap((l) => Object.keys(l.files).map((f) => ({ screen: l.screen, ...partsOf(f)! as { moment: string; family: Family; size: number } })));
    for (const family of list.families) {
      // The page opens a moment by its layout at the first Text size; a moment the source composed at one other size alone ("text_size_125") is carried and not listed.
      const own = [...new Set(held.filter((h) => h.family === family && h.size === list.textSizes[0]).map((h) => `${h.screen}/${h.moment}`))];
      expect(layoutMoments(family)).toEqual([...named, ...own].sort());
    }
    for (const [id, moments] of Object.entries(screens)) {
      for (const moment of moments) for (const family of list.families) for (const pct of list.textSizes) expect(hasLayout(id, moment, family, pct), `${id}/${moment} ${family} ${pct}`).toBe(true);
    }
    for (const h of held) {
      if (!hasLayout(h.screen, h.moment, h.family, list.textSizes[0]!)) continue;
      for (const pct of list.textSizes) expect(hasLayout(h.screen, h.moment, h.family, pct), `${h.screen}/${h.moment} ${h.family} ${pct}`).toBe(true);
    }
    for (const l of lists) expect([...new Set(Object.keys(l.files).map((f) => partsOf(f)?.moment))].sort(), l.screen).toEqual([...listMoments(l)].sort());
  });
});
