// How a test of tests/data that rides a whole level asks what each hit on the rider carries, shared by
// first-level-end-in-play.test.ts and three-fight-level-in-play.test.ts. No ride and no watch of its own: a
// test hands it the hits its ride told (the event `riderHit`) and the level it rode.
//
// THE PLAN: game-plan/BALANCE.md l.87 to l.90, the damage classes ("Graze | 5 health", "Hit | 10", "Heavy |
// 20", "Crushing | 35"); l.93, "The damage classes are the spine's shares of starting health in land 1,
// level 1. Later levels and lands multiply them (section 5)"; l.936, "`graze`, `hit`, `heavy`, `crushing` |
// 5, 10, 20, 35 | Damage classes in land 1 level 1"; l.242, "Damage grows the same way but more slowly:
// `level_dmg_step` = 0.03 (level 10 x1.27) and `land_dmg_step` = 0.07 (land 8 x1.49)", the way being the one
// of l.239 and l.240 for health: `1 + level_hp_step x (level - 1)`, `1 + land_hp_step x (land - 1)`.
//
// WHAT IS ASKED (askHits), of every hit the ride told, whoever struck (a body's touch, an attack card of an
// ordinary body, of an elite, of a giant, of a boss, a blast whose body is gone): the damage it carries
// before the rider's own defences (the event's `raw`) is the setting of its class (`graze`, `hit`, `heavy`,
// `crushing`: the class's word in small letters) times `1 + level_dmg_step x (level - 1)` times
// `1 + land_dmg_step x (land - 1)`. The class is the event's own: which class an attack is of is its card's
// and its owner's tests' (a rallied body's Hook comes as a Hit, game-plan/ENEMIES-elites.md l.25,
// `rally_strike_class`).
// The file stops by name where the plan's file of `level_dmg_step` no longer says "Damage grows the same
// way" of both steps in code marks, or no longer writes the two factors of health it points to.
//
// ONLY ON A LAND WITH NO FACTOR OF ITS OWN: from land 4 the plan lays one more factor on a hit (BALANCE.md
// l.254 to l.262: `wave_dmg_land_mult`, `boss_hit_land_mult`, `lord_wave_dmg_land_mult`; "Lands 1 to 3 are 1
// in every row"), and which of them a hit takes is its sender's to say. This file stops by name on a land
// one of those settings holds a cell for, so that it never passes there by asking less.
//
// NOT asked: what he takes of it (`taken`: his Armour and his guards, the rider's own tests); a hit of a
// class the data holds no setting for (counted); the tougher tier's damage (BALANCE.md l.230, "x1.25 ...
// level 6 of each land": a ride of such a level would fall here, and say so by the hit's own line).
// No number of the game is typed.
import { readFileSync } from 'node:fs';
import { expect } from 'vitest';
import { settings } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';
import type { OnLevel } from './health-asked';

const S = settings as unknown as Record<string, { value: unknown } | undefined>;
const PROVENANCE = settingsProvenance as unknown as Record<string, { file: string } | undefined>;
const LEVEL = 'level_dmg_step';
const LAND = 'land_dmg_step';
/** The plan's own words for how damage grows, and the two factors of health it points to (game-plan/BALANCE.md l.242, l.239, l.240). */
const SAME_WAY = 'Damage grows the same way';
const WAY = ['`1 + level_hp_step x (level - 1)`', '`1 + land_hp_step x (land - 1)`'];
/** The settings that lay one more factor on a hit by the land (game-plan/BALANCE.md l.254 to l.262). */
const BY_LAND = ['wave_dmg_land_mult', 'boss_hit_land_mult', 'lord_wave_dmg_land_mult'];
/** How near a hit stands to what is asked: a share of it, for the order two products are taken in. */
const NEAR = 1e-9;

/** One hit as the event `riderHit` tells it, with the wave clock of its step, in ticks. */
export interface Hit { wave: number; class: string; raw: number; attack: string }

/** What askHits met, for the test to ask of use and to print. */
export interface HitTally {
  /** Hits asked, by the setting of their class. */
  names: Map<string, number>;
  /** The attacks the hits asked were of, as the events name them. */
  attacks: Set<string>;
  /** What the two steps made together on this level. */
  factor: number;
  /** Hits of a class the data holds no setting for. */
  notAsked: number;
}

function number(name: string): number {
  const value = S[name]?.value;
  if (typeof value !== 'number') throw new Error(`the data holds no number \`${name}\``);
  return value;
}

/** Stops by name where the plan no longer says of both steps that damage grows the way health does, or no longer writes that way. */
function wayStands(): void {
  const file = PROVENANCE[LEVEL]?.file;
  if (!file) throw new Error(`src/data/provenance/settings.json holds no file for \`${LEVEL}\``);
  const lines = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
  if (!lines.some((l) => l.includes(SAME_WAY) && l.includes(`\`${LEVEL}\``) && l.includes(`\`${LAND}\``))) {
    throw new Error(`${file} no longer says "${SAME_WAY}" of \`${LEVEL}\` and \`${LAND}\` on one line`);
  }
  for (const formula of WAY) if (!lines.some((l) => l.includes(formula))) throw new Error(`${file} no longer writes the factor ${formula} that "${SAME_WAY}" points to`);
}

/** Asks every hit as the head of this file says, and gives the tally. */
export function askHits(hits: readonly Hit[], on: OnLevel): HitTally {
  wayStands();
  for (const name of BY_LAND) {
    const cells = S[name]?.value;
    if (cells === null || typeof cells !== 'object') throw new Error(`the data holds no cells by land for \`${name}\``);
    if (Object.keys(cells).some((key) => (key.match(/\d+/g) ?? []).map(Number).includes(on.land))) {
      throw new Error(`\`${name}\` holds a cell for land ${on.land}: tests/data/hits-asked.ts asks only a land the plan lays no factor of its own on`);
    }
  }
  const factor = (1 + number(LEVEL) * (on.level - 1)) * (1 + number(LAND) * (on.land - 1));
  const tally: HitTally = { names: new Map(), attacks: new Set(), factor, notAsked: 0 };
  for (const h of hits) {
    const name = h.class.toLowerCase();
    if (typeof S[name]?.value !== 'number') { tally.notAsked += 1; continue; }
    const asked = number(name) * factor;
    expect(Math.abs(h.raw / asked - 1), `wave clock ${h.wave}: a ${h.class} of "${h.attack}" carried ${h.raw}; \`${name}\` times the level's and the land's step is ${asked}`).toBeLessThan(NEAR);
    tally.names.set(name, (tally.names.get(name) ?? 0) + 1);
    tally.attacks.add(h.attack);
  }
  return tally;
}

/** The tally in words, for a test's print. */
export function hitsTold(t: HitTally): string {
  return `${[...t.names.values()].reduce((a, b) => a + b, 0)} hits carried their class's setting times ${t.factor} (${[...t.names].map(([name, n]) => `\`${name}\` ${n}`).join(', ')}), `
    + `of ${t.attacks.size} attacks (${[...t.attacks].sort().join(', ')}); ${t.notAsked} of a class with no setting not asked`;
}
