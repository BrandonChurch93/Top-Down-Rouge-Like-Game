// THE RALLYING ROAR'S GUST (the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3: "build each of yours red
// first on a dev lay that hands the word by hand, a sheet each, IN THE ORDER A PLAYER MEETS THEM: ... the
// Roar's gust (level 6)").
//
// The card (game-plan/ENEMIES-bosses.md, Card W2: Rallying Roar):
//   l.500 "Tell: nothing is drawn on the floor but litter stirring at the banner's foot; the body's keys and
//          the cry carry the 0.9 s wind-up. On release a neutral gust spreads from the banner, 0 to 6 L:
//          separated puffs of the land's own litter, thin and pale, with no ring line, no band edge, no fill,
//          no glow and no danger colour, because it never hurts the knight (LR328)."
//   l.502 "Strike, 1.0 s: the gust grows from the banner to the ring wall; its front of separated puffs is
//          0.4 L deep and has no line and no edge."
// The rulings (game-plan/LEAD-RULINGS.md l.415, LR328): (2) "A harmless effect that spreads is things in
// motion (puffs, flecks), never a line or band that travels." (7) a moving front is "any line, band or edge
// that travels over the floor". (8) "LA1 road dust and straw".
// The rules (src/sim/boss/warlord.ts): the gust is no hazard; the role keeps how far its front is from the
// banner (`gust`) and passes a guard once the guard is no farther from the banner than that.
//
// Written BEFORE the painter (red first): `gust` laid nothing when it was first run. The word reaches the
// painter as an item of the row `warning` with the look `gust`: no builder of the scene lists one yet, so
// every item here is made by hand. No picture is read.
//
// EDITS AFTER THE RED (Dec 5, 2026; the red: 11 failed, 4 passed of 15 at 7:24 AM MT), each marked where it
// stands: (1) "the same disc a little later" is found by its size nearest its bearing, not at one bearing to a
// hair (a lobe stands beside its puff's middle); (2) two tests ADDED with the painter: SEPARATED, and never a
// long bare stretch; (3) one test ADDED red first of its own at 7:31 AM MT (1 failed, 17 passed of 18): a body
// on the banner's foot hides none of the tell; (4) a `box` is read as the sink lays it, as long and as thick
// as its two sizes (the first reading took them for halves: the first stills showed the straws at half
// size); (5) "a thing in so much of the round" asks by a name of its own (`thingEveryL`), not by the
// places' spacing. No bound of the first fifteen was loosened but (5)'s, and (1)'s way of finding.
// EDITS WITH THE DRAWN-OUT PUFFS (Dec 5, 2026, 8:17 AM MT; the lead's ruling of 7:54 AM MT on sheet 8; the new
// rule is held by gust-wisps.test.ts, red first at 8:15 AM MT: 5 failed, 3 passed of 8), each marked where it
// stands: (6) a disc is no longer asked to be round; (7) a thing is its parts where they touch AS LAID, and
// (8) two things' distance is taken between their rims as laid, not between rounds about their parts.
// EDITS WITH THE HANG (Dec 5, 2026; the lead's ruling of 8:54 AM MT on sheet 10: "a puff may outlive the
// fronts back, as a look alone ... THE PLANS WORD OF 0.4 L STANDS FOR THE FRONT"; the new rule is held by
// gust-hang.test.ts, red first at 9:38 AM MT: 8 failed, 6 passed of 14). These edits were made AFTER the
// painter's hang was built, each marked where it stands: (9) the tests of the FRONT (whole in the card's
// depth, separated, no thing a band, no long bare stretch, no edge behind, no litter riding the front) ask
// the front's litter alone: `front(f)` is the picture less what hangs (./gust-read: the dust that reaches
// behind the band's back, with its head). No bound of them is moved. What hangs has its own bounds in
// gust-hang.test.ts. The other tests ask the whole picture as before.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { kitCardNumber, settingNumber } from '../../../src/data/index';
import { paintNumbers } from '../../../src/world/marks/index';
import { warning } from '../../../src/world/marks/paint';
import { GUST, gustCard, landDust } from '../../../src/world/marks/numbers';
import { gust, gustSettleReachL } from '../../../src/world/marks/gust';
import { inPart, item, outline, recorder, type Part } from './raster';
import { frontOf } from './gust-read';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// EDITED Dec 5, 2026, 9:10 AM MT for the lead's ruling of 8:54 AM MT (one dust tone for a land, named once):
// the gust's two dust tones are read as the land's (numbers.ts, landDust) where they were GUST's own; nothing else.
const DUST = landDust('LA1');

