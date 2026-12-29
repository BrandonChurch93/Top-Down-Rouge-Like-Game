// OWED O355, IMPORT GOES THROUGH THE SAVE: the code laid in the box of Import Save is read by the save, the
// preview shows what that code holds, and IMPORT replaces the profile. Each clause its own test, red before
// its line.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.133 (H8: "validate every schema key, value and known
// catalogue ID before showing a preview or enabling Confirm (LR85). The preview shows version, land and clear
// counts, gold, unlocked mounts and weapons ... Invalid, truncated or too-new codes do not change anything.
// Confirm replaces atomically, returns to Title and preserves no unfinished local ride; Cancel changes
// nothing"); game-plan/SCREENS-menus.md l.547 ("`{furthest_open_land} {cleared_in_land}/10`"; "`CONTINUE`,
// dimmed while the box is empty. `CONTINUE` checks the code: a bad code stays on the entry view with its line
// under the box and changes nothing; a good one opens the preview"; the three lines of a refused code, LR406).
//
// WHAT IS HELD HERE: the page's half and the save's, by the road's own view (`core.view()`), the screen's
// moment, the account and the store. What is DRAWN of that view is the binder's (src/ui/binders/import_save.ts
// lays its own sample until it lays the view it is handed), and how a code comes to the page (a paste, the
// clipboard) is the page's (src/app/game.ts): `core.paste` is the door both use.
//
// The store is the save's own door of memory. No number of the game is typed here: the gold is a number of
// the data, the lands, levels, mounts and weapons are the data's own.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { CODE_DEED, codeRead } from '../../src/app/code-in';
import { createCore, SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { createSaves, encodeCode, knownIds, memoryDoor, readSaveRules, settingRules } from '../../src/app/save/index';
import type { Account, Json, Saves } from '../../src/app/save/index';
import { settingNumber } from '../../src/data/index';
import { levelId } from '../../src/sim/contract/data';
import { BOX_CONTROL, CANCEL, CONTINUE, IMPORT, importMoment, press } from '../../src/ui/binders/import_save';
import type { ImportView } from '../../src/ui/binders/import_save';
import { MAIN_MENU as TO_MAIN } from '../../src/ui/binders/title';
import { choiceValue, settingRows } from '../../src/ui/settings-rows';
import { LANDS } from '../../src/ui/binders/world_map';
import { firstRide } from '../../src/ui/binders/g2/ride';
import { makeCore, quietField, SEED, toDefeat, windowOf } from './helpers';
import { browser } from './stand-ins';

const SCREEN = 'import_save';
const OPEN_IMPORT = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === SCREEN)![0];
const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
const LEAVE = 'run.pause.leave';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';

const RULES = readSaveRules();
/** A purse of the data's own, none a new profile holds. */
const GOLD = settingNumber('first_clear_bonus');
const FIRST = LANDS[0]!;
const SECOND = LANDS[1]!;
const MOUNT = [...knownIds().mounts][0]!;
const WEAPON = [...knownIds().weapons][0]!;

interface Page { saves: Saves; core: Core; map: Map<string, string> }
async function page(map: Map<string, string> = new Map()): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField });
  return { saves, core, map };
}
const settled = (saves: Saves): Promise<unknown> => saves.retry();

/** Another profile, changed as asked, and its code. */
async function profile(change: (draft: Account) => void): Promise<{ saves: Saves; code: string }> {
  const saves = createSaves({ door: memoryDoor() });
  await saves.open();
  await saves.changeAccount(change);
  return { saves, code: saves.exportCode() };
}
/** A profile with a purse, the first land's first level cleared, one mount and one weapon unlocked. */
const early = () => profile((draft) => {
  draft.gold = GOLD;
  draft.clears[FIRST.code] = [FIRST.levels[0]!.level];
  draft.unlocks.mounts = [MOUNT];
  draft.unlocks.weapons = [WEAPON];
  draft.rides = 1;
});

/** The Settings' Import, opened from the Title: the entry view stands. */
function toImport(core: Core): void {
  expect(core.act(SETTINGS), 'the Settings open').toBe('screen');
  expect(core.act(OPEN_IMPORT), 'Import opens').toBe('screen');
  expect(core.screen().id).toBe(SCREEN);
}
const view = (core: Core): ImportView => core.view() as ImportView;
const stored = (at: Page): string => JSON.stringify([...at.map.entries()].sort());

