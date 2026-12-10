// THE FACE OF A FRAME, THE WORDS OF A ROW OVER ITS SLIDER AND THE LABEL OF A ROW OVER ITS SWITCH (src/ui/frame-faces.json, made by
// tests/ui/frame-faces.py; src/ui/strip-words.ts `frameRows` and the pass of `capsOnPlates` that reads it).
//
// The rule of the lead (Dec 7, 2026, 1:00 PM MT), for Brandon's first point of Dec 5 ("Pretty much everything is
// misaligned inside of its container"): "every word judged on a container stands with the middle of its capitals body
// within 2 px of the middle of the painted face of its container, up and down and across"; his ruling (C) of 1:05 PM:
// "a word that shares its plate with a picture stands in the middle of the room the picture leaves; that room is its
// container". MEASURED on the built page of a1e435a4, Dec 8, 2026 (upright phone, Settings): the label and the value
// of a row over its slider stood 13.2 px high between the row's painted top and the knob at Text 100, and up to 35.2
// at Text 150. The table of the parts' edges tells no face of a frame, so the row's painted top is read here.
//
// No word and no number of the game is typed: the rows are found by their shape in the carried files.
import './fit/limit-files';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { TOGGLE_TRACK } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import faces from '../../src/ui/frame-faces.json';
import { COMMITTED, lay } from '../../src/ui/kit-register';
import { capsOf, frameRows } from '../../src/ui/strip-words';
import { everyFile } from './binders/screens3_helpers';
import { composed, ready } from './warning-walk';

/** A test that reads a carried table, the kit's pictures or every carried file of a screen. */
const LIMIT_MS = 60_000;
/** Whether python3 with Pillow answers here (the script that reads the kit's pictures needs both). */
const PILLOW = spawnSync('python3', ['-c', 'import PIL'], { encoding: 'utf8' }).status === 0;
/** The screens whose lists hold rows of sliders: the Settings, and the notices shown over them. */
const SCREENS = ['settings', 'save_notices'];
/** The parts of a bar, by the beginning of their names (src/ui/strip-words.ts `BAR_PARTS`). */
const BAR = 'bar.';
/** How near two middles are that are one: the carry's half unit is far over it. */
const HAIR_PX = 0.01;
const HALF = 2;
type Thing = Exclude<Item, { kind: 'text' }>;
type Word = Item & { kind: 'text' };
const middle = (r: { y: number; height: number }): number => r.y + r.height / HALF;
const holds = (outer: Thing, inner: Item): boolean => {
  const [x, y] = [inner.rect.x + inner.rect.width / HALF, middle(inner.rect)];
  return x >= outer.rect.x && x <= outer.rect.x + outer.rect.width && y >= outer.rect.y && y <= outer.rect.y + outer.rect.height;
};

describe('the table of the frames\' faces is read from the pictures the register names', () => {
  it.skipIf(!PILLOW)('the carried table is what the script reads from the kit\'s own pictures', () => {
    const said = spawnSync('python3', [fileURLToPath(new URL('./frame-faces.py', import.meta.url)), '--check'], { encoding: 'utf8' });
    expect(`${said.status} ${said.stdout.trim()}`).toMatch(/^0 src\/ui\/frame-faces\.json: \d+ frames, as the pictures tell them\.$/);
  }, LIMIT_MS);

  it('every frame of the table holds the size the register gives its picture', () => {
    const table = faces.parts as Record<string, { size: number[] }>;
    const parts = COMMITTED.parts as unknown as Record<string, { size?: number[] } | undefined>;
    const faults = Object.keys(table).filter((name) => parts[name]?.size?.join(' x ') !== table[name]!.size.join(' x '));
    expect(Object.keys(table).length).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  }, LIMIT_MS);
});

