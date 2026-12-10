// M11 of kit/07-QUALITY-BAR.md l.43, by name: "a run saved, the page ended and opened again, resumes as
// the rules say", and "an older or newer version marker is handled as the plan says"; with it the doorway
// of game-plan/STORES.md section 4 ("a test that swaps a slow fake store behind the doorway and the game
// still saves and loads") and the page hidden ("a test that hides the page in a run, ends it and opens it
// again"). The export code's own tests are in export-code.test.ts.
import { describe, expect, it, vi } from 'vitest';
import { createSaves, exportCode, isDoor, lockLine, memoryDoor, newAccount, readSaveRules, rideOf, ridesBegun, runIdOf, settingRules, watchPageHidden, webDoor } from '../../../src/app/save/index';
import type { Account, Json, PageLike, SaveDoor, SaveRules, Saves, Settlement, WebStore } from '../../../src/app/save/index';
import { catalogue, levels, strings } from '../../../src/data/index';
import { buildModules, hashState, resumeSim } from '../../../src/sim/index';
import { makeFixture } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import type { Sim, State } from '../../../src/sim/index';
import { SEED, STRETCH, data, faultyDoor, lastingStore, newRide, planRules, planSource, planVectors, rideOn, slowDoor } from './kit';

const rules = planRules();
/** The time limit of a test that rides the real loop, in ms: a limit of the tests, no number of the game. */
const LONG = 240_000;
// THE TIME LIMIT of every test of this file is LONG, a number of its own (the lead's rule 1 of Dec 4, 2026,
// 1:22 AM MT: at least 240,000 ms for a test that rides the real loop; none stands on vitest's own 5,000).
vi.setConfig({ testTimeout: LONG });

/** A page of the game for the tests: a save on a store, a ride, and the app's part between them. */
interface Page {
  saves: Saves;
  sim: Sim;
  /** The steps ridden so far and the step of the last checkpoint kept. */
  steps: number;
  keptAt: number;
  ride(steps: number): Promise<void>;
}

async function startPage(door: SaveDoor, withRules: SaveRules = rules): Promise<Page> {
  const saves = createSaves({ door, rules: withRules });
  await saves.open();
  const sim = newRide(SEED + saves.rides());
  await saves.beginRun(sim.saved());
  const page: Page = {
    saves,
    sim,
    steps: 0,
    keptAt: 0,
    async ride(steps) {
      const waits: Promise<unknown>[] = [];
      rideOn(sim, page.steps, steps, (report, step) => {
        // The app's one call of a run: whenever the rules made a checkpoint, hand their saved state through the doorway.
        if (report.checkpoints.length > 0) {
          waits.push(saves.checkpoint(sim.saved(), report.checkpoints[report.checkpoints.length - 1]!.why));
          page.keptAt = step + 1;
        }
      });
      page.steps += steps;
      await Promise.all(waits);
    },
  };
  return page;
}

/** The page opened again on the same store: the save's answer, and the ride taken up by the rules' resumeSim. */
async function openAgain(door: SaveDoor, withRules: SaveRules = rules): Promise<{ saves: Saves; opened: Awaited<ReturnType<Saves['open']>>; sim: Sim | null }> {
  const saves = createSaves({ door, rules: withRules });
  const opened = await saves.open();
  const sim = opened.run.kind === 'ready' ? resumeSim(opened.run.state, buildModules(), { data }) : null;
  return { saves, opened, sim };
}

const firstLevel = `${levels[0]!.code!}.${levels[0]!.levels[0]!.level}`;
const firstMount = catalogue['Stable']!.order[0]!;
const settlement = (gold: number, also?: Settlement['also']): Settlement => ({ level: firstLevel, route: 'cleared', gold, mountUsedId: firstMount, end: { route: 'cleared', bankedGold: gold }, ...(also ? { also } : {}) });

describe('M11: a run saved, the page ended and opened again, resumes as the rules say', () => {
  it('a ride saved at the rules\' checkpoints, its page ended in live play, is offered again and rides on to the same state as a ride that never stopped', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.ride(STRETCH + Math.floor(STRETCH / 2));
    // The rules made a checkpoint of live play, and the page ended some steps after it: those steps are lost, as H2 says.
    expect(page.keptAt).toBeGreaterThan(0);
    expect(page.keptAt).toBeLessThan(page.steps);
    expect(page.sim.saved().clock.tick).toBeGreaterThan(0);
    expect(page.sim.state.clock.tick).toBeGreaterThan(page.sim.saved().clock.tick);
    const keptHash = hashState(page.sim.saved());

    const again = await openAgain(store.door());
    expect(again.opened).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'ready', runId: runIdOf(0, SEED) } });
    expect(again.sim).not.toBeNull();
    // What came back is the state of the rules' last checkpoint, to the hash.
    expect(again.sim!.hash()).toBe(keptHash);

    // Ridden on from the checkpoint's step, it stands where a ride that never stopped stands at the same step.
    const more = STRETCH;
    rideOn(again.sim!, page.keptAt, more);
    const never = newRide(SEED);
    rideOn(never, 0, page.keptAt + more);
    expect(again.sim!.hash()).toBe(never.hash());
    expect(again.sim!.state.clock.tick).toBe(never.state.clock.tick);
    expect(again.sim!.state.clock.tick).toBeGreaterThan(page.sim.saved().clock.tick);
  }, LONG);

  it('the ride resumed is saved on, and a second page ended and opened takes up the later checkpoint', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.ride(STRETCH + 1);
    const first = await openAgain(store.door());
    const before = first.sim!.state.clock.tick;
    let last = 0;
    rideOn(first.sim!, page.keptAt, STRETCH + 1, (report) => {
      if (report.checkpoints.length > 0) {
        void first.saves.checkpoint(first.sim!.saved(), report.checkpoints[0]!.why);
        last = first.sim!.saved().clock.tick;
      }
    });
    expect(last).toBeGreaterThan(before);
    const second = await openAgain(store.door());
    expect(second.opened.run.kind).toBe('ready');
    expect(second.sim!.state.clock.tick).toBe(last);
    // One ride was begun, not two: taking a ride up counts no ride.
    expect(second.saves.rides()).toBe(1);
  }, LONG);

  it('a page ended before any ride was begun offers none, and a first launch is told from a later one', async () => {
    const store = lastingStore();
    const first = await openAgain(store.door());
    expect(first.opened).toEqual({ status: 'saved', local: 'new', run: { kind: 'none' } });
    await first.saves.setSetting('quick_chests', true);
    const second = await openAgain(store.door());
    expect(second.opened).toEqual({ status: 'saved', local: 'loaded', run: { kind: 'none' } });
    expect(second.saves.setting('quick_chests')).toBe(true);
  });

  it('a ride settled is never offered again and never paid twice, though its record was still in the store when the page ended', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.ride(2);
    // The page ends between the account's commit and the ride's removal: the store keeps the old ride's record.
    const rideRecord = [...store.kept.entries()].filter(([key]) => key.startsWith('run'));
    const paid = await page.saves.settle(settlement(5));
    expect(paid).toMatchObject({ saved: true, paid: true, receipt: { run_id: runIdOf(0, SEED), gold: 5, mount_used_id: firstMount, mount_awarded_id: '' } });
    for (const [key, text] of rideRecord) store.kept.set(key, text);

    const again = await openAgain(store.door());
    expect(again.opened.run).toEqual({ kind: 'none' });
    expect(again.saves.account().gold).toBe(5);
    expect(Object.keys(again.saves.account().receipts)).toEqual([runIdOf(0, SEED)]);
    expect([...store.kept.keys()].some((key) => key.startsWith('run'))).toBe(false);
    // The same end told twice in one page pays once.
    const twice = await page.saves.settle(settlement(5));
    expect(twice.paid).toBe(false);
    expect(page.saves.account().gold).toBe(5);
  });

  it('a page ended after the last checkpoint and before the settlement settles once from the ride taken up (H5)', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.ride(2);
    const again = await openAgain(store.door());
    expect(again.opened.run.kind).toBe('ready');
    const paid = await again.saves.settle(settlement(7, (draft) => { draft.clears[levels[0]!.code!] = [levels[0]!.levels[0]!.level]; }));
    expect(paid.paid).toBe(true);
    const third = await openAgain(store.door());
    expect(third.saves.account()).toMatchObject({ gold: 7, clears: { [levels[0]!.code!]: [levels[0]!.levels[0]!.level] }, rides: 1 });
    expect(third.opened.run).toEqual({ kind: 'none' });
  });

  it('the wallet stops at its bound: gold banked past it is not added, and the receipt says what was (H10)', async () => {
    const saves = createSaves({ door: memoryDoor(), rules });
    await saves.open();
    await saves.changeAccount((draft) => { draft.gold = rules.walletMax - 1; });
    await saves.beginRun(newRide().saved());
    const paid = await saves.settle(settlement(5));
    expect(paid.receipt.gold).toBe(1);
    expect(saves.account().gold).toBe(rules.walletMax);
    await saves.changeAccount((draft) => { draft.gold += 1; });
    expect(saves.account().gold).toBe(rules.walletMax);
  });

  it('a settled ride\'s record lying under a later ride is not offered as that ride: it goes, and the profile stands', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.ride(2);
    const settled = [...store.kept.entries()].filter(([key]) => key.startsWith('run'));
    await page.saves.settle(settlement(5));
    const next = await startPage(store.door());
    await next.ride(1);
    // The store is left with the first ride's records where the second ride's should be.
    for (const key of [...store.kept.keys()]) if (key.startsWith('run')) store.kept.delete(key);
    for (const [key, text] of settled) store.kept.set(key, text);

    const again = await openAgain(store.door());
    expect(again.opened.run).toEqual({ kind: 'none' });
    expect(again.sim).toBeNull();
    expect([...store.kept.keys()].some((key) => key.startsWith('run'))).toBe(false);
    expect(again.saves.account().gold).toBe(5);
    expect(Object.keys(again.saves.account().receipts)).toEqual([runIdOf(0, SEED)]);
    // The profile stands and the next ride is a third one.
    const third = await startPage(store.door());
    expect(third.saves.rides()).toBe(3);
  });

  it('the next ride of a profile has another id and another count, across pages', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.saves.settle(settlement(0));
    const next = await startPage(store.door());
    expect(next.saves.rides()).toBe(2);
    expect(next.sim.state.meta.seed).toBe(SEED + 1);
    await next.ride(1);
    const again = await openAgain(store.door());
    expect(again.opened.run).toMatchObject({ kind: 'ready', runId: runIdOf(1, SEED + 1) });
  });
});

