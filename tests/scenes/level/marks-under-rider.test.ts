// A DANGER MARK IS NEVER LISTED OVER THE RIDER (game-plan/ENEMIES-lords.md l.31: "draw marks above weapon
// effects, never over the rider"; the lead's ruling of Dec 5, 2026, 1:12 AM MT: "the guard test in your ONE
// sha (on the stored rides every ground mark's item stands before the rider's in the list)"; the mapper's
// row O1378).
// No fault stands behind it: on the lords' two stills of the built page of main f66c178e (Castellan Vane's
// Pike Wall, the upright phone, ticks 65485 and 70203) the row's edge passes BEHIND the knight and his own
// whites inside the row carry no wash (MEASURED on the stills' pixels, work/reports/scene_builder.md). This
// holds the list to it from now on.
//
// WHAT IS HELD: in every picture's list, no item of a mark (the kinds `hazard` and `warning`: a hazard's
// tell and strike on the ground, its pale line, the level's own marks, a lord's laid marks) stands after the
// knight's own item, BUT ITS EDGES (below). Read:
//   - on the made state of the dev page, in every window of the plan, at several shares of a tick, as it
//     stands and with the knight moved onto each mark's own place in turn (he stands in it);
//   - on every stored ride of replays/, played again by the real rules, at every step.
// THE EDGES (the lead's rulings of Dec 6, 2026, 9:57 and 10:03 PM MT on the same plan line, and the flip of
// 11:22 PM MT; kinds.ts, DrawItem.edges, MARK_EDGES_LISTED): "the two edge lines of every danger mark (the
// dark outer and the pale inner) are drawn above every weapon effect, the cut's arc included; the fill stays
// on the floor". The weapons' shapes lie over the knight, so a mark's item with `edges` stands after him in
// the list, and it is the ONE listing of a mark that does. "Never over the rider" is kept for it by what is
// laid and not by the order: its painter lays the two lines less the knight's laid box, which the view's
// sink answers on every sink such an item is laid into (src/contracts/world.ts, WorldSink.riderBox;
// mark-edges-view.test.ts) and lays nothing of it where it cannot ask (src/world/marks/paint.ts, edgesOf).
// Held here of it: every mark's item after the knight says `edges`, and each such item has its first listing
// before him.
// WHAT IS LISTED AFTER HIM, each by an earlier ruling, and is no mark's fill, edge or pale line (so not
// held here): a missile in flight (kind `shot`: footprint.ts, isShot), the upper part of a standing solid he
// is behind (kind `solid`; BUILD-57 9(c)), a body that stands lower down than he, the weapons' shapes laid
// over, gold cues and numbers.
//
// No number of the game is typed: the rides, the windows and the made state are the data's and the dev
// page's; the shares of a tick are the test's own.
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FACING_MARK_LOOK, MARK_EDGES_LISTED, isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';
import { storedRide } from './stored-ride';

const REPLAYS = 'replays';
/** The kinds a danger mark is listed as. */
const MARK_KINDS: readonly ItemKind[] = ['hazard', 'warning'];
/** The shares of a tick the made state is asked at: the test's own. */
const SHARES = [0, 0.25, 0.5, 1] as const;
/** A stored ride of the real rules, read at every step, and a made state read mark by mark: the machine's time for each (the lead's rule of Dec 4, 2026, 1:22 AM MT). No numbers of the game. */
const RIDE_MS = 600_000;
const MADE_MS = 60_000;
/** The most faults one ride names before it only counts on: the test's own. */
const MOST_NAMED = 4;

/** A mark's listing that is held under the knight: every one but its edges (above). */
const isMark = (it: DrawItem): boolean => MARK_KINDS.includes(it.kind) && it.edges !== true;
const isEdges = (it: DrawItem): boolean => MARK_KINDS.includes(it.kind) && it.edges === true;
const say = (it: DrawItem): string => `${it.kind} ${it.id} ${it.look}${it.form ? ` (${it.form})` : ''} at ${it.x}, ${it.y}`;

/** The marks listed after the knight in one list, in words; the list must hold the knight. */
function over(list: readonly DrawItem[]): string[] {
  const knight = list.findIndex(isKnight);
  if (knight < 0) throw new Error('the list holds no knight');
  const out: string[] = [];
  for (let i = knight + 1; i < list.length; i++) if (isMark(list[i]!)) out.push(say(list[i]!));
  // A mark's edges stand after him, and only where the mark's first listing stands before him.
  for (let i = 0; i < list.length; i++) {
    const it = list[i]!;
    if (!isEdges(it)) continue;
    if (i < knight) out.push(`${say(it)}: its edges before the knight`);
    const first = list.findIndex((o) => o.kind === it.kind && o.id === it.id && o.edges !== true);
    if (first < 0 || first > knight) out.push(`${say(it)}: its edges with no first listing under the knight`);
  }
  return out;
}

