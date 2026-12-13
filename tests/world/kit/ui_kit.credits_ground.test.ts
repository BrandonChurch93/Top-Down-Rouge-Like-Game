// KIT 189, THE MENU LANDSCAPE BEHIND THE CREDITS OPENED FROM A MENU (the lead's kt100 (3) of Dec 12, 2026: "the kept
// menu landscape"; "where an approved Round picture holds the thing it is cut and laid and nothing is painted anew").
//
// The carried layouts of the Credits hold, on the moment opened from Settings out of a menu, a ground of their own
// name, `PLACEHOLDER backdrop owed: the menu landscape` (research/round7/compose/STAND-INS.md l.371: "credits 76 |
// The menu's landscape | `from_settings`, all four shapes | A marked ground under black 60% ... Art owed, not kit:
// the scene behind Settings"). The scene behind Settings IS the kept menu landscape, which the kit holds already as
// the Title's painting, one row a family (KIT 120; game-plan/SCREENS-menus.md l.496: "Title, Settings and save
// states | Use the kept menu landscape"; l.590: "Credits open from Settings only, wherever Settings was opened
// (LR457)"). Nothing is painted: the name stands for `art.title.<family>` of its file's own family. Held here:
//   - where the name stands in the carried layouts (the Credits alone, that one moment, every family);
//   - the kit names it (`CREDITS_GROUND_AT`), in a place of its own: in none of the lists the app holds equal to
//     its own (STOOD_FOR, TITLE_STOOD_FOR, EVERY_STOOD_FOR, LANDSCAPE_STOOD_FOR);
//   - it stands for the painting of the file's family, and for nothing with a part or in a file of no family;
//   - the register says the Credits ask the painting;
//   - THE HOLD DOES NOT MOVE: the Credits can stand over a ride (OVER_A_RUN), and the painting stays `menus`: the
//     ground is asked and never held by a ride (the kit's `isLandscape`), as behind Settings.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';

const { HOLDS, LAYOUTS, OVER_A_RUN, ROOT, STOOD_FOR, TITLE_STOOD_FOR, EVERY_STOOD_FOR, LANDSCAPE_STOOD_FOR, build, holdsOf, stoodFor } = kitScript;
/** Read as it stands, so that the file fails in its tests and not at its head while the name is not there. */
const script = kitScript as unknown as { CREDITS_GROUND_AT?: string; isLandscape?: (e: El) => boolean };

/** The limit of a test that reads carried files (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
/** What the layouts' own tool names the ground of the Credits (STAND-INS.md l.371: `w.backdrop(S, owed='the menu landscape')`). */
const GROUND = 'PLACEHOLDER backdrop owed: the menu landscape';
const SCREEN = 'credits';
const MOMENT = 'from_settings';

type El = { name?: string; part?: string; children?: El[] };
type Part = { file: string; hold?: string; asked_by?: string[] };
type Over = { screen: string; moments?: string[] };

const read = (path: string): unknown => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
const FAMILIES = Object.keys((read('src/data/ui/rules.json') as { shapes: Record<string, unknown> }).shapes);
const rowName = (family: string) => `art.title.${family}`;
const made = build(ROOT) as { register: { parts: Record<string, Part> }; faults: string[] };
const parts = made.register.parts;

/** Every carried layout: its screen, its file, its shape, its moment (the file's name before its shape) and how often it holds the ground. */
function carried(): { screen: string; file: string; shape: string | undefined; moment: string; grounds: number }[] {
  const out: { screen: string; file: string; shape: string | undefined; moment: string; grounds: number }[] = [];
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((n) => n.endsWith('.json'))) {
      const layout = read(`${LAYOUTS}/${d.name}/${f}`) as { shape?: string; elements?: El[] };
      const stem = f.slice(0, -'.json'.length);
      const at = typeof layout.shape === 'string' ? stem.lastIndexOf(`_${layout.shape}`) : -1;
      let grounds = 0;
      const walk = (e: El) => { if (e.name === GROUND && e.part === undefined) grounds++; for (const c of e.children ?? []) walk(c); };
      for (const e of layout.elements ?? []) walk(e);
      out.push({ screen: d.name, file: `${d.name}/${f}`, shape: layout.shape, moment: at > 0 ? stem.slice(0, at) : stem, grounds });
    }
  }
  return out;
}

describe('the menu landscape behind the Credits opened from a menu stands for the Title\'s painting (KIT 189)', { timeout: READS_MS }, () => {
  const all = carried();
  const found = all.filter((l) => l.grounds > 0);

  it('the carried layouts hold the ground once in every file of the Credits\' moment opened from a menu, in every family, and nowhere else', () => {
    expect(found.length).toBeGreaterThan(0);
    expect(found.filter((l) => l.grounds !== 1).map((l) => l.file)).toEqual([]);
    expect(found.map((l) => l.file).sort()).toEqual(all.filter((l) => l.screen === SCREEN && l.moment === MOMENT).map((l) => l.file).sort());
    expect(new Set(found.map((l) => l.shape))).toEqual(new Set(FAMILIES));
  });

  it('the kit names the ground, in a place of its own: no list the app holds equal to its own takes it', () => {
    expect(script.CREDITS_GROUND_AT).toBe(GROUND);
    for (const list of [STOOD_FOR, TITLE_STOOD_FOR, EVERY_STOOD_FOR, LANDSCAPE_STOOD_FOR]) expect(Object.hasOwn(list as Record<string, string>, GROUND)).toBe(false);
  });

  it('the ground stands for the painting of its file\'s own family, and for nothing with a part or in a file of no family', () => {
    for (const l of found) expect(stoodFor({ name: GROUND }, l.shape), l.file).toBe(rowName(l.shape!));
    expect(stoodFor({ name: GROUND, part: 'floor.iron' }, FAMILIES[0])).toBeUndefined();
    expect(stoodFor({ name: GROUND }, undefined)).toBeUndefined();
    expect(stoodFor({ name: GROUND }, 'no family of the rule')).toBeUndefined();
  });

  it('the register says the Credits ask the painting of every family', () => {
    expect(made.faults).toEqual([]);
    for (const family of FAMILIES) {
      const row = parts[rowName(family)]!;
      expect(row, family).toBeDefined();
      expect(row.asked_by, family).toContain(SCREEN);
    }
  });

  it('THE HOLD DOES NOT MOVE: the Credits can stand over a ride, and the painting stays of the menus', () => {
    // The rule is asked for a reason: the Credits are a screen that can stand over a ride.
    expect((OVER_A_RUN as Over[]).map((o) => o.screen)).toContain(SCREEN);
    // The ground is asked and never held by a ride, as the ground behind Settings is.
    expect(typeof script.isLandscape).toBe('function');
    expect(script.isLandscape!({ name: GROUND })).toBe(true);
    expect(script.isLandscape!({ name: GROUND, part: 'floor.iron' })).toBe(false);
    const held = holdsOf(ROOT, parts) as { holds: Map<string, string>; askedBy: Map<string, string[]>; faults: string[] };
    expect(held.faults).toEqual([]);
    for (const family of FAMILIES) {
      const row = parts[rowName(family)]!;
      expect(held.askedBy.get(row.file) ?? [], family).toContain(SCREEN);
      expect(held.holds.get(row.file), family).toBe(HOLDS.at(-1));
      expect(row.hold, family).toBe(HOLDS.at(-1));
    }
  });
});
