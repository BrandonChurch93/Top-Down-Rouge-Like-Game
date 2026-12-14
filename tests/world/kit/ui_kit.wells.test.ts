// KIT 6 rev 4: the shape of a bar track's well as a picture (`well_mask`), the knob taken for the painter
// (`knob.round`), and a row by code that the record calls a proposal.
//
// The masks are made by assets-src/ui-kit/wells/make.py with the record's own measure; this file holds what the
// register and the shipped files say of them, read from the files themselves. No number of a well is typed here.
//
// SINCE THE PAINTER'S SWAP TO THE RIMS (row O1446; ui_kit.mjs, MASK_BESIDE_RIM) a track with a rim ships its shape no
// more: the painter draws it by `rim` and `well_under`. The shapes are still made, each rim's grown shape being made
// of one, and this file holds them AS MADE: the kit built as it shipped until the swap, the shape laid beside the
// rim (`maskBeside`). What ships now is held by tests/world/kit/ui_kit.rims.test.ts, and by the last test here.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { BUILT, BUILT_AS, BUILT_LIST, MASK_BESIDE_RIM, NARROW, REDRAWN, ROOT, SRC, WELLS, WELL_FILE, asksOf, build, rimmed } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). tests/world/kit/ui_kit.test.ts holds that every
 * suite of the kit's tests names it. */
const READS_MS = 60_000;

type KitRow = { kind?: string; caps?: [number, number]; well?: number[]; original?: string; sha256?: string; turned?: boolean; size?: [number, number]; proposal?: string; status?: string };
type Part = { file: string; size: [number, number]; kind: string; caps?: [number, number]; turned?: boolean; well?: number[]; well_record?: number[]; well_mask?: string; from: string; asked_by?: string[]; built_into?: string[] };
type Well = { file: string; sha256: string; size: [number, number]; of: string; of_sha256: string; record_well: number[]; well: number[]; turned?: boolean; dropped_px: number; closed_px: number; cut_px: number };

const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');
const made = build(ROOT, { maskBeside: true });
const register = made.register as { parts: Record<string, Part>; by_code: Record<string, Record<string, unknown>>; lacking: { name: string }[] };
const parts = register.parts;
const byCode = register.by_code;
const files = made.files as Map<string, Uint8Array>;
/** The kit before any trim (KIT 32): the file a row that says `trimmed` is made of, and the numbers it had
 * (tests/world/kit/ui_kit.trim.test.ts holds the made file and its row to them). */
const untrimmed = build(ROOT, { trim: {}, redrawn: {} }).files as Map<string, Uint8Array>;
type Trimmed = { trimmed?: { before: { caps?: [number, number] } } };
/** A TRACK PAINTED AGAIN LARGER (KIT 34): its row says `redrawn`, with the record's picture (`of`) and what the
 * record's row held (`before`); the index of the pictures painted again (assets-src/ui-kit/redrawn/redrawn.json,
 * by the file a picture ships as) holds its take and the mask read on the made picture by the same measure
 * (tests/world/kit/ui_kit.redrawn.test.ts holds the picture itself). */
type Redrawn = { redrawn?: { of: string; of_sha256: string; before: { well?: number[] } } };
type Again = { take: string; take_sha256: string; mask?: { file: string; sha256: string; size: [number, number]; well: number[]; measure: unknown } };
const again = (JSON.parse(readFileSync(join(ROOT, SRC, REDRAWN), 'utf8')) as { rows: Record<string, Again> }).rows;
const asCut = (row: Part): Uint8Array => ((row as Trimmed).trimmed === undefined && (row as Redrawn).redrawn === undefined ? files : untrimmed).get(row.file)!;
const kit = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')).rows as Record<string, KitRow>;
const index = JSON.parse(readFileSync(join(ROOT, SRC, WELLS), 'utf8')) as { measure: { file: string; blob: string; lines: [number, number]; sha256: string; method: string; lift: number }; rows: Record<string, Well> };
/** The mask of a track baked narrower (KIT 27), cut with it: the row of the narrowed pictures' index; none where the track is not narrowed. */
const narrowRows = JSON.parse(readFileSync(join(ROOT, SRC, NARROW), 'utf8')).rows as Record<string, { masks?: Record<string, { file: string; sha256: string; of: string; of_sha256: string }> }>;
const cutMask = (name: string) => narrowRows[(kit[name] as { original?: string }).original ?? '']?.masks?.[name];
const pack = JSON.parse(Buffer.from(files.get('pack.json')!).toString('utf8')) as { sheets: { file: string; sha256: string }[]; frames: Record<string, { sheet: number; w?: number; h?: number; from?: string[] }>; originals: Record<string, string> };

