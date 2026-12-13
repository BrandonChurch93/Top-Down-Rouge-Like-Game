// THE TICK A DYING BIG BODY BEGINS TO PALE, SAID BY ITS OWN FOLDER (src/world/bodies/big/fade.ts,
// bigDeathFadeTicks; asked by the scene's builder on Dec 10, 2026: the chest a giant leaves is listed from the
// fade of his last death key, and the scene counted that tick itself by the plan's four keys, which is this
// folder's count for three or four death keys alone).
// What is held is the painter's own drawing: the body's keys are laid as strong at the tick said as on the tick
// before, weaker on the tick after, and not at all at the death's end. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../../src/contracts/world';
import type { FrameBook, FrameFacts } from '../../../../src/world/bodies/regular';
import { bigDeathFadeTicks } from '../../../../src/world/bodies/big/fade';
import { BODIES, LINES, WAITING, bigDeathBoxL } from '../../../../src/world/bodies/big/index';
import keysJson from '../../../../src/world/bodies/big/keys.json';
import { partKeys } from '../../../../src/world/bodies/big/plan';
import type { PartName } from '../../../../src/world/bodies/big/plan';

const KEYS = Object.keys(keysJson.parts) as PartName[];
const FACTS: FrameFacts = { wL: 4, hL: 3, ax: 0.5, ay: 0.875 };
const every: FrameBook = () => FACTS;
const partOf = (look: string, form: string): PartName => KEYS.find((k) => partKeys(k).look === look && partKeys(k).form === form)!;

/** The word a baked edge's frame begins with (the painters ask `edge-<key>` beside `<key>`): an edge is not the body's own key. */
const EDGE_WORD = 'edge-';
const DEAD = 1000;

/** How strong the painter lays the body's own keys at a tick after its death: the strongest of them; 0 where it lays none. */
function strength(paint: WorldPainter, look: string, form: string, after: number): number {
  const part = partOf(look, form);
  let most = 0;
  const picture = (name: string, _x: number, _y: number, _w: number, _h: number, _rot: number, _rgb: number, alpha: number): void => {
    if (name.startsWith(`${part}/`) && !name.slice(part.length + 1).startsWith(EDGE_WORD)) most = Math.max(most, alpha);
  };
  const item = { kind: 'enemy', id: 3, x: 5, y: 6, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: 0, deadAt: DEAD } as WorldItem;
  paint(item, { now: DEAD + after, add: () => { /* none */ }, picture, shapeOf: picture } as unknown as WorldSink);
  return most;
}

describe('bigDeathFadeTicks: the ticks from a big body\'s death to the first tick of its fade', () => {
  it('answers every big body the game names with a whole count of ticks inside its death', () => {
    expect(BODIES.length).toBeGreaterThan(0);
    for (const b of BODIES) {
      const from = bigDeathFadeTicks(b.look, b.form), box = bigDeathBoxL(b.look, b.form, undefined, every);
      expect(from, `${b.look} ${b.form}`).not.toBeNull();
      expect(Number.isInteger(from), `${b.look} ${b.form}: ${from}`).toBe(true);
      expect(from!).toBeGreaterThan(0);
      expect(box, `${b.look} ${b.form}`).not.toBeNull();
      expect(from!, `${b.look} ${b.form}`).toBeLessThan(box!.ticks);
    }
  });

  it('is the tick its painter still lays the body whole: as strong as the tick before, weaker on the tick after, gone at the death\'s end', () => {
    for (const b of BODIES) {
      const from = bigDeathFadeTicks(b.look, b.form)!, end = bigDeathBoxL(b.look, b.form, undefined, every)!.ticks;
      const paint = b.painter(every), at = (after: number): number => strength(paint, b.look, b.form, after);
      const whole = at(from);
      expect(whole, `${b.look} ${b.form} at the tick said`).toBeGreaterThan(0);
      expect(at(from - 1), `${b.look} ${b.form} on the tick before`).toBe(whole);
      expect(at(from + 1), `${b.look} ${b.form} on the tick after`).toBeLessThan(whole);
      expect(at(end), `${b.look} ${b.form} at the death's end`).toBe(0);
    }
  });

  // Until Dec 13, 2026 this case was named `... and for a body that waits for its pack`. No body waits since
  // Dec 6, 2026 (./index.ts, WAITING, holds no row), and the game's list is made when the file is loaded
  // (./index.ts, BODIES), so no row laid by a test is read here: the two loops below ask nothing while the list
  // is empty, and the name says so (found by reading, O3693). What a waiting body is answered by the names read at
  // each asking is asked in ./death-box.test.ts.
  it('is null for a look or a form no big body has, and for every line the game does not name, of which there is none while no body waits for its pack', () => {
    const b = BODIES[0]!;
    expect(bigDeathFadeTicks('enemy_of_no_land', b.form)).toBeNull();
    expect(bigDeathFadeTicks(b.look, 'no_such_form')).toBeNull();
    for (const w of WAITING) expect(bigDeathFadeTicks(w.look, w.form), w.look).toBeNull();
    // a line this folder holds and the game does not name (it waits) is asked of no one
    for (const l of LINES.filter((l) => !BODIES.includes(l))) expect(bigDeathFadeTicks(l.look, l.form), l.look).toBeNull();
  });
});
