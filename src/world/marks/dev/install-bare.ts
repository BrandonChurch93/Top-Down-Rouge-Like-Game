// The dev page's line for the contrast screen's floor: the painted floor with no mark on it. The four rows
// of this part are given painters that lay nothing, so that the scene lays no stand-in of theirs either:
// the still is the clean floor under the bodies at the same step, to hold a marked still against (screen.py).
// The app's own door names the marks at boot (R8): the empty painters are named after it (after-boot.ts).
import type { WorldPainter } from '../../../contracts/world';
import { ANY, register } from '../../index';
import { MARK_ROWS } from '../index';
import { afterBoot } from './after-boot';

const nothing: WorldPainter = () => {};
afterBoot(() => { for (const [kind, look] of MARK_ROWS) register(kind, look, ANY, nothing); });