describe('OWED O355, SCREENS-menus.md l.547: the box of Import Save takes a code', () => {
  it('the bed: the two deeds this page answers are the binder\'s own', () => {
    const entry: ImportView = { pasted: 'a code', refusal: null, facts: null };
    const asked = press(entry, CONTINUE);
    expect(asked).toMatchObject({ kind: 'deed', deed: { type: CODE_DEED.preview } });
    const confirmed = press({ ...entry, facts: { version: RULES.accountVersion, furthest: { land: FIRST.code, cleared: 0 }, gold: 0, mounts: [], weapons: [] } }, IMPORT);
    expect(confirmed).toMatchObject({ kind: 'deed', deed: { type: CODE_DEED.confirm } });
    expect(GOLD).toBeGreaterThan(0);
  });

  it('"`CONTINUE`, dimmed while the box is empty": the entry view opens with no code, and CONTINUE takes no press', async () => {
    const at = await page();
    toImport(at.core);
    expect(view(at.core)).toEqual({ pasted: '', refusal: null, facts: null });
    expect(at.core.screen().moment).toBe(importMoment(view(at.core)));
    expect(at.core.act(CONTINUE)).toBe('none');
  });

  it('a code handed to the page stands in the box, not yet read: no line, no preview, nothing changed', async () => {
    const at = await page();
    const { code } = await early();
    toImport(at.core);
    const before = stored(at);
    expect(at.core.paste(code)).toBe(true);
    expect(view(at.core)).toEqual({ pasted: code, refusal: null, facts: null });
    expect(at.core.screen()).toEqual({ id: SCREEN, moment: importMoment(view(at.core)) });
    await settled(at.saves);
    expect(stored(at)).toBe(before);
  });

  it('the spaces and the line ends about a code laid in the box are not the code\'s', async () => {
    const at = await page();
    const { code } = await early();
    toImport(at.core);
    expect(at.core.paste(`  ${code}\n`)).toBe(true);
    expect(view(at.core).pasted).toBe(code);
  });

  it('a code handed while another screen stands is taken by none', async () => {
    const at = await page();
    const { code } = await early();
    expect(at.core.paste(code)).toBe(false);
    expect(at.core.act(SETTINGS)).toBe('screen');
    expect(at.core.paste(code)).toBe(false);
    expect(at.core.screen().id).toBe(SETTINGS);
  });
});

