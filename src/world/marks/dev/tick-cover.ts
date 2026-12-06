// A tick of a ride as the measure of the stored rides reads it (dev/rides-cover.mjs; named apart from it, so that no reader takes the one file for the other): the scene's own list
// of that tick (src/scenes/level/model.ts), each hurting mark as the marks' painter lays it and each body as
// its painter lays it, and how much of the mark lies under the bodies (dev/cover.ts). Under Node no picture
// is loaded, so the bodies' painters are named here the way the world's door names them once a pack stands
// (src/world/index.ts, `stand`: the pack's frames held, the painters named by code, the plain painter for a
// manifest's look that has none, no painter for a look the pack holds back), from the pack's json alone.
// It reads no clock and types no number of the game.
import type { WorldItem, WorldKind, WorldPainter } from '../../../contracts/world';
import type { SceneModel } from '../../../scenes/level/model';
import type { State } from '../../../sim/contract/index';
import { bodyLines } from '../../bodies/index';
import { lookFor, register } from '../../index';
import { frameInfo, heldBy, hold, lookPainter } from '../../sheets/pack';
import type { PackJson } from '../../sheets/pack';
import { installMarks } from '../index';
import { bothRecorder, coverOf } from './cover';
import type { Cover, Disc, Masks, Picture, View } from './cover';

/** Name the bodies' painters of these packs, with no picture. Answers how many lines were named. */
export function standBodies(packs: readonly PackJson[]): number {
  let named = 0;
  const lines: { pack: string; kind: WorldKind; look: string; form: string; painter: WorldPainter }[] = [];
  for (const json of packs) hold(json);
  for (const line of bodyLines()) lines.push({ pack: line.pack, kind: 'enemy', look: line.look, form: line.form, painter: line.painter(frameInfo) });
  for (const json of packs) {
    const mine = lines.filter((l) => l.pack === json.pack && !heldBy(json, l.kind, l.look, l.form));
    const byCode = new Set(mine.map((l) => `${l.kind} ${l.look} ${l.form}`));
    for (const look of json.looks) {
      if (look.kind !== 'enemy' || byCode.has(`${look.kind} ${look.look} ${look.form}`)) continue;
      mine.push({ pack: json.pack, kind: look.kind, look: look.look, form: look.form, painter: lookPainter(look, json.parts[look.part]) });
    }
    for (const l of mine) { register(l.kind, l.look, l.form, l.painter); named++; }
  }
  installMarks();
  return named;
}

/** One hurting mark of a tick: the scene's row, its phase, its places on the whole ground and in the view. */
export interface MarkCover {
  id: number; phase: string; look: string; mark: string; whole: number; seen: Cover;
  /** Whether the body the rules name as the mark's owner (Hazard.ownerId) is among the bodies listed. */
  owner: boolean;
  /** The same count with that body's own pictures left out: what the OTHER bodies cover. `seen` where it is not listed. */
  others: Cover;
  /** That body's own pictures as its painter laid them (none where it is not listed): where the maker is drawn. */
  own: Picture[];
}
/** What a tick holds: its marks, the bodies listed, and how many of them no painter answered for. */
export interface TickCover { marks: MarkCover[]; bodies: number; standIns: number }

/**
 * The marks that hurt and the bodies of the scene's picture of this tick (`alpha`: the share between two
 * ticks, 1 for a capture's still), and each mark's places under the bodies.
 */
export function tickCover(model: SceneModel, state: State, masks: Masks, step: number, pointL: number, alpha = 1): TickCover {
  const rows = model.list(state, alpha);
  const now = state.clock.tick + alpha;
  const cam = model.camera;
  const view: View = { x0: cam.x - cam.w / 2, y0: cam.y - cam.h / 2, x1: cam.x + cam.w / 2, y1: cam.y + cam.h / 2 };
  const bodies = bothRecorder(pointL, now);
  const discs: Disc[] = [];
  const marks: { id: number; phase: string; look: string; mark: string; parts: ReturnType<typeof bothRecorder>['parts'] }[] = [];
  let listed = 0;
  let standIns = 0;
  // Which pictures and which round stand-ins each listed body laid, by the body's id (a dead body keeps its own).
  const laid = new Map<number, { pictures: Set<Picture>; discs: Set<Disc> }>();
  for (const row of rows) {
    const item = row as unknown as WorldItem;
    if (row.kind === 'enemy') {
      listed++;
      const from = bodies.pictures.length;
      const painter = lookFor('enemy', item.look, item.form);
      const own = laid.get(item.id) ?? { pictures: new Set<Picture>(), discs: new Set<Disc>() };
      if (painter) painter(item, bodies.sink);
      else { standIns++; const d = { x: item.x, y: item.y, r: item.size }; discs.push(d); own.discs.add(d); }
      for (const p of bodies.pictures.slice(from)) own.pictures.add(p);
      laid.set(item.id, own);
    } else if (row.kind === 'hazard' && item.line !== true) {
      // A mark's second listing (addendum 029, the scene's R123: the same item with `line: true`, above the
      // bodies) is its pale line and no mark more: the measure counts the mark once, by its first listing.
      const painter = lookFor('hazard', item.look, item.form);
      if (!painter) throw new Error(`No painter of the marks answers for the hazard "${item.look}", ${item.form}`);
      const rec = bothRecorder(pointL, now);
      painter(item, rec.sink);
      marks.push({ id: item.id, phase: item.form, look: item.look, mark: item.mark ?? '', parts: rec.parts });
    }
  }
  const pictures: readonly Picture[] = bodies.pictures;
  const none: Masks = () => null;
  return {
    bodies: listed, standIns,
    marks: marks.map((m) => {
      const seen = coverOf(m.parts, pictures, discs, masks, step, view);
      const hazard = state.hazards.find((h) => h.id === m.id);
      const own = hazard && hazard.owner === 'enemies' ? laid.get(hazard.ownerId) : undefined;
      const others = own
        ? coverOf(m.parts, pictures.filter((p) => !own.pictures.has(p)), discs.filter((d) => !own.discs.has(d)), masks, step, view)
        : seen;
      return { id: m.id, phase: m.phase, look: m.look, mark: m.mark, whole: coverOf(m.parts, [], [], none, step).places, seen, owner: own !== undefined, others, own: own ? [...own.pictures] : [] };
    }),
  };
}
