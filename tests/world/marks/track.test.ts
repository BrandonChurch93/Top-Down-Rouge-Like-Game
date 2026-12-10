// THE BOLT'S TRACK (game-plan/GAME-PLAN-settings.md l.150 to l.159, "The Bolt's track"; the picture Brandon
// chose, "Dusk Knight: the warning line of a shot": "It shows the whole path at once. The bright part runs
// out from the shooter; when it reaches the far end, the shot flies. Chosen: the bright part has a thin dark
// edge"; the lead's word of Dec 5, 2026, 1:19 PM MT: "the Bolts track red first, a sheet to me first").
//
// THE LAW ASKED (numbers.ts, TRACK; src/world/marks/track.ts):
//   l.154 "Inside the Bolt's band the card's narrow beam is painted as the shot's track, in the palette's
//     `Bright interior motion` colour. The whole track is shown from the first frame of the tell: the
//     stretch not yet lit is drawn faint, and the track is lit at full strength from the shooter to the
//     travelling tip ... The lit stretch is the Bolt's only front: nothing else moves in the band. The
//     track's two ends are round, a half circle of the track's width, and the surround follows round them."
//   l.155 "The faint stretch. It has no dark edge. Its strength is `bolt_track_ghost_strength` ...: 0.50 on
//     LA1, LA2, LA3, LA4, LA6, LA7 and LA8, and 0.65 on LA5 ... The lit stretch is the same colour at 1.0."
//   l.156 "The lit stretch. It carries a dark surround in the palette's `Dark outer rim` colour, on both
//     sides and round the tip, `bolt_lit_surround_L` wide ... laid over the faint stretch and under the lit
//     one ... the moving preview and the game draw the true width."
//   So: the TRACK is the card itself, not grown (the capsule the shot's disk sweeps). In the tell the Bolt
//   line's wash and its two edges stand as every Bolt line's; between them lie, in this order and nothing
//   else: the FAINT track whole, laid once on every place of the card, at the land's strength; the dark
//   SURROUND, the lit stretch grown by the data's `bolt_lit_surround_L`, the true width on any picture; the
//   LIT stretch at full strength, the capsule from the shooter's end to the tell's share of the track's
//   length, round at both ends. At the tell's first frame no part is lit (the chosen picture: "The first
//   moment, before any part is bright"); at release the lit stretch is the whole track. The strike is every
//   lane's: the whole footprint filled.
//   THE LEVER: nothing is wired. A Bolt line by its plain word wears today's band while `TRACK.inGame` is
//   false; the track is asked by its name (the sheet's page hands it by hand).
//
// Written BEFORE the painter (red first). The items carry the words by hand. No picture is read.
// THE RED (Dec 5, 2026, on a7b5babe's painter, 969e5cc6's tree): 3:59 PM MT, 19 failed of 19, every one for
// the numbers not being named; with TRACK named in numbers.ts and the painter untouched, 4:00 PM MT: 16
// failed, 3 passed of 19 (the 3 green: the lever, the land's strengths, today's band under the plain word).
// The last test asks a share that is no number of the WHOLE mark: it found that every mark's wash then had
// no strength (paint.ts, paintDanger: now the tell's first frame); no edit of this file after the red but
// this note.
// RESTATED AT MARKS 208 (Dec 10, 2026; the keeper's row O2422, "TRACK.ghost onto the data's reader"): the data
// holds the name now (src/data/settings.json, `bolt_track_ghost_strength`, a value a land; its reader
// src/data/settings.ts, settingOfLand), so the plan's two numbers stand in numbers.ts no more: TRACK names
// no strength, and trackGhost reads the land's off the data. One clause restated (the land's strengths);
// the faint stretch is read at the strength laid where no land is told (faintOf), as before by TRACK.ghost.
// THE RED of the restated clause on the painter of MARKS 207 over main 817cc4b7: out/work/marks/a15/ghost-red.log.
import { describe, expect, it, vi } from 'vitest';
import { rosters, settingNumber, settingOfLand } from '../../../src/data/index';
import { paintNumbers } from '../../../src/world/marks/index';
import * as numbers from '../../../src/world/marks/numbers';
import { reader, type Part } from './raster';
import { BOLTS, EPS, POINT_L, at, laid, outOf, partsOf, rowOf, same, type Bolt } from './track-read';
import { READ_LIMIT_MS } from './limits';
import type { WorldItem } from '../../../src/contracts/world';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Track { word: string; asTrack: string; inGame: boolean }
/** The data's name of the faint stretch's strength (game-plan/GAME-PLAN-settings.md l.155). */
const GHOST = 'bolt_track_ghost_strength';
const N = numbers as unknown as { TRACK?: Track; trackGhost?: (land?: string) => number };
const T = N.TRACK;
const n = paintNumbers();
const SHARES = [0, 0.25, 0.5, 0.75, 1];
/** A place nearer than this to a line of the law is not asked (the test's own, in L). */
const BESIDE = 1e-4;
/** The second picture's point: an upright phone's (the test's own). */
const PHONE_POINT_L = 1 / 96.44;

