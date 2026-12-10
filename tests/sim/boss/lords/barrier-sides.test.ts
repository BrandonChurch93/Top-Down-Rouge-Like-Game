// No rule of a lord raises a barrier with a side of no length (the lead's row of Dec 5, 2026, 8:13 PM MT:
// "read every call that raises a barrier in the lords files (src/sim/boss/lords, all eight lands), list each
// maker with its least and greatest sides by the data, and add ONE test in your folder that fails if any of
// them can raise a barrier with a side under a least you name from the plan or the data"). Why: the scene's
// loop that asks a danger mark under a solid's box ran without end on a box with a side of 8.88e-16 L (cured
// by the scene's builder, 834eeabf: a strip under its own fineness holds no mark). This file ends the question
// for the lords: which of their rules raise a barrier, and how small a side of one can be.
//
// THE MAKERS, by reading (Dec 5, 2026): ONE. The lords' frame is the one place that asks the field to raise
// (frame.ts, standProp), for a prop its card calls solid; ONE card stands a solid prop: V3 Pike Wall of
// Castellan Vane (vane.ts), its two pike rows. Every other prop of the eight lords is not solid (the Queen's
// copies, the Pharaoh's seam, the Sovereign's rim) and raises nothing.
//
// THE LEAST, a PICK (game-plan/ENEMIES-lords.md l.88, V3's Strike: "the two 0.8 L wide segments"; no line of
// the plan names a least side of a barrier): the width the maker's own card states for its prop. A row is a
// lane (geometry.ts, lane): as wide as its card says where it is at least that long, and thinner only where
// it is cut shorter than it is wide. So "no side under the card's stated width" says both that the row is as
// wide as the plan and that it is no shorter than wide. To undo: another least a maker.
//
// A barrier of a lord is a capsule (types.ts, SolidShape): its two SIDES are those of the box it stands in,
// ACROSS (twice its round) and ALONG (its spine and a round at each end).
//
// One clause, one test:
//   1. the census, by the files' own text: the one call that raises, the one card that stands a solid prop;
//      a second of either fails here until it is listed with its least;
//   2. by play, the eight lords through a loop of each of their three phases: every barrier raised is of a
//      listed maker and has no side under its maker's least;
//   3. V3's two rows by the data: across the card's width, along from half the gap to the rim, on the ring's
//      radius of the plan;
//   4. by the plan's numbers alone: the row is longer than it is wide, so the lane is never the short one.
//
// No number of the game is typed here: each is the plan's own line (plan-lords.ts) or the lords' kit.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { BarrierAsk, SolidShape } from '../../../../src/sim/contract/index';
import { enter, kit, lordFixture, own, toPhase } from './helpers';
import type { LordFixture } from './helpers';
import { lordSection } from '../../../../src/sim/boss/lords/numbers';
import { inRange, oneLoop } from './lord-suite';
import { take } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LORDS_DIR = path.resolve(__dirname, '../../../../src/sim/boss/lords');
const LANDS = [1, 2, 3, 4, 5, 6, 7, 8];
const PHASES = [1, 2, 3];

const V3 = 'V3. Pike Wall, Castellan Vane';
const [gap] = take(V3, 'When', 'leaving a NUM L gap at the center');
const [, , wide] = take(V3, 'Strike', '^NUM s, Heavy once at NUM s when the pike tips breach inside the two NUM L wide segments');

/**
 * THE LIST OF MAKERS: each card of a lord that stands a solid prop, with the land of its lord, the file that
 * writes it and its least side (the PICK above: the width its own card states). A new maker is added here,
 * with its least from its own card, in the rev that brings it.
 */
const MAKERS: Record<string, { land: number; file: string; least: number }> = {
  V3: { land: 1, file: 'vane.ts', least: wide! },
};

/** The lines of code of a file of the lords, the comments left out (a line that begins one, or lies in one). */
function code(file: string): string[] {
  return fs.readFileSync(path.join(LORDS_DIR, file), 'utf8').split('\n').filter((line) => !/^\s*(\/\/|\/\*|\*)/.test(line));
}

