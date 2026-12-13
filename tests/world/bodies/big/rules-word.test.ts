// THE DEV PAGE'S `rules` WORD (the row O1779: "the dev page's `rules` word", cured on Dec 6, 2026 by
// fb3a0620160e0cacf2158ec8af7b2353d9b19afc and held by no test until this file).
//
// WHAT WAS WRONG (MEASURED on Dec 6, 2026, the Ogre's keys record against dev/flinch-count.mjs): under `rules`
// the page handed the painter the fight's own bag in place of the scene's item, and where the two say another
// word (the bag's phase `earned` where the item says `wrongFoot`) the page showed another key than the game.
//
// WHAT IS HELD HERE, of src/world/bodies/big/dev/rules-word.ts (`momentFromRules`, the page's own reckoning,
// drawn out of dev.ts so that a test can read it: the page itself opens a canvas and is asked by no test):
//  (1) where the scene's item says a word (state, until, card), that word is handed on as the game's own painter
//      reads it, and the bag's word stands only where the item says none;
//  (2) on the Siege-Breaker Ogre's own clips the page's moment names the game's key on every tick of a Wrong Foot;
//  (3) `first` (the first loop's longer tell) is said only where the item says no first tick of its state, in the
//      first loop and before he rose;
//  (4) a body in layers, a body that is not the fight's, a fight that is not at its stage `fight` and a dead body
//      are handed on as the item says them;
//  (5) the page's `fromRules` hands on what this function answers and reckons no word of its own.
//
// THE PAGE'S OTHER WORDS FROM THE RULES (the second describe; drawn out of dev.ts word for word on Dec 13, 2026,
// and held here for the first time; no fault was shown in them):
//  (6) an elite's hand (`eliteSaidOf`: the bag's `idle` is the walk, its `pivot` and `chain` a recovery; no word
//      where the body holds no such bag) and the moment laid of it (`eliteMomentFromRules`); the same word on a
//      ride of the real loop against the item's own, key by key: ./rules-word-ride.test.ts;
//  (7) the fight's state as plain data (`fightSaidOf`): a role's fight said by the fight's pose and its body's act;
//  (8) the way (`wayOfRules`), the aim (`aimOfRules`) and the crank's count (`spinOfRules`, on the Quarrelmaster
//      of the rules, played: tests/sim/boss/role-helpers.ts, read and not written);
//  (9) the page's six functions answer by these and reckon no word of their own.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { marksman } from '../../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../../src/sim/boss/marksman';
import { CRANK_WIND_KEY, crankSpins, crankWind, crankWindOwn } from '../../../../src/sim/boss/marksman-la1';
import { bigPoseAt } from '../../../../src/world/bodies/big/big';
import type { BigMoment } from '../../../../src/world/bodies/big/big';
import { ROLE_PHASE, aimOfRules, eliteMomentFromRules, eliteSaidOf, fightSaidOf, momentFromRules, spinOfRules, wayOfRules } from '../../../../src/world/bodies/big/dev/rules-word';
import type { FightSaid } from '../../../../src/world/bodies/big/dev/rules-word';
import type { EliteMoment } from '../../../../src/world/bodies/big/elite';
import { ogreBody } from '../../../../src/world/bodies/big/ogre';
import { at as placeAt, rideTo, roleFixture, tick, untilPhase } from '../../../sim/boss/role-helpers';
import type { RoleFixture } from '../../../sim/boss/role-helpers';

const ROOT = join(__dirname, '..', '..', '..', '..');
/** The body's id on the ticks made up here: any whole number, the fight's and the item's alike. */
const ID = 1;
/** The word the scene's item carries through a Wrong Foot, and the bag's phase through the same ticks (src/sim/boss/index.ts, BossPhase). */
const ITEMS = 'wrongFoot', BAGS = 'earned';
const item = (over: Partial<BigMoment> = {}): BigMoment => ({ id: ID, open: false, ...over });
const bag = (over: Partial<FightSaid> = {}): FightSaid => ({ enemyId: ID, stage: 'fight', phase: 'tell', until: 0, attack: '', loop: 0, step: 0, rose: false, ...over });

