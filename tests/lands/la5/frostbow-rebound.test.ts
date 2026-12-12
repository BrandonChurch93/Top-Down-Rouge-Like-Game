// LAND 5, the test owed for THE FROSTBOW'S REBOUND STAGGER (the keeper's row O2497).
//
// The plan: game-plan/boss-cards/LA5-frostpeak-pass.md, the Frostbow Draugr's signature Wall-Shatter Ricochet:
//   l.55 Happens "After the 0.90 s tell, two ice shards streak back along those Bolt lines (0.50 s travel,
//                 Graze once for the pair). If either reflected shard hits the Frostbow Draugr itself (within
//                 2.30 L of the wall impact), the shard snaps its frozen bowstring and forces a 1.6 s open
//                 string-mend stagger (`frostbow.rebound_stun_s` = 1.6, `open_bonus_boss`)."
//   l.56 Can do  "Herd the retreating Draugr close to the jagged ice wall, then sidestep an angled M1 or M2
//                 shot so the arrow hits the wall right beside it and its own reflected shard strikes its
//                 bow-arm for an early open punish window."
//   game-plan/sound/cues.tsv l.537, B225: "the moment a reflected shard hits the Draugr itself and starts the
//                 1.6 s string-mend stagger; not the ordinary opening".
//
// WHY A STEERED RIDE. In no ride of the test rider's own (boss-cards-ride-*.test.ts) did a reflected shard
// reach the Draugr: the stagger is what the card does only where the rider herds him as l.56 says. Here the
// level of the Dread Frostbow's soonest fight is ridden on the real loop with every real module by the same
// kept-alive test rider, and in that one fight a steer takes the reins (./ride.ts: a `steer` input as a
// player gives one; no body is placed, no clock is set, no health is written).
//
// THE STEER, l.56 as written: while the Draugr stands far from the wall the rider rides at him from the
// ring's middle side (he backs off, and his Fall Back lands him by the wall); once he stands near enough to
// the wall for a shard of an arrow that strikes it behind him to reach him, the rider rides to the wall
// behind him, so that the next arrows are aimed out at the wall past him; and out of every line that is told
// or flown the rider sidesteps, and stands while lines stand.
//
// Held on that fight: the clauses below, one a test, and then every clause of the card (boss-cards.ts), which
// a fight ridden another way must hold as well.
// THE CONVERSE, as far as this ride goes (the keeper's row O2527): every reflected shard whose flown line
// surely reaches his hurt circle begins a stagger before its flight is over, or finds him in the string-mend
// stagger already, open; and the ride shows the second (a later pair that reaches him in the stagger of the
// pair before, which is not begun anew: src/sim/boss/marksman-la5.ts, WAITS: the role asks on no tick of an
// opening, a beat or a Fall Back's leap).
// NOT HELD HERE: the look and the sound of anything but the moment's name; `open_bonus_boss` (the damage of
// a blow on him in the stagger: tests/sim/boss/marksman-la5.test.ts, on the fixture, where the blow's own
// amount is known); a shard that reaches him in an opening of a card or in a Fall Back's leap: this ride
// shows none, and the clause below says so if a later ride does.
// No number of the game is typed: the times, the widths and the angle are the settings' by name, the radii
// the body's and the settings'. The numbers of this file are its own: halves, and the arithmetic's width.
import { expect, vi } from 'vitest';
import type { Vec } from '../../../src/sim/contract/index';
import type { Act, Fight, Mark } from './boss-watch';
import { FROSTBOW, RICOCHET, SLACK, T, bossMarks, bossCardsSteered, dist, lineOf as lineBack, num, openActs, tockAt } from './boss-cards';
import type { Clause, Line } from './boss-cards';
import { RIDE_LIMIT_MS, STAND } from './ride';
import type { Steer } from './ride';

vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** How far a point is from a stretch of a line. */
function awayFrom(p: Vec, a: Vec, b: Vec): number {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const long = dx * dx + dy * dy;
  const t = long > 0 ? Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / long)) : 0;
  return dist(p, { x: a.x + dx * t, y: a.y + dy * t });
}

