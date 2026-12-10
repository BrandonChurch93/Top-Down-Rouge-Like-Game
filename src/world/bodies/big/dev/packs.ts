// Which packs the big bodies' dev page enters (dev.ts, `load`). The page stands for every big body of every land,
// and a land's pack may not stand in the folder it is given: the packer passes whole lands by until they are named
// (pipeline/art/held.json, "passed", the sheets' builder's). Told which packs stand, the page enters those of the
// bodies' packs that do and says the others; told nothing, it enters them all, as before. The common pack and a
// pack asked for by name are never passed over in silence. Pure: no picture, no page, no clock.
import { SHARED } from '../../../index';

/** The pack every land shares, by the name the world's door gives it (src/world/index.ts, SHARED). */
export const COMMON_PACK = SHARED;

export interface PacksToEnter {
  /** The packs entered, in order: the common one, the bodies' own (each once, in the lines' order), the further ones. */
  readonly enter: readonly string[];
  /** The bodies' packs that do not stand in the folder: not entered; their bodies have no painted look on the page. */
  readonly absent: readonly string[];
}

/**
 * @param lines    the big bodies' lines (index.ts, LINES): each names its pack
 * @param more     further packs asked for by name (`--packs`)
 * @param standing the packs that stand in the folder the page is given (dev/standing.mjs); absent: every pack is entered
 */
export function packsToEnter(lines: readonly { readonly pack: string }[], more: readonly string[] = [], standing?: readonly string[]): PacksToEnter {
  const own = [...new Set(lines.map((l) => l.pack))];
  const further = more.filter((n) => n !== COMMON_PACK && !own.includes(n));
  if (standing === undefined) return { enter: [COMMON_PACK, ...own, ...new Set(further)], absent: [] };
  if (!standing.includes(COMMON_PACK)) throw new Error(`The folder holds no pack "${COMMON_PACK}": nothing can be entered. Run: npm run art`);
  const missing = more.filter((n) => !standing.includes(n));
  if (missing.length) throw new Error(`A pack asked for by name does not stand in the folder: ${missing.join(', ')}`);
  return { enter: [COMMON_PACK, ...own.filter((n) => standing.includes(n)), ...new Set(further)], absent: own.filter((n) => !standing.includes(n)) };
}
