// THE PICTURES PAINTED AGAIN LARGER (KIT 34; the lead's ruling of Dec 5, 2026, 5:03 AM MT, (a)): "redraw the five
// met at the page's own Text size (icon.castle, icon.crossed_swords, icon.coin, bar.groove.track with its well
// mask, bar.escape.track), each at its widest judged draw and no wider. The same design: silhouette, colours,
// light from the same side; a player must not tell the new from the old but by its sharpness. Take with the
// kit's own standing model, as the kit's pictures were made".
//
// No size is typed here: what is asked is read from the plan pipeline/art/ui_kit.trim.mjs writes from the game's
// own composer (assets-src/ui-kit/trim/asked.json, `redrawn`), what is made from the index
// assets-src/ui-kit/redrawn/make.py writes (assets-src/ui-kit/redrawn/redrawn.json), and both are held to the kit
// as it is built. THE MEASURE ITSELF (that no judged window draws one of them larger than it is made) needs the
// game's composer through vite and is no test of `npm test`: it is the plan's own `--check`
// (`node pipeline/art/ui_kit.trim.mjs --check`), run by the kit's builder before every hand-in, as the base's
// table is (the lead, Dec 5, 2026, 2:12 AM MT: "YES while --check is in your list before every hand-in").
//
// WHETHER A PLAYER TELLS THE NEW FROM THE OLD is a look, not a test: the sheet of the five, old beside new, is the
// lead's to judge (assets-src/ui-kit/proof/). What a test can hold of "the same design" is held below: one
// silhouette and one colouring, by measure, on the made picture laid on the record's.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REDRAWN, REDRAWN_STATUS, ROOT, SRC, TRIM_PX, asRimmed, build, rimmed, sizeOf, withoutRim } from '../../../pipeline/art/ui_kit.mjs';
import * as TRIM from '../../../pipeline/art/ui_kit.trim.mjs';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

const { ENLARGE, REDRAW } = TRIM;
/** The plates painted again with a short run, each with its run in the made file and the run its take was painted of (KIT 165). */
const REDRAW_SHORT: Record<string, { run: number; take_run: number }> = (TRIM as unknown as { REDRAW_SHORT?: Record<string, { run: number; take_run: number }> }).REDRAW_SHORT ?? {};
/** The pictures painted again whose take stands on a flat ground of one colour and is cut free of it by code, and whose colours are set by a rule of one line a channel (KIT 166). */
const REDRAW_HOW: Record<string, { ground: [number, number, number]; tone: string }> = (TRIM as unknown as { REDRAW_HOW?: Record<string, { ground: [number, number, number]; tone: string }> }).REDRAW_HOW ?? {};

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;
const ASKED = 'trim/asked.json';
const TAKES = 'original/takes/';
/** Less than this of a px is no px more (the plan's own hair). */
const HAIR = 1e-6;
/** The five the lead names (its mail of 5:03 AM MT, (a)), by the name each is laid under. */
const FIVE = ['bar.escape.track', 'bar.groove.track', 'icon.castle', 'icon.coin', 'icon.crossed_swords'];
/**
 * TWO MORE, KIT 163 (the keeper's row O1401; the lead's mail kt75 of Dec 11, 2026, 10:27 AM MT: "your rows that wait on
 * nothing ... O1401 first; rule 24: you decide inside the kit, a sheet when a look is whole"). They are two of the
 * eight the lead's sheet of Dec 5 left for later (his ruling of 5:03 AM MT, (c)): pictures a judged window draws at
 * one and a half times their cut or more at a larger Text size. MY PICK by rule 24, said with the rev: the two icons
 * are painted again now, by the same way and under the same clauses as the five (MEASURED Dec 11, 2026, by
 * `node pipeline/art/ui_kit.trim.mjs --where`: the cracked shield of the Pause's "Hits taken" at up to 2.04 times
 * its cut, and at 1.42 at the Text size the page opens at, on both phones; the warning triangle of the saved run's
 * note at up to 1.76). The six others of the eight are plates and frames whose larger cut costs megabytes of the
 * base under the line of the pictures' memory (the keeper's row O3095): not painted here, named in the record.
 */
const TWO = ['icon.hits_taken', 'icon.warning'];
/**
 * TWO LONG PLATES, KIT 165 (the keeper's row O1401 again; the lead's mail kt77 of Dec 11, 2026, 12:37 PM MT: "go on
 * with your list"; named to him in one line at 12:43 PM MT before the work). Two of the six KIT 163 left: the
 * parchment strip of the Evolution's and the Fusion's line and the tall dark pill of the Fusion. A judged window
 * draws them at 2.81 and 2.70 times their cut at Text size 150 (MEASURED Dec 11, 2026, by
 * `node pipeline/art/ui_kit.trim.mjs --where`), and each under 1.5 at the Text size the page opens at. KIT 163 did
 * not paint them because the plan gave one scale to the caps and the run, which cost megabytes of the base. A PLATE
 * IS TWO CAPS AND A RUN, and the painter stretches the run along every box it lays (src/ui/paint.ts, a nine-slice):
 * no drawing of the game shows a run at its painted length. So these are painted again WITH A SHORT RUN: the two
 * caps at the widest judged draw, as every picture painted again, and the run between them the few px
 * `REDRAW_SHORT` names (pipeline/art/ui_kit.trim.mjs), which is the plan's and no size of the game.
 * THE THIRD, plate.note (2.63), KIT 166 (named to the lead in one line at 2:29 PM MT, Dec 11, 2026, before the work):
 * KIT 165 made four takes of it on a clear ground and none could be laid (one with a rim that is not the record's,
 * three with a hole in the face: the tool tears holes into a flat dark face it is asked to cut free;
 * assets-src/ui-kit/RECIPE.md, KIT 165). So its take is asked ON A FLAT GROUND OF ONE COLOUR, whole, and the maker
 * cuts it free of that colour BY CODE (no net: `REDRAW_HOW`, pipeline/art/ui_kit.trim.mjs; redrawn/make.py). The
 * clauses below hold what failed: the take is whole in every px, and the made plate has no hole.
 */
