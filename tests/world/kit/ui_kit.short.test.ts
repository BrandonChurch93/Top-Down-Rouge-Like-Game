// THE PICTURES SHIPPED WITH A SHORT RUN (the megabytes of the base; the lead's ruling of Dec 6, 2026, 5:18 AM MT:
// "yours by way (a), one picture a commit, red first, each after ONE sheet with the short cut beside the whole in
// the four windows and the script's count of pixels that differ: card.frame.default first; then the three other
// card frames ONLY if the first shows 0 pixels differing at the four windows; then panel.frame with a 256 px
// middle (the grain decides: I look before it rides); then the tall plate short. box.block and the iron strip stay
// whole. THE BOUND: a short cut rides only where the pixels that differ are 0, or I have looked and said yes").
//
// No size is typed here: which files, and how many px a run keeps, are read from pipeline/art/ui_kit.trim.mjs
// (`SHORT`); what is asked from the plan it writes (assets-src/ui-kit/trim/asked.json), what is made from the
// index assets-src/ui-kit/trim/make.py writes, and both are held to the kit as it is built. WHAT THE EYE SEES of
// a short run is no test of `npm test`: it is the sheet made before the picture rides (the stills of the game's
// own page with the whole picture and with the short one, and the count of px that differ).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { ROOT, SRC, build, sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { SHORT } from '../../../pipeline/art/ui_kit.trim.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;
const ASKED = 'trim/asked.json';
const INDEX = 'trim/trim.json';
/** The bytes a loaded picture holds for each of its px (pipeline/PICTURE-MEMORY.tsv: width times height times four). */
const BYTES_A_PX = 4;
/** The files the lead's ruling leaves whole by name ("box.block and the iron strip stay whole"), as each ships. */
const WHOLE = ['kit/box.block.webp', 'kit/section.strip.iron.webp'];
/** The four card frames of that ruling (KIT 62 and after), as each ships. */
const CARDS = ['kit/card.frame.dark.png', 'kit/card.frame.default.png', 'kit/card.frame.evolved.webp', 'kit/card.frame.gold.png'];
/**
 * THE PLATES WITH A PLAIN RUN (KIT 167; the keeper's row O3095, "a named owner keeps room under the line of the
 * pictures' memory", laid on the kit's builder Dec 11, 2026; named to the lead in one line the same day, 3:29 PM MT,
 * before it was begun: "the long plates of the kit's base with a PLAIN run shipped with a short run of 64 px BY CODE
 * from the record's own px ... by your bound of Dec 6 as it stands"). One picture a commit, red first, each with one
 * sheet. A plate whose run is one colour along its length loses nothing the eye can find when the painter draws a
 * short run out: so WHICH plates is held here by a measure of the picture and not by a name alone (`PLAIN_DEV`).
 */
const PLAIN = ['kit/header.plate.png', 'kit/banner.save.png', 'kit/button.small.iron.png', 'kit/button.gold.png', 'kit/button.small.gold.png', 'kit/plate.boss_name.png'];
/**
 * HOW PLAIN A RUN IS: over the run of the whole picture (between its two caps), row by row and channel by channel
 * (the colour weighed by its alpha), the mean distance of a px from its row's own mean, of 255. PICK (mine, a figure
 * of this test and no size of the game): 1. MEASURED Dec 11, 2026 by a probe of mine on the kit as built, with the
 * row's middle value in place of its mean: the plates named in my line to the lead stand at 0.54 to 0.85; the
 * grained ones left whole begin at 1.64 (button.disabled), box.block at 3.36, the tall iron strip at 4.40.
 */
const PLAIN_DEV = 1;
/**
 * The ledger of the pictures' memory (its keeper's; made by `node src/app/doorways/picture-memory.mjs`, never by
 * this test): a row a picture under public/, with its width and its height in px as the keeper last counted it.
 * READ ONLY, for one thing: A SHORT RUN TAKES PX OF A PLATE'S LENGTH ALONE. A plate named PLAIN ships as high as the
 * ledger holds it (KIT 167: the boss's name plate, planned short, came out 106 px high where it had shipped at
 * 147, for its standing row of the plan was planned anew with it; its caps were cut anew, and the stills showed its
 * box a px wider in 180 places and its name a px off: 46,000 px by more than 24 levels in the four windows).
 */
const LEDGER = 'pipeline/PICTURE-MEMORY.tsv';
const LEDGER_AT = { path: 1, height: 3 };
const PUBLIC_UI = 'assets/ui/';

type Sides = { left: number; top: number; right: number; bottom: number };
type Line = [number, number];
type Asked = { of: string; from: [number, number]; scale: number; x: Line[]; y: Line[]; size: [number, number]; short?: number };
type Part = { file: string; kind: string; size: [number, number]; slice?: Sides; caps?: [number, number]; run?: number | number[]; hold?: string; trimmed?: { short?: number; says: string; before: { slice?: Sides; caps?: [number, number] } } };
type Img = { width: number; height: number; data: Uint8Array };

