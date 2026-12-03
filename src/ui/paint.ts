// The composed items of a screen put on the canvas with PixiJS: faces and lines by Graphics, words by Text.
// STAND-IN FACE: the words are set in the browser's own serif face (no font file is loaded, so the built
// site asks for nothing from outside); Vollkorn of styles.json is owed. A word wider than its box in this
// face is scaled down to fit, so no word leaves its box.
import { Container, Graphics, Text } from 'pixi.js';
import type { Composed, Item } from './compose';
import type { Rect } from './window-rule';

/** PICK (the task's "safest way that keeps the build's check"): a generic family name; nothing is fetched. */
export const STAND_IN_FACE = 'serif';

export class ScreenPainter {
  readonly root = new Container();
  private key = '';
  private pool = new Map<string, Text[]>();

  /**
   * Draw the composed screen, and a ring round the control in focus (keys and controller). `over` are the
   * focused control's own parts that stand over its edge (the tags of a card): they are drawn again on the ring.
   * PICK (game-plan/GAME-PLAN-settings.md l.317, "a high-contrast warm-gold outer border", names no place for
   * the ring where a control's tags stand on its edge; game-plan/SCREENS-run.md l.1282, the ring's picture
   * is still to draw): the ring passes under the tags, as the card's own edge does.
   */
  show(composed: Composed | null, focus: Rect | null, ring: { color: number; width: number } | null, over: readonly Item[] = []): void {
    const key = composed === null ? '' : JSON.stringify([composed.items, focus, focus === null ? 0 : over.length]);
    if (key === this.key) return;
    this.key = key;
    for (const child of this.root.removeChildren()) {
      if (child instanceof Text) {
        const list = this.pool.get(child.label) ?? [];
        list.push(child);
        this.pool.set(child.label, list);
      } else child.destroy();
    }
    if (composed === null) { this.drain(); return; }
    let g: Graphics | null = null;
    for (const item of composed.items) {
      if (item.kind === 'text') {
        g = null;
        this.root.addChild(this.word(item));
        continue;
      }
      if (g === null) { g = new Graphics(); this.root.addChild(g); }
      shape(g, item);
    }
    if (focus !== null && ring !== null) {
      const f = new Graphics();
      f.roundRect(focus.x - ring.width, focus.y - ring.width, focus.width + ring.width * 2, focus.height + ring.width * 2, ring.width * 2).stroke({ color: ring.color, width: ring.width });
      this.root.addChild(f);
      let top: Graphics | null = null;
      for (const item of over) {
        if (item.kind === 'text') { top = null; this.root.addChild(this.word(item)); continue; }
        if (top === null) { top = new Graphics(); this.root.addChild(top); }
        shape(top, item);
      }
    }
    this.drain();
  }

  private drain(): void {
    for (const list of this.pool.values()) for (const t of list) t.destroy();
    this.pool.clear();
  }

  private word(item: Item & { kind: 'text' }): Text {
    const wrap = item.lines > 1;
    const label = JSON.stringify([item.text, Math.round(item.sizePx), item.weight, item.color.color, wrap ? Math.round(item.rect.width) : 0, item.align, item.lineHeight]);
    let text = this.pool.get(label)?.pop();
    if (!text) {
      text = new Text({
        text: item.text,
        style: {
          fontFamily: STAND_IN_FACE, fontSize: Math.max(1, item.sizePx), fontWeight: String(item.weight) as '700', fill: item.color.color,
          align: item.align, wordWrap: wrap, wordWrapWidth: Math.max(1, item.rect.width), lineHeight: Math.max(1, item.sizePx * Math.max(item.lineHeight, 1)),
        },
      });
      text.label = label;
    }
    text.scale.set(1);
    const fit = Math.min(1, item.rect.width > 0 ? item.rect.width / Math.max(1, text.width) : 1, wrap && item.rect.height > 0 ? Math.max(item.rect.height, item.sizePx * item.lines) / Math.max(1, text.height) : 1);
    text.scale.set(fit);
    const w = text.width;
    const h = text.height;
    text.x = Math.round(item.align === 'left' ? item.rect.x : item.align === 'right' ? item.rect.x + item.rect.width - w : item.rect.x + (item.rect.width - w) / 2);
    text.y = Math.round(item.valign === 'top' ? item.rect.y : item.valign === 'bottom' ? item.rect.y + item.rect.height - h : item.rect.y + (item.rect.height - h) / 2);
    text.alpha = item.alpha * item.color.alpha;
    return text;
  }

  destroy(): void {
    this.drain();
    this.root.destroy({ children: true });
  }
}

function shape(g: Graphics, item: Item & { kind: 'rect' | 'ellipse' | 'ring' }): void {
  const r = item.rect;
  if (r.width <= 0 || r.height <= 0) return;
  if (item.kind === 'rect') {
    if (item.radius > 0) g.roundRect(r.x, r.y, r.width, r.height, Math.min(item.radius, r.width / 2, r.height / 2));
    else g.rect(r.x, r.y, r.width, r.height);
  } else g.ellipse(r.x + r.width / 2, r.y + r.height / 2, r.width / 2, r.height / 2);
  if (item.fill !== null) g.fill({ color: item.fill.color, alpha: item.fill.alpha * item.alpha });
  if (item.stroke !== null) g.stroke({ color: item.stroke.color, alpha: item.stroke.alpha * item.alpha, width: Math.max(1, item.strokeW) });
}
