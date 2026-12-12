// THE STORED RIDE A VIEW OF THE SHOWCASE NAMES, READ FROM THE SHOWCASE'S OWN FILE (the capture builder's mail of
// Dec 12, 2026, 12:49 AM MT, by the lead's cap79: the record of the stored rides of a round takes rides out and
// sets others in their place; "If you read the ride by the config's view (units.land-1.views.still3.replay) and
// not by its name, the mend outlives the next record").
//
// A test that rides "the ride of that view" asks for it here by the unit's and the view's key and types the
// file's name nowhere: a new record of the rides moves the name in config/showcase.json, and the test rides what
// stands. What the test needs of the ride (a chest, a raised row of pikes, a ring's wall after its fight) it
// holds by its own clauses that bite; this file holds only that the view names a ride.
// No number of the game is typed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..', '..');

interface Showcase { units: Record<string, { views?: Record<string, { replay?: string }> } | undefined> }

/** The path of the stored ride the view names (config/showcase.json, units.<unit>.views.<view>.replay), from the root of the build. */
export function rideOfView(unit: string, view: string): string {
  const showcase = JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')) as Showcase;
  const replay = showcase.units[unit]?.views?.[view]?.replay;
  if (typeof replay !== 'string' || replay.length === 0) throw new Error(`config/showcase.json names no stored ride at units.${unit}.views.${view}.replay`);
  return replay;
}
