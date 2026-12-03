// The one seeded random generator of the build (kit/05-ARCHITECTURE.md, Determinism).
// One named stream for each system that draws a random number. A draw in one stream never moves
// another: each stream's state is made from the seed and the stream's own name, and from nothing else.

/** A 32 bit hash of a string (FNV-1a), finished with an avalanche so that near names differ everywhere. */
export function hashString(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return mix32(h);
}

/** A full avalanche of a 32 bit integer (the finisher of MurmurHash3). */
export function mix32(n: number): number {
  let h = n | 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** A number in [0, 1) that is a pure function of whole numbers. No state: any frame can ask alone. */
export function hashUnit(...parts: number[]): number {
  let h = 0x9e3779b9;
  for (const p of parts) h = mix32(h ^ mix32(p | 0));
  return h / 4294967296;
}

/** One stream: sfc32, a small fast generator with 128 bits of state. */
export class Stream {
  private a: number;
  private b: number;
  private c: number;
  private d: number;
  /** How many numbers this stream has given. Kept for the stream test and for replays. */
  draws = 0;

  constructor(readonly seed: number, readonly name: string) {
    const h = hashString(`${seed}/${name}`);
    this.a = mix32(h ^ 0x243f6a88);
    this.b = mix32(h ^ 0x85a308d3);
    this.c = mix32(h ^ 0x13198a2e);
    this.d = 1;
    for (let i = 0; i < 12; i++) this.uint32();
    this.draws = 0;
  }

  /** A whole number in [0, 2^32). */
  uint32(): number {
    this.draws++;
    const t = (((this.a + this.b) | 0) + this.d) | 0;
    this.d = (this.d + 1) | 0;
    this.a = this.b ^ (this.b >>> 9);
    this.b = (this.c + (this.c << 3)) | 0;
    this.c = (this.c << 21) | (this.c >>> 11);
    this.c = (this.c + t) | 0;
    return t >>> 0;
  }
  /** A number in [0, 1). */
  next(): number {
    return this.uint32() / 4294967296;
  }
  /** A number in [min, max). */
  range(min: number, max: number): number {
    return min + (max - min) * this.next();
  }
  /** A whole number in [0, n). */
  int(n: number): number {
    return Math.floor(this.next() * n);
  }
}

/** The generator: the seed and its named streams. */
export class Random {
  private readonly streams = new Map<string, Stream>();

  constructor(readonly seed: number) {
    if (!Number.isInteger(seed)) throw new Error(`The seed must be a whole number, got ${seed}`);
  }
  /** The stream of a system, kept between calls: each call goes on where the last one stopped. */
  stream(name: string): Stream {
    let s = this.streams.get(name);
    if (!s) {
      s = new Stream(this.seed, name);
      this.streams.set(name, s);
    }
    return s;
  }
  /** A stream at its start, apart from the kept one: for a thing that is laid out again from nothing. */
  fresh(name: string): Stream {
    return new Stream(this.seed, name);
  }
  /** The names of the streams in use, with their draw counts. */
  report(): Record<string, number> {
    const out: Record<string, number> = {};
    for (const [name, s] of this.streams) out[name] = s.draws;
    return out;
  }
}
