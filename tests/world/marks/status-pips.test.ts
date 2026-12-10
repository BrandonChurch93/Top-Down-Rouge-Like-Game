// MARKS 133: CHILL'S STACK PIPS, by code, on the dev lay (the word handed by hand).
// THE PLAN (game-plan/GAME-PLAN-systems.md l.175, the row of Chill, column Icon): "To be drawn: a snowflake
// with stack pips for Chill". Chill slows per stack and at `status_chill_stacks_to_freeze` stacks the foe
// Freezes (same row). Until this rev the mark of Chill was a snowflake alone (status.ts said NOT BUILT: no
// word of the rules says a body's stacks, Enemy.shown names the status and no count).
// WHAT IS BUILT: one pip a whole stack, laid by code over the mark by code (A) and over its picture (B)
// alike, within the mark's own painted box so that a row keeps its gaps; never more pips than the stacks a
// foe can carry before it freezes. Three ways stand in the code until the lead's look picks one (his word
// of Dec 5, 2026, 3:56 AM MT: a sheet each, to him first). The stacks are handed by who knows them; none
// handed, the row is the row as it was, part for part. DEV ALONE: nothing of the game hands a stack.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import {
  STATUS_MARK, STATUS_MARK_LOOKS, STATUS_PIP, STATUS_PIP_WAYS, layStatusPips, layStatusRow, statusRowPlaces, statusFrame, statusMarkBox, statusMarkParts,
  statusPipCount, statusPipFit, statusPipMost, statusPipParts, statusRowOf,
} from '../../../src/world/marks/status';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 20000;
const ROOT = join(__dirname, '../../..');
const LIST = 'assets-src/marks/status/pack.json';
/** The test's own: a mark's size in L, where a row stands, and how near two numbers are one. */
const SIZE = 2;
const AT = { x: 7, y: -3 };
const NEAR = 1e-9;

/** The most pips a mark of Chill may carry: one fewer than the stacks at which the foe freezes (by name). */
const most = (): number => Math.max(0, settingNumber('status_chill_stacks_to_freeze') - 1);

interface Laid { frame: string; x: number; y: number; sx: number; sy: number }
function keeper(): { sink: WorldSink; parts: Part[]; pictures: Laid[]; order: string[] } {
  const { sink, parts } = recorder();
  const pictures: Laid[] = [];
  const order: string[] = [];
  const both: WorldSink = {
    ...sink,
    add(shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); order.push('shape'); },
    picture(frame, x, y, sx, sy) { pictures.push({ frame, x, y, sx, sy }); order.push(frame); },
  };
  return { sink: both, parts, pictures, order };
}
let held: PackJson | null = null;
afterEach(() => { if (held) drop(held); held = null; });
function holdCut(): void { held = JSON.parse(readFileSync(join(ROOT, LIST), 'utf8')) as PackJson; hold(held); }

describe('Chill\'s stack pips: how many', () => {
  it('one pip a whole stack, none for no stack or no number, never more than a foe carries before it freezes', { timeout: LIMIT_MS }, () => {
    expect(most(), 'the plan leaves room for a pip').toBeGreaterThan(0);
    expect(statusPipMost('chill')).toBe(most());
    for (const none of [0, -1, 0.9, NaN, undefined, null, '2', {}]) expect(statusPipCount('chill', none), String(none)).toBe(0);
    for (let n = 1; n <= most(); n++) {
      expect(statusPipCount('chill', n)).toBe(n);
      expect(statusPipCount('chill', n + 0.9)).toBe(Math.min(n, most()));
    }
    expect(statusPipCount('chill', most() + 5)).toBe(most());
    expect(statusPipCount('chill', Infinity)).toBe(most());
  });

  it('no other mark carries a pip, and no word that is none', { timeout: LIMIT_MS }, () => {
    for (const look of [...STATUS_MARK_LOOKS.filter((l) => l !== 'chill'), 'frozen', 'nothing', '']) {
      expect(statusPipMost(look), look).toBe(0);
      expect(statusPipCount(look, 2), look).toBe(0);
    }
  });
});