describe('a danger mark is listed under the rider, never over him (ENEMIES-lords.md l.31; O1378)', () => {
  it('the made state: in every window and at every share of a tick no mark stands after the knight, as it stands and with him standing on each mark in turn', () => {
    let marksSeen = 0;
    let stoodOn = 0;
    for (const name of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(name));
      const model = new SceneModel();
      model.tick(dev.state, [...dev.events, ...dev.late]);
      const marks = copy(model.list(dev.state, SHARES[0])).filter(isMark);
      marksSeen += marks.length;
      for (const share of SHARES) expect(over(model.list(dev.state, share)), `${name}, share ${share}`).toEqual([]);
      // He rides onto each mark's own place: where he stands does not move a mark's place in the list.
      for (const mark of marks) {
        const moved = demoScene(aspectOf(name));
        moved.state.rider.pos.x = mark.x;
        moved.state.rider.pos.y = mark.y;
        moved.state.rider.prev.x = mark.x;
        moved.state.rider.prev.y = mark.y;
        const m = new SceneModel();
        m.tick(moved.state, [...moved.events, ...moved.late]);
        for (const share of SHARES) {
          const list = m.list(moved.state, share);
          expect(over(list), `${name}, share ${share}, the knight on ${say(mark)}`).toEqual([]);
          if (list.some(isMark)) stoodOn++;
        }
      }
    }
    // The test stands on marks: the made state lists some, and they stayed listed with him on them.
    expect(marksSeen).toBeGreaterThan(0);
    expect(stoodOn).toBeGreaterThan(0);
  }, MADE_MS);

  it('the red control: a mark moved behind the knight in a list is found and named', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const model = new SceneModel();
    model.tick(dev.state, [...dev.events, ...dev.late]);
    const list = copy(model.list(dev.state, SHARES[0]));
    const at = list.findIndex(isMark);
    expect(at).toBeGreaterThanOrEqual(0);
    const mark = list[at]!;
    const wrong = [...list.slice(0, at), ...list.slice(at + 1), mark];
    expect(over(list)).toEqual([]);
    // Named; and where the mark has edges, they are named with it for a first listing that is not under him.
    expect(over(wrong)[0]).toBe(say(mark));
    expect(over(wrong).filter((line) => line === say(mark))).toEqual([say(mark)]);
  }, MADE_MS);

  const rides = readdirSync(REPLAYS).filter((name) => name.endsWith('.json')).sort();
  it('there are stored rides to play', () => {
    expect(rides.length).toBeGreaterThan(0);
  }, MADE_MS);

  for (const name of rides) {
    it(`the stored ride ${name}: at every step no mark stands after the knight in the list`, () => {
      // The ride is made again at the view it was recorded at, read from the ride itself (stored-ride.ts): as the
      // data stands, and with another start laid over the data. The inputs of a step are those of its gate tick.
      const { file, sim, inputsAt } = storedRide(`${REPLAYS}/${name}`);
      const model = new SceneModel();
      const state = sim.state;
      const faults: string[] = [];
      let withMarks = 0;
      let edges = 0;
      const after: Partial<Record<ItemKind, number>> = {};
      for (let step = 0; step < file.steps; step++) {
        const report = sim.step(inputsAt(state.run.gateTick));
        model.tick(state, report.events);
        const list = model.list(state, 1);
        const knight = list.findIndex(isKnight);
        if (knight < 0) continue;
        let marks = false;
        for (let i = 0; i < list.length; i++) {
          const it = list[i]!;
          if (isEdges(it)) {
            // A mark's edges: over the weapons' shapes, so after him; never before him (above).
            edges++;
            if (i < knight && faults.length < MOST_NAMED) faults.push(`step ${step + 1}: ${say(it)}: its edges before the knight`);
          } else if (isMark(it)) {
            // The knight's own quiet mark (kit/addenda/036, rule 8) is listed at every step he is shown, where
            // its painter is laid: it is held under him like every mark, and is no mark the ride put on the field.
            if (it.look !== FACING_MARK_LOOK) marks = true;
            if (i > knight && faults.length < MOST_NAMED) faults.push(`step ${step + 1}: ${say(it)}`);
          } else if (i > knight) after[it.kind] = (after[it.kind] ?? 0) + 1;
        }
        if (marks) withMarks++;
      }
      // Said in the run's log: what this ride held the list to, and what it listed after him.
      console.info(`marks-under-rider: ${name}: ${file.steps} steps, ${withMarks} with a mark listed; listed after the knight, by kind: ${JSON.stringify(after)}; marks' edges after him: ${edges}`);
      // The ride put marks on the field: the test is not passed by an empty field.
      expect(withMarks).toBeGreaterThan(0);
      // As the switch of the edges stands: where it is on the ride listed some, where it is off none.
      expect(edges > 0, 'the ride listed marks\' edges after the knight').toBe(MARK_EDGES_LISTED);
      expect(faults, `a mark listed after the knight: ${faults.join('; ')}`).toEqual([]);
    }, RIDE_MS);
  }
});
