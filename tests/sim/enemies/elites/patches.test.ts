// The slow patches two elites' cards leave on the ground (game-plan/ENEMIES-elites.md): the Briar Snag at the
// Alpha Dire Wolf's last completed lunge stop (l.111) and the Hex-Cross Root Glyph where the Elder Briar
// Witch's two bolts cross (l.143). A patch never hurts; it slows the rider while his centre is inside it and
// it is live (CONTRACT 3, H5; ENEMIES-behaviours.md l.537 to l.545). One block a patch: it reads, a ride lays
// it where and when the line says with the card's own size and times, it slows inside and not beside, its
// cap, its site and its way round. Every place and time below is made of the cards' own numbers, by their keys.
import { describe, expect, it, vi } from 'vitest';
import { addHazard, isDangerMarkKind, isNeutralMarkKind, markFamilyOf, neutralMarkStrays } from '../../../../src/sim/contract/index';
import type { AnyShape, DangerMarkKind, Hazard, Solid, Vec } from '../../../../src/sim/contract/index';
import { eliteNumber, elites } from '../../../../src/sim/enemies/elites/index';
import type { Patch } from '../../../../src/sim/enemies/elites/cards';
import { restSite, ruleInPlay } from '../../../../src/sim/enemies/landrule';
import { hurts, slowShare } from '../../../../src/sim/rider/words';
import { beatsOf, cued, half, makeEliteBed, momentsOf, NEVER, runOut, start } from './bed';
import type { EliteBed, Seen } from './bed';

/** The clock's limit of a test that rides the bed and asks the frame's count (a bed, not the real loop). No rule reads it. */
const LIMIT_MS = 60_000;
/** And of every test of this file that names none beside its own title (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own; the keeper's row O3634). */
vi.setConfig({ testTimeout: LIMIT_MS });

type N = (key: string) => number;
const eliteOf = (heading: string): string => heading.slice(heading.indexOf(',') + 1).trim();

/** What a ride showed of the one patch it laid: the hazard as first seen, and what it did to a rider's speed. */
interface Laid {
  h: Hazard;
  /** The tick it was first seen, and where its elite stood on that tick. */
  at: number;
  feet: Vec;
  /** The bearing its card had locked on that tick. */
  u: Vec;
  /** Whether the hand held its card's place of the land once that tick was played. */
  held: boolean;
  centre: Vec;
  r: number;
  /** The share of his speed a rider on its centre kept, on the ticks of its tell and of its life; and one a rim's width outside it, live. */
  inTell: number[];
  inLive: number[];
  beside: number[];
}

interface Ride { bed: EliteBed; seen: Seen; patches: Laid[] }

/** Play a card once: the elite at the ground's origin, the rider at `rider`. `each` runs after every tick. */
interface Opts {
  veteran?: boolean;
  setup?: (bed: EliteBed) => void;
  each?: (bed: EliteBed) => void;
  /** The places the field says are not free while the card plays. */
  taken?: (p: Vec, r: number) => boolean;
}

function ride(heading: string, rider: Vec, opts: Opts = {}): Ride {
  const bed = makeEliteBed(eliteOf(heading), false, opts.veteran ?? false);
  const field = bed.ctx.modules.field as { freePlace?: (s: unknown, c: unknown, p: Vec, r: number) => Vec };
  const was = field.freePlace;
  const taken = opts.taken;
  if (taken) field.freePlace = (_s, _c, p, r) => (taken(p, r) ? { x: p.x + r + r, y: p.y + r + r } : p);
  try {
    return play(bed, heading, rider, opts);
  } finally {
    if (was) field.freePlace = was;
    else delete field.freePlace;
  }
}

function play(bed: EliteBed, heading: string, rider: Vec, opts: Opts): Ride {
  bed.rider(rider.x, rider.y);
  opts.setup?.(bed);
  const patches = new Map<number, Laid>();
  const note = (): void => {
    for (const h of bed.hazards()) {
      if (h.own['form'] !== 'patch') continue;
      let l = patches.get(h.id);
      if (!l) {
        if (h.shape.kind !== 'circle') throw new Error('a patch is a circle');
        const lock = bed.bag().lock!;
        l = { h, at: bed.state.clock.tick, feet: { ...bed.e.pos }, u: { x: lock.ux, y: lock.uy }, held: bed.bag().place === true, centre: { x: h.shape.x, y: h.shape.y }, r: h.shape.r, inTell: [], inLive: [], beside: [] };
        patches.set(h.id, l);
      }
      const share = slowShare([h], l.centre);
      if (h.phase === 'tell') l.inTell.push(share);
      if (h.phase === 'live') {
        l.inLive.push(share);
        l.beside.push(slowShare([h], { x: l.centre.x + l.r + l.r, y: l.centre.y }));
      }
    }
  };
  const at = start(bed, heading);
  note();
  const seen = runOut(bed, at, () => {
    note();
    opts.each?.(bed);
  });
  return { bed, seen, patches: [...patches.values()] };
}

