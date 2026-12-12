// The crest of an elite's Sand Ridge and the mark under it (game-plan/ENEMIES-elites.md l.26, l.243, l.254:
// the elite uses its land's rule "with the exact mark, sizes, times, placement offsets, caps" of
// ENEMIES-behaviours.md l.559 to l.568). The contract's word for ground that will stand as a solid is
// Hazard.effect 'solid' (src/sim/contract/types.ts, 3B): "Its shape is the very footprint of the barrier its
// maker raises through the field at `liveAt`, and `liveAt` and `endAt` are the ticks that barrier stands from
// and until ... its maker keeps the hazard to `endAt` for the scene. A solid that does not rise after all ...
// is spent or removed on that tick".
//
// THE FAULT THIS FILE WAS WRITTEN RED FOR (D's mail of Dec 4, 2026, 5:49 AM MT; MEASURED by D on its t39
// scratch 0ca0f86d, tests/sim/enemies/land-rules-ride.test.ts, LA4.1: "expected 120 to be 0"): the elite's
// bracket was a mark of effect 'none' that ended with its tell, so its crest stood its whole time with no
// hazard: nothing to draw it by, nothing for the rider's way out to read in the tell, nothing for R74's watch.
//
// Every tick is read as the loop leaves it: the hand's step, the spent leaving the list (the bed), then the
// field's own clean-up of its barriers (src/sim/field/barriers.ts, the real ones). No number of the game is
// typed: each is the card's own, read by its key, or a setting read by its name.
import { describe, expect, it } from 'vitest';
import { BARRIER_WHATS, addHazard } from '../../../../src/sim/contract/index';
import type { Barrier, BarrierAsk, BossFight, BossStage, Ctx, Hazard, State, Vec } from '../../../../src/sim/contract/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { restSite, ruleCap, ruleInPlay, siteFree } from '../../../../src/sim/enemies/landrule';
import { NEUTRAL_CLASS } from '../../../../src/sim/enemies/reads';
import { RIDGE, RIDGE_RULE, atBoundary } from '../../../../src/sim/enemies/ridges';
import { barriersStep, lowerBarrier, raiseBarrier } from '../../../../src/sim/field/barriers';
import { isWallOf, newSolidFacts, newSolidWatch, solidFaults } from '../../integration/solid-to-be';
import type { SolidFacts } from '../../integration/solid-to-be';
import { half, makeEliteBed, NEVER, start } from './bed';
import type { EliteBed } from './bed';

/** The clock's limit of each test (a bed, not the real loop). No rule reads it. */
const LIMIT_MS = 60_000;

const LANCE = 'Obsidian Lance-Charge, Obsidian Scarab-Guard';
const TOSS = 'Horn-Toss Fissure, Obsidian Scarab-Guard';
const num = (heading: string) => (key: string): number => eliteNumber(heading, key);

/** The elite's ridge marks, by the hand's own keys (no own.hand: that is the land rule's hand's). */
const marksOf = (bed: EliteBed): Hazard[] => bed.state.hazards.filter((h) => h.own['elite'] === true && h.own['form'] === 'ridge');
const crestsOf = (bed: EliteBed): Barrier[] => (bed.state.field.barriers ?? []).filter((b) => b.owner === 'enemies');
/** The live mark a crest stands for: the test of land-rules-ride.test.ts l.76, with the elite's keys. */
const markOf = (bed: EliteBed, b: Barrier): Hazard | undefined => marksOf(bed).find((h) => h.phase === 'live' && isWallOf(b, h));

type Field = { freePlace?: unknown; raise?: unknown; lower?: unknown };

/** What a ride of one card showed, each tick read after the field's clean-up. */
interface Ride {
  /** The marks as the ride first saw them, and the tick. */
  seen: { h: Hazard; at: number; liveAt: number; endAt: number; effect: Hazard['effect']; raw: number | undefined }[];
  /** Ticks a mark of the hand was live. */
  liveTicks: number;
  /** Ticks a crest stood; those with no live mark of its footprint and its end under it. */
  crestTicks: number;
  orphans: number;
  /** The crest as it was first seen, and the tick. */
  crest: Barrier | null;
  crestAt: number;
  /** R74's watch (tests/sim/integration/solid-to-be.ts): every fault of every tick. */
  faults: string[];
  facts: SolidFacts;
  /** Each ask of a barrier the hand made of the field, as it was made. */
  asks: BarrierAsk[];
}

