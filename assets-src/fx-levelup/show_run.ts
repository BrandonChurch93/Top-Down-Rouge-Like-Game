// THE SCHEDULE'S OWN FRAMES, STEP BY STEP, FOR THE LEVEL UP DEV PAGE (src/world/effects/dev/levelup.ts; RECIPE.md, "The show's page"). Not of the
// game and not built by it: bundled in a folder of /tmp that holds the cards and chests builder's src/app/hand-moment/{index,parts,stage,data}.ts
// and the data's settings as they stand at the sha the sheet names, beside this tree's src/sim, and run by node. For every step of DK_SECONDS
// seconds (4 if not said), moving and under Reduce Motion, it prints what `partsOf` and `stageOf` say of the frame: the entrance as long as the
// input stays shut, then the rest; `since` counts on from the hand's first step, as the player counts it. Three cards.
import { partsOf } from './app/hand-moment/parts';
import { stageOf } from './app/hand-moment/stage';
import { momentData, partsData, stageData } from './app/hand-moment/data';
import { ticksOf } from './sim/contract/index';
const rows: unknown[] = [];
const cards = 3;
const seconds = Number(process.env.DK_SECONDS ?? '4');
for (const reduce of [false, true]) {
  // the entrance is drawn for the whole length the input stays shut (`shown` of ./index.ts: `stepsFor`, not `holds`, which is the rules' hold less the guard)
  const md = momentData();
  const entrance = ticksOf(reduce ? md.reduceMotionInputOpensS : md.inputOpensS);
  for (let step = 0; step <= ticksOf(seconds); step++) {
    const moment = step < entrance ? ({ name: 'entrance', step, steps: entrance, since: step } as never) : ({ name: 'rest', since: step } as never);
    rows.push({ reduce, step, entrance, name: step < entrance ? 'entrance' : 'rest', parts: partsOf(moment, cards, reduce, partsData()), stage: stageOf(moment, reduce, stageData()) });
  }
}
console.log(JSON.stringify({ hz: ticksOf(1), rows }));
