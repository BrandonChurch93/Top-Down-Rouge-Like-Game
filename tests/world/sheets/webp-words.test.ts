// The WebP writer and reader of the pack (pipeline/art/lib/webp.mjs), held where it goes WRONG and at what it
// promises of the pixels: it works through python3 with Pillow, a tool outside Node, so every road on which
// that tool is missing, was built without WebP, fails, or hands back another picture than it says must end in
// a word that names the fault, never in a sheet written wrong or in an empty file. The tests that pack the
// game's sources only ever meet a machine on which all is well. The roads that need a broken machine are
// walked with the call to the tool answered by this test; the others ask the real tool.
// No number of the game is typed: the sizes and colours are of the test's own pictures.
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Answer = { status: number | null; stdout: Buffer | string; stderr: Buffer | string };
type Call = { command: string; args: string[] };

const hook = vi.hoisted(() => ({ answer: null as null | ((call: { command: string; args: string[] }) => unknown), calls: [] as { command: string; args: string[] }[] }));

vi.mock('node:child_process', async (original) => {
  const real = await original<typeof import('node:child_process')>();
  return {
    ...real,
    spawnSync: (command: string, args: string[], options: object) => {
      hook.calls.push({ command, args });
      return hook.answer ? hook.answer({ command, args }) : real.spawnSync(command, args, options);
    },
  };
});

type Picture = { width: number; height: number; data: Uint8Array };
type Found = { ok: boolean; why?: string; pillow?: string; libwebp?: string; python?: string };
type Webp = {
  webpEncoder: () => Found;
  encodeWebp: (img: Picture) => Buffer;
  encodeWebpLossy: (img: Picture, quality: number) => Buffer;
  encodeWebpAlpha: (img: Picture, quality: number, method: number) => Buffer;
  decodeWebp: (bytes: Uint8Array) => Picture;
};

/** The module anew: it keeps what it found of the machine, and each clause asks a machine of its own. */
const fresh = async (): Promise<Webp> => {
  vi.resetModules();
  return (await import('../../../pipeline/art/lib/webp.mjs')) as unknown as Webp;
};

/** The call that asks the machine what it has (it prints the versions), told from a call that writes or reads. */
const asksMachine = (call: Call): boolean => call.args.some((a) => a.includes('features.check'));
/** A machine on which all is well, as the module reads it. */
const WELL: Answer = { status: 0, stdout: '11.0.0 1.4.0 True 3.12.0\n', stderr: '' };

/** A picture of this test: every pixel another colour, alphas from clear to whole. */
const picture = (w: number, h: number, alphaOf: (i: number) => number = (i) => (i * 37) % 256): Picture => {
  const data = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set([(i * 53 + 7) % 256, (i * 29 + 101) % 256, (i * 11 + 3) % 256, alphaOf(i)], i * 4);
  return { width: w, height: h, data };
};
const QUALITY = 60;
const METHOD = 4;

beforeEach(() => { hook.answer = null; hook.calls = []; });

describe('the WebP tool is missing or cannot write WebP: a word, and nothing written', () => {
  it.each([
    ['python3 or Pillow ends in a fault', { status: 1, stdout: '', stderr: 'ModuleNotFoundError: No module named PIL' }],
    ['python3 cannot be started at all', { status: null, stdout: '', stderr: '' }],
  ] as [string, Answer][])('%s: the machine is said to have no writer, and every one of the four calls says so', async (_, answer) => {
    hook.answer = () => answer;
    const webp = await fresh();
    const why = 'python3 with Pillow is not on this machine';
    expect(webp.webpEncoder()).toEqual({ ok: false, why });
    const img = picture(4, 3);
    expect(() => webp.encodeWebp(img)).toThrow(`no WebP writer: ${why}`);
    expect(() => webp.encodeWebpLossy(img, QUALITY)).toThrow(`no WebP writer: ${why}`);
    expect(() => webp.encodeWebpAlpha(img, QUALITY, METHOD)).toThrow(`no WebP writer: ${why}`);
    expect(() => webp.decodeWebp(new Uint8Array(12))).toThrow(`no WebP reader: ${why}`);
    // the machine is asked once, and no picture is handed to a tool that is not there
    expect(hook.calls.length).toBe(1);
    expect(asksMachine(hook.calls[0]!)).toBe(true);
  });

  it('a Pillow built without WebP: named with its version, and no picture handed to it', async () => {
    hook.answer = () => ({ status: 0, stdout: '9.9.9 None False 3.12.0\n', stderr: '' });
    const webp = await fresh();
    const why = 'Pillow 9.9.9 was built without WebP';
    expect(webp.webpEncoder()).toEqual({ ok: false, why });
    expect(() => webp.encodeWebp(picture(2, 2))).toThrow(`no WebP writer: ${why}`);
    expect(() => webp.decodeWebp(new Uint8Array(12))).toThrow(`no WebP reader: ${why}`);
    expect(hook.calls.length).toBe(1);
  });

  it('a machine on which all is well is read once: its versions named, and asked no second time', async () => {
    hook.answer = () => WELL;
    const webp = await fresh();
    expect(webp.webpEncoder()).toEqual({ ok: true, pillow: '11.0.0', libwebp: '1.4.0', python: '3.12.0' });
    expect(webp.webpEncoder()).toBe(webp.webpEncoder());
    expect(hook.calls.length).toBe(1);
  });
});