/** A bed, the rider in the card's range ahead on x. */
function bedFor(heading: string): EliteBed {
  const n = num(heading);
  const bed = makeEliteBed('Obsidian Scarab-Guard');
  bed.rider(half(n('rangeFrom_L') + n('range_L')), 0);
  return bed;
}

/**
 * The card played once on the field's real barriers. `each` is called after every tick's read; the ride ends
 * when the card is over and no mark and no crest is left, or when `until` says so.
 * The fixture's modules are shared by every bed of the file, so what is set on the field is put back.
 */
function ride(bed: EliteBed, heading: string, o: { each?: (r: Ride) => void; until?: (r: Ride) => boolean; raise?: 'none'; from?: Vec } = {}): Ride {
  const n = num(heading);
  const out: Ride = { seen: [], liveTicks: 0, crestTicks: 0, orphans: 0, crest: null, crestAt: -1, faults: [], facts: newSolidFacts(), asks: [] };
  const watch = newSolidWatch();
  const field = bed.ctx.modules.field as Field;
  const was: Field = { raise: field.raise, lower: field.lower };
  if (o.raise === 'none') delete field.raise;
  else field.raise = (state: State, ctx: Ctx, ask: BarrierAsk): number => {
    out.asks.push({ ...ask });
    return raiseBarrier(state, ctx, ask);
  };
  field.lower = (_s: unknown, _c: unknown, id: number): boolean => lowerBarrier(bed.state, id);
  const read = (): void => {
    barriersStep(bed.state, bed.ctx);
    const tick = bed.state.clock.tick;
    for (const h of marksOf(bed)) {
      if (!out.seen.some((s) => s.h.id === h.id)) out.seen.push({ h, at: tick, liveAt: h.liveAt, endAt: h.endAt, effect: h.effect, raw: h.raw });
      if (h.phase === 'live') out.liveTicks += 1;
    }
    for (const b of crestsOf(bed)) {
      if (out.crest === null) {
        out.crest = { ...b };
        out.crestAt = tick;
      }
      out.crestTicks += 1;
      if (!markOf(bed, b)) out.orphans += 1;
    }
    out.faults.push(...solidFaults(bed.state, watch, out.facts));
    o.each?.(out);
  };
  try {
    start(bed, heading);
    // He rides off the line once the card is locked, far to the side of where the ridge will lie.
    const off = o.from ?? { x: 0, y: -(n('reach_L') + n('reach_L') + n('reach_L')) };
    bed.rider(off.x, off.y);
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    read();
    // A bound of the test, not of the game: no card and its ridge run as long as the elite's cooldowns together.
    const most = bed.cards.reduce((sum, c) => sum + c.cooldown, 0);
    for (let i = 0; i < most; i++) {
      if (o.until ? o.until(out) : bed.bag().card < 0 && marksOf(bed).length === 0 && crestsOf(bed).length === 0) break;
      bed.step();
      read();
    }
  } finally {
    for (const key of ['raise', 'lower'] as const) {
      if (was[key]) Object.assign(field, { [key]: was[key] });
      else delete field[key];
    }
  }
  return out;
}

/** The ridge's middle by the card's numbers alone: the Lance anchors at the stopped feet, the Fissure at its strip's tip. */
const middleOf = (heading: string): Vec => {
  const n = num(heading);
  return { x: n('reach_L') + n('ridgeAhead_L') + half(n('ridgeDeep_L')), y: 0 };
};

/** A fight written by hand: what the boundary reads of it is its stage and the tick its warning ends. */
const fightOf = (stage: BossStage, warningUntil: number): BossFight => ({ fight: 0, last: false, card: 'A fight of the test', enemyId: -1, stage, warningUntil, ring: null, open: false, openUntil: 0, own: {} });

