// The page of tests/app/save/page-check.mjs: the save on the browser's own storage, with a ride of the
// first level on the game's own modules. It draws nothing. The command gives it the save's settings that
// src/data lacks today (read by the command from the plan's lines); every other is read from src/data.
import { createSaves, pageStore, pageTabs, readSaveRules, watchPageHidden, webDoor } from '../../../../src/app/save/index';
import type { ClaimEvent, Opened, SaveRules, Saves } from '../../../../src/app/save/index';
import { settings } from '../../../../src/data/index';
import type { Setting } from '../../../../src/data/index';
import { STEER_GRID, buildData, buildModules, createSim, firstRideStart, hashState, resumeSim, ticksOf } from '../../../../src/sim/index';
import type { InputBody, Sim } from '../../../../src/sim/index';

const data = buildData();
const STRETCH = ticksOf(data.number('run_checkpoint_s'));
const PREFIX = 'dusk-knight.save-check.';
/** The name of the claim and of the line between this check's tabs. */
const CLAIM = PREFIX + 'claim';

function steerAt(step: number): InputBody[] {
  const legs: InputBody[] = [{ type: 'steer', x: STEER_GRID, y: 0 }, { type: 'steer', x: 0, y: STEER_GRID }, { type: 'steer', x: -STEER_GRID, y: 0 }, { type: 'steer', x: 0, y: -STEER_GRID }];
  const every = Math.max(1, Math.floor(STRETCH / legs.length));
  return step % every === 0 ? [legs[(step / every) % legs.length]!] : [];
}

function answer(sim: Sim): InputBody[] | null {
  const overlay = sim.state.run.overlay;
  if (overlay === null) return null;
  if (sim.state.run.gateTick < overlay.inputFrom) return [];
  if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
  if (overlay.kind === 'chest') return overlay.stage === 'choice' ? [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }] : [{ type: 'prompt', prompt: 'chestCollect' }];
  if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
  return overlay.cards.length === 0 ? [{ type: 'skip' }] : [{ type: 'pick', position: 0 }];
}

let rules: SaveRules;
let saves: Saves;
let sim: Sim | null = null;
let steps = 0;
let keptAt = 0;
let stopWatch: (() => void) | null = null;
let tabs: ReturnType<typeof pageTabs> = null;
let events: ClaimEvent[] = [];

type Shown = Opened & { hash: string | null; tick: number | null; paused: boolean | null };
/** What the save answered, with the ride it offers taken up by the rules; the state itself stays in the page. */
function shown(opened: Opened): Shown {
  sim = opened.run.kind === 'ready' ? resumeSim(opened.run.state, buildModules(), { data }) : null;
  return { ...opened, run: opened.run.kind === 'ready' ? { ...opened.run, state: undefined as never } : opened.run, hash: sim?.hash() ?? null, tick: sim?.state.clock.tick ?? null, paused: sim === null ? null : sim.state.run.pause !== null };
}

function ride(count: number, save: boolean): void {
  for (let i = 0; i < count; i++) {
    const report = sim!.step(answer(sim!) ?? steerAt(steps));
    steps += 1;
    if (save && report.checkpoints.length > 0) {
      void saves.checkpoint(sim!.saved(), report.checkpoints[report.checkpoints.length - 1]!.why);
      keptAt = steps;
    }
  }
}

