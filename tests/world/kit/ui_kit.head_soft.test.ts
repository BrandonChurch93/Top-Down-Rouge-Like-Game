// KIT 194, THE SOFT DARK PLATE OF THE HEADING OF LEVEL UP (the keeper's row O3522; the lead's kt114 and kt115 of
// Dec 12, 2026: "the headings soft dark plate of sm108 F4 (c) ... on the keepers row O3522"; his kp120 (2): "nothing
// is cut into a pack before my word on the sheets; the plate O3522 after the layout lies on a head").
//
// THE PLAN (kit/addenda/037-level-up-is-a-moment.md l.60): "LEVEL UP in gold, centred at the top, over a soft dark
// plate, with slow rays and sparks behind it." THE RULING (the lead's sm108 of Dec 12, 2026, F4 (c)): "THE PLATE:
// inside the room, and where it falls to nothing at least 2 pt clear of the health bar and of the gold plate; centred
// on the letters that is at most 276 wide (arithmetic on the boxes of the mapper, not measured by me). It is of the
// kit builder." His sa145 (3): a piece of the kit is "drawn to the boxes the layout names and swapped in by name,
// moving no box".
//
// assets-src/ui-kit/head_soft/make.py makes the picture by code alone, of no take, and writes cut.json beside it.
// A WORKING PICTURE, NOT APPROVED. Held of it:
//   - THE RECORD IS THE FOLDER: the cut is a file beside cut.json of the size, the bytes and the sha256 it says; the
//     pictures of the folder are the record's cuts and no other (TURNED in KIT 196: the same maker makes the shade
//     behind the hint beside it, ui_kit.hint_soft.test.ts); the record says it is not approved;
//   - ONE FLAT INK: every px bears the dark that lies under the heading's own letters (src/data/ui/styles.json: the
//     `base` of the treatment the style `title` names), and the record says that ink;
//   - IT FALLS TO NOTHING ON ITS FOUR SIDES AND SAYS NO BLEED: nothing is drawn on its outermost lines, so the plate
//     ends where the box the layout names ends and the room the layout keeps for that box (sm108's 276 and 2 pt,
//     which the layout's own inputs hold) is the room of what is drawn;
//   - SOFT: from each side to the middle the plate never grows fainter, and no px differs from its neighbour by more
//     than the steepest step of an eased fall of that length;
//   - AS STRONG IN ITS MIDDLE AS THE SHADE BEHIND THE HINT (kit/addenda/038-level-up-keeps-one-margin.md, point 5:
//     "a soft dark shade behind it (about 65 percent black, feathered)"), read off that line;
//   - A PLATE OF THREE SLICES (src/ui/kit-register.ts l.21: "the picture's height fills the box's height, the two
//     caps keep their shape"): two equal caps and a run between them; every column of the run is the cap's last, so
//     the page draws the run as long as the box asks and the look does not move; the picture is the same from the
//     left and from the right, from the top and from the foot;
//   - NOTHING IS ENLARGED BY THE PAGE while the layout's box is no higher than the letters are large: the picture is
//     at least as high as the letters of LEVEL UP in every window the game is shown or recorded in (the windows of
//     assets-src/ui-kit/trim/asked.json), each window by the sketch whose shape is nearest its own; the letters' size
//     READ, never typed (037's point 6: "LEVEL UP letters 44", "letters 58", "Letters 47"; the iPad's by point 4 of
//     038, "letters 68"); and the record says that px, that window and those letters;
//   - BOUND NOWHERE YET (kp120 (2)): no row of binds.json names the cut or a file of its folder, and no part of the
//     pack's register does. THIS CLAUSE IS TURNED in the rev that binds it on the lead's word.
// NOT ASKED HERE: the plate's box in a window, and that it stands clear of the health bar and of the gold plate (the
// layout names the box: the screens app builder's src/ui/lay-hand.mjs and its inputs, on no tree this file reads);
// the rays and the sparks, which are light and no plate (sm108 F4 (c)).
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { ROOT, SRC } from '../../../pipeline/art/ui_kit.mjs';

