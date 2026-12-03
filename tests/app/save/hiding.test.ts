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
import { LONG, REPLY_S, browser, openPage, rules, turn, within } from './web';
import type { Page, Web } from './web';

const firstLevel = `${levels[0]!.code!}.${levels[0]!.levels[0]!.level}`;
const firstMount = catalogue['Stable']!.order[0]!;
const settlement = (gold: number): Settlement => ({ level: firstLevel, route: 'cleared', gold, mountUsedId: firstMount, end: { route: 'cleared', bankedGold: gold } });
const whole = (kept: Map<string, string>): string[] => [...kept.entries()].map(([k, v]) => `${k}=${v}`).sort();
/** The keys of a store that hold a ride under a holder's token. */
const namesOf = (kept: Map<string, string>, token: string): string[] => [...kept.keys()].filter((key) => key.startsWith(`run.${token}.`)).sort();
const RIDE = 'run.';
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

/** The old tab rides and saves, and then runs no task. `before`: what it does last, in the task it falls silent in. */
async function oldTab(before?: (a: Page) => void): Promise<Pick<Taken, 'store' | 'web' | 'a' | 'aCopy' | 'aDoor' | 'aToken' | 'aSaved'>> {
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
  a.tab.freeze();
  return { store, web, a, aCopy, aDoor, aToken: aCopy.sees(CLAIM_KEY)!, aSaved };
}

/** A new tab on the same store: it reads only, asks for the profile, is not answered, and takes the claim when the time to reply is up. */
async function takeFrom(store: Store, web: Web, door = (copy: OwnCopy) => copy.door): Promise<{ page: Page; copy: OwnCopy; opened: Awaited<ReturnType<Page['saves']['takeOver']>> }> {
  const copy = store.page();
  const page = await openPage(door(copy), web.tab());
  expect(page.saves.status()).toBe('elsewhere');
  const taking = page.saves.takeOver();
  await turn();
  web.pass(REPLY_S);
  return { page, copy, opened: await within(taking) };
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

  /**
   * The middle page of (g): it takes the claim from the old tab and falls silent inside its own taking, after
   * the write of the copy. A newer page then takes the claim from it, rides on and saves.
   */
  async function cutInTaking(): Promise<{ old: Awaited<ReturnType<typeof oldTab>>; b: Page; bCopy: OwnCopy; bDoor: Halting; bTaking: Promise<unknown>; stalled: Promise<void> }> {
    const old = await oldTab();
    const bCopy = old.store.page();
    const bDoor = haltingDoor(bCopy.door);
    const b = await openPage(bDoor, old.web.tab());
    expect(b.saves.status()).toBe('elsewhere');
    const stalled = bDoor.stallAt((key) => key.startsWith(RIDE));
    const bTaking = b.saves.takeOver();
    await turn();
    old.web.pass(REPLY_S);
    await within(stalled);
    // The copy is written under the middle page's own name; the store still names the old tab.
    expect(old.store.kept.get(CLAIM_KEY)).toBe(old.aToken);
    return { old, b, bCopy, bDoor, bTaking, stalled };
  }
  async function newerPage(old: Awaited<ReturnType<typeof oldTab>>): Promise<{ c: Page; cToken: string; cSaved: string }> {
    const { page: c, copy: cCopy, opened } = await takeFrom(old.store, old.web);
    expect(opened).toMatchObject({ status: 'saved', run: { kind: 'ready' } });
    if (opened.run.kind !== 'ready') throw new Error('The newer page was offered no ride.');
    expect(hashState(opened.run.state)).toBe(hashState(old.aSaved));
    rideOffered(c, opened.run.state, old.a.steps);
    await c.ride(3);
    return { c, cToken: cCopy.sees(CLAIM_KEY)!, cSaved: await saveOnce(c, old.aSaved) };
  }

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
    await turn();
    old.web.pass(REPLY_S);
    await within(stalled);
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

  it('NOT STOPPED, rule 10 and line 5 (a), the measure: an account write of the old tab that the browser answered before the taking lands after it, on the account\'s one name. The new tab made no account write since: it loses the profile at its next one and a launch shows the old tab\'s account. It made one: the old tab\'s replaces it unseen. It made two or more: the old tab\'s is not the newest and changes nothing', async () => {
    for (const since of [0, 1, 2]) {
      let late: Promise<{ saved: boolean }> | null = null;
      // The old tab's last task: a change of its wallet. The browser answers that the claim is the page's; the page runs no task to hear it.
      const t = await taken((a) => { late = a.saves.changeAccount((draft) => { draft.gold = 50; }); });
      for (let i = 0; i < since; i++) expect((await t.b.saves.changeAccount((draft) => { draft.gold = 7 + i; })).saved).toBe(true);
      const wrote = t.aDoor.changes();
      await t.a.tab.wake();
      expect((await within(late!)).saved).toBe(true);
      expect(t.aDoor.changes()).toBe(wrote + 1);
      expect(t.aDoor.keys()[wrote]!.startsWith('account.')).toBe(true);
      // The new tab runs on and sees the store as it stands.
      t.bCopy.upToDate();
      const mine = since === 0 ? 2 : 7 + since - 1;
      expect(t.b.saves.account().gold).toBe(mine);
      if (since === 2) {
        // Not the newest record: the store's account is the new tab's, and its next write goes through.
        expect((await t.b.saves.changeAccount((draft) => { draft.gold = 11; })).saved).toBe(true);
        t.b.tab.end();
        expect((await launch(t.store, t.web)).page.saves.account().gold).toBe(11);
        continue;
      }
      if (since === 1) {
        // The same count, the same place: the new tab's record is replaced and nothing tells it. A page that ends now leaves the old tab's account.
        const ended = new Map(t.store.kept);
        const copy = ownCopies();
        for (const [key, text] of ended) copy.kept.set(key, text);
        expect((await launch(copy, browser())).page.saves.account().gold).toBe(50);
        // Its next account write stands over it again.
        expect((await t.b.saves.changeAccount((draft) => { draft.gold = 11; })).saved).toBe(true);
        expect(t.b.saves.status()).toBe('saved');
        t.b.tab.end();
        expect((await launch(t.store, t.web)).page.saves.account().gold).toBe(11);
        continue;
      }
      // No write since: the store moved under the new tab. Its next account write is refused, it reads only, and shows the old tab's wallet.
      expect((await t.b.saves.changeAccount((draft) => { draft.gold = 11; })).saved).toBe(false);
      await turn();
      expect(t.b.saves.status()).toBe('elsewhere');
      expect(t.b.saves.account().gold).toBe(50);
      t.b.tab.end();
      const next = await launch(t.store, t.web);
      expect(next.page.saves.account().gold).toBe(50);
      // The ride is the new tab's all the same: its name is the one the store's token names.
      expect(next.seen).toMatchObject({ status: 'saved', run: { kind: 'ready' } });
    }
  }, LONG);
});
