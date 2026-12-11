// THE TOUGHER TIER: HEALTH BY EACH BEHAVIOUR'S OWN LINE, DAMAGE AND EXPERIENCE BY THE TIER'S TWO SETTINGS (the
// rows O35 and O2004 of the keeper's list). The lead's ruling of Dec 10, 2026 (en36), as the enemies' builder's
// mail of Dec 10, 2026, 5:59 PM MT quotes it: "Health by each behaviours own line: l.88, l.137, l.212, l.250,
// l.287, l.373, l.421, l.447 go up one class; l.175, l.325, l.473, l.500 keep theirs; l.395 I read as the
// caster alone taking the health and cooldown of Raise (l.373), the ring unchanged ... Damage and experience
// by tier2_dmg and tier2_xp for every tougher body. The 1.6 is used nowhere." (the lines are those of
// game-plan/ENEMIES-behaviours.md), and his en35: "build it at the spawn from the settings of the data ...
// with ONE setting that undoes it". The plan: game-plan/BALANCE.md l.226 to l.230 ("Variants, as multipliers
// on the base row": the tougher tier's health "one health class up per behaviour card (Fodder to Light, Light
// to Medium, Medium to Heavy); the model's x1.6 is a stand-in", its damage x1.25, its experience x1.5).
// This file held reading (a) of Dec 7, 2026 until that ruling (a tougher body born as the same body asked
// plain); the ruling turns it. The tier is a word of the body (./tier-body.test.ts): every body here is asked
// of the enemies' own spawn, plain or with the word, on a level of the tier.
//
// ONE CLAUSE A LINE OF THE PLAN, thirteen of the health; then the damage (the touch, the strikes), the
// experience, what stays, and the setting that undoes it.
//
// PICKS (the enemies' builder's and this file's; each is undone in the clause that holds it):
//  - The touch's class and the two radii stay the plain body's (the enemies' builder's pick; the ruling names
//    neither). To undo: the clause "the touch's class and the size".
//  - The setting that undoes it is tier2_from_level itself (the enemies' builder's pick): laid past the last
//    level of the lands, the director asks for no tougher body. To undo: the last clause.
//  - "Damage ... by tier2_dmg" is read as every hurt of the body to the knight, each the same body's asked
//    plain times the setting ("multipliers on the base row"): its touch, as the rider's own module lands it
//    (the event riderHit of a contact), and the strikes of its behaviour's own cards (Hazard.raw). To undo
//    either half: its clause.
//  - "Experience by tier2_xp" is read on the base row too: what the kill of a tougher body leaves is what the
//    same body asked plain leaves, times the setting, and not the gem of the class one up. To undo: the
//    experience's clause asks the class one up.
//  - The word Enemy.hpClass of a tougher body is held by no clause: the ruling moves the health, and where the
//    cure keeps the class it was born of is the cure's.
//
// NOT HELD HERE, and why:
//  - The Carrion Crow-Swarm's health and damage: its card (l.121, "Tougher flock uses the stage's tougher
//    recolour but same strike") is no line of the ruling, it flies (no touch lands in this bed) and its
//    sweep is no hazard of its own body. Its experience and its size are held with every other body's.
//  - A strike this bed does not bring about: the War Banner's Rally and the Summoner's Raise hurt nobody
//    (their hazards carry no damage), the Plunderer's Back Kick is not provoked by a knight who stands. The
//    touch of each is held.
//  - The strikes of a land rule a body carries (Lingering Bile, Shatter Shards) and the Dead Fuse, which hurts
//    enemies alone: no card of the body's own behaviour line; and what a strike of a tougher body does to
//    another body.
//  - The Splitter's child, the one card that names a class of the tier (l.347): held by ./tier-body.test.ts.
//  - The coin a body carries: drawn at each birth from the stream `gold.carrier`, so two births differ by
//    the draw and not by the tier.
//
// The beds are the contract's fixture at the view of one by name: the real enemies and the real field (the
// field lays the gem), and for the touch the real rider beside them. No number of the game is typed: the
// bodies are the rosters', the classes and their order the plan's table of the data, each line's two classes
// the words of its card, the levels the setting's and the view's, the health, the damage and the experience
// the settings'.
import { describe, expect, it } from 'vitest';
import { enemyCards, enemyCardsByBehaviour, levels, roleCaps, rosters } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { DataId, Enemy, Fixture, SimData } from '../../../src/sim/contract/index';
import { taughtBodies, tierOfArrival, tierPlan } from '../../../src/sim/director/index';
import { bodyDef, bodyId, enemies } from '../../../src/sim/enemies/index';
import { tougher } from '../../../src/sim/enemies/reads';
import { field } from '../../../src/sim/field/index';
import { rider } from '../../../src/sim/rider/index';
import { VIEW_OF_ONE } from './driver';

