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
import { DECALS, PILLAR_SHADOW, SOLID_SHADOW } from '../../../../src/world/floors/look';
import { SOLIDS, pillarShadows } from '../../../../src/world/floors/solids';
import { SHADOW_FRAME } from '../../../../src/world/floors/things';
import frames from '../../../../src/world/floors/frames.json';
import things from '../../../../src/world/floors/things.json';
import { PARTS, PILLAR, noMarks, onShadow, partOf, pillarsOf, rideOn, rideOntoShadow, rideToCrowd, rideToFoeOnShadow, rideToMark, rideToward, startCourtyard } from './courtyard-ride';
import type { Crowd, CrowdWay, MarkAcross, OnShadow, Part, PillarAt, Ridden, Ring } from './courtyard-ride';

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
const groundBefore: WorldPainter = (item, sink) => {
  paintGround({ ...item, bounds: undefined } as WorldItem, sink);
  // The pillars' shadows are the ground's to lay since the ruling of Dec 7, 2026, 11:18 AM MT, where it carries the
  // legal ground: laid here as the game lays them, so that this lay differs from the game's in its paving alone.
  const feet = feetOf((item as WorldItem & { readonly bounds?: Parameters<typeof feetOf>[0] }).bounds);
  if (feet) pillarShadows(sink, feet, item.x, item.y, item.x2, item.y2);
};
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
 * it should: that sheet is of its own tree (23c601e4d954a87ecbc1555eab9dbab7e6ceec43). An offer of MORE PICTURES
 * (MORE below) needs no row here: it is the game's row with the pictures more.
 */
const TUFTS_OFFER: typeof DECALS = DECALS;
const TUFT = new RegExp(`^${PART}/(stones|flowers)_[a-z_]+$`);
/**
 * MORE PICTURES OF TUFTS, AN OFFER (the lead's ruling of Dec 7, 2026, 2:33 AM MT: "two or three more pictures of
 * tufts on ONE sheet first, nothing of them cut in before my look"). The pictures are no frames of the game: they
 * come from a folder under out/ (assets-src/floor-la1/offer_tufts.py; courtyard-still.mjs --offer <folder> --tufts
 * packs them with the game's packer and hands their rows, names and sides in L to pngTufts). The layout knows the
 * sides of the game's frames alone, so the lay a cut-in would give is read from it in two passes: a row with the
 * new pictures at its end picks a cell's frame by the cell's number over the row's length (layout.ts, spotOf), so
 * the game's row is laid twice at that length with frames of its own standing in for the new ones, another pair
 * of them each time; a tuft whose two frames differ is a new picture's, and which pair says which. Its cell, its
 * mirror, its size and its lean are the lay's own; its sides are the new picture's, and its place in its cell is
 * summed from them as the layout sums it (groundTufts below). ONE THING IS NOT the cut-in's:
 * the reach by which the lay takes a tuft whose middle lies outside the ground's box is the game's frames', not
 * the larger new picture's.
 */
