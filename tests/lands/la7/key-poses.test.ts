// The counts of key poses the land's card writes, against the tells the land's kits tell
// (game-plan/boss-cards/LA7-gloaming-glade.md l.14: "Key poses follow LR39: tell poses are 3 or one per
// 0.35 s of the kit's tell, rounded up, whichever is more, the last held as the mark completes; one impact
// pose per damage beat, landing when that beat's damage starts, plus one travel pose for a strike that
// travels; 3 or more recovery poses, with the opening pose held and breathing when the recovery is open. No
// picture is frozen longer than 0.25 s: every hold keeps small motion (breath, cloth, wing, glow).").
//
// THE BOSSES FILE (game-plan/ENEMIES-bosses.md, "Key poses every boss needs (lead ruling LR39)"): "Tell: at
// least one key pose for every 0.35 s of tell, never fewer than 3 (`boss_tell_pose_every_s` = 0.35,
// `boss_tell_pose_min` = 3). So a 0.9 s or 1.0 s tell has 3, a 1.1 s or 1.2 s tell has 4, a 2.0 s tell has
// 6, a 2.4 s tell has 7."; "Recovery: 3 or more key poses, with the opening pose held and breathing.";
// "... so no picture stands frozen longer than 0.25 s (`boss_max_still_s` = 0.25)."
//
// WHY THIS FILE: the card's six tables write a count before each cell of poses ("4: drops onto both
// knuckles ..."), and its three giants a count after each "Tell", "Strike" and "Recovery". Those counts are
// what a painter of the land will be handed. No test read them: tests/world/bodies/big/land7.test.ts (the
// bodies' builder's) holds the keys of the three giants' PAINTED parts to the same two names, and no boss of
// the land is painted. A kit's tell made longer in the data, or a count miswritten on the card, moved no
// test of this folder. MEASURED on a copy of the tree, 18 changes, each alone, this file failing under each:
// in the data, a pose every 0.3 s, 4 poses at the least, a still of 0.3 s, the Charge telling 1.5 s, the
// Great Cap 2.0 s, the Smash 1.1 s; on the card, the Charge's row writing 3 tell poses, the Great Cap's 6,
// the Twin Charge's second lane 3, the Bulwark Slam "Tell 4", the Hook "Recovery 2", the Charge's row
// naming kit card B2, and l.14 saying "2 or more recovery poses", "one per 0.4 s", "longer than 0.3 s"; in
// the bosses file, "never fewer than 4" and "a 2.4 s tell has 8"; and this file's count rounding down.
// Under the four of the card's counts (the Charge's 3, the second lane's 3, "Tell 4", "Recovery 2") this
// file alone failed of eleven run together: the ten others, which passed, were
// tests/world/bodies/big/{land7,tell-keys}, tests/sim/contract/entry-marks, tests/lands/la7/boss-size and
// tests/data/{signature-measures,land-rule-carriers,said-again,card-overrides,one-bar-bosses,runner-lands}.
// Under the two of the data's names (0.3 s, 4 at the least) tests/world/bodies/big/land7.test.ts failed
// too: the names are held there for the giants' painted keys.
//
// WHAT IS HELD:
//   (A) THE FIGURES, read off the lines (none is typed): the card's "3 or one per 0.35 s" are
//       `boss_tell_pose_min` and `boss_tell_pose_every_s`, its "0.25 s" is `boss_max_still_s`, and the
//       bosses file says the same three; the card's "3 or more recovery poses" is the bosses file's
//       "3 or more key poses" (the plan gives that figure no name). The count of this file, the larger of
//       the least and the tell over the step rounded up, gives each count the bosses file works out
//       ("a 0.9 s or 1.0 s tell has 3 ...").
//   (B) THE SIX BOSSES: the card holds six tables of four attacks, each kit card of the six kits once. On
//       each row the count of tell poses (each count, where a row writes one for each of two lanes) is the
//       count the tell of that attack in the land's kit gives, the tell the rules tell (kitOf,
//       bombardierKit, marksmanKit, runnerKit, skylordKit, warlordKit of the land); the count of recovery
//       poses is no fewer than the line's; a strike holds a pose.
//   (C) THE THREE GIANTS: each giant's inherited attack and its giant-only move, by the frame's giant kit
//       of the land: the same three of each.
//
// PICK of this file (l.14 "rounded up" names no way of the count where a tell is a whole number of steps;
// no tell of the land is): Math.ceil of the tell over the step, as the bodies' builder counts it
// (tests/world/bodies/big/land7.test.ts l.128). To undo: this file's `poses`.
//
// NOT HELD: the poses themselves, their look, "the last held as the mark completes", "landing when that
// beat's damage starts", the small motion of a hold (the painted look and the scene: NOT NOW); the count of
// strike poses against the damage beats and the travel of each attack ("one impact pose per damage beat ...
// plus one travel pose"): the card's cells name a travel pose in words and the kits name no count of beats
// by one name; that a fight tells for its kit's seconds (the loops' own files of this folder); the lord
// (ENEMIES-lords.md).
//
// No number of the game is typed: the figures are the data's by their names or read off the plan's lines.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { SettingName } from '../../../src/data/index';
import { bombardierKit } from '../../../src/sim/boss/bombardier';
import { kitOf } from '../../../src/sim/boss/kit';
import { marksmanKit } from '../../../src/sim/boss/marksman';
import { runnerKit } from '../../../src/sim/boss/runner';
import { skylordKit } from '../../../src/sim/boss/skylord';
import { warlordKit } from '../../../src/sim/boss/warlord';
import { data } from '../../sim/integration/bed';
import { LA7_READ_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_READ_MS, hookTimeout: LA7_READ_MS });

