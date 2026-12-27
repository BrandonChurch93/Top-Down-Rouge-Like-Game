// THE LEVEL UP MOMENT'S PAINT, LAID: the ring, the rays, the sparks, the sweep and the newest pip's halo
// (kit/addenda/037, rule 17: "the effects painter: the rays, the sparks, the ring, the sweep, the pips'
// pulse"; kit/addenda/044, the paint keeps time by two shares that go round).
//
// WHOSE FILE. The effects painter's, in the apps builder's folder, lent by the lead's mail of Dec 6, 2026,
// 12:16 PM MT: "a NEW file of yours in his folder, src/app/level-up-show.ts ...: one function told each frame
// ... that fills Containers given to it. He KEEPS the laying: three empty Containers at the three depths ...
// and the one call". The frame's shape and the fourth Container are the apps builder's, word for word, of his
// mail of 12:18 PM MT: "sparks behind the words with the rays; the sweep in a FOURTH Container over the
// words, which I give ALREADY MASKED by the words' own picture (you add children and set no mask)"; "Called
// once a drawn picture, after the screen is laid; keep your own state between calls inside the layers or a
// WeakMap on them, no clock (the frame's step and shares are the time)".
//
// WHAT IT DOES. It asks the pure drawers of src/world/effects/levelup.ts for their lists of lights, from the
// schedule's shares and the places the frame gives in the window's own pixels, and holds each list in one mesh
// of its own, drawn as ADDED light (a body it passes keeps its dark outline whole). It moves, scales and
// masks no Container; it reads no clock and no state of the game, and changes nothing but its own meshes.
// The one thing it keeps between calls is where the words stood when the sparks were struck (below).
//
// No number of the game is typed here: the words' sizes are read by name (`level_up_heading_scales`) and the
// player's words of Flashing from views.hitFlashMostPerS.order.
import { BufferImageSource, Container, Mesh, MeshGeometry, Texture } from 'pixi.js';
import { settingNumbers, views } from '../data/index';
import type { Rect } from '../ui/window-rule';
import {
  LEVEL_UP_GLINT, LEVEL_UP_GOLD, LEVEL_UP_PALEST, levelUpPip, levelUpRays, levelUpRing, levelUpSparks, levelUpSweep, raysLight, sweepShare,
} from '../world/effects/levelup';
import type { Flashing, Lights, WordsPlace } from '../world/effects/levelup';

/** The four Containers of the layer, empty when given: over the dimmed field under the plate; behind the words; behind the newest pip; over the words, masked by the words' own picture. */
export interface LevelUpShowLayers { ring: Container; behindWords: Container; behindPip: Container; overWords: Container }

/** What is read of the schedule's frame (src/app/hand-moment/parts.ts, `Parts`; the cards and chests builder's rev bf1a49a1 for the two shares that go round). */
export interface LevelUpShowParts {
  ring: number | null;
  sparks: { share: number; most: number } | null;
  rays: 'turning' | 'still' | null;
  /** The two shares that go round (addendum 044). A seam that does not carry them yet leaves them out: absent is null (the apps builder, Dec 6, 2026, 12:43 PM MT). */
  raysTurn?: number | null;
  pipBreath?: number | null;
}

/** What is read of the moment now (src/ui/hand-moment.ts, `HandMomentNow`, has these and more): the schedule's parts and the stage's words. */
export interface LevelUpShowMoment {
  parts: LevelUpShowParts;
  stage: { words: { light: number; fall: number; scale: number } | null };
}

