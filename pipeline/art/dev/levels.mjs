// What each level of a land loads of its pack, by the ledger's own count (4 bytes a pixel, no mipmaps): the
// pack's base and the groups of the bodies the level shows (src/world/sheets/levels.ts, groupsOf; PACK.md,
// The groups). The game reads none of this: it is the table for the ledger of picture memory and for the
// played check, kept in pipeline/art/LEVELS.tsv; tests/world/sheets/groups.test.ts holds the file to the
// packs on disk and to the made data, so it is never older than they are.
//
//   node pipeline/art/dev/levels.mjs            print the table
//   node pipeline/art/dev/levels.mjs --write    and keep it in pipeline/art/LEVELS.tsv
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { at } from '../../../tools/lib.mjs';
import { openTs } from '../../../tools/load-ts.mjs';

export const FILE = 'pipeline/art/LEVELS.tsv';

/** The table's text for the packs on disk: a row a level of every land whose pack has groups. */
export function tableOf(packs, levels, groupsOf) {
  const out = ['# What a level loads of its land\'s pack: the base and the groups of its bodies. Made by: node pipeline/art/dev/levels.mjs --write', 'level\tbytes\tbase\tgroups\twhole\tnames'];
  for (const json of packs) {
    if (!json.groups) continue;
    const code = json.pack.toUpperCase();
    const land = levels.find((l) => l.code === code);
    const base = json.sheets.filter((s) => s.group === undefined).reduce((n, s) => n + s.width * s.height * 4, 0);
    for (const row of land?.levels ?? []) {
      const names = groupsOf(json, `${code}.${row.level}`) ?? Object.keys(json.groups);
      const groups = names.reduce((n, g) => n + json.groups[g].memoryBytes, 0);
      out.push([`${code}.${row.level}`, base + groups, base, groups, json.memoryBytes, [...names].sort().join(' ')].join('\t'));
    }
  }
  return out.join('\n') + '\n';
}

async function main() {
  const list = JSON.parse(readFileSync(at('src/world/sheets/packs.json'), 'utf8')).packs;
  const packs = list.map((name) => at('public/assets', name, 'pack.json')).filter((f) => existsSync(f)).map((f) => JSON.parse(readFileSync(f, 'utf8')));
  const ts = await openTs();
  try {
    const { groupsOf } = await ts.load('src/world/sheets/levels.ts');
    const { levels } = await ts.load('src/data/index.ts');
    const text = tableOf(packs, levels, groupsOf);
    process.stdout.write(text);
    const rows = text.split('\n').filter((l) => /^LA\d/.test(l)).map((l) => l.split('\t'));
    for (const json of packs.filter((p) => p.groups)) {
      const mine = rows.filter((r) => r[0].startsWith(`${json.pack.toUpperCase()}.`));
      const most = mine.reduce((a, b) => (Number(b[1]) > Number(a[1]) ? b : a));
      console.log(`levels: ${json.pack}: the heaviest level is ${most[0]} with ${most[1]} bytes (${(Number(most[1]) / 1e6).toFixed(1)} MB) of the land's ${json.memoryBytes} whole (${(json.memoryBytes / 1e6).toFixed(1)} MB)`);
    }
    if (process.argv.includes('--write')) { writeFileSync(at(FILE), text); console.log(`levels: wrote ${FILE}`); }
  } finally { await ts.close(); }
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await main();
