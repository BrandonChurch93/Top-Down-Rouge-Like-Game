// kit/addenda/015-the-save-at-the-hiding.md, rule 9: "Tests owed, each with a red control, on a store in
// which every page has its own copy that is brought up to date only when the test says so." The seven are
// here by their letters, (a) to (g), with what stands beside them: the rule's own sentences on the hiding
// (rule 1), on the names (rules 2 to 5) and on what is left open (rule 10, and the token's own write).
// The store is ./kit's `ownCopies`; the browser is ./web's stand-in; tests/app/save/page-check.mjs drives
// the same on real tabs. The red controls are named in work/reports/scaffold_builder.md (SAVES 11).
import { describe, expect, it } from 'vitest';
import { createSaves } from '../../../src/app/save/index';
import type { SaveDoor, Saves, Settlement } from '../../../src/app/save/index';
import { catalogue, levels } from '../../../src/data/index';
import { buildModules, hashState, resumeSim } from '../../../src/sim/index';
import type { Sim, State } from '../../../src/sim/index';
import { SEED, STRETCH, data, haltingDoor, newRide, ownCopies } from './kit';
import type { OwnCopy } from './kit';
import { LONG, REPLY_S, browser, openPage, rules, turn, unanswered, until, within } from './web';
import type { Page, Web } from './web';

const firstLevel = `${levels[0]!.code!}.${levels[0]!.levels[0]!.level}`;
const firstMount = catalogue['Stable']!.order[0]!;
const settlement = (gold: number): Settlement => ({ level: firstLevel, route: 'cleared', gold, mountUsedId: firstMount, end: { route: 'cleared', bankedGold: gold } });
const whole = (kept: Map<string, string>): string[] => [...kept.entries()].map(([k, v]) => `${k}=${v}`).sort();
/** The keys of a store that hold a ride under a holder's token. */
const namesOf = (kept: Map<string, string>, token: string): string[] => [...kept.keys()].filter((key) => key.startsWith(`run.${token}.`)).sort();
const RIDE = 'run.';
/** The keys of an account under a holder's token begin so; the plain name's are `PLAIN` and a place. */
const ACCOUNT = 'account.';
/** The name of the store's check before a launch reads (src/app/save/saves.ts, `KEY.probe`). */
const PROBE_KEY = 'probe';
const PLAIN = ['account.a', 'account.b'];
/** The keys of a store that hold an account under a holder's token. */
const accountsOf = (kept: Map<string, string>, token: string): string[] => [...kept.keys()].filter((key) => key.startsWith(`${ACCOUNT}${token}.`)).sort();
const CLAIM_KEY = 'claim';

type Store = ReturnType<typeof ownCopies>;
type Halting = ReturnType<typeof haltingDoor>;

interface Taken {
  store: Store;
  web: Web;
  /** The old tab: it holds the claim, runs no task and hears nothing; its copy is the store as it stood before the taking. */
  a: Page;
  aCopy: OwnCopy;
  aDoor: Halting;
  aToken: string;
  /** The last state the old tab saved before it fell silent. */
  aSaved: State;
  /** The new tab: it took the claim after `take_over_reply_s` and rides the ride it was offered. */
  b: Page;
  bCopy: OwnCopy;
  bToken: string;
}

/** The old tab rides and saves, and then runs no task (`silent` false: it runs on). `before`: what it does last, in the task it falls silent in. */
async function oldTab(before?: (a: Page) => void, silent = true): Promise<Pick<Taken, 'store' | 'web' | 'a' | 'aCopy' | 'aDoor' | 'aToken' | 'aSaved'>> {
  const store = ownCopies();
  const web = browser();
  const aCopy = store.page();
  const aDoor = haltingDoor(aCopy.door);
  const a = await openPage(aDoor, web.tab());
  expect(a.saves.status()).toBe('saved');
  await a.saves.changeAccount((draft) => { draft.gold = 2; });
  await a.begin();
  await a.ride(STRETCH + Math.floor(STRETCH / 2));
  expect((await a.saves.checkpoint(a.sim!.saved(), 'pick')).saved).toBe(true);
  const aSaved = a.sim!.saved();
  before?.(a);
  if (silent) a.tab.freeze();
  return { store, web, a, aCopy, aDoor, aToken: aCopy.sees(CLAIM_KEY)!, aSaved };
}

/** A new tab on the same store: it reads only, asks for the profile, is not answered, and takes the claim when the time to reply is up. */
async function takeFrom(store: Store, web: Web, door = (copy: OwnCopy) => copy.door): Promise<{ page: Page; copy: OwnCopy; opened: Awaited<ReturnType<Page['saves']['takeOver']>> }> {
  const copy = store.page();
  const page = await openPage(door(copy), web.tab());
  expect(page.saves.status()).toBe('elsewhere');
  return { page, copy, opened: await unanswered(web, page.saves.takeOver()) };
}

/** The page rides the ride it was offered: the rules take it up, and it steps on. */
function rideOffered(page: Page, state: State, steps: number): void {
  page.sim = resumeSim(state, buildModules(), { data });
  page.sim.step([{ type: 'resume' }]);
  page.steps = steps;
}

/** The old tab never replies; the new tab takes the claim after `take_over_reply_s` and rides the offered ride on. */
async function taken(before?: (a: Page) => void): Promise<Taken> {
  const old = await oldTab(before);
  const { page: b, copy: bCopy, opened } = await takeFrom(old.store, old.web);
  expect(opened).toMatchObject({ status: 'saved', run: { kind: 'ready' } });
  if (opened.run.kind !== 'ready') throw new Error('The Take over was offered no ride.');
  expect(hashState(opened.run.state)).toBe(hashState(old.aSaved));
  expect(old.web.taken()).toBe(1);
  rideOffered(b, opened.run.state, old.a.steps);
  await b.ride(3);
  expect(b.sim!.state.clock.tick).toBeGreaterThan(old.aSaved.clock.tick);
  const bToken = bCopy.sees(CLAIM_KEY)!;
  expect(bToken).not.toBe(old.aToken);
  return { ...old, b, bCopy, bToken };
}

/** The page writes its ride once: a checkpoint of the rules, kept as any other (under the guard). The state then saved, by its hash. */
async function saveOnce(page: Page, aside: State): Promise<string> {
  page.sim!.step([{ type: 'background' }]);
  page.steps += 1;
  expect((await page.saves.checkpoint(page.sim!.saved(), 'pick')).saved).toBe(true);
  const saved = hashState(page.sim!.saved());
  expect(saved).not.toBe(hashState(aside));
  return saved;
}

/** The old tab's own going out of sight, as the app makes it: the ride is paused by `background` and its state handed to the save. */
function hide(page: Page): Promise<{ saved: boolean }> {
  page.sim!.step([{ type: 'background' }]);
  page.steps += 1;
  return page.saves.leave(page.sim!.saved(), 'background');
}

/** A launch: a new page on a new tab, whose copy is the store as it stands. What it is offered. */
async function launch(store: Store, web: Web): Promise<{ page: Page; copy: OwnCopy; seen: Awaited<ReturnType<Page['saves']['open']>> }> {
  const copy = store.page();
  const page = await openPage(copy.door, web.tab());
  return { page, copy, seen: await page.saves.open() };
}

function offered(seen: Awaited<ReturnType<Page['saves']['open']>>): string {
  if (seen.run.kind !== 'ready') throw new Error(`The launch was offered no ride: ${JSON.stringify(seen.run).slice(0, 200)}`);
  return hashState(seen.run.state);
}

/**
 * The middle page of (g): it takes the claim from the old tab and falls silent inside its own taking, after
 * the write of the copy (of the ride; `at`: of another thing whose keys begin so). A newer page then takes the claim from it, rides on and saves.
 */
async function cutInTaking(at: string = RIDE): Promise<{ old: Awaited<ReturnType<typeof oldTab>>; b: Page; bCopy: OwnCopy; bDoor: Halting; bTaking: Promise<unknown>; stalled: Promise<void> }> {
  const old = await oldTab();
  const bCopy = old.store.page();
  const bDoor = haltingDoor(bCopy.door);
  const b = await openPage(bDoor, old.web.tab());
  expect(b.saves.status()).toBe('elsewhere');
  const stalled = bDoor.stallAt((key) => key.startsWith(at));
  const bTaking = b.saves.takeOver();
  await unanswered(old.web, stalled);
  // The copy is written under the middle page's own name; the store still names the old tab.
  expect(old.store.kept.get(CLAIM_KEY)).toBe(old.aToken);
  return { old, b, bCopy, bDoor, bTaking, stalled };
}
async function newerPage(old: Awaited<ReturnType<typeof oldTab>>): Promise<{ c: Page; cCopy: OwnCopy; cToken: string; cSaved: string }> {
  const { page: c, copy: cCopy, opened } = await takeFrom(old.store, old.web);
  expect(opened).toMatchObject({ status: 'saved', run: { kind: 'ready' } });
  if (opened.run.kind !== 'ready') throw new Error('The newer page was offered no ride.');
  expect(hashState(opened.run.state)).toBe(hashState(old.aSaved));
  rideOffered(c, opened.run.state, old.a.steps);
  await c.ride(3);
  return { c, cCopy, cToken: cCopy.sees(CLAIM_KEY)!, cSaved: await saveOnce(c, old.aSaved) };
}