describe('SAVES 2: what the menu screens read of the save (exact-rules E3, F6, H1, H5; LR430)', () => {
  const mounts = catalogue['Stable']!.order;
  const foundWeapon = catalogue['Store and Outfitter / Weapons']!.order[0]!;

  it('a new account holds no reveal flag, no NEW thing, no land last ridden and no pending presentation, and no ride is saved', async () => {
    const saves = createSaves({ door: memoryDoor(), rules });
    await saves.open();
    expect(saves.account()).toMatchObject({ revealed: [], fresh: [], last_land: null, pending: [] });
    expect(saves.hasRun()).toBe(false);
  });

  it('the land last ridden is written with the ride\'s start, in the ride\'s own commit, and stands after the page ended', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    const land = levels.find((l) => l.number === page.sim.saved().meta.level.land)!.code!;
    expect(page.saves.account().last_land).toBe(land);
    const again = await openAgain(store.door());
    expect(again.saves.account().last_land).toBe(land);
    expect(again.saves.account().rides).toBe(1);
  });

  it('a ride is saved from its start until it is settled or discarded, in the page that rides and in the page opened again', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    expect(page.saves.hasRun()).toBe(true);
    await page.ride(2);
    const again = await openAgain(store.door());
    expect(again.opened.run.kind).toBe('ready');
    expect(again.saves.hasRun()).toBe(true);
    await again.saves.settle(settlement(1));
    expect(again.saves.hasRun()).toBe(false);
    expect((await openAgain(store.door())).saves.hasRun()).toBe(false);

    const next = await startPage(store.door());
    expect(next.saves.hasRun()).toBe(true);
    await next.saves.discardRun();
    expect(next.saves.hasRun()).toBe(false);
    expect((await openAgain(store.door())).saves.hasRun()).toBe(false);
  });

  it('a ride this build may not read is still a saved ride until the player discards it (H9)', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.ride(2);
    const older = await openAgain(store.door(), readSaveRules({ ...planSource(), run_schema_version: { kind: 'number', raw: '', value: rules.runVersion - 1, parsed: true } }));
    expect(older.opened.run.kind).toBe('newer');
    expect(older.saves.hasRun()).toBe(true);
    await older.saves.discardRun();
    expect(older.saves.hasRun()).toBe(false);
  });

  it('a Victory\'s unseen presentation is committed with its receipt, is kept oldest first, and is emptied as it is seen (F6, H5)', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    const first = runIdOf(0, SEED);
    const land = levels[1]!.code!;
    await page.saves.settle({ ...settlement(3, (draft, receipt) => {
      draft.pending.push({ run_id: receipt.run_id, mount: receipt.mount_awarded_id, land, ending: false });
      draft.fresh.push(receipt.mount_awarded_id);
      draft.unlocks.mounts.push(receipt.mount_awarded_id);
    }), mountAwardedId: mounts[1]! });
    const again = await openAgain(store.door());
    expect(again.saves.account().pending).toEqual([{ run_id: first, mount: mounts[1]!, land, ending: false }]);
    expect(again.saves.account().fresh).toEqual([mounts[1]!]);

    // The mount's reveal seen: its part is emptied, the fog still waits. Then all of it: the entry goes.
    await again.saves.changeAccount((draft) => { draft.pending[0]!.mount = ''; });
    expect((await openAgain(store.door())).saves.account().pending).toEqual([{ run_id: first, mount: '', land, ending: false }]);
    await again.saves.changeAccount((draft) => { draft.pending.shift(); draft.fresh = []; });
    expect((await openAgain(store.door())).saves.account()).toMatchObject({ pending: [], fresh: [] });
  });

  it('a pending presentation that points to no receipt, or holds nothing unseen, is no change the account takes', async () => {
    const saves = createSaves({ door: memoryDoor(), rules });
    await saves.open();
    expect(() => saves.changeAccount((draft) => { draft.pending.push({ run_id: runIdOf(0, SEED), mount: mounts[1]!, land: '', ending: false }); })).toThrow();
    const sim = newRide(SEED);
    await saves.beginRun(sim.saved());
    await saves.settle(settlement(0));
    expect(() => saves.changeAccount((draft) => { draft.pending.push({ run_id: runIdOf(0, SEED), mount: '', land: '', ending: false }); })).toThrow();
    await saves.changeAccount((draft) => { draft.pending.push({ run_id: runIdOf(0, SEED), mount: '', land: '', ending: true }); });
    expect(saves.account().pending).toHaveLength(1);
  });

  it('of several Victories owed the oldest stays first, in the page, in the page opened again and in the export code; a newer one before it is refused (F6, l.89)', async () => {
    const store = lastingStore();
    const saves = createSaves({ door: store.door(), rules });
    await saves.open();
    const land = levels[1]!.code!;
    // Three rides won one after the other, each with something unseen, each added at the end.
    const ids: string[] = [];
    for (let ride = 0; ride < 3; ride += 1) {
      const seed = SEED + saves.rides();
      ids.push(runIdOf(saves.rides(), seed));
      await saves.beginRun(newRide(seed).saved());
      await saves.settle(settlement(1, (draft, receipt) => { draft.pending.push({ run_id: receipt.run_id, mount: '', land: ride === 0 ? land : '', ending: ride !== 0 }); }));
    }
    const owed = [
      { run_id: ids[0]!, mount: '', land, ending: false },
      { run_id: ids[1]!, mount: '', land: '', ending: true },
      { run_id: ids[2]!, mount: '', land: '', ending: true },
    ];
    expect(new Set(ids).size).toBe(ids.length);
    expect(saves.account().pending).toEqual(owed);
    expect((await openAgain(store.door())).saves.account().pending).toEqual(owed);
    const other = createSaves({ door: memoryDoor(), rules });
    await other.open();
    expect((await other.confirmImport(saves.exportCode())).ok).toBe(true);
    expect(other.account().pending).toEqual(owed);

    // A newer Victory before an older one is no change the account takes, wherever it is put.
    const kept = JSON.stringify(saves.account());
    expect(() => saves.changeAccount((draft) => { draft.pending.reverse(); })).toThrow(/oldest first/);
    expect(() => saves.changeAccount((draft) => { draft.pending.push(draft.pending.shift()!); })).toThrow(/oldest first/);
    expect(() => saves.changeAccount((draft) => { draft.pending.unshift(draft.pending.pop()!); })).toThrow(/oldest first/);
    expect(() => saves.changeAccount((draft) => { draft.pending.splice(1, 2, draft.pending[2]!, draft.pending[1]!); })).toThrow(/oldest first/);
    expect(JSON.stringify(saves.account())).toBe(kept);
    expect((await openAgain(store.door())).saves.account().pending).toEqual(owed);

    // The oldest shown, the next oldest is the first; one from the middle seen, the order of the rest holds.
    await saves.changeAccount((draft) => { draft.pending.shift(); });
    expect(saves.account().pending).toEqual(owed.slice(1));
    expect((await openAgain(store.door())).saves.account().pending[0]).toEqual(owed[1]);
    const three = createSaves({ door: memoryDoor(), rules });
    await three.open();
    expect((await three.confirmImport(other.exportCode())).ok).toBe(true);
    await three.changeAccount((draft) => { draft.pending.splice(1, 1); });
    expect(three.account().pending).toEqual([owed[0], owed[2]]);
  });

  // SAVES 12, the manager's ruling (BUILD-32 2 (e)): "Where they ever differ, earning wins: the list stays
  // as it was earned, and no settle and no code is refused for its order alone."
  it('a code whose Victories owed do not stand by the counts of their ids is taken as it stands, and the next Victory earned stands at its end (F6, l.89)', async () => {
    const store = lastingStore();
    const saves = createSaves({ door: store.door(), rules });
    await saves.open();
    const ids: string[] = [];
    for (let ride = 0; ride < 3; ride += 1) {
      const seed = SEED + saves.rides();
      ids.push(runIdOf(saves.rides(), seed));
      await saves.beginRun(newRide(seed).saved());
      await saves.settle(settlement(1, (draft, receipt) => { draft.pending.push({ run_id: receipt.run_id, mount: '', land: '', ending: true }); }));
    }
    expect(ids.map(rideOf)).toEqual([0, 1, 2]);
    // The same account with its list in another order: the ride begun last named first. It is the list of
    // a device that earned them so, and the code says nothing else of when.
    const owed = [ids[2]!, ids[0]!, ids[1]!].map((run_id) => ({ run_id, mount: '', land: '', ending: true }));
    const code = exportCode({ ...saves.account(), pending: owed }, rules);
    const other = lastingStore();
    const page = createSaves({ door: other.door(), rules });
    await page.open();
    expect(page.previewCode(code)).toMatchObject({ ok: true });
    expect((await page.confirmImport(code)).ok).toBe(true);
    expect(page.account().pending).toEqual(owed);
    expect((await openAgain(other.door())).saves.account().pending).toEqual(owed);
    expect(page.exportCode()).toBe(code);

    // A Victory earned now stands at the end, whatever its id's count is beside the others.
    const seed = SEED + page.rides();
    const begun = await page.beginRun(newRide(seed).saved());
    const paid = await page.settle(settlement(1, (draft, receipt) => { draft.pending.push({ run_id: receipt.run_id, mount: '', land: '', ending: true }); }));
    expect(paid.paid).toBe(true);
    const after = [...owed, { run_id: begun.runId, mount: '', land: '', ending: true }];
    expect(page.account().pending).toEqual(after);
    expect((await openAgain(other.door())).saves.account().pending).toEqual(after);
    const third = createSaves({ door: memoryDoor(), rules });
    await third.open();
    expect((await third.confirmImport(page.exportCode())).ok).toBe(true);
    expect(third.account().pending).toEqual(after);

    // The list stays as it was earned: no change moves one that is owed, by its id's count or against it.
    const kept = JSON.stringify(page.account());
    expect(() => page.changeAccount((draft) => { draft.pending.sort((a, b) => rideOf(a.run_id)! - rideOf(b.run_id)!); })).toThrow(/oldest first/);
    expect(() => page.changeAccount((draft) => { draft.pending.reverse(); })).toThrow(/oldest first/);
    expect(JSON.stringify(page.account())).toBe(kept);
    // A Victory earned is not put before one owed already, at a settle either: nothing of that settle is kept.
    await page.beginRun(newRide(SEED + page.rides()).saved());
    expect(() => page.settle(settlement(1, (draft, receipt) => { draft.pending.unshift({ run_id: receipt.run_id, mount: '', land: '', ending: true }); }))).toThrow(/oldest first/);
    expect(page.account().pending).toEqual(after);
    expect(page.account().gold).toBe(JSON.parse(kept).gold);
    // Seen ones leave, from the front and from the middle; the rest keep their order.
    await page.changeAccount((draft) => { draft.pending.shift(); });
    await page.changeAccount((draft) => { draft.pending.splice(1, 1); });
    expect(page.account().pending).toEqual([after[1], after[3]]);
  });

  it('a code that names fewer rides than it holds receipts of gives no new ride the id of a ride already paid: the ride is paid, and its Victory stands last (H5)', async () => {
    const saves = createSaves({ door: memoryDoor(), rules });
    await saves.open();
    const ids: string[] = [];
    for (let ride = 0; ride < 3; ride += 1) {
      const begun = await saves.beginRun(newRide(SEED).saved());
      ids.push(begun.runId);
      await saves.settle(settlement(1, (draft, receipt) => { draft.pending.push({ run_id: receipt.run_id, mount: '', land: '', ending: true }); }));
    }
    expect(ids).toEqual([0, 1, 2].map((ride) => runIdOf(ride, SEED)));
    const owed = saves.account().pending;
    for (const low of [0, 1, 2]) {
      // `rides` is held to a whole count and no more (account.ts): such a code is an account.
      const code = exportCode({ ...saves.account(), rides: low }, rules);
      const store = lastingStore();
      const page = createSaves({ door: store.door(), rules });
      await page.open();
      expect((await page.confirmImport(code)).ok, String(low)).toBe(true);
      // The code is kept as it came: the count is raised where it is read, and written by the first ride begun.
      expect(page.exportCode()).toBe(code);
      expect(page.account().rides).toBe(low);
      expect(page.rides()).toBe(ids.length);
      const gold = page.account().gold;
      // The same seed as the rides paid: counted from `rides` alone this ride would bear the id of one of them.
      const begun = await page.beginRun(newRide(SEED).saved());
      expect(ids, String(low)).toContain(runIdOf(low, SEED));
      expect(begun.runId).toBe(runIdOf(ids.length, SEED));
      expect(Object.keys(page.account().receipts)).not.toContain(begun.runId);
      expect(page.account().rides).toBe(ids.length + 1);
      const paid = await page.settle(settlement(2, (draft, receipt) => { draft.pending.push({ run_id: receipt.run_id, mount: '', land: '', ending: true }); }));
      expect(paid.paid, String(low)).toBe(true);
      expect(paid.receipt.run_id).toBe(begun.runId);
      expect(page.account().gold).toBe(gold + 2);
      expect(Object.keys(page.account().receipts).sort()).toEqual([...ids, begun.runId].sort());
      const after = [...owed, { run_id: begun.runId, mount: '', land: '', ending: true }];
      expect(page.account().pending).toEqual(after);
      const again = (await openAgain(store.door())).saves;
      expect(again.account().pending).toEqual(after);
      expect(again.account().gold).toBe(gold + 2);
      expect(again.rides()).toBe(ids.length + 1);
    }
    // A receipt whose key is no id of a ride holds no count, and a count above every receipt stands as it is.
    const plain = newAccount(rules);
    expect(ridesBegun(plain)).toBe(0);
    expect(ridesBegun({ rides: 0, receipts: { a_run: saves.account().receipts[ids[0]!]! } })).toBe(0);
    expect(ridesBegun({ rides: 7, receipts: saves.account().receipts })).toBe(7);
    expect(ridesBegun({ rides: 2, receipts: saves.account().receipts })).toBe(3);
  });

  it('a ride\'s id says how many rides the profile had begun before it, and a text that is no id says nothing', () => {
    for (const ride of [0, 1, 9, 10, 4096]) {
      for (const seed of [0, SEED, -SEED]) expect(rideOf(runIdOf(ride, seed))).toBe(ride);
    }
    for (const text of ['', 'r', 'r-s1', 'r01-s1', 'x1-s1', 'r1', 'r1s1', ' r1-s1', 'r1.5-s1', 'r-1-s1', `r${'9'.repeat(40)}-s1`]) expect(rideOf(text)).toBeNull();
  });

  it('the reveal flag of a found weapon is kept apart from what is bought, and both travel in the export code (E3)', async () => {
    const store = lastingStore();
    const saves = createSaves({ door: store.door(), rules });
    await saves.open();
    await saves.changeAccount((draft) => { draft.revealed.push(foundWeapon); draft.fresh.push(foundWeapon); });
    expect(saves.account().unlocks.weapons).toEqual([]);
    const again = await openAgain(store.door());
    expect(again.saves.account()).toMatchObject({ revealed: [foundWeapon], fresh: [foundWeapon] });
    const other = createSaves({ door: memoryDoor(), rules });
    await other.open();
    expect((await other.confirmImport(saves.exportCode())).ok).toBe(true);
    expect(other.account()).toMatchObject({ revealed: [foundWeapon], fresh: [foundWeapon] });
    expect(() => saves.changeAccount((draft) => { draft.revealed.push('no_weapon'); })).toThrow();
  });

  it('a code written before these keys were named is still an account: each is then empty', () => {
    const { revealed: _r, fresh: _f, last_land: _l, pending: _p, ...old } = newAccount(rules);
    const saves = createSaves({ door: memoryDoor(), rules });
    const preview = saves.previewCode(exportCode(old as Account, rules));
    expect(preview.ok).toBe(true);
  });
});