const read = <T>(path: string): T | null => (existsSync(join(ROOT, SRC, path)) ? (JSON.parse(readFileSync(join(ROOT, SRC, path), 'utf8')) as T) : null);
const asked = read<{ rows: Record<string, Asked> }>(ASKED);
const index = read<{ rows: Record<string, Asked & { file: string }> }>(INDEX);
const made = build(ROOT) as { register: { parts: Record<string, Part> }; files: Map<string, Uint8Array>; faults: string[] };
const bare = build(ROOT, { trim: {} }) as { register: { parts: Record<string, Part> }; files: Map<string, Uint8Array>; faults: string[] };
const short = Object.entries(SHORT as Record<string, number>);
const rowsOf = (file: string): [string, Part][] => Object.entries(made.register.parts).filter(([, r]) => r.file === file);
/** The block of a picture between two places across and two down, as the px it holds. */
const block = (img: Img, x0: number, y0: number, x1: number, y1: number): string => {
  const out: number[] = [];
  for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) { const i = (y * img.width + x) * BYTES_A_PX; out.push(img.data[i]!, img.data[i + 1]!, img.data[i + 2]!, img.data[i + 3]!); }
  return Buffer.from(out).toString('base64');
};

/** How plain the run of a whole picture is (`PLAIN_DEV`): the mean distance of a px of its run from its row's mean. */
const plainOf = (img: Img, caps: [number, number]): number => {
  let sum = 0, n = 0;
  const [x0, x1] = [caps[0], img.width - caps[1]];
  for (let y = 0; y < img.height; y += 1) {
    for (let c = 0; c < 3; c += 1) {
      let mean = 0;
      const at = (x: number): number => { const i = (y * img.width + x) * BYTES_A_PX; return (img.data[i + c]! * img.data[i + 3]!) / 255; };
      for (let x = x0; x < x1; x += 1) mean += at(x);
      mean /= x1 - x0;
      for (let x = x0; x < x1; x += 1) { sum += Math.abs(at(x) - mean); n += 1; }
    }
  }
  return sum / n;
};

