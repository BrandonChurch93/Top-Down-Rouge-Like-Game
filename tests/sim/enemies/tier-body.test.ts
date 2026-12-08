// THE TIER IS A WORD OF THE BODY (the lead's order of Dec 7, 2026, 9:35 AM MT, "THE TOUGHER TIER BY THE
// CLOCK"; game-plan/ENEMIES-behaviours.md l.717 to l.719, l.643, l.645). The director says which arrivals of
// a level are the tougher form of their role (src/sim/director/tier.ts) and asks for each by one word at its
// birth; the enemies read that word and no number of the level. What a tougher body does is its cards'
// (l.717, "Changes are in each card"): each card's `tougher_<name>` measure, read here from the data's views.
// No number of the game is typed: the levels are the setting's and the view's, the measures the cards' own.
import { describe, expect, it } from 'vitest';
import { roleCaps, views } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import type { DataId, Enemy } from '../../../src/sim/contract/index';
import { bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { markTougher, num, tierNum, tougher } from '../../../src/sim/enemies/reads';
import { childClassOf, splitter } from '../../../src/sim/enemies/splitter';
import { summoner } from '../../../src/sim/enemies/summoner';
import { VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

/** The time limit of a test of this file, in milliseconds: a made bed and a few steps; no number of the game. */
const LIMIT_MS = 240_000;

/** A body's health asked as its class has it: the multiplier that changes nothing (the driver's own default). */
const NO_GROWTH = 1;

const SPLIT = 'Split, Splitter on death';
const BROOD = 'Backlog Brood, elite Splitter on death';
const RAISE = 'Raise, Summoner';
const BIRTH = 'splitter.birth';
// A Splitter and a Summoner of the rosters, by their names (the hands' own tests name the same).
const WRAITH = { land: 'LA4', name: 'Sand Wraith' };
const PRIEST = { land: 'LA4', name: 'Mirage Priest' };

/** Every measure a card names twice, plain and `tougher_`: the heading and the plain name. */
const PAIRS: { heading: string; name: string }[] = [views.enemyAttacks.cards, views.behaviourAttacks.cards]
  .flatMap((cards) => Object.entries(cards as Record<string, { numbers: Record<string, number | undefined> }>))
  .flatMap(([heading, card]) => Object.keys(card.numbers)
    .filter((key) => key.startsWith('tougher_') && card.numbers[key.slice('tougher_'.length)] !== undefined)
    .map((key) => ({ heading, name: key.slice('tougher_'.length) })));

/** The levels of the tier a bed is laid on: its first, the late mix cap's, and the one after it. */
function tierLevels(bed: { data: Bed['data'] }): number[] {
  const cap = roleCaps().capstoneLevels.from;
  return [bed.data.number('tier2_from_level'), cap, cap + 1];
}

function onLevel<B extends { state: Bed['state'] }>(bed: B, level: number): B {
  bed.state.meta.level = { ...bed.state.meta.level, level };
  return bed;
}

const hp = (bed: { data: Bed['data'] }, cls: string): number => bed.data.number(`hp_${cls.toLowerCase()}` as SettingName);

describe('the tier is a word of the body, no number of the level', () => {
  it('the word at the spawn (the contract\'s SpawnRequest.tougher, Enemy.tougher): a body asked for tougher carries `tougher`, a body asked for plain no such key, and the bag of neither moves by it', { timeout: LIMIT_MS }, () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const body = bodyId(bed.data, WRAITH.land, WRAITH.name);
    const pos = { x: bed.state.rider.pos.x + bed.state.view.w, y: bed.state.rider.pos.y };
    const plain = enemies.spawn(bed.state, bed.ctx, { body, form: 'regular', pos, hpMult: NO_GROWTH, hp: null, slot: -1 });
    const asked = enemies.spawn(bed.state, bed.ctx, { body, form: 'regular', pos, hpMult: NO_GROWTH, hp: null, slot: -1, tougher: true });
    expect(['tougher' in plain, plain.tougher === true, tougher(plain)]).toEqual([false, false, false]);
    expect([asked.tougher, tougher(asked)]).toEqual([true, true]);
    expect(Object.keys(asked.ai)).toEqual(Object.keys(plain.ai));
  });

  it('the word in the test\'s hand: `markTougher` writes what the spawn writes', { timeout: LIMIT_MS }, () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const e = bed.put(bodyId(bed.data, WRAITH.land, WRAITH.name), 'regular', { x: bed.state.rider.pos.x + bed.state.view.w, y: bed.state.rider.pos.y });
    const bag = Object.keys(e.ai);
    markTougher(e);
    expect([e.tougher, tougher(e), Object.keys(e.ai)]).toEqual([true, true, bag]);
  });

  it('the data: cards name measures of the tougher tier, each beside its plain one and not equal to it', { timeout: LIMIT_MS }, () => {
    expect(PAIRS.length).toBeGreaterThan(0);
    for (const { heading, name } of PAIRS) expect(num(heading, `tougher_${name}`), `${heading}: ${name}`).not.toBe(num(heading, name));
  });

  it('a body the enemies bear carries no word, on a level of the tier too: the level\'s number alone makes no body tougher', { timeout: LIMIT_MS }, () => {
    for (const level of tierLevels(makeBed(undefined, VIEW_OF_ONE))) {
      const bed = onLevel(makeBed(undefined, VIEW_OF_ONE), level);
      const e = bed.put(bodyId(bed.data, WRAITH.land, WRAITH.name), 'regular', { x: bed.state.rider.pos.x + bed.state.view.w, y: bed.state.rider.pos.y });
      expect(tougher(e), `level ${level}`).toBe(false);
      expect('tougher' in e, `level ${level}`).toBe(false);
    }
  });

  it('every measure of the tier: a plain body reads the card\'s plain one on a level of the tier, a tougher body the tougher one', { timeout: LIMIT_MS }, () => {
    for (const level of tierLevels(makeBed(undefined, VIEW_OF_ONE))) {
      const bed = onLevel(makeBed(undefined, VIEW_OF_ONE), level);
      const at = { x: bed.state.rider.pos.x + bed.state.view.w, y: bed.state.rider.pos.y };
      const plain = bed.put(bodyId(bed.data, WRAITH.land, WRAITH.name), 'regular', at);
      const tough = bed.put(bodyId(bed.data, WRAITH.land, WRAITH.name), 'regular', { x: at.x, y: at.y + bed.state.view.h });
      markTougher(tough);
      expect(tougher(tough)).toBe(true);
      for (const { heading, name } of PAIRS) {
        expect(tierNum(plain, heading, name), `plain, level ${level}, ${heading}: ${name}`).toBe(num(heading, name));
        expect(tierNum(tough, heading, name), `tougher, level ${level}, ${heading}: ${name}`).toBe(num(heading, `tougher_${name}`));
      }
    }
  });
});

