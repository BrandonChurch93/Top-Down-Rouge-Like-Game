// KIT 121, THE FOUR PIECES OF THE HANDS (the lead's order of Dec 9, 2026, 2:26 PM MT, thing 441: "redraw panel.frame
// ..., a plain rule with no star from divider.arm, a piece for the lined well; working pictures, not approved, by
// script from the approved pictures own pixels where you can"; his order of 2:55 PM MT, the state ribbon of a Level
// Up card; his words of 3:42 and 3:57 PM MT: the three hands' pieces "yours to take under KIT 121 and to bind").
//
// Each is a WORKING PICTURE, NOT APPROVED, bound from the hand's own file as it
// lies in the hand's folder (no copy of it in the kit's folder):
//   - `panel.frame` (THE SWAP, the lead's ruling R56 of Dec 9, 2026, 4:53 PM MT: "the redraw of panel.frame takes the
//     place of the faulty picture under the ONE row panel.frame in KIT 121, and the faulty take leaves in the same sha;
//     no second row panel.frame.anew stands in the kit"): the panel's frame drawn anew from the approved kit sheet (the tools builder, his second
//     take), in the place of the record's picture of that name (a fault: its joins), with the slices and the scale
//     that picture shipped with, and what lies behind it the record's row's own; every screen that asks the row gets
//     it, and it is of a run as before;
//   - `well.lined`: the lined well of Settings and the save's screens (the scaffold builder), a frame that paints its
//     own middle;
//   - `ribbon.card`: the state tag of a Level Up card (the floors builder), made anew of the record's own picture of
//     that name, whose row (a fault) the bound row keeps the words of;
//   - `divider.plain`: the plain rule with no star (the scaffold builder), of the take of `divider.arm`.
// NO CODE LAYS THE THREE NEW ROWS YET. `ribbon.card`, which a screen of a ride waits for, stood on NOT_DRAWN_YET in
// KIT 121 and was of the menus (KIT 107's rule). KIT 127 TAKES IT OFF THE LIST AHEAD, BEFORE the binder's piece joins
// (the screens app builder's ask of Dec 9, 2026, 10:18 PM MT, for level_up.131: his src/ui/binders/level_up.ts will
// name the row, and the Level up hand opens in a ride; the lead's precedent of KIT 111, 120c and 121: "YES, the child
// first"): it is held for a run as its waiter holds it, and the table of a ride's base counts it.
// `well.lined` waits on screens of the menus alone: it stands on no list, and no ride holds it.
// `divider.plain` is TAKEN OFF THE LIST AHEAD, in this same rev, BEFORE the composer's piece joins (the third screens
// helper's ask of Dec 9, 2026, 5:14 PM MT, for the rule of evolve_fuse_choice.146: "Have `divider.plain` off
// NOT_DRAWN_YET in KIT 121's own sha"; the lead's word of 4:26 PM MT: "YES, the child first"): it is held for a run as
// its waiter holds it, and the table of a ride's base counts it and names it on no list.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';

const { HALVES, HOLDS, LAID_BY_CODE, NOT_DRAWN_YET, RIDE_OVER, ROOT, SRC, build } = kitScript;
/** The new rows taken off NOT_DRAWN_YET in the rev that brings them, before the code that lays them joins (the header says by whose word). */
const AHEAD = ['divider.plain', 'ribbon.card'];
/** The screens of a ride that is going on: the run half's, less those of a ride that is over (as tests/world/kit/ui_kit.let_go.test.ts reads them). */
const going = (JSON.parse(readFileSync(join(ROOT, HALVES.run), 'utf8')) as { screens: { id: string }[] }).screens.map((s) => s.id).filter((s) => !(RIDE_OVER as string[]).includes(s));

/** The limit of a test that reads the built kit, a carried file or decodes pictures (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
/** The limit of the test that runs the hands' four scripts, each of which makes its picture again. */
const MAKES_MS = 240_000;
const ARM = 'divider.arm';
/** The row whose picture is swapped (R56); the three others are rows new to the kit. */
const SWAPPED = 'panel.frame';
/** Each piece: its row, the hand's folder (from the repo's root), its file, the hand's record of it where he wrote one, the screens that wait for it, its script. */
const HANDS = {
  'panel.frame': { folder: 'assets-src/ui-kit-hand/panel.frame', file: 'panel.frame.second.png', record: null, kind: 'frame', screens: null, checks: [['make.py', '--check']] },
  'well.lined': { folder: 'assets-src/ui-kit-hand/well.lined', file: 'well.lined.png', record: 'well.lined.json', kind: 'frame', screens: 'screens', checks: [['make.py', '--check']] },
  'ribbon.card': { folder: 'assets-src/ui-ribbon-card', file: 'ribbon.card.png', record: 'ribbon.json', kind: 'plate', screens: null, checks: [['make.py', '--check']] },
  'divider.plain': { folder: 'assets-src/ui-kit-hand/divider.plain', file: 'divider.plain.png', record: 'divider.plain.json', kind: 'plate', screens: null, checks: [['make.py', '--check']] },
} as const;
type Name = keyof typeof HANDS;
const NAMES = Object.keys(HANDS) as Name[];

