// WHAT A WEAPON READS IS SAID ON ITS DEFINITION (the lead's row of Dec 6, 2026, 9:32 AM MT, from the cards and
// chests builder's ask: "put what a weapon reads on its WeaponDef, so his table can go ... no number of the
// rules moves"). The cards' rule of a relic no held weapon reads (src/sim/cards/unread.ts) said by hand which
// weapon reads which figure of build.derived, 24 rows held to the weapons' files as text. The rows are the
// weapons' to say: `reads` on WeaponDef (src/sim/weapons/frame.ts), one list a weapon, in its own file.
//
// A ROW IS HELD THREE WAYS, one clause a test:
//  (1) BY A MEASURE. The weapon is carried alone, every relic of the data beside it at the rank cap (so that
//      a figure read only when a relic gives it, the Quiver's share of an extra shot, is asked), still bodies
//      on a lattice about the knight (so that it hits: the crit is asked on a hit), and build.derived is
//      wrapped so that every key the rules GET of it while step 7 runs is noted. The row is those keys, no
//      more and no fewer, in the base form and the evolved one (a fusion: its one form).
//  (2) BY THE TEXT, from below: a figure the weapon's own file names is in its row.
//  (3) BY THE TEXT, from above: a row holds no figure the text cannot reach (its own file, a helper of the
//      folder it calls, a kin weapon's file it imports from: the cards builder's reading, moved over). The
//      text alone over-reads (the Comet Flail imports two helpers of the Fireball's file and reads neither the
//      extra count nor its share, which the Fireball's own tick reads): that is why (1) is the row's measure
//      and the text its two fences.
//
// No number and no name of the game is typed: the figures are the keys of build.derived as the rules make it,
// the weapons the registry's, the relics the data's, the rank the data's cap, the lattice's step the rider's
// own body radius. The bed's own sizes (cells aside, seconds run) are named below and are no number of the game.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { relics, settingNumber } from '../../../src/data/index';
import type { DataId, Derived } from '../../../src/sim/contract/index';
import { FRAME_READS } from '../../../src/sim/weapons/frame';
import type { Figure, WeaponDef } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { ROOT, run, still, weaponFixture } from './helper';
import type { Form } from './helper';

/** Every test of this file reads the rules' files or runs 24 weapons' beds: its time limit is its own, not vitest's. */
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The bed of the measure: bodies stand on a square lattice of this many cells to each side of the knight. */
const CELLS_ASIDE = 4;
/** The bed of the measure runs this many seconds of step 7 (a bed's length, no number of the game). */
const SPAN_S = 10;

const WEAPONS_DIR = 'src/sim/weapons';
const FRAME_FILE = `${WEAPONS_DIR}/frame.ts`;
const STATS_FILE = `${WEAPONS_DIR}/stats.ts`;
const REGISTRY: WeaponDef[] = Object.values(WEAPONS);
const fileOf = (weapon: DataId) => `${WEAPONS_DIR}/${weapon}.ts`;
const rowOf = (def: WeaponDef): string[] => [...def.reads].sort();

// ---- the figures: the keys of build.derived as the rules make it ----
const flatKeys = (d: Derived): string[] => [...Object.keys(d).filter((k) => k !== 'more'), ...Object.keys(d.more).map((k) => `more.${k}`)];

/** The bed of the measure for one weapon in one form; `got` fills with every key of build.derived the rules get. */
function bed(def: WeaponDef, form: Form): { got: Set<string>; figures: string[]; hits: () => number; go: () => void } {
  const cap = settingNumber('rank_cap');
  const fx = weaponFixture(def.id, cap, form);
  fx.state.build.relics = Object.keys(relics.items).map((item) => ({ item, rank: cap, form: 'base' as const, since: fx.state.clock.tick, own: {} }));
  weapons.rebuild(fx.state, fx.ctx);
  const step = settingNumber('rider_body_radius_L');
  for (let a = -CELLS_ASIDE; a <= CELLS_ASIDE; a++) for (let b = -CELLS_ASIDE; b <= CELLS_ASIDE; b++) still(fx, a * step, b * step);
  const made = fx.state.build.derived;
  const got = new Set<string>();
  const more = new Proxy(made.more, { get: (t, k) => { if (typeof k === 'string') got.add(`more.${k}`); return Reflect.get(t, k) as unknown; } });
  fx.state.build.derived = new Proxy(made, { get: (t, k) => { if (k === 'more') return more; if (typeof k === 'string') got.add(k); return Reflect.get(t, k) as unknown; } });
  return { got, figures: flatKeys(made), hits: () => fx.hits.length, go: () => run(fx, fx.ctx.ticks(SPAN_S)) };
}
const formsOf = (def: WeaponDef): Form[] => (def.prefix === 'f' ? ['fusion'] : ['base', 'evolved']);
/** The keys of build.derived a weapon gets, over its forms; and the hits it landed (the bed is one it hits on). */
function measured(def: WeaponDef): { got: string[]; hits: number } {
  const got = new Set<string>();
  let hits = 0;
  for (const form of formsOf(def)) {
    const b = bed(def, form);
    b.go();
    for (const key of b.got) got.add(key);
    hits += b.hits();
  }
  return { got: [...got].sort(), hits };
}
const FIGURES = bed(REGISTRY[0]!, formsOf(REGISTRY[0]!)[0]!).figures;

