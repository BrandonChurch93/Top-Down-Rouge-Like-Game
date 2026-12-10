// Ashen Finality, "skipped cleanly on arena clear, withdrawal or blocked exit, leaving ordinary death art
// harmless" (game-plan/ENEMIES-elites.md l.390; the mapper's rows O45 and O50). The blocked exit is held in
// ./module.test.ts and ./way-out.test.ts. Here, in the real enemies module (../driver.ts), the other two:
// a Level 6 Dread Champion who leaves the field without being killed shows no ring, by every way the
// contract names for it (RemoveHow), and the same body killed where he stood shows it.
// "Arena clears use the Steel dust finish with no blood, Sapper blast, children or kill-triggered effects"
// (game-plan/ENEMIES-behaviours.md l.59): an arena clear is a removal and no kill. The rule that skips is
// the frame's, not a line of the hand: `Hand.died` is "a kill, never a removal" (src/sim/enemies/frame.ts),
// and the ring is laid by the hand's `died` alone (src/sim/enemies/elites/play.ts). So this file HOLDS the
// skip; it was not red before it was written, and its control is the kill beside each removal.
// A ring already warned when the field is cleared is the boss's to end (src/sim/boss/index.ts clearField:
// "marks not yet released are dropped", every hazard of the enemies that can hurt): the last test holds
// that the ring is such a hazard.
import { describe, expect, it } from 'vitest';
import type { Enemy, Hazard } from '../../../../src/sim/contract/index';
import type { RemoveHow } from '../../../../src/sim/contract/modules';
import { eliteCards, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { makeBed } from '../driver';
import type { Bed } from '../driver';
import { atWindowItself, idByName } from './bed';

/** The time limit of each test of this file, its own: a bed of the real enemies module is stepped. */
const LIMIT_MS = 240_000;

const NAME = 'Dread Champion';
const RUSH = 'Twin-Blade Rush, Dread Champion';
/** Every way a body leaves without being killed, as the contract names them (modules.ts, RemoveHow). */
const HOWS: readonly RemoveHow[] = ['clearedOnScreen', 'silent', 'withdrawn', 'faded'];

const veteran = (): Bed => {
  const bed = atWindowItself(makeBed());
  bed.state.meta.level = { ...bed.state.meta.level, level: bed.data.number('elite_veteran_from_level') };
  return bed;
};
const cards = (bed: Bed) => eliteCards((s) => bed.ctx.ticks(s), bed.data.stepHz, true).filter((c) => c.elite === NAME);
const death = (bed: Bed) => cards(bed).find((c) => c.death !== null)!.death!;
const rings = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['stays'] === true && h.phase !== 'spent');
/**
 * The i-th of a column of places far from the rider, the rings of which stand clear of one another and each
 * whole in the window: two of his rush's ranges ahead of the rider, the first level with him and each two
 * after it a range farther up and down the column. (They stood in a row away from him, all but the first
 * past the window's side: a ring the window does not show whole is skipped now, ENEMIES-behaviours.md l.37,
 * the mapper's row O925, ./cards-window.test.ts.)
 */
const far = (bed: Bed, i: number) => {
  const range = eliteNumber(RUSH, 'range_L');
  const steps = Math.ceil(i / 2);
  return { x: bed.state.rider.pos.x + range + range, y: bed.state.rider.pos.y + (i % 2 === 1 ? steps : -steps) * range };
};
const put = (bed: Bed, i: number): Enemy => bed.put(idByName(NAME).id, 'namedElite', far(bed, i));
/** He is in the tell of a card of his, its place held. */
const inTell = (bed: Bed): Enemy => {
  const rider = bed.state.rider.pos;
  const e = bed.put(idByName(NAME).id, 'namedElite', { x: rider.x + eliteNumber(RUSH, 'range_L') + eliteNumber(RUSH, 'range_L'), y: rider.y });
  let guard = cards(bed).reduce((sum, c) => sum + c.cooldown, 0);
  while (!(e.ai['st'] === 'tell' && e.ai['place'] !== undefined) && guard-- > 0) bed.step();
  expect(e.ai['place'], 'he holds his card\'s place').toBeDefined();
  return e;
};

