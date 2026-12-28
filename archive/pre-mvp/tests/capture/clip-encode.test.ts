// The clip's pictures go to the encoder one after another as they are drawn; none is kept on the disk unless
// asked (tools/views.mjs, writeClip). Why: a picture of the upright phone is a PNG of several megabytes, a
// clip holds one a step, and a folder of them outgrew the disk of the machine that records (the capture
// report of Dec 6, 2026, 12:11 PM MT). The pictures here are made by the encoder's own test source, so no
// size of the game is typed; the cases are skipped by name on a machine that has no encoder.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { tooLarge } from '../../tools/keep.mjs';
import { at, config } from '../../tools/lib.mjs';
import { pngSize, sha256 } from '../../tools/lib/game-page.mjs';
import { CLIP_CAP, ENCODER, capWords, clipCap, encoderFound, encoderWords, fileLimit, keptClipCap, writeClip } from '../../tools/views.mjs';

/** The time one case may take: the encoder is started a few times on pictures of a thumb's size. */
const CASE_MS = 60_000;
// The hooks and any case that names none stand on it too, never on the runner's own limit (tests/capture/time-limits.test.ts).
vi.setConfig({ testTimeout: CASE_MS, hookTimeout: CASE_MS });
const has = encoderFound() !== null;
/** The test pictures: how many, how wide and high (even and odd sides both), and the clip's pictures a second. */
const SHAPES = [{ name: 'even', width: 64, height: 48 }, { name: 'odd', width: 63, height: 47 }];
const COUNT = 12;
const FPS = 6;

/**
 * The pictures the encoder cannot make small: its test source under noise that is new on every picture, so
 * that the quality word alone gives a large clip and a limit has something to hold. Test sizes, none of the game.
 */
const ROUGH = { name: 'rough', width: 128, height: 96, count: 24 };
/** The parts of the size the quality word alone gives that a limit is set at: a half and a quarter. */
const PARTS = [2, 4];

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
  const rough = join(dir, `source-${ROUGH.name}`);
  mkdirSync(rough);
  const made = spawnSync(ENCODER.program, ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `testsrc=size=${ROUGH.width}x${ROUGH.height}:rate=${FPS},noise=alls=100:allf=t+u`, '-frames:v', String(ROUGH.count), join(rough, 'frame-%05d.png')], { encoding: 'utf8' });
  if (made.status !== 0) throw new Error(`the encoder made no rough test pictures: ${made.stderr}`);
  frames.set(ROUGH.name, readdirSync(rough).sort().map((name) => readFileSync(join(rough, name))));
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

