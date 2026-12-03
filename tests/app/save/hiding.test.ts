// kit/addenda/015-the-save-at-the-hiding.md, rule 9: "Tests owed, each with a red control, on a store in
// which every page has its own copy that is brought up to date only when the test says so." The seven are
// here by their letters, (a) to (g), with what stands beside them: the rule's own sentences on the hiding
// (rule 1), on the names (rules 2 to 5) and on what is left open (rule 10, and the token's own write).
// The store is ./kit's `ownCopies`; the browser is ./web's stand-in; tests/app/save/page-check.mjs drives
// the same on real tabs. The red controls are named in work/reports/scaffold_builder.md (SAVES 11).
import { describe, expect, it } from 'vitest';
import type { Settlement } from '../../../src/app/save/index';
import { catalogue, levels } from '../../../src/data/index';
import { buildModules, hashState, resumeSim } from '../../../src/sim/index';
import type { State } from '../../../src/sim/index';
import { STRETCH, data, haltingDoor, ownCopies } from './kit';
import type { OwnCopy } from './kit';
import { LONG, REPLY_S, browser, openPage, turn, within } from './web';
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