describe('the pictures shipped with a short run', { timeout: READS_MS }, () => {
  it('are the four card frames and the plates with a plain run, and no other; a plate named for its plain run is a PNG of one row or of rows with the same caps, and its run is plain by measure on the whole picture', () => {
    expect(short.map(([file]) => file).sort()).toEqual([...CARDS, ...PLAIN].sort());
    for (const file of PLAIN) {
      const rows = Object.entries(bare.register.parts).filter(([, r]) => r.file === file);
      expect(rows.length, `${file} is a picture of the kit`).toBeGreaterThan(0);
      for (const [name, r] of rows) { expect(r.kind, `${name}: a plate`).toBe('plate'); expect(r.caps, `${name}: the caps of ${rows[0]![0]}`).toEqual(rows[0]![1].caps); }
      expect(/\.png$/.test(file), `${file}: a PNG, read px for px`).toBe(true);
      const whole = decodePng(Buffer.from(bare.files.get(file)!), file) as Img;
      const dev = plainOf(whole, rows[0]![1].caps!);
      expect(dev, `${file}: how far a px of its run stands from its row's mean, of 255 (${dev.toFixed(3)})`).toBeLessThanOrEqual(PLAIN_DEV);
    }
  });

  it('are named, each a picture of the base with two ends and a run, its run a whole number of px; the two the ruling leaves whole are not among them', () => {
    expect(short.length).toBeGreaterThan(0);
    expect(made.faults).toEqual([]);
    for (const [file, px] of short) {
      expect(Number.isInteger(px) && px >= 1, `${file}: a run of ${px} px`).toBe(true);
      const rows = rowsOf(file);
      expect(rows.length, `${file} is a picture of the kit`).toBeGreaterThan(0);
      for (const [name, r] of rows) {
        expect(r.kind === 'frame' || r.kind === 'plate', `${name}: a frame or a plate`).toBe(true);
        expect(r.hold, `${name} is of the base`).toBe('run');
      }
      expect(WHOLE, `${file} stays whole by the ruling`).not.toContain(file);
    }
  });

  it('the plan and the index hold each with its ends as the trim lays them and the run between them at no more px than named, across and of a frame down', () => {
    for (const [file, px] of short) {
      const a = asked?.rows[file];
      expect(a, `${file} is a row of ${SRC}/${ASKED} (run pipeline/art/ui_kit.trim.mjs)`).toBeDefined();
      expect(a!.short, `${file}: the plan says its run`).toBe(px);
      expect(index?.rows[file]?.short, `${file}: the index says its run (run ${SRC}/trim/make.py)`).toBe(px);
      const frame = rowsOf(file).some(([, r]) => r.kind === 'frame');
      for (const [lines, cut] of [[a!.x, true], [a!.y, frame]] as [Line[], boolean][]) {
        if (!cut) { expect(lines.length, `${file}: a plate is not cut down`).toBe(2); continue; }
        expect(lines.length, `${file}: two ends and one run`).toBe(4);
        const [end1, run, end2] = [1, 2, 3].map((i) => [lines[i]![0] - lines[i - 1]![0], lines[i]![1] - lines[i - 1]![1]] as Line);
        expect(run![1], `${file}: its run of ${run![0]} px`).toBeLessThanOrEqual(px);
        expect(run![1], `${file}: its run holds a px at least`).toBeGreaterThanOrEqual(1);
        // An end is what the trim alone would give it: the picture's one scale of its own length, a whole px, never more than it was.
        const k = Math.min(1, a!.scale);
        for (const [was, now] of [end1!, end2!]) { expect(now, `${file}: an end of ${was} px`).toBeLessThanOrEqual(was); expect(now, `${file}: an end of ${was} px holds its draw`).toBeGreaterThanOrEqual(Math.floor(was * k)); }
      }
    }
  });

  it('each ships at its two ends and its short run: the row gives that size and its cuts in the made file\'s px, says how many px its run holds, and its ends are the px they were where no window draws them smaller', () => {
    for (const [file, px] of short) {
      const a = asked?.rows[file];
      expect(a, `${file} is a row of the plan`).toBeDefined();
      const ships = made.files.get(file)!;
      expect(sizeOf(ships, file), `${file} as it ships`).toEqual(a!.size);
      const was = bare.files.get(file)!;
      for (const [name, r] of rowsOf(file)) {
        const ends = r.slice ? [r.slice.left, r.slice.right] : r.caps!;
        expect(r.size[0] - ends[0]! - ends[1]!, `${name}: its run across`).toBeLessThanOrEqual(px);
        if (r.slice) expect(r.size[1] - r.slice.top - r.slice.bottom, `${name}: its run down`).toBeLessThanOrEqual(px);
        expect(r.trimmed?.short, `${name} says its run`).toBe(px);
        expect(r.trimmed?.says ?? '', name).toContain(`${px} px long`);
        expect(r.trimmed?.says ?? '', name).toContain('not byte for byte its original');
        // Where the ends are not made smaller, they are the very px of the file the picture was made of.
        const before = r.trimmed?.before.slice ? [r.trimmed.before.slice.left, r.trimmed.before.slice.right] : r.trimmed?.before.caps;
        if (/\.png$/.test(file) && before && before[0] === ends[0] && before[1] === ends[1]) {
          const [now, old] = [decodePng(Buffer.from(ships), file) as Img, decodePng(Buffer.from(was), file) as Img];
          const downs: [number, number, number, number][] = r.slice && r.trimmed!.before.slice!.top === r.slice.top && r.trimmed!.before.slice!.bottom === r.slice.bottom
            ? [[0, r.slice.top, 0, r.slice.top], [now.height - r.slice.bottom, now.height, old.height - r.slice.bottom, old.height]]
            : r.slice ? [] : [[0, now.height, 0, old.height]];
          for (const [y0, y1, v0, v1] of downs) {
            expect(block(now, 0, y0, ends[0]!, y1), `${name}: its left end, px for px`).toBe(block(old, 0, v0, ends[0]!, v1));
            expect(block(now, now.width - ends[1]!, y0, now.width, y1), `${name}: its right end, px for px`).toBe(block(old, old.width - ends[1]!, v0, old.width, v1));
          }
        }
      }
    }
  });

  it('a plate with a plain run is as high as the ledger of the pictures\' memory holds it: a short run takes px of its length alone', () => {
    const rows = readFileSync(join(ROOT, LEDGER), 'utf8').split('\n').map((line) => line.split('\t'));
    for (const file of PLAIN) {
      const row = rows.find((r) => r[LEDGER_AT.path] === `${PUBLIC_UI}${file}`);
      expect(row, `${file} is a row of ${LEDGER}`).toBeDefined();
      expect(sizeOf(made.files.get(file)!, file)[1], `${file}: its height as it ships, against the ledger's`).toBe(Number(row![LEDGER_AT.height]));
    }
  });

  it('each loads fewer bytes than it did whole, and the sum of what they give back is said', () => {
    let back = 0;
    for (const [file] of short) {
      const [now, was] = [sizeOf(made.files.get(file)!, file), sizeOf(bare.files.get(file)!, file)];
      const gives = (was[0]! * was[1]! - now[0]! * now[1]!) * BYTES_A_PX;
      expect(gives, `${file}: ${was.join(' x ')} whole, ${now.join(' x ')} as it ships`).toBeGreaterThan(0);
      back += gives;
    }
    expect(back).toBeGreaterThan(0);
  });
});
