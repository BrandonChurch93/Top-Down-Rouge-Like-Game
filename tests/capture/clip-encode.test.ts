// The clip's pictures go to the encoder one after another as they are drawn; none is kept on the disk unless
// asked (tools/views.mjs, writeClip). Why: a picture of the upright phone is a PNG of several megabytes, a
// clip holds one a step, and a folder of them outgrew the disk of the machine that records (the capture
// report of Dec 6, 2026, 12:11 PM MT). The pictures here are made by the encoder's own test source, so no
// size of the game is typed; the cases are skipped by name on a machine that has no encoder.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { at } from '../../tools/lib.mjs';
import { pngSize, sha256 } from '../../tools/lib/game-page.mjs';
import { ENCODER, encoderFound, encoderWords, writeClip } from '../../tools/views.mjs';

/** The time one case may take: the encoder is started a few times on pictures of a thumb's size. */
const CASE_MS = 60_000;
// The hooks and any case that names none stand on it too, never on the runner's own limit (tests/capture/time-limits.test.ts).
vi.setConfig({ testTimeout: CASE_MS, hookTimeout: CASE_MS });
const has = encoderFound() !== null;
/** The test pictures: how many, how wide and high (even and odd sides both), and the clip's pictures a second. */
const SHAPES = [{ name: 'even', width: 64, height: 48 }, { name: 'odd', width: 63, height: 47 }];
const COUNT = 12;
const FPS = 6;

let dir = '';
const rel = (...parts: string[]): string => relative(at('.'), join(dir, ...parts));
const frames = new Map<string, Buffer[]>();

beforeAll(() => {
  mkdirSync(at('out/work'), { recursive: true });
  dir = mkdtempSync(join(at('out/work'), 'clip-encode-test-'));
  if (!has) return;
  for (const shape of SHAPES) {
    const folder = join(dir, `source-${shape.name}`);
    mkdirSync(folder);
    const made = spawnSync(ENCODER.program, ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `testsrc=size=${shape.width}x${shape.height}:rate=${FPS}`, '-frames:v', String(COUNT), join(folder, 'frame-%05d.png')], { encoding: 'utf8' });
    if (made.status !== 0) throw new Error(`the encoder made no test pictures: ${made.stderr}`);
    // The encoder numbers its files from 1; the tool's own names begin at 0, so the pictures are read here in their order.
    frames.set(shape.name, readdirSync(folder).sort().map((name) => readFileSync(join(folder, name))));
  }
});

afterAll(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
});