/** The time limit of a test of this file, in milliseconds: made beds and a few seconds of steps; no number of the game. */
const LIMIT_MS = 240_000;

/** A body's health asked as its class has it: the multiplier that changes nothing (the driver's own default). */
const NO_GROWTH = 1;

/** The places after the point to which two reckonings of one product agree: a measure of the test, no number of the game. */
const DIGITS = 9;

/** The class word of a named elite in the rosters: a body of it is no regular. */
const ELITE = 'Elite';

/** Where the bodies of a strike's bed stand from the knight, in shares of the view's width: places of the test. */
const SPREAD = [0, 1 / 8, 1 / 4, 1 / 2];

/** The word of the rider's module for a hit by a body's touch. */
const CONTACT = 'contact';

interface Regular { land: string; name: string; role: string }

/** Every body of the rosters that is no named elite: its land, its name, its behaviour. */
const REGULARS: Regular[] = rosters.flatMap((land) => land.bodies
  .filter((body) => body.fields['Stats']?.classes?.['health']?.class !== ELITE)
  .map((body) => ({ land: land.code, name: body.name, role: body.fields['Behaviour']?.raw ?? '' })));

const sayOf = (body: Regular): string => `${body.land} ${body.name}`;

/**
 * The thirteen lines of game-plan/ENEMIES-behaviours.md the ruling names, each by the card it is the Changes
 * of, with the ruling's word on it: `up` (one class up), `keeps`, or `as` another card's line (l.395).
 */
interface Ruled { line: string; card: string; ruled: 'up' | 'keeps'; as?: string }
const RAISE = 'Raise, Summoner';
const RULED: Ruled[] = [
  { line: 'l.88', card: 'Hook, Swarmer', ruled: 'up' },
  { line: 'l.137', card: 'Cut-in, Pack Flanker', ruled: 'up' },
  { line: 'l.175', card: 'Shield Shove, Heavy Shieldbearer', ruled: 'keeps' },
  { line: 'l.212', card: 'Ram, Telegraphed Charger', ruled: 'up' },
  { line: 'l.250', card: 'Single Bolt, Skirmisher', ruled: 'up' },
  { line: 'l.287', card: 'Lit Fuse, Sapper', ruled: 'up' },
  { line: 'l.325', card: 'Shell Snap, Splitter', ruled: 'keeps' },
  { line: 'l.373', card: RAISE, ruled: 'up' },
  { line: 'l.395', card: 'Fairy-ring Raise, LA7 Ring-Weaver', ruled: 'up', as: RAISE },
  { line: 'l.421', card: 'Rally, War Banner', ruled: 'up' },
  { line: 'l.447', card: 'Dive, Flier', ruled: 'up' },
  { line: 'l.473', card: 'Erupt, Burrower', ruled: 'keeps' },
  { line: 'l.500', card: 'Back Kick, Plunderer', ruled: 'keeps' },
];

/** The words of a card's heading: its attack before the comma, whose it is after it. */
const SPLIT = ', ';
const attackOf = (heading: string): string => heading.slice(0, heading.indexOf(SPLIT));
const whoseOf = (heading: string): string => heading.slice(heading.indexOf(SPLIT) + SPLIT.length);

/** The Changes of a card, in the plan's own words. */
function changesOf(heading: string): string {
  const raw = enemyCards.find((card) => card.heading === heading)?.fields['Changes']?.raw;
  if (raw === undefined) throw new Error(`The data holds no Changes of the card "${heading}"`);
  return raw;
}

