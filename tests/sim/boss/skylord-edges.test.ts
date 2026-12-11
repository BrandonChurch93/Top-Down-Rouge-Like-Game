// EDGES OF THE SKYLORD (src/sim/boss/skylord.ts), found by the sweep the lead asked for (br176 of Dec 10,
// 2026, 3:28 PM MT: "a sweep of small changes over your own src against its fast tests: name each change no
// test catches and write the missing test, tests alone").
//
// The sweep: a seeded sample of the small changes of one sign of skylord.ts, one at a time, against the
// tests of tests/sim/boss that read the Skylord (the slow ones named in the record left out). Two of those
// that stood with every such test green are held here, on the role's fixture (a third, a Freeze in a beat's
// tell, is held for every role in roles-waits.test.ts):
//   1. A DRUM THAT ROLLS AWAY FROM A LONG BLOCK IS NOT STOPPED BY IT (`rollLength`, "the long block's sides:
//      where the drum's middle comes within its rim of the middle line"; LA4-scorched-wastes.md l.128, "at
//      the first solid pillar or wall"): a long block that lies behind the place the drum lands, across its
//      way, stops nothing; the same block ahead of it stops the drum where the two touch (the change: the
//      block behind stopped it as far ahead as it lay behind);
//   2. AFTER ITS OPENING IT IS IN THE AIR AGAIN (ENEMIES-bosses.md l.427, the opening on the ground; l.145,
//      "it rests"): where the loop's first Block Drop has no way out and it rests in its place, it rests in
//      the air, and its body says so (the change: it rested on the ground, where the one test of it played
//      the Block Drop, which takes it up itself).
// The second sample of the sweep (br180 of Dec 10, 2026, 5:52 PM MT, "a fourth head, the other three roles"):
//   3. THE SAME ROLL OFF THE WORLD'S LINES (`rollLength`): the drum of 1 rolled askew of both of the world's
//      lines, the long block across its way: behind it stops nothing, ahead it stops the drum where the two
//      touch (the one test of it rolled the drum along a line of the world, where a product and a quotient
//      by the way's share of that line are one, and the block lay on the other line's nought);
//   4. A BEAT IN THE PLACE OF THE LOOP'S LAST ATTACK IS FOLLOWED BY THE OPENING (ENEMIES-bosses.md l.427;
//      `afterAttack`): it flies to the ring's middle, lands and stands open, and the next loop begins (the
//      change: the attack before the last was played again, and no opening came);
//   5. A STAND BEFORE AN ATTACK (the signature's seam `before`: "it lands at `at`, open, and then that
//      attack starts with its full tell, not asked again"): the attack after it is asked again, whichever
//      attack the stand stood before (the change: after a stand before a Swoop the next attack was not
//      asked); and a Block Drop that begins from such a stand on the ground is in the air from its tell's
//      first tick (l.443, "it flies to above the rider, hovers"; the change: it told the block from the
//      ground);
//   6. NO MARK OF ITS KIT IS A SHOT (the contract's Hazard.once, "true when it is spent by its first landed
//      hit (a shot); false when it stays"): every mark the Skylord lays through a loop of the stronger form
//      stays; a dive's lane is told to its end though it has passed over the rider (the change: the Swoop's
//      lane was spent by its first hit).
// No number of the game is typed here: the test's own lengths are stand-ins.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { bossCards } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import type { Beat } from '../../../src/sim/boss/beat';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordAttack, SkylordKit, SkylordSeams } from '../../../src/sim/boss/skylord';
import { cardLane, fightOf, hazardById, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, and
 * read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const NONE = 0;
const ONE = 1;
const TWICE = 2;
/** The places a length is compared to. */
const PLACES = 9;
/** The id of the block the test lays by hand, and how many of its lives it lies: the test's own. */
const LAID = { id: 7, lives: 4 };

/** The test's own seconds and lengths: stand-ins, no number of the game. */
const T = { tell: 1 / 2, strike: 1 / 4, recovery: 1 / 4, open: 1, r: 3 / 8, aside: 3 / 2 };
/** A way askew of both of the world's lines, one long: the test's own. */
const ASKEW = { x: 3 / 5, y: 4 / 5 };

type F = RoleFixture<SkylordKit>;
/** The Skylord with a signature of the test's own seams. */
const signed = (seams: SkylordSeams, strong: boolean): F =>
  roleFixture((frame) => skylord(frame, [{ land: fightOf('Skylord', strong).land, role: 'Skylord', name: 'a test', key: 'test', seams }]), 'Skylord', strong);
const own = (f: F) => skylordOwn(f.fight);
const far = (a: Vec, b: Vec) => hypot(a.x - b.x, a.y - b.y);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });

