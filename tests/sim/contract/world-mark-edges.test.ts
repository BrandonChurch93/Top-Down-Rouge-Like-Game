// THE MARKS' EDGES OVER THE WEAPONS' EFFECTS (the lead's order of Dec 6, 2026, 10:03 PM MT; the plan,
// game-plan/ENEMIES-lords.md, Danger marks: "draw marks above weapon effects, never over the rider"). The
// scene lists every hurting danger mark once more after the last weapon's shape, to be painted as its two
// edges alone. The order names three things of the contract:
//   (1) the word on the item: `WorldItem.edges`, optional, the one word true, on that LAST listing alone
//       (the third of a mark that has a line, the second of one that has none, as a boss's);
//       the item says `line` too, so that a painter that reads `line` alone lays the pale line and never
//       the whole mark over the knight (the scene's builder's caution of 10:07 PM MT: "it fails soft");
//   (2) the maker on a boss's and a lord's mark: `WorldItem.maker` stands wherever the rules'
//       Hazard.ownerId names a body, read by the ONE reading makerOf, with its guard makerStrays;
//   (3) a way to ask the knight's laid box: `WorldSink.riderBox`, optional, beside `laidBox`.
// The forms, the readings, the guard and the sentences are held here. The listing (the scene's), the box
// (the view's) and the paint (the marks' painter's) are held by their own tests.
// No number of the game is typed: the one length is the plan's own outset; the ids are the state's.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import * as contract from '../../../src/sim/contract/index';
import { addEnemy, addHazard, makeFixture, shapeBox } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, Hazard } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const OUTSET = settingNumber('mark_paint_outset_L');
const BODY = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('victory_settle_s');
const ROOT = path.resolve(__dirname, '../../..');
/** Three fills of this file, no numbers of the game: nought, a multiplier of one, and the least step of a count. */
const NOUGHT = 0;
const ONE = 1;
const HALF = ONE / (ONE + ONE);
/** Two ids of this file's items: a mark, and the body that made it. */
const MARK = ONE;
const MAKER = MARK + ONE;

/** The word, the reading and the guard this file is about, taken by name so that the file runs where they are not yet. */
const NO_MAKER = (contract as unknown as { NO_MAKER: number }).NO_MAKER;
const makerOf = (contract as unknown as { makerOf: (hazard: Hazard) => number | null }).makerOf;
const makerStrays = (contract as unknown as { makerStrays: (hazards: readonly Hazard[], nextEnemy: number) => string[] }).makerStrays;

/** A hazard's item as the scene lists it first: every field a kind owes, and its maker. */
const first: WorldItem = {
  kind: 'hazard', id: MARK, x: NOUGHT, y: NOUGHT, x2: NOUGHT, y2: NOUGHT, size: OUTSET, size2: NOUGHT, angle: NOUGHT, arc: NOUGHT, facing: ONE,
  look: 'sector.Heavy', form: 'tell', t: NOUGHT, value: NOUGHT, flags: NOUGHT, maker: MAKER,
};
/** Its second listing, the pale line (R123). */
const second: WorldItem = { ...first, line: true };

/** What a painter that knows the three listings lays of an item of the kind hazard. */
function paints(item: WorldItem): 'whole' | 'line' | 'edges' {
  if ((item as { edges?: unknown }).edges === true) return 'edges';
  return item.line === true ? 'line' : 'whole';
}

/** What a painter of before the word lays of it: it reads `line` alone. */
function paintsOld(item: WorldItem): 'whole' | 'line' {
  return item.line === true ? 'line' : 'whole';
}

/** A sink as every sink without the word is written: the two calls every sink owes. */
const bare: WorldSink = { add: () => {}, picture: () => {} };

/** The one rule the word gives the marks' painter: where the sink cannot say the knight's box, nothing of an item with `edges`. */
function mayLayEdges(sink: WorldSink): boolean {
  return (sink as { riderBox?: unknown }).riderBox !== undefined;
}

