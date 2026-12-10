// THE TABLE OF THE PARTS' EDGES IS OF THE PICTURES THE GAME DRAWS (the lead's order of Dec 6, 2026, 9:22 AM MT:
// "every part of src/ui/part-edges.json holds the size the register gives its picture").
//
// src/ui/part-edges.json is made by tests/ui/fit/part-edges.py from the pictures of public/assets/ui/kit, in each
// picture's OWN pixels. A plate laid in slices is drawn at the scale of the picture the register names
// (src/ui/strip-words.ts `faceRows`), so a row of the table read from an older picture of another size stands at
// the wrong height: on the round's joined head 797e7172 the ribbon's picture (section.strip.iron.webp, made
// anew by the kit at another size) stood under rows of the old one, and the names on the chest's cards stood
// 1 to 2 px lower than their plate's lit face lets them (the sixth reader's table 14, rows C25, P25, C26, P26).
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { COMMITTED } from '../../src/ui/kit-register';
import edges from '../../src/ui/part-edges.json';

describe('the table of the parts\' edges is read from the pictures the register names', () => {
  it('every part of the table holds the size the register gives its picture', () => {
    const table = edges.parts as Record<string, { size: number[] }>;
    const parts = COMMITTED.parts as unknown as Record<string, { size?: number[] } | undefined>;
    const names = Object.keys(table);
    const faults = names.flatMap((name) => {
      const given = parts[name]?.size;
      if (given === undefined) return [`${name}: the register gives its picture no size`];
      return given.join(' x ') === table[name]!.size.join(' x ') ? [] : [`${name}: the table says ${table[name]!.size.join(' x ')}, the register ${given.join(' x ')}`];
    });
    console.log(`part edges: ${names.length} parts in the table, ${faults.length} not of the register's size${faults.length > 0 ? `\n  ${faults.join('\n  ')}` : ''}`);
    expect(names.length).toBeGreaterThan(0);
    expect(faults, faults.join('\n')).toEqual([]);
  });
});
