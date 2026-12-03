// The composed items of a screen put on the canvas with PixiJS: faces and lines by Graphics, words by Text,
// and a part of the interface kit by its picture where the kit's register has one (kit/REQUESTS.md R5;
// src/ui/kit-register.ts): a frame or a plate as a nine-slice, a piece as a sprite. A part with no picture in
// the register is the stand-in of compose.ts, as before.
// THE FACE: the words are set in the display face of the register when its file is committed and has loaded
// (from the site's own folder, never from an outside address); with no file, or until it has loaded, in the
// browser's own serif face (the stand-in). A word wider than its box is scaled down to fit, so no word leaves
// its box.
import { Assets, Container, Graphics, NineSliceSprite, Sprite, Text, type Texture } from 'pixi.js';
import type { Composed, Item } from './compose';
import { addressOf, addressesOf, COMMITTED, lay, type KitRegister, type Piece } from './kit-register';
import type { Rect } from './window-rule';

/** PICK (the task's "safest way that keeps the build's check"): a generic family name; nothing is fetched. */
export const STAND_IN_FACE = 'serif';

/**
 * The kit as the painter sees it: the register, a picture by its address once it has loaded (undefined before,
 * and the part is then its stand-in), the face of the words, and a count that moves when either has changed.
 */
export interface Kit {
  register: KitRegister;
  texture(address: string): Texture | undefined;
  face(): string;
  stamp(): number;
}

/** The kit of a register: its pictures and its face are loaded once, in a browser; nothing is asked for a register with nothing. */
export function kitOf(register: KitRegister): Kit {
  const textures = new Map<string, Texture>();
  let face = STAND_IN_FACE;
  let stamp = 0;
  if (typeof document !== 'undefined') {
    for (const address of addressesOf(register)) {
      void Assets.load<Texture>(address).then((texture) => { textures.set(address, texture); stamp += 1; }, () => undefined);
    }
    const display = register.fonts.display;
    if (display !== undefined && typeof FontFace !== 'undefined') {
      const font = new FontFace(display.family, `url(${JSON.stringify(addressOf(display.file))})`, { weight: display.weights });
      void font.load().then((loaded) => {
        document.fonts.add(loaded);
        face = `${JSON.stringify(display.family)}, ${STAND_IN_FACE}`;
        stamp += 1;
      }, () => undefined);
    }
  }
  return { register, texture: (address) => textures.get(address), face: () => face, stamp: () => stamp };
}

let committed: Kit | null = null;
/** The kit committed in the tree, loaded on its first use. */
export function committedKit(): Kit {
  committed ??= kitOf(COMMITTED);
  return committed;
}

/** The part of a composed item, where compose.ts tells it (an item of a layout's `part`). */
const pieceOf = (item: Item): Piece | undefined => (item as { piece?: Piece }).piece;

export class ScreenPainter {
  readonly root = new Container();
  private key = '';
  private pool = new Map<string, Text[]>();

  constructor(private readonly kit: Kit = committedKit()) {}

  /**
   * Draw the composed screen, and a ring round the control in focus (keys and controller). `over` are the
   * focused control's own parts that stand over its edge (the tags of a card): they are drawn again on the ring.
   * PICK (game-plan/GAME-PLAN-settings.md l.317, "a high-contrast warm-gold outer border", names no place for
   * the ring where a control's tags stand on its edge; game-plan/SCREENS-run.md l.1282, the ring's picture
   * is still to draw): the ring passes under the tags, as the card's own edge does.
   */
  show(composed: Composed | null, focus: Rect | null, ring: { color: number; width: number } | null, over: readonly Item[] = []): void {
    const key = composed === null ? '' : JSON.stringify([composed.items, focus, focus === null ? 0 : over.length, this.kit.stamp()]);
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
    this.lay(composed.items);
    if (focus !== null && ring !== null) {
      const f = new Graphics();
      f.roundRect(focus.x - ring.width, focus.y - ring.width, focus.width + ring.width * 2, focus.height + ring.width * 2, ring.width * 2).stroke({ color: ring.color, width: ring.width });
      this.root.addChild(f);
      this.lay(over);
    }
    this.drain();
  }

  /** The items in their order: the shapes that follow one another share one Graphics; a word or a painted part stands between. */
  private lay(items: readonly Item[]): void {
    let g: Graphics | null = null;
    for (const item of items) {
      if (item.kind === 'text') {
        g = null;
        this.root.addChild(this.word(item));
        continue;
      }
      const painted = item.kind === 'rect' ? this.painted(item) : null;
      if (painted !== null) {
        g = null;
        this.root.addChild(painted);
        continue;
      }
      if (g === null) { g = new Graphics(); this.root.addChild(g); }
      shape(g, item);
    }
  }

  /** The picture of an item's part, or null where the register has none or it has not loaded: the stand-in is drawn. */
  private painted(item: Item): Container | null {
    const laid = lay(this.kit.register, pieceOf(item), item.rect);
    if (laid.kind === 'stand_in') return null;
    const texture = this.kit.texture(laid.address);
    if (texture === undefined) return null;
    let made: Container;
    if (laid.kind === 'slices') {
      const slices = new NineSliceSprite({ texture, leftWidth: laid.cut.left, topHeight: laid.cut.top, rightWidth: laid.cut.right, bottomHeight: laid.cut.bottom });
      slices.width = laid.width;
      slices.height = laid.height;
      slices.scale.set(laid.scale);
      made = slices;
    } else {
      const whole = new Sprite(texture);
      whole.width = laid.width;
      whole.height = laid.height;
      made = whole;
    }
    made.label = laid.part;
    made.position.set(laid.x, laid.y);
    made.alpha = item.alpha;
    return made;
  }

  private drain(): void {
    for (const list of this.pool.values()) for (const t of list) t.destroy();
    this.pool.clear();
  }

  private word(item: Item & { kind: 'text' }): Text {
    const wrap = item.lines > 1;
    const face = this.kit.face();
    const label = JSON.stringify([item.text, Math.round(item.sizePx), item.weight, item.color.color, wrap ? Math.round(item.rect.width) : 0, item.align, item.lineHeight, face]);
    let text = this.pool.get(label)?.pop();
    if (!text) {
      text = new Text({
        text: item.text,
        style: {
          fontFamily: face, fontSize: Math.max(1, item.sizePx), fontWeight: String(item.weight) as '700', fill: item.color.color,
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