/** The two shapes of a line that names the tier's health class, and the words every such line begins with. */
const TIER_WORDS = 'Tougher tier';
const GOES_UP = /^Tougher tier (\w+) to (\w+)/;
const STAYS = /^Tougher tier stays (\w+)/;

/** The class a line's card names for the plain body and the one it names for the tougher body. */
function classesOf(row: Ruled): { from: string; to: string } {
  const raw = changesOf(row.card);
  if (row.as !== undefined) {
    // l.395: "Tougher tier keeps the ring and changes only caster health and cooldown as Raise".
    if (!raw.startsWith(TIER_WORDS) || !raw.includes(`as ${attackOf(row.as)}`)) throw new Error(`The card "${row.card}" does not send its tier to "${row.as}": "${raw}"`);
    return classesOf(RULED.find((other) => other.card === row.as)!);
  }
  const up = GOES_UP.exec(raw);
  if (up) return { from: up[1]!, to: up[2]! };
  const stays = STAYS.exec(raw);
  if (stays) return { from: stays[1]!, to: stays[1]! };
  throw new Error(`The card "${row.card}" names no class of the tougher tier: "${raw}"`);
}

/**
 * The regular bodies of a line: the one body a card is named for (l.395, the Ring-Weaver), else every body
 * of the card's behaviour that no other line of the ruling is named for.
 */
function bodiesOf(row: Ruled): Regular[] {
  const whose = whoseOf(row.card);
  const named = REGULARS.filter((body) => sayOf(body) === whose);
  if (named.length > 0) return named;
  const others = RULED.map((other) => whoseOf(other.card));
  return REGULARS.filter((body) => body.role === whose && !others.includes(sayOf(body)));
}

/** The health classes of the enemies in the order of the plan's table (game-plan/BALANCE.md l.170 to l.177). */
function classWords(data: SimData): string[] {
  const table = data.tables.firstRun['enemies']?.tables.find((t) => t.header.includes('Class') && t.header.includes('Typical speed'));
  if (!table) throw new Error('The data holds no class table of the enemies');
  return table.rows.map((row) => row['Class']!.raw.split(' ')[0]!);
}

/** The class one up: the next row of the table. */
function upOf(data: SimData, cls: string): string {
  const words = classWords(data);
  const up = words[words.indexOf(cls) + 1];
  if (!words.includes(cls) || up === undefined) throw new Error(`The class table holds no class over "${cls}"`);
  return up;
}