/** A slow patch that lies elsewhere, far from the ride: of the land's rule, or a thing of an elite's own by its name. */
function elsewhere(bed: EliteBed, r: number, own: string | null, at: Vec = { x: NEVER, y: NEVER }): Hazard {
  return addHazard(bed.state, {
    ownerId: NEVER, owner: 'enemies', attack: '', class: 'Graze', phase: 'live', shape: { kind: 'circle', x: at.x, y: at.y, r },
    liveAt: 0, endAt: NEVER, once: false, raw: 0, effect: 'slow', share: bed.data.number('BriarSpeedShare'), own: own === null ? {} : { patch: own },
  });
}

/** The card's patch as the hand holds it, beside the card's own numbers under the word its keys begin with. */
function reads(heading: string, word: string, size: string): Patch {
  const n: N = (key) => eliteNumber(heading, key);
  const bed = makeEliteBed(eliteOf(heading));
  const ticks = (s: number): number => bed.ctx.ticks(s);
  const patch = bed.cards.find((c) => c.heading === heading)!.patch!;
  expect(patch, 'the card leaves a patch').not.toBeNull();
  expect(patch.r).toBe(half(n(size)));
  expect(patch.tell).toBe(ticks(n(`${word}Tell_s`)));
  expect(patch.live).toBe(ticks(n(`${word}Live_s`)));
  expect(patch.rest).toBe(ticks(n(`${word}SiteRest_s`)));
  expect([patch.cap, patch.capLater, patch.laterFrom]).toEqual([n(`${word}Cap`), n(`${word}CapLater`), n(`${word}CapLaterFromLevel`)]);
  expect([patch.toSolid, patch.toDamage]).toEqual([n(`${word}ToSolid_L`), n(`${word}ToDamage_L`)]);
  // The one setting of the land's slow, a share of his speed that slows and does not pin.
  expect(patch.share).toBe('BriarSpeedShare');
  expect(bed.data.number(patch.share)).toBeGreaterThan(0);
  expect(bed.data.number(patch.share)).toBeLessThan(1);
  // The other card of the elite leaves none.
  for (const other of bed.cards) if (other.heading !== heading) expect(other.patch).toBeNull();
  return patch;
}

/** The word of a patch's footprint, and the word of the Witch's glyph in its family (the contract's T52, types.ts, DANGER_MARK_KINDS). */
const PATCH: DangerMarkKind = 'patch';
const CROSS: DangerMarkKind = 'patch.cross';

/**
 * What every patch is, whichever card left it: a thing that never hurts, warned for its tell, slowing for its
 * life. `word`: the word its footprint prints.
 */
function proveSlow(r: Ride, l: Laid, patch: Patch, heading: string, word: DangerMarkKind): void {
  const share = r.bed.data.number(patch.share);
  expect(l.r).toBe(patch.r);
  expect(l.h.effect).toBe('slow');
  expect(l.h.share).toBe(share);
  expect(hurts(l.h), 'it never hurts').toBe(false);
  expect(l.h.own['harm']).toBe(false);
  expect(l.h.once).toBe(false);
  expect(l.h.card).toBe(heading);
  expect(l.h.tellAt).toBe(l.at);
  expect(l.h.liveAt - l.at, 'its tell').toBe(patch.tell);
  expect(l.h.endAt - l.h.liveAt, 'its life').toBe(patch.live);
  // Warned: nothing slows. Live: the share inside it, on every tick of its life, and nothing beside it.
  expect(l.inTell.length).toBe(patch.tell);
  expect(l.inTell.every((s) => s === 1)).toBe(true);
  expect(l.inLive.length).toBe(patch.live);
  expect(l.inLive.every((s) => s === share)).toBe(true);
  expect(l.beside.every((s) => s === 1)).toBe(true);
  // The word of its footprint, written by its maker (the contract's types.ts, DANGER_MARK_KINDS: "'patch':
  // lingering ground, printed as a disc ... a patch that slows (an effect) carries 'patch' all the same"; the
  // lead's ruling of Dec 5, 2026, 7:52 AM MT: the Briar Snags and the Hex-Cross Root Glyph are patches): a
  // copy of its own circle, from the tick its tell began. One patch is its cast alone and names no group.
  // T52 (the lead's yes of Dec 6, 2026, 7:41 AM MT; the contract's types.ts: "'patch.cross': a patch laid as a
  // crossed X ... Its MAKER writes it in place of 'patch', on the Hex-Cross Root Glyph alone ...; the Briar
  // Snags keep 'patch'"): the glyph's word is of the patch's family, so each card's patch says its own word.
  expect(l.h.mark).toEqual({ kind: word, shape: l.h.shape, from: l.at });
  expect(l.h.mark?.shape, 'a copy, not the shape that slows').not.toBe(l.h.shape);
  expect([isDangerMarkKind(word), isNeutralMarkKind(word), neutralMarkStrays(l.h)]).toEqual([true, false, false]);
  expect(markFamilyOf(word)).toBe(PATCH);
  expect(l.h.group).toBeUndefined();
  // Its life outlasts its card: it lies on while the elite recovers and after.
  expect(l.h.endAt).toBeGreaterThan(r.seen.end);
  expect(l.h.own['stays']).toBe(true);
  // The site rests from its end.
  expect(r.bed.bag().sites).toContainEqual({ x: l.centre.x, y: l.centre.y, r: patch.r, until: l.h.endAt + patch.rest });
  // The land's rule takes its card's place over on the tick it is laid and says so on its hazard (the frame's
  // follow, ENEMIES-behaviours.md l.519); an elite's own glyph holds none: its card's one place, given back as before.
  expect(r.bed.places.took.length).toBe(1);
  expect(r.bed.places.passed).toEqual(patch.rule ? [l.at] : []);
  expect(r.bed.places.gave.length).toBe(patch.rule ? 0 : 1);
  expect(l.h.own['place']).toBe(patch.rule ? true : undefined);
  expect(l.held, 'the hand holds no place it has passed on').toBe(!patch.rule);
  expect(r.bed.asked.filter((a) => a.how === 'follow').map((a) => [a.tick, a.body, a.laid])).toEqual(patch.rule ? [[l.at, r.bed.e.id, [{ shape: l.h.shape, from: l.h.liveAt, to: l.h.endAt }]]] : []);
}