// A clip is made to be kept, and no file as large as repo.maxFileMb is kept (tools/keep.mjs). The look
// sample's clip on the upright phone came to 60,012,201 bytes by the quality word alone (the capture report of
// Dec 10, 2026): the encoder is held to a rate reckoned from the limit, and what is too large all the same is refused.
describe('a clip held under a limit', () => {
  const seconds = ROUGH.count / FPS;
  const rough = (): Buffer[] => frames.get(ROUGH.name) as Buffer[];
  const bytesOf = (name: string): number => statSync(join(dir, name)).size;

  it.skipIf(!has)('stays under a limit of a half and of a quarter of what the quality word alone gives, with every picture in it', async () => {
    const pictures = rough();
    expect(pictures).toHaveLength(ROUGH.count);
    const free = await writeClip({ count: ROUGH.count, fps: FPS, file: rel('free.mp4'), framesDir: null, picture: async (k: number) => pictures[k] });
    const alone = bytesOf('free.mp4');
    for (const part of PARTS) {
      const limit = Math.floor(alone / part);
      const cap = clipCap(limit, seconds);
      const held = await writeClip({ count: ROUGH.count, fps: FPS, file: rel(`held-${part}.mp4`), framesDir: null, picture: async (k: number) => pictures[k], under: cap });
      expect(bytesOf(`held-${part}.mp4`), `a limit of ${limit} bytes, 1 of ${part} of ${alone}`).toBeLessThan(limit);
      expect(held).toEqual(free);
    }
  }, CASE_MS);

  it.skipIf(!has)('shows the pictures of before, picture for picture, where the limit lies far above it', async () => {
    // The file itself differs (the encoder writes its own words into it); what a player sees does not.
    const shown = (name: string): string => {
      const read = spawnSync(ENCODER.program, ['-loglevel', 'error', '-i', join(dir, name), '-f', 'md5', '-'], { encoding: 'utf8' });
      expect(read.status, read.stderr).toBe(0);
      return read.stdout.trim();
    };
    for (const from of [SHAPES[0].name, ROUGH.name]) {
      const pictures = frames.get(from) as Buffer[];
      await writeClip({ count: pictures.length, fps: FPS, file: rel(`${from}-free.mp4`), framesDir: null, picture: async (k: number) => pictures[k] });
      const cap = keptClipCap(pictures.length / FPS);
      expect(bytesOf(`${from}-free.mp4`)).toBeLessThan(cap.bytes);
      await writeClip({ count: pictures.length, fps: FPS, file: rel(`${from}-held.mp4`), framesDir: null, picture: async (k: number) => pictures[k], under: cap });
      expect(shown(`${from}-held.mp4`), from).toBe(shown(`${from}-free.mp4`));
      expect(shown(`${from}-held.mp4`)).toMatch(/^MD5=[0-9a-f]+$/);
    }
  }, CASE_MS);

  it.skipIf(!has)('refuses by name a clip that is as large as its limit all the same, and leaves no file', async () => {
    const pictures = rough();
    await writeClip({ count: ROUGH.count, fps: FPS, file: rel('free-again.mp4'), framesDir: null, picture: async (k: number) => pictures[k] });
    const rate = clipCap(Math.floor(bytesOf('free-again.mp4') / PARTS[0]), seconds);
    // The rate of a limit the encoder can hold, and a limit of one byte: no clip lies under it.
    const none = { ...rate, bytes: 1 };
    const file = rel('too-large.mp4');
    await expect(writeClip({ count: ROUGH.count, fps: FPS, file, framesDir: null, picture: async (k: number) => pictures[k], under: none }))
      .rejects.toThrow(new RegExp(`as large as its limit of ${none.bytes} bytes or larger.*${none.bitsASecond} bits a second.*not written`));
    expect(existsSync(at(file))).toBe(false);
  }, CASE_MS);

  it('reckons the rate so that the ride\'s seconds and the buffer\'s together spend its share of the limit and no bit more', () => {
    const limit = fileLimit(config().repo.maxFileMb);
    for (const s of [seconds, COUNT / FPS, ROUGH.count]) {
      const cap = clipCap(limit, s);
      const most = CLIP_CAP.share * limit * 8;
      expect(cap.bytes).toBe(limit);
      expect(Number.isInteger(cap.bitsASecond) && Number.isInteger(cap.bufferBits)).toBe(true);
      expect(cap.bitsASecond * (s + CLIP_CAP.bufferSeconds)).toBeLessThanOrEqual(most);
      expect((cap.bitsASecond + 1) * (s + CLIP_CAP.bufferSeconds)).toBeGreaterThan(most);
      expect(cap.bufferBits).toBe(Math.floor(cap.bitsASecond * CLIP_CAP.bufferSeconds));
      expect(clipCap(limit, s + s).bitsASecond).toBeLessThan(cap.bitsASecond);
    }
    expect(CLIP_CAP.share).toBeGreaterThan(0);
    expect(CLIP_CAP.share).toBeLessThan(1);
    expect(CLIP_CAP.bufferSeconds).toBeGreaterThan(0);
    expect(() => clipCap(limit, 0)).toThrow(/length is above 0/);
    expect(() => clipCap(0, seconds)).toThrow(/limit is a size above 0/);
    expect(() => clipCap(1, limit)).toThrow(/cannot be held under 1 bytes/);
  });

  it('takes its limit from the config, at the very byte from which the keeping refuses a file', () => {
    const { maxFileMb } = config().repo;
    const limit = fileLimit(maxFileMb);
    expect(tooLarge(limit, maxFileMb)).toBe(true);
    expect(tooLarge(limit - 1, maxFileMb)).toBe(false);
    expect(keptClipCap(seconds)).toEqual(clipCap(limit, seconds));
    expect(() => fileLimit(0)).toThrow(/repo\.maxFileMb/);
  });

  it('is given to every clip the tool writes, and said in the clip\'s line', () => {
    // Each place of tools/views.mjs that writes a clip of the game hands writeClip its cap.
    const source = readFileSync(at('tools/views.mjs'), 'utf8');
    const calls = source.split('\n').filter((line) => /await writeClip\(/.test(line));
    expect(calls.length).toBeGreaterThan(0);
    for (const line of calls) expect(line, line.trim()).toMatch(/under: cap\b/);
    const cap = keptClipCap(seconds);
    const said = capWords({ capBitsASecond: cap.bitsASecond, capBytes: cap.bytes });
    expect(said).toContain(`${cap.bitsASecond} bits a second`);
    expect(said).toContain(`${cap.bytes} bytes of repo.maxFileMb`);
    expect(capWords({})).toBe('');
    for (const tool of ['tools/views.mjs', 'tools/view.mjs']) {
      const lines = readFileSync(at(tool), 'utf8').split('\n').filter((line) => line.includes('console.log(') && line.includes('heldWords('));
      expect(lines.length, tool).toBeGreaterThan(0);
      for (const line of lines) expect(line.includes('capWords(r)'), tool).toBe(true);
    }
  });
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

  it('name the cap\'s rate and buffer where a cap is given, and are the words of before where none is', () => {
    const cap = clipCap(fileLimit(config().repo.maxFileMb), COUNT / FPS);
    const free = encoderWords({ door: true }, FPS, 'a/clip.mp4');
    const held = encoderWords({ door: true }, FPS, 'a/clip.mp4', cap);
    expect(encoderWords({ door: true }, FPS, 'a/clip.mp4', null)).toEqual(free);
    for (const word of [CLIP_CAP.rate, CLIP_CAP.buffer]) expect(free).not.toContain(word);
    expect(held[held.indexOf(CLIP_CAP.rate) + 1]).toBe(String(cap.bitsASecond));
    expect(held[held.indexOf(CLIP_CAP.buffer) + 1]).toBe(String(cap.bufferBits));
    // The quality word stays: the cap rules only where the pictures are dear.
    expect(held[held.indexOf('-crf') + 1]).toBe(ENCODER.quality);
    const without = held.filter((_, k) => ![CLIP_CAP.rate, CLIP_CAP.buffer].includes(held[k]) && ![CLIP_CAP.rate, CLIP_CAP.buffer].includes(held[k - 1]));
    expect(without).toEqual(free);
  });
});

// A clip of the same pictures is the same file, whenever and wherever it is made: the lead's word of Dec 12,
// 2026 (pr157 (4)): "the stored rides and the film stand on a ride being the same twice". MEASURED that day:
// the clip of screens-menus made twice on one tree ended on one state of the game and was two files, and the
// very same 1,200 pictures given twice to the encoder alone, with the tool's own words, were two files too
// (they parted from picture 683). The encoder, held to a rate, shares the rate between the pictures it works
// on at once by how far each has come at that moment, which is the machine's timing and no word of ours; and
// the count of pictures it works on at once is the machine's count of cores. Held to one thread it has neither.
describe('a clip made twice of the same pictures', () => {
  /** The encoder's own word for its count of threads, and the count the tool gives it (tools/views.mjs, ENCODER). */
  const THREADS_WORD = '-threads';
  const threads = (ENCODER as Record<string, unknown>).threads;
  /** Pictures large and many enough that the encoder works on several at once, and a limit that bites. Test sizes, none of the game. */
  const TWICE = { name: 'twice', width: 640, height: 480, count: 96, times: 4 };
  /**
   * The time this one case may take. Held to one thread the encoder makes its five clips here in 30 s alone
   * (MEASURED Dec 12, 2026, twice; 10 s before, on every core); beside the folder's other files it is given more.
   */
  const TWICE_MS = 4 * CASE_MS;
  let pictures: Buffer[] = [];

  beforeAll(() => {
    if (!has) return;
    const folder = join(dir, `source-${TWICE.name}`);
    mkdirSync(folder);
    const made = spawnSync(ENCODER.program, ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `testsrc=size=${TWICE.width}x${TWICE.height}:rate=${FPS},noise=alls=100:allf=t+u`, '-frames:v', String(TWICE.count), join(folder, 'frame-%05d.png')], { encoding: 'utf8' });
    if (made.status !== 0) throw new Error(`the encoder made no test pictures: ${made.stderr}`);
    pictures = readdirSync(folder).sort().map((name) => readFileSync(join(folder, name)));
  });

  it('names one thread to the encoder, as a word of the clip and not of its source, with a limit and without', () => {
    expect(threads, 'ENCODER.threads').toBe(String(1));
    const cap = clipCap(fileLimit(config().repo.maxFileMb), COUNT / FPS);
    for (const words of [encoderWords({ door: true }, FPS, 'a/clip.mp4'), encoderWords({ door: true }, FPS, 'a/clip.mp4', cap), encoderWords({ folder: 'a/b' }, FPS, 'a/clip.mp4', cap)]) {
      const at_ = words.indexOf(THREADS_WORD);
      expect(at_, words.join(' ')).toBeGreaterThan(words.indexOf('-i'));
      expect(words[at_ + 1]).toBe(threads);
      expect(words.filter((word) => word === THREADS_WORD)).toHaveLength(1);
    }
  });

  it.skipIf(!has)('is one file, byte for byte, under a limit that bites', async () => {
    expect(pictures).toHaveLength(TWICE.count);
    const seconds = TWICE.count / FPS;
    await writeClip({ count: TWICE.count, fps: FPS, file: rel('twice-free.mp4'), framesDir: null, picture: async (k: number) => pictures[k] });
    const cap = clipCap(Math.floor(statSync(join(dir, 'twice-free.mp4')).size / PARTS[0]), seconds);
    const hashes: string[] = [];
    for (let k = 0; k < TWICE.times; k++) {
      await writeClip({ count: TWICE.count, fps: FPS, file: rel(`twice-${k}.mp4`), framesDir: null, picture: async (n: number) => pictures[n], under: cap });
      hashes.push(sha256(readFileSync(join(dir, `twice-${k}.mp4`))));
    }
    expect(new Set(hashes).size, hashes.map((h) => h.slice(0, 12)).join(' ')).toBe(1);
  }, TWICE_MS);
});