for (const heading of [LANCE, TOSS]) {
  const name = heading.slice(0, heading.indexOf(','));
  const n = num(heading);

  describe(`${name}: the crest of the elite's Sand Ridge stands with its mark (ENEMIES-behaviours.md l.564, l.565; contract 3B)`, () => {
    it('on every tick the crest stands a live mark of its footprint lies under it, and both end on one tick', () => {
      const bed = bedFor(heading);
      const out = ride(bed, heading);
      const solid = bed.ctx.ticks(n('ridgeSolid_s'));
      expect(out.seen.length).toBe(1);
      expect(out.crest).not.toBeNull();
      expect(out.crestTicks).toBe(solid);
      expect(out.orphans).toBe(0);
      // The mark is live for the crest's ticks and no other, and the list holds neither after them.
      expect(out.liveTicks).toBe(solid);
      expect(marksOf(bed).length).toBe(0);
      expect(crestsOf(bed).length).toBe(0);
    }, LIMIT_MS);

    it('the mark is the contract\'s solid to be: its ticks are the crest\'s, its shape the crest\'s footprint, and R74\'s watch finds no fault', () => {
      const bed = bedFor(heading);
      const out = ride(bed, heading);
      const mark = out.seen[0]!;
      const crest = out.crest!;
      expect(mark.effect).toBe('solid');
      expect(mark.raw).toBe(0);
      expect(mark.liveAt - mark.at).toBe(bed.ctx.ticks(n('ridgeTell_s')));
      expect(mark.endAt - mark.liveAt).toBe(bed.ctx.ticks(n('ridgeSolid_s')));
      // The crest is raised on the mark's liveAt and stands until its endAt.
      expect(out.crestAt).toBe(mark.liveAt);
      expect(crest.until).toBe(mark.endAt);
      expect(crest.ownerId).toBe(bed.e.id);
      expect(crest.stopsShots).toBe(true);
      // What it is, said by its maker in the ask (the contract's T49 word, types.ts BARRIER_WHATS: "'ridge' (the
      // Sand Ridge: enemies/ridges.ts, elites/play.ts)"; modules.ts BarrierAsk.what, "the field copies it onto
      // the barrier"): one ask, of a ridge.
      expect(out.asks.map((a) => a.what)).toEqual(['ridge']);
      expect((BARRIER_WHATS as readonly string[]).includes('ridge')).toBe(true);
      // One footprint: the mark's capsule and the crest's are the same ends and the same depth.
      if (mark.h.shape.kind !== 'capsule' || crest.shape.kind !== 'capsule') throw new Error('a ridge is a capsule');
      const ends = [{ x: crest.shape.x - crest.shape.hx, y: crest.shape.y - crest.shape.hy }, { x: crest.shape.x + crest.shape.hx, y: crest.shape.y + crest.shape.hy }];
      expect(mark.h.shape.x0).toBeCloseTo(ends[0]!.x);
      expect(mark.h.shape.y0).toBeCloseTo(ends[0]!.y);
      expect(mark.h.shape.x1).toBeCloseTo(ends[1]!.x);
      expect(mark.h.shape.y1).toBeCloseTo(ends[1]!.y);
      expect(mark.h.shape.r).toBe(crest.shape.r);
      // The watch saw one solid to be, saw it stand, and never bare.
      expect(out.faults).toEqual([]);
      expect(out.facts).toEqual({ seen: 1, live: 1, bare: 0 });
    }, LIMIT_MS);

    it('a ridge that does not rise is spent on that tick: the rider on it, and a field that holds no raise (l.564; contract 3B)', () => {
      const mid = middleOf(heading);
      const onIt = bedFor(heading);
      const a = ride(onIt, heading, { each: () => { if (marksOf(onIt).length > 0) onIt.rider(mid.x, mid.y); } });
      expect(a.seen.length).toBe(1);
      expect(a.seen[0]!.effect).toBe('solid');
      expect(a.crestTicks).toBe(0);
      expect(a.liveTicks).toBe(0);
      expect(a.faults).toEqual([]);
      const bare = bedFor(heading);
      const b = ride(bare, heading, { raise: 'none' });
      expect(b.seen.length).toBe(1);
      expect(b.seen[0]!.effect).toBe('solid');
      expect(b.crestTicks).toBe(0);
      expect(b.liveTicks).toBe(0);
      expect(b.faults).toEqual([]);
    }, LIMIT_MS);

    it('a mark that another spends before its end has its crest lowered on the hand\'s next step, and no crest stands on alone', () => {
      const bed = bedFor(heading);
      let spentAt = -1;
      const out = ride(bed, heading, {
        each: (r) => {
          // Spent once the crest has stood a tick: before the enemies' step of the next tick, as a boss's step does.
          if (spentAt >= 0 || r.crestTicks === 0) return;
          const mark = marksOf(bed)[0];
          expect(mark, 'a live mark lies under the crest').toBeDefined();
          mark!.phase = 'spent';
          spentAt = bed.state.clock.tick;
        },
      });
      expect(spentAt).toBeGreaterThan(0);
      expect(out.orphans).toBe(0);
      expect(out.crestTicks).toBeLessThan(bed.ctx.ticks(n('ridgeSolid_s')));
      expect(crestsOf(bed).length).toBe(0);
    }, LIMIT_MS);
  });

  describe(`${name}: the elite's ridge is dropped on the land's boundary (ENEMIES-behaviours.md l.517)`, () => {
    // "Drop pending or live land effects on an arena boundary or stage end". The boundary is read as the
    // regulars' rule reads it (src/sim/enemies/ridges.ts, atBoundary): each state below is asked of that
    // function too, so the hand's own read and the rule's cannot part in silence.
    type Bound = { what: string; set: (bed: EliteBed) => void; boundary: boolean };
    const bounds: Bound[] = [
      { what: 'the clock held cleared', set: (bed) => { bed.state.clock.held = 'cleared'; }, boundary: true },
      { what: 'a fight\'s warning on its last tick', set: (bed) => { bed.state.boss = fightOf('warning', bed.state.clock.tick + 1); }, boundary: true },
      { what: 'a fight that is dying', set: (bed) => { bed.state.boss = fightOf('dying', NEVER); }, boundary: true },
      { what: 'a fight that is dead', set: (bed) => { bed.state.boss = fightOf('dead', NEVER); }, boundary: true },
      { what: 'a fight\'s warning before its last tick', set: (bed) => { bed.state.boss = fightOf('warning', NEVER); }, boundary: false },
      { what: 'a fight under way', set: (bed) => { bed.state.boss = fightOf('fight', NEVER); }, boundary: false },
      { what: 'a fight\'s break', set: (bed) => { bed.state.boss = fightOf('break', NEVER); }, boundary: false },
    ];
    const solid = (bed: EliteBed): number => bed.ctx.ticks(n('ridgeSolid_s'));

    for (const bound of bounds) {
      it(`a bracket in its tell, ${bound.what}: ${bound.boundary ? 'it is gone on the next step and no crest is ever raised' : 'it packs as ever'}`, () => {
        const bed = bedFor(heading);
        let setAt = -1;
        let leftAt = -1;
        const out = ride(bed, heading, {
          each: () => {
            const tick = bed.state.clock.tick;
            if (setAt < 0 && marksOf(bed).length > 0) {
              bound.set(bed);
              setAt = tick;
              // The state as the next step meets it: the rule's own read of it.
              bed.state.clock.tick += 1;
              expect(atBoundary(bed.state)).toBe(bound.boundary);
              bed.state.clock.tick -= 1;
            } else if (setAt >= 0 && leftAt < 0 && marksOf(bed).length === 0) leftAt = tick;
          },
        });
        expect(setAt).toBeGreaterThan(0);
        if (bound.boundary) {
          expect(leftAt).toBe(setAt + 1);
          expect(out.crestTicks).toBe(0);
          expect(out.liveTicks).toBe(0);
        } else {
          expect(out.crestTicks).toBe(solid(bed));
          expect(out.orphans).toBe(0);
        }
        expect(out.faults).toEqual([]);
      }, LIMIT_MS);

      it(`a crest that stands, ${bound.what}: ${bound.boundary ? 'the crest and its mark are gone on the next step' : 'it stands its time'}`, () => {
        const bed = bedFor(heading);
        let setAt = -1;
        let leftAt = -1;
        const out = ride(bed, heading, {
          each: (r) => {
            const tick = bed.state.clock.tick;
            if (setAt < 0 && r.crestTicks > 0) {
              bound.set(bed);
              setAt = tick;
            } else if (setAt >= 0 && leftAt < 0 && crestsOf(bed).length === 0) leftAt = tick;
          },
        });
        expect(setAt).toBeGreaterThan(0);
        expect(out.orphans).toBe(0);
        if (bound.boundary) {
          expect(leftAt).toBe(setAt + 1);
          expect(marksOf(bed).length).toBe(0);
          expect(out.crestTicks).toBeLessThan(solid(bed));
        } else expect(out.crestTicks).toBe(solid(bed));
        expect(out.faults).toEqual([]);
      }, LIMIT_MS);
    }
  });
}

