// WHAT THE TOUGHER TIER'S HEALTH AND DAMAGE REACH, AND WHAT THEY LEAVE (the lead's ruling of Dec 10, 2026,
// en36: "Health by each behaviours own line ... Damage and experience by tier2_dmg and tier2_xp for every
// tougher body. The 1.6 is used nowhere"; game-plan/BALANCE.md l.230). The ruling's own clauses stand in
// ./tier-health.test.ts (the floor reader's); this file holds the edges the cure met and the picks it took:
//  - a child of a body that came tougher takes the SHARE of health its parent came with, over the parent's
//    own whole (the tier's), and no more;
//  - a body with no line of the ruling keeps its class's health with the word on it: the flock of an event
//    (its behaviour holds no card) and every elite form (ENEMIES-behaviours.md l.186, "No additional tier
//    variant");
//  - the damage of a class asked for a tougher body is tier2_dmg times the same asked for a plain one or
//    for none; what a body's blast does to ANOTHER body is the class's own, whoever laid it.
// No number of the game is typed: every health, damage and level is the data's by its name. No test of this
// file is about the view: each bed is laid at the view of 1 by name.
import { describe, expect, it } from 'vitest';
import { enemyCardsByBehaviour, rosters } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import type { DamageClass, Enemy } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { tougher } from '../../../src/sim/enemies/reads';
import { VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

/** The time limit of a test of this file, in milliseconds: a made bed and a few births; no number of the game. */
const LIMIT_MS = 240_000;
/** The multiplier that changes nothing. */
const NO_GROWTH = 1;
/** The damage classes of the contract (DamageClass), by their words. */
const DAMAGE_CLASSES: readonly DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];
/** The places of a decimal two products of the same numbers agree to. */
const DIGITS = 9;

// A Summoner and a Splitter of the rosters, by their names (./tier-body.test.ts names the same).
const PRIEST = { land: 'LA4', name: 'Mirage Priest' };
const WRAITH = { land: 'LA4', name: 'Sand Wraith' };

const probe = makeBed(undefined, VIEW_OF_ONE);
const TIER = probe.data.number('tier2_from_level');
const hp = (bed: Bed, cls: string): number => bed.data.number(`hp_${cls.toLowerCase()}` as SettingName);

/** A bed at the view of 1 by name, its level the tier's first. */
function tierBed(): Bed {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.meta.level = { ...bed.state.meta.level, level: TIER };
  return bed;
}

/** A place far from the knight, the n-th of a column. */
const far = (bed: Bed, n: number) => ({ x: bed.state.rider.pos.x + bed.state.view.w, y: bed.state.rider.pos.y + n * bed.state.view.h });

/** A body asked of the module's own spawn, plain or with the word of the tier. */
function born(bed: Bed, land: string, name: string, form: 'regular' | 'event' | 'elite', n: number, hpMult: number, word: boolean): Enemy {
  return enemies.spawn(bed.state, bed.ctx, { body: bodyId(bed.data, land, name), form, pos: far(bed, n), hpMult, hp: null, slot: -1, ...(word ? { tougher: true as const } : {}) });
}

describe('a child of a body that came tougher', () => {
  it('takes the share of its class\'s health its parent came with, the parent\'s whole being its tier\'s: the same child as a plain parent\'s at the same multiplier', { timeout: LIMIT_MS }, () => {
    const growths = [NO_GROWTH, NO_GROWTH + probe.data.number('hp_clock_growth')];
    let n = 0;
    for (const hpMult of growths) {
      const bed = tierBed();
      const host = hostOf(bed.state, bed.ctx);
      const child = bodyId(bed.data, WRAITH.land, WRAITH.name);
      const own = bodyDef(bed.data, child, 'regular').hp;
      const plain = born(bed, PRIEST.land, PRIEST.name, 'regular', n++, hpMult, false);
      const tough = born(bed, PRIEST.land, PRIEST.name, 'regular', n++, hpMult, true);
      // The parents differ in health (the ruling's l.373: one class up), so the clause is of something.
      expect([tougher(plain), tougher(tough)]).toEqual([false, true]);
      expect(tough.maxHp).toBeGreaterThan(plain.maxHp);
      const ofPlain = host.spawnChild(child, far(bed, n++), plain)!;
      const ofTough = host.spawnChild(child, far(bed, n++), tough)!;
      expect([ofPlain, ofTough].every((c) => c !== null)).toBe(true);
      expect(ofPlain.maxHp, `x${hpMult}`).toBeCloseTo(own * hpMult, DIGITS);
      expect(ofTough.maxHp, `x${hpMult}`).toBeCloseTo(own * hpMult, DIGITS);
      expect(tougher(ofTough)).toBe(false);
    }
  });
});

