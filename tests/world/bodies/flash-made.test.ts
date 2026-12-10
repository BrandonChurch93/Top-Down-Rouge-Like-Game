// THE FLASH MADE AT THE DRAW (the lead's order of Dec 4, 2026, 4:17 PM MT: "which frames of your folders are flash
// frames ..., the flash frame of each kind as the draw must make it (the rule by which today's frame is made from its
// plain frame, so that the scene can match it within 1 of 255), and a test that holds the made flash to today's
// frames. No look changes."). The rule is src/world/bodies/flash.ts (flashOf, flashFrom). This file holds it to every
// flash frame of the bodies' builder's five parts as it lies in assets-src/ today: pixel for pixel, no channel off.
// SINCE THE LEAD'S RULING OF Dec 4, 2026, 11:12 PM MT the flash of a whole key is a file of assets-src/ (flash/<key>.png,
// written by derive.py as before) and a frame of no pack (part.json names it no more; flash-out.test.ts): this file
// reads those FILES. The flash of the two layers of a head that travels stays a frame of part.json.
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { FLASH, flashFrom, flashOf } from '../../../src/world/bodies/flash';
import { BODY_TEST_LIMIT_MS } from './limit';
import { readPng } from './png';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const ROOT = resolve('.');
/** The bodies' builder's parts that hold flash frames (the giants' are their painter's, the knight's his). */
const BODIES = ['body-la1-boar-raider', 'body-la1-gargoyle-hound', 'body-la1-boar-raider-elite', 'body-la1-gargoyle-hound-elite', 'body-la1-ogre-knight'] as const;
/** The two that are painted with a head as a layer of its own (crest.py): their layers' flash stays stored. */
const WITH_LAYERS = ['body-la1-boar-raider-elite', 'body-la1-gargoyle-hound-elite'];
/** `of`: of a key with its dark edge baked into it (assets-src/body-common/bake.py), the plain key's file and its edge's. */
type Frame = { name: string; file: string; of?: [string, string] };
const framesOf = (part: string): Map<string, Frame> => {
  const said = JSON.parse(readFileSync(join(ROOT, 'assets-src', part, 'part.json'), 'utf8')) as { frames: Frame[] };
  return new Map(said.frames.map((f) => [f.name, f]));
};
/** How many bytes of two pictures of one size differ. */
const off = (a: Uint8Array, b: Uint8Array): number => {
  let n = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
  return n;
};