const SHORT_PLATES = ['pill.dark.plain.h160', 'plate.note', 'strip.parchment'];
/** The pictures whose take stands on a flat ground (KIT 166). */
const ON_A_GROUND = ['plate.note'];
/** Tried and left as the record cut it: no row of the plan, no take in the tree. (None since KIT 166: plate.note stood here in KIT 165.) */
const TRIED_AND_LEFT: string[] = [];
/** Half of a whole alpha: a px at or over it is of the picture's shape. */
const HALF = 128;
/** Every picture painted again from a kept take, by the name each is laid under, in the order of the names. */
const PAINTED = [...FIVE, ...TWO, ...SHORT_PLATES].sort();
/** "With its well mask": the one of the five whose mask the lead names; the other track has a well too. */
const TRACKS = ['bar.escape.track', 'bar.groove.track'];
/** The plates among them (two caps and a run): their colours are set to the record's by one rule. */
const PLATES = [...TRACKS, ...SHORT_PLATES];
/**
 * "No wider": a stretch of a picture holds its widest judged draw rounded up to a whole px, and at most one px
 * past that. (The one px: a picture is made at one scale, the one that brings its HEIGHT to a whole px, so a
 * width rounded up from that scale may pass the width rounded up from the draw by one.)
 */
const OVER_PX = 1;
/**
 * "The same design", as far as a measure holds it (the test's own floors, no number of the game): the made
 * picture laid on the record's at the record's size. ONE SILHOUETTE: of the px either draws, at least this
 * share is drawn by both. ONE COLOURING: where both are whole, a channel stands this near the record's on the
 * mean, of 255. MEASURED at the hand-in (the index, `same`): the lowest shape 0.9208 (the castle), the farthest
 * colour 24.91 (the castle: its stones lie a px or two from the record's, so px by px it differs more than its
 * mean does). A take of another design (another icon, a bar of another metal) stands far under these.
 */
const SAME_SHAPE = 0.9;
const SAME_COLOUR = 40;
/** The take's own proportions (its width over its height) against the record's: within this of one. A whole
 * picture is laid at the record's proportions to the px, so a take this near is stretched by no more. */
const STRETCH = 0.1;

type Sides = { left: number; top: number; right: number; bottom: number };
type Line = [number, number];
type Numbers = { caps?: [number, number]; well?: number[]; clear_from?: [number, number]; run?: number };
type Asked = { short?: number; take_run?: number; ground?: [number, number, number]; tone_by?: string; take: string; take_sha256: string; of: string; of_sha256: string; from: [number, number]; scale: number; widest: { window: string; layout: string; how: string }; by: string; x: Line[]; y: Line[]; size: [number, number]; rows: Record<string, Numbers> };
type Made = Asked & { file: string; sha256: string; box: number[]; stretch: number; same: { shape: number; colour: number }; tone?: { rule: number[][]; off_before: number; off_after: number }; cut_free?: { ground: number[]; near: number; band: number; clear_px: number; edge_px: number }; mask?: { file: string; sha256: string; size: [number, number]; well: number[] } };
type Part = { file: string; kind: string; size: [number, number]; frame: { x: number; y: number; w: number; h: number }; slice?: Sides; caps?: [number, number]; well?: number[]; well_mask?: string; run?: number; clear_from?: [number, number]; from?: string; status?: string; take?: string; hold?: string; asked_by?: string[];
  redrawn?: { from: [number, number]; of: string; of_sha256: string; scale: number; widest: unknown; before: Record<string, unknown>; says: string }; trimmed?: unknown };
type Built = { register: { parts: Record<string, Part>; originals: Record<string, string> }; files: Map<string, Uint8Array>; faults: string[] };

