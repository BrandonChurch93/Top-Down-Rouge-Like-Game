// THE SCHEDULE'S OWN SHARES, STEP BY STEP, FOR share_sheet.py (RECIPE.md, "The shares sheet"). Not of the game and not built by it: bundled in a
// folder of /tmp that holds a copy of the cards and chests builder's src/app/hand-moment/{index,parts,stage,data}.ts (as they stand at the sha the
// sheet names) beside links to this tree's src/sim and src/data, and run by node. For every step of a second, moving and under Reduce Motion, it
// prints what `partsOf` and `stageOf` say of the frame. The entrance is as long as the input stays shut (the schedule's inputOpensS, and
// reduceMotionInputOpensS under Reduce Motion), in steps by the contract's ticksOf; the step after it is the rest. Three cards.
import { holds } from './app/hand-moment/index';
import { partsOf } from './app/hand-moment/parts';
import { stageOf } from './app/hand-moment/stage';
import { momentData, partsData, stageData } from './app/hand-moment/data';
import { ticksOf } from './sim/contract/index';
const out: unknown[] = [];
const cards = 3;
for (const reduce of [false, true]) {
  const md = momentData(); const h = { entrance: ticksOf(reduce ? md.reduceMotionInputOpensS : md.inputOpensS) }; void holds;
  for (let step = 0; step <= ticksOf(1); step++) {
    const moment = step < h.entrance ? ({ name: 'entrance', step, steps: h.entrance } as never) : ({ name: 'rest' } as never);
    out.push({ reduce, step, entrance: h.entrance, name: step < h.entrance ? 'entrance' : 'rest', parts: partsOf(moment, cards, reduce, partsData()), stage: stageOf(moment, reduce, stageData()) });
  }
}
console.log(JSON.stringify({ hz: ticksOf(1), rows: out }));
