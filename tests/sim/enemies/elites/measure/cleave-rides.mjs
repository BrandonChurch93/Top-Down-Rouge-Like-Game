// Rides for the measure beside this file (cleave-window.mjs), where the capture agent's judged set does not
// serve (its word of Dec 3, 2026, 10:25 PM MT: the set holds LA1.1 alone). No test, and nothing of the repo
// is written: the replays go to the folder named by --out, outside the tree.
//
//   node tests/sim/enemies/elites/measure/cleave-rides.mjs --levels LA1.2,LA1.3 --windows wide,ipad --seed <n> --out <folder>
//
// A ride is the capture agent's own (tools/lib/judged-ride.mjs: windowStart, recordRide), by the riders' TEST
// RIDER as the riders' table of the levels rides him (bots/levels-ride.ts: TEST_RIDER, the start of
// TEST_RIDER_AS with RunStart.keptAlive). PICK (the lead's row names "every level that holds a Captain" and
// no rider for the levels the set does not hold): that rider, because the riders' table says he reaches every
// level's own end, so every level's Captain is met; a rider of the plan may fall before the Captain's slot.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { at } from '../../../../../tools/lib.mjs';
import { recordRide, windowStart } from '../../../../../tools/lib/judged-ride.mjs';
import { openRules } from '../../../../../tools/lib/replay-run.mjs';

const args = process.argv.slice(2);
const word = (name) => {
  const i = args.indexOf(name);
  if (i < 0 || args[i + 1] === undefined) throw new Error(`${name} is needed`);
  return args[i + 1];
};
const levels = word('--levels').split(',');
const windows = word('--windows').split(',');
const seed = Number(word('--seed'));
const out = word('--out');
mkdirSync(out, { recursive: true });

const rules = await openRules();
try {
  const cfg = JSON.parse(readFileSync(at('config/showcase.json'), 'utf8'));
  const bots = await rules.load('bots/index.ts');
  const io = { read: (file) => readFileSync(at(file), 'utf8') };
  for (const level of levels) {
    for (const name of windows) {
      const start = await windowStart(rules, cfg, name);
      const replay = await recordRide(rules, io, { level, rider: bots.TEST_RIDER_AS, seed, start, keptAlive: true });
      const file = path.join(out, `${level.toLowerCase().replace('.', '-')}-${bots.TEST_RIDER}-seed-${seed}-${name}.json`);
      writeFileSync(file, JSON.stringify(replay));
      console.log(`${file}: ${replay.steps} steps, ends in ${replay.end?.route ?? 'no end'}`);
    }
  }
} finally {
  await rules.close();
}