describe('OWED O355, H8 l.133: CONTINUE has the save read the code', () => {
  it('counts the free mount and starter alongside earned mounts in the import preview', async () => {
    const first = firstRide();
    const earned = [...knownIds().mounts].find(id => id !== first.mount)!;
    const { code } = await profile(draft => {
      draft.clears[FIRST.code] = FIRST.levels.map(l => l.level);
      draft.unlocks.mounts.push(earned);
    });
    const at = await page();
    toImport(at.core);
    at.core.paste(code);
    at.core.act(CONTINUE);
    expect(view(at.core).facts).toMatchObject({ mounts: [first.mount, earned], weapons: [first.starter] });
  });

  it('a good code opens the preview of what it holds: version, furthest open land and its clears, gold, mounts, weapons; and nothing is changed', async () => {
    const at = await page();
    const { code } = await early();
    toImport(at.core);
    at.core.paste(code);
    const before = stored(at), account = JSON.stringify(at.saves.account());
    expect(at.core.act(CONTINUE)).toBe('screen');
    expect(view(at.core)).toEqual({
      pasted: code, refusal: null,
      facts: { version: RULES.accountVersion, furthest: { land: FIRST.code, cleared: 1 }, gold: GOLD, mounts: [MOUNT], weapons: [WEAPON] },
    });
    expect(at.core.screen()).toEqual({ id: SCREEN, moment: importMoment(view(at.core)) });
    await settled(at.saves);
    expect(stored(at)).toBe(before);
    expect(JSON.stringify(at.saves.account())).toBe(account);
  });

  it('"`{furthest_open_land} {cleared_in_land}/10`": a land wholly cleared opens the next, which is then the furthest, with its own clears', async () => {
    const at = await page();
    const some = SECOND.levels.slice(0, 2).map((l) => l.level);
    const { code } = await profile((draft) => {
      draft.clears[FIRST.code] = FIRST.levels.map((l) => l.level);
      draft.clears[SECOND.code] = some;
    });
    toImport(at.core);
    at.core.paste(code);
    expect(at.core.act(CONTINUE)).toBe('screen');
    expect(view(at.core).facts?.furthest).toEqual({ land: SECOND.code, cleared: some.length });
    // The next land with no clear yet is the furthest all the same: it is open.
    const { code: fresh } = await profile((draft) => { draft.clears[FIRST.code] = FIRST.levels.map((l) => l.level); });
    const other = await page();
    toImport(other.core);
    other.core.paste(fresh);
    expect(other.core.act(CONTINUE)).toBe('screen');
    expect(view(other.core).facts?.furthest).toEqual({ land: SECOND.code, cleared: 0 });
  });

  /** A code this build refuses, by the line the plan gives it (LR406). */
  const refused: [string, string, () => Promise<string>][] = [
    ['invalid', 'a code cut short', async () => (await early()).code.slice(0, -1)],
    ['invalid', 'words that are no code', async () => 'not a code'],
    ['invalid', 'a code with one sign of its check changed', async () => {
      const { code } = await early();
      const last = code.at(-1)!, other = [...code].reverse().find((sign) => sign !== last && /[0-9a-f]/.test(sign))!;
      return `${code.slice(0, -1)}${other}`;
    }],
    ['newer', 'a code of a version above this build\'s', async () => encodeCode({ ...(await early()).saves.account(), account_schema_version: RULES.accountVersion + 1 } as unknown as Json, RULES)],
    ['unknown', 'a code that names a mount this build does not know', async () => {
      const own = (await early()).saves.account();
      return encodeCode({ ...own, unlocks: { ...own.unlocks, mounts: [`${MOUNT} (of no catalogue)`] } } as unknown as Json, RULES);
    }],
  ];
  for (const [line, what, make] of refused) {
    it(`"a bad code stays on the entry view with its line under the box and changes nothing": ${what} is refused as ${line}`, async () => {
      const at = await page();
      const code = await make();
      toImport(at.core);
      at.core.paste(code);
      const before = stored(at), account = JSON.stringify(at.saves.account());
      expect(at.core.act(CONTINUE)).toBe('screen');
      expect(view(at.core)).toEqual({ pasted: code, refusal: line, facts: null });
      expect(at.core.screen()).toEqual({ id: SCREEN, moment: importMoment(view(at.core)) });
      // "none reaches preview or enables Import (LR85)".
      expect(at.core.act(IMPORT)).toBe('none');
      await settled(at.saves);
      expect(stored(at)).toBe(before);
      expect(JSON.stringify(at.saves.account())).toBe(account);
    });
  }

  it('the two faults of a payload that no test here can write by hand (not canonical, no JSON) are told as a code that could not be read', () => {
    const entry: ImportView = { pasted: 'a code', refusal: null, facts: null };
    for (const reason of ['notCanonical', 'json'] as const) expect(codeRead(entry, { ok: false, reason, why: reason }), reason).toEqual({ ...entry, refusal: 'invalid' });
  });

  it('a code laid over a refused one takes the line away, and is read anew by CONTINUE', async () => {
    const at = await page();
    const { code } = await early();
    toImport(at.core);
    at.core.paste('not a code');
    expect(at.core.act(CONTINUE)).toBe('screen');
    expect(view(at.core).refusal).not.toBeNull();
    expect(at.core.paste(code)).toBe(true);
    expect(view(at.core)).toEqual({ pasted: code, refusal: null, facts: null });
    expect(at.core.act(CONTINUE)).toBe('screen');
    expect(view(at.core).facts).not.toBeNull();
  });

  it('a wrapped retry after a bad paste preserves the old profile until Import', async () => {
    const at = await page();
    await at.saves.changeAccount(a => { a.gold = GOLD + 1; });
    const { code } = await early();
    toImport(at.core);
    const before = stored(at);
    const wrap = (s: string) => ' \n' + s.match(/.{1,76}/g)!.join('\r\n  \u00a0') + '\t';
    at.core.paste(wrap(code.slice(0, -1)));
    at.core.act(CONTINUE);
    expect(view(at.core).refusal).toBe('invalid');
    expect(at.core.act(IMPORT)).toBe('none');
    at.core.paste(wrap(code));
    at.core.act(CONTINUE);
    expect(view(at.core).facts?.gold).toBe(GOLD);
    await settled(at.saves);
    expect(stored(at) === before).toBe(true);
    expect(at.saves.account().gold).toBe(GOLD + 1);
    at.core.act(IMPORT);
    await settled(at.saves);
    expect(at.saves.account().gold).toBe(GOLD);
  });

  it('the preview takes no other code: what IMPORT brings is what was shown', async () => {
    const at = await page();
    const { code } = await early();
    toImport(at.core);
    at.core.paste(code);
    expect(at.core.act(CONTINUE)).toBe('screen');
    const shown = view(at.core);
    expect(at.core.paste('not a code')).toBe(false);
    expect(view(at.core)).toEqual(shown);
    expect(at.core.act(BOX_CONTROL)).toBe('none');
  });

  it('a page with no save reads no code: CONTINUE takes no press', () => {
    const core = makeCore('wide');
    toImport(core);
    expect(core.paste('not a code')).toBe(true);
    expect(core.act(CONTINUE)).toBe('none');
    expect(view(core)).toEqual({ pasted: 'not a code', refusal: null, facts: null });
  });
});

