// The test scene as pictures: the model's numbers drawn through PixiJS on WebGL 2.
// STAND-IN: every sprite here wears stand-in art (art.ts, standins.ts).
import { Container, Sprite, Texture, TilingSprite } from 'pixi.js';
import type { Stage } from '../../core/renderer';
import * as art from './art';
import { stateAt, type FrameState, type Model } from './model';
import { enemyClasses, ENEMY_CLASS_NAMES, type EnemyClass } from './plan';
import { STAND_IN_FLAG_COLOUR } from './standins';

export type Diagnostic = 'none' | 'standins' | 'windows';
export const DIAGNOSTICS: readonly Diagnostic[] = ['none', 'standins', 'windows'];

function texture(canvas: HTMLCanvasElement, made: Texture[]): Texture {
  const t = Texture.from(canvas);
  made.push(t);
  return t;
}

function sprite(t: Texture, parent: Container): Sprite {
  const s = new Sprite(t);
  s.anchor.set(0.5);
  parent.addChild(s);
  return s;
}

export class TestSceneView {
  readonly root = new Container();
  private readonly made: Texture[] = [];
  private readonly state: FrameState;
  private readonly ground: TilingSprite;
  private readonly enemySprites: Sprite[] = [];
  private readonly enemyShadows: Sprite[] = [];
  private readonly enemyTextures: Record<EnemyClass, { body: Texture; flash: Texture }>;
  private readonly shots: Sprite[] = [];
  private readonly pickups: Sprite[] = [];
  private readonly markFills: Sprite[] = [];
  private readonly markEdges: Sprite[] = [];
  private readonly embers: Sprite[] = [];
  private readonly numbers: Sprite[][] = [];
  private readonly digits: Texture[] = [];
  private readonly ring: Sprite;
  private readonly knight: Sprite;
  private readonly flagged: Container[] = [];
  private readonly overlay = new Container();
  private diagnostic: Diagnostic = 'none';
  private readonly ringTexturePx: number;

  constructor(private readonly stage: Stage, readonly model: Model) {
    const m = model;
    const k = m.view.pxPerL;
    const { width, height } = m.window;
    this.state = stateAt(m, 0);

    const layer = () => {
      const c = new Container();
      this.root.addChild(c);
      this.flagged.push(c);
      return c;
    };

    this.ground = new TilingSprite({ texture: texture(art.groundTile(k), this.made), width, height });
    this.root.addChild(this.ground);
    this.flagged.push(this.ground);

    const markLayer = layer();
    const pickupLayer = layer();
    const shadowLayer = layer();
    const farLayer = layer();
    const knightLayer = layer();
    const nearLayer = layer();
    const ringLayer = layer();
    const shotLayer = layer();
    const emberLayer = layer();
    const numberLayer = layer();

    // Marks on the ground: an edge at its full size, and a fill that grows to meet it.
    const discTexture = texture(art.disc(k, art.PAINT.mark), this.made);
    for (const mark of m.marks) {
      const fill = sprite(discTexture, markLayer);
      fill.alpha = 0.35;
      this.markFills.push(fill);
      const edge = sprite(texture(art.ring(mark.radius * k, Math.max(2, k / 24), art.PAINT.mark), this.made), markLayer);
      edge.alpha = 0.8;
      this.markEdges.push(edge);
    }

    const pickupTexture = texture(art.pickup(k), this.made);
    for (let i = 0; i < m.pickups.length; i++) this.pickups.push(sprite(pickupTexture, pickupLayer));

    // The crowd: a contact shadow under each body, the body over it.
    const shadowTexture = texture(art.shadow(k), this.made);
    this.enemyTextures = {} as Record<EnemyClass, { body: Texture; flash: Texture }>;
    for (const cls of ENEMY_CLASS_NAMES) {
      const px = enemyClasses[cls].drawnLengthL * k;
      this.enemyTextures[cls] = {
        body: texture(art.enemyBody(cls, px, false), this.made),
        flash: texture(art.enemyBody(cls, px, true), this.made),
      };
    }
    for (const e of m.enemies) {
      const sh = sprite(shadowTexture, shadowLayer);
      sh.scale.set(enemyClasses[e.cls].bodyRadiusL * 2.4);
      this.enemyShadows.push(sh);
      const body = sprite(this.enemyTextures[e.cls].body, e.homeY < 0 ? farLayer : nearLayer);
      body.anchor.set(0.5, 0.85);
      // A body faces the rider.
      body.scale.x = e.homeX > 0 ? -1 : 1;
      this.enemySprites.push(body);
    }

    // The rider, in the middle of the view, with his own shadow.
    const knightShadow = sprite(shadowTexture, shadowLayer);
    knightShadow.scale.set(m.knightLengthL * 0.8, m.knightLengthL * 0.5);
    knightShadow.position.set(width / 2, height / 2 + m.knightHeightL * k * 0.12);
    this.knight = sprite(texture(art.knight(m.knightLengthL * k, m.knightHeightL * k), this.made), knightLayer);
    this.knight.anchor.set(0.5, 0.85);
    this.knight.position.set(width / 2, height / 2 + m.knightHeightL * k * 0.1);
    this.knight.scale.x = Math.cos(m.cameraAngle) < 0 ? -1 : 1;

    this.ringTexturePx = m.ringMaxRadius * k;
    this.ring = sprite(texture(art.ring(this.ringTexturePx, Math.max(3, k / 10), art.PAINT.ring), this.made), ringLayer);
    this.ring.position.set(width / 2, height / 2);

    const shotTexture = texture(art.shot(k), this.made);
    for (let i = 0; i < m.shots.length; i++) this.shots.push(sprite(shotTexture, shotLayer));

    const emberTexture = texture(art.ember(k), this.made);
    for (let i = 0; i < m.embers.length; i++) {
      const s = sprite(emberTexture, emberLayer);
      s.blendMode = 'add';
      this.embers.push(s);
    }

    for (let d = 0; d < 10; d++) this.digits.push(texture(art.digit(d, k * 0.3), this.made));
    for (let i = 0; i < m.numbers.length; i++) {
      this.numbers.push([sprite(this.digits[0]!, numberLayer), sprite(this.digits[0]!, numberLayer), sprite(this.digits[0]!, numberLayer)]);
    }

    this.root.addChild(this.overlay);
  }

