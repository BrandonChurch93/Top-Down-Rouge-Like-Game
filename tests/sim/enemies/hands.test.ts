// The hands' list (src/sim/enemies/hands.ts): one body is one hand's, the nine behaviours and the event each
// have theirs, the sixteen named elites the second hand's; and every measure a hand reads is the data's by
// its name.
import { describe, expect, it } from 'vitest';
import type { EnemyForm } from '../../../src/sim/contract/index';
import { HANDS, handNameOf, handOf } from '../../../src/sim/enemies/hands';
import { attackCard, attackCardHas, behaviourAttackHas, behaviourAttackNumber, enemyCards, views } from '../../../src/data/index';
import { bodyDef, bodyId, cardDef } from '../../../src/sim/enemies/index';
import { classOf, classesOf, has, marked, marksOf, num } from '../../../src/sim/enemies/reads';
import { makeHandBed } from './handbed';

/** The hand of a behaviour word of the roster, for a regular and for an elite form of the body. */
const BY_ROLE: Record<string, string> = {
  Skirmisher: 'skirmisher', Sapper: 'sapper', 'Telegraphed Charger': 'charger', Flier: 'flier', Burrower: 'burrower', Splitter: 'splitter',
  Summoner: 'summoner', 'War Banner': 'banner', Plunderer: 'plunderer', 'Swarmer (event)': 'crowSweep',
};
/** The behaviours the module's own code plays (no hand). */
const MODULE = ['Swarmer', 'Pack Flanker', 'Heavy Shieldbearer'];
const FORMS: readonly EnemyForm[] = ['regular', 'elite', 'namedElite', 'event', 'helper', 'giant'];

describe('the hands of the enemies', () => {
  it('gives every roster body of every form to one hand at most, and the behaviours to their own', () => {
    const bed = makeHandBed([]);
    const named: string[] = [];
    let bodies = 0;
    for (const land of bed.data.tables.rosters) {
      for (const b of land.bodies) {
        bodies += 1;
        const role = b.fields['Behaviour']!.raw;
        for (const form of FORMS) {
          const e = bed.put(land.code, b.name, form, { x: 0, y: 0 });
          const who = HANDS.filter((h) => h.hand.plays(e)).map((h) => h.name);
          expect(who.length, `${b.name} as ${form}`).toBeLessThanOrEqual(1);
          expect(handNameOf(e)).toBe(who[0] ?? null);
          expect(handOf(e)).toBe(HANDS.find((h) => h.name === who[0])?.hand);
          if (form === 'regular' || form === 'elite') {
            // A body of two behaviours is a named elite: no hand of a single behaviour plays it.
            expect(who[0] ?? null, `${b.name} (${role}) as ${form}`).toBe(BY_ROLE[role] ?? null);
            if (BY_ROLE[role] === undefined && !role.includes('+')) expect(MODULE, role).toContain(role);
          }
          if (form === 'namedElite' && who[0] === 'elites') named.push(b.name);
        }
      }
    }
    expect(bodies).toBe(bed.data.tables.rosters.reduce((n, land) => n + land.bodies.length, 0));
    // The second hand plays the bodies of two behaviours, and those alone.
    const two = bed.data.tables.rosters.flatMap((land) => land.bodies.filter((b) => b.fields['Behaviour']!.raw.includes('+')).map((b) => b.name));
    expect(named).toEqual(two);
    expect(new Set(HANDS.map((h) => h.name)).size).toBe(HANDS.length);
  });

});

describe('what the hands read of the data (views.behaviourAttacks, DV16; the attack cards, DV15)', () => {
  const order = views.behaviourAttacks.order;

  it('reads every measure of every card of the hands by the data\'s name, and throws for a name the data does not hold', () => {
    let read = 0;
    for (const heading of order) {
      for (const name of views.behaviourAttacks.names) {
        if (!behaviourAttackHas(heading, name)) {
          expect(has(heading, name), `${heading}: ${name}`).toBe(false);
          expect(() => num(heading, name), `${heading}: ${name}`).toThrow();
          continue;
        }
        expect(num(heading, name), `${heading}: ${name}`).toBe(behaviourAttackNumber(heading, name));
        read += 1;
      }
    }
    expect(read).toBe(order.reduce((n, heading) => n + Object.keys(views.behaviourAttacks.cards[heading].numbers).length, 0));
    expect(read).toBeGreaterThan(0);
  });

  it('reads a card\'s class and its marks from the data\'s card', () => {
    for (const heading of order) {
      expect(attackCardHas('behaviours', heading), heading).toBe(true);
      const card = attackCard('behaviours', heading);
      const named = views.behaviourAttacks.cards[heading].strikeClass ?? card.strikeClass;
      if (named) expect(classOf(heading), heading).toBe(named);
      else expect(() => classOf(heading), heading).toThrow();
      if (card.strikeClasses) expect(classesOf(heading), heading).toEqual(card.strikeClasses);
      const g = card.groundMark;
      expect(marked(heading, false), heading).toBe(g.lays);
      expect(marked(heading, true), heading).toBe(g.regularNone ? g.laysForRegular === true : g.lays);
      // A mark of a term: what a regular still lays, and the stronger forms' mark beside it.
      expect(marksOf(heading, true), heading).toEqual(g.marks.map((m) => m.term));
      for (const m of g.eliteMarks ?? []) expect([marked(heading, false, m.term), marked(heading, true, m.term)], heading).toEqual([true, g.marks.some((k) => k.term === m.term)]);
    }
  });

  it('gives the module\'s own cards the form, the mark, the class and the times of the data\'s card, and throws for a card of another form', () => {
    const bed = makeHandBed([]);
    const own = [['Boar Raider', 'Swarmer'], ['Gargoyle Hound', 'Pack Flanker'], ['Ogre-Knight', 'Heavy Shieldbearer']] as const;
    let seen = 0;
    for (const [name, role] of own) {
      for (const form of ['regular', 'elite'] as const) {
        for (const c of bodyDef(bed.data, bodyId(bed.data, 'LA1', name), form).cards) {
          const heading = `${c.name}, ${form === 'elite' ? 'elite ' : ''}${role}`;
          const card = attackCard('behaviours', heading);
          expect([c.kind, c.class, c.tellS, c.strikeS, c.recoveryS, c.cooldownS], heading).toEqual([card.form, card.strikeClass, card.tell_s, card.strike_s, card.recovery_s, card.cooldown_s]);
          expect(c.mark, heading).toBe(form === 'elite' ? card.groundMark.lays : card.groundMark.laysForRegular === true);
          seen += 1;
        }
      }
    }
    expect(seen).toBe(own.length * 2);
    const other = enemyCards.find((c) => attackCardHas('behaviours', c.heading) && !['cone', 'lane'].includes(attackCard('behaviours', c.heading).form));
    expect(other).toBeDefined();
    expect(() => cardDef(other!, 'Swarmer', true)).toThrow(/form/);
  });
});
