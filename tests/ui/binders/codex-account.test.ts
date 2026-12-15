// THE CODEX READS THE PLAYER'S OWN ACCOUNT (the keeper's row O2687): each of its three tabs gives a view of the
// account the save keeps (`viewOf(account, was)`, the form the menus' screens share: src/app/roads.ts `row`),
// and keeps of the view it had only what the player chose there. Until this the three knew the lists' fixture
// Save A alone (`shownView()`), and the Achievements' binder laid it whatever view it was handed.
// Every expectation is read from the data, the fixture or the binder's own doors; no word and no number of the game is typed.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { count, each, named } from '../../../src/ui/bind';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import type { Kept } from '../../../src/ui/binders/g2/account';
import { saveA } from '../../../src/ui/binders/fixtures/account';
import * as achievements from '../../../src/ui/binders/codex_achievements';
import * as armoury from '../../../src/ui/binders/codex_armoury';
import * as bestiary from '../../../src/ui/binders/codex_bestiary';
import { freshRunUi } from '../../../src/ui/flow';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../fit/patience';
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
  it('the weapons bought and the forms made of the view it had do not stay: they are the account\'s (row O4086)', () => {
    const account = poor();
    const was: armoury.ArmouryView = { ...armoury.shownView(), bought: [...account.unlocks.weapons, first], made: [second] };
    const view = armoury.viewOf(account, was);
    expect([view.bought, view.made]).toEqual([account.unlocks.weapons, []]);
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
  it('the counts slain of the view it had do not stay: they are the account\'s (row O4086)', () => {
    const was: bestiary.BestiaryView = { ...bestiary.shownView(), slain: { [one]: TALLY } };
    expect(bestiary.viewOf(poor(), was).slain).toEqual({});
  });
});

describe('the Achievements read the account (O2687)', () => {
  const [one, two] = achievements.achievementIds() as [string, string];
  const account = (done: Record<string, number>): Kept => ({ ...poor(), records: { ...poor().records, achievements: done } });
  /**
   * Every task of the catalogue at the count of a thing that has not happened (O3257: an account's missing record reads so).
   * PICK J75 (O3257's reading of the plan: a task with no record stands at nought): the two clauses below that
   * held the view's `done` equal to the bare record, and empty for an account with none, ask the record over
   * a nought for every task. To undo: the bare record, and an empty one.
   */
  const NOUGHTS: Record<string, number> = Object.fromEntries(achievements.achievementIds().map((id) => [id, 0]));
  it('its purse is the account\'s gold', () => {
    expect(achievements.viewOf(poor()).wallet).toBe(GOLD);
  });
  it('how far each task has got is the account\'s record of it, a task with no record standing at nought (O3257)', () => {
    const done = { [one]: achievements.targetOf(one) - 1 };
    expect(achievements.viewOf(account(done)).done).toEqual({ ...NOUGHTS, ...done });
  });
  it('a task at its target is granted, and one short of it is not', () => {
    const view = achievements.viewOf(account({ [one]: achievements.targetOf(one), [two]: achievements.targetOf(two) - 1 }));
    expect(view.granted).toEqual([one]);
  });
  it('the task chosen of the view it had stays; nothing else of that view does', () => {
    const was: achievements.AchievementsView = { ...achievements.shownView(), chosen: two };
    const view = achievements.viewOf(poor(), was);
    expect(view.chosen).toBe(two);
    expect([view.wallet, view.done, view.granted]).toEqual([GOLD, NOUGHTS, []]);
  });
  it('the binder lays the view it is handed, in every file: the purse says the view\'s gold', () => {
    const view = achievements.viewOf(poor());
    const wrong: string[] = [];
    // ROW O4086: what the leave below passes is counted: the files that name no purse, and the files whose purse was read.
    const bare: string[] = [];
    let read = 0;
    for (const { moment, family, size, file } of everyFile('codex_achievements')) {
      const elements = structuredClone(file.elements);
      achievements.bind(elements, { screen: 'codex_achievements', state: null, ui: freshRunUi(), file, view });
      const wallet = named(elements, 'wallet');
      if (wallet === null) bare.push(`${moment} ${family}${size}`); else read += 1;
      if (wallet !== null && said(wallet) !== count(GOLD)) wrong.push(`${moment} ${family}${size}: ${said(wallet)}`);
    }
    expect(bare, 'files of the Achievements that name no purse').toEqual([]);
    expect(read, 'files of the Achievements whose purse was read').toBeGreaterThan(0);
    expect(wrong).toEqual([]);
  }, READS_FILES_MS);
});

