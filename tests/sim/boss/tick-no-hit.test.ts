// BUILD-57 point 4, "THE PARTS (states 3 and 7): A TICK IS DAMAGE AND NEVER A HIT. Where a card counts hits,
// or asks for a hit made from a place, a status tick is none." A tick of a Bleed or a Burn comes to
// boss.damage as a hit of the kind 'status' (src/sim/contract/modules.ts, HitKind; the weapons' dotTick), and
// the frame hands a part's hit to its role (Role.hit). Three faults were named, as built:
//   F1  a fallen block's target (the Ember Wyrm's slab, boss-cards/LA6-ashen-citadel.md l.107: "breaks after
//       3 hits from the rider's weapons"): every call that took health was told to the signature as a hit.
//   F2  the land's placed target (the Bell Captain's clapper, boss-cards/LA3-blighted-mire.md l.142, l.143:
//       "hit its clapper ... with any weapon", "A hit cannot count remotely"): a tick rang it.
//   F3  the same target: a tick that comes due in a later window rang it with no hit.
// STANDS AS BUILT where a card sums damage: the Warchief's standard (boss-cards/LA1-borderland-keep.md l.149).
// The role's side is tested here, with a signature of the test's own (no land's card): `hit` is handed the
// hit as the sixth word of Role.hit. That the frame hands it is the boss agent's (src/sim/boss/index.ts).
// No number of the game is typed here: the test's seconds and lengths are stand-ins of its own.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT). Its ground: a test rides a fixture, well under a second alone.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import type { Enemy, EnemyHit, Vec } from '../../../src/sim/contract/index';
import { partName } from '../../../src/sim/boss/role';
import type { Frame, Role } from '../../../src/sim/boss/role';
import { BLOCK_PART, skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordSeams } from '../../../src/sim/boss/skylord';
import { CLAPPER, STANDARD, warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordSeams } from '../../../src/sim/boss/warlord';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import { runner } from '../../../src/sim/boss/runner';
import type { BeatSeams } from '../../../src/sim/boss/beat';
import { fightOf, roleFixture, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/** The test's own length: a stand-in, no number of the game. */
const R = 3 / 8;

const sky = (seams: SkylordSeams) => (frame: Frame): Role => skylord(frame, [{ land: fightOf('Skylord', false).land, role: 'Skylord', name: 'a test', key: 'test', seams }]);
const war = (seams: WarlordSeams) => (frame: Frame): Role => warlord(frame, [{ land: fightOf('Warlord', false).land, role: 'Warlord', name: 'a test', key: 'test', seams }]);

function fixture(make: (frame: Frame) => Role, name: 'Skylord' | 'Warlord'): RoleFixture {
  const f = roleFixture(make, name);
  f.answer = () => true;
  return f;
}

/** A hit on a part as boss.damage is handed it: a weapon's own, or a tick of a status the weapon laid. */
const blow = (on: Enemy, amount: number, kind: EnemyHit['kind']): EnemyHit => ({ enemyId: on.id, amount, weapon: null, crit: false, ...(kind === undefined ? {} : { kind }) });

/** The frame's part of a hit on a part: its health is lowered, and its role is told with the hit. */
function land(f: RoleFixture, part: Enemy, amount: number, kind: EnemyHit['kind']): void {
  part.hp -= amount;
  f.role.hit!(f.state, f.ctx, f.fight, part, amount, blow(part, amount, kind));
}

const parts = (f: RoleFixture, name: string): Enemy[] => f.state.enemies.filter((e) => !e.gone && partName(e) === name);

describe('a tick of a status on a boss\'s part is damage and never a hit (BUILD-57 point 4)', () => {
  it('F1, a fallen block\'s target: a tick is told to no signature as a hit, and the bar is whole again; a weapon\'s own hit is told, of either kind, and so is a hit that names no kind', () => {
    const heard: number[] = [];
    const f = fixture(sky({
      landed: (_s, _c, _f, _b, block) => ({ target: { radiusL: block.r / 2 } }),
      struck: (_s, _c, _f, _body, _block, dealt) => {
        heard.push(dealt);
        return { breaks: false, openS: null };
      },
    }), 'Skylord');
    untilPhase(f, 'flight');
    expect(skylordOwn(f.fight).blocks).toHaveLength(1);
    const part = parts(f, BLOCK_PART)[0]!;
    expect(part.targetable).toBe(true);
    // A weapon's own hit, direct or of an area: told.
    land(f, part, 2, 'direct');
    land(f, part, 3, 'area');
    // A hit that names no kind (a sender before contract 2, a frame that hands none): told, as it was.
    part.hp -= 5;
    f.role.hit!(f.state, f.ctx, f.fight, part, 5);
    expect(heard).toEqual([2, 3, 5]);
    // A tick: no hit. The bar is whole again, the block lies.
    land(f, part, 7, 'status');
    land(f, part, 7, 'status');
    land(f, part, 7, 'status');
    expect(heard).toEqual([2, 3, 5]);
    expect(part.hp).toBe(part.maxHp);
    expect(skylordOwn(f.fight).blocks).toHaveLength(1);
    expect(parts(f, BLOCK_PART)).toHaveLength(1);
  });

  it('F2 and F3, the land\'s placed target: a tick rings nothing, in this window or a later one, and the bar is whole again; a weapon\'s own hit rings it', () => {
    let rung = 0;
    const spec: { at: Vec; radiusL: number; takes: boolean } = { at: { x: 0, y: 0 }, radiusL: R, takes: true };
    const f = fixture(war({
      clapper: () => spec,
      rung: () => {
        rung += 1;
        return true;
      },
    }), 'Warlord');
    spec.at = { x: f.fight.ring!.x + R, y: f.fight.ring!.y - R };
    tick(f);
    const part = parts(f, CLAPPER)[0]!;
    expect(warlordOwn(f.fight).clapper).toBe(part.id);
    expect(part.targetable).toBe(true);
    // A tick handed on its own tick: nothing rings, it stays a target, its bar is whole.
    land(f, part, 1, 'status');
    expect(rung).toBe(0);
    expect(part.hp).toBe(part.maxHp);
    expect(part.targetable).toBe(true);
    // The role's own look on the next tick finds nothing lost: the tick is not rung late.
    tick(f);
    expect(rung).toBe(0);
    // A weapon's own hit rings it, and it is no target for the rest of the tick.
    land(f, part, 1, 'direct');
    expect(rung).toBe(1);
    expect(part.targetable).toBe(false);
    // F3: the window after (the signature says it takes again): a tick that comes due in it rings nothing.
    tick(f);
    expect(part.targetable).toBe(true);
    land(f, part, 1, 'status');
    tick(f);
    expect(rung).toBe(1);
    expect(part.hp).toBe(part.maxHp);
  });

  it('STANDS AS BUILT, the standard: a card that sums damage is told a tick\'s damage as a weapon\'s', () => {
    const heard: { dealt: number; left: number }[] = [];
    let full = 0;
    const f = fixture(war({
      standard: (_s, _c, _f, body) => {
        full = body.maxHp / 2;
        return { radiusL: R, full, takes: true };
      },
      struck: (_s, _c, _f, _b, dealt, left) => {
        heard.push({ dealt, left });
        return null;
      },
    }), 'Warlord');
    until(f, () => parts(f, STANDARD).some((e) => e.targetable), 'the standard is planted and a target');
    const part = parts(f, STANDARD)[0]!;
    land(f, part, 2, 'direct');
    land(f, part, 3, 'status');
    expect(heard).toEqual([{ dealt: 2, left: full - 2 }, { dealt: 3, left: full - 2 - 3 }]);
    expect(part.hp).toBe(full - 2 - 3);
  });

  it.todo('through the real frame: boss.damage hands its hit to Role.hit (the boss agent\'s three calls in src/sim/boss/index.ts), so a tick of a real Bleed on the Ember Wyrm\'s slab and on the Bell Captain\'s clapper counts nothing');
});

// The same words of point 4 on the boss's own body: "Where a card ... asks for a hit made from a place, a
// status tick is none." Six signatures answer a hit on the boss's body by where the rider stands as it
// lands (the Hart's inside flank, the Owl's stripped side, the Matriarch's flank or back, the Mammoth's flank
// or rump, a hit in the first wolf's recovery, the sled's slash): the seam `hit` of beat.ts. A tick lands
// wherever he is, so told as a hit it would be a hit made from his place.
// PICK (BUILD-57 point 4 is headed THE PARTS and rules a part; its rule's own words name a card that "asks
// for a hit made from a place" and no body): a tick on the boss's own body is told to no signature's `hit`
// either. Health a tick takes is still the signature's by its `beat` (asked at every joint of the loop),
// and the Runner's spill, which goes by its health, counts it. Named to the lead with the hand-in.
describe('a tick of a status on the boss\'s own body is told to no signature as a hit (BUILD-57 point 4, its rule\'s words; the roles\' builder\'s pick)', () => {
  const roles = [
    ['Bombardier', bombardier],
    ['Marksman', marksman],
    ['Runner', runner],
    ['Skylord', skylord],
    ['Warlord', warlord],
  ] as const;
  for (const [name, make] of roles) {
    it(`the ${name}: on every tick of its first loops a weapon\'s own hit on its body is told to the signature\'s hit, a tick of a status never`, () => {
      const heard: number[] = [];
      const seams: BeatSeams = {
        hit: (_s, _c, _f, _b, dealt) => {
          heard.push(dealt);
          return null;
        },
      };
      const sign = { land: fightOf(name, false).land, role: name, name: 'a test', key: 'test', seams };
      const f = roleFixture((frame: Frame): Role => (make as (frame: Frame, signs: readonly unknown[]) => Role)(frame, [sign]), name);
      let told = 0;
      for (let k = 0; k < f.ctx.ticks(20); k += 1) {
        tick(f);
        const before = heard.length;
        f.role.hit!(f.state, f.ctx, f.fight, f.body, 7, blow(f.body, 7, 'status'));
        expect(heard.length, `tick ${k}: a tick of a status was told as a hit`).toBe(before);
        f.role.hit!(f.state, f.ctx, f.fight, f.body, 2, blow(f.body, 2, 'direct'));
        f.role.hit!(f.state, f.ctx, f.fight, f.body, 3, blow(f.body, 3, 'area'));
        f.role.hit!(f.state, f.ctx, f.fight, f.body, 5);
        if (heard.length > before) {
          expect(heard.slice(before)).toEqual([2, 3, 5]);
          told += 1;
        }
      }
      // The control: the seam is reached by a weapon's own hit on most ticks of the ride.
      expect(told).toBeGreaterThan(f.ctx.ticks(10));
    });
  }
});
