// The lines of a card of the hand, from the data alone (game-plan/SCREENS-run.md l.1321-1325, l.405-406, l.1037;
// game-plan/GAME-PLAN-text.md sections 12 and 13, l.951-977):
// - a weapon at rank 2 to 5: the stat tags of its rank card (text.json rankCards, card.weapon.<id>.rank<N>);
// - a new weapon: its description (card.weapon.<id>.desc);
// - a relic: its description, then its stat tags, each the step of its setting from the rank before;
// - the partner line: "Evolves with {relic}" on a weapon, "Evolves {weapon}" or "Evolves {a} or {b}" on a relic;
// - a fallback: its one line, with the share or the gold of the settings.
import { rankCards, relicCardDescKey, relicCardLineKeys, relics, settingNumber, settings, strings, weapons } from '../data/index';
import type { RelicId, SettingName } from '../data/index';

export interface Line { key: string; vars: Record<string, string | number> }

const PCT = 100;
const all = strings as Record<string, string>;
const relicRows = relics.items as Record<string, { name: string; cells: Record<string, string> } | undefined>;
const weaponRows = weapons as Record<string, { armoury: Record<string, string> } | undefined>;

/** The tags the plan makes from another setting than the relic's own (GAME-PLAN-text.md l.957). */
const RATIO_TAGS: Record<string, 'quiver_extra_hit_share' | undefined> = { 'card.relic.quiver.extra_damage': 'quiver_extra_hit_share' };

/** The item is a relic of the relics' table, by its setting name. */
const isRelic = (item: string): item is RelicId => (relics.order as readonly string[]).includes(item);

/** The blanks of a text ("{pct}", "{n}"), in its order. */
const blanks = (text: string): string[] => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!);

/** How many decimals the plan writes a value with. */
const decimals = (raw: string): number => { const dot = raw.indexOf('.'); return dot < 0 ? 0 : raw.trim().length - dot - 1; };

/**
 * The stat tags of a relic at a rank: each is the step of the relic's setting from the rank before (the whole
 * value at rank 1), and a tag whose step is nothing is not shown (GAME-PLAN-text.md l.958: "n = 1 at ranks 1, 3
 * and 5").
 * PICK (game-plan/GAME-PLAN-text.md l.951-977 names the setting of each tag, the data holds no column for it):
 * where a setting holds several values a rank, a tag with the blank {pct} takes the first value whose unit is a
 * percentage, any other blank the first value left, in the plan's order. A tag the setting holds no value for
 * is not shown; a tag with no blank shows as it is. Quiver's "Extra shot damage" is the plan's own rule (l.957).
 */
export function relicTags(item: string, rank: number): Line[] {
  if (!isRelic(item)) return [];
  const setting = settings[item as SettingName];
  if (setting === undefined || setting.kind !== 'columns') return [];
  const raw = setting.raw as Record<string, string>;
  const columns = Object.keys(raw);
  const now = columns[rank - 1];
  const before = columns[rank - 2];
  if (now === undefined) return [];
  const parts = (cell: string): string[] => cell.split('/').map((p) => p.trim());
  const units = (setting.unit ?? '').split(' / ');
  const free = parts(raw[now]!).map((_, i) => i);
  const lines: Line[] = [];
  // The tags stand in the order of the plan's rows (GAME-PLAN-text.md l.951-977), which the data gives
  // (views.relicCardLines): text.json's own keys come out by the alphabet.
  for (const key of relicCardLineKeys(item)) {
    const [blank] = blanks(all[key]!);
    if (blank === undefined) { lines.push({ key, vars: {} }); continue; }
    const ratio = RATIO_TAGS[key];
    if (ratio !== undefined) {
      // GAME-PLAN-text.md l.957: the change from the rank before, new / old - 1, as a whole percentage.
      const shares = settings[ratio].value as number[];
      const [to, from] = [shares[rank - 1], shares[rank - 2]];
      const pct = to === undefined || from === undefined ? 0 : Math.round((to / from - 1) * PCT);
      if (pct !== 0) lines.push({ key, vars: { [blank]: pct } });
      continue;
    }
    const isPct = (i: number): boolean => /^(%|Percentage)/.test(units[i] ?? '');
    const at = blank === 'pct' ? free.find(isPct) : free.find((i) => !isPct(i)) ?? free[0];
    if (at === undefined) continue;
    free.splice(free.indexOf(at), 1);
    const text = parts(raw[now]!)[at]!;
    const old = before === undefined ? undefined : parts(raw[before]!)[at];
    const step = Number((Number(text) - (old === undefined ? 0 : Number(old))).toFixed(Math.max(decimals(text), decimals(old ?? ''))));
    if (step !== 0) lines.push({ key, vars: { [blank]: step } });
  }
  return lines;
}

/** The lines of the body of a card: what picking it gives at this rank. */
export function bodyLines(kind: 'weapon' | 'relic' | 'heal' | 'gold', item: string | null, rank: number, land: number): Line[] {
  if (kind === 'heal') return [{ key: 'run.card.fallback_heal_text', vars: { pct: settingNumber('full_build_heal') * PCT } }];
  // The gold of a full build is worth the land's factor (SCREENS-run.md l.1037; BALANCE.md l.412).
  if (kind === 'gold') return [{ key: 'run.card.fallback_gold_text', vars: { amount: settingNumber('full_build_gold') * (1 + settingNumber('land_gold_step') * (land - 1)) } }];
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
export function partnerItems(kind: 'weapon' | 'relic' | 'heal' | 'gold', item: string | null): string[] {
  if (item === null) return [];
  const byName = (name: string): string | undefined => Object.keys(weaponRows).find((id) => weaponRows[id]!.armoury['Shown name'] === name);
  if (kind === 'relic') return evolves(item).slice(0, PARTNERS_TOLD).map(byName).filter((id): id is string => id !== undefined);
  if (kind !== 'weapon') return [];
  const name = weaponRows[item]?.armoury['Shown name'];
  const relic = name === undefined ? undefined : Object.keys(relicRows).find((id) => evolves(id).includes(name));
  return relic === undefined ? [] : [relic];
}
/** The most weapons a relic's partner line names (the line's two forms, `partner_evolves_one` and `_two`). */
const PARTNERS_TOLD = 2;

/** The partner line of a card; null where the plan gives none (a fallback, an item with no recipe). */
export function partnerLine(kind: 'weapon' | 'relic' | 'heal' | 'gold', item: string | null): Line | null {
  if (item === null) return null;
  if (kind === 'relic') {
    const [a, b] = evolves(item);
    if (a === undefined) return null;
    return b === undefined ? { key: 'run.card.partner_evolves_one', vars: { base_weapon: a } } : { key: 'run.card.partner_evolves_two', vars: { base_weapon_a: a, base_weapon_b: b } };
  }
  if (kind !== 'weapon') return null;
  const name = weaponRows[item]?.armoury['Shown name'];
  const relic = name === undefined ? undefined : Object.keys(relicRows).find((id) => evolves(id).includes(name));
  return relic === undefined ? null : { key: 'run.card.partner_evolve', vars: { relic: relicRows[relic]!.name } };
}
