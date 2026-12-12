// THE ROWS THE KIT SHIPS AS PACKS, AND THE JUDGE OF A REGISTER THAT TELLS THEM (kit/REQUESTS.md R210, line 1; the
// lead's sh3bc of Dec 12, 2026, 8:13 AM MT: "the rows that carry strips are exactly WRITTEN_AS_STRIPS of
// pipeline/art/ui_kit.mjs, read from it and not typed").
// Until the kit's half of R210 the kit on hand shipped no pack, and three clauses of the tests of this folder
// held that no row of it carries `strips`. The kit names the rows it writes so in a list of its own
// (`WRITTEN_AS_STRIPS`: an object keyed by the rows' names, each value its why). The clauses now hold the kit
// to that list, both ways: no row carries the word outside it, and no listed row stands without the word.
// No row is named here and no number of the game is typed.
import * as kitScript from '../../../pipeline/art/ui_kit.mjs';

/** The rows of a register, as far as this judge reads them. */
export type Rows = Readonly<Record<string, { readonly strips?: unknown } | undefined>>;
/** The word of a row whose file is a pack (src/ui/kit-register.ts `KitPart.strips`). */
const WORD = 'strips';
/** The names of the kit's own list, in order. */
export const WRITTEN: readonly string[] = Object.keys((kitScript as unknown as { WRITTEN_AS_STRIPS: Readonly<Record<string, unknown>> }).WRITTEN_AS_STRIPS).sort();
/** The rows of a register that carry the word, in order. */
export const carrying = (parts: Rows): string[] => Object.keys(parts).filter((name) => parts[name]?.strips !== undefined).sort();
/** What a register tells wrongly against a list: the rows that carry the word outside the list, and the listed that carry none (or are no row). */
export interface Mistold { unlisted: string[]; bare: string[] }
export const mistold = (parts: Rows, listed: readonly string[]): Mistold => ({
  unlisted: carrying(parts).filter((name) => !listed.includes(name)),
  bare: [...listed].sort().filter((name) => parts[name]?.strips === undefined),
});
/** A register that tells its packs as the list has them. */
export const NONE: Mistold = { unlisted: [], bare: [] };
/**
 * THE JUDGE SHOWN ON WHAT IT MUST FAIL (the lead's term (b): "each turned test is shown red against a row with
 * strips outside the list and against a listed row without strips"): the same register and list a clause has
 * just passed, made wrong in each way, each with what the judge must say of it. The row made wrong is the first
 * of the register that carries no word and is not listed; its word is `word` (any, the judge reads none).
 */
export const madeWrong = (parts: Rows, listed: readonly string[], word: unknown): Array<{ what: string; got: Mistold; want: Mistold }> => {
  const other = Object.keys(parts).sort().find((name) => parts[name]?.strips === undefined && !listed.includes(name));
  if (other === undefined) throw new Error('the register holds no row without the word outside the list: nothing to make wrong');
  const without = (name: string): Rows => ({ ...parts, [name]: Object.fromEntries(Object.entries(parts[name]!).filter(([key]) => key !== WORD)) });
  return [
    { what: `${other} carries the word and is not listed`, got: mistold({ ...parts, [other]: { ...parts[other], strips: word } }, listed), want: { unlisted: [other], bare: [] } },
    { what: `${other} is listed and carries no word`, got: mistold(parts, [...listed, other]), want: { unlisted: [], bare: [other] } },
    ...listed.map((name) => ({ what: `${name}, listed, has lost its word`, got: mistold(without(name), listed), want: { unlisted: [], bare: [name] } })),
    ...listed.map((name) => ({ what: `${name} carries the word and is struck from the list`, got: mistold(parts, listed.filter((one) => one !== name)), want: { unlisted: [name], bare: [] } })),
  ];
};