describe('a Splitter\'s children take the tier of the body they broke from (ENEMIES-behaviours.md l.347, "Tougher children are Light instead of Fodder")', () => {
  /** A Splitter killed on a level of the tier, and its brood once the birth circles have borne. */
  function brood(form: 'regular' | 'elite', tough: boolean): { bed: HandBed; e: Enemy; circles: number[]; born: Enemy[] } {
    const bed = onLevel(makeHandBed([splitter], undefined, VIEW_OF_ONE), bed0.data.number('tier2_from_level'));
    bed.rider({ x: bed.state.view.w, y: 0 });
    const e = bed.put(WRAITH.land, WRAITH.name, form, { x: 0, y: 0 });
    if (tough) markTougher(e);
    bed.kill(e);
    const circles = bed.state.hazards.filter((h) => h.own['hand'] === BIRTH).map((h) => (h.shape.kind === 'circle' ? h.shape.r : NaN));
    bed.step(bed.ctx.ticks(num(SPLIT, 'tell_s')));
    return { bed, e, circles, born: bed.children.filter((c) => !c.gone) };
  }
  const bed0 = makeHandBed([splitter], undefined, VIEW_OF_ONE);
  const radius = (cls: string): number => bed0.data.number(`enemy_${cls.toLowerCase()}_body_radius_L` as SettingName);

  it('the data: the two classes of a child differ, in word and in size', { timeout: LIMIT_MS }, () => {
    expect(childClassOf(true)).not.toBe(childClassOf(false));
    expect(radius(childClassOf(true))).not.toBe(radius(childClassOf(false)));
  });

  it('a plain Splitter on a level of the tier: its circles are the plain child\'s size, its children the plain class, none with the word', { timeout: LIMIT_MS }, () => {
    const { circles, born } = brood('regular', false);
    expect(born.length).toBeGreaterThan(0);
    expect(circles.length).toBe(born.length);
    for (const r of circles) expect(r).toBe(radius(childClassOf(false)));
    for (const c of born) expect([c.hpClass, tougher(c)]).toEqual([childClassOf(false), false]);
  });

  it('a tougher Splitter: its circles are the tougher child\'s size, its children the tougher class, each with the word', { timeout: LIMIT_MS }, () => {
    const { circles, born } = brood('regular', true);
    expect(born.length).toBeGreaterThan(0);
    expect(circles.length).toBe(born.length);
    for (const r of circles) expect(r).toBe(radius(childClassOf(true)));
    for (const c of born) expect([c.hpClass, tougher(c)]).toEqual([childClassOf(true), true]);
  });

  it('an elite holds no tier: with the word on its body both groups of its brood are the plain class, none with the word', { timeout: LIMIT_MS }, () => {
    const { bed, circles, born } = brood('elite', true);
    expect(born.length).toBeGreaterThan(0);
    for (const r of circles) expect(r).toBe(radius(childClassOf(false)));
    // The second group (l.351): its wait after the first group's rise, then its own tell.
    bed.step(bed.ctx.ticks(num(SPLIT, 'rise_s')) + bed.ctx.ticks(num(BROOD, 'secondGap_s')) + bed.ctx.ticks(num(BROOD, 'secondTell_s')));
    const all = bed.children.filter((c) => !c.gone);
    expect(all.length).toBeGreaterThan(born.length);
    for (const c of all) expect([c.hpClass, tougher(c)]).toEqual([childClassOf(false), false]);
  });

  it('the module: a Small Child asked for with the word is born with it and with its class\'s health, one asked for without is plain', { timeout: LIMIT_MS }, () => {
    const bed = onLevel(makeBed(undefined, VIEW_OF_ONE), bed0.data.number('tier2_from_level'));
    const body: DataId = bodyId(bed.data, WRAITH.land, WRAITH.name);
    const host = hostOf(bed.state, bed.ctx);
    const at = (n: number) => ({ x: bed.state.rider.pos.x + bed.state.view.w, y: bed.state.rider.pos.y + n * bed.state.view.h });
    const parent = bed.put(body, 'regular', at(0));
    const tough = host.spawnChild(body, at(1), null, { hpClass: childClassOf(true), of: parent.id, tough: true })!;
    const plain = host.spawnChild(body, at(1 + 1), null, { hpClass: childClassOf(false), of: parent.id })!;
    expect([tough.hpClass, tougher(tough), tough.maxHp]).toEqual([childClassOf(true), true, hp(bed, childClassOf(true))]);
    expect([plain.hpClass, tougher(plain), plain.maxHp]).toEqual([childClassOf(false), false, hp(bed, childClassOf(false))]);
  });
});