describe('M12.3: one doorway for saving, and it waits for an answer (game-plan/STORES.md l.168; exact-rules H1)', () => {
  it('a slow fake store behind the doorway: the game still saves and loads', async () => {
    const store = lastingStore();
    const log: string[] = [];
    const page = await startPage(slowDoor(store.door(), log));
    await page.ride(STRETCH + 2);
    expect(log.some((line) => line.startsWith('write run'))).toBe(true);
    const keptHash = hashState(page.sim.saved());
    const again = await openAgain(slowDoor(store.door(), log));
    expect(again.opened).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'ready' } });
    expect(again.sim!.hash()).toBe(keptHash);
    rideOn(again.sim!, page.keptAt, STRETCH);
    const never = newRide(SEED);
    rideOn(never, 0, page.keptAt + STRETCH);
    expect(again.sim!.hash()).toBe(never.hash());
  }, LONG);

  it('a slow store keeps the order of the game: of several changes not waited for, the last stands', async () => {
    const store = lastingStore();
    const saves = createSaves({ door: slowDoor(store.door()), rules });
    await saves.open();
    const waits = [1, 2, 3].map((n) => saves.changeAccount((draft) => { draft.gold += n; }));
    // Memory has every change at once; the store has them when it answers.
    expect(saves.account().gold).toBe(6);
    expect((await Promise.all(waits)).every((w) => w.saved)).toBe(true);
    const again = await openAgain(store.door());
    expect(again.saves.account().gold).toBe(6);
  });

  it('the browser\'s storage behind the doorway keeps a save begun in a task before that task ends', async () => {
    const kept = new Map<string, string>();
    const web: WebStore = { getItem: (k) => kept.get(k) ?? null, setItem: (k, t) => { kept.set(k, t); }, removeItem: (k) => { kept.delete(k); } };
    const saves = createSaves({ door: webDoor(web, 'test.'), rules });
    await saves.open();
    await saves.beginRun(newRide().saved());
    const sim = newRide();
    rideOn(sim, 0, 2);
    let nextTask = false;
    setTimeout(() => { nextTask = true; }, 0);
    await saves.checkpoint(sim.state, 'background');
    // The answer came, and the store held the ride, before the machine's next task began.
    expect(nextTask).toBe(false);
    const again = createSaves({ door: webDoor(web, 'test.'), rules });
    expect((await again.open()).run).toMatchObject({ kind: 'ready', why: 'background' });
    expect([...kept.keys()].every((key) => key.startsWith('test.'))).toBe(true);
  });

  it('the save\'s own settings are read by name, and the reader throws when a name is missing', () => {
    const source = planSource();
    expect(readSaveRules(source)).toMatchObject({ accountVersion: rules.accountVersion, runVersion: rules.runVersion, walletMax: rules.walletMax });
    for (const name of ['account_schema_version', 'run_schema_version', 'export_code_format', 'wallet_gold_max']) {
      const without = { ...source, [name]: undefined };
      expect(() => readSaveRules(without), name).toThrow(name);
    }
  });
});

