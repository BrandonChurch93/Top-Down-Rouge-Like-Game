// The dev page's line for the scene's own stand-in marks: the four rows of this part are taken back from the
// register after the app's door named them (after-boot.ts), so the scene lays its stand-in of each. still.mjs
// holds the packs back on the same page, so the ground and the bodies are stand-ins too.
import { ANY, unregister } from '../../index';
import { MARK_ROWS } from '../index';
import { afterBoot } from './after-boot';

afterBoot(() => { for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY); });
