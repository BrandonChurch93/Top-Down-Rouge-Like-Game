// The Elder Briar Witch's Hex-Cross Root Glyph says its own word on its footprint: 'patch.cross', a patch laid
// as a crossed X (game-plan/ENEMIES-elites.md l.143: "attempts one separately named elite-only Hex-Cross Root
// Glyph (LR52: distinct crossed-X neutral broken thorn-amber root glyph, visually distinct from regular
// circular LA2 `Briar Snags`, 0.90 L across ...)").
//
// WHY THIS FILE (my finding of Dec 6, 2026, 2:39 AM MT, the mapper's row O1728: the glyph and the Wolf's Briar
// Snag both said 'patch' and were painted alike; the lead's yes of Dec 6, 2026, 7:41 AM MT and the contract
// builder's mail of 7:43 AM MT: "the word on the Hex-Cross Root Glyph ALONE (src/sim/enemies/elites/play.ts
// ..., mark.kind 'patch.cross' in place of 'patch' where the patch is the Witch's own glyph and no rule; the
// Briar Snags and the Troll Bile Pools keep 'patch'), red first"; the contract's T52, src/sim/contract/types.ts,
// DANGER_MARK_KINDS: "Its MAKER writes it in place of 'patch', on the Hex-Cross Root Glyph alone ...
// Hazard.shape and mark.shape stay the disc they were: where the glyph slows is not moved by the word").
// RED FIRST: written while the glyph said 'patch'.
//
// What is held:
//  - the glyph prints 'patch.cross', plain and as a veteran, on a copy of the disc it slows in (the card's own
//    width across, where its two bolts cross) and from the tick its tell began; it slows as before and never hurts;
//  - the word is a danger mark's of the contract's list and of the patch's family (markFamilyOf), so a reader
//    that knows the family alone reads it as a patch;
//  - the Wolf's Briar Snag (l.111, the land's rule) and the Troll's Bile Pools (l.177, l.192) keep 'patch';
//  - across the 32 cards, plain and veteran, the word stands on no other hazard, and every mark of the patch's
//    family lies on a thing that lingers on the ground (a patch or a pool);
//  - the cards whose Strike names a crossed-X glyph, read from the data, are the one this file names: a plan
//    that one day gives another card such a glyph turns this file red.
//
// Beds of the hand, not the real loop. No number of the game is typed: each is the card's own, read by its key.
import { describe, expect, it } from 'vitest';
import { enemyCards } from '../../../../src/data/index';
import { DANGER_MARK_KINDS, isDangerMarkKind, isNeutralMarkKind, markFamilyOf, neutralMarkStrays } from '../../../../src/sim/contract/index';
import type { DangerMarkKind, Hazard } from '../../../../src/sim/contract/index';
import { eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { hurts, slowShare } from '../../../../src/sim/rider/words';
import { half, makeEliteBed, PLAYS, runOut, start } from './bed';
import type { Play } from './bed';

/** The clock's limit of each test (beds, not the real loop). No rule reads it. */
const LIMIT_MS = 60_000;

/** The contract's word of T52 for the glyph, and the word of its family, which the snag and the pools keep. */
const CROSS: DangerMarkKind = 'patch.cross';
const PATCH: DangerMarkKind = 'patch';
/** The plan's words for the glyph's form (ENEMIES-elites.md l.143). */
const CROSSED = 'crossed-X';

const WITCH = 'Crossed Hex-Wands, Elder Briar Witch';
const WOLF = 'Triple Briar Lunge, Alpha Dire Wolf';
const TROLL = 'Acid Stampede, Bile-Belly Troll';
/** The forms of the hand's things that linger on the ground (src/sim/enemies/elites/play.ts, own.form). */
const LINGERS: readonly string[] = ['patch', 'pool'];

const eliteOf = (heading: string): string => heading.slice(heading.indexOf(',') + 1).trim();
const playOf = (heading: string): Play => {
  const p = PLAYS.find((x) => x.heading === heading);
  if (!p) throw new Error(`No play of ${heading}`);
  return p;
};

/** A hazard as it was on the tick it was first seen, and what a rider on its middle kept of his speed while it was live. */
interface First { h: Hazard; form: string; mark: Hazard['mark'] | null; shape: Hazard['shape']; at: number; live: number[] }

/** Play a card once on an open floor; every hazard it laid, in the order laid, as first seen. */
function ride(p: Play, veteran: boolean): First[] {
  const bed = makeEliteBed(eliteOf(p.heading), false, veteran);
  bed.state.field.solids = [];
  delete bed.state.field.barriers;
  const n = (k: string): number => (eliteHas(p.heading, k) ? eliteNumber(p.heading, k) : 0);
  p.setup?.(bed, n);
  const at = p.rider(n);
  bed.rider(at.x, at.y);
  const seen = new Map<number, First>();
  const note = (): void => {
    for (const h of bed.hazards()) {
      let f = seen.get(h.id);
      if (!f) {
        f = { h, form: String(h.own['form']), mark: h.mark ? { ...h.mark, shape: { ...h.mark.shape } } : null, shape: { ...h.shape }, at: bed.state.clock.tick, live: [] };
        seen.set(h.id, f);
      }
      if (h.phase === 'live' && h.shape.kind === 'circle') f.live.push(slowShare([h], { x: h.shape.x, y: h.shape.y }));
    }
  };
  const index = start(bed, p.heading);
  note();
  runOut(bed, index, note);
  return [...seen.values()];
}

describe('the Hex-Cross Root Glyph prints the word of a crossed patch (ENEMIES-elites.md l.143)', () => {
  const n = (k: string): number => eliteNumber(WITCH, k);

  it('the word is the contract\'s: a danger mark of the patch\'s family, and no neutral one', { timeout: LIMIT_MS }, () => {
    expect((DANGER_MARK_KINDS as readonly string[]).includes(CROSS)).toBe(true);
    expect([isDangerMarkKind(CROSS), isNeutralMarkKind(CROSS)]).toEqual([true, false]);
    expect(markFamilyOf(CROSS)).toBe(PATCH);
    expect(markFamilyOf(PATCH)).toBe(PATCH);
    expect(CROSS).not.toBe(PATCH);
  });

  it('the plan\'s line of the card says the glyph is a crossed X, and no other card\'s Strike does', { timeout: LIMIT_MS }, () => {
    const named = PLAYS.map((p) => p.heading).filter((heading) => (enemyCards.find((c) => c.heading === heading)?.fields['Strike']?.raw ?? '').includes(CROSSED));
    expect(named).toEqual([WITCH]);
  });

  for (const veteran of [false, true]) {
    it(`${veteran ? 'a veteran' : 'below the veteran\'s level'}: the one glyph prints the word on a copy of the disc it slows in, from the tick its tell began`, { timeout: LIMIT_MS }, () => {
      const glyphs = ride(playOf(WITCH), veteran).filter((f) => f.form === 'patch');
      expect(glyphs.length).toBe(1);
      const g = glyphs[0]!;
      expect(g.mark?.kind).toBe(CROSS);
      // The disc is the one it was: the card's width across, where the hazard slows.
      expect(g.shape.kind).toBe('circle');
      if (g.shape.kind !== 'circle') return;
      expect(g.shape.r).toBe(half(n('glyphAcross_L')));
      expect(g.mark).toEqual({ kind: CROSS, shape: g.shape, from: g.at });
      expect(g.h.mark?.shape, 'a copy, not the shape that slows').not.toBe(g.h.shape);
      expect(g.h.tellAt).toBe(g.at);
      expect(g.h.group).toBeUndefined();
      // What it does is not moved by the word: it slows, never hurts, and is no neutral mark astray.
      expect(g.h.effect).toBe('slow');
      expect(hurts(g.h)).toBe(false);
      expect(neutralMarkStrays(g.h)).toBe(false);
      expect(g.live.length).toBeGreaterThan(0);
      expect(g.live.every((s) => s === slowOf(WITCH))).toBe(true);
      // An elite's own thing, under no rule of the land.
      expect(g.h.own['rule']).toBeUndefined();
    });

    it(`${veteran ? 'a veteran' : 'below the veteran\'s level'}: the Wolf's Briar Snag and the Troll's Bile Pools keep the word patch`, { timeout: LIMIT_MS }, () => {
      const snags = ride(playOf(WOLF), veteran).filter((f) => f.form === 'patch');
      expect(snags.length).toBeGreaterThan(0);
      for (const s of snags) {
        expect(s.mark?.kind).toBe(PATCH);
        expect(typeof s.h.own['rule'], 'the land\'s rule by its name').toBe('string');
      }
      const pools = ride(playOf(TROLL), veteran).filter((f) => f.form === 'pool');
      expect(pools.length).toBeGreaterThan(0);
      for (const s of pools) expect(s.mark?.kind).toBe(PATCH);
    });

    it(`${veteran ? 'as a veteran' : 'below the veteran\'s level'}: across the 32 cards the word stands on the glyph alone, and every mark of the patch's family lies on a thing that lingers`, { timeout: LIMIT_MS }, () => {
      let crossed = 0;
      let family = 0;
      for (const p of PLAYS) {
        for (const f of ride(p, veteran)) {
          if (!f.mark) continue;
          if (markFamilyOf(f.mark.kind) === PATCH) {
            family += 1;
            expect(LINGERS, `${p.heading}: a ${f.form} of the patch's family`).toContain(f.form);
          }
          if (p.heading === WITCH && f.form === 'patch') {
            crossed += 1;
            expect(f.mark.kind, `${p.heading}: her glyph`).toBe(CROSS);
          } else expect(f.mark.kind, `${p.heading}: a ${f.form}`).not.toBe(CROSS);
        }
      }
      expect(crossed).toBe(1);
      expect(family).toBeGreaterThan(crossed);
    });
  }
});

/** The share of his speed the rider keeps inside the card's patch, by the setting the hand's card names. */
function slowOf(heading: string): number {
  const bed = makeEliteBed(eliteOf(heading));
  return bed.data.number(bed.cards.find((c) => c.heading === heading)!.patch!.share);
}