describe('a store that fails (exact-rules H2 and H7)', () => {
  it('a write cut short keeps the last whole save: the account and the ride of before stand', async () => {
    const store = lastingStore();
    const door = faultyDoor(store.door());
    const page = await startPage(door);
    await page.saves.changeAccount((draft) => { draft.gold = 3; });
    await page.ride(2);
    const keptHash = hashState(page.sim.saved());
    door.cutWrites = true;
    const lost = await page.saves.changeAccount((draft) => { draft.gold = 4; });
    expect(lost.saved).toBe(false);
    expect(page.saves.status()).toBe('cannotSave');
    const state = page.sim.saved();
    rideOn(page.sim, 2, 2);
    expect((await page.saves.checkpoint(page.sim.state, 'pause')).saved).toBe(false);
    // The game plays on in memory.
    expect(page.saves.account().gold).toBe(4);

    const again = await openAgain(store.door());
    expect(again.opened).toMatchObject({ local: 'loaded', run: { kind: 'ready' } });
    expect(again.saves.account().gold).toBe(3);
    expect(again.sim!.hash()).toBe(keptHash);
    expect(hashState(state)).toBe(keptHash);
  });

  it('Retry save commits everything of memory once the store answers, and the banner\'s state goes', async () => {
    const store = lastingStore();
    const door = faultyDoor(store.door());
    const page = await startPage(door);
    door.failWrites = true;
    await page.saves.changeAccount((draft) => { draft.gold = 9; });
    rideOn(page.sim, 0, 3);
    await page.saves.checkpoint(page.sim.state, 'pause');
    const wanted = page.sim.hash();
    expect(page.saves.status()).toBe('cannotSave');
    expect((await page.saves.retry()).saved).toBe(false);
    door.failWrites = false;
    expect((await page.saves.retry()).saved).toBe(true);
    expect(page.saves.status()).toBe('saved');
    const again = await openAgain(store.door());
    expect(again.saves.account().gold).toBe(9);
    expect(again.sim!.hash()).toBe(wanted);
  });

  it('a store that cannot be written at launch: the game opens, plays in memory and says it cannot save', async () => {
    const door = faultyDoor(memoryDoor());
    door.failWrites = true;
    const saves = createSaves({ door, rules });
    expect(await saves.open()).toEqual({ status: 'cannotSave', local: 'new', run: { kind: 'none' } });
    const begun = await saves.beginRun(newRide().saved());
    expect(begun.saved).toBe(false);
    expect((await saves.settle(settlement(2))).paid).toBe(true);
    expect((await saves.settle(settlement(2))).paid).toBe(false);
    expect(saves.account().gold).toBe(2);
    // The account in memory can still go out as a code (H7).
    expect(saves.exportCode()).toBe(exportCode(saves.account() as Account, rules));
  });

  // J12 (exact-rules l.218, "First launch without storage ... storage access throws or writes fail ... Set
  // flashing Off then Ride ... settings take effect in memory and LA1.1 plays normally. No fake saved
  // indicator") and H7 (l.131, "keep playing in memory"): the stores' half of BUILD-31, item 1 (b).
  for (const [how, spoil] of [
    ['its writes fail', (door: ReturnType<typeof faultyDoor>) => { door.failWrites = true; }],
    ['its storage throws at every access', (door: ReturnType<typeof faultyDoor>) => { door.failReads = true; door.failWrites = true; }],
  ] as const) {
    it(`J12, a first launch whose store cannot save (${how}): a setting set takes effect in memory, of the account and of the device, and the ride begins and rides on in memory; nothing says saved`, async () => {
      const store = lastingStore();
      const door = faultyDoor(store.door());
      spoil(door);
      const saves = createSaves({ door, rules });
      expect((await saves.open()).status).toBe('cannotSave');
      // One setting of each place the plan's table saves to, and the scenario's own: flashing, set to its last choice.
      const flashing = settingRules().find((rule) => rule.name === 'flashing')!;
      const other = settingRules().find((rule) => rule.portable !== flashing.portable && rule.unit === 'flag')!;
      expect(saves.setting(flashing.name)).toBe(flashing.initial);
      expect(flashing.allows('off') && flashing.initial !== 'off').toBe(true);
      expect((await saves.setSetting(flashing.name, 'off')).saved).toBe(false);
      expect((await saves.setSetting(other.name, other.initial !== true)).saved).toBe(false);
      expect(saves.setting(flashing.name)).toBe('off');
      expect(saves.setting(other.name)).toBe(other.initial !== true);

      // Ride: the ride is begun, not refused, and it is the same ride a page that saves would ride.
      const sim = newRide(SEED + saves.rides());
      const begun = await saves.beginRun(sim.saved());
      expect(begun.saved).toBe(false);
      expect(saves.hasRun()).toBe(true);
      rideOn(sim, 0, 2);
      expect((await saves.checkpoint(sim.saved(), 'pause')).saved).toBe(false);
      const whole = newRide(SEED);
      rideOn(whole, 0, 2);
      expect(sim.hash()).toBe(whole.hash());
      // No fake saved indicator, the settings stand through the ride, and the store holds nothing whole of it.
      expect(saves.status()).toBe('cannotSave');
      expect(saves.setting(flashing.name)).toBe('off');
      expect(saves.setting(other.name)).toBe(other.initial !== true);
      expect(store.kept.size).toBe(0);
    });
  }

  it('J12 and H7: with no save in the way, Retry save puts the settings set in memory and the ride into the store', async () => {
    const store = lastingStore();
    const door = faultyDoor(store.door());
    door.failWrites = true;
    const saves = createSaves({ door, rules });
    await saves.open();
    const flashing = settingRules().find((rule) => rule.name === 'flashing')!;
    const other = settingRules().find((rule) => rule.portable !== flashing.portable && rule.unit === 'flag')!;
    await saves.setSetting(flashing.name, 'off');
    await saves.setSetting(other.name, other.initial !== true);
    const sim = newRide(SEED + saves.rides());
    await saves.beginRun(sim.saved());
    rideOn(sim, 0, 2);
    const kept = sim.saved();
    await saves.checkpoint(kept, 'pause');
    door.failWrites = false;
    expect((await saves.retry()).saved).toBe(true);
    expect(saves.status()).toBe('saved');
    const again = await openAgain(store.door());
    expect(again.opened).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'ready', why: 'pause' } });
    expect(again.saves.setting(flashing.name)).toBe('off');
    expect(again.saves.setting(other.name)).toBe(other.initial !== true);
    expect(again.sim!.hash()).toBe(hashState(kept));
  });

  it('a store that cannot be read at launch is not overwritten by the ride in memory', async () => {
    const store = lastingStore();
    const first = createSaves({ door: store.door(), rules });
    await first.open();
    await first.changeAccount((draft) => { draft.gold = 11; });
    const door = faultyDoor(store.door());
    door.failReads = true;
    const saves = createSaves({ door, rules });
    expect(await saves.open()).toMatchObject({ status: 'cannotSave', local: 'unreachable' });
    await saves.changeAccount((draft) => { draft.gold = 1; });
    door.failReads = false;
    expect((await saves.retry()).saved).toBe(false);
    expect((await openAgain(store.door())).saves.account().gold).toBe(11);
  });

  it('a profile another page wrote since is not overwritten: this page writes nothing more', async () => {
    const store = lastingStore();
    const one = createSaves({ door: store.door(), rules });
    await one.open();
    await one.changeAccount((draft) => { draft.gold = 1; });
    const two = createSaves({ door: store.door(), rules });
    await two.open();
    await two.changeAccount((draft) => { draft.gold = 20; });
    expect((await one.changeAccount((draft) => { draft.gold = 2; })).saved).toBe(false);
    expect(one.status()).toBe('elsewhere');
    expect((await one.retry()).saved).toBe(false);
    expect((await openAgain(store.door())).saves.account().gold).toBe(20);
  });
});

