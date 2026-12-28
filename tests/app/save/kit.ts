// The kit of the save's tests: the save's settings as the plan writes them, stores that are slow, that
// fail or that cut a write short, and a ride of the first level on the game's own modules.
// No number of the game is typed here: the versions, the wallet's bound and every vector of the export code
// are read from the plan's own lines (game-plan/GAME-PLAN-settings.md, game-plan/GAME-PLAN-exact-rules.md,
// game-plan/model/check_settings_output.txt).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { settings } from '../../../src/data/index';
import type { Setting } from '../../../src/data/index';
import { SAVE_SETTING_NAMES, memoryDoor, readSaveRules } from '../../../src/app/save/index';
import type { SaveDoor, SaveRules } from '../../../src/app/save/index';
import { STEER_GRID, buildData, buildModules, createSim, firstRideStart, ticksOf } from '../../../src/sim/index';
import type { InputBody, Sim, StepReport } from '../../../src/sim/index';

const ROOT = join(import.meta.dirname, '..', '..', '..');
export const planFile = (rel: string): string => readFileSync(join(ROOT, rel), 'utf8');

function oneLine(rel: string, test: RegExp): RegExpExecArray {
  const hits = planFile(rel).split('\n').map((l) => test.exec(l)).filter((m): m is RegExpExecArray => m !== null);
  if (hits.length !== 1) throw new Error(`Expected one line of ${rel} to match ${String(test)}, found ${hits.length}.`);
  return hits[0]!;
}