describe('Chill\'s stack pips: the pips of one mark', () => {
  it('names its ways, and the way laid where none is asked is one of them', { timeout: LIMIT_MS }, () => {
    expect([...STATUS_PIP_WAYS].sort()).toEqual(['corner', 'foot', 'under']);
    expect(STATUS_PIP_WAYS).toContain(STATUS_PIP.way);
  });

  // THE WORKING WAY, held (the keeper's row O2171, OWED rev 221, Dec 9, 2026: the third screens' helper follows the
  // marks' working way of the pips, "said or held by a test"): `corner`, the way the lead's look of Dec 7, 2026,
  // 9:35 PM MT picked (MARKS 133). Whoever changes it mails the keeper: a pip laid another way under a boss's bar
  // would make two looks of one mark.
  it('the way laid where none is asked is `corner`', { timeout: LIMIT_MS }, () => {
    expect(STATUS_PIP.way).toBe('corner');
    expect(statusPipParts('chill', 2, STATUS_PIP.way)).toEqual(statusPipParts('chill', 2, 'corner'));
  });

  for (const way of ['foot', 'corner', 'under'] as const) {
    it(`${way}: as many rounds as stacks, each with the marks' outline about it, all within the mark's own painted box`, { timeout: LIMIT_MS }, () => {
      const box = statusMarkBox('chill');
      for (let n = 1; n <= most(); n++) {
        const parts = statusPipParts('chill', n, way);
        expect(parts.length, `${n} stacks`).toBe(n * 2);
        const under = parts.filter((p) => p.colour === STATUS_MARK.outline);
        // The middle of the working pip (the blue one: tests/world/marks/status-pip-looks.test.ts holds which).
        const over = parts.filter((p) => p.colour === STATUS_PIP.blue);
        expect([under.length, over.length]).toEqual([n, n]);
        for (const p of parts) {
          expect(p.shape).toBe('disc');
          expect(p.sx).toBe(p.sy);
          expect(p.sx).toBeGreaterThan(0);
          expect(p.x - p.sx).toBeGreaterThanOrEqual(box.x0 - NEAR);
          expect(p.x + p.sx).toBeLessThanOrEqual(box.x1 + NEAR);
          expect(p.y - p.sy).toBeGreaterThanOrEqual(box.y0 - NEAR);
          expect(p.y + p.sy).toBeLessThanOrEqual(box.y1 + NEAR);
        }
        // Each fill lies on its outline's middle and the outline stands the marks' rim about it.
        for (let i = 0; i < n; i++) {
          expect([over[i]!.x, over[i]!.y]).toEqual([under[i]!.x, under[i]!.y]);
          expect(under[i]!.sx - over[i]!.sx).toBeCloseTo(STATUS_MARK.rim, 12);
        }
      }
      expect(statusPipParts('chill', 0, way)).toEqual([]);
    });

    it(`${way}: the pips stand clear of each other, outline and all`, { timeout: LIMIT_MS }, () => {
      const outer = statusPipParts('chill', most(), way).filter((p) => p.colour === STATUS_MARK.outline);
      expect(outer.length).toBe(most());
      for (let i = 0; i < outer.length; i++) for (let j = i + 1; j < outer.length; j++) {
        expect(Math.hypot(outer[i]!.x - outer[j]!.x, outer[i]!.y - outer[j]!.y), `${i} and ${j}`).toBeGreaterThan(outer[i]!.sx + outer[j]!.sx);
      }
    });
  }

  it('foot and corner leave the mark whole; under makes it smaller, its head where it was and its foot clear over the pips', { timeout: LIMIT_MS }, () => {
    const box = statusMarkBox('chill');
    for (const way of STATUS_PIP_WAYS) expect(statusPipFit('chill', 0, way), way).toEqual({ k: 1, dy: 0 });
    for (let n = 1; n <= most(); n++) {
      expect(statusPipFit('chill', n, 'foot')).toEqual({ k: 1, dy: 0 });
      expect(statusPipFit('chill', n, 'corner')).toEqual({ k: 1, dy: 0 });
      const fit = statusPipFit('chill', n, 'under');
      expect(fit.k).toBeGreaterThan(0);
      expect(fit.k).toBeLessThan(1);
      expect(box.y0 * fit.k + fit.dy).toBeCloseTo(box.y0, 12);
      const head = Math.min(...statusPipParts('chill', n, 'under').map((p) => p.y - p.sy));
      expect(box.y1 * fit.k + fit.dy).toBeLessThanOrEqual(head + NEAR);
    }
  });
});

