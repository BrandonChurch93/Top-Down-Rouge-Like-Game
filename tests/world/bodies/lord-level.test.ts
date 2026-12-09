// A LORD IN HIS OWN LEVEL, STILL BY STILL (the mapper's row O1604; the lead's yes of Dec 9, 2026, 12:24 PM MT: "the
// test of a played level that holds the figures of the probe"). The figures were the dev page's own and held by no
// test (work/reports/bodies_builder.md, T48). Here they are a record: a browser rides his level by the real rules in
// each of the four windows and takes a still at the first of each step of each phase of his fight, three over each
// break and one a key over his end (src/world/bodies/dev/lord-still.mjs, a run a window;
// assets-src/body-common/lord-proof.py), and writes assets-src/body-common/proof/lord-level.json: the step and the
// phase the rules said, the tick, the card and the key his painter laid (src/world/bodies/lord.ts), his foot point
// in the window, the px a L of the view, his height and his top on the picture.
// The test holds the record to the tree: every key named is a frame of the pack, the key is the one the step, the
// phase and the card call for, a set played by its own time is laid whole and in order, and his height on the picture
// is the laid frame's own height at the view's px a L. No time and no size of the game is typed here.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LORDS, lordBody } from '../../../src/world/bodies/lord';
import { BODY_TEST_LIMIT_MS } from './limit';

type Still = { phase: number; step: string; open: boolean; tick: number; since: number; card: string; key: string; flash: boolean; pxPerL: number; footPx: [number, number]; heightPx: number; topPx: number };
type Window = { tree: string; main: string; width: number; height: number; basePxPerL: number; fightFirstTick: number; dyingFromTick: number; steps: number; stills: Still[] };
type Record_ = { part: string; card: string; level: string; seed: number; rider: string; keptAlive: boolean; windows: Record<string, Window> };
type Frame = { hL: number; ay: number };

const FILE = resolve('assets-src/body-common/proof/lord-level.json');
const R: Record_ | null = existsSync(FILE) ? (JSON.parse(readFileSync(FILE, 'utf8')) as Record_) : null;
const CONFIG = JSON.parse(readFileSync(resolve('config/showcase.json'), 'utf8')) as { seed: number; windows: Record<string, { width: number; height: number }> };
/** The record's rounding: two places of a px (lord-proof.py). A slack of the test, no number of the game. */
const NEAR_PX = 0.02;
/** The steps of a card, and the word each set of keys carries in its name (lord.ts, lordPoseAt). */
const CARD_SETS: Record<string, (open: boolean) => string> = { tell: () => 'tell', strike: () => 'strike', recovery: (open) => (open ? 'recopen' : 'rec') };
/** The steps that play one set by their own time: the set's name by the phase the rules say then. */
const TIMED: Record<string, (phase: number) => string> = { break: (phase) => `gate${phase - 1}`, dying: () => 'death' };

const lord = (): (typeof LORDS)[number] => LORDS.find((l) => l.part === R!.part)!;
const frames = (): Record<string, Frame> => (JSON.parse(readFileSync(resolve(`public/assets/${lord().pack}/pack.json`), 'utf8')) as { frames: Record<string, Frame> }).frames;
const keysOf = (all: Record<string, Frame>, set: string): string[] => Object.keys(all).filter((n) => n.startsWith(`${R!.part}/${set}-`) && /^\d+$/.test(n.slice(`${R!.part}/${set}-`.length))).map((n) => n.slice(R!.part.length + 1));
/** The windows of config/showcase.json: its entries that are a size (it holds a note beside them). */
const NAMES = Object.entries(CONFIG.windows).filter(([, v]) => typeof v === 'object' && v !== null).map(([name]) => name);
const each = (): { name: string; w: Window }[] => NAMES.map((name) => ({ name, w: R!.windows[name]! }));

