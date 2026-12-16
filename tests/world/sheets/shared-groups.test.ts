// THE SHARED PACK'S GROUPS (the lead's ruling of Dec 9, 2026, 3:42 PM MT on the sheets builder's pick: "the
// weapon pictures in groups of the shared pack held from the weapon's taking, is mine to build"; "all groups
// stay held at load as today until the load in mid-run is measured"). A part of the shared pack that the table
// the effects painter's table (src/world/effects/held-by.json; his word of Dec 9, 2026, 10:53 PM MT) names with
// ids lies on sheets of its own, a group by the part's name, with the weapons whose holding draws it; a part he
// names "always" and a part he does not name are of the shared pack's base, as before. The shared pack is
// entered with no level, so every group of it is loaded with it: held at load, as today.
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { fusions, weapons } from '../../../src/data/index';
import { SHARED } from '../../../src/world/index';
import { framesOfGroup, groupOfPart, groupsOfWeapon, type PackJson } from '../../../src/world/sheets/pack';
import { ROOT, SHARED_ALWAYS, SHARED_GROUPS, SHARED_PACK, buildAll, groupOf, sharedGroupsOf } from '../../../pipeline/art/pack.mjs';

/** The time limit of every test of this file (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const TEST_PART = join(ROOT, 'pipeline/art/test-part');
const WORK = join(ROOT, 'out/work/shared-groups-vitest');
afterAll(() => rmSync(WORK, { recursive: true, force: true }));

/** The test's two parts, laid in the shared pack under names of their own: the body as `fx-one`, the floor as `fx-two`. */
function sharedParts(name: string): string {
  const src = join(WORK, name);
  rmSync(src, { recursive: true, force: true });
  cpSync(join(TEST_PART, 'test-body'), join(src, 'fx-one'), { recursive: true });
  cpSync(join(TEST_PART, 'test-floor'), join(src, 'fx-two'), { recursive: true });
  for (const part of ['fx-one', 'fx-two']) {
    const path = join(src, part, 'part.json');
    const m = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
    m.part = part;
    m.pack = SHARED_PACK;
    writeFileSync(path, JSON.stringify(m));
  }
  return src;
}

describe('the group of a part of the shared pack', () => {
  const part = (pack: string) => ({ name: 'p', pack, looks: [{ kind: 'spark' }], held: [] });

  it('is the part\'s own name where the table names the part, and none where it does not or no table is given', () => {
    expect(SHARED_PACK).toBe(SHARED);
    expect(groupOf(part(SHARED_PACK), { p: ['a_weapon'] })).toBe('p');
    expect(groupOf(part(SHARED_PACK), { q: ['a_weapon'] })).toBeNull();
    expect(groupOf(part(SHARED_PACK), {})).toBeNull();
    expect(groupOf(part(SHARED_PACK))).toBeNull();
  });

  it('leaves a land\'s parts as they were: the table names no group of a land', () => {
    expect(groupOf(part('la1'), { p: ['a_weapon'] })).toBeNull();
    expect(groupOf({ name: 'p', pack: 'la1', looks: [{ kind: 'enemy' }], held: [] }, {})).toBe('p');
  });
});