describe('addendum 015, rule 9: the save at the hiding and the old tab, on a store in which every page has its own copy', () => {
  it('(a) the old tab holds the claim and never replies; the new tab takes it after take_over_reply_s and writes its ride once; the old tab\'s first task after the taking is its hiding; the new tab\'s page ends: a launch is offered the new tab\'s ride', async () => {
    const t = await taken();
    const bSaved = await saveOnce(t.b, t.aSaved);
    // The taking removed the old tab's name (rule 5); the old tab's copy still holds it, and its own token.
    expect(namesOf(t.store.kept, t.aToken)).toEqual([]);
    expect(t.aCopy.sees(CLAIM_KEY)).toBe(t.aToken);
    const before = whole(t.store.kept);
    const wrote = t.aDoor.changes();
    // Rule 6: at its hiding the old tab writes: the ride alone, to its own name, which no page reads.
    expect((await within(hide(t.a))).saved).toBe(true);
    expect(t.aDoor.changes()).toBe(wrote + 1);
    expect(t.aDoor.keys().slice(wrote).every((key) => key.startsWith(RIDE + t.aToken + '.'))).toBe(true);
    expect(whole(t.store.kept).filter((line) => !line.startsWith(RIDE + t.aToken + '.'))).toEqual(before);
    expect(namesOf(t.store.kept, t.aToken).length).toBe(1);
    expect(hashState(t.a.sim!.saved())).not.toBe(bSaved);
    t.b.tab.end();
    const next = await launch(t.store, t.web);
    expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'pick' } });
    expect(offered(next.seen)).toBe(bSaved);
    // Rule 5: "no name of a page that lost the claim outlives the next taking": the old tab's and the new tab's are gone.
    expect(namesOf(t.store.kept, t.aToken)).toEqual([]);
    expect(namesOf(t.store.kept, t.bToken)).toEqual([]);
    expect([...t.store.kept.keys()].filter((key) => key.startsWith(RIDE)).length).toBe(1);
  }, LONG);

  it('(b) the same after the new tab ended that ride and began another: the launch offers the new ride and nothing is dropped', async () => {
    const t = await taken();
    expect((await t.b.saves.settle(settlement(5))).paid).toBe(true);
    await t.b.begin();
    const begun = hashState(t.b.sim!.saved());
    const rides = t.b.saves.rides();
    expect((await within(hide(t.a))).saved).toBe(true);
    expect(namesOf(t.store.kept, t.aToken).length).toBe(1);
    t.b.tab.end();
    const next = await launch(t.store, t.web);
    expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'rideStart' } });
    expect(offered(next.seen)).toBe(begun);
    expect(next.page.saves.hasRun()).toBe(true);
    expect(next.page.saves.rides()).toBe(rides);
    expect(next.page.saves.account().gold).toBe(7);
    expect(Object.keys(next.page.saves.account().receipts).length).toBe(1);
  }, LONG);

  it('(c) the same with the old tab\'s hiding told twice, by the document and by the window: told with the same state it writes once; told with a state that moved it writes twice, to its own name; the launch is offered the new tab\'s ride', async () => {
    for (const moved of [false, true]) {
      const t = await taken();
      const bSaved = await saveOnce(t.b, t.aSaved);
      const wrote = t.aDoor.changes();
      const first = hide(t.a);
      const second = moved ? hide(t.a) : t.a.saves.leave(t.a.sim!.saved(), 'background');
      expect((await within(first)).saved).toBe(true);
      expect((await within(second)).saved).toBe(true);
      expect(t.aDoor.changes()).toBe(wrote + (moved ? 2 : 1));
      expect(t.aDoor.keys().slice(wrote).every((key) => key.startsWith(RIDE + t.aToken + '.'))).toBe(true);
      // Told once more in a later task: nothing more is written.
      expect((await within(t.a.saves.leave(t.a.sim!.saved(), 'background'))).saved).toBe(true);
      expect(t.aDoor.changes()).toBe(wrote + (moved ? 2 : 1));
      t.b.tab.end();
      const next = await launch(t.store, t.web);
      expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'pick' } });
      expect(offered(next.seen)).toBe(bSaved);
    }
  }, LONG);

  it('(d) the new tab is hidden and has saved, with no answer of the browser; the old tab\'s hiding comes after it; the new tab\'s page ends: a launch is offered what the new tab saved at its hiding', async () => {
    const t = await taken();
    // From here on the browser answers the new tab nothing: its hiding's write waits for no answer (rule 1).
    t.b.tab.freeze();
    const before = whole(t.store.kept);
    const left = hide(t.b);
    // "The write is begun in that task": the store has it before a turn of the machine's timer.
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    expect(whole(t.store.kept)).not.toEqual(before);
    expect((await within(left)).saved).toBe(true);
    const bSaved = hashState(t.b.sim!.saved());
    expect((await within(hide(t.a))).saved).toBe(true);
    expect(hashState(t.a.sim!.saved())).not.toBe(bSaved);
    t.b.tab.end();
    const next = await launch(t.store, t.web);
    expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'background' } });
    expect(offered(next.seen)).toBe(bSaved);
  }, LONG);

  it('(e) a taking cut after each of its writes in turn (the copy of the last save, the token, each removal of an older name): the next page finds the last successful save', async () => {
    const cuts: string[] = [];
    for (let n = 1; ; n++) {
      const old = await oldTab();
      old.a.tab.end();
      const copy = old.store.page();
      const door = haltingDoor(copy.door);
      const cut = door.cutAfter(n);
      const tab = old.web.tab();
      const opening = openPage(door, tab);
      const how = await within(Promise.race([cut.then(() => 'cut' as const), opening.then(() => 'whole' as const)]));
      if (how === 'whole') {
        // The launch that was not cut made fewer writes than that: every write of a taking was cut after, in turn.
        expect(door.changes()).toBe(n - 1);
        break;
      }
      cuts.push(door.keys()[n - 1]!);
      tab.end();
      const next = await launch(old.store, old.web);
      expect(next.seen, `cut after the write of ${cuts[n - 1]!}`).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'pick' } });
      expect(offered(next.seen), `cut after the write of ${cuts[n - 1]!}`).toBe(hashState(old.aSaved));
      expect(next.page.saves.account().gold).toBe(2);
    }
    // The cuts fell after the copy under the new name, after the token, and after a removal of the old name.
    expect(cuts.filter((key) => key.startsWith(RIDE)).length).toBeGreaterThanOrEqual(3);
    expect(cuts).toContain(CLAIM_KEY);
    expect(cuts.indexOf(cuts.find((key) => key.startsWith(RIDE))!)).toBeLessThan(cuts.indexOf(CLAIM_KEY));
    // Addendum 021, rule 2: the account's copy under the new name is the first write of a taking, and the old
    // tab's account goes with the removals.
    const first = cuts.findIndex((key) => key.startsWith(ACCOUNT) || key.startsWith(RIDE) || key === CLAIM_KEY);
    expect(cuts[first]!.startsWith(ACCOUNT)).toBe(true);
    expect(cuts.indexOf(cuts.find((key) => key.startsWith(RIDE))!)).toBeGreaterThan(first);
    expect(cuts.filter((key) => key.startsWith(ACCOUNT)).length).toBeGreaterThanOrEqual(2);
    expect(cuts.lastIndexOf(cuts.filter((key) => key.startsWith(ACCOUNT)).pop()!)).toBeGreaterThan(cuts.indexOf(CLAIM_KEY));
  }, LONG);

  it('(f) a write that the browser answered before the taking and that lands after it: the old tab\'s checkpoint goes to its own name, and a launch is offered the new tab\'s ride', async () => {
    let click: Promise<{ saved: boolean }> | null = null;
    // The old tab's last task: a checkpoint. The browser answers that the claim is the page's; the page runs no task to hear it.
    const t = await taken((a) => {
      a.sim!.step([{ type: 'background' }]);
      click = a.saves.checkpoint(a.sim!.saved(), 'background');
    });
    const bSaved = await saveOnce(t.b, t.aSaved);
    const before = whole(t.store.kept);
    const wrote = t.aDoor.changes();
    // The old tab runs again: the answer given before the taking reaches it, and its write follows.
    await t.a.tab.wake();
    expect((await within(click!)).saved).toBe(true);
    expect(t.aDoor.changes()).toBe(wrote + 1);
    expect(t.aDoor.keys()[wrote]!.startsWith(RIDE + t.aToken + '.')).toBe(true);
    expect(whole(t.store.kept).filter((line) => !line.startsWith(RIDE + t.aToken + '.'))).toEqual(before);
    t.b.tab.end();
    const next = await launch(t.store, t.web);
    expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'pick' } });
    expect(offered(next.seen)).toBe(bSaved);
  }, LONG);

  it('(g) a page that lost the claim in the middle of its own taking wakes and ends that taking: a launch is offered the newer page\'s ride. HELD BY THE GUARD at the token\'s write (the browser is asked again before it); the page\'s own copy still names the holder it began with', async () => {
    const { old, b, bCopy, bDoor, bTaking } = await cutInTaking();
    b.tab.freeze();
    const { c, cToken, cSaved } = await newerPage(old);
    expect(old.store.kept.get(CLAIM_KEY)).toBe(cToken);
    const before = whole(old.store.kept);
    // The middle page wakes inside its taking: its copy was not brought up to date, and still names the old tab.
    expect(bCopy.sees(CLAIM_KEY)).toBe(old.aToken);
    bDoor.go();
    await turn();
    await b.tab.wake();
    await within(bTaking);
    await turn();
    expect(b.saves.status()).toBe('elsewhere');
    expect(whole(old.store.kept)).toEqual(before);
    expect(old.store.kept.get(CLAIM_KEY)).toBe(cToken);
    c.tab.end();
    const next = await launch(old.store, old.web);
    expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'pick' } });
    expect(offered(next.seen)).toBe(cSaved);
  }, LONG);

  it('NOT STOPPED, the residual of (g) (told to the lead for the manager, Dec 3, 2026): the browser answered the middle page before the newer page took the claim, and the page fell silent between that answer and its token\'s one write: it wakes, writes its token over the newer holder\'s, and a launch is offered the save from before the newer page\'s taking', async () => {
    const { old, b, bDoor, bTaking } = await cutInTaking();
    // The page asks the browser who holds the claim, and runs no task from here: the answer, given now, waits for it.
    bDoor.go();
    b.tab.freeze();
    await turn();
    await turn();
    const { c, cToken, cSaved } = await newerPage(old);
    expect(old.store.kept.get(CLAIM_KEY)).toBe(cToken);
    await b.tab.wake();
    await within(bTaking);
    await turn();
    await turn();
    // The store names the page that woke; the newer page's ride stands under a name the store no longer names.
    expect(old.store.kept.get(CLAIM_KEY)).not.toBe(cToken);
    expect(namesOf(old.store.kept, cToken).length).toBeGreaterThan(0);
    c.tab.end();
    b.tab.end();
    const next = await launch(old.store, old.web);
    expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'pick' } });
    expect(offered(next.seen)).toBe(hashState(old.aSaved));
    expect(offered(next.seen)).not.toBe(cSaved);
  }, LONG);
});

