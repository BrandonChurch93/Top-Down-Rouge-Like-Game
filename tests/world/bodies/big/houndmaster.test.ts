// The Houndmaster's painted keys (assets-src/body-la1-houndmaster/; the giants' painter's by the lead's word of
// Dec 4, 2026, 9:28 AM MT, cut in /root/bodies_builder's format): what the pack is handed is whole, holds the keys
// the plan's column Elite names with his two moves' keys, comes from the tool's untouched files, is sized by the
// plan and stands on one foot point at one scale a sheet. The code that plays him is held by
// houndmaster.body.test.ts.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { planTable } from '../../../../src/data/plan-tables';
import { drawnLengthL } from '../../../../src/world/bodies/plan';
import { readPng } from '../png';

const PART = 'assets-src/body-la1-houndmaster';
const LOOK = 'enemy_la1_houndmaster';
const CLASS = 'Elite';
/** His two moves, by the prefix of their keys: Kennel Call and Chain-Collar Lash (game-plan/ENEMIES-elites.md, 2. Houndmaster). */
const MOVES = ['kennel', 'lash'] as const;

interface Part {
  part: string;
  pack: string;
  size: { px: number; L: number; pick: string };
  anchor: [number, number];
  frames: { name: string; file: string; from: string }[];
  looks: { kind: string; look: string; form: string; sets: Record<string, string[]> }[];
}
interface Index {
  canvas: { width: number; height: number; footX: number; footY: number };
  keys: Record<string, { sheet: string; sheetSha256: string; box: [number, number, number, number]; factor: number }>;
}
interface Spec { reference: { key: string; heightPx: number }; sheets: Record<string, string[]>; ground?: Record<string, number> }

/** The time a test that reads a carried file or decodes pictures may take (the lead's rule of Dec 4, 2026, 1:22 AM MT). A time of the test runner, no number of the game. */
const FILE_MS = 60_000;
/** The time the test that decodes every key may take: every key with its outline pair, its flash and its rim, each of the canvas's size. A time of the test runner. */
const PICTURES_MS = 240_000;

const read = <T>(file: string): T => JSON.parse(readFileSync(join(PART, file), 'utf8')) as T;
const part = read<Part>('part.json');
const index = read<Index>('keys/index.json');
const spec = read<Spec>('keys.json');

/** The keys of each clip by the plan: the column Elite of the clip table (game-plan/ENEMIES-behaviours.md l.622 on), read and not typed; each of his two moves has the column's wind-up, strike and recovery. */
function eliteKeys(): Record<string, number> {
  const table = planTable('ENEMIES-behaviours').tables.find((t) => t.header[0] === 'Clip' && t.header.includes(CLASS));
  if (!table) throw new Error('the clip table is not in the plan');
  const at = table.header.indexOf(CLASS);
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
  const out: Record<string, number> = { move: first(cell('Move'), 'the walk'), idle: first(cell('Idle'), 'the idle'), arrival: first(cell('Arrival'), 'the arrival') };
  for (const m of MOVES) {
    out[`${m}-tell`] = Number(three[1]);
    out[`${m}-strike`] = Number(three[2]);
    out[`${m}-recovery`] = Number(three[3]);
  }
  out['hit'] = first(cell('Hit'), 'the hit');
  out['death'] = first(cell('Death'), 'the death');
  return out;
}