describe('the words of a row over its slider, on every carried file of the Settings and of the notices over them', () => {
  it('the words laid by their capitals on such a row stand, taken together, with their middle on the middle between the row\'s painted top and the knob\'s top', async () => {
    await ready();
    const faults: string[] = [];
    let rows = 0;
    let files = 0;
    for (const screen of SCREENS) {
      for (const c of everyFile(screen)) {
        files += 1;
        const items = composed(c.file);
        items.forEach((row, on) => {
          if (row.kind === 'text' || row.piece === undefined) return;
          const face = frameRows(lay(COMMITTED, row.piece, row.rect), row.rect);
          if (face === null) return;
          // What stands on the row: every thing drawn after it with its middle on it.
          const onRow = (it: Item, i: number): boolean => i > on && holds(row, it);
          const pieces = items.filter((it, i): it is Thing => it.kind !== 'text' && it.piece !== undefined && it.alpha > 0 && onRow(it, i));
          const knobs = pieces.filter((p) => !p.piece!.part.startsWith(BAR));
          const knob = knobs[0];
          if (knob === undefined || knobs.length !== 1 || !pieces.some((p) => p.piece!.part.startsWith(BAR) && holds(p, knob))) return;
          const words = items.filter((it, i): it is Word => it.kind === 'text' && it.alpha > 0 && onRow(it, i));
          // A row over its slider: every word over the knob's top (a label beside its slider stands on the knob's rows).
          if (words.length === 0 || words.some((w) => middle(w.rect) >= knob.rect.y)) return;
          const room = (face.top + knob.rect.y) / HALF;
          const lines = words.filter((w) => w.caps === true && (w.told?.length ?? 1) === 1);
          const blocks = words.filter((w) => !lines.includes(w));
          let off: number | null = null;
          if (blocks.length === 0) {
            // Words of one line, side by side or one over the other: their capitals taken together, the highest top to the lowest baseline.
            const ends = lines.map((w) => { const caps = capsOf(w.sizePx, w.weight) ?? 0; return [middle(w.rect) - caps / HALF, middle(w.rect) + caps / HALF] as const; });
            off = (Math.min(...ends.map(([top]) => top)) + Math.max(...ends.map(([, base]) => base))) / HALF - room;
          } else {
            // A block's ink is the pass's own to tell: the word of one line beside it, in a box as high as the block's, stands on the middle of the block's ink.
            const beside = lines.find((w) => blocks.every((block) => Math.abs(block.rect.height - w.rect.height) <= HAIR_PX));
            if (beside !== undefined) off = middle(beside.rect) - room;
          }
          if (off === null) return;
          rows += 1;
          if (Math.abs(off) > HAIR_PX) faults.push(`${screen}/${c.moment}${c.size} ${c.family}: "${words.map((w) => w.text).join(' + ')}" stands ${off.toFixed(2)} px off the middle of its room`);
        });
      }
    }
    console.log(`frame-faces: ${files} files, ${rows} rows over a slider, ${faults.length} off${faults.slice(0, 8).map((f) => `\n  ${f}`).join('')}`);
    expect(rows).toBeGreaterThan(0);
    expect(faults, faults.slice(0, 8).join('\n')).toEqual([]);
  }, LIMIT_MS);
});

// MEASURED on the built page of 230a272bf over main 988badfcc, Dec 9, 2026, 11:44 AM MT (upright phone, Settings, Text 125 and 150): a toggle's row whose label
// takes a line of its own over its value and its switch stood 2.2 to 2.7 px high on the row's painted face, read as one group (the lead's ruling of Dec 9, 2026,
// 6:47 AM MT: "The lines and a picture that stands over them, or beside one of them and taller, are ONE GROUP, and the group is what stands in the middle").
describe('the label of a row over its switch, on every carried file of the Settings and of the notices over them', () => {
  it('the group, from the capitals\' top of a label of one line to the switch\'s foot, stands with its middle on the middle of the row\'s painted face', async () => {
    await ready();
    const faults: string[] = [];
    let rows = 0;
    let blocks = 0;
    let files = 0;
    for (const screen of SCREENS) {
      for (const c of everyFile(screen)) {
        files += 1;
        const items = composed(c.file);
        items.forEach((row, on) => {
          if (row.kind === 'text' || row.piece === undefined) return;
          const face = frameRows(lay(COMMITTED, row.piece, row.rect), row.rect);
          if (face === null) return;
          const onRow = (it: Item, i: number): boolean => i > on && holds(row, it);
          const pieces = items.filter((it, i): it is Thing => it.kind !== 'text' && it.piece !== undefined && it.alpha > 0 && onRow(it, i));
          const tracks = pieces.filter((p) => p.piece!.part === TOGGLE_TRACK);
          const track = tracks[0];
          if (track === undefined || tracks.length !== 1) return;
          const words = items.filter((it, i): it is Word => it.kind === 'text' && it.alpha > 0 && onRow(it, i));
          // The label over the switch: a word whose middle stands over the switch's top (the value stands beside the switch, on its rows).
          const over = words.filter((w) => middle(w.rect) < track.rect.y);
          if (over.length === 0) return;
          if (over.some((w) => w.caps !== true || (w.told?.length ?? 1) !== 1)) { blocks += 1; return; }
          const head = Math.min(...over.map((w) => middle(w.rect) - (capsOf(w.sizePx, w.weight) ?? 0) / HALF));
          const off = (head + track.rect.y + track.rect.height) / HALF - (face.top + face.foot) / HALF;
          rows += 1;
          if (Math.abs(off) > HAIR_PX) faults.push(`${screen}/${c.moment}${c.size} ${c.family}: "${words.map((w) => w.text).join(' + ')}" stands ${off.toFixed(2)} px off the middle of its row's face`);
        });
      }
    }
    console.log(`frame-faces: ${files} files, ${rows} rows of a label of one line over a switch, ${faults.length} off; ${blocks} rows of a label of more lines, read on the built page${faults.slice(0, 8).map((f) => `\n  ${f}`).join('')}`);
    expect(rows).toBeGreaterThan(0);
    expect(faults, faults.slice(0, 8).join('\n')).toEqual([]);
  }, LIMIT_MS);
});