describe('Chill\'s stack pips: a row with stacks', () => {
  const SHOWN = ['bleed', 'chill', 'shock'];

  it('with no stack handed is the row as it was, part for part', { timeout: LIMIT_MS }, () => {
    const was = recorder();
    layStatusRow(was.sink, SHOWN, AT.x, AT.y, SIZE);
    for (const stacks of [undefined, {}, { chill: 0 }, { burn: 3, bleed: 2 }, { chill: NaN }]) {
      const now = recorder();
      expect(layStatusRow(now.sink, SHOWN, AT.x, AT.y, SIZE, 1, false, stacks)).toBe(SHOWN.length);
      expect(now.parts).toEqual(was.parts);
    }
  });

  for (const way of ['foot', 'corner'] as const) {
    it(`${way}, by code: the pips are laid over the mark of Chill, on its own middle, and nothing else of the row changes`, { timeout: LIMIT_MS }, () => {
      const was = recorder();
      layStatusRow(was.sink, SHOWN, AT.x, AT.y, SIZE, 0.5);
      for (let n = 1; n <= most(); n++) {
        const now = recorder();
        expect(layStatusRow(now.sink, SHOWN, AT.x, AT.y, SIZE, 0.5, false, { chill: n }, way)).toBe(SHOWN.length);
        const pips = statusPipParts('chill', n, way);
        expect(now.parts.length).toBe(was.parts.length + pips.length);
        // Where the mark of Chill ends in the row: after the parts of the marks before it and its own.
        const row = statusRowOf(SHOWN);
        const before = row.slice(0, row.indexOf('chill') + 1).reduce((sum, look) => sum + statusMarkParts(look).length, 0);
        expect(now.parts.slice(0, before)).toEqual(was.parts.slice(0, before));
        expect(now.parts.slice(before + pips.length)).toEqual(was.parts.slice(before));
        const cx = statusRowPlaces(SHOWN, AT.x, SIZE)[row.indexOf('chill')]!.x;
        const cy = AT.y - SIZE / 2;
        now.parts.slice(before, before + pips.length).forEach((p, i) => {
          expect(p.shape).toBe('disc');
          expect(p.x).toBeCloseTo(cx + pips[i]!.x * SIZE, 12);
          expect(p.y).toBeCloseTo(cy + pips[i]!.y * SIZE, 12);
          expect(p.sx).toBeCloseTo(pips[i]!.sx * SIZE, 12);
          expect(p.colour).toBe(pips[i]!.colour);
          expect(p.alpha).toBe(0.5);
        });
      }
    });
  }

  it('under, by code: the mark of Chill is laid smaller over its pips and the other marks are untouched', { timeout: LIMIT_MS }, () => {
    const was = recorder();
    layStatusRow(was.sink, SHOWN, AT.x, AT.y, SIZE);
    const now = recorder();
    layStatusRow(now.sink, SHOWN, AT.x, AT.y, SIZE, 1, false, { chill: 1 }, 'under');
    const row = statusRowOf(SHOWN);
    const first = statusMarkParts(row[0]!).length;
    const flake = statusMarkParts('chill').length;
    const fit = statusPipFit('chill', 1, 'under');
    expect(now.parts.slice(0, first)).toEqual(was.parts.slice(0, first));
    for (let i = first; i < first + flake; i++) expect(now.parts[i]!.sx).toBeCloseTo(was.parts[i]!.sx * fit.k, 12);
    expect(now.parts.slice(first + flake + 2)).toEqual(was.parts.slice(first + flake));
  });

  for (const way of ['foot', 'corner', 'under'] as const) {
    it(`${way}, from the pictures: one picture a mark, and the same pips by code laid after the picture of Chill`, { timeout: LIMIT_MS }, () => {
      holdCut();
      const k = keeper();
      expect(layStatusRow(k.sink, SHOWN, AT.x, AT.y, SIZE, 1, true, { chill: most() }, way)).toBe(SHOWN.length);
      expect(k.pictures.map((p) => p.frame)).toEqual(statusRowOf(SHOWN).map(statusFrame));
      const pips = statusPipParts('chill', most(), way);
      expect(k.parts.length).toBe(pips.length);
      // The order of the laying: the pictures before Chill's, Chill's, its pips, then the rest.
      const at = k.order.indexOf(statusFrame('chill'));
      expect(k.order.slice(at + 1, at + 1 + pips.length)).toEqual(pips.map(() => 'shape'));
      const row = statusRowOf(SHOWN);
      const cx = statusRowPlaces(SHOWN, AT.x, SIZE, true)[row.indexOf('chill')]!.x;
      k.parts.forEach((p, i) => expect(p.x).toBeCloseTo(cx + pips[i]!.x * SIZE, 12));
    });
  }

  it('lays nothing and never throws for a word, a size or a strength that is none', { timeout: LIMIT_MS }, () => {
    const { sink, parts } = recorder();
    expect(layStatusPips(sink, 'nothing', AT.x, AT.y, SIZE, 2)).toBe(0);
    expect(layStatusPips(sink, 'burn', AT.x, AT.y, SIZE, 2)).toBe(0);
    expect(layStatusPips(sink, 'chill', AT.x, AT.y, 0, 2)).toBe(0);
    expect(layStatusPips(sink, 'chill', AT.x, AT.y, NaN, 2)).toBe(0);
    expect(layStatusPips(sink, 'chill', AT.x, AT.y, SIZE, 2, 0)).toBe(0);
    expect(layStatusPips(sink, 'chill', AT.x, AT.y, SIZE, NaN)).toBe(0);
    expect(parts).toEqual([]);
    expect(layStatusPips(sink, 'chill', AT.x, AT.y, SIZE, 1)).toBe(2);
  });
});
