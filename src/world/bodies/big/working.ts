// WORKING LOOKS: the big bodies whose keys are cut and whose painters stand while the look sample of their land is
// not approved. They are lines of NO door of the game: `LINES`, `BODIES` and `installBig()` (./index.ts) name none
// of them, no pack of the game's list (src/world/sheets/packs.json) holds a frame of them, and the scene draws its
// stand-in for them as before. The big bodies' dev page (./dev/dev.ts) alone draws them, beside the game's lines.
//
// LAND 6'S THREE GIANTS (game-plan/boss-cards/LA6-ashen-citadel.md l.169 to l.209): the Giant Ash Thrall, the Giant
// Hellhound and the Giant Iron Juggernaut. The lead's word of Dec 9, 2026, 6:26 PM MT: "working looks; 38 sheets
// of keys (12, 13, 13) by the build of lands 7 and 8; one sheet of every cut key of a giant to me before the code;
// nothing is called finished before the look sample is approved".
//
// WHY A FILE OF ITS OWN AND NOT ./index.ts: the game's door then does not change by a body no player can see (the
// lead's ruling of Dec 5, 2026, 8:48 PM MT: "NOTHING A PLAYER CANNOT SEE IS PACKED"), and the measures of other
// builders that stand on that door's bytes (assets-src/body-common/proof/boss-flash.json holds the sha256 of
// ./index.ts) stand. A body leaves this file for ./index.ts (its line, its top, its export) in the rev in which
// its land's look sample is approved and its pack is made: tests/world/bodies/big/land6.test.ts goes red where a
// pack of the game's list is named by a line here.
import type { BodyLine } from '../index';
import type { FrameBook } from '../regular';
import { GIANT_JUGGERNAUT_PART, chargerGiantBody } from './charger';
import { GIANT_HELLHOUND_PART, flankerGiantBody } from './flanker';
import { GIANT_ASH_PART, giantBody } from './giant';
import { bigPainter } from './painter';
import type { BigBody } from './painter';
import { partKeys } from './plan';

/** A body made at its first asking and kept. */
function once(make: () => BigBody): () => BigBody {
  let body: BigBody | null = null;
  return () => (body ??= make());
}

const ashOnce = once(() => giantBody(GIANT_ASH_PART));
const hellhoundOnce = once(() => flankerGiantBody(GIANT_HELLHOUND_PART));
const juggernautOnce = once(() => chargerGiantBody(GIANT_JUGGERNAUT_PART));

const ASH = partKeys(GIANT_ASH_PART);
const HELLHOUND = partKeys(GIANT_HELLHOUND_PART);
const JUGGERNAUT = partKeys(GIANT_JUGGERNAUT_PART);

/** The lines of the working looks, in the words of the game's lines (./index.ts, LINES). The dev page draws from both lists. */
export const WORKING_LINES: readonly BodyLine[] = [
  { pack: ASH.pack, look: ASH.look, form: ASH.form, painter: (frames: FrameBook) => bigPainter(ashOnce(), frames) },
  { pack: HELLHOUND.pack, look: HELLHOUND.look, form: HELLHOUND.form, painter: (frames: FrameBook) => bigPainter(hellhoundOnce(), frames) },
  { pack: JUGGERNAUT.pack, look: JUGGERNAUT.look, form: JUGGERNAUT.form, painter: (frames: FrameBook) => bigPainter(juggernautOnce(), frames) },
];
