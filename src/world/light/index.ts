// THE LIGHT AND THE GRADE OF A LEVEL, AS IT IS LAID (seat Q5, piece P6 of work/SAMPLE-MAP.md, section 1.9; the
// lead's fb38 of Dec 10, 2026, 4:40 PM MT). What the light IS is ./table.ts, which knows no canvas: its form, its
// rules and what is not in it yet are worded there. This file lays the table into the scene's slot (kit/
// REQUESTS.md R2): one quad over the view that the floor is multiplied by, one quad of glow added over it, and
// the coded shadows as soft dark ovals; two slots, one for the picture of the tick and one for the picture
// before a cut. It reads no clock and no random number, and nothing of the state but through the table.
import { BufferImageSource, Container, Rectangle, Sprite, Texture } from 'pixi.js';
import { landLook } from '../../core/look/index';
import type { LandLook } from '../../core/look/index';
import type { State } from '../../sim/contract/types';
import { createLightTable } from './table';
import type { CastShadow, LightFacts, LightView, LightWords } from './table';

export { AFTER_LIGHT, GIVES_LIGHT, WHITE, createLightTable, viewOfState } from './table';
export type { CastShadow, LightFacts, LightTable, LightView, LightWords } from './table';

/** The side of the soft oval's picture, in px: a look's own, no number of the game. */
const SOFT_PX = 32;
/** The cells the tables' pictures grow and shrink by, so that a view that widens does not make a new texture at every picture. */
const GROW = 16;

/** The soft oval every coded shadow is laid with: white, whole at its middle and gone at its edge. Made once, by code. */
function softOval(): Texture {
  const px = new Uint8Array(SOFT_PX * SOFT_PX * 4);
  const mid = (SOFT_PX - 1) / 2;
  for (let y = 0; y < SOFT_PX; y++) {
    for (let x = 0; x < SOFT_PX; x++) {
      const d = Math.hypot(x - mid, y - mid) / (SOFT_PX / 2);
      const a = d >= 1 ? 0 : (1 - d * d) * (1 - d * d);
      const i = (y * SOFT_PX + x) * 4;
      px[i] = 255; px[i + 1] = 255; px[i + 2] = 255; px[i + 3] = Math.round(a * 255);
    }
  }
  return new Texture({ source: new BufferImageSource({ resource: px, width: SOFT_PX, height: SOFT_PX, alphaMode: 'premultiply-alpha-on-upload' }) });
}

/** One slot's nodes: the floor's map, the glow over it, and the shadows. */
class Slot {
  readonly node = new Container();
  private readonly map = new Sprite();
  private readonly glow = new Sprite();
  private readonly casts = new Container();
  private readonly pool: Sprite[] = [];
  private mapSource: BufferImageSource | null = null;
  private glowSource: BufferImageSource | null = null;
  private capCols = 0;
  private capRows = 0;

  constructor(private readonly soft: () => Texture) {
    this.node.label = 'light';
    this.map.blendMode = 'multiply';
    this.glow.blendMode = 'add';
    this.node.addChild(this.casts, this.map, this.glow);
    this.node.visible = false;
  }

  hide(): void { this.node.visible = false; }

  /** Lay this picture: the table's bytes (cols by rows, four a cell), the glow's, and the shadows. */
  lay(f: LightFacts, bytes: Uint8Array, glow: Uint8Array, glows: boolean, shadows: readonly CastShadow[]): void {
    this.node.visible = true;
    // as large as a view of THIS size needs, whatever was laid before and wherever the view's middle lies: the
    // drawing's filter reads a cell at a fraction of the picture's side, and in a picture left larger by a
    // wider view before it the same cells come out one step of 255 apart at a few px (the check of a game in
    // play, tests/world/light/proof/in-play.json). By the view's size and not by the table's own count, which
    // steps by one as the view moves: no new picture for a step of the camera.
    const needCols = Math.ceil(f.mostCols / GROW) * GROW, needRows = Math.ceil(f.mostRows / GROW) * GROW;
    if (needCols !== this.capCols || needRows !== this.capRows || this.mapSource === null || this.glowSource === null) {
      this.capCols = needCols;
      this.capRows = needRows;
      this.map.texture.destroy(true);
      this.glow.texture.destroy(true);
      this.mapSource = new BufferImageSource({ resource: new Uint8Array(this.capCols * this.capRows * 4), width: this.capCols, height: this.capRows, alphaMode: 'no-premultiply-alpha' });
      this.glowSource = new BufferImageSource({ resource: new Uint8Array(this.capCols * this.capRows * 4), width: this.capCols, height: this.capRows, alphaMode: 'no-premultiply-alpha' });
      // `dynamic`: the frame of each moves from picture to picture, and a quad follows its picture's frame
      // only where the picture says so (pixi.js, Sprite: it listens to a texture's update where it is dynamic);
      // without it the quad keeps the corners of the picture before and the glow lies beside its lights
      this.map.texture = new Texture({ source: this.mapSource, frame: new Rectangle(0, 0, f.cols, f.rows), dynamic: true });
      this.glow.texture = new Texture({ source: this.glowSource, frame: new Rectangle(0, 0, f.cols, f.rows), dynamic: true });
    }
    for (const [sprite, source, from] of [[this.map, this.mapSource, bytes], [this.glow, this.glowSource, glow]] as const) {
      const into = source.resource as Uint8Array;
      // a row of the table at a time into the larger picture; the cells beyond the table repeat its last, so
      // the drawing's filter never mixes in a cell of an older picture at the table's edge
      for (let r = 0; r < this.capRows; r++) {
        const row = Math.min(r, f.rows - 1) * f.cols * 4;
        into.set(from.subarray(row, row + f.cols * 4), r * this.capCols * 4);
        const last = from.subarray(row + (f.cols - 1) * 4, row + f.cols * 4);
        for (let c = f.cols; c < this.capCols; c++) into.set(last, (r * this.capCols + c) * 4);
      }
      source.update();
      // the map lies over the whole table; the glow over the box of the cells that hold any, and no farther: a
      // quad of nothing over the whole view is a cost for no picture
      const box = sprite === this.glow && f.glowBox !== null ? f.glowBox : { c0: 0, r0: 0, cols: f.cols, rows: f.rows };
      const frame = sprite.texture.frame;
      if (frame.x !== box.c0 || frame.y !== box.r0 || frame.width !== box.cols || frame.height !== box.rows) {
        frame.x = box.c0; frame.y = box.r0; frame.width = box.cols; frame.height = box.rows;
        sprite.texture.update();
      }
      // a cell's middle lies on its place of the ground: the picture begins half a cell before the first
      sprite.position.set(f.x0 + (box.c0 - 0.5) * f.cellL, f.y0 + (box.r0 - 0.5) * f.cellL);
      sprite.scale.set(f.cellL, f.cellL);
    }
    // a table that is white all over multiplies the floor by one: not laid
    this.map.visible = !f.plain;
    this.glow.visible = glows;
    for (let i = 0; i < shadows.length; i++) {
      const s = shadows[i]!;
      let sprite = this.pool[i];
      if (!sprite) {
        sprite = new Sprite(this.soft());
        sprite.anchor.set(0.5, 0.5);
        this.pool.push(sprite);
        this.casts.addChild(sprite);
      }
      sprite.visible = true;
      sprite.position.set(s.x, s.y);
      sprite.rotation = s.rot;
      sprite.scale.set((2 * s.long) / SOFT_PX, (2 * s.wide) / SOFT_PX);
      sprite.tint = s.colour;
      sprite.alpha = s.alpha;
    }
    for (let i = shadows.length; i < this.pool.length; i++) this.pool[i]!.visible = false;
  }
}

