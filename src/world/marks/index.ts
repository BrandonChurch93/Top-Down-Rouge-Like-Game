// The marks on the ground (Q6; work/SAMPLE-MAP.md 3.2, P7): the painters of the scene's rows `hazard`,
// `warning`, `arena` and `ring` (its looks `going` and `coming`), registered through the seam of src/world/index.ts so that the scene's
// stand-ins of those rows are no longer laid; and of the row `status` the 31 looks of a body's row of status
// marks (status-item.ts, STATUS_ROWS below). All of it is code: nothing of this part ships as a file.
//
//   import { installField, installMarks } from './marks/index';
//   installMarks();          // in `install()` of src/world/index.ts; safe to call twice
//   void ready.then(() => installField());   // once the shared pack stands: the field's numbers (field.ts)
import type { WorldKind, WorldPainter } from '../../contracts/world';
import { ANY, register as world } from '../index';
import { burrow } from '../burrow';
import { paintBurrowWake } from '../burrow-wake';
import { paintSandErupt, SAND_ERUPT } from '../sand-erupt';
import { COURTIER_ARCHES_LOOK, courtierArches } from '../courtier-arches';
import { PIN_SHADOW_LOOK, pinShadow } from '../pin-shadow';
import { SUN_SHADE, sunShade } from '../floors/sun-mirror';
import { rocDowndraft } from '../roc-downdraft';
import { FACING, FACING_KIND, facing } from './facing';
import { fieldPictures, health, number } from './field';
import { forkTrail } from './fork-trail';
import { graftSeam } from './graft-seam';
import { COMING_LOOK, GOING_LOOK, arena, coming, going, hazard, warning } from './paint';
import { STATUS_ITEM_LOOKS, statusItem } from './status-item';

export { paintDanger, cardOf, strikesNow, unknownLooks, widths, WARNING_CASES, ENTRY_LOOK, SOLID_LOOK, NEUTRAL_LOOK, NEUTRAL_WORDS, GOING_LOOK, COMING_LOOK } from './paint';
export { fill, stroke, arcLine, wedgeBuild, type Card, type Lay } from './shapes';
export { paintNumbers, dangerPalette } from './numbers';
import { FORK_TRAIL, GRAFT_SEAM, NEUTRAL } from './numbers';
export { fieldPictures, health, healthHalfWideL, healthTopL, number, paintHealth } from './field';

type Register = (kind: WorldKind, look: string, form: string, painter: WorldPainter) => void;

// A THROW IN A PAINTER MUST NEVER STOP THE PICTURE (the lead's order, Dec 3, 2026, 9:51 AM MT). A look the
// marks do not know has its own case (paint.ts, cardFor: the plain circle, said once). What is caught here
// is every other throw inside a painter of this part, whatever its cause: it is said once by console.warn,
// kept in `painterFaults`, and the plainest mark is laid in its place where the thing is one the player must
// see (a danger, a warning, a boss's ring): one line round the item's place at its size, in the neutral
// cue's dark, which no table need be read for. A painter cannot give a row back to the scene's stand-in
// (the seam has no way to), so that line is what stands in. What was laid before the throw stays.
const PLAIN_KINDS: readonly WorldKind[] = ['hazard', 'warning', 'arena'];
const guards = new Map<WorldPainter, WorldPainter>();
const faults: string[] = [];

/** The throws caught in this part's painters, each once, in the order they were first met: `<kind>: <message>`. */
export function painterFaults(): readonly string[] {
  return faults;
}

/**
 * The painter of a row that never throws (above); the same one for the same painter every time it is asked.
 * `plain` false: nothing is laid in the place of a thing that threw (a mark that is no danger: the facing blade).
 */
export function guarded(kind: WorldKind, painter: WorldPainter, plain: boolean = PLAIN_KINDS.includes(kind)): WorldPainter {
  let safe = guards.get(painter);
  if (safe) return safe;
  safe = (it, sink) => {
    try {
      painter(it, sink);
    } catch (e) {
      try {
        const said = `${kind}: ${e instanceof Error ? e.message : String(e)}`;
        if (!faults.includes(said)) {
          faults.push(said);
          console.warn(`The marks' painter of the row ${kind} threw and the picture goes on: ${said}`);
        }
        // The pale line of a danger mark (addendum 029) has no plainest form: the mark itself stands under
        // the bodies, and nothing but its pale edge is ever laid above them. Nor have its edges above the
        // weapons (WorldItem.edges): a plain rim there could lie over the rider.
        if (plain && it.size > 0 && !it.line && !it.edges) sink.add('edge', it.x, it.y, it.size, it.size, 0, NEUTRAL.outer, 1);
      } catch {
        // Nothing more can be laid or said of this item: the picture goes on without it.
      }
    }
  };
  guards.set(painter, safe);
  return safe;
}

