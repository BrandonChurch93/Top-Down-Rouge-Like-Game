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
import { READS_FILES_MS } from '../fit/patience';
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
  }, READS_FILES_MS);
});

// Floor reader 9 found the fixture's gold laid in 24 of the Armoury's 66 files and 72 of the Bestiary's 140 where a
// view with another purse was handed (the keeper's row O2687). Those are the files whose entry the view handed had
// not met: the road chooses the file by the view, so no player stands on one. These two hold what a player can meet.
describe('a file the account can reach lays the account (O2687)', () => {
  const laysTheGold = (screen: 'codex_armoury' | 'codex_bestiary', bind: typeof armoury.bind, viewFor: (elements: Parameters<typeof armoury.bind>[0]) => unknown): { laid: number; wrong: string[] } => {
    const wrong: string[] = [];
    let laid = 0;
    for (const { moment, family, size, file } of everyFile(screen)) {
      const view = viewFor(structuredClone(file.elements));
      if (view === null) continue;
      const elements = structuredClone(file.elements);
      bind(elements, { screen, state: null, ui: freshRunUi(), file, view });
      const wallet = named(elements, 'wallet');
      if (wallet === null) continue;
      laid += 1;
      if (said(wallet) !== count(GOLD)) wrong.push(`${moment} ${family}${size}: ${said(wallet)}`);
    }
    return { laid, wrong };
  };
  it('the Armoury: every file whose entry the account has met says the account\'s gold', () => {
    const view = armoury.viewOf({ ...poor(), revealed: armoury.foundWeapons() });
    const { laid, wrong } = laysTheGold('codex_armoury', armoury.bind, (elements) => {
      const chosen = armoury.chosenIn(elements);
      if (chosen === null) return view;
      return armoury.isMet(view, chosen) ? { ...view, chosen } : null;
    });
    expect(wrong).toEqual([]);
    expect(laid).toBeGreaterThan(0);
  }, READS_FILES_MS);
  it('the Bestiary: with every body met, every file says the account\'s gold', () => {
    const view = bestiary.viewOf(withBodies(poor(), Object.fromEntries(bestiary.bodyIds().map((id) => [id, GOLD]))));
    const files = everyFile('codex_bestiary').length;
    const { laid, wrong } = laysTheGold('codex_bestiary', bestiary.bind, (elements) => {
      const opened = bestiary.entryIn(elements);
      const land = bestiary.landIn(elements);
      return { ...view, ...(opened === null ? {} : { opened }), ...(land === null ? {} : { land }) };
    });
    expect(wrong).toEqual([]);
    expect(laid).toBe(files);
  }, READS_FILES_MS);
});
