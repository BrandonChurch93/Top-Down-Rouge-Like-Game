// The gait and the pursuit of an elite's summoned child (the lead's order of Dec 6, 2026, 6:44 PM MT: "the
// gait of a child (Walk; Run for the hounds) and the Pack Flanker pursuit of the hounds with Cut-in, red
// first"; and of 9:12 PM MT: "take the one that turns no stored ride first").
// game-plan/ENEMIES-elites.md l.21: "Summoned adds called by an elite follow `ENEMIES-behaviours.md` Raise
// rules (Fodder, Walk, 0.60 s `ChildGrace`, zero experience, zero gold, zero chest; Houndmaster's Kennel Call
// is the sole deliberate exception, spelled out on its card)"; that card, l.77: "Deliberate named-elite
// exception to shared `Raise` defaults (which normally raise Fodder/Walk bodies with Hook): Kennel Call raises
// Fodder Gargoyle Hounds at Run speed with Pack Flanker pursuit and Cut-in obeying the shared Flanker cap".
// Each of the six summoning cards says the gait of its child in its own Strike line.
//
// No rule of play moves for this row: the births go through Host.spawnChild, which leaves "the body's size,
// gait, touch and card" the roster's, and the roster's word of each of the six children is the card's. The
// row is the card's word (Summon.childGait, read from the line) and this test, which holds the born child
// to it; a roster that comes to say another gait of a child than its card turns the test red.
//
// WHAT IS HELD, of each of the six summoning elites, in the real enemies module on its own bed (../driver):
//  - the card's Strike line in the data names the gait of its child: the gait word it says with "speed"
//    after it, else its one gait word (a gait word: a capitalised word the data holds a speed for,
//    `speed_<word>`); the hand's card carries that word (Summon.childGait);
//  - no summoning card lists a gait or a pursuit as waiting any more;
//  - the roster's word of the child's gait is that word;
//  - the born child, from its birth to the first beat of a card of its own, never strides farther in a tick
//    than that gait goes, and strides exactly so far at least once (to a hair of the arithmetic); and that
//    stride is no other gait's;
//  - where the line names a pursuit (the Houndmaster's alone), the child's behaviour in the roster is the one
//    named, the card that behaviour plays is named in the line, and the first beat of a card the born child
//    sends is that card's;
//  - the hounds obey the Flanker cap: with more hounds on the field than the cap, never more of them are in
//    a card of their own at one tick than the plan's cap of Cut-ins under way, and so many are at least once.
// What it does NOT hold: which rule makes that bound (the land's WarningBudget is of the same count here);
// the real loop (the children ride it in ./children-loop.test.ts); a veteran's trim.
// Not about the view: the bed is laid as the window itself, by name. No number and no gait word is typed.
import { describe, expect, it } from 'vitest';
import { enemyCards, rosters, settings } from '../../../../src/data/index';
import type { Enemy } from '../../../../src/sim/contract/index';
import { GAITS, gaitSpeed } from '../../../../src/sim/enemies/bodies';
import { attacking, bodyDef, bodyId } from '../../../../src/sim/enemies/index';
import { planNumber } from '../../../../src/sim/enemies/plan';
import { eliteCards, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { RIDE_LIMIT_MS, makeBed } from '../driver';
import type { Bed } from '../driver';
import { atWindowItself, gaitWord, idByName, loopBound, stepWhile } from './bed';

const probe = atWindowItself(makeBed());
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
const summons = all.filter((c) => c.summon !== null && c.summon !== undefined);

/** A hair of the arithmetic, by which two lengths made by a root and a product may differ: no number of the game. */
const HAIR = Math.sqrt(Number.EPSILON);

const strikeLine = (heading: string): string => enemyCards.find((c) => c.heading === heading)?.fields['Strike']?.raw ?? '';

/** The gait words a line says: its capitalised words the data holds a speed for. */
function gaitsOfLine(line: string): string[] {
  return [...new Set((line.match(/[A-Z][a-z]+/g) ?? []).filter((w) => `speed_${w.toLowerCase()}` in settings))];
}

/** The gait a card's Strike line names of its child: the gait word said with "speed" after it, else the line's one. */
function gaitOfLine(heading: string): string[] {
  const line = strikeLine(heading);
  const said = gaitsOfLine(line).filter((w) => line.includes(`${w} speed`));
  return said.length > 0 ? said : gaitsOfLine(line);
}

/** Every behaviour the rosters name, and those of them a line names as a pursuit. */
const BEHAVIOURS = [...new Set(rosters.flatMap((l) => l.bodies.map((b) => b.fields['Behaviour']?.raw ?? '')).filter((w) => w !== ''))];
const pursuitsOfLine = (heading: string): string[] => BEHAVIOURS.filter((b) => strikeLine(heading).includes(`${b} pursuit`));

/** The stride of a gait in one tick, by its word. */
const strideOf = (bed: Bed, word: string): number => gaitSpeed(bed.data, GAITS.findIndex((g) => g === word)) / bed.data.stepHz;

/** The elite on the module's bed, the rider in the middle of its summoning card's range, at its first birth. */
function atFirstBirth(heading: string): { bed: Bed; e: Enemy; children: () => Enemy[] } {
  const card = summons.find((c) => c.heading === heading)!;
  const bed = atWindowItself(makeBed());
  const rider = bed.state.rider.pos;
  const from = eliteHas(heading, 'rangeFrom_L') ? eliteNumber(heading, 'rangeFrom_L') : 0;
  const e = bed.put(idByName(card.elite).id, 'namedElite', { x: rider.x + (from + eliteNumber(heading, 'range_L')) / 2, y: rider.y });
  const children = (): Enemy[] => bed.state.enemies.filter((o) => o.parent === e.id && o.form !== 'part' && !o.gone);
  stepWhile(bed, () => children().length === 0, () => bed.step(), `a child of "${heading}"`);
  return { bed, e, children };
}

/** The attack a beat of the body's own names, the first sent after `from`; undefined when none was. */
const firstBeatOf = (bed: Bed, child: Enemy, from: number): string | undefined =>
  bed.events.slice(from).flatMap((ev) => (ev.type === 'attackBeat' && ev.id === child.id ? [ev.attack] : []))[0];

describe('the gait and the pursuit of an elite\'s summoned child are the ones its card\'s Strike line names (ENEMIES-elites.md l.21, l.77)', () => {
  it('six cards summon; each one\'s Strike line names one gait of its child, the hand\'s card carries that word, and the gaits are not all one', { timeout: RIDE_LIMIT_MS }, () => {
    expect(summons.length).toBe(new Set(summons.map((c) => c.elite)).size);
    expect(summons.length).toBeGreaterThan(1);
    for (const c of summons) {
      const named = gaitOfLine(c.heading);
      expect(named.length, `${c.heading}: one gait of the child in its Strike line`).toBe(1);
      expect(GAITS.some((g) => g === named[0]), `${c.heading}: a gait of the module`).toBe(true);
      expect((c.summon as unknown as { childGait?: string | null }).childGait, c.heading).toBe(named[0]);
    }
    expect(new Set(summons.map((c) => gaitOfLine(c.heading)[0])).size, 'the cases below tell two gaits apart').toBeGreaterThan(1);
  });

  it('no summoning card lists a gait or a pursuit as waiting', { timeout: RIDE_LIMIT_MS }, () => {
    for (const c of summons) expect(c.waits.filter((w) => /gait|pursuit|speed/i.test(w)), c.heading).toEqual([]);
  });

  it('one line at least names a pursuit, and no line names two', { timeout: RIDE_LIMIT_MS }, () => {
    expect(summons.filter((c) => pursuitsOfLine(c.heading).length > 0).length).toBeGreaterThan(0);
    for (const c of summons) expect(pursuitsOfLine(c.heading).length, c.heading).toBeLessThan(1 + 1);
  });

  for (const c of summons) {
    it(`${c.heading}: the roster's gait of its child is the line's, and the born child strides by it, never farther, up to its first card`, { timeout: RIDE_LIMIT_MS }, () => {
      const word = gaitOfLine(c.heading)[0]!;
      const land = idByName(c.elite).land;
      expect(gaitWord(land, c.summon!.child), 'the roster\'s word').toBe(word);
      const { bed, children } = atFirstBirth(c.heading);
      const child = children()[0]!;
      expect(child.body, 'the card\'s own child').toBe(bodyId(bed.data, land, c.summon!.child));
      expect(GAITS[bodyDef(bed.data, child.body, child.form).gait], 'the body\'s gait in the module').toBe(word);
      const stride = strideOf(bed, word) * child.slowMult;
      expect(stride).toBeGreaterThan(0);
      for (const other of GAITS.filter((g) => g !== word)) expect(Math.abs(strideOf(bed, other) * child.slowMult - stride), `${other} is another stride`).toBeGreaterThan(stride * HAIR);
      const from = bed.events.length;
      const strides: number[] = [];
      let last = { ...child.pos };
      const turn = loopBound(bed, `the first card of a child of "${c.heading}"`);
      while (firstBeatOf(bed, child, from) === undefined) {
        turn();
        bed.step();
        expect(child.gone, 'the child lives to its first card').toBe(false);
        if (firstBeatOf(bed, child, from) !== undefined) break;
        strides.push(Math.hypot(child.pos.x - last.x, child.pos.y - last.y));
        last = { ...child.pos };
      }
      expect(strides.length, 'it went before its first card').toBeGreaterThan(0);
      for (const d of strides) expect(d, 'never farther than its gait').toBeLessThanOrEqual(stride * (1 + HAIR));
      expect(strides.filter((d) => Math.abs(d - stride) <= stride * HAIR).length, 'whole strides of its gait').toBeGreaterThan(0);
    });
  }

  for (const c of summons.filter((s) => pursuitsOfLine(s.heading).length > 0)) {
    it(`${c.heading}: its child pursues as the behaviour its line names, and its first card is that behaviour's, named in the line`, { timeout: RIDE_LIMIT_MS }, () => {
      const role = pursuitsOfLine(c.heading)[0]!;
      const { bed, children } = atFirstBirth(c.heading);
      const child = children()[0]!;
      const def = bodyDef(bed.data, child.body, child.form);
      expect(def.role, 'the roster\'s behaviour of the child').toBe(role);
      const own = def.cards.map((card) => card.name);
      expect(own.length, 'the behaviour plays a card of its own').toBeGreaterThan(0);
      for (const attack of own) expect(strikeLine(c.heading).includes(attack), `the line names ${attack}`).toBe(true);
      const from = bed.events.length;
      stepWhile(bed, () => firstBeatOf(bed, child, from) === undefined && !child.gone, () => bed.step(), `the first card of a child of "${c.heading}"`);
      expect(own).toContain(firstBeatOf(bed, child, from));
    });

    it(`${c.heading}: with more children on the field than the Flanker cap, never more of them are in a card at one tick than the cap, and so many are at least once`, { timeout: RIDE_LIMIT_MS }, () => {
      const cap = planNumber('cut_in_active_cap');
      const { bed, children } = atFirstBirth(c.heading);
      stepWhile(bed, () => children().length <= cap, () => bed.step(), `more children of "${c.heading}" than the cap`);
      let most = 0;
      let over = 0;
      const watch = (): void => {
        bed.step();
        const busy = children().filter((k) => attacking(k)).length;
        most = Math.max(most, busy);
        if (busy > cap) over += 1;
      };
      // Until the cap is reached, and then as long again as the whole ride took to there: the test's own
      // span, of the bed's clock.
      stepWhile(bed, () => most < cap, watch, `so many children of "${c.heading}" in a card as the cap`);
      const span = bed.state.clock.tick;
      for (let i = 0; i < span; i++) watch();
      expect(over, 'ticks with more children in a card than the cap').toBe(0);
      expect(most, 'the cap is reached').toBe(cap);
    });
  }
});
