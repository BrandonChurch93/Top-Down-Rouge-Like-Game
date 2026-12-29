// The lines of a card of the hand, from the data alone (game-plan/SCREENS-run.md l.1321-1325, l.405-406, l.1037;
// game-plan/GAME-PLAN-text.md sections 12 and 13, l.951-977):
// - a weapon at rank 2 to 5: the stat tags of its rank card (text.json rankCards, card.weapon.<id>.rank<N>);
// - a new weapon: its description (card.weapon.<id>.desc);
// - a relic: its description, then its stat tags, each the data's figure of its rank (views.relicTagFills);
// - the partner line: "Evolves with {relic}" on a weapon, "Evolves {weapon}" or "Evolves {a} or {b}" on a relic;
// - a fallback: its one line, with the share or the gold of the settings.
import { rankCards, relicCardDescKey, relicCardLineKeys, relicTagStep, relics, settingNumber, strings, views, weapons } from '../data/index';
import type { RelicId } from '../data/index';
import type { Build } from '../sim/contract/index';
import { relicHeld } from '../sim/weapons/stats';

export interface Line { key: string; vars: Record<string, string | number> }

const PCT = 100;
const all = strings as Record<string, string>;
const relicRows = relics.items as Record<string, { name: string; cells: Record<string, string> } | undefined>;
const weaponRows = weapons as Record<string, { armoury: Record<string, string> } | undefined>;

/** The item is a relic of the relics' table, by its setting name. */
const isRelic = (item: string): item is RelicId => (relics.order as readonly string[]).includes(item);

/** The first rank of a relic: a count, not a value of the game. */
const FIRST_RANK = 1;
/** What the data holds of a tag beside its figures: the blank its figure fills (null for a tag with none). */
const tagFills = views.relicTagFills.tags as Record<string, { blank: string | null } | undefined>;

/**
 * The stat tags of a relic at a rank, in the order of the plan's rows (views.relicCardLines: text.json's own
 * keys come out by the alphabet). Each figure is the data's, by its one reader (src/data/views.ts
 * `relicTagStep`, the column "Fills" of game-plan/GAME-PLAN-text.md, "13. Relic cards", l.951-977): the step of
 * the relic's setting from the rank before (the whole value at rank 1), Quiver's "Extra shot damage" the
 * change new / old - 1 of its share (l.957). A tag whose figure is nothing is not shown (l.958: "n = 1 at
 * ranks 1, 3 and 5"); a tag with no blank shows as it is.
 * (Ended by O2448: this file's former PICK, which found each tag's part of the setting by itself while the data
 * held no column for it. tests/ui/card-lines-data-step.test.ts holds the file to the one reader.)
 * A rank the relics do not hold shows no tag: a chest's row asks with the rank its reward brings
 * (src/ui/binders/chest.ts), and the reader stops by name there.
 */
export function relicTags(item: string, rank: number): Line[] {
  if (!isRelic(item)) return [];
  if (!Number.isInteger(rank) || rank < FIRST_RANK || rank > views.relicTagFills.ranks) return [];
  const lines: Line[] = [];
  for (const key of relicCardLineKeys(item)) {
    const step = relicTagStep(key, rank);
    const blank = tagFills[key]?.blank ?? null;
    if (step === null || blank === null) lines.push({ key, vars: {} });
    else if (step !== 0) lines.push({ key, vars: { [blank]: step } });
  }
  return lines;
}