// "Strictly once at the final completed lunge stop ..., attempts one exact LA2 Briar Snags warned neutral amber
// root patch (0.90 L diameter, 0.60 s root tell, 2.00 s live, `BriarSpeedShare` 0.85 slow only, zero damage ...),
// claiming a slot from shared `LandRule.BriarSnagsCap` (1 on L1 to L3, 2 on L4 to L10 across regulars and
// elites) and obeying `LandRule.SiteRest` 1.50 s, no overlap with walls or other snags, and a way round it at
// `EscapeGap`, the patch counted as a solid (1.63 L to a damage shape, 1.16 L to a solid or another patch) ...;
// if unavailable, the lunge brakes cleanly with no snag" (l.111).
describe('the Briar Snag of Triple Briar Lunge, Alpha Dire Wolf (ENEMIES-elites.md l.111)', () => {
  const h = 'Triple Briar Lunge, Alpha Dire Wolf';
  const n: N = (key) => eliteNumber(h, key);
  const rider: Vec = { x: half(n('rangeFrom_L') + n('range_L')), y: 0 };
  const later = (bed: EliteBed): void => { bed.state.meta.level = { ...bed.state.meta.level, level: n('snagCapLaterFromLevel') }; };
  const lunges = (seen: Seen): Seen['laid'] => seen.laid.filter((l) => l.form === 'rush');

  it('it reads: the card leaves the land\'s rule by its name, at its last stop, of the card\'s own size, times, cap and gaps', () => {
    const patch = reads(h, 'snag', 'snagDiameter_L');
    expect(patch.beat).toBe('snag');
    expect(patch.rule).toBe(true);
    expect(patch.word).toBe(PATCH);
    expect(patch.at).toBe('stop');
  });

  it('three lunges, then one snag under his feet on the tick the last lunge ends: warned, then it slows inside and not beside', () => {
    const r = ride(h, rider);
    expect(r.patches.length).toBe(1);
    const l = r.patches[0]!;
    const last = lunges(r.seen)[lunges(r.seen).length - 1]!;
    expect(lunges(r.seen).length).toBe(r.bed.cards.find((c) => c.heading === h)!.acts.length);
    expect(l.at, 'as the last lunge\'s strike is done').toBe(last.endAt);
    expect(l.centre).toEqual(l.feet);
    // He stood where the last lunge stopped him, a card's reach from where it began, and recovers there.
    expect(l.feet).toEqual(r.seen.stood);
    proveSlow(r, l, r.bed.cards.find((c) => c.heading === h)!.patch!, h, PATCH);
    // The land's warning under the rule's name, with its hazard and the tick it goes live, and the Wolf's own moment: once each, on that tick.
    const rule = beatsOf(r.bed).filter((b) => b.hazard === l.h.id);
    expect(rule.map((b) => [b.attack, b.beat, b.class, b.liveAt])).toEqual([[r.bed.cards.find((c) => c.heading === h)!.patch!.of, 'tell', 'none', l.h.liveAt]]);
    expect(rule[0]!.pos).toEqual(l.centre);
    // The rule is said on the hazard, as the regulars' snags say it: the one cap counts both.
    expect(l.h.own['rule']).toBe(rule[0]!.attack);
    expect(cued('attackBeat', [r.bed.e.body, rule[0]!.attack, 'tell'])).toBe(true);
    expect(momentsOf(r.bed).filter((m) => m.beat === 'snag').length).toBe(1);
    expect(momentsOf(r.bed).some((m) => m.beat === 'glyph')).toBe(false);
    expect(cued('enemyBeat', [r.bed.e.body, 'snag'])).toBe(true);
    expect(r.bed.ctx.events.findIndex((x) => x.type === 'enemyBeat' && x.beat === 'snag')).toBe(r.bed.ctx.events.findIndex((x) => x.type === 'attackBeat' && x.hazard === l.h.id) + 1);
  });

  it('the snag outlives a Wolf who leaves', () => {
    const r = ride(h, rider, { each: (bed) => { if (bed.bag().card < 0 && !bed.e.gone) elites.leave(bed.state, bed.ctx, bed.e); } });
    expect(r.patches.length).toBe(1);
    expect(r.patches[0]!.inLive.length).toBe(r.bed.cards.find((c) => c.heading === h)!.patch!.live);
  });

  // Row O1092 (D's word of Dec 4, 2026, 6:14 AM MT: "no own.cast on a one-hazard effect that names a rule").
  // The frame's count of a rule in play (../../../../src/sim/enemies/landrule.ts ruleInPlay; ENEMIES-behaviours.md
  // l.523, "A cast with multiple rays or a file with several bodies counts as one instance") reads a number
  // under own.cast as the one name of a cast of several hazards. A hand's cast number is one body's own count
  // of its casts, so two Wolves' snags of their like-numbered casts would be read as one instance.
  it('the snag names the rule and no cast\'s number of its Wolf: another Wolf\'s snag of his like-numbered cast is a second in play', () => {
    let counted: number | null = null;
    let cast: unknown;
    const r = ride(h, rider, {
      each: (bed) => {
        const snag = bed.hazards().find((x) => x.own['form'] === 'patch');
        if (!snag || counted !== null) return;
        cast = snag.own['cast'];
        const rule = snag.own['rule'] as string;
        expect(ruleInPlay(bed.state, rule)).toBe(1);
        // The other Wolf's: the same hazard as this hand laid it, his own, far from the ride.
        const { id: _id, ...init } = snag;
        addHazard(bed.state, { ...init, ownerId: NEVER, shape: { kind: 'circle', x: NEVER, y: NEVER, r: half(n('snagDiameter_L')) }, own: { ...snag.own } });
        counted = ruleInPlay(bed.state, rule);
      },
    });
    expect(r.patches.length).toBeGreaterThan(0);
    expect(counted).toBe(r.patches.length + 1);
    expect(typeof cast).not.toBe('number');
  }, LIMIT_MS);

  it('the land\'s cap, across regulars and elites: a snag that lies elsewhere fills it below the level the card names, and one more is let from it on', () => {
    const r0 = half(n('snagDiameter_L'));
    expect(n('snagCapLater')).toBeGreaterThan(n('snagCap'));
    const count = (setup: (bed: EliteBed) => void): number => ride(h, rider, { setup }).patches.length;
    const fill = (k: number) => (bed: EliteBed): void => { for (let i = 0; i < k; i++) elsewhere(bed, r0, null); };
    expect(count(fill(n('snagCap') - 1))).toBe(1);
    expect(count(fill(n('snagCap')))).toBe(0);
    expect(count((bed) => { later(bed); fill(n('snagCap'))(bed); })).toBe(1);
    expect(count((bed) => { later(bed); fill(n('snagCapLater'))(bed); })).toBe(0);
    // A patch that has ended frees its slot.
    expect(count((bed) => { for (let i = 0; i < n('snagCap'); i++) elsewhere(bed, r0, null).phase = 'spent'; })).toBe(1);
  });

  it('an elite\'s own glyph elsewhere takes no slot of the land\'s cap', () => {
    const glyph = makeEliteBed('Elder Briar Witch').cards.find((c) => c.patch !== null)!.patch!.of;
    const r = ride(h, rider, { setup: (bed) => { for (let i = 0; i < n('snagCap'); i++) elsewhere(bed, half(n('snagDiameter_L')), glyph); } });
    expect(r.patches.length).toBe(1);
  });

  it('a lunge a solid halts is not completed: the Wolf brakes with no snag; a chain that ends early leaves it at the last completed stop', () => {
    // A solid rises a quarter of a lane ahead of him while the last lunge carries him.
    const acts = makeEliteBed(eliteOf(h)).cards.find((c) => c.heading === h)!.acts.length;
    const halted = ride(h, rider, { each: (bed) => { if (bed.bag().st === 'strike' && bed.bag().act === acts - 1 && bed.wall === null) bed.wall = bed.e.pos.x + half(half(n('reach_L'))); } });
    expect(lunges(halted.seen).length).toBe(acts);
    expect(halted.patches.length).toBe(0);
    expect(momentsOf(halted.bed).some((m) => m.beat === 'snag')).toBe(false);
    // A solid half a lane past the first stop, the rider beyond it and still in range: the second lunge is not
    // begun (l.108), and the first, completed, leaves the snag.
    const early = ride(h, { x: n('range_L'), y: 0 }, { setup: (bed) => { bed.wall = n('reach_L') + half(n('reach_L')); } });
    expect(lunges(early.seen).length).toBe(1);
    expect(early.patches.length).toBe(1);
    expect(early.patches[0]!.centre.x).toBeCloseTo(n('reach_L'));
    expect(early.patches[0]!.at).toBe(lunges(early.seen)[0]!.endAt + early.bed.ctx.ticks(n('pivot_s')));
  });

  it('no overlap: a site the field says is not free, or one another patch lies on, holds none', () => {
    const open = ride(h, rider).patches[0]!;
    const r0 = half(n('snagDiameter_L'));
    const on = (p: Vec): boolean => Math.hypot(p.x - open.centre.x, p.y - open.centre.y) < r0;
    expect(ride(h, rider, { taken: (p) => on(p) }).patches.length).toBe(0);
    // Another patch on the site, at a level whose cap would let a second one.
    const over = ride(h, rider, { setup: (bed) => { later(bed); elsewhere(bed, r0, null, { x: open.centre.x + r0, y: open.centre.y }); } });
    expect(over.patches.length).toBe(0);
  });

  it('a way round it: one open side is enough; a solid, a patch or a damage shape too near on both sides leaves none', () => {
    const open = ride(h, rider).patches[0]!;
    const r0 = half(n('snagDiameter_L'));
    // The two sides lie across the bearing the last lunge had locked.
    const beside = (side: number, d: number): Vec => ({ x: open.centre.x - side * open.u.y * d, y: open.centre.y + side * open.u.x * d });
    const sideOf = (p: Vec): number => -(p.x - open.centre.x) * open.u.y + (p.y - open.centre.y) * open.u.x;
    /** A solid that takes the ground from the patch's rim outward on one side. */
    const solid = (side: number) => (p: Vec): boolean => sideOf(p) * side > r0;
    /** A mark of another body that hurts, a point's width, this far outside the rim on one side. */
    const mark = (side: number, gap: number) => (bed: EliteBed): void => {
      addHazard(bed.state, { ownerId: NEVER, owner: 'enemies', attack: '', class: 'Hit', phase: 'live', shape: { kind: 'circle', ...beside(side, r0 + gap), r: 0 }, liveAt: 0, endAt: NEVER, once: true, own: {} });
    };
    /** Another patch whose rim is this far outside the snag's rim on one side. */
    const patch = (side: number, gap: number) => (bed: EliteBed): void => { later(bed); elsewhere(bed, r0, null, beside(side, r0 + gap + r0)); };
    const count = (o: Opts): number => ride(h, rider, o).patches.length;
    const both = (...f: ((bed: EliteBed) => void)[]) => (bed: EliteBed): void => f.forEach((g) => g(bed));
    for (const side of [1, -1]) {
      // One side shut by a solid, the other open.
      expect(count({ taken: solid(side) }), `a solid on side ${side}`).toBe(1);
      // The other side shut too: by a damage shape nearer its rim than the card's gap to one, by a patch nearer than the gap to a solid.
      expect(count({ taken: solid(side), setup: mark(-side, half(n('snagToDamage_L'))) }), `a solid on side ${side}, a mark near the other`).toBe(0);
      expect(count({ taken: solid(side), setup: patch(-side, half(n('snagToSolid_L'))) }), `a solid on side ${side}, a patch near the other`).toBe(0);
      // The same things farther off than the gaps: the side is open.
      expect(count({ taken: solid(side), setup: mark(-side, n('snagToDamage_L') + r0) }), `a solid on side ${side}, a mark far on the other`).toBe(1);
      expect(count({ taken: solid(side), setup: patch(-side, n('snagToSolid_L') + r0) }), `a solid on side ${side}, a patch far on the other`).toBe(1);
    }
    // Solids on both sides.
    expect(count({ taken: (p) => solid(1)(p) || solid(-1)(p) })).toBe(0);
    // A damage shape near each rim.
    expect(count({ setup: both(mark(1, half(n('snagToDamage_L'))), mark(-1, half(n('snagToDamage_L')))) })).toBe(0);
    // A thing that never hurts near a rim shuts nothing: a neutral mark is no damage shape.
    expect(count({ taken: solid(1), setup: (bed) => { addHazard(bed.state, { ownerId: NEVER, owner: 'enemies', attack: '', class: 'Graze', phase: 'live', shape: { kind: 'circle', ...beside(-1, r0 + half(n('snagToDamage_L'))), r: 0 }, liveAt: 0, endAt: NEVER, once: true, effect: 'none', own: {} }); } })).toBe(1);
  });

  // "Newly placed rule effects may not overlap another pending or live rule footprint, or obscure another
  // mark" (ENEMIES-behaviours.md l.519); "use `LandRule.SiteRest` 1.50 s from the end of the live phase before
  // the same footprint may host another instance (any intersection of shapes counts as the same site)"
  // (l.523); an elite uses the land's rule with that placement (ENEMIES-elites.md l.26). The regulars' hand
  // says its effects on their hazards (`own.rule`, `own.rest` with `own.site`, `own.claim`): they are laid
  // here in those words, a rim's touch from the snag's site or clear of it.
  it('the site beside the regulars\': a rule\'s effect that stands on it, a site at rest on it, or a mark in its tell on it holds none; a claim with no footprint, one that is spent, a live mark, and each of them clear of it, do not', () => {
    const open = ride(h, rider).patches[0]!;
    const r0 = half(n('snagDiameter_L'));
    const rule = open.h.own['rule'] as string;
    const on: Vec = { x: open.centre.x + r0, y: open.centre.y };
    const off: Vec = { x: open.centre.x + r0 + r0 + r0, y: open.centre.y };
    const disk = (at: Vec): Hazard['shape'] => ({ kind: 'circle', x: at.x, y: at.y, r: r0 });
    const lay = (init: Partial<Omit<Hazard, 'id'>>) => (bed: EliteBed): void => {
      later(bed);
      addHazard(bed.state, { ownerId: NEVER, owner: 'enemies', attack: rule, class: 'Graze', phase: 'live', shape: disk(on), liveAt: 0, endAt: NEVER, once: false, raw: 0, own: {}, ...init });
    };
    const count = (setup: (bed: EliteBed) => void): number => ride(h, rider, { setup }).patches.length;
    // An effect of a rule that stands, whatever it does (no slow named: the patch test above is not what stops it).
    expect(count(lay({ effect: 'none', own: { rule } })), 'a rule\'s effect on the site').toBe(0);
    expect(count(lay({ effect: 'none', own: { rule }, phase: 'tell', liveAt: NEVER })), 'a rule\'s effect, pending, on the site').toBe(0);
    expect(count(lay({ effect: 'none', own: { rule }, shape: disk(off) })), 'a rule\'s effect clear of the site').toBe(1);
    // One that ends on the tick the snag is asked for is spent on it (the module flips a hazard by the clock
    // before any hand plays), one that ends a tick later still stands.
    expect(count(lay({ effect: 'none', own: { rule }, endAt: open.at })), 'a rule\'s effect that ends as the snag is laid').toBe(1);
    expect(count(lay({ effect: 'none', own: { rule }, endAt: open.at + 1 })), 'a rule\'s effect that ends a tick after').toBe(0);
    // A claim waits for its place and has no footprint yet.
    expect(count(lay({ effect: 'none', own: { rule, claim: true } })), 'a claim').toBe(1);
    // A site at rest: the footprint is the rest's `own.site`, not the rest's own shape of no size.
    const rest = (site: Vec, shape: Vec) => lay({ effect: 'none', phase: 'tell', liveAt: NEVER, shape: { kind: 'circle', x: shape.x, y: shape.y, r: 0 }, own: { rule, rest: true, site: disk(site) as unknown as Hazard['own'] } });
    expect(count(rest(on, off)), 'a site at rest on it').toBe(0);
    expect(count(rest(off, open.centre)), 'a site at rest clear of it').toBe(1);
    const until = (bed: EliteBed, endAt: number): void => { const last = bed.state.hazards[bed.state.hazards.length - 1]!; last.liveAt = endAt; last.endAt = endAt; };
    expect(count((bed) => { rest(on, off)(bed); until(bed, open.at); }), 'a rest that is over as the snag is laid').toBe(1);
    expect(count((bed) => { rest(on, off)(bed); until(bed, open.at + 1); }), 'a rest that is over a tick after').toBe(0);
    // The fifty-ninth sweep (play.ts `ruleSiteFree`, "} else if (h.phase === 'tell'" with "} if ("): what bears
    // a rule's name is read by the rule's own words alone, whatever effect it names or does not name. The
    // regulars' hand names 'none' on its claims and its rests (../../../../src/sim/enemies/lands/shared.ts
    // `restSite`; ../../../../src/sim/enemies/skirmisher.ts `reservePool`), so no ride of the game parts the
    // two; held here on a claim and a rest that name none, each in its tell with its own shape on the site.
    expect(count(lay({ phase: 'tell', liveAt: NEVER, own: { rule, claim: true, harm: false } })), 'a claim in its tell that names no effect').toBe(1);
    expect(count(lay({ phase: 'tell', liveAt: NEVER, own: { rule, rest: true, harm: false, site: disk(off) as unknown as Hazard['own'] } })), 'a rest in its tell that names no effect, its own shape on the site and its footprint clear of it').toBe(1);
    // A mark of an attack in its tell is not to be obscured; one that is live shows no warning to hide. The
    // mark here never hurts (`own.harm` false, as the hands say it), so that the way round is not what stops it.
    const mark = (at: Vec, phase: Hazard['phase']) => lay({ attack: '', phase, liveAt: phase === 'tell' ? NEVER : 0, shape: { kind: 'circle', x: at.x, y: at.y, r: 0 }, once: true, own: { harm: false } });
    expect(count(mark(open.centre, 'tell')), 'a mark in its tell on the site').toBe(0);
    expect(count(mark({ x: open.centre.x + half(r0), y: open.centre.y }, 'tell')), 'a mark in its tell inside its rim').toBe(0);
    expect(count(mark(off, 'tell')), 'a mark in its tell clear of the site').toBe(1);
    expect(count(mark(open.centre, 'live')), 'a live mark on the site').toBe(1);
  });

  // The frame's follow is the module's to give: a host that has none (a bed of one hand, the owner's frame
  // before it held one) leaves the snag to the hand, as it lay before: no place said on it, the card's place
  // given back at its last possible damage.
  it('a host with no follow: the hand lays the snag itself, on the card\'s place, which it gives back', () => {
    const r = ride(h, rider, { setup: (bed) => { delete bed.host.follow; } });
    expect(r.patches.length).toBe(1);
    const l = r.patches[0]!;
    expect(l.h.own['place']).toBeUndefined();
    expect(l.h.own['rule']).toBe(r.bed.cards.find((c) => c.heading === h)!.patch!.of);
    expect(r.bed.asked.some((a) => a.how === 'follow')).toBe(false);
    expect(r.bed.places.passed).toEqual([]);
    expect(r.bed.places.gave.length).toBe(1);
  });
});

