// The figures of a row (the lead's yes of Dec 6, 2026, 3:19 PM MT to the scene builder's muster row): the
// guard of the key `Hazard.figures` of types.ts, so that the maker's test, the bed and the scene hold one form.
//
// A pure function: it reads the list and writes nothing; no rule reads the machine, and no rule reads the key.
import type { Hazard } from './types';

/**
 * What the hazards break of the form of Hazard.figures, a line a fault, each naming its hazard; none where
 * no hazard says the key. A fault: the key is no list; a figure is no thing of its own; its `body` is no
 * word (the catalogue's id: a string that is not empty); its `x` or its `y` is no number with an end. An
 * empty list is no fault (the pick at the key). Which hazards may say the key, and which bodies' walks, is
 * the maker's own to hold: the plan names one such row today and the lands' cards name others.
 */
export function figureStrays(hazards: readonly Hazard[]): string[] {
  const faults: string[] = [];
  for (const hazard of hazards) {
    const figures: unknown = hazard.figures;
    if (figures === undefined) continue;
    const name = `hazard ${hazard.id} (${hazard.attack})`;
    if (!Array.isArray(figures)) {
      faults.push(`${name}: its figures are no list`);
      continue;
    }
    figures.forEach((figure: unknown, turn) => {
      if (figure === null || typeof figure !== 'object') {
        faults.push(`${name}: its figure ${turn} is no figure`);
        return;
      }
      const { body, x, y } = figure as { body?: unknown; x?: unknown; y?: unknown };
      if (typeof body !== 'string' || body.length === 0) faults.push(`${name}: the body of its figure ${turn} is no word of the catalogue (${JSON.stringify(body)})`);
      if (!Number.isFinite(x) || !Number.isFinite(y)) faults.push(`${name}: the place of its figure ${turn} is no place (${String(x)}, ${String(y)})`);
    });
  }
  return faults;
}