/** The lines of the body of a card: what picking it gives at this rank. */
export function bodyLines(kind: 'weapon' | 'relic' | 'heal' | 'gold', item: string | null, rank: number, land: number, goldMult = 1, before?: number): Line[] {
  if (kind === 'heal') return [{ key: 'run.card.fallback_heal_text', vars: { pct: settingNumber('full_build_heal') * PCT } }];
  // B3: the field credits both the land factor and Gold gain. Keep fractional gold, not binary float noise.
  if (kind === 'gold') {
    const amount = settingNumber('full_build_gold') * (1 + settingNumber('land_gold_step') * (land - 1)) * goldMult;
    // Standalone cards describe the nominal credit. In a live hand show the change to the
    // whole-gold HUD, including any fraction carried into this pick (G3).
    const shown = before === undefined ? Number(amount.toPrecision(12)) : Math.floor(before + amount) - Math.floor(before);
    return [{ key: 'run.card.fallback_gold_text', vars: { amount: shown } }];
  }
  if (item === null) return [];
  if (kind === 'relic') {
    if (!isRelic(item)) return [];
    return [{ key: relicCardDescKey(item), vars: {} }, ...relicTags(item, rank)];
  }
  const card = (rankCards as Record<string, { lines: { key: string; fills: Record<string, string | number> }[] } | undefined>)[`card.weapon.${item}.rank${rank}`];
  if (card !== undefined) return card.lines.map((l) => ({ key: l.key, vars: { ...l.fills } }));
  const desc = `card.weapon.${item}.desc`;
  return desc in all ? [{ key: desc, vars: {} }] : [];
}

/** The weapons a relic evolves, by their shown names, as the relics' table writes them. */
const evolves = (relic: string): string[] => (relicRows[relic]?.cells['Evolves'] ?? '').split(',').map((n) => n.trim()).filter((n) => n !== '');

/**
 * The partners of a card's item, as its partner line names them and in its order: a relic's are the weapons it
 * evolves, a weapon's is the relic that evolves it. None where the plan gives no line.
 */
export function partnerItems(kind: 'weapon' | 'relic' | 'heal' | 'gold', item: string | null, build?: Build): string[] {
  if (item === null) return [];
  const byName = (name: string): string | undefined => Object.keys(weaponRows).find((id) => weaponRows[id]!.armoury['Shown name'] === name);
  // D4 closes both fusion parents even though the freed slot accepts a
  // new weapon. A5 still permits an already capped, banished base.
  const canEvolve = (id: string) => {
    if (build?.closed.includes(id)) return false;
    return !build?.banished.includes(id) || build.weapons.some(slot =>
      slot.item === id && slot.form === 'base' && slot.rank === settingNumber('rank_cap'));
  };
  if (kind === 'relic') return evolves(item).slice(0, PARTNERS_TOLD).map(byName)
    .filter((id): id is string => id !== undefined)
    .filter(canEvolve);
  if (kind !== 'weapon' || !canEvolve(item)) return [];
  const name = weaponRows[item]?.armoury['Shown name'];
  // A5: banning more ranks does not take a carried relic out of a recipe.
  const relic = name === undefined ? undefined : Object.keys(relicRows).find(id => evolves(id).includes(name)
    && (!build?.banished.includes(id) || build.relics.some(slot => slot.item === id && relicHeld(slot))));
  return relic === undefined ? [] : [relic];
}
/** The most weapons a relic's partner line names (the line's two forms, `partner_evolves_one` and `_two`). */
const PARTNERS_TOLD = 2;

/** The partner line of a card; null where the plan gives none (a fallback, an item with no recipe). */
export function partnerLine(kind: 'weapon' | 'relic' | 'heal' | 'gold', item: string | null, build?: Build): Line | null {
  if (item === null) return null;
  if (kind === 'relic') {
    const [a, b] = partnerItems(kind, item, build).map(id => weaponRows[id]!.armoury['Shown name']);
    if (a === undefined) return null;
    return b === undefined ? { key: 'run.card.partner_evolves_one', vars: { base_weapon: a } } : { key: 'run.card.partner_evolves_two', vars: { base_weapon_a: a, base_weapon_b: b } };
  }
  if (kind !== 'weapon') return null;
  const [relic] = partnerItems(kind, item, build);
  return relic === undefined ? null : { key: 'run.card.partner_evolve', vars: { relic: relicRows[relic]!.name } };
}
