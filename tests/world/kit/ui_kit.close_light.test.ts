// THE CLOSE MARK IN A LIGHT INK FOR A DARK BOX (KIT 85).
//
// KIT 82's fault 5: `icon.close` is a dark mark, and the carried layouts of the Resume panel's pop-up and of the
// abandon prompt lay it on the kit's dark icon box, where it is nearly lost; on the gold tool buttons it reads.
// The lead, Dec 6, 2026, 2:32 PM MT: "icon.close.light, a copy by code in the light ink of icon.hold.light, red
// first: YES, build it for the round after T53; the apps builder binds it on dark boxes."
//
// Held here: the register's row (a copy of the dark mark's own picture, drawn in one ink, the ink the kit's other
// light copies carry), and in numbers why it is owed: on every ground a carried layout lays the close mark on
// where the dark mark is under the floor, the light ink is at the floor or over it. No colour and no floor is
// typed: the ink is the register's, the faces are read off the kit's pictures, the floor is rules.json's by name.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAYOUTS, ROOT, build } from '../../../pipeline/art/ui_kit.mjs';
import { coloursOf, facesOf, ratio } from '../../../pipeline/art/ui_kit.contrast.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;
/** The dark mark, its light copy, and the light copy whose ink it carries (the lead's words, above). */
const DARK = 'icon.close';
const LIGHT = 'icon.close.light';
const INK_OF = 'icon.hold.light';

type Row = { file: string; size: [number, number]; frame?: unknown; copy_of?: string; ink?: boolean; ink_colour?: string };
type Element = { part?: string; icon?: string; children?: Element[] };
type Face = { colour: [number, number, number] | null; why: string };
const made = build(ROOT) as { register: { parts: Record<string, Row> }; files: Map<string, Uint8Array>; faults: string[] };
const parts = made.register.parts;
const rules = JSON.parse(readFileSync(join(ROOT, 'src/data/ui/rules.json'), 'utf8')) as { contrast: { large: number } };
/** An icon is judged as a large glyph: the floor the rules name `large`. */
const FLOOR = rules.contrast.large;

/** The parts of the kit a carried layout lays the dark close mark on: the nearest plate over each asking of it. */
function grounds(): string[] {
  const found = new Set<string>();
  const walk = (el: Element, over: string | undefined): void => {
    const part = el.part ?? over;
    if (el.icon === DARK && part !== undefined) found.add(part);
    for (const child of el.children ?? []) walk(child, part);
  };
  const root = join(ROOT, LAYOUTS as string);
  for (const screen of readdirSync(root, { withFileTypes: true })) {
    if (!screen.isDirectory()) continue;
    for (const file of readdirSync(join(root, screen.name))) {
      if (!file.endsWith('.json')) continue;
      const layout = JSON.parse(readFileSync(join(root, screen.name, file), 'utf8')) as { elements?: Element[] };
      for (const el of layout.elements ?? []) walk(el, undefined);
    }
  }
  return [...found].sort();
}

describe('the close mark in a light ink for a dark box', { timeout: READS_MS }, () => {
  it('the register holds the light copy: the dark mark\'s own picture, drawn in the ink of the kit\'s other light copies', () => {
    expect(made.faults).toEqual([]);
    const dark = parts[DARK], light = parts[LIGHT], other = parts[INK_OF];
    expect(dark, DARK).toBeDefined();
    expect(other?.ink_colour, INK_OF).toBeDefined();
    expect(light, `${LIGHT}: the register holds no such row`).toBeDefined();
    expect(light!.copy_of).toBe(DARK);
    expect(light!.file).toBe(dark!.file);
    expect(light!.size).toEqual(dark!.size);
    expect(light!.frame).toEqual(dark!.frame);
    expect(light!.ink).toBe(true);
    expect(light!.ink_colour).toBe(other!.ink_colour);
  });

  it('where the dark mark is under the floor on a ground the layouts lay it on, the light ink is at the floor or over it', () => {
    const faces = facesOf(made) as Map<string, Face>;
    const mark = faces.get(DARK)!.colour;
    expect(mark, `${DARK}: the middle of its picture`).not.toBeNull();
    const ink = coloursOf(parts[LIGHT]?.ink_colour ?? parts[INK_OF]!.ink_colour!)[0]!;
    const on = grounds();
    expect(on.length).toBeGreaterThan(1);
    const lost: string[] = [];
    for (const name of on) {
      const face = faces.get(name)?.colour ?? null;
      expect(face, `${name}: its face`).not.toBeNull();
      if (ratio(mark!, face!) >= FLOOR) continue;
      lost.push(name);
      expect(ratio(ink, face!), `${name}: the light ink on its face`).toBeGreaterThanOrEqual(FLOOR);
    }
    // The fault in numbers: there is such a ground, and not every ground is one (on the gold the dark mark stays).
    expect(lost.length).toBeGreaterThan(0);
    expect(lost.length).toBeLessThan(on.length);
  });

  it('the register as it ships under public/ holds the same row', () => {
    const shipped = (JSON.parse(readFileSync(join(ROOT, 'public/assets/ui/kit/register.json'), 'utf8')) as { parts: Record<string, Row> }).parts;
    expect(shipped[LIGHT], `${LIGHT} (run pipeline/art/ui_kit.mjs)`).toEqual(parts[LIGHT]);
    expect(shipped[LIGHT]).toBeDefined();
  });
});
