// A TOUGHER BODY TAKES NOTHING OF HEALTH, OF DAMAGE BY TOUCH OR OF EXPERIENCE (the row O35 of the keeper's
// list; the lead's ruling of Dec 7, 2026, 9:22 AM MT, reading (a), as src/sim/enemies/index.ts says it at the
// PICK over guardHalfOf: "a tougher body takes what its cards change and nothing of health, damage or
// experience; `tier2_hp`, `tier2_dmg` and `tier2_xp` are read by no rule"). The tier is a word of the body
// (./tier-body.test.ts); this file holds what that word does NOT move: for every regular body of the rosters,
// asked for tougher on a level of the tier, the health, the health class, the contact class and the
// experience its death leaves are those of the same body asked for plain.
//
// NOT HELD HERE, and why:
//  - THE WAR BANNER. game-plan/BALANCE.md l.194 ("Medium (Heavy 110 in its tougher form)") stands against
//    l.230 ("one health class up per behaviour card") and against reading (a): that is the open half of the
//    row, with the planner as the keeper's O1772, and the word on it is the lead's. The bodies of the War
//    Banner are left out of every test of this file; neither line is held or denied by it.
//  - The Splitter's child, the one card that names a class of the tier (ENEMIES-behaviours.md l.347): held
//    by ./tier-body.test.ts ("a Small Child asked for with the word is born with it and with its class's
//    health").
//  - The coin a body carries: drawn at each birth from the stream `gold.carrier`, so two births differ by
//    the draw and not by the tier.
//
// The bed is the contract's fixture with the real enemies and the real field (the field lays the gem, by the
// class of the body it is handed), at the view of one by name. No number of the game is typed: the bodies
// are the rosters', the levels the setting's and the view's, the health and the experience the settings'.
import { describe, expect, it } from 'vitest';
import { roleCaps, rosters } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { DataId, Enemy, Fixture } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, enemies } from '../../../src/sim/enemies/index';
import { tougher } from '../../../src/sim/enemies/reads';
import { field } from '../../../src/sim/field/index';
import { VIEW_OF_ONE } from './driver';

/** The time limit of a test of this file, in milliseconds: a few made beds and no step; no number of the game. */
const LIMIT_MS = 240_000;

/** A body's health asked as its class has it: the multiplier that changes nothing (the driver's own default). */
const NO_GROWTH = 1;

/** The class word of a named elite in the rosters: a body of it is no regular. */
const ELITE = 'Elite';

/** The behaviour left out of this file (the head words say why). */
const BANNER = 'War Banner';

interface Regular { land: string; name: string; role: string }

/** Every body of the rosters that is no named elite: its land, its name, its behaviour. */
const ALL_REGULARS: Regular[] = rosters.flatMap((land) => land.bodies
  .filter((body) => body.fields['Stats']?.classes?.['health']?.class !== ELITE)
  .map((body) => ({ land: land.code, name: body.name, role: body.fields['Behaviour']?.raw ?? '' })));

/** The regular bodies this file holds: all but the War Banner's. */
const REGULARS: Regular[] = ALL_REGULARS.filter((body) => body.role !== BANNER);

/** The real enemies and the real field on one state, at the view of one. */
function makeBed(): Fixture {
  return makeFixture({ start: { fieldZoomStart: VIEW_OF_ONE }, modules: { enemies, field } });
}

/** The levels of the tier a bed is laid on: its first, the late mix cap's, and the one after it. */
function tierLevels(bed: Fixture): number[] {
  const cap = roleCaps().capstoneLevels.from;
  return [bed.data.number('tier2_from_level'), cap, cap + 1];
}

