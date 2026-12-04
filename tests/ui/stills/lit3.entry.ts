// The page of tests/ui/stills/lit3.mjs (the lead's ruling of Dec 4, 2026, 5:09 AM MT: an `hl` word's colour,
// the painter's half): each asked words element of a carried layout that holds `hl` is laid by the painter of
// the app (src/ui/paint.ts) three times side by side on a dark ground: PLAIN (no `hl`), LIT (its `hl` strings
// in the `hl` colour) and WHOLE (the whole text in the `hl` colour), each at the same place of its column.
// The page then reads its own pixels: a pixel of LIT must be PLAIN's or WHOLE's at the same place, so no
// letter moves, the shadow is the word's own, and a letter is wholly of one colour. The words are the data's
// by the element's key (src/ui/words.ts), the lines the record's (src/ui/line-break.ts), the colours the
// styles' (src/data/ui/styles.json), the `hl` strings the file's own sample. The px of a layout unit is made
// up from the window: no number of the game. Not a part of the site.
import { Application, Graphics } from 'pixi.js';
import styles from '../../../src/data/ui/styles.json';
import { parsePaint, type Composed, type Item, type Paint } from '../../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { linesTold } from '../../../src/ui/line-break';
import { widths } from '../../../src/ui/own-words';
import { committedKit, ScreenPainter } from '../../../src/ui/paint';
import { words } from '../../../src/ui/words';

/** A words element of a carried file; `extra` where the look turns it (another side, other strings). */
interface Case { name: string; file: Pick<LayoutFile, 'shape' | 'text_scale'>; el: LayoutElement & { hl?: string[]; hl_color?: string; text_key?: string; vars?: Record<string, string | number> } }
interface Row { name: string; look: string; letters: number; lit: number; kept: number; stray: number; lines: number }

const st = styles as unknown as { styles: Record<string, { treatment: string; weight?: number }>; treatments: Record<string, { color?: string }>; hl_color: string };
const COLUMNS = ['plain', 'lit', 'whole'] as const;
const CHANNELS = 4;
/** Two pixels are one where no channel differs by more than this (the canvas is drawn once; the three copies stand on whole pixels). */
const NEAR = 1;
const [X, Y, W, H] = [0, 1, 2, 3] as const;

async function look(): Promise<Row[]> {
  const cases = (await (await fetch('cases.json')).json()) as Case[];
  await widths();
  const app = new Application();
  await app.init({ width: window.innerWidth, height: window.innerHeight, antialias: true, preserveDrawingBuffer: true, backgroundAlpha: 1, resolution: 1, autoDensity: false });
  document.body.appendChild(app.canvas);
  const kit = committedKit();
  await kit.ready;
  const ground = new Graphics().rect(0, 0, app.screen.width, app.screen.height).fill({ color: parsePaint(st.treatments['ink']?.color ?? '')?.color ?? 0 });
  app.stage.addChild(ground);

  // Each case as carried, and the first turned twice: centred with a word of the sentence's middle lit too, and to the right with its first word lit and the painter's own wrap.
  const first = cases[0]!;
  const said = (c: Case): string => words(c.el.text_key ?? '', c.el.vars ?? {});
  const parts = said(first).split(' ');
  const looks: { c: Case; look: string; align?: 'center' | 'right'; hl?: string[]; wrap?: boolean }[] = [
    ...cases.map((c) => ({ c, look: 'as carried' })),
    { c: first, look: 'centred, a middle word lit too', align: 'center', hl: [parts[Math.floor(parts.length / 2)]!, ...(first.el.hl ?? [])] },
    { c: first, look: 'right, the first word lit, the painter\'s wrap', align: 'right', hl: [parts[0]!], wrap: true },
  ];
  const column = Math.floor(app.screen.width / COLUMNS.length);
  const band = Math.floor(app.screen.height / looks.length);
  const items: Item[] = [];
  const boxes: { x: number; y: number; width: number; height: number }[] = [];
  const rows: Row[] = [];
  looks.forEach(({ c, look: how, align, hl, wrap }, r) => {
    const style = st.styles[c.el.style ?? ''];
    const treatment = style?.treatment;
    const base: Paint = parsePaint(st.treatments[treatment ?? '']?.color ?? '') ?? { color: 0xffffff, alpha: 1 };
    const lit: Paint = parsePaint(c.el.hl_color ?? st.hl_color) ?? { color: 0, alpha: 1 };
    const box = c.el.box as number[];
    // The px of a layout unit: the greatest at which the element's box stands in its column and its band, a whole pixel of room kept.
    const unit = Math.min((column - 2) / box[W]!, (band - 2) / box[H]!);
    const text = said(c);
    const told = wrap === true ? null : linesTold(c.el, c.file, text);
    const lines = told !== null ? told.length : (c.el.lines ?? 1);
    const y = r * band + 1;
    const width = Math.floor(box[W]! * unit);
    const height = Math.floor(box[H]! * unit);
    COLUMNS.forEach((kind, i) => {
      const rect = { x: i * column + 1, y, width, height };
      const side = align ?? (c.el.align === 'left' || c.el.align === 'right' ? c.el.align : 'center');
      const item = {
        kind: 'text' as const, rect, text, color: kind === 'whole' ? lit : base, sizePx: (c.el.size ?? 0) * (c.el.scales === true ? c.file.text_scale ?? 1 : 1) * unit,
        weight: style?.weight ?? 0, align: side, valign: 'middle' as const, lines, lineHeight: c.el.line_height ?? 1.2, alpha: 1, unit,
        ...(treatment !== undefined ? { treatment } : {}), ...(told !== null ? { told } : {}),
        ...(kind === 'lit' ? { hl: { words: hl ?? c.el.hl ?? [], color: lit } } : {}),
      };
      items.push(item as Item);
    });
    boxes.push({ x: 0, y: r * band, width: column, height: band });
    rows.push({ name: c.name, look: how, letters: 0, lit: 0, kept: 0, stray: 0, lines });
  });
  const painter = new ScreenPainter(kit);
  const composed: Composed = { items, controls: [], scrolls: [] };
  painter.show(composed, null, null);
  app.stage.addChild(painter.root);
  app.render();

  const copy = document.createElement('canvas');
  [copy.width, copy.height] = [app.canvas.width, app.canvas.height];
  const pen = copy.getContext('2d', { willReadFrequently: true })!;
  pen.drawImage(app.canvas, 0, 0);
  const near = (a: Uint8ClampedArray, b: Uint8ClampedArray, i: number): boolean => Math.abs(a[i]! - b[i]!) <= NEAR && Math.abs(a[i + 1]! - b[i + 1]!) <= NEAR && Math.abs(a[i + 2]! - b[i + 2]!) <= NEAR;
  boxes.forEach((box, r) => {
    const [plain, lit, whole] = COLUMNS.map((_, i) => pen.getImageData(i * column + box.x, box.y, box.width, box.height).data) as [Uint8ClampedArray, Uint8ClampedArray, Uint8ClampedArray];
    const row = rows[r]!;
    for (let i = 0; i < plain.length; i += CHANNELS) {
      const asPlain = near(lit, plain, i);
      const asWhole = near(lit, whole, i);
      if (!near(plain, whole, i)) row.letters += 1;
      if (asPlain && asWhole) continue;
      if (asWhole) row.lit += 1;
      else if (asPlain) row.kept += 1;
      else row.stray += 1;
    }
  });
  void X; void Y;
  return rows;
}

(window as unknown as { look: Promise<{ rows: Row[]; faults: readonly string[] }> }).look = look().then((rows) => ({ rows, faults: committedKit().faults() }));
