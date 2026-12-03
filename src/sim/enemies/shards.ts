// Shatter Shards, LA5 Flanker, Skirmisher and Sapper (game-plan/ENEMIES-behaviours.md l.570 to l.579): NOT BUILT. This file is the rule's own, written by its
// builder (the lords builder); the module's list (rules.ts) holds it, and calls what it names of LandRule (frame.ts).
import type { LandRule } from './frame';
import { cardOf } from './reads';

const CARD = 'Shatter Shards, LA5 Flanker, Skirmisher and Sapper';

/** The rule as the module's list holds it: its name, read off its card's heading, and no call yet. */
export const shards: LandRule = { rule: cardOf(CARD).heading.split(',')[0]!.trim() };
