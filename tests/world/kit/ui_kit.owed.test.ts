// ROW O1755 OF work/OWED.md, THE LIST FIRST: the icons the kit's own list names and no row of the kit's register draws.
//
// The row (the mapper's, FOUND on parts/ICONS.json): "No row of the kit's register draws 32 of the icons the kit's own
// list names: their pictures are owed." The lead's ruling on it (Dec 6, 2026, 4:37 AM MT): the five status marks go to
// the marks' painter through the kit's builder, the Roast Haunch to the painter of the 54 item pictures. The kit
// builder's piece, named to the lead Dec 7, 2026, 4:59 PM MT: "THE LIST FIRST (no take, no build, nothing generated)
// ... a table under assets-src/ui-kit, with a pick per icon ... No picture is made before your word."
//
// Held here, by the table's own script (`python3 assets-src/ui-kit/owed/make.py --check`, which reads files of the
// tree alone and no picture): the picks are those of the list's icons with no row, no more and no fewer; none of the
// names such an icon could be asked by is a row of the register, is asked by an element of a carried layout or of a
// layout of the packs, or is named by the code under src; every name a carried layout asks as a part or an icon is a
// row of the register, so no player meets a plate for a picture the kit does not draw; what the table says stands in
// an icon's place is there, counted above none; and the table in the tree is the one the tree gives now.
// No number of the game is typed here, and no count of the table: the script makes them.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, SRC } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads carried files: a named limit of its own in ms (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or decodes pictures; none stands on
 * vitest's own 5,000"). */
const READS_MS = 60_000;

/** The table's folder under the kit's sources, its script, its picks by hand and the table. */
const OWED = 'owed';
const SCRIPT = 'make.py';
const PICKS = 'picks.json';
const TABLE = 'ICONS-OWED.md';
/** The mapper's list of the kit's icons: an icon with no row of the register has `row` null. */
const LIST = 'parts/ICONS.json';
/** The kit's register as shipped. */
const REGISTER = 'public/assets/ui/kit/register.json';
/** The script's last line when nothing is at fault. */
const WHOLE = 'owed icons: whole';
/** The fourth pick (KIT 117): the kit has made a row of the icon, the first of its names, and the list still says none. */
const IN_NOW = 'a row of the kit now';
/** The picks. */
const PICKS_OF = ['drawn by another row', 'not laid', "another painter's", IN_NOW];

type Listed = { icons: { icon: string; is: string; row: string | null }[] };
type Registered = { parts: Record<string, unknown>; by_code: Record<string, unknown> };
type Picked = { picks: Record<string, { names: string[]; stands: unknown[]; pick: string; why: string }> };

const read = <T>(path: string): T => JSON.parse(readFileSync(join(ROOT, path), 'utf8')) as T;

describe('the icons the list names and no row draws (O1755): the list first', { timeout: READS_MS }, () => {
  const listed = read<Listed>(LIST).icons;
  const owed = listed.filter((one) => one.row === null);
  const picks = read<Picked>(join(SRC, OWED, PICKS)).picks;

  it('has a pick for each icon with no row, and for no other', () => {
    expect(owed.length).toBeGreaterThan(0);
    // A pick of an icon the list gives a row stands only as IN_NOW, the list's row the first of its names: so the
    // list's keeper may write the row of a part the kit has made, and this file does not go red at the join.
    const given = new Map(listed.filter((one) => one.row !== null).map((one) => [one.icon, one.row]));
    const ahead = Object.keys(picks).filter((icon) => given.has(icon));
    for (const icon of ahead) {
      expect(picks[icon].pick, icon).toBe(IN_NOW);
      expect(picks[icon].names[0], icon).toBe(given.get(icon));
    }
    expect(Object.keys(picks).filter((icon) => !ahead.includes(icon)).sort()).toEqual(owed.map((one) => one.icon).sort());
    const register = read<Registered>(REGISTER);
    for (const [icon, pick] of Object.entries(picks)) {
      expect(PICKS_OF, icon).toContain(pick.pick);
      // IN_NOW says a row is made: the first name is a row of the register as shipped. Every other pick says none is.
      expect(pick.names[0] in register.parts || pick.names[0] in register.by_code, icon).toBe(pick.pick === IN_NOW);
      expect(pick.names.length, icon).toBeGreaterThan(0);
      expect(pick.why.length, icon).toBeGreaterThan(0);
    }
  });

  it('is whole by its own script: no layout and no code asks one of them, every asked name has a row, the table is fresh', () => {
    const ran = spawnSync('python3', [join(ROOT, SRC, OWED, SCRIPT), '--check'], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
    expect(ran.stdout.trim().split('\n').at(-1), ran.stdout + ran.stderr).toBe(WHOLE);
    expect(ran.status, ran.stdout + ran.stderr).toBe(0);
  });

  it('names every one of them in the table, with its pick', () => {
    const table = readFileSync(join(ROOT, SRC, OWED, TABLE), 'utf8');
    for (const one of owed) {
      const line = table.split('\n').find((row) => row.startsWith(`| \`${one.icon}\` |`));
      expect(line, one.icon).toBeDefined();
      expect(line, one.icon).toContain(`**${picks[one.icon].pick}**`);
    }
  });
});
