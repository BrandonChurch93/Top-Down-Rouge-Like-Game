// The dev page of the Walled Courtyard's pillars (work/SAMPLE-MAP.md 3.2, P10). The scene of the build
// (createLevelScene of src/scenes/level/index.ts) on the one render path of the build (src/core/renderer.ts),
// shown a run of the real rules (createSim of src/sim/index.ts with the modules of the registry) started at
// the first level of the first land whose map shape is the plan's Walled Courtyard (GAME-PLAN-systems.md
// l.437 to l.449, read from the plan's own table: no level's number is typed here). The page rides it by
// inputs alone (courtyard-ride.ts, the rider the test rides too): toward the middle of the pillars named, a
// share of the way, and, where asked, a ring by one pillar until a crowd stands about it. The packs
// come in by the app's own door (`install(base)`, then the door's `enter` of the run's level), so the
// pillars are drawn by the painter the game names for the class 'pillar' (src/world/floors/solids.ts).
// The page reads no clock and draws nothing of its own. No part of the built site.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../../src/core/renderer';
import { CAP_ROW_NAMES, ZOOM_NONE } from '../../../../src/sim/index';
import type { CapRowName, Sim } from '../../../../src/sim/index';
import { createLevelScene } from '../../../../src/scenes/level/index';
import type { LevelView } from '../../../../src/scenes/level/view';
import { levelId } from '../../../../src/sim/contract/data';
import type { WorldItem, WorldPainter, WorldSink } from '../../../../src/contracts/world';
import { settingNumber, settingWord } from '../../../../src/data/index';
import { ANY, install, lookFor, packOf, register } from '../../../../src/world/index';
import type { WorldDoor } from '../../../../src/world/index';
import { LANDS, paintGround } from '../../../../src/world/floors/index';
import { PAINTED_L, PART, TILE_L, decalsBy, feetOf, keepShare, tiles } from '../../../../src/world/floors/layout';
import type { FloorPart } from '../../../../src/world/floors/layout';
import { DECALS } from '../../../../src/world/floors/look';
import { PARTS, PILLAR, partOf, pillarsOf, rideToCrowd, rideToward, startCourtyard } from './courtyard-ride';
import type { Crowd, CrowdWay, Part, PillarAt, Ridden } from './courtyard-ride';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);
let run: Sim | null = null;
let door: WorldDoor | null = null;

/**
 * THE GROUND AS IT LAY BEFORE the paving kept off the pillars' feet (the lead's ruling of Dec 6, 2026, 5:20 AM MT;
 * src/world/floors/layout.ts, feetOf), for the sheet that sets the two side by side from ONE ride: the game's own
 * ground painter, handed the ground's item without the legal ground it carries. On a ground walled on all four
 * sides that is the lay with no feet and no deck, picture for picture the lay of before
 * (tests/world/floors/pillar-slabs.test.ts holds the painter to it). It is named for the one drawing and the
 * game's own painter is named again after it; the run's state is read and not changed.
 */
const groundBefore: WorldPainter = (item, sink) => paintGround({ ...item, bounds: undefined } as WorldItem, sink);
/** One drawing with another painter of the ground; the game's own is named again after it. */
function laidBy<T>(painter: WorldPainter, draw: () => T): T {
  for (const land of LANDS) register('ground', land, ANY, painter);
  try { return draw(); } finally { for (const land of LANDS) register('ground', land, ANY, paintGround); }
}
const laidBefore = <T>(draw: () => T): T => laidBy(groundBefore, draw);

/**
 * THE BASE LAID DENSER, A DRY LOOK (the lead's ruling of Dec 6, 2026, 6:58 AM MT, on the sum for the closer view:
 * "the take in hand laid as an 8.33 L tile beside today's 11.10 L"; no take, no pack, no file of the game). The
 * game's own ground painter, handed a sink that hands every call on but the base's tiles: in their place, at
 * the first of them, the SAME frame is laid side by side at the side `PAINTED_L` times the data's start of the
 * view (`field_zoom_start`, read by name): the tile's px then meet the sharpest window's px one to one where
 * the field starts closer. The box under the tiles, the wear, the paving and all else are the game's own calls
 * in the game's own order. For one drawing; the run's state is read and not changed.
 * SINCE THE RULING OF Dec 6, 2026, 7:23 AM MT the game itself lays the base so (look.ts, BASE_LAY): this lay is
 * the painted side (PAINTED_L) times the data's start, as the dry sheet showed it, and is today's own while the
 * data's start is the lay's figure; assets-src/floor-la1/proof_dense.py proves its two lays differ and so runs
 * only on the tree of its sheet.
 */