describe('a clip written as its pictures come', () => {
  it.skipIf(!has)('is the clip the encoder makes of the same pictures from a folder, byte for byte, with even sides and with odd', async () => {
    for (const shape of SHAPES) {
      const pictures = frames.get(shape.name) as Buffer[];
      expect(pictures).toHaveLength(COUNT);
      // The way of before: the pictures in a folder under the tool's names, the encoder reading the folder.
      const folder = rel(`folder-${shape.name}`);
      const kept = await writeClip({ count: COUNT, fps: FPS, file: rel(`kept-${shape.name}.mp4`), framesDir: folder, picture: async (k: number) => pictures[k] });
      const fromFolder = rel(`from-folder-${shape.name}.mp4`);
      const old = spawnSync(ENCODER.program, encoderWords({ folder }, FPS, fromFolder), { encoding: 'utf8' });
      expect(old.status, old.stderr).toBe(0);
      // The way of now: no folder.
      const piped = await writeClip({ count: COUNT, fps: FPS, file: rel(`piped-${shape.name}.mp4`), framesDir: null, picture: async (k: number) => pictures[k] });
      const hashes = [`from-folder-${shape.name}.mp4`, `kept-${shape.name}.mp4`, `piped-${shape.name}.mp4`].map((name) => sha256(readFileSync(join(dir, name))));
      expect(new Set(hashes).size, shape.name).toBe(1);
      expect(piped).toEqual({ ...pngSize(pictures[0]), pictures: COUNT });
      expect(kept).toEqual(piped);
    }
  }, CASE_MS);

  it.skipIf(!has)('keeps no picture on the disk unless a folder is named, and then each as it was given, under the names the folder had before', async () => {
    const pictures = frames.get(SHAPES[0].name) as Buffer[];
    // A folder that is not there yet: the clip's own folder is made with it, as a still's is.
    const out = rel('alone', 'deeper');
    await writeClip({ count: COUNT, fps: FPS, file: `${out}/clip.mp4`, framesDir: null, picture: async (k: number) => pictures[k] });
    expect(readdirSync(at(out))).toEqual(['clip.mp4']);
    await writeClip({ count: COUNT, fps: FPS, file: `${out}/clip.mp4`, framesDir: `${out}/clip-frames`, picture: async (k: number) => pictures[k] });
    expect(readdirSync(at(out)).sort()).toEqual(['clip-frames', 'clip.mp4']);
    const names = readdirSync(at(`${out}/clip-frames`)).sort();
    expect(names).toEqual(pictures.map((_, k) => `frame-${String(k).padStart(5, '0')}.png`));
    names.forEach((name, k) => expect(readFileSync(at(`${out}/clip-frames/${name}`)).equals(pictures[k]), name).toBe(true));
  }, CASE_MS);

  it.skipIf(!has)('asks for one picture at a time, the next only when the one before is with the encoder', async () => {
    const pictures = frames.get(SHAPES[0].name) as Buffer[];
    let open = 0;
    let most = 0;
    const order: number[] = [];
    await writeClip({
      count: COUNT, fps: FPS, file: rel('one-at-a-time.mp4'), framesDir: null,
      picture: async (k: number) => {
        open++;
        most = Math.max(most, open);
        order.push(k);
        await new Promise((done) => setTimeout(done, 1));
        open--;
        return pictures[k];
      },
    });
    expect(most).toBe(1);
    expect(order).toEqual(pictures.map((_, k) => k));
  }, CASE_MS);

  it.skipIf(!has)('leaves no half clip when a picture cannot be drawn, and says what the drawing said', async () => {
    const pictures = frames.get(SHAPES[0].name) as Buffer[];
    const file = rel('broken-draw.mp4');
    const middle = Math.floor(COUNT / 2);
    await expect(writeClip({
      count: COUNT, fps: FPS, file, framesDir: null,
      picture: async (k: number) => {
        if (k === middle) throw new Error('the page is gone');
        return pictures[k];
      },
    })).rejects.toThrow(/the page is gone/);
    expect(existsSync(at(file))).toBe(false);
  }, CASE_MS);

  it.skipIf(!has)('leaves no half clip when the encoder refuses the pictures, and says so with the encoder\'s words', async () => {
    const file = rel('broken-encode.mp4');
    await expect(writeClip({ count: COUNT, fps: FPS, file, framesDir: null, picture: async () => Buffer.from('no picture at all') }))
      .rejects.toThrow(/These bytes are no PNG|the encoder failed/);
    expect(existsSync(at(file))).toBe(false);
    // Pictures that are PNGs by their head and nothing after it: the encoder itself refuses them.
    const head = (frames.get(SHAPES[0].name) as Buffer[])[0].subarray(0, 64);
    await expect(writeClip({ count: COUNT, fps: FPS, file, framesDir: null, picture: async () => head })).rejects.toThrow(/the encoder failed/);
    expect(existsSync(at(file))).toBe(false);
  }, CASE_MS);

  it.skipIf(!has)('refuses a clip of no picture before the encoder is started', async () => {
    const file = rel('none.mp4');
    await expect(writeClip({ count: 0, fps: FPS, file, framesDir: null, picture: async () => Buffer.alloc(0) })).rejects.toThrow(/holds no picture/);
    expect(existsSync(at(file))).toBe(false);
  }, CASE_MS);
});

describe('the encoder\'s words', () => {
  it('differ between a folder and the door by where the pictures come from alone', () => {
    const fromFolder = encoderWords({ folder: 'a/b' }, FPS, 'a/clip.mp4');
    const fromDoor = encoderWords({ door: true }, FPS, 'a/clip.mp4');
    const at_ = (words: string[]): number => words.indexOf('-i');
    expect(fromFolder[at_(fromFolder) + 1]).toBe(at('a/b/frame-%05d.png'));
    expect(fromDoor[at_(fromDoor) + 1]).toBe('-');
    // After the source the words are the same: the same codec, the same quality, the same file.
    expect(fromDoor.slice(at_(fromDoor) + 2)).toEqual(fromFolder.slice(at_(fromFolder) + 2));
    expect(fromDoor.at(-1)).toBe(at('a/clip.mp4'));
    for (const words of [fromFolder, fromDoor]) {
      expect(words[words.indexOf('-framerate') + 1]).toBe(String(FPS));
      expect(words[words.indexOf('-c:v', at_(words)) + 1]).toBe(ENCODER.codec);
      expect(words[words.indexOf('-crf') + 1]).toBe(ENCODER.quality);
    }
    expect(() => encoderWords({}, FPS, 'a/clip.mp4')).toThrow(/a folder or the door/);
  });
});