type Part = { file: string; size: [number, number]; kind: string; caps?: number[]; slice?: Record<string, number>; slice_pt?: number; middle?: string; floor?: string; floor_inset_pt?: number; inner_shadow_pt?: number; status?: string; hold?: string; from?: string; face?: number[]; face_inset?: number[]; awaited_by?: string[]; asked_by?: string[]; fault?: string };
type Bind = { piece: string; take: string; kind?: string; caps?: number[]; status?: string };
type KitRow = { sha256: string; original: string; take?: string; size?: [number, number]; record_row?: { status?: string; original?: string; source?: string; sha256?: string; slice_pt?: number; floor?: string; floor_inset_pt?: number; inner_shadow_pt?: number } };
type Record_ = { kind: string; size: [number, number]; caps?: number[]; slice?: Record<string, number>; slice_pt?: number; middle?: string; status: string; screens?: string[] };

const made = build(ROOT) as { register: { parts: Record<string, Part> }; files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;
const binds = (JSON.parse(readFileSync(join(ROOT, SRC, 'binds.json'), 'utf8')) as { rows: Record<string, Bind> }).rows;
const kit = (JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, KitRow> }).rows;
const sha = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
const recordOf = (name: Name): Record_ | null => (HANDS[name].record === null ? null : (JSON.parse(readFileSync(join(ROOT, HANDS[name].folder, HANDS[name].record!), 'utf8')) as Record_));

