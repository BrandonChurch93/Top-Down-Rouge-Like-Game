// A STRIKE IS WARNED BY ITS PAINTED KEYS (the keeper's row O303, BUILD-24: "a regular's strike unwarned. Q1's
// part: the painted keys"; the lead's word of Dec 10, 2026, 4:47 AM MT: "Begin with the first of them").
// The rules write a tell (src/sim/enemies/index.ts, setAct), the scene hands it to the item, and the bodies'
// painter lays the body's wind-up keys (src/world/bodies/clip.ts). The pack's part of it: on every level of a
// painted land, every body the director bears there has wind-up keys in the land's pack, and each of them lies
// on a sheet the level's own door loads (the base, or a group `groupsOf` names for the level). A key that is
// not packed, or packed in a group the level does not load, is a strike drawn on the stand-in: unwarned.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { FURTHER_PICTURE, bodyLook, tougherFromLevel } from '../../../src/scenes/level/kinds';
import { buildData, parseLevelId } from '../../../src/sim/contract/index';
import { levelBodies } from '../../../src/sim/director/index';
import { PAINTED } from '../../../src/world/bodies/index';
import { groupsOf, type Shown } from '../../../src/world/sheets/levels';
import type { PackJson } from '../../../src/world/sheets/pack';
import { ROOT } from '../../../pipeline/art/pack.mjs';
import { shownOf } from '../../../pipeline/art/dev/levels.mjs';

/** The time limit of every test of this file, a named number of its own (the rule of tests/world/sheets). */
const FILE_LIMIT_MS = 60_000;

/**
 * The forms whose strike is warned by a set of wind-up keys of the body's own part: a regular and what the rules
 * make as a regular's whole (an event's body), an elite, and a named elite, whose sets are named by its cards.
 * A giant, a fight's body and its parts warn by sets of their own names, held by tests/world/bodies/big.
 */
const WARNED_FORMS: readonly string[] = ['regular', 'event', 'elite', 'namedElite'];
/** A set of wind-up keys by its name: `windup`, or a card's own `<card>-tell` (a named elite's). */
const isTell = (set: string): boolean => set === 'windup' || set.endsWith('-tell');
/** A set of the keys a body walks by. */
const WALK = 'move';

type Line = (typeof PAINTED)[number];
type Pack = Pick<PackJson, 'sheets' | 'frames' | 'looks' | 'groups'>;

/** The part that paints a shown body: the register's line for its look and form (its further picture's part where it has one), else the pack's own row. */
function partOf(pack: Pack, lines: readonly Line[], row: Shown): string | null {
  const line = lines.find((l) => l.id === row.look && l.forms.includes(row.form));
  if (line !== undefined) {
    const further = (row.picture ?? 1) > 1 ? line.further?.find((f) => f.forms.includes(row.form)) : undefined;
    return further?.part ?? line.part;
  }
  const own = pack.looks.filter((l) => l.kind === 'enemy' && l.look === row.look && l.form === row.form);
  return (own.find((l) => (l.picture ?? 1) === (row.picture ?? 1)) ?? own[0])?.part ?? null;
}

/** Every way a body of `shown` would strike unwarned on `level` for want of a packed key, a line a fault; none where all is well. */
function unwarned(pack: Pack, level: string, shown: readonly Shown[], lines: readonly Line[]): string[] {
  const faults: string[] = [];
  const grouped = new Set(Object.values(pack.groups ?? {}).flatMap((g) => [...g.sheets]));
  const loaded = new Set(pack.sheets.map((_s, i) => i).filter((i) => !grouped.has(i)));
  for (const g of groupsOf(pack, level, shown) ?? Object.keys(pack.groups ?? {})) for (const s of pack.groups?.[g]?.sheets ?? []) loaded.add(s);
  for (const row of shown.filter((r) => WARNED_FORMS.includes(r.form))) {
    const who = `${level} ${row.look} ${row.form} ${row.picture ?? 1}`;
    const part = partOf(pack, lines, row);
    if (part === null) { faults.push(`${who}: no painted part`); continue; }
    const sets = pack.looks.find((l) => l.part === part)?.sets;
    if (sets === undefined) { faults.push(`${who}: the pack holds no look of ${part}`); continue; }
    const tells = Object.entries(sets).filter(([name]) => isTell(name));
    if (tells.length === 0 || tells.some(([, keys]) => keys.length === 0)) { faults.push(`${who}: ${part} has no wind-up keys`); continue; }
    for (const [name, keys] of tells) {
      for (const key of keys) {
        const frame = pack.frames[key];
        if (frame === undefined) faults.push(`${who}: ${key} is in no sheet`);
        else if (!loaded.has(frame.sheet)) faults.push(`${who}: ${key} lies on sheet ${frame.sheet}, which the level does not load`);
        if ((sets[WALK] ?? []).includes(key)) faults.push(`${who}: ${key} of ${name} is a key of the walk`);
      }
    }
  }
  return faults;
}