describe('OWED O355, H8 l.133: IMPORT replaces the profile, CANCEL changes nothing', () => {
  it('"Cancel changes nothing": CANCEL on the preview returns to the Settings with the profile as it was', async () => {
    const at = await page();
    const { code } = await early();
    toImport(at.core);
    at.core.paste(code);
    expect(at.core.act(CONTINUE)).toBe('screen');
    const before = stored(at), account = JSON.stringify(at.saves.account());
    expect(at.core.act(CANCEL)).toBe('screen');
    expect(at.core.screen().id).toBe(SETTINGS);
    await settled(at.saves);
    expect(stored(at)).toBe(before);
    expect(JSON.stringify(at.saves.account())).toBe(account);
    // Import opened again begins with an empty box.
    expect(at.core.act(OPEN_IMPORT)).toBe('screen');
    expect(view(at.core)).toEqual({ pasted: '', refusal: null, facts: null });
  });

  it('"Confirm replaces atomically, returns to Title": the profile is the code\'s, at once and in the store, and the Title is a returning profile\'s', async () => {
    const at = await page();
    expect(at.core.screen()).toEqual({ id: 'title', moment: 'first_ride' });
    const other = await early();
    toImport(at.core);
    at.core.paste(other.code);
    expect(at.core.act(CONTINUE)).toBe('screen');
    expect(at.core.act(IMPORT)).toBe('screen');
    expect(at.core.screen()).toEqual({ id: 'title', moment: 'returning_main' });
    const brought = at.saves.account();
    expect(brought.gold).toBe(GOLD);
    expect(brought.clears).toEqual(other.saves.account().clears);
    expect(brought.unlocks).toEqual(other.saves.account().unlocks);
    await settled(at.saves);
    const again = await page(new Map(at.map));
    expect(again.saves.account()).toEqual(brought);
    expect(again.core.screen()).toEqual({ id: 'title', moment: 'returning_main' });
    // The way back from the Title leads to no Import: the road begins anew.
    expect(at.core.act(TO_MAIN)).toBe('screen');
    expect(at.core.screen().id).toBe('main_menu');
  });

  it('"preserves no unfinished local ride": a ride saved before the import is gone with the profile it was of', async () => {
    const at = await page();
    at.core.rideAt(levelId({ land: FIRST.number, level: FIRST.levels[0]!.level }));
    at.core.step();
    expect(at.core.act(PAUSE)).toBe('input');
    at.core.step();
    expect(at.core.act(LEAVE)).toBe('input');
    at.core.step();
    expect(at.core.act(SAVE_AND_LEAVE)).not.toBe('none');
    await settled(at.saves);
    at.core.step();
    expect(at.core.screen().id).toBe('main_menu');
    expect(at.saves.hasRun(), 'a ride is saved').toBe(true);
    const other = await early();
    toImport(at.core);
    at.core.paste(other.code);
    expect(at.core.act(CONTINUE)).toBe('screen');
    expect(at.core.act(IMPORT)).toBe('screen');
    expect(at.saves.hasRun()).toBe(false);
    await settled(at.saves);
    const again = await page(new Map(at.map));
    expect(again.saves.hasRun()).toBe(false);
    expect(again.saves.account().gold).toBe(GOLD);
    expect(Object.keys(again.saves.account().receipts), 'nothing was paid for the ride that went').toEqual(Object.keys(other.saves.account().receipts));
  });

  it('the profile that was is gone whole: a page that rode imports a profile that never did, and the Title is a fresh profile\'s, its lessons not yet shown', async () => {
    const at = await page();
    const plain = createCore({ window: windowOf('wide'), seed: SEED, saves: at.saves });
    expect(plain.act(RIDE)).toBe('screen');
    while (plain.screen().id !== 'hud') plain.step();
    plain.step();
    toDefeat(plain);
    const shownOut = plain.ui().lessonsSeen ?? [];
    expect(shownOut.length, 'a lesson was shown out on this page').toBeGreaterThan(0);
    expect(at.saves.rides()).toBeGreaterThan(0);
    const { code, saves: other } = await profile((draft) => { draft.gold = GOLD; });
    expect(other.rides()).toBe(0);
    plain.openLive(SCREEN, importMoment({ pasted: '', refusal: null, facts: null }));
    expect(plain.paste(code)).toBe(true);
    expect(plain.act(CONTINUE)).toBe('screen');
    expect(plain.act(IMPORT)).toBe('screen');
    expect(plain.screen()).toEqual({ id: 'title', moment: 'first_ride' });
    // The ride begun now is the new profile's first: none of its lessons is shown out.
    expect(plain.act(RIDE)).toBe('screen');
    expect(plain.ui().lessonsSeen ?? []).toEqual([]);
  });

  it('IMPORT on a page that reads only since the preview takes no press and replaces nothing', async () => {
    const map = new Map<string, string>();
    const web = browser();
    const saves = createSaves({ door: memoryDoor(map), tabs: web.tab() });
    await saves.open();
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField });
    const { code } = await early();
    toImport(core);
    core.paste(code);
    expect(core.act(CONTINUE)).toBe('screen');
    const taker = createSaves({ door: memoryDoor(map), tabs: web.tab() });
    await taker.open();
    await taker.takeOver();
    expect(saves.status()).toBe('elsewhere');
    const stored = new Map(map);
    expect(core.screen().moment).toBe(importMoment({ pasted: code, refusal: null, facts: null }));
    expect(view(core)).toEqual({ pasted: code, refusal: null, facts: null });
    expect(core.shut(CONTINUE), 'a new preview needs ownership').toBe(true);
    expect(core.shut(CANCEL)).toBe(false);
    expect(core.act(IMPORT)).toBe('none');
    expect(core.screen().id).toBe(SCREEN);
    expect(map).toEqual(stored);
    expect(saves.account().gold).not.toBe(GOLD);
    expect(taker.account().gold).not.toBe(GOLD);
  });

  it('the settings of the account the code holds stand at once, as the store has them', async () => {
    const at = await page();
    const rule = settingRules().find((r) => r.portable && settingRows().some((row) => row.setting === r.name && row.kind === 'choice'))!;
    const row = settingRows().find((r) => r.setting === rule.name)!;
    if (row.kind !== 'choice') throw new Error('No setting of the account has choices.');
    const to = row.choices.map(choiceValue).find((choice) => choice !== at.core.store.setting(rule.name))!;
    const other = await page();
    other.core.store.setSetting(rule.name, to);
    await other.saves.changeAccount((draft) => { draft.gold = GOLD; });
    toImport(at.core);
    at.core.paste(other.saves.exportCode());
    expect(at.core.act(CONTINUE)).toBe('screen');
    expect(at.core.store.setting(rule.name), 'not before IMPORT').not.toBe(to);
    expect(at.core.act(IMPORT)).toBe('screen');
    expect(at.core.store.setting(rule.name)).toBe(to);
  });
});

