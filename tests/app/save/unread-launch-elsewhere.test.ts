// A LAUNCH AS A PAGE THAT READS ONLY, ON A STORE THIS BUILD MAY NOT READ: THE SAVE'S HALF (the keeper's LOT UT,
// clause 1, row O3130: "a launch as 'elsewhere' on an unread store"). A FINDER'S FILE: tests alone, no file of
// src. It asks nothing of the page's screens: what the page shows there (the view, and no word of the other tab)
// is row O3130's own failing test, tests/app/unread-save-other-tab.test.ts, which is no file of this tree. Held
// here is what that page stands on: what the save itself says and does.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.129 (H6): "Other tabs show `Dusk Knight is open in another tab`
// and can view the last saved menu and settings read-only; starting, resuming, buying, importing, exporting new
// progress or deleting is disabled there"; l.135 (H9): "Invalid or future-version local data is not
// auto-replaced: show recovery, if any; offer an export of what can be read, playing in memory, or an explicit
// reset".
//
// WHAT MAIN'S TESTS ALREADY HOLD, AND THIS FILE DOES NOT ASK AGAIN: tests/app/save/tabs.test.ts l.32: a second
// page on a store it READS; tests/app/save/saves.test.ts l.713 and l.821: a page ALONE with a newer or a torn
// account at launch.
//
// WHAT THIS FILE ADDS, for a store written by a newer build and for one whose account's records are torn, a
// page of this build holding the profile in another tab:
//  1. THE LAUNCH: the save says the profile is another page's AND that the account is newer, or invalid; it
//     hands what a page alone reads of that store (a code of the newer one, none of the torn one); the launch
//     itself wrote nothing.
//  2. EVERY DOOR THAT WRITES IS SHUT, the explicit reset and the Delete too: a change of the wallet, the Delete,
//     the reset, an import of the writer's own code, Retry save: each answers not saved, and the store stands
//     letter for letter.
//  3. THE PAGE THAT WRITES SAVES ON, and a Take over by the page that reads only then finds what was last saved:
//     the newer build's wallet, said newer still and handed as a code, nothing replaced; where the records were
//     torn and the writer has written whole ones since, the profile as the writer left it.
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS: a second tab, opened on a save it cannot read while the game is open
// in the first, deletes or resets the save under the first tab, or hands a code that is not the save's.
// No number, name or word of the game is typed here but the wallet's test gold, which is the file's own.
import { describe, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import type { SaveRules } from '../../../src/app/save/index';
import { lastingStore } from './kit';
import { LONG, browser, openPage, rules, unanswered } from './web';

vi.setConfig({ testTimeout: LONG });

/** The rules of a build one account version under this one: the store this build writes is a newer one to it. */
const OLDER: SaveRules = { ...rules, accountVersion: rules.accountVersion - 1 };
/** The gold a made wallet holds, the test's own. */
const MADE = 3;
const TROUBLES = ['newer', 'invalid'] as const;
type Trouble = (typeof TROUBLES)[number];
const underOf = (trouble: Trouble): SaveRules => (trouble === 'newer' ? OLDER : rules);
const whole = (kept: Map<string, string>): string[] => [...kept.entries()].map(([k, v]) => `${k}=${v}`).sort();
/** What a page alone with a copy of the store hands of it at launch as a code, under the rules given. */
async function readableOf(kept: Map<string, string>, under: SaveRules): Promise<string | null> {
  const saves = createSaves({ door: memoryDoor(new Map(kept)), rules: under });
  await saves.open();
  return saves.readableExport();
}

/** A store a page of this build writes and holds, and a second page launched beside it that may not read it. */
async function beside(trouble: Trouble) {
  const store = lastingStore();
  const web = browser();
  const writer = await openPage(store.door(), web.tab());
  expect((await writer.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
  // The account's records, each cut short: a text that does not read whole (tests/app/save/saves.test.ts l.824).
  if (trouble === 'invalid') for (const key of [...store.kept.keys()].filter((k) => k.startsWith('account'))) store.kept.set(key, store.kept.get(key)!.slice(0, -2));
  const stood = whole(store.kept);
  const readable = await readableOf(store.kept, underOf(trouble));
  const reader = await openPage(store.door(), web.tab(), underOf(trouble));
  return { store, web, writer, reader, stood, readable };
}

describe('LOT UT (1), row O3130: a launch as a page that reads only on a store this build may not read, the save\'s half', () => {
  for (const trouble of TROUBLES) {
    it(`${trouble}: 1. the save says the profile is another page's and the account ${trouble}; it hands what a page alone reads of that store; the launch wrote nothing`, async () => {
      const { store, reader, stood, readable } = await beside(trouble);
      expect({ status: reader.saves.status(), local: reader.saves.local() }).toEqual({ status: 'elsewhere', local: trouble });
      expect(reader.saves.readableExport()).toBe(readable);
      if (trouble === 'newer') expect(readable, 'a code of the newer account').not.toBeNull();
      else expect(readable, 'nothing of a torn record can be read').toBeNull();
      expect(reader.saves.temporaryExport()).toBeNull();
      expect(whole(store.kept)).toEqual(stood);
    });

    it(`${trouble}: 2. every door that writes is shut, the reset and the Delete too: each answers not saved and the store stands letter for letter`, async () => {
      const { store, writer, reader, stood } = await beside(trouble);
      const code = writer.saves.exportCode();
      expect((await reader.saves.changeAccount((draft) => { draft.gold = MADE + 1; })).saved, 'a change of the wallet').toBe(false);
      expect(whole(store.kept)).toEqual(stood);
      expect((await reader.saves.deleteAll()).saved, 'the Delete').toBe(false);
      expect(whole(store.kept)).toEqual(stood);
      expect((await reader.saves.reset()).saved, 'the explicit reset').toBe(false);
      expect(whole(store.kept)).toEqual(stood);
      expect(await reader.saves.confirmImport(code), 'an import').toEqual({ saved: false, ok: false });
      expect(whole(store.kept)).toEqual(stood);
      expect(await reader.saves.retry(), 'Retry save').toEqual({ saved: false, why: 'held' });
      expect(whole(store.kept)).toEqual(stood);
      expect({ status: reader.saves.status(), local: reader.saves.local() }).toEqual({ status: 'elsewhere', local: trouble });
      expect(writer.saves.status(), 'the page that writes still does').toBe('saved');
    });

    it(`${trouble}: 3. the page that writes saves on, and a Take over by the page that reads only finds what was last saved`, async () => {
      const { store, web, writer, reader } = await beside(trouble);
      expect((await writer.saves.changeAccount((draft) => { draft.gold = MADE + 1; })).saved, 'the writer saves on').toBe(true);
      expect(reader.saves.status()).toBe('elsewhere');
      const readable = await readableOf(store.kept, underOf(trouble));
      const took = await unanswered(web, reader.saves.takeOver());
      expect(writer.saves.status(), 'the writer stands aside').toBe('elsewhere');
      if (trouble === 'newer') {
        expect(took).toEqual({ status: 'saved', local: 'newer', run: { kind: 'none' } });
        expect(readable).not.toBeNull();
        expect(reader.saves.readableExport(), 'what can be read is the writer\'s last').toBe(readable);
        const stood = whole(store.kept);
        expect((await reader.saves.changeAccount((draft) => { draft.gold = MADE; })).saved, 'nothing is written over a newer profile').toBe(false);
        expect(whole(store.kept)).toEqual(stood);
        const newer = createSaves({ door: memoryDoor(new Map(store.kept)), rules });
        expect((await newer.open()).local).toBe('loaded');
        expect(newer.account().gold).toBe(MADE + 1);
      } else {
        // The writer wrote whole records since: the store reads again, and the taker holds the writer's last.
        expect(took).toEqual({ status: 'saved', local: 'loaded', run: { kind: 'none' } });
        expect(reader.saves.account().gold).toBe(MADE + 1);
        expect(reader.saves.readableExport()).toBeNull();
      }
    });
  }
});
