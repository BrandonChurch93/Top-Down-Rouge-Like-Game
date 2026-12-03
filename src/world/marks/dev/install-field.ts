// The dev page's line for the field's numbers: the world's door on a trial pack that holds Q8's part
// `ui-kit` (made by `node pipeline/art/pack.mjs --src <the sources and Q8's part> --out
// out/work/marks-paint/assets`; git ignores it), the marks, and the field's numbers once the shared pack
// stands. The game's own packs (public/assets/) hold no such part until Q1 packs it.
import { install } from '../../index';
import { installField, installMarks } from '../index';

const door = install('/out/work/marks-paint/assets/');
installMarks();
void door.ready
  .then((shared) => {
    if (!shared || !installField()) console.error('marks dev: the trial pack holds no picture of the field (ui-kit)');
    return door.enter('LA1.1');
  })
  .then((land) => {
    const faults = door.faults();
    if (!land || faults.length > 0) console.error(`marks dev: the painted floor did not load: ${faults.join('; ') || 'no pack for the level'}`);
  });