describe('M11: an older or newer version marker is handled as the plan says (exact-rules H9; GAME-PLAN-settings.md l.338, l.339)', () => {
  const v = planVectors();
  /** A later build: both versions one higher, with the migrators from this build's. */
  const laterRules = (): SaveRules => ({
    ...rules,
    accountVersion: rules.accountVersion + 1,
    runVersion: rules.runVersion + 1,
    accountMigrators: { [rules.accountVersion]: (old) => ({ ...old, account_schema_version: rules.accountVersion + 1 }) },
    runMigrators: { [rules.runVersion]: (old) => ({ ...old, run_schema_version: rules.runVersion + 1 }) },
  });

  async function profile(store: ReturnType<typeof lastingStore>, withRules: SaveRules = rules): Promise<Page> {
    const page = await startPage(store.door(), withRules);
    await page.saves.changeAccount((draft) => { draft.gold = 42; });
    await page.ride(2);
    return page;
  }

  it('the plan\'s refused versions are below and above this build\'s', () => {
    expect(v.accountVersions.lower).toBeLessThan(rules.accountVersion);
    expect(v.accountVersions.higher).toBeGreaterThan(rules.accountVersion);
    expect(v.runVersions.lower).toBeLessThan(rules.runVersion);
    expect(v.runVersions.higher).toBeGreaterThan(rules.runVersion);
  });

  it('a newer account in the store is not replaced: the game plays in memory, offers what can be read as a code, and writes nothing until an explicit reset', async () => {
    const store = lastingStore();
    await profile(store, laterRules());
    const before = new Map(store.kept);
    const again = await openAgain(store.door());
    expect(again.opened).toEqual({ status: 'saved', local: 'newer', run: { kind: 'none' } });
    expect(again.saves.account().gold).toBe(0);
    expect((await again.saves.changeAccount((draft) => { draft.gold = 1; })).saved).toBe(false);
    expect((await again.saves.beginRun(newRide().saved())).saved).toBe(false);
    expect(store.kept).toEqual(before);
    // The export of what can be read is the newer account itself, which the newer build takes back.
    const code = again.saves.readableExport()!;
    expect(again.saves.previewCode(code)).toMatchObject({ ok: false, reason: 'newer' });
    const later = createSaves({ door: memoryDoor(), rules: laterRules() });
    expect(later.previewCode(code)).toMatchObject({ ok: true, preview: { gold: 42 } });
    // The explicit reset replaces it, and does not wait for an export.
    expect((await again.saves.reset()).saved).toBe(true);
    expect((await openAgain(store.door())).opened).toEqual({ status: 'saved', local: 'loaded', run: { kind: 'none' } });
  });

  it('an older account is migrated in order into a checked copy, its gold, progress and receipts kept, and a new setting takes its default', async () => {
    const store = lastingStore();
    const page = await profile(store);
    await page.saves.settle(settlement(8));
    // The later build also knows a setting the older account never held: here, one of today's left out of the old save.
    const later = laterRules();
    later.accountMigrators[rules.accountVersion] = (old) => {
      const { quick_chests: _gone, ...settings } = old['settings'] as { [key: string]: Json };
      return { ...old, account_schema_version: rules.accountVersion + 1, settings };
    };
    const again = await openAgain(store.door(), later);
    expect(again.opened.local).toBe('migrated');
    expect(again.saves.account()).toMatchObject({ account_schema_version: rules.accountVersion + 1, gold: 50, rides: 1 });
    expect(Object.keys(again.saves.account().receipts)).toHaveLength(1);
    expect(again.saves.account().settings['quick_chests']).toBe(newAccount(rules).settings['quick_chests']);
    // The migrated copy was committed: the next launch reads it as its own.
    expect((await openAgain(store.door(), later)).opened.local).toBe('loaded');
    // And the older build, shown that store, refuses it as newer and leaves it alone.
    expect((await openAgain(store.door())).opened.local).toBe('newer');
  });

  it('an older account with no migrator to this build is invalid, is kept, and is not replaced', async () => {
    const store = lastingStore();
    await profile(store);
    const before = new Map(store.kept);
    const later = { ...laterRules(), accountMigrators: {} };
    const again = await openAgain(store.door(), later);
    expect(again.opened).toMatchObject({ local: 'invalid', run: { kind: 'none' } });
    expect(store.kept).toEqual(before);
  });

  it('a newer ride is refused, kept, and the account is untouched; Resume is off until the player discards it', async () => {
    const store = lastingStore();
    await profile(store, { ...laterRules(), accountVersion: rules.accountVersion, accountMigrators: {} });
    const rideBefore = [...store.kept.entries()].filter(([key]) => key.startsWith('run'));
    const again = await openAgain(store.door());
    expect(again.opened).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'newer' } });
    expect(again.sim).toBeNull();
    expect(again.saves.account().gold).toBe(42);
    expect([...store.kept.entries()].filter(([key]) => key.startsWith('run'))).toEqual(rideBefore);
    // Opened a second time, it is still there and still refused: nothing was cleared behind the player's back.
    expect((await openAgain(store.door())).opened.run.kind).toBe('newer');
    expect((await again.saves.discardRun()).saved).toBe(true);
    const after = await openAgain(store.door());
    expect(after.opened.run).toEqual({ kind: 'none' });
    expect(after.saves.account().gold).toBe(42);
    expect([...store.kept.keys()].some((key) => key.startsWith('run'))).toBe(false);
  });

  it('an older ride with no migrator is refused as corrupt, kept, and discarded only on purpose', async () => {
    const store = lastingStore();
    await profile(store);
    const later = { ...laterRules(), accountVersion: rules.accountVersion, accountMigrators: {}, runMigrators: {} };
    const again = await openAgain(store.door(), later);
    expect(again.opened).toMatchObject({ local: 'loaded', run: { kind: 'corrupt' } });
    expect(again.saves.account().gold).toBe(42);
    expect((await openAgain(store.door(), later)).opened.run.kind).toBe('corrupt');
  });

  it('an older ride with a migrator is taken up', async () => {
    const store = lastingStore();
    const page = await profile(store);
    const again = await openAgain(store.door(), { ...laterRules(), accountVersion: rules.accountVersion, accountMigrators: {} });
    expect(again.opened.run.kind).toBe('ready');
    expect(again.sim!.hash()).toBe(hashState(page.sim.saved()));
  });

  it('a ride made on another data set is kept and not taken up', async () => {
    const store = lastingStore();
    const saves = createSaves({ door: store.door(), rules });
    await saves.open();
    const state = JSON.parse(JSON.stringify(newRide().saved())) as State;
    state.meta.dataHash = 'another data set';
    await saves.beginRun(state);
    const again = await openAgain(store.door());
    expect(again.opened.run.kind).toBe('otherData');
    expect(again.sim).toBeNull();
  });

  it('a ride\'s record that does not read whole is corrupt, and the account stands', async () => {
    const store = lastingStore();
    await profile(store);
    for (const key of [...store.kept.keys()].filter((k) => k.startsWith('run'))) store.kept.set(key, store.kept.get(key)!.slice(0, -2));
    const again = await openAgain(store.door());
    expect(again.opened).toMatchObject({ local: 'loaded', run: { kind: 'corrupt' } });
    expect(again.saves.account().gold).toBe(42);
  });

  it('an account\'s record that does not read whole is invalid and is not replaced', async () => {
    const store = lastingStore();
    await profile(store);
    for (const key of [...store.kept.keys()].filter((k) => k.startsWith('account'))) store.kept.set(key, store.kept.get(key)!.slice(0, -2));
    const before = new Map(store.kept);
    const again = await openAgain(store.door());
    expect(again.opened).toMatchObject({ local: 'invalid', run: { kind: 'none' } });
    expect(again.saves.readableExport()).toBeNull();
    await again.saves.changeAccount((draft) => { draft.gold = 1; });
    expect(store.kept).toEqual(before);
  });
});

describe('import, export from a page, and Delete save (exact-rules H8)', () => {
  it('the preview shows what the code holds and changes nothing; Confirm replaces the profile and keeps no unfinished ride', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.ride(1);
    await page.saves.setSetting('reduce_motion', 'on');
    const other = createSaves({ door: memoryDoor(), rules });
    await other.open();
    await other.beginRun(newRide().saved());
    await other.settle(settlement(30, (draft) => {
      draft.clears[levels[0]!.code!] = [levels[0]!.levels[0]!.level];
      draft.unlocks.mounts = [firstMount];
    }));
    const code = other.exportCode();

    const before = new Map(store.kept);
    expect(page.saves.previewCode(code)).toEqual({ ok: true, migratedFrom: null, preview: { version: rules.accountVersion, lands: 1, clears: 1, cleared: { [levels[0]!.code!]: 1 }, gold: 30, mounts: [firstMount], weapons: [] } });
    expect(store.kept).toEqual(before);
    expect(await page.saves.confirmImport(code.slice(0, -1))).toEqual({ saved: false, ok: false });
    expect(store.kept).toEqual(before);

    expect(await page.saves.confirmImport(code)).toEqual({ saved: true, ok: true });
    const again = await openAgain(store.door());
    expect(again.opened).toEqual({ status: 'saved', local: 'loaded', run: { kind: 'none' } });
    expect(again.saves.account()).toEqual(other.account());
    // The receipt came with the account and is not paid again; the device's own setting was not touched.
    expect(again.saves.account().gold).toBe(30);
    expect(again.saves.setting('reduce_motion')).toBe('on');
  });

  it('Delete save clears the profile, the ride and the receipts; the next launch is a first launch', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.saves.settle(settlement(3));
    const next = await startPage(store.door());
    await next.ride(1);
    await next.saves.setSetting('reduce_motion', 'on');
    expect((await next.saves.deleteAll()).saved).toBe(true);
    expect(next.saves.account()).toEqual(newAccount(rules));
    const again = await openAgain(store.door());
    expect(again.opened).toEqual({ status: 'saved', local: 'new', run: { kind: 'none' } });
    expect(again.saves.account()).toEqual(newAccount(rules));
    expect([...store.kept.keys()]).toEqual(['device']);
  });

  it('a setting is kept where the plan\'s table places it, and only a value the table allows', async () => {
    const store = lastingStore();
    const saves = createSaves({ door: store.door(), rules });
    await saves.open();
    await saves.setSetting('show_mount_health_bar', false);
    await saves.setSetting('graphics_quality', 'low');
    expect(() => saves.setSetting('graphics_quality', 'ultra')).toThrow();
    expect(() => saves.setSetting('no_such_setting', 1)).toThrow();
    expect(saves.account().settings['show_mount_health_bar']).toBe(false);
    expect('graphics_quality' in saves.account().settings).toBe(false);
    const again = await openAgain(store.door());
    expect(again.saves.setting('show_mount_health_bar')).toBe(false);
    expect(again.saves.setting('graphics_quality')).toBe('low');
  });
});

