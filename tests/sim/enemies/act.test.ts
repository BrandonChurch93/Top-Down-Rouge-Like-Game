// Enemy.act (contract 3, E15; the lead's order ENEMIES ACT of Dec 3, 2026, 5:17 AM MT, on the manager's
// BUILD-24, point 1): a regular's card lays no mark in its tell ("No ground mark for a regular ... The
// wind-up is the warning", ENEMIES-behaviours.md l.81, l.130, l.168), so the body's own state is the one
// warning there is: `act.state` is 'tell' from the tell's first tick for the card's tell, before the first
// tick its strike is live. Every expected number is the card's own, read from the data.
import { describe, expect, it } from 'vitest';
import { enemyCards, settingNumber } from '../../../src/data/index';
import type { Enemy, EnemyAct, EnemyForm, SimEvent, State } from '../../../src/sim/contract/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/index';
import { handOf } from '../../../src/sim/enemies/hands';
import { has, num } from '../../../src/sim/enemies/reads';
import { makeBed as makeRide, mine } from '../director/driver';
import { cardOf, first, makeBed, nearOf, toItsSide, VIEW_OF_ONE } from './driver';
import type { Bed } from './driver';

/** The cards whose Tell opens with the plan's words for no mark: the wind-up alone warns. */
const NO_MARK: string[] = enemyCards.filter((c) => c.fields['Tell']?.raw.startsWith('No ground mark')).map((c) => c.heading);
const nameOf = (heading: string): string => heading.split(',')[0]!.trim();
const tellOf = (bed: { ctx: Bed['ctx'] }, heading: string): number => bed.ctx.ticks(first(cardOf(nameOf(heading)), 'Tell', 's'));
/** The seed of the ride the lead names (its order of 5:17 AM MT): a seed is no number of the game. */
const RIDE_SEED = 20261202;

/** The headings of the cards a body plays: its hand's card, or the module's own list. */
function cardsOf(bed: Bed, e: Enemy): string[] {
  const hand = handOf(e);
  if (!hand) return bodyDef(bed.data, e.body, e.form).cards.map((c) => c.heading);
  return hand.card ? [hand.card(bed.ctx, e)] : [];
}

/**
 * A distance at which the card's "When" holds: for a card of the module's own, as its tests place it; for a
 * hand's, the middle of its band or half its range, by the names of the data's view. The Acid Glob's card
 * names no band of its own ("Use Single Bolt's ... band", l.264): the Single Bolt's.
 */
function near(heading: string, own: boolean): number {
  if (own) return nearOf(cardOf(nameOf(heading)));
  const band = has(heading, 'range_L') ? heading : 'Single Bolt, Skirmisher';
  return has(band, 'rangeFrom_L') ? (num(band, 'rangeFrom_L') + num(band, 'range_L')) / 2 : num(band, 'range_L') / 2;
}

type Beat = Extract<SimEvent, { type: 'attackBeat' }>;
/** The forms that play a body's own plain cards beside the regular: a boss's or a lord's helper, and a body of an event. */
const OTHER_FORMS: EnemyForm[] = ['helper', 'event'];

const copy = (act: EnemyAct | undefined): EnemyAct | undefined => (act ? { ...act, dir: { ...act.dir } } : undefined);

