import { Container, Graphics, Sprite, type GraphicsContext } from 'pixi.js';
import { blankItem } from './kinds';
import { GROUND_TILE_L } from './standin-style';
import { DRAW_TABLE, type StaticShape } from './table';

export interface HeldPicture { x: number; y: number; width: number; height: number }

// LR515(h): only during the rest, underneath one opaque shot. Nothing from the live
// camera, register, or rules is needed. The caller drops this before changing scenes.
export function extendGround(width: number, height: number, held: HeldPicture, oldWidth: number, oldHeight: number,
  world: Container, under: Graphics | undefined, base: Sprite | string, shapes: Record<StaticShape, GraphicsContext>) {
  if (!under?.visible || under.alpha !== 1 || under.context !== shapes.box ||
      ![width, height, held.width, held.height, oldWidth, oldHeight].every(n => Number.isFinite(n) && n > 0) ||
      !Number.isFinite(held.x + held.y)) return null;
  if (typeof base !== 'string' && (!base.visible || base.destroyed || base.texture.destroyed ||
      base.texture.source.destroyed || base.alpha !== 1 || base.rotation !== 0 || base.scale.x <= 0 || base.scale.y <= 0)) return null;

  const root = new Container();
  root.eventMode = 'none';
  root.interactiveChildren = false;
  const fit = root.addChild(new Container());
  fit.position.set(held.x, held.y);
  fit.scale.set(held.width / oldWidth, held.height / oldHeight);
  const field = fit.addChild(new Container());
  field.position.copyFrom(world.position);
  field.scale.copyFrom(world.scale);
  field.pivot.copyFrom(world.pivot);
  field.rotation = world.rotation;
  function drop() {
    if (!root.destroyed) root.destroy({ children: true, context: false, texture: false, textureSource: false });
  }

  // Invert all four page corners, including roll. A fit can be asymmetric about
  // the old camera because the insets belong to the new canvas.
  const corners = [field.toLocal({ x: 0, y: 0 }), field.toLocal({ x: width, y: 0 }),
    field.toLocal({ x: width, y: height }), field.toLocal({ x: 0, y: height })];
  const xs = corners.map(p => p.x), ys = corners.map(p => p.y);
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
  const w = right - left, h = bottom - top;
  const x = left + w / 2, y = top + h / 2;
  const dx = typeof base === 'string' ? GROUND_TILE_L : base.width;
  const dy = typeof base === 'string' ? GROUND_TILE_L : base.height;
  // Reject degenerate transforms and tiny invalid fits before entering a cell loop.
  if (!(w > 0 && h > 0 && dx > 0 && dy > 0 && (w / dx + 2) * (h / dy + 2) <= 4096) ||
      !xs.every(px => Number.isSafeInteger(Math.floor(px / dx))) ||
      !ys.every(py => Number.isSafeInteger(Math.floor(py / dy)))) {
    drop();
    return null;
  }
  if (typeof base === 'string') {
    const item = blankItem();
    item.look = base;
    item.x = x; item.y = y; item.x2 = w; item.y2 = h;
    DRAW_TABLE.ground.parts(item, {
      add(shape, px, py, sx, sy, rotation, colour, alpha) {
        if (shape === 'annulus' || shape === 'sector' || shape === 'fadeCut' || shape === 'boxCut') return;
        const part = field.addChild(new Graphics(shapes[shape]));
        part.position.set(px, py);
        part.scale.set(sx, sy);
        part.rotation = rotation;
        part.tint = colour;
        part.alpha = alpha;
      },
    });
  } else {
    const box = field.addChild(new Graphics(under.context));
    box.position.set(x, y);
    box.scale.set(w + 2 * dx, h + 2 * dy);
    box.tint = under.tint;
    // Plain sprites as in the original lattice: a TilingSprite can change the
    // address mode on a shared sheet. No extra pictures of the deck or ring.
    const ox = base.x - base.anchor.x * dx, oy = base.y - base.anchor.y * dy;
    const i0 = Math.floor((left - ox) / dx), i1 = Math.floor((right - ox) / dx);
    const j0 = Math.floor((top - oy) / dy), j1 = Math.floor((bottom - oy) / dy);
    if (![i0, i1, j0, j1].every(Number.isSafeInteger)) {
      drop();
      return null;
    }
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const tile = field.addChild(new Sprite(base.texture));
      tile.anchor.copyFrom(base.anchor);
      tile.scale.copyFrom(base.scale);
      tile.position.set(base.x + i * dx, base.y + j * dy);
      tile.tint = base.tint;
    }
  }
  return { root, drop };
}
