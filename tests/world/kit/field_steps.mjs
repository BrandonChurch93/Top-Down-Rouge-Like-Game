// O238, where a ride is stilled: the step of a committed replay at which a body of a named form takes its
// largest blow while between LOW and HIGH of its health is left, and AFTER steps on (so that the figure of
// that blow stands in the air). Found by playing the replay headless with the rules' own modules
// (tools/lib/replay-run.mjs), nothing typed of the game: the form is asked by its word of the state
// (`elite`, `giant`, `boss`), the health is the body's own.
//   node tests/world/kit/field_steps.mjs --replay <file> --form <word>
// Writes one line a body of that form (its id, its body's name, its blows, the first and the last step of
// them, and the step picked), and last `STEP <n>` for the first such body. Not a test; the stills are made at
// that step by tests/world/kit/field_stills.mjs. LOW, HIGH and AFTER are this tool's own.
import { args } from '../../../tools/lib.mjs';
import { isRefusal, openRules, readReplay } from '../../../tools/lib/replay-run.mjs';

const LOW = 0.25;
const HIGH = 0.8;
const AFTER = 6;

const a = args();
if (typeof a.replay !== 'string' || typeof a.form !== 'string') {
  console.error('kit field steps: --replay <file> --form <word> are needed');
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
    console.error(`kit field steps: FAIL  ${a.replay}: ${isRefusal(e) ? `REFUSED (${e.name}): ` : ''}${e.message}`);
    process.exit(1);
  }
  const inputs = new Map();
  for (const input of file.inputs) {
    const { tick, ...body } = input;
    if (!inputs.has(tick)) inputs.set(tick, []);
    inputs.get(tick).push(body);
  }
  const run = sim.createSim(file.start, file.seed, file.capRow, sim.buildModules(), { data, buildCommit: file.buildCommit ?? '' });
  const last = new Map();
  const blows = new Map();
  for (let played = 0; played < file.steps; played++) {
    run.step(inputs.get(played) ?? []);
    for (const e of run.state.enemies) {
      if (e.form !== a.form) continue;
      const was = last.get(e.id);
      if (was !== undefined && e.hp < was) {
        if (!blows.has(e.id)) blows.set(e.id, { body: e.body, list: [] });
        blows.get(e.id).list.push({ step: played + 1, blow: was - e.hp, left: e.hp / e.maxHp });
      }
      last.set(e.id, e.hp);
    }
  }
  let first = null;
  for (const [id, { body, list }] of blows) {
    const fit = list.filter((b) => b.left > LOW && b.left < HIGH).sort((x, y) => y.blow - x.blow || x.step - y.step)[0];
    const step = fit ? fit.step + AFTER : null;
    console.log(`kit field steps: body ${id} ${body} (${a.form}): ${list.length} blows, steps ${list[0].step} to ${list[list.length - 1].step}; ${fit ? `its largest blow with ${LOW} to ${HIGH} of its health left at step ${fit.step} (${(fit.left * 100).toFixed(0)} percent left), ${AFTER} steps on: ${step}` : 'no blow in that span'}`);
    if (first === null && step !== null) first = step;
  }
  if (first === null) console.log(`kit field steps: no body of the form ${a.form} takes a blow in ${a.replay}`);
  else { console.log(`STEP ${first}`); code = 0; }
} finally {
  await rules.close();
}
process.exit(code);