describe('OWED O355, exact-rules l.129, H6: "importing ... is disabled there"', () => {
  it('on a page that reads only, with a code in the box: CONTINUE is drawn dead and takes no press, and nothing is read', async () => {
    const map = new Map<string, string>();
    const web = browser();
    const writer = createSaves({ door: memoryDoor(map), tabs: web.tab() });
    await writer.open();
    const saves = createSaves({ door: memoryDoor(map), tabs: web.tab() });
    await saves.open();
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField });
    // The Settings' row opens no Import on this page.
    expect(core.act(SETTINGS)).toBe('screen');
    expect(core.shut(OPEN_IMPORT)).toBe(true);
    expect(core.act(OPEN_IMPORT)).toBe('none');
    // A page that began to import and reads only since: the box holds its code, and nothing of it is read.
    const { code } = await early();
    core.openLive(SCREEN, importMoment({ pasted: '', refusal: null, facts: null }));
    expect(core.paste(code)).toBe(true);
    expect(core.shut(CONTINUE), 'CONTINUE is drawn dead').toBe(true);
    expect(core.act(CONTINUE)).toBe('none');
    expect(view(core)).toEqual({ pasted: code, refusal: null, facts: null });
    expect(core.shut(CANCEL), 'the way back is live').toBe(false);
  });

  it('on a page with no save, with a code in the box: CONTINUE is drawn dead, as it takes no press', () => {
    const core = makeCore('wide');
    toImport(core);
    expect(core.shut(CONTINUE), 'an empty box: the dim is the screen\'s own').toBe(false);
    expect(core.paste('not a code')).toBe(true);
    expect(core.shut(CONTINUE)).toBe(true);
    expect(core.shut(CANCEL)).toBe(false);
  });

  it('on a page that saves, CONTINUE and IMPORT are live', async () => {
    const at = await page();
    const { code } = await early();
    toImport(at.core);
    at.core.paste(code);
    expect(at.core.shut(CONTINUE)).toBe(false);
    expect(at.core.act(CONTINUE)).toBe('screen');
    expect(at.core.shut(IMPORT)).toBe(false);
  });
});
