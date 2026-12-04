// The words of a text drawn in another colour (the lead's ruling of Dec 4, 2026, 5:09 AM MT; the record:
// research/round7/compose/compose.py l.955 to l.956, every place a string of the element's `hl` stands is
// drawn in its `hl_color`; SCHEMA.md l.138). The painter finds the runs of the drawn lines the strings cover
// (`litRuns`) and the bands of the word's canvas their letters lie in (`litBands`), both of src/ui/lit.ts. The words, widths and
// sizes of this file are made up: no word and no number of the game.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { NBSP, WJ } from '../../src/ui/own-words';
import { litBands, litRuns, type Run } from '../../src/ui/lit';

const [A, B, C, D] = ['alpha', 'beta', 'gamma', 'delta'] as const;
const SP = ' ';

describe('the runs of the lines that the strings cover', () => {
  it('a string at a line\'s end, in its middle and at its beginning is the run of its own letters', () => {
    expect(litRuns([[A, B].join(SP)], [B])).toEqual<Run[]>([{ line: 0, from: A.length + 1, to: A.length + 1 + B.length }]);
    expect(litRuns([[A, B, C].join(SP)], [B])).toEqual<Run[]>([{ line: 0, from: A.length + 1, to: A.length + 1 + B.length }]);
    expect(litRuns([[A, B].join(SP)], [A])).toEqual<Run[]>([{ line: 0, from: 0, to: A.length }]);
  });

  it('a string on a later line is a run of that line', () => {
    expect(litRuns([[A, B].join(SP), [C, D].join(SP)], [D])).toEqual<Run[]>([{ line: 1, from: C.length + 1, to: C.length + 1 + D.length }]);
  });

  it('every place a string stands is a run, and every string of the list', () => {
    const line = [A, B, A, C].join(SP);
    expect(litRuns([line], [A])).toEqual<Run[]>([{ line: 0, from: 0, to: A.length }, { line: 0, from: line.indexOf(A, 1), to: line.indexOf(A, 1) + A.length }]);
    expect(litRuns([line, D], [C, D])).toEqual<Run[]>([{ line: 0, from: line.indexOf(C), to: line.length }, { line: 1, from: 0, to: D.length }]);
  });

  it('a string of two words whose space the lines break at is a run on each line, without the space', () => {
    expect(litRuns([[A, B].join(SP), [C, D].join(SP)], [[B, C].join(SP)])).toEqual<Run[]>([{ line: 0, from: A.length + 1, to: A.length + 1 + B.length }, { line: 1, from: 0, to: C.length }]);
  });

  it('a no-break space in the line is read as the string\'s space, and a word joiner as nothing: the run holds them', () => {
    const glued = [A, B + NBSP + C].join(SP);
    expect(litRuns([glued], [[B, C].join(SP)])).toEqual<Run[]>([{ line: 0, from: A.length + 1, to: glued.length }]);
    const joined = [A, B.slice(0, 2) + WJ + B.slice(2)].join(SP);
    expect(litRuns([joined], [B])).toEqual<Run[]>([{ line: 0, from: A.length + 1, to: joined.length }]);
    expect(litRuns([[A, B, C].join(SP)], [B + NBSP + C])).toEqual<Run[]>([{ line: 0, from: A.length + 1, to: [A, B, C].join(SP).length }]);
  });

  it('two strings that meet or lie over one another are one run', () => {
    const line = [A, B, C].join(SP);
    expect(litRuns([line], [[A, B].join(SP), [B, C].join(SP)])).toEqual<Run[]>([{ line: 0, from: 0, to: line.length }]);
  });

  it('a string that stands nowhere, an empty string and an empty list are no run', () => {
    expect(litRuns([[A, B].join(SP)], [C])).toEqual([]);
    expect(litRuns([[A, B].join(SP)], ['', WJ])).toEqual([]);
    expect(litRuns([[A, B].join(SP)], [])).toEqual([]);
    expect(litRuns([], [A])).toEqual([]);
  });
});

describe('the bands of the word\'s canvas the runs\' letters lie in', () => {
  // A made-up face: every letter and every space as wide as WIDE; a line as tall as TALL; a canvas ROOM wide.
  const WIDE = 10;
  const TALL = 24;
  const ROOM = 400;
  const PAD = 3;
  const wide = (lines: readonly string[]) => (line: number, upTo: number) => Math.min(upTo, lines[line]!.length) * WIDE;
  const laid = (lines: readonly string[], left: readonly number[] = lines.map(() => 0), spacing = 0) => ({ lines, wide: wide(lines), left: (line: number) => left[line] ?? 0, lineHeight: TALL, spacing, pad: PAD, width: ROOM, height: lines.length * TALL + PAD * 2 });

  it('a run between two spaces is cut at the middle of each space; its band is its line, top to foot', () => {
    const lines = [[A, B, C].join(SP)];
    const from = A.length + 1;
    const to = from + B.length;
    expect(litBands([{ line: 0, from, to }], laid(lines))).toEqual([{ x: PAD + (from - 1) * WIDE + WIDE / 2, y: 0, width: (B.length + 1) * WIDE, height: TALL + PAD * 2 }]);
  });

  it('a run from its line\'s beginning reaches the canvas\'s left edge, a run to its line\'s end the right edge', () => {
    const lines = [[A, B].join(SP), [C, D].join(SP)];
    const [first, last] = litBands([{ line: 0, from: A.length + 1, to: lines[0]!.length }, { line: 1, from: 0, to: C.length }], laid(lines));
    expect(first).toEqual({ x: PAD + A.length * WIDE + WIDE / 2, y: 0, width: ROOM - (PAD + A.length * WIDE + WIDE / 2), height: PAD + TALL });
    expect(last).toEqual({ x: 0, y: PAD + TALL, width: PAD + C.length * WIDE + WIDE / 2, height: TALL + PAD });
  });

  it('a line that begins further right (a centred or a right line) carries its runs with it', () => {
    const lines = [[A, B, C].join(SP)];
    const from = A.length + 1;
    const SHIFT = 70;
    const [band] = litBands([{ line: 0, from, to: from + B.length }], laid(lines, [SHIFT]));
    expect(band!.x).toBe(PAD + SHIFT + (from - 1) * WIDE + WIDE / 2);
    expect(band!.width).toBe((B.length + 1) * WIDE);
  });

  it('a run that meets a letter and no space is cut half the letter spacing after the letter before it', () => {
    const lines = [A + B + C];
    const SPACING = 4;
    const [band] = litBands([{ line: 0, from: A.length, to: A.length + B.length }], laid(lines, [0], SPACING));
    expect(band!.x).toBe(PAD + A.length * WIDE + SPACING / 2);
    expect(band!.width).toBe(B.length * WIDE);
  });

  it('a middle line of three is its own height; no run is no band', () => {
    const lines = [A, B, C];
    expect(litBands([{ line: 1, from: 0, to: B.length }], laid(lines))).toEqual([{ x: 0, y: PAD + TALL, width: ROOM, height: TALL }]);
    expect(litBands([], laid(lines))).toEqual([]);
  });
});