interface MoreTuft { readonly row: string; readonly name: string; readonly wL: number; readonly hL: number }
let MORE: readonly MoreTuft[] = [];
const SIDES = frames.frames as Readonly<Record<string, { readonly wL: number; readonly hL: number }>>;
function rowsWithMore(): { one: typeof DECALS; two: typeof DECALS; offer: typeof DECALS; pairs: Map<string, MoreTuft> } {
  const pairs = new Map<string, MoreTuft>();
  const one: (typeof DECALS)[number][] = [];
  const two: (typeof DECALS)[number][] = [];
  const offer: (typeof DECALS)[number][] = [];
  for (const kind of DECALS) {
    const more = MORE.filter((m) => m.row === kind.name);
    if (more.length === 0) { one.push(kind); two.push(kind); offer.push(kind); continue; }
    if (kind.name !== 'stones' && kind.name !== 'flowers') throw new Error(`A picture more for the row ${kind.name}, which is no row of tufts`);
    const own = [...new Set(kind.frames)];
    const stand: [string, string][] = [];
    for (const a of own) for (const b of own) if (a !== b) stand.push([a, b]);
    if (more.length > stand.length) throw new Error(`${more.length} pictures more for the row ${kind.name}: its ${own.length} frames stand in for ${stand.length} at most`);
    more.forEach((m, j) => pairs.set(`${PART}/${stand[j]![0]}|${PART}/${stand[j]![1]}`, m));
    one.push({ ...kind, frames: [...kind.frames, ...more.map((_, j) => stand[j]![0])] });
    two.push({ ...kind, frames: [...kind.frames, ...more.map((_, j) => stand[j]![1])] });
    offer.push({ ...kind, frames: [...kind.frames, ...more.map((m) => m.name)] });
  }
  return { one, two, offer, pairs };
}
const TUFTS: { today: Tuft[]; offer: Tuft[]; others: number } = { today: [], offer: [], others: 0 };
const groundTufts: WorldPainter = (item, sink) => {
  const held: Parameters<WorldSink['picture']>[] = [];
  // The pillars' shadows, which the ground lays after all its floor (solids.ts, pillarShadows): kept apart and laid after the lay as they came.
  const shadows: Parameters<WorldSink['picture']>[] = [];
  const through = new Proxy(sink, {
    get(target, prop) {
      if (prop === 'picture') return (...call: Parameters<WorldSink['picture']>): void => { (call[0] === SHADOW_FRAME ? shadows : held).push(call); };
      const v: unknown = Reflect.get(target, prop);
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(target) : v;
    },
  });
  paintGround(item, through);
  const keep = keepShare(sink.quality ?? settingWord('graphics_quality'));
  const feet = feetOf((item as WorldItem & { readonly bounds?: Parameters<typeof feetOf>[0] }).bounds);
  const lay = (kinds: typeof DECALS): FloorPart[] => decalsBy(kinds, item.x, item.y, item.x2, item.y2, keep, tiles(item.x, item.y, item.x2, item.y2), feet);
  const today = lay(DECALS);
  let offer = lay(TUFTS_OFFER);
  if (MORE.length > 0) {
    const rows = rowsWithMore();
    const two = lay(rows.two);
    offer = lay(rows.one);
    if (offer.length !== two.length) throw new Error(`The two passes of the offer's lay hold ${offer.length} and ${two.length} pictures`);
    offer = offer.map((p, i) => {
      const q = two[i]!;
      if (p.rot !== q.rot || p.alpha !== q.alpha) throw new Error(`Picture ${i} of the two passes of the offer's lay is not turned as one`);
      if (p.frame === q.frame) {
        if (p.x !== q.x || p.y !== q.y) throw new Error(`Picture ${i} of the two passes of the offer's lay is not at one place`);
        return p;
      }
      const m = rows.pairs.get(`${p.frame}|${q.frame}`);
      const was = SIDES[p.frame.slice(PART.length + 1)];
      const other = SIDES[q.frame.slice(PART.length + 1)];
      const kind = DECALS.find((k) => k.name === m?.row);
      if (m === undefined || was === undefined || other === undefined || kind === undefined || !TUFT.test(p.frame)) throw new Error(`Picture ${i} of the offer's lay changes its frame (${p.frame}, ${q.frame}) and is no new picture`);
      // ITS PLACE: the lay keeps a tuft inside its cell by its own sides (layout.ts, spotOf: its middle lies anywhere
      // in the cell that leaves its box in the cell), so a new picture lies elsewhere in the cell than the frame that
      // stands in for it. The cell and the share of the way across it are read from the first pass and held against
      // the second, whose frame has other sides; then the new picture's own sides give its place.
      const c = kind.cellL;
      const scale = Math.abs(p.sx) / was.wL;
      const cos = Math.abs(Math.cos(p.rot));
      const sin = Math.abs(Math.sin(p.rot));
      const at = (v1: number, v2: number, along: boolean): number => {
        const span = (s: { readonly wL: number; readonly hL: number }): number => (along ? s.wL * cos + s.hL * sin : s.wL * sin + s.hL * cos) * scale;
        const cell = Math.floor(v1 / c) * c;
        const share = (v1 - cell - span(was) / 2) / (c - span(was));
        if (Math.abs(cell + span(other) / 2 + (c - span(other)) * share - v2) > 1e-9) throw new Error(`Picture ${i}: the page reads the place of a tuft in its cell otherwise than the layout sums it`);
        if (span(m) >= c) throw new Error(`The new picture ${m.name} is larger than its row's cell`);
        return cell + span(m) / 2 + (c - span(m)) * share;
      };
      return { ...p, frame: `${PART}/${m.name}`, x: at(p.x, q.x, true), y: at(p.y, q.y, false), sx: (p.sx / was.wL) * m.wL, sy: (p.sy / was.hL) * m.hL };
    });
  }
  if (today.length !== held.length) throw new Error(`The page's lay of the game's row has ${today.length} pictures, the game's painter drew ${held.length}`);
  today.forEach((p, i) => {
    const [frame, x, y, sx, sy, rot, , alpha] = held[i]!;
    if (p.frame !== frame || p.x !== x || p.y !== y || p.sx !== sx || p.sy !== sy || p.rot !== rot || p.alpha !== alpha) throw new Error(`Picture ${i} of the page's lay of the game's row (${p.frame}) is not the game's painter's (${frame})`);
  });
  const rest = (parts: readonly FloorPart[]): string => JSON.stringify(parts.filter((p) => !TUFT.test(p.frame)));
  if (rest(today) !== rest(offer)) throw new Error('The offer moves a picture that is no tuft');
  const [, , , , , , tint, , ...more] = held[0]!;
  for (const p of offer) sink.picture(p.frame, p.x, p.y, p.sx, p.sy, p.rot, tint, p.alpha, ...more);
  for (const call of shadows) sink.picture(...call);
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
          if (/\/paving_[a-z]_j\d+_\d+$/.test(args[0])) return; // a joint of two pieces goes with them, uncounted (pieces.py, joints_of; row O2869)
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

/**
 * THE PILLARS' SHADOW AT ANOTHER WIDTH, OR NOT LAID, FOR A SHEET (the floors' builder's row of Dec 7, 2026,
 * 10:07 AM MT; the lead's rulings of 10:39 and 11:18 AM MT). The pillars' shadows are laid by the GROUND's painter
 * (src/world/floors/index.ts, paintGround; solids.ts, pillarShadows), flat with the ground and under every mark
 * and every body. The game's own ground painter is run with a sink that hands every call on as it is but the
 * contact shadow's (things.ts, shadowOf: the frame SHADOW_FRAME, which nothing else of the ground wears): that
 * one is laid at the same place, turn, tint and strength with both its sides times `wide` over the game's own
 * share (look.ts, PILLAR_SHADOW.wide), so the shadow's shape and softness are the game's and only its width
 * moves; at a width of 0 nothing is laid for it. Where the soft shadow's frame is in no pack the game lays discs
 * and this hands them on unchanged (the page then throws: the sheet is of the packed game). For one drawing
 * (laidBy); the run's state is read and not changed. SHADOWS says what the last drawing laid, each with the id
 * of the pillar the plan pins there.
 */
interface Shadow { readonly id: number; readonly x: number; readonly y: number; readonly wL: number; readonly hL: number; readonly alpha: number }
let SHADOWS: Shadow[] = [];
function groundShadow(wide: number): WorldPainter {
  const k = wide / PILLAR_SHADOW.wide;
  return (item, sink) => {
    let seen = false;
    const feet = pillarsOf(need().state);
    const picture: WorldSink['picture'] = (frame, x, y, sx, sy, rot, tint, alpha, ...more) => {
      if (frame !== SHADOW_FRAME) { sink.picture(frame, x, y, sx, sy, rot, tint, alpha, ...more); return; }
      seen = true;
      SHADOWS.push({ id: feet.find((f) => f.x === x && f.y === y)?.id ?? -1, x, y, wL: sx * k, hL: sy * k, alpha });
      if (k === 0) return;                                        // no shadow at all: nothing is laid for it
      sink.picture(frame, x, y, sx * k, sy * k, rot, tint, alpha, ...more);
    };
    const through = new Proxy(sink, {
      get(target, prop) {
        if (prop === 'picture') return picture;
        const v: unknown = Reflect.get(target, prop);
        return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(target) : v;
      },
    });
    paintGround(item, through);
    if (!seen) throw new Error('The ground\'s painter laid no soft shadow: the shadow\'s frame is in no pack held, or the ground carries no Courtyard');
  };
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
   * Ride on toward the middle of the pillars named for `steps` steps of the rules more, the scene ticked with
   * every step's events, as the app ticks it (courtyard-ride.ts, rideOn): for stills step by step while the
   * view moves.
   */
  rideOn(ids: number[], steps: number): Ridden {
    return rideOn(need(), ids, steps, (state, events) => scene.tick(state, events));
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
   * `more`: pictures more for the rows of tufts, from an offer's folder (MoreTuft above); none, the offer's row alone.
   */
  pngTufts(alpha: number, part: string, id: number, more: readonly MoreTuft[] = []): { url: string; today: Tuft[]; offer: Tuft[]; others: number; rows: unknown } {
    if (lookFor('ground', '', '') !== paintGround) throw new Error('The ground has not the floors\' painter: call courtyardDev.world first');
    MORE = more;
    const url = laidBy(groundTufts, () => (part === 'whole' ? courtyardDev.png(alpha) : courtyardDev.pngOf(alpha, part, id)));
    const row = (kinds: typeof DECALS): unknown => kinds.filter((k) => k.name === 'stones' || k.name === 'flowers').map((k) => ({ name: k.name, frames: k.frames, cellL: k.cellL, share: k.share, turns: k.turns, sizes: k.sizes ?? null, lean: k.lean ?? null }));
    return { url, today: TUFTS.today, offer: TUFTS.offer, others: TUFTS.others, rows: { today: row(DECALS), offer: row(MORE.length > 0 ? rowsWithMore().offer : TUFTS_OFFER) } };
  },
  /**
   * The same picture with THE PILLARS' SHADOW AS WIDE AS `wide` (groundShadow above): `part` as pngBefore's. Through the
   * door only. It gives the picture, the width the game lays today and each shadow the drawing laid (in L).
   */
  pngShadow(alpha: number, part: string, id: number, wide: number): { url: string; today: number; wide: number; laid: Shadow[] } {
    if (lookFor('ground', '', '') !== paintGround) throw new Error('The ground has not the floors\' painter: call courtyardDev.world first');
    SHADOWS = [];
    const url = laidBy(groundShadow(wide), () => part === 'whole' ? courtyardDev.png(alpha) : courtyardDev.pngOf(alpha, part, id));
    return { url, today: PILLAR_SHADOW.wide, wide, laid: SHADOWS };
  },
  /** The width of the pillar's shadow as the game lays it (look.ts, PILLAR_SHADOW.wide). */
  shadowWide(): number {
    return PILLAR_SHADOW.wide;
  },
  /** The width of every other solid's shadow (look.ts, SOLID_SHADOW.wide): the pillar's own until the ruling of Dec 7, 2026. For `--shadow solids`. */
  solidsShadow(): number {
    return SOLID_SHADOW.wide;
  },
  /**
   * Ride from where the knight stands toward the pillar `id` until he stands `besideL` from its middle (the
   * rider's way: rideToward with the share of the way that leaves that much), for the still of the knight's
   * shadow and the pillar's together.
   */
  rideBeside(id: number, besideL: number, seconds: number): Ridden {
    const p = pillarsOf(need().state).find((q) => q.id === id);
    if (!p) throw new Error(`the Courtyard has no pillar ${id}`);
    const from = need().state.rider.pos;
    const far = Math.hypot(p.x - from.x, p.y - from.y);
    if (far <= besideL) throw new Error(`the knight stands ${far} L from pillar ${id} already`);
    return rideToward(need(), [id], 1 - besideL / far, seconds, (state, events) => scene.tick(state, events));
  },
  /**
   * THE RIDE TO A DANGER MARK ACROSS THE PILLAR'S SHADOW (courtyard-ride.ts, rideToMark): the wide ring `first`
   * until an enemy's hazard in its tell is in the field, then the ring `ring` close by the pillar until such a
   * mark lies on the shadow and beside it. The shadow's half width is the game's: the pillar's painted body
   * (solids.json) times look.ts PILLAR_SHADOW.wide, halved.
   */
  rideToMark(id: number, first: Ring, ring: Ring, seconds: number, share: number): { first: Ridden; round: Ridden; mark: MarkAcross | null; halfL: number } {
    const row = SOLIDS.find((r) => r.class === PILLAR);
    if (!row) throw new Error('no picture of the pillar is made');
    const halfL = row.bodyL * PILLAR_SHADOW.wide / 2;
    return { ...rideToMark(need(), id, first, ring, seconds, halfL, share, (state, events) => scene.tick(state, events)), halfL };
  },
  /**
   * THE MARK ON THE SHADOW, IN FOUR DRAWINGS OF ONE STATE (for the measure of assets-src/floor-la1/proof_pillar_cut.py,
   * read from the drawn pictures): the whole as the game draws it; the same with no hazard listed (noMarks: no
   * danger mark); and both once more with the pillars' shadow not laid (groundShadow, 0). Through the door only.
   * `laid` says each shadow the game's own drawing laid (in L).
   */
  pngMark(alpha: number): { whole: string; bare: string; wholeNoShadow: string; bareNoShadow: string; laid: Shadow[]; today: number } {
    if (lookFor('ground', '', '') !== paintGround) throw new Error('The ground has not the floors\' painter: call courtyardDev.world first');
    const state = need().state;
    const draw = (s: typeof state): string => { scene.setDiagnostic('none'); scene.draw(s, alpha); stage.renderer.render(top); finish(stage); return canvas.toDataURL('image/png'); };
    SHADOWS = [];
    const [whole, laid] = laidBy(groundShadow(PILLAR_SHADOW.wide), () => [draw(state), SHADOWS] as const);
    const bare = laidBy(groundShadow(PILLAR_SHADOW.wide), () => draw(noMarks(state)));
    const wholeNoShadow = laidBy(groundShadow(0), () => draw(state));
    const bareNoShadow = laidBy(groundShadow(0), () => draw(noMarks(state)));
    return { whole, bare, wholeNoShadow, bareNoShadow, laid: [...laid], today: PILLAR_SHADOW.wide };
  },
  /** The half sides of a pillar's shadow as the game lays it, in L (solids.json's body of the pillar's first row; look.ts, PILLAR_SHADOW; things.json, the plan's oval). */
  shadowHalf(): { rx: number; ry: number } {
    const row = SOLIDS.find((r) => r.class === PILLAR);
    if (!row) throw new Error('no picture of the pillar is made');
    const rx = row.bodyL * PILLAR_SHADOW.wide / 2;
    return { rx, ry: rx * things.shadow.hL / things.shadow.wL };
  },
  /** Who stands on the shadow of pillar `id` now (courtyard-ride.ts, onShadow). */
  onShadow(id: number, inner: number): OnShadow {
    const h = courtyardDev.shadowHalf();
    return onShadow(need().state, id, h.rx, h.ry, inner);
  },
  /** THE RIDE TO A FOE ON THE PILLAR'S SHADOW (courtyard-ride.ts, rideToFoeOnShadow): the ring until a foe's feet stand on it and the knight's do not. */
  rideToFoeOnShadow(id: number, ring: Ring, seconds: number, inner: number): { round: Ridden; on: OnShadow } {
    const h = courtyardDev.shadowHalf();
    return rideToFoeOnShadow(need(), id, ring, seconds, h.rx, h.ry, inner, (state, events) => scene.tick(state, events));
  },
  /** THE RIDE OF THE KNIGHT ONTO THE PILLAR'S SHADOW (courtyard-ride.ts, rideOntoShadow). */
  rideOntoShadow(id: number, side: number, offL: number, nearL: number, seconds: number, inner: number): { round: Ridden; on: OnShadow } {
    const h = courtyardDev.shadowHalf();
    return rideOntoShadow(need(), id, side, offL, nearL, seconds, h.rx, h.ry, inner, (state, events) => scene.tick(state, events));
  },
  /** The side of the base tile in L as the game lays it, and as pngDense lays it. */
  tileL(): { today: number; dense: number } {
    return { today: TILE_L, dense: PAINTED_L * settingNumber('field_zoom_start') };
  },
};
declare global { interface Window { courtyardDev: typeof courtyardDev } }
window.courtyardDev = courtyardDev;
