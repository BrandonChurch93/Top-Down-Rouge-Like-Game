// THE DEV PAGE'S OWN SINKS KEEP WHAT THE SCENE'S SINK CAN DO (src/world/bodies/dev/whole-sink.ts).
// THE FAULT, MEASURED Dec 10, 2026 by src/world/bodies/dev/sight-glint-still.mjs on the elite Brigand Crossbowman of
// LA1.6, seed 20261202: "TypeError: sink.add is not a function" at sightGlint, asked by the scene's drawnTopOver
// (src/scenes/level/measure.ts) for the rise of his health mark, through the page's flashAs: the page spread the
// scene's measuring sink, which holds `add` and `picture` by its kind. The page alone: the game hands a painter the
// scene's sink itself.
import { describe, expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { wholeSink } from '../../../src/world/bodies/dev/whole-sink';

/** A sink that holds its functions by its kind, as the scene's measuring sink does. */
class ByKind implements WorldSink {
  shapes: string[] = [];
  frames: string[] = [];
  add(shape: Parameters<WorldSink['add']>[0]): void { this.shapes.push(shape); }
  picture(frame: string): void { this.frames.push(frame); }
}
class Worded extends ByKind {
  made: string[] = [];
  shapeOf(frame: string): void { this.made.push(frame); }
}

describe('a sink of the dev page made from the scene\'s', () => {
  it('lays a shape and a picture into a sink that holds its functions by its kind', () => {
    const scene = new ByKind();
    const page = wholeSink(scene);
    expect(typeof page.add).toBe('function');
    expect(typeof page.picture).toBe('function');
    page.picture('a-frame', 0, 0, 1, 1, 0, 0xffffff, 1);
    page.add('disc', 0, 0, 1, 1, 0, 0xffffff, 1);
    expect(scene.frames).toEqual(['a-frame']);
    expect(scene.shapes).toEqual(['disc']);
    expect(page.shapeOf).toBeUndefined();
  });

  it('keeps the word shapeOf where the scene\'s sink has it, and no other way', () => {
    const scene = new Worded();
    const page = wholeSink(scene);
    expect(typeof page.shapeOf).toBe('function');
    page.shapeOf!('a-frame', 0, 0, 1, 1, 0, 0xffffff, 1);
    expect(scene.made).toEqual(['a-frame']);
  });

  it('keeps the fields and the functions of a sink that holds them as its own', () => {
    const laid: string[] = [];
    const scene = { heightPx: 7, add: (shape: string) => { laid.push(shape); }, picture: (frame: string) => { laid.push(frame); } } as unknown as WorldSink;
    const page = wholeSink(scene) as WorldSink & { heightPx: number };
    expect(page.heightPx).toBe(7);
    page.add('disc', 0, 0, 1, 1, 0, 0xffffff, 1);
    page.picture('a-frame', 0, 0, 1, 1, 0, 0xffffff, 1);
    expect(laid).toEqual(['disc', 'a-frame']);
  });
});