/** The texts a store holds of rides, by key. */
const rideKeys = (kept: Map<string, string>): string[] => [...kept.keys()].filter((key) => key.startsWith(RIDE)).sort();
/** A doorway that cannot list its keys. */
const bare = (door: SaveDoor): SaveDoor => ({ read: (key) => door.read(key), write: (key, text) => door.write(key, text), remove: (key) => door.remove(key) });
/** A page of a profile with one writer (no claim between pages; addendum 015, rule 11): it begins a ride and saves it once more. */
async function oneWriter(door: SaveDoor): Promise<{ saves: Saves; sim: Sim }> {
  const saves = createSaves({ door, rules });
  await saves.open();
  const sim = newRide(SEED + saves.rides());
  await saves.beginRun(sim.saved());
  sim.step([{ type: 'background' }]);
  expect((await saves.checkpoint(sim.saved(), 'pick')).saved).toBe(true);
  return { saves, sim };
}
/** The store's microtasks of one task run out: what a write "begun in that task" has reached by then. */
async function sameTask(): Promise<void> {
  for (let i = 0; i < 16; i++) await Promise.resolve();
}

describe('addendum 015, rules 2 to 5, 8, 10 and 11: the names, the taking, and what is left open', () => {
  it('rule 8: a record of another ride, newer in one place, beside the record of the ride the account names: the launch offers the account\'s ride and removes the stray, with a claim between pages and with one writer', async () => {
    for (const shared of [true, false]) {
      const store = ownCopies();
      const web = browser();
      // The first ride, saved twice (both places hold it), then settled; its newer record is kept aside.
      const first = shared ? await openPage(store.page().door, web.tab()) : null;
      let one: Saves;
      if (first !== null) {
        await first.begin();
        first.sim!.step([{ type: 'background' }]);
        expect((await first.saves.checkpoint(first.sim!.saved(), 'pick')).saved).toBe(true);
        one = first.saves;
      } else one = (await oneWriter(store.page().door)).saves;
      const firstKeys = rideKeys(store.kept);
      expect(firstKeys.length).toBe(2);
      const aside = firstKeys.map((key) => [key, store.kept.get(key)!] as const);
      expect((await one.settle(settlement(5))).paid).toBe(true);
      expect(rideKeys(store.kept)).toEqual([]);
      // The second ride, saved once: one place holds it. The first ride's newer record lies in the other place.
      let begun: string;
      if (first !== null) {
        first.sim = null;
        await first.begin();
        begun = hashState(first.sim!.saved());
      } else {
        const sim = newRide(SEED + one.rides());
        await one.beginRun(sim.saved());
        begun = hashState(sim.saved());
      }
      const secondKeys = rideKeys(store.kept);
      expect(secondKeys.length).toBe(1);
      const stray = aside.find(([key]) => key !== secondKeys[0])!;
      store.kept.set(stray[0], stray[1]);
      first?.tab.end();
      // The launch.
      const copy = store.page();
      const next = shared ? (await launch(store, web)).page.saves : createSaves({ door: copy.door, rules });
      const seen = shared ? { status: next.status(), run: next.run() } : await next.open();
      expect(seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'rideStart' } });
      if (seen.run.kind !== 'ready') throw new Error('No ride was offered.');
      expect(hashState(seen.run.state)).toBe(begun);
      expect(next.hasRun()).toBe(true);
      expect(next.account().gold).toBe(5);
      // The stray is removed, the ride's own record stands: one record of a ride in the store.
      const left = rideKeys(store.kept);
      expect(left.length).toBe(1);
      expect(store.kept.get(left[0]!)).toContain('rideStart');
      // Rule 11: with one writer the ride keeps the name it had, and the store holds no claim.
      if (!shared) {
        expect(left[0]!.startsWith(RIDE + 'a') || left[0]!.startsWith(RIDE + 'b')).toBe(true);
        expect(store.kept.has(CLAIM_KEY)).toBe(false);
      }
    }
  }, LONG);

  it('rule 4: a ride kept under the name of a build older than the addendum (the one name, under a token that is a count alone, or under none) is found the same way: brought under the new holder\'s name, offered, and the old name removed', async () => {
    for (const oldToken of ['3', null]) {
      const store = ownCopies();
      const old = await oneWriter(store.page().door);
      const saved = hashState(old.sim.saved());
      if (oldToken !== null) store.kept.set(CLAIM_KEY, oldToken);
      const oldKeys = rideKeys(store.kept);
      expect(oldKeys.length).toBe(2);
      const next = await launch(store, browser());
      expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'pick' } });
      expect(offered(next.seen)).toBe(saved);
      const token = store.kept.get(CLAIM_KEY)!;
      expect(token.startsWith(`${oldToken === null ? 0 : Number(oldToken) + 1}-`)).toBe(true);
      expect(rideKeys(store.kept).length).toBeGreaterThan(0);
      expect(rideKeys(store.kept)).toEqual(namesOf(store.kept, token));
      for (const key of oldKeys) expect(store.kept.has(key)).toBe(false);
    }
  }, LONG);

  it('rule 5, "a name only where it can tell": a doorway that lists its keys lets the taking remove every name of a holder before it; one that does not removes the name of the holder the store named, and the old build\'s, and no other', async () => {
    for (const lists of [true, false]) {
      const old = await oldTab();
      old.a.tab.end();
      // A name of a holder long gone, which no token in the store names any more.
      const longGone = `${RIDE}0-long-gone.a`;
      old.store.kept.set(longGone, old.store.kept.get(namesOf(old.store.kept, old.aToken)[0]!)!);
      const copy = old.store.page();
      const page = await openPage(lists ? copy.door : bare(copy.door), old.web.tab());
      expect(page.saves.status()).toBe('saved');
      const run = page.saves.run();
      if (run.kind !== 'ready') throw new Error('No ride was offered.');
      expect(hashState(run.state)).toBe(hashState(old.aSaved));
      const token = old.store.kept.get(CLAIM_KEY)!;
      expect(namesOf(old.store.kept, old.aToken)).toEqual([]);
      expect(rideKeys(old.store.kept)).toEqual([...namesOf(old.store.kept, token), ...(lists ? [] : [longGone])].sort());
    }
  }, LONG);

  it('rule 4, a ride whose record does not read whole in any place: the texts are brought under the new holder\'s name as they are, the launch says the ride cannot be read, and it stays the player\'s to discard', async () => {
    const old = await oldTab();
    old.a.tab.end();
    const cut: string[] = [];
    for (const key of namesOf(old.store.kept, old.aToken)) {
      const text = old.store.kept.get(key)!;
      cut.push(text.slice(0, Math.floor(text.length / 2)));
      old.store.kept.set(key, cut[cut.length - 1]!);
    }
    expect(cut.length).toBeGreaterThan(0);
    const next = await launch(old.store, old.web);
    expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'corrupt' } });
    const token = old.store.kept.get(CLAIM_KEY)!;
    expect(token).not.toBe(old.aToken);
    expect(namesOf(old.store.kept, token).map((key) => old.store.kept.get(key)!).sort()).toEqual([...cut].sort());
    expect(namesOf(old.store.kept, old.aToken)).toEqual([]);
    expect((await next.page.saves.discardRun()).saved).toBe(true);
    expect(rideKeys(old.store.kept)).toEqual([]);
    expect(next.page.saves.account().gold).toBe(2);
  }, LONG);

  it('the taking, the store names another holder by the time of the token\'s write: no token is written, the page reads only and lets the claim go', async () => {
    const old = await oldTab();
    old.a.tab.end();
    const copy = old.store.page();
    const door = haltingDoor(copy.door);
    const stalled = door.stallAt((key) => key.startsWith(RIDE));
    const opening = openPage(door, old.web.tab());
    await within(stalled);
    // Between the taking's first read of the token and its write, another page's token lands (the residual below).
    const other = '9-another-page';
    old.store.kept.set(CLAIM_KEY, other);
    copy.upToDate();
    door.go();
    const page = await within(opening);
    expect(page.saves.status()).toBe('elsewhere');
    expect(old.store.kept.get(CLAIM_KEY)).toBe(other);
    expect(door.keys()).not.toContain(CLAIM_KEY);
    expect(old.web.holder()).toBeNull();
    expect((await page.saves.changeAccount((draft) => { draft.gold = 9; })).saved).toBe(false);
  }, LONG);

  it('rule 3, the token is unique to one holding: a page that takes the claim a second time counts on from its own last count where the store holds a lesser one or none', async () => {
    const store = ownCopies();
    const web = browser();
    const copy = store.page();
    const page = await openPage(copy.door, web.tab());
    const first = store.kept.get(CLAIM_KEY)!;
    // The store's token is gone (the browser's storage cleared under the page); the page learns it at its next opening.
    store.kept.delete(CLAIM_KEY);
    copy.upToDate();
    expect((await page.saves.open()).status).toBe('elsewhere');
    const taking = page.saves.takeOver();
    await turn();
    web.pass(REPLY_S);
    expect((await within(taking)).status).toBe('saved');
    const second = store.kept.get(CLAIM_KEY)!;
    expect(second).not.toBe(first);
    expect(Number(second.slice(0, second.indexOf('-')))).toBe(Number(first.slice(0, first.indexOf('-'))) + 1);
    expect(second.slice(second.indexOf('-'))).toBe(first.slice(first.indexOf('-')));
  }, LONG);

  it('rule 6, a checkpoint that waits for the browser\'s answer and a hiding whose write the store has not answered yet: the ride is written once, by the hiding, and the checkpoint\'s pass writes nothing over it', async () => {
    const store = ownCopies();
    const web = browser();
    const door = haltingDoor(store.page().door);
    const a = await openPage(door, web.tab());
    await a.begin();
    await a.ride(3);
    // The browser answers nothing from here: the checkpoint waits in the queue.
    a.tab.freeze();
    a.sim!.step([{ type: 'background' }]);
    const click = a.saves.checkpoint(a.sim!.saved(), 'pick');
    await turn();
    const wrote = door.changes();
    a.sim!.step([{ type: 'resume' }]);
    await a.ride(2);
    const stalled = door.stallAt((key) => key.startsWith(RIDE));
    const left = hide(a);
    await within(stalled);
    expect(door.changes()).toBe(wrote + 1);
    const hidden = hashState(a.sim!.saved());
    // The browser answers the checkpoint while the hiding's write is with the store.
    await a.tab.wake();
    await turn();
    await turn();
    expect(door.changes()).toBe(wrote + 1);
    door.go();
    expect((await within(click)).saved).toBe(true);
    expect((await within(left)).saved).toBe(true);
    expect(door.changes()).toBe(wrote + 1);
    a.tab.end();
    const next = await launch(store, web);
    expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'background' } });
    expect(offered(next.seen)).toBe(hidden);
  }, LONG);

  it('rule 2, "never a removal": a page whose claim was taken between its token\'s write and its removals removes nothing when it wakes: the removals wait for the browser\'s answer', async () => {
    const old = await oldTab();
    const bCopy = old.store.page();
    const bDoor = haltingDoor(bCopy.door);
    const b = await openPage(bDoor, old.web.tab());
    const stalled = bDoor.stallAt((key) => key === CLAIM_KEY);
    const bTaking = b.saves.takeOver();
    await unanswered(old.web, stalled);
    // The middle page's token is in the store, and the page runs no task from here; its copy still holds the old tab's name.
    const bToken = old.store.kept.get(CLAIM_KEY)!;
    expect(bToken).not.toBe(old.aToken);
    b.tab.freeze();
    const { page: c, opened } = await takeFrom(old.store, old.web);
    expect(opened).toMatchObject({ status: 'saved', run: { kind: 'ready' } });
    const cToken = old.store.kept.get(CLAIM_KEY)!;
    expect(cToken).not.toBe(bToken);
    const before = whole(old.store.kept);
    const wrote = bDoor.changes();
    expect(bDoor.keys()[wrote - 1]).toBe(CLAIM_KEY);
    bDoor.go();
    await turn();
    await b.tab.wake();
    await within(bTaking);
    await turn();
    expect(bDoor.changes()).toBe(wrote);
    expect(whole(old.store.kept)).toEqual(before);
    expect(b.saves.status()).toBe('elsewhere');
    expect(c.saves.status()).toBe('saved');
  }, LONG);

  it('rule 2 and line 5 (d), the hiding of a page that owes the store an account write: in its task the ride\'s record goes, alone; the account follows under the guard, after the browser\'s answer. A launch finds the new ride with the old account (the page ended before the answer) or with the new one', async () => {
    for (const answered of [false, true]) {
      const t = await taken();
      // The browser answers the new tab nothing from here: its change of the wallet waits in the queue.
      t.b.tab.freeze();
      const paid = t.b.saves.changeAccount((draft) => { draft.gold = 9; });
      await turn();
      const before = new Map(t.store.kept);
      const left = hide(t.b);
      await sameTask();
      const changed = [...t.store.kept.keys()].filter((key) => t.store.kept.get(key) !== before.get(key));
      expect(changed.length).toBe(1);
      expect(changed[0]!.startsWith(RIDE + t.bToken + '.')).toBe(true);
      expect([...before.keys()].filter((key) => !t.store.kept.has(key))).toEqual([]);
      const hidden = hashState(t.b.sim!.saved());
      if (answered) {
        await t.b.tab.wake();
        expect((await within(paid)).saved).toBe(true);
        expect((await within(left)).saved).toBe(true);
      }
      t.b.tab.end();
      const next = await launch(t.store, t.web);
      expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'background' } });
      expect(offered(next.seen)).toBe(hidden);
      expect(next.page.saves.account().gold).toBe(answered ? 9 : 2);
    }
  }, LONG);

  it('line 5 (d), a hiding while the ride\'s end or its beginning waits for the browser\'s answer. The end: the page holds no ride any more and its hiding writes nothing; a launch is offered the ride as last saved, unpaid, and pays it once. The beginning: the ride\'s record is written under the page\'s name; the account in the store names no ride, so a launch brings nothing over, offers nothing and removes the name', async () => {
    // The end in flight.
    const t = await taken();
    const bSaved = await saveOnce(t.b, t.aSaved);
    t.b.tab.freeze();
    void t.b.saves.settle(settlement(5));
    await turn();
    const before = whole(t.store.kept);
    expect((await within(t.b.saves.leave(t.b.sim!.saved(), 'background'))).saved).toBe(false);
    await sameTask();
    expect(whole(t.store.kept)).toEqual(before);
    t.b.tab.end();
    const next = await launch(t.store, t.web);
    expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'pick' } });
    expect(offered(next.seen)).toBe(bSaved);
    expect(next.page.saves.account().gold).toBe(2);
    expect(Object.keys(next.page.saves.account().receipts).length).toBe(0);
    expect((await next.page.saves.settle(settlement(5))).paid).toBe(true);
    expect((await next.page.saves.settle(settlement(5))).paid).toBe(false);
    expect(next.page.saves.account().gold).toBe(7);

    // The beginning in flight.
    const store = ownCopies();
    const web = browser();
    const p = await openPage(store.page().door, web.tab());
    const pToken = store.kept.get(CLAIM_KEY)!;
    p.tab.freeze();
    void p.begin();
    await turn();
    expect(rideKeys(store.kept)).toEqual([]);
    expect((await Promise.race([hide(p), sameTask().then(() => null)]))).toBeNull();
    expect(namesOf(store.kept, pToken).length).toBe(1);
    p.tab.end();
    const copy = store.page();
    const door = haltingDoor(copy.door);
    const after = await openPage(door, web.tab());
    expect(after.saves.status()).toBe('saved');
    expect(after.saves.run()).toEqual({ kind: 'none' });
    expect(after.saves.hasRun()).toBe(false);
    expect(after.saves.rides()).toBe(0);
    expect(rideKeys(store.kept)).toEqual([]);
    // Nothing was brought under the new holder's name: the name of the page before was removed, and that is all of a ride the launch touched.
    const token = store.kept.get(CLAIM_KEY)!;
    expect(token).not.toBe(pToken);
    expect(door.keys().filter((key) => key.startsWith(RIDE + token + '.'))).toEqual([]);
    expect(door.keys().filter((key) => key.startsWith(RIDE)).every((key) => key.startsWith(RIDE + pToken + '.'))).toBe(true);
  }, LONG);

  it('rule 10 as addendum 021 mends it (it was NOT STOPPED, with this measure): an account write of the old tab that the browser answered before the taking lands after it, on the old tab\'s own name, which no page reads. Whether the new tab made no account write since, one, or two: its wallet stands, its next write goes through, and a launch shows it', async () => {
    for (const since of [0, 1, 2]) {
      let late: Promise<{ saved: boolean }> | null = null;
      // The old tab's last task: a change of its wallet. The browser answers that the claim is the page's; the page runs no task to hear it.
      const t = await taken((a) => { late = a.saves.changeAccount((draft) => { draft.gold = 50; }); });
      for (let i = 0; i < since; i++) expect((await t.b.saves.changeAccount((draft) => { draft.gold = 7 + i; })).saved).toBe(true);
      const before = whole(t.store.kept);
      const wrote = t.aDoor.changes();
      await t.a.tab.wake();
      expect((await within(late!)).saved).toBe(true);
      expect(t.aDoor.changes()).toBe(wrote + 1);
      expect(t.aDoor.keys()[wrote]!.startsWith(ACCOUNT + t.aToken + '.')).toBe(true);
      expect(whole(t.store.kept).filter((line) => !line.startsWith(ACCOUNT + t.aToken + '.'))).toEqual(before);
      // The new tab runs on and sees the store as it stands.
      t.bCopy.upToDate();
      const mine = since === 0 ? 2 : 7 + since - 1;
      expect(t.b.saves.account().gold).toBe(mine);
      expect((await t.b.saves.changeAccount((draft) => { draft.gold += 4; })).saved).toBe(true);
      expect(t.b.saves.status()).toBe('saved');
      t.b.tab.end();
      const next = await launch(t.store, t.web);
      expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready' } });
      expect(next.page.saves.account().gold).toBe(mine + 4);
      // Rule 1: no account name of a holder before outlives the next taking.
      expect(accountsOf(t.store.kept, t.aToken)).toEqual([]);
      expect(accountsOf(t.store.kept, t.bToken)).toEqual([]);
    }
  }, LONG);
});

