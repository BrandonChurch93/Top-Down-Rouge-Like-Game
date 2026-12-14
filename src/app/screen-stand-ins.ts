// THE PAGE'S OWN LIST OF THE SCREENS' STAND-INS, made in one pure place from what the page holds
// (`AppGame.standIns().screens`, src/app/game.ts). A ROW STANDS WHERE WHAT IT NAMES IS DRAWN AND NOWHERE ELSE:
// the list said the browser's face, a kit of faces by code, a chest without its lines and a land of one part
// with no condition, long after each had come (the keeper of the look sample's finding of Dec 9, 2026,
// 2:19 PM MT). No word of a row that stood before is changed where the row still stands, and the order is the
// old one, so a reader of the ids reads on.
//
//   ui.face         while the words are set in the browser's own face: no face in the register, or the kit's
//                   face not loaded (yet, or failed: the file is then a `ui.kit.file` row too);
//   app.xp          while the enemies are the stub (as before);
//   world.pack      a pack of the painted world that did not load (as before, src/app/world.ts `failedPacks`);
//   app.land-parts  while the door of the lands names no count (`WorldDoor.coming` absent);
//   ui.kit.file     a file of the kit that did not load (as before);
//   ui.marks        the two marks drawn by code in their caps (as before, src/ui/compose.ts CODE_MARKS);
//   ui.kit          while the register holds no part: every part is then a face by code;
//   ui.layout       a stand-in the page draws from a carried layout and has no painting for (row O3873; the
//                   rows are made by src/app/layout-stand-ins.ts from the file the page drew last), after all
//                   the rows above, one a name of the file.
//
// GONE: ui.chest-lines (a chest's row brings the lines of its rank, src/ui/binders/chest.ts `bodyLines` of
// src/ui/card-lines.ts; tests/ui/binders/chest-lines.test.ts). NOT A ROW: the parts the register draws by code
// (its `by_code` rows) are the kit's ruled way ("by code (G22 way 5)" in the row's own word), not a stand-in;
// a part of the register that is not judged or not approved is a line of the keeper's list of parts, not a
// stand-in of the page: it is the kit's picture, drawn.
import type { SceneStandIn } from '../contracts/level-scene';

/** What the list is made from: each a fact the page reads, none worked out here. */
export interface ScreenFacts {
  /** The words are set in the kit's own face (it is in the register and has loaded). */
  faced: boolean;
  /** How many parts the kit's register holds. */
  parts: number;
  /** The door of the lands names its count of files (`WorldDoor.coming`). */
  counts: boolean;
  /** The enemies are the stub, so the experience is handed out by the clock (`Core.standInCards`). */
  standInCards: boolean;
  /** The packs of the painted world that did not load, each a row already (`failedPacks`). */
  packs: readonly SceneStandIn[];
  /** The addresses of the kit that did not load (`Kit.faults`). */
  kitFaults: readonly string[];
  /** The browser's own face the words fall back to (src/ui/paint.ts STAND_IN_FACE). */
  face: string;
  /** The marks drawn by code in their caps (src/ui/compose.ts CODE_MARKS). */
  marks: readonly string[];
  /** The stand-ins of the file the page drew last, each a row already (src/app/layout-stand-ins.ts); none where the page tells none. */
  laid?: readonly SceneStandIn[];
}

/** The stand-ins of the screens as they are drawn now, in the order the list always had. */
export function screenStandIns(facts: ScreenFacts): SceneStandIn[] {
  const rows: SceneStandIn[] = [];
  if (!facts.faced) rows.push({ id: 'ui.face', what: `Every word is set in the browser's own "${facts.face}" face.`, endsWhen: 'The face of the kit\'s register (fonts.display) is in the build and has loaded.' });
  if (facts.standInCards) rows.push({ id: 'app.xp', what: 'While the enemies are the stub no body falls and no experience comes: at each new minute of the wave clock the rider is given what is missing to the next run level through the real cards module (src/app/standins/modules.ts). The hand itself is the real one.', endsWhen: 'buildModules() of src/sim/index.ts gives the real enemies module.' });
  rows.push(...facts.packs);
  if (!facts.counts) rows.push({ id: 'app.land-parts', what: 'While a land is asked for after RIDE, the bar under RIDE counts the land as one part, come when its door answers: it stands, then jumps, where the land\'s own files would fill it evenly (src/app/world.ts `WorldBoot.landParts`).', endsWhen: 'The door of the lands names its count (`WorldDoor.coming`); no edit of the app then.' });
  rows.push(...facts.kitFaults.map((address) => ({ id: 'ui.kit.file', what: `A file of the kit did not load, and what it paints is drawn as its stand-in: ${address}`, endsWhen: 'The file loads from the built site.' })));
  rows.push({ id: 'ui.marks', what: `The two marks of a PlayStation controller's caps (${facts.marks.join(' and ')}) are in no face of the plan: each is drawn by code in its cap, a ring and a cross of squares (src/ui/compose.ts, CODE_MARKS).`, endsWhen: 'The kit\'s cut caps bear the marks.' });
  if (facts.parts === 0) rows.push({ id: 'ui.kit', what: 'Every part of the kit is a face drawn by code in a colour of the data; every picture is a plain plate; every icon but Pause is a ring.', endsWhen: 'The kit\'s cut pieces and the pictures are in the build.' });
  rows.push(...(facts.laid ?? []));
  return rows;
}
