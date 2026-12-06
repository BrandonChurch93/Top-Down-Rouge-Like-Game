// What the first defeat's gold can buy: the fills of the blank `{upgrade}` of `run.defeat.first_buy_hint`, read
// from the data. One place for the family, so that the test of the fills by the plan's model
// (tests/data/blank-fills.test.ts), the test of the fit in the Defeat layouts (tests/data/first-buy-hint-fit.test.ts)
// and whoever shows the hint read the same list.
//
// The row `{upgrade}` of the plan's table of blanks (game-plan/GAME-PLAN-text.md, read through
// src/data/provenance/text.json): "A thing the first defeat's gold can buy: an upgrade kind or a starter (LR58)."
//   a kind     a string of the Upgrades whose last part is the name of a setting of the kind (`up_<kind>`);
//   a starter  a weapon of the Store whose cell "Opened by" holds the last word of the row's own pair, and whose
//              price is not nothing (a weapon owned from the start is bought by no gold).
// No name of the game is typed: the word of the starters is read from the row, the kinds from the settings.
import textData from '../../src/data/text.json';
import textProvenance from '../../src/data/provenance/text.json';
import catalogueData from '../../src/data/catalogue.json';
import settingsData from '../../src/data/settings.json';

type Cell = { raw?: string } | undefined;
const strings = (textData as unknown as { strings: Record<string, string> }).strings;
const prov = textProvenance as unknown as Record<string, { filledFrom?: string } | undefined>;
const groups = (catalogueData as unknown as { groups: Record<string, { items: Record<string, Record<string, Cell>> }> }).groups;
const settings = settingsData as unknown as Record<string, unknown>;
const STORE = (g: string) => g.startsWith('Store and Outfitter / ');
const NAME = 'Shown name', OPENED = 'Opened by', PRICE = 'Price (gold)';

/** The key of the hint and its blank: the one string of the plan that holds `{upgrade}`. */
export const UPGRADE_BLANK = 'upgrade';
export function firstBuyHintKey(): string {
  const holding = Object.keys(strings).filter((k) => strings[k]!.includes(`{${UPGRADE_BLANK}}`));
  if (holding.length !== 1) throw new Error(`{${UPGRADE_BLANK}}: ${holding.length} strings of the plan hold the blank, and the hint of the first buy is one`);
  return holding[0]!;
}

/** The names of the kinds of upgrade, as the data writes them (in capitals). */
export function upgradeKindNames(): string[] {
  return Object.keys(strings).filter((k) => { const last = /^menu\.upgrades\.(up_[a-z_]+)$/.exec(k)?.[1]; return last !== undefined && Object.hasOwn(settings, last); }).map((k) => strings[k]!);
}

/** The shown names of the starters gold buys. */
export function buyableStarterNames(): string[] {
  const said = prov[`{${UPGRADE_BLANK}}`]?.filledFrom ?? '';
  const m = /\ban upgrade kind or a ([a-z]+)\b/.exec(said);
  if (m === null) throw new Error(`{${UPGRADE_BLANK}}: its row in the plan's table of blanks no longer reads "an upgrade kind or a <word>": "${said}"`);
  const word = new RegExp(`\\b${m[1]!}\\b`, 'i');
  return Object.entries(groups).filter(([g]) => STORE(g)).flatMap(([, g]) => Object.values(g.items))
    .filter((r) => word.test(r[OPENED]?.raw ?? '') && Number((r[PRICE]?.raw ?? '').replaceAll(',', '')) > 0)
    .map((r) => r[NAME]?.raw).filter((v): v is string => v !== undefined && v !== '');
}

/** Every fill of the blank: the kinds and the starters, each once. */
export function firstBuyFills(): string[] {
  const kinds = upgradeKindNames(), starters = buyableStarterNames();
  if (kinds.length < 2 || starters.length < 2) throw new Error(`{${UPGRADE_BLANK}}: ${kinds.length} kinds of upgrade and ${starters.length} starters to buy were read from the data`);
  return [...new Set([...kinds, ...starters])];
}

/**
 * A name in mixed case: of each word the first letter as it stands, the others small. The row of the blank says
 * the name "is filled with the name in mixed case"; the data writes a kind's name in capitals alone.
 */
export const mixedCase = (name: string): string => name.replace(/\p{L}+/gu, (w) => w[0]! + w.slice(1).toLowerCase());
