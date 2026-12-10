// THE LIGHT ICON ON A SPENT OR DIM TOOL OF THE HAND, A MEASURE AND NO LOOK (the look sample's line level_up.133;
// the lead's word of Dec 10, 2026, 10:44 AM MT, sm31: "Go on with the sample lines").
//
// THE PICK (mine, rule 24, inside the keeping of the sample; no line of the plan): of the lines of
// work/reports/look-sample.md whose proof names no test, this one. The stand-in list
// (research/round7/compose/STAND-INS.md, the row `level_up 133`) names it: "Reroll, Hold, Banish with no charge
// or dimmed", "`icon.reroll.light`, `icon.hold.light`, `icon.banish.light`: the kit icon's shape with every pixel
// in the row label's colour, made by the loader; the tool writes the STAND-IN note itself". The lead ruled it
// KEPT BY CODE (his word of Dec 9, 2026, 2:55 PM MT, sm4: the three spent tools "fall under the line of
// button.tool.spent: KEPT, no leaf owed for it; Brandon's eye at the sample is the pass"). So no look is held
// here; what is held is that the game lays what the ruling kept, everywhere it says.
//
// WHAT IS MEASURED AND HELD, each needing no eye:
//   1. THE ROWS: each light icon the hand's files name is a row of the committed register that says it is a copy
//      of the tool's own icon (the same file, size and frame), drawn in one ink, and its ink is the colour of the
//      styles' treatment `light` (src/data/ui/styles.json); the picture is carried at the row's size.
//   2. THE FILES: every tool of the hand (the files' `kind: "tool"`) that is dead (`state: "disabled"`) and names
//      an icon names the light row of its own tool; every tool that is not dead and names an icon names no light
//      row; none of them bears a STAND-IN note.
//   3. COMPOSED in the four judged windows as the app composes over a ride: every light icon the files name is
//      laid beside its label as the row's whole picture with the row's ink told to the painter (the painter's
//      own laying, src/ui/kit-register.ts `lay`); that the painter then gives every pixel that colour is held
//      by tests/ui/paint-ink.test.ts, not again here.
//   4. THE KIT'S RULE of a picture drawn soft (pipeline/art/ui_kit.trim.mjs): on the computer and the iPad none
//      is drawn larger than it is cut. THE CLAUSE THAT FAILS TODAY (an expected fail, counted in
//      tests/tools/skips.list.ts): on both phones every one is. A measure and no look; the kit's own table
//      lists the three files (assets-src/ui-kit/BASE-TABLE.md).
// PRINTED, not held (the look, Brandon's eye by the lead's ruling): the colour of the dead label beside the
// icon, the icon's ink, and the strength the icon is drawn at.
//
// No number of the game is typed: sizes, boxes, colours and windows are read by name. No file of the kit's or of
// src is touched by this file.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import styles from '../../../src/data/ui/styles.json';
import { iconWidth } from '../../../src/ui/beside';
import { each } from '../../../src/ui/bind';
import { compose } from '../../../src/ui/compose';
import { COMMITTED, lay, REGISTER_FILE, wellOf, type Piece } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { FAMILIES, layoutWindow, referenceInsets, referenceSize } from '../../../src/ui/window-rule';
import type { Family, Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { layoutsOf } from '../../ui/fit/walk';

/** The test's own patience, not a number of the game: every carried file of the hand is composed once. */
const WALK_MS = 240_000;
/** A hair for the measures of scale, not a number of the game. */
const FINE = 1e-9;
/** The look sample's line measured here. */
const LINE = 'level_up.133';
/** The folder of the hand. */
const HAND = 'level_up';
/** What the name of a light row ends with, and what a file calls a tool, a dead one, and the key of a tool's word. */
const LIGHT = '.light';
const TOOL = 'tool';
const DEAD = 'disabled';
const WORD_OF_TOOL = 'run.card.tool_';
const ICON = 'icon.';
/** The note the composing tool writes on a stand-in. */
const STAND_IN = 'STAND-IN';
/** The styles' treatment whose colour the light rows are inked in. */
const INK_OF = 'light';
/** What the name of a phone's family ends with (src/ui/window-rule.ts `FAMILIES`). */
const PHONE = '_phone';
/** A picture drawn px for px; a count of nothing. */
const AS_CUT = 1;
const NONE = 0;
/** The register's own words of a row that this file reads and src does not type. */
interface Told { file: string; size: [number, number]; frame?: unknown; copy_of?: string; ink?: boolean; ink_colour?: string; status?: string }
const TOLD = (JSON.parse(readFileSync(new URL(`../../../${REGISTER_FILE}`, import.meta.url), 'utf8')) as { parts: Record<string, Told> }).parts;
/** Where the carried pictures lie beside the register. */
const PICTURES = REGISTER_FILE.slice(0, REGISTER_FILE.lastIndexOf('/', REGISTER_FILE.lastIndexOf('/') - 1) + 1);
const TREATMENTS = styles.treatments as unknown as Record<string, { color?: string }>;

/** The width and height a PNG says of itself (its first chunk). */
function sizeOfPng(path: URL): [number, number] {
  const bytes = readFileSync(path);
  const at = bytes.indexOf('IHDR', 0, 'latin1') + 'IHDR'.length;
  return [bytes.readUInt32BE(at), bytes.readUInt32BE(at + Uint32Array.BYTES_PER_ELEMENT)];
}
const noteOf = (el: LayoutElement): string => { const note = (el as { note?: unknown }).note; return typeof note === 'string' ? note : ''; };

/** A tool as a file says it. */
interface Said { family: Family; file: string; word: string; icon: string; dead: boolean; note: string }
/** A light icon as composed. Lengths in px of the family's reference window. */
interface Place { family: Family; file: string; icon: string; whole: boolean; ink: string | undefined; scale: number; label: string; strength: number }
interface Walk { said: Said[]; places: Place[]; files: Map<Family, number> }

function walk(): Walk {
  const out: Walk = { said: [], places: [], files: new Map() };
  for (const held of layoutsOf(HAND)) {
    const file = held.file as LayoutFile;
    const family = file.shape as Family;
    out.files.set(family, (out.files.get(family) ?? NONE) + 1);
    for (const el of each(file.elements)) {
      if ((el as { kind?: unknown }).kind !== TOOL || typeof el.icon !== 'string' || el.text_key === undefined) continue;
      out.said.push({ family, file: held.name, word: el.text_key, icon: el.icon, dead: el.state === DEAD, note: noteOf(el) });
    }
    const ref = referenceSize(family);
    const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
    const items = compose(file, layoutWindow(win), {
      overScene: true, words, nameOf, deviceScale: win.deviceScale,
      cut: (part: string): boolean => COMMITTED.parts[part] !== undefined,
      well: (piece: Piece, rect: Rect): Rect => wellOf(COMMITTED, piece, rect),
      iconWidth: (piece: Piece, h: number): number => iconWidth(COMMITTED, piece, h),
    }).items;
    for (const item of items) {
      if (item.kind !== 'text' || item.icon === undefined || !item.icon.piece.part.endsWith(LIGHT)) continue;
      const h = item.icon.h;
      const drawn = lay(COMMITTED, item.icon.piece, { x: NONE, y: NONE, width: iconWidth(COMMITTED, item.icon.piece, h), height: h });
      const row = COMMITTED.parts[item.icon.piece.part];
      out.places.push({
        family, file: held.name, icon: item.icon.piece.part, whole: drawn.kind === 'whole',
        ink: drawn.kind === 'whole' ? drawn.ink : undefined,
        scale: drawn.kind === 'whole' && row !== undefined ? drawn.width / row.size[0] : Number.NaN,
        label: `${JSON.stringify(item.color)} in the treatment ${item.treatment ?? 'none'}`, strength: item.icon.alpha,
      });
    }
  }
  return out;
}

let kept: Walk | null = null;
const walked = (): Walk => (kept ??= walk());
const fix = (n: number): string => n.toFixed(3);
/** The light icons the hand's files name, each once. */
const lights = (read: Walk): string[] => [...new Set(read.said.map((s) => s.icon).filter((icon) => icon.endsWith(LIGHT)))].sort();

describe(`the light icon on a spent or dim tool of the hand (the look sample's line ${LINE})`, () => {
  it('the measure, printed: where a light icon is laid, at what scale, beside what label, at what strength', () => {
    const read = walked();
    const lines: string[] = [];
    for (const icon of lights(read)) lines.push(`${icon}: a copy of ${TOLD[icon]?.copy_of}, ink ${TOLD[icon]?.ink_colour}, the register's status "${TOLD[icon]?.status}" (the look is not held here)`);
    for (const family of FAMILIES) {
      const mine = read.places.filter((p) => p.family === family);
      const by = (pick: (p: Place) => string): string => [...new Set(mine.map(pick))].sort().join('; ');
      lines.push(`${family} (${read.files.get(family)} files): ${mine.length} light icons laid; scale ${by((p) => fix(p.scale))}; the label ${by((p) => p.label)}; the icon's ink as told to the painter ${by((p) => String(p.ink))}; its strength ${by((p) => String(p.strength))}`);
    }
    console.log(`THE LOOK SAMPLE, ${LINE}, MEASURED:\n${lines.join('\n')}`);
    expect(read.places.length).toBeGreaterThan(NONE);
    expect(new Set(read.places.map((p) => p.family)).size, 'every judged window lays a light icon').toBe(FAMILIES.length);
  }, WALK_MS);

  it('the rows: each light icon the files name is a row of the register that is a copy of the tool\'s own icon, in one ink, the colour of the styles\' treatment `light`, its picture carried at the row\'s size', () => {
    const named = lights(walked());
    expect(named.length).toBeGreaterThan(NONE);
    const ink = TREATMENTS[INK_OF]?.color;
    expect(ink, `the styles' treatment ${INK_OF} gives a colour`).toBeDefined();
    for (const icon of named) {
      const [row, base] = [TOLD[icon], TOLD[icon.slice(NONE, -LIGHT.length)]];
      expect(row, `${icon} is a row of the register`).toBeDefined();
      expect(base, `${icon}: the tool's own icon is a row of the register`).toBeDefined();
      expect(row!.copy_of, `${icon} is a copy of`).toBe(icon.slice(NONE, -LIGHT.length));
      expect([row!.file, row!.size, row!.frame], `${icon}: the file, size and frame of the icon it copies`).toEqual([base!.file, base!.size, base!.frame]);
      expect(row!.ink, `${icon} is drawn in one ink`).toBe(true);
      expect(row!.ink_colour?.toLowerCase(), `${icon}: its ink is the treatment's colour`).toBe(ink!.toLowerCase());
      expect(sizeOfPng(new URL(`../../../${PICTURES}${row!.file}`, import.meta.url)), `${icon}: the carried picture ${row!.file}`).toEqual(row!.size);
    }
  }, WALK_MS);

  it('the files: every dead tool of the hand that names an icon names the light row of its own tool, every other tool names no light row, and none bears a STAND-IN note', () => {
    const read = walked();
    const own = (s: Said): string => `${ICON}${s.word.slice(WORD_OF_TOOL.length)}`;
    const dead = read.said.filter((s) => s.dead);
    const live = read.said.filter((s) => !s.dead);
    expect(dead.length, 'dead tools with an icon').toBeGreaterThan(NONE);
    expect(live.length, 'tools with an icon that are not dead').toBeGreaterThan(NONE);
    for (const family of FAMILIES) expect(dead.filter((s) => s.family === family).length, `${family}: dead tools with an icon`).toBeGreaterThan(NONE);
    expect(read.said.filter((s) => !s.word.startsWith(WORD_OF_TOOL)).map((s) => `${s.file}: ${s.word}`), 'tools whose word is no tool\'s').toEqual([]);
    expect(dead.filter((s) => s.icon !== `${own(s)}${LIGHT}`).map((s) => `${s.file}: ${s.word} names ${s.icon}`), 'dead tools that do not name their own light row').toEqual([]);
    expect(live.filter((s) => s.icon.endsWith(LIGHT)).map((s) => `${s.file}: ${s.word} names ${s.icon}`), 'tools not dead that name a light row').toEqual([]);
    expect(read.said.filter((s) => s.note.includes(STAND_IN)).map((s) => `${s.file}: ${s.icon}: "${s.note}"`), 'tools that bear a STAND-IN note').toEqual([]);
  }, WALK_MS);

  it('composed over a ride in the four judged windows: every light icon the files name is laid beside its label as the row\'s whole picture, the row\'s ink told to the painter', () => {
    const read = walked();
    const faults: string[] = [];
    for (const family of FAMILIES) {
      for (const icon of lights(read)) {
        const said = read.said.filter((s) => s.family === family && s.icon === icon).length;
        const laid = read.places.filter((p) => p.family === family && p.icon === icon);
        if (laid.length !== said) faults.push(`${family}: ${icon} named ${said} times, laid ${laid.length} times`);
        for (const p of laid) if (!p.whole || p.ink !== TOLD[icon]?.ink_colour) faults.push(`${p.file}: ${icon} laid ${p.whole ? 'whole' : 'as a stand-in'} with the ink ${p.ink}`);
      }
    }
    expect(faults).toEqual([]);
  }, WALK_MS);

  // EXPECTED FAIL (the form the lead ordered of the land badges, Dec 10, 2026, 10:13 AM MT, sm29: "a plain red cannot
  // ride in a round ... make it an expected fail with a row in the list of skips under the kit builder"). MEASURED: on
  // both phones every light icon of the hand is drawn larger than the tool's picture is cut. NO NEW FINDING: the kit's
  // own table lists the three files as drawn over their cut in a judged window (assets-src/ui-kit/BASE-TABLE.md, the
  // rows of kit/icon.reroll.png, kit/icon.banish.png, kit/icon.hold.png, STATED there by the kit's script); the
  // keeper's row O1401 is that list. PICK (mine, rule 24; no line of the plan): the same rule as the land badges of
  // the row O2051, so the sample's line has a measure that turns when the cure lands. The cure is the kit's builder's
  // and the lead's; none is made here. Its owner takes the mark and the row of tests/tools/skips.list.ts out in the
  // sha of the cure.
  it.fails('EXPECTED FAIL level_up.133 (pipeline/art/ui_kit.trim.mjs, a picture drawn soft in no judged window; the cure is the kit builder\'s, not ordered): no light icon of the hand is drawn larger than it is cut in a judged window', () => {
    const read = walked();
    expect(read.places.filter((p) => p.scale > AS_CUT + FINE).map((p) => `${p.family}: ${p.file}: ${p.icon} at ${fix(p.scale)}`)).toEqual([]);
  }, WALK_MS);

  it('the expected fail above fails by its measure: every light icon laid has a scale, and on the computer and the iPad none is drawn larger than it is cut', () => {
    const read = walked();
    expect(read.places.filter((p) => !Number.isFinite(p.scale)).map((p) => `${p.file}: ${p.icon}`), 'light icons laid with no scale').toEqual([]);
    const soft = FAMILIES.filter((family) => read.places.some((p) => p.family === family && p.scale > AS_CUT + FINE));
    console.log(`${LINE}: the windows where a light icon is drawn larger than it is cut: ${soft.join(', ')}; at most ${fix(Math.max(...read.places.map((p) => p.scale)))}`);
    expect(soft.filter((family) => !family.endsWith(PHONE)), 'windows that are no phone and draw a light icon larger than cut').toEqual([]);
  }, WALK_MS);
});
