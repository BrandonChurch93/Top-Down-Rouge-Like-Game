// The stand-in art of the test scene: plain painted shapes, drawn once into small canvases at the
// size the window needs. STAND-IN: every picture made here is listed in standins.ts and ends
// when the real sheets land. No typeface is used, so the same pixels are painted on any machine.
import type { EnemyClass } from './plan';

export const STAND_IN_ART = true as const;

/** Stand-in colours. They are not the game's look: the look is the quality team's (src/world/). */
export const PAINT = {
  ground: '#2b2533', groundAlt: '#2f2938', groundLine: '#3a3344', groundSpeck: '#463d52',
  outline: '#15121b', shadow: 'rgba(0, 0, 0, 0.38)',
  horse: '#d9cfbb', horseDark: '#b3a78f', rider: '#4c6fad', riderLight: '#89a6d9', lance: '#efe7d6',
  enemy: { Fodder: '#8f6f93', Light: '#b07d61', Medium: '#84946b', Heavy: '#6b82a3', Elite: '#d0a84a' } as Record<EnemyClass, string>,
  enemyEye: '#f4e9c9',
  shot: '#ffd98a', shotCore: '#fff6dc', pickup: '#63d6cc', pickupLight: '#c9fff8',
  mark: '#d2483e', ring: '#ffb566', ember: '#ff9a4a', number: '#fff3d6',
} as const;

function canvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(width));
  c.height = Math.max(1, Math.ceil(height));
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('This browser gave no 2D canvas for the stand-in art.');
  return [c, ctx];
}

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string, stroke?: string, line = 0): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke && line > 0) {
    ctx.lineWidth = line;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

/** The floor: one tile, two L a side, with a quiet grid and a few specks. */
export function groundTile(pxPerL: number): HTMLCanvasElement {
  const size = Math.round(2 * pxPerL);
  const [c, ctx] = canvas(size, size);
  const half = size / 2;
  ctx.fillStyle = PAINT.ground;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = PAINT.groundAlt;
  ctx.fillRect(0, 0, half, half);
  ctx.fillRect(half, half, half, half);
  ctx.fillStyle = PAINT.groundLine;
  const line = Math.max(1, Math.round(pxPerL / 40));
  ctx.fillRect(0, 0, size, line);
  ctx.fillRect(0, 0, line, size);
  ctx.fillRect(0, half, size, line);
  ctx.fillRect(half, 0, line, size);
  ctx.fillStyle = PAINT.groundSpeck;
  const speck = Math.max(2, Math.round(pxPerL / 20));
  for (const [u, v] of [[0.2, 0.3], [0.7, 0.15], [0.35, 0.8], [0.85, 0.65], [0.6, 0.45]] as const) {
    ctx.fillRect(Math.round(u * size), Math.round(v * size), speck, speck);
  }
  return c;
}

/** A contact shadow: a soft-edged dark oval, one unit texture scaled for each body. */
export function shadow(pxPerL: number): HTMLCanvasElement {
  const w = pxPerL * 1.0;
  const h = pxPerL * 0.5;
  const [c, ctx] = canvas(w, h);
  ellipse(ctx, w / 2, h / 2, w / 2 - 1, h / 2 - 1, PAINT.shadow);
  return c;
}

/** A body of the crowd, facing right. `flash` paints its shape in white. */
export function enemyBody(cls: EnemyClass, lengthPx: number, flash: boolean): HTMLCanvasElement {
  const w = lengthPx;
  const h = lengthPx * 1.05;
  const pad = 2;
  const [c, ctx] = canvas(w + pad * 2, h + pad * 2);
  ctx.translate(pad, pad);
  const line = Math.max(1.5, lengthPx / 22);
  const body = flash ? '#ffffff' : PAINT.enemy[cls];
  const edge = flash ? '#ffffff' : PAINT.outline;
  // Torso, then head, then (for the two large classes) shoulders.
  ellipse(ctx, w * 0.5, h * 0.66, w * 0.36, h * 0.3, body, edge, line);
  if (cls === 'Heavy' || cls === 'Elite') {
    ellipse(ctx, w * 0.22, h * 0.52, w * 0.14, h * 0.12, body, edge, line);
    ellipse(ctx, w * 0.78, h * 0.52, w * 0.14, h * 0.12, body, edge, line);
  }
  ellipse(ctx, w * 0.54, h * 0.3, w * 0.24, h * 0.22, body, edge, line);
  if (!flash) {
    ellipse(ctx, w * 0.64, h * 0.28, w * 0.05, h * 0.045, PAINT.enemyEye);
    if (cls === 'Elite') {
      // A plain crown marks the elite.
      ctx.fillStyle = PAINT.enemyEye;
      ctx.fillRect(w * 0.4, h * 0.05, w * 0.28, h * 0.06);
    }
  }
  return c;
}

/** The knight on the horse, facing right. */
export function knight(lengthPx: number, heightPx: number): HTMLCanvasElement {
  const pad = 2;
  const [c, ctx] = canvas(lengthPx + pad * 2, heightPx + pad * 2);
  ctx.translate(pad, pad);
  const w = lengthPx;
  const h = heightPx;
  const line = Math.max(2, h / 28);
  // Horse: body, neck and head, tail.
  ellipse(ctx, w * 0.12, h * 0.6, w * 0.1, h * 0.12, PAINT.horseDark, PAINT.outline, line);
  ellipse(ctx, w * 0.45, h * 0.66, w * 0.33, h * 0.26, PAINT.horse, PAINT.outline, line);
  ellipse(ctx, w * 0.8, h * 0.5, w * 0.13, h * 0.17, PAINT.horse, PAINT.outline, line);
  // Rider: cloak, body, helm.
  ellipse(ctx, w * 0.4, h * 0.42, w * 0.13, h * 0.24, PAINT.rider, PAINT.outline, line);
  ellipse(ctx, w * 0.44, h * 0.17, w * 0.075, h * 0.13, PAINT.riderLight, PAINT.outline, line);
  // Lance.
  ctx.lineCap = 'round';
  ctx.lineWidth = line * 2.2;
  ctx.strokeStyle = PAINT.outline;
  ctx.beginPath(); ctx.moveTo(w * 0.36, h * 0.5); ctx.lineTo(w * 0.97, h * 0.3); ctx.stroke();
  ctx.lineWidth = line;
  ctx.strokeStyle = PAINT.lance;
  ctx.beginPath(); ctx.moveTo(w * 0.36, h * 0.5); ctx.lineTo(w * 0.97, h * 0.3); ctx.stroke();
  return c;
}

/** A shot, pointing right. */
export function shot(pxPerL: number): HTMLCanvasElement {
  const w = pxPerL * 0.34;
  const h = pxPerL * 0.1;
  const [c, ctx] = canvas(w, h);
  ctx.lineCap = 'round';
  ctx.lineWidth = h - 1;
  ctx.strokeStyle = PAINT.shot;
  ctx.beginPath(); ctx.moveTo(h / 2, h / 2); ctx.lineTo(w - h / 2, h / 2); ctx.stroke();
  ctx.lineWidth = Math.max(1, h / 3);
  ctx.strokeStyle = PAINT.shotCore;
  ctx.beginPath(); ctx.moveTo(w * 0.5, h / 2); ctx.lineTo(w - h / 2, h / 2); ctx.stroke();
  return c;
}

/** A pickup: a small gem. */
export function pickup(pxPerL: number): HTMLCanvasElement {
  const s = pxPerL * 0.2;
  const [c, ctx] = canvas(s, s * 1.3);
  const h = s * 1.3;
  ctx.beginPath();
  ctx.moveTo(s / 2, 0.5); ctx.lineTo(s - 0.5, h / 2); ctx.lineTo(s / 2, h - 0.5); ctx.lineTo(0.5, h / 2); ctx.closePath();
  ctx.fillStyle = PAINT.pickup;
  ctx.fill();
  ctx.lineWidth = Math.max(1, s / 10);
  ctx.strokeStyle = PAINT.outline;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(s / 2, h * 0.15); ctx.lineTo(s * 0.7, h / 2); ctx.lineTo(s / 2, h * 0.5); ctx.closePath();
  ctx.fillStyle = PAINT.pickupLight;
  ctx.fill();
  return c;
}

/** A disc, two L across: the fill of a mark on the ground, scaled for each mark. */
export function disc(pxPerL: number, colour: string): HTMLCanvasElement {
  const d = pxPerL * 2;
  const [c, ctx] = canvas(d, d);
  ellipse(ctx, d / 2, d / 2, d / 2 - 1, d / 2 - 1, colour);
  return c;
}

/** A ring of a given radius in px: the edge of a mark, and the weapon effect. */
export function ring(radiusPx: number, widthPx: number, colour: string): HTMLCanvasElement {
  const d = radiusPx * 2 + widthPx + 2;
  const [c, ctx] = canvas(d, d);
  ctx.beginPath();
  ctx.arc(d / 2, d / 2, radiusPx, 0, Math.PI * 2);
  ctx.lineWidth = widthPx;
  ctx.strokeStyle = colour;
  ctx.stroke();
  return c;
}

/** An ember: a small light with a soft edge. */
export function ember(pxPerL: number): HTMLCanvasElement {
  const d = pxPerL * 0.16;
  const [c, ctx] = canvas(d, d);
  const g = ctx.createRadialGradient(d / 2, d / 2, 0, d / 2, d / 2, d / 2);
  g.addColorStop(0, PAINT.ember);
  g.addColorStop(1, 'rgba(255, 154, 74, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, d, d);
  return c;
}

// Which of the seven bars each digit lights: top, top left, top right, middle, bottom left, bottom right, bottom.
const BARS = ['1110111', '0010010', '1011101', '1011011', '0111010', '1101011', '1101111', '1010010', '1111111', '1111011'];

/** A digit made of painted bars, so that no typeface is needed. */
export function digit(n: number, heightPx: number): HTMLCanvasElement {
  const h = heightPx;
  const w = h * 0.58;
  const t = Math.max(2, Math.round(h * 0.16));
  const o = Math.max(1, Math.round(t * 0.45));
  const [c, ctx] = canvas(w + o * 2, h + o * 2);
  const bars = BARS[n]!;
  const rects: Array<[number, number, number, number]> = [
    [0, 0, w, t], [0, 0, t, h / 2], [w - t, 0, t, h / 2], [0, h / 2 - t / 2, w, t],
    [0, h / 2, t, h / 2], [w - t, h / 2, t, h / 2], [0, h - t, w, t],
  ];
  for (const [colour, grow] of [[PAINT.outline, o], [PAINT.number, 0]] as const) {
    ctx.fillStyle = colour;
    rects.forEach(([x, y, rw, rh], i) => {
      if (bars[i] === '1') ctx.fillRect(Math.round(o + x - grow), Math.round(o + y - grow), Math.round(rw + grow * 2), Math.round(rh + grow * 2));
    });
  }
  return c;
}