describe('the four pieces of the hands, each a working picture not approved: the panel\'s frame in the place of the faulty one, three rows new (KIT 121)', { timeout: READS_MS }, () => {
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

  it('THE SWAP: the panel\'s frame drawn anew stands under the ONE row panel.frame, in the place of the record\'s faulty picture, which leaves the pack; what lies behind it is the record\'s row\'s own', () => {
    const row = parts[SWAPPED]!;
    const held = kit[SWAPPED]!;
    expect(row).toBeDefined();
    // no second row: the name the lead struck stands nowhere in the register nor in the kit
    expect(Object.keys(parts).filter((n) => n.startsWith(`${SWAPPED}.`))).toEqual([]);
    expect(Object.keys(kit).filter((n) => n.startsWith(`${SWAPPED}.`))).toEqual([]);
    // the row says what the record held: a fault, its picture kept under original/ as it came; and that picture ships no more
    expect(held.record_row?.status).toBe('fault');
    expect(held.record_row?.original).toMatch(/^original\//);
    expect(held.original).not.toBe(held.record_row?.original);
    expect(held.sha256).not.toBe(held.record_row?.sha256);
    const faulty = createHash('sha256').update(readFileSync(join(ROOT, SRC, held.record_row!.original!))).digest('hex');
    expect(faulty).toBe(held.record_row?.sha256);
    // the frame is laid by the bind's own slices at the record's scale, a hollow frame over the record's floor
    expect(row.size).toEqual(held.size);
    expect(row.slice).toEqual((binds[SWAPPED] as Bind & { slice: Record<string, number> }).slice);
    expect(row.slice_pt).toBe(held.record_row?.slice_pt);
    expect(row.slice_pt).toBeDefined();
    expect(row.floor).toBe(held.record_row?.floor);
    expect(row.floor).toBeDefined();
    expect(row.floor_inset_pt).toBe(held.record_row?.floor_inset_pt);
    expect(row.inner_shadow_pt).toBe(held.record_row?.inner_shadow_pt);
    expect(row.middle).toBeUndefined();
    // every screen that asks the row gets it: asked by the carried layouts, held for a run, on no list of what is let go or laid by code
    expect((row.asked_by ?? []).length).toBeGreaterThan(0);
    expect(row.hold).toBe(HOLDS[0]);
    expect(Object.keys(NOT_DRAWN_YET as Record<string, unknown>)).not.toContain(SWAPPED);
    expect(Object.keys(LAID_BY_CODE as Record<string, unknown>)).not.toContain(SWAPPED);
  });

  it('the plain rule is of the arm\'s take; the card\'s ribbon stands in the place of the record\'s own picture of that name, a fault, and has a measured face', () => {
    expect(binds['divider.plain']?.take).toBe(binds[ARM]!.take);
    const ribbon = kit['ribbon.card']!;
    expect(ribbon).toBeDefined();
    expect(ribbon.record_row?.status).toBe('fault');
    expect(ribbon.take).toBe(ribbon.record_row?.original);
    const row = parts['ribbon.card']!;
    expect(row.face?.length).toBe(['left', 'top', 'right', 'bottom'].length);
    expect(row.face_inset?.length).toBe(['top', 'bottom'].length); // pipeline/art/ui_kit.mjs: px IN from the picture's top and bottom to the flat face
  });

  it('NO CODE LAYS ONE OF THE THREE NEW ROWS YET, its screens wait for it: the one a ride\'s screen waits for and that stays let go stands on the list and in the table of a ride\'s base as let go alone; the one taken off ahead is of a run and the table counts it; the one of the menus alone stands on no list', () => {
    const table = readFileSync(join(ROOT, SRC, 'BASE-TABLE.md'), 'utf8').split('\n');
    const list = NOT_DRAWN_YET as Record<string, { by: string; proof: string; until: string }>;
    for (const name of NAMES.filter((n) => n !== SWAPPED)) {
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
      const notYet = list[name];
      const named = table.filter((line) => line.includes(row.file));
      const ofARide = laid.screens.some((s) => going.includes(s));
      if (AHEAD.includes(name)) {
        // taken off the list before the code that lays it joins: a screen of a ride waits for it, so it is of a run, and the table
        // of a ride's base holds its file once, as a picture of the base, with no reason of letting go on its line
        expect(ofARide, name).toBe(true);
        expect(notYet, name).toBeUndefined();
        expect(row.hold, name).toBe(HOLDS[0]);
        expect(named.length, name).toBe(1);
        expect(named[0], name).not.toContain('NOT_DRAWN_YET');
      } else if (ofARide) {
        // a screen of a ride waits for it: let go by the list, and the table of a ride's base says so on its one line
        expect(notYet, name).toBeDefined();
        expect(row.hold, name).toBe(HOLDS.at(-1));
        for (const word of ['by', 'proof', 'until'] as const) expect(notYet![word].length, `${name} ${word}`).toBeGreaterThan(0);
        expect(named.length, name).toBe(1);
        expect(named[0], name).toContain('NOT_DRAWN_YET');
      } else {
        // screens of the menus alone wait for it: no ride holds it, by its own waiters, on no list
        expect(notYet, name).toBeUndefined();
        expect(row.hold, name).not.toBe(HOLDS[0]);
      }
    }
    // the list holds none of the hands' rows (KIT 127: the card's ribbon is taken off ahead too)
    expect(NAMES.filter((n) => list[n] !== undefined)).toEqual([]);
  });

  // THE HANDS' OWN SCRIPTS. Two of the four read an APPROVED PICTURE to make their piece again, and a sparse tree
  // holds it only where it was told to (the lead's rule: no clone checks out references/ whole): there the script
  // stops for the lack of the file, which is no fault of the piece. So the two stand in a test of their own, not
  // ridden where the tree does not hold what they read (the second screens helper's finding of Dec 9, 2026, 7:07 PM
  // MT: RED in his clone; its output in assets-src/ui-kit/red/); the two that read the kit's own files always run.
  const pillow = spawnSync('python3', ['-c', 'import PIL, numpy, scipy'], { encoding: 'utf8' }).status === 0;
  /** The folders a hand's script looks in for an approved picture his record names by its name alone (assets-src/ui-ribbon-card/make.py, `APPROVED`). */
  const APPROVED_IN = ['references/approved', 'out/work/approved'];
  /** The approved pictures a hand's script reads, by the hand's own record of them: each picture as the places it may lie in. A hand not named here reads the kit's own files alone. */
  const READS: Partial<Record<Name, () => string[][]>> = {
    'panel.frame': () => [[(JSON.parse(readFileSync(join(ROOT, HANDS['panel.frame'].folder, 'make.json'), 'utf8')) as { source: { file: string } }).source.file]],
    'ribbon.card': () => Object.values((JSON.parse(readFileSync(join(ROOT, HANDS['ribbon.card'].folder, HANDS['ribbon.card'].record), 'utf8')) as { approved: Record<string, { file: string }> }).approved).map((row) => APPROVED_IN.map((folder) => `${folder}/${row.file}`)),
  };
  const ofApproved = NAMES.filter((n) => READS[n] !== undefined);
  const inTree = ofApproved.every((n) => READS[n]!().every((places) => places.some((place) => existsSync(join(ROOT, place)))));
  const finds = (names: Name[]): void => {
    for (const name of names) for (const [script, ...words] of HANDS[name].checks) {
      const ran = spawnSync('python3', [join(ROOT, HANDS[name].folder, script), ...words], { encoding: 'utf8', cwd: ROOT, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
      expect(ran.status, `${name}: ${ran.stdout}${ran.stderr}`).toBe(0);
    }
  };

  it('the records of the hands whose scripts read an approved picture name it, each by a path of its own', () => {
    expect(ofApproved.length).toBeGreaterThan(0);
    for (const name of ofApproved) {
      const pictures = READS[name]!();
      expect(pictures.length, name).toBeGreaterThan(0);
      for (const places of pictures) for (const place of places) expect(place, name).toMatch(/\.png$/);
    }
  });

  it.skipIf(!pillow)('each hand\'s own script that reads the kit\'s files alone finds his picture what it makes now, where python3 with Pillow answers', { timeout: MAKES_MS }, () => {
    finds(NAMES.filter((n) => READS[n] === undefined));
  });

  it.skipIf(!pillow || !inTree)('each hand\'s own script that reads an approved picture finds his picture what it makes now, where python3 with Pillow answers and the tree holds that picture', { timeout: MAKES_MS }, () => {
    finds(ofApproved);
  });
});