/** How often a pattern stands in the code of each file of the lords: only the files where it does. */
function census(pattern: RegExp): Record<string, number> {
  const found: Record<string, number> = {};
  for (const file of fs.readdirSync(LORDS_DIR).filter((n) => n.endsWith('.ts')).sort()) {
    const n = code(file).reduce((sum, line) => sum + (line.match(pattern)?.length ?? 0), 0);
    if (n > 0) found[file] = n;
  }
  return found;
}

/** The two sides of the box a solid stands in, and its spine. */
function sides(shape: SolidShape): { across: number; along: number; spine: number } {
  if (shape.kind === 'circle') return { across: 2 * shape.r, along: 2 * shape.r, spine: 0 };
  const spine = 2 * Math.hypot(shape.hx, shape.hy);
  return { across: 2 * shape.r, along: spine + 2 * shape.r, spine };
}

interface Raised { land: number; card: string; phase: number; shape: SolidShape }

/** A lord's fixture whose field writes down every barrier it is asked to raise, and raises it as before. */
function watched(land: number, raised: Raised[]): LordFixture {
  const f = lordFixture({ land });
  const field = f.ctx.modules.field as { raise?: (state: LordFixture['state'], ctx: LordFixture['ctx'], ask: BarrierAsk) => number | undefined };
  const before = field.raise!;
  field.raise = (state, ctx, ask) => {
    raised.push({ land, card: own(f).card, phase: own(f).phase, shape: { ...ask.shape } });
    return before(state, ctx, ask);
  };
  return f;
}

/** The eight lords through a loop of each phase; every barrier raised on the way. Played once for the file. */
let played: Raised[] | null = null;
const unplayed: string[] = [];
function play(): Raised[] {
  if (played !== null) return played;
  const raised: Raised[] = [];
  for (const land of LANDS) {
    const f = watched(land, raised);
    const cards = new Set<string>();
    enter(f);
    for (const phase of PHASES) {
      toPhase(f, phase);
      expect(own(f).phase).toBe(phase);
      // From where the phase stands to the first tell of its next loop, and that whole loop: every slot of
      // the phase's order, and its entry card where it has one.
      const loop = oneLoop(f, (g) => { cards.add(own(g).card); inRange(g); });
      expect(loop.length).toBeGreaterThan(0);
    }
    // Every card of his three loops, and each card a phase begins with once, was played under the watch.
    const section = lordSection(f.data, land);
    const owed = [...section.order.flat(), ...section.entry.filter((e): e is string => e !== null)];
    expect(owed.filter((card) => !cards.has(card)), `the cards of land ${land} not played`).toEqual([]);
    // What the play did not reach, said and not hidden: a fallback or a signature that stands in no loop. The
    // census of clause 1 reads those by their text.
    const all = [...new Set([...owed, section.fallback, section.signature])];
    unplayed.push(...all.filter((card) => !cards.has(card)));
  }
  played = raised;
  return raised;
}

