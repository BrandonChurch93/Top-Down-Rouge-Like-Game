// A look at the words' treatments alone, in a browser (tests/ui/stills/words3.mjs builds and opens this):
// every treatment of the styles that has a fill, drawn by the painter on a dark ground and on a pale one, large,
// small and in two lines. The words are the treatments' own names and their base's stroke, read from src/data/ui/styles.json;
// the grounds are the styles' own `ink` and `light`. Nothing of the game is typed here. Not a part of the site.
import { Application, Graphics } from 'pixi.js';
import styles from '../../../src/data/ui/styles.json';
import { parsePaint, type Composed, type Item } from '../../../src/ui/compose';
import { committedKit, ScreenPainter } from '../../../src/ui/paint';
import { treatmentDress } from '../../../src/ui/treatment';

const rows = styles.treatments as Record<string, { color?: string }>;
// `?unit=<px>`: the treatments in one colour instead, each with its row's shadow at that many px a layout unit (a made-up unit of this look).
const unit = Number(new URLSearchParams(location.search).get('unit') ?? '');
const plain = unit > 0;
const DRESSED = Object.keys(rows).filter((name) => (plain ? rows[name]?.color !== undefined : treatmentDress(name) !== null)).sort();
const GROUNDS = ['ink', 'light'].map((name) => parsePaint(rows[name]?.color ?? '')?.color ?? 0);
const weight = Math.max(...Object.values(styles.styles as Record<string, { weight?: number }>).map((style) => style.weight ?? 0));

async function look(): Promise<void> {
  const app = new Application();
  await app.init({ width: window.innerWidth, height: window.innerHeight, antialias: true, preserveDrawingBuffer: true, backgroundAlpha: 1 });
  document.body.appendChild(app.canvas);
  const kit = committedKit();
  await kit.ready;
  const half = app.screen.width / GROUNDS.length;
  const band = app.screen.height / DRESSED.length;
  const ground = new Graphics();
  GROUNDS.forEach((color, i) => ground.rect(i * half, 0, half, app.screen.height).fill({ color }));
  app.stage.addChild(ground);
  const items: Item[] = [];
  // A treatment's band on a ground: the word large, the word small under it, and beside them the word in two lines.
  const LARGE = 2;
  const SMALL = 6;
  const TWO = 3;
  const one = (half * 3) / 5;
  GROUNDS.forEach((_, g) => DRESSED.forEach((name, r) => {
    const dress = treatmentDress(name);
    const text = `${name} ${dress?.base?.stroke ?? ''}`.trim();
    const color = (plain ? parsePaint(rows[name]?.color ?? '') : null) ?? { color: GROUNDS[(g + 1) % GROUNDS.length] ?? 0, alpha: 1 };
    const word = (rect: Item['rect'], sizePx: number, lines: number): Item => ({ kind: 'text', rect, text, color, sizePx, weight, align: 'center', valign: 'middle', lines, lineHeight: 1, alpha: 1, treatment: name, ...(plain ? { unit } : {}) });
    const x = g * half;
    const y = r * band;
    items.push(word({ x, y, width: one, height: (band * 2) / 3 }, band / LARGE, 1));
    items.push(word({ x, y: y + (band * 2) / 3, width: one, height: band / 3 }, band / SMALL, 1));
    // A room narrower than the word: it breaks at its space.
    items.push(word({ x: x + one, y, width: (half - one) / 2, height: band }, band / TWO, 2));
  }));
  const painter = new ScreenPainter(kit);
  const composed: Composed = { items, controls: [], scrolls: [] };
  painter.show(composed, null, null);
  app.stage.addChild(painter.root);
  app.render();
}

(window as unknown as { look: Promise<void> }).look = look();
