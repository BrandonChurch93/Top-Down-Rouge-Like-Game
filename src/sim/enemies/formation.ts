// Geometric Formation, LA8 Swarmer, Skirmisher and Charger (game-plan/ENEMIES-behaviours.md l.603 to l.612): NOT BUILT. This file is the rule's own, written by its
// builder (the lords' second builder); the module's list (rules.ts) holds it, and calls what it names of LandRule (frame.ts).
import type { LandRule } from './frame';
import { cardOf } from './reads';

const CARD = 'Geometric Formation, LA8 Swarmer, Skirmisher and Charger';

/** The rule as the module's list holds it: its name, read off its card's heading, and no call yet. */
export const formation: LandRule = { rule: cardOf(CARD).heading.split(',')[0]!.trim() };