const need = (): Track => {
  expect(T, 'numbers.ts names TRACK').toBeDefined();
  return T!;
};
const byName = (t: Track): string => `${t.word}.${t.asTrack}`;
/** The faint stretch's parts: the pale at the strength laid where no land is told (paint.ts asks with none). `t` is kept for the callers' sake. */
const faintOf = (parts: readonly Part[], _t: Track): Part[] => parts.filter((p) => p.colour === n.palette.bright && p.alpha === N.trackGhost!());
const litOf = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.bright && p.alpha === 1);
const darkOf = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.edge && p.alpha === 1);

/** The places of a grid over a Bolt line's frame, as far beyond the card as `reach`: [along, across]. */
function* places(b: Bolt, reach: number): Generator<[number, number]> {
  const out = b.r + reach;
  const stepA = b.len / 311;
  const stepC = out / 37;
  for (let a = -out; a <= b.len + out; a += stepA) for (let c = -out; c <= out; c += stepC) yield [a, c];
}

describe('the Bolt\'s track: the numbers and the lever', () => {
  it('the track is asked of a Bolt line by name, and the lever stands at "not in the game"', () => {
    const t = need();
    expect(t.word).toBe('boltLine');
    expect(t.asTrack.length).toBeGreaterThan(0);
    expect(t.inGame).toBe(false);
  });

  it('the faint stretch\'s strength is the DATA\'s for the land (l.155; `bolt_track_ghost_strength`): 0.50, and 0.65 on LA5; numbers.ts types none; with no land told, the strength most lands share; never a throw', () => {
    const t = need();
    expect(N.trackGhost, 'numbers.ts names trackGhost').toBeTypeOf('function');
    const of = N.trackGhost!;
    // No strength stands typed beside the lever: the data holds the name.
    expect(Object.keys(t).sort()).toEqual(['asTrack', 'inGame', 'word']);
    // Every land of the rosters: the data's own value, by the data's own reader.
    expect(rosters.length).toBeGreaterThan(0);
    const shared = new Map<number, number>();
    for (const land of rosters) {
      const own = settingOfLand(GHOST, land.code);
      expect(of(land.code), land.code).toBe(own);
      expect(own, land.code).toBeGreaterThan(0);
      expect(own, land.code).toBeLessThan(1);
      shared.set(own, (shared.get(own) ?? 0) + 1);
    }
    // The plan's line, as it stands today (l.155).
    for (const land of ['LA1', 'LA2', 'LA3', 'LA4', 'LA6', 'LA7', 'LA8']) expect(of(land), land).toBe(0.5);
    expect(of('LA5')).toBe(0.65);
    // No land told, or none the data names: the strength the most lands share (the fainter of two that share alike).
    const most = [...shared.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]![0];
    expect(most).toBe(0.5);
    expect(of()).toBe(most);
    expect(of('no land')).toBe(most);
    expect(of('constructor')).toBe(most);
    expect(of('')).toBe(most);
  });

  it('a Bolt line by its plain word wears today\'s band: no faint stretch, and the band\'s core', () => {
    const t = need();
    for (const [name, b] of Object.entries(BOLTS)) {
      const parts = laid(rowOf(b, { t: 0.5, mark: t.word } as Partial<WorldItem>));
      expect(faintOf(parts, t).length, name).toBe(0);
      expect(parts.some((p) => p.colour === n.palette.core), name).toBe(true);
    }
  });
});