/**
 * ONE COUNT, ONE CAP (the lead's ruling of Dec 4, 2026, 6:00 AM MT, on the owner's reading of its frame; found
 * by the lords' agent on the real loop: an elite's ridge and the rule's ridge in play together 42 ticks under
 * a cap of 1). ENEMIES-elites.md l.26: "caps ... counted across regulars and elites together";
 * ENEMIES-behaviours.md l.523: "Levels 1 to 3 use a cap of one across the land, including pending
 * reservations and visible instances". The frame's count is ../landrule `ruleInPlay` over the hazards that
 * name the rule in `own.rule`, under `ruleCap`: the elite's mark names it, and its hand asks that count.
 */
describe('Horn-Toss Fissure: the elite\'s ridge and the rule\'s are one count under one cap (ENEMIES-elites.md l.26; ENEMIES-behaviours.md l.523)', () => {
  const n = num(TOSS);
  const CAP = 'LandRule.SandRidgesCap';
  /** The card that names the level the later cap holds from (../landrule.ts SHARED, its PICK). */
  const SHARED = 'Triple Briar Lunge, Alpha Dire Wolf';
  const count = (bed: EliteBed): number => ruleInPlay(bed.state, RIDGE_RULE);
  const capOf = (bed: EliteBed): number => ruleCap(bed.state, bed.ctx, CAP);
  /** The bed on the first level of the later cap. */
  const later = (bed: EliteBed): EliteBed => {
    bed.state.meta.level = { ...bed.state.meta.level, level: eliteNumber(SHARED, 'snagCapLaterFromLevel') };
    return bed;
  };
  /**
   * A ridge of the rule's, as ../ridges.ts lays it (its `ended`), elsewhere: on x past the elite's ridge, a
   * strip's length apart each. In its tell (`live` false) or standing; `rest`: the rest of a site alone.
   */
  const ruleRidge = (bed: EliteBed, i: number, o: { live?: true; rest?: true } = {}): Hazard => {
    const shape: Hazard['shape'] = { kind: 'circle', x: n('reach_L') + n('reach_L') + n('reach_L') + n('reach_L') * i, y: 0, r: half(n('ridgeDeep_L')) };
    // The rest of a site is the module's own mark of it (../landrule restSite), from an end that has been.
    if (o.rest) return restSite(bed.state, bed.ctx, { id: NEVER }, RIDGE_RULE, undefined, shape, bed.state.clock.tick, NEVER);
    return addHazard(bed.state, {
      ownerId: NEVER, owner: 'enemies', attack: RIDGE_RULE, class: NEUTRAL_CLASS, phase: o.live ? 'live' : 'tell', shape,
      liveAt: o.live ? bed.state.clock.tick : NEVER, endAt: NEVER, once: false, raw: 0, effect: 'solid', tellAt: bed.state.clock.tick,
      own: { hand: RIDGE, rule: RIDGE_RULE, stays: true },
    });
  };
  /** The Fissure tossed once; the count of ridges of the elite's it laid. */
  const tossed = (bed: EliteBed): number => ride(bed, TOSS, { until: () => bed.bag().card < 0 }).seen.length;

  it('the mark names the land\'s rule and is one of the frame\'s count from its tell\'s first tick to its crest\'s last, and none after', () => {
    const bed = bedFor(TOSS);
    let told = 0;
    let stood = 0;
    const out = ride(bed, TOSS, {
      each: () => {
        const marks = marksOf(bed).filter((h) => h.phase !== 'spent');
        expect(count(bed), `tick ${bed.state.clock.tick}`).toBe(marks.length);
        if (marks.some((h) => h.phase === 'tell')) told += 1;
        if (crestsOf(bed).length > 0) {
          stood += 1;
          expect(count(bed)).toBe(1);
        }
      },
    });
    expect(out.seen.length).toBe(1);
    expect(out.seen[0]!.h.own['rule']).toBe(RIDGE_RULE);
    expect(told).toBe(bed.ctx.ticks(n('ridgeTell_s')));
    expect(stood).toBe(bed.ctx.ticks(n('ridgeSolid_s')));
    expect(count(bed)).toBe(0);
  }, LIMIT_MS);

  it('on the levels of the cap of one, the rule\'s ridge in its tell or standing leaves no room for the elite\'s; none, or a site at rest alone, leaves it', () => {
    const open = bedFor(TOSS);
    expect(capOf(open)).toBe(eliteNumber(SHARED, 'snagCap'));
    expect(tossed(open)).toBe(capOf(open));
    const pending = bedFor(TOSS);
    for (let i = 0; i < capOf(pending); i++) ruleRidge(pending, i);
    expect(tossed(pending)).toBe(0);
    const standing = bedFor(TOSS);
    for (let i = 0; i < capOf(standing); i++) ruleRidge(standing, i, { live: true });
    expect(tossed(standing)).toBe(0);
    const rested = bedFor(TOSS);
    for (let i = 0; i < capOf(rested); i++) expect(ruleRidge(rested, i, { rest: true }).own['rest']).toBe(true);
    expect(count(rested)).toBe(0);
    expect(tossed(rested)).toBe(1);
  }, LIMIT_MS);

  it('from the level of the later cap, the rule\'s ridges one short of the setting leave room for the elite\'s; as many as the setting leave none', () => {
    const cap = capOf(later(bedFor(TOSS)));
    expect(cap).toBe(makeEliteBed('Obsidian Scarab-Guard').data.number(CAP));
    const room = later(bedFor(TOSS));
    for (let i = 0; i < cap - 1; i++) ruleRidge(room, i, i === 0 ? {} : { live: true });
    expect(tossed(room)).toBe(1);
    const full = later(bedFor(TOSS));
    for (let i = 0; i < cap; i++) ruleRidge(full, i, i === 0 ? {} : { live: true });
    expect(tossed(full)).toBe(0);
  }, LIMIT_MS);

  it('a bare barrier of the enemies\' with no ridge of the rule under it is no ridge of the count', () => {
    const bed = bedFor(TOSS);
    // As many as the setting, the most a level's cap is.
    bed.state.field.barriers = Array.from({ length: bed.data.number(CAP) }, (_v, i): Barrier => ({ id: NEVER - i, class: 'barrier', shape: { kind: 'circle', x: n('reach_L') + n('reach_L') + n('reach_L') + n('reach_L') * i, y: 0, r: half(n('ridgeDeep_L')) }, until: NEVER, owner: 'enemies' }));
    expect(count(bed)).toBe(0);
    expect(tossed(bed)).toBe(1);
  }, LIMIT_MS);

  it('each ridge is one of the count by its own number: the elite\'s, on the cast whose number is the rule\'s ridge\'s, is a second one', () => {
    const bed = later(bedFor(TOSS));
    const ruled = ruleRidge(bed, 0);
    let both = 0;
    const out = ride(bed, TOSS, {
      each: () => {
        // The premise, held on every tick of the card: the hand's count of its casts reads the rule's hazard's number.
        if (bed.bag().card >= 0 && bed.bag().cast !== ruled.id) bed.bag().cast = ruled.id;
        const mine = marksOf(bed).filter((h) => h.phase !== 'spent');
        if (mine.length === 0) return;
        both += 1;
        expect(bed.bag().cast).toBe(ruled.id);
        expect(count(bed), `tick ${bed.state.clock.tick}`).toBe(mine.length + 1);
      },
      until: () => bed.bag().card < 0,
    });
    expect(out.seen.length).toBe(1);
    expect(both).toBeGreaterThan(0);
  }, LIMIT_MS);

  /**
   * The Fissure tossed once along x on the later cap's level, its crest kept standing with its mark (the
   * test's hand: both ends moved out together), `others` ridges of the rule's standing elsewhere; then the
   * Fissure again, the other way. The count of new ridges the second toss laid.
   */
  const second = (others: number): number => {
    const bed = later(bedFor(TOSS));
    const first = ride(bed, TOSS, {
      until: (r) => {
        if (r.crestTicks === 0) return false;
        // Both stand on: the mark's end and the crest's, one tick.
        const crest = crestsOf(bed)[0]!;
        const mark = markOf(bed, crest)!;
        mark.endAt = NEVER;
        crest.until = NEVER;
        return bed.bag().card < 0;
      },
    });
    expect(first.crestTicks).toBeGreaterThan(0);
    expect(crestsOf(bed).length).toBe(1);
    expect(marksOf(bed).filter((h) => h.phase === 'live').length).toBe(1);
    for (let i = 0; i < others; i++) ruleRidge(bed, i, { live: true });
    const before = new Set(marksOf(bed).map((h) => h.id));
    bed.rider(-half(n('rangeFrom_L') + n('range_L')), 0);
    bed.bag().cds = bed.bag().cds.map(() => 0);
    const again = ride(bed, TOSS, { from: { x: 0, y: n('reach_L') + n('reach_L') + n('reach_L') }, until: () => bed.bag().card < 0 });
    return again.seen.filter((s) => !before.has(s.h.id)).length;
  };

  it('the elite\'s own standing ridge is one of the cap, not two: with the rule\'s one short of the rest the next is laid; at the cap it is refused', () => {
    const cap = makeEliteBed('Obsidian Scarab-Guard').data.number(CAP);
    expect(cap - 2).toBeGreaterThanOrEqual(0);
    expect(second(cap - 2)).toBe(1);
    expect(second(cap - 1)).toBe(0);
  }, LIMIT_MS);
});

