// A clip holds a Level Up hand a named time (the lead's ruling of Dec 6, 2026, 2:14 PM MT: "the recorder holds
// a hand a named time, 2.5 s, said in the caption of the clip; a clip shows the read of a player, not of the
// bot"). The rider of a judged ride picks at once, so his hand stood 21 pictures of 1,200 in the clip of
// land-1 (0.35 s; the capture report of Dec 6, 2026, 1:56 PM MT) and no eye could read it. The pictures here
// are a few bytes each and the rides are made up, so nothing of the game is typed: the time held is read from
// the tool's own word (HAND_HELD).
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { at } from '../../tools/lib.mjs';
import { ENCODER, HAND_HELD, clipLength, encoderFound, heldCount, heldSource, heldWords, writeClip } from '../../tools/views.mjs';

/** The time one case may take: the encoder is started once on pictures of a thumb's size. */
const CASE_MS = 60_000;
// The hooks and any case that names none stand on it too, never on the runner's own limit (tests/capture/time-limits.test.ts).
vi.setConfig({ testTimeout: CASE_MS, hookTimeout: CASE_MS });
/** The made-up clips' pictures a second: the hand's time is then a count of pictures the cases read, never type. */
const FPS = 4;
const HOLD = heldCount(FPS);

type Look = { png: Buffer; hand: string | null; step: number };
/** A made-up ride: a word a picture, null for the level, a name for the hand that stands open on it. */
const rideOf = (hands: (string | null)[]): { look: (j: number) => Promise<Look>; asked: number[] } => {
  const asked: number[] = [];
  return { asked, look: async (j) => { asked.push(j); return { png: Buffer.from(`picture ${j}`), hand: hands[j] ?? null, step: 100 + j }; } };
};
/** The clip as the source gives it, picture by picture, as the words of its pictures. */
const clipOf = async (source: { picture: (k: number) => Promise<Buffer | null> }, most: number): Promise<string[]> => {
  const out: string[] = [];
  for (let k = 0; k < most; k++) {
    const bytes = await source.picture(k);
    if (bytes === null) return out;
    out.push(bytes.toString());
  }
  throw new Error(`the source did not end in ${most} pictures`);
};
const level = (n: number): null[] => Array.from({ length: n }, () => null);
const named = (first: number, n: number): string[] => Array.from({ length: n }, (_, i) => `picture ${first + i}`);

describe('the time a clip holds a hand', () => {
  it('is the ruling\'s, said with the ruling, and is whole pictures at a clip\'s rate', () => {
    expect(HAND_HELD.seconds).toBeGreaterThan(0);
    expect(HAND_HELD.said).toMatch(/Dec 6, 2026, 2:14 PM MT/);
    expect(HOLD).toBe(Math.round(HAND_HELD.seconds * FPS));
    expect(HOLD).toBeGreaterThan(2);
    expect(() => heldCount(0)).toThrow(/above 0/);
  });
});

describe('a clip\'s pictures with its hands held', () => {
  it('gives a ride with no hand as it is, each picture asked once and in order', async () => {
    const ride = rideOf(level(7));
    const source = heldSource({ count: 7, hold: HOLD, look: ride.look });
    expect(await clipOf(source, 100)).toEqual(named(0, 7));
    expect(ride.asked).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(source.held).toEqual([]);
  });

  it('holds a hand the rider closed at once on its last picture until it has stood the named time, then goes on with the ride', async () => {
    // Two pictures of the level, a hand of two pictures, three of the level.
    const ride = rideOf([null, null, 'hand 1', 'hand 1', null, null, null]);
    const source = heldSource({ count: 7, hold: HOLD, look: ride.look });
    const clip = await clipOf(source, 100);
    const more = HOLD - 2;
    expect(clip).toEqual([...named(0, 4), ...Array.from({ length: more }, () => 'picture 3'), ...named(4, 3)]);
    expect(clip).toHaveLength(7 + more);
    // Every picture of the ride is drawn once: a held picture is the same bytes again, never a second drawing.
    expect(ride.asked).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(source.held).toEqual([{ hand: 'hand 1', step: 103, stood: 2, added: more }]);
  });

  it('leaves a hand that stood its time or longer as the ride has it', async () => {
    const ride = rideOf([null, ...Array.from({ length: HOLD + 1 }, () => 'hand 1'), null]);
    const source = heldSource({ count: HOLD + 3, hold: HOLD, look: ride.look });
    expect(await clipOf(source, 100)).toEqual(named(0, HOLD + 3));
    expect(source.held).toEqual([]);
  });

  it('holds each of two hands that follow one another with no picture of the level between, each by its own count', async () => {
    const ride = rideOf([null, 'hand 1', 'hand 2', 'hand 2', null]);
    const source = heldSource({ count: 5, hold: HOLD, look: ride.look });
    const clip = await clipOf(source, 100);
    expect(clip).toEqual([
      'picture 0', 'picture 1', ...Array.from({ length: HOLD - 1 }, () => 'picture 1'),
      'picture 2', 'picture 3', ...Array.from({ length: HOLD - 2 }, () => 'picture 3'), 'picture 4',
    ]);
    expect(source.held).toEqual([{ hand: 'hand 1', step: 101, stood: 1, added: HOLD - 1 }, { hand: 'hand 2', step: 103, stood: 2, added: HOLD - 2 }]);
  });

  it('holds a hand that stands open on the clip\'s last picture too, and one open on its first from the first', async () => {
    const ride = rideOf(['hand 1', null, null, 'hand 2']);
    const source = heldSource({ count: 4, hold: HOLD, look: ride.look });
    const clip = await clipOf(source, 100);
    expect(clip).toEqual(['picture 0', ...Array.from({ length: HOLD - 1 }, () => 'picture 0'), 'picture 1', 'picture 2', 'picture 3', ...Array.from({ length: HOLD - 1 }, () => 'picture 3')]);
    expect(source.held.map((h) => h.hand)).toEqual(['hand 1', 'hand 2']);
  });

  it('refuses a count or a time that is no whole number above 0, and a look that gives no bytes', async () => {
    const ride = rideOf(level(3));
    expect(() => heldSource({ count: 0, hold: HOLD, look: ride.look })).toThrow(/count/);
    expect(() => heldSource({ count: 3, hold: 0, look: ride.look })).toThrow(/hold/);
    const empty = heldSource({ count: 3, hold: HOLD, look: async () => ({ png: null as unknown as Buffer, hand: null, step: 1 }) });
    await expect(empty.picture(0)).rejects.toThrow(/no picture/);
    const order = heldSource({ count: 3, hold: HOLD, look: ride.look });
    await order.picture(0);
    await expect(order.picture(2)).rejects.toThrow(/in their order/);
  });
});

