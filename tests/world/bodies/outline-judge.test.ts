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
interface Judge {
  strength: number; line: number; gate: number; patches: number; windows: string[]; floors: string[]; underGate: string[]; checkWorst: number;
  bodies: Record<string, { part: string; edges: string | null; windows: Record<string, Record<string, Place | number>> }>;
}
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
      const place = b!.windows[w]![f] as Place;
      expect(place.patches.length).toBe(judge!.patches);
      expect(place.worst).toBe(Math.min(...place.patches));
      if (place.worst < judge!.gate) under.push(`${w}, ${f}: ${place.worst.toFixed(2)}`);
    }
    expect(under, `${part}: under the gate ${judge!.gate}`).toEqual([]);
  });

  it('names no body under the gate, the giants\' painter\'s among them, and measured each one\'s edge frames as they lie', () => {
    expect(judge!.underGate).toEqual([]);
    const stale = Object.entries(judge!.bodies).filter(([, b]) => b.edges !== edgesSha(b.part)).map(([name]) => name);
    expect(stale, 'baked after the judge\'s run; run the judge again').toEqual([]);
    for (const [name, b] of Object.entries(judge!.bodies)) for (const w of judge!.windows) for (const f of judge!.floors) {
      expect((b.windows[w]![f] as Place).worst, `${name}, ${w}, ${f}`).toBeGreaterThanOrEqual(judge!.gate);
    }
  });
});