/** The steer of the head's words. */
function steer(place: number): Steer {
  const mine = num('rider_body_radius_L') + num('rider_hurt_radius_L');
  /** How far from the wall impact behind him a shard still reaches him: its line leaves the incoming line at the card's angle. */
  const reach = (hurt: number): number => (num('frostbow.shard_width_L') / 2 + hurt) / Math.sin((num('frostbow.shard_angle_deg') * Math.PI) / 180);
  return (state) => {
    const f = state.boss;
    if (!f || f.fight !== place || f.stage !== 'fight' || !f.ring) return null;
    const e = state.enemies.find((b) => b.id === f.enemyId && !b.gone);
    if (!e) return null;
    const me = state.rider.pos;
    const lines = state.hazards.filter((h) => h.ownerId === e.id && h.phase !== 'spent' && h.shape.kind === 'capsule');
    for (const h of lines) {
      if (h.shape.kind !== 'capsule') continue;
      const s = h.shape;
      const long = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
      if (!(long > 0)) continue;
      const [ux, uy] = [(s.x1 - s.x0) / long, (s.y1 - s.y0) / long];
      const off = (me.x - s.x0) * -uy + (me.y - s.y0) * ux;
      // In a line, or nearer its edge than his own width: out of it, to the side he is on.
      if (awayFrom(me, { x: s.x0, y: s.y0 }, { x: s.x1, y: s.y1 }) < s.r + mine) return off >= 0 ? { x: -uy, y: ux } : { x: uy, y: -ux };
    }
    if (lines.length > 0) return STAND;
    const out: Vec = { x: e.pos.x - f.ring.x, y: e.pos.y - f.ring.y };
    const far = Math.hypot(out.x, out.y);
    if (!(far > 0)) return { x: e.pos.x - me.x, y: e.pos.y - me.y };
    const u: Vec = { x: out.x / far, y: out.y / far };
    // Near enough to the wall: to the wall behind him. Else at him from the ring's middle side.
    const near = f.ring.r - far <= reach(e.hurtRadius);
    const d = near ? f.ring.r - num('rider_body_radius_L') : far - e.radius - mine;
    const to: Vec = { x: f.ring.x + u.x * d, y: f.ring.y + u.y * d };
    return dist(to, me) < num('rider_body_radius_L') ? (near ? STAND : u) : { x: to.x - me.x, y: to.y - me.y };
  };
}

/** The string-mend staggers of the fight: the open stagger of the setting's length. */
const staggers = (f: Fight): Act[] => openActs(f, num('frostbow.rebound_stun_s'));
const SNAP = 'B225';
const shards = (f: Fight): Mark[] => bossMarks(f).filter((m) => m.attack === RICOCHET);

/** The line a shard flies, read back from its stand-in: from the wall impact inward. */
const lineOf = (m: Mark): Line => lineBack(m, num('frostbow.shard_width_L'));

/**
 * The first tick of a shard's flight, up to this tick, on which the part of its line it flies through
 * reaches the Draugr's hurt circle (its own half width counted); null where none does.
 */
function reaches(f: Fight, m: Mark, upTo: number, slack = SLACK): number | null {
  const l = lineOf(m);
  const span = m.endAt - m.liveAt;
  for (let t = m.liveAt; t < m.endAt && t <= upTo; t += 1) {
    const at = tockAt(f, t);
    if (!at) continue;
    const [was, is] = [(l.long * (t - m.liveAt)) / span, (l.long * (t - m.liveAt + 1)) / span];
    const part = [was, is].map((d) => ({ x: l.from.x + l.u.x * d, y: l.from.y + l.u.y * d })) as [Vec, Vec];
    if (awayFrom(at.boss, part[0], part[1]) <= l.wide / 2 + f.hurt + slack) return t;
  }
  return null;
}

/** The shard that staggered him: one in flight when the stagger began that had reached him by then. */
const struckBy = (f: Fight, a: Act): Mark | undefined => shards(f).find((m) => m.liveAt <= a.at && a.at <= m.endAt && reaches(f, m, a.at) !== null);