describe('the dev page\'s `rules` word', () => {
  it('hands on the item\'s own state, end and card, and the bag\'s only where the item says none', () => {
    const says = item({ state: ITEMS, until: 40, card: 'a', stateSince: 10 });
    const other = bag({ phase: BAGS, until: 70, attack: 'b' });
    const got = momentFromRules(says, other, false);
    expect(got.state).toBe(ITEMS);
    expect(got.until).toBe(says.until);
    expect(got.card).toBe(says.card);
    // an item that says none of the three: the bag's words, each one
    const none = momentFromRules(item(), other, false);
    expect(none.state).toBe(BAGS);
    expect(none.until).toBe(other.until);
    expect(none.card).toBe(other.attack);
    // the bag names no attack by an empty word: no card is said, and the painter plays the first attack
    expect(momentFromRules(item(), bag({ attack: '' }), false).card).toBeUndefined();
    // each word by itself: one the item says beside two it does not
    const mixed = momentFromRules(item({ until: says.until }), other, false);
    expect([mixed.state, mixed.until, mixed.card]).toEqual([BAGS, says.until, other.attack]);
  });

  it('names the game\'s key on every tick of the Ogre\'s Wrong Foot, where the bag says another word', () => {
    const clips = ogreBody().clips;
    const ticks = clips.own![ITEMS]!.clip.ticks, from = 100;
    const says = item({ state: ITEMS, stateSince: from, until: from + ticks, open: true });
    const other = bag({ phase: BAGS, until: from + ticks });
    const game: string[] = [], page: string[] = [], bagAlone: string[] = [];
    for (let now = from; now < from + ticks; now++) {
      game.push(bigPoseAt(clips, says, now).frame);
      page.push(bigPoseAt(clips, momentFromRules(says, other, false), now).frame);
      bagAlone.push(bigPoseAt(clips, { ...says, state: other.phase }, now).frame);
    }
    expect(game.length).toBeGreaterThan(0);
    expect(page).toEqual(game);
    // the fault's own ground: the bag's word alone shows another key in some tick, so the line above holds a thing
    expect(bagAlone).not.toEqual(game);
  });

  it('says `first` only where the item says no first tick of its state, in the first loop and before he rose', () => {
    expect(momentFromRules(item(), bag(), false).first).toBe(true);
    expect(momentFromRules(item({ stateSince: 10 }), bag(), false).first).toBe(false);
    expect(momentFromRules(item(), bag({ loop: 1 }), false).first).toBe(false);
    expect(momentFromRules(item(), bag({ rose: true }), false).first).toBe(false);
    // the item's own `first` is not handed on over the reckoning (the scene says none: src/contracts/world.ts)
    expect(momentFromRules(item({ first: true, stateSince: 10 }), bag(), false).first).toBe(false);
  });

  it('hands a body in layers, a body that is not the fight\'s, a fight not at its stage and a dead body on as the item says them', () => {
    const says = item({ state: ITEMS, until: 40 });
    const other = bag({ phase: BAGS, until: 70, attack: 'b' });
    expect(momentFromRules(says, other, true)).toBe(says);
    expect(momentFromRules(item(), other, true).state).toBeUndefined();
    expect(momentFromRules(item(), null, false).state).toBeUndefined();
    expect(momentFromRules(item(), bag({ phase: BAGS, enemyId: ID + 1 }), false).state).toBeUndefined();
    expect(momentFromRules(item(), bag({ phase: BAGS, stage: 'entry' }), false).state).toBeUndefined();
    expect(momentFromRules(item({ deadAt: 5 }), other, false).state).toBeUndefined();
  });

  it('is what the page hands its painter: `fromRules` answers by it and reckons no word of its own', () => {
    const page = readFileSync(join(ROOT, 'src/world/bodies/big/dev/dev.ts'), 'utf8').split('\n');
    const head = page.findIndex((l) => l.startsWith('function fromRules(item: WorldItem): BigMoment {'));
    expect(head).toBeGreaterThanOrEqual(0);
    const end = page.findIndex((l, k) => k > head && l === '}');
    const body = page.slice(head + 1, end);
    expect(body.filter((l) => /^\s*return /.test(l)).map((l) => l.trim())).toEqual(['return momentFromRules(at, own(), layered(GIANT));']);
    expect(body.join('\n')).not.toContain('??');
  });
});