describe('Ashen Finality is skipped when a Level 6 Dread Champion leaves without being killed (l.390)', () => {
  it('the contract names four ways to leave without a kill, and every one is asked here', () => {
    expect(new Set(HOWS).size).toBe(HOWS.length);
    // The union's own check: a way the contract adds and this list lacks fails to compile here.
    const every: Record<RemoveHow, true> = { clearedOnScreen: true, silent: true, withdrawn: true, faded: true };
    expect(Object.keys(every).sort()).toEqual([...HOWS].sort());
  }, LIMIT_MS);

  it.each(HOWS)('removed as "%s" where he stands, holding no place: no ring then, none for the length of its tell and Hit; the same body killed shows it', (how) => {
    const bed = veteran();
    const gone = put(bed, 0);
    bed.modules.enemies.remove(bed.state, bed.ctx, gone.id, how);
    expect(gone.gone).toBe(true);
    expect(rings(bed).length, 'no ring on the tick he left').toBe(0);
    bed.step(death(bed).tell + death(bed).live, () => expect(rings(bed).length, 'and none later').toBe(0));
    expect(bed.state.hazards.filter((h) => h.ownerId === gone.id && h.phase !== 'spent').length).toBe(0);
    // The control: the same body, on the same bed, killed.
    const killed = put(bed, 1);
    bed.modules.enemies.kill(bed.state, bed.ctx, killed.id, null);
    expect(rings(bed).filter((h) => h.ownerId === killed.id).length, 'a kill shows the ring').toBe(1);
  }, LIMIT_MS);

  it.each(HOWS)('removed as "%s" in the tell of his own card: no ring, his marks end with him, and no place of the land is left held', (how) => {
    const bed = veteran();
    const e = inTell(bed);
    bed.modules.enemies.remove(bed.state, bed.ctx, e.id, how);
    expect(rings(bed).length).toBe(0);
    expect(bed.state.hazards.filter((h) => h.ownerId === e.id && h.phase !== 'spent').length).toBe(0);
    expect(bed.state.enemies.filter((o) => !o.gone && o.ai['place'] !== undefined).length).toBe(0);
    expect(bed.state.hazards.filter((h) => h.own['place'] === true && h.phase !== 'spent').length).toBe(0);
    bed.step(death(bed).tell + death(bed).live, () => expect(rings(bed).length).toBe(0));
  }, LIMIT_MS);

  it('a plain Champion (below the veterans\' level) shows none by any way, the kill among them', () => {
    const bed = atWindowItself(makeBed());
    expect(bed.state.meta.level.level).toBeLessThan(bed.data.number('elite_veteran_from_level'));
    HOWS.forEach((how, i) => bed.modules.enemies.remove(bed.state, bed.ctx, put(bed, i).id, how));
    bed.modules.enemies.kill(bed.state, bed.ctx, put(bed, HOWS.length).id, null);
    expect(bed.state.hazards.filter((h) => h.phase !== 'spent').length).toBe(0);
  }, LIMIT_MS);

  it('a ring already warned is a hazard of the enemies that can hurt: the field clearing ends it by the boss\'s own line', () => {
    const bed = veteran();
    const e = put(bed, 0);
    bed.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
    const ring = rings(bed).find((h) => h.ownerId === e.id);
    expect(ring, 'the ring is shown').toBeDefined();
    // src/sim/boss/index.ts clearField: `h.owner === 'enemies' && h.phase !== 'spent' && h.effect === undefined`.
    expect(ring!.owner).toBe('enemies');
    expect(ring!.effect).toBeUndefined();
    expect(ring!.phase).toBe('tell');
  }, LIMIT_MS);
});
