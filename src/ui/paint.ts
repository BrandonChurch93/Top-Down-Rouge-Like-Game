// The composed items of a screen put on the canvas with PixiJS: faces and lines by Graphics, words by Text,
// and a part of the interface kit by its picture where the kit's register has one (kit/REQUESTS.md R5;
// src/ui/kit-register.ts): a frame or a plate as a nine-slice, a piece as a sprite. A part with no picture in
// the register is the stand-in of compose.ts, as before. Behind a frame lies its floor, cropped from the floor's
// picture and never stretched, with the soft dark edge inside it (kit-register.ts `floorOf`).
// THE FACE: the words are set in the display face of the register when its file is committed and has loaded
// (from the site's own folder, never from an outside address); with no file, or until it has loaded, in the
// browser's own serif face (the stand-in). A word wider than its box is scaled down to fit, so no word leaves
// its box.
// BY CODE: a part the slicing record draws by code and the register carries under `by_code` (a bar's fill, the
// spent tool's dashed plate) is drawn here from the record's own numbers, where the register has no picture of
// that name; the sums are kit-register.ts `rampBands` and `dashesOf`, the compose tool's own.
import { Assets, Container, Graphics, NineSliceSprite, Rectangle, Sprite, Text, Texture } from 'pixi.js';
import styles from '../data/ui/styles.json';
import { parsePaint, type Composed, type Item } from './compose';
import { addressOf, addressesOf, codeOf, COMMITTED, dashesOf, floorOf, lay, rampBands, shadowSteps, type FloorTile, type KitRegister, type Piece } from './kit-register';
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
  /** Settles when every picture and the face have loaded or failed: a still taken after it shows the kit as it will stay. */
  ready: Promise<void>;
  /** The addresses that did not load (each part of them stays its stand-in). */
  faults(): readonly string[];
}

/** A quarter of a full turn, in the canvas's angles. */
const QUARTER_TURN = Math.PI / 2;

/** How many bands the soft edge inside a frame is drawn in (a fineness of the drawing, no number of the game). */
const SHADOW_STEPS = 12;

/** The kit of a register: its pictures and its face are loaded once, in a browser; nothing is asked for a register with nothing. */
export function kitOf(register: KitRegister): Kit {
  const textures = new Map<string, Texture>();
  let face = STAND_IN_FACE;
  let stamp = 0;
  const waits: Promise<void>[] = [];
  const faults: string[] = [];
  if (typeof document !== 'undefined') {
    for (const address of addressesOf(register)) {
      waits.push(Assets.load<Texture>(address).then((texture) => { textures.set(address, texture); stamp += 1; }, () => { faults.push(address); }));
    }
    const display = register.fonts.display;
    if (display !== undefined && typeof FontFace !== 'undefined') {
      // The face's own figures are old-style; the screens were composed with the styles' features (lining, tabular).
      const font = new FontFace(display.family, `url(${JSON.stringify(addressOf(display.file))})`, { weight: display.weights, ...(display.features !== undefined ? { featureSettings: display.features } : {}) });
      waits.push(font.load().then((loaded) => {
        document.fonts.add(loaded);
        face = `${JSON.stringify(display.family)}, ${STAND_IN_FACE}`;
        stamp += 1;
      }, () => { faults.push(addressOf(display.file)); }));
    }
  }
  return { register, texture: (address) => textures.get(address), face: () => face, stamp: () => stamp, ready: Promise.all(waits).then(() => undefined), faults: () => faults };
}

let committed: Kit | null = null;
/** The kit committed in the tree, loaded on its first use. */
export function committedKit(): Kit {
  committed ??= kitOf(COMMITTED);
  return committed;
}

/** The part of a composed item, where compose.ts tells it (an item of a layout's `part`). */
const pieceOf = (item: Item): Piece | undefined => (item as { piece?: Piece }).piece;

/**
 * The holder of an item that carries a `clip` (src/ui/compose.ts: a word or a mark kept in a window that cuts,
 * a list or a pane, and reaching past it: lore grown past a pane's foot, a chip's word past its row). The item
 * is drawn whole and the holder shows no more of it than the part the composer names, in window pixels.
 */
export class Cut extends Container {
  readonly window: Graphics;
  constructor(readonly clip: Rect, drawn: readonly Container[]) {
    super();
    this.window = new Graphics().rect(clip.x, clip.y, clip.width, clip.height).fill();
    for (const one of drawn) this.addChild(one);
    this.addChild(this.window);
    this.mask = this.window;
  }
}

