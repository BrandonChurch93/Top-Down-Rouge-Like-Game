// How a test of tests/data that rides a whole level asks the account of the knight's own health, shared by
// first-level-end-in-play.test.ts and three-fight-level-in-play.test.ts. No ride of its own: a test lets a
// KnightWatch stand at every step of its ride (before() ahead of the step, after(events) behind it) and
// hands askKnight what the watch kept.
//
// THE PLAN:
//   game-plan/BALANCE-build.md l.41, Incoming damage: "`after_armour = max(raw x armour_floor_share, raw -
//     (p_armour + Barding))`; for a Crushing attack return `min(after_armour, max_HP x crushing_cap_share)`";
//     "`armour_cap` = 8.0 HP flat"; game-plan/BALANCE.md l.74, `armour_floor_share`: "a hit never does less
//     than half its size"; l.75, `crushing_cap_share`: "No single hit takes more than 60% of the knight's
//     maximum health".
//   BALANCE-build.md l.40, Max health and regen: "`max_HP = knight_health x (1 + p_health + Heart max HP)`";
//     "When max HP rises, raise current HP by the same HP delta, without overflow. Regen adds after damage
//     and healing events for the tick and never exceeds missing HP"; "`max_health_mult_cap` = 2.00 x;
//     `regen_cap_per_s` = 1.00 HP/s".
//   BALANCE-build.md l.192, "`mutation_heal_cap_per_s` | 0.25 HP per rolling 1.00 s | Combined heal from
//     mutations, not regen, food, cards or weapon heal."; l.193, "`kill_heal_cap_per_s` | 0.15 HP per rolling
//     1.00 s | Combined per-kill weapon heals, not Halo."
//   BALANCE.md l.77, `food_heal`: "Health it gives back."; the setting `full_build_heal`, a share of his
//     maximum health.
//   The contract, src/sim/contract/types.ts (RunStart.keptAlive): "while it is on a hit lands, is counted and
//     is sent as it is ... but the knight's health never falls under 1".
//
// WHAT IS ASKED (askKnight), of every step of the ride:
//   1. each hit told (the event `riderHit`) takes of what it carries (`raw`) what the plan's formula gives
//      on the Armour and the maximum health his build holds on that step, and no hit takes under nothing;
//   2. his health after the step is his health before it, less what each hit took and more what each heal
//      gave (the event `riderHealed`), in the order told; with the start's keptAlive a hit leaves him no
//      lower than the contract's floor (or where he stood, if lower); a maximum that rose raised his health
//      by as much; what is left over is the regeneration of one step at the most, and nothing where his
//      build holds none: so his health moves by nothing the loop does not tell;
//   3. no heal gives more than he lacked; his health never stands over his maximum, and with keptAlive never
//      at nothing; his maximum stands from `knight_health` to `knight_health` x `max_health_mult_cap`, his
//      Armour within `armour_cap`, his regeneration within `regen_cap_per_s`;
//   4. the heals by their source: a mutation's (the id the weapons module gives a mutation's line) add up
//      to no more than `mutation_heal_cap_per_s` over the plan's rolling window, ending at each of them; a
//      carried weapon's to no more than `kill_heal_cap_per_s` so; food's each to no more than `food_heal`;
//      the full build's to no more than `full_build_heal` of his maximum. A heal of another source stops
//      the ask by name.
// The file stops by name where BALANCE-build.md no longer writes the two formulas of a hit in code marks, or
// no longer gives a cap's rolling window on its row, or the contract no longer names the floor.
//
// NOT asked: a hit turned away before it lands (a block, the safety: no event tells one; the safety is
// tests/data/rider-hit-push-in-play.test.ts's); how much a mutation or a weapon asks to heal under its cap;
// the Revive (a ride kept alive meets none); the parts of his Armour and his maximum (the build's own tests).
// No number of the game is typed.
import { readFileSync } from 'node:fs';
import { expect } from 'vitest';
import { settings } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';
import type { SimEvent, State } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { PICKUP } from '../../src/sim/field/index';
import { mutationId } from '../../src/sim/weapons/frame';

