// The regular Battering Rammer's painted keys (assets-src/body-la1-battering-rammer/; the giants' painter's by the
// lead's word of Dec 4, 2026, 9:04 AM MT, cut in /root/bodies_builder's format): what the pack is handed is whole,
// holds the keys the plan's column Heavy names, comes from the tool's untouched files, is sized by the plan and
// stands on one foot point at one scale. The code that plays the column Heavy is the bodies' builder's
// (src/world/bodies/plan.ts) and is not asked here.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { planTable } from '../../../../src/data/plan-tables';
import { drawnLengthL } from '../../../../src/world/bodies/plan';
import { readPng } from '../png';

const PART = 'assets-src/body-la1-battering-rammer';
const LOOK = 'enemy_la1_battering_rammer';
const CLASS = 'Heavy';

interface Part {
  part: string;
  pack: string;
  size: { px: number; L: number; pick: string };
  anchor: [number, number];
  edge?: string;
  frames: { name: string; file: string; from: string; of?: [string, string] }[];
  looks: { kind: string; look: string; form: string; sets: Record<string, string[]> }[];
}
interface Index {
  canvas: { width: number; height: number; footX: number; footY: number };
  keys: Record<string, { sheet: string; sheetSha256: string; box: [number, number, number, number]; factor: number }>;
}
interface Spec { reference: { key: string; lengthPx: number }; sheets: Record<string, string[]> }

/** The time a test that reads a carried file or decodes pictures may take (the lead's rule of Dec 4, 2026, 1:22 AM MT). A time of the test runner, no number of the game. */
const FILE_MS = 60_000;
/** The time the test that decodes every key may take: 27 pictures of the canvas's size. A time of the test runner. */
const PICTURES_MS = 240_000;

const read = <T>(file: string): T => JSON.parse(readFileSync(join(PART, file), 'utf8')) as T;
const part = read<Part>('part.json');
const index = read<Index>('keys/index.json');
const spec = read<Spec>('keys.json');

/** The keys of each clip by the plan: the column Heavy of the clip table (game-plan/ENEMIES-behaviours.md l.624 on), read and not typed. */
function heavyKeys(): Record<string, number> {
  const table = planTable('ENEMIES-behaviours').tables.find((t) => t.header[0] === 'Clip' && t.header[1] === 'Regular');
  if (!table) throw new Error('the clip table is not in the plan');
  const at = table.header.findIndex((h) => h.startsWith(CLASS));
  const cell = (row: string): string => {
    const found = table.rows.find((r) => r[0]!.startsWith(row));
    if (!found) throw new Error(`the clip table has no row ${row}`);
    return found[at]!;
  };
  const first = (text: string, what: string): number => {
    const m = /^(\d+)/.exec(text);
    if (!m) throw new Error(`the clip table names no count for ${what}: ${text}`);
    return Number(m[1]);
  };
  const three = /^(\d+) \/ (\d+) \/ (\d+)/.exec(cell('Wind-up'));
  if (!three) throw new Error('the clip table names no wind-up, strike and recovery counts');
  return {
    move: first(cell('Move'), 'the walk'), idle: first(cell('Idle'), 'the idle'), hit: first(cell('Hit'), 'the hit'), arrival: first(cell('Arrival'), 'the arrival'),
    windup: Number(three[1]), strike: Number(three[2]), recovery: Number(three[3]), death: first(cell('Death'), 'the death'),
  };
}

