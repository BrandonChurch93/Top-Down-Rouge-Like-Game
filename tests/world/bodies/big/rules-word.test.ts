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
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { bigPoseAt } from '../../../../src/world/bodies/big/big';
import type { BigMoment } from '../../../../src/world/bodies/big/big';
import { momentFromRules } from '../../../../src/world/bodies/big/dev/rules-word';
import type { FightSaid } from '../../../../src/world/bodies/big/dev/rules-word';
import { ogreBody } from '../../../../src/world/bodies/big/ogre';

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
