// O1982, THE LAST WORD OF THE ROW: THE LARGE PICTURE OF A CHOSEN TILE IS HELD AS `menus` IN BOTH SHIPPED FILES.
//
// The row's own words (work/OWED.md, O1982, the kit's builder's mail of 12:15 AM MT, Dec 8, 2026): "the large
// well.art.chosen back to the menus once the binder names the tiles". The lead's ruling of 1:59 AM MT, Dec 8, 2026
// (tests/world/kit/ui_kit.lock.test.ts, KIT 116): "the large picture goes back to the screens outside a ride and a
// ride holds the cut alone".
//
// WHY THIS FILE. ui_kit.lock.test.ts asks of the large picture only that its hold is not `run`. The word `over` is
// not `run` either. This file asks the word itself, `menus`, where the game reads it: in the shipped register and in
// the shipped pack. The lock's cut is asked beside it: `run` in both.
//
// It reads two files of public/ and no picture. It builds nothing.
// Asked by the keeper (his mail of 8:35 PM MT, Dec 10, 2026), found by floor reader 9.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { HOLDS, ROOT } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the shipped register and pack: a named limit of its own in ms. */
const READS_MS = 60_000;

/** The menus' large picture of a chosen tile. */
const LARGE = 'well.art.chosen';
/** The row of the lock's cut. */
const LOCK = 'well.art.chosen.lock';
/** The word the row asks of the large picture. */
const MENUS = 'menus';
/** The word of the cut: a ride holds it. */
const RUN = 'run';
const REGISTER = 'public/assets/ui/kit/register.json';
const PACK = 'public/assets/ui/pack.json';

type Register = { parts: Record<string, { file: string; hold?: string }> };
type Pack = { sheets: { file: string; hold?: string }[]; frames: Record<string, { sheet: number }> };
type Read = { register: string | undefined; pack: string | undefined; one_file: boolean; sheets_of_the_file: number };

const read = <T>(path: string): T => JSON.parse(readFileSync(join(ROOT, path), 'utf8')) as T;

/** The hold of a row in the register, and of its picture in the pack. The pack's picture is found by the pack's own
 * frame of the row, and must be the file the register names, once. */
const holdOf = (register: Register, pack: Pack, part: string): Read => {
  const row = register.parts[part];
  const frame = pack.frames[`${part}/whole`];
  const sheet = frame === undefined ? undefined : pack.sheets[frame.sheet];
  return {
    register: row?.hold,
    pack: sheet?.hold,
    one_file: row !== undefined && sheet !== undefined && row.file === sheet.file,
    sheets_of_the_file: pack.sheets.filter((s) => s.file === row?.file).length,
  };
};

const held = (hold: string): Read => ({ register: hold, pack: hold, one_file: true, sheets_of_the_file: 1 });

describe('O1982: the large picture of a chosen tile is held as menus, and the lock\'s cut as run, in the shipped register and the shipped pack', { timeout: READS_MS }, () => {
  it('reads both words as words of the kit', () => {
    expect(HOLDS as string[]).toContain(MENUS);
    expect(HOLDS as string[]).toContain(RUN);
  });

  it(`reads the hold of ${LARGE} as menus in ${REGISTER} and in ${PACK}`, () => {
    expect(holdOf(read<Register>(REGISTER), read<Pack>(PACK), LARGE), `${LARGE}: its hold`).toEqual(held(MENUS));
  });

  it(`reads the hold of ${LOCK} as run in ${REGISTER} and in ${PACK}`, () => {
    expect(holdOf(read<Register>(REGISTER), read<Pack>(PACK), LOCK), `${LOCK}: its hold`).toEqual(held(RUN));
  });

  it('would be red for another word in either file: a copy turned in memory, no file written', () => {
    // `over` is the word the older test lets by: it is not `run`.
    const OVER = (HOLDS as string[]).find((h) => h !== RUN && h !== MENUS)!;
    expect(OVER, 'a third word of the kit').toBeDefined();
    const register = read<Register>(REGISTER);
    const pack = read<Pack>(PACK);
    register.parts[LARGE]!.hold = OVER;
    expect(holdOf(register, read<Pack>(PACK), LARGE)).toEqual({ ...held(MENUS), register: OVER });
    pack.sheets[pack.frames[`${LARGE}/whole`]!.sheet]!.hold = OVER;
    expect(holdOf(read<Register>(REGISTER), pack, LARGE)).toEqual({ ...held(MENUS), pack: OVER });
  });
});