/** A frame, as the apps builder tells it (his mail of Dec 6, 2026, 12:18 PM MT). Every box in the window's own pixels, 0, 0 at its corner. */
export interface LevelUpShowFrame {
  window: { width: number; height: number };
  /** The box of the knight's and his horse's picture; null where the scene gives none. */
  knight: Rect | null;
  /**
   * The heading as drawn THIS frame (after its drop) and its light, 0 to 1; null: not drawn. `rest` and `drop`
   * (its box at rest and how far over it the fall begins, src/app/hand-moment/stage.ts `dropOf`) are asked of
   * the layer and not promised: where they are told, the sparks are struck from the words' box at the strike
   * on every frame alike; where not, from the box as drawn on the first frame the sparks stand.
   */
  words: { box: Rect; light: number; rest?: Rect; drop?: number; peak?: Rect } | null;
  /** The newest pip's box; null: none drawn. */
  pip: Rect | null;
  /**
   * Every card's newest pip, in the order seen (the apps builder, Dec 6, 2026, 12:43 PM MT: "`pip` stays as the
   * first of them"). Where told, each has its halo and `pip` is not read; where not, `pip` alone.
   */
  pips?: readonly Rect[];
  /** Submitted opacity in pip order, if the rows carry it. Omitted means full light. */
  pipLight?: readonly number[];
  /** The player's word of Flashing, one of views.hitFlashMostPerS.order (the first: on). */
  flashing: string;
  reduceMotion: boolean;
  moment: LevelUpShowMoment;
}

/** The five parts, by the names their meshes wear. */
export type LevelUpPart = 'ring' | 'rays' | 'sparks' | 'sweep' | 'pip';

// ---- THE PICTURE THE LIGHTS ARE DRAWN WITH ---------------------------------------------------------------------------

/** The dots a side of the picture: none and the whole across, the gold and the palest down. The glass runs evenly between them, which is all a list of lights asks. */
const DOTS = 2;
const WHOLE = 255;
/** A dot's middle, as a share of the picture's side: a corner's strength (or how pale it is) runs from the first dot's middle to the last one's. */
const dotAt = (share: number): number => (0.5 + share * (DOTS - 1)) / DOTS;

/** Which picture: the paint's (the gold, then the palest the paint goes) or the sweep's own (the gold, then its glint). */
export type LightPicture = 'paint' | 'glint';

/** The picture's bytes, each colour already times its light: no light and the whole light of the gold, then of the palest (the sweep's: of its glint). */
export function lightBytes(which: LightPicture = 'paint'): Uint8Array {
  const row = (c: number): number[] => [0, 0, 0, 0, (c >> 16) & WHOLE, (c >> 8) & WHOLE, c & WHOLE, WHOLE];
  return new Uint8Array([...row(LEVEL_UP_GOLD), ...row(which === 'glint' ? LEVEL_UP_GLINT : LEVEL_UP_PALEST)]);
}

const pictures = new Map<LightPicture, Texture>();
function lightPicture(which: LightPicture): Texture {
  let picture = pictures.get(which);
  if (picture === undefined) {
    picture = new Texture({ source: new BufferImageSource({ resource: lightBytes(which), width: DOTS, height: DOTS, alphaMode: 'premultiplied-alpha', scaleMode: 'linear', addressMode: 'clamp-to-edge' }) });
    pictures.set(which, picture);
  }
  return picture;
}

/** A list of lights as a mesh holds it: the corners' places, each corner's place in the picture (its strength across, how pale it is down) and the triangles. */
export function lightsArrays(lights: Lights): { positions: Float32Array; uvs: Float32Array; indices: Uint32Array } {
  const uvs = new Float32Array(2 * lights.strength.length);
  for (let i = 0; i < lights.strength.length; i++) {
    uvs[2 * i] = dotAt(lights.strength[i]!);
    uvs[2 * i + 1] = dotAt(lights.pale[i]!);
  }
  return { positions: new Float32Array(lights.positions), uvs, indices: new Uint32Array(lights.indices) };
}

// ---- WHAT IS KEPT ON THE CONTAINERS ----------------------------------------------------------------------------------

