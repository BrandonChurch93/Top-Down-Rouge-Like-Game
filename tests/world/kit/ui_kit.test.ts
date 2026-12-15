// The interface kit's script (pipeline/art/ui_kit.mjs): every name the kit's screens ask has a part of the
// register, is drawn by code, or is listed as lacking with the screens that ask it; every row has its file,
// byte for byte its original; the slices are the record's and lie inside the picture; the same sources give
// the same bytes; and the check names what moved.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { AHEAD, BUILT_LIST, GLYPHS, HOLDS, ICON, KIT_FILES, LAYOUTS, LICENCE_FILE, OUT, PACKER, PLACED, REDRAWN_STATUS, ROOT, SCREENS, SRC, STOOD_FOR, TAKES, asksOf, cutOf as kitCutOf, build, check, faceOf, holdsOf, iconName, keptByTake, listOf, packOf, sizeOf, takeAt, write } from '../../../pipeline/art/ui_kit.mjs';
import { LICENCE_NAME } from '../../../src/app/doorways/rights.mjs';
import { licencesBesideFonts } from '../../../tools/lib/outside.mjs';

/** KIT 122. The rows bound from a hand's folder with the hand's own take, each with the folder that take lies in (from the repo's root). */
const OF_A_HAND: Record<string, string> = { 'art.title.rider': 'assets-src/rider/original/' };

type Sides = { left: number; top: number; right: number; bottom: number };
type Row = { file: string; size: [number, number]; frame: { x: number; y: number; w: number; h: number }; kind: string; slice?: Sides; slice_pt?: number; caps?: [number, number]; states?: Record<string, string>; from: string; floor?: string; copy_of?: string; ink?: boolean; asked_by?: string[]; awaited_by?: string[]; status?: string; hold?: string; turned?: boolean; not_a_part?: string };
type Lack = { name: string; what: string; states?: string[]; screens: string[]; why: string };
type Register = { version: number; originals: Record<string, string>; fonts: Record<string, { family: string; file: string; weights?: string; features?: string; licence: string; licence_file: string; licence_text: string }>; parts: Record<string, Row>; by_code: Record<string, unknown>; lacking: Lack[] };

const WORK = join(ROOT, 'out/work/kit-vitest');
/** The pieces that are a picture of the kit mirrored (assets-src/ui-kit/pieces/make.py, `mirror`), by the name they are bound to. */
const MIRRORED = ['icon.step_right'];
/** The pieces that are a box of the picture Brandon picked for Defeat (pieces/make.py, `cut`), by the name they are bound to. */
const CUT = ['art.defeat.knight', 'art.defeat.knight.sword'];
/** KIT 70. The soft matte of the Defeat cuts: the share of a cut's shorter side over which it fades to nothing at
 * each of its four sides (the lead's rule of Dec 6, 2026, 8:51 AM MT: "no straight edge of its own ground shows: the
 * cut fades to nothing at its four sides (a soft matte of the same picture, nothing painted, no take), by at least
 * an eighth of its shorter side"; his YES of 9:58 AM MT: "THE MATTE AS ORDERED: YES"). */
const MATTE_SHARE = 1 / 8;
/** KIT 78. The cut of the Defeat art that is CUT FREE of its own ground, by the name it is bound to (the lead's ruling
 * of Dec 6, 2026, 12:56 PM MT, (1): "YES, CUT FREE WITH HIS OWN SHADOW ... red first where a test can hold it (the file
 * carries clear pixels at its border on all four sides; the box of the layout holds the hand and the shadow whole)";
 * and of 1:15 PM MT: "the upright phone KEEPS THE PICTURE OF TODAY (its own file, the patch with its ground) ...; the
 * wiring you build now is for the computer, the iPad and the phone held sideways alone").
 * KIT 88. The upright phone's cut too (his ruling of 2:58 PM MT, a change of that of 1:15 PM: "with the field at 0.60
 * the upright phone takes the knight cut free at 91.0 as the working look too, so the four windows wear one look"; of
 * 3:25 PM MT: "THE PIECE cut free on the upright phone: yours, red first, as KIT 78 made the other"). Each with the
 * outlines of the hand-set file it holds: the one the knight and his sword, the other the knight alone (the sword
 * lies under its box's foot and is no part of it). No cut keeps the matte now; its test stays for one that takes it. */
const FREE: Record<string, string[]> = { 'art.defeat.knight.sword': ['knight', 'sword'], 'art.defeat.knight': ['knight'] };
/** The hand-set outline the free cut is made by, a file of the kit's folder (assets-src/ui-kit/free/cut.py reads it). */
const OUTLINE = 'free/outline.json';
/** The share of whole a px one in from a free cut's border may hold at most, so that no straight edge of its shadow
 * shows where the box ends (MINE: a thirty-second; the border itself holds nothing). */
const SOFT_SHARE = 1 / 32;
/** The alpha of a px that is whole, its place among a px's bytes, and the bytes of a px (RGBA). */
const WHOLE_ALPHA = 255;
const ALPHA_AT = 3;
const PX_BYTES = 4;
const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');
/**
 * The two icons of the lesson of the ride with a mouse, by the name the record's layouts give them, each with
 * its picture of the record under references/kit/parts/ (research/round7/compose/parts/parts.json, the rows
 * `icon.lesson.mouse` and `icon.lesson.mouse_hold`: the mouse plain, and the mouse with its left button lit).
 * The screens' agent holds the two moments back until a kit holds them (its mail of Dec 4, 2026, 3:22 AM MT);
 * the lead's yes of 3:48 AM MT: "carried by script from the record's two pictures ..., red first, no take".
 */
const MOUSE: Record<string, string> = { 'icon.lesson.mouse': 'redraw/icon.lesson.mouse.unlit.png', 'icon.lesson.mouse_hold': 'redraw/icon.lesson.mouse.lit.png' };
/** The screen whose layouts of the record name the two (research/round7/compose/layouts/teach_captions/). */
const MOUSE_SCREEN = 'teach_captions';
/**
 * The seven parts the boss's bar's kinds name (asked by the screens' agent, G, by mail of Dec 4, 2026, 5:48 AM MT:
 * its layouts of boss_bar on agent/screens name them and the register holds no row; the Dread band is not drawn,
 * `Escaping` is left out of the carry, the gate clock and the Twins' divider are stand-ins). Each is a row of the
 * record (research/round7/compose/parts/parts.json, "not judged"): five pictures under references/kit/parts/,
 * one a proof's file of release 6 (the floor under the Dread bar's clear well: the record's own stand-in, no kit
 * piece of that id), and one a ramp by code the record calls a proposal. `null`: by code, no picture.
 */
const BOSS_KINDS: Record<string, string | null> = {
  'bar.boss.dread': 'redraw/bar.boss.dread.png',
  'bar.boss.dread.floor': 'drafts/Rouge lite Game - Round 7 Kit Bar Boss Dread Floor Cut From The Track Floor - 1909x38.png',
  'bar.boss.twin': 'redraw/bar.boss.twin.pin.png',
  'bar.escape.track': 'redraw/bar.escape.track.track.png',
  'bar.fill.steel': null,
  'icon.chevrons': 'redraw/mark.chevron.mark.png',
  'icon.gate': 'redraw/icon.portcullis.png',
};
/** The screen whose layouts of the record name the seven (research/round7/compose/layouts/boss_bar/). */
const BOSS_SCREEN = 'boss_bar';
const made = build(ROOT);
const register = made.register as Register;
const files = made.files as Map<string, Uint8Array>;
/**
 * THE KIT BEFORE ANY TRIM (KIT 32). A picture cut wider than any window draws it ships smaller, and its row says
 * `trimmed` (pipeline/art/ui_kit.trim.mjs; held by tests/world/kit/ui_kit.trim.test.ts: its size, its cuts, the
 * file it is made of). The tests here that hold a picture to its original, to its take or to another picture
 * hold the file the kit shipped before the trim: `asCut` is that file, and the shipped one where no trim is.
 */
const untrimmed = build(ROOT, { trim: {}, redrawn: {} }).files as Map<string, Uint8Array>;
type Trimmed = { trimmed?: { from: [number, number] } };
/** A PICTURE PAINTED AGAIN LARGER (KIT 34) says `redrawn` on its row, with the record's picture (`of`), the size
 * that was cut at (`from`) and what the record's row held (`before`): as cut, it is the record's file too
 * (tests/world/kit/ui_kit.redrawn.test.ts holds the made picture and its row). */
type Redrawn = { redrawn?: { from: [number, number]; of: string; before: Record<string, unknown> } };
/** A PICTURE LET GO AT A LAND'S LOAD SHIPS AS THE LOSSLESS WEBP OF ITS PNG (KIT 108; pipeline/art/ui_kit.mjs LOSSLESS;
 * tests/world/kit/ui_kit.lossless.test.ts holds it px for px): as cut it is that PNG (`cutOf`), under the PNG's name (`made.was`). */
