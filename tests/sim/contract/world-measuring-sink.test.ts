// A PAINTER ASKED OUTSIDE THE DRAW (T52; the scene's builder's sentence of Dec 6, 2026, 5:14 AM MT, whole in
// his own words; src/contracts/world.ts is the lead's, lent by name). One sentence at WorldPainter: a painter
// may be asked into a sink that keeps nothing and only measures what is laid (the scene's,
// src/scenes/level/measure.ts), with an item that is no body of the state and at a moment that is not the
// picture's; so it keeps no memory between askings and reads nothing but its item and its sink. Held here are
// the contract's words, and that what they lean on is so: the file they name stands, and a sink with neither
// `shapeOf` nor `laidBox` is a sink of the contract (by tsc). What each painter does is held by its owner.
// No number is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** The scene's file of the sink that measures, as the sentence names it. */
const MEASURE = 'src/scenes/level/measure.ts';

/** The comment over the painter's interface, as one run of words: the comment's stars and line ends taken out. */
function sentenceOver(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8');
  const at = text.indexOf('export interface WorldPainter {');
  expect(at, 'the interface WorldPainter in src/contracts/world.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldPainter: a painter may be asked outside the draw, into a sink that only measures', () => {
  it('the sentence says who asks, with what item, at what moment, and what follows for a painter', () => {
    const said = sentenceOver();
    for (const bound of [
      'A painter may be asked OUTSIDE the draw, into a sink that keeps nothing and only measures what is laid',
      `the scene's, ${MEASURE}`,
      'with an item that is no body of the state (an id the state does not hold, or a body\'s own item moved)',
      'at a moment that is not the picture\'s (whole steps before and after it, within the body\'s act)',
      'So a painter keeps no memory between askings and reads nothing but its item and its sink',
      'an asking need not be of a body that stands',
      'Such a sink has no shapeOf and no laidBox, and may leave cutFoot unread',
    ]) expect(said, bound).toContain(bound);
  });

  it('the file the sentence names stands, and measures by a painter and an item', () => {
    const text = fs.readFileSync(path.join(ROOT, MEASURE), 'utf8');
    expect(text).toMatch(/painter: WorldPainter/);
  });

  it('a sink with neither shapeOf nor laidBox is a sink of the contract, and a painter laid into it is asked no more than its item and that sink', () => {
    const laid: string[] = [];
    // The sink that measures: the two calls every sink has, and neither of the two a measuring sink has not.
    const sink: WorldSink = { add: (shape) => { laid.push(String(shape)); }, picture: (frame) => { laid.push(frame); } };
    expect(['shapeOf' in sink, 'laidBox' in sink]).toEqual([false, false]);
    const painter: WorldPainter = (item, into) => { into.picture(item.look, item.x, item.y, item.size, item.size, item.angle, item.id, item.size); };
    const item = { id: 0, look: 'none', x: 0, y: 0, size: 0, angle: 0 } as unknown as WorldItem;
    painter(item, sink);
    painter(item, sink);
    expect(laid).toEqual([item.look, item.look]);
  });
});