describe('a body with no line of the ruling keeps its class\'s health with the word on it', () => {
  it('the flock of an event: a body of a behaviour that holds no card, asked tougher, is born with what the same body asked plain is', { timeout: LIMIT_MS }, () => {
    const bed = tierBed();
    let seen = 0;
    let n = 0;
    for (const land of rosters) {
      for (const body of land.bodies) {
        const role = body.fields['Behaviour']?.raw;
        if (role === undefined || enemyCardsByBehaviour[role] !== undefined || body.fields['Stats']?.classes?.['health']?.class === 'Elite') continue;
        seen++;
        const plain = born(bed, land.code, body.name, 'event', n++, NO_GROWTH, false);
        const tough = born(bed, land.code, body.name, 'event', n++, NO_GROWTH, true);
        expect([tougher(tough), tough.maxHp, tough.hp, tough.hpClass], `${land.code} ${body.name} (${role})`).toEqual([true, plain.maxHp, plain.hp, plain.hpClass]);
        expect(plain.maxHp).toBe(hp(bed, plain.hpClass));
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('an elite form: of every body of the rosters that has one, the health of the tier is the elite\'s own', { timeout: LIMIT_MS }, () => {
    const bed = tierBed();
    let seen = 0;
    let moved = 0;
    for (const land of rosters) {
      for (const body of land.bodies) {
        if (body.fields['Stats']?.classes?.['health']?.class === 'Elite') continue;
        const id = bodyId(bed.data, land.code, body.name);
        const regular = bodyDef(bed.data, id, 'regular');
        if (regular.hpTough !== regular.hp) moved++;
        let elite;
        try { elite = bodyDef(bed.data, id, 'elite'); } catch { continue; }
        seen++;
        expect(elite.hpTough, `${land.code} ${body.name}`).toBe(elite.hp);
      }
    }
    expect(seen).toBeGreaterThan(0);
    // The regulars' moves: the clause is of something.
    expect(moved).toBeGreaterThan(0);
  });
});

describe('the damage of a class, asked for a body', () => {
  it('for a tougher body tier2_dmg times the class\'s own; for a plain body, and for none, the class\'s own', { timeout: LIMIT_MS }, () => {
    const bed = tierBed();
    const host = hostOf(bed.state, bed.ctx);
    const plain = born(bed, WRAITH.land, WRAITH.name, 'regular', 0, NO_GROWTH, false);
    const tough = born(bed, WRAITH.land, WRAITH.name, 'regular', 1, NO_GROWTH, true);
    const share = bed.data.number('tier2_dmg');
    expect(share).toBeGreaterThan(NO_GROWTH);
    for (const cls of DAMAGE_CLASSES) {
      const own = host.raw(cls);
      expect(own, cls).toBeGreaterThan(0);
      expect(host.raw(cls, plain), cls).toBe(own);
      expect(host.raw(cls, tough), cls).toBeCloseTo(own * share, DIGITS);
    }
  });

  it('what a body does to another body is the class\'s own: a tougher body\'s hurt of a body lands what a plain body\'s does', { timeout: LIMIT_MS }, () => {
    const bed = tierBed();
    const host = hostOf(bed.state, bed.ctx);
    const by = [born(bed, WRAITH.land, WRAITH.name, 'regular', 0, NO_GROWTH, false), born(bed, WRAITH.land, WRAITH.name, 'regular', 1, NO_GROWTH, true)];
    expect(by.map(tougher)).toEqual([false, true]);
    for (const cls of DAMAGE_CLASSES) {
      const landed = by.map((b, i) => {
        // A struck body with health to spare: the hit lands whole.
        const struck = born(bed, PRIEST.land, PRIEST.name, 'regular', 2 + i, host.raw(cls, by[1]!) + NO_GROWTH, false);
        const before = struck.hp;
        host.hurt(struck, cls, b);
        return before - struck.hp;
      });
      expect(landed[0], cls).toBe(host.raw(cls));
      expect(landed[1], cls).toBe(landed[0]);
    }
  });
});
