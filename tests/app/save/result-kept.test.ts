// THE STORE KEEPS THE ENDED RIDE UNTIL THE RESULT IS LEFT (the keeper's row O2973, the save's half; FORM A of
// the scaffold builder, Dec 11, 2026, 12:04 AM MT, and his answers of 12:33 AM MT; floor reader 3 writes it).
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.141 (I1): "If a result was left open with no active ride,
// reopening returns to the saved result or unresolved presentation as in H5."; l.127 (H5): "If closed during
// the fly-in, on the result or in its pending presentation, reopen the committed result or unresolved
// presentation without replaying the payout. ... Closing on an already banked result never offers that run
// under Resume or repeats its gold, reveal or achievement entries."
//
// THE FORM, as its owner bound it: a settlement that hands the rules' state at the end (`Settlement.state`)
// has that state written under the ride's name in the SAME COMMIT PASS as the receipt (the account first, then
// the ended record in the place of the removal), never by a write of its own. A page opened again is given it
// by `result()` alone; it is never a ride (`run()` none, no Resume, `hasRun()` false). `leaveResult()` lets it
// go. It is kept only where, at the page's FIRST reading of the store, the newest whole record reads as a ride
// of this build, its run_id has a receipt in the account, its state's `run.end` is not null and no torn place
// lies beside it; everything else is cleared as before, with no notice of a corrupt ride. A settlement that
// hands no state is as it was.
//
// The state is a real ride of the first level ended by the rules themselves (a death with no revive left);
// the settlement is the app's own (src/app/settle.ts). No number of the game is typed: the gold is the rules'.
import { describe, expect, it, vi } from 'vitest';
import { createSaves } from '../../../src/app/save/index';
import { checkOf, utf8 } from '../../../src/app/save/crc32c';
import type { SaveDoor, Saves, Settlement } from '../../../src/app/save/index';
import { settlementOf } from '../../../src/app/settle';
import { hashState } from '../../../src/sim/index';
import type { Sim, State } from '../../../src/sim/index';
import { SEED, STRETCH, faultyDoor, haltingDoor, lastingStore, newRide, rideOn } from './kit';
import { LONG, browser, openPage, rules, turn, within } from './web';

vi.setConfig({ testTimeout: LONG });

/** The ride's records lie under names that begin so (src/app/save/saves.ts `KEY.run`; tests/app/save/saves.test.ts reads them the same way). */
const RIDE_KEY = 'run';
const rideKeys = (kept: Map<string, string>): string[] => [...kept.keys()].filter((key) => key.startsWith(RIDE_KEY)).sort();
const whole = (kept: Map<string, string>): string[] => [...kept.entries()].map(([k, v]) => `${k}=${v}`).sort();
/** Between a record's check, its count and its body (src/app/save/record.ts `pack`). */
const MARK = '.';
/** A place's text taken apart, and a body packed again as that record, whole (its check made anew, as `pack` makes it). */
function partsOf(text: string): { count: number; body: string } {
  const first = text.indexOf(MARK), second = text.indexOf(MARK, first + 1);
  return { count: Number(text.slice(first + 1, second)), body: text.slice(second + 1) };
}
function packed(count: number, body: string): string {
  const rest = String(count) + MARK + body;
  return checkOf(utf8(rest)) + MARK + rest;
}
/** A purse of the test in the ride, so that its end banks something: a count of the test, no number of the game. */
const PURSE = STRETCH;

/** The ride ended by the rules: the rider struck down with no revive left, stepped until the rules end it (tests/app/helpers.ts `toDefeat` does the same through the core). */
function fall(sim: Sim): State {
  sim.state.gold.collected = PURSE;
  sim.state.rider.reviveLeft = 0;
  sim.state.rider.hp = 0;
  for (let n = 0; sim.state.run.end === null && n < STRETCH; n += 1) sim.step();
  if (sim.state.run.end === null) throw new Error('the ride did not end');
  return sim.state;
}
/** The app's own settlement of an ended ride, the state with it. */
const ended = (state: State): Settlement => ({ ...settlementOf(state, state.run.end!), state });
/** The same settlement as a page of before would hand it: no state. */
const plain = (state: State): Settlement => { const { state: _none, ...rest } = ended(state); void _none; return rest; };

