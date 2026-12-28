// KIT 196, THE SOFT DARK SHADE BEHIND THE HINT OF LEVEL UP (the lead's pr279 (c) (2) of Dec 13, 2026, 3:39 AM MT:
// "YES: the shade behind the hint as a second cut of the same maker. The plan holds it: kit/addenda/038 l.44 (about 65
// percent black, feathered), read by me on main.").
//
// THE PLAN (kit/addenda/038-level-up-keeps-one-margin.md, its point 5): "The hint sits above the cards on every touch
// window, with a soft dark shade behind it (about 65 percent black, feathered), because a damage number in the dimmed
// field read as part of the line."
//
// assets-src/ui-kit/head_soft/make.py makes it beside the plate of the heading (KIT 194, ui_kit.head_soft.test.ts), by
// code alone, of no take, and writes its row into the same cut.json. A WORKING PICTURE, NOT APPROVED. Held of it:
//   - THE RECORD IS THE FOLDER: the cut is a file beside cut.json of the size, the bytes and the sha256 its row says;
//     the pictures of the folder are the record's cuts and no other; the record says it is not approved;
//   - ONE FLAT INK, THE PLAN'S WORD: black, on every px; it is the dark that lies under the hint's own letters already
//     (src/data/ui/styles.json: the `shadow` of the treatment the style of the hint names), and the row says that ink;
//   - IT FALLS TO NOTHING ON ITS FOUR SIDES AND SAYS NO BLEED, as the plate does;
//   - SOFT ("feathered"): from each side to the middle it never grows fainter, and no px differs from its neighbour by
//     more than the steepest step of an eased fall of that length;
//   - AS STRONG IN ITS MIDDLE AS THE PLAN SAYS, read off the plan's line;
//   - A PLATE OF THREE SLICES (src/ui/kit-register.ts l.21), the same from both ends;
//   - THE HINT'S LETTERS STAND ON WHAT IS WHOLE in every window that shows a hint: between the fall from the top and
//     the fall from the foot the picture is at least as high as the hint's letters are large at the largest text size
//     the game offers (src/data/ui/rules.json `text_scales`), each window by the sketch whose shape is nearest its own;
//     a sketch that says "no hint" shows none and its windows ask nothing; the letters READ, never typed (038's point
//     4: "hint 97.1 to 108.1" is a line of letters 11 pt high); and the row says that px, that window, those letters;
//   - BOUND NOWHERE YET: no row of binds.json names the cut, and no part of the pack's register does. THIS CLAUSE IS
//     TURNED in the rev that binds it on the lead's word.
// NOT ASKED HERE: the shade's box in a window and how far it stands from the pill and the cards (the layout names the
// box: the screens app builder's, on no tree this file reads); the most a text may grow in pt (rules.json
// `text_grow_max`), which can only make a hint smaller than is reckoned here.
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
/** The row the picture is made for, and the plate of the heading that the same maker makes beside it (KIT 194). */
const NAME = 'plate.hint.soft';
const BESIDE = 'plate.heading.soft';
const MARGIN = 'archive/pre-mvp/kit/addenda/038-level-up-keeps-one-margin.md';
/** The windows the game is shown or recorded in: the four judged, the stores' and the film's (the trim's own list). */
const SHOWN = `${SRC}/trim/asked.json`;
const STYLES = 'src/data/ui/styles.json';
/**
 * The style the hint is set in. READ Dec 13, 2026 on dac23683439792655fdcdffcd6e3089116d30374 (agent/screens-page-join),
 * the laid files of the hand: the node `hint` is of this style. No file of this tree names the hint's node yet, so the
 * name is typed here and in the maker; it is read off the layout in the rev that binds the cut.
 */
const STYLE = 'small_bold';
/** The plan's word for the shade's ink, and what a style sheet writes for it. */
const PLAN_INK = 'black';
const BLACK = ['#000', '#000000'];
/** The text sizes the game offers: the hint grows with them. */
const RULES = 'src/data/ui/rules.json';
/** The plan's line of the shade: its strength and its ink. */
const SHADE = /soft dark shade behind it \(about (\d+) percent (\w+), feathered\)/;
/** An eased fall (no step at either end) is at its steepest one and a half times an even fall of the same length. */
const STEEPEST = 1.5;
/** A px is a whole number: what the rounding of two neighbours may add to their step. */
const ROUNDING = 1;

type Picture = { width: number; height: number; data: Uint8Array };
type Cut = {
  file: string; size: [number, number]; bytes: number; sha256: string; kind: string; caps: [number, number]; run: number; ink: string;
  strength: number; alpha_most: number; fall: { down: [number, number]; across_px: number; down_px: number }; bleed: unknown;
  largest?: { px: number; window: string; letters_pt: number; text_size: number; whole_px: number };
};
type Cuts = { status: string; cuts: Record<string, Cut> };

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

/**
 * The hint's letters in px of each window that shows a hint, at the largest text size: each window by the sketch whose
 * shape is nearest its own; a sketch that says it shows no hint leaves its windows out.
 */