// ---- the reading of the weapons' text (the cards builder's, tests/sim/cards/unread.test.ts, moved over) ----
/** A file's code: its comments taken out, so that a figure named in a comment is not read. */
const code = (rel: string) => readFileSync(join(ROOT, rel), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
const TEXT = new Map(readdirSync(join(ROOT, WEAPONS_DIR)).filter((n) => n.endsWith('.ts')).map((n) => [`${WEAPONS_DIR}/${n}`, code(`${WEAPONS_DIR}/${n}`)]));
const textOf = (file: string) => TEXT.get(file) ?? '';
const OWN_FILES = new Map(REGISTRY.map((def) => [fileOf(def.id), def.id]));
/** The files a file imports from, of its own folder, type imports left out. */
const importsOf = (file: string) => [...textOf(file).matchAll(/^import (?!type )[^;]*? from '\.\/([\w-]+)';/gm)].map((m) => `${WEAPONS_DIR}/${m[1]}.ts`);
/** A helper: a file of the weapons' folder, not a weapon's own and not stats.ts, that a weapon's file imports from. */
const HELPERS = [...new Set([...OWN_FILES.keys()].flatMap(importsOf))].filter((file) => !OWN_FILES.has(file) && file !== STATS_FILE);
const exportsOf = (file: string) => [...textOf(file).matchAll(/^export (?:async )?function (\w+)/gm)].map((m) => m[1]!);
/**
 * A figure named as a read of build.derived: `d.name` or `derived.name` (the weapons' Fire carries it as `d`),
 * a key of `more` as `d.more['key']` or `d.more.key`. A like word of another thing (the rider's maxHp, a
 * body's) is no read of the build's figure.
 */
function names(file: string, figure: string): boolean {
  const [head, key] = figure.split('.');
  const word = key === undefined ? `${head}\\b` : `${head}(?:\\.|\\[['"])${key}\\b`;
  return new RegExp(`\\b(?:d|derived)\\.${word}`).test(textOf(file));
}
/** The text can reach the figure from the weapon: its own file, a helper it calls, a kin's file it imports from. */
function reaches(weapon: DataId, figure: string, seen: DataId[] = []): boolean {
  const file = fileOf(weapon);
  if (names(file, figure)) return true;
  const imported = importsOf(file);
  if (HELPERS.some((helper) => imported.includes(helper) && names(helper, figure) && new RegExp(`\\b(?:${exportsOf(helper).join('|')})\\(`).test(textOf(file)))) return true;
  return imported.some((other) => {
    const kin = OWN_FILES.get(other);
    return kin !== undefined && !seen.includes(kin) && reaches(kin, figure, [...seen, weapon]);
  });
}

describe('what a weapon reads is said on its definition', () => {
  it('every weapon of the registry has a row of figures of build.derived, each named once', () => {
    expect(REGISTRY.length).toBeGreaterThan(0);
    for (const def of REGISTRY) {
      expect(existsSync(join(ROOT, fileOf(def.id))), fileOf(def.id)).toBe(true);
      const row = rowOf(def);
      expect(row.length, `${def.id} says what it reads`).toBeGreaterThan(0);
      expect(row.filter((figure) => !FIGURES.includes(figure)), `${def.id}: a name that is no figure of build.derived`).toEqual([]);
      expect(new Set(row).size, `${def.id}: a figure named twice`).toBe(row.length);
    }
  });

  it('the frame\'s list is the figures the frame\'s file names, and every row holds it', () => {
    const frame: readonly Figure[] = FRAME_READS;
    expect([...frame].sort()).toEqual(FIGURES.filter((figure) => names(FRAME_FILE, figure)).sort());
    expect(frame.length).toBeGreaterThan(0);
    for (const def of REGISTRY) expect(frame.filter((figure) => !rowOf(def).includes(figure)), `${def.id}: the frame's figures its row lacks`).toEqual([]);
  });

  it('a weapon\'s row is the keys of build.derived it gets while it fires, no more and no fewer', () => {
    const wrong: string[] = [];
    let beyondTheFrame = 0;
    for (const def of REGISTRY) {
      const { got, hits } = measured(def);
      expect(hits, `${def.id} lands a hit on the bed`).toBeGreaterThan(0);
      if (got.join() !== rowOf(def).join()) wrong.push(`${def.id}: the row says [${rowOf(def).join(', ')}], it gets [${got.join(', ')}]`);
      if (got.some((figure) => !FRAME_READS.includes(figure as Figure))) beyondTheFrame += 1;
    }
    expect(wrong, 'rows of `reads` to change (src/sim/weapons/<weapon>.ts)').toEqual([]);
    expect(beyondTheFrame, 'the measure tells a weapon from the frame').toBeGreaterThan(0);
    expect(new Set(REGISTRY.map((def) => rowOf(def).join())).size, 'the rows are not all one').toBeGreaterThan(1);
  });

  it('a figure a weapon\'s own file names is in its row', () => {
    const lacking: string[] = [];
    for (const def of REGISTRY) {
      for (const figure of FIGURES) if (names(fileOf(def.id), figure) && !rowOf(def).includes(figure)) lacking.push(`${def.id}: ${figure}`);
    }
    expect(lacking).toEqual([]);
  });

  it('a row holds no figure the text cannot reach from the weapon\'s file', () => {
    expect(HELPERS.length, 'the weapons\' files import from helpers of their folder').toBeGreaterThan(0);
    const beyond: string[] = [];
    for (const def of REGISTRY) {
      for (const figure of rowOf(def)) if (!reaches(def.id, figure)) beyond.push(`${def.id}: ${figure}`);
    }
    expect(beyond).toEqual([]);
  });
});