const BASE = `${PART}/base`;
const groundDense: WorldPainter = (item, sink) => {
  const t = PAINTED_L * settingNumber('field_zoom_start');
  let laid = false;
  const picture: WorldSink['picture'] = (frame, x, y, sx, sy, rot, tint, alpha, ...more) => {
    if (frame !== BASE) { sink.picture(frame, x, y, sx, sy, rot, tint, alpha, ...more); return; }
    if (laid) return;
    laid = true;
    const x0 = Math.floor((item.x - item.x2 / 2) / t), x1 = Math.floor((item.x + item.x2 / 2) / t);
    const y0 = Math.floor((item.y - item.y2 / 2) / t), y1 = Math.floor((item.y + item.y2 / 2) / t);
    for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) sink.picture(frame, (ix + 0.5) * t, (iy + 0.5) * t, t, t, rot, tint, alpha, ...more);
  };
  const through = new Proxy(sink, {
    get(target, prop) {
      if (prop === 'picture') return picture;
      const v: unknown = Reflect.get(target, prop);
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(target) : v;
    },
  });
  paintGround(item, through);
};

/**
 * THE TUFTS NOT ALL ALIKE, AN OFFER (TUFTS_OFFER below; the lead's ruling of Dec 7, 2026, 1:35 AM MT: "the cure
 * that costs no byte first ..., on ONE sheet before it is cut in: the same field before and after"). The game's own
 * ground painter is run and what it would draw is held back and read: it must be, picture for picture, the lay this
 * page asks of the layout with the game's own row (so the page's box, word of quality and feet are the game's); then
 * the same lay with the offer's row in the game's row's place is drawn through the same sink, each picture as the
 * game's painter hands one on. A ground with a deck is not laid by it (decalsBy lays none): there the first check
 * fails. TUFTS says what the last drawing laid of the small stones and flowers, as the game lays them and by the
 * offer; assets-src/floor-la1/proof_tufts.py reads the two STILLS at those places and so reads the drawn picture.
 */
type Tuft = Pick<FloorPart, 'frame' | 'x' | 'y' | 'sx' | 'sy' | 'rot' | 'alpha'>;
/**
 * THE OFFER'S ROW, kind for kind where the game's stands. The offer of Dec 7, 2026 (sizes, a lean, the violet as often
 * as the yellow) WAS CUT IN by the lead's ruling of 2:33 AM MT: the game's row is that offer now, so until a new
 * offer is written here the page's two lays are one, and proof_tufts.py's proof that the two stills differ fails, as
 * it should: that sheet is of its own tree (23c601e4d954a87ecbc1555eab9dbab7e6ceec43).
 */
const TUFTS_OFFER: typeof DECALS = DECALS;
const TUFT = new RegExp(`^${PART}/(stones|flowers)_[a-z]+$`);
const TUFTS: { today: Tuft[]; offer: Tuft[]; others: number } = { today: [], offer: [], others: 0 };
const groundTufts: WorldPainter = (item, sink) => {
  const held: Parameters<WorldSink['picture']>[] = [];
  const through = new Proxy(sink, {
    get(target, prop) {
      if (prop === 'picture') return (...call: Parameters<WorldSink['picture']>): void => { held.push(call); };
      const v: unknown = Reflect.get(target, prop);
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(target) : v;
    },
  });
  paintGround(item, through);
  const keep = keepShare(sink.quality ?? settingWord('graphics_quality'));
  const feet = feetOf((item as WorldItem & { readonly bounds?: Parameters<typeof feetOf>[0] }).bounds);
  const lay = (kinds: typeof DECALS): FloorPart[] => decalsBy(kinds, item.x, item.y, item.x2, item.y2, keep, tiles(item.x, item.y, item.x2, item.y2), feet);
  const today = lay(DECALS);
  const offer = lay(TUFTS_OFFER);
  if (today.length !== held.length) throw new Error(`The page's lay of the game's row has ${today.length} pictures, the game's painter drew ${held.length}`);
  today.forEach((p, i) => {
    const [frame, x, y, sx, sy, rot, , alpha] = held[i]!;
    if (p.frame !== frame || p.x !== x || p.y !== y || p.sx !== sx || p.sy !== sy || p.rot !== rot || p.alpha !== alpha) throw new Error(`Picture ${i} of the page's lay of the game's row (${p.frame}) is not the game's painter's (${frame})`);
  });
  const rest = (parts: readonly FloorPart[]): string => JSON.stringify(parts.filter((p) => !TUFT.test(p.frame)));
  if (rest(today) !== rest(offer)) throw new Error('The offer moves a picture that is no tuft');
  const [, , , , , , tint, , ...more] = held[0]!;
  for (const p of offer) sink.picture(p.frame, p.x, p.y, p.sx, p.sy, p.rot, tint, p.alpha, ...more);
  const tufts = (parts: readonly FloorPart[]): Tuft[] => parts.filter((p) => TUFT.test(p.frame)).map((p) => ({ frame: p.frame, x: p.x, y: p.y, sx: p.sx, sy: p.sy, rot: p.rot, alpha: p.alpha }));
  TUFTS.today = tufts(today);
  TUFTS.offer = tufts(offer);
  TUFTS.others = today.length - TUFTS.today.length;
};