describe('Enemy.act on a card that lays no mark in its tell', () => {
  const probe = makeBed();
  const rows = probe.data.tables.rosters.flatMap((land) => land.bodies
    .filter((b) => b.fields['Stats']?.classes?.['health']?.class !== 'Elite')
    .map((b) => ({ land: land.code, name: b.name })));
  /** The first roster body whose regular form plays each card. */
  const bodyOf = new Map<string, { land: string; name: string; own: boolean }>();
  for (const row of rows) {
    const e = probe.put(bodyId(probe.data, row.land, row.name), 'regular', { x: 0, y: 0 });
    for (const heading of cardsOf(probe, e)) if (!bodyOf.has(heading)) bodyOf.set(heading, { ...row, own: handOf(e) === undefined });
  }

  it('the data names them, the Hook and the Cut-in among them, and a regular of the rosters plays each', () => {
    expect(NO_MARK.length).toBeGreaterThan(0);
    expect(NO_MARK).toContain('Hook, Swarmer');
    expect(NO_MARK).toContain('Cut-in, Pack Flanker');
    for (const heading of NO_MARK) expect(bodyOf.has(heading), heading).toBe(true);
  });

  /**
   * One card played once by the body of a form, from the grace's end to the tick its act is gone again.
   * `view`: the view the bed stands on (the data's setting when not given).
   */
  function play(heading: string, form: EnemyForm, row: { land: string; name: string; own: boolean }, view?: number): void {
    const bed = makeBed(undefined, view);
    const rider = bed.state.rider.pos;
    const e = toItsSide(bed, bed.put(bodyId(bed.data, row.land, row.name), form, { x: rider.x + near(heading, row.own), y: rider.y }));
    // It stands where it was set down, so that the card's "When" holds when its grace ends.
    e.slowMult = 0;
    const name = nameOf(heading);
    const tell = tellOf(bed, heading);
    expect(tell).toBeGreaterThan(0);
    const acts = new Map<number, EnemyAct | undefined>();
    const states: (string | undefined)[] = [];
    /** The ticks of the tell on which a hazard of the body's own lay on the field, by any phase. */
    const laid: number[] = [];
    let live = -1;
    let carried = 0;
    let left = bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(bed.data.level(bed.state.meta.start.level).lengthS);
    // To the end of the body's first card: the tick its act is gone again.
    while (left-- > 0 && !(states.length > 1 && states[states.length - 1] === undefined)) {
      bed.step();
      const tick = bed.state.clock.tick;
      acts.set(tick, copy(e.act));
      if (states.length === 0 || states[states.length - 1] !== e.act?.state) states.push(e.act?.state);
      if (e.act?.state === 'tell' && bed.state.hazards.some((h) => h.ownerId === e.id && h.attack === name)) laid.push(tick);
      if (live < 0 && bed.state.hazards.some((h) => h.ownerId === e.id && h.attack === name && h.phase === 'live')) live = tick;
      // The first hazard of the attack under way (the body's `hz`) carries the card's word (Hazard.card).
      const first = e.act ? bed.state.hazards.find((h) => h.id === e.ai['hz']) : undefined;
      if (first) {
        expect(first.card).toBe(heading);
        carried += 1;
      }
    }
    if (row.own) expect(carried).toBeGreaterThan(0);
    expect(states).toEqual([undefined, 'tell', 'strike', 'recover', undefined]);
    expect(live, 'its strike went live').toBeGreaterThan(0);
    const began = [...acts.entries()].find(([, a]) => a?.state === 'tell')![0];
    // The strike is live on the tick the tell ends, and on none before it.
    expect(live).toBe(began + tell);
    for (let tick = began; tick < began + tell; tick++) {
      const act = acts.get(tick)!;
      expect(act, `tick ${tick - began} of the tell`).toBeDefined();
      expect([act.state, act.since, act.until, act.card]).toEqual(['tell', began, began + tell, heading]);
      expect(act.dir.x * act.dir.x + act.dir.y * act.dir.y).toBeCloseTo(1);
    }
    const struck = acts.get(began + tell)!;
    expect([struck.state, struck.since, struck.card]).toEqual(['strike', began + tell, heading]);
    // A card of the module's own lays nothing on the ground in its tell ("No ground mark"): the act alone
    // warns, and the bearing it says on the tell's first tick is the one its strike keeps (l.36: "the aim
    // stays locked from its first frame").
    if (row.own) {
      expect(laid, 'the ticks of the tell with a hazard of the card').toEqual([]);
      const at = acts.get(began)!.dir;
      expect([struck.dir.x, struck.dir.y]).toEqual([at.x, at.y]);
    }
    // One word of the tell to the scene and the sound, on the tick it began, with the tick its strike is live.
    const beats = bed.events.filter((v): v is Beat => v.type === 'attackBeat' && v.id === e.id && v.beat === 'tell');
    expect(beats.map((v) => [v.tick, v.attack, v.liveAt])).toEqual([[began, name, began + tell]]);
  }

  it.each(NO_MARK)('%s: act says tell for the card\'s tell before the first tick its strike is live, then strike, recover, and nothing', (heading) => {
    play(heading, 'regular', bodyOf.get(heading)!);
  });

  // A helper and a body of an event play their own plain cards as a regular does (ENEMIES-bosses.md l.110:
  // "Helpers use their regular moves and tells, never shorter; a helper acting on its own plain card gets a
  // ground mark only where the regular rule gives one (LR467 (6))"; ENEMIES-lords.md l.31, the same of a
  // lord's): the same act for the same tell, and nothing on the ground. The lead's order of Dec 6, 2026,
  // 4:46 PM and 4:55 PM MT (the Ogre-Knight who helps the Warchief, whose Shield Shove could not be read: the
  // rules give the scene this, and the picture is the painter's). Not a test of the view: a view of 1 by name.
  describe.each<EnemyForm>(OTHER_FORMS)('as a %s', (form) => {
    it.each(NO_MARK)('%s: the same act for the whole tell as a regular\'s, and no hazard in it', (heading) => {
      play(heading, form, bodyOf.get(heading)!, VIEW_OF_ONE);
    });
  });

  it('the Ogre-Knight is the body of the Shield Shove here, and the module reads the card for a helper and for a body of an event with no mark', () => {
    const heading = 'Shield Shove, Heavy Shieldbearer';
    expect(NO_MARK).toContain(heading);
    const row = bodyOf.get(heading)!;
    expect([row.land, row.name, row.own]).toEqual(['LA1', 'Ogre-Knight', true]);
    for (const form of OTHER_FORMS) {
      const card = bodyDef(probe.data, bodyId(probe.data, row.land, row.name), form).cards.find((c) => c.heading === heading);
      expect(card?.mark, form).toBe(false);
    }
  });

  it('a held body\'s act ends a tick later for each tick it is held, and began when it began', () => {
    const heading = 'Hook, Swarmer';
    const row = bodyOf.get(heading)!;
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = toItsSide(bed, bed.put(bodyId(bed.data, row.land, row.name), 'regular', { x: rider.x + near(heading, row.own), y: rider.y }));
    e.slowMult = 0;
    let left = bed.ctx.ticks(settingNumber('arrival_grace_s')) + tellOf(bed, heading);
    while (left-- > 0 && e.act === undefined) bed.step();
    const at = copy(e.act)!;
    expect(at.state).toBe('tell');
    const held = tellOf(bed, heading);
    e.stunUntil = bed.state.clock.tick + 1 + held;
    bed.step(held);
    expect([e.act!.state, e.act!.since, e.act!.until]).toEqual(['tell', at.since, at.until + held]);
  });
});

