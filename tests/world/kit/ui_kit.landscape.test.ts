// KIT 120, THE MENU LANDSCAPE BEHIND SETTINGS AND THE SAVE'S SCREENS (the look sample's line settings.170; the second
// screens helper's ask of Dec 9, 2026, 2:09 PM MT; the lead's yes of 2:15 PM MT: "the painting held for the moments
// opened from a menu alone, so that the holds of a ride do not grow ... your rule is the plans own: over a ride no
// painting is laid and none is loaded. For the save notices you apply the same by the plans rows").
//
// The plan makes the Title's painting and the ground behind Settings ONE picture (game-plan/SCREENS-menus.md l.496:
// "Title, Settings and save states | Use the kept menu landscape"), and says where it stands
// (game-plan/rulings/LR508.md (2)(a): "Opened from a menu it stands on the menu landscape under black 60%; opened
// from Pause on the stopped run under black 75%, Pause not drawn"; for the save's banner,
// game-plan/GAME-PLAN-exact-rules.md l.131, H7: "it is not drawn over live play", and over a prompt of a ride the
// ride stands under it). The carried layouts of Settings, Delete save, Import save, the save's notices and Remap
// keys hold that ground as a placeholder, named by its window's size in px on four of the screens and with no size
// on Remap keys. Held here:
//   - the kit's list of those placeholders is ONE OF ITS OWN (`LANDSCAPE_STOOD_FOR`), not `TITLE_STOOD_FOR`: the
//     app holds its own list equal to that one (tests/app/title-art.test.ts) and must not turn red before it lays
//     the landscape;
//   - each placeholder stands for the painting of the file's OWN family, `art.title.<family>`;
//   - the register says which screens ask the painting;
//   - THE HOLD DOES NOT MOVE: the four paintings stay `menus`, though Settings and two of the save's notices are
//     screens that can stand over a ride (OVER_A_RUN), and the table of a ride's base names no painting.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';

const { HOLDS, LAYOUTS, OVER_A_RUN, ROOT, SRC, TITLE_STOOD_FOR, EVERY_STOOD_FOR, build, holdsOf } = kitScript;
/** Read as they stand, so that the file fails in its tests and not at its head while the names are not there. */
const script = kitScript as unknown as {
  LANDSCAPE_AT?: string;
  LANDSCAPE_STOOD_FOR?: Record<string, string>;
  stoodFor?: (e: El, shape: string | undefined) => string | undefined;
};

/** The limit of a test that reads carried files (the lead's rule: a named number of its own). */
const READS_MS = 60_000;
/** What the layouts' own tool names the ground (pipeline/compose/moments/remap_keys.py l.176: `ART OWED: the kept menu landscape`). */
const GROUND = 'PLACEHOLDER ART OWED: the kept menu landscape';
/** KIT 189: what the layouts of the Credits name the same ground on the moment opened from a menu (research/round7/compose/STAND-INS.md l.371). */
const CREDITS_GROUND = 'PLACEHOLDER backdrop owed: the menu landscape';

type El = { name?: string; part?: string; children?: El[] };
type Part = { file: string; hold?: string; asked_by?: string[] };
type Over = { screen: string; moments?: string[]; in_a_ride?: string };

const read = (path: string): unknown => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
/** The families of the window rule and the px of each one's reference window (src/data/ui/rules.json `shapes`). */
const shapes = (read('src/data/ui/rules.json') as { shapes: Record<string, { pt: [number, number]; px_per_pt: number }> }).shapes;
const FAMILIES = Object.keys(shapes);
const pxOf = (family: string): [number, number] => [shapes[family]!.pt[0] * shapes[family]!.px_per_pt, shapes[family]!.pt[1] * shapes[family]!.px_per_pt];
const rowName = (family: string) => `art.title.${family}`;
const sized = (family: string) => `${GROUND}, ${pxOf(family).join(' x ')} px`;
const titleAt = (family: string) => `PLACEHOLDER ART OWED: Title painting, ${pxOf(family).join(' x ')} px`;

const made = build(ROOT) as { register: { parts: Record<string, Part> }; faults: string[] };
const parts = made.register.parts;

/** Every element of the carried layouts whose name begins with the ground's words: its name, its file's shape and screen. */
function grounds(): { name: string; shape: string | undefined; screen: string; file: string }[] {
  const out: { name: string; shape: string | undefined; screen: string; file: string }[] = [];
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((n) => n.endsWith('.json'))) {
      const layout = read(`${LAYOUTS}/${d.name}/${f}`) as { shape?: string; elements?: El[] };
      const walk = (e: El) => {
        if (typeof e.name === 'string' && e.name.startsWith(GROUND)) out.push({ name: e.name, shape: layout.shape, screen: d.name, file: `${d.name}/${f}` });
        for (const c of e.children ?? []) walk(c);
      };
      for (const e of layout.elements ?? []) walk(e);
    }
  }
  return out;
}
/** The screens whose carried layouts hold an element of a name; with `family`, those of that family's files alone. */
function screensOf(name: string, family?: string): string[] {
  const out = new Set<string>();
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory())) {
    for (const f of readdirSync(join(ROOT, LAYOUTS, d.name)).filter((n) => n.endsWith('.json'))) {
      const layout = read(`${LAYOUTS}/${d.name}/${f}`) as { shape?: string; elements?: El[] };
      if (family !== undefined && layout.shape !== family) continue;
      const walk = (e: El) => { if (e.name === name) out.add(d.name); for (const c of e.children ?? []) walk(c); };
      for (const e of layout.elements ?? []) walk(e);
    }
  }
  return [...out];
}