export class ScreenPainter {
  readonly root = new Container();
  private key = '';
  private pool = new Map<string, Text[]>();
  /** The crops of the floors' pictures, by picture and crop; one not used by the screen shown is let go. */
  private crops = new Map<string, Texture>();
  private used = new Set<string>();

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
    const put = (child: Container): void => {
      if (child instanceof Text) {
        const list = this.pool.get(child.label) ?? [];
        list.push(child);
        this.pool.set(child.label, list);
      } else child.destroy();
    };
    for (const child of this.root.removeChildren()) {
      // A cut word goes back to the pool as any other; its holder and the holder's window are let go.
      if (child instanceof Cut) { child.mask = null; for (const inner of child.removeChildren()) put(inner); }
      put(child);
    }
    this.used.clear();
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

  /**
   * The items in their order: the shapes that follow one another share one Graphics; a word or a painted part
   * stands between, and so does an item that carries a `clip`, alone in its holder (`Cut`).
   */
  private lay(items: readonly Item[]): void {
    let g: Graphics | null = null;
    const add = (item: Item, drawn: readonly Container[]): void => {
      g = null;
      if (item.clip !== undefined) this.root.addChild(new Cut(item.clip, drawn));
      else for (const one of drawn) this.root.addChild(one);
    };
    for (const item of items) {
      if (item.kind === 'text') { add(item, [this.word(item)]); continue; }
      const painted = item.kind === 'rect' ? this.painted(item) : null;
      if (painted !== null) { add(item, painted); continue; }
      if (item.clip !== undefined) {
        const own = new Graphics();
        shape(own, item);
        add(item, [own]);
        continue;
      }
      if (g === null) { g = new Graphics(); this.root.addChild(g); }
      shape(g, item);
    }
  }

  /**
   * The pictures of an item's part in their order (a frame's floor, the soft edge inside it, then the part), or
   * null where the register has none or it has not loaded: the stand-in is drawn.
   */
  private painted(item: Item): Container[] | null {
    const piece = pieceOf(item);
    const laid = lay(this.kit.register, piece, item.rect);
    if (laid.kind === 'stand_in') return this.coded(item, piece);
    const texture = this.kit.texture(laid.address);
    if (texture === undefined) return null;
    if (laid.kind === 'tiles') return this.tiles(laid.part, laid.address, texture, laid.tiles, item.alpha);
    const made: Container[] = [];
    let part: Container;
    if (laid.kind === 'slices') {
      made.push(...this.floor(item, piece));
      const slices = new NineSliceSprite({ texture, leftWidth: laid.cut.left, topHeight: laid.cut.top, rightWidth: laid.cut.right, bottomHeight: laid.cut.bottom });
      slices.width = laid.width;
      slices.height = laid.height;
      slices.scale.set(laid.scale);
      part = slices;
    } else {
      const whole = new Sprite(texture);
      whole.width = laid.width;
      whole.height = laid.height;
      part = whole;
    }
    part.label = laid.part;
    part.position.set(laid.x, laid.y);
    part.alpha = item.alpha;
    made.push(part);
    return made;
  }

  /**
   * A part the record draws by code (the register's `by_code`), or null where the register names none for the
   * part: a bar's fill as its bands over the item's box (compose.ts has cut the box to the bar's amount; the
   * look does not depend on its length), the spent tool's plate as its face and its dashes.
   */
  private coded(item: Item, piece: Piece | undefined): Container[] | null {
    const code = codeOf(this.kit.register, piece);
    if (code === null || piece === undefined) return null;
    const g = new Graphics();
    g.label = code.name;
    if (code.row.kind === 'ramp') {
      const bands = rampBands(code.row, item.rect);
      if (bands.length === 0) return null;
      for (const band of bands) g.rect(band.rect.x, band.rect.y, band.rect.width, band.rect.height).fill({ color: band.color, alpha: item.alpha });
      return [g];
    }
    const dashes = dashesOf(code.row, piece.pt, item.rect);
    const face = dashes !== null ? parsePaint(dashes.face.color) : null;
    const stroke = dashes !== null ? parsePaint(dashes.stroke) : null;
    if (dashes === null || face === null || stroke === null) return null;
    const r = dashes.face.rect;
    if (dashes.face.radius > 0) g.roundRect(r.x, r.y, r.width, r.height, dashes.face.radius);
    else g.rect(r.x, r.y, r.width, r.height);
    g.fill({ color: face.color, alpha: dashes.face.alpha * item.alpha });
    for (const line of dashes.lines) g.moveTo(line.x1, line.y1).lineTo(line.x2, line.y2);
    for (const arc of dashes.arcs) {
      const from = arc.quarter * QUARTER_TURN;
      g.moveTo(arc.x + arc.radius * Math.cos(from), arc.y + arc.radius * Math.sin(from)).arc(arc.x, arc.y, arc.radius, from, from + QUARTER_TURN);
    }
    g.stroke({ color: stroke.color, alpha: item.alpha, width: dashes.line, cap: 'butt' });
    return [g];
  }