// Floor reader 9 found the fixture's gold laid in 24 of the Armoury's 66 files and 72 of the Bestiary's 140 where a
// view with another purse was handed (the keeper's row O2687). Those are the files whose entry the view handed had
// not met: the road chooses the file by the view, so no player stands on one. These two hold what a player can meet.
describe('a file the account can reach lays the account (O2687)', () => {
  const laysTheGold = (screen: 'codex_armoury' | 'codex_bestiary', bind: typeof armoury.bind, viewFor: (elements: Parameters<typeof armoury.bind>[0]) => unknown): { laid: number; wrong: string[]; bare: string[] } => {
    const wrong: string[] = [];
    /** ROW O4086: the files the view reaches that name no purse, which the leave below passes. */
    const bare: string[] = [];
    let laid = 0;
    for (const { moment, family, size, file } of everyFile(screen)) {
      const view = viewFor(structuredClone(file.elements));
      if (view === null) continue;
      const elements = structuredClone(file.elements);
      bind(elements, { screen, state: null, ui: freshRunUi(), file, view });
      const wallet = named(elements, 'wallet');
      if (wallet === null) bare.push(`${moment} ${family}${size}`);
      if (wallet === null) continue;
      laid += 1;
      if (said(wallet) !== count(GOLD)) wrong.push(`${moment} ${family}${size}: ${said(wallet)}`);
    }
    return { laid, wrong, bare };
  };
  it('the Armoury: every file whose entry the account has met says the account\'s gold', () => {
    const view = armoury.viewOf({ ...poor(), revealed: armoury.foundWeapons() });
    const { laid, wrong, bare } = laysTheGold('codex_armoury', armoury.bind, (elements) => {
      const chosen = armoury.chosenIn(elements);
      if (chosen === null) return view;
      return armoury.isMet(view, chosen) ? { ...view, chosen } : null;
    });
    expect(bare, 'files whose entry the account has met that name no purse').toEqual([]);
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

// THE FILE THE ROAD FIRST STANDS ON (the scaffold builder's find of Dec 10, 2026, 9:08 AM MT, with the three rows of
// src/app/roads.ts laid over `viewOf`: on the computer and the iPad the Bestiary's grid holds a body's page beside
// it, the Boar Raider's; an account that has not met him was laid as Save A whole: "1,997", "5 of 176 met", his
// name and his lore). With nothing opened and nothing chosen each tab stands on one moment; every file of it lays
// the account, whoever the account has met.
describe('the file a tab opens on lays the account, whoever it has met (O2687)', () => {
  const tallyOf = (elements: Parameters<typeof bestiary.bind>[0]): string | undefined => named(elements, 'count')?.vars?.['met'] as string | undefined;
  /** The Bestiary's first files (the grid, with a page beside it where the family holds one), bound for a view: what is wrong, by file. */
  const firstFiles = (view: bestiary.BestiaryView): { files: number; wrong: string[] } => {
    const wrong: string[] = [];
    let files = 0;
    for (const { moment, family, size, file } of everyFile('codex_bestiary')) {
      if (moment !== bestiary.viewMoment(view, !bestiary.pagedIn(family))) continue;
      files += 1;
      const elements = structuredClone(file.elements);
      bestiary.bind(elements, { screen: 'codex_bestiary', state: null, ui: freshRunUi(), file, view });
      const at = `${moment} ${family}${size}`;
      if (said(named(elements, 'wallet')!) !== count(GOLD)) wrong.push(`${at}: the purse says ${said(named(elements, 'wallet')!)}`);
      if (tallyOf(elements) !== count(view.met.length)) wrong.push(`${at}: ${tallyOf(elements)} met`);
      // No word of a body the account has not met: its name is said nowhere on the screen.
      const sample = bestiary.entryIn(structuredClone(file.elements));
      if (sample !== null && !view.met.includes(sample) && [...each(elements)].some((el) => el.hidden !== true && el.name_id === sample)) wrong.push(`${at}: the name of ${sample}, a body not met, is said`);
    }
    return { files, wrong };
  };
  it('the Bestiary, an account that has met nobody: the purse and the tally are its own, and no body\'s name is said', () => {
    const { files, wrong } = firstFiles(bestiary.viewOf(poor()));
    expect(wrong).toEqual([]);
    expect(files).toBeGreaterThan(0);
  }, READS_FILES_MS);
  it('the Bestiary, an account that has met one body, the last of the list: the same', () => {
    const last = bestiary.bodyIds().at(-1)!;
    const { files, wrong } = firstFiles(bestiary.viewOf(withBodies(poor(), { [last]: GOLD })));
    expect(wrong).toEqual([]);
    expect(files).toBeGreaterThan(0);
  }, READS_FILES_MS);
  it('the Bestiary, WHEREVER THE ROAD STANDS: nobody met, one body met or every body; no land chosen or any land; nothing opened or any body: the file of the view\'s moment lays the view\'s purse and tally', () => {
    const bodies = bestiary.bodyIds();
    const lands = [...new Set(bodies.map((id) => bestiary.landOf(id)!))];
    const accounts = [poor(), withBodies(poor(), { [bodies.at(-1)!]: GOLD }), withBodies(poor(), Object.fromEntries(bodies.map((id) => [id, GOLD])))];
    const files = everyFile('codex_bestiary');
    const wrong = new Set<string>();
    let laid = 0;
    // ROW O4086: what the two leaves below pass is counted: the views whose moment the family holds no file of, and the files that name a tally.
    const lacking = new Set<string>();
    let tallied = 0;
    for (const family of new Set(files.map((f) => f.family))) {
      const own = files.filter((f) => f.family === family && f.size === '');
      const moments = [...new Set(own.map((f) => f.moment))];
      for (const account of accounts) {
        const base = bestiary.viewOf(account);
        for (const land of [undefined, ...lands]) {
          for (const opened of [undefined, ...bodies.filter((id) => land === undefined || bestiary.landOf(id) === land)]) {
            const view: bestiary.BestiaryView = { ...base, ...(land === undefined ? {} : { land }), ...(opened === undefined ? {} : { opened }) };
            const moment = bestiary.viewMoment(view, !bestiary.pagedIn(family), moments);
            const of = own.find((f) => f.moment === moment);
            if (of === undefined) lacking.add(`${String(moment)} ${family}`);
            if (of === undefined) continue;
            const elements = structuredClone(of.file.elements);
            const at = `${moment} ${family}, ${base.met.length} met, ${land === undefined ? 'no land' : 'a land'}, ${opened === undefined ? 'nothing opened' : base.met.includes(opened) ? 'a body met opened' : 'a body not met opened'}`;
            try { bestiary.bind(elements, { screen: 'codex_bestiary', state: null, ui: freshRunUi(), file: of.file, view }); } catch (e) { wrong.add(`${at}: ${String(e).slice(0, 60)}`); continue; }
            laid += 1;
            if (said(named(elements, 'wallet')!) !== count(GOLD)) wrong.add(`${at}: the purse says ${said(named(elements, 'wallet')!)}`);
            const tally = tallyOf(elements);
            if (tally !== undefined) tallied += 1;
            if (tally !== undefined && tally !== count(base.met.length)) wrong.add(`${at}: ${tally} met`);
          }
        }
      }
    }
    expect([...lacking], 'moments of a view the road can stand on that the family holds no file of').toEqual([]);
    expect(tallied, 'files laid that name a tally').toBeGreaterThan(0);
    expect([...wrong]).toEqual([]);
    expect(laid).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
  it('the Armoury, an account that has revealed nothing: the purse is its own on every file of the moment it opens on', () => {
    const view = armoury.viewOf(poor());
    const wrong: string[] = [];
    let files = 0;
    for (const { moment, family, size, file } of everyFile('codex_armoury')) {
      if (moment !== armoury.SHAPES.evolve) continue;
      files += 1;
      const elements = structuredClone(file.elements);
      armoury.bind(elements, { screen: 'codex_armoury', state: null, ui: freshRunUi(), file, view });
      if (said(named(elements, 'wallet')!) !== count(GOLD)) wrong.push(`${moment} ${family}${size}: the purse says ${said(named(elements, 'wallet')!)}`);
    }
    expect(wrong).toEqual([]);
    expect(files).toBeGreaterThan(0);
  }, READS_FILES_MS);
  it('the Armoury, WHEREVER THE ROAD STANDS: nothing revealed or every found weapon; no entry chosen or any entry the account has met: the file of the view\'s moment lays the view\'s purse', () => {
    const files = everyFile('codex_armoury');
    const wrong = new Set<string>();
    let laid = 0;
    // ROW O4086: the views whose moment no file holds, which the loop below walks nothing for.
    const lacking = new Set<string>();
    for (const account of [poor(), { ...poor(), revealed: armoury.foundWeapons() }]) {
      const base = armoury.viewOf(account);
      for (const chosen of [undefined, ...armoury.entries().filter((id) => armoury.isMet(base, id))]) {
        const view: armoury.ArmouryView = { ...base, ...(chosen === undefined ? {} : { chosen }) };
        // The road's own line (src/app/roads.ts): with no entry chosen the Armoury stands on its first composed moment.
        const moment = chosen === undefined ? armoury.SHAPES.evolve : armoury.armouryMoment(chosen);
        if (!files.some((f) => f.moment === moment)) lacking.add(`${String(moment)}: ${String(chosen)}`);
        for (const of of files.filter((f) => f.moment === moment)) {
          const elements = structuredClone(of.file.elements);
          const at = `${moment} ${of.family}${of.size}, ${base.revealed.length === 0 ? 'nothing' : 'all'} revealed, ${chosen === undefined ? 'no entry chosen' : 'an entry chosen'}`;
          try { armoury.bind(elements, { screen: 'codex_armoury', state: null, ui: freshRunUi(), file: of.file, view }); } catch (e) { wrong.add(`${at}: ${String(e).slice(0, 60)}`); continue; }
          laid += 1;
          if (said(named(elements, 'wallet')!) !== count(GOLD)) wrong.add(`${at}: the purse says ${said(named(elements, 'wallet')!)}`);
        }
      }
    }
    expect([...lacking], 'views the road can stand on whose moment no file holds').toEqual([]);
    expect([...wrong]).toEqual([]);
    expect(laid).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
});