describe('the regular Battering Rammer\'s keys', () => {
  it('holds the keys the plan\'s column Heavy names, clip by clip from 1, and no other', () => {
    const want = heavyKeys();
    const sets = part.looks[0]!.sets;
    expect(part.looks).toHaveLength(1);
    expect(part.looks[0]!.look).toBe(LOOK);
    expect(part.looks[0]!.form).toBe('regular');
    expect(Object.fromEntries(Object.entries(sets).map(([clip, names]) => [clip, names.length]))).toEqual(want);
    const all: string[] = [];
    for (const [clip, names] of Object.entries(sets)) {
      expect(names, clip).toEqual(names.map((_, k) => `${clip}-${k + 1}`));
      all.push(...names);
    }
    expect(all.slice().sort()).toEqual(Object.keys(index.keys).sort());
    // red control: the regular column's counts are not this body's
    const regular = planTable('ENEMIES-behaviours').tables.find((t) => t.header[0] === 'Clip' && t.header[1] === 'Regular')!;
    expect(Number(/^(\d+)/.exec(regular.rows.find((r) => r[0] === 'Move')![1]!)![1])).not.toBe(sets['move']!.length);
  });

  // THE FLASH IS NO FRAME OF THE PART (the lead's order of Dec 5, 2026, 3:53 AM MT, after T46's main 5c604899: the
  // draw makes a key's white shape from the key's own frame, src/world/bodies/flash.ts, flashFrom);
  // `flash/<key>.png` stays in assets-src/, written by derive.py.
  // THE DARK EDGE IS BAKED INTO THE KEY (the lead's ruling of Dec 6, 2026, 12:49 AM MT, the regulars of land 1;
  // assets-src/body-common/bake.py --again, run on Dec 9, 2026): part.json says the word, names ONE frame a key,
  // `baked/<key>.png`, with the two files it is made of, and no frame named `edge-`. keys/ and edge/ stay beside
  // it. tests/world/bodies/baked.test.ts holds each baked file to its two files pixel for pixel.
  it('names a file that exists for every frame: one frame a key, baked from the key and its dark edge, no edge frame and no flash, each from a sheet of the tool', () => {
    const names = part.frames.map((f) => f.name);
    expect(new Set(names).size).toBe(names.length);
    expect(part.edge).toBe('baked');
    expect(names.filter((n) => n.startsWith('flash-') || n.startsWith('edge-'))).toEqual([]);
    expect(part.frames.map((f) => f.file).filter((f) => f.startsWith('flash/'))).toEqual([]);
    expect(names.slice().sort()).toEqual(Object.keys(index.keys).sort());
    for (const f of part.frames) {
      expect(f.file, f.name).toBe(`baked/${f.name}.png`);
      expect(f.of, f.name).toEqual([`keys/${f.name}.png`, `edge/${f.name}.png`]);
      for (const file of [f.file, ...f.of!, `flash/${f.name}.png`]) expect(existsSync(join(PART, file)), file).toBe(true);
      expect(f.from, f.name).toBe(index.keys[f.name]!.sheet);
      expect(existsSync(join(PART, f.from)), f.from).toBe(true);
    }
  }, FILE_MS);

  it('cuts every key from a sheet of the tool that stands untouched beside it, the sheets keys.json names', () => {
    const seen = new Map<string, string>();
    for (const [name, key] of Object.entries(index.keys)) {
      let sha = seen.get(key.sheet);
      if (sha === undefined) {
        sha = createHash('sha256').update(readFileSync(join(PART, key.sheet))).digest('hex');
        seen.set(key.sheet, sha);
      }
      expect(sha, `${name} of ${key.sheet}`).toBe(key.sheetSha256);
    }
    expect([...seen.keys()].sort()).toEqual(Object.keys(spec.sheets).map((s) => `original/${s}`).sort());
    for (const [sheet, names] of Object.entries(spec.sheets)) {
      expect(names[0], sheet).toBe('cal');
      for (const n of names.slice(1)) expect(index.keys[n]?.sheet, n).toBe(`original/${sheet}`);
    }
  }, FILE_MS);

  it('is sized by the plan: the approved lunge\'s length stands for the drawn length of a 1.4x regular, the row Heavy', () => {
    let drawn = Number.NaN;
    for (const table of planTable('BALANCE-feel').tables) {
      const at = table.header.indexOf('Drawn length (L)');
      if (at < 0) continue;
      for (const row of table.rows) if (row[0] === CLASS) drawn = Number(row[at]);
    }
    expect(part.size.L).toBe(drawn);
    expect(part.size.L).toBe(drawnLengthL(CLASS));
    expect(part.size.px).toBe(spec.reference.lengthPx);
    expect(part.size.pick).toMatch(/BALANCE-feel\.md l\.\d+/);
    expect(part.size.pick).toContain('tests/world/bodies/big/regular.test.ts');
  });

  it('keeps ONE scale: every key of a sheet by that sheet\'s one factor; the walk stands level, the idle stands at the walk\'s height and the recovery comes up no higher than the walk', () => {
    const bySheet = new Map<string, Set<number>>();
    for (const key of Object.values(index.keys)) bySheet.set(key.sheet, (bySheet.get(key.sheet) ?? new Set()).add(key.factor));
    for (const [sheet, factors] of bySheet) expect(factors.size, sheet).toBe(1);
    // the walk stands level: the lead's ruling of Dec 4, 2026, 9:21 AM MT, "the helm's height held within about a
    // tenth across the six"; said here as a share of the tallest, the ruling's own word
    const TENTH = 1 / 10;
    const walk = part.looks[0]!.sets['move']!.map((n) => index.keys[n]!.box[3]);
    expect((Math.max(...walk) - Math.min(...walk)) / Math.max(...walk)).toBeLessThan(TENTH);
    // a walk that stops does not sink or jump: the idle's keys stand within that tenth of the walk's (the lead's word of
    // Dec 4, 2026, 9:56 AM MT: "a walk that stops and sinks 12 to 17 percent in one frame is a step a player sees")
    for (const n of part.looks[0]!.sets['idle']!) {
      expect(Math.abs(index.keys[n]!.box[3] - Math.max(...walk)) / Math.max(...walk), n).toBeLessThan(TENTH);
    }
    // and the recovery's last key comes up to the walk's height and not over it by that tenth
    const last = part.looks[0]!.sets['recovery']!.at(-1)!;
    expect(index.keys[last]!.box[3]).toBeLessThan(Math.max(...walk) * (1 + TENTH));
  });

  it('stands every key on one canvas and one foot point, its lowest paint on the foot line, none cut by the canvas', () => {
    const { width, height, footX, footY } = index.canvas;
    expect(part.anchor).toEqual([footX, footY]);
    expect(footY).toBeLessThan(height);
    for (const [name, key] of Object.entries(index.keys)) {
      const [x, y, w, h] = key.box;
      expect(x, name).toBeGreaterThan(0);
      expect(y, name).toBeGreaterThan(0);
      expect(x + w, name).toBeLessThan(width);
      expect(y + h, name).toBe(footY);
      for (const sub of ['keys', 'edge', 'flash']) {
        const p = readPng(join(PART, sub, `${name}.png`));
        expect([p.width, p.height], `${sub}/${name}`).toEqual([width, height]);
        // nothing on the canvas's rim: the code lays the frame by its anchor and a cut edge would show
        let rim = 0;
        for (let i = 0; i < width; i++) rim += p.rgba[i * 4 + 3]! + p.rgba[((height - 1) * width + i) * 4 + 3]!;
        for (let j = 0; j < height; j++) rim += p.rgba[j * width * 4 + 3]! + p.rgba[(j * width + width - 1) * 4 + 3]!;
        expect(rim, `${sub}/${name}`).toBe(0);
      }
    }
  }, PICTURES_MS);
});
