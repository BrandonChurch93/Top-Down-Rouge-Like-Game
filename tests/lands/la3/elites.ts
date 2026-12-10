// THE NAMED ELITES OF LAND 3 ON A RIDE (game-plan/ENEMIES-elites.md l.164 to l.222: the Bile-Belly Troll
// and the Coven Mire-Witch): what a named elite lays is held against the catalogue's list of its attacks
// and against its cards in the data. A reading of a watched ride (ride.ts); no number of the game is typed.
// HELD of every hazard a named elite made:
// - its name is the shown name of an attack the catalogue lists under that body (Bestiary / Attacks);
// - where it can hurt and is no pool, its class is the class of that card's strike in the data;
// - a mark that hurts nobody (the Drowned Toll's circles, l.207 "No red danger mark") carries no harm.
// HELD of the Troll Bile Pools (l.174, l.177: "each legal pool locks a fixed 1.00 L diameter ... Landing
// ring with a 0.74 s tell", "capped by `TrollBilePoolCap` at 1 live on L1 to L3 and at most 2 live on L4 to
// L10 across all Troll moves, never touching `LandRule.LingeringBileCap`"): each is the card's ring, told
// for the card's tell, a Graze, not a pool of the land's rule (it carries no rule's name); and no more
// wait or stand at once than the card's cap of the level. A pool that another move of the Troll leaves
// (l.170, the veteran trim: "Belly Belch adds Flank Bile Spill, attempting up to two separately warned
// elite-only Troll Bile Pools ... sharing Troll's `TrollBilePoolCap`") is the same pool by the same
// numbers, under the same cap, and is met on no level before the one the data names for the veterans.
// Not held here, and why: the other sizes and times of the cards (the elites' own tests under
// tests/sim/enemies hold each card against the data; the veteran trims from the tougher tier's level add
// marks of their own, l.170, l.202).
import { catalogue, eliteAttack, eliteAttackNumber } from '../../../src/data/index';
import type { EliteAttackCard } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/index';
import { data } from '../../sim/integration/bed';
import type { LandRide, SeenHazard } from './ride';

const NONE = 0;
const ONE = 1;
const HALF = 2;

/** The catalogue's table of attacks, and its columns, by their names in the plan. */
const ATTACKS = 'Bestiary / Attacks';
const BODY_ID = 'Body ID';
const BODY = 'Body';
const SHOWN = 'Shown name';
/** The form of a named elite's body, the word a pool of a card carries in its bag, and the pool's class (l.177). */
const NAMED = 'namedElite';
const POOL = 'pool';
const GRAZE = 'Graze';
/** The card whose wake leaves the Troll Bile Pools, by its heading in the data. */
const POOL_CARD = 'Acid Stampede, Bile-Belly Troll' as EliteAttackCard;
/** The level the veterans' trims begin at, by the data's name (l.170, "Veteran trim from Level 6"). */
const VETERAN_FROM = 'elite_veteran_from_level';

/** The heading of the card of a named elite's attack, by the body's id and the attack's shown name; null where the catalogue lists none. */
function cardOf(body: string, attack: string): EliteAttackCard | null {
  const table = catalogue[ATTACKS];
  if (table === undefined) throw new Error(`the catalogue holds no table "${ATTACKS}"`);
  for (const row of Object.values(table.items)) {
    if (row[BODY_ID]?.raw === body && row[SHOWN]?.raw === attack) return `${attack}, ${String(row[BODY]?.raw)}` as EliteAttackCard;
  }
  return null;
}

/** The most Troll Bile Pools that may wait or stand at once on a level, by its number in the land (l.174). */
export function trollPoolCap(level: number): number {
  return level < eliteAttackNumber(POOL_CARD, 'poolCapLaterFromLevel') ? eliteAttackNumber(POOL_CARD, 'poolCap') : eliteAttackNumber(POOL_CARD, 'poolCapLater');
}

/** What the ride of a level (by its number in the land) shows of the named elites: what is wrong, in words, and one line of what was seen. */
export function elitesHeld(ride: LandRide, level: number): { wrong: string[]; said: string } {
  const made = ride.seen.hazards.filter((h) => h.makerForm === NAMED);
  const elites = ride.seen.bodies.filter((b) => b.form === NAMED);
  const wrong: string[] = [];
  const by: Record<string, number> = {};
  const pools: SeenHazard[] = [];
  for (const h of made) {
    const body = String(h.makerBody);
    const where = `${h.attack} of ${body} laid on tick ${h.tick}`;
    const card = cardOf(body, h.attack);
    if (card === null) {
      wrong.push(`${where}: the catalogue lists no attack of that name under the body`);
      continue;
    }
    by[card] = (by[card] ?? NONE) + ONE;
    const strike = eliteAttack(card).strikeClass;
    if (h.words['form'] === POOL) {
      pools.push(h);
      // A pool stands by the numbers of the card its own bag names (the wake's card: a pool another move of
      // the Troll leaves is the same Troll Bile Pool, ENEMIES-elites.md l.177 "across all Troll moves").
      const named = h.words[POOL] === undefined ? null : cardOf(body, h.words[POOL]);
      if (named === null) {
        wrong.push(`${where}, a pool: its bag names no card of the body (${String(h.words[POOL])})`);
        continue;
      }
      const shape = h.shape as { kind?: string; r?: number };
      const said: string[] = [];
      if (h.words[POOL] !== h.attack && level < data.number(VETERAN_FROM)) said.push(`left by ${h.attack}, a veteran's trim, on level ${level}: the veterans begin on level ${data.number(VETERAN_FROM)}`);
      if (shape.kind !== 'circle' || shape.r !== eliteAttackNumber(named, 'poolDiameter_L') / HALF) said.push(`a ${String(shape.kind)} of radius ${String(shape.r)} L for a ring ${eliteAttackNumber(named, 'poolDiameter_L')} L across`);
      if (h.liveAt - h.tellAt !== ticksOf(eliteAttackNumber(named, 'poolTell_s'))) said.push(`told ${h.liveAt - h.tellAt} ticks for ${ticksOf(eliteAttackNumber(named, 'poolTell_s'))}`);
      if (h.class !== GRAZE) said.push(`a ${h.class} for a ${GRAZE}`);
      if (h.words['rule'] !== undefined) said.push(`carries the rule's name ${h.words['rule']}`);
      if (said.length > NONE) wrong.push(`${where}, a pool: ${said.join(', ')}`);
    } else if (h.effect === 'none') {
      if (strike !== null && h.class !== strike && h.class !== GRAZE) wrong.push(`${where}, a mark that hurts nobody: a ${h.class}`);
    } else if (strike === null) {
      wrong.push(`${where}: it can hurt, and the card's strike carries no damage`);
    } else if (h.class !== strike) {
      wrong.push(`${where}: a ${h.class} for the card's ${strike}`);
    }
  }
  // The pools at once: each waits or stands from the tick it was first seen to the last tick it was seen.
  let most = NONE;
  for (const a of pools) {
    const at = pools.filter((b) => b.tick <= a.tick && a.tick <= b.lastTick).length;
    if (at > most) most = at;
  }
  const cap = trollPoolCap(level);
  if (most > cap) wrong.push(`${most} Troll Bile Pools wait or stand at once, the level's cap ${cap}`);
  const said = `${elites.length} named elites (${elites.map((b) => b.body).join(', ') || 'none'}); ${made.length} hazards of theirs (${Object.entries(by).map(([card, n]) => `${card} ${n}`).join('; ') || 'none'}); ${pools.length} Troll Bile Pools, the most at once ${most}, the level's cap ${cap}`;
  return { wrong, said };
}
