// The painted keys of each body (assets-src/body-la1-boar-raider/, assets-src/body-la1-gargoyle-hound/): what
// the pack is handed is whole, comes from the tool's untouched files, and is sized by the plan and not by a
// typed number.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { planTable } from '../../../src/data/plan-tables';

/** Each body: its part, its look, its class in the plan's table, and which side of the approved key stands for the drawn length. */
const BODIES = [
  { name: 'Boar Raider', part: 'body-la1-boar-raider', look: 'enemy_la1_boar_raider', className: 'Fodder', side: 'heightPx', form: 'regular', of: '' },
  { name: 'Gargoyle Hound', part: 'body-la1-gargoyle-hound', look: 'enemy_la1_gargoyle_hound', className: 'Light', side: 'lengthPx', form: 'regular', of: '' },
  // the elite of each: the regular's keys at the Elite's length and the elite's own death (assets-src/<part>/make.py, own.json)
  { name: 'elite Boar Raider', part: 'body-la1-boar-raider-elite', look: 'enemy_la1_boar_raider', className: 'Elite', side: 'heightPx', form: 'elite', of: 'body-la1-boar-raider' },
  { name: 'elite Gargoyle Hound', part: 'body-la1-gargoyle-hound-elite', look: 'enemy_la1_gargoyle_hound', className: 'Elite', side: 'lengthPx', form: 'elite', of: 'body-la1-gargoyle-hound' },
] as const;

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
interface Spec { reference: { key: string; heightPx?: number; lengthPx?: number }; sheets: Record<string, string[]> }


/** The first number of a cell of the plan's table of clips: "4 frames: near step ..." gives 4. */
function leading(cell: string): number {
  const m = /^\s*(\d+)/.exec(cell);
  if (!m) throw new Error(`no count at the head of: ${cell}`);
  return Number(m[1]);
}

function clipRow(clip: string, column = 'Regular'): string {
  for (const table of planTable('ENEMIES-behaviours').tables) {
    const at = table.header.indexOf(column);
    if (at < 0 || table.header[0] !== 'Clip') continue;
    for (const row of table.rows) if (row[0] === clip) return row[at]!;
  }
  throw new Error(`the plan's table of clips has no row ${clip}`);
}

for (const B of BODIES) {
const PART = `assets-src/${B.part}`;
const read = <T>(file: string): T => JSON.parse(readFileSync(join(PART, file), 'utf8')) as T;
const part = read<Part>('part.json');
const index = read<Index>('keys/index.json');
const spec = read<Spec>('keys.json');
/** The elite's own sheets and the clips they hold (own.json); none for a regular. */
const own = B.of === '' ? { sheets: {} as Record<string, string[]> } : read<{ sheets: Record<string, string[]> }>('own.json');
const clipOf = (key: string): string => key.slice(0, key.lastIndexOf('-'));
const ownClips = new Set(Object.values(own.sheets).flat().filter((k) => k !== 'cal' && k !== 'unused').map(clipOf));

describe(`the ${B.name}'s keys`, () => {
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

  it('has the count of keys the plan gives a regular for each clip, and an elite for a clip of its own', () => {
    const set = part.looks[0]!.sets;
    expect(set.move).toHaveLength(leading(clipRow('Move')));
    expect(set.idle).toHaveLength(leading(clipRow('Idle or waiting')));
    expect(set.arrival).toHaveLength(leading(clipRow('Arrival')));
    expect(set.hit).toHaveLength(leading(clipRow('Hit')));
    expect(set.death).toHaveLength(leading(clipRow('Death', ownClips.has('death') ? 'Elite' : 'Regular')));
    if (B.of !== '') expect([...ownClips]).toEqual(['death']);
    const attack = clipRow('Wind-up / Strike / Recovery').split(',')[0]!.split('/').map((n) => Number(n.trim()));
    expect([set.windup!.length, set.strike!.length, set.recovery!.length]).toEqual(attack);
    for (const names of Object.values(set)) for (const n of names) expect(index.keys[n], n).toBeDefined();
  });

  it('is sized by the plan: the approved key\'s height (an upright body) or length (a hound) stands for its class\'s drawn length', () => {
    let drawn = Number.NaN;
    for (const table of planTable('BALANCE-feel').tables) {
      const at = table.header.indexOf('Drawn length (L)');
      if (at < 0) continue;
      for (const row of table.rows) if (row[0] === B.className) drawn = Number(row[at]);
    }
    expect(part.size.L).toBe(drawn);
    expect(part.size.px).toBe(spec.reference[B.side]);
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

  it('is the body of the data', () => {
    expect(part.part).toBe(B.part);
    expect(part.looks[0]).toMatchObject({ kind: 'enemy', look: B.look, form: B.form });
  });

  it.skipIf(B.of === '')('holds, as an elite, its regular\'s keys and the tool\'s files byte for byte, but for the clips of its own', () => {
    const sha = (file: string): string => createHash('sha256').update(readFileSync(file)).digest('hex');
    const shared = Object.keys(index.keys).filter((k) => !ownClips.has(clipOf(k)));
    const regular = JSON.parse(readFileSync(join('assets-src', B.of, 'keys/index.json'), 'utf8')) as Index;
    // every key of the regular that is of no clip of the elite's own, and no other
    expect(shared.slice().sort()).toEqual(Object.keys(regular.keys).filter((k) => !ownClips.has(clipOf(k))).sort());
    const files = [...shared.map((k) => `keys/${k}.png`), ...new Set(shared.map((k) => index.keys[k]!.sheet))];
    for (const f of files) expect(sha(join(PART, f)), f).toBe(sha(join('assets-src', B.of, f)));
    for (const k of shared) expect(index.keys[k], k).toEqual(regular.keys[k]);
    // its own keys come from its own sheets, which the regular does not hold
    for (const [k, key] of Object.entries(index.keys)) {
      if (!ownClips.has(clipOf(k))) continue;
      expect(Object.keys(own.sheets).map((s) => `original/${s}`), k).toContain(key.sheet);
      expect(existsSync(join('assets-src', B.of, key.sheet)), key.sheet).toBe(false);
    }
  });
});
}