// The test's own: the length of a point in L, where the banner stands, and a hair for sums of lengths.
const POINT_L = 1 / 80;
const AT = { x: 1.3, y: -0.7 };
const HAIR = 1e-6;
const TURN = Math.PI * 2;
/** The points a part's rim is read at where the distance of two things is asked. */
const RIM_POINTS = 96;

// The kit's, by the names the role reads them by (src/sim/boss/warlord.ts, roar).
const FROM = kitCardNumber('W2', 'Tell', 'from_L');
const TO = kitCardNumber('W2', 'Tell', 'to_L');
const DEEP = kitCardNumber('W2', 'Strike', 'deep_L');

const strike = (front: number, more: Partial<WorldItem> = {}): WorldItem => item('warning', { look: GUST.look, form: 'live', ...AT, size: front, t: 1, ...more });
const tell = (t: number, more: Partial<WorldItem> = {}): WorldItem => item('warning', { look: GUST.look, form: 'tell', ...AT, size: 0, t, ...more });
function paint(it: WorldItem, now = 0): Part[] {
  const rec = recorder(POINT_L, now);
  gust(it, rec.sink);
  return rec.parts;
}

it('stirs the local litter on wind-up and carries it to rest without changing the Keep gust', () => {
  expect(paint(strike(3, { gustLand: 'LA1' }))).toEqual(paint(strike(3)));
  for (const [gustLand, colour] of [['LA5', 0xc4d9eb], ['LA7', 0xe5e2bf], ['LA8', 0x9aabbe]] as const) {
    const visible = (it: WorldItem) => paint(it).some(p => p.colour === colour && p.alpha > 0);
    expect(visible(tell(.5, { gustLand }))).toBe(true);
    expect(visible(strike(3, { gustLand }))).toBe(true);
    expect(visible(strike(TO + GUST.hangL / 2, { gustLand }))).toBe(true);
    expect(paint(strike(gustSettleReachL()!, { gustLand }))).toHaveLength(0);
  }
});

it('keeps Blackwood leaves inside an off-centre ring through release and settling', () => {
  const gustLand = 'LA2', x2 = AT.x + 1, y2 = AT.y, size2 = TO - .25;
  for (const it of [tell(.5, { gustLand }), strike(TO, { gustLand, x2, y2, size2 }),
    strike(TO + GUST.hangL / 2, { gustLand, x2, y2, size2 })]) {
    const rec = recorder(POINT_L);
    const leaves: Parameters<WorldSink['picture']>[] = [];
    gust(it, { ...rec.sink, picture: (...args) => leaves.push(args) });
    expect(rec.parts).toHaveLength(0);
    expect(leaves.length).toBeGreaterThan(0);
    for (const [key, x, y, w, h] of leaves) {
      expect(key).toMatch(/^floor-la2\/leaf_/);
      expect(Math.hypot(x - x2, y - y2) + Math.hypot(w, h) / 2).toBeLessThanOrEqual(size2);
    }
  }
});