describe('A LORD IN HIS OWN LEVEL: THE RECORD OF HIS STILLS (assets-src/body-common/proof/lord-level.json)', () => {
  it('the record stands, of a lord of the register, his own level and the seed of config/showcase.json', () => {
    expect(R, 'node src/world/bodies/dev/lord-still.mjs and assets-src/body-common/lord-proof.py make it').not.toBeNull();
    expect(LORDS.some((l) => l.part === R!.part)).toBe(true);
    expect(R!.level.startsWith(`LA${lord().land}.`)).toBe(true);
    expect(R!.seed).toBe(CONFIG.seed);
  });

  it('it is of the four windows, each at the size config/showcase.json gives it, each made on a tree it names', () => {
    expect(Object.keys(R!.windows).sort()).toEqual([...NAMES].sort());
    for (const { name, w } of each()) {
      expect([w.width, w.height], name).toEqual([CONFIG.windows[name]!.width, CONFIG.windows[name]!.height]);
      expect(w.tree, name).toMatch(/^[0-9a-f]{40}$/);
      expect(w.main, name).toMatch(/^[0-9a-f]{8}$/);
      expect(w.stills.length, name).toBeGreaterThan(0);
      expect(w.fightFirstTick, name).toBeLessThan(w.dyingFromTick);
    }
  });

  it('every key a still names is a frame of the pack, and the stills of a window follow one another in time', () => {
    const all = frames();
    for (const { name, w } of each()) {
      for (const s of w.stills) expect(all[`${R!.part}/${s.key}`], `${name}, tick ${s.tick}: ${s.key}`).toBeDefined();
      for (let i = 1; i < w.stills.length; i++) expect(w.stills[i]!.tick, `${name}, still ${i + 1}`).toBeGreaterThan(w.stills[i - 1]!.tick);
      for (const s of w.stills) { expect(s.tick, name).toBeGreaterThanOrEqual(s.since); expect(s.since, name).toBeGreaterThanOrEqual(w.fightFirstTick); }
    }
  }, BODY_TEST_LIMIT_MS);

  it('in every phase of his fight a tell, a strike and a recovery are stilled, and each lays a key of its card\'s own set of that phase', () => {
    const body = lordBody(lord().id, lord().part, lord().land);
    for (const { name, w } of each()) {
      for (let phase = 1; phase <= body.phases; phase++) {
        for (const step of Object.keys(CARD_SETS)) expect(w.stills.some((s) => s.phase === phase && s.step === step), `${name}, phase ${phase}: ${step}`).toBe(true);
      }
      for (const s of w.stills.filter((x) => CARD_SETS[x.step] !== undefined)) {
        expect(s.card, `${name}, tick ${s.tick}: ${s.step}`).not.toBe('');
        expect(body.cards.some((c) => c.names.includes(s.card)), `${name}, tick ${s.tick}: the card ${s.card}`).toBe(true);
        expect(s.key, `${name}, tick ${s.tick}`).toMatch(new RegExp(`^p${s.phase}-${s.card.toLowerCase()}-${CARD_SETS[s.step]!(s.open)}-\\d+$`));
      }
    }
  });

  it('a break and his end lay their set whole and in order, a key a still; outside a card and those the key is of the phase the rules say, or his entry', () => {
    const all = frames();
    for (const { name, w } of each()) {
      for (const [step, setOf] of Object.entries(TIMED)) {
        const phases = [...new Set(w.stills.filter((s) => s.step === step).map((s) => s.phase))];
        expect(phases.length, `${name}: ${step}`).toBeGreaterThan(0);
        for (const phase of phases) {
          const laid = w.stills.filter((s) => s.step === step && s.phase === phase).map((s) => s.key);
          const set = keysOf(all, setOf(phase));
          expect(set.length, `${name}: the set ${setOf(phase)}`).toBeGreaterThan(0);
          expect(laid, `${name}, phase ${phase}: ${step}`).toEqual(set.map((_, i) => `${setOf(phase)}-${i + 1}`));
        }
      }
      for (const s of w.stills.filter((x) => CARD_SETS[x.step] === undefined && TIMED[x.step] === undefined)) {
        expect(s.key, `${name}, tick ${s.tick}: ${s.step}`).toMatch(s.step === 'entry' ? /^entry-\d+$/ : new RegExp(`^p${s.phase}-(rest|move|flinch|guard)-\\d+$`));
      }
    }
  });

  it('his height on the picture is the laid frame\'s own height at the view\'s px a L, his top the foot point less the share above it; the view of his fight is never closer than the window\'s own', () => {
    const all = frames();
    for (const { name, w } of each()) {
      for (const s of w.stills) {
        const f = all[`${R!.part}/${s.key}`]!;
        expect(Math.abs(s.heightPx - f.hL * s.pxPerL), `${name}, tick ${s.tick}: height`).toBeLessThanOrEqual(NEAR_PX);
        expect(Math.abs(s.topPx - (s.footPx[1] - f.ay * s.heightPx)), `${name}, tick ${s.tick}: top`).toBeLessThanOrEqual(NEAR_PX);
        expect(s.pxPerL, `${name}, tick ${s.tick}`).toBeLessThanOrEqual(w.basePxPerL + NEAR_PX);
      }
    }
  }, BODY_TEST_LIMIT_MS);

  it('from his first step after the entry on, his foot point and his top stand inside the window in every still', () => {
    for (const { name, w } of each()) {
      const off = w.stills.filter((s) => s.topPx < 0 || s.footPx[1] > w.height || s.footPx[0] < 0 || s.footPx[0] > w.width);
      expect(off.filter((s) => s.step !== 'entry').map((s) => `${name}, tick ${s.tick}: ${s.step} of phase ${s.phase}`)).toEqual([]);
    }
  });
});
