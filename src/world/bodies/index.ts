// The painted bodies of the field. `installBodies()` names their painters in the register of src/world/
// (kind `enemy`, the body's id as the look, each form the body comes in), each for the pack that holds its frames:
// the line stands only while that pack's textures stand, so a body whose sheet is not loaded keeps the scene's
// stand-in, and every body not named here stays a stand-in and still flags itself.
import * as world from '../index';
import type { WorldKind, WorldPainter } from '../../contracts/world';
import { FROZEN_ITEM, frozenMark } from './ice';
import type { FrameBook } from './regular';
import { regularBody, regularPainter } from './regular';

/**
 * The bodies that have painted keys: the id of the data, the pack, the part of assets-src/ (part.json) and the
 * forms that wear these keys at the regular's own size.
 * PICK (work/SAMPLE-MAP.md l.41 and l.43, MEASURED there in the replays of LA1.1): the Boar Raider comes as
 * `regular`, as `event` (stampede, ring, ambush) and as the `helper` of a boss, the Gargoyle Hound as `regular`
 * and `event`, each on the regular's radius: one body, one painter.
 * The form `elite` (work/SAMPLE-MAP.md l.42 and l.44: the elite versions of both stand in LA1.1) is the same
 * body from its elite part: the regular's keys at the Elite's length, with the elite rim by code (P8).
 */
export const PAINTED: readonly { readonly id: string; readonly pack: string; readonly part: string; readonly forms: readonly string[]; readonly elite?: true }[] = [
  { id: 'enemy_la1_boar_raider', pack: 'la1', part: 'body-la1-boar-raider', forms: ['regular', 'event', 'helper'] },
  { id: 'enemy_la1_gargoyle_hound', pack: 'la1', part: 'body-la1-gargoyle-hound', forms: ['regular', 'event'] },
  { id: 'enemy_la1_boar_raider', pack: 'la1', part: 'body-la1-boar-raider-elite', forms: ['elite'], elite: true },
  { id: 'enemy_la1_gargoyle_hound', pack: 'la1', part: 'body-la1-gargoyle-hound-elite', forms: ['elite'], elite: true },
];

/** One line of the register as a body's folder hands it over: the painter is made once the frames can be asked. */
export interface BodyLine {
  readonly pack: string;
  readonly look: string;
  readonly form: string;
  readonly painter: (frames: FrameBook) => WorldPainter;
}

/**
 * The open hook of the big bodies (src/world/bodies/big/, lent to the giants' painter): where that folder has an
 * index.ts that exports `BODIES: readonly BodyLine[]`, `installBodies()` names those lines after its own. Read
 * where it stands: with no such file this is an empty list and the build is the same.
 */
const BIG = import.meta.glob<{ BODIES?: readonly BodyLine[] }>('./big/index.ts', { eager: true });

/** Every line `installBodies()` names: the regulars' here, then the big bodies'. */
export function bodyLines(): BodyLine[] {
  const own = PAINTED.flatMap((b) => {
    const body = regularBody(b.id, b.part, b.elite === true);
    return b.forms.map((form): BodyLine => ({ pack: b.pack, look: b.id, form, painter: (frames) => regularPainter(body, frames) }));
  });
  return [...own, ...Object.values(BIG).flatMap((m) => m.BODIES ?? [])];
}

/** What the sheets add to src/world/index.ts (PACK, step 2): read where it stands, so this file builds before and after. */
interface Sheets {
  paint?(pack: string, kind: WorldKind, look: string, form: string, painter: WorldPainter): void;
  frameInfo?: FrameBook;
}

/**
 * Name the painters. Answers how many lines were named: 0 while the register has no `paint` (the sheets'
 * loader is not on this branch yet), and nothing is registered then, so no body is left undrawn.
 */
export function installBodies(register: Sheets = world as Sheets): number {
  const { paint, frameInfo } = register;
  if (!paint || !frameInfo) return 0;
  let named = 0;
  for (const line of bodyLines()) {
    paint(line.pack, 'enemy', line.look, line.form, line.painter(frameInfo));
    named++;
  }
  // The ice of the scene's `frozen` item (ice.ts, frozenMark), once for each pack that holds painted bodies:
  // it is of code alone, and stands with the bodies it is laid over. `status` is the scene's agent's word of
  // Dec 3, 2026, 12:56 PM MT (R78) and no kind of the contract on this main (src/contracts/world.ts l.15 to
  // l.17): it is named by a cast until it is, and a scene that lists no such item never asks for it.
  for (const pack of new Set(bodyLines().map((line) => line.pack))) {
    paint(pack, FROZEN_ITEM.kind as WorldKind, FROZEN_ITEM.look, FROZEN_ITEM.form, frozenMark);
    named++;
  }
  return named;
}
