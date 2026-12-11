// THE LINES OF THE GEM WORD `flies` THAT A PROBE OF CUTS FOUND HELD BY NO TEST (the cure of R235 of
// kit/REQUESTS.md, src/sim/field/index.ts: placeGem's given-back id, pullGem, place; the keeper's row O3020).
// tests/sim/field/gem-flies.test.ts holds what a player sees of the word; this file holds three lines of the
// cure that its twelve clauses left free, each put out by a cut of the probe and each red under its cut:
//
//   1. a share of no experience gives back no id, so nothing is put among the gems in flight
//      (placeGem: "null where the XP is not above nothing and no gem is laid");
//   2. the ids of the gems in flight stand in id order (the field's own bag, src/sim/field/index.ts, FieldOwn:
//      "flyGems, flyCoins: ids of the gems and coins already pulled, in id order"), a gem joined at the cap
//      among them (game-plan/BALANCE-build.md l.134);
//   3. a gem in flight keeps the ticks it has flown when another gem is laid with the word (pullGem: "the ages
//      read anew"; game-plan/BALANCE-feel.md l.194, the pull's speed rises with the time of flight).
//
// And one clause for a pick of R235 that no clause held (my record of Dec 11, 2026, 1:45 AM MT, MY PICKS 3: the
// flight has no end of its own):
//
//   4. a gem laid with the word follows a knight who rides away at the cap of his speed, nearer on every tick,
//      and lands (game-plan/BALANCE-feel.md l.194: the pull "always overtakes a `4.8 L/s` max-speed knight so
//      magnetized gems never orbit behind him").
//
// And one for the pick beside it (the same record, MY PICKS 2: the word is read at `place` alone):
//
//   5. where another hand has filled the ground past the cap and the clean-up lays the newest gem anew
//      (step 15), a gem in flight laid anew there joins a gem that lies: no experience is lost
//      (game-plan/BALANCE-build.md l.134), the gem joined does not fly, and the bag keeps no id of a gem
//      that is gone. No hand of the game fills the ground past the cap, so no player meets it: the clause
//      holds the pick where it stands, so that a change of it is seen.
//
// TESTS ALONE: no line of src moves. No number of the game is typed: every size and time is a setting or a
// prose number of the plan, read by its name, and every count is the length of a list of this file.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { stepSeconds, takeId, ticksOf } from '../../../src/sim/contract/index';
import { field, pullSpeed } from '../../../src/sim/field/index';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { RIDE_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const TWO = 1 + 1;
const TOUCH = settingNumber('pickup_collect_radius_L');
const XP = settingNumber('xp_fodder');
/** The ticks of the pull's ramp (BALANCE-feel.md l.194). */
const AFTER = ticksOf(proseNumber('pickup_pull_ramp_after_s'));
/** The most ticks a flight of this file may take: a limit of the test, the level's own length. */
const limit = (f: FieldFixture): number => f.ctx.ticks(f.data.number('level_length_s'));

/** The field's own bag, as far as this file reads it: the gems in flight and the ticks each has flown. */
interface Flying {
  flyGems: number[];
  flyGemAge: number[];
}
const flying = (f: FieldFixture): Flying => f.state.field.own as unknown as Flying;

/** A place outside the view: as far again as the view is wide, `rows` touch radii to the south. */
function unseen(f: FieldFixture, rows: number): { x: number; y: number } {
  return { x: f.state.rider.pos.x + f.state.view.w, y: f.state.rider.pos.y + rows * TOUCH };
}

describe('the lines of the gem word flies that no clause of gem-flies.test.ts holds', () => {
  it('a share of no experience with the word puts nothing among the gems in flight: the bag stands as it stood', () => {
    const f = fieldFixture();
    // One gem flies already, so that the bag is not empty and a wrong id would stand beside a right one.
    field.place(f.state, f.ctx, { kind: 'gem', pos: unseen(f, 0), xp: XP, flies: true });
    const before = structuredClone(f.state.field.own);
    expect(flying(f).flyGems).toEqual(f.state.field.gems.map((g) => g.id));
    field.place(f.state, f.ctx, { kind: 'gem', pos: unseen(f, 1), xp: 0, flies: true });
    expect(f.state.field.own).toEqual(before);
    // And on a bare ground: nothing laid, nothing in flight.
    const bare = fieldFixture();
    field.place(bare.state, bare.ctx, { kind: 'gem', pos: unseen(bare, 0), xp: 0, flies: true });
    expect(bare.state.field.gems).toEqual([]);
    expect(flying(bare).flyGems).toEqual([]);
    expect(flying(bare).flyGemAge).toEqual([]);
  });

  it('the gems in flight stand in id order in the bag, an older gem joined at the cap among them (BALANCE-build.md l.134)', () => {
    const f = fieldFixture();
    const cap = f.data.number('gem_merge_over');
    // The oldest gem of the ground lies by itself with no word; every gem after it is laid with the word, far
    // from it, until the ground is full to the cap.
    const lone = { x: f.state.rider.pos.x - f.state.view.w, y: f.state.rider.pos.y };
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...lone }, xp: XP });
    const oldest = f.state.field.gems[0]!.id;
    for (let i = 1; i < cap; i++) field.place(f.state, f.ctx, { kind: 'gem', pos: unseen(f, i), xp: XP, flies: true });
    expect(f.state.field.gems.length).toBe(cap);
    const fliers = f.state.field.gems.map((g) => g.id).filter((id) => id !== oldest);
    expect(fliers.length).toBeGreaterThanOrEqual(TWO);
    expect(fliers.every((id) => id > oldest)).toBe(true);
    // A shower of several: the ids as they were taken, rising.
    expect(flying(f).flyGems).toEqual(fliers);
    expect(flying(f).flyGemAge).toEqual(fliers.map(() => 0));
    // At the cap a share with the word laid on the oldest gem joins it (the nearest; none is large), and that
    // gem flies: its id, the least of all, stands first and not last.
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...lone }, xp: XP, flies: true });
    expect(f.state.field.gems.length).toBe(cap);
    expect(f.state.field.gems.find((g) => g.id === oldest)!.xp).toBe(XP + XP);
    expect(flying(f).flyGems).toEqual([oldest, ...fliers]);
    expect(flying(f).flyGemAge).toEqual([oldest, ...fliers].map(() => 0));
  });

  it('a gem in flight keeps the ticks it has flown when another gem is laid with the word: it flies on at the speed it had', () => {
    const shower = fieldFixture();
    const alone = fieldFixture();
    // In the view, a hair inside its east edge: far enough that the gem still flies when the ramp is over.
    const near = { x: alone.state.view.x + alone.state.view.w / TWO - TOUCH, y: alone.state.rider.pos.y };
    for (const f of [shower, alone]) {
      field.place(f.state, f.ctx, { kind: 'gem', pos: { ...near }, xp: XP, flies: true });
      // It flies the whole ramp: from here on its speed is the ramp's; a flight begun anew would have the first.
      tick(f, AFTER);
      expect(f.state.field.gems.length).toBe(1);
      expect(flying(f).flyGemAge).toEqual([AFTER]);
    }
    expect(pullSpeed(alone.ctx, AFTER)).toBeGreaterThan(pullSpeed(alone.ctx, 0));
    const first = alone.state.field.gems[0]!.id;
    // In one bed a second gem is laid with the word, out of view and further off than the first.
    field.place(shower.state, shower.ctx, { kind: 'gem', pos: unseen(shower, 0), xp: XP, flies: true });
    const second = shower.state.field.gems.find((g) => g.id !== first)!.id;
    expect(flying(shower).flyGems).toEqual([first, second]);
    expect(flying(shower).flyGemAge).toEqual([AFTER, 0]);
    let flown = 0;
    while (alone.state.field.gems.length > 0) {
      expect(flown).toBeLessThan(limit(alone));
      tick(shower);
      tick(alone);
      flown += 1;
      // The first gem goes the same way in both beds on every tick, and lands on the same tick.
      expect(shower.state.field.gems.filter((g) => g.id === first).map((g) => g.pos)).toEqual(alone.state.field.gems.map((g) => g.pos));
    }
    expect(flown).toBeGreaterThan(TWO);
    expect(alone.xp).toEqual([{ amount: XP, source: 'gem' }]);
    expect(shower.xp).toEqual(alone.xp);
    // The second is still on its way, and has flown the ticks since it was laid.
    expect(shower.state.field.gems.map((g) => g.id)).toEqual([second]);
    expect(flying(shower).flyGemAge).toEqual([flown]);
  });

  it('it follows a knight who rides away at the cap of his speed, nearer on every tick, and lands (BALANCE-feel.md l.194)', () => {
    const f = fieldFixture();
    const cap = settingNumber('mount_speed_cap_L_s');
    const first = pullSpeed(f.ctx, 0);
    expect(first).toBeGreaterThan(cap);
    // Laid out of view to his west; he rides east, straight away from it, at the most a mount goes.
    const from = { x: f.state.rider.pos.x - f.state.view.w, y: f.state.rider.pos.y };
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...from }, xp: XP, flies: true });
    // The gem lies where the field found it a free place: the gap is read from where it lies, not from `from`.
    const gap = (): number => Math.hypot(f.state.rider.pos.x - f.state.field.gems[0]!.pos.x, f.state.rider.pos.y - f.state.field.gems[0]!.pos.y);
    const start = gap();
    expect(start).toBeGreaterThan(f.state.build.derived.pickupRadius);
    // The most ticks the chase may take: at its slowest the pull gains its first speed less his cap each tick,
    // whatever the angle between his way and the gem's.
    const most = Math.ceil(start / ((first - cap) * stepSeconds()));
    expect(most).toBeLessThan(limit(f));
    let flown = 0;
    let last = start;
    while (f.state.field.gems.length > 0) {
      expect(flown).toBeLessThan(most);
      f.state.rider.pos.x += cap * stepSeconds();
      tick(f);
      flown += 1;
      if (f.state.field.gems.length > 0) {
        expect(gap()).toBeLessThan(last);
        last = gap();
      }
    }
    // He has ridden further than the gem lay from him, so it was never in a reach that stood still.
    expect(flown).toBeGreaterThan(AFTER);
    expect(f.xp).toEqual([{ amount: XP, source: 'gem' }]);
    expect(flying(f).flyGems).toEqual([]);
  });

  it('a gem in flight that the clean-up lays anew past the cap joins a gem that lies: no experience lost, nothing flies after it (BALANCE-build.md l.134)', () => {
    const f = fieldFixture();
    const cap = f.data.number('gem_merge_over');
    // The ground is laid full to the cap, out of view: every gem with no word but the last, which flies.
    for (let i = 1; i < cap; i++) field.place(f.state, f.ctx, { kind: 'gem', pos: unseen(f, i), xp: XP });
    field.place(f.state, f.ctx, { kind: 'gem', pos: unseen(f, cap), xp: XP, flies: true });
    expect(f.state.field.gems.length).toBe(cap);
    const flier = f.state.field.gems[cap - 1]!;
    expect(flying(f).flyGems).toEqual([flier.id]);
    // Another hand puts one gem more into the list, before them all, with no call of the field: the ground
    // is past the cap, and the newest of the list is the gem in flight.
    const lone = { x: f.state.rider.pos.x - f.state.view.w, y: f.state.rider.pos.y };
    f.state.field.gems.unshift({ ...f.state.field.gems[0]!, id: takeId(f.state, 'gem'), pos: lone });
    expect(f.state.field.gems.length).toBeGreaterThan(cap);
    const held = f.state.field.gems.length * XP;
    const others = f.state.field.gems.filter((g) => g.id !== flier.id).map((g) => g.id);
    field.cleanUp(f.state, f.ctx);
    // The gem in flight is gone from the ground, the ground is at the cap, and its experience lies in one
    // of the others: none is lost and none is credited.
    expect(f.state.field.gems.map((g) => g.id)).toEqual(others);
    expect(f.state.field.gems.length).toBe(cap);
    expect(f.state.field.gems.reduce((sum, g) => sum + g.xp, 0)).toBe(held);
    const joined = f.state.field.gems.filter((g) => g.xp === XP + XP);
    expect(joined.length).toBe(1);
    expect(f.xp).toEqual([]);
    // No gem of the ground is in his reach, so nothing of it is pulled but by the word.
    const reach = f.state.build.derived.pickupRadius;
    for (const g of f.state.field.gems) expect(Math.hypot(g.pos.x - f.state.rider.pos.x, g.pos.y - f.state.rider.pos.y)).toBeGreaterThan(reach);
    // From the next step 9 on the bag holds no gem: the one that flew is gone and the one it joined lies.
    const lie = structuredClone(f.state.field.gems);
    for (let i = 0; i < AFTER; i++) {
      tick(f);
      expect(flying(f).flyGems).toEqual([]);
      expect(flying(f).flyGemAge).toEqual([]);
    }
    expect(f.state.field.gems).toEqual(lie);
    expect(f.xp).toEqual([]);
  });
});
