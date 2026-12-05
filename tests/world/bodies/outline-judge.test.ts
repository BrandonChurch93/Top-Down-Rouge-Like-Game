// THE JUDGE OF A BODY'S OUTLINE AS BAKED (the lead's ruling of Dec 4, 2026, 2:47 PM MT, THE OUTLINE, point 3:
// "3.0 to 1 stays the number REPORTED for every body on every painted floor of its land; the judge's GATE for a
// body with the dark edge alone is 2.0 to 1 ... A body that falls under its gate on a floor of its own land is
// not packed before the lead has looked").
// The judge is assets-src/body-common/outline-judge.py: it measures the game's own stills of every painted body
// (a browser's work, no test's) and writes proof/outline-judge.json. What is held here: that the file speaks of
// the frames as they lie (one sha256 over each part's edge folder, said by the judge and read here, so a bake
// after the judge's run is red until the judge has run again), of the data's strength, of the four windows and
// both places of land 1's painted floor, and that no number of it is under the gate.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const FILE = join(ROOT, 'assets-src/body-common/proof/outline-judge.json');
/** The bodies' painter's parts, each with the form the dev page lays it in. */
const MINE: [string, string][] = [
  ['body-la1-boar-raider', 'regular'], ['body-la1-gargoyle-hound', 'regular'],
  ['body-la1-boar-raider-elite', 'elite'], ['body-la1-gargoyle-hound-elite', 'elite'], ['body-la1-ogre-knight', 'regular'],
  // the knight's painter's two parts, whose lines of the register are this folder's (index.ts, PAINTED): judged
  // before they are packed (rule 7 of kit/addenda/027-the-outlines-pale-line.md), and held as the five are, so
  // a bake of theirs after the judge's run is red here until the judge has run again
  ['body-la1-brigand-crossbowman', 'regular'], ['body-la1-warhorn-herald', 'regular'],
];
interface Place { worst: number; best: number; patches: number[] }
interface Cut { sidePx: number; sideL: number; midPx: number; placePx: [number, number] }
interface Whole { worst: number; atPx: [number, number]; places: number; under: number; underAt: [number, number, number][] }
interface InWindow { pxPerL: number; palest: Place; darkest: Place; beside: Record<string, Record<string, number>>; whole: Whole }
interface Judge {
  strength: number; line: number; gate: number; patches: number; windows: string[]; floors: string[]; underGate: string[]; checkWorst: number;
  tick: number; besideL: number; cuts: Record<string, Record<string, Cut>>; underGateWhole: string[];
  cutsBeside: Record<string, Record<string, { sideL: number; sidePx: number; palest: [number, number]; darkest: [number, number] }>>;
  bodies: Record<string, { part: string; edges: string | null; windows: Record<string, InWindow> }>;
}
/**
 * THE PLACES OF THE WHOLE FLOOR UNDER THE GATE, as named to the lead on Dec 5, 2026 (rule 7 of
 * kit/addenda/027-the-outlines-pale-line.md: a body under its gate on a floor of its own land is named to the lead).
 * The judge sweeps the window's whole still of land 1's painted floor and names these without stopping; a (body,
 * window) more is red here until it is named too, one fewer is red until this list is shortened. LOOKED AT by the
 * bodies' painter at 100% on that day: 15 of the 17 places of these 11 lie over a prop's picture (the tree stump of
 * the upright phone's still, the stone ruin at the sideways phone's edge), 2 on the floor itself (the Boar Raider,
 * wide, by the purple flowers at the still's upper edge; the Herald, upright phone, on a dark tuft of grass).
 */
const NAMED_WHOLE = [
  'body-la1-boar-raider.regular, wide', 'body-la1-boar-raider.regular, phoneUpright', 'body-la1-boar-raider.regular, phoneSideways',
  'body-la1-gargoyle-hound.regular, phoneUpright', 'body-la1-ogre-knight.regular, phoneUpright',
  'body-la1-brigand-crossbowman.regular, phoneUpright', 'body-la1-brigand-crossbowman.regular, phoneSideways',
  'body-la1-warhorn-herald.regular, phoneUpright', 'body-la1-warhorn-herald.regular, phoneSideways',
  'enemy_la1_giant_boar_raider.giant, phoneUpright', 'enemy_la1_siege_breaker_ogre.boss, phoneUpright',
];
const judge = (existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : null) as Judge | null;
const config = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, unknown> };
const settings = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8')) as Record<string, { value: unknown }>;

function edgesSha(part: string): string {
  const folder = join(ROOT, 'assets-src', part, 'edge');
  const h = createHash('sha256');
  for (const name of readdirSync(folder).filter((n) => n.endsWith('.png')).sort()) { h.update(Buffer.from(name, 'utf8')); h.update(readFileSync(join(folder, name))); }
  return h.digest('hex');
}