/** The keys of a store that hold an account under any holder's token. */
const tokenAccounts = (kept: Map<string, string>): string[] => [...kept.keys()].filter((key) => key.startsWith(ACCOUNT) && !PLAIN.includes(key)).sort();
/** How a page with one writer (no claim between pages) reads what the plain name of a store holds: as a build older than addendum 021 found its account. */
async function plainRead(kept: Map<string, string>): Promise<Awaited<ReturnType<Saves['open']>>> {
  const only = new Map([...kept].filter(([key]) => PLAIN.includes(key)));
  const door: SaveDoor = { read: async (key) => only.get(key) ?? null, write: async (key, text) => { only.set(key, text); }, remove: async (key) => { only.delete(key); } };
  return createSaves({ door, rules }).open();
}
/**
 * A Take over of a page that is answered: the old tab lets go and says the count of its last account write,
 * and the taker, whose copy does not show that count, waits and looks at its store again. What the test
 * then does decides how the wait ends.
 */
async function waitsForTheCount(old: Awaited<ReturnType<typeof oldTab>>, page: Page): Promise<{ taking: Promise<Awaited<ReturnType<Saves['takeOver']>>>; answered: () => boolean }> {
  const counted = old.web.timed().length;
  const looked = old.web.looked();
  const stolen = old.web.taken();
  const named = old.store.kept.get(CLAIM_KEY);
  let answered = false;
  const taking = page.saves.takeOver().then((opened) => { answered = true; return opened; });
  await until(() => old.web.looked() > looked, 'the taker looks at its store again');
  for (let i = 0; i < 8; i++) await turn();
  // It waits: no token written, nothing taken by force, and both counts asked of the page's own timer:
  // the asking's (stopped when the claim came) and the taker's own, begun when the claim came.
  expect(answered).toBe(false);
  expect(old.store.kept.get(CLAIM_KEY)).toBe(named);
  expect(old.web.taken()).toBe(stolen);
  expect(old.web.timed().slice(counted)).toEqual([REPLY_S, REPLY_S]);
  return { taking, answered: () => answered };
}

