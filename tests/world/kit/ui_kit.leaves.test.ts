// A STATE THAT LEAVES THE PACK (the lead's mail of Dec 4, 2026, 9:30 PM MT, (3), on the mapper's row O634: "node.open is
// asked by no carried layout: name the screen that will ask it, or it leaves the pack"). No screen will: the Land view
// alone draws a seal, in three states (game-plan/LEAD-RULINGS.md, LR502: "The open seal, `node.current`"; its binder,
// src/ui/binders/land_view.ts: "cleared before the frontier, current on it, locked past it"). So the picture of the
// state `open` is not shipped, the row `node` shows with no state what LR502 names for the open seal, and a layout
// that one day asks the state that left is a fault of the build by name, not a seal drawn wrong.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAYOUTS, LEAVES, ROOT, SRC, asksOf, build } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit or the carried layouts: a named limit of its own in ms, not the runner's
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or decodes
 * pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;

type Part = { file: string; states?: Record<string, string>; default_state?: string; left_out?: Record<string, string>; hold?: string };
type Ask = { name: string; what: string; states: string[]; screens: string[]; bare?: boolean };
type El = { part?: string; state?: string; children?: El[] };
const made = build(ROOT) as { register: { parts: Record<string, Part> }; files: Map<string, Uint8Array>; faults: string[] };
const pack = JSON.parse(Buffer.from(made.files.get('pack.json')!).toString('utf8')) as { sheets: { file: string }[]; originals: Record<string, string> };
const parts = made.register.parts;
const kit = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')).rows as Record<string, { states?: Record<string, string>; default_state?: string; original?: string }>;

/** How often the carried layouts ask a part: by state, and with none (`''`). */
function asked(part: string): Map<string, number> {
  const n = new Map<string, number>();
  const walk = (e: El) => { if (e.part === part) n.set(e.state ?? '', (n.get(e.state ?? '') ?? 0) + 1); for (const c of e.children ?? []) walk(c); };
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((x) => x.endsWith('.json') && x !== 'MANIFEST.json')) {
      for (const e of (JSON.parse(readFileSync(join(ROOT, LAYOUTS, d.name, f), 'utf8')).elements ?? []) as El[]) walk(e);
    }
  }
  return n;
}

describe('a state that leaves the pack', { timeout: READS_MS }, () => {
  it('is named with the state shown in its place, both states of the record\'s row', () => {
    expect(LEAVES.length).toBeGreaterThan(0);
    for (const l of LEAVES) {
      const row = kit[l.part];
      expect(row?.states, `${l.part} is a row of states of the record`).toBeDefined();
      expect(Object.keys(row!.states!)).toContain(l.state);
      expect(Object.keys(row!.states!)).toContain(l.shows);
      expect(l.state).not.toBe(l.shows);
      expect(typeof l.by === 'string' && l.by.length > 0).toBe(true);
    }
    expect(LEAVES.map((l) => `${l.part}/${l.state}`)).toContain('node/open');
  });

  it('is asked by no carried layout, by its state or by the part with no state', () => {
    for (const l of LEAVES) {
      const n = asked(l.part);
      expect(n.get(l.state) ?? 0, `${l.part} in state ${l.state}`).toBe(0);
      expect(n.get('') ?? 0, `${l.part} with no state`).toBe(0);
      expect([...n.values()].reduce((a, b) => a + b, 0), `${l.part} is drawn at all`).toBeGreaterThan(0);
      const a = asksOf(ROOT).get(l.part) as { states: string[]; bare?: boolean };
      expect(a.states).not.toContain(l.state);
      expect(a.bare ?? false).toBe(false);
    }
  });

  it('ships no row and no file of its picture, and the row shows the state named in its place', () => {
    expect(made.faults).toEqual([]);
    for (const l of LEAVES) {
      const gone = kit[l.part]!.states![l.state]!;
      const file = `kit/${gone}`;
      expect(parts[gone], `${gone} is no row of the register`).toBeUndefined();
      expect([...made.files.keys()].filter((f) => f.startsWith(`${file}.`))).toEqual([]);
      expect(pack.sheets.filter((s) => s.file.startsWith(`${file}.`))).toEqual([]);
      expect(Object.keys(pack.originals).filter((o) => o === `${SRC}/${kit[gone]!.original}`)).toEqual([]);
      const row = parts[l.part]!;
      expect(row.default_state).toBe(l.shows);
      expect(Object.keys(row.states!)).not.toContain(l.state);
      expect(row.file).toBe(parts[kit[l.part]!.states![l.shows]!]!.file);
      expect(row.left_out).toEqual({ [l.state]: gone });
      // Every state a layout asks is drawn by the same row as before: nothing drawn moves.
      for (const s of asked(l.part).keys()) expect(row.states![s], `${l.part} in state ${s}`).toBe(kit[l.part]!.states![s]);
    }
  });

  it('is a fault of the build by name where a layout asks it after all', () => {
    for (const l of LEAVES) {
      const asks = asksOf(ROOT) as Map<string, Ask>;
      const a = asks.get(l.part)!;
      const again = build(ROOT, { asks: new Map<string, Ask>([...asks, [l.part, { ...a, states: [...a.states, l.state].sort() }]]) }) as { faults: string[] };
      const said = again.faults.filter((f) => f.includes(l.part) && f.includes(l.state) && f.includes('LEAVES'));
      expect(said.length, again.faults.join('\n')).toBe(1);
      const bare = build(ROOT, { asks: new Map<string, Ask>([...asks, [l.part, { ...a, bare: true }]]) }) as { faults: string[] };
      expect(bare.faults.filter((f) => f.includes(l.part) && f.includes('LEAVES')).length, bare.faults.join('\n')).toBe(1);
    }
  });
});
