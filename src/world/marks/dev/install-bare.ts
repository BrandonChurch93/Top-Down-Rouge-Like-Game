// The dev page's line for the contrast screen's floor: the painted floor with no mark on it. The four rows
// of this part are given painters that lay nothing, so that the scene lays no stand-in of theirs either:
// the still is the clean floor under the bodies at the same step, to hold a marked still against (screen.py).
import type { WorldPainter } from '../../../contracts/world';
import { ANY, install, register } from '../../index';
import { MARK_ROWS } from '../index';

const nothing: WorldPainter = () => {};
const door = install();
for (const [kind, look] of MARK_ROWS) register(kind, look, ANY, nothing);
void door.ready
  .then(() => door.enter('LA1.1'))
  .then((land) => {
    const faults = door.faults();
    if (!land || faults.length > 0) console.error(`marks dev: the painted floor did not load: ${faults.join('; ') || 'no pack for the level'}`);
  });