// "At the exact crossing point where both bolts intersect, attempts one separately named elite-only Hex-Cross
// Root Glyph (LR52: distinct crossed-X neutral broken thorn-amber root glyph ..., 0.90 L across, 0.60 s tell,
// ..., 2.00 s live slowing movement via `BriarSpeedShare` 0.85 with zero harm and 0.30 s harmless fade, using
// its own `HexCrossRootCap` of 1 on Levels 1 to 3 and 2 on Levels 4 to 10 so it never consumes regular
// `LandRule.BriarSnagsCap`, obeying `LandRule.SiteRest` 1.50 s, no overlap and a way round it at `EscapeGap`
// ...); if cap is full or placement fails, both rays still fire cleanly with no glyph" (l.143).
describe('the Hex-Cross Root Glyph of Crossed Hex-Wands, Elder Briar Witch (ENEMIES-elites.md l.143)', () => {
  const h = 'Crossed Hex-Wands, Elder Briar Witch';
  const n: N = (key) => eliteNumber(h, key);
  const rider: Vec = { x: half(n('rangeFrom_L') + n('range_L')), y: 0 };
  const r0 = half(n('glyphAcross_L'));
  const bolts = (seen: Seen): Seen['laid'] => seen.laid.filter((l) => l.form === 'shot');
  const name = (): string => makeEliteBed(eliteOf(h)).cards.find((c) => c.heading === h)!.patch!.of;
  /** Both rays fire as the card's own, glyph or none. */
  const fired = (r: Ride): void => {
    expect(bolts(r.seen).length).toBe(r.bed.cards.find((c) => c.heading === h)!.acts[0]!.marks.length);
    for (const b of bolts(r.seen)) expect(b.endAt - b.liveAt).toBeGreaterThan(0);
  };

  it('it reads: the card leaves the elite\'s own glyph by its name, where its bolts cross, of the card\'s own size, times, cap and gaps', () => {
    const patch = reads(h, 'glyph', 'glyphAcross_L');
    expect(patch.beat).toBe('glyph');
    expect(patch.rule).toBe(false);
    // The one patch the plan lays as a crossed X (l.143): the word of the patch's family for it.
    expect(patch.word).toBe(CROSS);
    expect(patch.at).toBe('cross');
    // "Separately named" (l.143): not under the rule's name.
    expect(patch.of).not.toBe(makeEliteBed('Alpha Dire Wolf').cards.find((c) => c.patch !== null)!.patch!.of);
  });

  it('one glyph where the two bolts cross, laid as they leave: warned while they fly, then it slows inside and not beside', () => {
    const r = ride(h, rider);
    expect(r.patches.length).toBe(1);
    const l = r.patches[0]!;
    fired(r);
    expect(l.at, 'on the strike\'s first tick').toBe(bolts(r.seen)[0]!.liveAt);
    // The bolts were locked through the rider's ground centre: they cross there.
    expect(l.centre.x).toBeCloseTo(rider.x);
    expect(l.centre.y).toBeCloseTo(rider.y);
    proveSlow(r, l, r.bed.cards.find((c) => c.heading === h)!.patch!, h, CROSS);
    // No beat of an attack is sent for it; the Witch's own moment, once, on that tick.
    expect(beatsOf(r.bed).some((b) => b.hazard === l.h.id)).toBe(false);
    // An elite's own thing, under no rule of the land.
    expect(l.h.own['rule']).toBeUndefined();
    expect(momentsOf(r.bed).filter((m) => m.beat === 'glyph').length).toBe(1);
    expect(momentsOf(r.bed).some((m) => m.beat === 'snag')).toBe(false);
    expect(cued('enemyBeat', [r.bed.e.body, 'glyph'])).toBe(true);
  });

  it('the place is where the lines cross, not where the rider is as they leave', () => {
    const moved: Vec = { x: rider.x, y: rider.x };
    const r = ride(h, rider, { each: (bed) => { if (bed.bag().st === 'tell') bed.rider(moved.x, moved.y); } });
    expect(r.patches.length).toBe(1);
    expect(r.patches[0]!.centre.x).toBeCloseTo(rider.x);
    expect(r.patches[0]!.centre.y).toBeCloseTo(rider.y);
  });

  it('a wall that ends a bolt short of the crossing: both rays still fire, with no glyph', () => {
    // A wall on the first bolt's line half way to the crossing, as wide as the bolt.
    const wall = (bed: EliteBed): void => {
      const s: Solid = { id: 0, class: 'wall', shape: { kind: 'circle', x: half(rider.x), y: -half(n('side_L')), r: half(n('shot_L')) } };
      bed.state.field.solids = [s];
    };
    const r = ride(h, rider, { setup: wall });
    fired(r);
    expect(r.patches.length).toBe(0);
    expect(momentsOf(r.bed).some((m) => m.beat === 'glyph')).toBe(false);
    // The same solid as a pillar ends no bolt (LR71), and the glyph is laid.
    const pillar = ride(h, rider, { setup: (bed) => { wall(bed); bed.state.field.solids = (bed.state.field.solids ?? []).map((s) => ({ ...s, class: 'pillar' as const })); }, taken: () => false });
    expect(pillar.patches.length).toBe(1);
  });

  it('its own cap: a glyph elsewhere fills it below the level the card names and one more is let from it on; a snag of the land takes no slot of it', () => {
    expect(n('glyphCapLater')).toBeGreaterThan(n('glyphCap'));
    const later = (bed: EliteBed): void => { bed.state.meta.level = { ...bed.state.meta.level, level: n('glyphCapLaterFromLevel') }; };
    const fill = (k: number, own: string | null) => (bed: EliteBed): void => { for (let i = 0; i < k; i++) elsewhere(bed, r0, own); };
    const count = (setup: (bed: EliteBed) => void): number => { const r = ride(h, rider, { setup }); fired(r); return r.patches.length; };
    expect(count(fill(n('glyphCap') - 1, name()))).toBe(1);
    expect(count(fill(n('glyphCap'), name()))).toBe(0);
    expect(count((bed) => { later(bed); fill(n('glyphCap'), name())(bed); })).toBe(1);
    expect(count((bed) => { later(bed); fill(n('glyphCapLater'), name())(bed); })).toBe(0);
    expect(count(fill(n('glyphCapLater'), null))).toBe(1);
  });

  it('no overlap and a way round it: a site that is not free, a patch on it, or both sides shut leave none; one open side is enough', () => {
    const on = (p: Vec): boolean => Math.hypot(p.x - rider.x, p.y - rider.y) < r0;
    // She faces the rider along the ground's x: the two sides lie along its y.
    const solid = (side: number) => (p: Vec): boolean => (p.y - rider.y) * side > r0;
    const count = (o: Opts): number => { const r = ride(h, rider, o); fired(r); return r.patches.length; };
    expect(count({ taken: (p) => on(p) })).toBe(0);
    expect(count({ setup: (bed) => void elsewhere(bed, r0, null, { x: rider.x + r0, y: rider.y }) })).toBe(0);
    expect(count({ taken: solid(1) })).toBe(1);
    expect(count({ taken: solid(-1) })).toBe(1);
    expect(count({ taken: (p) => solid(1)(p) || solid(-1)(p) })).toBe(0);
  });

  // ENEMIES-elites.md l.143: the glyph is laid "obeying `LandRule.SiteRest` 1.50 s, no overlap and a way round
  // it at `EscapeGap` ...; if cap is full or placement fails, both rays still fire cleanly with no glyph".
  // ENEMIES-behaviours.md l.523: the rest runs "from the end of the live phase before the same footprint may
  // host another instance (any intersection of shapes counts as the same site)". The lead's ruling of Dec 3,
  // 2026, 4:12 PM MT: a footprint at rest refuses the glyph by any intersection of the two shapes, not at
  // the rest's centre alone and not never. The rest here is the module's own (../landrule.ts, restSite), of
  // a snag of the land, as the Wolf's and the regulars' snags leave it.
  it('a site at rest refuses the glyph wherever the two footprints meet, and both rays still fire; once the rest is over the same place takes it', () => {
    const open = ride(h, rider);
    expect(open.patches.length).toBe(1);
    const at = open.patches[0]!.at;
    const snag = makeEliteBed('Alpha Dire Wolf').cards.find((c) => c.patch?.rule)!.patch!;
    const disk = (c: Vec): AnyShape => ({ kind: 'circle', x: c.x, y: c.y, r: snag.r });
    // Beside the crossing: the rest's centre lies outside the glyph, and the two footprints meet.
    const beside: Vec = { x: rider.x + r0 + half(snag.r), y: rider.y };
    expect(Math.hypot(beside.x - rider.x, beside.y - rider.y)).toBeGreaterThan(r0);
    expect(Math.hypot(beside.x - rider.x, beside.y - rider.y)).toBeLessThan(r0 + snag.r);
    // Clear of it: the two footprints do not meet.
    const clear: Vec = { x: rider.x + r0 + snag.r + snag.r, y: rider.y };
    expect(Math.hypot(clear.x - rider.x, clear.y - rider.y)).toBeGreaterThan(r0 + snag.r);
    // The rest of a snag whose live phase ended on `endAt`; what the module rests it for is read off its mark.
    let rest: Hazard | undefined;
    const lay = (c: Vec, endAt: number) => (bed: EliteBed): void => { rest = restSite(bed.state, bed.ctx, { id: NEVER }, snag.of, undefined, disk(c), endAt, NEVER); };
    const tried = (c: Vec, endAt: number): Ride => { const r = ride(h, rider, { setup: lay(c, endAt) }); fired(r); return r; };
    const refused = tried(beside, at);
    expect(rest!.own['rest']).toBe(true);
    const span = rest!.endAt - at;
    expect(span, 'the rest still stands as the glyph is due').toBeGreaterThan(0);
    expect(refused.patches.length, 'a site at rest that meets the glyph beside its centre').toBe(0);
    expect(momentsOf(refused.bed).some((m) => m.beat === 'glyph')).toBe(false);
    expect(tried({ x: rider.x, y: rider.y }, at).patches.length, 'a site at rest under the crossing').toBe(0);
    expect(tried(clear, at).patches.length, 'a site at rest clear of the glyph').toBe(1);
    // The control: the same place, the rest over on the tick the glyph is laid (the module flips a hazard by
    // the clock before any hand plays) takes it; a rest that ends a tick later does not.
    const after = tried(beside, at - span);
    expect(rest!.endAt).toBe(at);
    expect(after.patches.length, 'the same place once the rest is over').toBe(1);
    expect(after.patches[0]!.centre.x).toBeCloseTo(rider.x);
    expect(after.patches[0]!.centre.y).toBeCloseTo(rider.y);
    expect(tried(beside, at - span + 1).patches.length, 'the same place a tick before the rest is over').toBe(0);
  });
});
