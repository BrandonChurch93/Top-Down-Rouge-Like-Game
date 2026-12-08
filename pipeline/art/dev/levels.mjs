// What each level of a land loads of its pack, by the ledger's own count (4 bytes a pixel, no mipmaps): the
// pack's base and the groups of the bodies the level shows (src/world/sheets/levels.ts, groupsOf; PACK.md,
// The groups), JOINED to the groups of the bodies the scene says the level can show, as the door joins them
// (`enter(level, shown)`; `shownOf` below). The game reads none of this: it is the table for the ledger of picture memory and for the
// played check, kept in pipeline/art/LEVELS.tsv; tests/world/sheets/groups.test.ts holds the file to the
// packs on disk and to the made data, so it is never older than they are.
//
//   node pipeline/art/dev/levels.mjs            print the table
//   node pipeline/art/dev/levels.mjs --write    and keep it in pipeline/art/LEVELS.tsv
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { at } from '../../../tools/lib.mjs';
import { openTs } from '../../../tools/load-ts.mjs';

export const FILE = 'pipeline/art/LEVELS.tsv';

/** The form whose bodies can say the further picture on a level of the tougher tier (src/scenes/level/model.ts, pictureOf). */
const TOUGHER_FORM = 'regular';

/**
 * The bodies a level can show, as the scene says them to the door: a reader of a level's name. A PLAIN
 * READING of the director's `levelBodies` (src/sim/director/index.ts), a row a body and form in its order:
 * the look the scene's `bodyLook` gives the body and the director's form; a `regular` on a level from the
 * tougher tier on stands TWICE, in the first picture and then in the further (src/scenes/level/kinds.ts,
 * FURTHER_PICTURE, tougherFromLevel; the lead's rulings of Dec 7, 2026, 9:40 AM and 3:07 PM MT: the tougher
 * forms arrive one role at a time beside plain ones, so the scene's list says both).
 * It is the scene's builder's `levelLooks` (src/scenes/level/level-looks.ts on agent/scene-t49 f58369b8, his
 * mail of Dec 5, 2026, 1:34 PM MT) read by its parts, since his file is not on this tree's main; once it is,
 * this reader gives way to his one function. `sim`, `contract`, `kinds`: the three modules, loaded by the asker.
 * @param {{ sim: any, contract: any, kinds: any }} modules
 * @returns {(level: string) => { look: string, form: string, picture: number | undefined }[]}
 */
export function shownOf({ sim, contract, kinds }) {
  const data = contract.buildData();
  const tougherFrom = kinds.tougherFromLevel();
  return (level) => {
    const tougher = contract.parseLevelId(level).level >= tougherFrom;
    return sim.levelBodies(data, data.level(level)).flatMap((b) => {
      const first = { look: kinds.bodyLook(b.body).id, form: b.form, picture: undefined };
      return b.form === TOUGHER_FORM && tougher ? [first, { ...first, picture: kinds.FURTHER_PICTURE }] : [first];
    });
  };
}

/**
 * The table's text for the packs on disk: a row a level of every land whose pack has groups.
 * `shown`: the reader of the bodies a level can show (`shownOf`); with none the levels' own needs alone.
 * @param {any[]} packs
 * @param {any[]} levels
 * @param {(json: any, level: string, shown?: any) => string[] | null} groupsOf
 * @param {((level: string) => { look: string, form: string, picture: number | undefined }[]) | null} [shown]
 * @returns {string}
 */
export function tableOf(packs, levels, groupsOf, shown = null) {
  const out = ['# What a level loads of its land\'s pack: the base and the groups of its bodies. Made by: node pipeline/art/dev/levels.mjs --write', 'level\tbytes\tbase\tgroups\twhole\tnames'];
  for (const json of packs) {
    if (!json.groups) continue;
    const code = json.pack.toUpperCase();
    const land = levels.find((l) => l.code === code);
    const base = json.sheets.filter((s) => s.group === undefined).reduce((n, s) => n + s.width * s.height * 4, 0);
    for (const row of land?.levels ?? []) {
      const names = groupsOf(json, `${code}.${row.level}`, shown === null ? null : shown(`${code}.${row.level}`)) ?? Object.keys(json.groups);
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
    const shown = shownOf({ sim: await ts.load('src/sim/director/index.ts'), contract: await ts.load('src/sim/contract/index.ts'), kinds: await ts.load('src/scenes/level/kinds.ts') });
    const text = tableOf(packs, levels, groupsOf, shown);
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