describe('addendum 021, rule 8: the account at a taking, on a store in which every page has its own copy', () => {
  it('(a), the twin of 015 (a), (b) and (c): the old tab never replies; the new tab takes the claim when both counts of take_over_reply_s are up and changes its wallet; the old tab\'s first task after the taking is a change of its wallet, asked twice: nothing is written, it is told once, and reads only; a launch shows the new tab\'s wallet with the new tab\'s ride. The same after the new tab was paid for that ride and began another', async () => {
    for (const another of [false, true]) {
      const t = await taken();
      // Rule 3: "A Take over can so last that time twice at worst": a frozen tab can still say its count, and says none.
      expect(t.web.timed()).toEqual([REPLY_S, REPLY_S]);
      expect(t.b.saves.account().gold).toBe(2);
      // Rule 1: the account stands under the new tab's name, and the old tab's name is gone.
      expect(accountsOf(t.store.kept, t.aToken)).toEqual([]);
      expect(tokenAccounts(t.store.kept)).toEqual(accountsOf(t.store.kept, t.bToken));
      expect(tokenAccounts(t.store.kept).length).toBe(1);
      let bSaved: string;
      if (another) {
        expect((await t.b.saves.settle(settlement(5))).paid).toBe(true);
        await t.b.begin();
        bSaved = hashState(t.b.sim!.saved());
      } else {
        expect((await t.b.saves.changeAccount((draft) => { draft.gold = 7; })).saved).toBe(true);
        bSaved = await saveOnce(t.b, t.aSaved);
      }
      const before = whole(t.store.kept);
      const wrote = t.aDoor.changes();
      const first = t.a.saves.changeAccount((draft) => { draft.gold = 50; });
      const second = t.a.saves.changeAccount((draft) => { draft.gold = 60; });
      await turn();
      expect(t.aDoor.changes()).toBe(wrote);
      await t.a.tab.wake();
      expect((await within(first)).saved).toBe(false);
      expect((await within(second)).saved).toBe(false);
      await turn();
      await turn();
      expect(t.aDoor.changes()).toBe(wrote);
      expect(whole(t.store.kept)).toEqual(before);
      expect(t.a.saves.status()).toBe('elsewhere');
      expect(t.a.events.filter((event) => event === 'lost').length).toBe(1);
      t.b.tab.end();
      const next = await launch(t.store, t.web);
      expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: another ? 'rideStart' : 'pick' } });
      expect(offered(next.seen)).toBe(bSaved);
      expect(next.page.saves.account().gold).toBe(7);
      expect(Object.keys(next.page.saves.account().receipts).length).toBe(another ? 1 : 0);
      // Rule 1: no account name of a holder before outlives the next taking.
      expect(accountsOf(t.store.kept, t.aToken)).toEqual([]);
      expect(accountsOf(t.store.kept, t.bToken)).toEqual([]);
      expect(tokenAccounts(t.store.kept).length).toBe(1);
    }
  }, LONG);

  it('(a), the twin of 015 (d): the new tab owes the store a change of its wallet and the browser answers it nothing; the old tab\'s change of its wallet comes after it; the new tab\'s page ends: a launch shows the wallet the new tab last saved, with its ride, and neither the change that was owed nor the old tab\'s', async () => {
    const t = await taken();
    expect((await t.b.saves.changeAccount((draft) => { draft.gold = 7; })).saved).toBe(true);
    const bSaved = await saveOnce(t.b, t.aSaved);
    t.b.tab.freeze();
    void t.b.saves.changeAccount((draft) => { draft.gold = 9; });
    await turn();
    const before = whole(t.store.kept);
    const late = t.a.saves.changeAccount((draft) => { draft.gold = 50; });
    await t.a.tab.wake();
    expect((await within(late)).saved).toBe(false);
    expect(whole(t.store.kept)).toEqual(before);
    t.b.tab.end();
    const next = await launch(t.store, t.web);
    expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'pick' } });
    expect(offered(next.seen)).toBe(bSaved);
    expect(next.page.saves.account().gold).toBe(7);
  }, LONG);

  it('(a), the twin of 015 (g): a page that lost the claim in the middle of its own taking, after its copy of the account, wakes and ends that taking: it writes its copy of the ride to its own name, which no page reads, and no token; a launch shows the newer page\'s wallet with the newer page\'s ride. HELD BY THE GUARD at the token\'s write', async () => {
    const { old, b, bDoor, bTaking } = await cutInTaking(ACCOUNT);
    const bName = bDoor.keys()[bDoor.keys().length - 1]!;
    expect(bName.startsWith(ACCOUNT) && !bName.startsWith(ACCOUNT + old.aToken + '.')).toBe(true);
    b.tab.freeze();
    const { c, cToken, cSaved } = await newerPage(old);
    expect((await c.saves.changeAccount((draft) => { draft.gold = 9; })).saved).toBe(true);
    expect(old.store.kept.get(CLAIM_KEY)).toBe(cToken);
    const before = new Map(old.store.kept);
    bDoor.go();
    await turn();
    await b.tab.wake();
    await within(bTaking);
    await turn();
    expect(b.saves.status()).toBe('elsewhere');
    expect(old.store.kept.get(CLAIM_KEY)).toBe(cToken);
    // What the middle page wrote after it woke: its own name of a ride, and nothing of any other name.
    const bToken = bName.slice(ACCOUNT.length, bName.lastIndexOf('.'));
    const changed = [...new Set([...before.keys(), ...old.store.kept.keys()])].filter((key) => before.get(key) !== old.store.kept.get(key));
    expect(changed.length).toBeGreaterThan(0);
    expect(changed.every((key) => key.startsWith(RIDE + bToken + '.'))).toBe(true);
    c.tab.end();
    const next = await launch(old.store, old.web);
    expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'pick' } });
    expect(offered(next.seen)).toBe(cSaved);
    expect(next.page.saves.account().gold).toBe(9);
    // The middle page's names had the newer page's count: the taking after that one removed them.
    expect(accountsOf(old.store.kept, bToken)).toEqual([]);
    expect(namesOf(old.store.kept, bToken)).toEqual([]);
  }, LONG);

  it('(b) three tabs: the first never replies and the second takes the claim from it; the second, asked by the third, checkpoints, lets go and says the count of its last account write; the third\'s copy does not show that count: it waits, writes no token and takes nothing by force, until its copy shows it. The first and the second then write nothing; a launch shows the third\'s wallet with the third\'s ride, and no name of an earlier holder is left', async () => {
    const t = await taken();
    expect((await t.b.saves.changeAccount((draft) => { draft.gold = 9; })).saved).toBe(true);
    const cCopy = t.store.page();
    const c = await openPage(cCopy.door, t.web.tab());
    expect(c.saves.status()).toBe('elsewhere');
    expect(c.saves.account().gold).toBe(9);
    // The second tab's last change of its wallet: the third's copy does not show it.
    expect((await t.b.saves.changeAccount((draft) => { draft.gold = 12; })).saved).toBe(true);
    const { taking } = await waitsForTheCount(t, c);
    expect(t.b.events).toEqual(['asked']);
    expect(t.b.saves.status()).toBe('elsewhere');
    cCopy.upToDate();
    const opened = await within(taking);
    expect(opened).toMatchObject({ status: 'saved', run: { kind: 'ready' } });
    if (opened.run.kind !== 'ready') throw new Error('The third tab was offered no ride.');
    // The second tab's last wallet, whole, and its ride as it gave it when asked.
    expect(c.saves.account().gold).toBe(12);
    expect(hashState(opened.run.state)).toBe(hashState(t.b.sim!.saved()));
    const cToken = t.store.kept.get(CLAIM_KEY)!;
    expect(cToken).not.toBe(t.bToken);
    rideOffered(c, opened.run.state, t.b.steps);
    await c.ride(3);
    const cSaved = await saveOnce(c, t.aSaved);
    expect((await c.saves.changeAccount((draft) => { draft.gold = 15; })).saved).toBe(true);
    const before = whole(t.store.kept);
    // The first tab wakes and the second runs on: neither writes.
    const late = t.a.saves.changeAccount((draft) => { draft.gold = 50; });
    await t.a.tab.wake();
    expect((await within(late)).saved).toBe(false);
    expect((await t.b.saves.changeAccount((draft) => { draft.gold = 60; })).saved).toBe(false);
    await turn();
    expect(whole(t.store.kept)).toEqual(before);
    c.tab.end();
    const next = await launch(t.store, t.web);
    expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'pick' } });
    expect(offered(next.seen)).toBe(cSaved);
    expect(next.page.saves.account().gold).toBe(15);
    for (const earlier of [t.aToken, t.bToken, cToken]) {
      expect(accountsOf(t.store.kept, earlier)).toEqual([]);
      expect(namesOf(t.store.kept, earlier)).toEqual([]);
    }
    expect(tokenAccounts(t.store.kept).length).toBe(1);
  }, LONG);

  it('(c) NOT STOPPED (rule 9), the measure: a page that falls silent in the middle of its own taking, between the browser\'s answer and its token\'s one write, wakes and writes its token over the newer holder\'s. The newer page, while its own copy still names it, writes on to a name the store no longer names; when its copy is brought up to date its next write is refused. A launch shows the silent page\'s copy of the wallet with that copy\'s ride, one holder\'s: every change of the newer page, none, one or two, is lost whole', async () => {
    for (const since of [0, 1, 2]) {
      const { old, b, bDoor, bTaking } = await cutInTaking();
      // The page asks the browser who holds the claim, and runs no task from here: the answer, given now, waits for it.
      bDoor.go();
      b.tab.freeze();
      await turn();
      await turn();
      const { c, cCopy, cToken, cSaved } = await newerPage(old);
      for (let i = 0; i < since; i++) expect((await c.saves.changeAccount((draft) => { draft.gold = 7 + i; })).saved).toBe(true);
      expect(old.store.kept.get(CLAIM_KEY)).toBe(cToken);
      await b.tab.wake();
      await within(bTaking);
      await turn();
      await turn();
      // The store names the page that woke; the newer page's wallet and ride stand under a name the store no longer names.
      const bToken = old.store.kept.get(CLAIM_KEY)!;
      expect(bToken).not.toBe(cToken);
      expect(accountsOf(old.store.kept, cToken).length).toBeGreaterThan(0);
      expect(accountsOf(old.store.kept, bToken).length).toBeGreaterThan(0);
      // The newer page's own copy still names it: its write goes through, to its own name.
      const named = whole(old.store.kept).filter((line) => !line.startsWith(ACCOUNT + cToken + '.'));
      expect((await c.saves.changeAccount((draft) => { draft.gold = 30; })).saved).toBe(true);
      expect(whole(old.store.kept).filter((line) => !line.startsWith(ACCOUNT + cToken + '.'))).toEqual(named);
      // Its copy shows the store: the next write is refused, and it reads only.
      cCopy.upToDate();
      const all = whole(old.store.kept);
      expect((await c.saves.changeAccount((draft) => { draft.gold = 31; })).saved).toBe(false);
      await turn();
      expect(c.saves.status()).toBe('elsewhere');
      expect(whole(old.store.kept)).toEqual(all);
      c.tab.end();
      b.tab.end();
      const next = await launch(old.store, old.web);
      expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'pick' } });
      expect(offered(next.seen)).toBe(hashState(old.aSaved));
      expect(offered(next.seen)).not.toBe(cSaved);
      expect(next.page.saves.account().gold).toBe(2);
      expect(accountsOf(old.store.kept, cToken)).toEqual([]);
      expect(tokenAccounts(old.store.kept).length).toBe(1);
    }
  }, LONG);

  it('(d) the count of rule 3: the old tab lets go and says the count of its last account write, and the taker\'s copy does not show it. Shown before the taker\'s own count of take_over_reply_s is up, the taking brings that write. Never shown: when the count is up, and not at its half, the taker takes with what its copy shows, and the old tab\'s unseen change is lost whole. A launch shows what the taker held', async () => {
    for (const shows of [true, false]) {
      const old = await oldTab(undefined, false);
      const bCopy = old.store.page();
      const b = await openPage(bCopy.door, old.web.tab());
      expect(b.saves.status()).toBe('elsewhere');
      expect(b.saves.account().gold).toBe(2);
      // The old tab's last change of its wallet: the new tab's copy does not show it.
      expect((await old.a.saves.changeAccount((draft) => { draft.gold = 50; })).saved).toBe(true);
      const { taking, answered } = await waitsForTheCount(old, b);
      expect(old.a.saves.status()).toBe('elsewhere');
      if (shows) bCopy.upToDate();
      else {
        old.web.pass(REPLY_S / 2);
        for (let i = 0; i < 8; i++) await turn();
        expect(answered()).toBe(false);
        old.web.pass(REPLY_S / 2);
      }
      const opened = await within(taking);
      expect(opened).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'ready' } });
      expect(old.web.taken()).toBe(0);
      expect(b.saves.account().gold).toBe(shows ? 50 : 2);
      const bToken = old.store.kept.get(CLAIM_KEY)!;
      expect(bToken).not.toBe(old.aToken);
      // The old tab, which let go, writes nothing more.
      expect((await old.a.saves.changeAccount((draft) => { draft.gold = 60; })).saved).toBe(false);
      expect((await b.saves.changeAccount((draft) => { draft.gold += 1; })).saved).toBe(true);
      b.tab.end();
      const next = await launch(old.store, old.web);
      expect(next.page.saves.account().gold).toBe(shows ? 51 : 3);
      expect(accountsOf(old.store.kept, old.aToken)).toEqual([]);
      expect(tokenAccounts(old.store.kept).length).toBe(1);
    }
  }, LONG);

  it('(d) the count of rule 3 runs out on a settlement (rule 4): the old tab ended its ride, was paid, let go and said its count; the taker\'s copy never shows it. The settlement is lost whole, receipt, wallet and tallies with it and nothing of it halved: the ride is offered again from its last checkpoint, is paid once and not twice, and a launch shows one receipt', async () => {
    const old = await oldTab(undefined, false);
    const bCopy = old.store.page();
    const b = await openPage(bCopy.door, old.web.tab());
    expect(b.saves.status()).toBe('elsewhere');
    const rides = b.saves.rides();
    expect((await old.a.saves.settle(settlement(5))).paid).toBe(true);
    old.a.sim = null;
    expect(old.a.saves.account().gold).toBe(7);
    expect(rideKeys(old.store.kept)).toEqual([]);
    const { taking } = await waitsForTheCount(old, b);
    old.web.pass(REPLY_S);
    const opened = await within(taking);
    expect(opened).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'ready', why: 'pick' } });
    if (opened.run.kind !== 'ready') throw new Error('The ride was not offered again.');
    expect(hashState(opened.run.state)).toBe(hashState(old.aSaved));
    expect(b.saves.account().gold).toBe(2);
    expect(Object.keys(b.saves.account().receipts).length).toBe(0);
    expect(b.saves.hasRun()).toBe(true);
    expect((await b.saves.settle(settlement(5))).paid).toBe(true);
    expect((await b.saves.settle(settlement(5))).paid).toBe(false);
    expect(b.saves.account().gold).toBe(7);
    expect(Object.keys(b.saves.account().receipts).length).toBe(1);
    b.tab.end();
    const next = await launch(old.store, old.web);
    expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'none' } });
    expect(next.page.saves.account().gold).toBe(7);
    expect(Object.keys(next.page.saves.account().receipts).length).toBe(1);
    expect(next.page.saves.rides()).toBe(rides);
    expect(tokenAccounts(old.store.kept).length).toBe(1);
    expect(rideKeys(old.store.kept)).toEqual([]);
  }, LONG);

  it('rule 3, "a launch with no holder alive waits for nothing": the holder\'s page ended; the launch asks its timer for no count and for no turn, and shows the holder\'s wallet with its ride', async () => {
    const old = await oldTab();
    old.a.tab.end();
    const next = await within(launch(old.store, old.web));
    expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready', why: 'pick' } });
    expect(offered(next.seen)).toBe(hashState(old.aSaved));
    expect(next.page.saves.account().gold).toBe(2);
    expect(old.web.timed()).toEqual([]);
    expect(old.web.looked()).toBe(0);
  }, LONG);

  it('rule 3, a tab that lost the claim says its count when it learns of it: the old tab runs and does not hear the asking; the claim is taken from it when take_over_reply_s is up; it is told, writes nothing more and says the count of its last account write; the taker, whose copy does not show that count, waits for it and takes when its copy shows it, before its own count is up', async () => {
    const old = await oldTab(undefined, false);
    const bCopy = old.store.page();
    const b = await openPage(bCopy.door, old.web.tab());
    expect((await old.a.saves.changeAccount((draft) => { draft.gold = 50; })).saved).toBe(true);
    old.a.tab.sleep();
    let answered = false;
    const taking = b.saves.takeOver().then((opened) => { answered = true; return opened; });
    await turn();
    old.web.pass(REPLY_S);
    await until(() => old.web.looked() > 0, 'the taker looks at its store again');
    for (let i = 0; i < 8; i++) await turn();
    expect(old.web.taken()).toBe(1);
    expect(old.a.saves.status()).toBe('elsewhere');
    expect(answered).toBe(false);
    expect(old.store.kept.get(CLAIM_KEY)).toBe(old.aToken);
    expect(old.web.timed()).toEqual([REPLY_S, REPLY_S]);
    bCopy.upToDate();
    expect((await within(taking)).status).toBe('saved');
    expect(b.saves.account().gold).toBe(50);
  }, LONG);

  it('rule 3, a count said when no page listened is said again: the page that took the claim from the old tab ended in the middle of its taking; the old tab, which let go and reads only, is still there; a launch asks it, hears its count and waits for no time to run out', async () => {
    const old = await oldTab(undefined, false);
    const bDoor = haltingDoor(old.store.page().door);
    const bTab = old.web.tab();
    const b = await openPage(bDoor, bTab);
    expect(b.saves.status()).toBe('elsewhere');
    // The middle page is gone at the first write of its taking, its copy of the account: the store never answers it.
    const stalled = bDoor.stallAt((key) => key.startsWith(ACCOUNT));
    void b.saves.takeOver();
    await within(stalled);
    bTab.end();
    expect(old.a.saves.status()).toBe('elsewhere');
    expect(old.store.kept.get(CLAIM_KEY)).toBe(old.aToken);
    expect(old.web.holder()).toBeNull();
    const counted = old.web.timed().length;
    const next = await within(launch(old.store, old.web));
    expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready' } });
    expect(next.page.saves.account().gold).toBe(2);
    // One count was begun, when the claim came, and no time ran.
    expect(old.web.timed().slice(counted)).toEqual([REPLY_S]);
  }, LONG);
});