const EVERY: SettingName = 'boss_tell_pose_every_s';
const LEAST: SettingName = 'boss_tell_pose_min';
const STILL: SettingName = 'boss_max_still_s';

const root = join(__dirname, '..', '..', '..');
const plan = (file: string): string[] => readFileSync(join(root, 'game-plan', file), 'utf8').split('\n');
const CARD = plan(join('boss-cards', 'LA7-gloaming-glade.md'));
const BOSSES = plan('ENEMIES-bosses.md');

/** The figures a line of the plan holds: the one line that matches, and the groups of the match as numbers. */
function figures(lines: string[], line: RegExp): number[] {
  const hits = lines.map((l) => line.exec(l)).filter((m): m is RegExpExecArray => m !== null);
  expect(hits.length, `lines of the plan that say ${line.source}`).toBe(1);
  return hits[0]!.slice(1).map(Number);
}

/** The count of tell poses a tell of so many seconds asks (l.14; the PICK of this file's head). */
const poses = (tellS: number): number => Math.max(data.number(LEAST), Math.ceil(tellS / data.number(EVERY)));

/** The tell of each kit card of the six kits, as the land's kits hold it for the rules. */
const frame = kitOf(data, land.number);
const TELLS: Record<string, number> = {
  B1: frame.breaker.charge.tellS, B2: frame.breaker.smash.tellS, B3: frame.breaker.quake.tellS, B4: frame.breaker.twin.tellS,
  ...((k) => ({ Bo1: k.lob.tellS, Bo2: k.roll.tellS, Bo3: k.ring.tellS, Bo4: k.barrel.tellS }))(bombardierKit(data, land.number)),
  ...((k) => ({ M1: k.fan.tellS, M2: k.burst.tellS, M3: k.fallback.tellS, M4: k.wall.tellS }))(marksmanKit(data, land.number)),
  ...((k) => ({ R1: k.caltrop.tellS, R2: k.flick.tellS, R3: k.gore.tellS, R4: k.cart.tellS }))(runnerKit(data, land.number)),
  ...((k) => ({ S1: k.swoop.tellS, S2: k.drop.tellS, S3: k.call.tellS, S4: k.cross.tellS }))(skylordKit(data, land.number)),
  ...((k) => ({ W1: k.call.tellS, W2: k.roar.tellS, W3: k.reave.tellS, W4: k.muster.tellS }))(warlordKit(data, land.number)),
};
/** The tell of each move of the land's three giants, by the name the card gives the move. */
const GIANT_TELLS: Record<string, number> = {
  'Hook': frame.giant.hook.tellS, 'Warcry Rally': frame.giant.warcry.tellS,
  'Cut-in': frame.giant.cutin.tellS, 'Pounce Chain': frame.giant.pounce.tellS,
  'Shield Shove': frame.giant.shove.tellS, 'Bulwark Slam': frame.giant.bulwark.tellS,
};