describe('M12.12: when the page is hidden the game pauses and saves (game-plan/STORES.md l.177)', () => {
  /** A document of the test: it can be hidden, and tells its listeners. */
  function fakePage(): PageLike & { hide(): void; tell(type: string): void; hidden: boolean; listeners: Map<string, Set<() => void>> } {
    const listeners = new Map<string, Set<() => void>>();
    const page = {
      hidden: false,
      listeners,
      addEventListener(type: string, listener: () => void) { (listeners.get(type) ?? listeners.set(type, new Set()).get(type)!).add(listener); },
      removeEventListener(type: string, listener: () => void) { listeners.get(type)?.delete(listener); },
      tell(type: string) { for (const l of listeners.get(type) ?? []) l(); },
      hide() { page.hidden = true; page.tell('visibilitychange'); },
    };
    return page;
  }

  it('a page hidden in a run is paused and saved; ended and opened again, the ride is taken up paused where it was hidden', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.ride(Math.floor(STRETCH / 2));
    const document = fakePage();
    const saving: Promise<unknown>[] = [];
    const stop = watchPageHidden({
      hidden: () => document.hidden,
      document,
      // The app's part: press the rules' `background`, step once, give the rules' saved state.
      pause() {
        const report = page.sim.step([{ type: 'background' }]);
        page.steps += 1;
        const made = report.checkpoints[report.checkpoints.length - 1];
        return { state: page.sim.saved(), why: made === undefined ? 'background' : made.why };
      },
      save(state, why) {
        const answer = page.saves.checkpoint(state, why);
        saving.push(answer);
        return answer;
      },
    });
    // Shown again, nothing is saved; hidden, the ride is paused and its state handed through the doorway.
    document.tell('visibilitychange');
    expect(saving).toHaveLength(0);
    const tickBefore = page.sim.state.clock.tick;
    document.hide();
    expect(saving).toHaveLength(1);
    expect(page.sim.state.run.pause).not.toBeNull();
    await Promise.all(saving);
    const hiddenHash = page.sim.hash();
    // The page ends while hidden: no call at its end is needed, the save is already in the store.
    stop();
    expect([...document.listeners.values()].every((set) => set.size === 0)).toBe(true);

    const again = await openAgain(store.door());
    expect(again.opened.run).toMatchObject({ kind: 'ready', why: 'background' });
    expect(again.sim!.hash()).toBe(hiddenHash);
    expect(again.sim!.state.run.pause).not.toBeNull();
    expect(again.sim!.state.clock.tick).toBeGreaterThanOrEqual(tickBefore);
    // It waits under Pause: steps without an input move no world tick. Resumed, it rides on.
    const held = again.sim!.state.clock.tick;
    again.sim!.step([]);
    expect(again.sim!.state.clock.tick).toBe(held);
    again.sim!.step([{ type: 'resume' }]);
    rideOn(again.sim!, page.steps, STRETCH);
    expect(again.sim!.state.clock.tick).toBeGreaterThan(held);
  }, LONG);

  it('a page put away whole (the window\'s own event) is paused and saved as well, and with no ride nothing is saved', async () => {
    const saves = createSaves({ door: memoryDoor(), rules });
    await saves.open();
    const document = fakePage();
    const window = fakePage();
    let ride: Sim | null = null;
    const saved: string[] = [];
    watchPageHidden({
      hidden: () => document.hidden,
      document,
      window,
      pause: () => (ride === null ? null : (ride.step([{ type: 'background' }]), { state: ride.saved(), why: 'background' })),
      save: (state, why) => { saved.push(why); return saves.checkpoint(state, why); },
    });
    window.tell('pagehide');
    expect(saved).toEqual([]);
    ride = newRide();
    await saves.beginRun(ride.saved());
    window.tell('pagehide');
    expect(saved).toEqual(['background']);
  });
});

describe('M12.17: the run save carries extra_try_used from day one, false when the Ride starts (game-plan/STORES.md l.184)', () => {
  // The save's half of the line. The other half (the one routine that raises the knight, by its source) is
  // the rider's: tests/sim/rider/rise.test.ts. The rules' state names it run.extraTryUsed
  // (src/sim/contract/types.ts); the save writes the state as it stands.
  const NAME = 'extraTryUsed';
  const written = (kept: Map<string, string>, value: boolean): number => [...kept.values()].filter((text) => text.includes(`"${NAME}":${value}`)).length;

  it('M12.17: a Ride just started is saved with the flag there and false, and the page opened again reads it false', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    expect(Object.hasOwn(page.sim.saved().run, NAME)).toBe(true);
    // The record as it lies in the store, before a step is ridden: the key is written, and it is false.
    expect(written(store.kept, false)).toBe(1);
    expect(written(store.kept, true)).toBe(0);
    const again = await openAgain(store.door());
    expect(again.opened.run.kind).toBe('ready');
    if (again.opened.run.kind !== 'ready') return;
    expect(Object.hasOwn(again.opened.run.state.run, NAME)).toBe(true);
    expect(again.opened.run.state.run.extraTryUsed).toBe(false);
    expect(again.sim!.saved().run.extraTryUsed).toBe(false);
  });

  it('M12.17: the flag stays false through a ridden stretch, and a try once used is still used after the page ended and opened again', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.ride(STRETCH);
    expect(page.keptAt).toBeGreaterThan(0);
    // Every record of the ride in the store (the save keeps the one before beside the newest) says false.
    expect(written(store.kept, false)).toBeGreaterThanOrEqual(1);
    expect(written(store.kept, true)).toBe(0);
    const ridden = await openAgain(store.door());
    expect(ridden.opened.run.kind === 'ready' && ridden.opened.run.state.run.extraTryUsed).toBe(false);
    // The try used: the rules' routine sets the flag (the rider's test); here the state it leaves is saved.
    const used = page.sim.saved();
    used.run.extraTryUsed = true;
    expect((await page.saves.checkpoint(used, 'pick')).saved).toBe(true);
    expect(written(store.kept, true)).toBeGreaterThanOrEqual(1);
    const again = await openAgain(store.door());
    expect(again.opened.run.kind).toBe('ready');
    if (again.opened.run.kind !== 'ready') return;
    expect(again.opened.run.state.run.extraTryUsed).toBe(true);
    // Taken up by the rules and saved once more, it is still used.
    expect(again.sim!.saved().run.extraTryUsed).toBe(true);
    expect((await again.saves.checkpoint(again.sim!.saved(), 'pick')).saved).toBe(true);
    const third = await openAgain(store.door());
    expect(third.opened.run.kind === 'ready' && third.opened.run.state.run.extraTryUsed).toBe(true);
    // The next Ride of the profile starts with the flag false again.
    await third.saves.settle(settlement(0));
    const next = await startPage(store.door());
    expect(next.sim.saved().run.extraTryUsed).toBe(false);
    expect(written(store.kept, true)).toBe(0);
    expect(written(store.kept, false)).toBe(1);
  });

  it('M12.17: the state the one routine leaves, by each source, is saved and read again as it was left: the extra try\'s with the flag set, the Revive\'s with it false', async () => {
    const flags: boolean[] = [];
    for (const source of ['revive', 'extraTry'] as const) {
      // The rider's own routine (src/sim/rider/index.ts: rider.rise), on the contract's fixture with the Revive bought.
      const f = makeFixture({ start: { purchases: { extraReroll: false, chestRedraw: false, revive: true } }, modules: { rider } });
      expect(f.state.run.extraTryUsed).toBe(false);
      rider.rise(f.state, f.ctx, source);
      const store = lastingStore();
      const saves = createSaves({ door: store.door(), rules });
      await saves.open();
      expect((await saves.beginRun(f.state)).saved).toBe(true);
      const again = await openAgain(store.door());
      expect(again.opened.run.kind).toBe('ready');
      if (again.opened.run.kind !== 'ready') return;
      expect(again.opened.run.state.run.extraTryUsed).toBe(f.state.run.extraTryUsed);
      expect(hashState(again.opened.run.state)).toBe(hashState(f.state));
      flags.push(again.opened.run.state.run.extraTryUsed);
    }
    expect(flags).toEqual([false, true]);
  });
});

