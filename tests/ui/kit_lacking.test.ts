// KIT'S MEASURE OF WHAT IS LACKING (the lead's order of Dec 3, 2026, 8:56 AM MT): every part a carried layout
// names that the kit's register holds no row for, with how many elements name it and on how many screens; and
// every state of a part that has a row, which the row names no part for (drawn as the part itself). A reported
// number, not a red: the plain plate is the honest sign that a piece is missing, so nothing here fails on a count.
//   PRINT_LACKING=1 npx vitest run tests/ui/kit_lacking.test.ts
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readRegister } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';

const LAYOUTS = 'src/ui/layouts/';
const REGISTER = 'public/assets/ui/kit/register.json';

interface Tally { elements: number; screens: Set<string> }
interface Lacking { named: number; drawn: number; parts: Map<string, Tally>; states: Map<string, Tally> }

function add(into: Map<string, Tally>, name: string, screen: string): void {
  const row = into.get(name) ?? { elements: 0, screens: new Set<string>() };
  row.elements += 1;
  row.screens.add(screen);
  into.set(name, row);
}

function measure(): Lacking {
  const { register } = readRegister(JSON.parse(readFileSync(REGISTER, 'utf8')));
  const found: Lacking = { named: 0, drawn: 0, parts: new Map(), states: new Map() };
  const walk = (elements: readonly LayoutElement[], screen: string): void => {
    for (const el of elements) {
      if (el.part !== undefined) {
        found.named += 1;
        const row = register.parts[el.part]; // the painter's own look-up (kit-register.ts `rowOf`): no row, the stand-in
        if (row === undefined) add(found.parts, el.part, screen);
        else {
          found.drawn += 1;
          if (el.state !== undefined && row.states?.[el.state] === undefined) add(found.states, `${el.part} | ${el.state}`, screen);
        }
      }
      walk(el.children ?? [], screen);
    }
  };
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    for (const name of readdirSync(`${LAYOUTS}${screen}`).filter((n) => n.endsWith('.json')).sort()) {
      walk((JSON.parse(readFileSync(`${LAYOUTS}${screen}/${name}`, 'utf8')) as LayoutFile).elements, screen);
    }
  }
  return found;
}

const lines = (rows: Map<string, Tally>): string[] =>
  [...rows].sort((a, b) => b[1].elements - a[1].elements || a[0].localeCompare(b[0])).map(([name, t]) => `${t.elements}\t${t.screens.size}\t${name}`);

describe('the kit: what the carried layouts name and the register lacks', () => {
  it('counts every part with no row and every state with no part, and says them when asked', () => {
    const found = measure();
    const lacking = [...found.parts.values()].reduce((n, t) => n + t.elements, 0);
    expect(found.named).toBe(found.drawn + lacking);
    const { register } = readRegister(JSON.parse(readFileSync(REGISTER, 'utf8')));
    for (const name of found.parts.keys()) expect(register.parts[name], name).toBeUndefined();
    if (process.env['PRINT_LACKING'] !== undefined) {
      console.log([
        `elements that name a part: ${found.named}; drawn by a row: ${found.drawn}; with no row (the stand-in): ${lacking}`,
        `parts with no row: ${found.parts.size} (elements, screens, part)`, ...lines(found.parts),
        `states of a part with a row, no part named for the state: ${found.states.size} (elements, screens, part | state)`, ...lines(found.states),
      ].join('\n'));
    }
  }, 120_000);
});