/**
 * THE FIELD WITH ITS PAVING'S SLABS LEFT OUT, FOR A MEASURE ALONE (the proof of the paving's lots,
 * assets-src/floor-la1/proof_lots.py: the px in which this picture and the game's own differ are the slabs' own, as
 * drawn). The game's own ground painter, handed a sink that lets every picture through but a paving group's and a
 * paving piece's; the worn earth under them stays. For one drawing; the run's state is read and not changed. `LEFT`
 * keeps what the last such drawing left out, for FACTS. (Until the lots were built this door laid the paving two
 * other ways for the sheet of proof_paving.py; way B is the game's lay now, way A is not built: the lead's ruling of
 * Dec 6, 2026, 10:18 AM MT.)
 */
type Picture = Parameters<WorldSink['picture']>;
const LEFT = { groups: 0, pieces: 0 };
const groundNoSlabs: WorldPainter = (item, sink) => {
  LEFT.groups = 0;
  LEFT.pieces = 0;
  const through = new Proxy(sink, {
    get(target, prop) {
      if (prop === 'picture') {
        return (...args: Picture) => {
          if (/\/paving_[a-z]$/.test(args[0])) { LEFT.groups++; return; }
          if (/\/paving_[a-z]_p\d+$/.test(args[0])) { LEFT.pieces++; return; }
          target.picture(...args);
        };
      }
      const v: unknown = Reflect.get(target, prop);
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(target) : v;
    },
  });
  paintGround(item, through);
};

function need(): Sim {
  if (!run) throw new Error('No run is started: call courtyardDev.startRun first');
  return run;
}