function onLevel(bed: Fixture, level: number): Fixture {
  bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

/**
 * The multipliers a body is asked with: the one that changes nothing, and the clock's at the end of a level
 * (BALANCE.md l.238, "1 + hp_clock_growth x (time / level length)", at the whole length).
 */
function growths(bed: Fixture): number[] {
  return [NO_GROWTH, NO_GROWTH + bed.data.number('hp_clock_growth')];
}

/** A body asked at the bed's one place: plain, or with the word of the tier. */
function born(bed: Fixture, body: DataId, hpMult: number, word: boolean): Enemy {
  const pos = { x: bed.state.rider.pos.x + bed.state.view.w, y: bed.state.rider.pos.y };
  return enemies.spawn(bed.state, bed.ctx, { body, form: 'regular', pos, hpMult, hp: null, slot: -1, ...(word ? { tougher: true } : {}) });
}

/** The same body asked twice at one place and one multiplier: plain, and with the word of the tier. */
function pair(bed: Fixture, body: DataId, hpMult: number): { plain: Enemy; tough: Enemy } {
  return { plain: born(bed, body, hpMult, false), tough: born(bed, body, hpMult, true) };
}

/** What the rider's kill of a body leaves of experience: the gems the field lays at it, each by what it holds. */
function gemsOfKill(bed: Fixture, e: Enemy): { xp: number; tier: number }[] {
  bed.state.field.gems.length = 0;
  enemies.kill(bed.state, bed.ctx, e.id, bed.state.meta.start.loadout.starter);
  return bed.state.field.gems.map((gem) => ({ xp: gem.xp, tier: gem.tier }));
}

const setting = (bed: Fixture, name: string): number => bed.data.number(name as SettingName);

describe('the tougher tier moves nothing of health, of the touch or of experience (reading (a) of the lead\'s ruling of Dec 7, 2026)', () => {
  it('the data: the rosters hold regular bodies, of more than one health class, and bodies of the War Banner, which this file leaves out', { timeout: LIMIT_MS }, () => {
    const bed = makeBed();
    expect(REGULARS.length).toBeGreaterThan(0);
    expect(ALL_REGULARS.length).toBeGreaterThan(REGULARS.length);
    for (const body of REGULARS) expect(body.role, `${body.land} ${body.name}`).not.toBe('');
    const classes = new Set(REGULARS.map((body) => bodyDef(bed.data, bodyId(bed.data, body.land, body.name), 'regular').hpClass));
    expect(classes.size).toBeGreaterThan(1);
    expect(classes.has(ELITE)).toBe(false);
  });

  it('the health: on every level of the tier a tougher body is born with the class, the health and the whole health of the same body asked plain, which are its class\'s own', { timeout: LIMIT_MS }, () => {
    for (const level of tierLevels(makeBed())) {
      const bed = onLevel(makeBed(), level);
      for (const body of REGULARS) {
        const id = bodyId(bed.data, body.land, body.name);
        for (const hpMult of growths(bed)) {
          const { plain, tough } = pair(bed, id, hpMult);
          const at = `level ${level}, ${body.land} ${body.name} (${body.role}), x${hpMult}`;
          expect([tougher(plain), tougher(tough)], at).toEqual([false, true]);
          expect([tough.hpClass, tough.maxHp, tough.hp], at).toEqual([plain.hpClass, plain.maxHp, plain.hp]);
          expect(tough.maxHp, at).toBe(setting(bed, `hp_${tough.hpClass.toLowerCase()}`) * hpMult);
        }
      }
    }
  });

  it('the touch and the size: a tougher body carries the contact class and the two radii of the same body asked plain', { timeout: LIMIT_MS }, () => {
    for (const level of tierLevels(makeBed())) {
      const bed = onLevel(makeBed(), level);
      for (const body of REGULARS) {
        const id = bodyId(bed.data, body.land, body.name);
        const { plain, tough } = pair(bed, id, NO_GROWTH);
        const at = `level ${level}, ${body.land} ${body.name} (${body.role})`;
        expect(tougher(tough), at).toBe(true);
        expect([tough.contactClass, tough.radius, tough.hurtRadius], at).toEqual([plain.contactClass, plain.radius, plain.hurtRadius]);
        expect(tough.contactClass, at).toBe(bodyDef(bed.data, id, 'regular').contactClass);
      }
    }
  });

  it('the experience: the rider\'s kill of a tougher body leaves the gem of the same body asked plain, the one of its class', { timeout: LIMIT_MS }, () => {
    for (const level of tierLevels(makeBed())) {
      const bed = onLevel(makeBed(), level);
      for (const body of REGULARS) {
        const id = bodyId(bed.data, body.land, body.name);
        const at = `level ${level}, ${body.land} ${body.name} (${body.role})`;
        // Each is born and killed alone, the plain one first: a body whose death strikes its neighbours (a
        // Sapper's blast) would else fell the other before the rider's kill of it.
        const ofPlain = gemsOfKill(bed, born(bed, id, NO_GROWTH, false));
        const tough = born(bed, id, NO_GROWTH, true);
        expect(tougher(tough), at).toBe(true);
        const ofTough = gemsOfKill(bed, tough);
        expect(ofTough, at).toEqual(ofPlain);
        expect(ofTough.map((gem) => gem.xp), at).toEqual([setting(bed, `xp_${tough.hpClass.toLowerCase()}`)]);
      }
    }
  });
});