describe('no rule of a lord raises a barrier with a side under its card\'s stated width', () => {
  it('1. the census: one call that raises (frame.ts, standProp), one card that stands a solid prop (vane.ts)', () => {
    // The one ask of the field to raise a barrier.
    expect(census(/field\.raise\b/g)).toEqual({ 'frame.ts': 1 });
    // No barrier is made past the field.
    expect(census(/class:\s*'barrier'|raiseBarrier/g)).toEqual({});
    // The field's list is read on one line alone, the frame's hold of a held lord (frame.ts, holdProps; the
    // lead's yes of Dec 6, 2026, 12:26 AM MT): it finds the barrier a prop of his was laid as, by the id the
    // raise gave, his owner's word and his own body, and makes none; the one word it writes is the `until`,
    // by the one tick his clock is held, so no side of a barrier is written there.
    expect(census(/field\.barriers\b/g)).toEqual({ 'frame.ts': 1 });
    expect(code('frame.ts').filter((line) => /field\.barriers\b/.test(line)).map((line) => line.trim())).toEqual([
      "const standing = state.field.barriers?.find((b) => b.id === prop.barrier && b.owner === 'boss' && b.ownerId === body.id);",
    ]);
    expect(code('frame.ts').filter((line) => /\bstanding\b/.test(line) && !/const standing =/.test(line)).map((line) => line.trim())).toEqual(['if (standing !== undefined) standing.until += 1;']);
    // The one caller of standProp beside its own line.
    expect(census(/(?<!function )\bstandProp\(/g)).toEqual({ 'vane.ts': 1 });
    // A prop's `solid` is said plainly, true or false, so that this census can read it: no other word. The
    // one line that is neither is the word's own type (seam.ts, LordProp).
    expect(census(/\bsolid:(?!\s*(?:true|false)\b)/g)).toEqual({ 'seam.ts': 1 });
    expect(code('seam.ts').filter((line) => /\bsolid:(?!\s*(?:true|false)\b)/.test(line)).map((line) => line.trim())).toEqual(['solid: boolean;']);
    // The solid props: as many files and lines as the list of makers holds.
    const files: Record<string, number> = {};
    for (const m of Object.values(MAKERS)) files[m.file] = (files[m.file] ?? 0) + 1;
    expect(census(/\bsolid:\s*true\b/g)).toEqual(files);
    // The frame raises a prop only where it is solid.
    expect(code('frame.ts').some((line) => /if \(prop\.solid && shape !== null\) \{/.test(line))).toBe(true);
  });

  it('2. by play, the eight lords through a loop of each phase: every barrier raised is a listed maker\'s, no side under its least', () => {
    const raised = play();
    // Something was raised: the play reaches the one maker.
    expect(raised.length).toBeGreaterThan(0);
    expect([...new Set(raised.map((r) => `${r.land} ${r.card}`))].sort()).toEqual(Object.entries(MAKERS).map(([card, m]) => `${m.land} ${card}`).sort());
    for (const r of raised) {
      const m = MAKERS[r.card]!;
      const s = sides(r.shape);
      expect(Number.isFinite(s.across) && Number.isFinite(s.along), `${r.card}: sides that are numbers`).toBe(true);
      expect(m.least).toBeGreaterThan(0);
      expect(s.across, `${r.card} of land ${r.land}: across`).toBeGreaterThanOrEqual(m.least);
      expect(s.along, `${r.card} of land ${r.land}: along`).toBeGreaterThanOrEqual(m.least);
    }
    const least = Math.min(...raised.flatMap((r) => [sides(r.shape).across, sides(r.shape).along]));
    const most = Math.max(...raised.flatMap((r) => [sides(r.shape).across, sides(r.shape).along]));
    console.log(`LORD BARRIER SIDES by play: ${raised.length} raised by ${[...new Set(raised.map((r) => r.card))].join(', ')}; the least side ${least} L, the greatest ${most} L; cards of a section not played: ${unplayed.join(', ') || 'none'}`);
  });

  it('3. V3\'s two rows by the data: across the card\'s width, along from half the gap to the rim', () => {
    const rows = play().filter((r) => r.card === 'V3');
    // Two rows a Pike Wall, in Phase II alone (l.92 "Only Phase II uses it").
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.length % 2).toBe(0);
    expect([...new Set(rows.map((r) => r.phase))]).toEqual([2]);
    const f = lordFixture();
    const ringR = kit(f).ringR;
    const long = ringR - gap! / 2;
    for (const r of rows) {
      expect(r.shape.kind).toBe('capsule');
      const s = sides(r.shape);
      expect(s.across).toBeCloseTo(wide!, 9);
      expect(s.along).toBeCloseTo(long, 9);
      expect(s.spine).toBeCloseTo(long - wide!, 9);
    }
    console.log(`LORD BARRIER SIDES of V3: ${rows.length} rows; across ${sides(rows[0]!.shape).across} L, along ${sides(rows[0]!.shape).along} L, spine ${sides(rows[0]!.shape).spine} L; ring ${ringR} L, gap ${gap} L, wide ${wide} L`);
  });

  it('4. by the plan\'s numbers alone: a row is longer than it is wide, so its lane is never the short one', () => {
    const f = lordFixture();
    const ringR = kit(f).ringR;
    expect(wide!).toBeGreaterThan(0);
    expect(gap!).toBeGreaterThan(0);
    // geometry.ts, head: a stretch at least as long as the lane is wide is a capsule along it, as wide as the
    // card says; a shorter one is a capsule across it, as round as the stretch is long, down to nothing.
    expect(ringR - gap! / 2).toBeGreaterThanOrEqual(MAKERS['V3']!.least);
    // The ring Vane fights in is the plan's (ENEMIES-lords.md l.27): the locked ring of his fight has it.
    enter(f);
    expect(f.state.boss!.ring!.r).toBe(ringR);
  });
});