  /** What lies behind a frame: its floor's crops (or a flat fill) and the soft dark edge; nothing for any other part, or until the floor's picture has loaded. */
  private floor(item: Item, piece: Piece | undefined): Container[] {
    const floor = floorOf(this.kit.register, piece, item.rect);
    if (floor === null) return [];
    const made: Container[] = [];
    if (floor.address !== null && floor.part !== null) {
      const texture = this.kit.texture(floor.address);
      if (texture === undefined) return [];
      made.push(...this.tiles(floor.part, floor.address, texture, floor.tiles, item.alpha));
    }
    const g = new Graphics();
    const r = floor.rect;
    const fill = floor.fill !== null ? parsePaint(floor.fill) : null;
    if (fill !== null) g.rect(r.x, r.y, r.width, r.height).fill({ color: fill.color, alpha: fill.alpha * item.alpha });
    const dark = parsePaint(styles.inner_shadow);
    if (dark !== null) {
      const most = Math.min(r.width, r.height) / 2;
      for (const step of shadowSteps(floor.shadow, SHADOW_STEPS)) {
        const from = Math.min(step.from, most);
        const to = Math.min(step.to, most);
        if (to <= from) break;
        const band = to - from;
        const alpha = dark.alpha * step.share * item.alpha;
        // The band as four strips that do not overlap: top and foot across, left and right between them.
        g.rect(r.x + from, r.y + from, r.width - from * 2, band).fill({ color: dark.color, alpha });
        g.rect(r.x + from, r.y + r.height - to, r.width - from * 2, band).fill({ color: dark.color, alpha });
        g.rect(r.x + from, r.y + to, band, r.height - to * 2).fill({ color: dark.color, alpha });
        g.rect(r.x + r.width - to, r.y + to, band, r.height - to * 2).fill({ color: dark.color, alpha });
      }
    }
    g.label = 'floor.edge';
    made.push(g);
    return made;
  }

  /** The crops of a floor's picture, each a sprite of its own crop at the picture's own scale (a mirror tile is turned). */
  private tiles(part: string, address: string, texture: Texture, tiles: readonly FloorTile[], alpha: number): Container[] {
    return tiles.map((tile) => {
      const key = JSON.stringify([address, tile.source]);
      let crop = this.crops.get(key);
      if (crop === undefined) {
        crop = new Texture({ source: texture.source, frame: new Rectangle(texture.frame.x + tile.source.x, texture.frame.y + tile.source.y, tile.source.width, tile.source.height) });
        this.crops.set(key, crop);
      }
      this.used.add(key);
      const sprite = new Sprite(crop);
      sprite.anchor.set(0.5);
      sprite.width = tile.rect.width;
      sprite.height = tile.rect.height;
      if (tile.flipX) sprite.scale.x = -sprite.scale.x;
      if (tile.flipY) sprite.scale.y = -sprite.scale.y;
      sprite.position.set(tile.rect.x + tile.rect.width / 2, tile.rect.y + tile.rect.height / 2);
      sprite.alpha = alpha;
      sprite.label = part;
      return sprite;
    });
  }

  private drain(): void {
    for (const list of this.pool.values()) for (const t of list) t.destroy();
    this.pool.clear();
    for (const [key, crop] of this.crops) {
      if (this.used.has(key)) continue;
      crop.destroy(false);
      this.crops.delete(key);
    }
  }

  /** A word of the screen, from the pool where one like it lies there. Open to a test, which has no canvas to measure a word on. */
  protected word(item: Item & { kind: 'text' }): Text {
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
    this.used.clear();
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
