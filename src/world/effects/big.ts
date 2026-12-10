// The offer of this folder to the big bodies' painters: the spray at the end of a big body's death. It stands in
// a file of its own because a body's painter reads it: src/world/index.ts enters ./bodies/big/index before
// ./bodies/index, and index.ts of this folder reads the bodies' list (bodyBoxOf), so a big body's painter that
// read index.ts had the bodies' list made while big/index was still open, and the BUILT page did not open
// (MEASURED Dec 10, 2026, 8:57 AM MT; tests/world/effects/big-offer.test.ts). This file reads steel.ts, said.ts
// and the register of src/world/ alone. index.ts gives both painters on as before.
import * as world from '../index';
import type { WorldPainter } from '../../contracts/world';
import { STONE, effects, packedUpToL, paintedForL } from './said';
import { bigDeathSpray as steelBigSpray, bigDeathSprayWith as steelBigSprayWith } from './steel';
import type { BigWords, FrameBook } from './steel';

/** What this file reads of the register of src/world/: the frame book of the packs entered. */
interface Sheets {
  frameInfo?: FrameBook;
}

/**
 * The spray at the end of a big body's death (the Giant Boar Raider's), for the big bodies' painter to call
 * after its last death key: with the body's own item, x and y = where the spray rises, size = the body's
 * radius, t = the share of the spray's life, facing = the body's. It is no row of the seam (the scene lists a
 * burst at the tick of the death and for its own short life; a giant's spray comes after the hitstop and the
 * keys, which only the body's painter knows). Lays nothing until the pack `common` is entered.
 */
export function bigDeathSpray(book?: FrameBook): WorldPainter {
  const pack = book ?? (world as Sheets).frameInfo;
  return steelBigSpray(pack ?? (() => null), effects, paintedForL(), packedUpToL(), STONE);
}

/** bigDeathSpray under the words given (steel.ts, BigWords): a sheet's offer on the dev page; the game calls bigDeathSpray. */
export function bigDeathSprayWith(words: BigWords, book?: FrameBook): WorldPainter {
  const pack = book ?? (world as Sheets).frameInfo;
  return steelBigSprayWith(words, pack ?? (() => null), effects, paintedForL(), packedUpToL(), STONE);
}
