// THE TABLE OF THE FRAMES' FACES IS OF THE PICTURES THE TREE SHIPS (the lead's terms of Dec 8, 2026, 10:28 AM MT:
// every figure from the made table, none typed; his ruling of Dec 6, 2026, 4:12 PM MT on a made table: "one test
// holds your table to the pack record, row by row, as the part-edges test holds its rows to the register").
//
// src/ui/binders/g2/frame-face.json is made by tests/ui/binders/frame-face.py from the kit's pictures
// (public/assets/ui/kit). A row holds the file, the size and the sha256 of the picture it was read from. A
// picture painted anew (another sha256), a row of no frame of the register, or a rim that reaches past the
// frame's corner slices (where it would be stretched with the middle and not laid at the corners' scale, as
// src/ui/binders/g2/row-ink.ts `layStack` reckons it) turns this test red till the script is run again.
// No word and no number of the game is typed here.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import faces from '../../../src/ui/binders/g2/frame-face.json';
import { COMMITTED, addressOf } from '../../../src/ui/kit-register';

interface Row { file: string; size: [number, number]; sha256: string; face: [number, number] }
const ROWS = Object.entries((faces as unknown as { parts: Record<string, Row> }).parts);
const NONE = [].length;

describe('the table of the frames\' faces is read from the pictures the tree ships', () => {
  it('every row is a frame of the register, and holds the file, the size and the sha256 of the picture the tree ships', () => {
    const faults = ROWS.flatMap(([name, row]) => {
      const part = COMMITTED.parts[name];
      if (part === undefined || part.kind !== 'frame' || part.slice === undefined) return [`${name}: no frame of the register`];
      const out: string[] = [];
      if (row.file !== part.file) out.push(`${name}: the table was read from ${row.file}, the register names ${part.file}`);
      if (row.size.join(' x ') !== part.size.join(' x ')) out.push(`${name}: the table says ${row.size.join(' x ')}, the register ${part.size.join(' x ')}`);
      const sha = createHash('sha256').update(readFileSync(new URL(`../../../public/${addressOf(part.file)}`, import.meta.url))).digest('hex');
      if (row.sha256 !== sha) out.push(`${name}: the table was read from ${row.sha256}, the tree ships ${sha}`);
      return out;
    });
    console.log(`frame-face: ${ROWS.length} rows in the table, ${faults.length} faults${faults.map((f) => `\n  ${f}`).join('')}`);
    expect(ROWS.length).toBeGreaterThan(NONE);
    expect(faults).toEqual([]);
  });

  it('the rim of every row lies in the frame\'s corner slices, top and foot, and is some rows high', () => {
    const faults = ROWS.flatMap(([name, row]) => {
      const cut = COMMITTED.parts[name]?.slice;
      if (cut === undefined) return [`${name}: no slices`];
      const [top, foot] = row.face;
      return [
        ...(top > NONE && top <= cut.top ? [] : [`${name}: the top rim is ${top} rows, the top slice ${cut.top}`]),
        ...(foot > NONE && foot <= cut.bottom ? [] : [`${name}: the foot rim is ${foot} rows, the foot slice ${cut.bottom}`]),
      ];
    });
    expect(faults).toEqual([]);
  });
});
