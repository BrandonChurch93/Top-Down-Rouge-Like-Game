// NOTHING IS DRAWN AT THE KNIGHT IN A STARTER'S WIND-UP (the mapper's row O2161). The lead's ruling of Dec 8,
// 2026, 10:23 PM MT, as the row keeps it: "The plan gives each of the six a wind-up time and names no picture
// for it; that nothing is drawn at the knight in that time (STATED by the scene builder by reading, not run)
// is as the plan has it." The six, as he names them there from game-plan/BALANCE-weapons.md: l.127 the
// longbow, l.129 the hatchets, l.132 the glaive, l.135 the bell, l.136 the runestones, l.140 the curse. The
// bell's wind-up has words of the plan, and they are a sound (game-plan/SOUND.md l.308): no picture.
//
// This file RIDES what was read: each of the six by its REAL rules on the weapons' own bed
// (tests/sim/weapons/helper.ts), a lone still foe ahead of the knight, from the beat `fire` (the start of an
// attack, src/sim/weapons/frame.ts, cycle) to the tick the rules lay the weapon's first shape. On every tick
// between, and between two ticks, the scene lists what it listed before the beat: the same things in the same
// order, and no shape. On the tick of the first shape the scene lists that shape (the control: the bed does
// draw the weapon, so a list that stayed the same was not an empty bed's).
//
// A HOLDING TEST: it was written green on the tree it was made over; no line of src/ moved for it. A picture
// laid at the knight in a starter's wind-up, by the scene or through a new word of the rules, turns it red:
// that is a thing the plan must name first (the ruling above).
// No number of the game is typed: the wind-up's length is the rules' own, read here as the ticks they take.
import { describe, expect, it } from 'vitest';
import type { SimEvent, WeaponBeat } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';
import { bound, checkRows, forward, still, weaponFixture } from '../../sim/weapons/helper';
import type { WeaponFixture } from '../../sim/weapons/helper';

/** The weapon's real rules ride its files: the machine's time for it (the lead's rule 1 of T37). No number of the game. */
const REAL_MS = 240_000;
/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
const R = riderRadius();
/** How far ahead of the knight the lone foe stands, in his own radius: a length of the bed, no number of the game. */
const AHEAD = 4;
/** The beat every weapon sends at the start of an attack (src/sim/weapons/frame.ts, cycle; contract 3, W3). */
const FIRE: WeaponBeat = 'fire';

/**
 * The six starters that have a wind-up and lay no tell, by the weapon's name, which is the look of its shapes
 * (src/sim/weapons/<name>.ts), each with the plan's line the ruling reads.
 */
const SIX: readonly { weapon: string; what: string }[] = [
  { weapon: 'longbow', what: 'the Longbow (BALANCE-weapons.md l.127)' },
  { weapon: 'cinder_hatchets', what: 'the Cinder Hatchets (l.129)' },
  { weapon: 'rime_glaive', what: 'the Rime Glaive (l.132)' },
  { weapon: 'thunder_bell', what: 'the Thunder Bell (l.135)' },
  { weapon: 'rune_stones', what: 'the Rune Stones (l.136)' },
  { weapon: 'blight_curse', what: 'the Blight Curse (l.140)' },
];

/** What a list holds and in what order: each thing by its kind, its id and its look. */
const told = (list: readonly DrawItem[]): string[] => list.map((it) => `${it.kind} ${it.id} ${it.look}`);
const shapesOf = (list: readonly DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'shape');

/** The weapons' bed with that starter alone, at its first row of the check, and a lone still foe ahead of the knight. */
function bed(weapon: string): WeaponFixture {
  const row = checkRows(weapon)[0]!;
  const fx = weaponFixture(weapon, row.rank, row.form);
  const foe = still(fx, forward(fx).x * R * AHEAD, forward(fx).y * R * AHEAD);
  // The weapons' still body has a name of that bed alone: the scene is given a body of the bestiary to list
  // (rune-stones.test.ts, (D)).
  foe.body = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.enemies.find((e) => e.form === 'regular')!.body;
  return fx;
}

describe('a starter that has a wind-up and lays no tell: nothing is drawn at the knight from the beat `fire` to its first shape (row O2161; the lead\'s ruling of Dec 8, 2026, 10:23 PM MT)', () => {
  for (const { weapon, what } of SIX) {
    it(`${what}: from the beat to the first shape the scene lists what it listed before the beat and no shape; on the tick of the first shape it lists that shape`, () => {
      // Before the beat: the same bed, on which no weapon has fired yet, read by a model of its own.
      const unfired = bed(weapon);
      const untold = new SceneModel();
      untold.tick(unfired.state, []);
      const before = told(copy(untold.list(unfired.state, 0)));
      expect(before.length, `${weapon}: the bed is not empty`).toBeGreaterThan(0);
      expect(before.some((line) => line.startsWith('shape ')), `${weapon}: no shape before the beat`).toBe(false);

      const fx = bed(weapon);
      const model = new SceneModel();
      const turn = bound(fx);
      const mine = (): boolean => fx.state.shapes.some((sh) => sh.weapon === weapon);
      let firedAt = -1;
      let shapeAt = -1;
      let windUp = 0;
      while (shapeAt < 0 && turn()) {
        fx.ctx.takeEvents();
        weapons.fire(fx.state, fx.ctx);
        const fired: SimEvent[] = fx.ctx.takeEvents();
        model.tick(fx.state, fired);
        const tick = fx.state.clock.tick;
        if (firedAt < 0 && fired.some((e) => e.type === 'weaponFired' && e.weapon === weapon && e.beat === FIRE)) firedAt = tick;
        if (mine()) {
          shapeAt = tick;
          // THE CONTROL: the first shape of the rules is listed on its tick.
          const list = copy(model.list(fx.state, 0));
          expect(shapesOf(list).some((it) => it.look === weapon), `${weapon}, tick ${tick}: the first shape is listed`).toBe(true);
        } else if (firedAt >= 0) {
          // THE WIND-UP: the beat is sent, no shape of the rules yet.
          windUp += 1;
          for (const alpha of ALPHAS) {
            const list = copy(model.list(fx.state, alpha));
            const at = `${weapon}, tick ${tick} (the beat at ${firedAt}), alpha ${alpha}`;
            expect(shapesOf(list), `${at}: no shape`).toEqual([]);
            expect(told(list), `${at}: what was listed before the beat, in its order`).toEqual(before);
          }
        }
        fx.state.clock.tick += 1;
      }
      // The test holds what it says: the beat came, the wind-up took ticks, and the shape came after it.
      expect(firedAt, `${weapon}: the beat \`fire\``).toBeGreaterThanOrEqual(0);
      expect(windUp, `${weapon}: ticks of a wind-up`).toBeGreaterThan(0);
      expect(shapeAt, `${weapon}: the first shape comes after the beat`).toBeGreaterThan(firedAt);
    }, REAL_MS);
  }
});