const S = settings as unknown as Record<string, { value: unknown } | undefined>;
const PROVENANCE = settingsProvenance as unknown as Record<string, { file: string; also?: { file: string }[] } | undefined>;
const BUILD_FILE = 'game-plan/BALANCE-build.md';
const CONTRACT_FILE = 'src/sim/contract/types.ts';
/** The plan's two formulas of a hit, as BALANCE-build.md writes them in code marks. */
const AFTER_ARMOUR = '`after_armour = max(raw x armour_floor_share, raw - (p_armour + Barding))`';
const CRUSHING = '`min(after_armour, max_HP x crushing_cap_share)`';
/** The class the second formula is of ("for a Crushing attack"). */
const CRUSHING_CLASS = 'Crushing';
/** The contract's words for the floor of a ride kept alive, with the place of its number. */
const FLOOR_WORDS = /the knight's health never falls under (\d+(?:\.\d+)?),/;
/** The plan's words for a cap's window on the cap's own row. */
const WINDOW_WORDS = /per rolling (\d+(?:\.\d+)?) s\b/;
const MUTATION_CAP = 'mutation_heal_cap_per_s';
const KILL_CAP = 'kill_heal_cap_per_s';
const FULL_BUILD = 'full_build_heal';
const FOOD = 'food_heal';
/** How near a number stands to what is asked, in health: for the order sums are taken in. */
const NEAR = 1e-9;

/** One hit or one heal as its event tells it. */
export type Told = { kind: 'hit'; class: string; raw: number; taken: number; attack: string } | { kind: 'heal'; amount: number; source: string };

/** One step of the ride on which his health, his maximum or an event of his health moved. */
export interface KnightStep {
  tick: number;
  hpBefore: number; hpAfter: number;
  maxBefore: number; maxAfter: number;
  /** His build's Armour and regeneration a second, as the step left them. */
  armour: number; regenPerS: number;
  /** The weapons his build carried after the step. */
  weapons: readonly string[];
  told: Told[];
}

/** Keeps every step that touched the knight's health, and his state at the first step. */
export class KnightWatch {
  readonly steps: KnightStep[] = [];
  /** Steps on which nothing of his health moved. */
  quiet = 0;
  readonly first: { hp: number; max: number; derivedMax: number };
  private hp = 0;
  private max = 0;
  constructor(private readonly state: State) {
    this.first = { hp: state.rider.hp, max: state.rider.maxHp, derivedMax: state.build.derived.maxHp };
  }
  before(): void { this.hp = this.state.rider.hp; this.max = this.state.rider.maxHp; }
  after(events: readonly SimEvent[]): void {
    const told: Told[] = [];
    for (const e of events) {
      if (e.type === 'riderHit') told.push({ kind: 'hit', class: e.class, raw: e.raw, taken: e.taken, attack: e.attack });
      if (e.type === 'riderHealed') told.push({ kind: 'heal', amount: e.amount, source: e.source });
    }
    const r = this.state.rider;
    if (told.length === 0 && r.hp === this.hp && r.maxHp === this.max) { this.quiet += 1; return; }
    const d = this.state.build.derived;
    this.steps.push({
      tick: this.state.clock.tick, hpBefore: this.hp, hpAfter: r.hp, maxBefore: this.max, maxAfter: r.maxHp,
      armour: d.armour, regenPerS: d.regenPerS, weapons: this.state.build.weapons.map((w) => w.item), told,
    });
  }
}

/** What askKnight met, for the test to ask of use and to print. */
export interface KnightTally {
  hits: number;
  /** Hits that took less than they carried, by his Armour; by the cap of a Crushing one. */
  lessened: number; capped: number;
  /** Hits that left him at the floor of a ride kept alive. */
  held: number;
  /** Heals and their sum, by the kind of their source. */
  heals: Map<string, { count: number; sum: number; mostInWindow: number }>;
  /** Steps on which his health rose by regeneration alone, and the most one step gave. */
  regenSteps: number; regenMost: number;
  /** Steps on which his maximum rose. */
  raised: number;
  floor: number;
  /** The rolling windows of the two caps, in seconds. */
  windows: { mutation: number; kill: number };
  least: number;
}

function number(name: string): number {
  const value = S[name]?.value;
  if (typeof value !== 'number') throw new Error(`the data holds no number \`${name}\``);
  return value;
}

function linesOf(file: string): string[] {
  return readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
}

/** Stops by name where the plan no longer writes the two formulas of a hit, each in code marks. */
function formulasStand(): void {
  const lines = linesOf(BUILD_FILE);
  for (const formula of [AFTER_ARMOUR, CRUSHING]) if (!lines.some((l) => l.includes(formula))) throw new Error(`${BUILD_FILE} no longer writes ${formula}`);
  if (!lines.some((l) => l.includes(CRUSHING) && l.includes(`for a ${CRUSHING_CLASS} attack`))) throw new Error(`${BUILD_FILE} no longer says ${CRUSHING} "for a ${CRUSHING_CLASS} attack"`);
}