const cutOf = (file: string): Uint8Array | undefined => (kitCutOf as (made: unknown, file: string) => Uint8Array | undefined)(made, file);
const wasOf = (file: string): string => (made as unknown as { was?: Map<string, string> }).was?.get(file) ?? file;
const asCut = (row: { file: string }): Uint8Array | undefined => ((row as Trimmed).trimmed === undefined && (row as Redrawn).redrawn === undefined ? cutOf(row.file) : untrimmed.get(wasOf(row.file)));
/** The size a row's picture was cut at: its own, or what its row says it was before the trim or before it was painted again. */
const sizeCut = (row: { size: [number, number] }): [number, number] => (row as Trimmed).trimmed?.from ?? (row as Redrawn).redrawn?.from ?? row.size;
/** The height a piece cut again from its take is made at (assets-src/ui-kit/trim/asked.json, `recut`: its widest draw). */
const recutHigh = (name: string): number => (JSON.parse(readFileSync(join(ROOT, SRC, 'trim/asked.json'), 'utf8')) as { recut: Record<string, { high: number }> }).recut[name]!.high;
const codeStates = Object.keys(JSON.parse(readFileSync(join(ROOT, 'src/data/ui/styles.json'), 'utf8')).states).filter((k) => !k.startsWith('_'));
/** Every screen whose layouts are carried (a folder of src/ui/layouts/). */
const carried = readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
/** The ids of the plan's part list: what a path into the record's part pictures is read by (`iconName`). */
const ids = new Set((JSON.parse(readFileSync(join(ROOT, BUILT_LIST), 'utf8')).parts as { id: string }[]).map((one) => one.id));

/**
 * The limit of a test of this file, in ms of the runner's clock (no number of the game). Every test here reads
 * the built kit, and many build it again, read the pack or decode pictures; on the runner's own limit they
 * fell under a loaded whole run on two cores (the lead's mails of Dec 4, 2026, 12:34 and 12:44 AM MT: "at
 * least 60,000 ms"). The suite names it once, so no test of the file can stand without it.
 */
const READS_MS = 60_000;
/** The control's limit: one ms of the runner's clock, which no building of the kit can keep. */
const CONTROL_MS = 1;
/** The tests of this file that name a limit of their own, by name, with it. */
const OWN_LIMIT = new Map([['THE CONTROL: a limit is read: the kit built again under a limit of one ms goes red', CONTROL_MS]]);

afterAll(() => rmSync(WORK, { recursive: true, force: true }));