/** The limit of a test that reads carried files and decodes a picture (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
/** The folder of the cut and its record, which its maker writes (assets-src/ui-kit/head_soft/make.py). */
const FOLDER = `${SRC}/head_soft`;
const CUT = `${FOLDER}/cut.json`;
/** The row the picture is made for. */
const NAME = 'plate.heading.soft';
/** The cut the same maker makes beside it (KIT 196, ui_kit.hint_soft.test.ts). */
const BESIDE = 'plate.hint.soft';
const MOMENT = 'archive/pre-mvp/kit/addenda/037-level-up-is-a-moment.md';
const MARGIN = 'archive/pre-mvp/kit/addenda/038-level-up-keeps-one-margin.md';
/** The windows the game is shown or recorded in: the four judged, the stores' and the film's (the trim's own list). */
const SHOWN = `${SRC}/trim/asked.json`;
const STYLES = 'src/data/ui/styles.json';
/** The style the heading is set in. */
const STYLE = 'title';
/** An eased fall (no step at either end) is at its steepest one and a half times an even fall of the same length. */
const STEEPEST = 1.5;
/** A px is a whole number: what the rounding of two neighbours may add to their step. */
const ROUNDING = 1;

type Picture = { width: number; height: number; data: Uint8Array };
type Cut = { file: string; size: [number, number]; bytes: number; sha256: string; kind: string; caps: [number, number]; run: number; ink: string; strength: number; alpha_most: number; fall: { across_px: number; down_px: number }; bleed: unknown };
type Cuts = { status: string; largest: { px: number; window: string; letters_pt: number }; cuts: Record<string, Cut> };

const text = (path: string) => readFileSync(join(ROOT, path), 'utf8');
/** Read as it stands at each test, so that the file fails in its tests and not at its head while the record is not there. */
const cuts = (): Cuts => JSON.parse(text(CUT)) as Cuts;
const cut = (): Cut => {
  const row = cuts().cuts[NAME];
  if (!row) throw new Error(`${CUT} holds no cut named ${NAME}`);
  return row;
};
const bytesOf = (c: Cut) => readFileSync(join(ROOT, FOLDER, c.file));
const picture = (c: Cut) => decodePng(bytesOf(c), c.file) as Picture;
const alpha = (p: Picture, x: number, y: number): number => p.data[(y * p.width + x) * 4 + 3]!;

/** The letters of LEVEL UP in px of each window the game is shown or recorded in: each window by the sketch whose shape is nearest its own. */
function letters(): Map<string, number> {
  const said = new Map<string, number>();
  for (const line of text(MOMENT).split('\n')) {
    const name = /^> - ([^,:]+)[,:]/.exec(line);
    const size = /\b[Ll]etters (\d+(?:\.\d+)?), top\b/.exec(line);
    if (name && size) said.set(name[1]!, Number(size[1]));
  }
  const sketches: { w: number; h: number; letters: number }[] = [];
  for (const line of text(MARGIN).split('\n')) {
    const at = /^> - ([^,:]+), (\d+) by (\d+):/.exec(line);
    if (!at) continue;
    // 038 stands where the two differ; where it gives the letters no size, 037's stands
    const size = /\bletters (\d+(?:\.\d+)?), top\b/.exec(line);
    const pt = size ? Number(size[1]) : said.get(at[1]!);
    if (pt === undefined) throw new Error(`${MARGIN}: the sketch "${at[1]}" gives the letters no size, and no line of ${MOMENT} does`);
    sketches.push({ w: Number(at[2]), h: Number(at[3]), letters: pt });
  }
  const out = new Map<string, number>();
  for (const window of (JSON.parse(text(SHOWN)) as { windows: string[] }).windows) {
    const [across, down] = window.split(' x ').map(Number) as [number, number];
    const shape = (s: { w: number; h: number }) => Math.abs(Math.log(across / down / (s.w / s.h)));
    const nearest = sketches.reduce((a, b) => (shape(b) < shape(a) ? b : a));
    out.set(window, (nearest.letters * across) / nearest.w);
  }
  return out;
}