/** A body of this file beside the rider, of an owner: its fills no number of the game. */
function body(f: Fixture, owner: Enemy['owner']): Enemy {
  const at = { x: f.state.rider.pos.x + BODY + BODY, y: f.state.rider.pos.y };
  return addEnemy(f.state, {
    body: 'enemy_of_this_file', role: '', hpClass: '', form: 'regular', owner, pos: { ...at }, prev: { ...at }, vel: { x: NOUGHT, y: NOUGHT },
    radius: BODY, hurtRadius: BODY, hp: BODY, maxHp: BODY, spawnTick: f.state.clock.tick, onScreenTick: f.state.clock.tick, targetable: true, contact: false, contactClass: 'Graze',
    slowMult: ONE, stunUntil: f.state.clock.tick, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/** A mark in its tell from the rider's place, of an owner and a maker. */
function mark(f: Fixture, owner: Hazard['owner'], ownerId: number): Hazard {
  const at = f.state.rider.pos;
  return addHazard(f.state, {
    ownerId, owner, attack: 'edges', class: 'Hit', phase: 'tell',
    shape: shapeBox(at.x, at.y, at.x + BODY, at.y, BODY), liveAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S), endAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S),
    once: true, own: {},
  });
}

/** The comment over a line of a file, as one run of words: the comment's stars, its ticks and its line ends taken out. */
function sentenceOver(file: string, line: string): string {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const at = text.indexOf(line);
  expect(at, `the line "${line.trim()}" in ${file}`).toBeGreaterThan(-ONE);
  return text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The number of the first line of a plan's file that holds the words, counted from one. */
function planLine(file: string, words: string): number {
  const plan = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
  const line = plan.findIndex((row) => row.includes(words)) + ONE;
  expect(line, words).toBeGreaterThan(NOUGHT);
  return line;
}

const EDGES_LINE = '  readonly edges?: true | undefined;';
const MAKER_LINE = '  readonly maker?: number | undefined;';
const RIDER_BOX_LINE = '  riderBox?(): LaidBox | null;';
const OWNER_ID_LINE = '  ownerId: number;\n  owner: \'enemies\' | \'boss\';';
const ABOVE = 'draw marks above weapon effects, never over the rider';

describe('a hazard\'s item: `edges`, the last listing painted as the two edges alone, over the weapons\' effects', () => {
  it('the word is a may and its one word is true (held by tsc); the first and the second listing say none', () => {
    const optional: undefined extends WorldItem['edges'] ? true : false = true;
    const word: [NonNullable<WorldItem['edges']>] extends [true] ? true : false = true;
    expect([optional, word]).toEqual([true, true]);
    expect('edges' in first).toBe(false);
    expect('edges' in second).toBe(false);
    expect([paints(first), paints(second)]).toEqual(['whole', 'line']);
  });

  it('the last listing is the first with `line` and `edges`: every field of the mark stands on it, the maker too', () => {
    const last: WorldItem = { ...first, line: true, edges: true };
    expect(paints(last)).toBe('edges');
    const { edges, ...rest } = last;
    expect(edges).toBe(true);
    // a mark with a line: the last is its second with one word more; a mark with none (a boss's) has the same last
    expect(rest).toEqual(second);
    expect(last.maker).toBe(first.maker);
  });

  it('it fails soft: the last says `line` too, so a painter of before the word lays the pale line of it and never the whole mark', () => {
    const last: WorldItem = { ...first, line: true, edges: true };
    expect(last.line).toBe(true);
    expect(paintsOld(last)).toBe('line');
    expect(paintsOld(last)).not.toBe('whole');
  });

  it('the sentence over `edges` says where the item is listed, what is painted of it and what is not, and the plan\'s lines by number and in their words', () => {
    const said = sentenceOver('src/contracts/world.ts', EDGES_LINE);
    for (const words of ['after the last weapon', 'the dark outer edge and the pale inner edge', 'no wash, no fill and no front', 'says line too', 'riderBox', 'laidBox']) {
      expect(said, words).toContain(words);
    }
    for (const [file, words] of [
      ['game-plan/ENEMIES-lords.md', ABOVE],
      ['game-plan/GAME-PLAN-settings.md', 'a dark outer edge and a pale inner edge painted inward'],
    ] as const) {
      expect(said, words).toContain(words);
      expect(said, words).toContain(`${path.basename(file)} l.${planLine(file, words)}`);
    }
  });
});

describe('the maker of a mark: a boss\'s and a lord\'s mark name their body as an enemy\'s does', () => {
  it('makerOf reads the body\'s id of a mark that a body made, whichever module owns the mark', () => {
    const f = makeFixture({});
    const foe = body(f, 'enemies');
    const boss = body(f, 'boss');
    expect(makerOf(mark(f, 'enemies', foe.id))).toBe(foe.id);
    expect(makerOf(mark(f, 'boss', boss.id))).toBe(boss.id);
  });

  it('makerOf reads null of a mark no body made, and NO_MAKER is the word a mark says then: a number under every id', () => {
    const f = makeFixture({});
    expect(NO_MAKER).toBeLessThan(NOUGHT);
    expect(NO_MAKER).toBeLessThan(f.state.nextId.enemy);
    expect(makerOf(mark(f, 'enemies', NO_MAKER))).toBeNull();
    expect(makerOf(mark(f, 'boss', NO_MAKER))).toBeNull();
  });

  it('the guard finds nothing where every mark names a body the state has made, or nobody', () => {
    const f = makeFixture({});
    const boss = body(f, 'boss');
    mark(f, 'boss', boss.id);
    mark(f, 'enemies', NO_MAKER);
    expect(makerStrays(f.state.hazards, f.state.nextId.enemy)).toEqual([]);
  });

  it('the guard: a maker that is no whole number, one under NO_MAKER, and an id the state has not given are each a fault that names the mark', () => {
    const wrongs = (f: Fixture): unknown[] => [HALF, NO_MAKER - ONE, Number.NaN, null, 'enemy_of_this_file', f.state.nextId.enemy];
    for (let k = NOUGHT; k < wrongs(makeFixture({})).length; k += ONE) {
      const f = makeFixture({});
      const boss = body(f, 'boss');
      mark(f, 'boss', boss.id);
      const stray = mark(f, 'boss', boss.id);
      const wrong = wrongs(f)[k];
      (stray as unknown as { ownerId: unknown }).ownerId = wrong;
      const faults = makerStrays(f.state.hazards, f.state.nextId.enemy);
      expect([String(wrong), faults.length]).toEqual([String(wrong), f.state.hazards.filter((h) => h === stray).length]);
      expect(faults[NOUGHT]).toContain(`hazard ${stray.id} (${stray.attack})`);
    }
  });

  it('the sentence over Hazard.ownerId names every maker (an enemy, a boss, a lord) and the one reading', () => {
    const said = sentenceOver('src/sim/contract/types.ts', OWNER_ID_LINE);
    for (const words of ['makerOf', 'NO_MAKER', 'a boss', 'a lord']) expect(said, words).toContain(words);
  });

  it('the sentence over the item\'s `maker` reads makerOf and no longer leaves a boss\'s mark out', () => {
    const said = sentenceOver('src/contracts/world.ts', MAKER_LINE);
    expect(said).toContain('makerOf');
    expect(said).toContain('a boss\'s and a lord\'s mark');
    expect(said).not.toContain('Absent: on a boss\'s mark');
    expect(said).not.toContain('where Hazard.owner is \'enemies\'');
  });

  it('the bed asks makerStrays of the marks of every ride', () => {
    const bed = fs.readFileSync(path.join(ROOT, 'tests/sim/integration/bed.ts'), 'utf8');
    expect(bed).toMatch(/makerStrays\(state\.hazards, state\.nextId\.enemy\)/);
  });
});

describe('WorldSink.riderBox: the box about the pictures laid so far for the knight', () => {
  it('is optional: a sink without it is a sink still, and nothing of an item with `edges` is laid then', () => {
    expect('riderBox' in bare).toBe(false);
    expect(mayLayEdges(bare)).toBe(false);
  });

  it('answers a box in L by its lesser corner and its greater, or null where no picture of him was laid; it takes no id', () => {
    const box: LaidBox = { x0: -OUTSET, y0: -OUTSET, x1: OUTSET, y1: OUTSET };
    const laid: WorldSink = { ...bare, riderBox: () => box };
    const none: WorldSink = { ...bare, riderBox: () => null };
    expect(laid.riderBox?.()).toEqual({ x0: -OUTSET, y0: -OUTSET, x1: OUTSET, y1: OUTSET });
    expect(none.riderBox?.()).toBeNull();
    expect([mayLayEdges(laid), mayLayEdges(none)]).toEqual([true, true]);
  });

  it('is nothing in and a box or null out (held by tsc)', () => {
    type Call = NonNullable<WorldSink['riderBox']>;
    const nothingIn: Parameters<Call> extends [] ? true : false = true;
    const boxOrNull: ReturnType<Call> extends LaidBox | null ? true : false = true;
    const nullToo: null extends ReturnType<Call> ? true : false = true;
    const optional: undefined extends WorldSink['riderBox'] ? true : false = true;
    expect([nothingIn, boxOrNull, nullToo, optional]).toEqual([true, true, true, true]);
    // @ts-expect-error the answer is a box or null, never a yes or no
    const wrong: WorldSink = { ...bare, riderBox: () => true };
    expect(typeof wrong.riderBox).toBe('function');
  });

  it('the sentence over riderBox says whose box it is, why it is no asking of laidBox, and the plan\'s line by number and in its words', () => {
    const said = sentenceOver('src/contracts/world.ts', RIDER_BOX_LINE);
    for (const words of ['the kind rider', 'laidBox', 'edges', 'null', 'Absent']) expect(said, words).toContain(words);
    expect(said).toContain(ABOVE);
    expect(said).toContain(`ENEMIES-lords.md l.${planLine('game-plan/ENEMIES-lords.md', ABOVE)}`);
  });
});