describe('THE FLASH MADE AT THE DRAW: the rule (flash.ts) against today\'s flash frames of the bodies', () => {
  it('the rule: every pixel white and as clear as the plain frame\'s own; a wholly clear pixel is nothing; the plain frame\'s colours are not read', () => {
    const FULL = 0xff;
    const plain = Uint8Array.from([10, 20, 30, FULL, 200, 100, 50, 1, 9, 9, 9, 0, 0, 0, 0, 128]);
    expect([...flashOf(plain)]).toEqual([FULL, FULL, FULL, FULL, FULL, FULL, FULL, 1, 0, 0, 0, 0, FULL, FULL, FULL, 128]);
    // the same shape, whatever the colours under it
    const other = plain.map((v, i) => (i % 4 === 3 ? v : FULL - v));
    expect([...flashOf(other)]).toEqual([...flashOf(plain)]);
    expect(() => flashOf(Uint8Array.from([1, 2, 3]))).toThrow();
  });

  it('a flash frame\'s name says which plain frame it is the shape of: the whole key\'s; the two layers of a head that travels are named as stored', () => {
    expect(flashFrom(`a-part/${FLASH.prefix}move-1`)).toBe('a-part/move-1');
    for (const layer of FLASH.stored) expect(flashFrom(`a-part/${FLASH.prefix}${layer}move-1`)).toBeNull();
    // what is no flash frame is none
    expect(() => flashFrom('a-part/move-1')).toThrow();
    expect(() => flashFrom('a-part/edge-move-1')).toThrow();
  });

  for (const part of BODIES) {
    it(`${part}: the flash file of every whole key (flash/<key>.png) is what the rule makes of the plain key, pixel for pixel (no channel off); every key has one, and part.json names none of them for a pack; of a key with its edge baked in, the draw's flash holds all of it and the edge too`, () => {
      const frames = framesOf(part);
      const flashes = [...frames.keys()].filter((n) => n.startsWith(FLASH.prefix));
      // what part.json still names of the flash is what the draw cannot make: the layers, where the part has them
      expect(flashes.filter((n) => flashFrom(`${part}/${n}`) !== null)).toEqual([]);
      expect(flashes.length > 0).toBe(WITH_LAYERS.includes(part));
      // every whole key of the part (what is no edge, no flash and no layer)
      const keys = [...frames.keys()].filter((n) => !n.startsWith(FLASH.prefix) && !n.startsWith('edge-') && !FLASH.stored.some((l) => n.startsWith(l)));
      expect(keys.length).toBeGreaterThan(0);
      for (const name of keys) {
        expect(flashFrom(`${part}/${FLASH.prefix}${name}`)).toBe(`${part}/${name}`);
        const frame = frames.get(name)!;
        const key = readPng(join(ROOT, 'assets-src', part, frame.of?.[0] ?? frame.file)), flash = readPng(join(ROOT, 'assets-src', part, 'flash', `${name}.png`));
        expect([flash.width, flash.height]).toEqual([key.width, key.height]);
        expect(`${name}: ${off(flashOf(key.rgba), flash.rgba)} bytes off`).toBe(`${name}: 0 bytes off`);
        if (frame.of === undefined) continue;
        // THE BAKED EDGE: the frame the pack holds is the key WITH its dark edge, and the draw makes the flash of
        // that frame's shape: the white lies over the edge too for the hit's length (the lead's ruling of Dec 6,
        // 2026, 1:25 AM MT, (a): "TAKEN AS IT IS for the regulars"). Held here so that it is not forgotten: the
        // draw's flash is nowhere fainter than the plain key's and holds pixels the plain key's has none of.
        const drawn = flashOf(readPng(join(ROOT, 'assets-src', part, frame.file)).rgba);
        let fainter = 0, more = 0;
        for (let i = 3; i < drawn.length; i += 4) {
          if (drawn[i]! < flash.rgba[i]!) fainter++;
          if (drawn[i]! > 0 && flash.rgba[i] === 0) more++;
        }
        expect(`${name}: ${fainter} px fainter`).toBe(`${name}: 0 px fainter`);
        expect(more, `${name}: the baked key's shape reaches no further than the plain key's`).toBeGreaterThan(0);
      }
      // and flash/ holds no file that is no key's
      expect(readdirSync(join(ROOT, 'assets-src', part, 'flash')).sort()).toEqual(keys.map((k) => `${k}.png`).sort());
    });
  }

  for (const part of WITH_LAYERS) {
    it(`${part}, RED CONTROL: the flash of a layer (the head, what stays) is NOT the shape of its plain frame, which holds its share of the outline (crest.py): the rule would lay the flash over the outline too, so these stay stored`, () => {
      const frames = framesOf(part);
      const stored = [...frames.keys()].filter((n) => n.startsWith(FLASH.prefix) && flashFrom(`${part}/${n}`) === null);
      expect(stored.length).toBeGreaterThan(0);
      let wider = 0;
      for (const name of stored) {
        const layer = frames.get(name.slice(FLASH.prefix.length));
        expect(`${name} of ${layer?.name}`).toBe(`${name} of ${name.slice(FLASH.prefix.length)}`);
        const plain = readPng(join(ROOT, 'assets-src', part, layer!.file)), flash = readPng(join(ROOT, 'assets-src', part, frames.get(name)!.file));
        expect([flash.width, flash.height]).toEqual([plain.width, plain.height]);
        const rule = flashOf(plain.rgba);
        // the rule's shape holds today's whole (no pixel of the flash is clearer in the rule's) and is wider by the outline
        let less = 0, more = 0;
        for (let i = 3; i < rule.length; i += 4) { if (rule[i]! < flash.rgba[i]!) less++; else if (rule[i]! > flash.rgba[i]!) more++; }
        expect(`${name}: ${less} px less`).toBe(`${name}: 0 px less`);
        if (more > 0) wider++;
      }
      // every one of them: were this ever not so (the outline laid by frames of its own), the list of the stored is to be read again
      expect(wider).toBe(stored.length);
    });
  }
});