const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');
const read = <T>(path: string): T | null => (existsSync(join(ROOT, SRC, path)) ? (JSON.parse(readFileSync(join(ROOT, SRC, path), 'utf8')) as T) : null);
const asked = read<{ redrawn?: Record<string, Asked>; rows: Record<string, unknown>; recut: Record<string, unknown> }>(ASKED);
const index = read<{ rows: Record<string, Made> }>(REDRAWN);
const kit = read<{ rows: Record<string, { original?: string; sha256?: string; size?: [number, number]; caps?: [number, number]; well?: number[]; status?: string }> }>('kit.json')!.rows;
/** The kit as it is cut (`lossless: false`): a picture let go at a land's load ships as the lossless WebP of the PNG read here, the same pixels (pipeline/art/ui_kit.mjs LOSSLESS; tests/world/kit/ui_kit.lossless.test.ts holds it px for px). */
const made = build(ROOT, { lossless: false }) as Built;
/** The kit with no picture painted again: every row as the record gives it (its trims as they are). */
const bare = build(ROOT, { redrawn: {} }) as Built;
/** The same kit with the shape of today laid beside a rim, as it shipped until the painter's swap: the shapes as made. */
const beside = build(ROOT, { maskBeside: true }) as Built;
const parts = made.register.parts;
const pack = JSON.parse(Buffer.from(made.files.get('pack.json')!).toString('utf8')) as { frames: Record<string, { w?: number; h?: number; from?: string[] }>; originals: Record<string, string> };
const whole = (v: number): number => Math.max(1, Math.ceil(v - HAIR));
/** The file a name is laid as. */
const fileOf = (name: string): string => parts[name]!.file;