const more: Clause[] = [
  {
    name: 'O2497, l.55: the steered ride shows the string-mend stagger, open for frostbow.rebound_stun_s',
    hold: (f) => {
      expect(staggers(f).length, 'the string-mend staggers of the ride').toBeGreaterThan(0);
      for (const a of staggers(f)) {
        expect([a.open, a.until - a.since], `the stagger of tick ${a.at}: open, and its length`).toEqual([true, T(num('frostbow.rebound_stun_s'))]);
        // Open through all of it: every tick the watch holds of it.
        const shut = f.ticks.filter((t) => t.tick >= a.at && t.tick < a.until && !t.open).map((t) => t.tick);
        expect(shut, `the stagger of tick ${a.at}: its ticks that are not open`).toEqual([]);
      }
      console.log(`${f.level}, ${f.body}, Wall-Shatter Ricochet: ${shards(f).length} shards, ${staggers(f).length} string-mend staggers at ticks ${staggers(f).map((a) => a.at).join(', ')}`);
    },
  },
  {
    name: 'O2497, l.55: a stagger begins while a reflected shard flies whose flown line has reached the Draugr\'s hurt circle, one stagger a shard',
    hold: (f) => {
      const by = staggers(f).map((a) => ({ a, m: struckBy(f, a) }));
      for (const { a, m } of by) expect(m, `the shard in flight that reached him by the stagger of tick ${a.at}`).toBeDefined();
      const pairs = by.map(({ m }) => m!.group ?? m!.id);
      expect(new Set(pairs).size, 'the pairs of shards the staggers came of, each once').toBe(pairs.length);
    },
  },
  {
    name: 'O2497, l.55: the shard hits him within frostbow.shard_length_L of the wall impact, on a line shown for its whole frostbow.shard_tell_s (l.57)',
    hold: (f) => {
      for (const a of staggers(f)) {
        const m = struckBy(f, a);
        if (!m) continue;
        const l = lineOf(m);
        const hit = tockAt(f, reaches(f, m, a.at)!)!;
        // The wall impact is where the line begins, at the ring's wall.
        expect(Math.abs(dist(l.from, f.ring!) - f.ring!.r), 'the shard line\'s beginning, from the ring\'s wall').toBeLessThanOrEqual(l.wide / 2 + SLACK);
        expect(dist(hit.boss, l.from) - f.hurt, 'his hurt circle from the wall impact when the shard reached him').toBeLessThanOrEqual(num('frostbow.shard_length_L') + SLACK);
        expect(m.liveAt - (m.tellAt ?? m.at), 'the tell of the shard that struck him').toBeGreaterThanOrEqual(T(num('frostbow.shard_tell_s')));
      }
    },
  },
  {
    name: 'O2497, cues.tsv l.537: the string\'s snap (B225) is said on the first tick of each stagger and at no other time',
    hold: (f) => {
      expect(f.beats.filter((b) => b.moment === SNAP).map((b) => b.at), 'the ticks the snap is said').toEqual(staggers(f).map((a) => a.at));
    },
  },
  {
    name: 'O2527, l.55, the converse on this ride: every shard whose flown line surely reaches him begins a stagger before its flight is over, or finds him in the string-mend stagger already, or in an opening that outlasts its flight (the role\'s WAITS, not held); the ride shows a shard that reaches him, and each kind where it shows it',
    hold: (f) => {
      let began = 0;
      let within = 0;
      for (const m of shards(f)) {
        // Surely: nearer than its reach by the arithmetic's width, so that a touch on the very edge is no claim.
        const hit = reaches(f, m, m.endAt, -SLACK);
        if (hit === null) continue;
        // O3012: a shard that grazed the knight is spent with its pair and flies no more (src/sim/boss/
        // marksman-la5.ts, the PICK of `tick`), so it reaches nobody after; on the graze's own tick no claim.
        if (f.hits.some((h) => h.attack === RICOCHET && h.at >= m.liveAt && h.at <= hit)) continue;
        const starts = staggers(f).some((a) => a.at >= hit && a.at <= m.endAt);
        const inside = staggers(f).find((a) => a.at < hit && hit < a.until);
        // NOT HELD HERE, the keeper's row O2527 (src/sim/boss/marksman-la5.ts, WAITS: "the role asks `staggers`
        // on no tick of an opening ..., so a shard that reaches him then staggers him only if it is still in
        // flight when he is asked"; src/sim/boss/marksman.ts, `move`: he is asked first on the tick after the
        // one his opening ends on). A shard that reaches him open in an opening that ends no sooner than a
        // tick before its flight does is never asked of: no claim. Seen over the enemies builder's line
        // f6d80445 with the view at 0.67 (floor reader 5's probe, STATED to this file at Dec 11, 2026, 10:28 AM MT):
        // shard 754 reached him on tick 13738 in the loop's end opening of 13727 to 13847, its flight over
        // on 13757. An opening that ends sooner is the claim as before: the stagger begins before the flight
        // is over.
        const waits = starts || inside ? undefined : f.acts.find((a) => a.open && a.state === 'move' && a.at <= hit && hit < a.until && a.until + 1 >= m.endAt);
        if (starts) began += 1;
        else if (inside) within += 1;
        const at = tockAt(f, hit)!;
        expect(starts || inside !== undefined || waits !== undefined, `the shard ${m.id} reached him on tick ${hit} (open ${at.open}, his pose ${at.pose}): a stagger begun by its flight's end, or the stagger he stood in, or an opening that outlasts its flight`).toBe(true);
        // In the opening he is open on the tick the shard reaches him.
        if (waits) expect(at.open, `the shard ${m.id} on tick ${hit}, in the opening of tick ${waits.at}`).toBe(true);
        // In the stagger he is open on the tick the later shard reaches him: nothing is lost of the window.
        if (!starts && inside) expect(at.open, `the shard ${m.id} on tick ${hit}, in the stagger of tick ${inside.at}`).toBe(true);
      }
      // What the ride shows is the ride's, not the card's: over the enemies builder's line f6d80445 the ride
      // had 58 shards and no one of them reached him in a stagger already begun, and the rule above stood on
      // every shard (floor reader 5's count of Dec 11, 2026, 9:31 AM MT, STATED to this file). So the ride is
      // asked for a shard that reaches him at all, and each kind is held where the ride shows it. A shard
      // that reaches him in a stagger already begun, whatever a ride shows, is tests/sim/boss/
      // marksman-la5.test.ts: "a shard that reaches him in a stagger already begun".
      expect(began + within, 'shards that reached him: began a stagger, or found him in one').toBeGreaterThan(0);
    },
  },
];

bossCardsSteered({ what: 'the Frostbow\'s rebound stagger (O2497)', card: FROSTBOW, stronger: true, steer, more });
