// THE FILES THE SCRIPTS LAY, FOR THE PAGE'S DOOR (src/ui/layouts.ts `fileOf`, `laidLayout`; the lead's sa145 to
// sa150 of Dec 12 and 13, 2026, and cm260 of Dec 13: the Level up hand is laid by src/ui/lay-hand.mjs into
// src/ui/laid/level_up/, the Banish prompt over it by src/ui/lay-prompt.mjs into src/ui/laid/banish_confirm/).
// A laid file bears the carried file's name and stands in its place. The door's own file holds no table but the
// maps' (tests/ui/layout-names.test.ts, the lead's sa105); the two of the laid files lie here:
//   - the lazy one, a module of its own (./laid-map.ts), asked of the site once, with the first file asked for;
//   - every laid file here from the first, under Node (the riders, the capture, the tests) and on a page of the
//     dev server ALONE, as the standard hand's files in src/app/hand-open.ts (`WHOLE`): the two words of Vite are
//     set when the page is built, and the lines of the files leave the built page with them.
import type { LayoutFile } from './layouts';

type FileTable = Record<string, () => Promise<LayoutFile>>;
/** What every laid file's path begins with. */
const HEAD = './laid/';
let table: Promise<FileTable> | null = null;
/** The table of the laid files, by a file's name under its screen's folder (`<screen>/<file>.json`). One that did not come is asked for anew. */
function laidTable(): Promise<FileTable> {
  if (table !== null) return table;
  const asked = import('./laid-map').then((mod) => mod.default as FileTable);
  table = asked;
  asked.catch(() => { if (table === asked) table = null; });
  return asked;
}
/** What asks the site for the laid file of a name (`<screen>/<file>.json`), or undefined where none is laid. */
export async function laidAsk(name: string): Promise<(() => Promise<LayoutFile>) | undefined> {
  return (await laidTable())[`${HEAD}${name}`];
}

const WHOLE: boolean = import.meta.env.SSR || import.meta.env.DEV;
const whole: Record<string, LayoutFile> = WHOLE ? import.meta.glob<LayoutFile>('./laid/*/*.json', { import: 'default', eager: true }) : {};
/** The laid file of a name where one is laid and every laid file is here from the first (`WHOLE`); null otherwise. */
export const laidWhole = (name: string): LayoutFile | null => whole[`${HEAD}${name}`] ?? null;
