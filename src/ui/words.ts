// Every word a screen shows comes from src/data/ by its text key; none is typed in the screens.
import { catalogue, levels, relics, strings } from '../data/index';

/** The end of the braces opened at `from` (the index of a "{"); -1 when they never close. */
function closing(text: string, from: number): number {
  let depth = 0;
  for (let i = from; i < text.length; i++) {
    if (text[i] === '{') depth += 1;
    else if (text[i] === '}') { depth -= 1; if (depth === 0) return i; }
  }
  return -1;
}

/** Fill a text of the data: "{name}" takes the blank's value; "{n, plural, one {..} other {..}}" (the form the data writes its plurals in) takes the branch of the count, "#" in it being the count. */
export function fill(text: string, vars: Record<string, string | number>): string {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf('{', i);
    if (open < 0) { out += text.slice(i); break; }
    const close = closing(text, open);
    if (close < 0) { out += text.slice(i); break; }
    out += text.slice(i, open);
    const inner = text.slice(open + 1, close);
    const plural = /^\s*(\w+)\s*,\s*plural\s*,/.exec(inner);
    if (plural) {
      const name = plural[1]!;
      const n = Number(vars[name]);
      const branches: Record<string, string> = {};
      let at = plural[0].length;
      for (;;) {
        const b = inner.indexOf('{', at);
        if (b < 0) break;
        const e = closing(inner, b);
        if (e < 0) break;
        branches[inner.slice(at, b).trim()] = inner.slice(b + 1, e);
        at = e + 1;
      }
      // English, the one language of the data: "one" is the count 1; an exact "=n" branch comes first.
      const branch = branches[`=${n}`] ?? (n === 1 ? branches['one'] : undefined) ?? branches['other'] ?? '';
      out += fill(branch.replace(/#/g, name in vars ? String(vars[name]) : '#'), vars);
    } else if (/^\w+$/.test(inner)) out += inner in vars ? String(vars[inner]) : `{${inner}}`;
    else out += `{${fill(inner, vars)}}`;
    i = close + 1;
  }
  return out;
}

/** The words of a text key with its blanks filled. A key the data does not hold is shown as itself, in brackets: a fault to see, not to hide. */
export function words(key: string, vars: Record<string, string | number> = {}): string {
  const text = (strings as Record<string, string>)[key];
  if (text === undefined) return `[${key}]`;
  return fill(text, vars);
}

export const hasWords = (key: string): boolean => key in (strings as Record<string, string>);

const shown = new Map<string, string>();
function norm(id: string): string { return id.toLowerCase().replace(/[^a-z0-9]+/g, ''); }

/** The shown name of an item of the catalogue, by the id a layout or the state names it with. */
export function nameOf(id: string): string {
  if (shown.size === 0) {
    for (const group of Object.values(catalogue)) {
      for (const [itemId, row] of Object.entries(group.items as Record<string, Record<string, { raw?: string } | undefined>>)) {
        // An evolved weapon is named in its base weapon's row.
        const evolvedId = row['Evolved ID']?.raw;
        const evolvedName = row['Evolved name']?.raw;
        if (evolvedId !== undefined && evolvedName !== undefined) { shown.set(norm(evolvedId), evolvedName); shown.set(norm(evolvedName), evolvedName); }
        const name = row['Shown name']?.raw;
        if (name === undefined) continue;
        shown.set(norm(itemId), name);
        shown.set(norm(name), name);
      }
    }
    // The relics are a table of their own (BALANCE-build.md), named by their setting ids.
    for (const [id, row] of Object.entries(relics.items)) { shown.set(norm(id), row.name); shown.set(norm(row.name), row.name); }
  }
  // A land is named by its code (levels.json: "LA1" is Borderland Keep).
  const land = levels.find((l) => l.code === id);
  if (land !== undefined) return land.name;
  const tail = id.replace(/^(relic|weapon|mount|enemy|boss)_/, '');
  const known = shown.get(norm(id)) ?? shown.get(norm(tail));
  if (known !== undefined) return known;
  // A stage of the mount's mutation is named by its own text key.
  if (hasWords(`card.mutation.${id}.name`)) return words(`card.mutation.${id}.name`);
  // PICK (game-plan/GAME-PLAN-systems.md, the results' damage per weapon; the weapons module counts a mutation
  // line's damage under "mutation_<line>", src/sim/weapons/mutation.ts l.31): the row shows the line's element word.
  const line = /^mutation_(\w+)$/.exec(id)?.[1];
  if (line !== undefined && hasWords(`card.element.${line}`)) return words(`card.element.${line}`);
  return `[${id}]`;
}