/** The two versions as game-plan/GAME-PLAN-settings.md l.333 writes them, and the wallet's bound of exact-rules H10. */
export function planNumbers(): { accountVersion: number; runVersion: number; walletMax: number } {
  const versions = oneLine('game-plan/GAME-PLAN-settings.md', /`account_schema_version` = `(\d+)` and `run_schema_version` = `(\d+)`/);
  const bound = oneLine('game-plan/GAME-PLAN-exact-rules.md', /^H10\. The wallet's bound is seven digits, `([\d,]+)`/);
  return { accountVersion: Number(versions[1]), runVersion: Number(versions[2]), walletMax: Number(bound[1]!.replace(/,/g, '')) };
}

const ADDENDUM_012 = 'archive/pre-mvp/kit/addenda/012-sizes-and-lengths.md';
/** The old tab's time to reply, as kit/addenda/012-sizes-and-lengths.md writes it (The settings; rule 5). */
export function addendumReplyS(): number {
  // The name is the one the save's reader asks the data for: a reader that asks another name finds no line here.
  return Number(oneLine(ADDENDUM_012, new RegExp('^- `' + SAVE_SETTING_NAMES.takeOverReply + '` = ([\\d.]+) s$'))[1]);
}
/** The notice of an old tab that lost its claim and the notice's offer, as rule 5 of that addendum names them. */
export function addendumNotice(): { says: string; offers: string } {
  const m = oneLine(ADDENDUM_012, /^5\. Take over\..* it shows the notice `([^`]+)` with `([^`]+)`\./);
  return { says: m[1]!, offers: m[2]! };
}

const numberSetting = (value: number): Setting => ({ kind: 'number', raw: String(value), value, parsed: true });

/**
 * The data as the save's reader sees it, with the names src/data lacks today laid in from the plan's lines.
 * A name the data already holds is left as the data has it (and rules.test.ts holds it to the plan's line).
 */
export function planSource(): Record<string, Setting | undefined> {
  const plan = planNumbers();
  const lacking: Record<string, Setting> = {
    [SAVE_SETTING_NAMES.accountVersion]: numberSetting(plan.accountVersion),
    [SAVE_SETTING_NAMES.runVersion]: numberSetting(plan.runVersion),
    [SAVE_SETTING_NAMES.walletMax]: numberSetting(plan.walletMax),
    [SAVE_SETTING_NAMES.takeOverReply]: numberSetting(addendumReplyS()),
  };
  return { ...lacking, ...(settings as Record<string, Setting | undefined>) };
}

/** The save's settings, through the game's own reader. */
export function planRules(): SaveRules {
  return readSaveRules(planSource());
}

// ---------------------------------------------------------------------------------------------------
// The plan's vectors of the export code (the kept output of game-plan/model/check_settings.py, section 3).

const OUTPUT = 'game-plan/model/check_settings_output.txt';

export interface Vectors {
  /** The standard vector's text and its sum. */
  crcText: string;
  crcSum: number;
  /** The sample account's code and the length the plan states for it. */
  sample: string;
  sampleLength: number;
  /** The audit's pair: the code that passes the wrapper's checks and the one whose last bits were edited. */
  canonical: string;
  notCanonical: string;
  /** The land and the setting key the plan's check refuses. */
  unknownLand: string;
  unknownSetting: string;
  /** The versions the plan's check refuses, as it wrote them. */
  accountVersions: { lower: number; higher: number; text: string };
  runVersions: { lower: number; higher: number };
}

export function planVectors(): Vectors {
  const crc = oneLine(OUTPUT, /CRC32C standard vector \('([^']+)'\): (0x[0-9a-f]+) -> PASS/);
  const length = oneLine(OUTPUT, /Sample code length: (\d+) chars \| Round-trip decode: PASS/);
  const sample = oneLine(OUTPUT, /^\s*Sample code: (\S+)$/);
  const canonical = oneLine(OUTPUT, /Canonical transport check \((\S+)\): PASS/);
  const notCanonical = oneLine(OUTPUT, /Audit non-canonical trailing bits \((\S+)\): PASS/);
  const land = oneLine(OUTPUT, /Unknown land ID \((\w+)\): PASS/);
  const setting = oneLine(OUTPUT, /Unknown setting key \((\w+)\): PASS/);
  const accountVersion = (word: string): RegExpExecArray => oneLine(OUTPUT, new RegExp(`Wrong account_schema_version ${word} \\('?([^')]+)'?\\): PASS`));
  const runVersion = (word: string): RegExpExecArray => oneLine(OUTPUT, new RegExp(`Wrong run_schema_version ${word} \\((\\d+)\\): PASS`));
  return {
    crcText: crc[1]!,
    crcSum: Number(crc[2]),
    sample: sample[1]!,
    sampleLength: Number(length[1]),
    canonical: canonical[1]!,
    notCanonical: notCanonical[1]!,
    unknownLand: land[1]!,
    unknownSetting: setting[1]!,
    accountVersions: { lower: Number(accountVersion('lower')[1]), higher: Number(accountVersion('higher')[1]), text: accountVersion('string')[1]! },
    runVersions: { lower: Number(runVersion('lower')[1]), higher: Number(runVersion('higher')[1]) },
  };
}

// ---------------------------------------------------------------------------------------------------
// Stores behind the doorway.

/** A store that lives on when the page ends: the test keeps the map and opens a new save on it. */
export function lastingStore(): { kept: Map<string, string>; door(): SaveDoor } {
  const kept = new Map<string, string>();
  return { kept, door: () => memoryDoor(kept) };
}

/** One page's own copy of a store (kit/addenda/015-the-save-at-the-hiding.md, rule 9). */
export interface OwnCopy {
  /** The page's doorway: it reads its own copy alone; what it writes or removes reaches its copy and the store at once. */
  door: SaveDoor;
  /** The test says so: the page's copy is the store as it stands now. */
  upToDate(): void;
  /** What the page's copy holds of a key. */
  sees(key: string): string | null;
}

/**
 * A store in which every page has its own copy, brought up to date only when the test says so (addendum
 * 015, rule 9; The fact: "The store has no lock of its own", and a page that ran no task still reads the
 * store as it stood). A page's copy is the store as it stood when the page was made.
 */
export function ownCopies(): { kept: Map<string, string>; page(): OwnCopy } {
  const kept = new Map<string, string>();
  return {
    kept,
    page() {
      let mine = new Map(kept);
      return {
        door: {
          read: (key) => Promise.resolve(mine.get(key) ?? null),
          write: (key, text) => { mine.set(key, text); kept.set(key, text); return Promise.resolve(); },
          remove: (key) => { mine.delete(key); kept.delete(key); return Promise.resolve(); },
          names: () => Promise.resolve([...mine.keys()]),
        },
        upToDate() { mine = new Map(kept); },
        sees: (key) => mine.get(key) ?? null,
      };
    },
  };
}

/**
 * A doorway whose page can be stopped at one of its own writes or removals. `cutAfter(n)`: the page is gone
 * once its n-th write or removal from now has reached the store: nothing it asks after that is answered
 * (`cut` says when). `stallAt(which)`: the first write or removal `which` names reaches the store and its
 * answer waits (`stalled` says when) until `go`. `changes` and `keys`: how many writes and removals reached
 * the store through it, and their keys in order.
 */
export function haltingDoor(inner: SaveDoor): SaveDoor & { cutAfter(n: number): Promise<void>; stallAt(which: (key: string) => boolean): Promise<void>; go(): void; changes(): number; keys(): string[] } {
  let left: number | null = null;
  let gone = false;
  let told: (() => void) | null = null;
  let stall: ((key: string) => boolean) | null = null;
  let stalled: (() => void) | null = null;
  let go: (() => void) | null = null;
  let changes = 0;
  const keys: string[] = [];
  const never = <T>(): Promise<T> => new Promise<T>(() => undefined);
  const change = async (key: string, work: () => Promise<void>): Promise<void> => {
    if (gone) return never();
    await work();
    changes += 1;
    keys.push(key);
    if (left !== null && --left === 0) {
      gone = true;
      told?.();
      return never();
    }
    if (stall !== null && stall(key)) {
      stall = null;
      const wait = new Promise<void>((done) => { go = done; });
      stalled?.();
      await wait;
    }
  };
  return {
    read: (key) => (gone ? never() : inner.read(key)),
    write: (key, text) => change(key, () => inner.write(key, text)),
    remove: (key) => change(key, () => inner.remove(key)),
    ...(inner.names === undefined ? {} : { names: () => (gone ? never<string[]>() : inner.names!()) }),
    cutAfter(n) {
      left = n;
      return new Promise<void>((done) => { told = done; });
    },
    stallAt(which) {
      stall = which;
      return new Promise<void>((done) => { stalled = done; });
    },
    go() { go?.(); go = null; },
    changes: () => changes,
    keys: () => [...keys],
  };
}

/** A slow store: every answer comes a turn of the machine's timer later, and the calls are counted. */
export function slowDoor(inner: SaveDoor, log: string[] = []): SaveDoor {
  const later = <T>(what: string, work: () => Promise<T>): Promise<T> =>
    new Promise<T>((resolve, reject) => {
      setTimeout(() => {
        log.push(what);
        work().then(resolve, reject);
      }, 1);
    });
  return {
    read: (key) => later(`read ${key}`, () => inner.read(key)),
    write: (key, text) => later(`write ${key}`, () => inner.write(key, text)),
    remove: (key) => later(`remove ${key}`, () => inner.remove(key)),
  };
}

/** A store whose writes can be made to fail, or to cut a text short and then fail, while a switch is set. */
export function faultyDoor(inner: SaveDoor): SaveDoor & { failWrites: boolean; cutWrites: boolean; failReads: boolean } {
  const door = {
    failWrites: false,
    cutWrites: false,
    failReads: false,
    read(key: string): Promise<string | null> {
      return door.failReads ? Promise.reject(new Error('the store does not answer')) : inner.read(key);
    },
    async write(key: string, text: string): Promise<void> {
      if (door.cutWrites) {
        await inner.write(key, text.slice(0, Math.floor(text.length / 2)));
        throw new Error('the write was cut short');
      }
      if (door.failWrites) throw new Error('the store is full');
      await inner.write(key, text);
    },
    remove(key: string): Promise<void> {
      return door.failWrites ? Promise.reject(new Error('the store is full')) : inner.remove(key);
    },
  };
  return door;
}

// ---------------------------------------------------------------------------------------------------
// A ride of the first level on the game's own modules.

export const data = buildData();
/** A seed of the tests: no number of the game. */
export const SEED = 20261203;
/** A stretch of live play past which the rules have made a checkpoint of their own: run_checkpoint_s of ticks. */
export const STRETCH = ticksOf(data.number('run_checkpoint_s'));

export function newRide(seed: number = SEED): Sim {
  return createSim(firstRideStart(data), seed, 'computer', buildModules(), { data });
}

/** The steering of the test's rider at a step: a slow turn, so that every step leaves its mark on the state. */
export function steerAt(step: number): InputBody[] {
  const legs: InputBody[] = [{ type: 'steer', x: STEER_GRID, y: 0 }, { type: 'steer', x: 0, y: STEER_GRID }, { type: 'steer', x: -STEER_GRID, y: 0 }, { type: 'steer', x: 0, y: -STEER_GRID }];
  const every = Math.max(1, Math.floor(STRETCH / legs.length));
  return step % every === 0 ? [legs[(step / every) % legs.length]!] : [];
}

/** The answer to an open hand, chest or prompt, from the state alone (as the integration bed's rider answers). */
function answer(sim: Sim): InputBody[] | null {
  const overlay = sim.state.run.overlay;
  if (overlay === null) return null;
  if (sim.state.run.gateTick < overlay.inputFrom) return [];
  if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
  if (overlay.kind === 'chest') return overlay.stage === 'choice' ? [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }] : [{ type: 'prompt', prompt: 'chestCollect' }];
  if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
  return overlay.cards.length === 0 ? [{ type: 'skip' }] : [{ type: 'pick', position: 0 }];
}

/**
 * Step a ride on from a step's number; gives every report. The inputs depend on the step's number and on
 * the state alone, so a ride taken up again at a step is given what the ride that never stopped was given.
 */
export function rideOn(sim: Sim, from: number, steps: number, each?: (report: StepReport, step: number) => void): void {
  for (let step = from; step < from + steps; step++) {
    const report = sim.step(answer(sim) ?? steerAt(step));
    each?.(report, step);
  }
}