describe('SAVES 3: the doors of Main that are locked until earned (exact-rules I3, l.145)', () => {
  // The doors are the data's: each name that has a lock line in the text of Main. None is typed here.
  const around = lockLine('\n').split('\n');
  const DOORS = Object.keys(strings)
    .filter((key) => key.startsWith(around[0]!) && key.endsWith(around[1]!) && key.length > around[0]!.length + around[1]!.length)
    .map((key) => key.slice(around[0]!.length, key.length - around[1]!.length));

  it('the data names the doors: more than one, each with its lock line, and a name with none is no door', () => {
    expect(DOORS.length).toBeGreaterThan(1);
    // A door's lock line is not the door's own line: the name stands between a head and a tail.
    expect(around).toHaveLength(2);
    expect(around[0]!.length).toBeGreaterThan(0);
    expect(around[1]!.length).toBeGreaterThan(0);
    // Every line of the text that begins as a door's and is no lock line is no door: the doors are fewer.
    expect(DOORS.length).toBeLessThan(Object.keys(strings).filter((key) => key.startsWith(around[0]!)).length);
    for (const door of DOORS) {
      expect(isDoor(door)).toBe(true);
      expect(strings[lockLine(door) as keyof typeof strings].length).toBeGreaterThan(0);
    }
    expect(isDoor('no_door')).toBe(false);
    expect(isDoor('')).toBe(false);
    // A name every object answers to is no door either.
    expect(isDoor('constructor')).toBe(false);
  });

  it('a new account has earned no door', async () => {
    const saves = createSaves({ door: memoryDoor(), rules });
    await saves.open();
    expect(saves.account().doors).toEqual([]);
  });

  it.each(DOORS.map((door) => [door]))('the door %s, once earned, is kept at once: a page opened again finds it open and the others shut (H2)', async (door) => {
    const store = lastingStore();
    const saves = createSaves({ door: store.door(), rules });
    await saves.open();
    expect((await saves.changeAccount((draft) => { draft.doors.push(door); })).saved).toBe(true);
    expect(saves.account().doors).toEqual([door]);
    const again = await openAgain(store.door());
    expect(again.saves.account().doors).toEqual([door]);
    for (const other of DOORS) expect(again.saves.account().doors.includes(other)).toBe(other === door);
  });

  it('a door earned in a ride stays earned when the ride is lost or left: it is the account\'s, not the ride\'s', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.ride(STRETCH);
    await page.saves.changeAccount((draft) => { draft.doors.push(DOORS[0]!); });
    // The page ends with the ride unsettled.
    const again = await openAgain(store.door());
    expect(again.saves.account().doors).toEqual([DOORS[0]!]);
    expect(again.saves.hasRun()).toBe(true);
  });

  it('the doors earned travel in the export code, and Delete shuts them', async () => {
    const saves = createSaves({ door: memoryDoor(), rules });
    await saves.open();
    await saves.changeAccount((draft) => { draft.doors.push(...DOORS); });
    const other = createSaves({ door: memoryDoor(), rules });
    await other.open();
    expect((await other.confirmImport(saves.exportCode())).ok).toBe(true);
    expect(other.account().doors).toEqual(DOORS);
    await other.deleteAll();
    expect(other.account().doors).toEqual([]);
  });

  it('a door the data names no lock line for is refused, and so is a door written twice', async () => {
    const saves = createSaves({ door: memoryDoor(), rules });
    await saves.open();
    expect(() => saves.changeAccount((draft) => { draft.doors.push('no_door'); })).toThrow();
    expect(() => saves.changeAccount((draft) => { draft.doors.push(DOORS[0]!, DOORS[0]!); })).toThrow();
    expect(saves.account().doors).toEqual([]);
  });

  it('a code written before the key was named is still an account, with every door shut', async () => {
    const { doors: _d, ...old } = newAccount(rules);
    const saves = createSaves({ door: memoryDoor(), rules });
    await saves.open();
    const code = exportCode(old as Account, rules);
    expect(saves.previewCode(code).ok).toBe(true);
    expect((await saves.confirmImport(code)).ok).toBe(true);
    expect(saves.account().doors).toEqual([]);
  });
});

describe('the First Ride\'s flags: a lesson told once is the account\'s (exact-rules I2, l.143; SCREENS-run.md l.889, l.907)', () => {
  // "shown once each at the first time its moment is reached" (SCREENS-run.md l.889), "do not repeat once
  // shown" (l.907), "even on a later run" (I2): what was told is kept in the account's `first_ride`, a list of
  // names. The save takes any name; which names are told is the screens' part. The names here are keys of
  // the data's text, any three: none is typed.
  const LESSONS = Object.keys(strings).slice(0, 3);
  const tell = (saves: Saves, name: string) => saves.changeAccount((draft) => { if (!draft.first_ride.includes(name)) draft.first_ride.push(name); });

  it('a lesson told in a ride is told still when the page ended with the ride unsettled, and on the next ride; the order told is kept', async () => {
    expect(new Set(LESSONS).size).toBe(LESSONS.length);
    expect(LESSONS.length).toBeGreaterThan(1);
    const store = lastingStore();
    const page = await startPage(store.door());
    expect(page.saves.account().first_ride).toEqual([]);
    await page.ride(STRETCH);
    expect((await tell(page.saves, LESSONS[1]!)).saved).toBe(true);
    const again = await openAgain(store.door());
    expect(again.saves.account().first_ride).toEqual([LESSONS[1]!]);
    expect(again.saves.hasRun()).toBe(true);
    // Told again it is not written twice; another lesson is added after it.
    await tell(again.saves, LESSONS[1]!);
    await tell(again.saves, LESSONS[0]!);
    const next = await startPage(store.door());
    expect(next.saves.account().first_ride).toEqual([LESSONS[1]!, LESSONS[0]!]);
  });

  it('a name written twice, or no name, is refused and the list stands; Delete save empties it', async () => {
    const saves = createSaves({ door: memoryDoor(), rules });
    await saves.open();
    await tell(saves, LESSONS[0]!);
    expect(() => saves.changeAccount((draft) => { draft.first_ride.push(LESSONS[0]!); })).toThrow();
    expect(() => saves.changeAccount((draft) => { draft.first_ride.push(''); })).toThrow();
    expect(saves.account().first_ride).toEqual([LESSONS[0]!]);
    await saves.deleteAll();
    expect(saves.account().first_ride).toEqual([]);
  });
});