function letters(): Map<string, number> {
  const sketches: { w: number; h: number; hint: number | null }[] = [];
  for (const line of text(MARGIN).split('\n')) {
    const at = /^> - ([^,:]+), (\d+) by (\d+):/.exec(line);
    if (!at) continue;
    const hint = /; hint (\d+(?:\.\d+)?) to (\d+(?:\.\d+)?)[,;]/.exec(line);
    if (!hint && !line.includes('; no hint;')) throw new Error(`${MARGIN}: the sketch "${at[1]}" says neither where its hint stands nor that it shows none`);
    // a line of letters is as high as its letters are large
    sketches.push({ w: Number(at[2]), h: Number(at[3]), hint: hint ? Number(hint[2]) - Number(hint[1]) : null });
  }
  const grown = Math.max(...(JSON.parse(text(RULES)) as { text_scales: number[] }).text_scales);
  const out = new Map<string, number>();
  for (const window of (JSON.parse(text(SHOWN)) as { windows: string[] }).windows) {
    const [across, down] = window.split(' x ').map(Number) as [number, number];
    const shape = (s: { w: number; h: number }) => Math.abs(Math.log(across / down / (s.w / s.h)));
    const nearest = sketches.reduce((a, b) => (shape(b) < shape(a) ? b : a));
    if (nearest.hint !== null) out.set(window, (nearest.hint * across * grown) / nearest.w);
  }
  return out;
}

describe('the soft dark shade behind the hint of Level up, a working picture (KIT 196)', { timeout: READS_MS }, () => {
  it('the record is the folder: the cut is the file its row says, the pictures of the folder are the record\'s cuts, and it is not approved', () => {
    const record = cuts();
    expect(record.status).toBe('not approved');
    expect(Object.keys(record.cuts).sort()).toEqual([BESIDE, NAME].sort());
    const c = cut();
    const bytes = bytesOf(c);
    expect(bytes.length, `${c.file}: its bytes`).toBe(c.bytes);
    expect(createHash('sha256').update(bytes).digest('hex'), `${c.file}: its sha256`).toBe(c.sha256);
    const p = picture(c);
    expect([p.width, p.height], `${c.file}: its size`).toEqual(c.size);
    expect(readdirSync(join(ROOT, FOLDER)).filter((f) => f.endsWith('.png')).sort(), 'the pictures of the folder').toEqual(Object.values(record.cuts).map((r) => r.file).sort());
  });

  it('is one flat ink, the plan\'s word, black: the dark under the hint\'s own letters, on every px', () => {
    const said = SHADE.exec(text(MARGIN));
    expect(said?.[2], `${MARGIN}: the plan's word for the shade's ink`).toBe(PLAN_INK);
    const styles = JSON.parse(text(STYLES)) as { styles: Record<string, { treatment: string }>; treatments: Record<string, { shadow?: string }> };
    const under = styles.treatments[styles.styles[STYLE]!.treatment]!.shadow?.split(' ').pop();
    expect(BLACK, `${STYLES}: the shadow of the treatment of ${STYLE} reads ${under}`).toContain(under);
    const c = cut();
    expect(c.ink).toBe('#000000');
    const ink = [0, 0, 0];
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

  it('is as strong in its middle as the plan says, read off the plan\'s line', () => {
    const said = SHADE.exec(text(MARGIN));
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

  it('lets the hint\'s letters stand on what is whole in every window that shows a hint, at the largest text size, and the row says the largest', () => {
    const px = letters();
    expect(px.size, 'the windows that show a hint').toBeGreaterThan(0);
    const c = cut();
    const whole = c.size[1] - 2 * c.fall.down_px;
    const [window, most] = [...px.entries()].reduce((a, b) => (b[1] > a[1] ? b : a));
    for (const [w, n] of px) expect(whole, `the hint's letters in ${w}: ${n.toFixed(3)} px`).toBeGreaterThanOrEqual(n);
    // cut for the largest and no higher: the letters over the share of the height that does not fall, rounded up
    const [share, of] = c.fall.down;
    expect(c.size[1], 'the height').toBe(Math.ceil((most * of) / (of - 2 * share)));
    expect(c.largest?.window).toBe(window);
    expect(c.largest?.px).toBeCloseTo(most, 2);
    expect(c.largest?.whole_px).toBe(whole);
    expect(c.largest?.text_size).toBe(Math.max(...(JSON.parse(text(RULES)) as { text_scales: number[] }).text_scales));
    // the picture's own rows say the same: every row between the two falls is as strong as the middle
    const p = picture(c);
    const midX = Math.floor(p.width / 2);
    const strong = Array.from({ length: p.height }, (_, y) => alpha(p, midX, y)).filter((a) => a === c.alpha_most).length;
    expect(strong, 'the rows of the middle column that are whole').toBeGreaterThanOrEqual(most);
  });

  it('is bound nowhere yet: no row of binds.json and no part of the pack\'s register names it', () => {
    const c = cut();
    const binds = text(`${SRC}/binds.json`);
    expect(binds.includes(`"${NAME}"`), `${SRC}/binds.json names ${NAME}`).toBe(false);
    expect(binds.includes(c.file), `${SRC}/binds.json names ${c.file}`).toBe(false);
    const register = JSON.parse(text('public/assets/ui/kit/register.json')) as { parts: Record<string, { file?: string }> };
    expect(Object.keys(register.parts), 'the parts of the pack\'s register').not.toContain(NAME);
    expect(Object.values(register.parts).map((r) => r.file), 'the files of the pack\'s register').not.toContain(`kit/${c.file.replace(/\.png$/, '.webp')}`);
  });
});