/** The rolling window of a cap, in seconds, from the cap's own row of the plan. Stops by name where the row gives none. */
function windowOf(cap: string): number {
  const at = PROVENANCE[cap];
  const files = [at?.file, ...(at?.also ?? []).map((a) => a.file)].filter((f): f is string => typeof f === 'string');
  for (const file of new Set(files)) {
    for (const line of linesOf(file)) {
      if (!line.startsWith(`| \`${cap}\` |`)) continue;
      const m = WINDOW_WORDS.exec(line);
      if (m) return Number(m[1]);
    }
  }
  throw new Error(`no row of \`${cap}\` in ${[...new Set(files)].join(', ') || 'no file'} gives its window as "per rolling <n> s"`);
}

/** The floor of a ride kept alive, from the contract's own words. Stops by name where it no longer names one. */
function floorOf(): number {
  const m = FLOOR_WORDS.exec(linesOf(CONTRACT_FILE).join(' ').replace(/\s*\*\s*/g, ' '));
  if (!m) throw new Error(`${CONTRACT_FILE} no longer says "the knight's health never falls under <n>,"`);
  return Number(m[1]);
}

/** Asks the account of the knight's health as the head of this file says, and gives the tally. */
export function askKnight(watch: KnightWatch, keptAlive: boolean): KnightTally {
  formulasStand();
  const floor = keptAlive ? floorOf() : 0;
  const share = number('armour_floor_share');
  const crushingCap = number('crushing_cap_share');
  const windows = { mutation: windowOf(MUTATION_CAP), kill: windowOf(KILL_CAP) };
  const mutationSource = mutationId('');
  const tally: KnightTally = { hits: 0, lessened: 0, capped: 0, held: 0, heals: new Map(), regenSteps: 0, regenMost: 0, raised: 0, floor, windows, least: Infinity };
  const heal = (kind: string, amount: number): void => {
    const h = tally.heals.get(kind) ?? { count: 0, sum: 0, mostInWindow: 0 };
    h.count += 1; h.sum += amount;
    tally.heals.set(kind, h);
  };
  // He starts whole, at the maximum his build holds.
  expect(watch.first.hp, 'his health before the first step').toBe(watch.first.max);
  expect(watch.first.max, 'his maximum before the first step').toBe(watch.first.derivedMax);
  const least = number('knight_health');
  const most = least * number('max_health_mult_cap');
  expect(watch.first.max).toBeGreaterThanOrEqual(least);
  // The heals of a capped kind, each with its tick: the sum over the window that ends at each is asked.
  const capped: Record<string, { cap: string; window: number; paid: { tick: number; amount: number }[] }> = {
    mutation: { cap: MUTATION_CAP, window: windows.mutation, paid: [] },
    weapon: { cap: KILL_CAP, window: windows.kill, paid: [] },
  };
  for (const s of watch.steps) {
    const where = `tick ${s.tick}`;
    expect(s.maxAfter, `${where}: his maximum`).toBeGreaterThanOrEqual(least);
    expect(s.maxAfter, `${where}: his maximum`).toBeLessThanOrEqual(most + NEAR);
    expect(s.armour, `${where}: his Armour`).toBeLessThanOrEqual(number('armour_cap') + NEAR);
    expect(s.regenPerS, `${where}: his regeneration a second`).toBeLessThanOrEqual(number('regen_cap_per_s') + NEAR);
    expect(s.hpAfter, `${where}: his health over his maximum`).toBeLessThanOrEqual(s.maxAfter + NEAR);
    if (keptAlive) expect(s.hpAfter, `${where}: a ride kept alive`).toBeGreaterThan(0);
    if (s.hpAfter < tally.least) tally.least = s.hpAfter;
    // "When max HP rises, raise current HP by the same HP delta, without overflow."
    const rise = s.maxAfter - s.maxBefore;
    if (rise > 0) tally.raised += 1;
    let hp = rise > 0 && s.hpBefore > 0 ? Math.min(s.maxAfter, s.hpBefore + rise) : Math.min(s.hpBefore, s.maxAfter);
    for (const t of s.told) {
      if (t.kind === 'hit') {
        let asked = Math.max(t.raw * share, t.raw - s.armour);
        const uncapped = asked;
        if (t.class === CRUSHING_CLASS) asked = Math.min(asked, s.maxAfter * crushingCap);
        expect(Math.abs(t.taken - asked), `${where}: a ${t.class} of "${t.attack}" carried ${t.raw} and took ${t.taken}; on Armour ${s.armour} and a maximum of ${s.maxAfter} the plan's formula gives ${asked}`).toBeLessThan(NEAR);
        expect(t.taken, `${where}: a hit that takes under nothing`).toBeGreaterThanOrEqual(0);
        tally.hits += 1;
        if (uncapped < t.raw) tally.lessened += 1;
        if (asked < uncapped) tally.capped += 1;
        const left = hp - t.taken;
        const stands = Math.max(Math.min(hp, floor), left);
        if (stands > left) tally.held += 1;
        hp = stands;
      } else {
        expect(t.amount, `${where}: a heal of "${t.source}" that gives nothing`).toBeGreaterThan(0);
        expect(t.amount, `${where}: a heal of "${t.source}" gave ${t.amount} where he lacked ${s.maxAfter - hp}`).toBeLessThanOrEqual(s.maxAfter - hp + NEAR);
        hp += t.amount;
        if (t.source.startsWith(mutationSource) && t.source.length > mutationSource.length) {
          heal('mutation', t.amount);
          capped['mutation']!.paid.push({ tick: s.tick, amount: t.amount });
        } else if (s.weapons.includes(t.source)) {
          heal('weapon', t.amount);
          capped['weapon']!.paid.push({ tick: s.tick, amount: t.amount });
        } else if (t.source === PICKUP.food) {
          expect(t.amount, `${where}: food gave ${t.amount}`).toBeLessThanOrEqual(number(FOOD) + NEAR);
          heal('food', t.amount);
        } else if (t.source === FULL_BUILD) {
          expect(t.amount, `${where}: the full build gave ${t.amount}`).toBeLessThanOrEqual(number(FULL_BUILD) * s.maxAfter + NEAR);
          heal('full build', t.amount);
        } else {
          throw new Error(`${where}: a heal of the source "${t.source}", which tests/data/knight-asked.ts knows no cap for`);
        }
      }
    }
    // What is left over is the regeneration of one step at the most ("Regen adds after damage and healing
    // events for the tick and never exceeds missing HP"), and nothing where his build holds none.
    const over = s.hpAfter - hp;
    const regen = s.regenPerS / ticksOf(1);
    expect(over, `${where}: his health stands at ${s.hpAfter}; the hits and the heals told leave ${hp} of ${s.hpBefore}`).toBeGreaterThan(-NEAR);
    expect(over, `${where}: his health stands at ${s.hpAfter}; the hits and the heals told leave ${hp} of ${s.hpBefore}, and one step's regeneration is ${regen}`).toBeLessThanOrEqual(regen + NEAR);
    if (over > NEAR) { tally.regenSteps += 1; if (over > tally.regenMost) tally.regenMost = over; }
  }
  // Each cap over its rolling window: the heals of its kind in the window that ends at each of them.
  for (const [kind, c] of Object.entries(capped)) {
    const cap = number(c.cap);
    const span = ticksOf(c.window);
    let from = 0;
    let sum = 0;
    for (let i = 0; i < c.paid.length; i += 1) {
      sum += c.paid[i]!.amount;
      while (c.paid[from]!.tick <= c.paid[i]!.tick - span) { sum -= c.paid[from]!.amount; from += 1; }
      expect(sum, `tick ${c.paid[i]!.tick}: the heals of a ${kind} over ${c.window} s add up to ${sum}; \`${c.cap}\` is ${cap}`).toBeLessThanOrEqual(cap + NEAR);
      const h = tally.heals.get(kind)!;
      if (sum > h.mostInWindow) h.mostInWindow = sum;
    }
  }
  return tally;
}

/** The tally in words, for a test's print. */
export function knightTold(t: KnightTally): string {
  const heals = [...t.heals].map(([kind, h]) => `${h.count} of a ${kind} giving ${h.sum.toFixed(2)}${h.mostInWindow > 0 ? ` (at the most ${h.mostInWindow} in a window)` : ''}`).join(', ') || 'none';
  return `${t.hits} hits took what the plan's formula gives (${t.lessened} lessened by Armour, ${t.capped} by the cap of a Crushing one, ${t.held} leaving him at the floor ${t.floor}); `
    + `heals: ${heals}; windows of ${t.windows.mutation} s and ${t.windows.kill} s; ${t.regenSteps} steps of regeneration (at the most ${t.regenMost}); `
    + `${t.raised} rises of his maximum; his health at the least ${t.least}`;
}