/** The tracks: the rows of the record that have two ends, a run and a well, and a picture. Read from kit.json, not from the index. */
const tracks = Object.entries(kit).filter(([, r]) => r.kind === 'plate' && Array.isArray(r.caps) && Array.isArray(r.well) && typeof r.original === 'string').map(([name]) => name).sort();
/** The tracks a short outermost row is cut from (make.py's SHORT_ROW; KIT 21 the XP track's last row, KIT 22 the boss track's first): of no other is a row cut. */
const CUT = ['bar.xp.track', 'bar.boss.track'];
/** The three tiles that say the shape of their well too (KIT 154, the lead's ruling of Dec 10, 2026, 10:57 PM MT;
 * make.py's TILES). A tile is a piece, not a track: tests/world/kit/ui_kit.tile_wells.test.ts holds its shape. */
const TILES = ['well.art', 'well.art.chosen', 'well.art.locked'];

/** The mask of a track, decoded: where it is whole, and its bounds as px in from the left, the top, the right and the bottom of the file. */
function maskOf(name: string) {
  const img = decodePng(Buffer.from(files.get(WELL_FILE(name))!), WELL_FILE(name));
  const { width, height, data } = img;
  const whole = (x: number, y: number) => data[(y * width + x) * 4 + 3] === 255;
  let x0 = width, y0 = height, x1 = -1, y1 = -1, count = 0;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (whole(x, y)) { count++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { width, height, data, whole, count, inset: [x0, y0, width - 1 - x1, height - 1 - y1] };
}

/**
 * A row's well, said of the file as it lies. The record reads a `turned` picture lying down, the file's top at
 * its left (research/round7/compose/compose.py, `image`: "an upright strip (the scroll bar) is read lying down:
 * its top is its left end"): so the well's left is the file's top, its top the file's right, its right the
 * file's bottom and its bottom the file's left.
 */
const onFile = (well: number[], turned: boolean) => (turned ? [well[3], well[0], well[1], well[2]] : well);

/**
 * A mask as the measure reads its picture: lying down (a `turned` picture's top is its left end; Pillow's
 * ROTATE_90, as assets-src/ui-kit/wells/make.py turns it: the lying row r is the file's column width - 1 - r).
 */
function lyingOf(name: string): { rows: boolean[][] } {
  const m = maskOf(name);
  const turned = parts[name]!.turned === true;
  const along = turned ? m.height : m.width, across = turned ? m.width : m.height;
  const rows: boolean[][] = [];
  for (let r = 0; r < across; r++) {
    const row: boolean[] = [];
    for (let i = 0; i < along; i++) row.push(turned ? m.whole(m.width - 1 - r, i) : m.whole(i, r));
    rows.push(row);
  }
  return { rows };
}

/** The holes one row deep of a lying mask: [row, first px, last px] of each run of px that are not of the well, between two that are, with the well all along it on the row next toward the middle. */
function holesOneDeep(m: { rows: boolean[][] }): [number, number, number][] {
  const out: [number, number, number][] = [];
  const mid = Math.floor(m.rows.length / 2);
  for (let r = 0; r < m.rows.length; r++) {
    if (r === mid) continue;
    const row = m.rows[r]!, inner = m.rows[r < mid ? r + 1 : r - 1]!;
    let last = -1;
    for (let x = 0; x < row.length; x++) {
      if (!row[x]) continue;
      if (last >= 0 && x > last + 1) {
        let lined = true;
        for (let k = last + 1; k < x; k++) if (!inner[k]) { lined = false; break; }
        if (lined) out.push([r, last + 1, x - 1]);
      }
      last = x;
    }
  }
  return out;
}

/**
 * How far the outermost rows of a lying mask stand in from the row next toward the middle, at each end, in px:
 * `first` of the topmost row of the well, `last` of the bottommost.
 */
function stepsOf(m: { rows: boolean[][] }): { first: { left: number; right: number }; last: { left: number; right: number }; top: number; bottom: number } {
  let top = 0, bottom = m.rows.length - 1;
  while (!m.rows[top]!.some(Boolean)) top++;
  while (!m.rows[bottom]!.some(Boolean)) bottom--;
  const step = (outer: boolean[], inner: boolean[]) => ({ left: outer.indexOf(true) - inner.indexOf(true), right: inner.lastIndexOf(true) - outer.lastIndexOf(true) });
  return { first: step(m.rows[top]!, m.rows[top + 1]!), last: step(m.rows[bottom]!, m.rows[bottom - 1]!), top, bottom };
}

describe('the wells of the bar tracks as pictures (KIT 6 rev 4)', { timeout: READS_MS }, () => {
  it('makes a mask for every track of the record that has two ends, a run and a well, for the three tiles the index marks as tiles, and for nothing else', () => {
    expect(tracks.length).toBeGreaterThan(0);
    const marked = Object.keys(index.rows).filter((name) => (index.rows[name] as { tile?: boolean }).tile === true).sort();
    expect(marked).toEqual(TILES);
    for (const name of TILES) expect(tracks, name).not.toContain(name);
    expect(Object.keys(index.rows).filter((name) => !TILES.includes(name)).sort()).toEqual(tracks);
    // The three the screens' painter asked by name are among them.
    for (const name of ['bar.xp.track', 'bar.health.track', 'bar.boss.track']) expect(tracks, name).toContain(name);
  });

  it('names the mask on the track\'s row, ships it beside the track, and holds it to the index and to the track\'s own picture', () => {
    for (const name of tracks) {
      const row = parts[name]!;
      const w = index.rows[name]!;
      expect(row, name).toBeDefined();
      expect(row.well_mask, name).toBe(WELL_FILE(name));
      expect(row.well_mask, name).toBe(`kit/${name}.well.png`);
      const bytes = files.get(row.well_mask!)!;
      expect(bytes, name).toBeDefined();
      // A track painted again larger (KIT 34) lays the mask read on the made picture, by the record's measure as
      // every other: the file of the index of the pictures painted again. Its row is traced to the take, and
      // names the record's picture, the one the record's mask was read on.
      const larger = again[row.file];
      expect(larger !== undefined, `${name}: its row says redrawn where the index holds it, and nowhere else`).toBe((row as Redrawn).redrawn !== undefined);
      if (larger) {
        expect(larger.mask, name).toBeDefined();
        expect(sha(bytes), name).toBe(larger.mask!.sha256);
        expect(Buffer.from(bytes).equals(readFileSync(join(ROOT, SRC, larger.mask!.file))), name).toBe(true);
        expect(larger.mask!.measure, `${name}: read by the one measure`).toEqual(index.measure);
        expect(row.from, name).toBe(`${SRC}/${larger.take}`);
        expect((row as Redrawn).redrawn!.of, name).toBe(`${SRC}/${w.of}`);
        expect((row as Redrawn).redrawn!.of_sha256, name).toBe(w.of_sha256);
        expect(w.of_sha256, name).toBe(kit[name]!.sha256);
        continue;
      }
      // A track baked narrower (KIT 27) lays its mask cut by the same px: the file of the narrowed pictures' index,
      // made of this one (tests/world/kit/ui_kit.side.test.ts holds the cut).
      const cut = cutMask(name);
      expect(sha(bytes), name).toBe(cut ? cut.sha256 : w.sha256);
      expect(Buffer.from(bytes).equals(readFileSync(join(ROOT, SRC, cut ? cut.file : w.file))), name).toBe(true);
      if (cut) { expect(cut.of, name).toBe(w.file); expect(cut.of_sha256, name).toBe(w.sha256); }
      // Read on the picture the row ships: the same file, by its sha256.
      expect(`${SRC}/${w.of}`, name).toBe(row.from);
      expect(w.of_sha256, name).toBe(kit[name]!.sha256);
      expect(w.of_sha256, name).toBe(sha(readFileSync(join(ROOT, row.from))));
    }
    // A row with no mask says nothing of one: no row but a track and the three tiles.
    for (const [name, row] of Object.entries(parts)) if (!tracks.includes(name) && !TILES.includes(name)) expect(row.well_mask, name).toBeUndefined();
  });

  it('gives the mask the track picture\'s own size, white and whole where the well is and clear everywhere else', () => {
    for (const name of tracks) {
      const row = parts[name]!;
      const m = maskOf(name);
      expect([m.width, m.height], name).toEqual(row.size);
      let odd = 0;
      for (let i = 0; i < m.data.length; i += 4) {
        const a = m.data[i + 3];
        if (a !== 0 && a !== 255) odd++;
        if (m.data[i] !== 255 || m.data[i + 1] !== 255 || m.data[i + 2] !== 255) odd++;
      }
      expect(odd, name).toBe(0);
      expect(m.count, name).toBeGreaterThan(0);
      // A rim stands all round it: no pixel of the well on an edge of the picture.
      for (const v of m.inset) expect(v, name).toBeGreaterThan(0);
    }
  });

  it('gives the row the mask\'s own bounds as `well`; where they are not the record\'s, the record\'s stay beside them and the mask lies inside them', () => {
    let moved = 0;
    for (const name of tracks) {
      const row = parts[name]!;
      const m = maskOf(name);
      expect(m.inset, name).toEqual(onFile(row.well!, row.turned === true));
      // A track painted again larger (KIT 34): its well is its own mask's, in the made picture's px; the record's
      // stands on its row as what it was, and the record's mask stays in the index as it was read.
      const larger = again[row.file];
      if (larger) {
        expect(row.well, name).toEqual(larger.mask!.well);
        expect((row as Redrawn).redrawn!.before.well, name).toEqual(kit[name]!.well);
        expect(index.rows[name]!.record_well, name).toEqual(kit[name]!.well);
        expect(row.well_record, name).toBeUndefined();
        continue;
      }
      expect(row.well, name).toEqual(index.rows[name]!.well);
      expect(index.rows[name]!.record_well, name).toEqual(kit[name]!.well);
      if (row.well_record === undefined) { expect(row.well, name).toEqual(kit[name]!.well); expect(index.rows[name]!.dropped_px, name).toBe(0); expect(index.rows[name]!.cut_px, name).toBe(0); continue; }
      moved++;
      expect(row.well_record, name).toEqual(kit[name]!.well);
      expect(row.well, name).not.toEqual(row.well_record);
      for (let i = 0; i < 4; i++) expect(row.well![i]!, `${name} side ${i}`).toBeGreaterThanOrEqual(row.well_record[i]!);
      // The bounds move where px of the measure's well were left out: islands dropped, or a short outermost row cut (KIT 21, KIT 22).
      expect(index.rows[name]!.dropped_px + index.rows[name]!.cut_px, name).toBeGreaterThan(0);
    }
    // The finding of the screens' painter (G3, Dec 3, 2026, 11:14 AM MT): the record's well of bar.xp.track
    // reaches left over the stud of its tip. That one is moved; where the floor begins at the middle row is
    // read from the mask here, and the well's left bound lies no more than the run of the point before it.
    expect(parts['bar.xp.track']!.well_record, 'bar.xp.track').toBeDefined();
    expect(moved).toBeGreaterThan(0);
    const xp = maskOf('bar.xp.track');
    const mid = Math.floor(xp.height / 2);
    let first = 0;
    while (!xp.whole(first, mid)) first++;
    expect(first - parts['bar.xp.track']!.well![0]!).toBeGreaterThanOrEqual(0);
    expect(first - parts['bar.xp.track']!.well![0]!).toBeLessThan(first - parts['bar.xp.track']!.well_record![0]!);
  });

  it('keeps the well in one piece, reached from the middle of the picture: no island lies on the rim', () => {
    for (const name of tracks) {
      const m = maskOf(name);
      const seen = new Uint8Array(m.width * m.height);
      const sx = Math.floor(m.width / 2), sy = Math.floor(m.height / 2);
      expect(m.whole(sx, sy), name).toBe(true);
      const stack = [sy * m.width + sx];
      seen[stack[0]!] = 1;
      let reached = 0;
      while (stack.length) {
        const at = stack.pop()!;
        reached++;
        const x = at % m.width, y = (at - x) / m.width;
        for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]] as const) {
          if (nx < 0 || ny < 0 || nx >= m.width || ny >= m.height) continue;
          const n = ny * m.width + nx;
          if (seen[n] || !m.whole(nx, ny)) continue;
          seen[n] = 1;
          stack.push(n);
        }
      }
      expect(reached, name).toBe(m.count);
    }
  });

  // KIT 11 (the lead's order of Dec 3, 2026, 2:51 PM MT; the third screens agent's measure of 2:45 PM MT: the
  // topmost row of bar.xp.track's mask was open in two runs, and a fill showed the track through the hole).
  it('leaves no hole one row deep in a mask: none between two px of the well on a row where the well runs all along it on the row next toward the middle', () => {
    for (const name of tracks) expect(holesOneDeep(lyingOf(name)), name).toEqual([]);
    // Red control: one px of the well taken out of an outermost row, between two that stay, is found.
    const xp = lyingOf('bar.xp.track');
    let top = 0;
    while (!xp.rows[top]!.some(Boolean)) top++;
    const first = xp.rows[top]!.indexOf(true);
    expect(xp.rows[top]![first + 1], 'the px after the row\'s first').toBe(true);
    expect(xp.rows[top]![first + 2], 'and the one after it').toBe(true);
    xp.rows[top]![first + 1] = false;
    expect(holesOneDeep(xp)).toEqual([[top, first + 1, first + 1]]);
    // The index says how many px were closed in each; the two the third screens agent saw a nick in had some.
    for (const name of tracks) expect(index.rows[name]!.closed_px, name).toBeGreaterThanOrEqual(0);
    expect(index.rows['bar.xp.track']!.closed_px).toBeGreaterThan(0);
    expect(index.rows['bar.groove.track']!.closed_px).toBeGreaterThan(0);
  });

  // KIT 21 (the lead's yes of Dec 4, 2026, 4:46 AM MT, row O1019 of the list of what is owed: "the short last row
  // cut from the mask by code, red first"; the finding of KIT 20's sheet: at a whole bar the fill's last row ended
  // short of the row over it at both ends, a step in the fill's lower edge).
  it('cuts the short last row of the XP track\'s well: the mask\'s last row steps in from the row before it, at each end, no farther than its first row steps in from the row after it', () => {
    const xp = lyingOf('bar.xp.track');
    const steps = stepsOf(xp);
    expect(steps.last.left, 'the last row, at its left end').toBeLessThanOrEqual(steps.first.left);
    expect(steps.last.right, 'the last row, at its right end').toBeLessThanOrEqual(steps.first.right);
    // The index says how many px were cut, and of no other track is a row cut (what was not proposed stays as drawn).
    expect(index.rows['bar.xp.track']!.cut_px).toBeGreaterThan(0);
    for (const name of tracks) if (!CUT.includes(name)) expect(index.rows[name]!.cut_px, name).toBe(0);
    // The row that is left is the measure's: the mask ends one row higher, and the row's `well` says so beside the record's.
    expect(parts['bar.xp.track']!.well![3]!).toBeGreaterThan(parts['bar.xp.track']!.well_record![3]!);
    // Red control: the last row made shorter at both ends by one px more than the first row's steps is found.
    const row = xp.rows[steps.bottom]!;
    const from = row.indexOf(true), to = row.lastIndexOf(true);
    for (let x = from; x <= from + steps.first.left; x++) row[x] = false;
    for (let x = to; x >= to - steps.first.right; x--) row[x] = false;
    const worse = stepsOf(xp);
    expect(worse.last.left).toBeGreaterThan(worse.first.left);
    expect(worse.last.right).toBeGreaterThan(worse.first.right);
  });

  // KIT 22 (the lead's ruling of Dec 4, 2026, 5:33 AM MT: "the first row of 4 px in bar.boss.track's mask (row 15,
  // x 66 to 69) is cut by the same SHORT_ROW rule, red first; bar.health.track stays as drawn (6 and 7 px is a
  // row, not a stub)").
  it('cuts the stub that is the first row of the boss track\'s well: the mask\'s first row steps in from the row after it, both ends together, no farther than its last row steps in from the row before it; the health track\'s first row stays as drawn', () => {
    const boss = lyingOf('bar.boss.track');
    const steps = stepsOf(boss);
    expect(steps.first.left + steps.first.right, 'the first row, both ends together').toBeLessThanOrEqual(steps.last.left + steps.last.right);
    expect(index.rows['bar.boss.track']!.cut_px).toBeGreaterThan(0);
    // The row that is left is the measure's: the mask begins one row lower, and the row's `well` says so beside the record's.
    expect(parts['bar.boss.track']!.well![1]!).toBeGreaterThan(parts['bar.boss.track']!.well_record![1]!);
    // The health track is not named: nothing of it is cut, and its mask begins on the row the record's measure begins on.
    expect(index.rows['bar.health.track']!.cut_px).toBe(0);
    expect(index.rows['bar.health.track']!.well[1]).toBe(index.rows['bar.health.track']!.record_well[1]);
    // Red control: a first row left as a stub at one end (its px but the first few taken out) is found.
    const row = boss.rows[steps.top]!;
    const from = row.indexOf(true), to = row.lastIndexOf(true);
    for (let x = from + steps.last.left + steps.last.right + 1; x <= to; x++) row[x] = false;
    const worse = stepsOf(boss);
    expect(worse.first.left + worse.first.right).toBeGreaterThan(worse.last.left + worse.last.right);
  });

  it('keeps a thing of the track that stands in its well out of the mask: a hole deeper than a row is not closed (the stud in bar.health.track\'s well)', () => {
    const m = lyingOf('bar.health.track');
    // The rows that are open in more than one run, and the px between their runs.
    let rowsWithHole = 0, px = 0;
    for (const row of m.rows) {
      const firstAt = row.indexOf(true), lastAt = row.lastIndexOf(true);
      if (firstAt < 0) continue;
      let holes = 0;
      for (let x = firstAt; x <= lastAt; x++) if (!row[x]) holes++;
      if (holes > 0) { rowsWithHole++; px += holes; }
    }
    expect(rowsWithHole).toBeGreaterThan(1);
    expect(px).toBeGreaterThan(rowsWithHole);
    expect(index.rows['bar.health.track']!.closed_px).toBe(0);
  });

  it('holds the run between the two ends even: every line across the run is the same, so a run laid longer shows no step', () => {
    for (const name of tracks) {
      const row = parts[name]!;
      const m = maskOf(name);
      const [a, b] = row.caps!;
      const turned = row.turned === true;
      const along = turned ? m.height : m.width, across = turned ? m.width : m.height;
      const at = (i: number, j: number) => (turned ? m.whole(j, i) : m.whole(i, j));
      expect(along - a - b, name).toBeGreaterThan(0);
      let uneven = 0;
      for (let i = a; i < along - b; i++) for (let j = 0; j < across; j++) if (at(i, j) !== at(a, j)) uneven++;
      expect(uneven, name).toBe(0);
    }
  });

  it('traces every shipped mask in the row npm run marks reads to its track\'s picture, an original of the pack', () => {
    for (const name of tracks) {
      const frame = pack.frames[`${name}.well/whole`]!;
      expect(frame, name).toBeDefined();
      expect(pack.sheets[frame.sheet]!.file, name).toBe(WELL_FILE(name));
      // (A track painted again larger, KIT 34: its mask is the one read on the made picture, traced to its take.)
      const larger = again[parts[name]!.file];
      expect(pack.sheets[frame.sheet]!.sha256, name).toBe(larger?.mask?.sha256 ?? cutMask(name)?.sha256 ?? index.rows[name]!.sha256);
      expect([frame.w, frame.h], name).toEqual(parts[name]!.size);
      // (Its colours were set to the record's by a rule read on the record's picture: the frame names both.)
      expect(frame.from, name).toEqual(larger ? [parts[name]!.from, (parts[name] as Redrawn).redrawn!.of] : [parts[name]!.from]);
      expect(pack.originals[parts[name]!.from], name).toBe(larger?.take_sha256 ?? kit[name]!.sha256);
      if (larger) expect(pack.originals[(parts[name] as Redrawn).redrawn!.of], name).toBe(kit[name]!.sha256);
    }
  });

  it('names the measure the masks were read by: the record\'s own method, by its blob and its lines, with the record\'s lift', () => {
    expect(index.measure.file).toBe('research/round7/compose/compose.py');
    expect(index.measure.method).toBe('well');
    expect(index.measure.blob).toMatch(/^[0-9a-f]{40}$/);
    expect(index.measure.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(index.measure.lines[1]).toBeGreaterThan(index.measure.lines[0]);
    expect(index.measure.lift).toBeGreaterThan(0);
    // The maker types none of the measure's numbers: it holds no line that sets the lift, and it runs the method's text.
    const maker = readFileSync(join(ROOT, SRC, 'wells/make.py'), 'utf8');
    expect(maker).not.toMatch(/^\s*(WELL_)?LIFT\s*=\s*\d/m);
    expect(maker).toContain("exec('class Tool:\\n' + text, scope)");
  });

  it('ships the shape of a track only where the track has no rim: a track with a rim says none on its row and its file is not in the pack', () => {
    const shipped = build(ROOT) as { register: { parts: Record<string, Part & { rim?: string; well_under?: string; under?: number }> }; files: Map<string, Uint8Array>; faults: string[] };
    expect(shipped.faults).toEqual([]);
    let withRim = 0, without = 0;
    for (const name of tracks) {
      const row = shipped.register.parts[name]!;
      const has = rimmed(row) as boolean;
      if (has) withRim += 1; else without += 1;
      expect(row.well_mask, name).toBe(has && !MASK_BESIDE_RIM ? undefined : WELL_FILE(name));
      expect(shipped.files.has(WELL_FILE(name)), name).toBe(!(has && !MASK_BESIDE_RIM));
      // The well's bounds stay on the row either way: the composer lays the fill's box by them.
      expect(row.well, name).toEqual(parts[name]!.well);
    }
    expect(withRim).toBeGreaterThan(0);
    expect(without).toBeGreaterThan(0);
  });
});

