// The register of the painted world: who paints which thing of a level's scene (src/contracts/world.ts).
// Empty until a group of src/world/ registers a painter: `lookFor` answers null and the scene lays its
// stand-in. The scene reads this file and nothing else of src/world/.
import type { Texture } from 'pixi.js';
import type { LookFor, WorldFlags, WorldKind, WorldPainter } from '../contracts/world';

/** In `register`, in the place of a look or of a form: every one of them. An exact line wins over it. */
export const ANY = '*';

/** The bits of an item's `flags`, the same as the scene's own (both typed by the contract). */
export const FLAG: WorldFlags = { flash: 1, stunned: 2, slowed: 4, untargetable: 8, carriesGold: 16, open: 32, crit: 64, set: 128, down: 256, big: 512, leaving: 1024 };

const painters = new Map<string, Map<string, Map<string, WorldPainter>>>();
let lines = 0;

/** Name the painter of a kind, a look and a form (`ANY` for every look or every form). A second naming replaces the first. */
export function register(kind: WorldKind, look: string, form: string, painter: WorldPainter): void {
  let looks = painters.get(kind);
  if (!looks) painters.set(kind, looks = new Map());
  let forms = looks.get(look);
  if (!forms) looks.set(look, forms = new Map());
  if (!forms.has(form)) lines++;
  forms.set(form, painter);
}

/** Take a line back (a test, a dev page). */
export function unregister(kind: WorldKind, look: string, form: string): void {
  if (painters.get(kind)?.get(look)?.delete(form)) lines--;
}

/** The painter of a thing, the most exact line first: (look, form), (look, ANY), (ANY, form), (ANY, ANY). Null where none. */
export const lookFor: LookFor = (kind, look, form) => {
  if (lines === 0) return null;
  const looks = painters.get(kind);
  if (!looks) return null;
  const own = looks.get(look);
  const any = looks.get(ANY);
  return own?.get(form) ?? own?.get(ANY) ?? any?.get(form) ?? any?.get(ANY) ?? null;
};

/** The texture of a frame by its name. Null until the sheets' loader of src/world/sheets/ fills it. */
export function frame(_name: string): Texture | null {
  return null;
}