/** The counts a cell of poses writes: the one it begins with, and one more for each "N for the second" it holds. */
function counts(cell: string): number[] {
  const first = /^(\d+)\b/.exec(cell);
  const more = [...cell.matchAll(/(\d+) for the second/g)].map((m) => Number(m[1]));
  return first === null ? [] : [Number(first[1]), ...more];
}

interface Row {
  line: number;
  body: string;
  attack: string;
  code: string;
  tell: number[];
  strike: number[];
  recovery: number[];
}

/** The rows of the card's tables of attacks, each under the heading of its body. */
const ROWS: Row[] = (() => {
  const out: Row[] = [];
  let body = '';
  let head: string[] | undefined;
  CARD.forEach((text, i) => {
    if (text.startsWith('## ')) body = text.slice('## '.length);
    if (!text.startsWith('|')) {
      head = undefined;
      return;
    }
    const cells = text.split('|').slice(1, -1).map((c) => c.trim());
    if (cells[0] === 'Attack') {
      head = cells;
      return;
    }
    if (head === undefined || cells.every((c) => /^-+$/.test(c))) return;
    const cell = (starts: string): string => cells[head!.findIndex((h) => h.startsWith(starts))] ?? '';
    out.push({ line: i + 1, body, attack: cell('Attack'), code: cell('Kit card'), tell: counts(cell('Tell poses')), strike: counts(cell('Strike poses')), recovery: counts(cell('Recovery poses')) });
  });
  return out;
})();

interface Move {
  line: number;
  body: string;
  move: string;
  tell: number[];
  strike: number[];
  recovery: number[];
}