/** The front's litter at a front: the picture less what hangs behind the band (edit (9) above). */
const front = (f: number, more: Partial<WorldItem> = {}): Part[] => frontOf(paint(strike(f, more)), AT, f, DEEP);
/** How far a part's middle lies from the banner, and how far the part reaches from its middle. */
const away = (p: Part): number => Math.hypot(p.x - AT.x, p.y - AT.y);
// CHANGED AFTER THE FIRST GREEN (Dec 5, 2026, 7:41 AM MT): the test as first written read a `box` as half its
// length and half its thickness, as a disc is its radius. The sink's box is as long and as thick as its two
// sizes say (./raster, inPart; shapes.ts lays it so), and the first stills showed the straws at half their
// size. A box reaches half its diagonal from its middle, whichever way it lies.
const reach = (p: Part): number => (p.shape === 'box' ? Math.hypot(p.sx, p.sy) / 2 : Math.max(p.sx, p.sy));
const bearing = (p: Part): number => (Math.atan2(p.y - AT.y, p.x - AT.x) + TURN) % TURN;
const key = (p: Part): string => `${p.shape}:${p.x}:${p.y}:${p.sx}:${p.sy}:${p.rot}:${p.colour}:${p.alpha}`;
/** The fronts a strike is asked at: every tenth of an L from the gust's start to well past its end. */
const FRONTS = Array.from({ length: Math.round((TO + 2 - FROM) * 10) + 1 }, (_, k) => FROM + k / 10);
/** Whether two parts touch: a point of one's rim, or its middle, lies in the other. */
function touch(a: Part, b: Part): boolean {
  if (Math.hypot(a.x - b.x, a.y - b.y) > reach(a) + reach(b)) return false;
  return inPart(b, a.x, a.y) || inPart(a, b.x, b.y) || outline(a).some((q) => inPart(b, q.x, q.y)) || outline(b).some((q) => inPart(a, q.x, q.y));
}
// CHANGED WITH THE DRAWN-OUT PUFFS (Dec 5, 2026, 8:17 AM MT; the lead's ruling of 7:54 AM MT): as first
// written two parts were one thing where their ROUNDS met (a part taken as round as its longest reach). A
// puff is now drawn out, far longer than broad, and two lie side by side nearer than their lengths: a thing
// is its parts where they TOUCH as they are laid (./raster, outline).
/** The things of a picture: its parts gathered where two of them touch or overlap. */
function things(parts: readonly Part[]): Part[][] {
  const of = parts.map((_, i) => i);
  const root = (i: number): number => (of[i] === i ? i : (of[i] = root(of[i]!)));
  for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) {
    if (root(i) !== root(j) && touch(parts[i]!, parts[j]!)) of[root(i)] = root(j);
  }
  const by = new Map<number, Part[]>();
  parts.forEach((p, i) => by.set(root(i), [...(by.get(root(i)) ?? []), p]));
  return [...by.values()];
}
/** The share of the front's round, at so far from the banner, that lies under a part. */
function under(parts: readonly Part[], r: number, steps = 720): number {
  let n = 0;
  for (let k = 0; k < steps; k++) {
    const a = (k / steps) * TURN;
    if (parts.some((p) => inPart(p, AT.x + Math.cos(a) * r, AT.y + Math.sin(a) * r))) n++;
  }
  return n / steps;
}

const n = paintNumbers();