describe('the interface kit, sliced for the HUD, the Level up screen, the chest opening, Victory, Defeat and Pause', { timeout: READS_MS }, () => {
  it('builds with no fault and lays parts', () => {
    expect(made.faults).toEqual([]);
    expect(Object.keys(register.parts).length).toBeGreaterThan(0);
    expect(SCREENS).toEqual(['hud', 'level_up', 'chest', 'victory', 'defeat', 'pause']);
  });

  it('every part and icon the screens\' layouts name has a part, is drawn by code, or is listed as lacking with the screens that ask it', () => {
    const asks = asksOf(ROOT);
    expect(asks.size).toBeGreaterThan(0);
    const unanswered: string[] = [];
    for (const a of asks.values()) {
      const lacks = register.lacking.filter((l) => l.name === a.name);
      for (const l of lacks) expect(l.screens, a.name).toEqual(a.screens);
      const row = register.parts[a.name];
      const whole = lacks.some((l) => l.states === undefined);
      if (row === undefined && register.by_code[a.name] === undefined && !whole) unanswered.push(a.name);
      if (row === undefined) continue;
      // A state is a picture of its own (the row's `states`), a state the styles make by code, or listed.
      for (const s of a.states) if (row.states?.[s] === undefined && !codeStates.includes(s) && !lacks.some((l) => l.states?.includes(s))) unanswered.push(`${a.name} | ${s}`);
    }
    expect(unanswered).toEqual([]);
    // Nothing is listed as lacking that no screen asks, and none both laid whole and listed whole.
    for (const l of register.lacking) {
      expect(asks.has(l.name), l.name).toBe(true);
      expect(l.screens.length, l.name).toBeGreaterThan(0);
      for (const s of l.screens) expect(carried, l.name).toContain(s);
      expect(l.why.length, l.name).toBeGreaterThan(0);
      if (l.states === undefined) expect(register.parts[l.name], l.name).toBeUndefined();
    }
  });

  it('lays the names taken ahead of their screens, each with the screens that ask it; the chosen and the locked tile are pictures of their own', () => {
    expect(AHEAD.slice(0, 2)).toEqual(['well.art.chosen', 'well.art.locked']);
    expect(new Set(AHEAD).size).toBe(AHEAD.length);
    const asks = asksOf(ROOT);
    for (const name of AHEAD) {
      const screens = asks.get(name)!.screens;
      // Asked by a screen outside the order: that is why it is taken ahead.
      expect(screens.some((s) => !SCREENS.includes(s)), name).toBe(true);
      // Laid: a picture (of its own, or of each state the layouts ask) or a part by code; never lacking.
      expect(register.lacking.filter((l) => l.name === name), name).toEqual([]);
      const row = register.parts[name];
      if (row === undefined) { expect(register.by_code[name], name).toBeDefined(); continue; }
      expect(row.asked_by, name).toEqual(screens);
      expect(made.files.has(row.file), name).toBe(true);
    }
    const files = new Set<string>([register.parts['well.art'].file]);
    for (const name of AHEAD.slice(0, 2)) {
      const row = register.parts[name];
      expect(row.from, name).toBe(`assets-src/ui-kit/original/redraw/${name}.png`);
      expect(row.size, name).toEqual(register.parts['well.art'].size);
      files.add(row.file);
    }
    // Three tiles, three pictures: no one of them stands in for another.
    expect(files.size).toBe(3);
  });

  it('holds every icon a carried layout of any screen names: a picture, a glyph by code, or listed; none is left to the composer\'s ring unsaid', () => {
    // The lead's asking of Dec 3, 2026, 9:15 AM MT: on every screen outside the order each icon stood as a ring,
    // the composer's stand-in where the register holds no row of the name.
    const names = new Map<string, Set<string>>();
    for (const screen of carried) for (const f of readdirSync(join(ROOT, LAYOUTS, screen)).filter((n) => n.endsWith('.json'))) {
      const walk = (e: { icon?: unknown; children?: unknown[] }) => {
        // By the kit's name of it: a part's own picture named by its path is that part (the test of the paths, below).
        if (typeof e.icon === 'string') { const name = iconName(e.icon, ids); names.set(name, (names.get(name) ?? new Set()).add(screen)); }
        for (const c of e.children ?? []) walk(c as { icon?: unknown; children?: unknown[] });
      };
      for (const e of JSON.parse(readFileSync(join(ROOT, LAYOUTS, screen, f), 'utf8')).elements ?? []) walk(e);
    }
    expect(names.size).toBeGreaterThan(0);
    const unsaid: string[] = [];
    for (const [name, screens] of names) {
      const row = register.parts[name];
      const lack = register.lacking.find((l) => l.name === name && l.states === undefined);
      if (row === undefined && register.by_code[name] === undefined && lack === undefined) { unsaid.push(name); continue; }
      if (row !== undefined) { expect(row.kind, name).toBe('piece'); expect(files.has(row.file), name).toBe(true); for (const screen of screens) expect(row.asked_by ?? [], name).toContain(screen); }
      if (lack !== undefined) expect([...lack.screens].sort(), name).toEqual([...screens].sort());
    }
    expect(unsaid).toEqual([]);
    // No name of the record's kind (`icon.` and a name) is lacking: what is listed is a layout that names a file's path.
    expect(register.lacking.filter((l) => l.what === 'icon' && !l.name.includes('/')).map((l) => l.name)).toEqual([]);
  });

  it('holds the two mouse icons of the lesson of the ride before a carried layout names them: each the record\'s own picture byte for byte, two pictures and not one, held through a run, awaited by their screen', () => {
    const kit = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, { source?: string; original?: string; sha256?: string; size?: [number, number]; status?: string } | undefined> };
    const sums = new Set<string>();
    for (const [name, file] of Object.entries(MOUSE)) {
      const taken = kit.rows[name];
      expect(taken, `${name}: kit.json holds no row of it`).toBeDefined();
      expect(taken!.source, name).toBe(`${KIT_FILES}${file}`);
      expect(taken!.original, name).toBe(`original/${file}`);
      const original = readFileSync(join(ROOT, SRC, taken!.original!));
      expect(sha(original), name).toBe(taken!.sha256);
      const row = register.parts[name];
      expect(row, `${name}: the register holds no part of it`).toBeDefined();
      expect(row.kind, name).toBe('piece');
      expect(row.from, name).toBe(`${SRC}/original/${file}`);
      expect(row.status, name).toBe(taken!.status);
      expect(files.get(row.file), `${name}: ${row.file} does not ship`).toBeDefined();
      const shipped = asCut(row);
      expect(Buffer.from(shipped!).equals(original), `${name}: the file as cut is not its original byte for byte`).toBe(true);
      const png = decodePng(Buffer.from(shipped!), row.file) as { width: number; height: number };
      expect([png.width, png.height], name).toEqual(taken!.size);
      expect(sizeCut(row), name).toEqual(taken!.size);
      // The lesson stands over a ride: the picture stays loaded while a land is (the hold of a run's screen).
      expect(row.hold, name).toBe(HOLDS[0]);
      // Named by a carried layout of its screen, the row says so as every other; until then it says who waits for it.
      let named = false;
      for (const f of carried.includes(MOUSE_SCREEN) ? readdirSync(join(ROOT, LAYOUTS, MOUSE_SCREEN)).filter((n) => n.endsWith('.json')) : []) {
        const walk = (e: { icon?: unknown; children?: unknown[] }) => { if (e.icon === name) named = true; for (const c of (e.children ?? []) as { icon?: unknown; children?: unknown[] }[]) walk(c); };
        for (const e of JSON.parse(readFileSync(join(ROOT, LAYOUTS, MOUSE_SCREEN, f), 'utf8')).elements ?? []) walk(e);
      }
      if (named) { expect(row.asked_by ?? [], name).toContain(MOUSE_SCREEN); expect(row.awaited_by, name).toBeUndefined(); }
      else { expect(row.asked_by ?? [], name).toEqual([]); expect(row.awaited_by, name).toEqual([MOUSE_SCREEN]); }
      expect(register.lacking.filter((l) => l.name === name), name).toEqual([]);
      expect(register.by_code[name], name).toBeUndefined();
      sums.add(taken!.sha256!);
    }
    // Two states of one mouse: the plain one never stands in for the lit one.
    expect(sums.size).toBe(Object.keys(MOUSE).length);
  });

  it('holds the seven parts of the boss\'s bar\'s kinds before a carried layout names them: each the record\'s own row, a picture byte for byte or the ramp by code, held through a run, awaited by their screen', () => {
    const kit = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, { source?: string; original?: string; sha256?: string; size?: [number, number]; status?: string; kind?: string; by_code?: boolean; proposal?: string } | undefined> };
    for (const [name, file] of Object.entries(BOSS_KINDS)) {
      const taken = kit.rows[name];
      expect(taken, `${name}: kit.json holds no row of it`).toBeDefined();
      expect(register.lacking.filter((l) => l.name === name), name).toEqual([]);
      // Named by a carried layout of its screen (as a part or as an icon), the row says so as every other; until then it says who waits for it.
      let named = false;
      for (const f of carried.includes(BOSS_SCREEN) ? readdirSync(join(ROOT, LAYOUTS, BOSS_SCREEN)).filter((n) => n.endsWith('.json')) : []) {
        const walk = (e: { part?: unknown; icon?: unknown; children?: unknown[] }) => { if (e.part === name || e.icon === name) named = true; for (const c of (e.children ?? []) as { part?: unknown; icon?: unknown; children?: unknown[] }[]) walk(c); };
        for (const e of JSON.parse(readFileSync(join(ROOT, LAYOUTS, BOSS_SCREEN, f), 'utf8')).elements ?? []) walk(e);
      }
      const row = (file === null ? register.by_code[name] : register.parts[name]) as (Row & { proposal?: string }) | undefined;
      expect(row, `${name}: the register holds no row of it`).toBeDefined();
      // (A row by code names no asker: it says who waits for it, and nothing once a carried layout names it.)
      if (named) { if (file !== null) expect(row!.asked_by ?? [], name).toContain(BOSS_SCREEN); expect(row!.awaited_by, name).toBeUndefined(); }
      else { if (file !== null) expect(row!.asked_by ?? [], name).toEqual([]); expect(row!.awaited_by, name).toEqual([BOSS_SCREEN]); }
      // (A picture painted again larger, KIT 34, is a working picture Brandon has not seen: its row says so, and
      // holds the record's word beside it as what it was.)
      const larger = (row as Redrawn).redrawn;
      // (A row by code the lead keeps by code, KIT 120b, says his ruling, and holds the record's word beside it the same way.)
      const kept = row as { ruled?: string; record_status?: string };
      expect(kept.ruled !== undefined ? kept.record_status : larger?.before.status ?? row!.status, name).toBe(taken!.status);
      if (larger) expect(row!.status, `${name}: painted again, a working picture`).toBe(REDRAWN_STATUS);
      if (file === null) {
        // The ramp by code: no picture; the record's own words that call it a proposal ride on the row.
        expect(taken!.by_code, name).toBe(true);
        expect(taken!.original, name).toBeUndefined();
        expect(register.parts[name], name).toBeUndefined();
        expect(row!.kind, name).toBe(taken!.kind);
        expect(row!.proposal, name).toBe(taken!.proposal);
        expect(row!.proposal, name).toContain('PROPOSAL');
        continue;
      }
      expect(taken!.original, name).toBe(`original/${file}`);
      const original = readFileSync(join(ROOT, SRC, taken!.original!));
      expect(sha(original), name).toBe(taken!.sha256);
      // The register's kind is the record's; but the record's `stretch` (one picture resampled whole to its box) is
      // the register's whole picture, a piece, that says the record's kind beside it (as a floor's row does).
      // (Amended at the green: the red's line held the two kinds equal, which the register's three kinds cannot be.)
      const stretch = taken!.kind === 'stretch';
      expect(row!.kind, name).toBe(stretch ? 'piece' : taken!.kind);
      expect((row as { kit_kind?: string }).kit_kind, name).toBe(stretch ? 'stretch' : undefined);
      // A file of the record outside the kit's parts says so by the record's own path.
      expect(row!.not_a_part, name).toBe(file.startsWith('drafts/') ? taken!.source : undefined);
      // A studded run keeps the record's unit and stud, as they stand.
      // (A trimmed row gives them in its made file's px and says what they were: `trimmed.before`.)
      // (So does a row painted again larger: `redrawn.before`; its `from` is its take, and `redrawn.of` the record's file.)
      const was = ((row as { trimmed?: { before?: Record<string, unknown> } }).trimmed?.before ?? larger?.before ?? {});
      for (const k of ['unit', 'stud', 'run', 'caps', 'clear_from'] as const) expect(was[k] ?? (row as Record<string, unknown>)[k], `${name}: ${k}`).toEqual((taken as Record<string, unknown>)[k]);
      expect(larger?.of ?? row!.from, name).toBe(`${SRC}/original/${file}`);
      expect(files.get(row!.file), `${name}: ${row!.file} does not ship`).toBeDefined();
      const shipped = asCut(row!);
      expect(Buffer.from(shipped!).equals(original), `${name}: the file as cut is not its original byte for byte`).toBe(true);
      const png = decodePng(Buffer.from(shipped!), row!.file) as { width: number; height: number };
      expect([png.width, png.height], name).toEqual(taken!.size);
      // The boss's bar stands over a ride: the picture stays loaded while a land is (the hold of a run's screen).
      expect(row!.hold, name).toBe(HOLDS[0]);
      expect(register.by_code[name], name).toBeUndefined();
    }
  });

  it('leaves the app icon\'s own originals where they lie at a take: the folders of original/ that the icon\'s record names are kept, beside the tool\'s takes', () => {
    // Found at KIT 21's take (Dec 4, 2026, 4:55 AM MT): the take cleared original/ but for the takes' folder, and
    // with it the picked picture the icon is made from (icon/icon.json, `original`); the build then named the fault.
    const kept = keptByTake(ROOT) as string[];
    expect(kept).toContain(TAKES);
    const icon = JSON.parse(readFileSync(join(ROOT, SRC, ICON), 'utf8')) as { take: { file: string }; original: { file: string } };
    for (const f of [icon.take.file, icon.original.file]) {
      expect(f.startsWith('original/'), f).toBe(true);
      expect(existsSync(join(ROOT, SRC, f)), f).toBe(true);
      expect(kept, f).toContain(f.split('/')[1]);
    }
  });

  it('reads an icon named by a path into the record\'s part pictures as the part whose name leads the file\'s name', () => {
    // research/round7/compose/SCHEMA.md l.121: a layout names an icon by "a part id `icon.<name>` or a picture path".
    // The built site loads nothing of references/: the path of a part's own picture is that part (the lead's
    // ruling of Dec 3, 2026, 6:48 PM MT: "the kit's own list reads the path of the seal's file as the row seal").
    const paths = new Map<string, string[]>();
    for (const screen of carried) {
      for (const f of readdirSync(join(ROOT, LAYOUTS, screen)).filter((n) => n.endsWith('.json'))) {
        const walk = (e: { icon?: unknown; children?: unknown[] }) => {
          if (typeof e.icon === 'string' && e.icon.startsWith(KIT_FILES)) paths.set(e.icon, [...new Set([...(paths.get(e.icon) ?? []), screen])]);
          for (const c of (e.children ?? []) as { icon?: unknown; children?: unknown[] }[]) walk(c);
        };
        for (const e of JSON.parse(readFileSync(join(ROOT, LAYOUTS, screen, f), 'utf8')).elements ?? []) walk(e);
      }
    }
    expect(paths.size).toBeGreaterThan(0);
    const asks = asksOf(ROOT);
    const held = holdsOf(ROOT, register.parts) as { askedBy: Map<string, string[]> };
    for (const [path, screens] of paths) {
      const name = iconName(path, ids);
      // Every such path of the carried layouts leads with a part of the plan's list, the longest such name.
      expect(name, path).not.toBe(path);
      expect(ids.has(name), path).toBe(true);
      expect(path.slice(path.lastIndexOf('/') + 1).startsWith(`${name}.`), path).toBe(true);
      // Asked by the part's name, with the screens that name the path; never by the path.
      expect(asks.has(path), path).toBe(false);
      for (const screen of screens) expect(asks.get(name)?.screens ?? [], path).toContain(screen);
      // And the part is laid, so nothing is listed as lacking for it.
      expect(register.parts[name], path).toBeDefined();
      // The hold reads the path the same way: the part's file is asked by every screen that names the path.
      for (const screen of screens) expect(held.askedBy.get((register.parts[name] as { file: string }).file) ?? [], path).toContain(screen);
    }
    expect(register.lacking.filter((l) => l.name.startsWith(KIT_FILES)).map((l) => l.name)).toEqual([]);
    // Any other word is the name as it stands: an icon's id, and a path that leads with no part of the list.
    expect(iconName('icon.close', ids)).toBe('icon.close');
    expect(iconName(`${KIT_FILES}redraw/no.such.part.png`, ids)).toBe(`${KIT_FILES}redraw/no.such.part.png`);
  });

  it('lays the compose tool\'s glyphs by code with the record\'s own numbers: the arrow and the plus', () => {
    // The lead's ruling of Dec 3, 2026, 9:21 AM MT: not lacking; under by_code, as the bar fills are.
    const rows = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')).rows as Record<string, { kind: string; glyph?: string; record?: string; record_sha256?: string }>;
    type Glyph = { kind: string; box: [number, number]; strokes: { d: string; width: number }[]; cap: string; join: string; glyph: string; record: string; record_sha256: string };
    const glyphs = Object.entries(register.by_code as Record<string, Glyph>).filter(([, r]) => r.kind === 'glyph');
    expect(glyphs.map(([name]) => name).sort()).toEqual(['icon.arrow', 'icon.plus']);
    for (const [name, g] of glyphs) {
      expect(register.parts[name], name).toBeUndefined();
      expect(g.record, name).toBe(GLYPHS);
      expect(g.record_sha256, name).toBe(rows[name]!.record_sha256);
      expect(g.glyph, name).toBe(rows[name]!.glyph);
      // A square box, and every stroke a path of the glyph as the record writes it, of a width above nothing and under the box.
      expect(g.box[0], name).toBe(g.box[1]);
      expect(g.box[0], name).toBeGreaterThan(0);
      expect(g.strokes.length, name).toBeGreaterThan(0);
      expect(g.strokes.length, name).toBe(g.glyph.split('<path').length - 1);
      for (const s of g.strokes) {
        expect(g.glyph, name).toContain(`d='${s.d}'`);
        expect(g.glyph, name).toContain(`stroke-width='${s.width}'`);
        expect(s.width, name).toBeGreaterThan(0);
        expect(s.width, name).toBeLessThan(g.box[0]);
        // Every number of the path lies inside the box or is a step no longer than it.
        for (const n of s.d.match(/-?[\d.]+/g) ?? []) expect(Math.abs(Number(n)), `${name}: ${s.d}`).toBeLessThanOrEqual(g.box[0]);
      }
      // The record's file, where it is checked out, holds the same glyph under the name.
      const at = join(ROOT, GLYPHS);
      if (existsSync(at)) expect(JSON.parse(readFileSync(at, 'utf8')).glyphs[name.slice('icon.'.length)], name).toBe(g.glyph);
    }
  });

  it('holds a part in every state a carried layout of any screen names: a picture of its own, or a state the styles make by code', () => {
    const asks = asksOf(ROOT);
    const elsewhere: string[] = [];
    for (const a of asks.values()) {
      for (const [state, screens] of Object.entries((a as { states_elsewhere?: Record<string, string[]> }).states_elsewhere ?? {})) {
        expect(a.states, `${a.name} | ${state}`).toContain(state);
        for (const screen of screens) expect(SCREENS, `${a.name} | ${state} asked by ${screen}`).not.toContain(screen);
        const row = register.parts[a.name];
        if (row?.states?.[state] !== undefined) { expect(register.parts[row.states[state]], `${a.name} | ${state}`).toBeDefined(); elsewhere.push(`${a.name} | ${state}`); }
        else expect(codeStates, `${a.name} | ${state}`).toContain(state);
      }
    }
    // The pips of the lists' pages: an empty one is a picture of its own, never the filled one.
    for (const state of ['square empty', 'square filled', 'dot empty', 'dot filled']) expect(elsewhere, state).toContain(`pips | ${state}`);
    const pips = register.parts.pips.states!;
    expect(register.parts[pips['square empty']].file).not.toBe(register.parts[pips['square filled']].file);
    expect(register.parts[pips['dot empty']].file).not.toBe(register.parts[pips['dot filled']].file);
  });

  it('writes a row only with its file, a byte copy of the original its `from` names (or a piece made from the take it names)', () => {
    for (const [name, row] of Object.entries(register.parts)) {
      // The painter's rule of a file (src/ui/kit-register.ts): under assets/ui/, no way out of it.
      expect(/^[a-z0-9][A-Za-z0-9._/-]*$/.test(row.file) && !row.file.includes('..'), name).toBe(true);
      const bytes = files.get(row.file);
      expect(bytes, `${name}: ${row.file}`).toBeDefined();
      // A piece made from a kept take is no byte copy of it: its own test below holds it to the take.
      // Nor is a picture baked narrower (KIT 27, `narrowed`): tests/world/kit/ui_kit.side.test.ts holds it to its original.
      // Nor is a picture made smaller (KIT 32, `trimmed`): the file it is made of is the byte copy, and
      // tests/world/kit/ui_kit.trim.test.ts holds the made file to it.
      if ((row as { take?: string }).take === undefined && (row as { narrowed?: unknown }).narrowed === undefined) expect(register.originals[row.from], `${name}: ${row.from}`).toBe(sha(asCut(row)!));
      expect(sha(readFileSync(join(ROOT, row.from))), name).toBe(register.originals[row.from]);
      // KIT 122: a piece bound from a hand's folder with the hand's own take (the Title's rider, the knight painter's) is traced to that take where it lies, in the hand's folder (ui_kit.rider.test.ts).
      expect(row.from.startsWith(`${SRC}/original/`) || Object.values(OF_A_HAND).some((folder) => row.from.startsWith(folder)), name).toBe(true);
    }
  });

  it('gives the size of the picture itself and slices that lie inside it', () => {
    // KIT 181. A picture written as the strips of its band ships as its pack (pipeline/art/ui_kit.mjs STRIPS): the row
    // keeps the numbers of the WHOLE picture (`made.whole`, the file as it shipped whole), and the pack is of the
    // size the register's reader lays its strips by. A row carries `strips` where its file is a pack, and nowhere else.
    const whole = (made as unknown as { whole: Map<string, Uint8Array> }).whole;
    expect(whole).toBeInstanceOf(Map);
    for (const [name, row] of Object.entries(register.parts)) {
      const strips = (row as unknown as { strips?: Sides }).strips;
      expect(strips !== undefined, `${name}: \`strips\` on the row, and ${row.file} a pack`).toBe(whole.has(row.file));
      if (strips !== undefined) expect(sizeOf(files.get(row.file)!, row.file), `${name}: the pack`).toEqual(packOf(row.size, strips));
      const [w, h] = sizeOf(whole.get(row.file) ?? files.get(row.file)!, row.file);
      expect(row.size, name).toEqual([w, h]);
      expect(row.frame, name).toEqual({ x: 0, y: 0, w, h });
      expect(['frame', 'plate', 'piece'], name).toContain(row.kind);
      if (row.kind === 'frame') {
        const s = row.slice!;
        expect(s.left > 0 && s.top > 0 && s.right > 0 && s.bottom > 0, name).toBe(true);
        expect(s.left + s.right < w && s.top + s.bottom < h, name).toBe(true);
        expect(row.slice_pt! > 0, name).toBe(true);
      }
      if (row.kind === 'plate') {
        const [l, r] = row.caps!;
        // A plate the record marks `turned` runs down its picture: its caps are the top and the bottom.
        expect(l > 0 && r > 0 && l + r < (row.turned === true ? h : w), name).toBe(true);
      }
      for (const [state, to] of Object.entries(row.states ?? {})) expect(register.parts[to], `${name} | ${state}`).toBeDefined();
      if (row.floor !== undefined) expect(register.parts[row.floor], `${name}: floor`).toBeDefined();
      if (row.copy_of !== undefined) expect(register.parts[row.copy_of]?.file, name).toBe(row.file);
    }
  });

  it('says `turned` of the two pictures the record measured lying down, with the file\'s own upright box', () => {
    const rows = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')).rows as Record<string, { size: [number, number]; turned?: boolean; original?: string }>;
    const turned = Object.entries(register.parts).filter(([, row]) => row.turned !== undefined).map(([name]) => name).sort();
    expect(turned).toEqual(Object.keys(rows).filter((name) => rows[name]!.turned !== undefined && register.parts[name] !== undefined).sort());
    expect(turned).toEqual(['scroll.thumb', 'scroll.track']);
    for (const name of turned) {
      const row = register.parts[name]!;
      expect(row.turned, name).toBe(true);
      // The record's size is the picture after a quarter turn; the register's is the file's own, taller than wide.
      expect(row.size, name).toEqual([rows[name]!.size[1], rows[name]!.size[0]]);
      expect(row.size[1] > row.size[0], name).toBe(true);
      expect(row.kind, name).toBe('plate');
    }
  });

  it('says of a row whose picture is not a part of the kit (a draft\'s or a proof\'s file) the record\'s own path to it', () => {
    const rows = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')).rows as Record<string, { source?: string; original?: string }>;
    const named = Object.entries(register.parts).filter(([, row]) => row.not_a_part !== undefined).map(([name]) => name).sort();
    expect(named).toEqual(['bar.boss.dread.floor', 'cap.trigger.wide', 'panel.gold', 'slot.hud.final']);
    for (const [name, row] of Object.entries(register.parts)) {
      const source = rows[name]?.source;
      const outside = typeof source === 'string' && !source.startsWith('references/kit/parts/');
      expect(row.not_a_part, name).toBe(outside ? source : undefined);
      if (!outside) continue;
      expect(source!.startsWith('references/drafts/'), name).toBe(true);
      expect(row.from.startsWith(`${SRC}/original/drafts/`), name).toBe(true);
    }
  });

  it('ships the face with its licence beside it under a licence\'s name, the family and the weights read from the file, and no other outside address', () => {
    const face = register.fonts.display;
    expect(face).toBeDefined();
    const bytes = files.get(face!.file)!;
    expect(faceOf(bytes)).toEqual({ family: face!.family, weights: face!.weights ?? null });
    expect(face!.family.length).toBeGreaterThan(0);
    // The licence's text stands beside the face (game-plan/STORES.md l.180; the lead's ruling of Dec 3, 2026,
    // 5:09 AM MT): in the face's own folder, under a name the doorways' rights reader takes for a licence,
    // the bytes of the text kept beside the source. The face carries its licence's name in itself too.
    expect(face!.licence).toMatch(/^SIL OPEN FONT LICENSE/i);
    const folder = face!.file.slice(0, face!.file.lastIndexOf('/') + 1);
    expect(face!.licence_file).toBe(`${folder}${LICENCE_FILE}`);
    expect(LICENCE_NAME.test(LICENCE_FILE)).toBe(true);
    const text = readFileSync(join(ROOT, face!.licence_text));
    expect(Buffer.from(files.get(face!.licence_file)!).equals(text)).toBe(true);
    expect(new TextDecoder().decode(text)).toMatch(/^SIL OPEN FONT LICENSE/im);
    // The figures: the styles' own features (the lining, even figures the screens were composed with).
    expect(face!.features).toBe((JSON.parse(readFileSync(join(ROOT, 'src/data/ui/styles.json'), 'utf8')) as { features?: string }).features);
    // No other shipped text names an outside address: the licence alone names its home.
    for (const [path, held] of files) {
      if (path !== face!.licence_file && /\.(html|js|css|json|svg|txt|map)$/.test(path)) expect(/https?:\/\//i.test(new TextDecoder().decode(held)), path).toBe(false);
    }
  });

  it('names every shipped file in the row that npm run marks reads, each with its original or as made by code', () => {
    const pack = JSON.parse(new TextDecoder().decode(files.get('pack.json')!));
    expect(pack.packer).toBe(PACKER);
    expect(pack.sheets.map((s: { file: string }) => s.file).sort()).toEqual([...files.keys()].filter((p) => p !== 'pack.json').sort());
    for (const [key, f] of Object.entries(pack.frames as Record<string, { sheet: number; from?: string[] }>)) {
      expect(pack.sheets[f.sheet], key).toBeDefined();
      if (f.from === undefined) { expect(key.split('/')[0], key).toBe(JSON.parse(readFileSync(join(ROOT, SRC, 'made/part.json'), 'utf8')).part); continue; }
      for (const o of f.from) expect(pack.originals[o], `${key}: ${o}`).toBe(sha(readFileSync(join(ROOT, o))));
    }
    // The one frame with no original is the register, made by code.
    const bare = Object.entries(pack.frames as Record<string, { sheet: number; from?: string[] }>).filter(([, f]) => f.from === undefined).map(([, f]) => pack.sheets[f.sheet].file as string).sort();
    expect(bare).toEqual(['kit/register.json']);
    // The licence's text is held as an original (R49 of kit/REQUESTS.md, tools/marks.mjs l.43 to l.47): its frame
    // names the text kept beside the sources, `originals` holds that text's sha256, the shipped file is its copy.
    expect(pack.texts).toBeUndefined();
    const face = Object.values(register.fonts)[0]!;
    const licence = Object.values(pack.frames as Record<string, { sheet: number; from?: string[] }>).filter((f) => pack.sheets[f.sheet].file === face.licence_file);
    expect(licence.map((f) => f.from)).toEqual([[face.licence_text]]);
    const source = readFileSync(join(ROOT, face.licence_text));
    expect(pack.originals[face.licence_text]).toBe(sha(source));
    expect(Buffer.from(files.get(face.licence_file)!).equals(source)).toBe(true);
    expect(licencesBesideFonts([...files.keys()])).toEqual(new Set([face.licence_file]));
  });

  it('gives the same bytes from the same sources', () => {
    const again = build(ROOT).files as Map<string, Uint8Array>;
    expect([...again].map(([p, b]) => `${p} ${sha(b)}`)).toEqual([...files].map(([p, b]) => `${p} ${sha(b)}`));
  });

  it('keeps every file under the repo\'s limit of a file', () => {
    for (const [path, b] of files) expect(b.length, path).toBeLessThan(50 * 1024 * 1024);
  });

  it('checks what it wrote as whole, and names a file that moved, one that is missing and one it did not write', () => {
    // One build for the writing and the four checks (the test above holds that two builds give the same bytes):
    // the sources are read once here, so the test's time does not grow fivefold with the kit.
    rmSync(WORK, { recursive: true, force: true });
    write(ROOT, WORK, made);
    expect(check(ROOT, WORK, made).faults).toEqual([]);
    const first = Object.values(register.parts)[0]!.file;
    const kept = readFileSync(join(WORK, first));
    writeFileSync(join(WORK, first), Buffer.concat([kept, Buffer.from([0])]));
    expect(check(ROOT, WORK, made).faults).toEqual([`${OUT}/${first} is not what the sources give now`]);
    rmSync(join(WORK, first));
    expect(check(ROOT, WORK, made).faults).toEqual([`${OUT}/${first} is not there`]);
    writeFileSync(join(WORK, first), kept);
    writeFileSync(join(WORK, 'kit/stray.png'), kept);
    expect(check(ROOT, WORK, made).faults).toEqual([`${OUT}/kit/stray.png is a file the kit did not write`]);
  });

  it('holds what lies in public/assets/ui/, where it lies there, to the sources as they are now', () => {
    if (!existsSync(join(ROOT, OUT))) return; // public/assets/ is committed by the packs' owner alone; a tree without it has nothing to hold
    expect(check(ROOT).faults).toEqual([]);
  });

  it('lays a piece made from a kept take under the name it is bound to, and traces it to the take, the tool\'s file as it came', () => {
    const binds = JSON.parse(readFileSync(join(ROOT, SRC, 'binds.json'), 'utf8')).rows as Record<string, { piece?: string; take?: string }>;
    const taken = Object.entries(binds).filter(([, b]) => b.piece !== undefined);
    // KIT 12: a mirrored piece is one more; its `take` is the kit's own picture (its own test below).
    // The Defeat art's two cuts are two more; their `take` is the picked picture's byte copy (their own test below).
    // KIT 24: the two chests seen from the front and the divider's arm and star are four more, each from a kept take (ui_kit.offered.test.ts).
    // KIT 31: the Title's four paintings, each from a kept take, and its rider, a cut of the approved picture's byte copy (ui_kit.title.test.ts).
    // KIT 36: the square tick badge is one more, in the place of the record's row of `badge`'s state `iron` (ui_kit.badge.test.ts).
    // KIT 36: the round seat of a button's icon is one more, offered ahead of the layouts (ui_kit.offered.test.ts).
    // KIT 39: the mounts' bodies for the Stable and the ten head portraits, each a cut of a picked picture's byte copy (PLACED; ui_kit.portraits.test.ts).
    // KIT 42: the attack-entry chevrons are one more, drawn anew from the kit's own picture in a style's colour (ui_kit.chevrons.test.ts).
    const RESTYLED = ['icon.chevrons.danger'];
    // KIT 46: the elite's edge marker is one more, the guide arrow's kept take in the rim's two colours (ui_kit.elite_arrow.test.ts).
    // KIT 47: the two-line warning plate is one more, the kept warning plate made taller of its own rows; its `take` is the kit's own picture (ui_kit.tall.test.ts).
    // KIT 53: the two-line name plate of a boss is one more, the kept name plate made taller of its own px with its studs at the middle (ui_kit.tall.test.ts).
    // KIT 71: the tall chest ribbon is one more, the kept ribbon as shipped made higher of its own px, pieces moved and cut, none mirrored (ui_kit.face_inset.test.ts).
    const TALLER = ['banner.danger.tall', 'plate.boss_name.tall', 'section.strip.iron.tall'];
    // KIT 105: the name plate of the boss's bar with a larger lit face is one more, the record's own picture cut anew higher of its own px under the record's name; its `take` is the kit's own picture (ui_kit.lit.test.ts).
    const LIT = ['plate.boss_name'];
    // KIT 101: the treasure show's four working pieces, each from a kept take: the coin's two views, the ray of light, the chest half open (ui_kit.treasure.test.ts).
    const TREASURE = ['chest.front.half.not_approved', 'coin.edge.not_approved', 'coin.face.not_approved', 'light.ray.not_approved'];
    // KIT 110: the cut of a chosen tile for the chest's locks is one more, the kit's own picture of a chosen tile under a name of its own; its `take` is that picture (ui_kit.lock.test.ts).
    const LOCK = ['well.art.chosen.lock'];
    // KIT 117: the five status marks for the row under a boss's bar are five more, the marks painter's files byte for byte; the `take` of each is the reference it was cut from, a picked picture's byte copy (ui_kit.status.test.ts).
    const STATUS = ['icon.status.bleed', 'icon.status.burn', 'icon.status.chill', 'icon.status.rot', 'icon.status.shock'];
    // KIT 118: the six land badges of the found weapons are six more, the kit's own coin of the flame badge with the dark shape of the weapon's own shipped icon; the `take` of each is the kit's own picture of the flame badge (ui_kit.land_badges.test.ts).
    const BADGES = ['icon.land_badge.falcon', 'icon.land_badge.glaive', 'icon.land_badge.hatchet', 'icon.land_badge.mire', 'icon.land_badge.ray', 'icon.land_badge.snare'];
    // KIT 120: the chest's ribbon with no rivets is one more, the tall chest ribbon with the field of another stretch of itself over each stud; its `take` is the tall ribbon's, the kit's own picture (ui_kit.bare.test.ts).
    const BARE = ['section.strip.iron.tall.bare'];
    // KIT 121: the four pieces of the hands are four more, each a working picture bound from the hand's own folder; the `take` of each is the picture it was made of (ui_kit.hands.test.ts).
    const HANDS = ['divider.plain', 'panel.frame', 'ribbon.card', 'well.lined'];
    const PORTRAITS = Object.keys(PLACED as Record<string, unknown>);
    const TITLE = ['art.title.computer', 'art.title.ipad', 'art.title.rider', 'art.title.sideways_phone', 'art.title.upright_phone'];
    // KIT 121: the frame drawn anew is of the approved kit sheet, a picked picture's byte copy; the lined well and the card's ribbon are each of a picture of the kit's record.
    const OF_PICKED = ['panel.frame'];
    const OF_THE_RECORD = ['ribbon.card', 'well.lined'];
    // KIT 122: the Title's rider is the knight painter's picture, its `take` his own in his folder (OF_A_HAND; ui_kit.rider.test.ts); the cut of the approved KN1-1 it was is bound no more.
    // KIT 134: the paintings of the lands the menus' pack does not hold are one more each, the pieces of the folder `lands/`, each a reduced copy of the approved key picture of its land; the `take` of each is that picture's byte copy (ui_kit.lands.test.ts). Read from the binds, not typed.
    const LANDS = taken.filter(([, b]) => b.piece!.startsWith('lands/')).map(([name]) => name);
    // KIT 164: the Title's painted lettering is one more a family, the pieces of the folder `lettering/`, each the giants' painter's cut byte for byte; the `take` of each is his picked take's byte copy (ui_kit.lettering.test.ts). Read from the binds, not typed.
    const LETTERING = taken.filter(([, b]) => b.piece!.startsWith('lettering/')).map(([name]) => name);
    // KIT 186: the Ending's painting is one more a family, the pieces of the folder `ending/`, each one box of a kept take at the take's own px; the `take` of each is the tool's file as it came (ui_kit.ending.test.ts). Read from the binds, not typed.
    const ENDING = taken.filter(([, b]) => b.piece!.startsWith('ending/')).map(([name]) => name);
    expect(ENDING.length).toBeGreaterThan(0);
    // KIT 192: the round tools of Level up are one more a cut, the pieces of the folder `tool_round/`, each one piece of a kept sheet made smaller once by code; the `take` of each is the tool's file as it came (ui_kit.tool_round.test.ts). Read from the binds, not typed.
    const TOOL_ROUND = taken.filter(([, b]) => b.piece!.startsWith('tool_round/')).map(([name]) => name);
    expect(TOOL_ROUND.length).toBeGreaterThan(0);
    const PICKED = [...CUT, ...PORTRAITS, ...STATUS, ...OF_PICKED, ...LANDS, ...LETTERING];
    expect(taken.map(([name]) => name).sort()).toEqual([...CUT, ...TITLE, ...TALLER, ...BARE, ...HANDS, ...LIT, ...LOCK, ...STATUS, ...BADGES, ...TREASURE, 'badge.iron', 'button.seat', 'chest.front.closed', 'chest.front.open', 'divider.arm', 'divider.star', ...RESTYLED, 'icon.close', 'icon.guide_arrow', 'icon.guide_arrow.elite', 'icon.quit', 'icon.restart', 'icon.resume', 'icon.step_right', ...PORTRAITS, ...LANDS, ...LETTERING, ...ENDING, ...TOOL_ROUND].sort());
    const kit = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')).rows as Record<string, { sha256: string; take: string; take_sha256: string; original: string }>;
    const pack = JSON.parse(Buffer.from(files.get('pack.json')!).toString('utf8'));
    for (const [name, b] of taken) {
      const take = takeAt(b.take) as string;
      // The take lies with the tool's files, and is the file the kit holds. A mirrored piece's is a picture of the kit, and so are a restyled one's, a taller one's, the bare ribbon's, the lock's cut's and a land badge's; the lined well's and the card's ribbon's are pictures of the record (KIT 121).
      expect(b.take, name).toMatch(Object.hasOwn(OF_A_HAND, name) ? /^\.\.\/[a-z-]+\/original\// : PICKED.includes(name) ? /^original\/picked\// : MIRRORED.includes(name) || RESTYLED.includes(name) || TALLER.includes(name) || BARE.includes(name) || LIT.includes(name) || LOCK.includes(name) || BADGES.includes(name) || OF_THE_RECORD.includes(name) ? /^original\/(?!takes\/)/ : /^original\/takes\//);
      expect(sha(readFileSync(join(ROOT, take))), name).toBe(kit[name]!.take_sha256);
      // The game's file is the piece, byte for byte; its original, in the register and in the pack, is the take.
      const row = register.parts[name]!;
      expect(Buffer.from(asCut(row)!).equals(readFileSync(join(ROOT, SRC, b.piece!))), name).toBe(true);
      expect(row.from, name).toBe(take);
      expect(register.originals[take], name).toBe(kit[name]!.take_sha256);
      expect(pack.frames[`${name}/whole`].from, name).toEqual([take]);
      expect(pack.originals[take], name).toBe(kit[name]!.take_sha256);
      expect(Object.keys(pack.originals), name).not.toContain(`${SRC}/${b.piece}`);
      expect(register.lacking.map((l) => l.name), name).not.toContain(name);
    }
  });

  it('holds the Defeat art as two cuts of the picture Brandon picked, every colour pixel for pixel, each cut free of its ground by the hand-set outline, the one with his sword, the other the knight alone, registered not approved, asked by the placeholder\'s name', () => {
    const binds = JSON.parse(readFileSync(join(ROOT, SRC, 'binds.json'), 'utf8')).rows as Record<string, { piece: string; take: string; take_from?: string; status: string }>;
    const asks = asksOf(ROOT);
    // Every name of the Defeat art STOOD_FOR gives is one of the two, and each is asked by Defeat alone: by the placeholder's name or by the part itself.
    // (The Title's rows are a list of their own, TITLE_STOOD_FOR: tests/world/kit/ui_kit.title.test.ts.)
    expect([...new Set(Object.values(STOOD_FOR))].filter((n) => n.startsWith('art.defeat.')).sort()).toEqual(CUT);
    const asking = (name: string) => readdirSync(join(ROOT, LAYOUTS, 'defeat')).filter((f) => {
      const hit = (e: { name?: string; part?: string; children?: unknown[] }): boolean => e.part === name || (e.part === undefined && typeof e.name === 'string' && (STOOD_FOR as Record<string, string>)[e.name] === name) || (e.children ?? []).some((c) => hit(c as never));
      return (JSON.parse(readFileSync(join(ROOT, LAYOUTS, 'defeat', f), 'utf8')).elements as never[]).some((e) => hit(e));
    });
    let picked: { width: number; height: number; data: Uint8Array } | null = null;
    /** Where each cut lies on the picked picture: its left and its top, in the picture's px. */
    const placed = new Map<string, [number, number]>();
    for (const name of CUT) {
      const b = binds[name]!, row = register.parts[name]! as Row & { status?: string; asked_by?: string[] };
      const free = Object.hasOwn(FREE, name);
      expect(asking(name).length, name).toBeGreaterThan(0);
      expect(asks.get(name)?.screens, name).toEqual(['defeat']);
      expect(row.asked_by, name).toEqual(['defeat']);
      expect(row.kind, name).toBe('piece');
      // Defeat stands over a land when its ride is over (KIT 26, the lead's order of Dec 4, 2026, 12:57 PM MT): the picture is
      // let go at a land's load and awaited back before Defeat shows, held as the part will be when the layout names it, not as a menu's.
      expect((row as { hold?: string }).hold, name).toBe(HOLDS[1]);
      expect(HOLDS[1], name).toBe('over');
      // A working picture: neither the bind nor the register calls it anything but not approved.
      expect(b.status, name).toBe('not approved');
      expect(row.status, name).toBe('not approved');
      // The take is the picked picture of the planning record, one file for both.
      expect(b.take_from, name).toBe(`references/drafts/round-4/clean/${b.take.slice('original/picked/'.length)}`);
      expect(b.take, name).toBe(binds[CUT[0]!]!.take);
      picked ??= decodePng(readFileSync(join(ROOT, SRC, b.take)), b.take) as { width: number; height: number; data: Uint8Array };
      // Pixel for pixel a box of it: the piece's every px is the picture's px at one place, the same for all of them.
      const cut = decodePng(Buffer.from(cutOf(row.file)!), row.file) as { width: number; height: number; data: Uint8Array };
      expect([cut.width, cut.height], name).toEqual(row.size);
      const places: string[] = [];
      for (let y0 = 0; y0 + cut.height <= picked.height && places.length < 2; y0++) for (let x0 = 0; x0 + cut.width <= picked.width && places.length < 2; x0++) {
        let same = true;
        for (let k = 0; same && k < cut.width * cut.height; k += 97) {
          const i = k * 4, j = ((y0 + Math.floor(k / cut.width)) * picked.width + x0 + (k % cut.width)) * 4;
          // (A cut made free carries the picture's colour where it is whole; its other px are clear or its shadow's.)
          if (free && cut.data[i + ALPHA_AT] !== WHOLE_ALPHA) continue;
          same = cut.data[i] === picked.data[j] && cut.data[i + 1] === picked.data[j + 1] && cut.data[i + 2] === picked.data[j + 2];
        }
        if (!same) continue;
        let unlike = 0;
        for (let y = 0; y < cut.height; y++) for (let x = 0; x < cut.width; x++) {
          const i = (y * cut.width + x) * 4, j = ((y0 + y) * picked.width + x0 + x) * 4;
          if (free && cut.data[i + ALPHA_AT] !== WHOLE_ALPHA) continue;
          if (cut.data[i] !== picked.data[j] || cut.data[i + 1] !== picked.data[j + 1] || cut.data[i + 2] !== picked.data[j + 2]) unlike += 1;
        }
        if (unlike === 0) places.push(`${x0},${y0}`);
      }
      expect(places.length, `${name}: the places of the picked picture it is a box of`).toBe(1);
      placed.set(name, places[0]!.split(',').map(Number) as [number, number]);
      // The cut made free is held by the test below; the matte is the other's.
      if (free) continue;
      // The matte: the alpha alone. Nothing at the outermost px of the four sides; whole nowhere nearer a side than
      // the share of the shorter side, and whole everywhere farther in; and it never falls on the way in.
      const alpha = (x: number, y: number): number => cut.data[(y * cut.width + x) * PX_BYTES + ALPHA_AT]!;
      const band = Math.ceil(Math.min(cut.width, cut.height) * MATTE_SHARE);
      const faults = { edge: 0, soon: 0, late: 0, falls: 0 };
      for (let y = 0; y < cut.height; y++) for (let x = 0; x < cut.width; x++) {
        const side = Math.min(x, y, cut.width - 1 - x, cut.height - 1 - y);
        if (side === 0 && alpha(x, y) !== 0) faults.edge += 1;
        if (side < band && alpha(x, y) === WHOLE_ALPHA) faults.soon += 1;
        if (side >= band && alpha(x, y) !== WHOLE_ALPHA) faults.late += 1;
        // One px farther in from the nearer side of the two it stands between, along its row and along its column.
        const inX = x < cut.width / 2 ? x + 1 : x - 1, inY = y < cut.height / 2 ? y + 1 : y - 1;
        if (alpha(inX, y) < alpha(x, y) || alpha(x, inY) < alpha(x, y)) faults.falls += 1;
      }
      expect(faults, `${name}: px with ink at an edge, whole nearer a side than ${band} px, not whole farther in, falling on the way in`).toEqual({ edge: 0, soon: 0, late: 0, falls: 0 });
    }
    // The two are one knight: the same left edge and width; the one without the sword is the shorter.
    const [knight, sword] = [register.parts['art.defeat.knight']!, register.parts['art.defeat.knight.sword']!];
    expect(knight.size[0]).toBe(sword.size[0]);
    expect(knight.size[1]).toBeLessThan(sword.size[1]);
    expect(Object.keys(FREE).every((n) => CUT.includes(n))).toBe(true);
    expect(placed.get('art.defeat.knight')![0]).toBe(placed.get('art.defeat.knight.sword')![0]);

    // KIT 78. THE CUT MADE FREE OF ITS OWN GROUND. Its alpha is the hand-set outline's (assets-src/ui-kit/free/outline.json:
    // points typed on the picked picture, in its own px; no net, no model), over a shadow of one ink.
    const outline = JSON.parse(readFileSync(join(ROOT, SRC, OUTLINE), 'utf8')) as { picture: string; ground: { rim: number }; outlines: Record<string, [number, number][]> };
    expect(Object.keys(outline.outlines).length).toBeGreaterThan(0);
    /** Whether a place of the picture lies inside one of the outlines (even-odd, a ray to the right). */
    const inside = (rings: [number, number][][], px: number, py: number): boolean => rings.some((ring) => {
      let odd = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i]!, [xj, yj] = ring[j]!;
        if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) odd = !odd;
      }
      return odd;
    });
    /** How far a place of the picture lies from the nearest line of an outline, in the picture's px. */
    const off = (rings: [number, number][][], px: number, py: number): number => {
      let least = Infinity;
      for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [ax, ay] = ring[j]!, [bx, by] = ring[i]!;
        const len = (bx - ax) ** 2 + (by - ay) ** 2;
        const t = len === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / len));
        least = Math.min(least, Math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay)));
      }
      return least;
    };
    // The grass that still stands in the outline's innermost px is cleared by colour, `rim` px each way: a square of
    // that many px reaches its diagonal, and the line's own px is one more. Deeper than that every px is the knight's.
    const deep = outline.ground.rim * Math.SQRT2 + 1;
    const HALF = 0.5;     // a px's middle
    for (const [name, holds] of Object.entries(FREE)) {
      const b = binds[name]!, row = register.parts[name]!;
      // The outlines this cut holds, each one of the hand-set file.
      const rings = holds.map((held) => outline.outlines[held]!);
      expect(rings.every((ring) => Array.isArray(ring) && ring.length > 0), `${name}: its outlines ${holds.join(', ')}`).toBe(true);
      expect(outline.picture, name).toBe(b.take);
      const cut = decodePng(Buffer.from(cutOf(row.file)!), row.file) as { width: number; height: number; data: Uint8Array };
      const [x0, y0] = placed.get(name)!;
      // THE BOX HOLDS HIM WHOLE: every point of the outlines lies in the box, deeper than the cleared rim from each side.
      const points = rings.flat();
      expect(points.filter(([x, y]) => x - x0 <= deep || y - y0 <= deep || x0 + cut.width - x <= deep || y0 + cut.height - y <= deep).length, `${name}: points of the outline at or over a side of the box`).toBe(0);
      const faults = { edge: 0, hard: 0, holed: 0, colour: 0, ground: 0 };
      const inks = new Set<string>();
      let whole = 0, clear = 0;
      for (let y = 0; y < cut.height; y++) for (let x = 0; x < cut.width; x++) {
        const i = (y * cut.width + x) * PX_BYTES, j = ((y0 + y) * picked!.width + x0 + x) * PX_BYTES;
        const a = cut.data[i + ALPHA_AT]!;
        if (a === WHOLE_ALPHA) whole += 1;
        if (a === 0) clear += 1;
        // Clear at its border on all four sides; and one px in next to nothing, so no straight edge of the shadow shows.
        const side = Math.min(x, y, cut.width - 1 - x, cut.height - 1 - y);
        if (side === 0 && a !== 0) faults.edge += 1;
        if (side === 1 && a > WHOLE_ALPHA * SOFT_SHARE) faults.hard += 1;
        const [px, py] = [x0 + x + HALF, y0 + y + HALF];
        const within = inside(rings, px, py), far = off(rings, px, py);
        if (within && far > deep) {
          // Deep inside the outline: the knight, whole, in the picked picture's own colour.
          if (a !== WHOLE_ALPHA) faults.holed += 1;
          else if (cut.data[i] !== picked!.data[j] || cut.data[i + 1] !== picked!.data[j + 1] || cut.data[i + 2] !== picked!.data[j + 2]) faults.colour += 1;
        }
        if (!within && far > 1) {
          // Outside it by more than a px: nothing of the picture's ground; clear, or his shadow, which is one ink.
          if (a === WHOLE_ALPHA) faults.ground += 1;
          if (a !== 0) inks.add(`${cut.data[i]},${cut.data[i + 1]},${cut.data[i + 2]}`);
        }
      }
      expect(faults, `${name}: px with ink at an edge; over ${SOFT_SHARE} of whole one px in; not whole deep inside the outline; not the picture's colour there; whole outside the outline`).toEqual({ edge: 0, hard: 0, holed: 0, colour: 0, ground: 0 });
      expect(inks.size, `${name}: the colours of the px that are not clear outside the outline (one ink of shadow, or none)`).toBeLessThanOrEqual(1);
      expect(whole, name).toBeGreaterThan(0);
      // The ground is gone: more px are clear than the border alone holds.
      expect(clear, name).toBeGreaterThan(2 * (cut.width + cut.height));
    }
  });

  it('lays the stepper\'s right arrow as a piece of its own: the left arrow\'s picture mirrored left to right, pixel for pixel (KIT 12)', () => {
    const left = register.parts['icon.step_left']!, right = register.parts['icon.step_right']!;
    expect(left, 'icon.step_left').toBeDefined();
    expect(right, 'icon.step_right').toBeDefined();
    // Two rows, two files: the composer flips nothing, and neither row points at the other.
    expect(right.file).not.toBe(left.file);
    expect(right.copy_of).toBeUndefined();
    expect(left.copy_of).toBeUndefined();
    // Both are traced to the kit's one arrow; the left one is that file, byte for byte.
    expect(right.from).toBe(left.from);
    // (Each as cut: where a row says `trimmed`, the file the kit shipped before the trim.)
    expect(Buffer.from(asCut(left)!).equals(readFileSync(join(ROOT, left.from)))).toBe(true);
    expect((right as { status?: string }).status).toBe((left as { status?: string }).status);
    const a = decodePng(Buffer.from(asCut(left)!), left.file) as { width: number; height: number; data: Uint8Array };
    const b = decodePng(Buffer.from(asCut(right)!), right.file) as { width: number; height: number; data: Uint8Array };
    expect([b.width, b.height]).toEqual([a.width, a.height]);
    expect(right.size).toEqual(left.size);
    /** How many px of `q` are not the px of `p` at the mirrored place (`mirror`) or at the same place. */
    const unlike = (p: typeof a, q: typeof a, mirror: boolean) => {
      let n = 0;
      for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) {
        const i = (y * p.width + (mirror ? p.width - 1 - x : x)) * 4, j = (y * p.width + x) * 4;
        if (p.data[i] !== q.data[j] || p.data[i + 1] !== q.data[j + 1] || p.data[i + 2] !== q.data[j + 2] || p.data[i + 3] !== q.data[j + 3]) n++;
      }
      return n;
    };
    expect(unlike(a, b, true)).toBe(0);
    // The red control: the arrow is no picture that is its own mirror, so a plain copy would be found.
    expect(unlike(a, b, false)).toBeGreaterThan(0);
    // It points the other way: the left arrow's drawn px lie more to the right half (its point is at the left), the right arrow's more to the left half.
    const weight = (p: typeof a) => { let l = 0, r = 0; for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) if (p.data[(y * p.width + x) * 4 + 3]! > 127) { if (x < p.width / 2) l++; else r++; } return r - l; };
    expect(weight(a)).toBeGreaterThan(0);
    expect(weight(b)).toBeLessThan(0);
  });

  it('holds the guide arrow\'s piece to its shape: a square as high as its widest draw asks, pointing up, whole inside, the take\'s share of its box', () => {
    const px = (path: string) => decodePng(readFileSync(join(ROOT, SRC, path)), path) as { width: number; height: number; data: Uint8Array };
    const piece = px('pieces/icon.guide_arrow.png');
    const take = px('original/takes/icon_guide_arrow_t1.png');
    const alpha = (img: { width: number; data: Uint8Array }, x: number, y: number) => img.data[(y * img.width + x) * 4 + 3]!;
    const box = (img: { width: number; height: number; data: Uint8Array }) => {
      let x0 = img.width, y0 = img.height, x1 = -1, y1 = -1, drawn = 0;
      for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (alpha(img, x, y) > 127) { drawn++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      return { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1, drawn };
    };
    // Cut again from its take at the height of its widest draw (KIT 32: trim/asked.json, `recut`), no longer at the kit's icon size.
    const pauseWide = recutHigh('icon.guide_arrow');
    expect([piece.width, piece.height]).toEqual([pauseWide, pauseWide]);
    const p = box(piece), t = box(take);
    // It fills the square across and lies in its middle.
    expect(p.w).toBe(piece.width);
    expect(Math.abs(p.y0 - (piece.height - 1 - p.y1))).toBeLessThanOrEqual(1);
    // The take, turned a quarter: its height is the piece's width, and the drawn share of the box is the take's.
    expect(Math.abs(p.h / p.w - t.w / t.h)).toBeLessThan(1 / pauseWide);
    expect(Math.abs(p.drawn / (p.w * p.h) - t.drawn / (t.w * t.h))).toBeLessThan(1 / pauseWide);
    // It points up: one point at the top in the middle, the full width at the foot.
    const run = (y: number) => { let n = 0, sum = 0; for (let x = 0; x < piece.width; x++) if (alpha(piece, x, y) > 127) { n++; sum += x; } return { n, mid: n ? sum / n : NaN }; };
    const top = run(p.y0 + 1), foot = run(p.y1 - 1);
    expect(top.n).toBeLessThan(piece.width / 4);
    expect(Math.abs(top.mid - (piece.width - 1) / 2)).toBeLessThanOrEqual(1);
    expect(foot.n).toBeGreaterThan(top.n);
    expect(alpha(piece, 0, p.y1 - 1) > 127 || alpha(piece, 1, p.y1 - 1) > 127).toBe(true);
    // Whole inside: the middle of the face is whole, where the take's is not quite.
    const mid = Math.round((piece.width - 1) / 2);
    const faceY = p.y0 + Math.round(p.h / 3);
    expect(alpha(piece, mid, faceY)).toBe(255);
  });

  it('holds the close icon\'s piece to its shape: a square as high as its widest draw asks, the X in its middle with a clear margin, its line the banish\'s', () => {
    const px = (path: string) => decodePng(readFileSync(join(ROOT, SRC, path)), path) as { width: number; height: number; data: Uint8Array };
    const rows = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')).rows as Record<string, { size: [number, number]; original: string }>;
    const piece = px('pieces/icon.close.png');
    const banish = px(rows['icon.banish']!.original);
    const drawn = (img: { width: number; data: Uint8Array }, x: number, y: number) => img.data[(y * img.width + x) * 4 + 3]! > 127;
    // Cut again from its take at the height of its widest draw (KIT 32: trim/asked.json, `recut`), no longer at the kit's icon size.
    const side = recutHigh('icon.close');
    expect([piece.width, piece.height]).toEqual([side, side]);
    let x0 = side, y0 = side, x1 = -1, y1 = -1;
    for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (drawn(piece, x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    // In the middle, as wide as high, with a clear margin on every side.
    expect(Math.abs(x0 - (side - 1 - x1))).toBeLessThanOrEqual(1);
    expect(Math.abs(y0 - (side - 1 - y1))).toBeLessThanOrEqual(1);
    expect(Math.abs((x1 - x0) - (y1 - y0))).toBeLessThanOrEqual(1);
    expect(x0).toBeGreaterThan(0);
    // An X: drawn at its four corners' diagonals and its middle, clear at the middle of each side.
    const mid = Math.round((side - 1) / 2);
    expect(drawn(piece, mid, mid)).toBe(true);
    for (const [x, y] of [[mid, y0 + 1], [mid, y1 - 1], [x0 + 1, mid], [x1 - 1, mid]] as const) expect(drawn(piece, x, y), `${x},${y}`).toBe(false);
    // The line: the run through the crossing, along the middle row, is the same part of the picture's height as
    // the run through the crossing of the banish's cross is of the banish (both cross at half a right angle), to a pixel.
    const run = (img: { width: number; height: number; data: Uint8Array }) => {
      const y = Math.round((img.height - 1) / 2), m = Math.round((img.width - 1) / 2);
      let a = m, b = m;
      while (a > 0 && drawn(img, a - 1, y)) a--;
      while (b < img.width - 1 && drawn(img, b + 1, y)) b++;
      return drawn(img, m, y) ? b - a + 1 : 0;
    };
    expect(run(piece)).toBeGreaterThan(0);
    expect(run(banish)).toBeGreaterThan(0);
    expect(Math.abs(run(piece) / piece.height - run(banish) / banish.height)).toBeLessThanOrEqual(1 / banish.height);
    // Whole in the middle of the line.
    expect(piece.data[(mid * side + mid) * 4 + 3]).toBe(255);
  });

  it('stands, every test of it, under the limit the suite names, but for the control under its own', ({ task }) => {
    const all = task.suite!.tasks.map((t) => [t.name, (t as { timeout?: number }).timeout]);
    expect(all.length).toBeGreaterThan(OWN_LIMIT.size);
    expect(all).toEqual(all.map(([name]) => [name, OWN_LIMIT.get(name as string) ?? READS_MS]));
    expect(all.filter(([name]) => OWN_LIMIT.has(name as string)).length).toBe(OWN_LIMIT.size);
  });

  it('every suite of the kit\'s other test files names the same limit, and no test of them one of its own', () => {
    const files = readdirSync(join(ROOT, 'tests/world/kit')).filter((n) => n.endsWith('.test.ts')).sort();
    expect(files.length).toBeGreaterThan(1);
    for (const name of files) {
      const text = readFileSync(join(ROOT, 'tests/world/kit', name), 'utf8');
      expect(text.match(/^const READS_MS = (\d[\d_]*);$/m)?.[1]?.replace(/_/g, ''), name).toBe(String(READS_MS));
      const suites = text.split('\n').filter((l) => /^\s*describe(\.\w+)?\(/.test(l));
      expect(suites.length, name).toBeGreaterThan(0);
      for (const l of suites) expect(l.endsWith(', { timeout: READS_MS }, () => {'), `${name}: ${l}`).toBe(true);
      // a test outside every suite would stand on the runner's limit
      expect(text.split('\n').filter((l) => /^(it|test)(\.\w+)?\(/.test(l)), name).toEqual([]);
    }
  });

  it.fails([...OWN_LIMIT.keys()][0]!, () => {
    // Nothing here can fail but the limit: the same building is green in the test of the same bytes above.
    expect(build(ROOT).faults).toEqual([]);
  }, CONTROL_MS);

  it('prints the list of parts, of parts by code and of parts lacking', () => {
    const list = listOf(register);
    expect(list).toContain(`PARTS (${Object.keys(register.parts).length})`);
    expect(list).toContain(`LACKING (${register.lacking.length})`);
    for (const l of register.lacking) expect(list).toContain(l.name);
  });
});
