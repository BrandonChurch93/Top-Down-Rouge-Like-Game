// Every word a screen shows comes from src/data/ by its text key; none is typed in the screens.
import { catalogue, relics, strings } from '../data/index';

/** The words of a text key with its blanks ({name}) filled. A key the data does not hold is shown as itself, in brackets: a fault to see, not to hide. */
export function words(key: string, vars: Record<string, string | number> = {}): string {
  const text = (strings as Record<string, string>)[key];
  if (text === undefined) return `[${key}]`;
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}

export const hasWords = (key: string): boolean => key in (strings as Record<string, string>);

const shown = new Map<string, string>();
function norm(id: string): string { return id.toLowerCase().replace(/[^a-z0-9]+/g, ''); }

/** The shown name of an item of the catalogue, by the id a layout or the state names it with. */
export function nameOf(id: string): string {
  if (shown.size === 0) {
    for (const group of Object.values(catalogue)) {
      for (const [itemId, row] of Object.entries(group.items as Record<string, Record<string, { raw?: string } | undefined>>)) {
        const name = row['Shown name']?.raw;
        if (name === undefined) continue;
        shown.set(norm(itemId), name);
        shown.set(norm(name), name);
      }
    }
    // The relics are a table of their own (BALANCE-build.md), named by their setting ids.
    for (const [id, row] of Object.entries(relics.items)) { shown.set(norm(id), row.name); shown.set(norm(row.name), row.name); }
  }
  const tail = id.replace(/^(relic|weapon|mount|enemy|boss)_/, '');
  return shown.get(norm(id)) ?? shown.get(norm(tail)) ?? `[${id}]`;
}