describe('OWED O1360, THE KEPT RIDE, the save\'s half: the page that rides is offered the ride as the store holds it, the same as a page opened again (exact-rules G6 l.103, H2 l.121, H4 l.125, I1 l.141)', () => {
  /** The app's part of Pause: press the rules' `pause`, step once, and hand the rules' saved state with the reason the rules gave. */
  function pauseOf(sim: Sim): { state: State; why: string } {
    const report = sim.step([{ type: 'pause' }]);
    const made = report.checkpoints[report.checkpoints.length - 1];
    if (made === undefined) throw new Error('The rules made no checkpoint at Pause (H2).');
    return { state: sim.saved(), why: made.why };
  }
  /** The ride a save offers, where it offers one that can be taken up. */
  function ready(saves: Saves): Extract<ReturnType<Saves['run']>, { kind: 'ready' }> {
    const offered = saves.run();
    if (offered.kind !== 'ready') throw new Error(`No ride is offered that can be taken up: ${offered.kind}.`);
    return offered;
  }

  it('H2, "Checkpoint at Ride start": the ride just begun is offered at once, at its start, as a page opened again reads it', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    const offered = ready(page.saves);
    expect(offered.runId).toBe(runIdOf(0, SEED));
    expect(hashState(offered.state)).toBe(hashState(newRide(SEED).saved()));
    expect(offered).toEqual((await openAgain(store.door())).opened.run);
  }, LONG);

  it('G6, "Save and leave writes the current paused checkpoint and opens Main without banking or ending anything. Resume then shows on Title and Main": the checkpoint of Pause, once the store took it, is the ride offered in the same page; the wallet and the receipts stand', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.saves.changeAccount((draft) => { draft.gold = 3; });
    await page.ride(Math.floor(STRETCH / 2));
    const paused = pauseOf(page.sim);
    expect((await page.saves.checkpoint(paused.state, paused.why)).saved).toBe(true);
    expect(page.saves.account().gold).toBe(3);
    expect(page.saves.account().receipts).toEqual({});
    expect(page.saves.hasRun()).toBe(true);
    const offered = ready(page.saves);
    expect(offered).toMatchObject({ runId: runIdOf(0, SEED), why: paused.why });
    expect(offered.state.run.pause).not.toBeNull();
    expect(hashState(offered.state)).toBe(page.sim.hash());
    expect(offered).toEqual((await openAgain(store.door())).opened.run);
  }, LONG);

  it('H4, "Resume restores the saved wave clock, health, build, position, facing, XP and gold; no offline simulation": the ride offered in the page that saved and left, taken up by the rules and resumed, rides on to the state of a ride that paused, resumed and never left', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    const before = Math.floor(STRETCH / 2);
    await page.ride(before);
    const paused = pauseOf(page.sim);
    await page.saves.checkpoint(paused.state, paused.why);
    const taken = resumeSim(ready(page.saves).state, buildModules(), { data });
    expect(taken.hash()).toBe(page.sim.hash());
    taken.step([{ type: 'resume' }]);
    rideOn(taken, before + 2, STRETCH);

    const never = newRide(SEED);
    rideOn(never, 0, before);
    never.step([{ type: 'pause' }]);
    never.step([{ type: 'resume' }]);
    rideOn(never, before + 2, STRETCH);
    expect(taken.hash()).toBe(never.hash());
    expect(taken.state.clock.tick).toBeGreaterThan(paused.state.clock.tick);
  }, LONG);

  it('G6 and H4, a ride taken up, ridden on and saved at a later Pause: the ride offered is that later checkpoint, not the one the page was opened with', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.ride(STRETCH + 1);
    const first = await openAgain(store.door());
    const opened = ready(first.saves).state.clock.tick;
    rideOn(first.sim!, page.keptAt, Math.floor(STRETCH / 2));
    const paused = pauseOf(first.sim!);
    expect(paused.state.clock.tick).toBeGreaterThan(opened);
    expect((await first.saves.checkpoint(paused.state, paused.why)).saved).toBe(true);
    const offered = ready(first.saves);
    expect(offered.state.clock.tick).toBe(paused.state.clock.tick);
    expect(hashState(offered.state)).toBe(first.sim!.hash());
    expect(offered).toEqual((await openAgain(store.door())).opened.run);
  }, LONG);

  it('G6, "If that write fails, stay frozen on the Leave screen with the failure banner and a route back to Pause; do not claim the run is saved or discard it": the checkpoint the store did not take is not the ride offered; the last one it took is, and it is still a saved ride', async () => {
    const store = lastingStore();
    const door = faultyDoor(store.door());
    const page = await startPage(door);
    await page.ride(STRETCH + 1);
    expect(page.keptAt).toBeGreaterThan(0);
    const took = ready(page.saves);
    expect(took.state.clock.tick).toBe(page.sim.saved().clock.tick);
    door.failWrites = true;
    const paused = pauseOf(page.sim);
    expect(paused.state.clock.tick).toBeGreaterThan(took.state.clock.tick);
    expect((await page.saves.checkpoint(paused.state, paused.why)).saved).toBe(false);
    expect(page.saves.status()).toBe('cannotSave');
    expect(page.saves.hasRun()).toBe(true);
    expect(page.saves.account().receipts).toEqual({});
    expect(page.saves.run()).toEqual(took);
    expect((await openAgain(store.door())).opened.run).toEqual(took);
  }, LONG);

  it('I1, "Do not show Resume if no usable run exists": a ride is offered from its start until it is settled or discarded and not after; none on a new profile; none of a ride the store never took', async () => {
    const fresh = createSaves({ door: memoryDoor(), rules });
    await fresh.open();
    expect(fresh.run()).toEqual({ kind: 'none' });
    expect(fresh.canResume()).toBe(false);

    const store = lastingStore();
    const page = await startPage(store.door());
    expect(page.saves.run().kind).toBe('ready');
    expect(page.saves.canResume()).toBe(true);
    await page.saves.settle(settlement(1));
    expect(page.saves.run()).toEqual({ kind: 'none' });
    expect(page.saves.canResume()).toBe(false);
    const next = await startPage(store.door());
    expect(next.saves.run().kind).toBe('ready');
    expect(next.saves.canResume()).toBe(true);
    await next.saves.discardRun();
    expect(next.saves.run()).toEqual({ kind: 'none' });
    expect(next.saves.canResume()).toBe(false);

    // A store that takes no write: the ride is ridden in memory (H7) and is no ride to take up.
    const shut = faultyDoor(memoryDoor());
    shut.failWrites = true;
    const blocked = await startPage(shut);
    expect(blocked.saves.status()).toBe('cannotSave');
    expect(blocked.saves.hasRun()).toBe(true);
    expect(blocked.saves.run()).toEqual({ kind: 'none' });
    expect(blocked.saves.canResume()).toBe(false);
  }, LONG);

  it('I1 and H9, a ride this build may not read is a saved ride and no ride to resume', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.ride(2);
    const newer = await openAgain(store.door(), { ...rules, runVersion: rules.runVersion - 1 });
    expect(newer.opened.run.kind).toBe('newer');
    expect(newer.saves.hasRun()).toBe(true);
    expect(newer.saves.run().kind).toBe('newer');
    expect(newer.saves.canResume()).toBe(false);
  }, LONG);

  it('I1, asked at every frame: whether a ride can be resumed costs one reading of the ride\'s record for each record the store took, not one a frame', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.ride(2);
    const frames = 50;
    const reading = vi.spyOn(JSON, 'parse');
    try {
      for (let frame = 0; frame < frames; frame++) expect(page.saves.canResume()).toBe(true);
      expect(reading.mock.calls.length).toBeLessThanOrEqual(1);
      const paused = pauseOf(page.sim);
      await page.saves.checkpoint(paused.state, paused.why);
      reading.mockClear();
      for (let frame = 0; frame < frames; frame++) expect(page.saves.canResume()).toBe(true);
      expect(reading.mock.calls.length).toBe(1);
    } finally {
      reading.mockRestore();
    }
  }, LONG);

  it('O1360, the app\'s half, what is offered is read when it may have moved and not at every frame: `runMark` stands while what `run` answers stands, costs no reading, and has moved wherever the answer has (a ride begun, a checkpoint the store took, a settling, a discard)', async () => {
    /** Each mark of a save with the answer it stood for: one mark, one answer. */
    const marks = new Map<Saves, Map<number, string>>();
    const told = (saves: Saves): string => { const o = saves.run(); return o.kind === 'ready' ? `${o.runId} ${o.why} ${hashState(o.state)}` : o.kind; };
    function note(saves: Saves): number {
      const mark = saves.runMark();
      const answer = told(saves);
      const stood = marks.get(saves) ?? new Map<number, string>();
      marks.set(saves, stood);
      if (stood.has(mark)) expect(stood.get(mark), 'one mark stands for one answer').toBe(answer);
      stood.set(mark, answer);
      expect(saves.runMark(), 'asking what is offered moves no mark').toBe(mark);
      return mark;
    }
    const store = lastingStore();
    const page = await startPage(store.door());
    const begun = note(page.saves);
    const frames = 50;
    const reading = vi.spyOn(JSON, 'parse');
    try {
      for (let frame = 0; frame < frames; frame++) expect(page.saves.runMark()).toBe(begun);
      expect(reading.mock.calls.length, 'the mark reads no record').toBe(0);
    } finally {
      reading.mockRestore();
    }
    await page.ride(2);
    const paused = pauseOf(page.sim);
    await page.saves.checkpoint(paused.state, paused.why);
    const kept = note(page.saves);
    expect(kept).not.toBe(begun);
    await page.saves.settle(settlement(1));
    const settled = note(page.saves);
    expect(settled).not.toBe(kept);
    const next = await startPage(store.door());
    const second = note(next.saves);
    await next.saves.discardRun();
    expect(note(next.saves)).not.toBe(second);
    // A page opened on a store that holds a ride and on one that holds none: each mark its own answer.
    const held = lastingStore();
    const rider = await startPage(held.door());
    const again = await openAgain(held.door());
    expect(told(again.saves)).toBe(told(rider.saves));
    const first = again.saves.runMark();
    expect(again.saves.runMark()).toBe(first);
    await again.saves.discardRun();
    expect(again.saves.runMark()).not.toBe(first);
    expect(again.saves.run()).toEqual({ kind: 'none' });
  }, LONG);

  it('H4, the state offered is its taker\'s own: a ride taken up from the offer and ridden on does not move what the save offers', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    const before = Math.floor(STRETCH / 2);
    await page.ride(before);
    const paused = pauseOf(page.sim);
    await page.saves.checkpoint(paused.state, paused.why);
    const taken = resumeSim(ready(page.saves).state, buildModules(), { data });
    taken.step([{ type: 'resume' }]);
    // Fewer steps than a stretch: the rules make no checkpoint of their own, and none is handed to the save.
    rideOn(taken, before + 2, Math.floor(STRETCH / 4));
    expect(taken.state.clock.tick).toBeGreaterThan(paused.state.clock.tick);
    const offered = ready(page.saves);
    expect(offered.state.clock.tick).toBe(paused.state.clock.tick);
    expect(offered).toEqual((await openAgain(store.door())).opened.run);
  }, LONG);

  it('H4, the same in a page opened again: its ride taken up from what open() gave and ridden on, the ride it offers is still the one the store holds', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.ride(STRETCH + 1);
    const first = await openAgain(store.door());
    const kept = first.sim!.state.clock.tick;
    rideOn(first.sim!, page.keptAt, Math.floor(STRETCH / 4));
    expect(first.sim!.state.clock.tick).toBeGreaterThan(kept);
    const offered = ready(first.saves);
    expect(offered.state.clock.tick).toBe(kept);
    expect(offered).toEqual((await openAgain(store.door())).opened.run);
  }, LONG);

  it('a new ride begun over a saved one: the saved ride\'s last checkpoint is never offered under the new ride, and once the store took the new ride\'s start that start is offered', async () => {
    const store = lastingStore();
    const page = await startPage(store.door());
    await page.ride(2);
    const again = await openAgain(store.door());
    // The ride taken up is saved once more, and the page does not ask for it in between.
    const paused = pauseOf(again.sim!);
    expect((await again.saves.checkpoint(paused.state, paused.why)).saved).toBe(true);
    const sim = newRide(SEED + again.saves.rides());
    const begun = again.saves.beginRun(sim.saved());
    expect(again.saves.run()).toEqual({ kind: 'none' });
    await begun;
    const offered = ready(again.saves);
    expect(offered.runId).toBe(runIdOf(1, SEED + 1));
    expect(hashState(offered.state)).toBe(sim.hash());
  }, LONG);
});