interface Stood { saves: Saves; sim: Sim; hash: string; gold: number; runId: string }
/** A page that rode a little, fell and settled; `how` makes the settlement. */
async function settledOn(door: SaveDoor, how: (state: State) => Settlement = ended): Promise<Stood> {
  const saves = createSaves({ door, rules });
  await saves.open();
  const sim = newRide(SEED + saves.rides());
  await saves.beginRun(sim.saved());
  rideOn(sim, 0, 2);
  await saves.checkpoint(sim.saved(), 'background');
  const state = fall(sim);
  const paid = await saves.settle(how(state));
  return { saves, sim, hash: hashState(state), gold: paid.receipt.gold, runId: paid.receipt.run_id };
}
async function again(door: SaveDoor): Promise<{ saves: Saves; opened: Awaited<ReturnType<Saves['open']>> }> {
  const saves = createSaves({ door, rules });
  return { saves, opened: await saves.open() };
}

describe('O2973, the save\'s half: the ended ride is kept until the result is left (exact-rules l.141, I1; l.127, H5)', () => {
  it('the control: a settlement that hands no state is as before: the receipt, no record of the ride, no result', async () => {
    const store = lastingStore();
    const page = await settledOn(store.door(), plain);
    expect(page.gold, 'the fall banked something').toBeGreaterThan(0);
    expect(page.saves.account().gold).toBe(page.gold);
    expect(rideKeys(store.kept)).toEqual([]);
    const next = await again(store.door());
    expect(next.opened.run).toEqual({ kind: 'none' });
    expect(next.saves.result()).toBeNull();
    expect(next.saves.account().gold).toBe(page.gold);
  });

  it('the page opened again is given the ended state whole by `result()`, read anew at each call', async () => {
    const store = lastingStore();
    const page = await settledOn(store.door());
    const next = await again(store.door());
    const result = next.saves.result();
    expect(result).not.toBeNull();
    expect(result!.runId).toBe(page.runId);
    expect(result!.state.run.end).not.toBeNull();
    expect(hashState(result!.state)).toBe(page.hash);
    expect(next.saves.result()!.state, 'the state handed is the caller\'s own').not.toBe(result!.state);
  });

  it.each(['account', 'result'])('keeps reload waiting for the %s write even when status still says saved', async step => {
    const store = lastingStore(), door = haltingDoor(store.door());
    const saves = createSaves({ door, rules });
    await saves.open();
    const sim = newRide();
    await saves.beginRun(sim.saved());
    expect(saves.hasPendingWrites()).toBe(false);
    const stalled = door.stallAt(key => key.startsWith(RIDE_KEY) === (step === 'result'));
    const settled = saves.settle(ended(fall(sim)));
    await within(stalled);
    try {
      expect(saves.status()).toBe('saved');
      expect(saves.hasRun()).toBe(false);
      expect(saves.result()).not.toBeNull();
      expect(saves.hasPendingWrites()).toBe(true);
    } finally {
      door.go();
    }
    const { receipt } = await within(settled);
    expect(saves.hasPendingWrites()).toBe(false);
    const next = await again(store.door());
    expect(next.saves.result()?.runId).toBe(receipt.run_id);
    expect(next.saves.account().gold).toBe(receipt.gold);
    expect(Object.keys(next.saves.account().receipts)).toEqual([receipt.run_id]);
  });

  it('the ended record is written in the same commit pass as the receipt: the account first, then the one record, and no change more than a settlement of before made', async () => {
    const before = lastingStore(), now = lastingStore();
    const made = async (store: ReturnType<typeof lastingStore>, how: (state: State) => Settlement): Promise<string[]> => {
      const door = haltingDoor(store.door());
      const saves = createSaves({ door, rules });
      await saves.open();
      const sim = newRide(SEED + saves.rides());
      await saves.beginRun(sim.saved());
      rideOn(sim, 0, 2);
      await saves.checkpoint(sim.saved(), 'background');
      const from = door.changes();
      await saves.settle(how(fall(sim)));
      const keys = door.keys().slice(from);
      // Nothing follows the settlement's own pass.
      await saves.retry();
      expect(door.keys().slice(from)).toEqual(keys);
      return keys;
    };
    const was = await made(before, plain);
    const keys = await made(now, ended);
    const account = (list: string[]): string[] => list.filter((key) => !key.startsWith(RIDE_KEY));
    expect(account(keys), 'the account\'s writes are the settlement\'s of before').toEqual(account(was));
    expect(keys.filter((key) => key.startsWith(RIDE_KEY)), 'one write under the ride\'s name').toHaveLength(1);
    expect(keys[keys.length - 1]!.startsWith(RIDE_KEY), 'the account first, the ended record after it').toBe(true);
    expect(keys.length).toBeLessThanOrEqual(was.length);
  });

  it('the ended record is never a ride: no ride is offered, none can be resumed, none is saved, in the page that settled and in the page opened again', async () => {
    const store = lastingStore();
    const page = await settledOn(store.door());
    for (const saves of [page.saves, (await again(store.door())).saves]) {
      expect(saves.run()).toEqual({ kind: 'none' });
      expect(saves.canResume()).toBe(false);
      expect(saves.hasRun()).toBe(false);
      const mark = saves.runMark();
      saves.result();
      expect(saves.runMark(), 'what `run` answers has not moved').toBe(mark);
    }
    const next = await again(store.door());
    expect(next.opened.run).toEqual({ kind: 'none' });
  });

  it('the banking happens once: the gold and the receipts are the same after the settlement, opened again, asked, opened a third time, left, and opened after that', async () => {
    const store = lastingStore();
    const page = await settledOn(store.door());
    const held = (saves: Saves): { gold: number; receipts: string[]; rides: number } => ({ gold: saves.account().gold, receipts: Object.keys(saves.account().receipts), rides: saves.rides() });
    const first = held(page.saves);
    expect(first).toEqual({ gold: page.gold, receipts: [page.runId], rides: 1 });
    const second = await again(store.door());
    expect(held(second.saves)).toEqual(first);
    expect(second.saves.result()).not.toBeNull();
    expect(held(second.saves)).toEqual(first);
    // Closed on the result and opened again: the result still, and nothing paid.
    const third = await again(store.door());
    expect(third.saves.result()).not.toBeNull();
    expect(held(third.saves)).toEqual(first);
    expect((await third.saves.leaveResult()).saved).toBe(true);
    expect(held(third.saves)).toEqual(first);
    const fourth = await again(store.door());
    expect(fourth.saves.result()).toBeNull();
    expect(held(fourth.saves)).toEqual(first);
  });

  describe('what lets it go', () => {
    it('`leaveResult`: no result from that call on, no record of the ride in the store, none in the page opened after', async () => {
      const store = lastingStore();
      await settledOn(store.door());
      const next = await again(store.door());
      const left = next.saves.leaveResult();
      expect(next.saves.result(), 'at the call, before the store answers').toBeNull();
      expect((await left).saved).toBe(true);
      expect(rideKeys(store.kept)).toEqual([]);
      expect((await again(store.door())).saves.result()).toBeNull();
    });

    it('`leaveResult` in the page that settled, before it closed', async () => {
      const store = lastingStore();
      const page = await settledOn(store.door());
      expect(rideKeys(store.kept), 'the ended record stands').not.toEqual([]);
      expect((await page.saves.leaveResult()).saved).toBe(true);
      expect(rideKeys(store.kept)).toEqual([]);
      expect((await again(store.door())).saves.result()).toBeNull();
    });

    it('a `leaveResult` whose write is refused does not hold the player on the result: none in that page, the store as it stood, and the page opened after shows it and pays nothing', async () => {
      const store = lastingStore();
      const page = await settledOn(store.door());
      const door = faultyDoor(store.door());
      const next = await again(door);
      const stood = whole(store.kept);
      door.failWrites = true;
      expect((await next.saves.leaveResult()).saved).toBe(false);
      expect(next.saves.result()).toBeNull();
      expect(whole(store.kept)).toEqual(stood);
      const after = await again(store.door());
      expect(after.saves.result()).not.toBeNull();
      expect(after.saves.account().gold).toBe(page.gold);
    });

    it('a ride begun: no result from then on; the page opened after is offered the new ride and no result', async () => {
      const store = lastingStore();
      await settledOn(store.door());
      const next = await again(store.door());
      const sim = newRide(SEED + next.saves.rides());
      const begun = await next.saves.beginRun(sim.saved());
      expect(next.saves.result()).toBeNull();
      const after = await again(store.door());
      expect(after.opened.run).toMatchObject({ kind: 'ready', runId: begun.runId });
      expect(after.saves.result()).toBeNull();
    });

    it.each(['deleteAll', 'reset', 'confirmImport'] as const)('%s: no result, no record of the ride, none in the page opened after', async (how) => {
      const store = lastingStore();
      await settledOn(store.door());
      const next = await again(store.door());
      expect(next.saves.result()).not.toBeNull();
      const done = how === 'confirmImport' ? await next.saves.confirmImport(next.saves.exportCode()) : await next.saves[how]();
      expect(done.saved).toBe(true);
      expect(next.saves.result()).toBeNull();
      expect(rideKeys(store.kept)).toEqual([]);
      expect((await again(store.door())).saves.result()).toBeNull();
    });

    it('a take over: the page that takes the profile is given no result and the record goes; the page that settled shows its own from memory and its leaving writes nothing', async () => {
      const store = lastingStore();
      const web = browser();
      const a = await openPage(store.door(), web.tab());
      await a.begin();
      await a.ride(2);
      const state = fall(a.sim!);
      expect((await a.saves.settle(ended(state))).paid).toBe(true);
      expect(rideKeys(store.kept)).not.toEqual([]);
      const b = await openPage(store.door(), web.tab());
      expect(b.saves.status()).toBe('elsewhere');
      const taken = await within(b.saves.takeOver());
      await turn();
      expect(taken).toMatchObject({ status: 'saved', run: { kind: 'none' } });
      expect(b.saves.result()).toBeNull();
      await b.saves.retry();
      expect(rideKeys(store.kept)).toEqual([]);
      const stood = whole(store.kept);
      expect((await a.saves.leaveResult()).saved).toBe(false);
      expect(whole(store.kept)).toEqual(stood);
    });
  });

  describe('a page that reads only or cannot save', () => {
    it('a page that reads only is given no result and clears nothing: the store is as it stood', async () => {
      const store = lastingStore();
      const web = browser();
      const a = await openPage(store.door(), web.tab());
      await a.begin();
      await a.ride(2);
      await a.saves.settle(ended(fall(a.sim!)));
      const stood = whole(store.kept);
      const b = await openPage(store.door(), web.tab());
      expect(b.saves.status()).toBe('elsewhere');
      expect(b.saves.result()).toBeNull();
      expect(b.saves.run()).toEqual({ kind: 'none' });
      expect((await b.saves.leaveResult()).saved).toBe(false);
      expect(whole(store.kept)).toEqual(stood);
    });

    it('a page that cannot save is given no result and writes none: the store is as it stood', async () => {
      const store = lastingStore();
      await settledOn(store.door());
      const stood = whole(store.kept);
      const door = faultyDoor(store.door());
      door.failWrites = true;
      const next = await again(door);
      expect(next.saves.status()).toBe('cannotSave');
      expect(next.saves.result()).toBeNull();
      expect(next.opened.run).toEqual({ kind: 'none' });
      expect(whole(store.kept)).toEqual(stood);
    });
  });

  describe('a write that fails', () => {
    it('the whole settlement refused: the page holds the receipt as before, the store holds what it held, and a Retry save brings the receipt and the ended record together', async () => {
      const store = lastingStore();
      const door = faultyDoor(store.door());
      const saves = createSaves({ door, rules });
      await saves.open();
      const sim = newRide(SEED + saves.rides());
      await saves.beginRun(sim.saved());
      rideOn(sim, 0, 2);
      await saves.checkpoint(sim.saved(), 'background');
      const stood = whole(store.kept);
      const state = fall(sim);
      door.failWrites = true;
      const paid = await saves.settle(ended(state));
      expect(paid).toMatchObject({ saved: false, paid: true });
      expect(saves.status()).toBe('cannotSave');
      expect(saves.account().gold).toBe(paid.receipt.gold);
      expect(whole(store.kept)).toEqual(stood);
      // The page opened on that store is offered the ride as it was last saved, and no result.
      const meanwhile = await again(store.door());
      expect(meanwhile.opened.run.kind).toBe('ready');
      expect(meanwhile.saves.result()).toBeNull();
      store.kept.clear();
      for (const line of stood) store.kept.set(line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1));
      door.failWrites = false;
      expect((await saves.retry()).saved).toBe(true);
      const next = await again(store.door());
      expect(next.saves.account().gold).toBe(paid.receipt.gold);
      expect(hashState(next.saves.result()!.state)).toBe(hashState(state));
    });

    it('the ended record\'s own write refused after the receipt was kept: never unpaid, never paid again; the banner is the one of a checkpoint that failed; the page opened on it has the receipt and no result', async () => {
      const store = lastingStore();
      let refuse = false;
      const inner = store.door();
      const door: SaveDoor = { ...inner, write: (key, text) => (refuse && key.startsWith(RIDE_KEY) ? Promise.reject(new Error('the store is full')) : inner.write(key, text)) };
      const saves = createSaves({ door, rules });
      await saves.open();
      const sim = newRide(SEED + saves.rides());
      await saves.beginRun(sim.saved());
      rideOn(sim, 0, 2);
      refuse = true;
      // What a failed checkpoint tells today.
      expect((await saves.checkpoint(sim.saved(), 'background')).saved).toBe(false);
      const told = saves.status();
      const state = fall(sim);
      const paid = await saves.settle(ended(state));
      expect(paid).toMatchObject({ saved: false, paid: true });
      expect(saves.status(), 'no new word').toBe(told);
      const next = await again(store.door());
      expect(next.saves.account().gold).toBe(paid.receipt.gold);
      expect(Object.keys(next.saves.account().receipts)).toEqual([paid.receipt.run_id]);
      expect(next.opened.run).toEqual({ kind: 'none' });
      expect(next.saves.result(), 'the record in the store is the ride before its end').toBeNull();
      // The same end told again pays nothing.
      const twice = await saves.settle(ended(state));
      expect(twice.paid).toBe(false);
      expect(saves.account().gold).toBe(paid.receipt.gold);
    });

    it('the page gone between the receipt and the ended record: the receipt stands, the ride before its end is cleared as before, no result, nothing paid twice', async () => {
      const store = lastingStore();
      const door = haltingDoor(store.door());
      const saves = createSaves({ door, rules });
      await saves.open();
      const sim = newRide(SEED + saves.rides());
      await saves.beginRun(sim.saved());
      rideOn(sim, 0, 2);
      await saves.checkpoint(sim.saved(), 'background');
      const state = fall(sim);
      const gone = door.cutAfter(1);
      void saves.settle(ended(state));
      await gone;
      const next = await again(store.door());
      expect(Object.keys(next.saves.account().receipts)).toHaveLength(1);
      expect(next.saves.account().gold).toBe(state.run.end!.bankedGold);
      expect(next.opened.run).toEqual({ kind: 'none' });
      expect(next.saves.result()).toBeNull();
      expect(rideKeys(store.kept)).toEqual([]);
    });
  });

  describe('what is kept as the result, one rule a test: everything else is cleared as before and raises no notice of a corrupt ride', () => {
    /** A store closed on a result; `spoil` changes it before the page is opened again. */
    async function spoiled(spoil: (kept: Map<string, string>, page: Stood) => void): Promise<{ store: ReturnType<typeof lastingStore>; next: Awaited<ReturnType<typeof again>>; page: Stood }> {
      const store = lastingStore();
      const page = await settledOn(store.door());
      spoil(store.kept, page);
      return { store, next: await again(store.door()), page };
    }
    /** The place that holds the newest record of the ride: the ended one. */
    const newest = (kept: Map<string, string>): string => rideKeys(kept).map((key) => ({ key, count: partsOf(kept.get(key)!).count })).sort((x, y) => y.count - x.count)[0]!.key;
    function gone({ store, next, page }: Awaited<ReturnType<typeof spoiled>>): void {
      expect(next.saves.result()).toBeNull();
      expect(next.opened.run, 'no ride, and no notice of one that cannot be read').toEqual({ kind: 'none' });
      expect(next.saves.hasRun()).toBe(false);
      expect(rideKeys(store.kept), 'cleared as before').toEqual([]);
      expect(next.saves.account().gold).toBe(page.gold);
    }
    it('the control: unspoiled, the result is given and the record stays', async () => {
      const { store, next, page } = await spoiled(() => undefined);
      expect(hashState(next.saves.result()!.state)).toBe(page.hash);
      expect(rideKeys(store.kept)).not.toEqual([]);
      expect(next.opened.run).toEqual({ kind: 'none' });
    });

    it('the record must read whole: one cut short is cleared', async () => {
      gone(await spoiled((kept) => { const key = newest(kept); const text = kept.get(key)!; kept.set(key, text.slice(0, Math.floor(text.length / 2))); }));
    });

    it('its run_id must have a receipt in the account: the record of a ride the account never paid is cleared', async () => {
      const paidElsewhere = lastingStore();
      const other = await settledOn(paidElsewhere.door());
      // The ended record of that ride, laid into a profile that holds no receipt of it.
      const store = lastingStore();
      const fresh = await again(store.door());
      await fresh.saves.changeAccount((draft) => { draft.gold += 1; });
      for (const key of rideKeys(paidElsewhere.kept)) store.kept.set(key, paidElsewhere.kept.get(key)!);
      const next = await again(store.door());
      expect(Object.keys(next.saves.account().receipts)).not.toContain(other.runId);
      expect(next.saves.result()).toBeNull();
      expect(next.opened.run).toEqual({ kind: 'none' });
      expect(rideKeys(store.kept)).toEqual([]);
      expect(next.saves.account().gold).toBe(1);
    });

    it('its state must be an ended one: the record of the ride before its end, the receipt beside it, is cleared', async () => {
      // The ride's last checkpoint laid back over the ended record, as a page gone between the two writes leaves it.
      const store = lastingStore();
      const saves = createSaves({ door: store.door(), rules });
      await saves.open();
      const sim = newRide(SEED + saves.rides());
      await saves.beginRun(sim.saved());
      rideOn(sim, 0, 2);
      await saves.checkpoint(sim.saved(), 'background');
      const before = rideKeys(store.kept).map((key) => [key, store.kept.get(key)!] as const);
      const paid = await saves.settle(ended(fall(sim)));
      for (const key of rideKeys(store.kept)) store.kept.delete(key);
      for (const [key, text] of before) store.kept.set(key, text);
      const next = await again(store.door());
      expect(next.saves.result()).toBeNull();
      expect(next.opened.run).toEqual({ kind: 'none' });
      expect(rideKeys(store.kept)).toEqual([]);
      expect(next.saves.account().gold).toBe(paid.receipt.gold);
    });

    it('no torn place may lie beside it: an ended record whole, with a text that does not read under the ride\'s other place, is cleared', async () => {
      const outcome = await spoiled((kept) => {
        const key = newest(kept);
        const others = rideKeys(kept).filter((other) => other !== key);
        // The ride's other place holds the checkpoint before the end: cut short.
        expect(others).not.toEqual([]);
        for (const other of others) { const text = kept.get(other)!; kept.set(other, text.slice(0, Math.floor(text.length / 2))); }
      });
      gone(outcome);
    });

    type Body = { [key: string]: unknown };
    it.each([
      ['of a version before this build\'s', (body: Body): Body => ({ ...body, run_schema_version: rules.runVersion - 1 })],
      ['of a version after this build\'s', (body: Body): Body => ({ ...body, run_schema_version: rules.runVersion + 1 })],
      ['with no state', (body: Body): Body => ({ run_schema_version: body['run_schema_version'], run_id: body['run_id'], data: body['data'], why: body['why'] })],
    ] as const)('a whole record %s is cleared', async (_name, turnTo) => {
      gone(await spoiled((kept) => {
        const key = newest(kept);
        const { count, body } = partsOf(kept.get(key)!);
        kept.set(key, packed(count, JSON.stringify(turnTo(JSON.parse(body) as Body))));
        for (const other of rideKeys(kept)) if (other !== key) kept.delete(other);
      }));
    });

    it('kept on the page\'s first reading of the store alone: a store opened a second time by the same page clears it', async () => {
      const store = lastingStore();
      await settledOn(store.door());
      const saves = createSaves({ door: store.door(), rules });
      await saves.open();
      expect(saves.result()).not.toBeNull();
      await saves.open();
      expect(saves.result()).toBeNull();
      await saves.retry();
      expect(rideKeys(store.kept)).toEqual([]);
    });
  });

  it('the export and the import carry no ended ride: the code is the code of a profile that kept none, and a profile made of it holds no result', async () => {
    const kept = lastingStore(), none = lastingStore();
    const withResult = await settledOn(kept.door());
    const without = await settledOn(none.door(), plain);
    expect(withResult.saves.exportCode()).toBe(without.saves.exportCode());
    const next = await again(kept.door());
    expect(next.saves.result()).not.toBeNull();
    expect(next.saves.exportCode()).toBe(without.saves.exportCode());
    const elsewhere = lastingStore();
    const fresh = await again(elsewhere.door());
    expect((await fresh.saves.confirmImport(next.saves.exportCode())).ok).toBe(true);
    expect(fresh.saves.result()).toBeNull();
    expect(rideKeys(elsewhere.kept)).toEqual([]);
    expect((await again(elsewhere.door())).saves.result()).toBeNull();
  });
});
