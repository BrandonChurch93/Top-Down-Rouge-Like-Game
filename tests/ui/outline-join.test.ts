// The outline of an outlined word has round corners (O1631, the lead's order of Dec 5, 2026, 11:40 AM MT:
// "THE SPIKE: the outlined numerals stroke join ... a stroke with no join named, so the canvas default mitre.
// Cure: a round join ... for every outlined word, not the clock alone"). With no join named the canvas joins a
// stroke's corners with a mitre, and at a sharp corner of a letter the mitre stands far out of the outline: the
// dark spike from the 5 of the clock up to the XP bar. Held here, with no canvas: every treatment of the styles
// whose base has a stroke, laid by the painter, names the round join on that stroke. The pixels on a real
// canvas are read by tests/ui/stills/outline-edge-check.mjs.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { NO_KIT } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import { treatmentDress, TREATMENTS } from '../../src/ui/treatment';
import type { Rect } from '../../src/ui/window-rule';

/** The canvas's own word for a corner that is a part of a circle: it stands half the stroke out of the corner, never further. */
const ROUND: CanvasLineJoin = 'round';

describe('the outline of an outlined word', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;
  let Painter: Paint['ScreenPainter'];
  // Made up: a room, a size and a colour of this test, none of the game.
  const ROOM: Rect = { x: 100, y: 60, width: 400, height: 80 };
  const SIZE_PX = 40;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    // Node has no canvas to measure a word on: the word is made unmeasured.
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = new pixi.Text({ text: item.text });
        made.label = `word:${item.text}`;
        return made;
      }
    };
  });

  const kit = (): Kit => ({ register: NO_KIT, texture: () => undefined, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: [] }) as unknown as Kit;
  type Kid = { constructor: unknown; style: { stroke: { width: number; join: string } | null | undefined }; children: Kid[] };

  it('every treatment whose base has a stroke: the stroke is joined round, and no other copy of the word has a stroke', () => {
    const stroked: string[] = [];
    for (const name of TREATMENTS) {
      const dress = treatmentDress(name);
      if (dress === null || dress.base === null || dress.base.stroke <= 0) continue;
      const painter = new Painter(kit());
      const word: Item = { kind: 'text', rect: ROOM, text: name, color: { color: 0, alpha: 1 }, sizePx: SIZE_PX, weight: 700, align: 'center', valign: 'middle', lines: 1, lineHeight: 1, alpha: 1, treatment: name } as Item;
      painter.show({ items: [word], controls: [], scrolls: [] }, null, null);
      const copies: Kid[] = (painter.root as unknown as Kid).children.filter((kid) => (kid.constructor as unknown) === pixi.Text);
      const outlines = copies.filter((kid) => (kid.style.stroke?.width ?? 0) > 0);
      expect(outlines.length, name).toBe(1);
      expect(outlines[0]!.style.stroke!.width, name).toBe(dress.base.stroke * SIZE_PX);
      expect(outlines[0]!.style.stroke!.join, name).toBe(ROUND);
      stroked.push(name);
    }
    console.log(`outline: ${stroked.length} treatments with a stroked base, each joined ${ROUND}: ${stroked.join(', ')}`);
    expect(stroked.length).toBeGreaterThan(0);
  });
});