describe('what a clip says of its held hands', () => {
  it('is nothing where no hand was held', () => {
    expect(heldWords([], FPS)).toBe('');
  });

  it('names each hand with its step, how long the ride gave it and how long the clip holds it, and the ruling', () => {
    const words = heldWords([{ hand: 'hand 1', step: 103, stood: 2, added: HOLD - 2 }], FPS);
    expect(words).toContain('step 103');
    expect(words).toContain(`${2} pictures`);
    expect(words).toContain(`${HAND_HELD.seconds} s`);
    expect(words).toContain(HAND_HELD.said);
    expect(words).toContain(`${HOLD - 2} pictures more`);
  });
});

describe('a clip\'s length in its line', () => {
  it('is its stretch and its pictures where no hand is held, as before', () => {
    expect(clipLength({ lengthSeconds: 3, pictures: 3 * FPS, fps: FPS })).toBe(`3 s as ${3 * FPS} pictures at ${FPS} a second`);
    expect(clipLength({ lengthSeconds: 3, pictures: 3 * FPS, ridePictures: 3 * FPS, playsSeconds: 3, fps: FPS })).toBe(`3 s as ${3 * FPS} pictures at ${FPS} a second`);
  });

  it('says the stretch of the ride and how long the clip plays where hands are held', () => {
    const words = clipLength({ lengthSeconds: 3, pictures: 3 * FPS + HOLD - 2, ridePictures: 3 * FPS, playsSeconds: (3 * FPS + HOLD - 2) / FPS, fps: FPS });
    expect(words).toContain(`3 s of the ride as ${3 * FPS} pictures`);
    expect(words).toContain(`${3 * FPS + HOLD - 2} pictures with the held ones`);
    expect(words).toContain(`it plays ${(3 * FPS + HOLD - 2) / FPS} s`);
  });
});

describe('a clip written until its pictures end', () => {
  const has = encoderFound() !== null;
  let dir = '';
  let frames: Buffer[] = [];
  /** The encoder's own test pictures: how many, how wide and high. */
  const COUNT = 6;
  const SIDE = { width: 64, height: 48 };
  beforeAll(() => {
    mkdirSync(at('out/work'), { recursive: true });
    dir = mkdtempSync(join(at('out/work'), 'clip-held-test-'));
    if (!has) return;
    const folder = join(dir, 'source');
    mkdirSync(folder);
    const made = spawnSync(ENCODER.program, ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `testsrc=size=${SIDE.width}x${SIDE.height}:rate=${FPS}`, '-frames:v', String(COUNT), join(folder, 'frame-%05d.png')], { encoding: 'utf8' });
    if (made.status !== 0) throw new Error(`the encoder made no test pictures: ${made.stderr}`);
    frames = readdirSync(folder).sort().map((name) => readFileSync(join(folder, name)));
  });
  afterAll(() => { if (dir) rmSync(dir, { recursive: true, force: true }); });

  it.skipIf(!has)('holds as many pictures as the source gave before its end, the held ones with them, and plays as long', async () => {
    const hands = [null, 'hand 1', null, null, null, null];
    const source = heldSource({ count: COUNT, hold: HOLD, look: async (j: number) => ({ png: frames[j] as Buffer, hand: hands[j] ?? null, step: j }) });
    const file = relative(at('.'), join(dir, 'held.mp4'));
    const written = await writeClip({ fps: FPS, file, framesDir: null, picture: source.picture });
    expect(written.pictures).toBe(COUNT + HOLD - 1);
    expect(written).toMatchObject(SIDE);
    const probe = spawnSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', at(file)], { encoding: 'utf8' });
    if (probe.status === 0) expect(Number(probe.stdout.trim())).toBe(COUNT + HOLD - 1);
  }, CASE_MS);
});