/**
 * The rows this part paints: its kind, its look (`ANY` for every look) and its painter (guarded: it never
 * throws), each for every form.
 * Of the row `ring` only the gold cues of an elite going off (the look `going`, kit/REQUESTS.md R36, this
 * part's request) and coming back (the look `coming`, R67; the lead's mail of Dec 3, 2026, 9:54 AM MT) are
 * this part's: the rings of heal, revive, level, gem, pickup and chest are the effects' (Q7; agreed by mail,
 * Dec 3, 2026, 3:06 AM MT), so that neither part names every look of the row. The ring of a hit on the rider
 * was this part's until MARKS 13: the scene lists no ring at the knight's hit (its kinds.ts, RING_LOOKS, as
 * of SCENE 29; addendum 012 rule 7), so the row and its painter are gone (the lead's order, 11:02 AM MT).
 */
export const MARK_ROWS: readonly (readonly [WorldKind, string, WorldPainter])[] = [
  ['hazard', ANY, guarded('hazard', hazard)],
  ['warning', ANY, guarded('warning', warning)],
  ['arena', ANY, guarded('arena', arena)],
  ['ring', GOING_LOOK, guarded('ring', going)],
  ['ring', COMING_LOOK, guarded('ring', coming)],
  // The facing blade (facing.ts): the scene's item of the kind `warning` with a look of its own. It is no
  // danger: where it throws nothing stands in its place. After the kind's own row, so that the kind's first row stays the kind's own.
  [FACING_KIND, FACING.look, guarded(FACING_KIND, facing, false)],
  // THE SAND-KHAN'S ENTRY TRAILS (fork-trail.ts; MARKS 209, the lead's order mp165b of Dec 10, 2026): the
  // scene's item of the kind `warning` whose look is the word of a fight's neutral ground (src/scenes/level/
  // model.ts, fightGrounds: a ground is listed only where its look has a line of its own here; the look of
  // every warning does not count). It is no danger: where it throws nothing stands in its place.
  ['warning', FORK_TRAIL.look, guarded('warning', forkTrail, false)],
  ['warning', PIN_SHADOW_LOOK, guarded('warning', pinShadow, false)],
  ['warning', SUN_SHADE, guarded('warning', sunShade, false)],
  ['warning', COURTIER_ARCHES_LOOK, guarded('warning', courtierArches, false)],
  ['warning', 'burrow', guarded('warning', burrow, false)],
  ['warning', 'burrowWake', guarded('warning', paintBurrowWake, false)],
  ['warning', SAND_ERUPT, guarded('warning', paintSandErupt, false)],
  ['warning', 'roc-downdraft', guarded('warning', rocDowndraft, false)],
  // THE SEAM OF CROSSED GRAFT (graft-seam.ts; the keeper's row O1835): the second of a fight's neutral grounds,
  // the look the role's word of it (src/sim/boss/breaker-la2.ts, SEAM_KIND). With this line the scene lists the
  // seam (model.ts, fightGrounds). It is no danger: where it throws nothing stands in its place.
  ['warning', GRAFT_SEAM.look, guarded('warning', graftSeam, false)],
  // THE ROWS OF THE STATUS MARKS OVER A FOE (status-item.ts; MARKS 165, the lead's order of Dec 8, 2026, 8:57
  // AM MT): the kind `status`, each of the 31 looks of a body's row (its words of bleed, burn, chill, rot,
  // shock with one space between), ONE guarded painter, each for every form. The scene lists the item only
  // where the register answers its look, so every look is a row; the kind's other looks (slowed, stunned,
  // gold, frozen, rallied) are other painters'. It is no danger: where it throws nothing stands in its place.
  // Rows of THIS list, so that who installs the marks and takes them off again by this list (the scene's
  // tests, the dev pages) takes these too.
  ...STATUS_ITEM_LOOKS.map((look) => ['status', look, guarded('status', statusItem, false)] as const),
];

/**
 * The rows of the status marks over a foe, of MARK_ROWS (status-item.ts; MARKS 165): the 31 looks of a body's
 * row, one guarded painter.
 */
export const STATUS_ROWS: readonly (readonly [WorldKind, string, WorldPainter])[] = /* @__PURE__ */ (() => MARK_ROWS.filter(([kind, look]) => kind === 'status' && STATUS_ITEM_LOOKS.includes(look)))();

/** Registers the painters of the marks; gives how many rows it registered. */
export function installMarks(register: Register = world): number {
  for (const [kind, look, painter] of MARK_ROWS) register(kind, look, ANY, painter);
  return MARK_ROWS.length;
}

/**
 * Registers the painters of the rows `number` and `health` (field.ts), each for every look and every form,
 * where the pack held has the field's pictures (the frames `ui-kit/digit_0` to `digit_9` and the health
 * mark's three of the pack `common`), and gives whether it did. To be called once the shared pack stands.
 * Where the pictures are not there nothing is registered and the scene's stand-in digits and bar show: a
 * painter cannot give a thing back to its stand-in, so a pack of before the part `ui-kit` must never meet
 * these rows registered.
 */
export function installField(register: Register = world): boolean {
  if (!fieldPictures()) return false;
  register('number', ANY, ANY, guarded('number', number));
  register('health', ANY, ANY, guarded('health', health));
  return true;
}
