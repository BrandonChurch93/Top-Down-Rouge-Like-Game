// The stand-in of one browser for the save's tests: its locks, its channel and its pages' timers (the parts
// src/app/save/claim.ts names as WebLocks and WebChannel), a page's view of a store, and a page of the game
// on a tab. tests/app/save/tabs.test.ts and tests/app/save/hiding.test.ts ride on it;
// tests/app/save/page-check.mjs drives the same on real tabs.
import { createSaves, webClaim, webLine } from '../../../src/app/save/index';
import type { ClaimEvent, PageTimer, SaveDoor, SaveRules, Saves, TabLine, WebChannel, WebLocks, WriterClaim } from '../../../src/app/save/index';
import type { Sim } from '../../../src/sim/index';
import { SEED, newRide, planRules, rideOn } from './kit';

export const rules = planRules();
/** The old tab's time to reply (kit/addenda/012-sizes-and-lengths.md, rule 5), as the save's own reader gives it. */
export const REPLY_S = rules.takeOverReplyS!;
/** The time limit of a test that rides the real loop, in ms: a limit of the tests, no number of the game. */
export const LONG = 240_000;
export const CLAIM = 'dusk-knight-test';

/** A turn of the machine's timer: what one page said has reached the others. */
export const turn = (): Promise<void> => new Promise((done) => { setTimeout(done, 0); });
/** A Take over of these tests answers at once or not at all: one that does not answer fails its test here, and hangs nothing. */
const ANSWER_MS = 5_000;
export function within<T>(answer: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('the Take over did not answer')), ANSWER_MS); });
  return Promise.race([answer, late]).finally(() => clearTimeout(timer));
}

/**
 * Turns of the machine's timer until a thing holds: what a page asks of the browser is answered a turn
 * later, each asking. One that never holds fails its test here, and hangs nothing.
 */
const TURNS = 200;
export async function until(holds: () => boolean, what: string): Promise<void> {
  for (let i = 0; i < TURNS; i++) {
    if (holds()) return;
    await turn();
  }
  throw new Error(`It never came: ${what}.`);
}

export interface Tab {
  tabs: { claim: WriterClaim; line: TabLine; timer: PageTimer };
  /** The page is gone: the browser takes its claim back and it hears nothing more. */
  end(): void;
  /** The page is suspended: it holds what it held and hears nothing while it sleeps. */
  sleep(): void;
  /** The page is frozen (addendum 012, The fact: "it cannot run any tasks"): what the line and the browser have to tell it waits. */
  freeze(): void;
  /**
   * The frozen page runs again: it hears, in their order, what was said on the line and what the browser had
   * to tell it. Through these tasks it still reads the store as it stood when it was frozen (MEASURED,
   * src/app/save/claim.ts, `heard`: the word on the line and, in the page check, the word of the taking); in
   * what the browser tells it after, an answer among it, as it is.
   */
  wake(): Promise<void>;
  /** This page's view of a store: the store itself, but for a frozen page (see `wake`). What the page writes reaches the store at once. */
  sees(kept: Map<string, string>): SaveDoor;
  /**
   * The wrong order, forced (src/app/save/claim.ts, `heard`: "No rule of the browser promises that order"):
   * from here on the browser's word that this page's claim was taken, and the store's news, do not reach the
   * page: it reads the store as it stands now, through every task and after every answer of the browser,
   * until `news`. What it asks of the browser's locks is still answered as it is.
   */
  holdNews(): void;
  /** The held word of the taking and the store's news reach the page. */
  news(): void;
}

/**
 * A Take over's waits run out, one after the other, each when the page has asked its timer for it: the old
 * tab's time to reply and, where the holder before can still say the count of its last account write and
 * says none, the taker's own count of the same length (kit/addenda/021-the-account-at-a-taking.md, rule 3:
 * "A Take over can so last that time twice at worst"). The answer of the Take over.
 */
export async function unanswered<T>(web: Web, taking: Promise<T>): Promise<T> {
  let answered = false;
  const done = taking.then((got) => { answered = true; return got; }, (e: unknown) => { answered = true; throw e; });
  done.catch(() => undefined);
  await turn();
  const first = web.timed().length;
  web.pass(REPLY_S);
  await until(() => answered || web.timed().length > first, 'the Take over\'s answer, or the taker\'s own count');
  if (!answered) web.pass(REPLY_S);
  return within(done);
}