describe('addendum 021, rule 2: what a taking brings of an account that cannot be read', () => {
  it('an account whose record does not read whole in any place: the texts are brought under the new holder\'s name as they are and the old tab\'s name is removed; the launch says the local data cannot be read and writes nothing over it (H9); the ride, which no record names, is brought with it; a reset by the player takes its place', async () => {
    const old = await oldTab();
    old.a.tab.end();
    const cut: string[] = [];
    for (const key of accountsOf(old.store.kept, old.aToken)) {
      const text = old.store.kept.get(key)!;
      cut.push(text.slice(0, Math.floor(text.length / 2)));
      old.store.kept.set(key, cut[cut.length - 1]!);
    }
    expect(cut.length).toBeGreaterThan(0);
    const next = await launch(old.store, old.web);
    expect(next.seen).toMatchObject({ status: 'saved', local: 'invalid' });
    const token = old.store.kept.get(CLAIM_KEY)!;
    expect(token).not.toBe(old.aToken);
    const texts = (): string[] => accountsOf(old.store.kept, token).map((key) => old.store.kept.get(key)!).sort();
    expect(texts()).toEqual([...cut].sort());
    expect(accountsOf(old.store.kept, old.aToken)).toEqual([]);
    expect(namesOf(old.store.kept, token).length).toBeGreaterThan(0);
    expect(namesOf(old.store.kept, old.aToken)).toEqual([]);
    expect((await next.page.saves.changeAccount((draft) => { draft.gold = 9; })).saved).toBe(false);
    expect(texts()).toEqual([...cut].sort());
    expect((await next.page.saves.reset()).saved).toBe(true);
    expect(texts()).not.toEqual([...cut].sort());
    expect(tokenAccounts(old.store.kept)).toEqual(accountsOf(old.store.kept, token));
  }, LONG);
});

