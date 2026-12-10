// THE CODEX READS THE PLAYER'S OWN ACCOUNT (the keeper's row O2687): each of its three tabs gives a view of the
// account the save keeps (`viewOf(account, was)`, the form the menus' screens share: src/app/roads.ts `row`),
// and keeps of the view it had only what the player chose there. Until this the three knew the lists' fixture
// Save A alone (`shownView()`), and the Achievements' binder laid it whatever view it was handed.
// Every expectation is read from the data, the fixture or the binder's own doors; no word and no number of the game is typed.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { count, named } from '../../../src/ui/bind';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import type { Kept } from '../../../src/ui/binders/g2/account';
import { saveA } from '../../../src/ui/binders/fixtures/account';
import * as achievements from '../../../src/ui/binders/codex_achievements';
import * as armoury from '../../../src/ui/binders/codex_armoury';
import * as bestiary from '../../../src/ui/binders/codex_bestiary';
import { freshRunUi } from '../../../src/ui/flow';
import { everyFile, said } from './screens3_helpers';

/** A purse that is not the fixture's: one coin more. */
const GOLD = saveA().wallet + 1;
/** An account with nothing but that purse. */
const poor = (): Kept => ({ ...emptyKept(), gold: GOLD });
/** The account's tallies of the bodies slain, which the menus' shared type does not name yet (src/ui/binders/g2/account.ts `Kept.records`). */
const withBodies = (account: Kept, tallies: Record<string, number>): Kept => ({ ...account, records: { ...account.records, bestiary: tallies } } as Kept);

describe('the Armoury reads the account (O2687)', () => {
  const [first, second] = armoury.foundWeapons() as [string, string];
  /** A section of the Armoury's list, by the binder's own name of it. */
  const SECTION: armoury.Section = 'relic';
  it('its purse is the account\'s gold', () => {
    expect(armoury.viewOf(poor()).wallet).toBe(GOLD);
  });
  it('the found weapons revealed are the account\'s', () => {
    expect(armoury.viewOf({ ...poor(), revealed: [first, second] }).revealed).toEqual([first, second]);
    expect(armoury.viewOf(poor()).revealed).toEqual([]);
  });
  it('the weapons bought are the weapons the account has unlocked', () => {
    const account = poor();
    expect(armoury.viewOf({ ...account, unlocks: { ...account.unlocks, weapons: [first] } }).bought).toEqual([first]);
  });
  it('no form is made: the save keeps no word of a form made', () => {
    expect(armoury.viewOf({ ...poor(), revealed: [first] }).made).toEqual([]);
  });
  it('the entry chosen and the section of the view it had stay; nothing else of that view does', () => {
    const was: armoury.ArmouryView = { ...armoury.shownView(), revealed: [second], chosen: first, section: SECTION };
    const view = armoury.viewOf(poor(), was);
    expect([view.chosen, view.section]).toEqual([was.chosen, was.section]);
    expect([view.wallet, view.revealed]).toEqual([GOLD, []]);
  });
  it('a view with nothing chosen names no choice', () => {
    expect('chosen' in armoury.viewOf(poor())).toBe(false);
    expect('section' in armoury.viewOf(poor())).toBe(false);
  });
});

describe('the Bestiary reads the account (O2687)', () => {
  const [one, two] = bestiary.bodyIds() as [string, string];
  const TALLY = bestiary.bodyIds().length;
  it('its purse is the account\'s gold', () => {
    expect(bestiary.viewOf(poor()).wallet).toBe(GOLD);
  });
  it('the bodies met are the bodies the account holds a tally of, in the Bestiary\'s order', () => {
    expect(bestiary.viewOf(withBodies(poor(), { [two]: TALLY, [one]: TALLY })).met).toEqual([one, two]);
  });
  it('the count slain of a body is the account\'s tally of it', () => {
    expect(bestiary.viewOf(withBodies(poor(), { [one]: TALLY })).slain).toEqual({ [one]: TALLY });
  });
  it('an account with no tally has met nobody', () => {
    const view = bestiary.viewOf(poor());
    expect([view.met, view.slain]).toEqual([[], {}]);
  });
  it('the entry opened and the land of the view it had stay; nothing else of that view does', () => {
    const fixture = bestiary.shownView();
    const was: bestiary.BestiaryView = { ...fixture, opened: fixture.met[0]!, land: bestiary.landOf(one)! };
    const view = bestiary.viewOf(poor(), was);
    expect([view.opened, view.land]).toEqual([was.opened, was.land]);
    expect([view.wallet, view.met]).toEqual([GOLD, []]);
  });
});

describe('the Achievements read the account (O2687)', () => {
  const [one, two] = achievements.achievementIds() as [string, string];
  const account = (done: Record<string, number>): Kept => ({ ...poor(), records: { ...poor().records, achievements: done } });
  it('its purse is the account\'s gold', () => {
    expect(achievements.viewOf(poor()).wallet).toBe(GOLD);
  });
  it('how far each task has got is the account\'s record of it', () => {
    const done = { [one]: achievements.targetOf(one) - 1 };
    expect(achievements.viewOf(account(done)).done).toEqual(done);
  });
  it('a task at its target is granted, and one short of it is not', () => {
    const view = achievements.viewOf(account({ [one]: achievements.targetOf(one), [two]: achievements.targetOf(two) - 1 }));
    expect(view.granted).toEqual([one]);
  });
  it('the task chosen of the view it had stays; nothing else of that view does', () => {
    const was: achievements.AchievementsView = { ...achievements.shownView(), chosen: two };
    const view = achievements.viewOf(poor(), was);
    expect(view.chosen).toBe(two);
    expect([view.wallet, view.done, view.granted]).toEqual([GOLD, {}, []]);
  });
  it('the binder lays the view it is handed, in every file: the purse says the view\'s gold', () => {
    const view = achievements.viewOf(poor());
    const wrong: string[] = [];
    for (const { moment, family, size, file } of everyFile('codex_achievements')) {
      const elements = structuredClone(file.elements);
      achievements.bind(elements, { screen: 'codex_achievements', state: null, ui: freshRunUi(), file, view });
      const wallet = named(elements, 'wallet');
      if (wallet !== null && said(wallet) !== count(GOLD)) wrong.push(`${moment} ${family}${size}: ${said(wallet)}`);
    }
    expect(wrong).toEqual([]);
  }, 60_000);
});
