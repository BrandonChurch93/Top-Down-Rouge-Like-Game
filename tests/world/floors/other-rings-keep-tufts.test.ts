// A BOSS'S RING, A GIANT'S RING AND THE RUNNER'S RING KEEP THE FIELD'S FLOWERS AND SMALL STONES (row O3451 of the
// keeper's list, rev 316). THE PICK IS THE LEAD'S (fb89 of Dec 12, 2026, 7:22 PM MT, word (1)): "a boss ring, a
// giant ring and the Runners ring stay as they are, the fields flowers and small stones standing; no code now. It
// goes to Brandon as an open pick". A WORKING PICK, NOT APPROVED: what Brandon has not seen is not approved.
// WHY IT IS A LORD'S ALONE TODAY: the clearing is rule 5 of kit/addenda/009-a-lords-ring.md, an addendum of the
// lord's ring; the scene hands the floor's painter a ring only where the fight's role is the lord's, its ring is
// locked and the fight is not dead (src/scenes/level/model.ts, `ground.lordRing`; src/contracts/world.ts,
// `lordRing`), and the floor's painter takes the small stones and the flowers off that ring alone
// (src/world/floors/look.ts, offRing; tests/world/floors/lord-ring-tufts.test.ts, row O244).
// GREEN AT ITS BIRTH, SAID PLAINLY: the rule holds on the tree this file is born on (the scene's own
// tests/scenes/level/seam-18.test.ts holds that no other role's ring is handed). This file is a GUARD, not a red:
// it goes red on the day a ring of another role is handed to the floor, or the floor clears on something else than
// the ring it is handed, and so says that the lead's pick has been moved without his word.
// WHAT IT HOLDS, through the scene's own list and the floor's own painter, on the scene's stored picture
// (src/scenes/level/dev/demo-state.ts) at the three windows:
//   1. for every role word the rules give a fight that is no lord's (src/sim/boss/index.ts: a giant's is the first
//      word of the row's `giantOf`, a boss's is the row's `role`; both read here from the data's levels, every
//      land), and for a role not told: with that fight's ring LOCKED the ground's item carries no ring;
//   2. the floor painted from that item has small stones and flowers inside the locked ring (the bed bites);
//   3. THE CONTRAST: the same state with the lord's role word carries the ring, and the floor painted from it has
//      neither inside it; every other picture of the ground is the same.
// It is not about the view: its bed lies at a view of 1 BY NAME. It types no number of the game: the ring's radius
// is the data's (boss_arena_radius_L).
import { describe, expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { levels, settingNumber } from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { LORD_ROLE, asWorldItem } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintGround } from '../../../src/world/floors/index';
import { PART } from '../../../src/world/floors/layout';
import { PHASE_1_WINDOWS, aspectOf } from '../../scenes/level/run';
import { SUMS_MS } from './limits';

/** The view the bed lies at, by name (the closer view rule): a view of 1. */
const VIEW_OF_ONE = 1;

interface Laid { readonly frame: string; readonly x: number; readonly y: number; readonly sx: number; readonly sy: number; readonly rot: number; readonly alpha: number }
interface Ring { readonly x: number; readonly y: number; readonly r: number }
const short = (frame: string): string => frame.slice(PART.length + 1);
/** The two rows of small things by their frames' names (look.ts, DECALS: the row `stones` and the row `flowers`). */
const ROWS = { stones: /^stones_[a-z_]+$/, flowers: /^flowers_[a-z_]+$/ } as const;
const OUT = (frame: string): boolean => ROWS.stones.test(frame) || ROWS.flowers.test(frame);
const key = (p: Laid): string => `${p.frame}|${p.x}|${p.y}|${p.sx}|${p.sy}|${p.rot}|${p.alpha}`;
/** True where a picture's box, leaned as laid, reaches inside the circle (as lord-ring-tufts.test.ts counts it). */
const inside = (p: Laid, ring: Ring): boolean => {
  const w = Math.abs(p.sx), h = Math.abs(p.sy), cos = Math.abs(Math.cos(p.rot)), sin = Math.abs(Math.sin(p.rot));
  const dx = Math.max(Math.abs(ring.x - p.x) - (w * cos + h * sin) / 2, 0);
  const dy = Math.max(Math.abs(ring.y - p.y) - (w * sin + h * cos) / 2, 0);
  return Math.hypot(dx, dy) < ring.r;
};
const count = (list: readonly Laid[], ring: Ring): { stones_inside: number; flowers_inside: number } => ({
  stones_inside: list.filter((p) => ROWS.stones.test(short(p.frame)) && inside(p, ring)).length,
  flowers_inside: list.filter((p) => ROWS.flowers.test(short(p.frame)) && inside(p, ring)).length,
});