describe('addendum 021, rule 7: the old name of the account', () => {
  /** A store as a build older than addendum 021 left it: the account under the plain name, the ride under `token`'s name (null: under `run` alone, with no token in the store). */
  async function olderStore(token: string | null): Promise<{ store: Store; saved: string; plain: Array<readonly [string, string]> }> {
    const store = ownCopies();
    const old = await oneWriter(store.page().door);
    expect((await old.saves.changeAccount((draft) => { draft.gold = 2; })).saved).toBe(true);
    if (token !== null) store.kept.set(CLAIM_KEY, token);
    if (token !== null && token.includes('-')) {
      for (const key of rideKeys(store.kept)) {
        store.kept.set(`${RIDE}${token}.${key.slice(RIDE.length)}`, store.kept.get(key)!);
        store.kept.delete(key);
      }
    }
    const plain = PLAIN.filter((key) => store.kept.has(key)).map((key) => [key, store.kept.get(key)!] as const);
    expect(plain.length).toBeGreaterThan(0);
    expect(tokenAccounts(store.kept)).toEqual([]);
    return { store, saved: hashState(old.sim.saved()), plain };
  }

  it('(e) an account under the plain name, of a build older than the addendum (with a token of that build, with a token that is a count alone, with none): the launch brings it under its own name before it writes its token, shows it with its ride, and leaves under the plain name one whole record that is no account. The launch after it brings nothing from the plain name and writes nothing to it', async () => {
    for (const oldToken of ['3-gone', '3', null]) {
      const { store, saved, plain } = await olderStore(oldToken);
      expect((await plainRead(store.kept)).local).toBe('loaded');
      const web = browser();
      const door = haltingDoor(store.page().door);
      const page = await openPage(door, web.tab());
      expect(page.saves.status()).toBe('saved');
      expect(page.saves.account().gold).toBe(2);
      const run = page.saves.run();
      if (run.kind !== 'ready') throw new Error('No ride was offered.');
      expect(hashState(run.state)).toBe(saved);
      const token = store.kept.get(CLAIM_KEY)!;
      // The order: the account under the page's name, then the token, then the plain name.
      const wrote = door.keys().filter((key) => key === CLAIM_KEY || key.startsWith(ACCOUNT));
      expect(wrote[0]!.startsWith(ACCOUNT + token + '.')).toBe(true);
      expect(wrote.indexOf(CLAIM_KEY)).toBeGreaterThan(0);
      expect(wrote.findIndex((key) => PLAIN.includes(key))).toBeGreaterThan(wrote.indexOf(CLAIM_KEY));
      expect(accountsOf(store.kept, token).length).toBe(1);
      // What the plain name holds now: one text, whole, and no account: a page that reads it there may not read it (H9).
      const left = PLAIN.filter((key) => store.kept.has(key));
      expect(left.length).toBe(1);
      expect(plain.map(([, text]) => text)).not.toContain(store.kept.get(left[0]!));
      expect((await plainRead(store.kept)).local).toBe('invalid');
      expect((await page.saves.changeAccount((draft) => { draft.gold = 9; })).saved).toBe(true);
      page.tab.end();
      // Once: the next launch.
      const again = haltingDoor(store.page().door);
      const next = await openPage(again, web.tab());
      expect(next.saves.status()).toBe('saved');
      expect(next.saves.account().gold).toBe(9);
      expect(again.keys().filter((key) => PLAIN.includes(key))).toEqual([]);
      expect(PLAIN.filter((key) => store.kept.has(key))).toEqual(left);
    }
  }, LONG);

  it('(e) never from the plain name where a token name holds an account: a page of an older build writes its account under the plain name after the bringing, with a newer count in both places; a launch shows the wallet under the holder\'s name, not that one, and the plain name again holds the one record that is no account', async () => {
    const { store, plain } = await olderStore('3-gone');
    const web = browser();
    const page = await openPage(store.page().door, web.tab());
    expect((await page.saves.changeAccount((draft) => { draft.gold = 9; })).saved).toBe(true);
    page.tab.end();
    // The older page's write: its own account (gold as it stood before the bringing), in every place it used.
    for (const [key, text] of plain) store.kept.set(key, text);
    expect((await plainRead(store.kept)).local).toBe('loaded');
    const next = await launch(store, web);
    expect(next.seen.status).toBe('saved');
    expect(next.page.saves.account().gold).toBe(9);
    expect(PLAIN.filter((key) => store.kept.has(key)).length).toBe(1);
    expect((await plainRead(store.kept)).local).toBe('invalid');
    expect(tokenAccounts(store.kept).length).toBe(1);
  }, LONG);

  it('(e) a page of an older build held the claim in between: it wrote its own token, brought the ride under its own name and left the account\'s name of the holder before it standing; its own name holds no account. The launch brings the account of the last holder that kept one, with the ride the older page left: the wallet is not lost', async () => {
    const { store, saved } = await olderStore('3-gone');
    const web = browser();
    const page = await openPage(store.page().door, web.tab());
    expect((await page.saves.changeAccount((draft) => { draft.gold = 9; })).saved).toBe(true);
    page.tab.end();
    const mine = store.kept.get(CLAIM_KEY)!;
    // The older build's taking, as that build made it: the ride under its token's name, its token, the ride names before it removed.
    const older = `${Number(mine.slice(0, mine.indexOf('-'))) + 1}-older`;
    for (const key of namesOf(store.kept, mine)) {
      store.kept.set(`${RIDE}${older}.${key.slice(`${RIDE}${mine}.`.length)}`, store.kept.get(key)!);
      store.kept.delete(key);
    }
    store.kept.set(CLAIM_KEY, older);
    expect(accountsOf(store.kept, mine).length).toBeGreaterThan(0);
    expect(accountsOf(store.kept, older)).toEqual([]);
    const next = await launch(store, web);
    expect(next.seen).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'ready', why: 'pick' } });
    expect(offered(next.seen)).toBe(saved);
    expect(next.page.saves.account().gold).toBe(9);
    expect(accountsOf(store.kept, mine)).toEqual([]);
    expect(tokenAccounts(store.kept).length).toBe(1);
  }, LONG);

  it('(e) the same, with a taking cut short beside it: of two names of holders before with one count, the account that was written more often is brought, not the cut taking\'s copy, whichever the store names first', async () => {
    const { store } = await olderStore('3-gone');
    const web = browser();
    const page = await openPage(store.page().door, web.tab());
    const mine = store.kept.get(CLAIM_KEY)!;
    // The copy a taking makes, as this page's own taking made it: the wallet of 2.
    const copy = accountsOf(store.kept, mine).map((key) => [key, store.kept.get(key)!] as const);
    expect(copy.length).toBe(1);
    expect((await page.saves.changeAccount((draft) => { draft.gold = 9; })).saved).toBe(true);
    page.tab.end();
    const count = mine.slice(0, mine.indexOf('-'));
    const cut = `${count}-cut`;
    // The store names the cut taking's copy first.
    const real = accountsOf(store.kept, mine).map((key) => [key, store.kept.get(key)!] as const);
    for (const [key] of real) store.kept.delete(key);
    for (const [key, text] of copy) store.kept.set(`${ACCOUNT}${cut}.${key.slice(`${ACCOUNT}${mine}.`.length)}`, text);
    for (const [key, text] of real) store.kept.set(key, text);
    expect([...store.kept.keys()].filter((key) => key.startsWith(ACCOUNT) && !PLAIN.includes(key))[0]!.startsWith(`${ACCOUNT}${cut}.`)).toBe(true);
    const older = `${Number(count) + 1}-older`;
    for (const key of namesOf(store.kept, mine)) {
      store.kept.set(`${RIDE}${older}.${key.slice(`${RIDE}${mine}.`.length)}`, store.kept.get(key)!);
      store.kept.delete(key);
    }
    store.kept.set(CLAIM_KEY, older);
    const next = await launch(store, web);
    expect(next.seen).toMatchObject({ status: 'saved', local: 'loaded' });
    expect(next.page.saves.account().gold).toBe(9);
    expect(accountsOf(store.kept, mine)).toEqual([]);
    expect(accountsOf(store.kept, cut)).toEqual([]);
    expect(tokenAccounts(store.kept).length).toBe(1);
  }, LONG);

  it('a store that never held an account: this page\'s first write of one, under its token\'s name, is followed once by the record that is no account under the plain name; a page that reads the plain name may not read it (H9), and no later write touches that name', async () => {
    const store = ownCopies();
    const web = browser();
    const door = haltingDoor(store.page().door);
    const page = await openPage(door, web.tab());
    expect(page.saves.status()).toBe('saved');
    expect((await page.saves.changeAccount((draft) => { draft.gold = 2; })).saved).toBe(true);
    const token = store.kept.get(CLAIM_KEY)!;
    expect(accountsOf(store.kept, token).length).toBeGreaterThan(0);
    const wrote = (): string[] => door.keys().filter((key) => key.startsWith(ACCOUNT));
    expect(wrote()[0]!.startsWith(`${ACCOUNT}${token}.`)).toBe(true);
    expect(wrote().filter((key) => PLAIN.includes(key)).length).toBe(1);
    expect(PLAIN.filter((key) => store.kept.has(key)).length).toBe(1);
    expect((await plainRead(store.kept)).local).toBe('invalid');
    expect((await page.saves.changeAccount((draft) => { draft.gold = 9; })).saved).toBe(true);
    expect(wrote().filter((key) => PLAIN.includes(key)).length).toBe(1);
  }, LONG);

  it('Delete save by the holder: no name of the account is left, the plain name\'s record with them; a page that reads the plain name finds a first launch', async () => {
    const { store } = await olderStore('3-gone');
    const web = browser();
    const page = await openPage(store.page().door, web.tab());
    expect(page.saves.status()).toBe('saved');
    expect((await plainRead(store.kept)).local).toBe('invalid');
    expect((await page.saves.deleteAll()).saved).toBe(true);
    expect([...store.kept.keys()].filter((key) => key.startsWith(ACCOUNT))).toEqual([]);
    expect((await plainRead(store.kept)).local).toBe('new');
  }, LONG);

  it('(e) a page that reads only, beside a holder of an older build: it shows the wallet under the plain name, where that holder writes, and writes nothing', async () => {
    const { store } = await olderStore('3-gone');
    const web = browser();
    // The older build's page holds the browser's claim.
    expect(await web.tab().tabs.claim.take()).toBe(true);
    const before = whole(store.kept);
    const door = haltingDoor(store.page().door);
    const page = await openPage(door, web.tab());
    expect(page.saves.status()).toBe('elsewhere');
    expect(page.saves.account().gold).toBe(2);
    expect((await page.saves.changeAccount((draft) => { draft.gold = 9; })).saved).toBe(false);
    expect(door.keys().every((key) => !key.startsWith(ACCOUNT) && key !== CLAIM_KEY && !key.startsWith(RIDE))).toBe(true);
    expect(whole(store.kept)).toEqual(before);
  }, LONG);

  /**
   * The store a page of an older build leaves when it took the claim from a page of this build (as the
   * older build's own code made it in a real browser, tests/app/save/old-build-check.mjs, A5): its token,
   * the ride under its token's name, no account under that name; the account of the holder before it
   * stands under that holder's name (wallet 9). With `cut`: beside it, under a name of the same count, the
   * copy a taking cut short left (wallet 2), which the store names first.
   */
  async function olderHolds(cut: boolean): Promise<{ store: Store; web: Web; saved: string; olderTab: ReturnType<Web['tab']> }> {
    const { store, saved } = await olderStore('3-gone');
    const web = browser();
    const page = await openPage(store.page().door, web.tab());
    const mine = store.kept.get(CLAIM_KEY)!;
    const copy = accountsOf(store.kept, mine).map((key) => [key, store.kept.get(key)!] as const);
    expect((await page.saves.changeAccount((draft) => { draft.gold = 9; })).saved).toBe(true);
    page.tab.end();
    const count = mine.slice(0, mine.indexOf('-'));
    if (cut) {
      const real = accountsOf(store.kept, mine).map((key) => [key, store.kept.get(key)!] as const);
      for (const [key] of real) store.kept.delete(key);
      for (const [key, text] of copy) store.kept.set(`${ACCOUNT}${count}-cut.${key.slice(`${ACCOUNT}${mine}.`.length)}`, text);
      for (const [key, text] of real) store.kept.set(key, text);
      expect(tokenAccounts(store.kept)[0]!.startsWith(`${ACCOUNT}${count}-cut.`)).toBe(true);
    }
    const older = `${Number(count) + 1}-older`;
    for (const key of namesOf(store.kept, mine)) {
      store.kept.set(`${RIDE}${older}.${key.slice(`${RIDE}${mine}.`.length)}`, store.kept.get(key)!);
      store.kept.delete(key);
    }
    store.kept.set(CLAIM_KEY, older);
    expect(accountsOf(store.kept, older)).toEqual([]);
    // The older build's page holds the browser's claim.
    const olderTab = web.tab();
    expect(await olderTab.tabs.claim.take()).toBe(true);
    return { store, web, saved, olderTab };
  }

  it('(e) a page that reads only, beside a holder of an older build that took the claim from a page of this build: it shows no first launch. It shows the account a taking would bring (the last holder\'s of this build) and the ride that account names, and writes nothing', async () => {
    const { store, web, saved } = await olderHolds(false);
    const before = whole(store.kept);
    const door = haltingDoor(store.page().door);
    const page = await openPage(door, web.tab());
    const seen = await page.saves.open();
    expect(seen).toMatchObject({ status: 'elsewhere', local: 'loaded', run: { kind: 'ready', why: 'pick' } });
    expect(page.saves.account().gold).toBe(9);
    expect(offered(seen)).toBe(saved);
    expect((await page.saves.changeAccount((draft) => { draft.gold = 5; })).saved).toBe(false);
    // The one name it writes is the store's own check (its probe, written and removed); the store stands letter for letter.
    expect(door.keys().filter((key) => key !== PROBE_KEY)).toEqual([]);
    expect(whole(store.kept)).toEqual(before);
  }, LONG);

  it('(e) the same, with a taking cut short beside it: the page that reads shows the account that was written more often (the one a taking brings), not the cut taking\'s copy', async () => {
    const { store, web } = await olderHolds(true);
    const before = whole(store.kept);
    const page = await openPage(store.page().door, web.tab());
    expect(await page.saves.open()).toMatchObject({ status: 'elsewhere', local: 'loaded' });
    expect(page.saves.account().gold).toBe(9);
    expect(whole(store.kept)).toEqual(before);
  }, LONG);

  it('(e) what that page showed is what its Take over brings: the same wallet and the same ride, when the older build\'s page has let go', async () => {
    const { store, web, saved, olderTab } = await olderHolds(false);
    const page = await openPage(store.page().door, web.tab());
    const seen = await page.saves.open();
    const shown = { gold: page.saves.account().gold, ride: seen.run.kind === 'ready' ? hashState(seen.run.state) : null };
    expect(shown).toEqual({ gold: 9, ride: saved });
    olderTab.end();
    const took = await page.saves.takeOver();
    expect(took).toMatchObject({ status: 'saved', local: 'loaded' });
    expect({ gold: page.saves.account().gold, ride: offered(took) }).toEqual(shown);
  }, LONG);
});

