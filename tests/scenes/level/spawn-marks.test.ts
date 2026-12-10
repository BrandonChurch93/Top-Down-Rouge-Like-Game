// THE LORDS' SPAWN MARKS ARRIVE AS THE ENTRY MARK, TURNING (the lead's ruling of Dec 5, 2026, 7:30 AM MT, on
// the marks' painter's sheet 7 and the mapper's row O1475: "the lords spawn marks (O1475) arrive as look
// entry with a turning angle, yours"). The plan: game-plan/ENEMIES-lords.md l.116, card V6: "Two neutral
// spawn marks of radius 0.65 L (three separated arcs and a hollow lip notch) ... The arcs turn slowly in
// place"; LEAD-RULINGS.md LR328 (10): the entry mark and the spawn mark "name one mark".
// Before this rev the scene listed each as a `warning` of the look `neutral` (the plain neutral circle's
// row), which the marks' painter drew as his `spot`.
// PLAINLY: each fight is the lords' own module on the lords' own fixture (tests/sim/boss/lords/helpers.ts,
// as tests/sim/boss/lords/neutral-marks.test.ts rides it), walked from the first tick of the calling card's
// tell until its marks are spent; it is no ride of the whole loop. The three cards are the plan's three
// calling cards by their codes (ENEMIES-lords.md l.32, FX6: "V6/W4/G4 are broken neutral entry cues"), each
// with its land; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { Hazard } from '../../../src/sim/contract/index';
import { spawnMarkTurn } from '../../../src/scenes/level/entry-marks';
import { ENTRY_MARK_LOOK, WARNING_NEUTRAL } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { enter, lordFixture, neutrals, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { copy } from './run';

/** This file's own time limit, in milliseconds: it walks a lord's fight on the lords' fixture. */
const RIDE_MS = 240_000;

/** The three calling cards of the lords, each with its land (as tests/sim/boss/lords/neutral-marks.test.ts names them). */
const CALLS = [
  { land: 1, code: 'V6' },
  { land: 2, code: 'W4' },
  { land: 7, code: 'G4' },
];

const circle = (h: Hazard): { x: number; y: number; r: number } => h.shape as { x: number; y: number; r: number };
const itemOf = (list: readonly DrawItem[], h: Hazard): DrawItem | undefined => list.find((o) => o.kind === 'warning' && o.id === h.id && o.x === circle(h).x && o.y === circle(h).y);

describe.each(CALLS)('$code: the spawn marks of a lord\'s calling card are listed as the entry mark, turning in place (the lead\'s ruling of Dec 5, 2026, 7:30 AM MT)', ({ land, code }) => {
  it('each mark is a warning of the look entry at the rules\' place and radius, never of the look neutral; its angle runs with the tell and stands through the strike', () => {
    const f = lordFixture({ land });
    enter(f);
    toPhase(f, 2);
    untilStep(f, 'tell', code);
    const model = new SceneModel();
    const first = neutrals(f);
    expect(first.length, `${code}: the card laid marks`).toBeGreaterThan(0);
    const ids = first.map((h) => h.id);
    const before = new Map<number, number>();
    let tells = 0;
    let lives = 0;
    let turned = 0;
    // The steps of the gate: the marks are spent by the end of the card; twice the first mark's whole life at the most.
    const cap = 2 * (first[0]!.endAt - f.state.clock.tick + 1);
    for (let n = 0; n < cap; n++) {
      model.tick(f.state, []);
      const standing = f.state.hazards.filter((h) => ids.includes(h.id) && h.phase !== 'spent');
      if (standing.length === 0) break;
      for (const alpha of [0, 0.5]) {
        const list = copy(model.list(f.state, alpha));
        for (const h of standing) {
          const what = `${code}, tick ${f.state.clock.tick}, alpha ${alpha}, mark ${h.id}`;
          const it = itemOf(list, h);
          expect(it, what).toBeDefined();
          expect(it!.look, what).toBe(ENTRY_MARK_LOOK);
          expect(it!.look, what).not.toBe(WARNING_NEUTRAL);
          expect(it!.size, what).toBe(circle(h).r);
          expect(it!.form, what).toBe(h.phase);
          expect(it!.mark, what).toBe(h.mark!.kind);
          expect(it!.angle, what).toBe(spawnMarkTurn(it!.t));
          // It names no ring (the marks' painter draws a mark with no ring where it lies, turned by its angle alone).
          expect(it!.size2, what).toBe(0);
          expect(it!.angle, what).toBeGreaterThanOrEqual(before.get(h.id) ?? 0);
          before.set(h.id, it!.angle);
          if (h.phase === 'tell') tells += 1;
          else {
            lives += 1;
            expect(it!.angle, `${what}: it stands turned through the strike`).toBe(spawnMarkTurn(1));
          }
          if (it!.angle > 0) turned += 1;
        }
      }
      tick(f);
    }
    console.log(`spawn-marks: ${code}, land ${land}: ${first.length} marks, ${tells} readings in the tell, ${lives} in the strike, ${turned} turned`);
    expect(tells, `${code}: readings in the tell`).toBeGreaterThan(0);
    expect(lives, `${code}: readings in the strike`).toBeGreaterThan(0);
    expect(turned, `${code}: the marks turned`).toBeGreaterThan(0);
    // After the card its marks are gone from the list.
    const after = copy(model.list(f.state, 0));
    expect(after.filter((o) => o.kind === 'warning' && ids.includes(o.id) && o.look === ENTRY_MARK_LOOK).length, `${code}: after the strike`).toBe(0);
  }, RIDE_MS);
});
