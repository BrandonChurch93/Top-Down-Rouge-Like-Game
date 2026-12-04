// THE READER OF WHAT IS DRAWN (O500). Not written yet: this stand-in says nothing is drawn, so that the test
// that holds the reader to the painter (tests/ui/kit_lacking.test.ts) is seen red before the reader is read.
import type { Piece } from '../../../src/ui/kit-register';
import type { KitRegister } from '../../../src/ui/kit-register';
import type { LayoutElement } from '../../../src/ui/layouts';
import type { Rect } from '../../../src/ui/window-rule';

export interface Verdict { drawn: boolean; how: string }

export const boxOf = (el: LayoutElement): Rect => ({ x: el.box?.[0] ?? 0, y: el.box?.[1] ?? 0, width: el.box?.[2] ?? 1, height: el.box?.[3] ?? 1 });

export function drawnOf(_register: KitRegister, piece: Piece, _rect: Rect): { part: Verdict; state: Verdict | null } {
  const none: Verdict = { drawn: false, how: 'no_reader' };
  return { part: none, state: piece.state === undefined ? null : none };
}
