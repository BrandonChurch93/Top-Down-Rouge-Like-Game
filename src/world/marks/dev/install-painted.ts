// The dev page's line for the pairs on the painted floor: the door of src/world/index.ts is called as the
// app will call it (`install()`, then `enter(level)`) and the marks are registered, before the app's own
// module runs. The packs load while the capture winds the replay to its step; a load that fails is said on
// the page's console as an error, which the capture reports as a fault of the picture.
// The level is the one the proof's replay rides (kit/REQUESTS.md R8 is the app's own call, not yet on main).
import { install } from '../../index';
import { installMarks } from '../index';

const door = install();
installMarks();
void door.ready
  .then(() => door.enter('LA1.1'))
  .then((land) => {
    const faults = door.faults();
    if (!land || faults.length > 0) console.error(`marks dev: the painted floor did not load: ${faults.join('; ') || 'no pack for the level'}`);
  });
