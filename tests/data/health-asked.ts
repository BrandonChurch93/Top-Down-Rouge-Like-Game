// How a test of tests/data that rides a whole level asks the health each body comes with, shared by
// first-level-end-in-play.test.ts and three-fight-level-in-play.test.ts. No ride of its own: a test hands it
// the state of its ride, calls `after` behind each step with the step's events, and asks what was kept.
//
// THE PLAN: game-plan/BALANCE.md l.236 to l.240, "Every enemy's health is the base number times three
// factors: By the clock inside a level: `1 + hp_clock_growth x (time / level length)` ... By level inside a
// land: `1 + level_hp_step x (level - 1)` ... By land: `1 + land_hp_step x (land - 1)`"; l.939, "`hp_fodder`,
// `hp_light`, `hp_medium`, `hp_heavy` | 8, 20, 45, 110 | Regular health classes"; l.940, "`hp_elite` | 650 |
// Elite health class"; l.959, "`elite_version_hp_by_class` | 0.7, 0.7, 1.0, 1.3 | Elite version health as
// share of `hp_elite`, by Fodder, Light, Medium, Heavy base"; game-plan/ENEMIES-bosses.md l.70, the elites at
// a warning: "Every living elite withdraws off the screen with an edge cue, each keeping its own health".
//
// WHAT IS ASKED (askHealth), of every body on the step it first stands on the field:
//   an ordinary body and an event's (the contract's forms `regular` and `event`) that no body called: its
//     full health is the setting `hp_<class>` of its health class times the three factors;
//   an elite the step tells arrived (the event `eliteArrived`): its full health is `hp_elite` times the three
//     factors, and times the share `elite_version_hp_by_class` gives the health class the roster writes for
//     its body (src/data/rosters.json, the body's `Stats`), where that class is one of the four the plan's
//     line names; a body the roster writes of the Elite class (a named elite) takes no share;
//   an elite the step tells returned (the event `eliteReturned`): its full health is the one the body of the
//     same catalogue id stood with when it was told withdrawn (`eliteWithdrawn`), the first such not yet
//     come back, and the health the return tells is the health the withdrawal told; it is not grown anew.
// The three formulas are typed below as the plan writes them, and the file stops by name where
// game-plan/BALANCE.md no longer holds each of them in code marks; the order of the shares is read from the
// words of the setting's own line (src/data/provenance/settings.json gives the file and the line), and the
// file stops by name where the line no longer reads "by <classes> base".
//
// PICK. The plan's "time" of the clock's factor is asked as the wave clock of the step the body came on
// (`state.clock.wave`, in which the fights' and the elites' times are told and which stands still through a
// fight and an overlay), over the level's length. MEASURED on Dec 7, 2026: the game reads it so on every
// ordinary body of two whole levels. To undo: ask the world's clock (`state.clock.tick`) where the lead
// rules the plan's "time" is that one.
//
// NOT asked, and counted: a body another body called (the contract's `parent`: a Summoner's, a split's
// child; no line of the plan read here gives its growth: MEASURED, a Summoner's comes with its caller's
// factors, not the clock's own); a helper, a giant, a boss and a part (`boss_scaling_share` and the boss
// cards: tests/sim/boss asks them); an elite form no event told arrived or returned.
// No number of the game is typed.
import { readFileSync } from 'node:fs';
import { expect } from 'vitest';
import { catalogue, rosters, settings } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';
import type { EnemyForm, SimEvent, State } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';

const S = settings as unknown as Record<string, { value: unknown } | undefined>;
const PROVENANCE = settingsProvenance as unknown as Record<string, { file: string; line: number } | undefined>;
/** The contract's forms (src/sim/contract/types.ts, EnemyForm; tsc holds them to that list). */
const BY_CLASS: readonly EnemyForm[] = ['regular', 'event'];
const BY_ELITE: readonly EnemyForm[] = ['elite', 'namedElite'];
/** The setting of an elite's health, of the shares of an elite form, and of the three factors. */
const ELITE = 'hp_elite';
const SHARES = 'elite_version_hp_by_class';
const CLOCK = 'hp_clock_growth';
const LEVEL = 'level_hp_step';
const LAND = 'land_hp_step';
/** The three factors as the plan writes them in code marks (game-plan/BALANCE.md l.238 to l.240). */
const FORMULAS: Record<string, string> = {
  [CLOCK]: '`1 + hp_clock_growth x (time / level length)`',
  [LEVEL]: '`1 + level_hp_step x (level - 1)`',
  [LAND]: '`1 + land_hp_step x (land - 1)`',
};
/** How near a full health stands to what is asked: a share of it, for the order two products are taken in. */
const NEAR = 1e-9;