describe('the WebP tool fails at its work: its own word is handed on, and where it says none, its exit', () => {
  const failing = (answer: Answer) => (call: Call): Answer => (asksMachine(call) ? WELL : answer);

  it('the three writers hand on what the tool said, trimmed', async () => {
    hook.answer = failing({ status: 3, stdout: Buffer.alloc(0), stderr: Buffer.from('the WebP read back differs from the pixels given\n') });
    const webp = await fresh();
    const word = 'the WebP writer failed: the WebP read back differs from the pixels given';
    expect(() => webp.encodeWebp(picture(2, 2))).toThrow(new Error(word));
    expect(() => webp.encodeWebpLossy(picture(2, 2), QUALITY)).toThrow(new Error(word));
    expect(() => webp.encodeWebpAlpha(picture(2, 2), QUALITY, METHOD)).toThrow(new Error(word));
  });

  it('a tool that ends in a fault and says nothing: its exit is named, by the writers and by the reader', async () => {
    hook.answer = failing({ status: 7, stdout: Buffer.alloc(0), stderr: Buffer.from('  \n') });
    const webp = await fresh();
    expect(() => webp.encodeWebp(picture(2, 2))).toThrow(new Error('the WebP writer failed: exit 7'));
    expect(() => webp.encodeWebpLossy(picture(2, 2), QUALITY)).toThrow(new Error('the WebP writer failed: exit 7'));
    expect(() => webp.encodeWebpAlpha(picture(2, 2), QUALITY, METHOD)).toThrow(new Error('the WebP writer failed: exit 7'));
    expect(() => webp.decodeWebp(new Uint8Array(12))).toThrow(new Error('the WebP reader failed: exit 7'));
  });

  it('a tool that is stopped before it ends (no exit at all) is a fault too, never an empty file', async () => {
    hook.answer = failing({ status: null, stdout: Buffer.alloc(0), stderr: Buffer.alloc(0) });
    const webp = await fresh();
    // what the word says after its colon is not held here: today it names no reason (see the record)
    expect(() => webp.encodeWebp(picture(2, 2))).toThrow(/^the WebP writer failed: /);
    expect(() => webp.encodeWebpLossy(picture(2, 2), QUALITY)).toThrow(/^the WebP writer failed: /);
    expect(() => webp.encodeWebpAlpha(picture(2, 2), QUALITY, METHOD)).toThrow(/^the WebP writer failed: /);
    expect(() => webp.decodeWebp(new Uint8Array(12))).toThrow(/^the WebP reader failed: /);
  });

  it('a reader that hands back fewer or more pixels than the size it says: refused', async () => {
    const said = (pixels: number): Answer => ({ status: 0, stdout: Buffer.concat([Buffer.from('2 2\n'), Buffer.alloc(pixels * 4, 9)]), stderr: Buffer.alloc(0) });
    const word = 'the WebP reader gave a picture of another size than it said';
    for (const pixels of [3, 5, 0]) {
      hook.answer = failing(said(pixels));
      const webp = await fresh();
      expect(() => webp.decodeWebp(new Uint8Array(12)), `${pixels}`).toThrow(new Error(word));
    }
    hook.answer = failing(said(4));
    const webp = await fresh();
    const got = webp.decodeWebp(new Uint8Array(12));
    expect([got.width, got.height, got.data.length, got.data[0]]).toEqual([2, 2, 16, 9]);
  });

  it('hands the tool the picture\'s size and, for the lossy writers, the quality and the method asked', async () => {
    hook.answer = failing({ status: 0, stdout: Buffer.from('made'), stderr: Buffer.alloc(0) });
    const webp = await fresh();
    const img = picture(5, 3);
    expect(webp.encodeWebp(img).toString()).toBe('made');
    webp.encodeWebpLossy(img, QUALITY);
    webp.encodeWebpAlpha(img, QUALITY, METHOD);
    const [, lossless, lossy, alpha] = hook.calls.map((c) => c.args.slice(2));
    expect(lossless).toEqual(['5', '3']);
    expect(lossy!.slice(0, 3)).toEqual(['5', '3', String(QUALITY)]);
    expect(lossy!.length).toBe(4);
    expect(alpha).toEqual(['5', '3', String(QUALITY), String(METHOD)]);
    expect(hook.calls.every((c) => c.command === 'python3')).toBe(true);
  });
});