describe('the judge of the outline as baked', () => {
  it('has run: its file stands, on the data\'s strength, in the four windows, on both places of land 1\'s painted floor, nine patches each', () => {
    expect(judge, 'assets-src/body-common/proof/outline-judge.json is not there: run outline-still.mjs --judge, then outline-judge.py').not.toBeNull();
    expect(judge!.strength).toBe(settings['edge_ivory_strength']!.value);
    expect([...judge!.windows].sort()).toEqual(Object.keys(config.windows).filter((w) => typeof config.windows[w] === 'object').sort());
    expect(judge!.floors).toEqual(['palest', 'darkest']);
    expect(judge!.patches).toBe(9);
    // the plan's line is the number reported (game-plan/BALANCE-feel.md l.217); the gate is the lead's, and never over the line
    expect(judge!.line).toBe(3);
    expect(judge!.gate).toBeLessThanOrEqual(judge!.line);
  });

  it.each(MINE)('%s (%s): the judge measured the edge frames as they lie, and none of its numbers is under the gate', (part, form) => {
    const b = judge?.bodies[`${part}.${form}`];
    expect(b, `the judge names no ${part}.${form}`).toBeDefined();
    expect(b!.edges, `${part}: baked after the judge's run; run the judge again`).toBe(edgesSha(part));
    const under: string[] = [];
    for (const w of judge!.windows) for (const f of judge!.floors) {
      const place = b!.windows[w]![f as 'palest' | 'darkest'];
      expect(place.patches.length).toBe(judge!.patches);
      expect(place.worst).toBe(Math.min(...place.patches));
      if (place.worst < judge!.gate) under.push(`${w}, ${f}: ${place.worst.toFixed(2)}`);
    }
    expect(under, `${part}: under the gate ${judge!.gate}`).toEqual([]);
  });

  // The lead's ruling of Dec 5, 2026, 2:15 AM MT: "the cut's size into the judge's file, and one line more: the judge
  // prints the floor's cut, the window and the tick it read, so a moved number names its cause next time" (MEASURED that
  // day: the numbers of 1:05 AM had moved because the judge read the ice's floors, cut 7.0 L, for its own of 5.4 L).
  it('says what it read: the tick, and in each window each cut\'s side in L and in px, its middle and its place in the still', () => {
    expect(Number.isInteger(judge!.tick)).toBe(true);
    const sides = new Set<number>();
    for (const w of judge!.windows) for (const f of judge!.floors) {
      const cut = judge!.cuts[w]![f]!;
      sides.add(cut.sideL);
      const pxPerL = Object.values(judge!.bodies)[0]!.windows[w]!.pxPerL;
      expect(cut.sidePx, `${w}, ${f}: the side in px is the side in L at the window's px a L`).toBe(Math.round(cut.sideL * pxPerL));
      expect(cut.midPx).toBeGreaterThan(0);
      expect(cut.midPx).toBeLessThan(cut.sidePx);
      expect(cut.placePx.every((n) => Number.isInteger(n) && n >= 0)).toBe(true);
    }
    expect(sides.size, 'one side in L for every window and both places').toBe(1);
  });

  // The same ruling: "say which of the five would fall under 2.0 on a floor cut 1 L larger or smaller; a gate held by
  // 0.08 on an unkept cut is not held". The cut is kept above; the cuts a L beside it gate as it does.
  it('holds the gate on the cut a L smaller and a L larger, found by the same search of the same still', () => {
    const [side] = [...new Set(judge!.windows.flatMap((w) => judge!.floors.map((f) => judge!.cuts[w]![f]!.sideL)))];
    const under: string[] = [];
    for (const w of judge!.windows) {
      expect(judge!.cutsBeside[w]!['smaller']!.sideL).toBeCloseTo(side! - judge!.besideL, 9);
      expect(judge!.cutsBeside[w]!['larger']!.sideL).toBeCloseTo(side! + judge!.besideL, 9);
      for (const [name, b] of Object.entries(judge!.bodies)) for (const n of ['smaller', 'larger']) for (const f of judge!.floors) {
        const v = b.windows[w]!.beside[n]![f]!;
        if (!(v >= judge!.gate)) under.push(`${name}, ${w}, a L ${n}, ${f}: ${v}`);
      }
    }
    expect(judge!.besideL).toBeGreaterThan(0);
    expect(under, `under the gate ${judge!.gate} on a cut beside the kept one`).toEqual([]);
  });

  it('sweeps the whole floor of every window, and names under the gate there no (body, window) but those named to the lead', () => {
    expect(judge!.underGateWhole).toEqual(NAMED_WHOLE);
    const found: string[] = [];
    for (const [name, b] of Object.entries(judge!.bodies)) for (const w of judge!.windows) {
      const whole = b.windows[w]!.whole;
      expect(whole.places).toBeGreaterThan(0);
      expect(whole.underAt.length).toBe(whole.under);
      expect(whole.underAt.every(([, , v]) => v < judge!.gate)).toBe(true);
      if (whole.worst < judge!.gate) found.push(`${name}, ${w}`);
    }
    expect(found).toEqual(NAMED_WHOLE);
  });

  it('names no body under the gate, the giants\' painter\'s among them, and measured each one\'s edge frames as they lie', () => {
    expect(judge!.underGate).toEqual([]);
    const stale = Object.entries(judge!.bodies).filter(([, b]) => b.edges !== edgesSha(b.part)).map(([name]) => name);
    expect(stale, 'baked after the judge\'s run; run the judge again').toEqual([]);
    for (const [name, b] of Object.entries(judge!.bodies)) for (const w of judge!.windows) for (const f of judge!.floors) {
      expect(b.windows[w]![f as 'palest' | 'darkest'].worst, `${name}, ${w}, ${f}`).toBeGreaterThanOrEqual(judge!.gate);
    }
  });
});