/** One body on the step it first stood on the field. */
export interface Born {
  tick: number;
  /** The wave clock after the step, in ticks. */
  wave: number;
  body: string;
  form: EnemyForm;
  hpClass: string;
  called: boolean;
  maxHp: number;
  /** True when the step told this body arrived as an elite of the level. */
  arrived: boolean;
  /** Where the step told this body returned: the health the return told, and what the body it returns for was told withdrawn with; null where no such body was told withdrawn. */
  returned: { hp: number; withdrawn: { hp: number; maxHp: number } | null } | null;
}

/** Watches the bodies of one ride as they come: `after` behind each step with the step's events. */
export class HealthWatch {
  readonly born: Born[] = [];
  private readonly seen = new Set<number>();
  /** The full health of each elite form that stands, as it stood after the last step. */
  private readonly full = new Map<number, number>();
  /** The elites told withdrawn and not yet told returned, in the order told. */
  private readonly away: { body: string; hp: number; maxHp: number }[] = [];
  constructor(private readonly state: State) {}
  after(events: readonly SimEvent[]): void {
    const arrived = new Set<number>();
    const returned = new Map<number, number>();
    for (const e of events) {
      if (e.type === 'eliteArrived') arrived.add(e.id);
      if (e.type === 'eliteReturned') returned.set(e.id, e.hp);
      if (e.type === 'eliteWithdrawn') {
        const maxHp = this.full.get(e.id);
        if (maxHp === undefined) throw new Error(`tick ${this.state.clock.tick}: the elite ${e.body} (id ${e.id}) is told withdrawn and stood on no step before it`);
        this.away.push({ body: e.body, hp: e.hp, maxHp });
      }
    }
    for (const e of this.state.enemies) {
      if (BY_ELITE.includes(e.form)) this.full.set(e.id, e.maxHp);
      if (this.seen.has(e.id)) continue;
      this.seen.add(e.id);
      let back: Born['returned'] = null;
      const hp = returned.get(e.id);
      if (hp !== undefined) {
        const at = this.away.findIndex((a) => a.body === e.body);
        back = { hp, withdrawn: at < 0 ? null : this.away.splice(at, 1)[0]! };
      }
      this.born.push({
        tick: this.state.clock.tick, wave: this.state.clock.wave, body: e.body, form: e.form, hpClass: e.hpClass,
        called: e.parent !== undefined, maxHp: e.maxHp, arrived: arrived.has(e.id), returned: back,
      });
    }
  }
}

/** The level a ride is on, as the data gives it (src/sim/contract/data.ts, LevelData). */
export interface OnLevel { land: number; level: number; lengthS: number }

/** What askHealth met, for the test to ask of use and to print. */
export interface HealthTally {
  /** Bodies asked to a setting of a class, by the setting's name. */
  names: Map<string, number>;
  /** Elites told arrived and asked: with a share, by the class the roster writes; and with none. */
  shared: Map<string, number>;
  unshared: number;
  /** Elites told returned and asked to hold what they withdrew with. */
  returns: number;
  /** The least and the most the three factors made together. */
  least: number;
  most: number;
  /** Bodies another body called, not asked; bodies of a form not asked, by the form. */
  called: number;
  notAsked: Map<string, number>;
}

function number(name: string): number {
  const value = S[name]?.value;
  if (typeof value !== 'number') throw new Error(`the data holds no number \`${name}\``);
  return value;
}

/** The plan's line of a setting, by the data's provenance. */
function planLine(name: string): { file: string; line: number; text: string } {
  const at = PROVENANCE[name];
  if (!at) throw new Error(`src/data/provenance/settings.json holds no line for \`${name}\``);
  const text = readFileSync(new URL(`../../${at.file}`, import.meta.url), 'utf8').split('\n')[at.line - 1] ?? '';
  return { file: at.file, line: at.line, text };
}

/** The share of `hp_elite` each base class takes, in the order the setting's own line names the classes. It stops by name where the line no longer reads so. */
export function eliteShares(): Map<string, number> {
  const { file, line, text } = planLine(SHARES);
  const named = /\bby ((?:[A-Z][a-z]+, )+[A-Z][a-z]+) base\b/.exec(text);
  if (!named) throw new Error(`${file} l.${line} no longer names the classes of \`${SHARES}\` as "by <classes> base": ${text}`);
  const classes = named[1]!.split(', ');
  const values = S[SHARES]?.value;
  if (!Array.isArray(values) || values.length !== classes.length || !values.every((v): v is number => typeof v === 'number')) {
    throw new Error(`${file} l.${line} names ${classes.length} classes (${classes.join(', ')}) and \`${SHARES}\` holds ${JSON.stringify(values)}`);
  }
  return new Map(classes.map((c, i) => [c, values[i]!]));
}