/** What the floor's own painter lays for the ground's item, on a sink that only writes down. */
function painted(ground: DrawItem): Laid[] {
  const out: Laid[] = [];
  const sink = { add: () => undefined, picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, _tint: number, alpha: number) => void out.push({ frame, x, y, sx, sy, rot, alpha }), quality: 'high' } as unknown as WorldSink;
  paintGround(asWorldItem(ground), sink);
  return out;
}

/**
 * Every role word the rules give a fight that is no lord's, from the data's levels of every land, as
 * src/sim/boss/index.ts fills `fight.role`: a giant's row gives the first word of its `giantOf`, a boss's its `role`.
 */
function otherRoles(): { giants: string[]; bosses: string[] } {
  const giants = new Set<string>(), bosses = new Set<string>();
  for (const land of levels) for (const level of land.levels) for (const fight of level.fights) {
    if (fight.lord === true) continue;
    if (fight.giantOf !== undefined) giants.add(fight.giantOf[0]!);
    else if (fight.role !== undefined) bosses.add(fight.role);
  }
  return { giants: [...giants].sort(), bosses: [...bosses].sort() };
}

describe('a boss\'s ring, a giant\'s ring and the Runner\'s ring keep the field\'s flowers and small stones (row O3451; the lead\'s pick fb89 (1))', () => {
  const { giants, bosses } = otherRoles();

  it('the data gives giants and bosses a role word, none of them the lord\'s (the bed bites)', () => {
    expect(giants.length, 'a giant\'s role word').toBeGreaterThan(0);
    expect(bosses.length, 'a boss\'s role word').toBeGreaterThan(0);
    expect([...giants, ...bosses]).not.toContain(LORD_ROLE);
    // The Runner is one of the bosses by the rules' own word for him (the name of the role in the data's rows).
    expect(bosses.some((role) => /^runner$/i.test(role)), `the Runner among ${bosses.join(', ')}`).toBe(true);
  });

  it('with such a fight\'s ring locked the ground carries no ring and the floor lays its small stones and flowers inside it; the lord\'s word alone clears them', { timeout: SUMS_MS }, () => {
    const r = settingNumber('boss_arena_radius_L');
    for (const window of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(window), 'computer', VIEW_OF_ONE);
      const state = dev.state;
      const fight = state.boss!;
      expect(fight, `${window}: the stored picture holds a fight`).toBeTruthy();
      const knight = state.rider.pos;
      const ring: Ring = { x: knight.x, y: knight.y, r };
      fight.stage = 'fight';
      fight.ring = { x: ring.x, y: ring.y, r, locked: true };
      delete fight.ringShown;
      const model = new SceneModel();
      model.tick(state, dev.events);
      /** The ground's item of the picture, copied: the model uses its items and its ring's object again. */
      const ground = (): DrawItem => {
        const all = model.list(state, 0).filter((it) => it.kind === 'ground');
        expect(all.length, `${window}: one ground`).toBe(1);
        const g = all[0]!;
        return { ...g, lordRing: g.lordRing ? { ...g.lordRing } : undefined };
      };

      // 1. No role told, and every role word of a giant and of a boss: a locked ring, and none on the ground.
      delete fight.role;
      const untold = ground();
      expect(untold.lordRing, `${window}: a role not told`).toBeUndefined();
      for (const role of [...giants, ...bosses]) {
        fight.role = role;
        const g = ground();
        expect(g.lordRing, `${window}: the role ${role}`).toBeUndefined();
        expect({ ...g, lordRing: undefined }, `${window}: the ground of the role ${role} is the ground of a role not told`).toEqual({ ...untold, lordRing: undefined });
      }

      // 2. The floor painted from that item: small stones and flowers stand inside the locked ring.
      const kept = painted(untold);
      const stood = count(kept, ring);
      expect(stood.stones_inside, `${window}: small stones inside the ring of a boss, a giant or the Runner`).toBeGreaterThan(0);
      expect(stood.flowers_inside, `${window}: flowers inside the ring of a boss, a giant or the Runner`).toBeGreaterThan(0);

      // 3. The contrast: the lord's word on the same state hands the ring, and the floor clears the two rows in it.
      fight.role = LORD_ROLE;
      const lords = ground();
      expect(lords.lordRing, `${window}: the lord's role`).toEqual(ring);
      const cleared = painted(lords);
      expect({ window, ...count(cleared, ring) }).toEqual({ window, stones_inside: 0, flowers_inside: 0 });
      expect(cleared.map(key)).toEqual(kept.filter((p) => !(OUT(short(p.frame)) && inside(p, ring))).map(key));
      // MEASURED with it, held by no expect (`OTHER_RINGS=say` prints it): how many stood and how many pictures the ground lays.
      if (process.env['OTHER_RINGS'] === 'say') console.log(JSON.stringify({ window, roles: giants.length + bosses.length, stood, pictures_kept: kept.length, pictures_cleared: cleared.length }));
    }
  });
});
