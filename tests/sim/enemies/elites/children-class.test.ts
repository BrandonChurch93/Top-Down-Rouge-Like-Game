// The health class of an elite's summoned child (the lead's ruling of Dec 6, 2026, 5:20 PM MT: "EVERY summon
// card ... the word read from its Strike line in the data, red first").
// game-plan/ENEMIES-elites.md l.21: "Summoned adds called by an elite follow `ENEMIES-behaviours.md` Raise
// rules (Fodder, Walk, 0.60 s `ChildGrace`, zero experience, zero gold, zero chest; Houndmaster's Kennel Call
// is the sole deliberate exception, spelled out on its card)"; and that card keeps the class (l.77: "Kennel
// Call raises Fodder Gargoyle Hounds at Run speed with Pack Flanker pursuit and Cut-in"). Each of the six
// summoning cards says the class of its child in its own Strike line.
// Before this row the births went through Host.spawnChild with no class and took the roster's: the
// Houndmaster's hounds were born of the Gargoyle Hound's own class (the lead's listed difference).
//
// WHAT IS HELD, of each of the six summoning elites, in the real enemies module on its own bed (../driver):
//  - the card's Strike line in the data names ONE health class (a capitalised word the data holds a health
//    for, `hp_<word>`), and the hand's card carries that word (Summon.childClass);
//  - a child the card bears carries that class word;
//  - its health is that class's own of the data times the share its living caster came with, and it is
//    born whole (the module's rule of a child of a named class, ../host-child-class.test.ts);
//  - its size and its touch stay the roster's body's (the enemies builder's pick at spawnChild: "the class
//    is the health class alone").
//  - and, so that the cases can fail: of the six children one at least is of another class in the roster.
// What it does NOT hold: the child's gait and pursuit (cards.ts lists them as waiting); the real loop (the
// children's grace, pay and cap ride it in ./children-loop.test.ts); a veteran's trim.
// Not about the view: the bed is laid as the window itself, by name. No number and no class word is typed.
import { describe, expect, it } from 'vitest';
import { enemyCards, settings } from '../../../../src/data/index';
import type { SettingName } from '../../../../src/data/index';
import type { Enemy } from '../../../../src/sim/contract/index';
import { bodyDef, bodyId } from '../../../../src/sim/enemies/index';
import { eliteCards, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { RIDE_LIMIT_MS, makeBed } from '../driver';
import type { Bed } from '../driver';
import { atWindowItself, healthWord, idByName, stepWhile } from './bed';

const probe = atWindowItself(makeBed());
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
const summons = all.filter((c) => c.summon !== null && c.summon !== undefined);

/** The health classes a card's Strike line names: its capitalised words the data holds a health for. */
function classesOfLine(heading: string): string[] {
  const line = enemyCards.find((c) => c.heading === heading)?.fields['Strike']?.raw ?? '';
  const words = line.match(/[A-Z][a-z]+/g) ?? [];
  return [...new Set(words.filter((w) => `hp_${w.toLowerCase()}` in settings))];
}

const classHp = (bed: Bed, cls: string): number => bed.data.number(`hp_${cls.toLowerCase()}` as SettingName);
const shareOf = (bed: Bed, e: Enemy): number => e.maxHp / bodyDef(bed.data, e.body, e.form).hp;

/** The elite on the module's bed, the rider in the middle of its summoning card's range, and its first child. */
function firstChild(heading: string): { bed: Bed; e: Enemy; child: Enemy } {
  const card = summons.find((c) => c.heading === heading)!;
  const bed = atWindowItself(makeBed());
  const rider = bed.state.rider.pos;
  const from = eliteHas(heading, 'rangeFrom_L') ? eliteNumber(heading, 'rangeFrom_L') : 0;
  const e = bed.put(idByName(card.elite).id, 'namedElite', { x: rider.x + (from + eliteNumber(heading, 'range_L')) / 2, y: rider.y });
  const born = (): Enemy | undefined => bed.state.enemies.find((o) => o.parent === e.id && o.form !== 'part' && !o.gone);
  stepWhile(bed, () => born() === undefined, () => bed.step(), `a child of "${heading}"`);
  return { bed, e, child: born()! };
}

describe('the health class of an elite\'s summoned child is the one its card\'s Strike line names (ENEMIES-elites.md l.21, l.77)', () => {
  it('six cards summon; each one\'s Strike line names one health class, and the hand\'s card carries that word', { timeout: RIDE_LIMIT_MS }, () => {
    expect(summons.length).toBe(new Set(summons.map((c) => c.elite)).size);
    expect(summons.length).toBeGreaterThan(1);
    for (const c of summons) {
      const named = classesOfLine(c.heading);
      expect(named.length, `${c.heading}: one class word in its Strike line`).toBe(1);
      // Read so that the file compiles before the hand's card has the word (the red commit): plain after it.
      expect((c.summon as typeof c.summon & { childClass?: string | null }).childClass, c.heading).toBe(named[0]);
    }
  });

  it('of the six children one at least is of another class in the roster: the cases below can fail', { timeout: RIDE_LIMIT_MS }, () => {
    const other = summons.filter((c) => healthWord(idByName(c.elite).land, c.summon!.child) !== classesOfLine(c.heading)[0]);
    expect(other.length).toBeGreaterThan(0);
  });

  for (const c of summons) {
    it(`${c.heading}: its child is born of the class its Strike line names, with that class's health by its caster's share, whole, and of the roster's size and touch`, { timeout: RIDE_LIMIT_MS }, () => {
      const cls = classesOfLine(c.heading)[0]!;
      const { bed, e, child } = firstChild(c.heading);
      const roster = bodyDef(bed.data, bodyId(bed.data, idByName(c.elite).land, c.summon!.child), child.form);
      expect(child.body, 'the card\'s own child').toBe(roster.id);
      expect(child.hpClass, 'the class word').toBe(cls);
      expect(shareOf(bed, e), 'the caster stands whole').toBeGreaterThan(0);
      expect(child.maxHp, 'the class\'s health by the caster\'s share').toBe(classHp(bed, cls) * shareOf(bed, e));
      expect(child.hp, 'born whole').toBe(child.maxHp);
      expect(child.radius, 'the roster\'s size').toBe(roster.radius);
      expect(child.contactClass, 'the roster\'s touch').toBe(roster.contactClass);
    });
  }
});