/** The health class the roster writes for a body of the catalogue. It stops by name where the data holds none. */
export function rosterClass(body: string): string {
  for (const group of Object.values(catalogue as unknown as Record<string, { items: Record<string, Record<string, { raw?: string } | undefined> | undefined> }>)) {
    const item = group.items[body];
    if (!item) continue;
    const land = (rosters as unknown as { code: string; bodies: { name: string; fields: Record<string, { classes?: Record<string, { class?: string } | undefined> } | undefined> }[] }[])
      .find((l) => l.code === item['Land']?.raw);
    const word = land?.bodies.find((b) => b.name === item['Shown name']?.raw)?.fields['Stats']?.classes?.['health']?.class;
    if (word) return word;
  }
  throw new Error(`the data's catalogue and rosters hold no health class for the body "${body}"`);
}

/** Stops by name where the plan no longer writes the three factors as this file types them. */
function formulasStand(): void {
  for (const [name, formula] of Object.entries(FORMULAS)) {
    const { file } = planLine(name);
    const lines = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
    if (!lines.some((l) => l.includes(formula))) throw new Error(`${file} no longer writes the factor of \`${name}\` as ${formula}`);
  }
}

/** Asks every body kept as the head of this file says, and gives the tally. */
export function askHealth(born: readonly Born[], on: OnLevel): HealthTally {
  formulasStand();
  const tally: HealthTally = { names: new Map(), shared: new Map(), unshared: 0, returns: 0, least: Infinity, most: -Infinity, called: 0, notAsked: new Map() };
  const shares = eliteShares();
  const count = (map: Map<string, number>, key: string): void => { map.set(key, (map.get(key) ?? 0) + 1); };
  /** The three factors on a wave clock: `1 + hp_clock_growth x (time / level length)`, `1 + level_hp_step x (level - 1)`, `1 + land_hp_step x (land - 1)`. */
  const factors = (wave: number): number => {
    const by = (1 + number(CLOCK) * (wave / ticksOf(1) / on.lengthS)) * (1 + number(LEVEL) * (on.level - 1)) * (1 + number(LAND) * (on.land - 1));
    if (by < tally.least) tally.least = by;
    if (by > tally.most) tally.most = by;
    return by;
  };
  const near = (b: Born, asked: number, how: string): void => {
    expect(Math.abs(b.maxHp / asked - 1), `tick ${b.tick}: ${b.body} (${b.form}, ${b.hpClass}) came with ${b.maxHp} of full health; ${how} is ${asked}`).toBeLessThan(NEAR);
  };
  for (const b of born) {
    if (b.called) { tally.called += 1; continue; }
    if (BY_CLASS.includes(b.form)) {
      const name = `hp_${b.hpClass.toLowerCase()}`;
      near(b, number(name) * factors(b.wave), `\`${name}\` times the three factors on the wave clock ${b.wave}`);
      count(tally.names, name);
    } else if (BY_ELITE.includes(b.form) && b.arrived) {
      const base = rosterClass(b.body);
      const share = shares.get(base);
      near(b, number(ELITE) * (share ?? 1) * factors(b.wave), `\`${ELITE}\`${share === undefined ? '' : ` times the share ${share} of the class ${base}`} times the three factors on the wave clock ${b.wave}`);
      if (share === undefined) tally.unshared += 1;
      else count(tally.shared, base);
    } else if (BY_ELITE.includes(b.form) && b.returned) {
      const { hp, withdrawn } = b.returned;
      expect(withdrawn, `tick ${b.tick}: ${b.body} is told returned and no body of that id was told withdrawn before it`).not.toBeNull();
      expect(b.maxHp, `tick ${b.tick}: ${b.body} returned with another full health than it withdrew with`).toBe(withdrawn!.maxHp);
      expect(hp, `tick ${b.tick}: ${b.body} is told returned with another health than it was told withdrawn with`).toBe(withdrawn!.hp);
      tally.returns += 1;
    } else {
      count(tally.notAsked, b.form);
    }
  }
  return tally;
}

/** The tally in words, for a test's print. */
export function healthTold(t: HealthTally): string {
  const list = (map: Map<string, number>, mark: string): string => [...map].map(([k, n]) => `${mark}${k}${mark} ${n}`).join(', ');
  return `${[...t.names.values()].reduce((a, b) => a + b, 0)} bodies came with their class's setting times the three factors (${list(t.names, '`')}); `
    + `${[...t.shared.values()].reduce((a, b) => a + b, 0)} elites with a share of \`${ELITE}\` (${list(t.shared, '') || 'none'}), ${t.unshared} with none; `
    + `${t.returns} returned with what they withdrew with; the factors made ${t.least.toFixed(4)} to ${t.most.toFixed(4)}; `
    + `not asked: ${t.called} called bodies, ${list(t.notAsked, '') || 'no other'}`;
}
