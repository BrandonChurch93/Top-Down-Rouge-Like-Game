// THE MOMENTS OF THE FROSTFIRE MAELSTROM'S SHATTER, THROUGH ITS LIFE, on a ride that meets one (the lead's fx58,
// fault (iii): "say in your record which ride meets a shatter"). Reads what rings_moments.mjs wrote for that ride
// (the shatters it kept: the beat's step and place, by the rules' own event) and the ride's scan (the knight and
// the view a step, assets-src/fx-curse/rooted_ride.mjs), and writes, for rings_cells.py, the steps of each burst's
// life: the scene lists the burst from the beat's tick for its own burst life (src/scenes/level/model.ts, "THE
// SHATTERS OF THE FROSTFIRE MAELSTROM"; the life is the scene's word LIFE_S.burst of standin-style.ts, turned to
// ticks by the contract's ticksOf: both read here by name, no number of the game typed).
//
//   node assets-src/fx-maelstrom/shatter_moments.mjs --moments <rings_moments' file> --scan <the ride's scan> --out <moments.json>
//
// THE MOMENTS of a burst, by its age in steps: `first` (the beat's own step), then the SHARES of its life, `last`
// (its last step) and `gone` (the step after: the scene lists it no more). A burst with a step of its life covered
// by an overlay, or held still by the rules, is left out and said (its age would not be its steps).
import { readFileSync, writeFileSync } from 'node:fs';
import { args } from '../../tools/lib.mjs';
import { openTs } from '../../tools/load-ts.mjs';

const a = args();
const SHARES = [[1, 8], [1, 4], [1, 2], [3, 4]];   // PICKS: the shares of the life shown between its first and its last step
const src = JSON.parse(readFileSync(a.moments, 'utf8'));
const scan = JSON.parse(readFileSync(a.scan, 'utf8'));
const ts = await openTs();
try {
  const { LIFE_S } = await ts.load('src/scenes/level/standin-style.ts');
  const { ticksOf } = await ts.load('src/sim/contract/ticks.ts');
  const life = ticksOf(LIFE_S.burst);
  const covered = new Set(scan.covered);
  const moments = [], said = [];
  let n = 0;
  for (const m of src.moments.filter((x) => x.kind === 'shatter')) {
    const ages = [['first', 0], ...SHARES.map(([p, q]) => [`${p} of ${q}`, Math.round((life * p) / q)]), ['last', life - 1], ['gone', life]];
    const steps = ages.map(([, age]) => m.beat + age);
    if (steps.some((s) => s > scan.steps) || Array.from({ length: life + 1 }, (_, k) => m.beat + k).some((s) => covered.has(s))) { said.push(`the shatter of step ${m.beat}: a step of its life is covered or past the ride's end, left out`); continue; }
    n++;
    for (const [name, age] of ages) {
      const k = scan.track[m.beat + age - 1];
      moments.push({ asked: `shatter${n}-age${String(age).padStart(2, '0')}`, name, age, life, show: m.beat + age, kind: 'shatter', beat: m.beat, at: m.at, knight: [k[0], k[1]], view: { x: k[2], y: k[3], w: k[4], h: k[5] } });
    }
  }
  if (n === 0) throw new Error('shatter moments: no shatter of the ride can be shown whole');
  writeFileSync(a.out, JSON.stringify({ weapon: src.weapon, level: src.level, window: src.window, seed: src.seed, steps: src.steps, until: src.until, end: src.end, cooldowns: src.cooldowns, shatters: src.shatters,
    picks: { ...src.picks, SHARES }, life, moments }));
  console.log(`shatter moments: ${src.level} ${src.window}: ${src.shatters} shatters in ${src.steps} steps, ${n} shown through a life of ${life} steps; steps ${moments.map((x) => x.show).join(' ')}${said.length ? '; ' + said.join('; ') : ''}`);
} finally { await ts.close(); }