describe('the pictures a judged window draws larger than they were cut, painted again (the five of KIT 34, the two of KIT 163, the long plates of KIT 165 and KIT 166)', { timeout: READS_MS }, () => {
  it('have a plan, written from the measure: the five the lead names, the two of KIT 163, the two long plates of KIT 165, the one of KIT 166 and no other, each with its kept take', () => {
    expect(Object.keys(REDRAW_SHORT).sort(), 'the plates painted again with a short run').toEqual(SHORT_PLATES);
    for (const name of TRIED_AND_LEFT) {
      expect(Object.keys(REDRAW), `${name} was tried and is left as the record cut it`).not.toContain(name);
      expect(readdirSync(join(ROOT, SRC, TAKES)).filter((f) => f.startsWith(`${name.replace(/\./g, '_')}_t`)), `${name}: no take of it is kept`).toEqual([]);
    }
    expect(Object.keys(REDRAW).sort()).toEqual(PAINTED);
    expect(asked?.redrawn, `${SRC}/${ASKED} holds no plan of them (run pipeline/art/ui_kit.trim.mjs)`).toBeDefined();
    // (KIT 136: and the three made again larger by code of the record's own picture, with no take; their clauses stand below.)
    expect(Object.keys(asked!.redrawn!).sort()).toEqual([...PAINTED, ...THREE].map(fileOf).sort());
    for (const name of PAINTED) {
      const a = asked!.redrawn![fileOf(name)]!;
      expect(Object.keys(a.rows), `${name}: the one row that draws its file`).toEqual([name]);
      expect(a.take, name).toBe((REDRAW as Record<string, string>)[name]);
      expect(a.take.startsWith(TAKES), `${name}: its take lies with the tool's files`).toBe(true);
      // The take is the tool's file as it came, and the record's picture the file the record's row names: neither moved.
      expect(sha(readFileSync(join(ROOT, SRC, a.take))), `${name}: ${a.take}`).toBe(a.take_sha256);
      expect(a.of, name).toBe(`${SRC}/${kit[name]!.original}`);
      expect(a.of_sha256, name).toBe(kit[name]!.sha256);
      expect(sha(readFileSync(join(ROOT, a.of))), `${name}: ${a.of}`).toBe(a.of_sha256);
      expect(a.from, name).toEqual(kit[name]!.size);
      // None of them is one of the trimmed, nor one cut again from a take: a picture is made once.
      expect(asked!.rows[fileOf(name)], `${name} is no row of the trims`).toBeUndefined();
      expect(asked!.recut[name], `${name} is not cut again`).toBeUndefined();
      // A plate with a short run says its run and the run its take was painted of; no other row says either.
      expect(a.short, `${name}: its short run`).toBe(REDRAW_SHORT[name]?.run);
      expect(a.take_run, `${name}: the run its take was painted of`).toBe(REDRAW_SHORT[name]?.take_run);
      // A take on a flat ground says its ground's colour and the rule its colours are set by; no other row says either.
      expect(a.ground, `${name}: the ground its take stands on`).toEqual(REDRAW_HOW[name]?.ground);
      expect(a.tone_by, `${name}: the rule its colours are set by`).toBe(REDRAW_HOW[name]?.tone);
    }
    expect(Object.keys(REDRAW_HOW).sort(), 'the pictures whose take stands on a flat ground').toEqual(ON_A_GROUND);
  });

  it('a take on a flat ground is whole in every px (its alpha is no tool\'s), and no long plate painted again has a hole in it', () => {
    for (const name of ON_A_GROUND) {
      const a = asked!.redrawn![fileOf(name)]!;
      const take = decodePng(readFileSync(join(ROOT, SRC, a.take)), a.take);
      let clear = 0;
      for (let i = 3; i < take.data.length; i += 4) if (take.data[i]! < 255) clear++;
      expect(clear, `${name}: px of ${a.take} that are not whole`).toBe(0);
      // What the maker read as it cut the take free: the take's own ground, which stands near the plan's, and the
      // weights of its rule of colour, one line a channel (no channel is made of another).
      const m = index!.rows[fileOf(name)]!;
      expect(m.cut_free, `${name}: what the maker read of the take's ground`).toBeDefined();
      for (let c = 0; c < 3; c++) expect(Math.abs(m.cut_free!.ground[c]! - a.ground![c]!), `${name}: the take's own ground beside the plan's, channel ${c}`).toBeLessThanOrEqual(m.cut_free!.near);
      expect(m.cut_free!.clear_px, `${name}: px of the ground cleared`).toBeGreaterThan(0);
      for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) if (c !== k) expect(m.tone!.rule[c]![k], `${name}: the weight of channel ${k} in channel ${c}`).toBe(0);
    }
    for (const [file, m] of Object.entries(index!.rows)) if (!ON_A_GROUND.map(fileOf).includes(file)) expect(m.cut_free, `${file}: cut free of no ground`).toBeUndefined();
    // A HOLE: px under half alpha that no walk from the picture's border reaches over px under half alpha.
    // (The long plates alone: a track's well is clear by design, the row's own `well`.)
    for (const name of SHORT_PLATES) {
      const file = fileOf(name);
      const img = decodePng(Buffer.from(made.files.get(file)!), file);
      const [w, h] = [img.width, img.height];
      const open = (i: number): boolean => img.data[i * 4 + 3]! < HALF;
      const seen = new Uint8Array(w * h);
      const walk: number[] = [];
      const push = (i: number): void => { if (!seen[i] && open(i)) { seen[i] = 1; walk.push(i); } };
      for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
      for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
      while (walk.length) {
        const i = walk.pop()!;
        const [x, y] = [i % w, Math.floor(i / w)];
        if (x > 0) push(i - 1);
        if (x < w - 1) push(i + 1);
        if (y > 0) push(i - w);
        if (y < h - 1) push(i + w);
      }
      let holes = 0;
      for (let i = 0; i < w * h; i++) if (open(i) && !seen[i]) holes++;
      expect(holes, `${name}: px of ${file} under half alpha that are shut in by the plate`).toBe(0);
    }
  });

  it('the kit builds with no fault, with them and without', () => {
    expect(made.faults).toEqual([]);
    expect(bare.faults).toEqual([]);
  });

  it('each is asked at its widest judged draw and no wider: every stretch between two cuts holds its draw on whole px, and at most a px more', () => {
    for (const name of PAINTED) {
      const a = asked!.redrawn![fileOf(name)]!;
      expect(a.scale, `${name}: a judged window draws it larger than it was cut`).toBeGreaterThan(1);
      expect(a.widest.window.length > 0 && a.widest.layout.length > 0, `${name}: the plan names the window and the layout of its widest draw`).toBe(true);
      for (const [lines, side] of [[a.x, 0], [a.y, 1]] as [Line[], number][]) {
        expect(lines[0], name).toEqual([0, 0]);
        for (let i = 1; i < lines.length; i += 1) {
          const [was, now] = [lines[i]![0] - lines[i - 1]![0], lines[i]![1] - lines[i - 1]![1]];
          expect(Number.isInteger(lines[i]![1]) && now >= 1, `${name}: a cut on a whole px`).toBe(true);
          // THE SHORT RUN of a long plate (KIT 165): the stretch between its two caps is the plan's few px and holds no
          // draw: the painter stretches a run along every box (src/ui/paint.ts). Its two caps hold theirs, as below.
          if (a.short !== undefined && side === 0 && i === 2) {
            expect(lines.length, `${name}: two caps and one run`).toBe(4);
            expect(Number.isInteger(a.short) && a.short >= 1, `${name}: a run of whole px`).toBe(true);
            expect(now, `${name}: its run is the short run`).toBe(a.short);
            expect(now, `${name}: a short run is shorter than its draw`).toBeLessThan(whole(was * a.scale));
            continue;
          }
          expect(now, `${name}: a stretch of ${was} px drawn at ${a.scale} holds its draw`).toBeGreaterThanOrEqual(whole(was * a.scale));
          expect(now, `${name}: a stretch of ${was} px drawn at ${a.scale} is no wider`).toBeLessThanOrEqual(whole(was * a.scale) + OVER_PX);
        }
        expect(lines[lines.length - 1]![0], name).toBe(a.from[side]);
        expect(lines[lines.length - 1]![1], name).toBe(a.size[side]);
      }
      // Its height is its draw to the px: the scale of the game is by the height of a plate, and of an icon's box.
      expect(a.size[1], `${name}: its height`).toBe(whole(a.from[1] * a.scale));
    }
  });

  it('each ships at the size the plan asks, the made file byte for byte, made of its take: and the index holds the plan as it stands', () => {
    expect(index, `${SRC}/${REDRAWN} (run ${SRC}/redrawn/make.py)`).not.toBeNull();
    expect(Object.keys(index!.rows).sort()).toEqual(Object.keys(asked!.redrawn!).sort());
    for (const name of PAINTED) {
      const file = fileOf(name);
      const [a, m] = [asked!.redrawn![file]!, index!.rows[file]!];
      for (const k of Object.keys(a) as (keyof Asked)[]) if (k !== 'rows') expect(m[k], `${name}: ${k} of the index is the plan's`).toEqual(a[k]);
      const ships = made.files.get(file);
      expect(ships, `${file} ships`).toBeDefined();
      expect(sizeOf(ships!, file), `${file} as it ships`).toEqual(a.size);
      expect(Buffer.from(ships!).equals(readFileSync(join(ROOT, SRC, m.file))), `${file} is the made file, byte for byte`).toBe(true);
      expect(sha(ships!), file).toBe(m.sha256);
      // Before, it shipped the record's file, byte for byte.
      const was = bare.files.get(file)!;
      expect(sizeOf(was, file), `${file} before`).toEqual(a.from);
      expect(Buffer.from(was).equals(readFileSync(join(ROOT, a.of))), `${file} was ${a.of}`).toBe(true);
      // More px than the record's cut had, each way.
      // (A long plate with a short run is higher, and each of its caps wider: its run is the plan's few px.)
      if (a.short === undefined) expect(a.size[0] > a.from[0] && a.size[1] > a.from[1], `${name}: ${a.size.join(' x ')} against ${a.from.join(' x ')}`).toBe(true);
      else {
        expect(a.size[1] > a.from[1], `${name}: ${a.size[1]} px high against ${a.from[1]}`).toBe(true);
        expect(a.x[1]![1] > a.x[1]![0] && a.size[0] - a.x[2]![1] > a.from[0] - a.x[2]![0], `${name}: each cap in more px than the record's`).toBe(true);
      }
    }
  });

  it('each is the same design by measure: one silhouette and one colouring with the record\'s, from a take of the record\'s proportions', () => {
    for (const name of PAINTED) {
      const m = index!.rows[fileOf(name)]!;
      expect(m.same.shape, `${name}: the px both draw, of the px either draws`).toBeGreaterThanOrEqual(SAME_SHAPE);
      expect(m.same.colour, `${name}: a channel's mean difference from the record's, of 255`).toBeLessThanOrEqual(SAME_COLOUR);
      expect(Math.abs(m.stretch - 1), `${name}: the take's proportions against the record's`).toBeLessThanOrEqual(STRETCH);
      // A plate's colours are set to the record's by one rule, and stand nearer the record's for it.
      if (PLATES.includes(name)) { expect(m.tone, name).toBeDefined(); expect(m.tone!.off_after, name).toBeLessThanOrEqual(m.tone!.off_before); }
      else expect(m.tone, `${name}: an icon is left as painted`).toBeUndefined();
    }
  });

  it('every row of them gives its size and its cuts in the made file\'s px, each cut where the plan lays it, says what the record\'s row held, and is a working picture', () => {
    for (const [name, row] of Object.entries(parts)) {
      const before = bare.register.parts[name]!;
      // A row whose picture is not painted again is the row it was, whole, and ships the file it shipped.
      if (ROWS_OF_THREE.includes(name)) continue; // (held by their own clause, below)
      if (!PAINTED.includes(name)) {
        // (but for the words of its rim: the build without the five holds no rims, a rim being made of the track as shipped;
        // and but for the shape of today, which a row with a rim ships no more: `asRimmed`)
        expect(withoutRim(row), `${name} is not painted again`).toEqual(asRimmed(before, row));
        expect(Buffer.from(made.files.get(row.file)!).equals(Buffer.from(bare.files.get(row.file)!)), `${name}: ${row.file} ships as before`).toBe(true);
        continue;
      }
      const a = asked!.redrawn![row.file]!;
      // But for its px, its take and its status, the row it was: its kind, a number in pt, who asks it, when it is held.
      const MOVED = ['size', 'frame', 'redrawn', 'status', 'take', 'from', ...(TRIM_PX as string[])];
      const rest = (r: Part): Record<string, unknown> => Object.fromEntries(Object.entries(r).filter(([k]) => !MOVED.includes(k)));
      expect(rest(withoutRim(row) as Part), `${name}: but for its px, its take and its status (and its rim's words: see above), the row it was`).toEqual(rest(asRimmed(before, row) as Part));
      expect(row.trimmed, `${name} is no trimmed picture`).toBeUndefined();
      for (const k of TRIM_PX as string[]) {
        const was = (before as unknown as Record<string, unknown>)[k];
        expect(row.redrawn?.before[k], `${name}: ${k} as it was`).toEqual(was);
        expect((row as unknown as Record<string, unknown>)[k] === undefined, `${name}: ${k} is given where it was`).toBe(was === undefined);
      }
      const [w, h] = a.size;
      expect(row.size, name).toEqual(a.size);
      expect(row.frame, name).toEqual({ x: 0, y: 0, w, h });
      expect(row.redrawn?.from, name).toEqual(a.from);
      expect(row.redrawn?.of, name).toBe(a.of);
      expect(row.redrawn?.of_sha256, name).toBe(a.of_sha256);
      expect(row.redrawn?.scale, name).toBe(a.scale);
      expect(row.redrawn?.widest, name).toEqual(a.widest);
      // It is traced to its take, the tool's file, in the row and in the register's originals; the record's word
      // of how far it is judged stands as what it was, and the row's own says a working picture.
      expect(row.take, name).toBe(a.take);
      expect(row.from, name).toBe(`${SRC}/${a.take}`);
      expect(made.register.originals[row.from!], name).toBe(a.take_sha256);
      // The row `npm run marks` reads names what it is made of: the take; and the record's picture too where its
      // colours were set to the record's (a plate's: the rule is read on the record's pixels). The record's file
      // stays an original of the pack either way.
      const frame = pack.frames[`${name}/whole`]!;
      expect(frame.from, `${name}: the pack's frame`).toEqual(index!.rows[row.file]!.tone ? [row.from, a.of] : [row.from]);
      expect([frame.w, frame.h], name).toEqual(a.size);
      expect(pack.originals[row.from!], name).toBe(a.take_sha256);
      expect(pack.originals[a.of], name).toBe(a.of_sha256);
      expect(before.from, name).toBe(a.of);
      expect(row.redrawn?.before.status, name).toBe(before.status);
      expect(row.redrawn?.before.status, name).toBe(kit[name]!.status);
      expect(row.status, name).toBe(REDRAWN_STATUS);
      expect(row.redrawn?.says ?? '', name).toContain('NOT APPROVED');
      expect(row.redrawn?.says ?? '', name).toContain('generated by a machine');
      const at = (lines: Line[], v: number): number => lines.find(([was]) => was === v)![1];
      if (before.caps) {
        const c = before.caps;
        expect(row.caps, `${name}: its caps`).toEqual([at(a.x, c[0]), w - at(a.x, a.from[0] - c[1])]);
        for (const v of row.caps!) expect(Number.isInteger(v) && v >= 1, `${name}: a cap of a whole px`).toBe(true);
        expect(row.caps![0]! + row.caps![1]!, `${name}: a run is left between its caps`).toBeLessThan(w);
        if (typeof before.run === 'number') expect(row.run, `${name}: its run`).toBe(w - row.caps![0]! - row.caps![1]!);
      }
    }
  });

  it('a track of them ships the mask of its well read on the made picture, of the made picture\'s size, and its row gives that mask\'s bounds', () => {
    for (const name of PAINTED) {
      const row = parts[name]!;
      const m = index!.rows[row.file]!;
      expect(m.mask !== undefined, `${name}: a mask where the record's row has a well, and nowhere else`).toBe(Array.isArray(kit[name]!.well));
      expect(TRACKS.includes(name), name).toBe(m.mask !== undefined);
      if (!m.mask) { expect(row.well_mask, name).toBeUndefined(); continue; }
      // Since the painter's swap a track with a rim ships its shape no more (ui_kit.mjs, MASK_BESIDE_RIM): the shape
      // is still made, the rim's grown shape being made of it, and is held here as the build lays it when told to
      // lay it beside the rim. The shipped row then says none.
      const shaped = beside.register.parts[name]!;
      expect(row.well_mask, `${name}: the shape of a track with a rim ships no more`).toBe(rimmed(row) ? undefined : shaped.well_mask);
      expect(made.files.has(shaped.well_mask!), `${name}: ${shaped.well_mask} ships only where the row names it`).toBe(row.well_mask !== undefined);
      const ships = beside.files.get(shaped.well_mask!);
      expect(ships, `${name}: ${shaped.well_mask} is made`).toBeDefined();
      expect(Buffer.from(ships!).equals(readFileSync(join(ROOT, SRC, m.mask.file))), `${name}: its mask is the made file, byte for byte`).toBe(true);
      expect(sha(ships!), name).toBe(m.mask.sha256);
      expect(sizeOf(ships!, shaped.well_mask!), `${name}: the mask's size is the picture's`).toEqual(row.size);
      expect(m.mask.size, name).toEqual(row.size);
      expect(row.well, name).toEqual(m.mask.well);
      expect(row.well!.every((v) => Number.isInteger(v) && v >= 1), `${name}: a rim all round its well`).toBe(true);
      expect(row.well![0]! + row.well![2]! < row.size[0] && row.well![1]! + row.well![3]! < row.size[1], `${name}: its well inside its picture`).toBe(true);
      // The record's well stands as what it was; the made well is no nearer the edge than the record's, at the made scale's floor.
      const was = row.redrawn!.before.well as number[];
      expect(was, name).toEqual(kit[name]!.well);
      for (let i = 0; i < was.length; i += 1) expect(row.well![i]!, `${name}: side ${i} of its well, in more px than the record's`).toBeGreaterThanOrEqual(was[i]!);
    }
  });

  // THIS TEST'S TIME: a limit of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT). The script's check makes the
  // pixels and encodes nothing (as trim/make.py's).
  const REDRAWN_CHECK_MS = READS_MS;
  const pillow = spawnSync('python3', ['-c', 'import PIL, numpy'], { encoding: 'utf8' }).status === 0;
  it.skipIf(!pillow)('the kit\'s own script finds every made picture and mask whole, pixel for pixel, where python3 with Pillow answers', () => {
    const ran = spawnSync('python3', [join(ROOT, SRC, 'redrawn/make.py'), '--check'], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
    expect(ran.status, `${ran.stdout}${ran.stderr}`).toBe(0);
    expect(ran.stdout).toContain('whole');
  }, REDRAWN_CHECK_MS);
});

