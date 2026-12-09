// KIT 121, THE FOUR PIECES OF THE HANDS (the lead's order of Dec 9, 2026, 2:26 PM MT, thing 441: "redraw panel.frame
// ..., a plain rule with no star from divider.arm, a piece for the lined well; working pictures, not approved, by
// script from the approved pictures own pixels where you can"; his order of 2:55 PM MT, the state ribbon of a Level
// Up card; his words of 3:42 and 3:57 PM MT: the three hands' pieces "yours to take under KIT 121 and to bind").
//
// Each is a row of its own BESIDE what stands, a WORKING PICTURE, NOT APPROVED, bound from the hand's own file as it
// lies in the hand's folder (no copy of it in the kit's folder):
//   - `panel.frame.anew`: the panel's frame drawn anew from the approved kit sheet (the tools builder, his second
//     take), the slices and the scale of the kept `panel.frame` as it ships, and what lies behind it the kept row's;
//     the kept row stays as it is, and stays laid;
//   - `well.lined`: the lined well of Settings and the save's screens (the scaffold builder), a frame that paints its
//     own middle;
//   - `ribbon.card`: the state tag of a Level Up card (the floors builder), made anew of the record's own picture of
//     that name, whose row (a fault) the bound row keeps the words of;
//   - `divider.plain`: the plain rule with no star (the scaffold builder), of the take of `divider.arm`.
// NO RIDE HOLDS ONE YET: no code lays them, so each stands on NOT_DRAWN_YET and is of the menus until the rev that
// lays it (KIT 107's rule); the table of a ride's base names each on the list of what is let go alone.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';

const { HOLDS, LAID_BY_CODE, NOT_DRAWN_YET, ROOT, SRC, build } = kitScript;

/** The limit of a test that reads the built kit, a carried file or decodes pictures (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
/** The limit of the test that runs the hands' four scripts, each of which makes its picture again. */
const MAKES_MS = 240_000;
const KEPT = 'panel.frame';
const ARM = 'divider.arm';
/** Each piece: its row, the hand's folder (from the repo's root), its file, the hand's record of it where he wrote one, the screens that wait for it, its script. */
const HANDS = {
  'panel.frame.anew': { folder: 'assets-src/ui-kit-hand/panel.frame', file: 'panel.frame.second.png', record: null, kind: 'frame', screens: null, checks: [['make.py', '--check']] },
  'well.lined': { folder: 'assets-src/ui-kit-hand/well.lined', file: 'well.lined.png', record: 'well.lined.json', kind: 'frame', screens: 'screens', checks: [['make.py', '--check']] },
  'ribbon.card': { folder: 'assets-src/ui-ribbon-card', file: 'ribbon.card.png', record: 'ribbon.json', kind: 'plate', screens: null, checks: [['make.py', '--check']] },
  'divider.plain': { folder: 'assets-src/ui-kit-hand/divider.plain', file: 'divider.plain.png', record: 'divider.plain.json', kind: 'plate', screens: null, checks: [['make.py', '--check']] },
} as const;
type Name = keyof typeof HANDS;
const NAMES = Object.keys(HANDS) as Name[];

type Part = { file: string; size: [number, number]; kind: string; caps?: number[]; slice?: Record<string, number>; slice_pt?: number; middle?: string; floor?: string; floor_inset_pt?: number; inner_shadow_pt?: number; status?: string; hold?: string; from?: string; face?: number[]; face_inset?: number[]; awaited_by?: string[]; asked_by?: string[]; fault?: string };
type Bind = { piece: string; take: string; kind?: string; caps?: number[]; status?: string };
type KitRow = { sha256: string; original: string; take?: string; record_row?: { status?: string; original?: string } };
type Record_ = { kind: string; size: [number, number]; caps?: number[]; slice?: Record<string, number>; slice_pt?: number; middle?: string; status: string; screens?: string[] };

const made = build(ROOT) as { register: { parts: Record<string, Part> }; files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;
const binds = (JSON.parse(readFileSync(join(ROOT, SRC, 'binds.json'), 'utf8')) as { rows: Record<string, Bind> }).rows;
const kit = (JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, KitRow> }).rows;
const sha = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
const recordOf = (name: Name): Record_ | null => (HANDS[name].record === null ? null : (JSON.parse(readFileSync(join(ROOT, HANDS[name].folder, HANDS[name].record!), 'utf8')) as Record_));

