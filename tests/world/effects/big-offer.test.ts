// The offer of this folder to the big bodies' painters (the spray at the end of a big body's death) stands in a
// file that does not come back to the bodies' list.
// WHY (MEASURED Dec 10, 2026, 8:57 AM MT, on main 57b00891 with the giants painter's src/world/bodies/big of
// af1ed6d9 laid over it): src/world/index.ts l.28 enters ./bodies/big/index before ./bodies/index (l.29); a big
// body's painter that reads src/world/effects/index.ts reaches src/world/bodies/index.ts through it (l.10 there),
// so the bodies' list is made while big/index is still open, and in the BUILT page its eager glob
// (src/world/bodies/index.ts l.132) holds nothing: `Cannot read properties of undefined (reading 'BODIES')`, the
// game does not open. The tests and the dev pages run true modules and do not show it; this file reads the roads
// of the sources instead.
// To undo: when the bodies' list no longer holds big/index by an eager glob, or src/world/index.ts enters the
// bodies' list first, the clauses of the roads may go; the clause of the same answer stays.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { bigDeathSpray as joined, bigDeathSprayWith as joinedWith, paintedForL } from '../../../src/world/effects/index';
import type { BigWords, FrameBook } from '../../../src/world/effects/steel';
import { BIG, PART } from '../../../src/world/effects/steel';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

/** The files of the roads, from the root of the repo (vitest runs there). */
const OFFER = 'src/world/effects/big.ts';
const JOINED = 'src/world/effects/index.ts';
const LIST = 'src/world/bodies/index.ts';
const WORLD = 'src/world/index.ts';
const BIG_BODIES = 'src/world/bodies/big';
const HERE = 'src/world/effects/';

/** The files a source reads at its own start: its imports and re-exports of values (never `import type`) and an eager glob of one file. */
function reads(file: string): string[] {
  const text = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const named: string[] = [];
  const take = (re: RegExp): void => { for (const m of text.matchAll(re)) named.push(m[1]!); };
  take(/^\s*import\s+(?!type\b)[^'"]*?\bfrom\s+['"]([^'"]+)['"]/gm);
  take(/^\s*import\s+['"]([^'"]+)['"]/gm);
  take(/^\s*export\s+(?!type\b)(?:\*|\{)[^'"]*?\bfrom\s+['"]([^'"]+)['"]/gm);
  take(/import\.meta\.glob(?:<[^>]*>)?\(\s*['"]([^'"*]+)['"]\s*,\s*\{[^}]*eager:\s*true/g);
  const out: string[] = [];
  for (const name of named) {
    if (!name.startsWith('.')) continue;
    const at = normalize(join(dirname(file), name)).replace(/\\/g, '/');
    const found = [at, `${at}.ts`, `${at}/index.ts`].find((p) => p.endsWith('.ts') && existsSync(p));
    if (found) out.push(found);
  }
  return out;
}

/** Every file reached from `from` by those roads; a file of `closed` is reached and not gone through (it is still open when the walk begins). */
function reached(from: string, closed: readonly string[]): Set<string> {
  const seen = new Set<string>([from]);
  const open = [from];
  while (open.length) {
    const file = open.pop()!;
    if (file !== from && closed.includes(file)) continue;
    for (const next of reads(file)) if (!seen.has(next)) { seen.add(next); open.push(next); }
  }
  return seen;
}

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; add: boolean };
function sink(blood: boolean): { laid: Laid[]; sink: WorldSink } {
  const laid: Laid[] = [];
  return {
    laid,
    sink: {
      now: 0,
      blood,
      add: () => { throw new Error('an effect lays no stand-in shape'); },
      picture: (frame, x, y, sx, sy, rot, _tint, alpha, _ax, _ay, add) => { laid.push({ frame: frame.slice(PART.length + 1), x, y, sx, sy, rot, alpha, add: add === true }); },
    },
  };
}
const every: FrameBook = () => ({ wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const item = (t: number, facing: 1 | -1): WorldItem => ({ kind: 'enemy', id: 31, x: 10, y: 20, x2: 0, y2: 0, size: paintedForL() * 3, size2: 0, angle: 0, arc: 0, facing, look: 'enemy_la1_giant_boar_raider', form: 'giant', t, value: 0 } as WorldItem);
const laidBy = (painter: WorldPainter, t: number, facing: 1 | -1, blood: boolean): Laid[] => {
  const k = sink(blood);
  painter(item(t, facing), k.sink);
  return k.laid;
};
/** The offer's file, read where it stands (a tree without it fails the clause, not the whole file). */
type Offer = { bigDeathSpray?: (book?: FrameBook) => WorldPainter; bigDeathSprayWith?: (words: BigWords, book?: FrameBook) => WorldPainter };
const offer = async (): Promise<Offer> => (existsSync(OFFER) ? ((await import(/* @vite-ignore */ `../../../${OFFER.replace(/\.ts$/, '')}`)) as Offer) : {});
// The steps a life is read at (no number of the game).
const STEPS = 40;

describe('the offer of the spray to the big bodies\' painters', () => {
  it('the walk sees the road that broke the built page: this folder\'s index.ts comes back to the bodies\' list', () => {
    expect(reached(JOINED, [WORLD]).has(LIST)).toBe(true);
    expect(reached(LIST, []).has(`${BIG_BODIES}/index.ts`), 'the bodies\' list holds big/index by its eager glob').toBe(true);
  });
  it('stands in a file of its own that gives both painters', async () => {
    expect(existsSync(OFFER), OFFER).toBe(true);
    const o = await offer();
    expect(typeof o.bigDeathSpray).toBe('function');
    expect(typeof o.bigDeathSprayWith).toBe('function');
  });
  it('that file does not come back to the bodies\' list, nor to this folder\'s index.ts', () => {
    expect(existsSync(OFFER), OFFER).toBe(true);
    const all = reached(OFFER, [WORLD]);
    expect(all.has(LIST), [...all].join(' ')).toBe(false);
    expect(all.has(JOINED), [...all].join(' ')).toBe(false);
  });
  it('lays what index.ts lays, with blood on and off, either facing, through the whole life, and under an offer\'s words', async () => {
    const o = await offer();
    expect(typeof o.bigDeathSpray).toBe('function');
    expect(typeof o.bigDeathSprayWith).toBe('function');
    const words: BigWords = { ...BIG, puffAfter: 0, puffRise: 0, puffAlpha: 1 };
    let laid = 0;
    for (const blood of [true, false]) for (const facing of [1, -1] as const) for (let i = 0; i <= STEPS; i++) {
      const t = i / STEPS;
      const mine = laidBy(o.bigDeathSpray!(every), t, facing, blood);
      expect(mine).toEqual(laidBy(joined(every), t, facing, blood));
      expect(laidBy(o.bigDeathSprayWith!(words, every), t, facing, blood)).toEqual(laidBy(joinedWith(words, every), t, facing, blood));
      laid += mine.length;
    }
    expect(laid).toBeGreaterThan(0);
  });
  it('no painter of the big bodies reads a file of this folder that comes back to the bodies\' list', () => {
    const files = readdirSync(BIG_BODIES).filter((f) => f.endsWith('.ts')).map((f) => `${BIG_BODIES}/${f}`);
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) for (const read of reads(file)) {
      if (!read.startsWith(HERE)) continue;
      expect(reached(read, [WORLD]).has(LIST), `${file} reads ${read}, which comes back to ${LIST}: read ${OFFER} instead`).toBe(false);
    }
  });
});