// Row O1093. The rest of the site of a rule's effect a hand laid itself is the module's mark of it (../../../../
// src/sim/enemies/frame.ts Host.rest; ENEMIES-behaviours.md l.523, "use `LandRule.SiteRest` 1.50 s from the end
// of the live phase before the same footprint may host another instance (any intersection of shapes counts as
// the same site)"), so that every rule's read of a free site sees it: the land's own ridges' and every hand's.
// The elite's ridge names the land's rule (ENEMIES-elites.md l.26, l.243, l.254) and rested in its hand's own
// list, which the rule's read (../../../../src/sim/enemies/landrule.ts siteFree) does not see.
describe('the rest of the elite\'s ridge\'s site is the module\'s mark of it (Host.rest; ENEMIES-behaviours.md l.523)', () => {
  /** A bed whose host rests a site as the frame's own does (../../../../src/sim/enemies/index.ts, its `rest`). */
  const resting = (heading: string): EliteBed => {
    const bed = bedFor(heading);
    bed.host.rest = (e, h): void => {
      const rule = h.own['rule'];
      if (typeof rule === 'string') restSite(bed.state, bed.ctx, e, rule, h.card, h.shape, h.endAt, h.id);
    };
    return bed;
  };
  const restsOf = (bed: EliteBed): Hazard[] => bed.state.hazards.filter((h) => h.own['rest'] === true && h.phase !== 'spent');

  for (const heading of [LANCE, TOSS]) {
    const name = heading.slice(0, heading.indexOf(','));
    const n = num(heading);

    it(`${name}: its site rests as the module's mark from the tick it is laid: the rule's read holds the footprint through the solid's time and the rest, and frees it on the tick the rest ends`, () => {
      const bed = resting(heading);
      const rest = bed.ctx.ticks(n('ridgeSiteRest_s'));
      let mark: Hazard | null = null;
      let shape: Hazard['shape'] | null = null;
      let end = NEVER;
      const held: boolean[] = [];
      const out = ride(bed, heading, {
        each: (r) => {
          if (mark === null) {
            if (r.seen.length === 0) return;
            mark = r.seen[0]!.h;
            shape = { ...mark.shape };
            end = r.seen[0]!.endAt;
            // On the tick the ridge is laid: one mark of its rest, in the module's words, and none in the hand's list.
            const rests = restsOf(bed);
            expect(rests.length).toBe(1);
            expect(rests[0]!.own['rule']).toBe(RIDGE_RULE);
            expect(rests[0]!.own['of']).toBe(mark.id);
            expect(rests[0]!.own['site']).toEqual(shape);
            expect(rests[0]!.endAt).toBe(end + rest);
            expect(bed.bag().sites ?? []).toEqual([]);
          }
          if (bed.state.clock.tick < end + rest) held.push(siteFree(bed.state, shape!));
        },
        until: () => bed.state.clock.tick >= end + rest,
      });
      expect(out.crestTicks).toBe(bed.ctx.ticks(n('ridgeSolid_s')));
      // The ridge is over and its site rests on: held on every tick read before the rest's end, free on it.
      expect(marksOf(bed).length).toBe(0);
      expect(held.length).toBeGreaterThan(rest);
      expect(held.every((free) => !free)).toBe(true);
      expect(bed.state.clock.tick).toBe(end + rest);
      expect(siteFree(bed.state, shape!)).toBe(true);
      expect(restsOf(bed).length).toBe(0);
    }, LIMIT_MS);

    // "from the end of the live phase" (l.523): a ridge that crumbled stood no tick and had none. The land's
    // own ridge ends the rest of a site no crest stood on with its crumble (../../../../src/sim/enemies/ridges.ts,
    // crumble); the elite's does the same, in the module's mark and in a bed's list alike.
    it(`${name}: a ridge that crumbles leaves no site at rest: the footprint is free on that tick, with the module's rest and with a hand's own list`, () => {
      const mid = middleOf(heading);
      for (const bed of [resting(heading), bedFor(heading)]) {
        let shape: Hazard['shape'] | null = null;
        const out = ride(bed, heading, {
          each: (r) => {
            if (r.seen.length === 0 || shape !== null) return;
            shape = { ...r.seen[0]!.h.shape };
            bed.rider(mid.x, mid.y);
          },
        });
        expect(out.seen.length).toBe(1);
        expect(out.crestTicks).toBe(0);
        expect(marksOf(bed).length).toBe(0);
        expect(restsOf(bed).length).toBe(0);
        expect(siteFree(bed.state, shape!)).toBe(true);
        expect((bed.bag().sites ?? []).filter((s) => bed.state.clock.tick < s.until)).toEqual([]);
      }
    }, LIMIT_MS);

    // The thirty-second sweep of ./sweep-edges.test.ts. The rest that ends with a crumble is the rest of the
    // ridge that crumbled, by its name (`own.of`), and no other of the rule's: with "rule === RIDGES && of ===
    // h.id" as "||" the rest of every ridge's site ended with it, the land's own ridges' among them.
    it(`${name}: a ridge that crumbles ends the rest of its own site alone: the rest of another ridge's site, the module's mark, lies on and holds its footprint`, () => {
      const mid = middleOf(heading);
      const bed = resting(heading);
      // Another ridge's site at rest, as far behind the elite as his own ridge lies ahead of him.
      const elsewhere: Hazard['shape'] = { kind: 'circle', x: bed.e.pos.x + bed.e.pos.x - mid.x, y: bed.e.pos.y + bed.e.pos.y - mid.y, r: half(n('ridgeDeep_L')) };
      let shape: Hazard['shape'] | null = null;
      let other: Hazard | null = null;
      const out = ride(bed, heading, {
        each: (r) => {
          if (r.seen.length === 0 || shape !== null) return;
          shape = { ...r.seen[0]!.h.shape };
          // It rests from the end the elite's ridge would have had: past the crumble by the whole solid and more.
          other = restSite(bed.state, bed.ctx, { id: NEVER }, RIDGE_RULE, undefined, elsewhere, r.seen[0]!.endAt, NEVER);
          expect(restsOf(bed).map((h) => h.id), 'both sites rest: the ridge\'s own and the other').toContain(other.id);
          expect(restsOf(bed).length).toBe(1 + 1);
          bed.rider(mid.x, mid.y);
        },
      });
      expect(out.seen.length).toBe(1);
      expect(out.crestTicks, 'the ridge crumbled').toBe(0);
      expect(other, 'the other rest was laid').not.toBeNull();
      expect(bed.state.clock.tick, 'the other\'s rest is not over').toBeLessThan(other!.endAt);
      expect(restsOf(bed).map((h) => h.id), 'the other\'s rest alone is left').toEqual([other!.id]);
      expect(siteFree(bed.state, shape!), 'the crumbled ridge\'s footprint is free').toBe(true);
      expect(siteFree(bed.state, elsewhere), 'the other\'s is held').toBe(false);
    }, LIMIT_MS);
  }

  it('a bed with no Host.rest keeps the rest in the hand\'s own list, as before: one site, until the solid\'s end and the rest', () => {
    const bed = bedFor(TOSS);
    const n = num(TOSS);
    const out = ride(bed, TOSS, { until: (r) => r.seen.length > 0 });
    expect(restsOf(bed).length).toBe(0);
    expect((bed.bag().sites ?? []).map((s) => s.until)).toEqual([out.seen[0]!.endAt + bed.ctx.ticks(n('ridgeSiteRest_s'))]);
  }, LIMIT_MS);
});