describe('the four pieces of the hands, each a row beside what stands, a working picture not approved (KIT 121)', { timeout: READS_MS }, () => {
  it('builds with no fault; each row is of the hand\'s own file as it lies in his folder, of his kind, not approved', () => {
    expect(made.faults).toEqual([]);
    for (const name of NAMES) {
      const hand = HANDS[name];
      const row = parts[name]!;
      expect(row, name).toBeDefined();
      expect(row.kind, name).toBe(hand.kind);
      expect(row.status, name).toBe('not approved');
      // the bind names the hand's file where it lies, and the kit's row holds that file's sha256
      expect(join(SRC, binds[name]!.piece).split('\\').join('/'), name).toBe(`${hand.folder}/${hand.file}`);
      expect(kit[name]!.sha256, name).toBe(sha(readFileSync(join(ROOT, hand.folder, hand.file))));
      expect(made.files.has(row.file), name).toBe(true);
    }
  });

  it('each row says what the hand\'s own record says of the picture: its size, its ends or its slices', () => {
    for (const name of NAMES) {
      const record = recordOf(name);
      if (record === null) continue;
      const row = parts[name]!;
      expect(row, name).toBeDefined();
      expect(record.status, name).toBe('not approved');
      expect(row.kind, name).toBe(record.kind);
      expect(row.size, name).toEqual(record.size);
      if (record.caps !== undefined) expect(row.caps, name).toEqual(record.caps);
      if (record.slice !== undefined) expect(row.slice, name).toEqual(record.slice);
      if (record.slice_pt !== undefined) expect(row.slice_pt, name).toBe(record.slice_pt);
      if (record.middle !== undefined) expect(row.middle, name).toBe(record.middle);
    }
  });

  it('the panel\'s frame drawn anew has the kept frame\'s size, slices and scale as it ships, and what lies behind it is the kept row\'s; the kept row stays as it is', () => {
    const anew = parts['panel.frame.anew']!;
    const kept = parts[KEPT]!;
    expect(anew).toBeDefined();
    expect(anew.size).toEqual(kept.size);
    expect(anew.slice).toEqual(kept.slice);
    expect(anew.slice_pt).toBe(kept.slice_pt);
    expect(anew.floor).toBe(kept.floor);
    expect(anew.floor).toBeDefined();
    expect(anew.floor_inset_pt).toBe(kept.floor_inset_pt);
    expect(anew.inner_shadow_pt).toBe(kept.inner_shadow_pt);
    expect(anew.middle).toBeUndefined();
    // the kept row: still the record's, still a fault, another picture
    expect(kept.status).toBe('fault');
    expect(kept.file).not.toBe(anew.file);
    expect((kept.asked_by ?? []).length).toBeGreaterThan(0);
  });

  it('the plain rule is of the arm\'s take; the card\'s ribbon stands in the place of the record\'s own picture of that name, a fault, and has a measured face', () => {
    expect(binds['divider.plain']?.take).toBe(binds[ARM]!.take);
    const ribbon = kit['ribbon.card']!;
    expect(ribbon).toBeDefined();
    expect(ribbon.record_row?.status).toBe('fault');
    expect(ribbon.take).toBe(ribbon.record_row?.original);
    const row = parts['ribbon.card']!;
    expect(row.face?.length).toBe(['left', 'top', 'right', 'bottom'].length);
    expect(row.face_inset?.length).toBe(['along', 'across'].length);
  });

  it('NO RIDE HOLDS ONE YET: its screens wait for it, no code lays it, it is of the menus, and the table of a ride\'s base names it as let go alone', () => {
    const table = readFileSync(join(ROOT, SRC, 'BASE-TABLE.md'), 'utf8').split('\n');
    for (const name of NAMES) {
      const row = parts[name]!;
      expect(row, name).toBeDefined();
      const laid = (LAID_BY_CODE as Record<string, { screens: string[]; what?: string }>)[name]!;
      expect(laid, name).toBeDefined();
      expect(laid.what, name).toBe('part');
      expect(laid.screens.length, name).toBeGreaterThan(0);
      const record = recordOf(name);
      if (record?.screens !== undefined) expect([...laid.screens].sort(), name).toEqual([...record.screens].sort());
      expect(row.awaited_by, name).toEqual([...laid.screens].sort());
      expect(row.asked_by ?? [], name).toEqual([]);
      const notYet = (NOT_DRAWN_YET as Record<string, { by: string; proof: string; until: string }>)[name]!;
      expect(notYet, name).toBeDefined();
      for (const word of ['by', 'proof', 'until'] as const) expect(notYet[word].length, `${name} ${word}`).toBeGreaterThan(0);
      expect(row.hold, name).toBe(HOLDS.at(-1));
      const named = table.filter((line) => line.includes(row.file));
      expect(named.length, name).toBe(1);
      expect(named[0], name).toContain('NOT_DRAWN_YET');
    }
  });

  const pillow = spawnSync('python3', ['-c', 'import PIL, numpy, scipy'], { encoding: 'utf8' }).status === 0;
  it.skipIf(!pillow)('each hand\'s own script finds his picture what it makes now, where python3 with Pillow answers', { timeout: MAKES_MS }, () => {
    for (const name of NAMES) for (const [script, ...words] of HANDS[name].checks) {
      const ran = spawnSync('python3', [join(ROOT, HANDS[name].folder, script), ...words], { encoding: 'utf8', cwd: ROOT, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
      expect(ran.status, `${name}: ${ran.stdout}${ran.stderr}`).toBe(0);
    }
  });
});