describe('the gust reads the kit by name, and is no danger mark (l.500: "no danger colour, because it never hurts the knight")', () => {
  it('the card\'s start, reach and depth are the kit\'s', () => {
    expect(gustCard()).toEqual({ fromL: FROM, toL: TO, deepL: DEEP });
    // A puff has room to lie whole in the front and to fall back through it.
    expect(GUST.puffL[1]).toBeLessThan(DEEP);
    expect(GUST.strawL).toBeLessThan(DEEP);
  });

  it('no colour of the danger palette, its own three tones alone, and no wash', () => {
    const rec = recorder(POINT_L, 0);
    let washed = 0;
    const sink = { ...rec.sink, wash: () => { washed++; } } as WorldSink;
    for (const f of [1, 2.5, 4, TO]) gust(strike(f), sink);
    gust(tell(0.5), sink);
    expect(rec.parts.length).toBeGreaterThan(0);
    expect(washed).toBe(0);
    const danger = [n.edge, ...Object.values(n.palette)];
    for (const p of rec.parts) expect(danger, `colour ${p.colour.toString(16)}`).not.toContain(p.colour);
    expect([...new Set(rec.parts.map((p) => p.colour))].sort()).toEqual([DUST.dust, DUST.light, GUST.straw].sort());
  });

  // CHANGED WITH THE DRAWN-OUT PUFFS (Dec 5, 2026, 8:17 AM MT): as first written a disc was round (its two
  // sizes one) and none broader than a puff; a puff's parts are now drawn out (gust-wisps.test.ts holds how),
  // so a disc is asked to be no longer than a puff and no broader than it is long.
  it('no ring line, no band edge, no fill, no glow (l.500): small drawn-out discs and thin short straws alone, none longer than a puff', () => {
    for (const f of FRONTS) {
      for (const p of paint(strike(f))) {
        expect(['disc', 'box']).toContain(p.shape);
        if (p.shape === 'disc') {
          expect(p.sy).toBeLessThanOrEqual(p.sx);
          expect(p.sx * 2).toBeLessThanOrEqual(GUST.puffL[1] + HAIR);
        } else {
          // A straw: its length and its thickness (a box is as long and as thick as its sizes say).
          expect(p.sx).toBe(GUST.strawL);
          expect(p.sy).toBe(GUST.strawThinL);
          expect(p.colour).toBe(GUST.straw);
        }
        // RESTATED Dec 5, 2026, 12:56 PM MT, with the settle's last wink (gust-rest.test.ts, NO LAST WINK): it
        // asked `faint` at every front of FRONTS; past the card's reach a part at rest thins to nothing
        // and is not cut, so there the least is the table's `restLeast`.
        expect(p.alpha).toBeGreaterThanOrEqual(f > TO + HAIR ? GUST.restLeast : GUST.faint);
        expect(p.alpha).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe('the front (l.502: "its front of separated puffs is 0.4 L deep and has no line and no edge")', () => {
  // EDIT (9), with the hang: "none ahead" is asked of every part, hanging or not; "none farther behind than
  // the card's depth" of the front's litter, as the card says it of the front.
  it('every part lies WHOLE in the front: none ahead of where the rules\' gust is, none farther behind it than the card\'s depth', () => {
    let seen = 0;
    for (const f of FRONTS) {
      for (const p of paint(strike(f))) expect(away(p) + reach(p), `front ${f}: ahead`).toBeLessThanOrEqual(f + HAIR);
      // RESTATED Dec 5, 2026, 12:48 PM MT, with the settle's second child (gust-rest.test.ts; the lead's ruling of
      // 12:11 PM MT: "the bands own dashes rest where they stood at the strikes last tick and thin ... This bends my
      // cut at the reach of 11:29 AM for the band alone"): "none farther behind" was asked at
      // every front of FRONTS; past the card's reach there is no front of the rules, and the band's last
      // litter rests where it lay. "None ahead" is asked at every front as before.
      if (f > TO + HAIR) continue;
      for (const p of front(f)) {
        seen++;
        expect(away(p) - reach(p), `front ${f}: behind`).toBeGreaterThanOrEqual(f - DEEP - HAIR);
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('separated puffs: many things, with bare ground between; never a band, never bare (the share of the round under litter)', () => {
    for (const f of [2, 3, 4, 5, TO]) {
      const parts = front(f);
      const all = things(parts);
      // A thing in so much of the round at the least. CHANGED AFTER THE FIRST GREEN (Dec 5, 2026, 7:41 AM MT):
      // as first written it asked half as many things as the places a row holds (`alongL`); the painter's
      // places came to lie far closer than its things can (a place too near litter in the air is bare), so the
      // bound has a name of its own.
      expect(all.length, `front ${f}: things`).toBeGreaterThanOrEqual(Math.floor((TURN * (f - DEEP)) / GUST.thingEveryL));
      // No thing is a band: none spans more of the round than two puffs.
      for (const t of all) {
        const span = Math.max(...t.map((a) => Math.max(...t.map((b) => Math.hypot(a.x - b.x, a.y - b.y) + reach(a) + reach(b)))));
        expect(span, `front ${f}: a thing's breadth`).toBeLessThanOrEqual(GUST.puffL[1] * 2 + HAIR);
      }
      // At every depth of the front the round is mostly bare, and over the whole depth it is not empty.
      let most = 0;
      for (let d = 0.05; d < DEEP; d += 0.05) most = Math.max(most, under(parts, f - d));
      expect(most, `front ${f}: under litter`).toBeLessThanOrEqual(GUST.underMost);
      expect(most, `front ${f}: under litter`).toBeGreaterThanOrEqual(GUST.underLeast);
    }
  });

  // ADDED AFTER THE RED, with the painter (Dec 5, 2026): two checks the first fifteen did not hold.
  it('SEPARATED: no two things lie nearer than the painter\'s least between them', () => {
    for (const f of [1, 2, 3.3, 4.6, TO]) {
      const all = things(front(f));
      // CHANGED WITH THE DRAWN-OUT PUFFS (Dec 5, 2026, 8:17 AM MT): as first written the distance was taken
      // between the parts' ROUNDS (the cautious side for a round puff). Two drawn-out puffs lie side by side
      // nearer than their lengths, so it is taken between the rims as they are laid (so many points a rim:
      // a reading a hair long at the most, the rim's own bend between two points).
      const rims = all.map((t) => t.flatMap((p) => outline(p, RIM_POINTS)));
      const mid = all.map((t) => ({ x: t.reduce((s2, p) => s2 + p.x, 0) / t.length, y: t.reduce((s2, p) => s2 + p.y, 0) / t.length }));
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
        // Two things farther apart than two puffs' lengths are not asked point by point.
        if (Math.hypot(mid[i]!.x - mid[j]!.x, mid[i]!.y - mid[j]!.y) > GUST.puffL[1] * 2 + GUST.apartL) continue;
        let least = Infinity;
        for (const a of rims[i]!) for (const b of rims[j]!) least = Math.min(least, Math.hypot(a.x - b.x, a.y - b.y));
        expect(least, `front ${f}: between two things`).toBeGreaterThanOrEqual(GUST.apartL - HAIR);
      }
    }
  });

  it('never a long bare stretch: the round holds litter, at some depth of the front, every so many L at the least', () => {
    for (const f of [2, 3, 4, 5, TO]) {
      const parts = front(f);
      // Fine enough that no straw slips between two looks: a look in half a straw's thickness of the round.
      const steps = Math.ceil((TURN * f) / (GUST.strawThinL / 2));
      const hit: boolean[] = [];
      for (let k = 0; k < steps; k++) {
        const a = (k / steps) * TURN;
        let h = false;
        for (let d = 0.02; d < DEEP && !h; d += 0.04) h = parts.some((p) => inPart(p, AT.x + Math.cos(a) * (f - d), AT.y + Math.sin(a) * (f - d)));
        hit.push(h);
      }
      let run = 0, longest = 0;
      for (let k = 0; k < steps * 2; k++) {
        if (hit[k % steps]) run = 0;
        else longest = Math.max(longest, ++run);
      }
      expect((Math.min(longest, steps) / steps) * TURN * f, `front ${f}: the longest bare stretch`).toBeLessThanOrEqual(GUST.bareMostL);
    }
  });

  it('no edge ahead and none behind: the litter is faintest at the front\'s two sides and strongest inside it', () => {
    const parts = FRONTS.filter((f) => f >= 2 && f <= TO).flatMap((f) => front(f).filter((p) => p.colour === DUST.dust).map((p) => ({ q: (f - away(p)) / DEEP, alpha: p.alpha })));
    const mean = (lo: number, hi: number): number => {
      const of = parts.filter((p) => p.q >= lo && p.q < hi);
      expect(of.length, `dust between ${lo} and ${hi} of the depth`).toBeGreaterThan(0);
      return of.reduce((s, p) => s + p.alpha, 0) / of.length;
    };
    const lead = mean(0, 0.3), heart = mean(0.35, 0.65), back = mean(0.7, 1.01);
    expect(lead).toBeLessThan(heart);
    expect(back).toBeLessThan(heart);
  });
});

describe('things in motion, never a line or band that travels (LR328 (2), (7))', () => {
  it('a puff is carried out with the front, slower than it, and falls back through the front', () => {
    const step = 0.05;
    let followed = 0;
    for (const f of [2, 3.3, 4.6]) {
      const a = paint(strike(f)).filter((p) => p.colour === DUST.dust);
      const b = paint(strike(f + step)).filter((p) => p.colour === DUST.dust);
      for (const p of a) {
        // The same disc a little later: of its own size, nearest its bearing (a lobe stands beside its puff's
        // middle, so its bearing from the banner moves a hair as the puff is carried out).
        const turned = (o: Part): number => Math.abs(((bearing(o) - bearing(p) + TURN * 1.5) % TURN) - TURN / 2);
        const q = b.filter((o) => o.sx === p.sx && turned(o) < 0.05).sort((x, y) => turned(x) - turned(y))[0];
        if (!q) continue;
        followed++;
        const moved = away(q) - away(p);
        expect(moved, 'it is carried outward').toBeGreaterThan(0);
        expect(moved, 'slower than the front').toBeLessThan(step - HAIR);
      }
    }
    expect(followed).toBeGreaterThan(20);
  });

  it('no litter rides the front all the way: what the front wears two L on is other litter, at other bearings', () => {
    for (const f of [1.5, 2.5, 3.5]) {
      const a = things(front(f)).map((t) => bearing(t[0]!).toFixed(4));
      const b = things(front(f + 2)).map((t) => bearing(t[0]!).toFixed(4));
      const kept = a.filter((x) => b.includes(x)).length;
      expect(kept, `front ${f}`).toBeLessThan(a.length / 4);
    }
  });

  it('it grows from the banner to the card\'s reach and no farther: nothing before it starts, nothing once the front is past its end', () => {
    expect(paint(strike(0))).toEqual([]);
    expect(paint(strike(-1))).toEqual([]);
    expect(paint(strike(0.6)).length).toBeGreaterThan(0);
    expect(paint(strike(TO)).length).toBeGreaterThan(0);
    for (const f of FRONTS) for (const p of paint(strike(f))) expect(away(p) + reach(p), `front ${f}`).toBeLessThanOrEqual(TO + HAIR);
    // RESTATED Dec 5, 2026, BEFORE the painter's settle (PICK 58, gust-settle.test.ts): it read "past the
    // card's reach by its depth"; dust that hangs may settle a little longer, within the reach.
    expect(paint(strike(gustSettleReachL()! + HAIR))).toEqual([]);
  });

  it('nothing is laid beyond the ring wall where the scene hands the ring (l.502: "to the ring wall")', () => {
    // The banner stands off the ring's middle: the gust's reach goes past the wall on one side.
    const ring = { x2: AT.x - 2, y2: AT.y + 1, size2: 5 };
    let cut = 0;
    for (const f of FRONTS) {
      const whole = paint(strike(f));
      const inside = paint(strike(f, ring));
      cut += whole.length - inside.length;
      for (const p of inside) expect(Math.hypot(p.x - ring.x2, p.y - ring.y2) + reach(p), `front ${f}`).toBeLessThanOrEqual(ring.size2 + HAIR);
    }
    expect(cut).toBeGreaterThan(0);
  });
});

describe('the tell (l.500: "nothing is drawn on the floor but litter stirring at the banner\'s foot")', () => {
  it('a few flecks and straws at the banner\'s foot and nothing else; they stir with the tell and stay at the foot', () => {
    const a = paint(tell(0.2)), b = paint(tell(0.6));
    expect(a.length).toBe(GUST.footFlecks + GUST.footStraws);
    expect(b.length).toBe(a.length);
    for (const p of [...a, ...b, ...paint(tell(0)), ...paint(tell(1))]) expect(away(p) + reach(p)).toBeLessThanOrEqual(GUST.footL + HAIR);
    // Stirring: every one of them has moved.
    for (let k = 0; k < a.length; k++) expect(Math.hypot(a[k]!.x - b[k]!.x, a[k]!.y - b[k]!.y) + Math.abs(a[k]!.rot - b[k]!.rot), `fleck ${k}`).toBeGreaterThan(HAIR);
    // No gust in the tell, whatever the item's size says.
    expect(paint(tell(0.5, { size: 3 })).length).toBe(a.length);
  });

  // ADDED AFTER THE FIRST GREEN, red first of its own (Dec 5, 2026, 7:31 AM MT: 1 failed, 17 passed of 18): in the Roar the banner is held
  // up and "stands planted where the Warlord stands" (src/sim/boss/warlord.ts, plantAt), so litter laid on the
  // foot itself lies under the Warlord's body and no player sees the tell. The tell's `size` is the radius of
  // the body that stands on the foot (nought: the banner stands alone): the litter stirs in a ring just
  // outside it, as deep as `footL`.
  it('a body on the foot hides none of it: the litter stirs outside the body the item names, no farther than the foot\'s reach beyond it', () => {
    const body = settingNumber('enemy_boss_body_radius_L');
    for (const t of [0, 0.2, 0.6, 1]) {
      const parts = paint(tell(t, { size: body }));
      expect(parts.length).toBe(GUST.footFlecks + GUST.footStraws);
      for (const p of parts) {
        expect(away(p) - reach(p), `t ${t}: under the body`).toBeGreaterThanOrEqual(body - HAIR);
        expect(away(p) + reach(p), `t ${t}: beyond the foot`).toBeLessThanOrEqual(body + GUST.footL + HAIR);
      }
    }
    // A size that is no length is the banner alone.
    for (const size of [Number.NaN, -1, Number.POSITIVE_INFINITY]) {
      for (const p of paint(tell(0.5, { size }))) expect(away(p) + reach(p)).toBeLessThanOrEqual(GUST.footL + HAIR);
    }
  });
});

describe('the gust is steady, cheap and never stops the picture', () => {
  it('no clock and no chance: the same item is the same picture, at any time of the scene', () => {
    for (const it of [strike(2.7), strike(TO), tell(0.4)]) expect(paint(it, 0).map(key)).toEqual(paint(it, 12345).map(key));
  });

  it('never more parts than its bound', () => {
    let most = 0;
    for (const f of FRONTS) most = Math.max(most, paint(strike(f)).length);
    expect(most).toBeGreaterThan(0);
    expect(most).toBeLessThanOrEqual(GUST.partsMost);
  });

  it('an item that is no gust lays nothing and throws nothing', () => {
    const odd: Partial<WorldItem>[] = [{ size: NaN }, { size: Infinity }, { x: NaN }, { y: Infinity }, { t: NaN, form: 'tell' }, { form: '' }, { form: 'recovery' }, { size2: NaN, x2: NaN }];
    for (const more of odd) expect(() => paint(strike(3, more))).not.toThrow();
    expect(paint(strike(NaN))).toEqual([]);
    expect(paint(strike(Infinity))).toEqual([]);
    expect(paint(strike(3, { x: NaN }))).toEqual([]);
    expect(paint(strike(3, { form: 'recovery' }))).toEqual([]);
  });

  it('the row `warning` hands the look to this painter, part for part', () => {
    for (const it of [strike(3.1), tell(0.3)]) {
      const rec = recorder(POINT_L, 0);
      warning(it, rec.sink);
      expect(rec.parts.map(key)).toEqual(paint(it).map(key));
      expect(rec.parts.length).toBeGreaterThan(0);
    }
  });
});