describe('a ride of the first level', () => {
  it('no Hook and no Cut-in goes live on a body whose act did not say tell for the whole tell', () => {
    const bed = makeRide({ seed: RIDE_SEED });
    const level = bed.sim.data.level(bed.state.meta.start.level);
    const WATCHED = ['Hook, Swarmer', 'Cut-in, Pack Flanker'];
    /** For each body, the ticks in a row its act has said 'tell' of one card, and that card. */
    const told = new Map<number, { card: string; ticks: number }>();
    const seen = new Set<number>();
    const lives = new Map<string, number>();
    const unwarned: string[] = [];
    const each = (state: State): void => {
      // The strikes that are live for the first time on this tick, against what each body said up to the last.
      for (const h of state.hazards) {
        if (h.owner !== 'enemies' || h.phase !== 'live' || seen.has(h.id)) continue;
        seen.add(h.id);
        const heading = WATCHED.find((w) => nameOf(w) === h.attack);
        if (!heading) continue;
        lives.set(heading, (lives.get(heading) ?? 0) + 1);
        const said = told.get(h.ownerId);
        if (!said || said.card !== heading || said.ticks < tellOf(bed.sim, heading)) unwarned.push(`${heading} of body ${h.ownerId} at tick ${state.clock.tick}: ${said ? `${said.ticks} ticks of ${said.card}` : 'no tell'}`);
      }
      for (const e of mine(state)) {
        const act = e.act;
        const was = told.get(e.id);
        if (act?.state === 'tell') told.set(e.id, { card: act.card, ticks: was && was.card === act.card && act.since < state.clock.tick ? was.ticks + 1 : 1 });
        else if (act === undefined) told.delete(e.id);
      }
    };
    // To the first elite's time: the regulars of the level alone are on the field.
    bed.toWave(level.eliteTimesS[0]!, each);
    for (const heading of WATCHED) expect(lives.get(heading) ?? 0, `${heading}: strikes that went live`).toBeGreaterThan(0);
    expect(unwarned).toEqual([]);
  });
});
