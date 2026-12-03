// The Boar Raider's painted keys (assets-src/body-la1-boar-raider/): what the pack is handed is whole, comes
// from the tool's untouched files, and is sized by the plan and not by a typed number.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { planTable } from '../../../src/data/plan-tables';

const PART = 'assets-src/body-la1-boar-raider';
const read = <T>(file: string): T => JSON.parse(readFileSync(join(PART, file), 'utf8')) as T;

interface Part {
  part: string;
  size: { px: number; L: number; pick: string };
  anchor: [number, number];
  frames: { name: string; file: string }[];
  looks: { kind: string; look: string; form: string; sets: Record<string, string[]> }[];
}
interface Index {
  canvas: { width: number; height: number; footX: number; footY: number };
  keys: Record<string, { sheet: string; sheetSha256: string; box: [number, number, number, number]; factor: number }>;
}
interface Spec { reference: { key: string; heightPx: number }; sheets: Record<string, string[]> }

const part = read<Part>('part.json');
const index = read<Index>('keys/index.json');
const spec = read<Spec>('keys.json');

/** The first number of a cell of the plan's table of clips: "4 frames: near step ..." gives 4. */
function leading(cell: string): number {
  const m = /^\s*(\d+)/.exec(cell);
  if (!m) throw new Error(`no count at the head of: ${cell}`);
  return Number(m[1]);
}

function clipRow(clip: string): string {
  for (const table of planTable('ENEMIES-behaviours').tables) {
    const at = table.header.indexOf('Regular');
    if (at < 0 || table.header[0] !== 'Clip') continue;
    for (const row of table.rows) if (row[0] === clip) return row[at]!;
  }
  throw new Error(`the plan's table of clips has no row ${clip}`);
}

describe('the Boar Raider\'s keys', () => {
  it('names a file that exists for every frame, and every key of the index is a frame', () => {
    const names = part.frames.map((f) => f.name);
    expect(new Set(names).size).toBe(names.length);
    for (const f of part.frames) expect(existsSync(join(PART, f.file)), f.file).toBe(true);
    // the keys, and for each of them the outline pair and the flash that derive.py makes of it
    const keys = names.filter((n) => !n.startsWith('edge-') && !n.startsWith('flash-'));
    expect(keys.slice().sort()).toEqual(Object.keys(index.keys).sort());
    for (const k of keys) {
      expect(names, k).toContain(`edge-${k}`);
      expect(names, k).toContain(`flash-${k}`);
    }
    expect(names).toHaveLength(keys.length * 3);
  });

  it('cuts every key from a sheet of the tool that stands untouched beside it', () => {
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
  });

  it('has the count of keys the plan gives a regular for each clip', () => {
    const set = part.looks[0]!.sets;
    expect(set.move).toHaveLength(leading(clipRow('Move')));
    expect(set.idle).toHaveLength(leading(clipRow('Idle or waiting')));
    expect(set.arrival).toHaveLength(leading(clipRow('Arrival')));
    expect(set.hit).toHaveLength(leading(clipRow('Hit')));
    expect(set.death).toHaveLength(leading(clipRow('Death')));
    const attack = clipRow('Wind-up / Strike / Recovery').split(',')[0]!.split('/').map((n) => Number(n.trim()));
    expect([set.windup!.length, set.strike!.length, set.recovery!.length]).toEqual(attack);
    for (const names of Object.values(set)) for (const n of names) expect(index.keys[n], n).toBeDefined();
  });

  it('is sized by the plan: the source\'s reference height stands for the Fodder\'s drawn length', () => {
    let drawn = Number.NaN;
    for (const table of planTable('BALANCE-feel').tables) {
      const at = table.header.indexOf('Drawn length (L)');
      if (at < 0) continue;
      for (const row of table.rows) if (row[0] === 'Fodder') drawn = Number(row[at]);
    }
    expect(part.size.L).toBe(drawn);
    expect(part.size.px).toBe(spec.reference.heightPx);
    expect(part.size.pick).toMatch(/BALANCE-feel\.md l\.\d+/);
  });

  it('stands every key on one canvas and one foot point, none cut by the canvas', () => {
    const { width, height, footX, footY } = index.canvas;
    expect(part.anchor).toEqual([footX, footY]);
    for (const [name, key] of Object.entries(index.keys)) {
      const [x, y, w, h] = key.box;
      expect(x, name).toBeGreaterThan(0);
      expect(y, name).toBeGreaterThan(0);
      expect(x + w, name).toBeLessThan(width);
      expect(y + h, name).toBe(footY);
      expect(footY, name).toBeLessThan(height);
      expect(footX, name).toBeGreaterThan(x);
      expect(footX, name).toBeLessThan(x + w);
    }
  });

  it('is the boar of the data', () => {
    expect(part.looks[0]).toMatchObject({ kind: 'enemy', look: 'enemy_la1_boar_raider', form: 'regular' });
  });
});