const courtyardDev = {
  width, height,
  /**
   * Start a run of the real rules at the first land's first Walled Courtyard, in this window's view. `view` is
   * the start of the field (courtyard-ride.ts, StartView): 'one', the page's bed, the whole window by name;
   * 'data', the setting's own start. `closer` says whether the field started closer than the whole window.
   */
  startRun(row: string, seed: number, view: string = 'one'): { level: string; view: { w: number; h: number; zoom: number }; closer: boolean; pillars: PillarAt[] } {
    if (!(CAP_ROW_NAMES as readonly string[]).includes(row)) throw new Error(`There is no cap row "${row}": the rows are ${CAP_ROW_NAMES.join(', ')}`);
    if (view !== 'one' && view !== 'data') throw new Error(`There is no start of the field "${view}": it is 'one' or 'data'`);
    run = startCourtyard(width / height, seed, row as CapRowName, view);
    scene.reset();
    const v = run.state.view;
    return { level: levelId(run.state.meta.level), view: { w: v.w, h: v.h, zoom: v.zoom }, closer: v.zoom < ZOOM_NONE, pillars: courtyardDev.pillars() };
  },
  /** The Courtyard's pillars where the plan pins them, and whether the rules hold each now (courtyard-ride.ts, pillarsOf). */
  pillars(): PillarAt[] {
    return pillarsOf(need().state);
  },
  /**
   * Ride from where the knight stands toward the middle of the pillars named, until `share` of that way is
   * ridden or `seconds` of the rules' clock are over; the scene is ticked with every step's events, as the
   * app ticks it (courtyard-ride.ts, rideToward).
   */
  rideToward(ids: number[], share: number, seconds: number): Ridden {
    return rideToward(need(), ids, share, seconds, (state, events) => scene.tick(state, events));
  },
  /**
   * The whole ride of the still of a pillar against a crowd, by the way given (courtyard-crowd.json): toward
   * the pillar, then the ring until the crowd stands about it; the scene ticked with every step
   * (courtyard-ride.ts, rideToCrowd).
   */
  rideToCrowd(way: CrowdWay): { to: Ridden; round: Ridden; crowd: Crowd } {
    return rideToCrowd(need(), way, (state, events) => scene.tick(state, events));
  },
  /** The app's way in, whole: `install(base)` once, then the door's `enter` of the run's own level. */
  async world(base: string): Promise<{ level: string; pack: string; ready: boolean; stood: boolean; faults: string[]; ground: boolean; pillar: boolean }> {
    const level = levelId(need().state.meta.level);
    door = install(base);
    const ready = await door.ready;
    const stood = await door.enter(level);
    return { level, pack: packOf(level), ready, stood, faults: [...door.faults()], ground: lookFor('ground', '', '') !== null, pillar: lookFor('solid', PILLAR, '') !== null };
  },
  /** One picture on the canvas; what the scene's view counted for it. */
  show(alpha: number): { parts: number; pictures: number; standIns: number; standInIds: string[] } {
    scene.setDiagnostic('none');
    scene.draw(need().state, alpha);
    stage.renderer.render(top);
    finish(stage);
    const ids = scene.standIns().map((s) => s.id);
    const counts = (scene as LevelView).counts();
    return { parts: counts.parts, pictures: counts.pictures, standIns: ids.length, standInIds: ids };
  },
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(alpha: number): string {
    courtyardDev.show(alpha);
    return canvas.toDataURL('image/png');
  },
  /**
   * One picture of a PART of what stands about the pillar `id` (courtyard-ride.ts, partOf: the pillars alone,
   * the bare field, the bodies higher on the screen than its foot, those lower), as a PNG data address. The
   * scene is given a state beside the run's for this one drawing; the run's state is read and not changed, and
   * the scene's own memory moves only in its tick.
   */
  pngOf(alpha: number, part: string, id: number): string {
    if (!(PARTS as readonly string[]).includes(part)) throw new Error(`There is no part "${part}": the parts are ${PARTS.join(', ')}`);
    scene.setDiagnostic('none');
    scene.draw(partOf(need().state, part as Part, id), alpha);
    stage.renderer.render(top);
    finish(stage);
    return canvas.toDataURL('image/png');
  },
  /**
   * The same picture with THE GROUND AS IT LAY BEFORE (groundBefore): `part` is 'whole' (the still itself) or a
   * part of pngOf. Drawn through the door only: before it the ground is the scene's stand-in, not the floors'.
   */
  pngBefore(alpha: number, part: string, id: number): string {
    if (lookFor('ground', '', '') !== paintGround) throw new Error('The ground has not the floors\' painter: call courtyardDev.world first');
    return laidBefore(() => (part === 'whole' ? courtyardDev.png(alpha) : courtyardDev.pngOf(alpha, part, id)));
  },
  /** The same picture with THE BASE LAID DENSER (groundDense): `part` as pngBefore's. Through the door only. */
  pngDense(alpha: number, part: string, id: number): string {
    if (lookFor('ground', '', '') !== paintGround) throw new Error('The ground has not the floors\' painter: call courtyardDev.world first');
    return laidBy(groundDense, () => (part === 'whole' ? courtyardDev.png(alpha) : courtyardDev.pngOf(alpha, part, id)));
  },
  /**
   * The same picture with THE PAVING'S SLABS LEFT OUT (groundNoSlabs): `part` as pngBefore's. Through the door only.
   * It gives the picture and how many whole groups and pieces were left out.
   */
  pngNoSlabs(alpha: number, part: string, id: number): { url: string; groups: number; pieces: number } {
    if (lookFor('ground', '', '') !== paintGround) throw new Error('The ground has not the floors\' painter: call courtyardDev.world first');
    const url = laidBy(groundNoSlabs, () => (part === 'whole' ? courtyardDev.png(alpha) : courtyardDev.pngOf(alpha, part, id)));
    return { url, ...LEFT };
  },
  /**
   * The same picture with THE OFFER FOR THE TUFTS (groundTufts): `part` as pngBefore's. Through the door only. It
   * gives the picture and the tufts of that drawing's box, as the game lays them and by the offer, with the rows.
   */
  pngTufts(alpha: number, part: string, id: number): { url: string; today: Tuft[]; offer: Tuft[]; others: number; rows: unknown } {
    if (lookFor('ground', '', '') !== paintGround) throw new Error('The ground has not the floors\' painter: call courtyardDev.world first');
    const url = laidBy(groundTufts, () => (part === 'whole' ? courtyardDev.png(alpha) : courtyardDev.pngOf(alpha, part, id)));
    const row = (kinds: typeof DECALS): unknown => kinds.filter((k) => k.name === 'stones' || k.name === 'flowers').map((k) => ({ name: k.name, frames: k.frames, cellL: k.cellL, share: k.share, turns: k.turns, sizes: k.sizes ?? null, lean: k.lean ?? null }));
    return { url, today: TUFTS.today, offer: TUFTS.offer, others: TUFTS.others, rows: { today: row(DECALS), offer: row(TUFTS_OFFER) } };
  },
  /** The side of the base tile in L as the game lays it, and as pngDense lays it. */
  tileL(): { today: number; dense: number } {
    return { today: TILE_L, dense: PAINTED_L * settingNumber('field_zoom_start') };
  },
};
declare global { interface Window { courtyardDev: typeof courtyardDev } }
window.courtyardDev = courtyardDev;