/** The lines of a function of the page, from the line after its head to the line before its closing brace. */
function linesOf(page: readonly string[], opens: string): string[] {
  const head = page.findIndex((l) => l.startsWith(opens));
  if (head < 0) throw new Error(`The page holds no line that opens with: ${opens}`);
  const end = page.findIndex((l, k) => k > head && l === '}');
  return page.slice(head + 1, end);
}

describe('the dev page\'s other words from the rules', () => {
  /** The states of the hand's bag (src/sim/enemies/elites/play.ts, EliteBag.st), and a tick and a card's place made up here. */
  const BAG_STATES = ['idle', 'tell', 'strike', 'pivot', 'chain', 'recover'] as const;
  const END = 7, PLACE = 1;

  it('reads an elite\'s hand: `idle` is the walk, `pivot` and `chain` a recovery, and no word where the body holds no such bag', () => {
    expect(BAG_STATES.map((st) => eliteSaidOf({ st, until: END, card: PLACE })?.st)).toEqual(['move', 'tell', 'strike', 'recover', 'recover', 'recover']);
    expect(eliteSaidOf({ st: 'tell', until: END, card: PLACE, more: true })).toEqual({ st: 'tell', until: END, card: PLACE });
    const none = [undefined, null, {}, { st: 1, until: END, card: PLACE }, { st: 'tell', until: String(END), card: PLACE }, { st: 'tell', until: END }];
    expect(none.map((bag) => eliteSaidOf(bag))).toEqual(none.map(() => null));
  });

  it('lays the hand\'s state, end and card on an elite\'s moment, and hands a dead elite and one of no word on as the item says them', () => {
    const at: EliteMoment = { id: ID, state: 'recover', until: END + END, card: 'a', since: 3, hitAt: 4, speed: 5, way: 1, held: true };
    expect(eliteMomentFromRules(at, { st: 'tell', until: END, card: PLACE })).toEqual({ ...at, state: 'tell', until: END, card: PLACE });
    // no card under way: the walk, and no card said
    const walks = eliteMomentFromRules(at, { st: 'move', until: END, card: -1 });
    expect([walks.state, walks.card]).toEqual(['move', undefined]);
    expect(eliteMomentFromRules(at, null)).toBe(at);
    const dead: EliteMoment = { ...at, deadAt: 9 };
    expect(eliteMomentFromRules(dead, { st: 'tell', until: END, card: PLACE })).toBe(dead);
  });

  it('says the fight\'s state as plain data, and a role\'s fight by the fight\'s pose and its body\'s act', () => {
    const bags = { phase: 'tell', until: 5, attack: 'a', loop: 1, step: 2, rose: true };
    const act = { until: 44, card: 'b' };
    expect(fightSaidOf({ enemyId: ID, stage: 'fight', pose: 'p', own: bags }, act)).toEqual({ enemyId: ID, stage: 'fight', phase: 'tell', until: 5, attack: 'a', loop: 1, step: 2, rose: true });
    expect(fightSaidOf({ enemyId: ID, stage: 'entry', own: {} }, act)).toEqual({ enemyId: ID, stage: 'entry', phase: '', until: 0, attack: '', loop: 0, step: 0, rose: false });
    // a role: the pose for the phase, the act's end and card, the bag's loop and step, and never `rose`
    expect(fightSaidOf({ enemyId: ID, stage: 'fight', pose: 'p', own: { ...bags, phase: ROLE_PHASE } }, act)).toEqual({ enemyId: ID, stage: 'fight', phase: 'p', until: act.until, attack: act.card, loop: 1, step: 2, rose: false });
    expect(fightSaidOf({ enemyId: ID, stage: 'fight', own: { phase: ROLE_PHASE, until: 5, attack: 'a' } }, undefined)).toEqual({ enemyId: ID, stage: 'fight', phase: '', until: 0, attack: '', loop: 0, step: 0, rose: false });
  });

  it('says the way a body moves by its velocity, only where the item says none and the body lives and moves', () => {
    const at: { id: number; way?: number } = { id: ID };
    expect([wayOfRules(at, { x: 0, y: 2 }, false), wayOfRules(at, { x: -3, y: 0 }, false)]).toEqual([{ id: ID, way: Math.PI / 2 }, { id: ID, way: Math.PI }]);
    const says = { id: ID, way: 1 };
    expect(wayOfRules(says, { x: 0, y: 2 }, false)).toBe(says);
    expect(wayOfRules(at, { x: 0, y: 2 }, true)).toBe(at);
    expect([wayOfRules(at, { x: 0, y: 0 }, false), wayOfRules(at, undefined, false)]).toEqual([at, at]);
  });

  it('says the aim by the act\'s bearing, and none where the body says no act or no bearing', () => {
    expect([aimOfRules({ x: 0, y: 2 }), aimOfRules({ x: -3, y: 0 }), aimOfRules({ x: 0, y: 0 }), aimOfRules(undefined)]).toEqual([Math.PI / 2, Math.PI, undefined, undefined]);
  });

  it('says the crank\'s count on the Quarrelmaster of the rules: the ticks the rules still count while it spins, and none otherwise', () => {
    type F = RoleFixture<MarksmanKit>;
    const quarrel = (): F => roleFixture((frame) => marksman(frame, [crankWind()]), 'Marksman', false, crankWind().land);
    const park = (f: F): void => {
      const mid = f.fight.ring!;
      rideTo(f, placeAt(f.body.pos, Math.atan2(mid.y - f.body.pos.y, mid.x - f.body.pos.x), f.data.number('marksman.keep_L')));
    };
    const f = quarrel();
    park(f);
    untilPhase(f, 'recovery', 'fan');
    const left = crankWindOwn(f.fight).left, id = f.body.id;
    expect([crankSpins(f.fight), left > 0, spinOfRules(undefined, f.fight, id)]).toEqual([true, true, left]);
    // the item's own count stands; no fight; a body that is not the fight's; a fight that keeps no Crank Wind
    expect([spinOfRules(left + 1, f.fight, id), spinOfRules(undefined, null, id), spinOfRules(undefined, f.fight, id + 1), spinOfRules(undefined, { ...f.fight, own: {} }, id)]).toEqual([undefined, undefined, undefined, undefined]);
    // the window played out (at most its own ticks): the fight keeps its Crank Wind, the crank spins no more, and no count is said
    for (let k = 0; k <= left && crankSpins(f.fight); k++) {
      park(f);
      tick(f);
    }
    expect([crankSpins(f.fight), f.fight.own[CRANK_WIND_KEY] !== undefined, spinOfRules(undefined, f.fight, id)]).toEqual([false, true, undefined]);
  });

  it('is what the page hands on: its six functions answer by these and reckon no word of their own', () => {
    const page = readFileSync(join(ROOT, 'src/world/bodies/big/dev/dev.ts'), 'utf8').split('\n');
    const bodies = [
      'function own(): FightSaid | null {', 'function wayFromRules<M extends { way?: number | undefined }>(at: M, item: WorldItem): M {', 'function aimFromRules(item: WorldItem): WorldItem {',
      'function spinFromRules(item: WorldItem): WorldItem {', 'function aiOf(id: number): EliteSaid | null {', 'function eliteFromRules(item: WorldItem): EliteMoment {',
    ].map((opens) => linesOf(page, opens));
    const answers = bodies.map((b) => b.filter((l) => /^\s*(return|const \w+ =) /.test(l) && l.includes('(')).map((l) => l.trim().replace(/^const \w+ = /, 'return ')).filter((l) => /(OfRules|SaidOf|MomentFromRules)\(/.test(l)));
    expect(answers.map((a) => a.map((l) => /return (\w+)\(/.exec(l)?.[1]))).toEqual([['fightSaidOf'], ['wayOfRules'], ['aimOfRules'], ['spinOfRules'], ['eliteSaidOf'], ['eliteMomentFromRules']]);
    const whole = bodies.map((b) => b.join('\n')).join('\n');
    expect(['Math.atan2', '??= ', '\'idle\'', '\'role\'', 'ROLE_PHASE', 'crankSpins', '.phase'].filter((w) => whole.includes(w))).toEqual([]);
  });
});
