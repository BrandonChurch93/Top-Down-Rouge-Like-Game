// A STATUS MARK SAYS ITS BODY'S FORM (the lead's ruling of Dec 5, 2026, 7:43 AM MT, on the effects painter's
// ask: "the status item says the bodys form word (as the spark does since T47), so that the slowed mark of a
// big form can be laid at his heels"). Before this rev every item of the kind `status` said the form ''.
// The marks of the effects' painter say it: slowed, stunned, gold (kinds.ts, STATUS_MARKS) and the rally's
// pennant (STATUS_RALLIED); his lines stand for every form (src/world/effects/index.ts: registered `any`).
// THE ICE DOES NOT, and the test holds that too: the bodies' painter names its ice for the form '' alone
// (src/world/bodies/ice.ts, FROZEN_ITEM.form; bodies/index.ts), so an ice item that said a form would find no
// painter and fall back to the stand-in. A NEED of the bodies' part, said in the hand-in.
// PLAINLY: the state is the scene's demo state with the facts put on its bodies by hand; it is no ride.
// Nothing here is a number of the game.
import { afterEach, describe, expect, it } from 'vitest';
import type { Enemy } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { STATUS_FROZEN, STATUS_MARKS, STATUS_RALLIED } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { FROZEN_ITEM } from '../../../src/world/bodies/ice';
import { ANY, lookFor, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The look the ice stands in the place of (model.ts: "it stands in the place of the stun's mark"). */
const STUNNED: (typeof STATUS_MARKS)[number]['look'] = 'stunned';
/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;

let painted = false;
afterEach(() => {
  if (painted) unregister('status', STATUS_RALLIED, ANY);
  painted = false;
});

/** The demo state with every fact of a status put on each living body the list shows; the bodies, and their marks by id. */
function bed(window: string, frozen: boolean): { bodies: Enemy[]; marksOf(id: number): DrawItem[] } {
  const state = demoScene(aspectOf(window)).state;
  const model = new SceneModel();
  model.tick(state, []);
  const shown = new Set(model.list(state, 0).filter((it) => it.kind === 'enemy').map((it) => it.id));
  const bodies = state.enemies.filter((e) => !e.gone && e.hp > 0 && shown.has(e.id));
  const tick = state.clock.tick;
  for (const e of bodies) {
    // Slowed to half of what he is, held past this tick, a carrier of gold, rallied past this tick.
    e.slowMult = e.slowMult / 2;
    e.stunUntil = tick + bodies.length;
    e.carriesGold = true;
    e.rallyUntil = tick + bodies.length;
    if (frozen) e.shown = [STATUS_FROZEN];
  }
  model.tick(state, []);
  const list = copy(model.list(state, 0));
  return { bodies, marksOf: (id) => list.filter((it) => it.kind === 'status' && it.id === id) };
}

describe('a status mark says the form of the body it stands on (the lead\'s ruling of Dec 5, 2026, 7:43 AM MT)', () => {
  it('slowed, stunned, gold and the rally\'s pennant each say their body\'s form, on bodies of more than one form', () => {
    register('status', STATUS_RALLIED, ANY, () => {});
    painted = true;
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window, false);
      expect(new Set(b.bodies.map((e) => e.form)).size, `${window}: the demo shows bodies of more than one form`).toBeGreaterThan(1);
      const seen = new Set<string>();
      for (const e of b.bodies) {
        const marks = b.marksOf(e.id);
        // A body the demo shows frozen wears the ice in the stun's place (model.ts); every other mark is his.
        const iced = e.shown !== undefined && e.shown.includes(STATUS_FROZEN);
        const looks = [...STATUS_MARKS.map((m) => m.look).filter((look) => !iced || look !== STUNNED), ...(iced ? [STATUS_FROZEN] : []), STATUS_RALLIED];
        expect(marks.map((m) => m.look), `${window}, body ${e.id} (${e.form})`).toEqual(looks);
        for (const m of marks) {
          if (m.look === STATUS_FROZEN) continue;
          seen.add(m.look);
          expect(m.form, `${window}, body ${e.id}: the ${m.look} mark`).toBe(e.form);
          // The effects' painter's line stands for every form: the item with a form is answered as the one with none.
          if (m.look === STATUS_RALLIED) expect(lookFor('status', m.look, m.form), `${window}, body ${e.id}`).toBe(lookFor('status', m.look, ''));
        }
      }
      // Every one of the four marks was read in this window.
      expect([...seen].sort(), window).toEqual([...STATUS_MARKS.map((m) => m.look), STATUS_RALLIED].sort());
    }
  }, TEST_MS);

  it('the ice says the form its painter is named for, and no body\'s (a need of the bodies\' part until its line stands for every form)', () => {
    const b = bed(PHASE_1_WINDOWS[0], true);
    let ices = 0;
    for (const e of b.bodies) {
      for (const m of b.marksOf(e.id)) {
        if (m.look !== STATUS_FROZEN) continue;
        ices += 1;
        expect(m.form, `body ${e.id} (${e.form})`).toBe(FROZEN_ITEM.form);
      }
    }
    expect(ices).toBeGreaterThan(0);
  }, TEST_MS);
});