interface Held { mesh: Mesh; lights: Lights | null }
interface Kept {
  parts: Record<LevelUpPart, Held>;
  /** Where the words stood when the sparks that fly now were struck; null where none fly. */
  struck: WordsPlace | null;
}
const kept = new WeakMap<LevelUpShowLayers, Kept>();

function held(into: Container, name: LevelUpPart): Held {
  const mesh = new Mesh({ geometry: new MeshGeometry({ positions: new Float32Array(0), uvs: new Float32Array(0), indices: new Uint32Array(0) }), texture: lightPicture(name === 'sweep' ? 'glint' : 'paint') });
  mesh.label = name;
  // Light that only lightens. The sparks alone are not added: where they cross each other (and where they lie on the rays) the picture takes
  // the lighter of the two, so no crossing is brighter than one spark ("nothing brighter than the words LEVEL UP").
  mesh.blendMode = name === 'sparks' ? 'max' : 'add';
  mesh.visible = false;
  into.addChild(mesh);
  return { mesh, lights: null };
}

function keptOf(layers: LevelUpShowLayers): Kept {
  let k = kept.get(layers);
  if (k === undefined) {
    // The order behind the words: the rays, then the sparks over them.
    k = {
      parts: { ring: held(layers.ring, 'ring'), rays: held(layers.behindWords, 'rays'), sparks: held(layers.behindWords, 'sparks'), sweep: held(layers.overWords, 'sweep'), pip: held(layers.behindPip, 'pip') },
      struck: null,
    };
    kept.set(layers, k);
  }
  return k;
}

function set(part: Held, lights: Lights | null): void {
  const shown = lights !== null && lights.indices.length > 0 ? lights : null;
  part.lights = shown;
  part.mesh.visible = shown !== null;
  if (shown === null) return;
  const a = lightsArrays(shown);
  const g = part.mesh.geometry;
  g.positions = a.positions;
  g.uvs = a.uvs;
  g.indices = a.indices;
}

/** What each part holds now: the drawer's own list, or null where it draws nothing. For the tests and the dev page's measures. */
export function levelUpShown(layers: LevelUpShowLayers): Record<LevelUpPart, Lights | null> {
  const k = kept.get(layers);
  const of = (name: LevelUpPart): Lights | null => (k === undefined ? null : k.parts[name].lights);
  return { ring: of('ring'), rays: of('rays'), sparks: of('sparks'), pip: of('pip'), sweep: of('sweep') };
}

// ---- THE PLACES ------------------------------------------------------------------------------------------------------

const HALF = 2;
const place = (r: Rect): WordsPlace => ({ x: r.x, y: r.y, w: r.width, h: r.height });
const middle = (r: Rect): { x: number; y: number } => ({ x: r.x + r.width / HALF, y: r.y + r.height / HALF });

function flashingOf(word: string): Flashing {
  const order = views.hitFlashMostPerS.order as readonly string[];
  if (!order.includes(word)) throw new Error(`The Level Up moment's paint is told a word of Flashing that is not the setting's (${order.join(', ')}): ${word}`);
  return word as Flashing;
}

/** The words' box at the strike (their largest size, and as much of their fall as is done by then), from their rest and their drop: as src/app/hand-moment/stage.ts `wordsBox` lays it. */
function atTheStrike(rest: Rect, drop: number, scales: readonly number[]): WordsPlace {
  const biggest = Math.max(...scales);
  const fall = scales.length > 1 ? scales.indexOf(biggest) / (scales.length - 1) : 1;
  const w = rest.width * biggest, h = rest.height * biggest;
  return { x: rest.x + rest.width / HALF - w / HALF, y: rest.y + rest.height / HALF - h / HALF - (1 - fall) * drop, w, h };
}

/** Lists of lights as one list, in their order; null where none of them holds a light. */
function together(lists: readonly (Lights | null)[]): Lights | null {
  const all: Lights = { positions: [], strength: [], pale: [], indices: [] };
  for (const l of lists) {
    if (l === null) continue;
    const before = all.strength.length;
    all.positions.push(...l.positions);
    all.strength.push(...l.strength);
    all.pale.push(...l.pale);
    for (const i of l.indices) all.indices.push(i + before);
  }
  return all.indices.length === 0 ? null : all;
}