describe('the Houndmaster\'s keys', () => {
  it('holds the keys the plan\'s column Elite names and those of his two moves, clip by clip from 1, and no other', () => {
    const want = eliteKeys();
    const sets = part.looks[0]!.sets;
    expect(part.looks).toHaveLength(1);
    expect(part.looks[0]!.look).toBe(LOOK);
    expect(part.looks[0]!.form).toBe('namedElite');
    expect(Object.fromEntries(Object.entries(sets).map(([clip, names]) => [clip, names.length]))).toEqual(want);
    const all: string[] = [];
    for (const [clip, names] of Object.entries(sets)) {
      expect(names, clip).toEqual(names.map((_, k) => `${clip}-${k + 1}`));
      all.push(...names);
    }
    expect(all.slice().sort()).toEqual(Object.keys(index.keys).sort());
    // the two moves of the cards, and no third: each says "Frames to draw" as the column does
    expect(Object.keys(sets).filter((c) => c.endsWith('-tell')).map((c) => c.replace(/-tell$/, ''))).toEqual([...MOVES]);
    // red control: the regular column's counts are not this body's
    const regular = planTable('ENEMIES-behaviours').tables.find((t) => t.header[0] === 'Clip' && t.header[1] === 'Regular')!;
    expect(Number(/^(\d+)/.exec(regular.rows.find((r) => r[0] === 'Move')![1]!)![1])).not.toBe(sets['move']!.length);
  });

  it('names a file that exists for every frame: every key with its outline pair and its elite rim, each from a sheet of the tool; no frame is a key\'s white shape (flash.test.ts)', () => {
    const names = part.frames.map((f) => f.name);
    expect(new Set(names).size).toBe(names.length);
    const keys = names.filter((n) => !n.startsWith('edge-') && !n.startsWith('flash-') && !n.startsWith('rim-'));
    expect(keys.slice().sort()).toEqual(Object.keys(index.keys).sort());
    for (const k of keys) for (const p of ['edge-', 'rim-']) expect(names, k).toContain(`${p}${k}`);
    expect(names).toHaveLength(keys.length * 3);
    for (const f of part.frames) {
      expect(existsSync(join(PART, f.file)), f.file).toBe(true);
      const key = f.name.replace(/^(edge|flash|rim)-/, '');
      expect(f.from, f.name).toBe(index.keys[key]!.sheet);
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

  it('is sized by the plan: the approved figure\'s height, raised fist to boots, stands for the drawn length of a named elite, the row Elite', () => {
    let drawn = Number.NaN;
    for (const table of planTable('BALANCE-feel').tables) {
      const at = table.header.indexOf('Drawn length (L)');
      if (at < 0) continue;
      for (const row of table.rows) if (row[0] === CLASS) drawn = Number(row[at]);
    }
    expect(part.size.L).toBe(drawn);
    expect(part.size.L).toBe(drawnLengthL(CLASS));
    expect(part.size.px).toBe(spec.reference.heightPx);
    // and that height is the approved figure's own: the paint of EN3-2 cut off the approved sheet by its alpha
    const approved = readPng(join(PART, 'passed-in', 'EN3-2-crop-alpha.png'));
    let top = approved.height, bottom = -1;
    for (let y = 0; y < approved.height; y++) {
      for (let x = 0; x < approved.width; x++) {
        if (approved.rgba[(y * approved.width + x) * 4 + 3]! > 0) { top = Math.min(top, y); bottom = y; break; }
      }
    }
    expect(bottom - top + 1).toBe(spec.reference.heightPx);
    expect(part.size.pick).toMatch(/BALANCE-feel\.md l\.\d+/);
    expect(part.size.pick).toContain('tests/world/bodies/big/houndmaster.test.ts');
  }, FILE_MS);

  it('keeps ONE scale a sheet: every key of a sheet by that sheet\'s one factor, and the run stands level', () => {
    const bySheet = new Map<string, Set<number>>();
    for (const key of Object.values(index.keys)) bySheet.set(key.sheet, (bySheet.get(key.sheet) ?? new Set()).add(key.factor));
    for (const [sheet, factors] of bySheet) expect(factors.size, sheet).toBe(1);
    // the run stands level: the lead's ruling of Dec 4, 2026, 9:21 AM MT on a walk, "held within about a tenth
    // across the six"; said here as a share of the tallest, the ruling's own word
    const TENTH = 1 / 10;
    const run = part.looks[0]!.sets['move']!.map((n) => index.keys[n]!.box[3]);
    expect((Math.max(...run) - Math.min(...run)) / Math.max(...run)).toBeLessThan(TENTH);
    // and the idle's first key stands within that tenth of the run's tallest: a run that stops does not sink or jump
    const idle = index.keys[part.looks[0]!.sets['idle']![0]!]!.box[3];
    expect(Math.abs(idle - Math.max(...run)) / Math.max(...run)).toBeLessThan(TENTH);
  });

  it('stands every key on one canvas and one foot point, its lowest paint on the foot line (the death\'s named ground apart), none cut by the canvas', () => {
    const { width, height, footX, footY } = index.canvas;
    expect(part.anchor).toEqual([footX, footY]);
    expect(footY).toBeLessThan(height);
    for (const [name, key] of Object.entries(index.keys)) {
      const [x, y, w, h] = key.box;
      expect(x, name).toBeGreaterThan(0);
      expect(y, name).toBeGreaterThan(0);
      expect(x + w, name).toBeLessThan(width);
      // a key keys.json names a ground for (the death's fall) lies where the painter laid it; every other stands on the foot line
      if (spec.ground?.[name] === undefined) expect(y + h, name).toBe(footY);
      else expect(y + h, name).toBeLessThanOrEqual(footY + (height - footY));
      for (const sub of ['keys', 'edge', 'flash', 'rim']) {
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
