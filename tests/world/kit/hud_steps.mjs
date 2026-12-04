// O864, where a ride is stilled to look at the HUD's bars: the step of a committed replay at which the
// experience bar is fullest (the rider's experience over what its level needs, read with no overlay up), and
// the first step at which a chest's opening stands at each of its stages. Found by playing the replay
// headless with the rules' own modules (tools/lib/replay-run.mjs); nothing of the game is typed: what a level
// needs is asked of the rules (`xpForNextLevel` of the module that holds it), the overlay's words are the
// state's own.
//   node tests/world/kit/hud_steps.mjs --replay <file> [--until <step>]
// `--until` looks at the steps before that one alone (a still of the page can be made only as far as the page
// keeps the replay's checkpoints).
// Writes `XP <step> <current> <need>` and a line `CHEST <stage> <step>` for each stage met. Not a test; the
// stills are made at those steps by tests/world/kit/field_stills.mjs.
import { args } from '../../../tools/lib.mjs';
import { isRefusal, openRules, readReplay } from '../../../tools/lib/replay-run.mjs';

const a = args();
if (typeof a.replay !== 'string') {
  console.error('kit hud steps: --replay <file> is needed');
  process.exit(1);
}
const rules = await openRules();
let code = 1;
try {
  const { sim, data } = rules;
  const file = readReplay(a.replay).replay;
  try {
    sim.refuseReplay(file, data);
  } catch (e) {
    console.error(`kit hud steps: FAIL  ${a.replay}: ${isRefusal(e) ? `REFUSED (${e.name}): ` : ''}${e.message}`);
    process.exit(1);
  }
  const inputs = new Map();
  for (const input of file.inputs) {
    const { tick, ...body } = input;
    if (!inputs.has(tick)) inputs.set(tick, []);
    inputs.get(tick).push(body);
  }
  const modules = sim.buildModules();
  const holder = Object.values(modules).find((m) => m && typeof m.xpForNextLevel === 'function');
  if (!holder) {
    console.error('kit hud steps: FAIL  no module of the rules answers xpForNextLevel');
    process.exit(1);
  }
  const run = sim.createSim(file.start, file.seed, file.capRow, modules, { data, buildCommit: file.buildCommit ?? '' });
  let best = null;
  const chest = new Map();
  const until = a.until === undefined ? file.steps : Math.min(file.steps, Number(a.until) - 1);
  for (let played = 0; played < until; played++) {
    run.step(inputs.get(played) ?? []);
    const s = run.state;
    const over = s.run.overlay;
    if (over === null && s.run.pause === null) {
      const need = holder.xpForNextLevel(s);
      if (need > 0 && (best === null || s.xp.current * best.need > best.current * need)) best = { step: played + 1, current: s.xp.current, need };
    } else if (over !== null && over.kind === 'chest' && !chest.has(over.stage)) chest.set(over.stage, played + 1);
  }
  if (best !== null) { console.log(`XP ${best.step} ${best.current} ${best.need}`); code = 0; }
  for (const [stage, step] of chest) console.log(`CHEST ${stage} ${step}`);
} finally {
  await rules.close();
}
process.exit(code);
