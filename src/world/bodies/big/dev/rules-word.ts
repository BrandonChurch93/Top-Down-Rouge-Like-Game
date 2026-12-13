// The dev page's `rules` word, as a reckoning a test can read (tests/world/bodies/big/rules-word.test.ts): the page
// itself (./dev.ts) opens a canvas and a game and is asked by no test, so what it hands its painter under `rules`
// stands here, of plain data in and plain data out. The page reads the rules (the fight's bag, ./dev.ts `own`)
// and the scene's item (../big.ts, bigMomentOf) and asks this file what the painter is handed.
import type { BigMoment } from '../big';

/** The fight's own state of the rules, as plain data (./dev.ts, `own`). */
export interface FightSaid {
  readonly enemyId: number;
  readonly stage: string;
  readonly phase: string;
  readonly until: number;
  readonly attack: string;
  readonly loop: number;
  readonly step: number;
  readonly rose: boolean;
}

/**
 * The moment of the fight's body as the rules say it. The scene's item carries its state, the tick it ends, its
 * card and the tick it began: where the item says a word, that word is handed on as the game's own painter reads
 * it; the fight's own bag says a word only where the item says none. MEASURED before this (Dec 6, 2026, the
 * Ogre's keys record against dev/flinch-count.mjs): the page handed the bag's `earned` where the scene's item
 * says `wrongFoot`, and 108 steps of that state showed another key on the page than in the game. `first` (the
 * first loop's longer tell) is said only where the item says no first tick of its state: the scene says none,
 * "the painter's to reckon" (src/contracts/world.ts).
 *
 * `at`: the item's own moment (its id and its death among its words). `f`: the fight's bag, null where no fight
 * stands. `layeredBody`: a body in layers reads the scene's own item (state, since, until, card) and the page
 * adds the aim alone (./dev.ts, aimFromRules), so its moment is handed on as it stands.
 */
export function momentFromRules(at: BigMoment, f: FightSaid | null, layeredBody: boolean): BigMoment {
  if (layeredBody) return at;
  if (f === null || f.stage !== 'fight' || f.enemyId !== at.id || at.deadAt !== undefined) return at;
  return { ...at, state: at.state ?? f.phase, until: at.until ?? f.until, card: at.card ?? (f.attack === '' ? undefined : f.attack), first: at.stateSince === undefined && f.loop === 0 && !f.rose };
}