describe('a Summoner\'s adds are plain (ENEMIES-behaviours.md l.373 names no tier of a summon)', () => {
  it('the hand: the adds a tougher Summoner raises carry no word', { timeout: LIMIT_MS }, () => {
    const bed = onLevel(makeHandBed([summoner], undefined, VIEW_OF_ONE), makeHandBed([summoner], undefined, VIEW_OF_ONE).data.number('tier2_from_level'));
    bed.rider({ x: (num(RAISE, 'rangeFrom_L') + num(RAISE, 'range_L')) / 2, y: 0 });
    const e = bed.put(PRIEST.land, PRIEST.name, 'regular', { x: 0, y: 0 });
    markTougher(e);
    expect(bed.until(() => bed.children.length > 0)).toBe(true);
    for (const c of bed.children) expect(tougher(c)).toBe(false);
  });

  it('the module: a child born of a tougher body by no Small Child\'s word is plain', { timeout: LIMIT_MS }, () => {
    const bed = onLevel(makeBed(undefined, VIEW_OF_ONE), makeBed(undefined, VIEW_OF_ONE).data.number('tier2_from_level'));
    const at = (n: number) => ({ x: bed.state.rider.pos.x + bed.state.view.w, y: bed.state.rider.pos.y + n * bed.state.view.h });
    const parent = bed.put(bodyId(bed.data, PRIEST.land, PRIEST.name), 'regular', at(0));
    markTougher(parent);
    const child = hostOf(bed.state, bed.ctx).spawnChild(bodyId(bed.data, WRAITH.land, WRAITH.name), at(1), parent)!;
    expect(child).not.toBeNull();
    expect(tougher(child)).toBe(false);
  });
});

describe('the enemies write the word on no body of their own', () => {
  it('through steps of the module on a level of the tier a plain body stays plain and a tougher one tougher', { timeout: LIMIT_MS }, () => {
    const bed = onLevel(makeBed(undefined, VIEW_OF_ONE), makeBed(undefined, VIEW_OF_ONE).data.number('tier2_from_level'));
    const at = (n: number) => ({ x: bed.state.rider.pos.x + bed.state.view.w / 2, y: bed.state.rider.pos.y + n });
    const plain = bed.put(bodyId(bed.data, WRAITH.land, WRAITH.name), 'regular', at(0));
    const tough = bed.put(bodyId(bed.data, WRAITH.land, WRAITH.name), 'regular', at(1));
    markTougher(tough);
    bed.step(bed.ctx.ticks(num(SPLIT, 'tell_s')), () => {
      expect([tougher(plain), tougher(tough)]).toEqual([false, true]);
    });
  });
});