describe('the check itself, on made packs', () => {
  const frame = (sheet: number) => ({ sheet, x: 0, y: 0, w: 8, h: 8, wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
  const sheet = (file: string) => ({ file, width: 8, height: 8, bytes: 1, sha256: '' });
  const LEVEL = 'LA1.1';
  const data = buildData();
  const first = levelBodies(data, data.level(LEVEL as Parameters<typeof data.level>[0])).find((b) => b.form === 'regular')!;
  const id = bodyLook(first.body).id;
  const lines = [{ id, pack: 'la1', part: 'one', forms: ['regular', 'event'] }] as unknown as Line[];
  const shown: Shown[] = [{ look: id, form: 'regular' }];
  const made = (sets: Record<string, string[]>, frames: Record<string, number>, groups: Record<string, number[]>): Pack => ({
    sheets: [sheet('a-0.webp'), sheet('a-1.webp'), sheet('a-2.webp')],
    frames: Object.fromEntries(Object.entries(frames).map(([k, s]) => [k, frame(s)])),
    looks: [{ kind: 'enemy', look: id, form: 'regular', part: 'one', sets }],
    groups: Object.fromEntries(Object.entries(groups).map(([g, sheets]) => [g, { parts: [g], sheets, memoryBytes: 1 }])),
  } as unknown as Pack);

  it('finds no fault where the wind-up keys lie in the body\'s own group', () => {
    expect(unwarned(made({ move: ['one/move-1'], windup: ['one/windup-1'] }, { 'one/move-1': 1, 'one/windup-1': 1 }, { one: [1] }), LEVEL, shown, lines)).toEqual([]);
  }, FILE_LIMIT_MS);

  it('names a body with no wind-up set, a key in no sheet, a key in a group the level does not load, and a wind-up that is a key of the walk', () => {
    expect(unwarned(made({ move: ['one/move-1'] }, { 'one/move-1': 1 }, { one: [1] }), LEVEL, shown, lines)).toEqual([`${LEVEL} ${id} regular 1: one has no wind-up keys`]);
    expect(unwarned(made({ move: ['one/move-1'], windup: ['one/windup-1'] }, { 'one/move-1': 1 }, { one: [1] }), LEVEL, shown, lines)).toEqual([`${LEVEL} ${id} regular 1: one/windup-1 is in no sheet`]);
    expect(unwarned(made({ move: ['one/move-1'], windup: ['one/windup-1'] }, { 'one/move-1': 1, 'one/windup-1': 2 }, { one: [1], other: [2] }), LEVEL, shown, lines))
      .toEqual([`${LEVEL} ${id} regular 1: one/windup-1 lies on sheet 2, which the level does not load`]);
    expect(unwarned(made({ move: ['one/move-1'], windup: ['one/move-1'] }, { 'one/move-1': 1 }, { one: [1] }), LEVEL, shown, lines)).toEqual([`${LEVEL} ${id} regular 1: one/move-1 of windup is a key of the walk`]);
    expect(unwarned(made({ move: ['one/move-1'], windup: ['one/windup-1'] }, { 'one/move-1': 1, 'one/windup-1': 1 }, { one: [1] }), LEVEL, shown, [])).toEqual([]);
    expect(unwarned(made({}, {}, {}), LEVEL, [{ look: 'enemy_of_no_pack', form: 'regular' }], [])).toEqual([`${LEVEL} enemy_of_no_pack regular 1: no painted part`]);
  }, FILE_LIMIT_MS);
});

describe('the game\'s own packs: no body of a painted land strikes unwarned for want of a packed key', () => {
  const shown = shownOf({ sim: { levelBodies }, contract: { buildData, parseLevelId }, kinds: { bodyLook, FURTHER_PICTURE, tougherFromLevel } }) as (level: string) => Shown[];
  /** A land is painted where the bodies' register names a part of its pack. */
  /** The folder of a land's pack: its code in small letters (a land of no code has no pack). */
  const packOf = (land: { code?: string }): string => (land.code ?? '').toLowerCase();
  const painted = levels.filter((land) => packOf(land) !== '' && PAINTED.some((p) => p.pack === packOf(land)) && existsSync(join(ROOT, 'public/assets', packOf(land), 'pack.json')));

  it('finds a painted land', () => {
    expect(painted.length).toBeGreaterThan(0);
  });

  it.each(painted.map((land) => [land.code, land] as const))('%s: on every level, every regular, event body, elite and named elite the director bears has its wind-up keys on a sheet the level loads', (_code, land) => {
    const pack = JSON.parse(readFileSync(join(ROOT, 'public/assets', packOf(land), 'pack.json'), 'utf8')) as PackJson;
    let held = 0;
    for (const row of land.levels) {
      const level = `${land.code}.${row.level}`;
      const rows = shown(level);
      held += rows.filter((r) => WARNED_FORMS.includes(r.form)).length;
      expect(unwarned(pack, level, rows, PAINTED), level).toEqual([]);
    }
    expect(held).toBeGreaterThan(0);
  }, FILE_LIMIT_MS);
});
