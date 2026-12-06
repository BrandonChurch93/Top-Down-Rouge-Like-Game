// BUILD-57 point 4, "A TICK IS DAMAGE AND NEVER A HIT", THROUGH THE REAL BOSS MODULE (src/sim/boss/index.ts):
// boss.damage hands its hit to Role.hit, so a tick of a status (the contract's `kind: 'status'`, the weapons'
// dotTick) on a land's real target counts nothing, and a weapon's own hit on the same target, on the same
// tick's standing, counts. The role's side, with a signature of the test's own, is tests/sim/boss/
// tick-no-hit.test.ts; this file is the case it left to do, on the two cards that named the fault:
//   F1  the Ember Wyrm's cracked slab (boss-cards/LA6-ashen-citadel.md l.107 "breaks after 3 hits from the
//       rider's weapons"; src/sim/boss/skylord-la6.ts counts them in `hotSlabOwn(fight).slabs[].hits`);
//   F2  the Bell-Captain's clapper (boss-cards/LA3-blighted-mire.md l.142 "hit its clapper from inside its
//       circle with any weapon"; src/sim/boss/warlord-la3.ts says it in `clapperOwn(fight).rung`).
// The owners' state is read through what they export. No number of the game is typed here: the land of a
// card is found by the key its signature lays, and SHARE and TICKS are the test's own.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop). No number of the game.
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });
import { levels } from '../../../src/data/index';
import type { Enemy, EnemyHit } from '../../../src/sim/contract/index';
import { boss } from '../../../src/sim/boss/index';
import type { RoleName } from '../../../src/sim/boss/role';
import { skylordOwn } from '../../../src/sim/boss/skylord';
import { HOT_SLAB_KEY, hotSlabOwn } from '../../../src/sim/boss/skylord-la6';
import { warlordOwn } from '../../../src/sim/boss/warlord';
import { EMPTY_BANK_CLAPPER_KEY, bankPlaces, clapperOwn } from '../../../src/sim/boss/warlord-la3';
import { TEST_WEAPON, bossFixture, enter, rideTo, tick } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/** The share of a target's whole health one hit of the test takes: small, so that no count of them fells it. Not of the game. */
const SHARE = 1 / 64;
/** How many ticks of a status the test lays on a target: more than any count of hits a card asks. Not of the game. */
const TICKS = 16;

/** The real fight of a role, plain form, in the land whose signature lays its state under a key. */
function fightWith(role: RoleName, key: string): { f: BossFixture; body: Enemy } {
  for (const land of levels) {
    if (!land.levels.some((lv) => lv.fights.some((x) => x.role === role && !x.strongerForm))) continue;
    const where = fightOf(role, false, land.number);
    const f = bossFixture({ level: where.level });
    const body = enter(f, where.fight);
    if (Object.hasOwn(f.state.boss!.own, key)) return { f, body };
  }
  throw new Error(`no land's ${role} lays a state under ${key}`);
}

/** A hit on a target as boss.damage is handed it: a weapon's own, or a tick of a status the weapon laid. */
function land(f: BossFixture, on: Enemy, kind: NonNullable<EnemyHit['kind']>): void {
  boss.damage(f.state, f.ctx, on, { enemyId: on.id, amount: on.maxHp * SHARE, weapon: TEST_WEAPON, crit: false, kind });
}

/** The fight is played until a thing holds; it throws where it never does (a test must not hang). */
function play(f: BossFixture, holds: () => boolean, what: string): void {
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (holds()) return;
    tick(f);
  }
  throw new Error(`never reached: ${what}`);
}

describe('a tick of a status on a land\'s real target is damage and never a hit, through the real boss module (BUILD-57 point 4)', () => {
  it('F1, the Ember Wyrm\'s cracked slab: ticks of a status count no hit, the slab lies and its bar is whole; a weapon\'s own hits then count one each and break it at the card\'s count', () => {
    const { f } = fightWith('Skylord', HOT_SLAB_KEY);
    const fight = () => f.state.boss!;
    const need = f.data.number('ember_wyrm.slab_break_hits');
    expect(TICKS).toBeGreaterThan(need);
    const target = (): { slab: { block: number; hits: number }; part: Enemy } | undefined => {
      for (const slab of hotSlabOwn(fight()).slabs) {
        const block = skylordOwn(fight()).blocks.find((b) => b.id === slab.block);
        const part = block === undefined ? undefined : f.state.enemies.find((e) => e.id === block.part && !e.gone && e.targetable);
        if (part !== undefined) return { slab, part };
      }
      return undefined;
    };
    play(f, () => target() !== undefined, 'a cracked slab lies with a body a weapon reaches');
    const { slab, part } = target()!;
    const lies = () => hotSlabOwn(fight()).slabs.some((s) => s.block === slab.block);
    const hits = () => hotSlabOwn(fight()).slabs.find((s) => s.block === slab.block)?.hits;
    expect(hits()).toBe(0);
    for (let k = 0; k < TICKS; k++) land(f, part, 'status');
    expect(hits()).toBe(0);
    expect(lies()).toBe(true);
    expect(part.gone).toBe(false);
    expect(part.hp).toBe(part.maxHp);
    // A weapon's own hit, on the same tick: each counts one, and the card's count breaks the slab.
    for (let k = 1; k < need; k++) {
      land(f, part, k % 2 === 0 ? 'area' : 'direct');
      expect(hits()).toBe(k);
      // A tick between two hits adds nothing.
      land(f, part, 'status');
      expect(hits()).toBe(k);
    }
    land(f, part, 'direct');
    expect(lies()).toBe(false);
  });

  it('F2, the Bell-Captain\'s clapper: in its open window, the knight inside its circle, a tick of a status rings nothing and its bar is whole; a weapon\'s own hit in the same window rings it', () => {
    const { f } = fightWith('Warlord', EMPTY_BANK_CLAPPER_KEY);
    const fight = () => f.state.boss!;
    const part = (): Enemy | undefined => f.state.enemies.find((e) => e.id === warlordOwn(fight()).clapper && !e.gone && e.targetable);
    const open = () => clapperOwn(fight()).window > f.state.clock.tick && part() !== undefined;
    play(f, open, 'the clapper\'s window is open');
    const banks = bankPlaces(f.ctx, fight());
    rideTo(f, banks[banks.length - 1]!);
    const clapper = part()!;
    for (let k = 0; k < TICKS && open(); k++) {
      land(f, clapper, 'status');
      // The role reads the clapper when it next looks: nothing is rung late.
      tick(f);
      rideTo(f, banks[banks.length - 1]!);
      expect(clapperOwn(fight()).rung).toBe(false);
      expect(clapper.hp).toBe(clapper.maxHp);
    }
    // The window still stands open, the knight still inside: the same standing a weapon's hit rings in.
    expect(open()).toBe(true);
    land(f, clapper, 'direct');
    tick(f);
    expect(clapperOwn(fight()).rung).toBe(true);
  });
});