/** The lands whose Skylord's card names a roll, and the first of them: read from the data (as skylord-roll.test.ts). */
const ROLLING = Object.keys(bossCards)
  .filter((code) => (bossCards[code] ?? []).some((c) => c.role === 'Skylord' && c.settings.some((s) => s.endsWith('.roll_len_L'))))
  .map((code) => Number(code.replace('LA', '')));

describe('edges of the Skylord the sweep found unheld (skylord.ts; br176)', () => {
  describe('1. a long block across the way of a drum that rolls', () => {
    /**
     * The Skylord of the first land whose block rolls; the rider in the ring's middle, the first Block Drop
     * locked on him; a long block laid by hand across the drum's way, its middle `along` the way from the
     * ring's middle (behind it where `along` is less than nought), as long each side as the drum is across.
     * Gives the length of the lane the drum is told to roll, and the lengths the test counts with.
     */
    function rolled(along: (roll: number, reach: number) => number, askew = false): { lane: number; roll: number; reach: number } {
      const f = roleFixture(skylord, 'Skylord', false, ROLLING[NONE]!);
      f.answer = () => true;
      const mid = middle(f);
      const gap = far(f.body.pos, mid);
      // Askew: the Skylord as far from the ring's middle as the frame lays it, off both of the world's lines.
      if (askew) {
        f.body.pos = { x: mid.x + ASKEW.x * gap, y: mid.y + ASKEW.y * gap };
        f.body.prev = { ...f.body.pos };
      }
      const u = { x: (mid.x - f.body.pos.x) / gap, y: (mid.y - f.body.pos.y) / gap };
      const r = f.kit.drop.blockR;
      const roll = f.kit.drop.roll!.lenL;
      const reach = r + r;
      const d = along(roll, reach);
      own(f).blocks.push({
        id: LAID.id, x: mid.x + u.x * d, y: mid.y + u.y * d, r, hx: -u.y * reach, hy: u.x * reach,
        until: f.state.clock.tick + f.ctx.ticks(f.data.number('skylord.block_life_s')) * LAID.lives,
      });
      rideTo(f, mid);
      tick(f);
      expect(own(f)).toMatchObject({ phase: 'tell', attack: 'drop' });
      expect(own(f).roll).not.toBeNull();
      const lane = cardLane(hazardById(f, own(f).roll!.hazard));
      return { lane: far({ x: lane.x0, y: lane.y0 }, { x: lane.x1, y: lane.y1 }), roll, reach };
    }

    it('the data names a land whose block rolls', () => {
      expect(ROLLING.length).toBeGreaterThan(NONE);
    });

    it('behind the place the drum lands, half a roll farther than the two touch: it stops nothing, the drum rolls its whole length', () => {
      const { lane, roll } = rolled((len, reach) => -(reach + len / TWICE));
      expect(lane).toBeCloseTo(roll, PLACES);
    });

    it('ahead of it, half a roll farther than the two touch: the drum halts where the two touch, half its length', () => {
      const { lane, roll } = rolled((len, reach) => reach + len / TWICE);
      expect(lane).toBeCloseTo(roll / TWICE, PLACES);
    });

    it('3. askew of both of the world\'s lines, the block behind the place the drum lands: it stops nothing, the drum rolls its whole length', () => {
      const { lane, roll } = rolled((len, reach) => -(reach + len / TWICE), true);
      expect(lane).toBeCloseTo(roll, PLACES);
    });

    it('3. askew of both of the world\'s lines, the block ahead of it: the drum halts where the two touch, half its length', () => {
      const { lane, roll } = rolled((len, reach) => reach + len / TWICE, true);
      expect(lane).toBeCloseTo(roll / TWICE, PLACES);
    });
  });

  it('4. a beat in the place of the loop\'s last attack: when it is over the opening follows, and then the next loop (l.427)', () => {
    /** The test's beat: a danger mark at the body, in the place of what was about to begin. */
    const beat = (by: { id: number; pos: Vec }): Beat => ({
      name: 'B',
      marks: [{ shape: { kind: 'circle', x: by.pos.x, y: by.pos.y, r: T.r }, class: 'Hit' }],
      clearOf: null, tellS: T.tell, strikeS: T.strike, recoveryS: T.recovery, openS: NONE, instead: true, by: by.id, face: null, helpers: null,
    });
    // The joints asked, in their order, and the beat laid at the last attack's of the first loop.
    const joints: { next: string; step: number }[] = [];
    let last = -ONE;
    const f = signed({
      beat: (_s, _c, _f, body, joint) => {
        joints.push({ next: joint.next, step: joint.step });
        if (joint.loop > NONE || joint.next === 'opening' || joint.step < last) return null;
        return joint.step === last ? beat(body) : null;
      },
    }, false);
    f.answer = () => true;
    // A first loop without the beat tells which step is the loop's last attack's: the last joint of an attack before the opening's.
    const plain = roleFixture(skylord, 'Skylord', false);
    plain.answer = () => true;
    const steps: number[] = [];
    until(plain, () => {
      rideTo(plain, middle(plain));
      const o = own(plain);
      if (o.phase === 'tell' && !steps.includes(o.step)) steps.push(o.step);
      return o.phase === 'toMiddle';
    }, 'the plain loop\'s end');
    last = Math.max(...steps);
    expect(last).toBeGreaterThan(NONE);
    until(f, () => {
      rideTo(f, middle(f));
      return own(f).phase === 'beat';
    }, 'the beat');
    expect(own(f)).toMatchObject({ step: last, loop: NONE });
    expect(own(f).inter).toMatchObject({ name: 'B', instead: true });
    until(f, () => {
      rideTo(f, middle(f));
      return own(f).phase !== 'beat';
    }, 'the beat\'s end');
    // The last attack is left out: it flies to the ring's middle for the opening, and no attack is told.
    expect(own(f)).toMatchObject({ phase: 'toMiddle', attack: '', loop: NONE });
    expect(joints[joints.length - ONE]!.next).toBe('opening');
    until(f, () => own(f).phase !== 'toMiddle', 'it has landed');
    expect(own(f).phase).toBe('opening');
    expect(f.fight.open).toBe(true);
    until(f, () => own(f).phase !== 'opening', 'the opening\'s end');
    expect(own(f)).toMatchObject({ loop: ONE, step: NONE });
  });

  describe('5. a stand before an attack (the signature\'s seam `before`)', () => {
    /** The stronger form's loop, by the attack after each of its attacks (l.425: its order; the first follows the last, after the opening). */
    const AFTER: [SkylordAttack, SkylordAttack][] = [['drop', 'swoop'], ['swoop', 'call'], ['call', 'swoop'], ['cross', 'drop']];
    /** The stronger form, a stand of the test's own before the first of an attack; what was asked, in its order, and which ask was answered with the stand. */
    function stood(before: SkylordAttack): { f: F; asks: SkylordAttack[]; at: () => number } {
      const asks: SkylordAttack[] = [];
      let answered = -ONE;
      const seams: SkylordSeams = {};
      const f = signed(seams, true);
      f.answer = () => true;
      const mid = middle(f);
      seams.before = (_s, _c, _f, _b, attack) => {
        asks.push(attack);
        if (attack !== before || answered >= NONE) return null;
        answered = asks.length - ONE;
        return { openS: T.open, at: { x: mid.x + T.aside, y: mid.y + T.aside } };
      };
      until(f, () => {
        rideTo(f, mid);
        return answered >= NONE;
      }, `the stand before the ${before}`);
      return { f, asks, at: () => answered };
    }

    it.each(AFTER)('before the first %s: that attack is not asked again, and the %s after it is asked', (before, next) => {
      const { f, asks, at } = stood(before);
      expect(own(f).phase).toBe('beat');
      until(f, () => {
        rideTo(f, middle(f));
        return asks.length > at() + ONE;
      }, 'the next ask');
      expect(asks[at() + ONE]).toBe(next);
    });

    it('before the Block Drop: it stands on the ground, and the Block Drop that then begins is in the air from its tell\'s first tick, and its body says so (l.443)', () => {
      const { f } = stood('drop');
      until(f, () => own(f).inter?.part === 'stand', 'it has landed at the stand\'s place');
      expect(own(f).air).toBe('ground');
      expect(f.body.pose).toBeUndefined();
      until(f, () => {
        rideTo(f, middle(f));
        return own(f).phase !== 'beat';
      }, 'the stand\'s end');
      expect(own(f)).toMatchObject({ phase: 'tell', attack: 'drop' });
      expect(own(f).air).toBe('air');
      expect(f.body.pose).toBe('air');
    });
  });

  it('6. no mark of its kit is a shot: every mark it lays through a loop of the stronger form stays (Hazard.once false), of each of its four attacks', () => {
    const f = roleFixture(skylord, 'Skylord', true);
    f.answer = () => true;
    const seen = new Map<number, { attack: string; once: boolean }>();
    until(f, () => {
      rideTo(f, middle(f));
      for (const h of f.state.hazards) if (h.owner === 'boss' && h.ownerId === f.body.id) seen.set(h.id, { attack: h.attack, once: h.once });
      return own(f).loop >= ONE;
    }, 'a whole loop');
    const names = [f.kit.drop.name, f.kit.swoop.name, f.kit.call.name, f.kit.cross.name];
    expect([...new Set([...seen.values()].map((h) => h.attack))].sort()).toEqual([...names].sort());
    for (const [id, h] of seen) expect(h.once, `the mark ${id} of ${h.attack}`).toBe(false);
  });

  it('6. nor is the lane of a drum that rolls: in the first land whose block rolls, the Block Drop\'s ring and its lane both stay', () => {
    const f = roleFixture(skylord, 'Skylord', false, ROLLING[NONE]!);
    f.answer = () => true;
    rideTo(f, middle(f));
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'drop' });
    expect(own(f).roll).not.toBeNull();
    const laid = [hazardById(f, own(f).hazard), hazardById(f, own(f).roll!.hazard)];
    expect(laid[NONE]!.id).not.toBe(laid[ONE]!.id);
    for (const h of laid) expect(h.once, `the mark ${h.id} of ${h.attack}`).toBe(false);
  });

  it('2. after its opening, a first Block Drop with no way out: it rests in the air, and its body says so (l.427, l.145)', () => {
    const f = roleFixture(skylord, 'Skylord', false);
    until(f, () => own(f).phase === 'opening', 'the opening');
    expect(own(f).air).toBe('ground');
    expect(f.body.pose).toBeUndefined();
    // No way out of the new loop's first Block Drop: it rests in its place.
    f.answer = () => false;
    until(f, () => own(f).phase !== 'opening', 'the opening\'s end');
    expect(own(f)).toMatchObject({ phase: 'rest', loop: ONE });
    expect(own(f).air).toBe('air');
    expect(f.body.pose).toBe('air');
  });
});
