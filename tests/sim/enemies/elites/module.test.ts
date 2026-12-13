// The sixteen named elites in the real enemies module (src/sim/enemies/index.ts, where the enemies agent wired
// this hand): each, set down at the far edge of its longest card's range from a rider who stands, plays its
// cards and nothing else. The map measured on main 7d93ec3 that 4 of the 32 cards threw and 16 were
// read as a Rally by a guess; here none throws and every hazard of the body is one of its two cards'.
// The bed is the enemies' own (../driver.ts); the distances and the time are the cards' numbers, by their keys.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../../src/data/index';
import { sharedStatus } from '../../../../src/sim/contract/index';
import type { DataId, Enemy, Hazard } from '../../../../src/sim/contract/index';
import { eliteCards, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { ruleInPlay, siteFree } from '../../../../src/sim/enemies/landrule';
import { standOf } from '../../../../src/sim/rider/stand';
import { addChill, addRot, addShock, freeze, hit, root, showStatuses, tickStatuses } from '../../../../src/sim/weapons/frame';
import type { Fire, HitOptions } from '../../../../src/sim/weapons/frame';
import { weapons } from '../../../../src/sim/weapons/index';
import { warningBudget } from '../../../../src/sim/enemies/plan';
import { bodiesOf, hazardsOf, makeBed } from '../driver';
import type { Bed } from '../driver';
import { atWindowItself, idByName, loopBound, restsOf, walkerOf } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const probe = atWindowItself(makeBed());
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
const names = [...new Set(all.map((c) => c.elite))];

describe('the named elites in the real module', () => {
  it('there are sixteen, of two cards each', () => {
    expect(names.length * 2).toBe(all.length);
    for (const name of names) expect(all.filter((c) => c.elite === name).length).toBe(2);
  });

  it.each(names)('%s plays its own cards and no other, and none throws', (name) => {
    const cards = all.filter((c) => c.elite === name);
    const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
    expect(far).toBeGreaterThan(0);
    const bed = atWindowItself(makeBed());
    const rider = bed.state.rider.pos;
    const e = bed.put(idByName(name).id, 'namedElite', { x: rider.x + far, y: rider.y });
    const seen = new Map<number, { attack: string; elite: boolean; rest: boolean }>();
    // Long enough for a card and its cooldown: the two cards' cooldowns together.
    const long = cards.reduce((sum, c) => sum + c.cooldown, 0);
    bed.step(long, () => {
      for (const h of hazardsOf(bed, e)) if (!seen.has(h.id)) seen.set(h.id, { attack: h.attack, elite: h.own['elite'] === true, rest: h.own['rest'] === true });
    });
    // The rest of a site is the module's mark, laid at the hand's asking (../frame.ts, Host.rest: it shows
    // nothing and hurts nothing) or by the hand itself for its own glyph (../landrule.ts restSite; ./bed.ts
    // restsOf): no card's hazard, and it rests for a land's rule or an own patch one of the cards lays.
    for (const r of [...seen.values()].filter((h) => h.rest)) expect(restsOf(cards), 'a rest is of a rule or an own patch a card lays').toContain(r.attack);
    const laid = [...seen.values()].filter((h) => !h.rest);
    expect(laid.length, 'it plays a card').toBeGreaterThan(0);
    for (const h of laid) {
      expect(h.elite, `${h.attack} is the elites' hand's`).toBe(true);
      expect(cards.map((c) => c.name)).toContain(h.attack);
    }
    // Each of its cards that needs no regular beside it is laid in that time (the rallies: the tests below).
    for (const c of cards.filter((x) => x.rally === null)) expect(laid.map((h) => h.attack), c.heading).toContain(c.name);
  });

  const rallies = all.filter((c) => c.rally !== null);
  it.each(rallies.map((c) => c.heading))('%s links a regular that stands by its caster, through the module\'s own link', (heading) => {
    const card = rallies.find((c) => c.heading === heading)!;
    const cards = all.filter((c) => c.elite === card.elite);
    const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
    const bed = atWindowItself(makeBed());
    const rider = bed.state.rider.pos;
    const e = bed.put(idByName(card.elite).id, 'namedElite', { x: rider.x + far, y: rider.y });
    // A walking regular of the elite's own land: the body every rally's When line names.
    const regular = { body: idByName(walkerOf(idByName(card.elite).land)).id };
    // Behind the elite, half the rally's reach from it: in the rally and farther from the rider than its caster.
    const by = bed.put(regular.body, 'regular', { x: e.pos.x + card.rally!.reach / 2, y: e.pos.y });
    let laid = false;
    let linked = false;
    bed.step(cards.reduce((sum, c) => sum + c.cooldown, 0), () => {
      if (hazardsOf(bed, e).some((h) => h.attack === card.name && h.own['elite'] === true)) laid = true;
      const until = by.ai['rallyUntil'];
      if (typeof until === 'number' && until > bed.state.clock.tick) linked = true;
    });
    expect(laid, 'the rally\'s cue is laid').toBe(true);
    expect(linked, 'the regular is linked').toBe(true);
  });

  // l.265 "while staying near her planted standard", l.275 "steps free within 2.50 L of the staff": in the real
  // module, with its pursuit, its separation and its solids, a rider who rides far off does not draw her from
  // the standard while its zone stands; once it is over she is the module's again.
  it('the Sun-Priestess stays within the tether of her planted standard while its zone stands, a rider far off', () => {
    const NAME = 'Sun-Priestess';
    const heading = 'Solar Standard, Sun-Priestess';
    const card = all.find((c) => c.heading === heading)!;
    const tether = eliteNumber(heading, 'tether_L');
    const far = Math.max(...all.filter((c) => c.elite === NAME && eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
    const bed = atWindowItself(makeBed());
    const rider = bed.state.rider.pos;
    const e = bed.put(idByName(NAME).id, 'namedElite', { x: rider.x + far, y: rider.y });
    // A walking regular of the elite's own land: the body every rally's When line names.
    const regular = { body: idByName(walkerOf(idByName(card.elite).land)).id };
    // The regular stands beside her, off the line to the rider, so that its own way to the rider does not lead
    // through her: the module's separation moves a body another walks into, tether or none (MEASURED: a
    // linked regular set behind her on that line carried her past the tether; that push is the module's).
    bed.put(regular.body, 'regular', { x: e.pos.x, y: e.pos.y + card.rally!.reach / 2 });
    type Zone = { x: number; y: number; until: number };
    const zone = (): Zone | null => ((e.ai['elite'] as { zone: Zone | null } | undefined)?.zone ?? null);
    let guard = all.filter((c) => c.elite === NAME).reduce((sum, c) => sum + c.cooldown, 0);
    while (zone() === null && guard-- > 0) bed.step();
    const staff = zone();
    expect(staff, 'she plants the standard').not.toBeNull();
    // The rider rides straight off, away from her and from the staff, far beyond every range of hers.
    bed.state.rider.pos = { x: staff!.x - far - far - far, y: staff!.y };
    let farthest = 0;
    let last = 0;
    while (zone() !== null && bed.state.clock.tick <= staff!.until) {
      bed.step();
      if (zone() === null) break;
      last = Math.hypot(e.pos.x - staff!.x, e.pos.y - staff!.y);
      farthest = Math.max(farthest, last);
    }
    expect(farthest, 'never beyond the tether').toBeLessThanOrEqual(tether);
    // She did go to the tether's end after the rider (the pursuit is the module's; the tether is where it stops).
    expect(last, 'she came to its end').toBeGreaterThan(tether / 2);
    // The zone over, the module's pursuit takes her on, beyond it.
    bed.step(card.rally!.ticks);
    expect(Math.hypot(e.pos.x - staff!.x, e.pos.y - staff!.y)).toBeGreaterThan(tether);
  });

  // The frame's follow in the real module (../frame.ts, Host.follow; ENEMIES-behaviours.md l.519, "transferring
  // the parent place when one is still held rather than counting twice"): the Wolf's snag is laid through it,
  // says the place is its own, and the Wolf holds none from that tick (the module's own note of a body's
  // place, `ai.place`, is gone); while his lunges were warned he held it.
  it('the Alpha Dire Wolf\'s Briar Snag is the module\'s follow-up: the place of his card passes to it on the tick it is laid', () => {
    const heading = 'Triple Briar Lunge, Alpha Dire Wolf';
    const card = all.find((c) => c.heading === heading)!;
    const bed = atWindowItself(makeBed());
    const rider = bed.state.rider.pos;
    // Set down beyond the card's range of a rider who stands: his arrival is over before he comes into it
    // (he begins no attack while he arrives), and he lunges from its far edge.
    const e = bed.put(idByName(card.elite).id, 'namedElite', { x: rider.x + eliteNumber(heading, 'range_L') + eliteNumber(heading, 'range_L'), y: rider.y });
    const snag = (): Hazard | undefined => hazardsOf(bed, e).find((h) => h.own['form'] === 'patch' && h.phase !== 'spent');
    let held = false;
    let guard = all.filter((c) => c.elite === card.elite).reduce((sum, c) => sum + c.cooldown, 0);
    while (!snag() && guard-- > 0) {
      held = e.ai['place'] !== undefined;
      bed.step();
    }
    const h = snag();
    expect(h, 'the snag is laid').toBeDefined();
    expect(h!.tellAt).toBe(bed.state.clock.tick);
    expect(h!.own['rule']).toBe(card.patch!.of);
    expect(h!.own['place']).toBe(true);
    expect(held, 'he held his card\'s place on the tick before').toBe(true);
    expect(e.ai['place'], 'and holds none now').toBeUndefined();
    // Nothing of his takes it back while the snag lies and no card of his begins.
    const turn = loopBound(bed, 'the snag gone or a card of his begun');
    while (snag() && e.ai['st'] !== 'tell') {
      turn();
      expect(e.ai['place']).toBeUndefined();
      bed.step();
    }
  });

  // The rest of the snag's site in the real module (../frame.ts, Host.rest; ENEMIES-behaviours.md l.523, "use
  // `LandRule.SiteRest` 1.50 s from the end of the live phase before the same footprint may host another
  // instance"; ENEMIES-elites.md l.111, "obeying `LandRule.SiteRest`"): the hand asks the module to keep it,
  // so that the land's own `siteFree` sees it, and keeps no site of it in its bag.
  it('the Alpha Dire Wolf\'s Briar Snag rests by the module: its footprint is no free site of the land until the rest\'s end after the snag\'s, and the hand\'s bag keeps none', () => {
    const heading = 'Triple Briar Lunge, Alpha Dire Wolf';
    const card = all.find((c) => c.heading === heading)!;
    const bed = atWindowItself(makeBed());
    const rider = bed.state.rider.pos;
    const e = bed.put(idByName(card.elite).id, 'namedElite', { x: rider.x + eliteNumber(heading, 'range_L') + eliteNumber(heading, 'range_L'), y: rider.y });
    const snag = (): Hazard | undefined => hazardsOf(bed, e).find((h) => h.own['form'] === 'patch' && h.phase !== 'spent');
    let guard = all.filter((c) => c.elite === card.elite).reduce((sum, c) => sum + c.cooldown, 0);
    while (!snag() && guard-- > 0) bed.step();
    const h = snag();
    expect(h, 'the snag is laid').toBeDefined();
    const rests = (): Hazard[] => bed.state.hazards.filter((r) => r.phase !== 'spent' && r.own['rest'] === true && r.own['of'] === h!.id);
    expect(rests().length).toBe(1);
    const rest = rests()[0]!;
    expect(rest.own['rule']).toBe(card.patch!.of);
    expect(rest.own['site']).toEqual({ ...h!.shape });
    expect(rest.endAt).toBe(h!.endAt + card.patch!.rest);
    expect((e.ai['elite'] as { sites?: unknown[] }).sites ?? [], 'the bag keeps no site of a rule\'s patch').toEqual([]);
    // The Wolf is taken off the field: the rest is the module's and does not go with him.
    e.gone = true;
    const end = h!.endAt;
    const until = rest.endAt;
    const shape = { ...h!.shape };
    while (bed.state.clock.tick <= end) bed.step();
    expect(snag(), 'the snag is over').toBeUndefined();
    expect(bed.state.clock.tick).toBeLessThan(until);
    expect(siteFree(bed.state, shape), 'the site rests after the snag').toBe(false);
    while (bed.state.clock.tick < until) {
      expect(siteFree(bed.state, shape)).toBe(false);
      bed.step();
    }
    bed.step();
    expect(siteFree(bed.state, shape), 'the rest is over').toBe(true);
  });

  // The glyph is "separately named so it never consumes regular `LandRule.BriarSnagsCap`" (ENEMIES-elites.md
  // l.143): no rule of the land, so it names none and takes no slot of the snags' count. Its site rests all
  // the same ("obeying `LandRule.SiteRest` 1.50 s"; ENEMIES-behaviours.md l.523, "before the same footprint
  // may host another instance"): in the hand's bag, as before, AND with the module, under the glyph's own
  // name, so that the land's rule and every other hand read it (D6 of Land 2, the keeper's row O2392: until
  // Dec 9, 2026 this test held that the module kept no rest of it, and a regular's snag was laid on the
  // glyph's site inside the rest; ./glyph-site-rest.test.ts holds the reader tick by tick).
  it('the Elder Briar Witch\'s glyph is no rule of the land and takes no slot of the snags\' count: its site rests in the hand\'s bag and, under the glyph\'s own name, with the module', () => {
    const heading = 'Crossed Hex-Wands, Elder Briar Witch';
    const card = all.find((c) => c.heading === heading)!;
    expect(card.patch!.rule).toBe(false);
    const bed = atWindowItself(makeBed());
    const rider = bed.state.rider.pos;
    const e = bed.put(idByName(card.elite).id, 'namedElite', { x: rider.x + eliteNumber(heading, 'range_L'), y: rider.y });
    const glyph = (): Hazard | undefined => hazardsOf(bed, e).find((h) => h.own['form'] === 'patch' && h.phase !== 'spent');
    let guard = all.filter((c) => c.elite === card.elite).reduce((sum, c) => sum + c.cooldown, 0);
    while (!glyph() && guard-- > 0) bed.step();
    const h = glyph();
    expect(h, 'the glyph is laid').toBeDefined();
    expect(h!.own['rule']).toBeUndefined();
    const snagRule = all.find((c) => c.patch?.rule)!.patch!.of;
    expect(ruleInPlay(bed.state, snagRule), 'no slot of the snags\' count').toBe(0);
    const at = h!.shape as { x: number; y: number; r: number };
    expect((e.ai['elite'] as { sites?: unknown[] }).sites).toContainEqual({ x: at.x, y: at.y, r: card.patch!.r, until: h!.endAt + card.patch!.rest });
    // The module's mark: one, of the glyph's number and footprint, under its name, to the rest's end.
    const rests = bed.state.hazards.filter((r) => r.own['rest'] === true);
    expect(rests.map((r) => [r.ownerId, r.attack, r.own['rule'], r.own['of'], r.own['site'], r.endAt, r.card, r.mark, r.effect, r.raw])).toEqual([[e.id, card.patch!.of, card.patch!.of, h!.id, { ...h!.shape }, h!.endAt + card.patch!.rest, heading, undefined, 'none', 0]]);
    expect(card.patch!.of, 'separately named').not.toBe(snagRule);
  });

  // Contract 3A3 (src/sim/contract/types.ts, EnemyForm, 'part'): the planted Chime-Staff in the real module,
  // born by its `spawn`, struck through its `damage`, taken off by its `remove` (ENEMIES-elites.md l.540 to
  // l.544; kit/addenda/012-sizes-and-lengths.md, rule 3).
  describe('the Chime Caller\'s planted staff in the real module', () => {
    const NAME = 'Chime Caller';
    const heading = 'Resonant Chime-Staff, Chime Caller';
    const card = all.find((c) => c.heading === heading)!;
    const WEAPON = 'test.weapon' as DataId;
    /** The Caller in the card's range of a rider who stands, stepped until its staff stands: the bed, the Caller and the staff. */
    const planted = (hpMult?: number): { bed: ReturnType<typeof makeBed>; e: Enemy; staff: Enemy } => {
      const bed = atWindowItself(makeBed());
      const rider = bed.state.rider.pos;
      const e = bed.put(idByName(NAME).id, 'namedElite', { x: rider.x + (eliteNumber(heading, 'rangeFrom_L') + eliteNumber(heading, 'range_L')) / 2, y: rider.y }, hpMult);
      const staff = (): Enemy | undefined => bed.state.enemies.find((o) => o.form === 'part' && o.parent === e.id && !o.gone);
      let guard = all.filter((c) => c.elite === NAME).reduce((sum, c) => sum + c.cooldown, 0);
      while (!staff() && guard-- > 0) bed.step();
      expect(staff(), 'the staff is planted').toBeDefined();
      return { bed, e, staff: staff()! };
    };

    it('is a part of the Caller\'s, its target circle the Light row\'s by its name, its health the Light class\'s as grown as the Caller', () => {
      // A Caller of the second level of its land: the growth is the data's own step, by its name.
      const growth = 1 + probe.data.number('level_hp_step');
      const { bed, e, staff } = planted(growth);
      expect(staff.owner).toBe('enemies');
      // "`Light` health class per `BALANCE.md`" (ENEMIES-elites.md l.541): the staff says its own class word
      // (the contract's Enemy.hpClass, "The health class word of the plan"), never its holder's: a reader
      // that asks a part what it is (the weapons' Smite, the lead's ruling of Dec 4, 2026, 4:00 PM MT) is
      // answered by the staff itself.
      expect(staff.hpClass).toBe('Light');
      expect(e.hpClass).not.toBe(staff.hpClass);
      expect(staff.hurtRadius).toBe(settingNumber('enemy_light_hurt_radius_L'));
      expect(staff.radius).toBe(settingNumber('enemy_light_body_radius_L'));
      expect(staff.maxHp).toBeCloseTo(settingNumber('hp_light') * growth);
      expect(staff.hp).toBe(staff.maxHp);
      expect(staff.contact).toBe(false);
      expect(Math.hypot(staff.pos.x - e.pos.x, staff.pos.y - e.pos.y)).toBeCloseTo(eliteNumber(heading, 'plant_L'));
      expect(hazardsOf(bed, e).some((h) => h.attack === card.name)).toBe(true);
    });

    it('a hit of the rider\'s on it lands through the module; the one that takes the last of its health breaks it and the arc with it', () => {
      const { bed, e, staff } = planted();
      const hp = e.hp;
      const some = staff.maxHp / 2;
      expect(bed.modules.enemies.damage(bed.state, bed.ctx, { enemyId: staff.id, amount: some, crit: false, weapon: WEAPON })).toEqual({ dealt: some, killed: false });
      expect(staff.gone).toBe(false);
      // More than is left: what was left is what landed.
      expect(bed.modules.enemies.damage(bed.state, bed.ctx, { enemyId: staff.id, amount: staff.maxHp, crit: false, weapon: WEAPON })).toEqual({ dealt: staff.maxHp - some, killed: false });
      expect(staff.gone).toBe(true);
      expect(e.hp).toBe(hp);
      expect(e.gone).toBe(false);
      const events = [...bed.events, ...bed.ctx.takeEvents()];
      expect(events.filter((x) => x.type === 'enemyBeat' && x.id === e.id).map((x) => (x.type === 'enemyBeat' ? x.beat : ''))).toEqual(['staffBroken']);
      expect(events.filter((x) => x.type === 'enemyHit' && x.id === staff.id).map((x) => (x.type === 'enemyHit' ? x.amount : 0))).toEqual([some, staff.maxHp - some]);
      // No kill, no reward: the staff "shatters into harmless gold dust, no drops" (l.542).
      expect(bed.state.stats.kills).toBe(0);
      expect(bed.calls.drops.length).toBe(0);
      expect(hazardsOf(bed, e).filter((h) => h.phase !== 'spent').length).toBe(0);
      // The Caller reforms for the broken recovery and never chimes: no mark of the card goes live.
      bed.step(card.prop!.recovery, () => expect(hazardsOf(bed, e).some((h) => h.attack === card.name && h.phase === 'live')).toBe(false));
    });

    it('a Caller killed in the tell takes its staff with it, with no pulse (l.542)', () => {
      const { bed, e, staff } = planted();
      bed.modules.enemies.kill(bed.state, bed.ctx, e.id, WEAPON);
      expect(e.gone).toBe(true);
      expect(staff.gone).toBe(true);
      expect(hazardsOf(bed, e).filter((h) => h.phase !== 'spent').length).toBe(0);
      const events = [...bed.events, ...bed.ctx.takeEvents()];
      expect(events.some((x) => x.type === 'enemyBeat' && x.beat === 'staffBroken')).toBe(false);
    });

    // "a stationary, targetable, non-solid breakable support prop (`Light` health class per `BALANCE.md`, zero
    // contact damage, never blocks riding ...)" (ENEMIES-elites.md l.540). How a body stands against the
    // rider's mount is the rider's reading (src/sim/rider/stand.ts, standOf; BALANCE-feel.md l.249, a small
    // body yields and each one overlapped slows the knight; l.250, a Heavy or an Elite is slid round): the
    // staff cannot yield, and what never blocks riding is no body to the mount, as a boss's part is none.
    it('to the rider\'s mount it is no body: it never blocks riding, and the Caller that holds it stands as an elite does', () => {
      const { bed, e, staff } = planted();
      expect(standOf(bed.state, e)).toBe('heavy');
      expect(standOf(bed.state, staff)).toBe('none');
    });

    // The manager's BUILD-57, point 4 (d): "THE PLANTED STAFF IS NEVER MOVED BY A PUSH: the plan calls it
    // `stationary` (ENEMIES-elites.md l.541), and `Push never erases a live floor mark or moves a scripted
    // object` (BALANCE-build.md l.112)." A keeper of what stood as built: the module's own words for a push
    // (EnemiesModule.pushShare, EnemiesModule.push) and a push written as a weapon writes it (SharedStatus.push).
    it('no push moves it: it takes no share of one, a push about it leaves none waiting, one written on it is never taken, and the staff and its arc stand as planted', () => {
      const { bed, e, staff } = planted();
      const at = { x: staff.pos.x, y: staff.pos.y };
      const marks = (): string => JSON.stringify(hazardsOf(bed, e).filter((h) => h.attack === card.name && h.phase !== 'spent').map((h) => h.shape));
      const laid = marks();
      const far = bed.data.number('control_push_cap_L');
      // Beside the staff, so that the push has a way to send it; the rider's side, the open wedge's.
      const from = { x: staff.pos.x - staff.hurtRadius, y: staff.pos.y };
      // The same push is one that moves a body: a regular set down by the staff is left it.
      const other = bodiesOf(bed).find((b) => b.form === 'regular')!;
      const by = bed.put(other.body, 'regular', { x: staff.pos.x, y: staff.pos.y + staff.hurtRadius });
      expect(bed.modules.enemies.pushShare!(bed.state, bed.ctx, staff, from)).toBe(0);
      bed.modules.enemies.push!(bed.state, bed.ctx, from, far, far);
      expect(sharedStatus(by).push, 'the push is one a body takes').toBeDefined();
      expect(sharedStatus(staff).push).toBeUndefined();
      let ticks = 0;
      while (!staff.gone && ticks <= card.acts[0]!.tell + card.acts[0]!.strike) {
        if (staff.targetable) {
          bed.modules.enemies.push!(bed.state, bed.ctx, from, far, far);
          expect(sharedStatus(staff).push).toBeUndefined();
          // As a weapon writes it, with no share asked: the staff has no move in which it would be taken.
          sharedStatus(staff).push = { x: far, y: 0, tick: bed.state.clock.tick };
        }
        bed.step();
        ticks += 1;
        // The written push is taken by nobody and waits in the staff's bag: the test takes its own away.
        delete sharedStatus(staff).push;
        if (staff.gone) break;
        expect([staff.pos.x, staff.pos.y]).toEqual([at.x, at.y]);
        if (staff.targetable) expect(marks()).toBe(laid);
      }
      expect(ticks).toBeGreaterThan(card.acts[0]!.tell / 2);
    });

    // The lead's ruling of Dec 4, 2026, 12:57 PM MT (BUILD-57, 4 (c) and (d)): "On a part of an enemy that is
    // an object and no body of its own (the planted Chime-Staff first ...) NO push, NO root and NO Freeze is
    // laid, and so no mark of one is ever drawn on it: what is shown is true. The staff's tell runs on and it
    // pulses at its time unless it is broken." The laying is the weapons' (src/sim/weapons/frame.ts: `root`,
    // `freeze`; the weapons' module's `freeze`, the Phial's); here the staff of the real module under each.
    describe('no root and no Freeze is laid on it, and it is never told held', () => {
      type Lay = (bed: Bed, on: Enemy) => void;
      const SOURCE = 'test.weapon' as DataId;
      /** The Snares' root (frame.ts `root`), by a fire of this tick. */
      const rootBy: Lay = (bed, on) => {
        const slot = { item: SOURCE, rank: settingNumber('rank_cap'), form: 'base' as const, since: bed.state.clock.tick, own: {} };
        root({ state: bed.state, ctx: bed.ctx, slot, own: slot.own, id: SOURCE, key: '', now: bed.state.clock.tick, d: bed.state.build.derived, prefix: 'w', evolved: false }, on, settingNumber('snare_root_s'));
      };
      /** A weapon's Freeze (frame.ts `freeze`). */
      const freezeBy: Lay = (bed, on) => freeze({ now: bed.state.clock.tick, ctx: bed.ctx, state: bed.state, id: SOURCE }, on);
      /** The Phial's Freeze, by the weapons' module's own word (the contract's `weapons.freeze`). */
      const phialBy: Lay = (bed, on) => weapons.freeze!(bed.state, bed.ctx, on.id, settingNumber('status_freeze_s'), settingNumber('hard_body_control_slow'), settingNumber('status_freeze_s'), SOURCE);
      const KEYS = ['rootUntil', 'frozenUntil', 'freezeImmuneUntil', 'slow'];
      const HELD = ['root', 'frozen', 'slow'];
      /** The staff's ride from its planting to its recall, a control laid on it on its first tick (or none): the tick of the pulse and what was seen of the staff. */
      const ride = (lay?: Lay) => {
        const { bed, e, staff } = planted();
        const from = bed.state.clock.tick;
        const stun = staff.stunUntil;
        // The same word on a body beside it is taken: the control of the control.
        const other = bodiesOf(bed).find((b) => b.form === 'regular')!;
        const by = bed.put(other.body, 'regular', { x: staff.pos.x, y: staff.pos.y + staff.hurtRadius });
        expect(staff.targetable).toBe(true);
        if (lay) {
          lay(bed, by);
          expect(KEYS.some((k) => by.status[k] !== undefined), 'the word is one a body takes').toBe(true);
          lay(bed, staff);
        }
        const kept = KEYS.filter((k) => staff.status[k] !== undefined);
        const told: string[] = [];
        let pulse = -1;
        let slowed = false;
        let guard = card.acts[0]!.tell + card.acts[0]!.strike + card.recovery;
        while (!staff.gone && guard-- > 0) {
          bed.step();
          // The weapons' two readings of a tick (src/sim/weapons/index.ts, fire): the statuses' clocks, then what is shown.
          tickStatuses(bed.state, bed.ctx);
          showStatuses(bed.state, bed.ctx);
          for (const name of staff.shown ?? []) if (HELD.includes(name) && !told.includes(name)) told.push(name);
          if (staff.slowMult < 1) slowed = true;
          if (pulse < 0 && hazardsOf(bed, e).some((h) => h.attack === card.name && h.phase === 'live')) pulse = bed.state.clock.tick - from;
        }
        const laid = [...bed.events, ...bed.ctx.takeEvents()].filter((x) => x.type === 'statusLaid' && x.id === staff.id).map((x) => (x.type === 'statusLaid' ? x.status : ''));
        return { kept, told, laid, slowed, stunned: staff.stunUntil > stun, pulse, gone: staff.gone };
      };
      const plain = ride();

      it('with nothing laid the staff pulses and is recalled, told nothing', () => {
        expect(plain).toEqual({ kept: [], told: [], laid: [], slowed: false, stunned: false, pulse: card.acts[0]!.tell, gone: true });
      });

      it.each([['a root (the Snares\')', rootBy], ['a weapon\'s Freeze', freezeBy], ['the Phial\'s Freeze', phialBy]] as const)('%s on the planted staff is never taken: nothing kept in its bag, no stun, nothing told or shown, the pulse at its time', (_name, lay) => {
        expect(ride(lay)).toEqual(plain);
      });
    });

    // The lead's ruling of Dec 4, 2026, 4:00 PM MT (BUILD-57, 4 (e)), on the four marks that are no control:
    // "1. ROT on the planted staff: stands as built. 2. SHOCK: stands as built. 3. CHILL: none laid, as built.
    // 4. SMITE: NO Smite on the staff. The hit lands plain: no bonus, no flag on the hit, nothing shown (l.89:
    // An ordinary helper does not inherit its caller's class; the staff is of the Light health class)."
    // The plan: game-plan/BALANCE-build.md l.90 (Rot: "All non-scripted damage gains the strongest unexpired
    // bonus"), l.88 (Shock: "First landed direct weapon damage consumes the visible charge"), l.87 (Chill:
    // "move-speed loss", "Zero direct DPS from Chill/Freeze"), l.89 (Smite: "Flag of this hit, not a debuff
    // ... Elites, giants, bosses and lords all qualify"); game-plan/ENEMIES-elites.md l.541 (the staff:
    // "stationary, targetable, non-solid breakable support prop (`Light` health class ...)"). The laying and
    // the hit are the weapons' (src/sim/weapons/frame.ts: `addRot`, `addShock`, `addChill`, `hit`); here the
    // staff of the real module under each, in its tell, on the tick it is found planted.
    describe('Rot and Shock stand on it and pay, no Chill is laid on it, and a Smite hit lands on it plain', () => {
      const SOURCE = 'test.weapon' as DataId;
      // A count of the test, not of the game: the staff's health in so many hits, so the hits of a case leave it standing.
      const SHARE = 8;
      const fireOf = (bed: Bed): Fire => {
        const slot = { item: SOURCE, rank: settingNumber('rank_cap'), form: 'base' as const, since: bed.state.clock.tick, own: {} };
        return { state: bed.state, ctx: bed.ctx, slot, own: slot.own, id: SOURCE, key: '', now: bed.state.clock.tick, d: bed.state.build.derived, prefix: 'w', evolved: false };
      };
      /** One direct hit of a weapon's on a body, a share of the staff's health as its row: what landed, over the same hit with no mark on the body and none on the hit. */
      const strike = (bed: Bed, on: Enemy, staff: Enemy, options?: HitOptions): number => {
        const r = hit(fireOf(bed), on, staff.maxHp / SHARE, options);
        expect(r.killed).toBe(false);
        return r.dealt / (r.basis * (r.crit ? settingNumber('crit_damage_mult') : 1));
      };
      /** The weapons' two readings of a tick (src/sim/weapons/index.ts, fire), and what the body then shows. */
      const shownBy = (bed: Bed, on: Enemy): readonly string[] => {
        tickStatuses(bed.state, bed.ctx);
        showStatuses(bed.state, bed.ctx);
        return on.shown ?? [];
      };
      // What the test takes off the ctx is kept, so that two readings of a case see the same events.
      const taken = new WeakMap<Bed, ReturnType<Bed['ctx']['takeEvents']>>();
      const eventsOf = (bed: Bed) => {
        const kept = [...(taken.get(bed) ?? []), ...bed.ctx.takeEvents()];
        taken.set(bed, kept);
        return [...bed.events, ...kept];
      };
      const laidOn = (bed: Bed, on: Enemy): string[] => eventsOf(bed).filter((x) => x.type === 'statusLaid' && x.id === on.id).map((x) => (x.type === 'statusLaid' ? x.status : ''));
      const hitsOn = (bed: Bed, on: Enemy) => eventsOf(bed).flatMap((x) => (x.type === 'enemyHit' && x.id === on.id ? [{ smite: x.smite === true, shockSpent: x.shockSpent === true }] : []));

      it('with no mark on it a hit lands its row whole, nothing shown', () => {
        const { bed, staff } = planted();
        expect(staff.targetable).toBe(true);
        expect(strike(bed, staff, staff)).toBeCloseTo(1);
        expect(shownBy(bed, staff)).toEqual([]);
        expect(hitsOn(bed, staff)).toEqual([{ smite: false, shockSpent: false }]);
      });

      it('Rot is laid on it, told and shown, and every hit on it while the mark stands lands with the Rot\'s share more', () => {
        const { bed, staff } = planted();
        addRot(fireOf(bed), staff, settingNumber('status_rot_s'));
        expect(staff.status['rot']).toBeDefined();
        expect(shownBy(bed, staff)).toEqual(['rot']);
        const more = 1 + settingNumber('status_rot_damage_taken');
        expect(strike(bed, staff, staff)).toBeCloseTo(more);
        expect(strike(bed, staff, staff)).toBeCloseTo(more);
        expect(shownBy(bed, staff)).toEqual(['rot']);
        expect(laidOn(bed, staff)).toEqual(['rot']);
      });

      it('Shock is laid on it, told and shown; the next direct hit on it spends the charge and lands with its share more, the hit after lands plain', () => {
        const { bed, staff } = planted();
        addShock(fireOf(bed), staff);
        expect(staff.status['shock']).toBeDefined();
        expect(shownBy(bed, staff)).toEqual(['shock']);
        expect(strike(bed, staff, staff)).toBeCloseTo(1 + settingNumber('status_shock_bonus'));
        expect(shownBy(bed, staff)).toEqual([]);
        expect(strike(bed, staff, staff)).toBeCloseTo(1);
        expect(hitsOn(bed, staff)).toEqual([{ smite: false, shockSpent: true }, { smite: false, shockSpent: false }]);
        expect(laidOn(bed, staff)).toEqual(['shock']);
      });

      it('no Chill is laid on it: nothing kept in its bag, no slow, nothing told or shown, and a hit lands plain; the same word on a body beside it is taken', () => {
        const { bed, staff } = planted();
        const other = bodiesOf(bed).find((b) => b.form === 'regular')!;
        const by = bed.put(other.body, 'regular', { x: staff.pos.x, y: staff.pos.y + staff.hurtRadius });
        addChill(fireOf(bed), by);
        addChill(fireOf(bed), staff);
        expect(by.status['chill'], 'the word is one a body takes').toBeDefined();
        expect(staff.status['chill']).toBeUndefined();
        tickStatuses(bed.state, bed.ctx);
        showStatuses(bed.state, bed.ctx);
        expect(by.shown).toContain('chill');
        expect(staff.shown ?? []).toEqual([]);
        expect(staff.slowMult < 1).toBe(false);
        expect(strike(bed, staff, staff)).toBeCloseTo(1);
        expect(laidOn(bed, staff)).toEqual([]);
        expect(laidOn(bed, by)).toEqual(['chill']);
      });

      it('a hit marked with Smite lands on it plain: no share more, no flag on the hit, nothing shown; the same hit on the Caller that holds it is a Smite', () => {
        const { bed, e, staff } = planted();
        expect(strike(bed, e, staff, { smite: true })).toBeCloseTo(1 + settingNumber('status_smite_bonus'));
        expect(shownBy(bed, e)).toEqual(['smite']);
        expect(hitsOn(bed, e)).toEqual([{ smite: true, shockSpent: false }]);
        expect(strike(bed, staff, staff, { smite: true })).toBeCloseTo(1);
        expect(shownBy(bed, staff)).toEqual([]);
        expect(hitsOn(bed, staff)).toEqual([{ smite: false, shockSpent: false }]);
      });
    });

    it('unbroken, it is recalled when the chime is over: no part of the Caller\'s stands in the recovery', () => {
      const { bed, e, staff } = planted();
      let live = false;
      let guard = card.acts[0]!.tell + card.acts[0]!.strike + card.recovery;
      while (!staff.gone && guard-- > 0) {
        bed.step();
        if (hazardsOf(bed, e).some((h) => h.attack === card.name && h.phase === 'live')) live = true;
      }
      expect(live, 'the chime pulsed').toBe(true);
      expect(staff.gone).toBe(true);
      expect(e.gone).toBe(false);
    });
  });

  // The manager's BUILD-31, item 7d (ENEMIES-elites.md l.390; ENEMIES-behaviours.md l.38): "Ashen Finality
  // holds an elite place from the lethal hit through its Hit; a place its body's own attack held is free for it
  // on the lethal tick; with none free it is skipped as the card skips it; it never waits and never goes over
  // the ceiling." Here in the real module: its kill, its count of the land's places, its asking of the way out.
  describe('Ashen Finality in the real module: a Level 6 Dread Champion killed', () => {
    const NAME = 'Dread Champion';
    const RUSH = 'Twin-Blade Rush, Dread Champion';
    const veteranCards = (bed: Bed) => eliteCards((s) => bed.ctx.ticks(s), bed.data.stepHz, true).filter((c) => c.elite === NAME);
    const veteran = (): Bed => {
      const bed = atWindowItself(makeBed());
      bed.state.meta.level = { ...bed.state.meta.level, level: bed.data.number('elite_veteran_from_level') };
      return bed;
    };
    const ceiling = (bed: Bed): number => warningBudget(bed.state.meta.level.land);
    const death = (bed: Bed) => veteranCards(bed).find((c) => c.death !== null)!.death!;
    /**
     * The i-th of a column of places far from the rider, the rings of which stand clear of one another and each
     * whole in the window: two of his rush's ranges ahead of the rider, the first level with him and each two
     * after it a range farther up and down the column. (They stood in a row away from him, all but the first
     * past the window's side: a ring the window does not show whole is skipped now, ENEMIES-behaviours.md l.37,
     * the mapper's row O925, ./cards-window.test.ts.)
     */
    const far = (bed: Bed, i: number) => {
      const range = eliteNumber(RUSH, 'range_L');
      const steps = Math.ceil(i / 2);
      return { x: bed.state.rider.pos.x + range + range, y: bed.state.rider.pos.y + (i % 2 === 1 ? steps : -steps) * range };
    };
    const rings = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['stays'] === true && h.phase !== 'spent');
    /** The places of the land in use, as the module counts them: the bodies' and the follow-ups'. */
    const inUse = (bed: Bed): number =>
      bed.state.enemies.filter((o) => !o.gone && o.ai['place'] !== undefined).length + bed.state.hazards.filter((h) => h.own['place'] === true && h.phase !== 'spent' && bed.state.clock.tick < h.endAt).length;
    /** A veteran set down and killed where he stands, holding no place: his ring, if one was shown. */
    const fell = (bed: Bed, i: number): Hazard | undefined => {
      const e = bed.put(idByName(NAME).id, 'namedElite', far(bed, i));
      expect(e.ai['place']).toBeUndefined();
      bed.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
      return rings(bed).find((h) => h.ownerId === e.id);
    };
    /** A veteran in the tell of his rush, his card's place held. */
    const inTell = (bed: Bed): Enemy => {
      const rider = bed.state.rider.pos;
      const e = bed.put(idByName(NAME).id, 'namedElite', { x: rider.x + eliteNumber(RUSH, 'range_L') + eliteNumber(RUSH, 'range_L'), y: rider.y });
      let guard = veteranCards(bed).reduce((sum, c) => sum + c.cooldown, 0);
      while (!(e.ai['st'] === 'tell' && e.ai['place'] !== undefined) && guard-- > 0) bed.step();
      expect(e.ai['place'], 'he holds his card\'s place').toBeDefined();
      return e;
    };
    /** The riders' modules a test wrote a double on: taken off again after each test (the stubs are shared). */
    const doubled: object[] = [];
    afterEach(() => {
      for (const rider of doubled.splice(0)) {
        delete (rider as { wayOut?: unknown }).wayOut;
        delete (rider as { tellWayOut?: unknown }).tellWayOut;
      }
    });
    const double = (bed: Bed, open: () => boolean): { asks: number[]; told: string[] } => {
      const way = { asks: [] as number[], told: [] as string[] };
      doubled.push(bed.ctx.modules.rider);
      Object.assign(bed.ctx.modules.rider, {
        wayOut(state: { hazards: Hazard[]; rider: { pos: { x: number; y: number } }; clock: { tick: number } }) {
          way.asks.push(state.hazards.filter((h) => h.phase !== 'spent').length);
          return open() ? { place: { ...state.rider.pos }, at: state.clock.tick, still: true } : null;
        },
        tellWayOut: (_state: unknown, outcome: string) => void way.told.push(outcome),
      });
      return way;
    };

    it('the ring is shown and holds a place of the land from the lethal tick through its Hit, and no longer', () => {
      const bed = veteran();
      const tick = bed.state.clock.tick;
      const ring = fell(bed, 0);
      expect(ring, 'the ring is shown').toBeDefined();
      expect(ring!.tellAt).toBe(tick);
      expect(ring!.own['place']).toBe(true);
      expect(ring!.endAt).toBe(tick + death(bed).tell + death(bed).live);
      expect(inUse(bed)).toBe(1);
      let hit = false;
      while (bed.state.clock.tick < ring!.endAt - 1) {
        bed.step();
        expect(inUse(bed)).toBe(1);
        hit = hit || ring!.phase === 'live';
      }
      expect(hit, 'its Hit ran while the place was held').toBe(true);
      bed.step();
      expect(inUse(bed)).toBe(0);
    });

    it('a plain Champion killed leaves none', () => {
      const bed = atWindowItself(makeBed());
      expect(bed.state.meta.level.level).toBeLessThan(bed.data.number('elite_veteran_from_level'));
      expect(fell(bed, 0)).toBeUndefined();
      expect(bed.state.hazards.length).toBe(0);
    });

    it('it never goes over the ceiling and never waits: with every place of the land held the next is skipped, and no ring of it comes later', () => {
      const bed = veteran();
      const most = ceiling(bed);
      for (let i = 0; i < most; i++) expect(fell(bed, i), `ring ${i + 1} of ${most}`).toBeDefined();
      expect(inUse(bed)).toBe(most);
      expect(fell(bed, most), 'one over the ceiling').toBeUndefined();
      expect(rings(bed).length).toBe(most);
      // The rings end, the places come free: the skipped one is not shown late.
      bed.step(death(bed).tell + death(bed).live);
      expect(inUse(bed)).toBe(0);
      bed.step(death(bed).tell + death(bed).live);
      expect(bed.state.hazards.filter((h) => h.phase !== 'spent').length).toBe(0);
      // And a death after them has its ring again.
      expect(fell(bed, most + 1)).toBeDefined();
    });

    it('the place his own card held is free for it on the lethal tick: shown with every other place of the land held, the count unchanged', () => {
      const bed = veteran();
      const e = inTell(bed);
      const most = ceiling(bed);
      for (let i = 1; i < most; i++) expect(fell(bed, i)).toBeDefined();
      expect(inUse(bed)).toBe(most);
      bed.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
      const ring = rings(bed).find((h) => h.ownerId === e.id);
      expect(ring, 'the ring is shown').toBeDefined();
      expect(ring!.own['place']).toBe(true);
      expect(e.ai['place']).toBeUndefined();
      expect(inUse(bed)).toBe(most);
      // His own marks ended with him: the ring is all that is left of him.
      expect(hazardsOf(bed, e).filter((h) => h.phase !== 'spent')).toEqual([ring]);
    });

    it.each([['holding no place', false], ['holding his card\'s place', true]] as const)('a blocked exit, %s: skipped, asked once with the ring alone on the ground of him, told cancelled, and no place is left held', (_name, held) => {
      const bed = veteran();
      const e = held ? inTell(bed) : bed.put(idByName(NAME).id, 'namedElite', far(bed, 0));
      const way = double(bed, () => false);
      bed.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
      expect(rings(bed).length).toBe(0);
      expect(way.asks).toEqual([1]);
      expect(way.told).toEqual(['cancelled']);
      expect(inUse(bed)).toBe(0);
      bed.step(death(bed).tell + death(bed).live);
      expect(bed.state.hazards.filter((h) => h.phase !== 'spent').length).toBe(0);
    });

    it('an open exit: asked once, told begun', () => {
      const bed = veteran();
      const way = double(bed, () => true);
      expect(fell(bed, 0)).toBeDefined();
      expect(way.asks).toEqual([1]);
      expect(way.told).toEqual(['begun']);
    });
  });
});