describe('the real tool on this machine: what the files promise of the pixels', () => {
  /** The limit of each of these: python3 is started for every file. A limit of the machine's time. */
  const TOOL_LIMIT_MS = 60_000;

  it('is here and writes WebP (the sheets of the game are WebP)', async () => {
    const webp = await fresh();
    const found = webp.webpEncoder();
    expect(found.ok, found.why).toBe(true);
    expect([found.pillow, found.libwebp, found.python].every((v) => typeof v === 'string' && /^\d+\./.test(v))).toBe(true);
  }, TOOL_LIMIT_MS);

  it('lossless: every pixel read back as given, the colour under a clear pixel too, so the file hangs on the pixels alone', async () => {
    const webp = await fresh();
    const img = picture(9, 7, (i) => (i % 3 === 0 ? 0 : (i * 37) % 256));
    const bytes = webp.encodeWebp(img);
    expect(bytes.subarray(0, 4).toString('latin1') + bytes.subarray(8, 12).toString('latin1')).toBe('RIFFWEBP');
    const back = webp.decodeWebp(bytes);
    expect([back.width, back.height]).toEqual([9, 7]);
    expect(Array.from(back.data)).toEqual(Array.from(img.data));
    // the same pixels, the same bytes
    expect(webp.encodeWebp({ ...img, data: new Uint8Array(img.data) }).equals(bytes)).toBe(true);
  }, TOOL_LIMIT_MS);

  it('lossless of a view into a larger buffer: the view\'s own pixels are written, not the buffer\'s start', async () => {
    const webp = await fresh();
    const img = picture(4, 4);
    const wide = new Uint8Array(img.data.length + 40).fill(255);
    wide.set(img.data, 24);
    const view = { width: 4, height: 4, data: wide.subarray(24, 24 + img.data.length) };
    expect(Array.from(webp.decodeWebp(webp.encodeWebp(view)).data)).toEqual(Array.from(img.data));
  }, TOOL_LIMIT_MS);

  it('lossy with alpha: the alpha read back whole at a low quality, the size kept', async () => {
    const webp = await fresh();
    const img = picture(16, 12);
    const back = webp.decodeWebp(webp.encodeWebpAlpha(img, QUALITY, METHOD));
    expect([back.width, back.height]).toEqual([16, 12]);
    expect(Array.from(back.data).filter((_, i) => i % 4 === 3)).toEqual(Array.from(img.data).filter((_, i) => i % 4 === 3));
  }, TOOL_LIMIT_MS);

  it('lossy and opaque: the size kept and the file holds no alpha, whatever alpha was handed in', async () => {
    const webp = await fresh();
    const back = webp.decodeWebp(webp.encodeWebpLossy(picture(16, 12), QUALITY));
    expect([back.width, back.height]).toEqual([16, 12]);
    expect(Array.from(back.data).filter((_, i) => i % 4 === 3).every((a) => a === 255)).toBe(true);
  }, TOOL_LIMIT_MS);

  it('a picture with fewer pixels than its size says is refused by the three writers, with the tool\'s own word', async () => {
    const webp = await fresh();
    const short = { width: 4, height: 4, data: picture(4, 3).data };
    expect(() => webp.encodeWebp(short)).toThrow(/^the WebP writer failed: \S/);
    expect(() => webp.encodeWebpLossy(short, QUALITY)).toThrow(/^the WebP writer failed: \S/);
    expect(() => webp.encodeWebpAlpha(short, QUALITY, METHOD)).toThrow(/^the WebP writer failed: \S/);
  }, TOOL_LIMIT_MS);

  it('bytes that are no picture are refused by the reader, with the tool\'s own word', async () => {
    const webp = await fresh();
    expect(() => webp.decodeWebp(Buffer.from('this is no WebP file at all'))).toThrow(/^the WebP reader failed: \S/);
    expect(() => webp.decodeWebp(new Uint8Array(0))).toThrow(/^the WebP reader failed: \S/);
  }, TOOL_LIMIT_MS);
});