  setDiagnostic(name: Diagnostic): void {
    this.diagnostic = name;
    const flag = name === 'standins';
    for (const c of this.flagged) c.tint = flag ? STAND_IN_FLAG_COLOUR : 0xffffff;
    this.overlay.removeChildren().forEach((c) => c.destroy());
    const { width, height, insets, deviceScale } = this.model.window;
    const bar = (x: number, y: number, w: number, h: number, colour: number) => {
      const s = new Sprite(Texture.WHITE);
      s.position.set(x, y);
      s.width = w;
      s.height = h;
      s.tint = colour;
      this.overlay.addChild(s);
    };
    const frame = (x: number, y: number, w: number, h: number, t: number, colour: number) => {
      bar(x, y, w, t, colour); bar(x, y + h - t, w, t, colour); bar(x, y, t, h, colour); bar(x + w - t, y, t, h, colour);
    };
    if (name === 'standins') {
      // The whole picture is stand-in art: a frame in the flag colour says so at the window's edge.
      frame(0, 0, width, height, Math.max(6, Math.round(Math.min(width, height) / 90)), STAND_IN_FLAG_COLOUR);
    } else if (name === 'windows') {
      // The window less the system's insets. The layout family, the scale and the hit rectangles
      // of LR515 are drawn here when the screens exist.
      const x = insets.left * deviceScale;
      const y = insets.top * deviceScale;
      frame(x, y, width - x - insets.right * deviceScale, height - y - insets.bottom * deviceScale, 3, 0x39e6ff);
    }
  }

  /** Lays every sprite where the model puts it at a frame, and draws. Returns the frame's numbers. */
  draw(frame: number): FrameState {
    const m = this.model;
    const st = stateAt(m, frame, this.state);
    const k = m.view.pxPerL;
    const cx = m.window.width / 2;
    const cy = m.window.height / 2;

    this.ground.tilePosition.set(-st.cameraX * k, -st.cameraY * k);

    for (let i = 0; i < this.markFills.length; i++) {
      const x = cx + st.markX[i]! * k;
      const y = cy + st.markY[i]! * k;
      this.markEdges[i]!.position.set(x, y);
      this.markFills[i]!.position.set(x, y);
      this.markFills[i]!.scale.set(m.marks[i]!.radius * st.markFill[i]!);
    }
    for (let i = 0; i < this.pickups.length; i++) {
      this.pickups[i]!.position.set(cx + st.pickupX[i]! * k, cy + st.pickupY[i]! * k);
    }
    for (let i = 0; i < this.enemySprites.length; i++) {
      const x = cx + st.enemyX[i]! * k;
      const y = cy + st.enemyY[i]! * k;
      const s = this.enemySprites[i]!;
      s.position.set(x, y);
      const t = this.enemyTextures[m.enemies[i]!.cls];
      s.texture = st.enemyFlash[i] ? t.flash : t.body;
      this.enemyShadows[i]!.position.set(x, y);
    }
    const ringScale = Math.max(0.001, (st.ringRadius * k) / this.ringTexturePx);
    this.ring.scale.set(ringScale);
    this.ring.alpha = st.ringAlpha;
    for (let i = 0; i < this.shots.length; i++) {
      const s = this.shots[i]!;
      s.position.set(cx + st.shotX[i]! * k, cy + st.shotY[i]! * k);
      s.rotation = st.shotAngle[i]!;
      s.alpha = st.shotAlpha[i]!;
    }
    for (let i = 0; i < this.embers.length; i++) {
      const s = this.embers[i]!;
      s.position.set(cx + st.emberX[i]! * k, cy + st.emberY[i]! * k);
      s.alpha = st.emberAlpha[i]!;
    }
    const digitStep = k * 0.3 * 0.72;
    for (let i = 0; i < this.numbers.length; i++) {
      const value = st.numberValue[i]!;
      const text = String(value);
      const x0 = cx + st.numberX[i]! * k - ((text.length - 1) * digitStep) / 2;
      const y = cy + st.numberY[i]! * k;
      const sprites = this.numbers[i]!;
      for (let d = 0; d < sprites.length; d++) {
        const s = sprites[d]!;
        if (d >= text.length) { s.visible = false; continue; }
        s.visible = true;
        s.texture = this.digits[text.charCodeAt(d) - 48]!;
        s.position.set(x0 + d * digitStep, y);
        s.alpha = st.numberAlpha[i]!;
      }
    }

    this.stage.renderer.render({ container: this.root });
    return st;
  }

  get diagnosticName(): Diagnostic {
    return this.diagnostic;
  }

  /** What the scene holds, for `info()` and the budget. */
  counts(): Record<string, number> {
    const m = this.model;
    return {
      enemies: m.enemies.length, contactShadows: m.enemies.length + 1, shots: m.shots.length, pickups: m.pickups.length,
      marks: m.marks.length, rings: 1, embers: m.embers.length, numbers: m.numbers.length,
      sprites: 1 + m.marks.length * 2 + m.pickups.length + m.enemies.length * 2 + 2 + 1 + m.shots.length + m.embers.length + m.numbers.length * 3,
    };
  }

  destroy(): void {
    this.root.destroy({ children: true });
    for (const t of this.made) t.destroy(true);
  }
}
