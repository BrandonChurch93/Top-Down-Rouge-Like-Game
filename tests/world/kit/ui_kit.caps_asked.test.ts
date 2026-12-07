// EVERY CAP A CARRIED LAYOUT ASKS IS A ROW OF THE REGISTER (KIT 93; the mapper's O1713).
//
// The first lesson of a ride, "Hold to ride", shows for a controller the left stick with its letter on it
// (src/ui/layouts/teach_captions/teach_ride_controller*: `"part": "cap.stick"`). The register held no row of that
// name, so the painter drew the plain dark plate that is the sign of a missing piece: MEASURED on four stills of
// main d76bc4f5 on Dec 6, 2026, 5:21 PM MT, in all four windows; a fault a player with a controller meets in the
// first minute. The record paints the piece (references/kit/kit_parts.json, `cap.stick`: "Stick-top cap (left
// stick, right stick), blank; direction arrows by code"); the kit had not taken it, because no carried layout
// asked it when the caps were taken (KIT 6).
//
// Held here, for every cap and not the stick alone: a part of the caps' family that a carried layout names is a
// row of the register, a painted piece whose file is in the pack. No name of a cap is typed: the layouts say
// which are asked.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAYOUTS, ROOT, build } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit and the carried files: a named limit of its own in ms, not the
 * runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;
/** The family of the caps, as the record names its parts (references/kit/kit_parts.json: `cap.round`,
 * `cap.bumper`, `cap.trigger`, `cap.small`, `cap.stick`, `cap.dpad`). */
const FAMILY = 'cap.';

type Row = { file: string; kind?: string; copy_of?: string };
type Element = { part?: string; children?: Element[] };
const made = build(ROOT) as { register: { parts: Record<string, Row>; by_code: Record<string, unknown> }; files: Map<string, Uint8Array>; faults: string[] };

/** The parts of a family the carried layouts name (every part where the family is the empty word), each with the
 * screens whose files do. */
function asked(family = FAMILY): Map<string, Set<string>> {
  const found = new Map<string, Set<string>>();
  const root = join(ROOT, LAYOUTS as string);
  for (const screen of readdirSync(root, { withFileTypes: true })) {
    if (!screen.isDirectory()) continue;
    const walk = (el: Element): void => {
      if (typeof el.part === 'string' && el.part.startsWith(family)) found.set(el.part, (found.get(el.part) ?? new Set<string>()).add(screen.name));
      for (const child of el.children ?? []) walk(child);
    };
    for (const file of readdirSync(join(root, screen.name))) {
      if (!file.endsWith('.json')) continue;
      const layout = JSON.parse(readFileSync(join(root, screen.name, file), 'utf8')) as { elements?: Element[] };
      for (const el of layout.elements ?? []) walk(el);
    }
  }
  return found;
}

describe('every cap a carried layout asks is a row of the register', { timeout: READS_MS }, () => {
  const caps = asked();

  it('the carried layouts ask caps, and the kit is built with no fault', () => {
    expect(made.faults).toEqual([]);
    expect(caps.size).toBeGreaterThan(0);
  });

  it('no cap that is asked lacks its row: the painter draws no plain dark plate for one', () => {
    const lacking = [...caps].filter(([name]) => made.register.parts[name] === undefined && made.register.by_code[name] === undefined)
      .map(([name, screens]) => `${name}: no row of the register; asked by ${[...screens].sort().join(', ')}`);
    expect(lacking).toEqual([]);
  });

  it('each such row is a painted piece whose picture is a file of the pack', () => {
    const told: string[] = [];
    for (const [name] of caps) {
      const row = made.register.parts[name];
      if (row === undefined) continue; // said by the test above
      if (!made.files.has(row.file)) told.push(`${name}: its file ${row.file} is not in the pack`);
    }
    expect(told).toEqual([]);
  });
});

// AND NOT THE CAPS ALONE (KIT 95): the stick's cap had no row because the kit takes a part of a screen outside its
// order only by name (pipeline/art/ui_kit.mjs `AHEAD`), and nothing held that every name a carried layout writes
// is taken. Held here for every part of every carried layout: a row of the register, painted or drawn by code.
// Green when it was written (MEASURED on the kit built with cap.stick: 0 parts with no row); it turns red on the
// day a layout is carried that names a part the kit has not taken, before a player meets the plate.
describe('every part a carried layout names is a row of the register', { timeout: READS_MS }, () => {
  const parts = asked('');

  it('no part that is named lacks its row', () => {
    expect(parts.size).toBeGreaterThan(caps_count());
    const lacking = [...parts].filter(([name]) => made.register.parts[name] === undefined && made.register.by_code[name] === undefined)
      .map(([name, screens]) => `${name}: no row of the register; named by ${[...screens].sort().join(', ')}`);
    expect(lacking).toEqual([]);
  });
});

/** How many caps the carried layouts name: the parts are more than the caps alone. */
function caps_count(): number {
  return asked().size;
}