/** The light of a level: src/contracts/level-scene.ts, LevelLight, on the scene's head; and what a test and a sheet read of it. */
export interface WorldLight {
  /** The slot's node of the picture of the tick; the scene adds it and never fills it. */
  readonly node: Container;
  /** The slot's node of the picture before a cut (Reduce motion's cross-fade lays that picture once into a box of its own). */
  readonly nodeBefore: Container;
  /** Before the scene lays its list: the light of this picture. `before`: for the picture before a cut, into `nodeBefore`. */
  begin(state: State, alpha: number, view: Readonly<LightView>, before: boolean): void;
  /** The tint of a thing whose foot stands at (x, y), in L, by its kind: 0xRRGGBB, white where nothing changes. */
  at(x: number, y: number, kind: string): number;
  /**
   * The colour the scene ADDS to that thing, asked right after `at`: 0xRRGGBB, 0 where nothing is added. Each
   * part of the item is laid once more over itself, added, its colour times this value (kit/REQUESTS.md R2,
   * the line of Dec 10, 2026, 5:55 PM MT). It is the glow the ground is given at that place, under the same cap.
   */
  more(x: number, y: number, kind: string): number;
  /** Off: both nodes hidden, every tint white and nothing added. */
  setShown(on: boolean): void;
  /** The light map on or off. Off is the named fallback (kit/03-METHOD.md l.154): the grade and the coded shadows alone. */
  setMap(on: boolean): void;
  /**
   * The player's words, from the next `begin` on (game-plan/GAME-PLAN-settings.md l.34, l.36, l.41): Effect
   * brightness dims a weapon's light, Flashing `off` lays none of it and `reduced` a share, Graphics quality
   * `low` is the named fallback. A key that is absent is left as it stands; null is the setting's own start.
   */
  setWords(words: Readonly<LightWords>): void;
  /** The colour the floor's map holds at a place, as the drawing's filter reads it: 0xRRGGBB. */
  mapAt(x: number, y: number): number;
  /** The table of the last `begin`, four bytes a cell, row by row. */
  mapBytes(): Uint8Array;
  /** The coded shadows of the last `begin`. */
  shadows(): readonly CastShadow[];
  facts(): LightFacts;
}

/**
 * A level's light. `lookOf` answers the look of a level's land (the look settings' own, src/core/look/); a test
 * hands another.
 */
export function createLevelLight(lookOf: (level: string) => LandLook | null = landLook): WorldLight {
  let soft: Texture | null = null;
  const softOf = (): Texture => (soft ??= softOval());
  const now = new Slot(softOf), was = new Slot(softOf);
  const table = createLightTable(lookOf);
  return {
    node: now.node,
    nodeBefore: was.node,
    begin(state, _alpha, view, before) {
      const slot = before ? was : now;
      if (table.begin(state, view)) slot.lay(table.facts(), table.bytes(), table.glow(), table.glows(), table.shadows());
      else slot.hide();
    },
    at: table.at,
    more: table.more,
    setShown(on) {
      table.setShown(on);
      if (!on) { now.hide(); was.hide(); }
    },
    setMap: table.setMap,
    setWords: table.setWords,
    mapAt: table.mapAt,
    mapBytes: () => table.bytes().slice(),
    shadows: table.shadows,
    facts: table.facts,
  };
}
