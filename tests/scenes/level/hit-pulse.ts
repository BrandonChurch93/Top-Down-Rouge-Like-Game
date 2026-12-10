// What the two tests of the pulse's colour share (hit-flash-colour.test.ts, as the data stands;
// hit-flash-colour-read.test.ts, over another colour laid in the data's place): the stand-ins' rows laid for a
// foe that a blow lands on and for the knight at a hit, on a bed at a view of 1 BY NAME (ZOOM_NONE: these
// tests are not about the view).
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, FLASHING, isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { DRAW_TABLE } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';
import type { Part } from './run';

/** A test's own limit: a demo state and its lists, nothing rides the loop. */
export const TEST_MS = 60_000;

/** A colour as the plan writes one ("#" and six figures), as the number a painter lays. */
export function colourOf(word: string): number {
  const m = /^#([0-9a-fA-F]{6})$/.exec(word);
  if (!m) throw new Error(`No colour as the plan writes one: "${word}"`);
  return parseInt(m[1]!, 16);
}

function listAt(state: State, events: SimEvent[]): DrawItem[] {
  const model = new SceneModel();
  model.setFlashing(FLASHING.on);
  state.clock.tick++;
  for (const e of events) e.tick = state.clock.tick;
  model.tick(state, events);
  return copy(model.list(state, 0));
}

/** The item of a living body in the picture of the tick a blow of the starter landed on it. */
export function hitBody(): DrawItem {
  const { state } = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const body = state.enemies.find((e) => !e.gone && e.hp > 0)!;
  const it = listAt(state, [{ type: 'enemyHit', tick: 0, id: body.id, weapon: state.meta.start.loadout.starter, amount: 1, crit: false, pos: { ...body.pos } }])
    .find((i) => i.kind === 'enemy' && i.id === body.id)!;
  if ((it.flags & FLAG.flash) === 0) throw new Error('The blow began no flash on the body');
  return it;
}

/** The knight's item in the picture of the tick a hit landed on him. */
export function hitKnight(): DrawItem {
  const { state } = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const it = listAt(state, [{ type: 'riderHit', tick: 0, class: 'Hit', raw: state.rider.maxHp, taken: state.rider.hp, attack: 'a test', from: -1 }]).find(isKnight)!;
  if ((it.flags & FLAG.flash) === 0) throw new Error('The hit began no flash on the knight');
  return it;
}

/** The parts a row of the stand-ins lays for an item, under a word of the player's `flashing` (none: as the sink has none). */
export function laid(it: DrawItem, word?: string): Part[] {
  const rec = recorder();
  DRAW_TABLE[it.kind].parts({ ...it }, word === undefined ? rec.sink : { ...rec.sink, flashing: word });
  return rec.parts;
}

/** The same item as if no hit had landed. */
export const unhit = (it: DrawItem): DrawItem => ({ ...it, flags: it.flags & ~FLAG.flash });

/** The second item of a winding body (kinds.ts, windPart): its striking part alone, wound up whole along +x. */
export const windPartOf = (it: DrawItem): DrawItem => ({ ...it, windPart: true, wind: 1, windX: 1, windY: 0 });

/** The colours of the parts a hit turned: those laid in another colour than the same part of the body unhit. */
export function turned(hit: Part[], plain: Part[]): number[] {
  if (hit.length !== plain.length) throw new Error(`A hit laid ${hit.length} parts where the body unhit lays ${plain.length}`);
  return hit.filter((p, i) => p.colour !== plain[i]!.colour).map((p) => p.colour);
}