export interface Web {
  tab(): Tab;
  holder(): number | null;
  /** Every lock the browser holds, as `name=page`, in order of name. */
  locks(): string[];
  /** How often a page asked for the lock at all. */
  asked(): number;
  /** How often a page took the lock from its holder. */
  taken(): number;
  /** The times in seconds every page asked its timer to count, in order. A timer of no length counts nothing: see `looked`. */
  timed(): number[];
  /** How often a page asked its timer for its next turn (a timer of no length). */
  looked(): number;
  /** The pages' timers run on by so many seconds. */
  pass(seconds: number): void;
}

/** The locks, the channel and the timers of one browser, as its pages see them. */
export function browser(): Web {
  /** The browser's locks by name: who holds each, and who waits for it. */
  interface Held { page: number; lost: () => void }
  interface Lock { held: Held | null; waiting: Array<{ page: number; grant: () => void }> }
  const all = new Map<string, Lock>();
  const lockOf = (name: string): Lock => {
    let lock = all.get(name);
    if (lock === undefined) { lock = { held: null, waiting: [] }; all.set(name, lock); }
    return lock;
  };
  /** Pages whose word of a taking and whose store's news are held back, with the words held. */
  const unheard = new Map<number, Array<() => void>>();
  const ears: Array<{ page: number; listener: (event: { data: unknown }) => void }> = [];
  const deaf = new Set<number>();
  const frozen = new Map<number, Array<() => void>>();
  /** The stores a page looks at, and what a frozen page still reads of them. */
  const stores = new Map<number, Array<Map<string, string>>>();
  const stale = new Map<number, Map<Map<string, string>, Map<string, string>>>();
  const timers: Array<{ at: number; then: () => void; live: boolean }> = [];
  const timed: number[] = [];
  let now = 0;
  let pages = 0;
  let asked = 0;
  let taken = 0;
  let looked = 0;
  const next = (lock: Lock): void => {
    if (lock.held === null) lock.waiting.shift()?.grant();
  };
  /** What the browser's locks hold, as the browser answers it: of every lock held, its name and its page. */
  const answerNow = (): unknown => ({
    held: [...all].filter(([, lock]) => lock.held !== null).map(([name, lock]) => ({ name, mode: 'exclusive', clientId: `page-${lock.held!.page}` })),
    pending: [],
  });
  /** What the browser tells a page reaches it when it runs. */
  const tell = (page: number, word: () => void): void => {
    const later = frozen.get(page);
    if (later === undefined) word();
    else later.push(word);
  };
  return {
    holder: () => lockOf(CLAIM).held?.page ?? null,
    locks: () => [...all].filter(([, lock]) => lock.held !== null).map(([name, lock]) => `${name}=${lock.held!.page}`).sort(),
    asked: () => asked,
    taken: () => taken,
    timed: () => [...timed],
    looked: () => looked,
    pass(seconds) {
      now += seconds;
      for (const timer of timers) {
        if (!timer.live || timer.at > now) continue;
        timer.live = false;
        timer.then();
      }
    },
    tab() {
      const page = pages++;
      const locks: WebLocks = {
        request(name, options, callback) {
          // (`asked` counts the askings for the claim; a page's own lock, by which it knows itself, is none.)
          if (name === CLAIM) asked += 1;
          const lock = lockOf(name);
          return new Promise((resolve, reject) => {
            const grant = (): void => {
              const mine = { page, lost: () => reject(new Error('the lock was taken by another page')) };
              lock.held = mine;
              callback(mine).then(() => {
                if (lock.held === mine) {
                  lock.held = null;
                  next(lock);
                }
                resolve(undefined);
              }, reject);
            };
            // (query, below, is the browser's answer to a page: a turn later, after what it had to tell before.)
            if (options.steal === true) {
              // The browser's way for a holder that no longer responds: the lock is the asker's at once, and
              // the page that held it is told when it runs.
              // The asker's callback runs a turn later, as the browser's does, after the queue's own answers.
              taken += 1;
              const old = lock.held;
              lock.held = { page, lost: () => undefined };
              if (old !== null) {
                const held = unheard.get(old.page);
                if (held === undefined) tell(old.page, old.lost);
                else held.push(old.lost);
              }
              setTimeout(grant, 0);
              return;
            }
            if (lock.held === null) return grant();
            if (options.ifAvailable === true) return void callback(null).then(resolve, reject);
            const ask = { page, grant };
            lock.waiting.push(ask);
            options.signal?.addEventListener('abort', () => {
              if (!lock.waiting.includes(ask)) return;
              lock.waiting = lock.waiting.filter((w) => w !== ask);
              reject(new Error('the wait was left'));
            });
          });
        },
        // The browser answers what its locks hold when the question reaches it; the page hears it when it runs.
        query: () => new Promise((answer) => { setTimeout(() => { const now = answerNow(); tell(page, () => answer(now)); }, 0); }),
      };
      const channel: WebChannel = {
        postMessage(message) {
          for (const ear of ears) {
            if (ear.page === page || deaf.has(ear.page)) continue;
            // A frozen page hears the word when it runs again; every other a turn later.
            const later = frozen.get(ear.page);
            if (later === undefined) setTimeout(() => ear.listener({ data: message }), 0);
            else later.push(() => ear.listener({ data: message }));
          }
        },
        addEventListener(_type, listener) {
          ears.push({ page, listener });
        },
      };
      const timer: PageTimer = (seconds, then) => {
        if (seconds === 0) {
          // The page's next turn, as the browser's own timer of no length gives it: when the page runs.
          looked += 1;
          const turned = { live: true };
          setTimeout(() => tell(page, () => { if (turned.live) then(); }), 0);
          return () => { turned.live = false; };
        }
        timed.push(seconds);
        const mine = { at: now + seconds, then, live: true };
        timers.push(mine);
        return () => { mine.live = false; };
      };
      return {
        tabs: { claim: webClaim(locks, CLAIM, timer), line: webLine(channel), timer },
        end() {
          deaf.add(page);
          for (const lock of all.values()) {
            lock.waiting = lock.waiting.filter((w) => w.page !== page);
            if (lock.held !== null && lock.held.page === page) {
              lock.held = null;
              next(lock);
            }
          }
        },
        sleep() {
          deaf.add(page);
        },
        freeze() {
          if (frozen.has(page)) return;
          frozen.set(page, []);
          stale.set(page, new Map((stores.get(page) ?? []).map((kept) => [kept, new Map(kept)])));
        },
        async wake() {
          const later = frozen.get(page) ?? [];
          // The row that waited is told task by task, each to its end, and the page reads the old store
          // through all of it: the store's own news stands behind it. What is told meanwhile joins the row;
          // each word is a task of its own, as an answer of the browser is.
          const waited = later.length;
          for (let i = 0; i < later.length; i++) {
            later[i]!();
            await turn();
            if (i === waited - 1 && !unheard.has(page)) stale.delete(page);
          }
          frozen.delete(page);
          if (!unheard.has(page)) stale.delete(page);
        },
        holdNews() {
          if (unheard.has(page)) return;
          unheard.set(page, []);
          if (!stale.has(page)) stale.set(page, new Map((stores.get(page) ?? []).map((kept) => [kept, new Map(kept)])));
        },
        news() {
          const held = unheard.get(page) ?? [];
          unheard.delete(page);
          if (!frozen.has(page)) stale.delete(page);
          for (const word of held) tell(page, word);
        },
        sees(kept) {
          stores.set(page, [...(stores.get(page) ?? []), kept]);
          const old = (): Map<string, string> | undefined => stale.get(page)?.get(kept);
          return {
            read: async (key) => (old() ?? kept).get(key) ?? null,
            write: async (key, text) => { old()?.set(key, text); kept.set(key, text); },
            remove: async (key) => { old()?.delete(key); kept.delete(key); },
          };
        },
      };
    },
  };
}