const check = {
  stretch: STRETCH,
  /** Open the save on the page's own storage. `lacking`: the names src/data lacks, by name; `later`: both versions one higher, with migrators. */
  async open(lacking: Record<string, number>, later = false): Promise<Shown> {
    const source: Record<string, Setting | undefined> = { ...(settings as Record<string, Setting | undefined>) };
    for (const [name, value] of Object.entries(lacking)) if (source[name] === undefined) source[name] = { kind: 'number', raw: String(value), value, parsed: true };
    rules = readSaveRules(source);
    if (later) {
      const [a, r] = [rules.accountVersion, rules.runVersion];
      rules = { ...rules, accountVersion: a + 1, runVersion: r + 1, accountMigrators: { [a]: (old) => ({ ...old, account_schema_version: a + 1 }) }, runMigrators: { [r]: (old) => ({ ...old, run_schema_version: r + 1 }) } };
    }
    const store = pageStore();
    if (store === null) throw new Error('This page has no storage.');
    // One save a page: the save made before lets its claim go. The claim is the browser's own (pageTabs).
    tabs?.close();
    tabs = pageTabs(CLAIM);
    if (tabs === null) throw new Error('This page has no locks or no channel between tabs.');
    events = [];
    saves = createSaves({ door: webDoor(store, PREFIX), rules, tabs });
    // The app's part when the profile goes to another tab: pause the ride and, while it may, give its checkpoint.
    saves.onClaim(async (event) => {
      events.push(event);
      if (sim === null || sim.state.run.pause !== null) return;
      const report = sim.step([{ type: 'background' }]);
      steps += 1;
      const made = report.checkpoints[report.checkpoints.length - 1];
      if (event === 'asked') await saves.checkpoint(sim.saved(), made === undefined ? 'background' : made.why);
    });
    return shown(await saves.open());
  },
  /** The deliberate Take over of a tab that reads only. */
  async takeOver(): Promise<Shown> {
    return shown(await saves.takeOver());
  },
  /** What this tab was told of its claim. */
  events: (): ClaimEvent[] => events,
  /** A click of this tab on its ride: the rules' state handed through the doorway. */
  async click(): Promise<boolean> {
    return sim === null ? false : (await saves.checkpoint(sim.saved(), 'pick')).saved;
  },
  /** The page goes out of sight, as `watch` hands it on: the rules' `background`, then the save's `leave`. */
  async leave(): Promise<boolean> {
    if (sim === null) return false;
    const report = sim.step([{ type: 'background' }]);
    steps += 1;
    const made = report.checkpoints[report.checkpoints.length - 1];
    return (await saves.leave(sim.saved(), made === undefined ? 'background' : made.why)).saved;
  },
  async begin(seed: number): Promise<{ saved: boolean; runId: string }> {
    sim = createSim(firstRideStart(data), seed, 'computer', buildModules(), { data });
    steps = 0;
    keptAt = 0;
    return saves.beginRun(sim.saved());
  },
  /** Ride on, saving at the rules' checkpoints. Gives where the ride and its last kept checkpoint stand. */
  ride(count: number): { steps: number; keptAt: number; tick: number; keptTick: number; keptHash: string; hash: string } {
    ride(count, true);
    return { steps, keptAt, tick: sim!.state.clock.tick, keptTick: sim!.saved().clock.tick, keptHash: hashState(sim!.saved()), hash: sim!.hash() };
  },
  /** Take the count of steps from where the last page's checkpoint stood. */
  from(step: number): void { steps = step; },
  resume(): void { sim!.step([{ type: 'resume' }]); steps += 1; },
  /** A ride that never stopped, to a step: its hash. `backgroundAt`: the step at which it was given `background` and then `resume`. */
  never(seed: number, to: number, backgroundAt: number | null = null): string {
    const other = createSim(firstRideStart(data), seed, 'computer', buildModules(), { data });
    for (let step = 0; step < to; step++) {
      if (step === backgroundAt) other.step([{ type: 'background' }]);
      else if (backgroundAt !== null && step === backgroundAt + 1) other.step([{ type: 'resume' }]);
      else other.step(answer(other) ?? steerAt(step));
    }
    return other.hash();
  },
  /** Listen for the page going out of sight, as the app will. */
  watch(): void {
    stopWatch?.();
    stopWatch = watchPageHidden({
      hidden: () => document.hidden,
      document,
      window,
      pause() {
        if (sim === null || sim.state.run.pause !== null) return null;
        const report = sim.step([{ type: 'background' }]);
        steps += 1;
        const made = report.checkpoints[report.checkpoints.length - 1];
        return { state: sim.saved(), why: made === undefined ? 'background' : made.why };
      },
      save: (state, why) => saves.leave(state, why),
    });
  },
  state(): { steps: number; hash: string | null; paused: boolean | null; status: string; gold: number; rides: number } {
    return { steps, hash: sim?.hash() ?? null, paused: sim === null ? null : sim.state.run.pause !== null, status: saves.status(), gold: saves.account().gold, rides: saves.rides() };
  },
  async gold(amount: number): Promise<boolean> { return (await saves.changeAccount((draft) => { draft.gold = amount; })).saved; },
  exportCode: (): string => saves.exportCode(),
  preview: (code: string) => saves.previewCode(code),
  confirm: (code: string) => saves.confirmImport(code),
  deleteAll: () => saves.deleteAll(),
  /** The page's loop has thrown, as the app will say it (src/app/save/saves.ts, `halt`). */
  halt: (): void => saves.halt(),
  keys(): Record<string, number> {
    const out: Record<string, number> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)!;
      out[key] = localStorage.getItem(key)!.length;
    }
    return out;
  },
};

declare global {
  interface Window { saveCheck: typeof check }
}
window.saveCheck = check;