describe('the packer lays a named part of the shared pack on sheets of its own', () => {
  const src = sharedParts('named');
  const plain = buildAll({ src, format: 'png', shared: {} });
  const built = buildAll({ src, format: 'png', shared: { 'fx-one': ['w_one', 'w_two'] } });
  const json = built.packs.get(SHARED_PACK)!.json as PackJson;

  it('makes no group where the table is empty: the shared pack is one whole, as before', () => {
    expect(plain.faults).toEqual([]);
    const whole = plain.packs.get(SHARED_PACK)!.json as PackJson;
    expect(whole.groups).toBeUndefined();
    expect(whole.sheets.every((s) => s.group === undefined)).toBe(true);
  });

  it('names the group by the part, with its weapons, and keeps its frames off the base\'s sheets', () => {
    expect(built.faults).toEqual([]);
    expect(Object.keys(json.groups ?? {})).toEqual(['fx-one']);
    const g = json.groups!['fx-one']!;
    expect(g.parts).toEqual(['fx-one']);
    expect(g.weapons).toEqual(['w_one', 'w_two']);
    expect(g.sheets.length).toBeGreaterThan(0);
    for (const i of g.sheets) expect(json.sheets[i]!.group).toBe('fx-one');
    expect(g.memoryBytes).toBe(g.sheets.reduce((n, i) => n + json.sheets[i]!.width * json.sheets[i]!.height * 4, 0));
    for (const [key, f] of Object.entries(json.frames)) expect(json.sheets[f.sheet]!.group, key).toBe(groupOfPart(json, key.slice(0, key.indexOf('/'))) ?? undefined);
    expect(framesOfGroup(json, 'fx-one').length).toBeGreaterThan(0);
    expect(framesOfGroup(json, 'fx-one').every((k) => k.startsWith('fx-one/'))).toBe(true);
    // the other part is of the base
    expect(groupOfPart(json, 'fx-two')).toBeNull();
    // the whole is still said, for the ledger
    expect(json.memoryBytes).toBe(json.sheets.reduce((n, s) => n + s.width * s.height * 4, 0));
  });

  it('moves no frame\'s size, anchor or name: the frames of the two packs are the same but for their place', () => {
    const whole = plain.packs.get(SHARED_PACK)!.json as PackJson;
    expect(Object.keys(json.frames).sort()).toEqual(Object.keys(whole.frames).sort());
    for (const [key, f] of Object.entries(json.frames)) {
      const { sheet: _a, x: _b, y: _c, ...mine } = f as unknown as Record<string, unknown>;
      const { sheet: _d, x: _e, y: _f, ...theirs } = whole.frames[key] as unknown as Record<string, unknown>;
      expect(mine, key).toEqual(theirs);
    }
  });

  it('answers the groups a weapon\'s holding draws, in the pack\'s order, and none for a weapon no group names', () => {
    expect(groupsOfWeapon(json, 'w_one')).toEqual(['fx-one']);
    expect(groupsOfWeapon(json, 'w_two')).toEqual(['fx-one']);
    expect(groupsOfWeapon(json, 'w_none')).toEqual([]);
    expect(groupsOfWeapon(plain.packs.get(SHARED_PACK)!.json as PackJson, 'w_one')).toEqual([]);
  });

  it('names a fault where the table names a part that is no part of the shared pack', () => {
    const wrong = buildAll({ src, format: 'png', shared: { 'fx-none': ['w_one'] } });
    expect(wrong.faults.join('\n')).toMatch(/fx-none.*no part of the shared pack/);
    // a shared pack of ONE part is a shared pack: the table is asked of it as of any other
    const one = sharedParts('one');
    rmSync(join(one, 'fx-two'), { recursive: true, force: true });
    const alone = buildAll({ src: one, format: 'png', shared: { 'fx-none': ['w_one'] } });
    expect(alone.faults.join('\n')).toMatch(/fx-none.*no part of the shared pack/);
    expect(buildAll({ src: one, format: 'png', shared: { 'fx-one': ['w_one'] } }).faults).toEqual([]);
  });
});

describe('the table on disk (the effects painter\'s src/world/effects/held-by.json)', () => {
  const whole = JSON.parse(readFileSync(join(ROOT, SHARED_GROUPS), 'utf8')) as Record<string, string | string[]>;
  const table = sharedGroupsOf(ROOT) as Record<string, string[]>;
  const pack = JSON.parse(readFileSync(join(ROOT, 'public/assets', SHARED_PACK, 'pack.json'), 'utf8')) as PackJson;

  it('stands, and the packer reads of it the parts with ids alone: an "always" part is no group', () => {
    expect(existsSync(join(ROOT, SHARED_GROUPS))).toBe(true);
    const always = Object.keys(whole).filter((part) => whole[part] === SHARED_ALWAYS);
    expect(always.length).toBeGreaterThan(0);
    expect(Object.keys(table).sort()).toEqual(Object.keys(whole).filter((part) => whole[part] !== SHARED_ALWAYS).sort());
    for (const part of always) expect(groupOfPart(pack, part), part).toBeNull();
  });

  it('names parts of the shared pack on disk alone, each group with weapons or fusions of the made data', () => {
    const ids = new Set([...Object.keys(weapons), ...Object.keys(fusions)]);
    for (const part of Object.keys(whole)) expect(Object.keys(pack.parts), part).toContain(part);
    for (const [part, held] of Object.entries(table)) {
      expect(held.length, part).toBeGreaterThan(0);
      for (const id of held) expect(ids.has(id), `${part}: ${id}`).toBe(true);
    }
  });

  it('is what the pack on disk was made by: a group for each part with ids and for no other', () => {
    expect(Object.keys(pack.groups ?? {}).sort()).toEqual(Object.keys(table).sort());
    for (const [part, held] of Object.entries(table)) expect(pack.groups![part]!.weapons, part).toEqual(held);
  });

  it('says the whole of the shared pack still, groups and all, for the ledger (held at load: tests/world/sheets/groups.test.ts, the door)', () => {
    expect(pack.memoryBytes).toBe(pack.sheets.reduce((n, sh) => n + sh.width * sh.height * 4, 0));
    expect(Object.values(pack.groups ?? {}).reduce((n, g) => n + g.memoryBytes, 0)).toBeLessThan(pack.memoryBytes);
  });
});