/** A page of the game on a tab: a save, a ride, and the app's part between them. */
export interface Page {
  saves: Saves;
  tab: Tab;
  sim: Sim | null;
  steps: number;
  events: ClaimEvent[];
  begin(): Promise<void>;
  ride(steps: number): Promise<void>;
}

export async function openPage(door: SaveDoor, tab: Tab, under: SaveRules = rules): Promise<Page> {
  const saves = createSaves({ door, rules: under, tabs: tab.tabs });
  const page: Page = {
    saves,
    tab,
    sim: null,
    steps: 0,
    events: [],
    async begin() {
      page.sim = newRide(SEED + saves.rides());
      await saves.beginRun(page.sim.saved());
    },
    async ride(steps) {
      const sim = page.sim!;
      const waits: Promise<unknown>[] = [];
      rideOn(sim, page.steps, steps, (report) => {
        if (report.checkpoints.length > 0) waits.push(saves.checkpoint(sim.saved(), report.checkpoints[report.checkpoints.length - 1]!.why));
      });
      page.steps += steps;
      await Promise.all(waits);
    },
  };
  // The app's part when the profile goes to another page: pause the ride and, while it may, give its checkpoint.
  saves.onClaim(async (event) => {
    page.events.push(event);
    if (page.sim === null) return;
    const report = page.sim.step([{ type: 'background' }]);
    page.steps += 1;
    const made = report.checkpoints[report.checkpoints.length - 1];
    if (event === 'asked') await saves.checkpoint(page.sim.saved(), made === undefined ? 'background' : made.why);
  });
  await saves.open();
  return page;
}