describe('the knob, taken for the painter (KIT 6 rev 4)', { timeout: READS_MS }, () => {
  it('lays every name the plan\'s part list builds a thing from, with the things read from the list', () => {
    expect(BUILT).toContain('knob.round');
    const list = JSON.parse(readFileSync(join(ROOT, BUILT_LIST), 'utf8')).built_from_parts as { built_from: string; thing: string }[];
    const asks = asksOf(ROOT);
    // KIT 12: the stepper's plate and its two arrows; the list writes an icon by its words (BUILT_AS).
    for (const name of ['stepper.plate', 'icon.step_left', 'icon.step_right']) expect(BUILT, name).toContain(name);
    expect(parts['stepper.plate']!.kind).toBe('plate');
    // (Its caps as cut: the plate is trimmed, and its row says what they were.)
    expect((parts['stepper.plate'] as Trimmed).trimmed?.before.caps ?? parts['stepper.plate']!.caps).toEqual(kit['stepper.plate']!.caps);
    expect(parts['stepper.plate']!.built_into).toEqual(['Stepper']);
    expect(parts['icon.step_left']!.built_into).toContain('Stepper');
    expect(parts['icon.step_right']!.built_into).toContain('Stepper');
    for (const name of BUILT) {
      const word = (BUILT_AS as Record<string, string>)[name] ?? name;
      const into = list.filter((b) => b.built_from.includes(`\`${word}\``)).map((b) => b.thing).sort();
      expect(into.length, name).toBeGreaterThan(0);
      const row = parts[name]!;
      expect(row, name).toBeDefined();
      expect(row.built_into, name).toEqual(into);
      expect(row.asked_by, name).toEqual(asks.get(name)!.screens);
      expect(register.lacking.filter((l) => l.name === name), name).toEqual([]);
      // A byte copy of the kit's own file; a piece made from it (the mirrored arrow, `take`) is held by its own test.
      // (Nor a picture baked narrower, KIT 27: tests/world/kit/ui_kit.side.test.ts holds it to its original.)
      // (Nor a picture made smaller, KIT 32: the file it is made of is the byte copy.)
      if ((row as { take?: string }).take === undefined && (row as { narrowed?: unknown }).narrowed === undefined) expect(Buffer.from(asCut(row)).equals(readFileSync(join(ROOT, row.from))), name).toBe(true);
      expect(row.from.startsWith(`${SRC}/original/`), name).toBe(true);
    }
    // No other row says it is built into a thing.
    for (const [name, row] of Object.entries(parts)) if (!BUILT.includes(name)) expect(row.built_into, name).toBeUndefined();
  });
});

describe('a row by code the record calls a proposal (the lead\'s pick of Dec 3, 2026, 11:14 AM MT)', { timeout: READS_MS }, () => {
  it('carries the record\'s own words and the record\'s own word of how far it is judged; the gold fill is one', () => {
    const gold = byCode['bar.fill.gold']!;
    expect(gold, 'bar.fill.gold').toBeDefined();
    expect(String(gold.proposal)).toContain('PROPOSAL');
    for (const [name, row] of Object.entries(byCode)) {
      const record = kit[name]!;
      if (typeof record.proposal === 'string') {
        expect(record.proposal, name).toContain('PROPOSAL');
        expect(row.proposal, name).toBe(record.proposal);
        // (A row the lead keeps by code, KIT 120b, says his ruling and holds the record's word beside it: `record_status`.)
        expect(row.ruled !== undefined ? row.record_status : row.status, name).toBe(record.status);
        expect(row.status, name).not.toBe('approved');
      } else expect(row.proposal, name).toBeUndefined();
    }
    // The colours are the record's, as they stand.
    for (const k of ['top', 'bottom', 'gloss'] as const) expect(gold[k], k).toBe((kit['bar.fill.gold'] as Record<string, unknown>)[k]);
  });
});