describe('the soft dark plate of the heading of Level up, a working picture (KIT 194, O3522)', { timeout: READS_MS }, () => {
  it('the record is the folder: the cut is the file it says, the pictures of the folder are the record\'s cuts, and it is not approved', () => {
    const record = cuts();
    expect(record.status).toBe('not approved');
    expect(Object.keys(record.cuts).sort()).toEqual([NAME, BESIDE].sort());
    const c = cut();
    const bytes = bytesOf(c);
    expect(bytes.length, `${c.file}: its bytes`).toBe(c.bytes);
    expect(createHash('sha256').update(bytes).digest('hex'), `${c.file}: its sha256`).toBe(c.sha256);
    const p = picture(c);
    expect([p.width, p.height], `${c.file}: its size`).toEqual(c.size);
    expect(readdirSync(join(ROOT, FOLDER)).filter((f) => f.endsWith('.png')).sort(), 'the pictures of the folder').toEqual(Object.values(record.cuts).map((r) => r.file).sort());
  });

  it('is one flat ink, the dark under the heading\'s own letters, on every px', () => {
    const styles = JSON.parse(text(STYLES)) as { styles: Record<string, { treatment: string }>; treatments: Record<string, { base: string }> };
    const base = styles.treatments[styles.styles[STYLE]!.treatment]!.base;
    expect(base, `${STYLES}: the base of the treatment of ${STYLE}`).toMatch(/^#[0-9a-f]{6}$/);
    const c = cut();
    expect(c.ink).toBe(base);
    const ink = [1, 3, 5].map((at) => parseInt(base.slice(at, at + 2), 16));
    const p = picture(c);
    const other: string[] = [];
    for (let at = 0; at < p.data.length; at += 4) {
      if (p.data[at] !== ink[0] || p.data[at + 1] !== ink[1] || p.data[at + 2] !== ink[2]) other.push(`px ${at / 4}: ${p.data[at]},${p.data[at + 1]},${p.data[at + 2]}`);
    }
    expect(other.slice(0, 5), 'the px of another colour').toEqual([]);
  });

  it('falls to nothing on its four sides, and says no bleed', () => {
    const c = cut();
    const p = picture(c);
    const edges = { left: 0, top: 0, right: 0, bottom: 0 };
    for (let x = 0; x < p.width; x++) { edges.top = Math.max(edges.top, alpha(p, x, 0)); edges.bottom = Math.max(edges.bottom, alpha(p, x, p.height - 1)); }
    for (let y = 0; y < p.height; y++) { edges.left = Math.max(edges.left, alpha(p, 0, y)); edges.right = Math.max(edges.right, alpha(p, p.width - 1, y)); }
    expect(edges, 'the strongest px on each outermost line').toEqual({ left: 0, top: 0, right: 0, bottom: 0 });
    expect(c.bleed, 'the bleed the record says').toBeNull();
  });

  it('is soft: never fainter toward the middle, and no step larger than the steepest of an eased fall', () => {
    const c = cut();
    const p = picture(c);
    const midX = Math.floor(p.width / 2), midY = Math.floor(p.height / 2);
    const most = alpha(p, midX, midY);
    const fainter: string[] = [];
    for (let y = 0; y < p.height; y++) {
      for (let x = 1; x <= midX; x++) if (alpha(p, x, y) < alpha(p, x - 1, y)) fainter.push(`across at ${x},${y}`);
    }
    for (let x = 0; x < p.width; x++) {
      for (let y = 1; y <= midY; y++) if (alpha(p, x, y) < alpha(p, x, y - 1)) fainter.push(`down at ${x},${y}`);
    }
    expect(fainter.slice(0, 5), 'where the plate grows fainter toward its middle').toEqual([]);
    let across = 0, down = 0;
    for (let y = 0; y < p.height; y++) for (let x = 1; x < p.width; x++) across = Math.max(across, Math.abs(alpha(p, x, y) - alpha(p, x - 1, y)));
    for (let x = 0; x < p.width; x++) for (let y = 1; y < p.height; y++) down = Math.max(down, Math.abs(alpha(p, x, y) - alpha(p, x, y - 1)));
    expect(c.fall.across_px, 'the fall across, in px').toBeGreaterThan(0);
    expect(c.fall.down_px, 'the fall down, in px').toBeGreaterThan(0);
    expect(across, 'the largest step across').toBeLessThanOrEqual((STEEPEST * most) / c.fall.across_px + ROUNDING);
    expect(down, 'the largest step down').toBeLessThanOrEqual((STEEPEST * most) / c.fall.down_px + ROUNDING);
    // and it does fall: the fall is inside the picture, across inside a cap and down inside half the height
    expect(c.fall.across_px).toBeLessThan(c.caps[0]);
    expect(c.fall.down_px).toBeLessThan(p.height / 2);
  });

  it('is as strong in its middle as the shade behind the hint, read off the plan\'s line', () => {
    const said = /soft dark shade behind it \(about (\d+) percent black, feathered\)/.exec(text(MARGIN));
    expect(said, `${MARGIN}: the line of the shade behind the hint`).not.toBeNull();
    const share = Number(said![1]) / 100;
    const c = cut();
    expect(c.strength).toBe(share);
    expect(c.alpha_most).toBe(Math.round(255 * share));
    const p = picture(c);
    expect(alpha(p, Math.floor(p.width / 2), Math.floor(p.height / 2)), 'the px in the middle').toBe(c.alpha_most);
    let most = 0;
    for (let at = 3; at < p.data.length; at += 4) most = Math.max(most, p.data[at]!);
    expect(most, 'the strongest px of the picture').toBe(c.alpha_most);
  });

  it('is a plate of three slices: two equal caps, a run of equal columns between them, the same from both ends', () => {
    const c = cut();
    expect(c.kind).toBe('plate');
    expect(c.caps[0]).toBe(c.caps[1]);
    expect(c.run).toBeGreaterThan(0);
    expect(c.size[0], 'the two caps and the run').toBe(c.caps[0] + c.run + c.caps[1]);
    const p = picture(c);
    const last = c.caps[0] - 1;
    const unlike: string[] = [];
    for (let x = c.caps[0]; x < p.width - c.caps[1]; x++) {
      for (let y = 0; y < p.height; y++) if (alpha(p, x, y) !== alpha(p, last, y)) { unlike.push(`column ${x} at row ${y}`); break; }
    }
    expect(unlike, 'the columns of the run that are not the cap\'s last').toEqual([]);
    const turned: string[] = [];
    for (let y = 0; y < p.height; y++) {
      for (let x = 0; x < p.width; x++) {
        if (alpha(p, x, y) !== alpha(p, p.width - 1 - x, y)) turned.push(`left and right at ${x},${y}`);
        if (alpha(p, x, y) !== alpha(p, x, p.height - 1 - y)) turned.push(`top and foot at ${x},${y}`);
      }
    }
    expect(turned.slice(0, 5), 'where the picture is not the same from both ends').toEqual([]);
  });

  it('is at least as high as the letters are large in every window the game is shown or recorded in, and the record says the largest', () => {
    const px = letters();
    const windows = (JSON.parse(text('config/showcase.json')) as { windows: Record<string, { width: number; height: number } | string> }).windows;
    for (const w of Object.values(windows)) if (typeof w !== 'string') expect([...px.keys()], 'the judged windows are among those read').toContain(`${w.width} x ${w.height}`);
    const c = cut();
    const [window, most] = [...px.entries()].reduce((a, b) => (b[1] > a[1] ? b : a));
    for (const [w, n] of px) expect(c.size[1], `the letters in ${w}: ${n.toFixed(3)} px`).toBeGreaterThanOrEqual(n);
    expect(c.size[1], 'cut at the largest, rounded up, and no higher').toBe(Math.ceil(most));
    const record = cuts();
    expect(record.largest.window).toBe(window);
    expect(record.largest.px).toBeCloseTo(most, 2);
  });

  it('is bound nowhere yet: no row of binds.json and no part of the pack\'s register names it', () => {
    const c = cut();
    const binds = text(`${SRC}/binds.json`);
    expect(binds.includes(`"${NAME}"`), `${SRC}/binds.json names ${NAME}`).toBe(false);
    expect(binds.includes('head_soft/'), `${SRC}/binds.json names a file of ${FOLDER}`).toBe(false);
    const register = JSON.parse(text('public/assets/ui/kit/register.json')) as { parts: Record<string, { file?: string }> };
    expect(Object.keys(register.parts), 'the parts of the pack\'s register').not.toContain(NAME);
    expect(Object.values(register.parts).map((r) => r.file), 'the files of the pack\'s register').not.toContain(`kit/${c.file.replace(/\.png$/, '.webp')}`);
  });
});