describe.each(Object.entries(BOLTS))('the Bolt\'s track on a Bolt line (%s)', (_name, b) => {
  const s = settingNumber('bolt_lit_surround_L');

  it('the wash and the two edges stand as every Bolt line\'s; between them only the faint, the surround, the lit, in that order', () => {
    const t = need();
    for (const share of SHARES) {
      const { head, front, tail, other } = partsOf(b, share, byName(t), t.word);
      // The wash first and the two edges last, as the plain word's line lays them.
      expect(head.length, `the wash at ${share}`).toBeGreaterThan(0);
      expect(same(head[0]!, other[0]!), `the wash at ${share}`).toBe(true);
      expect(tail.length, `the edges at ${share}`).toBeGreaterThanOrEqual(2);
      expect(front.length, `the front at ${share}`).toBeGreaterThan(0);
      const kind = (p: Part): number => (faintOf([p], t).length ? 0 : darkOf([p]).length ? 1 : litOf([p]).length ? 2 : -1);
      const kinds = front.map(kind);
      expect(kinds.includes(-1), `a part that is none of the three at ${share}`).toBe(false);
      expect(kinds.every((k, i) => i === 0 || k >= kinds[i - 1]!), `the order at ${share}: ${kinds.join('')}`).toBe(true);
      expect(kinds[0], `the faint first at ${share}`).toBe(0);
      // No band, no head line, no glow: nothing of the band's core.
      expect(front.some((p) => p.colour === n.palette.core), `the band's core at ${share}`).toBe(false);
    }
  });

  it('the faint track is the card whole, once on every place, from the first frame to release', () => {
    const t = need();
    for (const share of SHARES) {
      const read = reader(faintOf(partsOf(b, share, byName(t), t.word).front, t));
      let inCard = 0;
      for (const [a, c] of places(b, s * 4)) {
        const out = outOf(a, c, b.len, b.r);
        if (Math.abs(out) < BESIDE) continue;
        const [x, y] = at(b, a, c);
        const got = read(x, y);
        if (out < 0) inCard++;
        if (got !== (out < 0 ? 1 : 0)) throw new Error(`at the tell ${share}, ${a.toFixed(3)} along and ${c.toFixed(3)} across (${out < 0 ? 'in' : 'out of'} the card): ${got} faint parts`);
      }
      expect(inCard).toBeGreaterThan(1000);
    }
  });

  it('the lit stretch is the capsule from the shooter\'s end to the tell\'s share of the length, round at both ends, at full strength; none at the first frame', () => {
    const t = need();
    for (const share of SHARES) {
      const lit = litOf(partsOf(b, share, byName(t), t.word).front);
      if (share === 0) {
        expect(lit.length, 'lit at the first frame').toBe(0);
        continue;
      }
      const read = reader(lit);
      let inLit = 0;
      for (const [a, c] of places(b, s * 4)) {
        const out = outOf(a, c, b.len * share, b.r);
        if (Math.abs(out) < BESIDE) continue;
        const [x, y] = at(b, a, c);
        const got = read(x, y);
        if (out < 0) inLit++;
        if (got !== (out < 0 ? 1 : 0)) throw new Error(`at the tell ${share}, ${a.toFixed(3)} along and ${c.toFixed(3)} across (${out < 0 ? 'in' : 'out of'} the lit stretch): ${got} lit parts`);
      }
      expect(inLit).toBeGreaterThan(100);
    }
  });

  it('the dark surround is the lit stretch grown by the data\'s bolt_lit_surround_L, round the tip and the shooter\'s end, the true width on any picture', () => {
    const t = need();
    expect(s).toBeGreaterThan(0);
    for (const pointL of [POINT_L, PHONE_POINT_L]) {
      for (const share of SHARES) {
        const dark = darkOf(partsOf(b, share, byName(t), t.word, pointL).front);
        if (share === 0) {
          expect(dark.length, 'a surround at the first frame').toBe(0);
          continue;
        }
        const read = reader(dark);
        let ring = 0;
        for (const [a, c] of places(b, s * 4)) {
          const out = outOf(a, c, b.len * share, b.r);
          if (Math.abs(out) < BESIDE || Math.abs(out - s) < BESIDE) continue;
          const [x, y] = at(b, a, c);
          const got = read(x, y);
          // Under the lit stretch the dark may lie or not (it is laid under it); beside it, it must; beyond, never.
          if (out > 0 && out < s) {
            ring++;
            if (got < 1) throw new Error(`at the tell ${share}, ${a.toFixed(3)} along and ${c.toFixed(3)} across: no surround ${out.toFixed(4)} L beside the lit stretch`);
          } else if (out > s && got !== 0) throw new Error(`at the tell ${share}, ${a.toFixed(3)} along and ${c.toFixed(3)} across: a surround ${out.toFixed(4)} L beside the lit stretch, beyond ${s}`);
        }
        expect(ring, `places in the surround at ${share}`).toBeGreaterThan(20);
      }
    }
  });

  it('the strike is every lane\'s: by name it lays what the plain word lays, part for part', () => {
    const t = need();
    const mine = laid(rowOf(b, { form: 'live', t: 1, mark: byName(t) } as Partial<WorldItem>));
    const plain = laid(rowOf(b, { form: 'live', t: 1, mark: t.word } as Partial<WorldItem>));
    expect(mine.length).toBe(plain.length);
    expect(mine.every((p, i) => same(p, plain[i]!))).toBe(true);
  });
});

describe('the Bolt\'s track never stops the picture', () => {
  it('a Bolt line of no length, of no breadth, with a share that is no number: no throw, every part a number', () => {
    const t = need();
    const odd: Partial<WorldItem>[] = [
      { x2: BOLTS.single!.x, y2: BOLTS.single!.y },
      { size: 0 },
      { t: Number.NaN },
      { t: -3 },
      { t: 7 },
      { x2: Number.NaN },
    ];
    for (const more of odd) {
      let parts: Part[] = [];
      expect(() => { parts = laid(rowOf(BOLTS.single!, { mark: byName(t), ...more } as Partial<WorldItem>)); }).not.toThrow();
      for (const p of parts) if (more.x2 === more.x2) expect([p.x, p.y, p.sx, p.sy, p.rot, p.alpha].every(Number.isFinite), JSON.stringify(more)).toBe(true);
    }
    expect(EPS).toBeGreaterThan(0);
  });
});