// THE THREE MADE AGAIN LARGER BY CODE (KIT 136; the lead's mail kt44 of Dec 10, 2026, 11:09 AM MT: "take the next
// open row of the kit ... among them the light icons of the spent tools under O1401"; the look sample's keeper's
// expected fail tests/lands/look/level-up-spent-tool-icons.test.ts on his c0fb9455, "drawn larger than cut on both
// phones"). The hand's three tools, Reroll, Hold and Banish: flat line icons of one ink, 69 x 65, 61 x 75 and
// 72 x 72 px as the record cuts them, which the judged windows draw at up to 1.29, 1.04 and 1.08 times that
// (MEASURED by `node pipeline/art/ui_kit.trim.mjs --where`, the game's composer, at the page's own Text size).
// Each file is laid by two rows: the icon, and its light copy on a spent tool (`copy_of`, the same file in the
// row's ink). NOTHING IS GENERATED: a flat shape of one ink holds its edge in the soft px along it, so the made
// picture is the record's own, enlarged by code to the plan's size with its edge brought back to the record's
// sharpness (assets-src/ui-kit/redrawn/make.py, its head, BY CODE). The plan is the same plan as the five's.
const THREE = ['icon.banish', 'icon.hold', 'icon.reroll'];
/** The light copy of an icon: the same file, laid in the row's ink (pipeline/art/ui_kit.mjs, `copy_of`). */
const LIGHT = '.light';
/** The rows that lay a file of the three: the icon and its light copy. */
const ROWS_OF_THREE = THREE.flatMap((n) => [n, `${n}${LIGHT}`]);
/**
 * "The same design" of a picture made by code of the record's own (the test's own floors, no number of the game):
 * laid on the record's at the record's size, at least this share of the px either draws is drawn by both, and a
 * channel stands this near the record's where both are whole, of 255. MEASURED at the hand-in (the index, `same`).
 */