/** The real enemies and the real field on one state, at the view of one; the real rider too where asked. */
function makeBed(withRider = false, data?: SimData): Fixture {
  return makeFixture({ start: { fieldZoomStart: VIEW_OF_ONE }, modules: { enemies, field, ...(withRider ? { rider } : {}) }, ...(data ? { data } : {}) });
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

/** A body asked of the enemies' spawn at a place: plain, or with the word of the tier. */
function bornAt(bed: Fixture, body: DataId, pos: { x: number; y: number }, hpMult: number, word: boolean): Enemy {
  return enemies.spawn(bed.state, bed.ctx, { body, form: 'regular', pos, hpMult, hp: null, slot: -1, ...(word ? { tougher: true } : {}) });
}

/** A body asked at the bed's one far place. */
function born(bed: Fixture, body: DataId, hpMult: number, word: boolean): Enemy {
  return bornAt(bed, body, { x: bed.state.rider.pos.x + bed.state.view.w, y: bed.state.rider.pos.y }, hpMult, word);
}

/** The same body asked twice at one place and one multiplier: plain, and with the word of the tier. */
function pair(bed: Fixture, body: DataId, hpMult: number): { plain: Enemy; tough: Enemy } {
  return { plain: born(bed, body, hpMult, false), tough: born(bed, body, hpMult, true) };
}

/** What the rider's kill of a body leaves of experience: the gems the field lays at it, each by what it holds. */
function gemsOfKill(bed: Fixture, e: Enemy): number[] {
  bed.state.field.gems.length = 0;
  enemies.kill(bed.state, bed.ctx, e.id, bed.state.meta.start.loadout.starter);
  return bed.state.field.gems.map((gem) => gem.xp);
}

/** The steps a bed is given for a touch or a strike to come: the time a far body is kept, the setting's. */
const stepsOf = (bed: Fixture): number => bed.ctx.ticks(bed.data.number('despawn_far_delay_s'));

/**
 * The first touch of a body on the knight, as the rider's own module lands it: a bed of its own on a level,
 * the body asked at his place and held there (it stands where it is put), the enemies moved and his hits
 * taken tick by tick. Null where no touch lands in the bed's steps.
 */
function touchOf(level: number, body: DataId, word: boolean): { class: string; raw: number } | null {
  const bed = onLevel(makeBed(true), level);
  const e = bornAt(bed, body, { ...bed.state.rider.pos }, NO_GROWTH, word);
  e.slowMult = 0;
  for (let i = stepsOf(bed); i > 0; i--) {
    bed.state.clock.tick += 1;
    enemies.move(bed.state, bed.ctx);
    rider.takeHits(bed.state, bed.ctx);
    enemies.cleanUp(bed.state, bed.ctx);
    for (const ev of bed.ctx.takeEvents()) if (ev.type === 'riderHit' && ev.attack === CONTACT && ev.from === e.id) return { class: ev.class, raw: ev.raw };
  }
  return null;
}

/**
 * The strikes of a body's own cards, as its hazards carry them: a bed of its own on a level, the body asked
 * at each place of SPREAD beside a knight who stands, the enemies moved tick by tick. By the attack and its
 * class, the damage of the first hazard of each that hurts.
 */
function strikesOf(level: number, body: Regular, word: boolean): Map<string, number> {
  const bed = onLevel(makeBed(), level);
  const id = bodyId(bed.data, body.land, body.name);
  const at = bed.state.rider.pos;
  const ids = SPREAD.map((share) => bornAt(bed, id, { x: at.x + share * bed.state.view.w, y: at.y }, NO_GROWTH, word).id);
  // The cards of the body's own: its behaviour's regular ones, and one named for the body itself.
  const cards = (enemyCardsByBehaviour[body.role] ?? []).map((i) => enemyCards[i]!.heading)
    .filter((heading) => whoseOf(heading) === body.role || whoseOf(heading) === sayOf(body)).map(attackOf);
  const seen = new Map<string, number>();
  for (let i = stepsOf(bed); i > 0; i--) {
    bed.state.clock.tick += 1;
    enemies.move(bed.state, bed.ctx);
    for (const h of bed.state.hazards) {
      const key = `${h.attack}, ${h.class}`;
      if (ids.includes(h.ownerId) && cards.includes(h.attack) && h.raw !== undefined && h.raw > 0 && !seen.has(key)) seen.set(key, h.raw);
    }
    enemies.cleanUp(bed.state, bed.ctx);
    bed.ctx.takeEvents();
  }
  return seen;
}

const setting = (bed: Fixture, name: string): number => bed.data.number(name as SettingName);
const healthOf = (bed: Fixture, cls: string): number => setting(bed, `hp_${cls.toLowerCase()}`);

describe('the tougher tier: the data the ruling stands on', () => {
  it('every card of the ruling names its classes, every regular body of a behaviour with cards stands under one line, and the tier\'s two settings move something', { timeout: LIMIT_MS }, () => {
    const bed = makeBed();
    const words = classWords(bed.data);
    for (const row of RULED) {
      const { from, to } = classesOf(row);
      expect([words.includes(from), words.includes(to)], `${row.line}, ${row.card}`).toEqual([true, true]);
      expect(bodiesOf(row).length, `${row.line}, ${row.card}`).toBeGreaterThan(0);
    }
    // One line a body, and none left out but a body of a behaviour that holds no cards of its own (the flock of an event).
    const held = RULED.flatMap((row) => bodiesOf(row).map(sayOf));
    expect(new Set(held).size).toBe(held.length);
    const left = REGULARS.filter((body) => !held.includes(sayOf(body)));
    expect(left.length).toBeLessThan(REGULARS.length);
    for (const body of left) expect(enemyCardsByBehaviour[body.role], sayOf(body)).toBeUndefined();
    expect(setting(bed, 'tier2_dmg')).toBeGreaterThan(NO_GROWTH);
    expect(setting(bed, 'tier2_xp')).toBeGreaterThan(NO_GROWTH);
  });
});

describe('the health of a tougher body, by its behaviour\'s own line (the lead\'s ruling of Dec 10, 2026; "The 1.6 is used nowhere")', () => {
  for (const row of RULED) {
    const what = row.ruled === 'keeps'
      ? 'a tougher body keeps the health of its own class, as the same body asked plain'
      : 'a tougher body is born with the whole health of the class one up, the plain body with its own class\'s';
    const as = row.as === undefined ? '' : ` (the caster as ${attackOf(row.as)})`;
    it(`${row.line}, ${row.card}${as}: ${what}`, { timeout: LIMIT_MS }, () => {
      const probe = makeBed();
      const { from, to } = classesOf(row);
      // The card's words and the ruling's say one thing: the class one up of the plan's table, or the same class.
      expect(to, `${row.card}: "${changesOf(row.card)}"`).toBe(row.ruled === 'keeps' ? from : upOf(probe.data, from));
      if (row.ruled === 'up') expect(healthOf(probe, to)).toBeGreaterThan(healthOf(probe, from));
      const bodies = bodiesOf(row);
      expect(bodies.length).toBeGreaterThan(0);
      for (const level of tierLevels(probe)) {
        const bed = onLevel(makeBed(), level);
        for (const body of bodies) {
          const id = bodyId(bed.data, body.land, body.name);
          expect(bodyDef(bed.data, id, 'regular').hpClass, sayOf(body)).toBe(from);
          for (const hpMult of growths(bed)) {
            const { plain, tough } = pair(bed, id, hpMult);
            const at = `level ${level}, ${sayOf(body)} (${body.role}), x${hpMult}`;
            expect([tougher(plain), tougher(tough)], at).toEqual([false, true]);
            expect([plain.maxHp, plain.hp], `plain, ${at}`).toEqual([healthOf(bed, from) * hpMult, healthOf(bed, from) * hpMult]);
            expect([tough.maxHp, tough.hp], `tougher, ${at}`).toEqual([healthOf(bed, to) * hpMult, healthOf(bed, to) * hpMult]);
          }
        }
      }
    });
  }
});

describe('the damage of a tougher body: the same body\'s asked plain, times tier2_dmg (BALANCE.md l.230, "x1.25"; the ruling, "for every tougher body")', () => {
  it('the touch: where a plain body\'s touch lands on the knight, the tougher body\'s lands with the same class and tier2_dmg times its damage', { timeout: LIMIT_MS }, () => {
    const probe = makeBed();
    let landed = 0;
    for (const level of tierLevels(probe)) {
      for (const body of REGULARS) {
        const id = bodyId(probe.data, body.land, body.name);
        const at = `level ${level}, ${sayOf(body)} (${body.role})`;
        const plain = touchOf(level, id, false);
        // A body whose touch does not land in this bed is one that flies; its strike is held below.
        if (plain === null) {
          expect(bodyDef(probe.data, id, 'regular').flies, at).toBe(true);
          continue;
        }
        landed++;
        const tough = touchOf(level, id, true);
        expect(tough, at).not.toBeNull();
        expect(tough!.class, at).toBe(plain.class);
        expect(tough!.raw, at).toBeCloseTo(plain.raw * setting(probe, 'tier2_dmg'), DIGITS);
      }
    }
    expect(landed).toBeGreaterThan(0);
  });

  it('the strikes: each strike of its own cards that a plain body and a tougher body both lay carries, on the tougher body, tier2_dmg times the damage', { timeout: LIMIT_MS }, () => {
    const probe = makeBed();
    const struck = new Set<string>();
    for (const level of tierLevels(probe)) {
      for (const body of REGULARS) {
        const at = `level ${level}, ${sayOf(body)} (${body.role})`;
        const plain = strikesOf(level, body, false);
        if (plain.size === 0) continue;
        struck.add(body.role);
        const tough = strikesOf(level, body, true);
        const both = [...plain.keys()].filter((key) => tough.has(key));
        expect(both.length, at).toBeGreaterThan(0);
        for (const key of both) expect(tough.get(key)!, `${at}: ${key}`).toBeCloseTo(plain.get(key)! * setting(probe, 'tier2_dmg'), DIGITS);
      }
    }
    // More than one behaviour is seen to strike in the bed: the clause is of no one card.
    expect(struck.size).toBeGreaterThan(1);
  });
});

describe('the experience of a tougher body: the same body\'s asked plain, times tier2_xp (BALANCE.md l.230, "x1.5")', () => {
  it('the rider\'s kill of a plain body leaves the gem of its class; of a tougher body, tier2_xp times that experience', { timeout: LIMIT_MS }, () => {
    for (const level of tierLevels(makeBed())) {
      const bed = onLevel(makeBed(), level);
      for (const body of REGULARS) {
        const id = bodyId(bed.data, body.land, body.name);
        const at = `level ${level}, ${sayOf(body)} (${body.role})`;
        // Each is born and killed alone, the plain one first: a body whose death strikes its neighbours (a
        // Sapper's blast) would else fell the other before the rider's kill of it.
        const ofPlain = gemsOfKill(bed, born(bed, id, NO_GROWTH, false));
        expect(ofPlain, at).toEqual([setting(bed, `xp_${bodyDef(bed.data, id, 'regular').hpClass.toLowerCase()}`)]);
        const tough = born(bed, id, NO_GROWTH, true);
        expect(tougher(tough), at).toBe(true);
        const ofTough = gemsOfKill(bed, tough);
        const sum = (list: number[]): number => list.reduce((a, b) => a + b, 0);
        expect(sum(ofTough), at).toBeCloseTo(sum(ofPlain) * setting(bed, 'tier2_xp'), DIGITS);
      }
    }
  });
});

describe('what the tier does not move (the enemies\' builder\'s pick; the ruling names neither)', () => {
  it('the touch\'s class and the size: a tougher body carries the contact class and the two radii of the same body asked plain', { timeout: LIMIT_MS }, () => {
    for (const level of tierLevels(makeBed())) {
      const bed = onLevel(makeBed(), level);
      for (const body of REGULARS) {
        const id = bodyId(bed.data, body.land, body.name);
        const { plain, tough } = pair(bed, id, NO_GROWTH);
        const at = `level ${level}, ${sayOf(body)} (${body.role})`;
        expect(tougher(tough), at).toBe(true);
        expect([tough.contactClass, tough.radius, tough.hurtRadius], at).toEqual([plain.contactClass, plain.radius, plain.hurtRadius]);
        expect(tough.contactClass, at).toBe(bodyDef(bed.data, id, 'regular').contactClass);
      }
    }
  });
});

describe('the one setting that undoes it (the lead\'s en35; the enemies\' builder\'s pick: tier2_from_level)', () => {
  /** How many arrivals of the waves and of the events the director would ask tougher, over every level, every block and every taught body. */
  function askedTougher(data: SimData): { asked: number; tough: number } {
    const bed = makeBed(false, data);
    const count = { asked: 0, tough: 0 };
    for (const land of levels) {
      for (const row of land.levels) {
        const level = bed.data.level(levelId({ land: land.number, level: row.level }));
        // The blocks of the level as the data unchanged lays them: a block of the tier is asked of both.
        const blocks = Math.max(tierPlan(REAL, level).length, NO_GROWTH);
        for (let minute = 0; minute < blocks; minute++) {
          bed.state.clock.minute = minute;
          for (const body of taughtBodies(bed.data, level)) {
            for (const form of ['regular', 'event'] as const) {
              count.asked++;
              if (tierOfArrival(bed.state, bed.ctx, level, body.id, form, null, false) !== 'plain') count.tough++;
            }
          }
        }
      }
    }
    return count;
  }
  const REAL = makeBed().data;

  it('tier2_from_level laid past the last level of the lands: the director asks for no tougher body on any level, where the data unchanged asks for some', { timeout: LIMIT_MS }, () => {
    const last = Math.max(...levels.flatMap((land) => land.levels.map((row) => row.level)));
    const past: SimData = { ...REAL, number: (name) => (name === 'tier2_from_level' ? last + NO_GROWTH : REAL.number(name)) };
    expect(past.number('tier2_from_level')).toBeGreaterThan(last);
    const unchanged = askedTougher(REAL);
    expect(unchanged.tough).toBeGreaterThan(0);
    const undone = askedTougher(past);
    expect(undone.asked).toBe(unchanged.asked);
    expect(undone.tough).toBe(0);
  });
});
