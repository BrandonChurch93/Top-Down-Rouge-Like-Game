// A DEAD BODY WHOSE OWN DEATH IS SPENT IS DRAWN NO MORE (the lead's word of Dec 7, 2026, 9:35 PM MT: "The early return
// in regular.ts at alpha 0: YES, red first, in your next sha").
// The contract (src/contracts/world.ts, WorldItem.deadAt): the scene lists a dead body "for the longest death of the
// plan's clip table", and "A painter draws nothing of it once its own death is spent". The scene's listing
// (src/scenes/level/bodies.ts, deadBodyListedTicks) is the same for every regular, and longer than the death most
// parts play: MEASURED in the real level (assets-src/body-common/proof/tougher-states.json), a dying regular was
// drawn about half as many times again as its death has ticks, and laid a frame every time. This file holds that
// the painter of every regular body of this folder lays NOTHING from the tick its own death ends to the last tick
// the scene lists it, and still lays the body on the tick before (the red control: the test can fall).
// Every length is read by its name: the death from the part's own clips (clip.ts), the listing from the scene.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { PAINTED, furtherPictures, plainLines } from '../../../src/world/bodies/index';
import { regularBody, SHADOW_FRAME } from '../../../src/world/bodies/regular';
import type { FrameBook, FrameFacts } from '../../../src/world/bodies/regular';
import { deadBodyListedTicks } from '../../../src/scenes/level/bodies';
import { BODY_TEST_LIMIT_MS } from './limit';
import { withWord } from './made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

/** The tick a body of the test died on: the test's own, no number of the game. */
const DIED = 1000;
const item = (look: string, form: string, over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'enemy', id: 7, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: 0, deadAt: DIED, ...over });
type Laid = { frame: string; alpha: number };
/** A sink that writes down every picture, every made shape (made.ts) and every stand-in shape a painter lays. */
function sink(now: number): { laid: Laid[]; sink: WorldSink } {
  const laid: Laid[] = [];
  return { laid, sink: withWord({ now, add: (shape, _x, _y, _sx, _sy, _rot, _colour, alpha) => { laid.push({ frame: `shape ${String(shape)}`, alpha }); }, picture: (frame, _x, _y, _sx, _sy, _rot, _tint, alpha) => { laid.push({ frame, alpha }); } } as WorldSink) };
}
/** The test's own frames (a picture's size and anchor, none of the game's): a part with its edge a frame of its own, and a part with the edge baked. */
const FACTS: FrameFacts = { wL: 1, hL: 2, ax: 0.5, ay: 0.9 };
const BOOKS: readonly (readonly [string, FrameBook])[] = [['the edge a frame of its own', () => FACTS], ['the edge baked', (name) => (name.includes('/edge-') ? null : { ...FACTS, baked: true })]];
/** What a dead body may still carry: nothing, a hit's flag, the ice's flag, both. */
const FLAGS: readonly number[] = [0, FLAG.flash, FLAG.stunned, FLAG.flash | FLAG.stunned];

/** Every regular body of the folder, a line a look and form, with each picture it may carry and the death its part plays. */
function cases(): { name: string; look: string; form: string; picture: number | undefined; part: string; death: number; listed: number; painter: (frames: FrameBook) => (item: WorldItem, sink: WorldSink) => void }[] {
  const lines = plainLines();
  const pictures = furtherPictures();
  return PAINTED.flatMap((b) => b.forms.flatMap((form) => {
    const line = lines.find((l) => l.look === b.id && l.form === form);
    if (!line) throw new Error(`no line of the bodies names ${b.id} as ${form}`);
    const listed = deadBodyListedTicks(form as Parameters<typeof deadBodyListedTicks>[0]);
    const elite = b.elite === true;
    const own = [{ picture: undefined as number | undefined, part: b.part }];
    // the further pictures of a row, each by the number the scene hands it under (index.ts, furtherPictures)
    const further = pictures.filter((f) => f.id === b.id && f.form === form).map((f) => ({ picture: f.picture as number | undefined, part: f.part }));
    return [...own, ...further].map((p) => ({ name: `${b.id} as ${form}${p.picture === undefined ? '' : `, picture ${p.picture}`}`, look: b.id, form, picture: p.picture, part: p.part, death: regularBody(b.id, p.part, elite).clips.death.ticks, listed, painter: line.painter }));
  }));
}

describe('A DEAD BODY WHOSE OWN DEATH IS SPENT (src/world/bodies/regular.ts; src/contracts/world.ts, WorldItem.deadAt)', () => {
  const all = cases();

  it('the folder holds regular bodies whose death is shorter than the scene\'s listing of a dead body: the case is real', () => {
    expect(all.length).toBeGreaterThan(0);
    expect(all.filter((c) => c.death < c.listed).length).toBeGreaterThan(0);
  });

  it('THE RED CONTROL: on the last tick inside its death every body still lays its own key', () => {
    for (const c of all) {
      for (const [book, frames] of BOOKS) {
        const s = sink(DIED + c.death - 1);
        c.painter(frames)(item(c.look, c.form, c.picture === undefined ? {} : { picture: c.picture }), s.sink);
        const own = s.laid.filter((l) => l.frame.startsWith(`${c.part}/`) && l.alpha > 0);
        expect(`${c.name}, ${book}: ${own.length > 0 ? 'its key laid' : 'nothing of its part laid'}`).toBe(`${c.name}, ${book}: its key laid`);
      }
    }
  });

  it('FROM THE TICK ITS DEATH ENDS TO THE LAST TICK THE SCENE LISTS IT a dead body lays nothing: no key, no edge, no shadow, no made shape, under no flag', () => {
    const wrong: string[] = [];
    let asked = 0;
    for (const c of all) {
      for (const [book, frames] of BOOKS) {
        const paint = c.painter(frames);
        for (const flags of FLAGS) {
          for (let now = DIED + c.death; now <= DIED + c.listed; now++) {
            const s = sink(now);
            paint(item(c.look, c.form, { flags, ...(c.picture === undefined ? {} : { picture: c.picture }) }), s.sink);
            asked++;
            if (s.laid.length > 0) wrong.push(`${c.name}, ${book}, flags ${flags}, ${now - DIED} ticks dead (its death ${c.death}): ${s.laid.map((l) => `${l.frame === SHADOW_FRAME ? 'the shadow' : l.frame} at ${l.alpha}`).join(', ')}`);
          }
        }
      }
    }
    expect(asked).toBeGreaterThan(0);
    expect(wrong.slice(0, 6)).toEqual([]);
  });
});
