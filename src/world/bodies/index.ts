// The painted bodies of the field. `installBodies()` names their painters in the register of src/world/
// (kind `enemy`, the body's id as the look, the form `regular`), each for the pack that holds its frames:
// the line stands only while that pack's textures stand, so a body whose sheet is not loaded keeps the scene's
// stand-in, and every body not named here stays a stand-in and still flags itself.
import * as world from '../index';
import type { WorldKind, WorldPainter } from '../../contracts/world';
import type { FrameBook } from './regular';
import { regularBody, regularPainter } from './regular';

/** The bodies that have painted keys: the id of the data, the pack and the part of assets-src/ (part.json). */
export const PAINTED: readonly { readonly id: string; readonly pack: string; readonly part: string }[] = [
  { id: 'enemy_la1_boar_raider', pack: 'la1', part: 'body-la1-boar-raider' },
  { id: 'enemy_la1_gargoyle_hound', pack: 'la1', part: 'body-la1-gargoyle-hound' },
];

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
  for (const b of PAINTED) {
    paint(b.pack, 'enemy', b.id, 'regular', regularPainter(regularBody(b.id, b.part), frameInfo));
    named++;
  }
  return named;
}