const CODE_SHAPE = 0.97;
const CODE_COLOUR = 4;
/**
 * AS SHARP AS THE RECORD'S: the soft px of a shape (neither clear nor whole) lie along its edge. A shape enlarged
 * by a scale and left soft holds the square of that scale as many; one whose edge is as sharp, px for px, as the
 * record's holds about the scale as many (its edge is that much longer and no wider). The made picture's soft px
 * are at most this share over the record's times the scale. The test's own bound, no number of the game.
 */
const SOFT_OVER = 0.15;
type Code = Omit<Made, 'take' | 'take_sha256'> & { take?: string; by_code?: string; soft?: { record: number; made: number } };

describe('the three tools of the hand a judged window draws larger than they were cut, made again larger by code', { timeout: READS_MS }, () => {
  const planOf = (name: string): Code | undefined => (asked?.redrawn as Record<string, Code> | undefined)?.[fileOf(name)];
  const madeOf = (name: string): Code | undefined => (index?.rows as Record<string, Code> | undefined)?.[fileOf(name)];

  it('have a plan, written from the measure, of the record\'s own picture and of no take', () => {
    expect(ENLARGE, 'pipeline/art/ui_kit.trim.mjs names the three').toEqual(THREE);
    for (const name of THREE) {
      const a = planOf(name);
      expect(a, `${name}: ${SRC}/${ASKED} holds no plan of it (run pipeline/art/ui_kit.trim.mjs)`).toBeDefined();
      expect(a!.take, `${name}: no take, nothing generated`).toBeUndefined();
      expect(typeof a!.by_code === 'string' && a!.by_code.length > 0, `${name}: the plan says it is made by code`).toBe(true);
      expect(Object.keys(a!.rows).sort(), `${name}: the icon and its light copy lay the one file`).toEqual([name, `${name}${LIGHT}`]);
      expect(a!.of, name).toBe(`${SRC}/${kit[name]!.original}`);
      expect(a!.of_sha256, name).toBe(kit[name]!.sha256);
      expect(sha(readFileSync(join(ROOT, a!.of))), `${name}: ${a!.of}`).toBe(a!.of_sha256);
      expect(a!.from, name).toEqual(kit[name]!.size);
      expect(asked!.rows[fileOf(name)], `${name} is no row of the trims`).toBeUndefined();
      expect(asked!.recut[name], `${name} is not cut again`).toBeUndefined();
      expect((REDRAW as Record<string, string>)[name], `${name} is not painted again from a take`).toBeUndefined();
      // At its widest judged draw and no wider: its height its draw to the px, its width the record's proportions.
      expect(a!.scale, `${name}: a judged window draws it larger than it was cut`).toBeGreaterThan(1);
      expect(a!.widest.window.length > 0 && a!.widest.layout.length > 0, name).toBe(true);
      expect(a!.size[1], `${name}: its height`).toBe(whole(a!.from[1] * a!.scale));
      expect(a!.size[0], `${name}: its width holds its draw`).toBeGreaterThanOrEqual(whole(a!.from[0] * a!.scale - 1 + HAIR));
      expect(a!.size[0], `${name}: its width is no wider`).toBeLessThanOrEqual(whole(a!.from[0] * a!.scale) + OVER_PX);
      expect(a!.x, name).toEqual([[0, 0], [a!.from[0], a!.size[0]]]);
      expect(a!.y, name).toEqual([[0, 0], [a!.from[1], a!.size[1]]]);
    }
  });

  it('each ships at the size the plan asks, the made file byte for byte, where the record\'s file shipped before', () => {
    for (const name of THREE) {
      const file = fileOf(name);
      const [a, m] = [planOf(name), madeOf(name)];
      expect(a !== undefined && m !== undefined, `${name}: a plan and a made picture (run pipeline/art/ui_kit.trim.mjs and ${SRC}/redrawn/make.py)`).toBe(true);
      for (const k of Object.keys(a!) as (keyof Code)[]) if (k !== 'rows') expect(m![k], `${name}: ${k} of the index is the plan's`).toEqual(a![k]);
      const ships = made.files.get(file);
      expect(ships, `${file} ships`).toBeDefined();
      expect(sizeOf(ships!, file), `${file} as it ships`).toEqual(a!.size);
      expect(Buffer.from(ships!).equals(readFileSync(join(ROOT, SRC, m!.file))), `${file} is the made file, byte for byte`).toBe(true);
      expect(sha(ships!), file).toBe(m!.sha256);
      const was = bare.files.get(file)!;
      expect(sizeOf(was, file), `${file} before`).toEqual(a!.from);
      expect(Buffer.from(was).equals(readFileSync(join(ROOT, a!.of))), `${file} was ${a!.of}`).toBe(true);
      expect(a!.size[0] > a!.from[0] && a!.size[1] > a!.from[1], `${name}: ${a!.size.join(' x ')} against ${a!.from.join(' x ')}`).toBe(true);
    }
  });

  it('each is the record\'s own design by measure, canvas on canvas, and as sharp at its size as the record\'s at its own', () => {
    for (const name of THREE) {
      const [a, m] = [planOf(name), madeOf(name)];
      expect(m, `${name}: a made picture`).toBeDefined();
      expect(m!.same.shape, `${name}: the px both draw, of the px either draws`).toBeGreaterThanOrEqual(CODE_SHAPE);
      expect(m!.same.colour, `${name}: a channel's mean difference from the record's, of 255`).toBeLessThanOrEqual(CODE_COLOUR);
      expect(m!.stretch, `${name}: the record's whole canvas on the made picture's, nothing cut away`).toBe(1);
      expect(m!.box, name).toEqual([0, 0, a!.from[0], a!.from[1]]);
      expect(m!.tone, `${name}: its colours are the record's own`).toBeUndefined();
      expect(m!.mask, name).toBeUndefined();
      const by = a!.size[1] / a!.from[1];
      expect(m!.soft!.record, `${name}: the record's shape has a soft edge`).toBeGreaterThan(0);
      expect(m!.soft!.made, `${name}: ${m!.soft!.made} soft px, the record's ${m!.soft!.record} at ${by} times`).toBeLessThanOrEqual(m!.soft!.record * by * (1 + SOFT_OVER));
    }
  });

  it('every row of them gives its size in the made file\'s px, is traced to the record\'s file alone, keeps its ink, and is a working picture', () => {
    for (const name of ROWS_OF_THREE) {
      const [row, before] = [parts[name]!, bare.register.parts[name]!];
      const icon = name.endsWith(LIGHT) ? name.slice(0, -LIGHT.length) : name;
      const a = planOf(icon);
      expect(a, `${name}: a plan of its file`).toBeDefined();
      const MOVED = ['size', 'frame', 'redrawn', 'status'];
      const rest = (r: Part): Record<string, unknown> => Object.fromEntries(Object.entries(r).filter(([k]) => !MOVED.includes(k)));
      expect(rest(row), `${name}: but for its px and its status, the row it was`).toEqual(rest(before));
      const [w, h] = a!.size;
      expect(row.size, name).toEqual(a!.size);
      expect(row.frame, name).toEqual({ x: 0, y: 0, w, h });
      expect(row.trimmed, `${name} is no trimmed picture`).toBeUndefined();
      expect(row.redrawn?.from, name).toEqual(a!.from);
      expect(row.redrawn?.of, name).toBe(a!.of);
      expect(row.redrawn?.of_sha256, name).toBe(a!.of_sha256);
      expect(row.redrawn?.scale, name).toBe(a!.scale);
      expect(row.redrawn?.widest, name).toEqual(a!.widest);
      // No take: the one original of the made picture is the record's file, in the row, the register and the pack.
      expect(row.take, `${name}: no take`).toBeUndefined();
      expect(row.from, name).toBe(a!.of);
      expect(made.register.originals[a!.of], name).toBe(a!.of_sha256);
      // (A light copy lays its icon's file and has no frame of its own in the pack.)
      expect(pack.frames[`${name}/whole`] === undefined, `${name}: a frame of its own in the pack`).toBe(name !== icon);
      const frame = pack.frames[`${icon}/whole`]!;
      expect(frame.from, `${name}: the pack's frame`).toEqual([a!.of]);
      expect([frame.w, frame.h], name).toEqual(a!.size);
      expect(pack.originals[a!.of], name).toBe(a!.of_sha256);
      expect(row.redrawn?.before.status, name).toBe(before.status);
      expect(row.status, name).toBe(REDRAWN_STATUS);
      expect(row.redrawn?.says ?? '', name).toContain('NOT APPROVED');
      expect(row.redrawn?.says ?? '', name).toContain('by code');
      expect(row.redrawn?.says ?? '', `${name}: nothing generated`).not.toContain('generated by a machine');
    }
  });
});