/**
 * Fill the four Containers for one drawn picture. `frame` null (no hand, or no moment counted): all four are
 * left with nothing shown.
 */
export function levelUpShow(layers: LevelUpShowLayers, frame: LevelUpShowFrame | null): void {
  const k = keptOf(layers);
  if (frame === null) {
    k.struck = null;
    (Object.keys(k.parts) as LevelUpPart[]).forEach((name) => set(k.parts[name], null));
    return;
  }
  const flashing = flashingOf(frame.flashing);
  const { parts, stage } = frame.moment;
  const words = frame.words;

  // THE RING: about the middle of the knight's picture, born clear of the circle that holds his picture.
  if (frame.knight === null) set(k.parts.ring, null);
  else {
    const at = middle(frame.knight);
    const clear = Math.hypot(frame.knight.width, frame.knight.height) / HALF;
    set(k.parts.ring, levelUpRing(parts.ring, { ...at, clear, short: Math.min(frame.window.width, frame.window.height) }, flashing));
  }

  // THE RAYS: about the words as drawn, at their size at rest (they do not swell with the words), in the words' light opened by their fall.
  if (words === null || stage.words === null) set(k.parts.rays, null);
  else {
    const at = middle(words.box);
    const w = words.box.width / stage.words.scale, h = words.box.height / stage.words.scale;
    set(k.parts.rays, levelUpRays(parts.rays, parts.raysTurn ?? null, raysLight({ light: words.light, fall: stage.words.fall }), { x: at.x - w / HALF, y: at.y - h / HALF, w, h }));
  }

  // THE SPARKS: struck from the words where they stood at the strike; they fly from there and do not ride down with the words.
  if (parts.sparks === null || words === null) {
    k.struck = null;
    set(k.parts.sparks, null);
  } else {
    // A constrained deal supplies its actual eased peak, even if the strike frame was skipped.
    if (words.peak !== undefined) k.struck = place(words.peak);
    else if (words.rest !== undefined && words.drop !== undefined) k.struck = atTheStrike(words.rest, words.drop, settingNumbers('level_up_heading_scales'));
    else if (k.struck === null) k.struck = place(words.box);
    set(k.parts.sparks, levelUpSparks(parts.sparks, k.struck, flashing));
  }

  // THE SWEEP: over the words as drawn (the layer cuts it to the letters), between the strike and their rest.
  // PICK (the ruling names the sweep's calm form for Flashing alone: "Flashing reduced or off: no sweep, a steady
  // highlight"; kit/addenda/037, rule 14, lets nothing fly under Reduce Motion): under Reduce Motion nothing
  // sweeps, whatever the fall says; the steady highlight stands under Flashing reduced or off alone.
  if (words === null || stage.words === null) set(k.parts.sweep, null);
  else {
    const share = frame.reduceMotion ? null : sweepShare(stage.words.fall, settingNumbers('level_up_heading_scales'));
    set(k.parts.sweep, levelUpSweep(share, words.light, place(words.box), flashing));
  }

  // THE NEWEST PIP'S HALO: about its middle, by its breadth.
  const pips = frame.pips ?? (frame.pip === null ? [] : [frame.pip]);
  set(k.parts.pip, together(pips.map((pip, i) => {
    const alpha = frame.pipLight === undefined ? 1 : frame.pipLight[i];
    if (!(alpha > 0 && alpha <= 1)) return null;
    const halo = levelUpPip(parts.pipBreath ?? null, { ...middle(pip), size: pip.width }, flashing);
    if (!halo || alpha === 1) return halo;
    return { ...halo, strength: halo.strength.map(s => s * alpha) };
  })));
}
