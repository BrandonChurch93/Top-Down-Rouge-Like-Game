// A look at the words' treatments alone, in a browser (tests/ui/stills/words3.mjs builds and opens this):
// every treatment of the styles that has a fill, drawn by the painter on a dark ground and on a pale one, large
// and small. The words are the treatments' own names and their base's stroke, read from src/data/ui/styles.json;
// the grounds are the styles' own `ink` and `light`. Nothing of the game is typed here. Not a part of the site.
import { Application, Graphics } from 'pixi.js';
import styles from '../../../src/data/ui/styles.json';
import { parsePaint, type Composed, type Item } from '../../../src/ui/compose';
import { committedKit, ScreenPainter } from '../../../src/ui/paint';
import { treatmentDress } from '../../../src/ui/treatment';

const rows = styles.treatments as Record<string, { color?: string }>;
const DRESSED = Object.keys(rows).filter((name) => treatmentDress(name) !== null).sort();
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
  const sizes = [band / 2, band / 6];
  GROUNDS.forEach((_, g) => DRESSED.forEach((name, r) => {
    const dress = treatmentDress(name);
    const text = `${name} ${dress?.base?.stroke ?? ''}`;
    let y = r * band;
    sizes.forEach((sizePx, s) => {
      const height = s === 0 ? (band * 2) / 3 : band / 3;
      items.push({
        kind: 'text', rect: { x: g * half, y, width: half, height }, text, color: { color: GROUNDS[(g + 1) % GROUNDS.length] ?? 0, alpha: 1 },
        sizePx, weight, align: 'center', valign: 'middle', lines: 1, lineHeight: 1, alpha: 1, treatment: name,
      } as Item);
      y += height;
    });
  }));
  const painter = new ScreenPainter(kit);
  const composed: Composed = { items, controls: [], scrolls: [] };
  painter.show(composed, null, null);
  app.stage.addChild(painter.root);
  app.render();
}

(window as unknown as { look: Promise<void> }).look = look();
