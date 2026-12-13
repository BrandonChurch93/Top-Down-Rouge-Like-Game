// The tell sheets of level 1's bodies, all made again by one command (a landing makes the rides anew, and a
// sheet is of the ride it names): each row is one run of tell.mjs, one after the other, never two at once.
//   node src/world/sheets/dev/tells.mjs [--only <word of a row's name>] [--out <folder>]
// It prints each run's last lines and its exit code, and ends with 1 where a run did (a moment that the new
// ride no longer holds is a finding, named by tell.mjs with its counts; the row's words are then looked at
// again by hand). Where no `--out` is typed each run writes where tell.mjs writes by itself, under out/work/
// (git leaves it out): a run to look turns no committed proof. A typed `--out` is handed on to every row; the
// committed sheets are made again only by typing their folder. The stills of the window that tell.mjs writes
// beside the sheets are over the proof rule's 3 MB: there they are moved out by hand, the untracked ones alone.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const at = (p) => fileURLToPath(new URL(`../../../../${p}`, import.meta.url));
const WIDE = 'judged/la1-1-none-seed-20261203-wide.json';
// the elite Boar Raider tells on no ride of level 1 that is committed today (acts.mjs, Dec 12, on the rides stored
// anew): on level 5's wide ride of this seed it does; on the wide ride of seed 20261203 it no longer does
const FIVE = 'judged/la1-5-none-seed-20261205-wide.json';
const ROWS = [
  ['Boar Raider', ['--look', 'enemy_la1_boar_raider', '--what', 'Boar Raider', '--replay', WIDE, '--teller', 'regular', '--forms', 'regular,event,helper']],
  ['Gargoyle Hound', ['--look', 'enemy_la1_gargoyle_hound', '--what', 'Gargoyle Hound', '--replay', WIDE, '--teller', 'regular', '--forms', 'regular,event,helper']],
  ['Gargoyle Hound elite', ['--look', 'enemy_la1_gargoyle_hound', '--what', 'Gargoyle Hound elite', '--replay', WIDE, '--teller', 'elite', '--forms', 'regular,event,helper,elite', '--to', '760']],
  ['Boar Raider elite', ['--look', 'enemy_la1_boar_raider', '--what', 'Boar Raider elite', '--replay', FIVE, '--teller', 'elite', '--forms', 'regular,event,helper,elite', '--to', '760']],
  ['Ironclad Captain', ['--look', 'enemy_la1_ironclad_captain', '--what', 'Ironclad Captain', '--replay', WIDE, '--teller', 'namedElite', '--forms', 'namedElite', '--self', '--card', 'Heavy Cleave', '--to', '760']],
  ['Ironclad Captain rally', ['--look', 'enemy_la1_ironclad_captain', '--what', 'Ironclad Captain rally', '--replay', WIDE, '--teller', 'namedElite', '--forms', 'namedElite', '--self', '--card', 'Shield-Wall Rally', '--to', '760']],
  // the Ogre says the fight's pose and never a walk before a Charge: its tell beside the strike of the Charge before
  // (the ride's second Charge, whose tell lies after 760 s of the rules' clock: the first has no strike before it)
  ['Siege-Breaker Ogre', ['--look', 'enemy_la1_siege_breaker_ogre', '--what', 'Siege-Breaker Ogre', '--replay', WIDE, '--teller', 'boss', '--forms', 'boss', '--self', '--lead', '50', '--card', 'B1', '--margin', '2', '--clear', '2', '--moving', 'strike', '--walk', 'charge-strike', '--to', '790']],
];
const i = process.argv.indexOf('--only');
const only = i > 0 ? process.argv[i + 1] : '';
const o = process.argv.indexOf('--out');
if (o > 0 && (process.argv[o + 1] === undefined || process.argv[o + 1].startsWith('--'))) { console.error('tells: --out names no folder'); process.exit(1); }
const out = o > 0 ? ['--out', process.argv[o + 1]] : [];
let red = 0;
for (const [name, words] of ROWS) {
  if (only && !name.includes(only)) continue;
  const run = spawnSync('node', [at('src/world/sheets/dev/tell.mjs'), ...words, ...out], { encoding: 'utf8' });
  const lines = `${run.stdout}${run.stderr}`.trim().split('\n');
  console.log(`tells: ${name}: exit ${run.status}`);
  for (const line of lines.slice(-2)) console.log(`  ${line}`);
  if (run.status !== 0) red++;
}
console.log(`tells: ${red} of the runs ended red`);
process.exit(red ? 1 : 0);