// OWED O1110 (the saves' builder's own row by rule 24). A page with one writer (the browser gives no
// locks or no line: no claim between pages; addendum 015, rule 11) on a store that a page between pages
// left: the store's token names that holder, the account stands under the holder's name and the plain name
// holds the record that is no account. Addendum 021, rule 1: "No page reads an account under any name but
// the one that the store's token names"; its rule 10 asks nothing new of one writer and has no line on a
// store that names a holder. Until this cure such a page read the plain name: local data it may not read
// (H9), and its explicit reset wrote a profile that the next page between pages never showed and wrote over.
describe('addendum 021, rule 1, with one writer (addendum 015, rule 11): a store that names a holder', () => {
  /** A wallet a page between pages saved, a wallet the one writer saves after it: counts of a test, no numbers of the game. */
  const LEFT = 2;
  const AFTER = 9;
  /** A store as a page between pages left it: a wallet and a ride under its token's name, and the page gone. */
  async function leftStore(): Promise<{ store: Store; web: Web; token: string; saved: string; plain: string[] }> {
    const store = ownCopies();
    const web = browser();
    const page = await openPage(store.page().door, web.tab());
    expect(page.saves.status()).toBe('saved');
    expect((await page.saves.changeAccount((draft) => { draft.gold = LEFT; })).saved).toBe(true);
    await page.begin();
    page.sim!.step([{ type: 'background' }]);
    expect((await page.saves.checkpoint(page.sim!.saved(), 'pick')).saved).toBe(true);
    const saved = hashState(page.sim!.saved());
    page.tab.end();
    const token = store.kept.get(CLAIM_KEY)!;
    expect(accountsOf(store.kept, token).length).toBeGreaterThan(0);
    expect(namesOf(store.kept, token).length).toBeGreaterThan(0);
    const plain = whole(store.kept).filter((line) => PLAIN.some((key) => line.startsWith(`${key}=`)));
    expect(plain.length).toBe(1);
    return { store, web, token, saved, plain };
  }
  const offeredHash = (saves: Saves): string | null => {
    const run = saves.run();
    return run.kind === 'ready' ? hashState(run.state) : null;
  };

  it('the one writer shows the wallet and the ride under the name the store\'s token names and goes on under that name: nothing is written under the plain name, and a page between pages after it shows what the one writer saved', async () => {
    const { store, web, token, saved, plain } = await leftStore();
    const door = haltingDoor(store.page().door);
    const one = createSaves({ door, rules });
    expect(await one.open()).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'ready' } });
    expect(one.account().gold).toBe(LEFT);
    expect(offeredHash(one)).toBe(saved);
    expect((await one.changeAccount((draft) => { draft.gold = AFTER; })).saved).toBe(true);
    // Every write of it went to the holder's names; the token and the plain name stand letter for letter.
    const wrote = door.keys().filter((key) => key === CLAIM_KEY || key.startsWith(ACCOUNT) || key.startsWith(RIDE));
    expect(wrote.length).toBeGreaterThan(0);
    expect(wrote.filter((key) => !key.startsWith(`${ACCOUNT}${token}.`) && !key.startsWith(`${RIDE}${token}.`))).toEqual([]);
    expect(store.kept.get(CLAIM_KEY)).toBe(token);
    expect(whole(store.kept).filter((line) => PLAIN.some((key) => line.startsWith(`${key}=`)))).toEqual(plain);
    // The browser gives its locks and its line again: the page between pages takes the profile as the one writer left it.
    const next = await openPage(store.page().door, web.tab());
    expect(next.saves.status()).toBe('saved');
    expect(next.saves.local()).toBe('loaded');
    expect(next.saves.account().gold).toBe(AFTER);
    expect(offeredHash(next.saves)).toBe(saved);
  }, LONG);

  it('Delete save by the one writer: no name of the account is left, and a launch of a page with one writer and of a page between pages is a first launch, not the deleted profile', async () => {
    const { store, web } = await leftStore();
    const one = createSaves({ door: store.page().door, rules });
    await one.open();
    expect((await one.deleteAll()).saved).toBe(true);
    expect([...store.kept.keys()].filter((key) => key.startsWith(ACCOUNT))).toEqual([]);
    expect(rideKeys(store.kept)).toEqual([]);
    expect(await createSaves({ door: store.page().door, rules }).open()).toMatchObject({ local: 'new', run: { kind: 'none' } });
    const next = await openPage(store.page().door, web.tab());
    expect(next.saves.status()).toBe('saved');
    expect(next.saves.local()).toBe('new');
    expect(next.saves.account().gold).not.toBe(LEFT);
    expect(next.saves.run().kind).toBe('none');
  }, LONG);

  it('the bound of it: where the holder the store names kept no account under its own name (a page of a build older than addendum 021), the one writer reads and writes the plain name, as it did', async () => {
    const store = ownCopies();
    const old = await oneWriter(store.page().door);
    expect((await old.saves.changeAccount((draft) => { draft.gold = LEFT; })).saved).toBe(true);
    const saved = hashState(old.sim.saved());
    // That older page's token: it names a page, and no account stands under its name.
    const older = '3-gone';
    store.kept.set(CLAIM_KEY, older);
    expect(accountsOf(store.kept, older)).toEqual([]);
    const door = haltingDoor(store.page().door);
    const one = createSaves({ door, rules });
    expect(await one.open()).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'ready' } });
    expect(one.account().gold).toBe(LEFT);
    expect(offeredHash(one)).toBe(saved);
    expect((await one.changeAccount((draft) => { draft.gold = AFTER; })).saved).toBe(true);
    expect(door.keys().filter((key) => key.startsWith(ACCOUNT)).every((key) => PLAIN.includes(key))).toBe(true);
    expect(tokenAccounts(store.kept)).toEqual([]);
    expect(store.kept.get(CLAIM_KEY)).toBe(older);
  }, LONG);
});