describe('the menu landscape behind Settings and the save\'s screens stands for the Title\'s painting (KIT 120)', { timeout: READS_MS }, () => {
  const found = grounds();

  it('the carried layouts hold the ground on screens of the menus, in every family, and under no name the kit does not know', () => {
    expect(made.faults).toEqual([]);
    expect(found.length).toBeGreaterThan(0);
    expect(new Set(found.map((g) => g.shape))).toEqual(new Set(FAMILIES));
    const known = new Set([GROUND, ...FAMILIES.map(sized)]);
    expect([...new Set(found.map((g) => g.name))].filter((n) => !known.has(n))).toEqual([]);
    // A sized name is the size of its file's own family: no file names another window's ground.
    for (const g of found) if (g.name !== GROUND) expect(g.name, g.file).toBe(sized(g.shape!));
  });

  it('the kit holds a list of its own for the ground: a sized name a family, each for that family\'s painting', () => {
    expect(script.LANDSCAPE_AT).toBe(GROUND);
    expect(script.LANDSCAPE_STOOD_FOR).toEqual(Object.fromEntries(FAMILIES.map((f) => [sized(f), rowName(f)])));
  });

  it('the list is not the Title\'s: the app holds its own list equal to TITLE_STOOD_FOR, which stays the four paintings and the rider', () => {
    expect(script.LANDSCAPE_STOOD_FOR).toBeDefined();
    const title = TITLE_STOOD_FOR as Record<string, string>;
    for (const name of Object.keys(script.LANDSCAPE_STOOD_FOR ?? {})) {
      expect(Object.hasOwn(title, name), name).toBe(false);
      expect(Object.hasOwn(EVERY_STOOD_FOR as Record<string, string>, name), name).toBe(false);
    }
    expect(Object.hasOwn(title, GROUND)).toBe(false);
    expect(Object.keys(title).filter((n) => n.startsWith('PLACEHOLDER')).sort()).toEqual(FAMILIES.map(titleAt).sort());
  });

  it('every ground of the carried layouts stands for the painting of its file\'s own family, the one with no size by the file\'s shape', () => {
    expect(typeof script.stoodFor).toBe('function');
    for (const g of found) expect(script.stoodFor!({ name: g.name }, g.shape), g.file).toBe(rowName(g.shape!));
    // An element that names a part stands for nothing, and the ground with no size stands for nothing in a file of no family.
    expect(script.stoodFor!({ name: GROUND, part: 'floor.iron' }, FAMILIES[0])).toBeUndefined();
    expect(script.stoodFor!({ name: GROUND }, undefined)).toBeUndefined();
    // The Title's own placeholders stand as they stood.
    for (const f of FAMILIES) expect(script.stoodFor!({ name: titleAt(f) }, f)).toBe(rowName(f));
  });

  it('the register says which screens ask a painting: those of the Title\'s placeholder and those of the ground, in its family', () => {
    for (const family of FAMILIES) {
      const row = parts[rowName(family)]!;
      expect(row, family).toBeDefined();
      const ground = new Set(found.filter((g) => g.shape === family).map((g) => g.screen));
      expect(ground.size, family).toBeGreaterThan(0);
      // KIT 189: the Credits opened from a menu hold the same ground under a name of their own (`CREDITS_GROUND`;
      // tests/world/kit/ui_kit.credits_ground.test.ts), and ask the painting of their file's family as well.
      const credits = screensOf(CREDITS_GROUND, family);
      expect(row.asked_by, family).toEqual([...new Set([...screensOf(titleAt(family)), ...ground, ...credits])].sort());
    }
  });

  it('THE HOLD DOES NOT MOVE: a painting stays of the menus, though screens that can stand over a ride hold its ground', () => {
    const over = new Set((OVER_A_RUN as Over[]).map((o) => o.screen));
    const groundOver = [...new Set(found.map((g) => g.screen))].filter((s) => over.has(s)).sort();
    // The rule is asked for a reason: Settings, and the save's notices, are such screens and hold the ground.
    expect(groundOver).toContain('settings');
    expect(groundOver).toContain('save_notices');
    const held = holdsOf(ROOT, parts) as { holds: Map<string, string>; askedBy: Map<string, string[]>; faults: string[] };
    expect(held.faults).toEqual([]);
    for (const family of FAMILIES) {
      const row = parts[rowName(family)]!;
      expect(held.askedBy.get(row.file) ?? [], family).toEqual(expect.arrayContaining(groundOver));
      expect(held.holds.get(row.file), family).toBe(HOLDS.at(-1));
      expect(row.hold, family).toBe(HOLDS.at(-1));
    }
  });

  it('the table of a ride\'s base names no painting of the Title', () => {
    const table = readFileSync(join(ROOT, SRC, 'BASE-TABLE.md'), 'utf8');
    expect(table.length).toBeGreaterThan(0);
    for (const family of FAMILIES) expect(table.includes(parts[rowName(family)]!.file), family).toBe(false);
  });
});