/** The moves of the card's giants: the line of the inherited attack and the line of the giant-only move of each. */
const MOVES: Move[] = (() => {
  const out: Move[] = [];
  let body = '';
  CARD.forEach((text, i) => {
    if (text.startsWith('## ')) body = text.slice('## '.length);
    const said = /^- (?:Attacks inherited|Giant-only move): (.+?) \(/.exec(text);
    if (said === null) return;
    const after = (word: string): number[] => [...text.matchAll(new RegExp(`\\b${word} (\\d+)\\b`, 'g'))].map((m) => Number(m[1]));
    out.push({ line: i + 1, body, move: said[1]!, tell: after('Tell'), strike: after('Strike'), recovery: after('Recovery') });
  });
  return out;
})();

/** The least count of recovery poses, read off the card's line. */
const recoveryLeast = (): number => figures(CARD, /^- Key poses follow LR39: .*; (\d+) or more recovery poses, with the opening pose held and breathing/)[0]!;

describe('l.14, the figures: "Key poses follow LR39"', () => {
  it('the card\'s least count and step of a tell and its longest still are the three names, and the bosses file says the same', () => {
    const [least, every] = figures(CARD, /^- Key poses follow LR39: tell poses are (\d+) or one per ([\d.]+) s of the kit's tell, rounded up, whichever is more/);
    const [still] = figures(CARD, /^- Key poses follow LR39: .* No picture is frozen longer than ([\d.]+) s:/);
    const [fileEvery, fileLeast, namedEvery, namedLeast] = figures(BOSSES, /^- Tell: at least one key pose for every ([\d.]+) s of tell, never fewer than (\d+) \(`boss_tell_pose_every_s` = ([\d.]+), `boss_tell_pose_min` = (\d+)\)/);
    const [fileStill, namedStill] = figures(BOSSES, /no picture stands frozen longer than ([\d.]+) s \(`boss_max_still_s` = ([\d.]+)\)/);
    expect([least, fileLeast, namedLeast], 'the least count of tell poses: the card, the bosses file twice').toEqual([data.number(LEAST), data.number(LEAST), data.number(LEAST)]);
    expect([every, fileEvery, namedEvery], 'the step of a tell pose: the card, the bosses file twice').toEqual([data.number(EVERY), data.number(EVERY), data.number(EVERY)]);
    expect([still, fileStill, namedStill], 'the longest still: the card, the bosses file twice').toEqual([data.number(STILL), data.number(STILL), data.number(STILL)]);
  });

  it('the card\'s least count of recovery poses is the bosses file\'s', () => {
    const [file] = figures(BOSSES, /^- Recovery: (\d+) or more key poses, with the opening pose held and breathing/);
    expect(recoveryLeast(), 'recovery poses, at the least').toBe(file);
    expect(recoveryLeast(), 'recovery poses, at the least').toBeGreaterThan(0);
  });

  it('the count of this file gives each count the bosses file works out', () => {
    const line = BOSSES.filter((l) => l.startsWith('- Tell: at least one key pose for every'));
    expect(line.length, 'the line of the worked counts').toBe(1);
    const worked = [...line[0]!.matchAll(/an? ([\d.]+) s(?: or ([\d.]+) s)? tell has (\d+)/g)];
    expect(worked.length, 'worked counts on the line').toBeGreaterThan(0);
    for (const m of worked) {
      for (const tell of [m[1], m[2]].filter((t): t is string => t !== undefined)) expect(poses(Number(tell)), `a ${tell} s tell`).toBe(Number(m[3]));
    }
  });
});

describe('l.14, the six bosses: the counts the card\'s tables write', () => {
  it('the card holds six tables of four attacks, and each kit card of the six kits once', () => {
    const bodies = [...new Set(ROWS.map((r) => r.body))];
    expect(bodies.length, 'bodies with a table of attacks').toBe(new Set(Object.keys(TELLS).map((c) => c.replace(/\d+$/, ''))).size);
    for (const body of bodies) expect(ROWS.filter((r) => r.body === body).length, body).toBe(ROWS.length / bodies.length);
    expect(ROWS.map((r) => r.code).sort(), 'the kit cards of the rows').toEqual(Object.keys(TELLS).sort());
  });

  it.each(ROWS)('l.$line, $body, $attack ($code): its tell poses are the count its kit\'s tell gives, its recovery poses no fewer than the line\'s, and its strike holds a pose', (row) => {
    const tellS = TELLS[row.code];
    expect(tellS, `the tell of ${row.code} in the land's kit`).toBeGreaterThan(0);
    expect(row.tell.length, 'counts of tell poses the cell writes').toBeGreaterThan(0);
    expect(row.tell, `tell poses, for a tell of ${tellS} s`).toEqual(row.tell.map(() => poses(tellS!)));
    expect(row.recovery.length, 'counts of recovery poses the cell writes').toBeGreaterThan(0);
    for (const n of row.recovery) expect(n, 'recovery poses').toBeGreaterThanOrEqual(recoveryLeast());
    expect(row.strike.length, 'counts of strike poses the cell writes').toBeGreaterThan(0);
    for (const n of row.strike) expect(n, 'strike poses').toBeGreaterThan(0);
  });
});

describe('l.14, the three giants: the counts the card writes after each move', () => {
  it('the card holds an inherited attack and a giant-only move for each of three giants, the six moves of the frame\'s giant kit', () => {
    expect(MOVES.map((m) => m.move).sort(), 'the moves').toEqual(Object.keys(GIANT_TELLS).sort());
    const bodies = [...new Set(MOVES.map((m) => m.body))];
    for (const body of bodies) expect(MOVES.filter((m) => m.body === body).length, body).toBe(MOVES.length / bodies.length);
    expect(bodies.filter((b) => ROWS.some((r) => r.body === b)), 'giants that are a boss of the tables').toEqual([]);
  });

  it.each(MOVES)('l.$line, $body, $move: its tell poses are the count its kit\'s tell gives, its recovery poses no fewer than the line\'s, and its strike holds a pose', (move) => {
    const tellS = GIANT_TELLS[move.move];
    expect(tellS, `the tell of ${move.move} in the land's kit`).toBeGreaterThan(0);
    expect(move.tell.length, 'counts of tell poses the line writes').toBeGreaterThan(0);
    expect(move.tell, `tell poses, for a tell of ${tellS} s`).toEqual(move.tell.map(() => poses(tellS!)));
    expect(move.recovery.length, 'counts of recovery poses the line writes').toBeGreaterThan(0);
    for (const n of move.recovery) expect(n, 'recovery poses').toBeGreaterThanOrEqual(recoveryLeast());
    expect(move.strike.length, 'counts of strike poses the line writes').toBeGreaterThan(0);
    for (const n of move.strike) expect(n, 'strike poses').toBeGreaterThan(0);
  });
});
